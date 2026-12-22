/* Rechenaufgaben mit zufälligen Zahlen.
   p: würfelt die Zahlen, c: baut Aufgabe, Ergebnisse und Rechenweg, t: Kontrollwerte aus den amtlichen Lösungen */
(() => {
const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = (a, b, s = 1) => { const n = Math.round((b - a) / s); return +(a + Math.floor(Math.random() * (n + 1)) * s).toFixed(6); };
const z = (v, d) => { // deutsche Zahl
  if (d === undefined) d = Number.isInteger(v) ? 0 : Math.min(4, (String(+v.toFixed(6)).split('.')[1] || '').length);
  return v.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
};
const k = v => v < 0 ? `(${z(v)})` : z(v);
const PS = { '-10': 260, '-5': 401, 0: 611, 5: 872, 6: 935, 7: 1002, 8: 1073, 9: 1148, 10: 1228, 11: 1312, 12: 1403, 13: 1498, 14: 1599, 15: 1704, 16: 1818, 17: 1937, 18: 2063, 19: 2196, 20: 2337, 21: 2487, 22: 2642, 23: 2808, 24: 2982, 25: 3167 };
const A = (l, u, v, d = 2) => ({ l, u, v, d });
const G = [];
const add = (id, topic, ref, name, f, p, c, t) => G.push({ id, topic, ref, name, f, p, c, t });

/* ---------- Gebäudehülle ---------- */
add('q-masse', 'waerme', '1.1.1.15', 'Gespeicherte Wärmemenge', 'waermemenge',
  () => { const t = pick([10, 12, 15, 18]); return { m: rnd(300, 900, 20), t1: t, t2: t + pick([5, 6, 8, 10, 12]) }; },
  ({ m, t1, t2 }) => { const Q = .28 * m * (t2 - t1); return {
    q: `Ein Bauteil wiegt ${z(m)} kg und wird von ${t1} °C auf ${t2} °C erwärmt. Seine spezifische Wärmekapazität beträgt 0,28 Wh/(kgK). Welche Wärmemenge nimmt es auf?`,
    ask: [A('Wärmemenge Q', 'Wh', Q, 0)],
    steps: ['Q = c · m · Δθ', `Δθ = ${t2} − ${t1} = ${t2 - t1} K`, `Q = 0,28 · ${z(m)} · ${t2 - t1} = ${z(Q, 0)} Wh`] }; },
  [{ m: 480, t1: 10, t2: 20 }, [1344]]);

add('q-luftbeton', 'waerme', '1.1.1.14', 'Luft und Beton erwärmen', 'waermemenge',
  () => ({ Q: rnd(50, 400, 25), V: pick([1, 2, 4, 5, 8]) }),
  ({ Q, V }) => { const l = Q / (.278 * 1.23 * V), b = Q / (.278 * 2400 * V); return {
    q: `${z(Q)} Wh Wärme gehen einmal in ${V} m³ Luft und einmal in ${V} m³ Beton. Um wie viel Kelvin steigt jeweils die Temperatur?`,
    given: ['c = 0,278 Wh/(kgK) für beide', 'ρ Luft = 1,23 kg/m³', 'ρ Beton = 2.400 kg/m³'],
    ask: [A('Δθ Luft', 'K', l, 1), A('Δθ Beton', 'K', b, 2)],
    steps: ['Q = c · ρ · V · Δθ, umgestellt: Δθ = {Q|c · ρ · V}', `Luft: {${z(Q)}|0,278 · 1,23 · ${V}} = ${z(l, 1)} K`, `Beton: {${z(Q)}|0,278 · 2.400 · ${V}} = ${z(b, 2)} K`] }; },
  [{ Q: 100, V: 1 }, [292.45, .15]]);

add('reflexion', 'waerme', '1.1.1.06', 'Strahlung am Fenster', 'strahlungsbilanz',
  () => { const I = rnd(300, 900, 50), a = pick([.1, .15, .2, .25]); return { I, a, T: Math.round(I * pick([.55, .6, .65, .7]) / 5) * 5 }; },
  ({ I, a, T }) => { const R = I - T - a * I; return {
    q: `Auf eine Scheibe treffen ${I} W/m² Sonnenstrahlung. ${T} W/m² gehen direkt hindurch, der Absorptionsgrad ist ${z(a)}. Wie viel wird reflektiert?`,
    ask: [A('Reflektierte Strahlung', 'W/m²', R, 0)],
    steps: ['ρ + α + τ = 1', `Absorbiert: ${z(a)} · ${I} = ${z(a * I)} W/m²`, `Reflektiert: ${I} − ${T} − ${z(a * I)} = ${z(R)} W/m²`] }; },
  [{ I: 300, a: .2, T: 200 }, [40]]);

add('p-platte', 'waerme', '1.1.1.17', 'Leistung einer Betonplatte', 'leistung',
  () => ({ m: rnd(4000, 15000, 500), t1: rnd(17, 20), dt: rnd(4, 9), h: pick([6, 8, 10, 12]) }),
  ({ m, t1, dt, h }) => { const Q = m * .278 * dt / 1000, P = Q / h; return {
    q: `Eine Betonplatte mit ${z(m)} kg erwärmt sich tagsüber von ${t1} °C auf ${t1 + dt} °C und gibt die Wärme danach in ${h} Stunden wieder ab. Welche Leistung liefert sie im Mittel?`,
    given: ['c = 0,278 Wh/(kgK)'], ask: [A('Wärmemenge Q', 'kWh', Q, 2), A('Leistung P', 'kW', P, 2)],
    steps: [`Q = m · c · Δθ = ${z(m)} · 0,278 · ${dt} = ${z(Q * 1000, 0)} Wh = ${z(Q, 2)} kWh`, `P = {Q|t} = {${z(Q, 2)}|${h}} = ${z(P, 2)} kW`] }; },
  [{ m: 10000, t1: 18, dt: 7, h: 8 }, [19.46, 2.43]]);

add('absfeuchte', 'feuchte', '1.1.2.17', 'Absolute Luftfeuchte', 'absfeuchte',
  () => ({ te: pick([0, 5, 8, 10, 12]), fe: rnd(70, 90, 5), ti: pick([19, 20, 21, 22]), fi: rnd(35, 60, 5) }),
  ({ te, fe, ti, fi }) => { const ce = PS[te] * fe / 100 / (462 * (273 + te)) * 1000, ci = PS[ti] * fi / 100 / (462 * (273 + ti)) * 1000; return {
    q: `Außen: ${te} °C und ${fe} % relative Feuchte. Innen: ${ti} °C und ${fi} %. Wie groß ist jeweils die absolute Feuchte?`,
    given: [`Sättigungsdampfdruck bei ${te} °C: ${z(PS[te])} Pa`, `Sättigungsdampfdruck bei ${ti} °C: ${z(PS[ti])} Pa`, 'R_D = 462 Pa·m³/(kgK)', '0 °C = 273 K'],
    ask: [A('Außen', 'g/m³', ce, 2), A('Innen', 'g/m³', ci, 2)],
    steps: ['C_D = {φ · p_S|R_D · T}', `Außen: {${z(fe / 100, 2)} · ${z(PS[te])}|462 · ${273 + te}} = ${z(ce, 2)} g/m³`, `Innen: {${z(fi / 100, 2)} · ${z(PS[ti])}|462 · ${273 + ti}} = ${z(ci, 2)} g/m³`, `Der Dampfdruck beträgt außen ${z(PS[te] * fe / 100, 0)} Pa und innen ${z(PS[ti] * fi / 100, 0)} Pa. Der Wasserdampf diffundiert also von ${PS[ti] * fi > PS[te] * fe ? 'innen nach außen' : 'außen nach innen'}.`] }; },
  [{ te: 5, fe: 85, ti: 20, fi: 50 }, [5.77, 8.63]]);

add('tauwasser', 'feuchte', '1.1.2.18', 'Höchste Raumfeuchte ohne Tauwasser', 'relfeuchte',
  () => ({ ti: pick([19, 20, 21, 22]), ts: rnd(7, 15) }),
  ({ ti, ts }) => { const f = PS[ts] / PS[ti] * 100; return {
    q: `Der Raum hat ${ti} °C, die kälteste Stelle der Außenwand ${ts} °C. Bis zu welcher relativen Raumluftfeuchte bildet sich dort kein Tauwasser?`,
    given: [`p_S bei ${ti} °C: ${z(PS[ti])} Pa`, `p_S bei ${ts} °C: ${z(PS[ts])} Pa`], ask: [A('Relative Feuchte φ', '%', f, 0)],
    steps: ['Tauwasser entsteht, wenn der Dampfdruck im Raum den Sättigungsdruck an der Oberfläche erreicht.', `φ = {p_S,Oberfläche|p_S,Raum} = {${z(PS[ts])}|${z(PS[ti])}} = ${z(f, 0)} %`, `Gegen Schimmel wäre die Grenze strenger: 0,8 · ${z(f, 0)} % = ${z(f * .8, 0)} %.`] }; });

add('abkuehlen', 'feuchte', '1.1.2.19', 'Luft kühlt ab', 'relfeuchte',
  () => ({ t1: pick([20, 21, 22, 23]), t2: pick([14, 15, 16, 17]), f: rnd(35, 55, 5) }),
  ({ t1, t2, f }) => { const p = PS[t1] * f / 100, c = p / (462 * (273 + t1)) * 1000, cs = PS[t2] / (462 * (273 + t2)) * 1000, f2 = c / cs * 100; return {
    q: `Raumluft mit ${t1} °C und ${f} % relativer Feuchte wird in einem dichten Raum auf ${t2} °C abgekühlt. Wie viel Wasser enthält sie und wie hoch ist dann die relative Feuchte?`,
    given: [`p_S bei ${t1} °C: ${z(PS[t1])} Pa`, `p_S bei ${t2} °C: ${z(PS[t2])} Pa`, 'R_D = 462 Pa·m³/(kgK)'],
    ask: [A('Wassergehalt', 'g/m³', c, 2), A('Neue relative Feuchte', '%', f2, 0)],
    steps: [`Wassergehalt: {${z(f / 100, 2)} · ${z(PS[t1])}|462 · ${273 + t1}} = ${z(c, 2)} g/m³`, `Sättigung bei ${t2} °C: {${z(PS[t2])}|462 · ${273 + t2}} = ${z(cs, 2)} g/m³`, `φ = {${z(c, 2)}|${z(cs, 2)}} = ${z(f2, 0)} %`] }; },
  [{ t1: 20, t2: 15, f: 50 }, [8.63, 67.5]]);

add('sdwert', 'feuchte', '1.1.2.03', 's_d-Wert einer Schicht', 'sdwert',
  () => pick([{ n: 'Beton', mu: 100, d: 20 }, { n: 'Kalkzementputz', mu: 20, d: 2 }, { n: 'EPS-Dämmung', mu: 50, d: 16 }, { n: 'Mineralwolle', mu: 1, d: 18 }, { n: 'OSB-Platte', mu: 200, d: 1.5 }, { n: 'Holzfaserplatte', mu: 5, d: 6 }, { n: 'Vollziegel', mu: 10, d: 24 }, { n: 'XPS-Dämmung', mu: 100, d: 12 }]),
  ({ n, mu, d }) => { const s = mu * d / 100; return {
    q: `Welchen s_d-Wert hat eine ${z(d)} cm dicke Schicht aus ${n} mit μ = ${mu}?`, ask: [A('s_d', 'm', s, 2)],
    steps: ['s_d = μ · d, mit d in Metern', `s_d = ${mu} · ${z(d / 100)} = ${z(s, 2)} m`, `Die Schicht bremst Wasserdampf so stark wie ${z(s, 2)} m ruhende Luft.`] }; });

add('dampfbremse', 'feuchte', '1.1.2.30', 'Lage der Dampfbremse', 'durchlass',
  () => ({ da: pick([14, 16, 18, 20]), dn: pick([3, 4, 5, 6, 8]) }),
  ({ da, dn }) => { const ra = da / 100 / .035, rn = dn / 100 / .05 + .0125 / .25, a = rn / (ra + rn) * 100; return {
    q: `Ein Dach hat ${da} cm Zwischensparrendämmung (λ = 0,035) und darunter eine Dampfbremse. Raumseitig kommen ${dn} cm Holzfaser (λ = 0,05) und 1,25 cm Gipskarton (λ = 0,25) dazu. Wie groß ist der Anteil der neuen Schichten am gesamten R-Wert?`,
    ask: [A('Anteil der neuen Schichten', '%', a, 1)],
    steps: [`R_alt = {${z(da / 100)}|0,035} = ${z(ra, 2)} m²K/W`, `R_neu = {${z(dn / 100)}|0,05} + {0,0125|0,25} = ${z(rn, 2)} m²K/W`, `Anteil: {${z(rn, 2)}|${z(ra, 2)} + ${z(rn, 2)}} = ${z(a, 1)} %`, a > 20 ? 'Über 20 %: Die Dampfbremse liegt zu weit im kalten Bereich. Das ist ohne rechnerischen Nachweis kritisch.' : 'Unter 20 %: Die Dampfbremse liegt ausreichend warm.'] }; },
  [{ da: 16, dn: 8 }, [26.5]]);

add('leckage', 'dicht', '1.4.05', 'Leckagestrom bei der Dichtheitsprüfung', 'n50',
  () => ({ V: rnd(300, 1400, 50), n: pick([1.1, 1.4, 1.8, 2, 2.4, 2.8, 3.4]), l: pick([0, 1]) }),
  ({ V, n, l }) => { const Q = V * n, g = l ? 1.5 : 3; return {
    q: `Ein Neubau hat ${z(V)} m³ Luftvolumen${l ? ' und eine Lüftungsanlage' : ' und wird über Fenster gelüftet'}. Gemessen wurde n_50 = ${z(n)} h⁻¹. Welcher Volumenstrom strömt bei 50 Pa durch die Lecks?`,
    ask: [A('Volumenstrom', 'm³/h', Q, 0)],
    steps: ['n_50 = {V̇|V}, umgestellt: V̇ = n_50 · V', `V̇ = ${z(n)} · ${z(V)} = ${z(Q, 0)} m³/h`, `Grenzwert ${l ? 'mit' : 'ohne'} Lüftungsanlage: ${z(g, 1)} h⁻¹. Das Gebäude ${n <= g ? 'erfüllt' : 'verfehlt'} die Anforderung.`] }; },
  [{ V: 800, n: 2, l: 1 }, [1600]]);

const wand = () => ({ d1: pick([1, 1.5, 2]), l1: pick([.35, .51, .7]), d2: pick([17.5, 24, 30, 36.5]), l2: pick([.5, .68, .81, .99, 1.2]), d3: pick([1.5, 2, 2.5]), l3: pick([.6, .87, 1]) });
const wtxt = p => [`Innenputz ${z(p.d1)} cm, λ = ${z(p.l1)}`, `Mauerwerk ${z(p.d2)} cm, λ = ${z(p.l2)}`, `Außenputz ${z(p.d3)} cm, λ = ${z(p.l3)}`];
const wU = p => 1 / (.13 + p.d1 / 100 / p.l1 + p.d2 / 100 / p.l2 + p.d3 / 100 / p.l3 + .04);
const wst = p => `U = {1|0,13 + {${z(p.d1 / 100)}|${z(p.l1)}} + {${z(p.d2 / 100)}|${z(p.l2)}} + {${z(p.d3 / 100)}|${z(p.l3)}} + 0,04} = ${z(wU(p), 2)} W/(m²K)`;

add('uwand', 'uwert', '1.1.4.09', 'U-Wert einer Außenwand', 'uwert', wand,
  p => ({ q: 'Berechne den U-Wert dieser Außenwand gegen Außenluft. Die Wärmeübergangswiderstände musst du selbst wählen.', given: wtxt(p), ask: [A('U-Wert', 'W/(m²K)', wU(p), 2)],
    steps: ['Wärmestrom waagerecht: R_si = 0,13, R_se = 0,04 m²K/W', wst(p)] }),
  [{ d1: 1.5, l1: .35, d2: 24, l2: .99, d3: 2, l3: .6 }, [2.046]]);

add('daemmdicke', 'uwert', '1.1.4.11', 'Erforderliche Dämmdicke', 'daemmdicke',
  () => ({ ...wand(), us: pick([.18, .2, .24]), ld: pick([.032, .035, .04]) }),
  p => { const u = +wU(p).toFixed(2), d = (1 / p.us - 1 / u) * p.ld * 100; return {
    q: `Diese Außenwand soll auf ${z(p.us, 2)} W/(m²K) gedämmt werden. Der Dämmstoff hat λ = ${z(p.ld)} W/(mK), den neuen Putz vernachlässigst du. Wie dick muss die Dämmung sein?`, given: wtxt(p),
    ask: [A('U-Wert heute', 'W/(m²K)', u, 2), A('Dämmdicke', 'cm', d, 1)],
    steps: [wst(p), 'd = ({1|U_neu} − {1|U_vorh}) · λ', `d = ({1|${z(p.us, 2)}} − {1|${z(u, 2)}}) · ${z(p.ld)} = ${z(d / 100, 3)} m = ${z(d, 1)} cm`, 'In der Praxis nimmst du die nächste lieferbare Dicke.'] }; },
  [{ d1: 1.5, l1: .35, d2: 24, l2: .99, d3: 2, l3: .6, us: .2, ld: .035 }, [2.05, 15.8]]);

add('oberflaeche', 'uwert', '1.1.4.10', 'Innere Oberflächentemperatur', 'temperaturverlauf',
  () => ({ u: pick([.24, .5, .8, 1.2, 1.4, 1.7, 2]), ti: pick([20, 21, 22]), te: pick([0, -5, -10, -12]) }),
  ({ u, ti, te }) => { const q = u * (ti - te), t = ti - .13 * q; return {
    q: `Eine Außenwand hat U = ${z(u)} W/(m²K). Innen sind es ${ti} °C, außen ${z(te)} °C. Wie warm ist die Wand innen?`, given: ['R_si = 0,13 m²K/W'],
    ask: [A('Wärmestromdichte q', 'W/m²', q, 1), A('Oberflächentemperatur', '°C', t, 1)],
    steps: [`q = U · (θ_i − θ_e) = ${z(u)} · (${ti} − ${k(te)}) = ${z(q, 1)} W/m²`, `θ_si = θ_i − R_si · q = ${ti} − 0,13 · ${z(q, 1)} = ${z(t, 1)} °C`] }; },
  [{ u: 2, ti: 20, te: 0 }, [40, 14.8]]);

add('zweischalig', 'uwert', '1.1.4.14', 'Stark belüftete Luftschicht', 'uwert',
  () => ({ d1: pick([1.2, 1.5]), d2: pick([17.5, 18, 24]), l2: pick([.45, .5, .68]), d3: pick([8, 9, 10, 12, 14]), l3: pick([.035, .04]) }),
  p => { const U = 1 / (.13 + p.d1 / 100 / .65 + p.d2 / 100 / p.l2 + p.d3 / 100 / p.l3 + .13); return {
    q: 'Zweischalige Außenwand mit stark belüfteter Luftschicht. Berechne den U-Wert.', given: [`Innenputz ${z(p.d1)} cm, λ = 0,65`, `Mauerwerk ${z(p.d2)} cm, λ = ${z(p.l2)}`, `Dämmung ${p.d3} cm, λ = ${z(p.l3)}`, 'Luftschicht 5 cm, stark belüftet', 'Klinker 12 cm, λ = 0,81'],
    ask: [A('U-Wert', 'W/(m²K)', U, 2)],
    steps: ['Luftschicht und alles davor zählen nicht mit. Dafür gilt außen R_se = R_si = 0,13.', `U = {1|0,13 + {${z(p.d1 / 100)}|0,65} + {${z(p.d2 / 100)}|${z(p.l2)}} + {${z(p.d3 / 100)}|${z(p.l3)}} + 0,13} = ${z(U, 2)} W/(m²K)`] }; },
  [{ d1: 1.2, d2: 18, l2: .45, d3: 9, l3: .04 }, [.34]]);

add('fenster', 'uwert', '1.1.4.16', 'U-Wert eines Fensters', 'fenster',
  () => ({ b: pick([1.23, 1.4, 1.6, 2]), h: pick([1.2, 1.48, 2.1]), r: pick([.1, .11, .12]), ug: pick([.5, .6, .7, 1, 1.1]), uf: pick([.9, 1.1, 1.3]), psi: pick([.04, .05, .06]) }),
  p => { const bg = +(p.b - 2 * p.r).toFixed(2), hg = +(p.h - 2 * p.r).toFixed(2), Ag = bg * hg, Aw = p.b * p.h, Af = Aw - Ag, l = 2 * (bg + hg), U = (Ag * p.ug + Af * p.uf + l * p.psi) / Aw; return {
    q: `Ein Fenster ist ${z(p.b, 2)} m breit und ${z(p.h, 2)} m hoch. Die Glasscheibe misst ${z(bg, 2)} m × ${z(hg, 2)} m. Wie groß ist U_w?`, given: [`U_g = ${z(p.ug, 1)} W/(m²K)`, `U_f = ${z(p.uf, 1)} W/(m²K)`, `ψ_g = ${z(p.psi)} W/(mK)`],
    ask: [A('U_w', 'W/(m²K)', U, 2)],
    steps: [`A_g = ${z(bg, 2)} · ${z(hg, 2)} = ${z(Ag, 2)} m²`, `A_f = ${z(Aw, 2)} − ${z(Ag, 2)} = ${z(Af, 2)} m²`, `l_g = 2 · (${z(bg, 2)} + ${z(hg, 2)}) = ${z(l, 2)} m`, `U_w = {${z(Ag, 2)} · ${z(p.ug, 1)} + ${z(Af, 2)} · ${z(p.uf, 1)} + ${z(l, 2)} · ${z(p.psi)}|${z(Aw, 2)}} = ${z(U, 2)} W/(m²K)`] }; },
  [{ b: 1.23, h: 1.48, r: .1, ug: 1, uf: 1.3, psi: .04 }, [1.18]]);

add('kellerdecke', 'uwert', '1.1.4.17', 'U-Wert einer Kellerdecke', 'uwert',
  () => ({ e: pick([3.5, 4, 5, 6]), t: pick([2, 3, 4]), b: pick([16, 18, 20]), k: pick([0, 0, 6, 8, 10]) }),
  p => { const U = 1 / (.17 + p.e / 100 / 1.4 + p.t / 100 / .035 + p.b / 100 / 2.3 + p.k / 100 / .032 + .17); return {
    q: 'Berechne den U-Wert der Decke zwischen Wohnraum und unbeheiztem Keller.', given: [`Estrich ${z(p.e)} cm, λ = 1,4`, `Trittschalldämmung ${p.t} cm, λ = 0,035`, `Betondecke ${p.b} cm, λ = 2,3`, ...(p.k ? [`Dämmung unter der Decke ${p.k} cm, λ = 0,032`] : [])],
    ask: [A('U-Wert', 'W/(m²K)', U, 2)],
    steps: ['Wärmestrom abwärts, beidseitig ruhende Luft: R_si = R_se = 0,17 m²K/W', `U = {1|0,17 + {${z(p.e / 100)}|1,4} + {${z(p.t / 100)}|0,035} + {${z(p.b / 100)}|2,3}${p.k ? ` + {${z(p.k / 100)}|0,032}` : ''} + 0,17} = ${z(U, 2)} W/(m²K)`] }; },
  [{ e: 3.5, t: 2, b: 20, k: 0 }, [.98]]);

add('passivhaus', 'uwert', '1.1.4.33', 'Zusätzliche Dämmung', 'daemmdicke',
  () => ({ a: pick([.2, .22, .24, .28, .35]), n: pick([.1, .12, .13, .15]), l: pick([.032, .035, .04]) }),
  ({ a, n, l }) => { const d = (1 / n - 1 / a) * l * 100; return {
    q: `Eine Wand hat U = ${z(a, 2)} W/(m²K) und soll ${z(n, 2)} erreichen. Wie viel Dämmung mit λ = ${z(l)} W/(mK) fehlt noch?`, ask: [A('Zusätzliche Dicke', 'cm', d, 1)],
    steps: ['d = ({1|U_neu} − {1|U_vorh}) · λ', `d = ({1|${z(n, 2)}} − {1|${z(a, 2)}}) · ${z(l)} = ${z(d / 100, 3)} m = ${z(d, 1)} cm`] }; },
  [{ a: .22, n: .13, l: .032 }, [10.07]]);

add('wbanteil', 'bruecken', '1.1.5.10', 'Verlust durch eine Wärmebrücke', 'ht',
  () => ({ s: pick([2.5, 3, 3.5, 4]), u: pick([.24, .5, 1.1, 1.4, 1.7]), psi: pick([.12, .2, .3, .36, .42]) }),
  ({ s, u, psi }) => { const f = u * s * s, w = psi * s, H = f + w, a = w / H * 100; return {
    q: `Ein Wandstück misst ${z(s)} m × ${z(s)} m und hat U = ${z(u)} W/(m²K). Über die ganze Höhe läuft eine Wärmebrücke mit Ψ = ${z(psi)} W/(mK). Berechne H_T und den Anteil der Wärmebrücke.`,
    ask: [A('H_T', 'W/K', H, 2), A('Anteil Wärmebrücke', '%', a, 1)],
    steps: ['H_T = U · A + Ψ · l', `H_T = ${z(u)} · ${z(s * s)} + ${z(psi)} · ${z(s)} = ${z(f, 2)} + ${z(w, 2)} = ${z(H, 2)} W/K`, `Anteil: {${z(w, 2)}|${z(H, 2)}} = ${z(a, 1)} %`] }; },
  [{ s: 3, u: 1.7, psi: .42 }, [16.56, 7.6]]);

add('frsi', 'bruecken', '1.1.5.11', 'Temperaturfaktor bestimmen', 'frsi',
  () => ({ ti: pick([20, 21, 22]), te: pick([-10, -5, -4, 0]), ts: rnd(8, 17, .5) }),
  ({ ti, te, ts }) => { const f = (ts - te) / (ti - te); return {
    q: `An einer Raumecke misst du ${z(ts)} °C. Der Raum hat ${ti} °C, draußen sind es ${z(te)} °C. Wie groß ist f_Rsi?`, ask: [A('f_Rsi', '', f, 2)],
    steps: ['f_Rsi = {θ_si − θ_e|θ_i − θ_e}', `f_Rsi = {${z(ts)} − ${k(te)}|${ti} − ${k(te)}} = ${z(f, 2)}`, f >= .7 ? 'Mindestens 0,7: Die Anforderung ist erfüllt.' : 'Unter 0,7: Es besteht Schimmelgefahr.'] }; },
  [{ ti: 20, te: -5, ts: 9 }, [.56]]);

add('thetasi', 'bruecken', '1.1.5.13', 'Temperatur an der Wärmebrücke', 'frsi',
  () => ({ f: pick([.55, .6, .66, .7, .75, .8, .85]), ti: pick([20, 21, 22]), te: pick([-12, -10, -5, -2, 0]) }),
  ({ f, ti, te }) => { const t = f * (ti - te) + te; return {
    q: `Ein Fensteranschluss hat f_Rsi = ${z(f, 2)}. Innen sind es ${ti} °C, außen ${z(te)} °C. Welche Temperatur hat die Oberfläche innen?`, ask: [A('θ_si', '°C', t, 1)],
    steps: ['θ_si = f_Rsi · (θ_i − θ_e) + θ_e', `θ_si = ${z(f, 2)} · (${ti} − ${k(te)}) + ${k(te)} = ${z(t, 1)} °C`] }; },
  [{ f: .7, ti: 20, te: -5 }, [12.5]]);

add('schimmelgrenze', 'bruecken', '1.1.5.15', 'Höchste Raumfeuchte gegen Schimmel', 'schimmel',
  () => ({ f: pick([.6, .65, .7, .75, .8]), ti: pick([20, 21, 22]), te: pick([-10, -5, 0]) }),
  ({ f, ti, te }) => { const ts = f * (ti - te) + te, r = .8 * Math.pow((109.8 + ts) / (109.8 + ti), 8.02) * 100; return {
    q: `f_Rsi = ${z(f, 2)}, innen ${ti} °C, außen ${z(te)} °C. Ab welcher relativen Raumluftfeuchte droht Schimmel?`, ask: [A('θ_si', '°C', ts, 1), A('Höchste Raumfeuchte', '%', r, 0)],
    steps: [`θ_si = ${z(f, 2)} · (${ti} − ${k(te)}) + ${k(te)} = ${z(ts, 1)} °C`, 'φ ≤ 0,8 · ({109,8 + θ_si|109,8 + θ_i})^8,02^ · 100 %', `φ ≤ 0,8 · ({109,8 + ${z(ts, 1)}|109,8 + ${ti}})^8,02^ · 100 % = ${z(r, 0)} %`] }; },
  [{ f: .8, ti: 20, te: -5 }, [15, 58.3]]);

add('wbzuschlag', 'bruecken', '1.1.5.27', 'Anteil des Wärmebrückenzuschlags', 'ht',
  () => ({ A: rnd(350, 800, 50), kat: pick([0, 1, 2]), h: rnd(.3, .6, .05) }),
  ({ A: a, kat, h, H }) => { H = H || Math.round(a * h / 5) * 5; const d = [.1, .05, .03][kat], x = d * a / H * 100; return {
    q: `Ein Gebäude hat ${a} m² Hüllfläche und H_T = ${H} W/K. Die Anschlüsse sind ${['ohne Nachweis', 'nach Beiblatt 2, Kategorie A', 'nach Beiblatt 2, Kategorie B'][kat]} ausgeführt. Welchen Anteil an H_T hat der Wärmebrückenzuschlag?`,
    ask: [A('Anteil', '%', x, 1)], steps: [`ΔU_WB = ${z(d, 2)} W/(m²K)`, `H_T,WB = ${z(d, 2)} · ${a} = ${z(d * a, 1)} W/K`, `Anteil: {${z(d * a, 1)}|${H}} = ${z(x, 1)} %`] }; },
  [{ A: 400, kat: 1, H: 140 }, [14.3]]);

add('gwert', 'sommer', '1.5.05', 'g-Wert berechnen', 'gwert',
  () => { const I = rnd(500, 900, 50); return { I, T: Math.round(I * pick([.42, .48, .55, .6, .66]) / 5) * 5, s: Math.round(I * pick([.04, .06, .08]) / 5) * 5 }; },
  ({ I, T, s }) => { const g = (T + s) / I; return {
    q: `Auf ein Fenster treffen ${I} W/m². ${T} W/m² gehen direkt durch, ${s} W/m² gibt die erwärmte Scheibe an den Raum ab. Wie groß ist der g-Wert?`, ask: [A('g-Wert', '', g, 2)],
    steps: ['Beide Anteile gelangen in den Raum und zählen zum g-Wert.', `g = {${T} + ${s}|${I}} = ${z(g, 2)}`] }; },
  [{ I: 750, T: 500, s: 40 }, [.72]]);

add('sonneneintrag', 'sommer', '1.5.12', 'Sonneneintragskennwert', 'svorh',
  () => ({ Aw: pick([4, 5, 6, 7, 8]), AG: pick([20, 24, 25, 28, 30]), g: pick([.5, .55, .6]), sz: pick([.05, .06, .07, .08]) }),
  ({ Aw, AG, g, sz }) => { const s = Aw * g / AG, fc = sz / s; return {
    q: `Ein Raum hat ${AG} m² Grundfläche und ${Aw} m² Fenster mit g = ${z(g, 2)}, noch ohne Sonnenschutz. Zulässig ist S_zul = ${z(sz, 3)}. Berechne S_vorh und den höchsten F_C-Wert, mit dem der Nachweis gelingt.`,
    ask: [A('S_vorh', '', s, 3), A('F_C höchstens', '', fc, 2)],
    steps: [`S_vorh = {A_w · g · F_C|A_G} = {${Aw} · ${z(g, 2)} · 1|${AG}} = ${z(s, 3)}`, fc < 1 ? 'Das ist mehr als zulässig, der Raum braucht Sonnenschutz.' : 'Der Wert ist eingehalten.', `F_C = {S_zul|S_vorh} = {${z(sz, 3)}|${z(s, 3)}} = ${z(fc, 2)}`, 'Zum Vergleich: außenliegender Rollladen etwa 0,25, innenliegende Jalousie etwa 0,90.'] }; });

add('cwirk', 'sommer', '1.5.21', 'Wirksame Speicherfähigkeit', 'cwirk',
  () => ({ A: pick([20, 25, 28, 30, 35]), d: pick([4, 5, 6, 7]) }),
  ({ A: a, d }) => { const c = 1 * 2000 * d / 100 * a, w = c * .28; return {
    q: `Ein Fußboden mit ${a} m² besteht von oben aus Teppich, ${d} cm Estrich, Trittschalldämmung und Betondecke. Welche Speicherfähigkeit darfst du für den sommerlichen Wärmeschutz ansetzen?`, given: ['Estrich: c = 1 kJ/(kgK), ρ = 2.000 kg/m³', '1 kJ = 0,28 Wh'],
    ask: [A('C_wirk', 'Wh/K', w, 0)],
    steps: ['Der Teppich zählt nicht, er ist austauschbar. Die Trittschalldämmung trennt die Betondecke ab. Es zählt nur der Estrich.', `C_wirk = c · ρ · d · A = 1 · 2.000 · ${z(d / 100, 2)} · ${a} = ${z(c, 0)} kJ/K`, `${z(c, 0)} · 0,28 = ${z(w, 0)} Wh/K`] }; },
  [{ A: 25, d: 5 }, [700]]);

/* ---------- Gebäudetechnik ---------- */
add('nutzungsgrad', 'kessel', '2.1.2.19', 'Jahresnutzungsgrad eines Gaskessels', 'nutzungsgrad',
  () => { const g = rnd(1200, 2600, 10), q = g * 9.5 * pick([.9, .94, .98, 1.02, 1.05]), w = rnd(1400, 2600, 50); return { g, h: Math.round((q - w) / 10) * 10, w, hs: pick([10.54, 10.8, 11.1]) }; },
  ({ g, h, w, hs }) => { const hi = +(hs / 1.11).toFixed(2), zu = g * hi, ab = h + w, e = ab / zu; return {
    q: `Ein Gas-Brennwertgerät hat in einem Jahr ${z(g)} m³ Gas verbraucht. Die Wärmemengenzähler zeigen ${z(h)} kWh für Heizung und ${z(w)} kWh für Warmwasser. Wie groß ist der Jahresnutzungsgrad?`, given: [`Brennwert H_s = ${z(hs, 2)} kWh/m³`, 'H_s/H_i = 1,11'],
    ask: [A('Heizwert H_i', 'kWh/m³', hi, 2), A('Jahresnutzungsgrad', '', e, 2)],
    steps: [`H_i = {${z(hs, 2)}|1,11} = ${z(hi, 2)} kWh/m³`, `Q_zu = ${z(g)} · ${z(hi, 2)} = ${z(zu, 0)} kWh`, `Q_ab = ${z(h)} + ${z(w)} = ${z(ab, 0)} kWh`, `η_a = {Q_ab|Q_zu} = {${z(ab, 0)}|${z(zu, 0)}} = ${z(e, 2)}`, 'Falle: Wer mit dem Brennwert rechnet, erhält einen um 11 % zu kleinen Wert.'] }; },
  [{ g: 1854, h: 16350, w: 1580, hs: 10.54 }, [9.5, 1.02]]);

add('strahlungsverlust', 'kessel', '2.1.6.13', 'Kesselwirkungsgrad und Strahlungsverlust', 'kesselwirkung',
  () => { const F = pick([20, 25, 30, 40, 45, 50]), qa = rnd(6, 10), qs = rnd(2, 5); return { F, K: +(F * (1 - (qa + qs) / 100)).toFixed(1), qa }; },
  ({ F, K, qa }) => { const e = K / F * 100, q = 100 - e - qa; return {
    q: `Auf dem Typenschild stehen ${z(K, 1)} kW Kesselleistung und ${F} kW Feuerungsleistung. Der Schornsteinfeger misst ${qa} % Abgasverlust. Wie groß sind Kesselwirkungsgrad und Strahlungsverlust?`,
    ask: [A('Kesselwirkungsgrad', '%', e, 1), A('Strahlungsverlust', '%', q, 1)],
    steps: [`η = {${z(K, 1)}|${F}} = ${z(e, 1)} %`, `η = 1 − q_A − q_S, also q_S = 100 − ${qa} − ${z(e, 1)} = ${z(q, 1)} %`] }; },
  [{ F: 45, K: 39.5, qa: 8 }, [87.8, 4.2]]);

add('pelletlager', 'holz', '2.1.3.08', 'Energie im Pelletlager', 'energieinhalt',
  () => ({ a: pick([2, 2.5, 3]), b: pick([2, 3, 4]), h: pick([2.2, 2.4, 2.5]) }),
  ({ a, b, h }) => { const V = a * b * h, n = V * 2 / 3, m = n * 650, Q = m * 5; return {
    q: `Ein Pelletlager misst ${z(a)} m × ${z(b)} m × ${z(h)} m und ist zu 2/3 nutzbar. Wie viel Energie passt hinein und wie viel Liter Heizöl entspricht das?`, given: ['Pellets: 650 kg/m³, 5 kWh/kg', 'Heizöl: 10 kWh/l'],
    ask: [A('Energie', 'kWh', Q, 0), A('Heizöl', 'l', Q / 10, 0)],
    steps: [`Nutzbar: ${z(V, 1)} · 2/3 = ${z(n, 2)} m³`, `Masse: ${z(n, 2)} · 650 = ${z(m, 0)} kg`, `Q = ${z(m, 0)} · 5 = ${z(Q, 0)} kWh ≙ ${z(Q / 10, 0)} l Öl`] }; },
  [{ a: 2, b: 3, h: 2.5 }, [32500, 3250]]);

add('feuchtegehalt', 'holz', '2.1.3.05', 'Wassergehalt in Feuchtegehalt umrechnen', 'holzfeuchte',
  () => ({ w: pick([10, 15, 20, 25, 30, 35, 40, 45, 50]) }),
  ({ w }) => { const u = w / (100 - w) * 100; return { q: `Brennholz hat ${w} % Wassergehalt. Wie hoch ist der Feuchtegehalt?`, ask: [A('Feuchtegehalt u', '%', u, 0)],
    steps: ['Von 100 kg Holz sind ' + w + ' kg Wasser und ' + (100 - w) + ' kg Trockenmasse.', `u = {${w}|${100 - w}} = ${z(u, 0)} %`] }; },
  [{ w: 50 }, [100]]);

add('puffer', 'holz', '2.2.1.09', 'Pufferspeicher für Scheitholzkessel', 'waermemenge',
  () => ({ P: rnd(12, 30), t: pick([3, 4, 5]), a: pick([55, 60]), b: pick([85, 90]) }),
  ({ P, t, a, b }) => { const V = P * t * 1000 / (1.16 * (b - a)); return {
    q: `Ein Scheitholzkessel liefert ${P} kW über ${t} Stunden. Der Pufferspeicher soll alles aufnehmen und dabei von ${a} °C auf ${b} °C steigen. Wie groß muss er sein?`, given: ['c = 1,16 Wh/(kgK)', '1 l Wasser = 1 kg'],
    ask: [A('Speichergröße', 'l', V, 0)], steps: [`Q = P · t = ${P} · ${t} = ${P * t} kWh = ${z(P * t * 1000)} Wh`, `V = {Q|c · ρ · Δθ} = {${z(P * t * 1000)}|1,16 · 1 · ${b - a}} = ${z(V, 0)} l`] }; },
  [{ P: 17, t: 3, a: 60, b: 90 }, [1465.5]]);

add('speichertemp', 'holz', '2.2.1.10', 'Endtemperatur im Speicher', 'waermemenge',
  () => ({ P: rnd(8, 15), t: pick([3, 4]), V: pick([800, 1000, 1200, 1500]), a: pick([20, 25, 30]) }),
  ({ P, t, V, a }) => { const d = P * t * 1000 / (V * 1.163); return {
    q: `Ein Kessel lädt mit ${P} kW ${t} Stunden lang einen Speicher mit ${z(V)} l. Zu Beginn hat das Wasser ${a} °C. Wie warm ist es am Ende, wenn niemand Wärme entnimmt?`, given: ['c = 1,163 Wh/(kgK)'],
    ask: [A('Endtemperatur', '°C', a + d, 1)], steps: [`Q = ${P} · ${t} = ${P * t} kWh`, `Δθ = {${z(P * t * 1000)}|${z(V)} · 1,163} = ${z(d, 1)} K`, `θ = ${a} + ${z(d, 1)} = ${z(a + d, 1)} °C`, 'Typischer Fehler: Die Anfangstemperatur wird vergessen.'] }; },
  [{ P: 12, t: 4, V: 1000, a: 25 }, [66.3]]);

add('kachelofen', 'holz', '2.1.3.25', 'Strahlungsleistung eines Kachelofens', 'strahlung',
  () => ({ A: pick([2, 2.5, 3, 4, 5]), t: rnd(40, 80, 5), e: pick([.9, .93, .95]) }),
  ({ A: a, t, e }) => { const T = 273 + t, F = a * e * 5.67 * Math.pow(T / 100, 4); return {
    q: `Ein Kachelofen hat ${z(a)} m² Oberfläche mit ${t} °C und einem Emissionsgrad von ${z(e, 2)}. Welche Leistung strahlt er ab?`, given: ['C_s = 5,67 W/(m²K⁴)', '0 °C = 273 K'], ask: [A('Strahlungsleistung', 'W', F, 0)],
    steps: [`T = 273 + ${t} = ${T} K`, 'Φ = A · ε · C_s · ({T|100})^4^', `Φ = ${z(a)} · ${z(e, 2)} · 5,67 · ${z(T / 100, 2)}^4^ = ${z(F, 0)} W`, 'Falle: Die Temperatur muss in Kelvin eingesetzt werden.'] }; },
  [{ A: 3, t: 50, e: .95 }, [1759]]);

add('kaelteleistung', 'wp', '2.1.4.65', 'Heiz- und Kälteleistung', 'cop',
  () => ({ P: rnd(1.5, 5, .1), c: pick([2.4, 2.8, 3.2, 3.6, 4, 4.4, 4.8]) }),
  ({ P, c }) => { const H = P * c, K = H - P; return { q: `Eine Wärmepumpe nimmt ${z(P, 1)} kW Strom auf und hat im Betriebspunkt einen COP von ${z(c, 1)}. Wie groß sind Heizleistung und Kälteleistung?`,
    ask: [A('Heizleistung', 'kW', H, 2), A('Kälteleistung', 'kW', K, 2)], steps: [`Q̇_H = COP · P_el = ${z(c, 1)} · ${z(P, 1)} = ${z(H, 2)} kW`, `Q̇_K = Q̇_H − P_el = ${z(H, 2)} − ${z(P, 1)} = ${z(K, 2)} kW`, 'Die Kälteleistung kommt aus der Umwelt.'] }; },
  [{ P: 3.3, c: 2.4 }, [7.92, 4.62]]);

add('wppuffer', 'wp', '2.1.4.06', 'Pufferspeicher für Mindestlaufzeit', 'waermemenge',
  () => ({ P: rnd(8, 30, .4), t: pick([10, 15, 20]), d: pick([5, 6, 8, 10]) }),
  ({ P, t, d }) => { const Q = P * t / 60, V = Q * 1000 / (1.163 * d); return { q: `Eine einstufige Wärmepumpe mit ${z(P, 1)} kW soll mindestens ${t} Minuten am Stück laufen. Der Puffer darf sich dabei um ${d} K erwärmen. Welches Volumen braucht er?`, given: ['c = 1,163 Wh/(kgK)'],
    ask: [A('Volumen', 'l', V, 0)], steps: [`Q = ${z(P, 1)} · {${t}|60} = ${z(Q, 2)} kWh`, `V = {${z(Q * 1000, 0)}|1,163 · 1 · ${d}} = ${z(V, 0)} l`] }; },
  [{ P: 28.8, t: 20, d: 5 }, [1651]]);

add('spreizung', 'wp', '2.1.4.07', 'Temperaturspreizung', 'waermemenge',
  () => { const P = rnd(6, 18, .1); return { P, m: Math.round(P * 1000 / 1.163 / pick([4.5, 5, 6, 7]) / 50) * 50 }; },
  ({ P, m }) => { const d = P * 1000 / (1.163 * m); return { q: `Eine Wärmepumpe mit ${z(P, 1)} kW braucht mindestens ${z(m)} kg/h Heizwasser. Mit welcher Spreizung muss die Fußbodenheizung ausgelegt werden?`, given: ['c = 1,163 Wh/(kgK)'],
    ask: [A('Spreizung ΔT', 'K', d, 1)], steps: ['Q̇ = ṁ · c · ΔT, umgestellt: ΔT = {Q̇|ṁ · c}', `ΔT = {${z(P * 1000, 0)}|${z(m)} · 1,163} = ${z(d, 1)} K`] }; },
  [{ P: 16.7, m: 2800 }, [5.13]]);

add('aufwandszahl', 'wp', '2.1.4.08', 'Von der JAZ zur Aufwandszahl', 'jaz',
  () => ({ j: rnd(2.8, 5, .1), Q: rnd(8000, 22000, 500) }),
  ({ j, Q }) => { const e = 1 / j; return { q: `Eine Wärmepumpe erreicht JAZ ${z(j, 1)}. Das Haus braucht ${z(Q)} kWh Wärme im Jahr. Berechne die Erzeugeraufwandszahl (Endenergie), die primärenergetische Aufwandszahl und den Stromverbrauch.`, given: ['f_P Strom = 1,5'],
    ask: [A('e', '', e, 2), A('e_P', '', e * 1.5, 2), A('Stromverbrauch', 'kWh/a', Q / j, 0)], steps: [`e = {1|JAZ} = {1|${z(j, 1)}} = ${z(e, 2)}`, `e_P = e · f_P = ${z(e, 3)} · 1,5 = ${z(e * 1.5, 2)}`, `W_el = {${z(Q)}|${z(j, 1)}} = ${z(Q / j, 0)} kWh/a`, 'Mit dem alten Faktor 1,8 wäre e_P höher. Nimm immer den Faktor aus der Aufgabe.'] }; });

add('carnot', 'wp', '2.1.4.37', 'COP aus dem Gütegrad', 'carnot',
  () => ({ u: pick([-7, -5, 0, 5, 10]), o: pick([35, 40, 45, 50, 55]), g: pick([.4, .45, .5, .55]) }),
  ({ u, o, g }) => { const e = (273.15 + o) / (o - u); return { q: `Eine Wärmepumpe arbeitet zwischen ${z(u)} °C (Verdampfung) und ${o} °C (Verflüssigung) mit einem Gütegrad von ${z(g * 100)} %. Berechne die Carnot-Leistungszahl und den COP.`,
    ask: [A('Carnot-Leistungszahl', '', e, 1), A('COP', '', e * g, 1)], steps: ['ε_C = {T_o|T_o − T_u}, Temperaturen in Kelvin', `ε_C = {${z(273.15 + o, 2)}|${o} − ${k(u)}} = ${z(e, 1)}`, `COP = ${z(g, 2)} · ${z(e, 1)} = ${z(e * g, 1)}`] }; },
  [{ u: 0, o: 35, g: .5 }, [8.8, 4.4]]);

add('brunnen', 'wp', '2.1.4.31', 'Wassermenge für die Grundwasser-Wärmepumpe', 'cop',
  () => ({ H: rnd(8, 20), c: pick([4.8, 5, 5.2, 5.6, 6]), d: pick([3, 4]) }),
  ({ H, c, d }) => { const K = H * (1 - 1 / c), V = K * 1000 / (1.163 * d); return { q: `Eine Wasser-Wasser-Wärmepumpe hat ${H} kW Heizleistung und einen COP von ${z(c, 1)}. Das Grundwasser kühlt sich um ${d} K ab. Wie viel Wasser muss der Brunnen pro Stunde liefern?`, given: ['c = 1,163 Wh/(kgK)'],
    ask: [A('Kälteleistung', 'kW', K, 2), A('Wassermenge', 'l/h', V, 0)], steps: [`Q̇_K = Q̇_H · (1 − {1|COP}) = ${H} · (1 − {1|${z(c, 1)}}) = ${z(K, 2)} kW`, `V̇ = {${z(K * 1000, 0)}|1,163 · ${d}} = ${z(V, 0)} l/h`] }; },
  [{ H: 11, c: 5.6, d: 3 }, [9.04, 2590]]);

add('schall', 'wp', '2.1.4.62', 'Schallpegel beim Nachbarn', 'schallpegel',
  () => ({ L: rnd(50, 62), s: pick([3, 4.5, 5.5, 7, 9, 12]), K: pick([3, 6]) }),
  ({ L, s, K }) => { const r = L + K - 20 * Math.log10(s) - 11; return { q: `Eine Luft-Wasser-Wärmepumpe hat ${L} dB(A) Schallleistung. Das Fenster des Nachbarn im allgemeinen Wohngebiet ist ${z(s)} m entfernt (Messpunkt). Wie hoch ist der Beurteilungspegel in der Nacht?`, given: [`Raumwinkelmaß K_0 = ${K} dB(A)`, 'Zuschlag für Töne K_T = 0', 'Grenzwert nachts: 40 dB(A)'],
    ask: [A('Beurteilungspegel L_r', 'dB(A)', r, 1)], steps: ['L_r = L_w + K_T + K_0 − 20 · log(s) − 11', `L_r = ${L} + 0 + ${K} − 20 · log(${z(s)}) − 11 = ${z(r, 1)} dB(A)`, r <= 40 ? 'Der Grenzwert von 40 dB(A) ist eingehalten.' : 'Über 40 dB(A): Standort, Gerät oder Nachtabsenkung müssen geändert werden.', 'Am Tag kommt in empfindlichen Zeiten ein Zuschlag von 6 dB(A) dazu, dafür gelten 55 dB(A).'] }; },
  [{ L: 59, s: 5.5, K: 6 }, [39.2]]);

add('bivalenz', 'wp', '2.1.4.03', 'Bivalenzpunkt ablesen', 'bivalenz',
  () => ({ H: pick([12, 14, 16, 18]), b: pick([-6, -4, -2, 0, 2]) }),
  ({ H, b }) => { const y = H * (20 - b) / 35; return { q: `Bei −15 °C Außentemperatur braucht ein Haus ${H} kW, bei 20 °C nichts mehr. Dazwischen verläuft der Bedarf linear. Lies den Bivalenzpunkt ab: Bei welcher Außentemperatur und welcher Leistung liegt er?`, fig: ['bivalenz', { H, b }],
    ask: [{ ...A('Außentemperatur', '°C', b, 0), tol: 1 }, { ...A('Heizleistung', 'kW', y, 1), tol: .8 }], steps: ['Der Bivalenzpunkt ist der Schnittpunkt von Heizbedarf und Leistung der Wärmepumpe.', `Abgelesen: ${z(b)} °C und etwa ${z(y, 1)} kW`, `Kontrolle: ${H} · {20 − ${k(b)}|20 − (−15)} = ${z(y, 1)} kW`, 'Unterhalb dieser Temperatur braucht es einen zweiten Wärmeerzeuger oder Heizstab.'] }; });

add('pumpe', 'heizung', '2.2.2.13', 'Wirkungsgrad einer Umwälzpumpe', 'pumpe',
  () => ({ p: rnd(8000, 25000, 1000), V: rnd(.6, 2.4, .1), P: rnd(20, 70) }),
  ({ p, V, P }) => { const h = p * V / 3600, e = h / P * 100; return { q: `Eine Umwälzpumpe fördert ${z(V, 1)} m³/h gegen ${z(p)} Pa und nimmt ${P} W auf. Wie groß sind hydraulische Leistung und Wirkungsgrad?`,
    ask: [A('Hydraulische Leistung', 'W', h, 2), A('Wirkungsgrad', '%', e, 1)], steps: [`P_hyd = Δp · V̇ = ${z(p)} · {${z(V, 1)}|3.600} = ${z(h, 2)} W`, `η = {${z(h, 2)}|${P}} = ${z(e, 1)} %`, 'Falle: m³/h erst in m³/s umrechnen.'] }; },
  [{ p: 10000, V: 1.5, P: 51 }, [4.17, 8.2]]);

add('heizkoerper', 'heizung', '2.2.3.01', 'Heizkörper bei niedriger Temperatur', 'heizkoerper',
  () => ({ P: rnd(1000, 2400, 100), s: pick([[55, 45], [50, 40], [45, 38], [60, 50]]) }),
  ({ P, s }) => { const l = (v, r) => (v - r) / Math.log((v - 20) / (r - 20)), a = l(70, 55), n = l(...s), x = P / Math.pow(a / n, 1.3); return { q: `Ein Heizkörper leistet ${z(P)} W bei 70/55/20 °C. Künftig läuft die Heizung mit ${s[0]}/${s[1]}/20 °C. Wie viel leistet er dann?`, given: ['Heizkörperexponent n = 1,3'],
    ask: [A('Δθ_m neu', 'K', n, 1), A('Neue Leistung', 'W', x, 0)], steps: ['Δθ_m = {θ_V − θ_R|ln({θ_V − θ_i|θ_R − θ_i})}', `Alt: {15|ln({50|35})} = ${z(a, 1)} K`, `Neu: {${s[0] - s[1]}|ln({${s[0] - 20}|${s[1] - 20}})} = ${z(n, 1)} K`, `Φ_neu = {${z(P)}|({${z(a, 1)}|${z(n, 1)}})^1,3^} = ${z(x, 0)} W`] }; },
  [{ P: 1800, s: [55, 45] }, [29.7, 1148]]);

add('heizlast', 'heizung', '2.2.5.09', 'Heizlast aus dem Verbrauch', 'heizlast',
  () => ({ Q: rnd(18000, 60000, 1000), e: pick([.78, .83, .88, .92]), G: rnd(2100, 2600, 20), te: pick([-10, -12, -14]) }),
  ({ Q, e, G: g, te }) => { const b = g * 24 / (15 - te), n = Q * e, H = n / b; return { q: `Ein Haus verbraucht ${z(Q)} kWh/a für Heizung. Der Kessel hat ${z(e, 2)} Jahresnutzungsgrad. Berechne Vollbenutzungsstunden und Heizlast.`, given: [`Heizgradtage: ${z(g)} Kd/a`, 'Heizgrenztemperatur: 15 °C', `Auslegungstemperatur: ${z(te)} °C`],
    ask: [A('Vollbenutzungsstunden', 'h', b, 0), A('Heizlast', 'kW', H, 1)], steps: [`b_VF = {G · 24|θ_ed − θ_e} = {${z(g)} · 24|15 − ${k(te)}} = ${z(b, 0)} h`, `Q_h,outg = ${z(Q)} · ${z(e, 2)} = ${z(n, 0)} kWh`, `Φ_HL = {${z(n, 0)}|${z(b, 0)}} = ${z(H, 1)} kW`, 'Falle: Den Nutzungsgrad nicht vergessen.'] }; },
  [{ Q: 51000, e: .83, G: 2380, te: -10 }, [2285, 18.5]]);

add('raumheizlast', 'heizung', '2.2.5.13', 'Heizlast eines Raums', 'raumlast',
  () => ({ A: rnd(10, 20, .5), U: pick([.5, .8, 1, 1.4]), F: rnd(2, 5, .5), W: pick([1.3, 1.9, 2.7]), G: rnd(12, 24), te: pick([-10, -12, -14]) }),
  ({ A: a, U, F, W, G: g, te }) => { const d = 20 - te, T = (a * (U + .1) + F * (W + .1)) * d, V = g * 2.5 * .5 * .34 * d; return { q: `Ein Raum hat ${z(a, 1)} m² Außenwand (U = ${z(U, 1)}), ${z(F, 1)} m² Fenster (U = ${z(W, 1)}), ${g} m² Grundfläche und 2,5 m Höhe. Innen 20 °C, außen ${z(te)} °C. Berechne Transmissions- und Lüftungsverlust.`, given: ['Wärmebrückenzuschlag 0,10 W/(m²K)', 'Luftwechsel 0,5 h⁻¹', 'ρ · c Luft = 0,34 Wh/(m³K)'],
    ask: [A('Φ_T', 'W', T, 0), A('Φ_V', 'W', V, 0)], steps: [`Φ_T = [${z(a, 1)} · (${z(U, 1)} + 0,1) + ${z(F, 1)} · (${z(W, 1)} + 0,1)] · ${d} = ${z(T, 0)} W`, `Φ_V = V · n · 0,34 · Δθ = ${z(g * 2.5, 1)} · 0,5 · 0,34 · ${d} = ${z(V, 0)} W`, `Heizlast des Raums: ${z(T + V, 0)} W`] }; },
  [{ A: 17.56, U: 1.4, F: 4.34, W: 2.7, G: 17.95, te: -12 }, [1232, 244]]);

add('warmwasser', 'solar', '2.3.12', 'Energie für Warmwasser', 'waermemenge',
  () => ({ V: pick([120, 150, 160, 200, 240]), t: pick([45, 50, 55, 60]) }),
  ({ V, t }) => { const d = V * 1.16 * (t - 10) / 1000; return { q: `Ein Haushalt braucht täglich ${V} l Wasser mit ${t} °C, das kalte Wasser hat 10 °C. Wie viel Nutzenergie ist das im Jahr, und welche Leistung heizt den Tagesbedarf in einer Stunde auf?`, given: ['c = 1,16 Wh/(kgK)'],
    ask: [A('Nutzenergie', 'kWh/a', d * 365, 0), A('Leistung', 'kW', d, 1)], steps: [`Pro Tag: ${V} · 1,16 · ${t - 10} = ${z(d * 1000, 0)} Wh = ${z(d, 2)} kWh`, `Pro Jahr: ${z(d, 2)} · 365 = ${z(d * 365, 0)} kWh/a`, `Leistung: {${z(d, 2)} kWh|1 h} = ${z(d, 1)} kW`] }; },
  [{ V: 200, t: 50 }, [3387, 9.3]]);

add('durchlauf', 'solar', '2.3.01', 'Zapfleistung eines Durchlauferhitzers', 'waermemenge',
  () => ({ P: pick([5, 11, 13.5, 18, 21, 24, 27]), t: pick([38, 40, 42, 45]) }),
  ({ P, t }) => { const v = P * 1000 / (1.16 * (t - 12)) / 60; return { q: `Ein Durchlauferhitzer mit ${z(P)} kW erwärmt Wasser von 12 °C auf ${t} °C. Wie viele Liter pro Minute liefert er?`, given: ['c = 1,16 Wh/(kgK)'],
    ask: [A('Zapfleistung', 'l/min', v, 1)], steps: [`V̇ = {${z(P * 1000)}|1,16 · 1 · ${t - 12}} = ${z(v * 60, 0)} l/h`, `{${z(v * 60, 0)}|60} = ${z(v, 1)} l/min`, 'Zum Duschen braucht man etwa 8 bis 12 l/min.'] }; },
  [{ P: 5, t: 38 }, [2.76]]);

add('speicherverlust', 'solar', '2.3.03', 'Wärmeverlust eines Speichers', 'speicherverlust',
  () => ({ u: rnd(1.6, 3.4, .1), d: rnd(20, 40, 2), p: pick([28, 32, 35, 38]) }),
  ({ u, d, p }) => { const Q = u * d * 8.76; return { q: `Ein Solarspeicher hat UA = ${z(u, 1)} W/K und ist im Mittel ${d} K wärmer als der Raum. Wie viel Wärme verliert er im Jahr und was kostet das bei elektrischer Nachheizung?`, given: [`Strompreis ${p} ct/kWh`],
    ask: [A('Verlust', 'kWh/a', Q, 0), A('Kosten', '€/a', Q * p / 100, 0)], steps: [`Q = UA · Δθ · t = ${z(u, 1)} · ${d} · 8.760 h = ${z(Q, 0)} kWh/a`, `Kosten: ${z(Q, 0)} · ${z(p / 100, 2)} € = ${z(Q * p / 100, 0)} €/a`] }; },
  [{ u: 2.6, d: 24, p: 38 }, [546.6, 207.7]]);

add('solardt', 'solar', '2.4.04', 'Sonne erwärmt den Speicher', 'waermemenge',
  () => ({ V: pick([300, 400, 500]), A: pick([3, 4, 5, 6]), G: rnd(3, 6, .5), e: pick([40, 45, 50]) }),
  ({ V, A: a, G: g, e }) => { const Q = a * g * e / 100, d = Q * 1000 / (V * 1.163); return { q: `${a} m² Kollektor laden an einem Tag einen Speicher mit ${V} l. Die Einstrahlung beträgt ${z(g, 1)} kWh/m², der Anlagenwirkungsgrad ${e} %. Um wie viel Kelvin steigt die Temperatur ohne Entnahme?`, given: ['c = 1,163 Wh/(kgK)'],
    ask: [A('Δθ', 'K', d, 1)], steps: [`Q = ${a} · ${z(g, 1)} · ${z(e / 100, 2)} = ${z(Q, 2)} kWh`, `Δθ = {${z(Q * 1000, 0)}|${V} · 1,163} = ${z(d, 1)} K`] }; },
  [{ V: 500, A: 3, G: 4.5, e: 50 }, [11.6]]);

add('kollektor', 'solar', '2.4.19', 'Kollektorfläche für Heizung und Warmwasser', 'kollektor',
  () => ({ q: pick([40, 45, 55, 60]), A: pick([120, 150, 160, 180]), n: pick([3, 4, 5]), f: pick([20, 25, 30]) }),
  ({ q, A: a, n, f }) => { const w = n * 40 * 365 * 1.16 * 33 / 1000, h = a * q, s = 438, zi = 657, Q = w + h + s + zi, F = f / 100 * Q / (1150 * .2); return { q: `Haus mit ${a} m² und ${q} kWh/(m²a) Heizwärmebedarf, ${n} Personen mit je 40 l Warmwasser (12 auf 45 °C) am Tag. Eine Solaranlage soll ${f} % einsparen. Wie groß ist der Wärmebedarf ohne Solar und die nötige Kollektorfläche?`, given: ['Speicherverlust 438 kWh/a', 'Zirkulation 657 kWh/a', 'Einstrahlung G = 1.150 kWh/(m²a)', 'Nutzungsgrad 20 %', 'c = 1,16 Wh/(kgK)'],
    ask: [A('Q_CONV', 'kWh/a', Q, 0), A('Kollektorfläche', 'm²', F, 1)], steps: [`Q_TWW = ${n} · 40 · 365 · 1,16 · 33 = ${z(w, 0)} kWh/a`, `Q_RH = ${a} · ${q} = ${z(h)} kWh/a`, `Q_CONV = ${z(w, 0)} + ${z(h)} + 438 + 657 = ${z(Q, 0)} kWh/a`, `A = {f_sav · Q_CONV|G · η} = {${z(f / 100, 2)} · ${z(Q, 0)}|1.150 · 0,20} = ${z(F, 1)} m²`] }; },
  [{ q: 55, A: 150, n: 4, f: 25 }, [11581, 12.6]]);

add('luftwechsel', 'lueftung', '2.5.1.11', 'Nötiger Luftwechsel im Schlafzimmer', 'luftwechsel',
  () => ({ A: rnd(12, 26), n: pick([1, 2, 3]), h: pick([2.4, 2.5, 2.6]) }),
  ({ A: a, n, h }) => { const V = a * h, r = n * 30 / V; return { q: `In einem Schlafzimmer mit ${a} m² und ${z(h, 1)} m Höhe schlafen ${n === 1 ? 'eine Person' : n + ' Personen'}. Jede braucht 30 m³ Frischluft pro Stunde. Welcher Luftwechsel ist nötig?`, ask: [A('Luftwechsel n', 'h⁻¹', r, 2)],
    steps: [`V̇ = ${n} · 30 = ${n * 30} m³/h`, `V = ${a} · ${z(h, 1)} = ${z(V, 1)} m³`, `n = {${n * 30}|${z(V, 1)}} = ${z(r, 2)} h⁻¹`] }; },
  [{ A: 20, n: 2, h: 2.5 }, [1.2]]);

add('zuluft', 'lueftung', '2.5.2.39', 'Luftwechsel einer Wohnung', 'luftwechsel',
  () => ({ A: rnd(70, 150, 5), h: pick([2.5, 2.6, 2.8, 3]), V: rnd(80, 200, 10) }),
  ({ A: a, h, V }) => { const R = a * h; return { q: `Eine Lüftungsanlage bringt ${V} m³/h in eine Wohnung mit ${a} m² und ${z(h, 1)} m Höhe. Wie groß ist der Luftwechsel und wie lange dauert ein kompletter Austausch?`, ask: [A('Luftwechsel', 'h⁻¹', V / R, 2), A('Dauer', 'h', R / V, 1)],
    steps: [`V_Raum = ${a} · ${z(h, 1)} = ${z(R, 0)} m³`, `n = {${V}|${z(R, 0)}} = ${z(V / R, 2)} h⁻¹`, `t = {${z(R, 0)}|${V}} = ${z(R / V, 1)} h`] }; },
  [{ A: 100, h: 3, V: 150 }, [.5, 2]]);

add('enthalpie', 'lueftung', '2.5.2.05', 'Heizleistung für Außenluft', 'enthalpie',
  () => { const a = rnd(10, 25); return { m: rnd(600, 2400, 50), a, b: a + rnd(10, 20) }; },
  ({ m, a, b }) => { const P = m * (b - a) / 3600; return { q: `Ein Lüftungsgerät erwärmt ${z(m)} kg/h Außenluft. Die Enthalpie steigt laut Mollier-Diagramm von ${a} auf ${b} kJ/kg. Welche Heizleistung ist nötig?`, given: ['1 kWh = 3.600 kJ'],
    ask: [A('Heizleistung', 'kW', P, 2)], steps: ['Q̇_H = ṁ · (h_2 − h_1)', `Q̇_H = {${z(m)} · (${b} − ${a})|3.600} = ${z(P, 2)} kW`] }; },
  [{ m: 1200, a: 15, b: 30 }, [5]]);

add('rueckwaerm', 'lueftung', '2.5.2.01', 'Rückwärmzahl', 'rueckwaermzahl',
  () => { const au = pick([-10, -5, -2, 0, 5]), ab = pick([20, 21, 22]); return { au, ab, zu: +(au + (ab - au) * pick([.7, .75, .8, .85, .9])).toFixed(1) }; },
  ({ au, ab, zu }) => { const e = (zu - au) / (ab - au) * 100; return { q: `Außenluft kommt mit ${z(au)} °C ins Gerät und verlässt den Wärmetauscher mit ${z(zu, 1)} °C. Die Abluft hat ${ab} °C. Wie groß ist der Temperaturänderungsgrad?`, ask: [A('η_t', '%', e, 0)],
    steps: ['η_t = {t_ZU − t_AU|t_AB − t_AU}', `η_t = {${z(zu, 1)} − ${k(au)}|${ab} − ${k(au)}} = ${z(e, 0)} %`] }; });

add('pvertrag', 'strom', '2.8.08', 'Jahresertrag einer PV-Anlage', 'pv',
  () => ({ P: rnd(4, 15, .5), E: rnd(950, 1250, 10), f: pick([.7, .75, .8]) }),
  ({ P, E, f }) => ({ q: `Eine PV-Anlage hat ${z(P, 1)} kWp. Auf die Modulebene treffen im Jahr ${z(E)} kWh/m², der Systemleistungsfaktor beträgt ${z(f, 2)}. Wie viel Strom erzeugt sie?`, ask: [A('Stromertrag', 'kWh/a', E * P * f, 0)],
    steps: ['Q = {E_sol · P_pk · f_perf|I_ref} mit I_ref = 1 kW/m²', `Q = ${z(E)} · ${z(P, 1)} · ${z(f, 2)} = ${z(E * P * f, 0)} kWh/a`, `Je kWp: ${z(E * f, 0)} kWh. Die Faustformel sagt etwa 1.000 kWh.`] }),
  [{ P: 9.5, E: 1211.5, f: .75 }, [8632]]);

add('bhkw', 'strom', '2.9.05', 'Strom und Brennstoff eines BHKW', 'bhkw',
  () => ({ P: rnd(5, 30), s: pick([.4, .45, .5, .55]), v: pick([8, 10, 12]) }),
  ({ P, s, v }) => { const e = P * s, b = (P + e) / (1 - v / 100); return { q: `Ein BHKW liefert ${P} kW Wärme. Die Stromkennzahl ist ${z(s, 2)}, die Verluste betragen ${v} % des Brennstoffs. Berechne elektrische Leistung und Brennstoffleistung.`, ask: [A('Elektrische Leistung', 'kW', e, 2), A('Brennstoffleistung', 'kW', b, 2)],
    steps: [`P_el = σ · P_th = ${z(s, 2)} · ${P} = ${z(e, 2)} kW`, `Nutzbar: ${P} + ${z(e, 2)} = ${z(P + e, 2)} kW`, `Brennstoff: {${z(P + e, 2)}|1 − ${z(v / 100, 2)}} = ${z(b, 2)} kW`] }; },
  [{ P: 6, s: .5, v: 10 }, [3, 10]]);

add('bhkwel', 'strom', '2.9.11', 'Elektrische Leistung aus Wirkungsgraden', 'bhkw',
  () => ({ P: rnd(50, 300, 10), t: pick([58, 60, 62, 65, 70]), g: pick([86, 88, 90, 92]) }),
  ({ P, t, g }) => { const zu = P / t * 100, e = zu * (g - t) / 100; return { q: `Ein BHKW hat ${P} kW thermische Leistung, ${t} % thermischen und ${g} % Gesamtwirkungsgrad. Wie groß ist die elektrische Leistung?`, ask: [A('Elektrische Leistung', 'kW', e, 1)],
    steps: [`Q̇_zu = {${P}|${z(t / 100, 2)}} = ${z(zu, 1)} kW`, `η_el = ${z(g / 100, 2)} − ${z(t / 100, 2)} = ${z((g - t) / 100, 2)}`, `P_el = ${z(zu, 1)} · ${z((g - t) / 100, 2)} = ${z(e, 1)} kW`] }; },
  [{ P: 150, t: 70, g: 88 }, [38.6]]);

add('dauerlinie', 'strom', '2.9.10', 'Wärme aus der Jahresdauerlinie', 'bhkw',
  () => ({ P: pick([4, 5, 6, 7]), h: pick([4500, 5000, 5500, 6000, 6500]), M: pick([18, 20]) }),
  ({ P, h, M }) => ({ q: `Ein BHKW mit ${P} kW thermisch läuft nur bei voller Leistung. Wie viel Wärme liefert es laut Jahresdauerlinie im Jahr höchstens?`, fig: ['dauerlinie', { P, h, M }], ask: [{ ...A('Wärmemenge', 'kWh', P * h, 0), tol: P * 300 }],
    steps: [`Die Linie von ${P} kW schneidet die Kurve bei etwa ${z(h)} h.`, `Die Wärme ist das Rechteck darunter: Q = ${P} · ${z(h)} = ${z(P * h)} kWh`, 'Danach ist der Bedarf kleiner als die Leistung, das BHKW schaltet ab.'] }));

/* ---------- Recht, Bilanz, Wirtschaftlichkeit ---------- */
add('mindestwaerme', 'gesetz', '3.1.2.03', 'Mindestwärmeschutz einer Kellerwand', 'durchlass',
  () => ({ b: pick([24, 25, 30]), d: pick([3, 4, 5, 6, 8]) }),
  ({ b, d }) => { const R = .006 / .7 + b / 100 / 2.3 + d / 100 / .035; return { q: `Beheizter Keller: 6 mm Putz (λ = 0,7), ${b} cm Beton (λ = 2,3), ${d} cm Perimeterdämmung (λ = 0,035). DIN 4108-2 verlangt R ≥ 1,2 m²K/W. Berechne R.`, ask: [A('R', 'm²K/W', R, 2)],
    steps: ['Beim Mindestwärmeschutz zählt R ohne Übergangswiderstände.', `R = {0,006|0,7} + {${z(b / 100, 2)}|2,3} + {${z(d / 100, 2)}|0,035} = ${z(R, 2)} m²K/W`, R >= 1.2 ? 'Die Anforderung ist erfüllt.' : 'Die Anforderung ist nicht erfüllt.'] }; },
  [{ b: 30, d: 6 }, [1.853]]);

add('an', 'ausweis', '3.2.1.34', 'Gebäudenutzfläche A_N', 'an',
  () => ({ l: rnd(9, 14), b: rnd(8, 13), n: pick([1, 2, 3]), h: pick([2.6, 2.7, 2.8, 2.9, 3.1, 3.25, 3.4]) }),
  ({ l, b, n, h }) => { const V = l * b * h * n, s = h >= 2.5 && h <= 3, a = s ? .32 * V : (1 / h - .04) * V; return { q: `Ein Haus misst außen ${l} m × ${b} m und hat ${n} ${n > 1 ? 'Geschosse' : 'Geschoss'} mit ${z(h, 2)} m Höhe. Berechne V_e und A_N.`, ask: [A('V_e', 'm³', V, 1), A('A_N', 'm²', a, 1)],
    steps: [`V_e = ${l} · ${b} · ${z(h, 2)} · ${n} = ${z(V, 1)} m³`, s ? 'Geschosshöhe zwischen 2,5 und 3 m: A_N = 0,32 · V_e' : 'Geschosshöhe über 3 m: A_N = ({1|h_G} − 0,04) · V_e', s ? `A_N = 0,32 · ${z(V, 1)} = ${z(a, 1)} m²` : `A_N = ({1|${z(h, 2)}} − 0,04) · ${z(V, 1)} = ${z(a, 1)} m²`] }; },
  [{ l: 10, b: 13, n: 2, h: 3.25 }, [845, 226.2]]);

add('primaer', 'bilanz', '3.2.1.42', 'Primärenergie und CO₂', 'primaer',
  () => ({ e: pick([['Netzstrom (Wärmepumpe)', 1.5, 100], ['Erdgas', 1.1, 240], ['Netzstrom (Wärmepumpe)', 1.5, 100]]), q: rnd(20, 120) }),
  ({ e, q }) => { if (e[1] === 1.5 && q > 60) q = Math.round(q / 2); return { q: `Ein Haus hat ${q} kWh/(m²a) Endenergiebedarf, Energieträger ist ${e[0]}. Berechne Primärenergiebedarf und Treibhausgasemissionen nach GModG.`, given: [`f_P = ${z(e[1], 1)}`, `Emissionsfaktor ${e[2]} g CO₂-Äquivalent je kWh`],
    ask: [A('q_P', 'kWh/(m²a)', q * e[1], 1), A('Emissionen', 'kg/(m²a)', q * e[2] / 1000, 1)], steps: [`q_P = q_f · f_P = ${q} · ${z(e[1], 1)} = ${z(q * e[1], 1)} kWh/(m²a)`, `m_CO2 = ${q} · ${e[2]} = ${z(q * e[2])} g = ${z(q * e[2] / 1000, 1)} kg/(m²a)`, 'Falle: Gramm in Kilogramm umrechnen.'] }; },
  [{ e: ['', 1.5, 100], q: 38 }, [57, 3.8]]);

add('lueftungssenke', 'bilanz', '3.2.2.03', 'Lüftungswärmesenken an einem Tag', 'lueftung',
  () => ({ V: rnd(380, 900, 10), n: pick([.6, .7]), g: pick([2, 4, 5]), te: rnd(-4, 8) }),
  ({ V, n, g, te }) => { const f = g > 3 ? .8 : .76, Q = n * f * V * .34 * (20 - te) * 24 / 1000; return { q: `Wohnhaus mit ${g} Vollgeschossen und V_e = ${V} m³, ohne Lüftungsanlage. Der Gesamtluftwechsel beträgt ${z(n, 1)} h⁻¹, innen sind es 20 °C, außen im Mittel ${z(te)} °C. Welche Lüftungswärmesenken entstehen an einem Tag?`,
    ask: [A('Q_V', 'kWh', Q, 1)], steps: [`V = ${z(f, 2)} · V_e = ${z(f * V, 0)} m³ (${g > 3 ? 'über' : 'bis'} drei Vollgeschosse)`, 'Q_V = n · 0,34 · V · (θ_i − θ_e) · 24 · 0,001', `Q_V = ${z(n, 1)} · 0,34 · ${z(f * V, 1)} · ${20 - te} · 24 · 0,001 = ${z(Q, 1)} kWh`] }; },
  [{ V: 459, n: .6, g: 2, te: 4 }, [27.3]]);

add('wbvsluft', 'bilanz', '3.2.2.05', 'Wärmebrücken oder Luftdichtheit verbessern', 'ht',
  () => { const A = rnd(500, 1400, 50); return { A, V: Math.round(A * pick([1.2, 1.4, 1.6, 1.9]) / 10) * 10 }; },
  ({ A: a, V }) => { const w = .05 * a, l = .34 * .8 * V * .1; return { q: `Mehrfamilienhaus mit 4 Vollgeschossen, V_e = ${z(V)} m³ und ${z(a)} m² Hüllfläche. Vergleiche: ΔU_WB von 0,10 auf 0,05 senken oder den Luftwechsel von 0,7 auf 0,6 h⁻¹. Wie viel sinkt jeweils der Wärmetransferkoeffizient?`,
    ask: [A('Wärmebrücken', 'W/K', w, 1), A('Lüftung', 'W/K', l, 1)], steps: [`ΔH_T,WB = 0,05 · ${z(a)} = ${z(w, 1)} W/K`, `ΔH_V = 0,34 · 0,8 · ${z(V)} · 0,1 = ${z(l, 1)} W/K`, `Mehr bringt ${w > l ? 'der Nachweis der Wärmebrücken' : 'die Dichtheitsprüfung'}.`] }; },
  [{ A: 1050, V: 1680 }, [52.5, 45.7]]);

add('fxvergleich', 'bilanz', '3.2.2.09', 'Bauteile vergleichen', 'ht',
  () => ({ u1: pick([.6, .77, .9, 1.1]), a1: rnd(12, 25), u2: pick([.14, .2, .24, .3]), a2: rnd(35, 80, 5) }),
  ({ u1, a1, u2, a2 }) => { const x = .5 * u1 * a1, y = .8 * u2 * a2; return { q: `Innenwand zum kalten Treppenhaus: U = ${z(u1, 2)}, ${a1} m². Oberste Geschossdecke zum ungedämmten Dachraum: U = ${z(u2, 2)}, ${a2} m². Wähle die Temperaturkorrekturfaktoren und berechne H_T.`, given: ['Auswahl F_x: 0,2 / 0,5 / 0,8 / 1,0'],
    ask: [A('H_T Innenwand', 'W/K', x, 1), A('H_T Geschossdecke', 'W/K', y, 1)], steps: ['F_x = 0,5 zu unbeheizten Räumen, 0,8 zum Dachraum', `Innenwand: 0,5 · ${z(u1, 2)} · ${a1} = ${z(x, 1)} W/K`, `Geschossdecke: 0,8 · ${z(u2, 2)} · ${a2} = ${z(y, 1)} W/K`] }; },
  [{ u1: .77, a1: 15, u2: .2, a2: 40 }, [5.8, 6.4]]);

add('tww', 'bilanz', '3.2.2.14', 'Nutzenergiebedarf Trinkwarmwasser', 'tww',
  () => ({ A: rnd(70, 180, 5) }),
  ({ A: a }) => { const n = 1.1 * a, q = Math.max(8.5, 16.5 - n * .05); return { q: `Ein Einfamilienhaus hat ${a} m² Wohnfläche. Berechne den jährlichen Nutzenergiebedarf für Trinkwarmwasser nach DIN/TS 18599.`, ask: [A('A_NGF', 'm²', n, 1), A('Q_w,b', 'kWh/a', q * n, 0)],
    steps: [`A_NGF = 1,1 · ${a} = ${z(n, 1)} m²`, `q_w,b = 16,5 − ${z(n, 1)} · 0,05 = ${z(16.5 - n * .05, 2)} kWh/(m²a)${16.5 - n * .05 < 8.5 ? ', mindestens aber 8,5' : ''}`, `Q_w,b = ${z(q, 2)} · ${z(n, 1)} = ${z(q * n, 0)} kWh/a`] }; },
  [{ A: 110 }, [121, 1264.45]]);

add('einsparung', 'bilanz', '3.2.5.01', 'Einsparung durch Dämmung', 'heizperiode',
  () => ({ b: pick([['Außenwand', 1, .24], ['oberste Geschossdecke', .8, .24], ['Kellerdecke', .6, .3]]), A: rnd(70, 220, 5), U: pick([.9, 1.1, 1.2, 1.3, 1.4]), e: pick([['Gas-Brennwertkessel', 1.2, 'm³ Gas'], ['Öl-Niedertemperaturkessel', 1.3, 'l Heizöl']]) }),
  ({ b, A: a, U, e }) => { const q = u => 75 * a * u * b[1], d = (q(U) - q(b[2])) * e[1]; return { q: `Bauteil: ${b[0]}, ${a} m². Der U-Wert sinkt von ${z(U, 1)} auf ${z(b[2], 2)} W/(m²K). Beheizt wird mit einem ${e[0]}. Wie viel Endenergie spart das überschlägig pro Jahr?`, given: ['F_GT = 75 kKh/a (teilsaniert)', `Aufwandszahl e = ${z(e[1], 1)}`],
    ask: [A('Einsparung', 'kWh/a', d, 0), A('Brennstoff', e[2], d / 10, 0)], steps: ['Q_H = F_x · F_GT · A · U', `F_x = ${z(b[1], 1)}`, `Vorher: ${z(b[1], 1)} · 75 · ${a} · ${z(U, 1)} = ${z(q(U), 0)} kWh/a`, `Nachher: ${z(b[1], 1)} · 75 · ${a} · ${z(b[2], 2)} = ${z(q(b[2]), 0)} kWh/a`, `ΔQ_E = (${z(q(U), 0)} − ${z(q(b[2]), 0)}) · ${z(e[1], 1)} = ${z(d, 0)} kWh/a`, `Bei rund 10 kWh je Einheit: ${z(d / 10, 0)} ${e[2]}`] }; },
  [{ b: ['', 1, .24], A: 120, U: 1.4, e: ['', 1.2, ''] }, [12528, 1253]]);

add('heizungstausch', 'bilanz', '3.2.5.03', 'Einsparung durch Heizungstausch', 'aufwand',
  () => ({ F: rnd(110, 220, 10), h: pick([['1949–1957', 253], ['1958–1968', 146], ['1969–1978', 141], ['1979–1983', 119], ['1984–1990', 120]]), alt: pick([1.3, 1.4, 1.5, 1.6]), neu: pick([.3, .4, .53]) }),
  ({ F, h, alt, neu }) => { const Q = (h[1] + 9) * F, d = Q * (alt - neu); return { q: `Einfamilienhaus, Baujahr ${h[0]}, ${F} m² Nutzfläche. Ein alter Kessel mit e = ${z(alt, 1)} wird durch eine Wärmepumpe mit e = ${z(neu, 2)} ersetzt. Wie viel Endenergie spart das pro Jahr?`, given: [`Heizwärmebedarf laut Gebäudetypologie: ${h[1]} kWh/(m²a)`, 'Warmwasser: 9 kWh/(m²a)'],
    ask: [A('Wärmebedarf', 'kWh/a', Q, 0), A('Einsparung', 'kWh/a', d, 0)], steps: [`Q = (${h[1]} + 9) · ${F} = ${z(Q)} kWh/a`, `Vorher: ${z(Q)} · ${z(alt, 1)} = ${z(Q * alt, 0)} kWh/a`, `Nachher: ${z(Q)} · ${z(neu, 2)} = ${z(Q * neu, 0)} kWh/a`, `Einsparung: ${z(d, 0)} kWh/a`] }; },
  [{ F: 150, h: ['', 120], alt: 1.4, neu: .53 }, [19350, 16834]]);

add('amortisation', 'wirtschaft', '3.4.20', 'Statische Amortisation', 'amortisation',
  () => ({ I: rnd(8000, 30000, 200), p: pick([15, 20, 25, 30, 40]), K: rnd(2400, 6800, 200) }),
  ({ I, p, K }) => { const s = K * p / 100; return { q: `Eine neue Heizung kostet ${z(I)} € und spart ${p} % der bisherigen Heizkosten von ${z(K)} € pro Jahr. Nach wie vielen Jahren hat sie sich statisch amortisiert?`, ask: [A('Amortisationszeit', 'Jahre', I / s, 1)],
    steps: [`Einsparung: ${z(K)} · ${z(p / 100, 2)} = ${z(s)} €/a`, `t = {${z(I)}|${z(s)}} = ${z(I / s, 1)} Jahre`] }; },
  [{ I: 10400, p: 20, K: 6400 }, [8.1]]);

add('geraet', 'wirtschaft', '3.4.37', 'Lohnt sich das neue Gerät?', 'amortisation',
  () => { const a = rnd(300, 500, 10); return { a, n: rnd(110, 180, 10), H: rnd(500, 900, 50), I: rnd(450, 950, 50), p: pick([28, 32, 35, 38]) }; },
  ({ a, n, H, I, p }) => { const d = a - n, e = d * p / 100; return { q: `Ein alter Kühlschrank braucht ${a} kWh/a, ein neuer ${n} kWh/a. Die Herstellung kostet ${H} kWh Energie, der Kaufpreis ist ${I} €. Nach wie vielen Jahren lohnt sich der Tausch energetisch und wirtschaftlich?`, given: [`Strompreis ${p} ct/kWh`],
    ask: [A('Energetisch', 'Jahre', H / d, 1), A('Wirtschaftlich', 'Jahre', I / e, 1)], steps: [`Ersparnis: ${a} − ${n} = ${d} kWh/a`, `Energetisch: {${H}|${d}} = ${z(H / d, 1)} Jahre`, `Geld: ${d} · ${z(p / 100, 2)} € = ${z(e, 2)} €/a`, `Wirtschaftlich: {${I}|${z(e, 2)}} = ${z(I / e, 1)} Jahre`] }; },
  [{ a: 400, n: 150, H: 700, I: 850, p: 38 }, [2.8, 8.95]]);

add('energamort', 'wirtschaft', '3.2.5.05', 'Energetische Amortisation einer Dämmung', 'heizperiode',
  () => ({ a: pick([.9, 1.2, 1.4, 1.7]), n: pick([.18, .2, .24]), d: pick([12, 14, 15, 16, 18]), h: pick([250, 400, 500]) }),
  ({ a, n, d, h }) => { const s = 75 * (a - n) * 1.1, e = h * d / 100; return { q: `Eine Außenwand wird von U = ${z(a, 1)} auf ${z(n, 2)} W/(m²K) gedämmt, Dämmdicke ${d} cm. Die Herstellung des Dämmstoffs braucht ${h} kWh Primärenergie je m³. Wie viel Primärenergie spart 1 m² im Jahr und wann ist der Aufwand zurück?`, given: ['F_GT = 75 kKh/a', 'e_P = 1,1'],
    ask: [A('Einsparung je m²', 'kWh/a', s, 1), A('Amortisation', 'Jahre', e / s, 1)], steps: [`ΔQ_P = 75 · 1 · (${z(a, 1)} − ${z(n, 2)}) · 1,1 = ${z(s, 1)} kWh/a`, `Herstellung: ${h} · ${z(d / 100, 2)} = ${z(e, 0)} kWh`, `t = {${z(e, 0)}|${z(s, 1)}} = ${z(e / s, 1)} Jahre`, 'Dämmstoffe haben ihren Energieaufwand meist nach wenigen Monaten bis zwei Jahren zurückgeholt.'] }; },
  [{ a: 1.2, n: .2, d: 15, h: 400 }, [82.5, .73]]);

add('wdvskosten', 'wirtschaft', '3.4.36', 'Vollkosten und Mehrkosten eines WDVS', 'mehrkosten',
  () => ({ d: pick([12, 14, 16, 18, 20, 24]), A: rnd(100, 320, 10) }),
  ({ d, A: a }) => { const v = 2.81 * d + 96.88, m = 2.81 * d + 19.77; return { q: `Ein WDVS mit ${d} cm kommt auf ${a} m² Fassade, die ohnehin saniert wird. Berechne Vollkosten und energiebedingte Mehrkosten.`, given: ['Vollkosten: (2,81 · x + 96,88) €/m²', 'Mehrkosten: (2,81 · x + 19,77) €/m²', 'x = Dämmdicke in cm'],
    ask: [A('Vollkosten', '€', v * a, 0), A('Mehrkosten', '€', m * a, 0)], steps: [`Vollkosten: 2,81 · ${d} + 96,88 = ${z(v, 2)} €/m², mal ${a} m² = ${z(v * a, 0)} €`, `Mehrkosten: 2,81 · ${d} + 19,77 = ${z(m, 2)} €/m², mal ${a} m² = ${z(m * a, 0)} €`, 'In der BEG sind die Vollkosten förderfähig.'] }; },
  [{ d: 20, A: 200 }, [30616, 15194]]);

add('isfpkosten', 'isfp', '3.6.3.10', 'Kosten im Sanierungsfahrplan', 'mehrkosten',
  () => { const I = rnd(20000, 80000, 1000); return { I, s: Math.round(I * pick([.3, .4, .5]) / 500) * 500 }; },
  ({ I, s }) => ({ q: `Ein Maßnahmenpaket kostet ${z(I)} €. Davon wären ${z(s)} € ohnehin für die Instandhaltung fällig. Wie hoch setzt der iSFP die Baunebenkosten an und wie groß sind die energieeffizienzbedingten Mehrkosten?`, ask: [A('Baunebenkosten', '€', I * .15, 0), A('Mehrkosten', '€', I - s, 0)],
    steps: [`Baunebenkosten: 15 % der Investition = 0,15 · ${z(I)} = ${z(I * .15, 0)} €`, `Mehrkosten = Investition − Sowieso-Kosten = ${z(I)} − ${z(s)} = ${z(I - s)} €`] }));

window.RECHNEN = G; window.zahl = z;
})();
