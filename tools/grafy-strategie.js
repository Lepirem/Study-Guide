// Grafy k předmětu 3SG201. Kreslí je stejný nástroj jako makro (tools/grafy-makro.js), tady jsou jen definice. V Markdownu: {{graf:nazev}}
// Jde o schémata (tvar a poloha křivek), ne o naměřená data. Souřadnice 0–100 na obou osách.
'use strict';
const { graf, G } = require('./grafy-makro.js');

const svisla = x => ({ p: [[x, 0], [x, 92]], c: 'n', old: true });

G['zivotni-cyklus'] = {
  alt: 'Životní cyklus odvětví: tržby rostou a ustálí se, marže klesají, počet firem nejdřív roste a po otřesu klesne.',
  cap: 'Marže klesají od začátku. Počet firem vrcholí při otřesu, potom slabší odpadnou. Tržby celého odvětví rostou až do zralosti.',
  panels: [{
    x: 'čas', y: '',
    lines: {
      v1: svisla(33), v2: svisla(66),
      T: { p: [[2, 4], [18, 9], [33, 24], [50, 54], [66, 74], [92, 80]], smooth: true, c: 'd', l: 'tržby', d: [-14, -7] },
      M: { p: [[2, 82], [20, 76], [40, 58], [62, 34], [92, 20]], smooth: true, c: 's', l: 'marže', d: [-16, 14] },
      F: { p: [[2, 6], [18, 24], [33, 52], [44, 64], [54, 56], [66, 30], [78, 14], [92, 9]], smooth: true, c: 't', l: 'počet firem', d: [-32, 12] }
    },
    texts: [[16, 95, 'zavádění'], [49, 95, 'růst'], [80, 95, 'zralost']]
  }]
};

const bod = (x, y, l) => ({ at: [x, y], l, dx: 8, dy: 4 });
G.bowman = {
  alt: 'Bowmanovy strategické hodiny: osm pozic podle ceny a hodnoty vnímané zákazníkem.',
  cap: 'Pozice 1–5 (levá a horní část) mohou uspět. Pozice 6–8 chtějí víc peněz, než kolik zákazník za danou hodnotu dá.',
  panels: [{
    x: 'cena', y: 'vnímaná hodnota',
    areas: [{ p: [[44, 4], [98, 4], [98, 58], [70, 58], [44, 28]], c: 's' }],
    lines: {},
    pts: [bod(14, 18, '1'), bod(12, 48, '2 nízká cena'), bod(24, 72, '3 hybrid'), bod(48, 86, '4 diferenciace'),
      { at: [82, 78], l: '5 zaostřená dif.', dx: 0, dy: 18, anchor: 'middle' }, bod(86, 46, '6'), bod(80, 18, '7'), bod(50, 12, '8')]
  }]
};

G.space = {
  alt: 'SPACE: čtyři kvadranty podle součtu na ose X a Y, příklad bodu v agresivním kvadrantu.',
  cap: 'Vodorovně konkurenční výhoda + atraktivita odvětví, svisle finanční síla + stabilita prostředí. Bod [3; 2] leží v agresivním kvadrantu, viz řešený příklad 6.',
  panels: [{
    x: 'osa X', y: 'osa Y', zero: 50,
    areas: [{ p: [[50, 50], [98, 50], [98, 96], [50, 96]], c: 'd' }],
    lines: { y: { p: [[50, 2], [50, 98]], c: 'n' } },
    pts: [{ at: [74, 66], l: '[3; 2]' }],
    arrows: [[50, 50, 72.5, 65]],
    texts: [[26, 80, 'konzervativní'], [75, 86, 'agresivní'], [26, 20, 'defenzivní'], [75, 20, 'konkurenční']]
  }]
};

G.naklady = {
  alt: 'Vlevo křivka průměrných nákladů ve tvaru U s minimem, vpravo klesající křivka učení.',
  cap: 'Vlevo úspory z rozsahu: nejlepší objem je v minimu průměrných nákladů. Vpravo křivka učení: s každým dalším kusem od začátku výroby náklady klesají, ale čím dál pomaleji.',
  panels: [
    { title: 'Úspory z rozsahu', x: 'objem výroby za období', y: 'náklady na kus',
      lines: { AC: { p: [[8, 88], [22, 54], [38, 34], [52, 28], [66, 33], [80, 48], [90, 64]], smooth: true, c: 'd', l: 'průměrné', d: [-34, -9] } },
      pts: [{ at: [52, 28], l: 'minimum', gx: 'Q*', dx: -22, dy: 18 }] },
    { title: 'Křivka učení', x: 'celkem vyrobeno od začátku', y: 'náklady na kus',
      lines: { U: { p: [[6, 88], [16, 60], [32, 41], [55, 29], [92, 21]], smooth: true, c: 't' } } }
  ]
};

module.exports = { graf };
