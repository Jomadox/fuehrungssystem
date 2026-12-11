
"use strict";
/* ===================== Grundlagen ===================== */
const MODE_KEY = 'fuehrungssystem_modus_v1'; // Gesamtsystem: Rolle Grfhr = eigene Ansicht mit Gruppenpaket
const GR_MODE = (() => { try { const m = localStorage.getItem(MODE_KEY); return m ? m === 'gr' : /*__GR_MODE__*/false; } catch (e) { return /*__GR_MODE__*/false; } })();
const GRPKG_KEY = 'fuehrungssystem_grpkg_v1'; // Übergabe Gruppenpaket beim Rollenwechsel auf Grfhr (gleiches Gerät)
const setModus = m => { try { localStorage.setItem(MODE_KEY, m); } catch (e) {} location.reload(); };
const BM = /*__BM_MODE__*/false; // Berufsmilitär: wie Kp Kdt, zusätzlich Kaderselektion
const UOS = /*__UOS_MODE__*/false; // UOS: eine Klasse (Struktur eines Zuges) mit drei Gruppen, ohne Rollen
document.querySelectorAll(UOS ? 'details[data-help="ausbildung"]' : BM ? 'details[data-help="kein"]' : 'details[data-help="lektionen"]').forEach(d => d.remove()); // Hilfe: nur der passende Reiter
/* Beispieldaten (Einstellungen): eigener Speicher, eigene Daten bleiben unberührt */
const BSP_KEY = 'fuehrungssystem_beispiel_v1', BSP = !GR_MODE && !UOS && (() => { try { return localStorage.getItem(BSP_KEY) === '1'; } catch (e) { return false; } })();
const bspSet = on => { try { if (on) { localStorage.setItem(BSP_KEY, '1'); localStorage.removeItem(LS_KEY_0 + '_beispiel'); } else localStorage.removeItem(BSP_KEY); } catch (e) {} location.reload(); };
const LS_KEY_0 = GR_MODE ? 'fuehrungssystem_grfhr_v1' : UOS ? 'fuehrungssystem_uos_v1' : BM ? 'fuehrungssystem_bm_v1' : 'fuehrungssystem_kp_v1', LS_KEY = BSP ? LS_KEY_0 + '_beispiel' : LS_KEY_0;
if (BSP) document.documentElement.classList.add('bsp');
if (BM && !GR_MODE && !BSP) try { const o = localStorage.getItem('fuehrungssystem_kp_v1'); if (!localStorage.getItem(LS_KEY) && o) localStorage.setItem(LS_KEY, o); } catch (e) {} // Daten der bisherigen Kp-Version übernehmen
const DEMO_MAP = "__DEMO_MAP__";
const DEMO_MAP_W = __DEMO_MAP_W__, DEMO_MAP_H = __DEMO_MAP_H__;
const KAT = ['Einsatz','Ausbildung','Ressource','Rapport','Logistik','Besonderes'], RES_ART = ['EV','MoE','MiE','NaE','WEB','ID','Ausgang','Urlaub','Ruhe','ABV','Sport'];
const KAT_ALT = { Verpflegung: 'Ressource', Ruhe: 'Ressource', ID: 'Ressource', WEB: 'Ressource', Sport: 'Ressource', Befehlsausgabe: 'Rapport', Meldung: 'Rapport', 'Sanität': 'Logistik', Entscheidpunkt: 'Besonderes' };
const katNorm = x => { const n = KAT_ALT[x.kategorie]; if (n) { if (n === 'Ressource') x.res = x.kategorie; x.kategorie = n; } if (x.res === 'Verpflegung') x.res = 'MiE'; return x; };
const BTR_COL = ['#e53935', '#1565c0', '#43a047', '#fb8c00', '#8e24aa', '#00897b', '#6d4c41', '#d81b60'];
const btrCol = k => { const i = (D.meta.betreuer || []).indexOf(k); return BTR_COL[(i < 0 ? 7 : i) % BTR_COL.length]; };
const btrDot = (k, big) => k ? `<span class="btr-dot${big ? ' big' : ''}" style="background:${btrCol(k)}" title="Betreuung ${esc(k)}"></span>` : '';
const KAT_CLASS = {'Ressource':'k-res','Befehlsausgabe':'k-rap','Einsatz':'k-ein','Verpflegung':'k-res','Ruhe':'k-res','ID':'k-res','WEB':'k-res','Sport':'k-res','Ausbildung':'k-auftrag','Logistik':'k-log','Sanität':'k-san','Rapport':'k-rap','Meldung':'k-mdg','Besonderes':'k-bes'};
const CROSS = [['Rapport','Rapporte'],['Logistik','Logistik'],['Besonderes','Besonderes'],['Ressource','Retablierung']];
const P_STATUS = ['einsatzfähig','abwesend','verletzt (selbständig)','verletzt (nicht selbständig)'];
/* Abwesenheit (10.12.2026, Joshua): Urlaub/Krank mit Zeitraum je Person (p.abw = {a:'U'|'K', von, bis}); wirkt am Tag auf ef/best, Personal und Leistungen */
const abwOn = (p, d) => { const a = p && p.abw; if (!a || !a.von) return null; d = d || isoDay(new Date()); return d >= a.von && d <= (a.bis || a.von) ? (a.a || 'U') : null; };
const pSt = p => abwOn(p) ? 'abwesend' : (p.status || 'einsatzfähig'), pEf = p => pSt(p) === 'einsatzfähig';
const S_STATUS = ['ok','eingeschränkt','ausgefallen','n/a'];
const WD = ['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];

let D = null;
let currentTab = 'pend';
let newLagePartei = 'Rot';
const ui = { zfhrZug: null, grfhrGr: null, grfhrAll: false, zfhrAll: false, persGr: null, zoom: 0.6 };

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nl = s => esc(s).replace(/\n/g, '<br>');
const uid = () => Math.random().toString(36).slice(2, 10);
const pad = n => String(n).padStart(2, '0');
const toMin = t => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? (+m[1]) * 60 + (+m[2]) : null; };
const fmtMin = m => { m = ((m % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); };
const parseDay = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const isoDay = dt => dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate());
const addDays = (s, n) => { const d = parseDay(s); d.setDate(d.getDate() + n); return isoDay(d); };
const fmtDay = s => { if (!s) return ''; const d = parseDay(s); return WD[d.getDay()] + ', ' + pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear(); };
const isoKW = s => { const d = parseDay(s), t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), n = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - n); const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y) / 864e5 + 1) / 7); };
const fmtDayShort = s => { if (!s) return ''; const d = parseDay(s); return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.'; };
const mondayOf = s => { const d = parseDay(s); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return isoDay(d); };
const fmtDT = s => { if (!s) return ''; const [d, t] = s.split('T'); return fmtDayShort(d) + ' ' + (t || '').slice(0, 5); };
const fmtStand = () => { const s = D.meta.stand; if (!s) return '–'; const d = new Date(s); return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };

/* ===================== Rollen ===================== */
const ROLE_KEY = UOS ? 'fuehrungssystem_uos_rolle_v1' : BSP ? 'fuehrungssystem_rolle_beispiel_v1' : 'fuehrungssystem_rolle_v1';
let ROLE = (() => { try { return localStorage.getItem(ROLE_KEY) || 'kp'; } catch (e) { return 'kp'; } })();
const isKp = () => !UOS && (ROLE === 'kp' || ROLE === 'bm'); // BM und Kp Kdt bearbeiten alles
const isBMr = () => BM && ROLE === 'bm';
if (BM && ROLE === 'kp') ROLE = 'bm'; // Kp Kdt hat im Gesamtsystem immer die Selektion
const isAdm = () => isKp() || UOS; // darf alles bearbeiten (Kp Kdt, in der UOS der Klassenlehrer)
const uosRole = () => { if (UOS && D && D.zuege && D.zuege[0]) ROLE = D.zuege[0].id; };
const roleZug = () => isKp() ? null : (D.zuege.find(z => z.id === ROLE) || null);
const roleName = () => isKp() ? 'Kp Kdt' : 'Zfhr ' + (roleZug() ? roleZug().name : '(Zug fehlt)');
const nowISO = () => new Date().toISOString();
const NEW = r => { r.upd = nowISO(); r.by = ROLE; if (r.datum && r.element && r.von != null && typeof btrTagOf === 'function') { const k = btrTagOf(r.datum, laneOf(r.element)); if (k) r.betreuung = k; } return r; };
const stamp = r => { if (r) { r.upd = nowISO(); r.by = ROLE; } };
const tombstone = id => { if (!D.tomb) D.tomb = {}; D.tomb[id] = nowISO(); };
// Zeichnungen (Linien, Räume, Text): sichtbar für die zeichnende Stufe und ihre Unterstellten, nicht für Vorgesetzte (02.12.2026)
const visLin = l => { const q = l.quelle || 'kp'; return q === 'kp' || q === myEl(); };
function inZug(id) { if (isAdm() || isExt(id)) return true; const z = roleZug(); if (!z) return false; return id === z.id || z.gruppen.some(g => g.id === id); }
function canEdit(kind, r) {
  if (isAdm()) return true;
  if (!r) return false;
  switch (kind) {
    case 'termine': return inZug(r.element);
    case 'auftraege': return inZug(r.von);
    case 'lage': case 'linien': return r.by === ROLE || inZug(r.quelle);
    case 'pend': return r.by === ROLE || inZug(r.element);
    case 'antraege': return inZug(r.von) || inZug(r.an);
    case 'personen': return inZug(r.gruppeId);
    case 'ausb': { const p = D.personen.find(x => x.id === r.pid); return p ? inZug(p.gruppeId) : inZug(r.pid); }
    default: return false;
  }
}
const myEl = () => isKp() ? 'kp' : ROLE;

/* ===================== Datenmodell ===================== */
// BM: swisstopo-Karte als Standard, Birmensdorf im Zentrum (1:10'000 auf A3)
const BM_GEO_DEF = () => ({ e: 2674000, n: 1249000, w: 5000, h: 5000, layer: 'ch.swisstopo.pixelkarte-farbe' });
const bmDefGeo = d => { if (BM && !d.geo && (!d.karte || d.karte === DEMO_MAP)) { const g = BM_GEO_DEF(), m = d.meta || {}; g.h = Math.round(g.w * (m.rasterRows || 20) / (m.rasterCols || 20)); d.geo = g; d.geoUpd = d.geoUpd || '2026-11-27T00:00:00.000Z'; } return d; };
function blankData() {
  return {
    meta: { verband: '', kdt: '', beilage: '', tag: isoDay(new Date()), version: 1, stand: null,
      startH: 5, endH: 24, rasterCols: 20, rasterRows: 20, gelb: 85, rot: 70, karteOpac: 60,
      systemTypen: [], sysNo: 1, betreuer: ['DOJ','HUJ','PUR','STM','CAM','SNJ'], ausbThemen: [], dsid: 'ds' + uid() + uid(), fresh: true },
    zuege: [], personen: [], systeme: {}, termine: [], auftraege: [], lage: [], antraege: [], linien: [], ausb: [], pend: [], lektionen: [], lbew: [], kader: [], hkader: [], glStore: [],
    karte: null, karteW: 1000, karteH: 1000, karteGeo: null, geo: BM ? BM_GEO_DEF() : null, geoUpd: BM ? '2026-11-27T00:00:00.000Z' : '', tomb: {}
  };
}
/* Gruppenführer: nicht in der Ausbildungskontrolle (Stoffplan Infanterist gilt für die AdA) */
const noAusb = p => isGrfhr(p) || /^besatzer/i.test(String(p.funktion || '').trim()); // Grfhr und Besatzer: nicht in der Ausbildungskontrolle
// «Nachname, Vorname» aus dem Feld Name («Nachname Vorname»)
const nameNV = p => { const t = String(p.name || '').trim().split(/\s+/).filter(Boolean); let k = 1; while (k < t.length - 1 && /^(von|van|de|di|da|del|della|le|la|du|dos|der|ten|vom|zur|zum)$/i.test(t[k - 1])) k++; return t.length > k ? t.slice(0, k).join(' ') + ', ' + t.slice(k).join(' ') : t.join(' '); };
const isGrfhr = p => /^(gfhr|grfhr|gr fhr|gruppenf)/i.test(String(p.funktion || '').trim());
const GR_FUNKTIONEN = ['GRFHR','TRP C','LMG','RGW','','','',''];
function defaultStructure(d) {
  if (UOS) { // Klasse = ein Zug mit drei Gruppen à 10 AdA
    d.meta.verband = 'UOS Inf 14'; d.meta.kdt = ''; d.meta.rasterCols = 10; d.meta.rasterRows = 10;
    d.zuege = [{ id: 'z' + uid(), name: '1', fuehrer: '', gruppen: ['Gr 1', 'Gr 2', 'Gr 3'].map(n => ({ id: 'g' + uid(), name: n, fuehrer: '' })) }];
    d.zuege[0].gruppen.forEach(g => { for (let i = 1; i <= 10; i++) d.personen.push({ id: 'p' + uid(), gruppeId: g.id, funktion: 'AdA ' + i, grad: '', name: '', mittel: '', status: 'einsatzfähig', mat: 'ok', mun: 'ok', bem: '' });
      const sys = {}; d.meta.systemTypen.forEach(t => sys[t] = 'ok'); sys.bem = ''; d.systeme[g.id] = sys; });
    return;
  }
  const mk = (name, grs) => ({ id: 'z' + uid(), name, fuehrer: '', gruppen: grs.map(g => ({ id: 'g' + uid(), name: g, fuehrer: '' })) });
  d.zuege = [mk('Servizio', ['Kdo Gr','Log Gr','Si Gr']), mk('Ambos', ['Uno','Due','Tre','Quattro']), mk('Bivio', ['Uno','Due','Tre','Quattro']), mk('Canale', ['Uno','Due','Tre','Quattro'])];
  d.zuege.forEach(z => z.gruppen.forEach(g => {
    const fn = (z.name === 'Servizio' && g.name !== 'Si Gr') ? ['Gfhr','','','','','','',''] : [...GR_FUNKTIONEN];
    if (['Ambos', 'Bivio', 'Canale'].includes(z.name)) fn.push(g.name === 'Quattro' ? 'Besatzer 1 (Uof)' : 'Besatzer 1', 'Besatzer 2');
    fn.forEach(f => d.personen.push({ id: 'p' + uid(), gruppeId: g.id, funktion: f, grad: f.endsWith('(Uof)') ? 'Uof' : f === 'Gfhr' ? 'Wm' : '', name: '', mittel: '', status: 'einsatzfähig', mat: 'ok', mun: 'ok', bem: '' }));
    const sys = {}; d.meta.systemTypen.forEach(t => sys[t] = 'ok');
    if (z.name === 'Servizio' && g.name !== 'Si Gr') ['VBR','LMg','Breacher','SMW'].forEach(t => sys[t] = 'n/a');
    sys.bem = ''; d.systeme[g.id] = sys;
  }));
}
/* Beispieldaten (Einstellungen → Beispieldaten): Kp mit Zügen und Gruppen samt Funktionen (inkl. BES, Fahrer), laufende Woche mit Ausbildung,
   Rapporten (KR mit Traktanden), Einsätzen mit Aktionsplanung (eine fertig, eine in Arbeit), Kompetenzstand nach Stoffplan, Mittel und Status, Lage */
/* Beispiel: Spezialisten (LMG, RGW, Drohne) haben ihre Spez-Kompetenz erfüllt, damit Funktion und System passen */
/* Beispiel: nur eine Spezialisierung je Sdt (die der Funktion, sonst die erste) */
function spzPrune(d) { const N = kkCat().N, R = (N[SPZ_P] ? N[SPZ_P].k : []).filter(x => !SPZ_X.includes(x)), rt = {}; R.forEach(r => kkLeaves(r).forEach(l => rt[l] = r)); const FN = { LMG: 'K9.1', RGW: 'K9.2', DRO: 'K9.3' }, keep = {};
  d.personen.forEach(p => { const f = fnOf(p.funktion); if (f && FN[f[0]]) keep[p.id] = FN[f[0]]; });
  d.ausb = d.ausb.filter(a => { const r = rt[a.thema]; if (!r || a.st !== 'ok') return true; if (!keep[a.pid]) keep[a.pid] = r; return keep[a.pid] === r; }); }
function spzDemo(d) { const SPZ = { LMG: 'K9.1', RGW: 'K9.2', DRO: 'K9.3' }, has = new Set(d.ausb.map(r => r.id)); d.personen.forEach(p => { const f = fnOf(p.funktion), k = f && SPZ[f[0]]; if (k) kkLeaves(k).forEach(x => { const id = ausbId(p.id, x); if (!has.has(id)) { has.add(id); d.ausb.push({ id, pid: p.id, thema: x, st: 'ok' }); } else d.ausb.find(r => r.id === id).st = 'ok'; }); }); }
function bspData() {
  const d = blankData(), D0 = D, R0 = ROLE; D = d; ROLE = 'kp';
  try { bspFill(d); } finally { D = D0; ROLE = R0; _elCache = null; }
  d.meta.stand = new Date().toISOString(); d.meta.fresh = true; d.meta.bsp = 1;
  return d;
}
function bspFill(d) {
  const today = isoDay(new Date()), M = mondayOf(today), day = i => addDays(M, i);
  d.meta.verband = 'Kp 14-1/1'; d.meta.kdt = 'Hptm Muster'; d.meta.tag = today; d.meta.lwStart = addDays(M, -21); d.meta.startH = 5; d.meta.endH = 24;
  const mk = (name, grs) => ({ id: 'z' + uid(), name, fuehrer: '', stv: '', gruppen: grs.map(g => ({ id: 'g' + uid(), name: g, fuehrer: '' })) });
  d.zuege = [mk('Servizio', ['Kdo Gr', 'Log Gr', 'Si Gr']), mk('Ambos', ['Uno', 'Due', 'Tre', 'Quattro']), mk('Bivio', ['Uno', 'Due', 'Tre', 'Quattro']), mk('Canale', ['Uno', 'Due', 'Tre', 'Quattro'])];
  const Z = n => d.zuege.find(z => z.name === n), G = (zn, gn) => Z(zn).gruppen.find(g => g.name === gn).id;
  const S = Z('Servizio').id, A = Z('Ambos').id, B = Z('Bivio').id, C = Z('Canale').id, KAMPF = ['Ambos', 'Bivio', 'Canale'];
  [['Ambos', 'Lt Keller', 'Wm Frei'], ['Bivio', 'Lt Meier', 'Wm Gerber'], ['Canale', 'Lt Brunner', 'Wm Huber'], ['Servizio', 'Hptfw Steiner', 'Fw Baumann']].forEach(([z, f, s]) => { Z(z).fuehrer = f; Z(z).stv = s; });
  /* Personal mit Funktionen */
  const NN = ['Muster', 'Keller', 'Meier', 'Brunner', 'Frei', 'Gerber', 'Huber', 'Steiner', 'Baumann', 'Fischer', 'Weber', 'Schmid', 'Graf', 'Wyss', 'Roth', 'Suter', 'Moser', 'Bühler', 'Zürcher', 'Hofer', 'Lüthi', 'Kunz', 'Marti', 'Bachmann', 'Widmer', 'Ammann', 'Egli', 'Kaufmann', 'Lehmann', 'Vogel', 'Bieri', 'Odermatt'];
  const VN = ['Marco', 'Luca', 'Jan', 'Nico', 'Simon', 'Lars', 'Tim', 'Noah', 'Elias', 'Jonas', 'David', 'Fabian', 'Kevin', 'Raphael', 'Samuel', 'Joel', 'Dominik', 'Florian', 'Pascal', 'Lukas', 'Levin', 'Andrin', 'Silvan'];
  let k = 0; const P = (gid, funktion, grad) => { const p = { id: 'p' + uid(), gruppeId: gid, funktion, grad, name: NN[(k * 7) % NN.length] + ' ' + VN[(k * 5) % VN.length], mittel: '', status: 'einsatzfähig', mat: 'ok', mun: 'ok', bem: '' }; k++; d.personen.push(p); return p; };
  d.zuege.forEach(z => z.gruppen.forEach(g => {
    const kampf = KAMPF.includes(z.name), fn = kampf ? ['GRFHR', 'TRP C', 'LMG', 'RGW', 'DRO', '', '', '', 'FAHRER', 'BES', 'BES']
      : g.name === 'Kdo Gr' ? ['GRFHR', 'GEF O', 'GEF O', 'TRP C', 'FAHRER', '', ''] : g.name === 'Log Gr' ? ['GRFHR', 'FAHRER', 'FAHRER', '', '', ''] : ['GRFHR', 'TRP C', 'LMG', '', '', '', '', 'FAHRER'];
    const ps = fn.map((f, i) => P(g.id, f, f === 'GRFHR' ? 'Kpl' : f === 'GEF O' ? 'Wm' : i === 9 && g.name === 'Quattro' ? 'Wm' : 'Sdt'));
    g.fuehrer = 'Kpl ' + ps[0].name.split(' ')[0];
    ps.forEach(p => { p.mi = p.funktion === 'LMG' ? { lmg: 1, mLmg: 800 } : p.funktion === 'RGW' ? { rgw: 1, mRgw: 4 } : p.funktion === 'GRFHR' ? { mHg: 6, mNbk: 4, san: 1 } : !p.funktion ? { mStgw: 240 } : {}; });
    const sys = {}; d.meta.systemTypen.forEach(t => sys[t] = 'ok'); sys.bem = '';
    sys.fz = kampf ? [{ id: 'f' + uid(), typ: 'spz', nr: 'M+' + (30000 + k * 7), mi: { km: 400 } }] : g.name === 'Log Gr' ? [{ id: 'f' + uid(), typ: 'gmtf', nr: 'M+' + (40000 + k), mi: { km: 600 } }, { id: 'f' + uid(), typ: 'mtf', nr: 'M+' + (41000 + k), mi: { km: 600 } }] : [{ id: 'f' + uid(), typ: 'mtf', nr: 'M+' + (42000 + k), mi: { km: 500 } }];
    d.systeme[g.id] = sys; }));
  d.meta.miPers = 1;
  /* Status: Ausfälle, Mängel, Mittel-Ist */
  const pers = gid => d.personen.filter(p => p.gruppeId === gid);
  pers(G('Bivio', 'Uno'))[6].status = 'verletzt (selbständig)'; pers(G('Bivio', 'Uno'))[6].bem = 'Knöchel';
  pers(G('Canale', 'Tre'))[5].status = 'abwesend'; pers(G('Canale', 'Tre'))[6].status = 'abwesend'; pers(G('Canale', 'Tre'))[7].status = 'verletzt (nicht selbständig)';
  pers(G('Ambos', 'Due'))[1].mat = 'Mangel'; pers(G('Ambos', 'Due'))[1].bem = 'Funkgerät defekt';
  pers(G('Canale', 'Quattro'))[2].mun = 'Mangel';
  const M0 = mondayOf(isoDay(new Date())); pers(G('Bivio', 'Due'))[7].abw = { a: 'U', von: addDays(M0, 3), bis: addDays(M0, 4) }; pers(G('Ambos', 'Tre'))[5].abw = { a: 'K', von: addDays(M0, 1), bis: addDays(M0, 2) };
  Object.assign(d.systeme[G('Canale', 'Tre')], { Funk: 'eingeschränkt', bem: 'LMG in Reparatur', miIst: { lmg: 0, mLmg: 0 } });
  Object.assign(d.systeme[G('Ambos', 'Quattro')], { miIst: { km: 120, mRgw: 2 } });
  Object.assign(d.systeme[G('Servizio', 'Log Gr')], { miIst: { km: 250 } });
  /* Orte (LV95, Raum Birmensdorf) */
  const LL = (E, N) => { const y = (E - 2600000) / 1e6, x = (N - 1200000) / 1e6; return [(16.9023892 + 3.238272 * x - 0.270978 * y * y - 0.002528 * x * x - 0.0447 * y * y * x - 0.0140 * x * x * x) * 100 / 36, (2.6779094 + 4.728982 * y + 0.791484 * y * x + 0.1306 * y * x * x - 0.0436 * y * y * y) * 100 / 36]; };
  const g0 = BM_GEO_DEF(), FR = (E, N) => [(E - (g0.e - g0.w / 2)) / g0.w, ((g0.n + g0.h / 2) - N) / g0.h];
  const O = { kp: [2674000, 1249000, 'KP Birmensdorf'], om: [2674450, 1249450, 'Ortskampfanlage'], sp: [2672300, 1247300, 'Schiessplatz'], br: [2673300, 1249900, 'Reppischbrücke'], le: [2675200, 1248150, 'Lettenmatt'],
    wu: [2675650, 1249300, 'Wulken'], bt: [2673800, 1247600, 'Breit'], gu: [2672800, 1250600, 'Gupf'], pa: [2674200, 1248700, 'Fahrzeugpark'], ws: [2673400, 1248400, 'Waldstück Risi'] };
  d.fkU = { kp: { lat: LL(...O.kp)[0], lng: LL(...O.kp)[1] } };
  d.zuege.forEach(z => { const o = z.name === 'Servizio' ? O.kp : z.name === 'Ambos' ? O.pa : z.name === 'Bivio' ? [2674150, 1248850] : [2673900, 1248800]; const [la, ln] = LL(o[0], o[1]); d.fkU[z.id] = { lat: la, lng: ln, follow: false }; });
  /* Kompetenzen: Wochen 1–8 nach Reihenfolge im Stoffplan, Stand bis Woche 3 weitgehend, Woche 4 teilweise */
  const L = STOFF().map(o => o.nr), per = Math.ceil(L.length / 8), wo = {}; L.forEach((n, i) => wo[n] = Math.min(8, Math.floor(i / per) + 1)); d.meta.kkWo = wo;
  const ausb = d.personen.filter(p => !noAusb(p)), ok = (p, n) => d.ausb.push({ id: ausbId(p.id, n), pid: p.id, thema: n, st: 'ok' });
  ausb.forEach((p, i) => L.forEach((n, j) => { const w = wo[n], h = (i * 31 + j * 17) % 100; if (w <= 2 ? h < 96 : w === 3 ? h < 85 : w === 4 ? h < 35 : false) ok(p, n); }));
  d.personen.filter(p => p.funktion === 'FAHRER').forEach((p, i) => ok(p, FZ_KOMP[i % 3 === 0 ? 'mtf' : 'spz']));
  spzDemo(d); spzPrune(d);
  d.personen.filter(p => p.funktion === 'FAHRER' && /Log|Kdo/.test((grOf(p.gruppeId) || { g: {} }).g.name || '')).forEach(p => { ok(p, FZ_KOMP.mtf); ok(p, FZ_KOMP.gmtf); });
  const KW = w => L.filter(n => wo[n] === w), KS = (w, a, n) => KW(w).slice(a, a + n).join(', ');
  /* Termine der laufenden Woche */
  const T = (i, von, bis, element, kategorie, taetigkeit, o = {}) => { const t = NEW(katNorm(Object.assign({ id: 't' + uid(), datum: day(i), von, bis, element, kategorie, taetigkeit, ort: '', abhaengig: '' }, o))); if (o.at) { const q = O[o.at], [la, ln] = LL(q[0], q[1]); t.lat = la; t.lng = ln; t.ort = t.ort || q[2]; delete t.at; } d.termine.push(t); return t; };
  const KR_N = ['Absicht Kdt für die Woche: Ausbildung Sperren und Angriff im überbauten Gelände', 'Woche 3 abgeschlossen, Stand Kompetenzen grün', 'Schwergewicht Woche 4: Stgw, LMG, RGW', 'Wachtablösung neu 18:00', 'Nachschub Mun bis Mi', 'Canale Tre: 2 Abwesende', 'Einsatz Mi und Fr', ''];
  for (let i = 0; i < 5; i++) {
    T(i, '06:00', '06:15', 'kp', 'Rapport', 'Hauptverlesen', { res: 'HV', at: 'kp' });
    T(i, '11:45', '12:45', 'kp', 'Ressource', 'Mittagessen', { res: 'MiE' });
    T(i, '17:30', '18:00', 'kp', 'Rapport', 'Dienstrapport', { res: 'DR', at: 'kp' });
    T(i, '21:30', '21:45', 'kp', 'Rapport', 'Abendverlesen', { res: 'ABV' });
  }
  [0, 3].forEach(i => { const t = T(i, '06:30', '07:15', 'kp', 'Rapport', 'Kompanierapport', { res: 'KR', at: 'kp' }); t.trakt = trTpl('KR').map((x, j) => ({ t: x, n: KR_N[j] || '', ok: day(i) < today || j < 3 })); t.trK = 'KR'; });
  T(1, '18:00', '18:45', 'kp', 'Rapport', 'Zfhr-Rapport, Befehlsausgabe Einsatz', { at: 'kp' });
  T(4, '13:30', '14:30', 'kp', 'Rapport', 'Ausbildungsrapport', { res: 'ARK', at: 'kp' });
  /* Ausbildung je Zug, mit Kompetenzen der laufenden Woche (4) */
  const AU = (i, von, bis, el, txt, at, w, a, n) => T(i, von, bis, el, 'Ausbildung', txt, { at, kompetenzen: KS(w, a, n) });
  AU(0, '07:30', '11:30', A, 'Ortskampf Gruppe', 'om', 4, 0, 3); AU(0, '07:30', '11:30', B, 'Schiessausbildung Stgw', 'sp', 4, 3, 3); AU(0, '07:30', '11:30', C, 'Sanitätsdienst, Verwundetentransport', 'kp', 4, 6, 2);
  AU(0, '13:30', '17:00', A, 'Sperren aufbauen', 'br', 4, 8, 2); AU(0, '13:30', '17:00', B, 'LMG und RGW', 'sp', 4, 10, 2); AU(0, '13:30', '17:00', C, 'Ortskampf Gruppe', 'om', 4, 0, 3);
  AU(1, '07:30', '11:30', A, 'Schiessausbildung Stgw', 'sp', 4, 3, 3); AU(1, '07:30', '11:30', B, 'Ortskampf Gruppe', 'om', 4, 0, 3); AU(1, '07:30', '11:30', C, 'Sperren aufbauen', 'br', 4, 8, 2);
  AU(1, '13:30', '17:00', A, 'Drohne, Beobachten und Melden', 'gu', 4, 12, 2); AU(1, '13:30', '17:00', B, 'Sperren aufbauen', 'br', 4, 8, 2); AU(1, '13:30', '17:00', C, 'Schiessausbildung Stgw', 'sp', 4, 3, 3);
  AU(2, '07:30', '11:00', A, 'Vorbereitung Einsatz', 'pa', 4, 14, 2); AU(2, '07:30', '11:00', B, 'Vorbereitung Einsatz', 'pa', 4, 14, 2); AU(2, '07:30', '11:00', C, 'Vorbereitung Einsatz', 'pa', 4, 14, 2);
  AU(3, '07:30', '11:30', A, 'Angriff im überbauten Gelände', 'om', 5, 0, 3); AU(3, '07:30', '11:30', B, 'Feuerunterstützung', 'wu', 5, 3, 2); AU(3, '07:30', '11:30', C, 'Angriff im überbauten Gelände', 'om', 5, 0, 3);
  AU(3, '13:30', '17:00', A, 'Fahrschule SPz', 'pa', 4, 16, 1); AU(3, '13:30', '17:00', B, 'Angriff im überbauten Gelände', 'om', 5, 0, 3); AU(3, '13:30', '17:00', C, 'Feuerunterstützung', 'wu', 5, 3, 2);
  AU(0, '13:30', '15:00', G('Ambos', 'Quattro'), 'Besatzer: Bordwaffe SPz', 'pa', 4, 16, 1);
  T(0, '07:00', '17:30', S, 'Logistik', 'KP-Betrieb, Führungsunterstützung', { at: 'kp' }); T(1, '07:00', '17:30', S, 'Logistik', 'KP-Betrieb, Führungsunterstützung', { at: 'kp' });
  T(1, '15:00', '16:00', G('Servizio', 'Log Gr'), 'Logistik', 'Nachschub Mun 5,6 mm an Züge', { at: 'pa' });
  T(2, '19:00', '20:00', A, 'Besonderes', 'Parkdienst SPz', { at: 'pa' });
  T(5, '08:00', '18:00', 'kp', 'Ressource', 'Wochenendurlaub', { res: 'Urlaub' });
  T(4, '15:00', '17:00', 'kp', 'Ressource', 'Innerer Dienst', { res: 'ID' });
  /* Lage Rot und eigene Punkte */
  const LG = (partei, nr, o, bez, anz, mittel, tat, quelle, sig, ri) => { const [x, y] = FR(o[0], o[1]); d.lage.push(NEW({ id: 'l' + uid(), partei, nr, feld: '', bezeichnung: bez, anzahl: anz, mittel, taetigkeit: tat, quelle, zeit: today + 'T' + ri, betrifft: 'kp', aktiv: true, x, y, sig: normSig(sig) })); };
  LG('Rot', 1, [2675250, 1248100], 'Gegner Gr in Lettenmatt', '6', 'Stgw, 1 LMG', 'hält Gebäude Nord', G('Canale', 'Uno'), { fn: 'inf', size: 'gr' }, '07:40');
  LG('Rot', 2, [2673600, 1250150], 'Beobachtungsposten', '2', 'Fernglas, Funk', 'beobachtet Brücke', G('Ambos', 'Quattro'), { fn: 'p-beob', size: '' }, '08:15');
  LG('Rot', 3, [2676100, 1249900], 'Fahrzeuge, vermutlich Aufklärung', '2 Fz', '', 'Bewegung nach Westen', 'kp', { fn: 'pzaufkl', size: 'trp', st: 'gepl' }, '09:30');
  LG('Blau', 1, O.kp, 'KP Kp', '', '', 'Führung', 'kp', { fn: 'p-stab', size: '' }, '06:00');
  d.linien = [{ id: 'L' + uid(), typ: 'grenze', ebene: 'zug', pts: [FR(2673700, 1251300), FR(2673950, 1249600), FR(2674300, 1248300), FR(2674500, 1246700)], links: 'Ambos', rechts: 'Bivio', quelle: 'kp' },
    { id: 'L' + uid(), typ: 'grenze', ebene: 'zug', pts: [FR(2674900, 1251300), FR(2675000, 1249600), FR(2675050, 1248600), FR(2675500, 1246700)], links: 'Bivio', rechts: 'Canale', quelle: 'kp' }].map(NEW);
  /* Einsatz 1 (Mi): Aktionsplanung fertig, Variante 1 gewählt → Aufträge der Züge */
  const E1 = T(2, '13:00', '18:00', 'kp', 'Einsatz', 'Sperren Reppischbrücke', { at: 'br', leistung: 'sperren' });
  const E2 = T(4, '07:30', '11:30', 'kp', 'Einsatz', 'Angriff Lettenmatt', { at: 'le', leistung: 'nehmen' });
  const sub = (V, tid, i, von, bis, el, txt, at, lst) => { const q = O[at], [la, ln] = LL(q[0], q[1]); (d.apterm || (d.apterm = [])).push(NEW({ id: 't' + uid(), datum: day(i), von, bis, element: el, kategorie: 'Einsatz', taetigkeit: txt, ort: q[2], abhaengig: '', lat: la, lng: ln, leistung: lst, apv: V.id, ap: tid })); };
  const ap = (t, fn) => { ui.ap = t.id; try { apW(fn); } finally { ui.ap = null; } return (d.befehle || []).find(r => r.id === 'bef|' + t.id); };
  const r1 = ap(E1, X => {
    X.teil = [{ id: uid(), t: 'Wo kann der Gegner die Reppisch überschreiten?', prod: 'Skizze Übergänge', hr: 'Zfhr Ambos erkundet bis 10:00', del: A }, { id: uid(), t: 'Welche Mittel brauchen wir für die Sperre?', prod: 'Materialliste', hr: 'Hptfw bis 11:00', del: S }];
    X.a = { bed: 'Bat hält den Raum Birmensdorf, Kp sperrt im Norden', leist: 'Kein Durchbruch über die Reppisch nach Norden', fg: 'frei: Einsatz der Züge · gebunden: Sperre bis 18:00' };
    X.vars[0] = Object.assign(X.vars[0], { n: 'Sperre vorne', st: '+ früh wirksam\n+ gute Sicht auf die Brücke', sw: '− wenig Tiefe' });
    X.vars.push({ id: uid(), n: 'Sperre in der Tiefe', u: {}, g: [], d: [], tl: [], st: '+ Reserve verfügbar', sw: '− Gegner gewinnt Raum' });
    X.p = { lage: 'Gegnerische Aufklärung im Raum Wulken, Gegner Gr hält Lettenmatt.', erh: 'Kp 14-1/1 sperrt ab 13:00 die Reppischbrücke und verhindert ein Ausweichen des Gegners nach Norden.', blem: 'Der Gegner kann mit 2 Fz über die Brücke nach Norden ausweichen.', wlem: 'Weiter kann der Gegner die Reppisch zu Fuss im Waldstück Risi überschreiten.', iaf: 'In allen Fällen kann der Gegner die Brücke beobachten.',
      pers: 'Ausfälle sofort melden.', nd: 'Jede Bewegung im Raum Wulken melden.', eins: 'Feuereröffnung nur auf Befehl Zfhr.', log: 'Mun bis 12:00 gefasst, Verpflegung kalt.', fu: 'Funk Kp-Netz, Rufnamen gemäss Liste.' };
    X.sel = X.vars[0].id; X.fin = true; });
  if (r1) { r1.absicht = 'Ich will mit Ambos die Brücke vorne sperren, mit Bivio aus Wulken überwachen und Canale als Reserve im Raum Breit halten, damit der Gegner nicht nach Norden ausweichen kann.'; r1.auf = { [S]: 'Betreibt den KP und stellt den Nachschub sicher.', [A]: 'Sperrt ab 13:00 die Reppischbrücke.', [B]: 'Überwacht ab 13:00 aus Wulken die Achse nach Norden.', [C]: 'Reserve im Raum Breit, bereit die Sperre zu verstärken.' }; r1.standort = 'KP Birmensdorf'; stamp(r1);
    const V1 = r1.ap.vars[0], V2 = r1.ap.vars[1];
    sub(V1, E1.id, 2, '13:00', '18:00', A, 'Sperren Reppischbrücke', 'br', 'sperren'); sub(V1, E1.id, 2, '13:00', '18:00', B, 'Überwachen Achse Nord', 'wu', 'überwachen'); sub(V1, E1.id, 2, '13:00', '18:00', C, 'Reserve, bereit verstärken', 'bt', 'sich bereithalten');
    sub(V2, E1.id, 2, '13:00', '18:00', A, 'Sperren Waldstück Risi', 'ws', 'sperren'); sub(V2, E1.id, 2, '13:00', '18:00', C, 'Sperren Reppischbrücke', 'br', 'sperren'); sub(V2, E1.id, 2, '13:00', '18:00', B, 'Reserve', 'kp', 'sich bereithalten');
    ui.ap = E1.id; try { apSync(); } finally { ui.ap = null; } }
  /* Einsatz 2 (Fr): Aktionsplanung in Arbeit (Varianten) */
  const r2 = ap(E2, X => { X.a = { bed: 'Bat nimmt Lettenmatt zurück', leist: 'Lettenmatt bis 11:30 in eigener Hand', fg: '' }; X.vars[0].n = 'Von Süden'; X.vars[0].st = '+ gedeckte Annäherung'; X.vars.push({ id: uid(), n: 'Von Osten', u: {}, g: [], d: [], tl: [], st: '+ Feuerunterstützung aus Wulken', sw: '− offenes Gelände' }); X.p = { lage: 'Gegner Gr hält Lettenmatt Gebäude Nord.', erh: 'Kp 14-1/1 nimmt bis 11:30 Lettenmatt.' }; });
  if (r2) { sub(r2.ap.vars[0], E2.id, 4, '07:30', '11:30', C, 'Angriff Lettenmatt von Süden', 'le', 'nehmen'); sub(r2.ap.vars[0], E2.id, 4, '07:30', '11:30', B, 'Feuerunterstützung aus Wulken', 'wu', 'binden'); }
  /* Anträge, Pendenzen */
  d.antraege.push({ id: 'r' + uid(), zeit: today + 'T09:10', von: G('Canale', 'Tre'), an: C, typ: 'Verstärkung', text: '2 AdA als Ersatz für Abwesende', status: 'offen' });
  d.antraege.push({ id: 'r' + uid(), zeit: today + 'T10:05', von: G('Ambos', 'Due'), an: A, typ: 'Nachschub Mun/Mat', text: 'Ersatz Funkgerät', status: 'offen' });
  d.pend.push(NEW({ id: 'pd' + uid(), text: 'Schiessplatz für nächste Woche reservieren', wer: 'Fw', element: 'kp', bis: day(3), prio: 'normal', erledigt: false }), NEW({ id: 'pd' + uid(), text: 'LMG Canale Tre aus Reparatur abholen', wer: 'Hptfw', element: C, bis: day(2), prio: 'hoch', erledigt: false }));
  { const B0 = d.meta.betreuer; let j = 0; d.termine.forEach(t => { if (t.kategorie === 'Ausbildung' && !t.betreuung) t.betreuung = B0[j++ % B0.length]; }); }
}

/* Testdaten (feste Woche 19.10.2026, Grundlage der Playwright-Tests und der Grfhr-Version) */
function demoData() {
  if (UOS) return uosDemo();
  const d = blankData();
  d.meta.tag = '2026-10-19';
  defaultStructure(d);
  d.karte = DEMO_MAP; d.karteW = DEMO_MAP_W; d.karteH = DEMO_MAP_H; bmDefGeo(d);
  const Z = n => d.zuege.find(z => z.name === n);
  const G = (zn, gn) => Z(zn).gruppen.find(g => g.name === gn).id;
  const S = Z('Servizio').id, A = Z('Ambos').id, B = Z('Bivio').id, C = Z('Canale').id;
  Z('Ambos').fuehrer = 'Lt Muster'; Z('Bivio').fuehrer = 'Lt Beispiel'; Z('Canale').fuehrer = 'Lt Vorlage'; Z('Servizio').fuehrer = 'Hptfw Probe';
  Z('Ambos').stv = 'Wm Muster'; Z('Bivio').stv = 'Wm Beispiel'; Z('Canale').stv = 'Wm Vorlage'; Z('Servizio').stv = 'Fw Probe';
  const T = (datum, von, bis, element, kategorie, taetigkeit, ort = '', abhaengig = '') => d.termine.push(katNorm({ id: 't' + uid(), datum, von, bis, element, kategorie, taetigkeit, ort, abhaengig }));
  const day = '2026-10-19', day2 = '2026-10-20';
  T(day,'06:00','06:15','kp','Ausbildung','Hauptverlesen','F7');
  T(day,'06:30','07:00','kp','Rapport','Kaderrapport Kp','KP F7');
  T(day,'07:30','11:30',A,'Ausbildung','Ortskampf Ausbildung Gr','Grossmatt F7');
  T(day,'13:00','16:30',A,'Ausbildung','Sperren Reppischbrücke','K8','ab Befehl Kp Kdt');
  T(day,'07:30','11:00',B,'Ausbildung','Schiessausbildung SMW','D16');
  T(day,'12:00','13:00',B,'Ausbildung','Basis beziehen','Wulken I13');
  T(day,'13:00','16:30',B,'Ausbildung','Feuerunterstützung Lettenmatt','I13');
  T(day,'08:00','11:30',C,'Ausbildung','Verschiebung, Bezug Bereitschaftsraum','Breit K16');
  T(day,'13:15','16:30',C,'Ausbildung','Angriff Lettenmatt','I10','nach Mdg Bivio «Basis bezogen»');
  T(day,'13:15','15:00',G('Canale','Uno'),'Ausbildung','Einbruch Gebäude Nord','I10');
  T(day,'07:00','17:00',S,'Ausbildung','Betrieb KP, Fhr Unterstützung','F7');
  T(day,'11:30','12:30',S,'Logistik','Mittagessen in die Zugsräume');
  T(day,'15:00','16:00',G('Servizio','Log Gr'),'Logistik','Nachschub Mun 5,6 mm','I13');
  T(day,'07:30','17:00',S,'Sanität','San Posten Grossmatt','F7');
  T(day,'17:30','17:45','kp','Meldung','Statusmeldung Züge an KP');
  T(day,'18:00','18:45','kp','Rapport','Zfhr-Rapport, Befehlsausgabe 20.10.','KP F7');
  T(day,'19:00','20:00',A,'Besonderes','Parkdienst');
  T(day,'21:30','22:00','kp','Ausbildung','Abendverlesen');
  T(day2,'06:00','06:15','kp','Ausbildung','Hauptverlesen');
  T(day2,'07:30','11:30',A,'Ausbildung','Wiederholung Ortskampf','F7');
  T(day2,'07:30','11:30',B,'Ausbildung','Sanitätsdienstliche Ausbildung');
  T(day2,'07:30','16:00',C,'Ausbildung','Instandstellung Material');
  T(day2,'18:00','18:30','kp','Rapport','Kaderrapport');
  const AU = (von, an, art, text, bereich = '', datum = '') => d.auftraege.push({ id: 'a' + uid(), datum, von, an, art, bereich, text });
  AU('bat','kp','Auftrag','Kp 14-1/1 bildet am 19.10. im Raum Birmensdorf die Züge im Ortskampf aus und ist ab 13:00 bereit, Lettenmatt (I10) zu nehmen.','',day);
  AU('kp','','Absicht','Ich will mit Bivio aus der Basis Wulken Feuer auf Lettenmatt legen, mit Canale Lettenmatt von Süden nehmen und mit Ambos die Reppischbrücke sperren, damit der Gegner nicht nach Norden ausweichen kann.','',day);
  AU('kp',A,'Auftrag','Sperrt ab 13:00 die Reppischbrücke (K8) und verhindert ein Ausweichen des Gegners nach Norden.','',day);
  AU('kp',B,'Auftrag','Bezieht bis 13:00 die Basis in Wulken (I13) und unterstützt den Angriff Canale mit Feuer.','',day);
  AU('kp',C,'Auftrag','Nimmt nach Meldung «Basis bezogen» von Bivio Lettenmatt (I10) von Süden.','',day);
  AU('kp',S,'Auftrag','Betreibt den KP (F7), stellt Verpflegung und Nachschub Mun bis 15:00 sicher.','',day);
  AU('kp','','Besondere Anordnung','Breacher-Material pro Gruppe vollständig fassen.','Material');
  AU('kp','','Besondere Anordnung','Übungsmunition 5,6 mm: 120 Schuss pro AdA.','Munition');
  AU('kp','','Besondere Anordnung','Ortskampfanlage Grossmatt nur mit Begleitung betreten.','Infrastruktur');
  AU(A,'','Absicht','Ich will die Brücke mit Uno und Due sperren und Tre als Reserve im Raum Gupf halten.','',day);
  AU(A,G('Ambos','Uno'),'Auftrag','Sperrt Brückenkopf Nord (K8).','',day);
  AU(A,G('Ambos','Due'),'Auftrag','Sperrt Brückenkopf Süd (K9).','',day);
  AU(A,G('Ambos','Tre'),'Auftrag','Reserve im Raum Gupf (J7), bereit Uno oder Due zu verstärken.','',day);
  AU(A,G('Ambos','Quattro'),'Auftrag','Beobachtet Achse Lettenmatt–Reppisch (I9) und meldet jede Bewegung.','',day);
  AU(C,'','Absicht','Ich will mit Uno und Due Lettenmatt im Wechsel nehmen, Tre und Quattro sichern die Flanken.','',day);
  AU(C,G('Canale','Uno'),'Auftrag','Bricht in Gebäude Nord ein und säubert es.','',day);
  AU(C,G('Canale','Due'),'Auftrag','Folgt Uno und nimmt Gebäude Süd.','',day);
  d.linien = [{ id: 'g' + uid(), typ: 'grenze', ebene: 'zug', pts: [[0.43, 0.06], [0.47, 0.32], [0.52, 0.55], [0.58, 0.97]], links: 'Ambos', rechts: 'Bivio', quelle: 'kp' }];
  { const B = d.meta.betreuer; let k = 0; d.termine.forEach(t => { if (t.kategorie === 'Ausbildung' && t.element !== 'kp') t.betreuung = B[k++ % B.length]; }); }
  const L = (partei, nr, feld, bezeichnung, anzahl, mittel, taetigkeit, quelle, zeit) => d.lage.push({ id: 'l' + uid(), partei, nr, feld, bezeichnung, anzahl, mittel, taetigkeit, quelle, zeit, betrifft: 'kp', aktiv: true, x: null, y: null });
  L('Rot',1,'I10','Gegner Gr in Lettenmatt','6','Stgw, 1 LMg','hält Gebäude Nord', G('Canale','Uno'), day + 'T07:40');
  const SG = (i, fn, size, st = '') => { d.lage[i].sig = normSig({ fn, size, st }); };
  L('Rot',2,'K9','Beobachtungsposten','2','Fernglas, Funk','beobachtet Brücke', G('Ambos','Quattro'), day + 'T08:15');
  L('Blau',1,'I13','Basis Bivio','Zug','SMW, LMg','bezieht Basis', B, day + 'T12:00');
  L('Blau',2,'F7','KP Kp','','','Führung', 'kp', day + 'T06:00');
  L('Blau',3,'K16','Bereitschaftsraum Canale','Zug','','bereit', C, day + 'T11:30');
  L('Blau',4,'K8','Sperre Ambos','Zug','','sperrt', A, day + 'T13:00');
  L('Rot',3,'M12','Fahrzeuge, vermutlich Aufklärung','2 Fz','','Bewegung nach Westen', 'kp', day + 'T09:30');
  SG(0,'inf','gr'); SG(1,'p-beob',''); SG(2,'inf','zug'); SG(3,'p-stab',''); SG(4,'inf','zug'); SG(5,'p-hind',''); SG(6,'pzaufkl','trp','gepl');
  // Status-Beispiele
  const pers = gid => d.personen.filter(p => p.gruppeId === gid);
  pers(G('Bivio','Uno'))[3].status = 'verletzt (selbständig)';
  pers(G('Canale','Tre'))[2].status = 'abwesend'; pers(G('Canale','Tre'))[6].status = 'abwesend';
  pers(G('Canale','Tre'))[7].status = 'verletzt (nicht selbständig)';
  pers(G('Ambos','Due'))[1].mat = 'Mangel'; pers(G('Ambos','Due'))[1].bem = 'Rammbock defekt';
  d.systeme[G('Ambos','Due')].Fz = 'eingeschränkt'; d.systeme[G('Ambos','Due')].bem = 'Fz: Reifen';
  d.systeme[G('Canale','Tre')].LMg = 'ausgefallen'; d.systeme[G('Canale','Tre')].bem = 'LMg in Rep';
  d.antraege.push({ id: 'r' + uid(), zeit: day + 'T09:10', von: G('Canale','Tre'), an: C, typ: 'Verstärkung', text: '2 AdA als Ersatz für Abwesende', status: 'offen' });
  d.antraege.push({ id: 'r' + uid(), zeit: day + 'T10:05', von: G('Ambos','Due'), an: A, typ: 'Nachschub Mun/Mat', text: 'Ersatz Rammbock', status: 'offen' });
  d.antraege.push({ id: 'r' + uid(), zeit: day + 'T05:45', von: 'kp', an: '', typ: 'Änderung', text: 'Zfhr-Rapport neu 18:00 statt 17:30', status: 'erledigt' });
  d.meta.stand = new Date().toISOString();
  d.meta.fresh = true;
  { // Beispielnamen «Nachname Vorname»
    const NN = ['Muster','Keller','Meier','Brunner','Frei','Gerber','Huber','Steiner','Baumann','Fischer','Weber','Schmid','Graf','Wyss','Roth','Suter','Moser','Bühler','Zürcher','Hofer','Lüthi','Kunz','Marti','Bachmann'];
    const VN = ['Hans','Marco','Luca','Jan','Nico','Simon','Lars','Tim','Noah','Elias','Jonas','David','Fabian','Kevin','Raphael','Samuel','Joel','Dominik','Florian','Pascal','Lukas'];
    d.personen.forEach((p, i) => { if (!p.name) { p.name = NN[(i * 7) % NN.length] + ' ' + VN[(i * 5) % VN.length]; if (!p.grad) p.grad = isGrfhr(p) ? 'Kpl' : 'Sdt'; } });
  }
  spzDemo(d); spzPrune(d);
  return d;
}

function uosDemo() {
  const d = blankData(); d.meta.tag = '2026-10-19'; defaultStructure(d);
  d.karte = DEMO_MAP; d.karteW = DEMO_MAP_W; d.karteH = DEMO_MAP_H;
  const K = d.zuege[0], [G1, G2, G3] = K.gruppen.map(g => g.id);
  K.fuehrer = 'Hptm Muster'; K.stv = 'Oblt Beispiel'; K.gruppen[0].fuehrer = 'Kpl Keller'; K.gruppen[1].fuehrer = 'Kpl Meier'; K.gruppen[2].fuehrer = 'Kpl Brunner';
  const T = (datum, von, bis, element, kategorie, taetigkeit, ort = '') => d.termine.push(katNorm({ id: 't' + uid(), datum, von, bis, element, kategorie, taetigkeit, ort, abhaengig: '' }));
  const day = '2026-10-19', day2 = '2026-10-20';
  T(day, '06:00', '06:15', K.id, 'Ausbildung', 'Hauptverlesen', 'F7');
  T(day, '06:30', '07:00', K.id, 'Rapport', 'Tagesbefehl Klasse', 'Theorieraum');
  T(day, '07:30', '11:30', G1, 'Ausbildung', 'Führen einer Gruppe im Ortskampf', 'Grossmatt F7');
  T(day, '07:30', '11:30', G2, 'Ausbildung', 'Befehlsgebung Gruppe', 'Theorieraum');
  T(day, '07:30', '11:30', G3, 'Ausbildung', 'Schiessausbildung SMW', 'D16');
  T(day, '11:30', '12:30', K.id, 'Logistik', 'Mittagessen');
  T(day, '13:00', '16:30', K.id, 'Ausbildung', 'Gefechtsübung Lettenmatt', 'I10');
  T(day, '17:00', '18:00', K.id, 'Rapport', 'Besprechung Gefechtsübung', 'Theorieraum');
  T(day, '21:30', '22:00', K.id, 'Ausbildung', 'Abendverlesen');
  T(day2, '06:00', '06:15', K.id, 'Ausbildung', 'Hauptverlesen');
  T(day2, '07:30', '11:30', K.id, 'Ausbildung', 'Sanitätsdienstliche Ausbildung');
  T(day2, '13:00', '16:30', G1, 'Ausbildung', 'Wiederholung Ortskampf', 'F7');
  T(day2, '13:00', '16:30', G2, 'Ausbildung', 'Schiessausbildung SMW', 'D16');
  T(day2, '13:00', '16:30', G3, 'Ausbildung', 'Führen einer Gruppe im Ortskampf', 'F7');
  { const B = d.meta.betreuer; let k = 0; d.termine.forEach(t => { if (t.kategorie === 'Ausbildung') t.betreuung = B[k++ % B.length]; }); }
  const L = (partei, nr, feld, bezeichnung, anzahl, mittel, taetigkeit, quelle, zeit, sig) => d.lage.push({ id: 'l' + uid(), partei, nr, feld, bezeichnung, anzahl, mittel, taetigkeit, quelle, zeit, betrifft: K.id, aktiv: true, x: null, y: null, sig: normSig(sig) });
  L('Rot', 1, 'E5', 'Gegner Gr in Lettenmatt', '6', 'Stgw, 1 LMg', 'hält Gebäude Nord', G1, day + 'T07:40', { fn: 'inf', size: 'gr' });
  L('Rot', 2, 'F4', 'Beobachtungsposten', '2', 'Fernglas, Funk', 'beobachtet Brücke', G2, day + 'T08:15', { fn: 'p-beob', size: '' });
  L('Blau', 1, 'C4', 'Basis Klasse', 'Klasse', '', 'bereit', K.id, day + 'T12:00', { fn: 'inf', size: 'zug' });
  L('Blau', 2, 'D6', 'Gr 1', 'Gr', '', 'greift an', G1, day + 'T13:00', { fn: 'inf', size: 'gr' });
  const pers = gid => d.personen.filter(p => p.gruppeId === gid);
  pers(G2)[3].status = 'verletzt (selbständig)'; pers(G3)[5].status = 'abwesend'; pers(G1)[2].mat = 'Mangel'; pers(G1)[2].bem = 'Schutzbrille fehlt';
  const NN = ['Muster','Keller','Meier','Brunner','Frei','Gerber','Huber','Steiner','Baumann','Fischer','Weber','Schmid','Graf','Wyss','Roth','Suter','Moser','Bühler','Zürcher','Hofer','Lüthi','Kunz','Marti','Bachmann','Widmer','Ammann','Egli','Kaufmann','Lehmann','Vogel'];
  const VN = ['Hans','Marco','Luca','Jan','Nico','Simon','Lars','Tim','Noah','Elias','Jonas','David','Fabian','Kevin','Raphael','Samuel','Joel','Dominik','Florian','Pascal','Lukas'];
  d.personen.forEach((p, i) => { p.name = NN[i % NN.length] + ' ' + VN[(i * 5) % VN.length]; p.grad = 'Kpl'; });
  d.personen.forEach((p, i) => { ['1', '2', '3', '4', '5', '10', '11', '20'].forEach((th, j) => { if ((i + j) % 4) d.ausb.push({ id: ausbId(p.id, th), pid: p.id, thema: th, st: 'ok' }); }); });
  d.meta.stand = new Date().toISOString(); d.meta.fresh = true;
  return d;
}
/* Verband-Hilfen */
const extList = () => (D && D.meta && Array.isArray(D.meta.extern)) ? D.meta.extern : [];
const extOn = (x, d) => !x.tag || x.tag === d;
const isExt = id => !!id && extList().some(x => x.id === id);
function elements() {
  const list = [{ id: 'kp', type: 'kp', name: 'Kp', short: 'Kp', zugId: null }];
  D.zuege.forEach(z => {
    list.push({ id: z.id, type: 'zug', name: UOS ? 'Klasse ' + z.name : z.name, short: UOS ? 'Klasse' : z.name, zugId: z.id });
    z.gruppen.forEach(g => list.push({ id: g.id, type: 'gr', name: UOS ? g.name : grLbl(z, g), short: g.name, zugId: z.id }));
  });
  extList().forEach(x => list.push({ id: x.id, type: 'ext', name: x.name, short: x.name, zugId: null }));
  return list;
}
let _elCache = null;
function el(id) {
  if (id === 'bat') return { id: 'bat', type: 'bat', name: 'Bat', short: 'Bat' };
  if (!id) return { id: '', type: '', name: 'alle', short: 'alle' };
  if (!_elCache) { _elCache = {}; elements().forEach(e => _elCache[e.id] = e); }
  return _elCache[id] || { id, type: '?', name: '(gelöscht)', short: '?' };
}
const zugOf = id => D.zuege.find(z => z.id === id);
const ZUG_COL = {}; // Zugfarben entfernt (Joshua 07.12.2026)
const zCol = z => z ? ZUG_COL[String(z.name || '').trim().toLowerCase()] || '' : '';
const elZCol = id => { const e = el(id); return e && e.zugId ? zCol(zugOf(e.zugId)) : ''; };
const zcSt = c => c ? ` style="--zc:${c}"` : '';
const STV_LBL = UOS ? 'Klassenchef' : 'Stv'; // UOS: Klassenchef statt Stv
const grLbl = (z, g) => UOS ? g.name : z.name + ' ' + g.name; // Gruppenbezeichnung (UOS ohne Klassenname)
const grOf = id => { for (const z of D.zuege) { const g = z.gruppen.find(g => g.id === id); if (g) return { z, g }; } return null; };

/* Speichern */
let saveTimer = null;
function touch(rerenderHeader = false) {
  D.meta.stand = new Date().toISOString();
  D.meta.fresh = false;
  _elCache = null;
  clearTimeout(saveTimer);
  $('#save-state').textContent = 'speichert …';
  saveTimer = setTimeout(() => { save(); }, 250);
  if (rerenderHeader) renderHeader();
}
function save() {
  if (typeof AP_SW !== 'undefined' && AP_SW) { const v = AP_SW.vid; apUnswap(); try { save(); } finally { apSwap(v); } return; }
  try { localStorage.setItem(LS_KEY, JSON.stringify(D)); $('#save-state').textContent = 'gespeichert ' + fmtStand().slice(-5); if (window.FSYNC && FSYNC.S.dir && !BSP) FSYNC.queue(); }
  catch (e) { $('#save-state').textContent = 'Speichern im Browser nicht möglich: bitte «Daten sichern» verwenden'; }
}
function load() {
  try { const s = localStorage.getItem(LS_KEY); if (s) { D = migrate(JSON.parse(s)); return; } } catch (e) {}
  if (GR_MODE) { grDemo(); return; }
  D = BSP ? bspData() : (() => { const d = blankData(); defaultStructure(d); return d; })(); save(); // Start ohne Beispieldaten (02.12.2026); Beispiel nur über Einstellungen
}
function migrate(d) {
  const b = blankData();
  d.meta = Object.assign(b.meta, d.meta || {});
  if (d.meta.kdt === 'Hptm Dossenbach | Einh BO') d.meta.kdt = ''; if (d.meta.verband === 'Inf DD RS Kp 14-1/1') d.meta.verband = ''; // alte Vorbelegung
  ['zuege','personen','termine','auftraege','lage','antraege','linien','ausb','pend','lektionen','lbew','kader','hkader','glStore','befehle'].forEach(k => { if (!Array.isArray(d[k])) d[k] = []; });
  if (!d.systeme) d.systeme = {};
  try { miMig(d); } catch (e) { }
  if (!d.tomb) d.tomb = {};
  bmDefGeo(d);
  d.personen.forEach(p => { if (/^(inf|ada|sdt)( ?\d+)?$/i.test(String(p.funktion || '').trim())) p.funktion = ''; }); // Funktion Inf entfällt (10.12.)
  if (d.meta.kkFn) Object.keys(d.meta.kkFn).forEach(k => { const l = d.meta.kkFn[k]; if (Array.isArray(l) && l.includes('INF')) { const n = l.filter(x => x !== 'INF'); if (n.length) d.meta.kkFn[k] = n; else delete d.meta.kkFn[k]; } });
  if (!d.meta.wmDef) { d.personen.forEach(p => { if (p.funktion === 'Gfhr' && !p.grad) p.grad = 'Wm'; }); d.meta.wmDef = 1; }
  (d.termine || []).forEach(x => { if (x.kategorie === 'Auftrag/Ausbildung' || x.kategorie === 'Auftrag') x.kategorie = 'Ausbildung'; katNorm(x); });
  (d.lage || []).forEach(l => { if (l.partei !== 'Rot' && l.partei !== 'Blau') l.partei = 'Rot'; });
  (d.ausb || []).forEach(r => { if (String(r.thema).startsWith('k:')) { r.thema = r.thema.slice(2); r.id = 'ab|' + r.pid + '|' + r.thema; } });
  /* Systeme Führung/VBR/Breacher/SMW/Funk/Bemerkung entfallen (Joshua 10.12.2026) */
  if (!d.meta.sysNo) { d.meta.systemTypen = []; d.meta.sysNo = 1; }
  if (!d.meta.sysMi && Array.isArray(d.meta.systemTypen)) { d.meta.systemTypen = d.meta.systemTypen.filter(x => !['Fz', 'LMg', 'Mun', 'Betr.Stoff'].includes(x)); d.meta.sysMi = 1; } /* jetzt Mittel (Leistung) */
  if (!d.meta.dsid) d.meta.dsid = 'ds' + uid() + uid();
  if (!d.meta.noAP) { d.pend = (d.pend || []).filter(p => !/^pd(ib|ort)\|/.test(p.id || '')); (d.termine || []).forEach(x => { delete x.inBearb; delete x.ortPendOff; }); d.meta.noAP = 1; }
  spMig(d); spMig2(d);
  delete d._from; delete d._fromName;
  return d;
}

/* ===================== Status-Berechnung ===================== */
const SYS_RANK = { 'n/a': 0, 'ok': 1, 'eingeschränkt': 2, 'ausgefallen': 3 };
const AMP_RANK = { na: 0, gruen: 1, gelb: 2, rot: 3 };
/* ---- Leistung (04.12.2026, Konzept Joshua): Mittel ↔ taktische Leistungen nach BFA 17 (Reglement 50.041) ----
   Zwei Achsen: Bewegung B0–B3, Wirkung W0–W6. Anfangsbestand der Mittel = Einsatzgliederung (D.systeme[gid].mi),
   Ist = D.systeme[gid].miIst (fehlt ein Wert, gilt der Anfangsbestand). Kompetenz aus Ausbildungsterminen.
   Termine: Einsatz/Ausbildung = Belastung, Verpflegung/Ruhe/ID/WEB/Sport = Ressource. */
const MI = [
  ['fahrer', 'Fahrer', 'Pers'],
  ['lmg', 'LMG', 'Wf'], ['rgw', 'RGW', 'Wf'],
  ['mStgw', 'Stgw', 'Mun'], ['mLmg', 'LMG', 'Mun'], ['mHg', 'HG', 'Mun'], ['mIk', 'IK', 'Mun'], ['mNbk', 'NBK', 'Mun'], ['mRgw', 'RGW', 'Mun'], ['mSpr', 'Sprengladung', 'Mun'], ['mLeu', 'Leucht', 'Mun'],
  ['mtf', 'MTF', 'Fz'], ['gmtf', 'GMTF', 'Fz'], ['spz', 'SPz', 'Fz'], ['km', 'Kraftstoff (km)', 'Fz'],
  ['san', 'San-Material', 'San']];
const MI_L = k => { const r = MI.find(x => x[0] === k); return r ? (r[2] === 'Mun' ? 'Mun ' : '') + r[1] : k; };
const FZ_PL = { mtf: 10, gmtf: 8, spz: 7 };
const LST = [
  ['B0', 'ortsfest', ['sich bereithalten']],
  ['B1', 'zu Fuss', ['Marsch zu Fuss', 'sich lösen', 'zurückziehen', 'umgehen', 'infiltrieren', 'exfiltrieren', 'erkunden']],
  ['B2', 'motorisiert', ['Marsch mot', 'verschieben', 'transportieren', 'evakuieren', 'Aufnahme']],
  ['B3', 'geschützt', ['Annäherung', 'eskortieren', 'offenhalten', 'öffnen']],
  ['W0', 'Selbstschutz', []],
  ['W1', 'beobachten', ['beobachten', 'überwachen', 'beleuchten']],
  ['W2', 'sichern', ['sichern', 'bewachen', 'kontrollieren', 'Checkpoint', 'durchsuchen', 'absperren']],
  ['W3', 'halten', ['halten', 'Stützpunkt', 'Gegenstoss', 'binden']],
  ['W4', 'sperren', ['sperren', 'stoppen', 'kanalisieren']],
  ['W5', 'überfallen', ['überfallen', 'Hinterhalt', 'gewaltsam aufklären']],
  ['W6', 'angreifen', ['nehmen', 'Handstreich', 'säubern', 'Gegenangriff', 'verfolgen']]];
/* Leistungsstufe → nötige Kompetenzen (Stoffplan Inf, Joshua 10.12.2026; Stufen bauen über pre aufeinander auf; B2/B3: Fahrer über FZ_KOMP, B3 nur mit Besatzern) */
const LST_KOMP = { B1: ['K1.1', 'K1.2', 'K1.3', 'K1.4', 'K1.5', 'K1.6.1', 'K1.6.2', 'K2.1', 'K2.2', 'K2.3', 'K11.3', 'K11.6'],
  W1: ['K2.4', 'K5.1', 'K11.2'],
  W2: ['K3.1', 'K3.2', 'K3.3', 'K3.4', 'K3.5', 'K12.1', 'K12.2', 'K5.9', 'K5.4', 'K5.5', 'K5.6', 'K5.8', 'K5.7'],
  W3: ['K5.2', 'K5.3', 'K8.1', 'K8.2', 'K11.1', 'K11.3', 'K11.5', 'K9.1.1', 'K9.1.2', 'K9.1.3', 'K9.1.4'],
  W4: ['K9.2.1', 'K9.2.2', 'K9.2.3'],
  W5: ['K11.4', 'K5.4', 'K5.5', 'K5.6', 'K5.8', 'K5.7'],
  W6: ['K13.1', 'K13.2', 'K13.3', 'K8.3'] };
const lstCode = v => { const r = LST.find(x => x[0] === v || x[2].includes(v)); return r ? r[0] : ''; };
const lstName = c => (LST.find(x => x[0] === c) || ['', c || '–'])[1];
const lstTip = c => { const r = LST.find(x => x[0] === c); return r ? (c[0] === 'B' ? 'Bewegung: ' : 'Wirkung: ') + r[1] + (r[2].length ? ' (' + r[2].join(', ') + ')' : '') : ''; };
const RES_KAT = ['Verpflegung', 'Ruhe', 'ID', 'WEB', 'Sport'], LAST_KAT = ['Einsatz', 'Ausbildung'];
const katGrp = k => RES_KAT.includes(k) ? 'Ressource' : k, resArt = t => t.kategorie === 'Ressource' ? t.res || '' : t.kategorie;
const miRec = gid => D.systeme[gid] || (D.systeme[gid] = { bem: '' });
/* Fahrer automatisch aus der Kompetenz Fahrausbildung (K9.5.1 MTF, K9.5.2 GMTF, K9.5.3 SPz) */
const BES_FN = 'BES';
const FZ_KOMP = { mtf: 'K9.5.1', gmtf: 'K9.5.2', spz: 'K9.5.3' };
const drvOf = (gid, ef) => { const ok = {}; (D.ausb || []).forEach(a => { if (a.st === 'ok') (ok[a.pid] = ok[a.pid] || new Set()).add(String(a.thema)); });
  return D.personen.filter(p => p.gruppeId === gid && (!ef || pEf(p))).map(p => Object.keys(FZ_KOMP).filter(k => ok[p.id] && ok[p.id].has(FZ_KOMP[k]))).filter(t => t.length); };
/* Anfangsbestand: Mittel je Soldat (p.mi) und je Fahrzeug (D.systeme[gid].fz = [{id, typ, nr, mi}]) */
const FZ_T = [['mtf', 'MTF'], ['gmtf', 'GMTF'], ['spz', 'SPz']];
const MI_P = ['lmg', 'rgw', 'mStgw', 'mLmg', 'mHg', 'mIk', 'mNbk', 'mRgw', 'mSpr', 'mLeu', 'san'];
const MI_F = [...MI_P, 'km'];
/* Hauptmittel aus der Funktion, Zusatzsysteme je Soldat (p.zs) */
/* Hauptwaffe: gewählt (p.hw) oder aus der Funktion */
/* System nur mit Kompetenz (Joshua 11.12.2026): Zuordnung System → Kompetenz-ID des Stoffplans; ohne kkHas (Katalog) frei */
const SYS_K = { lmg: 'K9.1', rgw: 'K9.2' }, _skC = new Map();
const sysOk = (p, k) => { const id = SYS_K[k]; if (!id || !p || typeof kkHas !== 'function') return true; const c = p.id + '|' + id;
  if (!_skC.has(c)) { if (!_skC.size) setTimeout(() => _skC.clear(), 0); let v = true; try { v = !!kkHas(p.id, id); } catch (e) { v = true; } _skC.set(c, v); } return _skC.get(c); };
const hwOf = p => { const f = String(p.funktion || ''); let k = p.hw || (/lmg/i.test(f) ? 'lmg' : /rgw/i.test(f) ? 'rgw' : 'stgw'); if (k !== 'stgw' && !sysOk(p, k)) k = 'stgw'; return k === 'lmg' ? ['lmg', 'LMG', 'mLmg'] : k === 'rgw' ? ['rgw', 'RGW', 'mRgw'] : ['', 'Stgw', 'mStgw']; };
/* Funktion: Auswahl Grfhr, TrpC, LMg, RGW, Dro (Joshua 11.12.2026); gespeichert als FN_L-Kennung, ein anderer bestehender Wert bleibt als eigene Option erhalten */
const FN_SEL = [['', '–'], ['GRFHR', 'Grfhr'], ['TRP C', 'TrpC'], ['LMG', 'LMg'], ['RGW', 'RGW'], ['DRO', 'Dro']];
const fnSel = (m, ro) => { const f = String(m.funktion || '').trim(), k = fnOf(f), v = k && FN_SEL.some(o => o[0] === k[0]) ? k[0] : f, O = v && !FN_SEL.some(o => o[0] === v) ? [...FN_SEL, [v, v]] : FN_SEL;
  return sel(v, O, `class="gm-fn" data-tbl="personen" data-id="${esc(m.id)}" data-key="funktion" title="Funktion"${ro}`); };
/* Soldatenzeile (Joshua 11.12.2026): Grad, Name und Funktion nur im Bearbeitungsmodus (ui.glEd) änderbar; Name antippen = Kompetenzen des Sdt; Funktion sonst aus der Spez-Kompetenz */
const KK_IC = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="6"/><path d="M8.5 14 7 22l5-3 5 3-1.5-8"/></svg>';
/* Kompetenzbaum nur, wenn vorhanden (kkOpen aus dem Stoffplan-Baum); sonst keine Knöpfe */
/* Selektion nur noch als Knopf im Status neben Kompetenz, nur Kp Kdt (Joshua 11.12.2026) */
const selBtn = () => isKp() && typeof window.fkLink === 'function' ? `<button class="ico kk-go" data-kasel="1" title="Selektion"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5h18l-7 8v6l-4 2v-8z"/></svg></button>` : '';
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-kasel]'); if (!b) return; ev.preventDefault(); if (typeof K !== 'undefined' && K) K.full = K.full || { sel: K.sel, mt: 'st' }; document.body.classList.add('fk-full'); window.fkLink('sel'); });
const kkOn = () => typeof kkOpen === 'function';
const kkGo = o => { if (kkOn()) kkOpen(o); };
const kkBtn = (a, id, t) => kkOn() ? `<button class="ico kk-go" data-${a}="${id}" title="${t}">${KK_IC}</button>` : '';
const fnLbl = f => { const k = fnOf(f), o = k && FN_SEL.find(x => x[0] === k[0]); return o ? o[1] : k ? k[0][0] + k[0].slice(1).toLowerCase() : String(f || ''); };
const gmPers = (m, ro) => ui.glEd && !ro ? `<input data-tbl="personen" data-id="${esc(m.id)}" data-key="grad" value="${esc(m.grad)}" placeholder="Sdt"><input data-tbl="personen" data-id="${esc(m.id)}" data-key="name" value="${esc(m.name)}" placeholder="Name">${fnSel(m, '')}`
  : `<span class="gm-gr">${esc(m.grad || '')}</span>${kkOn() ? `<button type="button" class="gm-nm" data-kkp="${esc(m.id)}" title="Kompetenzen">` : '<span class="gm-nm">'}${esc(String(m.name || '').trim().split(/\s+/)[0] || '–')}${kkOn() ? '</button>' : '</span>'}<span class="gm-fnt" title="Funktion">${esc(fnLbl(m.funktion))}</span>`;
const glEdBtn = () => isAdm() || !isKp() ? `<button class="ico gl-ed${ui.glEd ? ' on' : ''}" data-gled="1" title="Bearbeiten"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></button>` : '';
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-gled],[data-kkp],[data-kkz],[data-kkg],[data-kkk]'); if (!b) return; ev.preventDefault();
  if (b.dataset.gled) { ui.glEd = !ui.glEd; render(); return; }
  if (b.dataset.kkp) { kkGo({ p: b.dataset.kkp }); return; } if (b.dataset.kkz) { kkGo({ z: b.dataset.kkz }); return; } if (b.dataset.kkk) { kkGo({}); return; } kkGo({ g: b.dataset.kkg }); });
/* Funktion automatisch aus der Spez-Kompetenz (kkSpez: LMG, RGW, DRO), ausser im Bearbeitungsmodus gesetzt (p.fnMan); Grfhr/TrpC bleiben. Standardsystem folgt der Funktion (hwOf) */
function fnSync() { if (typeof kkSpez !== 'function') return; let ch = false;
  D.personen.forEach(p => { if (p.fnMan || !inZug(p.gruppeId)) return; const c = fnOf(p.funktion); if (c && (c[0] === 'GRFHR' || c[0] === 'TRP C')) return;
    let S = []; try { S = kkSpez(p.id) || []; } catch (e) { return; } const v = S.find(k => FN_SEL.some(o => o[0] === k)); if (v && (!c || c[0] !== v)) { p.funktion = v; stamp(p); ch = true; } });
  if (ch) touch(); }
document.addEventListener('change', ev => { const t = ev.target; if (!t || !t.classList || !t.classList.contains('gm-fn')) return; const p = D.personen.find(x => x.id === t.dataset.id); if (p) p.fnMan = !!t.value; }, true);
const GS_O = [['einsatzfähig', 'einsatzfähig', 'g', '<path d="M5 12.5l4.5 4.5L19 7"/>'], ['verletzt (selbständig)', 'verletzt, selbständig', 'y', '<path d="M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z"/>'], ['verletzt (nicht selbständig)', 'verletzt, nicht selbständig', 'r', '<path d="M2.5 15h19M5 15v3.5M19 15v3.5"/><circle cx="6.5" cy="11" r="2"/><path d="M9.5 12.5h10"/>']];
const gsBtns = (m, ro) => { const v = m.status && m.status !== 'abwesend' ? m.status : 'einsatzfähig'; return `<span class="gm-gsb" title="Gesundheit">${GS_O.map(([k, t, c, d]) => `<button type="button" class="gs-${c}${v === k ? ' on' : ''}" data-pst="${esc(m.id)}|${k}" title="${t}"${ro}><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg></button>`).join('')}</span>`; };
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-pst]'); if (!b || b.disabled) return; const [id, v] = b.dataset.pst.split('|'), p = D.personen.find(x => x.id === id); if (!p || !canEdit('personen', p)) return; p.status = v; stamp(p); touch(); render(); });
const ZS = [['rgw', 'RGW', 'mRgw'], ['lmg', 'LMG', 'mLmg'], ['mHg', 'HG'], ['mIk', 'IK'], ['mNbk', 'NBK'], ['mSpr', 'Sprengladung'], ['san', 'San-Material'], ['mLeu', 'Leucht']];
const zsOf = p => { const hw = hwOf(p)[0], m = p.mi || {}; return ZS.filter(([k, , mk]) => k !== hw && sysOk(p, k) && ((p.zs || []).includes(k) || +m[k] > 0)); };
const pMi = p => { const m = Object.assign({}, p.mi); const hw = hwOf(p)[0]; if (hw) m[hw] = 1; (p.zs || []).forEach(k => { const z = ZS.find(x => x[0] === k); if (z && z[2] && !(+m[k] > 0) && sysOk(p, k)) m[k] = 1; }); return m; };
const fzOf = gid => (D.systeme[gid] || {}).fz || [];
const miSoll = (gid, k) => { if (k === 'fahrer') return drvOf(gid).length; const F = fzOf(gid);
  if (FZ_PL[k]) return F.filter(f => f.typ === k).length;
  if (k === 'km') { const v = F.map(f => +((f.mi || {}).km || 0)).filter(x => x > 0); return v.length ? Math.min(...v) : 0; }
  return D.personen.filter(p => p.gruppeId === gid).reduce((a, p) => a + +(pMi(p)[k] || 0), 0) + F.reduce((a, f) => a + +((f.mi || {})[k] || 0), 0); };
const miIst = (gid, k) => { if (k === 'fahrer') return drvOf(gid, true).length; const r = (D.systeme[gid] || {}).miIst || {}; return r[k] == null || r[k] === '' ? miSoll(gid, k) : +r[k]; };
const tmAbs = (t, k) => { const s = Date.parse(t.datum + 'T' + (t.von || '00:00')); if (k === 'von') return s; const e = Date.parse(t.datum + 'T' + (t.bis || t.von || '00:00')); return e <= s ? e + 864e5 : e; };
/* Umfang: Gruppen-Ids und Termin-Elemente eines Verbands (gr / zug / kp) */
function lstScope(kind, id) {
  if (kind === 'gr') { const z = D.zuege.find(x => x.gruppen.some(g => g.id === id)); return { gids: [id], els: [id, z ? z.id : '', 'kp'], own: [id], zids: z ? [z.id] : [] }; }
  if (kind === 'zug') { const z = D.zuege.find(x => x.id === id); const g = z ? z.gruppen.map(x => x.id) : []; return { gids: g, els: [id, 'kp', ...g], own: [id], zids: [id] }; }
  const g = D.zuege.flatMap(z => z.gruppen.map(x => x.id)); return { gids: g, els: ['kp', ...D.zuege.map(z => z.id), ...g], own: ['kp'], zids: D.zuege.map(z => z.id) }; }
function lstAgg(gids) {
  const A = { soll: {}, ist: {}, drv: gids.flatMap(g => drvOf(g, true)), ef: 0, gv: 0, lg: 0, best: 0, nG: gids.length, funk: 'ok' };
  MI.forEach(([k]) => { A.soll[k] = 0; A.ist[k] = 0; });
  const km = [];
  gids.forEach(gid => { MI.forEach(([k]) => { if (k === 'km') { if (miSoll(gid, k) || miIst(gid, k)) km.push([miSoll(gid, k), miIst(gid, k)]); return; } A.soll[k] += miSoll(gid, k); A.ist[k] += miIst(gid, k); });
    D.personen.filter(p => p.gruppeId === gid).forEach(p => { A.best++; const q = pSt(p); if (q === 'einsatzfähig') A.ef++; else if (q === 'verletzt (selbständig)') A.gv++; else if (q === 'verletzt (nicht selbständig)') A.lg++; });
    const f = (D.systeme[gid] || {}).Funk; if (f === 'ausgefallen' || (f === 'eingeschränkt' && A.funk === 'ok')) A.funk = f; });
  if (km.length) { A.soll.km = Math.min(...km.map(x => x[0])); A.ist.km = Math.min(...km.map(x => x[1])); } /* Reichweite = kleinste im Verband */
  return A; }
function lstKomp(S, code) {
  const nrs = LST_KOMP[code] || []; if (!nrs.length || !S.gids.length) return null;
  const now = Date.now(), done = new Set();
  D.termine.forEach(t => { if (t.kategorie === 'Ausbildung' && t.kompetenzen && S.els.includes(t.element) && tmAbs(t, 'bis') <= now) parseKomp(t.kompetenzen).forEach(n => done.add(n)); });
  const okP = {}; (D.ausb || []).forEach(a => { if (a.st === 'ok') (okP[a.thema] = okP[a.thema] || new Set()).add(a.pid); });
  let n = 0; const miss = [];
  const okU = (id, nr) => (okP[String(nr)] || new Set()).has(id), vb = () => false;
  nrs.forEach(nr => { let ok = done.has(nr); if (!ok && vb(nr)) ok = S.gids.length && (S.zids.length && S.zids.every(z => okU(z, nr)) || S.gids.every(g => okU(g, nr) || S.zids.some(z => okU(z, nr) && D.zuege.find(x => x.id === z && x.gruppen.some(y => y.id === g))))); else if (!ok) { const P = D.personen.filter(p => S.gids.includes(p.gruppeId)); const Q = P.filter(p => !noAusb(p) && kkPfl(p, nr)); ok = !Q.length || (okP[String(nr)] ? Q.filter(p => okP[String(nr)].has(p.id)).length * 2 >= Q.length : false); } if (ok) n++; else miss.push(nr); });
  return { n, of: nrs.length, miss }; }
const _lstC = new Map();
function lstEval(kind, id) { const ck0 = kind + '|' + id; if (_lstC.has(ck0)) return _lstC.get(ck0); if (!_lstC.size) setTimeout(() => _lstC.clear(), 0); const R0 = lstEval0(kind, id); _lstC.set(ck0, R0); return R0; }
function lstEval0(kind, id) {
  const S = lstScope(kind, id), A = lstAgg(S.gids), G = Math.max(1, A.nG), M = D.meta, R = { S, A, L: {} };
  const lvP = (ist, soll) => soll > 0 ? (ist * 100 / soll >= M.gelb ? 'g' : ist * 100 / soll >= M.rot ? 'y' : 'r') : (ist > 0 ? 'g' : 'r');
  const ck = (lbl, lv, ist, soll, ant) => ({ lbl, lv, ist, soll, ant: lv === 'g' ? '' : ant || '' });
  const mi = k => ck(MI_L(k), lvP(A.ist[k], A.soll[k]), A.ist[k], A.soll[k], MI_L(k) + ' +' + Math.max(1, A.soll[k] - A.ist[k]));
  const geh = A.ef + A.gv, fuss = 3 * G, schutz = 5 * G, trag = geh - 4 * A.lg, need = geh + 3 * A.lg;
  const komp = code => { const k = lstKomp(S, code); if (!k) return null; const c = ck('Ausbildung ' + lstName(code), k.n * 100 / k.of >= M.gelb ? 'g' : 'y', k.n, k.of, ''); c.komp = k.miss; return c; };
  const seats = keys => { const v = []; keys.forEach(k => { for (let i = 0; i < A.ist[k]; i++) v.push(k); }); v.sort((a, b) => FZ_PL[b] - FZ_PL[a]);
    const dr = A.drv.slice(), idle = []; let pl = 0;
    v.forEach(k => { let bi = -1; dr.forEach((t, i) => { if (t.includes(k) && (bi < 0 || t.length < dr[bi].length)) bi = i; }); if (bi >= 0) { dr.splice(bi, 1); pl += FZ_PL[k]; } else idle.push(k); });
    return { pl, idle }; };
  const fzCk = (keys, lbl) => { const s = seats(keys); let ant = []; if (s.pl < need) { let miss = need - s.pl; const fn = {}; let f = 0; while (miss > 0 && f < s.idle.length) { const k = s.idle[f]; miss -= FZ_PL[k]; fn[k] = (fn[k] || 0) + 1; f++; } Object.keys(fn).forEach(k => ant.push('Fahrer ' + (k === 'mtf' ? 'MTF' : k.toUpperCase()) + ' +' + fn[k])); if (miss > 0 && A.lg) { const a = Math.min(A.lg, Math.ceil(miss / 3)); ant.push('Abschub ' + a + ' liegend'); miss -= a * 3; } if (miss > 0) ant.push(lbl + ' +' + Math.ceil(miss / (FZ_PL[keys[keys.length - 1]] || 8))); }
    return ck('Plätze ' + lbl, s.pl >= need ? 'g' : 'r', s.pl, need, ant.join(', ')); };
  /* B3 nur mit Besatzern (Funktion mit Rspz-Signatur) in der Gliederung */
  const besN = D.personen.filter(p => S.gids.includes(p.gruppeId) && pEf(p) && (fnOf(p.funktion) || [])[0] === BES_FN).length, besCk = () => ck('Besatzer', besN ? 'g' : 'r', besN, 1, 'Besatzer');
  const kmCk = () => ck('Kraftstoff', A.soll.km > 0 ? lvP(A.ist.km, A.soll.km) : (A.ist.km > 0 ? 'g' : 'r'), A.ist.km, A.soll.km, 'Kraftstoff +' + Math.max(1, A.soll.km - A.ist.km) + ' km');
  const def = {
    B0: { ck: [] },
    B1: { ck: [ck('Tragkraft', trag >= fuss ? 'g' : 'r', trag, fuss, A.lg ? 'Abschub ' + Math.min(A.lg, Math.ceil((fuss - trag) / 4)) + ' liegend' : 'Pers +' + (fuss - trag)), komp('B1')] },
    B2: { pre: 'B1', ck: [fzCk(['mtf', 'gmtf', 'spz'], 'Fz'), kmCk(), komp('B2')] },
    B3: { pre: 'B1', ck: [besCk(), fzCk(['gmtf', 'spz'], 'gesch Fz'), kmCk(), komp('B3')] },
    W0: { ck: [ck('Personal', A.ef >= 1 ? 'g' : 'r', A.ef, 1, 'Pers')] },
    W1: { pre: 'W0', ck: [ck('Personal', A.ef >= 2 ? 'g' : 'r', A.ef, 2, 'Pers +' + (2 - A.ef)), komp('W1')] },
    W2: { pre: 'W1', ck: [ck('Personal', A.ef >= schutz ? 'g' : 'r', A.ef, schutz, 'Pers +' + (schutz - A.ef)), ck('Funk', A.funk === 'ausgefallen' ? 'r' : A.funk === 'eingeschränkt' ? 'y' : 'g', '', '', 'Funk instand'), komp('W2')] },
    W3: { pre: 'W2', ck: [mi('lmg'), mi('mStgw'), mi('mLmg'), mi('mHg'), komp('W3')] },
    W4: { pre: 'W3', ck: [mi('rgw'), mi('mRgw'), mi('mSpr'), komp('W4')] },
    W5: { pre: 'W3', ck: [ck('Personal', lvP(A.ef, A.best), A.ef, A.best, 'Pers +' + (A.best - A.ef)), ck('Bewegung', 'g', '', '', ''), komp('W5')] },
    W6: { pre: 'W5', ck: [mi('mSpr'), ck('Liegende', A.lg ? 'r' : 'g', A.lg, 0, 'Abschub ' + A.lg + ' liegend'), komp('W6')] } };
  const rank = { g: 0, y: 1, r: 2 }, worst = l => l.reduce((a, b) => rank[b] > rank[a] ? b : a, 'g');
  const ev = c => { if (R.L[c]) return R.L[c]; const d = def[c], own = d.ck.filter(Boolean); if (c === 'W5') { const b1 = ev('B1'); own[1].lv = b1.lv; own[1].ant = b1.lv === 'g' ? '' : 'zu Fuss (B1)'; }
    const p = d.pre ? ev(d.pre) : null, lv = worst([...own.map(x => x.lv), p ? p.lv : 'g']);
    return (R.L[c] = { c, lv, ck: own, pre: d.pre || '' }); };
  LST.forEach(([c]) => ev(c));
  if (!A.best) LST.forEach(([c]) => { R.L[c].lv = c === 'B0' ? 'g' : 'r'; });
  const top = ax => { let b = null; LST.filter(x => x[0][0] === ax).forEach(([c]) => { if (R.L[c].lv !== 'r') b = c; }); return b; };
  R.B = top('B'); R.W = top('W');
  R.lv = c => c && R.L[c] ? R.L[c].lv : 'r';
  /* Engpass: erste nicht erfüllte Stufe je Achse (mit Vorstufen) */
  const gap = c => { const out = []; let x = R.L[c]; while (x) { x.ck.forEach(k => { if (k.lv !== 'g') out.push(k); }); x = x.pre ? R.L[x.pre] : null; } return out; };
  R.gap = gap;
  const nxt = ax => { const L = LST.filter(x => x[0][0] === ax).map(x => x[0]), i = L.indexOf(ax === 'B' ? R.B : R.W); return L.slice(i + 1).find(c => R.L[c].lv === 'r') || null; };
  R.nB = nxt('B'); R.nW = nxt('W');
  /* Nächster Auftrag (Termin mit Leistung) und Zeit (Belastung/Ressource in den nächsten 24 h) */
  const now = Date.now(), T = D.termine.filter(t => S.els.includes(t.element) && t.datum);
  R.auf = T.filter(t => t.leistung && S.own.concat(kind === 'gr' ? S.zids : []).includes(t.element) && tmAbs(t, 'bis') > now).sort((a, b) => tmAbs(a, 'von') - tmAbs(b, 'von'))[0] || null;
  if (R.auf) { R.aufC = lstCode(R.auf.leistung); R.aufOk = R.lv(R.aufC) !== 'r'; }
  const h = { last: 0, res: 0, ruhe: 0 }, e24 = now + 864e5;
  T.forEach(t => { const s = Math.max(now, tmAbs(t, 'von')), e = Math.min(e24, tmAbs(t, 'bis')); if (e <= s) return; const d = (e - s) / 36e5;
    if (LAST_KAT.includes(t.kategorie)) h.last += d; else if (katGrp(t.kategorie) === 'Ressource') { h.res += d; if (resArt(t) === 'Ruhe') h.ruhe += d; } });
  const web = T.filter(t => resArt(t) === 'WEB' && tmAbs(t, 'bis') > now).sort((a, b) => tmAbs(a, 'bis') - tmAbs(b, 'bis'))[0];
  R.zeit = Object.assign(h, { web: web ? tmAbs(web, 'bis') : null, ruheMin: M.ruheMin || 6 });
  return R; }
/* WEB-Termin läuft jetzt für eines der Elemente */
const webNow = els => { const n = Date.now(); return D.termine.some(t => els.includes(t.element) && t.datum && resArt(t) === 'WEB' && tmAbs(t, 'von') <= n && n < tmAbs(t, 'bis')); };
/* Leistungs-Signaturen nach Regl 52.003 (S. 30–35) */
const LST_ICO = {
  B0: '<path d="M12 3v9M6 13h12"/><circle cx="12" cy="4" r="2" fill="currentColor"/>',
  B1: '<path d="M2 8h18M15 4l5 4-5 4"/>',
  B2: '<path d="M2 6h18M15 2.5l5 3.5-5 3.5"/><circle cx="8" cy="12" r="2.2"/><circle cx="14" cy="12" r="2.2"/>',
  B3: '<path d="M2 6h18M15 2.5l5 3.5-5 3.5"/><rect x="5" y="10" width="12" height="4.5" rx="2.25"/>',
  W0: '<circle cx="12" cy="8" r="5"/><circle cx="12" cy="8" r="1.3" fill="currentColor"/>',
  W1: '<path d="M21 2L4 8l17 6"/>',
  W2: '<rect x="7" y="4" width="10" height="8"/><path d="M10 4l2-3 2 3M10 12l2 3 2-3M7 6.5L4 8l3 1.5M17 6.5L20 8l-3 1.5"/>',
  W3: '<ellipse cx="12" cy="9" rx="7" ry="4.2"/><path d="M12 4.8V1.5M7 5.8 5 3.2M17 5.8l2-2.6M5 9H2M19 9h3"/>',
  W4: '<path d="M3 12a9 8 0 0 1 18 0M3.6 9.4 1.6 8.4M6 6.2 4.6 4.5M9 4.4 8.4 2.3M12 4v-2.2M15 4.4l.6-2.1M18 6.2l1.4-1.7M20.4 9.4l2-1"/>',
  W5: '<path d="M9 2v12M9 8h11"/><path d="M9 2h3M9 14h3"/><circle cx="20" cy="8" r="1.8" fill="currentColor"/>',
  W6: '<path d="M2 10.5V5.5h12V2l8 6-8 6v-3.5z"/>'};
const lstIco = c => LST_ICO[c] ? `<svg class="lst-i" viewBox="0 0 24 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LST_ICO[c]}</svg>` : '';
const lstChip = (R, c, big) => c ? `<span class="lst-c lv-${R.lv(c)}${big ? ' big' : ''}" title="${esc(lstTip(c))}">${lstIco(c)}${esc(lstName(c))}</span>` : '<span class="lst-c lv-r">–</span>';
const lstHm = ms => { const d = new Date(ms); return pad2(d.getDate()) + '.' + pad2(d.getMonth() + 1) + '. ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); };
function pad2(n) { return String(n).padStart(2, '0'); }
function lstMeld(name, R) {
  const z = R.zeit, now = Date.now(), S = R.S, gp = c => R.gap(c).filter(k => k.lv === 'r'), gl = k => k.lbl + (k.soll !== '' ? ' ' + k.ist + '/' + k.soll : '');
  const rot = (D.lage || []).filter(l => l.partei === 'Rot' && l.aktiv !== false && (!l.betrifft || S.els.includes(l.betrifft))).map(l => [l.bezeichnung || sigName(l.sig || {}), [l.anzahl, l.mittel].filter(Boolean).join(', ')].filter(Boolean).join(' (') + ([l.anzahl, l.mittel].some(Boolean) ? ')' : '') + (l.feld ? ' in ' + l.feld : '') + (l.taetigkeit ? ', ' + l.taetigkeit : ''));
  const tm = (D.termine || []).filter(t => S.own.includes(t.element)).sort((a, b) => tmAbs(a, 'von') - tmAbs(b, 'von')), cur = tm.find(t => tmAbs(t, 'von') <= now && now < tmAbs(t, 'bis')), nxt = tm.find(t => tmAbs(t, 'von') > now);
  const ant = [], miss = [];
  [R.nB, R.nW].concat(R.auf && !R.aufOk ? [R.aufC] : []).forEach(c => { if (!c) return; const g = gp(c); if (g.length && !miss.some(x => x[0] === c)) miss.push([c, g]); g.forEach(k => { if (k.ant && !ant.some(a => a[0] === k.ant)) ant.push([k.ant, c]); }); });
  const ok = R.auf ? R.aufOk : true, kc = R.auf && R.L[R.aufC] ? R.L[R.aufC].ck.find(k => k.komp && k.lv !== 'g') : null;
  const mass = [];
  if (R.auf && !R.aufOk) mass.push('Mittel für «' + R.auf.leistung + '» beantragen, bis dahin ' + lstName(R.B) + ' / ' + lstName(R.W));
  if (kc) mass.push('Ausbildung «' + lstName(R.aufC) + '» nachholen (' + kc.ist + '/' + kc.soll + ')');
  if (z.last > 0 && z.ruhe < z.ruheMin) mass.push('Ruhe einplanen (' + z.ruhe.toFixed(1) + '/' + z.ruheMin + ' h in 24 h)');
  if (z.web) mass.push('WEB bis ' + lstHm(z.web));
  if (nxt) mass.push('weiter: ' + (nxt.taetigkeit || nxt.kategorie || 'Termin') + ' ab ' + lstHm(tmAbs(nxt, 'von')));
  const L = [name + ' · ' + lstHm(now)];
  L.push('Lage Rot: ' + (rot.length ? rot.join('; ') : 'kein Feindkontakt'));
  L.push('Lage Blau: ' + R.A.ef + '/' + R.A.best + ' einsatzfähig, kann ' + lstName(R.B) + ' / ' + lstName(R.W) + (R.A.ist.km ? ', ' + R.A.ist.km + ' km' : '') + '; Tätigkeit: ' + (cur ? (cur.taetigkeit || cur.kategorie) + (cur.ort ? ' in ' + cur.ort : '') : 'keine'));
  L.push('Auftrag erfüllbar: ' + (ok ? 'Ja' : 'Nein') + (R.auf ? ' (' + R.auf.leistung + ')' : '') + (!ok && R.aufC && gp(R.aufC).length ? '; fehlt: ' + gp(R.aufC).map(gl).join(', ') : ''));
  L.push('Massnahmen: ' + (mass.length ? mass.join('; ') : 'Auftrag weiterführen'));
  L.push('Anträge: ' + (ant.length ? ant.map(a => a[0] + ' → ' + lstName(a[1])).join('; ') : 'keine'));
  return L.join('\n'); }
/* Block für Statusübersicht und Blatt: Achsen, Auftrag, Zeit */
const lstMiss = (R, c) => { const seen = new Set(), L = R.gap(c).filter(k => k.lv === 'r' && !seen.has(k.lbl) && seen.add(k.lbl)); return L; };
const lstGp = (L, max = 4) => L.slice(0, max).map(k => `<span class="gp lv-${k.lv}">${esc(k.lbl)}${k.soll !== '' && k.soll != null && +k.soll > 0 ? ` <b>${k.ist}/${k.soll}</b>` : ''}</span>`).join('') + (L.length > max ? `<span class="gp lv-n" title="${esc(L.slice(max).map(k => k.lbl).join(', '))}">+${L.length - max}</span>` : '');
/* Auftrag ausgeschrieben: Tätigkeit, Leistung, Zeit von–bis, Ort, ✓/✗, was fehlt */
function lstAuf(R, opt = {}) { if (!R.auf) return ''; const a = R.auf, ok = R.aufOk, tag = opt.tfull ? 'button' : 'div', miss = ok ? [] : lstMiss(R, R.aufC);
  return `<${tag} class="lst-auf ${ok ? 'ok' : 'no'}"${opt.tfull ? ` data-tfull="${esc(a.id)}"` : ''}><span class="la-i">${ok ? '✓' : '✗'}</span><span class="la-t"><b>${esc(a.taetigkeit || a.leistung)}</b><small>${lstIco(R.aufC)}${esc(a.leistung)}</small><small>${esc(lstHm(tmAbs(a, 'von')))}${a.bis ? '–' + esc(a.bis) : ''}${a.ort ? ' · ' + esc(a.ort) : ''}</small></span>${opt.bef || ''}</${tag}>${miss.length ? `<div class="lst-miss">${lstGp(miss)}</div>` : ''}`; }
function lstBlock(kind, id, name, opt = {}) {
  const R = lstEval(kind, id), z = R.zeit;
  let h = '<div class="lst-b">';
  if (opt.ring !== false) h += `<div class="rg-w">${lstRing(kind, id, { px: opt.px })}</div>`;
  if (opt.auf !== false) h += lstAuf(R, opt);
  /* 3 nur Warnungen */
  if (z.last > 0 && z.ruhe < z.ruheMin) h += `<div class="lst-warn"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>Ruhe ${z.ruhe.toFixed(1)} von ${z.ruheMin} h</div>`;
  if (opt.web && opt.web.some(g => inZug(g))) h += `<button class="small lst-web" data-miweb="${opt.web.join(',')}" title="WEB: Ist aller Gruppen = Anfangsbestand"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/></svg></button>`;
  return h + '</div>'; }
/* ---- Statusring (09.12.2026, Joshua): Mitte Verband/Sdt (Farbe = Gesundheit), mittlerer Ring Systeme mit Munition/Kraftstoff als Rahmen,
   äusserer Ring taktische Leistungen im Uhrzeigersinn nach Eskalation. Signaturen nach Regl 52.003 (Waffen S. 50–51, Fahrzeuge S. 52–54). ---- */
const RG_ORD = ['W0', 'W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'B0', 'B1', 'B2', 'B3'];
const RG_AR = (a => (u, r) => { const t = (u - 90) * Math.PI / 180; return [150 + r * Math.cos(t), 150 + r * Math.sin(t)]; })();
const RG_ARC = (r, a0, a1) => { const [x0, y0] = RG_AR(a0, r), [x1, y1] = RG_AR(a1, r); return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
const RG_COL = { g: '#34c759', y: '#ffcc00', r: '#FF0000', n: '#c7c7cc' };
/* Systeme: [Schlüssel Waffe/Fz, Munition/Kraftstoff, Leistung (Ausrichtung), Glyph, Name] */
const RG_W = 'M12 19V6M8.6 9.4 12 6l3.4 3.4';
const RG_SYS = [
  ['stgw', 'mStgw', 'W0', RG_W, 'Stgw'],
  ['funk', '', 'W2', 'M4 13h4l2-5 3 9 2-4h5', 'Funk'],
  ['mIk', '', 'W2', '', 'IK'],
  ['lmg', 'mLmg', 'W3', RG_W + 'M9 14h6', 'LMG'],
  ['mHg', '', 'W3', '', 'HG'],
  ['rgw', 'mRgw', 'W4', 'M12 16V6M8.6 9.4 12 6l3.4 3.4M8.6 12.4 12 9l3.4 3.4M8.8 19.5 12 16l3.2 3.5', 'RGW'],
  ['mSpr', '', 'W4', '', 'Spr'],
  ['mNbk', '', 'W5', '', 'NBK'],
  ['san', '', 'W6', '<path d="M12 7v10M7 12h10" stroke-width="3"/>', 'San'],
  ['mtf', 'km', 'B2', '<path d="M5 15V10q7-5 14 0v5z"/><circle cx="7.5" cy="18" r="1.4"/><circle cx="12" cy="18" r="1.4"/><circle cx="16.5" cy="18" r="1.4"/>', 'MTF'],
  ['gmtf', 'km', 'B3', '<path d="M7 7h10q2 4 0 8H7q-2-4 0-8z"/><path d="M10 9l-2 2 2 2M14 9l2 2-2 2"/><circle cx="9" cy="18" r="1.4"/><circle cx="15" cy="18" r="1.4"/>', 'GMTF'],
  ['spz', 'km', 'B3', '<path d="M7 7h10q2 5 0 10H7q-2-5 0-10z"/><path d="M10 9.5 8 12l2 2.5M14 9.5l2 2.5-2 2.5"/>', 'SPz']];
const lstSig = (kind, id) => { const m = (D.fkU || {})[id] || {}; if (m.sig) return m.sig; if (kind === 'kp') return { fn: 'unit', mods: ['inf'], size: 'kp' };
  const z = kind === 'zug' ? D.zuege.find(x => x.id === id) : null, g = z ? null : D.zuege.flatMap(x => x.gruppen).find(x => x.id === id), n = String((z || g || {}).name || '').toLowerCase();
  return z ? { fn: 'unit', mods: n === 'servizio' ? ['stabf', 'log'] : ['inf'], size: 'zug' } : { fn: 'unit', mods: /log/.test(n) ? ['log'] : /kdo/.test(n) ? ['fu'] : ['inf'], size: 'gr' }; };
/* Knoten: Systeme mit Bestand; Rahmen = Munition bzw. Kraftstoff (Ist/Anfangsbestand) */
function rgNodes(gids, A, ps) {
  const N = [], lvP = (i, s) => s > 0 ? (i * 100 / s >= D.meta.gelb ? 'g' : i * 100 / s >= D.meta.rot ? 'y' : 'r') : (i > 0 ? 'g' : 'n');
  RG_SYS.forEach(([k, mk, lv, gly, nm]) => { let s, i, ms = 0, mi = 0, sys = '';
    if (k === 'stgw') { s = A.best; i = A.ef; } else if (k === 'funk') { if (!gids.length) return; sys = A.funk; s = 1; i = A.funk === 'ausgefallen' ? 0 : 1; }
    else { s = A.soll[k] || 0; i = A.ist[k] || 0; }
    if (mk) { ms = A.soll[mk] || 0; mi = A.ist[mk] || 0; }
    if (!s && !i && !(k[0] === 'm' && (ms || mi))) return;
    const wl = k === 'funk' ? (sys === 'ausgefallen' ? 'r' : sys === 'eingeschränkt' ? 'y' : 'g') : lvP(i, s), al = mk ? lvP(mi, ms) : wl;
    N.push({ k, lv, gly, nm, s, i, ms, mi, wl, al, fr: mk ? (ms ? Math.min(1, mi / ms) : (mi ? 1 : 0)) : (s ? Math.min(1, i / s) : 1) }); });
  return N; }
function lstRing(kind, id, opt = {}) {
  const px = opt.px || 280, sm = px < 200;
  let A, R = null, amp = 'na', mid = '';
  if (kind === 'p') { const p = D.personen.find(x => x.id === id); if (!p) return ''; const m = pMi(p), a = { soll: {}, ist: {}, best: 1, ef: pEf(p) ? 1 : 0, funk: '' };
    MI.forEach(([k]) => { a.soll[k] = a.ist[k] = +(m[k] || 0); }); A = a; amp = pAmp(p);
    const nm = (nameNV(p) || p.funktion || 'Sdt').split(/[ ,]+/).filter(Boolean);
    mid = `<text x="150" y="${nm[1] ? 146 : 156}" text-anchor="middle" class="rg-nm">${esc(nm[0] || '')}</text>${nm[1] ? `<text x="150" y="166" text-anchor="middle" class="rg-nm2">${esc(nm[1])}</text>` : ''}`; }
  else { R = lstEval(kind, id); A = R.A; const S = lstScope(kind, id), st = sumStatus(S.gids.map(g => grStatus(g))); amp = st.amp;
    const sv = sigIcon(normSig(lstSig(kind, id)), 'Blau', 62).replace('<svg ', '<svg x="119" y="104" ');
    const fk = Math.min(1, 58 / (String(A.ef).length * 13 + (String(A.best).length + 1) * 8));
    mid = sv + `<text x="150" y="190" text-anchor="middle" class="rg-ef"${fk < 1 ? ` style="font-size:${(22 * fk).toFixed(1)}px"` : ''}>${A.ef}<tspan class="rg-of"${fk < 1 ? ` style="font-size:${(14 * fk).toFixed(1)}px"` : ''}>/${A.best}</tspan></text>`; }
  const ac = { gruen: '#34c759', gelb: '#ffcc00', rot: '#FF0000' }[amp] || '#c7c7cc';
  let h = `<svg class="rg${sm ? ' rg-sm' : ''}" viewBox="0 0 300 300" width="${px}" height="${px}" role="img">`;
  /* äusserer Ring: Leistungen */
  if (R) { const n = RG_ORD.length, gap = 2.2, seg = (360 - 2 * 6) / n;
    let a = 3; RG_ORD.forEach((c, i) => { if (i === 7) a += 6; const a0 = a + gap / 2, a1 = a + seg - gap / 2, lv = R.lv(c), cur = c === R.B || c === R.W, [cx, cy] = RG_AR((a0 + a1) / 2, 128);
      const miss = lv === 'g' ? '' : ': ' + R.gap(c).filter(k => k.lv !== 'g').map(k => k.lbl).join(', ');
      h += `<g class="rg-l lv-${lv}${cur ? ' cur' : ''}"><title>${esc((c[0] === 'B' ? 'Bewegung: ' : 'Wirkung: ') + lstName(c) + miss)}</title><path d="${RG_ARC(128, a0, a1)}" stroke="${lv === 'r' ? '#fde8e7' : RG_COL[lv]}" stroke-width="30" fill="none"/>${cur ? `<path d="${RG_ARC(145, a0, a1)}" stroke="#1D1D1D" stroke-width="3" fill="none" stroke-linecap="round"/>` : ''}<g transform="translate(${(cx - 10).toFixed(1)} ${(cy - 6.7).toFixed(1)}) scale(.84)" fill="none" stroke="${lv === 'r' ? '#FF0000' : lv === 'y' ? '#1D1D1D' : '#fff'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${LST_ICO[c]}</g></g>`;
      a += seg; }); }
  /* mittlerer Ring: Systeme, ausgerichtet auf die Leistung, die sie ermöglichen */
  const N = rgNodes(kind === 'p' ? [] : lstScope(kind, id).gids, A), segA = c => { const i = RG_ORD.indexOf(c), seg = (360 - 12) / RG_ORD.length; return 3 + (i >= 7 ? 6 : 0) + seg * (i + .5); };
  N.forEach(x => { x.a = R ? segA(x.lv) : 0; }); if (!R) N.forEach((x, i) => { x.a = 360 * i / N.length; });
  N.sort((p, q) => p.a - q.a); const mn = R ? 27 : 0; for (let it = 0; it < 40 && R && N.length > 1; it++) { let mv = false; for (let i = 0; i < N.length; i++) { const p = N[i], q = N[(i + 1) % N.length]; let d = (q.a - p.a + 360) % 360; if (N.length === 1) break; if (d < mn) { const f = (mn - d) / 2; p.a -= f; q.a += f; mv = true; } } if (!mv) break; }
  const rM = R ? 84 : 92;
  N.forEach(x => { const [cx, cy] = RG_AR(x.a, rM), C = 2 * Math.PI * 18.5, on = C * x.fr;
    h += `<g class="rg-n" transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)})"><title>${esc(x.nm + (x.k === 'funk' ? ': ' + (A.funk || 'ok') : ' ' + x.i + '/' + x.s) + (x.ms ? ' · ' + (FZ_PL[x.k] ? 'Kraftstoff ' : 'Mun ') + x.mi + '/' + x.ms : ''))}</title>
      <circle r="18.5" fill="none" stroke="#e5e5ea" stroke-width="4"/><circle r="18.5" fill="none" stroke="${RG_COL[x.al]}" stroke-width="4" stroke-dasharray="${on.toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90)"/>
      <circle r="15" fill="#fff" stroke="${x.wl === 'r' ? '#FF0000' : '#1D1D1D'}" stroke-width="1.4"/>${x.gly ? `<g transform="translate(-10.8 -10.8) scale(.9)" fill="none" stroke="${x.wl === 'r' ? '#FF0000' : '#1D1D1D'}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${x.gly[0] === '<' ? x.gly : `<path d="${x.gly.replace(/<.*/, '')}"/>${x.gly.includes('<') ? x.gly.slice(x.gly.indexOf('<')) : ''}`}</g>` : `<text y="3.6" text-anchor="middle" class="rg-tx">${esc(x.nm)}</text>`}${x.s > 1 && !/^m/.test(x.k) ? `<g transform="translate(12 -13)">${(w => `<rect x="${-w / 2}" y="-7" width="${w}" height="14" rx="7" fill="#1D1D1D"/>`)(Math.max(14, String(x.i).length * 5.6 + 5))}<text y="3" text-anchor="middle" class="rg-bd">${x.i}</text></g>` : ''}</g>`; });
  /* Mitte: Gesundheit */
  h += `<circle cx="150" cy="150" r="${R ? 52 : 56}" fill="#fff" stroke="${ac}" stroke-width="7"/>${mid}</svg>`;
  return h; }
/* Mittel-Eingabe (Ist) für Statusübersicht */
const miStep = (gid, k) => Math.max(1, Math.round(miSoll(gid, k) / 10));
const miCell = (gid, k, ro) => { const s = miSoll(gid, k), i = miIst(gid, k), p = s ? i * 100 / s : (i ? 100 : 0), lv = !s && !i ? 'n' : p >= D.meta.gelb ? 'g' : p >= D.meta.rot ? 'y' : 'r';
  const ed = !ro && k !== 'fahrer', st = miStep(gid, k);
  return `<span class="mi-c lv-${lv}">${ed ? `<button class="mi-st" data-mistep="${gid}|${k}|-${st}" title="−${st}">−</button>` : ''}<input type="number" min="0" step="${st}" data-mist="${gid}|${k}" value="${i}"${ed ? '' : ' disabled'}><small>/${s}</small>${ed ? `<button class="mi-st" data-mistep="${gid}|${k}|${st}" title="+${st}">+</button>` : ''}</span>`; };
const miUsed = gids => MI.filter(([k]) => gids.some(g => miSoll(g, k) || miIst(g, k)));
/* Anfangsbestand in der Einsatzgliederung */
const miGl = gid => { const L = MI.filter(([k]) => miSoll(gid, k)); return L.length ? `<div class="mi-sum">${L.map(([k]) => `<span>${esc(MI_L(k))} <b>${miSoll(gid, k)}</b></span>`).join('')}</div>` : ''; };
const miPan = (ks, rec, attr, ro) => `<div class="pm-grid">${ks.map(k => `<label>${esc(MI_L(k))}<input type="number" min="0" ${attr}|${k}" value="${(rec.mi || {})[k] || ''}"${ro ? ' disabled' : ''}></label>`).join('')}</div>`;
const miN = rec => rec.gruppeId ? zsOf(rec).length + (+(rec.mi || {})[hwOf(rec)[2]] > 0 ? 1 : 0) : Object.values(rec.mi || {}).filter(v => +v > 0).length;
const MUN_IC = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M7 21V10c0-3 1.2-5.5 2.5-7 1.3 1.5 2.5 4 2.5 7v11z"/><path d="M7 17h5"/><path d="M14 21v-8c0-2 .8-4 1.8-5 1 1 1.7 3 1.7 5v8z"/><path d="M14 18h3.5"/></svg>';
/* Funktion in der Gliederung: Auswahl über Symbole (Signaturen 52.003: Person 5.3, Waffen 5.4 im Kreis, Drohne, Fahrer = geländetauglicher Lastkraftwagen 5.6) */
const FN_W = d => `<circle cx="12" cy="12" r="10" stroke-width="1.5"/><path d="${d}" stroke-width="1.6"/>`;
const FN_L = [['GRFHR', /^(gfhr|grfhr|gr ?fhr|gruppenf)/i, '<path d="M11 3v13.5M11 3.5h5.5"/><circle cx="11" cy="19" r="2.5"/>'],
  ['TRP C', /^trp ?c/i, FN_W('M12 18V6M9.2 8.8 12 6l2.8 2.8')],
  ['LMG', /lmg/i, FN_W('M12 18V6M9.2 8.8 12 6l2.8 2.8M9.8 13h4.4')],
  ['RGW', /rgw/i, FN_W('M12 15.5V6M9.2 8.8 12 6l2.8 2.8M9.2 11.3 12 8.5l2.8 2.8M9.2 18.3 12 15.5l2.8 2.8')],
  ['DRO', /^dro/i, '<path d="M2.5 9 12 14.5 21.5 9l-.3 3.2L12 17.5 2.8 12.2z" fill="currentColor"/>'],
  ['FAHRER', /^(fahrer|fz ?fhr|mot ?fhr)/i, '<circle cx="12" cy="12" r="10" stroke-width="1.5"/><path d="M6.4 6.4Q12 10.8 17.6 6.4V16H6.4z" stroke-width="1.5"/><circle cx="7.6" cy="17.1" r="1.1" stroke-width="1.3"/><circle cx="12" cy="17.1" r="1.1" stroke-width="1.3"/><circle cx="16.4" cy="17.1" r="1.1" stroke-width="1.3"/>'],
  ['BES', /^bes/i, FN_W('M7 4v16M17 4v16M7 8.5l5-2.5 5 2.5M7 15.5l5 2.5 5-2.5')],
  ['GEF O', /^gef ?o/i, '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 8l9 6 9-6"/>']];
const fnSvg = d => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const fnIc = p => { const f = fnOf(p.funktion); return f ? `<span class="fn-ic" title="${esc(f[0])}">${fnSvg(f[2])}</span>` : esc(p.funktion || ''); };
const fnOf = f => { const v = String(f || '').trim(); return v && FN_L.find(x => x[1].test(v)) || null; };
const fnBtn = (m, ed) => { const k = fnOf(m.funktion); return `<button type="button" class="fn-b${k ? '' : ' tx'}" data-fnpick="${esc(m.id)}" title="${esc(m.funktion || 'Funktion')}"${ed ? '' : ' disabled'}>${k ? fnSvg(k[2]) : esc(m.funktion || '–')}</button>`; };
document.addEventListener('click', ev => { const P = document.getElementById('fn-pop'), b = ev.target.closest && ev.target.closest('[data-fnpick],[data-fnset]');
  if (b && b.dataset.fnset != null) { const [id, v] = b.dataset.fnset.split('|'), p = D.personen.find(x => x.id === id); if (P) P.remove(); if (!p || !canEdit('personen', p)) return; p.funktion = (fnOf(p.funktion) || [])[0] === v ? '' : v; stamp(p); touch(); render(); return; }
  if (P) { P.remove(); if (b && P.dataset.id === b.dataset.fnpick) return; }
  if (!b) return; const p = D.personen.find(x => x.id === b.dataset.fnpick); if (!p) return; const cur = fnOf(p.funktion);
  const Q = document.createElement('div'); Q.id = 'fn-pop'; Q.dataset.id = p.id; Q.innerHTML = FN_L.map(([n, , d]) => `<button type="button" class="${cur && cur[0] === n ? 'on' : ''}" data-fnset="${esc(p.id)}|${n}" title="${n}">${fnSvg(d)}</button>`).join('');
  document.body.appendChild(Q); const r = b.getBoundingClientRect(), W = document.documentElement.clientWidth, w = Q.offsetWidth; Q.style.left = Math.max(6, Math.min(W - w - 6, r.left)) + 'px'; Q.style.top = (r.bottom + 4) + 'px'; });
const miBtn = (id, rec) => `<button class="small pm-tog${(ui.miOpen || {})[id] ? ' on' : ''}" data-pmtog="${esc(id)}" title="Mittel">${MUN_IC}${miN(rec) ? `<b>${miN(rec)}</b>` : ''}</button>`;
function gmMi(m, ro) { if (!(ui.miOpen || {})[m.id]) return ''; const hw = hwOf(m), Z = zsOf(m), id = esc(m.id), d = ro ? ' disabled' : '', v = k => (m.mi || {})[k] || '';
  const inp = (k, ph) => `<input type="number" min="0" data-pmi="${id}|${k}" value="${v(k)}" placeholder="${ph || ''}"${d}>`;
  return `<div class="pm-pan"><div class="pm-hw"><select class="pm-hws" data-phw="${id}" title="Waffensystem"${d}>${[['stgw', 'Stgw'], ['lmg', 'LMG'], ['rgw', 'RGW']].map(([k, n]) => `<option value="${k}"${(hw[0] || 'stgw') === k ? ' selected' : ''}${sysOk(m, k) ? '' : ' disabled'}>${n}</option>`).join('')}</select><label>Mun${inp(hw[2])}</label>${ro ? '' : '<i class="pm-sp"></i>'}</div>${Z.map(([k, n, mk]) => `<div class="pm-zs"><span>${esc(n)}</span>${mk ? `<label>Mun${inp(mk)}</label>` : `<label>Anz${inp(k)}</label>`}${ro ? '' : `<button class="small danger" data-pzdel="${id}|${k}" title="entfernen">✕</button>`}</div>`).join('')}
    ${ro ? '' : `<select class="pm-add" data-pzadd="${id}"><option value="">+ Zusatzsystem</option>${ZS.filter(([k]) => k !== hw[0] && !Z.some(z => z[0] === k)).map(([k, n]) => `<option value="${k}"${sysOk(m, k) ? '' : ' disabled'}>${esc(n)}</option>`).join('')}</select>`}</div>`; }
document.addEventListener('change', ev => { const t = ev.target; if (!t || !t.dataset || !t.dataset.phw) return; const p = D.personen.find(x => x.id === t.dataset.phw); if (!p || !inZug(p.gruppeId)) return;
  const o = hwOf(p)[2], v = (p.mi || {})[o]; p.hw = t.value; const n = hwOf(p)[2]; if (o !== n && v != null) { const m = Object.assign({}, p.mi); delete m[o]; m[n] = v; p.mi = m; } stamp(p); touch(); render(); });
document.addEventListener('change', ev => { const t = ev.target; if (!t || !t.dataset || !t.dataset.pzadd) return; const p = D.personen.find(x => x.id === t.dataset.pzadd); if (!p || !inZug(p.gruppeId) || !t.value) return;
  p.zs = [...new Set([...(p.zs || []), t.value])]; stamp(p); touch(); render(); setTimeout(() => { const i = document.querySelector(`[data-pmi^="${p.id}|"][data-pmi$="|${(ZS.find(z => z[0] === t.value) || [])[2] || t.value}"]`); if (i) i.focus(); }, 30); });
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-pzdel]'); if (!b) return; const [id, k] = b.dataset.pzdel.split('|'), p = D.personen.find(x => x.id === id); if (!p || !inZug(p.gruppeId)) return;
  const z = ZS.find(x => x[0] === k); p.zs = (p.zs || []).filter(x => x !== k); const m = Object.assign({}, p.mi); delete m[k]; if (z && z[2] && !zsOf(p).some(x => x[2] === z[2]) && hwOf(p)[2] !== z[2]) delete m[z[2]]; p.mi = m; stamp(p); touch(); render(); });
function gmFz(gid, ed) { const ro = ed ? '' : ' disabled'; return fzOf(gid).map(f => `<div class="gm-r gm-fz" data-fzr="${esc(f.id)}"><span class="fz-ic" title="Fahrzeug">${lstIco('B2')}</span><select data-fzk="${gid}|${esc(f.id)}|typ"${ro}>${FZ_T.map(([k, n]) => `<option value="${k}"${f.typ === k ? ' selected' : ''}>${n}</option>`).join('')}</select><input data-fzk="${gid}|${esc(f.id)}|nr" value="${esc(f.nr || '')}" placeholder="M 12345"${ro}>${miBtn(f.id, f)}${ed ? `<button class="small danger" data-delfz="${gid}|${esc(f.id)}" title="Fahrzeug entfernen">✕</button>` : '<span></span>'}</div>${(ui.miOpen || {})[f.id] ? miPan(MI_F, f, `data-fzk="${gid}|${esc(f.id)}|mi`, !ed) : ''}`).join(''); }
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-pmtog],[data-addfz],[data-delfz]'); if (!b) return;
  if (b.dataset.pmtog) { const o = ui.miOpen || (ui.miOpen = {}); o[b.dataset.pmtog] = !o[b.dataset.pmtog]; render(); return; }
  if (b.dataset.addfz) { const g = b.dataset.addfz; if (!inZug(g)) return; const r = miRec(g); r.fz = [...(r.fz || []), { id: 'f' + uid(), typ: 'mtf', nr: '', mi: {} }]; stamp(r); touch(); render(); return; }
  if (b.dataset.delfz) { const [g, id] = b.dataset.delfz.split('|'); if (!inZug(g)) return; const r = miRec(g); r.fz = (r.fz || []).filter(f => f.id !== id); stamp(r); touch(); render(); } });
document.addEventListener('change', ev => {
  const t = ev.target; if (!t || !t.dataset) return;
  if (t.dataset.pmi) { const [id, k] = t.dataset.pmi.split('|'), p = D.personen.find(x => x.id === id); if (!p || !inZug(p.gruppeId)) return; p.mi = Object.assign({}, p.mi, { [k]: Math.max(0, +t.value || 0) }); stamp(p); touch(); render(); return; }
  if (t.dataset.fzk) { const [g, id, f, k] = t.dataset.fzk.split('|'); if (!inZug(g)) return; const r = miRec(g), z = (r.fz || []).find(x => x.id === id); if (!z) return; if (f === 'mi') z.mi = Object.assign({}, z.mi, { [k]: Math.max(0, +t.value || 0) }); else z[f] = t.value; stamp(r); touch(); render(); return; }
  if (t.dataset.misoll) { const [g, k] = t.dataset.misoll.split('|'); if (!inZug(g)) return; const r = miRec(g); r.mi = Object.assign({}, r.mi, { [k]: Math.max(0, +t.value || 0) }); stamp(r); touch(); render(); return; }
  if (t.dataset.mist) { const [g, k] = t.dataset.mist.split('|'); if (!inZug(g)) return; const r = miRec(g); r.miIst = Object.assign({}, r.miIst, { [k]: Math.max(0, +t.value || 0) }); stamp(r); touch(); render(); if (window.FK && FK.refresh) FK.refresh(); return; }
  if (t.dataset.key === 'leistung' && t.dataset.tbl === 'termine') { const tm = D.termine.find(x => x.id === t.dataset.id); const c = tm && lstCode(tm.leistung);
    if (tm && c && tm.kategorie === 'Ausbildung' && LST_KOMP[c]) { const l = parseKomp(tm.kompetenzen); LST_KOMP[c].forEach(n => { if (!l.includes(String(n))) l.push(String(n)); }); l.sort(kkCmp); tm.kompetenzen = l.join(', '); stamp(tm); touch(); }
    render(); return; }
});
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-miweb],[data-mxtog],[data-mistep],[data-gkopen],[data-zkopen]'); if (!b) return;
  if (b.dataset.mistep) { const [g, k, d] = b.dataset.mistep.split('|'); if (!inZug(g)) return; const r = miRec(g); r.miIst = Object.assign({}, r.miIst, { [k]: Math.max(0, miIst(g, k) + +d) }); stamp(r); touch(); render(); if (window.FK && FK.refresh) FK.refresh(); return; }
  if (b.dataset.zkopen) { const k = b.dataset.zkopen, v = !(ui.zkOpen || {})[k]; ui.zkOpen = v ? { [k]: true } : {}; render(); return; }
  if (b.dataset.gkopen) { const o = ui.gkOpen || (ui.gkOpen = {}); o[b.dataset.gkopen] = !o[b.dataset.gkopen]; render(); return; }
  if (b.dataset.mxtog) { const o = ui.mxOpen || (ui.mxOpen = { mi: 1 }); o[b.dataset.mxtog] = !o[b.dataset.mxtog]; render(); return; }
  if (b.dataset.miweb) { const ids = b.dataset.miweb.split(',').filter(g => inZug(g)); ids.forEach(g => { const r = miRec(g); r.miIst = {}; stamp(r); }); touch(); render(); }
});

/* einmalig: Anfangsbestand je Gruppe → Fahrzeuge bzw. Gruppenführer */
function miMig(d) { if (!d || !d.systeme || (d.meta || {}).miPers) return;
  Object.keys(d.systeme).forEach(gid => { const r = d.systeme[gid], m = r && r.mi; if (!m) return; r.fz = r.fz || [];
    FZ_T.forEach(([k]) => { for (let i = 0; i < (+m[k] || 0); i++) r.fz.push({ id: 'f' + uid(), typ: k, nr: '', mi: {} }); });
    if (+m.km) r.fz.forEach(f => f.mi.km = +m.km);
    const P = (d.personen || []).filter(p => p.gruppeId === gid), tgt = r.fz[0] || P.find(p => p.funktion === 'Gfhr') || P[0];
    if (tgt) MI_P.filter(k => k !== 'lmg' && k !== 'rgw').forEach(k => { if (+m[k]) tgt.mi = Object.assign({}, tgt.mi, { [k]: (+(tgt.mi || {})[k] || 0) + +m[k] }); });
    delete r.mi; }); (d.meta = d.meta || {}).miPers = 1; }

function grStatus(gid) {
  const ps = D.personen.filter(p => p.gruppeId === gid);
  const best = ps.length;
  const ef = ps.filter(pEf).length;
  const abw = ps.filter(p => pSt(p) === 'abwesend').length;
  const verl = ps.filter(p => pSt(p).startsWith('verletzt')).length;
  const mat = ps.filter(p => p.mat === 'Mangel').length;
  const mun = ps.filter(p => p.mun === 'Mangel').length;
  const sysObj = D.systeme[gid] || {};
  const sys = D.meta.systemTypen.map(t => sysObj[t] || 'ok');
  let amp = 'gruen';
  const ratio = best ? ef / best * 100 : 0;
  if (!best) amp = 'na';
  else if (ratio < D.meta.rot || sys.includes('ausgefallen')) amp = 'rot';
  else if (ratio < D.meta.gelb || sys.includes('eingeschränkt') || mat || mun) amp = 'gelb';
  if (best && amp !== 'rot') { const mv = MI.map(([k]) => [miSoll(gid, k), miIst(gid, k)]).filter(x => x[0] > 0).map(([so, is]) => is * 100 / so); if (mv.some(v => v < D.meta.rot)) amp = 'rot'; else if (mv.some(v => v < D.meta.gelb)) amp = 'gelb'; }
  return { best, ef, abw, verl, mat, mun, sys, amp, bem: sysObj.bem || '', ps };
}
function sumStatus(list) {
  const r = { best: 0, ef: 0, abw: 0, verl: 0, mat: 0, mun: 0, sys: D.meta.systemTypen.map(() => 'n/a'), amp: 'na' };
  list.forEach(s => {
    ['best','ef','abw','verl','mat','mun'].forEach(k => r[k] += s[k]);
    s.sys.forEach((v, i) => { if (SYS_RANK[v] > SYS_RANK[r.sys[i]]) r.sys[i] = v; });
    if (AMP_RANK[s.amp] > AMP_RANK[r.amp]) r.amp = s.amp;
  });
  return r;
}
const zugStatus = z => sumStatus(z.gruppen.map(g => grStatus(g.id)));
const sysCell = v => v === 'ok' ? '<td class="s-ok">✓</td>' : v === 'eingeschränkt' ? '<td class="s-ein">!</td>' : v === 'ausgefallen' ? '<td class="s-aus">✗</td>' : '<td class="s-na">–</td>';
const ampDot = a => `<span class="amp ${a}"></span>`;
const pCell = s => s === 'einsatzfähig' ? '<td class="p-ok">✓</td>' : s === 'abwesend' ? '<td class="p-abw">A</td>' : s === 'verletzt (selbständig)' ? '<td class="p-vs">V</td>' : s === 'verletzt (nicht selbständig)' ? '<td class="p-vn">V!</td>' : '<td></td>';
const mCell = v => v === 'Mangel' ? '<td class="m-bad">✗</td>' : '<td class="s-ok">✓</td>';

/* ===================== Synchromatrix ===================== */
/* Mehrtägige Termine (07.12.2026): t.bisDatum > t.datum */
const dDiff = (a, b) => Math.round((Date.parse(b + 'T12:00') - Date.parse(a + 'T12:00')) / 864e5);
const mdT = t => !!(t && t.bisDatum && t.datum && t.bisDatum > t.datum);
function shiftT(t, sh) { const mv = (d, hm) => { const m = (toMin(hm) ?? 0) + sh, k = Math.floor(m / 1440); return [addDays(d, k), fmtMin(m - k * 1440)]; };
  [t.datum, t.von] = mv(t.datum, t.von); if (t.bisDatum) [t.bisDatum, t.bis] = mv(t.bisDatum, t.bis); else if (toMin(t.bis) != null) t.bis = fmtMin(toMin(t.bis) + sh); }
function dayItems(day) {
  const prev = addDays(day, -1), out = [];
  D.termine.forEach(t => {
    const s = toMin(t.von); if (s == null || !t.datum) return;
    let e = toMin(t.bis);
    if (t.kategorie === 'Entscheidpunkt') e = s;
    else { if (e == null) e = s + 60; if (e <= s) e += 1440; }
    if (mdT(t)) { const k = dDiff(t.datum, day), E = dDiff(t.datum, t.bisDatum) * 1440 + (toMin(t.bis) ?? 0); if (k >= 0 && (k === 0 || E - k * 1440 > 0) && k * 1440 < E) out.push({ t, s: s - k * 1440, e: E - k * 1440, carry: k > 0 }); return; }
    if (t.datum === day) out.push({ t, s, e });
    else if (t.datum === prev && e > 1440) out.push({ t, s: s - 1440, e: e - 1440, carry: true });
  });
  return out.sort((a, b) => a.s - b.s || a.e - b.e);
}
const isMain = t => t.kategorie === 'Ausbildung' || t.kategorie === 'Einsatz' || t.kategorie === 'Entscheidpunkt';
const withPrefix = (x, p) => Object.assign({}, x, { prefix: p });

function rowsKp(day) {
  const it = dayItems(day), rows = [];
  if (!UOS) rows.push({ label: 'Kompanie', items: it.filter(x => isMain(x.t) && x.t.element === 'kp') });
  D.zuege.forEach(z => rows.push({ label: z.name, items: it.filter(x => isMain(x.t) && (x.t.element === z.id || el(x.t.element).zugId === z.id && x.t.element !== z.id)).map(x => withPrefix(x, x.t.element !== z.id ? el(x.t.element).short : '')) }));
  extList().filter(x => extOn(x, day)).forEach(x => rows.push({ label: x.name, items: it.filter(y => isMain(y.t) && y.t.element === x.id) }));
  CROSS.forEach(([k, lbl]) => rows.push({ label: lbl, items: it.filter(x => katGrp(x.t.kategorie) === k).map(x => withPrefix(x, x.t.element !== 'kp' ? el(x.t.element).name : '')) }));
  return rows;
}
function rowsZug(day, z) {
  const it = dayItems(day), rows = [];
  const mine = new Set(['kp', z.id, ...z.gruppen.map(g => g.id)]);
  if (!UOS) rows.push({ label: 'Kompanie', items: it.filter(x => isMain(x.t) && x.t.element === 'kp') });
  rows.push({ label: 'Zug ' + z.name, items: it.filter(x => isMain(x.t) && x.t.element === z.id) });
  z.gruppen.forEach(g => rows.push({ label: g.name, items: it.filter(x => isMain(x.t) && x.t.element === g.id) }));
  extList().forEach(x => { const its = it.filter(y => isMain(y.t) && y.t.element === x.id); if (its.length) rows.push({ label: x.name, items: its }); });
  CROSS.forEach(([k, lbl]) => rows.push({ label: lbl, items: it.filter(x => katGrp(x.t.kategorie) === k && mine.has(x.t.element)).map(x => withPrefix(x, x.t.element === 'kp' ? '' : x.t.element === z.id ? '' : el(x.t.element).short)) }));
  return rows;
}
function rowsWeek(day) {
  const it = dayItems(day), rows = [];
  if (!UOS) rows.push({ label: 'Kompanie', items: it.filter(x => isMain(x.t) && x.t.element === 'kp') });
  D.zuege.forEach(z => rows.push({ label: z.name, items: it.filter(x => isMain(x.t) && (x.t.element === z.id || el(x.t.element).zugId === z.id && x.t.element !== z.id)).map(x => withPrefix(x, x.t.element !== z.id ? el(x.t.element).short : '')) }));
  extList().filter(x => extOn(x, day)).forEach(x => rows.push({ label: x.name, items: it.filter(y => isMain(y.t) && y.t.element === x.id) }));
  const pf = x => withPrefix(x, x.t.element !== 'kp' ? el(x.t.element).name : '');
  rows.push({ label: 'Rapporte', items: it.filter(x => x.t.kategorie === 'Rapport').map(pf) });
  rows.push({ label: 'Logistik', items: it.filter(x => x.t.kategorie === 'Logistik').map(pf) });
  rows.push({ label: 'Besonderes', items: it.filter(x => x.t.kategorie === 'Besonderes').map(pf) });
  rows.push({ label: 'Retablierung', items: it.filter(x => katGrp(x.t.kategorie) === 'Ressource').map(pf) });
  return rows;
}
function synchroHTML(rows, opt = {}) {
  const s0 = D.meta.startH * 60, e0 = D.meta.endH * 60, span = Math.max(60, e0 - s0);
  const lh = opt.lane || 4.4;
  const mmPerMin = (opt.trackMm || 378) / span;
  const lblOf = x => (x.prefix ? x.prefix + ': ' : '') + (x.t.taetigkeit || '') + kompNr(x.t) + (x.t.ort ? ' · ' + x.t.ort : '') + (x.t.abhaengig ? ' ⟵ ' + x.t.abhaengig : '');
  const pct = m => ((m - s0) / span * 100).toFixed(3) + '%';
  let grid = '';
  for (let h = D.meta.startH; h < D.meta.endH; h++) {
    grid += `<div class="sm-hour" style="left:${pct(h * 60)}"></div>`;
    if (opt.half !== false) grid += `<div class="sm-hour half" style="left:${pct(h * 60 + 30)}"></div>`;
  }
  let head = '';
  if (!opt.noHead) {
    let hl = '';
    for (let h = D.meta.startH; h < D.meta.endH; h++) hl += `<div class="sm-hl" style="left:${pct(h * 60)}">${pad(h % 24)}</div>`;
    head = `<div class="sm-head"><div class="sm-lbl">${esc(opt.headLabel || 'Zeit')}</div><div class="sm-track" style="height:4mm">${grid}${hl}</div></div>`;
  }
  let body = '';
  rows.forEach((r, ri) => {
    const lanesEnd = [];
    const placed = [];
    r.items.forEach(x => {
      if (x.e < s0 && x.t.kategorie !== 'Entscheidpunkt') return;
      if (x.s >= e0) return;
      const txtMin = ((lblOf(x).length + (x.t.betreuung ? 5 : 0)) * 1.22 + 10) / mmPerMin;
      const occE = Math.max(x.t.kategorie === 'Entscheidpunkt' ? x.s : x.e, x.s + txtMin) + 4;
      let lane = lanesEnd.findIndex(v => v <= x.s);
      if (lane < 0) { lane = lanesEnd.length; lanesEnd.push(occE); } else lanesEnd[lane] = occE;
      placed.push({ x, lane });
    });
    const lanes = Math.max(1, lanesEnd.length);
    let items = '';
    placed.forEach(({ x, lane }) => {
      const t = x.t;
      const label = (x.prefix ? x.prefix + ': ' : '') + (t.taetigkeit || '') + kompNr(t) + (t.ort ? ' · ' + t.ort : '');
      const tip = `${fmtMin(x.s)}–${fmtMin(x.e)} ${label}${t.abhaengig ? ' | abhängig: ' + t.abhaengig : ''}`;
      const top = (lane * lh + 0.3).toFixed(2) + 'mm', h = (lh - 0.6).toFixed(2) + 'mm';
      if (t.kategorie === 'Entscheidpunkt') {
        items += `<div class="sm-ep" title="${esc(tip)}" style="left:calc(${pct(x.s)} - 1.2mm);top:${top};height:${h}"><i></i>${esc(fmtMin(x.s) + ' EP ' + label)}${t.abhaengig ? ' <span class="dep">(' + esc(t.abhaengig) + ')</span>' : ''}</div>`;
      } else {
        const a = Math.max(x.s, s0), b = Math.min(x.e, e0);
        const w = ((b - a) / span * 100).toFixed(3) + '%';
        const cls = KAT_CLASS[t.kategorie] || 'k-bes';
        const pre = x.s < s0 || x.carry ? '◂ ' : '';
        items += `<div class="sm-it ${cls}" title="${esc(tip)}" style="left:${pct(a)};width:${w};top:${top};height:${h}">${pre}${opt.noTime ? '' : `<b>${fmtMin(x.s)}</b> `}${btrDot(t.betreuung)}${t.betreuung ? '<b style="color:' + btrCol(t.betreuung) + '">' + esc(t.betreuung) + '</b> ' : ''}${esc(label)}${t.abhaengig ? ' <span class="dep">⟵ ' + esc(t.abhaengig) + '</span>' : ''}</div>`;
      }
    });
    const cls = (opt.dayStart && ri === 0) ? 'sm-row day-start' : 'sm-row';
    body += `<div class="${cls}"><div class="sm-lbl">${esc(r.label)}</div><div class="sm-track" style="height:${(lanes * lh).toFixed(2)}mm">${grid}${items}</div></div>`;
  });
  return `<div class="sm">${head}${body}</div>`;
}
const smLegend = () => `<div class="sm-legend"><span><i class="k-ein"></i>Einsatz</span><span><i class="k-auftrag"></i>Ausbildung</span><span><i class="k-res"></i>Retablierung</span><span><i class="k-rap"></i>Befehlsausgabe</span><span><i class="k-log"></i>Logistik</span><span><i class="k-bes"></i>Besonderes</span><span>⟵ abhängig von / Auslöser</span>${(D.meta.betreuer || []).length ? '<span>Betreuung: ' + D.meta.betreuer.map(k => '<span style="margin-right:2.5mm;white-space:nowrap">' + btrDot(k) + esc(k) + '</span>').join('') + '</span>' : ''}</div>`;

/* ===================== Aufträge ===================== */
function auf(fn) { return D.auftraege.filter(a => (!a.datum || a.datum === D.meta.tag) && fn(a)); }
function aufHTML(list, opt = {}) {
  if (!list.length) return '<p class="empty">keine Einträge</p>';
  return list.map(a => {
    let pre = '';
    if (opt.showTo && a.an) pre += '<b>' + esc(el(a.an).short) + ':</b> ';
    if (opt.showFrom) pre += '<b>' + esc(a.von === 'kp' ? 'Kp' : el(a.von).short) + (a.bereich && a.bereich !== 'Allgemein' ? ' · ' + esc(a.bereich) : '') + ':</b> ';
    else if (a.art === 'Besondere Anordnung' && a.bereich && a.bereich !== 'Allgemein') pre += '<b>' + esc(a.bereich) + ':</b> ';
    return `<p>${pre}${nl(a.text)}</p>`;
  }).join('');
}
const BEF_IC = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>';
/* ---- Befehlsausgabe je Termin: 1 Orientierung, 2 Absicht, 3 Aufträge, 4 Besondere Anordnungen, 5 Standorte ---- */
function befCtx() { const t = D.termine.find(x => x.id === ui.bef), e = t ? t.element : (ui.befEl || 'kp'), z = D.zuege.find(x => x.id === e), g = !z && e !== 'kp' ? D.zuege.flatMap(x => x.gruppen).find(x => x.id === e) : null;
  const kind = e === 'kp' ? 'kp' : z ? 'zug' : 'gr', name = e === 'kp' ? (D.meta.verband || 'Kp') : z ? 'Z ' + z.name : g ? g.name : e, sub = e === 'kp' ? D.zuege.map(x => [x.id, 'Z ' + x.name]) : z ? z.gruppen.map(x => [x.id, x.name]) : [];
  const list = D.termine.filter(x => x.element === e).sort((x, y) => tmAbs(x, 'von') - tmAbs(y, 'von'));
  return { t, e, kind, id: kind === 'kp' ? 'kp' : e, name, sub, list, ed: t ? canEdit('termine', t) : false, rec: t && (D.befehle || []).find(r => r.id === 'bef|' + t.id) }; }
function befAuto(c) { const t = c.t, R = lstEval(c.kind, c.id), L = lstMeld(c.name, R).split('\n'), v0 = tmAbs(t, 'von'), b0 = tmAbs(t, 'bis');
  const ov = els => D.termine.filter(x => x !== t && els.includes(x.element) && tmAbs(x, 'bis') > v0 && tmAbs(x, 'von') < b0).sort((x, y) => tmAbs(x, 'von') - tmAbs(y, 'von'));
  const tx = x => (x.von || '') + '–' + (x.bis || '') + ' ' + (x.taetigkeit || x.kategorie || 'Auftrag') + (x.ort ? ' in ' + x.ort : '');
  const auf = {}; (c.sub.length ? c.sub : [[c.e]]).forEach(([s]) => { auf[s] = (c.sub.length ? ov([s]) : [t]).map(tx).join('\n'); });
  const ba = [t.bem ? t.bem.trim() : '', ...ov(c.sub.map(s => s[0])).filter(x => (x.bem || '').trim()).map(x => (x.von || '') + ' ' + el(x.element).short + ': ' + x.bem.trim())].filter(Boolean).join('\n');
  return { rot: L[1].replace(/^Lage Rot: /, ''), blau: L[2].replace(/^Lage Blau: /, ''), absicht: '', auf, ba, standort: t.ort ? 'Kdt: ' + t.ort : '' }; }
function befRec(c) { if (c.rec) return c.rec; const r = Object.assign({ id: 'bef|' + c.t.id, tid: c.t.id }, befAuto(c)); (D.befehle || (D.befehle = [])).push(r); c.rec = r; return r; }
/* ---- Aktionsplanung 5+2 (je Kp-Termin, gespeichert in D.befehle 'bef|<tid>'.ap) ---- */
/* ---- Befehl als Word nach Vorlage (src/befehl_vorlage.dotx, Gliederung OAABS) ---- */
const BEF_DOCX = /*__BEF_DOCX__*/null;
const DOCX_IC = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="M8 12.5l1.5 5 2.5-4 2.5 4 1.5-5" stroke-width="1.7"/></svg>';
const CRC_T = (() => { const T = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; } return T; })();
const crc32 = u => { let c = ~0; for (let i = 0; i < u.length; i++) c = CRC_T[(c ^ u[i]) & 255] ^ (c >>> 8); return (~c) >>> 0; };
function zipMake(F) { /* F: [Name, Daten, CRC, Grösse, Methode 0/8] */ const en = new TextEncoder(), P = [], C = []; let off = 0;
  const hd = (n, sig, f, cen) => { const b = new DataView(new ArrayBuffer(cen ? 46 : 30)); let i = 0; const w2 = v => { b.setUint16(i, v, true); i += 2; }, w4 = v => { b.setUint32(i, v >>> 0, true); i += 4; };
    w4(sig); if (cen) w2(20); w2(20); w2(0x800); w2(f[4]); w2(0); w2(0x21); w4(f[2]); w4(f[1].length); w4(f[3]); w2(n.length); w2(0); if (cen) { w2(0); w2(0); w2(0); w4(0); w4(f.off); } return new Uint8Array(b.buffer); };
  F.forEach(f => { const n = en.encode(f[0]); f.off = off; const h = hd(n, 0x04034b50, f); P.push(h, n, f[1]); off += h.length + n.length + f[1].length; C.push(hd(n, 0x02014b50, f, 1), n); });
  const cs = C.reduce((s, x) => s + x.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, F.length, true); e.setUint16(10, F.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
  return new Blob([...P, ...C, new Uint8Array(e.buffer)], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }); }
function befDocx(t) { const o = ui.ap; ui.ap = t.id; try { const c = apC(); if (!c.t || !BEF_DOCX) return null; const A = apGet(c), r = c.rec || {}, p = A.p || {}, auf = r.auf || {}, V = A.vars.find(v => v.id === A.sel) || A.vars[0];
  const X = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), R = s => X(s).split('\n').join('</w:t><w:br/><w:t xml:space="preserve">');
  const P = (st, s, ind) => `<w:p><w:pPr><w:pStyle w:val="${st}"/>${ind ? '<w:ind w:left="1276"/>' : ''}</w:pPr><w:r><w:t xml:space="preserve">${X(s)}</w:t></w:r></w:p>`, BU = /^\s*[-•–·*]\s*/;
  const lines = s => String(s || '').split('\n').map(x => x.trimEnd()).filter(x => x.trim());
  const tx = s => { const L = lines(s); return L.length ? L.map(x => BU.test(x) ? P('BulletList1', x.replace(BU, ''), 1) : P('TextIndent', x)).join('') : P('TextIndent', '–'); };
  const sub = (st, L) => { L = L.filter(([, s]) => lines(s).length); return L.length ? L.map(([n, s]) => P(st, n) + tx(s)).join('') : ''; };
  const bed = sub('111Title', [['Bestimmende Lageentwicklungsmöglichkeit', p.blem], ['Weitere Lageentwicklungsmöglichkeiten', p.wlem], ['In allen Fällen', p.iaf]]);
  const ba = sub('11Title', [['Personelles', p.pers], ['Nachrichtendienst', p.nd], ['Einsatz', p.eins], ['Logistik', p.log], ['Führungsunterstützung', p.fu]]);
  const B = P('1Maintitle', 'Orientierung') + P('11Title', 'Lage') + tx(p.lage) + P('11Title', 'Erhaltener Auftrag') + tx(p.erh ?? [t.taetigkeit, t.bem].filter(Boolean).join('\n')) + P('11Title', 'Bedrohung') + (bed || P('TextIndent', '–'))
    + P('1Maintitle', 'Absicht') + tx(r.absicht)
    + P('1Maintitle', 'Aufträge') + (c.sub.map(([z, n]) => P('11Title', n) + BEF_DOCX.tbl[0] + (lines(auf[z] || apDauf(t, V, z)).map(x => P('BulletList1', x.replace(BU, ''))).join('') || '<w:p><w:r><w:t>–</w:t></w:r></w:p>') + BEF_DOCX.tbl[1]).join('') || P('TextIndent', '–'))
    + P('1Maintitle', 'Besondere Anordnungen') + (ba || P('TextIndent', '–')) + P('1Maintitle', 'Standorte') + tx(r.standort);
  const z = D.zuege.find(x => x.id === c.e), g = !z && c.kind === 'gr' ? D.zuege.flatMap(x => x.gruppen).find(x => x.id === c.e) : null;
  const ORG = c.kind === 'kp' ? (D.meta.verband || 'Kp') : c.name, FN = c.kind === 'kp' ? 'Kdt' : c.kind === 'zug' ? 'Zfhr' : 'Grfhr', NAME = ((c.kind === 'kp' ? D.meta.kdt : (z || g || {}).fuehrer) || '').trim();
  const d = new Date(), pd = n => String(n).padStart(2, '0'), DAT = `${pd(d.getDate())}.${pd(d.getMonth() + 1)}.${d.getFullYear()}`;
  const fn = `Befehl_${(t.datum || '').replace(/-/g, '')}_${(t.taetigkeit || 'Einsatz').replace(/[^\wÀ-ž-]+/g, '_').replace(/^_|_$/g, '')}.docx`;
  const v = { BODY: B, KOPF: ORG + '\n' + FN, BETREFF: 'Befehl ' + (t.taetigkeit || t.kategorie || 'Einsatz'), ORG, NAME, FN, GEHT: c.sub.map(s => s[1]), ORT: '', DECK: '' };
  const tk = { DATUM: DAT, AUTOR: X((NAME ? NAME + ' / ' : '') + FN + ' ' + ORG), DATEI: X(fn), NOW: d.toISOString().replace(/\.\d+Z$/, 'Z') };
  const mk = L => L.map(x => { if (typeof x === 'string') return x; const [orig, fil, k] = x, w = v[k]; if (k === 'BODY') return w; if (Array.isArray(w)) return w.length ? w.map(s => fil.replace('{{V}}', R(s))).join('') : orig; return w ? fil.replace('{{V}}', R(w)) : orig; }).join('').replace(/\{\{(\w+)\}\}/g, (m, k) => tk[k] ?? m);
  const en = new TextEncoder(), b64 = s => Uint8Array.from(atob(s), ch => ch.charCodeAt(0));
  const F = BEF_DOCX.z.map(([n, cr, us, s]) => [n, b64(s), cr, us, 8]);
  [['[Content_Types].xml', 'ct'], ['word/document.xml', 'doc'], ['word/footer1.xml', 'f1'], ['word/footer2.xml', 'f2'], ['docProps/core.xml', 'core']].forEach(([n, k]) => { const u = en.encode(mk(BEF_DOCX[k])); F.push([n, u, crc32(u), u.length, 0]); });
  F.sort((a, b) => (b[0] === '[Content_Types].xml') - (a[0] === '[Content_Types].xml'));
  return { blob: zipMake(F), fn }; } finally { ui.ap = o; } }
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-befdocx]'); if (!b) return; ev.preventDefault(); ev.stopPropagation();
  const t = D.termine.find(x => x.id === b.dataset.befdocx), R = t && befDocx(t); if (!R) return; const a = document.createElement('a'); a.href = URL.createObjectURL(R.blob); a.download = R.fn; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, true);
const AP_ST = ['Problemerfassung', 'Beurteilung der Lage', 'Entschluss', 'Planentwicklung', 'Befehlsausgabe'];
const AP_IC = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>';
var AP_PEND = {};
const apT3 = () => [0].map(() => ({ id: uid(), t: '', prod: '', hr: '', del: '' }));
const apNew = () => ({ teil: apT3(), sofort: '', a: {}, vars: [{ id: uid(), n: 'Variante 1', u: {}, g: [], d: [], tl: [], st: '', sw: '' }], sel: null, p: {} });
function apC() { const o = ui.bef, sw = AP_SW, cur = D.termine; if (sw) D.termine = sw.real; ui.bef = ui.ap; try { return befCtx(); } finally { ui.bef = o; if (sw) D.termine = cur; } }
const apGet = c => { const k = c.t ? c.t.id : '_', A = (c.rec && c.rec.ap) || AP_PEND[k] || (AP_PEND[k] = apNew()); if (!A.teil.length) A.teil = apT3(); return A; };
function apW(fn) { const c = apC(); if (!c.t || !c.ed) return; const r = befRec(c); if (!r.ap) { r.ap = AP_PEND[c.t.id] || apNew(); delete AP_PEND[c.t.id]; } fn(r.ap, r); stamp(r); touch(); }
const apVi = A => { const i = A.vars.findIndex(v => v.id === ui.apV); return i < 0 ? 0 : i; };
const apDauf = (t, V, z) => (D.apterm || []).filter(x => x.apv === V.id && laneOf(x.element) === z).sort((x, y) => tmAbs(x, 'von') - tmAbs(y, 'von')).map(x => (x.von || '') + '–' + (x.bis || '') + ' ' + (x.taetigkeit || '') + (x.ort ? ' in ' + x.ort : '')).join('\n');
const apSelV = A => { const i = A.vars.findIndex(v => v.id === A.sel); return i < 0 ? 0 : i; };
const apL = () => (D.befehle || []).filter(r => r.ap && /^bef\|/.test(r.id)).map(r => [r, D.termine.find(x => x.id === r.id.slice(4))]).filter(([, t]) => t).sort((x, y) => tmAbs(y[1], 'von') - tmAbs(x[1], 'von'));
const apItems = (at, op) => apL().filter(([r]) => !op || !r.ap.fin).map(([r, t]) => { const A = r.ap, dn = [A.teil.some(x => x.t), Object.values(A.a || {}).some(Boolean), !!A.sel, Object.values(A.p || {}).some(Boolean) || !!r.absicht, !!A.fin];
    return `<button class="ap-auf ap-li ${KAT_CLASS[t.kategorie] || 'k-bes'}" ${at}="${esc(t.id)}"><small>${esc(t.kategorie === 'Ressource' ? 'Retablierung' : t.kategorie || 'Auftrag')}</small><b>${esc(t.taetigkeit || t.kategorie || 'Termin')}</b><span>${esc(fmtDay(t.datum))} · ${esc(t.von || '')}–${esc(t.bis || '')}${t.ort ? ' · ' + esc(t.ort) : ''}</span><em class="ap-ld">${dn.map((d, i) => `<i class="${d ? 'dn' : ''}">${i + 1}</i>`).join('')}</em></button>`; }).join('') || '<p class="empty">–</p>';
function apPop(btn) { let P = document.getElementById('ap-pop'); if (P) { P.remove(); return; } P = document.createElement('div'); P.id = 'ap-pop'; P.innerHTML = apItems('data-apopen', 1); document.body.appendChild(P);
  const r = btn.getBoundingClientRect(), W = document.documentElement.clientWidth, w = Math.min(340, W - 16); P.style.width = w + 'px'; P.style.left = Math.max(8, Math.min(W - w - 8, r.right - w)) + 'px'; P.style.bottom = Math.round(innerHeight - r.top + 8) + 'px'; }
document.addEventListener('click', ev => { const P = document.getElementById('ap-pop'), b = ev.target.closest && ev.target.closest('#fk-ftabs [data-ft="akt"]');
  if (b && currentTab !== 'aktion') { const O = apL().filter(([r]) => !r.ap.fin); if (O.length === 1) { ev.preventDefault(); ev.stopImmediatePropagation(); if (P) P.remove(); const x = document.createElement('span'); x.dataset.apopen = O[0][1].id; x.hidden = true; document.body.appendChild(x); x.click(); x.remove(); return; }
    if (!document.body.classList.contains('fk-full')) { ev.preventDefault(); ev.stopImmediatePropagation(); apPop(b); return; } }
  if (P && !(ev.target.closest && ev.target.closest('#ap-pop'))) P.remove(); else if (P && ev.target.closest('[data-apopen]')) setTimeout(() => P.remove(), 0); }, true);
window.apOpenN = () => apL().filter(([r]) => !r.ap.fin).length;
/* Leere Seite: grosses + mit Symbol der Seite */
const emptyPg = (ic, attr, ti) => `<button class="pg-empty" ${attr} title="${esc(ti || '')}"><svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ic}</svg><i>+</i></button>`;
const GL_IC = '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>';
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-emgl]'); if (!b) return; ev.preventDefault(); if (typeof link === 'function') link('gl'); else { currentTab = 'verband'; ui.glMode = 'gl'; render(); } });
function apList() {
  return `<div class="card ap"><h2 class="ap-hd"><span class="ap-lt">Aktionsplanung</span></h2><div class="ap-list">${apItems('data-apgo')}</div></div>`; }
var AP5 = null;
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-ap5]'); if (b) AP5 = b.dataset.apopen; else if (ev.target.closest && ev.target.closest('#fk-tm [data-apopen],#cal-panel [data-apopen]') && (ui.apS || 1) === 5) ui.apS = 4; }, true);
function viewAktion() { if (AP5 && AP5 === ui.ap) { ui.apS = 5; ui.apP = 0; AP5 = null; } if (!ui.ap || !(AP_SW ? AP_SW.real : D.termine).some(x => x.id === ui.ap)) return apList(); const c = apC(), t = c.t;
  if (!t) return `<div class="card ap"><h2>Aktionsplanung</h2><p class="empty">–</p></div>`;
  const A = apGet(c), r = c.rec || {}, S = ui.apS || 1, ro = c.ed ? '' : ' readonly';
  const dn = [A.teil.some(x => x.t), Object.values(A.a).some(Boolean), !!A.sel, Object.values(A.p).some(Boolean) || !!r.absicht, false];
  const ta = (k, val, lab, ph, keep) => `<label class="bef-f"${lab ? ` title="${esc(lab)}"` : ''}>${keep ? `<span>${esc(lab || '')}</span>` : ''}<textarea class="bef-ta" rows="1" data-apf="${esc(k)}"${ro}${ph || lab ? ` placeholder="${esc(ph || lab)}"` : ''}>${esc(val || '')}</textarea></label>`;
  const sec = (n, lab, inner, x = '') => `<section class="bef-s"><h3>${n ? `<i>${n}</i>` : ''}${esc(lab)}${x}</h3>${inner}</section>`;
  let h = `<div class="card ap"><h2 class="ap-hd"><div class="ap-auf ap-auf1 ${KAT_CLASS[t.kategorie] || 'k-bes'}" title="${esc((t.kategorie === 'Ressource' ? 'Retablierung' : t.kategorie || 'Auftrag') + (t.leistung ? ' · ' + t.leistung : ''))}"><b>${esc(t.taetigkeit || t.kategorie || 'Termin')}</b><span>${esc(fmtDayShort(t.datum))} ${esc(t.von || '')}–${esc(t.bis || '')}${t.ort ? ' · ' + esc(t.ort) : ''}</span></div>
    <nav class="ap-steps">${AP_ST.map((s, i) => `<button data-aps="${i + 1}" class="${S === i + 1 ? 'on' : ''}${dn[i] ? ' dn' : ''}" title="${esc(s)}"><i>${dn[i] && S !== i + 1 ? '✓' : i + 1}</i><span>${s}</span></button>`).join('')}</nav></h2>`;
  const vchips = (cur, ed) => `<div class="ap-var">${A.vars.map((v, i) => `<button data-apvi="${i}" class="${i === cur ? 'on' : ''}${A.sel === v.id ? ' sel' : ''}"><span>${esc(v.n)}</span>${ed && A.vars.length > 1 ? `<i class="ap-vx" data-apvdel="${i}" title="Variante löschen">×</i>` : ''}</button>`).join('')}${ed ? `<button class="ic-add" data-apvadd="1" title="Variante kopieren">+</button>` : ''}</div>`;
  if (S === 1) {
    const dl = (v, id) => `<span class="ap-dl">${[['', isKp() ? 'kp' : ROLE, 'Kdt'], ...c.sub.map(([z, n]) => [z, z, n])].map(([z, sid, n]) => `<button type="button" class="ap-dlb${(v || '') === z ? ' on' : ''}" data-apdel="${esc(id)}|${esc(z)}" title="${esc(n)}"${c.ed ? '' : ' disabled'}>${(window.fkSigIcon && fkSigIcon(sid)) || ''}<span>${esc(String(n).replace(/^Z /, ''))}</span></button>`).join('')}</span>`;
    const tp = A.teil.map(x => `<div class="ap-tp">${ta('teil.' + x.id + '.t', x.t, 'Teilproblem')}${ta('teil.' + x.id + '.prod', x.prod, 'Produkt')}${ta('teil.' + x.id + '.hr', x.hr, 'Handlungsrichtlinien')}<div class="bef-f" title="Delegation">${dl(x.del || '', x.id)}</div><div class="ap-tpb">${c.ed ? `<button class="ap-tb${x.tm && D.termine.some(y => y.id === x.tm) ? ' on' : ''}" data-aptm2="${esc(x.id)}" title="In den Zeitplan">${CAL_IC}</button><button class="ap-x" data-apteildel="${esc(x.id)}" title="Löschen">✕</button>` : ''}</div></div>`).join('');
    const its = D.termine.filter(x => x.ap === t.id).sort((x, y) => tmAbs(x, 'von') - tmAbs(y, 'von'));
    const elo = v => `<option value="kp">Kdt</option>` + c.sub.map(([z, n]) => `<option value="${esc(z)}"${v === z ? ' selected' : ''}>${esc(n)}</option>`).join('');
    const iz = its.map(x => `<div class="ap-iz"><input type="date" data-aptm="${esc(x.id)}|datum" value="${esc(x.datum || '')}"${ro}><input type="time" data-aptm="${esc(x.id)}|von" value="${esc(x.von || '')}"${ro}><input type="time" data-aptm="${esc(x.id)}|bis" value="${esc(x.bis || '')}"${ro}><input data-aptm="${esc(x.id)}|taetigkeit" value="${esc(x.taetigkeit || '')}" placeholder="Tätigkeit"${ro}><select data-aptm="${esc(x.id)}|element"${c.ed ? '' : ' disabled'}>${elo(x.element)}</select>${c.ed ? `<button class="ap-x" data-aptmdel="${esc(x.id)}" title="Löschen">✕</button>` : ''}</div>`).join('');
    h += `<div class="ap-g2 ap-s1"><div>${sec(0, 'Teilprobleme', tp, c.ed ? '<button class="ic-add" data-apteil="1" title="Teilproblem">+</button>' : '')}</div><div>${sec(0, 'Interner Zeitplan', iz, c.ed ? '<button class="ic-add" data-aptmadd="1" title="Termin">+</button>' : '')}${sec(0, 'Sofortmassnahmen', D.termine.filter(x => x.apsof === t.id).sort((x, y) => tmAbs(x, 'von') - tmAbs(y, 'von')).map(x => `<button class="ap-sof ${KAT_CLASS[x.kategorie] || 'k-bes'}" data-apsof="${esc(x.id)}"><b>${esc(fmtDay(x.datum))} ${esc(x.von || '')}–${esc(x.bis || '')}</b><span>${esc((c.sub.find(([z]) => z === x.element) || [0, x.element === 'kp' ? 'Kdt' : x.element])[1])}</span><em>${esc(x.taetigkeit || '')}</em></button>`).join(''), c.ed ? '<button class="ic-add" data-apsofadd="1" title="Sofortmassnahme">+</button>' : '')}</div></div>`;
  } else if (S === 2) { const vi = apVi(A), V = A.vars[vi], a = A.a; h = h.replace('</nav></h2>', '<span class="ap-vsep"></span>' + vchips(vi, c.ed) + '</nav></h2>');
    h += `<div class="ap-s2"><div class="ap-mr"><div class="ap-mw">${c.ed && window.fkEmbed ? '<div class="ap-fk"></div>' : `<div class="ap-map" data-apmap="${vi}" data-ed="0"></div>`}</div>${apCal(V, !c.ed)}</div><div class="ap-al">
      ${sec('A', 'Auftragsanalyse', ta('a.bed', a.bed, 'Gesamtrahmen · Unterstützung') + (a.unt ? ta('a.unt', a.unt, 'Unterstützung') : '') + ta('a.leist', a.leist, 'Erwartung') + (a.max ? ta('a.max', a.max, 'Erwartung · maximal') : '') + ta('a.fg', a.fg, 'Frei / Gebunden'))}
      </div></div>`;
  } else if (S === 3) { const ent = (v, i) => c.ed ? `<button class="ap-ent${A.sel === v.id ? ' on' : ''}" data-apsel="${i}" title="Entschluss"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>` : '';
    h += `<div class="ap-s3"><div class="ap-map ly" data-apme="1"></div><div class="ap-vc">${A.vars.map((v, i) => `<div class="ap-vk${A.sel === v.id ? ' sel' : ''}">${lyRow('e|' + v.id, `<input data-apf="var.${i}.n" value="${esc(v.n)}"${ro}>`, ent(v, i))}<div class="ap-ss ap-pm">${ta('var.' + i + '.st', v.st, '+', 'Stärken', 1)}${ta('var.' + i + '.sw', v.sw, '−', 'Schwächen', 1)}</div></div>`).join('')}</div></div>`;
  } else if (S === 4) { const vi = apSelV(A), V = A.vars[vi], p = A.p, auf = r.auf || {};
    const O = ui.apO || 1, OS = [['Orientierung', () => ta('p.lage', p.lage, 'Lage') + ta('p.erh', p.erh ?? [t.taetigkeit, t.bem].filter(Boolean).join('\n'), 'Erhaltener Auftrag', '', 1) + ta('p.blem', p.blem || 'Der Gegner kann ', 'Bedrohung · Bestimmende Lageentwicklungsmöglichkeit') + ta('p.wlem', p.wlem || 'Weiter kann der Gegner ', 'Bedrohung · Weitere Lageentwicklungsmöglichkeiten') + ta('p.iaf', p.iaf || 'In allen Fällen kann der Gegner ', 'Bedrohung · In allen Fällen')],
      ['Absicht', () => ta('r.absicht', r.absicht || 'Ich will ')], ['Aufträge', () => c.sub.map(([z, n]) => ta('r.auf.' + z, auf[z] || apDauf(t, V, z), n, '', 1)).join('')],
      ['Besondere Anordnungen', () => ta('p.pers', p.pers, 'Personelles') + ta('p.nd', p.nd, 'Nachrichtendienst') + ta('p.eins', p.eins, 'Einsatz') + ta('p.log', p.log, 'Logistik') + ta('p.fu', p.fu, 'Führungsunterstützung')], ['Standorte', () => ta('r.standort', r.standort)]];
    h += `<div class="ap-s2 ap-s4w"><div class="ap-mr"><div class="ap-mw">${c.ed && window.fkEmbed ? '<div class="ap-fk"></div>' : `<div class="ap-map" data-apmap="${vi}" data-ed="0"></div>`}</div>${apCal(V, !c.ed)}</div><div class="ap-al"><div class="ap-vn"><span>${esc(V.n)}</span>${isAdm() && c.ed ? `<button class="ap-gl${glAll().some(g => g.ap === t.id) ? ' on' : ''}" data-apgl="1" title="Gliederung dieser Phase"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/></svg></button>` : ''}</div><nav class="ap-ot">${OS.map(([n], i) => `<button data-apo="${i + 1}" class="${O === i + 1 ? 'on' : ''}" title="${esc(n)}"><i>${'OAABS'[i]}</i><span>${n}</span></button>`).join('')}</nav><div class="ap-of">${OS[O - 1][1]()}</div></div></div>`;
  } else { const vi = apSelV(A), p = A.p, auf = r.auf || {}, n = ui.apP || 0;
    const tx = s => s ? `<p>${esc(s).replace(/\n/g, '<br>')}</p>` : '';
    const bl = (lab, s) => s ? `<div class="ap-pb"><span>${esc(lab)}</span>${tx(s)}</div>` : '';
    const mp = (ly, hi, rt) => `<div class="ap-pg${rt ? ' rt' : ''}">${'@@'}<div class="ap-map pm" data-apmap="${vi}" data-ed="0" data-ly="${ly}" data-hi="${hi}"></div></div>`;
    const SL = [['Lage', mp('L', 'L').replace('@@', bl('Lage', p.lage))], ['Erhaltener Auftrag', mp('L', 'L').replace('@@', tx(p.erh ?? [t.taetigkeit, t.bem].filter(Boolean).join('\n')))],
      ['Bedrohung', mp('LR', 'R', 1).replace('@@', bl('Bestimmende Lageentwicklungsmöglichkeit', p.blem) + bl('Weitere Lageentwicklungsmöglichkeiten', p.wlem) + bl('In allen Fällen', p.iaf))],
      ['Absicht', mp('LRU', 'U').replace('@@', tx(r.absicht))],
      ['Aufträge', mp('LRU', 'U').replace('@@', c.sub.map(([z, nm]) => `<div class="ap-pb" style="--zc:${zCol(D.zuege.find(x => x.id === z)) || '#1565c0'}"><span>${esc(nm)}</span>${tx(auf[z] || apDauf(t, A.vars[vi], z))}</div>`).join(''))],
      ['Besondere Anordnungen', bl('Personelles', p.pers) + bl('Nachrichtendienst', p.nd) + bl('Einsatz', p.eins) + bl('Logistik', p.log) + bl('Führungsunterstützung', p.fu)],
      ['Standorte', mp('LRU', 'U').replace('@@', tx(r.standort))]], NS = SL.length, NO = [1, 1, 1, 2, 3, 4, 5];
    const k = Math.min(n, NS - 1);
    h += `<div class="ap-pr" id="ap-pr"><div class="ap-ph"><i>${NO[k]}</i><b>${k < 3 ? 'Orientierung · ' : ''}${SL[k][0]}</b><span class="ap-pn"><button data-app="-1" title="Zurück">‹</button><em>${k + 1}/${NS}</em><button data-app="1" title="Weiter">›</button><button data-apfs="1" title="Vollbild">⤢</button><button data-prbef="${esc(t.id)}" title="Befehl drucken"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/></svg></button><button data-befdocx="${esc(t.id)}" title="Befehl als Word">${DOCX_IC}</button></span></div><div class="ap-pc">${SL[k][1] || '<p class="empty">–</p>'}</div></div>`;
  }
  return h + '</div>'; }
function apTop() { const F = document.getElementById('fk-ftabs'), hi = document.querySelector('header.app-head .hdr-icons'), B = document.body; if (!F) return;
  const full = B.classList.contains('fk-full'), mob = MOBQ(), vis = !F.hidden, fhd = document.querySelector('#fk>#app>header'), st = document.getElementById('fk-set');
  const on = !!hi && full && !mob && vis, fh = !full && B.classList.contains('fk-ftmap') && !mob && vis && !!fhd, mn = mob && vis && (full ? !!hi : !!fhd);
  B.classList.toggle('fk-aptop', on); B.classList.toggle('fk-maptop', fh); B.classList.toggle('fk-ftmn', mn); F.classList.toggle('mn', mn); if (!mn) F.classList.remove('open');
  const tgt = on || (mn && full) ? hi : fh || mn ? fhd : B;
  if (fh) { if (F.parentElement === fhd && F.nextElementSibling === st) return; fhd.insertBefore(F, st); }
  else if (tgt === B) { if (F.parentElement === B) return; B.appendChild(F); }
  else { if (tgt.firstElementChild === F) return; tgt.prepend(F); }
  F.style.removeProperty('top'); F.style.removeProperty('right');
  const v = document.getElementById('view'); if (v) { const n = document.createTextNode(''); v.appendChild(n); n.remove(); } }
addEventListener('resize', () => apTop());
var AP_EMB = null;
function apEmb() { const h = document.querySelector('#view .ap-fk'); if (!h || currentTab !== 'aktion' || !window.fkEmbed) return; const c = apC(); if (!c.t || !c.ed) return; const A = apGet(c), V = A.vars[(ui.apS || 1) === 4 ? apSelV(A) : apVi(A)];
  if (D.meta.tag !== c.t.datum) D.meta.tag = c.t.datum; AP_EMB = V.id; window.fkEmbed(h, V.id + '|' + c.t.id, toMin(c.t.von) || 0); }
window.apWrap = fn => { if (!AP_EMB || AP_SW || !apTab()) return fn(); apSwap(AP_EMB); try { return fn(); } finally { apUnswap(); } };
const MOBQ = () => matchMedia('(max-width:900px)').matches;
const CAL_IC = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
let AP_M = [];
function apMount(v) { AP_M.forEach(m => { try { m.remove(); } catch (e) {} }); AP_M = []; befGrow(v); setTimeout(apTop, 0); AP_EMB = null; if (currentTab === 'aktion') setTimeout(apEmb, 0); if (currentTab === 'uebung') { setTimeout(ukEmb, 0); if (typeof L !== 'undefined' && window.fkAp) v.querySelectorAll('[data-ukmap]').forEach(el => ukMap(el)); return; } if (currentTab !== 'aktion' || typeof L === 'undefined' || !window.fkAp) return;
  v.querySelectorAll('[data-apmap]').forEach(el => apMap(el, +el.dataset.apmap)); v.querySelectorAll('[data-apme]').forEach(apMapE); }
function apMap(el, vi) { const c = apC(), V = apGet(c).vars[vi]; if (V) apMapV(el, V.id, tmAbs(c.t, 'bis') / 60000 - 1); }
function lyBase(el, I, zm) { const m = L.map(el, { zoomControl: false, attributionControl: false, dragging: !!zm, scrollWheelZoom: !!zm, touchZoom: !!zm, doubleClickZoom: !!zm, boxZoom: false, keyboard: false });
  L.tileLayer(I.tile, { maxZoom: 19, maxNativeZoom: 18, opacity: I.opac ?? .5 }).addTo(m); AP_M.push(m); return m; }
const lyFit = (m, I, pts) => { if (pts.length > 1) m.fitBounds(L.latLngBounds(pts).pad(.2), { maxZoom: 16 }); else m.setView(I.c, I.z); };
/* Signaturen einer Ebene (fkApSnap-Elemente) auf eine Leaflet-Karte; pane = eigene Ebene mit Deckkraft */
function lyDraw(m, its, o = {}) { const g = L.layerGroup(), hi = o.hi || '', pn = o.pane ? { pane: o.pane } : {}, op = x => !hi || hi.includes(x.c) ? 1 : .35;
  its.forEach(x => { const q = op(x); if (x.p) { const col = x.red ? '#e30613' : '#1565c0', st = Object.assign({ color: col, weight: x.pf ? 5 : 3, opacity: q, fillOpacity: x.raum ? .12 * q : 0, interactive: false }, pn); g.addLayer(x.raum ? L.polygon(x.p, st) : L.polyline(x.p, st));
      if (x.pf && x.p.length > 1) { const a = m.latLngToLayerPoint(x.p[x.p.length - 2]), b = m.latLngToLayerPoint(x.p[x.p.length - 1]), an = Math.atan2(b.y - a.y, b.x - a.x), w = d => m.layerPointToLatLng(L.point(b.x - 18 * Math.cos(an + d), b.y - 18 * Math.sin(an + d))); g.addLayer(L.polygon([m.layerPointToLatLng(b), w(.5), w(-.5)], Object.assign({ color: col, fillColor: col, fillOpacity: q, opacity: q, weight: 1, interactive: false }, pn))); } }
    else g.addLayer(L.marker(x.ll, Object.assign({ icon: L.divIcon({ className: 'ap-di', html: `<div class="ap-u${hi && hi.includes(x.c) ? ' hi' : ''}" style="opacity:${q}">${x.svg}</div>`, iconSize: [44, 44], iconAnchor: [22, 22] }), interactive: false, keyboard: false }, pn))); });
  return g.addTo(m); }
function apMapV(el, vid, T) { const I = window.fkAp(); if (!window.fkApSnap) return; const S = window.fkApSnap(vid, T), ly = el.dataset.ly || 'LRU', its = S.items.filter(x => ly.includes(x.c));
  const m = lyBase(el, I); lyFit(m, I, its.flatMap(x => x.p || [x.ll])); lyDraw(m, its, { hi: el.dataset.hi || '' }); }
/* Ebenen: Zustand je Ebene (ein/aus, Deckkraft); «e|» = Entschluss (alle Varianten sichtbar), sonst Zusatzebene der Zeichenkarte */
const LY_EYE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const lySt = k => { const S = ui.ly || (ui.ly = {}); return S[k] || (S[k] = /^e\|/.test(k) ? { on: true, op: 100 } : { on: false, op: 60 }); };
const lyPane = (P, st) => { if (!P) return; P.style.opacity = st.op / 100; P.style.display = st.on ? '' : 'none'; };
const lyRow = (k, nm, x) => { const st = lySt(k); return `<div class="ly-r${st.on ? '' : ' off'}"><button class="ly-e" data-lye="${esc(k)}" title="Ein/aus">${LY_EYE}</button>${nm}<input type="range" min="0" max="100" step="5" value="${st.op}" data-lyo="${esc(k)}" title="Deckkraft">${x || ''}</div>`; };
let AP_LP = {};
function apMapE(el) { const c = apC(); if (!c.t || !window.fkApSnap) return; const A = apGet(c), I = window.fkAp(), T = tmAbs(c.t, 'bis') / 60000 - 1, S = A.vars.map(v => window.fkApSnap(v.id, T)), m = lyBase(el, I, 1), G = [];
  AP_LP = {}; lyFit(m, I, S.flatMap(s => s.items.flatMap(x => x.p || [x.ll])));
  A.vars.forEach((v, i) => { const P = m.createPane('v' + i); P.style.zIndex = 450 - i; AP_LP['e|' + v.id] = P; lyPane(P, lySt('e|' + v.id)); });
  const draw = () => { G.splice(0).forEach(g => g.remove()); A.vars.forEach((v, i) => G.push(lyDraw(m, S[i].items, { pane: 'v' + i }))); }; draw(); m.on('zoomend', draw); }
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('#view [data-lye]'); if (!b) return; const k = b.dataset.lye, st = lySt(k); st.on = !st.on; b.parentElement.classList.toggle('off', !st.on); lyPane(AP_LP[k], st); });
document.addEventListener('input', ev => { const e = ev.target, k = e.dataset && e.dataset.lyo; if (k == null || !e.closest('#view')) return; const st = lySt(k); st.op = +e.value; lyPane(AP_LP[k], st); });
/* Zusatzebenen der Zeichenkarte: Aktionsplanung = übrige Varianten, Übungskonzept = übrige Karten, Lage = Varianten der Aufträge des gezeigten Tages */
window.lyList = () => { const emb = document.body.classList.contains('fk-emb');
  if (emb && currentTab === 'aktion' && AP_EMB) { const c = apC(); return c.t ? apGet(c).vars.filter(v => v.id !== AP_EMB).map(v => ({ k: v.id, n: v.n, vid: v.id })) : []; }
  if (emb && currentTab === 'uebung' && AP_EMB) { const c = ukC(); if (!c.t) return []; const R = ukGet(c.t); return [{ vid: R.tak.ly, n: 'Taktisches' }, ...R.ph.map((p, i) => ({ vid: p.ly, n: p.n || 'Phase ' + (i + 1) }))].filter(x => x.vid !== AP_EMB).map(x => Object.assign(x, { k: x.vid })); }
  if (emb || currentTab !== 'pend') return [];
  return apL().filter(([, t]) => t.datum === D.meta.tag).flatMap(([r, t]) => r.ap.vars.map(v => ({ k: v.id, n: (t.taetigkeit || 'Auftrag') + ' · ' + v.n, vid: v.id, tid: t.id }))); };
window.lySnap = (l, T) => { if (AP_SW || !window.fkApSnap) return null; const o = ui.ap; if (l.tid) ui.ap = l.tid; try { return window.fkApSnap(l.vid, T); } finally { ui.ap = o; } };
document.addEventListener('input', ev => { const e = ev.target, k = e.dataset && e.dataset.apf; if (k == null || !e.closest('#view')) return;
  apW((A, r) => { const p = k.split('.'); let o = A; if (p[0] === 'r') { p.shift(); o = r; } else if (p[0] === 'teil') { o = A.teil.find(x => x.id === p[1]); p.splice(0, 2); } else if (p[0] === 'var') { o = A.vars[+p[1]]; p.splice(0, 2); }
    if (!o) return; while (p.length > 1) { const q = p.shift(); o = o[q] = Object.assign({}, o[q]); } o[p[0]] = e.value; });
  if (e.tagName === 'TEXTAREA') befGrow(e.parentElement); else if (e.dataset.apf.startsWith('var.')) document.querySelectorAll('.ap-var [data-apvi="' + e.dataset.apf.split('.')[1] + '"] span').forEach(b => { b.textContent = e.value; }); });
document.addEventListener('input', ev => { const e = ev.target; if (!e.dataset || !e.closest('#view')) return;
  if (e.dataset.aptm) { const [id, f] = e.dataset.aptm.split('|'), x = D.termine.find(y => y.id === id); if (!x || !canEdit('termine', x)) return; x[f] = e.value; stamp(x); touch(); }
  });
document.addEventListener('change', ev => { const e = ev.target; if (!e.dataset || !e.closest('#view')) return;
  if (e.dataset.aptm && /\|(datum|von)$/.test(e.dataset.aptm)) render(); });
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-aps],[data-apvi],[data-apvadd],[data-apvdel],[data-apteil],[data-apteildel],[data-aptm2],[data-aptmadd],[data-aptmdel],[data-apsel],[data-apo],[data-app],[data-apfs],[data-apsof],[data-apsofadd],[data-apgo],[data-apdel],[data-apgl]'); if (!b || !b.closest('#view')) return; const d = b.dataset;
  if (d.aps) { if (+d.aps === 5 && apC().ed && !apGet(apC()).fin) { apW(A => { A.fin = true; }); apSync(); } ui.apS = +d.aps; ui.apO = 1; ui.apBar = null; ui.apP = 0; }
  else if (d.apvi) { const A = apGet(apC()); ui.apV = (A.vars[+d.apvi] || {}).id; ui.apBar = null; }
  else if (d.apvadd) apW(A => { const V0 = A.vars[apVi(A)], V = JSON.parse(JSON.stringify(V0)); V.id = uid(); [['apterm', 't'], ['aplage', 'l'], ['aplin', 'L']].forEach(([k, pf]) => { D[k] = (D[k] || []).concat((D[k] || []).filter(x => x.apv === V0.id).map(x => apCp(x, pf + uid(), V.id))); }); V.n = 'Variante ' + (A.vars.length + 1); V.st = ''; V.sw = ''; A.vars.push(V); ui.apV = V.id; });
  else if (d.apvdel) { apW(A => { const V = A.vars.splice(+d.apvdel, 1)[0]; if (A.sel === V.id) A.sel = null; ui.apV = null; ['apterm', 'aplage', 'aplin'].forEach(k => { D[k] = (D[k] || []).filter(x => { if (x.apv !== V.id) return true; tombstone(x.id); return false; }); }); }); apSync(); }
  else if (d.apteil) apW(A => { A.teil.push({ id: uid(), t: '', prod: '', hr: '', del: '' }); });
  else if (d.apteildel) apW(A => { A.teil = A.teil.filter(x => x.id !== d.apteildel); });
  else if (d.aptm2 || d.aptmadd) { const c = apC(); if (!c.ed) return; const x = d.aptm2 ? apGet(c).teil.find(y => y.id === d.aptm2) : null;
    if (x && x.tm && D.termine.some(y => y.id === x.tm)) { link0Termin(x.tm); return; }
    const n = new Date(), v = pad(n.getHours()) + ':' + pad(Math.floor(n.getMinutes() / 15) * 15), tm = NEW({ id: 't' + uid(), datum: n.getFullYear() + '-' + pad(n.getMonth() + 1) + '-' + pad(n.getDate()), von: v, bis: fmtMin(Math.min(toMin(v) + 60, 1439)), element: x && x.del ? x.del : isKp() ? 'kp' : ROLE, kategorie: 'Besonderes', taetigkeit: x ? x.t : '', ort: '', abhaengig: '', ap: c.t.id });
    D.termine.push(tm); if (x) apW(A => { const y = A.teil.find(z => z.id === x.id); if (y) y.tm = tm.id; }); else touch(); }
  else if (d.apgo) { ui.ap = d.apgo; ui.apS = 1; ui.apV = null; ui.apBar = null; ui.apP = 0; }
  else if (d.apsof) { ui.apRet = true; link0Termin(d.apsof); return; }
  else if (d.apsofadd) { const c = apC(); if (!c.ed) return; const n = new Date(), v = pad(n.getHours()) + ':' + pad(Math.floor(n.getMinutes() / 15) * 15), tm = NEW({ id: 't' + uid(), datum: n.getFullYear() + '-' + pad(n.getMonth() + 1) + '-' + pad(n.getDate()), von: v, bis: fmtMin(Math.min(toMin(v) + 60, 1439)), element: (c.sub[0] || ['kp'])[0], kategorie: 'Einsatz', taetigkeit: '', ort: '', abhaengig: '', apsof: c.t.id });
    D.termine.push(tm); touch(); ui.apRet = true; link0Termin(tm.id); return; }
  else if (d.aptmdel) { D.termine = D.termine.filter(x => x.id !== d.aptmdel); tombstone(d.aptmdel); touch(); }
  else if (d.apdel) { const [id, z] = d.apdel.split('|'); apW(A => { const x = A.teil.find(y => y.id === id); if (x) x.del = x.del === z && z ? '' : z; }); }
  else if (d.apsel) { apW(A => { const V = A.vars[+d.apsel]; A.sel = A.sel === V.id ? null : V.id; }); apSync(); }
  else if (d.apgl) { const c = apC(); if (c.t && c.ed && isAdm()) apGl(c.t); return; }
  else if (d.apo) ui.apO = +d.apo;
  else if (d.app) ui.apP = Math.max(0, Math.min(6, (ui.apP || 0) + +d.app));
  else if (d.apfs) { const e = document.getElementById('ap-pr'); if (document.fullscreenElement) document.exitFullscreen(); else if (e && e.requestFullscreen) e.requestFullscreen(); return; }
  render(); });
function link0Termin(id) { const t = D.termine.find(x => x.id === id); if (!t) return; currentTab = 'termine'; D.meta.tag = t.datum || D.meta.tag; ui.editTermin = id; render(); }
document.addEventListener('keydown', ev => { if (currentTab !== 'aktion' || (ui.apS || 1) !== 5 || /INPUT|TEXTAREA|SELECT/.test((ev.target.tagName || ''))) return; const k = ev.key, s = k === 'ArrowRight' || k === 'PageDown' || k === ' ' ? 1 : k === 'ArrowLeft' || k === 'PageUp' ? -1 : 0; if (!s) return; ev.preventDefault();
  const n = Math.max(0, Math.min(6, (ui.apP || 0) + s)); if (n === (ui.apP || 0)) return; ui.apP = n; const fs = document.fullscreenElement; render(); if (fs) { const e = document.getElementById('ap-pr'); if (e && e.requestFullscreen) e.requestFullscreen().catch(() => {}); } });
/* Zeitplan der Variante = normaler Zeitplan (viewKalender) auf D.apterm der Variante, Zeitraum = Kp-Termin; Wechsel der Daten nur während Darstellung und Bedienung */
var AP_SW = null, AP_DR = false;
const apCp = (x, id, vid) => NEW(Object.assign(JSON.parse(JSON.stringify(x)), { id, apv: vid }));
const lyUK = vid => /^uk/.test(vid || ''), apTab = () => currentTab === 'aktion' || currentTab === 'uebung';
function apSwap(vid) { if (AP_SW) return; const uk = lyUK(vid), c = uk ? ukC() : apC(); if (!c.t) return; const t = c.t, v0 = toMin(t.von) || 0, b0 = toMin(t.bis), h0 = Math.floor(v0 / 60), h1 = Math.min(24, Math.max(h0 + 1, Math.ceil((b0 != null && b0 > v0 ? b0 : 1440) / 60)));
  if (!uk && c.ed && !(apGet(c).vars.find(v => v.id === vid) || {}).init) apW(A => { const W = A.vars.find(v => v.id === vid); if (!W || W.init) return; W.init = 1; W.fku = JSON.parse(JSON.stringify(D.fkU || {}));
    D.aplage = (D.aplage || []).concat((D.lage || []).filter(l => l.aktiv !== false).map(l => Object.assign(apCp(l, 'l' + uid(), vid), { apo: 1 }))); D.aplin = (D.aplin || []).concat((D.linien || []).filter(l => !l.rahmen).map(l => Object.assign(apCp(l, 'L' + uid(), vid), { apo: 1 }))); });
  const V = uk ? ((ukGet(t).lym || {})[vid] || {}) : apGet(apC()).vars.find(v => v.id === vid) || {};
  AP_SW = { real: D.termine, rl: D.lage, rn: D.linien, rf: D.fkU, fk: JSON.stringify(V.fku || null), vid, tid: t.id, m: { tag: D.meta.tag, startH: D.meta.startH, endH: D.meta.endH, extern: D.meta.extern }, u: { calDays: ui.calDays, calFilter: ui.calFilter } };
  D.termine = (D.apterm || (D.apterm = [])).filter(x => x.apv === vid); D.lage = (D.aplage || (D.aplage = [])).filter(x => x.apv === vid); D.linien = (D.aplin || (D.aplin = [])).filter(x => x.apv === vid); D.fkU = JSON.parse(JSON.stringify(V.fku || D.fkU || {}));
  Object.assign(D.meta, { tag: t.datum, startH: h0, endH: h1, extern: [{ id: 'apg', name: 'Gegner' }] }); ui.calDays = 1; ui.calFilter = 'all'; _elCache = null; }
function apUnswap() { const S = AP_SW; if (!S) return; AP_SW = null; const ct = D.termine, cl = D.lage, cn = D.linien, cf = D.fkU; D.termine = S.real; D.lage = S.rl; D.linien = S.rn; D.fkU = S.rf; Object.assign(D.meta, S.m); if (S.m.extern === undefined) delete D.meta.extern; Object.assign(ui, S.u); _elCache = null;
  const put = (k, cur, ex) => { const was = (D[k] || []).filter(x => x.apv === S.vid); cur.forEach(x => { x.apv = S.vid; Object.assign(x, ex); }); if (was.length !== cur.length || cur.some(x => !was.includes(x))) D[k] = (D[k] || []).filter(x => x.apv !== S.vid).concat(cur); };
  put('apterm', ct, { ap: S.tid }); put('aplage', cl, {}); put('aplin', cn, {});
  if (lyUK(S.vid)) { if (JSON.stringify(cf) !== S.fk) ukW(R => { (R.lym || (R.lym = {}))[S.vid] = { fku: cf }; }); return; }
  if (JSON.stringify(cf) !== S.fk) { const r = (D.befehle || []).find(x => x.id === 'bef|' + S.tid), W = r && r.ap && r.ap.vars.find(v => v.id === S.vid); if (W) { W.fku = cf; stamp(r); touch(); } }
  const A = apGet(apC()); if (A.sel === S.vid) apSync(); }
function apSync() { const c = apC(); if (!c.t) return; const A = apGet(c), V = A.fin ? A.vars.find(v => v.id === A.sel) : null, ab = tmAbs(c.t, 'von') / 60000; let ch = false;
  [['apterm', 'termine', x => x.element !== 'apg'], ['aplage', 'lage', x => !x.apo], ['aplin', 'linien', x => !x.apo]].forEach(([k, r, f]) => { const src = V ? (D[k] || []).filter(x => x.apv === V.id && f(x)) : [], ids = new Set(src.map(x => 'ap~' + x.id)), T = D[r] || (D[r] = []);
    D[r] = T.filter(x => { if (x.apsrc === c.t.id && !ids.has(x.id)) { tombstone(x.id); ch = true; return false; } return true; });
    src.forEach(x => { const id = 'ap~' + x.id, o = D[r].find(y => y.id === id); if (o && o.apu === x.upd) return; const n = Object.assign(JSON.parse(JSON.stringify(x)), { id, apsrc: c.t.id, apu: x.upd, upd: nowISO(), by: ROLE }, r === 'termine' ? {} : { apab: ab }); delete n.apv; delete n.ap; delete n.apo; if (o) { Object.keys(o).forEach(q => delete o[q]); Object.assign(o, n); } else D[r].push(n); ch = true; }); });
  if (ch) touch(); }
function apCal(V, ro) { const was = !!AP_SW, e0 = ui.editTermin; if (!was) apSwap(V.id); if (ro) ui.editTermin = null; let h = '';
  try { h = viewKalender(''); } finally { if (ro) ui.editTermin = e0; if (!was) apUnswap(); }
  if (ro) h = h.replace(/ id="[^"]*"/g, '');
  return `<div class="ap-cal${ro ? ' ro' : ''}" data-apv="${esc(V.id)}">${h}</div>`; }
['pointerdown', 'pointermove', 'pointerup', 'mousedown', 'mousemove', 'mouseup', 'click', 'dblclick', 'input', 'change', 'keydown', 'focusout', 'contextmenu', 'touchstart', 'touchend', 'touchmove'].forEach(k => {
  window.addEventListener(k, ev => { if (!apTab() || AP_SW) return; const t = ev.target, cal = document.querySelector('#view .ap-cal:not(.ro)'), vid = AP_EMB || (cal && cal.dataset.apv); if (!vid) return;
    const inn = !!(t && t.closest && (t.closest('.ap-cal:not(.ro)') || (AP_EMB && t.closest('#fk,#fk-tm,.leaflet-container')))) || (AP_EMB && k === 'keydown' && (t === document.body || !t.closest || !t.closest('#view')));
    if (k === 'pointerdown' || k === 'mousedown' || k === 'touchstart') AP_DR = inn; if (!inn && !AP_DR) return; apSwap(vid); setTimeout(apUnswap, 0); }, true);
  window.addEventListener(k, () => { apUnswap(); if (k === 'click') AP_DR = false; }); });
/* /ap */
/* ---- Übungskonzept (Verbandsausbildung, je Ausbildungstermin, D.uebung 'uk|<tid>'; Karten = eigene Zeichnungsebenen 'uk…' in D.aplage/D.aplin, nie in der Einsatzlage) ---- */
const ukSv = (d, s) => `<svg viewBox="0 0 24 24" width="${s || 18}" height="${s || 18}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const UK_IC = ukSv('<path d="M2 20l6-8 4 5 3-3 7 6z"/><path d="M14 11V3l5 2.5-5 2.5"/>');
const UK_TB = [['Technisches', '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>'], ['Taktisches', '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>'],
  ['Entwicklung', '<path d="M3 19h5v-5h5V9h5V5h3"/>'], ['Übungsleiterrapport', '<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20c0-3.5 2.7-6 6-6s6 2.5 6 6M10 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/>'], ['Einführung', '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M12 16v4M8 20h8M10 8l4 2-4 2z"/>']];
const UK_GEF = [['gs', 'Gefechtsschiessen', '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 1v5M12 18v5M1 12h5M18 12h5"/>'], ['eu', 'Einsatzübung', '<path d="M4 21V4h13l-2.5 4L17 12H4"/>']];
const UK_BU = [['umw', 'Umwelt', '<path d="M12 22V12"/><path d="M12 12C7 12 5 9 5 4c5 0 7 3 7 8zM12 14c4 0 6-2.5 6-6.5-4 0-6 2.5-6 6.5z"/>'], ['eig', 'Eigene Mittel', '<rect x="2" y="6" width="20" height="12" rx="1" fill="#86d4f2" stroke="#1565c0"/>'], ['geg', 'Gegnerische Mittel', '<path d="M12 2l10 10-10 10L2 12z" fill="#f2687e" stroke="#c62828"/>']];
const UK_R = [['ul', 'Übungsleiter'], ['reg', 'C Regie'], ['rot', 'C Rot'], ['sr', 'Schiedsrichter'], ['opf', 'Opfor'], ['zrb', 'Zielraumbeobachter'], ['abs', 'Absperrung']];
const UK_ZC = ['#1565c0', '#ff9500', '#34c759', '#af52de', '#ff2d55', '#30b0c7', '#a2845e'];
const UK_KP = '<path d="M12 21s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10z"/><path d="M9.5 11l2 2 3.5-3.5"/>', UK_MK = '<path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>';
var UK_PEND = {};
const ukT = () => (AP_SW ? AP_SW.real : D.termine).find(x => x.id === ui.uk);
function ukC() { const t = ukT(); return { t, ed: t ? canEdit('termine', t) : false }; }
const ukHas = tid => (D.uebung || []).some(r => r.id === 'uk|' + tid);
const ukNew = t => ({ id: 'uk|' + t.id, tid: t.id, gef: '', thema: '', inh: '', vz: '', fz: (isKp() ? ['Zfhr', 'Grfhr', 'AdA'] : ['Grfhr', 'Trp Fhr', 'AdA']).map(f => ({ id: uid(), f, z: '' })), bu: {},
  org: { n: {}, fl: { reg: 'ul', rot: 'ul', sr: 'ul', opf: 'rot', zrb: 'reg', abs: 'reg' }, fk: [['ul', 'reg'], ['ul', 'rot'], ['ul', 'sr'], ['rot', 'opf'], ['reg', 'zrb'], ['reg', 'abs']], off: {} },
  tak: { ly: 'uk' + uid(), p: {} }, ph: [{ id: uid(), ly: 'uk' + uid(), n: 'Phase 1', abl: '', kp: [] }], lym: {} });
function ukGet(t) { return (D.uebung || []).find(r => r.id === 'uk|' + t.id) || UK_PEND[t.id] || (UK_PEND[t.id] = ukNew(t)); }
function ukW(fn) { const c = ukC(); if (!c.t || !c.ed) return; let R = (D.uebung || []).find(r => r.id === 'uk|' + c.t.id); if (!R) { R = UK_PEND[c.t.id] || ukNew(c.t); delete UK_PEND[c.t.id]; (D.uebung || (D.uebung = [])).push(R); } fn(R); stamp(R); touch(); }
function ukSet(R, path, v) { const p = path.split('.'); let o = R; while (p.length > 1) { const q = p.shift(); let n = Array.isArray(o) ? o.find(x => x.id === q) : o[q]; if (n == null) { if (Array.isArray(o)) return; n = o[q] = {}; } o = n; } if (o && !Array.isArray(o)) o[p[0]] = v; }
const ukPh = R => (R.ph || []).find(x => x.id === ui.ukPh) || R.ph[0];
const ukZiele = R => [{ id: 'vz', n: 'Verband', z: R.vz, c: '#1D1D1D', vb: 1 }].concat((R.fz || []).map((f, i) => ({ id: f.id, n: f.f || '–', z: f.z, c: UK_ZC[i % UK_ZC.length] })));
const ukSub = e => e === 'kp' ? D.zuege.map(x => [x.id, 'Z ' + x.name]) : ((D.zuege.find(x => x.id === e) || {}).gruppen || []).map(x => [x.id, x.name]);
/* Organigramm der Übungsleitung: Führung = Linie, Funk = gestrichelt mit Funksymbol */
function ukOrg(R, ed) { const o = R.org || {}, off = o.off || {}, act = UK_R.map(r => r[0]).filter(k => !off[k]), fl = o.fl || {};
  const par = k => { const p = fl[k]; return p && p !== k && act.includes(p) ? p : null; }, kids = k => act.filter(c => par(c) === k);
  const W = 132, H = 48, GX = 14, GY = 54, P = 14; let x = 0, md = 0; const pos = {}, seen = new Set();
  const place = (k, d) => { if (seen.has(k)) return; seen.add(k); md = Math.max(md, d); const ch = kids(k).filter(c => !seen.has(c)); ch.forEach(c => place(c, d + 1)); const pc = ch.filter(c => pos[c]);
    if (!pc.length) { pos[k] = { x, y: d }; x += W + GX; } else pos[k] = { x: (pos[pc[0]].x + pos[pc[pc.length - 1]].x) / 2, y: d }; };
  act.filter(k => !par(k)).forEach(k => place(k, 0)); act.forEach(k => place(k, 0));
  const VW = Math.max(W, x - GX) + 2 * P, VH = (md + 1) * (H + GY) - GY + 2 * P, C = k => [P + pos[k].x + W / 2, P + pos[k].y * (H + GY) + H / 2];
  let g = '';
  (o.fk || []).forEach(([a, b]) => { if (!pos[a] || !pos[b]) return; const [x1, y1] = C(a), [x2, y2] = C(b), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, cx = (x1 + x2) / 2 - dy / L * 30, cy = (y1 + y2) / 2 + dx / L * 30, qx = (x1 + 2 * cx + x2) / 4, qy = (y1 + 2 * cy + y2) / 4;
    g += `<path class="uk-fk" d="M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}"/><g class="uk-fki" transform="translate(${qx.toFixed(1)} ${qy.toFixed(1)})"><circle r="10"/><path d="M-4.5 3a6 6 0 0 1 0-6M4.5-3a6 6 0 0 1 0 6"/><circle r="1.4" class="d"/></g>`; });
  act.forEach(k => { const p = par(k); if (!p || !pos[p]) return; const [x1, y1] = C(p), [x2, y2] = C(k), ym = y1 + H / 2 + GY / 2; g += `<path class="uk-fl" d="M${x1} ${y1 + H / 2}V${ym}H${x2}V${y2 - H / 2}"/>`; });
  act.forEach(k => { const X = P + pos[k].x, Y = P + pos[k].y * (H + GY), nm = (o.n || {})[k] || '', cl = k === 'rot' || k === 'opf' ? ' rd' : k === 'ul' ? ' ul' : '';
    g += `<g class="uk-n${cl}${ed && ui.ukOs === k ? ' on' : ''}"${ed ? ` data-ukorg="${k}"` : ''}><rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="10"/><text x="${X + W / 2}" y="${Y + (nm ? 20 : 29)}">${esc(UK_R.find(r => r[0] === k)[1])}</text>${nm ? `<text x="${X + W / 2}" y="${Y + 37}" class="m">${esc(nm.length > 21 ? nm.slice(0, 20) + '…' : nm)}</text>` : ''}</g>`; });
  const svg = `<svg class="uk-org" viewBox="0 0 ${VW} ${VH}" style="max-width:${VW}px">${g}</svg>`;
  if (!ed) return `<div class="uk-ow">${svg}</div>`;
  const s = ui.ukOs && act.includes(ui.ukOs) ? ui.ukOs : null, hid = UK_R.filter(r => off[r[0]]);
  return `<div class="uk-ow">${svg}</div>${s ? `<div class="uk-os"><b>${esc(UK_R.find(r => r[0] === s)[1])}</b><input data-ukf="org.n.${s}" value="${esc((o.n || {})[s] || '')}" placeholder="Name"><button class="ap-x" data-ukc="off|${s}" title="Ausblenden">✕</button></div>` : ''}${hid.length ? `<div class="uk-ooff">${hid.map(([k, n]) => `<button data-ukc="off|${k}">+ ${esc(n)}</button>`).join('')}</div>` : ''}`; }
const UK_OM = () => `<span class="uk-om"><button data-ukc="om|f" class="${(ui.ukOm || 'f') === 'f' ? 'on' : ''}" title="Führung">${ukSv('<rect x="8" y="3" width="8" height="5" rx="1"/><rect x="2" y="16" width="8" height="5" rx="1"/><rect x="14" y="16" width="8" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>')}</button><button data-ukc="om|k" class="k${ui.ukOm === 'k' ? ' on' : ''}" title="Funk">${ukSv('<path d="M5.5 15a8 8 0 0 1 0-8M18.5 7a8 8 0 0 1 0 8M8.5 13a4 4 0 0 1 0-4M15.5 9a4 4 0 0 1 0 4"/><circle cx="12" cy="11" r="1.2"/><path d="M12 13v8"/>')}</button></span>`;
function ukMap(el) { const c = ukC(); if (c.t) apMapV(el, el.dataset.ukmap, tmAbs(c.t, 'bis') / 60000 - 1); }
function ukEmb() { const h = document.querySelector('#view .ap-fk'); if (!h || currentTab !== 'uebung' || !window.fkEmbed) return; const c = ukC(); if (!c.t || !c.ed) return; const R = ukGet(c.t), ly = (ui.ukR || 1) === 3 ? ukPh(R).ly : R.tak.ly;
  if (D.meta.tag !== c.t.datum) D.meta.tag = c.t.datum; AP_EMB = ly; window.fkEmbed(h, ly + '|' + c.t.id, toMin(c.t.von) || 0); }
/* Präsentation: Übungsleiterrapport und Einführung */
function ukSlides(R, t, kind) { const p = R.tak.p || {}, tl = R.tak.ly, tx = s => s ? `<p>${esc(s).replace(/\n/g, '<br>')}</p>` : '', bl = (lab, s) => s ? `<div class="ap-pb"><span>${esc(lab)}</span>${tx(s)}</div>` : '';
  const mp = (ly, hi, body, rt) => `<div class="ap-pg${rt ? ' rt' : ''}"><div>${body}</div><div class="ap-map pm" data-ukmap="${esc(ly)}" data-hi="${hi}"></div></div>`, G = UK_GEF.find(g => g[0] === R.gef);
  const ul = s => (s || '').split('\n').filter(x => x.trim()).length ? `<ul class="uk-ul">${s.split('\n').filter(x => x.trim()).map(x => `<li>${esc(x.replace(/^[-•·]\s*/, ''))}</li>`).join('')}</ul>` : '';
  const sig = (window.fkSigIcon && fkSigIcon(t.element)) || '';
  const thema = ['Übung', `<div class="uk-hero">${G ? ukSv(G[2], 56) : UK_IC.replace(/width="18" height="18"/, 'width="56" height="56"')}<div>${G ? `<small>${esc(G[1])}</small>` : ''}<h1>${esc(R.thema || t.taetigkeit || 'Verbandsausbildung')}</h1></div></div>${ul(R.inh)}`];
  const ziele = ['Ziele', `<div class="uk-zg">${ukZiele(R).filter(z => z.vb || z.z).map(z => `<div class="uk-zc${z.vb ? ' vb' : ''}" style="--zc:${z.c}"><b>${z.vb ? sig : ''}${esc(z.n)}</b>${tx(z.z) || '<p>–</p>'}</div>`).join('')}</div>`];
  const subs = ukSub(t.element), auf = p.auf || {};
  const tak = [['Lage', mp(tl, '', bl('Lage', p.lage))], p.erh && ['Erhaltener Auftrag', mp(tl, '', tx(p.erh))], (p.blem || p.wlem || p.iaf) && ['Bedrohung', mp(tl, 'R', bl('Bestimmende Lageentwicklungsmöglichkeit', p.blem) + bl('Weitere Lageentwicklungsmöglichkeiten', p.wlem) + bl('In allen Fällen', p.iaf), 1)],
    p.absicht && ['Absicht', mp(tl, 'U', tx(p.absicht))], subs.some(([z]) => auf[z]) && ['Aufträge', mp(tl, 'U', subs.filter(([z]) => auf[z]).map(([z, n]) => `<div class="ap-pb" style="--zc:${zCol(D.zuege.find(x => x.id === z)) || '#1565c0'}"><span>${esc(n)}</span>${tx(auf[z])}</div>`).join(''))],
    (p.pers || p.nd || p.eins || p.log || p.fu) && ['Besondere Anordnungen', bl('Personelles', p.pers) + bl('Nachrichtendienst', p.nd) + bl('Einsatz', p.eins) + bl('Logistik', p.log) + bl('Führungsunterstützung', p.fu)], p.standort && ['Standorte', mp(tl, 'U', tx(p.standort))]].filter(Boolean).map(([n, h]) => ['Taktischer Rahmen · ' + n, h]);
  if (kind === 'ein') { const P0 = R.ph[0]; return [thema, ...tak, ziele, ['Ausgangslage', mp(P0.ly, '', tx(P0.abl))]]; }
  const bu = ['Übungsbestimmungen', `<div class="uk-bu3">${UK_BU.map(([k, n, ic]) => `<div><b>${ukSv(ic, 22)}${esc(n)}</b>${tx((R.bu || {})[k]) || '<p>–</p>'}</div>`).join('')}</div>`];
  const ZL = ukZiele(R), ph = R.ph.map((P, i) => ['Entwicklung · ' + (P.n || 'Phase ' + (i + 1)), mp(P.ly, '', tx(P.abl) + ZL.map(z => { const L = (P.kp || []).filter(k => k.z === z.id && (k.k || k.m)); return L.length ? `<div class="uk-kpg" style="--zc:${z.c}"><b>${esc(z.n)}</b>${L.map(k => `<div class="uk-kpr"><span>${ukSv(UK_KP, 16)}${esc(k.k || '–')}</span><span>${ukSv(UK_MK, 16)}${esc(k.m || '–')}</span></div>`).join('')}</div>` : ''; }).join(''))]);
  return [thema, ziele, bu, ['Organisation Übungsleitung', ukOrg(R, false)], ...tak, ...ph]; }
function viewUebung() { const c = ukC(), t = c.t; if (!t) return `<div class="card ap"><h2>Übungskonzept</h2><p class="empty">–</p></div>`;
  if (c.ed && !ukHas(t.id)) ukW(() => { if (!(t.taetigkeit || '').trim()) { t.taetigkeit = 'Verbandsausbildung'; stamp(t); } });
  const R = ukGet(t), ed = c.ed, ro = ed ? '' : ' readonly', S = ui.ukR || 1;
  const ta = (k, v, lab, ph) => `<label class="bef-f">${lab ? `<span>${esc(lab)}</span>` : ''}<textarea class="bef-ta" rows="1" data-ukf="${esc(k)}"${ro} placeholder="${esc(ph || lab || '')}">${esc(v || '')}</textarea></label>`;
  const sec = (lab, inner, x = '', cl = '', st = '') => `<section class="bef-s${cl}"${st}><h3>${lab}${x}</h3>${inner}</section>`, add = (a, ti) => ed ? `<button class="ic-add" data-ukc="${a}" title="${ti}">+</button>` : '';
  const map = ly => ed && window.fkEmbed ? '<div class="ap-fk"></div>' : `<div class="ap-map" data-ukmap="${esc(ly)}"></div>`;
  let h = `<div class="card ap uk"><h2 class="ap-hd"><div class="ap-auf ap-auf1 ${KAT_CLASS[t.kategorie] || 'k-bes'}"><b>${esc(R.thema || t.taetigkeit || 'Verbandsausbildung')}</b><span>${esc(fmtDayShort(t.datum))} ${esc(t.von || '')}–${esc(t.bis || '')}${t.ort ? ' · ' + esc(t.ort) : ''}</span></div>
    <nav class="ap-steps uk-tabs">${UK_TB.map(([n, ic], i) => `<button data-ukc="r|${i + 1}" class="${S === i + 1 ? 'on' : ''}" title="${esc(n)}"><i>${i + 1}</i><span>${n}</span></button>`).join('')}</nav></h2>`;
  if (S === 1) { const sig = (window.fkSigIcon && fkSigIcon(t.element)) || '';
    const gef = `<div class="uk-gef">${UK_GEF.map(([k, n, ic]) => `<button data-ukc="gef|${k}" class="${R.gef === k ? 'on' : ''}"${ed ? '' : ' disabled'}>${ukSv(ic, 24)}<span>${n}</span></button>`).join('')}</div>`;
    const zl = `<div class="uk-z" style="--zc:#1D1D1D"><span class="uk-zb">${sig}<span>Verband</span></span>${ta('vz', R.vz, '', 'Verbandsziel')}</div>` + R.fz.map((f, i) => `<div class="uk-z" style="--zc:${UK_ZC[i % UK_ZC.length]}"><input class="uk-zb" data-ukf="fz.${f.id}.f" value="${esc(f.f)}" placeholder="Funktion"${ro}>${ta('fz.' + f.id + '.z', f.z, '', 'Ziel')}${ed ? `<button class="ap-x" data-ukc="fzdel|${f.id}" title="Löschen">✕</button>` : ''}</div>`).join('');
    h += `<div class="uk-g2"><div>${sec('Übung', gef + `<input class="uk-th" data-ukf="thema" value="${esc(R.thema)}" placeholder="Schulungsthema"${ro}>` + ta('inh', R.inh, '', 'Schulungsinhalte'))}${sec('Schulungsziele', zl, add('fzadd|', 'Ziel'))}</div>
      <div>${sec('Übungsbestimmungen', UK_BU.map(([k, n, ic]) => `<div class="uk-bu"><span title="${n}">${ukSv(ic, 22)}</span>${ta('bu.' + k, (R.bu || {})[k], '', n)}</div>`).join(''))}${sec('Übungsleitung', ukOrg(R, ed), ed ? UK_OM() : '')}</div></div>`;
  } else if (S === 2) { const p = R.tak.p || {}, O = ui.ukO || 1, auf = p.auf || {};
    const OS = [['Orientierung', () => ta('tak.p.lage', p.lage, 'Lage') + ta('tak.p.erh', p.erh, 'Erhaltener Auftrag') + ta('tak.p.blem', p.blem, 'Bedrohung · Bestimmende Lageentwicklungsmöglichkeit', 'Der Gegner kann …') + ta('tak.p.wlem', p.wlem, 'Bedrohung · Weitere Lageentwicklungsmöglichkeiten', 'Weiter kann der Gegner …') + ta('tak.p.iaf', p.iaf, 'Bedrohung · In allen Fällen', 'In allen Fällen kann der Gegner …')],
      ['Absicht', () => ta('tak.p.absicht', p.absicht, '', 'Ich will …')], ['Aufträge', () => ukSub(t.element).map(([z, n]) => ta('tak.p.auf.' + z, auf[z], n)).join('') || '<p class="empty">–</p>'],
      ['Besondere Anordnungen', () => ta('tak.p.pers', p.pers, 'Personelles') + ta('tak.p.nd', p.nd, 'Nachrichtendienst') + ta('tak.p.eins', p.eins, 'Einsatz') + ta('tak.p.log', p.log, 'Logistik') + ta('tak.p.fu', p.fu, 'Führungsunterstützung')], ['Standorte', () => ta('tak.p.standort', p.standort, '', 'Standorte')]];
    h += `<div class="uk-s2"><div class="ap-mw">${map(R.tak.ly)}</div><div class="ap-al uk-fr"><nav class="ap-ot">${OS.map(([n], i) => `<button data-ukc="o|${i + 1}" class="${O === i + 1 ? 'on' : ''}" title="${esc(n)}"><i>${'OAABS'[i]}</i><span>${n}</span></button>`).join('')}</nav><div class="ap-of">${OS[O - 1][1]()}</div></div></div>`;
  } else if (S === 3) { const P = ukPh(R), ph = R.ph;
    const chips = `<div class="ap-var uk-ph">${ph.map((x, i) => `<button data-ukc="ph|${x.id}" class="${x === P ? 'on' : ''}"><span>${esc(x.n || 'Phase ' + (i + 1))}</span>${ed && ph.length > 1 ? `<i class="ap-vx" data-ukc="phdel|${x.id}" title="Phase löschen">×</i>` : ''}</button>`).join('')}${add('phadd|', 'Phase')}</div>`;
    const kps = ukZiele(R).map(z => { const L = (P.kp || []).filter(k => k.z === z.id);
      return sec(`<span class="uk-zb">${esc(z.n)}</span><em>${esc(z.z || '')}</em>`, L.map(k => `<div class="uk-kp"><label class="uk-f" title="Kontrollpunkt">${ukSv(UK_KP)}<textarea class="bef-ta" rows="1" data-ukf="ph.${P.id}.kp.${k.id}.k"${ro} placeholder="Kontrollpunkt">${esc(k.k || '')}</textarea></label><label class="uk-f" title="Messkriterium">${ukSv(UK_MK)}<textarea class="bef-ta" rows="1" data-ukf="ph.${P.id}.kp.${k.id}.m"${ro} placeholder="Messkriterium">${esc(k.m || '')}</textarea></label>${ed ? `<button class="ap-x" data-ukc="kpdel|${k.id}" title="Löschen">✕</button>` : ''}</div>`).join(''), add('kpadd|' + z.id, 'Kontrollpunkt'), ' uk-zk', ` style="--zc:${z.c}"`); }).join('');
    h += chips + `<div class="uk-s2"><div class="ap-mw">${map(P.ly)}</div><div class="ap-al uk-fr"><input class="uk-pn" data-ukf="ph.${P.id}.n" value="${esc(P.n || '')}" placeholder="Phase"${ro}>${ta('ph.' + P.id + '.abl', P.abl, '', 'Ablauf / Einspielungen')}${kps}</div></div>`;
  } else { const SL = ukSlides(R, t, S === 5 ? 'ein' : 'ulr'), key = 'ukP' + S, k = Math.max(0, Math.min(SL.length - 1, ui[key] || 0)); ui[key] = k;
    h += `<div class="ap-pr uk-pr" id="ap-pr"><div class="ap-ph"><i>${k + 1}</i><b>${esc(SL[k][0])}</b><span class="ap-pn"><button data-ukc="p|-1" title="Zurück">‹</button><em>${k + 1}/${SL.length}</em><button data-ukc="p|1" title="Weiter">›</button><button data-apfs="1" title="Vollbild">⤢</button><button data-prbef="${esc(t.id)}" title="Befehl drucken"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/></svg></button></span></div><div class="ap-pc">${SL[k][1] || '<p class="empty">–</p>'}</div></div>`; }
  return h + '</div>'; }
document.addEventListener('input', ev => { const e = ev.target, k = e.dataset && e.dataset.ukf; if (k == null || currentTab !== 'uebung' || !e.closest('#view')) return; const v = e.value;
  ukW(R => { ukSet(R, k, v); if (k === 'thema') { const t = ukT(); if (t && !parseKomp(t.kompetenzen).length) { t.taetigkeit = v || 'Verbandsausbildung'; stamp(t); } } });
  if (e.tagName === 'TEXTAREA') befGrow(e.parentElement);
  if (/^org\.n\./.test(k)) { const w = document.querySelector('#view .uk-ow'), c = ukC(); if (w && c.t) { const x = document.createElement('div'); x.innerHTML = ukOrg(ukGet(c.t), c.ed); w.replaceWith(x.querySelector('.uk-ow')); } }
  const m = /^ph\.([^.]+)\.n$/.exec(k); if (m) document.querySelectorAll(`#view .uk-ph [data-ukc="ph|${m[1]}"] span`).forEach(s => { s.textContent = v; }); });
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-ukc],[data-ukorg]'); if (!b || currentTab !== 'uebung' || !b.closest('#view')) return; ev.preventDefault(); ev.stopPropagation(); const d = b.dataset, fs = !!document.fullscreenElement;
  if (d.ukorg) { const k = d.ukorg, s = ui.ukOs; if (!s || s === k) ui.ukOs = s === k ? null : k;
    else { const m = ui.ukOm || 'f'; ukW(R => { const o = R.org; if (m === 'f') { const f = o.fl || (o.fl = {}); if (f[k] === s) delete f[k]; else { let p = s, n = 0; while (p && n++ < 20) { if (p === k) return; p = f[p]; } f[k] = s; } }
      else { const F = o.fk || (o.fk = []), i = F.findIndex(([a, c]) => (a === s && c === k) || (a === k && c === s)); if (i >= 0) F.splice(i, 1); else F.push([s, k]); } }); ui.ukOs = null; } }
  else { const [a, v] = d.ukc.split('|'), c = ukC();
    if (a === 'r') { ui.ukR = +v; ui.ukOs = null; } else if (a === 'o') ui.ukO = +v; else if (a === 'om') ui.ukOm = v; else if (a === 'ph') ui.ukPh = v;
    else if (a === 'p') { const q = 'ukP' + (ui.ukR || 1); ui[q] = Math.max(0, (ui[q] || 0) + +v); }
    else if (a === 'gef') ukW(R => { R.gef = R.gef === v ? '' : v; });
    else if (a === 'fzadd') ukW(R => { R.fz.push({ id: uid(), f: '', z: '' }); });
    else if (a === 'fzdel') ukW(R => { R.fz = R.fz.filter(x => x.id !== v); R.ph.forEach(p => { p.kp = (p.kp || []).filter(k => k.z !== v); }); });
    else if (a === 'off') { ukW(R => { const o = R.org.off || (R.org.off = {}); if (o[v]) delete o[v]; else o[v] = 1; }); ui.ukOs = null; }
    else if (a === 'phadd') ukW(R => { const S0 = ukPh(R), n = { id: uid(), ly: 'uk' + uid(), n: 'Phase ' + (R.ph.length + 1), abl: '', kp: [] };
      [['aplage', 'l'], ['aplin', 'L']].forEach(([k, pf]) => { D[k] = (D[k] || []).concat((D[k] || []).filter(x => x.apv === S0.ly).map(x => apCp(x, pf + uid(), n.ly))); });
      if ((R.lym || {})[S0.ly]) R.lym[n.ly] = JSON.parse(JSON.stringify(R.lym[S0.ly])); R.ph.push(n); ui.ukPh = n.id; });
    else if (a === 'phdel') ukW(R => { if (R.ph.length < 2) return; const P = R.ph.find(x => x.id === v); if (!P) return; R.ph = R.ph.filter(x => x !== P); if (R.lym) delete R.lym[P.ly];
      ['aplage', 'aplin'].forEach(k => { D[k] = (D[k] || []).filter(x => { if (x.apv !== P.ly) return true; tombstone(x.id); return false; }); }); if (ui.ukPh === v) ui.ukPh = null; });
    else if (a === 'kpadd') ukW(R => { const P = ukPh(R); (P.kp || (P.kp = [])).push({ id: uid(), z: v, k: '', m: '' }); });
    else if (a === 'kpdel') ukW(R => { const P = ukPh(R); P.kp = (P.kp || []).filter(k => k.id !== v); });
    if (!c.t) return; }
  render(); if (fs) { const e = document.getElementById('ap-pr'); if (e && e.requestFullscreen) e.requestFullscreen().catch(() => {}); }
  if (d.ukc && /^(fzadd|kpadd)/.test(d.ukc)) setTimeout(() => { const L = document.querySelectorAll(d.ukc.startsWith('fz') ? '#view .uk-z input.uk-zb' : '#view .uk-kp textarea[data-ukf$=".k"]'); if (L.length) L[L.length - 1].focus(); }, 30); }, true);
document.addEventListener('keydown', ev => { if (currentTab !== 'uebung' || ![4, 5].includes(ui.ukR) || /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName || '')) return; const k = ev.key, s = k === 'ArrowRight' || k === 'PageDown' || k === ' ' ? 1 : k === 'ArrowLeft' || k === 'PageUp' ? -1 : 0; if (!s) return; ev.preventDefault();
  const q = 'ukP' + ui.ukR, n = Math.max(0, (ui[q] || 0) + s); if (n === (ui[q] || 0)) return; ui[q] = n; const fs = document.fullscreenElement; render(); if (fs) { const e = document.getElementById('ap-pr'); if (e && e.requestFullscreen) e.requestFullscreen().catch(() => {}); } });
/* /uk */
/* ---- Druck aus dem Termin: Befehl (Aktionsplanung fertig) und Übungskonzept (Technisches + Entwicklung, max. 2 A4) ---- */
const PR_IC = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/></svg>';
const ukFertig = tid => { const R = (D.uebung || []).find(r => r.id === 'uk|' + tid); return !!(R && (R.thema || '').trim() && ((R.vz || '').trim() || (R.fz || []).some(f => (f.z || '').trim()))); };
const prTx = s => s ? `<p>${esc(s).replace(/\n/g, '<br>')}</p>` : '', prBl = (l, s) => s ? `<div class="pr-b"><span>${esc(l)}</span>${prTx(s)}</div>` : '';
const prHd = (k, ti, t) => `<header class="pr-h"><div><small>${esc(k)}</small><h1>${esc(ti)}</h1></div><div class="pr-m"><b>${esc(t.element === 'kp' ? (D.meta.verband || 'Kp') : el(t.element).name || '')}</b><br>${esc(fmtDay(t.datum))} · ${esc(t.von || '')}–${esc(t.bis || '')}${t.ort ? '<br>' + esc(t.ort) : ''}</div></header>`;
function prBefehl(t) { const o = ui.ap; ui.ap = t.id; try { const c = apC(); if (!c.t) return ''; const A = apGet(c), r = c.rec || {}, p = A.p || {}, auf = r.auf || {}, V = A.vars.find(v => v.id === A.sel) || A.vars[0], T = tmAbs(t, 'bis') / 60000 - 1;
  const S = (n, ti, h) => h ? `<section><h2><i>${n}</i>${ti}</h2>${h}</section>` : '';
  return `<div class="pr-pg">${prHd('Befehl', t.taetigkeit || t.kategorie || 'Auftrag', t)}<div class="pr-map" data-prmap="${esc(V.id)}" data-prt="${T}" data-prap="${esc(t.id)}"></div>
    ${S(1, 'Orientierung', prBl('Lage', p.lage) + prBl('Erhaltener Auftrag', p.erh ?? [t.taetigkeit, t.bem].filter(Boolean).join('\n')) + prBl('Bedrohung · Bestimmende Lageentwicklungsmöglichkeit', p.blem) + prBl('Bedrohung · Weitere Lageentwicklungsmöglichkeiten', p.wlem) + prBl('Bedrohung · In allen Fällen', p.iaf))}
    ${S(2, 'Absicht', prTx(r.absicht))}${S(3, 'Aufträge', c.sub.map(([z, n]) => prBl(n, auf[z] || apDauf(t, V, z))).join(''))}
    ${S(4, 'Besondere Anordnungen', prBl('Personelles', p.pers) + prBl('Nachrichtendienst', p.nd) + prBl('Einsatz', p.eins) + prBl('Logistik', p.log) + prBl('Führungsunterstützung', p.fu))}${S(5, 'Standorte', prTx(r.standort))}</div>`; } finally { ui.ap = o; } }
function prUebung(t) { const R = (D.uebung || []).find(r => r.id === 'uk|' + t.id); if (!R) return ''; const G = UK_GEF.find(g => g[0] === R.gef), ZL = ukZiele(R), T = tmAbs(t, 'bis') / 60000 - 1, n = R.ph.length, mh = Math.max(32, Math.min(78, Math.floor(232 / n) - 10)), sig = (window.fkSigIcon && fkSigIcon(t.element)) || '';
  const ul = s => { const L = (s || '').split('\n').filter(x => x.trim()); return L.length ? `<ul>${L.map(x => `<li>${esc(x.replace(/^[-•·]\s*/, ''))}</li>`).join('')}</ul>` : ''; };
  const p1 = `<div class="pr-pg">${prHd('Übungskonzept' + (G ? ' · ' + G[1] : ''), R.thema || t.taetigkeit || 'Verbandsausbildung', t)}<div class="pr-g2"><div>
      ${R.inh ? `<section><h2>Schulungsinhalte</h2>${ul(R.inh)}</section>` : ''}
      <section><h2>Schulungsziele</h2>${ZL.filter(z => z.vb || z.z).map(z => `<div class="pr-z${z.vb ? ' vb' : ''}" style="--zc:${z.c}"><b>${z.vb ? sig : ''}${esc(z.n)}</b>${prTx(z.z) || '<p>–</p>'}</div>`).join('')}</section></div><div>
      <section><h2>Übungsbestimmungen</h2>${UK_BU.map(([k, nm, ic]) => (R.bu || {})[k] ? `<div class="pr-bu">${ukSv(ic, 16)}<div><span>${esc(nm)}</span>${prTx(R.bu[k])}</div></div>` : '').join('') || '<p>–</p>'}</section>
      <section><h2>Übungsleitung</h2>${ukOrg(R, false)}</section></div></div></div>`;
  const p2 = `<div class="pr-pg pr-br"><h2 class="pr-h2">Entwicklung</h2>${R.ph.map((P, i) => `<div class="pr-ph"><div class="pr-map" style="height:${mh}mm" data-prmap="${esc(P.ly)}" data-prt="${T}" data-pruk="${esc(t.id)}"></div><div><h3>${esc(P.n || 'Phase ' + (i + 1))}</h3>${prTx(P.abl)}
      ${ZL.map(z => { const L = (P.kp || []).filter(k => k.z === z.id && (k.k || k.m)); return L.length ? `<div class="pr-kg" style="--zc:${z.c}"><b>${esc(z.n)}</b><table>${L.map(k => `<tr><td>${ukSv(UK_KP, 12)} ${esc(k.k || '–')}</td><td>${ukSv(UK_MK, 12)} ${esc(k.m || '–')}</td></tr>`).join('')}</table></div>` : ''; }).join('')}</div></div>`).join('')}</div>`;
  return p1 + p2; }
function prRun(html) { if (!html) return; let P = document.getElementById('prt-doc'); if (P) P.remove(); P = document.createElement('div'); P.id = 'prt-doc'; P.innerHTML = html; document.body.appendChild(P);
  const ps = document.getElementById('page-style'); if (ps) ps.textContent = '@page { size: A4 portrait; margin: 11mm; }';
  if (typeof L !== 'undefined' && window.fkAp) P.querySelectorAll('[data-prmap]').forEach(e => { const oa = ui.ap, ou = ui.uk; if (e.dataset.prap) ui.ap = e.dataset.prap; if (e.dataset.pruk) ui.uk = e.dataset.pruk; try { apMapV(e, e.dataset.prmap, +e.dataset.prt); } catch (x) {} finally { ui.ap = oa; ui.uk = ou; } });
  const done = () => { if (window.__prKeep) return; document.body.classList.remove('prt-on'); P.remove(); if (ps) ps.textContent = '@page { size: A3 landscape; margin: 7mm; }'; };
  let n = 0; const go = () => { document.body.classList.add('prt-on'); window.print(); setTimeout(done, 1500); };
  const tick = () => { const im = [...P.querySelectorAll('img.leaflet-tile')]; if (im.every(i => i.complete) || n++ > 30) go(); else setTimeout(tick, 100); }; setTimeout(tick, 250); }
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-prbef],[data-pruk]'); if (!b) return; ev.preventDefault(); ev.stopPropagation();
  const t = D.termine.find(x => x.id === (b.dataset.prbef || b.dataset.pruk)); if (t) prRun(b.dataset.prbef ? prBefehl(t) : prUebung(t)); }, true);
/* /pr */
function befGrow(r) { (r || document).querySelectorAll('textarea.bef-ta').forEach(e => { e.style.height = 'auto'; e.style.height = e.scrollHeight + 2 + 'px'; }); }
document.addEventListener('input', ev => { const t = ev.target; if (!t.dataset || t.dataset.bef == null || !t.closest('#view')) return; const c = befCtx(); if (!c.t || !c.ed) return; const r = befRec(c), k = t.dataset.bef;
  if (k.startsWith('auf.')) r.auf = Object.assign({}, r.auf, { [k.slice(4)]: t.value }); else r[k] = t.value; stamp(r); touch(); befGrow(t.parentElement); });
document.addEventListener('change', ev => { if (ev.target.id === 'bef-t') { ui.bef = ev.target.value; render(); } });
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('#bef-print,[data-befrf]'); if (!b || !b.closest('#view')) return;
  if (b.id === 'bef-print') { document.body.classList.add('bef-pr'); window.print(); setTimeout(() => document.body.classList.remove('bef-pr'), 500); return; }
  const c = befCtx(); if (!c.t || !c.ed) return; const r = befRec(c), a = befAuto(c), k = b.dataset.befrf;
  if (k === 'or') { r.rot = a.rot; r.blau = a.blau; } else if (k === 'auf') r.auf = a.auf; else r[k] = a[k]; stamp(r); touch(); render(); });
// Besondere Anordnungen: Befehlseinträge + Bemerkungen der Termine des Tages (gefiltert nach Stufe)
function besHTML(list, opt, termFilter) {
  const tm = D.termine.filter(x => x.datum === D.meta.tag && (x.bem || '').trim() && termFilter(x)).sort((a, b) => (a.von || '').localeCompare(b.von || ''));
  if (!list.length && !tm.length) return '<p class="empty">keine Einträge</p>';
  return (list.length ? aufHTML(list, opt) : '') + tm.map(x => `<p><b>${esc(x.von || '')} ${esc(x.element === 'kp' ? 'Kp' : el(x.element).short)}${x.taetigkeit ? ' · ' + esc(x.taetigkeit) : ''}:</b> ${nl(x.bem)}</p>`).join('');
}
const box = (title, inner, style = '', note = '') => `<div class="box" style="${style}"><div class="bh">${esc(title)}${note ? '<small>' + esc(note) + '</small>' : ''}</div><div class="bx">${inner}</div></div>`;

/* ===================== Signaturen (nach Reglement 52.003 Signaturen, Schweizer Armee) ===================== */
const P_COL = { Rot: '#c62828', Blau: '#1565c0', Neutral: '#2e7d32', Unbekannt: '#a07800' };
const P_FILL = { Rot: '#f2687e', Blau: '#86d4f2', Neutral: '#a8dc8c', Unbekannt: '#f2ee6e' };
const P_CODE = { Rot: 'R', Blau: 'B', Neutral: 'N', Unbekannt: 'U' };
const P_LABEL = { Rot: 'Gegner', Blau: 'Freund', Neutral: 'Neutral', Unbekannt: 'Unbekannt' };
// Artzeichen (Ziff 2.1.5) und Formationssignaturen (Ziff 2.2); b = Innenbox des Rahmens
const X = b => `M${b.x0} ${b.y0}L${b.x1} ${b.y1}M${b.x0} ${b.y1}L${b.x1} ${b.y0}`;
const OVAL = (b, f = 1) => `<rect x="${b.x0 * .6}" y="${b.y0 * .5}" width="${(b.x1 - b.x0) * .6}" height="${(b.y1 - b.y0) * .5}" rx="${(b.y1 - b.y0) * .25}" fill="${f ? 'none' : 'none'}"/>`;
const H = b => b.y1 - b.y0;
// Piktogramm «Bewaffnete Gruppe» (Regl 52.003 Ziff 4.3, nicht-staatliche Akteure / irreguläre Kräfte), Entwurfsraum ca. -50..50
const ARMED = (c, k = 1, sw = 5) => `<g transform="scale(${k})" stroke="${c}" stroke-width="${sw / k}" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="M-30 46V6C-42 -6 -46 -26 -40 -40M-30 6C-18 -2 -6 -4 4 2L16 8"/><path d="M-26 -14C-34 -32 -22 -52 -6 -50C10 -48 14 -30 6 -12"/><ellipse cx="-10" cy="-30" rx="8" ry="12"/><path d="M26 -52V46"/><path d="M22 6H30L36 46H22Z" fill="${c}" stroke="none"/></g>`;
const SIG_UNITS = [ // Bausteine, beliebig kombinierbar (Baukastensystem Ziff 2.1)
  ['inf', 'Infanterie (Kreuz)', b => `<path d="${X(b)}"/>`],
  ['geb', 'Gebirgstruppen (Dreieck)', b => `<path d="M0 ${b.y1 * .3}L${H(b) * .18} ${b.y1}H${-H(b) * .18}Z" fill="#000" stroke="none"/>`],
  ['pz', 'Panzer / mechanisiert (Oval)', b => OVAL(b)],
  ['aufkl', 'Aufklärung (Schrägstrich)', b => `<path d="M${b.x0} ${b.y1}L${b.x1} ${b.y0}"/>`],
  ['pzaw', 'Panzerabwehr (Dach)', b => `<path d="M${b.x0} ${b.y1}L0 ${b.y0}L${b.x1} ${b.y1}" fill="none"/>`],
  ['art', 'Artillerie (Punkt)', b => `<circle cx="0" cy="0" r="${H(b) * .1}" fill="#000" stroke="none"/>`],
  ['mw', 'Mörser (Pfeil)', b => `<circle cx="0" cy="${H(b) * .06}" r="${H(b) * .08}" fill="#000" stroke="none"/><path d="M0 ${H(b) * .06}V${b.y0 * .72}M${-H(b) * .09} ${b.y0 * .48}L0 ${b.y0 * .72}L${H(b) * .09} ${b.y0 * .48}" fill="none"/>`],
  ['flieg', 'Fliegertruppen', b => `<path d="M${b.x0 * .4} ${-H(b) * .16}V${H(b) * .16}L0 0ZM${b.x1 * .4} ${-H(b) * .16}V${H(b) * .16}L0 0Z" fill="#000" stroke="none"/>`],
  ['dro', 'Drohnen (UAV)', b => { const h = H(b); return `<path d="M${-h * .44} ${-h * .13}L0 ${h * .01}L${h * .44} ${-h * .13}L${h * .42} ${-h * .03}L0 ${h * .12}L${-h * .42} ${-h * .03}Z" fill="#000" stroke="none"/>`; }],
  ['flab', 'Fliegerabwehrtruppen', b => `<path d="M${b.x0} ${b.y1}Q0 ${b.y0 * .55} ${b.x1} ${b.y1}" fill="none"/>`],
  ['gen', 'Genietruppen', b => { const w = (b.x1 - b.x0) * .2, h = H(b) * .2; return `<path d="M${-w} ${h}V${-h}H${w}V${h}M0 ${-h}V${h * .6}" fill="none"/>`; }],
  ['fu', 'Führungsunterstützung / Übermittlung', b => `<path d="M${b.x0} ${b.y0}L${b.x1 * .08} ${b.y1 * .3}L${b.x0 * .08} ${b.y0 * .3}L${b.x1} ${b.y1}" fill="none"/>`],
  ['rett', 'Rettungstruppen', b => `<path d="${X(b)}M0 ${b.y0}L${b.x0 * .4} 0L0 ${b.y1}L${b.x1 * .4} 0Z" fill="none"/>`],
  ['log', 'Logistiktruppen', b => `<path d="M${b.x0} ${b.y1 * .5}H${b.x1}"/>`],
  ['san', 'Sanitätstruppen', b => `<path d="M0 ${b.y0}V${b.y1}M${b.x0} 0H${b.x1}"/>`],
  ['mp', 'Militärpolizei', b => `<text x="0" y="${H(b) * .16}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="${H(b) * .46}" stroke="none" fill="#000">MP</text>`],
  ['abc', 'ABC Abwehrtruppen', b => { const r = H(b) * .09; return `<path d="M${-H(b) * .32} ${-H(b) * .12}Q0 ${-H(b) * .02} ${H(b) * .2} ${H(b) * .3}M${H(b) * .32} ${-H(b) * .12}Q0 ${-H(b) * .02} ${-H(b) * .2} ${H(b) * .3}" fill="none"/><circle cx="${-H(b) * .32}" cy="${-H(b) * .14}" r="${r}" fill="#000" stroke="none"/><circle cx="${H(b) * .32}" cy="${-H(b) * .14}" r="${r}" fill="#000" stroke="none"/>`; }],
  ['irr', 'Irreguläre Kräfte / bewaffnete Gruppe', b => ARMED('#000', H(b) / 120)],
  ['kpfix', 'Stab / KP ortsfest', b => ''],
  ['kpmob', 'Stab / KP mobil', b => ''],
  ['stabf', 'Stabsformation', b => `<path d="M${b.x0} ${b.y0 + H(b) * .24}H${b.x1}"/>`],
];
// Punkthafte Signaturen (Ziff 3.2, 3.4.2, 5.1, 5.2, 5.4); Zeichnung in Partei-Farbe; n = Eintragsnummer
const PTXT = (c, t, fs = 30) => `<text x="0" y="${fs * .36}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="${fs}" fill="${c}" stroke="none">${t}</text>`;
// Grundformen mit Modifikatoren (Regl 52.003 Ziff 3.2, 5.1, 5.2, 5.4)
const PEN2 = (c, cap) => `<path d="M-26 -40H26V34L0 62L-26 34Z" fill="#fff" stroke="${c}"/><path d="M-26 34H26" stroke="${c}"/>${cap ? `<rect x="-13" y="-58" width="26" height="18" fill="${cap === 'perm' ? c : '#fff'}" stroke="${c}"/>` : ''}`;
const PSIDE = (c, t) => `<text x="34" y="-22" font-family="Arial" font-weight="700" font-size="30" fill="${c}" stroke="#fff" stroke-width="7" paint-order="stroke">${t}</text>`;
const FIX_MODS = [
  ['', 'Fixpunkt (Nr)', (c, n) => PSIDE(c, esc(String(n || '')))],
  ['cp', 'Checkpoint (Nr)', (c, n) => `<g transform="translate(0 -3)">${PTXT(c, esc(String(n || '')), 34)}</g>`],
  ['ap', 'AP Anfangspunkt', c => PSIDE(c, 'AP')], ['ep', 'EP Endpunkt', c => PSIDE(c, 'EP')],
  ['enp', 'ENP Entladepunkt', c => PSIDE(c, 'ENP')], ['anp', 'ANP Aufnahmepunkt', c => PSIDE(c, 'ANP')],
  ['ekp', 'EKP Einkolonnierungspunkt', c => PSIDE(c, 'EKP')], ['akp', 'AKP Auskolonnierungspunkt', c => PSIDE(c, 'AKP')],
  ['log', 'Logistikpunkt', c => ''],
  ['pat', 'Patientensammelpunkt', c => `<path d="M0 -40V34M-26 -3H26" stroke="${c}"/>`],
];
const FIX_CAP = [['', 'ohne'], ['perm', 'Führungspunkt permanent'], ['temp', 'Führungspunkt temporär']];
const TRI = c => `<path d="M0 -55L56 42H-56Z" fill="#fff" stroke="${c}"/>`;
const POST_MODS = [
  ['', 'Posten', c => ''],
  ['beob', 'Beobachtungsposten', c => `<path d="M-56 42L30 -3" stroke="${c}"/>`],
  ['artbeob', 'Art Beobachtungsposten', c => `<path d="M-56 42L30 -3" stroke="${c}"/><circle cx="-8" cy="16" r="10" fill="${c}" stroke="none"/>`],
  ['vlp', 'Verkehrsleitposten', c => `<circle cx="0" cy="-2" r="10" fill="${c}" stroke="none"/><circle cx="0" cy="24" r="10" fill="${c}" stroke="none"/>`],
  ['lw', 'Posten der Luftwaffe', c => `<path d="M-26 6V30L0 18ZM26 6V30L0 18Z" fill="${c}" stroke="none"/>`],
];
const CIRC = c => `<circle cx="0" cy="0" r="46" fill="#fff" stroke="${c}"/>`;
const EINR_MODS = [
  ['', 'Einrichtung', c => ''],
  ['anschl', 'Anschlusspunkt', c => `<path d="M-32 -32L32 32M-32 32L32 -32" stroke="${c}"/>`],
  ['san', 'Sanitätshilfsstelle', c => `<path d="M0 -46V46M-46 0H46" stroke="${c}"/>`],
  ['mw', 'Mörser', c => `<path d="M0 22V-32M-11 -18L0 -32L11 -18" fill="none" stroke="${c}"/><circle cx="0" cy="29" r="7" fill="none" stroke="${c}"/>`],
  ['pzaw', 'Panzerabwehrwaffe', c => `<path d="M0 -32V18M-14 34L0 18L14 34" fill="none" stroke="${c}"/>`],
  ['irr', 'Camp / Basis bewaffnete Gruppe', c => `<rect x="-14" y="-62" width="28" height="16" fill="#fff" stroke="${c}"/>` + ARMED(c, .62, 5)],
  ['werk', 'Werkstatt', c => `<path d="M-26 -10Q-12 -10 -12 0Q-12 10 -26 10M26 -10Q12 -10 12 0Q12 10 26 10M-12 0H12" fill="none" stroke="${c}"/>`],
];
const HIND_MODS = [
  ['', 'Hindernis / absperren', c => PTXT(c, 'XXXX', 40)],
  ['minen', 'Minenfeld', c => `<rect x="-62" y="-22" width="124" height="44" fill="#fff" stroke="${c}"/>${[-36, 0, 36].map(x => `<circle cx="${x}" cy="0" r="12" fill="none" stroke="${c}" stroke-width="4"/>`).join('')}`],
  ['pzminen', 'Panzerminenfeld', c => `<rect x="-62" y="-22" width="124" height="44" fill="#fff" stroke="${c}"/>${[-36, 0, 36].map(x => `<circle cx="${x}" cy="0" r="13" fill="${c}" stroke="${c}"/>`).join('')}`],
  // Regl 52.003 Ziff 3.4.2 (S. 37)
  ['trichter', 'Trichtersprengladung', c => `<circle cx="0" cy="0" r="30" fill="#fff" stroke="${c}"/><path d="M-21 -21L-36 -36M21 -21L36 -36M0 30V48M0 -6V14" stroke="${c}" fill="none"/>`],
  ['richtl', 'Richtladung leicht', c => `<circle cx="-40" cy="0" r="18" fill="#fff" stroke="${c}"/><path d="M-20 0L46 -22Q54 0 46 22Z" fill="#fff" stroke="${c}"/>`],
  ['richts', 'Richtladung schwer', c => `<circle cx="-40" cy="0" r="18" fill="#fff" stroke="${c}"/><path d="M-40 -18A18 18 0 0 0 -40 18Z" fill="${c}" stroke="none"/><path d="M-20 0L46 -22Q54 0 46 22Z" fill="#fff" stroke="${c}"/>`],
];
// Personen (Regl 52.003 Ziff 5.3, S. 50)
const PERS = (c, n) => `<path d="M0 34V-62${Array.from({ length: n }, (_, i) => `M0 ${-62 + i * 14}H22`).join('')}" fill="none" stroke="${c}"/><circle cx="0" cy="46" r="12" fill="#fff" stroke="${c}"/>`;
const PERS_MODS = [['', 'Einzelperson', c => PERS(c, 0)], ['grfhr', 'Gruppenführer', c => PERS(c, 1)], ['zfhr', 'Zugführer', c => PERS(c, 2)], ['kdt', 'Einheitskommandant', c => PERS(c, 3)]];
// Waffen (Ziff 5.4, S. 50-52): Kreis, oben Wirkungsart, unten Ergänzung; Gewicht = Querstriche
const W_TOP = { pfeil: e => `M0 ${e}V-32M-10 -20L0 -32L10 -20`, dpfeil: e => `M0 ${e}V-32M-10 -20L0 -32L10 -20M-10 -10L0 -22L10 -10`, kan: e => `M0 ${e}V-32M10 14V-16`, lw: e => `M-12 ${e}V-16A12 12 0 0 1 12 -16V${e}`, lwi: e => `M-12 ${e}V-16A12 12 0 0 1 12 -16V${e}M0 ${e - 4}V-10`, stab: e => `M0 ${e}V-32` };
const W_BOT = { '': [34, ''], fuss: [20, 'M0 20L-13 34M0 20L13 34'], dom: [22, 'M-15 34A15 15 0 0 1 15 34Z'], pkt: [24, 'M0 30m-6 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0'] };
const WAFFE = (top, bot) => (c, wt) => { const [e, b] = W_BOT[bot]; const bars = { 1: [-2], 2: [-8, 2], 3: [-12, -2, 8] }[wt] || []; return `<circle cx="0" cy="0" r="46" fill="#fff" stroke="${c}"/><path d="${W_TOP[top](e)}${b}${bars.map(y => `M-8 ${y}H8`).join('')}" fill="none" stroke="${c}" stroke-width="4.5"/>`; };
const WAFF_MODS = [
  ['stgw', 'Sturmgewehr, automatische Waffe', WAFFE('pfeil', '')], ['rakw', 'Raketenwerfer', WAFFE('dpfeil', '')], ['kan', 'Kanone', WAFFE('kan', '')], ['lw', 'Lenkwaffe', WAFFE('lw', '')],
  ['pzaw', 'Panzerabwehrwaffe', WAFFE('stab', 'fuss')], ['pzf', 'Panzerabwehrrakete / Panzerfaust', WAFFE('dpfeil', 'fuss')], ['pzawkan', 'Panzerabwehrkanone', WAFFE('kan', 'fuss')], ['pzawlw', 'Panzerabwehrlenkwaffe', WAFFE('lwi', 'fuss')],
  ['flabkan', 'Fliegerabwehrkanone', WAFFE('kan', 'dom')], ['flablw', 'Fliegerabwehrlenkwaffe', WAFFE('lw', 'dom')], ['mw', 'Mörser', WAFFE('pfeil', 'pkt')], ['artrakw', 'Artillerieraketenwerfer', WAFFE('dpfeil', 'pkt')],
  ['haub', 'Haubitze', WAFFE('kan', 'pkt')], ['lwbb', 'Lenkwaffe Boden-Boden', WAFFE('lwi', 'pkt')],
];
const WAFF_WT = [['', 'ohne'], ['1', 'leicht'], ['2', 'mittel'], ['3', 'schwer']];
// Fahrzeuge (Ziff 5.5 gepanzert S. 52-53, 5.6 nicht gepanzert S. 54)
const HULL = { flat: ['M-26 -18H26', 'M-26 18H26'], spz: ['M-26 -12L0 -24L26 -12', 'M-26 12L0 24L26 12'], pzj: ['M-26 -12L0 -24L26 -12', 'M-26 22L0 10L26 22'], flab: ['M-26 -10Q0 -32 26 -10', 'M-26 24Q0 6 26 24'] };
const PZ = (h, inner = c => '') => c => `<circle cx="0" cy="0" r="46" fill="#fff" stroke="${c}"/><path d="M-26 -26V26M26 -26V26${HULL[h][0]}${HULL[h][1]}" fill="none" stroke="${c}" stroke-width="5"/>${inner(c)}`;
const IN = d => c => `<path d="${d}" fill="none" stroke="${c}" stroke-width="4"/>`;
const ITX = t => c => `<text x="0" y="8" text-anchor="middle" font-family="Arial" font-weight="700" font-size="${t.length > 2 ? 19 : 24}" fill="${c}" stroke="none">${t}</text>`;
const FZ_PZ_MODS = [
  ['kpz', 'Kampfpanzer', PZ('flat')], ['spz', 'Schützenpanzer', PZ('spz')], ['mwpz', 'Mörserpanzer', PZ('spz', IN('M0 10V-12M-6 -5L0 -12L6 -5M0 14m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0'))],
  ['pzj', 'Panzerjäger', PZ('pzj')], ['aufkl', 'Aufklärungs- / Spähpanzer', PZ('spz', IN('M-26 20L26 -14'))], ['pzhb', 'Panzerhaubitze', PZ('spz', IN('M0 8V-12M7 4V-10M0 13m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0'))],
  ['flabpz', 'Fliegerabwehrkanonenpanzer', PZ('flab')], ['brpz', 'Brückenlegepanzer', PZ('flat', IN('M-6 -12Q-12 0 -6 12M6 -12Q12 0 6 12'))], ['genpz', 'Geniepanzer', PZ('flat', IN('M-12 12V-6H12V12M0 -6V8M-6 -12H6'))],
  ['minpz', 'Leichter Minenräumpanzer', PZ('flat', IN('M-12 12V-4H12V12M0 -4V8M0 -4V-12M-6 -12H6'))], ['ihpz', 'Instandhaltungspanzer', PZ('flat', ITX('Ih'))], ['bergpz', 'Bergepanzer', PZ('flat', IN('M-16 -8Q-6 0 -16 8M16 -8Q6 0 16 8M-10 0H10'))],
  ['fhrpzr', 'Führungspanzer (Raupe)', PZ('spz', ITX('Fhr'))], ['fhrpzrad', 'Führungspanzer (Rad)', c => PZ('spz', ITX('Fhr'))(c) + `<g fill="#fff" stroke="${c}" stroke-width="3"><circle cx="-14" cy="32" r="4"/><circle cx="14" cy="32" r="4"/></g>`],
  ['msp', 'Mehrzwecksenderpanzer', PZ('spz', IN('M-12 0H12M-4 -7V7M2 -7V7M8 -7V7'))], ['sanpz', 'Sanitätspanzer', PZ('flat', IN('M0 -18V18M-26 0H26'))],
];
const WHEELS = (c, xs, y = 20) => xs.map(x => `<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="${c}" stroke-width="3.5"/>`).join('');
const LKW = (c, xs, bar) => `<circle cx="0" cy="0" r="46" fill="#fff" stroke="${c}"/><path d="M-24 -22Q0 -8 24 -22V14H-24Z${bar ? 'M-24 14H-34V4' : ''}" fill="none" stroke="${c}" stroke-width="4.5"/>` + WHEELS(c, xs);
const FZ_MODS = [
  ['motorrad', 'Motorrad', c => `<circle cx="0" cy="0" r="46" fill="#fff" stroke="${c}"/><path d="M-22 10H22M-22 10L-12 -18" fill="none" stroke="${c}" stroke-width="4.5"/>` + WHEELS(c, [-22, 22], 16)],
  ['lkwb', 'Bedingt geländetauglicher Lastkraftwagen', c => LKW(c, [-18, 18])], ['lkwg', 'Geländetauglicher Lastkraftwagen', c => LKW(c, [-18, 0, 18])],
  ['drohne', 'Drohne (UAV)', c => `<circle cx="0" cy="0" r="46" fill="#fff" stroke="${c}"/><path d="M-30 -10L0 3L30 -10L29 -1L0 13L-29 -1Z" fill="${c}" stroke="none"/>`],
  ['anhl', 'Leichter Anhänger', c => LKW(c, [0], 1)], ['anhs', 'Schwerer Anhänger', c => LKW(c, [-18, 18], 1)],
];
const PT_MODS = { 'p-pers': PERS_MODS, 'p-waffe': WAFF_MODS, 'p-pzfz': FZ_PZ_MODS, 'p-fz': FZ_MODS, 'p-hind': HIND_MODS, 'p-fix': FIX_MODS, 'p-posten': POST_MODS, 'p-einr': EINR_MODS };
const modOf = (fn, pm) => (PT_MODS[fn] || []).find(m => m[0] === (pm || '')) || (PT_MODS[fn] || [])[0];
// als Linie/Fläche zu zeichnen (Linienwerkzeug); Punktsignaturen bleiben nur für bestehende Einträge darstellbar
const SIG_PT_HIDDEN = { 'p-sperre': 1, 'p-stp': 1, 'p-az': 1 };
const SIG_POINTS = [
  ['p-fix', 'Fixpunkt / Führungspunkt', (c, p, n, s) => PEN2(c, s.cap) + modOf('p-fix', s.pm)[2](c, n)],
  ['p-posten', 'Posten', (c, p, n, s) => TRI(c) + modOf('p-posten', s.pm)[2](c)],
  // Regl 52.003 Ziff 4.3: Bewaffnete Gruppe; mit Grösse = mit Verbandsstruktur (Rhombus + Hierarchiezeichen)
  ['p-irr', 'Bewaffnete Gruppe', (c, p, n, s) => (s.size ? `<path d="M0 -72L72 0L0 72L-72 0Z" fill="#fff" stroke="${c}"/>${ARMED(c, .62, 5)}<g stroke="#000" stroke-width="5" fill="none">${echelon(s.size, -84)}</g>` : ARMED(c, 1, 6)) + (s.txt ? `<text x="0" y="${s.size ? 108 : 88}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="34" fill="${c}" stroke="#fff" stroke-width="9" paint-order="stroke">${esc(s.txt)}</text>` : '')],
  ['p-pers', 'Person', (c, p, n, s) => modOf('p-pers', s.pm)[2](c)],
  ['p-waffe', 'Waffe', (c, p, n, s) => modOf('p-waffe', s.pm)[2](c, s.wt)],
  ['p-pzfz', 'Gepanzertes Fahrzeug', (c, p, n, s) => modOf('p-pzfz', s.pm)[2](c)],
  ['p-fz', 'Fahrzeug', (c, p, n, s) => modOf('p-fz', s.pm)[2](c)],
  ['p-einr', 'Einrichtung / Waffe', (c, p, n, s) => CIRC(c) + modOf('p-einr', s.pm)[2](c)],
  ['p-hind', 'Hindernis', (c, p, n, s) => modOf('p-hind', s.pm)[2](c)],
  ['p-sperre', 'Sperre / Flankenschutz / Brückenkopf', c => `<path d="M63.6 1.6A90 90 0 0 1 -63.6 1.6M63.6 1.6L50.9 -11.1M50.0 12.8L40.0 -2.1M34.4 21.1L27.6 4.5M17.6 26.3L14.0 8.6M0.0 28.0L0.0 10.0M-17.6 26.3L-14.0 8.6M-34.4 21.1L-27.6 4.5M-50.0 12.8L-40.0 -2.1M-63.6 1.6L-50.9 -11.1" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`],
  ['p-stp', 'Stützpunkt, halten', c => `<ellipse cx="0" cy="0" rx="46" ry="34" fill="#fff" stroke="${c}"/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, x1 = 46 * Math.cos(a), y1 = 34 * Math.sin(a); return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${(x1 * 1.35).toFixed(1)} ${(y1 * 1.35).toFixed(1)}" stroke="${c}"/>`; }).join('')}`],
  ['p-az', 'Angriffsziel (AZ)', c => `<path d="M-50 -10Q-48 -42 -5 -40Q45 -44 52 -8Q58 30 10 38Q-45 44 -50 -10Z" fill="#fff" stroke="${c}"/>${PTXT(c, 'AZ', 30)}`],
  ['p-text', 'Textfeld', (c, p, n, s) => s.txt ? `<text x="0" y="16" text-anchor="middle" font-family="Arial" font-weight="700" font-size="46" fill="#000" stroke="#fff" stroke-width="10" paint-order="stroke">${esc(s.txt)}</text>` : `<text x="0" y="22" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="64" fill="#000" stroke="none">T</text>`],
  ['p-ied', 'Improvisierte Sprengladung (IED)', c => `<rect x="-48" y="-32" width="96" height="64" fill="#fff" stroke="${c}"/>${PTXT(c, 'IED', 32)}`],
];
// Militärische Hierarchiezeichen (Ziff 2.1.4)
const SIG_SIZES = [['', 'keine'], ['trp', 'Trupp ●'], ['gr', 'Gruppe ●●'], ['zug', 'Zug ●●●'], ['kp', 'Kompanie I'], ['bat', 'Bataillon II'], ['br', 'Brigade X'], ['div', 'Division XX'], ['korps', 'Korps XXX']];
const SIG_ST = [['', 'aktiv (ausgezogen)'], ['gepl', 'geplant (gestrichelt)'], ['besch', 'beschädigt (Schrägstrich)'], ['zerst', 'zerstört (Kreuz)']];
const SIG_UNIT_MAP = Object.fromEntries(SIG_UNITS.map(u => [u[0], u])), SIG_POINT_MAP = Object.fromEntries(SIG_POINTS.map(u => [u[0], u]));
const defSig = () => ({ fn: 'unit', mods: [], size: '', st: '', pm: '', cap: '' });
const OLD_UNIT = { none: [], inf: ['inf'], geb: ['inf', 'geb'], mech: ['inf', 'pz'], pz: ['pz'], aufkl: ['aufkl'], pzaufkl: ['pz', 'aufkl'], pzaw: ['pzaw'], art: ['art'], mw: ['pz', 'mw'], flieg: ['flieg'], flab: ['flab'], gen: ['gen'], fu: ['fu'], uem: ['fu'], rett: ['rett'], log: ['log'], san: ['san'], mp: ['mp'], abc: ['abc'], stabf: ['stabf'], fhr: ['stabf'], zivil: [], 'p-stab': ['kpfix'], 'p-stabmob': ['kpmob'] };
const COMBO_NAMES = { 'inf+pz': 'Mech Inf', 'aufkl+pz': 'Pz Aufkl', 'geb+inf': 'Geb Inf', 'mw+pz': 'Mö (mech)' };
const SIG_ABBR = { inf: 'Inf', geb: 'Geb', pz: 'Pz / mech', aufkl: 'Aufkl', pzaw: 'Pz Abw', art: 'Art', mw: 'Mö', flieg: 'Fl', flab: 'Flab', dro: 'Drohne', gen: 'G', fu: 'Fhr Ustü', rett: 'Rttg', log: 'Log', san: 'San', mp: 'MP', abc: 'ABC Abw', stabf: 'Stabsformation', kpfix: 'KP ortsfest', kpmob: 'KP mobil', irr: 'Irr Kräfte' };
const normSig = sg => {
  const s = Object.assign(defSig(), sg || {}); if (s.verm && !s.st) s.st = 'gepl'; delete s.verm; delete s.mot;
  const OLD = { 'p-kp': 'p-stab', 'p-tp': 'p-anschl', 'p-ziel': 'p-az', 'p-stellung': 'p-stp', 'p-vorfall': 'p-expl' };
  if (OLD[s.fn]) s.fn = OLD[s.fn];
  const OLDPT = { 'p-minen': ['p-hind', 'minen'], 'p-pzminen': ['p-hind', 'pzminen'], 'p-fpkt': ['p-fix', '', 'perm'], 'p-fpktt': ['p-fix', '', 'temp'], 'p-cp': ['p-fix', 'cp'], 'p-ap': ['p-fix', 'ap'], 'p-ep': ['p-fix', 'ep'], 'p-logpkt': ['p-fix', 'log'], 'p-patpkt': ['p-fix', 'pat'], 'p-beob': ['p-posten', 'beob'], 'p-vlp': ['p-posten', 'vlp'], 'p-anschl': ['p-einr', 'anschl'], 'p-san': ['p-einr', 'san'], 'p-mw': ['p-einr', 'mw'], 'p-pzawwaffe': ['p-einr', 'pzaw'] };
  if (OLDPT[s.fn]) { const [f, pm, cap] = OLDPT[s.fn]; s.fn = f; s.pm = pm; s.cap = cap || ''; }
  if (!PT_MODS[s.fn]) s.pm = ''; else if (!PT_MODS[s.fn].some(m => m[0] === (s.pm || ''))) s.pm = PT_MODS[s.fn][0][0]; if (s.fn !== 'p-fix') s.cap = '';
  if (OLD_UNIT[s.fn]) { s.mods = OLD_UNIT[s.fn].slice(); s.fn = 'unit'; }
  if (!SIG_POINT_MAP[s.fn]) s.fn = 'unit';
  if (s.fn === 'unit' && Array.isArray(s.mods) && s.mods.includes('irr')) { s.fn = 'p-irr'; s.mods = []; } // Irr Kräfte -> Bewaffnete Gruppe
  if (s.fn !== 'unit' && s.fn !== 'p-irr') s.size = '';
  s.wt = s.fn === 'p-waffe' ? (s.wt || '') : '';
  s.mods = (Array.isArray(s.mods) ? s.mods : []).filter(m => SIG_UNIT_MAP[m]);
  if (s.fn !== 'p-text' && s.fn !== 'p-irr') s.txt = ''; else s.txt = s.txt || '';
  if (s.fn !== 'unit') { s.bez = ''; s.vgs = ''; } else { s.bez = s.bez || ''; s.vgs = s.vgs || ''; }
  return s;
};
const unitName = mods => { if (!mods.length) return 'Fo allgemein'; const k = mods.slice().sort().join('+'); return COMBO_NAMES[k] || mods.map(m => SIG_ABBR[m] || m).join(' + '); };
function sigName(sg) { const s0 = normSig(sg); const base = sigName0(sg); return s0.fn === 'p-text' ? (s0.txt ? 'Text «' + s0.txt + '»' : 'Textfeld') : s0.fn === 'p-irr' ? base + (s0.txt ? ' «' + s0.txt + '»' : '') : s0.fn === 'p-waffe' && s0.wt ? base + ', ' + WAFF_WT.find(w => w[0] === s0.wt)[1] : (s0.bez || s0.vgs) ? base + ' (' + [s0.bez, s0.vgs].filter(Boolean).join(' / ') + ')' : base; }
function sigName0(sg) { const s = normSig(sg); const pt = SIG_POINT_MAP[s.fn]; const sz = SIG_SIZES.find(x => x[0] === s.size); const st = SIG_ST.find(x => x[0] === s.st); return (pt ? (PT_MODS[s.fn] ? (s.cap ? FIX_CAP.find(c => c[0] === s.cap)[1] + ', ' : '') + modOf(s.fn, s.pm)[1] : pt[1]) : unitName(s.mods)) + (sz && sz[0] && (!pt || s.fn === 'p-irr') ? ', ' + sz[1].replace(/ [●IX]+$/, '') : '') + (st && st[0] ? ', ' + st[1].replace(/ \(.*\)/, '') : ''); }
function echelon(size, y) {
  const dot = x => `<circle cx="${x}" cy="${y - 9}" r="8" fill="#000" stroke="none"/>`, bar = x => `<path d="M${x} ${y - 24}V${y}"/>`;
  switch (size) {
    case 'trp': return dot(0);
    case 'gr': return dot(-11) + dot(11);
    case 'zug': return dot(-22) + dot(0) + dot(22);
    case 'kp': return bar(0);
    case 'bat': return bar(-7) + bar(7);
    case 'rgt': return bar(-14) + bar(0) + bar(14);
    case 'br': case 'div': case 'korps': { const n = { br: 1, div: 2, korps: 3 }[size]; let s = ''; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 28; s += `<path d="M${x - 12} ${y - 24}L${x + 12} ${y}M${x - 12} ${y}L${x + 12} ${y - 24}"/>`; } return s; }
    default: return '';
  }
}
// Zustand (Ziff 1.3): beschädigt = Schrägstrich, zerstört = Kreuz über die Signatur
const stOverlay = (st, r) => st === 'besch' ? `<path d="M${-r} ${r}L${r} ${-r}" stroke="#000" stroke-width="6"/>` : st === 'zerst' ? `<path d="M${-r} ${r}L${r} ${-r}M${-r} ${-r}L${r} ${r}" stroke="#000" stroke-width="6"/>` : '';
// liefert Symbol im Entwurfsraum (ca. -80..80); Rückgabe {body, right}
function sigBody(sg, partei, nr) {
  const s = normSig(sg);
  const col = P_COL[partei] || '#000';
  const dash = s.st === 'gepl' ? ' stroke-dasharray="14 9"' : '';
  if (SIG_POINT_MAP[s.fn]) return { body: `<g stroke-width="6" stroke-linejoin="round"${dash}>${SIG_POINT_MAP[s.fn][2](col, partei, nr, s)}</g>${stOverlay(s.st, 60)}`, right: 62 };
  const fill = P_FILL[partei] || '#fff';
  let frame, b, top, right;
  if (partei === 'Rot') { frame = `<path d="M0 -72L72 0L0 72L-72 0Z" fill="${fill}"${dash}/>`; b = { x0: -36, x1: 36, y0: -36, y1: 36 }; top = -72; right = 72; }
  else if (partei === 'Neutral') { frame = `<rect x="-58" y="-58" width="116" height="116" fill="${fill}"${dash}/>`; b = { x0: -58, x1: 58, y0: -58, y1: 58 }; top = -58; right = 58; }
  else if (partei === 'Unbekannt') { frame = `<path d="M-32 -46A26 26 0 0 1 32 -46A26 26 0 0 1 46 32A26 26 0 0 1 -32 46A26 26 0 0 1 -46 -32A26 26 0 0 1 -32 -46Z" fill="${fill}"${dash}/>`; b = { x0: -36, x1: 36, y0: -36, y1: 36 }; top = -68; right = 66; }
  else { frame = `<rect x="-75" y="-50" width="150" height="100" fill="${fill}"${dash}/>`; b = { x0: -75, x1: 75, y0: -50, y1: 50 }; top = -50; right = 75; }
  const icon = s.mods.map(m => SIG_UNIT_MAP[m][2](b)).join('');
  // Stab / KP (Ziff 2.1.3, 1.4): Stabsstrich ab linker unterer Ecke, ortsfest = Punkt, mobil = x
  const ax = { Rot: [-72, 0], Neutral: [-58, 58], Unbekannt: [-46, 32] }[partei] || [-75, 50];
  const sy = ax[1] + 55;
  const staff = s.mods.includes('kpfix') ? `<path d="M${ax[0]} ${ax[1]}V${sy}"/><circle cx="${ax[0]}" cy="${sy + 3}" r="8" fill="#000" stroke="none"/>` : s.mods.includes('kpmob') ? `<path d="M${ax[0]} ${ax[1]}V${sy}M${ax[0] - 9} ${sy - 9}L${ax[0] + 9} ${sy + 9}M${ax[0] - 9} ${sy + 9}L${ax[0] + 9} ${sy - 9}"/>` : '';
  // Bezeichnung (Ziff 2.1): Formationsnummer links, vorgesetzte Stufe rechts der Grundform
  const tx = (x, anc, v, y = 56, fs = 42) => `<text x="${x}" y="${y}" text-anchor="${anc}" font-family="Arial" font-weight="700" font-size="${fs}" fill="#000" stroke="#fff" stroke-width="9" paint-order="stroke">${esc(v)}</text>`;
  const LAB = [['dtg', 'L', -42], ['ort', 'L', -8], ['typ', 'L', 26], ['bez', 'L', 60], ['vv', 'R', -42], ['bem', 'R', -8], ['spr', 'R', 26], ['vgs', 'R', 60]];
  const desig = LAB.map(([k, sd, y]) => s[k] ? tx(sd === 'L' ? -right - 8 : right + 8, sd === 'L' ? 'end' : 'start', s[k], y, k === 'bez' || k === 'vgs' ? 40 : 32) : '').join('');
  const rightX = right + Math.max(0, ...LAB.filter(x => x[1] === 'R' && s[x[0]]).map(x => 14 + String(s[x[0]]).length * (x[0] === 'vgs' ? 24 : 19)));
  return { body: `${desig}<g stroke="#000" stroke-width="5" fill="none" stroke-linejoin="round">${frame}${icon}${staff}${echelon(s.size, top - (partei === 'Rot' || partei === 'Unbekannt' ? 12 : 6))}</g>${stOverlay(s.st, Math.min(right, 70))}`, right: rightX };
}
// fertige Signatur an Position x,y mit Grösse k (Pixel pro 100 Entwurfseinheiten), Beschriftung rechts
function sigAt(l, x, y, k, label = true) {
  const { body, right } = sigBody(l.sig, l.partei, l.nr);
  if ((l.sig || {}).fn === 'p-text') label = false;
  const code = lageCode(l), col = P_COL[l.partei] || '#000';
  const lbl = label ? `<text x="${right + 10}" y="14" font-family="Arial" font-weight="700" font-size="44" fill="${col}" stroke="#fff" stroke-width="10" paint-order="stroke">${esc(code)}</text>` : '';
  return `<g transform="translate(${x} ${y}) scale(${k / 100})">${body}${lbl}</g>`;
}
function sigIcon(sg, partei, px = 40, extra = '', nr) {
  return `<svg width="${px}" height="${px}" viewBox="-95 -100 190 190" ${extra} style="vertical-align:middle;overflow:visible">${sigBody(sg, partei, nr).body}</svg>`;
}

/* ===================== Lage / Karte ===================== */
const colLetter = i => (i >= 26 ? colLetter(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + i % 26);
function parseFeld(f, F) { const NC = F ? F.cols : 702, NR = F ? F.rows : 99; const m = /^\s*([A-Za-z]{1,2})\s*(\d{1,2})\s*$/.exec(f || ''); if (!m) return null; const L = m[1].toUpperCase(), c = L.length > 1 ? (L.charCodeAt(0) - 64) * 26 + L.charCodeAt(1) - 65 : L.charCodeAt(0) - 65, r = +m[2] - 1; if (c < 0 || c >= NC || r < 0 || r >= NR) return null; return { c, r }; }
const lageCode = l => (P_CODE[l.partei] || '?') + (l.nr || '?');
function lageFor(level, ctx) {
  const act = D.lage.filter(l => l.aktiv !== false);
  if (level === 'kp') return act;
  const z = ctx.z; const ok = new Set(['kp', z.id, ...z.gruppen.map(g => g.id)]);
  if (level === 'zug') return act.filter(l => ok.has(l.betrifft || 'kp'));
  const ok2 = new Set(['kp', z.id, ctx.g.id]);
  return act.filter(l => ok2.has(l.betrifft || 'kp'));
}
/* Abschnittsgrenzen (Regl 52.003 Ziff 3.1): Linie mit Hierarchiezeichen in der Mitte, Bezeichnungen der Verbände beidseitig */
const GRENZ_EBENEN = [['gr', 'Gruppe ●●'], ['zug', 'Zug ●●●'], ['kp', 'Kompanie I'], ['bat', 'Bataillon II'], ['br', 'Brigade X']];
function grenzeSVG(l, W, H, cell, sw, hl, draft) {
  const P = (l.pts || []).map(([x, y]) => [x * W, y * H]); if (!P.length) return '';
  const lw = sw * 3.2;
  let s = `<g ${l.id ? `data-linie="${esc(l.id)}"` : ''} fill="none" stroke-linejoin="round" stroke-linecap="round">`;
  const d = 'M' + P.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
  if (hl) s += `<path d="${d}" stroke="#f0a400" stroke-width="${lw * 4}" stroke-opacity=".6"/>`;
  s += `<path d="${d}" stroke="#fff" stroke-width="${lw * 2.2}" stroke-opacity=".8"/><path d="${d}" stroke="#000" stroke-width="${lw}"${draft ? ` stroke-dasharray="${lw * 3} ${lw * 2}"` : ''}/>`;
  if (draft) { if (P.length >= 2) s += `<circle cx="${P[0][0]}" cy="${P[0][1]}" r="${lw * 4}" fill="#f0a400" fill-opacity=".25" stroke="#f0a400" stroke-width="${sw * 1.5}" stroke-dasharray="${sw * 3} ${sw * 2}"/>`; P.forEach(p => { s += `<circle cx="${p[0]}" cy="${p[1]}" r="${lw * 1.6}" fill="#f0a400" stroke="#000" stroke-width="${sw}"/>`; }); }
  if (P.length >= 2) {
    // Mittelpunkt entlang der Linie
    const segs = []; let tot = 0; for (let i = 1; i < P.length; i++) { const L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); segs.push(L); tot += L; }
    let rest = tot / 2, i = 0; while (i < segs.length - 1 && rest > segs[i]) { rest -= segs[i]; i++; }
    const a = P[i], b = P[i + 1], f = segs[i] ? rest / segs[i] : 0;
    const mx = a[0] + (b[0] - a[0]) * f, my = a[1] + (b[1] - a[1]) * f;
    let ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; const flip = ang > 90 || ang < -90; if (flip) ang += 180;
    const k = cell * 1.25 / 100;
    const gap = { gr: 34, zug: 56, kp: 16, bat: 28, br: 30 }[l.ebene] || 30;
    s += `<g transform="translate(${mx} ${my}) rotate(${ang}) scale(${k})"><rect x="${-gap - 8}" y="-30" width="${(gap + 8) * 2}" height="60" fill="#fff" stroke="none"/>`;
    s += `<g stroke="#000" stroke-width="7" fill="none">${echelon(l.ebene, ['gr', 'zug'].includes(l.ebene) ? 9 : 12)}</g>`;
    const fs = 36, off = 44;
    const lft = flip ? l.rechts : l.links, rgt = flip ? l.links : l.rechts;
    if (lft) s += `<text x="0" y="${-off + 4}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="${fs}" fill="#000" stroke="#fff" stroke-width="9" paint-order="stroke">${esc(lft)}</text>`;
    if (rgt) s += `<text x="0" y="${off + fs * .72}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="${fs}" fill="#000" stroke="#fff" stroke-width="9" paint-order="stroke">${esc(rgt)}</text>`;
    s += `</g>`;
  }
  return s + (l.id ? `<title>Abschnittsgrenze ${esc((GRENZ_EBENEN.find(e => e[0] === l.ebene) || ['', ''])[1])} ${esc(l.links || '')} | ${esc(l.rechts || '')}</title>` : '') + '</g>';
}
/* Linienhafte taktische Signaturen (Regl 52.003 Ziff 3.3): Phasenlinie PhL, Ablauflinie AL, Feuerkoordinationslinie FKL; Kürzel + Name an beiden Enden unter der Linie */
const LINIEN_TYP = [['grenze', 'Abschnittsgrenze'], ['phase', 'Phasenlinie (PhL)'], ['al', 'Ablauflinie (AL)'], ['fkl', 'Feuerkoordinationslinie (FKL)'], ['az', 'Angriffsziel (AZ)'], ['zz', 'Zwischenziel (ZZ)'], ['stp', 'Stützpunkt (Stp)'], ['sichern', 'Sichern (Raum)'], ['bewachen', 'Bewachen'], ['feuerg', 'Feuerraum geplant'], ['feuers', 'Feuerraum geschossen'], ['sperre', 'Sperre'], ['bek', 'Bekämpfen'], ['fu', 'Feuerunterstützung'], ['flot', 'Vordere Linie eigene Truppen (FLOT)'], ['flet', 'Vordere Linie gegnerische Truppen (FLET)'], ['pfeil', 'Angriffspfeil']];
const LIN_ABBR = { phase: 'PhL', al: 'AL', fkl: 'FKL', az: 'AZ', zz: 'ZZ', stp: '', sperre: '', bek: '', fu: '', flot: '', flet: '', sichern: '', bewachen: '', feuerg: '', feuers: '', pfeil: '' };
// Regl 52.003 Ziff 3.3: FLOT = Bogenkette, FLET = doppelte Bogenkette (Bögen links der Zeichnungsrichtung, also Richtung Gegner zeichnen)
const LIN_SCALLOP = { flot: { col: '#0b5cad', dbl: false }, flet: { col: '#d01c1c', dbl: true } }; // Stp/Sperre/Bek/FU: nur Zeichen, Text nur wenn ein Name erfasst ist
const FREE_COL = [['#1565c0', 'blau'], ['#c62828', 'rot'], ['#2e7d32', 'grün'], ['#ef6c00', 'orange'], ['#6a1b9a', 'violett'], ['#000', 'schwarz']];
const FREE_TYP = { fpoly: 'Fläche', flin: 'Linie', fpf: 'Pfeil' };
const LIN_AREA = { fpoly: 1, az: 1, zz: 1, stp: 1, sichern: 1, bewachen: 1, feuerg: 1, feuers: 1 };
const LIN_TICKS = { stp: 1, sperre: 1, bewachen: 'kurz', sichern: 'zacken' }; // Regl S. 35: Bewachen = kurze Striche, Sichern = Zacken nach aussen // Striche: Stützpunkt nach aussen, Sperre links der Zeichnungsrichtung // Flächen (Regl 52.003 Ziff 3.3): immer geschlossen, Beschriftung innen
function freeSVG(l, P, sw, hl, draft) { const c = l.col || '#1565c0', lw = Math.max(1.5, sw * 2.2), poly = l.typ === 'fpoly' && P.length >= 3, d = 'M' + P.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + (poly ? 'Z' : '');
  let s = `<g ${l.id ? `data-linie="${esc(l.id)}"` : ''} stroke-linejoin="round" stroke-linecap="round">`;
  if (hl) s += `<path d="${d}" fill="none" stroke="#f0a400" stroke-width="${lw * 4}" stroke-opacity=".6"/>`;
  s += `<path d="${d}" fill="${poly ? c : 'none'}" fill-opacity="${poly ? .14 : 0}" stroke="${c}" stroke-width="${lw}"${draft ? ' stroke-dasharray="6 4"' : ''}/>`;
  if (l.typ === 'fpf' && P.length >= 2) { const [x2, y2] = P[P.length - 1], [x1, y1] = P[P.length - 2], a = Math.atan2(y2 - y1, x2 - x1), h = lw * 5.5, w = lw * 3.2;
    const bx = x2 - Math.cos(a) * h, by = y2 - Math.sin(a) * h, nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
    s += `<path d="M${x2.toFixed(1)} ${y2.toFixed(1)}L${(bx + nx).toFixed(1)} ${(by + ny).toFixed(1)}L${(bx - nx).toFixed(1)} ${(by - ny).toFixed(1)}Z" fill="${c}" stroke="${c}" stroke-width="${lw * .6}"/>`; }
  if (l.name && P.length) { let x, y; if (poly) { x = P.reduce((a, p) => a + p[0], 0) / P.length; y = P.reduce((a, p) => a + p[1], 0) / P.length; } else { const m = P[Math.floor((P.length - 1) / 2)], n = P[Math.min(P.length - 1, Math.floor((P.length - 1) / 2) + 1)]; x = (m[0] + n[0]) / 2; y = (m[1] + n[1]) / 2 - lw * 3; }
    s += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="${Math.max(11, sw * 11).toFixed(1)}" font-weight="700" fill="${c}" stroke="#fff" stroke-width="3" paint-order="stroke" style="font-family:-apple-system,system-ui,sans-serif">${esc(l.name)}</text>`; }
  return s + '</g>'; }
function linieSVG(l, W, H, cell, sw, hl, draft) {
  if (!l.typ || l.typ === 'grenze') return grenzeSVG(l, W, H, cell, sw, hl, draft);
  const P = (l.pts || []).map(([x, y]) => [x * W, y * H]); if (!P.length) return '';
  if (l.typ === 'pfeil') return pfeilSVG(l, P, cell, sw, hl, draft);
  if (FREE_TYP[l.typ]) return freeSVG(l, P, sw, hl, draft);
  const area = LIN_AREA[l.typ] && P.length >= 3;
  const lw = sw * 3.2, d = 'M' + P.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + (area ? 'Z' : '');
  let s = `<g ${l.id ? `data-linie="${esc(l.id)}"` : ''} fill="none" stroke-linejoin="round" stroke-linecap="round">`;
  if (hl) s += `<path d="${d}" stroke="#f0a400" stroke-width="${lw * 4}" stroke-opacity=".6"/>`;
  const SC = LIN_SCALLOP[l.typ];
  if (SC && P.length >= 2 && !draft) {
    const step = lw * 8, Q = [P[0]]; let carry = 0;
    for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], dx = P[i][0] - x0, dy = P[i][1] - y0, L = Math.hypot(dx, dy); if (!L) continue; let u = step - carry; for (; u <= L; u += step) Q.push([x0 + dx * u / L, y0 + dy * u / L]); carry = L - (u - step); }
    if (Math.hypot(Q[Q.length - 1][0] - P[P.length - 1][0], Q[Q.length - 1][1] - P[P.length - 1][1]) > step * .3) Q.push(P[P.length - 1]);
    let a1 = 'M' + Q[0][0].toFixed(1) + ' ' + Q[0][1].toFixed(1), a2 = '';
    for (let i = 1; i < Q.length; i++) { const [x0, y0] = Q[i - 1], [x1, y1] = Q[i], r = Math.hypot(x1 - x0, y1 - y0) / 2; if (!r) continue; a1 += `A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
      if (SC.dbl) { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, ux = (x1 - x0) / (2 * r), uy = (y1 - y0) / (2 * r), r2 = r * .5; a2 += `M${(cx - ux * r2).toFixed(1)} ${(cy - uy * r2).toFixed(1)}A${r2.toFixed(1)} ${r2.toFixed(1)} 0 0 1 ${(cx + ux * r2).toFixed(1)} ${(cy + uy * r2).toFixed(1)}`; } }
    s += `<path d="${a1}${a2}" stroke="#fff" stroke-width="${lw * 2}" stroke-opacity=".8"/><path d="${a1}${a2}" stroke="${SC.col}" stroke-width="${lw * .8}"/>`;
  } else s += `<path d="${d}" stroke="#fff" stroke-width="${lw * 2.2}" stroke-opacity=".8"/><path d="${d}" stroke="#000" stroke-width="${lw}"${draft ? ` stroke-dasharray="${lw * 3} ${lw * 2}"` : l.typ === 'feuerg' ? ` stroke-dasharray="${lw * 2.6} ${lw * 1.8}"` : ''}/>`;
  if ((l.typ === 'feuerg' || l.typ === 'feuers') && area && !draft) { // Regl 52.003 S. 34: Bogenfeuer = Raum mit Kreuzkreisen
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), r = lw * 1.9, st = r * 3.4, k = r * .62;
    const inP = (x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
    const dSeg = (x, y) => { let m = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, ay] = P[j], [bx, by] = P[i], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, q = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L2)); m = Math.min(m, Math.hypot(x - ax - q * dx, y - ay - q * dy)); } return m; };
    let cc = ''; for (let y = y0 + st / 2, row = 0; y < y1; y += st * .87, row++) for (let x = x0 + st / 2 + (row % 2 ? st / 2 : 0); x < x1; x += st) if (inP(x, y) && dSeg(x, y) > r * 1.6) cc += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}"/><path d="M${(x - k).toFixed(1)} ${(y - k).toFixed(1)}l${(2 * k).toFixed(1)} ${(2 * k).toFixed(1)}M${(x + k).toFixed(1)} ${(y - k).toFixed(1)}l${(-2 * k).toFixed(1)} ${(2 * k).toFixed(1)}"/>`;
    s += `<g stroke="#000" stroke-width="${lw * .55}" fill="#fff" fill-opacity=".6">${cc}</g>`; }
  if (draft) { if (P.length >= 2) s += `<circle cx="${P[0][0]}" cy="${P[0][1]}" r="${lw * 4}" fill="#f0a400" fill-opacity=".25" stroke="#f0a400" stroke-width="${sw * 1.5}" stroke-dasharray="${sw * 3} ${sw * 2}"/>`; P.forEach(p => { s += `<circle cx="${p[0]}" cy="${p[1]}" r="${lw * 1.6}" fill="#f0a400" stroke="#000" stroke-width="${sw}"/>`; }); }
  if (LIN_TICKS[l.typ] && P.length >= 2) {
    const R2 = area && Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) > 1e-6 ? [...P, P[0]] : P;
    let A = 0; for (let i = 1; i < R2.length; i++) A += R2[i - 1][0] * R2[i][1] - R2[i][0] * R2[i - 1][1];
    const TK = LIN_TICKS[l.typ], sg = area ? (A >= 0 ? 1 : -1) : 1, step = TK === 'kurz' ? lw * 3.6 : TK === 'zacken' ? lw * 4.4 : lw * 5, len = TK === 'kurz' ? lw * 2.2 : TK === 'zacken' ? lw * 2.4 : lw * 3.2; let tk = '', carry = step / 2;
    for (let i = 1; i < R2.length; i++) {
      const [x0, y0] = R2[i - 1], dx = R2[i][0] - x0, dy = R2[i][1] - y0, L = Math.hypot(dx, dy); if (!L) continue;
      const nx = sg * dy / L, ny = -sg * dx / L; let u = carry;
      for (; u < L; u += step) { const x = x0 + dx * u / L, y = y0 + dy * u / L;
        if (TK === 'zacken') { const bx = dx / L * len * .75, by = dy / L * len * .75; tk += `M${(x - bx).toFixed(1)} ${(y - by).toFixed(1)}L${(x + nx * len).toFixed(1)} ${(y + ny * len).toFixed(1)}L${(x + bx).toFixed(1)} ${(y + by).toFixed(1)}`; }
        else tk += `M${x.toFixed(1)} ${y.toFixed(1)}l${(nx * len).toFixed(1)} ${(ny * len).toFixed(1)}`; }
      carry = u - L;
    }
    s += `<path d="${tk}" stroke="#fff" stroke-width="${lw * 2}" stroke-opacity=".8"/><path d="${tk}" stroke="#000" stroke-width="${lw * .8}"/>`;
  }
  if ((l.typ === 'bek' || l.typ === 'fu') && P.length >= 2) {
    const A0 = P[0], A1 = P[1], Z = P[P.length - 1], k = cell * 1.25 / 100, txt = (LIN_ABBR[l.typ] ? LIN_ABBR[l.typ] + ' ' : '') + (l.name || '');
    const stk = (dd, w) => `<path d="${dd}" stroke="#fff" stroke-width="${w * 2.2}" stroke-opacity=".8"/><path d="${dd}" stroke="#000" stroke-width="${w}"/>`;
    if (l.typ === 'bek') { // Regl 52.003 S. 32: Klammer beim eigenen Standort, Linie zum Ziel, Punkt am Ziel
      const dx = A1[0] - A0[0], dy = A1[1] - A0[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, h = lw * 5, b = lw * 2.5;
      s += stk(`M${A0[0] - ux * b + nx * h * 1.5} ${A0[1] - uy * b + ny * h * 1.5}L${A0[0] + nx * h} ${A0[1] + ny * h}L${A0[0] - nx * h} ${A0[1] - ny * h}L${A0[0] - ux * b - nx * h * 1.5} ${A0[1] - uy * b - ny * h * 1.5}`, lw);
      s += `<circle cx="${Z[0]}" cy="${Z[1]}" r="${lw * 2.4}" fill="#000" stroke="#fff" stroke-width="${sw * 1.5}"/>`;
    } else { // Feuerunterstützung (nach NATO APP-6 «support by fire»): Basislinie = Stellung, zwei Pfeile Richtung Ziel (links der Zeichnungsrichtung)
      const dx = Z[0] - A0[0], dy = Z[1] - A0[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = uy, ny = -ux, al = Math.max(L * .55, lw * 10), sp = L * .12, ah = lw * 2.6;
      let dd = '';
      [[A0, -1], [Z, 1]].forEach(([q, sgn]) => { const ex = q[0] + nx * al + ux * sp * sgn * -1, ey = q[1] + ny * al + uy * sp * sgn * -1; const vx = ex - q[0], vy = ey - q[1], vl = Math.hypot(vx, vy), wx = vx / vl, wy = vy / vl;
        dd += `M${q[0]} ${q[1]}L${ex} ${ey}M${ex - wx * ah * 1.6 - wy * ah} ${ey - wy * ah * 1.6 + wx * ah}L${ex} ${ey}L${ex - wx * ah * 1.6 + wy * ah} ${ey - wy * ah * 1.6 - wx * ah}`; });
      s += stk(dd, lw);
    }
    if (txt.trim()) { const m = [(A0[0] + Z[0]) / 2, (A0[1] + Z[1]) / 2]; s += `<g transform="translate(${m[0]} ${m[1]}) scale(${k})"><text x="0" y="${l.typ === 'fu' ? 46 : -16}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="34" fill="#000" stroke="#fff" stroke-width="9" paint-order="stroke">${esc(txt.trim())}</text></g>`; }
  } else if (area && !draft) {
    const Q = Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < 1e-6 ? P.slice(0, -1) : P;
    const cx = Q.reduce((a, p) => a + p[0], 0) / Q.length, cy = Q.reduce((a, p) => a + p[1], 0) / Q.length, k = cell * 1.25 / 100;
    s += `<g transform="translate(${cx} ${cy}) scale(${k})"><text x="0" y="13" text-anchor="middle" font-family="Arial" font-weight="700" font-size="38" fill="#000" stroke="#fff" stroke-width="9" paint-order="stroke">${esc((LIN_ABBR[l.typ] + (l.name ? ' ' + l.name : '')).trim())}</text></g>`;
  } else if (P.length >= 2) {
    const lbl = ((LIN_ABBR[l.typ] || '') + (l.name ? ' ' + l.name : '')).trim(), k = cell * 1.25 / 100, fs = 34;
    const end = (a, b, atStart) => { // Beschriftung am Linienende, parallel zur Linie, darunter
      let ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; const flip = ang > 90 || ang < -90; if (flip) ang += 180;
      const anchor = flip ? 'end' : 'start'; // Text läuft vom Linienende entlang der Linie nach innen
      return `<g transform="translate(${a[0]} ${a[1]}) rotate(${ang}) scale(${k})"><text x="${anchor === 'start' ? 10 : -10}" y="${fs + 10}" text-anchor="${anchor}" font-family="Arial" font-weight="700" font-size="${fs}" fill="#000" stroke="#fff" stroke-width="9" paint-order="stroke">${esc(lbl)}</text></g>`;
    };
    const closed = P.length > 2 && Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < 1e-6;
    if (lbl) s += end(P[0], P[1], true) + (closed ? '' : end(P[P.length - 1], P[P.length - 2], false));
  }
  return s + (l.id ? `<title>${esc((LINIEN_TYP.find(e => e[0] === l.typ) || ['', ''])[1])} ${esc(l.name || '')}</title>` : '') + '</g>';
}
/* Angriffspfeil (Regl 52.003 S. 31): Punkt 1+2 = Ecken der Pfeilbasis (Breite), weitere Punkte = Verlauf, letzter = Spitze.
   Pfeilspitze pm: haupt (doppelte Spitze), neben, schein (gestrichelte Spitze), abgebr (Zickzack), stellung (Zickzack + Klammer) */
const PFEIL_PM = [['haupt', 'Hauptangriff'], ['neben', 'Nebenangriff'], ['schein', 'Scheinangriff'], ['abgebr', 'Abgebrochener Angriff']];
const pl0 = a => a.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
function pfeilSVG(l, P, cell, sw, hl, draft) {
  const col = P_COL[l.partei] || P_COL.Blau, lw = sw * 2.6, f = v => v.toFixed(1);
  let s = `<g ${l.id ? `data-linie="${esc(l.id)}"` : ''} fill="none" stroke-linejoin="miter" stroke-linecap="round">`;
  const dots = () => draft ? P.slice(0, l.nReal ?? P.length).map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${lw * 1.8}" fill="#f0a400" stroke="#000" stroke-width="${sw}"/>`).join('') : '';
  const v2 = l.v === 2 || draft;
  if (P.length < (v2 ? 4 : 3)) { if (P.length >= 2) s += `<path d="M${pl0(P)}" stroke="${col}" stroke-width="${lw}" stroke-dasharray="${lw * 2} ${lw * 1.5}"/>`; return s + dots() + '</g>'; }
  let T, N, hlen, hw, ax, B1 = null, B2 = null;
  const dedup = a => a.filter((p, i, q) => !i || Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) > 1e-3);
  if (v2) { // Klick 1 = Spitze, 2 = Hals (Länge der Spitze), 3 = Breite (Abstand zur Achse), 4 ff. = Verlauf bis zum Pfeilende
    T = P[0]; N = P[1]; hlen = Math.hypot(T[0] - N[0], T[1] - N[1]) || lw * 4;
    const ux = (T[0] - N[0]) / hlen, uy = (T[1] - N[1]) / hlen; hw = Math.max(Math.abs((P[2][0] - N[0]) * -uy + (P[2][1] - N[1]) * ux), lw * 2);
    ax = dedup([...P.slice(3).reverse(), N]); if (ax.length < 2) return s + dots() + '</g>';
    hlen = hw * 1.9;
    { const Q = ax[ax.length - 2], Lq = Math.hypot(T[0] - Q[0], T[1] - Q[1]); if (Lq > hlen * 1.05) { N = [T[0] - (T[0] - Q[0]) / Lq * hlen, T[1] - (T[1] - Q[1]) / Lq * hlen]; ax[ax.length - 1] = N; } } // Kopf in Schaftrichtung: immer symmetrisch
  } else { // alte Einträge: Klick 1+2 = Basisecken, dann Verlauf, letzter = Spitze
    B1 = P[0]; B2 = P[1]; const M = [(B1[0] + B2[0]) / 2, (B1[1] + B2[1]) / 2]; hw = Math.max(Math.hypot(B2[0] - B1[0], B2[1] - B1[1]) / 2, lw * 2);
    const A = dedup([M, ...P.slice(2)]); if (A.length < 2) return s + dots() + '</g>';
    T = A[A.length - 1]; let tot = 0; for (let i = 1; i < A.length; i++) tot += Math.hypot(A[i][0] - A[i - 1][0], A[i][1] - A[i - 1][1]);
    hlen = Math.min(hw * 2.2, tot * .45);
    let rest = hlen, k = A.length - 1; N = T;
    while (k > 0) { const a = A[k - 1], b = A[k], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L >= rest) { N = [b[0] + (a[0] - b[0]) * rest / L, b[1] + (a[1] - b[1]) * rest / L]; break; } rest -= L; k--; }
    ax = dedup([...A.slice(0, k), N]); if (ax.length < 2) ax.push(N);
  }
  const hh = hw * 1.9;
  const nrm = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; };
  const Lf = [], Rt = [];
  for (let i = 0; i < ax.length; i++) {
    let n; if (i === 0) n = nrm(ax[0], ax[1]); else if (i === ax.length - 1) n = nrm(ax[i - 1], ax[i]);
    else { const n1 = nrm(ax[i - 1], ax[i]), n2 = nrm(ax[i], ax[i + 1]), d = 1 + n1[0] * n2[0] + n1[1] * n2[1]; n = d > .25 ? [(n1[0] + n2[0]) / d, (n1[1] + n2[1]) / d] : n1; }
    Lf.push([ax[i][0] + n[0] * hw, ax[i][1] + n[1] * hw]); Rt.push([ax[i][0] - n[0] * hw, ax[i][1] - n[1] * hw]);
  }
  if (B1) { const n0 = nrm(ax[0], ax[1]), b1L = (B1[0] - ax[0][0]) * n0[0] + (B1[1] - ax[0][1]) * n0[1] >= 0; Lf[0] = b1L ? B1 : B2; Rt[0] = b1L ? B2 : B1; }
  const u = (() => { const L = Math.hypot(T[0] - N[0], T[1] - N[1]) || 1; return [(T[0] - N[0]) / L, (T[1] - N[1]) / L]; })(), nh = [-u[1], u[0]];
  const at = (base, du, dn) => [base[0] + u[0] * du + nh[0] * dn, base[1] + u[1] * du + nh[1] * dn];
  if (!B1 || ax.length > 1) { Lf[Lf.length - 1] = at(N, 0, hw); Rt[Rt.length - 1] = at(N, 0, -hw); }
  const NL = at(N, 0, hh), NR = at(N, 0, -hh), pm = l.pm || 'haupt', zz = pm === 'abgebr' || pm === 'stellung';
  const pl = a => a.map(p => f(p[0]) + ' ' + f(p[1])).join('L');
  let head;
  if (zz) { const x0 = hlen * .55, n = 4, pts = []; for (let i = 0; i <= n; i++) pts.push(at(N, x0 + (i % 2 ? hlen * .2 : 0), hh * .62 - i * hh * 1.24 / n)); head = [NL, ...pts, NR]; }
  else head = [NL, T, NR];
  const outline = 'M' + pl([...Lf.slice().reverse()].reverse()) + 'L' + pl(head) + 'L' + pl(Rt.slice().reverse());
  if (hl) s += `<path d="${outline}" stroke="#f0a400" stroke-width="${lw * 5}" stroke-opacity=".6"/>`;
  s += `<path d="${outline}" stroke="#fff" stroke-width="${lw * 2.4}" stroke-opacity=".8"/>`;
  const dash = draft ? ` stroke-dasharray="${lw * 3} ${lw * 2}"` : '';
  s += `<path d="${outline}" stroke="${col}" stroke-width="${lw}"${dash}/>`;
  const g = lw * 2.6;
  if (pm === 'haupt') { const ap = at(N, hlen * (1 - hw / hh) + lw * 1.2, 0), o = [Lf[Lf.length - 1], ap, Rt[Rt.length - 1]]; s += `<path d="M${pl(o)}" stroke="${col}" stroke-width="${lw}"/>`; }
  if (pm === 'schein') { const off = (P0, sgn) => { const dx = T[0] - P0[0], dy = T[1] - P0[1], L = Math.hypot(dx, dy) || 1; let nx = -dy / L, ny = dx / L; if ((nx * nh[0] + ny * nh[1]) * sgn < 0) { nx = -nx; ny = -ny; } return [P0[0] + nx * g, P0[1] + ny * g]; };
    const sa = hh / Math.hypot(hh, hlen), o = [off(NL, 1), [T[0] + u[0] * g / sa, T[1] + u[1] * g / sa], off(NR, -1)]; s += `<path d="M${pl(o)}" stroke="${col}" stroke-width="${lw}" stroke-dasharray="${lw * 2.2} ${lw * 1.6}"/>`; }
  if (pm === 'stellung') { const x = hlen * 1.05, br = [at(N, x - g, hh * 1.05), at(N, x, hh * 1.05), at(N, x, -hh * 1.05), at(N, x - g, -hh * 1.05)]; s += `<path d="M${pl(br)}" stroke="${col}" stroke-width="${lw}"/>`; }
  if (l.name && !draft) { const mi = Math.floor((ax.length - 1) / 2), a = ax[mi], b = ax[mi + 1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; if (ang > 90 || ang < -90) ang += 180; const kk = cell * 1.1 / 100;
    s += `<g transform="translate(${f(m[0])} ${f(m[1])}) rotate(${f(ang)}) scale(${kk})"><text x="0" y="12" text-anchor="middle" font-family="Arial" font-weight="700" font-size="34" fill="${col}" stroke="#fff" stroke-width="8" paint-order="stroke">${esc(l.name)}</text></g>`; }
  return s + dots() + (l.id ? `<title>${esc((PFEIL_PM.find(e => e[0] === pm) || ['', 'Angriffspfeil'])[1])} ${esc(l.name || '')}</title>` : '') + '</g>';
}
/* ===================== swisstopo (LV95 / EPSG:2056) ===================== */
// D.geo = { e, n, w, h, layer }: Mitte (LV95), Breite/Höhe in m. Positionen bleiben Bruchteile des Rahmens -> Raster, Signaturen, Druck unverändert.
const WMTS_RES = [4000, 3750, 3500, 3250, 3000, 2750, 2500, 2250, 2000, 1750, 1500, 1250, 1000, 750, 650, 500, 250, 100, 50, 20, 10, 5, 2.5, 2, 1.5, 1, 0.5, 0.25, 0.1];
const WMTS_E0 = 2420000, WMTS_N0 = 1350000;
const GEO_LAYERS = [['ch.swisstopo.pixelkarte-farbe', 'Landeskarte farbig'], ['ch.swisstopo.pixelkarte-grau', 'Landeskarte grau'], ['ch.swisstopo.swissimage', 'Luftbild (SWISSIMAGE)']];
// Zoomstufen = runde Massstäbe, bezogen auf die Lagekarte im A3-Druck Kp Kdt / Zfhr (Kartenbreite im Druck 250 mm; Grfhr A4: 165 mm)
const MAP_PRINT_W = 0.25, MAP_PRINT_W_GR = 0.165, GEO_SCALES = [500, 1000, 2000, 2500, 5000, 10000, 15000, 20000, 25000, 50000, 75000, 100000];
const fmtScale = n => '1:' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "'");
const GEO_WIDTHS = GEO_SCALES.map(m => [Math.round(m * MAP_PRINT_W), fmtScale(m)]);
const GEO_DEF_W = Math.round(10000 * MAP_PRINT_W);
// Massstabsleiste + Massstabzahl (data-geow: Rahmenbreite in m, für die Druckansicht nachgemessen)
function scaleSVG(W, H, fs, v) {
  v = v || { x: 0, y: 0, w: W, h: H, k: 1 };
  const g = D.geo, gw = g.w * v.k, len = [20, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000].reduce((a, x) => x <= gw / 5 ? x : a, 20), px = len / g.w * W;
  const x0 = v.x + fs * 2.3, y0 = v.y + v.h - fs * .9, h = fs * .3, lbl = len >= 1000 ? (len / 1000) + ' km' : len + ' m';
  return `<g class="map-scale" data-geow="${gw}"><rect x="${x0 - fs * .3}" y="${y0 - fs * 1.75}" width="${px + fs * 3.6}" height="${fs * 2.35}" fill="#fff" fill-opacity=".85"/>
    <text class="map-scale-n" x="${x0}" y="${y0 - fs * .7}" font-family="Arial" font-weight="700" font-size="${fs * .85}" fill="#000">${v.lbl || fmtScale(gw / MAP_PRINT_W)}</text>
    <rect x="${x0}" y="${y0}" width="${px / 2}" height="${h}" fill="#000"/><rect x="${x0 + px / 2}" y="${y0}" width="${px / 2}" height="${h}" fill="#fff" stroke="#000" stroke-width="${fs * .05}"/>
    <text x="${x0 + px + fs * .25}" y="${y0 + h}" font-family="Arial" font-size="${fs * .6}" fill="#000">${lbl}</text></g>`;
}
// BM Bildschirm: angezeigter Massstab (96 dpi), klein und schlicht
function scaleMini(W, vx, vy, vw, vh) {
  const bw = ui.mapBoxW || 1000, u = vw / bw, mpp = vw / W * D.geo.w / bw, sc = mpp / 0.0254 * 96;
  const e = Math.pow(10, Math.floor(Math.log10(sc)) - 1), scR = Math.round(sc / e) * e;
  const len = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000, 20000].reduce((a, x) => x / mpp <= 90 ? x : a, 1), px = len / mpp * u;
  const x0 = vx + 10 * u, y0 = vy + vh - 10 * u, t = 1.4 * u, f = 11 * u, lb = len >= 1000 ? len / 1000 + ' km' : len + ' m';
  const halo = `stroke="#fff" stroke-width="${3 * u}" paint-order="stroke"`;
  return `<g class="map-scale" pointer-events="none" font-family="Arial" fill="#000"><path d="M${x0} ${y0 - 4 * u}V${y0}H${x0 + px}V${y0 - 4 * u}" fill="none" stroke="#fff" stroke-width="${t + 2.4 * u}" stroke-linejoin="round"/><path d="M${x0} ${y0 - 4 * u}V${y0}H${x0 + px}V${y0 - 4 * u}" fill="none" stroke="#000" stroke-width="${t}"/>
    <text x="${x0}" y="${y0 - 6 * u}" font-size="${f}" ${halo}>${fmtScale(scR)}</text><text x="${x0 + px + 4 * u}" y="${y0 + 1 * u}" font-size="${f * .9}" ${halo}>${lb}</text></g>`;
}
// Druckansicht: Massstab für die Kartenbreite im Ausdruck (Kp A3 250 mm, Zfhr/Grfhr A4 165 mm), auf 500 gerundet
function updateMapScales() {
  document.querySelectorAll('#view svg.map:not(#lage-map) .map-scale').forEach(sc => { const pw = sc.closest('.page.a4') ? MAP_PRINT_W_GR : MAP_PRINT_W; const t = sc.querySelector('.map-scale-n'); if (t) t.textContent = fmtScale(Math.round(+sc.dataset.geow / pw / 500) * 500); });
}
const geoBox = g => ({ emin: g.e - g.w / 2, emax: g.e + g.w / 2, nmin: g.n - g.h / 2, nmax: g.n + g.h / 2 });
const sameGeo = (a, b) => !!a && !!b && ['e', 'n', 'w', 'h'].every(k => Math.abs((a[k] || 0) - (b[k] || 0)) < 0.5);
function mapDims() {
  if (D.geo) return { W: 1000, H: Math.round(1000 * D.geo.h / D.geo.w) };
  return D.karte || (GR_MODE && D.gr) ? { W: D.karteW, H: D.karteH } : { W: 1000, H: 1000 };
}
// Kacheln für den Rahmen: Auflösung so, dass ca. targetPx Pixel über die Breite kommen
function wmtsTiles(g, targetPx) {
  const want = g.w / targetPx; let z = 0;
  for (let i = 0; i < WMTS_RES.length; i++) { if (WMTS_RES[i] >= want) z = i; }
  const lay0 = g.layer || GEO_LAYERS[0][0];
  z = Math.min(z + 1, lay0.includes('swissimage') ? 26 : 24); const res = WMTS_RES[z], ts = 256 * res, b = geoBox(g); // Landeskarte bis 1,5 m/px (1:25 000)
  const c0 = Math.floor((b.emin - WMTS_E0) / ts), c1 = Math.floor((b.emax - WMTS_E0) / ts);
  const r0 = Math.floor((WMTS_N0 - b.nmax) / ts), r1 = Math.floor((WMTS_N0 - b.nmin) / ts);
  const lay = g.layer || GEO_LAYERS[0][0], out = [];
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) out.push({ url: `https://wmts.geo.admin.ch/1.0.0/${lay}/default/current/2056/${z}/${c}/${r}.jpeg`, e: WMTS_E0 + c * ts, n: WMTS_N0 - r * ts, size: ts });
  return { z, res, tiles: out.length > 400 ? [] : out };
}
function geoBackground(W, H, vg) {
  const g = D.geo, b = geoBox(g), sx = W / g.w, sy = H / g.h;
  let s = '';
  if (D.karte && sameGeo(D.karteGeo, g)) s += `<image href="${D.karte}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none"/>`;
  else s += `<rect x="0" y="0" width="${W}" height="${H}" fill="#f4f4f4"/><text x="${W / 2}" y="${H / 2}" text-anchor="middle" font-family="Arial" font-size="${(vg ? vg.w / g.w * W : W) / 75}" fill="#808080">swisstopo-Karte wird geladen … (offline: ⚙ › «Ausschnitt offline speichern»)</text>`;
  if (navigator.onLine !== false) {
    const { tiles } = wmtsTiles(vg || g, 1400);
    s += tiles.map(tl => `<image href="${tl.url}" x="${((tl.e - b.emin) * sx).toFixed(2)}" y="${((b.nmax - tl.n) * sy).toFixed(2)}" width="${(tl.size * sx + 0.6).toFixed(2)}" height="${(tl.size * sy + 0.6).toFixed(2)}" preserveAspectRatio="none"/>`).join('');
  }
  return s;
}
// Rahmen ändern: Lageeinträge und Linien geografisch mitführen (nur wenn der alte Rahmen schon georeferenziert war)
function geoSnap(g) { if (!g) return g; const C = D.meta.rasterCols || 20, R = D.meta.rasterRows || 20, raw = g.w / C;
  const nice = [50, 100, 125, 200, 250, 500, 1000, 2000, 2500, 5000].reduce((a, b) => Math.abs(b - raw) < Math.abs(a - raw) ? b : a), cs = Math.abs(nice - raw) / raw <= .12 ? nice : raw, st = cs === nice ? cs : 100;
  const w = cs * C, h = cs * R, emin = Math.round((g.e - w / 2) / st) * st, nmax = Math.round((g.n + h / 2) / st) * st;
  return Object.assign({}, g, { w, h, e: emin + w / 2, n: nmax - h / 2 }); }
const geoOk = g => { const s = geoSnap(g); return ['e', 'n', 'w', 'h'].every(k => Math.abs(s[k] - g[k]) < .01); };
function setGeo(ng) {
  ng = geoSnap(ng);
  const old = D.geo;
  if (old) {
    const ob = geoBox(old), nb = geoBox(ng), C = D.meta.rasterCols, Rr = D.meta.rasterRows;
    const conv = (fx, fy) => { const E = ob.emin + fx * old.w, N = ob.nmax - fy * old.h; return [+((E - nb.emin) / ng.w).toFixed(5), +((nb.nmax - N) / ng.h).toFixed(5)]; };
    D.lage.forEach(l => {
      if (l.rahmen) return;
      let fx = l.x, fy = l.y;
      if (fx == null || fy == null) { const p = parseFeld(l.feld); if (!p) return; fx = (p.c + .5) / C; fy = (p.r + .5) / Rr; }
      const [x, y] = conv(fx, fy); l.x = x; l.y = y;
      l.feld = x >= 0 && x < 1 && y >= 0 && y < 1 ? colLetter(Math.floor(x * C)) + (Math.floor(y * Rr) + 1) : '';
      stamp(l);
    });
    (D.linien || []).forEach(l => { if (l.rahmen) return; l.pts = (l.pts || []).map(([x, y]) => conv(x, y)); stamp(l); });
  }
  D.geo = ng; D.geoUpd = nowISO(); touch(); render();
}
function geoParseCoord(s) {
  const nums = (String(s).match(/\d[\d'’ ]*(?:[.,]\d+)?/g) || []).map(v => +v.replace(/['’ ]/g, '').replace(',', '.')).filter(v => v > 1000);
  if (nums.length < 2) return null;
  let [a, b] = nums; if (a < 1e6) a += 2e6; if (b < 1e6) b += 1e6; // LV03 -> LV95
  const E = a > b ? a : b, N = a > b ? b : a;
  return E > 2.4e6 && E < 2.9e6 && N > 1.05e6 && N < 1.35e6 ? [E, N] : null;
}
// Entwurf der aktuellen Linie / des Pfeils; cur = Mausposition (Bruchteile) für die Live-Vorschau
function draftSVG(dr, cur) {
  const { W, H } = mapDims(), cell = Math.min(W / D.meta.rasterCols, H / D.meta.rasterRows), sw = Math.max(W, H) / 900;
  let pts = dr.pts;
  if (cur && dr.typ === 'pfeil' && pts.length) pts = pfeilLivePts(pts, cur, W, H);
  if (!pts.length) return '';
  return linieSVG({ typ: dr.typ, ebene: dr.ebene, name: dr.name, pm: dr.pm, partei: dr.partei, nReal: dr.pts.length, pts, links: '', rechts: '' }, W, H, cell, sw, false, true);
}
// Pfeil wächst mit der Maus: 1 Punkt -> Maus = Ende der Spitze; 2 -> Maus = Breite; ab 3 -> Maus = nächster Verlaufspunkt
function pfeilLivePts(pts, c, W, H) {
  const px = p => [p[0] * W, p[1] * H], nf = p => [p[0] / W, p[1] / H];
  if (pts.length >= 3) return [...pts, c];
  const T = px(pts[0]), N = pts.length === 1 ? px(c) : px(pts[1]), dx = N[0] - T[0], dy = N[1] - T[1], L = Math.hypot(dx, dy);
  if (L < 2) return pts;
  const ux = dx / L, uy = dy / L, tail = [N[0] + ux * L * 3, N[1] + uy * L * 3];
  const Wp = pts.length === 1 ? [N[0] - uy * L * .3, N[1] + ux * L * .3] : px(c);
  return [pts[0], nf(N), nf(Wp), nf(tail)];
}
function mapSVG(items, opt = {}) {
  items = items.map(l => placeIn(l)).filter(Boolean);
  const { W, H } = mapDims();
  const C = D.meta.rasterCols, R = D.meta.rasterRows, cw = W / C, ch = H / R;
  const V = opt.view || null; let k = V ? V.fw : 1, vx = V ? V.fx * W : 0, vy = V ? V.fy * H : 0, vw = V ? V.fw * W : W, vh = V ? V.fh * H : H; // Ausschnitt Zug: Teil des Kp-Rahmens
  const SC = opt.screen || null, PA = { x: vx, y: vy, w: vw, h: vh }; // PA = Druckbereich
  if (SC) { vx = SC.x; vy = SC.y; vw = SC.w; vh = SC.h; k = SC.w / W; }
  const sw = Math.max(W, H) / 900 * k;
  let s = `<svg class="map" xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${vw} ${vh}" preserveAspectRatio="xMidYMid meet" ${opt.id ? 'id="' + opt.id + '"' : ''} style="${opt.style || ''}">`;
  const op = BM ? .5 : Math.max(.1, Math.min(1, (D.meta.karteOpac ?? 60) / 100));
  if (SC) s += `<rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="#ececec"/>`;
  const scrG = SC && D.geo ? (() => { const g = D.geo, b = geoBox(g); return { e: b.emin + (vx + vw / 2) / W * g.w, n: b.nmax - (vy + vh / 2) / H * g.h, w: vw / W * g.w, h: vh / H * g.h, layer: g.layer }; })() : null;
  if (D.geo) s += `<g class="map-bg" opacity="${op}">${geoBackground(W, H, scrG || (V && V.g))}</g>`;
  else if (D.karte) s += `<image class="map-bg" opacity="${op}" href="${D.karte}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none"/>`;
  else s += `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/><text x="${W / 2}" y="${H / 2}" text-anchor="middle" font-size="${W / 30}" fill="#999">Keine Karte geladen (Lagekarte › Karte und Raster einstellen)</text>`;
  let g = ''; const rSet = !!D.meta.rasterOn, rOn = rSet && !(SC && SC.db);
  if (rOn) for (let i = 1; i < C; i++) g += `<line x1="${i * cw}" y1="0" x2="${i * cw}" y2="${H}"/>`;
  if (rOn) for (let j = 1; j < R; j++) g += `<line x1="0" y1="${j * ch}" x2="${W}" y2="${j * ch}"/>`;
  s += `<g stroke="#000" stroke-opacity=".55" stroke-width="${sw}">${g}</g>${SC && BM ? '' : `<rect x="0" y="0" width="${W}" height="${H}" fill="none" stroke="#000" stroke-width="${sw * 2}"/>`}`;
  if (SC && V) s += `<rect x="${PA.x}" y="${PA.y}" width="${PA.w}" height="${PA.h}" fill="none" stroke="#c00" stroke-width="${sw * 2.5}"/>`;
  const fs = SC ? vw * .016 : Math.min(cw, ch) * 0.32 * Math.sqrt(k), inX = x => x >= vx && x <= vx + vw, inY = y => y >= vy && y <= vy + vh;
  const lx = SC ? Math.max(vx, 0) : vx, ly = SC ? Math.max(vy, 0) : vy;
  let lb = '';
  for (let i = 0; i < C; i++) { const x = i * cw + cw / 2; if (inX(x)) lb += `<rect x="${x - fs * 0.6}" y="${ly + fs * 0.15}" width="${fs * 1.2}" height="${fs * 1.15}" fill="#fff" fill-opacity=".85"/><text x="${x}" y="${ly + fs * 1.05}" text-anchor="middle">${colLetter(i)}</text>`; }
  for (let j = 0; j < R; j++) { const y = j * ch + ch / 2; if (inY(y)) lb += `<rect x="${lx + fs * 0.1}" y="${y - fs * 0.6}" width="${fs * 1.5}" height="${fs * 1.15}" fill="#fff" fill-opacity=".85"/><text x="${lx + fs * 0.85}" y="${y + fs * 0.36}" text-anchor="middle">${j + 1}</text>`; }
  if (rOn) s += `<g font-family="Arial" font-weight="700" font-size="${fs}" fill="#000">${lb}</g>`;
  if (D.geo && SC && BM) s += scaleMini(W, vx, vy, vw, vh);
  else if (D.geo) s += scaleSVG(W, H, SC ? fs * .75 : fs, { x: vx, y: vy, w: vw, h: vh, k, lbl: SC && SC.lbl });
  if (SC && SC.db && BM && rSet) { const d = SC.db, dc = d.w / C, dr = d.h / R, f2 = Math.min(dc, dr) * .42; let gg = '', gl = '';
    for (let i = 1; i < C; i++) gg += `<line x1="${d.x + i * dc}" y1="${d.y}" x2="${d.x + i * dc}" y2="${d.y + d.h}"/>`;
    for (let j = 1; j < R; j++) gg += `<line x1="${d.x}" y1="${d.y + j * dr}" x2="${d.x + d.w}" y2="${d.y + j * dr}"/>`;
    for (let i = 0; i < C; i++) gl += `<text x="${d.x + (i + .5) * dc}" y="${d.y + f2 * 1.1}" text-anchor="middle">${colLetter(i)}</text>`;
    for (let j = 0; j < R; j++) gl += `<text x="${d.x + f2 * .3}" y="${d.y + (j + .5) * dr + f2 * .36}">${j + 1}</text>`;
    s += `<g pointer-events="none"><g stroke="#000" stroke-opacity=".55" stroke-width="${sw}">${gg}</g><g font-family="Arial" font-weight="700" font-size="${f2}" fill="#000" stroke="#fff" stroke-width="${f2 * .18}" paint-order="stroke">${gl}</g></g>`; }
  if (SC && SC.db) { const d = SC.db; s += `<g pointer-events="none"><rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" fill="#c00" fill-opacity=".06" stroke="#c00" stroke-width="${sw * 3}" stroke-dasharray="${sw * 12} ${sw * 6}"/><text x="${d.x + fs * .4}" y="${d.y - fs * .4}" font-family="Arial" font-weight="700" font-size="${fs}" fill="#c00" stroke="#fff" stroke-width="${fs * .2}" paint-order="stroke">${esc(d.lbl)}</text></g>`; }
  if (D.geo) s += `<text x="${vx + vw - fs * .3}" y="${vy + vh - fs * .3}" text-anchor="end" font-family="Arial" font-size="${fs * .6}" fill="#000" stroke="#fff" stroke-width="${fs * .15}" paint-order="stroke">© swisstopo</text>`;
  if (opt.lines !== false) { (D.linien || []).filter(opt.linF || (() => true)).map(l => placeLin(l)).filter(Boolean).forEach(l => { s += linieSVG(l, W, H, Math.min(vw, vh) / 20, sw, opt.hlLine === l.id || !!(opt.hlSet && opt.hlSet.includes(l.id))); }); }
  if (opt.draft) s += `<g id="draft-live" pointer-events="none">${draftSVG(opt.draft, opt.id === 'lage-map' ? ui.drawCur : null)}</g>`;
  const OFF = [[0, 0], [-0.26, -0.24], [0.26, -0.24], [-0.26, 0.24], [0.26, 0.24], [0, -0.3], [0, 0.3]];
  const count = {};
  const SG = Math.min(vw, vh) * 0.045 * (opt.sigScale || 0.75), m = SG * 0.45; // Signaturgrösse
  items.forEach(l => {
    let x, y;
    if (l.x != null && l.y != null) { x = l.x * W; y = l.y * H; }
    else {
      const p = parseFeld(l.feld); if (!p) return;
      const k = p.c + '_' + p.r; const n = count[k] = (count[k] || 0) + 1;
      const o = OFF[(n - 1) % OFF.length];
      x = (p.c + 0.5 + o[0]) * cw; y = (p.r + 0.5 + o[1]) * ch;
    }
    const code = lageCode(l);
    const hl = opt.hl === l.id || (opt.hlSet && opt.hlSet.includes(l.id)) ? `<circle cx="${x}" cy="${y}" r="${m * 1.25}" fill="none" stroke="#f0a400" stroke-width="${sw * 4}"/>` : '';
    s += `<g data-lage="${esc(l.id)}">${hl}<g opacity=".8">${sigAt(l, x, y, SG)}</g><title>${esc(code + ' ' + sigName(l.sig) + ' ' + (l.bezeichnung || ''))}</title></g>`;
  });
  s += '</svg>';
  return s;
}
function lageSplit(items, opt = {}) {
  const part = p => {
    const rows = items.filter(l => l.partei === p).sort((a, b) => (a.nr || 0) - (b.nr || 0));
    const head = `<div class="lage-half-h" style="background:${P_COL[p]}">${esc(P_LABEL[p])}</div>`;
    if (!rows.length) return head + '<p class="empty">keine Einträge</p>';
    const w = opt.noSrc ? [7, 7, 9, 28, 9, 25, 15] : [7, 7, 8, 25, 8, 20, 11, 14];
    return head + `<table class="pt" style="table-layout:fixed"><colgroup>${w.map(x => `<col style="width:${x}%">`).join('')}</colgroup><tr><th>Nr</th><th>Sig</th><th>Feld</th><th class="l">Bezeichnung / Mittel</th><th>Anz</th><th class="l">Tätigkeit</th><th>Zeit</th>${opt.noSrc ? '' : '<th>Quelle</th>'}</tr>` +
      rows.map(l => `<tr><td style="color:#fff;background:${P_COL[l.partei]};font-weight:700">${esc(lageCode(l))}</td><td style="padding:0 .5mm">${sigIcon(l.sig, l.partei, 18, '', l.nr)}</td><td>${esc(feldLbl(l))}</td><td class="wrap">${esc(l.bezeichnung)}${l.mittel ? `<br><small>${esc(l.mittel)}</small>` : ''}</td><td class="wrap">${esc(l.anzahl)}</td><td class="wrap">${esc(l.taetigkeit)}</td><td>${esc(String(l.zeit || '').slice(11, 16))}</td>${opt.noSrc ? '' : '<td>' + esc(el(l.quelle).short) + '</td>'}</tr>`).join('') + '</table>';
  };
  return `<div class="lage-split${opt.stack ? ' stack' : ''}"><div>${part('Rot')}</div><div>${part('Blau')}</div></div>`;
}
function antraegeTable(list) {
  if (!list.length) return '<p class="empty">keine Einträge</p>';
  return `<table class="pt"><tr><th>Zeit</th><th>Von</th><th>An</th><th class="l">Typ</th><th class="l">Inhalt</th><th>Status</th></tr>` +
    list.map(a => `<tr><td>${esc(fmtDT(a.zeit))}</td><td>${esc(el(a.von).short)}</td><td>${esc(a.an ? el(a.an).short : 'alle')}</td><td class="l">${esc(a.typ)}</td><td class="wrap">${esc(a.text)}</td><td>${a.status === 'offen' ? '<b>offen</b>' : esc(a.status)}</td></tr>`).join('') + '</table>';
}
const sortZeit = (a, b) => String(a.zeit).localeCompare(String(b.zeit));
const onDay = a => !a.zeit || a.zeit.slice(0, 10) === D.meta.tag;

/* ===================== Druckansichten ===================== */
function pageHead(title, extra, pg, pgs) {
  const parts = [`<span><b>${esc(D.meta.verband)}</b></span>`, `<span>${esc(fmtDay(D.meta.tag))}</span>`];
  if (extra) parts.push(`<span>${extra}</span>`);
  return `<div class="ph"><div class="ph-t">${esc(title)}</div><div class="ph-r">Version ${esc(fmtStand())}<br>Seite ${pg}/${pgs}</div></div><div class="ph-s">${parts.join('')}</div>`;
}
function statusTableKp() {
  const st = D.meta.systemTypen;
  let h = `<table class="pt"><tr><th class="l">Element</th>${['Bestand','Einsatzfähig','Abwesend','Verletzt','Mat-Mangel','Mun-Mangel'].map(x => `<th class="rot90"><div>${x}</div></th>`).join('')}${st.map(x => `<th class="rot90"><div>${esc(x)}</div></th>`).join('')}<th class="rot90"><div>Ampel</div></th><th class="l">Bemerkung</th></tr>`;
  const all = [];
  const nums = s => `<td>${s.best}</td><td>${s.ef}</td><td>${s.abw || ''}</td><td>${s.verl || ''}</td><td${s.mat ? ' class="m-bad"' : ''}>${s.mat || ''}</td><td${s.mun ? ' class="m-bad"' : ''}>${s.mun || ''}</td>`;
  D.zuege.forEach(z => {
    const zs = zugStatus(z); all.push(zs);
    h += `<tr class="zug"><td class="l">${esc(z.name)}</td>${nums(zs)}${zs.sys.map(sysCell).join('')}<td>${ampDot(zs.amp)}</td><td class="wrap">${esc(z.fuehrer)}${z.stv ? '<br><small>' + STV_LBL + ' ' + esc(z.stv) + '</small>' : ''}</td></tr>`;
    z.gruppen.forEach(g => {
      const s = grStatus(g.id);
      h += `<tr><td class="l">&nbsp;&nbsp;${esc(g.name)}</td>${nums(s)}${s.sys.map(sysCell).join('')}<td>${ampDot(s.amp)}</td><td class="wrap">${esc(s.bem)}</td></tr>`;
    });
  });
  const tot = sumStatus(all);
  h += `<tr class="tot"><td class="l">${UOS ? 'Klasse' : 'Kompanie'}</td>${nums(tot)}${tot.sys.map(sysCell).join('')}<td>${ampDot(tot.amp)}</td><td class="wrap">${tot.best ? Math.round(tot.ef / tot.best * 100) + ' % einsatzfähig' : ''}</td></tr></table>`;
  h += `<div class="legend-print">✓ einsatzbereit · ! eingeschränkt · ✗ ausgefallen · ■ nicht vorhanden · Ampel: grün ≥ ${D.meta.gelb} % einsatzfähig und keine Mängel, gelb ≥ ${D.meta.rot} % oder Mangel, rot darunter oder System ausgefallen</div>`;
  return h;
}
function pagesKp() {
  const day = D.meta.tag;
  const p1 = `<div class="page a3">${pageHead('Führungsdokument Kp Kdt', esc(D.meta.kdt) + (D.meta.kdtStv ? ' · Stv ' + esc(D.meta.kdtStv) : ''), 1, 2)}
    <div class="sec">Synchromatrix <small>${esc(fmtDay(day))}</small></div>
    ${synchroHTML(rowsKp(day))}${smLegend()}
    <div class="cols flex1" style="margin-top:2.5mm">
      <div class="col" style="width:150mm">
        <div class="cols flex1"><div class="col flex1">${box('Erhaltener Auftrag', aufHTML(auf(a => a.art === 'Auftrag' && a.an === 'kp')), 'flex:1')}${box('Absicht Kp Kdt: Ich will …', aufHTML(auf(a => a.art === 'Absicht' && a.von === 'kp')), 'flex:1.3')}</div>
        <div class="col flex1">${box('Aufträge an die Züge', aufHTML(auf(a => a.art === 'Auftrag' && a.von === 'kp'), { showTo: true }), 'flex:1.4')}${box('Besondere Anordnungen', besHTML(auf(a => a.art === 'Besondere Anordnung' && a.von === 'kp'), {}, () => true), 'flex:1')}</div></div>
      </div>
      <div class="col flex1"><div class="sec" style="margin-top:0">Statusübersicht</div>${statusTableKp()}</div>
    </div></div>`;
  const items = lageFor('kp');
  const antr = D.antraege.filter(a => a.typ !== 'Änderung' && (a.status === 'offen' || onDay(a))).sort(sortZeit);
  const aend = D.antraege.filter(a => a.typ === 'Änderung' && onDay(a)).sort(sortZeit);
  const p2 = `<div class="page a3">${pageHead('Führungsdokument Kp Kdt', esc(D.meta.kdt) + (D.meta.kdtStv ? ' · Stv ' + esc(D.meta.kdtStv) : ''), 2, 2)}
    <div class="cols flex1">
      <div class="col" style="width:250mm"><div class="sec" style="margin-top:0">Lagekarte <small>Raster ${colLetter(0)}–${colLetter(D.meta.rasterCols - 1)} × 1–${D.meta.rasterRows} · Signaturen nach Regl 52.003: ◇ Gegner · ▭ Freund</small></div><div class="map-frame flex1">${mapSVG(items, { style: 'width:100%;height:100%' })}</div></div>
      <div class="col flex1">
        <div class="sec" style="margin-top:0">Lageliste</div>${lageSplit(items)}
        <div class="sec">Anträge der Züge</div>${antraegeTable(antr)}
        <div class="sec">Änderungen</div>${antraegeTable(aend)}
        ${box('Notizen', '', 'flex:1;min-height:20mm')}
      </div>
    </div></div>`;
  return p1 + p2;
}
function statusBlocksZugKompakt(z) {
  return `<div class="gr-blocks gr4">` + z.gruppen.map(g => {
    const s = grStatus(g.id);
    const bad = D.meta.systemTypen.map((t, i) => [t, s.sys[i]]).filter(([, v]) => v === 'eingeschränkt' || v === 'ausgefallen');
    return `<div class="gr-block"><div class="gbh"><span>${esc(g.name)}</span><span>${s.ef}/${s.best} ${ampDot(s.amp)}</span></div>
      <table class="pt"><tr><th class="l">Fkt</th><th>St</th><th>Mat</th><th>Mun</th></tr>
      ${s.ps.map(p => `<tr><td class="l" title="${esc([p.grad, p.name].filter(Boolean).join(' '))}">${esc(p.funktion || [p.grad, p.name].filter(Boolean).join(' '))}</td>${pCell(pSt(p))}${mCell(p.mat)}${mCell(p.mun)}</tr>`).join('')}</table>
      <div class="sysline">${bad.length ? '<b>Sys:</b> ' + bad.map(([t, v]) => esc(t) + ' ' + (v === 'ausgefallen' ? '✗' : '!')).join(', ') : 'Systeme ok'}</div></div>`;
  }).join('') + `</div><div class="legend-print">St: ✓ einsatzfähig · A abw · V / V! verletzt · Mat/Mun: ✗ Mangel</div>`;
}
function pagesZug(z) {
  // Zfhr: A4 quer, 2 Seiten (1: Synchromatrix + Befehl | 2: Lagekarte + Lageliste + Status)
  const day = D.meta.tag;
  const ids = new Set(z.gruppen.map(g => g.id));
  const bes = auf(a => a.art === 'Besondere Anordnung' && ((a.von === 'kp' && (!a.an || a.an === z.id)) || a.von === z.id));
  const title = 'Führungsdokument Zfhr ' + z.name, who = esc(z.fuehrer || 'Zfhr') + (z.stv ? ' · ' + STV_LBL + ' ' + esc(z.stv) : '');
  const antr = D.antraege.filter(a => a.typ !== 'Änderung' && (ids.has(a.von) || a.von === z.id || a.an === z.id) && (a.status === 'offen' || onDay(a))).sort(sortZeit);
  const aend = D.antraege.filter(a => a.typ === 'Änderung' && onDay(a) && (a.von === 'kp' || a.von === z.id || ids.has(a.von))).sort(sortZeit);
  const p1 = `<div class="page a4">${pageHead(title, who, 1, 2)}
    <div class="sec" style="margin-top:0">Synchromatrix <small>${esc(fmtDay(day))}</small></div>
    ${synchroHTML(rowsZug(day, z), { trackMm: 255, lane: 3.8 })}${smLegend()}
    <div class="cols flex1" style="margin-top:2mm">
      <div class="col flex1">
        ${box('Absicht Kp Kdt', aufHTML(auf(a => a.art === 'Absicht' && a.von === 'kp')), 'flex:1')}
        ${box('Erhaltener Auftrag', aufHTML(auf(a => a.art === 'Auftrag' && a.an === z.id)), 'flex:1')}
      </div>
      <div class="col flex1">
        ${box('Absicht Zfhr: Ich will …', aufHTML(auf(a => a.art === 'Absicht' && a.von === z.id)), 'flex:1')}
        ${box('Aufträge an die Gruppen', aufHTML(auf(a => a.art === 'Auftrag' && a.von === z.id), { showTo: true }), 'flex:1.3')}
      </div>
      <div class="col flex1">
        ${box('Besondere Anordnungen', besHTML(bes, { showFrom: true }, x => x.element === 'kp' || x.element === z.id || ids.has(x.element)), 'flex:1.2')}
        ${box('Anträge der Gruppen / Änderungen', (antr.length ? antraegeTable(antr) : '') + (aend.length ? antraegeTable(aend) : '') || '<p class="empty">keine Einträge</p>', 'flex:1')}
      </div>
    </div></div>`;
  const items = lageFor('zug', { z });
  const p2 = inFrame(z, () => `<div class="page a4">${pageHead(title, who, 2, 2)}
    <div class="cols flex1">
      <div class="col" style="width:165mm"><div class="map-frame flex1">${mapSVG(items, { style: 'width:100%;height:100%', view: zugView(z) })}</div></div>
      <div class="col flex1 zfhr-r">
        <div class="sec" style="margin-top:0">Lageliste</div>${lageSplit(items, { stack: true, noSrc: true })}
        <div class="sec">Statusübersicht ${esc(z.name)}</div>${statusBlocksZugKompakt(z)}
      </div>
    </div></div>`);
  return p1 + p2;
}
function pagesGr(z, g) {
  const day = D.meta.tag;
  const mine = new Set(['kp', z.id, g.id]);
  const it = dayItems(day).filter(x => mine.has(x.t.element));
  const bes = auf(a => a.art === 'Besondere Anordnung' && ((a.von === 'kp' && (!a.an || a.an === z.id || a.an === g.id)) || (a.von === z.id && (!a.an || a.an === g.id))));
  const s = grStatus(g.id);
  const title = 'Führungsdokument Grfhr ' + grLbl(z, g);
  const who = esc(g.fuehrer || 'Grfhr');
  const zp = it.length ? `<table class="pt"><tr><th>Zeit</th><th class="l">Wer</th><th class="l">Tätigkeit</th><th>Ort</th><th>Btr</th><th class="l">abhängig von</th></tr>` + it.map(x => `<tr><td style="white-space:nowrap">${x.t.kategorie === 'Entscheidpunkt' ? '◆ ' + fmtMin(x.s) : fmtMin(x.s) + '–' + fmtMin(x.e)}</td><td class="l">${esc(x.t.element === 'kp' ? 'Kp' : x.t.element === z.id ? 'Zug' : 'Gruppe')}</td><td class="wrap">${esc(x.t.taetigkeit)}${x.t.kategorie !== 'Ausbildung' ? ' <i>(' + esc(x.t.kategorie) + ')</i>' : ''}${kompText(x.t) ? `<div class="pt-komp">${esc(kompText(x.t))}</div>` : ''}</td><td>${esc(x.t.ort)}</td><td style="white-space:nowrap">${btrDot(x.t.betreuung)} ${esc(x.t.betreuung || '')}</td><td class="wrap">${esc(x.t.abhaengig)}</td></tr>`).join('') + '</table>' : '<p class="empty">keine Termine</p>';
  const bad = D.meta.systemTypen.map((t, i) => [t, s.sys[i]]).filter(([, v]) => v === 'eingeschränkt' || v === 'ausgefallen');
  const stt = `<table class="pt"><tr><th class="l">Funktion</th><th class="l">Grad, Name</th><th class="l">Mittel</th><th>St</th><th>Mat</th><th>Mun</th><th class="l">Bemerkung</th></tr>` +
    s.ps.map(p => `<tr><td class="l">${esc(p.funktion)}</td><td class="l">${esc([p.grad, p.name].filter(Boolean).join(' '))}</td><td class="l">${esc(p.mittel)}</td>${pCell(pSt(p))}${mCell(p.mat)}${mCell(p.mun)}<td class="wrap">${esc(p.bem)}</td></tr>`).join('') + '</table>' +
    `<div class="legend-print"><b>${s.ef}/${s.best} einsatzfähig</b> ${ampDot(s.amp)} · ${bad.length ? 'Systeme: ' + bad.map(([t, v]) => esc(t) + ' ' + (v === 'ausgefallen' ? '✗' : '!')).join(', ') : 'Systeme ok'} · St: ✓ einsatzfähig · A abwesend · V / V! verletzt (nicht) selbständig</div>`;
  const p1 = `<div class="page a4">${pageHead(title, who, 1, 2)}
    <div class="cols flex1">
      <div class="col" style="width:100mm">
        ${box('Absicht Kp Kdt', aufHTML(auf(a => a.art === 'Absicht' && a.von === 'kp')), 'flex:1')}
        ${box('Absicht Zfhr', aufHTML(auf(a => a.art === 'Absicht' && a.von === z.id)), 'flex:1')}
        ${box('Erhaltener Auftrag', aufHTML(auf(a => a.art === 'Auftrag' && a.an === g.id)), 'flex:1.1')}
        ${box('Besondere Anordnungen', besHTML(bes, { showFrom: true }, x => mine.has(x.element)), 'flex:1')}
      </div>
      <div class="col flex1">
        <div class="sec" style="margin-top:0">Zeitplan <small>${esc(fmtDay(day))}</small></div>${zp}
        <div class="sec">Status Gruppe</div>${stt}
        ${box('Kroki', '', 'flex:1;min-height:12mm')}
      </div>
    </div></div>`;
  const items = lageFor('gr', { z, g });
  const p2 = inFrame(z, () => `<div class="page a4">${pageHead(title, who, 2, 2)}
    <div class="cols flex1">
      <div class="col" style="width:165mm"><div class="map-frame flex1">${mapSVG(items, { style: 'width:100%;height:100%', view: zugView(z) })}</div></div>
      <div class="col flex1">
        <div class="sec" style="margin-top:0">Lageliste</div>${lageSplit(items, { noSrc: true })}
        <div class="sec">Meldung Lagebild <small>Zeit: ________</small></div>
        <div class="form-lines">
          <div><span class="ck"></span>Auftrag erfüllt &nbsp; <span class="ck"></span>Auftrag nicht mehr erfüllbar</div>
          <div class="fh" style="color:var(--rot)">ROT</div>
          <div class="fl"><b>Stellungsraum:</b></div><div class="fl"><b>Anzahl:</b></div><div class="fl"><b>Mittel:</b></div><div class="fl"><b>Tätigkeit:</b></div>
          <div class="fh" style="color:var(--blau)">BLAU</div>
          <div class="fl"><b>Stellungsraum:</b></div><div class="fl"><b>Feuerraum:</b></div><div class="fl"><b>Tätigkeit:</b></div><div class="fl"><b>Status:</b></div>
          <div class="fh">ANTRÄGE <span style="font-weight:400">(Standort / Identifikation / Zeit)</span></div>
          <div class="fl"><b>Transport Vdt</b> (liegend / sitzend):</div><div class="fl"><b>Transport Gef:</b></div><div class="fl"><b>Transport Gr:</b></div><div class="fl"><b>Nachschub Mun/Mat:</b></div><div class="fl"><b>Verstärkung:</b></div>
        </div>
      </div>
    </div></div>`);
  return p1 + p2;
}
/* Wochenarbeitsplan: zu druckende Tage (07.12.2026), D.meta.wkDays = Tages-Index 0 (Mo) … 6 (So) */
const wkSel = () => { const s = (D.meta.wkDays || []).filter(i => i >= 0 && i < 7); return s.length ? s : [0, 1, 2, 3, 4, 5, 6]; };
function pagesWeek() {
  const mo = mondayOf(D.meta.tag);
  const sel = wkSel(), days = [0, 1, 2, 3, 4, 5, 6].filter(i => sel.includes(i)).map(i => addDays(mo, i));
  // immer eine Seite A3: kompakte Zeilen (3,4 mm), leere Nebenzeilen weggelassen, Tag im Zeitkopf, keine Skalierung
  return `<div class="page a3">${pageHead('Wochenplan Kp', 'Woche ' + fmtDayShort(mo) + '–' + fmtDayShort(addDays(mo, 6)) + addDays(mo, 6).slice(0, 4), 1, 1)}
    <div class="wk-fit"><div class="wk-in">${days.map((d, i) => `<div class="wk-day${i ? '' : ' first'}">` + synchroHTML(rowsWeek(d).filter((r, ri) => ri <= D.zuege.length - (UOS ? 1 : 0) || r.items.length), { lane: 3.4, noTime: true, headLabel: fmtDay(d).split(',')[0].slice(0, 2) + ' ' + fmtDayShort(d), half: false }) + '</div>').join('')}${smLegend()}</div></div></div>`;
}

/* ===================== Oberfläche ===================== */
const DRUCK = [['p-kp', 'Tagesbefehl'], ['p-zug', 'Zfhr'], ['p-gr', 'Grfhr'], ['p-woche', 'Wochenarbeitsplan']];
function grMenu(open) { document.body.classList.toggle('gr-open', open); const g = $('#gr-burger'); if (g) g.textContent = open ? '✕' : '☰'; }
document.addEventListener('click', ev => {
  const t = ev.target; if (!t.closest) return;
  if (t.closest('#gr-burger')) { grMenu(!document.body.classList.contains('gr-open')); return; }
  if (t.closest('#gr-tabs [data-gtab]')) { grMenu(false); }
}, true);
function renderTabs() {
  if (UOS && currentTab === 'ausbildung') currentTab = 'lektionen';
  if (!UOS && currentTab === 'lektionen') currentTab = 'pend';
  if (!isKp() && (currentTab === 'p-kp' || currentTab === 'p-woche' || currentTab === 'p-zug' || currentTab === 'p-gr')) currentTab = 'p-zfhr';
  if (isKp() && (currentTab === 'p-zfhr' || currentTab === 'p-zug' || currentTab === 'p-gr')) currentTab = 'p-kp';
  const dr = DRUCK.filter(([k]) => isKp() && (k === 'p-kp' || k === 'p-woche'));
  $('#druck-menu').innerHTML = '<div class="dm-t">Druckansicht</div>' + dr.map(([k, l]) => `<button data-druckview="${k}" class="${k === currentTab ? 'on' : ''}">${l}</button>`).join('');
  $('#btn-druckmenu').classList.toggle('on', currentTab.startsWith('p-'));
}
function renderHeader() {
  uosRole();
  const bn = $('#btn-new'); if (bn) bn.hidden = !isAdm();
  { const rs0 = $('#role-sel'); if (rs0 && UOS) rs0.hidden = true; }
  [['verband', D.meta.verband]].forEach(([k, v]) => { const i = $('#hm-' + k); if (!i) return; i.disabled = !isAdm(); if (document.activeElement !== i) i.value = v ?? ''; i.style.width = Math.max(k === 'version' ? 3 : 4, String(i.value).length + 1) + 'ch'; });
  { const rb = $('#mm-role'); if (rb) { rb.hidden = UOS; rb.textContent = 'Rolle: ' + roleName(); } }
  $('#hdr-tag').value = D.meta.tag; { const dl = $('#hdr-day'); if (dl) dl.textContent = fmtDay(D.meta.tag).split(',')[0].slice(0, 2) + ' ' + fmtDayShort(D.meta.tag); }
}
// Seitentitel auf die Linie der seitenweiten Bedienelemente (Auswahl, Zahnrad) setzen
function titleRow(v) {
  const c = v.querySelector(':scope > .card'); if (!c) return;
  const h = c.firstElementChild, seg = h && h.nextElementSibling && h.nextElementSibling.classList.contains('gl-seg') ? h.nextElementSibling : null, bar = seg ? seg.nextElementSibling : h && h.nextElementSibling;
  if (!h || h.tagName !== 'H2' || !bar || !(bar.classList.contains('toolbar') || bar.classList.contains('gl-bm'))) return;
  h.classList.add('pg-tit'); bar.classList.add('tit-row'); bar.prepend(h);
  const sp = document.createElement('span'); sp.className = 'tit-sp'; h.after(sp); if (seg) h.after(seg);
}
function render() {
  uosRole();
  if (!GR_MODE) { try { glAuto(); } catch (e) {} }
  if (GR_MODE) return grRender();
  if (D.geo && D.meta && !D.meta.geoBir) { D.meta.geoBir = 1; const g = D.geo; if (Math.abs(g.e - 2675000) < 400 && Math.abs(g.n - 1245640) < 400 && g.w === 2500) {
      const nb = Object.assign({}, g, BM_GEO_DEF(), { layer: g.layer }), ob = geoBox(g), C = D.meta.rasterCols || 20, Rr = D.meta.rasterRows || 20, cs = nb.w / C, nbx = geoBox(nb);
      (D.termine || []).forEach(x => { if (x.lat != null) return; const s = String(x.ort || ''), m = /\b([A-Za-z])\s?(\d{1,2})\b/.exec(s); if (!m) return; const f = parseFeld(m[1] + m[2]); if (!f || f.c >= C || f.r >= Rr) return;
        const E = ob.emin + (f.c + .5) * g.w / C, N = ob.nmax - (f.r + .5) * g.h / Rr, c = Math.floor((E - nbx.emin) / cs), r = Math.floor((nbx.nmax - N) / cs); if (c < 0 || r < 0) return;
        x.ort = s.slice(0, m.index) + colLetter(c) + (r + 1) + s.slice(m.index + m[0].length); stamp(x); });
      setGeo(nb); return; } }
  if (D.geo && D.meta && !geoOk(D.geo)) { setGeo(Object.assign({}, D.geo)); return; }
  _elCache = null;
  try { syncAutoPend(); } catch (e) {}
  if (currentTab === 'kader' && !isBMr()) currentTab = 'pend';
  if (currentTab === 'systeme') { currentTab = 'verband'; ui.glMode = 'status'; }
  document.body.classList.toggle('lage-fs', currentTab === 'pend' && !ui.fuPend);
  renderTabs(); renderHeader();
  const v = $('#view');
  const fn = { 'p-zfhr': viewPrint, pend: () => '', verband: viewGlied, systeme: viewGlied, ausbildung: viewAusbildung, lektionen: () => '', kader: viewKader, befehl: viewAktion, aktion: viewAktion, termine: viewTermine, uebung: viewUebung, rapport: viewRapport, auftraege: () => '', lage: () => '', antraege: () => '', 'p-kp': viewPrint, 'p-zug': viewPrint, 'p-gr': viewPrint, 'p-woche': viewPrint }[currentTab];
  const cw = v.querySelector('.cal-wrap'), sx = cw ? cw.scrollLeft : 0;
  if (window.fkEmbed) fkEmbed(null);
  v.innerHTML = fn();
  if (BM) titleRow(v);
  const cw2 = v.querySelector('.cal-wrap'); if (cw2) cw2.scrollLeft = sx;
  v.querySelectorAll(':scope > details.karte-set').forEach(d => { d.style.marginTop = '14px'; v.appendChild(d); }); // Einstellungen ans Seitenende
  if (currentTab.startsWith('p-')) { afterPrintRender(); updateMapScales(); }
  // Verlinkung zur Karte (Lage + Status + Zeitleiste)
  if (['verband', 'ausbildung', 'kader'].includes(currentTab)) { const h = v.querySelector('h2'); if (h) h.insertAdjacentHTML('afterend', `<button class="small fk-go" data-fkgo="" title="Führung: Karte mit Status und Zeitleiste">${FK_IC}<span>Führung</span></button>`); }
  if (currentTab === 'lage') { const mt = v.querySelector('.map-tools'); if (mt) mt.insertAdjacentHTML('afterbegin', `<button class="map-ic" data-fkgo="" title="Karte mit Zeitleiste und Status">${FK_IC}</button><span class="map-sep"></span>`); }
  if (currentTab === 'befehl') befGrow(v);
  apMount(v);
  if (currentTab === 'termine') calMoreObs(v);
  if (typeof FK !== 'undefined') FK.view(currentTab === 'pend' && !ui.fuPend);
}
const FK_IC = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-4px"><path d="M3 6l6-2 6 2 6-2v10M3 6v14l6-2 6 2M9 4v14M15 6v6"/><circle cx="18" cy="18" r="3.2"/><path d="M18 16.5V18l1 .8"/></svg>';

/* ---- generischer Tabelleneditor ---- */
function sel(val, options, attrs) {
  return `<select ${attrs}>${options.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}"${String(v) === String(val ?? '') ? ' selected' : ''}>${esc(l)}</option>`; }).join('')}</select>`;
}
function roText(c, r) {
  const v = r[c.key];
  if (c.type === 'html') return c.key === 'sigcol' ? sigIcon(r.sig, r.partei, 28) : '';
  if (c.key === 'partei') return esc(P_LABEL[v] || v || '');
  if (c.elem) return esc(v === '' || v == null ? 'alle' : el(v).name);
  if (c.type === 'checkbox') return v !== false ? '✓' : '';
  if (c.type === 'date') return esc(fmtDayShort(v || ''));
  if (c.type === 'datetime-local') return esc(fmtDT(v));
  if (c.type === 'textarea') return nl(v);
  return esc(v);
}
function editTable(name, rows, cols, opt = {}) {
  const head = cols.map(c => `<th style="${c.w ? 'width:' + c.w : ''}">${esc(c.label)}</th>`).join('') + '<th></th>';
  const body = rows.map(r => { const ok = canEdit(name, r); return `<tr data-id="${esc(r.id)}" class="${opt.rowClass ? opt.rowClass(r) : ''}${ok ? '' : ' ro'}">` + cols.map(c => {
    const a = `data-tbl="${name}" data-id="${esc(r.id)}" data-key="${c.key}"`;
    let inp;
    if (!ok) inp = `<span class="rotext">${roText(c, r)}</span>`;
    else if (c.type === 'select') inp = sel(r[c.key], typeof c.options === 'function' ? c.options(r) : c.options, a);
    else if (c.type === 'textarea') inp = `<textarea rows="2" ${a}>${esc(r[c.key])}</textarea>`;
    else if (c.type === 'checkbox') inp = `<input type="checkbox" ${a} ${r[c.key] !== false ? 'checked' : ''}>`;
    else if (c.type === 'html') inp = c.html(r);
    else inp = `<input type="${c.type || 'text'}" ${a} value="${esc(r[c.key])}" ${c.ph ? 'placeholder="' + esc(c.ph) + '"' : ''}>`;
    return `<td data-l="${esc(c.label)}" class="ed-${c.type || 'text'}">${inp}</td>`;
  }).join('') + `<td class="del">${ok ? `<button class="small danger" data-del="${name}" data-id="${esc(r.id)}" title="Zeile löschen">✕</button>` : '<span title="nur lesen" class="lock">🔒</span>'}</td></tr>`; }).join('');
  return `<div class="tbl-wrap"><table class="ed"><tr>${head}</tr>${body}</table></div>`;
}
const TABLES = { pend: () => D.pend, termine: () => D.termine, auftraege: () => D.auftraege, lage: () => D.lage, linien: () => D.linien, antraege: () => D.antraege, personen: () => D.personen };

/* ---- Einstellungen ---- */

/* ---- Verband & Personal ---- */
function viewGlied() {
  /* Gliederung und Status zusammengeführt (10.12.2026, Variante C): Ringe sind der Einstieg, Antippen öffnet die Gliederung */
  ui.glMode = 'status'; fnSync(); const h = viewSysteme(), fs = document.body.classList.contains('fk-full');
  return h.replace(/<h2([^>]*)>Statusübersicht<\/h2>/, (m, a) => `<h2${a}>${fs ? 'Status' : 'Kraft'}</h2>`);
}
const egChev = op => `<svg class="eg-chev${op ? ' op' : ''}" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>`;
/* Gliederung-Bausteine (10.12.2026, Variante C: Gliederung im Status) */
const glKdo = () => { const kd = isAdm() ? '' : ' disabled'; return `<div class="zug-card kdo-c"><div class="zh"><b>Kp Kdo</b><input data-meta="verband" value="${esc(D.meta.verband || '')}" placeholder="Verband" title="Verband"${kd}><label class="zl"><span>Kdt</span><input data-meta="kdt" value="${esc(D.meta.kdt || '')}" placeholder="Name Vorname" title="Kp Kdt"${kd}></label><label class="zl"><span>${STV_LBL}</span><input data-meta="kdtStv" value="${esc(D.meta.kdtStv || '')}" placeholder="Name Vorname" title="Kp Kdt Stv"${kd}></label></div></div>`; };
const glZh = z => { const kd = isAdm() ? '' : ' disabled'; return `<div class="zh"><b>Zug</b><span class="zn-r"><input data-zug="${z.id}" data-k="name" value="${esc(z.name)}" style="width:130px"${kd}>${isAdm() && !UOS ? `<button class="small danger" data-delzug="${z.id}" title="Zug löschen">✕</button>` : ''}</span><label class="zl"><span>Zfhr</span><input data-zug="${z.id}" data-k="fuehrer" value="${esc(z.fuehrer)}" placeholder="Name Vorname" style="width:180px"></label><label class="zl"><span>${STV_LBL}</span><input data-zug="${z.id}" data-k="stv" value="${esc(z.stv || '')}" placeholder="Name Vorname" style="width:180px"></label>${kkBtn('kkz', z.id, 'Kompetenzen ' + esc(z.name))}${UOS ? `<label class="zl"><span>Fz</span><input data-zug="${z.id}" data-k="fz" value="${esc(z.fz || '')}" placeholder="Fahrzeuge der Klasse" style="width:180px"></label>` : ''}
      </div>`; };
const glGr = g => { const kd = isAdm() ? '' : ' disabled'; const mem = D.personen.filter(p => p.gruppeId === g.id); const ed = inZug(g.id); const ro = ed ? '' : ' disabled';
        return `<div class="gr-item" data-egg="${g.id}"><div class="gr-h">${isAdm() ? `<span class="eg-grip" data-egdrag="g" data-id="${g.id}" title="Gruppe in einen anderen Zug ziehen">⠿</span>` : ''}<input data-gr="${g.id}" data-k="name" value="${esc(g.name)}"${kd}>${kkBtn('kkg', g.id, 'Kompetenzen ' + esc(g.name))}${UOS ? `</div><div class="gr-h"><input data-gr="${g.id}" data-k="fz" value="${esc(g.fz || '')}" placeholder="Fz der Gruppe" title="Fahrzeug der Gruppe" style="flex:1">` : ''}${isAdm() ? `<button class="small danger" data-delgr="${g.id}" title="Gruppe löschen">✕</button>` : ''}</div>
        <div class="gr-mem" data-egm="${g.id}"><div class="gm-h gm-s"><span>Grad</span><span>Name</span><span>Funktion</span><span>Gesundheit</span><span></span><span></span><span></span></div>${mem.map(m => `<div class="gm-r gm-s${pEf(m) ? '' : ' gm-x'}" data-egp="${esc(m.id)}">${ed ? `<span class="eg-grip" data-egdrag="p" data-id="${esc(m.id)}" title="In eine andere Gruppe ziehen">⠿</span>` : ''}${gmPers(m, ro)}${gsBtns(m, ro)}${abwBtn(m)}${miBtn(m.id, m)}${ed ? `<button class="small danger" data-del="personen" data-id="${esc(m.id)}" title="Mitglied entfernen">✕</button>` : '<span></span>'}</div>${gmMi(m, !ed)}`).join('')}${gmFz(g.id, ed)}
        ${ed ? `<button class="ic-add small" data-addmember="${g.id}" title="Mitglied hinzufügen">+</button><button class="small fz-add" data-addfz="${g.id}" title="Fahrzeug hinzufügen">+ ${lstIco('B2')}</button>` : ''} <span class="gm-n" title="${mem.length} Mitglieder"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/></svg>${mem.length}</span></div>${miGl(g.id)}</div>`; };



/* ---- Synchromatrix: zusätzliche Verbände / Detachemente ---- */
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('button'); if (!b || !b.closest('#view')) return;
  const ext = () => (D.meta.extern = extList().slice());
  if (b.dataset.extadd) { const n = prompt('Name der zusätzlichen Zeile (Verband oder Detachement), z.B. «Det Log», «Nachbarkompanie», «Instruktoren»:', ''); if (!n || !n.trim()) return;
    ext().push(Object.assign({ id: 'ex' + uid(), name: n.trim() }, /^\d{4}-/.test(b.dataset.extadd) ? { tag: b.dataset.extadd } : {})); D.meta.upd = nowISO(); _elCache = null; touch(); render(); return; }
  if (b.dataset.extren) { const x = extList().find(y => y.id === b.dataset.extren); if (!x) return; const n = prompt('Neuer Name:', x.name); if (!n || !n.trim()) return;
    D.meta.extern = extList().map(y => y.id === x.id ? Object.assign({}, y, { name: n.trim() }) : y); D.meta.upd = nowISO(); _elCache = null; touch(); render(); return; }
  if (b.dataset.extdel) { const x = extList().find(y => y.id === b.dataset.extdel); if (!x) return; const tm = D.termine.filter(t => t.element === x.id);
    if (!confirm('Zeile «' + x.name + '» entfernen?' + (tm.length ? '\n\n' + tm.length + ' Termin' + (tm.length > 1 ? 'e' : '') + ' dieser Zeile werden ebenfalls gelöscht.' : ''))) return;
    const now = nowISO(); tm.forEach(t => { D.tomb[t.id] = now; }); D.termine = D.termine.filter(t => t.element !== x.id);
    D.meta.extern = extList().filter(y => y.id !== x.id); D.meta.upd = now; _elCache = null; touch(); render(); return; }
});


/* ---- Varianten der Einsatzgliederung: mehrere benannte Gliederungen, pro Phase (Datum von–bis) eine aktiv ---- */
const glAll = () => { if (!D.glStore) D.glStore = []; if (!D.meta.glAktiv || !D.glStore.some(g => g.id === D.meta.glAktiv)) {
    const id = D.meta.glAktiv || 'glMain'; if (!D.glStore.some(g => g.id === id)) D.glStore.unshift({ id, name: 'Grundgliederung', von: '', bis: '', upd: nowISO(), by: ROLE }); D.meta.glAktiv = id; }
  return D.glStore; };
const glCur = () => glAll().find(g => g.id === D.meta.glAktiv);
const glPhase = g => g.von || g.bis ? (g.von ? fmtDayShort(g.von) : '…') + '–' + (g.bis ? fmtDayShort(g.bis) : '…') : 'ohne Phase';
function glSnapshot() { const c = glCur(); c.zuege = clone(D.zuege); c.personen = clone(D.personen); c.systeme = clone(D.systeme); stamp(c); }
function glSwitch(id) {
  const tgt = glAll().find(g => g.id === id); if (!tgt || id === D.meta.glAktiv) return false;
  glSnapshot();
  if (!tgt.zuege) { tgt.zuege = clone(D.zuege); tgt.personen = clone(D.personen); tgt.systeme = clone(D.systeme); }
  const now = nowISO(), keepZ = new Set(tgt.zuege.map(z => z.id)), keepP = new Set(tgt.personen.map(x => x.id)), keepS = new Set(Object.keys(tgt.systeme || {}));
  // was in der Zielvariante fehlt, wird auf anderen Geräten beim Abgleich ebenfalls entfernt
  D.zuege.forEach(z => { if (!keepZ.has(z.id)) D.tomb[z.id] = now; }); D.personen.forEach(x => { if (!keepP.has(x.id)) D.tomb[x.id] = now; });
  Object.keys(D.systeme || {}).forEach(k => { if (!keepS.has(k)) D.tomb[k] = now; });
  D.zuege = clone(tgt.zuege).map(z => Object.assign(z, { upd: now })); D.personen = clone(tgt.personen).map(x => Object.assign(x, { upd: now }));
  D.systeme = clone(tgt.systeme || {}); Object.values(D.systeme).forEach(v => { if (v) v.upd = now; });
  D.meta.glAktiv = id; D.meta.upd = now; _elCache = null; touch(); return true;
}
/* gültige Gliederung an einem Tag: engste Phase, sonst die aktive (ohne Phase) bzw. die Grundgliederung */
function glFor(t) { const L = glAll(), hit = L.filter(g => (g.von || g.bis) && (!g.von || g.von <= t) && (!g.bis || t <= g.bis)).sort((a, b) => ((a.bis || '9999') < (b.bis || '9999') ? -1 : 1))[0];
  if (hit) return hit; const c = glCur(); return !c.von && !c.bis ? c : L.find(g => !g.von && !g.bis) || c; }
/* Zeitplan: Züge der an diesem Tag gültigen Gliederung (null = aktive) */
const glZFor = d => { if (!D.glStore || D.glStore.length < 2) return null; const g = glFor(d); return g.id === D.meta.glAktiv || !g.zuege ? null : g.zuege; };
function glAuto() {
  (D.glStore || []).forEach(g => { const tm = g.ap && D.termine.find(x => x.id === g.ap); if (tm && tm.datum && (g.von !== tm.datum || g.bis !== tm.datum)) { g.von = g.bis = tm.datum; stamp(g); } });
  if (ui.glTag === D.meta.tag) return; ui.glTag = D.meta.tag;
  const t = D.meta.tag, g = glFor(t);
  if (g.id !== D.meta.glAktiv) { glSwitch(g.id); if (g.von || g.bis) ui.glMsg = { tag: t, txt: 'Gliederung «' + g.name + '» für ' + fmtDayShort(t) + ' aktiviert (Phase ' + glPhase(g) + ').' }; }
}
/* Phasen-Gliederung aus der Planentwicklung: Kopie der Grundgliederung, gilt am Tag des Auftrags */
function apGl(t) {
  let g = glAll().find(x => x.ap === t.id);
  if (!g) { const b = glAll().find(x => !x.von && !x.bis) || glCur(); glSwitch(b.id); glSnapshot();
    g = NEW({ id: 'gl' + uid(), name: t.taetigkeit || t.kategorie || 'Phase', von: t.datum || '', bis: t.datum || '', ap: t.id, zuege: clone(D.zuege), personen: clone(D.personen), systeme: clone(D.systeme) }); D.glStore.push(g); }
  if (t.datum) D.meta.tag = ui.glTag = t.datum; glSwitch(g.id); touch();
  ui.apRet = true; ui.glMsg = null; currentTab = 'verband'; ui.glMode = 'status'; render(); window.scrollTo(0, 0);
}
const GL_CAL = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
document.addEventListener('click', ev => { if (!(ev.target.closest && ev.target.closest('[data-glph0]')) || !isAdm()) return; const c = glCur(); delete c.von; delete c.bis; stamp(c); D.meta.upd = nowISO(); touch(); render(); });
function glBar() {
  const L = glAll(), c = glCur(), ed = isAdm(), msg = ui.glMsg && ui.glMsg.tag === D.meta.tag ? ui.glMsg.txt : '';
  if (!ed) return `<p class="hint">Gliederung: <b>${esc(c.name)}</b> (${esc(glPhase(c))})</p>`;
  if (BM) _pgSet.gl = { title: 'Gliederung bearbeiten', inner: `<label>Name <input data-glf="name" value="${esc(c.name)}"></label><label>&nbsp;<span style="display:flex;gap:6px"><button class="small" data-glnew="1">+ Variante (Kopie)</button>${L.length > 1 ? '<button class="small danger" data-gldel="1">Variante löschen</button>' : ''}</span></label>` };
  if (BM) return `<div class="gl-bm"><label>${sel(c.id, L.map(g => [g.id, g.name]), 'data-glsel="1"')}</label><span class="gl-ph"><button type="button" class="gl-dd${c.von || c.bis ? '' : ' leer'}" data-dpk="gl:${esc(c.id)}" title="Gültigkeit von – bis">${GL_CAL}${c.von || c.bis ? esc(glPhase(c)) : ''}</button>${c.von || c.bis ? `<button type="button" class="gl-d0" data-glph0="1" title="ohne Gültigkeit">✕</button>` : ''}${ui.dpk === 'gl:' + c.id ? dpCal({ id: 'gl:' + c.id, datum: c.von || '', bisDatum: c.bis }) : ''}</span><button class="gl-add" data-glnew="1" title="Neue Gliederung"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></button>${pgTools('gl', '')}</div>${msg ? `<p class="hint gl-msg">${esc(msg)}</p>` : ''}`;
  return `<div class="gl-bar"><div class="gl-row"><label>${sel(c.id, L.map(g => [g.id, g.name + (g.von || g.bis ? ' · ' + glPhase(g) : '')]), 'data-glsel="1"')}</label>
      <label>Name <input data-glf="name" value="${esc(c.name)}" style="width:170px"></label>
      <label>Phase von <input type="date" data-glf="von" value="${esc(c.von || '')}"></label><label>bis <input type="date" data-glf="bis" value="${esc(c.bis || '')}"></label>
      <button class="small" data-glnew="1" title="Neue Variante als Kopie der aktuellen Gliederung (mit Personal)">+ Variante (Kopie)</button>${L.length > 1 ? '<button class="small danger" data-gldel="1">Variante löschen</button>' : ''}</div>
    ${L.length > 1 ? `<div class="gl-list">${L.slice().sort((a, b) => (a.von || '0') < (b.von || '0') ? -1 : 1).map(g => `<button class="gl-chip${g.id === c.id ? ' on' : ''}" data-glgo="${esc(g.id)}">${esc(g.name)} <small>${esc(glPhase(g))}</small></button>`).join('')}</div>` : ''}
    ${msg ? `<p class="hint gl-msg">${esc(msg)}</p>` : ''}
</div>`;
}
document.addEventListener('change', ev => {
  const t = ev.target; if (!t || !t.dataset || !t.closest('#view') || !isAdm()) return;
  if (t.dataset.glsel) { ui.glMsg = null; glSwitch(t.value); render(); return; }
  if (t.dataset.glf) { const c = glCur(); c[t.dataset.glf] = t.value.trim ? t.value.trim() : t.value; if (t.dataset.glf === 'von' && c.von && (!c.bis || c.bis < c.von)) c.bis = addDays(c.von, 1); stamp(c); D.meta.upd = nowISO(); touch(); render(); return; }
});
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('button'); if (!b || !b.closest('#view') || !isAdm()) return;
  if (b.dataset.glgo) { ui.glMsg = null; glSwitch(b.dataset.glgo); render(); return; }
  if (b.dataset.glnew) { const n = prompt('Name der neuen Gliederung:', glCur().name + ' Kopie'); if (!n || !n.trim()) return;
    glSnapshot(); const g = NEW({ id: 'gl' + uid(), name: n.trim(), von: '', bis: '', zuege: clone(D.zuege), personen: clone(D.personen), systeme: clone(D.systeme) }); D.glStore.push(g);
    glSwitch(g.id); ui.glMsg = null; render(); return; }
  if (b.dataset.gldel) { const c = glCur(), L = glAll(); if (L.length < 2) return;
    if (!confirm('Variante «' + c.name + '» löschen? Es wird auf eine andere Variante gewechselt.')) return;
    const other = L.find(g => g.id !== c.id); glSwitch(other.id); D.tomb[c.id] = nowISO(); D.glStore = D.glStore.filter(g => g.id !== c.id); touch(); render(); return; }
});
/* ---- BM: Kaderselektion = Anwärtergespräch 1 pro AdA (Formular Seite 1), Will/Kann-Matrix, Prioritäten, Liste für Gespräch 2 ---- */
const KA_PRIO = { 1: ['will & kann', '#c5e0b4'], 2: ['kann & will nicht', '#fbd5b5'], 3: ['will & kann nicht', '#f8cbad'], 4: ['will nicht & kann nicht', '#e6b9b8'] };
const KA_LISTE = [['', 'automatisch'], ['p1', 'Prio 1 – 2. Gespräch fix'], ['p2', 'Prio 2 – 2. Gespräch, wenn zu wenig Prio 1'], ['str', 'Streichen']];
const kaId = pid => 'ks|' + pid;
const kaGet = pid => (D.kader || []).find(x => x.id === kaId(pid));
const kaHas = r => !!r && r.will != null && r.will !== '' && r.kann != null && r.kann !== '';
const kaPrio = r => !kaHas(r) ? null : (+r.will >= 50 ? (+r.kann >= 50 ? 1 : 3) : (+r.kann >= 50 ? 2 : 4));
const kaListe = r => { if (!r) return ''; if (r.liste) return r.liste; const p = kaPrio(r); return p === 1 ? 'p1' : p === 2 ? 'p2' : p ? 'str' : ''; };
const kaDone = r => !!(r && r.g1);
function kaPeople(f) {
  const out = [];
  D.zuege.forEach(z => { if (f.zug !== 'all' && z.id !== f.zug) return; z.gruppen.forEach(g => { if (f.gr !== 'all' && g.id !== f.gr) return;
    D.personen.filter(p => p.gruppeId === g.id && (f.grfhr || !isGrfhr(p))).forEach(p => out.push({ p, z, g, r: kaGet(p.id) })); }); });
  return out;
}
function kaMatrix(pid, r, big) {
  const W = big ? 220 : 200, P = 18, S = W - 2 * P, h = S / 2;
  const q = (x, y, c, t) => `<rect x="${P + x}" y="${P + y}" width="${h - 2}" height="${h - 2}" rx="4" fill="${c}"/><text x="${P + x + h / 2 - 1}" y="${P + y + h / 2 + 4}" text-anchor="middle" font-size="11" fill="#444">${t}</text>`;
  let dot = '';
  if (kaHas(r)) { const x = P + (+r.kann) / 100 * S, y = P + (1 - (+r.will) / 100) * S; dot = `<circle cx="${x}" cy="${y}" r="7" fill="#1d1d1d" stroke="#fff" stroke-width="2"/>`; }
  return `<svg class="ka-mx" data-kamx="${esc(pid)}" viewBox="0 0 ${W} ${W}" width="${W}" height="${W}" role="img" aria-label="Will-Kann-Matrix">
    ${q(h + 1, 1, KA_PRIO[1][1], 'Prio 1')}${q(h + 1, h + 1, KA_PRIO[2][1], 'Prio 2')}${q(1, 1, KA_PRIO[3][1], 'Prio 3')}${q(1, h + 1, KA_PRIO[4][1], 'Prio 4')}
    <line x1="${P}" y1="${P + S}" x2="${P + S}" y2="${P + S}" stroke="#333" stroke-width="1.5"/><line x1="${P}" y1="${P}" x2="${P}" y2="${P + S}" stroke="#333" stroke-width="1.5"/>
    <line x1="${P + h}" y1="${P}" x2="${P + h}" y2="${P + S}" stroke="#333" stroke-dasharray="5 4"/><line x1="${P}" y1="${P + h}" x2="${P + S}" y2="${P + h}" stroke="#333" stroke-dasharray="5 4"/>
    <text x="${P + 2}" y="${P - 5}" font-size="10" font-weight="700">WILL</text><text x="${P + S}" y="${W - 3}" font-size="10" font-weight="700" text-anchor="end">KANN</text>${dot}</svg>`;
}
const kaBadge = r => { const p = kaPrio(r); return p ? `<span class="ka-prio" style="background:${KA_PRIO[p][1]}">Prio ${p} · ${KA_PRIO[p][0]}</span>` : ''; };
/* ---- Einsatzgliederung: Ziehen & Ablegen (Maus und Finger) – Soldaten zwischen Gruppen, Gruppen zwischen Zügen ---- */
(function () {
  let st = null;
  const clear = () => document.querySelectorAll('.eg-tgt,.eg-before').forEach(e => e.classList.remove('eg-tgt', 'eg-before'));
  const target = (x, y) => {
    const el = document.elementFromPoint(x, y); if (!el) return null;
    if (st.kind === 'p') {
      const m = el.closest('[data-egm]') || (el.closest('[data-egg]') || { querySelector: () => null }).querySelector('[data-egm]'); if (!m || !inZug(m.dataset.egm)) return null;
      const rows = [...m.querySelectorAll('[data-egp]')].filter(r => r.dataset.egp !== st.id);
      const bef = rows.find(r => { const b = r.getBoundingClientRect(); return y < b.top + b.height / 2; });
      return { box: m, gid: m.dataset.egm, before: bef ? bef.dataset.egp : null, befEl: bef };
    }
    const l = el.closest('[data-egz]'); if (!l) return null;
    const its = [...l.querySelectorAll(':scope>[data-egg]')].filter(r => r.dataset.egg !== st.id);
    const vert = getComputedStyle(l).flexDirection.startsWith('column') || l.closest('.zug-cols');
    const bef = its.find(r => { const b = r.getBoundingClientRect(); return vert ? y < b.top + b.height / 2 : (y < b.bottom && x < b.left + b.width / 2) || y < b.top; });
    return { box: l, zid: l.dataset.egz, before: bef ? bef.dataset.egg : null, befEl: bef };
  };
  document.addEventListener('pointerdown', ev => {
    const g = ev.target.closest && ev.target.closest('.eg-grip'); if (!g || !g.closest('#view')) return;
    ev.preventDefault();
    const kind = g.dataset.egdrag, id = g.dataset.id, src = kind === 'p' ? g.closest('[data-egp]') : g.closest('[data-egg]');
    let label = '';
    if (kind === 'p') { const p = D.personen.find(x => x.id === id); label = p ? ((p.grad ? p.grad + ' ' : '') + (p.name || p.funktion || 'Soldat')) : ''; }
    else { const r = grOf(id); label = r ? 'Gruppe ' + r.g.name : ''; }
    const gh = document.createElement('div'); gh.className = 'eg-ghost'; gh.textContent = '⠿ ' + label; document.body.appendChild(gh);
    src.classList.add('eg-src');
    st = { kind, id, src, gh, pid: ev.pointerId, t: null };
    const mv = e => { if (e.pointerId !== st.pid) return; e.preventDefault(); gh.style.left = (e.clientX + 12) + 'px'; gh.style.top = (e.clientY - 10) + 'px';
      if (e.clientY < 50) scrollBy(0, -14); else if (e.clientY > innerHeight - 50) scrollBy(0, 14);
      clear(); st.t = target(e.clientX, e.clientY); if (st.t) { st.t.box.classList.add('eg-tgt'); if (st.t.befEl) st.t.befEl.classList.add('eg-before'); } };
    const up = e => { if (e.pointerId !== st.pid) return; document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
      clear(); gh.remove(); src.classList.remove('eg-src'); const t = e.type === 'pointerup' ? target(e.clientX, e.clientY) : null; const s0 = st; st = null; if (t) egDrop(s0, t); };
    mv(ev);
    document.addEventListener('pointermove', mv, { passive: false }); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  });
})();
function egDrop(s0, t) {
  if (s0.kind === 'p') {
    const i = D.personen.findIndex(x => x.id === s0.id); if (i < 0) return; const p = D.personen[i];
    if (!inZug(p.gruppeId) || !inZug(t.gid)) return;
    D.personen.splice(i, 1);
    let j = t.before ? D.personen.findIndex(x => x.id === t.before) : -1;
    if (j < 0) { const k = D.personen.map(x => x.gruppeId).lastIndexOf(t.gid); j = k < 0 ? D.personen.length : k + 1; }
    D.personen.splice(j, 0, p); p.gruppeId = t.gid; stamp(p);
  } else {
    if (!isAdm()) return; const r = grOf(s0.id), zt = D.zuege.find(z => z.id === t.zid); if (!r || !zt) return;
    r.z.gruppen.splice(r.z.gruppen.indexOf(r.g), 1);
    let j = t.before ? zt.gruppen.findIndex(g => g.id === t.before) : -1; if (j < 0) j = zt.gruppen.length;
    zt.gruppen.splice(j, 0, r.g); stamp(r.z); stamp(zt);
  }
  touch(); render();
}
function kaForm(x) {
  const r = x.r || {}, pid = x.p.id, A = k => `data-kaf="${k}" data-pid="${esc(pid)}"`;
  const radio = (k, v, l) => `<label class="ka-rb"><input type="radio" name="${k}-${esc(pid)}" value="${v}" ${A(k)}${(r[k] || '') === v ? ' checked' : ''}> ${l}</label>`;
  return `<div class="ka-form">
    <div class="ka-grid">
      <label>Datum Gespräch 1<input type="date" ${A('g1')} value="${esc(r.g1 || '')}"></label>
      <div><span class="ka-l">Zug</span><b>${esc(x.z.name)}</b> · ${esc(x.g.name)}${x.p.funktion ? ' · ' + esc(x.p.funktion) : ''}</div>
      <div><span class="ka-l">Strafregister / Vorstrafe</span>${radio('straf', 'ja', 'Ja')}${radio('straf', 'nein', 'Nein')}</div>
      <div class="ka-ausb"><span class="ka-l">Ausbildung</span>${radio('ausb', 'efz', 'Lehre EFZ')}${radio('ausb', 'eba', 'Lehre EBA')}${radio('ausb', 'mat', 'Matura')}
        <input ${A('ausbTxt')} value="${esc(r.ausbTxt || '')}" placeholder="Beruf / Richtung"><label class="ka-rb"><input type="checkbox" ${A('bm')}${r.bm ? ' checked' : ''}> mit BM</label></div>
    </div>
    <label class="ka-full">Tätigkeit unmittelbar nach dem Militärdienst / Zielsetzungen 3–5 Jahre<textarea rows="2" ${A('ziel')}>${esc(r.ziel || '')}</textarea></label>
    <div class="ka-mw"><div><span class="ka-l">Militärische Weiterbildung: in die Matrix tippen</span>${kaMatrix(pid, r)}<div class="ka-mxinfo">${kaBadge(r) || '<span class="hint" style="margin:0">noch nicht eingeschätzt</span>'}${kaHas(r) ? ` <button class="small" data-kaclr="${esc(pid)}">zurücksetzen</button>` : ''}</div></div>
      <label class="ka-bem">Bemerkungen<textarea rows="7" ${A('bem')}>${esc(r.bem || '')}</textarea></label></div>
    <div class="ka-grid"><label>Anwärterliste 1 ${sel(r.liste || '', KA_LISTE.map(([v, l]) => [v, v ? l : 'automatisch (' + ((KA_LISTE.find(o => o[0] === kaListe(Object.assign({}, r, { liste: '' }))) || ['', '–'])[1].split(' – ')[0]) + ')']), A('liste'))}</label>
      <label>Gesprächsführer<input list="ks-btr" ${A('wer')} value="${esc(r.wer || '')}" placeholder="Grad Name"></label></div>
  </div>`;
}
const kaTop = (b, pre = '') => { const f = ui.ka || {};
  const md = f.mode || 'liste', hm = f.hkmode || 'pool', cur = b === 'hk' ? 'k' : md;
  const S = [['liste', 'Gespräch', 'Gespräch 1'], ['prio', 'Liste', 'Anwärterliste 1'], ['g2', 'Gespräch', 'Gespräch 2'], ['rang', 'Liste', 'Anwärterliste 2'], ['k', 'Kader', 'Höhere Kader']];
  const sub = b === 'hk' ? `<div class="seg ka-dg">${[['pool', 'Pool'], ['rang', 'Rangliste']].map(([k, l]) => `<button${hm === k ? ' class="on"' : ''} data-hkmode="${k}">${l}</button>`).join('')}</div>` : '';
  return `<div class="toolbar ka-top">${pre}<div class="seg ka-bereich ka-steps">${S.map(([k, l, t], i) => `<button${cur === k ? ' class="on"' : ''} ${k === 'k' ? `data-hkmode="${hm}"` : `data-kamode="${k}"`} title="${t}"><i>${i + 1}</i><span>${l}</span></button>`).join('')}</div>${sub}${b === 'uof' ? `<button class="ka-gf${f.grfhr ? ' on' : ''}" data-kagf title="Grfhr ${f.grfhr ? 'ausblenden' : 'einblenden'}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 21V3"/><path d="M6 4h12l-3 4 3 4H6"/></svg></button>` : ''}<span style="flex:1"></span><div class="pg-tools"></div></div>`; };
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-kagf]'); if (!b) return; ev.preventDefault(); ui.ka.grfhr = !ui.ka.grfhr; render(); });
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-ktv],[data-kafoc],[data-kaback],[data-kast]'); if (!b) return; ev.preventDefault();
  if (b.dataset.ktv) { const s = b.closest('.kt-w').querySelector('select'); if (!s || s.value === b.dataset.ktv) return; s.value = b.dataset.ktv; s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); return; }
  const f = ui.ka || (ui.ka = { zug: 'all', gr: 'all', st: 'all', mode: 'liste', grfhr: false });
  if (b.dataset.kafoc != null) { const [z, g] = b.dataset.kafoc.split('|'); f.zug = z; f.gr = g || 'all'; }
  else if (b.dataset.kast) f.st = f.st === b.dataset.kast ? 'all' : b.dataset.kast;
  else { f.zug = 'all'; f.gr = 'all'; f.st = 'all'; }
  render(); window.scrollTo(0, 0); }, true);
function viewKader() {
  if (ui.ka && ui.ka.bereich === 'hk') return viewHK();
  const f = ui.ka || (ui.ka = { zug: 'all', gr: 'all', st: 'all', mode: 'liste', grfhr: false });
  const open = ui.kaOpen || (ui.kaOpen = new Set());
  const all = kaPeople(f), done = all.filter(x => kaDone(x.r)), offen = all.filter(x => !kaDone(x.r));
  const pc = n => done.filter(x => kaPrio(x.r) === n).length;
  const kaF = f.zug !== 'all' || f.gr !== 'all' || f.st !== 'all', kaZ = f.zug !== 'all' && zugOf(f.zug) ? zugOf(f.zug).name : '', kaG = f.gr !== 'all' ? (D.zuege.flatMap(z => z.gruppen).find(g => g.id === f.gr) || {}).name || '' : '';
  const kaC = [kaZ, kaG, f.st === 'done' ? 'gesprochen' : f.st === 'offen' ? 'offen' : ''].filter(Boolean).map(esc).join(' · ');
  let h = `<div class="card">${kaTop('uof', `${kaF ? '<button class="ak-back" data-kaback title="Alle"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>' : ''}${kaC ? `<small class="ak-crumb">${kaC}</small>` : ''}`)}
    <div class="ka-sum"><button class="ka-stb${f.st === 'done' ? ' on' : ''}" data-kast="done" title="gesprochen">✓ <b>${done.length}</b></button><span class="ka-bar"><i style="width:${all.length ? done.length / all.length * 100 : 0}%"></i></span><button class="ka-stb${f.st === 'offen' ? ' on' : ''}" data-kast="offen" title="offen">○ <b>${offen.length}</b></button>
      ${[1, 2, 3, 4].filter(n => pc(n)).map(n => `<span class="ka-prio ka-pd" style="background:${KA_PRIO[n][1]}" title="Prio ${n}">${pc(n)}</span>`).join('')}</div>
    <datalist id="ks-btr">${(D.meta.betreuer || []).map(b => `<option value="${esc(b)}">`).join('')}</datalist>`;
  if (!all.length) return h + emptyPg(GL_IC, 'data-emgl="1"', 'Gliederung') + '</div>';
  if (f.mode === 'prio') {
    const col = (title, color, arr) => `<div class="ka-col"><div class="ka-colh" style="background:${color}">${title} <b>${arr.length}</b></div>${arr.map(x => `<div class="ka-it"><a href="#" data-kago="${esc(x.p.id)}">${esc(nameNV(x.p))}</a><small>${esc(x.z.name + ' ' + x.g.name)}${x.r && x.r.liste ? ' · ' + esc(KA_LISTE.find(o => o[0] === x.r.liste)[1].split(' – ')[0]) : ''}</small></div>`).join('') || '<p class="hint">–</p>'}</div>`;
    h += `<div class="ka-cols">${[1, 2, 3, 4].map(n => col('Prio ' + n + ' · ' + KA_PRIO[n][0], KA_PRIO[n][1], done.filter(x => kaPrio(x.r) === n))).join('')}${col('Noch offen', '#eee', offen)}</div>`;
    return h + '</div>';
  }
  if (f.mode === 'g2') {
    const L = kaG2List(done);
    const nD = L.filter(x => x.r.g2erg).length;
    h += `${offen.length ? `<p class="ka-warn">${offen.length} Gespräche 1 offen</p>` : ''}
      <div class="ka-sum"><span><b>${nD}</b> von ${L.length} Gespräch 2 geführt</span><span class="ka-bar"><i style="width:${L.length ? nD / L.length * 100 : 0}%"></i></span>${Object.entries(KA_ERG).map(([k, [l, c]]) => `<span class="ka-prio" style="background:${c}">${l}: <b>${L.filter(x => x.r.g2erg === k).length}</b></span>`).join('')}
      <button class="small" data-kaprint="1">Liste drucken</button></div>`;
    if (!L.length) return h + '<p class="hint">Noch niemand auf Prio 1 oder 2.</p></div>';
    h += L.map(x => { const r = x.r, k = 'g2:' + x.p.id, lp = kaListe(r) === 'p1';
      return `<details class="ka-p${r.g2erg ? ' done' : ''}" data-kap="${esc(k)}"${open.has(k) ? ' open' : ''}><summary><span class="ka-st">${r.g2erg ? '✓' : '○'}</span>
        <span class="ka-prio" style="background:${lp ? KA_PRIO[1][1] : KA_PRIO[2][1]}">${lp ? 'Prio 1' : 'Prio 2'}</span><b>${esc(nameNV(x.p))}</b><small>${esc(x.z.name + ' · ' + x.g.name)}</small>
        ${r.g2erg ? `<span class="ka-prio" style="background:${KA_ERG[r.g2erg][1]}">${KA_ERG[r.g2erg][0]}</span>` : ''}<small class="ka-dt">${r.g2 ? esc(fmtDT(r.g2)) : 'kein Termin'}</small></summary>${open.has(k) ? kaForm2(x) : ''}</details>`; }).join('');
    return h + '</div>';
  }
  if (f.mode === 'rang') {
    const R = kaRang(done);
    h += `<div class="row-actions"><button class="small" data-karangprint="1">Anwärterliste 2 drucken</button></div>`;
    let n = 0;
    ['pos', 'mog'].forEach(e => { const arr = R.filter(x => x.r.g2erg === e);
      h += `<div class="rk-h" style="background:${KA_ERG[e][1]}">${KA_ERG[e][0]} <b>${arr.length}</b></div><ol class="rk-list" data-rk="${e}" start="${n + 1}">${arr.map(x => `<li class="rk-it" data-pid="${esc(x.p.id)}"><span class="rk-grip" title="ziehen zum Verschieben">⠿</span><span class="rk-nr">${++n}.</span><b>${esc(nameNV(x.p))}</b><small>${esc(x.z.name + ' · ' + x.g.name)}${x.r.g2bem ? ' · ' + esc(x.r.g2bem.slice(0, 80)) : ''}</small>
        <span class="rk-mv"><button class="small" data-rkmv="-1" data-pid="${esc(x.p.id)}" title="nach oben">▲</button><button class="small" data-rkmv="1" data-pid="${esc(x.p.id)}" title="nach unten">▼</button></span></li>`).join('') || '<li class="hint" style="list-style:none">–</li>'}</ol>`; });
    const nNeg = done.filter(x => x.r.g2erg === 'neg').length;
    if (nNeg) h += `<p class="hint">Negativ (nicht auf der Liste): ${done.filter(x => x.r.g2erg === 'neg').map(x => esc(nameNV(x.p))).join(', ')}</p>`;
    return h + '</div>';
  }
  const shown0 = all.filter(x => f.st === 'all' || (f.st === 'done') === kaDone(x.r)), zN = new Set(shown0.map(x => x.z)).size;
  if (zN > 1 && f.zug === 'all' && f.gr === 'all' && f.st === 'all') {
    h += `<div class="ka-zl">${D.zuege.map(z => { const zz = shown0.filter(x => x.z === z); if (!zz.length) return ''; const dn = zz.filter(x => kaDone(x.r)).length;
      return `<button class="ka-zb" data-kafoc="${esc(z.id)}|"><b>${esc(z.name)}</b><span class="ka-bar"><i style="width:${dn / zz.length * 100}%"></i></span><small>${dn === zz.length ? '✓' : '○ ' + (zz.length - dn)}</small></button>`; }).join('')}</div>`;
    return h + '</div>'; }
  const shown = f.st === 'all' ? shown0.filter(x => !kaDone(x.r) || open.has(x.p.id)) : shown0, nDone = f.st === 'all' ? shown0.length - shown.length : 0;
  D.zuege.forEach(z => { const zz = shown.filter(x => x.z === z); if (!zz.length) return;
    h += `<h3 class="lek-d"><button class="ak-foc ka-foc" data-kafoc="${esc(z.id)}|">${esc(z.name)}${z.fuehrer ? ' · ' + esc(z.fuehrer) : ''}</button> <span class="ka-bar ka-mini" title="${zz.filter(x => kaDone(x.r)).length} / ${zz.length} gesprochen"><i style="width:${zz.length ? zz.filter(x => kaDone(x.r)).length / zz.length * 100 : 0}%"></i></span></h3>`;
    z.gruppen.forEach(g => { const gg = zz.filter(x => x.g === g); if (!gg.length) return;
      h += `<div class="ka-gr"><button class="ak-foc ka-foc" data-kafoc="${esc(z.id)}|${esc(g.id)}">${esc(g.name)}</button></div>` + gg.map(x => `<details class="ka-p${kaDone(x.r) ? ' done' : ''}" data-kap="${esc(x.p.id)}"${open.has(x.p.id) ? ' open' : ''}><summary><span class="ka-st">${kaDone(x.r) ? '✓' : '○'}</span><b>${esc(nameNV(x.p))}</b><small>${fnIc(x.p)}</small>${kaBadge(x.r)}${kaDone(x.r) ? `<small class="ka-dt">${esc(fmtDayShort(x.r.g1))}</small>` : ''}</summary>${open.has(x.p.id) ? kaForm(x) : ''}</details>`).join(''); }); });
  if (nDone) h += `<button class="ka-donel" data-kast="done">✓ <b>${nDone}</b></button>`;
  else if (!shown.length) h += '<p class="hint">Keine AdA in dieser Auswahl.</p>';
  return h + '</div>';
}
const kaAusbTxt = r => [{ efz: 'Lehre EFZ', eba: 'Lehre EBA', mat: 'Matura' }[r.ausb] || '', r.ausbTxt || '', r.bm ? 'mit BM' : ''].filter(Boolean).join(', ');
function kaSet(pid, k, v) {
  let r = kaGet(pid); if (!r) { r = NEW({ id: kaId(pid), pid }); D.kader.push(r); }
  if (r[k] === v) return false;
  r[k] = v; if (k === 'wer') ui.kaWer = v; else if (!r.wer && ui.kaWer) r.wer = ui.kaWer;
  if (!/^(g1|g2|q\d|g2bem|g2wer|g2erg|rang)$/.test(k) && !r.g1) r.g1 = isoDay(new Date()); // erster Eintrag = Gespräch geführt (Datum heute, änderbar)
  stamp(r); touch(); return true;
}

const KA_ERG = { pos: ['Positiv', '#c5e0b4'], mog: ['Möglich', '#fbe5a5'], neg: ['Negativ', '#e6b9b8'] };
const KA_Q = [['q1', 'Was motiviert Sie zum Grfhr?'], ['q2', 'Was bedeutet Führung für Sie? Positives / Negatives Beispiel?'], ['q3', 'Wie würden Sie Kameraden beschreiben? Stärken / Schwächen / Freizeit'], ['q4', 'Grösste Niederlage und Umgang damit?']];
const kaG2List = done => done.filter(x => ['p1', 'p2'].includes(kaListe(x.r))).sort((a, b) => kaListe(a.r).localeCompare(kaListe(b.r)) || a.z.name.localeCompare(b.z.name) || nameNV(a.p).localeCompare(nameNV(b.p)));
const kaRang = done => done.filter(x => x.r && (x.r.g2erg === 'pos' || x.r.g2erg === 'mog')).sort((a, b) => (a.r.g2erg === b.r.g2erg ? 0 : a.r.g2erg === 'pos' ? -1 : 1) || (a.r.rang ?? 1e9) - (b.r.rang ?? 1e9) || nameNV(a.p).localeCompare(nameNV(b.p)));
function kaG1Sum(r) {
  const row = (l, v) => v ? `<tr><th>${l}</th><td>${v}</td></tr>` : '';
  const p = kaPrio(r), lst = (KA_LISTE.find(o => o[0] === kaListe(r)) || ['', ''])[1];
  return `<div class="ka-g1sum"><div class="ka-l">Zusammenfassung Gespräch 1</div><table>
    ${row('Datum', r.g1 ? esc(fmtDayShort(r.g1)) + (r.wer ? ' · ' + esc(r.wer) : '') : '')}
    ${row('Will / Kann', p ? `${kaBadge(r)} <small>will ${Math.round(r.will)} % · kann ${Math.round(r.kann)} %</small>` : '')}
    ${row('Anwärterliste 1', esc(lst))}
    ${row('Strafregister', r.straf ? (r.straf === 'ja' ? '<b>Ja</b>' : 'Nein') : '')}
    ${row('Ausbildung', esc(kaAusbTxt(r)))}
    ${row('Nach dem Militärdienst / Ziele', esc(r.ziel || '').replace(/\n/g, '<br>'))}
    ${row('Bemerkungen', esc(r.bem || '').replace(/\n/g, '<br>'))}
  </table></div>`;
}
function kaForm2(x) {
  const r = x.r || {}, pid = x.p.id, A = k => `data-kaf="${k}" data-pid="${esc(pid)}"`;
  return `<div class="ka-form">
    <div class="ka-grid"><label>Termin Gespräch 2<input type="datetime-local" ${A('g2')} value="${esc(r.g2 || '')}"></label>
      <div><span class="ka-l">Zug</span><b>${esc(x.z.name)}</b> · ${esc(x.g.name)}${x.p.funktion ? ' · ' + esc(x.p.funktion) : ''}</div></div>
    ${kaG1Sum(r)}
    ${KA_Q.map(([k, q]) => `<label class="ka-full">${q}<textarea rows="2" ${A(k)}>${esc(r[k] || '')}</textarea></label>`).join('')}
    <label class="ka-full">Bemerkungen<textarea rows="2" ${A('g2bem')}>${esc(r.g2bem || '')}</textarea></label>
    <div class="ka-grid"><div><span class="ka-l">Ergebnis Gespräch 2</span><div class="ka-erg">${Object.entries(KA_ERG).map(([k, [l, c]]) => `<button class="${r.g2erg === k ? 'on' : ''}" style="--c:${c}" data-kaerg="${k}" data-pid="${esc(pid)}">${l}</button>`).join('')}</div></div></div></div>`;
}
function kaRangSave(listEl) { const now = nowISO(); [...document.querySelectorAll('.rk-list .rk-it')].forEach((li, i) => { const r = li.closest('.rk-list').dataset.store === 'hk' ? hkGet(li.dataset.pid) : kaGet(li.dataset.pid); if (r && r.rang !== i) { r.rang = i; r.upd = now; r.by = ROLE; } }); touch(); render(); }
/* Ziehen mit Maus oder Finger (Pointer Events), nur innerhalb der eigenen Liste (Positiv / Möglich) */
document.addEventListener('pointerdown', ev => {
  const g = ev.target.closest && ev.target.closest('.rk-grip'); if (!g) return;
  const li = g.closest('.rk-it'), list = li.parentElement; ev.preventDefault();
  li.classList.add('rk-drag'); const pidp = ev.pointerId;
  const move = e => { if (e.pointerId !== pidp) return; e.preventDefault(); const y = e.clientY; const sib = [...list.querySelectorAll('.rk-it')].filter(x => x !== li);
    const after = sib.find(x => { const b = x.getBoundingClientRect(); return y < b.top + b.height / 2; });
    if (after) { if (li.nextElementSibling !== after) list.insertBefore(li, after); } else if (list.lastElementChild !== li) list.appendChild(li);
    const vh = innerHeight; if (y < 60) scrollBy(0, -12); else if (y > vh - 60) scrollBy(0, 12); };
  const up = e => { if (e && e.pointerId !== pidp) return; document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); li.classList.remove('rk-drag'); kaRangSave(list); };
  document.addEventListener('pointermove', move, { passive: false }); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
});
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('button'); if (!b || !b.closest('#view')) return;
  if (b.dataset.kaerg) { const pid = b.dataset.pid, r0 = kaGet(pid), v = r0 && r0.g2erg === b.dataset.kaerg ? '' : b.dataset.kaerg;
    kaSet(pid, 'g2erg', v); const r = kaGet(pid); if (v && !r.g2done) r.g2done = isoDay(new Date());
    if (v && v !== 'neg' && r.rang == null) r.rang = 1e6 + Date.now() % 1e6; stamp(r); touch(); render(); return; }
  if (b.dataset.rkmv) { const li = b.closest('.rk-it'), list = li.parentElement, d = +b.dataset.rkmv;
    if (d < 0 && li.previousElementSibling) list.insertBefore(li, li.previousElementSibling); else if (d > 0 && li.nextElementSibling) list.insertBefore(li.nextElementSibling, li); kaRangSave(list); return; }
  if (b.dataset.karangprint) { kaPrintRang(); return; }
});
function kaPrintRang() {
  const R = kaRang(kaPeople(ui.ka).filter(x => kaDone(x.r)));
  const w = window.open('', '_blank'); if (!w) { alert('Das Druckfenster wurde blockiert. Bitte Pop-ups für diese Seite erlauben.'); return; }
  w.document.write(`<!doctype html><meta charset="utf-8"><title>Anwärterliste 2</title><style>body{font:12px Arial,sans-serif;margin:15mm}h1{font-size:17px;margin:0 0 4px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:4px 5px;text-align:left;vertical-align:top}th{background:#eee}.pos{background:#c5e0b4}.mog{background:#fbe5a5}@page{size:A4;margin:12mm}</style>
    <h1>Anwärterliste 2 (Rangliste nach Gespräch 2)</h1><p>${esc(D.meta.verband || '')} · Stand ${esc(fmtDayShort(isoDay(new Date())))} · ${R.length} Anwärter</p>
    <table><tr><th>Rang</th><th>Ergebnis</th><th>Name, Vorname</th><th>Zug</th><th>Gruppe</th><th>Bemerkungen</th></tr>
    ${R.map((x, i) => `<tr><td>${i + 1}</td><td class="${x.r.g2erg}">${KA_ERG[x.r.g2erg][0]}</td><td>${esc(nameNV(x.p))}</td><td>${esc(x.z.name)}</td><td>${esc(x.g.name)}</td><td>${esc(x.r.g2bem || '')}</td></tr>`).join('')}</table>`);
  w.document.close(); setTimeout(() => { try { w.focus(); w.print(); } catch (e) {} }, 300);
}

/* ---- BM: Selektion höhere Kader aus dem Pool der Gruppenführer (Wm): Interesse Of / Hptfw / Four, Ranglisten ---- */
const HK_INT = { of: ['Of', '#c9daf8'], hptfw: ['Hptfw', '#c5e0b4'], four: ['Four', '#fbe5a5'], kein: ['kein Interesse', '#e0e0e0'] };
const hkId = pid => 'hk|' + pid;
const hkGet = pid => (D.hkader || []).find(x => x.id === hkId(pid));
const hkPool = () => { const out = []; D.zuege.forEach(z => z.gruppen.forEach(g => D.personen.filter(p => p.gruppeId === g.id && (isGrfhr(p) || /^wm\b/i.test(String(p.grad || '')))).forEach(p => out.push({ p, z, g, r: hkGet(p.id) || {} })))); return out; };
function hkSet(pid, k, v) { let r = hkGet(pid); if (!r) { r = NEW({ id: hkId(pid), pid }); D.hkader.push(r); } if (r[k] === v) return false;
  r[k] = v; if (k === 'int' && v && v !== 'kein') r.rang = 1e6 + Date.now() % 1e6; stamp(r); touch(); return true; }
function viewHK() {
  const f = ui.ka, open = ui.kaOpen || (ui.kaOpen = new Set()), mode = f.hkmode || 'pool';
  const pool = hkPool(), act = pool.filter(x => !x.r.entf), entf = pool.filter(x => x.r.entf);
  const cnt = k => act.filter(x => (x.r.int || '') === k).length, offen = act.filter(x => !x.r.int).length;
  let h = `<div class="card">${kaTop('hk')}
    <div class="ka-sum"><span>Pool <b>${pool.length}</b> Grfhr</span><span><b>${offen}</b> offen</span>${Object.entries(HK_INT).map(([k, [l, c]]) => `<span class="ka-prio" style="background:${c}">${l}: <b>${cnt(k)}</b></span>`).join('')}${entf.length ? `<span class="hint" style="margin:0">${entf.length} entfernt</span>` : ''}</div>`;
  if (!pool.length) return h + '<p class="hint">Keine Gruppenführer in der Einsatzgliederung (Funktion «Grfhr» oder Grad «Wm»).</p></div>';
  if (mode === 'rang') {
    h += `<div class="row-actions"><button class="small" data-hkprint="1">Ranglisten drucken</button></div><div class="hk-cols">`;
    ['of', 'hptfw', 'four'].forEach(k => { const L = act.filter(x => x.r.int === k).sort((a, b) => (a.r.rang ?? 1e12) - (b.r.rang ?? 1e12) || nameNV(a.p).localeCompare(nameNV(b.p)));
      h += `<div><div class="rk-h" style="background:${HK_INT[k][1]}">${HK_INT[k][0]} <b>${L.length}</b></div><ol class="rk-list" data-store="hk" data-rk="${k}">${L.map((x, i) => `<li class="rk-it" data-pid="${esc(x.p.id)}"><span class="rk-grip" title="ziehen zum Verschieben">⠿</span><span class="rk-nr">${i + 1}.</span><b>${esc(nameNV(x.p))}</b><small>${esc(x.z.name + ' · ' + x.g.name)}${x.r.staerken ? ' · + ' + esc(x.r.staerken.slice(0, 60)) : ''}</small>
        <span class="rk-mv"><button class="small" data-rkmv="-1" title="nach oben">▲</button><button class="small" data-rkmv="1" title="nach unten">▼</button></span></li>`).join('') || '<li class="hint" style="list-style:none">–</li>'}</ol></div>`; });
    return h + '</div></div>';
  }
  const ord = { '': 0, of: 1, hptfw: 2, four: 3, kein: 4 };
  const row = x => { const r = x.r, k = 'hk:' + x.p.id, A = kk => `data-hkf="${kk}" data-pid="${esc(x.p.id)}"`;
    return `<details class="ka-p${r.int ? ' done' : ''}${r.entf ? ' hk-entf' : ''}" data-kap="${esc(k)}"${open.has(k) ? ' open' : ''}><summary><span class="ka-st">${r.int ? '✓' : '○'}</span><b>${esc(nameNV(x.p))}</b><small>${esc((x.p.grad ? x.p.grad + ' · ' : '') + x.z.name + ' · ' + x.g.name)}</small>
      ${r.int ? `<span class="ka-prio" style="background:${HK_INT[r.int][1]}">${HK_INT[r.int][0]}</span>` : ''}
      ${r.int === 'kein' && !r.entf ? `<button class="small danger" data-hkentf="${esc(x.p.id)}" title="aus der Liste entfernen">entfernen</button>` : ''}${r.entf ? `<button class="small" data-hkback="${esc(x.p.id)}">zurückholen</button>` : ''}</summary>
      ${open.has(k) ? `<div class="ka-form"><span class="ka-l">Interesse</span><div class="ka-erg">${Object.entries(HK_INT).map(([kk, [l, c]]) => `<button class="${r.int === kk ? 'on' : ''}" style="--c:${c}" data-hkint="${kk}" data-pid="${esc(x.p.id)}">${l}</button>`).join('')}</div>
        <div class="hk-txt"><label class="ka-full">Stärken<textarea rows="3" ${A('staerken')}>${esc(r.staerken || '')}</textarea></label><label class="ka-full">Schwächen<textarea rows="3" ${A('schwaechen')}>${esc(r.schwaechen || '')}</textarea></label></div>
        <label class="ka-full">Sonstige Bemerkungen<textarea rows="2" ${A('bem')}>${esc(r.bem || '')}</textarea></label></div>` : ''}</details>`; };
  h += act.slice().sort((a, b) => ord[a.r.int || ''] - ord[b.r.int || ''] || a.z.name.localeCompare(b.z.name) || nameNV(a.p).localeCompare(nameNV(b.p))).map(row).join('');
  if (entf.length) h += `<details class="hk-entfbox"><summary class="hint">Entfernt (kein Interesse): ${entf.length}</summary>${entf.map(row).join('')}</details>`;
  return h + '</div>';
}
function hkPrint() {
  const act = hkPool().filter(x => !x.r.entf);
  const w = window.open('', '_blank'); if (!w) { alert('Das Druckfenster wurde blockiert. Bitte Pop-ups für diese Seite erlauben.'); return; }
  w.document.write(`<!doctype html><meta charset="utf-8"><title>Ranglisten höhere Kader</title><style>body{font:12px Arial,sans-serif;margin:15mm}h1{font-size:17px;margin:0 0 4px}h2{font-size:14px;margin:14px 0 4px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:4px 5px;text-align:left;vertical-align:top}th{background:#eee}@page{size:A4 landscape;margin:12mm}</style>
    <h1>Selektion höhere Kader – Ranglisten</h1><p>${esc(D.meta.verband || '')} · Stand ${esc(fmtDayShort(isoDay(new Date())))}</p>
    ${['of', 'hptfw', 'four'].map(k => { const L = act.filter(x => x.r.int === k).sort((a, b) => (a.r.rang ?? 1e12) - (b.r.rang ?? 1e12));
      return `<h2>${HK_INT[k][0]} (${L.length})</h2><table><tr><th>Rang</th><th>Grad Name, Vorname</th><th>Zug / Gruppe</th><th>Stärken</th><th>Schwächen</th><th>Bemerkungen</th></tr>${L.map((x, i) => `<tr><td>${i + 1}</td><td>${esc((x.p.grad ? x.p.grad + ' ' : '') + nameNV(x.p))}</td><td>${esc(x.z.name + ' · ' + x.g.name)}</td><td>${esc(x.r.staerken || '')}</td><td>${esc(x.r.schwaechen || '')}</td><td>${esc(x.r.bem || '')}</td></tr>`).join('') || '<tr><td colspan="6">–</td></tr>'}</table>`; }).join('')}`);
  w.document.close(); setTimeout(() => { try { w.focus(); w.print(); } catch (e) {} }, 300);
}
document.addEventListener('change', ev => { const t = ev.target; if (!t || !t.dataset || !t.dataset.hkf || !t.closest('#view')) return; hkSet(t.dataset.pid, t.dataset.hkf, t.value); });
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('button'); if (!b || !b.closest('#view')) return;
  if (b.dataset.kabereich) { ui.ka = ui.ka || {}; ui.ka.bereich = b.dataset.kabereich; render(); return; }
  if (b.dataset.hkmode) { ui.ka.hkmode = b.dataset.hkmode; ui.ka.bereich = 'hk'; render(); return; }
  if (b.dataset.hkint) { const r0 = hkGet(b.dataset.pid), v = r0 && r0.int === b.dataset.hkint ? '' : b.dataset.hkint; hkSet(b.dataset.pid, 'int', v); render(); return; }
  if (b.dataset.hkentf) { ev.preventDefault(); hkSet(b.dataset.hkentf, 'entf', true); render(); return; }
  if (b.dataset.hkback) { ev.preventDefault(); hkSet(b.dataset.hkback, 'entf', false); render(); return; }
  if (b.dataset.hkprint) { hkPrint(); return; }
});
function kaPrintG2() {
  const f = ui.ka, L = kaPeople(f).filter(x => kaDone(x.r) && ['p1', 'p2'].includes(kaListe(x.r))).sort((a, b) => kaListe(a.r).localeCompare(kaListe(b.r)) || a.z.name.localeCompare(b.z.name) || nameNV(a.p).localeCompare(nameNV(b.p)));
  const w = window.open('', '_blank'); if (!w) { alert('Das Druckfenster wurde blockiert. Bitte Pop-ups für diese Seite erlauben.'); return; }
  w.document.write(`<!doctype html><meta charset="utf-8"><title>Anwärterliste Gespräch 2</title><style>body{font:12px Arial,sans-serif;margin:15mm}h1{font-size:17px;margin:0 0 4px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:4px 5px;text-align:left;vertical-align:top}th{background:#eee}.p1{background:#c5e0b4}.p2{background:#fbd5b5}@page{size:A4 landscape;margin:12mm}</style>
    <h1>Anwärterliste – Gespräch 2</h1><p>${esc(D.meta.verband || '')} · Stand ${esc(fmtDayShort(isoDay(new Date())))} · ${L.length} Anwärter</p>
    <table><tr><th>Liste</th><th>Name, Vorname</th><th>Zug</th><th>Gruppe</th><th>Will / Kann</th><th>Ausbildung</th><th>Zielsetzung 3–5 Jahre</th><th>Bemerkungen</th><th>Termin Gespräch 2</th><th>Ergebnis</th></tr>
    ${L.map(x => `<tr><td class="${kaListe(x.r)}">${kaListe(x.r) === 'p1' ? 'Prio 1' : 'Prio 2'}</td><td>${esc(nameNV(x.p))}</td><td>${esc(x.z.name)}</td><td>${esc(x.g.name)}</td><td>${esc(KA_PRIO[kaPrio(x.r)][0])}</td><td>${esc(kaAusbTxt(x.r))}</td><td>${esc(x.r.ziel || '')}</td><td>${esc(x.r.bem || '')}</td><td>${x.r.g2 ? esc(fmtDT(x.r.g2)) : ''}</td><td>${x.r.g2erg ? KA_ERG[x.r.g2erg][0] : ''}</td></tr>`).join('')}</table>`);
  w.document.close(); setTimeout(() => { try { w.focus(); w.print(); } catch (e) {} }, 300);
}
document.addEventListener('toggle', ev => { const d = ev.target; if (!d.dataset || !d.dataset.kap || !ui.kaOpen) return; const was = ui.kaOpen.has(d.dataset.kap);
  if (d.open && !was) { ui.kaOpen.add(d.dataset.kap); render(); } else if (!d.open && was) ui.kaOpen.delete(d.dataset.kap); }, true);
document.addEventListener('change', ev => {
  const t = ev.target; if (!t || !t.dataset || !t.closest('#view')) return;
  if (t.dataset.kaflt) { const f = ui.ka, k = t.dataset.kaflt; f[k] = t.type === 'checkbox' ? t.checked : t.value; if (k === 'zug') f.gr = 'all'; render(); return; }
  if (t.dataset.kaf) { const v = t.type === 'checkbox' ? t.checked : t.value; if (kaSet(t.dataset.pid, t.dataset.kaf, v) && (t.tagName === 'SELECT' || t.type === 'radio' || t.type === 'checkbox' || t.type === 'date')) render(); return; }
});
document.addEventListener('click', ev => {
  const mx = ev.target.closest && ev.target.closest('svg[data-kamx]');
  if (mx && mx.closest('#view')) { const bb = mx.getBoundingClientRect(), vb = mx.viewBox.baseVal, P = 18, S = vb.width - 2 * P;
    const x = (ev.clientX - bb.left) / bb.width * vb.width, y = (ev.clientY - bb.top) / bb.height * vb.height;
    const kann = Math.max(0, Math.min(100, Math.round((x - P) / S * 100))), will = Math.max(0, Math.min(100, Math.round((1 - (y - P) / S) * 100)));
    const pid = mx.dataset.kamx; kaSet(pid, 'kann', kann); kaSet(pid, 'will', will); render(); return; }
  const a = ev.target.closest && ev.target.closest('[data-kago]');
  if (a) { ev.preventDefault(); ui.ka.mode = 'liste'; ui.ka.st = 'all'; ui.kaOpen.add(a.dataset.kago); render(); const d = document.querySelector(`details[data-kap="${a.dataset.kago}"]`); if (d) d.scrollIntoView({ block: 'start' }); return; }
  const b = ev.target.closest && ev.target.closest('button'); if (!b || !b.closest('#view')) return;
  if (b.dataset.kamode) { ui.ka.mode = b.dataset.kamode; ui.ka.bereich = 'uof'; render(); return; }
  if (b.dataset.kaclr) { const r = kaGet(b.dataset.kaclr); if (r) { r.will = ''; r.kann = ''; stamp(r); touch(); render(); } return; }
  if (b.dataset.kaprint) { kaPrintG2(); return; }
});

/* ---- UOS: Lektionsbewertung (jede Lektion pro Anw nach fachlicher Richtigkeit und methodischer Effektivität) ---- */
/* Kriterien der Lektionsbewertung (fach/meth bleiben als Schlüssel, damit frühere Beurteilungen erhalten bleiben) */
const LB_K = [['ziel', 'Zielsetzung bekannt'], ['meth', 'Methodischer Aufbau korrekt'], ['eff', 'Methodische Effizienz'], ['fach', 'Fachlich korrekt'], ['raum', 'Räumlich organisiert'], ['check', 'Zielsetzung überprüft']];
const lbSchnitt = r => { const v = LB_K.map(([k]) => +(r || {})[k]).filter(x => x >= 1); return v.length ? v.reduce((a, x) => a + x, 0) / v.length : null; };
/* Schlussnote: Schnitt gerundet, oder bewusst auf-/abgerundet (Begründung in der Bemerkung) */
const lbId = (lek, pid) => 'lb|' + lek + '|' + pid;
const lbGet = (lek, pid) => (D.lbew || []).find(x => x.id === lbId(lek, pid));
const lbDone = r => !!r && LB_K.every(([k]) => r[k]);
function lbSet(lek, pid, k, v) {
  const id = lbId(lek, pid); let r = lbGet(lek, pid);
  if (!r) { r = NEW({ id, lek, pid, ziel: '', meth: '', eff: '', fach: '', raum: '', check: '', rund: '', bem: '', wer: '' }); D.lbew.push(r); }
  if (r[k] === v) return false;
  r[k] = v; if (k !== 'rund' && LB_K.some(x => x[0] === k)) { const av = lbSchnitt(r); if (av == null || Math.floor(av + 1e-9) === Math.ceil(av - 1e-9)) r.rund = ''; } if (k !== 'wer' && !r.wer && ui.lekWer) r.wer = ui.lekWer; if (k === 'wer') ui.lekWer = v; r.datum = isoDay(new Date()); stamp(r); touch(); return true;
}
document.addEventListener('change', ev => {
  const t = ev.target; if (!t || !t.dataset || !t.closest('#view')) return;
  if (t.dataset.lekflt) { const f = ui.lek; f[t.dataset.lekflt] = t.value; if (t.dataset.lekflt === 'gr') f.anw = 'all'; render(); return; }
  if (t.dataset.lbf) { const ch = lbSet(t.dataset.lek, t.dataset.pid, t.dataset.lbf, t.value); if (ch && t.tagName === 'SELECT') render(); return; }
  if (t.dataset.lkf) { const l = D.lektionen.find(x => x.id === t.dataset.lek); if (!l) return; l[t.dataset.lkf] = t.value; stamp(l); touch(); render(); return; }
  if (t.dataset.lekaddanw) { if (!t.value) return; const l = D.lektionen.find(x => x.id === t.dataset.lekaddanw); if (!l) return;
    const ro = document.querySelector(`[data-lekaddrolle="${t.dataset.lekaddanw}"]`);
    l.anw = (l.anw || []).concat([{ pid: t.value, rolle: ro ? ro.value : 'h' }]); stamp(l); touch(); render(); return; }
});
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('button'); if (!b || !b.closest('#view')) return;
  if (b.dataset.lekadd) { const l = NEW({ id: 'lk' + uid(), nr: (D.lektionen.length + 1) * 10, datum: ui.lek && ui.lek.tag !== 'all' ? ui.lek.tag : D.meta.tag, titel: 'Neue Lektion', ziel: '', stufe: '', grundlagen: '', platz: '', anw: [] }); D.lektionen.push(l); touch(); render(); return; }
  if (b.dataset.lekunanw) { const [lid, pid] = b.dataset.lekunanw.split('|'); const l = D.lektionen.find(x => x.id === lid); if (!l) return;
    if (lbDone(lbGet(lid, pid)) && !confirm('Für diesen Anw ist schon eine Beurteilung erfasst. Trotzdem von der Lektion entfernen?')) return;
    l.anw = (l.anw || []).filter(a => a.pid !== pid); stamp(l); touch(); render(); return; }
  if (b.dataset.lekdel) { const l = D.lektionen.find(x => x.id === b.dataset.lekdel); if (!l || !confirm('Lektion «' + l.titel + '» mit allen Beurteilungen löschen?')) return;
    const now = nowISO(); D.tomb[l.id] = now; D.lektionen = D.lektionen.filter(x => x !== l);
    D.lbew.filter(r => r.lek === l.id).forEach(r => { D.tomb[r.id] = now; }); D.lbew = D.lbew.filter(r => r.lek !== l.id); touch(); render(); return; }
});
/* ---- Ausbildungskontrolle: Soldat × Ausbildungsthema ---- */
/* Stoffplan Infanterist (Kompetenzen: Nr, Kategorie, Titel, Lektionen, Reglement) */
const ausbId = (pid, th) => 'ab|' + pid + '|' + th;
const ausbGet = (pid, th) => { const r = (D.ausb || []).find(x => x.id === ausbId(pid, th)), v = r && (r.st === 'ok' || r.st === 'np') ? r.st : '';
  if (v !== 'ok' && KK_C && KK_C.N[th] && pid) { const p = (D.personen || []).find(x => x.id === pid); if (p && !kkPfl(p, th)) return 'np'; }
  return v; };
const lwMon = () => { const d = new Date(new Date().toDateString()); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
/* Woche 1 = Woche, in der der Kp Kdt die Kompetenz zuerst öffnet (Standard heute) */
const lwWoNow = () => { const s = D.meta.lwStart || lwMon(); const d = (new Date(new Date().toDateString()) - new Date(s + 'T00:00')) / 864e5; return d < 0 ? 0 : Math.floor(d / 7) + 1; };
/* Spezialisierung: pro Sdt nur eine (Kinder von K9 ausser Fahrausbildung K9.5; Joshua 11.12.2026) */
const SPZ_P = 'K9', SPZ_X = ['K9.5'];
const kkSpzRoot = id => { const N = kkCat().N; for (let x = id; x && N[x] && x !== '0'; x = N[x].p) if (N[x].p === SPZ_P && !SPZ_X.includes(x)) return x; return null; };
const kkSpzCur = pid => { const N = kkCat().N; if (!N[SPZ_P]) return null; const M = new Set((D.ausb || []).filter(r => r.pid === pid && r.st === 'ok').map(r => String(r.thema))); return N[SPZ_P].k.find(x => !SPZ_X.includes(x) && kkLeaves(x).some(l => M.has(l))) || null; };
const kkLock = (pid, id) => { const r = kkSpzRoot(id); if (!r) return false; const c = kkSpzCur(pid); return !!c && c !== r; };
function lwSet(pid, nr, val) { if (val === 'ok' && KK_C && kkLock(pid, String(nr))) return; const id = ausbId(pid, String(nr)); let r = D.ausb.find(x => x.id === id); if (!r) { if (!val) return; r = NEW({ id, pid, thema: String(nr), st: '' }); D.ausb.push(r); } if (!canEdit('ausb', r)) return; if (r.st !== val) { r.st = val; stamp(r); } }
/* Sdt: Kopf und Schultern mit Helm, Flecktarn, ohne Gesicht (Schwarz-Weiss) */
const lwSdt = id => { const B = 'M-38 40C-38 25-27 18-13 16h26c14 2 25 9 25 24z', H = 'M-18 2C-20-19-11-31 0-31S20-19 18 2c-5-3-31-3-36 0z';
  return `<defs><clipPath id="${id}h"><path d="${H}"/></clipPath><clipPath id="${id}b"><path d="${B}"/></clipPath></defs>
<path d="${B}" fill="#fff"/><g clip-path="url(#${id}b)"><g fill="#1D1D1D"><path d="M-34 27c4-5 11-4 12 1s-5 8-9 7-6-4-3-8z"/><path d="M-11 21c6-3 12 0 11 5s-8 6-12 3-3-6 1-8z"/><path d="M9 29c5-3 11 0 10 5s-7 6-11 4-3-6 1-9z"/><path d="M23 19c4-1 9 2 8 6s-6 4-9 2-3-6 1-8z"/><circle cx="1" cy="36" r="3"/><circle cx="-5" cy="32" r="1.8"/><circle cx="-24" cy="20" r="1.8"/><circle cx="32" cy="34" r="2"/></g><g fill="#808080"><circle cx="-18" cy="28" r="3"/><circle cx="-1" cy="26" r="2.4"/><circle cx="22" cy="31" r="2.6"/><circle cx="13" cy="20" r="2"/></g></g>
<path d="${B}" fill="none" stroke="#1D1D1D" stroke-width="3" stroke-linejoin="round"/><path d="M-13 16L0 26l13-10" fill="none" stroke="#1D1D1D" stroke-width="2.4" stroke-linejoin="round"/>
<path d="M-7 8v9h14V8z" fill="#fff" stroke="#1D1D1D" stroke-width="2.6"/><ellipse cy="1" rx="12.5" ry="14" fill="#fff" stroke="#1D1D1D" stroke-width="2.6"/>
<path d="${H}" fill="#fff"/><g clip-path="url(#${id}h)"><g fill="#1D1D1D"><path d="M-16-19c4-4 10-3 10 2s-6 7-10 5-3-4 0-7z"/><path d="M3-28c5-2 10 1 9 5s-7 5-10 3-3-6 1-8z"/><path d="M8-10c4-2 9 0 9 4s-6 6-9 4-3-6 0-8z"/><circle cx="-6" cy="-6" r="2.6"/><circle cx="-2" cy="-18" r="1.6"/><circle cx="-17" cy="-4" r="2"/></g><g fill="#808080"><circle cx="-9" cy="-26" r="2.4"/><circle cx="13" cy="-19" r="2.4"/><circle cx="0" cy="-10" r="2.2"/></g></g>
<path d="${H}" fill="none" stroke="#1D1D1D" stroke-width="3" stroke-linejoin="round"/>`; };
const lwSig = n => `<rect x="-30" y="-19" width="60" height="38" fill="#fff" stroke="#1D1D1D" stroke-width="3.5"/><path d="M-30-19L30 19M30-19L-30 19" stroke="#1D1D1D" stroke-width="3"/>${n ? `<text y="-27" text-anchor="middle" class="lw-sz">${n}</text>` : ''}`;
/* Beschriftung wie auf der Karte: Formationsnummer links, vorgesetzte Stufe rechts */
const kkLab = (z, g) => { if (!z) { const nm = String(D.meta.verband || ''), mm = nm.match(/(\d+(?:-\d+)?)\s*\/\s*(\d+)\s*$/) || nm.match(/(\d+(?:-\d+)?)\s*$/); return mm ? (mm[2] ? [mm[2], mm[1]] : ['', mm[1]]) : ['', '']; }
  const zb = String(D.zuege.indexOf(z) + 1); return g ? [String(z.gruppen.indexOf(g) + 1), zb] : [zb, '']; };
const lwSigL = (n, L) => lwSig(n) + (L[0] ? `<text x="-35" y="8" text-anchor="end" class="kk-sl">${esc(L[0])}</text>` : '') + (L[1] ? `<text x="35" y="8" class="kk-sl">${esc(L[1])}</text>` : '');
const kkSigSvg = (n, L, w = 66) => `<svg viewBox="-80 -34 160 60" width="${w}" height="${Math.round(w * 60 / 160)}">${lwSigL(n, L)}</svg>`;
const lwRing = v => `<svg class="lw-mr" viewBox="0 0 36 36" width="26" height="26"><circle cx="18" cy="18" r="14" fill="none" stroke="#E5E5E5" stroke-width="5"/><circle cx="18" cy="18" r="14" fill="none" stroke="#1D1D1D" stroke-width="5" stroke-dasharray="${(87.96 * v / 100).toFixed(1)} 87.96" transform="rotate(-90 18 18)"/></svg>`;
/* ---- Kompetenzkreis nach Stoffplan Inf (Joshua 10.12.2026): Kern = Grundlagen (0), Ring 1 = Familie, Ring 2 = Kompetenz, Ring 3 = Teilkompetenz ---- */
const LW_W = 8;
const lwWoD = w => { const s = D.meta.lwStart || lwMon(); const d = new Date(s + 'T00:00'); d.setDate(d.getDate() + 7 * (w - 1)); return d.getDate() + '.' + (d.getMonth() + 1) + '.'; };
/* Stoffplan Inf (Joshua 11.12.2026): Kompetenz K0–K13, nach dem Doppelpunkt Subkompetenzen; «>» = Reihenfolge, «,» = frei, «/» = eine Subkompetenz, {…} = Unterpunkte */
const SP_INF = [
  ['K0', 'Umgangsformen', 'Militärisches Leben, Materielle Vorbereitung, Einsatzvorbereitung (EV) / Wiedererstellung der Einsatzbereitschaft (WEB), Rechtliche Grundlagen'],
  ['K1', 'Überleben', 'Leben im Feld, Tarnung, Verhalten mit UAV / UGV, Explosive Hazards, ABC-Schutzmaske, Sanitätsdienst{CUF > TFC}'],
  ['K2', 'Bewegen', 'Karte & Bussole > Geländeangepasstes Bewegen > Winkel öffnen > Stellungswahl & -wechsel'],
  ['K3', 'Körperlicher Zwang', 'Grundlagen > Blöcke & Schläge > Überwältigen > Schliessen > Personendurchsuchung'],
  ['K4', 'RSG', 'Sicherheitsvorschriften & Waffenkenntnis > Manipulationen > Wirken > Entscheiden & Waffenwechsel'],
  ['K5', 'Stgw', 'Distanzen bestimmen > Schiesssequenz in 7 Schritten > 5 Grundsätze des Schiessens > Sicherheitsvorschriften & Waffenkenntnis > Manipulationen > Einschiessen > Parkdienst > Treffen > Entscheiden & Waffenwechsel'],
  ['K6', 'Pist', 'Sicherheitsvorschriften & Waffenkenntnis > Manipulationen > Treffen > Parkdienst > Entscheiden & Waffenwechsel'],
  ['K7', 'GWA', 'Sicherheitsvorschriften / Montage / Manipulation / Treffen'],
  ['K8', 'Handwurfmunition', 'Sicherheitsvorschriften (ThT) > Treffen (LN1) > Einsatz im Verband (LN2)'],
  ['K9', 'Spezialisierung', [['K9.1', 'LMG', 'Sicherheitsvorschriften & Waffenkenntnis > Manipulationen > Einschiessen > Treffen > Parkdienst'], ['K9.2', 'RGW', 'Sicherheitsvorschriften & Waffenkenntnis > Manipulationen > Treffen > Parkdienst'],
    ['K9.3', 'Drohne', 'Sicherheitsvorschriften > Vorbereitung / Wartung > Fliegen > Einsatz Sensorik'], ['K9.4', 'Kdo', 'SE-135, SE-235, Fernantenne, WBG, Feldtelefon, 3 Produkte der Führung, Lagemeldung, Befehlen'], ['K9.5', 'Fahrausbildung', 'MTF, GMTF, SPz']]],
  ['K10', 'Nacht', [['K10.1', 'LLM', 'Sicherheitsvorschriften / Montage / Manipulationen > Justieren & Einschiessen LLM > Treffen Weisslicht, Treffen IR'], ['K10.2', 'RLV', 'Montage / Einstellungen / Manipulationen > Bewegen']]],
  ['K11', 'Agieren im Verband', 'Taktische Grundprinzipien > Melden inkl Fk-Sprache / Gefechtszeichen / Beschriftungen > Eigenschutz & Formationen > Koordiniertes Feuer > Feuer & Bewegung > Verhalten bei gn Kontakt'],
  ['K12', 'Wachtdienst', 'Personenkontrolle, Fahrzeugkontrolle'],
  ['K13', 'HOK', 'Eindringtechnik > Einbruch in ein Gebäude > Treppentechnik']];
const SP_TOP = 'K0 > K1, K2, K3, K4, K5 > K6, K7, K8, K9, K10, K11, K12, K13';
const spSplit = (s, ch) => { const o = []; let d = 0, c = ''; for (const x of s) { if (x === '{') d++; if (x === '}') d--; if (x === ch && !d) { o.push(c.trim()); c = ''; } else c += x; } if (c.trim()) o.push(c.trim()); return o; };
const spChain = (L, e) => L.forEach((l, j) => { if (j) L[j - 1].forEach(a => l.forEach(b => e.push([a, b]))); });
function spDef() { const n = [], e = [], lay = (p, s) => { let i = 0; spChain(spSplit(s, '>').map(l => spSplit(l, ',').map(t => { const m = t.match(/^([^{]*)\{(.*)\}$/), id = p + '.' + (++i); n.push({ i: id, t: (m ? m[1] : t).trim(), p }); if (m) lay(id, m[2]); return id; })), e); };
  SP_INF.forEach(([c, t, s]) => { n.push({ i: c, t, p: '', c }); if (Array.isArray(s)) s.forEach(([c2, t2, s2]) => { n.push({ i: c2, t: t2, p: c, c: c2 }); lay(c2, s2); }); else lay(c, s); });
  spChain(spSplit(SP_TOP, '>').map(l => spSplit(l, ',')), e); return { n, e }; }
/* alter Kreis-Katalog (10.12.) → neue Ids, nur für die einmalige Umstellung */
const SP_OLD = { '0.2': 'K0.1', '0.3': 'K0.2', '0.4': 'K0.3', '0.5': 'K0.4', '1.1': 'K1', '1.1.1': 'K1.1', '1.1.2': 'K1.2', '1.1.3': 'K1.3', '1.1.4': 'K1.4', '1.1.5': 'K1.5', '1.1.6': 'K1.6', '1.1.6.1': 'K1.6.1', '1.1.6.2': 'K1.6.2',
  '1.2': 'K2', '1.2.1': 'K2.1', '1.2.2': 'K2.2', '1.2.3': 'K2.3', '1.2.4': 'K2.4', '1.3.1.1': 'K5.1', '1.3.1.2': 'K5.2', '1.3.1.3': 'K5.3', '1.3.2': 'K3', '1.3.2.1': 'K3.1', '1.3.2.2': 'K3.2', '1.3.2.3': 'K3.3', '1.3.2.4': 'K3.4', '1.3.2.5': 'K3.5',
  '1.3.3': 'K5', '1.3.3.1': 'K5.4', '1.3.3.2': 'K5.5', '1.3.3.3': 'K5.6', '1.3.3.4': 'K5.8', '1.3.3.5': 'K5.7', '1.3.4': 'K6', '1.3.4.1': 'K6.1', '1.3.4.2': 'K6.2', '1.3.4.3': 'K6.3', '1.3.4.4': 'K6.4',
  '1.3.5': 'K7', '1.3.5.1': 'K7.1', '1.3.5.2': 'K7.1', '1.3.5.3': 'K7.1', '1.3.5.4': 'K7.1', '1.3.6': 'K10.1', '1.3.6.1': 'K10.1.1', '1.3.6.2': 'K10.1.2', '1.3.6.3': 'K10.1.3', '1.3.7': 'K8', '1.3.7.1': 'K8.1', '1.3.7.2': 'K8.2', '1.3.8': 'K5.9', '1.3.9': 'K5.9',
  '1.4.1': 'K11.2', '1.4.2': 'K11.1', '1.4.3': 'K11.2', '1.4.4': 'K11', '1.4.4.1': 'K11.3', '1.4.4.2': 'K11.4', '1.4.4.3': 'K11.5', '1.4.4.4': 'K11.6', '1.4.4.5': 'K12.1', '1.4.4.6': 'K12.2', '1.4.4.7': 'K13.1', '1.4.4.8': 'K13.2', '1.4.4.9': 'K13.3', '1.4.4.10': 'K8.3',
  '1.5': 'K9', '1.5.1': 'K9.1', '1.5.2': 'K9.2', '1.5.3': 'K9.3', '1.5.4': 'K9.4', '1.5.5': 'K9.5', '1.5.3.1': 'K9.3.1', '1.5.3.2': 'K9.3.2', '1.5.3.3': 'K9.3.3', '1.5.3.4': 'K9.3.4', '1.5.3.5': 'K9.3.2',
  '1.5.4.1': 'K9.4.1', '1.5.4.2': 'K9.4.2', '1.5.4.3': 'K9.4.3', '1.5.4.4': 'K9.4.4', '1.5.4.5': 'K9.4.8', '1.5.4.6': 'K9.4.6', '1.5.4.7': 'K9.4.7', '1.5.4.8': 'K9.4.5' };
['1.5.1', '1.5.2', '1.5.5'].forEach(k => { for (let i = 1; i <= 5; i++) SP_OLD[k + '.' + i] = SP_OLD[k] + '.' + i; });
function spMig(d) { if (d.meta.spV) return; d.meta.spV = 1; const M = x => SP_OLD[x] || x, now = nowISO(), inv = {}; Object.keys(SP_OLD).forEach(k => (inv[SP_OLD[k]] = inv[SP_OLD[k]] || []).push(k));
  const old = (d.ausb || []).filter(r => SP_OLD[r.thema]), ok = {}; old.forEach(r => { d.tomb[r.id] = now; if (r.st === 'ok') { const k = r.pid + '|' + SP_OLD[r.thema]; ok[k] = (ok[k] || 0) + 1; } });
  d.ausb = (d.ausb || []).filter(r => !SP_OLD[r.thema]); Object.keys(ok).forEach(k => { const [pid, th] = k.split('|'); if (ok[k] >= inv[th].length) d.ausb.push({ id: 'ab|' + pid + '|' + th, pid, thema: th, st: 'ok', upd: now }); });
  const mk = o => { const r = {}; Object.keys(o || {}).forEach(k => { r[M(k)] = o[k]; }); return r; }; d.meta.kkWo = mk(d.meta.kkWo); d.meta.kkFn = mk(d.meta.kkFn);
  (d.termine || []).forEach(t => { if (t.kompetenzen) t.kompetenzen = [...new Set(String(t.kompetenzen).split(/[,;\s]+/).filter(Boolean).map(M))].join(', '); });
  if ((d.meta.kkNeu || []).length) { const S = spDef(); d.meta.kkNeu.forEach(x => S.n.push({ i: x.id, t: x.t, p: SP_OLD[x.p] || '' })); d.meta.sp = S; }
  delete d.meta.kkNeu; delete d.meta.kkTxt; }
function spMig2(d) { if ((d.meta.spV || 0) >= 2) return; d.meta.spV = 2; const S = d.meta.sp; if (!S || !Array.isArray(S.n)) return; S.e = S.e || []; ['K3', 'K8'].forEach(P => { const k = S.n.filter(x => x.p === P).map(x => x.i); for (let i = 1; i < k.length; i++) if (!S.e.some(e => e[0] === k[i - 1] && e[1] === k[i])) S.e.push([k[i - 1], k[i]]); }); }
let KK_C = null, KK_CK = null, SP_D = null;
const spCur = () => (typeof D !== 'undefined' && D && D.meta && D.meta.sp && Array.isArray(D.meta.sp.n)) ? D.meta.sp : (SP_D || (SP_D = spDef()));
const spEdit = f => { const S = JSON.parse(JSON.stringify(spCur())); f(S); D.meta.sp = S; D.meta.upd = nowISO(); touch(); };
function kkCat() { const S = spCur(); if (KK_C && KK_CK === S) return KK_C;
  const N = { '0': { id: '0', t: '', p: null, c: '', k: [], pre: [], nx: [] } };
  S.n.forEach(x => { N[x.i] = { id: x.i, t: x.t, c: x.c || '', p: x.p || '0', k: [], pre: [], nx: [] }; });
  S.n.forEach(x => { const n = N[x.i]; if (!N[n.p] || n.p === n.id) n.p = '0'; N[n.p].k.push(x.i); });
  const lv = (id, l) => { N[id].l = l; N[id].k.forEach(x => lv(x, l + 1)); }; lv('0', 0);
  S.e.forEach(([a, b]) => { if (N[a] && N[b] && N[a].p === N[b].p && !N[a].nx.includes(b)) { N[a].nx.push(b); N[b].pre.push(a); } });
  KK_CK = S; return KK_C = { N, fam: N['0'].k, ids: Object.keys(N).filter(id => id !== '0') }; }
const KK_K = { 'Einsatzvorbereitung (EV) / Wiedererstellung der Einsatzbereitschaft (WEB)': 'EV / WEB', 'Militärisches Leben': 'Mil Leben', 'Materielle Vorbereitung': 'Mat Vorbereitung', 'Rechtliche Grundlagen': 'Recht', 'Sicherheitsvorschriften & Waffenkenntnis': 'Sicherheit & Waffenkenntnis', 'Handwurfmunition (HG, NBK, IK)': 'Handwurfmun', 'Treffen stehende Ziele / bewegliche Ziele': 'Treffen steh / bewegl', 'Sicherheitsvorschriften & Manipulationen': 'Sicherheit & Manipulationen', 'Treffen Weisslicht / Rotlaser': 'Treffen Weisslicht / Rot', 'Kommunizieren, Melden, Fk-Sprache': 'Kommunizieren, Melden', 'Befehlen (Struktur & Präsentation)': 'Befehlen', '3 Produkte der Fhr inkl Signaturen': '3 Produkte der Fhr' };
/* pflichtige Funktionen (Vorgabe; Kdt ändert je Kompetenz, gilt für alles darunter) */
const KK_FN0 = { 'K9.1': ['LMG'], 'K9.2': ['RGW'], 'K9.3': ['DRO'], 'K9.5': ['FAHRER'] };
/* Blätter des Katalogs als Kompetenzliste (Termine, Status, Grfhr): nr = id, kat = Familie */
let KK_L = null, KK_LK = null;
function STOFF() { const C = kkCat(); if (KK_L && KK_LK === C) return KK_L; KK_LK = C; const N = C.N, o = [], kz = n => KK_K[n.t] || n.t, fam = id => { let x = N[id]; while (x.p && x.p !== '0') x = N[x.p]; return x.t; };
  const w = id => { const n = N[id]; if (id !== '0' && kkLeaf(id)) { const P = n.l === 3 ? N[n.p] : null; o.push({ nr: id, kat: fam(id), titel: P ? P.t + ': ' + n.t : n.t, k: P ? kz(P) + ' · ' + kz(n) : kz(n), l: '', regl: '' }); } n.k.forEach(w); };
  C.fam.forEach(w); return KK_L = o; }
const kkCmp = (a, b) => { const L = STOFF(), i = x => { const k = L.findIndex(o => o.nr === x); return k < 0 ? 1e4 : k; }; return i(a) - i(b); };
const akKurz = o => o.k || String(o.titel || '').split(':')[0].slice(0, 20);
const kkLeaf = id => id !== '0' && !!kkCat().N[id] && !kkCat().N[id].k.length;
const kkLeaves = id => { const N = kkCat().N, o = [], w = x => { if (kkLeaf(x)) o.push(x); else N[x].k.forEach(w); }; w(id); return o; };
const kkFnOf = id => { const N = kkCat().N, m = D.meta.kkFn || {}; for (let x = id; x; x = N[x] && N[x].p) { if (m[x]) return m[x]; if (KK_FN0[x]) return KK_FN0[x]; } return []; };
const kkPfl = (p, id) => { const l = kkFnOf(id); if (!l.length) return true; const f = fnOf(p.funktion); return !!f && l.includes(f[0]); };
const kkTh = id => id;
/* Woche einer Subkompetenz = früheste Woche eines Ausbildungstermins, der sie enthält (geplant über Termine; Woche 1 = D.meta.lwStart) */
let KK_WM = null;
function kkWoMap() { if (KK_WM) return KK_WM; const m = {}, s = new Date((D.meta.lwStart || lwMon()) + 'T00:00'), N = kkCat().N;
  (D.termine || []).forEach(t => { if (t.kategorie !== 'Ausbildung' || !t.kompetenzen || !t.datum) return; const w = Math.floor((new Date(t.datum + 'T00:00') - s) / 6048e5) + 1; if (w < 1) return;
    parseKomp(t.kompetenzen).forEach(n => { if (N[n]) kkLeaves(n).forEach(l => { if (!m[l] || w < m[l]) m[l] = w; }); }); });
  setTimeout(() => { KK_WM = null; }, 0); return KK_WM = m; }
const kkWo = id => kkWoMap()[id] || 0;
const kkMeta = (k, f) => { D.meta[k] = f(Object.assign({}, D.meta[k] || {})); D.meta.upd = nowISO(); touch(); };
/* Woche zuteilen: alle Blätter darunter; sind schon alle in dieser Woche, wird sie entfernt */
const kkFnSet = (id, f) => kkMeta('kkFn', m => { const N = kkCat().N, cur = kkFnOf(id), sub = x => { N[x].k.forEach(y => { delete m[y]; sub(y); }); }; sub(id);
  m[id] = f === '' ? [] : cur.includes(f) ? cur.filter(x => x !== f) : cur.concat(f); return m; });
function kkSet(pid, id, val) { const p = D.personen.find(x => x.id === pid); if (!p) return; kkLeaves(id).forEach(x => { if (kkPfl(p, x)) lwSet(pid, kkTh(x), val); }); }
/* Schichten nach Abhängigkeit (längster Weg) unter Geschwistern */
const kkLv = ids => { const S = new Set(ids), N = kkCat().N, d = {}, f = (id, seen) => { if (d[id] != null) return d[id]; if (seen.has(id)) return 0; seen.add(id); const p = N[id].pre.filter(x => S.has(x)); return d[id] = p.length ? 1 + Math.max(...p.map(x => f(x, seen))) : 0; };
  ids.forEach(id => f(id, new Set())); const L = []; ids.forEach(id => (L[d[id]] = L[d[id]] || []).push(id)); return L.filter(Boolean); };
const kkReach = (a, b) => { const N = kkCat().N, seen = new Set(), st = [a]; while (st.length) { const x = st.pop(); if (x === b) return true; if (seen.has(x)) continue; seen.add(x); st.push(...N[x].nx); } return false; };
/* Verbinden: a → b setzen bzw. lösen (nur Geschwister, keine Kreise) */
function kkLink(a, b) { const N = kkCat().N; if (!N[a] || !N[b] || a === b || N[a].p !== N[b].p) return false; const has = N[a].nx.includes(b), rev = N[b].nx.includes(a);
  if (!has && !rev && kkReach(b, a)) return false;
  spEdit(S => { S.e = S.e.filter(([x, y]) => !(x === a && y === b) && !(x === b && y === a)); if (!has) S.e.push([a, b]); }); return true; }
/* erfüllt: alle Subkompetenzen unter id für den Sdt ✓ (ohne Pflicht-Ausnahme; z.B. System nur mit Kompetenz) */
function kkHas(pid, id) { if (!kkCat().N[id]) return false; const L = kkLeaves(id), M = new Set((D.ausb || []).filter(r => r.pid === pid && r.st === 'ok').map(r => String(r.thema))); return L.length > 0 && L.every(x => M.has(x)); }
/* Spez-Kompetenz → Funktion (FN_L-Code): kkSpez(pid) = Funktionen, deren Spez-Kompetenz der Sdt erfüllt hat (Reihenfolge wie KK_FN0) */
function kkSpez(pid) { return Object.keys(KK_FN0).filter(id => kkHas(pid, id)).map(id => KK_FN0[id][0]); }
/* Kompetenzbaum öffnen, gefiltert: kkOpen({ z }) Zug, kkOpen({ g }) Gruppe, kkOpen({ p }) Sdt; optional sel = Kompetenz-Id */
function kkOpen(o = {}) { const m = {}, zOf = gid => D.zuege.find(z => z.gruppen.some(g => g.id === gid));
  if (o.p) { const P = D.personen.find(x => x.id === o.p), z = P && zOf(P.gruppeId); if (z) Object.assign(m, { z: z.id, g: P.gruppeId, p: P.id }); }
  else if (o.g) { const z = zOf(o.g); if (z) Object.assign(m, { z: z.id, g: o.g }); } else if (o.z) m.z = o.z;
  if (window.fkKomp) fkKomp(); else if (typeof link === 'function') link('komp'); else currentTab = 'ausbildung'; ui.akM = m; ui.kkSel = o.sel || null; ui.kkVb = false; render(); }
const KT_I = { link: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="6" cy="12" r="3"/><circle cx="18" cy="12" r="3"/><path d="M9 12h6"/></svg>',
  ins: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>' };
function viewAusbildung() {
  const C = kkCat(), N = C.N, d = mobDrill('akM', 'Kompetenz'), { z, g, p } = d;
  const mem = gr => D.personen.filter(x => x.gruppeId === gr.id && !noAusb(x));
  const ps = p ? [p] : g ? mem(g) : z ? z.gruppen.flatMap(mem) : d.zs.flatMap(x => x.gruppen.flatMap(mem));
  if (!ps.length && !d.zs.length) return `<div class="card"><h2 class="ak-h2">Kompetenz</h2>${emptyPg(GL_IC, 'data-emgl="1"', 'Gliederung')}</div>`;
  const ed = p ? inZug(g.id) : g ? inZug(g.id) : z ? inZug(z.id) : isKp(), kp = isKp(), pe = kp && ui.kkEd, lk = pe && ui.kkLk, arm = lk && N[ui.kkA] ? ui.kkA : null;
  const AM = new Map((D.ausb || []).map(r => [r.id, r.st])), st = (x, id) => !kkPfl(x, id) ? 'np' : AM.get(ausbId(x.id, kkTh(id))) || '';
  const S = {}, LV = {}; C.ids.forEach(id => { let n = 0, r = 0; (LV[id] = kkLeaves(id)).forEach(l => ps.forEach(x => { const t = st(x, l); if (t !== 'np') { r++; if (t === 'ok') n++; } })); S[id] = { n, R: r }; });
  const wN = lwWoNow(), wS = ui.kkW != null ? ui.kkW : wN, sel = N[ui.kkSel] && ui.kkSel !== '0' ? ui.kkSel : null;
  const wks = id => [...new Set(LV[id].map(kkWo).filter(Boolean))].sort((a, b) => a - b);
  const WM = kkWoMap(), W = Math.max(LW_W, ...Object.values(WM));
  const hasW = false;
  /* Sdt: nächste offene Subkompetenz = alle Vorgänger (auch der Eltern) erfüllt */
  const done = id => S[id].R > 0 && S[id].n === S[id].R, ready = id => { for (let x = id; x && x !== '0'; x = N[x].p) if (!N[x].pre.every(y => done(y) || !S[y].R)) return false; return true; };
  const ico = id => { if (!p || !S[id].R || lck(id)) return ''; const f = done(id), nx = !f && ready(id); return `<i class="sb-d${f ? ' ok' : nx ? ' nx' : ''}"${ed && kkLeaf(id) ? ` data-kkt="${esc(id)}"` : ''}></i>`; };
  const pc = id => S[id].R ? S[id].n / S[id].R : 0;
  const lck = id => !!p && kkLock(p.id, id);
  const cls = id => { const wl = wks(id), inW = wS && wl.includes(wS), off = hasW && !pe && !inW && id !== sel; return (lck(id) ? ' lck' : '') + (id === sel ? ' sel' : '') + (id === arm ? ' arm' : '') + (inW ? ' w' : '') + (off ? ' off' : '') + (!S[id].R ? ' np' : ''); };
  const card = (id, sub) => { const n = N[id], f = pc(id), S0 = S[id];
    return `<button class="sb-c${sub ? ' sub' : ''}${cls(id)}" data-kkn="${id}"><span class="sb-h">${n.c ? `<i>${esc(n.c)}</i>` : ''}<b>${esc(n.t)}</b>${S0.R ? `<em class="${f === 1 ? 'ok' : ''}">${p ? S0.n + '/' + S0.R : Math.round(f * 100) + '%'}</em>` : ''}</span><span class="sb-b"><span style="width:${Math.round(f * 100)}%"${!p && f * 2 < 1 ? ' class="lo"' : ''}></span></span></button>`; };
  const nest = id => N[id].k.length > 0 && N[id].k.every(x => N[x].k.length);
  const grp = id => `<div class="sb-g" data-kg="${id}">${card(id)}${nest(id) ? `<div class="sb-sub">${N[id].k.map(x => card(x, 1)).join('')}</div>` : ''}</div>`;
  let h = `<div class="sb${pe ? ' pe' : ''}${lk ? ' lk' : ''}"><div class="sb-in"><svg class="sb-e" aria-hidden="true"></svg>${kkLv(C.fam).map(c => `<div class="sb-col">${c.map(grp).join('')}</div>`).join('')}</div></div>`;
  /* Kopf: Verband/Sdt, Wochen, Werkzeuge */
  const kids = p || g ? mem(g).map(x => [`p:${x.id}`, nameNV(x) || x.funktion || '?', [x], x === p]) : z ? z.gruppen.map(x => [`g:${x.id}`, x.name, mem(x)]) : d.zs.map(x => [`z:${x.id}`, x.name, x.gruppen.flatMap(mem)]);
  const lv = C.ids.filter(kkLeaf), sv = p ? (() => { let v = 0; for (let w = 1; w <= W; w++) { if (lv.filter(id => kkWo(id) === w).every(id => st(p, id) !== '')) v = w; else break; } return v; })() : 0;
  const edb = !kp ? '' : `${pe ? `<button class="ak-eye kk-pe kk-lk${lk ? ' on' : ''}" data-kklk title="Verbinden">${KT_I.link}</button>` : ''}<button class="ak-eye kk-pe${pe ? ' on' : ''}" data-kked title="Bearbeiten"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></button>`;
  const kSig = k => { if (k[0] === 'p') return `<svg viewBox="-40 -34 80 76" width="30" height="28">${lwSdt('ks' + k.slice(2))}</svg>`; const id = k.slice(2), zz = k[0] === 'z' ? D.zuege.find(x => x.id === id) : z, gg = k[0] === 'g' && zz ? zz.gruppen.find(x => x.id === id) : null; return kkSigSvg(k[0] === 'z' ? '●●●' : '●●', kkLab(zz, gg)); };
  const cnm = p ? nameNV(p) || p.funktion || 'Sdt' : g ? g.name : z ? z.name : (D.meta.verband || 'Kp');
  const me = `<button class="kk-me${ui.kkVb ? ' on' : ''}" data-kkvb title="Verband / Sdt">${p ? `<svg viewBox="-40 -34 80 76" width="34" height="32">${lwSdt('kkc')}</svg>` : kkSigSvg(g ? '●●' : z ? '●●●' : 'I', kkLab(z, g), 58)}<b>${esc(cnm)}</b><span class="kk-ar">▾</span></button>`;
  let vbp = ''; if (ui.kkVb) { const up = p ? ['g', g.name, '●●', kkLab(z, g)] : g ? ['z', z.name, '●●●', kkLab(z)] : z && (isKp() || d.zs.length > 1) ? ['r', isKp() ? (D.meta.verband || 'Kp') : 'Zug', 'I', kkLab()] : null;
    vbp = `<div class="kk-vb">${up ? `<button class="kk-sg kk-up" data-mobnav="akM|${up[0]}" title="${esc(up[1])}">${kkSigSvg(up[2], up[3], 72)}<span class="kk-sn">‹ ${esc(up[1])}</span></button>` : ''}${kids.map(([k, n, l, on]) => `<button class="kk-sg${on ? ' on' : ''}" data-mobnav="akM|${k}" title="${esc(n)}">${kSig(k)}<span class="kk-sn">${esc(n)}</span></button>`).join('')}</div>`; }
  let t = `<div class="lw2-top kk-top"><div class="kk-mew">${me}${vbp}</div>`;
  if (p) t += `<div class="lw-reg" title="erfüllt bis Woche"><svg viewBox="-40 -34 80 76" width="22" height="22">${lwSdt('lwr')}</svg><input type="range" class="lw-rng" data-kkrng="${esc(p.id)}" min="0" max="${W}" step="1" value="${sv}"${ed ? '' : ' disabled'}><b>W${sv}</b></div>`;
  t += `</div>`;
  /* gewählte Kompetenz */
  let a = '';
  if (sel) { const n = N[sel], S0 = S[sel], wl = wks(sel), path = []; for (let x = n.p; x && x !== '0'; x = N[x].p) path.unshift((N[x].c ? N[x].c + ' ' : '') + N[x].t);
    const par = n.p && n.p !== '0' ? n.p : null, leaf = kkLeaf(sel); let i = 0;
    a = `<div class="lw-inf lw2-inf kk-inf"><div class="lw-it">${par ? `<button class="lw-xb kk-bk" data-kkn="${par}" title="${esc(N[par].t)}">‹</button>` : ''}<span class="lw-itl"><span>${path.length ? `<small>${esc(path.join(' › '))}</small><br>` : ''}${pe ? `<input class="kk-tx" data-kktx="${esc(sel)}" value="${esc(n.t)}" maxlength="100" title="Bezeichnung">` : `<b>${n.c ? esc(n.c) + ' ' : ''}${esc(n.t)}</b>`}</span></span>${wl.length ? `<span class="kk-iw">W${wl.length > 2 ? wl[0] + '–' + wl[wl.length - 1] : wl.join(', ')}</span>` : ''}<button class="lw-xb" data-kksel="" title="schliessen">✕</button></div>`;
    if (pe) { const fl = kkFnOf(sel); a += `<div class="kk-fn">${[['', 'alle']].concat(FN_L.map(f => [f[0], f[0]])).map(([f, tl]) => { const on = f ? fl.includes(f) : !fl.length, F = FN_L.find(x => x[0] === f); return `<button class="kk-fb${on ? ' on' : ''}" data-kkfn="${esc(f)}" title="${esc(tl)}">${F ? fnSvg(F[2]) : 'alle'}</button>`; }).join('')}</div>`; }
    if (!leaf) { /* Subkompetenzen in Schichten: ↓ = Reihenfolge, Klammer = frei */
      const row = id => { const c = N[id], C0 = S[id], cw = wks(id), f = C0.R ? C0.n / C0.R : 0;
        return `<div class="kk-li sb-r${cls(id)}" style="--i:${i++}">${ico(id)}<button class="kk-ln" data-kkn="${id}">${c.c ? `<i>${esc(c.c)}</i> ` : ''}${esc(c.t)}${kkLeaf(id) ? '' : ' <span class="kk-ar">›</span>'}</button>${cw.length ? `<i class="kk-lw">${cw.join(' ')}</i>` : ''}${C0.R && !p ? `<span class="kk-lb"><span style="width:${Math.round(f * 100)}%" class="${f * 2 >= 1 ? '' : 'lo'}"></span></span>` : ''}${pe && !lk ? `<button class="sb-ins" data-kkins="${id}" title="danach einfügen">${KT_I.ins}</button>` : ''}</div>`; };
      a += `<div class="kk-ls sb-ls">${kkLv(n.k).map((l, j) => `${j ? '<div class="sb-ar"></div>' : ''}<div class="sb-ly${l.length > 1 ? ' set' : ''}">${l.map(row).join('')}</div>`).join('')}</div>`; }
    else if (p) { const v = st(p, sel); a += `<div class="lw-ia"><button class="lw-st lw-st-${v || 'leer'}" ${ed && v !== 'np' ? `data-kkms="${esc(p.id)}"` : 'disabled'} title="${v === 'ok' ? 'erfüllt' : v === 'np' ? 'nicht pflichtig' : 'offen'}">${v === 'ok' ? '✓' : v === 'np' ? '–' : ''}</button></div>`; }
    else { const lack = ps.filter(x => st(x, sel) === '');
      a += `<div class="lw-ia">${lwRing(S0.R ? Math.round(100 * S0.n / S0.R) : 0)}<b class="lw-cnt">${S0.n}/${S0.R}</b>${ed && lack.length ? `<button class="lw-all" data-kkall title="alle ✓">✓</button>` : ''}</div>`;
      if (!g) { const U = z ? z.gruppen.map(x => [`g:${x.id}`, x.name, mem(x), '●●']) : d.zs.map(x => [`z:${x.id}`, x.name, x.gruppen.flatMap(mem), '●●●']);
        a += `<div class="kk-ls">${U.map(([k, nm, P, sz]) => { const ok = P.filter(x => st(x, sel) === 'ok').length, no = P.filter(x => st(x, sel) === '').length, f = ok + no ? ok / (ok + no) : 0;
          return `<button class="kk-li kk-vu" data-mobnav="akM|${k}" style="--i:${i++}">${kkSigSvg(sz, k[0] === 'z' ? kkLab(D.zuege.find(x => x.id === k.slice(2))) : kkLab(z, z.gruppen.find(x => x.id === k.slice(2))), 56)}<span class="kk-ln">${esc(nm)}</span><span class="kk-cnt"><b class="ok">${ok}</b><b class="no">${no}</b></span><span class="kk-lb"><span style="width:${Math.round(f * 100)}%" class="${f * 2 >= 1 ? '' : 'lo'}"></span></span><span class="kk-ar">›</span></button>`; }).join('')}</div>`; }
      else a += `<div class="kk-ls">${lack.map(x => `<button class="kk-li kk-sd" ${inZug(x.gruppeId) ? `data-kkms="${esc(x.id)}"` : 'disabled'} style="--i:${i++}" title="✓"><svg viewBox="-40 -34 80 76" width="22" height="22">${lwSdt('kl' + i)}</svg><span class="kk-ln">${esc(nameNV(x) || x.funktion || '?')}</span><b class="kk-lc"></b></button>`).join('')}</div>`; }
    if (pe && !lk) a += `<div class="kk-add"><input class="kk-ni" data-kkni placeholder="+" maxlength="80"><button class="lw-all" data-kkadd title="Subkompetenz hinzufügen">+</button><button class="kk-del" data-kkdel title="löschen"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button></div>`;
    a += `</div>`; }
  else if (pe && !lk) a = `<div class="lw-inf kk-inf kk-inf0"><div class="kk-add"><input class="kk-ni" data-kkni placeholder="+ Kompetenz" maxlength="80"><button class="lw-all" data-kkadd title="Kompetenz hinzufügen">+</button></div></div>`;
  if (!D.meta.lwStart && isKp()) Promise.resolve().then(() => { if (!D.meta.lwStart) { D.meta.lwStart = lwMon(); D.meta.upd = nowISO(); touch(); } });
  Promise.resolve().then(kkFit);
  return `<div class="card lw kk"><div class="kk-side"><div class="pg-tools kk-pt"></div><div class="kk-ed">${edb}</div>${t}${a}</div>${h}</div>`;
}
/* Baum: Höhe bis zum unteren Rand, dann Verbindungen zeichnen (PC links → rechts, Handy oben → unten) */
/* Verbandswahl in die Kopfleiste links neben die Reiter (Joshua 11.12.2026) */
function kkHdr() { const me = document.querySelector('#view .kk-mew'), hi = document.querySelector('header.app-head .hdr-icons'); if (!me) return; document.querySelectorAll('header .kk-mew').forEach(e => e.remove()); if (hi) { me.classList.add('kk-hd'); const ft = hi.querySelector('#fk-ftabs'); hi.insertBefore(me, ft || hi.firstChild); } }
function kkFit() { kkHdr(); const w = document.querySelector('.sb'), n = w && w.querySelector('.sb-in'); if (!n) return; n.style.transform = ''; n.style.marginTop = ''; w.style.height = '';
  if (innerWidth > 700) { const r = w.getBoundingClientRect(), H = Math.max(240, innerHeight - r.top - 18), W = w.clientWidth, iw = n.scrollWidth, ih = n.scrollHeight, sc = Math.min(1, W / iw, H / ih);
    const sd = document.querySelector('.kk-side'); if (sd) sd.style.height = Math.max(240, innerHeight - sd.getBoundingClientRect().top - 18) + 'px';
    w.style.height = H + 'px'; n.style.transform = `scale(${sc})`; n.style.marginTop = Math.max(0, (H - ih * sc) / 2) + 'px'; n._sc = sc; } else n._sc = 1;
  kkEdges(); }
function kkEdges() { const w = document.querySelector('.sb-in'), sv = w && w.querySelector('.sb-e'); if (!sv) return; const N = kkCat().N, vert = innerWidth <= 700, R = w.getBoundingClientRect(), sc = w._sc || 1;
  const bx = e => { const r = e.getBoundingClientRect(); return { l: (r.left - R.left) / sc, r: (r.right - R.left) / sc, t: (r.top - R.top) / sc, b: (r.bottom - R.top) / sc }; };
  const cols = [...w.querySelectorAll('.sb-col')], cb = cols.map(bx), ci = {}, B = {}; cols.forEach((c, i) => c.querySelectorAll(':scope > .sb-g').forEach(gr => { const id = gr.dataset.kg; ci[id] = i; B[id] = bx(gr.querySelector(':scope > .sb-c')); }));
  const hi = new Set([ui.kkSel, ui.kkA].filter(Boolean)); let lo = '', on = '';
  /* Handy: volle Verbindung zweier Stufen = ein Pfeil */
  const full = new Set(); if (vert) cols.forEach((c, i) => { if (!cols[i + 1]) return; const sa = [...c.querySelectorAll(':scope > .sb-g')].map(e => e.dataset.kg), sb = [...cols[i + 1].querySelectorAll(':scope > .sb-g')].map(e => e.dataset.kg);
    if (sa.every(a => sb.every(b => N[a].nx.includes(b)))) { full.add(i); const x = (cb[i].l + cb[i].r) / 2, q = `<path d="M${x} ${cb[i].b + 2}V${cb[i + 1].t - 3}" marker-end="url(#sb-m)"/>`; if (sa.concat(sb).some(x => hi.has(x))) on += q; else lo += q; } });
  kkCat().fam.forEach(a => N[a].nx.forEach(b => { const A = B[a], Bb = B[b]; if (!A || !Bb) return; const i = ci[a], nx = cb[i + 1] || cb[i]; if (full.has(i) && ci[b] === i + 1) return;
    let dd; if (!vert) { const xm = (cb[i].r + nx.l) / 2, ya = (A.t + A.b) / 2, yb = (Bb.t + Bb.b) / 2; dd = `M${A.r} ${ya}H${xm}V${yb}H${Bb.l - 2}`; }
    else { const ym = (cb[i].b + nx.t) / 2, xa = (A.l + A.r) / 2, xb = (Bb.l + Bb.r) / 2; dd = `M${xa} ${A.b}V${ym}H${xb}V${Bb.t - 2}`; }
    const p = `<path d="${dd}" marker-end="url(#sb-m)"/>`; if (hi.has(a) || hi.has(b)) on += p; else lo += p; }));
  sv.setAttribute('width', w.scrollWidth); sv.setAttribute('height', w.scrollHeight);
  sv.innerHTML = `<defs><marker id="sb-m" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs><g class="lo">${lo}</g><g class="on">${on}</g>`; }
window.addEventListener('resize', () => kkFit());
/* Bedienung */
const KK_DT = {};
document.addEventListener('click', ev => { if (ev.target.closest && ev.target.closest('.kk-vb [data-mobnav]')) ui.kkVb = false; }, true);
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-kkn],[data-kkvb],[data-kksel],[data-kkw],[data-kked],[data-kklk],[data-kkfn],[data-kkms],[data-kkt],[data-kkall],[data-kkadd],[data-kkdel],[data-kkins]'); if (!b) return; ev.preventDefault();
  const D0 = b.dataset, N = kkCat().N, sel = ui.kkSel, E = isKp() && ui.kkEd;
  if (D0.kkn) { if (Date.now() < (KK_DT.skip || 0)) return; const id = D0.kkn, w = ui.kkW != null ? ui.kkW : lwWoNow();
    if (E && ui.kkLk && !b.classList.contains('kk-bk')) { const a = ui.kkA; if (!a || !N[a] || a === id || N[a].p !== N[id].p) ui.kkA = a === id ? null : id; else { kkLink(a, id); ui.kkA = null; } }
    else ui.kkSel = sel === id && !b.closest('.kk-inf') ? null : id; }
  else if (D0.kkvb != null) ui.kkVb = !ui.kkVb;
  else if (D0.kksel != null) ui.kkSel = null;
  else if (D0.kkw) { const w = +D0.kkw, cur = ui.kkW != null ? ui.kkW : lwWoNow(); ui.kkW = cur === w ? 0 : w; }
  else if (D0.kked != null) { if (!isKp()) return; ui.kkEd = !ui.kkEd; ui.kkLk = false; ui.kkA = null; }
  else if (D0.kklk != null) { if (!E) return; ui.kkLk = !ui.kkLk; ui.kkA = null; }
  else if (D0.kkfn != null) { if (!E || !sel) return; kkFnSet(sel, D0.kkfn); }
  else if (D0.kkms || D0.kkt) { const m = ui.akM || {}, P = D.personen.find(x => x.id === (D0.kkms || m.p)), id = D0.kkt || sel; if (!P || !inZug(P.gruppeId) || !id || !N[id]) return; const L = kkLeaves(id).filter(x => kkPfl(P, x)); kkSet(P.id, id, L.every(x => ausbGet(P.id, kkTh(x)) === 'ok') ? '' : 'ok'); touch(); }
  else if (D0.kkall != null) { const m = ui.akM || {}, z = D.zuege.find(x => x.id === m.z), g = z && z.gruppen.find(x => x.id === m.g), gs = g ? [g] : z ? z.gruppen : D.zuege.filter(x => inZug(x.id)).flatMap(x => x.gruppen);
    const P = D.personen.filter(x => gs.some(y => y.id === x.gruppeId) && !noAusb(x) && inZug(x.gruppeId)), L = kkLeaves(sel), v = P.every(x => L.every(l => !kkPfl(x, l) || ausbGet(x.id, kkTh(l)) === 'ok')) ? '' : 'ok'; P.forEach(x => kkSet(x.id, sel, v)); touch(); }
  else if (D0.kkadd != null) { const i = document.querySelector('[data-kkni]'), v = i && i.value.trim(); if (!v || !E) return; const id = 'n' + uid(), par = N[sel] ? sel : ''; spEdit(S => S.n.push({ i: id, t: v, p: par })); if (!par) ui.kkSel = id; KK_DT.fo = 1; }
  else if (D0.kkins) { const a = D0.kkins; if (!E || !N[a]) return; const id = 'n' + uid();
    spEdit(S => { const k = S.n.findIndex(x => x.i === a); S.n.splice(k + 1, 0, { i: id, t: 'Neu', p: N[a].p === '0' ? '' : N[a].p }); const nx = N[a].nx; S.e = S.e.filter(([x, y]) => !(x === a && nx.includes(y))); S.e.push([a, id]); nx.forEach(y => S.e.push([id, y])); });
    ui.kkSel = id; KK_DT.tx = 1; }
  else if (D0.kkdel != null) { if (!E || !N[sel] || !confirm('«' + N[sel].t + '»' + (N[sel].k.length ? ' mit allen Subkompetenzen' : '') + ' löschen?')) return; const gone = new Set(), w = x => { gone.add(x); N[x].k.forEach(w); }; w(sel); const n = N[sel];
    spEdit(S => { S.n = S.n.filter(x => !gone.has(x.i)); S.e = S.e.filter(([x, y]) => !gone.has(x) && !gone.has(y)); n.pre.forEach(x => n.nx.forEach(y => { if (!S.e.some(e => e[0] === x && e[1] === y)) S.e.push([x, y]); })); });
    ['kkFn'].forEach(k => kkMeta(k, m => { gone.forEach(x => delete m[x]); return m; })); ui.kkSel = n.p !== '0' ? n.p : null; }
  render();
  if (KK_DT.tx) { KK_DT.tx = 0; const i = document.querySelector('[data-kktx]'); if (i) { i.focus(); i.select(); } }
  if (KK_DT.fo) { KK_DT.fo = 0; const i = document.querySelector('[data-kkni]'); if (i) i.focus(); } });
document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.dataset && ev.target.dataset.kkni != null) { ev.preventDefault(); const b = document.querySelector('[data-kkadd]'); if (b) b.click(); } });
/* zweimal antippen = erfüllt / offen (Sdt) */
document.addEventListener('pointerdown', ev => { const b = ev.target.closest && ev.target.closest('[data-kkn]'); if (!b || ui.kkEd || b.classList.contains('kk-bk')) return; const n = b.dataset.kkn, now = Date.now(), m = ui.akM || {}, p = D.personen.find(x => x.id === m.p);
  if (KK_DT.n === n && now - KK_DT.t < 450 && p && inZug(p.gruppeId) && kkCat().N[n]) { KK_DT.n = null; KK_DT.skip = now + 500; const L = kkLeaves(n).filter(x => kkPfl(p, x)); kkSet(p.id, n, L.every(x => ausbGet(p.id, kkTh(x)) === 'ok') ? '' : 'ok'); ui.kkSel = n; touch(); render(); return; }
  KK_DT.n = n; KK_DT.t = now; });
/* Bezeichnung ändern (Kp); leer = bleibt */
document.addEventListener('change', ev => { const t = ev.target; if (!t.dataset || t.dataset.kktx == null || !isKp() || !ui.kkEd) return; const id = t.dataset.kktx, v = t.value.trim(); if (!kkCat().N[id] || !v) { setTimeout(render, 0); return; }
  spEdit(S => { const x = S.n.find(y => y.i === id); if (x) x.t = v; }); setTimeout(render, 0); });
document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.dataset && ev.target.dataset.kktx != null) { ev.preventDefault(); ev.target.blur(); } });
/* Regler: Sdt erfüllt bis Woche X */
document.addEventListener('input', ev => { const t = ev.target; if (!t.dataset || !t.dataset.kkrng) return; const b = t.nextElementSibling; if (b) b.textContent = 'W' + t.value; });
document.addEventListener('change', ev => { const t = ev.target; if (!t.dataset || !t.dataset.kkrng) return; const p = D.personen.find(x => x.id === t.dataset.kkrng); if (!p || !inZug(p.gruppeId)) return;
  const v = +t.value; kkCat().ids.filter(kkLeaf).forEach(id => { const w = kkWo(id); if (w && kkPfl(p, id)) lwSet(p.id, kkTh(id), w <= v ? 'ok' : ''); }); touch(); setTimeout(render, 0); });
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-akplan]'); if (!b) return; ev.preventDefault();
  const [el, l] = b.dataset.akplan.split('|'), nrs = l.split(','), n = new Date(); n.setDate(n.getDate() + 1); const pad2 = x => String(x).padStart(2, '0');
  const t = NEW({ id: 't' + uid(), datum: n.getFullYear() + '-' + pad2(n.getMonth() + 1) + '-' + pad2(n.getDate()), von: '08:00', bis: '09:00', element: el, kategorie: 'Ausbildung', kompetenzen: nrs.join(', '), taetigkeit: nrs.map(x => { const o = STOFF().find(y => String(y.nr) === x); return o ? akKurz(o) : x; }).join(', '), ort: '', abhaengig: '' });
  D.termine.push(t); touch(); if (typeof link === 'function') link('zeit:' + t.id); else { currentTab = 'termine'; ui.editTermin = t.id; D.meta.tag = t.datum; render(); } });
const PG_I = {
  gear: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  reset: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
  trash: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>',
  prev: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
  next: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  exp: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5M4 14v6h16v-6"/></svg>',
  imp: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M4 14v6h16v-6"/></svg>'
};
const _pgSet = {};
const pgIc = (ico, title, attr, cls = '') => `<button class="pg-ic${cls ? ' ' + cls : ''}" title="${esc(title)}" ${attr}>${PG_I[ico]}</button>`;
// Seitenkopf rechts: Icons + Zahnrad für die Einstellungen (Panel klappt darunter auf)
function pgTools(key, icons) { const st = _pgSet[key], on = ui.pgSet === key;
  return `<div class="pg-tools">${icons || ''}${st ? pgIc('gear', st.title, `data-pgset="${key}"`, on ? 'on' : '') : ''}</div>${st && on ? `<div class="pg-set"><div class="pg-set-h"><b>${esc(st.title)}</b><button class="small" data-pgset="${key}">✕</button></div><div class="grid-form">${st.inner}</div></div>` : ''}`; }
function setPanel(key, title, info, inner) {
  if (BM) { _pgSet[key] = { title, inner }; return ''; }
  return `<details class="card karte-set"${ui['set_' + key] ? ' open' : ''} ontoggle="ui['set_${key}']=this.open"><summary><b>${title}</b> <span class="hint" style="margin:0">${esc(info)}</span></summary><div class="grid-form">${inner}</div></details>`;
}
const metaF = (k, l, type = 'text', extra = '') => `<label>${l}<input data-meta="${k}" type="${type}" value="${esc(D.meta[k])}" ${extra}${isAdm() ? '' : ' disabled'}></label>`;
const metaL = (k, l) => `<label>${l}<input data-meta-list="${k}" value="${esc((D.meta[k] || []).join(', '))}"${isAdm() ? '' : ' disabled'}></label>`;
const isMob = () => BM && !!(window.matchMedia && matchMedia('(max-width:700px)').matches);
let _mobLast = null; window.addEventListener('resize', () => { const m = isMob(); if (_mobLast !== null && m !== _mobLast) render(); _mobLast = m; });
/* BM Handy: verschachtelte Auswahl Zug › Gruppe › Soldat */
function mobDrill(key, title) {
  const m = ui[key] || (ui[key] = {}), zs = D.zuege.filter(z => inZug(z.id));
  if (!isKp() && zs.length === 1) m.z = zs[0].id;
  const z = zs.find(x => x.id === m.z) || null, g = z && z.gruppen.find(x => x.id === m.g) || null, p = g && D.personen.find(x => x.id === m.p && x.gruppeId === g.id) || null;
  if (!z) { m.z = null; m.g = null; m.p = null; } else if (!g) { m.g = null; m.p = null; } else if (!p) m.p = null;
  const cr = [[isKp() || zs.length > 1 ? 'r' : null, isKp() ? 'Kp' : 'Zug'], z && [g ? 'z' : null, z.name], g && [p ? 'g' : null, g.name], p && [null, nameNV(p) || p.funktion || 'Soldat']].filter(Boolean);
  const crumb = `<div class="mob-crumb">${(z ? cr : [[null, title]]).map(([k, l], i, a) => k ? `<button class="mob-cb" data-mobnav="${key}|${k}">${esc(l)}</button>` : `<b>${esc(l)}</b>`).join('<span>›</span>')}</div>`;
  return { m, zs, z, g, p, crumb, back: z ? `<button class="mob-back" data-mobnav="${key}|${p ? 'g' : g ? 'z' : 'r'}">‹ zurück</button>` : '' };
}
const mobItem = (attr, main, sub, right) => `<button class="mob-item" ${attr}><span class="mi-t"><b>${main}</b>${sub ? `<small>${sub}</small>` : ''}</span>${right || ''}<span class="mi-go">›</span></button>`;
/* Abwesenheit: Symbol je Person (☀ Urlaub, Thermometer Krank), Fenster mit Art und Bereichskalender (1. Klick von, 2. Klick bis) */
const ABW_IC = { U: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  K: '<path d="M10 14.3V5a2 2 0 0 1 4 0v9.3a4 4 0 1 1-4 0z"/><path d="M12 9.5v7"/>', N: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M9 15h6"/>' };
const abwSvg = k => `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ABW_IC[k]}</svg>`;
const abwTxt = a => { const f = x => +x.slice(8) + '.' + +x.slice(5, 7) + '.'; return a && a.von ? f(a.von) + (a.bis && a.bis !== a.von ? '–' + f(a.bis) : '') : ''; };
const abwIc = p => { const k = abwOn(p); return k ? `<span class="ab-ic" title="${k === 'K' ? 'krank' : 'Urlaub'}">${abwSvg(k)}</span>` : ''; };
const abwBtn = p => { const a = p.abw && p.abw.von ? p.abw : null, on = abwOn(p), past = a && (a.bis || a.von) < isoDay(new Date());
  return `<button type="button" class="ab-b${a ? '' : ' leer'}${on ? ' on' : ''}${past ? ' alt' : ''}" data-abk="${esc(p.id)}" title="${a ? (a.a === 'K' ? 'krank ' : 'Urlaub ') + abwTxt(a) : 'Abwesenheit'}"${canEdit('personen', p) ? '' : ' disabled'}>${abwSvg(a ? a.a || 'U' : 'N')}${a ? `<span>${abwTxt(a)}</span>` : ''}</button>`; };
function abwPop() { let P = document.getElementById('ab-pop'); const st = ui.ab, p = st && D.personen.find(x => x.id === st.pid);
  if (!p) { if (P) P.remove(); ui.ab = null; return; }
  const a = p.abw || {}, sv = ui.dpM; ui.dpM = st.m || null; const cal = dpCal({ id: 'ab:' + p.id, datum: a.von || '', bisDatum: a.bis }).replace(/data-dpd="ab:[^|]*\|/g, 'data-abd="').replace(/data-dpm=/g, 'data-abm='); ui.dpM = sv;
  if (!P) { P = document.createElement('div'); P.id = 'ab-pop'; document.body.appendChild(P); }
  P.innerHTML = `<div class="ab-h">${['U', 'K'].map(k => `<button type="button" class="ab-a${a.von && (a.a || 'U') === k ? ' on' : ''}" data-aba="${k}" title="${k === 'K' ? 'krank' : 'Urlaub'}">${abwSvg(k)}</button>`).join('')}<span></span>${a.von ? `<button type="button" class="ab-a" data-ab0="1" title="keine Abwesenheit"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg></button>` : ''}</div>${cal}`;
  const b = document.querySelector(`[data-abk="${CSS.escape(p.id)}"]`), r = b ? b.getBoundingClientRect() : st.r || { left: 20, bottom: 80 }, W = document.documentElement.clientWidth, H = innerHeight, w = P.offsetWidth, h = P.offsetHeight;
  if (b) st.r = { left: r.left, bottom: r.bottom, top: r.top };
  P.style.left = Math.max(6, Math.min(W - w - 6, r.left)) + 'px'; P.style.top = Math.max(6, r.bottom + 4 + h > H ? (r.top || r.bottom) - h - 4 : r.bottom + 4) + 'px'; }
function abwRe() { render(); if (window.FK && FK.refresh) FK.refresh(); abwPop(); }
document.addEventListener('click', ev => { const P = document.getElementById('ab-pop'), b = ev.target.closest && ev.target.closest('[data-abk],[data-aba],[data-abd],[data-abm],[data-ab0]');
  if (!b) { if (P && !P.contains(ev.target)) { P.remove(); ui.ab = null; } return; }
  ev.preventDefault(); ev.stopPropagation();
  if (b.dataset.abk) { const o = ui.ab && ui.ab.pid === b.dataset.abk; if (P) P.remove(); ui.ab = o ? null : { pid: b.dataset.abk }; if (!o) abwPop(); return; }
  const st = ui.ab, p = st && D.personen.find(x => x.id === st.pid); if (!p || !canEdit('personen', p)) return; const a = p.abw && p.abw.von ? Object.assign({}, p.abw) : { a: 'U' }, td = isoDay(new Date());
  if (b.dataset.abm) { const [y, m] = (st.m || (a.von || td).slice(0, 7)).split('-').map(Number); st.m = isoDay(new Date(y, m - 1 + +b.dataset.abm, 1)).slice(0, 7); abwPop(); return; }
  if (b.dataset.ab0) { delete p.abw; P && P.remove(); ui.ab = null; stamp(p); touch(); abwRe(); return; }
  if (b.dataset.aba) { a.a = b.dataset.aba; if (!a.von) { a.von = td; st.step = 1; } }
  if (b.dataset.abd) { const d = b.dataset.abd; st.m = d.slice(0, 7); if (st.step && a.von && d >= a.von) { a.bis = d; st.step = 0; } else { a.von = d; delete a.bis; st.step = 1; } }
  p.abw = a; stamp(p); touch(); abwRe(); }, true);
const P_ST_SHORT = { 'einsatzfähig': 'einsatzfähig', 'abwesend': 'abwesend', 'verletzt (selbständig)': 'verletzt, selbst.', 'verletzt (nicht selbständig)': 'verletzt, nicht selbst.' };
const pAmp = p => pEf(p) ? (p.mat === 'Mangel' || p.mun === 'Mangel' ? 'gelb' : 'gruen') : pSt(p) === 'abwesend' ? 'gelb' : 'rot';
function viewSystemeMob() {
  const d = mobDrill('stM', 'Statusübersicht'), { z, g, p } = d, st = D.meta.systemTypen;
  let h = `<div class="card mob-card">${d.crumb}`;
  if (!z) { h += `${isKp() ? `<div class="mob-tools">${glEdBtn()}${kkBtn('kkk', 'kp', 'Kompetenzen')}${selBtn()}</div>` : ''}${glBar()}${isKp() ? glKdo() : ''}<div class="mob-list">${d.zs.map(z => { const s = sumStatus(z.gruppen.map(g => grStatus(g.id)));
      return mobItem(`data-mobnav="stM|z:${z.id}"`, esc(z.name), esc([z.fuehrer, z.gruppen.length + ' Gruppen'].filter(Boolean).join(' · ')), `${(R => lstChip(R, R.B) + ' ' + lstChip(R, R.W))(lstEval('zug', z.id))} <span class="pill amp-${s.amp}">${s.ef}/${s.best}</span>`); }).join('')}</div>${isKp() ? `<div class="mob-h">${esc(D.meta.verband || 'Kp')}</div>${lstBlock('kp', 'kp', D.meta.verband || 'Kp')}<div class="row-actions"><button data-addzug="1" class="ic-add" title="Zug hinzufügen">+</button></div>` : ''}`; }
  else if (!g) { h += `<div class="mob-tools mt-l">${glEdBtn()}</div>${lstBlock('zug', z.id, 'Z ' + z.name, { px: 300 })}<div class="rg-mg">${z.gruppen.map(g => { const R = lstEval('gr', g.id);
      return `<button class="rg-b" data-mobnav="stM|g:${g.id}"><b>${esc(g.name)}</b>${lstRing('gr', g.id, { px: 160 })}${R.auf ? `<span class="rg-auf ${R.aufOk ? 'ok' : 'no'}"><i>${R.aufOk ? '✓' : '✗'}</i></span>` : ''}</button>`; }).join('')}</div><div class="zug-cols"><div class="zug-card zc"${zcSt(zCol(z))}>${glZh(z)}${isAdm() ? `<button class="ic-add small gr-end" data-addgr="${z.id}" title="Gruppe hinzufügen">+</button>` : ''}</div></div>`; }
  else if (!p) { const sys = D.systeme[g.id] || (D.systeme[g.id] = {}), sd = inZug(g.id) ? '' : ' disabled', ps = D.personen.filter(x => x.gruppeId === g.id);
    h += `<div class="mob-tools mt-l">${glEdBtn()}</div>${lstBlock('gr', g.id, g.name, { px: 300 })}
    <div class="zug-cols"><div class="zug-card zc"${zcSt(zCol(z))}><div class="gr-list" data-egz="${z.id}">${glGr(g)}</div></div></div>
    ${miUsed([g.id]).length ? `<div class="mob-h">Mittel</div><div class="mob-form">${miUsed([g.id]).map(([k]) => `<label>${esc(MI_L(k))}${miCell(g.id, k, !!sd)}</label>`).join('')}${sd ? '' : `<label><button class="small" data-miweb="${g.id}"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/></svg></button></label>`}</div>` : ''}
    `; }
  else { const ok = canEdit('personen', p), a = k => `data-tbl="personen" data-id="${esc(p.id)}" data-key="${k}"${ok ? '' : ' disabled'}`, chips = (k, opts) => `<div class="mob-chips">${opts.map(o => `<button class="mob-chip${(p[k] || opts[0]) === o ? ' on' : ''}" data-pset="${esc(p.id)}|${k}|${esc(o)}"${ok ? '' : ' disabled'}>${esc(P_ST_SHORT[o] || o)}</button>`).join('')}</div>`;
    h += `<div class="rg-w">${lstRing('p', p.id, { px: 240 })}</div><div class="mob-h">Status</div>${chips('status', P_STATUS)}<div class="ab-row">${abwBtn(p)}</div>
    <div class="mob-form"><label>Material${chips('mat', ['ok', 'Mangel'])}</label><label>Munition${chips('mun', ['ok', 'Mangel'])}</label>
    <label>Grad<input ${a('grad')} value="${esc(p.grad || '')}"></label><label>Funktion<input ${a('funktion')} value="${esc(p.funktion || '')}"></label>
    <label class="mf-w">Name<input ${a('name')} value="${esc(p.name || '')}"></label><label class="mf-w">Mittel / Waffe<input ${a('mittel')} value="${esc(p.mittel || '')}"></label>
    <label class="mf-w">Bemerkung<textarea rows="3" ${a('bem')}>${esc(p.bem || '')}</textarea></label></div>`; }
  return h + (d.back ? `<div class="row-actions">${d.back}</div>` : '') + '</div>';
}
/* BM PC: Matrix mit Verbänden oben (Zug › Gruppe) und Mitteln links */
function viewSystemeMx() {
  const st = D.meta.systemTypen, zs = D.zuege.filter(z => inZug(z.id) && (!ui.statZug || z.id === ui.statZug || !zugOf(ui.statZug))), grs = zs.flatMap(z => z.gruppen.map(g => ({ z, g, s: grStatus(g.id) })));
  let h = setPanel('status', 'Einstellungen Statusübersicht', `Ruhe ≥ ${D.meta.ruheMin} h`, metaF('ruheMin', 'Ruhe mindestens (h pro 24 h)', 'number', 'min="0" max="24"') + (BM && isAdm() ? '<div class="gf-act"><button class="small danger" id="btn-reset-status">Status zurücksetzen</button></div>' : ''));
  const gb = glBar(); if (_pgSet.gl && _pgSet.status) _pgSet.status = { title: 'Einstellungen', inner: _pgSet.gl.inner + _pgSet.status.inner };
  h += `<div class="card"><div class="mx-head">${isKp() ? glKdo() : ''}${gb}<span style="flex:1"></span>${glEdBtn()}${kkBtn('kkk', 'kp', 'Kompetenzen ' + esc(D.meta.verband || 'Kp'))}${selBtn()}${pgTools('status', '')}</div>`;
  const ZO = ui.zkOpen || (ui.zkOpen = {});
  /* Statusringe je Zug (09.12.2026): Zug und Gruppen als konzentrische Kreise; Antippen öffnet Mittel (−/+) und Systeme */
  const GO = ui.gkOpen || (ui.gkOpen = {}), sysV = [['ok', 'ok'], ['eingeschränkt', 'eingeschr.'], ['ausgefallen', 'ausgef.'], ['n/a', 'n/a']];
  const aufL = R => R.auf ? `<div class="rg-auf ${R.aufOk ? 'ok' : 'no'}" title="${esc(R.auf.leistung + (R.aufOk ? '' : ': ' + lstMiss(R, R.aufC).map(k => k.lbl).join(', ')))}"><i>${R.aufOk ? '✓' : '✗'}</i>${esc(R.auf.taetigkeit || R.auf.leistung)}</div>` : '';
  /* Ohne Scrollen (Joshua 11.12.2026): Kp = Züge nebeneinander, Zug antippen = seine Gruppen nebeneinander; Ringgrösse passt sich der Breite an; Gruppe antippen = Mittel und Mitglieder darunter */
  const W = Math.max(560, ((document.getElementById('view') || {}).clientWidth || innerWidth) - 70), fit = (n, mx) => Math.max(120, Math.min(mx, Math.floor((W - (n - 1) * 14) / Math.max(1, n)) - 8));
  const zO = zs.find(z => ZO[z.id]) || (!isKp() ? zs[0] : null);
  const webB = z => { const web = z.gruppen.map(g => g.id); return web.some(g => inZug(g)) && webNow([z.id, ...web]) ? `<button class="small lst-web" data-miweb="${web.join(',')}" title="WEB: Ist aller Gruppen = Anfangsbestand">↺</button>` : ''; };
  const zT = (z, px) => `<div class="rg-t rg-tz${zO === z ? ' op' : ''}"><div class="rg-zh"><h3>${esc(z.name)}</h3>${webB(z)}</div><button class="rg-b" data-zkopen="${z.id}" title="${esc(z.name)}: Gruppen und Gliederung">${lstRing('zug', z.id, { px })}</button>${aufL(lstEval('zug', z.id))}</div>`;
  if (isKp() && zs.length) { const px = fit(zs.length, 250); h += `<div class="rg-row rg-fit">${zs.map(z => zT(z, px)).join('')}</div>`; }
  if (zO) { const z = zO, G = z.gruppen, px = fit(G.length + (isKp() ? 0 : 1), isKp() ? 190 : 230), og = G.filter(g => GO[g.id]);
    h += `<div class="rg-row rg-fit rg-gs">${isKp() ? '' : zT(z, fit(G.length + 1, 250))}${G.map(g => `<div class="rg-t${GO[g.id] ? ' op' : ''}"><button class="rg-b" data-gkopen="${g.id}" title="${esc(g.name)}: Mittel und Mitglieder"><b>${esc(g.name)}</b>${lstRing('gr', g.id, { px })}</button>${aufL(lstEval('gr', g.id))}</div>`).join('')}</div>`;
    const gk = g => { const ed = inZug(g.id), U = miUsed([g.id]); return `<div class="gk-det gk-row"><b>${esc(g.name)}</b>${U.map(([k]) => `<label class="gk-mi"><span>${esc(MI_L(k))}</span>${miCell(g.id, k, !ed)}</label>`).join('')}</div>`; };
    h += `<div class="zug-cols zug-opn"><div class="zug-card zc"${zcSt(zCol(z))}>${og.length ? og.map(gk).join('') : glZh(z)}<div class="gr-list" data-egz="${z.id}">${(og.length ? og : G).map(glGr).join('')}</div>${!og.length && isAdm() ? `<button class="ic-add small gr-end" data-addgr="${z.id}" title="Gruppe hinzufügen">+</button>` : ''}</div></div>`; }
  if (isKp()) h += zs.length ? '<div class="row-actions"><button data-addzug="1" class="ic-add" title="Zug hinzufügen">+</button></div>' : emptyPg(GL_IC, 'data-addzug="1"', 'Zug hinzufügen');
  return h + '</div>';
}
function viewSysteme() {
  if (isMob()) return viewSystemeMob();
  if (BM) return viewSystemeMx();
  const st = D.meta.systemTypen, open = ui.statOpen || (ui.statOpen = {});
  const ncol = st.length + 5;
  let h = setPanel('status', 'Einstellungen Statusübersicht', `Ampel gelb < ${D.meta.gelb} %, rot < ${D.meta.rot} % · ${st.length} Systemtypen`, metaF('gelb', 'Ampel gelb unter % einsatzfähig', 'number', 'min="0" max="100"') + metaF('rot', 'Ampel rot unter % einsatzfähig', 'number', 'min="0" max="100"') + metaL('systemTypen', 'Systemtypen (mit Komma getrennt)')) + `<div class="card"><h2>Statusübersicht pro Gruppe</h2>
    <div class="toolbar"><button class="small" id="stat-open-all">▾ alle aufklappen</button><button class="small" id="stat-close-all">▸ alle zuklappen</button><span style="flex:1"></span>${isAdm() ? '<button class="small danger" id="btn-reset-status" title="Alle Personen einsatzfähig, alle Systeme ok">Status zurücksetzen</button>' : ''}</div>
    <div class="tbl-wrap"><table class="ed stat"><tr><th style="width:34px"></th><th>Gruppe</th><th>Personal</th>${st.map(t => `<th>${esc(t)}</th>`).join('')}<th>Bemerkung</th><th>Ampel</th></tr>`;
  D.zuege.filter(z => inZug(z.id)).forEach(z => {
    h += `<tr><td colspan="${ncol}" style="font-weight:700;padding-top:10px">${esc(z.name)}</td></tr>`;
    z.gruppen.forEach(g => {
      const sys = D.systeme[g.id] || (D.systeme[g.id] = {});
      const s = grStatus(g.id), ed = inZug(g.id), sd = ed ? '' : ' disabled', isOpen = open[g.id] ?? !isKp();
      const ps = D.personen.filter(p => p.gruppeId === g.id);
      const extra = [s.abw ? s.abw + ' abw' : '', s.verl ? s.verl + ' verl' : '', s.mat ? 'Mat ' + s.mat : '', s.mun ? 'Mun ' + s.mun : ''].filter(Boolean).join(', ');
      h += `<tr class="${sd ? 'ro' : ''}${isOpen ? ' stat-open' : ''}"><td><button class="small" data-statgr="${g.id}" title="${isOpen ? 'zuklappen' : 'Soldaten anzeigen'}">${isOpen ? '▾' : '▸'}</button></td><td><b>${esc(g.name)}</b>${g.fuehrer ? ` <span class="hint" style="margin:0">${esc(g.fuehrer)}</span>` : ''}</td><td style="white-space:nowrap"><span class="pill amp-${s.amp}" data-statgr="${g.id}" style="cursor:pointer">${s.ef}/${s.best} einsatzfähig</span>${extra ? ` <span class="hint" style="margin:0">${esc(extra)}</span>` : ''}</td>${st.map(t => `<td>${sel(sys[t] || 'ok', S_STATUS, `data-sys="${g.id}" data-t="${esc(t)}"${sd}`)}</td>`).join('')}<td><input data-sys="${g.id}" data-t="bem" value="${esc(sys.bem)}"${sd}></td><td><span class="pill amp-${s.amp}">${s.amp === 'na' ? '–' : s.amp}</span></td></tr>`;
      if (isOpen) h += `<tr class="stat-sub"><td></td><td colspan="${ncol - 1}">${ps.length ? editTable('personen', ps, [
        { key: 'funktion', label: 'Funktion', w: '120px' }, { key: 'grad', label: 'Grad', w: '70px' }, { key: 'name', label: 'Name' }, { key: 'mittel', label: 'Mittel / Waffe' },
        { key: 'status', label: 'Status', type: 'select', options: P_STATUS, w: '190px' }, { key: 'abw', label: 'Abwesend', type: 'html', html: abwBtn, w: '150px' }, { key: 'mat', label: 'Mat', type: 'select', options: ['ok', 'Mangel'], w: '85px' }, { key: 'mun', label: 'Mun', type: 'select', options: ['ok', 'Mangel'], w: '85px' }, { key: 'bem', label: 'Bemerkung' }
      ], { rowClass: r => !pEf(r) ? 'pers-warn' : '' }) : '<p class="hint">Noch keine Soldaten in dieser Gruppe.</p>'}${ed ? `<div class="row-actions" style="margin-top:4px"><button class="ic-add small" data-addperson="${g.id}" title="Soldat hinzufügen">+</button></div>` : ''}</td></tr>`;
    });
  });
  return h + '</table></div></div>';
}

/* ---- Termine ---- */
function viewTermine() {
  return viewKalender(''); // Listenansicht entfernt (Joshua 25.11.)
}

/* ---- Kalender (Wochenansicht) ---- */
const SNAP = 15, LANE_H = 42, LBL_W = 112; let HOUR_W = 66;
const calN = () => ui.calDays || (typeof AP_SW !== 'undefined' && AP_SW ? 3 : 7);
/* Stundenbreite: Zeitachse füllt die verfügbare Breite (07.12.2026) */
const calHourW = hours => { if (typeof AP_SW !== 'undefined' && AP_SW) return 66; const h = document.getElementById('cal-host'), w = (h && h.clientWidth) || (window.innerWidth - 40); return Math.max(48, Math.floor((w - LBL_W - 6) / Math.max(1, hours))); };
let _calRz = 0; window.addEventListener('resize', () => { clearTimeout(_calRz); _calRz = setTimeout(() => { if (currentTab === 'termine' && document.getElementById('cal-host')) render(); }, 200); });
function calDays() { const mo = mondayOf(D.meta.tag); return [0, 1, 2, 3, 4, 5, 6].map(i => addDays(mo, i)); }
function layoutDay(items, minDur = 20) {
  // Überlappende Termine nebeneinander anordnen
  const out = []; let cluster = [], clusterEnd = -1;
  const flush = () => {
    const cols = [];
    cluster.forEach(it => { let c = cols.findIndex(end => end <= it.s); if (c < 0) { c = cols.length; cols.push(it.ve); } else cols[c] = it.ve; it.col = c; });
    cluster.forEach(it => { it.ncol = cols.length; out.push(it); });
    cluster = []; clusterEnd = -1;
  };
  items.forEach(it => { it.ve = Math.max(it.e, it.s + (typeof minDur === 'function' ? minDur(it) : minDur)); if (cluster.length && it.s >= clusterEnd) flush(); cluster.push(it); clusterEnd = Math.max(clusterEnd, it.ve); });
  if (cluster.length) flush();
  return out;
}
function calLanes() {
  const f = isKp() ? (ui.calFilter || 'all') : ROLE;
  const lanes = UOS ? [] : [{ id: 'kp', name: 'Kp' }];
  D.zuege.forEach(z => { if (f === 'all' || f === z.id) { lanes.push({ id: z.id, name: UOS ? 'Klasse ' + z.name : z.name }); if (!isKp()) z.gruppen.forEach(g => lanes.push({ id: g.id, name: UOS ? g.name : grLbl(z, g), gr: true })); } });
  extList().forEach(x => lanes.push({ id: x.id, name: x.name, ext: true, tag: x.tag || '' }));
  if (typeof AP_SW !== 'undefined' && AP_SW) return lanes.filter(l => l.id !== (isKp() ? 'kp' : ROLE));
  return lanes;
}
const laneOf = id => { const e = el(id); if (e.type === 'ext') return id; if (e.type === 'kp') return UOS && D.zuege[0] ? D.zuege[0].id : 'kp'; if (!isKp() && e.type === 'gr' && inZug(id)) return id; return e.zugId || 'kp'; };
/* weitere Tage beim Scrollen ans Ende */
function calMoreObs(v) { if (isMob() || calN() !== 3 || (typeof AP_SW !== 'undefined' && AP_SW) || (ui.calMore || 0) >= 25 || !window.IntersectionObserver) return; const w = v.querySelector('.cal-wrap'); if (!w) return;
  const x = document.createElement('div'); x.className = 'cal-more'; w.after(x);
  const o = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting) || !x.isConnected) return; o.disconnect(); const sc = [...document.querySelectorAll('*')].filter(e => e.scrollTop > 0).map(e => [e, e.scrollTop]), wy = scrollY;
    ui.calMore = (ui.calMore || 0) + 3; render(); sc.forEach(([e, t]) => { const q = e.id ? document.getElementById(e.id) : e; if (q) q.scrollTop = t; }); scrollTo(0, wy); }, { rootMargin: '0px 0px 200px 0px' });
  const go = () => { removeEventListener('wheel', go, true); removeEventListener('touchmove', go, true); removeEventListener('keydown', go, true); if (x.isConnected) o.observe(x); }; if (ui.calMore) setTimeout(go, 300); else { addEventListener('wheel', go, true); addEventListener('touchmove', go, true); addEventListener('keydown', go, true); } }
function calShownDays() {
  if (!ui.calDays && isMob()) ui.calDays = 1;
  const all = calDays(), n = calN();
  if (n === 1) return [D.meta.tag];
  if (n === 3) return Array.from({ length: 3 + (typeof AP_SW !== 'undefined' && AP_SW ? 0 : ui.calMore || 0) }, (_, i) => addDays(D.meta.tag, i));
  return all.slice(0, n);
}
/* Handy: Agenda (Tagesleiste, Verband-Chips, Terminliste) */
function calAgendaMob(lanes) {
  const d = D.meta.tag, WD = ['Mo','Di','Mi','Do','Fr','Sa','So'], ids = new Set(lanes.filter(ln => !ln.ext || extOn(ln, d)).map(ln => ln.id)), f = ui.calFilter || 'all';
  const strip = `<div class="ag-days">${calDays().map((x, i) => `<button class="ag-d${x === d ? ' on' : ''}" data-agday="${x}"><small>${WD[i]}</small><b>${+x.slice(8)}</b>${D.termine.some(t => t.datum === x && ids.has(laneOf(t.element))) ? '<i></i>' : ''}</button>`).join('')}</div>`;
  const its = dayItems(d).filter(x => ids.has(laneOf(x.t.element)));
  const list = its.length ? its.map(x => { const t = x.t, ep = t.kategorie === 'Entscheidpunkt', e = el(t.element);
      return `<button class="ag-it ${ep ? 'ep' : (KAT_CLASS[t.kategorie] || 'k-bes')}${elZCol(t.element) ? ' zc' : ''}${ui.editTermin === t.id ? ' sel' : ''}" data-agid="${esc(t.id)}" style="${elZCol(t.element) ? '--zc:' + elZCol(t.element) + ';' : ''}${t.betreuung ? 'border-left-color:' + btrCol(t.betreuung) : ''}"><span class="ag-sig">${(window.fkSigIcon && fkSigIcon(t.element)) || ''}</span><span class="ag-tx"><span class="ag-tm">${x.carry ? '◂ ' : ''}${fmtMin(x.s)}${ep ? '' : '–' + fmtMin(x.e)}</span><b>${ep ? '◆ ' : ''}${esc(t.taetigkeit || '(ohne Titel)')}</b><small>${esc([(window.fkSigIcon && fkSigIcon(t.element)) ? '' : e.short || e.name, t.ort, t.betreuung].filter(Boolean).join(' · '))}</small></span></button>`; }).join('') : '<p class="ag-empty">Keine Termine</p>';
  const btd = lanes.filter(ln => ids.has(ln.id) && (f === 'all' || ln.id === f || laneOf(ln.id) === f)).map(ln => btdBtn(d, ln.id, ln.name)).join('');
  return `<div class="ag">${strip}${btd ? `<div class="ag-btd">${btd}${btdMailBtn(d)}</div>` : ''}<div class="ag-list" id="ag-list">${list}</div></div>`;
}
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-agday],[data-agf],[data-agid]'); if (!b) return;
  if (b.dataset.agday) { D.meta.tag = b.dataset.agday; ui.editTermin = null; touch(); }
  else if (b.dataset.agf) ui.calFilter = b.dataset.agf;
  else { ui.editTermin = b.dataset.agid; }
  render(); });
{ let sx = 0, sy = 0, on = false;
  document.addEventListener('touchstart', ev => { on = !!(ev.target.closest && ev.target.closest('#ag-list')) && ev.touches.length === 1; if (on) { sx = ev.touches[0].clientX; sy = ev.touches[0].clientY; } }, { passive: true });
  document.addEventListener('touchend', ev => { if (!on) return; on = false; const t = ev.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; if (Math.abs(dx) > 70 && Math.abs(dy) < 50) { D.meta.tag = addDays(D.meta.tag, dx < 0 ? 1 : -1); ui.editTermin = null; touch(); render(); } }, { passive: true }); }
/* Handy: ein Tag vertikal (Zeit von oben nach unten, je Verband eine Spalte) */
function viewKalender(seg) {
  // Horizontal wie im Ausdruck: Zeit von links nach rechts, pro Tag eine Zeile je Verband (Kp, Züge)
  const days = calShownDays(), lanes = calLanes(), s0 = D.meta.startH * 60, e0 = D.meta.endH * 60;
  const hours = (e0 - s0) / 60; HOUR_W = calHourW(hours); const TW = hours * HOUR_W;
  if (!(typeof AP_SW !== 'undefined' && AP_SW) && !isMob()) setTimeout(() => { if (document.getElementById('cal-host') && calHourW(hours) !== HOUR_W && !calDrag) refreshCal(); }, 0);
  const fOpts = isKp() ? [['all', 'alle'], ...D.zuege.map(z => [z.id, z.name])] : [[ROLE, roleZug() ? roleZug().name : '']];
  let ticks = '';
  for (let h = D.meta.startH; h < D.meta.endH; h++) ticks += `<span style="left:${(h * 60 - s0) / 60 * HOUR_W}px">${pad(h % 24)}:00</span>`;
  let body = '';
  const lanes0 = lanes, AP0 = typeof AP_SW !== 'undefined' && AP_SW;
  days.forEach(d => { const Z = AP0 ? null : glZFor(d), z0 = D.zuege; if (Z) { D.zuege = Z; _elCache = null; } try { const lanes = Z ? calLanes() : lanes0;
    const dayIt = dayItems(d).filter(x => x.e > s0 && x.s < e0 || (x.t.kategorie === 'Entscheidpunkt' && x.s >= s0 && x.s < e0));
    const isT = d === (() => { const n = new Date(); return n.getFullYear() + '-' + pad(n.getMonth() + 1) + '-' + pad(n.getDate()); })(), nowM = new Date().getHours() * 60 + new Date().getMinutes(), nowL = isT && nowM >= s0 && nowM < e0 ? `<div class="cal-nowl" style="left:${(nowM - s0) / 60 * HOUR_W}px"></div>` : '';
    const fold = !AP0 && !ui.calNoFold && !isMob() && days.length > 1 && d !== D.meta.tag && !isT, emp = fold && !dayIt.length;
    body += `<div class="calh-day${d === D.meta.tag ? ' on' : ''}${BM && days.indexOf(d) > 0 ? ' slim' : ''}${isT ? ' istoday' : ''}${emp ? ' cal-emp' : ''}" data-setday="${d}" title="Als Tag für die Druckansichten wählen"><div class="calh-lbl">${esc(BM ? fmtDay(d).split(',')[0].slice(0, 2) : fmtDay(d).split(',')[0])} ${fmtDayShort(d)}${btdMailBtn(d)}${BM && isKp() ? `<button class="cal-extadd" data-extadd="${d}" title="Zusätzlicher Verband / Det nur für diesen Tag">+</button>` : ''}</div><div class="calh-ticks" style="width:${TW}px">${BM && days.indexOf(d) > 0 ? '' : ticks}${nowL}</div></div>`;
    if (emp) return;
    lanes.forEach(ln => { if (ln.ext && !extOn(ln, d)) return;
      if (fold && !dayIt.some(x => laneOf(x.t.element) === ln.id)) return;
      const items = layoutDay(dayIt.filter(x => laneOf(x.t.element) === ln.id), BM ? it => { return Math.max(it.e - it.s, 24 / HOUR_W * 60); } : it => (it.e - it.s) / 60 * HOUR_W < 90 ? 270 : 20); // kurze Termine: Platz für die Beschriftung daneben
      const nc = items.reduce((m, x) => Math.max(m, x.ncol), 1);
      let evs = '';
      items.forEach(x => {
        const t = x.t, ep = t.kategorie === 'Entscheidpunkt';
        const a = Math.max(x.s, s0), b = Math.min(ep ? x.s + 30 : x.e, e0);
        const left = (a - s0) / 60 * HOUR_W; let wid = Math.max(16, (b - a) / 60 * HOUR_W - 2);
        const cls = ep ? 'ep' : (KAT_CLASS[t.kategorie] || 'k-bes');
        const e = el(t.element), who = e.type === 'gr' ? e.short : '';
        const ro = !canEdit('termine', t), narrow = wid < 90;
        const meta = [kompText(t), who, t.ort, t.kategorie !== 'Ausbildung' && !ep ? t.kategorie : '', t.abhaengig ? '⟵ ' + t.abhaengig : ''].filter(Boolean).join(' · ');
        if (narrow) wid = Math.max(wid, 22);
        if (BM) { const nx = items.filter(y => y !== x && y.col === x.col && y.s >= x.s && y.s >= Math.min(x.e, x.s + 1)).reduce((m, y) => Math.min(m, y.s), e0), av = Math.max(wid - 12, (Math.min(nx, e0) - a) / 60 * HOUR_W - 16);
          evs += `<div class="cal-ev bmv ${cls}${ro ? ' ro' : ''}${ui.editTermin === t.id ? ' sel' : ''}${calSelS().has(t.id) ? ' msel' : ''}" data-id="${esc(t.id)}" data-s="${x.s}" data-e="${x.e}" data-carry="${x.carry ? 1 : 0}" style="left:${left}px;width:${wid}px;top:${x.col * LANE_H + 2}px;height:${LANE_H - 4}px${t.betreuung ? ';border-left-color:' + btrCol(t.betreuung) : ''}" title="${esc(fmtMin(x.s) + (ep ? '' : '–' + fmtMin(x.e)) + ' ' + (t.taetigkeit || '') + (t.ort ? ' | ' + t.ort : '') + (t.betreuung ? ' | ' + t.betreuung : ''))}"><div class="l1" style="max-width:${av}px"><span class="ti">${ep ? '◆ ' : ''}${esc(t.taetigkeit || '(ohne Titel)')}</span></div>${t.ort || t.betreuung ? `<div class="mt" style="max-width:${av}px">${t.ort ? `<svg class="mt-i" viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11z"/></svg>${esc(t.ort)}` : ''}${t.betreuung ? ` <b class="mt-b">${esc(t.betreuung)}</b>` : ''}</div>` : ''}${ep || x.carry || ro ? '' : '<div class="rz"></div>'}</div>`; return; }
        evs += `<div class="cal-ev ${cls}${narrow ? ' short' : ''}${ro ? ' ro' : ''}${ui.editTermin === t.id ? ' sel' : ''}${calSelS().has(t.id) ? ' msel' : ''}" data-id="${esc(t.id)}" data-s="${x.s}" data-e="${x.e}" data-carry="${x.carry ? 1 : 0}" style="left:${left}px;width:${wid}px;top:${x.col * LANE_H + 2}px;height:${LANE_H - 4}px" title="${esc(fmtMin(x.s) + (ep ? '' : '–' + fmtMin(x.e)) + ' ' + (t.taetigkeit || '') + (t.betreuung ? ' | Btr ' + t.betreuung : '') + (meta ? ' | ' + meta : ''))}">
          ${narrow ? btrDot(t.betreuung, 1) : `<div class="l1"><span class="tm">${ep ? '◆ ' + fmtMin(x.s) : (x.carry ? '◂ ' : '') + fmtMin(x.s) + (narrow ? '' : '–' + fmtMin(x.e))}</span> ${btrDot(t.betreuung, 1)}<span class="ti">${esc(t.taetigkeit || '(ohne Titel)')}</span>${t.betreuung && !narrow ? ` <b class="btr" style="color:${btrCol(t.betreuung)}">${esc(t.betreuung)}</b>` : ''}</div>
          ${meta ? `<div class="mt">${esc(meta)}</div>` : ''}`}
          ${ep || x.carry || ro ? '' : '<div class="rz"></div>'}</div>`;
        if (narrow) evs += `<div class="cal-out" style="left:${left + wid + 4}px;top:${x.col * LANE_H + 2}px;height:${LANE_H - 4}px"><span class="tm">${ep ? '◆ ' : ''}${fmtMin(x.s)}${ep ? '' : '–' + fmtMin(x.e)}</span> <b>${esc(t.taetigkeit || '(ohne Titel)')}</b>${t.betreuung ? ` <b style="color:${btrCol(t.betreuung)}">${esc(t.betreuung)}</b>` : ''}${meta ? `<div class="mt">${esc(meta)}</div>` : ''}</div>`;
      });
      body += `<div class="calh-row${d === D.meta.tag ? ' today' : ''}${ln.ext ? ' ext' : ''}${elZCol(ln.id) ? ' zc' : ''}"${zcSt(elZCol(ln.id))}><div class="calh-lbl"><span class="calh-nm">${esc(ln.name)}</span>${btdBtn(d, ln.id)}${ln.ext ? `<span class="ext-b"><button class="small" data-extren="${esc(ln.id)}" title="Umbenennen">✎</button><button class="small danger" data-extdel="${esc(ln.id)}" title="Zeile entfernen">✕</button></span>` : ''}</div><div class="cal-col${inZug(ln.id) ? '' : ' locked'}" data-day="${d}" data-lane="${ln.id}" style="width:${TW}px;height:${nc * LANE_H}px">${nowL}${evs}</div></div>`;
    });
  } finally { if (Z) { D.zuege = z0; _elCache = null; } } });
  const t = ui.editTermin && D.termine.find(x => x.id === ui.editTermin);
  const panel = t ? calPanel(t) : '';
  const all = calDays(), mo = all[0], so = all[6];
  return setPanel('sync', 'Einstellungen Synchromatrix', `Zeitraster ${String(D.meta.startH).padStart(2, '0')}–${String(D.meta.endH).padStart(2, '0')} Uhr · Betreuung ${(D.meta.betreuer || []).join(', ')}`, (BM ? `<label>Tage${sel(ui.calDays || 7, [[3, 'ab gewähltem Tag'], [7, 'Mo–So'], [5, 'Mo–Fr'], [1, 'nur gewählter Tag']], 'id="cal-days"')}</label>` + (UOS ? '' : `<label>Verband${sel(ui.calFilter || 'all', fOpts, 'id="cal-filter"')}</label>`) : '') + metaF('startH', 'Zeitraster von', 'number', 'min="0" max="23" title="Stunde"') + metaF('endH', 'Zeitraster bis', 'number', 'min="1" max="30" title="Stunde, max. 30 = 06:00 Folgetag"') + (BM ? '' : metaL('betreuer', 'Betreuung (Kürzel)').replace('<label>', '<label class="gf-w">')) + (BM && isAdm() ? '<div class="gf-act"><button class="small danger" id="btn-clear-ops">Alle Termine löschen</button></div>' : '')) + `<div class="card">${BM ? '' : `<h2>Synchromatrix: Woche ${fmtDayShort(mo)}–${fmtDayShort(so)}${so.slice(0, 4)}</h2>`}
    
    <div class="toolbar">${seg}${isMob() ? '<button id="cal-add" class="cal-addb" title="Neuer Termin">+</button>' : ''}${BM ? '' : '<button id="cal-prev" class="small">◂ Woche</button><button id="cal-next" class="small">Woche ▸</button>'}
      ${BM ? '' : `<label>Tage ${sel(ui.calDays || 7, [[7, 'Mo–So'], [5, 'Mo–Fr'], [1, 'nur gewählter Tag']], 'id="cal-days"')}</label>`}
      ${UOS || BM ? '' : `<label>Züge ${sel(ui.calFilter || 'all', fOpts, 'id="cal-filter"')}</label>`}
      ${BM ? '' : '<button class="ic-add small" data-extadd="1" title="Verband / Det hinzufügen">+</button>'}${BM ? `<span class="cal-nav">${pgIc('prev', 'Vorherige Woche', 'id="cal-prev"')}<h2 class="cal-tit cal-tw" id="cal-tw" title="Woche wählen">${calTitHTML(mo, so)}</h2>${pgIc('next', 'Nächste Woche', 'id="cal-next"')}</span>` : ''}<span style="flex:1"></span>${BM ? pgTools('sync', '') : `${isAdm() ? '<input type="file" id="file-termine" accept=".json,application/json" hidden>' : ''}${isAdm() ? '<button class="small danger" id="btn-clear-ops" title="Alle Termine löschen (inkl. Aufträge und Anträge)">Termine leeren</button>' : ''}`}</div>
    ${isMob() ? calAgendaMob(lanes) : `<div id="cal-host"><div class="cal-wrap"><div class="calh" id="cal" style="--hw:${HOUR_W}px;width:${TW + LBL_W}px">
      ${body}</div></div></div>`}
    ${BM ? '' : `<div class="sm-legend" style="font-size:12px;margin-top:8px"><span><i class="k-auftrag"></i>Ausbildung</span><span><i class="k-log"></i>Logistik</span><span><i class="k-san"></i>Sanität</span><span><i class="k-rap"></i>Rapport</span><span><i class="k-mdg"></i>Meldung</span><span><i class="k-bes"></i>Besonderes</span></div>`}
  </div>${panel}`;
}
/* Inhalt eines Auftrags: Verweis auf Kompetenz-Nummern der Ausbildungskontrolle, z.B. «45, 46, 49-50» */
function parseKomp(str) {
  const out = [];
  String(str || '').split(/[,;\s]+/).forEach(part => { const m = /^(\d+)\s*[-–]\s*(\d+)$/.exec(part); if (m) { for (let i = +m[1]; i <= +m[2] && i - +m[1] < 100; i++) out.push(String(i)); } else if (/^(K?\d+(\.\d+)*|n\w+)$/.test(part)) out.push(part); });
  return [...new Set(out)];
}
const kompNr = t => t && t.kategorie === 'Ausbildung' && t.kompetenzen && parseKomp(t.kompetenzen).length ? ' (Nr ' + parseKomp(t.kompetenzen).join(', ') + ')' : '';
const kompText = t => t && t.kategorie === 'Ausbildung' && t.kompetenzen ? parseKomp(t.kompetenzen).map(n => { const o = STOFF().find(x => String(x.nr) === n); return n + (o ? ' ' + o.titel : ''); }).join('; ') : '';
/* Symbole der Kompetenz-Kategorien */
const AK_IC = {
  'Grundlagen': '<path d="M4 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-7"/><path d="M20 5v13h-7"/>',
  'Überleben': '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M12 8v7M8.5 11.5h7"/>',
  'Bewegen': '<path d="M13 4l-2 5 3 3-1 8M11 9l-4 2v4M14 12l4 1"/><circle cx="14" cy="2.8" r="1.6"/>',
  'Wirken': '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  'Spezialisieren': '<path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z"/>',
  'Sich schützen': '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
  'Kommunizieren': '<rect x="7" y="8" width="10" height="13" rx="2"/><path d="M10 8V3M10 12h4M10 15.5h4"/>',
  'Beobachten & Melden': '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/>',
  'Bewegen & Beobachten': '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/>',
  'Wachtdienst': '<path d="M5 21V4"/><path d="M5 9h15l-2 3H5"/><path d="M3 21h4"/>',
  'Sturmgewehr': '<path d="M2 11h14l3-2h3v3h-6l-1 2h-3l-1 4H8l1-4H2z"/>',
  'Pistole': '<path d="M4 8h15v4H11l-1 2H8l-1 5H4l1-6H4z"/>',
  'Handmunition': '<ellipse cx="12" cy="14.5" rx="5" ry="6"/><path d="M10 8.5V6h4v2.5M14 6l3-2M7.5 13h9M7.5 16.5h9"/>',
  'Zusatzsysteme': '<circle cx="12" cy="12" r="7.5"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/><circle cx="12" cy="12" r="1"/>',
  'Kämpfen im Verband': '<circle cx="8" cy="7" r="2.6"/><circle cx="16" cy="7" r="2.6"/><path d="M3 20c0-4 2.2-6.5 5-6.5s5 2.5 5 6.5M11 20c0-4 2.2-6.5 5-6.5s5 2.5 5 6.5"/>',
  'Verband': '<rect x="3" y="6" width="18" height="12" rx="1"/><path d="M3 6l18 12M21 6L3 18M9 3h6"/>',
  'Spezialisierung': '<path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z"/>',
  'Verbandsausbildung': '<rect x="3" y="6" width="18" height="12" rx="1"/><path d="M3 6l18 12M21 6L3 18"/>',
  'Körperlicher Zwang': '<path d="M7 11V7.5a1.5 1.5 0 0 1 3 0V11M10 10V6a1.5 1.5 0 0 1 3 0v4M13 10V6.5a1.5 1.5 0 0 1 3 0V12M16 11a1.5 1.5 0 0 1 3 0v2c0 4-2.5 7-6.5 7S7 18 6 15l-1.5-3.5a1.4 1.4 0 0 1 2.4-1.3L8 12"/>',
  'RSG': '<rect x="8" y="8" width="8" height="13" rx="2"/><path d="M10 8V5h4v3M14 5h3M19 3.5l1.5-1M19 5h2.5M19 6.5l1.5 1"/>',
  'Nacht': '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  'HOK': '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>' };
['Umgangsformen:Grundlagen', 'Stgw:Sturmgewehr', 'Pist:Pistole', 'GWA:Zusatzsysteme', 'Handwurfmunition:Handmunition', 'Agieren im Verband:Kämpfen im Verband'].forEach(x => { const [a, b] = x.split(':'); AK_IC[a] = AK_IC[b]; });
const akIc = (k, s) => AK_IC[k] ? `<svg class="ak-ic" viewBox="0 0 24 24" width="${s || 18}" height="${s || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${AK_IC[k]}</svg>` : '';
/* Kompetenz im Termin: ganze Kompetenz, Gruppe (z.B. K9.1 LMG) oder einzelne Subkompetenz; › = Reihenfolge laut Stoffplan */
function kpTree(t, nrs, kat) { const C = kkCat(), N = C.N, top = C.fam.find(id => N[id].t === kat); if (!top) return ''; const on = id => kkLeaves(id).every(l => nrs.includes(l)), part = id => kkLeaves(id).some(l => nrs.includes(l));
  const chip = id => `<button type="button" class="kp-c${on(id) ? ' on' : ''}" data-kpn="${esc(t.id)}|${id}" title="${esc(N[id].t)}">${esc(KK_K[N[id].t] || N[id].t)}</button>`;
  const head = id => `<button type="button" class="kp-g${on(id) ? ' on' : part(id) ? ' pt' : ''}" data-kpn="${esc(t.id)}|${id}">${N[id].c ? `<i>${esc(N[id].c)}</i>` : ''}<b>${esc(N[id].t)}</b></button>`;
  const lay = id => kkLv(N[id].k).map(l => l.map(x => N[x].k.length ? `<div class="kp-sg">${head(x)}<div class="kp-v">${lay(x)}</div></div>` : chip(x)).join('')).join('<span class="kp-ar">›</span>');
  return `<div class="kp-t">${head(top)}<div class="kp-v">${lay(top)}</div></div>`; }
function komPick(t, nrs, kats) { const k0 = ui.kpK && ui.kpK.t === t.id ? ui.kpK.k : '';
  const cnt = k => STOFF().filter(o => o.kat === k && nrs.includes(String(o.nr))).length;
  const VA = 'Verbandsausbildung', uk = ukHas(t.id); kats = kats.concat(VA);
  const all = ui.kpAll === t.id, rec = []; if (!all) { (D.termine || []).filter(x => x !== t && x.kategorie === 'Ausbildung').sort((a, b) => String(b.upd || '').localeCompare(String(a.upd || ''))).forEach(x => { if (ukHas(x.id) && !rec.includes(VA)) rec.push(VA); parseKomp(x.kompetenzen).forEach(n => { const o = STOFF().find(y => String(y.nr) === n); if (o && !rec.includes(o.kat)) rec.push(o.kat); }); }); }
  const vis = all ? kats : kats.filter(k => k === k0 || cnt(k) || (k === VA && uk) || rec.slice(0, 4).includes(k)), more = vis.length < kats.length;
  const kats0 = kats; kats = vis.length ? vis : kats.slice(0, 4);
  return `<div class="kp"><div class="kp-k">${kats.map(k => `<button type="button" class="kp-b${k === k0 ? ' on' : ''}${cnt(k) || (k === VA && uk) ? ' has' : ''}" data-kpk="${esc(t.id)}|${esc(k)}" title="${esc(k)}">${akIc(k, 22)}<span>${esc(k === VA ? 'Vb Ausb' : k)}</span>${cnt(k) ? `<i>${cnt(k)}</i>` : ''}</button>`).join('')}${kats.length < kats0.length ? `<button type="button" class="kp-b kp-more" data-kpall="${esc(t.id)}" title="alle">…</button>` : ''}</div>${k0 && k0 !== VA ? kpTree(t, nrs, k0) : ''}</div>`; }
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-kpall]'); if (!b) return; ev.preventDefault(); ev.stopPropagation(); ui.kpAll = b.dataset.kpall; const w = document.getElementById('fk-tm'); if (w && !w.hidden && typeof FK !== 'undefined' && FK.tm) FK.tm(); else render(); }, true);
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-kpk],[data-kpn]'); if (!b) return; ev.preventDefault(); ev.stopPropagation();
  const [id, v] = (b.dataset.kpk || b.dataset.kpn).split('|'), t = D.termine.find(x => x.id === id); if (!t || !canEdit('termine', t)) return;
  if (b.dataset.kpk) ui.kpK = { t: id, k: ui.kpK && ui.kpK.t === id && ui.kpK.k === v ? '' : v };
  else { let l = parseKomp(t.kompetenzen); const N = kkCat().N, L = N[v] ? kkLeaves(v) : [v], all = L.every(x => l.includes(x)); l = l.filter(x => !L.includes(x) && !(N[x] && N[v] && kkLeaves(x).some(y => L.includes(y)))); if (!all) l = l.concat(L); l.sort(kkCmp); t.kompetenzen = l.join(', '); t.taetigkeit = l.map(n => { const o = STOFF().find(x => String(x.nr) === n); return o ? akKurz(o) : n; }).join(', '); stamp(t); touch(); }
  const w = document.getElementById('fk-tm'); if (w && !w.hidden && typeof FK !== 'undefined' && FK.tm) FK.tm(); else render(); }, true);
function ukBtn(t, ro) { if (UOS || t.kategorie !== 'Ausbildung') return ''; const k0 = ui.kpK && ui.kpK.t === t.id ? ui.kpK.k : '', uk = ukHas(t.id); return (k0 === 'Verbandsausbildung' && !ro) || uk ? `<div class="bef-pl"><button class="bef-go bef-hl" data-ukopen="${esc(t.id)}">${UK_IC}<b>Übungskonzept</b>${uk ? '<i class="bef-dot"></i>' : ''}<svg class="chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>${ukFertig(t.id) ? `<button class="bef-pb" data-pruk="${esc(t.id)}" title="Übungskonzept drucken">${PR_IC}</button>` : ''}</div>` : ''; }
function komPanel(t, ro, a) {
  if (UOS) return '';
  const nrs = parseKomp(t.kompetenzen), list = nrs.map(n => STOFF().find(o => String(o.nr) === n) || { nr: n, titel: '(unbekannte Nr)' });
  const kats = [...new Set(STOFF().map(o => o.kat))];
  return `<div class="lp-w" data-key="kompetenzen">${ro ? '' : komPick(t, nrs, kats)}</div>${'' && `<select id="tm-komp-add" data-id="${esc(t.id)}"><option value="">+ Kompetenz hinzufügen …</option>${kats.map(k => `<optgroup label="${esc(k)}">${STOFF().filter(o => o.kat === k).map(o => `<option value="${o.nr}"${nrs.includes(String(o.nr)) ? ' disabled' : ''}>${o.nr} ${esc(o.titel.length > 60 ? o.titel.slice(0, 58) + '…' : o.titel)}</option>`).join('')}</optgroup>`).join('')}</select>`}
    ${list.length ? `<ul class="tm-komp">${list.map(o => `<li><b>${esc(o.nr)}</b> ${esc(o.titel)}</li>`).join('')}</ul>` : ''}`;
}
/* Vorschläge Tätigkeit: früher eingetippte Tätigkeiten (häufigste zuerst); übernimmt Kategorie/Leistung der früheren */
function tmVs(t) { const n = {}; D.termine.forEach(x => { const v = (x.taetigkeit || '').trim(); if (v && x !== t) n[v] = (n[v] || 0) + 1; });
  const alt = Object.keys(n).sort((a, b) => n[b] - n[a] || a.localeCompare(b));
  return `<datalist id="tm-vs">${alt.map(v => `<option value="${esc(v)}">`).join('')}</datalist>`; }
function tmLeist(t) { const v = (t.taetigkeit || '').trim(); if (!v) return '';
  const p = D.termine.filter(x => x !== t && (x.taetigkeit || '').trim() === v && x.leistung).pop(); return p ? p.leistung : ''; }
document.addEventListener('change', ev => { const i = ev.target; if (!i.dataset || i.dataset.tbl !== 'termine' || i.dataset.key !== 'taetigkeit') return; const t = D.termine.find(x => x.id === i.dataset.id); if (!t || !canEdit('termine', t)) return;
  setTimeout(() => { if (t.leistung) return; const p = D.termine.filter(x => x !== t && (x.taetigkeit || '').trim() === (t.taetigkeit || '').trim() && x.kategorie).pop(), l = tmLeist(t); let ch = false;
    if (p && p.kategorie !== t.kategorie) { t.kategorie = p.kategorie; if (p.res) t.res = p.res; ch = true; }
    if (l && t.kategorie === 'Einsatz') { t.leistung = l; ch = true; }
    if (!ch) return; stamp(t); touch(); const w = document.getElementById('fk-tm'); if (w && !w.hidden && typeof FK !== 'undefined' && FK.tm) FK.tm(); else render(); }, 0); });
function lstPick(t, ro) { const cur = t.leistung || '', cc = cur ? lstCode(cur) : '', lv = ui.lstLv && ui.lstLv.t === t.id ? ui.lstLv.c : cc, d = ro ? ' disabled' : '';
  const ax = a => `<div class="lp-ax">${LST.filter(x => x[0][0] === a && x[2].length).map(([c, n]) => `<button type="button" class="lp-l${c === lv ? ' on' : ''}${c === cc ? ' cur' : ''}" data-lplv="${esc(t.id)}|${c}" title="${esc(n)}"${d}>${lstIco(c)}<span>${esc(n)}</span></button>`).join('')}</div>`;
  const L = lv && LST.find(x => x[0] === lv);
  return `<div class="lp" data-key="leistung">${ax('B')}${ax('W')}${L ? `<div class="lp-v">${L[2].map(v => `<button type="button" class="lp-c${v === cur ? ' on' : ''}" data-lpset="${esc(t.id)}|${esc(v)}"${d}>${esc(v)}</button>`).join('')}</div>` : ''}</div>`; }
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-lplv],[data-lpset]'); if (!b) return; ev.preventDefault(); ev.stopPropagation();
  const [id, v] = (b.dataset.lplv || b.dataset.lpset).split('|'), t = D.termine.find(x => x.id === id); if (!t || !canEdit('termine', t)) return;
  if (b.dataset.lplv) ui.lstLv = { t: id, c: ui.lstLv && ui.lstLv.t === id && ui.lstLv.c === v ? '' : v };
  else { t.leistung = t.leistung === v ? '' : v; ui.lstLv = { t: id, c: lstCode(v) }; stamp(t); touch(); }
  const w = document.getElementById('fk-tm'); if (w && !w.hidden && typeof FK !== 'undefined' && FK.tm) FK.tm(); else render(); }, true);
/* Ausführende im Termin: eigene Stufe und Direktunterstellte mit eigener Zeitleiste */
function tmElOpts(t) { const f = ui.calFilter; ui.calFilter = 'all'; const L = calLanes(); ui.calFilter = f;
  const o = L.filter(l => isKp() || l.id !== 'kp').map(l => [l.id, l.id === 'kp' ? 'Kp' : l.gr ? l.name : l.ext ? l.name : 'Z ' + l.name]);
  if (t.element && !o.some(x => x[0] === t.element)) o.push([t.element, el(t.element).name]); return o; }
function tmElSig(t) { const ic = id => (window.fkSigIcon && fkSigIcon(id)) || '<b class="tme-x">' + esc((el(id).short || el(id).name || '?').slice(0, 3)) + '</b>';
  return `<span class="tme">${tmElOpts(t).map(([id, n]) => `<button type="button" class="tme-b${id === t.element ? ' on' : ''}" data-tmel="${esc(t.id)}|${esc(id)}" title="${esc(n)}">${ic(id)}<span>${esc(n.replace(/^Z /, ''))}</span></button>`).join('')}</span>`; }
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-tmel]'); if (!b) return; ev.preventDefault(); ev.stopPropagation();
  const [id, e] = b.dataset.tmel.split('|'), t = D.termine.find(x => x.id === id); if (!t || t.element === e || !canEdit('termine', t)) return;
  t.element = e; stamp(t); touch(); const w = document.getElementById('fk-tm'); if (w && !w.hidden && typeof FK !== 'undefined' && FK.tm) FK.tm(); else render(); }, true);
function btrBtns(t, ro) { const L = (D.meta.betreuer || []).slice(), cur = t.betreuung || '', n = isMob() ? 3 : 4, all = ui.btrAll === t.id;
  let vis = all ? L : cur ? [cur] : L.slice(0, n); const d = ro ? ' disabled' : '';
  return vis.map(k => `<button type="button" class="btb-b${k === cur ? ' on' : ''}" data-btbset="${esc(t.id)}|${esc(k)}" style="--b:${btrCol(k)}"${d}>${esc(k)}</button>`).join('') + (!all && L.length > vis.length ? `<button type="button" class="btb-b btb-more" data-btbmore="${esc(t.id)}" title="weitere Betreuer">…</button>` : ''); }
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-btbset],[data-btbmore]'); if (!b) return; ev.preventDefault(); ev.stopPropagation();
  if (b.dataset.btbmore) ui.btrAll = b.dataset.btbmore; else { const [id, k] = b.dataset.btbset.split('|'), t = D.termine.find(x => x.id === id); if (!t || !canEdit('termine', t)) return; t.betreuung = t.betreuung === k ? '' : k; stamp(t); touch(); }
  const w = document.getElementById('fk-tm'); if (w && !w.hidden && typeof FK !== 'undefined' && FK.tm) FK.tm(); else render(); }, true);
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-raset]'); if (!b) return; ev.preventDefault(); ev.stopPropagation();
  const [id, v] = b.dataset.raset.split('|'), t = D.termine.find(x => x.id === id); if (!t || !canEdit('termine', t)) return; const old = t.res || '';
  t.res = t.res === v ? '' : v; if (!(t.taetigkeit || '').trim() || [old, artLbl(old)].includes(t.taetigkeit)) t.taetigkeit = artLbl(t.res); stamp(t); touch();
  const w = document.getElementById('fk-tm'); if (w && !w.hidden && typeof FK !== 'undefined' && FK.tm) FK.tm(); else render(); }, true);
const RAP_ART = ['KR','DR','ARK','WplR','RIO','RIU','MedR','VpfR','AV','HV','ABV'], RAP_T = { AV: 'Antrittsverlesen', HV: 'Hauptverlesen', ABV: 'Abendverlesen', KR: 'Kompanierapport', DR: 'Dienstrapport', ARK: 'Ausbildungsrapport Kp', ARG: 'Ausbildungsrapport gross', WplR: 'Waffenplatzrapport', RIO: 'Rapport Instruktionsoffizier', RIU: 'Rapport Instruktionsunteroffizier', MedR: 'Medizinischer Rapport', VpfR: 'Verpflegungsrapport' };
const RAP_ART_Z = ['ARG', 'AR 1', 'AR 2'], RAP_SERV = ['FwR', 'KPR']; RAP_T.FwR = 'Feldweibelrapport'; RAP_T.KPR = 'Kommandoposten Rapport';
const isServ = t => { const sv = D.zuege.filter(z => /servizio/i.test(z.name || '')); const e = t && t.element; return sv.some(z => ROLE === z.id || z.id === e || (z.gruppen || []).some(g => g.id === e)); };
const LOG_ART = ['Mat Fsg', 'Mun Fsg', 'Infra Fsg', 'Vpf Fsg', 'Mat Abg', 'Mun Abg', 'Vpf Abg', 'Trsp']; Object.assign(RAP_T, { 'Mat Abg': 'Materialabgabe', 'Mun Abg': 'Munitionsabgabe', 'Vpf Abg': 'Verpflegungsabgabe', Trsp: 'Transport', 'Mat Fsg': 'Materialfassung', 'Mun Fsg': 'Munitionsfassung', 'Infra Fsg': 'Infrastrukturfassung', 'Vpf Fsg': 'Verpflegungsfassung' });
const ART_OF = { Ressource: ['resArt', () => RES_ART], get Rapport() { return isKp() ? ['rapArt', t => RAP_ART.concat(isServ(t) ? RAP_SERV : [])] : ['rapArtZ', t => RAP_ART_Z.concat(isServ(t) ? RAP_SERV : [])]; }, Logistik: ['logArt', () => LOG_ART] }, artLbl = v => RAP_T[v] || v;
const artList = t => { const a = ART_OF[t.kategorie]; if (!a) return null; const b = a[1](t); return b.concat((D.meta[a[0]] || []).filter(x => !b.includes(x))); };
function raRe() { const w = document.getElementById('fk-tm'); if (w && !w.hidden && typeof FK !== 'undefined' && FK.tm) FK.tm(); else render(); const i = document.querySelector('.ra-in'); if (i) i.focus(); }
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-raadd]'); if (!b) return; ev.preventDefault(); ev.stopPropagation(); ui.raAdd = b.dataset.raadd; raRe(); }, true);
function raAddDo(i) { const v = i.value.trim(), id = i.dataset.rain, t = D.termine.find(x => x.id === id); ui.raAdd = null; i.dataset.rain = '';
  if (v && t && ART_OF[t.kategorie]) { const [k, base] = ART_OF[t.kategorie], L = D.meta[k] || (D.meta[k] = []); if (!base(t).includes(v) && !L.includes(v)) L.push(v); const old = t.res || ''; t.res = v; if (!(t.taetigkeit || '').trim() || [old, artLbl(old)].includes(t.taetigkeit)) t.taetigkeit = v; stamp(t); touch(); }
  raRe(); }
document.addEventListener('keydown', ev => { const i = ev.target; if (!i.dataset || !i.dataset.rain) return; if (ev.key === 'Enter') { ev.preventDefault(); ev.stopPropagation(); raAddDo(i); } else if (ev.key === 'Escape') { ev.stopPropagation(); ui.raAdd = null; raRe(); } }, true);
document.addEventListener('focusout', ev => { const i = ev.target; if (i.dataset && i.dataset.rain) setTimeout(() => { if (i.dataset.rain) raAddDo(i); }, 0); }, true);
const TP_PERS = '<svg class="tp-i" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/></svg>', TP_BEM = '<svg class="tp-i" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>';
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-tmmore]'); if (!b) return; ev.preventDefault(); ev.stopPropagation();
  ui.tmMore = b.dataset.tmmore;
  const w = document.getElementById('fk-tm'); if (w && !w.hidden && typeof FK !== 'undefined' && FK.tm) FK.tm(); else render();
  if (b.dataset.tmmore) setTimeout(() => { const e = document.querySelector('#cal-panel textarea[data-key="bem"]'); if (e && b.title === 'Besondere Anordnungen') e.focus(); }, 30); }, true);
/* Datumfenster Termin (10.12.2026): ein Kalender, 1. Klick = Anfang (eintägig), 2. Klick auf späteren Tag = Ende (mehrtägig) */
const dpLbl = t => { const d = parseDay(t.datum), f = x => pad(x.getDate()) + '.' + pad(x.getMonth() + 1) + '.'; if (!mdT(t)) return WD[d.getDay()].slice(0, 2) + ' ' + f(d) + d.getFullYear(); const e = parseDay(t.bisDatum); return f(d) + '–' + f(e) + e.getFullYear(); };
function dpCal(t) { const m0 = ui.dpM || (t.datum || isoDay(new Date())).slice(0, 7), [y, mo] = m0.split('-').map(Number), f = new Date(y, mo - 1, 1), st = addDays(isoDay(f), -((f.getDay() + 6) % 7)), end = mdT(t) ? t.bisDatum : t.datum, td = isoDay(new Date());
  let c = ''; for (let k = 0; k < 42; k++) { const d = addDays(st, k); if (k === 35 && +d.slice(5, 7) !== mo) break; const cl = [d.slice(0, 7) !== m0 ? 'o' : '', d === t.datum ? 's' : '', mdT(t) && d === end ? 'e' : '', d > t.datum && d < end ? 'in' : '', d === td ? 'td' : ''].filter(Boolean).join(' ');
    c += `<button type="button" class="${cl}" data-dpd="${esc(t.id)}|${d}">${+d.slice(8)}</button>`; }
  return `<div class="tp-dp"><div class="tp-dph"><button type="button" data-dpm="-1">‹</button><b>${['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'][mo - 1]} ${y}</b><button type="button" data-dpm="1">›</button></div><div class="tp-dpg">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(x => `<i>${x}</i>`).join('')}${c}</div></div>`; }
function dpRe() { const w = document.getElementById('fk-tm'); if (w && !w.hidden && typeof FK !== 'undefined' && FK.tm) FK.tm(); else render(); }
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-dpk],[data-dpd],[data-dpm]');
  if (!b) { if (ui.dpk && !(ev.target.closest && ev.target.closest('.tp-dp'))) { ui.dpk = ui.dpStep = ui.dpM = null; document.querySelectorAll('.tp-dp').forEach(x => x.remove()); } return; }
  ev.preventDefault(); ev.stopPropagation();
  if (b.dataset.dpk) { const o = ui.dpk === b.dataset.dpk; ui.dpk = o ? null : b.dataset.dpk; ui.dpStep = ui.dpM = null; return dpRe(); }
  if (b.dataset.dpm) { const t = String(ui.dpk).startsWith('gl:') ? { datum: (glCur() || {}).von } : D.termine.find(x => x.id === ui.dpk); const [y, m] = (ui.dpM || ((t && t.datum) || isoDay(new Date())).slice(0, 7)).split('-').map(Number), d = new Date(y, m - 1 + +b.dataset.dpm, 1); ui.dpM = isoDay(d).slice(0, 7); return dpRe(); }
  const [id, d] = b.dataset.dpd.split('|');
  if (id.startsWith('gl:')) { const g = glAll().find(x => x.id === id.slice(3)); if (!g || !isAdm()) return; /* Gliederung: 1. Klick = ab, 2. Klick = bis */
    if (ui.dpStep === id && d >= g.von) { g.bis = d; ui.dpk = ui.dpStep = ui.dpM = null; } else { g.von = d; delete g.bis; ui.dpStep = id; ui.dpM = d.slice(0, 7); }
    stamp(g); D.meta.upd = nowISO(); touch(); render(); return; }
  const t = D.termine.find(x => x.id === id); if (!t || !canEdit('termine', t)) return;
  if (ui.dpStep === id && d > t.datum) { t.bisDatum = d; ui.dpk = ui.dpStep = ui.dpM = null; }
  else if (ui.dpStep === id && d === t.datum) { ui.dpk = ui.dpStep = ui.dpM = null; }
  else { t.datum = d; delete t.bisDatum; ui.dpStep = id; ui.dpM = d.slice(0, 7); }
  stamp(t); touch(); dpRe(); }, true);
/* Rapportvorbereitung (10.12.2026): Traktandenliste je Rapporttyp im Termin; Vorlage je Typ anpassbar (D.meta.trV) */
const TR_V = {
  KR: ['Orientierung Kdt', 'Rückblick', 'Ausbildung', 'Dienstbetrieb', 'Logistik', 'Personelles', 'Termine', 'Varia'],
  DR: ['Präsenz', 'Rückblick Vortag', 'Tagesprogramm morgen', 'Dienstbetrieb (Wache, Ausgang, Urlaub)', 'Personelles / Sanität', 'Logistik', 'Varia'],
  ARK: ['Rückblick Ausbildung', 'Stand Kompetenzen', 'Ausbildungsziele nächste Woche', 'Übungen / Anlagen', 'Betreuer, Material, Munition', 'Sicherheit', 'Varia'],
  WplR: ['Belegung Anlagen', 'Infrastruktur', 'Schiessplätze / Sicherheit', 'Verkehr', 'Termine', 'Varia'],
  RIO: ['Stand Ausbildung', 'Kader', 'Probleme', 'Anträge', 'Varia'],
  MedR: ['Kranke / Verletzte', 'Dispensationen', 'Hygiene / Prävention', 'Varia'],
  VpfR: ['Verpflegungsstärke', 'Menüplan', 'Fassungen / Abgaben', 'Besonderes (Biwak, Zwischenverpflegung)', 'Varia'],
  AV: ['Bestand Soll / Ist', 'Absenzen', 'Tagesprogramm', 'Anzug / Material', 'Besonderes'],
  FwR: ['Dienstbetrieb', 'Material / Munition', 'Fahrzeuge', 'Infrastruktur', 'Personelles', 'Varia'],
  KPR: ['Lage', 'Verbindungen', 'KP-Betrieb', 'Wache / Sicherheit', 'Varia'],
  ZfR: ['Rückblick', 'Meldungen Züge', 'Absicht Kdt', 'Aufträge', 'Koordination', 'Termine', 'Varia'],
  '': ['Lage Rot', 'Lage Blau', 'Auftrag erfüllbar', 'Massnahmen', 'Anträge', 'Varia']
};
Object.assign(TR_V, { ARG: TR_V.ARK, 'AR 1': TR_V.ARK, 'AR 2': TR_V.ARK, RIU: TR_V.RIO, HV: TR_V.AV, ABV: TR_V.AV }); RAP_T.ZfR = 'Zfhr-Rapport';
function trKey(t) { const r = t.res || ''; if (r) return r;
  const s = (t.taetigkeit || '').toLowerCase(); return /verles/.test(s) ? 'AV' : /zfhr|zugführer/.test(s) ? 'ZfR' : /kader|kompanie|kp-?rap/.test(s) ? 'KR' : /dienst/.test(s) ? 'DR' : /ausb/.test(s) ? 'ARK' : /feldweibel|fw/.test(s) ? 'FwR' : /med|san/.test(s) ? 'MedR' : /verpf|küche/.test(s) ? 'VpfR' : ''; }
const trTpl = k => ((D.meta.trV || {})[k] || TR_V[k] || TR_V['']).slice();
const trUsed = t => (t.trakt || []).some(x => (x.n || '').trim() || x.ok);
function trList(t) { const k = trKey(t); if (t.trakt && (t.trK === k || trUsed(t) || t.trM)) return t.trakt; return trTpl(k).map(x => ({ t: x, n: '', ok: false })); }
function trMat(t) { const L = trList(t); if (t.trakt !== L) { t.trakt = L; t.trK = trKey(t); } return t.trakt; }
const TR_IC = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18h2"/></svg>';
/* Kompanierapport (10.12.2026, Joshua): Vollbild mit Reitern Rückblick (PALF je Unterstellter) und Ausblick T+1 … T+3 */
const KR_PALF = [['P', 'Personelles'], ['A', 'Ausbildung'], ['L', 'Logistik'], ['F', 'Führung']];
const krT = () => D.termine.find(x => x.id === ui.rp);
const krSubs = t => { const e = el(t.element); if (e.type === 'zug' || (e.type !== 'kp' && D.zuege.some(z => z.id === t.element))) { const z = D.zuege.find(x => x.id === t.element); return z ? z.gruppen.map(g => ({ id: g.id, kind: 'gr', name: g.name, ps: D.personen.filter(p => p.gruppeId === g.id) })) : []; }
  return D.zuege.map(z => ({ id: z.id, kind: 'zug', name: 'Z ' + z.name, ps: z.gruppen.flatMap(g => D.personen.filter(p => p.gruppeId === g.id)) })); };
const krWo = d => { const s = D.meta.lwStart || lwMon(), k = (parseDay(d) - parseDay(s)) / 864e5; return k < 0 ? 0 : Math.floor(k / 7) + 1; };
function krKomp(s, d) { const w = krWo(d), ps = s.ps.filter(p => !noAusb(p)), AM = new Map((D.ausb || []).map(r => [r.id, r.st])), M = kkWoMap();
  const R = Object.keys(M).filter(id => M[id] && M[id] <= w && kkCat().N[id] && kkLeaf(id)).map(id => { let n = 0, r = 0; ps.forEach(p => { if (!kkPfl(p, id)) return; r++; if (AM.get(ausbId(p.id, kkTh(id))) === 'ok') n++; }); return { id, w: M[id], n, r }; })
    .filter(x => x.r && (x.w === w || x.n < x.r)).sort((a, b) => b.w - a.w || kkCmp(a.id, b.id));
  if (!R.length) return '<p class="kr-0">–</p>';
  return `<ul class="kr-k">${R.map(x => { const o = STOFF().find(y => y.nr === x.id) || {}, p = Math.round(100 * x.n / x.r); return `<li class="${x.w < w ? 'rest' : ''}" title="${esc(o.titel || x.id)}"><span class="kr-kw">W${x.w}</span><span class="kr-kt">${esc(o.k || o.titel || x.id)}</span><span class="kr-kb"><i style="width:${p}%"></i></span><b>${x.n}/${x.r}</b></li>`; }).join('')}</ul>`; }
function krDay(d) { const lanes = [{ id: 'kp', name: 'Kp' }].concat(D.zuege.map(z => ({ id: z.id, name: z.name }))), it = dayItems(d).filter(x => x.t.kategorie !== 'Entscheidpunkt');
  const col = ln => { const L = it.filter(x => laneOf(x.t.element) === ln.id); return `<div class="kr-ln"><h4>${(window.fkSigIcon && fkSigIcon(ln.id)) || ''}<span>${esc(ln.name)}</span></h4>${L.length ? L.map(x => { const t = x.t, e = el(t.element);
    return `<div class="kr-ev ${KAT_CLASS[t.kategorie] || 'k-bes'}"><span class="kr-tm">${x.carry ? '◂ ' : ''}${fmtMin(x.s)}–${fmtMin(x.e)}</span><b>${esc(t.taetigkeit || artLbl(t.res) || t.kategorie)}</b><small>${esc([e.type === 'gr' ? e.short || e.name : '', t.ort, t.betreuung].filter(Boolean).join(' · '))}</small></div>`; }).join('') : '<p class="kr-0">–</p>'}</div>`; };
  return `<div class="kr-day">${lanes.map(col).join('')}</div>`; }
function viewRapport() { const t = krT(); if (!t) return `<div class="card ap"><h2>Rapport</h2><p class="empty">–</p></div>`;
  const ed = canEdit('termine', t), ro = ed ? '' : ' readonly', N = t.krn || {}, S = ui.rpR || 0, subs = krSubs(t);
  const nt = (k, ph) => `<textarea class="bef-ta kr-nt" rows="2" data-krn="${esc(k)}" placeholder="${esc(ph || 'Notizen')}"${ro}>${esc(N[k] || '')}</textarea>`;
  const T = [['Rückblick', '↺']].concat([1, 2, 3].map(k => { const d = addDays(t.datum, k); return ['T+' + k + ' ' + WD[parseDay(d).getDay()].slice(0, 2) + ' ' + fmtDayShort(d), k]; }));
  let h = `<div class="card ap kr"><h2 class="ap-hd"><div class="ap-auf ap-auf1 k-rap"><b>${esc(t.taetigkeit || artLbl(t.res) || 'Rapport')}</b><span>${esc(fmtDayShort(t.datum))} ${esc(t.von || '')}–${esc(t.bis || '')}${t.ort ? ' · ' + esc(t.ort) : ''}</span></div>
    <nav class="ap-steps uk-tabs">${T.map(([n, i], k) => `<button data-krr="${k}" class="${S === k ? 'on' : ''}" title="${esc(n)}"><i>${i}</i><span>${esc(n)}</span></button>`).join('')}</nav></h2>`;
  if (S === 0) { const sel = subs.find(s => s.id === ui.rpZ) || subs[0];
    if (!sel) return h + '<p class="empty">–</p></div>';
    const dn = s => KR_PALF.some(([k]) => (N[s.id + '|' + k] || '').trim());
    h += `<div class="kr-subs">${subs.map(s => `<button data-krz="${esc(s.id)}" class="${s === sel ? 'on' : ''}${dn(s) ? ' dn' : ''}">${(window.fkSigIcon && fkSigIcon(s.id)) || ''}<span>${esc(s.name)}</span></button>`).join('')}</div>`;
    const body = { P: '', A: krKomp(sel, t.datum), L: `<details class="kr-x"><summary>Statusübersicht</summary>${lstBlock(sel.kind, sel.id, sel.name, { px: isMob() ? 240 : 260 })}</details>`, F: '' };
    h += `<div class="kr-palf">${KR_PALF.map(([k, n]) => `<section class="kr-s"><h3><i>${k}</i>${n}</h3>${body[k]}${nt(sel.id + '|' + k)}</section>`).join('')}</div>`; }
  else { const d = addDays(t.datum, S); h += `<div class="kr-dh"><b>${esc(fmtDay(d))}</b></div>${krDay(d)}${nt('T' + S)}`; }
  return h + '</div>'; }
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-krr],[data-krz]'); if (!b || currentTab !== 'rapport') return; ev.preventDefault(); ev.stopPropagation(); const s = b.dataset;
  if (s.krr != null) ui.rpR = +s.krr; else ui.rpZ = s.krz;
  render(); window.scrollTo(0, 0); }, true);
document.addEventListener('input', ev => { const e = ev.target, k = e.dataset && e.dataset.krn; if (k == null || currentTab !== 'rapport') return; const t = krT(); if (!t || !canEdit('termine', t)) return;
  (t.krn || (t.krn = {}))[k] = e.value; if (!e.value) delete t.krn[k]; stamp(t); touch(); }, true);
function trPanel(t, ro) { if (UOS || t.kategorie !== 'Rapport') return ''; if (trKey(t) === 'KR') return `<div class="tr-w"><button type="button" class="bef-go bef-hl tr-go" data-rpopen="${esc(t.id)}">${TR_IC}<b>Traktanden</b>${t.krn && Object.keys(t.krn).length ? '<i class="bef-dot"></i>' : ''}<svg class="chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button></div>`; const L = trList(t), op = ui.trOpen === t.id, ok = L.filter(x => x.ok).length, k = trKey(t), d = ro ? ' disabled' : '', id = esc(t.id);
  const ch = `<svg class="chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${op ? 'M6 9l6 6 6-6' : 'M9 6l6 6-6 6'}"/></svg>`;
  const rows = op ? L.map((x, i) => `<li class="tr-r${x.ok ? ' ok' : ''}"><button type="button" class="tr-ck" data-trok="${id}|${i}" title="vorbereitet"${d}><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg></button><span class="tr-c"><input class="tr-t" data-trf="${id}|${i}|t" value="${esc(x.t)}"${d}><textarea class="tr-nt" data-trf="${id}|${i}|n" rows="${Math.max(1, (x.n || '').split('\n').length)}" placeholder="Notizen"${d}>${esc(x.n || '')}</textarea></span>${ro ? '' : `<button type="button" class="tr-x" data-trdel="${id}|${i}" title="Traktandum entfernen">✕</button>`}</li>`).join('') : '';
  return `<div class="tr-w${op ? ' op' : ''}"><button type="button" class="bef-go tr-go" data-trop="${id}">${TR_IC}<b>Traktanden</b><span class="tr-n" title="${esc(artLbl(k) || 'Rapport')}">${ok}/${L.length}</span>${ch}</button>${op ? `<ol class="tr-l">${rows}</ol>${ro ? '' : `<div class="tr-ft"><button type="button" class="tr-b" data-tradd="${id}" title="Traktandum hinzufügen">+</button><button type="button" class="tr-b" data-trsv="${id}" title="Als Vorlage für ${esc(artLbl(k) || 'Rapport')} speichern"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-6-4-6 4z"/></svg></button></div>`}` : ''}</div>`; }
function trRe(f) { const w = document.getElementById('fk-tm'); if (w && !w.hidden && typeof FK !== 'undefined' && FK.tm) FK.tm(); else render(); if (f) setTimeout(() => { const e = document.querySelector(f); if (e) e.focus(); }, 30); }
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-trop],[data-trok],[data-trdel],[data-tradd],[data-trsv]'); if (!b) return; ev.preventDefault(); ev.stopPropagation(); const s = b.dataset;
  if (s.trop) { ui.trOpen = ui.trOpen === s.trop ? null : s.trop; return trRe(); }
  const [id, i] = (s.trok || s.trdel || s.tradd || s.trsv).split('|'), t = D.termine.find(x => x.id === id); if (!t || !canEdit('termine', t)) return;
  if (s.trsv) { const V = D.meta.trV || (D.meta.trV = {}); V[trKey(t)] = trList(t).map(x => x.t.trim()).filter(Boolean); b.classList.add('done'); touch(); setTimeout(() => b.classList.remove('done'), 900); return; }
  const L = trMat(t); t.trM = 1; let f = null;
  if (s.trok) L[+i].ok = !L[+i].ok; else if (s.trdel) L.splice(+i, 1); else { L.push({ t: '', n: '', ok: false }); f = `[data-trf="${CSS.escape(id)}|${L.length - 1}|t"]`; }
  stamp(t); touch(); trRe(f); }, true);
document.addEventListener('input', ev => { const e = ev.target, s = e.dataset && e.dataset.trf; if (!s) return; const [id, i, k] = s.split('|'), t = D.termine.find(x => x.id === id); if (!t || !canEdit('termine', t)) return;
  const L = trMat(t); if (!L[+i]) return; L[+i][k] = e.value; if (k === 't') t.trM = 1; if (e.tagName === 'TEXTAREA') { e.style.height = 'auto'; e.style.height = e.scrollHeight + 'px'; } stamp(t); touch(); }, true);
document.addEventListener('keydown', ev => { const e = ev.target; if (ev.key !== 'Enter' || !e.dataset || !e.dataset.trf || e.tagName !== 'INPUT') return; ev.preventDefault(); ev.stopPropagation(); const n = e.parentNode.querySelector('textarea'); if (n) n.focus(); }, true);
function calPanel(t) {
  const ro = !canEdit('termine', t);
  const a = k => `data-tbl="termine" data-id="${esc(t.id)}" data-key="${k}"${ro ? ' disabled' : ''}`;
  return `<div class="cal-panel noprint" id="cal-panel">
    <div class="cp-h"><h3 class="cp-el">${ro ? `<span class="tme"><span class="tme-b on">${(window.fkSigIcon && fkSigIcon(t.element)) || ''}<span>${esc(el(t.element).name)} 🔒</span></span></span>` : tmElSig(t)}</h3>${ro ? '' : `<button class="cp-ic danger" data-del="termine" data-id="${esc(t.id)}" title="Löschen (Entf)"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg></button>`}<button class="cp-ic" id="cal-close" title="Fertig (Enter)"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button></div>
    <div class="lp-w kt-w"><div class="lp kt-g">${KAT.map(k => `<button type="button" class="kt-b ${KAT_CLASS[k] || ''}${t.kategorie === k ? ' on' : ''}" data-ktv="${esc(k)}"${ro ? ' disabled' : ''}>${k === 'Ressource' ? 'Retablierung' : esc(k)}</button>`).join('')}</div><span hidden>${sel(t.kategorie, KAT.map(k => [k, k]), a('kategorie'))}</span></div>
    ${artList(t) ? `<div class="lp-w" data-key="res"><span class="lp-t">Art</span><div class="lp ra-g">${artList(t).map(x => `<button type="button" class="ra-b${t.res === x ? ' on' : ''}" data-raset="${esc(t.id)}|${esc(x)}" title="${esc(artLbl(x))}"${ro ? ' disabled' : ''}>${esc(x)}</button>`).join('')}${ro ? '' : ui.raAdd === t.id ? `<input class="ra-in" data-rain="${esc(t.id)}" placeholder="Art" maxlength="14">` : `<button type="button" class="ra-b ra-add" data-raadd="${esc(t.id)}" title="Art hinzufügen">+</button>`}</div></div>` : ''}
    ${t.kategorie === 'Einsatz' ? `<div class="lp-w"><span class="lp-t">Leistung</span>${lstPick(t, ro)}</div>` : ''}
    ${t.kategorie === 'Ausbildung' ? komPanel(t, ro, a) : ''}
    ${t.kategorie === 'Ausbildung' ? '' : `<label class="tp-ic"><input ${a('taetigkeit')} value="${esc(t.taetigkeit)}" id="cal-first" list="tm-vs" autocomplete="off" placeholder="Tätigkeit" title="Tätigkeit">${tmVs(t)}</label>`}
    <div class="tp-dt2"><button type="button" class="tp-dd" data-dpk="${esc(t.id)}" title="Datum"${ro ? ' disabled' : ''}>${dpLbl(t)}</button><input type="time" step="300" ${a('von')} value="${esc(t.von)}" title="Von"><span class="tp-bis">–</span><input type="time" step="300" ${a('bis')} value="${esc(t.bis)}" title="Bis"></div>
    ${!ro && ui.dpk === t.id ? dpCal(t) : ''}
    <label class="tp-ic"><span class="row ort-row"><input ${a('ort')} value="${esc(t.ort)}" placeholder="Ort / Rasterfeld" title="Ort / Rasterfeld">${!ro && BM && typeof FK !== 'undefined' ? `<button class="ort-pick" data-ortpick="${esc(t.id)}" title="Ort auf der Karte antippen"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg></button>` : ''}</span></label>
    ${(() => { const op = ui.tmMore === t.id, sb = op || t.betreuung, sa = op || (t.bem || '').trim(); return (sb && sa ? '' : ro ? '' : `<div class="tp-more">${sb ? '' : `<button type="button" class="tp-mb" data-tmmore="${esc(t.id)}" title="Betreuung">${TP_PERS}</button>`}${sa ? '' : `<button type="button" class="tp-mb" data-tmmore="${esc(t.id)}" title="Besondere Anordnungen">${TP_BEM}</button>`}</div>`) + (sb ? `<div class="btb-w tp-ic">${TP_PERS}<span class="btb">${btrBtns(t, ro)}${t.betreuung ? `<button class="btb-m" data-inv="${esc(t.id)}" title="Einladung an ${esc(t.betreuung)}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg></button>` : ''}</span></div>` : '') + (sa ? `<label class="tp-ic">${TP_BEM}<textarea rows="2" ${a('bem')} placeholder="Besondere Anordnungen" title="Besondere Anordnungen">${esc(t.bem || '')}</textarea></label>` : ''); })()}
    ${trPanel(t, ro)}
    ${typeof FK !== 'undefined' && BM ? (() => { const ap = ((D.befehle || []).find(r => r.id === 'bef|' + t.id) || {}).ap; return `<div class="bef-row">${ukBtn(t, ro)}${t.element === (isKp() ? 'kp' : ROLE) && t.kategorie === 'Einsatz' ? `<button class="bef-go bef-hl" data-apopen="${esc(t.id)}">${AP_IC}<b>Aktionsplanung</b>${ap ? '<i class="bef-dot"></i>' : ''}<svg class="chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>${ap && ap.fin ? `<div class="bef-pl"><button class="bef-go" data-apopen="${esc(t.id)}" data-ap5="1">${BEF_IC}<b>Befehlsausgabe</b><svg class="chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button><button class="bef-pb" data-prbef="${esc(t.id)}" title="Befehl drucken">${PR_IC}</button></div>` : ''}` : ''}</div>`; })() : ''}
</div>`;
}
let calDrag = null;
function calMinAt(col, x) {
  const r = col.getBoundingClientRect(), s0 = D.meta.startH * 60, e0 = D.meta.endH * 60;
  const m = s0 + (x - r.left) / HOUR_W * 60;
  return Math.min(e0, Math.max(s0, Math.round(m / SNAP) * SNAP));
}
/* Einladung an den Betreuer: PC = Outlook-Entwurf (.eml mit Kalendereintrag, Empfänger gesetzt), Handy = Mail-App */
const btrMail = k => (((D.meta || {}).btrMail || {})[k] || '').trim();
const icsE = s => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const icsUtc = (d, hm) => new Date(d + 'T' + (hm || '00:00')).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const isTouchDev = () => (window.matchMedia && matchMedia('(pointer:coarse)').matches) || /iPhone|iPad|Android/i.test(navigator.userAgent);
function tmTxt(t) { const wer = el(t.element).name; return [t.taetigkeit || 'Termin', fmtDay(t.datum) + ', ' + t.von + (mdT(t) ? ' – ' + fmtDay(t.bisDatum) + ', ' + (t.bis || '') : t.bis ? '–' + t.bis : ''), t.ort ? 'Ort: ' + t.ort : '', wer ? 'Element: ' + wer : '', t.bem ? 'Bemerkung: ' + t.bem : ''].filter(Boolean).join('\n'); }
function icsEv(t, to, cn) { const bisD = mdT(t) ? t.bisDatum : t.bis && toMin(t.bis) < toMin(t.von) ? addDays(t.datum, 1) : t.datum, n = new Date();
  return ['BEGIN:VEVENT', 'UID:' + t.id + '@fuehrungssystem', 'DTSTAMP:' + icsUtc(isoDay(n), fmtMin(n.getHours() * 60 + n.getMinutes())), 'DTSTART:' + icsUtc(t.datum, t.von), 'DTEND:' + icsUtc(bisD, t.bis || t.von), 'SUMMARY:' + icsE(t.taetigkeit || 'Termin'), t.ort ? 'LOCATION:' + icsE(t.ort) : '', 'DESCRIPTION:' + icsE(tmTxt(t)),
    to ? 'ATTENDEE;CN=' + icsE(cn) + ';ROLE=REQ-PARTICIPANT:mailto:' + to : '', 'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsE(t.taetigkeit || 'Termin'), 'END:VALARM', 'END:VEVENT'].filter(Boolean); }
const icsCal = evs => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Fuehrungssystem//DE', 'METHOD:PUBLISH', ...evs.flat(), 'END:VCALENDAR'].join('\r\n');
function mailOut(to, subj, txt, ics, fn, icsName) {
  if (isTouchDev()) { const a = document.createElement('a'); a.href = 'mailto:' + to.split(/[;,]\s*/).map(encodeURIComponent).join(',') + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(txt); document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 500); return 'mail'; }
  const b64 = s => btoa(unescape(encodeURIComponent(s))).replace(/.{76}/g, '$&\r\n'), B = 'fs' + uid(), nm = icsName || 'Termin.ics';
  const eml = ['X-Unsent: 1', 'To: ' + to, 'Subject: =?UTF-8?B?' + btoa(unescape(encodeURIComponent(subj))) + '?=', 'MIME-Version: 1.0', 'Content-Type: multipart/mixed; boundary="' + B + '"', '',
    '--' + B, 'Content-Type: text/plain; charset=utf-8', 'Content-Transfer-Encoding: base64', '', b64(txt), '',
    ...(ics ? ['--' + B, 'Content-Type: text/calendar; charset=utf-8; method=PUBLISH; name="' + nm + '"', 'Content-Disposition: attachment; filename="' + nm + '"', 'Content-Transfer-Encoding: base64', '', b64(ics), ''] : []), '--' + B + '--', ''].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([eml], { type: 'message/rfc822' })); a.download = fn + '.eml';
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800); return 'eml';
}
function inviteTermin(t) {
  if (!t || !t.betreuung) return; const to = btrMail(t.betreuung);
  if (!to) { alert('Für ' + t.betreuung + ' ist keine E-Mail hinterlegt.'); return; }
  const titel = t.taetigkeit || 'Termin', txt = tmTxt(t) + (D.meta.kdt ? '\n\n' + D.meta.kdt : '');
  return mailOut(to, 'Betreuung: ' + titel + ' – ' + fmtDay(t.datum) + ' ' + t.von, txt, icsCal([icsEv(t, to, t.betreuung)]), 'Einladung_' + fnSafe(titel) + '_' + t.datum);
}
/* Betreuer je Verband und Tag (07.12.2026): D.meta.btrTag['YYYY-MM-DD|Zeile'] = Kürzel; setzt die Betreuung aller Termine der Zeile an diesem Tag; ✉ = Tagesplanung an den Betreuer */
const btrTagOf = (d, ln) => ((D.meta.btrTag || {})[d + '|' + ln] || '');
const btrDayK = d => [...new Set(Object.entries(D.meta.btrTag || {}).filter(([key]) => key.startsWith(d + '|')).map(([, k]) => k))];
const laneNm = ln => { const l = calLanes().find(x => x.id === ln); return l ? l.name : el(ln).name || ln; };
function setBtrTag(d, ln, k) {
  if (!inZug(ln)) return; const M = Object.assign({}, D.meta.btrTag || {}), key = d + '|' + ln, old = M[key] || '';
  if (k && k !== old) M[key] = k; else { delete M[key]; k = ''; }
  D.meta.btrTag = M; D.meta.upd = nowISO();
  dayItems(d).forEach(x => { const t = x.t; if (x.carry || laneOf(t.element) !== ln || !canEdit('termine', t)) return; if (k ? t.betreuung !== k : t.betreuung === old) { t.betreuung = k; stamp(t); } });
  touch();
}
function dayPlan(d, k) {
  const lanes = Object.entries(D.meta.btrTag || {}).filter(([key, v]) => v === k && key.startsWith(d + '|')).map(([key]) => key.slice(d.length + 1));
  const its = dayItems(d).filter(x => lanes.includes(laneOf(x.t.element)) || x.t.betreuung === k);
  const nm = lanes.map(laneNm).join(', ');
  const rows = its.map(x => { const t = x.t, ep = t.kategorie === 'Entscheidpunkt'; return (x.carry ? '◂ ' : '') + fmtMin(Math.max(x.s, 0)) + (ep ? '' : '–' + (x.e >= 1440 && mdT(t) ? '…' : fmtMin(x.e))) + '  ' + (t.taetigkeit || 'Termin') + [t.ort, el(t.element).short || el(t.element).name].filter(Boolean).map(v => ' · ' + v).join('') + (t.bem ? '\n      ' + t.bem : ''); });
  return { its, nm, subj: 'Tagesplanung ' + fmtDay(d) + (nm ? ' – ' + nm : ''), txt: 'Tagesplanung ' + (nm ? nm + ' – ' : '') + fmtDay(d) + '\nBetreuer: ' + k + '\n\n' + (rows.join('\n') || 'Keine Termine') + (D.meta.kdt ? '\n\n' + D.meta.kdt : '') };
}
function mailDay(d, only) {
  const ks = only ? [only] : btrDayK(d), miss = ks.filter(k => !btrMail(k)), ok = ks.filter(k => btrMail(k));
  if (miss.length) alert('Keine E-Mail hinterlegt: ' + miss.join(', '));
  if (!ok.length) return;
  if (isTouchDev()) { const P = ok.map(k => [k, dayPlan(d, k)]); return mailOut(ok.map(btrMail).join(','), P.length > 1 ? 'Tagesplanung ' + fmtDay(d) : P[0][1].subj, P.map(([, p]) => p.txt).join('\n\n———\n\n')); }
  ok.forEach((k, i) => setTimeout(() => { const p = dayPlan(d, k), to = btrMail(k); mailOut(to, p.subj, p.txt, p.its.length ? icsCal(p.its.map(x => icsEv(x.t, to, k))) : '', 'Tagesplanung_' + d + '_' + fnSafe(k), 'Tagesplanung_' + d + '.ics'); }, i * 600));
  return 'eml';
}
const ICO_MAIL = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>';
const ICO_PERS = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/></svg>';
function btdBtn(d, ln, lbl) { const k = btrTagOf(d, ln), ok = inZug(ln) && (D.meta.betreuer || []).length > 0; if (!k && !ok && !lbl) return '';
  return `<button type="button" class="btd${k ? ' on' : ''}${lbl ? ' lb' : ''}" data-btd="${d}|${esc(ln)}" style="--b:${k ? btrCol(k) : '#aeaeb2'}" title="Betreuer"${ok || k ? '' : ' disabled'}>${lbl ? `<span>${esc(lbl)}</span>` : ''}${k ? `<b>${esc(k)}</b>` : ICO_PERS}</button>`; }
const btdMailBtn = d => btrDayK(d).length ? `<button type="button" class="btd-m" data-btdday="${d}" title="Tagesplanung an Betreuer">${ICO_MAIL}</button>` : '';
function btdPop(b) { let p = document.getElementById('btd-pop'); if (p) p.remove(); if (!b) return;
  const [d, ln] = b.dataset.btd.split('|'), k = btrTagOf(d, ln), ok = inZug(ln);
  p = document.createElement('div'); p.id = 'btd-pop'; p.className = 'btd-pop';
  p.innerHTML = (ok ? (D.meta.betreuer || []).map(x => `<button type="button" class="btb-b${x === k ? ' on' : ''}" data-btdk="${d}|${esc(ln)}|${esc(x)}" style="--b:${btrCol(x)}">${esc(x)}</button>`).join('') : '') + (k ? `<button type="button" class="btd-m" data-btdmail="${d}|${esc(k)}" title="Tagesplanung an ${esc(k)}">${ICO_MAIL}</button>` : '');
  document.body.appendChild(p); const r = b.getBoundingClientRect(), w = p.offsetWidth;
  p.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left)) + 'px'; p.style.top = (r.bottom + 4 + p.offsetHeight > innerHeight ? r.top - p.offsetHeight - 4 : r.bottom + 4) + 'px'; }
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-btd],[data-btdk],[data-btdmail],[data-btdday]');
  if (!b) { if (!(ev.target.closest && ev.target.closest('#btd-pop'))) btdPop(null); return; } ev.preventDefault(); ev.stopPropagation();
  if (b.dataset.btd) { const o = document.getElementById('btd-pop'); if (o && o.dataset.for === b.dataset.btd) { btdPop(null); return; } btdPop(b); const p = document.getElementById('btd-pop'); if (p) p.dataset.for = b.dataset.btd; return; }
  btdPop(null);
  if (b.dataset.btdk) { const [d, ln, k] = b.dataset.btdk.split('|'); setBtrTag(d, ln, k); const w = document.getElementById('fk-tm'); if (w && !w.hidden && typeof FK !== 'undefined' && FK.tm) FK.tm(); else render(); return; }
  if (b.dataset.btdmail) { const [d, k] = b.dataset.btdmail.split('|'); mailDay(d, k); return; }
  if (b.dataset.btdday) mailDay(b.dataset.btdday); }, true);
document.addEventListener('scroll', () => btdPop(null), true);
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-inv]'); if (!b) return; ev.preventDefault(); ev.stopPropagation(); inviteTermin(D.termine.find(x => x.id === b.dataset.inv)); }, true);
// Termine kopieren und einfügen (Ctrl/Cmd+C, Ctrl/Cmd+V): Einfügen an der Mausposition (Tag, Zeile, Zeit), sonst gleiche Stelle (02.12.2026)
let calClip = null, calMouse = null;
/* Mehrfachauswahl (07.12.2026): Shift+Klick markiert, Ziehen verschiebt alle, Ctrl beim Ziehen bzw. Ctrl+C/V kopiert alle; Esc/Klick ins Leere hebt auf */
const calSelS = () => ui.calSel instanceof Set ? ui.calSel : (ui.calSel = new Set());
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && calSelS().size) { ui.calSel = null; render(); } });
/* Terminfenster: Enter = fertig, Entf/Backspace = Termin löschen */
document.addEventListener('keydown', ev => { if (!ui.editTermin || !document.getElementById('cal-panel')) return;
  const a = document.activeElement, tg = a && a.tagName, inp = tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || (a && a.isContentEditable);
  if (ev.key === 'Enter' && tg !== 'TEXTAREA' && !ev.shiftKey) { ev.preventDefault(); if (inp) a.blur(); setTimeout(() => { const c = document.getElementById('cal-close'); if (c) c.click(); }, 0); return; }
  if ((ev.key === 'Delete' || ev.key === 'Backspace') && !inp) { const d = document.querySelector('#cal-panel [data-del="termine"]'); if (d) { ev.preventDefault(); d.click(); } } });
document.addEventListener('mousemove', ev => { if (currentTab === 'termine' || currentTab === 'aktion') calMouse = [ev.clientX, ev.clientY]; }, { passive: true });
document.addEventListener('keydown', ev => {
  if ((currentTab !== 'termine' && !(currentTab === 'aktion' && typeof AP_SW !== 'undefined' && AP_SW)) || !(ev.ctrlKey || ev.metaKey) || ev.altKey || ev.shiftKey) return;
  const tg = ev.target; if (tg && (/INPUT|TEXTAREA|SELECT/.test(tg.tagName) || tg.isContentEditable)) return;
  const k = (ev.key || '').toLowerCase();
  if (k === 'c' && calSelS().size) { const L = D.termine.filter(x => calSelS().has(x.id)); if (!L.length) return; ev.preventDefault(); calClip = clone(L); return; }
  if (k === 'c') { const s = ui.editTermin && D.termine.find(x => x.id === ui.editTermin); if (!s) return; ev.preventDefault(); calClip = clone(s); return; }
  if (k === 'v' && Array.isArray(calClip)) { ev.preventDefault(); const L = calClip, abs = x => dDiff(L[0].datum, x.datum) * 1440 + (toMin(x.von) ?? 0), a = L.reduce((m, x) => abs(x) < abs(m) ? x : m, L[0]);
    const hit = calMouse && document.elementFromPoint(calMouse[0], calMouse[1]), col = hit && hit.closest && hit.closest('.cal-col'); let sh = 1440 * 7, ln = null;
    if (col && col.dataset.day) { sh = dDiff(a.datum, col.dataset.day) * 1440 + calMinAt(col, calMouse[0]) - (toMin(a.von) ?? 0); ln = col.dataset.lane; }
    const la = laneOf(a.element), N = L.map(x => { const c = NEW(Object.assign(clone(x), { id: 't' + uid() })); shiftT(c, sh); if (ln && ln !== la && laneOf(x.element) === la) c.element = ln; return c; }).filter(c => canEdit('termine', c));
    D.termine.push(...N); ui.calSel = new Set(N.map(x => x.id)); ui.editTermin = null; touch(); render(); return; }
  if (k !== 'v' || !calClip) return; ev.preventDefault();
  const s = calClip, dur = Math.max(0, (toMin(s.bis) ?? toMin(s.von)) - toMin(s.von)); let day = s.datum, elm = s.element, von = toMin(s.von);
  const hit = calMouse && document.elementFromPoint(calMouse[0], calMouse[1]), col = hit && hit.closest && hit.closest('.cal-col');
  if (col && col.dataset.day) { day = col.dataset.day; von = calMinAt(col, calMouse[0]); if (col.dataset.lane && laneOf(s.element) !== col.dataset.lane) elm = col.dataset.lane; }
  const c = NEW(Object.assign(clone(s), { id: 't' + uid(), datum: day, element: elm, von: fmtMin(von), bis: s.bis ? fmtMin(Math.min(von + dur, 1439)) : s.bis }));
  if (!canEdit('termine', c)) return; D.termine.push(c); ui.editTermin = c.id; touch(); render();
});
function calColAt(x, y) { return [...document.querySelectorAll('.cal-col')].find(c => { const r = c.getBoundingClientRect(); return y >= r.top && y < r.bottom; }); }
// Touch: Tippen/Wischen = scrollen bzw. Termin öffnen; langes Drücken = neuer Termin (leere Fläche) bzw. verschieben (PC-Ansicht)
function calTouch(ev) {
  const evEl = ev.target.closest('.cal-ev'), col = ev.target.closest('.cal-col'); if (!col) return;
  const x0 = ev.clientX, y0 = ev.clientY, tgt = ev.target; let done = false;
  const end = () => { clearTimeout(tm); document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', cc); };
  const mv = e => { if (Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 8) end(); };
  const cc = () => end();
  const up = e => { end(); if (done) return; if (evEl && Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) < 10) { ui.editTermin = evEl.dataset.id; render(); focusPanel(); } };
  const tm = setTimeout(() => { done = true; end(); try { navigator.vibrate && navigator.vibrate(15); } catch (e) {}
    if (isMob() || col.classList.contains('cvm-b')) { if (evEl || !inZug(col.dataset.lane)) return;
      const r = col.getBoundingClientRect(), m = Math.round((D.meta.startH * 60 + (y0 - r.top) / 1.1) / SNAP) * SNAP;
      const t = NEW({ id: 't' + uid(), datum: col.dataset.day, von: fmtMin(m), bis: fmtMin(m + 60), element: col.dataset.lane || 'kp', kategorie: 'Ausbildung', taetigkeit: '', ort: '', abhaengig: '' });
      D.termine.push(t); ui.editTermin = t.id; touch(); render(); focusPanel(); return; }
    calPtrDown({ button: 0, target: tgt, clientX: x0, clientY: y0, ctrlKey: false, metaKey: false, pointerType: 'touch', _lp: true, preventDefault() {} });
  }, 450);
  document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', cc);
}
document.addEventListener('touchmove', e => { if (calDrag) e.preventDefault(); }, { passive: false });
document.addEventListener('pointerdown', ev => calPtrDown(ev));
function calPtrDown(ev) {
  if ((currentTab !== 'termine' && !(currentTab === 'aktion' && AP_SW)) || ev.button !== 0) return;
  if (ev.pointerType === 'touch' && !ev._lp) { calTouch(ev); return; }
  const evEl = ev.target.closest('.cal-ev'), col = ev.target.closest('.cal-col');
  if (!col) return;
  if (isMob()) { if (evEl) { const tm = D.termine.find(x => x.id === evEl.dataset.id); if (tm) { const x0 = ev.clientX, y0 = ev.clientY; document.addEventListener('pointerup', e2 => { if (Math.abs(e2.clientX - x0) + Math.abs(e2.clientY - y0) < 10) { ui.editTermin = tm.id; render(); focusPanel(); } }, { once: true }); } } return; }
  ev.preventDefault();
  if (evEl && ev.shiftKey) { const S = calSelS(); if (ui.editTermin && !S.size) S.add(ui.editTermin); const id = evEl.dataset.id; S.has(id) ? S.delete(id) : S.add(id); ui.editTermin = null; render(); return; }
  if (!evEl && calSelS().size) { ui.calSel = null; render(); return; }
  if (evEl && calSelS().size && !calSelS().has(evEl.dataset.id)) ui.calSel = null;
  if (evEl) {
    const t = D.termine.find(x => x.id === evEl.dataset.id); if (!t) return;
    const ep = t.kategorie === 'Entscheidpunkt';
    const copy = (ev.ctrlKey || ev.metaKey) && !ev.target.classList.contains('rz'); // Ctrl + Ziehen = Kopie
    if (!copy && !canEdit('termine', t)) { ui.editTermin = t.id; render(); return; }
    let el = evEl; if (copy) { el = evEl.cloneNode(true); el.classList.add('cal-copy'); evEl.parentNode.appendChild(el); }
    calDrag = { copy, mode: ev.target.classList.contains('rz') ? 'resize' : 'move', t, el, col, x0: ev.clientX, y0: ev.clientY, s: +evEl.dataset.s, e: ep ? +evEl.dataset.s : +evEl.dataset.e, ep, carry: evEl.dataset.carry === '1', moved: false };
  } else {
    if (!inZug(col.dataset.lane)) return;
    const m = calMinAt(col, ev.clientX);
    const g = document.createElement('div'); g.className = 'cal-ghost'; col.appendChild(g);
    calDrag = { mode: 'create', col, x0: ev.clientX, y0: ev.clientY, m0: m, m1: m + 60, ghost: g, moved: false };
    calGhost();
  }
  document.addEventListener('pointermove', calMove);
  document.addEventListener('pointerup', calUp, { once: true });
}
function calGhost() {
  const d = calDrag, s0 = D.meta.startH * 60;
  const a = Math.min(d.m0, d.m1), b = Math.max(d.m0, d.m1);
  d.ghost.style.left = (a - s0) / 60 * HOUR_W + 'px'; d.ghost.style.width = Math.max(10, (b - a) / 60 * HOUR_W) + 'px';
  d.ghost.textContent = fmtMin(a) + '–' + fmtMin(b);
}
function calMove(ev) {
  const d = calDrag; if (!d) return;
  if (Math.abs(ev.clientX - d.x0) + Math.abs(ev.clientY - d.y0) > 4) d.moved = true;
  if (!d.moved) return;
  const s0 = D.meta.startH * 60, e0 = D.meta.endH * 60;
  if (d.mode === 'create') {
    const m = calMinAt(d.col, ev.clientX);
    d.m1 = m === d.m0 ? d.m0 + SNAP : m; calGhost(); return;
  }
  if (d.carry) return;
  const delta = Math.round((ev.clientX - d.x0) / HOUR_W * 60 / SNAP) * SNAP;
  d.el.classList.add('dragging');
  if (d.mode === 'move') {
    const dur = d.e - d.s;
    d.ns = Math.min(Math.max(s0 - dur + SNAP, d.s + delta), e0 - SNAP); d.ne = d.ns + dur;
    const c = calColAt(ev.clientX, ev.clientY); if (c && c !== d.el.parentNode && inZug(c.dataset.lane)) { c.appendChild(d.el); d.el.style.top = '2px'; }
    d.newDay = (c || d.el.parentNode).dataset.day; d.newLane = (c || d.el.parentNode).dataset.lane;
    d.el.style.left = (Math.max(d.ns, s0) - s0) / 60 * HOUR_W + 'px';
    (d.el.querySelector('.tm') || {}).textContent = d.ep ? '◆ ' + fmtMin(d.ns) : fmtMin(d.ns) + '–' + fmtMin(d.ne);
  } else {
    d.ne = Math.max(d.s + SNAP, d.e + delta);
    d.el.style.width = Math.max(16, (Math.min(d.ne, e0) - Math.max(d.s, s0)) / 60 * HOUR_W - 2) + 'px';
    (d.el.querySelector('.tm') || {}).textContent = fmtMin(d.s) + '–' + fmtMin(d.ne);
  }
}
function calUp(ev) {
  document.removeEventListener('pointermove', calMove);
  const d = calDrag; calDrag = null; if (!d) return;
  if (d.mode === 'create') {
    const a = Math.min(d.m0, d.m1), b = d.moved ? Math.max(d.m0, d.m1) : d.m0 + 60;
    const t = NEW({ id: 't' + uid(), datum: d.col.dataset.day, von: fmtMin(a), bis: fmtMin(b), element: d.col.dataset.lane || 'kp', kategorie: 'Ausbildung', taetigkeit: '', ort: '', abhaengig: '' });
    D.termine.push(t); ui.editTermin = t.id; touch(); render(); focusPanel(); return;
  }
  const grp = calSelS().size > 1 && calSelS().has(d.t.id) && d.mode === 'move' && d.moved && d.ns != null && !d.carry;
  if (grp) { const sh = dDiff(d.t.datum, d.newDay || d.t.datum) * 1440 + d.ns - d.s, L = D.termine.filter(x => calSelS().has(x.id) && canEdit('termine', x));
    if (d.copy) { if (d.el && d.el.parentNode) d.el.remove(); const N = L.map(x => { const c = NEW(Object.assign(clone(x), { id: 't' + uid() })); shiftT(c, sh); return c; }); D.termine.push(...N); ui.calSel = new Set(N.map(x => x.id)); }
    else L.forEach(x => { shiftT(x, sh); stamp(x); });
    touch(); render(); return; }
  if (d.copy) { // Kopie anlegen, Original bleibt
    if (!d.moved || d.ns == null || d.carry) { if (d.el && d.el.parentNode) d.el.remove(); ui.editTermin = d.t.id; render(); return; }
    const lane = d.newLane || laneOf(d.t.element); if (!inZug(lane)) { render(); return; }
    if (mdT(d.t)) { const c = NEW(Object.assign(clone(d.t), { id: 't' + uid() })); shiftT(c, dDiff(d.t.datum, d.newDay || d.t.datum) * 1440 + d.ns - d.s); if (lane !== laneOf(d.t.element)) c.element = lane; D.termine.push(c); touch(); render(); return; }
    const c = NEW(Object.assign({}, d.t, { id: 't' + uid(), datum: d.newDay || d.t.datum, von: fmtMin(d.ns), bis: d.ep ? d.t.bis : fmtMin(d.ne) }));
    if (d.ns < 0) { c.datum = addDays(c.datum, -1); c.von = fmtMin(d.ns + 1440); if (!d.ep) c.bis = fmtMin(d.ne + 1440); }
    if (lane !== laneOf(d.t.element)) c.element = lane;
    D.termine.push(c); touch(); render(); return;
  }
  if (!d.moved || d.carry) { ui.editTermin = d.t.id; render(); return; }
  if (d.mode === 'move' && d.ns != null && mdT(d.t)) { shiftT(d.t, dDiff(d.t.datum, d.newDay || d.t.datum) * 1440 + d.ns - d.s); if (d.newLane && d.newLane !== laneOf(d.t.element)) d.t.element = d.newLane; }
  else if (d.mode === 'resize' && d.ne != null && mdT(d.t)) { const k = Math.floor(d.ne / 1440); d.t.bisDatum = addDays(d.t.datum, k); d.t.bis = fmtMin(d.ne - k * 1440); if (!mdT(d.t)) delete d.t.bisDatum; }
  else if (d.mode === 'move' && d.ns != null) {
    d.t.datum = d.newDay || d.t.datum;
    if (d.ns < 0) { d.t.datum = addDays(d.t.datum, -1); d.ns += 1440; d.ne += 1440; }
    d.t.von = fmtMin(d.ns); if (!d.ep) d.t.bis = fmtMin(d.ne);
    if (d.newLane && d.newLane !== laneOf(d.t.element)) d.t.element = d.newLane;
  } else if (d.mode === 'resize' && d.ne != null) d.t.bis = fmtMin(d.ne);
  stamp(d.t); touch(); render();
}
function refreshCal() {
  const host = $('#cal-host'); if (!host) return;
  const sx = host.querySelector('.cal-wrap') ? host.querySelector('.cal-wrap').scrollLeft : 0;
  const tmp = document.createElement('div'); tmp.innerHTML = viewTermine();
  const n = tmp.querySelector('#cal-host'); if (n) { host.innerHTML = n.innerHTML; const w = host.querySelector('.cal-wrap'); if (w) w.scrollLeft = sx; }
}
function focusPanel() { const f = $('#cal-first'); if (f) f.focus(); }
document.addEventListener('keydown', ev => { if (ev.key === 'Escape') { const h = $('#help-pop'); if (h) h.hidden = true; const dm = $('#druck-menu'); if (dm) dm.hidden = true; } });
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-daystep],#hdr-day'); if (!b || !b.closest('.app-head')) return;
  if (b.id === 'hdr-day') { const i = $('#hdr-tag'); try { i.showPicker(); } catch (e) { i.focus(); i.click(); } return; }
  D.meta.tag = addDays(D.meta.tag, +b.dataset.daystep); touch(); render(); });
document.addEventListener('pointerdown', ev => { const mm = $('#more-menu'); if (mm && !mm.hidden && !ev.target.closest('.more-wrap')) mm.hidden = true; });
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('#btn-more,[data-more]'); if (!b) return; const mm = $('#more-menu'); if (b.id === 'btn-more') { mm.hidden = !mm.hidden; return; } mm.hidden = true; const t = $('#' + b.dataset.more); if (t) t.click(); });
document.addEventListener('pointerdown', ev => { const dm = $('#druck-menu'); if (dm && !dm.hidden && !ev.target.closest('.druck-wrap')) dm.hidden = true; });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && ui.editTermin) { ui.editTermin = null; render(); } if (ev.key === 'Escape' && ui.draw) { ui.draw = null; render(); } if (ev.key === 'Enter' && ui.draw && ui.draw.pts.length >= linMin(ui.draw.typ) && !/INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) { const b = $('#grenz-ok'); if (b) b.click(); } });

/* ---- Aufträge ---- */
const pendOpen = () => (D.pend || []).filter(r => !r.erledigt && (isKp() || inZug(r.element) || r.by === ROLE));
const tmWhen = tm => [tm.datum ? tm.datum.split('-').reverse().join('.') : '', tm.von].filter(Boolean).join(' ');
const tmLabel = tm => (tm.taetigkeit || '(ohne Titel)') + (tmWhen(tm) ? ' (' + tmWhen(tm) + ')' : '');
/* automatische Pendenz aus Terminen: feste ID (pdak|… Ausbildungskontrolle), damit der Abgleich keine Doppel erzeugt */
/* erledigte Pendenzen werden gelöscht (nicht exportiert) */
function pendDel(p) { const i = D.pend.indexOf(p); if (i >= 0) D.pend.splice(i, 1); tombstone(p.id); }
function autoPend(id, tm, open, text, force) {
  let p = D.pend.find(x => x.id === id);
  if (open) {
    if (id.startsWith('pdak|') && tm.akPendOff) return false;
    if (!p) { D.pend.push(NEW({ id, text, wer: tm.betreuung || '', element: tm.element || myEl(), bis: tm.datum || '', prio: 'normal', erledigt: false, terminId: tm.id, auto: id.split('|')[0] })); if (D.tomb) delete D.tomb[id]; return true; }
    if (p.text !== text) { p.text = text; stamp(p); return true; }
  } else if (p) { pendDel(p); return true; }
  return false;
}
/* Personen eines Elements (Kp = alle, Zug = alle Gruppen des Zuges, Gruppe) */
function elMembers(id) {
  if (id === 'kp') return D.personen.slice();
  const z = zugOf(id); if (z) { const g = new Set(z.gruppen.map(x => x.id)); return D.personen.filter(p => g.has(p.gruppeId)); }
  return D.personen.filter(p => p.gruppeId === id);
}
/* Pendenz mit Datum + Zeit = Termin auf dem Zeitstrahl Kp (Kp Kdt) */
function pendTermin(r) {
  let tm = r.ptId && D.termine.find(x => x.id === r.ptId);
  if (r.bis && r.von && toMin(r.von) != null && !r.erledigt) {
    if (!tm) { tm = NEW({ id: 't' + uid(), datum: r.bis, von: r.von, bis: fmtMin(Math.min(toMin(r.von) + 60, 1439)), element: 'kp', kategorie: 'Einsatz', taetigkeit: r.text || 'Pendenz', ort: '', abhaengig: '', pendId: r.id }); D.termine.push(tm); r.ptId = tm.id; stamp(r); }
    else { const d = toMin(tm.bis) != null && toMin(tm.von) != null ? Math.max(15, toMin(tm.bis) - toMin(tm.von)) : 30; if (tm.datum !== r.bis || tm.von !== r.von || tm.taetigkeit !== (r.text || 'Pendenz')) { tm.datum = r.bis; tm.von = r.von; tm.bis = fmtMin(toMin(r.von) + d); tm.taetigkeit = r.text || 'Pendenz'; stamp(tm); } }
  } else if (tm && !r.erledigt) { D.termine.splice(D.termine.indexOf(tm), 1); tombstone(tm.id); r.ptId = ''; stamp(r); }
  touch();
}
function syncAutoPend() {
  if (GR_MODE) return false;
  if (!D.pend) D.pend = [];
  let ch = false;
  const t0 = new Date(), today = t0.getFullYear() + '-' + pad(t0.getMonth() + 1) + '-' + pad(t0.getDate()), nowHM = pad(t0.getHours()) + ':' + pad(t0.getMinutes());
  D.termine.forEach(tm => { if (!canEdit('termine', tm)) return;
    /* Ausbildung heute mit Inhalt, aber noch kein Eintrag in der Ausbildungskontrolle für die Teilnehmenden */
    const nrs = tm.kategorie === 'Ausbildung' ? parseKomp(tm.kompetenzen) : [];
    if (tm.akPendOff && tm.datum !== today) { tm.akPendOff = false; stamp(tm); ch = true; }
    const ended = tm.datum === today && (tm.bis || tm.von || '99:99') <= nowHM;
    const pids = nrs.length && ended ? elMembers(tm.element).filter(p => !noAusb(p)).map(p => p.id) : [];
    const req = pids.filter(pid => nrs.some(n => ausbGet(pid, n) !== 'np'));
    const noAk = req.length > 0 && !req.some(pid => nrs.some(n => ausbGet(pid, n) === 'ok'));
    ch = autoPend('pdak|' + tm.id, tm, noAk, 'Ausbildungskontrolle nachführen: ' + tmLabel(tm) + ' – Nr ' + nrs.join(', ')) || ch; });
  const ids = new Set(D.termine.map(t => t.id));
  D.pend.forEach(p => { if (!p.ptId) return; const tm = D.termine.find(x => x.id === p.ptId);
    if (!tm) { p.ptId = ''; p.von = ''; stamp(p); ch = true; } else if (tm.datum !== p.bis || tm.von !== p.von) { p.bis = tm.datum; p.von = tm.von; stamp(p); ch = true; } });
  D.pend.slice().forEach(p => { if (p.erledigt || (p.terminId && !ids.has(p.terminId))) { pendDel(p); ch = true; } });
  if (ch) touch();
  return ch;
}
/* jede Minute prüfen, ob ein Termin zu Ende ist (Pendenz «Ausbildungskontrolle nachführen») */
setInterval(() => { try { if (syncAutoPend()) { renderTabs(); const a = document.activeElement; if (currentTab === 'pend' && !(a && a.matches && a.matches('input,textarea,select'))) render(); } } catch (e) {} }, 60000);
function fuAdd() { const t = $('#fu-nt'); if (!t || !t.value.trim()) { if (t) t.focus(); return; }
  const ne = ($('#fu-ne') || {}).value || myEl(); ui.fuNe = ne;
  const r = NEW({ id: 'pd' + uid(), text: t.value.trim(), wer: '', element: ne, bis: ($('#fu-nd') || {}).value || '', von: ($('#fu-nz') || {}).value || '', prio: 'normal', erledigt: false, by: ROLE });
  D.pend.push(r); pendTermin(r); touch(); render(); setTimeout(() => { const n = $('#fu-nt'); if (n) n.focus(); }, 0); }
document.addEventListener('click', ev => { if (ev.target.closest && ev.target.closest('#fu-add')) fuAdd(); });
document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target && ev.target.closest && ev.target.closest('.fu-add')) { ev.preventDefault(); fuAdd(); } });

/* ---- Lage ---- */
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-sigsub]'); if (!b) return; ui.sigSub = ui.sigSub === b.dataset.sigsub ? '' : b.dataset.sigsub; render(); });
const linMin = typ => typ === 'pfeil' ? 4 : LIN_AREA[typ] ? 3 : 2; LINIEN_TYP.push(...Object.entries(FREE_TYP).filter(([k]) => !LINIEN_TYP.some(x => x[0] === k)));

/* Kartendarstellung Zug: z.kmode = 'kp' (Ausschnitt Kp) | 'aus' (Ausschnitt innerhalb Kp, Kp-Raster) | 'eigen' (eigener Rahmen mit eigenem Raster)
   'aus':   z.ausschnitt = { e, n, w } (swisstopo) bzw. { cx, cy, f } (Kartendatei), Anteile des Kp-Rahmens.
   'eigen': z.rahmen = { geo: { e, n, w, h, layer }, cols, rows, karte?, karteW?, karteH?, karteGeo? }. Einträge mit l.rahmen = Zug-ID liegen in diesem Rahmen. */
const kmode = z => z ? (z.kmode || (z.ausschnitt ? 'aus' : 'kp')) : 'kp';
function zugView(z) {
  if (kmode(z) !== 'aus') return null;
  const a = z && z.ausschnitt; if (!a) return null;
  if (D.geo) { if (a.e == null) return null; const b = geoBox(D.geo), f = Math.min(1, a.w / D.geo.w), h = D.geo.h * f;
    let fx = (a.e - a.w / 2 - b.emin) / D.geo.w, fy = (b.nmax - (a.n + h / 2)) / D.geo.h; fx = Math.max(0, Math.min(1 - f, fx)); fy = Math.max(0, Math.min(1 - f, fy));
    const g = { e: b.emin + (fx + f / 2) * D.geo.w, n: b.nmax - (fy + f / 2) * D.geo.h, w: D.geo.w * f, h, layer: D.geo.layer };
    return { fx, fy, fw: f, fh: f, g }; }
  if (a.cx == null) return null; const f = Math.max(.08, Math.min(1, a.f || .5));
  return { fx: Math.max(0, Math.min(1 - f, a.cx - f / 2)), fy: Math.max(0, Math.min(1 - f, a.cy - f / 2)), fw: f, fh: f };
}
function zvSet(z, fx, fy, f) { // Ausschnitt im Kp-Rahmen aus Anteilen setzen (Mitte fx/fy, Grösse f)
  f = Math.max(.08, Math.min(1, f)); fx = Math.max(f / 2, Math.min(1 - f / 2, fx)); fy = Math.max(f / 2, Math.min(1 - f / 2, fy));
  if (D.geo) { const b = geoBox(D.geo); z.ausschnitt = { e: Math.round(b.emin + fx * D.geo.w), n: Math.round(b.nmax - fy * D.geo.h), w: Math.round(D.geo.w * f) }; }
  else z.ausschnitt = { cx: +fx.toFixed(4), cy: +fy.toFixed(4), f: +f.toFixed(4) };
  z.kmode = 'aus'; stamp(z); touch(); render();
}
/* ---- Rahmen (Kp oder eigenständiger Zug) und Umrechnung der Positionen über die Landeskoordinaten ---- */
let FR = null, FR_KP = null;
function kpFrame() { if (FR_KP) return FR_KP; const d = mapDims(); return { id: 'kp', geo: D.geo, cols: D.meta.rasterCols, rows: D.meta.rasterRows, W: d.W, H: d.H }; }
function zugFrame(zid) { const z = zugOf(zid), r = z && z.rahmen; if (!r) return null; const geo = r.geo || null;
  return { id: zid, geo, cols: r.cols || 10, rows: r.rows || 10, W: 1000, H: geo ? Math.round(1000 * geo.h / geo.w) : 1000 }; }
const curFrame = () => FR ? zugFrame(FR) : kpFrame();
function inFrame(z, fn) { // zeichnet fn() im eigenständigen Rahmen des Zuges (nur Modus «eigen»)
  if (FR || !z || kmode(z) !== 'eigen' || !z.rahmen) return fn();
  const r = z.rahmen, keep = [D.geo, D.karte, D.karteW, D.karteH, D.karteGeo, D.meta.rasterCols, D.meta.rasterRows];
  FR_KP = kpFrame(); FR = z.id;
  D.geo = r.geo || null; D.karte = r.karte || null; D.karteW = r.karteW || 1000; D.karteH = r.karteH || 1000; D.karteGeo = r.karteGeo || null; D.meta.rasterCols = r.cols || 10; D.meta.rasterRows = r.rows || 10;
  try { return fn(); }
  finally { [D.geo, D.karte, D.karteW, D.karteH, D.karteGeo, D.meta.rasterCols, D.meta.rasterRows] = keep; FR = null; FR_KP = null; }
}
const frameOfRec = l => l.rahmen ? zugFrame(l.rahmen) : kpFrame();
function convPt(S, T, fx, fy) {
  if (S.id === T.id) return [fx, fy]; if (!S.geo || !T.geo) return null;
  const bs = geoBox(S.geo), bt = geoBox(T.geo), E = bs.emin + fx * S.geo.w, N = bs.nmax - fy * S.geo.h;
  return [(E - bt.emin) / T.geo.w, (bt.nmax - N) / T.geo.h];
}
const feldAt = (F, x, y) => x >= 0 && x < 1 && y >= 0 && y < 1 ? colLetter(Math.floor(x * F.cols)) + (Math.floor(y * F.rows) + 1) : '';
function placeIn(l, T) {
  const S = frameOfRec(l); if (!S) return null; T = T || curFrame();
  if (S.id === T.id) return l;
  let fx = l.x, fy = l.y; if (fx == null || fy == null) { const p = parseFeld(l.feld, S); if (!p) return null; fx = (p.c + .5) / S.cols; fy = (p.r + .5) / S.rows; }
  const q = convPt(S, T, fx, fy); if (!q) return null;
  return Object.assign({}, l, { x: q[0], y: q[1], feld: feldAt(T, q[0], q[1]) });
}
function placeLin(l, T) { const S = frameOfRec(l); if (!S) return null; T = T || curFrame(); if (S.id === T.id) return l; if (!S.geo || !T.geo) return null; return Object.assign({}, l, { pts: (l.pts || []).map(([x, y]) => convPt(S, T, x, y)) }); }
const feldLbl = l => { const q = placeIn(l); return q ? q.feld : (l.feld ? l.feld + '*' : ''); };
// Eigenen Rahmen ändern: Einträge dieses Rahmens bleiben am selben Ort im Gelände
function zrSet(z, patch) {
  const S = zugFrame(z.id), nr = Object.assign({ cols: 10, rows: 10 }, z.rahmen || {}, patch);
  nr.cols = Math.max(4, Math.min(26, +nr.cols || 10)); nr.rows = Math.max(4, Math.min(40, +nr.rows || 10));
  if (nr.geo) nr.geo = Object.assign({}, nr.geo, { h: Math.round(nr.geo.w * nr.rows / nr.cols) });
  z.rahmen = nr; const T = zugFrame(z.id);
  D.lage.filter(l => l.rahmen === z.id).forEach(l => {
    let fx = l.x, fy = l.y; if (fx == null || fy == null) { const p = S && parseFeld(l.feld, S); if (!p) return; fx = (p.c + .5) / S.cols; fy = (p.r + .5) / S.rows; }
    const q = S && S.geo && T.geo ? convPt(S, T, fx, fy) : [fx, fy]; l.x = +q[0].toFixed(5); l.y = +q[1].toFixed(5); l.feld = feldAt(T, l.x, l.y); stamp(l); });
  if (S && S.geo && T.geo) (D.linien || []).filter(l => l.rahmen === z.id).forEach(l => { l.pts = (l.pts || []).map(([x, y]) => convPt(S, T, x, y).map(v => +v.toFixed(5))); stamp(l); });
  z.kmode = 'eigen'; stamp(z); touch(); render();
}
async function zrSearch(q) {
  ui.zrResults = null; ui.zrMsg = 'Suche …'; render();
  try {
    const r = await fetch('https://api3.geo.admin.ch/rest/services/api/SearchServer?type=locations&sr=2056&limit=8&searchText=' + encodeURIComponent(q));
    const j = await r.json();
    ui.zrResults = (j.results || []).map(x => { const a = x.attrs || {}; const v = [a.y, a.x].map(Number); return { label: String(a.label || '').replace(/<[^>]+>/g, ''), E: Math.max(...v), N: Math.min(...v) }; }).filter(x => x.E > 2e6 && x.N > 1e6);
    ui.zrMsg = ui.zrResults.length ? '' : 'Nichts gefunden.';
  } catch (e) { ui.zrMsg = 'Suche nicht möglich (offline?). Koordinaten eingeben, z.B. 2674800 / 1245500.'; }
  render();
}
async function zrSaveOffline(z) {
  const r = z.rahmen, g = r && r.geo; if (!g) return;
  const { res, tiles } = wmtsTiles(g, 2000); if (!tiles.length) { ui.zrMsg = 'Ausschnitt zu gross.'; render(); return; }
  const b = geoBox(g), w = Math.round(g.w / res), h = Math.round(g.h / res), k = Math.min(1, 2400 / Math.max(w, h)), cw = Math.round(w * k), ch = Math.round(h * k), px = k / res;
  ui.zrMsg = `Lade ${tiles.length} Kacheln …`; render();
  const c = document.createElement('canvas'); c.width = cw; c.height = ch; const cx = c.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cw, ch);
  let bad = 0;
  await Promise.all(tiles.map(tl => new Promise(ok => { const im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = () => { cx.drawImage(im, (tl.e - b.emin) * px, (b.nmax - tl.n) * px, tl.size * px + 1, tl.size * px + 1); ok(); }; im.onerror = () => { bad++; ok(); }; im.src = tl.url; })));
  if (bad === tiles.length) { ui.zrMsg = 'Keine Kacheln erhalten (offline?).'; render(); return; }
  try { r.karte = c.toDataURL('image/jpeg', 0.85); } catch (e) { ui.zrMsg = 'Der Browser erlaubt das Speichern nicht.'; render(); return; }
  r.karteW = cw; r.karteH = ch; r.karteGeo = Object.assign({}, g); ui.zrMsg = 'Offline-Ausschnitt gespeichert.'; stamp(z); touch(); render();
}
document.addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b || GR_MODE) return;
  const z = roleZug(); if (!z) return;
  if (b.dataset.zmode) { const k = b.dataset.zmode;
    if (k === 'aus' && !z.ausschnitt) { zvSet(z, .5, .5, .5); return; }
    if (k === 'eigen' && !z.rahmen) { zrSet(z, D.geo ? { geo: { e: D.geo.e, n: D.geo.n, w: Math.round(10000 * MAP_PRINT_W_GR), layer: D.geo.layer } } : {}); return; }
    z.kmode = k; stamp(z); touch(); render(); return; }
  const v = zugView(z);
  if (v) { const cx = v.fx + v.fw / 2, cy = v.fy + v.fh / 2;
    if (b.dataset.zvmove) { const [dx, dy] = b.dataset.zvmove.split(',').map(Number); zvSet(z, cx + dx * v.fw * .25, cy - dy * v.fh * .25, v.fw); return; }
    if (b.dataset.zvzoom) { zvSet(z, cx, cy, v.fw * (+b.dataset.zvzoom > 0 ? 1.33 : .75)); return; }
    if (b.id === 'zv-feld-go') { const p = parseFeld(($('#zv-feld') || {}).value); if (!p) { alert('Rasterfeld wie «K7» eingeben.'); return; } zvSet(z, (p.c + .5) / D.meta.rasterCols, (p.r + .5) / D.meta.rasterRows, v.fw); return; } }
  if (kmode(z) !== 'eigen') return;
  const g = z.rahmen && z.rahmen.geo;
  if (b.id === 'zr-search') { const q = ($('#zr-q') || {}).value || ''; ui.zrQ = q; const c = geoParseCoord(q);
    if (c) { zrSet(z, { geo: Object.assign({ w: Math.round(10000 * MAP_PRINT_W_GR), layer: GEO_LAYERS[0][0] }, g || {}, { e: Math.round(c[0]), n: Math.round(c[1]) }) }); } else if (q.trim()) zrSearch(q.trim()); return; }
  if (b.dataset.zrpick) { const [E, N] = b.dataset.zrpick.split(',').map(Number); ui.zrResults = null; zrSet(z, { geo: Object.assign({ w: Math.round(10000 * MAP_PRINT_W_GR), layer: GEO_LAYERS[0][0] }, g || {}, { e: Math.round(E), n: Math.round(N) }) }); return; }
  if (b.dataset.zrmove && g) { const [dx, dy] = b.dataset.zrmove.split(',').map(Number); zrSet(z, { geo: Object.assign({}, g, { e: Math.round(g.e + dx * g.w * .25), n: Math.round(g.n + dy * g.h * .25) }) }); return; }
  if (b.id === 'zr-offline') { zrSaveOffline(z); return; }
});
document.addEventListener('change', ev => {
  const t = ev.target; if (GR_MODE || !['zr-m', 'zr-layer', 'zr-cols', 'zr-rows'].includes(t.id)) return;
  const z = roleZug(); if (!z) return; const g = z.rahmen && z.rahmen.geo;
  if (t.id === 'zr-m' && g) zrSet(z, { geo: Object.assign({}, g, { w: Math.round(+t.value * MAP_PRINT_W_GR) }) });
  if (t.id === 'zr-layer' && g) zrSet(z, { geo: Object.assign({}, g, { layer: t.value }) });
  if (t.id === 'zr-cols') zrSet(z, { cols: +t.value });
  if (t.id === 'zr-rows') zrSet(z, { rows: +t.value });
});
function lageCan() { const adm = isAdm(), z = adm ? null : roleZug(), m = z ? kmode(z) : 'kp';
  return { adm, z, m, search: adm || m === 'eigen', upload: adm, druck: adm ? !!D.geo : (m === 'aus' || (m === 'eigen' && !!(z.rahmen && z.rahmen.geo))) }; }
// Bildschirmansicht (ui.mv, Einheiten des Rahmens) und Vorschlag Druckbereich
function dbApply() {
  const c = lageCan(), d = ui.dbProp; if (!d) return;
  if (c.adm) { const g = D.geo, b = geoBox(g), w = Math.round(d.scale * MAP_PRINT_W); setGeo({ e: Math.round(b.emin + d.cx / d.W * g.w), n: Math.round(b.nmax - d.cy / d.H * g.h), w, h: Math.round(w * D.meta.rasterRows / D.meta.rasterCols), layer: g.layer }); }
  else if (c.m === 'aus') zvSet(c.z, d.cx / d.W, d.cy / d.H, d.w / d.W);
  else if (c.m === 'eigen') { const g = c.z.rahmen.geo, b = geoBox(g); zrSet(c.z, { geo: Object.assign({}, g, { e: Math.round(b.emin + d.cx / d.W * g.w), n: Math.round(b.nmax - d.cy / d.H * g.h), w: Math.round(d.scale * MAP_PRINT_W_GR) }) }); }
  ui.dbMode = false; ui.mv = null; render();
}
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('button'); if (!b) return;
  const t = b.dataset.maptool;
  if (t === 'search' || t === 'raster') { ui.lagePop = ui.lagePop === t ? '' : t; render(); if (ui.lagePop === 'search') setTimeout(() => { const i = $('#geo-q') || $('#zr-q'); if (i) i.focus(); }, 0); return; }
  if (t === 'text') { ui.lagePop = ''; const on = ui.palOpen && ui.palFn === 'text' && !ui.draw; ui.draw = null; ui.palOpen = !on; ui.palFn = on ? null : 'text'; render(); if (!on) { const fn = normSig(ui.sigTpl).fn; if (fn !== 'p-text') { ui.sigTpl = Object.assign(normSig(ui.sigTpl), { fn: 'p-text', mods: [], size: '', st: '', pm: '', cap: '' }); render(); } setTimeout(() => { const i = $('#sig-txt'); if (i) i.focus(); }, 0); } return; }
  if (t === 'clear') { karteLeeren(); return; }
  if (t === 'lbsave') { exportLagebild(); return; }
  if (t === 'lbload') { if (isAdm()) $('#file-lagebild').click(); return; }
  if (t === 'upload') { if (BM) { ui.lagePop = ui.lagePop === 'karte' ? '' : 'karte'; render(); return; } const f = $('#file-karte'); if (f) f.click(); return; }
  if (b.id === 'kp-upload') { const f = $('#file-karte'); if (f) f.click(); return; }
  if (t === 'unit') { ui.lagePop = ''; const on = ui.palOpen && ui.palFn === 'unit' && !ui.draw; ui.draw = null; ui.palOpen = !on; ui.palFn = on ? null : 'unit'; render(); if (!on) { const x = $('.map-pal [data-sigfn="unit"]'); if (x && !x.classList.contains('on')) x.click(); } return; }
  if (t === 'line') { ui.lagePop = ''; if (ui.draw) { ui.draw = null; ui.palOpen = false; render(); return; } ui.palOpen = true; ui.palFn = 'line'; render(); const x = $('.map-pal [data-siglin]'); if (x) x.click(); return; }
  if (t === 'sig') { ui.lagePop = ''; const on = ui.palOpen && !ui.palFn && !ui.draw; ui.draw = null; ui.palOpen = !on; ui.palFn = null; render(); if (BM && !on && !ui.sigTarget) { const fn = normSig(ui.sigTpl).fn; if (fn === 'unit' || fn === 'p-irr' || fn === 'p-text') { const x = $('.map-pal [data-sigfn]'); if (x) x.click(); } } return; }
  if (t === 'druck') { ui.lagePop = ''; ui.dbMode = !ui.dbMode; render(); return; }
  if (b.id === 'db-ok') { dbApply(); return; }
  if (b.id === 'db-cancel') { ui.dbMode = false; render(); return; }
  if (b.id === 'pal-close') { ui.palOpen = false; ui.palFn = null; ui.draw = null; ui.sigTarget = null; render(); return; }
  if (b.dataset.geopick || b.dataset.zrpick) ui.lagePop = '';
  if ((b.id === 'geo-search' || b.id === 'zr-search') && geoParseCoord((($('#geo-q') || $('#zr-q')) || {}).value || '')) ui.lagePop = '';
}, true);
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
function lageFs(on) { try { const d = document.documentElement;
  if (on && !fsEl()) { const f = d.requestFullscreen || d.webkitRequestFullscreen; if (f) { const r = f.call(d, { navigationUI: 'hide' }); if (r && r.catch) r.catch(() => {}); } }
  else if (!on && fsEl()) { const x = document.exitFullscreen || document.webkitExitFullscreen; if (x) { const r = x.call(document); if (r && r.catch) r.catch(() => {}); } } } catch (e) {} }
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-tab],[data-druckview],#btn-druckmenu,select.hdr-druck'); if (!b) return; lageFs(b.dataset && b.dataset.tab === 'lage'); }, true);
// BM: prüfen, ob swisstopo erreichbar ist; sonst Karte hochladen anbieten
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('button'); if (!b) return;
  if (b.id === 'sel-del') { selDelete(); return; }
  if (b.id === 'sel-close') { ui.sel = []; render(); return; }
  if (b.id === 'off-upload') { const f = $('#file-karte'); if (f) f.click(); return; }
  if (b.id === 'off-retry') { ui.probeKey = null; ui.mapOffline = false; render(); return; } });
/* BM: Auswahl auf der Karte (Klick, Ctrl/Cmd-Klick = mehrere), Löschen, Angaben bei Formationen */
const selItems = () => (ui.sel || []).map(id => { const l = D.lage.find(x => x.id === id); if (l) return { k: 'lage', r: l }; const n = (D.linien || []).find(x => x.id === id); return n ? { k: 'linien', r: n } : null; }).filter(Boolean);
function selDelete() {
  const it = selItems().filter(x => canEdit(x.k, x.r)); if (!it.length) return;
  if (it.length > 1 && !confirm(it.length + ' Signaturen löschen?')) return;
  const ids = new Set(it.map(x => x.r.id)); ids.forEach(id => tombstone(id));
  D.lage = D.lage.filter(r => !ids.has(r.id)); D.linien = (D.linien || []).filter(r => !ids.has(r.id));
  ui.sel = []; ui.sigTarget = null; touch(); render();
}
function karteLeeren() {
  const L = D.lage.filter(r => canEdit('lage', r)), G = (D.linien || []).filter(r => canEdit('linien', r));
  if (!L.length && !G.length) { if (BM) alert('Die Karte ist bereits leer.'); return; }
  if (!confirm(`Karte leeren: sämtliche ${L.length} Signaturen und ${G.length} Linien löschen?`)) return;
  const ids = new Set([...L, ...G].map(r => r.id)); ids.forEach(id => tombstone(id));
  D.lage = D.lage.filter(r => !ids.has(r.id)); D.linien = (D.linien || []).filter(r => !ids.has(r.id));
  ui.sigTarget = null; ui.hlLine = null; ui.sel = []; touch(); render();
}
function nextNr(partei) { return D.lage.filter(l => l.partei === partei).reduce((m, l) => Math.max(m, +l.nr || 0), 0) + 1; }
function nowLocal() { const d = new Date(); return D.meta.tag + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
/* Ausschnitt mit der Maus ziehen: kurzer Klick setzt weiterhin Signaturen */
// Massstab ändern (f > 1 = näher), Punkt unter Maus/Fingern bleibt stehen

/* ---- Anträge ---- */

/* ---- Druck ---- */
function viewPrint() {
  let ctrl = '', pages = '', fmt = 'A3';
  if (currentTab === 'p-kp') { pages = pagesKp(); }
  else if (currentTab === 'p-zug') {
    fmt = 'A4';
    if (!isKp()) { ui.zfhrAll = false; ui.zfhrZug = ROLE; }
    if (!ui.zfhrZug || !zugOf(ui.zfhrZug)) ui.zfhrZug = D.zuege[0] && D.zuege[0].id;
    ctrl = isKp() ? `<label>${sel(ui.zfhrAll ? '__all' : ui.zfhrZug, [['__all', 'alle Züge'], ...D.zuege.map(z => [z.id, z.name])], 'id="sel-zfhr"')}</label>` : '';
    pages = (ui.zfhrAll ? D.zuege : [zugOf(ui.zfhrZug)].filter(Boolean)).map(pagesZug).join('');
  } else if (currentTab === 'p-gr') {
    fmt = 'A4';
    const opts = [];
    D.zuege.filter(z => inZug(z.id)).forEach(z => { opts.push(['__z:' + z.id, 'alle Gruppen ' + z.name]); z.gruppen.forEach(g => opts.push([g.id, ' ' + grLbl(z, g)])); });
    const okGr = id => id && (id.startsWith('__z:') ? zugOf(id.slice(4)) && inZug(id.slice(4)) : grOf(id) && inZug(id));
    if (!okGr(ui.grfhrGr)) ui.grfhrGr = opts.length > 1 ? opts[1][0] : null;
    ctrl = `<label>${sel(ui.grfhrGr, opts, 'id="sel-grfhr"')}</label>`;
    if (ui.grfhrGr && ui.grfhrGr.startsWith('__z:')) { const z = zugOf(ui.grfhrGr.slice(4)); pages = z ? z.gruppen.map(g => pagesGr(z, g)).join('') : ''; }
    else if (ui.grfhrGr) { const r = grOf(ui.grfhrGr); pages = r ? pagesGr(r.z, r.g) : ''; }
  } else if (currentTab === 'p-zfhr') {
    const z = roleZug() || D.zuege[0];
    fmt = 'A4';
    ctrl = `<b>Druckpaket Zfhr ${esc(z ? z.name : '')}</b> <span class="hint" style="margin:0">Zfhr-Dokument und je Gruppe ein Grfhr-Dokument, alles A4</span>`;
    pages = z ? pagesZug(z) + z.gruppen.map(g => pagesGr(z, g)).join('') : '';
  } else pages = pagesWeek();
  return `<div class="toolbar noprint">${ctrl}<button id="btn-print" class="primary" data-fmt="${fmt === 'A3 + A4' ? 'A3' : fmt}">Drucken (${fmt} quer)</button>
    <span id="ovf-info" class="ovf-note"></span>
    <span class="hint">Im Druckdialog: Format ${fmt === 'A3 + A4' ? 'Standard (A3 und A4 werden automatisch gesetzt)' : fmt}, Querformat, Ränder «Standard» oder «Keine», Skalierung 100 %, Hintergrundgrafiken ein.</span></div>
    <div class="pages" style="--zoom:${ui.zoom}">${pages}</div>`;
}
function afterPrintRender() {
  let n = 0;
  document.querySelectorAll('.page .box .bx').forEach(b => { const o = b.scrollHeight > b.clientHeight + 2; b.classList.toggle('ovf', o); if (o) n++; });
  document.querySelectorAll('.page').forEach(p => { const inner = p.scrollHeight > p.clientHeight + 2; if (inner) n++; });
  const info = $('#ovf-info'); if (info) info.textContent = n ? `${n} Feld(er) zu voll: Text kürzen (rot gestrichelt markiert)` : '';
}

/* ===================== Ereignisse ===================== */
document.addEventListener('click', ev => {
  const hd = ev.target.closest('[data-setday]'); if (hd) { D.meta.tag = hd.dataset.setday; touch(); render(); return; }
  const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.fkgo != null) { FK.open(b.dataset.fkgo); return; }
  if (b.dataset.pendtermin) { const tm = D.termine.find(x => x.id === b.dataset.pendtermin); if (tm) { currentTab = 'termine'; if (tm.datum) D.meta.tag = tm.datum; ui.editTermin = tm.id; render(); window.scrollTo(0, 0); } return; }
  if (b.dataset.tab) { currentTab = b.dataset.tab; ui.fuPend = false; ui.sel = []; ui.editTermin = null; ui.sigTarget = null; ui.draw = null; render(); window.scrollTo(0, 0); return; }
  if (b.dataset.del) {
    const arr = TABLES[b.dataset.del](); const i = arr.findIndex(r => r.id === b.dataset.id);
    if (i >= 0 && !canEdit(b.dataset.del, arr[i])) return;
    if (i >= 0) { arr.splice(i, 1); tombstone(b.dataset.id); } if (b.dataset.id === ui.editTermin) ui.editTermin = null; touch(); render(); return;
  }
  if (b.dataset.termmode) { ui.termMode = b.dataset.termmode; ui.editTermin = null; render(); return; }
  if (b.dataset.hlline) { ui.hlLine = ui.hlLine === b.dataset.hlline ? null : b.dataset.hlline; render(); return; }
  if (b.dataset.sigtarget) { ui.sel = []; ui.sigTarget = ui.sigTarget === b.dataset.sigtarget ? null : b.dataset.sigtarget; render(); return; }
  if (b.dataset.sigfn || b.dataset.sigpartei || b.dataset.sigmod || b.dataset.sigpm || b.dataset.sigcap || b.dataset.sigsize || b.dataset.sigst || b.dataset.sigwt) {
    if (ui.draw && !b.closest('.sigpal.editing')) ui.draw = null;
    const apply = o => { if (b.dataset.sigfn) { if (o.fn !== b.dataset.sigfn) { o.pm = ''; o.cap = ''; o.wt = ''; o.txt = ''; if (b.dataset.sigfn === 'unit') o.mods = []; else { o.size = ''; o.st = ''; } } o.fn = b.dataset.sigfn; } if (b.dataset.sigsize) o.size = b.dataset.sigsize === '-' ? '' : b.dataset.sigsize; if (b.dataset.sigst) o.st = b.dataset.sigst === '-' ? '' : b.dataset.sigst; if (b.dataset.sigpm) o.pm = b.dataset.sigpm === '-' ? '' : b.dataset.sigpm; if (b.dataset.sigcap) o.cap = b.dataset.sigcap === '-' ? '' : b.dataset.sigcap; if (b.dataset.sigwt) o.wt = b.dataset.sigwt === '-' ? '' : b.dataset.sigwt; if (b.dataset.sigmod) { if (o.fn !== 'unit') { o.fn = 'unit'; o.mods = []; } const m = b.dataset.sigmod; const excl = { kpfix: 'kpmob', kpmob: 'kpfix' }[m]; o.mods = o.mods.includes(m) ? o.mods.filter(x => x !== m) : [...o.mods.filter(x => x !== excl), m]; } };
    const tgt = ui.sigTarget && D.lage.find(l => l.id === ui.sigTarget);
    if (tgt) {
      if (!canEdit('lage', tgt)) return;
      tgt.sig = normSig(tgt.sig);
      apply(tgt.sig);
      if (b.dataset.sigpartei && tgt.partei !== b.dataset.sigpartei) { tgt.partei = b.dataset.sigpartei; tgt.nr = nextNr(tgt.partei); }
      stamp(tgt); touch();
    } else {
      ui.sigTpl = normSig(ui.sigTpl);
      apply(ui.sigTpl);
      if (b.dataset.sigpartei) newLagePartei = b.dataset.sigpartei;
    }
    render(); return;
  }
  if (b.dataset.unpos) { const l = D.lage.find(x => x.id === b.dataset.unpos); if (l) { l.x = null; l.y = null; stamp(l); } touch(); render(); return; }
  if (b.dataset.sigpfeil) { if (!ui.draw || ui.draw.typ !== 'pfeil') ui.draw = { typ: 'pfeil', pm: ui.pfeilPm || 'haupt', partei: ui.pfeilPartei || newLagePartei || 'Blau', name: '', pts: [] }; ui.sigTarget = null; render(); return; }
  if (b.dataset.pfeilpm) { ui.pfeilPm = b.dataset.pfeilpm; if (ui.draw) ui.draw.pm = ui.pfeilPm; render(); return; }
  if (b.dataset.pfeilpartei) { ui.pfeilPartei = b.dataset.pfeilpartei; if (ui.draw) ui.draw.partei = ui.pfeilPartei; render(); return; }
  if (b.dataset.siglin) { if (ui.draw && ui.draw.typ === 'pfeil') ui.draw = null; if (!ui.draw) ui.draw = { typ: ui.linTyp || 'grenze', ebene: ui.grenzEbene || 'zug', name: '', pts: [] }; ui.sigTarget = null; render(); return; }
  if (b.dataset.lintyp) { ui.linTyp = b.dataset.lintyp; if (ui.draw) ui.draw.typ = ui.linTyp; else ui.draw = { typ: ui.linTyp, ebene: ui.grenzEbene || 'zug', name: '', pts: [] }; render(); return; }
  if (b.dataset.linebene) { ui.grenzEbene = b.dataset.linebene; if (ui.draw) ui.draw.ebene = ui.grenzEbene; render(); return; }
  if (b.dataset.geopick) { const [E, N] = b.dataset.geopick.split(',').map(Number); const w = D.geo ? D.geo.w : (ui.geoW || GEO_DEF_W); ui.geoResults = null; ui.geoMsg = ''; setGeo({ e: Math.round(E), n: Math.round(N), w, h: Math.round(w * D.meta.rasterRows / D.meta.rasterCols), layer: D.geo ? D.geo.layer : (ui.geoLayer || GEO_LAYERS[0][0]) }); return; }
  if (b.dataset.geomove && D.geo) { const [dx, dy] = b.dataset.geomove.split(',').map(Number); const g = D.geo; setGeo(Object.assign({}, g, { e: Math.round(g.e + dx * g.w / 4), n: Math.round(g.n + dy * g.h / 4) })); return; }
  if (b.dataset.geozoom && D.geo) { const g = D.geo, ws = GEO_WIDTHS.map(x => x[0]); let i = ws.findIndex(v => v >= g.w); if (i < 0) i = ws.length - 1; i = Math.max(0, Math.min(ws.length - 1, i + +b.dataset.geozoom)); const w = ws[i]; setGeo(Object.assign({}, g, { w, h: Math.round(g.h * w / g.w) })); return; }
  if (b.dataset.druckview) { $('#druck-menu').hidden = true; currentTab = b.dataset.druckview; ui.editTermin = null; ui.sigTarget = null; ui.draw = null; render(); window.scrollTo(0, 0); return; }
  if (b.dataset.ausb) { const pid = b.dataset.ausb, t = b.dataset.ausbth, id = ausbId(pid, t); let r = D.ausb.find(x => x.id === id);
    if (!r) { r = NEW({ id, pid, thema: t, st: '' }); D.ausb.push(r); } if (!canEdit('ausb', r)) return;
    r.st = r.st === 'ok' ? 'np' : r.st === 'np' ? '' : 'ok'; stamp(r); touch(); render(); return; }
  if (b.dataset.mobnav) { const [k, v] = b.dataset.mobnav.split('|'), m = ui[k] || (ui[k] = {}), [lv, id] = v.split(':');
    if (lv === 'r') { m.z = m.g = m.p = null; } else if (lv === 'z') { if (id) m.z = id; m.g = m.p = null; } else if (lv === 'g') { if (id) m.g = id; m.p = null; } else if (lv === 'p') m.p = id;
    render(); window.scrollTo(0, 0); return; }
  if (b.dataset.pset) { const [pid, k, v] = b.dataset.pset.split('|'), p = D.personen.find(x => x.id === pid); if (!p || !canEdit('personen', p)) return; p[k] = v; stamp(p); touch(); render(); return; }
  if (b.dataset.egtog) { const o = ui.egOpen || (ui.egOpen = {}), k = b.dataset.egtog, v = !o[k]; if (!isMob()) Object.keys(o).forEach(x => { o[x] = false; }); o[k] = v; render(); return; }
  if (b.dataset.pgset) { ui.pgSet = ui.pgSet === b.dataset.pgset ? null : b.dataset.pgset; render(); return; }
  if (b.dataset.statsel) { ui.statSel = ui.statSel === b.dataset.statsel ? null : b.dataset.statsel; render(); return; }
  if (b.dataset.statgr) { const o = ui.statOpen || (ui.statOpen = {}); o[b.dataset.statgr] = !(o[b.dataset.statgr] ?? !isKp()); render(); return; }
  if (b.dataset.addperson) { const g = b.dataset.addperson; if (!inZug(g)) return; D.personen.push(NEW({ id: 'p' + uid(), gruppeId: g, funktion: '', grad: '', name: '', mittel: '', status: 'einsatzfähig', mat: 'ok', mun: 'ok', bem: '' })); touch(); render(); setTimeout(() => { const l = [...document.querySelectorAll('.stat-sub input[data-key="funktion"]')].filter(i => (D.personen.find(p => p.id === i.dataset.id) || {}).gruppeId === g).pop(); if (l) l.focus(); }, 0); return; }
  if (b.dataset.addmember) { if (!inZug(b.dataset.addmember)) return; ui.glEd = true; D.personen.push(NEW({ id: 'p' + uid(), gruppeId: b.dataset.addmember, funktion: '', grad: '', name: '', mittel: '', status: 'einsatzfähig', mat: 'ok', mun: 'ok', bem: '' })); touch(); render(); setTimeout(() => { const l = [...document.querySelectorAll(`.gm-r input[data-key="grad"]`)].filter(i => D.personen.find(p => p.id === i.dataset.id && p.gruppeId === b.dataset.addmember)).pop(); if (l) l.focus(); }, 0); return; }
  if (b.dataset.addzug) { D.zuege.push(NEW({ id: 'z' + uid(), name: 'Neuer Zug', fuehrer: '', gruppen: [] })); touch(); render(); return; }
  if (b.dataset.addgr) {
    const z = zugOf(b.dataset.addgr); const g = { id: 'g' + uid(), name: 'Gruppe ' + (z.gruppen.length + 1), fuehrer: '' }; z.gruppen.push(g); stamp(z);
    GR_FUNKTIONEN.forEach(f => D.personen.push(NEW({ id: 'p' + uid(), gruppeId: g.id, funktion: f, grad: f === 'Gfhr' ? 'Wm' : '', name: '', mittel: '', status: 'einsatzfähig', mat: 'ok', mun: 'ok', bem: '' })));
    const sys = { bem: '' }; D.meta.systemTypen.forEach(t => sys[t] = 'ok'); stamp(sys); D.systeme[g.id] = sys;
    touch(); render(); return;
  }
  if (b.dataset.delzug) {
    const z = zugOf(b.dataset.delzug);
    if (!confirm(`Zug ${z.name} mit allen Gruppen und Personen löschen?`)) return;
    const gids = new Set(z.gruppen.map(g => g.id));
    D.personen.filter(p => gids.has(p.gruppeId)).forEach(p => tombstone(p.id));
    D.personen = D.personen.filter(p => !gids.has(p.gruppeId)); gids.forEach(id => { delete D.systeme[id]; tombstone(id); });
    D.zuege = D.zuege.filter(x => x !== z); tombstone(z.id); touch(); render(); return;
  }
  if (b.dataset.delgr) {
    const r = grOf(b.dataset.delgr);
    if (!confirm(`Gruppe ${r.z.name} ${r.g.name} mit ihren Personen löschen?`)) return;
    D.personen.filter(p => p.gruppeId === r.g.id).forEach(p => tombstone(p.id));
    D.personen = D.personen.filter(p => p.gruppeId !== r.g.id); delete D.systeme[r.g.id]; tombstone(r.g.id);
    r.z.gruppen = r.z.gruppen.filter(g => g !== r.g); stamp(r.z); touch(); render(); return;
  }
  switch (b.id) {
    case 'btn-druckmenu': { if (!isKp()) { $('#druck-menu').hidden = true; currentTab = 'p-zfhr'; ui.editTermin = null; ui.sigTarget = null; ui.draw = null; render(); window.scrollTo(0, 0); break; } const m = $('#druck-menu'); m.hidden = !m.hidden; break; }
    case 'btn-clear-ops': if (confirm('Alle Termine löschen (auch Aufträge und Anträge)? Lagekarte, Verband und Personal bleiben.')) { [...D.termine, ...D.auftraege, ...D.antraege].forEach(r => tombstone(r.id)); D.termine = []; D.auftraege = []; D.antraege = []; ui.editTermin = null; touch(); render(); } break;
    case 'btn-reset-status': if (confirm('Alle Personen auf einsatzfähig und alle Systeme auf ok setzen?')) { D.personen.forEach(p => { p.status = 'einsatzfähig'; p.mat = 'ok'; p.mun = 'ok'; stamp(p); }); Object.values(D.systeme).forEach(s => { D.meta.systemTypen.forEach(t => { if (s[t] !== 'n/a') s[t] = 'ok'; }); stamp(s); }); touch(); render(); } break;
    case 'btn-new': if (confirm(UOS ? 'Wirklich alles löschen und mit einer leeren Klasse (drei Gruppen à 10 AdA) neu beginnen?' : 'Wirklich alles löschen und mit der Grundstruktur der Kp neu beginnen?')) { D = blankData(); defaultStructure(D); touch(); render(); } break;
    case 'stat-open-all': ui.statOpen = {}; D.zuege.forEach(z => z.gruppen.forEach(g => ui.statOpen[g.id] = true)); render(); break;
    case 'stat-close-all': ui.statOpen = {}; D.zuege.forEach(z => z.gruppen.forEach(g => ui.statOpen[g.id] = false)); render(); break;
    case 'cal-add': { const day = D.meta.tag, last = D.termine.filter(t => t.datum === day && t.bis).sort((a, b) => a.bis.localeCompare(b.bis)).slice(-1)[0], v = last ? last.bis : '08:00', m = Math.min(parseInt(v) * 60 + +v.slice(3) + 60, 1439);
      const t = NEW({ id: 't' + uid(), datum: day, von: v, bis: fmtMin(m), element: isMob() && isKp() && ui.calFilter && ui.calFilter !== 'all' && zugOf(ui.calFilter) ? ui.calFilter : myEl(), kategorie: 'Ausbildung', taetigkeit: '', ort: '', abhaengig: '' }); D.termine.push(t); ui.editTermin = t.id; touch(); render(); focusPanel(); break; }
    case 'add-pend': D.pend.push(NEW({ id: 'pd' + uid(), text: '', wer: '', element: myEl(), bis: '', prio: 'normal', erledigt: false })); touch(); render(); { const ta = document.querySelectorAll('textarea[data-tbl="pend"]'); const last = [...ta].find(x => !x.value); if (last) last.focus(); } break;
    case 'btn-print': doPrint(b.dataset.fmt); break;
    case 'cal-prev': ui.calMore = 0; D.meta.tag = addDays(D.meta.tag, -7); touch(); render(); break;
    case 'cal-next': ui.calMore = 0; D.meta.tag = addDays(D.meta.tag, 7); touch(); render(); break;
    case 'cal-close': ui.editTermin = null; render(); break;
  }
});
function onField(ev) {
  const t = ev.target;
  if (t.dataset.tbl) {
    const r = TABLES[t.dataset.tbl]().find(x => x.id === t.dataset.id); if (!r || !canEdit(t.dataset.tbl, r)) return;
    let v = t.type === 'checkbox' ? t.checked : t.value;
    if (t.dataset.key === 'nr') v = v === '' ? '' : +v;
    if (t.dataset.key === 'partei' && r.partei !== v) r.nr = nextNr(v);
    if (t.dataset.key === 'feld') { v = v.toUpperCase().replace(/\s/g, ''); if (r.x != null && ev.type === 'change') { r.x = null; r.y = null; } }
    if (t.dataset.tbl === 'termine' && t.dataset.key === 'datum' && mdT(r) && v) r.bisDatum = addDays(r.bisDatum, dDiff(r.datum, v));
    r[t.dataset.key] = v; stamp(r); touch();
    if (t.dataset.tbl === 'termine' && t.dataset.key === 'bisDatum') { if (!mdT(r)) delete r.bisDatum; if (ev.type === 'change') render(); return; }
    if (t.dataset.tbl === 'pend' && ['text', 'bis', 'von'].includes(t.dataset.key) && ev.type === 'change' && !r.auto) { const had = !!r.ptId; pendTermin(r); if (had !== !!r.ptId) render(); }
    if (t.dataset.tbl === 'pend' && t.dataset.key === 'erledigt' && v) { const tm = r.terminId && D.termine.find(x => x.id === r.terminId);
      if (tm && r.auto === 'pdak') { tm.akPendOff = true; stamp(tm); }
      pendDel(r); touch(); render(); return; }
    if (t.closest('#cal-panel')) { if (ev.type === 'change') { if (t.dataset.key === 'kompetenzen' || t.dataset.key === 'kategorie') render(); else refreshCal(); } return; }
    if (ev.type === 'change' && (t.tagName === 'SELECT' || t.type === 'checkbox' || t.dataset.key === 'feld' || t.dataset.key === 'nr' || t.dataset.key === 'datum')) render();
    return;
  }
  if (t.dataset.meta) {
    let v = t.value; if (t.type === 'number') v = v === '' ? 0 : +v;
    if (!isAdm()) return;
    D.meta[t.dataset.meta] = v; D.meta.upd = nowISO(); touch(true); if (BM && ev.type === 'change' && /^raster/.test(t.dataset.meta)) render(); return;
  }
  if (t.dataset.metaList && ev.type === 'change') {
    if (!isAdm()) return;
    const k = t.dataset.metaList; D.meta.upd = nowISO(); D.meta[k] = t.value.split(',').map(s => s.trim()).filter(Boolean);
    if (k === 'systemTypen') Object.values(D.systeme).forEach(s => D.meta.systemTypen.forEach(x => { if (!s[x]) s[x] = 'ok'; }));
    touch(); render(); return;
  }
  if (t.dataset.zug) { if (!inZug(t.dataset.zug) || (!isAdm() && t.dataset.k !== 'fuehrer' && t.dataset.k !== 'stv')) return; const z = zugOf(t.dataset.zug); z[t.dataset.k] = t.value; stamp(z); touch(); return; }
  if (t.dataset.gr) { if (!inZug(t.dataset.gr) || (!isAdm() && t.dataset.k !== 'fuehrer' && t.dataset.k !== 'stv')) return; const r = grOf(t.dataset.gr); r.g[t.dataset.k] = t.value; stamp(r.z); touch(); return; }
  if (t.dataset.sys) { if (!inZug(t.dataset.sys)) return; const so = (D.systeme[t.dataset.sys] = D.systeme[t.dataset.sys] || {}); so[t.dataset.t] = t.value; stamp(so); touch(); if (ev.type === 'change' && t.tagName === 'SELECT') render(); return; }
  if (ev.type !== 'change') return;
  switch (t.id) {
    case 'hdr-tag': if (t.value) { D.meta.tag = t.value; touch(); render(); } break;
    case 'cal-filter': ui.calFilter = t.value; render(); break;
    case 'cal-days': ui.calDays = +t.value; render(); break;
    case 'sel-zfhr': if (t.value === '__all') ui.zfhrAll = true; else { ui.zfhrAll = false; ui.zfhrZug = t.value; } render(); break;
    case 'sel-grfhr': ui.grfhrGr = t.value; render(); break;
    case 'file-import': importData(t.files[0]); t.value = ''; break;
    case 'file-termine': importTermine(t.files[0]); t.value = ''; break;
    case 'tm-komp-add': if (ev.type !== 'change' || !t.value) break; { const tm = D.termine.find(x => x.id === t.dataset.id); if (!tm || !canEdit('termine', tm)) break; const l = parseKomp(tm.kompetenzen); if (!l.includes(t.value)) l.push(t.value); l.sort(kkCmp); tm.kompetenzen = l.join(', '); stamp(tm); touch(); render(); } break;
  }
}
document.addEventListener('input', ev => {
  if (ev.target.id === 'karte-opac') { const v = +ev.target.value; document.querySelectorAll('.map-bg').forEach(e => e.setAttribute('opacity', v / 100)); const o = $('#karte-opac-v'); if (o) o.textContent = v + ' %'; return; }
  if (ev.target.tagName === 'SELECT' || ev.target.type === 'checkbox' || ev.target.type === 'file') return;
  onField(ev);
});
document.addEventListener('change', onField);

function doPrint(fmt) {
  $('#page-style').textContent = `@page { size: ${fmt} landscape; margin: 7mm; }`;
  setTimeout(() => window.print(), 50);
}
function exportObj() { return Object.assign({}, D, { _from: ROLE, _fromName: roleName() }); }
function exportData(ziel) {
  const d = new Date();
  const o = exportObj();
  return shareFile(o, `Fuehrung_${roleFileBase()}_${D.meta.tag}_${pad(d.getHours())}${pad(d.getMinutes())}.json`);
}
function applyTermine(o) {
  if (!o || o.type !== 'termine' || !Array.isArray(o.termine)) throw new Error('Format');
  D.termine.forEach(r => tombstone(r.id));
  D.termine = o.termine.map(r => NEW(Object.assign(clone(r), { id: 't' + uid() })));
  ui.editTermin = null; touch(true); render();
}
function importTermine(file) {
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    let o; try { o = JSON.parse(r.result); if (!o || o.type !== 'termine' || !Array.isArray(o.termine)) throw 0; } catch (e) { alert('Die Datei ist keine gespeicherte Synchromatrix (Termine, .json).'); return; }
    const z = o.zeit ? new Date(o.zeit) : null;
    if (!confirm(`Termine «${o.name || file.name}»${z ? ' vom ' + z.toLocaleString('de-CH', { dateStyle: 'short', timeStyle: 'short' }) : ''} laden?\n\n${o.termine.length} Termine ersetzen die aktuellen ${D.termine.length} Termine der Synchromatrix. Tipp: aktuelle Termine vorher speichern.`)) return;
    try { applyTermine(o); } catch (e) { alert('Die Termine konnten nicht geladen werden.'); }
  };
  r.readAsText(file);
}
function exportLagebild() {
  const d = new Date();
  const name = prompt('Bezeichnung des Lagebilds (z.B. «Lage 1400» oder «Variante Angriff Nord»):', 'Lage ' + pad(d.getHours()) + pad(d.getMinutes()));
  if (name === null) return;
  const withMap = D.karte && (!D.geo || sameGeo(D.karteGeo, D.geo));
  const o = { type: 'lagebild', version: 1, name: name.trim(), zeit: d.toISOString(), verband: D.meta.verband || '', tag: D.meta.tag, von: ROLE,
    raster: { cols: D.meta.rasterCols, rows: D.meta.rasterRows }, karteOpac: D.meta.karteOpac, geo: D.geo ? clone(D.geo) : null,
    karte: withMap ? { bild: D.karte, w: D.karteW, h: D.karteH, geo: D.karteGeo || null } : null,
    lage: clone(D.lage), linien: clone(D.linien || []) };
  const blob = new Blob([JSON.stringify(o, null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  const nm = (o.name || '').replace(/[^\wäöüÄÖÜ\- ]+/g, '').trim().replace(/\s+/g, '_').slice(0, 40);
  a.download = `Lagebild_${nm ? nm + '_' : ''}${D.meta.tag}_${pad(d.getHours())}${pad(d.getMinutes())}.json`;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function grDevice(p) {
  if (!confirm('Dieses Gerät wird zum Grfhr-Gerät. Fortfahren?')) return;
  try { localStorage.setItem(GRPKG_KEY, JSON.stringify(p)); } catch (e) { alert('Gruppenpaket zu gross für den Speicher.'); return; }
  setModus('gr');
}
/* Ordner-Abgleich: Ordner einmal wählen, danach werden neue oder geänderte .json-Dateien darin automatisch eingelesen (Edge/Chrome am PC) */
const FSYNC = (() => {
  const ok = typeof window.showDirectoryPicker === 'function' && typeof indexedDB !== 'undefined';
  const S = { dir: null, state: 'none', last: null, n: 0, busy: false, wsig: null, wT: null, wlast: null };
  const dev = () => { let d = ''; try { d = localStorage.getItem('fsDev') || ''; if (!d) { d = Math.random().toString(36).slice(2, 6); localStorage.setItem('fsDev', d); } } catch (e) { d = 'x'; } return d; };
  const myName = () => 'Fuehrung_' + roleFileBase() + '_' + dev() + '.json';
  const db = () => new Promise((res, rej) => { const r = indexedDB.open('fs-sync', 1); r.onupgradeneeded = () => r.result.createObjectStore('h'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const idb = async (mode, fn) => { const d = await db(); return new Promise((res, rej) => { const tx = d.transaction('h', mode), q = fn(tx.objectStore('h')); tx.oncomplete = () => res(q && q.result); tx.onerror = () => rej(tx.error); }); };
  const seen = () => { try { return JSON.parse(localStorage.getItem('fsSyncSeen') || '{}'); } catch (e) { return {}; } };
  const upd = () => { try { if (typeof FK !== 'undefined' && FK.refresh) FK.refresh(); } catch (e) {} };
  async function perm(ask) { if (!S.dir) return false; const o = { mode: 'readwrite' }; let p = await S.dir.queryPermission(o); if (p !== 'granted' && ask) p = await S.dir.requestPermission(o); S.state = p === 'granted' ? 'ok' : 'need'; return p === 'granted'; }
  async function tick() { if (!S.dir || S.busy || document.hidden) return; S.busy = true;
    try { if (!(await perm(false))) return; const sn = seen(); let n = 0;
      for await (const [name, h] of S.dir.entries()) { if (h.kind !== 'file' || !/\.json$/i.test(name) || name === myName()) continue;
        const f = await h.getFile(); if (sn[name] === f.lastModified) continue; sn[name] = f.lastModified;
        try { const d = JSON.parse(await f.text()); if (d && d.meta && Array.isArray(d.zuege)) { const r = absorb(d, false); if (r === 'merged' || r === 'adopted') n++; } } catch (e) {} }
      try { localStorage.setItem('fsSyncSeen', JSON.stringify(sn)); } catch (e) {}
      S.last = new Date(); S.n += n; S.state = 'ok'; } catch (e) { S.state = 'err'; } finally { S.busy = false; upd(); } if (S.state === 'ok' && S.wsig !== sig(D)) queue(500); }
  /* eigene Datei schreiben (nur wenn sich die Daten geändert haben, verhindert Hin-und-her) */
  async function write(force) { if (!S.dir || S.state !== 'ok' || GR_MODE) return false; if (S.busy) { if (force) { await new Promise(r => setTimeout(r, 300)); return write(force); } return false; } const s = sig(D); if (s === S.wsig && !force) return true; S.busy = true;
    try { const h = await S.dir.getFileHandle(myName(), { create: true }), w = await h.createWritable(); await w.write(JSON.stringify(exportObj())); await w.close(); S.wsig = s; S.wlast = new Date(); } catch (e) { S.state = 'err'; } finally { S.busy = false; upd(); } return S.state === 'ok'; }
  function toast(txt, bad) { let e = document.getElementById('fs-toast'); if (!e) { e = document.createElement('div'); e.id = 'fs-toast'; document.body.appendChild(e); } e.textContent = txt; e.className = bad ? 'bad' : ''; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), 1800); }
  async function saveNow() { if (GR_MODE) return; if (!ok || !S.dir) { try { await exportData(); toast('✓ Exportiert'); } catch (e) { toast('Export fehlgeschlagen', true); } return; } if (S.state !== 'ok' && !(await perm(true))) { toast('Ordner nicht freigegeben', true); return; }
    clearTimeout(S.wT); const r = await write(true); toast(r ? '✓ Gespeichert in «' + S.dir.name + '»' : 'Speichern fehlgeschlagen', !r); }
  document.addEventListener('keydown', ev => { if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && (ev.key === 's' || ev.key === 'S')) { ev.preventDefault(); const a = document.activeElement; if (a && a.blur && /INPUT|TEXTAREA/.test(a.tagName)) a.dispatchEvent(new Event('change', { bubbles: true })); saveNow(); } }, true);
  function queue(ms) { if (!S.dir) return; clearTimeout(S.wT); S.wT = setTimeout(write, ms || 3000); }
  async function pick() { if (!ok) return; try { const d = await window.showDirectoryPicker({ id: 'fsync', mode: 'readwrite' }); S.dir = d; await idb('readwrite', s => s.put(d, 'dir')); try { localStorage.removeItem('fsSyncSeen'); } catch (e) {} S.state = 'ok'; await tick(); } catch (e) {} upd(); }
  async function drop() { S.dir = null; S.state = 'none'; S.last = null; try { await idb('readwrite', s => s.delete('dir')); localStorage.removeItem('fsSyncSeen'); } catch (e) {} upd(); }
  async function grant() { if (await perm(true)) await tick(); upd(); }
  if (ok && !BSP) { (async () => { try { S.dir = await idb('readonly', s => s.get('dir')) || null; } catch (e) {} if (S.dir) { await perm(false); upd(); tick(); } })();
    setInterval(tick, 10000); window.addEventListener('focus', () => tick());
    document.addEventListener('click', function once() { if (S.dir && S.state === 'need') { document.removeEventListener('click', once, true); grant(); } }, true); }
  return { ok, S, pick, drop, grant, tick, queue, write, myName, saveNow };
})();
window.FSYNC = FSYNC;
function importData(file) {
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      const asGr = ui.grImport; ui.grImport = false;
      if (d && (d.t === 'fs-gp' || (asGr && d.meta && Array.isArray(d.zuege))) && !GR_MODE) { grDevice(d); return; }
      if (d && d.t === 'fs-rm' && !GR_MODE) { qrReceive(d); return; }
      if (!d.meta || !Array.isArray(d.zuege)) throw new Error('Format');
      const res = absorb(d, true);
      if (res === 'merged') alert('Daten von «' + (d._fromName || file.name) + '» wurden mit deinen Daten zusammengeführt.');
      else if (res === 'adopted') alert('Grunddaten von «' + (d._fromName || file.name) + '» übernommen.');
    } catch (e) { alert('Die Datei konnte nicht gelesen werden. Ist es eine gesicherte Führungsdaten-Datei (.json)?'); }
  };
  r.readAsText(file);
}
/* ===================== Zusammenführen und Ordner-Abgleich ===================== */
const ARRS = ['befehle', 'termine', 'auftraege', 'lage', 'antraege', 'personen', 'zuege', 'linien', 'ausb', 'pend', 'lektionen', 'lbew', 'kader', 'hkader', 'glStore', 'apterm', 'aplage', 'aplin', 'uebung'];
const SHARED_META = ['verband', 'kdt', 'beilage', 'version', 'startH', 'endH', 'rasterCols', 'rasterRows', 'gelb', 'rot', 'systemTypen', 'betreuer', 'ausbThemen', 'lwWo', 'lwStart', 'kkWo', 'kkFn', 'sp', 'spV', 'kdtStv', 'karteOpac', 'extern', 'glAktiv', 'rasterOn', 'btrMail', 'btrTag'];
const clone = o => JSON.parse(JSON.stringify(o));
function mergeData(a, b) {
  const out = Object.assign({}, a);
  const tomb = Object.assign({}, a.tomb || {});
  Object.entries(b.tomb || {}).forEach(([k, v]) => { if (!tomb[k] || v > tomb[k]) tomb[k] = v; });
  out.tomb = tomb;
  const dead = r => tomb[r.id] && tomb[r.id] >= (r.upd || '');
  ARRS.forEach(k => {
    const m = new Map(), order = [];
    [...(a[k] || []), ...(b[k] || [])].forEach(r => { const o = m.get(r.id); if (!o) { m.set(r.id, r); order.push(r.id); } else if ((r.upd || '') > (o.upd || '')) m.set(r.id, r); });
    out[k] = order.map(id => m.get(id)).filter(r => !dead(r)).map(clone);
  });
  const sys = {};
  new Set([...Object.keys(a.systeme || {}), ...Object.keys(b.systeme || {})]).forEach(g => {
    const x = (a.systeme || {})[g], y = (b.systeme || {})[g];
    const w = !x ? y : !y ? x : ((y.upd || '') > (x.upd || '') ? y : x);
    if (!(tomb[g] && tomb[g] >= (w.upd || ''))) sys[g] = clone(w);
  });
  out.systeme = sys;
  out.meta = Object.assign({}, a.meta);
  if ((b.meta.upd || '') > (a.meta.upd || '')) { SHARED_META.forEach(k => { if (b.meta[k] !== undefined) out.meta[k] = clone(b.meta[k]); }); out.meta.upd = b.meta.upd; }
  if ((b.karteUpd || '') > (a.karteUpd || '')) { out.karte = b.karte; out.karteW = b.karteW; out.karteH = b.karteH; out.karteGeo = b.karteGeo || null; out.karteUpd = b.karteUpd; }
  if ((b.geoUpd || '') > (a.geoUpd || '')) { out.geo = b.geo ? clone(b.geo) : null; out.geoUpd = b.geoUpd; }
  return out;
}
function sig(d) { return JSON.stringify([ARRS.map(k => (d[k] || []).map(r => r.id + (r.upd || '')).join()), Object.entries(d.systeme || {}).map(([k, v]) => k + (v.upd || '')).join(), d.meta.upd || '', d.karteUpd || '', d.geoUpd || '', Object.keys(d.tomb || {}).length]); }
// Übernimmt fremde Daten: zusammenführen (gleicher Datensatz) oder Grunddaten übernehmen (neues Zfhr-Gerät)
function absorb(r, interactive) {
  if (r.meta.dsid === D.meta.dsid) {
    const before = sig(D); const tag = D.meta.tag;
    D = migrate(mergeData(D, r)); D.meta.tag = tag; D.meta.fresh = false; _elCache = null;
    save(); if (sig(D) !== before) safeRender(); return 'merged';
  }
  const fromKp = r._from === 'kp' || UOS;
  if (fromKp && (D.meta.fresh || (interactive && confirm('Diese Datei gehört zu einem anderen Datensatz (z.B. andere Kompanie oder neu begonnen).\n\nDeine lokalen Daten durch die Daten des Kp Kdt ersetzen?')))) {
    const tag = D.meta.tag, oldName = roleZug() ? roleZug().name : null;
    D = migrate(clone(r)); D.meta.tag = UOS ? (r.meta.tag || tag) : tag; D.meta.fresh = false; _elCache = null;
    if (!isKp() && !zugOf(ROLE)) { const z = D.zuege.find(x => x.name === oldName); if (z) { ROLE = z.id; try { localStorage.setItem(ROLE_KEY, ROLE); } catch (e) {} } }
    save(); safeRender(); return 'adopted';
  }
  if (interactive && !fromKp) alert('Diese Datei gehört zu einem anderen Datensatz. Ein Zfhr-Gerät übernimmt zuerst die Daten des Kp Kdt.');
  return 'mismatch';
}
let pendingRender = false;
function safeRender() {
  const a = document.activeElement;
  if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && a.closest('main')) { pendingRender = true; return; }
  render();
}
document.addEventListener('focusout', () => setTimeout(() => { const a = document.activeElement; if (pendingRender && !(a && /INPUT|TEXTAREA|SELECT/.test(a.tagName))) { pendingRender = false; render(); } }, 150));

const roleFileBase = () => isKp() ? 'Kp' : (UOS ? 'Klasse_' : 'Zug_') + ((roleZug() || {}).name || ROLE).replace(/[^A-Za-z0-9ÄÖÜäöü_-]/g, '_');
/* Ordner-Abgleich entfernt (29.11.): Austausch nur über Export/Import */

window.addEventListener('afterprint', () => { $('#page-style').textContent = '@page { size: A3 landscape; margin: 7mm; }'; });

/* ===================== Datenaustausch Grfhr (Datei) ===================== */
let qrDone = null;
function qrMsg(t, warn) { const m = $('#qr-msg'); if (m) { m.textContent = t; m.className = 'qr-msg' + (warn ? ' warn' : ''); } }
function qrClose() { const wasOpen = !$('#qr-modal').hidden; $('#qr-modal').classList.remove('rd-m'); if (wasOpen && history.state && history.state.qr) { try { history.back(); } catch (e) {} } if (shareRes) { const r = shareRes; shareRes = null; r('abgebrochen'); } qrDone = null; $('#qr-modal').hidden = true; $('#qr-body').innerHTML = ''; }
function roleDlg(first) {
  const ic = id => typeof window.fkSigIcon === 'function' ? window.fkSigIcon(id) : '';
  const ok = '<svg class="rd-ok" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const b = (v, id, l, sub, on) => `<button class="rd-b${on ? ' on' : ''}" data-setrole="${esc(v)}"><span class="rd-ic">${ic(id)}</span><span class="rd-t"><b>${esc(l)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span>${on ? ok : ''}</button>`;
  const zs = D.zuege.filter(z => !/servizio/i.test(z.name || ''));
  qrOpen('Rolle', `<div class="role-dlg">${b('kp', 'kp', 'Kp Kdt', D.meta.verband || '', isKp())}
    ${zs.map(z => b(z.id, z.id, 'Zfhr', z.name, ROLE === z.id)).join('')}
    ${b('__gr', '', 'Grfhr', 'Datei des Zfhr laden', false).replace('<span class="rd-ic"></span>', '<span class="rd-ic">' + sigIcon({ fn: 'unit', mods: ['inf'], size: 'gr' }, 'Blau', 40) + '</span>')}</div>`);
  $('#qr-modal').classList.add('rd-m');
}
function setRole(nv, keep) {
  if (nv === '__gr') { qrClose(); ui.grImport = true; $('#file-import').click(); return; }
  if (nv === 'kp' && BM) nv = 'bm';
  try { localStorage.setItem(ROLE_KEY, nv); } catch (e) {}
  if (!keep) qrClose(); if (nv === ROLE) return;
  ROLE = nv; ui.calFilter = isKp() ? 'all' : ROLE; ui.persGr = null; ui.editTermin = null;
  if (!isBMr() && currentTab === 'kader') currentTab = 'pend';
  render(); if (keep) roleDlg(false);
}
const mobDev = () => !!(window.matchMedia && matchMedia('(hover:none) and (pointer:coarse)').matches) || isMob();
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-setrole]'); if (b) { setRole(b.dataset.setrole); if (mobDev() && b.dataset.setrole !== '__gr') { const fi = $('#file-import'); if (fi) fi.click(); } } else if (ev.target.closest && ev.target.closest('#btn-role')) roleDlg(false); });
document.addEventListener('change', ev => { if (ev.target.id === 'role-kader' && isKp()) setRole('kp', true); });
function qrOpen(title, html) { $('#qr-title').textContent = title; $('#qr-body').innerHTML = html; $('#qr-modal').hidden = false; if (!(history.state && history.state.qr)) { try { history.pushState({ qr: 1 }, ''); } catch (e) {} } }
window.addEventListener('popstate', () => { const m = $('#qr-modal'); if (m && !m.hidden && !(history.state && history.state.qr)) qrClose(); });
let qrDownT = null; document.addEventListener('pointerdown', ev => { qrDownT = ev.target; }, true);
document.addEventListener('click', ev => { const m = $('#qr-modal'); if (m && ev.target === m && qrDownT === m) qrClose(); });
document.addEventListener('cancel', ev => { if (ev.target && ev.target.id === 'file-import') ui.grImport = false; }, true);
function qrFromFile(file) {
  if (!file) return;
  const r = new FileReader();
  r.onload = () => { let o; try { o = JSON.parse(r.result); } catch (e) { qrMsg('Die Datei ist kein Paket des Führungssystems.', true); return; } if (qrDone) qrDone(o); };
  r.readAsText(file);
}
function qrScanUI(title, hint, onObj) {
  qrOpen(title, `<div id="qr-msg" class="qr-msg"></div><div class="qr-row"><button id="qr-loadfile" class="primary">📄 Datei laden</button></div><input type="file" id="qr-file-in" accept=".json,application/json,text/plain,*/*" hidden>`);
  qrDone = onObj;
}
/* Datei versenden: Handy/Tablet über das Teilen-Menü (dort «Mail» wählen, Datei ist angehängt);
   PC: nur Download, kein Mail. */
var shareRes = null;
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-sharevia]'); if (!b || !shareRes) return; const r = shareRes; shareRes = null; qrClose(); r(b.dataset.sharevia); });
async function shareFile(obj, name) {
  const txt = JSON.stringify(obj);
  const mobile = (window.matchMedia && matchMedia('(pointer:coarse)').matches) || /iPhone|iPad|Android/i.test(navigator.userAgent);
  try {
    const f = new File([txt], name, { type: 'application/json' });
    if (mobile && navigator.canShare && navigator.canShare({ files: [f] })) {
      await navigator.share({ files: [f] }); return 'geteilt';
    }
  } catch (e) { if (e && e.name === 'AbortError') return 'abgebrochen'; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  return 'gespeichert';
}
const fnSafe = s => String(s || '').replace(/[^A-Za-z0-9ÄÖÜäöü_-]+/g, '_');
const omit = (o, keys) => { const r = {}; Object.keys(o).forEach(k => { if (!keys.includes(k) && o[k] !== '' && o[k] != null) r[k] = o[k]; }); return r; };

/* ---- Paket Zfhr → Grfhr ---- */
function buildGrPkg(gid, withMap) {
  const { z, g } = grOf(gid);
  const tSet = new Set(['kp', z.id, g.id]), scope = new Set(['kp', z.id, ...z.gruppen.map(x => x.id)]);
  const from = D.meta.tag, to = addDays(from, 6);
  const pers = D.personen.filter(p => p.gruppeId === g.id);
  const ausb = {};
  pers.forEach(p => { const s = STOFF().map(o => { const v = ausbGet(p.id, String(o.nr)); return v === 'ok' ? '1' : v === 'np' ? '2' : '0'; }).join('').replace(/0+$/, ''); if (s) ausb[p.id] = s; });
  const o = { t: 'fs-gp', v: 1, dsid: D.meta.dsid, zid: z.id, gid: g.id, ts: nowISO(), von: roleName(),
    meta: { verband: D.meta.verband, tag: D.meta.tag, rasterCols: D.meta.rasterCols, rasterRows: D.meta.rasterRows, karteOpac: D.meta.karteOpac, systemTypen: D.meta.systemTypen, gelb: D.meta.gelb, rot: D.meta.rot, kw: D.karteW, kh: D.karteH },
    zug: { id: z.id, name: z.name, fuehrer: z.fuehrer || '', stv: z.stv || '', ausschnitt: z.ausschnitt || null, kmode: kmode(z), rahmen: z.rahmen ? omit(z.rahmen, withMap ? [] : ['karte']) : null, gruppen: z.gruppen.map(x => ({ id: x.id, name: x.name, fuehrer: x.fuehrer || '' })) },
    termine: D.termine.filter(t => tSet.has(t.element) && t.datum >= from && t.datum <= to).map(t => omit(t, ['upd', 'by', 'akPendOff'])),
    lage: lageFor('gr', { z, g }).map(l => omit(l, ['upd', 'by'])),
    linien: (D.linien || []).filter(l => scope.has(l.quelle || 'kp')).map(l => omit(l, ['upd', 'by'])),
    personen: pers.map(clone), sys: D.systeme[g.id] ? clone(D.systeme[g.id]) : null, ausb, geo: D.geo ? clone(D.geo) : null };
  if (withMap && D.karte && (!D.geo || sameGeo(D.karteGeo, D.geo))) o.karte = { bild: D.karte, w: D.karteW, h: D.karteH, geo: D.karteGeo || null };
  return o;
}
/* ---- Rückmeldung Grfhr → Zfhr ---- */
function applyRm(p) {
  if (!p || p.t !== 'fs-rm') return 'Das ist keine Rückmeldung eines Grfhr.';
  if (p.dsid !== D.meta.dsid) return 'Die Rückmeldung gehört zu einem anderen Datensatz (andere Kompanie oder neu begonnen).';
  const r = grOf(p.gid); if (!r) return 'Die Gruppe dieser Rückmeldung gibt es hier nicht (mehr).';
  if (!isKp() && !inZug(p.gid)) return `Die Rückmeldung betrifft ${r.z.name} ${r.g.name}, nicht deinen Zug.`;
  const pids = new Set(D.personen.filter(x => x.gruppeId === p.gid).map(x => x.id));
  const personen = (p.personen || []).filter(x => x.gruppeId === p.gid && pids.has(x.id)).map(x => omit(x, ['grd']));
  const ausb = (p.ausb || []).filter(a => pids.has(a[0])).map(([pid, th, st, upd]) => ({ id: ausbId(pid, String(th)), pid, thema: String(th), st: st || '', upd, by: 'grfhr' }));
  const sys = p.sys ? { [p.gid]: omit(p.sys, ['grd']) } : {};
  const before = new Map([...D.personen, ...D.ausb].map(x => [x.id, x.upd || ''])), sysBefore = (D.systeme[p.gid] || {}).upd || '';
  D = migrate(mergeData(D, { meta: {}, tomb: {}, personen, ausb, systeme: sys })); _elCache = null;
  const nA = ausb.filter(a => (before.get(a.id) || '') < a.upd).length, nP = personen.filter(x => (before.get(x.id) || '') < (x.upd || '')).length;
  const nS = ((D.systeme[p.gid] || {}).upd || '') > sysBefore ? 1 : 0;
  const mr = mdgToRecords(p, r), nM = mr.pend.length;
  mr.blauOld.forEach(id => { const l = D.lage.find(x => x.id === id); if (l) { l.aktiv = false; stamp(l); } });
  D.pend.push(...mr.pend); D.lage.push(...mr.lage); D.antraege.push(...mr.antraege);
  touch(); render();
  return `ok|Rückmeldung ${r.z.name} ${r.g.name} übernommen: ${nA} Einträge Ausbildungskontrolle, Status von ${nP} Personen${nS ? ' und Systeme' : ''} aktualisiert.${nM ? ` ${nM} Meldung${nM > 1 ? 'en' : ''} als Pendenz erfasst (${mr.lage.length} Lageeinträge, ${mr.antraege.length} Anträge).` : ''}${!nA && !nP && !nS && !nM ? ' (Keine neueren Angaben als hier vorhanden.)' : ''}`;
}
function qrReceive(o) {
  let msg;
  if (o && o.t === 'fs-gp' && !GR_MODE) { grDevice(o); return; }
  if (o && o.t === 'fs-gp') msg = applyGrPkg(o);
  else if (o && o.t === 'fs-rm') msg = GR_MODE ? 'Das ist eine Rückmeldung an den Zfhr. Hier nur Gruppenpakete des Zfhr einlesen.' : applyRm(o);
  else if (o && GR_MODE && Array.isArray(o.zuege) && o.meta && Array.isArray(o.personen)) msg = grPickGroup(o);
  else if (o && o.type === 'lagebild' && GR_MODE) msg = 'Das ist ein Lagebild. Öffne die Export-Datei deines Zfhr.';
  else msg = 'Unbekanntes Format.';
  if (msg === null) return;
  const ok = String(msg).startsWith('ok|');
  qrOpen(ok ? 'Übernommen' : 'Nicht übernommen', `<p class="qr-res ${ok ? 'ok' : 'warn'}">${esc(ok ? msg.slice(3) : msg)}</p><div class="qr-row"><button id="qr-close2" class="primary">OK</button></div>`);
}

/* ===================== Grfhr-Version ===================== */
const grDirty = () => ({ p: D.personen.filter(x => x.grd).length, a: D.ausb.filter(x => x.grd).length, s: D.gr && (D.systeme[D.gr.gid] || {}).grd ? 1 : 0, m: (D.mdg || []).filter(x => !x.sent).length });
const grDirtyN = () => { const d = grDirty(); return d.p + d.a + d.s + d.m; };
const eqP = (a, b) => ['status', 'mat', 'mun', 'bem'].every(k => (a[k] || '') === (b[k] || ''));
function applyGrPkg(p) {
  const same = D.gr && D.gr.dsid === p.dsid && D.gr.gid === p.gid;
  if (D.gr && !same && grDirtyN() && !confirm('Dieses Paket betrifft eine andere Gruppe. Deine noch nicht gesendeten Änderungen gehen verloren. Trotzdem laden?')) return null;
  const old = D, nd = blankData();
  const m = Object.assign({}, p.meta); const kw = m.kw, kh = m.kh; delete m.kw; delete m.kh;
  Object.assign(nd.meta, m, { dsid: p.dsid, fresh: false, stand: nowISO() });
  nd.zuege = [clone(p.zug)]; nd.termine = p.termine || []; nd.lage = p.lage || []; nd.linien = p.linien || []; nd.geo = p.geo || null;
  if (p.karte && p.karte.bild) { nd.karte = p.karte.bild; nd.karteW = p.karte.w; nd.karteH = p.karte.h; nd.karteGeo = p.karte.geo || null; }
  else if (old.karte && (p.geo ? sameGeo(old.karteGeo, p.geo) : (old.karteW === kw && old.karteH === kh))) { nd.karte = old.karte; nd.karteW = old.karteW; nd.karteH = old.karteH; nd.karteGeo = old.karteGeo; }
  else { nd.karteW = kw || 1000; nd.karteH = kh || 1000; }
  { const r = nd.zuege[0].rahmen, oz = (old.zuege || [])[0], orr = oz && oz.rahmen; if (r && !r.karte && orr && orr.karte && r.geo && sameGeo(orr.karteGeo, r.geo)) Object.assign(r, { karte: orr.karte, karteW: orr.karteW, karteH: orr.karteH, karteGeo: orr.karteGeo }); }
  let kept = 0;
  nd.personen = (p.personen || []).map(pp => { const lo = same && old.personen.find(x => x.id === pp.id); if (lo && lo.grd && !eqP(lo, pp)) { kept++; return lo; } return omit(pp, ['grd']); });
  const ls = same && old.systeme[p.gid];
  const sysEq = (a, b) => [...nd.meta.systemTypen, 'bem'].every(k => (a[k] || '') === (b[k] || ''));
  nd.systeme = {}; if (p.sys) nd.systeme[p.gid] = ls && ls.grd && !sysEq(ls, p.sys) ? (kept++, ls) : omit(p.sys, ['grd']);
  else if (ls) nd.systeme[p.gid] = ls;
  nd.ausb = [];
  nd.personen.forEach(pp => {
    const s = (p.ausb || {})[pp.id] || '';
    STOFF().forEach((o, i) => {
      const th = String(o.nr), st = s[i] === '1' ? 'ok' : s[i] === '2' ? 'np' : '', id = ausbId(pp.id, th);
      const lo = same && old.ausb.find(x => x.id === id);
      if (lo && lo.grd && (lo.st || '') !== st) { kept++; nd.ausb.push(lo); }
      else if (st) nd.ausb.push({ id, pid: pp.id, thema: th, st, upd: p.ts, by: 'zfhr' });
    });
  });
  const g = p.zug.gruppen.find(x => x.id === p.gid) || {};
  nd.gr = { dsid: p.dsid, zid: p.zid, gid: p.gid, zName: p.zug.name, gName: g.name || '', recv: p.ts, von: p.von || '', tag: p.meta.tag, karte: !!nd.karte };
  nd.mdg = same ? (old.mdg || []) : []; nd.mdgDraft = same ? (old.mdgDraft || null) : null;
  D = nd; ROLE = p.zid; _elCache = null; ui.grDay = null; ui.grSeq = null;
  save(); render();
  return `ok|Gruppenpaket ${p.zug.name} ${g.name || ''} übernommen: ${nd.termine.length} Termine, ${nd.lage.length} Lageeinträge, ${nd.personen.length} Personen.${p.karte ? ' Kartenbild gespeichert.' : ''}${kept ? ` ${kept} eigene, noch nicht gesendete Änderungen bleiben erhalten.` : ''}`;
}
function buildRm() {
  const gid = D.gr.gid, sys = D.systeme[gid];
  return { t: 'fs-rm', v: 1, dsid: D.gr.dsid, zid: D.gr.zid, gid, ts: nowISO(),
    personen: D.personen.filter(x => x.gruppeId === gid).map(x => omit(x, ['grd'])), sys: sys ? omit(sys, ['grd']) : null,
    ausb: D.ausb.filter(x => x.grd).map(x => [x.pid, x.thema, x.st || '', x.upd]),
    mdg: (D.mdg || []).filter(m => Date.now() - Date.parse(m.upd || 0) < 864e5).map(m => omit(m, ['sent'])) };
}
// Beispieldaten Grfhr-Version: Gruppenpaket Bivio Uno aus den Beispieldaten des Hauptsystems (mit Karte)
function grDemo() {
  D = demoData();
  const z = D.zuege.find(x => x.name === 'Bivio'), g = z.gruppen[0];
  g.fuehrer = 'Wm Muster';
  const T = (t, k) => { const x = D.termine.find(y => y.taetigkeit === t); if (x) x.kompetenzen = k; };
  T('Schiessausbildung SMW', '45, 49-50'); T('Feuerunterstützung Lettenmatt', '51, 53');
  const ms = D.personen.filter(p => p.gruppeId === g.id);
  const names = [['Wm', 'Muster Hans'], ['Gfr', 'Keller Marco'], ['Sdt', 'Meier Luca'], ['Sdt', 'Brunner Jan'], ['Sdt', 'Frei Nico'], ['Sdt', 'Gerber Simon'], ['Sdt', 'Huber Lars'], ['Sdt', 'Steiner Tim'], ['Sdt', 'Baumann Noah'], ['Sdt', 'Fischer Elias']];
  ms.forEach((p, i) => { if (names[i]) { p.grad = names[i][0]; p.name = names[i][1]; } });
  if (ms[3]) { ms[3].status = 'verletzt (selbständig)'; ms[3].bem = 'Knöchel, Sanität 07:45'; }
  if (ms[6]) ms[6].mun = 'Mangel';
  const ada = ms.filter(p => !noAusb(p));
  ada.forEach((p, i) => { ['1', '2', '3', '4', '5', '10', '11', '20', '21', '45'].forEach(th => D.ausb.push({ id: ausbId(p.id, th), pid: p.id, thema: th, st: (th === '45' && i > 4) ? '' : 'ok' })); });
  if (ada[2]) D.ausb.push({ id: ausbId(ada[2].id, '49'), pid: ada[2].id, thema: '49', st: 'np' });
  const pkg = buildGrPkg(g.id, true); pkg.von = 'Zfhr Bivio (Beispiel)';
  D = blankData(); applyGrPkg(pkg); D.gr.demo = true; save();
}
const grGid = () => D.gr && D.gr.gid;
const grMembers = () => D.personen.filter(p => p.gruppeId === grGid());
const fmtTs = s => { if (!s) return ''; const d = new Date(s); return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '. ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
function grRender() {
  _elCache = null; document.body.classList.add('grmode'); document.title = 'Führungssystem Grfhr';
  const r = D.gr && grOf(D.gr.gid), n = D.gr ? grDirtyN() : 0;
  if (!['zeit', 'status', 'lage', 'ausb', 'mdg'].includes(ui.grTab)) ui.grTab = 'zeit';
  $('#gr-head').innerHTML = `<span class="hdr-logo" title="Schweizer Armee"><img class="logo-img" alt="" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAD8AAABICAYAAABBeC2mAAAJ7klEQVR42uVcb4xcVRX//e6b2V3YdmahhW23b3aJjaAxEoLKBz+JxIQQsUQCwRi+mGpjUOMHYzSSaEKCJuoHjUShhhDFP0SCGkC/AFGDJrUJILYhLaXszNvZ3bLU7p+W7s7Ouz8/7HnL6zAzO7Mzu3SHm9zsZua9d8/v3HPP+Z17zxuicSMAZ3+99Xe0sbGxoeXl5WGSu63vIjksaSeAIUk5ktsADADoB5CVFJB0yTMkeZIxgGUASwAWJZ0lOQ9gluSbkk5JmpY0JWkqm82eKhaLsw1kd9ZlcqsRwNqbmLpptQ0PDw/29/ePee+vds5dI2kvgFEAVwIYAnCJAXMAQFIppXlJAiD7vJ4wlMSVW8kUAGefg6Q3BZ0HMAvgDQAlkq957485544vLS0VT506da4VXGw07SMjIztIXhsEwce899eTvBrALgCD9rBEkGUA1ZSGVfNsNlF2vaY6/6efmSgmAyBrPZHnHIBpScedcy/EcXxY0suTk5Onm808wzAc8N4XgiC4EcAnAFxrYLOSqiSXDGhswrCmb3ZTTSeAwOTtJ5kxeacB/AfA3733z5GcmJiYWASgTKI159ztJB9YWYLyAM6TXADgU2aYDHAxtEZKr5BcNIU4SUMAbiZ5i3OOJO8B8CiAIEgumpubO5LL5baRvN45dyZlXi4FfCu0tNwk6Z1z5wD0S/p5FEU/TZz4O9ZloVB4GsANAM7aA7Z68wC2ATgURdGn08vGpdaPM5P/bqOwtpUVIOl7aZyomdkYgJuYmDgM4HkA23tACd5wPG+4nOEE6pi1s3j7lIWQXgCflfRkyhestkydi0XykDGsbnn2RsSmXU/ebstIWnDOHapH3DL1CMbi4mJxYGDglMX5SoeCKKG1bdyT0NxOx+0jOX3+/PlSHQJVH/zMzMzZMAzfIBl2KIQkZUm+DmBKkjN62+hiGoXdLWmM5HInY9vMvzEzM3O2FfBIkZ45733QTNgWWkzyMgCPRFH0YKs3FQqFAyR/CODNBjK2qvgAwFwaVy3QRncudWndQVLWnpWtQ4vTPWsON9slX0Nje/UdQpMbgzadVDs8vJXrujVuQ4yuQXiApB2WY28VWltv1mNJO9K4moEnAIRheDnJUFJlK4M3+cMwDC+vl1LXJTnOuesk7SZZ2eIzXwGw2zl3XT2S4xp4ydu6SHDebQ0EkvbV8yOuNsRdddVVYwA+A2C+B7I6Zzj2GS6fxlQLXnEc32t7ctUtbPJpH1YFMBTH8XdSWd0F4LMAqmEYfh7AHQDOXEQ7Np22wPDcafiqCdV29uVyGIY3k/xxj5h7XfMn+aMwDG+23CFwAOLR0dG7ST6Ct3dh2YQ0+Fa78XS/DtKimvtb7Wpi/t7o9iOjo6N3A4gzhULhYe/9bSTPJRsaa2RnLXNtSVUA20n2temh+wBsl7TYJrevNknEnH0v7/1PCoXCjRkAN5E8W+sM6oS/DMlxSzbYymwawxoiWa6XVTVQMEiWJT1PctaSk1YcmwDslFQgWW2iAG94b2IYhv8g+f418vYqgJ0k7ymVSr++WBf26Ojo3ZIeWCMbFIA+AMcdydN2oVow46DF7KwbBxrtPD/JBoMW/UkGwOkMgHKb3r3bmVfTJbBB22QOwGRGUtF4sPDeaLKDz3En6TULKXyPgCdJL+mky2QyJwG81YPEppnJvyXppAMwDuC0OY1eN30ZztPZbHbcFYvFWUklc//vBfB9korFYnE2MfWjBt73OHhvOI8iIQLOuResbIRruMnaY+uNCkXt8oPV8pWVUoLmTNA59+IqeEkvYmV/O1jjxoppr7IJ5tmOsiqpv1wjvZ0zvMgAYBRF44VC4QSADzXw/ARQdc6FY2NjH/DeB865uIWYojiOM3EcT1tdzFo5AQFoZGRkRxAEu4IgqCbFSE1t2eSRFFoyxQYmfymAo1EUjQNgxrRRlfQvkh9B/aKEAMCCpK9I+qoN2GqWtdM59y0AP0vGWmNmqs65zwH4QRzHLZ/YmDwCsNDAgj2AAUn/tOw1s3pQL+kZS/LdWnn2Ovq68vkuj+MALEt6Nhlj9fzKe3/IYn5/D4Y8Aegn+brhBACfzHwwNTX1FoBnbV3EPQY+BnCppOcMZ4BUTU6ybp4wj9mLe3gVw3fBh4lmWC6XD5N8CStVlr1CeDyAQZIvlcvlwxYJYtTMcAAg9t7/ztZ9L4HvN1xxOhLUVmMhCIInABQlDfSA45PhGDdcQINqLAEIisXiLMlHSW7vAccXk9xO8jdWnn5BzYGrYyKsVCoPAyhL2sphTyZ/2fAQa5SlCICbnp6ekXSQZG4Lz35MMifp4PT09AxSlZeNwCez7wYGBg4CeBUrLxF06vxqs8G1Orvg5C4B8Org4OBDqFOM1Ai8APDEiRPzJO/vQtijlZT5VFbYqFewcqiw3KECkvB2/7FjxxYaJVSZJowoKJVKj4dheCeAT5E8g/bLwggglnRloVDYG8dxEARBw2WUfC/pyg7qgaoALpP01yiKHk9CeCPhmrEiXygU9gJ4LmU6nRQFtqO09Y7hbL1/slQqnWxk8lhj80IAgvn5+dP5fP4MgM+isxp8h4094UksdgeAb0ZR9DfD55vlz2hBAS/m8/n3AbjBXj256AoXzE9cAeCxKIrua2buzRxeXe+fzWa/AeCIpIsx/MUm1xGT07XipNmGyfqxsbEPeu//QrJP0jIujuzPk8xKqjjnbikWi6+0Cr5V4b1R31dI7pfU1+oAm5C0OEl9JPcb8KBVudpZuwKQmZubey2fzxcB3I63d03frffqCCAH4MtRFD1lobjlJRmsQ9OZ+fn5/+bz+WkAt2GlDESbrIAk5OYBfD2Kot8a8Go7DwnWOXDGIsCkpH1WBrJZJ70eQCBpm3Pua1EU/Wo9wNcL/gIF5HK54yRvNQE2egusipW3sR2AA1EUPbZe4OhQ0CqAzMTExB+xUrg4ByBv8Xaj4njexrnDxl038E5mvtYCxoeGhp4m+VFJ12DlbeZuOcIk6bmC5GGSd0VR9HKnwLsBfnUNzs3N/W9oaOgP3vshkh9PZWmdWlc/gJykXzrn9pdKpTdbYW8bmUA0JEIAsGfPntudc/cBGMFK3SvbVEJy+nI5gLL3/t5yufxE7Tidtm5y9NV32BcWFo7mcrk/kRwGcL0JvNRC4iKb0UttH+FxSV8ol8v/TsnatW21jQpNq2ZZKBRuBfBtAB+WNG8/QhDUjC3j5/22cXoEwPejKHqy9nlddaIbmWglm4bDw8ODfX19BwB8CcAeU0LiD7zR0xxWagIfqlarv7BjpWTfTRsl4Ea31VkbHR3dDeCLku4iuct7f945d4n9CsrvnXMHS6XS1EbO9maDT29gxgAwMjJScM4dILlP0p+99w9OTk5GKdAem7Bl/n9mKdjk7wEngwAAAABJRU5ErkJggg=="></span><div class="grh-t"><b>${r ? 'Grfhr ' + esc(grLbl(r.z, r.g)) : 'Grfhr'}</b><small>${D.gr ? (D.gr.demo ? 'Beispieldaten' : 'Paket vom ' + esc(fmtTs(D.gr.recv))) : 'noch keine Daten'}</small></div>
    ${BM ? '<button id="gr-role" class="ico" title="Rolle wechseln (Kp Kdt / Zfhr)"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/></svg></button>' : ''}<button id="gr-recv" class="ico" title="Datei des Zfhr öffnen"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M4 14v6h16v-6"/></svg></button>${D.gr ? `<button id="gr-send" class="primary" title="Rückmeldung an den Zfhr"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5M4 14v6h16v-6"/></svg> Senden${n ? ` <span class="tab-badge">${n}</span>` : ''}</button>` : ''}`;
  $('#gr-tabs').innerHTML = [['zeit', 'Zeitplan', '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'], ['lage', 'Lage', '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/></svg>'], ['status', 'Status', '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/></svg>'], ['mdg', 'Meldung', '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>'], ['ausb', 'Ausbildung', '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>']].map(([k, l, i]) => `<button data-gtab="${k}" class="${k === ui.grTab ? 'on' : ''}"><span>${i}</span>${l}</button>`).join('');
  const v = $('#view');
  if (!r) { v.innerHTML = `<div class="gcard"><h2 style="margin:0 0 6px">Noch keine Daten</h2>
      <div class="qr-row"><button id="gr-recv2" class="primary">⇩ Datei des Zfhr öffnen</button></div></div>`; return; }
  v.innerHTML = { zeit: grZeit, status: grStatusV, lage: grLage, ausb: grAusb, mdg: grMdg }[ui.grTab]();
}
function grZeit() {
  const days = Array.from({ length: 7 }, (_, i) => addDays(D.gr.tag, i)), today = isoDay(new Date());
  if (!ui.grDay || !days.includes(ui.grDay)) ui.grDay = days.includes(today) ? today : days[0];
  const gid = grGid(), z = D.zuege[0], lab = id => id === 'kp' ? 'Kp' : id === z.id ? 'Zug ' + z.name : id === gid ? 'Gruppe' : el(id).short;
  const cnt = d => D.termine.filter(t => t.datum === d).length;
  const list = D.termine.filter(t => t.datum === ui.grDay).sort((a, b) => (toMin(a.von) ?? 0) - (toMin(b.von) ?? 0));
  const dd = d => { const x = parseDay(d); return `<b>${WD[x.getDay()].slice(0, 2)}</b>${pad(x.getDate())}.${pad(x.getMonth() + 1)}.`; };
  return `<div class="gz-days">${days.map(d => `<button data-gday="${d}" class="${d === ui.grDay ? 'on' : ''}${d === today ? ' today' : ''}">${dd(d)}<small>${cnt(d) || '–'}</small></button>`).join('')}</div>
    <h3 class="gh">${esc(fmtDay(ui.grDay))}</h3>` + (list.length ? list.map(t => `<div class="gz-it ${KAT_CLASS[t.kategorie] || ''}"><div class="gz-t">${esc(t.von || '')}<br><small>${esc(t.bis || '')}</small></div>
      <div class="gz-b"><b>${esc(t.taetigkeit || '(ohne Titel)')}</b><div class="gz-m">${esc(lab(t.element))}${t.ort ? ' · 📍 ' + esc(t.ort) : ''} · ${esc(t.kategorie || '')}</div>
      ${kompText(t) ? `<div class="gz-k">Inhalt: ${esc(kompText(t))}</div>` : ''}${t.abhaengig ? `<div class="gz-m">⚑ ${esc(t.abhaengig)}</div>` : ''}${t.bem ? `<div class="gz-m">${esc(t.bem)}</div>` : ''}</div></div>`).join('') : '<p class="empty">Keine Termine an diesem Tag.</p>');
}
function grStatusV() {
  const gid = grGid(), s = grStatus(gid), sys = D.systeme[gid] || {};
  const head = `<div class="gcard gs-sum">${ampDot(s.amp)}<div><b>${s.ef} / ${s.best} einsatzfähig</b><small>${s.abw} abwesend · ${s.verl} verletzt · Mat-Mangel ${s.mat} · Mun-Mangel ${s.mun}</small></div></div>`;
  const pers = s.ps.map(p => `<div class="gcard gs-p${p.grd ? ' dirty' : ''}"><div class="gs-n"><b>${esc(p.funktion || '')}</b> ${esc([p.grad, p.name].filter(Boolean).join(' '))}</div>
    <select data-grp="${esc(p.id)}" data-f="status" class="gs-st st-${P_STATUS.indexOf(p.status)}">${P_STATUS.map(x => `<option${x === p.status ? ' selected' : ''}>${x}</option>`).join('')}</select>
    <div class="gs-mm"><button data-grpt="${esc(p.id)}" data-f="mat" class="${p.mat === 'Mangel' ? 'bad' : 'good'}">Mat ${p.mat === 'Mangel' ? '✗ Mangel' : '✓'}</button><button data-grpt="${esc(p.id)}" data-f="mun" class="${p.mun === 'Mangel' ? 'bad' : 'good'}">Mun ${p.mun === 'Mangel' ? '✗ Mangel' : '✓'}</button></div>
    <input data-grp="${esc(p.id)}" data-f="bem" value="${esc(p.bem || '')}" placeholder="Bemerkung"></div>`).join('');
  const sy = `<h3 class="gh">Systeme</h3><div class="gcard gs-sys${sys.grd ? ' dirty' : ''}">${D.meta.systemTypen.map(t => `<label><span>${esc(t)}</span><select data-grs="${esc(t)}" class="ss-${S_STATUS.indexOf(sys[t] || 'ok')}">${S_STATUS.map(x => `<option${x === (sys[t] || 'ok') ? ' selected' : ''}>${x}</option>`).join('')}</select></label>`).join('')}
    <input data-grs="bem" value="${esc(sys.bem || '')}" placeholder="Bemerkung Systeme"></div>`;
  return head + '<h3 class="gh">Personal</h3>' + pers + sy;
}
(function () {
  const pts = new Map(); let pz = null;
  const info = () => { const [a, b] = [...pts.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  const apply = (box, f, cx, cy) => { const z0 = ui.grMapZ || 1, z1 = Math.max(1, Math.min(4, Math.round(z0 * f * 4) / 4)); if (z1 === z0) return;
    const r = box.getBoundingClientRect(), mx = cx - r.left, my = cy - r.top, sl = box.scrollLeft, stp = box.scrollTop, k = z1 / z0;
    ui.grMapZ = z1; render(); const nb = document.querySelector('.gl-map'); if (nb) { nb.scrollLeft = (sl + mx) * k - mx; nb.scrollTop = (stp + my) * k - my; } };
  document.addEventListener('pointerdown', ev => { const box = ev.target.closest && ev.target.closest('.gl-map'); if (!box || ev.pointerType !== 'touch') return; pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (pts.size === 2) { const p = info(); pz = { box, d0: Math.max(p.d, 10), x: p.x, y: p.y, f: 1 }; const inner = box.firstElementChild, r = inner.getBoundingClientRect(); inner.style.transformOrigin = (p.x - r.left) + 'px ' + (p.y - r.top) + 'px'; } });
  document.addEventListener('pointermove', ev => { if (!pts.has(ev.pointerId)) return; pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (pz && pts.size === 2) { pz.f = info().d / pz.d0; pz.box.firstElementChild.style.transform = `scale(${pz.f})`; } });
  const end = ev => { if (!pts.has(ev.pointerId)) return; pts.delete(ev.pointerId); if (!pz) return; const z0 = pz; pz = null; const inner = z0.box.firstElementChild; if (inner) { inner.style.transform = ''; inner.style.transformOrigin = ''; } apply(z0.box, z0.f, z0.x, z0.y); };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  document.addEventListener('wheel', ev => { const box = ev.target.closest && ev.target.closest('.gl-map'); if (!box || !ev.ctrlKey) return; ev.preventDefault(); apply(box, ev.deltaY < 0 ? 1.25 : .8, ev.clientX, ev.clientY); }, { passive: false });
})();
function grLage() { return inFrame(D.zuege[0], grLage0); }
function grLage0() {
  const z = D.zuege[0], g = z.gruppen.find(x => x.id === grGid()) || { id: grGid() };
  const items = lageFor('gr', { z, g }), zf = ui.grMapZ || 1;
  const card = l => `<div class="gcard gl-it"><div class="gl-s">${sigIcon(l.sig, l.partei, 38, '', l.nr)}</div><div><b><span class="gl-c" style="background:${P_COL[l.partei] || '#555'}">${esc(lageCode(l))}</span> ${esc(l.bezeichnung || sigName(l.sig))}</b>
    <div class="gz-m">${[feldLbl(l) && 'Feld ' + feldLbl(l), l.anzahl && 'Anz ' + l.anzahl, l.mittel, l.zeit && fmtDT(l.zeit)].filter(Boolean).map(esc).join(' · ')}</div>${l.taetigkeit ? `<div>${esc(l.taetigkeit)}</div>` : ''}</div></div>`;
  const part = p => { const rows = items.filter(l => l.partei === p).sort((a, b) => (a.nr || 0) - (b.nr || 0)); return `<h3 class="gh" style="color:${P_COL[p]}">${P_LABEL[p]} (${rows.length})</h3>` + (rows.map(card).join('') || '<p class="empty">keine Einträge</p>'); };
  return `<div class="gl-tools"><span class="hint" style="margin:0">${D.karte ? 'Karte gespeichert' : D.geo ? 'swisstopo-Karte nur mit Internet' : 'ohne Kartenbild'}</span><span class="grow"></span><span class="hint" style="margin:0">${zf > 1 ? Math.round(zf * 100) + '% · ' : ''}Zoom mit zwei Fingern</span></div>
    <div class="gl-map"><div style="width:${zf * 100}%">${mapSVG(items, { style: 'width:100%;height:auto;display:block', sigScale: zf > 1 ? 1 : 1.3, view: zugView(z) })}</div></div>${part('Rot')}${part('Blau')}`;
}
function grAusb() {
  const ms = grMembers().filter(p => !noAusb(p)), gid = grGid(), z = D.zuege[0], sc = new Set(['kp', z.id, gid]);
  const seqs = D.termine.filter(t => t.kategorie === 'Ausbildung' && t.kompetenzen && parseKomp(t.kompetenzen).length && sc.has(t.element)).sort((a, b) => (a.datum + a.von).localeCompare(b.datum + b.von));
  const now = isoDay(new Date()) + pad(new Date().getHours()) + ':' + pad(new Date().getMinutes());
  if (!ui.grSeq || (ui.grSeq !== 'frei' && !seqs.some(t => t.id === ui.grSeq))) { const past = seqs.filter(t => t.datum + t.von <= now); ui.grSeq = (past.slice(-1)[0] || seqs[0] || {}).id || 'frei'; }
  const kats = [...new Set(STOFF().map(o => o.kat))]; if (!kats.includes(ui.grKat)) ui.grKat = kats[0];
  const t = seqs.find(x => x.id === ui.grSeq);
  const comps = t ? parseKomp(t.kompetenzen).map(n => STOFF().find(o => String(o.nr) === n)).filter(Boolean) : STOFF().filter(o => o.kat === ui.grKat);
  const selS = `<select id="gr-seq"><optgroup label="Ausbildungssequenz (Termin)">${seqs.map(x => `<option value="${esc(x.id)}"${x.id === ui.grSeq ? ' selected' : ''}>${esc(fmtDayShort(x.datum) + ' ' + (x.von || '') + ' ' + (x.taetigkeit || ''))}</option>`).join('')}</optgroup><option value="frei"${ui.grSeq === 'frei' ? ' selected' : ''}>Freie Auswahl nach Bereich …</option></select>`;
  const selK = ui.grSeq === 'frei' ? `<select id="gr-kat">${kats.map(k => `<option${k === ui.grKat ? ' selected' : ''}>${esc(k)}</option>`).join('')}</select>` : '';
  const seg = (p, th) => { const v = ausbGet(p.id, th), r = D.ausb.find(x => x.id === ausbId(p.id, th));
    return `<div class="seg3${r && r.grd ? ' dirty' : ''}">${[['', '–'], ['ok', '✓'], ['np', 'nicht pflichtig']].map(([s, l]) => `<button data-gset="${esc(p.id)}|${th}|${s}" class="s-${s || 'no'}${v === s ? ' on' : ''}">${l}</button>`).join('')}</div>`; };
  const body = comps.map(o => { const th = String(o.nr), req = ms.filter(p => ausbGet(p.id, th) !== 'np'), ok = req.filter(p => ausbGet(p.id, th) === 'ok').length;
    return `<div class="gcard ga-k"><div class="ga-h"><div><b>${o.nr}</b> ${esc(o.titel)}<small>${esc(o.kat)}</small></div><div class="ga-n"><b>${ok}/${req.length}</b><button data-gall="${th}">${req.length && ok === req.length ? 'alle –' : 'alle ✓'}</button></div></div>
      ${ms.map(p => `<div class="ga-r"><span>${nameNV(p) ? esc(nameNV(p)) : `<small>Name fehlt${p.funktion ? ' (' + esc(p.funktion) + ')' : ''}</small>`}</span>${seg(p, th)}</div>`).join('')}</div>`; }).join('');
  return `<div class="gcard ga-sel">${selS}${selK}${t ? `<div class="gz-m">${esc(fmtDay(t.datum))} ${esc(t.von || '')}–${esc(t.bis || '')}${t.ort ? ' · ' + esc(t.ort) : ''}</div>` : ''}<p class="hint" style="margin:4px 0 0">Tippen: – hat die Kompetenz nicht, ✓ erfüllt, nicht pflichtig. Danach mit «⇧ Senden» an den Zfhr.</p></div>` + (ms.length ? body : '<p class="empty">Keine Angehörigen in der Gruppe.</p>');
}
function grSetAusb(pid, th, st) {
  const id = ausbId(pid, th); let r = D.ausb.find(x => x.id === id);
  if (!r) { if (!st) return false; r = NEW({ id, pid, thema: th, st: '' }); D.ausb.push(r); }
  if ((r.st || '') === st) return false; r.st = st; stamp(r); r.grd = 1; return true;
}
/* ---- Meldung Grfhr (Vorlage «Mdg Lagebild» Führungsprodukt Gruppe) ---- */
const MDG_ART = ['Lagemeldung', 'Auftrag erfüllt', 'Auftrag nicht mehr erfüllbar'];
const mdgTreff = a => [a.tp && 'Treffpunkt ' + a.tp, a.ident && 'Identifikation ' + a.ident, a.tzeit && 'Zeit ' + a.tzeit, a.ort].filter(Boolean).join(', ');
const localNow = () => { const d = new Date(); return isoDay(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const grStatusText = () => { const s = grStatus(grGid()); return `${s.ef}/${s.best} einsatzfähig` + (s.abw ? `, ${s.abw} abwesend` : '') + (s.verl ? `, ${s.verl} verletzt` : '') + (s.mat ? `, Mat-Mangel ${s.mat}` : '') + (s.mun ? `, Mun-Mangel ${s.mun}` : ''); };
function mdgNew() { return { id: 'm' + uid(), art: 'Lagemeldung', zeit: localNow(), standort: '', rot: [{ feld: '', anzahl: '', mittel: '', taetigkeit: '' }], blau: { feld: '', feuerraum: '', taetigkeit: '', status: grStatusText() }, antr: { vdtL: '', vdtS: '', gef: '', gr: '', nach: '', verst: '', tp: '', ident: '', tzeit: '' }, bem: '' }; }
function mdgText(m) {
  const g = D.gr ? D.gr.zName + ' ' + D.gr.gName : '', L = [];
  L.push(`MELDUNG Gr ${g}, ${String(m.zeit || '').slice(11, 16)}: ${m.art.toUpperCase()}`);
  if (m.standort) L.push('Standort: ' + m.standort);
  (m.rot || []).filter(r => r.feld || r.anzahl || r.mittel || r.taetigkeit).forEach((r, i, a) => L.push(`ROT${a.length > 1 ? ' ' + (i + 1) : ''}: ` + [r.feld && 'Stellungsraum ' + r.feld, r.anzahl && 'Anzahl ' + r.anzahl, r.mittel && 'Mittel ' + r.mittel, r.taetigkeit && 'Tätigkeit ' + r.taetigkeit].filter(Boolean).join(', ')));
  const b = m.blau || {}; const bl = [b.feld && 'Stellungsraum ' + b.feld, b.feuerraum && 'Feuerraum ' + b.feuerraum, b.taetigkeit && 'Tätigkeit ' + b.taetigkeit, b.status && 'Status ' + b.status].filter(Boolean);
  if (bl.length) L.push('BLAU: ' + bl.join(', '));
  const a = m.antr || {}, al = [];
  if (a.vdtL || a.vdtS) al.push(`Transport Vdt ${a.vdtL || 0} liegend / ${a.vdtS || 0} sitzend`);
  if (a.gef) al.push('Transport Gef ' + a.gef); if (a.gr) al.push('Transport Gr ' + a.gr); if (a.nach) al.push('Nachschub Mun/Mat ' + a.nach); if (a.verst) al.push('Verstärkung ' + a.verst);
  if (al.length) L.push('ANTRÄGE: ' + al.join('; ') + (mdgTreff(a) ? '. ' + mdgTreff(a) : ''));
  if (m.bem) L.push('Bemerkung: ' + m.bem);
  return L.join('\n');
}
function grMdg() {
  if (!D.mdg) D.mdg = [];
  if (!D.mdgDraft) D.mdgDraft = mdgNew();
  const m = D.mdgDraft, a = m.antr, b = m.blau;
  const f = (path, label, val, ph = '', type = 'text', extra = '') => `<label class="gm-f">${label}<input type="${type}" data-gm="${path}" value="${esc(val || '')}" placeholder="${esc(ph)}" ${extra}></label>`;
  const rot = m.rot.map((r, i) => `<div class="gm-rot">${m.rot.length > 1 ? `<div class="gm-sub">Gegner ${i + 1}<button data-gmrot="-${i}" class="small">✕</button></div>` : ''}
    <div class="gm-2">${f(`rot.${i}.feld`, 'Stellungsraum', r.feld, 'z.B. I10')}${f(`rot.${i}.anzahl`, 'Anzahl', r.anzahl, 'z.B. 6')}</div>${f(`rot.${i}.mittel`, 'Mittel', r.mittel, 'z.B. Stgw, 1 LMg')}${f(`rot.${i}.taetigkeit`, 'Tätigkeit', r.taetigkeit, 'z.B. hält Gebäude Nord')}</div>`).join('');
  const list = (D.mdg || []).slice().reverse().map(x => `<div class="gm-li"><div><b>${esc(String(x.zeit).slice(11, 16))} ${esc(x.art)}</b><small>${x.sent ? 'gesendet' : 'noch nicht gesendet'}</small></div><button data-gmdel="${esc(x.id)}" class="small">✕</button></div>`).join('');
  return `<div class="gcard"><div class="gm-art">${MDG_ART.map(x => `<button data-gmart="${x}" class="${m.art === x ? 'on' : ''}">${x}</button>`).join('')}</div>
      <div class="gm-2">${f('zeit', 'Zeit', m.zeit, '', 'datetime-local')}${f('standort', 'Standort Gruppe', m.standort, 'z.B. I13')}</div></div>
    <h3 class="gh" style="color:${P_COL.Rot}">ROT</h3><div class="gcard">${rot}<button data-gmrot="+" class="ic-add" title="Weiterer Gegner">+</button></div>
    <h3 class="gh" style="color:${P_COL.Blau}">BLAU</h3><div class="gcard"><div class="gm-2">${f('blau.feld', 'Stellungsraum', b.feld, 'z.B. I13')}${f('blau.feuerraum', 'Feuerraum', b.feuerraum, 'z.B. I10')}</div>${f('blau.taetigkeit', 'Tätigkeit', b.taetigkeit, 'z.B. hält, beobachtet')}
      <div class="gm-st">${f('blau.status', 'Status', b.status)}<button data-gmstat="1" class="small" title="Status aus dem Reiter Status übernehmen">↻ aus Status</button></div></div>
    <h3 class="gh">ANTRÄGE</h3><div class="gcard"><div class="gm-2">${f('antr.vdtL', 'Transport Vdt liegend', a.vdtL, 'Anzahl', 'number', 'min="0" inputmode="numeric"')}${f('antr.vdtS', 'Transport Vdt sitzend', a.vdtS, 'Anzahl', 'number', 'min="0" inputmode="numeric"')}</div>
      ${f('antr.gef', 'Transport Gefangene', a.gef, 'Anzahl')}${f('antr.gr', 'Transport Gruppe', a.gr, 'wohin')}${f('antr.nach', 'Nachschub Mun/Mat', a.nach, 'z.B. 5,6 mm 600 Schuss')}${f('antr.verst', 'Verstärkung', a.verst, 'z.B. 1 Trupp')}
      <div class="gm-tp"><div class="gm-sub">Treffpunkt (gilt für alle Anträge)</div>${f('antr.tp', 'Treffpunkt', a.tp, 'z.B. Strassengabelung I12')}<div class="gm-2">${f('antr.ident', 'Identifikation', a.ident, 'z.B. Leuchtstab rot')}${f('antr.tzeit', 'Zeit', a.tzeit, 'z.B. ab 15:00')}</div>${a.ort ? f('antr.ort', 'Standort / Identifikation / Zeit (alt)', a.ort) : ''}</div></div>
    <div class="gcard">${f('bem', 'Bemerkung', m.bem)}</div>
    <h3 class="gh">Funkspruch</h3><div class="gcard"><pre id="gm-text" class="gm-text">${esc(mdgText(m))}</pre>
      <div class="qr-row"><button data-gmsave="1" class="primary">✓ Meldung bereit zum Senden</button><button data-gmcopy="1">Text kopieren</button><button data-gmnew="1">Neu</button></div>
      <p class="hint" style="margin:4px 0 0">Bereite Meldungen gehen mit «⇧ Senden» an den Zfhr. Dort werden sie zu einer Pendenz, zu Lageeinträgen (ROT und BLAU) und zu Anträgen.</p></div>
    ${list ? `<h3 class="gh">Meldungen</h3><div class="gcard">${list}</div>` : ''}`;
}
function mdgSetPath(m, path, val) { const k = path.split('.'); let o = m; for (let i = 0; i < k.length - 1; i++) o = o[k[i]]; o[k[k.length - 1]] = val; }
// Zfhr: Meldungen einer Rückmeldung übernehmen → Pendenz, Lage ROT/BLAU, Anträge (feste IDs: mehrfaches Einlesen erzeugt nichts doppelt)
function mdgToRecords(p, r) {
  const out = { pend: [], lage: [], antraege: [], blauOld: [] }, exists = id => D.lage.some(x => x.id === id) || D.antraege.some(x => x.id === id) || D.pend.some(x => x.id === id) || (D.tomb || {})[id];
  const gname = grLbl(r.z, r.g);
  (p.mdg || []).forEach(m => {
    const by = 'grfhr', upd = m.upd || nowISO(), base = 'md|' + m.id;
    if (!exists(base)) out.pend.push({ id: base, text: mdgText(m).replace(/^MELDUNG Gr [^,]*/, 'Meldung Gr ' + gname), wer: '', element: r.z.id, bis: '', prio: m.art === 'Auftrag nicht mehr erfüllbar' ? 'hoch' : 'normal', erledigt: false, upd, by });
    let nr = D.lage.filter(l => l.partei === 'Rot').reduce((mx, l) => Math.max(mx, +l.nr || 0), 0);
    (m.rot || []).filter(x => x.feld || x.anzahl || x.mittel || x.taetigkeit).forEach((x, i) => { const id = base + '|r' + i; if (exists(id)) return;
      out.lage.push({ id, partei: 'Rot', nr: ++nr, feld: String(x.feld || '').toUpperCase(), bezeichnung: 'Mdg ' + gname, anzahl: x.anzahl || '', mittel: x.mittel || '', taetigkeit: x.taetigkeit || '', zeit: m.zeit, quelle: r.g.id, betrifft: r.z.id, aktiv: true, x: null, y: null, sig: defSig(), upd, by }); });
    const b = m.blau || {};
    if ((b.feld || b.taetigkeit || b.feuerraum) && !exists(base + '|b')) {
      D.lage.filter(l => l.partei === 'Blau' && l.quelle === r.g.id && String(l.id).startsWith('md|') && l.aktiv !== false).forEach(l => out.blauOld.push(l.id));
      const nb = D.lage.filter(l => l.partei === 'Blau').reduce((mx, l) => Math.max(mx, +l.nr || 0), 0) + 1;
      out.lage.push({ id: base + '|b', partei: 'Blau', nr: nb, feld: String(b.feld || '').toUpperCase(), bezeichnung: 'Gr ' + gname, anzahl: '', mittel: b.status || '', taetigkeit: [b.taetigkeit, b.feuerraum && 'Feuerraum ' + b.feuerraum].filter(Boolean).join(', '), zeit: m.zeit, quelle: r.g.id, betrifft: r.z.id, aktiv: true, x: null, y: null, sig: Object.assign(defSig(), { mods: ['inf'], size: 'gr' }), upd, by });
    }
    const a = m.antr || {}, ort = mdgTreff(a) ? ' (' + mdgTreff(a) + ')' : '';
    const A = (k, typ, text) => { const id = base + '|a' + k; if (text && !exists(id)) out.antraege.push({ id, zeit: m.zeit, von: r.g.id, an: r.z.id, typ, text: text + ort, status: 'offen', upd, by }); };
    A('vdt', 'Transport Verwundete', (a.vdtL || a.vdtS) ? `${a.vdtL || 0} liegend / ${a.vdtS || 0} sitzend` : '');
    A('gef', 'Transport Gefangene', a.gef); A('gr', 'Transport Gruppe', a.gr); A('nach', 'Nachschub Mun/Mat', a.nach); A('verst', 'Verstärkung', a.verst);
  });
  return out;
}

// Grfhr lädt versehentlich einen ganzen Export (Kp oder Zug): Gruppe wählen, nur deren Daten übernehmen
function grPickGroup(o) {
  const grs = (o.zuege || []).flatMap(z => (z.gruppen || []).map(g => [g.id, grLbl(z, g)]));
  if (!grs.length) return 'In dieser Datei sind keine Gruppen.';
  ui.grPickData = o;
  qrOpen('Welche Gruppe bist du?', `<p>Diese Datei enthält die Daten eines ganzen ${o.zuege.length > 1 ? 'Verbands' : 'Zuges'}. Wähle deine Gruppe, übernommen werden nur ihre Daten.</p>
    <div class="qr-row"><select id="gr-pick">${grs.map(([v, l]) => `<option value="${esc(v)}"${D.gr && D.gr.gid === v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select><button id="gr-pick-ok" class="primary">Übernehmen</button></div>`);
  return null;
}
function grPickApply(gid) {
  const o = ui.grPickData; ui.grPickData = null; if (!o) return;
  const saved = D, savedRole = ROLE; let pkg;
  try { D = migrate(clone(o)); _elCache = null; ROLE = 'kp'; pkg = buildGrPkg(gid, true); pkg.von = o._fromName || 'Export'; }
  finally { D = saved; ROLE = savedRole; _elCache = null; }
  const msg = applyGrPkg(pkg); if (msg === null) return;
  const ok = String(msg).startsWith('ok|');
  qrOpen(ok ? 'Übernommen' : 'Nicht übernommen', `<p class="qr-res ${ok ? 'ok' : 'warn'}">${esc(ok ? msg.slice(3) : msg)}</p><div class="qr-row"><button id="qr-close2" class="primary">OK</button></div>`);
}
// Ereignisse (Capture: vor den Handlern der Hauptansicht)
window.addEventListener('click', async ev => {
  const b = ev.target.closest('button'); if (!b) return;
  let id = b.id; const stop = () => { ev.stopPropagation(); ev.preventDefault(); };
  if (id === 'qr-close' || id === 'qr-close2') { stop(); qrClose(); return; }
  if (id === 'qr-loadfile') { stop(); $('#qr-file-in').click(); return; }
  if (id === 'qr-send-file') {
    stop(); const gid = ($('#qr-gr') || {}).value; if (!gid) return; const r = grOf(gid);
    { const res = await shareFile(buildGrPkg(gid, true), `Grfhr_${fnSafe(r.z.name)}_${fnSafe(r.g.name)}_${D.meta.tag}.json`); if (res !== 'abgebrochen') qrOpen('Gruppenpaket ' + grLbl(r.z, r.g), `<p class="qr-res ok">Datei ${res === 'geteilt' ? 'geteilt' : 'gespeichert (Ordner «Downloads»)'}. Schicke sie dem Grfhr, z.B. über Threema. Er lädt sie mit «⇩ Empfangen › Datei laden».</p><div class="qr-row"><button id="qr-close2" class="primary">OK</button></div>`); }
    return;
  }
  if (id === 'qr-file-rm') { stop(); qrScanUI('Rückmeldung Grfhr laden', '', qrReceive); $('#qr-file-in').click(); return; }
  if (!GR_MODE) return;
  if (id === 'gr-role') { if (confirm('Grfhr-Ansicht verlassen? Danach wählst du die Rolle über das Personen-Symbol.')) setModus('fs'); return; }
  if (id === 'gr-recv' || id === 'gr-recv2') { stop(); qrScanUI('Gruppenpaket empfangen', 'Datei vom Zfhr laden (z.B. aus Threema).', qrReceive); $('#qr-file-in').click(); return; }
  if (id === 'gr-send') { stop(); id = 'gr-send-file'; }
  if (id === 'gr-send-file') { stop(); const rm = buildRm(); const res = await shareFile(rm, `Rueckmeldung_${fnSafe(D.gr.zName)}_${fnSafe(D.gr.gName)}_${isoDay(new Date())}_${pad(new Date().getHours())}${pad(new Date().getMinutes())}.json`); if (res !== 'abgebrochen') qrOpen('Rückmeldung', `<p class="qr-res ok">Datei ${res === 'geteilt' ? 'geteilt' : 'gespeichert (Ordner «Downloads»)'}. Der Zfhr lädt sie mit «Import».</p><div class="qr-row"><button id="qr-close2" class="primary">OK</button></div>`); if (res !== 'abgebrochen') { (D.mdg || []).forEach(m => m.sent = true); save(); render(); } return; }
  if (id === 'gr-pick-ok') { stop(); grPickApply(($('#gr-pick') || {}).value); return; }
  const d = b.dataset;
  if (d.gmart) { stop(); D.mdgDraft.art = d.gmart; save(); render(); return; }
  if (d.gmrot) { stop(); if (d.gmrot === '+') D.mdgDraft.rot.push({ feld: '', anzahl: '', mittel: '', taetigkeit: '' }); else D.mdgDraft.rot.splice(+d.gmrot.slice(1), 1); save(); render(); return; }
  if (d.gmstat) { stop(); D.mdgDraft.blau.status = grStatusText(); save(); render(); return; }
  if (d.gmnew) { stop(); if (confirm('Neue, leere Meldung beginnen? Der aktuelle Entwurf wird verworfen.')) { D.mdgDraft = mdgNew(); save(); render(); } return; }
  if (d.gmcopy) { stop(); const t = mdgText(D.mdgDraft); try { await navigator.clipboard.writeText(t); b.textContent = '✓ kopiert'; } catch (e) { b.textContent = 'Kopieren nicht möglich'; } return; }
  if (d.gmsave) { stop(); const m = D.mdgDraft; m.upd = nowISO(); m.sent = false; D.mdg = (D.mdg || []).filter(x => x.id !== m.id); D.mdg.push(m); D.mdgDraft = mdgNew(); save(); render(); window.scrollTo(0, 0);
    qrOpen('Meldung bereit', `<p class="qr-res ok">Die Meldung ist bereit. Sende sie jetzt an den Zfhr.</p><div class="qr-row"><button id="gr-send-file" class="primary">Senden</button><button id="qr-close2">Später</button></div>`); return; }
  if (d.gmdel) { stop(); if (confirm('Meldung löschen?')) { D.mdg = (D.mdg || []).filter(x => x.id !== d.gmdel); save(); render(); } return; }
  if (d.gtab) { stop(); ui.grTab = d.gtab; render(); window.scrollTo(0, 0); return; }
  if (d.gday) { stop(); ui.grDay = d.gday; render(); return; }
  if (d.gmz) { stop(); ui.grMapZ = Math.max(1, Math.min(4, (ui.grMapZ || 1) + +d.gmz)); render(); return; }
  if (d.grpt) { stop(); const p = D.personen.find(x => x.id === d.grpt); if (!p) return; p[d.f] = p[d.f] === 'Mangel' ? 'ok' : 'Mangel'; stamp(p); p.grd = 1; touch(); render(); return; }
  if (d.gset) { stop(); const [pid, th, st] = d.gset.split('|'); if (grSetAusb(pid, th, st)) { touch(); render(); } return; }
  if (d.gall) { stop(); const th = d.gall, req = grMembers().filter(p => !noAusb(p) && ausbGet(p.id, th) !== 'np'), all = req.length && req.every(p => ausbGet(p.id, th) === 'ok');
    req.forEach(p => grSetAusb(p.id, th, all ? '' : 'ok')); touch(); render(); return; }
}, true);
window.addEventListener('change', ev => {
  const t = ev.target;
  if (t.id === 'qr-file-in') { ev.stopPropagation(); qrFromFile(t.files[0]); t.value = ''; return; }
  if (t.id === 'qr-gr') { ev.stopPropagation(); ui.qrGr = t.value; return; }
  if (!GR_MODE) return;
  if (t.dataset.gm) { ev.stopPropagation(); if (D.mdgDraft) { mdgSetPath(D.mdgDraft, t.dataset.gm, t.value); save(); } return; }
  if (t.id === 'gr-seq') { ev.stopPropagation(); ui.grSeq = t.value; render(); return; }
  if (t.id === 'gr-kat') { ev.stopPropagation(); ui.grKat = t.value; render(); return; }
  if (t.dataset.grp) { ev.stopPropagation(); const p = D.personen.find(x => x.id === t.dataset.grp); if (!p || (p[t.dataset.f] || '') === t.value) return; p[t.dataset.f] = t.value; stamp(p); p.grd = 1; touch(); render(); return; }
  if (t.dataset.grs) { ev.stopPropagation(); const gid = grGid(), s = D.systeme[gid] || (D.systeme[gid] = {}); if ((s[t.dataset.grs] || '') === t.value) return; s[t.dataset.grs] = t.value; stamp(s); s.grd = 1; touch(); render(); return; }
}, true);
window.addEventListener('input', ev => { if (!GR_MODE || !ev.target.closest || !ev.target.closest('#view')) return; ev.stopPropagation();
  const t = ev.target; if (t.dataset.gm && D.mdgDraft) { mdgSetPath(D.mdgDraft, t.dataset.gm, t.value); clearTimeout(ui.gmSave); ui.gmSave = setTimeout(save, 400); const x = $('#gm-text'); if (x) x.textContent = mdgText(D.mdgDraft); } }, true);
window.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !$('#qr-modal').hidden) qrClose(); });

load();
if (!GR_MODE && !UOS && !navigator.webdriver && (() => { try { return mobDev() || !localStorage.getItem(ROLE_KEY); } catch (e) { return true; } })()) { setTimeout(() => roleDlg(true), 300); }
if (GR_MODE) try { const pp = localStorage.getItem(GRPKG_KEY); if (pp) { localStorage.removeItem(GRPKG_KEY); const o = JSON.parse(pp); if (o.t === 'fs-gp') applyGrPkg(o); else setTimeout(() => qrReceive(o), 200); } } catch (e) {}
if (GR_MODE) ROLE = D.gr ? D.gr.zid : 'gr';
render();

/* Zeit: Titel schlicht «7.–13. Dezember 2026» + KW klein (07.12.2026) */
const MON_L = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'], MON_S = ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'];
function calTitHTML(mo, so) { const p = x => parseDay(x), kw = `<span class="cw-k">KW ${isoKW(D.meta.tag)}</span>`;
  if (isMob() || calN() !== 7) { const d = p(D.meta.tag); return `<span class="cw-d">${['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][d.getDay()]} ${d.getDate()}. ${MON_L[d.getMonth()]}</span>${kw}`; }
  const a = p(mo), b = p(so), t = a.getMonth() === b.getMonth() ? `${a.getDate()}.–${b.getDate()}. ${MON_L[b.getMonth()]} ${b.getFullYear()}` : a.getFullYear() === b.getFullYear() ? `${a.getDate()}. ${MON_S[a.getMonth()]} – ${b.getDate()}. ${MON_S[b.getMonth()]} ${b.getFullYear()}` : `${a.getDate()}. ${MON_S[a.getMonth()]} ${a.getFullYear()} – ${b.getDate()}. ${MON_S[b.getMonth()]} ${b.getFullYear()}`;
  return `<span class="cw-d">${t}</span>${kw}`; }
/* Zeit: Klick auf KW/Datum = eigene Wochenwahl, Hover hebt die Woche hervor, heute rot (07.12.2026) */
function wkPick(open, mon) { let p = document.getElementById('wk-pop'); if (!open) { if (p) p.remove(); return; }
  const tw = document.getElementById('cal-tw'); if (!tw) return; const sel = D.meta.tag, today = isoDay(new Date()), base = parseDay(mon || sel.slice(0, 8) + '01');
  const y = base.getFullYear(), mo = base.getMonth(), first = isoDay(new Date(y, mo, 1)), start = mondayOf(first), MN = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  const selMo = mondayOf(sel); let rows = '';
  for (let w = 0; w < 6; w++) { const m0 = addDays(start, w * 7); if (w && parseDay(m0).getMonth() !== mo) break;
    rows += `<div class="wk-r${m0 === selMo ? ' on' : ''}" data-wkp="${m0}"><span class="wk-kw">${isoKW(m0)}</span>${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = addDays(m0, i); return `<span class="wk-d${parseDay(d).getMonth() !== mo ? ' out' : ''}${d === today ? ' td' : ''}" data-wkd="${d}">${+d.slice(8)}</span>`; }).join('')}</div>`; }
  if (!p) { p = document.createElement('div'); p.id = 'wk-pop'; document.body.appendChild(p); }
  const pm = isoDay(new Date(y, mo - 1, 1)), nm = isoDay(new Date(y, mo + 1, 1));
  p.innerHTML = `<div class="wk-h"><button data-wkm="${pm}" title="Vorheriger Monat">‹</button><b>${MN[mo]} ${y}</b><button data-wkm="${nm}" title="Nächster Monat">›</button></div><div class="wk-r wk-hd"><span class="wk-kw">KW</span>${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(x => `<span class="wk-d">${x}</span>`).join('')}</div>${rows}<div class="wk-f"><button data-wkd="${today}">Heute</button></div>`;
  const r = tw.getBoundingClientRect(); p.style.left = Math.max(6, Math.min(innerWidth - p.offsetWidth - 6, r.left + r.width / 2 - p.offsetWidth / 2)) + 'px'; p.style.top = (r.bottom + 6) + 'px'; }
document.addEventListener('click', ev => { const t = ev.target; if (!t.closest) return; const p = document.getElementById('wk-pop');
  if (t.closest('#cal-tw')) { ev.stopPropagation(); wkPick(!p); return; }
  if (!p) return; if (!t.closest('#wk-pop')) { wkPick(false); return; } ev.stopPropagation();
  const m = t.closest('[data-wkm]'); if (m) { wkPick(true, m.dataset.wkm); return; }
  const d = t.closest('[data-wkd],[data-wkp]'); if (!d) return; const v = d.dataset.wkd || d.dataset.wkp;
  wkPick(false); ui.calMore = 0; ui.editTermin = null; D.meta.tag = v; touch(); render(); }, true);
document.addEventListener('keydown', ev => { if (ev.key === 'Escape') wkPick(false); });
// Mausrad über Auswahl (11.12.2026, Joshua): über Auswahlfeld, Vorschlagsfeld (datalist) oder Knopfgruppe mit einem aktiven Knopf wechselt das Rad den Wert, die Seite scrollt dann nicht
const whOpts = l => [...l].filter(o => !o.disabled && !o.hidden && o.parentElement && !(o.parentElement.tagName === 'OPTGROUP' && o.parentElement.disabled));
const whTarget = t => {
  if (!t || !t.closest) return null;
  const s = t.closest('select'); if (s) { if (s.disabled || s.multiple || s.size > 1) return null; const o0 = s.options[0]; if (o0 && o0.value === '' && /^\s*\+/.test(o0.text)) return null; return { k: 's', e: s }; }
  const i = t.closest('input[list]'); if (i) { if (i.disabled || i.readOnly || !i.list) return null; return { k: 'i', e: i }; }
  const b = t.closest('button'); if (!b || b.disabled) return null; const p = b.parentElement; if (!p || /tab/i.test(p.id + ' ' + p.className)) return null;
  const kids = [...p.children].filter(c => c.offsetParent || c.getClientRects().length); if (kids.length < 2 || kids.some(c => c.tagName !== 'BUTTON' || c.classList.contains('danger') || c.dataset.del != null)) return null;
  const bs = kids.filter(c => !c.disabled); if (bs.length < 2 || bs.filter(c => c.classList.contains('on')).length !== 1) return null; return { k: 'b', bs };
};
let whAcc = 0, whT = 0;
document.addEventListener('wheel', ev => {
  if (ev.ctrlKey || ev.metaKey) return; const x = whTarget(ev.target); if (!x) return; ev.preventDefault(); ev.stopPropagation();
  const d = Math.abs(ev.deltaY) >= Math.abs(ev.deltaX) ? ev.deltaY : ev.deltaX, now = Date.now(); if (now - whT > 250) whAcc = 0; whT = now;
  whAcc += ev.deltaMode ? d * 40 : d; if (Math.abs(whAcc) < 40) return; const dir = whAcc > 0 ? 1 : -1; whAcc = 0;
  const fire = e => { e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
  if (x.k === 's') { const s = x.e, L = whOpts(s.options), i = L.indexOf(s.options[s.selectedIndex]), n = L[i < 0 ? 0 : i + dir]; if (!n) return; s.value = n.value; n.selected = true; fire(s); return; }
  if (x.k === 'i') { const e = x.e, L = whOpts(e.list.options).map(o => o.value).filter((v, j, a) => v && a.indexOf(v) === j); if (!L.length) return; const i = L.indexOf(e.value), v = i < 0 ? L[dir > 0 ? 0 : L.length - 1] : L[i + dir]; if (v == null) return; e.value = v; fire(e); return; }
  const i = x.bs.findIndex(c => c.classList.contains('on')), n = x.bs[i + dir]; if (n) n.click();
}, { capture: true, passive: false });
