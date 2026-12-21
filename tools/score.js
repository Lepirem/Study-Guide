// Hodnocení studijního průvodce podle měřitelných pravidel: npm run score [-- <soubor.md>] [--no-pdf]
// Výchozí soubor: 4sa313/src/pruvodce.md. Počet stran se měří tiskem pruvodce.html do PDF (Edge/Chrome headless),
// bez prohlížeče se odhadne z počtu slov. Spusť po `npm run build`.
// Prahy jsou v objektu T níže; vysvětlení a ruční (neměřitelná) kritéria jsou v rubrice v Claudově knihovně.
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2);
const SRC = path.resolve(ROOT, args.find(a => !a.startsWith('--')) || '4sa313/src/pruvodce.md');
const HTML = path.join(path.dirname(SRC), '..', path.basename(SRC) === 'pruvodce.md' ? 'pruvodce.html' : 'podrobne/pruvodce.html');
const NO_PDF = args.includes('--no-pdf');

// ---------- prahy (měň tady, rubriku aktualizuj taky) ----------
const T = {
  qPages: { max: 3 },                                // A4 stran na otázku bez rozbalovacích bloků (odhad podle podílu slov); celkový počet stran se nehodnotí (21.12.2026)
  qBalance: { min: 0.5, max: 1.8 },                  // slova otázky / průměr slov na otázku (těžší otázky smí být delší)
  // bullets: VYPNUTO (20.12.2026) – přepracovat: problém není počet odrážek, ale jejich stavba a použití.
  //   Nové pravidlo odvodit z ukázkových materiálů, které majitel pošle po zkoušce. Sloupec „odr.%“ zůstává jen pro informaci.
  longPara: 90,                                      // slov v jednom odstavci prózy
  sentence: { avg: 18, long: 35 },                   // slov ve větě
  glossary: { max: 12, defWords: 25 },               // Vysvětlivky = jen nadstavba: max pojmů, slov na definici; pojmy z oficiálního znění otázky patří do textu
  examplesMax: 3,                                    // víc označených příkladů/analogií na otázku = přeplácané (méně je v pořádku, i 0)
  noise: 4,                                          // letopočtů/RFC/verzí v hlavním textu otázky (mimo <details> a „Zajímavost:“)
  wordsPerPage: 280,                                 // odhad bez PDF, jen hlavní text (změřeno 20.12.2026: 39 900 slov = 143 stran)
};
// zkratky, které není nutné vysvětlovat
const KNOWN = new Set('EU ČR CZ OK IT PC PDF VŠE A4 OS IP USB SMS QR PIN ID HW SW TV'.split(' '));
// slova velkými písmeny, která nejsou zkratky (klíčová slova protokolů, výsledky ověření, jména produktů)
const NOT_ABBR = new Set('NE TRY LATER PASSED FAILED TRUE FALSE NULL MUST MAY POST PORT CONNECT NEW RELATED PS3 NG WS T0 ZTE A5 KEXINIT'.split(' '));

