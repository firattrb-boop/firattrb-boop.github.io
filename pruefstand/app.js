/* Prüfstand: Oberfläche und Lernlogik */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const S = () => Stand.s, heute = () => Stand.tag();
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const misch = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const z = zahl, pl = (n, e, m) => `${z(n)} ${n === 1 ? e : m}`;

/* ---------- Formelsatz ---------- */
const satz = t => {
  let out = '', i = 0;
  while (i < t.length) {
    const o = t.indexOf('{', i); if (o < 0) { out += klein(t.slice(i)); break; }
    out += klein(t.slice(i, o)); let d = 1, j = o + 1, m = -1;
    for (; j < t.length && d; j++) { if (t[j] === '{') d++; else if (t[j] === '}') d--; else if (t[j] === '|' && d === 1) m = j; }
    out += `<span class="fr"><span>${satz(t.slice(o + 1, m))}</span><span>${satz(t.slice(m + 1, j - 1))}</span></span>`; i = j;
  }
  return out;
};
const klein = t => esc(t).replace(/(\d) (%|°C|K\b|kW|m²|m³|cm\b|W\/)/g, '$1\u00a0$2').replace(/\^([^^]+)\^/g, '<sup>$1</sup>').replace(/_([A-Za-z0-9äöüÄÖÜ]+(?:,[A-Za-z0-9äöüÄÖÜ]+)*)/g, '<sub>$1</sub>');

/* ---------- Symbole ---------- */
const I = { buch: 'M12 6.500C10 5 7 4.500 3.500 5v13c3.500-.500 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500zM12 6.500V19', karte: 'M4 6h13v12H4zM8 3h12v12', luecke: 'M3 8h5M16 8h5M3 16h10M10 6h4v4h-4zM15 14h6v4h-6z', haus: 'M3 11 12 4l9 7M5.500 9.500V20h13V9.500M10 20v-6h4v6', themen: 'M4 6h16M4 12h16M4 18h10', pruef: 'M7 4h10v17H7zM10 4V2.500h4V4M10 10h4M10 14h4', formel: 'M17 5H7l6 7-6 7h10', stand: 'M5 20v-7M12 20V5M19 20v-10', zu: 'M6 6l12 12M18 6 6 18', merk: 'M7 4h10v16l-5-4-5 4z', re: 'M9 5l7 7-7 7', li: 'M15 5l-7 7 7 7', ok: 'M5 12.500 10 17.500 19 7', rech: 'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01', tipp: 'M9 18h6M10 21h4M12 3a6 6 0 0 1 3.500 10.900V16h-7v-2.100A6 6 0 0 1 12 3z', fehler: 'M4 12a8 8 0 1 0 2.500-5.800M4 4v4h4', blitz: 'M13 3 5 13.500h6L10 21l8-10.500h-6z', such: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5', gitter: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', uhr: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4.500l3 2' };
const i = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;

/* ---------- Aufgabenbestand ---------- */
const STAT = new Map(FRAGEN.map(q => [q.id, q])), RE = new Map(RECHNEN.map(r => ['r:' + r.id, r]));
const ALLE = [...FRAGEN.map(q => ({ id: q.id, t: q.t, k: q.k, name: q.q })), ...RECHNEN.map(r => ({ id: 'r:' + r.id, t: r.topic, k: 'r', name: r.name }))];
const META = new Map(ALLE.map(a => [a.id, a])), TH = new Map(THEMEN.map(t => [t.id, t]));
const JE = new Map(THEMEN.map(t => [t.id, ALLE.filter(a => a.t === t.id)]));
const ART = { s: 'Single Choice', m: 'Multiple Choice', t: 'Richtig oder falsch', l: 'Lückentext', r: 'Rechenaufgabe' };
const WERT = [0, .1, .5, .75, .9, 1], ABST = [0, 0, 2, 5, 12, 30];
const box = id => S().q[id]?.[0] || 0;
const koennen = t => { const a = JE.get(t); return a.reduce((s, x) => s + WERT[box(x.id)], 0) / a.length; };
const teilK = n => { const t = THEMEN.filter(x => x.teil === n); return t.reduce((s, x) => s + koennen(x.id), 0) / t.length; };
const reife = () => (teilK(1) + teilK(2) + teilK(3)) / 3;
const KL = [['H', 0, '#e2321c'], ['G', .12, '#ec6a1e'], ['F', .24, '#f59b20'], ['E', .36, '#fbc91f'], ['D', .48, '#f4e61e'], ['C', .6, '#c3d82d'], ['B', .7, '#8cc63c'], ['A', .8, '#4cb04a'], ['A+', .9, '#1f9d57']];
const klasse = v => { let j = 0; KL.forEach((k, n) => { if (v >= k[1]) j = n; }); return j; };

const verbuche = (id, ok) => {
  const q = S().q, a = q[id] || [0, 0, 0, 0, 0], b = ok ? (a[2] ? Math.min(5, a[0] + 1) : 2) : 1;
  q[id] = [b, heute() + ABST[b], a[2] + 1, a[3] + (ok ? 1 : 0), ok ? 1 : 0];
  const d = S().tage[heute()] || [0, 0]; S().tage[heute()] = [d[0] + 1, d[1] + (ok ? 1 : 0)]; Stand.sichern();
};
const serie = () => { let d = heute(), n = 0; if (!S().tage[d]) d--; while (S().tage[d]) { n++; d--; } return n; };
const tagesmix = (n = 12) => {
  const h = heute(), faellig = ALLE.filter(a => S().q[a.id] && S().q[a.id][1] <= h).sort((a, b) => box(a.id) - box(b.id) || S().q[a.id][1] - S().q[b.id][1]);
  const aus = misch(faellig.slice(0, Math.ceil(n * .6))), drin = new Set(aus.map(a => a.id));
  const ths = misch(THEMEN).sort((a, b) => koennen(a.id) - koennen(b.id)); let ru = aus.filter(a => a.k === 'r').length;
  const neu = ths.map(t => misch(JE.get(t.id).filter(a => !S().q[a.id])));
  for (let r = 0; aus.length < n && r < 40; r++) for (const l of neu) {
    if (aus.length >= n) break; const nur = ru < n / 4 ? l.findIndex(a => a.k === 'r') : l.findIndex(a => a.k !== 'r'), a = l.splice(nur < 0 ? 0 : nur, 1)[0];
    if (a && !drin.has(a.id)) { aus.push(a); drin.add(a.id); if (a.k === 'r') ru++; }
  }
  if (aus.length < n) for (const a of misch(ALLE).sort((a, b) => box(a.id) - box(b.id))) { if (aus.length >= n) break; if (!drin.has(a.id)) { aus.push(a); drin.add(a.id); } }
  return misch(aus).map(a => a.id);
};
const kartenstapel = t => { const h = heute(), pool = ALLE.filter(a => a.k !== 'r' && (!t || a.t === t));
  const f = pool.filter(a => S().q[a.id] && S().q[a.id][1] <= h).sort((a, b) => box(a.id) - box(b.id)), neu = misch(pool.filter(a => !S().q[a.id])), rest = misch(pool.filter(a => S().q[a.id] && S().q[a.id][1] > h)).sort((a, b) => box(a.id) - box(b.id));
  return [...f, ...neu, ...rest].slice(0, 15).map(a => a.id); };
const bewerte = ok => { const a = R.l[R.i]; if (R.erg[R.i] !== undefined) return; R.erg[R.i] = ok ? 1 : 0; if (!a.wh) verbuche(a.id, ok); if (!ok && !a.wh) R.l.push({ ...auftrag(a.id), wh: 1 }); Stand.sende('haptik', ok ? 'ok' : 'tipp'); H.naechste(); };
const fehler = () => ALLE.filter(a => S().q[a.id] && !S().q[a.id][4]).map(a => a.id);
const gemerkt = () => ALLE.filter(a => S().mark[a.id]).map(a => a.id);
const schwaechstes = () => [...THEMEN].sort((a, b) => koennen(a.id) - koennen(b.id))[0];

/* ---------- Rundenlogik ---------- */
const auftrag = id => { // legt Reihenfolge und Zahlen einer Aufgabe fest
  if (RE.has(id)) return { id, p: RE.get(id).p() };
  const q = STAT.get(id); return { id, o: misch(q.o.map((_, n) => n)) };
};
const aufgabe = a => {
  if (a.p) { const r = RE.get(a.id), c = r.c(a.p); return { ...c, k: 'r', t: r.topic, ref: r.ref, f: r.f, id: a.id }; }
  const q = STAT.get(a.id); return { ...q, opt: a.o.map(n => q.o[n]) };
};
const lese = s => { // versteht 1.344,5 und 1344.5
  s = String(s ?? '').trim().replace(/\s/g, '').replace('−', '-'); if (!s) return [];
  if (s.includes(',')) return [parseFloat(s.replace(/\./g, '').replace(',', '.'))];
  const a = [parseFloat(s)]; if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) a.push(parseFloat(s.replace(/\./g, ''))); return a;
};
const stimmt = (e, x) => { const tol = e.tol ?? Math.max(Math.abs(e.v) * .02, .6 * Math.pow(10, -e.d)); return lese(x).some(v => isFinite(v) && Math.abs(v - e.v) <= tol); };
const beantwortet = (q, w) => { if (!w) return false; if (q.k === 'l') return Object.values(w).some(x => x != null); if (q.k === 's') return w.length > 0; if (q.k === 'm') return w.length > 0; if (q.k === 't') return q.opt.every((_, n) => w[n] === 0 || w[n] === 1); return q.ask.some((_, n) => lese(w[n]).length); };
const voll = (q, w) => q.k === 'l' ? !!w && q.g.every((_, n) => w[n] != null) : q.k === 'r' ? !!w && q.ask.every((_, n) => lese(w[n]).length) : beantwortet(q, w);
const pmax = q => q.k === 's' ? 1 : q.k === 'l' ? q.g.length * .5 : q.k === 'r' ? 2 + q.ask.length : q.opt.length * .5;
const punkte = (q, w) => { // wie in den Übungsklausuren: 0,5 Punkte je Aussage
  if (!beantwortet(q, w)) return 0;
  if (q.k === 's') return q.opt[w[0]][0] ? 1 : 0;
  if (q.k === 'l') return q.g.reduce((s, g, n) => s + (w[n] != null && q.opt[w[n]][1] === g ? .5 : 0), 0);
  if (q.k === 'm') return q.opt.reduce((s, o, n) => s + (w.includes(n) === !!o[0] ? .5 : 0), 0);
  if (q.k === 't') return q.opt.reduce((s, o, n) => s + (w[n] === o[0] ? .5 : 0), 0);
  return pmax(q) * q.ask.filter((e, n) => stimmt(e, w[n])).length / q.ask.length;
};

