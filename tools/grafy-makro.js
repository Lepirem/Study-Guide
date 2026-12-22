// Grafy k předmětu 3MI204 jako inline SVG. V Markdownu: {{graf:nazev}}
// Souřadnice 0–100 na obou osách (počátek vlevo dole). Rovnovážné body se počítají jako průsečíky křivek (X('AD','SAS')).
// Barvy: d = poptávka / výdaje (modrá), s = nabídka (oranžová), t = třetí křivka (zelená), n = svislé a pomocné (šedá).
// Původní poloha křivky je čárkovaně (old: true), nová plně.
'use strict';

const W = 330, H = 270, L = 46, R = 34, T = 22, B = 38;
const px = x => L + x / 100 * (W - L - R);
const py = y => H - B - y / 100 * (H - T - B);
const f = n => Math.round(n * 10) / 10;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// "Y_1" → dolní index, "Y*" zůstává
const lab = s => esc(s).replace(/_([0-9A-Za-zěščřžýáíéúůČŠŽ]+)/g, '<tspan dy="3" font-size="75%">$1</tspan><tspan dy="-3">\u200b</tspan>');

// průsečík dvou úseček (jako přímek)
function cross(a, b) {
  const [[x1, y1], [x2, y2]] = a, [[x3, y3], [x4, y4]] = b;
  const d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  const p = x1 * y2 - y1 * x2, q = x3 * y4 - y3 * x4;
  return [(p * (x3 - x4) - (x1 - x2) * q) / d, (p * (y3 - y4) - (y1 - y2) * q) / d];
}

// panel: { title, x, y, zero (vodorovná osa uprostřed), lines: {klic: {p:[[x,y],…], c, l, old, at, curve}},
//          pts: [{at:[x,y] | X:['AD','SAS'], l, gx, gy, dx, dy}], arrows: [[x1,y1,x2,y2]], areas: [{p, l, lx, ly, c}], texts }
function panel(g, ox) {
  const out = [];
  const yAxis0 = g.zero != null ? g.zero : 0;
  const P = (x, y) => `${f(px(x) + ox)},${f(py(y))}`;
  if (g.title) out.push(`<text class="gt" x="${f(ox + (L + W - R) / 2)}" y="13" text-anchor="middle">${lab(g.title)}</text>`);
  for (const a of g.areas || []) {
    out.push(`<polygon class="ga ${a.c || 'n'}" points="${a.p.map(q => P(...q)).join(' ')}"/>`);
    if (a.l) out.push(`<text class="gs" x="${f(px(a.lx) + ox)}" y="${f(py(a.ly))}" text-anchor="middle">${lab(a.l)}</text>`);
  }
  // osy
  out.push(`<path class="ax" d="M${P(0, 100)} L${P(0, 0)} M${P(0, yAxis0)} L${P(100, yAxis0)}"/>`);
  out.push(`<path class="axh" d="M${f(px(0) + ox - 3.5)},${f(py(100) + 5)} L${P(0, 100)} L${f(px(0) + ox + 3.5)},${f(py(100) + 5)} M${f(px(100) + ox - 5)},${f(py(yAxis0) - 3.5)} L${P(100, yAxis0)} L${f(px(100) + ox - 5)},${f(py(yAxis0) + 3.5)}"/>`);
  out.push(`<text class="gx" x="${f(px(0) + ox + 7)}" y="${f(py(100) + 5)}">${lab(g.y)}</text>`);
  out.push(`<text class="gx" x="${f(px(100) + ox + 26)}" y="${f(py(yAxis0) + (g.zero != null ? 16 : 32))}" text-anchor="end">${lab(g.x)}</text>`);
  // body: nejdřív vodicí čáry, potom křivky, nakonec body
  const pts = (g.pts || []).map(p => ({ ...p, at: p.at || cross(g.lines[p.X[0]].p, g.lines[p.X[1]].p) }));
  for (const p of pts) {
    const [x, y] = p.at;
    if (p.gx) {
      out.push(`<path class="gd" d="M${P(x, y)} L${P(x, yAxis0)}"/>`);
      out.push(`<text class="gl" x="${f(px(x) + ox + (p.gxd || 0))}" y="${f(py(yAxis0) + 14)}" text-anchor="middle">${lab(p.gx)}</text>`);
    }
    if (p.gy) {
      out.push(`<path class="gd" d="M${P(x, y)} L${P(0, y)}"/>`);
      out.push(`<text class="gl" x="${f(px(0) + ox - 5)}" y="${f(py(y) + 4 + (p.gyd || 0))}" text-anchor="end">${lab(p.gy)}</text>`);
    }
  }
  for (const ln of Object.values(g.lines)) {
    const cls = `gc ${ln.c || 'n'}${ln.old ? ' old' : ''}`;
    const d = ln.curve
      ? `M${P(...ln.p[0])} C${ln.p.slice(1).map(q => P(...q)).join(' ')}`
      : ln.smooth ? smooth(ln.p.map(q => [px(q[0]) + ox, py(q[1])])) : 'M' + ln.p.map(q => P(...q)).join(' L');
    out.push(`<path class="${cls}" d="${d}"/>`);
    if (ln.l) {
      const e = ln.at === 'start' ? ln.p[0] : ln.p[ln.p.length - 1];
      const [dx, dy] = ln.d || [4, 4];
      out.push(`<text class="gl b" x="${f(px(e[0]) + ox + dx)}" y="${f(py(e[1]) + dy)}"${ln.anchor ? ` text-anchor="${ln.anchor}"` : ''}>${lab(ln.l)}</text>`);
    }
  }
  for (const a of g.arrows || []) {
    const [x1, y1, x2, y2] = [px(a[0]) + ox, py(a[1]), px(a[2]) + ox, py(a[3])];
    const n = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / n, uy = (y2 - y1) / n;
    const h = 5;
    out.push(`<path class="gr" d="M${f(x1)},${f(y1)} L${f(x2)},${f(y2)} M${f(x2 - h * ux - h * .7 * uy)},${f(y2 - h * uy + h * .7 * ux)} L${f(x2)},${f(y2)} L${f(x2 - h * ux + h * .7 * uy)},${f(y2 - h * uy - h * .7 * ux)}"/>`);
  }
  for (const p of pts) {
    if (p.hide) continue;
    const [x, y] = p.at;
    out.push(`<circle class="gp" cx="${f(px(x) + ox)}" cy="${f(py(y))}" r="4.2"/>`);
    if (p.l) out.push(`<text class="gl b" x="${f(px(x) + ox + (p.dx != null ? p.dx : 7))}" y="${f(py(y) + (p.dy != null ? p.dy : -7))}"${p.anchor ? ` text-anchor="${p.anchor}"` : ''}>${lab(p.l)}</text>`);
  }
  for (const t of g.texts || []) out.push(`<text class="gs" x="${f(px(t[0]) + ox)}" y="${f(py(t[1]))}" text-anchor="${t[3] || 'middle'}">${lab(t[2])}</text>`);
  return out.join('');
}

