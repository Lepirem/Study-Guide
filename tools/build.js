// Generátor stránek studijního hubu: npm run build
// Vstupy:  4sa313/src/pruvodce.md, 4sa313/src/priklady.md; předměty s tématy (3MI204, 4IZ238) generuje tools/predmet.js
// Výstupy: 4sa313/pruvodce.html, 4sa313/priklady.html, 4sa313/otazky/*.html
'use strict';
const fs = require('fs');
const path = require('path');
const { Marked } = require('marked');

const ROOT = path.join(__dirname, '..');
const SUBJ = path.join(ROOT, '4sa313');
const OUT_Q = path.join(SUBJ, 'otazky');
const { execSync } = require('child_process');

// GitHub repo a web (pro tlačítko Zpětná vazba a historii změn)
const REPO = 'https://github.com/Lepirem/Study-Guide';
// verze hubu (semver) z package.json: MAJOR = přestavba struktury, MINOR = nový obsah / předmět, PATCH = opravy
const VERSION = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8')).version;
const VERSION_HTML = `<a href="${REPO}/releases/tag/v${VERSION}" rel="noopener">verze ${VERSION}</a>`;
const SITE = 'https://lepirem.github.io/Study-Guide/';
const HISTORY = REPO + '/commits/main';

// ---------- datum poslední aktualizace ----------
// Datum posledního commitu, který změnil dané cesty; necommitnuté změny = dnešek.
function lastUpdated(paths) {
  const git = cmd => execSync(cmd, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  let d = null;
  try {
    if (!git('git status --porcelain -- ' + paths.join(' '))) d = git('git log -1 --format=%cs -- ' + paths.join(' '));
  } catch (e) { /* bez gitu → dnešek */ }
  const [y, m, day] = (d || new Date().toISOString().slice(0, 10)).split('-');
  return `${day}.${m}.${y}`;
}

// ---------- zdroje: [[P5]], [[C1]], [[P]], [[C]], [[P5: poznámka]], [[https://…]], [[libovolný text]] ----------
// V textu se z nich stane malé horní číslo, seznam zdrojů je na konci stránky.
const SRC_RE = /\[\[([^\[\]\n]+?)\]\]/g;
const COURSE = 'https://4bis.vse.cz/dokuwiki/doku.php/prednasky';
function srcLabel(key) {
  let m = key.match(/^([PC])(\d*)\s*(?::\s*(.+))?$/);
  if (m) return esc((m[1] === 'P' ? 'Přednáška' : 'Cvičení') + (m[2] ? ' ' + m[2] : '') + (m[3] ? ' – ' + m[3] : ''));
  if (/^https?:\/\//.test(key)) return `<a href="${esc(key)}" rel="noopener">${esc(key)}</a>`;
  return esc(key);
}
const newSources = () => ({ map: new Map(), list: [] });
function applySources(html, st) {
  return html.split(/(<pre[\s\S]*?<\/pre>|<code>[\s\S]*?<\/code>)/).map((part, i) => i % 2 ? part :
    part.replace(SRC_RE, (all, raw) => {
      const key = raw.trim().replace(/&quot;/g, '"').replace(/&amp;/g, '&');
      let n = st.map.get(key);
      if (!n) { n = st.list.length + 1; st.map.set(key, n); st.list.push(key); }
      return `<sup class="src"><a href="#zdroj-${n}" title="${stripTags(srcLabel(key))}">${n}</a></sup>`;
    })).join('');
}
function sourcesHtml(st) {
  if (!st.list.length) return '';
  return `\n<section class="sources" id="zdroje">\n<h2>Zdroje</h2>\n<p>Čísla v textu odkazují na tento seznam. Přednášky: <a href="${COURSE}" rel="noopener">4bis.vse.cz</a>.</p>\n<ol>\n` +
    st.list.map((k, i) => `<li id="zdroj-${i + 1}">${srcLabel(k)}</li>`).join('\n') + '\n</ol>\n</section>\n';
}
const stripSrc = s => String(s).replace(SRC_RE, '');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const stripTags = s => String(s).replace(/<[^>]+>/g, '');
const slugify = s => stripTags(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const write = (file, html) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, html); console.log('  ' + path.relative(ROOT, file)); };

console.log('Generuji stránky:');
const SUBJ_UPDATED = lastUpdated(['4sa313/src']);

// ---------- úpravy Markdownu ----------
// odkazy „otázka 16“ → na danou otázku; mimo kód a nadpisy
function linkRefs(md, hrefFor, byNum) {
  let inFence = false;
  return md.split('\n').map(line => {
    if (/^\s*```/.test(line)) { inFence = !inFence; return line; }
    if (inFence || /^#/.test(line)) return line;
    return line.split('`').map((seg, i) => i % 2 ? seg :
      seg.replace(/(otázk(?:a|y|u|ou|ami|ách|ám)|otázce|otázek)\s+(\d{1,2})(?![\d.,]\d)/g, (all, word, n) => {
        const p = byNum(+n);
        return p ? `[${word} ${n}](${hrefFor(p)})` : all;
      })).join('`');
  }).join('\n');
}

function makeMarked(opts) {
  const used = new Map();
  const uniq = base => {
    const c = used.get(base) || 0; used.set(base, c + 1);
    return c ? `${base}-${c + 1}` : base;
  };
  const renderer = {
    // ukázkové e-maily a přihlašovací port 8443 (jen s osobním certifikátem) nechceme jako odkazy
    link(href, title, text) {
      if (/^mailto:|:8443/.test(href)) return text;
      return `<a href="${esc(href)}"${title ? ` title="${esc(title)}"` : ''}>${text}</a>`;
    },
    heading(text, level, raw) {
      if (level === 2) {
        const sec = (opts.sections || []).find(s => s.title === raw.trim());
        const id = uniq(sec ? sec.id : slugify(raw));
        if (!opts.h2Back || (sec && sec.id === 'obsah')) return `<h2 id="${id}">${text}</h2>\n`;
        return `<h2 id="${id}"><a class="toc-back" href="${opts.h2Back}" title="${esc(opts.h2BackTitle)}">${text}</a></h2>\n`;
      }
      const id = uniq(slugify(stripSrc(raw)) || 'sekce');
      return `<h${level} id="${id}">${text}</h${level}>\n`;
    }
  };
  // značku zdroje [[…]] nechat beze změny, jinak by marked z adresy uvnitř udělal odkaz (i s koncovými závorkami)
  const srcMark = {
    name: 'srcMark', level: 'inline',
    start: src => { const i = src.indexOf('[['); return i < 0 ? undefined : i; },
    tokenizer(src) { const m = src.match(/^\[\[([^\[\]\n]+?)\]\]/); return m ? { type: 'srcMark', raw: m[0] } : undefined; },
    renderer: t => esc(t.raw),
  };
  return new Marked({ gfm: true, renderer, extensions: [srcMark] });
}

// ---------- šablona ----------
const PRINT_JS = `<script>
addEventListener('beforeprint',function(){document.querySelectorAll('details').forEach(function(d){if(!d.open){d.setAttribute('data-was-closed','');d.open=true}})});
addEventListener('afterprint',function(){document.querySelectorAll('details[data-was-closed]').forEach(function(d){d.open=false;d.removeAttribute('data-was-closed')})});
</script>`;

function feedbackUrl(title, rel) {
  const q = new URLSearchParams({ template: 'zpetna-vazba.yml', title: '[' + title + '] ', stranka: SITE + rel });
  return REPO + '/issues/new?' + q.toString();
}

// barva předmětu podle fakulty = první číslice kódu (4sa313 → f4 = FIS); barvy jsou v assets/style.css
const facultyClass = rel => { const m = rel.match(/^([1-6])[a-z]{2}\d{3}\//); return m ? ` class="f${m[1]}"` : /^linux\//.test(rel) ? ' class="skill"' : ''; };

// ikona Lucide (lucide-static, licence v assets/LICENSE-lucide.txt) vložená přímo do stránky
const icon = name => fs.readFileSync(path.join(ROOT, 'node_modules/lucide-static/icons', name + '.svg'), 'utf8')
  .replace(/<!--[\s\S]*?-->/g, '').replace(/\s+/g, ' ').replace(/> </g, '><').trim()
  .replace(/^<svg[^>]*>/, '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">').replace(/ \/>/g, '/>');

function page({ title, depth, nav, body, desc, rel }) {
  const up = '../'.repeat(depth);
  return `<!DOCTYPE html>
<html lang="cs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${desc ? `<meta name="description" content="${esc(desc)}">\n` : ''}<link rel="icon" href="${up}assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${up}assets/style.css">
</head>
<body${facultyClass(rel)}>
<header class="topbar">
${nav}
<span class="spacer"></span>
<a class="btn fb" href="${esc(feedbackUrl(title, rel))}" target="_blank" rel="noopener" title="Nahlásit chybu, navrhnout zlepšení nebo poslat materiál k revizi (otevře GitHub)">${icon('message-circle')} Zpětná vazba</a>
<button class="pdf" type="button" onclick="window.print()" title="Otevře tisk – jako tiskárnu zvolte „Uložit jako PDF“">${icon('download')} Uložit jako PDF</button>
</header>
<main>
${body}
</main>
${PRINT_JS}
</body>
</html>
`;
}

// ---------- průvodce + stránky otázek; volá se pro zkrácenou i podrobnou verzi ----------
// v: { src, dir (relativně k 4sa313, '' = hlavní), detail (true = podrobný archiv) }; tady se jen rozparsuje, renderGuide generuje
function buildGuide(v) {
const guideMd = fs.readFileSync(path.join(SUBJ, 'src', v.src), 'utf8').replace(/\r\n/g, '\n');
const lines = guideMd.split('\n');
const h2idx = [];
lines.forEach((l, i) => { if (/^## /.test(l)) h2idx.push(i); });

const sections = []; // {key, num, title, md, file, id}
for (let k = 0; k < h2idx.length; k++) {
  const start = h2idx[k], end = k + 1 < h2idx.length ? h2idx[k + 1] : lines.length;
  const title = lines[start].slice(3).trim();
  let m;
  let sec = { title, start, end };
  if ((m = title.match(/^(\d+)\.\s+(.*)$/))) {
    sec.num = +m[1]; sec.short = m[2]; sec.id = 'otazka-' + m[1];
    sec.file = String(m[1]).padStart(2, '0') + '-' + slugify(m[2]) + '.html';
  } else if ((m = title.match(/^Příloha ([AB])/))) {
    sec.letter = m[1]; sec.id = 'priloha-' + m[1].toLowerCase();
    sec.file = m[1] === 'A' ? 'A-nia.html' : 'B-tahak.html';
    sec.short = title.replace(/^Příloha [AB]\s*[–:-]\s*/, '');
  } else {
    sec.id = slugify(title); // Obsah
  }
  sec.md = lines.slice(start, end).join('\n').replace(/\n+---\s*\n*$/, '\n');
  sections.push(sec);
}
const pages = sections.filter(s => s.file);
const introEnd = pages[0].start;
const byNum = n => pages.find(p => p.num === n);

return { pages, sections, lines, guideMd, byNum, v };
}

// cesty jedné verze: dir '' = hlavní (zkrácená) verze, 'podrobne' = podrobný archiv
function paths(v) {
  const sub = v.dir ? v.dir + '/' : '';
  const d = v.dir ? 1 : 0;
  return {
    guideRel: '4sa313/' + sub + 'pruvodce.html', qRel: f => '4sa313/' + sub + 'otazky/' + f,
    guideDepth: 1 + d, qDepth: 2 + d,
    subjFromGuide: '../'.repeat(d) + 'index.html', subjFromQ: '../'.repeat(1 + d) + 'index.html',
  };
}
// stejná otázka/příloha v druhé verzi (podle čísla nebo písmene)
const peerOf = (G, p) => G.pages.find(q => (p.num && q.num === p.num) || (p.letter && q.letter === p.letter));

// ---------- 1) celý průvodce + 2) jednotlivé otázky ----------
function renderGuide(G, peer) {
  const { pages, sections, lines, guideMd, byNum, v } = G;
  const P = paths(v);
  // relativní odkaz z této verze do druhé: z průvodce / ze stránky otázky
  const toPeer = peer && (v.detail ? { guide: '../', q: '../../' } : { guide: 'podrobne/', q: '../podrobne/' });
  const banner = (href) => v.detail
    ? `<p class="archive-note"><strong>Starší verze (archiv).</strong> Původní dlouhý text, který se už nedoplňuje a může se od aktuálního lišit. Na přípravu použij <a href="${href}">aktuální verzi</a>.</p>\n`
    : '';

  {
    let md = guideMd;
    const ob = sections.find(s => s.id === 'obsah');
    const obMd = ob.md.split('\n').map(l => {
      let m;
      if ((m = l.match(/^(\d+)\.\s+(.+)$/))) return `${m[1]}. [${m[2]}](#otazka-${m[1]})`;
      if ((m = l.match(/^- Příloha ([AB]):\s*(.+)$/))) return `- [Příloha ${m[1]}: ${m[2]}](#priloha-${m[1].toLowerCase()})`;
      return l;
    }).join('\n');
    md = lines.slice(0, ob.start).join('\n') + '\n' + obMd + '\n---\n\n' + lines.slice(ob.end).join('\n');
    md = linkRefs(md, p => '#' + p.id, byNum);
    const st = newSources();
    const body = (peer ? banner(toPeer.guide + 'pruvodce.html') : '') +
      applySources(makeMarked({ sections, h2Back: '#obsah', h2BackTitle: 'Zpět na obsah' }).parse(md), st) + sourcesHtml(st);
    write(path.join(ROOT, P.guideRel), page({
      rel: P.guideRel,
      title: v.detail ? '4SA313 (4BIS) – podrobný průvodce (archiv)' : '4SA313 (4BIS) – průvodce ke zkoušce',
      desc: 'Studijní průvodce k ústní zkoušce z předmětu 4SA313 Bezpečnost informačních systémů.',
      depth: P.guideDepth,
      nav: `<a href="${'../'.repeat(P.guideDepth)}index.html">Studijní hub</a> › <a href="${P.subjFromGuide}">4SA313</a> › <span>${v.detail ? 'Starší verze' : 'Průvodce'}</span> · <a href="#obsah">Obsah</a>`,
      body
    }));
  }

  const label = p => p.num ? `${p.num}. ${p.short}` : `Příloha ${p.letter}: ${p.short}`;
  pages.forEach((p, i) => {
    const prev = pages[i - 1], next = pages[i + 1];
    const pp = peer && peerOf(peer, p);
    // přílohy archivu nemají nic navíc proti aktuální verzi → jen přesměrování
    if (v.detail && p.letter && pp) {
      const to = toPeer.q + 'otazky/' + pp.file;
      write(path.join(ROOT, P.qRel(p.file)), `<!DOCTYPE html>\n<html lang="cs">\n<head>\n<meta charset="utf-8">\n<title>Přesunuto – ${esc(label(pp))}</title>\n<meta http-equiv="refresh" content="0; url=${to}">\n<link rel="canonical" href="${to}">\n</head>\n<body>\n<p>Aktuální verze: <a href="${to}">${esc(label(pp))}</a>.</p>\n</body>\n</html>\n`);
      return;
    }
    // odkazy „otázka N“ vedou z archivu do aktuální verze
    const md = linkRefs(p.md, q => v.detail && peer ? toPeer.q + 'otazky/' + (peerOf(peer, q) || q).file : q.file, byNum);
    const st = newSources();
    const peerHref = pp && toPeer.q + 'otazky/' + pp.file;
    const body = (v.detail ? banner(peerHref || toPeer.q + 'index.html#otazky') : '') +
      applySources(makeMarked({ sections, h2Back: P.subjFromQ + '#otazky', h2BackTitle: 'Zpět na seznam otázek' }).parse(md), st) +
      (p.num && !v.detail ? `<p class="no-print"><a href="../kviz.html#tema-${p.num}">Procvičit otázku ${p.num} v kvízu</a></p>\n` : '') +
      sourcesHtml(st) +
      `<nav class="pager">${prev ? `<a class="prev" href="${prev.file}"><small>← Předchozí</small>${esc(label(prev))}</a>` : ''}` +
      `${next ? `<a class="next" href="${next.file}"><small>Další →</small>${esc(label(next))}</a>` : ''}</nav>`;
    write(path.join(ROOT, P.qRel(p.file)), page({
      title: `${label(p)} – 4SA313 (4BIS)${v.detail ? ' – podrobně' : ''}`,
      rel: P.qRel(p.file),
      depth: P.qDepth,
      nav: `<a href="${'../'.repeat(P.qDepth)}index.html">Studijní hub</a> › <a href="${P.subjFromQ}">4SA313</a> › ${v.detail ? '<span>Starší verze</span> › ' : ''}<span>${p.num ? 'Otázka ' + p.num : 'Příloha ' + p.letter}</span> · <a href="../pruvodce.html#${p.id}">v celém průvodci</a>`,
      body
    }));
  });
}

const MAIN = buildGuide({ src: 'pruvodce.md', dir: '' });
const DETAIL = buildGuide({ src: 'pruvodce-podrobny.md', dir: 'podrobne', detail: true });
renderGuide(MAIN, DETAIL);
renderGuide(DETAIL, MAIN);
const pages = MAIN.pages;

// ---------- 3) řešené příklady ----------
{
  const md = linkRefs(fs.readFileSync(path.join(SUBJ, 'src', 'priklady.md'), 'utf8').replace(/\r\n/g, '\n'), q => 'otazky/' + q.file, n => pages.find(p => p.num === n));
  const st = newSources();
  const body = applySources(makeMarked({}).parse(md), st) + sourcesHtml(st);
  write(path.join(SUBJ, 'priklady.html'), page({
    rel: '4sa313/priklady.html',
    title: 'Řešené příklady ze cvičení – 4SA313 (4BIS)',
    depth: 1,
    nav: `<a href="../index.html">Studijní hub</a> › <a href="index.html">4SA313</a> › <span>Řešené příklady</span>`,
    body
  }));
}

// ---------- 4) rozcestník předmětu ----------
{
  const qCards = pages.map(p => `  <a class="card" href="otazky/${p.file}"><strong>${p.num ? p.num + '.' : p.letter}</strong>${esc(p.short)}</a>`).join('\n');
  const body = `<h1>4SA313 – Bezpečnost informačních systémů <small style="font-weight:400;color:#555">(4BIS)</small></h1>
<p class="lead">Příprava na ústní zkoušku: kompletní průvodce všemi 22 otázkami, každá otázka i zvlášť, řešené příklady ze cvičení, kvíz a tahák s čísly. Obsah je ověřený proti přednáškám, cvičením a jejich řešením.</p>

<div class="cards">
  <a class="card" href="pruvodce.html"><strong>${icon('book-open')} Průvodce ke zkoušce</strong>Všech 22 otázek na jedné stránce – s vysvětlivkami, osnovami odpovědí a doplňujícími otázkami.<span class="meta">Vhodné pro tisk / uložení do PDF</span></a>
  <a class="card" href="priklady.html"><strong>${icon('calculator')} Řešené příklady ze cvičení</strong>Entropie hesel, doby lámání, iterace PBKDF2, narozeninový paradox a velikost soli.</a>
  <a class="card" href="kviz.html"><strong>${icon('list-checks')} Kvíz</strong>Otázky ke všem 22 tématům, i s výpočty. Pamatuje si, co zopakovat.</a>
  <a class="card" href="otazky/B-tahak.html"><strong>${icon('pin')} Tahák</strong>Čísla, roky, délky klíčů a porty na jednom místě – na poslední opakování.</a>
  <a class="card" href="otazky/A-nia.html"><strong>${icon('key-round')} Přihlášení přes NIA</strong>Otázky k úkolu s Identitou občana a párováním účtu v InSIS.</a>
  <div class="card"><strong>${icon('link')} Stránky předmětu</strong>Oficiální přednášky a cvičení na <a href="https://4bis.vse.cz/" rel="noopener">4bis.vse.cz</a>, <a href="https://4bis.vse.cz/dokuwiki/doku.php/zkouska" rel="noopener">otázky a pravidla zkoušky</a>.<span class="meta">externí odkazy</span></div>
  <div class="card archive"><strong>${icon('archive')} Starší verze (archiv)</strong>Původní dlouhý průvodce, který se už nedoplňuje. Ke zkoušce stačí aktuální průvodce, sem se vyplatí jen něco dohledat.<span class="meta"><a href="podrobne/pruvodce.html">otevřít archiv</a> (cca 150 stran)</span></div>
</div>

<h2 id="otazky">Otázky ke zkoušce</h2>
<p>Každá otázka na samostatné stránce, s odkazy na předchozí a další.</p>
<div class="cards small">
${qCards}
</div>

<p class="note">Neoficiální studentský materiál – nejde o oficiální podklady předmětu. V případě rozporu mají přednost přednášky a materiály vyučujících.</p>
<p class="updated">Poslední aktualizace: ${SUBJ_UPDATED} · ${VERSION_HTML} · <a href="${REPO}/commits/main/4sa313" rel="noopener">historie změn</a> · <a href="${REPO}/issues" rel="noopener">hlášení a návrhy</a></p>`;
  write(path.join(SUBJ, 'index.html'), page({
    rel: '4sa313/index.html',
    title: '4SA313 (4BIS) – Bezpečnost informačních systémů',
    desc: 'Studijní materiály k předmětu 4SA313 Bezpečnost informačních systémů (4BIS).',
    depth: 1,
    nav: `<a href="../index.html">Studijní hub</a> › <span>4SA313</span>`,
    body
  }).replace(/<button class="pdf"[^\n]*\n/, ''));
}

// ---------- 4b) 3MI204 Makroekonomie 1 ----------
const buildPredmet = require('./predmet.js');
const HELPERS = { icon, ROOT, REPO, VERSION_HTML, lastUpdated, slugify, esc, write, page, makeMarked, newSources, applySources, sourcesHtml, log: s => console.log(s) };
const MAKRO_UPDATED = buildPredmet(HELPERS, require('./makro.js'));

// ---------- 4d) kvíz 4SA313 (stránky předmětu výše, kvíz sdílený s ostatními předměty) ----------
require('./kviz-stranka.js')(HELPERS, {
  dir: '4sa313', code: '4SA313', name: 'Bezpečnost informačních systémů', kod: true, slovo: 'Otázka', vse: 'všechny',
  lead: 'porozumění a krátké výpočty ke všem 22 otázkám. Zkouška je ústní, takže si odpověď zkus nejdřív říct nahlas.',
  typy: [['volba', 'výběr odpovědi'], ['vice', 'víc správných'], ['vypocet', 'výpočet']],
  topics: pages.filter(p => p.num).map(p => ({ num: p.num, name: p.num + '. ' + p.short, href: 'otazky/' + p.file })),
  nav: '<a href="../index.html">Studijní hub</a> › <a href="index.html">4SA313</a> › <span>Kvíz</span>'
});

// ---------- 4c) 4IZ238 XML ----------
const XML_UPDATED = buildPredmet(HELPERS, require('./xml.js'));
const VZTAHY_UPDATED = buildPredmet(HELPERS, require('./vztahy.js'));
// ---------- 4e) 3SG201 Strategická analýza ----------
const STRATEGIE_UPDATED = buildPredmet(HELPERS, require('./strategie.js'));
const LINUX_UPDATED = buildPredmet(HELPERS, require('./linux.js'));

// ---------- 5) hlavní stránka hubu: data aktualizace (ručně psaný index.html, značky <!--updated:…-->) ----------
{
  const f = path.join(ROOT, 'index.html');
  let html = fs.readFileSync(f, 'utf8');
  html = html.replace(/<!--icon:([\w-]+)-->[\s\S]*?<!--\/icon-->/g, (all, n) => `<!--icon:${n}-->${icon(n)}<!--/icon-->`);
  html = html.replace(/<!--updated:4sa313-->[\s\S]*?<!--\/updated-->/, `<!--updated:4sa313-->${SUBJ_UPDATED}<!--/updated-->`)
             .replace(/<!--updated:3mi204-->[\s\S]*?<!--\/updated-->/, `<!--updated:3mi204-->${MAKRO_UPDATED}<!--/updated-->`)
             .replace(/<!--updated:4iz238-->[\s\S]*?<!--\/updated-->/, `<!--updated:4iz238-->${XML_UPDATED}<!--/updated-->`)
             .replace(/<!--updated:2sm101-->[\s\S]*?<!--\/updated-->/, `<!--updated:2sm101-->${VZTAHY_UPDATED}<!--/updated-->`)
             .replace(/<!--updated:3sg201-->[\s\S]*?<!--\/updated-->/, `<!--updated:3sg201-->${STRATEGIE_UPDATED}<!--/updated-->`)
             .replace(/<!--updated:linux-->[\s\S]*?<!--\/updated-->/, `<!--updated:linux-->${LINUX_UPDATED}<!--/updated-->`)
             .replace(/<!--updated:hub-->[\s\S]*?<!--\/updated-->/, `<!--updated:hub-->${lastUpdated(['4sa313/src', '3mi204/src', '4iz238/src', '2sm101/src', '3sg201/src', 'linux/src', 'assets'])}<!--/updated-->`)
             .replace(/<!--version-->[\s\S]*?<!--\/version-->/, `<!--version-->${VERSION_HTML}<!--/version-->`);
  write(f, html);
}

console.log('Hotovo.');
