// Nastavení předmětu 3SG201 Strategická analýza; stránky generuje tools/predmet.js, grafy tools/grafy-strategie.js ({{graf:nazev}})
'use strict';
const { graf } = require('./grafy-strategie.js');

module.exports = {
  CODE: '3SG201', DIR: '3sg201', NAME: 'Strategická analýza', graf,
  tahak: 'Tahák: nástroje, vzorce a záludnosti',
  pruvodceDesc: ', od SCQ po konkurenční strategie.',
  desc: 'průvodce, řešené příklady, kvíz a tahák.',
  kvizLead: 'rozlišení podobných pojmů, krátké situace a výpočty. Otázky jsou vlastní, ne opsané z testů.',
  kvizTypy: [['volba', 'jedna odpověď'], ['vice', 'víc odpovědí'], ['vypocet', 'výpočet']],
  uvod: `<p class="lead">Příprava na závěrečný test: 13 témat podle sylabu, řešené příklady, kvíz a tahák.</p>
<p class="note"><strong>Podoba testu:</strong> starší testy byly s výběrem ze čtyř odpovědí a občas s krátkým výpočtem. Letošní podobu si ověř u vyučujícího.</p>`,
  karty: `  <a class="card" href="pruvodce.html"><strong>{{ikona:book-open}} Průvodce</strong>Všech 13 témat na jedné stránce, s tabulkami a častými chybami.<span class="meta">Vhodné pro tisk / uložení do PDF</span></a>
  <a class="card" href="priklady.html"><strong>{{ikona:calculator}} Řešené příklady</strong>SCQ, HHI, výplatní matice, VRIO, BCG, SPACE, finanční ukazatele, NPV a scénáře.</a>
  <a class="card" href="kviz.html"><strong>{{ikona:list-checks}} Kvíz</strong>Situace, podobné pojmy a výpočty. Pamatuje si, co zopakovat.</a>
  <a class="card" href="temata/A-tahak.html"><strong>{{ikona:pin}} Tahák</strong>Všechny nástroje a vzorce, dvojice, které se pletou, a sporné odpovědi z kolujících sad.</a>`,
  literatura: `<ul>
<li>TYLL, Ladislav. <em>Podniková strategie</em>. C. H. Beck, 2014.</li>
<li>GRANT, Robert M. <em>Contemporary Strategy Analysis</em>. Wiley, 2013.</li>
<li>JOHNSON, WHITTINGTON, REGNÉR, SCHOLES, ANGWIN. <em>Exploring Strategy</em>. Pearson, 2017.</li>
<li>LINDGREN, BANDHOLD. <em>Scenario Planning</em>. Palgrave Macmillan, 2009.</li>
</ul>`,
};
