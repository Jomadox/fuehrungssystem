/* ===================== Führung: Karte mit Status und Zeitleiste (ehemals eigenständige Führungskarte) ===================== */
const FK = (() => {
const $ = s => FKR().querySelector(s) || document.querySelector('#fk-ov ' + s), FKR = () => document.getElementById('fk');
const uid = () => Math.random().toString(36).slice(2, 9);
const pad = n => String(n).padStart(2, '0');
const toMin = s => { const m = /^(\d{1,2}):(\d{2})/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : null; };
const fmtMin = m => pad(Math.floor(((m % 1440) + 1440) % 1440 / 60)) + ':' + pad(((m % 60) + 60) % 60);
const todayISO = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const addDays = (s, n) => { const d = new Date(s + 'T12:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const fmtDay = s => { const d = new Date(s + 'T12:00'); return WD[d.getDay()] + ' ' + pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear(); };
const SIZES = [['trp', 'Trupp'], ['gr', 'Gruppe'], ['zug', 'Zug'], ['kp', 'Kompanie'], ['bat', 'Bataillon']];
const ZCOL = ['#1D1D1D', '#2e7d32', '#f57c00', '#f2c200', '#1565c0', '#8e24aa'];
const H0 = 5, H1 = 23; // Zeitleiste 05–23 Uhr

/* ---------------- Daten: Sicht auf die Daten des Führungssystems ----------------
   Verbände = Kp, Züge, Gruppen (D.zuege), Gegner = D.lage, Aufträge = D.termine, Personal = D.personen,
   Systeme = D.systeme, Pendenzen = D.pend, Selektion = D.kader / D.hkader, Zeichnungen = D.linien (+ Text = D.lage p-text).
   Zusätzlich je Verband D.fkU[id] = { sig, color, lat, lng, follow }. */
const K = { sel: null, mode: null, task: null, exp: {}, t: null, play: null };
function save() { touch(); }
const PXC = new WeakMap();
function px(o, map, ex = {}) { let p = PXC.get(o); if (p) return p;
  p = new Proxy(o, { get(t, k) { if (k === '__t') return t; if (ex.get && k in ex.get) return ex.get[k](t); return t[map[k] || k]; },
    set(t, k, v) { if (ex.set && k in ex.set) ex.set[k](t, v); else t[map[k] || k] = v; stamp(t); return true; },
    deleteProperty(t, k) { delete t[map[k] || k]; stamp(t); return true; },
    has(t, k) { return (ex.get && k in ex.get) || (map[k] || k) in t; } });
  PXC.set(o, p); return p; }
/* Koordinaten: LV95 <-> WGS84 (Näherungsformeln swisstopo), Rahmen der Kp (D.geo), Führungsraster */
const GEO = () => D.geo || BM_GEO_DEF();
function lv2ll(E, N) { const y = (E - 2600000) / 1e6, x = (N - 1200000) / 1e6;
  return [(16.9023892 + 3.238272 * x - 0.270978 * y * y - 0.002528 * x * x - 0.0447 * y * y * x - 0.0140 * x * x * x) * 100 / 36,
    (2.6779094 + 4.728982 * y + 0.791484 * y * x + 0.1306 * y * x * x - 0.0436 * y * y * y) * 100 / 36]; }
function ll2lv(lat, lng) { const p = (lat * 3600 - 169028.66) / 1e4, l = (lng * 3600 - 26782.5) / 1e4;
  return [2600072.37 + 211455.93 * l - 10938.51 * l * p - 0.36 * l * p * p - 44.54 * l * l * l, 1200147.07 + 308807.95 * p + 3745.25 * l * l + 76.63 * p * p - 194.56 * l * l * p + 119.79 * p * p * p]; }
const fr2ll = (fx, fy) => { const g = GEO(), b = geoBox(g); return lv2ll(b.emin + fx * g.w, b.nmax - fy * g.h); };
const ll2fr = (lat, lng) => { const g = GEO(), b = geoBox(g), [E, N] = ll2lv(lat, lng); return [(E - b.emin) / g.w, (b.nmax - N) / g.h]; };
const NC = () => D.meta.rasterCols || 20, NR = () => D.meta.rasterRows || 20;
function feldIn(s) { let r = null; String(s || '').replace(/\b([A-Za-z]{2}(?=\d)|[A-Za-z]\s?)(\d{1,2})\b/g, (m, a, n, i) => { a = a.trim(); const f = parseFeld(a + n); if (f) r = { f, m, i, code: a.toUpperCase() + n }; return m; }); return r; }
function llFeld(lat, lng) { const [fx, fy] = ll2fr(lat, lng); if (!(fx >= 0 && fy >= 0) || fx * NC() >= 702 || fy * NR() >= 99) return ''; return colLetter(Math.floor(fx * NC())) + (Math.floor(fy * NR()) + 1); }
function tLL(t) { const f = feldIn(t.ort); if (t.lat != null && (!f || !t.latF || f.code === t.latF)) return [t.lat, t.lng];
  return f ? fr2ll((f.f.c + .5) / NC(), (f.f.r + .5) / NR()) : null; }
function setTaskLL(t, lat, lng) { const code = llFeld(lat, lng), f = feldIn(t.ort); t.lat = lat; t.lng = lng; t.latF = code;
  if (code) t.ort = f ? t.ort.slice(0, f.i) + code + t.ort.slice(f.i + f.m.length) : ((t.ort || '').trim() ? t.ort.trim() + ' ' : '') + code; stamp(t); }
const center = () => fr2ll(.5, .5);
const fkM = id => { D.fkU = D.fkU || {}; return (D.fkU[id] = D.fkU[id] || {}); };
/* Aufträge */
const T_MAP = { title: 'taetigkeit', day: 'datum', unit: 'element', kat: 'kategorie', btr: 'betreuung', abh: 'abhaengig', komp: 'kompetenzen' };
const taskPx = t => px(t, T_MAP, { get: { lat: o => { const p = tLL(o); return p ? p[0] : null; }, lng: o => { const p = tLL(o); return p ? p[1] : null; }, bis: o => o.bis || (toMin(o.von) != null ? fmtMin(toMin(o.von) + 60) : '') },
  set: { lat: (o, v) => { o._pl = v; }, lng: (o, v) => { const la = o._pl; delete o._pl; if (la == null || v == null) { delete o.lat; delete o.lng; delete o.latF; return; } setTaskLL(o, la, v); } } });
function addTask(t) { if (!UX[t.unit] || !canU(UX[t.unit])) return null;
  const r = NEW({ id: t.id, datum: t.day || D.meta.tag, von: t.von, bis: t.bis, element: t.unit, kategorie: t.kat || 'Ausbildung', taetigkeit: t.title || '', ort: t.ort || '', abhaengig: '' });
  if (t.lat != null) setTaskLL(r, t.lat, t.lng); D.termine.push(r); build(); return taskPx(r); }
function delTask(id) { const t = D.termine.find(x => x.id === id); if (!t || !canEdit('termine', t)) return; D.termine = D.termine.filter(x => x !== t); tombstone(id); }
/* Personal */
const persPx = p => px(p, { fkt: 'funktion', st: 'status' }, { get: { ak: o => { const r = {}; (D.ausb || []).forEach(a => { if (a.pid === o.id && (a.st === 'ok' || a.st === 'np')) r[a.thema] = a.st; }); return r; } }, set: { ak: () => {} } });
function ausbSet1(pid, nr, v) { const id = ausbId(pid, String(nr)); let r = (D.ausb = D.ausb || []).find(x => x.id === id); if (!r) { r = NEW({ id, pid, thema: String(nr), st: '' }); D.ausb.push(r); } if (r.st !== v) { r.st = v; stamp(r); } }
function addPers(gid, o) { const p = NEW(Object.assign({ id: 'p' + uid(), gruppeId: gid, funktion: '', grad: '', name: '', mittel: '', status: 'einsatzfähig', mat: 'ok', mun: 'ok', bem: '' }, o)); D.personen.push(p); return p; }
function delPers(pid) { D.personen = D.personen.filter(x => x.id !== pid); tombstone(pid); }
/* Verbände (Kp, Züge, Gruppen) */
let UL = [], UX = {}, TL = [], DL = [], PL = [];
const SYSD = {};
function mkUnit(kind, z, g, i) {
  const id = kind === 'kp' ? 'kp' : kind === 'zug' ? z.id : g.id, src = kind === 'zug' ? z : g, st = () => stamp(z), m = () => fkM(id);
  const o = { id, kind, side: 'B', parent: kind === 'kp' ? null : kind === 'zug' ? 'kp' : z.id, best: 0, ef: 0, z, g };
  const dsig = () => { const n = String(kind === 'kp' ? '' : src.name).toLowerCase(); return kind === 'kp' ? { fn: 'unit', mods: ['inf'], size: 'kp' } : kind === 'zug' ? { fn: 'unit', mods: n === 'servizio' ? ['stabf', 'log'] : ['inf'], size: 'zug' } : { fn: 'unit', mods: /log/.test(n) ? ['log'] : /kdo/.test(n) ? ['fu'] : ['inf'], size: 'gr' }; };
  const P = (k, get, set) => Object.defineProperty(o, k, { get, set: set || (() => {}), enumerable: true });
  P('name', () => kind === 'kp' ? (D.meta.verband || 'Kp') : src.name, v => { if (kind === 'kp') { D.meta.verband = v; renderHeader(); } else { src.name = v; st(); } });
  P('fhr', () => kind === 'kp' ? (D.meta.kdt || '') : src.fuehrer || '', v => { if (kind === 'kp') D.meta.kdt = v; else { src.fuehrer = v; st(); } });
  P('stv', () => kind === 'kp' ? (D.meta.kdtStv || '') : src.stv || '', v => { if (kind === 'kp') D.meta.kdtStv = v; else { src.stv = v; st(); } });
  P('color', () => m().color || (kind === 'zug' ? zCol(z) || '#555' : kind === 'kp' ? '#555' : ''), v => { m().color = v; });
  P('sig', () => { let s = m().sig || dsig(); if (kind === 'zug' && /^servizio$/i.test(src.name) && s.mods && s.mods.includes('stabf') && !s.mods.includes('log')) s = Object.assign({}, s, { mods: [...s.mods, 'log'] }); return kind === 'kp' && s.mods && s.mods.some(x => /^(kpfix|kpmob|stabf)$/.test(x)) ? Object.assign({}, s, { mods: s.mods.filter(x => !/^(kpfix|kpmob|stabf)$/.test(x)) }) : s; }, v => { m().sig = v; });
  P('size', () => normSig(o.sig).size || kind);
  P('follow', () => m().follow, v => { m().follow = v; });
  P('lat', () => m().lat ?? center()[0], v => { m().lat = v; });
  P('lng', () => m().lng ?? center()[1], v => { m().lng = v; });
  P('sys', () => { if (kind !== 'gr') return SYSD; const s = D.systeme[g.id] || (D.systeme[g.id] = { bem: '' }); return s; });
  P('pers', () => kind === 'gr' ? D.personen.filter(p => p.gruppeId === g.id).map(persPx) : []);
  P('ak', () => ({}));
  P('bem', () => kind === 'gr' ? (D.systeme[g.id] || {}).bem || '' : '', v => { if (kind === 'gr' && D.systeme[g.id]) { D.systeme[g.id].bem = v; stamp(D.systeme[g.id]); } });
  return o; }
const lagePx = l => px(l, { name: 'bezeichnung', taet: 'taetigkeit' }, { get: { side: () => 'R', parent: () => null, size: o => normSig(o.sig).size || '', best: () => 0, ef: () => 0, follow: () => false, sys: () => ({}), pers: () => [], ak: () => ({}),
    lat: o => fr2ll(...lageXY(o))[0], lng: o => fr2ll(...lageXY(o))[1] },
  set: { lat: (o, v) => { o._pl = v; }, lng: (o, v) => { const [x, y] = ll2fr(o._pl, v); delete o._pl; o.feld = o.rahmen ? o.feld : llFeld(fr2ll(x, y)[0], v); lageSet(o, x, y); }, side: () => {}, parent: () => {}, size: () => {}, follow: () => {} } });
function lageXY(l) { let xy = null; const F = l.rahmen ? (typeof zugFrame === 'function' ? zugFrame(l.rahmen) : null) : null;
  if (l.rahmen && !F) return null;
  if (l.x != null && l.y != null) xy = [l.x, l.y];
  else if (l.feld) { const f = parseFeld(l.feld, F || undefined), nc = F ? F.cols : NC(), nr = F ? F.rows : NR(); if (f) xy = [(f.c + .5) / nc, (f.r + .5) / nr]; }
  if (!xy) return null; if (!F) return xy; try { return convPt(F, kpFrame(), xy[0], xy[1]); } catch (e) { return null; } }
function lageSet(l, x, y) { if (l.rahmen) { const F = zugFrame(l.rahmen); const r = F && convPt(kpFrame(), F, x, y); if (!r) return; [x, y] = r; } l.x = x; l.y = y; }
const lageOn = l => !!lageXY(l);
const PTD = { 'p-fix': 1, 'p-posten': 1, 'p-einr': 1 }, PTD_L = [['p-fix', 'Fixpunkt'], ['p-posten', 'Posten'], ['p-einr', 'Einrichtung']];
const isTxt = l => { const f = normSig(l.sig).fn; return f === 'p-text' || !!PTD[f]; };
function build() { if (window.apWrap) return window.apWrap(build1); build1(); }
function build1() {
  UL = [mkUnit('kp')]; D.zuege.forEach((z, i) => { UL.push(mkUnit('zug', z, null, i)); z.gruppen.forEach(g => UL.push(mkUnit('gr', z, g, i))); });
  const apOk = l => !l.apab || nowAbs() >= l.apab;
  (D.lage || []).filter(l => lageOn(l) && !isTxt(l) && apOk(l)).forEach(l => UL.push(lagePx(l)));
  UX = {}; UL.forEach(u => UX[u.id] = u);
  TL = D.termine.filter(t => UX[t.element] && t.datum && toMin(t.von) != null).map(taskPx);
  PL = (D.pend || []).map(pendPx);
  DL = [...(D.linien || []).filter(l => !l.rahmen && l.pts && l.pts.length && visLin(l) && apOk(l)).map(linPx), ...(D.lage || []).filter(l => lageOn(l) && isTxt(l) && visLin(l) && apOk(l)).map(txtPx)];
}
const canU = u => !!u && (u.side === 'R' || (u.kind === 'kp' ? isAdm() : inZug(u.id)));
function addUnit(u) {
  if (u.side === 'R') { const [x, y] = ll2fr(u.lat, u.lng), partei = u.partei || 'Rot';
    D.lage.push(NEW({ id: u.id, partei, nr: nextNr(partei), feld: llFeld(u.lat, u.lng), bezeichnung: u.name || '', anzahl: '', mittel: '', taetigkeit: '', zeit: nowLocal(), quelle: myEl(), betrifft: isKp() ? 'kp' : ROLE, aktiv: true, x, y, sig: normSig(u.sig) })); build(); return; }
  const par = u.parent && UX[u.parent];
  if (par && par.kind === 'zug') { if (!inZug(par.id)) return; const g = { id: u.id, name: u.name, fuehrer: '' }; par.z.gruppen.push(g); stamp(par.z);
    GR_FUNKTIONEN.forEach(f => addPers(g.id, { funktion: f, grad: f === 'Gfhr' ? 'Wm' : '' }));
    const sys = { bem: '' }; D.meta.systemTypen.forEach(t => sys[t] = 'ok'); stamp(sys); D.systeme[g.id] = sys; }
  else { if (!isAdm()) return; D.zuege.push(NEW({ id: u.id, name: u.name, fuehrer: '', gruppen: [] })); }
  const m = fkM(u.id); m.sig = normSig(u.sig); if (u.color) m.color = u.color; if (u.lat != null && !par) { m.lat = u.lat; m.lng = u.lng; }
  build(); }
function delUnit(u) {
  if (u.side === 'R') { D.lage = D.lage.filter(x => x.id !== u.id); tombstone(u.id); return; }
  if (u.kind === 'kp' || !isAdm() && u.kind === 'zug') return;
  const gids = new Set(u.kind === 'zug' ? u.z.gruppen.map(g => g.id) : [u.id]), all = new Set([...gids, u.id]);
  D.personen.filter(p => gids.has(p.gruppeId)).forEach(p => tombstone(p.id)); D.personen = D.personen.filter(p => !gids.has(p.gruppeId));
  gids.forEach(id => { delete D.systeme[id]; tombstone(id); });
  D.termine.filter(t => all.has(t.element)).forEach(t => tombstone(t.id)); D.termine = D.termine.filter(t => !all.has(t.element));
  if (u.kind === 'zug') D.zuege = D.zuege.filter(x => x !== u.z); else { u.z.gruppen = u.z.gruppen.filter(g => g.id !== u.id); stamp(u.z); }
  tombstone(u.id); if (D.fkU) all.forEach(id => delete D.fkU[id]); }
function persShort(u) { const A = allPers(u).map(x => x.p); const n = st => A.filter(p => pSt(p) === st).length, v = n('verletzt (selbständig)') + n('verletzt (nicht selbständig)'), ab = n('abwesend'), mm = A.filter(p => p.mat === 'Mangel' || p.mun === 'Mangel').length;
  const L = [v ? v + ' verletzt' : '', ab ? ab + ' abwesend' : '', mm ? mm + ' Mangel' : ''].filter(Boolean); return `<small class="${L.length ? 'ps-bad' : ''}">${L.length ? esc(L.join(' · ')) : 'einsatzfähig'}</small>`; }
/* Pendenzen */
const pendPx = r => px(r, { txt: 'text', unit: 'element' }, { get: { termin: o => o.bis ? o.bis + 'T' + (o.von || '00:00') : '', st: o => o.erledigt ? 'erledigt' : o.inBearb ? 'in Bearbeitung' : 'offen' },
  set: { termin: (o, v) => { const [d, t] = String(v || '').split('T'); o.bis = d || ''; o.von = t && t !== '00:00' ? t : ''; try { pendTermin(o); } catch (e) {} }, st: (o, v) => { o.erledigt = v === 'erledigt'; o.inBearb = v === 'in Bearbeitung'; } } });
/* Zeichnungen */
const linPx = l => px(l, {}, { get: { pts: o => o.pts.map(([x, y]) => fr2ll(x, y)) }, set: { pts: (o, v) => { o.pts = v.map(([la, ln]) => ll2fr(la, ln)); } } });
const txtPx = l => px(l, { gr: 'tgr', col: 'tcol', name: 'bezeichnung' }, { get: { typ: o => PTD[normSig(o.sig).fn] ? 'punkt' : 'text', sig: o => normSig(o.sig), pts: o => [fr2ll(o.x, o.y)], txt: o => normSig(o.sig).txt || '' },
  set: { pts: (o, v) => { const [x, y] = ll2fr(v[0][0], v[0][1]); o.x = x; o.y = y; o.feld = llFeld(v[0][0], v[0][1]); }, txt: (o, v) => { o.sig = normSig(Object.assign(normSig(o.sig), { txt: v })); }, typ: () => {} } });
function addDraw(d) {
  if (d.typ === 'punkt') { const [la, ln] = d.pts[0], [x, y] = ll2fr(la, ln), pa = d.partei || 'Blau';
    D.lage.push(NEW({ id: d.id, partei: pa, nr: nextNr(pa), feld: llFeld(la, ln), bezeichnung: d.name || '', anzahl: '', mittel: '', taetigkeit: '', zeit: nowLocal(), quelle: myEl(), betrifft: isKp() ? 'kp' : ROLE, aktiv: true, x, y, sig: normSig(d.sig) })); }
  else if (d.typ === 'text') { const [la, ln] = d.pts[0], [x, y] = ll2fr(la, ln);
    D.lage.push(NEW({ id: d.id, partei: 'Blau', nr: nextNr('Blau'), feld: llFeld(la, ln), bezeichnung: '', anzahl: '', mittel: '', taetigkeit: '', zeit: nowLocal(), quelle: myEl(), betrifft: isKp() ? 'kp' : ROLE, aktiv: true, x, y, sig: normSig({ fn: 'p-text', txt: d.txt || 'Text' }), tgr: d.gr || 'm', tcol: d.col || '#000' })); }
  else { const o = { id: d.id, typ: d.typ, name: d.name || '', pts: d.pts.map(([la, ln]) => ll2fr(la, ln)), quelle: myEl() };
    if (FREE_TYP[d.typ]) o.col = d.col || '#1565c0';
    if (d.typ === 'grenze') Object.assign(o, { ebene: d.ebene, links: '', rechts: '' }); if (d.typ === 'pfeil') Object.assign(o, { v: 2, pm: d.pm, partei: d.partei });
    (D.linien = D.linien || []).push(NEW(o)); }
  build(); }
/* Kopieren: Gegner, Punkte, Texte (D.lage) und Linien/Räume (D.linien); eigene Verbände nur in der Gliederung */
let CPY = false, CLIP = null, LASTLL = null;
function dupItem(id, ll) {
  const o = D.lage.find(x => x.id === id), l = !o && (D.linien || []).find(x => x.id === id); if (!o && !l) return;
  const c = JSON.parse(JSON.stringify(o || l)), nid = (o && U(id) ? 'u' : 'd') + uid();
  if (o) { const [x, y] = ll ? ll2fr(ll.lat, ll.lng) : [o.x + 0.02, o.y + 0.02]; Object.assign(c, { id: nid, x, y, feld: llFeld(...fr2ll(x, y)), nr: nextNr(c.partei || 'Blau'), zeit: nowLocal(), quelle: myEl() }); D.lage.push(NEW(c)); }
  else { const n = c.pts.length, cx = c.pts.reduce((s, p) => s + p[0], 0) / n, cy = c.pts.reduce((s, p) => s + p[1], 0) / n, [tx, ty] = ll ? ll2fr(ll.lat, ll.lng) : [cx + 0.02, cy + 0.02];
    c.pts = c.pts.map(([x, y]) => [x - cx + tx, y - cy + ty]); c.id = nid; c.quelle = myEl(); (D.linien = D.linien || []).push(NEW(c)); }
  build(); if (U(nid)) { K.sel = nid; K.drw = null; } else { K.sel = null; K.drw = nid; } K.task = null; commit(); }
function delDraw(id) { D.linien = (D.linien || []).filter(x => x.id !== id); D.lage = D.lage.filter(x => x.id !== id); tombstone(id); }
/* Ansicht der Daten im Format der Karte */
const V = {
  get day() { return D.meta.tag; }, set day(v) { D.meta.tag = v; try { renderHeader(); } catch (e) {} },
  get gelb() { return D.meta.gelb; }, set gelb(v) { D.meta.gelb = v; }, get rot() { return D.meta.rot; }, set rot(v) { D.meta.rot = v; },
  get opac() { return D.meta.karteOpac ?? 50; }, set opac(v) { D.meta.karteOpac = v; },
  get sysT() { return D.meta.systemTypen; }, set sysT(v) { D.meta.systemTypen = v; }, get btr() { return D.meta.betreuer; }, set btr(v) { D.meta.betreuer = v; },
  get units() { return UL; }, get tasks() { return TL; }, get pend() { return PL; }, get draw() { return DL; },
  get ka() { const o = {}; (D.kader || []).forEach(r => { o[r.pid] = r; }); return o; }, get hk() { const o = {}; (D.hkader || []).forEach(r => { o[r.pid] = r; }); return o; },
};
const kaR = pid => { let r = kaGet(pid); if (!r) { r = NEW({ id: kaId(pid), pid }); (D.kader = D.kader || []).push(r); } return px(r, {}); };
const hkR = pid => { let r = hkGet(pid); if (!r) { r = NEW({ id: hkId(pid), pid }); (D.hkader = D.hkader || []).push(r); } return px(r, {}); };
build();

const U = id => UX[id];
const kids = id => V.units.filter(u => u.parent === id);
const colOf = u => u ? (u.color || colOf(U(u.parent)) || '#555') : '#555';
const tasksOf = id => TL.filter(t => t.unit === id);
const tAbs = (t, k) => k === 'bis' && t.bisDatum && t.bisDatum > t.day ? Date.parse(t.bisDatum + 'T00:00') / 60000 + (toMin(t.bis) || 0) : Date.parse(t.day + 'T00:00') / 60000 + toMin(t[k]) + (k === 'bis' && toMin(t.bis) <= toMin(t.von) ? 1440 : 0);
const nowAbs = () => Date.parse(V.day + 'T00:00') / 60000 + K.t;

/* ---------------- Kompetenzen ---------------- */
const KATS = () => [...new Set(STOFF().map(o => o.kat))];
function parseKomp(str) { const out = []; String(str || '').split(/[,;\s]+/).forEach(p => { const m = /^(\d+)\s*[-–]\s*(\d+)$/.exec(p); if (m) { for (let i = +m[1]; i <= +m[2] && i - +m[1] < 100; i++) out.push(String(i)); } else if (/^(K?\d+(\.\d+)*|n\w+)$/.test(p)) out.push(p); }); return [...new Set(out)]; }
const leaves = u => { const k = kids(u.id); return k.length ? k.flatMap(leaves) : [u]; };
const ancestors = u => { const a = []; let p = U(u.parent); while (p && a.length < 10) { a.push(p); p = U(p.parent); } return a; };
function kompDone(u, T) { const s = new Set(); [u, ...ancestors(u)].forEach(x => tasksOf(x.id).forEach(t => { if (t.komp && tAbs(t, 'bis') <= T) parseKomp(t.komp).forEach(n => s.add(n)); })); return s; }
function kompSt(u, nr, T, done) { const m = (u.ak || {})[nr]; if (m === 'ok' || m === 'np') return m; return (done || kompDone(u, T)).has(String(nr)) ? 'auto' : ''; }
function kompStP(u, p, nr, T, done) { const m = (p.ak || {})[nr] || (u.ak || {})[nr]; if (m === 'ok' || m === 'np') return m; return (done || kompDone(u, T)).has(String(nr)) ? 'auto' : ''; }
function kompPct(u, T, list = STOFF(), only) { let n = 0, R = 0; leaves(u).forEach(l => { const d = kompDone(l, T), P = pers(l).filter(p => ausbP(p) && (!only || p === only)); list.forEach(o => { (P.length ? P.map(p => kompStP(l, p, o.nr, T, d)) : [kompSt(l, o.nr, T, d)]).forEach(s => { if (s !== 'np') { R++; if (s) n++; } }); }); }); return R ? Math.round(100 * n / R) : 0; }
const kBar = v => `<span class="kbar"><i style="width:${v}%"></i></span>`;

/* ---------------- Status ---------------- */
function stat(u) { if (u.side === 'R') return { best: 0, ef: 0, sys: {}, amp: 'na' };
  const s = u.kind === 'gr' ? grStatus(u.id) : u.kind === 'zug' ? zugStatus(u.z) : sumStatus(D.zuege.flatMap(z => z.gruppen.map(g => grStatus(g.id))));
  const sys = {}; D.meta.systemTypen.forEach((n, i) => { const v = s.sys[i]; if (v === 'eingeschränkt' || v === 'ausgefallen') sys[n] = v; });
  return { best: s.best, ef: s.ef, sys, amp: s.amp }; }

/* ---------------- Position zur Zeit T ---------------- */
function posAt(u, T, depth = 0) {
  const ts = tasksOf(u.id).filter(t => t.lat != null).map(t => ({ t, s: tAbs(t, 'von'), e: tAbs(t, 'bis') })).sort((a, b) => a.s - b.s);
  const par = () => { const p = U(u.parent); return p && depth < 8 ? posAt(p, T, depth + 1) : { lat: u.lat, lng: u.lng, own: true }; };
  const home = () => u.parent && u.follow !== false ? Object.assign({}, par(), { own: false }) : { lat: u.lat, lng: u.lng, own: true };
  const act = ts.find(x => x.s <= T && T < x.e); if (act) return { lat: act.t.lat, lng: act.t.lng, own: true, task: act.t };
  const prev = ts.filter(x => x.e <= T).pop(), next = ts.find(x => x.s > T);
  const from = prev ? { lat: prev.t.lat, lng: prev.t.lng } : home();
  if (next) { const mv = Math.min(60, next.s - (prev ? prev.e : next.s - 60)), t0 = next.s - mv;
    if (T >= t0) { const f = (T - t0) / mv, a = prev ? from : home(); return { lat: a.lat + (next.t.lat - a.lat) * f, lng: a.lng + (next.t.lng - a.lng) * f, own: true, moving: next.t }; } }
  if (prev) return { lat: prev.t.lat, lng: prev.t.lng, own: true, after: prev.t };
  return home();
}

/* ---------------- Signaturen ---------------- */
const sigOf = u => { const g = normSig(u.sig || { fn: 'unit', mods: ['inf'], size: u.size }); return g; };
const sizeOf = u => sigOf(u).size || u.size || '';
/* Beschriftung wie im Raum: Formationsnummer links, vorgesetzte Stufe rechts (automatisch aus der Gliederung, wenn leer) */
function labOf(u) { const g = sigOf(u); if (g.fn !== 'unit' || u.side === 'R') return { bez: '', vgs: '' };
  if (u.kind === 'kp' && !u.__child) { const mm = String(u.name || '').match(/(\d+(?:-\d+)?)\s*\/\s*(\d+)\s*$/) || String(u.name || '').match(/(\d+(?:-\d+)?)\s*$/); return { bez: g.bez || (mm ? (mm[2] ? mm[2] : '') : ''), vgs: g.vgs || (mm ? (mm[2] ? mm[1] : mm[1]) : '') }; } if (u.side === 'R') return { bez: g.bez || String(u.nr || ''), vgs: g.vgs || '' };
  const p = u.parent && U(u.parent), sib = V.units.filter(x => x.side === u.side && (x.parent || null) === (u.parent || null) && sigOf(x).fn === 'unit');
  const bez = g.bez || (p || u.side === 'R' ? String(sib.indexOf(u) + 1) : ''), pl = p && p.kind !== 'kp' ? labOf(p) : null;
  return { bez, vgs: g.vgs || (pl ? [pl.bez, pl.vgs].filter(Boolean).join('/') : '') }; }
function symSVG(u, st, px = 64) {
  const P = u.side === 'R' ? (u.partei || 'Rot') : 'Blau', lb = labOf(u), g = Object.assign({}, sigOf(u), { bez: '', vgs: '' }), unit = g.fn === 'unit';
  const ltx = (x, anc, v) => v ? `<text x="${x}" y="${P === 'Blau' ? 50 : 62}" text-anchor="${anc}" font-family="Arial" font-weight="700" font-size="38" fill="#000" stroke="#fff" stroke-width="8" paint-order="stroke">${esc(v)}</text>` : '', lbl = unit ? ltx(P === 'Blau' ? -84 : -70, 'end', lb.bez) + ltx(P === 'Blau' ? 84 : 70, 'start', lb.vgs) : '';
  const amp = st && (st.amp === 'gelb' || st.amp === 'rot') ? `<circle cx="${P === 'Rot' ? 52 : 75}" cy="${P === 'Rot' ? -52 : -50}" r="17" fill="${{ gruen: '#2e7d32', gelb: '#e0a000', rot: '#d32f2f' }[st.amp]}" stroke="#fff" stroke-width="6"/>` : '';
  let bar = ''; if (st && typeof LST_ICO !== 'undefined') { const T = nowAbs(), a = tasksOf(u.id).find(t => tAbs(t, 'von') <= T && tAbs(t, 'bis') > T), tm = a && D.termine.find(x => x.id === a.id), c = tm && tm.leistung && lstCode(tm.leistung);
    if (c && LST_ICO[c]) bar = `<g transform="translate(-104,-112)"><rect width="66" height="48" rx="12" fill="#fff" stroke="#1565c0" stroke-width="4"/><svg x="7" y="6" width="52" height="36" viewBox="0 0 24 16" fill="none" stroke="#1565c0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${LST_ICO[c]}</svg><title>${esc(tm.leistung)}</title></g>`; }
  const nm = unit ? `<title>${esc(u.name || '')}</title>` : `<text x="0" y="${P === 'Rot' ? 112 : 104}" text-anchor="middle" font-family="-apple-system,Arial" font-weight="700" font-size="34" fill="#1D1D1D" stroke="#fff" stroke-width="9" paint-order="stroke">${esc(String(u.name || '').slice(0, 16))}</text>`;
  return `<svg width="${px}" height="${px * 1.1}" viewBox="-95 -100 190 220" style="overflow:visible">${sigBody(g, P).body}${bar}${amp}${lbl}${nm}</svg>`;
}
/* Signatur-Editor (Modifikatoren wie im Reiter Raum) */
const PT_LIST = SIG_POINTS.filter(x => !SIG_PT_HIDDEN[x[0]] && x[0] !== 'p-text' && !PTD[x[0]]);
function sigEditor(g, side, go) {
  g = normSig(g); const P = side === 'R' ? 'Rot' : side === 'B' ? 'Blau' : side, on = (a, b) => a === b ? ' on' : '';
  const fo = g.fn === 'unit', f = (k, ph) => `<input data-sgf="${k}" value="${esc(g[k] || '')}" placeholder="${ph}" title="${ph}">`;
  const fx = (k, ph) => K.sgX || g[k] ? f(k, ph) : '', nX = ['dtg', 'ort', 'typ', 'vv', 'bem', 'spr'].concat(side !== 'R' ? ['bez', 'vgs'] : []).filter(k => !g[k]).length;
  const L = fo ? [fx('dtg', 'Datum/Zeit'), fx('ort', 'Ort'), fx('typ', 'Typ/Kaliber'), side !== 'R' ? fx('bez', 'Fo Nr') : ''] : [], R = fo ? [fx('vv', '+ / –'), fx('bem', 'Bemerkung'), fx('spr', 'Sprache'), side !== 'R' ? fx('vgs', 'Vorg. Stufe') : ''] : [];
  const pv = sigIcon(Object.assign({}, g, { bez: '', vgs: '', dtg: '', ort: '', typ: '', vv: '', bem: '', spr: '' }), P, 130);
  let h = `<div class="sg-prev sgp${fo ? '' : ' np'}">${fo ? `<div class="sgp-l">${L.join('')}</div>` : ''}<div class="sgp-c">${pv}${fo && (nX || K.sgX) ? `<button class="sgp-more${K.sgX ? ' on' : ''}" data-sgx="1" title="${K.sgX ? 'Leere Ergänzungen ausblenden' : 'Ergänzungen (Datum, Ort, Typ, Bemerkung …)'}">${K.sgX ? '−' : '+'}</button>` : ''}</div>${fo ? `<div class="sgp-r">${R.join('')}</div>` : `<b class="sgp-n">${esc(sigName(g))}</b>`}${go ? `<button class="sgp-go ${side === 'R' ? 'rot' : 'blau'}" id="${go}" title="In der Karte setzen"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><path d="M12 7v6M9 10h6"/></svg></button>` : ''}</div>${fo ? `<div class="sgp-n">${esc(sigName(Object.assign({}, g, { bez: '', vgs: '' })))}</div>` : ''}`;
  h += `<div class="sg-k">Art</div><div class="sg-grid sg-art"><button class="sg-b${on(g.fn, 'unit')}" data-sgfn="unit">${sigIcon({ fn: 'unit', mods: [] }, P, 34)}<span>Formation</span></button>${PT_LIST.map(x => `<button class="sg-b${on(g.fn, x[0])}" data-sgfn="${x[0]}">${sigIcon({ fn: x[0] }, P, 34)}<span>${esc(x[1].split(' / ')[0])}</span></button>`).join('')}</div>`;
  const stk = `<div class="sg-k">Stärke</div><div class="sg-chips">${SIG_SIZES.map(x => `<button class="chip${on(g.size || '', x[0])}" data-sgsize="${x[0]}" title="${esc(x[0] ? x[1].replace(/ \S+$/, '') : 'keine')}">${esc(x[0] ? x[1].split(' ').pop() : '-')}</button>`).join('')}</div>`;
  if (g.fn === 'unit') {
    h += stk + `<div class="sg-k">Truppengattung</div><div class="sg-grid">${(() => { const all = SIG_UNITS.filter(x => x[0] !== 'irr'), rec = sgRecent(), keep = new Set([...g.mods, ...rec, 'inf']);
      const L = K.sgAll ? all : [...rec, ...all.map(x => x[0]).filter(k => keep.has(k) && !rec.includes(k))].map(k => all.find(x => x[0] === k)).filter(Boolean);
      return L.map(x => `<button class="sg-b${g.mods.includes(x[0]) ? ' on' : ''}" data-sgmod="${x[0]}" title="${esc(x[1])}">${sigIcon({ fn: 'unit', mods: [x[0]] }, P, 34)}<span>${esc(SIG_ABBR[x[0]] || x[1])}</span></button>`).join('') + (L.length < all.length || K.sgAll ? `<button class="sg-b sg-all" data-sgall="1" title="${K.sgAll ? 'weniger' : 'alle Truppengattungen'}"><span class="sg-dots">${K.sgAll ? '−' : '…'}</span></button>` : ''); })()}</div>`;
  } else if (PT_MODS[g.fn]) {
    h += `<div class="sg-k">Typ</div><div class="sg-grid">${PT_MODS[g.fn].map(m => `<button class="sg-b${on(g.pm || '', m[0])}" data-sgpm="${m[0]}">${sigIcon({ fn: g.fn, pm: m[0] }, P, 34)}<span>${esc(m[1])}</span></button>`).join('')}</div>`;
    if (g.fn === 'p-fix') h += `<div class="sg-k">Kappe</div><div class="sg-chips">${FIX_CAP.map(c => `<button class="chip${on(g.cap || '', c[0])}" data-sgcap="${c[0]}">${esc(c[1])}</button>`).join('')}</div>`;
  }
  if (g.fn === 'p-irr') h += stk;
  return `<div class="sg">${h}</div>`;
}
function sgRecent(m) { let r = []; try { r = JSON.parse(localStorage.getItem('fkSgRecent') || '[]'); } catch (e) {} if (m) { r = [m, ...r.filter(x => x !== m)].slice(0, 6); try { localStorage.setItem('fkSgRecent', JSON.stringify(r)); } catch (e) {} } return r; }
function sigApply(g, b) {
  g = normSig(g);
  if (b.dataset.sgfn != null) { g.fn = b.dataset.sgfn; if (g.fn !== 'unit') g.mods = []; g.pm = ''; }
  else if (b.dataset.sgx) K.sgX = !K.sgX;
  else if (b.dataset.sgall) K.sgAll = !K.sgAll;
  else if (b.dataset.sgmod) { const m = b.dataset.sgmod; sgRecent(m); g.mods = g.mods.includes(m) ? g.mods.filter(x => x !== m) : [...g.mods, m]; if (m === 'kpfix') g.mods = g.mods.filter(x => x !== 'kpmob'); if (m === 'kpmob') g.mods = g.mods.filter(x => x !== 'kpfix'); }
  else if (b.dataset.sgpm != null) g.pm = b.dataset.sgpm;
  else if (b.dataset.sgcap != null) g.cap = b.dataset.sgcap;
  else if (b.dataset.sgsize != null) g.size = b.dataset.sgsize;
  else if (b.dataset.sgst != null) g.st = b.dataset.sgst;
  else return null;
  return normSig(g);
}

/* ---------------- Karte ---------------- */
const map = L.map($('#map'), { zoomControl: false, attributionControl: false }).setView([47.3556, 8.4430], 15);
L.Marker.prototype.options.icon = L.divIcon({ className: '', html: '', iconSize: [0, 0] }); // kein Leaflet-Standardbild (fehlt in der Einzeldatei)
const tileUrl = () => 'https://wmts.geo.admin.ch/1.0.0/' + (D.meta.karteLayer || GEO().layer || 'ch.swisstopo.pixelkarte-farbe') + '/default/current/3857/{z}/{x}/{y}.jpeg';
const TILE = L.tileLayer(tileUrl(), { maxZoom: 19, maxNativeZoom: 18, opacity: (V.opac ?? 50) / 100 }).addTo(map);
const MK = {}, PINS = L.layerGroup().addTo(map); let ROUTE = null;
const roleUid = () => isKp() ? 'kp' : (UX[ROLE] ? ROLE : 'kp');
/* Alter einer Gegnermeldung: ab 2 h verblasst, ab 6 h gestrichelt */
function lgAge(u, T) { if (u.side !== 'R' || (u.partei || 'Rot') !== 'Rot') return ''; const r = (D.lage || []).find(l => l.id === u.id), z = r && Date.parse(r.zeit); if (!z) return ''; const h = ((typeof T === 'number' && T > 1e12 ? T : Date.now()) - z) / 36e5; return h >= 6 ? ' lg-old' : h >= 2 ? ' lg-age' : ''; }
function visibleOnMap(u, p) { if (u.side === 'R') return true; if (u.id === roleUid()) return false; return K.sel === u.id || u.parent === roleUid(); }
/* Verbände am gleichen Standort: Kästchen untereinander (Regl S. 5), vollständig = Signatur der vorgesetzten Stufe */
const pkey = p => p.lat.toFixed(6) + ',' + p.lng.toFixed(6);
const LVL = u => { const i = SIG_SIZES.findIndex(x => x[0] === sizeOf(u)); return i < 0 ? 0 : i; };
function grpUnits(T) { const G = {}; V.units.forEach(u => { if (u.side !== 'B' || u.parent !== roleUid()) return; const p = posAt(u, T); if (!visibleOnMap(u, p)) return; (G[pkey(p)] = G[pkey(p)] || { p, us: [] }).us.push(u); });
  return Object.values(G).filter(g => g.us.length > 1).map(g => { const all = kids(roleUid()).filter(x => x.side === 'B'); g.par = all.length === g.us.length ? U(roleUid()) : null; g.us.sort((x, y) => LVL(y) - LVL(x) || V.units.indexOf(x) - V.units.indexOf(y)); return g; }); }
function stackSVG(us) { const H = 150, h = us.length * H + 20, inner = u => symSVG(u, stat(u)).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  return `<svg width="64" height="${64 * h / 190}" viewBox="-95 -95 190 ${h}" style="overflow:visible"><rect x="-90" y="-92" width="180" height="${h - 6}" rx="6" fill="rgba(255,255,255,.55)" stroke="#000" stroke-width="4"/>${us.map((u, i) => `<g data-uid="${u.id}" transform="translate(0 ${i * H})" style="cursor:grab">${inner(u)}</g>`).join('')}</svg>`; }
let GRAB = null; map.getContainer().addEventListener('pointerdown', e => { const g = e.target.closest && e.target.closest('[data-uid]'); GRAB = g ? g.dataset.uid : null; }, true);
function magLL(ll, ex) { const T = nowAbs(), pt = map.latLngToContainerPoint(ll); let best = null, bd = 44;
  V.units.forEach(u => { if (u.side !== 'B' || ex.includes(u.id)) return; const p = posAt(u, T); if (!visibleOnMap(u, p)) return; const d = map.latLngToContainerPoint([p.lat, p.lng]).distanceTo(pt); if (d < bd) { bd = d; best = L.latLng(p.lat, p.lng); } });
  return best || ll; }
function moveUnit(uu, ll) { const pp = posAt(uu, nowAbs());
  if (pp.task) { pp.task.lat = ll.lat; pp.task.lng = ll.lng; return pp.task.id; }
  const st = Math.floor(K.t / 15) * 15, nx = tasksOf(uu.id).filter(x => x.day === V.day && toMin(x.von) > st).map(x => toMin(x.von)), en = Math.max(st + 30, Math.min(st + 60, ...nx)), t = { id: 't' + uid(), unit: uu.id, title: '', day: V.day, von: fmtMin(st), bis: fmtMin(en), lat: ll.lat, lng: ll.lng, ort: '', kat: 'Ausbildung' };
  if (!addTask(t)) return null; uu.follow = false; return t.id; }
/* nach dem Verschieben: Auftrag im Zeitplan vervollständigen */
function openTermin(uid, tid) { K.sel = null; K.task = null; K.drw = null; K.drawPal = false; K.newSide = null; K.tm = tid; ui.editTermin = tid; renderAll(); setTimeout(() => { const i = document.getElementById('cal-first'); if (i && !i.value) i.focus(); }, 60); }
/* Termin-Kachel auf der Karte (gleiches Fenster wie im Zeitplan) */
function renderTm(force) { let w = document.getElementById('fk-tm'); const t = K.tm && ui.editTermin === K.tm && D.termine.find(x => x.id === K.tm);
  if (!t) { K.tm = null; if (w) w.remove(); return; }
  if (!w) { w = document.createElement('div'); w.id = 'fk-tm'; document.body.appendChild(w); force = true; document.addEventListener('keydown', ev => { if (ev.key === 'Escape' || ev.key === 'Enter') setTimeout(() => { if (K.tm && ui.editTermin !== K.tm) renderAll(); }, 30); });
    w.addEventListener('click', ev => { if (ev.target.closest('#cal-close,[data-del]')) setTimeout(() => { K.tm = null; ui.editTermin = null; renderAll(); }, 0); });
    w.addEventListener('change', ev => { const k = ev.target.dataset.key || ev.target.id; setTimeout(() => { build(); renderMap(); if (/^(kategorie|kompetenzen|leistung|element|tm-komp-add|tm-inbearb)$/.test(k)) renderTm(true); }, 0); }); }
  const r = $('#map').getBoundingClientRect(); Object.assign(w.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  if (force || w.dataset.id !== t.id) { w.innerHTML = calPanel(t); w.dataset.id = t.id; } }
/* Führungsraster */
const GRD = L.layerGroup().addTo(map); let GRDK = ''; const GRL = document.createElement('div'); GRL.className = 'grd-l'; map.getContainer().appendChild(GRL);
function renderGrid() { const g = GEO(), b = geoBox(g), cs = g.w / NC(), sz = map.getSize(); if (!sz.x || !sz.y) return; const P = (E, N) => map.latLngToContainerPoint(lv2ll(E, N));
  const cn = [[0, 0], [sz.x, 0], [0, sz.y], [sz.x, sz.y]].map(([x, y]) => { const l = map.containerPointToLatLng([x, y]); return ll2lv(l.lat, l.lng); });
  let E0 = Math.min(...cn.map(c => c[0])), E1 = Math.max(...cn.map(c => c[0])), N0 = Math.min(...cn.map(c => c[1])), N1 = Math.max(...cn.map(c => c[1]));
  const pc = Math.abs(P(b.emin + cs, b.nmax).x - P(b.emin, b.nmax).x); let k = 1; while (pc * k < 14 && k < 4096) k *= 2; const st = cs * k;
  const ci0 = Math.floor((E0 - b.emin) / st) * k, ci1 = Math.ceil((E1 - b.emin) / st) * k, ri0 = Math.floor((b.nmax - N1) / st) * k, ri1 = Math.ceil((b.nmax - N0) / st) * k;
  const key = [ci0, ci1, ri0, ri1, k, b.emin, b.nmax, cs].join();
  if (key !== GRDK) { GRDK = key; GRD.clearLayers(); const km = v => Math.abs(v / 1000 - Math.round(v / 1000)) < 1e-6;
    const o = (edge, kml) => ({ color: '#1D1D1D', weight: 1, opacity: edge ? .5 : kml ? .4 : .22, interactive: false });
    const nA = b.nmax - (ri0 - k) * cs, nB = b.nmax - (ri1 + k) * cs, eA = b.emin + (ci0 - k) * cs, eB = b.emin + (ci1 + k) * cs;
    if ((ci1 - ci0) / k < 400) for (let c = ci0; c <= ci1; c += k) { const E = b.emin + c * cs; L.polyline([lv2ll(E, nA), lv2ll(E, (nA + nB) / 2), lv2ll(E, nB)], o(c === 0 || c === NC(), km(E))).addTo(GRD); }
    if ((ri1 - ri0) / k < 400) for (let r = ri0; r <= ri1; r += k) { const N = b.nmax - r * cs; L.polyline([lv2ll(eA, N), lv2ll((eA + eB) / 2, N), lv2ll(eB, N)], o(r === 0 || r === NR(), km(N))).addTo(GRD); } }
  let h = '';
  if (k === 1) { const nm = (N0 + N1) / 2, em = (E0 + E1) / 2;
    for (let c = ci0; c < ci1; c++) { const x = P(b.emin + (c + .5) * cs, nm).x; if (x < 8 || x > sz.x - 8) continue; h += `<b style="left:${x.toFixed(0)}px;top:4px">${grdCol(c)}</b>`; }
    for (let r = ri0; r < ri1; r++) { const y = P(em, b.nmax - (r + .5) * cs).y; if (y < 8 || y > sz.y - 8) continue; h += `<b class="r" style="left:4px;top:${y.toFixed(0)}px">${grdRow(r)}</b>`; } }
  if (GRL.innerHTML !== h) GRL.innerHTML = h; }
const grdName = i => (i >= 26 ? grdName(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + i % 26);
const grdCol = c => c >= 0 ? grdName(c) : '−' + grdName(-c - 1), grdRow = r => r >= 0 ? String(r + 1) : '−' + (-r);
map.on('move zoom resize', () => renderGrid());
function renderMap(full) {
  const T = nowAbs(), seen = new Set(), GR = grpUnits(T), inG = {};
  GR.forEach(g => { const open = g.us.some(u => u.id === K.sel) || (g.par && K.sel === g.par.id) || K.hov === 'G:' + pkey(g.p), mem = g.us.map(u => u.id); mem.forEach(id => inG[id] = 1);
    const id = 'G:' + pkey(g.p), html = g.par && !open ? symSVG(g.par, stat(g.par)) : stackSVG(g.us), key = html + (open ? 's' : ''); seen.add(id);
    let m = MK[id];
    if (!m) { m = L.marker([g.p.lat, g.p.lng], { draggable: true, zIndexOffset: 50 }).addTo(map); MK[id] = m;
      m.on('click', e => { if (K.mode) return; const g = e.originalEvent && e.originalEvent.target.closest && e.originalEvent.target.closest('[data-uid]'), id = g ? g.dataset.uid : GRAB; select(id && m.mem.includes(id) ? id : m.par ? m.par.id : m.mem[0]); });
      m.on('mouseover', () => { clearTimeout(K.hovT); if (m.whole && !K.dragG) { K.hov = id; renderMap(false); } });
      m.on('mouseout', () => { clearTimeout(K.hovT); K.hovT = setTimeout(() => { if (K.hov === id && !K.dragG) { K.hov = null; renderMap(false); } }, 350); });
      m.on('dragstart', () => { K.dragG = true; });
      m.on('dragend', ev => { K.dragG = false; K.hov = null; const one = GRAB && m.mem.includes(GRAB) && !m.whole ? GRAB : m.whole ? m.mem[m.mem.length - 1] : null, mv = one ? [one] : m.mem, ll = magLL(ev.target.getLatLng(), mv);
        let ok = true, tid = null; mv.forEach(id => { tid = moveUnit(U(id), ll); ok = !!tid && ok; }); if (!ok) { renderMap(); return; } commit(); if (one) openTermin(one, tid); }); }
    m.mem = mem; m.par = g.par; m.whole = !!(g.par && !open);
    if (m._k !== key) { const n = g.par && !open ? 1 : g.us.length; m.setIcon(L.divIcon({ html, className: 'u-ic' + (g.par && !open ? ' u-par' : ' u-stk') + (open ? ' sel' : ''), iconSize: [64, n === 1 ? 70 : 64 * (n * 150 + 20) / 190], iconAnchor: [32, 32] })); m._k = key; }
    m.setLatLng([g.p.lat, g.p.lng]); });
  V.units.forEach(u => { const p = posAt(u, T); if (inG[u.id] || !visibleOnMap(u, p)) return; seen.add(u.id);
    const st = u.side === 'B' ? stat(u) : null, ag = lgAge(u, T), key = symSVG(u, st) + (K.sel === u.id ? 's' : '') + (u.aktiv === false ? 'i' : '') + ag;
    let m = MK[u.id];
    if (!m) { m = L.marker([p.lat, p.lng], { draggable: true, zIndexOffset: ['kp', 'bat'].includes(sizeOf(u)) ? 0 : 100 }).addTo(map); m.uid = u.id; MK[u.id] = m;
      m.on('click', () => { if (K.mode) return; select(u.id); });
      m.on('dragend', ev => { let ll = ev.target.getLatLng(); const uu = U(m.uid);
        if (uu.side === 'R') { if (CPY) { dupItem(uu.id, ll); return; } uu.lat = ll.lat; uu.lng = ll.lng; commit(); return; }
        ll = magLL(ll, [uu.id]); const tid = moveUnit(uu, ll);
        if (!tid) { renderMap(); return; } commit(); openTermin(uu.id, tid); }); }
    if (m._k !== key) { m.setIcon(L.divIcon({ html: symSVG(u, st), className: 'u-ic' + (K.sel === u.id ? ' sel' : '') + (u.side === 'R' && u.aktiv === false ? ' inakt' : '') + ag, iconSize: [64, 70], iconAnchor: [32, 32] })); m._k = key; }
    m.setLatLng([p.lat, p.lng]); });
  Object.keys(MK).forEach(id => { if (!seen.has(id)) { map.removeLayer(MK[id]); delete MK[id]; } });
  if (full !== false) renderPins();
  renderGrid();
}
function renderPins() {
  PINS.clearLayers(); if (ROUTE) { map.removeLayer(ROUTE); ROUTE = null; }
  const u = K.sel && U(K.sel); if (!u || u.side !== 'B') return;
  const ts = tasksOf(u.id).filter(t => t.lat != null && t.day === V.day).sort((a, b) => toMin(a.von) - toMin(b.von)), T = nowAbs();
  if (!ts.length) return;
  const p0 = posAt(u, tAbs(ts[0], 'von') - 61);
  ROUTE = L.polyline([[p0.lat, p0.lng], ...ts.map(t => [t.lat, t.lng])], { color: '#1D1D1D', weight: 3, dashArray: '6 6', opacity: .7 }).addTo(map);
  ts.forEach((t, i) => { const act = tAbs(t, 'von') <= T && T < tAbs(t, 'bis');
    const m = L.marker([t.lat, t.lng], { draggable: true, icon: L.divIcon({ className: 't-pin' + (act ? ' act' : ''), html: `<div><b>${i + 1}</b>${esc(t.von)} ${esc(t.title || '')}</div>`, iconSize: [0, 0] }) }).addTo(PINS);
    m.on('dragend', ev => { const ll = ev.target.getLatLng(); t.lat = ll.lat; t.lng = ll.lng; commit(); });
    m.on('click', () => { K.full = { sel: K.sel, mt: 'st' }; document.body.classList.add('fk-full'); link('zeit:' + t.id); }); });
}
map.on('click', ev => {
  if (K.mode === 'draw') { drawClick(ev.latlng); return; }
  if (!K.mode && (K.drw || K.drawPal)) { K.drw = null; K.drawPal = false; renderAll(); return; }
  if (K.mode === 'B' || K.mode === 'R') { const side = K.mode, par = side === 'B' && K.sel && U(K.sel) && U(K.sel).side === 'B' ? null : null;
    const n = (side === 'B' ? (D.lage || []).filter(l => l.partei === 'Blau' && !isTxt(l)).length : V.units.filter(x => x.side === side).length) + 1;
    const g = normSig(K.tpl || { fn: 'unit', mods: ['inf'], size: 'zug' }); const u = { id: 'u' + uid(), name: '', sig: g, side, size: g.size, parent: par, lat: ev.latlng.lat, lng: ev.latlng.lng, best: side === 'B' ? 10 : 0, ef: side === 'B' ? 10 : 0, sys: {}, bem: '', color: side === 'B' ? ZCOL[(n - 1) % ZCOL.length] : '' };
    if (side === 'B') { u.side = 'R'; u.partei = 'Blau'; } addUnit(u);
    K.newSide = null; K.tplName = ''; setMode(null); select(u.id); commit(); return; }
  if (K.mode === 'ort') { const t = V.tasks.find(x => x.id === K.task); if (t) { t.lat = ev.latlng.lat; t.lng = ev.latlng.lng; } setMode(null); commit(); ortBack(); return; }
  if (!K.mode && K.tm) { K.tm = null; ui.editTermin = null; renderAll(); return; }
  if (!K.mode && K.sel) { K.sel = null; K.task = null; renderAll(); }
});
function setMode(m) { K.mode = m; const h = $('#hint'); if (m === 'draw') map.doubleClickZoom.disable(); else map.doubleClickZoom.enable();
  const txt = { B: 'Eigenen Verband: in die Karte tippen', R: 'Gegner: in die Karte tippen', ort: 'Ort des Auftrags: in die Karte tippen' }[m];
  h.innerHTML = m ? `<div class="hint">${txt}<button id="mode-x">Abbrechen</button></div>` : '';
  if (m === 'draw') { drawHint(); $('#add-d').classList.add('on'); } else $('#add-d').classList.remove('on');
  $('#add-b').classList.toggle('on', m === 'B'); $('#add-r').classList.toggle('on', m === 'R'); map.getContainer().style.cursor = m ? 'crosshair' : ''; map.getContainer().classList.toggle('placing', !!m); }
$('#hint').addEventListener('click', ev => { if (ev.target.id === 'mode-x') { const o = K.mode === 'ort'; K.dr = null; setMode(null); renderSheet(); renderDraw(); if (o) ortBack(); } });
function ortBack() { const o = K.ortBack; K.ortBack = null; if (!o) return; if (o.full) { K.full = { sel: null, mt: 'st' }; document.body.classList.add('fk-full'); link('zeit:' + o.id); } else openTermin(null, o.id); }
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-ortpick]'); if (!b) return; ev.preventDefault(); ev.stopPropagation(); const id = b.dataset.ortpick, t = D.termine.find(x => x.id === id); if (!t) return;
  const full = document.body.classList.contains('fk-full'); if (full) FX.click(); K.tm = null; ui.editTermin = null; const w = document.getElementById('fk-tm'); if (w) w.hidden = true;
  if (t.datum) V.day = t.datum; K.sel = null; K.task = id; K.ortBack = { id, full }; renderAll(); const ll = tLL(V.tasks.find(x => x.id === id) || t); if (ll) map.panTo(ll); setMode('ort'); }, true);
$('#add-b').onclick = () => newPal('B');
$('#add-r').onclick = () => newPal('R');
function newPal(side) { setMode(null); K.drw = null; K.drawPal = false; K.sel = null; K.newSide = side; K.tpl = K.tpl && K.tplSide === side ? K.tpl : normSig({ fn: 'unit', mods: ['inf'], size: 'zug' }); K.tplSide = side; renderAll(); }

/* ---------------- Zeichnungen: Linien, Räume, Pfeile, Text (ohne Zeitbezug) ---------------- */
const DTYP = [...LINIEN_TYP, ['punkt', 'Punkt'], ['text', 'Textfeld']], dName = t => (DTYP.find(x => x[0] === t) || ['', t])[1];
map.createPane('drw'); map.getPane('drw').style.zIndex = 450;
const DRW = L.DomUtil.create('div', '', map.getPane('drw')); DRW.id = 'drw';
const TXT = L.layerGroup().addTo(map);
const D_SW = 1.2, D_CELL = 40;
function drwPx(pts) { const z = map.getSize(); return pts.map(q => { const p = map.latLngToContainerPoint(q); return [p.x / z.x, p.y / z.y]; }); }
function renderDraw() {
  const z = map.getSize(), o = map.containerPointToLayerPoint([0, 0]); let s = '';
  (V.draw || []).filter(d => d.typ !== 'text' && d.typ !== 'punkt' && d.pts.length).forEach(d => { s += `<g data-dr="${d.id}">${linieSVG(Object.assign({}, d, { pts: drwPx(d.pts) }), z.x, z.y, D_CELL, D_SW, K.drw === d.id, false)}</g>`; });
  const dr = K.mode === 'draw' && K.dr;
  if (dr && dr.typ !== 'text' && dr.typ !== 'punkt' && dr.pts.length) { let P = drwPx(dr.pts); if (dr.cur) { const c = drwPx([dr.cur])[0]; P = dr.typ === 'pfeil' ? pfeilLivePts(P, c, z.x, z.y) : [...P, c]; }
    s += linieSVG({ typ: dr.typ, col: dr.col, ebene: dr.ebene, name: dr.name, pm: dr.pm, partei: dr.partei, v: 2, nReal: dr.pts.length, pts: P, links: '', rechts: '' }, z.x, z.y, D_CELL, D_SW, false, true); }
  DRW.classList.toggle('off', !!K.mode);
  DRW.innerHTML = `<svg width="${z.x}" height="${z.y}" style="position:absolute;left:${o.x}px;top:${o.y}px;overflow:visible">${s}</svg>`;
  drawHandles();
  TXT.clearLayers();
  (V.draw || []).filter(d => d.typ === 'punkt' && d.pts.length).forEach(d => {
    const m = L.marker(d.pts[0], { draggable: true, icon: L.divIcon({ className: 'd-pt' + (K.drw === d.id ? ' sel' : ''), html: sigIcon(d.sig, d.partei || 'Blau', 40) + (d.name ? `<b>${esc(d.name)}</b>` : ''), iconSize: [40, 40], iconAnchor: [20, 20] }) }).addTo(TXT);
    m.on('click', () => { if (K.mode) return; openDraw(d.id); });
    m.on('dragend', ev => { const ll = ev.target.getLatLng(); if (CPY) { dupItem(d.id, ll); return; } d.pts = [[ll.lat, ll.lng]]; commit(); }); });
  (V.draw || []).filter(d => d.typ === 'text' && d.pts.length).forEach(d => {
    const m = L.marker(d.pts[0], { draggable: true, icon: L.divIcon({ className: 'd-txt' + (K.drw === d.id ? ' sel' : ''), html: `<div class="f${d.gr || 'm'}" style="color:${d.col || '#000'}">${esc(d.txt || 'Text')}</div>`, iconSize: [0, 0] }) }).addTo(TXT);
    m.on('click', () => { if (K.mode) return; openDraw(d.id); });
    m.on('dragend', ev => { const ll = ev.target.getLatLng(); if (CPY) { dupItem(d.id, ll); return; } d.pts = [[ll.lat, ll.lng]]; commit(); }); });
}
const EDH = L.layerGroup().addTo(map);
function drawSel() { const d = (V.draw || []).find(x => x.id === K.drw); return d && d.typ !== 'text' && d.typ !== 'punkt' && d.pts.length ? d : null; }
function redrawSel(d) { const g = DRW.querySelector(`[data-dr="${d.id}"]`), z = map.getSize(); if (g) g.innerHTML = linieSVG(Object.assign({}, d, { pts: drwPx(d.pts) }), z.x, z.y, D_CELL, D_SW, true, false); }
function edIcon(c) { const k = matchMedia('(pointer:coarse)').matches ? 1.4 : 1, s = Math.round((c === 'mv' ? 26 : c === 'mid' ? 12 : 16) * k); return L.divIcon({ className: 'd-ed ' + c, iconSize: [s, s] }); }
function snapLL(ll, exId, own) { const q = map.latLngToContainerPoint(ll), N = [], S = [];
  (V.draw || []).filter(d => d.id !== exId && d.typ !== 'text' && d.typ !== 'punkt' && d.typ !== 'pfeil' && d.pts && d.pts.length).forEach(d => { const P = d.pts.map(p => map.latLngToContainerPoint(p)); P.forEach(p => N.push(p));
    const n = P.length, segs = LIN_AREA[d.typ] ? n : n - 1; for (let i = 0; i < segs; i++) S.push([P[i], P[(i + 1) % n]]); });
  (own || []).forEach(p => N.push(map.latLngToContainerPoint(p)));
  let best = null, bd = 18; N.forEach(p => { const dd = p.distanceTo(q); if (dd < bd) { bd = dd; best = p; } });
  if (!best) { bd = 12; S.forEach(([a, b]) => { const dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy; if (!L2) return; const t = Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.y - a.y) * dy) / L2)), p = L.point(a.x + t * dx, a.y + t * dy), dd = p.distanceTo(q); if (dd < bd) { bd = dd; best = p; } }); }
  return best ? map.containerPointToLatLng(best) : ll; }
