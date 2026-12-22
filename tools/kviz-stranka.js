// Stránka kvízu <předmět>/kviz.html ze <předmět>/src/kviz.js. Volá ji predmet.js (3MI204, 4IZ238) a build.js (4SA313); v prohlížeči běží assets/kviz.js
// k: { dir, code, name, lead, typy, kod, graf, slovo ('Téma' / 'Otázka'), vse ('všechna' / 'všechny'), topics: [{ num, name, href }], nav }
'use strict';
const path = require('path');

module.exports = function buildKviz(h, k) {
  const file = path.join(h.ROOT, k.dir, 'src', 'kviz.js');
  delete require.cache[require.resolve(file)];
  const n = {};
  // k.kod: texty kvízu jsou prostý text, `…` = kód, code/sol = blok kódu
  const T = k.kod ? s => h.esc(s).replace(/`([^`]+)`/g, '<code>$1</code>') : s => s;
  const items = require(file).map(q => {
    n[q.t] = (n[q.t] || 0) + 1;
    const base = { id: `${q.t}-${n[q.t]}`, t: q.t, q: T(q.q), e: T(q.e), pre: q.code && h.esc(q.code) };
    if (!k.topics.some(t => t.num === q.t)) throw new Error(`Kvíz ${k.code}: neznámé téma ${q.t}`);
    if (q.draw) return { ...base, k: 'nakres', sol: k.graf(q.draw) };
    if (q.num != null) return { ...base, k: 'vypocet', num: q.num, tol: q.tol, unit: q.unit };
    if (q.sol) return { ...base, k: 'zapis', sol: '<pre><code>' + h.esc(q.sol) + '</code></pre>' };
    if (q.a) return { ...base, k: 'vice', a: q.a.map(T), x: q.x.map(T) };
    return { ...base, k: 'volba', o: q.o.map(T), svg: q.g && k.graf(q.g[0], { quiz: q.g[1] }) };
  });
  const topics = Object.fromEntries(k.topics.map(t => [t.num, { name: t.name, href: t.href }]));
  const data = JSON.stringify({ code: k.dir, word: k.slovo, topics, items }).replace(/</g, '\\u003c');
  const opt = (v, t) => `<option value="${v}">${h.esc(t)}</option>`;
  const rel = k.dir + '/kviz.html';
  h.write(path.join(h.ROOT, rel), h.page({
    rel, title: `Kvíz – ${k.code}`, depth: 1, nav: k.nav,
    body: `<h1>Kvíz – ${k.name}</h1>
<p class="lead">${items.length} otázek: ${k.lead}</p>
<div class="k-filter">
<label>${k.slovo} <select id="k-tema">${opt('', k.vse)}${k.topics.map(t => opt(t.num, t.name)).join('')}</select></label>
<label>Typ <select id="k-typ">${opt('', 'všechny')}${k.typy.map(([v, t]) => opt(v, t)).join('')}</select></label>
<label>Stav <select id="k-stav">${opt('', 'všechny')}${opt('new', 'jen nové')}${opt('bad', 'jen chybné')}</select></label>
</div>
<div id="kviz"><noscript>Kvíz potřebuje zapnutý JavaScript.</noscript></div>
<p class="updated"><span id="k-stats"></span> · <button type="button" id="k-reset" class="k-link">vymazat postup</button> · Postup se ukládá jen v tomto prohlížeči.</p>
<script type="application/json" id="kviz-data">${data}</script>
<script src="../assets/kviz.js"></script>`
  }));
  h.log(`  kvíz ${k.code}: ${items.length} otázek`);
};