function smooth(q) {
  let d = `M${f(q[0][0])},${f(q[0][1])}`;
  for (let i = 0; i < q.length - 1; i++) {
    const a = q[i - 1] || q[i], b = q[i], c = q[i + 1], e = q[i + 2] || c;
    d += ` C${f(b[0] + (c[0] - a[0]) / 6)},${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)},${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])},${f(c[1])}`;
  }
  return d;
}

// ---------- stavebnice AD-AS ----------
const ad = k => [[14 + k, 86], [80 + k, 20]];
const sas = k => [[16 + k, 22], [82 + k, 88]];
const las = k => [[50 + k, 0], [50 + k, 92]];
const LASl = { l: 'LAS', d: [-12, -5] };
const adas = o => ({ x: 'reálný HDP (Y)', y: 'cenová hladina (P)', ...o });

const G = {};

// ---------- téma 3 ----------
const deg45 = { p: [[0, 0], [92, 92]], c: 'n', l: '45°', d: [-4, -5] };
G['spotreba-uspory'] = {
  alt: 'Spotřební funkce protíná linii 45° v bodě zlomu, úsporová funkce v tomtéž důchodu protíná osu.',
  cap: 'Vlevo od bodu zlomu domácnosti spotřebovávají víc, než vydělají (záporné úspory), vpravo spoří. Obě funkce patří k sobě: kde C protíná linii 45°, tam S protíná nulu.',
  panels: [
    { title: 'Spotřební funkce', x: 'disponibilní důchod (YD)', y: 'spotřeba (C)',
      lines: { a: deg45, C: { p: [[0, 20], [92, 75.2]], c: 'd', l: 'C', d: [4, 5] } },
      pts: [{ X: ['a', 'C'], l: 'bod zlomu (S = 0)', gx: 'YD_0', dx: 8, dy: 15 }], texts: [[-7, 19, 'Ca']] },
    { title: 'Úsporová funkce', x: 'disponibilní důchod (YD)', y: 'úspory (S)', zero: 40,
      lines: { o: { p: [[0, 40], [1, 40]], c: 'n' }, S: { p: [[0, 20], [92, 56.8]], c: 's', l: 'S', d: [4, 4] } },
      pts: [{ at: [50, 40], l: 'YD_0', dx: -4, dy: -9 }], texts: [[-8, 19, '−Ca']] }]
};
const cBase = (n, o) => ({ x: 'YD', y: 'C', lines: { C0: { p: [[0, 30], [88, 66]], c: 'd', old: true, l: 'C_0', d: [4, 5] }, C1: { c: 'd', l: 'C_1', ...n } }, ...o });
G['spotreba-posuny'] = {
  alt: 'Tři změny spotřební funkce: otočení nahoru, posun dolů, posun nahoru.',
  cap: 'Mění se <strong>sklon</strong> (mezní sklon ke spotřebě <em>c</em>) => křivka se otočí. Mění se <strong>autonomní spotřeba</strong> (očekávání, bohatství, úroková míra) => křivka se posune rovnoběžně.',
  panels: [
    cBase({ p: [[0, 30], [88, 88]] }, { title: 'pokles s (= růst c)', arrows: [[70, 62, 66, 71]] }),
    cBase({ p: [[0, 12], [88, 48]] }, { title: 'negativní očekávání', arrows: [[45, 46, 45, 33]] }),
    cBase({ p: [[0, 48], [88, 84]] }, { title: 'růst bohatství', arrows: [[45, 51, 45, 64]] })]
};
G['model45'] = {
  alt: 'Model 45°: křivka plánovaných výdajů AE protíná linii 45° v rovnovážném produktu Y*.',
  cap: 'Vlevo od Y* jsou plánované výdaje vyšší než produkt => zásoby neplánovaně klesají => firmy zvýší výrobu. Vpravo se zásoby hromadí => firmy výrobu sníží. Ekonomika proto směřuje k Y*.',
  panels: [
    { title: 'Rovnovážný produkt', x: 'produkt (Y)', y: 'výdaje (AE)',
      areas: [{ p: [[0, 0], [0, 28], [56, 56]], l: 'AE > Y', lx: 13, ly: 24, c: 'd' }, { p: [[56, 56], [92, 92], [92, 74]], c: 's', l: 'AE < Y', lx: 87, ly: 58 }],
      lines: { a: deg45, AE: { p: [[0, 28], [92, 74]], c: 'd', l: 'AE', d: [4, 5] } },
      pts: [{ X: ['a', 'AE'], l: 'E', gx: 'Y*', dx: -4, dy: -9, anchor: 'end' }], texts: [[-6, 27, 'A']] },
    { title: 'Růst autonomních výdajů (ΔA)', x: 'produkt (Y)', y: 'výdaje (AE)',
      lines: { a: deg45, A0: { p: [[0, 18], [92, 64]], c: 'd', old: true, l: 'AE_0', d: [4, 5] }, A1: { p: [[0, 36], [92, 82]], c: 'd', l: 'AE_1', d: [4, 6] } },
      pts: [{ X: ['a', 'A0'], l: 'E_0', gx: 'Y_0', dx: 7, dy: 13 }, { X: ['a', 'A1'], l: 'E_1', gx: 'Y_1', dx: -5, dy: -9, anchor: 'end' }],
      arrows: [[12, 26, 12, 40], [40, 5, 68, 5]], texts: [[54, 9, 'ΔY > ΔA'], [18, 31, 'ΔA']] }]
};