function drawHandles() { EDH.clearLayers(); const d = K.mode ? null : drawSel(); if (!d) return;
  const area = d.typ !== 'pfeil' && LIN_AREA[d.typ], P = d.pts.map(p => p.slice()), done = () => { d.pts = P.map(p => p.slice()); commit(); };
  const live = () => { d.pts = P.map(p => p.slice()); redrawSel(d); };
  const nodes = P.map((p, i) => { const m = L.marker(p, { draggable: true, icon: edIcon('node'), zIndexOffset: 1000 }).addTo(EDH);
    m.on('drag', ev => { const ll = snapLL(ev.target.getLatLng(), d.id, P.filter((_, k) => k !== i)); P[i] = [ll.lat, ll.lng]; live(); });
    m.on('dragend', () => m.setLatLng(P[i]));
    m.on('dragend', done);
    const del = () => { if (P.length <= linMin(d.typ)) return; P.splice(i, 1); done(); }; let t0 = 0;
    m.on('click', ev => { L.DomEvent.stop(ev); const t = Date.now(); if (t - t0 < 400) del(); t0 = t; });
    m.on('contextmenu', ev => { L.DomEvent.stop(ev); del(); });
    return m; });
  if (d.typ !== 'pfeil') { const n = P.length, segs = area ? n : n - 1;
    for (let i = 0; i < segs; i++) { const a = P[i], b = P[(i + 1) % n]; let ins = false;
      const m = L.marker([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], { draggable: true, icon: edIcon('mid') }).addTo(EDH);
      m.on('drag', ev => { const ll = snapLL(ev.target.getLatLng(), d.id, P); if (!ins) { P.splice(i + 1, 0, [ll.lat, ll.lng]); ins = true; } else P[i + 1] = [ll.lat, ll.lng]; live(); });
      m.on('dragend', done); } }
  const c = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]);
  const mv = L.marker(c, { draggable: true, icon: edIcon('mv'), zIndexOffset: 900, title: 'Verschieben' }).addTo(EDH); let c0 = null, P0 = null;
  mv.on('dragstart', () => { c0 = mv.getLatLng(); P0 = P.map(p => p.slice()); EDH.eachLayer(l => { if (l !== mv) l.setOpacity(0); }); });
  mv.on('drag', ev => { const ll = ev.target.getLatLng(), dy = ll.lat - c0.lat, dx = ll.lng - c0.lng; P0.forEach((p, i) => { P[i] = [p[0] + dy, p[1] + dx]; }); live(); });
  mv.on('dragend', done); }
