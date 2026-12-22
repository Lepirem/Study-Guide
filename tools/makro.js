// Generátor předmětu 3MI204 (volá ho tools/build.js a předá mu sdílené funkce).
// Vstupy: 3mi204/src/pruvodce.md, priklady.md, kviz.js + grafy z tools/grafy-makro.js ({{graf:nazev}})
'use strict';
const fs = require('fs');
const path = require('path');
const { graf } = require('./grafy-makro.js');

module.exports = function buildMakro(h) {
  const CODE = '3MI204', DIR = '3mi204', NAME = 'Makroekonomie 1';
  const SRC = path.join(h.ROOT, DIR, 'src');
  const read = f => fs.readFileSync(path.join(SRC, f), 'utf8').replace(/\r\n/g, '\n');
  const updated = h.lastUpdated([DIR + '/src']);

  // ---------- témata ----------
  const lines = read('pruvodce.md').split('\n');
  const idx = lines.map((l, i) => /^## /.test(l) ? i : -1).filter(i => i >= 0);
  const sections = idx.map((start, k) => {
    const title = lines[start].slice(3).trim();
    const s = { title, start, end: idx[k + 1] ?? lines.length };
    const m = title.match(/^(\d+)\.\s+(.*)$/);
    if (m) Object.assign(s, { num: +m[1], short: m[2], id: 'tema-' + m[1], file: m[1].padStart(2, '0') + '-' + h.slugify(m[2]) + '.html' });
    else if (/^Příloha A/.test(title)) Object.assign(s, { letter: 'A', short: 'Tahák: vzorce a posuny křivek', id: 'priloha-a', file: 'A-tahak.html' });
    else s.id = h.slugify(title);
    s.md = lines.slice(s.start, s.end).join('\n').replace(/\n+---\s*\n*$/, '\n');
    return s;
  });
  const pages = sections.filter(s => s.file);
  const label = p => p.num ? `${p.num}. ${p.short}` : `Příloha ${p.letter}: ${p.short}`;

  // „téma 3“ (a tvary) → odkaz; mimo nadpisy
  const linkTopics = (md, href) => md.split('\n').map(l => /^#/.test(l) ? l :
    l.replace(/(tématu|tématem|tématech|témat|téma)\s+(\d{1,2})(?!\d)/g, (all, w, n) => {
      const p = pages.find(q => q.num === +n);
      return p ? `[${w} ${n}](${href(p)})` : all;
    })).join('\n');
  const render = (md, href, opts, st) => h.applySources(
    h.makeMarked(opts).parse(linkTopics(md, href)), st)
    .replace(/<p>\{\{graf:([\w-]+)\}\}<\/p>/g, (all, n) => graf(n));
  // seznam zdrojů bez odkazu na web 4BIS
  const sources = st => h.sourcesHtml(st).replace(/<p>Čísla v textu[\s\S]*?<\/p>/, '<p>Čísla v textu odkazují na tento seznam.</p>');
  const out = (rel, o) => h.write(path.join(h.ROOT, DIR, rel), h.page({ rel: DIR + '/' + rel, ...o }));
  const crumbs = (depth, last) => `<a href="${'../'.repeat(depth)}index.html">Studijní hub</a> › <a href="${'../'.repeat(depth - 1)}index.html">${CODE}</a> › <span>${last}</span>`;

  // ---------- celý průvodce ----------
  {
    const ob = sections.find(s => s.id === 'obsah');
    const obMd = ob.md.replace(/^(\d+)\.\s+(.+)$/gm, '$1. [$2](#tema-$1)').replace(/^- Příloha A:\s*(.+)$/m, '- [Příloha A: $1](#priloha-a)');
    const md = lines.slice(0, ob.start).join('\n') + '\n' + obMd + '\n---\n\n' + lines.slice(ob.end).join('\n');
    const st = h.newSources();
    out('pruvodce.html', {
      title: `${CODE} – průvodce k testu`, desc: `Studijní průvodce k předmětu ${CODE} ${NAME}, s grafy.`, depth: 1,
      nav: crumbs(1, 'Průvodce') + ' · <a href="#obsah">Obsah</a>',
      body: render(md, p => '#' + p.id, { sections, h2Back: '#obsah', h2BackTitle: 'Zpět na obsah' }, st) + sources(st)
    });
  }

  // ---------- stránky témat ----------
  pages.forEach((p, i) => {
    const prev = pages[i - 1], next = pages[i + 1], st = h.newSources();
    const body = render(p.md, q => q.file, { sections, h2Back: '../index.html#temata', h2BackTitle: 'Zpět na seznam témat' }, st) +
      (p.num ? `<p class="no-print"><a href="../kviz.html#tema-${p.num}">Procvičit téma ${p.num} v kvízu</a></p>\n` : '') + sources(st) +
      `<nav class="pager">${prev ? `<a class="prev" href="${prev.file}"><small>← Předchozí</small>${h.esc(label(prev))}</a>` : ''}` +
      `${next ? `<a class="next" href="${next.file}"><small>Další →</small>${h.esc(label(next))}</a>` : ''}</nav>`;
    out('temata/' + p.file, { title: `${label(p)} – ${CODE}`, depth: 2, nav: crumbs(2, p.num ? 'Téma ' + p.num : 'Tahák'), body });
  });

  // ---------- řešené příklady ----------
  out('priklady.html', {
    title: `Řešené příklady – ${CODE}`, depth: 1, nav: crumbs(1, 'Řešené příklady'),
    body: render(read('priklady.md'), p => 'temata/' + p.file, {}, h.newSources())
  });

  // ---------- kvíz ----------
  {
    const file = path.join(SRC, 'kviz.js');
    delete require.cache[require.resolve(file)];
    const n = {};
    const items = require(file).map(q => {
      n[q.t] = (n[q.t] || 0) + 1;
      const base = { id: `${q.t}-${n[q.t]}`, t: q.t, q: q.q, e: q.e };
      if (!pages.some(p => p.num === q.t)) throw new Error('Kvíz: neznámé téma ' + q.t);
      if (q.draw) return { ...base, k: 'nakres', sol: graf(q.draw) };
      if (q.num != null) return { ...base, k: 'vypocet', num: q.num, tol: q.tol, unit: q.unit };
      return { ...base, k: 'volba', o: q.o, svg: q.g && graf(q.g[0], { quiz: q.g[1] }) };
    });
    const topics = Object.fromEntries(pages.filter(p => p.num).map(p => [p.num, { name: label(p), href: 'temata/' + p.file }]));
    const data = JSON.stringify({ code: DIR, topics, items }).replace(/</g, '\\u003c');
    const opt = (v, t) => `<option value="${v}">${h.esc(t)}</option>`;
    out('kviz.html', {
      title: `Kvíz – ${CODE}`, depth: 1, nav: crumbs(1, 'Kvíz'),
      body: `<h1>Kvíz – ${NAME}</h1>
<p class="lead">${items.length} otázek: porozumění, výpočty a kreslení grafů. U nákresů si vezmi papír a pak se porovnej s řešením.</p>
<div class="k-filter">
<label>Téma <select id="k-tema">${opt('', 'všechna')}${pages.filter(p => p.num).map(p => opt(p.num, label(p))).join('')}</select></label>
<label>Typ <select id="k-typ">${opt('', 'všechny')}${opt('volba', 'výběr odpovědi')}${opt('vypocet', 'výpočet')}${opt('nakres', 'nákres')}</select></label>
<label>Stav <select id="k-stav">${opt('', 'všechny')}${opt('new', 'jen nové')}${opt('bad', 'jen chybné')}</select></label>
</div>
<div id="kviz"><noscript>Kvíz potřebuje zapnutý JavaScript.</noscript></div>
<p class="updated"><span id="k-stats"></span> · <button type="button" id="k-reset" class="k-link">vymazat postup</button> · Postup se ukládá jen v tomto prohlížeči.</p>
<script type="application/json" id="kviz-data">${data}</script>
<script src="../assets/kviz.js"></script>`
    });
    h.log(`  kvíz ${CODE}: ${items.length} otázek`);
  }

  // ---------- rozcestník ----------
  out('index.html', {
    title: `${CODE} – ${NAME}`, desc: `Studijní materiály k předmětu ${CODE} ${NAME}: průvodce s grafy, řešené příklady, kvíz a tahák.`, depth: 1,
    nav: `<a href="../index.html">Studijní hub</a> › <span>${CODE}</span>`,
    body: `<h1>${CODE} – ${NAME}</h1>
<p class="lead">Příprava na závěrečný test: 13 témat, grafy ke všem hlavním modelům, řešené příklady a kvíz.</p>
<p class="note"><strong>Hodí se i na 5EN107 Základy makroekonomie.</strong> Je to jednodušší verze stejného předmětu a pořadí témat tady odpovídá jejímu sylabu.</p>

<div class="cards">
  <a class="card" href="pruvodce.html"><strong>Průvodce</strong>Všech 13 témat na jedné stránce, s grafy a častými chybami.<span class="meta">Vhodné pro tisk / uložení do PDF</span></a>
  <a class="card" href="priklady.html"><strong>Řešené příklady</strong>Typové úlohy s postupem: HDP, multiplikátor, inflace, saldo rozpočtu, AD-AS a další.</a>
  <a class="card" href="kviz.html"><strong>Kvíz</strong>Porozumění, výpočty a kreslení grafů. Pamatuje si, co zopakovat.</a>
  <a class="card" href="temata/A-tahak.html"><strong>Tahák</strong>Všechny vzorce a přehled, co kterou křivku posune.</a>
</div>

<h2 id="temata">Témata</h2>
<div class="cards small">
${pages.filter(p => p.num).map(p => `  <a class="card" href="temata/${p.file}"><strong>${p.num}.</strong>${h.esc(p.short)}</a>`).join('\n')}
</div>

<h2>Literatura</h2>
<ul>
<li>HOLMAN, Robert. <em>Ekonomie</em>. C. H. Beck, 2016. (základní)</li>
<li>NESET, SOUKUP, POŠTA, PAVELKA. <em>Makroekonomie</em>. Management Press, 2018.</li>
<li>WELLS, KRUGMAN. <em>Macroeconomics</em>. Macmillan Learning, 2018.</li>
</ul>

<p class="note">Neoficiální studentský materiál – nejde o oficiální podklady předmětu. V případě rozporu mají přednost přednášky a materiály vyučujících.</p>
<p class="updated">Poslední aktualizace: ${updated} · ${h.VERSION_HTML} · <a href="${h.REPO}/commits/main/${DIR}" rel="noopener">historie změn</a> · <a href="${h.REPO}/issues" rel="noopener">hlášení a návrhy</a></p>`
  });
  return updated;
};