// ---------- téma 4 ----------
const mm = o => ({ x: 'množství peněz (M)', y: 'úroková míra (i)', ...o });
const md = k => [[10 + k, 88], [82 + k, 16]];
G['trh-penez'] = {
  alt: 'Trh peněz: svislá nabídka MS a klesající poptávka MD určují úrokovou míru.',
  cap: 'Nabídka peněz je svislá – určuje ji centrální banka bez ohledu na úrokovou míru. Důchod a cenová hladina hýbou poptávkou (MD), centrální banka hýbe nabídkou (MS).',
  panels: [
    mm({ title: 'růst HDP nebo P', lines: { MS: { p: [[48, 0], [48, 84]], c: 's', l: 'MS', d: [-9, -4] }, D0: { p: md(0), c: 'd', old: true, l: 'MD_0', at: 'end', d: [-14, 14] }, D1: { p: md(16), c: 'd', l: 'MD_1', d: [-6, -7] } },
      pts: [{ X: ['MS', 'D0'], l: 'E_0', gy: 'i_0', dx: -20, dy: 14 }, { X: ['MS', 'D1'], l: 'E_1', gy: 'i_1' }], arrows: [[24, 78, 35, 78]] }),
    mm({ title: 'centrální banka zvýší MS', lines: { M0: { p: [[38, 0], [38, 84]], c: 's', old: true, l: 'MS_0', d: [-13, -4] }, M1: { p: [[60, 0], [60, 84]], c: 's', l: 'MS_1', d: [-9, -4] }, D: { p: md(0), c: 'd', l: 'MD', d: [3, 4] } },
      pts: [{ X: ['M0', 'D'], l: 'E_0', gy: 'i_0' }, { X: ['M1', 'D'], l: 'E_1', gy: 'i_1' }], arrows: [[41, 74, 57, 74]] })]
};

// ---------- téma 5 ----------
G['adas'] = {
  alt: 'Model AD-AS v dlouhodobé rovnováze: AD, SAS a LAS se protínají v jednom bodě.',
  cap: 'Základní graf celé druhé půlky kurzu. V dlouhodobé rovnováze se všechny tři křivky protínají v jednom bodě a produkt je na potenciálu (Y*).',
  panels: [adas({ title: 'Dlouhodobá rovnováha', lines: { LAS: { p: las(0), ...LASl }, AD: { p: [[14, 86], [86, 14]], c: 'd', l: 'AD' }, SAS: { p: [[14, 14], [86, 86]], c: 's', l: 'SAS' } }, pts: [{ X: ['AD', 'SAS'], l: 'E', gx: 'Y*', gy: 'P*', dx: 9, dy: 4 }] })]
};
G['adas-posuny'] = {
  alt: 'Posuny křivek AD, SAS a LAS doprava.',
  cap: 'Růst křivky = posun <strong>doprava</strong>, pokles = posun <strong>doleva</strong>. Změna samotné cenové hladiny křivkou neposouvá, jen se po ní pohybujeme.',
  panels: [
    adas({ x: 'Y', y: 'P', title: 'AD roste', lines: { a: { p: ad(-6), c: 'd', old: true, l: 'AD_0', d: [-8, 14] }, b: { p: ad(14), c: 'd', l: 'AD_1', d: [-4, 14] } }, arrows: [[37, 57, 53, 57]] }),
    adas({ x: 'Y', y: 'P', title: 'SAS roste', lines: { a: { p: sas(-8), c: 's', old: true, l: 'SAS_0', d: [-12, -5] }, b: { p: sas(12), c: 's', l: 'SAS_1', d: [-10, -5] } }, arrows: [[45, 57, 58, 57]] }),
    adas({ x: 'Y', y: 'P', title: 'LAS roste', lines: { a: { p: las(-14), old: true, l: 'LAS_0', d: [-14, -5] }, b: { p: las(14), l: 'LAS_1', d: [-12, -5] } }, arrows: [[40, 50, 60, 50]] })]
};
G['mena-adas'] = {
  alt: 'Znehodnocení měny posune SAS doleva a AD doprava.',
  cap: 'Znehodnocení koruny: dovážené vstupy zdraží => SAS doleva. Náš export je pro cizinu levnější a dovoz dražší => NX roste => AD doprava. Zhodnocení funguje přesně opačně.',
  panels: [
    adas({ title: 'SAS: dražší dovezené vstupy', lines: { a: { p: sas(8), c: 's', old: true, l: 'SAS_0', d: [-8, -5] }, b: { p: sas(-12), c: 's', l: 'SAS_1', d: [-16, -5] } }, arrows: [[57, 57, 43, 57]] }),
    adas({ title: 'AD: vyšší čistý export', lines: { a: { p: ad(-6), c: 'd', old: true, l: 'AD_0', d: [-8, 14] }, b: { p: ad(14), c: 'd', l: 'AD_1', d: [-4, 14] } }, arrows: [[37, 57, 53, 57]] })]
};