map.on('zoomstart', () => { DRW.style.display = 'none'; });
map.on('zoomend moveend resize viewreset', () => { DRW.style.display = ''; renderDraw(); });
let drRaf = 0;
map.on('mousemove', ev => { if (K.mode !== 'draw' || !K.dr || !K.dr.pts.length) return; const s = snapLL(ev.latlng, null, K.dr.typ === 'pfeil' ? [] : K.dr.pts); K.dr.cur = [s.lat, s.lng]; if (!drRaf) drRaf = requestAnimationFrame(() => { drRaf = 0; renderDraw(); }); });
map.on('dblclick', ev => { if (K.mode === 'draw') drawFinish(); else placeNew(ev); });
map.on('contextmenu', ev => { if (K.mode === 'draw' && K.dr && K.dr.typ !== 'text' && K.dr.typ !== 'punkt') { if (ev.originalEvent) ev.originalEvent.preventDefault(); drawClick(ev.latlng); if (K.dr) drawFinish(); return; } if (K.newSide && !K.sel && !K.mode) { if (ev.originalEvent) ev.originalEvent.preventDefault(); placeNew(ev); } });
function placeNew(ev) { if (!K.newSide || K.sel || K.mode) return; K.tplName = ($('#np-name') || {}).value || ''; setMode(K.newSide); map.fire('click', { latlng: ev.latlng, originalEvent: ev.originalEvent }); }
DRW.addEventListener('click', ev => { const g = ev.target.closest('[data-dr]'); if (!g || K.mode) return; L.DomEvent.stop(ev); openDraw(g.dataset.dr); });
L.DomEvent.disableClickPropagation(DRW);
function openDraw(id) { K.sel = null; K.newSide = null; K.drawPal = false; K.task = null; K.drw = id; renderAll(); }
function drawPal() { setMode(null); K.sel = null; K.newSide = null; K.drw = null; K.drawPal = true; K.dtpl = K.dtpl || { typ: 'phase', ebene: 'zug', pm: 'haupt', partei: 'Blau', name: '' }; renderAll(); }
function drawClick(ll) { const dr = K.dr; if (dr.typ !== 'pfeil' && dr.typ !== 'text' && dr.typ !== 'punkt') ll = snapLL(ll, null, LIN_AREA[dr.typ] ? [] : dr.pts.slice(0, 1)); const p = [ll.lat, ll.lng];
  if (dr.typ === 'punkt') { const d = { id: 'd' + uid(), typ: 'punkt', pts: [p], sig: dr.sig, partei: dr.partei || 'Blau', name: dr.name || '' }; addDraw(d); setMode(null); K.dr = null; K.drw = d.id; commit(); return; }
  if (dr.typ === 'text') { const d = { id: 'd' + uid(), typ: 'text', pts: [p], txt: dr.name || 'Text', gr: 'm', col: '#000' }; addDraw(d); setMode(null); K.dr = null; K.drw = d.id; commit(); setTimeout(() => { const i = $('#dr-txt'); if (i) { i.focus(); i.select(); } }, 50); return; }
  if (dr.typ !== 'pfeil' && LIN_AREA[dr.typ] && dr.pts.length >= 3) { const a = map.latLngToContainerPoint(dr.pts[0]), b = map.latLngToContainerPoint(ll); if (a.distanceTo(b) < 18) { drawFinish(); return; } }
  dr.pts.push(p); drawHint(); renderDraw(); }
function drawFinish() { const dr = K.dr; if (!dr) return;
  if (dr.pts.length < linMin(dr.typ)) return;
  const d = { id: 'd' + uid(), typ: dr.typ, v: 2, ebene: dr.ebene, pm: dr.pm, partei: dr.partei, col: dr.col, name: dr.name || '', links: '', rechts: '', pts: dr.pts };
  addDraw(d); K.dr = null; K.sel = null; setMode(null); K.drw = d.id; commit(); }
function drawHint() { const dr = K.dr; if (!dr) return; const ok = dr.pts.length >= linMin(dr.typ);
  $('#hint').innerHTML = `<div class="hint">${esc(dName(dr.typ))}: ${dr.typ === 'text' || dr.typ === 'punkt' ? 'in die Karte tippen' : dr.typ === 'pfeil' ? 'Spitze, Hals, Breite, Verlauf; Ende mit Rechtsklick' : 'Punkte setzen; letzter mit Rechtsklick'}${dr.pts.length ? '<button id="mode-undo" title="Letzten Punkt entfernen">↶</button>' : ''}${dr.typ !== 'text' && dr.typ !== 'punkt' ? `<button id="mode-ok"${ok ? '' : ' disabled'}>Fertig</button>` : ''}<button id="mode-x">Abbrechen</button></div>`; }
