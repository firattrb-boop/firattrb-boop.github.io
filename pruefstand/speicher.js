/* Lernstand: lokal, im Konto (Web) oder in der iOS-App gespeichert */
(() => {
const KEY = 'pruefstand.v1', leer = () => ({ v: 1, ep: 0, ts: 0, q: {}, tage: {}, ex: [], mark: {}, gel: {}, ziel: 0, termin: null, erin: null });
const nativ = window.webkit?.messageHandlers?.app;
const tag = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5);
const lies = s => { try { const o = typeof s === 'string' ? JSON.parse(s) : s; return o && o.v === 1 ? { ...leer(), ...o } : null; } catch { return null; } };
// Zwei Stände zusammenführen: je Frage gewinnt der mit mehr Antworten
const mische = (a, b) => {
  if (!b) return a; if (!a) return b;
  if (a.ep !== b.ep) return a.ep > b.ep ? a : b;
  const neu = a.ts >= b.ts ? a : b, q = { ...b.q }, tage = { ...b.tage };
  for (const k in a.q) if (!q[k] || a.q[k][2] >= q[k][2]) q[k] = a.q[k];
  for (const k in a.tage) if (!tage[k] || a.tage[k][0] >= tage[k][0]) tage[k] = a.tage[k];
  const ex = [...new Map([...b.ex, ...a.ex].map(e => [e.d, e])).values()].sort((x, y) => x.d - y.d).slice(-40);
  return { ...neu, q, tage, ex, gel: { ...(b.gel || {}), ...(a.gel || {}) } };
};
let S = leer(), ref = null, t = 0, laeuft = false, offen = false, hoerer = () => {};
try { S = mische(lies(window.__STAND__), lies(localStorage.getItem(KEY))) || S; } catch { S = lies(window.__STAND__) || S; }
const hoch = async () => { // immer nur ein Schreibvorgang gleichzeitig
  if (!ref || laeuft) { offen = true; return; }
  laeuft = true; offen = false;
  try { await ref.set({ json: JSON.stringify(S), ts: S.ts }); } catch {}
  laeuft = false; if (offen) hoch();
};
const sichern = () => {
  S.ts = Date.now(); const s = JSON.stringify(S);
  try { localStorage.setItem(KEY, s); } catch {}
  nativ?.postMessage({ typ: 'stand', wert: s });
  clearTimeout(t); t = setTimeout(hoch, 1500);
};
window.Stand = {
  get s() { return S; }, sichern, tag, nativ: !!nativ, bei: f => { hoerer = f; },
  sende: (typ, wert) => nativ?.postMessage({ typ, wert: wert ?? null }),
  code: () => btoa(unescape(encodeURIComponent(JSON.stringify(S)))),
  laden: c => { let o = null; try { o = lies(decodeURIComponent(escape(atob(c.trim())))); } catch {} if (!o) return false; S = mische(S, o); sichern(); return true; },
  neu: () => { const z = S.ziel, te = S.termin, er = S.erin; S = { ...leer(), ep: Date.now(), ziel: z, termin: te, erin: er }; sichern(); },
  // Sitzung (laufende Runde oder Prüfung) nur auf diesem Gerät
  runde: x => { // auf iOS zusätzlich in einer Datei, damit eine Prüfung einen Neustart übersteht
    if (x === undefined) { let r = null; try { r = JSON.parse(localStorage.getItem(KEY + '.runde') || 'null'); } catch {} return r || (window.__RUNDE__ ?? null); }
    const j = x ? JSON.stringify(x) : null; if (!x) window.__RUNDE__ = null;
    try { j ? localStorage.setItem(KEY + '.runde', j) : localStorage.removeItem(KEY + '.runde'); } catch {}
    nativ?.postMessage({ typ: 'runde', wert: j }); },
};
// Abgleich zwischen Geräten, wenn die Web-Version angemeldet läuft
(async () => {
  try {
    if (!window.claude?.use) return;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const r = db.doc(`data/users/${id}/stand`), snap = await r.get();
    if (snap.metadata?.fromCache && !snap.exists) return;
    const fern = snap.exists ? lies(snap.data().json) : null, vorher = JSON.stringify(S);
    S = mische(S, fern); ref = r;
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {}
    if (JSON.stringify(S) !== vorher) hoerer();
    if (S.ts && (!fern || JSON.stringify(S) !== JSON.stringify(fern))) hoch();
  } catch {}
})();
})();