// šoky: K0 → KO → DO
const S0 = [[14, 14], [86, 86]], D0 = [[14, 86], [86, 14]];
const sh = (p, k) => p.map(([x, y]) => [x + k, y]);
G['as-pojeti'] = {
  alt: 'Tři pojetí krátkodobé nabídky: klasické svislé, keynesovské ploché a pak strmé, monetaristické rostoucí s návratem na potenciál.',
  cap: 'Stejný růst AD, tři závěry. <strong>Klasikové:</strong> jen vyšší ceny. <strong>Keynes:</strong> pod potenciálem hlavně vyšší produkt. <strong>Monetaristé:</strong> produkt vzroste jen dočasně (KO), pak SAS ustoupí a zůstanou vyšší ceny (DO).',
  panels: [
    adas({ x: 'Y', y: 'P', title: 'klasikové', lines: { L: { p: las(0), c: 's', l: 'SAS = LAS', d: [-28, -5] }, a: { p: ad(-9), c: 'd', old: true, l: 'AD_0', d: [-8, 14] }, b: { p: ad(12), c: 'd', l: 'AD_1', d: [-4, 14] } },
      pts: [{ X: ['L', 'a'], gx: 'Y*', gy: 'P_0' }, { X: ['L', 'b'], gy: 'P_1' }], arrows: [[25, 66, 39, 66]] }),
    adas({ x: 'Y', y: 'P', title: 'Keynes', lines: { L: { p: las(22), ...LASl }, S: { p: [[4, 24], [20, 25], [38, 28], [54, 34], [66, 46], [73, 64], [76, 86]], c: 's', smooth: true, l: 'SAS', d: [3, 4] }, a: { p: [[8, 58], [50, 16]], c: 'd', old: true, l: 'AD_0', d: [-6, 13] }, b: { p: [[28, 60], [74, 14]], c: 'd', l: 'AD_1', d: [-2, 13] } },
      pts: [{ at: [38, 28], gx: 'Y_0', gy: 'P_0' }, { at: [54, 34], gx: 'Y_1', gy: 'P_1' }], arrows: [[18, 53, 33, 53]] }),
    adas({ x: 'Y', y: 'P', title: 'monetaristé', lines: { L: { p: las(0), ...LASl }, s0: { p: S0, c: 's', old: true, l: 'SAS_0', d: [-2, -5] }, s1: { p: [[6, 30], [64, 88]], c: 's', l: 'SAS_1', d: [-14, -5] }, a: { p: D0, c: 'd', old: true, l: 'AD_0', d: [-14, 14] }, b: { p: [[33, 91], [96, 28]], c: 'd', l: 'AD_1', d: [-2, 14] } },
      pts: [{ X: ['a', 's0'], gx: 'Y*' }, { X: ['b', 's0'], l: 'KO', gx: 'Y_1', dx: 8, dy: 5 }, { X: ['L', 'b'], l: 'DO', dx: -25, dy: 1 }] })]
};
G['sok-ad-plus'] = {
  alt: 'Růst AD: krátkodobá rovnováha KO nad potenciálem, dlouhodobá DO na potenciálu s vyšší cenovou hladinou.',
  cap: '<strong>Kladný poptávkový šok</strong> (např. růst exportu nebo G). KO: vyšší Y i P (expanze). Pak rostou mzdy a ceny vstupů => SAS doleva => DO: produkt zpět na Y*, cenová hladina trvale vyšší.',
  panels: [
    adas({ title: '1. krátké období', lines: { LAS: { p: las(0), ...LASl }, A0: { p: sh(D0, -0), c: 'd', old: true, l: 'AD_0', d: [-14, 14] }, A1: { p: [[33, 91], [96, 28]], c: 'd', l: 'AD_1', d: [0, 14] }, S: { p: S0, c: 's', l: 'SAS', d: [2, -3] } },
      pts: [{ X: ['A0', 'S'], l: 'E_0', gx: 'Y*', gy: 'P_0', dx: -20, dy: 4 }, { X: ['A1', 'S'], l: 'KO', gx: 'Y_1', gy: 'P_1', dx: 9, dy: 5 }], arrows: [[30, 73, 46, 73]] }),
    adas({ title: '2. dlouhé období', lines: { LAS: { p: las(0), ...LASl }, A1: { p: [[33, 91], [96, 28]], c: 'd', l: 'AD_1', d: [0, 14] }, S: { p: S0, c: 's', old: true, l: 'SAS_0', d: [2, -3] }, S1: { p: [[6, 30], [64, 88]], c: 's', l: 'SAS_1', d: [3, -3] } },
      pts: [{ X: ['A1', 'S'], l: 'KO', gx: 'Y_1', dx: 9, dy: 5 }, { X: ['LAS', 'A1'], l: 'DO', gx: 'Y*', gy: 'P_2', dx: -25, dy: 1 }], arrows: [[33, 36, 19, 36]] })]
};
G['sok-ad-minus'] = {
  alt: 'Pokles AD: krátkodobá rovnováha KO pod potenciálem, dlouhodobá DO na potenciálu s nižší cenovou hladinou.',
  cap: '<strong>Záporný poptávkový šok</strong> (např. pokles exportu nebo investic). KO: nižší Y i P (recese). Vysoká nezaměstnanost tlačí mzdy dolů => SAS doprava => DO: produkt zpět na Y*, cenová hladina nižší.',
  panels: [
    adas({ title: '1. krátké období', lines: { LAS: { p: las(0), ...LASl }, A0: { p: D0, c: 'd', old: true, l: 'AD_0', d: [2, 6] }, A1: { p: [[4, 72], [66, 10]], c: 'd', l: 'AD_1', d: [-4, 12] }, S: { p: S0, c: 's', l: 'SAS', d: [2, -3] } },
      pts: [{ X: ['A0', 'S'], l: 'E_0', gx: 'Y*', gy: 'P_0', dx: 9, dy: 4 }, { X: ['A1', 'S'], l: 'KO', gx: 'Y_1', gy: 'P_1', dx: -23, dy: -1 }], arrows: [[32, 66, 14, 66]] }),
    adas({ title: '2. dlouhé období', lines: { LAS: { p: las(0), ...LASl }, A1: { p: [[4, 72], [66, 10]], c: 'd', l: 'AD_1', d: [-4, 12] }, S: { p: S0, c: 's', old: true, l: 'SAS_0', d: [-6, -5] }, S1: { p: [[36, 12], [94, 70]], c: 's', l: 'SAS_1', d: [-6, -7] } },
      pts: [{ X: ['A1', 'S'], l: 'KO', gx: 'Y_1', dx: -23, dy: -1 }, { X: ['LAS', 'A1'], l: 'DO', gx: 'Y*', gy: 'P_2', dx: 9, dy: 5 }], arrows: [[70, 65, 83, 65]] })]
};
G['sok-sas-minus'] = {
  alt: 'Pokles SAS: produkt klesne pod potenciál a cenová hladina vzroste (stagflace).',
  cap: '<strong>Záporný nabídkový šok</strong> (např. dražší ropa) = <strong>nabídková inflace</strong>. KO: Y klesá a P roste zároveň (stagflace). Když šok odezní nebo klesnou mzdy, SAS se vrací a DO je v původním bodě.',
  panels: [
    adas({ title: 'dražší ropa => SAS doleva', lines: { LAS: { p: las(0), ...LASl }, A: { p: D0, c: 'd', l: 'AD' }, S0: { p: S0, c: 's', old: true, l: 'SAS_0', d: [-2, -5] }, S1: { p: [[4, 32], [58, 86]], c: 's', l: 'SAS_1', d: [2, -4] } },
      pts: [{ X: ['A', 'S0'], l: 'E_0 = DO', gx: 'Y*', gy: 'P_0', dx: 10, dy: 4 }, { X: ['A', 'S1'], l: 'KO', gx: 'Y_1', gy: 'P_1', dx: -8, dy: -9, anchor: 'middle' }], arrows: [[33, 29, 12, 29]] })]
};
G['inflace-typy'] = {
  alt: 'Poptávková inflace: AD doprava. Nabídková inflace: SAS doleva.',
  cap: 'Cenová hladina roste v obou případech. Rozliší je produkt: u <strong>poptávkové</strong> inflace Y roste, u <strong>nabídkové</strong> klesá.',
  panels: [
    adas({ title: 'Poptávková inflace', lines: { LAS: { p: las(0), ...LASl }, A0: { p: D0, c: 'd', old: true, l: 'AD_0', d: [-14, 14] }, A1: { p: [[33, 91], [96, 28]], c: 'd', l: 'AD_1', d: [0, 14] }, S: { p: S0, c: 's', l: 'SAS', d: [2, -3] } },
      pts: [{ X: ['A0', 'S'], l: 'E_0', gx: 'Y*', gy: 'P_0', dx: -20, dy: 4 }, { X: ['A1', 'S'], l: 'E_1', gx: 'Y_1', gy: 'P_1', dx: 9, dy: 5 }], arrows: [[30, 73, 46, 73]] }),
    adas({ title: 'Nabídková inflace', lines: { LAS: { p: las(0), ...LASl }, A: { p: D0, c: 'd', l: 'AD' }, S0: { p: S0, c: 's', old: true, l: 'SAS_0', d: [-2, -5] }, S1: { p: [[4, 32], [58, 86]], c: 's', l: 'SAS_1', d: [2, -4] } },
      pts: [{ X: ['A', 'S0'], l: 'E_0', gx: 'Y*', gy: 'P_0', dx: 10, dy: 4 }, { X: ['A', 'S1'], l: 'E_1', gx: 'Y_1', gy: 'P_1', dx: -4, dy: -9, anchor: 'middle' }], arrows: [[33, 29, 12, 29]] })]
};