function drawSheet() { const d = (V.draw || []).find(x => x.id === K.drw); if (!d) { K.drw = null; return ''; }
  let h = `<div class="sh-h">${d.typ === 'text' ? `<b style="flex:1">Textfeld</b>` : `<input data-d="name" value="${esc(d.name || '')}" placeholder="${esc(dName(d.typ))}">`}<button class="sh-x" id="dr-x">✕</button></div><div class="sh-b"><small style="color:var(--muted)">${esc(dName(d.typ))}</small>`;
  if (d.typ === 'punkt') h += ptEd(d.sig, d.partei || 'Blau');
  if (d.typ === 'text') h += `<textarea id="dr-txt" data-d="txt" rows="3">${esc(d.txt || '')}</textarea><div class="row"><label>Grösse<select data-d="gr">${[['s', 'klein'], ['m', 'mittel'], ['l', 'gross']].map(([k, l]) => `<option value="${k}"${(d.gr || 'm') === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label><label>Farbe<select data-d="col">${[['#000', 'schwarz'], ['#1565c0', 'blau'], ['#c62828', 'rot'], ['#2e7d32', 'grün']].map(([k, l]) => `<option value="${k}"${(d.col || '#000') === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label></div>`;
  if (FREE_TYP[d.typ]) h += `<div class="sg-chips dp-col">${FREE_COL.map(([k, l]) => `<button class="chip dcol${(d.col || '#1565c0') === k ? ' on' : ''}" data-dcol="${k}" title="${l}" style="--c:${k}"></button>`).join('')}</div>`;
  if (d.typ === 'grenze') h += `<div class="row"><label>Links / oben<input data-d="links" value="${esc(d.links || '')}" placeholder="z.B. Ambos"></label><label>Rechts / unten<input data-d="rechts" value="${esc(d.rechts || '')}" placeholder="z.B. Bivio"></label></div><div class="row"><label>Stufe<select data-d="ebene">${GRENZ_EBENEN.map(([k, l]) => `<option value="${k}"${d.ebene === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label></div>`;
  if (d.typ === 'pfeil') h += `<div class="row"><label>Art<select data-d="pm">${PFEIL_PM.map(([k, l]) => `<option value="${k}"${(d.pm || 'haupt') === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label><label>Partei<select data-d="partei">${[['Blau', 'Freund'], ['Rot', 'Gegner']].map(([k, l]) => `<option value="${k}"${(d.partei || 'Blau') === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label></div>`;
  return h + `<div class="row" style="justify-content:flex-end"><button class="small danger" id="dr-del">Löschen</button></div></div>`; }
function ptEd(g, pa, noArt) { g = normSig(g); const on = (a, b) => a === b ? ' on' : '';
  let h = noArt ? '<div class="sg">' : `<div class="sg"><div class="sg-grid">${PTD_L.map(([k, l]) => `<button class="sg-b${on(g.fn, k)}" data-sgfn="${k}">${sigIcon({ fn: k }, pa, 34)}<span>${l}</span></button>`).join('')}</div>`;
  if (PT_MODS[g.fn]) h += `<div class="sg-k">Typ</div><div class="sg-grid">${PT_MODS[g.fn].map(m => `<button class="sg-b${on(g.pm || '', m[0])}" data-sgpm="${m[0]}">${sigIcon({ fn: g.fn, pm: m[0] }, pa, 34)}<span>${esc(m[1])}</span></button>`).join('')}</div>`;
  if (g.fn === 'p-fix') h += `<div class="sg-k">Kappe</div><div class="sg-chips">${FIX_CAP.map(c => `<button class="chip${on(g.cap || '', c[0])}" data-sgcap="${c[0]}">${esc(c[1])}</button>`).join('')}</div>`;
  return h + `<div class="sg-k">Partei</div><div class="sg-chips">${[['Blau', 'eigene'], ['Rot', 'Gegner']].map(([k, l]) => `<button class="chip${on(pa, k)}" data-ptpa="${k}">${l}</button>`).join('')}</div></div>`; }
const DP_SEC = [['Linien', ['grenze', 'phase', 'al', 'fkl', 'sperre', 'bek', 'fu', 'flot', 'flet']], ['Räume', ['az', 'zz', 'stp', 'sichern', 'bewachen', 'feuerg', 'feuers']]];
const dpShort = l => l.replace(/ \(.*\)$/, '').replace('Vordere Linie eigene Truppen', 'FLOT').replace('Vordere Linie gegnerische Truppen', 'FLET').replace('Feuerkoordinationslinie', 'FKL').replace('Feuerunterstützung', 'Feuerunterst.').replace('Abschnittsgrenze', 'Abschnitts\u00adgrenze');
function dpPrev(typ, pm, pa) { const W = 120, H = 70, area = LIN_AREA[typ];
  const pts = typ === 'pfeil' ? [[.9, .5], [.7, .5], [.7, .25], [.1, .5]] : area ? [[.14, .3], [.62, .12], [.88, .55], [.5, .88], [.18, .72]] : [[.06, .62], [.36, .38], [.66, .6], [.94, .36]];
  const l = { typ, pts, ebene: 'zug', name: '', v: 2, pm: pm || 'haupt', partei: pa || 'Blau', links: '', rechts: '' };
  return `<svg viewBox="0 0 ${W} ${H}" width="60" height="35" style="overflow:visible">${linieSVG(l, W, H, 14, .8, false, false)}</svg>`; }
const FIC = {"fpoly": "<svg viewBox=\"0 0 24 24\" width=\"34\" height=\"34\"><path d=\"M4 8l9-4 7 7-4 9-10-3z\" fill=\"#1565c0\" fill-opacity=\".15\" stroke=\"#1565c0\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/></svg>", "flin": "<svg viewBox=\"0 0 24 24\" width=\"34\" height=\"34\"><path d=\"M3 17L10 9l5 5 6-8\" fill=\"none\" stroke=\"#1565c0\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>", "fpf": "<svg viewBox=\"0 0 24 24\" width=\"34\" height=\"34\"><path d=\"M3 18L17 7\" fill=\"none\" stroke=\"#1565c0\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M21 4l-7.5 1.6 4 4.6z\" fill=\"#1565c0\"/></svg>"};
function drawPalSheet() { const t = K.dtpl; if (t.typ === 'punkt' && !t.sig) t.sig = normSig({ fn: 'p-fix' });
  const on = (k, sub) => t.typ === k && (sub == null || (k === 'pfeil' ? t.pm === sub : k === 'punkt' ? normSig(t.sig).fn === sub : true)) ? ' on' : '';
  const it = (key, img, lbl, k, sub) => `<button class="sg-b dp-b${on(k, sub)}" data-dpi="${key}" title="${esc(lbl)}">${img}<span>${esc(lbl)}</span></button>`;
  const IT = {}, reg = (key, img, lbl, k, sub) => { IT[key] = [key, img, lbl, k, sub]; return it(key, img, lbl, k, sub); };
  const sec = (n, items) => `<div class="sg-grid dp-grid">${items}</div>`;
  let h = `<button class="sh-x fl-x" id="dp-x">✕</button><button class="sh-x fl-go" id="dp-go" title="In der Karte zeichnen"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button><div class="sh-b fl-b dp-sb"><div class="sg">`;
  h += '\u0000'; let b = '';
  const fk = FREE_TYP[t.typ] ? t.typ : (K.dpFree || 'fpoly');
  b += sec('Text', reg('text', '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 6V4h14v2M12 4v16M9 20h6"/></svg>', 'Textfeld', 'text') + `<button class="sg-b dp-b${FREE_TYP[t.typ] ? ' on' : ''}" data-dpi="${fk}" title="frei zeichnen">${FIC[fk]}<span>frei</span></button>`) + (FREE_TYP[t.typ] ? `<div class="sg-chips dp-col">${Object.entries(FREE_TYP).map(([k, l]) => `<button class="chip dfree${t.typ === k ? ' on' : ''}" data-dpi="${k}" title="${esc(l)}">${FIC[k].replace(/width="34" height="34"/, 'width="22" height="22"')}</button>`).join('')}<span class="dp-sep"></span>${FREE_COL.map(([k, l]) => `<button class="chip dcol${(t.col || '#1565c0') === k ? ' on' : ''}" data-dcol="${k}" title="${l}" style="--c:${k}"></button>`).join('')}</div>` : '');
  Object.entries(FREE_TYP).forEach(([k, l]) => { IT[k] = [k, FIC[k], l, k]; });
  DP_SEC.forEach(([n, L]) => { b += sec(n, L.map(k => reg(k, dpPrev(k), dpShort(dName(k)), k)).join('')); }); h += b;
  { const pa = t.partei || 'Blau'; h += `<div class="sg-k dp-kh"><span class="sg-chips dp-pa">${[['Blau', 'Freund'], ['Rot', 'Gegner']].map(([k, l]) => `<button class="chip${pa === k ? ' on' : ''} pa-${k}" data-ptpa="${k}" title="${l}"><i></i></button>`).join('')}</span></div>`; }
  h += sec('', PFEIL_PM.map(([k, l]) => reg('pfeil|' + k, dpPrev('pfeil', k, t.partei), l.replace('Abgebrochener Angriff', 'Abgebrochen').replace('Abgebrochen und in Stellung', 'In Stellung'), 'pfeil', k)).join(''));
  h += sec('Punkte', PTD_L.map(([k, l]) => reg('punkt|' + k, sigIcon({ fn: k }, t.partei || 'Blau', 34), l, 'punkt', k)).join(''));
  h += `</div>`;
  { let r = []; try { r = JSON.parse(localStorage.getItem('fkDpRecent') || '[]'); } catch (e) {} r = r.filter(k => IT[k]).slice(0, 4); h = h.replace('\u0000', r.length ? `<div class="sg-grid dp-grid dp-rec">${r.map(k => it(...IT[k])).join('')}</div>` : ''); }
  if (t.typ === 'grenze') h += `<div class="row"><label>Stufe<select data-dp="ebene">${GRENZ_EBENEN.map(([k, l]) => `<option value="${k}"${t.ebene === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label></div>`;
  if (t.typ === 'punkt') h += ptEd(t.sig, t.partei || 'Blau', true);
  return h + `</div>`; }
$('#hint').addEventListener('click', ev => { const id = ev.target.id;
  if (id === 'mode-ok') drawFinish();
  if (id === 'mode-undo' && K.dr) { K.dr.pts.pop(); drawHint(); renderDraw(); } });
$('#add-d').onclick = drawPal;

/* ---------------- Personal, Pendenzen, Selektion (wie im Führungssystem) ---------------- */
const SYS_DEF = ['Führung', 'VBR', 'Breacher', 'SMW', 'Funk'];
const sysT = () => V.sysT && V.sysT.length ? V.sysT : SYS_DEF;
const BTR_DEF = ['DOJ', 'HUJ', 'PUR', 'STM', 'CAM', 'SNJ'], btrL = () => V.btr && V.btr.length ? V.btr : BTR_DEF;
document.addEventListener('pointerdown', ev => { const h = ev.target.closest && ev.target.closest('[data-bdrag]'); if (!h) return; ev.preventDefault(); const from = +h.dataset.bdrag, row = h.closest('.btr-r'), box = row.parentElement; let to = from; row.classList.add('drg');
  const mv = e => { const rs = [...box.querySelectorAll('.btr-r[data-bidx]')]; to = rs.findIndex(r => { const b = r.getBoundingClientRect(); return e.clientY < b.top + b.height / 2; }); if (to < 0) to = rs.length - 1; else if (to > from) to--; rs.forEach((r, i) => r.classList.toggle('drop', i === (to >= from ? to + 1 : to) && to !== from)); };
  const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); row.classList.remove('drg'); box.querySelectorAll('.drop').forEach(r => r.classList.remove('drop')); if (to === from) return; const L = btrL().slice(), [k] = L.splice(from, 1); L.splice(to, 0, k); V.btr = L; D.meta.upd = new Date().toISOString(); commit(); renderSheet(); };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); }, true);
const BTR_COL = ['#e53935', '#1565c0', '#43a047', '#fb8c00', '#8e24aa', '#00897b', '#6d4c41', '#d81b60'];
const btrCol = k => BTR_COL[Math.max(0, btrL().indexOf(k)) % BTR_COL.length];
const KAT = [['Ausbildung', '#3d6fb0'], ['Einsatz', '#c8453a'], ['Ressource', '#2f8f73'], ['Rapport', '#b9800f'], ['Logistik', '#8a5a34'], ['Besonderes', '#808080']];
const katCol = k => (KAT.find(x => x[0] === k) || KAT[0])[1];
const P_ST = [['einsatzfähig', 'einsatzfähig', '#34c759'], ['abwesend', 'abwesend', '#9e9e9e'], ['verletzt (selbständig)', 'verletzt, selbständig', '#e0a000'], ['verletzt (nicht selbständig)', 'verletzt, nicht selbständig', '#d32f2f']];
const GR_FKT = ['Gfhr', 'Breacher 1', 'LMg 1', 'SMW 1', 'Trp C', 'Breacher 2', 'LMg 2', 'SMW 2'];
const pers = u => (u && u.pers) || [];
const pOk = p => pEf(p);
const allPers = u => leaves(u).flatMap(l => pers(l).map(p => ({ p, g: l, z: U(l.parent) || l })));
const pName = p => [p.grad, p.name].filter(Boolean).join(' ') || p.fkt || '–';
const isGf = p => /^(gfhr|grfhr|gr fhr|gruppenf)/i.test(String(p.fkt || '').trim());
const ausbP = p => !isGf(p) && !/^besatzer/i.test(String(p.fkt || '').trim());
const sel = (v, opts, attr) => `<select ${attr}>${opts.map(([k, l]) => `<option value="${esc(k)}"${String(v ?? '') === String(k) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
function persSec(u) {
  const P = pers(u), open = K.pOpen || (K.pOpen = {}), grs = V.units.filter(x => x.side === 'B' && !kids(x.id).length && sigOf(x).fn === 'unit');
  let h = `<div class="sec${shut('Personal')}"><h4 data-fold="Personal"><span>Personal</span><small>${P.filter(pOk).length}/${P.length}</small></h4>`;
  h += P.map(p => { const s = P_ST.find(x => x[0] === pSt(p)) || P_ST[0], A = k => `data-p="${p.id}|${k}"`;
    return `<details class="pr" data-pid="${p.id}"${open[p.id] ? ' open' : ''}><summary><button class="pst" data-pst="${p.id}" style="--c:${s[2]}" title="${esc(s[1])}"></button><b>${esc(pName(p))}</b><small>${esc(p.fkt || '')}</small>${p.mat === 'Mangel' ? '<span class="tag">Mat</span>' : ''}${p.mun === 'Mangel' ? '<span class="tag">Mun</span>' : ''}</summary>
    <div class="pr-b"><div class="row"><label style="flex:0 0 64px;min-width:64px">Grad<input ${A('grad')} value="${esc(p.grad || '')}"></label><label>Name<input ${A('name')} value="${esc(p.name || '')}" placeholder="Name Vorname"></label></div>
    <div class="row"><label>Funktion<input ${A('fkt')} value="${esc(p.fkt || '')}"></label><label>Mittel / Waffe<input ${A('mittel')} value="${esc(p.mittel || '')}"></label></div>
    <div class="row"><label style="flex:2">Status${sel(p.st || 'einsatzfähig', P_ST.map(x => [x[0], x[1]]), A('st'))}</label><label>Mat${sel(p.mat || 'ok', [['ok', 'ok'], ['Mangel', 'Mangel']], A('mat'))}</label><label>Mun${sel(p.mun || 'ok', [['ok', 'ok'], ['Mangel', 'Mangel']], A('mun'))}</label></div>
    <div class="row"><label>Bemerkung<input ${A('bem')} value="${esc(p.bem || '')}"></label></div>
    <div class="row"><label>Gruppe${sel(u.id, grs.map(g => [g.id, (U(g.parent) ? U(g.parent).name + ' ' : '') + g.name]), `data-pmove="${p.id}"`)}</label><button class="small danger" data-pdel="${p.id}" style="align-self:flex-end">Entfernen</button></div></div></details>`; }).join('');
  return h + `<div class="row"><button class="ic-add add" data-padd="1" style="flex:1;width:auto" title="Soldat hinzufügen">+</button>${!P.length ? '<button class="add" data-pstd="1" style="flex:1;width:auto">+ Standardbesetzung</button>' : ''}</div></div>`;
}
/* Pendenzen */
function pendSec(u) { const L = (V.pend || []).filter(x => x.unit === u.id && x.st !== 'erledigt').sort((a, b) => String(a.termin || '~').localeCompare(String(b.termin || '~')));
  if (!L.length) return '';
  if (!L.length) return '';
  return `<div class="sec offen"><h4 data-fold="Pendenzen"><span>Offen</span><small>${L.length || ''}</small></h4>${L.map(x => { const A = k => `data-pd="${x.id}|${k}"`;
    return `<div class="pend pp-${x.prio || 'normal'}"><div class="row"><input type="checkbox" data-pdok="${x.id}" title="erledigt"><input ${A('txt')} value="${esc(x.txt || '')}" placeholder="Offener Auftrag" style="flex:1"><button class="small danger" data-pddel="${x.id}">✕</button></div>
    <div class="row"><input ${A('wer')} value="${esc(x.wer || '')}" placeholder="Verantwortlich" style="flex:1"><input type="datetime-local" ${A('termin')} value="${esc(x.termin || '')}" style="flex:1"></div></div>`; }).join('')}</div>`; }
/* Selektion: Gespräch 1 / Anwärterliste 1 / Gespräch 2 / Anwärterliste 2 / Höhere Kader */
const KA_PRIO = { 1: ['will & kann', '#c5e0b4'], 2: ['kann & will nicht', '#fbd5b5'], 3: ['will & kann nicht', '#f8cbad'], 4: ['will nicht & kann nicht', '#e6b9b8'] };
const KA_LISTE = [['', 'automatisch'], ['p1', 'Prio 1 – 2. Gespräch fix'], ['p2', 'Prio 2 – 2. Gespräch, wenn zu wenig Prio 1'], ['str', 'Streichen']];
const KA_ERG = { pos: ['Positiv', '#c5e0b4'], mog: ['Möglich', '#fbe5a5'], neg: ['Negativ', '#e6b9b8'] };
const KA_Q = [['q1', 'Was motiviert Sie zum Grfhr?'], ['q2', 'Was bedeutet Führung für Sie? Positives / Negatives Beispiel?'], ['q3', 'Wie würden Sie Kameraden beschreiben? Stärken / Schwächen / Freizeit'], ['q4', 'Grösste Niederlage und Umgang damit?']];
const HK_INT = { of: ['Of', '#c9daf8'], hptfw: ['Hptfw', '#c5e0b4'], four: ['Four', '#fbe5a5'], kein: ['kein Interesse', '#e0e0e0'] };
const kaHas = r => !!r && r.will != null && r.will !== '' && r.kann != null && r.kann !== '';
const kaPrio = r => !kaHas(r) ? null : (+r.will >= 50 ? (+r.kann >= 50 ? 1 : 3) : (+r.kann >= 50 ? 2 : 4));
const kaListe = r => { if (!r) return ''; if (r.liste) return r.liste; const p = kaPrio(r); return p === 1 ? 'p1' : p === 2 ? 'p2' : p ? 'str' : ''; };
const kaDone = r => !!(r && r.g1);
const kaBadge = r => { const p = kaPrio(r); return p ? `<span class="ka-prio" style="background:${KA_PRIO[p][1]}">Prio ${p}</span>` : ''; };
const kaAusbTxt = r => [{ efz: 'Lehre EFZ', eba: 'Lehre EBA', mat: 'Matura' }[r.ausb] || '', r.ausbTxt || '', r.bm ? 'mit BM' : ''].filter(Boolean).join(', ');
function kaMatrix(pid, r) { const W = 200, P = 18, S = W - 2 * P, h = S / 2;
  const q = (x, y, c, t) => `<rect x="${P + x}" y="${P + y}" width="${h - 2}" height="${h - 2}" rx="4" fill="${c}"/><text x="${P + x + h / 2 - 1}" y="${P + y + h / 2 + 4}" text-anchor="middle" font-size="11" fill="#444">${t}</text>`;
  const dot = kaHas(r) ? `<circle cx="${P + (+r.kann) / 100 * S}" cy="${P + (1 - (+r.will) / 100) * S}" r="7" fill="#1d1d1d" stroke="#fff" stroke-width="2"/>` : '';
  return `<svg class="ka-mx" data-kamx="${esc(pid)}" viewBox="0 0 ${W} ${W}" width="${W}" height="${W}">${q(h + 1, 1, KA_PRIO[1][1], 'Prio 1')}${q(h + 1, h + 1, KA_PRIO[2][1], 'Prio 2')}${q(1, 1, KA_PRIO[3][1], 'Prio 3')}${q(1, h + 1, KA_PRIO[4][1], 'Prio 4')}
    <line x1="${P}" y1="${P + S}" x2="${P + S}" y2="${P + S}" stroke="#333" stroke-width="1.5"/><line x1="${P}" y1="${P}" x2="${P}" y2="${P + S}" stroke="#333" stroke-width="1.5"/><line x1="${P + h}" y1="${P}" x2="${P + h}" y2="${P + S}" stroke="#333" stroke-dasharray="5 4"/><line x1="${P}" y1="${P + h}" x2="${P + S}" y2="${P + h}" stroke="#333" stroke-dasharray="5 4"/>
    <text x="${P + 2}" y="${P - 5}" font-size="10" font-weight="700">WILL</text><text x="${P + S}" y="${W - 3}" font-size="10" font-weight="700" text-anchor="end">KANN</text>${dot}</svg>`; }
function kaForm1(x) { const r = x.r || {}, A = k => `data-ka="${x.p.id}|${k}"`, rb = (k, v, l) => `<label class="rb"><input type="radio" name="${k}-${x.p.id}" value="${v}" ${A(k)}${(r[k] || '') === v ? ' checked' : ''}>${l}</label>`;
  return `<div class="ka-f"><div class="row"><label>Datum Gespräch 1<input type="date" ${A('g1')} value="${esc(r.g1 || '')}"></label><label>Gesprächsführer<input list="dl-btr" ${A('wer')} value="${esc(r.wer || '')}"></label></div>
    <div class="ka-l">Strafregister / Vorstrafe</div><div class="row">${rb('straf', 'ja', 'Ja')}${rb('straf', 'nein', 'Nein')}</div>
    <div class="ka-l">Ausbildung</div><div class="row">${rb('ausb', 'efz', 'Lehre EFZ')}${rb('ausb', 'eba', 'Lehre EBA')}${rb('ausb', 'mat', 'Matura')}<label class="rb"><input type="checkbox" ${A('bm')}${r.bm ? ' checked' : ''}>mit BM</label></div>
    <input ${A('ausbTxt')} value="${esc(r.ausbTxt || '')}" placeholder="Beruf / Richtung">
    <label class="lbl">Tätigkeit nach dem Militärdienst / Ziele 3–5 Jahre<textarea rows="2" ${A('ziel')}>${esc(r.ziel || '')}</textarea></label>
    <div class="ka-l">Militärische Weiterbildung</div><div class="ka-mxw">${kaMatrix(x.p.id, r)}<div>${kaBadge(r) || '<small style="color:var(--muted)">in die Matrix tippen</small>'}${kaHas(r) ? `<br><small>will ${Math.round(r.will)} % · kann ${Math.round(r.kann)} %</small><br><button class="small" data-kaclr="${x.p.id}">zurücksetzen</button>` : ''}</div></div>
    <label class="lbl">Bemerkungen<textarea rows="3" ${A('bem')}>${esc(r.bem || '')}</textarea></label>
    <label class="lbl">Anwärterliste 1${sel(r.liste || '', KA_LISTE.map(([v, l]) => [v, v ? l : 'automatisch (' + ((KA_LISTE.find(o => o[0] === kaListe(Object.assign({}, r, { liste: '' }))) || ['', '–'])[1].split(' – ')[0]) + ')']), A('liste'))}</label></div>`; }
function kaForm2(x) { const r = x.r || {}, A = k => `data-ka="${x.p.id}|${k}"`;
  return `<div class="ka-f"><label class="lbl">Termin Gespräch 2<input type="datetime-local" ${A('g2')} value="${esc(r.g2 || '')}"></label>
    <div class="ka-sum1">${[['Gespräch 1', r.g1 ? r.g1 + (r.wer ? ' · ' + r.wer : '') : ''], ['Strafregister', r.straf === 'ja' ? 'Ja' : r.straf === 'nein' ? 'Nein' : ''], ['Ausbildung', kaAusbTxt(r)], ['Ziele', r.ziel], ['Bemerkungen', r.bem]].filter(z => z[1]).map(([l, v]) => `<div><small>${l}</small>${esc(v)}</div>`).join('')}</div>
    ${KA_Q.map(([k, q]) => `<label class="lbl">${q}<textarea rows="2" ${A(k)}>${esc(r[k] || '')}</textarea></label>`).join('')}
    <label class="lbl">Bemerkungen<textarea rows="2" ${A('g2bem')}>${esc(r.g2bem || '')}</textarea></label>
    <div class="ka-l">Ergebnis Gespräch 2</div><div class="row">${Object.entries(KA_ERG).map(([k, [l, c]]) => `<button class="small erg${r.g2erg === k ? ' on' : ''}" style="--c:${c}" data-kaerg="${x.p.id}|${k}">${l}</button>`).join('')}</div></div>`; }
const rk = (a, b) => (a.r.rang ?? 1e9) - (b.r.rang ?? 1e9) || pName(a.p).localeCompare(pName(b.p));
function selSec(u) {
  const mode = K.kaMode || 'g1', open = K.kaOpen || (K.kaOpen = {});
  const all = allPers(u).filter(x => K.kaGr || !isGf(x.p)).map(x => Object.assign(x, { r: (V.ka || {})[x.p.id] || {} }));
  const done = all.filter(x => kaDone(x.r)), who = x => `<small>${esc((x.z !== x.g ? x.z.name + ' ' : '') + x.g.name)}</small>`;
  const det = (k, sum, body) => `<details class="ka-p" data-kap="${k}"${open[k] ? ' open' : ''}><summary>${sum}</summary>${open[k] ? body() : ''}</details>`;
  let h = `<div class="sec${shut('Selektion')}"><h4 data-fold="Selektion"><span>Selektion</span><small>${done.length}/${all.length} gesprochen</small></h4>
    <div class="seg">${[['g1', 'Gespräch 1'], ['l1', 'Liste 1'], ['g2', 'Gespräch 2'], ['l2', 'Liste 2'], ['hk', 'Höhere Kader']].map(([k, l]) => `<button class="${mode === k ? 'on' : ''}" data-kamode="${k}">${l}</button>`).join('')}</div>
    <datalist id="dl-btr">${btrL().map(b => `<option value="${esc(b)}">`).join('')}</datalist>`;
  if (!all.length && mode !== 'hk') return h + `<small style="color:var(--muted)">Noch kein Personal in den Gruppen erfasst.</small></div>`;
  if (mode === 'g1') { h += `<div class="chips">${[1, 2, 3, 4].map(n => `<span class="chip" style="background:${KA_PRIO[n][1]}">Prio ${n}: <b>${done.filter(x => kaPrio(x.r) === n).length}</b></span>`).join('')}<label class="rb"><input type="checkbox" data-kagr="1"${K.kaGr ? ' checked' : ''}>Grfhr einbeziehen</label></div>`;
    h += all.map(x => det('g1:' + x.p.id, `<span class="ka-st">${kaDone(x.r) ? '✓' : '○'}</span><b>${esc(pName(x.p))}</b>${who(x)}${kaBadge(x.r)}`, () => kaForm1(x))).join(''); }
  if (mode === 'l1') h += `<div class="ka-cols">${[1, 2, 3, 4].map(n => [`Prio ${n} · ${KA_PRIO[n][0]}`, KA_PRIO[n][1], done.filter(x => kaPrio(x.r) === n)]).concat([['Noch offen', '#eee', all.filter(x => !kaDone(x.r))]]).map(([t, c, a]) => `<div class="ka-col"><div class="ka-colh" style="background:${c}">${t} <b>${a.length}</b></div>${a.map(x => `<div class="ka-it"><b>${esc(pName(x.p))}</b>${who(x)}</div>`).join('')}</div>`).join('')}</div>`;
  if (mode === 'g2') { const L = done.filter(x => ['p1', 'p2'].includes(kaListe(x.r))).sort((a, b) => kaListe(a.r).localeCompare(kaListe(b.r)) || pName(a.p).localeCompare(pName(b.p)));
    h += `<div class="chips">${Object.entries(KA_ERG).map(([k, [l, c]]) => `<span class="chip" style="background:${c}">${l}: <b>${L.filter(x => x.r.g2erg === k).length}</b></span>`).join('')}</div>`;
    h += L.map(x => det('g2:' + x.p.id, `<span class="ka-st">${x.r.g2erg ? '✓' : '○'}</span><span class="ka-prio" style="background:${KA_PRIO[kaListe(x.r) === 'p1' ? 1 : 2][1]}">${kaListe(x.r) === 'p1' ? 'Prio 1' : 'Prio 2'}</span><b>${esc(pName(x.p))}</b>${who(x)}${x.r.g2erg ? `<span class="ka-prio" style="background:${KA_ERG[x.r.g2erg][1]}">${KA_ERG[x.r.g2erg][0]}</span>` : ''}`, () => kaForm2(x))).join('') || '<small style="color:var(--muted)">Noch niemand auf Prio 1 oder 2.</small>'; }
  if (mode === 'l2') { let n = 0; ['pos', 'mog'].forEach(e => { const a = done.filter(x => x.r.g2erg === e).sort(rk);
      h += `<div class="ka-colh" style="background:${KA_ERG[e][1]}">${KA_ERG[e][0]} <b>${a.length}</b></div>${a.map(x => `<div class="rk-it"><span class="rk-nr">${++n}.</span><b>${esc(pName(x.p))}</b>${who(x)}<button class="small" data-rkmv="ka|${e}|${x.p.id}|-1">▲</button><button class="small" data-rkmv="ka|${e}|${x.p.id}|1">▼</button></div>`).join('')}`; });
    const ng = done.filter(x => x.r.g2erg === 'neg'); if (ng.length) h += `<small style="color:var(--muted)">Negativ: ${ng.map(x => esc(pName(x.p))).join(', ')}</small>`; }
  if (mode === 'hk') { const pool = allPers(u).filter(x => isGf(x.p) || /^wm\b/i.test(String(x.p.grad || ''))).map(x => Object.assign(x, { r: (V.hk || {})[x.p.id] || {} }));
    h += `<div class="seg">${[['pool', 'Pool & Gespräche'], ['rang', 'Ranglisten']].map(([k, l]) => `<button class="${(K.hkMode || 'pool') === k ? 'on' : ''}" data-hkmode="${k}">${l}</button>`).join('')}</div>`;
    if (!pool.length) h += '<small style="color:var(--muted)">Keine Gruppenführer erfasst (Funktion Gfhr oder Grad Wm).</small>';
    else if ((K.hkMode || 'pool') === 'rang') ['of', 'hptfw', 'four'].forEach(k => { const a = pool.filter(x => x.r.int === k).sort(rk);
      h += `<div class="ka-colh" style="background:${HK_INT[k][1]}">${HK_INT[k][0]} <b>${a.length}</b></div>${a.map((x, i) => `<div class="rk-it"><span class="rk-nr">${i + 1}.</span><b>${esc(pName(x.p))}</b>${who(x)}<button class="small" data-rkmv="hk|${k}|${x.p.id}|-1">▲</button><button class="small" data-rkmv="hk|${k}|${x.p.id}|1">▼</button></div>`).join('')}`; });
    else h += `<div class="chips">${Object.entries(HK_INT).map(([k, [l, c]]) => `<span class="chip" style="background:${c}">${l}: <b>${pool.filter(x => x.r.int === k).length}</b></span>`).join('')}</div>` + pool.map(x => det('hk:' + x.p.id, `<span class="ka-st">${x.r.int ? '✓' : '○'}</span><b>${esc(pName(x.p))}</b>${who(x)}${x.r.int ? `<span class="ka-prio" style="background:${HK_INT[x.r.int][1]}">${HK_INT[x.r.int][0]}</span>` : ''}`, () => { const A = k => `data-hkf="${x.p.id}|${k}"`;
      return `<div class="ka-f"><div class="ka-l">Interesse</div><div class="row">${Object.entries(HK_INT).map(([k, [l, c]]) => `<button class="small erg${x.r.int === k ? ' on' : ''}" style="--c:${c}" data-hkint="${x.p.id}|${k}">${l}</button>`).join('')}</div>
        <label class="lbl">Stärken<textarea rows="2" ${A('staerken')}>${esc(x.r.staerken || '')}</textarea></label><label class="lbl">Schwächen<textarea rows="2" ${A('schwaechen')}>${esc(x.r.schwaechen || '')}</textarea></label><label class="lbl">Sonstige Bemerkungen<textarea rows="2" ${A('bem')}>${esc(x.r.bem || '')}</textarea></label></div>`; })).join(''); }
  return h + '</div>';
}
function rkMove(store, grp, pid, d, u) {
  const isK = store === 'ka', L = allPers(u).map(x => Object.assign(x, { r: ((isK ? V.ka : V.hk) || {})[x.p.id] || {} })).filter(x => isK ? x.r.g1 && x.r.g2erg === grp : x.r.int === grp).sort(rk);
  const i = L.findIndex(x => x.p.id === pid), j = i + d; if (i < 0 || j < 0 || j >= L.length) return; [L[i], L[j]] = [L[j], L[i]];
  L.forEach((x, k) => { (isK ? kaR : hkR)(x.p.id).rang = k; }); commit(); }
/* Einstellungen */
function helpSheet() { const I = (vb, p, sw = 1.8) => `<svg viewBox="${vb}" width="26" height="22" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`, H = (ic, x) => `<div class="hlp hlp2"><i>${ic}</i><span>${x}</span></div>`;
 const F = k => I('0 0 24 24', FTI[k], 2);
 return `<div class="sh-h"><b style="flex:1">Hilfe</b><button class="sh-x" id="help-x">✕</button></div><div class="sh-b">
 ${H(I('0 0 24 24', '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/>', 2), 'Rolle wechseln: Einstellungen ⚙ → Rolle.')}
 ${H('<b class="hlp-ck">08:00</b>', 'Zeit tippen = Zeitregler, Datum tippen = Tag wählen. Orange = nicht jetzt, «Jetzt» springt zurück.')}
 ${H(I('0 0 24 24', WXI.part, 1.8), 'Wetter (nur online): Tagesmittel und Witterung am gezeigten Tag, Ort = Kartenmitte. Am PC zeigt der Mauszeiger Tiefst/Höchst, gefühlt, Niederschlag, Wind.')}
 ${H(I('0 0 28 20', '<rect x="1.5" y="1.5" width="25" height="17" rx="1"/><path d="M14 6v8M10 10h8"/>', 1.6), 'Eigener Verband / Freund: Signatur wählen, dann Doppelklick auf die Karte (Handy: lang tippen).')}
 ${H(I('0 0 24 24', '<path d="M12 1.8l10.2 10.2L12 22.2 1.8 12z"/><path d="M12 8v8M8 12h8"/>', 1.6), 'Gegner: gleich wie eigener Verband.')}
 ${H(I('0 0 24 24', '<path d="M2.5 20c2.5-3 4.5 1.5 7-1.5s2.5-5 5-6"/><path d="M14 13l1-3.5 6.5-6.5 2 2-6.5 6.5z"/>', 1.6), 'Zeichnen: Punkte setzen, Rechtsklick (Handy: lang tippen) schliesst ab. Anklicken: Punkte ziehen, Doppelklick löscht einen Punkt.')}
 ${H(I('0 0 24 24', '<path d="M12 3l9.5 5L12 13 2.5 8z"/><path d="M2.5 12L12 17l9.5-5"/><path d="M2.5 16L12 21l9.5-5"/>', 1.6), 'Ebenen: andere Varianten (Aktionsplanung), Karten (Übungskonzept) bzw. Varianten der Aufträge des Tages (Lage) über die Karte legen. Auge = ein/aus, Regler = Deckkraft. Im Entschluss liegen alle Varianten übereinander auf einer Karte.')}
 ${H('<span class="hlp-amp"></span>', 'Punkt an der Signatur: gelb/rot = Problem im Status. Blaues Symbol = aktuelle Leistung.')}
 ${H(I('0 0 24 24', '<path d="M5 9l7-6 7 6M12 3v14"/>', 2), 'Verband ziehen = neuer Auftrag mit Ort. Entf löscht, Ctrl+C/V kopiert, Ctrl+S speichert.')}
 ${H(I('0 0 24 24', '<rect x="7" y="3" width="10" height="18" rx="5"/><path d="M12 7v4"/>', 2), 'Mausrad über einer Auswahl wechselt den Wert.')}
 ${H(F('karte'), 'Lage: Statusblatt des gewählten Verbands.')}
    ${H(I('0 0 24 24', '<path d="M6 3v18M12 3v18M18 3v18"/><path d="M4.5 6h3M10.5 9h3M16.5 5h3M4.5 13h3M10.5 15h3M16.5 12h3" stroke-width="3"/>', 2), 'Zeitleisten im Status: Tätigkeiten des Verbands und der Unterstellten nebeneinander, rote Linie = jetzt (12 h). Symbol blendet ein/aus, Balken öffnet den Termin.')}
 ${H(F('kraft'), 'Status: Ring antippen = Gliederung. Zugring = Zug mit allen Gruppen, + = Gruppe; Gruppenring = Mittel, Systeme und Mitglieder. Patrone beim Mitglied = Status, Abwesenheit, Mat/Mun und Mittel. Im Kp Kdo: Gliederung wählen, + legt eine Kopie an, Datum von–bis = gilt an diesen Tagen.')}
 ${H(F('zeit'), 'Zeit: Termine ziehen, Doppelklick = neu. Rote Linie = jetzt. Pfeile = Woche, Datum antippen = Woche wählen. Shift+Klick markiert mehrere: ziehen verschiebt alle, Ctrl beim Ziehen oder Ctrl+C/V kopiert, Esc hebt auf. Person neben dem Verband = Betreuer für den ganzen Tag, ✉ beim Datum = Tagesplanung an die Betreuer (PC: Outlook-Entwurf mit Kalender, Handy: Mail-App; E-Mail in den Einstellungen). Kalender im Termin = mehrtägig. Leere Tage und Verbände ohne Termin sind eingeklappt, Tag antippen öffnet ihn.')}
 ${H(FN_L.map(x => `<span title="${x[0]}">${fnSvg(x[2])}</span>`).join(''), 'Funktion: ' + FN_L.map(x => x[0]).join(' · ') + '. Patrone = Munition.')}
 ${H(F('komp'), 'Kompetenz als Stufenbaum nach Stoffplan Inf (K0 › K1–K5 › K6–K13; Linie = Abhängigkeit). Kompetenz antippen = rechts die Subkompetenzen: ↓ = Reihenfolge, Klammer = frei; Zeile antippen = tiefer, ‹ = zurück. Unterste Ebene = Verbände bzw. Sdt, welche sie noch nicht haben (antippen = ✓).  beim Sdt Punkt = erfüllt (grün), nächste offene rot, Punkt antippen oder Kompetenz zweimal antippen = ✓. Pro Sdt nur eine Spezialisierung (LMG, RGW, Drohne oder Kdo; Fahrausbildung zusätzlich), andere sind gesperrt, bis sie zurückgesetzt ist. Wochen ergeben sich aus den Ausbildungsterminen (Kompetenz im Termin wählen). Verband/Sdt wählen = Knopf oben links neben den Reitern. Kp Kdt, Stift: umbenennen, + Subkompetenz bzw. Kompetenz, + in der Zeile = danach einfügen, Papierkorb = löschen, Funktionen = pflichtig für. Verbinden (Kreise): erste, dann zweite Kompetenz derselben Ebene antippen = Abhängigkeit setzen bzw. lösen.')}
 ${H(F('sel'), 'Selektion: 1 Gespräch, 2 Liste, 3 Kader.')}
 ${H(F('akt'), 'Aktionsplanung: im Termin öffnen, Schritte 1–5. In der Planentwicklung legt das Gliederungssymbol eine eigene Gliederung für diesen Auftrag an (Kopie der Grundgliederung); sie gilt an seinem Tag und ist in der Gliederung wählbar.')}
 ${H(I('0 0 24 24', '<path d="M2 20l6-8 4 5 3-3 7 6z"/><path d="M14 11V3l5 2.5-5 2.5"/>', 2), 'Übungskonzept: Termin Ausbildung → Verbandsausbildung. Übungsleitung: Rolle antippen, dann zweite Rolle = Führung bzw. Funk verbinden. Karten haben eigene Zeichnungen (nicht in der Lage). Neue Phase übernimmt die Zeichnungen der aktuellen.')}
 ${H(I('0 0 24 24', '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18h2"/>', 2), 'Traktanden: Termin Rapport → Liste nach Art des Rapports. ✓ = vorbereitet, Notizen je Traktandum, + ergänzt, ✕ entfernt, Lesezeichen speichert die Liste als Vorlage für diese Art. Kompanierapport (KR): Vollbild mit Rückblick je Zug nach PALF (P Notizen, A Kompetenzen dieser Woche und offene Restanzen früherer Wochen, L Statusübersicht, F Notizen) und Ausblick T+1 bis T+3 mit dem Tag gemäss Zeitplan.')}
 ${H(I('0 0 24 24', '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>', 2), 'Drucken im Termin: Befehl, sobald die Aktionsplanung bei der Befehlsausgabe ist. Übungskonzept, sobald Thema und ein Ziel stehen (Technisches und Entwicklung, 1 Blatt A4 beidseitig).')}
 ${H(I('0 0 24 24', '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="M8 12.5l1.5 5 2.5-4 2.5 4 1.5-5"/>', 2), 'Befehl als Word: in der Befehlsausgabe neben Drucken. Vorlage Befehl (Armee), gegliedert Orientierung · Absicht · Aufträge · Besondere Anordnungen · Standorte. Leere Felder (Ort, Deckname, Beilagen) bleiben als Word-Platzhalter.')}
 ${H(I('0 0 24 24', '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>', 2), 'Einstellungen: Ordner-Abgleich, Export/Import, Beispieldaten (Umschalter, eigene Daten bleiben erhalten; rote Linie oben = Beispiel), Drucken, Karte, Betreuung.')}</div>`; }
/* Drucken: Produkt wählen, Kartenbereich als Rechteck auf der Karte (Mitte = Kartenmitte), Massstab */
const PR_PROD = () => isKp() ? [['p-kp', 'Tagesbefehl', 1], ['p-woche', 'Wochenarbeitsplan', 0]] : [['p-zfhr', 'Zfhr-Dokument', 1]];
const PR_SC = [5000, 10000, 15000, 25000, 50000, 100000], prW = () => MAP_PRINT_W;
const prDims = () => { const kp = isKp(), c = kp ? (D.meta.rasterCols || 20) : 10, r = kp ? (D.meta.rasterRows || 20) : 10, w = K.print.sc * prW(); return { w, h: w * r / c }; };
let PRR = null;
function prRect() { if (PRR) { map.removeLayer(PRR); PRR = null; } if (!K.print || !(PR_PROD().find(p => p[0] === K.print.prod) || [])[2]) return;
  const c = map.getCenter(), [E, N] = ll2lv(c.lat, c.lng), { w, h } = prDims();
  PRR = L.rectangle([lv2ll(E - w / 2, N - h / 2), lv2ll(E + w / 2, N + h / 2)], { color: '#FF0000', weight: 2, dashArray: '6 4', fillColor: '#FF0000', fillOpacity: .06, interactive: false }).addTo(map); }
map.on('move', () => { if (PRR) prRect(); });
function printOpen() { setMode(null); K.sel = null; K.drw = null; K.drawPal = false; K.newSide = null; K.set = false; K.help = false;
  const g = D.geo || BM_GEO_DEF(); let sc = PR_SC.find(s => s * prW() >= g.w - 1) || 25000; K.print = K.print || { prod: PR_PROD()[0][0], sc };
  if (!PR_PROD().some(p => p[0] === K.print.prod)) K.print.prod = PR_PROD()[0][0];
  renderAll(); const z = isKp() ? null : zugOf(ROLE), gg = z && z.rahmen && z.rahmen.geo ? z.rahmen.geo : g; map.panTo(lv2ll(gg.e, gg.n)); }
function geoRebase(ng) { const old = D.geo || BM_GEO_DEF(), ob = geoBox(old), nb = geoBox(ng), C = D.meta.rasterCols, R = D.meta.rasterRows;
  const conv = (fx, fy) => { const E = ob.emin + fx * old.w, N = ob.nmax - fy * old.h; return [(E - nb.emin) / ng.w, (nb.nmax - N) / ng.h]; };
  D.lage.forEach(l => { if (l.rahmen) return; let fx = l.x, fy = l.y; if (fx == null || fy == null) { const p = parseFeld(l.feld); if (!p) return; fx = (p.c + .5) / C; fy = (p.r + .5) / R; }
    const [x, y] = conv(fx, fy); l.x = x; l.y = y; l.feld = x >= 0 && x < 1 && y >= 0 && y < 1 ? colLetter(Math.floor(x * C)) + (Math.floor(y * R) + 1) : ''; });
  (D.linien || []).forEach(l => { if (!l.rahmen) l.pts = (l.pts || []).map(([x, y]) => conv(x, y)); }); D.geo = ng; }
function prPreview() { const box = $('#pr-prv'); if (!box || !K.print) return; const prod = K.print.prod, P = PR_PROD().find(p => p[0] === prod), S = D; let html = '';
  try { D = JSON.parse(JSON.stringify(S)); _elCache = null;
    if (P && P[2]) { const c = map.getCenter(), [E, N] = ll2lv(c.lat, c.lng), { w } = prDims(), lay = (S.geo || BM_GEO_DEF()).layer;
      if (isKp()) geoRebase({ e: E, n: N, w, h: w * D.meta.rasterRows / D.meta.rasterCols, layer: lay });
      else { const z = zugOf(ROLE); if (z) { z.rahmen = Object.assign({}, z.rahmen || {}, { cols: 10, rows: 10, geo: { e: E, n: N, w, h: w, layer: lay } }); z.kmode = 'eigen'; } } }
    html = prod === 'p-kp' ? pagesKp() : prod === 'p-woche' ? pagesWeek() : (() => { const z = roleZug() || D.zuege[0]; return z ? pagesZug(z) : ''; })();
  } catch (e) { html = ''; } finally { D = S; _elCache = null; }
  box.innerHTML = `<div class="pages prv-in">${html}</div>`; const inn = box.firstChild, s = box.clientWidth / Math.max(1, inn.scrollWidth);
  inn.style.transform = `scale(${s})`; box.style.height = Math.ceil(inn.getBoundingClientRect().height) + 'px'; }
let prT = 0; const prLater = () => { clearTimeout(prT); prT = setTimeout(prPreview, 250); };
map.on('moveend', () => { if (K.print) prLater(); });
function printClose() { K.print = null; if (PRR) { map.removeLayer(PRR); PRR = null; } }
function printGo() { const P = PR_PROD().find(p => p[0] === K.print.prod), prod = K.print.prod;
  if (P && P[2]) { const c = map.getCenter(), [E, N] = ll2lv(c.lat, c.lng), { w } = prDims(), lay = (D.geo || BM_GEO_DEF()).layer;
    if (isKp()) { if (!D.geo) D.geo = BM_GEO_DEF(); setGeo({ e: Math.round(E), n: Math.round(N), w: Math.round(w), h: Math.round(w * D.meta.rasterRows / D.meta.rasterCols), layer: lay }); }
    else { const z = zugOf(ROLE); if (z) zrSet(z, { cols: 10, rows: 10, geo: { e: Math.round(E), n: Math.round(N), w: Math.round(w), layer: lay } }); } }
  printClose(); stopPlay(); K.full = { sel: null, mt: 'st' }; document.body.classList.add('fk-full'); currentTab = prod; ui.editTermin = null; render(); window.scrollTo(0, 0); }
function printSheet() { const P = PR_PROD(), cur = P.find(p => p[0] === K.print.prod) || P[0];
  return `<div class="sh-h"><b style="flex:1">Drucken</b><button class="sh-x" id="pr-x">✕</button></div><div class="sh-b">
    ${P.length > 1 ? `<div class="mtabs" style="margin:0">${P.map(([k, l]) => `<button class="${k === cur[0] ? 'on' : ''}" data-prprod="${k}">${l}</button>`).join('')}</div>` : ''}
    ${cur[2] ? `<div class="sg-k">Massstab</div><div class="pr-sc"><button class="chip" data-prsc="${PR_SC[Math.max(0, PR_SC.indexOf(K.print.sc) - 1)]}" title="kleinerer Ausschnitt">−</button><b>1:${K.print.sc.toLocaleString('de-CH')}</b><button class="chip" data-prsc="${PR_SC[Math.min(PR_SC.length - 1, PR_SC.indexOf(K.print.sc) + 1)]}" title="grösserer Ausschnitt">+</button></div>` : ''}
    ${cur[0] === 'p-woche' ? (() => { const mo = mondayOf(D.meta.tag), sl = wkSel(); return `<div class="pr-wd">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((w, i) => `<button class="${sl.includes(i) ? 'on' : ''}" data-prwd="${i}"><small>${w}</small><b>${+addDays(mo, i).slice(8)}</b></button>`).join('')}</div>`; })() : ''}
    <button class="ib" id="pr-go" style="height:44px;font-size:15px;margin-top:8px">Drucken</button>
    <div class="sg-k">Vorschau</div><div id="pr-prv" class="pr-prv"></div>${prDocs()}</div>`; }
function prDocs() { const L = []; try { (typeof apL === 'function' ? apL() : []).forEach(([r, t]) => { if (r.ap && r.ap.fin && t) L.push(['prbef', t, 'Befehl']); }); (D.uebung || []).forEach(r => { const t = D.termine.find(x => 'uk|' + x.id === r.id); if (t) L.push(['pruk', t, 'Übungskonzept']); }); } catch (e) {}
  if (!L.length) return ''; L.sort((a, b) => String(b[1].datum).localeCompare(String(a[1].datum)));
  return `<div class="sg-k">Dokumente</div><div class="pr-docs">${L.slice(0, 12).map(([k, t, n]) => `<button class="pr-doc" data-${k}="${esc(t.id)}"><small>${n} · ${esc(fmtDayShort(t.datum))}</small><b>${esc(t.taetigkeit || n)}</b></button>`).join('')}</div>`; }
function fsSec() { const F = window.FSYNC; if (!F || !F.ok || BSP || MOB() || (typeof isTouchDev === 'function' && isTouchDev() && !matchMedia('(pointer:fine)').matches)) return ''; const S = F.S, hm = d => d ? String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') : '';
  return `<div class="sec fsync"><h4><span>Ordner-Abgleich</span></h4>${!S.dir ? `<button class="fs-pick" data-fs="pick"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18z"/></svg>Ordner wählen</button>` : `<div class="fs-r ${S.state}"><span class="fs-f"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18z"/></svg><i class="fs-d ${S.state}"></i></span><b>${esc(S.dir.name)}</b><small>${S.state === 'need' ? '' : S.last ? hm(S.last) : ''}</small>${S.state === 'need' ? '<button class="small" data-fs="grant">Freigeben</button>' : ''}<button class="small danger" data-fs="drop" title="Entfernen">✕</button></div>`}</div>`; }
/* Vollbild: Einstellungsblatt als Überlagerung in #view (#fk-ov), FK-Stile werden dafür auf #fk-ov übertragen */
let OV = null, SH0 = null;
{ const st = [...document.querySelectorAll('style')].find(s => s.textContent.includes('#fk .sh-h')); if (st) { const c = document.createElement('style'); c.textContent = st.textContent.replace(/#fk(?![\w-])/g, '#fk-ov') + `
#fk-ov{position:fixed!important;inset:0!important;z-index:3200!important;background:rgba(0,0,0,.18)!important;height:auto!important;overflow:hidden!important}
@media (min-width:701px){#fk-ov #sheet{top:12px!important;bottom:12px!important;right:12px!important}}
body.fk-full #view .pg-ic[data-pgset],body.fk-full #view .pg-set,body.fk-full #btn-more,body.fk-full .more-wrap{display:none!important}
#fk-gear{display:none}body.fk-full.fk-pgset #fk-gear{display:inline-flex}
body.fk-full:not(.fk-print) header.app-head .druck-wrap{display:none!important}`; document.head.appendChild(c); } }
function ovOpen() { const v = document.getElementById('view'), sh = $('#sheet'); if (!v || !sh) return;
  if (!SH0) SH0 = { p: sh.parentNode, n: sh.nextSibling };
  if (!OV) { OV = document.createElement('div'); OV.id = 'fk-ov'; OV.addEventListener('click', ev => { if (ev.target === OV) { K.set = false; K.help = false; renderSheet(); } }); }
  v.appendChild(OV); OV.appendChild(sh); document.body.classList.add('fk-setov');
  K.sel = null; K.drw = null; K.newSide = null; K.drawPal = false; K.help = false; K.set = true; renderSheet(); }
function ovClose() { if (!document.body.classList.contains('fk-setov')) return; document.body.classList.remove('fk-setov'); const sh = document.getElementById('sheet'); if (SH0 && sh) SH0.p.insertBefore(sh, SH0.n && SH0.n.parentNode === SH0.p ? SH0.n : null); if (OV) OV.remove(); }
function ovKeep() { if (!document.body.classList.contains('fk-setov') || !OV) return; const v = document.getElementById('view'); if (v && !v.contains(OV)) { v.appendChild(OV); if (K.set) renderSheet(); } }
/* Verlauf: Vollbild = eigener Eintrag; Zurück im Browser schliesst ihn */
{ let was = false; new MutationObserver(() => { const on = document.body.classList.contains('fk-full');
    if (on && !was) { try { if (!(history.state && history.state.fkfull)) history.pushState({ fkfull: 1 }, ''); } catch (e) {} }
    if (!on && was) { try { if (history.state && history.state.fkfull) history.back(); } catch (e) {} }
    was = on; }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('popstate', () => { if (document.body.classList.contains('fk-full') && !(history.state && (history.state.fkfull || history.state.qr))) { const x = document.getElementById('fk-full-x'); if (x) x.click(); } }); }
function pgSecs() { if (!document.body.classList.contains('fk-full') || typeof _pgSet === 'undefined') return '';
  const ks = [...new Set([...document.querySelectorAll('#view [data-pgset]')].filter(b => !b.closest('#fk-ov')).map(b => b.dataset.pgset))].filter(k => _pgSet[k]);
  return ks.map(k => `<div class="sec pgsec"><h4><span>${esc(_pgSet[k].title)}</span></h4><div class="grid-form">${_pgSet[k].inner}</div></div>`).join(''); }
{ const hi = document.querySelector('header.app-head .hdr-icons'); if (hi && !document.getElementById('fk-gear')) { const g = document.createElement('button'); g.id = 'fk-gear'; g.className = 'ico'; g.title = 'Einstellungen'; g.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'; g.onclick = ev => { ev.stopPropagation(); if (document.body.classList.contains('fk-setov')) { K.set = false; K.help = false; renderSheet(); } else ovOpen(); }; hi.appendChild(g); } }
function rlSec() { if (typeof GR_MODE !== 'undefined' && GR_MODE) return ''; const ic = id => window.fkSigIcon(id), b = (v, i, l, on) => `<button class="fs-pick rl-b${on ? ' on' : ''}" data-role="${esc(v)}" title="${esc(l)}">${i}<span>${esc(l)}</span></button>`;
  return `<div class="sec rlsec"><h4><span>Rolle</span></h4><div class="d-row">${b('kp', ic('kp'), 'Kp Kdt', isKp())}${D.zuege.filter(z => !/servizio/i.test(z.name || '')).map(z => b(z.id, ic(z.id), z.name || 'Zug', ROLE === z.id)).join('')}${b('__gr', sigIcon({ fn: 'unit', mods: ['inf'], size: 'gr' }, 'Blau', 40), 'Grfhr', false)}</div></div>`; }
function setSheet() { const op = V.opac ?? 50;
  return `<div class="sh-h"><b style="flex:1">Einstellungen</b><button class="sh-x" id="set-help" title="Hilfe">?</button><button class="sh-x" id="set-x">✕</button></div><div class="sh-b">${pgSecs()}
    ${rlSec()}${fsSec()}<div class="sec dsec"><h4><span>Daten</span></h4><div class="d-row"><button class="fs-pick" id="set-exp"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 15V3M7 8l5-5 5 5M5 13v7h14v-7"/></svg>Exportieren</button><button class="fs-pick" id="set-imp"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v12M7 10l5 5 5-5M5 13v7h14v-7"/></svg>Importieren</button><button class="fs-pick${BSP ? ' on' : ''}" id="set-bsp" title="Beispieldaten"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7 15h10"/></svg>Beispieldaten</button>${!document.body.classList.contains('fk-full') && !MOB() ? `<button class="fs-pick" id="set-prt"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V3h12v6M6 18H4v-8h16v8h-2"/><rect x="6" y="14" width="12" height="7"/></svg>Drucken</button>` : ''}</div></div>
    <div class="sec"><h4><span>Karte</span></h4><div class="row kt-row"><label><span>Ebene</span><select data-set="layer">${[['ch.swisstopo.pixelkarte-farbe', 'Landeskarte farbig'], ['ch.swisstopo.pixelkarte-grau', 'Landeskarte grau'], ['ch.swisstopo.swissimage', 'SWISSIMAGE']].map(([k, l]) => `<option value="${k}"${(D.meta.karteLayer || GEO().layer || 'ch.swisstopo.pixelkarte-farbe') === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label><label><span>Deckkraft <b id="op-v">${op} %</b></span><input type="range" min="10" max="100" step="5" data-set="opac" value="${op}"></label></div>
    </div>    <div class="sec"><h4><span>Betreuung</span></h4>
    <div class="btrm">${btrL().map((k, i) => `<div class="btr-r" data-bidx="${i}"><span class="btr-h" data-bdrag="${i}" title="ziehen"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg></span><input data-bk="${i}" value="${esc(k)}" placeholder="Kürzel"><input type="email" data-bm="${esc(k)}" value="${esc(btrMail(k))}" placeholder="E-Mail"><button class="small danger" data-bdel="${i}" title="Entfernen">✕</button></div>`).join('')}${K.btrNew ? `<div class="btr-r"><input data-bk="new" value="" placeholder="Kürzel"><input type="email" disabled placeholder="E-Mail"><span style="width:30px"></span></div>` : ''}<button class="ic-add add" data-badd="1" title="Betreuer hinzufügen">+</button></div></div><div class="sec sec-new"><button class="fs-pick sh-newb" data-newall="1"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/></svg>Alles neu beginnen</button></div></div>`; }

/* ---------------- Blatt (Verband) ---------------- */
function select(id) { if (id) printClose(); if (id !== K.sel) { K.kp = ''; K.sgOpen = false; } K.sel = id; if (id && K.tm) { K.tm = null; ui.editTermin = null; } if (id) { K.drw = null; K.drawPal = false; K.set = false; K.help = false; } K.task = null; if (id) { let p = U(id); while (p && p.parent) { K.exp[p.parent] = true; p = U(p.parent); } } renderAll(); }
const SHUT_DEF = { Personal: 1, Pendenzen: 1, Kompetenz: 1, Selektion: 1 }, isShut = n => (K.shut || {})[n] ?? !!SHUT_DEF[n], shut = n => isShut(n) ? ' shut' : '';
const MOB = () => matchMedia('(max-width:700px)').matches;
const MT_OF = { Status: 'st', Personal: 'st', Gliederung: 'st', 'Aufträge': 'zeit', Pendenzen: 'st', Kompetenz: 'komp', Selektion: 'sel' };
const mzRow = (t, x, act, who) => `<button class="trow${act ? ' act' : ''}" style="--c:${colOf(x)}" data-tsel="${t.id}"><b>${esc(t.von)}–${esc(t.bis)}</b><span>${esc(t.title || 'Auftrag')}${who ? `<em>${esc(x.name || '')}</em>` : ''}</span><small>${t.lat == null ? '' : esc(t.ort || '')}</small></button>`;
function mzList(u) {
  const ch = kids(u.id), all = [u, ...ch, ...ch.flatMap(c => kids(c.id))];
  if (K.mzu !== u.id) { K.mzu = u.id; K.mzf = ''; }
  const fu = K.mzf && U(K.mzf), sel = fu ? [fu, ...kids(fu.id)] : all, T = nowAbs();
  const ts = sel.flatMap(x => tasksOf(x.id).filter(t => tAbs(t, 'von') > T).map(t => [t, x])).sort((a, b) => tAbs(a[0], 'von') - tAbs(b[0], 'von') || all.indexOf(a[1]) - all.indexOf(b[1]));
  const chip = (id, n) => `<button class="${K.mzf === id ? 'on' : ''}" data-mzf="${id}">${esc(n)}</button>`;
  let d0 = '';
  return `<div class="mtabs mzf">${chip('', 'Alle')}${ch.filter(c => !/servizio/i.test(c.name || '')).map(c => chip(c.id, c.name || '')).join('')}</div>
  ${ts.length ? ts.map(([t, x]) => { const hd = t.day !== d0 ? `<div class="mzh">${fmtDay(t.day)}</div>` : ''; d0 = t.day; return hd + mzRow(t, x, false, sel.length > 1); }).join('') : '<div class="mz0">–</div>'}`; }
function mobTabs(sh, u) {
  const mob = u && u.side === 'B', tl = $('#tl');
  sh.classList.toggle('mt', !!mob);
  if (!mob) { if (tl.classList.contains('mhide')) { tl.classList.remove('mhide'); map.invalidateSize(); } return; }
  const b = sh.querySelector('.sh-b'), have = new Set(['info']);
  { const sw = b.querySelector(':scope>.swr'); if (sw) sw.remove(); }
  { const fr = b.querySelector(':scope>.row [data-u="fhr"]'), st = b.querySelector(':scope>.sec>h4[data-fold="Status"]'); if (fr && st) { const row = fr.closest('.row'); row.classList.add('mt-st'); st.parentNode.after(row); } const dl = b.querySelector('[data-delunit]'); if (dl) { const r = dl.closest('.row'); r.classList.add('mt-st'); b.appendChild(r); } }
  [...b.children].forEach(el => { const f = el.querySelector(':scope>h4[data-fold]'); const k = f ? MT_OF[f.dataset.fold] || 'info' : el.classList.contains('mt-st') ? 'st' : el.classList.contains('links') ? 'x' : 'info'; el.dataset.mt = k; have.add(k); if (f) el.classList.remove('shut'); });
  K.mt = K.task ? 'zeit' : 'st';
  { const LK = K.mt === 'st' && !K.task ? 'kraft' : '', SK = LK && b.querySelector('.stk'); if (SK) { SK.dataset.full = LK; SK.classList.add('stk-go'); } if (LK && !SK) (b.querySelector('.stk-h') || b).insertAdjacentHTML(b.querySelector('.stk-h') ? 'beforeend' : 'afterbegin', `<button class="mt-full" data-full="${LK}" title="Ganze Seite"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg></button>`); }
  if (K.mt === 'zeit' && !K.task) { const z = document.createElement('div'); z.className = 'mzl'; z.dataset.mt = 'zeit'; z.innerHTML = mzList(u); b.insertBefore(z, b.querySelector('[data-mt="zeit"]') || null); const of = b.querySelector(':scope>.sec.offen'); if (of) { const f = z.querySelector('.mzf'); if (f) f.after(of); else z.prepend(of); } }
  [...b.children].forEach(el => el.classList.toggle('mt-on', el.dataset.mt === K.mt));
  sh.classList.toggle('tlm', K.mt === 'zeit' && !K.task);
  if (MOB()) { FKR().classList.toggle('mfull', !!K.task); FKR().classList.toggle('mzeit', K.mt === 'zeit'); }
  const hide = MOB(); if (tl.classList.contains('mhide') !== hide) { tl.classList.toggle('mhide', hide); map.invalidateSize(); }
}
/* Zeitleisten: eigener Verband und Unterstellte vertikal nebeneinander, nur Tätigkeit */
const zlOn = () => localStorage.getItem('fkZl') === '1', ZL_TOG = () => `<button class="zl-tog${zlOn() ? ' on' : ''}" data-zltog="1" title="Zeitleisten"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 3v18M12 3v18M18 3v18"/><path d="M4.5 6h3M10.5 9h3M16.5 5h3M4.5 13h3M10.5 15h3M16.5 12h3" stroke-width="3"/></svg></button>`;
function zlBlock(u, T) {
  const cols = [u, ...kids(u.id).filter(x => x.side === 'B')], H = 12, W0 = Math.floor((T - 60) / 60) * 60, W1 = W0 + H * 60, Y = m => ((m - W0) / (W1 - W0) * 100).toFixed(2) + '%';
  const hh = m => pad2(Math.floor(((m % 1440) + 1440) % 1440 / 60));
  let ax = ''; for (let m = W0 + 60; m < W1; m += 120) ax += `<i style="top:${Y(m)}">${hh(m)}</i>`;
  const bars = c => tasksOf(c.id).filter(t => tAbs(t, 'bis') > W0 && tAbs(t, 'von') < W1).map(t => { const s = Math.max(W0, tAbs(t, 'von')), e = Math.min(W1, tAbs(t, 'bis')), act = tAbs(t, 'von') <= T && T < tAbs(t, 'bis');
    return `<button class="zl-t${act ? ' act' : ''}" data-tfull="${t.id}" style="--c:${katCol(t.kat)};top:${Y(s)};height:${((e - s) / (W1 - W0) * 100).toFixed(2)}%" title="${esc(t.von + '–' + t.bis + ' ' + (t.title || 'Auftrag'))}"><span>${esc(t.title || 'Auftrag')}</span></button>`; }).join('');
  const gc = `style="grid-template-columns:repeat(${cols.length},minmax(0,1fr))"`;
  return `<div class="zl"><div class="zl-hr"><span>${ZL_TOG()}</span><div class="zl-cs" ${gc}>${cols.map(c => `<div class="zl-h" title="${esc(c.name || '')}">${sigIcon(sigOf(c), 'Blau', 18)}<small>${esc(c.name || '')}</small></div>`).join('')}</div></div><div class="zl-bd"><div class="zl-a">${ax}</div><div class="zl-cs zl-g" ${gc}>${ax.replace(/<i ([^>]*)>\d\d<\/i>/g, '<em $1></em>')}${cols.map(c => `<div class="zl-c">${bars(c)}</div>`).join('')}<b class="zl-now" style="top:${Y(T)}"></b></div></div></div>`; }
/* Status in der Lage nur als Kreis (09.12.2026, Joshua): Zeitplan per kleinem Knopf */
const RS_IC = { z: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  k: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="6.5" r="3.5"/><circle cx="5.5" cy="17" r="3.5"/><circle cx="18.5" cy="17" r="3.5"/></svg>',
  e: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>' };
function ringSheet(u, T) {
  const LK = u.kind === 'kp' ? 'kp' : u.kind, LI = u.kind === 'kp' ? 'kp' : u.id, R = lstEval(LK, LI), P = K.rgP || '', own = u.id === roleUid();
  const ok = R.auf ? R.aufOk : null, b = (k, t) => `<button class="rs-b${P === k ? ' on' : ''}${k === 'z' && ok === false ? ' no' : ''}" data-rgp="${k}" title="${t}">${RS_IC[k]}</button>`;
  let h = `<div class="rs"><b id="sh-name" hidden>${esc(u.name)}</b><div class="rs-r" data-full="kraft" title="${esc(u.name)}: Status im Vollbild">${lstRing(LK, LI, { px: MOB() ? 200 : 270 })}</div>
    <div class="rs-bar">${b('z', 'Zeitplan')}${own ? '' : `<button class="rs-b" data-sgtog="1" title="Signatur bearbeiten">${RS_IC.e}</button>`}<button class="rs-b" id="sh-x" title="Schliessen">✕</button></div>`;
  { const ch = kids(u.id).filter(x => x.side === 'B' && (x.kind === 'zug' || x.kind === 'gr')); /* direkt Unterstellte immer nebeneinander, Grösse passt sich an (Joshua 11.12.2026) */
    if (ch.length) { const W = MOB() ? Math.min(innerWidth, 420) - 24 : 380, px = Math.max(54, Math.min(MOB() ? 96 : 116, Math.floor((W - (ch.length - 1) * 6) / ch.length) - 8));
      h += `<div class="rs-k">${ch.map(x => `<button class="rs-kb" data-sel="${x.id}" title="${esc(x.name)}"><b>${esc(x.name)}</b>${lstRing(x.kind, x.id, { px })}</button>`).join('')}</div>`; } }
  if (P === 'z') h += `<div class="rs-p rs-pz">${R.auf ? lstAuf(R, { tfull: 1 }) : ''}${zlBlock(u, T)}</div>`;
  return h + '</div>'; }
function renderSheet() {
  if (document.body.classList.contains('fk-setov') && !K.set && !K.help) ovClose();
  if (K.newSide && !K.sel) map.doubleClickZoom.disable(); else if (K.mode !== 'draw') map.doubleClickZoom.enable();
  const sh = $('#sheet'), u = K.sel && U(K.sel);
  sh.classList.remove('mt', 'rgonly'); { const f = FKR(), was = f.classList.contains('mfull') + f.classList.contains('mzeit'); f.classList.remove('mfull', 'mzeit'); if (was) setTimeout(() => map.invalidateSize(), 0); }
  if (!u && K.drw && !K.mode) { const h = drawSheet(); if (h) { sh.hidden = false; sh.innerHTML = h; return; } }
  if (!u && K.print) { sh.hidden = false; sh.innerHTML = printSheet(); prRect(); prLater(); return; }
  if (!u && K.set) { sh.hidden = false; sh.innerHTML = setSheet(); return; }
  if (!u && K.help) { sh.hidden = false; sh.innerHTML = helpSheet(); return; }
  if (!u && K.drawPal && !K.mode) { sh.hidden = false; sh.innerHTML = drawPalSheet(); return; }
  if (!u && K.newSide && !K.mode) { sh.hidden = false; const R = K.newSide === 'R';
    sh.innerHTML = `<button class="sh-x fl-x" id="np-x">✕</button><div class="sh-b fl-b">${sigEditor(K.tpl, K.newSide)}</div>`; return; }
  if (!u && $('#tl').classList.contains('mhide')) { $('#tl').classList.remove('mhide'); setTimeout(() => map.invalidateSize(), 0); }
  if (u && u.side !== 'B') mobTabs(sh, null);
  if (!u) { sh.hidden = true; sh.innerHTML = ''; document.body.classList.remove('shopen'); return; }
  sh.hidden = false;
  const st = u.side === 'B' ? stat(u) : null, k = kids(u.id), T = nowAbs();
  if (u.side === 'B' && !K.task && !K.sgOpen) { sh.innerHTML = ringSheet(u, T); sh.classList.add('rgonly'); document.body.classList.add('shopen'); if ($('#tl').classList.contains('mhide')) { $('#tl').classList.remove('mhide'); setTimeout(() => map.invalidateSize(), 0); } return; }
  const own = u.id === roleUid(), canDel = u.side === 'R', ico = sigIcon(sigOf(u), u.side === 'R' ? (u.partei || 'Rot') : 'Blau', 44);
  let h = `<div class="sh-h"><span class="sh-ico">${ico}</span><div class="sh-nm">${u.side === 'B' ? `<b class="sh-nmt" id="sh-name">${esc(u.name)}</b>` : ''}</div>${own ? '' : `<button class="sh-x sh-sg${K.sgOpen ? ' on' : ''}" data-sgtog="1" title="Signatur bearbeiten"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></button>`}${canDel ? `<button class="sh-x sh-del" data-delunit="1" title="${u.side === 'R' ? 'Löschen' : 'Verband löschen'}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg></button>` : ''}<button class="sh-x" id="sh-x" title="Schliessen">✕</button></div>${!own && K.sgOpen ? `<div class="sg-ed">${sigEditor(sigOf(u), u.side === 'R' && u.partei && u.partei !== 'Rot' ? u.partei : u.side)}</div>` : ''}<div class="sh-b">`;
  h += `${u.side === 'B' ? `<div class="swr">${['', ...ZCOL].map(c => `<button class="sw${(u.color || '') === c ? ' on' : ''}" data-col="${c}" style="--c:${c || colOf(U(u.parent))}" title="${c ? '' : 'wie übergeordnet'}">${c ? '' : '↑'}</button>`).join('')}</div>` : ''}<div class="row"></div>`;
  if (u.side === 'B') {
    { const tl = tasksOf(u.id).slice().sort((x, y) => tAbs(x, 'von') - tAbs(y, 'von')), tn = tl.find(t => tAbs(t, 'von') <= T && T < tAbs(t, 'bis'));
      const befS = id => (D.befehle || []).some(r => r.id === 'bef|' + id && r.ap && r.ap.fin) ? `<span class="stc-bef" data-befopen="${id}">${BEF_IC}Befehl</span>` : '';
      const card = (t, lb, nx) => t ? `<button class="stc${nx ? ' nx' : ' now'}" style="--c:${colOf(u)}" data-tfull="${t.id}"><small>${lb}</small><b>${esc(t.title || 'Auftrag')}</b><span>${nx && t.day !== V.day ? esc(fmtDay(t.day)) + ' · ' : ''}${esc(t.von)}–${esc(t.bis)}${t.ort ? ' · ' + esc(t.ort) : ''}</span>${(D.befehle || []).some(r => r.id === 'bef|' + t.id && r.ap && r.ap.fin) ? `<span class="stc-bef" data-befopen="${t.id}">${BEF_IC}Befehl</span>` : ''}</button>` : '';
      const sysx = Object.entries(st.sys);
      h += `<div class="sec stv${shut('Status')}"><h4 data-fold="Status"><span>Status</span></h4>${u.parent && U(u.parent) ? `<button class="li up" data-sel="${u.parent}"><span>‹</span><span>${sigIcon(sigOf(U(u.parent)), 'Blau', 22)}</span><b>${esc(U(u.parent).name || '')}</b></button>` : ''}`;
      const LK = u.kind === 'kp' ? 'kp' : u.kind, LI = u.kind === 'kp' ? 'kp' : u.id, LR = lstEval(LK, LI);
      h += LR.auf ? lstAuf(LR, { tfull: 1, bef: befS(LR.auf.id) }) : card(tn, 'Jetzt', false);
      h += `<div class="stk">${lstBlock(LK, LI, (u.kind === 'zug' ? 'Z ' : '') + u.name, { tfull: 1, auf: false, px: 250 })}<div class="stk-h">${persShort(u)}</div>${sysx.length ? `<div class="stk-s">${sysx.map(([n, v]) => `<span class="${v === 'ausgefallen' ? 'ausg' : 'eing'}">${esc(n)}</span>`).join('')}</div>` : ''}`;
      h += '</div>';
      if (u.kind === 'gr') h += `<div class="chips sysg">${sysT().map(n => { const v = (u.sys || {})[n] || 'ok'; return `<button class="chip ${v === 'ok' ? 'ok' : v === 'eingeschränkt' ? 'eing' : v === 'n/a' ? 'na' : 'ausg'}" data-sys="${n}"><i></i>${n}</button>`; }).join('')}</div><input class="sysbem" data-u="bem" value="${esc(u.bem || '')}" placeholder="Bemerkung Systeme">`;
      h += (zlOn() ? zlBlock(u, T) : (() => { const nx = tasksOf(u.id).filter(t => tAbs(t, 'von') > T).sort((a, b) => tAbs(a, 'von') - tAbs(b, 'von'))[0]; return `<div class="zl zl-off">${ZL_TOG()}${nx ? `<button class="zl-nx" data-tfull="${nx.id}" style="--c:${katCol(nx.kat)}"><small>${esc(nx.von)}</small><b>${esc(nx.title || 'Auftrag')}</b></button>` : ''}</div>`; })()) + '</div>'; }
    if (u.kind === 'gr') h += persSec(u);
    const ts = tasksOf(u.id).sort((a, b) => (a.day + a.von).localeCompare(b.day + b.von));
    h += `<div class="sec${shut('Aufträge')}"><h4 data-fold="Aufträge"><span>Aufträge</span><small>${ts.length || ''}</small></h4>${ts.map((t, i) => { const act = tAbs(t, 'von') <= T && T < tAbs(t, 'bis');
      if (K.task !== t.id) return `<button class="trow${act ? ' act' : ''}" style="--c:${colOf(u)}" data-tsel="${t.id}"><b>${esc(t.von)}–${esc(t.bis)}</b><span>${t.btr ? `<i class="btr" style="background:${btrCol(t.btr)}"></i>` : ''}${esc(t.title || 'Auftrag')}</span><small>${t.lat == null ? '📍?' : esc(t.ort || '')}</small></button>`;
      return `<div class="task${act ? ' act' : ''}" style="--c:${colOf(u)}"${K.task === t.id ? ' id="task-sel"' : ''}><input data-t="${t.id}|title" value="${esc(t.title)}" placeholder="Auftrag"><div class="row"><input type="date" data-t="${t.id}|day" value="${esc(t.day)}" style="flex:1"><input type="time" data-t="${t.id}|von" value="${esc(t.von)}"><input type="time" data-t="${t.id}|bis" value="${esc(t.bis)}"></div><div class="row"><select data-t="${t.id}|kat" style="flex:1">${KAT.map(([k]) => `<option${(t.kat || 'Ausbildung') === k ? ' selected' : ''}>${k}</option>`).join('')}</select><select data-t="${t.id}|btr" title="Betreuung" style="width:86px">${[['', 'Betr. –'], ...btrL().map(b => [b, b])].map(([k, l]) => `<option value="${esc(k)}"${(t.btr || '') === k ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>${t.btr ? `<button class="small" data-inv="${t.id}" title="Einladung an ${esc(t.btr)}">✉</button>` : ''}</div><div class="row"><label style="flex:1">Element${sel(t.unit, V.units.filter(x => x.side === 'B').map(x => [x.id, (x.kind === 'gr' ? U(x.parent).name + ' ' : '') + x.name]), `data-t="${t.id}|unit"`)}</label></div><input data-t="${t.id}|komp" value="${esc(t.komp || '')}" placeholder="Kompetenzen Nr, z.B. 45, 46-48"><input data-t="${t.id}|abh" value="${esc(t.abh || '')}" placeholder="Abhängig von / Auslöser"><input data-t="${t.id}|bem" value="${esc(t.bem || '')}" placeholder="Bemerkung"><div class="row"><input data-t="${t.id}|ort" value="${esc(t.ort || '')}" placeholder="Ort" style="flex:1"><button class="small${t.lat == null ? ' dark' : ''}" data-ort="${t.id}">${t.lat == null ? '📍 Ort setzen' : '📍'}</button><button class="small" data-duptask="${t.id}" title="Duplizieren">⧉</button><button class="small danger" data-deltask="${t.id}" title="Auftrag löschen">✕</button></div></div>`; }).join('')}</div>`;
    h += pendSec(u);
    if (u.side === 'B' && isBMr()) h += selSec(u);
    { const leaf = !k.length, d = leaf ? kompDone(u, T) : null, PA = leaf ? pers(u).filter(ausbP) : [], who = PA.find(p => p.id === K.kp), v = kompPct(u, T, STOFF(), who);
      const kst = o => { if (who) return [kompStP(u, who, o.nr, T, d), '']; if (!PA.length) return [kompSt(u, o.nr, T, d), '']; const S = PA.map(p => kompStP(u, p, o.nr, T, d)), np = S.filter(x => x === 'np').length, ok = S.filter(x => x === 'ok' || x === 'auto').length; return [np === S.length ? 'np' : ok && ok === S.length - np ? (S.includes('ok') ? 'ok' : 'auto') : ok ? 'part' : '', `${ok}/${S.length - np}`]; };
      h += `<div class="sec${shut('Kompetenz')}"><h4 data-fold="Kompetenz"><span>Kompetenz</span><small class="hbar">${kBar(v)}</small></h4><div class="big" title="${v}%">${kBar(v)}</div>${PA.length ? `<div class="chips"><button class="chip${!who ? ' on' : ''}" data-kpw="">ganze Gruppe</button>${PA.map(p => `<button class="chip${who === p ? ' on' : ''}" data-kpw="${p.id}">${esc(p.name ? p.name.split(' ')[0] : p.fkt || '–')} <small>${kompPct(u, T, STOFF(), p)}%</small></button>`).join('')}</div>` : ''}${KATS().map(kt => { const L = STOFF().filter(o => o.kat === kt), kv = kompPct(u, T, L, who);
        return leaf ? `<details class="kd"${(K.kOpen || {})[kt] ? ' open' : ''} data-kt="${esc(kt)}"><summary><span>${esc(kt)}</span>${kBar(kv)}</summary><div class="kc">${L.map(o => { const [st, cnt] = kst(o); return `<button class="kci k-${st || 'off'}" data-komp="${o.nr}" title="${esc(o.nr + ' ' + o.titel)}"><i></i><span><b>${o.nr}</b> ${esc(o.titel)}</span>${cnt ? `<small class="kcnt">${cnt}</small>` : ''}</button>`; }).join('')}</div></details>` : `<div class="kr" title="${kv}%"><span>${esc(kt)}</span>${kBar(kv)}</div>`; }).join('')}</div>`; }
  } else h += `<textarea class="r-bem" data-u="bem" rows="4" placeholder="Bemerkungen">${esc(u.bem || '')}</textarea>`;
  h += `</div>`;
  sh.innerHTML = h; document.body.classList.add('shopen'); mobTabs(sh, u);
  const ts = $('#task-sel'); if (ts) ts.scrollIntoView({ block: 'nearest' });
}
$('#sheet').addEventListener('click', ev => {
  { const mx = ev.target.closest('svg[data-kamx]'); if (mx) { const bb = mx.getBoundingClientRect(), vb = mx.viewBox.baseVal, P = 18, S = vb.width - 2 * P, x = (ev.clientX - bb.left) / bb.width * vb.width, y = (ev.clientY - bb.top) / bb.height * vb.height, r = kaR(mx.dataset.kamx);
    r.kann = Math.max(0, Math.min(100, Math.round((x - P) / S * 100))); r.will = Math.max(0, Math.min(100, Math.round((1 - (y - P) / S) * 100))); commit(); return; } }
  { const f = ev.target.closest('[data-fold]'); if (f) { K.shut = K.shut || {}; K.shut[f.dataset.fold] = !isShut(f.dataset.fold); f.parentNode.classList.toggle('shut'); return; } }
  const b = ev.target.closest('button'); if (!b) return;
  if (!K.sel && K.set && b.dataset.role) { const r = b.dataset.role; setRole(r); if (r !== '__gr' && mobDev()) { const fi = document.getElementById('file-import'); if (fi) fi.click(); } return; }
  if (!K.sel && K.print) { if (b.id === 'pr-x') { printClose(); renderSheet(); return; }
    if (b.dataset.prprod) { K.print.prod = b.dataset.prprod; renderSheet(); return; }
    if (b.dataset.prsc) { K.print.sc = +b.dataset.prsc; renderSheet(); return; }
    if (b.dataset.prwd) { const i = +b.dataset.prwd, sl = wkSel(), n = sl.includes(i) ? sl.filter(x => x !== i) : [...sl, i].sort(); if (!n.length) return; D.meta.wkDays = n.length === 7 ? [] : n; touch(); renderSheet(); return; }
    if (b.id === 'pr-go') { printGo(); } return; }
  if (!K.sel && K.help) { if (b.id === 'help-x') { K.help = false; renderSheet(); } return; }
  if (!K.sel && K.set) { if (b.id === 'set-x') { K.set = false; renderSheet(); return; }
    if (b.id === 'set-help') { K.set = false; K.help = true; renderSheet(); return; }
    if (b.id === 'set-prt') { K.set = false; printOpen(); return; }
    if (b.dataset.newall) { const n = document.getElementById('btn-new'); if (n) n.click(); return; }
    if (b.dataset.fs && window.FSYNC) { FSYNC[b.dataset.fs]().then(() => { if (K.set) renderSheet(); }); return; }
    if (b.dataset.badd) { K.btrNew = true; renderSheet(); setTimeout(() => { const e = document.querySelector('#fk [data-bk="new"]'); if (e) e.focus(); }, 30); return; }
    if (b.dataset.bdel != null) { const L = btrL().slice(), k = L[+b.dataset.bdel]; if (k && confirm('Betreuer «' + k + '» entfernen?')) { L.splice(+b.dataset.bdel, 1); V.btr = L; commit(); } return; } return; }
  if (!K.sel && K.drw) { const d = (V.draw || []).find(x => x.id === K.drw);
    if (b.id === 'dr-x') { K.drw = null; renderAll(); return; }
    if (b.id === 'dr-del' && d) { delDraw(d.id); K.drw = null; commit(); return; }
    if (d && b.dataset.dcol) { d.col = b.dataset.dcol; commit(); return; }
    if (d && d.typ === 'punkt') { if (b.dataset.ptpa) { d.partei = b.dataset.ptpa; commit(); return; } const g = sigApply(d.sig, b); if (g) { d.sig = g; commit(); } } return; }
  if (!K.sel && K.drawPal) { if (b.id === 'dp-x') { K.drawPal = false; renderSheet(); return; }
    if (b.dataset.dpi) { const [k, sub] = b.dataset.dpi.split('|'); if (FREE_TYP[k]) K.dpFree = k; try { let r = JSON.parse(localStorage.getItem('fkDpRecent') || '[]'); r = [b.dataset.dpi, ...r.filter(x => x !== b.dataset.dpi)].slice(0, 6); localStorage.setItem('fkDpRecent', JSON.stringify(r)); } catch (e) {} if (K.dtpl.typ !== k) K.dtpl.name = ''; K.dtpl.typ = k; if (k === 'pfeil') K.dtpl.pm = sub; if (k === 'punkt') K.dtpl.sig = normSig({ fn: sub }); renderSheet(); return; }
    if (b.dataset.dcol) { K.dtpl.col = b.dataset.dcol; renderSheet(); return; }
    if (b.dataset.ptpa) { K.dtpl.partei = b.dataset.ptpa; if (b.closest('.dp-pa') && K.dtpl.typ !== 'pfeil') { K.dtpl.typ = 'pfeil'; K.dtpl.pm = K.dtpl.pm || 'haupt'; K.dtpl.name = ''; } renderSheet(); return; }
    { const g = K.dtpl.typ === 'punkt' && sigApply(K.dtpl.sig, b); if (g) { K.dtpl.sig = g; renderSheet(); return; } }
    if (b.id === 'dp-go') { const t = K.dtpl; K.drawPal = false; K.dr = { typ: t.typ, col: t.col, ebene: t.ebene, pm: t.pm, partei: t.partei, name: '', sig: t.sig, pts: [] }; setMode('draw'); renderSheet(); renderDraw(); } return; }
  if (!K.sel && K.newSide) { if (b.id === 'np-x') { K.newSide = null; renderSheet(); return; } if (b.id === 'np-go') { K.tplName = ($('#np-name') || {}).value || ''; setMode(K.newSide); renderSheet(); return; }
    const g = sigApply(K.tpl, b); if (g) { K.tplName = ($('#np-name') || {}).value || ''; K.tpl = g; renderSheet(); } return; }
  const u = U(K.sel); if (!u) return;
  if (b.dataset.mzf != null) { K.mzf = b.dataset.mzf; renderSheet(); return; }
  if (b.dataset.mzd) { V.day = addDays(V.day, +b.dataset.mzd); renderAll(); return; }
  if (b.dataset.zltog) { localStorage.setItem('fkZl', zlOn() ? '0' : '1'); renderSheet(); return; }
  if (b.dataset.tfull) { K.full = { sel: K.sel, mt: 'st' }; document.body.classList.add('fk-full'); link('zeit:' + b.dataset.tfull); return; }
  if (b.dataset.mt && !K.task && /^(gl|zeit|komp|sel)$/.test(b.dataset.mt)) { K.full = { sel: K.sel, mt: 'st' }; document.body.classList.add('fk-full'); link(b.dataset.mt); return; }
  if (b.dataset.mt) { K.mt = b.dataset.mt; K.task = null; renderSheet(); $('#sheet .sh-b').scrollTop = 0; return; }
  if (b.id === 'sh-x') { K.sel = null; renderAll(); return; }
  if (b.dataset.rgp) { K.rgP = K.rgP === b.dataset.rgp ? '' : b.dataset.rgp; renderSheet(); return; }
  if (b.dataset.sgtog) { K.sgOpen = !K.sgOpen; renderSheet(); return; }
  { const g = sigApply(sigOf(u), b); if (g) { u.sig = g; u.size = g.size; K.sgOpen = true; commit(); return; } }
  if (b.dataset.step) { const [k, d] = b.dataset.step.split('|'); u[k] = Math.max(0, (+u[k] || 0) + +d); if (k === 'best' && u.ef > u.best) u.ef = u.best; if (k === 'ef' && u.ef > u.best) u.ef = u.best; commit(); return; }
  if (b.dataset.sys) { const n = b.dataset.sys, cyc = ['ok', 'eingeschränkt', 'ausgefallen', 'n/a']; u.sys = u.sys || {}; u.sys[n] = cyc[(cyc.indexOf(u.sys[n] || 'ok') + 1) % 4]; commit(); return; }
  if (b.dataset.sel) { select(b.dataset.sel); return; }
  if (b.dataset.komp) { const n = b.dataset.komp, PA = pers(u).filter(ausbP), who = PA.find(p => p.id === K.kp);
    if (who) ausbSet1(who.id, n, { '': 'ok', ok: 'np', np: '' }[ausbGet(who.id, n)]); else if (PA.length) { const all = PA.every(p => ausbGet(p.id, n) === 'ok'); PA.forEach(p => ausbSet1(p.id, n, all ? '' : 'ok')); } commit(); return; }
  if (b.dataset.col != null) { u.color = b.dataset.col; commit(); return; }
  if (b.dataset.kpw != null) { K.kp = b.dataset.kpw; renderSheet(); return; }
  if (b.dataset.pst) { ev.preventDefault(); const p = pers(u).find(x => x.id === b.dataset.pst), i = P_ST.findIndex(x => x[0] === (p.st || 'einsatzfähig')); p.st = P_ST[(i + 1) % P_ST.length][0]; commit(); return; }
  if (b.dataset.padd) { const p = addPers(u.id, { funktion: GR_FKT[pers(u).length] || 'AdA' }); K.pOpen = K.pOpen || {}; K.pOpen[p.id] = true; commit(); return; }
  if (b.dataset.pstd) { GR_FKT.forEach(f => addPers(u.id, { funktion: f, grad: f === 'Gfhr' ? 'Wm' : '' })); commit(); return; }
  if (b.dataset.pdel) { const p = pers(u).find(x => x.id === b.dataset.pdel); if (p && confirm('«' + pName(p) + '» entfernen?')) { delPers(p.id); commit(); } return; }
  if (b.dataset.pdadd) { D.pend.push(NEW({ id: 'pd' + uid(), text: '', wer: '', element: u.id, bis: '', prio: 'normal', erledigt: false })); commit(); setTimeout(() => { const i = [...document.querySelectorAll('[data-pd$="|txt"]')].pop(); if (i) i.focus(); }, 30); return; }
  if (b.dataset.pddel) { D.pend = D.pend.filter(x => x.id !== b.dataset.pddel); tombstone(b.dataset.pddel); commit(); return; }
  if (b.dataset.kamode) { K.kaMode = b.dataset.kamode; renderSheet(); return; }
  if (b.dataset.hkmode) { K.hkMode = b.dataset.hkmode; renderSheet(); return; }
  if (b.dataset.kaclr) { const r = kaR(b.dataset.kaclr); delete r.will; delete r.kann; commit(); return; }
  if (b.dataset.kaerg) { const [pid, e] = b.dataset.kaerg.split('|'), r = kaR(pid); r.g2erg = r.g2erg === e ? '' : e; commit(); return; }
  if (b.dataset.hkint) { const [pid, e] = b.dataset.hkint.split('|'), r = hkR(pid); r.int = r.int === e ? '' : e; if (r.int && r.int !== 'kein') r.rang = 1e6 + Date.now() % 1e6; commit(); return; }
  if (b.dataset.rkmv) { const [st, g, pid, d] = b.dataset.rkmv.split('|'); rkMove(st, g, pid, +d, u); return; }
  if (b.dataset.duptask) { const t0 = V.tasks.find(x => x.id === b.dataset.duptask); if (t0) { const c = NEW(Object.assign({}, t0.__t, { id: 't' + uid() })); D.termine.push(c); K.task = c.id; commit(); } return; }
  if (b.dataset.addkid) { const ord = SIZES.map(x => x[0]), sz = ord[Math.max(0, ord.indexOf(sizeOf(u)) - 1)], n = kids(u.id).length + 1;
    const c = { id: 'u' + uid(), name: (sz === 'gr' ? 'Gruppe ' : sz === 'zug' ? 'Zug ' : 'Element ') + n, side: 'B', size: sz, sig: Object.assign(normSig(sigOf(u)), { size: sz, bez: '', vgs: '', mods: sigOf(u).mods.filter(m => m !== 'kpfix' && m !== 'kpmob' && m !== 'stabf') }), parent: u.id, lat: u.lat, lng: u.lng, best: sz === 'trp' ? 4 : 10, ef: sz === 'trp' ? 4 : 10, sys: {}, bem: '', color: '' };
    addUnit(c); K.exp[u.id] = true; commit(); return; }
  if (b.dataset.addtask) { const s = Math.round(K.t / 15) * 15; const t = { id: 't' + uid(), unit: u.id, title: '', day: V.day, von: fmtMin(s), bis: fmtMin(Math.min(s + 60, 1439)), lat: null, lng: null, ort: '' };
    if (!addTask(t)) return; K.task = t.id; commit(); setMode('ort'); return; }
  if (b.dataset.ort) { K.task = b.dataset.ort; setMode('ort'); if (window.innerWidth < 700) { $('#sheet').hidden = true; } return; }
  if (b.dataset.tsel) { const t = V.tasks.find(x => x.id === b.dataset.tsel); if (t) { V.day = t.day; K.t = toMin(t.von); K.task = t.id; renderAll(); if (t.lat != null) map.panTo([t.lat, t.lng]); } return; }
  if (b.dataset.goto) { const t = V.tasks.find(x => x.id === b.dataset.goto); if (t) { V.day = t.day; K.t = toMin(t.von); K.task = t.id; renderAll(); if (t.lat != null) map.panTo([t.lat, t.lng]); } return; }
  if (b.dataset.deltask) { delTask(b.dataset.deltask); commit(); return; }
  if (b.dataset.delunit) { if (!confirm('«' + u.name + '» ' + (u.side === 'R' ? '' : 'mit allen unterstellten Verbänden, Personal und Aufträgen ') + 'löschen?')) return; delUnit(u); K.sel = null; commit(); return; }
});
$('#sheet').addEventListener('toggle', ev => { const d = ev.target;
  if (d.classList && d.classList.contains('pr')) { (K.pOpen = K.pOpen || {})[d.dataset.pid] = d.open; return; }
  if (d.dataset && d.dataset.kap) { const was = !!(K.kaOpen || {})[d.dataset.kap]; (K.kaOpen = K.kaOpen || {})[d.dataset.kap] = d.open; if (d.open && !was) renderSheet(); return; } if (d.dataset && d.dataset.kt) { K.kOpen = K.kOpen || {}; K.kOpen[d.dataset.kt] = d.open; } if (d.classList && d.classList.contains('sg-det')) K.sgOpen = d.open; }, true);
$('#sheet').addEventListener('change', ev => { const t = ev.target;
  if (!K.sel && K.drw && t.dataset.d) { const d = (V.draw || []).find(x => x.id === K.drw); if (d) { d[t.dataset.d] = t.value; commit(); } return; }
  if (!K.sel && K.drawPal && t.dataset.dp) { K.dtpl[t.dataset.dp] = t.value; return; }
  if (t.dataset.bk != null) { const L = btrL().slice(), v = t.value.trim().toUpperCase(), M = Object.assign({}, D.meta.btrMail || {});
    if (t.dataset.bk === 'new') { K.btrNew = false; if (v && !L.includes(v)) L.push(v); }
    else { const i = +t.dataset.bk, o = L[i]; if (!v) L.splice(i, 1); else if (!L.includes(v)) { L[i] = v; if (M[o]) { M[v] = M[o]; delete M[o]; } } }
    V.btr = L; D.meta.btrMail = M; D.meta.upd = new Date().toISOString(); commit(); if (t.dataset.bk === 'new' && v) setTimeout(() => { const e = document.querySelector(`#fk [data-bm="${v}"]`); if (e) e.focus(); }, 30); return; }
  if (t.dataset.bm) { D.meta.btrMail = Object.assign({}, D.meta.btrMail || {}, { [t.dataset.bm]: t.value.trim() }); D.meta.upd = new Date().toISOString(); commit(); return; }
  if (!K.sel && K.set && t.dataset.set) { const k = t.dataset.set; if (k === 'layer') { D.meta.karteLayer = t.value; TILE.setUrl(tileUrl()); commit(); return; } if (k === 'sysT' || k === 'btr') V[k] = t.value.split(',').map(x => x.trim()).filter(Boolean); else V[k] = +t.value; if (k === 'opac') TILE.setOpacity(V.opac / 100); commit(); return; }
  if (!K.sel && K.newSide && t.dataset.sgf) { K.tpl = normSig(Object.assign(K.tpl, { [t.dataset.sgf]: t.value })); return; }
  const u = U(K.sel); if (!u) return;
  if (t.dataset.p) { const [id, k] = t.dataset.p.split('|'), p = pers(u).find(x => x.id === id); if (p) { p[k] = t.value; commit(); } return; }
  if (t.dataset.pmove) { const p = pers(u).find(x => x.id === t.dataset.pmove), g = U(t.value); if (p && g && g !== u) { p.gruppeId = g.id; commit(); } return; }
  if (t.dataset.pd) { const [id, k] = t.dataset.pd.split('|'), x = (V.pend || []).find(y => y.id === id); if (x) { x[k] = t.value; if (k === 'txt') try { pendTermin(x.__t); } catch (e) {} commit(); } return; }
  if (t.dataset.pdok) { const x = (V.pend || []).find(y => y.id === t.dataset.pdok); if (x) { x.st = t.checked ? 'erledigt' : 'offen'; commit(); } return; }
  if (t.dataset.ka) { const [pid, k] = t.dataset.ka.split('|'); kaR(pid)[k] = t.type === 'checkbox' ? t.checked : t.value; commit(); return; }
  if (t.dataset.hkf) { const [pid, k] = t.dataset.hkf.split('|'); hkR(pid)[k] = t.value; commit(); return; }
  if (t.dataset.kagr) { K.kaGr = t.checked; renderSheet(); return; }
  if (t.dataset.sgf) { const g = sigOf(u); g[t.dataset.sgf] = t.value; u.sig = normSig(g); commit(); return; }
  if (t.dataset.u) { let v = t.type === 'checkbox' ? t.checked : t.value; if (t.dataset.u === 'best' || t.dataset.u === 'ef') { v = Math.max(0, parseInt(v) || 0); } u[t.dataset.u] = v; if (u.ef > u.best) u.ef = u.best; commit(); return; }
  if (t.dataset.t) { const [id, k] = t.dataset.t.split('|'), tk = V.tasks.find(x => x.id === id); if (tk) { tk[k] = t.type === 'checkbox' ? t.checked : t.value; if (k === 'day' && t.value) V.day = t.value; if (k === 'unit' && U(t.value)) K.sel = t.value; commit(); } } });

/* ---------------- Zeitleiste ---------------- */
function lanes() { const u = K.sel && U(K.sel); if (!u || u.side !== 'B') return [];
  if (u.kind === 'kp') { const out = [], add = (x, lv) => { out.push({ u: x, lv }); kids(x.id).filter(k => k.side === 'B').forEach(k => add(k, lv + 1)); }; add(u, 0); return out; }
  const p = U(u.parent); return [...(p ? [{ u: p, lv: 0 }] : []), { u, lv: p ? 1 : 0 }, ...kids(u.id).map(k => ({ u: k, lv: p ? 2 : 1 }))]; }
const TX = m => (m - H0 * 60) / ((H1 - H0) * 60) * 100;
function renderTL() {
  const tl = $('#tl'), day0 = Date.parse(V.day + 'T00:00') / 60000;
  let hrs = '', grid = ''; for (let h = H0; h < H1; h++) { hrs += `<div class="tl-h" style="left:${TX(h * 60)}%">${h % 2 ? '' : pad(h)}</div>`; grid += `<div class="tl-h" style="left:${TX(h * 60)}%"></div>`; }
  let h = `<div class="tl-bar"><button class="ib" id="d-prev">‹</button><div class="day">${innerWidth < 700 ? fmtDay(V.day).slice(0, 9) : fmtDay(V.day)}</div><button class="ib" id="d-next">›</button><input type="date" id="d-pick" value="${V.day}"><button class="ib" id="play" title="Abspielen">${K.play ? '❚❚' : '▶'}</button><input type="range" id="t-rng" list="t-snp" min="${H0 * 60}" max="${H1 * 60}" step="5" value="${K.t}"><datalist id="t-snp">${tSnaps().map(s => `<option value="${s}">`).join('')}</datalist></div>`;
  h += `<div class="tl-body"><div class="tl-row tl-head"><div class="tl-lbl"></div><div class="tl-trk" id="t-ruler">${hrs}<div class="tl-now" style="left:${TX(K.t)}%"></div></div></div>`;
  const LN = lanes(); h += LN.length ? '' : '<div class="tl-empty"></div>'; $('#tl').classList.toggle('bare', !LN.length);
  LN.forEach(({ u, lv }) => { const st = stat(u), c = colOf(u);
    const ts = tasksOf(u.id).filter(t => t.day === V.day || t.day === addDays(V.day, -1) || (t.bisDatum && t.day < V.day && t.bisDatum >= V.day));
    const bars = ts.map(t => { const s = tAbs(t, 'von') - day0, e = tAbs(t, 'bis') - day0; if (e <= H0 * 60 || s >= H1 * 60) return '';
      return `<div class="tl-t${K.task === t.id ? ' sel' : ''}" data-tt="${t.id}" style="--c:${c};left:${TX(Math.max(s, H0 * 60))}%;width:calc(${TX(Math.min(e, H1 * 60)) - TX(Math.max(s, H0 * 60))}% - 1px)" title="${esc(t.von + '–' + t.bis + ' ' + t.title + (t.ort ? ' · ' + t.ort : ''))}"><i class="rz l" data-rz="von"></i><span class="tt-x">${t.btr ? `<b class="btr" style="background:${btrCol(t.btr)}" title="Betreuung ${esc(t.btr)}"></b>` : ''}${t.kat && t.kat !== 'Ausbildung' ? `<b class="kat" style="background:${katCol(t.kat)}" title="${esc(t.kat)}"></b>` : ''}${esc(t.title || '…')}</span><i class="rz r" data-rz="bis"></i></div>`; }).join('');
    const mv = ts.filter(t => t.lat != null).sort((a, b) => toMin(a.von) - toMin(b.von)).map((t, i, A) => { const s = tAbs(t, 'von') - day0, pe = i ? tAbs(A[i - 1], 'bis') - day0 : s - 60, d = Math.min(60, s - pe); return d > 0 ? `<div class="tl-t mv" style="--c:${c};left:${TX(s - d)}%;width:${TX(s) - TX(s - d)}%"></div>` : ''; }).join('');
    h += `<div class="tl-row"><div class="tl-lbl${K.sel === u.id ? ' sel' : ''}" data-sel="${u.id}" style="padding-left:${4 + lv * 8}px"><span class="dot" style="background:${c}"></span><span style="overflow:hidden;text-overflow:ellipsis">${esc(u.name)}</span><span class="amp amp-${st.amp}" style="width:8px;height:8px;margin-left:auto"></span></div><div class="tl-trk" data-lane="${u.id}">${grid}${mv}${bars}<div class="tl-now" style="left:${TX(K.t)}%"></div></div></div>`; });
  tl.innerHTML = h + '</div>';
  const sel = tl.querySelector('.tl-lbl.sel'); if (sel) sel.scrollIntoView({ block: 'nearest' });
}
function setT(m, light) { K.t = Math.max(H0 * 60, Math.min(H1 * 60, Math.round(m))); const r = $('#t-rng'); if (r && +r.value !== K.t) r.value = K.t;
  document.querySelectorAll('.tl-now').forEach(n => n.style.left = TX(K.t) + '%'); renderClock(); if ((D.lage || []).some(l => l.apab) || (D.linien || []).some(l => l.apab)) { build(); renderDraw(); } renderMap(!light); if (!light) { renderSheet(); renderLy(1); } }
function toNow(quiet) { const d = new Date(); if (V.day !== todayISO()) V.day = todayISO(); K.t = d.getHours() * 60 + d.getMinutes(); if (!quiet) renderAll(); }
setInterval(() => { const f = FKR(); if (!f || f.hidden || f.classList.contains('tlo') || K.play || V.day !== todayISO()) return; const d = new Date(), m = d.getHours() * 60 + d.getMinutes(); if (m !== K.t) { K.t = m; renderClock(); renderMap(); } }, 30000);
function renderClock() { const fd = fmtDay(V.day), sp = fd.indexOf(' '), ck = $('#clock'); ck.innerHTML = `<span class="ck-d"><span class="ck-wd">${fd.slice(0, sp + 1)}</span>${fd.slice(sp + 1)}</span><span class="ck-t">${fmtMin(K.t)}</span>`;
  const d = new Date(), nn = V.day !== todayISO() || Math.abs(K.t - (d.getHours() * 60 + d.getMinutes())) > 2; ck.classList.toggle('notnow', nn); const nb = $('#ck-now'); if (nb) nb.hidden = !nn; wxUpd(); }
/* Zeitregler rastet bei Terminbeginnen ein (±10 min) */
const tSnaps = () => [...new Set((V.tasks || []).filter(x => x.day === V.day && x.von).map(x => toMin(x.von)))];
const tSnap = m => { let b = m, bd = 11; tSnaps().forEach(s => { const dd = Math.abs(s - m); if (dd < bd) { bd = dd; b = s; } }); return b; };
{ const tl = document.createElement('div'); tl.className = 'topleft'; $('#app').appendChild(tl); 
  const ck = $('#clock'), hd = $('#app>header'), pop = document.createElement('div'); pop.className = 'ckpop'; $('#app').appendChild(pop); pop.append($('#tl'));
  ck.classList.add('ib'); hd.insertBefore(ck, $('#add-b'));
  const nb = document.createElement('button'); nb.id = 'ck-now'; nb.className = 'ib'; nb.title = 'Jetzt'; nb.hidden = true; nb.textContent = 'Jetzt'; hd.insertBefore(nb, $('#add-b'));
  nb.addEventListener('click', ev => { ev.stopPropagation(); const f = FKR(); f.classList.remove('tlo'); pop.classList.remove('ck-d', 'ck-t'); ck.dataset.m = ''; stopPlay(); toNow(); map.invalidateSize(); renderTL(); });
  const place = () => { const a = $('#app').getBoundingClientRect(), c = ck.getBoundingClientRect(), h = hd.getBoundingClientRect(), t = pop.classList.contains('ck-t'); pop.style.top = Math.round(h.bottom - a.top + 6) + 'px'; pop.style.left = Math.round((t ? h.left : c.left) - a.left) + 'px'; pop.style.width = t ? Math.round(h.width) + 'px' : ''; };
  addEventListener('resize', () => { if (FKR().classList.contains('tlo')) place(); });
  map.on('click', () => { const f = FKR(); if (!f.classList.contains('tlo')) return; f.classList.remove('tlo'); pop.classList.remove('ck-d', 'ck-t'); ck.dataset.m = ''; stopPlay(); toNow(); map.invalidateSize(); renderTL(); });
  ck.addEventListener('click', ev => { ev.stopPropagation(); const f = FKR(), md = ev.target.closest('.ck-d') ? 'd' : 't', open = f.classList.contains('tlo'), same = pop.classList.contains('ck-' + md);
    if (open && same) { f.classList.remove('tlo'); pop.classList.remove('ck-d', 'ck-t'); ck.dataset.m = ''; stopPlay(); toNow(); }
    else { f.classList.add('tlo'); pop.classList.remove('ck-d', 'ck-t'); pop.classList.add('ck-' + md); ck.dataset.m = md; place(); }
    map.invalidateSize(); renderTL(); }); }
/* Wetter (nur online): Tagesmittel und Witterung des gezeigten Tags an der Kartenmitte, Open-Meteo */
const WX = { c: {}, k: '', t: 0 };
const WXI = (() => { const cl = y => `<path d="M7 ${18 - y}h10a3.5 3.5 0 0 0 .3-7A5.5 5.5 0 0 0 6.6 ${12.2 - y} 3 3 0 0 0 7 ${18 - y}z"/>`;
  return { sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    part: '<circle cx="8" cy="8" r="3"/><path d="M8 2v1.5M2 8h1.5M3.8 3.8l1 1M12.2 3.8l-1 1"/>' + cl(-1), cloud: cl(0), fog: '<path d="M4 8h16M6 12h12M4 16h16M7 20h10"/>',
    rain: cl(3) + '<path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/>', snow: cl(3) + '<path d="M8 18.5v.1M12 20.5v.1M16 18.5v.1M10 22v.1M14 22v.1" stroke-width="2.6"/>',
    storm: cl(3) + '<path d="M12.5 16l-2 3h3l-2 3.5"/>' }; })();
const wxKind = c => c <= 1 ? 'sun' : c === 2 ? 'part' : c === 3 ? 'cloud' : c < 50 ? 'fog' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'snow' : c >= 95 ? 'storm' : 'rain';
function wxShow() { const el = document.getElementById('wx'); if (!el) return; const w = navigator.onLine !== false && WX.c[WX.k];
  if (!w) { el.hidden = true; return; } const r = v => Math.round(v);
  el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${WXI[wxKind(w.c)]}</svg><b>${r(w.m)}°</b>`;
  el.title = `Ø ${r(w.m)}° · ${r(w.lo)}…${r(w.hi)}°` + (w.f != null ? ` · gefühlt ${r(w.f)}°` : '') + (w.p != null ? ` · ${Math.round(w.p * 10) / 10} mm` : '') + (w.v != null ? ` · Wind ${r(w.v)} km/h` : ''); el.hidden = false; }
function wxUpd() { if (!document.getElementById('wx')) return; const off = (new Date(V.day + 'T12:00') - new Date(todayISO() + 'T12:00')) / 864e5;
  if (navigator.onLine === false || !(off >= -90 && off <= 15)) { WX.k = ''; wxShow(); return; }
  const c = map.getCenter(), la = c.lat.toFixed(1), lo = c.lng.toFixed(1), k = V.day + '|' + la + '|' + lo; if (Date.now() - WX.t > 18e5) { WX.c = {}; WX.t = Date.now(); }
  WX.k = k; if (WX.c[k] !== undefined) { wxShow(); return; } WX.c[k] = null; wxShow();
  fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&daily=weather_code,temperature_2m_mean,temperature_2m_min,temperature_2m_max,apparent_temperature_mean,precipitation_sum,wind_speed_10m_max&timezone=auto&start_date=${V.day}&end_date=${V.day}`, { signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined })
    .then(r => r.ok ? r.json() : null).then(j => { const d = j && j.daily, g = n => d && d[n] && d[n][0] != null ? +d[n][0] : null; if (!d) { delete WX.c[k]; wxShow(); return; }
      const lo2 = g('temperature_2m_min'), hi = g('temperature_2m_max'), m = g('temperature_2m_mean') ?? (lo2 != null && hi != null ? (lo2 + hi) / 2 : null);
      WX.c[k] = m == null ? null : { m, lo: lo2 ?? m, hi: hi ?? m, c: g('weather_code') ?? 3, f: g('apparent_temperature_mean'), p: g('precipitation_sum'), v: g('wind_speed_10m_max') }; wxShow(); })
    .catch(() => { delete WX.c[k]; wxShow(); }); }
{ const w = document.createElement('span'); w.id = 'wx'; w.className = 'ib'; w.hidden = true; $('#app>header').insertBefore(w, $('#ck-now'));
  addEventListener('online', wxUpd); addEventListener('offline', wxShow); map.on('moveend', wxUpd); }
$('#tl').addEventListener('input', ev => { if (ev.target.id === 't-rng') setT(tSnap(+ev.target.value), true); });
$('#tl').addEventListener('change', ev => { if (ev.target.id === 't-rng') setT(tSnap(+ev.target.value)); if (ev.target.id === 'd-pick' && ev.target.value) { V.day = ev.target.value; save(); renderAll(); fit(true); } });
$('#tl').addEventListener('click', ev => {
  const b = ev.target.closest('button,[data-tt],[data-sel]'); if (!b) return;
  if (b.id === 'd-prev' || b.id === 'd-next') { V.day = addDays(V.day, b.id === 'd-prev' ? -1 : 1); save(); renderAll(); fit(true); return; }
  if (b.id === 'play') { togglePlay(); return; }
  if (b.dataset.tw) { K.exp[b.dataset.tw] = !K.exp[b.dataset.tw]; renderTL(); renderMap(); return; }
  if (b.dataset.tt) { if (K.noClick) { K.noClick = false; return; } const t = V.tasks.find(x => x.id === b.dataset.tt); K.sel = t.unit; K.task = t.id; renderAll(); if (t.lat != null) map.panTo([t.lat, t.lng]); return; }
  if (b.dataset.sel) { select(b.dataset.sel); const p = posAt(U(b.dataset.sel), nowAbs()); map.panTo([p.lat, p.lng]); }
});
/* Zeit ziehen auf der Skala; Doppelklick / langes Drücken in einer Zeile = neuer Auftrag */
$('#tl').addEventListener('pointerdown', ev => {
  const bar = ev.target.closest('[data-tt]');
  if (bar) { const rz = ev.target.dataset.rz, touch = ev.pointerType !== 'mouse';
    const t = V.tasks.find(x => x.id === bar.dataset.tt), trk = bar.parentElement.getBoundingClientRect(), pxm = trk.width / ((H1 - H0) * 60), x0 = ev.clientX, y0 = ev.clientY, s0 = toMin(t.von), e0 = toMin(t.bis) <= s0 ? toMin(t.bis) + 1440 : toMin(t.bis); let moved = false, ns = s0, ne = e0, live = !touch || !!rz, tgt = null, lp = null;
    const noScroll = e => { if (live) e.preventDefault(); };
    const laneAt = (x, y) => { const el = document.elementFromPoint(x, y), row = el && el.closest('.tl-row'); return row && row.querySelector('.tl-trk[data-lane]'); };
    const start = () => { live = true; bar.classList.add('drag'); if (navigator.vibrate) try { navigator.vibrate(15); } catch (e) {} };
    if (!live) lp = setTimeout(start, 350); else { ev.preventDefault(); try { bar.setPointerCapture(ev.pointerId); } catch (e) {} if (!rz) bar.classList.add('drag'); }
    const mv = e => { if (!live) { if (Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 8) { clearTimeout(lp); cl(); } return; }
      const d = Math.round((e.clientX - x0) / pxm / 5) * 5; if (!moved && Math.abs(e.clientX - x0) < 4 && Math.abs(e.clientY - y0) < 4) return; moved = true;
      if (rz === 'von') ns = Math.min(s0 + d, e0 - 15); else if (rz === 'bis') ne = Math.max(e0 + d, s0 + 15); else { ns = s0 + d; ne = e0 + d;
        bar.style.pointerEvents = 'none'; const ln = laneAt(e.clientX, e.clientY); bar.style.pointerEvents = '';
        if (tgt) tgt.parentElement.classList.remove('drop'); tgt = ln && ln.dataset.lane !== t.unit ? ln : null; if (tgt) tgt.parentElement.classList.add('drop');
        bar.style.transform = `translateY(${e.clientY - y0}px)`; }
      bar.style.left = TX(Math.max(ns, H0 * 60)) + '%'; bar.style.width = `calc(${TX(Math.min(ne, H1 * 60)) - TX(Math.max(ns, H0 * 60))}% - 1px)`; bar.querySelector('.tt-x').textContent = fmtMin(ns) + '–' + fmtMin(ne) + (tgt ? ' › ' + (U(tgt.dataset.lane) || {}).name : ''); };
    const cl = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); document.removeEventListener('touchmove', noScroll); bar.classList.remove('drag'); bar.style.transform = ''; if (tgt) tgt.parentElement.classList.remove('drop'); };
    const up = () => { clearTimeout(lp); cl();
      if (moved) { K.noClick = true; setTimeout(() => K.noClick = false, 300); t.von = fmtMin(ns); t.bis = fmtMin(ne); if (tgt) t.unit = tgt.dataset.lane; K.sel = t.unit; K.task = t.id; commit(); } };
    document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up); document.addEventListener('touchmove', noScroll, { passive: false }); return; }
  const r = ev.target.closest('#t-ruler'); const lane = ev.target.closest('.tl-trk[data-lane]');
  if (r) { const bx = r.getBoundingClientRect(), f = e => setT(H0 * 60 + (e.clientX - bx.left) / bx.width * (H1 - H0) * 60, true);
    f(ev); const mv = e => f(e), up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); setT(K.t); }; document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); return; }
  if (lane && !ev.target.closest('[data-tt]')) { const bx = lane.getBoundingClientRect(), x0 = ev.clientX, y0 = ev.clientY; let done = false;
    const tm = setTimeout(() => { done = true; newTaskAt(lane.dataset.lane, H0 * 60 + (x0 - bx.left) / bx.width * (H1 - H0) * 60); }, 500);
    const cl = () => { clearTimeout(tm); document.removeEventListener('pointerup', cl); document.removeEventListener('pointermove', mm); };
    const mm = e => { if (Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 8) cl(); };
    document.addEventListener('pointerup', cl); document.addEventListener('pointermove', mm); }
});
$('#tl').addEventListener('dblclick', ev => { const lane = ev.target.closest('.tl-trk[data-lane]'); if (!lane || ev.target.closest('[data-tt]')) return; const bx = lane.getBoundingClientRect(); newTaskAt(lane.dataset.lane, H0 * 60 + (ev.clientX - bx.left) / bx.width * (H1 - H0) * 60); });
function newTaskAt(uidv, m) { const s = Math.round(m / 15) * 15, t = { id: 't' + uid(), unit: uidv, title: '', day: V.day, von: fmtMin(s), bis: fmtMin(Math.min(s + 60, 1439)), lat: null, lng: null, ort: '' };
  if (!addTask(t)) return; K.sel = uidv; K.task = t.id; commit(); setMode('ort'); }
function togglePlay() { if (K.play) { clearInterval(K.play); K.play = null; renderTL(); renderSheet(); return; }
  if (K.t >= H1 * 60 - 5) K.t = H0 * 60; K.play = setInterval(() => { if (K.t >= H1 * 60) { togglePlay(); return; } setT(K.t + 5, true); }, 120); renderTL(); }

/* ---------------- Export / Import / Menü ---------------- */
$('#btn-exp').onclick = () => exportData();
$('#btn-imp').onclick = () => $('#file-import').click();
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('#set-bsp'); if (b) { ev.preventDefault(); bspSet(!BSP); } }, true);
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('#set-exp,#set-imp'); if (b) { ev.preventDefault(); if (b.id === 'set-exp') exportData(); else $('#file-import').click(); } }, true);
{ const off = () => { K.sel = null; K.drw = null; K.drawPal = false; K.newSide = null; };
  $('#fk-print').onclick = ev => { ev.stopPropagation(); if (K.print) { printClose(); renderSheet(); } else printOpen(); };
  $('#fk-set').onclick = ev => { ev.stopPropagation(); off(); printClose(); K.help = false; K.set = !K.set; renderAll(); };
  $('#fk-help').onclick = ev => { ev.stopPropagation(); off(); printClose(); K.set = false; K.help = !K.help; renderAll(); }; }