// ---------- načtení a rozdělení na otázky ----------
const md = fs.readFileSync(SRC, 'utf8').replace(/\r\n/g, '\n');
const lines = md.split('\n');
const secs = [];
lines.forEach((l, i) => {
  const m = l.match(/^## (?:(\d+)\.\s+(.*)|Příloha ([AB])\s*[–:-]\s*(.*))$/);
  if (m) secs.push({ id: m[1] || m[3], title: m[2] || m[4], start: i, appendix: !!m[3] });
  else if (/^## /.test(l) && secs.length) secs.push({ stop: true, start: i });
});
const qs = [];
secs.forEach((s, k) => { if (!s.stop) qs.push({ ...s, lines: lines.slice(s.start + 1, k + 1 < secs.length ? secs[k + 1].start : lines.length) }); });

const words = s => (s.replace(/\[\[[^\]]*\]\]/g, '').replace(/<[^>]+>/g, ' ').match(/[\p{L}\p{N}][\p{L}\p{N}'’.\-]*/gu) || []).length;
const plain = s => s.replace(/\[\[[^\]]*\]\]/g, '').replace(/<[^>]+>/g, ' ').replace(/[*_`]/g, '');

function analyse(q) {
  const r = { id: q.id, title: q.title, appendix: q.appendix, words: 0, extraWords: 0, official: '', glossTerms: [], bodyWords: 0, listWords: 0, content: 0, listy: 0, longParas: 0,
    sentences: [], gloss: null, glossLong: 0, examples: 0, srcMarks: 0, inlineSrc: 0, noise: 0, abbr: new Set(), defined: new Set(),
    hasOutline: false, has: s => false };
  let inAbbr = false, inFence = false, inGloss = false, inDetails = 0, para = [];
  const flush = () => {
    if (!para.length) return;
    const t = plain(para.join(' ')); para = [];
    if (words(t) > T.longPara) r.longParas++;
    t.split(/(?<=[.!?])\s+(?=[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ])/).forEach(s => { const w = words(s); if (w > 2) r.sentences.push(w); });
  };
  for (const raw of q.lines) {
    const l = raw.trim();
    if (/^```/.test(l)) { inFence = !inFence; flush(); r.content++; r.listy++; continue; }
    if (inFence) { if (inGloss || inDetails) r.extraWords += words(l); else r.words += words(l); continue; }
    if (/^<div class="abbr-list"/.test(l)) { inAbbr = true; continue; }
    if (inAbbr && /^<\/div>/.test(l)) { inAbbr = false; continue; }
    if (inAbbr) { (plain(l).match(/(?<![\p{L}\d-])[A-Z][A-Z0-9]{1,5}(?![\p{L}\d])/gu) || []).forEach(a => r.defined.add(a)); r.extraWords += words(l); continue; }
    if (/^<details class="terms"/.test(l)) { inGloss = true; r.gloss = 0; flush(); continue; }
    if (/^<details/.test(l)) { inDetails++; flush(); continue; }
    if (/^<\/details>/.test(l)) { if (inGloss) inGloss = false; else inDetails = Math.max(0, inDetails - 1); flush(); continue; }
    if (!l || /^---$/.test(l)) { flush(); continue; }
    if (inGloss || inDetails) r.extraWords += words(l); else r.words += words(l); // rozbalovací bloky se do rozsahu nepočítají
    if (!r.official && !inGloss && /^>\s*\*/.test(l)) r.official = plain(l).toLowerCase();
    r.srcMarks += (l.match(/\[\[[^\]]+\]\]/g) || []).length;
    if (inGloss) {
      // řádek **Zkratky:** = jen rozepsané zkratky: počítají se jako vysvětlené, ne jako pojem; do rozsahu se nepočítá (je ve Vysvětlivkách)
      if (/^\*\*Zkratky:\*\*/.test(l)) { (plain(l).match(/(?<![\p{L}\d-])[A-Z][A-Z0-9]{1,5}(?![\p{L}\d])/gu) || []).forEach(a => r.defined.add(a)); continue; }
      const m = l.match(/^[-*]\s+\*\*(.+?)\*\*\s*[–:-]\s*(.*)$/);
      if (m) { r.gloss++; r.glossTerms.push(plain(m[1])); if (words(m[2]) > T.glossary.defWords) r.glossLong++; (m[1] + ' ' + m[2]).replace(/`[^`]*`/g, '').match(/(?<![\p{L}\d-])[A-Z][A-Z0-9]{1,5}(?![\p{L}\d])/gu)?.forEach(a => r.defined.add(a)); }
      continue;
    }
    if (/^#/.test(l)) { flush(); if (/Osnova odpovědi/i.test(l)) r.hasOutline = true; if (/Příklad|Analogie/i.test(l)) r.examples++; continue; }
    r.content++;
    const isList = /^([-*+]|\d+[.)])\s/.test(l), isTable = /^\|/.test(l);
    const w = words(l); r.bodyWords += w; if (isList) r.listWords += w;
    if (isList || isTable) { flush(); r.listy++; } else para.push(l);
    if (/^(>\s*)?([-*]\s+)?(\*\*)?(💡|Příklad|Analogie|Z praxe)/.test(l)) r.examples++;
    if (/\((přednáška|cvičení)[^)]*\)|\bPřednáška:\s/i.test(plain(l))) r.inlineSrc++;
    if (!inDetails && !/Zajímavost/i.test(l)) r.noise += (plain(l).match(/\b(19[5-9]\d|20[0-4]\d)\b|\bRFC\s?\d+|\bv\d+\.\d+/g) || []).length;
    (plain(l.replace(/`[^`]*`/g, '')).match(/(?<![\p{L}\d-])[A-Z][A-Z0-9]{1,5}(?![\p{L}\d])/gu) || []).forEach(a => { if (!KNOWN.has(a) && !NOT_ABBR.has(a) && !/^[A-Z]{5,}$/.test(a)) r.abbr.add(a); });
  }
  flush();
  return r;
}
const R = qs.map(analyse);
const Q = R.filter(r => !r.appendix);
const totalWords = R.reduce((a, r) => a + r.words, 0) + words(lines.slice(0, qs.length ? qs[0].start : lines.length).join('\n'));
const extraWords = R.reduce((a, r) => a + r.extraWords, 0);

// ---------- počet stran (PDF) ----------
// open = false: rozbalovací bloky zavřené (to se počítá do rozsahu); true: otevřené (jako když student tiskne)
function pdfPages(open) {
  if (NO_PDF || !fs.existsSync(HTML)) return null;
  const cands = [process.env.BROWSER, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean);
  const exe = cands.find(c => fs.existsSync(c));
  if (!exe) return null;
  const tmpHtml = path.join(path.dirname(HTML), '_score_tmp.html'); // stejná složka → funguje relativní CSS
  const tmpPdf = path.join(os.tmpdir(), 'study-score-' + process.pid + '.pdf');
  try {
    let html = fs.readFileSync(HTML, 'utf8').replace(/<script>[\s\S]*?beforeprint[\s\S]*?<\/script>/, ''); // bez skriptu, který při tisku otevírá bloky
    html = open ? html.replace(/<details(?![^>]*\bopen\b)/g, '<details open') : html.replace(/<details([^>]*?)\s+open\b/g, '<details$1');
    fs.writeFileSync(tmpHtml, html);
    execFileSync(exe, ['--headless', '--disable-gpu', '--no-pdf-header-footer', '--print-to-pdf=' + tmpPdf, 'file:///' + tmpHtml.replace(/\\/g, '/')], { stdio: 'ignore', timeout: 120000 });
    const n = (fs.readFileSync(tmpPdf, 'latin1').match(/\/Type\s*\/Page(?!s)/g) || []).length;
    return n || null;
  } catch (e) { return null; } finally { try { fs.unlinkSync(tmpHtml); } catch (e) {} try { fs.unlinkSync(tmpPdf); } catch (e) {} }
}
let pages = pdfPages(false);
const pagesOpen = pages != null ? pdfPages(true) : null;
const measured = pages != null;
if (!measured) pages = Math.round(totalWords / T.wordsPerPage);
const wpp = totalWords / pages;

// ---------- body ----------
const pct = (arr, f) => arr.length ? arr.filter(f).length / arr.length : 0;
const rows = [];
const add = (name, max, got, detail) => rows.push({ name, max, got: Math.round(got * 10) / 10, detail });
const gates = [];

// skutečné strany každé otázky: vytiskne otazky/<id>-*.html (bloky zavřené); bez PDF odhad podle podílu slov
function qPdfPages() {
  if (NO_PDF || !measured) return {};
  const dir = path.join(path.dirname(HTML), 'otazky');
  if (!fs.existsSync(dir)) return {};
  const exe = [process.env.BROWSER, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).find(c => fs.existsSync(c));
  const out = {};
  for (const file of fs.readdirSync(dir).filter(n => /^\d+-.*\.html$/.test(n))) {
    const id = String(parseInt(file, 10));
    const tmpHtml = path.join(dir, '_score_q.html'), tmpPdf = path.join(os.tmpdir(), 'study-score-q-' + process.pid + '.pdf');
    try {
      const html = fs.readFileSync(path.join(dir, file), 'utf8').replace(/<script>[\s\S]*?beforeprint[\s\S]*?<\/script>/, '').replace(/<details([^>]*?)\s+open\b/g, '<details$1');
      fs.writeFileSync(tmpHtml, html);
      execFileSync(exe, ['--headless', '--disable-gpu', '--no-pdf-header-footer', '--print-to-pdf=' + tmpPdf, 'file:///' + tmpHtml.replace(/\\/g, '/')], { stdio: 'ignore', timeout: 120000 });
      const n = (fs.readFileSync(tmpPdf, 'latin1').match(/\/Type\s*\/Page(?!s)/g) || []).length;
      if (n) out[id] = n;
    } catch (e) {} finally { try { fs.unlinkSync(tmpHtml); } catch (e) {} try { fs.unlinkSync(tmpPdf); } catch (e) {} }
  }
  return out;
}
const QP = qPdfPages();
const qp = r => QP[r.id] ?? r.words / wpp;
{ // 1 rozsah: max. 3 strany na otázku (majitelka 21.12.2026 – místo celkového limitu stran)
  const over = Q.filter(r => qp(r) > T.qPages.max);
  if (over.length) gates.push(`otázky nad ${T.qPages.max} strany: ${over.map(r => `${r.id} (${qp(r).toFixed(1)})`).join(', ')}`);
  add('Rozsah otázek', 20, 20 * pct(Q, r => qp(r) <= T.qPages.max),
    `${Q.length - over.length}/${Q.length} otázek ≤ ${T.qPages.max} strany${Object.keys(QP).length ? " (PDF každé otázky)" : " (odhad)"}; celkem ${pages} stran${measured ? ' (PDF)' : ' (odhad)'} bez rozbalovacích bloků${pagesOpen ? `, ${pagesOpen} s nimi` : ''}`);
}
const avgQ = Q.reduce((a, r) => a + r.words, 0) / Math.max(1, Q.length);
const bal = r => r.words / avgQ;
add('Vyrovnanost otázek', 10, 10 * pct(Q, r => bal(r) >= T.qBalance.min && bal(r) <= T.qBalance.max),
  `${Q.filter(r => bal(r) >= T.qBalance.min && bal(r) <= T.qBalance.max).length}/${Q.length} otázek v ${T.qBalance.min}–${T.qBalance.max}× průměru (${Math.round(avgQ)} slov)`);
const bshare = r => r.listWords / Math.max(1, r.bodyWords);
/* Odrážky – VYPNUTO, přepracovat (viz poznámka u T). Původně: 10 bodů za 20–40 % slov otázky v odrážkách.
{
  const b = T.bullets;
  const sc = x => x >= b.min && x <= b.max ? 1 : x >= b.softMin && x <= b.softMax ? 0.5 : 0;
  const mean = Q.reduce((a, r) => a + sc(bshare(r)), 0) / Math.max(1, Q.length);
  add('Odrážky s mírou', 10, 10 * mean, `${Q.filter(r => sc(bshare(r)) === 1).length}/${Q.length} otázek má ${b.min * 100}–${b.max * 100} % slov v odrážkách (½ bodu za ${b.softMin * 100}–${b.softMax * 100} %)`);
}
*/
{
  const n = R.reduce((a, r) => a + r.longParas, 0);
  add('Žádné dlouhé odstavce', 10, Math.max(0, 10 - n * 0.5), `${n} odstavců nad ${T.longPara} slov (−0,5 bodu za každý)`);
}
{
  const all = R.flatMap(r => r.sentences); const avg = all.reduce((a, b) => a + b, 0) / Math.max(1, all.length);
  const long = all.filter(w => w > T.sentence.long).length;
  add('Krátké věty', 5, (avg <= T.sentence.avg ? 5 : avg <= T.sentence.avg + 4 ? 3 : 1) - Math.min(2, long / 10),
    `průměr ${avg.toFixed(1)} slov/větu (cíl ≤ ${T.sentence.avg}), ${long} vět nad ${T.sentence.long} slov`);
}
{
  const g = T.glossary;
  // pojem z oficiálního znění otázky se má vysvětlit v textu, ne ve Vysvětlivkách
  Q.forEach(r => { r.glossInText = r.glossTerms.filter(t => { const k = t.toLowerCase().split(/\s*[(/,]\s*/)[0].trim(); return k.length > 2 && r.official.includes(k); }); });
  const ok = r => r.gloss != null && r.gloss <= g.max && r.glossLong === 0 && r.glossInText.length === 0;
  const inText = Q.flatMap(r => r.glossInText.map(t => `${r.id}: ${t.split(/\s[–(:]|:/)[0]}`));
  add('Vysvětlivky jen nadstavba', 10, 10 * pct(Q, ok), `${Q.filter(ok).length}/${Q.length} otázek OK (≤ ${g.max} pojmů, definice ≤ ${g.defWords} slov, nic z oficiálního znění)` +
    (inText.length ? `\n${' '.repeat(37)}patří do textu: ${inText.slice(0, 10).join('; ')}${inText.length > 10 ? ' …' : ''}` : ''));
}
{
  // zkratka je vysvětlená, když je ve Vysvětlivkách této nebo dřívější otázky; každá se počítá jednou za celý průvodce
  const seen = new Set(), missing = new Set();
  R.forEach(r => { r.defined.forEach(a => seen.add(a)); r.miss = [...r.abbr].filter(a => !seen.has(a) && !missing.has(a)); r.miss.forEach(a => missing.add(a)); });
  add('Vysvětlené zkratky', 10, Math.max(0, 10 - missing.size * 0.2), `${missing.size} různých zkratek bez vysvětlení (−0,2 za každou)`);
}
add('Analogie bez přeplácání', 5, 5 * pct(Q, r => r.examples <= T.examplesMax),
  `${Q.filter(r => r.examples <= T.examplesMax).length}/${Q.length} otázek má ≤ ${T.examplesMax} označených příkladů/analogií (0 je v pořádku)`);
add('Osnova odpovědi', 5, 5 * pct(Q, r => r.hasOutline), `${Q.filter(r => r.hasOutline).length}/${Q.length} otázek má „Osnova odpovědi“`);
{
  const withSrc = pct(Q, r => r.srcMarks > 0), inl = R.reduce((a, r) => a + r.inlineSrc, 0);
  add('Zdroje mimo text', 5, 3 * withSrc + (inl === 0 ? 2 : inl <= 5 ? 1 : 0), `${Math.round(withSrc * 100)} % otázek má zdroj, ${inl}× „přednáška“ v textu`);
}
add('Bez zbytečných detailů', 10, 10 * pct(Q, r => r.noise <= T.noise), `${Q.filter(r => r.noise <= T.noise).length}/${Q.length} otázek má ≤ ${T.noise} letopočtů/RFC/verzí mimo rozbalovací bloky`);
if (md.split('\n').some(l => /haš/i.test(l) && !/^(#|>|\d+\.\s)/.test(l.trim()))) gates.push('„haš“ v textu (piš hash)');

// ---------- výstup ----------
const total = rows.reduce((a, r) => a + r.got, 0), max = rows.reduce((a, r) => a + r.max, 0);
const pad = (s, n) => String(s).padEnd(n);
console.log(`\nHodnocení: ${path.relative(ROOT, SRC)}  (${totalWords} slov hlavního textu + ${extraWords} v rozbalovacích blocích, ${Q.length} otázek + ${R.length - Q.length} příloh)\n`);
rows.forEach(r => console.log(`${pad(r.name, 28)} ${pad(r.got + '/' + r.max, 8)} ${r.detail}`));
console.log(`${'-'.repeat(28)}\n${pad('Měřitelná část', 28)} ${Math.round(total)}/${max} = ${Math.round(100 * total / max)} %  (odrážky zatím vypnuté)`);
console.log(gates.length ? `\n✗ NESPLNĚNO (stopka): ${gates.join('; ')}` : '\n✓ Žádná stopka.');
console.log('\nPo otázkách (str. = PDF stránky otázky, bez PDF odhad podle podílu slov):');
console.log(`${pad('#', 4)}${pad('str.', 6)}${pad('slov', 6)}${pad('odr.%*', 7)}${pad('×prům', 6)}${pad('dl.odst', 8)}${pad('pojmů', 6)}${pad('příkl.', 7)}${pad('detail', 7)}nevysvětlené zkratky`);
R.forEach(r => console.log(`${pad(r.id, 4)}${pad(qp(r).toFixed(1), 6)}${pad(r.words, 6)}${pad(Math.round(100 * bshare(r)), 7)}${pad(r.appendix ? '–' : bal(r).toFixed(1), 6)}${pad(r.longParas, 8)}${pad(r.gloss ?? '–', 6)}${pad(r.examples, 7)}${pad(r.noise, 7)}${r.miss.slice(0, 8).join(' ')}${r.miss.length > 8 ? ' …' : ''}`));
console.log('* odr.% jen pro informaci, bodování odrážek je vypnuté.');
console.log('\nRuční kritéria (správnost, srozumitelnost, kvalita analogií…) se hodnotí zvlášť podle rubriky.\n');
