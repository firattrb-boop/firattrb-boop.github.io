/* Zeichnungen für Aufgaben. Farben kommen aus style.css */
(() => {
const T = (x, y, t, a = 'middle', c = '') => `<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${t}</text>`;
const wrap = (w, h, l, b) => `<svg class="fig" viewBox="0 0 ${w} ${h}" role="img" aria-label="${l}">${b}</svg>`;
const achsen = (x0, x1, y0, y1, xl, yl, xs, ys, minor = '') => minor
  + ys.map(([y, t]) => `<path class="gl" d="M${x0} ${y}H${x1}"/>${T(x0 - 7, y + 4, t, 'end')}`).join('')
  + xs.map(([x, t]) => `<path class="gl" d="M${x} ${y0}V${y1}"/>${T(x, y0 + 17, t)}`).join('')
  + `<path class="ax" d="M${x0} ${y1}V${y0}H${x1}"/>${T((x0 + x1) / 2, y0 + 36, xl)}${T(x0 - 30, y1 - 12, yl, 'start')}`;
const profil = innen => {
  // links innen, rechts außen
  const wall = innen ? [[90, 130, 'd'], [130, 250, 'm']] : [[90, 210, 'm'], [210, 250, 'd']];
  const line = innen ? 'M20 40H70Q86 41 90 48L130 138L250 158Q256 162 274 163H330' : 'M20 40H70Q86 41 90 46L210 62L250 156Q256 162 274 163H330';
  return wrap(350, 215, 'Temperaturverlauf durch eine Außenwand', `
  ${wall.map(([a, b, k]) => `<rect x="${a}" y="18" width="${b - a}" height="160" class="${k === 'd' ? 'iso' : 'mw'}"/>`).join('')}
  ${wall.map(([a, b, k]) => k === 'd' ? `<path class="isol" d="${Array.from({ length: 8 }, (_, i) => `M${a} ${28 + i * 20}q10 -9 20 0t20 0`).join('')}"/>` : `<path class="mwl" d="${Array.from({ length: 13 }, (_, i) => { const y = 18 + i * 22, x = a, w = b - a; const y2 = y - w; return y <= 178 ? `M${x} ${y}L${x + Math.min(w, y - 18)} ${Math.max(18, y2)}` : `M${x + y - 178} 178L${b} ${Math.max(18, y2)}`; }).join('')}"/>`).join('')}
  <path class="kurve" d="${line}"/>${T(44, 30, '20 °C')}${T(304, 154, '−5 °C')}${T(44, 200, 'innen')}${T(304, 200, 'außen')}`);
};
const F = {
  'profil-innen': () => profil(true),
  'profil-aussen': () => profil(false),
  'schraffur-dämmung': () => wrap(280, 110, 'Schraffur mit durchgehender Schlaufenlinie', `<rect x="20" y="20" width="240" height="70" class="bx"/><path class="sch" d="M20 55${Array.from({ length: 6 }, () => 'c0 -46 20 -46 20 0s20 46 20 0').join('')}"/>`),
  'schraffur-stahlbeton': () => wrap(280, 110, 'Schraffur aus durchgezogenen und gestrichelten Schräglinien', `<clipPath id="csb"><rect x="20" y="20" width="240" height="70"/></clipPath><rect x="20" y="20" width="240" height="70" class="bx"/><g clip-path="url(#csb)">${Array.from({ length: 24 }, (_, i) => `<path class="sch" ${i % 2 ? 'stroke-dasharray="7 5"' : ''} d="M${-50 + i * 14} 90l70 -70"/>`).join('')}</g>`),
  heizkurve: () => { const X = t => 60 + (20 - t) * 7.6, Y = v => 180 - (v - 20) * 2.8; return wrap(350, 225, 'Heizkurve', achsen(60, 326, 180, 26, '?', '?', [[X(20), '20'], [X(10), '10'], [X(0), '0'], [X(-10), '−10']], [[Y(30), '30'], [Y(45), '45'], [Y(60), '60']]) + `<path class="kurve" d="M${X(20)} ${Y(22)}Q${X(6)} ${Y(46)} ${X(-14)} ${Y(65)}"/>`); },
  kollektoren: () => { const X = d => 50 + d * 2.8, Y = e => 180 - e * 1.6; const c = (n, a, b, end) => { let s = ''; for (let d = 0; d <= end; d += 4) s += `${d ? 'L' : 'M'}${X(d).toFixed(1)} ${Y(Math.max(0, a - b * d - .0012 * b * d * d)).toFixed(1)}`; return `<path class="kurve k${n}" d="${s}"/>`; };
    return wrap(350, 225, 'Drei Kennlinien von Kollektoren', achsen(50, 330, 180, 20, 'Temperaturdifferenz Kollektor zu Luft [K]', 'Wirkungsgrad [%]', [0, 20, 40, 60, 80, 100].map(d => [X(d), d]), [0, 20, 40, 60, 80].map(e => [Y(e), e])) + c(1, 68, .18, 100) + c(2, 80, .52, 100) + c(3, 92, 1.9, 40) + T(X(94), Y(54), 'A', 'middle', 'lab') + T(X(78), Y(42), 'B', 'middle', 'lab') + T(X(33), Y(38), 'C', 'middle', 'lab')); },
  bivalenz: ({ H, b }) => { const X = t => 52 + (t + 16) * 7.6, Y = p => 200 - p * 8.6, y = H * (20 - b) / 35, w = t => y + (t - b) * .2;
    let m = ''; for (let t = -16; t <= 20; t += 2) m += `<path class="gm" d="M${X(t)} 200V28"/>`; for (let p = 0; p <= 20; p += 1) m += `<path class="gm" d="M${X(-16)} ${Y(p)}H${X(20)}"/>`;
    return wrap(350, 245, 'Heizbedarf und Leistung der Wärmepumpe über der Außentemperatur', achsen(X(-16), X(20), 200, 28, 'Außentemperatur [°C]', 'Leistung [kW]', [-16, -12, -8, -4, 0, 4, 8, 12, 16, 20].map(t => [X(t), String(t).replace('-', '−')]), [0, 4, 8, 12, 16, 20].map(p => [Y(p), p]), m) + `<path class="kurve k3" d="M${X(-15)} ${Y(H)}L${X(20)} ${Y(0)}"/><path class="kurve" d="M${X(-15)} ${Y(w(-15))}L${X(20)} ${Y(w(20))}"/>` + T(X(20) - 4, Y(w(20)) - 9, 'Wärmepumpe', 'end', 'lab') + T(X(-14.6) + 12, Y(H) - 8, 'Heizbedarf', 'start', 'lab')); },
  dauerlinie: ({ P, h, M }) => { const X = t => 48 + t * .0322, Y = p => 200 - p * 8.4; let s = ''; for (let t = 0; t <= 8760; t += 146) { const v = t <= h ? P + (M - P) * Math.pow(1 - t / h, 1.7) : P * Math.pow(1 - (t - h) / (8761 - h), .75); s += `${t ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(v).toFixed(1)}`; }
    let m = ''; for (let t = 0; t <= 8500; t += 500) m += `<path class="gm" d="M${X(t)} 200V30"/>`;
    return wrap(350, 245, 'Geordnete Jahresdauerlinie der Heizleistung', `<rect x="${X(0)}" y="${Y(P)}" width="${X(h) - X(0)}" height="${200 - Y(P)}" class="flaeche"/>` + achsen(48, 332, 200, 30, 'Stunden im Jahr [h]', 'Leistung [kW]', [0, 2000, 4000, 6000, 8000].map(t => [X(t), t.toLocaleString('de-DE')]), [0, 5, 10, 15, 20].map(p => [Y(p), p]), m) + `<path class="kurve k3" d="${s}"/><path class="kurve" d="M${X(0)} ${Y(P)}H${X(h)}V200"/>` + T(X(150), Y(P) + 18, `BHKW ${P} kW`, 'start', 'lab')); },
};
const AK = 'style="stroke:var(--akz);stroke-width:2.500;fill:none"', RT = 'style="stroke:var(--rot);stroke-width:1.600;fill:none;stroke-dasharray:5 4"';
F.taupunkt = () => wrap(360, 230, 'Temperaturverlauf durch eine ungedämmte Außenwand mit Taupunkt', `<rect x="120" y="30" width="140" height="170" style="fill:var(--fl2)"/>${T(190, 220, 'Mauerwerk')}
 <path d="M30 64H120L260 178H340" ${AK}/><path d="M30 104H340" ${RT}/>
 <circle cx="169" cy="104" r="5" style="fill:var(--rot)"/>${T(36, 56, 'innen 20 °C', 'start', 'lab')}${T(334, 170, 'außen −5 °C', 'end', 'lab')}
 ${T(36, 98, 'Taupunkt 9,3 °C', 'start')}${T(180, 92, 'ab hier kälter als der Taupunkt', 'start')}`);
F.kaeltekreis = () => wrap(380, 225, 'Kältekreis einer Wärmepumpe', `<path d="M120 70H260V180H120Z" style="stroke:var(--mut);stroke-width:2;fill:none"/>
 <path d="M114 88l6-8 6 8M231 64l8 6-8 6M254 162l6 8 6-8M156 174l-8 6 8 6" style="fill:none;stroke:var(--ink);stroke-width:2"/>
 <rect x="104" y="98" width="32" height="56" rx="8" style="fill:var(--akzfl);stroke:var(--akz)"/>${T(98, 116, 'Verdampfer', 'end', 'lab')}
 <rect x="244" y="98" width="32" height="56" rx="8" style="fill:var(--rotfl);stroke:var(--rot)"/>${T(282, 116, 'Kondensator', 'start', 'lab')}
 <circle cx="190" cy="70" r="20" style="fill:var(--bg);stroke:var(--ink);stroke-width:2"/>${T(190, 75, 'M', 'middle', 'lab')}${T(216, 46, 'Verdichter', 'start', 'lab')}
 ${T(190, 14, 'Strom', 'middle')}<path d="M190 20V44M185 38l5 6 5-6" style="stroke:var(--ink);stroke-width:1.600;fill:none"/>
 <path d="M176 170l28 20v-20l-28 20z" style="fill:var(--bg);stroke:var(--ink);stroke-width:2"/>${T(190, 214, 'Expansionsventil', 'middle', 'lab')}
 <path d="M14 140H98M90 134l8 6-8 6" ${AK}/>${T(14, 160, 'Umweltwärme', 'start')}
 <path d="M282 140H366M358 134l8 6-8 6" style="stroke:var(--rot);stroke-width:2.500;fill:none"/>${T(366, 160, 'Heizwärme', 'end')}
 ${T(252, 104, 'heißes Gas', 'end')}${T(130, 164, 'kaltes Kältemittel', 'start')}`);
F.energiekette = () => wrap(360, 200, 'Energiekette von der Primärenergie zur Nutzenergie', [['Primärenergie', 'mit Förderung, Umwandlung, Transport', 330, 'var(--mut)'], ['Endenergie', 'was du kaufst: Gas, Öl, Strom, Holz', 270, 'var(--akz)'], ['Nutzenergie', 'Wärme im Raum und am Wasserhahn', 220, 'var(--gut)']]
 .map(([n, t, w, c], k) => `<rect x="15" y="${15 + k * 62}" width="${w}" height="34" rx="9" style="fill:${c};opacity:.18"/><rect x="15" y="${15 + k * 62}" width="6" height="34" rx="3" style="fill:${c}"/>${T(30, 37 + k * 62, n, 'start', 'lab')}${T(30, 64 + k * 62, t, 'start')}`).join(''));
window.figur = f => { if (!f) return ''; const [n, p] = Array.isArray(f) ? f : [f]; return F[n] ? `<figure>${F[n](p)}</figure>` : ''; };
})();