FKR().addEventListener('click', ev => { const m = $('.menu'); if (m && !m.contains(ev.target)) m.remove(); });
function fit(keepZoom) { const T = nowAbs(), pts = V.units.filter(u => u.side === 'B').map(u => { const p = posAt(u, T); return visibleOnMap(u, p) ? [p.lat, p.lng] : null; }).filter(Boolean);
  if (!pts.length) { map.fitBounds([fr2ll(0, 0), fr2ll(1, 1)]); return; }
  const c = [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length]; let z = map.getZoom();
  if (!keepZoom) { if (pts.length > 1) { const pb = innerWidth < 700 ? 40 : 70, sz = map.getSize(), cp = map.project(c, 18); let hx = 0, hy = 0;
      pts.forEach(p => { const q = map.project(p, 18); hx = Math.max(hx, Math.abs(q.x - cp.x)); hy = Math.max(hy, Math.abs(q.y - cp.y)); });
      z = Math.min(16, 18 + Math.floor(Math.log2(Math.min((sz.x - 2 * pb) / Math.max(1, 2 * hx), (sz.y - 2 * pb) / Math.max(1, 2 * hy))))); } else z = 15; }
  map.setView(c, z); }

function commit() { save(); renderAll(); }
function stopPlay() { if (K.play) { clearInterval(K.play); K.play = null; } }
function renderAll() { requestAnimationFrame(() => ftabs()); if (K.role !== ROLE) { if (K.role != null) { K.sel = null; K.task = null; K.refit = true; } K.role = ROLE; K.st0 = true; } build(); if (K.st0) { K.st0 = false; const r = roleUid(); if (!K.sel && !K.tm && r && U(r)) { K.sel = r; K.mt = 'st'; } } if (K.sel && !U(K.sel)) K.sel = null; TILE.setOpacity(V.opac / 100); renderTL(); renderSheet(); renderMap(); renderDraw(); renderClock(); renderTm(); renderLy(); }
/* Sichtbar machen / verbergen (Aufruf aus render() des Führungssystems) */
let first = true;
function view(on) { const f = FKR(); if (!f) return; if (on) ovClose(); else ovKeep(); document.body.classList.toggle('fk-pgset', !on && !!pgSecs()); document.body.classList.toggle('fk-on', !!on);
  if (!on) { if (!f.hidden) { f.hidden = true; stopPlay(); $('.menu') && $('.menu').remove(); } return; }
  f.hidden = false;
  if (document.body.classList.contains('fk-full')) { ui.statZug = null; document.body.classList.remove('fk-full'); if (K.full) { if (U(K.full.sel)) { K.sel = K.full.sel; K.mt = /^(zeit|komp|sel)$/.test(K.full.mt) ? 'st' : K.full.mt; } K.full = null; } }
  if (first || K.t == null || (!f.classList.contains('tlo') && !K.keepT)) toNow(true); K.keepT = false;
  map.invalidateSize(); renderAll(); if (first || K.refit) { fit(); first = false; K.refit = false; } else if (!K.sel) fit(true); requestAnimationFrame(() => { map.invalidateSize(); renderDraw(); }); }