/* ---------- Ansichten ---------- */
let V = { tab: 'haus' }, R = null, uhr = 0;
const view = $('#view'), app = $('#app');
const TABS = [['haus', 'Haus', 'haus'], ['themen', 'Üben', 'themen'], ['pruefung', 'Prüfung', 'pruef'], ['formeln', 'Formeln', 'formel'], ['stand', 'Stand', 'stand']];
const TERMINE = [['2027-01-12', 'Erfurt', '2026-10-07', '2026-12-01'], ['2027-04-13', 'Stuttgart', '2027-01-14', '2027-02-23'], ['2027-07-13', 'Hamm', '2027-04-15', '2027-05-25'], ['2027-10-05', 'Erfurt', '2027-07-15', '2027-08-17']];
const dat = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const dt = (s, o = { day: 'numeric', month: 'long', year: 'numeric' }) => dat(s).toLocaleDateString('de-DE', o);
const bis = s => Stand.tag(dat(s)) - heute();
const balken = (v, c, ziel) => `<div class="balken ${ziel ? 'ziel' : ''}"><i style="width:${(v * 100).toFixed(1)}%;background:${c || 'var(--akz)'}"></i></div>`;
const pkt = t => `<i class="pkt" style="background:${waermefarbe(koennen(t))}"></i>`;
const proz = v => Math.round(v * 100) + ' %';

const tacho = v => { const j = klasse(v), n = KL.length, lo = KL[j][1], hi = KL[j + 1]?.[1] ?? 1, x = (j + Math.min(1, (v - lo) / (hi - lo))) / n * 100, c = Math.max(17, Math.min(83, x));
  return `<div class="band" role="img" aria-label="Lernstand Klasse ${KL[j][0]}, ${proz(v)}"><div class="pf" style="left:${c}%;--n:${50 + (x - c) * 3.2}%">Klasse ${KL[j][0]}: ${proz(v)}</div><div class="ska">${KL.map(k => `<i style="background:${k[2]}">${k[0]}</i>`).join('')}</div></div>`; };