// ---------- téma 6 ----------
G['cyklus'] = {
  alt: 'Skutečný produkt kolísá kolem rostoucího potenciálního produktu.',
  cap: 'Potenciální produkt roste plynule (ekonomický růst), skutečný kolem něj kolísá (hospodářský cyklus). Vybarvená plocha je produkční mezera: modrá kladná (expanze), oranžová záporná (recese).',
  panels: [
    { title: 'Hospodářský cyklus', x: 'čas', y: 'reálný HDP',
      lines: { Yp: { p: [[0, 24], [92, 70]], c: 'n', l: 'Y*' }, Y: { p: [[0, 24], [6, 35], [13, 45], [20, 50], [28, 48], [37, 42.5], [46, 37], [54, 36], [62, 43], [70, 59], [78, 76], [86, 86], [92, 88]], c: 'd', smooth: true, l: 'Y' } },
      pts: [{ at: [20, 50], l: 'vrchol', dx: 0, dy: -9, anchor: 'middle' }, { at: [54, 36], l: 'dno', dx: 0, dy: 17, anchor: 'middle' }], areas: [{ p: [[0, 24], [6, 35], [13, 45], [20, 50], [28, 48], [37, 42.5]], c: 'd' }, { p: [[37, 42.5], [46, 37], [54, 36], [62, 43], [70, 59]], c: 's' }] },
    adas({ y: 'P', title: 'Ekonomický růst', lines: { L0: { p: las(-14), old: true, l: 'LAS_0', d: [-14, -5] }, L1: { p: las(14), l: 'LAS_1', d: [-12, -5] }, S0: { p: sh(S0, -14), c: 's', old: true, l: 'SAS_0', d: [-12, -5] }, S1: { p: [[46, 15.2], [94, 63.2]], c: 's', l: 'SAS_1', d: [-6, -7] }, A: { p: [[8, 66.8], [88, 18.8]], c: 'd', l: 'AD', d: [4, 6] } },
      pts: [{ X: ['L0', 'A'], l: 'E_0', gx: 'Y*_0', dx: 8, dy: -5 }, { X: ['L1', 'A'], l: 'E_1', gx: 'Y*_1', dx: 8, dy: -5 }], arrows: [[40, 8, 60, 8]] })]
};
G['mezery'] = {
  alt: 'Recesní mezera: rovnováha AD a SAS vlevo od LAS. Inflační mezera: rovnováha vpravo od LAS.',
  cap: 'Průsečík AD a SAS (krátkodobá rovnováha) neleží na LAS. <strong>Vlevo</strong> od potenciálu je recese a nevyužité zdroje, <strong>vpravo</strong> přetížené zdroje a tlak na růst cen.',
  panels: [
    adas({ title: 'recesní mezera (Y < Y*)', lines: { LAS: { p: las(14), ...LASl }, A: { p: ad(-8), c: 'd', l: 'AD', d: [-4, 14] }, S: { p: S0, c: 's', l: 'SAS', d: [2, -3] } }, pts: [{ X: ['A', 'S'], l: 'E', gx: 'Y', gy: 'P', dx: -4, dy: -9, anchor: 'end' }, { at: [64, 0], gx: 'Y*', hide: true }], arrows: [[48, 6, 62, 6]] }),
    adas({ title: 'inflační mezera (Y > Y*)', lines: { LAS: { p: las(-8), ...LASl, d: [5, -5] }, A: { p: ad(8), c: 'd', l: 'AD', d: [-4, 14] }, S: { p: S0, c: 's', l: 'SAS', d: [2, -3] } }, pts: [{ X: ['A', 'S'], l: 'E', gx: 'Y', gy: 'P', dx: 9, dy: 4 }, { at: [42, 0], gx: 'Y*', hide: true }], arrows: [[43.5, 6, 53, 6]] })]
};

