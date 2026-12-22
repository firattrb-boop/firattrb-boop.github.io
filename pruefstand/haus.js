/* Das Haus im Wärmebild: jedes Bauteil ist ein Thema. */
window.THEMEN = [
 // id, Teil, Name, Bauteil im Haus
 ['waerme',1,'Wärmetransport','Außenwand rechts'],
 ['feuchte',1,'Feuchteschutz und Schimmel','Kellerwände'],
 ['dicht',1,'Luftdichtheit und Messtechnik','Haustür mit Messgebläse'],
 ['uwert',1,'U-Werte und Bestandsbauteile','Außenwand links'],
 ['bruecken',1,'Wärmebrücken','Geschossdecke mit Balkon'],
 ['schallbrand',1,'Schall- und Brandschutz','Innenwand'],
 ['stoffe',1,'Dämmstoffe und Dämmsysteme','Dachdämmung'],
 ['sommer',1,'Sommerlicher Wärmeschutz','Fenster mit Markise'],
 ['kessel',2,'Heizkessel und Brennwert','Kessel im Keller'],
 ['holz',2,'Heizen mit Holz','Ofen mit Schornstein'],
 ['wp',2,'Wärmepumpen','Außengerät'],
 ['heizung',2,'Heizung, Hydraulik, Heizlast','Heizkörper'],
 ['solar',2,'Warmwasser und Solarthermie','Kollektor und Speicher'],
 ['lueftung',2,'Lüftung','Lüftungsgerät im Dach'],
 ['strom',2,'Photovoltaik, BHKW, Brennstoffzelle','Solarmodule'],
 ['gesetz',3,'GModG und Verordnungen','Ordner 1'],
 ['ausweis',3,'Energieausweis und Flächen','Ordner 2'],
 ['bilanz',3,'Bilanzierung','Ordner 3'],
 ['konzept',3,'Gebäudekonzepte und QNG','Ordner 4'],
 ['wirtschaft',3,'Wirtschaftlichkeit','Ordner 5'],
 ['foerder',3,'Förderung','Ordner 6'],
 ['isfp',3,'Individueller Sanierungsfahrplan','Ordner 7'],
].map(([id, teil, name, ort]) => ({ id, teil, name, ort }));
window.TEILE = { 1: 'Gebäudehülle', 2: 'Gebäudetechnik', 3: 'Recht, Bilanz, Beratung' };
(() => {
const stops = [[0, [255, 190, 60]], [.25, [250, 112, 40]], [.5, [206, 52, 92]], [.75, [92, 104, 226]], [1, [64, 206, 190]]];
window.waermefarbe = m => { m = Math.max(0, Math.min(1, m)); let i = 1; while (i < stops.length - 1 && m > stops[i][0]) i++; const [a, A] = stops[i - 1], [b, B] = stops[i], t = (m - a) / (b - a); return `rgb(${A.map((v, j) => Math.round(v + (B[j] - v) * t)).join(' ')})`; };
const P = { // Formen je Thema: [SVG, Mittelpunkt x, y, Radius des Wärmescheins]
  stoffe: ['<path d="M56 128 200 34 344 128 330 140 200 55 70 140Z"/>', 270, 82, 40],
  strom: ['<path d="M84 98 160 48 152 38 76 88Z"/><path class="ln" d="M103 85.500 95 75.500M122 73 114 63M141 60.500 133 50.500"/>', 112, 66, 40],
  solar: ['<path d="M262 63 312 96 319 86 269 53Z"/><rect x="164" y="266" width="24" height="40" rx="8"/>', 292, 74, 34],
  holz: ['<path d="M230 26h18v44l-18-12z"/><path d="M226 206h28a4 4 0 0 1 4 4v34h-36v-34a4 4 0 0 1 4-4z"/><path class="in" d="M230 219h20v14h-20z"/>', 240, 222, 36],
  lueftung: ['<rect x="172" y="88" width="50" height="26" rx="5"/><circle class="in" cx="187" cy="101" r="7"/><path d="M222 97h30v8h-30zM142 97h30v8h-30z"/>', 197, 101, 40],
  uwert: ['<path d="M70 142h15v106H70z"/>', 77, 192, 40],
  waerme: ['<path d="M315 142h15v34h-15zM315 190h15v58h-15z"/>', 322, 220, 40],
  bruecken: ['<path d="M85 178h279v11H85z"/><path class="ln2" d="M362 178v-24M350 178v-24M338 178v-24M334 154h30"/>', 346, 183, 32],
  schallbrand: ['<path d="M196 142h9v36h-9z"/>', 200, 160, 26],
  sommer: ['<path d="M104 146h52v26h-52z"/><path class="ln" d="M130 146v26"/><path d="M98 138h64l5 9H93z"/>', 130, 156, 36],
  dicht: ['<path d="M100 200h30v48h-30z"/><circle class="in" cx="115" cy="222" r="9"/><path class="ln" d="M115 213v18M106 222h18"/>', 115, 224, 36],
  heizung: ['<path d="M150 218h46v24h-46z"/><path class="ln" d="M158 218v24M166 218v24M174 218v24M182 218v24M190 218v24"/>', 172, 230, 34],
  feuchte: ['<path d="M70 256h13v52h234v-52h13v64H70z"/>', 77, 292, 34],
  kessel: ['<rect x="108" y="264" width="38" height="42" rx="4"/><rect class="in" x="116" y="271" width="22" height="8" rx="2"/><circle class="in" cx="127" cy="291" r="5"/>', 127, 286, 36],
  wp: ['<rect x="346" y="212" width="44" height="34" rx="5"/><circle class="in" cx="363" cy="229" r="11"/><path class="ln" d="M363 218v22M352 229h22M380 219v20"/>', 366, 229, 38],
};
['gesetz', 'ausweis', 'bilanz', 'konzept', 'wirtschaft', 'foerder', 'isfp'].forEach((t, i) => { const x = 266 + i * 6.6, h = [26, 23, 26, 22, 25, 24, 26][i]; P[t] = [`<rect x="${x.toFixed(1)}" y="${226 - h}" width="5.600" height="${h}" rx="1"/>`, x + 3, 214, 9]; });
window.hausSVG = (mastery, schwach) => {
  const grad = Object.keys(P).map(t => { const m = mastery(t); return `<linearGradient id="g-${t}" x1="0" y1="0" x2=".5" y2="1"><stop offset=".1" stop-color="${waermefarbe(m)}"/><stop offset="1" stop-color="${waermefarbe(m + (m > .7 ? .12 : .3))}"/></linearGradient>`; }).join('');
  const halos = Object.entries(P).map(([t, [, x, y, r]]) => { const m = mastery(t); return m > .7 ? '' : `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#hg)" opacity="${((.7 - m) * 1.1).toFixed(2)}"/>`; }).join('');
  const teile = Object.entries(P).map(([t, [s]]) => { const th = THEMEN.find(x => x.id === t); return `<g class="bt" style="fill:url(#g-${t})" data-a="thema" data-t="${t}"><title>${th.name}</title>${s}</g>`; }).join('');
  let ruf = '';
  if (schwach) { const [, x, y] = P[schwach]; ruf = `<circle class="puls" cx="${x}" cy="${y}" r="13"/>`; }
  return `<svg viewBox="50 14 346 312" class="haus" role="img" aria-label="Schnitt durch ein Haus als Wärmebild. Jedes Bauteil steht für ein Thema.">
  <defs><radialGradient id="hg"><stop offset="0" stop-color="#ff9a3c" stop-opacity=".75"/><stop offset="1" stop-color="#ff5a36" stop-opacity="0"/></radialGradient>${grad}</defs>
  <path class="erde" d="M-1500 248h3400v300h-3400z"/><path class="raum" d="M85 142 200 66 315 142V248H85z"/><path class="keller" d="M83 256h234v52H83z"/><path class="decke" d="M83 248h234v8H83z"/><path class="decke" d="M85 137h230v5H85z"/>
  ${halos}${teile}<path class="moebel" d="M262 226h54v4h-54zM264 230h3v18h-3zM311 230h3v18h-3z"/>${ruf}</svg>`;
};
})();