/* Sprung aus anderen Seiten: «t:<Termin>» oder «u:<Verband>» */
function open(spec) { const [w, id] = String(spec || '').split(':'); build();
  if (w === 't') { const t = D.termine.find(x => x.id === id); if (t) { if (t.datum) D.meta.tag = t.datum; K.keepT = true; K.sel = t.element; K.task = t.id; K.drw = null; K.drawPal = false; K.newSide = null; K.set = false; K.t = toMin(t.von); } }
  if (w === 'u' && id) { K.sel = id; K.task = null; }
  currentTab = 'pend'; ui.fuPend = false; ui.editTermin = null; ui.apRet = false; render(); window.scrollTo(0, 0);
  if (K.sel && U(K.sel)) { const p = posAt(U(K.sel), nowAbs()); map.panTo([p.lat, p.lng]); } }
/* Verweise auf die übrigen Seiten */
function link(k) { const [w, id] = k.split(':'), u = K.sel && U(K.sel), t = id && D.termine.find(x => x.id === id); stopPlay();
  if (w === 'kraft') { currentTab = 'verband'; ui.glMode = 'status'; ui.statZug = u && u.side === 'B' && u.kind !== 'kp' ? u.z.id : null; ui.statSel = null; if (u && u.kind === 'gr') (ui.gkOpen || (ui.gkOpen = {}))[u.id] = true; ui.stM = u && u.side === 'B' && u.kind !== 'kp' ? { z: u.z.id, g: u.kind === 'gr' ? u.id : null } : {}; if (u && u.kind === 'gr') ui.persGr = u.id; }
  else if (w === 'zeit') { currentTab = 'termine'; if (t) { D.meta.tag = t.datum || D.meta.tag; ui.editTermin = t.id; if (u && u.side === 'B' && isKp()) ui.calFilter = u.kind === 'kp' ? 'all' : u.z.id; } else { ui.editTermin = null; if (u && u.side === 'B' && isKp()) ui.calFilter = u.kind === 'kp' ? 'all' : u.z.id; } }
  else if (w === 'komp') { currentTab = 'ausbildung'; ui.akM = u && u.side === 'B' && u.kind !== 'kp' && u.z ? { z: u.z.id, g: u.kind === 'gr' ? u.id : null } : {}; ui.kkSel = null; }
  else if (w === 'sel') { currentTab = 'kader'; const f = ui.ka || (ui.ka = { zug: 'all', gr: 'all', st: 'all', mode: 'liste', grfhr: false }); f.zug = u && u.side === 'B' && u.kind !== 'kp' && u.z ? u.z.id : 'all'; f.gr = u && u.kind === 'gr' ? u.id : 'all'; }
  else if (w === 'bef') { currentTab = 'aktion'; ui.apRet = false; if (id && id !== ui.ap) { ui.ap = id; ui.apV = null; ui.apBar = null; } ui.apS = 5; ui.apP = 0; }
  else if (w === 'akt' || w === 'ap') { currentTab = 'aktion'; if (w === 'akt' && !id && !ui.apRet) ui.ap = null; ui.apRet = false; if (id && id !== ui.ap) { ui.ap = id; ui.apS = 1; ui.apV = null; ui.apBar = null; ui.apP = 0; } }
  else if (w === 'rp') { currentTab = 'rapport'; if (id && id !== ui.rp) { ui.rp = id; ui.rpR = 0; ui.rpZ = null; } }
  else if (w === 'uk') { currentTab = 'uebung'; if (id && id !== ui.uk) { ui.uk = id; ui.ukR = 1; ui.ukPh = null; ui.ukOs = null; } }
  else if (w === 'gl') { currentTab = 'verband'; ui.glMode = 'status'; ui.statZug = null; if (u && u.z) (ui.zkOpen || (ui.zkOpen = {}))[u.z.id] = true; }
  render(); window.scrollTo(0, 0); if (w === 'zeit' && !t) setTimeout(() => { const e = document.querySelector('#view .calh-day[data-setday="' + todayISO() + '"]'); if (e) window.scrollTo(0, Math.max(0, scrollY + e.getBoundingClientRect().top - 70)); }, 60); if (w === 'zeit' && t) { setTimeout(() => { const e = document.querySelector('#view .cal-ev.sel'); if (e) e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }, 60); } }