const A = {
haus() {
  const g = Object.keys(S().q).length, v = reife(), n = (S().tage[heute()] || [0])[0], ziel = zielWert(), w = schwaechstes(), u = 2 * Math.PI * 38, se = serie(), te = S().termin, d = te ? bis(te) : null;
  const titel = !g ? 'Dein Haus verliert noch überall Wärme' : v < .3 ? 'Die ersten Bauteile werden dicht' : v < .6 ? 'Dein Haus wird spürbar effizienter' : v < .85 ? 'Nur noch wenige Wärmebrücken' : 'Dein Haus ist fast dicht';
  const r = Stand.runde();
  return `<section class="held"><div class="in"><div class="kopf"><div><h1>${titel}</h1>${g < 60 ? '<p>Jedes Bauteil ist ein Prüfungsthema. Tippe eins an und übe, bis es kühl wird.</p>' : ''}</div>
  <button class="tage" data-a="termin">${d === null ? 'Prüfungs-<br>termin' : d > 0 ? `<b>${d}</b>${d === 1 ? 'Tag' : 'Tage'}` : d === 0 ? '<b>Heute</b>' : 'Neuer<br>Termin'}</button></div></div>${hausSVG(koennen, w.id)}</section>
  <div class="luecke"><button data-a="thema" data-t="${w.id}">${pkt(w.id)}<span><small>${g ? 'Größte Lücke' : 'Guter Anfang'}</small>${w.name}</span>${i('re')}</button></div>
  <div class="seite unterheld">
  ${r ? `<button class="k" data-a="weiter">${r.art === 'pruefung' ? 'Prüfung fortsetzen' : 'Runde fortsetzen'} (${r.i + 1} von ${r.l.length})</button>` : ''}
  <section class="heute"><svg class="ring" viewBox="0 0 86 86" role="img" aria-label="${n} von ${ziel} Aufgaben heute"><circle cx="43" cy="43" r="38"/><circle class="v" cx="43" cy="43" r="38" transform="rotate(-90 43 43)" stroke-dasharray="${u}" stroke-dashoffset="${u * (1 - Math.min(1, n / ziel))}" ${n ? '' : 'style="stroke:none"'}/><text x="43" y="46" text-anchor="middle">${n}</text><text class="u" x="43" y="60" text-anchor="middle">von ${ziel}</text></svg>
  <div><h2>${n >= ziel ? 'Tagesziel geschafft' : 'Dein Tagesmix'}</h2><p class="mut kl">${faelligN() ? `${pl(faelligN(), 'Aufgabe wartet', 'Aufgaben warten')} auf Wiederholung.` : 'Neue Fragen aus deinen schwächsten Themen.'}${!S().ziel && S().termin && bis(S().termin) > 5 ? ` Lernplan: ${ziel} am Tag bis zum Termin.` : ''}${se > 1 ? ` ${se} Tage in Folge.` : ''}</p></div></section>
  <button class="k ${r ? 'zwei' : ''}" data-a="mix">12 Aufgaben starten</button>
  <section><div class="kopfz"><h2>Lernstand</h2><span class="mut kl">${z(g)} von ${ALLE.length} Aufgaben gesehen</span></div>${tacho(v)}</section>
  <section class="liste">${schnell()}</section></div>`;
},
themen() {
  return `<div class="seite"><h1>Üben</h1><section class="liste">${schnell()}</section>
  ${[1, 2, 3].map(n => `<section><div class="kopfz"><h2>${TEILE[n]}</h2><span class="mut kl">${proz(teilK(n))}</span></div><div class="liste">${THEMEN.filter(t => t.teil === n).map(t => { const a = JE.get(t.id), g = a.filter(x => S().q[x.id]).length; return `<button data-a="thema" data-t="${t.id}">${pkt(t.id)}<span class="t">${t.name}<small>${g} von ${a.length} gesehen</small></span><span class="z">${proz(koennen(t.id))}</span>${i('re', 'p')}</button>`; }).join('')}</div></section>`).join('')}</div>`;
},
zettel() {
  const g = S().gel || {}, n = THEMEN.filter(t => g[t.id]).length;
  return `<div class="seite"><button class="zur" data-a="zurueck">${i('li')}Zurück</button><div><h1>Lernen</h1><p class="mut" style="margin-top:7px">Erst verstehen, dann mit den Aufgaben festigen. ${n ? `${n} von ${THEMEN.length} gelesen.` : ''}</p></div>
  ${[1, 2, 3].map(n => `<section><h2 style="margin-bottom:11px">${TEILE[n]}</h2><div class="liste">${THEMEN.filter(t => t.teil === n).map(t => `<button data-a="lies" data-t="${t.id}">${g[t.id] ? i('ok', 'gel') : i('buch')}<span class="t">${t.name}<small>${g[t.id] ? 'Gelesen' : ERKLAER[t.id] ? `Ausführlich und als Kurzfassung` : `${LZ(t.id)} Minuten Lesezeit`}</small></span>${i('re', 'p')}</button>`).join('')}</div></section>`).join('')}</div>`;
},
lernen() {
  const t = TH.get(V.t), e = window.ERKLAER?.[t.id], lang = !!e && V.lm !== 'kurz', w = lang ? e : WISSEN[t.id] || [], nx = THEMEN[THEMEN.indexOf(t) + 1], a = JE.get(t.id);
  return `<div class="seite lesen"><button class="zur" data-a="zurueckL">${i('li')}Zurück</button>
  <div><p class="ueber">${lang ? 'Erklärung' : 'Lernzettel'} · ${TEILE[t.teil]}</p><h1>${t.name}</h1><p class="mut" style="margin-top:7px">${lang ? LE(t.id) : LZ(t.id)} Minuten Lesezeit, danach ${a.length} Aufgaben zum Festigen.</p></div>
  ${e ? `<div class="seg" role="tablist"><button role="tab" aria-selected="${lang}" data-a="lmodus" data-m="lang">Ausführlich</button><button role="tab" aria-selected="${!lang}" data-a="lmodus" data-m="kurz">Kurzfassung</button></div>` : ''}
  ${w.map(b => b.m ? `<aside class="merke"><b>Merke</b><p>${fett(b.m)}</p></aside>` : `<section class="zblatt ${lang ? 'lang' : ''}"><h2>${klein(b.h)}</h2>${lang ? erklT(b.p) : zettelT(b.p)}</section>`).join('')}
  <div style="display:grid;gap:10px"><button class="k" data-a="uebe" data-t="${t.id}">${Math.min(10, a.length)} Aufgaben dazu üben</button><button class="k zwei" data-a="karten" data-t="${t.id}">Karteikarten zum Thema</button></div>
  ${nx ? `<div class="liste"><button data-a="lies" data-t="${nx.id}">${i('buch')}<span class="t"><small>Nächstes Thema</small>${nx.name}</span>${i('re', 'p')}</button></div>` : ''}</div>`;
},
thema() {
  const t = TH.get(V.t), a = JE.get(t.id), n = k => a.filter(x => x.k === k).length, k = koennen(t.id), re = n('r');
  return `<div class="seite"><button class="zur" data-a="zurueck">${i('li')}Zurück</button><div><h1>${t.name}</h1><p class="mut" style="margin-top:7px">Teil ${t.teil}, ${TEILE[t.teil]}. Im Haus: ${t.ort}.</p></div>
  <div style="display:flex;align-items:center;gap:13px">${balken(k, waermefarbe(k))}<b>${proz(k)}</b></div>
  <div class="liste"><button data-a="lies" data-t="${t.id}">${S().gel?.[t.id] ? i('ok', 'gel') : i('buch')}<span class="t"><b>${ERKLAER[t.id] ? 'Thema verstehen' : 'Lernzettel lesen'}</b><small>${ERKLAER[t.id] ? `Ausführlich in ${LE(t.id)} Minuten, mit Beispielen` : `Das Wichtigste in ${LZ(t.id)} Minuten`}${S().gel?.[t.id] ? ', schon gelesen' : ''}</small></span>${i('re', 'p')}</button></div>
  <div style="display:grid;gap:10px"><button class="k" data-a="uebe" data-t="${t.id}">${Math.min(10, a.length)} Aufgaben üben</button><div class="reihe"><button class="k zwei" data-a="karten" data-t="${t.id}">Karteikarten</button>${re ? `<button class="k zwei" data-a="uebe" data-t="${t.id}" data-k="r">Nur Rechnen</button>` : ''}</div></div>
  <section><div class="kopfz"><h2>Alle Aufgaben</h2><span class="mut kl">${a.length}</span></div><div class="liste">${a.map(x => `<button data-a="eine" data-id="${x.id}"><i class="pkt" style="background:${box(x.id) ? waermefarbe(WERT[box(x.id)]) : 'transparent;box-shadow:inset 0 0 0 2px var(--mut)'}"></i><span class="t">${klein(x.name)}<small>${ART[x.k]}${S().mark[x.id] ? ', gemerkt' : ''}</small></span></button>`).join('')}</div></section></div>`;
},
pruefung() {
  const ex = S().ex;
  return `<div class="seite zweisp"><div class="breit"><h1>Prüfung simulieren</h1><p class="mut" style="margin-top:8px">Aufgebaut wie deine Übungsklausuren: drei Teile mit je 40\u00a0Punkten. Bestanden ist ab 60\u00a0%. Lösungen siehst du erst nach der Abgabe.</p></div>
  <section class="liste">${[['voll', 'Ganze Prüfung', '120 Punkte, 180 Minuten'], ['halb', 'Kurze Prüfung', '45 Punkte, 60 Minuten'], ['1', 'Nur Teil 1', 'Gebäudehülle, 40 Punkte, 60 Minuten'], ['2', 'Nur Teil 2', 'Gebäudetechnik, 40 Punkte, 60 Minuten'], ['3', 'Nur Teil 3', 'Recht und Bilanz, 40 Punkte, 60 Minuten']].map(([m, a, b]) => `<button data-a="exam" data-m="${m}"><span class="t"><b>${a}</b><small>${b}</small></span>${i('re', 'p')}</button>`).join('')}</section>
  <section><h2 style="margin-bottom:11px">Deine Ergebnisse</h2>${ex.length ? verlauf(ex) : '<p class="leer">Nach deiner ersten Simulation siehst du hier, wie sich deine Punkte entwickeln.</p>'}</section>
  <section class="breit"><h2 style="margin-bottom:11px">Die echte Prüfung</h2><div class="liste">${TERMINE.map(([d, o, a, b]) => { const w = bis(d); if (w < 0) return ''; const s = bis(a) > 0 ? `Anmeldung ab ${dt(a)} bis ${dt(b)}` : bis(b) >= 0 ? `<b style="color:var(--gut)">Anmeldung läuft bis ${dt(b)}</b>` : 'Anmeldung ist geschlossen'; return `<div><span class="t"><b>${o}</b>, ${dt(d)}<small>${s}</small></span>${S().termin === d ? '<span class="z">Dein Termin</span>' : bis(b) < 0 ? '' : `<button class="k zwei" style="width:auto;min-height:44px;padding:6px 13px;background:var(--bg)" data-a="setztermin" data-d="${d}">Wählen</button>`}</div>`; }).join('')}</div>
  <div style="display:grid;gap:10px;margin-top:16px"><p>Die Qualifikationsprüfung Energieberatung Wohngebäude (QPEB) gehört dem BAFA. Das Öko-Zentrum NRW organisiert sie. Etwa 50 Plätze gibt es pro Quartal, eine Anmeldung garantiert noch keinen Platz.</p>
  <p><b>Ablauf:</b> schriftliche Prüfung in Präsenz mit 180 Minuten, danach ein individueller Sanierungsfahrplan als Projektarbeit, danach ein Fachgespräch.</p>
  <p><b>Mitbringen:</b> nicht programmierbarer Taschenrechner, Geodreieck und Stifte. Formelsammlung und Gesetzestext liegen bereit, eigene Unterlagen sind nicht erlaubt.</p>
  <p class="mut kl">Stand: 21. Dezember 2026. Termine können sich ändern, prüfe sie vor der Anmeldung: <a href="https://www.bafa.de/DE/Energie/Energieberatung/Qualifikationspruefung_Energieberatung/qualifikationspruefung_energieberatung_node.html" target="_blank" rel="noopener">BAFA-Seite zur Prüfung</a></p></div></section></div>`;
},
formeln() {
  return `<div class="seite"><h1>Formeln</h1><div class="suche">${i('such')}<input class="feld" id="fsuche" type="search" placeholder="Zum Beispiel U-Wert oder Pumpe" aria-label="Formel suchen" value="${esc(V.fs || '')}"></div><div id="fliste" style="display:grid;gap:26px">${fliste(V.fs)}</div></div>`;
},
stand() {
  const v = reife(), t0 = heute(), wt = (new Date().getDay() + 6) % 7, st = t0 - wt - 84;
  const arten = ['s', 'm', 't', 'l', 'r'].map(k => { let n = 0, r = 0; for (const a of ALLE) if (a.k === k && S().q[a.id]) { n += S().q[a.id][2]; r += S().q[a.id][3]; } return [ART[k], n, r]; });
  const sum = Object.values(S().tage).reduce((s, d) => s + d[0], 0);
  return `<div class="seite zweisp"><div class="breit"><h1>Dein Stand</h1></div><section class="breit">${tacho(v)}<p class="mut kl" style="margin-top:11px">Der Lernstand zählt, wie sicher du jede Aufgabe über mehrere Tage beantwortest. Er sagt nicht voraus, ob du bestehst.</p></section>
  <section><h2 style="margin-bottom:13px">Prüfungsteile</h2><div class="par">${[1, 2, 3].map(n => `<div><div class="o1"><span>${TEILE[n]}</span><b>${proz(teilK(n))}</b></div>${balken(teilK(n), waermefarbe(teilK(n)))}</div>`).join('')}</div></section>
  <section><h2 style="margin-bottom:13px">Trefferquote</h2><div class="par">${arten.map(([a, n, r]) => `<div><div class="o1"><span>${a}</span><b>${n ? proz(r / n) : '–'}</b></div>${balken(n ? r / n : 0)}</div>`).join('')}</div></section>
  <section class="breit"><div class="kopfz"><h2>Letzte 13 Wochen</h2><span class="mut kl">${pl(sum, 'Antwort', 'Antworten')}</span></div><div class="waerme" role="img" aria-label="Aktivität der letzten 13 Wochen">${Array.from({ length: 13 }, (_, w) => `<div>${Array.from({ length: 7 }, (_, d) => { const x = st + w * 7 + d, n = (S().tage[x] || [0])[0]; return `<i style="${x > t0 ? 'visibility:hidden' : n ? `background:var(--akz);opacity:${(.3 + .7 * Math.min(1, n / zielWert())).toFixed(2)}` : ''}"></i>`; }).join('')}</div>`).join('')}</div></section>
  <section class="breit"><h2 style="margin-bottom:11px">Einstellungen</h2><div class="liste">
  <button data-a="termin"><span class="t">Prüfungstermin</span><span class="z">${S().termin ? dt(S().termin) : 'Wählen'}</span>${i('re', 'p')}</button>
  <div><label class="t" for="ziel">Aufgaben pro Tag<small>${S().ziel ? '' : `Aus deinem Termin berechnet: ${zielWert()}`}</small></label><select class="feld" id="ziel"><option value="0" ${S().ziel ? '' : 'selected'}>Automatisch</option>${[10, 20, 30, 40, 60].map(n => `<option ${n === S().ziel ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
  ${Stand.nativ ? `<div><label class="t" for="erin">Tägliche Erinnerung</label><select class="feld" id="erin"><option value="">Aus</option>${[7, 8, 12, 17, 18, 19, 20, 21].map(h => `<option value="${h}" ${S().erin === h ? 'selected' : ''}>${h} Uhr</option>`).join('')}</select></div>` : ''}
  <button data-a="sichern"><span class="t">Lernstand übertragen<small>Als Code kopieren oder einfügen</small></span>${i('re', 'p')}</button>
  <button data-a="reset"><span class="t" style="color:var(--rot)">Lernstand löschen</span></button></div>
  <p class="mut kl" style="margin-top:15px">${FRAGEN.length} Fragen und ${RECHNEN.length} Rechenaufgaben mit wechselnden Zahlen. ${window.PRUEF_VERSION ? `Fassung vom ${window.PRUEF_VERSION}. ` : ''}Die Fragen sind eigene Formulierungen auf Grundlage des BAFA-Fragenpools (Stand November 2026), jede nennt die Nummer der passenden Originalfrage. Dies ist kein Angebot des BAFA.</p></section></div>`;
},
};
const zielWert = () => { if (S().ziel) return S().ziel; const te = S().termin, d = te ? bis(te) - 5 : 0; if (!te || d < 1) return 20;
  const offen = ALLE.reduce((s, a) => s + Math.max(0, 4 - box(a.id)), 0); return Math.max(10, Math.min(80, Math.ceil(offen * .9 / d / 5) * 5)); };
const faelligN = () => { const h = heute(); return Object.values(S().q).filter(a => a[1] <= h).length; };
const schnell = () => [['zettel', 'buch', 'Lernen', 'Erklärungen und Lernzettel zu jedem Thema'], ['rechnen', 'rech', 'Rechnen', 'Immer neue Zahlen, mit Rechenweg'], ['karten', 'karte', 'Karteikarten', 'Ruhig lernen: aufdecken, selbst einschätzen'], ['mc', 'ok', 'Single und Multiple Choice', '10 gemischte Fragen'], ['luecken', 'luecke', 'Lückentexte', 'Begriffe an die richtige Stelle setzen'], ['fehler', 'fehler', 'Fehler wiederholen', pl(fehler().length, 'offene Aufgabe', 'offene Aufgaben')], ['gemerkt', 'merk', 'Gemerkte Aufgaben', pl(gemerkt().length, 'Aufgabe', 'Aufgaben')]]
  .map(([a, s, n, x]) => `<button data-a="${a}">${i(s)}<span class="t">${n}<small>${x}</small></span>${i('re', 'p')}</button>`).join('');
const verlauf = ex => `<div class="hist" role="img" aria-label="Ergebnisse der letzten Prüfungen">${ex.slice(-8).map(e => { const p = e.p / e.m; return `<div class="${p >= .6 ? 'ok' : ''}" style="height:${Math.max(16, p * 100)}%">${Math.round(p * 100)}</div>`; }).join('')}</div><p class="mut kl" style="margin-top:9px">Zuletzt am ${new Date(ex.at(-1).d).toLocaleDateString('de-DE')}: ${z(ex.at(-1).p, 1)} von ${z(ex.at(-1).m)} Punkten</p>`;
const fliste = s => {
  s = (s || '').toLowerCase().trim(); const tr = f => !s || (f[1] + ' ' + f[3].join(' ') + ' ' + f[4]).toLowerCase().includes(s);
  const g = FORMELN.map(([n, l]) => [n, l.filter(tr)]).filter(x => x[1].length), tb = TABELLEN.filter(t => !s || (t[0] + JSON.stringify(t[2])).toLowerCase().includes(s));
  if (!g.length && !tb.length) return '<p class="leer">Keine Formel gefunden. Versuche es mit einem kürzeren Begriff.</p>';
  return g.map(([n, l]) => `<section><h2 style="margin-bottom:11px">${n}</h2><div class="liste">${l.map(f => formelK(f, !!s && l.length < 3)).join('')}</div></section>`).join('') + (tb.length ? `<section><h2 style="margin-bottom:11px">Tabellen</h2><div class="liste">${tb.map(([n, h, r]) => `<details class="fz" ${s ? 'open' : ''}><summary><span class="t" style="flex:1">${klein(n)}</span>${i('re', 'p')}</summary><div class="b"><table><thead><tr>${h.map(x => `<th>${klein(x)}</th>`).join('')}</tr></thead><tbody>${r.map(x => `<tr>${x.map(y => `<td>${klein(y)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`).join('')}</div></section>` : '');
};
const LZ = t => Math.max(2, Math.round(JSON.stringify(WISSEN[t] || []).length / 1100));
const fett = x => satz(x).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const zettelT = w => { let h = '', ul = false; const zu = () => { if (ul) { h += '</ul>'; ul = false; } };
  for (const [k, x] of w) { if (k === 'f') { zu(); const f = formel(x); h += `<div class="fkarte"><p class="fn">${klein(f[1])}</p>${formelI(f)}</div>`; } else { if (!ul) { h += '<ul class="pk">'; ul = true; } h += `<li>${fett(x)}</li>`; } }
  zu(); return h; };
const erklT = w => w.map(([k, x, st]) => k === 't' ? `<p class="ep">${fett(x)}</p>` : k === 'f' ? (f => `<div class="fkarte"><p class="fn">${klein(f[1])}</p>${formelI(f)}</div>`)(formel(x))
  : k === 'g' ? figur(x) : `<div class="bsp"><p class="bk">Beispiel</p><p class="bt">${fett(x)}</p><ol>${st.map(y => `<li>${fett(y)}</li>`).join('')}</ol></div>`).join('');
const LE = t => Math.max(3, Math.round(JSON.stringify(window.ERKLAER?.[t] || []).length / 1000));
const formelI = f => `<div class="formel">${f[2].split('   ').map(t => /^(und|oder|mit)$/.test(t) ? `<span class="mut kl"> ${t} </span>` : satz(t)).join(' ')}</div><ul>${f[3].map(x => `<li>${satz(x)}</li>`).join('')}</ul><p class="kl">${satz(f[4])}</p>`;
const formelK = (f, auf) => { const r = RECHNEN.filter(x => x.f === f[0]); return `<details class="fz" ${auf ? 'open' : ''}><summary><span class="t" style="flex:1">${f[1]}</span>${i('re', 'p')}</summary><div class="b">${formelI(f)}${r.length && !R ? `<button class="k zwei" style="background:var(--bg)" data-a="formelueben" data-f="${f[0]}">Damit rechnen</button>` : ''}</div></details>`; };
const formel = id => FORMELN.flatMap(g => g[1]).find(f => f[0] === id);

const zeige = (oben = true) => {
  clearInterval(uhr); app.classList.toggle('voll', !!R); Stand.sende('leiste', !R && !V.sub && V.tab === 'haus');
  if (R) return R.fertig ? ergebnis() : quiz();
  view.style.overflow = ''; view.innerHTML = A[V.sub || V.tab]();
  if (oben) view.scrollTop = 0;
  $('#tabs').innerHTML = `<div class="marke">Prüfstand<small>Energieberater Wohngebäude</small></div>` + TABS.map(([id, n, s]) => `<button data-a="tab" data-tab="${id}" ${V.tab === id ? 'aria-current="page"' : ''}>${i(s)}<span>${n}</span></button>`).join('');
};

/* ---------- Aufgabe anzeigen ---------- */
const start = (ids, titel, art = 'ueben', mehr = {}) => {
  if (!ids.length) return toast(titel === 'Gemerkt' ? 'Du hast noch nichts gemerkt. Tippe in einer Aufgabe auf das Lesezeichen.' : 'Hier ist gerade nichts offen.');
  R = { art, titel, l: ids.map(auftrag), i: 0, w: {}, erg: {}, fl: {}, ...mehr }; Stand.runde(R); Stand.sende('wach', art === 'pruefung'); zeige();
};
const speichere = () => Stand.runde(R);
const ohm = (q, w, da) => q.opt.map((o, n) => { const an = (w || []).includes(n); let c = '', t = '';
  if (da) { if (an && o[0]) { c = 'ok'; } else if (an) { c = 'nein'; t = 'Stimmt nicht'; } else if (o[0]) { c = 'fehlt'; t = q.k === 's' ? 'Richtige Antwort' : 'Hätte dazugehört'; } }
  return `<button class="o ${q.k === 'm' ? 'mk' : ''} ${c}" role="${q.k === 'm' ? 'checkbox' : 'radio'}" aria-checked="${an}" data-a="wahl" data-n="${n}"><span class="m">${i(c === 'nein' ? 'zu' : 'ok')}</span><span>${satz(o[1])}${t ? `<span class="n">${t}</span>` : ''}</span></button>`; }).join('');
const aktiv = (q, w) => { if (R?.ak != null && R.ak < q.g.length && w?.[R.ak] == null) return R.ak; return q.g.findIndex((_, n) => w?.[n] == null); };
const teile = q => q.l.split(/\[[^\]]+\]/);
const luecken = (q, w = {}, da) => { w ||= {}; const ak = da ? -1 : aktiv(q, w), used = new Set(Object.values(w).filter(x => x != null));
  const h = teile(q).map((t, n) => { let x = klein(t); if (n < q.g.length) { const wort = w[n] != null ? q.opt[w[n]][1] : '', ok = da && wort === q.g[n];
    x += `<button class="lu ${n === ak ? 'akt' : ''} ${wort ? 'voll' : ''} ${da ? ok ? 'ok' : 'nein' : ''}" data-a="luecke" data-n="${n}" aria-label="Lücke ${n + 1}${wort ? ': ' + esc(wort) : ', leer'}">${wort ? satz(wort) : '<span class="lz">' + (n + 1) + '</span>'}</button>${da && !ok ? `<span class="soll">${satz(q.g[n])}</span>` : ''}`; } return x; }).join('');
  return `<p class="lt">${h}</p>${da ? '' : `<div class="bank" role="group" aria-label="Wörter zum Einsetzen">${q.opt.map((o, n) => `<button class="wort" data-a="wort" data-n="${n}" ${used.has(n) ? 'disabled' : ''}>${satz(o[1])}</button>`).join('')}</div>`}`; };
const koerper = (q, w, da) => q.k === 'l' ? luecken(q, w, da) : q.k === 'r'
  ? q.ask.map((e, n) => { const ok = da && stimmt(e, w?.[n]); return `<div class="ein ${da ? ok ? 'ok' : 'nein' : ''}"><label for="e${n}">${satz(e.l)}</label><div class="w"><input id="e${n}" data-e="${n}" inputmode="${e.u === '°C' ? 'text' : 'decimal'}" autocomplete="off" enterkeyhint="${n < q.ask.length - 1 ? 'next' : 'done'}" value="${esc(w?.[n] ?? '')}" placeholder="${da ? '–' : 'Ergebnis'}" ${da ? 'readonly' : ''}><span>${esc(e.u)}</span></div>${da ? `<p>${ok ? 'Richtig' : 'Richtig wäre'}${ok ? '' : `: ${z(e.v, e.d)} ${esc(e.u)}`}</p>` : ''}</div>`; }).join('')
  : q.k === 't' ? q.opt.map((o, n) => { const x = w?.[n]; const c = v => !da ? '' : x === v ? (o[0] === v ? 'ok' : 'nein') : o[0] === v ? 'fehlt' : ''; return `<div class="au"><span>${satz(o[1])}</span><div class="rf" role="radiogroup" aria-label="Richtig oder falsch"><button role="radio" class="${c(1)}" aria-checked="${x === 1}" data-a="rf" data-n="${n}" data-v="1">Richtig</button><button role="radio" class="${c(0)}" aria-checked="${x === 0}" data-a="rf" data-n="${n}" data-v="0">Falsch</button></div></div>`; }).join('')
  : ohm(q, w, da);
const loesung = q => q.k === 'l' ? `<p>${teile(q).map((t, n) => klein(t) + (n < q.g.length ? `<b>${satz(q.g[n])}</b>` : '')).join('')}</p><p>${satz(q.e)}</p>` : q.k === 'r' ? `<ol class="weg">${q.steps.map(s => `<li>${satz(s)}</li>`).join('')}</ol>` : `<p>${satz(q.e)}</p>`;
const HINW = { s: 'Eine Antwort ist richtig', m: 'Mehrere Antworten können richtig sein', t: 'Bewerte jede Aussage', l: 'Tippe ein Wort an, es landet in der markierten Lücke. Tippe eine gefüllte Lücke an, um sie zu leeren.', r: 'Komma oder Punkt, Einheit steht dabei' };
const inhalt = (a, w, da, ex) => { const q = aufgabe(a), th = TH.get(q.t), p = da ? punkte(q, w) : 0, ganz = da && p === pmax(q);
  return `<div class="qi ${da ? 'fertig' : ''}"><div class="art"><span>${ART[q.k]}</span><span>${th.name}</span>${ex ? `<span>${z(pmax(q), 1).replace(',0', '')} P.</span>` : ''}</div><p class="frage ${q.q.length > 150 ? 'lang' : ''}">${satz(q.q)}</p>
  ${q.given ? `<ul class="geg">${q.given.map(g => `<li>${satz(g)}</li>`).join('')}</ul>` : ''}${figur(q.fig)}
  <div class="opt" ${q.k === 's' ? 'role="radiogroup"' : ''}>${koerper(q, w, da)}</div>${da ? '' : `<p class="mut kl">${HINW[q.k]}</p>`}
  ${q.k === 'r' && !da ? `<div class="hilfe">${ex ? '' : `<button data-a="tipp">${i('tipp')}Tipp</button>`}<button data-a="rechner">${i('rech')}Rechner</button><button data-a="fblatt">${i('formel')}Formeln</button></div>` : ''}
  ${da ? `<section class="urteil ${ganz ? 'ok' : 'nein'}" id="urteil"><b class="h">${ganz ? 'Richtig' : p ? 'Teilweise richtig' : beantwortet(q, w) ? 'Noch nicht' : 'Nicht beantwortet'}${ex ? `: ${z(p, 1).replace(',0', '')} von ${z(pmax(q), 1).replace(',0', '')} P.` : ''}</b>${loesung(q)}<p class="mut kl">Zum Nachlesen: BAFA-Übungsfrage ${q.ref}</p></section>` : ''}</div>`; };
const rueck = q => q.k === 's' ? `<p class="antw">${satz(q.o.find(o => o[0])[1])}</p>`
  : q.k === 'l' ? `<p class="antw">${teile(q).map((t, n) => klein(t) + (n < q.g.length ? `<b>${satz(q.g[n])}</b>` : '')).join('')}</p>`
  : `<ul class="aussagen">${q.o.map(o => `<li class="${o[0] ? 'ja' : 'nein'}"><b>${o[0] ? (q.k === 't' ? 'Richtig' : 'Gehört dazu') : (q.k === 't' ? 'Falsch' : 'Gehört nicht dazu')}</b>${satz(o[1])}</li>`).join('')}</ul>`;
const karte = () => { const a = R.l[R.i], q = aufgabe(a), auf = !!R.auf, th = TH.get(q.t);
  view.style.overflow = 'hidden';
  view.innerHTML = `<div class="quiz"><header class="qk"><button class="ib" data-a="ende" aria-label="Beenden">${i('zu')}</button><div class="fort" role="progressbar" aria-valuenow="${R.i + 1}" aria-valuemax="${R.l.length}" aria-label="Fortschritt"><i style="width:${R.i / R.l.length * 100}%"></i></div><span class="mut kl" style="padding:0 4px">${R.i + 1}/${R.l.length}</span><button class="ib ${S().mark[a.id] ? 'an' : ''}" data-a="merken" aria-label="Aufgabe merken" aria-pressed="${!!S().mark[a.id]}">${i('merk')}</button></header>
  <div class="qr"><div class="qi"><div class="art"><span>Karteikarte</span><span>${th.name}</span></div><div class="karte ${auf ? 'auf' : ''}"><p class="frage ${q.q.length > 150 ? 'lang' : ''}">${satz(q.q)}</p>${q.k === 'l' && !auf ? `<p class="lt">${teile(q).map((t, n) => klein(t) + (n < q.g.length ? `<span class="lu"><span class="lz">${n + 1}</span></span>` : '')).join('')}</p>` : ''}${figur(q.fig)}
  ${auf ? `<div class="rueck">${rueck(q)}<p>${satz(q.e)}</p><p class="mut kl">BAFA-Übungsfrage ${q.ref}</p></div>` : `<p class="mut kl">Überleg dir die Antwort, dann deck sie auf.</p>`}</div></div></div>
  <footer class="fuss">${auf ? `<div class="reihe"><button class="k rot" data-a="gewusst" data-v="0">Nicht gewusst</button><button class="k gruen" data-a="gewusst" data-v="1">Gewusst</button></div>` : '<button class="k" data-a="aufdecken">Antwort zeigen</button>'}</footer></div>`;
};
const quiz = (behalte) => {
  if (R.art === 'karten') return karte();
  const a = R.l[R.i], q = aufgabe(a), w = R.w[R.i], da = R.erg[R.i] !== undefined, ex = R.art === 'pruefung', y = behalte ? $('.qr')?.scrollTop : 0;
  view.style.overflow = 'hidden';
  view.innerHTML = `<div class="quiz"><header class="qk"><button class="ib" data-a="ende" aria-label="Beenden">${i('zu')}</button>${ex ? `<button class="mitte" data-a="gitter" style="min-height:44px"><span id="uhr"></span></button><button class="ib ${R.fl[R.i] ? 'an' : ''}" data-a="flagge" aria-label="Für später markieren" aria-pressed="${!!R.fl[R.i]}">${i('merk')}</button><button class="ib" data-a="gitter" aria-label="Übersicht">${i('gitter')}</button>`
    : `<div class="fort" role="progressbar" aria-valuenow="${R.i + 1}" aria-valuemax="${R.l.length}" aria-label="Fortschritt"><i style="width:${(R.i + (da ? 1 : 0)) / R.l.length * 100}%"></i></div><span class="mut kl" style="padding:0 4px">${R.i + 1}/${R.l.length}</span><button class="ib ${S().mark[a.id] ? 'an' : ''}" data-a="merken" aria-label="Aufgabe merken" aria-pressed="${!!S().mark[a.id]}">${i('merk')}</button>`}</header>
  <div class="qr">${inhalt(a, w, da, ex)}</div><footer class="fuss">${ex ? `<div class="reihe"><button class="k zwei" data-a="vor" data-d="-1" ${R.i ? '' : 'disabled'}>Zurück</button>${R.i < R.l.length - 1 ? '<button class="k" data-a="vor" data-d="1">Weiter</button>' : '<button class="k" data-a="abgabe">Abgeben</button>'}</div>`
    : da ? `<button class="k" data-a="naechste">${R.i < R.l.length - 1 ? 'Weiter' : 'Runde abschließen'}</button>` : `<button class="k" data-a="pruefen" ${voll(q, w) ? '' : 'disabled'}>Prüfen</button>`}</footer></div>`;
  if (behalte) $('.qr').scrollTop = y;
  if (ex) { const tick = () => { const r = Math.max(0, R.ende - Date.now()), m = Math.floor(r / 6e4), e = $('#uhr'); if (e) { e.textContent = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}:${String(Math.floor(r / 1000) % 60).padStart(2, '0')}`; if (r < 6e5) e.style.color = 'var(--rot)'; } if (!r) { clearInterval(uhr); toast('Die Zeit ist um. Deine Prüfung wurde abgegeben.'); abgeben(); } }; tick(); if (R && !R.fertig) uhr = setInterval(tick, 1000); }
};
const pruefe = () => {
  const a = R.l[R.i], q = aufgabe(a), w = R.w[R.i]; if (R.erg[R.i] !== undefined || !voll(q, w)) return;
  const ok = punkte(q, w) === pmax(q); R.erg[R.i] = ok ? 1 : 0;
  if (!a.wh) verbuche(a.id, ok); if (!ok && !a.wh && R.l.length > 1) R.l.push({ ...auftrag(a.id), wh: 1 });
  speichere(); Stand.sende('haptik', ok ? 'ok' : 'fehler'); document.activeElement?.blur?.(); quiz(true);
  requestAnimationFrame(() => { const r = $('.qr'), u = $('#urteil'); if (u) r.scrollTo({ top: Math.max(0, u.offsetTop - r.offsetTop - r.clientHeight * .42), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); });
};

/* ---------- Prüfung zusammenstellen ---------- */
const stelle = (teil, soll) => { // Punkte genau treffen, Themen streuen, etwa 40 % Rechnen
  const ths = THEMEN.filter(t => t.teil === teil).map(t => t.id), aus = []; let rest = soll;
  const kP = a => a.k === 's' ? 1 : a.k === 'l' ? STAT.get(a.id).g.length * .5 : a.k === 'r' ? 2 + RE.get(a.id).c(RE.get(a.id).p()).ask.length : STAT.get(a.id).o.length * .5;
  const runde = (f, bisP) => { let vor = misch(ths).map(t => misch(JE.get(t).filter(f))), los = true; while (los) { los = false; for (const l of vor) { const a = l.pop(); if (!a) continue; const p = kP(a); if (rest - p < bisP || rest - p < 0) continue; aus.push(a.id); rest -= p; los = true; } } };
  runde(a => a.k === 'r', soll * .6); runde(a => a.k === 'm' || a.k === 't' || a.k === 'l', soll * .27);
  if (rest % 1) { const a = misch(ALLE.filter(a => ths.includes(a.t) && (a.k === 'm' || a.k === 't' || a.k === 'l') && kP(a) % 1 && !aus.includes(a.id)))[0]; if (a && rest >= kP(a)) { aus.push(a.id); rest -= kP(a); } }
  runde(a => a.k === 's', 0); return misch(aus);
};
const exam = m => {
  const teile = m === 'voll' || m === 'halb' ? [1, 2, 3] : [+m], P = m === 'halb' ? 15 : 40, min = m === 'voll' ? 180 : 60, ids = teile.flatMap(t => stelle(t, P));
  start(ids, 'Prüfung', 'pruefung', { m, min, ende: Date.now() + min * 6e4 });
};
const abgeben = () => {
  clearInterval(uhr); const teile = {}; let p = 0, m = 0;
  R.l.forEach((a, n) => { const q = aufgabe(a), x = punkte(q, R.w[n]), y = pmax(q), t = TH.get(q.t).teil; R.erg[n] = x / y; p += x; m += y; (teile[t] ||= [0, 0])[0] += x; teile[t][1] += y; if (beantwortet(q, R.w[n])) verbuche(a.id, x === y); });
  R.fertig = { p, m, teile }; S().ex.push({ d: Date.now(), p, m, mode: R.m, t: teile }); Stand.sichern(); Stand.runde(null); Stand.sende('wach', false); Stand.sende('haptik', p / m >= .6 ? 'ok' : 'fehler'); zeige();
};
const ergebnis = () => {
  Stand.sende('leiste', false);
  view.style.overflow = '';
  if (R.zeige !== undefined) { const n = R.zeige; view.innerHTML = `<div class="quiz"><header class="qk"><button class="ib" data-a="uebersicht" aria-label="Zur Übersicht">${i('li')}</button><div class="mitte">Aufgabe ${n + 1} von ${R.l.length}</div><span class="ib"></span></header><div class="qr">${inhalt(R.l[n], R.w[n], true, true)}</div><footer class="fuss"><div class="reihe"><button class="k zwei" data-a="blaettern" data-d="-1" ${n ? '' : 'disabled'}>Zurück</button><button class="k" data-a="blaettern" data-d="1" ${n < R.l.length - 1 ? '' : 'disabled'}>Weiter</button></div></footer></div>`; view.style.overflow = 'hidden'; return; }
  if (R.art === 'pruefung') { const f = R.fertig, q = f.p / f.m, ok = q >= .6;
    view.innerHTML = `<div class="seite"><section class="erg ${ok ? 'ok' : 'nein'}"><h1>${ok ? 'Bestanden' : 'Noch nicht bestanden'}</h1><div class="gross">${Math.round(q * 100)} %</div><p>${z(f.p, 1)} von ${z(f.m)} Punkten. ${ok ? `Das sind ${z(f.p - f.m * .6, 1)} Punkte über der Grenze.` : `Es fehlen ${z(f.m * .6 - f.p, 1)} Punkte.`}</p></section>
    <section><h2 style="margin-bottom:13px">Nach Prüfungsteil</h2><div class="par">${Object.entries(f.teile).map(([t, [a, b]]) => `<div><div class="o1"><span>${TEILE[t]}</span><b>${z(a, 1)} / ${z(b)}</b></div>${balken(a / b, a / b >= .6 ? 'var(--gut)' : 'var(--rot)', 1)}</div>`).join('')}</div><p class="mut kl" style="margin-top:10px">Der Strich markiert 60 %.</p></section>
    <section><h2 style="margin-bottom:11px">Alle Aufgaben</h2><div class="gitter">${R.l.map((_, n) => `<button class="${R.erg[n] === 1 ? 'gu' : R.erg[n] > 0 ? 'te' : 'fa'}" data-a="sieh" data-n="${n}">${n + 1}</button>`).join('')}</div><p class="mut kl" style="margin-top:10px">Tippe eine Nummer an, um die Lösung zu sehen.</p></section>
    <button class="k" data-a="fehlerrunde">Fehler jetzt üben</button><button class="k zwei" data-a="schluss">Fertig</button></div>`;
  } else { const n = R.l.filter(a => !a.wh).length, r = R.l.filter((a, j) => !a.wh && R.erg[j] === 1).length, ths = [...new Set(R.l.map(a => META.get(a.id).t))];
    view.innerHTML = `<div class="seite"><section class="erg"><h1>${r === n ? 'Alles richtig' : r >= n * .6 ? 'Gute Runde' : 'Dranbleiben lohnt sich'}</h1><div class="gross">${r} von ${n}</div><p class="mut">auf Anhieb richtig${R.l.length > n ? `, ${pl(R.l.length - n, 'Fehler', 'Fehler')} gleich wiederholt` : ''}</p></section>
    <section><h2 style="margin-bottom:11px">So steht es um diese Themen</h2><div class="liste">${ths.slice(0, 8).map(t => `<button data-a="themaraus" data-t="${t}">${pkt(t)}<span class="t">${TH.get(t).name}</span><span class="z">${proz(koennen(t))}</span>${i('re', 'p')}</button>`).join('')}</div></section>
    <button class="k" data-a="mix">Noch eine Runde</button><button class="k zwei" data-a="schluss">Fertig</button></div>`; }
  view.scrollTop = 0;
};

/* ---------- Blatt, Hinweis, Rechner ---------- */
let zurueck = null;
const blatt = (titel, h, danach) => { const b = $('#blatt'); zurueck ||= document.activeElement; b.innerHTML = `<div class="hg" data-a="blattzu"></div><div class="bl" role="dialog" aria-modal="true" aria-label="${esc(titel)}" tabindex="-1"><div class="griff"></div><div class="blk"><h2>${titel}</h2><button class="ib" data-a="blattzu" aria-label="Schließen">${i('zu')}</button></div>${h}</div>`; b.className = 'auf'; $('.bl').focus({ preventScroll: true }); danach?.(); };
const blattzu = () => { $('#blatt').className = ''; $('#blatt').innerHTML = ''; zurueck?.isConnected && zurueck.focus?.({ preventScroll: true }); zurueck = null; };
let tt; const toast = t => { $('#toast').textContent = t; clearTimeout(tt); tt = setTimeout(() => { $('#toast').textContent = ''; }, 3600); };
const frage = (titel, text, ja, aktion, rot) => blatt(titel, `<p>${text}</p><div style="display:grid;gap:10px"><button class="k ${rot ? 'rot' : ''}" data-a="${aktion}">${ja}</button><button class="k zwei" data-a="blattzu">Abbrechen</button></div>`);

const rechne = s => { // eigener kleiner Parser, kein eval
  s = s.replace(/\s/g, '').replace(/\./g, '').replace(/,/g, '.').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'); let p = 0;
  const nimm = x => s.startsWith(x, p) && (p += x.length, true);
  const atom = () => { let v; if (nimm('-')) return -pot();
    for (const [n, f] of [['ln', Math.log], ['log', Math.log10], ['√', Math.sqrt]]) if (nimm(n)) { const a = atom(); return f(a); }
    if (nimm('(')) { v = summe(); nimm(')'); } else { const m = /^\d*\.?\d+|^\d+\.?/.exec(s.slice(p)); if (!m) throw 0; p += m[0].length; v = parseFloat(m[0]); }
    return v; };
  const pot = () => { const b = atom(); return nimm('^') ? Math.pow(b, pot()) : b; };
  const prod = () => { let v = pot(); for (;;) { if (nimm('*')) v *= pot(); else if (nimm('/')) v /= pot(); else if (/^[(√\dl]/.test(s.slice(p))) v *= pot(); else return v; } };
  const summe = () => { let v = prod(); for (;;) { if (nimm('+')) v += prod(); else if (nimm('-')) v -= prod(); else return v; } };
  const v = summe(); if (p < s.length || !isFinite(v)) throw 0; return v;
};
let TR = { s: '', e: null };
const fz = v => { if (v === 0) return '0'; const a = Math.abs(v); return a >= 1e12 || a < 1e-6 ? v.toExponential(5).replace('.', ',') : v.toLocaleString('de-DE', { maximumSignificantDigits: 9, useGrouping: false }).replace('-', '−'); };
const TASTEN = ['(', ')', '^', '√', '⌫', '7', '8', '9', '÷', 'ln', '4', '5', '6', '×', 'log', '1', '2', '3', '−', 'x⁴', '0', ',', 'C', '+', '='];
const rechnerZ = () => { const a = $('#tran'); if (!a) return; let v = ''; try { if (TR.s) v = fz(rechne(TR.s)); } catch {} $('div', a).textContent = TR.s || ' '; $('b', a).textContent = TR.e !== null ? fz(TR.e) : v || '0'; };
const taste = t => { if (t === 'C') TR = { s: '', e: null }; else if (t === '⌫') { TR.s = TR.s.replace(/(ln\(|log\(|√\(|.)$/, ''); TR.e = null; } else if (t === '=') { try { TR.e = rechne(TR.s); } catch { toast('Diese Eingabe ergibt keine Zahl.'); } }
  else { if (TR.e !== null) { TR.s = /[+−×÷^⁴]/.test(t) ? fz(TR.e) : ''; TR.e = null; } TR.s += t === 'ln' || t === 'log' || t === '√' ? t + '(' : t === 'x⁴' ? '^4' : t; } rechnerZ(); };
const rechner = () => { const q = R && !R.fertig && aufgabe(R.l[R.i]); blatt('Taschenrechner', `<div class="anz" id="tran"><div></div><b>0</b></div><div class="tr">${TASTEN.map(t => `<button data-a="taste" data-k="${t}" class="${'()^√lnlogx⁴C⌫'.includes(t) ? 'f' : '÷×−+'.includes(t) ? 'op' : t === '=' ? 'gl2' : ''}" aria-label="${{ '⌫': 'Löschen', C: 'Alles löschen', 'x⁴': 'hoch vier' }[t] || t}">${t}</button>`).join('')}</div>${q?.k === 'r' ? `<div class="reihe" style="flex-wrap:wrap">${q.ask.map((e, n) => `<button class="k zwei" data-a="uebernehmen" data-n="${n}">In „${satz(e.l)}“ einsetzen</button>`).join('')}</div>` : ''}`, rechnerZ); };

/* ---------- Bedienung ---------- */
const wende = tab => { V = { tab }; zeige(); };
const H = {
  tab: d => wende(d.tab), zurueck: () => { V.sub = null; zeige(); }, zettel: () => { V.sub = 'zettel'; zeige(); },
  lies: d => { if (V.sub !== 'lernen') V.von = V.sub || null; V.sub = 'lernen'; V.t = d.t; (S().gel ||= {})[d.t] = Date.now(); Stand.sichern(); zeige(); },
  lmodus: d => { V.lm = d.m; zeige(); },
  zurueckL: () => { V.sub = V.von || null; V.von = null; zeige(); }, thema: d => { V.sub = 'thema'; V.t = d.t; zeige(); }, themaraus: d => { R = null; V = { tab: 'themen', sub: 'thema', t: d.t }; zeige(); },
  mix: () => start(tagesmix(), 'Tagesmix'), weiter: () => { R = Stand.runde(); if (R) zeige(); },
  luecken: () => start(misch(ALLE.filter(a => a.k === 'l')).sort((a, b) => box(a.id) - box(b.id)).slice(0, 8).map(a => a.id), 'Lückentexte'),
  karten: d => start(kartenstapel(d.t), 'Karteikarten', 'karten'),
  aufdecken: () => { R.auf = 1; speichere(); Stand.sende('haptik', 'tipp'); quiz(true); },
  gewusst: d => bewerte(+d.v),
  mc: () => start(misch(ALLE.filter(a => a.k !== 'r' && a.k !== 'l')).sort((a, b) => box(a.id) - box(b.id)).slice(0, 10).map(a => a.id), 'Auswahlfragen'),
  fehler: () => start(misch(fehler()).slice(0, 15), 'Fehler'), gemerkt: () => start(misch(gemerkt()).slice(0, 20), 'Gemerkt'),
  uebe: d => start(misch(JE.get(d.t).filter(a => !d.k || a.k === d.k)).sort((a, b) => box(a.id) - box(b.id)).slice(0, 10).map(a => a.id), TH.get(d.t).name), eine: d => start([d.id], 'Aufgabe'),
  formelueben: d => { const l = RECHNEN.filter(r => r.f === d.f).map(r => 'r:' + r.id), a = []; while (a.length < 4) a.push(...misch(l)); start(a.slice(0, 4), 'Formel'); },
  exam: d => { V.m = d.m; frage('Prüfung starten?', d.m === 'voll' ? 'Du hast 180 Minuten. Die Uhr läuft weiter, auch wenn du die App schließt. Leg dir Papier und Stift bereit.' : 'Du hast 60 Minuten. Die Uhr läuft weiter, auch wenn du die App schließt.', 'Jetzt starten', 'examja'); }, examja: () => { blattzu(); exam(V.m); },
  wahl: d => { const q = aufgabe(R.l[R.i]), n = +d.n; let w = R.w[R.i] || []; w = q.k === 's' ? [n] : w.includes(n) ? w.filter(x => x !== n) : [...w, n]; R.w[R.i] = w; speichere(); Stand.sende('haptik', 'tipp'); auffrischen(); },
  rf: d => { const w = R.w[R.i] || {}; w[d.n] = +d.v; R.w[R.i] = w; speichere(); Stand.sende('haptik', 'tipp'); auffrischen(); },
  wort: d => { const q = aufgabe(R.l[R.i]), w = { ...(R.w[R.i] || {}) }, n = aktiv(q, w); if (n < 0) return toast('Alle Lücken sind gefüllt. Tippe eine Lücke an, um sie zu leeren.'); w[n] = +d.n; R.w[R.i] = w; R.ak = null; speichere(); Stand.sende('haptik', 'tipp'); clearInterval(uhr); quiz(true); },
  luecke: d => { const w = { ...(R.w[R.i] || {}) }; delete w[d.n]; R.w[R.i] = w; R.ak = +d.n; speichere(); clearInterval(uhr); quiz(true); },
  pruefen: pruefe, naechste: () => { if (R.i < R.l.length - 1) { R.i++; R.ak = null; R.auf = 0; speichere(); quiz(); } else { R.fertig = 1; Stand.runde(null); zeige(); } },
  vor: d => { R.ak = null; R.i = Math.max(0, Math.min(R.l.length - 1, R.i + +d.d)); speichere(); clearInterval(uhr); quiz(); },
  merken: () => { const id = R.l[R.i].id; S().mark[id] ? delete S().mark[id] : S().mark[id] = 1; Stand.sichern(); toast(S().mark[id] ? 'Gemerkt' : 'Nicht mehr gemerkt'); quiz(true); },
  flagge: () => { R.fl[R.i] ? delete R.fl[R.i] : R.fl[R.i] = 1; speichere(); clearInterval(uhr); quiz(true); },
  ende: () => { if (R.art === 'pruefung') frage('Prüfung verlassen?', 'Du kannst sie später fortsetzen. Die Uhr läuft weiter.', 'Verlassen', 'raus'); else H.raus(); }, raus: () => { blattzu(); clearInterval(uhr); if (!Object.keys(R.w).length) Stand.runde(null); Stand.sende('wach', false); R = null; zeige(); },
  gitter: () => { const n = R.l.filter((a, j) => beantwortet(aufgabe(a), R.w[j])).length; blatt('Übersicht', `<p class="mut">${n} von ${R.l.length} beantwortet. Ein oranger Punkt heißt: für später markiert.</p><div class="gitter">${R.l.map((a, j) => `<button class="${beantwortet(aufgabe(a), R.w[j]) ? 'da' : ''} ${j === R.i ? 'jetzt' : ''} ${R.fl[j] ? 'mk' : ''}" data-a="spring" data-n="${j}">${j + 1}</button>`).join('')}</div><button class="k" data-a="abgabe">Prüfung abgeben</button>`); },
  spring: d => { blattzu(); R.ak = null; R.i = +d.n; speichere(); clearInterval(uhr); quiz(); },
  abgabe: () => { const o = R.l.filter((a, j) => !beantwortet(aufgabe(a), R.w[j])).length; frage('Prüfung abgeben?', o ? `${pl(o, 'Aufgabe ist', 'Aufgaben sind')} noch nicht beantwortet.` : 'Du hast alle Aufgaben beantwortet.', 'Abgeben', 'abgabeja'); }, abgabeja: () => { blattzu(); abgeben(); },
  sieh: d => { R.zeige = +d.n; zeige(); }, blaettern: d => { R.zeige += +d.d; zeige(); }, uebersicht: () => { delete R.zeige; zeige(); },
  fehlerrunde: () => { const l = R.l.filter((_, n) => R.erg[n] < 1).map(a => a.id); start(misch(l).slice(0, 15), 'Fehler'); }, schluss: () => { R = null; zeige(); },
  tipp: () => { const q = aufgabe(R.l[R.i]), f = formel(q.f); blatt(f[1], `<div class="fz" style="display:grid;gap:9px">${formelI(f)}</div>`); }, rechner,
  fblatt: () => blatt('Formelsammlung', `<div class="suche">${i('such')}<input class="feld" id="fsuche2" type="search" placeholder="Suchen" aria-label="Formel suchen"></div><div id="fliste2" style="display:grid;gap:22px">${fliste('')}</div>`),
  taste: d => taste(d.k), uebernehmen: d => { let v = TR.e; if (v === null) try { v = rechne(TR.s); } catch {} if (v === null || v === undefined) return toast('Rechne zuerst etwas aus.'); const e = aufgabe(R.l[R.i]).ask[d.n]; const w = { ...(R.w[R.i] || {}) }; w[d.n] = v.toLocaleString('de-DE', { maximumFractionDigits: Math.max(e.d + 1, 2), useGrouping: false }); R.w[R.i] = w; speichere(); blattzu(); clearInterval(uhr); quiz(true); },
  blattzu, termin: () => blatt('Dein Prüfungstermin', `<div class="liste">${TERMINE.filter(t => bis(t[0]) >= 0).map(([d, o, a, b]) => `<button data-a="setztermin" data-d="${d}"><span class="t">${dt(d)}, ${o}<small>${bis(a) > 0 ? `Anmeldung ab ${dt(a)}` : bis(b) >= 0 ? `Anmeldung bis ${dt(b)}` : 'Anmeldung ist geschlossen'}</small></span>${S().termin === d ? i('ok') : ''}</button>`).join('')}<div><label class="t" for="eigen">Anderes Datum</label><input class="feld" type="date" id="eigen" value="${S().termin || ''}"></div></div>${S().termin ? '<button class="k zwei" data-a="keintermin">Termin entfernen</button>' : ''}`),
  setztermin: d => { S().termin = d.d; Stand.sichern(); blattzu(); zeige(false); toast(`Noch ${pl(bis(d.d), 'Tag', 'Tage')} bis zur Prüfung`); }, keintermin: () => { S().termin = null; Stand.sichern(); blattzu(); zeige(false); },
  sichern: () => blatt('Lernstand übertragen', `<p>Kopiere den Code und füge ihn auf dem anderen Gerät hier ein. Beide Stände werden zusammengeführt.</p><button class="k" data-a="kopieren">Code kopieren</button><textarea class="feld" id="code" rows="4" placeholder="Code einfügen" aria-label="Code"></textarea><button class="k zwei" data-a="einlesen">Code übernehmen</button>`),
  kopieren: async () => { const c = Stand.code(); try { await navigator.clipboard.writeText(c); toast('Code kopiert'); } catch { $('#code').value = c; $('#code').select(); toast('Markiert. Bitte über das Menü kopieren.'); } }, einlesen: () => { if (Stand.laden($('#code').value)) { blattzu(); zeige(); toast('Lernstand übernommen'); } else toast('Dieser Code ist nicht vollständig. Kopiere ihn noch einmal.'); },
  reset: () => frage('Lernstand löschen?', 'Alle Antworten, Ergebnisse und Merkzeichen werden auf allen Geräten gelöscht. Das lässt sich nicht rückgängig machen.', 'Endgültig löschen', 'resetja', true), resetja: () => { Stand.neu(); Stand.runde(null); blattzu(); zeige(); toast('Lernstand gelöscht'); },
};
H.rechnen = () => start(misch(ALLE.filter(a => a.k === 'r')).sort((a, b) => box(a.id) - box(b.id)).slice(0, 6).map(a => a.id), 'Rechnen');
const auffrischen = () => { // nur die Auswahl neu zeichnen, damit nichts springt
  const q = aufgabe(R.l[R.i]), w = R.w[R.i];
  if (q.k === 't') $$('.rf').forEach((r, n) => $$('button', r).forEach(b => b.setAttribute('aria-checked', w?.[n] === +b.dataset.v))); else $$('.o').forEach((b, n) => b.setAttribute('aria-checked', w.includes(n)));
  const p = $('[data-a=pruefen]'); if (p) p.disabled = !voll(q, w);
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && H[b.dataset.a]) { H[b.dataset.a]({ ...b.dataset }); } });
document.addEventListener('input', e => { const t = e.target;
  if (t.dataset.e) { const w = { ...(R.w[R.i] || {}) }; w[t.dataset.e] = t.value; R.w[R.i] = w; speichere(); const p = $('[data-a=pruefen]'); if (p) p.disabled = !voll(aufgabe(R.l[R.i]), w); }
  if (t.id === 'fsuche') { V.fs = t.value; $('#fliste').innerHTML = fliste(t.value); } if (t.id === 'fsuche2') $('#fliste2').innerHTML = fliste(t.value); });
document.addEventListener('change', e => { const t = e.target; if (t.id === 'ziel') { S().ziel = +t.value; Stand.sichern(); zeige(false); } if (t.id === 'erin') { S().erin = t.value ? +t.value : null; Stand.sichern(); Stand.sende('erinnerung', S().erin); } if (t.id === 'eigen' && t.value) H.setztermin({ d: t.value }); });
document.addEventListener('keydown', e => {
  if ($('#blatt').className) { if (e.key === 'Escape') blattzu(); else if ($('#tran') && !e.target.matches('input')) { const m = { '*': '×', '/': '÷', '-': '−', '.': ',', Enter: '=', Backspace: '⌫' }; const k = m[e.key] || e.key; if (TASTEN.includes(k)) { e.preventDefault(); taste(k); } } return; }
  if (!R || R.fertig) return; const tx = e.target.matches('input,select,textarea');
  if (e.key === 'Enter' && (tx || !e.target.closest('button'))) { e.preventDefault(); if (tx) { const n = $(`#e${+e.target.dataset.e + 1}`); if (n && !n.value) return n.focus(); } const k = $('.fuss .k:last-child'); if (k && !k.disabled) k.click(); return; }
  if (R.art === 'karten' && !tx) { if (e.key === ' ' && !R.auf) { e.preventDefault(); H.aufdecken(); } else if (R.auf && (e.key === '1' || e.key === '2')) bewerte(e.key === '2'); return; }
  if (!tx && /^[1-9]$/.test(e.key) && R.erg[R.i] === undefined) ($$('.o')[e.key - 1] || $$('.wort:not([disabled])')[e.key - 1])?.click(); });
Stand.bei(() => { if (!R) zeige(false); });
/* Tastatur: Fußleiste mit „Prüfen“ bleibt darüber sichtbar */
const vv = window.visualViewport, passe = () => { const auf = window.innerHeight - vv.height > 120 && vv.scale < 1.05; document.documentElement.style.setProperty('--vh', auf ? vv.height + 'px' : '100%'); app.classList.toggle('tasta', auf); if (auf) { window.scrollTo(0, 0); document.activeElement?.scrollIntoView?.({ block: 'center' }); } };
vv?.addEventListener('resize', passe);
window.__hinweis = toast;
/* Neu veröffentlichte Version: Ansicht behalten */
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ V }));
const los = d => { if (d?.V) V = d.V; zeige(); };
hot?.ready ? hot.ready(los) : los(hot?.data);
window.__pruef = { stelle, rechne, lese, punkte, aufgabe, auftrag, pmax, ALLE, THEMEN, get R() { return R; }, H, tagesmix, satz };
})();