// ---------- téma 7 ----------
G['trh-prace'] = {
  alt: 'Trh práce s mzdou nad rovnovážnou úrovní: nabídka práce převyšuje poptávku.',
  cap: 'Při mzdě w<sub>1</sub> nad rovnováhou (minimální mzda, odbory) chce pracovat L<sub>S</sub> lidí, ale firmy zaměstnají jen L<sub>D</sub>. Rozdíl = <strong>nedobrovolná nezaměstnanost</strong>.',
  panels: [
    { title: 'Mzda nad rovnováhou', x: 'množství práce (L)', y: 'mzdová sazba (w)',
      lines: { D: { p: [[12, 88], [86, 14]], c: 'd', l: 'D_L', d: [3, 5] }, S: { p: [[12, 12], [86, 86]], c: 's', l: 'S_L', d: [3, 0] }, w: { p: [[0, 72], [92, 72]], c: 't', l: 'w_1', at: 'start', d: [-17, 4] } },
      pts: [{ X: ['D', 'S'], l: 'E', gx: 'L*', gy: 'w*', dx: 9, dy: 4 }, { X: ['D', 'w'], gx: 'L_D' }, { X: ['S', 'w'], gx: 'L_S' }], arrows: [[45, 77, 30, 77], [57, 77, 70, 77]], texts: [[50, 82, 'nezaměstnanost']] }]
};

