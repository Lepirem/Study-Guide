// Nastavení předmětu 3MI204 Makroekonomie 1; stránky generuje tools/predmet.js, grafy tools/grafy-makro.js ({{graf:nazev}})
'use strict';
const { graf } = require('./grafy-makro.js');

module.exports = {
  CODE: '3MI204', DIR: '3mi204', NAME: 'Makroekonomie 1', graf,
  tahak: 'Tahák: vzorce a posuny křivek',
  pruvodceDesc: ', s grafy.',
  desc: 'průvodce s grafy, řešené příklady, kvíz a tahák.',
  kvizLead: 'porozumění, výpočty a kreslení grafů. U nákresů si vezmi papír a pak se porovnej s řešením.',
  kvizTypy: [['volba', 'výběr odpovědi'], ['vypocet', 'výpočet'], ['nakres', 'nákres']],
  uvod: `<p class="lead">Příprava na závěrečný test: 13 témat, grafy ke všem hlavním modelům, řešené příklady a kvíz.</p>
<p class="note"><strong>Hodí se i na 5EN107 Základy makroekonomie.</strong> Je to jednodušší verze stejného předmětu a pořadí témat tady odpovídá jejímu sylabu.</p>`,
  karty: `  <a class="card" href="pruvodce.html"><strong>{{ikona:book-open}} Průvodce</strong>Všech 13 témat na jedné stránce, s grafy a častými chybami.<span class="meta">Vhodné pro tisk / uložení do PDF</span></a>
  <a class="card" href="priklady.html"><strong>{{ikona:calculator}} Řešené příklady</strong>Typové úlohy s postupem: HDP, multiplikátor, inflace, saldo rozpočtu, AD-AS a další.</a>
  <a class="card" href="kviz.html"><strong>{{ikona:list-checks}} Kvíz</strong>Porozumění, výpočty a kreslení grafů. Pamatuje si, co zopakovat.</a>
  <a class="card" href="temata/A-tahak.html"><strong>{{ikona:pin}} Tahák</strong>Všechny vzorce a přehled, co kterou křivku posune.</a>`,
  literatura: `<ul>
<li>HOLMAN, Robert. <em>Ekonomie</em>. C. H. Beck, 2016. (základní)</li>
<li>NESET, SOUKUP, POŠTA, PAVELKA. <em>Makroekonomie</em>. Management Press, 2018.</li>
<li>WELLS, KRUGMAN. <em>Macroeconomics</em>. Macmillan Learning, 2018.</li>
</ul>`,
};
