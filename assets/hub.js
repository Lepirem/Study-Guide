// Úvodní stránka: řazení podle kódu, hledání, filtr fakult a kompaktní zobrazení. Bez JavaScriptu zůstanou vidět všechny karty.
(function () {
  'use strict';
  var KEY = 'hub-zobrazeni', FAK = { 1: 'FFÚ', 2: 'FMV', 3: 'FPH', 4: 'FIS', 5: 'NF', 6: 'FM' };
  var box = document.getElementById('predmety'), tools = document.getElementById('hub-tools');
  var search = document.getElementById('h-hledat'), facs = document.getElementById('h-fakulty');
  var view = document.getElementById('h-kody'), none = document.getElementById('h-nic');
  var placeholder = box.querySelector('.placeholder'), fac = '';

  function norm(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function code(c) { return c.querySelector('.code').textContent.trim(); }

  var cards = Array.prototype.slice.call(box.querySelectorAll('a.card'));
  cards.sort(function (a, b) { return code(a) < code(b) ? -1 : 1; });
  cards.forEach(function (c) {
    box.insertBefore(c, placeholder);
    c.title = code(c) + ' – ' + c.querySelector('strong').textContent.trim();
    c.setAttribute('aria-label', c.title);
  });
  var texts = cards.map(function (c) { return norm(c.textContent); });

  function apply() {
    var words = norm(search.value).split(' '), shown = 0;
    cards.forEach(function (c, i) {
      var ok = (!fac || code(c)[0] === fac) && words.every(function (w) { return texts[i].indexOf(w) >= 0; });
      c.hidden = !ok; if (ok) shown++;
    });
    placeholder.hidden = !!fac || !!search.value.trim() || view.checked;
    none.hidden = shown > 0;
  }
  function facButton(value, label) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'h-fac' + (value ? ' f' + value : ''); b.textContent = label;
    b.setAttribute('aria-pressed', String(value === fac));
    b.addEventListener('click', function () {
      fac = value;
      Array.prototype.forEach.call(facs.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      apply();
    });
    facs.appendChild(b);
  }
  facButton('', 'Vše');
  cards.map(function (c) { return code(c)[0]; }).filter(function (d, i, a) { return a.indexOf(d) === i; })
    .forEach(function (d) { facButton(d, FAK[d] || d); });

  function setView() { box.classList.toggle('kody', view.checked); apply(); }
  try { view.checked = localStorage.getItem(KEY) === 'kody'; } catch (e) { /* bez uložení */ }
  view.addEventListener('change', function () {
    try { localStorage.setItem(KEY, view.checked ? 'kody' : 'karty'); } catch (e) { /* bez uložení */ }
    setView();
  });
  search.addEventListener('input', apply);
  tools.hidden = false;
  setView();
})();