FKR().addEventListener('click', ev => { const b = ev.target.closest('[data-fklink]'); if (b) { ev.preventDefault(); link(b.dataset.fklink); } });
/* Vollbild: Kopfknöpfe in die Titelzeile der Seite */
const FX = document.createElement('button'); FX.id = 'fk-full-x';
const FT = document.createElement('nav'); FT.id = 'fk-ftabs'; document.body.appendChild(FT);
document.addEventListener('pointerdown', ev => { if (FT.classList.contains('open') && !FT.contains(ev.target)) FT.classList.remove('open'); }, true);
/* Kompetenzbaum (kein eigener Reiter mehr): als Vollbildseite öffnen */
window.fkKomp = () => { if (!document.body.classList.contains('fk-full')) { const u = ftU(); K.sel = u.id; K.task = null; K.full = { sel: u.id, mt: 'st' }; document.body.classList.add('fk-full'); } link('komp'); };
FT.addEventListener('click', ev => { if (ev.target.closest('.ft-mn')) { FT.classList.toggle('open'); return; } const b = ev.target.closest('[data-ft]'); if (!b) return; FT.classList.remove('open');
  if (!document.body.classList.contains('fk-full')) { const k = b.dataset.ft, u = ftU(); if (k === 'karte') { K.task = null; K.mt = 'st'; select(u.id); return; } K.sel = u.id; K.task = null; K.full = { sel: u.id, mt: 'st' }; document.body.classList.add('fk-full'); link(k); return; }
  if (b.classList.contains('on') && !(/^(ausbildung|kader)$/.test(currentTab) && b.dataset.ft === 'kraft')) return; if (b.dataset.ft === 'karte') { FX.click(); return; } if (K.full && U(K.full.sel)) K.sel = K.full.sel; link(b.dataset.ft); });
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-befopen],[data-apopen],[data-ukopen],[data-rpopen]'); if (!b) return; ev.preventDefault(); ev.stopPropagation(); const tm = document.getElementById('fk-tm'); if (tm) tm.hidden = true;
  if (!document.body.classList.contains('fk-full')) { K.full = { sel: K.sel || roleUid(), mt: K.mt }; document.body.classList.add('fk-full'); } link(b.dataset.rpopen ? 'rp:' + b.dataset.rpopen : b.dataset.ukopen ? 'uk:' + b.dataset.ukopen : b.dataset.apopen ? 'ap:' + b.dataset.apopen : 'bef:' + b.dataset.befopen); }, true);