// ---------- téma 8 ----------
// osy: u 0–10 % → 0–100; π 0–10 % → 0–100
G['phillips'] = {
  alt: 'Krátkodobá Phillipsova křivka klesá a protíná svislou dlouhodobou křivku v bodě přirozené nezaměstnanosti a očekávané inflace.',
  cap: 'SPC <strong>vždy</strong> protíná LPC v bodě [u*, π<sup>e</sup>]. Vlevo (údaje u* = 5 %, π<sup>e</sup> = 3 %, u = 3 %, π = 6 %): nezaměstnanost je pod přirozenou mírou, takže inflace je nad očekávanou. Vpravo: když lidé čekají vyšší inflaci, SPC se posune nahoru a volba „méně nezaměstnanosti za víc inflace“ zmizí.',
  panels: [
    { title: 'Jak zanést zadané údaje', x: 'nezaměstnanost (u, %)', y: 'inflace (π, %)',
      lines: { LPC: { p: [[50, 0], [50, 92]], l: 'LPC', d: [-11, -5] }, SPC: { p: [[14, 84], [66, 6]], c: 'd', l: 'SPC', d: [4, 2] } },
      pts: [{ at: [50, 30], l: 'E', gx: 'u* = 5', gy: 'π^e = 3', dx: 8, dy: -6, gyd: 0 }, { at: [30, 60], l: 'A', gx: 'u = 3', gy: 'π = 6', dx: 8, dy: -5 }] },
    { title: 'Růst očekávané inflace', x: 'nezaměstnanost (u, %)', y: 'inflace (π, %)',
      lines: { LPC: { p: [[50, 0], [50, 92]], l: 'LPC', d: [-11, -5] }, S1: { p: [[14, 84], [66, 6]], c: 'd', old: true, l: 'SPC_1', d: [3, 0] }, S2: { p: [[31, 88.5], [84, 9]], c: 'd', l: 'SPC_2', d: [-2, -8] } },
      pts: [{ at: [50, 30], l: 'E_1', gx: 'u*', gy: 'π_1', dx: -22, dy: 4 }, { at: [30, 60], l: 'A', dx: -16, dy: 5 }, { at: [50, 60], l: 'E_2', gy: 'π_2', dx: 8, dy: -4 }], arrows: [[43, 34, 34, 47.5], [33, 64, 46, 64]] }]
};

// ---------- téma 9 ----------
const fx = o => ({ x: 'množství EUR', y: 'kurz (CZK/EUR)', ...o });
G['menovy-trh'] = {
  alt: 'Trh eura: růst nabídky eur sníží kurz, růst poptávky po eurech kurz zvýší.',
  cap: 'Svislá osa je cena eura v korunách. <strong>Nižší číslo = silnější koruna.</strong> Eura nabízejí ti, kdo je mají a chtějí koruny (exportéři, zahraniční investoři); eura poptávají dovozci a Češi investující v zahraničí.',
  panels: [
    fx({ title: 'růst exportu: CZK posílí', lines: { D: { p: D0, c: 'd', l: 'D_EUR', d: [-14, 14] }, a: { p: sh(S0, -8), c: 's', old: true, l: 'S_0', d: [0, -4] }, b: { p: [[28, 8], [96, 76]], c: 's', l: 'S_1', d: [0, -5] } },
      pts: [{ X: ['D', 'a'], l: 'E_0', gy: 'E_0', dx: 0, dy: -9, anchor: 'middle' }, { X: ['D', 'b'], l: 'E_1', gy: 'E_1', dx: 0, dy: 17, anchor: 'middle' }], arrows: [[60, 68, 80, 68]] }),
    fx({ title: 'růst importu: CZK oslabí', lines: { S: { p: S0, c: 's', l: 'S_EUR', d: [-6, -5] }, a: { p: sh(D0, -8), c: 'd', old: true, l: 'D_0', d: [-12, 13] }, b: { p: [[31, 89], [96, 24]], c: 'd', l: 'D_1', d: [0, 13] } },
      pts: [{ X: ['S', 'a'], l: 'E_0', gy: 'E_0', dx: 0, dy: 17, anchor: 'middle' }, { X: ['S', 'b'], l: 'E_1', gy: 'E_1', dx: 0, dy: -9, anchor: 'middle' }], arrows: [[24, 72, 44, 72]] })]
};

// ---------- téma 11 ----------
G['menova-politika'] = {
  alt: 'Měnová expanze: růst peněžní zásoby sníží úrokovou míru a posune AD doprava k potenciálu.',
  cap: '<strong>Měnová expanze v recesi:</strong> MS roste => i klesá => C a I rostou => AD doprava => produkt se vrátí na Y*. Restrikce proti inflaci je přesný opak: MS doleva, i nahoru, AD doleva.',
  panels: [
    mm({ title: '1. trh peněz', lines: { M0: { p: [[38, 0], [38, 84]], c: 's', old: true, l: 'MS_0', d: [-13, -4] }, M1: { p: [[60, 0], [60, 84]], c: 's', l: 'MS_1', d: [-9, -4] }, D: { p: md(0), c: 'd', l: 'MD', d: [3, 4] } },
      pts: [{ X: ['M0', 'D'], l: 'E_0', gy: 'i_0' }, { X: ['M1', 'D'], l: 'E_1', gy: 'i_1' }], arrows: [[41, 74, 57, 74]] }),
    adas({ title: '2. AD-AS', lines: { LAS: { p: las(8), ...LASl }, S: { p: S0, c: 's', l: 'SAS', d: [2, -3] }, A0: { p: [[8, 72], [66, 14]], c: 'd', old: true, l: 'AD_0', d: [-6, 13] }, A1: { p: [[22, 94], [92, 24]], c: 'd', l: 'AD_1', d: [0, 14] } },
      pts: [{ X: ['A0', 'S'], l: 'E_0', gx: 'Y_0', gy: 'P_0', dx: -20, dy: 1 }, { X: ['A1', 'S'], l: 'E_1', gx: 'Y*', gy: 'P_1', dx: 9, dy: 5 }], arrows: [[20, 64, 47, 64]] })]
};

