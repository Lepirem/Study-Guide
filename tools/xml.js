// Nastavení předmětu 4IZ238 XML; stránky generuje tools/predmet.js
'use strict';
module.exports = {
  CODE: '4IZ238', DIR: '4iz238', NAME: 'XML: teorie a praxe značkovacích jazyků', kod: true,
  tahak: 'Tahák: zápisy a rozdíly',
  pruvodceDesc: ', s ověřenými ukázkami kódu.',
  desc: 'průvodce s ukázkami kódu, úlohy na psaní rukou, kvíz a tahák.',
  kvizLead: 'jedna správná odpověď, víc správných odpovědí a zápis kódu. U zápisu si vezmi papír, test se píše rukou.',
  kvizTypy: [['volba', 'jedna odpověď'], ['vice', 'víc odpovědí'], ['zapis', 'zápis rukou']],
  uvod: `<p class="lead">Příprava na závěrečný test: 13 témat podle přednášek, úlohy na psaní rukou a kvíz.</p>
<p class="note"><strong>Test:</strong> píše se rukou na papír, maximum je 30 bodů a potřebuješ aspoň 18. Termíny a podmínky jsou na <a href="https://4iz238.gitlab.io/zakonceni/" rel="noopener">stránkách předmětu</a>.</p>`,
  karty: `  <a class="card" href="pruvodce.html"><strong>{{ikona:book-open}} Průvodce</strong>Všech 13 témat na jedné stránce, s ukázkami kódu a častými chybami.<span class="meta">Vhodné pro tisk / uložení do PDF</span></a>
  <a class="card" href="priklady.html"><strong>{{ikona:pencil-line}} Řešené příklady</strong>Schéma, XPath, XSLT, FO i XQuery na papír, řešení k rozbalení.</a>
  <a class="card" href="kviz.html"><strong>{{ikona:list-checks}} Kvíz</strong>Jedna i víc správných odpovědí a psaní kódu. Pamatuje si, co zopakovat.</a>
  <a class="card" href="temata/A-tahak.html"><strong>{{ikona:pin}} Tahák</strong>Kostry, které musíš umět zpaměti, a dvojice, které se pletou.</a>`,
  literatura: `<ul>
<li><a href="https://4iz238.gitlab.io/prednasky/" rel="noopener">Přednášky na stránkách předmětu</a> (slidy, studijní materiály a záznamy)</li>
<li><a href="https://4iz238.gitlab.io/cviceni/" rel="noopener">Cvičení</a></li>
<li>KAY, Michael. <em>XSLT 2.0 and XPath 2.0 Programmer's Reference</em>. Wrox, 2008.</li>
</ul>`,
};
