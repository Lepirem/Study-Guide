// Společný generátor předmětů s tématy a kvízem (3MI204, 4IZ238). Texty a nastavení předmětu jsou v tools/makro.js a tools/xml.js.
// Vstupy: <předmět>/src/pruvodce.md, priklady.md, kviz.js. h = sdílené funkce z build.js, c = nastavení předmětu
'use strict';
const fs = require('fs');
const path = require('path');
const buildKviz = require('./kviz-stranka.js');

module.exports = function buildPredmet(h, c) {
  const { CODE, DIR, NAME } = c;
  // c.dovednost: stránka mimo předměty (sekce Dovednosti na hubu), texty bez „předmětu“ a „testu“
  const kus = c.dovednost ? 'dovednosti' : 'předmětu';
  const graf = c.graf || (n => { throw new Error(CODE + ': předmět nemá grafy (' + n + ')'); });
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
    else if (/^Příloha A/.test(title)) Object.assign(s, { letter: 'A', short: c.tahak, id: 'priloha-a', file: 'A-tahak.html' });
    else s.id = h.slugify(title);
    s.md = lines.slice(s.start, s.end).join('\n').replace(/\n+---\s*\n*$/, '\n');
    return s;
  });
  const pages = sections.filter(s => s.file);
  const label = p => p.num ? `${p.num}. ${p.short}` : `Příloha ${p.letter}: ${p.short}`;

  // „téma 3“ (a tvary) → odkaz; mimo nadpisy
  const linkTopics = (md, href) => { let fence = false; return md.split('\n').map(l => {
    if (/^\s*```/.test(l)) { fence = !fence; return l; }
    return fence || /^#/.test(l) ? l : l.replace(/(tématu|tématem|tématech|témat|téma)\s+(\d{1,2})(?!\d)/g, (all, w, n) => {
      const p = pages.find(q => q.num === +n);
      return p ? `[${w} ${n}](${href(p)})` : all;
    }); }).join('\n'); };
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
      title: c.dovednost ? `${NAME} – průvodce` : `${CODE} – průvodce k testu`, desc: `Studijní průvodce k ${kus} ${c.dovednost ? NAME : CODE + ' ' + NAME}${c.pruvodceDesc}`, depth: 1,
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
  buildKviz(h, {
    dir: DIR, code: CODE, name: NAME, lead: c.kvizLead, typy: c.kvizTypy, kod: c.kod, graf, slovo: 'Téma', vse: 'všechna',
    topics: pages.filter(p => p.num).map(p => ({ num: p.num, name: label(p), href: 'temata/' + p.file })), nav: crumbs(1, 'Kvíz')
  });

  // ---------- rozcestník ----------
  out('index.html', {
    title: c.dovednost ? NAME : `${CODE} – ${NAME}`, desc: `Studijní materiály k ${kus} ${c.dovednost ? NAME : CODE + ' ' + NAME}: ${c.desc}`, depth: 1,
    nav: `<a href="../index.html">Studijní hub</a> › <span>${CODE}</span>`,
    body: `<h1>${c.dovednost ? NAME : CODE + ' – ' + NAME}</h1>
${c.uvod}

<div class="cards">
${c.karty.replace(/\{\{ikona:([\w-]+)\}\}/g, (all, n) => h.icon(n))}
</div>

<h2 id="temata">Témata</h2>
<div class="cards small">
${pages.filter(p => p.num).map(p => `  <a class="card" href="temata/${p.file}"><strong>${p.num}.</strong>${h.esc(p.short)}</a>`).join('\n')}
</div>

<h2>Literatura</h2>
${c.literatura}

${c.dovednost ? '<p class="note">Studentský materiál nezávislý na předmětech. Příkazy si nejdřív vyzkoušej na cvičném serveru a ověř v dokumentaci své distribuce.</p>' : '<p class="note">Neoficiální studentský materiál – nejde o oficiální podklady předmětu. V případě rozporu mají přednost přednášky a materiály vyučujících.</p>'}
<p class="updated">Poslední aktualizace: ${updated} · ${h.VERSION_HTML} · <a href="${h.REPO}/commits/main/${DIR}" rel="noopener">historie změn</a> · <a href="${h.REPO}/issues" rel="noopener">hlášení a návrhy</a></p>`
  });
  return updated;
};