// ---------- téma 12 ----------
const bs = o => ({ x: 'HDP (Y)', y: 'saldo rozpočtu (BS)', zero: 45, ...o });
G['saldo'] = {
  alt: 'Křivka salda rozpočtu roste s produktem; pokles G nebo růst autonomních daní ji posune nahoru, změna sazby daně ji otočí.',
  cap: 'BS = Ta + t·Y − TR − G. Začíná v záporných číslech (při Y = 0 stát jen vydává) a roste se sklonem <em>t</em>. Změna G, TR nebo Ta křivku <strong>posune</strong>, změna sazby <em>t</em> ji <strong>otočí</strong>.',
  panels: [
    bs({ title: 'pokles G / růst Ta', lines: { a: { p: [[0, 12], [90, 72]], c: 'd', old: true, l: 'BS_0', d: [2, 8] }, b: { p: [[0, 30], [90, 90]], c: 'd', l: 'BS_1', d: [2, 4] } }, arrows: [[70, 61, 70, 74]], texts: [[84, 53, 'přebytek'], [22, 8, 'schodek', 'start']] }),
    bs({ title: 'růst sazby daně t', lines: { a: { p: [[0, 12], [90, 60]], c: 'd', old: true, l: 'BS_0', d: [2, 6] }, b: { p: [[0, 12], [90, 90]], c: 'd', l: 'BS_1', d: [2, 4] } }, arrows: [[72, 53, 69, 69]] })]
};
G['fiskalni-politika'] = {
  alt: 'Fiskální expanze posune AD doprava z recese k potenciálu.',
  cap: '<strong>Fiskální expanze v recesi:</strong> vyšší G nebo TR, případně nižší daně => AD doprava => Y zpět na potenciál. Restrikce v přehřáté ekonomice posouvá AD doleva.',
  panels: [
    adas({ title: 'expanze v recesi', lines: { LAS: { p: las(8), ...LASl }, S: { p: S0, c: 's', l: 'SAS', d: [2, -3] }, A0: { p: [[8, 72], [66, 14]], c: 'd', old: true, l: 'AD_0', d: [-6, 13] }, A1: { p: [[22, 94], [92, 24]], c: 'd', l: 'AD_1', d: [0, 14] } },
      pts: [{ X: ['A0', 'S'], l: 'E_0', gx: 'Y_0', gy: 'P_0', dx: -20, dy: 1 }, { X: ['A1', 'S'], l: 'E_1', gx: 'Y*', gy: 'P_1', dx: 9, dy: 5 }], arrows: [[20, 64, 47, 64]] }),
    adas({ title: 'restrikce v expanzi', lines: { LAS: { p: las(-8), ...LASl }, S: { p: S0, c: 's', l: 'SAS', d: [2, -3] }, A0: { p: [[22, 94], [92, 24]], c: 'd', old: true, l: 'AD_0', d: [0, 14] }, A1: { p: [[8, 76], [72, 12]], c: 'd', l: 'AD_1', d: [-4, 13] } },
      pts: [{ X: ['A0', 'S'], l: 'E_0', gx: 'Y_0', gy: 'P_0', dx: 9, dy: 5 }, { X: ['A1', 'S'], l: 'E_1', gx: 'Y*', gy: 'P_1', dx: -20, dy: 1 }], arrows: [[47, 64, 24, 64]] })]
};
G['laffer'] = {
  alt: 'Lafferova křivka: daňový výnos roste s mírou zdanění jen do bodu t1, pak klesá.',
  cap: '<strong>Lafferova křivka:</strong> do sazby t<sub>1</sub> vyšší zdanění výnos zvyšuje, za ní ho snižuje (<strong>zakázaná zóna</strong>): lidé méně pracují nebo utečou do šedé ekonomiky. Kde přesně t<sub>1</sub> leží, nikdo neví.',
  panels: [{ title: 'Lafferova křivka', x: 'míra zdanění (%)', y: 'daňový výnos',
    areas: [{ p: [[52, 0], [52, 78], [62, 75.1], [72, 65.8], [82, 48.1], [88, 31], [92, 0]], c: 's', l: 'zakázaná zóna', lx: 70, ly: 22 }],
    lines: { L: { p: [[0, 0], [4, 31], [10, 46], [20, 62], [32, 72.5], [42, 76.8], [52, 78], [62, 75.1], [72, 65.8], [82, 48.1], [88, 31], [92, 0]], c: 'd', smooth: true } },
    pts: [{ at: [52, 78], l: 'nejvyšší výnos', gx: 't_1', dx: 0, dy: -9, anchor: 'middle' }], texts: [[92, -8, '100']] }]
};

// π^e se v popisku vysází jako horní index
const sup = s => s.replace(/\^e/g, '<tspan dy="-4" font-size="75%">e</tspan><tspan dy="4">\u200b</tspan>');

// quiz: číslo panelu – vykreslí jen ten panel bez nadpisu a popisku, aby neprozradil odpověď
function graf(name, { quiz } = {}) {
  let g = G[name];
  if (!g) throw new Error('Neznámý graf: ' + name);
  const caption = quiz == null;
  if (!caption) g = { alt: 'Graf k otázce: původní poloha křivky čárkovaně, nová plně.', panels: [{ ...g.panels[quiz], title: '' }] };
  const n = g.panels.length;
  // každý panel je vlastní SVG, na úzkém displeji se proto zalomí pod sebe
  const svgs = g.panels.map((p, i) => `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(g.alt + (n > 1 ? ` (${i + 1}/${n}: ${p.title})` : ''))}">${sup(panel(p, 0))}</svg>`).join('');
  return `<figure class="graf g${n}"><div class="gw">${svgs}</div>${caption && g.cap ? `<figcaption>${g.cap}</figcaption>` : ''}</figure>`;
}

module.exports = { graf, names: Object.keys(G), G, cross };
