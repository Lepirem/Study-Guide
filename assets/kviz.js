// Kvíz: data jsou ve <script type="application/json" id="kviz-data">, postup se ukládá jen v prohlížeči (localStorage).
(function () {
  'use strict';
  var D = JSON.parse(document.getElementById('kviz-data').textContent);
  var KEY = 'kviz-' + D.code, box = document.getElementById('kviz');
  var done = {};
  try { done = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* bez uložení */ }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) { /* bez uložení */ } }

  var fTopic = document.getElementById('k-tema'), fType = document.getElementById('k-typ'), fState = document.getElementById('k-stav');
  var stats = document.getElementById('k-stats'), queue = [], pos = 0, ok = 0, answered = 0;

  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

  function start() {
    queue = shuffle(D.items.filter(function (q) {
      return (!fTopic.value || q.t === +fTopic.value) && (!fType.value || q.k === fType.value) &&
        (!fState.value || (fState.value === 'bad' ? done[q.id] === 0 : done[q.id] == null));
    }));
    pos = ok = answered = 0; show();
  }
  function progress() {
    var good = 0, bad = 0;
    D.items.forEach(function (q) { if (done[q.id] === 1) good++; else if (done[q.id] === 0) bad++; });
    stats.textContent = 'Celkem: ' + good + ' z ' + D.items.length + ' správně, ' + bad + ' k opakování';
  }
  function finish(q, right, card) {
    done[q.id] = right ? 1 : 0; save(); answered++; if (right) ok++; progress();
    var next = el('button', 'pdf', pos + 1 < queue.length ? 'Další otázka' : 'Vyhodnotit');
    next.type = 'button'; next.onclick = function () { pos++; show(); };
    card.appendChild(next); next.focus({ preventScroll: true });
  }
  function explain(q, card, right) {
    var head = right == null ? '' : '<strong>' + (right ? 'Správně.' : 'Špatně.') + '</strong> ';
    var a = el('div', 'k-exp' + (right == null ? '' : right ? ' good' : ' bad'),
      '<p>' + head + q.e + ' <a href="' + D.topics[q.t].href + '">' + (D.word || 'Téma') + ' ' + q.t + '</a></p>');
    a.setAttribute('role', 'status'); card.appendChild(a); return a;
  }

  function show() {
    box.innerHTML = '';
    if (!queue.length) { box.appendChild(el('p', 'note', 'Tomuto výběru neodpovídá žádná otázka. Změň filtr nahoře.')); return; }
    if (pos >= queue.length) {
      var end = el('div', 'k-card', '<h2>Hotovo: ' + ok + ' z ' + answered + '</h2><p>Otázky k opakování najdeš přes filtr „jen chybné“.</p>');
      var again = el('button', 'pdf', 'Znovu'); again.type = 'button'; again.onclick = start; end.appendChild(again); box.appendChild(end); return;
    }
    var q = queue[pos], card = el('div', 'k-card');
    card.appendChild(el('p', 'k-meta', 'Otázka ' + (pos + 1) + ' z ' + queue.length + ' · ' + D.topics[q.t].name));
    card.appendChild(el('p', 'k-q', q.q));
    if (q.pre) card.appendChild(el('pre', '', '<code>' + q.pre + '</code>'));
    if (q.svg) card.appendChild(el('div', '', q.svg));

    if (q.k === 'volba') {
      var list = el('div', 'k-opts');
      shuffle(q.o.map(function (x, i) { return { x: x, good: i === 0 }; })).forEach(function (o) {
        var b = el('button', 'k-opt', o.x); b.type = 'button'; if (o.good) b.setAttribute('data-good', '');
        b.onclick = function () {
          list.querySelectorAll('button').forEach(function (z) { z.disabled = true; if (z.hasAttribute('data-good')) z.classList.add('good'); });
          if (!o.good) b.classList.add('bad');
          explain(q, card, o.good); finish(q, o.good, card);
        };
        list.appendChild(b);
      });
      card.appendChild(list);
    } else if (q.k === 'vice') {
      var form = el('form', 'k-opts'), send = el('button', 'pdf', 'Zkontrolovat');
      card.appendChild(el('p', 'k-hint', 'Správných může být víc.'));
      shuffle(q.a.map(function (x) { return { x: x, good: true }; }).concat(q.x.map(function (x) { return { x: x, good: false }; }))).forEach(function (o) {
        var l = el('label', 'k-opt', '<input type="checkbox"> <span>' + o.x + '</span>');
        if (o.good) l.setAttribute('data-good', '');
        form.appendChild(l);
      });
      form.appendChild(send);
      form.onsubmit = function (ev) {
        ev.preventDefault();
        var right = true;
        form.querySelectorAll('label').forEach(function (l) {
          var c = l.querySelector('input'), good = l.hasAttribute('data-good');
          c.disabled = true;
          if (good) l.classList.add('good'); else if (c.checked) l.classList.add('bad');
          if (good !== c.checked) { right = false; if (good) l.classList.add('missed'); }
        });
        send.remove(); explain(q, card, right); finish(q, right, card);
      };
      card.appendChild(form);
    } else if (q.k === 'vypocet') {
      var f = el('form', 'k-num'), inp = el('input'), go = el('button', 'pdf', 'Zkontrolovat');
      inp.type = 'text'; inp.inputMode = 'text'; inp.autocomplete = 'off'; inp.setAttribute('aria-label', 'Výsledek' + (q.unit ? ' v ' + q.unit : ''));
      f.appendChild(inp); if (q.unit) f.appendChild(el('span', '', q.unit)); f.appendChild(go);
      f.onsubmit = function (ev) {
        ev.preventDefault();
        var v = inp.value.replace(/[\s\u00a0%]/g, '').replace('−', '-').replace(',', '.');
        if (v === '' || isNaN(+v)) { inp.focus(); return; }
        var right = Math.abs(+v - q.num) <= q.tol + 1e-9;
        inp.disabled = go.disabled = true; explain(q, card, right); finish(q, right, card);
      };
      card.appendChild(f);
    } else {
      var rev = el('button', 'pdf', q.k === 'zapis' ? 'Mám napsáno, ukázat řešení' : 'Mám nakresleno, ukázat řešení'); rev.type = 'button';
      rev.onclick = function () {
        rev.remove(); explain(q, card, null).insertAdjacentHTML('beforeend', q.sol);
        var row = el('div', 'k-self');
        [['Měl/a jsem to správně', true], ['Ještě procvičit', false]].forEach(function (z) {
          var b = el('button', 'k-opt', z[0]); b.type = 'button';
          b.onclick = function () { row.remove(); finish(q, z[1], card); };
          row.appendChild(b);
        });
        card.appendChild(row);
      };
      card.appendChild(rev);
    }
    box.appendChild(card);
  }

  [fTopic, fType, fState].forEach(function (s) { s.onchange = start; });
  document.getElementById('k-reset').onclick = function () { done = {}; save(); progress(); start(); };
  var m = location.hash.match(/^#tema-(\d+)$/); if (m) fTopic.value = m[1];
  progress(); start();
})();