const FTI = { karte: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>', kraft: '<path d="M3 12h4l3-7 4 14 3-7h4"/>', zeit: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  gl: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>', komp: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14 7 22l5-3 5 3-1.5-8"/>',
  sel: '<circle cx="9" cy="8" r="3.5"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2.5.6 4 2.6 4 6"/>', akt: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>' };
function ftU() { const s = K.sel && U(K.sel); return s && s.side === 'B' ? s : U(roleUid()); }
function ftMapOk() { const f = FKR(); if (!f || f.hidden) return false; if (!MOB()) return true; const sh = $('#sheet'), tm = document.getElementById('fk-tm');
  return !f.classList.contains('mfull') && !(tm && !tm.hidden) && !(sh && !sh.hidden && !sh.classList.contains('mt') && !sh.classList.contains('rgonly')); }
function ftabs() { const full = document.body.classList.contains('fk-full'), map0 = !full && ftMapOk(), u = map0 ? ftU() : K.full && U(K.full.sel);
  const cur = map0 ? 'karte' : currentTab === 'verband' ? 'kraft' : { termine: 'zeit', ausbildung: 'kraft', kader: 'kraft', befehl: 'bef', aktion: 'akt', uebung: 'uk', rapport: 'rp' }[currentTab];
  const T = [['karte', 'Lage'], ['kraft', 'Status'], ['zeit', 'Zeit'], ['akt', '<span class="ftl">Aktionsplanung</span><span class="fts">Aktion</span>']].filter(([k]) => k !== 'bef' || currentTab === 'befehl').filter(([k]) => k !== 'akt' || currentTab === 'aktion' || (window.apOpenN && apOpenN() > 0)).filter(([k]) => k !== 'gl' || (u && (u.kind === 'kp' || u.z))).filter(([k]) => k !== 'sel' || (u && u.side === 'B' && isBMr()));
  const show = (map0 || full && !/^p-/.test(currentTab || '')) && u && u.side === 'B' && cur; document.body.classList.toggle('fk-ftmap', !!(show && map0));
  document.body.classList.toggle('fk-ft', !!show); if (!show) { FT.hidden = true; if (window.apTop) apTop(); return; }
  const h = '<button class="ft-mn" title="Menü"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button><div class="ftab-l">' + T.map(([k, n]) => `<button data-ft="${k}" class="${k === cur ? 'on' : ''}"><svg class="fti" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${FTI[k] || ''}</svg><span class="ftn">${n}</span></button>`).join('') + '</div>'; if (FT._h !== h) { FT.innerHTML = h; FT._h = h; } FT.hidden = false; if (window.apTop) apTop(); }
function placeHdr() { const hd = document.querySelector('header.app-head'); ftabs(); if (currentTab !== 'ausbildung') document.querySelectorAll('header .kk-mew').forEach(e => e.remove()); if (!hd) return;
  if (!document.body.classList.contains('fk-full')) { document.body.classList.remove('fk-print'); const x = FX; if (x && x.parentElement !== document.body) document.body.appendChild(x); hd.style.removeProperty('top'); hd.style.removeProperty('right'); return; }
  const v = document.getElementById('view'); if (!v) return;
  const g = [...v.querySelectorAll('.pg-tools')].find(e => e.offsetParent), h2 = [...v.querySelectorAll('h1,h2')].filter(e => e.offsetParent && !e.closest('#help-pop')).sort((x, y) => x.getBoundingClientRect().top - y.getBoundingClientRect().top)[0], W = document.documentElement.clientWidth;
  document.body.classList.toggle('fk-print', /^p-/.test(currentTab || ''));
  { const tb = v.querySelector('.toolbar.noprint'); if (FX && tb && /^p-/.test(currentTab || '')) { if (tb.firstElementChild !== FX) tb.prepend(FX); return; } }
  { const x = FX; if (x && h2) { const row = h2.parentElement, nav = /flex/.test(getComputedStyle(row).display) && h2.previousElementSibling && h2.previousElementSibling !== x && h2.previousElementSibling.tagName === 'BUTTON';
    if (nav) { if (row.firstElementChild !== x) row.prepend(x); } else if (h2.firstChild !== x) h2.prepend(x); } }
  if (!g && !h2) return; const hb = hd.getBoundingClientRect();
  let ph = v.querySelector('.hdr-ph'); if (!ph) { ph = document.createElement('span'); ph.className = 'hdr-ph'; }
  if (g) { if (ph.nextSibling !== g) g.before(ph); } else if (!/flex/.test(getComputedStyle(h2.parentElement).display)) { if (h2.previousSibling !== ph) h2.before(ph); ph.classList.add('fl'); } else if (ph.parentElement !== h2.parentElement || ph.nextSibling) h2.parentElement.appendChild(ph);
  ph.style.width = Math.ceil(hb.width) + 'px'; ph.style.height = Math.ceil(hb.height) + 'px';
  const r = ph.getBoundingClientRect(); hd.style.top = Math.round(r.top + scrollY) + 'px'; hd.style.right = Math.round(W - r.right) + 'px'; }
{ let q = 0; const sch = () => { if (!q) q = requestAnimationFrame(() => { q = 0; placeHdr(); }); };
  const v = document.getElementById('view'); if (v) new MutationObserver(sch).observe(v, { childList: true, subtree: true });
  new MutationObserver(sch).observe(document.body, { attributes: true, attributeFilter: ['class'] }); addEventListener('resize', sch); }
FKR().addEventListener('click', ev => { const b = ev.target.closest('[data-full]'); if (!b) return; { const x = ev.target.closest('button,input,select,a,label,summary,details,textarea,pre,.zl'); if (x && x !== b && b.contains(x)) return; } ev.preventDefault(); K.full = { sel: K.sel, mt: K.mt }; document.body.classList.add('fk-full'); link(b.dataset.full); });
{ const x = FX; x.className = 'ico'; x.title = 'Zurück zur Karte'; x.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 5l-7 7 7 7"/></svg>'; document.body.appendChild(x);
  x.addEventListener('click', ev => { ev.stopPropagation(); currentTab = 'pend'; ui.fuPend = false; ui.editTermin = null; render(); window.scrollTo(0, 0); }); }
['click', 'dblclick', 'change', 'input', 'keydown'].forEach(e => FKR().addEventListener(e, ev => ev.stopPropagation()));
map.on('mousemove', ev => { LASTLL = ev.latlng; });
map.getContainer().addEventListener('mousedown', ev => { CPY = ev.ctrlKey || ev.metaKey; }, true);
map.getContainer().addEventListener('touchstart', () => { CPY = false; }, true);
window.addEventListener('keydown', ev => {
  if (!FKR().getClientRects().length || (document.body.classList.contains('fk-full') && !document.body.classList.contains('fk-emb')) || K.mode || document.querySelector('.modal:not([hidden]),#qr-modal:not([hidden])')) return;
  const a = document.activeElement, tg = a && a.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || (a && a.isContentEditable)) return;
  const u = K.sel && U(K.sel), id = K.drw || (u && u.side === 'R' ? u.id : null), mod = ev.ctrlKey || ev.metaKey, k = ev.key.toLowerCase();
  if (ev.key === 'Delete' || ev.key === 'Backspace') {
    if (K.drw) { ev.preventDefault(); delDraw(K.drw); K.drw = null; commit(); return; }
    if (u && u.side === 'R') { ev.preventDefault(); delUnit(u); K.sel = null; commit(); return; }
    return; }
  if (mod && k === 'c' && id && !(window.getSelection && String(window.getSelection()))) { CLIP = id; ev.preventDefault(); return; }
  if (mod && k === 'v' && CLIP) { ev.preventDefault(); const b = map.getBounds(), ll = LASTLL && b.contains(LASTLL) ? LASTLL : null; dupItem(CLIP, ll); }
}, true);
map.on('zoomend', () => { renderMap(false); renderLy(1); });
/* Ebenen: andere Varianten/Phasen als Signatur-Ebenen (ein/aus, Deckkraft) unter den eigenen Zeichnungen */
var LYB = $('#fk-ly'), LYP = document.createElement('div'); LYP.id = 'ly-pop'; LYP.hidden = true; $('#mapwrap').appendChild(LYP);
var LYG = [], LYC = {};
function renderLy(keep) { if (!LYB) return; LYG.forEach(g => g.remove()); LYG = []; if (!keep) LYC = {}; const LL = window.lyList ? window.lyList() : [], T = nowAbs();
  LYB.hidden = !LL.length; LYB.classList.toggle('on', LL.some(l => lySt(l.k).on)); if (!LL.length) K.lyPop = false;
  LYP.hidden = !K.lyPop; if (K.lyPop) { LYP.innerHTML = LL.map(l => lyRow(l.k, `<span class="ly-n">${esc(l.n)}</span>`)).join(''); const wr = $('#mapwrap').getBoundingClientRect(), bb = LYB.getBoundingClientRect(); LYP.style.top = Math.max(8, Math.round(bb.bottom - wr.top + 6)) + 'px'; }
  LL.forEach((l, i) => { const st = lySt(l.k), pn = 'ly' + i, P = map.getPane(pn) || map.createPane(pn); P.style.zIndex = 420 - i; lyPane(P, st); if (!st.on) return;
    const c = LYC[l.k], S = c && c.T === T ? c.S : window.lySnap(l, T); if (!S) return; LYC[l.k] = { T, S }; LYG.push(lyDraw(map, S.items, { pane: pn })); });
  for (let i = LL.length; map.getPane('ly' + i); i++) map.getPane('ly' + i).style.display = 'none'; }
LYB.onclick = () => { K.lyPop = !K.lyPop; renderLy(1); };
LYP.addEventListener('click', ev => { const b = ev.target.closest('[data-lye]'); if (!b) return; const st = lySt(b.dataset.lye); st.on = !st.on; renderLy(1); });
LYP.addEventListener('input', ev => { const k = ev.target.dataset.lyo; if (k == null) return; const st = lySt(k); st.op = +ev.target.value; const LL = window.lyList ? window.lyList() : [], i = LL.findIndex(l => l.k === k); if (i >= 0) lyPane(map.getPane('ly' + i), st); LYB.classList.toggle('on', true); });
window.addEventListener('resize', () => { if (!FKR().hidden) { map.invalidateSize(); if (K.sel && MOB() !== $('#sheet').classList.contains('mt')) renderSheet(); } });

{ const lg = document.querySelector('.hdr-logo img'), im = $('header img'); if (lg && im) im.src = lg.src; }
if (currentTab === 'pend' && !ui.fuPend) view(true);
window.__fkT = { kids, U, moveUnit, map, commit, MK, tasksOf, openTermin };
window.fkAp = () => { const c = map.getCenter(); return { c: [c.lat, c.lng], z: map.getZoom(), tile: tileUrl(), opac: (V.opac ?? 50) / 100, lv2ll, ll2lv, units: kids('kp').filter(u => u.side === 'B').map(u => ({ id: u.id, svg: symSVG(u, null, 44), ll: posAt(u, nowAbs()) })) }; };
window.fkEmbed = (host, key, t0) => { const f = FKR(); if (!f) return;
  K.lyPop = false; if (!host) { if (document.body.classList.contains('fk-emb')) { document.body.classList.remove('fk-emb'); document.body.appendChild(f); f.hidden = true; stopPlay(); const w = document.getElementById('fk-tm'); if (w) w.hidden = true; } return; }
  if (f.parentElement !== host) host.appendChild(f); document.body.classList.add('fk-emb'); f.hidden = false; if (K.apKey !== key) { K.apKey = key; K.t = t0; K.sel = null; K.task = null; K.drw = null; K.newSide = null; K.drawPal = false; K.refit = true; }
  map.invalidateSize(); renderAll(); if (K.refit) { fit(); K.refit = false; } requestAnimationFrame(() => { map.invalidateSize(); renderDraw(); }); };
window.fkApSnap = (vid, T) => { let o = null; const run = () => { build1(); const it = [];
    UL.forEach(u => { if (u.side === 'R') { const red = (u.partei || 'Rot') === 'Rot'; it.push({ c: red ? 'R' : u.apo ? 'L' : 'U', svg: sigIcon(sigOf(u), u.partei || 'Rot', 40), ll: [u.lat, u.lng] }); return; }
      if (u.parent !== 'kp') return; const p = posAt(u, T); if (p && p.lat != null) it.push({ c: 'U', svg: symSVG(u, null, 40), ll: [p.lat, p.lng] }); });
    DL.forEach(l => { const p = (l.pts || []).map(q => Array.isArray(q) ? q : [q.lat, q.lng]); if (l.typ === 'punkt' && p.length) { it.push({ c: l.partei === 'Rot' ? 'R' : l.apo ? 'L' : 'U', svg: sigIcon(l.sig, l.partei || 'Blau', 40), ll: p[0] }); return; } if (p.length < 2) return; const red = l.partei === 'Rot'; it.push({ c: red ? 'R' : l.apo ? 'L' : 'U', p, red, raum: /raum/.test(l.typ || ''), pf: l.typ === 'pfeil' }); });
    o = { items: it }; };
  if (!AP_SW) { apSwap(vid); try { run(); } finally { apUnswap(); } } else run(); build(); return o || { items: [] }; };
window.fkSelect = id => select(id); window.fkLink = k => link(k);
window.fkSigIcon = id => { const u = U(id === 'kp' ? 'kp' : id); return u ? sigIcon(sigOf(u), 'Blau', 40) : ''; };
return { view, open, refresh: () => { if (K.set && !K.sel) renderSheet(); }, tm: () => { build(); renderMap(); renderTm(true); requestAnimationFrame(() => ftabs()); } };
})();
