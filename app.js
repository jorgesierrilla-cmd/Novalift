/* respuesta de Google al entrar desde la app instalada en iPhone o iPad: se lee y se quita de la dirección antes de nada */
const GOO_LS = 'novalift-google';
const GOO_BACK = (() => { try { const h = location.hash; if (!/[#&](access_token|error)=/.test(h) || !/[#&]state=/.test(h)) return null; const q = new URLSearchParams(h.slice(1)); history.replaceState(null, '', location.pathname + location.search); return {tok: q.get('access_token') || '', err: q.get('error') || '', st: q.get('state') || ''}; } catch (e) { return null; } })();
(() => {
'use strict';
const G = window.GYMDATA || {groups: [], eq: {}, ex: [], starters: [], foods: []};

/* ===== utilidades ===== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const NF0 = new Intl.NumberFormat('es-ES', {maximumFractionDigits: 0});
const NF1 = new Intl.NumberFormat('es-ES', {maximumFractionDigits: 1});
const NF2 = new Intl.NumberFormat('es-ES', {maximumFractionDigits: 2});
const n0 = v => NF0.format(Math.round(+v || 0));
const n1 = v => NF1.format(+v || 0);
const n2 = v => NF2.format(+v || 0);
const num = v => { if (v === '' || v == null) return NaN; const x = parseFloat(String(v).replace(',', '.')); return Number.isFinite(x) ? x : NaN; };
const ins = v => (v == null || v === '' || !Number.isFinite(+v)) ? '' : String(v).replace('.', ',');
const pad = n => String(n).padStart(2, '0');
const ds = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const pd = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const addD = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ds(d); };
const DOW = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const DL1 = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
const MON = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const fdd = d => `${d.getDate()} ${MON[d.getMonth()]}`;
const fday = s => { const t = ds(); if (s === t) return 'Hoy'; if (s === addD(t, -1)) return 'Ayer'; if (s === addD(t, 1)) return 'Mañana'; const d = pd(s); return `${cap(DOW[d.getDay()])} ${fdd(d)}`; };
const fdayTs = ts => fday(ds(new Date(ts)));
const hhmm = ts => { const d = new Date(ts); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const mmss = sec => { sec = Math.max(0, Math.round(sec)); return `${Math.floor(sec / 60)}:${pad(sec % 60)}`; };
const hms = sec => { sec = Math.max(0, Math.floor(sec)); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`; };
const fdur = ms => { const m = Math.max(1, Math.round(ms / 60000)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${pad(m % 60)} min`; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clone = o => JSON.parse(JSON.stringify(o));
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const stem = t => t.length > 4 && t.endsWith('es') ? t.slice(0, -2) : t.length > 3 && t.endsWith('s') ? t.slice(0, -1) : t;
const toks = q => norm(q).split(/[\s,]+/).filter(Boolean).map(stem);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const plural = (n, s, p) => `${n0(n)} ${n === 1 ? s : (p || s + 's')}`;
const daysAgo = ts => { const n = Math.round((pd(ds()) - pd(ds(new Date(ts)))) / 864e5); return n <= 0 ? 'hoy' : n === 1 ? 'ayer' : `hace ${n} días`; };
function monday(d = new Date()){ const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; }

/* ===== iconos ===== */
const IC = {
  fire: '<path d="M12 3c.8 3.4 5.5 5.6 5.5 10.2A5.5 5.5 0 0 1 6.5 13c0-2.6 1.6-4.3 2.7-5.3.2 1.9 1.1 3 2.3 3.3-.8-2.6-.4-5.5.5-8z"/>',
  walk: '<circle cx="13.5" cy="4.5" r="1.8"/><path d="m9.5 21 2.2-6.2 2.6 2.4V21M8 12.5l2-4.2 3.6 1 1.8 3.2 2.8.9M10 8.3 7.4 9.7 6.5 13"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2.2 2.2 0 0 0 4 0"/>',
  user: '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c1.2-3.8 4-5.6 7.5-5.6s6.3 1.8 7.5 5.6"/>',
  down: '<path d="m6 9 6 6 6-6"/>', up: '<path d="m6 15 6-6 6 6"/>', left: '<path d="m15 6-6 6 6 6"/>', right: '<path d="m9 6 6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  more: '<circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
  timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2M9.5 2.5h5"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>',
  cam: '<path d="M3.5 8.5H7l2-3h6l2 3h3.5V19h-17z"/><circle cx="12" cy="13.5" r="3.5"/>',
  label: '<rect x="4" y="3.5" width="16" height="17" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
  spark: '<path d="M12 3.5v5M12 15.5v5M3.5 12h5M15.5 12h5M6 6l3.2 3.2M14.8 14.8 18 18M18 6l-3.2 3.2M9.2 14.8 6 18"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  disc: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.6"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11.5h1M12 11.5h1M16 11.5h0M8 15.5h1M12 15.5h1M8 18.5h1M12 18.5h1"/>',
  hist: '<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4M12 8v4l3 2"/>',
  swap: '<path d="M7 7h12l-3-3M17 17H5l3 3"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V6a2 2 0 0 1 2-2h10"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="m16 10.5 5-3v9l-5-3z"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
  dumb: '<path d="M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11"/>',
  food: '<path d="M7 3v7a2 2 0 0 0 4 0V3M9 12v9M17 21V3c-2 1.5-3 4-3 7v3h3"/>',
  chart: '<path d="M3 20h18M6 16v-5M11 16V6M16 16v-8M21 16v-3"/>',
  gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  drop: '<path d="M12 3.5s6 6.8 6 11a6 6 0 0 1-12 0c0-4.2 6-11 6-11z"/>',
  scale: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9.5a4 4 0 0 1 6 0M12 9.5l1.2-1.5"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 20h6"/>'
};
const ic = (k, f) => `<svg class="ic${f ? ' f' : ''}" viewBox="0 0 24 24" aria-hidden="true">${IC[k] || ''}</svg>`;

/* ===== datos fijos ===== */
const GROUPS = G.groups, GN = Object.fromEntries(GROUPS), EQ = G.eq;
const gOrder = Object.fromEntries(GROUPS.map(([g], i) => [g, i]));
const spl = s => String(s || '').split(' ').filter(Boolean);
/* m: dónde se hace (g gimnasio, c calistenia); sk: habilidad de calistenia */
const LIB = G.ex.map(([id, n, g, eq, t, inc, p, s, kw, m]) => ({id, n, g, eq, t, inc, p: spl(p), s: spl(s), kw: kw || '', m: String(m || 'g').replace('s', ''), sk: String(m || '').includes('s') ? 1 : 0}));
const LIBM = Object.fromEntries(LIB.map(e => [e.id, e]));
const TIPS = G.tips || {};
/* colores por grupo muscular (pensados para fondo oscuro) */
const GCOL = {pecho: '#ff5a5f', espalda: '#4c8dff', hombro: '#ffb020', biceps: '#2fd17a', triceps: '#1fc8c1', cuad: '#9b7bff', isq: '#ff4fa3', gemelo: '#ff8a3d', core: '#38bdf8', cardio: '#a7b1c2'};
const GMUS = {pecho: ['pec'], espalda: ['lat', 'mid', 'trap'], hombro: ['delt', 'deltp'], biceps: ['bic'], triceps: ['tri'], cuad: ['quad'], isq: ['ham', 'glu'], gemelo: ['calf'], core: ['abs', 'obl'], cardio: ['quad', 'lat']};
const MUS = {pec: 'Pecho', delt: 'Hombro', deltp: 'Deltoides posterior', bic: 'Bíceps', tri: 'Tríceps', fore: 'Antebrazo', abs: 'Abdomen', obl: 'Oblicuos', trap: 'Trapecio', lat: 'Dorsal', mid: 'Espalda media', lumb: 'Lumbar', glu: 'Glúteo', quad: 'Cuádriceps', ham: 'Isquiotibiales', add: 'Aductores', calf: 'Gemelo', tib: 'Tibial'};
const FRONT_M = new Set(['pec', 'delt', 'bic', 'abs', 'obl', 'quad', 'add', 'tib']);
const BACK_M = new Set(['trap', 'deltp', 'tri', 'lat', 'mid', 'lumb', 'glu', 'ham', 'calf']);
const LOWER_G = new Set(['cuad', 'isq', 'gemelo']);
const TYPES = {w: 'Peso × repeticiones', bw: 'Peso corporal (+ lastre)', as: 'Asistido (− kg de ayuda)', t: 'Tiempo', c: 'Cardio (minutos y km)'};
const COLS = {w: [['kg', 'kg'], ['r', 'Reps']], bw: [['kg', '+kg'], ['r', 'Reps'], ['rx', 'Extra']], as: [['kg', '−kg'], ['r', 'Reps']], t: [['s', 'Seg']], c: [['min', 'Min'], ['km', 'Km']]};
const REQ = {w: 'r', bw: 'r', as: 'r', t: 's', c: 'min'};
const STYPES = [['n', 'Normal'], ['w', 'Calentamiento'], ['d', 'Drop set'], ['f', 'Al fallo']];
const MEALS = [['des', 'Desayuno'], ['com', 'Comida'], ['mer', 'Merienda'], ['cen', 'Cena'], ['otr', 'Otros'], ['pre', 'Preentreno']];
const MN = Object.fromEntries(MEALS);
const CATS = {carne: 'Carne', pescado: 'Pescado y marisco', huevo: 'Huevos', lacteo: 'Lácteos', cereal: 'Cereales y pan', tuberculo: 'Tubérculos', legumbre: 'Legumbres', fruta: 'Fruta', verdura: 'Verdura', fseco: 'Frutos secos y semillas', aceite: 'Aceites y grasas', dulce: 'Dulces', bebida: 'Bebidas', plato: 'Platos', snack: 'Snacks', salsa: 'Salsas', suplemento: 'Suplementos'};
const VT = {g: 'Saludable', a: 'Con moderación', r: 'Poco recomendable'};
const NOVA = {1: 'Natural o mínimamente procesado', 2: 'Ingrediente culinario', 3: 'Procesado', 4: 'Ultraprocesado'};
const RESTS = [0, 30, 45, 60, 75, 90, 120, 150, 180, 240, 300];
const ACTS = [[1.2, 'Sedentario', 'Sin ejercicio, trabajo sentado'], [1.375, 'Actividad ligera', 'Ejercicio 1-3 días por semana'], [1.55, 'Actividad moderada', 'Ejercicio 3-5 días por semana'], [1.725, 'Actividad intensa', 'Ejercicio 6-7 días por semana'], [1.9, 'Muy intensa', 'Ejercicio a diario y trabajo físico']];
const OBJS = [['vol', 'Ganar masa muscular'], ['def', 'Perder grasa'], ['mant', 'Mantenimiento']];
const INTS = {vol: [['l', 'Ligero', 0.10], ['m', 'Moderado', 0.15], ['a', 'Agresivo', 0.20], ['x', 'Muy agresivo', 0.25]],
  def: [['l', 'Ligero', -0.10], ['m', 'Moderado', -0.20], ['a', 'Agresivo', -0.30, 1], ['x', 'Muy agresivo', -0.40, 1]]};
const INT0 = {vol: 'l', def: 'm'};
const SRC = {db: 'Base de la app', man: 'Creado por ti', claude: 'Estimado por Claude', etiqueta: 'Leído de la etiqueta'};
function mkFood(a){
  const [id, n, cat, k, p, c, s, fi, f, sf, sa, nova, fl, un] = a;
  return {id, n, cat, k, p, c, s, fi, f, sf, sa, nova, a: fl.includes('a') ? 1 : 0, l: fl.includes('l') ? 1 : 0, x: fl.includes('x') ? 1 : 0, F: fl.includes('F') ? 1 : 0,
    un: un ? un.split('|').map(u => { const i = u.lastIndexOf(':'); return [u.slice(0, i), +u.slice(i + 1)]; }) : [], src: 'db'};
}
const FOODS = G.foods.map(mkFood);
const FOODM = Object.fromEntries(FOODS.map(f => [f.id, f]));
const VSTART = G.starters.map((r, i) => ({id: r.id || 'st' + i, n: r.n, plan: r.plan ? 1 : 0, ...(r.m ? {m: r.m} : {}), ex: r.ex.map(([id, sets, reps, rest]) => ({id, sets, reps, rest}))}));

/* ===== estado ===== */
const DEF = () => ({v: 2, u: 0, wiped: 0,
  set: {rest: 90, sound: true, vib: true, wake: true, water: 2500, crea: 5, bar: 20, units: 'met', pasos: {d: 8000, w: 56000, m: 240000},
    av: {on: false, crea: {on: true, t: '21:00'}, agua: {on: true, t: '20:00'}, prot: {on: true, t: '21:30'}}},
  prof: {sex: 'h', age: '', h: '', kg: '', act: 1.55, obj: 'mant', int: '', bf: ''},
  goal: {k: 2500, p: 150, c: 290, f: 80, src: 'prov'},
  exm: {}, cex: [], hid: [], rout: null, bw: [], foods: [], recent: [], lastG: {}, mrec: [], fav: [], shop: [], med: [], desp: [], act: [],
  del: {w: [], d: [], r: [], f: [], x: [], b: [], m: [], a: []}});
let S = DEF(), W = {}, D = {}, LIVE = {u: 0, w: null, rest: null};
let ED = null; // edición abierta: {mode: 'live'|'edit', w, prev}
function fixS(x){
  const d = DEF();
  x = (x && typeof x === 'object') ? x : {};
  for (const k in d) if (x[k] === undefined || (x[k] === null && k !== 'rout')) x[k] = d[k];
  for (const k of ['set', 'prof', 'goal', 'del']) x[k] = {...d[k], ...(x[k] || {})};
  for (const k of ['cex', 'hid', 'bw', 'foods', 'recent', 'mrec', 'fav', 'shop', 'med', 'desp', 'act', 'dso', 'tks']) if (!Array.isArray(x[k])) x[k] = [];
  for (const k in d.del) if (!Array.isArray(x.del[k])) x.del[k] = [];
  if (x.rout !== null && !Array.isArray(x.rout)) x.rout = null;
  for (const k of ['dsi', 'tkm']) if (!x[k] || typeof x[k] !== 'object' || Array.isArray(x[k])) x[k] = {};
  if (!x.exm || typeof x.exm !== 'object') x.exm = {};
  if (!x.lastG || typeof x.lastG !== 'object') x.lastG = {};
  return x;
}

/* ===== guardado: este navegador + tu cuenta ===== */
const LK = 'libreta-hierro-v1';
function lsLoad(){
  try {
    const j = JSON.parse(localStorage.getItem(LK) || 'null');
    if (j) { S = fixS(j.S); W = j.W && typeof j.W === 'object' ? j.W : {}; D = j.D && typeof j.D === 'object' ? j.D : {}; if (j.L && typeof j.L === 'object') LIVE = j.L; }
  } catch (e) { /* sin almacenamiento local */ }
}
let lsT = 0;
function lsSave(){ clearTimeout(lsT); lsT = setTimeout(lsNow, 300); }
function lsNow(){ clearTimeout(lsT); try { localStorage.setItem(LK, JSON.stringify({S, W, D, L: LIVE})); } catch (e) { /* lleno o no disponible */ } }

const SYNC = {ok: false, db: null, base: '', st: 'local', at: 0, tries: 0};
const Q = new Map(); let qBusy = false, qTimer = 0;
function queue(key, delay = 1200){
  lsSave();
  if (!SYNC.ok) return;
  const due = Date.now() + delay, cur = Q.get(key);
  Q.set(key, cur ? Math.min(cur, due) : due);
  schedQ();
}
function schedQ(){ clearTimeout(qTimer); if (!Q.size || !SYNC.ok) return; const next = Math.min(...Q.values()); qTimer = setTimeout(runQ, Math.max(30, next - Date.now())); }
async function runQ(){
  if (qBusy || !SYNC.ok) return;
  qBusy = true;
  try {
    for (;;) {
      const now = Date.now();
      const due = [...Q.entries()].filter(([, t]) => t <= now).map(([k]) => k);
      if (!due.length) break;
      for (const k of due) {
        Q.delete(k);
        try { await writeKey(k); SYNC.at = Date.now(); if (SYNC.st !== 'ok') setSync('ok'); }
        catch (e) { writeErr(k, e); if (!SYNC.ok) break; }
      }
      if (!SYNC.ok) break;
    }
  } finally { qBusy = false; schedQ(); }
}
const mainRef = () => SYNC.db.doc(SYNC.base + '/main');
async function writeKey(k){
  if (k === 'main') return mainRef().set(clone(S));
  if (k === 'live') return SYNC.db.doc(SYNC.base + '/live').set(clone(LIVE));
  const i = k.indexOf('/'), t = k.slice(0, i), id = k.slice(i + 1);
  const col = mainRef().collection(t), obj = t === 'w' ? W[id] : D[id];
  return obj ? col.doc(id).set(clone(obj)) : col.doc(id).delete();
}
function writeErr(k, e){
  const c = e && e.code;
  if (c === 'unavailable' || c === 'resource_exhausted') { Q.set(k, Date.now() + 8000); setSync('retry'); }
  else if (c === 'quota_exceeded') { setSync('full'); toast('Tu guardado en la nube está lleno. Los datos siguen en este dispositivo.'); }
  else if (c === 'revoked' || c === 'not_granted' || c === 'capability_disabled' || c === 'capability_removed') { SYNC.ok = false; setSync('local'); }
  else setSync('err');
}
const touchS = () => { S.u = Date.now(); queue('main'); };
const saveW = w => { w.u = Date.now(); W[w.id] = w; queue('w/' + w.id); };
const saveD = d => { d.u = Date.now(); D[d.d] = d; queue('d/' + d.d, 1500); };
const touchLive = (delay = 2500) => { LIVE.u = Date.now(); queue('live', delay); };
function tomb(kind, id){ const a = S.del[kind]; if (!a.includes(id)) a.push(id); if (a.length > 300) a.splice(0, a.length - 300); }
const untomb = (kind, id) => { S.del[kind] = S.del[kind].filter(x => x !== id); };

function setSync(st){ SYNC.st = st; const el = $('#syncSt'); if (el) el.textContent = syncText(); }
function syncText(){
  return {loading: 'Conectando con tu cuenta…',
    ok: 'Guardado en tu cuenta de Claude: lo tienes igual en el móvil y en el ordenador.',
    local: 'Guardado solo en este navegador. Abre la app desde Claude para guardarla en tu cuenta.',
    full: 'Tu guardado en la nube está lleno: lo nuevo solo queda en este dispositivo.'}[SYNC.st]
    || 'No se ha podido conectar con tu cuenta. Todo queda guardado en este dispositivo y se sincroniza cuando vuelva la conexión.';
}
async function pull(){
  const m = mainRef();
  const all = Promise.all([m.get(), m.collection('w').get(), m.collection('d').get(), SYNC.db.doc(SYNC.base + '/live').get()]);
  let to;
  const tmo = new Promise((_, rej) => { to = setTimeout(() => rej({code: 'timeout'}), 12000); });
  try { return await Promise.race([all, tmo]); } finally { clearTimeout(to); }
}
function uni(a, b, key, dead){
  const m = new Map();
  for (const x of a || []) if (x && x[key] != null) m.set(x[key], x);
  for (const x of b || []) if (x && x[key] != null && !m.has(x[key])) m.set(x[key], x);
  return [...m.values()].filter(x => !dead.has(x[key]));
}
function mergeMain(l, r){
  const lNew = (l.u || 0) > (r.u || 0), nw = lNew ? l : r, ol = lNew ? r : l;
  if ((nw.wiped || 0) > (ol.u || 0)) return fixS(clone(nw));
  const o = fixS(clone(nw));
  for (const k in o.del) o.del[k] = [...new Set([...(nw.del?.[k] || []), ...(ol.del?.[k] || [])])].slice(-300);
  const dead = k => new Set(o.del[k]);
  if (nw.rout || ol.rout) o.rout = uni(nw.rout || [], ol.rout || [], 'id', dead('r'));
  o.cex = uni(nw.cex, ol.cex, 'id', dead('x'));
  o.foods = uni(nw.foods, ol.foods, 'id', dead('f'));
  o.mrec = uni(nw.mrec, ol.mrec, 'id', dead('m'));
  o.act = uni(nw.act, ol.act, 'id', dead('a')).sort((a, b) => (b.t || 0) - (a.t || 0));
  o.med = uni(nw.med, ol.med, 'd', new Set()).sort((a, b) => a.d < b.d ? -1 : 1);
  o.bw = uni(nw.bw, ol.bw, 'd', dead('b')).sort((a, b) => a.d < b.d ? -1 : 1);
  o.exm = {...(ol.exm || {}), ...(nw.exm || {})};
  o.lastG = {...(ol.lastG || {}), ...(nw.lastG || {})};
  o.tkm = {...(ol.tkm || {}), ...(nw.tkm || {})};
  return o;
}
function merge([m, ws, dd, lv]){
  if (m.exists) {
    const r = fixS(clone(m.data()));
    S = mergeMain(S, r);
    if (JSON.stringify(S) !== JSON.stringify(r)) queue('main', 400);
  } else if (S.u) queue('main', 400);
  const dw = new Set(S.del.w), ddd = new Set(S.del.d), seen = new Set(), seenD = new Set();
  for (const doc of ws.docs) {
    seen.add(doc.id);
    if (dw.has(doc.id)) { delete W[doc.id]; queue('w/' + doc.id, 400); continue; }
    const x = doc.data(), l = W[doc.id];
    if (!l || (l.u || 0) < (x.u || 0)) W[doc.id] = clone(x); else if ((l.u || 0) > (x.u || 0)) queue('w/' + doc.id, 600);
  }
  for (const id in W) if (!seen.has(id)) { if (dw.has(id)) delete W[id]; else queue('w/' + id, 600); }
  for (const doc of dd.docs) {
    seenD.add(doc.id);
    if (ddd.has(doc.id)) { delete D[doc.id]; queue('d/' + doc.id, 400); continue; }
    const x = doc.data(), l = D[doc.id];
    if (!l || (l.u || 0) < (x.u || 0)) D[doc.id] = clone(x); else if ((l.u || 0) > (x.u || 0)) queue('d/' + doc.id, 600);
  }
  for (const id in D) if (!seenD.has(id)) queue('d/' + id, 600);
  if (lv.exists) {
    const x = lv.data();
    if ((x.u || 0) > (LIVE.u || 0)) LIVE = {u: x.u, w: x.w || null, rest: x.rest || null};
    else if ((LIVE.u || 0) > (x.u || 0)) queue('live', 600);
  } else if (LIVE.u) queue('live', 600);
  lsSave();
}
async function dbInit(){
  const c = window.claude;
  if (!c || typeof c.use !== 'function') { setSync('local'); return afterSync(); }
  setSync('loading');
  try {
    const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
    const id = db && user ? await user.id() : null;
    if (!id) { setSync('local'); return afterSync(); }
    SYNC.db = db; SYNC.base = 'data/users/' + id;
    await syncNow();
  } catch (e) { setSync('local'); }
  afterSync();
}
async function syncNow(){
  try {
    const res = await pull();
    SYNC.ok = true; merge(res); SYNC.at = Date.now(); SYNC.tries = 0; setSync('ok'); schedQ();
  } catch (e) {
    SYNC.ok = false; setSync(e && e.code === 'timeout' ? 'slow' : 'err');
    if (SYNC.tries++ < 6) setTimeout(() => { syncNow().then(afterSync); }, 15000 * SYNC.tries);
  }
}

/* ===== ejercicios y entrenos ===== */
/* TMPX: ejercicios de una rutina compartida que aún no has guardado */
const TMPX = {}, HASH0 = location.hash.slice(1);
const exGet = id => LIBM[id] || S.cex.find(e => e.id === id) || TMPX[id] || null;
const exName = id => (S.exm[id] && S.exm[id].nm) || (exGet(id) || {}).n || 'Ejercicio borrado';
const exType = id => (exGet(id) || {}).t || 'w';
const exInc = id => (S.exm[id] && S.exm[id].inc) || (exGet(id) || {}).inc || 2.5;
const exRest = id => { const m = S.exm[id]; if (m && m.rest != null) return m.rest; return exType(id) === 'c' ? 0 : S.set.rest; };
/* lo que se ve en las listas según el modo (gimnasio, calistenia o los dos); para buscar por id usa exGet */
const allEx = () => [...LIB, ...S.cex.filter(e => !e.gone)].filter(exVis);
const exm = id => S.exm[id] || (S.exm[id] = {});
const routines = () => S.rout === null ? VSTART : S.rout;
const starterRoutines = () => clone(VSTART);
const matR = () => { if (S.rout === null) S.rout = clone(VSTART); };
const wlist = () => Object.values(W).filter(w => w && w.start && Array.isArray(w.ex)).sort((a, b) => b.start - a.start);
function exSessions(id, excl){
  const out = [];
  for (const w of wlist()) { if (w.id === excl) continue; for (const e of w.ex) if (e.id === id && e.sets && e.sets.length) out.push({w, e}); }
  return out;
}
const lastSets = (id, excl) => { const s = exSessions(id, excl)[0]; return s ? s.e.sets : []; };
const prevOf = id => { if (!ED) return lastSets(id); ED.prev = ED.prev || {}; if (!ED.prev[id]) ED.prev[id] = ED.mode === 'edit' ? antesDe(id, ED.w) : lastSets(id, ED.w.id); return ED.prev[id]; };
const e1 = (kg, r) => (kg > 0 && r > 0) ? (r === 1 ? kg : kg * (1 + r / 30)) : 0;
const rmFor = (v, r, inc) => { const x = r === 1 ? v : v / (1 + r / 30); const st = inc || 2.5; return Math.round(x / st) * st; };
function bestOf(id, excl){
  const b = {kg: 0, e1: 0, set: null, r: 0, s: 0, km: 0, min: 0, n: 0};
  for (const {e} of exSessions(id, excl)) {
    b.n++;
    for (const s of e.sets) {
      if (s.t === 'w') continue;
      const kg = +s.kg || 0, r = +s.r || 0, v = e1(kg, r);
      if (v > b.e1) { b.e1 = v; b.set = s; }
      if (kg > b.kg) b.kg = kg;
      if (r > b.r) b.r = r;
      if ((+s.s || 0) > b.s) b.s = +s.s;
      if ((+s.km || 0) > b.km) b.km = +s.km;
      if ((+s.min || 0) > b.min) b.min = +s.min;
    }
  }
  return b;
}
const isDone = s => s.done !== false;
function wVol(w){
  let v = 0;
  for (const e of w.ex || []) {
    const t = exType(e.id); if (t !== 'w' && t !== 'bw') continue;
    const x = t === 'w' ? ladoX(e.id) : 1;
    for (const s of e.sets) if (isDone(s) && s.t !== 'w') { const kg = num(s.kg), r = num(s.r); if (kg > 0 && r > 0) v += kg * r * x; }
  }
  return v;
}
function wSets(w){ let n = 0; for (const e of w.ex || []) for (const s of e.sets) if (isDone(s) && s.t !== 'w') n++; return n; }
const wPRs = w => { let n = 0; for (const e of w.ex || []) for (const s of e.sets) if (s.pr) n++; return n; };
function fmtSet(s, t){
  const kg = num(s.kg), r = num(s.r);
  if (t === 't') return Number.isFinite(num(s.s)) ? `${n0(num(s.s))} s` : '—';
  if (t === 'c') { const a = []; if (Number.isFinite(num(s.min))) a.push(`${n1(num(s.min))} min`); if (Number.isFinite(num(s.km))) a.push(`${n2(num(s.km))} km`); return a.join(' · ') || '—'; }
  const rr = Number.isFinite(r) ? n0(r) : '?';
  if (t === 'bw') { const rx = num(s.rx); return (kg > 0 ? `+${n1(kg)} × ${rr}` : `× ${rr}`) + (rx > 0 ? ` (+${n0(rx)})` : ''); }
  if (t === 'as') return kg > 0 ? `−${n1(kg)} × ${rr}` : `× ${rr}`;
  return Number.isFinite(kg) ? `${n1(kg)} × ${rr}` : `× ${rr}`;
}
function setsLine(sets, t){
  const work = sets.filter(s => s.t !== 'w'); if (!work.length) return '';
  if (t === 'w') { const kgs = [...new Set(work.map(s => +s.kg || 0))]; if (kgs.length === 1) return `${n1(kgs[0])} kg × ${work.map(s => n0(+s.r || 0)).join(', ')}`; }
  return work.map(s => fmtSet(s, t)).join(', ');
}
const parseRange = s => { const m = String(s || '').match(/(\d+)\s*[-–a]\s*(\d+)/); if (m) return [+m[1], +m[2]]; const k = String(s || '').match(/^\s*(\d+)\s*$/); return k ? [+k[1], +k[1]] : null; };
function validSet(s, t){ if (!(num(s[REQ[t]]) > 0)) return false; if (t === 'w' && !Number.isFinite(num(s.kg))) return false; return true; }
function weekInfo(){
  const m = monday(), t = ds(), byDay = {}, days = [];
  for (const w of wlist()) { const k = ds(new Date(w.start)); (byDay[k] = byDay[k] || []).push(w); }
  let count = 0, vol = 0, reps = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(m); d.setDate(m.getDate() + i); const k = ds(d), ws = byDay[k] || [];
    count += ws.length; vol += ws.reduce((a, w) => a + wVol(w), 0); reps += ws.reduce((a, w) => a + wReps(w), 0);
    days.push({k, l: DL1[d.getDay()], n: d.getDate(), has: ws.length > 0, act: (q => q ? (q.k === 'mov' ? 'movi' : 'act') : '')((S.act || []).find(a => a.d === k)), today: k === t, fut: k > t});
  }
  const wk = new Set(wlist().map(w => ds(monday(new Date(w.start)))));
  let streak = 0; const cur = new Date(m); if (!wk.has(ds(cur))) cur.setDate(cur.getDate() - 7);
  while (wk.has(ds(cur))) { streak++; cur.setDate(cur.getDate() - 7); }
  return {days, count, vol, reps, streak};
}

/* ===== alimentos: valoración propia ===== */
function rate(f){
  const per = f.l ? '100 ml' : '100 g';
  if (f.x) return {v: 'r', sc: -9, good: [], bad: ['Lleva alcohol'], info: []};
  let sc = 0, p;
  const good = [], bad = [], info = [];
  const nova = [1, 2, 3, 4].includes(+f.nova) ? +f.nova : 3;
  sc += {1: 3, 2: 1, 3: 1, 4: -2}[nova];
  (nova === 1 ? good : nova === 4 ? bad : info).push(NOVA[nova]);
  if (f.a) {
    const s = +f.s || 0;
    p = f.l ? (s > 8 ? -3 : s > 5 ? -2 : s > 2.5 ? -1 : 0) : (s > 50 ? -4 : s > 22.5 ? -3 : s > 12.5 ? -2 : s > 5 ? -1 : 0);
    if (p) { sc += p; bad.push(`Azúcares libres: ${n1(s)} g por ${per}`); }
  }
  const fat = +f.f || 0, sf = +f.sf || 0;
  if (fat >= 30) { const r = sf / fat; p = r > 0.4 ? -2 : r > 0.25 ? -1 : 0; } else p = sf > 10 ? -3 : sf > 5 ? -2 : sf > 2.5 ? -1 : 0;
  if (p) { sc += p; bad.push(`Grasa saturada: ${n1(sf)} g por ${per}`); }
  const sa = +f.sa || 0;
  p = sa > 5 ? -3 : sa > 2 ? -2 : sa > 1.2 ? -1 : 0;
  if (p) { sc += p; bad.push(`Sal: ${n1(sa)} g por ${per}`); }
  if (f.F) { sc -= 2; bad.push('Frito o rebozado'); }
  if (Array.isArray(f.ad) && f.ad.length) {
    const hi = [], mo = [];
    for (const c of f.ad) { const a = addInfo(c); if (a.lv === 2) hi.push(a.c); else if (a.lv === 1) mo.push(a.c); }
    p = Math.min(3, hi.length * 1.5 + mo.length * 0.5);
    if (p) sc -= p;
    if (hi.length) bad.push(`Aditivos mejor evitarlos: ${hi.join(', ')}`);
    if (mo.length) (hi.length ? bad : info).push(`Aditivos con moderación: ${mo.join(', ')}`);
  }
  const k = Math.max(+f.k || 0, 1), pr = +f.p || 0, dens = pr * 100 / k;
  if (pr >= 5 && dens >= 10) { sc += 2; good.push(`Muy proteico: ${n1(pr)} g por ${per}`); }
  else if (pr >= 3 && dens >= 6) { sc += 1; good.push(`Buena proteína: ${n1(pr)} g por ${per}`); }
  const fi = +f.fi || 0;
  if (fi >= 6) { sc += 2; good.push(`Mucha fibra: ${n1(fi)} g por ${per}`); } else if (fi >= 3) { sc += 1; good.push(`Fibra: ${n1(fi)} g por ${per}`); }
  if (fat >= 8 && sf / fat <= 0.25 && (nova <= 2 || f.cat === 'pescado' || f.cat === 'fseco')) { sc += 2; good.push('Grasas sobre todo insaturadas (cardiosaludables)'); }
  if (['fruta', 'verdura', 'legumbre'].includes(f.cat) && nova <= 3) { sc += 2; good.push({fruta: 'Fruta', verdura: 'Verdura u hortaliza', legumbre: 'Legumbre'}[f.cat]); }
  if (!f.l && k >= 400) info.push('Muy calórico: eso no lo hace malo, pero cuida la ración');
  return {v: sc >= 3 ? 'g' : sc >= -2 ? 'a' : 'r', sc, good, bad, info};
}
const foodById = id => FOODM[id] || S.foods.find(f => f.id === id) || null;
const scale = (f, g) => { const k = (+g || 0) / 100; return {k: f.k * k, p: f.p * k, c: f.c * k, f: f.f * k, s: f.s * k, fi: f.fi * k, sa: f.sa * k, sf: f.sf * k}; };
const snap = f => ({k: +f.k || 0, p: +f.p || 0, c: +f.c || 0, s: +f.s || 0, fi: +f.fi || 0, f: +f.f || 0, sf: +f.sf || 0, sa: +f.sa || 0, nova: +f.nova || 3, a: f.a ? 1 : 0, l: f.l ? 1 : 0, x: f.x ? 1 : 0, F: f.F ? 1 : 0, cat: f.cat || 'plato', ...(Array.isArray(f.ad) ? {ad: f.ad.slice(0, 40)} : {})});
const unitOf = f => f.l ? 'ml' : 'g';
function saveFood(f){
  const i = S.foods.findIndex(x => x.id === f.id || (norm(x.n) === norm(f.n) && x.src === f.src));
  if (i >= 0) { f.id = S.foods[i].id; S.foods[i] = f; } else S.foods.unshift(f);
  if (S.foods.length > 400) S.foods.length = 400;
  untomb('f', f.id); touchS();
  return f;
}
function foodSearch(q){
  const tk = toks(q); if (!tk.length) return [];
  const res = [];
  for (const f of [...S.foods, ...FOODS]) {
    const nn = norm(f.n);
    if (tk.every(t => nn.includes(t))) res.push([(nn.startsWith(tk[0]) ? 0 : 1) - (f.src !== 'db' ? 0.5 : 0), f]);
  }
  res.sort((a, b) => a[0] - b[0] || a[1].n.length - b[1].n.length);
  const al = typeof TXA === 'object' ? (TXA[txStem(q)] || [''])[0].split('/').map(i => FOODM[i]).filter(Boolean) : [];
  return [...new Set([...al, ...res.slice(0, 40).map(x => x[1])])];
}
const NV = {date: ds()};
const dayObj = d => D[d] || {d, m: {}, cr: null, wa: 0, u: 0};
function ensureDay(d){
  const x = D[d] || (D[d] = {d, m: {}, cr: null, wa: 0, u: 0});
  x.m = x.m || {};
  for (const [k] of MEALS) if (!Array.isArray(x.m[k])) x.m[k] = [];
  return x;
}
function dayTot(day){
  const t = {k: 0, p: 0, c: 0, f: 0, s: 0, fi: 0, sa: 0, q: {g: 0, a: 0, r: 0}};
  for (const [mk] of MEALS) for (const e of (day && day.m && day.m[mk]) || []) {
    const v = scale(e.f, e.g);
    t.k += v.k; t.p += v.p; t.c += v.c; t.f += v.f; t.s += v.s; t.fi += v.fi; t.sa += v.sa; t.q[rate(e.f).v] += v.k;
  }
  return t;
}
const defMeal = () => { const h = new Date().getHours(); return h < 11 ? 'des' : h < 16 ? 'com' : h < 19 ? 'mer' : h < 23 ? 'cen' : 'otr'; };
const lastBw = () => S.bw.length ? S.bw[S.bw.length - 1].kg : '';
function creaStreak(){ let n = 0, d = ds(); if (!D[d]?.cr) d = addD(d, -1); while (D[d]?.cr) { n++; d = addD(d, -1); } return n; }
/* ===== calorías y macros (como la calculadora de FitGeneration) =====
   Gasto diario = metabolismo basal × actividad. Basal: Mifflin-St Jeor (Harris-Benedict revisada);
   si sabes tu % de grasa, Tinsley (284 + 25,9 × masa libre de grasa), más fiable si entrenas.
   Objetivo: superávit de +10 a +25 % para ganar músculo, déficit de −10 a −40 % para perder grasa.
   Proteína y grasas por kg de peso; el resto, hidratos. */
const intOf = p => { const list = INTS[p.obj] || []; return list.find(x => x[0] === p.int) || list.find(x => x[0] === INT0[p.obj]) || null; };
function calcGoals(){
  const p = S.prof, a = num(p.age), h = num(p.h), kg = num(p.kg) || num(lastBw()), bf = num(p.bf);
  if (!(a > 0 && h > 0 && kg > 0)) return null;
  const ffm = bf >= 3 && bf <= 60 ? kg * (1 - bf / 100) : 0;
  const bmr = ffm ? 284 + 25.9 * ffm : 10 * kg + 6.25 * h - 5 * a + (p.sex === 'm' ? -161 : 5);
  const real = +p.tdr > 900 ? +p.tdr : 0, tdee = real || bmr * (+p.act || 1.55), it = intOf(p), adj = it ? it[2] : 0;
  const k = Math.round(tdee * (1 + adj) / 10) * 10;
  const pg = Math.round(kg * ({vol: 2, def: 2, mant: 1.8}[p.obj] || 1.8));
  const fg = Math.max(Math.round(kg * ({vol: 1, def: 0.8, mant: 0.9}[p.obj] || 0.9)), Math.round(k * 0.2 / 9));
  return {bmr: Math.round(bmr), tdee: Math.round(tdee), k, p: pg, f: fg, c: Math.max(0, Math.round((k - pg * 4 - fg * 9) / 4)), adj, tins: !!ffm, kg, real};
}
/* si el objetivo es el calculado, se recalcula solo al cambiar el peso o el perfil */
function autoGoals(){ if (S.goal.src !== 'auto') return false; const g = calcGoals(); if (!g) return false; S.goal = {k: g.k, p: g.p, c: g.c, f: g.f, src: 'auto'}; return true; }

function bwToday(kg){
  kg = Math.round(kg * 10) / 10; if (!(kg > 20 && kg < 400)) return;
  const d = ds(), i = S.bw.findIndex(x => x.d === d), last = S.bw[S.bw.length - 1];
  if (i < 0 && last && Math.abs(last.kg - kg) < 0.05) return;
  if (i >= 0) S.bw[i].kg = kg; else { S.bw.push({d, kg}); S.bw.sort((a, b) => a.d < b.d ? -1 : 1); }
}
/* ===== unidades: métricas o imperiales (peso corporal y estatura) ===== */
const IMP = () => S.set.units === 'imp';
const LB = 2.20462;
const wU = () => IMP() ? 'lb' : 'kg';
const wTo = kg => IMP() ? kg * LB : kg;
const wFrom = v => IMP() ? v / LB : v;
const cmFtIn = cm => { const t = cm / 2.54; let f = Math.floor(t / 12), i = Math.round(t - f * 12); if (i === 12) { f++; i = 0; } return [f, i]; };
const hTxt = cm => { if (!(cm > 0)) return '—'; if (!IMP()) return `${n0(cm)} cm`; const [f, i] = cmFtIn(cm); return `${f} ft ${i} in`; };
const wTxt = kg => kg > 0 ? `${n1(wTo(kg))} ${wU()}` : '—';

/* ===== cronómetro de descanso ===== */
let AC = null, BEEPS = [], SCHED = false;
function audioOn(){
  try {
    if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; AC = new C(); }
    if (AC.state === 'suspended') AC.resume().catch(() => {});
  } catch (e) { /* sin audio */ }
}
function tone(t, f, d){
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = 'triangle'; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + 0.03);
  return o;
}
function beepOff(){ for (const o of BEEPS) { try { o.stop(); } catch (e) { /* ya parado */ } } BEEPS = []; }
function beepAt(sec){
  beepOff();
  if (!AC || !S.set.sound) return false;
  try { const t0 = AC.currentTime + Math.max(0.03, sec); BEEPS = [tone(t0, 880, 0.18), tone(t0 + 0.3, 880, 0.18), tone(t0 + 0.6, 1320, 0.45)]; return AC.state === 'running'; }
  catch (e) { return false; }
}
const R = () => LIVE.rest;
function restStart(sec, lab){
  audioOn();
  sec = clamp(Math.round(sec), 1, 3600);
  LIVE.rest = {end: Date.now() + sec * 1000, total: sec, lab: lab || '', fired: false};
  SCHED = beepAt(sec); touchLive(1500); restUI();
}
function restAdj(d){
  const r = R(); if (!r || r.fired) return;
  audioOn();
  r.end += d * 1000; r.total = Math.max(1, r.total + d);
  const left = (r.end - Date.now()) / 1000;
  if (left <= 0) { restFire(); return; }
  SCHED = beepAt(left); touchLive(1500); restTick();
}
function restStop(){ beepOff(); SCHED = false; LIVE.rest = null; touchLive(1500); restUI(); }
function restFire(){
  const r = R(); if (!r || r.fired) return;
  r.fired = true; r.firedAt = Date.now();
  if (!SCHED || !AC || AC.state !== 'running') { audioOn(); beepAt(0); }
  SCHED = false;
  if (S.set.vib) { try { navigator.vibrate && navigator.vibrate([250, 120, 250, 120, 450]); } catch (e) { /* sin vibración */ } }
  touchLive(1500); restUI();
}
function restTick(){
  const r = R(), now = Date.now();
  const left = r ? Math.max(0, Math.ceil((r.end - now) / 1000)) : 0;
  const frac = r ? (r.fired ? 1 : clamp((r.end - now) / 1000 / r.total, 0, 1)) : 1;
  for (const el of $$('[data-rest-time]')) el.textContent = r ? (r.fired ? '0:00' : mmss(left)) : mmss(+el.dataset.idle || S.set.rest);
  for (const el of $$('[data-rest-arc]')) el.setAttribute('stroke-dashoffset', (100 * (1 - frac)).toFixed(2));
  for (const el of $$('[data-rest-bar]')) el.style.width = (frac * 100).toFixed(1) + '%';
}
function tick(){
  const r = R(), now = Date.now();
  if (r) {
    if (!r.fired && now >= r.end) restFire();
    else if (r.fired && now - (r.firedAt || r.end) > 9000) { LIVE.rest = null; touchLive(1500); restUI(); }
  }
  restTick();
  if (LIVE.w) for (const el of $$('[data-wk-time]')) el.textContent = hms((now - LIVE.w.start) / 1000);
}
function plateSVG(){
  const r = R(), now = Date.now();
  const left = r ? Math.max(0, (r.end - now) / 1000) : 0;
  const frac = r ? (r.fired ? 1 : clamp(left / r.total, 0, 1)) : 1;
  const txt = r ? (r.fired ? '0:00' : mmss(Math.ceil(left))) : mmss(S.set.rest);
  return `<svg class="plate${r && r.fired ? ' done' : ''}" viewBox="0 0 200 200" role="img" aria-label="Cronómetro de descanso"><circle cx="100" cy="100" r="98" class="p-rim"/><circle cx="100" cy="100" r="85" class="p-face"/><circle cx="100" cy="100" r="91.5" class="p-trk"/><circle cx="100" cy="100" r="91.5" class="p-arc" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${(100 * (1 - frac)).toFixed(2)}" transform="rotate(-90 100 100)" data-rest-arc/><circle cx="100" cy="100" r="60" class="p-ring"/><circle cx="100" cy="100" r="17" class="p-hub"/><circle cx="100" cy="100" r="9" class="p-hole"/><text x="100" y="77" text-anchor="middle" class="p-time" data-rest-time data-idle="${S.set.rest}">${txt}</text><text x="100" y="150" text-anchor="middle" class="p-lab">${r ? (r.fired ? 'TERMINADO' : 'DESCANSO') : 'LISTO'}</text></svg>`;
}
function plateCardInner(){
  const r = R();
  let c;
  if (r && r.fired) c = `<p class="tl">¡Descanso terminado!</p><button class="btn pri" data-a="restStop">A por la siguiente serie</button>`;
  else if (r) c = `<p class="tl">${r.lab ? esc(r.lab) : 'Descansando'}</p><div class="presets"><button class="preset" data-a="restAdj" data-d="-15">−15</button><button class="preset" data-a="restAdj" data-d="15">+15</button><button class="preset" data-a="restStop">Saltar</button></div>`;
  else c = `<p class="tl">Elige el descanso</p><div class="presets">${[45, 60, 90, 120, 180].map(s => `<button class="preset" data-a="restGo" data-s="${s}">${mmss(s)}</button>`).join('')}</div><button class="link" data-a="bigTimer">${ic('timer')} En grande o tiempo a medida</button>`;
  return `${plateSVG()}<div class="tctl">${c}</div>`;
}
function renderRestBar(){
  const el = $('#restBar'); if (!el) return;
  const r = R();
  el.className = 'restbar' + (r ? ' on' : '') + (r && r.fired ? ' fin' : '');
  if (!r) { el.innerHTML = ''; return; }
  const left = Math.max(0, Math.ceil((r.end - Date.now()) / 1000));
  el.innerHTML = `<div class="rb"><button class="rbt" data-a="bigTimer"><span>${r.fired ? '¡Descanso terminado!' : 'Descanso' + (r.lab ? ' · ' + esc(r.lab) : '')}</span><b data-rest-time>${r.fired ? '0:00' : mmss(left)}</b></button>${r.fired ? `<button class="rbb" data-a="restStop">Vale</button>` : `<button class="rbb" data-a="restAdj" data-d="-15" aria-label="Quitar 15 segundos">−15</button><button class="rbb" data-a="restAdj" data-d="15" aria-label="Añadir 15 segundos">+15</button><button class="rbb" data-a="restStop">Saltar</button>`}</div>${r.fired ? '' : `<div class="rb"><div class="rprog"><i data-rest-bar style="width:${(clamp((r.end - Date.now()) / 1000 / r.total, 0, 1) * 100).toFixed(1)}%"></i></div></div>`}`;
}
function renderMini(){
  const el = $('#mini'), r = R(), wkOpen = !$('#wk').hidden;
  const show = !wkOpen && !!(LIVE.w || r);
  el.hidden = !show; document.body.classList.toggle('hasmini', show);
  if (!show) { el.innerHTML = ''; return; }
  const left = r ? Math.max(0, Math.ceil((r.end - Date.now()) / 1000)) : 0;
  el.innerHTML = `<div class="mb${r && r.fired ? ' fin' : ''}">${LIVE.w ? `<button class="mbt" data-a="wOpen"><b>${esc(LIVE.w.n)}</b><span>En curso · <span data-wk-time>${hms((Date.now() - LIVE.w.start) / 1000)}</span></span></button>` : `<button class="mbt" data-a="bigTimer"><b>Cronómetro</b><span>${r && r.fired ? 'Terminado' : 'Descansando'}</span></button>`}${r ? `<button class="mbr" data-a="bigTimer"><span>${r.fired ? '¡Listo!' : 'Descanso'}</span><b data-rest-time>${r.fired ? '0:00' : mmss(left)}</b></button><button class="rbb" data-a="restStop">${r.fired ? 'Vale' : 'Saltar'}</button>` : ''}${LIVE.w ? `<button class="btn pri sm" data-a="wOpen">Abrir</button>` : ''}</div>`;
}
function restUI(){
  renderRestBar(); renderMini();
  const pc = $('#plateCard'); if (pc) pc.innerHTML = plateCardInner();
  const bt = SH.find(x => x.kind === 'timer'); if (bt) renderSheet(bt);
}
let WL = null;
async function wakeOn(){
  if (!S.set.wake || !navigator.wakeLock || WL) return;
  try { WL = await navigator.wakeLock.request('screen'); WL.addEventListener && WL.addEventListener('release', () => { WL = null; }); } catch (e) { WL = null; }
}
function wakeOff(){ try { WL && WL.release(); } catch (e) { /* nada */ } WL = null; }

/* ===== hojas, menús, avisos ===== */
const SH = [];
const lock = () => document.documentElement.classList.add('lock');
const unlock = () => { if (!SH.length && $('#wk').hidden) document.documentElement.classList.remove('lock'); };
function openSheet(o){
  o.el = document.createElement('div'); o.el.className = 'sw';
  o.el.innerHTML = `<div class="scrim" data-a="shClose"></div><div class="sheet ${o.cls || ''}" role="dialog" aria-modal="true"><div class="grab"></div><div class="shh"></div><div class="shb"></div><div class="shf"></div></div>`;
  $('#sheets').append(o.el); SH.push(o); renderSheet(o); lock(); if (typeof atrPon === 'function') atrPon();
  requestAnimationFrame(() => o.el.classList.add('open'));
  const af = o.el.querySelector('[autofocus]'); if (af) { try { af.focus({preventScroll: true}); } catch (e) { /* nada */ } }
  return o;
}
function renderSheet(o){
  if (!o || !o.el) return;
  const r = o.render(o), parts = typeof r === 'string' ? {b: r} : r;
  const sh = $('.shh', o.el), sb = $('.shb', o.el), sf = $('.shf', o.el), st = sb.scrollTop;
  sh.innerHTML = parts.h || ''; sh.hidden = !parts.h;
  sb.innerHTML = parts.b || '';
  sf.innerHTML = parts.f || ''; sf.hidden = !parts.f;
  sb.scrollTop = st; observeFigs();
  if (typeof anScan === 'function') anScan(o.el);
}
function closeSheet(o = SH[SH.length - 1]){
  if (typeof GU !== 'undefined' && GU && o && o.el && o.el.contains(GU.el)) guiCierra();
  if (!o) return;
  const i = SH.indexOf(o); if (i >= 0) SH.splice(i, 1);
  o.el.remove(); unlock();
  if (o.onClose) o.onClose(o);
  if (typeof anScan === 'function') anScan();
  if (typeof atrQuita === 'function') { if (o.kind === 'ex' || o.kind === 'cook') vozPara(); atrQuita(); }
}
function closeAll(){ while (SH.length) closeSheet(); }
const xBtn = `<button class="icb" data-a="shClose" aria-label="Cerrar">${ic('x')}</button>`;
function menu(title, items){
  openSheet({cls: 'narrow', items, render: o => ({h: `<h2>${esc(title)}</h2>${xBtn}`,
    b: `<div class="menu">${o.items.map((it, i) => `<button class="mi${it.danger ? ' danger' : ''}" data-a="miPick" data-i="${i}">${it.ic ? ic(it.ic) : ''}<span style="flex:1">${esc(it.l)}</span>${it.on ? ic('check') : ''}</button>`).join('')}</div>`})});
}
function ask({t, m = '', ok = 'Aceptar', danger = false}){
  return new Promise(res => {
    let done = false;
    openSheet({cls: 'narrow', yes: () => { done = true; res(true); }, onClose: () => { if (!done) { done = true; res(false); } },
      render: () => ({h: `<h2>${esc(t)}</h2>`, b: m ? `<p>${esc(m)}</p>` : '', f: `<button class="btn sec" data-a="askNo">Cancelar</button><button class="btn ${danger ? 'dng' : 'pri'}" data-a="askYes">${esc(ok)}</button>`})});
  });
}
let toastT = 0, toastUndo = null;
function toast(msg, undo){
  const el = $('#toast'); toastUndo = undo || null;
  el.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button data-a="undo">Deshacer</button>' : ''}`;
  el.classList.add('on');
  el.classList.toggle('up', (!$('#wk').hidden && !!R()) || !$('#mini').hidden);
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), undo ? 6000 : 3200);
}

/* ===== gráficas ===== */
const CH = new Map();
const RO = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(ents => { for (const en of ents) drawFig(en.target); }) : null;
function observeFigs(){ if (!RO) { $$('.fig[data-ch]').forEach(drawFig); return; } RO.disconnect(); $$('.fig[data-ch]').forEach(f => RO.observe(f)); }
function ticks(a, b, n){
  const span = b - a || 1, st0 = span / n, mag = 10 ** Math.floor(Math.log10(st0)), f = st0 / mag;
  const step = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * mag, out = [];
  for (let v = Math.ceil(a / step) * step; v <= b + 1e-9; v += step) out.push(+v.toFixed(6));
  return out.length ? out : [a, b];
}
function drawFig(el){
  const sp = CH.get(el.dataset.ch), svg = $('svg', el);
  if (!sp || !svg) return;
  const W0 = el.clientWidth, H0 = el.clientHeight; if (W0 < 40 || H0 < 40) return;
  const pts = sp.pts; if (!pts.length) { svg.innerHTML = ''; return; }
  const narrow = W0 < 520, m = {l: 44, r: narrow ? 52 : 70, t: 16, b: 30};
  let x0 = Math.min(...pts.map(p => p.x)), x1 = Math.max(...pts.map(p => p.x));
  if (x0 === x1) { x0 -= 864e5; x1 += 864e5; }
  let y0 = Math.min(...pts.map(p => p.y)), y1 = Math.max(...pts.map(p => p.y));
  if (y0 === y1) { y0 -= 1; y1 += 1; }
  const padY = (y1 - y0) * 0.15; y0 -= padY; y1 += padY;
  const tk = ticks(y0, y1, narrow ? 3 : 4); y0 = Math.min(y0, tk[0]); y1 = Math.max(y1, tk[tk.length - 1]);
  const X = x => m.l + (x - x0) / (x1 - x0) * (W0 - m.l - m.r), Y = y => m.t + (1 - (y - y0) / (y1 - y0)) * (H0 - m.t - m.b);
  let s = '';
  for (const t of tk) { const yy = Y(t).toFixed(1); s += `<line class="grid" x1="${m.l}" x2="${W0 - m.r}" y1="${yy}" y2="${yy}"/><text x="${m.l - 8}" y="${(+yy + 4).toFixed(1)}" text-anchor="end">${esc(n1(t))}</text>`; }
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join('');
  const fl = pts[0], la = pts[pts.length - 1];
  s += `<path class="ar" d="${d}L${X(la.x).toFixed(1)},${H0 - m.b}L${X(fl.x).toFixed(1)},${H0 - m.b}Z"/><path class="ln" d="${d}"/>`;
  if (pts.length <= 40) s += pts.map(p => `<circle class="dt" cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="4"/>`).join('');
  s += `<text class="lbl" x="${(X(la.x) + 9).toFixed(1)}" y="${(Y(la.y) + 5).toFixed(1)}">${esc(n1(la.y))}${!narrow && sp.unit ? ' ' + esc(sp.unit) : ''}</text>`;
  s += `<text x="${X(fl.x).toFixed(1)}" y="${H0 - 8}" text-anchor="start">${esc(fdd(new Date(fl.x)))}</text>`;
  if (pts.length > 1) s += `<text x="${X(la.x).toFixed(1)}" y="${H0 - 8}" text-anchor="end">${esc(fdd(new Date(la.x)))}</text>`;
  svg.setAttribute('viewBox', `0 0 ${W0} ${H0}`); svg.innerHTML = s;
}

/* ===== mapas musculares (dibujados aquí: silueta de frente y de espaldas) ===== */
const mir = d => d.replace(/(-?\d*\.?\d+),(-?\d*\.?\d+)/g, (m, x, y) => `${+(100 - +x).toFixed(2)},${y}`);
const BODY_L = [
  'M50,27 L44,27 Q36,28 31,31 Q26,33 25,40 L25,47 Q29,52 33,57 L35,74 Q36,86 36,96 L37,104 L50,106 Z',
  'M25,40 Q21,44 21,52 L21,64 Q22,67 26,67 L29,66 Q31,58 31,50 Q30,44 27,40 Z',
  'M21,66 Q18,76 19,92 L24,92 Q28,80 29,66 Z',
  'M18.5,92 Q16,99 19,103 Q23,104 24,99 L24,92 Z',
  'M37,104 Q34,120 37,142 L40,148 L48,148 Q50,128 49.5,108 L50,106 Z',
  'M40,148 Q37,166 40,186 L46,186 Q48,166 48,148 Z',
  'M40,186 L38,192 Q39,195 44,195 L47,194 L46,186 Z'
];
const MUF = {
  trap: 'M44.5,27.5 Q40,28.5 37,30.5 L45.5,31 Z',
  delt: 'M33,30 Q26,31 24,38 Q23,45 26,49 Q30,44 33,38 Q35,34 37,31 Z',
  pec: 'M37.5,32 Q44,31 49.5,33 L49.5,48 Q44,52 38,50 Q34,46 34,40 Q34,35 37.5,32 Z',
  bic: 'M25,50 Q23,56 24,62 Q26,65 28,64 Q30,58 30,52 Q29,48 27,48 Z',
  fore: 'M21.5,67 Q19.5,77 20.5,90 L23.5,90 Q26.5,79 28,67.5 Z',
  abs: 'M44.5,53 L49.5,53 L49.5,92 L45.5,92 Q43.5,74 44.5,53 Z',
  obl: 'M38,54 Q42,56 43,59 L44,88 Q40,86 38.5,80 Q36.5,66 38,54 Z',
  quad: 'M38.5,108 Q44,106 48.5,111 Q49,128 47,143 Q42,146 39.5,141 Q35.5,124 38.5,108 Z',
  add: 'M46.5,108.5 Q49,110 49.5,114 L49.5,130 Q47.5,124 46.5,108.5 Z',
  calf: 'M39.5,152 Q37.5,166 40.3,180 L42.3,180 Q41.3,166 42.3,152 Z',
  tib: 'M43.1,152 Q46,154 45.5,163 Q44.8,173 43.8,181 L42.9,181 Q42.3,166 43.1,152 Z'
};
const MUB = {
  lat: 'M35,36 Q41,40 46,47 Q47,60 46,72 Q40,78 37,77 Q34,60 34,42 Z',
  mid: 'M44,42 Q48,48 49.5,58 L49.5,68 Q46,66 45,60 Q44,52 44,42 Z',
  lumb: 'M45,74 L49.5,74 L49.5,100 L45,100 Q44,86 45,74 Z',
  glu: 'M37.5,101 Q44,98.5 49.5,102 L49.5,118 Q44,124 38.5,120 Q35.5,110 37.5,101 Z',
  ham: 'M38.5,124 Q44,126 48.5,123 Q49,136 47,146 Q42,148 39.5,144 Q36.5,134 38.5,124 Z',
  calf: 'M39.5,152 Q37.5,160 39.5,172 Q42,178 44,172 Q46,160 44,152 Z',
  tri: 'M25,50 Q23,56 24,62 Q26,65 28,64 Q30,58 30,52 Q29,48 27,48 Z',
  fore: MUF.fore,
  trap: 'M50,26 L45,27 Q39,29 35,31 Q42,34 46,40 L50,54 Z',
  deltp: MUF.delt
};
function bodySprite(){
  const two = d => `<path d="${d}"/><path d="${mir(d)}"/>`;
  const base = `<g fill="var(--sk)"><ellipse cx="50" cy="13" rx="8" ry="10"/><path d="M46,20 L54,20 L55,29 L45,29 Z"/>${BODY_L.map(two).join('')}</g>`;
  const mus = map => Object.keys(map).map(k => `<g fill="var(--${k},var(--mz))">${two(map[k])}</g>`).join('');
  const front = base + mus(MUF) + '<path d="M44.8,63 L55.2,63 M44.6,73 L55.4,73 M44.9,83 L55.1,83 M50,53 L50,92" stroke="var(--sk)" stroke-width="1" fill="none"/>';
  const back = base + mus(MUB) + '<path d="M50,56 L50,100" stroke="var(--sk)" stroke-width="1" fill="none"/>';
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><symbol id="bF" viewBox="0 0 100 200">${front}</symbol><symbol id="bB" viewBox="0 0 100 200">${back}</symbol></svg>`;
}
const VB = {full: '0 0 100 200', up: '14 22 72 88', low: '22 98 56 98'};
function bodySvg(view, st, vb = 'full', cls = ''){
  const css = Object.entries(st || {}).map(([m, c]) => `--${m}:${c}`).join(';');
  return `<svg class="bm${cls ? ' ' + cls : ''}" viewBox="${VB[vb] || vb}" aria-hidden="true" focusable="false" style="${css}"><use href="#b${view}" width="100" height="200"/></svg>`;
}
function exMus(id){ const x = exGet(id); if (!x) return {p: [], s: []}; if (x.p && x.p.length) return {p: x.p, s: x.s || []}; return {p: GMUS[x.g] || [], s: []}; }
const soft = c => `color-mix(in srgb, ${c} 40%, var(--mz))`;
function exStyle(id){
  const x = exGet(id) || {}, c = GCOL[x.g] || '#ffd60a', mu = exMus(id), st = {};
  for (const m of mu.s) st[m] = soft(c);
  for (const m of mu.p) st[m] = c;
  return {st, c, mu, g: x.g};
}
const pickView = ps => { let f = 0, b = 0; for (const m of ps || []) { if (FRONT_M.has(m)) f++; else if (BACK_M.has(m)) b++; } return b > f ? 'B' : 'F'; };
const vbFor = g => g === 'cardio' ? 'full' : LOWER_G.has(g) ? 'low' : 'up';
function exThumb(id, cls = ''){
  const {st, c, mu, g} = exStyle(id), k = typeof anKey === 'function' ? anKey(id) : null;
  /* foto del ejercicio en 3D; en los tuyos, solo si trabaja los mismos músculos que el de la foto */
  const f = k && (k === id || (exGet(id) || {}).like || exMus(k).p.some(m => mu.p.includes(m))) ? anMini(id) : '';
  return `<span class="thumb${f ? ' foto' : ''}${cls ? ' ' + cls : ''}" style="--gc:${c}">${f || bodySvg(pickView(mu.p), st, vbFor(g))}</span>`;
}
const groupStyle = g => { const st = {}; for (const m of GMUS[g] || []) st[m] = GCOL[g]; return st; };
const allStyle = () => { const st = {}; for (const [g] of GROUPS) if (g !== 'cardio') for (const m of GMUS[g]) if (!st[m]) st[m] = GCOL[g]; return st; };
function routineStyle(r){
  const st = {};
  for (const e of r.ex || []) { const x = exGet(e.id); if (!x) continue; for (const m of exMus(e.id).p) if (!st[m]) st[m] = GCOL[x.g]; }
  return st;
}
function routineGroups(r){ const out = []; for (const e of r.ex || []) { const g = (exGet(e.id) || {}).g; if (g && !out.includes(g)) out.push(g); } return out; }
const gchip = g => `<span class="gchip" style="--gc:${GCOL[g] || '#a7b1c2'}"><i></i>${esc(GN[g] || 'Otros')}</span>`;
const GENTIPS = {
  maq: ['Ajusta asiento y respaldo para que el eje de la máquina coincida con tu articulación.', 'Controla la bajada (2-3 segundos) y no bloquees las articulaciones arriba.'],
  pol: ['Coloca la polea a la altura adecuada y sepárate lo justo para que el cable no pierda tensión.', 'Mueve solo la articulación que trabaja; el resto del cuerpo, quieto.'],
  bar: ['Calienta con 1 o 2 series ligeras antes de las de trabajo.', 'Espalda neutra y peso controlado en todo el recorrido.'],
  man: ['Elige un peso que puedas controlar en todo el recorrido.', 'Baja despacio y sin balanceos.'],
  mp: ['Ajusta los seguros a la altura adecuada antes de empezar.', 'Controla la bajada y no bloquees las articulaciones.'],
  pc: ['Prioriza la técnica y el recorrido completo antes de añadir lastre.'],
  car: ['Empieza 5 minutos suave y sube la intensidad poco a poco.', 'Apunta los minutos y, si la máquina lo da, los kilómetros.']
};
const exTips = id => { const t = TIPS[id]; if (t) return t.split('|'); return GENTIPS[(exGet(id) || {}).eq] || []; };

/* ===== rotación de rutinas ===== */
const planList = () => routinesV().filter(r => r.plan);
function nextRoutine(){
  const all = routinesV(), pl = planList();
  if (!pl.length) return all[0] || null;
  const ids = pl.map(r => r.id), last = wlist().find(w => w.rid && ids.includes(w.rid));
  return last ? pl[(ids.indexOf(last.rid) + 1) % pl.length] : pl[0];
}
const estMin = r => Math.max(5, Math.round((r.ex || []).reduce((a, e) => a + (+e.sets || 0) * ((+e.rest || 90) + 45), 0) / 300) * 5);
function migrate(){
  if ((S.v || 1) >= 2) return false;
  if (S.rout !== null) {
    const sig = r => r.n + '|' + (r.ex || []).map(e => [e.id, e.sets, e.reps, e.rest].join(':')).join(',');
    const old = new Set((G.oldStarters || []).map(r => sig({n: r.n, ex: r.ex.map(([id, sets, reps, rest]) => ({id, sets, reps, rest}))})));
    const keep = [];
    for (const r of S.rout) { if (old.has(sig(r))) tomb('r', r.id); else keep.push(r); }
    const dead = new Set(S.del.r);
    S.rout = [...clone(VSTART).filter(n => !keep.some(k => k.id === n.id) && !dead.has(n.id)), ...keep];
  }
  S.v = 2; touchS();
  return true;
}
function jumpTo(id){ setTimeout(() => { const el = document.getElementById(id); if (el) el.scrollIntoView({behavior: 'smooth', block: 'start'}); }, 80); }

/* ===== vistas ===== */
let VIEW = 'entreno';
const TITLES = {entreno: 'Entreno', maquinas: 'Máquinas', progreso: 'Progreso', nutricion: 'Nutrición', ajustes: 'Ajustes'};
function render(){
  modeApply();
  const fn = VIEWS[VIEW] || VIEWS.entreno;
  $('#ttl').textContent = TITLES[VIEW] || 'Entreno';
  $$('.tabs [data-v]').forEach(b => b.setAttribute('aria-current', b.dataset.v === VIEW ? 'page' : 'false'));
  const v = $('#view');
  try { v.innerHTML = fn(); } catch (e) { console.error(e); v.innerHTML = '<p class="err">Algo ha fallado al mostrar esta sección. Recarga la página.</p>'; }
  observeFigs(); renderMini();
  if (typeof anScan === 'function') anScan();
}
function go(v){
  if (!VIEWS[v]) v = 'entreno';
  VIEW = v; render(); window.scrollTo(0, 0);
  if (location.hash.slice(1) !== v) { try { location.hash = v; } catch (e) { /* sin hash */ } }
}
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (VIEWS[h] && h !== VIEW) { VIEW = h; render(); window.scrollTo(0, 0); } });
const searchBar = () => `<button class="gsbar" data-a="gSearch">${ic('search')}<span>${modeOf() === 'c' ? 'Busca ejercicios, rutinas, alimentos…' : 'Busca ejercicios, máquinas, rutinas, alimentos…'}</span></button>`;
const jump = items => `<nav class="jump" aria-label="Ir a una parte">${items.map(([id, l]) => `<button class="pill" data-a="jump" data-t="${id}">${l}</button>`).join('')}</nav>`;
const sl = (t, right = '', id = '') => `<div class="sech"${id ? ` id="${id}"` : ''}><h2 class="sl">${t}</h2>${right}</div>`;

const heroMaps = (st, r) => { const pv = pickView(Object.keys(st)); if (r && typeof hero3 === 'function') { const h = hero3(r, pv); if (h) return h; } return `<div class="hmaps">${bodySvg('F', st, 'full', pv === 'F' ? '' : 'alt')}${bodySvg('B', st, 'full', pv === 'B' ? '' : 'alt')}</div>`; };
function heroCard(){
  if (LIVE.w) {
    const st = routineStyle(LIVE.w);
    return `<section class="hero"><div class="hx"><span class="hl">Entreno en curso</span><h2>${esc(LIVE.w.n)}</h2><p class="hs"><span data-wk-time>${hms((Date.now() - LIVE.w.start) / 1000)}</span> · ${plural(wSets(LIVE.w), 'serie hecha', 'series hechas')}</p></div>${heroMaps(st, LIVE.w)}<div class="hbtn"><button class="btn acc" data-a="wOpen">${ic('play', 1)} Continuar</button></div></section>`;
  }
  const r = nextRoutine();
  if (!r) return `<section class="hero"><div class="hx"><span class="hl">Empieza</span><h2>Crea tu primera rutina</h2><p class="hs">O empieza un entreno vacío y apunta lo que hagas.</p></div><div class="hbtn"><button class="btn acc" data-a="wStart">${ic('plus')} Entreno vacío</button><button class="btn glass" data-a="rNew">Nueva rutina</button></div></section>`;
  const st = routineStyle(r), sets = r.ex.reduce((a, e) => a + (+e.sets || 0), 0);
  return `<section class="hero"><div class="hx"><span class="hl">${r.plan ? 'Te toca' : 'Tu rutina'}</span><h2>${esc(r.n)}</h2><div class="gchips">${routineGroups(r).map(gchip).join('')}</div><p class="hs">${plural(r.ex.length, 'ejercicio')} · ${plural(sets, 'serie')} · unos ${estMin(r)} min</p></div>${heroMaps(st, r)}<div class="hbtn"><button class="btn acc" data-a="rStart" data-id="${esc(r.id)}">${ic('play', 1)} Empezar</button><button class="btn glass" data-a="rView" data-id="${esc(r.id)}">Ver ejercicios</button></div></section>`;
}
function routineCard(r, nx){
  const st = routineStyle(r), sets = r.ex.reduce((a, e) => a + (+e.sets || 0), 0);
  return `<article class="rcard${nx && nx.id === r.id ? ' next' : ''}"><button class="rmain" data-a="rView" data-id="${esc(r.id)}"><span class="rmaps">${bodySvg('F', st, 'full', 'sm')}${bodySvg('B', st, 'full', 'sm')}</span><span class="rtx"><b>${esc(r.n)}</b><span class="gchips">${routineGroups(r).map(gchip).join('')}</span><span class="muted small">${plural(r.ex.length, 'ejercicio')} · ${plural(sets, 'serie')}${nx && nx.id === r.id ? ' · te toca' : r.plan ? ' · en tu rotación' : ''}</span></span></button><div class="rbot"><button class="icb" data-a="rMenu" data-id="${esc(r.id)}" aria-label="Opciones de ${esc(r.n)}">${ic('more', 1)}</button><button class="btn acc sm" data-a="rStart" data-id="${esc(r.id)}">${ic('play', 1)} Empezar</button></div></article>`;
}
function wCard(w){
  const pr = wPRs(w), st = routineStyle(w), gs = routineGroups(w);
  const lo = gs.some(g => LOWER_G.has(g)), up = gs.some(g => !LOWER_G.has(g) && g !== 'cardio');
  return `<button class="wcard" data-a="wView" data-id="${esc(w.id)}"><span class="wmaps">${bodySvg(pickView(Object.keys(st)), st, lo && up ? 'full' : lo ? 'low' : 'up', 'sm')}</span><span class="wtx"><span class="wct"><b>${esc(w.n)}</b><span class="muted small">${esc(fdayTs(w.start))} · ${fdur((w.end || w.start) - w.start)}</span></span><span class="wcs"><span>${volLbl(w)}</span><span>${plural(wSets(w), 'serie')}</span>${pr ? `<span class="prb">${pr} PR</span>` : ''}</span><span class="muted small">${esc(w.ex.map(e => `${e.sets.length} × ${exName(e.id)}`).join(' · '))}</span></span></button>`;
}
function vEntreno(){
  const wk = weekInfo(), Rt = routinesV(), last = wlist()[0], nx = nextRoutine();
  let h = searchBar() + jump([['rutinas', 'Rutinas'], ['crono', 'Cronómetro'], ['herr', 'Herramientas'], ['ultimo', 'Último entreno']]);
  h += heroCard(); if (typeof repCard === 'function') h += repCard();
  h += `<section class="card" id="semana"><div class="cardh"><h2 class="sl">Esta semana</h2><span class="muted small">${wk.count ? `${plural(wk.count, 'entreno')} · ${wkVolTxt(wk)}` : 'Aún sin entrenos'}</span></div><div class="days">${wk.days.map(d => `<button class="day${d.has ? ' on' : d.act ? ' act' : ''}${d.today ? ' today' : ''}" data-a="diaEnt" data-d="${d.k}"${d.fut ? ' disabled' : ''} aria-label="${d.has ? 'Ver el entreno del' : 'Apuntar un entreno del'} ${d.n}"><span class="dl">${d.l}</span><span class="dot">${d.has ? ic('check') : d.act ? ic(d.act) : ''}</span><span class="dn">${d.n}</span></button>`).join('')}</div>${wk.streak > 1 ? `<p class="note" style="margin-top:8px">Llevas ${wk.streak} semanas seguidas entrenando.</p>` : ''}${typeof actSemana === 'function' ? actSemana() : ''}</section>`;
  h += sl('Rutinas', `<span class="slb"><button class="btn sec sm" data-a="progs">${ic('prog')} Programas</button><button class="btn sec sm" data-a="rNew">${ic('plus')} Nueva</button></span>`, 'rutinas');
  h += Rt.length ? `<div class="rlist">${Rt.map(r => routineCard(r, nx)).join('')}</div>` : '<p class="empty">No tienes rutinas. Elige un programa ya hecho o crea la tuya: empezarás con un toque, con tus series y descansos preparados.</p>';
  h += `<div class="rlinks"><button class="link" data-a="rutImp">Importar una compartida</button>${Rt.length ? '<button class="link" data-a="rutTodas">Compartir las mías</button>' : ''}</div>`;
  if (!LIVE.w) h += `<button class="btn sec wide" data-a="wStart">${ic('plus')} Empezar un entreno vacío</button>`;
  h += sl('Cronómetro de descanso', '', 'crono') + `<section class="card timer" id="plateCard">${plateCardInner()}</section>`;
  h += sl('Herramientas', '', 'herr') + `<div class="tools">${toolBtns()}</div>`;
  h += sl('Último entreno', last ? '<a class="link" href="#progreso">Ver historial</a>' : '', 'ultimo') + (last ? wCard(last) + `<div class="rlinks edl"><button class="link" data-a="wEditId" data-id="${esc(last.id)}">${ic('lapiz')} Editar este entreno</button><button class="link" data-a="otroDia">${ic('plus')} Apuntar otro día</button></div>` : '<p class="empty">Aquí verás tu último entreno cuando termines el primero.</p><div class="rlinks"><button class="link" data-a="otroDia">Apuntar un entreno de otro día</button></div>');
  return h;
}

const MQ = {q: '', g: 'all', hid: false, eq: ''};
/* orden de las listas: primero lo que usas y luego lo más habitual en un gimnasio */
const POP = ('pb pbm pim pbi ppm pan pic pec cpo fon pdm pmp apm ptm pcd cpj pip pdb aim pov fas ppo kfl kfi kfr kfp kfa kfx kf1 jal jap jae trv dom rsp rma rbd rba rmu rtp rud pmu jad jmu ral rtb rmp pul pum jas jup doa rpu rsb hip elu fwk sup kds kdn kdg kdx kde kap kas kbh kmu klt klf ' +
  'pmi phm phq phd elm elp elq dpo fpu elk vik arn paj pjp elf pmm enc enb emq rme rpm efp lmp roe kfk khp kpi kpl kpn ktp cba cbz cma cmt cms cpr cpl cmi cby ccu cmb cco cpz csp cin cpa cmu kbc tcu tba tov pfr tex tka tfm tmc teu pce pfm tun pnm ptr kft kfe ' +
  'sen pre ext hac bul smp bel vsq bmp zan gob prh pen prv sfr zin zmp sub pr1 ssu isw thr ksq ksj kzb kbu kps sis htb pmr rmd pdt cft cfs cfp cfr htm htp hpi abd adu pgl gmq mhe mha pmd pms pm1 gmb kbs ptp abp kpg pgu psr hre ghd kns gpi gse grt gpr gmp gbu gma tib kgp ' +
  'pla crm tab elc crp rab cde cri cbi elt gir rpo rtz fla pal erp bdg krt kcr kpc kmt khh kls kdf cci cam eli bic ccl bre ccv rem esc stp abk ski jjk kco kcz kbp').split(' ');
const popIx = id => { const i = POP.indexOf(id); return i < 0 ? 900 : i; };
const enUso = () => { const u = new Set(); for (const r of routines()) for (const e of r.ex) u.add(e.id); for (const w of wlist().slice(0, 40)) for (const e of w.ex) u.add(e.id); return u; };
const EQF = [['', 'Todo'], ['maq', 'Máquinas'], ['man', 'Mancuernas'], ['bar', 'Barra'], ['pol', 'Poleas'], ['pc', 'Sin material']];
const eqDe = e => ({maq: 'maq', mp: 'maq', pol: 'pol', bar: 'bar', man: 'man', pc: 'pc', sue: 'pc', bfi: 'pc', par: 'pc'})[e.eq] || '';
function gtile(g, l){
  const n = allEx().filter(e => !S.hid.includes(e.id) && (g === 'all' || (g === 'hab' ? e.sk : e.g === g))).length;
  if (!n && g !== 'all' && g !== MQ.g) return '';
  const art = g === 'all' ? `${bodySvg('F', allStyle())}${bodySvg('B', allStyle())}` : g === 'hab' ? `<span class="gfoto">${anMini('klf')}</span>` : bodySvg(pickView(GMUS[g]), groupStyle(g), vbFor(g));
  return `<button class="gtile" data-a="mqG" data-g="${g}" aria-pressed="${MQ.g === g}" style="--gc:${GCOL[g] || '#ffd60a'}"><span class="gm">${art}</span><b>${esc(l)}</b><small><em>${n}</em> ${n === 1 ? 'ejercicio' : 'ejercicios'}</small></button>`;
}
function vMaquinas(){
  const nh = S.hid.length, c = modeOf() === 'c', ph = c ? 'Buscar ejercicio' : 'Buscar máquina o ejercicio';
  return `<div class="sbox big">${ic('search')}<input class="in" data-f="mqQ" placeholder="${ph}" value="${esc(MQ.q)}" aria-label="${ph}" autocomplete="off" enterkeyhint="search"></div>
  <div class="gtiles">${[['all', c ? 'Todos' : 'Todas'], ...GROUPS, ...(isCalM() ? [['hab', 'Habilidades']] : [])].map(([g, l]) => gtile(g, l)).join('')}</div>
  ${c ? '' : `<div class="chips eqf" role="group" aria-label="Material">${EQF.map(([k, l]) => `<button class="chip" data-a="mqE" data-e="${k}" aria-pressed="${MQ.eq === k}">${l}</button>`).join('')}</div>`}
  <div id="mqList">${mqList()}</div>
  <div class="sech" style="flex-wrap:wrap"><button class="btn sec" data-a="exNew">${ic('plus')} ${c ? 'Crear ejercicio' : 'Crear máquina o ejercicio'}</button>${nh || MQ.hid ? `<button class="link" data-a="mqHid">${MQ.hid ? 'Volver a la lista' : `${c ? 'Ver ocultos' : 'Ver ocultas'} (${nh})`}</button>` : ''}</div>
  <p class="note">${c ? 'Toca un ejercicio para ver cómo se hace, los errores comunes y tu progreso. Si alguno no lo haces, ocúltalo desde su ficha.' : isCalM() ? 'Toca un ejercicio o una máquina para ver la técnica y tu progreso; en las máquinas también apuntas su peso y los ajustes del asiento. Lo que no uses, ocúltalo desde su ficha.' : 'Toca una máquina para apuntar su peso y los ajustes del asiento, ver la técnica y tu progreso. Si alguna no está en tu gimnasio, ocúltala desde su ficha.'}</p>`;
}
function mqList(){
  const tk = toks(MQ.q);
  const list = allEx().filter(e => (MQ.hid ? S.hid.includes(e.id) : !S.hid.includes(e.id)) && (MQ.g === 'all' || tk.length || (MQ.g === 'hab' ? e.sk : e.g === MQ.g)) && (!MQ.eq || tk.length || modeOf() === 'c' || eqDe(e) === MQ.eq) && tk.every(t => norm(exName(e.id) + ' ' + e.n + ' ' + EQ[e.eq] + ' ' + GN[e.g] + ' ' + (e.kw || '')).includes(t)));
  if (!list.length && MQ.eq && !tk.length && !MQ.hid) return '<p class="empty">No hay ninguno con ese material en este grupo.</p>';
  if (!list.length) return `<p class="empty">${MQ.hid ? (modeOf() === 'c' ? 'No tienes ejercicios ocultos.' : 'No tienes máquinas ocultas.') : 'No hay nada con ese nombre. Puedes crearlo con el botón de abajo.'}</p>`;
  const po = modeOf() === 'c' ? id => { const i = CAL_ORD.indexOf(id); return i < 0 ? 1e4 : i; } : () => 0;
  const us = enUso(), u01 = id => us.has(id) ? 0 : 1, ALTO = 6, corto = MQ.g === 'all' && !tk.length && !MQ.hid, porG = {}; for (const e of list) porG[e.g] = (porG[e.g] || 0) + 1;
  list.sort((a, b) => gOrder[a.g] - gOrder[b.g] || po(a.id) - po(b.id) || (modeOf() === 'c' ? 0 : u01(a.id) - u01(b.id) || popIx(a.id) - popIx(b.id)) || exName(a.id).localeCompare(exName(b.id), 'es'));
  let ng = 0, h = tk.length && MQ.g !== 'all' && !MQ.hid ? `<p class="note">${plural(list.length, 'resultado', 'resultados')} en todos los grupos</p>` : '', cur = null;
  for (const e of list) {
    if (e.g !== cur) { if (cur !== null) h += '</section>'; cur = e.g; ng = 0; h += `<section class="exgrp"><h2 class="sl"><span class="gdot" style="--gc:${GCOL[e.g]}"></span>${esc(GN[e.g] || 'Otros')}</h2>`; }
    ng++; if (corto && porG[e.g] > ALTO + 1 && ng > ALTO) { if (ng === ALTO + 1) h += `<button class="btn sec wide mas" data-a="mqMas" data-g="${e.g}">Ver los ${porG[e.g]} de ${esc((GN[e.g] || '').toLowerCase())}</button>`; continue; }
    h += exRow(e);
  }
  return h + '</section>';
}
function exRow(e){
  const m = S.exm[e.id] || {}, t = e.t, last = exSessions(e.id)[0];
  const sub = [EQ[e.eq]]; if (last) sub.push('última vez ' + daysAgo(last.w.start));
  let right;
  const br = t === 'bw' && !(m.cur > 0) && isCalM() && last ? bestOf(e.id).r : 0;
  if (br > 0) right = `<span class="kg">${n0(br)}<small>reps</small></span>`;
  else if (t === 'w' || t === 'bw' || t === 'as') right = m.cur != null ? `<span class="kg">${t === 'as' ? '−' : t === 'bw' && m.cur > 0 ? '+' : ''}${n1(m.cur)}<small>kg</small></span>` : '';
  else right = last ? `<span class="kg" style="font-size:18px">${esc(fmtSet(last.e.sets[0], t))}</span>` : '';
  return `<button class="exrow" data-a="exOpen" data-id="${esc(e.id)}">${exThumb(e.id)}<span class="exn2">${esc(exName(e.id))}<small>${esc(sub.join(' · '))}</small></span>${right}</button>`;
}

const PG = {n: 4, m: 4};
function vProgreso(){
  const ws = wlist(), now = Date.now(), d30 = ws.filter(w => now - w.start < 30 * 864e5), wk = weekInfo();
  const lb = S.bw.length ? S.bw[S.bw.length - 1] : null;
  const rk = typeof rkSection === 'function';
  let h = searchBar() + jump([...(rk ? [['rangos', 'Rangos']] : []), ['bwc', 'Peso corporal'], ['mus', 'Músculos'], ['recs', 'Marcas'], ['hist', 'Historial']]);
  if (rk) h += rkSection();
  if (typeof logCard === 'function') h += logCard();
  h += `<div class="tiles"><div class="tile"><b>${d30.length}</b><span>entrenos en 30 días</span></div>${wkVolTile(wk)}<div class="tile"><b>${wk.streak}</b><span>semanas seguidas</span></div><div class="tile"><b>${lb ? n1(wTo(lb.kg)) : '—'}</b><span>${wU()} de peso corporal</span></div></div>`;
  const m = monday(), weeks = [];
  for (let i = 11; i >= 0; i--) { const s = new Date(m); s.setDate(m.getDate() - 7 * i); const e = new Date(s); e.setDate(s.getDate() + 7); weeks.push({s, c: ws.filter(w => w.start >= s.getTime() && w.start < e.getTime()).length}); }
  const mx = Math.max(3, ...weeks.map(x => x.c));
  h += `<section class="card"><div class="cardh"><h2 class="sl">Entrenos por semana</h2><span class="muted small">últimas 12 semanas</span></div><div class="wkbars">${weeks.map((x, i) => `<div class="wb"><span class="wn">${x.c || ''}</span><span class="trk"><i class="${x.c ? '' : 'z'}" style="height:${x.c ? (x.c / mx * 100).toFixed(1) : 3}%"></i></span><small>${i % 4 === 0 ? esc(fdd(x.s)) : ''}</small></div>`).join('')}</div>${ws.length && typeof repSheet === 'function' ? `<button class="btn sec sm" data-a="repOpen" style="align-self:flex-start;margin-top:12px">${ic('rep7')} Repaso de la semana</button>` : ''}</section>`;
  const bw = S.bw; let trend = '';
  if (bw.length >= 2) {
    const la = bw[bw.length - 1], ref = [...bw].reverse().find(x => x.d <= addD(la.d, -28)) || bw[0], dif = la.kg - ref.kg;
    trend = `${dif > 0 ? '+' : dif < 0 ? '−' : ''}${n1(Math.abs(wTo(dif)))} ${wU()} desde el ${esc(fdd(pd(ref.d)))}`;
    CH.set('bw', {pts: bw.slice(-120).map(x => ({x: pd(x.d).getTime(), y: Math.round(wTo(x.kg) * 10) / 10})), unit: wU()});
  }
  const mUlt = S.med && S.med.length ? S.med[S.med.length - 1] : null;
  h += `<section class="card" id="bwc"><div class="cardh"><h2 class="sl">Peso corporal</h2>${trend ? `<span class="muted small">${trend}</span>` : ''}</div><div class="bwin"><input class="in" inputmode="decimal" data-f="bwIn" data-enter="bwSave" placeholder="Peso de hoy en ${wU()}" aria-label="Peso de hoy en ${wU()}" autocomplete="off"><button class="btn acc" data-a="bwSave">Guardar</button></div>${bw.length >= 2 ? '<div class="fig" data-ch="bw"><svg></svg></div>' : `<p class="note">${bw.length ? 'Apunta otro día para ver la gráfica.' : 'Pésate por la mañana, en ayunas: así los datos se pueden comparar.'}</p>`}${bw.length ? `<div>${bw.slice(-4).reverse().map(x => `<div class="bwr"><span>${esc(fday(x.d))}</span><b>${n1(wTo(x.kg))} ${wU()}</b><button class="icb" data-a="bwDel" data-d="${esc(x.d)}" aria-label="Borrar el peso de ${esc(fday(x.d))}">${ic('x')}</button></div>`).join('')}</div>` : ''}<button class="btn sec sm" data-a="med" style="align-self:flex-start;margin-top:10px">${ic('cinta')} Medidas${mUlt ? ` · ${esc(fday(mUlt.d).toLowerCase())}` : ''}</button><button class="btn sec sm" data-a="fotos" style="align-self:flex-start;margin-top:10px">${ic('cam')} Fotos</button></section>`;
  h += musSection();
  const recs = allEx().filter(e => e.t === 'w' || (isCalM() && (e.t === 'bw' || e.t === 't'))).map(e => ({e, b: bestOf(e.id)})).filter(x => x.b.n).sort((a, b) => b.b.n - a.b.n).slice(0, 8);
  h += `<section class="card" id="recs"><div class="cardh"><h2 class="sl">Mejores marcas</h2><span class="muted small">tus ejercicios más hechos</span></div>${recs.length ? recs.slice(0, PG.m).map(({e, b}) => `<button class="rec" data-a="exOpen" data-id="${esc(e.id)}">${exThumb(e.id, 'sm')}<span>${esc(exName(e.id))}<small>${plural(b.n, 'sesión', 'sesiones')}${e.t === 'w' ? ` · 1RM estimado ${n1(b.e1)} kg` : ''}</small></span><b>${recTxt(e, b)}</b></button>`).join('') + (recs.length > PG.m ? `<button class="link" data-a="recMore">Ver ${recs.length - PG.m} más</button>` : '') : '<p class="empty">Tus récords aparecerán aquí.</p>'}</section>`;
  h += sl('Historial', ws.length ? `<button class="btn sec sm" data-a="mesSum">${ic('share')} Resumen del mes</button>` : '', 'hist');
  h += (ws.length ? hiSeg() : '') + `<div id="hiBox">${hiHTML()}</div>`;
  return h;
}

function dish(k, goal){
  const frac = goal > 0 ? k / goal : 0, over = frac > 1, rest = goal - k;
  return `<svg class="dish" viewBox="0 0 200 200" role="img" aria-label="${n0(k)} de ${n0(goal)} kilocalorías"><circle cx="100" cy="100" r="98" class="d-rim"/><circle cx="100" cy="100" r="87" class="d-trk"/><circle cx="100" cy="100" r="87" class="d-arc${over ? ' over' : ''}" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${(100 * (1 - Math.min(1, frac))).toFixed(2)}" transform="rotate(-90 100 100)"/><circle cx="100" cy="100" r="74" class="d-well"/><text x="100" y="98" text-anchor="middle" class="d-big">${n0(k)}</text><text x="100" y="123" text-anchor="middle" class="d-sm">de ${n0(goal)} kcal</text><text x="100" y="148" text-anchor="middle" class="d-sm${over ? ' d-over' : ''}">${over ? n0(-rest) + ' de más' : 'quedan ' + n0(rest)}</text></svg>`;
}
const macroRow = (l, v, g, col) => `<div><div class="mt">${l}<span>${n0(v)} / ${n0(g)} g</span></div><div class="bar"><i style="width:${g > 0 ? Math.min(100, v / g * 100).toFixed(1) : 0}%;background:${col}"></i></div></div>`;
function qualityRow(t){
  const tot = t.q.g + t.q.a + t.q.r || 1, p = k => Math.round(t.q[k] / tot * 100);
  return `<div class="qrow"><div class="mt">Calidad de lo que has comido<span>% de las kcal</span></div><div class="qbar"><i style="width:${p('g')}%;background:var(--grn)"></i><i style="width:${p('a')}%;background:var(--amb)"></i><i style="width:${p('r')}%;background:var(--red)"></i></div><div class="qleg"><span><span class="vd v-g"></span>Saludable ${p('g')} %</span><span><span class="vd v-a"></span>Con moderación ${p('a')} %</span><span><span class="vd v-r"></span>Poco recomendable ${p('r')} %</span></div></div>`;
}
const creaDots = d => Array.from({length: 14}, (_, i) => addD(d, i - 13)).map(x => `<i class="${D[x]?.cr ? 'on' : ''}"></i>`).join('');
function week7(d){
  const days = Array.from({length: 7}, (_, i) => addD(d, i - 6)), ks = days.map(x => dayTot(D[x]).k);
  const g = S.goal.k || 1, mx = Math.max(g * 1.15, ...ks), logged = ks.filter(k => k > 0);
  return `<section class="card" id="semana"><div class="cardh"><h2 class="sl">Últimos 7 días</h2><span class="muted small">${logged.length ? `media de ${n0(logged.reduce((a, b) => a + b, 0) / logged.length)} kcal en los días apuntados` : 'sin datos aún'}</span></div><div class="week7">${days.map((x, i) => { const k = ks[i]; return `<div class="w7${x === d ? ' sel' : ''}"><b>${k ? n0(k) : ''}</b><div class="trk"><span class="gl" style="bottom:${(g / mx * 100).toFixed(1)}%"></span><span class="col${k ? (k > g * 1.1 ? ' over' : '') : ' zero'}" style="height:${k ? Math.max(3, k / mx * 100).toFixed(1) : 3}%"></span></div><small>${DL1[pd(x).getDay()]}</small></div>`; }).join('')}</div><p class="note" style="margin-top:8px">La línea discontinua es tu objetivo de ${n0(g)} kcal.</p></section>`;
}
function vNutricion(){
  const d = NV.date, day = dayObj(d), t = dayTot(day), g = S.goal, today = ds();
  let h = `<div class="gsrow"><button class="gsbar" data-a="fSearch">${ic('search')}<span>Busca un alimento</span></button><button class="gsscan" data-a="offGo" aria-label="Escanear código de barras">${ic('barcode')}<span>Escanear</span></button></div><div class="chips acc4"><button class="pill" data-a="txGo">${ic('mic')}Escribir</button><button class="pill" data-a="recHub">${ic('recipe')}Recetas</button><button class="pill" data-a="offTab">${ic('tabla')}Leer etiqueta</button><button class="pill" data-a="recMine">${ic('food')}Mis platos</button><button class="pill" data-a="recShop">${ic('cart')}Compra</button></div>`;
  h += `<div class="datenav"><button class="icb" data-a="nDay" data-d="-1" aria-label="Día anterior">${ic('left')}</button><button class="dlab" data-a="nToday">${esc(fday(d))}</button><button class="icb" data-a="nDay" data-d="1" aria-label="Día siguiente"${d >= today ? ' disabled' : ''}>${ic('right')}</button></div>`;
  h += `<section class="card nsum">${dish(t.k, g.k)}<div class="mac">${macroRow('Proteína', t.p, g.p, '#4c8dff')}${macroRow('Hidratos', t.c, g.c, 'var(--acc)')}${macroRow('Grasas', t.f, g.f, 'var(--grn)')}</div>${t.k > 0 ? qualityRow(t) : ''}<button class="link goalbtn" data-a="goals">${g.src === 'prov' ? 'Objetivo provisional: calcula el tuyo' : 'Cambiar objetivos'}</button></section>`;
  const filas = (list, mk) => list.map(e => { const v = scale(e.f, e.g), r = rate(e.f); return `<button class="ent" data-a="fEdit" data-m="${mk}" data-k="${esc(e.k)}"><span class="vd v-${r.v}" title="${VT[r.v]}"></span><span class="en">${esc(e.n)}<small>${n0(e.g)} ${e.f.l ? 'ml' : 'g'} · P ${n1(v.p)} · H ${n1(v.c)} · G ${n1(v.f)}</small></span><span class="ek">${n0(v.k)}<small>kcal</small></span></button>`; }).join('');
  h += preCard(d, day, filas);
  h += sl('Comidas', '', 'comidas');
  const ayer = (dayObj(addD(d, -1)).m || {});
  for (const [mk, ml] of MEALS) {
    if (mk === 'pre') continue; /* va en su propia tarjeta */
    const list = (day.m && day.m[mk]) || [], k = list.reduce((a, e) => a + scale(e.f, e.g).k, 0);
    h += `<section class="meal"><div class="mealh"><h3>${ml}</h3>${list.length ? `<span class="muted">${n0(k)} kcal</span>` : ''}<button class="icb" data-a="mealMenu" data-m="${mk}" aria-label="Más opciones de ${ml.toLowerCase()}">${ic('more', 1)}</button><button class="icb mas" data-a="fAdd" data-m="${mk}" aria-label="Añadir a ${ml.toLowerCase()}">${ic('plus')}</button></div>${list.length ? filas(list, mk) : (ayer[mk] || []).length ? `<button class="rep" data-a="mealAyer" data-m="${mk}">${ic('copy')}<span>Repetir lo de ayer<small>${esc(ayer[mk].map(e => e.n).join(', '))}</small></span><b>${n0(ayer[mk].reduce((a, e) => a + scale(e.f, e.g).k, 0))} kcal</b></button>` : ''}</section>`;
  }
  h += recStrip();
  const cr = day.cr, wa = day.wa || 0, wg = S.set.water || 2500, stk = creaStreak();
  h += `<div class="two" id="crea"><section class="card"><div class="cardh"><h2 class="sl">Creatina</h2><span class="muted small">${n1(S.set.crea)} g</span></div><button class="tog${cr ? ' on' : ''}" data-a="crTog" aria-pressed="${!!cr}">${cr ? `${ic('check')} Tomada ${hhmm(cr.t)}` : 'Marcar tomada'}</button><div class="dots14" title="Últimos 14 días">${creaDots(d)}</div><p class="note">${stk > 1 ? `Racha: ${stk} días seguidos` : stk === 1 ? 'Racha: 1 día' : 'Tómala cada día, también los de descanso.'}</p></section>`;
  h += `<section class="card"><div class="cardh"><h2 class="sl">Agua</h2></div><div class="wbig">${n2(wa / 1000)} <small>de ${n1(wg / 1000)} L</small></div><div class="bar"><i style="width:${Math.min(100, wa / wg * 100).toFixed(1)}%;background:#4c8dff"></i></div><div class="wbtns"><button class="btn sec" data-a="waAdd" data-v="-250" aria-label="Quitar 250 ml">−</button><button class="btn sec" data-a="waAdd" data-v="250">+250</button><button class="btn sec" data-a="waAdd" data-v="500">+500</button></div></section></div>`;
  h += stepsCard(d);
  return h + week7(d) + `<div id="gasto">${gastoCard()}</div>`;
}

function vAjustes(){
  const s = S.set;
  return `<div class="set" style="display:flex;flex-direction:column;gap:14px">
  <section class="card"><h2 class="sl">Entreno</h2>
   <label class="row">Descanso por defecto<select class="in" data-f="sRest">${restOpts(s.rest)}</select></label>
   <label class="row">Sonido al acabar el descanso<input type="checkbox" data-f="sB" data-k="sound"${s.sound ? ' checked' : ''}></label>
   <label class="row">Vibración<input type="checkbox" data-f="sB" data-k="vib"${s.vib ? ' checked' : ''}></label>
   <label class="row">Pantalla encendida durante el entreno<input type="checkbox" data-f="sB" data-k="wake"${s.wake ? ' checked' : ''}></label>
   <label class="row">Barra olímpica<select class="in" data-f="sBar">${[20, 15, 10].map(v => `<option value="${v}"${+s.bar === v ? ' selected' : ''}>${v} kg</option>`).join('')}</select></label>
   <div class="btns"><button class="btn sec" data-a="testBeep">${ic('timer')} Probar el aviso</button></div></section>
  <section class="card"><h2 class="sl">Nutrición</h2>
   <label class="row">Objetivo de agua (ml)<input class="in" inputmode="numeric" data-f="sNum" data-k="water" value="${esc(s.water)}"></label>
   <label class="row">Dosis de creatina (g)<input class="in" inputmode="decimal" data-f="sNum" data-k="crea" value="${esc(ins(s.crea))}"></label>
   <div class="btns"><button class="btn sec" data-a="goals">Calorías y macros: ${n0(S.goal.k)} kcal</button></div></section>
  <section class="card" id="datos"><h2 class="sl">Tus datos</h2><p id="syncSt" class="muted">${esc(syncText())}</p>
   <div class="btns"><button class="btn sec" data-a="exportData">Exportar copia</button><label class="btn sec filebtn">Importar copia<input type="file" accept="application/json,.json" data-f="imp"></label><button class="btn ghost danger" data-a="wipe">Borrar todo</button></div></section>
  <section class="card" id="crit"><h2 class="sl">Cómo valoro si un alimento es saludable</h2><p>No uso el Nutri-Score. Cada alimento suma o resta puntos según sus valores por 100 g:</p><ul>
   <li><b>Grado de procesado</b> (clasificación NOVA). Es lo que más pesa: lo natural suma y lo ultraprocesado resta.</li>
   <li><b>Resta</b> el azúcar añadido, la grasa saturada en exceso, la sal alta y que sea frito o rebozado.</li>
   <li><b>Suma</b> la proteína, la fibra, las grasas insaturadas (aceite de oliva, frutos secos, pescado azul) y ser fruta, verdura o legumbre.</li>
   <li><b>Las calorías no restan.</b> Si un alimento es muy calórico solo te aviso para que cuides la ración.</li>
   <li>Lo que lleva alcohol sale siempre como poco recomendable.</li></ul>
   <p class="note" style="margin-top:8px">Los valores de los alimentos de la lista son aproximados y orientativos: están puestos a mano tomando como guía tablas públicas (BEDCA y USDA) y etiquetas típicas en España, y no son datos oficiales. Los productos escaneados vienen de Open Food Facts. Para un producto concreto, lo más exacto es su etiqueta.</p></section>
  <section class="card"><h2 class="sl">Avisos del cronómetro</h2><p class="muted">Suenan y vibran con la app abierta. Si bloqueas el móvil o cambias de app, el navegador puede retrasar el aviso; al volver verás el tiempo real. Con «Pantalla encendida» el móvil no se apaga durante el entreno si tu navegador lo permite.</p></section></div>`;
}
const restOpts = sel => { sel = +sel; const arr = RESTS.includes(sel) ? RESTS : [...RESTS, sel].sort((a, b) => a - b); return arr.map(s => `<option value="${s}"${sel === s ? ' selected' : ''}>${s ? mmss(s) : 'Sin temporizador'}</option>`).join(''); };
const VIEWS = {entreno: vEntreno, maquinas: vMaquinas, progreso: vProgreso, nutricion: vNutricion, ajustes: vAjustes};

/* ===== entreno en curso ===== */
const A = {}, FI = {}, FC = {};
const defName = () => { const h = new Date().getHours(); return h < 12 ? 'Entreno de mañana' : h < 16 ? 'Entreno de mediodía' : h < 21 ? 'Entreno de tarde' : 'Entreno de noche'; };
function newEx(id, nsets, reps, rest){
  const edit = ED && ED.mode === 'edit';
  const prev = lastSets(id).filter(s => s.t !== 'w');
  const n = clamp(nsets || prev.length || 3, 1, 20);
  return {k: uid(), id, reps: reps || (exType(id) === 'w' ? '8-12' : ''), rest: rest != null ? rest : exRest(id), sets: Array.from({length: n}, () => ({t: 'n', done: !!edit}))};
}
const conSn = (e, n) => { if (e.sn) n.sn = 1; return n; };
function wStart(rid, from){
  if (LIVE.w) { openWk(); return; }
  let w;
  if (from) w = {id: uid(), n: from.n, start: Date.now(), rid: from.rid || null, ex: from.ex.filter(e => exGet(e.id)).map(e => conSn(e, newEx(e.id, e.sets.filter(s => s.t !== 'w').length, e.reps, e.rest)))};
  else {
    const r = rid ? routines().find(x => x.id === rid) : null;
    w = {id: uid(), n: r ? r.n : defName(), start: Date.now(), rid: r ? r.id : null, ex: r ? r.ex.filter(e => exGet(e.id)).map(e => conSn(e, newEx(e.id, e.sets, e.reps, e.rest))) : []};
  }
  ED = {mode: 'live', w, prev: {}};
  LIVE.w = w; touchLive(800); audioOn(); openWk(); wakeOn(); render();
  if (!w.ex.length) pickForWk();
  else if (typeof wupOffer === 'function') wupOffer(w);
}
function openWk(){
  if (!ED && LIVE.w) ED = {mode: 'live', w: LIVE.w, prev: {}};
  if (!ED) return;
  $('#wk').hidden = false; lock(); renderWk(); renderMini(); if (typeof atrPon === 'function') atrPon();
}
function closeWk(){ const wk = $('#wk'); wk.hidden = true; wk.innerHTML = ''; unlock(); renderMini(); if (typeof atrQuita === 'function') atrQuita(); }
function renderWk(){
  const w = ED.w, live = ED.mode === 'live', wk = $('#wk'), st = wk.scrollTop;
  wk.innerHTML = `<div class="wkin"><header class="wkh"><button class="icb" data-a="wMin" aria-label="${live ? 'Minimizar el entreno' : 'Salir sin guardar'}">${ic(live ? 'down' : 'x')}</button><div class="wkt"><input class="wkname" data-f="wName" value="${esc(w.n)}" aria-label="Nombre del entreno" autocomplete="off"><div class="wkstats">${live ? `<span><b data-wk-time>${hms((Date.now() - w.start) / 1000)}</b></span>` : `<span>${esc(fdayTs(w.start))}</span>`}<span><b id="wkVol">${n0(volShow(w).v)}</b> <span id="wkVolU">${volShow(w).u}</span></span><span><b id="wkSets">${wSets(w)}</b> series</span></div></div><button class="btn pri sm" data-a="${live ? 'wFinish' : 'wSaveEdit'}">${live ? 'Terminar' : 'Guardar'}</button></header>
  ${live ? '' : `<p class="edt">${ic('lapiz')} ${ED.nuevo ? 'Entreno de otro día' : 'Editando un entreno ya guardado'}</p><div class="editmeta"><label class="f">Fecha<input class="in" type="date" data-f="edDate" value="${ds(new Date(w.start))}" max="${ds()}"></label><label class="f">Duración (min)<input class="in" inputmode="numeric" data-f="edDur" value="${Math.max(1, Math.round(((w.end || w.start) - w.start) / 60000))}"></label></div>`}
  ${calTip(w)}<div id="wkBody">${w.ex.map((e, i) => exBlock(e, i)).join('')}</div>
  <div class="wkfoot">${w.ex.length ? '' : '<p class="empty">Añade el primer ejercicio para empezar a apuntar series.</p>'}<button class="btn sec big" data-a="wAddEx">${ic('plus')} Añadir ejercicio</button>${w.ex.length ? `<label class="f wnote">Nota del entreno<textarea class="in" rows="2" data-f="wNote" placeholder="Cómo te has sentido, molestias, qué cambiar…">${esc(w.no || '')}</textarea></label>` : ''}${live ? '<button class="btn ghost danger" data-a="wDiscard">Descartar entreno</button>' : ''}</div></div><div id="restBar" class="restbar"></div>`;
  wk.scrollTop = st; renderRestBar();
}
function setLabel(e, si){
  const s = e.sets[si]; if (s.t !== 'n') return {w: 'C', d: 'D', f: 'F'}[s.t] || '?';
  let n = 0; for (let i = 0; i <= si; i++) if (e.sets[i].t === 'n') n++;
  return String(n);
}
function phVal(e, si, f){
  /* las series de calentamiento se comparan con las de calentamiento y las efectivas con las efectivas */
  const prev = prevOf(e.id), cur = e.sets[si] || {}, warm = cur.t === 'w', same = s => (s.t === 'w') === warm;
  const k = e.sets.slice(0, si).filter(same).length, p = prev.filter(same)[k];
  if (p && p[f] != null && p[f] !== '') return ins(p[f]);
  for (let i = si - 1; i >= 0; i--) { const s = e.sets[i]; if (!same(s)) continue; const v = s[f]; if (v != null && v !== '') return String(v); }
  if (warm) return '';
  const pl = prev.filter(x => x.t !== 'w').pop();
  if (pl && pl[f] != null && pl[f] !== '') return ins(pl[f]);
  if (f === 'kg') { const c = (S.exm[e.id] || {}).cur; if (c != null) return ins(c); }
  return '';
}
function progHint(e){
  const prev = prevOf(e.id), t = exType(e.id), fallo = /fallo/i.test(e.reps || '');
  const line = prev.length ? setsLine(prev, t) : '';
  if (!line) return fallo ? '<b>Al fallo:</b> todas las que puedas, con buena técnica' : '';
  let h = `Última vez: ${esc(line)}`; const co = typeof coChip === 'function' && coOn() && ED && ED.mode === 'live';
  const work = prev.filter(s => s.t !== 'w'), rg = parseRange(e.reps);
  if (t === 'w' && !co) {
    const kg = Math.max(0, ...work.map(s => +s.kg || 0));
    if (rg && kg > 0 && work.length && work.every(s => (+s.r || 0) >= rg[1])) h += ` · <b>prueba con ${esc(n1(kg + exInc(e.id)))} kg</b>`;
  }
  if (t === 'bw' && !co && rg && work.length && work.every(s => (+s.r || 0) >= rg[1])) h += ' · <b>sube de nivel: más lastre o una variante más difícil</b>';
  if (fallo) h += ' · <b>al fallo: intenta superarla</b>';
  else if (e.reps) h += ` · objetivo ${esc(e.reps)} ${t === 't' ? 's' : 'reps'}`;
  if (co) h += coCorto(e);
  return h;
}
function exBlock(e, i){
  const t = exType(e.id), cols = colsOf(e), prev = prevOf(e.id), m = S.exm[e.id] || {}, hint = progHint(e);
  const rows = e.sets.map((s, si) => {
    const p = prev[si], lab = setLabel(e, si);
    return `<div class="srow${s.done ? ' done' : ''}"><button class="stype t-${s.t}" data-a="setType" data-ei="${i}" data-si="${si}" aria-label="Serie ${lab}: cambiar tipo o borrar">${lab}</button><button class="prev" data-a="setPrev" data-ei="${i}" data-si="${si}" aria-label="Copiar la serie anterior">${s.pr ? '<span class="prb">PR</span> ' : ''}${p ? esc(fmtSet(p, t)) : '—'}</button>${cols.map(([f, l]) => `<input class="ni" inputmode="decimal" autocomplete="off" data-f="setVal" data-k="${f}" data-ei="${i}" data-si="${si}" value="${esc(s[f] ?? '')}" placeholder="${esc(phVal(e, si, f))}" aria-label="${esc(l)}, serie ${lab}">`).join('')}<button class="chk" data-a="setDone" data-ei="${i}" data-si="${si}" aria-pressed="${!!s.done}" aria-label="Serie ${lab} hecha">${ic('check')}</button></div>`;
  }).join('');
  return `<article class="exb${ssCls(i)}" data-ei="${i}">${ssTag(i)}<div class="exh"><button class="exhb" data-a="exOpen" data-id="${esc(e.id)}">${exThumb(e.id, 'sm')}<span class="exn">${esc(exName(e.id))}</span></button><button class="icb" data-a="exMenu" data-ei="${i}" aria-label="Opciones de ${esc(exName(e.id))}">${ic('more', 1)}</button></div>${hint ? `<p class="hint">${hint}</p>` : ''}${typeof coChip === 'function' ? coChip(e, i) : ''}<input class="exnote" data-f="exNote" data-ei="${i}" value="${esc(m.note || '')}" placeholder="${esc(notePh(e.id))}" aria-label="${esc(notePh(e.id, 1))}" autocomplete="off">${ED.mode === 'live' ? `<button class="restchip" data-a="exRest" data-ei="${i}">${ic('timer')} Descanso: ${e.rest ? mmss(e.rest) : 'sin temporizador'}</button>` : ''}<div class="sets c${cols.length}"><div class="shd"><span>Serie</span><span>Anterior</span>${cols.map(c => `<span>${c[0] === 'kg' && t === 'w' && ladoX(e.id) > 1 ? 'kg/lado' : c[1]}</span>`).join('')}<span>${ic('check')}</span></div>${rows}</div><button class="btn ghost" data-a="setAdd" data-ei="${i}">${ic('plus')} Añadir serie</button></article>`;
}
function rerenderEx(i){ const el = $(`#wkBody .exb[data-ei="${i}"]`); if (el && ED.w.ex[i]) el.outerHTML = exBlock(ED.w.ex[i], i); }
function renderBody(){ const b = $('#wkBody'); if (!b) return; b.innerHTML = ED.w.ex.map((e, i) => exBlock(e, i)).join(''); updStats(); }
function updStats(){ const v = $('#wkVol'), u = $('#wkVolU'), s = $('#wkSets'), vs = volShow(ED.w); if (v) v.textContent = n0(vs.v); if (u) u.textContent = vs.u; if (s) s.textContent = wSets(ED.w); }
const saveED = (d = 2500) => { if (ED && ED.mode === 'live') { ED.w.la = Date.now(); touchLive(d); } };
function isPR(id, s){
  const b = bestOf(id, ED.w.id); if (!b.n) return false;
  const t = exType(id), kg = num(s.kg) || 0, r = num(s.r) || 0;
  if (t === 't') return num(s.s) > b.s;
  if (t === 'bw') return r > b.r || (kg > b.kg + 0.01 && r >= 1);
  return e1(kg, r) > b.e1 + 0.05 || (kg > b.kg + 0.01 && r >= 1);
}
function pickForWk(){
  pickSheet({title: 'Añadir ejercicios', onPick: ids => {
    if (!ED) return;
    for (const id of ids) ED.w.ex.push(rellena(newEx(id)));
    saveED(); renderWk();
    setTimeout(() => { const l = $('#wkBody .exb:last-child'); if (l) l.scrollIntoView({block: 'start', behavior: 'smooth'}); }, 60);
  }});
}
function finalize(w){
  const o = {id: w.id, n: (w.n || '').trim() || 'Entreno', start: w.start, end: w.end || Date.now(), rid: w.rid || null, ex: []}; if (w.no && w.no.trim()) o.no = w.no.trim();
  for (const e of w.ex) {
    const t = exType(e.id), sets = [];
    for (const s of e.sets) {
      if (!s.done || !validSet(s, t)) continue;
      const r = {t: s.t || 'n'};
      for (const [f] of COLS[t]) { const v = num(s[f]); if (Number.isFinite(v)) r[f] = v; }
      if (s.pr) r.pr = 1;
      sets.push(r);
    }
    if (sets.length) o.ex.push(conSn(e, {id: e.id, reps: e.reps || '', rest: e.rest || 0, sets}));
  }
  return o;
}
function updCur(w){
  for (const e of w.ex) {
    const t = exType(e.id); if (t !== 'w' && t !== 'bw' && t !== 'as') continue;
    if ((exSessions(e.id)[0] || {}).w !== W[w.id]) continue;
    const kgs = e.sets.filter(s => s.t !== 'w' && Number.isFinite(+s.kg)).map(s => +s.kg); if (!kgs.length) continue;
    const m = exm(e.id); m.cur = t === 'as' ? Math.min(...kgs) : Math.max(...kgs); m.d = ds(new Date(w.start));
  }
  touchS();
}
function discardLive(){ LIVE.w = null; restStop(); touchLive(300); ED = null; closeWk(); wakeOff(); render(); }
function wEdit(id){
  if (LIVE.w) { toast('Termina antes el entreno en curso'); return; }
  const src = W[id]; if (!src) return;
  const w = clone(src);
  for (const e of w.ex) for (const s of e.sets) { for (const [f] of COLS[exType(e.id)]) if (s[f] != null) s[f] = ins(s[f]); s.done = true; }
  ED = {mode: 'edit', w, prev: {}}; closeAll(); openWk();
}

A.wStart = () => wStart();
A.rStart = t => wStart(t.dataset.id);
A.wOpen = () => openWk();
A.wMin = () => { if (ED && ED.mode === 'edit') { ED = LIVE.w ? {mode: 'live', w: LIVE.w, prev: {}} : null; closeWk(); render(); return; } closeWk(); render(); };
A.wAddEx = () => pickForWk();
A.wDiscard = async () => { if (await ask({t: '¿Descartar el entreno?', m: 'Se perderán las series que has apuntado en este entreno.', ok: 'Descartar', danger: true})) discardLive(); };
A.wFinish = async () => {
  const w = ED.w; let done = 0, pend = 0;
  for (const e of w.ex) for (const s of e.sets) s.done ? done++ : pend++;
  if (!done) { if (await ask({t: '¿Descartar el entreno?', m: 'No has marcado ninguna serie como hecha, así que no hay nada que guardar.', ok: 'Descartar', danger: true})) discardLive(); return; }
  if (pend && !await ask({t: '¿Terminar el entreno?', m: `Tienes ${plural(pend, 'serie')} sin marcar. No se guardarán.`, ok: 'Terminar'})) return;
  const fin = finalize(w); fin.end = Date.now() - acUlt(w) > 12e5 ? Math.max(fin.start + 6e4, acUlt(w)) : Date.now(); saveW(fin); updCur(fin);
  const prs = []; for (const e of fin.ex) for (const s of e.sets) if (s.pr) prs.push({id: e.id, s});
  let ups = []; try { if (typeof rkAfter === 'function') ups = rkAfter(); } catch (er) { console.error(er); }
  LIVE.w = null; restStop(); touchLive(300); ED = null; closeWk(); wakeOff(); render(); summarySheet(fin, prs, ups);
};
A.wSaveEdit = () => {
  const fin = finalize(ED.w);
  if (!fin.ex.length) { toast('El entreno no tiene ninguna serie completa'); return; }
  fin.end = ED.w.end || fin.end; saveW(fin); updCur(fin);
  ED = null; closeWk(); render(); toast('Entreno actualizado');
};
FI.wName = t => { ED.w.n = t.value.slice(0, 60); saveED(); };
FC.edDate = t => { if (!t.value) return; const d = pd(t.value), o = new Date(ED.w.start), dur = (ED.w.end || ED.w.start) - ED.w.start; d.setHours(o.getHours(), o.getMinutes()); ED.w.start = d.getTime(); ED.w.end = ED.w.start + dur; };
FI.edDur = t => { const m = num(t.value); if (m > 0 && m < 600) ED.w.end = ED.w.start + m * 60000; };
FI.setVal = t => {
  const e = ED.w.ex[+t.dataset.ei], s = e && e.sets[+t.dataset.si]; if (!s) return;
  const v = t.value.replace(/[^\d.,]/g, '').slice(0, 7);
  if (v !== t.value) t.value = v;
  s[t.dataset.k] = v; saveED(); updStats();
};
FI.exNote = t => { const e = ED.w.ex[+t.dataset.ei]; if (!e) return; exm(e.id).note = t.value.slice(0, 200); touchS(); };
A.setDone = t => {
  const i = +t.dataset.ei, si = +t.dataset.si, e = ED.w.ex[i], s = e && e.sets[si]; if (!s) return;
  const ty = exType(e.id);
  if (s.done) { s.done = false; delete s.pr; }
  else {
    for (const [f] of colsOf(e)) if (f !== 'rx' && (s[f] == null || s[f] === '')) { const v = phVal(e, si, f); if (v !== '') s[f] = v; }
    if (!validSet(s, ty)) {
      const need = ty === 'w' && !Number.isFinite(num(s.kg)) ? 'kg' : REQ[ty];
      toast({kg: 'Escribe el peso', r: 'Escribe las repeticiones', s: 'Escribe los segundos', min: 'Escribe los minutos'}[need]);
      const inp = $(`#wkBody .exb[data-ei="${i}"] input[data-si="${si}"][data-k="${need}"]`); if (inp) inp.focus();
      return;
    }
    s.done = true;
    if ((ty === 'w' || ty === 'bw' || ty === 't') && s.t !== 'w' && isPR(e.id, s)) { s.pr = 1; toast(`Nuevo récord en ${exName(e.id)}`); }
    else if ((ty === 'bw' || ty === 't') && s.t !== 'w') { const bt = beatPrev(e, si); if (bt) toast(bt); }
    if (ED.mode === 'live' && ssDone(i) && e.rest > 0) restStart(e.rest, exName(e.id));
    if (S.set.vib) { try { navigator.vibrate && navigator.vibrate(25); } catch (er) { /* nada */ } }
  }
  saveED(1500); rerenderEx(i); updStats();
};
A.setPrev = t => {
  const i = +t.dataset.ei, si = +t.dataset.si, e = ED.w.ex[i]; if (!e) return;
  const p = prevOf(e.id)[si]; if (!p) return;
  for (const [f] of COLS[exType(e.id)]) if (p[f] != null) e.sets[si][f] = ins(p[f]);
  saveED(); rerenderEx(i); updStats();
};
A.setAdd = t => {
  const i = +t.dataset.ei, e = ED.w.ex[i]; if (!e) return;
  const ns = {t: 'n', done: ED.mode === 'edit'};
  if (ED.mode === 'edit') { const last = e.sets[e.sets.length - 1]; if (last) for (const [f] of COLS[exType(e.id)]) if (last[f] != null) ns[f] = last[f]; }
  e.sets.push(ns); saveED(); rerenderEx(i);
};
A.setType = t => {
  const i = +t.dataset.ei, si = +t.dataset.si, e = ED.w.ex[i]; if (!e) return;
  const set = e.sets[si];
  menu(`Serie ${setLabel(e, si)}`, [...STYPES.map(([k, l]) => ({l, on: set.t === k, fn: () => { set.t = k; if (k === 'w') delete set.pr; saveED(); rerenderEx(i); updStats(); }})),
    {l: 'Borrar serie', ic: 'trash', danger: true, fn: () => {
      const old = e.sets.splice(si, 1)[0]; if (!e.sets.length) e.sets.push({t: 'n', done: ED.mode === 'edit'});
      saveED(); rerenderEx(i); updStats();
      toast('Serie borrada', () => { if (!ED || ED.w.ex[i] !== e) return; e.sets.splice(si, 0, old); saveED(); rerenderEx(i); updStats(); });
    }}]);
};
A.exRest = t => {
  const i = +t.dataset.ei, e = ED.w.ex[i]; if (!e) return;
  menu(`Descanso · ${exName(e.id)}`, RESTS.map(s => ({l: s ? mmss(s) : 'Sin temporizador', on: e.rest === s, fn: () => { e.rest = s; exm(e.id).rest = s; touchS(); saveED(); rerenderEx(i); }})));
};
const mvEx = (i, d) => { const a = ED.w.ex; [a[i], a[i + d]] = [a[i + d], a[i]]; saveED(); renderBody(); };
A.exMenu = t => {
  const i = +t.dataset.ei, e = ED.w.ex[i]; if (!e) return;
  const x = exGet(e.id) || {};
  const items = [{l: 'Historial y ajustes de la máquina', ic: 'hist', fn: () => exSheet(e.id)}];
  if (x.eq === 'bar' || x.eq === 'mp') items.push({l: 'Calculadora de discos', ic: 'disc', fn: () => plateSheet(num(e.sets.find(s => s.kg)?.kg) || num(phVal(e, 0, 'kg')) || '')});
  if (x.t === 'w') items.push({l: 'Series de calentamiento', ic: 'fire', fn: () => wuSheet(num(e.sets.find(s => s.t !== 'w' && s.kg)?.kg) || num(phVal(e, 0, 'kg')) || '', x.eq === 'bar' || x.eq === 'mp' ? 'bar' : x.eq === 'man' ? 'db' : 'maq',
    (list, kg) => { e.sets = [...list.map(w => ({t: 'w', kg: w.kg, r: w.r, done: ED.mode === 'edit'})), ...e.sets.filter(st => !(st.t === 'w' && !st.done && !st.kg))]; const m = exm(e.id); if (m.cur == null && kg > 0) { m.cur = kg; touchS(); } saveED(); rerenderEx(i); updStats(); })});
  if (x.t === 'bw' && modeOf() !== 'g' && !colsHasKg(e)) { const m = S.exm[e.id] || {}; items.push({l: m.lastre ? 'Quitar la columna de lastre' : 'Añadir lastre (+kg)', ic: 'dumb', fn: () => { const mm = exm(e.id); if (mm.lastre) delete mm.lastre; else mm.lastre = 1; touchS(); rerenderEx(i); }}); }
  if (i < ED.w.ex.length - 1) items.push({l: e.sn ? 'Separar la superserie' : 'Superserie con el siguiente', ic: 'link', on: !!e.sn, fn: () => { if (e.sn) delete e.sn; else e.sn = 1; saveED(); renderBody(); }});
  if (i > 0) items.push({l: 'Subir', ic: 'up', fn: () => mvEx(i, -1)});
  if (i < ED.w.ex.length - 1) items.push({l: 'Bajar', ic: 'down', fn: () => mvEx(i, 1)});
  items.push({l: 'Cambiar por otro ejercicio', ic: 'swap', fn: () => pickSheet({multi: false, par: e.id, title: 'Cambiar ejercicio', onPick: ids => {
    const nid = ids[0]; if (!nid || !ED) return;
    e.id = nid; e.rest = exRest(nid); e.reps = exType(nid) === 'w' ? (e.reps || '8-12') : '';
    for (const s of e.sets) { for (const k of ['kg', 'r', 'rx', 's', 'min', 'km']) delete s[k]; if (ED.mode === 'live') s.done = false; delete s.pr; }
    saveED(); renderBody();
  }})});
  items.push({l: 'Quitar ejercicio', ic: 'trash', danger: true, fn: () => {
    const old = ED.w.ex.splice(i, 1)[0]; saveED(); renderBody();
    toast('Ejercicio quitado', () => { if (!ED) return; ED.w.ex.splice(i, 0, old); saveED(); renderBody(); });
  }});
  menu(exName(e.id), items);
};

/* ===== hojas de entreno ===== */
function summarySheet(w, prs, ups){
  if (typeof rkDefs === 'function') rkDefs(); const lgx = typeof logFin === 'function' ? logFin() : '';
  openSheet({kind: 'sum', id: w.id, render: () => ({
    h: `<div class="shtt"><h2>Entreno guardado</h2><p class="muted small">${esc(w.n)} · ${fdur(w.end - w.start)}</p></div>${xBtn}`,
    b: `${ups && ups.length && typeof rkUpHTML === 'function' ? rkUpHTML(ups) : ''}${lgx}<div class="tiles">${volTile(w)}<div class="tile"><b>${wSets(w)}</b><span>${wSets(w) === 1 ? 'serie efectiva' : 'series efectivas'}</span></div><div class="tile"><b>${w.ex.length}</b><span>${w.ex.length === 1 ? 'ejercicio' : 'ejercicios'}</span></div><div class="tile"><b>${prs.length}</b><span>${prs.length === 1 ? 'récord' : 'récords'}</span></div></div>${prs.length ? `<section><h3>Récords de hoy</h3><div class="hist">${prs.map(p => `<div class="hrow"><span>${esc(exName(p.id))}</span><span>${esc(fmtSet(p.s, exType(p.id)))} <span class="prb">PR</span></span></div>`).join('')}</div></section>` : ''}${typeof estCard === 'function' ? estCard(w) : ''}<label class="f">Nota del entreno<textarea class="in" rows="2" data-f="wNoteS" placeholder="Cómo te has sentido, molestias, qué cambiar…">${esc(w.no || '')}</textarea></label>`,
    f: `<button class="btn sec" data-a="wShare">${ic('share')} Compartir</button>${w.rid ? '' : '<button class="btn sec" data-a="saveAsRoutine">Guardar como rutina</button>'}<button class="btn pri" data-a="shClose">Hecho</button>`})});
}
A.saveAsRoutine = (t, ev, o) => {
  const w = W[o.id]; if (!w) return;
  matR();
  const r = {id: 'r' + uid(), n: w.n, ex: w.ex.map(e => conSn(e, {id: e.id, sets: e.sets.filter(s => s.t !== 'w').length || e.sets.length, reps: e.reps || '', rest: e.rest || exRest(e.id)}))};
  const rm = rGuess(r); if (rm) r.m = rm;
  S.rout.push(r); w.rid = r.id; saveW(w); touchS(); closeSheet(o); render(); toast('Rutina guardada');
};
function wViewSheet(id){
  openSheet({kind: 'wv', id, render: o => {
    const w = W[o.id]; if (!w) return {h: xBtn, b: '<p class="empty">Este entreno ya no existe.</p>'};
    return {h: `<div class="shtt"><h2>${esc(w.n)}</h2><p class="muted small">${esc(fdayTs(w.start))} · ${hhmm(w.start)} · ${fdur((w.end || w.start) - w.start)}</p></div><button class="icb" data-a="wShare" aria-label="Compartir este entreno">${ic('share')}</button>${xBtn}`,
      b: `<div class="tiles">${volTile(w)}<div class="tile"><b>${wSets(w)}</b><span>${wSets(w) === 1 ? 'serie efectiva' : 'series efectivas'}</span></div><div class="tile"><b>${wPRs(w)}</b><span>${wPRs(w) === 1 ? 'récord' : 'récords'}</span></div></div>${w.no ? `<p class="wno">${esc(w.no)}</p>` : ''}${w.ex.map(e => { const t = exType(e.id); let n = 0; return `<section><button class="exhb" data-a="exOpen" data-id="${esc(e.id)}">${exThumb(e.id, 'sm')}<span class="exn">${esc(exName(e.id))}</span></button><div class="hist">${e.sets.map(s => `<div class="hrow"><span>${s.t === 'n' ? 'Serie ' + (++n) : {w: 'Calentamiento', d: 'Drop set', f: 'Al fallo'}[s.t] || 'Serie'}</span><span>${esc(fmtSet(s, t))}${s.pr ? ' <span class="prb">PR</span>' : ''}</span></div>`).join('')}</div></section>`; }).join('')}`,
      f: `<button class="btn ghost danger" data-a="wDelete">Borrar</button><button class="btn sec" data-a="wRepeat">Repetir</button><button class="btn pri" data-a="wEditGo">${ic('lapiz')} Editar</button>`};
  }});
}
A.wView = t => wViewSheet(t.dataset.id);
A.wEditGo = (t, ev, o) => wEdit(o.id);
A.wRepeat = (t, ev, o) => { const w = W[o.id]; if (!w) return; if (LIVE.w) { toast('Ya tienes un entreno en curso'); return; } closeAll(); wStart(null, w); };
A.wDelete = async (t, ev, o) => {
  const w = W[o.id]; if (!w) return;
  if (!await ask({t: '¿Borrar este entreno?', m: `${w.n}, ${fdayTs(w.start).toLowerCase()}. No se puede deshacer.`, ok: 'Borrar', danger: true})) return;
  delete W[o.id]; tomb('w', o.id); queue('w/' + o.id); touchS(); closeSheet(o); render(); toast('Entreno borrado');
};

/* ===== rutinas ===== */
function routineSheet(r){
  openSheet({kind: 'rout', st: {r: r ? clone(r) : {id: 'r' + uid(), n: '', ex: []}, isNew: !r}, render: rtRender});
}
function rtRender(o){
  const r = o.st.r;
  return {h: `<h2>${o.st.isNew ? 'Nueva rutina' : 'Editar rutina'}</h2>${xBtn}`,
    b: `<label class="f">Nombre<input class="in" data-f="rtName" value="${esc(r.n)}" placeholder="Ej.: Torso A" autocomplete="off"></label>${r.ex.length ? r.ex.map((e, i) => `<div class="rte"><div class="rteh">${exThumb(e.id, 'sm')}<b>${esc(exName(e.id))}</b><div class="rtea"><button class="icb" data-a="rtMv" data-i="${i}" data-d="-1" aria-label="Subir"${i ? '' : ' disabled'}>${ic('up')}</button><button class="icb" data-a="rtMv" data-i="${i}" data-d="1" aria-label="Bajar"${i < r.ex.length - 1 ? '' : ' disabled'}>${ic('down')}</button><button class="icb" data-a="rtDel" data-i="${i}" aria-label="Quitar">${ic('x')}</button></div></div><div class="rteg"><div class="step">Series<div><button class="sb" data-a="rtSets" data-i="${i}" data-d="-1" aria-label="Una serie menos">−</button><b>${e.sets}</b><button class="sb" data-a="rtSets" data-i="${i}" data-d="1" aria-label="Una serie más">+</button></div></div><label class="f">Reps<input class="in" data-f="rtReps" data-i="${i}" value="${esc(e.reps || '')}" placeholder="${isCalM() ? 'fallo, 8-12…' : '8-12'}" autocomplete="off"></label><label class="f">Descanso<select class="in" data-f="rtRest" data-i="${i}">${restOpts(e.rest != null ? e.rest : exRest(e.id))}</select></label></div>${i < r.ex.length - 1 ? `<button class="chip sschip" data-a="rtSn" data-i="${i}" aria-pressed="${!!e.sn}">${ic('link')} ${e.sn ? 'En superserie con el siguiente' : 'Superserie con el siguiente'}</button>` : ''}</div>`).join('') : '<p class="empty">Añade los ejercicios de esta rutina.</p>'}<button class="btn sec wide" data-a="rtAdd">${ic('plus')} Añadir ejercicios</button><label class="chkrow"><input type="checkbox" data-f="rtPlan"${r.plan ? ' checked' : ''}>En mi rotación semanal: la app te dice cuál te toca</label>`,
    f: `${o.st.isNew ? '' : '<button class="btn ghost danger" data-a="rtRemove">Borrar</button>'}<button class="btn pri" data-a="rtSave">Guardar rutina</button>`};
}
A.rNew = () => routineSheet(null);
FI.rtName = (t, ev, o) => { o.st.r.n = t.value.slice(0, 50); };
FC.rtPlan = (t, ev, o) => { o.st.r.plan = t.checked ? 1 : 0; };
FI.rtReps = (t, ev, o) => { o.st.r.ex[+t.dataset.i].reps = t.value.slice(0, 12); };
FC.rtRest = (t, ev, o) => { o.st.r.ex[+t.dataset.i].rest = +t.value; };
A.rtSets = (t, ev, o) => { const e = o.st.r.ex[+t.dataset.i]; e.sets = clamp((+e.sets || 0) + +t.dataset.d, 1, 12); renderSheet(o); };
A.rtMv = (t, ev, o) => { const a = o.st.r.ex, i = +t.dataset.i, j = i + +t.dataset.d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; renderSheet(o); };
A.rtDel = (t, ev, o) => { o.st.r.ex.splice(+t.dataset.i, 1); renderSheet(o); };
A.rtAdd = (t, ev, o) => pickSheet({title: 'Añadir a la rutina', onPick: ids => { for (const id of ids) o.st.r.ex.push({id, sets: 3, reps: exType(id) === 'w' ? '8-12' : '', rest: exRest(id)}); renderSheet(o); }});
A.rtSave = (t, ev, o) => {
  const r = o.st.r; r.n = (r.n || '').trim() || 'Rutina';
  if (!r.ex.length) { toast('Añade al menos un ejercicio'); return; }
  if (o.st.isNew && !r.m) { const g = rGuess(r); if (g) r.m = g; }
  matR(); const i = S.rout.findIndex(x => x.id === r.id);
  if (i >= 0) S.rout[i] = r; else S.rout.push(r);
  untomb('r', r.id); touchS(); closeSheet(o); render(); toast('Rutina guardada');
};
function delRoutine(id){
  matR(); const i = S.rout.findIndex(x => x.id === id); if (i < 0) return;
  const old = S.rout.splice(i, 1)[0]; tomb('r', old.id); touchS(); render();
  toast('Rutina borrada', () => { S.rout.splice(i, 0, old); untomb('r', old.id); touchS(); render(); });
}
A.rtRemove = (t, ev, o) => { closeSheet(o); delRoutine(o.st.r.id); };
A.rMenu = t => {
  const r = routines().find(x => x.id === t.dataset.id); if (!r) return;
  menu(r.n, [{l: 'Editar', ic: 'pen', fn: () => routineSheet(r)},
    {l: 'Compartir', ic: 'share', fn: () => rutShare([r], r.n)},
    {l: 'Duplicar', ic: 'copy', fn: () => { matR(); const c = clone(r); c.id = 'r' + uid(); c.n = r.n + ' (copia)'; S.rout.push(c); touchS(); render(); }},
    {l: 'Borrar', ic: 'trash', danger: true, fn: () => delRoutine(r.id)}]);
};

/* ===== elegir ejercicios ===== */
function pickSheet(opt){
  return openSheet({kind: 'pick', cls: 'tall', st: {q: '', g: 'all', sel: [], multi: opt.multi !== false, onPick: opt.onPick, solo: opt.solo, par: opt.par, title: opt.title || 'Añadir ejercicios'}, render: pkRender});
}
const pkFoot = o => `<button class="btn pri" data-a="pkDone"${o.st.sel.length ? '' : ' disabled'}>${o.st.sel.length ? `Añadir ${plural(o.st.sel.length, 'ejercicio')}` : 'Elige uno o varios'}</button>`;
function pkRender(o){
  const st = o.st;
  return {h: `<h2>${esc(st.title)}</h2>${xBtn}`,
    b: `<div class="sbox">${ic('search')}<input class="in" data-f="pkQ" placeholder="${modeOf() === 'c' ? 'Buscar: flexiones, dominadas…' : 'Buscar: jalón, prensa, curl…'}" value="${esc(st.q)}" aria-label="Buscar ejercicio" autocomplete="off"></div><div class="chips">${[['all', 'Todos'], ...GROUPS].map(([g, l]) => `<button class="chip" data-a="pkG" data-g="${g}" aria-pressed="${st.g === g}">${esc(l)}</button>`).join('')}</div><div id="pkList">${pkList(o)}</div>${st.solo ? '' : `<button class="btn sec wide" data-a="exNew">${ic('plus')} ${modeOf() === 'c' ? 'Crear ejercicio' : 'Crear máquina o ejercicio'}</button>`}`,
    f: st.multi ? pkFoot(o) : ''};
}
function pkList(o){
  const st = o.st, tk = toks(st.q), used = new Map();
  wlist().slice(0, 30).forEach((w, wi) => w.ex.forEach(e => { if (!used.has(e.id)) used.set(e.id, wi); }));
  const list = allEx().filter(e => (st.solo ? !!LIBM[e.id] : !S.hid.includes(e.id)) && (st.g === 'all' || e.g === st.g) && tk.every(t => norm(exName(e.id) + ' ' + EQ[e.eq] + ' ' + GN[e.g]).includes(t)));
  const ru = id => used.has(id) ? used.get(id) : 999;
  list.sort((a, b) => (!tk.length ? ru(a.id) - ru(b.id) : 0) || gOrder[a.g] - gOrder[b.g] || popIx(a.id) - popIx(b.id) || exName(a.id).localeCompare(exName(b.id), 'es'));
  if (!list.length) return '<p class="empty">No hay ningún ejercicio con ese nombre. Créalo con el botón de abajo.</p>';
  const pr = st.par && !tk.length && st.g === 'all' ? parecidos(st.par) : [];
  return [...pr, ...list.filter(e => !pr.includes(e))].map((e, i) => { const on = st.sel.includes(e.id); return (pr.length && i === 0 ? '<h3>Parecidos</h3>' : pr.length && i === pr.length ? '<h3 style="margin-top:12px">Todos</h3>' : '') + `<button class="pkrow${on ? ' on' : ''}" data-a="pkTog" data-id="${esc(e.id)}" aria-pressed="${on}">${exThumb(e.id, 'sm')}<span class="exn2"><b>${esc(exName(e.id))}</b><small>${esc(GN[e.g] || '')} · ${esc(EQ[e.eq] || '')}${used.has(e.id) ? ' · hecho hace poco' : ''}</small></span>${on ? ic('check') : ''}</button>`; }).join('');
}
FI.pkQ = (t, ev, o) => { o.st.q = t.value; $('#pkList', o.el).innerHTML = pkList(o); };
A.pkG = (t, ev, o) => { o.st.g = t.dataset.g; $$('.chip', o.el).forEach(c => c.setAttribute('aria-pressed', String(c.dataset.g === o.st.g))); $('#pkList', o.el).innerHTML = pkList(o); };
A.pkTog = (t, ev, o) => {
  const id = t.dataset.id;
  if (!o.st.multi) { closeSheet(o); o.st.onPick([id]); return; }
  const i = o.st.sel.indexOf(id); if (i >= 0) o.st.sel.splice(i, 1); else o.st.sel.push(id);
  $('#pkList', o.el).innerHTML = pkList(o); $('.shf', o.el).innerHTML = pkFoot(o);
};
A.pkDone = (t, ev, o) => { const ids = o.st.sel.slice(); closeSheet(o); o.st.onPick(ids); };

/* ===== crear máquina o ejercicio ===== */
function newExSheet(){
  const c = modeOf() === 'c';
  openSheet({kind: 'newex', cls: 'narrow', st: {n: '', g: MQ.g !== 'all' && MQ.g !== 'hab' ? MQ.g : 'pecho', eq: c ? 'sue' : 'maq', t: c ? 'bw' : 'w'}, render: o => ({h: `<h2>${c ? 'Nuevo ejercicio' : 'Nueva máquina o ejercicio'}</h2>${xBtn}`,
    b: `<label class="f">Nombre<input class="in" data-f="nxN" value="${esc(o.st.n)}" placeholder="${c ? 'Ej.: Flexiones con palmada' : 'Ej.: Press de pecho Hammer'}" autocomplete="off"></label><label class="f">Grupo muscular<select class="in" data-f="nxG">${GROUPS.map(([g, l]) => `<option value="${g}"${o.st.g === g ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label><label class="f">Equipo<select class="in" data-f="nxE">${Object.entries(EQ).map(([k, l]) => `<option value="${k}"${o.st.eq === k ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label><label class="f">Qué apuntas<select class="in" data-f="nxT">${Object.entries(TYPES).map(([k, l]) => `<option value="${k}"${o.st.t === k ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`,
    f: '<button class="btn pri" data-a="nxSave">Crear</button>'})});
}
A.exNew = () => newExSheet();
A.exLike = (t, ev, o) => pickSheet({multi: false, title: 'Elegir animación', solo: 1, onPick: ids => { const x = S.cex.find(e => e.id === o.id); if (!x || !LIBM[ids[0]]) return; x.like = ids[0]; touchS(); renderSheet(o); toast('Animación cambiada'); }});
FI.nxN = (t, ev, o) => { o.st.n = t.value; };
FC.nxG = (t, ev, o) => { o.st.g = t.value; };
FC.nxE = (t, ev, o) => { o.st.eq = t.value; if (t.value === 'car') { o.st.t = 'c'; o.st.g = 'cardio'; } else if (['pc', 'sue', 'bfi', 'par'].includes(t.value) && o.st.t === 'w') o.st.t = 'bw'; renderSheet(o); };
FC.nxT = (t, ev, o) => { o.st.t = t.value; };
A.nxSave = (t, ev, o) => {
  const n = o.st.n.trim(); if (!n) { toast('Ponle un nombre'); return; }
  const e = {id: 'x' + uid(), n: n.slice(0, 60), g: o.st.g, eq: o.st.eq, t: o.st.t, inc: o.st.eq === 'man' ? 2 : (o.st.eq === 'bar' || o.st.eq === 'mp' || o.st.t === 'bw') ? 2.5 : 5, m: modeOf()};
  S.cex.push(e); touchS(); closeSheet(o); toast('Creado');
  const pk = SH.find(x => x.kind === 'pick');
  if (pk) { if (!pk.st.multi) { closeSheet(pk); pk.st.onPick([e.id]); return; } pk.st.sel.push(e.id); pk.st.q = ''; renderSheet(pk); return; }
  render(); exSheet(e.id);
};

/* ===== ficha de máquina ===== */
function exSheet(id){
  if (!exGet(id)) { toast('Este ejercicio ya no existe'); return; }
  openSheet({kind: 'ex', id, render: exRender, onClose: () => { render(); if (ED && !$('#wk').hidden) renderBody(); }});
}
function sessMetric(e, t){
  const w = e.sets.filter(s => s.t !== 'w');
  if (t === 'w') return Math.max(0, ...w.map(s => e1(+s.kg || 0, +s.r || 0)));
  if (t === 't') return Math.max(0, ...w.map(s => +s.s || 0));
  if (t === 'c') return w.reduce((a, s) => a + (+s.min || 0), 0);
  return Math.max(0, ...w.map(s => +s.r || 0));
}
function exRender(o){
  const id = o.id, x = exGet(id) || {}, m = S.exm[id] || {}, t = x.t || 'w', ses = exSessions(id), b = bestOf(id), custom = !LIBM[id], hidden = S.hid.includes(id);
  const xs = exStyle(id), tips = exTips(id);
  const yt = 'https://www.youtube.com/results?search_query=' + encodeURIComponent('cómo hacer ' + (x.n || exName(id)).replace(/\(.*?\)/g, '').trim() + ' técnica');
  const an = typeof anSVG === 'function' ? anSVG(id, {label: 'Animación de ' + exName(id)}) : '';
  let body = an ? `<section class="exanim"><div class="anbox" style="--gc:${xs.c}">${an}</div><p class="ancap">${t === 'c' ? `<span>${esc(anCap(id))}</span>` : `<button class="link" data-a="guiIr">${ic('guia')} Haz la serie conmigo</button>`}<a class="link" href="${esc(yt)}" target="_blank" rel="noopener">${ic('video')} YouTube</a></p></section>` : '';
  body += `<section class="exhero" style="--gc:${xs.c}"><div class="maps">${bodySvg('F', xs.st)}${bodySvg('B', xs.st)}</div><div class="mus"><div><span class="lab">Trabaja sobre todo</span><div class="gchips">${xs.mu.p.map(k => `<span class="gchip" style="--gc:${xs.c}"><i></i>${esc(MUS[k] || k)}</span>`).join('')}</div></div>${xs.mu.s.length ? `<div><span class="lab">También</span><div class="gchips">${xs.mu.s.map(k => `<span class="gchip soft" style="--gc:${xs.c}"><i></i>${esc(MUS[k] || k)}</span>`).join('')}</div></div>` : ''}${an ? '' : `<a class="btn glass2" href="${esc(yt)}" target="_blank" rel="noopener">${ic('video')} Ver vídeos de la técnica</a>`}</div></section>`;
  if (typeof mqNom === 'function') body += mqNom(id);
  if (tips.length) body += `<section><div class="cardh"><h3>Cómo hacerlo</h3>${vozBtn()}</div><ol class="tips">${tips.map(tp => `<li>${esc(tp)}</li>`).join('')}</ol></section>`;
  const errs = typeof anErrs === 'function' ? anErrs(id) : [];
  if (errs.length) body += `<section><h3>Errores comunes</h3><ul class="errs">${errs.map(tp => `<li>${esc(tp)}</li>`).join('')}</ul></section>`;
  const cx = exCalTx(id);
  if (t === 'w' || t === 'as' || (t === 'bw' && (!cx || num(m.cur) > 0 || m.lastre))) body += `<div class="cur"><span class="lab">${t === 'as' ? 'Ayuda actual' : t === 'bw' ? 'Lastre actual' : 'Peso de trabajo'}<small>${m.d ? 'actualizado: ' + esc(fday(m.d).toLowerCase()) : 'apúntalo aquí o se rellena al terminar un entreno'}</small></span><span class="stepper"><button class="sb" data-a="curStep" data-d="-1" aria-label="Bajar">−</button><input inputmode="decimal" data-f="exmCur" value="${esc(ins(m.cur))}" placeholder="0" aria-label="Kilos" autocomplete="off"><button class="sb" data-a="curStep" data-d="1" aria-label="Subir">+</button></span></div>${typeof coFicha === 'function' ? coFicha(id) : ''}`;
  if (ses.length) {
    const tiles = t === 'w' ? [[n1(b.kg) + ' kg', 'mejor peso'], [n1(b.e1) + ' kg', '1RM estimado'], [b.set ? fmtSet(b.set, t) : '—', 'mejor serie'], [String(ses.length), 'sesiones']]
      : t === 't' ? [[n0(b.s) + ' s', 'mejor tiempo'], [String(ses.length), 'sesiones']]
      : t === 'c' ? [[n1(b.min) + ' min', 'sesión más larga'], [n2(b.km) + ' km', 'más distancia'], [String(ses.length), 'sesiones']]
      : [[n0(b.r), 'más repeticiones'], [String(ses.length), 'sesiones']];
    body += `<div class="tiles">${tiles.map(([v, l]) => `<div class="tile"><b>${esc(v)}</b><span>${l}</span></div>`).join('')}</div>`;
    const pts = ses.slice().reverse().map(({w, e}) => ({x: w.start, y: sessMetric(e, t)})).filter(p => p.y > 0);
    if (pts.length >= 2) {
      CH.set('ex', {pts, unit: t === 'w' ? 'kg' : t === 't' ? 's' : t === 'c' ? 'min' : 'reps'});
      body += `<section><h3>${t === 'w' ? 'Progreso del 1RM estimado' : t === 'c' ? 'Minutos por sesión' : t === 't' ? 'Mejor tiempo por sesión' : 'Mejores repeticiones por sesión'}</h3><div class="fig" data-ch="ex"><svg></svg></div></section>`;
    } else body += '<p class="note">Con dos sesiones o más verás aquí la gráfica de progreso.</p>';
    if (t === 'w' && b.e1 > 0) body += `<section><h3>Pesos estimados según repeticiones</h3><div class="scroll"><table class="rmt"><tr><th>Reps</th>${[1, 3, 5, 8, 10, 12].map(r => `<th>${r}</th>`).join('')}</tr><tr><td>kg</td>${[1, 3, 5, 8, 10, 12].map(r => `<td>${n1(rmFor(b.e1, r, exInc(id)))}</td>`).join('')}</tr></table></div><p class="note">Fórmula de Epley a partir de tu mejor serie, redondeado a saltos de ${n2(exInc(id))} kg.</p></section>`;
    body += `<section><h3>Historial</h3><div class="hist">${ses.slice(0, 12).map(({w, e}) => `<div class="hrow"><span>${esc(fdayTs(w.start))}</span><span>${esc(setsLine(e.sets, t) || '—')}</span></div>`).join('')}</div>${ses.length > 12 ? `<p class="note">Y ${plural(ses.length - 12, 'sesión', 'sesiones')} más.</p>` : ''}</section>`;
  } else body += '<p class="empty">Aún no lo has hecho en ningún entreno. Cuando lo hagas verás aquí tus marcas, la gráfica y el historial.</p>';
  body += parHTML(id);
  body += `<label class="f">${cx ? 'Notas' : 'Ajustes de la máquina'}<textarea class="in" data-f="exmNote" placeholder="${cx ? 'Agarre, altura de la barra, progresión que usas…' : 'Asiento en 4, respaldo en 2, agarre neutro…'}">${esc(m.note || '')}</textarea></label><div class="grid2"><label class="f">Descanso<select class="in" data-f="exmRest">${restOpts(exRest(id))}</select></label>${t === 'w' || t === 'as' || (t === 'bw' && (!cx || num(m.cur) > 0 || m.lastre)) ? `<label class="f">Salto de peso<select class="in" data-f="exmInc">${[0.5, 1, 1.25, 2, 2.5, 5, 10].map(v => `<option value="${v}"${exInc(id) === v ? ' selected' : ''}>${n2(v)} kg</option>`).join('')}</select></label>` : '<span></span>'}</div>${t === 'w' && x.eq !== 'man' ? `<label class="f">El peso que apunto es<select class="in" data-f="exmLado"><option value="0">el total</option><option value="1"${m.lado ? ' selected' : ''}>el de cada lado (se cuenta doble)</option></select></label>` : ''}${custom ? `<div class="likeb">${anMini(id)}<span>Animación: ${esc((LIBM[anKey(id)] || {}).n || 'ninguna')}<small>${x.like ? 'La has elegido tú' : 'La más parecida que tengo'}</small></span><button class="btn sec sm" data-a="exLike">Cambiar</button></div>` : ''}<label class="f">${cx ? 'Tu nombre para este ejercicio' : 'Nombre en tu gimnasio'}<input class="in" data-f="exmName" value="${esc(m.nm || '')}" placeholder="${esc(x.n || '')}" autocomplete="off"></label>`;
  return {h: `<div class="shtt"><h2>${esc(exName(id))}</h2><p class="muted small">${esc(GN[x.g] || '')} · ${esc(EQ[x.eq] || '')} · ${esc(TYPES[t])}</p></div>${xBtn}`, b: body,
    f: `<button class="btn ghost${hidden ? '' : ' danger'}" data-a="exHide">${hidden ? 'Volver a mostrar' : cx ? 'Ocultar de la lista' : 'No está en mi gimnasio'}</button>${custom ? '<button class="btn ghost danger" data-a="exDel">Borrar</button>' : ''}<button class="btn pri" data-a="shClose">Hecho</button>`};
}
A.exOpen = t => exSheet(t.dataset.id);
FI.exmCur = (t, ev, o) => { const v = num(t.value), m = exm(o.id); if (Number.isFinite(v)) { m.cur = Math.round(v * 100) / 100; m.d = ds(); } else delete m.cur; touchS(); };
A.curStep = (t, ev, o) => { const m = exm(o.id); m.cur = Math.max(0, Math.round(((m.cur || 0) + exInc(o.id) * +t.dataset.d) * 100) / 100); m.d = ds(); touchS(); const inp = $('input[data-f="exmCur"]', o.el); if (inp) inp.value = ins(m.cur); };
FI.exmNote = (t, ev, o) => { exm(o.id).note = t.value.slice(0, 300); touchS(); };
FC.exmRest = (t, ev, o) => { exm(o.id).rest = +t.value; touchS(); };
FC.exmInc = (t, ev, o) => { exm(o.id).inc = +t.value; touchS(); renderSheet(o); };
FI.exmName = (t, ev, o) => { const v = t.value.trim().slice(0, 60), m = exm(o.id); if (v) m.nm = v; else delete m.nm; touchS(); };
A.exHide = (t, ev, o) => {
  const i = S.hid.indexOf(o.id); if (i >= 0) S.hid.splice(i, 1); else S.hid.push(o.id);
  touchS(); closeSheet(o); toast(i >= 0 ? 'Vuelve a estar en la lista' : 'Oculta de la lista. La recuperas en «Ver ocultas».');
};
A.exDel = async (t, ev, o) => {
  if (!await ask({t: '¿Borrar este ejercicio?', m: 'Tus entrenos pasados lo conservan, pero dejará de aparecer en la lista.', ok: 'Borrar', danger: true})) return;
  const e = S.cex.find(x => x.id === o.id); if (e) e.gone = 1;
  touchS(); closeSheet(o);
};

/* ===== calculadoras y cronómetro grande ===== */
function plateSheet(kg){
  openSheet({kind: 'plates', cls: 'narrow', st: {kg: kg || '', bar: S.set.bar}, render: o => ({h: `<h2>Calculadora de discos</h2>${xBtn}`,
    b: `<div class="grid2"><label class="f">Peso total (kg)<input class="in big" inputmode="decimal" data-f="plKg" value="${esc(ins(o.st.kg))}" placeholder="100" autocomplete="off"></label><label class="f">Barra<select class="in" data-f="plBar">${[20, 15, 10, 0].map(v => `<option value="${v}"${+o.st.bar === v ? ' selected' : ''}>${v ? v + ' kg' : 'Sin barra'}</option>`).join('')}</select></label></div><div id="plOut">${plOut(o.st)}</div><p class="note">Discos de 25, 20, 15, 10, 5, 2,5 y 1,25 kg, pintados con los colores olímpicos.</p>`})});
}
function plOut(st){
  const kg = num(st.kg), bar = +st.bar || 0;
  if (!(kg > 0)) return '<p class="empty">Escribe el peso total que quieres cargar.</p>';
  if (kg < bar) return `<p class="err">Es menos que la barra sola (${bar} kg).</p>`;
  let side = (kg - bar) / 2; const out = [];
  for (const p of [25, 20, 15, 10, 5, 2.5, 1.25]) while (side >= p - 1e-9) { out.push(p); side -= p; }
  const rest = Math.round(side * 200) / 100;
  return `${plateDraw(out)}<p class="tl" style="margin-top:8px">${out.length ? 'Por lado: ' + out.map(n2).join(' + ') + ' kg' : 'Solo la barra'}</p>${rest > 0 ? `<p class="note">No cuadra exacto con estos discos. Lo más cercano por debajo es ${n2(kg - rest)} kg.</p>` : ''}`;
}
function plateDraw(list){
  const PW = {25: 30, 20: 26, 15: 22, 10: 18, 5: 14, 2.5: 10, 1.25: 8}, PH = {25: 150, 20: 150, 15: 150, 10: 150, 5: 96, 2.5: 78, 1.25: 64};
  const PC = {25: '#d0302a', 20: '#1a55d0', 15: '#e0a200', 10: '#13874b', 5: '#f2f2ef', 2.5: '#3a3d43', 1.25: '#a3a8af'};
  const cy = 90; let x = 72, plates = '';
  for (const p of list) { plates += `<rect x="${x}" y="${cy - PH[p] / 2}" width="${PW[p]}" height="${PH[p]}" rx="5" fill="${PC[p]}" stroke="rgb(0 0 0 / .35)"/>`; x += PW[p] + 3; }
  const vw = Math.max(330, x + 50);
  return `<svg class="pcalc" viewBox="0 0 ${vw} 180" role="img" aria-label="Discos por lado: ${esc(list.map(n2).join(', ') || 'ninguno')}"><rect x="0" y="${cy - 7}" width="${vw}" height="14" rx="4" fill="#a3a8af"/><rect x="48" y="${cy - 19}" width="20" height="38" rx="4" fill="#7d838b"/>${plates}</svg>`;
}
FI.plKg = (t, ev, o) => { o.st.kg = t.value; $('#plOut', o.el).innerHTML = plOut(o.st); };
FC.plBar = (t, ev, o) => { o.st.bar = +t.value; $('#plOut', o.el).innerHTML = plOut(o.st); };
A.plateCalc = () => plateSheet('');
function rmSheet(){
  openSheet({kind: 'rm', cls: 'narrow', st: {kg: '', r: ''}, render: o => ({h: `<h2>Calculadora de 1RM</h2>${xBtn}`,
    b: `<div class="grid2"><label class="f">Peso (kg)<input class="in big" inputmode="decimal" data-f="rmIn" data-k="kg" value="${esc(o.st.kg)}" placeholder="80" autocomplete="off"></label><label class="f">Repeticiones<input class="in big" inputmode="numeric" data-f="rmIn" data-k="r" value="${esc(o.st.r)}" placeholder="8" autocomplete="off"></label></div><div id="rmOut">${rmOut(o.st)}</div>`})});
}
function rmOut(st){
  const kg = num(st.kg), r = Math.round(num(st.r));
  if (!(kg > 0 && r > 0)) return '<p class="empty">Escribe el peso y las repeticiones de una serie hecha al fallo o casi.</p>';
  if (r > 15) return '<p class="note">Con más de 15 repeticiones la estimación deja de ser fiable.</p>';
  const v = e1(kg, r), pc = [95, 90, 85, 80, 75, 70, 65, 60];
  return `<div class="gres"><span class="muted">1RM estimado</span><div class="wbig" style="font-size:46px">${n1(v)} <small>kg</small></div></div><div class="scroll"><table class="rmt"><tr><th>% del 1RM</th>${pc.map(p => `<th>${p} %</th>`).join('')}</tr><tr><td>kg</td>${pc.map(p => `<td>${n1(Math.round(v * p / 100 * 2) / 2)}</td>`).join('')}</tr></table></div><div class="scroll"><table class="rmt"><tr><th>Reps</th>${[2, 3, 5, 8, 10, 12].map(x => `<th>${x}</th>`).join('')}</tr><tr><td>kg</td>${[2, 3, 5, 8, 10, 12].map(x => `<td>${n1(rmFor(v, x, 0.5))}</td>`).join('')}</tr></table></div><p class="note">Fórmula de Epley. Es una estimación: no hace falta probar tu máximo real.</p>`;
}
FI.rmIn = (t, ev, o) => { o.st[t.dataset.k] = t.value; $('#rmOut', o.el).innerHTML = rmOut(o.st); };
A.rmCalc = () => rmSheet();
let tCustom = '';
function timerSheet(){
  if (SH.find(x => x.kind === 'timer')) return;
  openSheet({kind: 'timer', cls: 'narrow', render: () => {
    const r = R();
    let c;
    if (r && r.fired) c = '<button class="btn pri big" data-a="restStop">A por la siguiente serie</button>';
    else if (r) c = `<div class="presets c3"><button class="preset" data-a="restAdj" data-d="-15">−15 s</button><button class="preset" data-a="restAdj" data-d="15">+15 s</button><button class="preset" data-a="restStop">Saltar</button></div>${r.lab ? `<p class="muted" style="text-align:center">${esc(r.lab)}</p>` : ''}`;
    else c = `<div class="presets">${[30, 45, 60, 90, 120, 150, 180, 240].map(s => `<button class="preset" data-a="restGo" data-s="${s}">${mmss(s)}</button>`).join('')}</div><div class="custom"><input class="in" data-f="tCustom" data-enter="tGo" inputmode="numeric" placeholder="A medida: 2:15 o 135" aria-label="Tiempo a medida" autocomplete="off"><button class="btn pri" data-a="tGo">Empezar</button></div>`;
    return {h: `<h2>Descanso</h2>${xBtn}`, b: `<div class="bigplate">${plateSVG()}</div>${c}<p class="note">Suena y vibra con la app abierta. Si bloqueas el móvil, el navegador puede retrasar el aviso; al volver verás el tiempo real.</p>`};
  }});
}
FI.tCustom = t => { tCustom = t.value; };
A.tGo = () => {
  const v = String(tCustom).trim(); let s;
  if (v.includes(':')) { const [mi, se] = v.split(':'); s = (+mi || 0) * 60 + (+se || 0); } else s = +v || 0;
  if (s < 5 || s > 3600) { toast('Escribe un tiempo entre 0:05 y 60:00'); return; }
  restStart(s, '');
};
A.restGo = t => restStart(+t.dataset.s, '');
A.restAdj = t => restAdj(+t.dataset.d);
A.restStop = () => restStop();
A.bigTimer = () => timerSheet();

/* ===== objetivos de nutrición ===== */
function gRes(){
  const g = calcGoals();
  if (!g) return '<p class="note">Rellena edad, estatura y peso para calcular tus calorías.</p>';
  const adj = g.adj ? ` · ${g.adj > 0 ? '+' : '−'}${Math.round(Math.abs(g.adj) * 100)} %` : '';
  return `<div class="gres"><span class="muted">Basal ${n0(g.bmr)} kcal${g.tins ? ' (con tu % de grasa)' : ''} · gasto diario ${n0(g.tdee)} kcal${g.real ? ' (medido con tus datos)' : ''}${adj}</span>${g.real ? '<button class="link" data-a="gastoOff">Usar la fórmula en vez del gasto medido</button>' : ''}<div class="big4"><div><b>${n0(g.k)}</b><span>kcal</span></div><div><b>${n0(g.p)}</b><span>proteína g</span></div><div><b>${n0(g.c)}</b><span>hidratos g</span></div><div><b>${n0(g.f)}</b><span>grasas g</span></div></div></div>`;
}
function profFields(cls = ''){
  const p = S.prof, h = num(p.h), kg = num(p.kg) || num(lastBw()), imp = IMP(), [ft, inch] = h ? cmFtIn(h) : ['', ''];
  const hIn = imp ? `<div class="f"><span>Estatura</span><div class="ftin"><label class="sfx"><input class="in" inputmode="numeric" data-f="gFt" value="${esc(ft)}" placeholder="5" aria-label="Pies" autocomplete="off"><span>ft</span></label><label class="sfx"><input class="in" inputmode="numeric" data-f="gIn" value="${esc(inch)}" placeholder="10" aria-label="Pulgadas" autocomplete="off"><span>in</span></label></div></div>`
    : `<label class="f">Estatura (cm)<input class="in" inputmode="numeric" data-f="gH" value="${esc(h || '')}" placeholder="175" autocomplete="off"></label>`;
  return `<div class="grid2 ${cls}"><label class="f">Sexo<select class="in" data-f="gSex"><option value="h"${p.sex === 'h' ? ' selected' : ''}>Hombre</option><option value="m"${p.sex === 'm' ? ' selected' : ''}>Mujer</option></select></label><label class="f">Edad<input class="in" inputmode="numeric" data-f="gP" data-k="age" value="${esc(p.age)}" placeholder="años" autocomplete="off"></label>${hIn}<label class="f">Peso (${wU()})<input class="in" inputmode="decimal" data-f="gKg" value="${kg ? esc(ins(Math.round(wTo(kg) * 10) / 10)) : ''}" placeholder="${imp ? '170' : '75'}" autocomplete="off"></label></div>`;
}
function objFields(){
  const p = S.prof, list = INTS[p.obj] || [], cur = intOf(p);
  return `<label class="f">Actividad diaria<select class="in" data-f="gAct">${ACTS.map(([v, l, d]) => `<option value="${v}"${+p.act === v ? ' selected' : ''}>${l} · ${d}</option>`).join('')}</select></label>
   <label class="f">Objetivo<select class="in" data-f="gObj">${OBJS.map(([v, l]) => `<option value="${v}"${p.obj === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
   ${list.length ? `<label class="f">${p.obj === 'vol' ? 'Superávit' : 'Déficit'}<select class="in" data-f="gInt">${list.map(([v, l, x, bad]) => `<option value="${v}"${cur && cur[0] === v ? ' selected' : ''}>${l} (${x > 0 ? '+' : '−'}${Math.round(Math.abs(x) * 100)} %)${bad ? ' · no recomendable' : ''}</option>`).join('')}</select></label>` : ''}`;
}
function goalsSheet(){
  openSheet({kind: 'goals', st: {man: {k: S.goal.k, p: S.goal.p, c: S.goal.c, f: S.goal.f}}, render: o => ({
    h: `<h2>Calorías y macros</h2>${xBtn}`,
    b: `<p class="muted">Tu gasto diario sale de tu metabolismo basal por tu actividad. Luego se suma un superávit si quieres ganar músculo o se resta un déficit si quieres perder grasa. Proteína y grasas van por kilo de peso y el resto son hidratos.</p>${profFields()}<label class="f">% de grasa corporal (opcional)<input class="in" inputmode="decimal" data-f="gP" data-k="bf" value="${esc(S.prof.bf || '')}" placeholder="Si lo sabes, el cálculo es más fino" autocomplete="off"></label>${objFields()}<div id="gRes">${gRes()}</div><p class="note">${S.goal.src === 'auto' ? 'Usas el cálculo: se actualiza solo cada vez que apuntas tu peso.' : 'Si usas el cálculo, se actualizará solo cada vez que apuntes tu peso.'}</p><details class="gman"><summary>O pon tus cifras a mano</summary><div class="grid2" style="margin-top:8px">${[['k', 'Calorías (kcal)'], ['p', 'Proteína (g)'], ['c', 'Hidratos (g)'], ['f', 'Grasas (g)']].map(([k, l]) => `<label class="f">${l}<input class="in" inputmode="numeric" data-f="gM" data-k="${k}" value="${esc(o.st.man[k])}" autocomplete="off"></label>`).join('')}</div><button class="btn sec wide" data-a="gMan" style="margin-top:10px">Guardar a mano</button></details>`,
    f: `<button class="btn pri" data-a="gUse"${calcGoals() ? '' : ' disabled'}>Usar el cálculo</button>`})});
}
const gUpd = o => { const r = $('#gRes', o.el); if (r) r.innerHTML = gRes(); const b = $('[data-a="gUse"]', o.el); if (b) b.disabled = !calcGoals(); };
const gSet = (o, fn) => { fn(); touchS(); if (o) gUpd(o); };
FI.gP = (t, ev, o) => gSet(o, () => { S.prof[t.dataset.k] = t.value.replace(/[^\d.,]/g, '').slice(0, 6); });
FI.gH = (t, ev, o) => gSet(o, () => { S.prof.h = t.value.replace(/[^\d]/g, '').slice(0, 3); });
FI.gFt = FI.gIn = (t, ev, o) => gSet(o, () => {
  const r = t.closest('.ftin'), f = num($('[data-f="gFt"]', r).value), i = num($('[data-f="gIn"]', r).value);
  S.prof.h = f > 0 || i > 0 ? String(Math.round(((f || 0) * 12 + (i || 0)) * 2.54)) : '';
});
FI.gKg = (t, ev, o) => gSet(o, () => { const v = num(t.value); S.prof.kg = v > 0 ? String(Math.round(wFrom(v) * 10) / 10) : ''; });
FC.gSex = (t, ev, o) => gSet(o, () => { S.prof.sex = t.value; });
FC.gAct = (t, ev, o) => gSet(o, () => { S.prof.act = +t.value; });
FC.gInt = (t, ev, o) => gSet(o, () => { S.prof.int = t.value; });
FC.gObj = (t, ev, o) => { S.prof.obj = t.value; S.prof.int = INT0[t.value] || ''; touchS(); if (o && o.kind === 'goals') renderSheet(o); else if (o) gUpd(o); };
FI.gM = (t, ev, o) => { o.st.man[t.dataset.k] = t.value; };
function useCalc(){ const g = calcGoals(); if (!g) return false; S.goal = {k: g.k, p: g.p, c: g.c, f: g.f, src: 'auto'}; bwToday(g.kg); touchS(); return true; }
A.gUse = (t, ev, o) => { if (!useCalc()) return; closeSheet(o); render(); toast('Objetivos guardados'); };
A.gMan = (t, ev, o) => {
  const m = o.st.man, k = Math.round(num(m.k)); if (!(k >= 800 && k <= 8000)) { toast('Escribe unas calorías entre 800 y 8.000'); return; }
  const v = x => Math.max(0, Math.round(num(x) || 0));
  S.goal = {k, p: v(m.p), c: v(m.c), f: v(m.f), src: 'man'}; touchS(); closeSheet(o); render(); toast('Objetivos guardados');
};
A.goals = () => goalsSheet();

/* ===== ver una rutina ===== */
function routineView(id){
  openSheet({kind: 'rview', id, render: o => {
    const r = routines().find(x => x.id === o.id);
    if (!r) return {h: xBtn, b: '<p class="empty">Esta rutina ya no existe.</p>'};
    const st = routineStyle(r), gs = routineGroups(r), sets = r.ex.reduce((a, e) => a + (+e.sets || 0), 0);
    const other = r.ex.filter(e => !exGet(e.id));
    const blocks = gs.map(g => [GN[g], r.ex.filter(e => (exGet(e.id) || {}).g === g)]);
    if (other.length) blocks.push(['Otros', other]);
    return {h: `<div class="shtt"><h2>${esc(r.n)}</h2><p class="muted small">${plural(r.ex.length, 'ejercicio')} · ${plural(sets, 'serie')} · unos ${estMin(r)} min</p></div>${xBtn}`,
      b: `<div class="rvhero"><div class="rvmaps">${bodySvg('F', st)}${bodySvg('B', st)}</div><div class="gchips">${gs.map(gchip).join('')}</div></div>${blocks.map(([gl, list]) => `<section><h2 class="sl">${esc(gl)}</h2>${list.map(e => `<button class="exrow" data-a="exOpen" data-id="${esc(e.id)}">${exThumb(e.id)}<span class="exn2">${esc(exName(e.id))}<small>${/^\s*fallo\s*$/i.test(e.reps || '') ? `${e.sets} series al fallo` : `${e.sets} × ${esc(e.reps || '—')}${exType(e.id) === 't' ? ' s' : ''}`} · descanso ${e.rest ? mmss(e.rest) : 'sin temporizador'}</small></span>${ic('right')}</button>`).join('')}</section>`).join('')}`,
      f: '<button class="btn sec" data-a="rvEdit">Editar</button><button class="btn acc" data-a="rvStart">Empezar</button>'};
  }});
}
A.rView = t => routineView(t.dataset.id);
A.rvStart = (t, ev, o) => { const id = o.id; closeSheet(o); wStart(id); };
A.rvEdit = (t, ev, o) => { const r = routines().find(x => x.id === o.id); closeSheet(o); if (r) routineSheet(r); };

/* ===== buscador de toda la app ===== */
const SECTIONS = [
  {t: 'Empezar entreno vacío', k: 'nuevo entreno empezar sesion', ic: 'play', fn: () => wStart()},
  {t: 'Rutinas', k: 'rutina plan semana rotacion dias', ic: 'list', fn: () => { go('entreno'); jumpTo('rutinas'); }},
  {t: 'Nueva rutina', k: 'crear rutina', ic: 'plus', fn: () => routineSheet(null)},
  {t: 'Cronómetro de descanso', k: 'temporizador descanso reloj timer', ic: 'timer', fn: () => timerSheet()},
  {t: 'Calculadora de discos', k: 'discos barra cargar platos', ic: 'disc', fn: () => plateSheet('')},
  {t: 'Calculadora de 1RM', k: 'repeticion maxima rm fuerza porcentaje', ic: 'calc', fn: () => rmSheet()},
  {t: 'RPE y RIR: qué son y cuánto peso poner', k: 'rpe rir esfuerzo percibido repeticiones en reserva fallo intensidad', ic: 'gauge', fn: () => rpeSheet()},
  {t: 'Series de calentamiento', k: 'calentar calentamiento aproximacion series previas', ic: 'fire', fn: () => wuSheet('')},
  {t: 'Máquinas y ejercicios', k: 'maquinas ejercicios lista grupo muscular', ic: 'dumb', fn: () => go('maquinas')},
  {t: 'Crear máquina o ejercicio', k: 'nueva maquina ejercicio', ic: 'plus', fn: () => newExSheet()},
  {t: 'Progreso', k: 'estadisticas graficas resumen', ic: 'chart', fn: () => go('progreso')},
  {t: 'Historial de entrenos', k: 'historial entrenos pasados sesiones', ic: 'hist', fn: () => { go('progreso'); jumpTo('hist'); }},
  {t: 'Peso corporal', k: 'peso bascula cuerpo kilos', ic: 'scale', fn: () => { go('progreso'); jumpTo('bwc'); }},
  {t: 'Mejores marcas', k: 'records pr marcas 1rm', ic: 'trophy', fn: () => { go('progreso'); jumpTo('recs'); }},
  {t: 'Series por grupo muscular', k: 'volumen series musculos', ic: 'chart', fn: () => { go('progreso'); jumpTo('mus'); }},
  {t: 'Nutrición de hoy', k: 'comida calorias macros dieta kcal', ic: 'food', fn: () => go('nutricion')},
  {t: 'Buscar alimento', k: 'alimento comida macros saludable', ic: 'search', fn: () => searchSheet({date: NV.date})},
  {t: 'Creatina', k: 'creatina suplemento tomada', ic: 'check', fn: () => { go('nutricion'); jumpTo('crea'); }},
  {t: 'Agua', k: 'agua hidratacion beber', ic: 'drop', fn: () => { go('nutricion'); jumpTo('crea'); }},
  {t: 'Pasos', k: 'pasos caminar andar meta contador podometro', ic: 'walk', fn: () => { go('nutricion'); jumpTo('pasos'); }},
  {t: 'Metas de pasos', k: 'meta pasos diaria semanal mensual', ic: 'walk', fn: () => stGoalsSheet()},
  {t: 'Objetivos de calorías y macros', k: 'objetivo calorias proteina hidratos grasas macros', ic: 'calc', fn: () => goalsSheet()},
  {t: 'Describir una comida a Claude', k: 'claude estimar plato describir', ic: 'spark', ai: 1, fn: () => aiSheet('text')},
  {t: 'Foto de un plato o una etiqueta', k: 'foto camara etiqueta plato claude', ic: 'cam', ai: 1, img: 1, fn: () => aiSheet('photo')},
  {t: 'Ajustes', k: 'ajustes configuracion sonido vibracion pantalla', ic: 'gear', fn: () => go('ajustes')},
  {t: 'Copia de seguridad', k: 'copia exportar importar backup datos', ic: 'copy', fn: () => { go('ajustes'); jumpTo('datos'); }},
  {t: 'Cómo valoro los alimentos', k: 'saludable criterio nova nutriscore', ic: 'label', fn: () => { go('ajustes'); jumpTo('crit'); }}
];
function gsearchSheet(){
  if (SH.find(x => x.kind === 'gs')) return;
  if (typeof recLib === 'function') recLib().catch(() => {});
  openSheet({kind: 'gs', cls: 'tall', st: {q: ''}, render: o => ({h: `<h2>Buscar</h2>${xBtn}`,
    b: `<div class="sbox big">${ic('search')}<input class="in" data-f="gsQ" placeholder="${modeOf() === 'c' ? 'Ejercicio, rutina, alimento o sección' : 'Ejercicio, máquina, rutina, alimento o sección'}" value="${esc(o.st.q)}" autocomplete="off" enterkeyhint="search" aria-label="Buscar en la app" autofocus></div><div id="gsList">${gsList(o)}</div>`})});
}
function gsList(o){
  const q = o.st.q.trim(), tk = toks(q); o.res = [];
  const add = fn => { o.res.push(fn); return o.res.length - 1; };
  const secs = SECTIONS.filter(s => (!s.ai || AI.ok) && (!s.img || AI.img));
  const row = (i, title, sub, lead) => `<button class="gsr" data-a="gsGo" data-i="${i}">${lead}<span class="exn2">${esc(title)}${sub ? `<small>${esc(sub)}</small>` : ''}</span>${ic('right')}</button>`;
  const lic = k => `<span class="gsic">${ic(k)}</span>`;
  if (!tk.length) return `<h2 class="sl">Ir directamente a</h2><div class="gsq">${secs.map(s => `<button class="pill" data-a="gsGo" data-i="${add(s.fn)}">${ic(s.ic)}${esc(s.t)}</button>`).join('')}</div>`;
  let h = '';
  const sec = secs.filter(s => tk.every(t => norm(s.t + ' ' + s.k).includes(t)));
  if (sec.length) h += '<h2 class="sl">Secciones y herramientas</h2>' + sec.slice(0, 6).map(s => row(add(s.fn), s.t, '', lic(s.ic))).join('');
  const used = new Set(routinesV().flatMap(r => r.ex.map(e => e.id)));
  const rank = e => { const n = norm(exName(e.id)); return (n.startsWith(tk[0]) ? 0 : tk.every(t => n.includes(t)) ? 2 : 4) + (used.has(e.id) ? 0 : 1); };
  const exAll = allEx().filter(e => !S.hid.includes(e.id) && tk.every(t => norm(exName(e.id) + ' ' + e.n + ' ' + EQ[e.eq] + ' ' + GN[e.g] + ' ' + (e.kw || '')).includes(t)))
    .sort((a, b) => rank(a) - rank(b) || gOrder[a.g] - gOrder[b.g] || exName(a.id).localeCompare(exName(b.id), 'es'));
  const exs = exAll.slice(0, 10);
  if (exs.length) h += `<h2 class="sl">${modeOf() === 'c' ? 'Ejercicios' : 'Ejercicios y máquinas'}</h2>` + exs.map(e => row(add(() => exSheet(e.id)), exName(e.id), `${GN[e.g]} · ${EQ[e.eq]}${used.has(e.id) ? ' · en tus rutinas' : ''}`, exThumb(e.id))).join('')
    + (exAll.length > exs.length ? row(add(() => { MQ.q = q; MQ.g = 'all'; MQ.hid = false; go('maquinas'); }), `Ver los ${exAll.length} ejercicios`, `en ${TITLES.maquinas}`, lic('dumb')) : '');
  const rs = routinesV().filter(r => tk.every(t => norm(r.n + ' ' + r.ex.map(e => exName(e.id)).join(' ')).includes(t))).slice(0, 5);
  if (rs.length) h += '<h2 class="sl">Rutinas</h2>' + rs.map(r => row(add(() => routineView(r.id)), r.n, plural(r.ex.length, 'ejercicio'), lic('list'))).join('');
  const fs = foodSearch(q).slice(0, 6);
  if (fs.length) h += '<h2 class="sl">Alimentos</h2>' + fs.map(f => { const r = rate(f); return row(add(() => foodSheet({f, date: NV.date})), f.n, `${n0(f.k)} kcal por 100 ${unitOf(f)} · ${VT[r.v]}`, `<span class="gsic"><span class="vd v-${r.v}"></span></span>`); }).join('');
  const rc = typeof recFind === 'function' && window.RECETAS ? recFind(q).slice(0, 6) : [];
  if (rc.length) h += '<h2 class="sl">Recetas</h2>' + rc.map(r => row(add(() => recSheet(r.id)), r.n, gProt(r), recImg(r) ? `<span class="gsic rcm"><img src="${recImg(r)}" alt=""></span>` : lic('recipe'))).join('');
  const ws = wlist().filter(w => tk.every(t => norm(w.n + ' ' + fdayTs(w.start) + ' ' + w.ex.map(e => exName(e.id)).join(' ')).includes(t))).slice(0, 5);
  if (ws.length) h += '<h2 class="sl">Entrenos</h2>' + ws.map(w => row(add(() => wViewSheet(w.id)), w.n, fdayTs(w.start), lic('hist'))).join('');
  return h || `<p class="empty">No encuentro nada con «${esc(q)}». Prueba con otra palabra.</p>`;
}
FI.gsQ = (t, ev, o) => { o.st.q = t.value; $('#gsList', o.el).innerHTML = gsList(o); };
A.gsGo = (t, ev, o) => { const fn = o.res && o.res[+t.dataset.i]; closeSheet(o); if (fn) fn(); };
A.gSearch = () => gsearchSheet();

/* ===== botón central: entrenar ===== */
A.center = () => {
  if (LIVE.w) { openWk(); return; }
  const r = nextRoutine();
  menu('Entrenar', [r ? {l: `Empezar: ${r.n}`, ic: 'play', fn: () => wStart(r.id)} : null,
    {l: 'Entreno vacío', ic: 'plus', fn: () => wStart()},
    {l: 'Elegir otra rutina', ic: 'list', fn: () => { go('entreno'); jumpTo('rutinas'); }},
    {l: 'Cronómetro de descanso', ic: 'timer', fn: () => timerSheet()},
    {l: 'Apuntar una comida', ic: 'food', fn: () => searchSheet({meal: defMeal(), date: ds()})}].filter(Boolean));
};
A.jump = t => { const el = document.getElementById(t.dataset.t); if (el) el.scrollIntoView({behavior: 'smooth', block: 'start'}); };

/* ===== buscar y apuntar alimentos ===== */
const AI = {ok: false, img: false, checked: false, s: null, max: 0, types: ''};
let DICT = null, DL = null;
function searchSheet({meal, date} = {}){
  if (typeof recLib === 'function') recLib().catch(() => {});
  openSheet({kind: 'fsearch', cls: 'tall', st: {q: '', meal: meal || null, date: date || NV.date}, render: o => ({
    h: `<h2>${o.st.meal ? 'Añadir a ' + MN[o.st.meal].toLowerCase() : 'Buscar alimento'}</h2>${xBtn}`,
    b: `<div class="sbox">${ic('search')}<input class="in" data-f="srQ" placeholder="Pollo, avena, yogur, lentejas…" value="${esc(o.st.q)}" aria-label="Buscar alimento" autocomplete="off" enterkeyhint="search" autofocus></div><div id="srList">${srList(o)}</div>${srMore()}`})});
}
function frow(f){
  const r = rate(f);
  return `<button class="frow" data-a="srPick" data-id="${esc(f.id)}"><span class="fn">${esc(f.n)}<small>${n0(f.k)} kcal · P ${n1(f.p)} · H ${n1(f.c)} · G ${n1(f.f)} por 100 ${unitOf(f)}${f.src !== 'db' ? ' · ' + esc(SRC[f.src] || '') : ''}</small></span><span class="vtag"><span class="vsc v-${r.v}" title="${VT[r.v]}">${score100(r)}</span><span class="vtx">${VT[r.v]}</span></span></button>`;
}
function srList(o){
  const q = o.st.q.trim();
  if (!q) {
    const rec = S.recent.map(foodById).filter(Boolean).slice(0, 12), mine = S.foods.filter(f => !rec.includes(f)).slice(0, 12);
    let h = '';
    if (rec.length) h += `<h3>Recientes</h3>${rec.map(frow).join('')}`;
    if (mine.length) h += `<h3 style="margin-top:12px">Mis alimentos</h3>${mine.map(frow).join('')}`;
    if (!h) h = `<h3>Para empezar</h3>${['c01', 'h01', 'g08', 'g01', 'f01', 'l09', 'o01', 's01'].map(id => frow(FOODM[id])).join('')}`;
    return h;
  }
  const res = foodSearch(q), va = /\d|,| y |\b(un|una|dos|tres|medio|media) /i.test(q) && q.length > 6 ? `<button class="frow txv" data-a="txGo" data-t="${esc(q)}">${ic('mic')}<span class="fn">Apuntar «${esc(q)}»<small>Entiendo cantidades y varios alimentos a la vez</small></span>${ic('right')}</button>` : '';
  const rc = typeof recFind === 'function' ? recFind(q).filter(r => toks(q).every(t => norm(r.n).includes(t))).slice(0, 4) : [], rh = rc.length ? `<h3 style="margin-top:14px">Recetas y platos</h3>${rc.map(r => `<button class="frow" data-a="recOpen" data-id="${esc(r.id)}">${recImg(r) ? `<span class="gsic rcm"><img src="${recImg(r)}" alt=""></span>` : ''}<span class="fn">${esc(r.n)}<small>${gProt(r)} por ración</small></span>${ic('right')}</button>`).join('')}` : '';
  return va + (res.length ? res.map(frow).join('') : (va ? '' : '<p class="empty">No está en la base de la app. Prueba con otra palabra o usa las opciones de abajo.</p>')) + rh + (typeof webHTML === 'function' ? webHTML(o) : '');
}
function srMore(){
  const ai = AI.ok;
  return `<section class="card" style="display:flex;flex-direction:column;gap:10px"><h3>¿No lo encuentras?</h3>${ai ? `<div class="more"><button class="btn sec" data-a="aiGo" data-m="text">${ic('spark')} Descríbelo</button>${AI.img ? `<button class="btn sec" data-a="aiGo" data-m="photo">${ic('cam')} Foto del plato</button><button class="btn sec" data-a="aiGo" data-m="label">${ic('label')} Foto de la etiqueta</button>` : ''}<button class="btn sec" data-a="mfNew">${ic('pen')} Crear a mano</button></div><p class="note">Claude estima los valores (de la etiqueta los lee tal cual) y la app los valora con el mismo criterio que el resto.</p>` : `<button class="btn sec" data-a="mfNew">${ic('pen')} Crear alimento a mano</button><p class="note">${AI.checked ? 'Las estimaciones con Claude no están disponibles aquí.' : 'Comprobando si puedes usar a Claude para estimar platos…'}</p>`}</section>`;
}
FI.srQ = (t, ev, o) => { o.st.q = t.value; $('#srList', o.el).innerHTML = srList(o); };
A.srPick = (t, ev, o) => foodSheet({f: foodById(t.dataset.id), meal: o.st.meal, date: o.st.date});
A.fSearch = () => searchSheet({date: NV.date});
A.fAdd = t => searchSheet({meal: t.dataset.m, date: NV.date});
A.fEdit = t => {
  const day = dayObj(NV.date), list = (day.m && day.m[t.dataset.m]) || [], e = list.find(x => x.k === t.dataset.k); if (!e) return;
  const src = foodById(e.fid) || {};
  foodSheet({f: {...e.f, id: e.fid || 'e' + e.k, n: e.n, un: src.un || [], src: src.src || 'db'}, meal: t.dataset.m, date: NV.date, entry: e});
};
function verdictHTML(f){
  const r = rate(f);
  return `<section class="verdict ${r.v}"><div class="vhead"><h3><span class="vd v-${r.v}"></span>${VT[r.v]}</h3><span class="vscore v-${r.v}" aria-label="Nota ${score100(r)} de 100"><b>${score100(r)}</b><small>/100</small></span></div><ul class="why">${r.good.map(x => `<li>${esc(x)}</li>`).join('')}${r.bad.map(x => `<li class="b">${esc(x)}</li>`).join('')}${r.info.map(x => `<li class="i">${esc(x)}</li>`).join('')}</ul></section>`;
}
function fsCalc(f, g){
  const v = scale(f, num(g) || 0);
  return `<div class="mac4"><div><b>${n0(v.k)}</b><span>kcal</span></div><div><b>${n1(v.p)}</b><span>proteína g</span></div><div><b>${n1(v.c)}</b><span>hidratos g</span></div><div><b>${n1(v.f)}</b><span>grasas g</span></div></div><p class="note" style="margin-top:6px">Azúcares ${n1(v.s)} g · fibra ${n1(v.fi)} g · sal ${n2(v.sa)} g</p>`;
}
const per100 = f => `<table class="ntab"><tr><td>Energía</td><td>${n0(f.k)} kcal</td></tr><tr><td>Grasas</td><td>${n1(f.f)} g</td></tr><tr class="sub"><td>de las cuales saturadas</td><td>${n1(f.sf)} g</td></tr><tr><td>Hidratos de carbono</td><td>${n1(f.c)} g</td></tr><tr class="sub"><td>de los cuales azúcares</td><td>${n1(f.s)} g</td></tr><tr><td>Fibra</td><td>${n1(f.fi)} g</td></tr><tr><td>Proteínas</td><td>${n1(f.p)} g</td></tr><tr><td>Sal</td><td>${n2(f.sa)} g</td></tr><tr><td>Procesado</td><td>${esc(NOVA[f.nova] || NOVA[3])}</td></tr></table>`;
function foodSheet({f, meal, date, entry, g, back}){
  if (!f) return;
  const st = {f, g: g != null ? g : entry ? entry.g : (S.lastG[f.id] || (f.un && f.un[0] && f.un[0][1]) || 100), meal: meal || defMeal(), date: date || NV.date, entry, back};
  openSheet({kind: 'food', st, render: fsRender});
}
function fsRender(o){
  const st = o.st, f = st.f, u = unitOf(f), mine = f.src !== 'db' && S.foods.some(x => x.id === f.id), un = f.un || [];
  return {h: `<div class="shtt"><h2>${esc(f.n)}</h2><p class="muted small">${f.src === 'off' ? OFF_ATTR : esc(SRC[f.src] || SRC.db)} · ${esc(CATS[f.cat] || 'Otros')}</p></div>${xBtn}`,
    b: `${verdictHTML(f)}<label class="f">Cantidad (${u})<input class="in big" id="fsG" inputmode="decimal" data-f="fsG" value="${esc(ins(st.g))}" autocomplete="off"></label><div class="units">${un.map(([l, gg]) => `<button class="chip" data-a="fsU" data-g="${gg}">${esc(l)} · ${n0(gg)} ${u}</button>`).join('')}${[50, 100, 150, 200].filter(x => !un.some(z => z[1] === x)).map(x => `<button class="chip" data-a="fsU" data-g="${x}">${x} ${u}</button>`).join('')}</div><div id="fsCalc">${fsCalc(f, st.g)}</div>${foodExtras(st)}<section><h3>Por 100 ${u}</h3>${per100(f)}</section>${mine ? `<div class="sech"><button class="btn sec" data-a="mfEdit">${ic('pen')} Editar valores</button><button class="btn ghost danger" data-a="mfDel">Borrar de mis alimentos</button></div>` : ''}`,
    f: `<select class="in" data-f="fsMeal" aria-label="Comida">${MEALS.map(([k, l]) => `<option value="${k}"${st.meal === k ? ' selected' : ''}>${l}${st.date !== ds() ? ' · ' + esc(fday(st.date).toLowerCase()) : ''}</option>`).join('')}</select>${st.entry ? '<button class="btn sec danger" data-a="fsDel">Quitar</button>' : ''}<button class="btn pri" data-a="fsAdd">${st.entry ? 'Guardar' : 'Añadir'}</button>`};
}
FI.fsG = (t, ev, o) => { o.st.g = t.value; $('#fsCalc', o.el).innerHTML = fsCalc(o.st.f, o.st.g); };
A.fsU = (t, ev, o) => { o.st.g = +t.dataset.g; const i = $('#fsG', o.el); if (i) i.value = ins(o.st.g); $('#fsCalc', o.el).innerHTML = fsCalc(o.st.f, o.st.g); };
FC.fsMeal = (t, ev, o) => { o.st.meal = t.value; };
function afterAdd(date, msg){ closeAll(); NV.date = date; if (VIEW !== 'nutricion') go('nutricion'); else render(); toast(msg); }
A.fsAdd = (t, ev, o) => {
  const st = o.st, g = num(st.g);
  if (!(g > 0 && g < 5000)) { toast('Escribe una cantidad'); return; }
  const day = ensureDay(st.date);
  if (st.entry) {
    let from = null, idx = -1;
    for (const [mk] of MEALS) { const i = day.m[mk].findIndex(e => e.k === st.entry.k); if (i >= 0) { from = mk; idx = i; break; } }
    const e = from ? day.m[from][idx] : st.entry; e.g = g;
    if (from !== st.meal) { if (from) day.m[from].splice(idx, 1); day.m[st.meal].push(e); }
    saveD(day); afterAdd(st.date, 'Guardado');
    return;
  }
  if (st.f.src === 'off' && !S.foods.some(x => x.id === st.f.id)) saveFood(st.f);
  day.m[st.meal].push({k: uid(), fid: st.f.id, n: st.f.n, g, f: snap(st.f)});
  S.lastG[st.f.id] = g; S.recent = [st.f.id, ...S.recent.filter(x => x !== st.f.id)].slice(0, 25); touchS(); saveD(day);
  const msg = `${st.f.n}: añadido a ${MN[st.meal].toLowerCase()}`;
  if (st.back && st.back.el && st.back.el.isConnected) {
    const b = st.back; closeSheet(o);
    b.st.items = b.st.items.filter(it => it.f.id !== st.f.id); b.st.added = (b.st.added || 0) + 1;
    if (!b.st.items.length) { afterAdd(st.date, msg); return; }
    renderSheet(b); render(); toast(msg); return;
  }
  afterAdd(st.date, msg);
};
A.fsDel = (t, ev, o) => {
  const st = o.st, day = ensureDay(st.date);
  for (const [mk] of MEALS) {
    const i = day.m[mk].findIndex(e => e.k === st.entry.k);
    if (i >= 0) { const old = day.m[mk].splice(i, 1)[0]; saveD(day); closeAll(); render(); toast(`${old.n}: quitado`, () => { day.m[mk].splice(i, 0, old); saveD(day); render(); }); return; }
  }
  closeAll();
};

/* ===== alimento a mano ===== */
const MF = [['k', 'Calorías (kcal)'], ['p', 'Proteínas (g)'], ['c', 'Hidratos (g)'], ['s', 'de ellos azúcares (g)'], ['fi', 'Fibra (g)'], ['f', 'Grasas (g)'], ['sf', 'de ellas saturadas (g)'], ['sa', 'Sal (g)']];
const mfFood = f => { const o = {...f}; for (const [k] of MF) o[k] = Math.max(0, num(f[k]) || 0); return o; };
function mfSheet(f, meal, date, x){
  const st = {x, f: f ? clone(f) : {id: 'm' + uid(), n: '', cat: 'plato', k: '', p: '', c: '', s: '', fi: '', f: '', sf: '', sa: '', nova: 3, a: 0, l: 0, x: 0, F: 0, un: [], src: 'man'}, meal, date, edit: !!f && !x};
  openSheet({kind: 'mf', st, render: o => {
    const x = o.st.f;
    return {h: `<h2>${o.st.edit ? 'Editar alimento' : 'Crear alimento'}</h2>${xBtn}`,
      b: `${o.st.x ? lecBox(o.st.x) : ''}<label class="f">Nombre<input class="in" data-f="mfN" value="${esc(x.n)}" placeholder="Ej.: Yogur proteico de fresa" autocomplete="off"></label><p class="muted">${o.st.x ? 'Valores por 100 g (o por 100 ml si es una bebida).' : 'Copia los valores de la etiqueta por 100 g (o por 100 ml si es una bebida).'}</p><div class="grid2">${MF.map(([k, l]) => `<label class="f${o.st.x && o.st.x.v[k] == null ? ' falta' : ''}">${l}<input class="in" inputmode="decimal" data-f="mfV" data-k="${k}" value="${esc(ins(x[k]))}" autocomplete="off"></label>`).join('')}</div><div id="mfC">${mfChk(x)}</div><label class="f">Grado de procesado<select class="in" data-f="mfNova">${[1, 2, 3, 4].map(v => `<option value="${v}"${+x.nova === v ? ' selected' : ''}>${NOVA[v]}</option>`).join('')}</select></label><p class="note">Es ultraprocesado si lleva ingredientes que no usarías en casa: aromas, edulcorantes, almidones modificados, jarabes, emulgentes…</p><label class="f">Tipo de alimento<select class="in" data-f="mfCat">${Object.entries(CATS).map(([k, l]) => `<option value="${k}"${x.cat === k ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>${[['a', 'Lleva azúcar añadido, miel o siropes'], ['l', 'Es una bebida (valores por 100 ml)'], ['F', 'Es frito o rebozado'], ['x', 'Lleva alcohol']].map(([k, l]) => `<label class="chkrow"><input type="checkbox" data-f="mfB" data-k="${k}"${x[k] ? ' checked' : ''}>${l}</label>`).join('')}<div id="mfV">${verdictHTML(mfFood(x))}</div>`,
      f: '<button class="btn pri" data-a="mfSave">Guardar</button>'};
  }});
}
const mfUpd = o => { $('#mfV', o.el).innerHTML = verdictHTML(mfFood(o.st.f)); const c = $('#mfC', o.el); if (c) c.innerHTML = mfChk(o.st.f); };
FI.mfN = (t, ev, o) => { o.st.f.n = t.value; };
FI.mfV = (t, ev, o) => { o.st.f[t.dataset.k] = t.value; mfUpd(o); };
FC.mfNova = (t, ev, o) => { o.st.f.nova = +t.value; mfUpd(o); };
FC.mfCat = (t, ev, o) => { o.st.f.cat = t.value; mfUpd(o); };
FC.mfB = (t, ev, o) => { o.st.f[t.dataset.k] = t.checked ? 1 : 0; mfUpd(o); };
A.mfSave = (t, ev, o) => {
  const f = mfFood(o.st.f); f.n = String(f.n || '').trim().slice(0, 80);
  if (!f.n) { toast('Ponle un nombre'); return; }
  if (!(f.k > 0) && !(f.p + f.c + f.f > 0)) { toast('Escribe al menos las calorías'); return; }
  if (!(f.k > 0)) f.k = Math.round(4 * f.p + 4 * f.c + 9 * f.f + 2 * f.fi);
  if (f.s > f.c) f.s = f.c; if (f.sf > f.f) f.sf = f.f;
  saveFood(f); closeSheet(o);
  const fo = SH.find(x => x.kind === 'food' && x.st.f.id === f.id);
  if (fo) { fo.st.f = f; renderSheet(fo); } else foodSheet({f, meal: o.st.meal, date: o.st.date});
  const sr = SH.find(x => x.kind === 'fsearch'); if (sr) $('#srList', sr.el).innerHTML = srList(sr);
  toast('Alimento guardado');
};
A.mfNew = (t, ev, o) => mfSheet(null, o && o.st ? o.st.meal : null, o && o.st ? o.st.date : NV.date);
A.mfEdit = (t, ev, o) => mfSheet(o.st.f);
A.mfDel = async (t, ev, o) => {
  if (!await ask({t: '¿Borrar de mis alimentos?', m: 'Lo que ya tengas apuntado en días pasados se mantiene.', ok: 'Borrar', danger: true})) return;
  const id = o.st.f.id; S.foods = S.foods.filter(x => x.id !== id); S.recent = S.recent.filter(x => x !== id); tomb('f', id); touchS(); closeSheet(o);
  const sr = SH.find(x => x.kind === 'fsearch'); if (sr) $('#srList', sr.el).innerHTML = srList(sr);
};

/* ===== Claude: descripción, foto del plato, foto de la etiqueta ===== */
const AIT = {text: 'Descríbelo', photo: 'Foto del plato', label: 'Foto de la etiqueta'};
const AI_FMT = `Responde SOLO con JSON con esta forma:
{"items":[{"n":"nombre corto en español","g":150,"k":0,"p":0,"c":0,"s":0,"fi":0,"f":0,"sf":0,"sa":0,"nova":3,"a":0,"l":0,"F":0,"x":0,"cat":"plato"}],"nota":"una frase breve con tus supuestos"}
Reglas:
- "g": gramos de la ración (ml si es una bebida).
- k, p, c, s, fi, f, sf, sa: valores POR 100 g (o por 100 ml): kcal, proteínas, hidratos disponibles (sin fibra, como en las etiquetas europeas), azúcares, fibra, grasas, grasas saturadas y sal, en gramos.
- nova: 1 natural o mínimamente procesado; 2 ingrediente culinario (aceite, mantequilla, azúcar, sal, miel); 3 procesado (conservas, quesos, pan, platos caseros); 4 ultraprocesado (con aditivos como aromas, edulcorantes, almidones modificados, jarabes o emulgentes).
- a = 1 si lleva azúcar añadido, miel o siropes, o si es un zumo; si no, 0. l = 1 si es una bebida. F = 1 si es frito o rebozado. x = 1 si lleva alcohol.
- cat: una de ${Object.keys(CATS).join(', ')}.
- Usa valores de tablas españolas (BEDCA) o de productos habituales en supermercados de España.`;
function aiPrompt(st){
  if (st.mode === 'text') return `Estima los alimentos y las cantidades de lo que he comido: "${st.txt.trim().slice(0, 600)}". Devuelve un elemento por cada alimento o plato. Si no doy cantidad, supón una ración normal en España.\n\n${AI_FMT}`;
  if (st.mode === 'photo') return `La imagen es una foto de mi comida. Identifica cada alimento del plato y estima sus gramos por el tamaño aparente.${st.txt.trim() ? ` Detalles que añado: "${st.txt.trim().slice(0, 300)}".` : ''}\n\n${AI_FMT}`;
  return `La imagen es la etiqueta de un producto envasado. Lee la tabla nutricional (por 100 g o 100 ml) y la lista de ingredientes. Usa exactamente los valores de la etiqueta. Decide "nova" y "a" a partir de los ingredientes. Devuelve un único elemento: "n" es el nombre del producto (con la marca si se ve) y "g" la ración que indique la etiqueta, o 100.\n\n${AI_FMT}`;
}
function aiItems(res, mode){
  const arr = Array.isArray(res && res.items) ? res.items : Array.isArray(res) ? res : (res && typeof res === 'object' && res.n ? [res] : []);
  const nn = (v, a, b) => { const x = +String(v ?? '').replace(',', '.'); return Number.isFinite(x) ? Math.round(clamp(x, a, b) * 10) / 10 : 0; };
  return arr.slice(0, 12).filter(it => it && typeof it === 'object').map(it => {
    const f = {id: 'm' + uid(), n: String(it.n || 'Alimento').trim().slice(0, 80) || 'Alimento', cat: CATS[it.cat] ? it.cat : 'plato', k: nn(it.k, 0, 900), p: nn(it.p, 0, 100), c: nn(it.c, 0, 100), s: nn(it.s, 0, 100), fi: nn(it.fi, 0, 100), f: nn(it.f, 0, 100), sf: nn(it.sf, 0, 100), sa: nn(it.sa, 0, 100), nova: [1, 2, 3, 4].includes(+it.nova) ? +it.nova : 3, a: +it.a ? 1 : 0, l: +it.l ? 1 : 0, x: +it.x ? 1 : 0, F: +it.F ? 1 : 0, un: [], src: mode === 'label' ? 'etiqueta' : 'claude'};
    if (f.s > f.c) f.s = f.c; if (f.sf > f.f) f.sf = f.f;
    if (!f.k) f.k = Math.round(4 * f.p + 4 * f.c + 9 * f.f + 2 * f.fi);
    const g = Math.round(nn(it.g, 0, 3000)) || 100; f.un = [['ración', g]];
    return {f, g, on: true};
  }).filter(it => it.f.k > 0);
}
function aiErr(e){
  return {cancelled: '', not_granted: 'No has permitido usar a Claude en esta app. Puedes apuntar el alimento a mano.', rate_limited: 'Has hecho muchas consultas seguidas o has llegado a tu límite de uso. Prueba más tarde.', image_rejected: 'Esa imagen no vale. Prueba con otra foto en JPG o PNG.', images_unavailable: 'Aquí no se pueden enviar fotos. Descríbelo con texto.', invalid_json: 'No he podido leer la respuesta. Inténtalo otra vez.', refused: 'Claude no ha podido con esta petición. Prueba a explicarlo de otra forma.', session_expired: 'Tu sesión de Claude ha caducado: vuelve a iniciarla.', empty_completion: 'Claude no ha devuelto nada. Prueba con más detalle.'}[e && e.code]
    ?? (['sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(e && e.code) ? 'Claude no está disponible aquí. Apunta el alimento a mano.' : 'Ha fallado la conexión con Claude. Inténtalo otra vez.');
}
function aiSheet(mode, meal, date){
  if (!AI.ok) { toast('Claude no está disponible aquí'); return; }
  const st = {mode, meal: meal || defMeal(), date: date || NV.date, txt: '', file: null, url: '', busy: false, err: '', items: [], nota: '', ctl: null, listening: false};
  openSheet({kind: 'ai', st, render: aiRender, onClose: o => { if (o.st.ctl) o.st.ctl.abort(); if (o.st.url) URL.revokeObjectURL(o.st.url); if (o.st.listening && DICT) DICT.stop().catch(() => {}); }});
}
const aiCan = st => !st.busy && (st.mode === 'text' ? st.txt.trim().length > 2 : !!st.file);
const micLabel = on => `${ic('mic')} ${on ? 'Escuchando… toca para parar' : 'Dictar'}`;
function aiRender(o){
  const st = o.st; let b = '';
  if (st.mode === 'text') b += `<label class="f">¿Qué has comido y cuánto?<textarea class="in" data-f="aiTxt" placeholder="Ej.: un plato de lentejas con chorizo, un trozo de pan y de postre un yogur griego">${esc(st.txt)}</textarea></label>${DICT ? `<button class="btn sec mic${st.listening ? ' on' : ''}" data-a="aiMic">${micLabel(st.listening)}</button>` : ''}`;
  else b += `${st.url ? `<img class="aiprev" src="${esc(st.url)}" alt="Foto elegida">` : `<p class="muted">${st.mode === 'photo' ? 'Haz la foto desde arriba, con todo el plato a la vista. Claude identificará cada alimento y estimará los gramos.' : 'Haz la foto a la tabla nutricional y, si puedes, a la lista de ingredientes. Claude leerá los valores exactos.'}</p>`}<label class="btn sec wide filebtn">${ic('cam')} ${st.file ? 'Cambiar foto' : 'Hacer o elegir foto'}<input type="file" accept="${esc(AI.types || 'image/*')}" data-f="aiFile"></label>${st.mode === 'photo' ? `<label class="f">Detalles (opcional)<input class="in" data-f="aiTxt" value="${esc(st.txt)}" placeholder="Ej.: el arroz lleva aceite; la ración es grande" autocomplete="off"></label>` : ''}`;
  if (st.busy) b += `<div class="status"><span class="spin"></span><span style="flex:1">Claude está ${st.mode === 'label' ? 'leyendo la etiqueta' : 'estimando'}. Puede tardar un poco.</span><button class="btn ghost sm" data-a="aiStop">Parar</button></div>`;
  if (st.err) b += `<p class="err">${esc(st.err)}</p>`;
  if (st.items.length) b += `<section><h3>${st.mode === 'label' ? 'Leído de la etiqueta' : 'Lo que ha estimado Claude'}</h3>${st.items.map((it, i) => { const r = rate(it.f); return `<div class="airow"><input type="checkbox" data-f="aiOn" data-i="${i}"${it.on ? ' checked' : ''} aria-label="Incluir ${esc(it.f.n)}"><button class="ain" data-a="aiOpen" data-i="${i}"><span>${esc(it.f.n)}</span><small id="aiS${i}">${aiLine(it)}</small></button><input class="ni" inputmode="decimal" data-f="aiG" data-i="${i}" value="${esc(ins(it.g))}" aria-label="Gramos de ${esc(it.f.n)}" autocomplete="off"><span class="vd v-${r.v}" title="${VT[r.v]}"></span></div>`; }).join('')}${st.nota ? `<p class="note" style="margin-top:8px">${esc(st.nota)}</p>` : ''}<p class="note">Toca un alimento para ver por qué es o no saludable. Corrige los gramos si hace falta.</p></section>`;
  const f = st.items.length ? `<select class="in" data-f="aiMeal" aria-label="Comida">${MEALS.map(([k, l]) => `<option value="${k}"${st.meal === k ? ' selected' : ''}>${l}</option>`).join('')}</select><button class="btn pri" data-a="aiAdd">Añadir</button>` : `<button class="btn pri" data-a="aiRun"${aiCan(st) ? '' : ' disabled'}>${st.mode === 'label' ? 'Leer la etiqueta' : 'Estimar con Claude'}</button>`;
  return {h: `<h2>${AIT[st.mode]}</h2>${xBtn}`, b, f};
}
const aiLine = it => { const v = scale(it.f, num(it.g) || 0); return `${n0(v.k)} kcal · P ${n1(v.p)} · H ${n1(v.c)} · G ${n1(v.f)}`; };
A.aiGo = (t, ev, o) => aiSheet(t.dataset.m, o && o.st ? o.st.meal : null, o && o.st ? o.st.date : NV.date);
FI.aiTxt = (t, ev, o) => { o.st.txt = t.value.slice(0, 600); const b = $('[data-a="aiRun"]', o.el); if (b) b.disabled = !aiCan(o.st); };
FC.aiFile = (t, ev, o) => {
  const file = t.files && t.files[0]; if (!file) return;
  if (AI.max && file.size > AI.max) { o.st.err = 'La foto pesa demasiado. Prueba con otra.'; renderSheet(o); return; }
  if (o.st.url) URL.revokeObjectURL(o.st.url);
  o.st.file = file; o.st.url = URL.createObjectURL(file); o.st.items = []; o.st.err = ''; renderSheet(o);
};
A.aiRun = async (t, ev, o) => {
  const st = o.st; if (!aiCan(st) || !AI.s) return;
  st.busy = true; st.err = ''; st.items = []; st.ctl = new AbortController(); renderSheet(o);
  try {
    const opts = {signal: st.ctl.signal}; if (st.mode !== 'text') opts.images = [st.file];
    const res = await AI.s.json(aiPrompt(st), opts);
    st.items = aiItems(res, st.mode); st.nota = String((res && res.nota) || '').slice(0, 300);
    if (!st.items.length) st.err = st.mode === 'label' ? 'No he podido leer la tabla. Prueba con una foto más cerca y con buena luz.' : 'No he sacado ningún alimento. Prueba a describirlo con más detalle.';
  } catch (e) {
    st.err = aiErr(e);
    if (e && ['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(e.code)) AI.ok = false;
    if (e && e.code === 'images_unavailable') AI.img = false;
  }
  st.busy = false; st.ctl = null;
  if (o.el.isConnected) renderSheet(o);
};
A.aiStop = (t, ev, o) => { if (o.st.ctl) o.st.ctl.abort(); };
FI.aiG = (t, ev, o) => { const it = o.st.items[+t.dataset.i]; if (!it) return; it.g = t.value; const el = $('#aiS' + t.dataset.i, o.el); if (el) el.textContent = aiLine(it); };
FC.aiOn = (t, ev, o) => { const it = o.st.items[+t.dataset.i]; if (it) it.on = t.checked; };
FC.aiMeal = (t, ev, o) => { o.st.meal = t.value; };
A.aiOpen = (t, ev, o) => { const it = o.st.items[+t.dataset.i]; if (!it) return; saveFood(it.f); foodSheet({f: it.f, meal: o.st.meal, date: o.st.date, g: num(it.g) || 100, back: o}); };
A.aiAdd = (t, ev, o) => {
  const st = o.st, sel = st.items.filter(it => it.on && num(it.g) > 0);
  if (!sel.length) { toast('Marca al menos un alimento'); return; }
  const day = ensureDay(st.date);
  for (const it of sel) {
    const f = saveFood(it.f), g = num(it.g);
    day.m[st.meal].push({k: uid(), fid: f.id, n: f.n, g, f: snap(f)});
    S.lastG[f.id] = g; S.recent = [f.id, ...S.recent.filter(x => x !== f.id)].slice(0, 25);
  }
  touchS(); saveD(day);
  afterAdd(st.date, `${plural(sel.length, 'alimento')} ${sel.length > 1 ? 'añadidos' : 'añadido'} a ${MN[st.meal].toLowerCase()}`);
};
A.aiMic = (t, ev, o) => {
  if (!DICT) return;
  if (o.st.listening) { DICT.stop().catch(() => {}); return; }
  try { DICT.start().catch(e => { if (e && e.code === 'not_granted') DICT = null; o.st.listening = false; if (o.el.isConnected) renderSheet(o); }); } catch (e) { /* sin dictado */ }
};

/* ===== creatina, agua y días ===== */
A.crTog = () => { const day = ensureDay(NV.date); day.cr = day.cr ? null : {t: NV.date === ds() ? Date.now() : pd(NV.date).setHours(12, 0, 0, 0), g: S.set.crea}; saveD(day); render(); };
A.waAdd = t => { const day = ensureDay(NV.date); day.wa = Math.max(0, (day.wa || 0) + +t.dataset.v); saveD(day); render(); };
A.nDay = t => { NV.date = addD(NV.date, +t.dataset.d); if (NV.date > ds()) NV.date = ds(); render(); };
A.nToday = () => { NV.date = ds(); render(); };

/* ===== pasos: anillo del día, semana y mes (se apuntan a mano) ===== */
const stOf = d => Math.max(0, Math.round(Math.max(+(D[d] && D[d].st) || 0, +(D[d] && D[d].sa) || 0)));
const stGoals = () => ({d: 8000, w: 56000, m: 240000, ...(S.set.pasos || {})});
function stRange(from, n){ let t = 0, hit = 0; const g = stGoals().d; for (let i = 0; i < n; i++) { const v = stOf(addD(from, i)); t += v; if (v >= g) hit++; } return {t, hit}; }
const weekStart = d => ds(monday(pd(d)));
const monthStart = d => d.slice(0, 8) + '01';
const monthLen = d => { const x = pd(d); return new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate(); };
function stExtra(steps){
  const p = S.prof, h = num(p.h) || 175, kg = num(p.kg) || num(lastBw()) || 75;
  const km = steps * h * (p.sex === 'm' ? 0.413 : 0.415) / 100000;
  return {km, kcal: km * kg * 0.53};
}
function stRing(v, g, size = 132){
  const r = 52, c = 2 * Math.PI * r, f = g > 0 ? Math.min(1, v / g) : 0, done = g > 0 && v >= g;
  return `<svg class="string" viewBox="0 0 132 132" width="${size}" height="${size}" role="img" aria-label="${n0(v)} de ${n0(g)} pasos"><circle cx="66" cy="66" r="${r}" fill="none" stroke="var(--card2)" stroke-width="12"/><circle cx="66" cy="66" r="${r}" fill="none" stroke="var(--grn)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - f)).toFixed(1)}" transform="rotate(-90 66 66)"/><text x="66" y="64" text-anchor="middle" class="stv">${n0(v)}</text><text x="66" y="84" text-anchor="middle" class="sts">${done ? '¡meta!' : 'de ' + n0(g)}</text></svg>`;
}
function stBar(lab, v, g){ return `<div class="stl"><div class="str"><span>${lab}</span><b>${n0(v)}</b><small>/ ${n0(g)}</small></div><div class="bar"><i style="width:${g > 0 ? Math.min(100, v / g * 100).toFixed(1) : 0}%;background:var(--grn)"></i></div></div>`; }
function stepsCard(d){
  const g = stGoals(), v = stOf(d), wk = stRange(weekStart(d), 7).t, mo = stRange(monthStart(d), monthLen(d)).t, x = stExtra(v);
  return `<section class="card" id="pasos"><div class="cardh"><h2 class="sl">Pasos</h2><button class="link" data-a="stOpen">${ic('plus')} Apuntar</button></div><div class="stp"><button class="stbtn" data-a="stOpen" aria-label="Apuntar pasos">${stRing(v, g.d, 124)}</button><div class="stside">${stBar('Semana', wk, g.w)}${stBar('Mes', mo, g.m)}<p class="note">${v ? `≈ ${n1(x.km)} km · ${n0(x.kcal)} kcal` : hcOn() ? 'Se apuntan solos desde Salud conectada.' : 'Apunta los pasos que marca tu móvil.'}</p>${hcOn() ? `<p class="note hcmini">${ic('walk')} Automáticos · ${esc(hcAgo())}</p>` : ''}</div></div></section>`;
}
function stSheet(date){
  const d = date || NV.date;
  openSheet({kind: 'steps', st: {d, v: stOf(d) || ''}, render: o => {
    const st = o.st, g = stGoals(), ws = weekStart(st.d), mo = stRange(monthStart(st.d), monthLen(st.d)), days = Array.from({length: 7}, (_, i) => addD(ws, i));
    const vals = days.map(x => x === st.d ? num(st.v) || 0 : stOf(x)), mx = Math.max(g.d, ...vals) || 1, today = ds();
    const bars = days.map((x, i) => { const v = vals[i]; return `<div class="w7${x === st.d ? ' sel' : ''}"><b>${v ? (v >= 1000 ? n1(v / 1000) + 'k' : n0(v)) : ''}</b><span class="trk"><span class="gl" style="bottom:${(g.d / mx * 100).toFixed(1)}%"></span><i class="col${v ? '' : ' zero'}" style="height:${v ? Math.max(3, v / mx * 100).toFixed(1) : 3}%;background:${v >= g.d ? 'var(--grn)' : v ? '#4c8dff' : ''}"></i></span><small>${'LMXJVSD'[i]}</small></div>`; }).join('');
    const passed = Math.min(monthLen(st.d), st.d.slice(0, 7) === today.slice(0, 7) ? +today.slice(8) : monthLen(st.d));
    return {h: `<div class="shtt"><h2>Pasos</h2><p class="muted small">${esc(fday(st.d))}</p></div>${xBtn}`,
      b: `${hcBox(st.d)}<label class="f">${hcOn() ? 'Corregir el total del día' : 'Pasos del día'}<input class="in big" inputmode="numeric" data-f="stV" data-enter="stSave" value="${esc(st.v)}" placeholder="${stOf(st.d) || 0}" autocomplete="off"></label>
       <div class="units">${[500, 1000, 2000, 5000].map(n => `<button class="chip" data-a="stAdd" data-n="${n}">+${n0(n)}</button>`).join('')}</div>
       <p class="note">${hcOn() ? 'Los pasos de Salud conectada se apuntan solos. Si caminaste sin el móvil, escribe aquí el total del día: se queda la cifra más alta.' : 'Escribe el total que marca la app de salud de tu móvil (Google Fit, Samsung Health, StepsApp…). Si lo apuntas varias veces, se queda el último.'}</p>
       <section><h3>Esta semana</h3><div class="week7 stw">${bars}</div><p class="note">Línea discontinua: tu meta diaria de ${n0(g.d)}.</p></section>
       <section><h3>Este mes</h3><div class="tiles"><div class="tile"><b>${n0(mo.t)}</b><span>pasos de ${n0(g.m)}</span></div><div class="tile"><b>${n0(passed ? mo.t / passed : 0)}</b><span>media al día</span></div><div class="tile"><b>${mo.hit}</b><span>días con la meta</span></div></div></section>
       <button class="link" data-a="stGoalsOpen">${ic('gear')} Cambiar metas</button>`,
      f: `<button class="btn pri" data-a="stSave">Guardar</button>`};
  }});
}
FI.stV = (t, ev, o) => { o.st.v = t.value.replace(/\D/g, '').slice(0, 6); };
A.stAdd = (t, ev, o) => { o.st.v = String((num(o.st.v) || 0) + +t.dataset.n); const i = $('[data-f="stV"]', o.el); if (i) i.value = o.st.v; };
A.stSave = (t, ev, o) => {
  const v = Math.round(num(o.st.v) || 0); if (v < 0 || v > 150000) { toast('Escribe un número de pasos válido'); return; }
  const day = ensureDay(o.st.d); day.st = v; saveD(day); closeSheet(o); render();
  const g = stGoals().d; toast(v >= g ? `¡Meta cumplida: ${n0(v)} pasos!` : `${n0(v)} pasos guardados · te faltan ${n0(g - v)}`);
};
A.stOpen = () => stSheet(NV.date);
function stGoalsSheet(){
  const g = stGoals();
  openSheet({kind: 'stg', cls: 'narrow', st: {d: g.d, w: g.w, m: g.m}, render: o => ({h: `<h2>Metas de pasos</h2>${xBtn}`,
    b: `<label class="f">Meta diaria<input class="in" inputmode="numeric" data-f="stG" data-k="d" value="${esc(o.st.d)}" autocomplete="off"></label><label class="f">Meta semanal<input class="in" inputmode="numeric" data-f="stG" data-k="w" value="${esc(o.st.w)}" autocomplete="off"></label><label class="f">Meta mensual<input class="in" inputmode="numeric" data-f="stG" data-k="m" value="${esc(o.st.m)}" autocomplete="off"></label><button class="link" data-a="stGAuto">Calcular semanal y mensual a partir de la diaria</button><p class="note">Una referencia habitual es 8.000-10.000 pasos al día.</p>`,
    f: `<button class="btn pri" data-a="stGSave">Guardar metas</button>`})});
}
FI.stG = (t, ev, o) => { o.st[t.dataset.k] = t.value.replace(/\D/g, '').slice(0, 7); };
A.stGAuto = (t, ev, o) => { const d = num(o.st.d) || 8000; o.st.w = String(d * 7); o.st.m = String(d * 30); renderSheet(o); };
A.stGSave = (t, ev, o) => {
  const d = Math.round(num(o.st.d)), w = Math.round(num(o.st.w)), m = Math.round(num(o.st.m));
  if (!(d >= 500 && w >= 500 && m >= 500)) { toast('Pon metas de al menos 500 pasos'); return; }
  S.set.pasos = {d, w, m}; touchS(); closeSheet(o); const s = SH.find(x => x.kind === 'steps'); if (s) renderSheet(s); render(); toast('Metas guardadas');
};
A.stGoalsOpen = () => stGoalsSheet();

/* ===== acciones generales ===== */
A.tab = t => go(t.dataset.v);
A.goSet = () => go('ajustes');
A.shClose = (t, ev, o) => closeSheet(o);
A.miPick = (t, ev, o) => { const it = o.items[+t.dataset.i]; closeSheet(o); if (it && it.fn) it.fn(); };
A.askYes = (t, ev, o) => { o.yes(); closeSheet(o); };
A.askNo = (t, ev, o) => closeSheet(o);
A.undo = () => { const u = toastUndo; toastUndo = null; $('#toast').classList.remove('on'); if (u) u(); };
FI.mqQ = t => { MQ.q = t.value; $('#mqList').innerHTML = mqList(); };
A.mqG = t => { MQ.g = t.dataset.g; try { t.scrollIntoView({behavior: 'smooth', block: 'nearest', inline: 'nearest'}); } catch (e) { /* nada */ } $$('#view .gtile').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.g === MQ.g))); $('#mqList').innerHTML = mqList(); const l = $('#mqList'); if (l && l.getBoundingClientRect().top > window.innerHeight * 0.75) l.scrollIntoView({behavior: 'smooth', block: 'start'}); };
A.mqE = t => { MQ.eq = t.dataset.e; $$('.eqf .chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.e === MQ.eq))); $('#mqList').innerHTML = mqList(); };
A.mqMas = t => { MQ.g = t.dataset.g; const b = $$('#view .gtile').find(c => c.dataset.g === MQ.g); $$('#view .gtile').forEach(c => c.setAttribute('aria-pressed', String(c === b))); $('#mqList').innerHTML = mqList(); if (b) { const w = b.parentElement; w.scrollLeft = b.offsetLeft - 20; } const l = $('.eqf') || $('#mqList'); window.scrollTo({top: Math.max(0, l.getBoundingClientRect().top + window.scrollY - 90)}); };
A.mqHid = () => { MQ.hid = !MQ.hid; render(); };
A.histMore = () => { PG.n += 10; render(); }; A.recMore = () => { PG.m = 8; render(); };
let bwVal = '';
FI.bwIn = t => { bwVal = t.value; };
A.bwSave = () => {
  const v = num(bwVal), kgv = wFrom(v); if (!(kgv > 25 && kgv < 300)) { toast(`Escribe tu peso en ${wU()}`); return; }
  const d = ds(), kg = Math.round(kgv * 10) / 10, i = S.bw.findIndex(x => x.d === d);
  if (i >= 0) S.bw[i].kg = kg; else { S.bw.push({d, kg}); S.bw.sort((a, b) => a.d < b.d ? -1 : 1); }
  S.prof.kg = String(kg); const re = autoGoals();
  untomb('b', d); bwVal = ''; touchS(); render(); toast(re ? `Peso guardado · macros actualizados: ${n0(S.goal.k)} kcal` : 'Peso guardado');
};
A.bwDel = t => {
  const d = t.dataset.d, i = S.bw.findIndex(x => x.d === d); if (i < 0) return;
  const old = S.bw.splice(i, 1)[0]; tomb('b', d); touchS(); render();
  toast('Peso borrado', () => { S.bw.splice(i, 0, old); untomb('b', d); touchS(); render(); });
};
FC.sRest = t => { S.set.rest = +t.value; touchS(); };
FC.sB = t => { S.set[t.dataset.k] = t.checked; touchS(); if (t.dataset.k === 'wake') { if (t.checked && LIVE.w) wakeOn(); else if (!t.checked) wakeOff(); } };
FC.sFig = t => { S.set.m3s = +t.value; touchS(); if (window.M3D) M3D.estilo(S.set.m3s); };
FC.sBar = t => { S.set.bar = +t.value; touchS(); };
FI.sNum = t => { const v = num(t.value); if (v > 0 && v < 20000) { S.set[t.dataset.k] = v; touchS(); } };
A.testBeep = () => { audioOn(); beepAt(0.05); if (S.set.vib) { try { navigator.vibrate && navigator.vibrate([250, 120, 250]); } catch (e) { /* nada */ } } };
A.exportData = async () => {
  const data = JSON.stringify({app: 'libreta-hierro', v: 1, at: new Date().toISOString(), S, W, D}), name = `novalift-${ds()}.json`;
  if (DL) { try { await DL.save({filename: name, data}); toast('Copia guardada'); return; } catch (e) { if (e && e.code === 'declined') return; } }
  try { await navigator.clipboard.writeText(data); toast('Copia copiada al portapapeles: pégala en una nota para guardarla.'); }
  catch (e) { toast('No se puede exportar desde aquí'); }
};
FC.imp = async t => {
  const file = t.files && t.files[0]; t.value = ''; if (!file) return;
  let j; try { j = JSON.parse(await file.text()); } catch (e) { toast('Ese archivo no es una copia válida'); return; }
  if (!j || j.app !== 'libreta-hierro' || !j.S) { toast('Ese archivo no es una copia de esta app'); return; }
  if (!await ask({t: '¿Restaurar la copia?', m: 'Se sustituirán tus datos actuales por los de la copia.', ok: 'Restaurar', danger: true})) return;
  const oldW = Object.keys(W), oldD = Object.keys(D), now = Date.now();
  S = fixS(j.S); W = j.W && typeof j.W === 'object' ? j.W : {}; D = j.D && typeof j.D === 'object' ? j.D : {};
  S.u = now; S.wiped = now;
  for (const id of oldW) if (!W[id]) { tomb('w', id); queue('w/' + id); }
  for (const id of oldD) if (!D[id]) { tomb('d', id); queue('d/' + id); }
  for (const id in W) { W[id].u = now; untomb('w', id); queue('w/' + id, 1500); }
  for (const id in D) { D[id].u = now; untomb('d', id); queue('d/' + id, 1500); }
  queue('main'); render(); toast('Copia restaurada');
};
A.wipe = async () => {
  if (!await ask({t: '¿Borrar todos los datos?', m: 'Se borrarán entrenos, rutinas, pesos, comidas y ajustes, también de tu cuenta. Si quieres conservarlos, exporta antes una copia.', ok: 'Borrar todo', danger: true})) return;
  const old = S, oldW = Object.keys(W), oldD = Object.keys(D), now = Date.now();
  S = DEF(); S.del = old.del;
  for (const r of old.rout || []) tomb('r', r.id);
  for (const f of old.foods) tomb('f', f.id);
  for (const x of old.cex) tomb('x', x.id);
  for (const b of old.bw) tomb('b', b.d);
  W = {}; D = {};
  for (const id of oldW) { tomb('w', id); queue('w/' + id, 300); }
  for (const id of oldD) { tomb('d', id); queue('d/' + id, 300); }
  S.rout = starterRoutines(); S.wiped = now; S.u = now;
  beepOff(); LIVE = {u: now, w: null, rest: null}; ED = null; closeWk(); wakeOff();
  queue('main', 300); queue('live', 300); render(); toast('Datos borrados');
};

/* ===== eventos ===== */
const ctxOf = el => { const w = el.closest('.sw'); return w ? SH.find(x => x.el === w) || null : null; };
document.addEventListener('pointerdown', audioOn, {capture: true, passive: true});
document.addEventListener('click', ev => {
  const t = ev.target.closest('[data-a]'); if (!t || t.disabled) return;
  const fn = A[t.dataset.a]; if (!fn) return;
  ev.preventDefault();
  try { fn(t, ev, ctxOf(t)); } catch (e) { console.error(e); toast('Algo ha fallado. Inténtalo otra vez.'); }
});
document.addEventListener('input', ev => {
  const t = ev.target, f = t.dataset && t.dataset.f;
  if (f && FI[f]) { try { FI[f](t, ev, ctxOf(t)); } catch (e) { console.error(e); } }
});
document.addEventListener('change', ev => {
  const t = ev.target, f = t.dataset && t.dataset.f;
  if (f && FC[f]) { try { FC[f](t, ev, ctxOf(t)); } catch (e) { console.error(e); } }
});
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape' && SH.length) { closeSheet(); return; }
  const t = ev.target;
  if (ev.key === '/' && !SH.length && !/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || '')) { ev.preventDefault(); gsearchSheet(); return; }
  if (ev.key === 'Enter' && t.dataset && t.dataset.enter && A[t.dataset.enter]) { ev.preventDefault(); A[t.dataset.enter](t, ev, ctxOf(t)); }
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    lsNow();
    if (SYNC.ok && Q.size) { for (const k of Q.keys()) Q.set(k, Date.now()); runQ(); }
  } else {
    tick();
    if (LIVE.w && S.set.wake) wakeOn();
    if (SYNC.ok && !Q.size && !qBusy && Date.now() - SYNC.at > 60000) syncNow().then(afterSync);
  }
});
window.addEventListener('pagehide', lsNow);

/* ===== arranque ===== */
function afterSync(){
  if (SYNC.ok || SYNC.st === 'local') migrate();
  if (S.rout === null && (SYNC.ok || SYNC.st === 'local')) { S.rout = starterRoutines(); touchS(); }
  if (LIVE.w && (!ED || (ED.mode === 'live' && ED.w !== LIVE.w))) ED = {mode: 'live', w: LIVE.w, prev: {}};
  if (!LIVE.w && ED && ED.mode === 'live') { ED = null; closeWk(); }
  if (ED && !$('#wk').hidden) renderWk();
  restUI(); render();
}
async function capsInit(){
  const c = window.claude;
  if (!c || typeof c.use !== 'function') { AI.checked = true; return; }
  const [s, dl, dict] = await Promise.all([c.use('sample').catch(() => null), c.use('downloads').catch(() => null), c.use('dictation').catch(() => null)]);
  if (s) {
    AI.s = s; AI.ok = true;
    try { const lim = await s.limits(); if (lim && lim.images) { AI.img = true; AI.max = lim.images.maxInputBytes || 0; AI.types = (lim.images.mediaTypes || []).join(','); } } catch (e) { /* sin fotos */ }
  }
  AI.checked = true; DL = dl || null; DICT = dict || null;
  if (DICT) {
    try {
      DICT.onFinal(({text}) => {
        const o = SH.find(x => x.kind === 'ai'); if (!o || !text) return;
        o.st.txt = ((o.st.txt ? o.st.txt.trimEnd() + ' ' : '') + text.trim()).slice(0, 600);
        const ta = $('[data-f="aiTxt"]', o.el); if (ta) ta.value = o.st.txt;
        const b = $('[data-a="aiRun"]', o.el); if (b) b.disabled = !aiCan(o.st);
      });
      DICT.onState(({state}) => {
        const o = SH.find(x => x.kind === 'ai'); if (!o) return;
        o.st.listening = state === 'listening';
        const b = $('[data-a="aiMic"]', o.el); if (b) { b.classList.toggle('on', o.st.listening); b.innerHTML = micLabel(o.st.listening); }
      });
    } catch (e) { DICT = null; }
  }
  const sr = SH.find(x => x.kind === 'fsearch'); if (sr) renderSheet(sr);
}
function start(data){
  if (data && data.S) { S = fixS(data.S); W = data.W || {}; D = data.D || {}; if (data.L) LIVE = data.L; } else lsLoad();
  if (LIVE.rest && Date.now() > LIVE.rest.end + 15000) LIVE.rest = null;
  if (!$('#bF')) document.body.insertAdjacentHTML('afterbegin', bodySprite());
  const h = location.hash.slice(1); VIEW = VIEWS[h] ? h : 'entreno';
  render();
  if (LIVE.w) { ED = {mode: 'live', w: LIVE.w, prev: {}}; if (!acToca()) openWk(); }
  setInterval(tick, 250);
  dbInit(); capsInit();
  try { if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => ({S, W, D, L: LIVE})); } catch (e) { /* sin recarga en caliente */ }
}

/* ===== versión independiente: funciona sin Claude ===== */
SRC.off = 'Open Food Facts';
/* reconocimiento que pide la licencia ODbL de Open Food Facts en cada pantalla con sus datos */
const OFF_ATTR = '© <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a> contributors (ODbL)';
IC.barcode = '<path d="M4 5v14M7 5v14M11 5v14M14 5v14M18 5v14M20.5 5v14" stroke-width="1.6"/>';
function syncText(){ return 'Todo se guarda en este móvil, también sin conexión. Haz una copia de vez en cuando con «Exportar copia» y guárdala en Drive o similar.'; }
setSync('local');
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* nada */ }
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  /* al publicar una versión nueva: si acabas de abrir la app y no estás a medias de nada, se recarga sola */
  let habia = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (habia && performance.now() < 25000 && !LIVE.w && !SH.length && !document.hidden) location.reload(); habia = true; });
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

function srMore(){
  const ai = AI.ok;
  return `<section class="card" style="display:flex;flex-direction:column;gap:10px"><h3>¿No lo encuentras?</h3><div class="more"><button class="btn sec" data-a="txGo">${ic('mic')} Escribir varios</button><button class="btn sec" data-a="offGo">${ic('barcode')} Escanear código</button><button class="btn sec" data-a="offTab">${ic('tabla')} Leer la etiqueta</button><button class="btn sec" data-a="mfNew">${ic('pen')} Crear a mano</button><button class="btn sec" data-a="recHub">${ic('recipe')} Recetas</button>${ai ? `<button class="btn sec" data-a="aiGo" data-m="text">${ic('spark')} Descríbelo</button><button class="btn sec" data-a="aiGo" data-m="photo">${ic('cam')} Foto del plato</button>` : ''}</div>${ai ? '<p class="note">Con «Descríbelo» y «Foto del plato», Claude estima los valores: úsalo como orientación.</p>' : ''}</section>`;
}
A.offGo = (t, ev, o) => offSheet({meal: o && o.st ? o.st.meal : null, date: o && o.st ? o.st.date : NV.date});
A.offTab = (t, ev, o) => offSheet({modo: 't', meal: o && o.st ? o.st.meal : null, date: o && o.st ? o.st.date : NV.date});

/* exportar: descarga un archivo */
A.exportData = async () => {
  const data = JSON.stringify({app: 'libreta-hierro', v: 1, at: new Date().toISOString(), S, W, D}), name = `novalift-${ds()}.json`;
  try {
    const url = URL.createObjectURL(new Blob([data], {type: 'application/json'}));
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    lss(BK_LS, String(Date.now())); if (VIEW === 'ajustes') render();
    toast('Copia descargada: guárdala en Drive o envíatela');
  } catch (e) {
    try { await navigator.clipboard.writeText(data); toast('Copia copiada al portapapeles: pégala en una nota para guardarla.'); }
    catch (e2) { toast('No se ha podido exportar'); }
  }
};

/* ===== Open Food Facts: del producto a un alimento (la cámara está en 24_escaner.js) ===== */
const OFF_SUGAR = ['en:sugar', 'en:added-sugar', 'en:glucose-syrup', 'en:glucose-fructose-syrup', 'en:fructose-glucose-syrup', 'en:fructose-syrup', 'en:honey', 'en:dextrose', 'en:invert-sugar', 'en:invert-sugar-syrup', 'en:corn-syrup', 'en:cane-sugar', 'en:brown-sugar', 'en:caramel', 'en:syrup', 'en:maltodextrin', 'en:fructose'];
const OFF_CAT = [['bebida', ['en:beverages', 'en:waters', 'en:sodas', 'en:juices']], ['suplemento', ['en:dietary-supplements', 'en:protein-powders', 'en:bodybuilding-supplements']], ['lacteo', ['en:dairies', 'en:yogurts', 'en:cheeses', 'en:milks', 'en:fermented-milk-products']], ['aceite', ['en:fats', 'en:vegetable-oils', 'en:olive-oils', 'en:butters']], ['dulce', ['en:sweet-snacks', 'en:chocolates', 'en:biscuits', 'en:confectioneries', 'en:cakes', 'en:desserts', 'en:spreads']], ['snack', ['en:salty-snacks', 'en:chips-and-fries', 'en:crisps']], ['salsa', ['en:sauces', 'en:condiments']], ['fseco', ['en:nuts', 'en:seeds', 'en:nut-butters']], ['legumbre', ['en:legumes', 'en:pulses']], ['pescado', ['en:fishes', 'en:seafood', 'en:canned-fishes']], ['huevo', ['en:eggs']], ['carne', ['en:meats', 'en:hams', 'en:sausages', 'en:poultries']], ['fruta', ['en:fruits', 'en:dried-fruits']], ['verdura', ['en:vegetables']], ['tuberculo', ['en:potatoes']], ['cereal', ['en:cereals-and-potatoes', 'en:breads', 'en:pastas', 'en:breakfast-cereals', 'en:cereals-and-their-products', 'en:rices']], ['plato', ['en:meals', 'en:prepared-meals']]];
function offFood(p, code){
  const n = p.nutriments || {}, g = k => { const v = +n[k]; return Number.isFinite(v) && v >= 0 ? v : null; };
  let k = g('energy-kcal_100g'); if (k == null && g('energy_100g') != null) k = g('energy_100g') / 4.184;
  const pr = g('proteins_100g'), c = g('carbohydrates_100g'), f = g('fat_100g');
  if (k == null && pr == null && c == null && f == null) return null;
  const cats = p.categories_tags || [], ings = p.ingredients_tags || [];
  const cat = (OFF_CAT.find(([, tags]) => tags.some(x => cats.includes(x))) || ['plato'])[0];
  const r1 = v => Math.round((v || 0) * 10) / 10;
  const name = String(p.product_name_es || p.product_name || p.generic_name_es || 'Producto ' + code).trim().slice(0, 70);
  const brand = String(p.brands || '').split(',')[0].trim();
  const food = {id: 'o' + code, bc: code, n: brand && !norm(name).includes(norm(brand)) ? `${name} (${brand})` : name, cat,
    k: Math.round(k != null ? k : 4 * (pr || 0) + 4 * (c || 0) + 9 * (f || 0)), p: r1(pr), c: r1(c), s: r1(g('sugars_100g')), fi: r1(g('fiber_100g')), f: r1(f), sf: r1(g('saturated-fat_100g')), sa: r1(g('salt_100g') != null ? g('salt_100g') : (g('sodium_100g') || 0) * 2.5),
    nova: [1, 2, 3, 4].includes(+p.nova_group) ? +p.nova_group : 3, a: ings.some(x => OFF_SUGAR.includes(x)) ? 1 : 0, l: cat === 'bebida' ? 1 : 0, x: (g('alcohol_100g') || 0) > 0.5 ? 1 : 0, F: 0, src: 'off', un: []};
  if (Array.isArray(p.additives_tags)) food.ad = [...new Set(p.additives_tags.map(addCode).filter(c => /^\d{3,4}[a-z]*$/.test(c)))].slice(0, 40);
  const ct = cats.filter(x => /^en:[a-z0-9-]+$/.test(x)); if (ct.length) food.ct = ct.slice(-3);
  if (food.s > food.c) food.s = food.c; if (food.sf > food.f) food.sf = food.f;
  const sq = +p.serving_quantity; if (sq > 0 && sq < 3000) food.un.push(['ración', Math.round(sq)]);
  return food;
}

/* ===== estimaciones con tu propia clave de la API de Claude ===== */
const KEY_LS = 'libreta-hierro-api', MOD_LS = 'libreta-hierro-modelo', BK_LS = 'libreta-hierro-copia', AV_LS = 'libreta-hierro-aviso';
const MODELS = [['claude-haiku-5-5', 'Haiku 5.5'], ['claude-sonnet-5-6', 'Sonnet 5.6']];
function lsg(k){ try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
function lss(k, v){ try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) { /* nada */ } }
if (lsg(MOD_LS) === 'claude-sonnet-5-5') lss(MOD_LS, 'claude-sonnet-5-6');
const apiErr = (code, msg) => Object.assign(new Error(msg || code), {code});
async function shrinkImg(file){
  let bmp;
  try { bmp = await createImageBitmap(file); } catch (e) { throw apiErr('image_rejected'); }
  const sc = Math.min(1, 1568 / Math.max(bmp.width, bmp.height)), cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.round(bmp.width * sc)); cv.height = Math.max(1, Math.round(bmp.height * sc));
  cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height); if (bmp.close) bmp.close();
  const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.85));
  if (!blob) throw apiErr('image_rejected');
  const url = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(blob); });
  return String(url).split(',')[1];
}
function parseJ(t){
  t = String(t || '').replace(/```(?:json)?/gi, '').trim();
  const a = t.search(/[[{]/), b = Math.max(t.lastIndexOf('}'), t.lastIndexOf(']'));
  if (a < 0 || b < a) throw apiErr('invalid_json');
  try { return JSON.parse(t.slice(a, b + 1)); } catch (e) { throw apiErr('invalid_json'); }
}
async function apiReq(content, {signal, maxTokens = 4096} = {}){
  const key = lsg(KEY_LS); if (!key) throw apiErr('no_key');
  let r;
  try {
    r = await fetch('https://api.anthropic.com/v1/messages', {method: 'POST', signal,
      headers: {'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true'},
      body: JSON.stringify({model: lsg(MOD_LS) || MODELS[0][0], max_tokens: maxTokens, system: 'Eres un asistente de nutrición. Respondes solo con un objeto JSON válido, sin texto antes ni después y sin bloques de código.', messages: [{role: 'user', content}]})});
  } catch (e) { throw apiErr(signal && signal.aborted ? 'cancelled' : navigator.onLine === false ? 'offline' : 'network'); }
  let j = null; try { j = await r.json(); } catch (e) { /* nada */ }
  if (!r.ok) {
    const m = String((j && j.error && j.error.message) || '');
    throw apiErr(/credit balance|billing/i.test(m) ? 'no_credit' : r.status === 401 || r.status === 403 ? 'bad_key' : r.status === 429 ? 'rate_limited' : r.status === 404 ? 'bad_model' : r.status >= 500 ? 'busy' : 'api', m);
  }
  return j || {};
}
const CLAUDE_API = {
  async json(prompt, {images = [], signal} = {}){
    const content = [];
    for (const f of images) content.push({type: 'image', source: {type: 'base64', media_type: 'image/jpeg', data: await shrinkImg(f)}});
    content.push({type: 'text', text: prompt});
    const j = await apiReq(content, {signal});
    if (j.stop_reason === 'refusal') throw apiErr('refused');
    return parseJ((j.content || []).filter(x => x && x.type === 'text').map(x => x.text).join(''));
  }
};
function aiErr(e){
  const c = e && e.code;
  return {cancelled: '', no_key: 'Añade tu clave de la API de Claude en Ajustes para usar las estimaciones.', bad_key: 'La clave de la API no es válida o está desactivada. Revísala en Ajustes.', no_credit: 'Se te ha acabado el saldo de la API. Recarga créditos en la consola de Claude.', rate_limited: 'Demasiadas consultas seguidas. Espera un minuto y vuelve a probar.', busy: 'Claude está saturado ahora mismo. Inténtalo dentro de un rato.', offline: 'Sin conexión: las estimaciones necesitan internet.', network: 'No he podido conectar con la API de Claude. Revisa la conexión.', image_rejected: 'No puedo leer esa foto. Prueba con otra en JPG o PNG.', invalid_json: 'No he podido leer la respuesta. Inténtalo otra vez.', refused: 'Claude no ha podido con esta petición. Prueba a explicarlo de otra forma.', bad_model: 'Ese modelo no está disponible con tu clave. Elige el otro en Ajustes.'}[c]
    ?? ('La API de Claude ha devuelto un error' + (e && e.message && e.message !== c ? ': ' + String(e.message).slice(0, 160) : '.'));
}
function aiSetup(){ const on = !!lsg(KEY_LS); AI.s = on ? CLAUDE_API : null; AI.ok = on; AI.img = on; AI.max = 0; AI.types = 'image/*'; AI.checked = true; }

/* dictado con el reconocimiento de voz del propio móvil */
function speechDict(){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return null;
  let rec = null, fin = null, stt = null;
  return {
    onFinal(cb){ fin = cb; }, onState(cb){ stt = cb; },
    start(){
      return new Promise((res, rej) => {
        try { if (rec) rec.abort(); } catch (e) { /* nada */ }
        let started = false; rec = new SR(); rec.lang = 'es-ES'; rec.interimResults = false; rec.continuous = false; rec.maxAlternatives = 1;
        rec.onstart = () => { started = true; if (stt) stt({state: 'listening'}); res(); };
        rec.onresult = ev => { let t = ''; for (let i = ev.resultIndex; i < ev.results.length; i++) if (ev.results[i].isFinal) t += ev.results[i][0].transcript; if (t.trim() && fin) fin({text: t.trim()}); };
        rec.onerror = ev => { if (!started) rej(Object.assign(new Error(ev.error), {code: ev.error === 'not-allowed' || ev.error === 'service-not-allowed' ? 'not_granted' : ev.error})); };
        rec.onend = () => { rec = null; if (stt) stt({state: 'idle'}); };
        try { rec.start(); } catch (e) { rej(e); }
      });
    },
    stop(){ try { if (rec) rec.stop(); } catch (e) { /* nada */ } return Promise.resolve(); }
  };
}
async function capsInit(){
  aiSetup(); DL = null; DICT = speechDict();
  if (DICT) {
    DICT.onFinal(({text}) => {
      const o = SH.find(x => x.kind === 'ai'); if (!o || !text) return;
      o.st.txt = ((o.st.txt ? o.st.txt.trimEnd() + ' ' : '') + text.trim()).slice(0, 600);
      const ta = $('[data-f="aiTxt"]', o.el); if (ta) ta.value = o.st.txt;
      const b = $('[data-a="aiRun"]', o.el); if (b) b.disabled = !aiCan(o.st);
    });
    DICT.onState(({state}) => {
      const o = SH.find(x => x.kind === 'ai'); if (!o) return;
      o.st.listening = state === 'listening';
      const b = $('[data-a="aiMic"]', o.el); if (b) { b.classList.toggle('on', o.st.listening); b.innerHTML = micLabel(o.st.listening); }
    });
  }
  const sr = SH.find(x => x.kind === 'fsearch'); if (sr) renderSheet(sr);
}

/* ===== Ajustes: clave, copias ===== */
function iaCard(){
  const k = lsg(KEY_LS), m = lsg(MOD_LS) || MODELS[0][0];
  return `<section class="card" id="ia"><h2 class="sl">Estimaciones con Claude</h2>
   <p class="muted">Opcional. Con tu propia clave de la API de Claude funcionan «Descríbelo» (también dictando), «Foto del plato» y «Foto de la etiqueta», como en la versión de Claude. Sin clave, todo lo demás funciona igual.</p>
   ${k ? `<div class="row">Clave guardada<span class="muted">${esc(k.slice(0, 10))}…${esc(k.slice(-4))}</span></div>` : `<label class="f" style="margin-top:6px">Tu clave (empieza por sk-ant-)<input class="in" type="password" data-f="apiKey" data-enter="apiSave" placeholder="sk-ant-…" autocomplete="off" spellcheck="false"></label>`}
   <label class="row">Modelo<select class="in" data-f="apiModel">${MODELS.map(([id, l]) => `<option value="${id}"${m === id ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
   <div class="btns">${k ? '<button class="btn sec" data-a="apiTest">Probar la clave</button><button class="btn ghost danger" data-a="apiDel">Quitar clave</button>' : '<button class="btn pri" data-a="apiSave">Guardar clave</button>'}<a class="btn ghost" href="https://platform.claude.com" target="_blank" rel="noopener">Abrir la consola de Claude</a></div>
   <p class="note" style="margin-top:8px">La clave se queda solo en este móvil y no va en las copias. Una foto con Haiku 5.5 cuesta alrededor de una décima de céntimo; Sonnet 5.6 es unas 20 veces más caro. El saldo es prepago: nunca se gasta más de lo que cargues.</p></section>`;
}
const bkDays = () => { const t = +lsg(BK_LS); return t ? Math.floor((Date.now() - t) / 864e5) : null; };
const bkText = () => { const d = bkDays(); return d == null ? 'Aún no has exportado ninguna copia.' : d === 0 ? 'Última copia: hoy.' : `Última copia: hace ${plural(d, 'día')}.`; };
VIEWS.ajustes = () => vAjustes()
  .replace('<section class="card" id="datos">', iaCard() + '<section class="card" id="datos">')
  .replace('<div class="btns"><button class="btn sec" data-a="exportData">', `<p class="note">${esc(bkText())}</p><div class="btns"><button class="btn sec" data-a="exportData">`)
  .replace('<button class="btn ghost danger" data-a="wipe">', (navigator.clipboard && navigator.clipboard.readText ? '<button class="btn sec" data-a="impPaste">Pegar copia</button>' : '') + '<button class="btn ghost danger" data-a="wipe">')
  .replace('Para un producto concreto, lo más exacto es la foto de su etiqueta.', 'Para un producto concreto, lo más exacto es buscarlo por su código de barras o hacer una foto a su etiqueta.');
A.apiSave = () => {
  const el = $('[data-f="apiKey"]'), k = (el ? el.value : '').trim();
  if (!/^sk-ant-[\w-]{20,}$/.test(k)) { toast('Esa clave no parece válida: tiene que empezar por sk-ant-'); return; }
  lss(KEY_LS, k); aiSetup(); render(); apiTest();
};
FC.apiModel = t => { lss(MOD_LS, t.value); toast('Modelo guardado'); };
A.apiDel = async () => {
  if (!await ask({t: '¿Quitar la clave?', m: 'Las estimaciones con Claude dejarán de funcionar hasta que pongas otra.', ok: 'Quitar', danger: true})) return;
  lss(KEY_LS, ''); aiSetup(); render(); toast('Clave quitada');
};
A.apiTest = () => apiTest();
async function apiTest(){
  toast('Probando la clave…');
  try { await apiReq([{type: 'text', text: 'Responde {"ok":true}'}], {maxTokens: 64}); toast('La clave funciona'); }
  catch (e) { toast(aiErr(e) || 'No ha funcionado'); }
}
A.impPaste = async () => {
  let txt = ''; try { txt = await navigator.clipboard.readText(); } catch (e) { toast('No puedo leer el portapapeles'); return; }
  if (!txt.trim()) { toast('El portapapeles está vacío'); return; }
  await FC.imp({files: [new File([txt], 'copia.json', {type: 'application/json'})], value: ''});
};
const imp0 = FC.imp;
FC.imp = async t => { const u = S.u; await imp0(t); if (S.u === u) return; lss(AV_LS, String(Date.now())); if (S.v < 2) migrate(); if (S.rout === null) { S.rout = starterRoutines(); touchS(); } render(); };
SECTIONS.push({t: 'Clave de la API de Claude', k: 'clave api ia claude estimar foto inteligencia artificial', ic: 'spark', fn: () => { go('ajustes'); jumpTo('ia'); }});
if (!lsg(AV_LS)) lss(AV_LS, String(Date.now()));
setTimeout(() => {
  const last = Math.max(+lsg(BK_LS) || 0, +lsg(AV_LS) || 0);
  if (!SYNC.user && Object.keys(W).length >= 3 && Date.now() - last >= 21 * 864e5) { lss(AV_LS, String(Date.now())); toast('Hace tiempo que no guardas una copia: Ajustes → Exportar copia'); }
}, 3000);

/* ===== cuenta: Firebase (Google o correo) y sincronización ===== */
const FB_CFG = {apiKey: 'AIzaSyB0iXo556U8hQJTkKvelFDOpv8pBAaRFAQ', authDomain: 'diary-nova-gym.firebaseapp.com', projectId: 'diary-nova-gym', storageBucket: 'diary-nova-gym.firebasestorage.app', messagingSenderId: '102624700371', appId: '1:102624700371:web:81f7ddc5fe2fc2e4fbb126'};
const SKIP_LS = 'novagym-sin-cuenta';
let FBA = null;
const unpack = x => { try { return x && typeof x.j === 'string' ? JSON.parse(x.j) : (x || {}); } catch (e) { return {}; } };
const fbErr = e => Object.assign(e || {}, {code: String((e && e.code) || '').replace(/-/g, '_')});
function fbDB(fs){
  const wDoc = ref => ({
    get: async () => { const s = await ref.get().catch(e => { throw fbErr(e); }); return {exists: s.exists, id: s.id, data: () => (s.exists ? unpack(s.data()) : undefined)}; },
    set: v => ref.set({j: JSON.stringify(v), u: Date.now()}).catch(e => { throw fbErr(e); }),
    delete: () => ref.delete().catch(e => { throw fbErr(e); }),
    collection: n => wCol(ref.collection(n))
  });
  const wCol = ref => ({
    get: async () => { const q = await ref.get().catch(e => { throw fbErr(e); }); return {docs: q.docs.map(d => ({id: d.id, exists: true, data: () => unpack(d.data())}))}; },
    doc: id => wDoc(ref.doc(id))
  });
  return {doc: p => wDoc(fs.doc(p))};
}
async function dbInit(){
  const fb = window.firebase;
  if (!fb || !fb.auth) { setSync('local'); return afterSync(); }
  try { if (!fb.apps.length) fb.initializeApp(FB_CFG); FBA = fb.auth(); FBA.languageCode = 'es'; } catch (e) { setSync('local'); return afterSync(); }
  if (IOSAPP) gooVuelta(); else FBA.getRedirectResult().catch(e => loginErr(e));
  let first = true;
  FBA.onAuthStateChanged(async u => {
    if (u) {
      SYNC.user = u; SYNC.db = fbDB(fb.firestore()); SYNC.base = 'users/' + u.uid + '/data';
      hideLogin(); setSync('loading'); await syncNow();
    } else {
      SYNC.user = null; SYNC.ok = false; SYNC.db = null; setSync('local');
      if (!lsg(SKIP_LS)) showLogin();
    }
    if (first || u) afterSync(); else render();
    first = false;
  });
}
function syncText(){
  const u = SYNC.user, mail = u ? (u.email || 'tu cuenta') : '';
  if (!u) return 'Sin cuenta: todo se guarda solo en este móvil. Entra en tu cuenta para tenerlo a salvo y en cualquier dispositivo.';
  return {loading: `Conectando con tu cuenta (${mail})…`, ok: `Sincronizado con tu cuenta (${mail}). Si cambias de móvil, entra con el mismo correo y lo tendrás todo.`}[SYNC.st]
    || `Sin conexión con tu cuenta (${mail}): todo se guarda en el móvil y se sube solo cuando vuelva la red.`;
}

/* En iPhone y iPad, la app instalada no puede usar la ventana de Google de Firebase: la respuesta se queda en otro dominio y
   se volvía a pedir la entrada. Ahí se va a Google directamente y Google responde a esta misma página (GOO_BACK, en 01_base).
   Hace falta que la dirección de la app esté en los «URIs de redireccionamiento autorizados» del cliente web, en Google Cloud. */
const IOSAPP = navigator.standalone === true;
const GOO_URL = location.origin + location.pathname.replace(/index\.html$/, '');
let GOO_ID = '';
/* el ID de cliente (público) lo da el propio Firebase */
async function gooId(){
  if (GOO_ID) return GOO_ID;
  const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:createAuthUri?key=' + FB_CFG.apiKey, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({providerId: 'google.com', continueUri: GOO_URL})}), j = await r.json().catch(() => ({}));
  const id = j.authUri ? new URL(j.authUri).searchParams.get('client_id') : '';
  if (!id) throw {goo: 'G1', det: (j.error && j.error.message) || 'sin ID, ' + r.status};
  return (GOO_ID = id);
}
async function gooIr(){
  let id; try { id = await gooId(); } catch (e) { return gooFallo(e.goo || 'G0', e.det || (e && e.message) || ''); }
  const st = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
  lss(GOO_LS, JSON.stringify({st, at: Date.now()}));
  location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({client_id: id, redirect_uri: GOO_URL, response_type: 'token', scope: 'openid email profile', state: st, prompt: 'select_account'}));
  setTimeout(() => { if (LG.busy) { LG.busy = false; if ($('#login') && !$('#login').hidden) renderLogin(); } }, 4000);
}
function gooFallo(c, det){
  LG.busy = false; LG.msg = '';
  LG.err = (c === 'G0' ? 'No se ha podido conectar con Google. Comprueba tu conexión.' : det === 'access_denied' ? 'Has cancelado la entrada con Google.' : 'Google no ha podido entrar. Inténtalo otra vez o entra con tu correo, aquí abajo.') + (det === 'access_denied' ? '' : ` [${c}${det ? ': ' + String(det).slice(0, 90) : ''}]`);
  if ($('#login') && !$('#login').hidden) renderLogin();
}
/* al volver de Google: true si ha entrado o lo está intentando */
async function gooVuelta(){
  let m = null; try { m = JSON.parse(lsg(GOO_LS) || 'null'); } catch (e) { /* nada */ }
  if (!GOO_BACK) { if (m && !FBA.currentUser) { lss(GOO_LS, ''); if (Date.now() - m.at < 6e5) LG.err = 'La entrada con Google no se ha completado. Inténtalo otra vez o entra con tu correo, aquí abajo. [G2]'; } return; }
  lss(GOO_LS, '');
  if (!m || m.st !== GOO_BACK.st) return gooFallo('G3', 'la respuesta no es de este dispositivo');
  if (GOO_BACK.err || !GOO_BACK.tok) return gooFallo('G4', GOO_BACK.err);
  LG.busy = true;
  try { await FBA.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(null, GOO_BACK.tok)); LG.busy = false; }
  catch (e) { gooFallo('G5', (e && (e.code || e.message)) || ''); }
}
const tienePass = u => ((u && u.providerData) || []).some(p => p && p.providerId === 'password');
/* pantalla de entrada */
const LG = {mode: 'in', busy: false, err: '', msg: ''};
function showLogin(){
  let el = $('#login');
  if (!el) { el = document.createElement('section'); el.id = 'login'; el.setAttribute('aria-label', 'Entrar'); document.body.append(el); }
  el.hidden = false; document.documentElement.classList.add('lock'); renderLogin();
}
function hideLogin(){ const el = $('#login'); if (el) el.hidden = true; if (!$('.sw')) document.documentElement.classList.remove('lock'); }
function renderLogin(){
  const el = $('#login'); if (!el) return;
  const up = LG.mode === 'up';
  el.innerHTML = `<div class="lgin">
   <img class="lglogo" src="icons/icon-192.png" alt="" width="72" height="72">
   <h1>Nova<span class="lgy">lift</span></h1>
   <p class="lgsub">Entra para guardar tus entrenos, pesos y comidas en tu cuenta. Los tendrás en cualquier móvil.</p>
   ${privCheck()}
   <button class="btn lggoo" data-a="lgGoogle"${LG.busy ? ' disabled' : ''}><svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg> Continuar con Google</button>
   <div class="lgor"><span>o con tu correo</span></div>
   <label class="f">Correo<input class="in" type="email" id="lgMail" autocomplete="email" inputmode="email" placeholder="tu@correo.com"></label>
   <label class="f">Contraseña<input class="in" type="password" id="lgPass" autocomplete="${up ? 'new-password' : 'current-password'}" placeholder="${up ? 'Mínimo 6 caracteres' : 'Tu contraseña'}" data-enter="lgMailGo"></label>
   ${LG.err ? `<p class="err">${esc(LG.err)}</p>` : ''}${LG.msg ? `<p class="lgok">${esc(LG.msg)}</p>` : ''}
   <button class="btn pri big" data-a="lgMailGo"${LG.busy ? ' disabled' : ''}>${LG.busy ? '<span class="spin"></span>' : up ? 'Crear cuenta' : 'Entrar'}</button>
   <button class="link" data-a="lgSwitch">${up ? '¿Ya tienes cuenta? Entra' : '¿No tienes cuenta? Créala'}</button>
   ${up ? '' : '<button class="link" data-a="lgReset">¿Has olvidado la contraseña?</button>'}
   ${IOSAPP ? '<details class="lgya"><summary>¿Google no te deja entrar?</summary><p>Si ya tenías cuenta con Google, ponle una contraseña y no perderás nada:</p><ol><li>Abre la página de Novalift en <b>Safari</b> (no desde el icono) y entra con Google.</li><li>Ve a <b>Ajustes › Tu cuenta › Poner contraseña</b>.</li><li>Vuelve aquí y entra con ese correo y esa contraseña.</li></ol></details>' : ''}
   <button class="link lgskip" data-a="lgSkip">Seguir sin cuenta (solo en este móvil)</button></div>`;
}
function loginErr(e){
  const c = (e && e.code) || '';
  const m = {'auth/invalid-credential': 'Correo o contraseña incorrectos.', 'auth/wrong-password': 'Correo o contraseña incorrectos.', 'auth/user-not-found': 'No hay ninguna cuenta con ese correo. Pulsa «Créala».', 'auth/invalid-login-credentials': 'Correo o contraseña incorrectos.',
    'auth/email-already-in-use': 'Ya hay una cuenta con ese correo: pulsa «Entra».', 'auth/weak-password': 'La contraseña necesita al menos 6 caracteres.', 'auth/invalid-email': 'Ese correo no es válido.', 'auth/missing-password': 'Escribe la contraseña.',
    'auth/popup-closed-by-user': '', 'auth/cancelled-popup-request': '', 'auth/popup-blocked': 'El navegador ha bloqueado la ventana de Google. Vuelve a pulsar o entra con tu correo.',
    'auth/operation-not-allowed': 'Ese método de acceso no está activado en Firebase (Authentication → Método de acceso).', 'auth/unauthorized-domain': 'Este dominio no está autorizado en Firebase (Authentication → Configuración → Dominios autorizados).',
    'auth/network-request-failed': 'Sin conexión. Conéctate a internet para entrar.', 'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos.'}[c];
  LG.busy = false; LG.err = IOSAPP && /email-already|credential|wrong-pass/.test(c) && m ? m + ' Si la creaste con Google, toca «Continuar con Google».' : m ?? ('No se ha podido entrar' + (c ? ` (${c})` : '') + '.'); LG.msg = '';
  if ($('#login') && !$('#login').hidden) renderLogin(); else if (LG.err) toast(LG.err);
}
A.lgGoogle = async () => {
  if (!FBA || !privGate()) return; LG.busy = true; LG.err = ''; renderLogin();
  if (IOSAPP) return gooIr();
  const prov = new firebase.auth.GoogleAuthProvider(); prov.setCustomParameters({prompt: 'select_account'});
  try { await FBA.signInWithPopup(prov); LG.busy = false; }
  catch (e) {
    if (e && (e.code === 'auth/operation-not-supported-in-this-environment' || e.code === 'auth/popup-blocked')) { try { await FBA.signInWithRedirect(prov); return; } catch (e2) { loginErr(e2); return; } }
    loginErr(e);
  }
};
A.lgMailGo = async () => {
  if (!FBA || LG.busy) return;
  const mail = ($('#lgMail') || {}).value || '', pass = ($('#lgPass') || {}).value || '';
  if (!mail.trim() || !pass) { LG.err = 'Escribe tu correo y tu contraseña.'; renderLogin(); $('#lgMail').value = mail; return; }
  if (!privGate()) { $('#lgMail').value = mail; $('#lgPass').value = pass; return; }
  LG.busy = true; LG.err = ''; LG.msg = ''; renderLogin(); $('#lgMail').value = mail; $('#lgPass').value = pass;
  try { if (LG.mode === 'up') await FBA.createUserWithEmailAndPassword(mail.trim(), pass); else await FBA.signInWithEmailAndPassword(mail.trim(), pass); LG.busy = false; }
  catch (e) { loginErr(e); const m = $('#lgMail'); if (m) m.value = mail; }
};
A.lgSwitch = () => { const mail = ($('#lgMail') || {}).value || ''; LG.mode = LG.mode === 'up' ? 'in' : 'up'; LG.err = ''; LG.msg = ''; renderLogin(); $('#lgMail').value = mail; };
A.lgReset = async () => {
  const mail = (($('#lgMail') || {}).value || '').trim();
  if (!mail) { LG.err = 'Escribe tu correo arriba y vuelve a pulsar.'; LG.msg = ''; renderLogin(); return; }
  try { await FBA.sendPasswordResetEmail(mail); LG.err = ''; LG.msg = 'Si hay una cuenta con ese correo, te llegará un mensaje para cambiar la contraseña. Mira también en «Spam».'; } catch (e) { loginErr(e); return; }
  renderLogin(); $('#lgMail').value = mail;
};
A.lgSkip = () => { lss(SKIP_LS, '1'); hideLogin(); toast('Puedes entrar cuando quieras desde Ajustes'); maybeOnboard(); };
A.lgOpen = () => { lss(SKIP_LS, ''); LG.mode = 'in'; LG.err = ''; LG.msg = ''; if (FBA) showLogin(); else toast('Sin conexión: conéctate a internet para entrar'); };
A.lgOut = async () => {
  if (!await ask({t: '¿Cerrar sesión?', m: 'Tus datos se quedan guardados en tu cuenta. En este móvil se borrarán hasta que vuelvas a entrar. Las fotos de progreso se quedan en el móvil y solo se ven con tu cuenta.', ok: 'Cerrar sesión', danger: true})) return;
  try { await FBA.signOut(); } catch (e) { /* nada */ }
  S = DEF(); W = {}; D = {}; LIVE = {u: 0, w: null, rest: null}; Q.clear();
  try { localStorage.removeItem(LK); } catch (e) { /* nada */ }
  location.reload();
};
function accountCard(){
  const u = SYNC.user;
  return `<section class="card" id="cuenta"><h2 class="sl">Tu cuenta</h2>${u
    ? `<div class="row">Conectado como<span class="muted" style="text-align:right;overflow-wrap:anywhere">${esc(u.email || '')}</span></div><div class="btns"><button class="btn sec" data-a="exportData">Descargar mis datos</button>${tienePass(u) ? '' : '<button class="btn sec" data-a="pwOpen">Poner contraseña</button>'}<button class="btn sec" data-a="privOpen">Aviso de privacidad</button></div>
       <div class="btns"><button class="btn ghost" data-a="lgOut">Cerrar sesión</button><button class="btn ghost danger" data-a="delOpen">Eliminar mi cuenta</button></div>`
    : `<p class="muted">Sin cuenta, tus datos solo están en este móvil. Entra con Google o con tu correo para tenerlos a salvo y en cualquier dispositivo.</p><div class="btns"><button class="btn pri" data-a="lgOpen">Entrar o crear cuenta</button></div>`}</section>`;
}
/* contraseña para una cuenta creada con Google: sigue siendo la misma cuenta, con los mismos datos */
function pwSheet(){
  const u = SYNC.user; if (!u) return;
  openSheet({kind: 'pw', cls: 'narrow', st: {p: '', busy: false, err: ''}, render: o => ({h: `<h2>Poner contraseña</h2>${xBtn}`,
    b: `<p>Así también podrás entrar con <b>${esc(u.email || '')}</b> y esta contraseña. Es útil si en algún móvil no te deja entrar con Google. Tu cuenta y tus datos son los mismos.</p><label class="f">Contraseña nueva<input class="in" type="password" autocomplete="new-password" placeholder="Mínimo 6 caracteres" data-f="pwV" data-enter="pwGo" value="${esc(o.st.p)}"></label><p class="note">No pongas la de tu Gmail: elige otra.</p>${o.st.err ? `<p class="err">${esc(o.st.err)}</p>` : ''}`,
    f: `<button class="btn pri" data-a="pwGo"${o.st.busy ? ' disabled' : ''}>${o.st.busy ? '<span class="spin"></span>' : 'Guardar'}</button>`})});
}
FI.pwV = (t, ev, o) => { o.st.p = t.value; };
A.pwOpen = () => pwSheet();
A.pwGo = async (t, ev, o) => {
  const u = SYNC.user, s = o.st; if (!u || s.busy) return; if (s.p.length < 6) { s.err = 'Tiene que tener al menos 6 caracteres.'; renderSheet(o); return; }
  s.busy = true; s.err = ''; renderSheet(o);
  try { await u.linkWithCredential(firebase.auth.EmailAuthProvider.credential(u.email, s.p)); closeSheet(o); render(); toast('Contraseña guardada'); }
  catch (e) {
    const c = (e && e.code) || ''; s.busy = false;
    s.err = /recent-login/.test(c) ? 'Por seguridad, cierra sesión, entra otra vez con Google y ponla en ese momento.' : /weak/.test(c) ? 'Es demasiado fácil. Prueba con otra más larga.' : /network/.test(c) ? 'Sin conexión. Conéctate a internet.' : /provider-already/.test(c) ? 'Tu cuenta ya tiene contraseña.' : 'No se ha podido guardar' + (c ? ` (${c})` : '') + '.'; renderSheet(o);
  }
};
SECTIONS.push({t: 'Poner contraseña a tu cuenta', k: 'contraseña clave cuenta google iphone entrar', ic: 'user', fn: () => { go('ajustes'); jumpTo('cuenta'); if (SYNC.user && !tienePass(SYNC.user)) pwSheet(); }});
const ajSolo = VIEWS.ajustes;
const SETD = '<div class="set" style="display:flex;flex-direction:column;gap:14px">';
VIEWS.ajustes = () => ajSolo().replace(SETD, SETD + accountCard());
SECTIONS.push({t: 'Tu cuenta', k: 'cuenta sesion correo google entrar sincronizar', ic: 'gear', fn: () => { go('ajustes'); jumpTo('cuenta'); }});
/* un estado recién creado no debe pisar los datos de la cuenta al entrar */
function afterSync(){
  if (SYNC.ok || SYNC.st === 'local') migrate();
  if (S.rout === null && (SYNC.ok || SYNC.st === 'local')) { const u0 = S.u; S.rout = starterRoutines(); if (u0) touchS(); else lsSave(); }
  if (LIVE.w && (!ED || (ED.mode === 'live' && ED.w !== LIVE.w))) ED = {mode: 'live', w: LIVE.w, prev: {}};
  if (!LIVE.w && ED && ED.mode === 'live') { ED = null; closeWk(); }
  if (ED && !$('#wk').hidden) renderWk();
  restUI(); render();
  if (SYNC.ok || SYNC.st === 'local') maybeOnboard();
  if (SYNC.user && SYNC.ok && !PUSH.once) { PUSH.once = 1; pushSync(); }
  privAfter();
  if (SYNC.user && SYNC.ok) hcPull();
  if (SYNC.st !== 'loading') setTimeout(acMira, 500);
}


/* ===== bienvenida: tu perfil al entrar ===== */
const OB = {step: 1};
const profOk = () => { const p = S.prof; return num(p.age) > 0 && num(p.h) > 0 && (num(p.kg) > 0 || num(lastBw()) > 0); };
function maybeOnboard(){
  if (profOk() || S.set.onb || privNeed()) return;
  const lg = $('#login'); if (lg && !lg.hidden) return;
  OB.step = 0; showOnb();
}
function showOnb(){
  let el = $('#onb');
  if (!el) { el = document.createElement('section'); el.id = 'onb'; el.setAttribute('aria-label', 'Tu perfil'); document.body.append(el); }
  el.hidden = false; document.documentElement.classList.add('lock'); renderOnb();
}
function hideOnb(){ const el = $('#onb'); if (el) el.hidden = true; if (!$('.sw')) document.documentElement.classList.remove('lock'); }
const OBJ_IC = {vol: 'dumb', def: 'fire', mant: 'scale'};
const OBJ_TX = {vol: 'Más fuerza y músculo con un pequeño superávit', def: 'Bajar grasa conservando el músculo', mant: 'Comer lo que gastas'};
function renderOnb(){
  const el = $('#onb'); if (!el) return;
  const p = S.prof, s0 = OB.step === 0, s1 = OB.step === 1, list = INTS[p.obj] || [], cur = intOf(p);
  el.innerHTML = `<div class="obin">
   <div class="obtop"><span class="obdots" aria-label="Paso ${OB.step + 1} de 3"><i class="on"></i><i class="${OB.step >= 1 ? 'on' : ''}"></i><i class="${OB.step >= 2 ? 'on' : ''}"></i></span><button class="link" data-a="obSkip">Más tarde</button></div>
   ${s0 ? `<h1>¿Cómo entrenas?</h1><p class="lgsub">Según lo que elijas verás unos ejercicios, rutinas y herramientas u otros. Puedes cambiarlo cuando quieras en Ajustes.</p>
   <div class="obcards">${MODES.map(([v, l, d]) => `<button class="obcard" data-a="obMode" data-v="${v}" aria-pressed="${modeOf() === v}">${ic(MODE_IC[v])}<span><b>${l}</b><small>${d}</small></span></button>`).join('')}</div>
   <button class="btn pri big" data-a="obMode0">Siguiente</button>`
   : s1 ? `<h1>Cuéntame sobre ti</h1><p class="lgsub">Con tu peso y tu estatura calculo tus calorías y tus macros. Puedes cambiarlo cuando quieras en Ajustes.</p>
   <div class="seg" role="group" aria-label="Unidades"><button data-a="obUnits" data-u="met" aria-pressed="${!IMP()}">kg · cm</button><button data-a="obUnits" data-u="imp" aria-pressed="${IMP()}">lb · ft · in</button></div>
   ${profFields('obf')}
   ${OB.err ? `<p class="err">${esc(OB.err)}</p>` : ''}
   <button class="btn pri big" data-a="obNext">Siguiente</button><button class="link" data-a="obBack0">Atrás</button>`
   : `<h1>¿Cuál es tu objetivo?</h1><p class="lgsub">Según el objetivo sumo o resto calorías a tu gasto diario y reparto los macros.</p>
   <div class="obcards">${OBJS.map(([v, l]) => `<button class="obcard" data-a="obObj" data-v="${v}" aria-pressed="${p.obj === v}">${ic(OBJ_IC[v])}<span><b>${l}</b><small>${OBJ_TX[v]}</small></span></button>`).join('')}</div>
   ${list.length ? `<h3 class="obh">${p.obj === 'vol' ? 'Superávit' : 'Déficit'}</h3><div class="units">${list.map(([v, l, x]) => `<button class="chip" data-a="obInt" data-v="${v}" aria-pressed="${cur && cur[0] === v}">${l} ${x > 0 ? '+' : '−'}${Math.round(Math.abs(x) * 100)} %</button>`).join('')}</div>${cur && cur[3] ? '<p class="note obwarn">Un déficit tan grande no es recomendable: cuesta mantenerlo y se pierde músculo.</p>' : ''}` : ''}
   <h3 class="obh">Actividad diaria</h3><div class="obacts">${ACTS.map(([v, l, d]) => `<button class="obact" data-a="obAct" data-v="${v}" aria-pressed="${+p.act === v}"><b>${l}</b><small>${d}</small></button>`).join('')}</div>
   <div id="gRes">${gRes()}</div>
   <button class="btn pri big" data-a="obDone">Empezar</button><button class="link" data-a="obBack">Atrás</button>`}
  </div>`;
}
A.obUnits = t => { S.set.units = t.dataset.u; OB.err = ''; touchS(); renderOnb(); };
document.addEventListener('input', e => { if (OB.err && e.target.closest && e.target.closest('#onb')) { OB.err = ''; const er = $('#onb .err'); if (er) er.remove(); } });
A.obNext = () => {
  const p = S.prof;
  OB.err = !(num(p.age) >= 12 && num(p.age) <= 100) ? 'Escribe tu edad.' : !(num(p.h) >= 100 && num(p.h) <= 250) ? 'Escribe tu estatura.' : !(num(p.kg) >= 25 && num(p.kg) <= 350) ? 'Escribe tu peso.' : '';
  if (OB.err) { renderOnb(); return; }
  OB.step = 2; renderOnb(); const el = $('#onb'); if (el) el.scrollTop = 0;
};
A.obBack = () => { OB.step = 1; renderOnb(); };
A.obBack0 = () => { OB.step = 0; OB.err = ''; renderOnb(); };
A.obMode = t => { setMode(t.dataset.v, 1); renderOnb(); };
A.obMode0 = () => { if (!S.set.mode) setMode('g', 1); OB.step = 1; renderOnb(); const el = $('#onb'); if (el) el.scrollTop = 0; };
A.obObj = t => { S.prof.obj = t.dataset.v; S.prof.int = INT0[t.dataset.v] || ''; touchS(); renderOnb(); };
A.obInt = t => { S.prof.int = t.dataset.v; touchS(); renderOnb(); };
A.obAct = t => { S.prof.act = +t.dataset.v; touchS(); renderOnb(); };
A.obDone = () => {
  if (!useCalc()) { OB.step = 1; OB.err = 'Faltan datos de tu perfil.'; renderOnb(); return; }
  hideOnb(); render(); toast(`Listo: ${n0(S.goal.k)} kcal y ${n0(S.goal.p)} g de proteína al día`);
};
A.obSkip = () => { S.set.onb = 1; touchS(); hideOnb(); toast('Puedes completar tu perfil en Ajustes'); };

/* ===== avisos: creatina, agua y proteína ===== */
const AVK = [['crea', 'Creatina', 'si no la has marcado'], ['agua', 'Agua', 'si no llegas a tu objetivo'], ['prot', 'Proteína', 'si te falta para tu objetivo']];
const AV_T = Array.from({length: 33}, (_, i) => { const m = 7 * 60 + i * 30; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; });
const PUSH = {ok: false, err: '', busy: false};
const avSet = () => { const d = DEF().set.av, a = S.set.av || {}; return {on: !!a.on, crea: {...d.crea, ...(a.crea || {})}, agua: {...d.agua, ...(a.agua || {})}, prot: {...d.prot, ...(a.prot || {})}}; };
const nowHM = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
function avMsgs(date){
  const av = avSet(), day = dayObj(date), out = [];
  if (av.crea.on && !day.cr) out.push({k: 'crea', title: 'Creatina', body: `Aún no has marcado la creatina de hoy (${n1(S.set.crea)} g).`});
  const wg = S.set.water || 2500, wa = day.wa || 0;
  if (av.agua.on && wa < wg) out.push({k: 'agua', title: 'Agua', body: `Te faltan ${n1((wg - wa) / 1000)} L de agua para tu objetivo de hoy.`});
  const pg = S.goal.p || 0, pt = dayTot(day).p;
  if (av.prot.on && pg && pt < pg * 0.9) out.push({k: 'prot', title: 'Proteína', body: `Te faltan ${n0(pg - pt)} g de proteína para tu objetivo de hoy.`});
  return out;
}
async function notifyNow(m){
  try { const r = await navigator.serviceWorker.ready; await r.showNotification(m.title, {body: m.body, icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', tag: 'nova-' + m.k, data: {url: './#nutricion'}}); return true; }
  catch (e) { try { new Notification(m.title, {body: m.body, icon: 'icons/icon-192.png'}); return true; } catch (e2) { return false; } }
}
function avCheck(){
  const av = avSet(); if (!av.on || PUSH.ok || !('Notification' in window) || Notification.permission !== 'granted') return;
  const d = ds(), t = nowHM(); let s = {}; try { s = JSON.parse(lsg('novagym-avisos') || '{}'); } catch (e) { /* nada */ }
  if (s.d !== d) s = {d, k: []};
  for (const m of avMsgs(d)) if (t >= av[m.k].t && t <= '23:45' && !s.k.includes(m.k)) { s.k.push(m.k); notifyNow(m); }
  lss('novagym-avisos', JSON.stringify(s));
}
setInterval(avCheck, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) avCheck(); });
async function pushSync(){
  const av = avSet(), fb = window.firebase, vapid = (window.NOVA_CFG || {}).vapid || '';
  PUSH.ok = false;
  if (!SYNC.user || !fb || !fb.messaging) { PUSH.err = SYNC.user ? 'nosdk' : 'nouser'; return; }
  try {
    const ref = fb.firestore().doc('push/' + SYNC.user.uid), tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Madrid';
    const base = {tz, av, url: location.origin + location.pathname, at: Date.now()};
    if (!av.on || !('Notification' in window) || Notification.permission !== 'granted') { await ref.set({j: JSON.stringify({...base, token: ''})}, {merge: true}); PUSH.err = 'off'; return; }
    if (!vapid) { PUSH.err = 'novapid'; return; }
    if (!(await Promise.resolve(fb.messaging.isSupported()))) { PUSH.err = 'unsup'; return; }
    const reg = await navigator.serviceWorker.ready;
    const token = await fb.messaging().getToken({vapidKey: vapid, serviceWorkerRegistration: reg});
    if (!token) { PUSH.err = 'notoken'; return; }
    await ref.set({j: JSON.stringify({...base, token})}, {merge: true});
    PUSH.ok = true; PUSH.err = '';
  } catch (e) { PUSH.err = String((e && (e.code || e.message)) || e).slice(0, 120); }
  finally { const el = $('#avSt'); if (el) el.textContent = avStatus(); }
}
function avStatus(){
  const av = avSet();
  if (!av.on) return 'Desactivados.';
  if (!('Notification' in window)) return 'Este navegador no admite avisos.';
  if (Notification.permission === 'denied') return 'Has bloqueado los avisos: actívalos en los ajustes de Android para esta app.';
  if (PUSH.ok) return 'Activados: te llegan aunque la app esté cerrada (pueden tardar unos minutos).';
  if (PUSH.err === 'nouser') return 'Activados con la app abierta. Entra en tu cuenta para recibirlos también con la app cerrada.';
  if (PUSH.err === 'novapid') return 'Activados con la app abierta. Para recibirlos con la app cerrada falta configurar config.js (mira LEEME.txt).';
  return 'Activados con la app abierta.' + (PUSH.err && PUSH.err !== 'off' ? ` (${PUSH.err})` : '');
}
function avCard(){
  const av = avSet();
  return `<section class="card" id="avisos"><h2 class="sl">Avisos</h2>
   <label class="row">Recordatorios<input type="checkbox" data-f="avOn"${av.on ? ' checked' : ''}></label>
   ${av.on ? AVK.map(([k, l, d]) => `<div class="row avrow"><label class="avl"><input type="checkbox" data-f="avK" data-k="${k}"${av[k].on ? ' checked' : ''}><span>${l}<small>${d}</small></span></label><select class="in" data-f="avT" data-k="${k}" aria-label="Hora del aviso de ${l.toLowerCase()}"${av[k].on ? '' : ' disabled'}>${AV_T.map(t => `<option${av[k].t === t ? ' selected' : ''}>${t}</option>`).join('')}</select></div>`).join('') : ''}
   <p class="note" id="avSt">${esc(avStatus())}</p>
   ${av.on ? '<div class="btns"><button class="btn sec" data-a="avTest">Probar un aviso</button></div>' : ''}</section>`;
}
FC.avOn = async t => {
  const on = t.checked;
  if (on) {
    if (!('Notification' in window)) { t.checked = false; toast('Este navegador no admite avisos'); return; }
    let perm = Notification.permission;
    if (perm === 'default') { try { perm = await Notification.requestPermission(); } catch (e) { perm = 'denied'; } }
    if (perm !== 'granted') { t.checked = false; toast('Sin permiso no puedo mandarte avisos'); return; }
  }
  S.set.av = {...avSet(), on}; touchS(); render(); pushSync();
};
FC.avK = t => { const av = avSet(); av[t.dataset.k].on = t.checked; S.set.av = av; touchS(); render(); pushSync(); };
FC.avT = t => { const av = avSet(); av[t.dataset.k].t = t.value; S.set.av = av; touchS(); pushSync(); toast(`Aviso a las ${t.value}`); };
A.avTest = async () => { const ok = await notifyNow({k: 'test', title: 'Novalift', body: 'Así te llegarán los avisos.'}); if (!ok) toast('No he podido mostrar el aviso'); };

/* ===== Ajustes ordenados ===== */
function profCard(){
  const p = S.prof, g = S.goal, kg = num(p.kg) || num(lastBw()), obj = (OBJS.find(x => x[0] === p.obj) || [])[1] || '—', it = intOf(p);
  return `<section class="card" id="perfil"><h2 class="sl">Tu perfil</h2>
   <label class="row">Unidades<select class="in" data-f="units"><option value="met"${IMP() ? '' : ' selected'}>kg · cm</option><option value="imp"${IMP() ? ' selected' : ''}>lb · ft · in</option></select></label>
   <div class="row">Peso<span class="muted">${wTxt(kg)}</span></div>
   <div class="row">Estatura<span class="muted">${hTxt(num(p.h))}</span></div>
   <div class="row">Objetivo<span class="muted">${esc(obj)}${it ? ` · ${esc(it[1].toLowerCase())}` : ''}</span></div>
   <div class="row">Calorías y macros<span class="muted">${n0(g.k)} kcal · P ${n0(g.p)} · H ${n0(g.c)} · G ${n0(g.f)}</span></div>
   <div class="btns"><button class="btn pri" data-a="goals">Editar perfil y macros</button></div>
   ${g.src === 'auto' ? '<p class="note">Tus macros se recalculan solos cada vez que apuntas tu peso.</p>' : ''}</section>`;
}
FC.units = t => { S.set.units = t.value; touchS(); render(); toast(t.value === 'imp' ? 'Peso en lb y estatura en ft · in' : 'Peso en kg y estatura en cm'); };
function vAjustesNova(){
  const s = S.set, pz = stGoals(), bk = typeof bkText === 'function' ? bkText() : '';
  return `${jump([['cuenta', 'Cuenta'], ['perfil', 'Perfil'], ['avisos', 'Avisos'], ['aj-ent', 'Entreno'], ['aj-nut', 'Nutrición'], ['datos', 'Datos']])}<div class="set" style="display:flex;flex-direction:column;gap:14px">
  ${accountCard()}${profCard()}${avCard()}
  <section class="card" id="aj-ent"><h2 class="sl">Entreno</h2>
   <label class="row">Cómo entrenas<select class="in" data-f="sMode">${MODES.map(([v, l]) => `<option value="${v}"${modeOf() === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
   <label class="row">Descanso por defecto<select class="in" data-f="sRest">${restOpts(s.rest)}</select></label>
   <label class="row">Sonido al acabar el descanso<input type="checkbox" data-f="sB" data-k="sound"${s.sound ? ' checked' : ''}></label>
   <label class="row">Vibración<input type="checkbox" data-f="sB" data-k="vib"${s.vib ? ' checked' : ''}></label>
   ${typeof dsnFila === 'function' ? dsnFila() : ''}
   <label class="row">Pantalla encendida durante el entreno<input type="checkbox" data-f="sB" data-k="wake"${s.wake ? ' checked' : ''}></label>
   <label class="row">Consejo de peso en cada ejercicio<input type="checkbox" data-f="sB" data-k="coa"${s.coa !== false ? ' checked' : ''}></label>
   <label class="row">Calentamiento antes de cada rutina<input type="checkbox" data-f="sB" data-k="wup"${s.wup !== false ? ' checked' : ''}></label>
   ${acFilas()}
   <label class="row">Muñeco de los ejercicios<select class="in" data-f="sFig">${['Claro', 'Metálico'].map((l, i) => `<option value="${i}"${(+s.m3s || 0) === i ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
   ${modeOf() === 'c' ? '' : `<label class="row">Barra olímpica<select class="in" data-f="sBar">${[20, 15, 10].map(v => `<option value="${v}"${+s.bar === v ? ' selected' : ''}>${v} kg</option>`).join('')}</select></label>`}
   <div class="btns"><button class="btn sec" data-a="testBeep">${ic('timer')} Probar el aviso del descanso</button></div>
   <p class="note">«Cómo entrenas» cambia los ejercicios, las rutinas y las herramientas que ves; no borra nada. El aviso del descanso suena y vibra con la app abierta. Si bloqueas el móvil, al volver verás el tiempo real.</p></section>
  <section class="card" id="aj-nut"><h2 class="sl">Nutrición</h2>
   <label class="row">Objetivo de agua (ml)<input class="in" inputmode="numeric" data-f="sNum" data-k="water" value="${esc(s.water)}"></label>
   <label class="row">Dosis de creatina (g)<input class="in" inputmode="decimal" data-f="sNum" data-k="crea" value="${esc(ins(s.crea))}"></label>
   <div class="row">Metas de pasos<span class="muted">${n0(pz.d)} / día</span></div>
   <div class="btns"><button class="btn sec" data-a="stGoalsOpen">${ic('walk')} Cambiar metas de pasos</button></div></section>
  ${typeof iaCard === 'function' ? iaCard() : ''}
  <section class="card" id="datos"><h2 class="sl">Tus datos</h2><p id="syncSt" class="muted">${esc(syncText())}</p>${SYNC.user ? '' : `<p class="note">${esc(bk)}</p>`}
   <div class="btns"><button class="btn sec" data-a="exportData">Exportar copia</button><label class="btn sec filebtn">Importar copia<input type="file" accept="application/json,.json,text/csv,.csv" data-f="imp"></label><button class="btn sec" data-a="excel">Descargar en Excel</button>${navigator.clipboard && navigator.clipboard.readText ? '<button class="btn sec" data-a="impPaste">Pegar copia</button>' : ''}<button class="btn ghost danger" data-a="wipe">Borrar todo</button></div><p class="note">La copia sirve para recuperarlo todo; el Excel, para verlo o hacer tus gráficas. ¿Vienes de Hevy o Strong? Exporta allí tus entrenos en CSV y ábrelos con «Importar copia».</p></section>
  <section class="card" id="crit"><h2 class="sl">Cómo valoro si un alimento es saludable</h2><p>No uso el Nutri-Score. Cada alimento suma o resta puntos según sus valores por 100 g:</p><ul>
   <li><b>Grado de procesado</b> (clasificación NOVA). Es lo que más pesa: lo natural suma y lo ultraprocesado resta.</li>
   <li><b>Resta</b> el azúcar añadido, la grasa saturada en exceso, la sal alta y que sea frito o rebozado.</li>
   <li><b>Suma</b> la proteína, la fibra, las grasas insaturadas (aceite de oliva, frutos secos, pescado azul) y ser fruta, verdura o legumbre.</li>
   <li><b>Las calorías no restan.</b> Si un alimento es muy calórico solo te aviso para que cuides la ración.</li>
   <li>Lo que lleva alcohol sale siempre como poco recomendable.</li></ul>
   <p class="note" style="margin-top:8px">Los valores de los alimentos de la lista son aproximados y orientativos: están puestos a mano tomando como guía tablas públicas (BEDCA y USDA) y etiquetas típicas en España, y no son datos oficiales. Los productos escaneados vienen de Open Food Facts. Para un producto concreto, lo más exacto es buscarlo por su código de barras o hacer una foto a su etiqueta.</p></section></div>`;
}
VIEWS.ajustes = vAjustesNova;
SECTIONS.push({t: 'Avisos y recordatorios', k: 'avisos notificaciones recordatorio creatina agua proteina', ic: 'bell', fn: () => { go('ajustes'); jumpTo('avisos'); }},
  {t: 'Tu perfil: peso, estatura y unidades', k: 'perfil peso estatura altura unidades libras pulgadas kg cm', ic: 'user', fn: () => { go('ajustes'); jumpTo('perfil'); }});


/* ===== privacidad: aviso, consentimiento, descargar y eliminar la cuenta ===== */
const PRIV = {v: 1, fecha: '22 de diciembre de 2026', resp: 'Jorge García León', mail: 'jorgesierrilla@gmail.com'};
const PRIV_LS = 'novalift-privacidad';
const privLocal = () => { try { const x = JSON.parse(lsg(PRIV_LS) || 'null'); return x && x.v >= PRIV.v ? x : null; } catch (e) { return null; } };
const privOk = () => !!((S.set.priv && S.set.priv.v >= PRIV.v) || privLocal());
/* hace falta pedirlo si hay cuenta y no consta la aceptación */
const privNeed = () => !!(SYNC.user && SYNC.ok && !privOk());

function privText(){
  return `<div class="pvtx">
  <p class="note">Versión ${PRIV.v} · ${esc(PRIV.fecha)}</p>
  <h3>Quién es el responsable</h3>
  <p>${esc(PRIV.resp)}, creador de Novalift, una app personal y sin ánimo de lucro. Contacto: <a href="mailto:${esc(PRIV.mail)}">${esc(PRIV.mail)}</a>.</p>
  <h3>Qué datos se guardan</h3>
  <ul><li>Tu <b>correo</b> y, si entras con Google, tu nombre y foto de perfil.</li>
  <li>Tu <b>perfil</b>: sexo, edad, peso, estatura, nivel de actividad, objetivo y, si lo pones, tu % de grasa. Pueden ser <b>datos de salud</b>.</li>
  <li>Lo que apuntas en la app: entrenos, pesos, comidas, recetas, despensa, lista de la compra, agua, creatina, pasos y ajustes.</li>
  <li>Para los avisos: un identificador de notificaciones de tu móvil, tu zona horaria y las horas que elijas.</li>
  <li>Si conectas la app <b>Novalift Pasos</b> (Android): los pasos de cada día que cuenta tu móvil en Salud conectada, guardados con un código aleatorio que solo conocen tu cuenta y esa app.</li></ul>
  <p>Nunca se guarda tu contraseña en claro: la gestiona Firebase de forma cifrada y nadie puede leerla. La app no accede a tu Gmail, tus contactos ni tu ubicación, y de tus fotos solo usa las que elijas tú. Las <b>fotos de progreso</b> y las que pongas en tus recetas se guardan solo en tu móvil: no se suben a tu cuenta ni las ve nadie más.</p>
  <h3>Para qué</h3>
  <p>Solo para que la app funcione: guardar y sincronizar tus datos, calcular tus calorías y macros y mandarte los avisos que actives. No se venden, no se usan para publicidad y no se comparten con nadie.</p>
  <h3>Por qué se pueden tratar</h3>
  <p>Por tu <b>consentimiento expreso</b>, que das al marcar la casilla (art. 6.1.a y 9.2.a del RGPD). Puedes retirarlo cuando quieras eliminando tu cuenta.</p>
  <h3>Dónde se guardan y quién los ve</h3>
  <p>En Google Firebase, que actúa como encargado del tratamiento con sus propias garantías de seguridad y de transferencia internacional de datos. Los avisos los envía un programa automático alojado en GitHub. Dentro de la app cada persona solo ve sus propios datos. Como administrador, el responsable podría acceder técnicamente a ellos, pero se compromete a no hacerlo salvo que tú se lo pidas (por ejemplo, para ayudarte con un problema).</p>
  <p>Si usas la IA con tu propia clave, el texto que le pidas se envía directamente desde tu móvil a Anthropic. Al buscar un código de barras o un producto de súper por su nombre, esa búsqueda se hace en Open Food Facts. La cámara solo se usa mientras escaneas: las fotos de las etiquetas, las capturas de recetas y los tickets de la compra se leen dentro del móvil y no se envían ni se guardan. De un ticket solo se queda la lista de alimentos, en tu despensa. Si compartes una rutina con un enlace, el enlace lleva sus ejercicios, series y descansos, nada más.</p>
  <h3>Cuánto tiempo</h3>
  <p>Mientras tengas la cuenta. Al eliminarla se borran tu cuenta y todos tus datos de forma definitiva.</p>
  <h3>Tus derechos</h3>
  <p>Puedes acceder a tus datos, corregirlos, descargarlos, retirar tu consentimiento y eliminarlos: todo desde Ajustes &gt; Tu cuenta, o escribiendo al correo de contacto. Si crees que no se respetan tus derechos, puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).</p>
  <p>Para crear una cuenta debes tener al menos 14 años.</p></div>`;
}
function privSheet(){
  openSheet({kind: 'priv', st: {}, render: () => ({h: `<h2>Aviso de privacidad</h2>${xBtn}`, b: privText()})});
}
A.privOpen = (t, ev) => { if (ev) ev.preventDefault(); privSheet(); };

/* casilla en la pantalla de entrada */
function privCheck(){
  return `<label class="pvck"><input type="checkbox" id="lgPriv"${privLocal() ? ' checked' : ''}><span>He leído el <button class="link" data-a="privOpen">aviso de privacidad</button> y acepto que mis datos, incluidos peso y perfil físico, se guarden para que funcione la app.</span></label>`;
}
function privGate(){
  const c = $('#lgPriv');
  if (c && c.checked) { lss(PRIV_LS, JSON.stringify({v: PRIV.v, at: new Date().toISOString()})); return true; }
  LG.err = 'Para entrar, marca la casilla del aviso de privacidad.'; LG.msg = '';
  const mail = ($('#lgMail') || {}).value || ''; renderLogin(); const m = $('#lgMail'); if (m) m.value = mail;
  return false;
}

/* cuentas que ya existían: se pide una vez */
function privAfter(){
  if (!(SYNC.user && SYNC.ok)) return;
  if (S.set.priv && S.set.priv.v >= PRIV.v) return hidePv();
  const loc = privLocal();
  if (loc) { S.set.priv = loc; touchS(); return hidePv(); }
  showPv();
}
function showPv(){
  let el = $('#pv');
  if (!el) { el = document.createElement('section'); el.id = 'pv'; el.setAttribute('aria-label', 'Privacidad'); document.body.append(el); }
  el.hidden = false; document.documentElement.classList.add('lock');
  el.innerHTML = `<div class="lgin"><img class="lglogo" src="icons/icon-192.png" alt="" width="72" height="72">
   <h1>Tu privacidad</h1>
   <p class="lgsub">Antes de seguir, revisa cómo se guardan tus datos en tu cuenta. Solo hace falta una vez.</p>
   <div class="pvbox">${privText()}</div>
   <button class="btn pri big" data-a="pvYes">Acepto</button>
   <button class="link lgskip" data-a="pvNo">No acepto: cerrar sesión</button></div>`;
}
function hidePv(){ const el = $('#pv'); if (el) el.hidden = true; if (!$('.sw') && !($('#login') && !$('#login').hidden)) document.documentElement.classList.remove('lock'); }
A.pvYes = () => {
  const x = {v: PRIV.v, at: new Date().toISOString()};
  lss(PRIV_LS, JSON.stringify(x)); S.set.priv = x; touchS(); hidePv(); render(); maybeOnboard();
};
A.pvNo = async () => {
  try { await FBA.signOut(); } catch (e) { /* nada */ }
  S = DEF(); W = {}; D = {}; LIVE = {u: 0, w: null, rest: null}; Q.clear();
  try { localStorage.removeItem(LK); } catch (e) { /* nada */ }
  location.reload();
};

/* eliminar la cuenta y todos sus datos */
const DELK = 'novalift-eliminada';
function delSheet(){
  const u = SYNC.user; if (!u) return;
  const goo = (u.providerData || []).some(p => p && p.providerId === 'google.com') && !(IOSAPP && tienePass(u));
  openSheet({kind: 'del', cls: 'narrow', st: {goo, pass: '', busy: false, err: ''}, render: o => ({h: `<h2>Eliminar mi cuenta</h2>${xBtn}`,
    b: `<p>Se borrarán <b>para siempre</b> tu cuenta (${esc(u.email || '')}) y todo lo guardado en ella: entrenos, pesos, comidas, perfil, pasos y avisos. No se puede deshacer.</p>
    <p class="note">Si quieres conservar algo, descarga antes tus datos.</p>
    <div class="btns"><button class="btn sec" data-a="exportData">Descargar mis datos</button></div>
    ${o.st.goo ? '<p class="note">Por seguridad, Google te pedirá que confirmes que eres tú.</p>' : `<label class="f">Tu contraseña, para confirmar<input class="in" type="password" autocomplete="current-password" data-f="delPass" value="${esc(o.st.pass)}"></label>`}
    ${o.st.err ? `<p class="err">${esc(o.st.err)}</p>` : ''}`,
    f: `<button class="btn delb" data-a="delGo"${o.st.busy ? ' disabled' : ''}>${o.st.busy ? '<span class="spin"></span> Eliminando…' : 'Eliminar para siempre'}</button>`})});
}
FI.delPass = (t, ev, o) => { o.st.pass = t.value; };
A.delOpen = () => delSheet();
A.delGo = async (t, ev, o) => {
  const u = SYNC.user; if (!u || o.st.busy) return;
  if (!o.st.goo && !o.st.pass) { o.st.err = 'Escribe tu contraseña.'; renderSheet(o); return; }
  if (o.st.goo && IOSAPP) { o.st.err = 'En la app del iPhone, Google no puede confirmar que eres tú. Ponle antes una contraseña a tu cuenta, en Ajustes › Tu cuenta.'; renderSheet(o); return; }
  o.st.busy = true; o.st.err = ''; renderSheet(o);
  /* 1. confirmar que eres tú (Firebase lo exige para borrar una cuenta) */
  try {
    if (o.st.goo) await u.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider());
    else await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email, o.st.pass));
  } catch (e) {
    const c = (e && e.code) || '';
    o.st.busy = false;
    o.st.err = /wrong-password|invalid-credential|invalid-login/.test(c) ? 'Contraseña incorrecta.' : /popup-closed|cancelled-popup/.test(c) ? '' : /popup-blocked/.test(c) ? 'El navegador ha bloqueado la ventana de Google. Vuelve a pulsar.' : /network/.test(c) ? 'Sin conexión. Conéctate a internet.' : 'No se ha podido confirmar' + (c ? ` (${c})` : '') + '.';
    renderSheet(o); return;
  }
  /* 2. parar la sincronización para que nada vuelva a subirse */
  SYNC.ok = false; Q.clear(); clearTimeout(qTimer);
  /* 3. borrar los datos y después la cuenta */
  try {
    const fs = firebase.firestore(), main = fs.doc('users/' + u.uid + '/data/main');
    for (const sub of ['w', 'd']) {
      const q = await main.collection(sub).get();
      for (let i = 0; i < q.docs.length; i += 400) { const b = fs.batch(); q.docs.slice(i, i + 400).forEach(d => b.delete(d.ref)); await b.commit(); }
    }
    await main.delete(); await fs.doc('users/' + u.uid + '/data/live').delete(); await fs.doc('push/' + u.uid).delete().catch(() => {});
    await hcForget(); await fotosBorra();
    await u.delete();
  } catch (e) {
    o.st.busy = false; SYNC.ok = true; schedQ();
    o.st.err = 'No se ha podido eliminar todo' + (e && e.code ? ` (${e.code})` : '') + '. Comprueba la conexión y vuelve a intentarlo.';
    renderSheet(o); return;
  }
  /* 4. limpiar este móvil */
  S = DEF(); W = {}; D = {}; LIVE = {u: 0, w: null, rest: null};
  try { [LK, PRIV_LS, 'novagym-avisos', SKIP_LS].forEach(k => localStorage.removeItem(k)); sessionStorage.setItem(DELK, '1'); } catch (e2) { /* nada */ }
  location.reload();
};
try { if (sessionStorage.getItem(DELK)) { sessionStorage.removeItem(DELK); setTimeout(() => toast('Tu cuenta y todos tus datos se han eliminado'), 600); } } catch (e) { /* nada */ }
SECTIONS.push({t: 'Privacidad: aviso, descargar o eliminar mis datos', k: 'privacidad datos rgpd eliminar borrar cuenta descargar consentimiento', ic: 'user', fn: () => { go('ajustes'); jumpTo('cuenta'); }});


/* ===== Nutrición: aditivos, nota de 0 a 100 y alternativas más sanas ===== */
/* Niveles: 2 = mejor evitarlo, 1 = con moderación, 0 = sin riesgos conocidos.
   Clasificación orientativa a partir de las evaluaciones de la EFSA y la IARC y de la normativa de la UE. */
const ADD_LV = {2: 'Mejor evitarlo', 1: 'Con moderación', 0: 'Sin riesgos conocidos'};
const ADD_DOT = {2: 'r', 1: 'a', 0: 'g'};
const ADD_WHY = {
  nit: 'Puede formar nitrosaminas, relacionadas con el cáncer colorrectal en las carnes procesadas.',
  sou: 'En la UE la etiqueta debe avisar de que puede afectar a la actividad y la atención de los niños.',
  ti: 'Prohibido en alimentos en la UE desde 2022.',
  ery: 'En la UE solo se permite en cerezas de cóctel y EE. UU. lo ha prohibido en alimentos.',
  bha: 'La IARC lo clasifica como posible cancerígeno (grupo 2B).',
  fos: 'La EFSA fijó un límite diario: tomar demasiados fosfatos se asocia a problemas de riñón y de corazón.',
  ben: 'Junto con vitamina C puede formar benceno, y en algunas personas sensibles da reacciones.',
  sul: 'Puede dar reacciones en personas sensibles o con asma; por eso es un alérgeno que debe destacarse en la etiqueta.',
  edu: 'Es seguro por debajo de su límite diario, pero la OMS desaconseja los edulcorantes para controlar el peso.',
  asp: 'Es seguro por debajo de su límite diario, pero la IARC lo considera posible cancerígeno (2B) y la OMS desaconseja los edulcorantes para controlar el peso.',
  emu: 'Estudios recientes lo relacionan con cambios en la flora intestinal; en personas la evidencia aún es limitada.',
  car: 'Puede contener 4-MEI, una sustancia en estudio; la EFSA le fijó un límite diario.',
  col: 'Colorante sintético; algunas personas pueden ser sensibles.',
  alu: 'Contiene aluminio; la EFSA recomienda no pasarse de su límite semanal.',
  ant: 'Antioxidante sintético con un límite diario estricto; sigue en estudio.',
  hex: 'Libera formaldehído; su uso está muy restringido.',
  eri: 'Estudios recientes lo relacionan con más riesgo cardiovascular y está en revisión.'
};
const ADD = (() => {
  const T = {};
  const put = (lv, why, list) => list.split('|').forEach(x => { const i = x.indexOf(':'); T[x.slice(0, i)] = [x.slice(i + 1), lv, why]; });
  put(2, 'nit', '249:nitrito potásico|250:nitrito sódico|251:nitrato sódico|252:nitrato potásico');
  put(2, 'sou', '102:tartrazina|104:amarillo de quinoleína|110:amarillo ocaso FCF|122:azorrubina|124:rojo cochinilla A|129:rojo allura AC');
  put(2, 'ti', '171:dióxido de titanio');
  put(2, 'ery', '127:eritrosina');
  put(2, 'bha', '320:BHA (butilhidroxianisol)');
  put(2, 'hex', '239:hexametilentetramina');
  put(1, 'fos', '338:ácido fosfórico|339:fosfatos sódicos|340:fosfatos potásicos|341:fosfatos cálcicos|343:fosfatos magnésicos|450:difosfatos|451:trifosfatos|452:polifosfatos');
  put(1, 'ben', '210:ácido benzoico|211:benzoato sódico|212:benzoato potásico|213:benzoato cálcico');
  put(1, 'sul', '220:dióxido de azufre|221:sulfito sódico|222:bisulfito sódico|223:metabisulfito sódico|224:metabisulfito potásico|226:sulfito cálcico|227:bisulfito cálcico|228:bisulfito potásico');
  put(1, 'edu', '950:acesulfamo K|952:ciclamato|954:sacarina|955:sucralosa|961:neotamo');
  put(1, 'asp', '951:aspartamo|962:sal de aspartamo-acesulfamo');
  put(1, 'emu', '407:carragenanos|407a:alga Eucheuma transformada|433:polisorbato 80|432:polisorbato 20|435:polisorbato 60|436:polisorbato 65|466:carboximetilcelulosa');
  put(1, 'car', '150c:caramelo amónico|150d:caramelo de sulfito amónico');
  put(1, 'col', '131:azul patente V|133:azul brillante FCF|142:verde S|151:negro brillante BN|155:marrón HT|180:litolrubina BK');
  put(1, 'alu', '173:aluminio|554:silicato de aluminio y sodio|555:silicato de aluminio y potasio|556:silicato de aluminio y calcio|559:silicato de aluminio');
  put(1, 'ant', '310:galato de propilo|319:TBHQ|321:BHT (butilhidroxitolueno)|385:EDTA cálcico disódico');
  put(1, 'eri', '968:eritritol');
  put(0, '', '100:curcumina|101:riboflavina|120:carmín (cochinilla)|132:indigotina|140:clorofilas|141:complejos cúpricos de clorofilas|150a:caramelo natural|150b:caramelo de sulfito cáustico|153:carbón vegetal|160a:carotenos|160b:annato|160c:extracto de pimentón|160d:licopeno|160e:beta-apo-8\'-carotenal|161b:luteína|162:rojo de remolacha|163:antocianinas|170:carbonato cálcico|172:óxidos de hierro'
    + '|200:ácido sórbico|202:sorbato potásico|234:nisina|235:natamicina|260:ácido acético|261:acetato potásico|262:acetatos sódicos|263:acetato cálcico|270:ácido láctico|280:ácido propiónico|281:propionato sódico|282:propionato cálcico|290:dióxido de carbono|296:ácido málico|297:ácido fumárico'
    + '|300:ácido ascórbico (vitamina C)|301:ascorbato sódico|302:ascorbato cálcico|304:palmitato de ascorbilo|306:tocoferoles (vitamina E)|307:alfa-tocoferol|315:ácido eritórbico|316:eritorbato sódico|322:lecitinas|325:lactato sódico|326:lactato potásico|327:lactato cálcico|330:ácido cítrico|331:citratos sódicos|332:citratos potásicos|333:citratos cálcicos|334:ácido tartárico|335:tartratos sódicos|336:tartratos potásicos|350:malatos sódicos|392:extractos de romero'
    + '|400:ácido algínico|401:alginato sódico|402:alginato potásico|404:alginato cálcico|406:agar-agar|410:goma garrofín|412:goma guar|413:goma tragacanto|414:goma arábiga|415:goma xantana|417:goma tara|418:goma gellan|420:sorbitol|421:manitol|422:glicerol|425:konjac|440:pectinas|442:fosfátidos de amonio|460:celulosa|461:metilcelulosa|463:hidroxipropilcelulosa|464:hidroxipropilmetilcelulosa'
    + '|471:mono- y diglicéridos de ácidos grasos|472a:ésteres acéticos de mono- y diglicéridos|472b:ésteres lácticos de mono- y diglicéridos|472c:ésteres cítricos de mono- y diglicéridos|472e:ésteres de ácido diacetiltartárico|475:ésteres de poliglicerol|476:polirricinoleato de poliglicerol|481:estearoil-2-lactilato sódico|482:estearoil-2-lactilato cálcico|491:monoestearato de sorbitano'
    + '|500:carbonatos sódicos (bicarbonato)|501:carbonatos potásicos|503:carbonatos amónicos|504:carbonatos magnésicos|507:ácido clorhídrico|508:cloruro potásico|509:cloruro cálcico|511:cloruro magnésico|516:sulfato cálcico|524:hidróxido sódico|525:hidróxido potásico|551:dióxido de silicio|552:silicato cálcico|570:ácidos grasos|575:glucono-delta-lactona|577:gluconato potásico|578:gluconato cálcico'
    + '|620:ácido glutámico|621:glutamato monosódico|627:guanilato disódico|631:inosinato disódico|635:ribonucleótidos disódicos|640:glicina|900:dimeticona|901:cera de abejas|903:cera carnauba|904:goma laca|920:L-cisteína|938:argón|941:nitrógeno|942:óxido nitroso|948:oxígeno'
    + '|953:isomaltitol|957:taumatina|959:neohesperidina DC|960:glucósidos de esteviol|965:maltitol|966:lactitol|967:xilitol|999:extracto de quillaya|1100:amilasa|1103:invertasa|1105:lisozima|1200:polidextrosa'
    + '|1404:almidón oxidado|1410:fosfato de monoalmidón|1412:fosfato de dialmidón|1414:fosfato de dialmidón acetilado|1420:almidón acetilado|1422:adipato de dialmidón acetilado|1440:almidón hidroxipropilado|1442:fosfato de dialmidón hidroxipropilado|1450:octenilsuccinato sódico de almidón|1505:citrato de trietilo|1520:propilenglicol');
  return T;
})();
/* "en:e322i" -> "322i" */
const addCode = t => String(t || '').toLowerCase().replace(/^[a-z]{2}:/, '').replace(/^e/, '').replace(/[^0-9a-z]/g, '');
function addInfo(code){
  const c = addCode(code);
  const hit = ADD[c] || ADD[c.replace(/[a-z]+$/, '')] || null;
  return {c: 'E' + c, n: hit ? hit[0] : 'Aditivo', lv: hit ? hit[1] : 0, w: hit && hit[2] ? ADD_WHY[hit[2]] : ''};
}
/* nota de 0 a 100 coherente con el semáforo: rojo 0-39, ámbar 40-69, verde 70-100 */
function score100(r){
  const s = r.sc;
  if (r.v === 'g') return Math.round(70 + Math.min(30, (Math.min(s, 9) - 3) * 5));
  if (r.v === 'a') return Math.round(40 + (Math.max(-2, Math.min(2, s)) + 2) / 4 * 29);
  return Math.max(0, Math.round(39 - (Math.min(Math.max(-s, 3), 11) - 3) / 8 * 39));
}
function addHTML(f){
  if (!Array.isArray(f.ad)) return '';
  if (!f.ad.length) return `<section><h3>Aditivos</h3><p class="addnone"><span class="vd v-g"></span>No lleva aditivos</p></section>`;
  const list = f.ad.map(addInfo).sort((a, b) => b.lv - a.lv);
  return `<section><h3>Aditivos <span class="muted small">· ${list.length}</span></h3><div class="addl">${list.map(a => a.w
    ? `<details class="addi"><summary><span class="vd v-${ADD_DOT[a.lv]}"></span><b>${esc(a.c)}</b><span class="an">${esc(a.n)}</span><small>${ADD_LV[a.lv]}</small></summary><p>${esc(a.w)}</p></details>`
    : `<div class="addi"><div class="ar"><span class="vd v-${ADD_DOT[a.lv]}"></span><b>${esc(a.c)}</b><span class="an">${esc(a.n)}</span><small>${ADD_LV[a.lv]}</small></div></div>`).join('')}</div>
  <p class="note">Toca uno para ver el motivo. Es una guía orientativa basada en la EFSA y la IARC: todos los aditivos permitidos en la UE son legales y seguros por debajo de su límite diario.</p></section>`;
}

/* ===== alternativas más sanas ===== */
function altLocal(f, strict){
  const r0 = rate(f), s0 = score100(r0); if (r0.v === 'g') return [];
  const tk = new Set(toks(f.n).filter(w => w.length > 3)), raw = s => /\bcrud[oa]s?\b|\(sec[oa]s?\)/.test(norm(s)), r0raw = raw(f.n);
  return FOODS.filter(x => x.cat === f.cat && x.id !== f.id && !x.x)
    .map(x => { const r = rate(x); return {f: x, r, n: score100(r), rel: toks(x.n).filter(w => tk.has(w)).length, mis: raw(x.n) !== r0raw ? 1 : 0}; })
    .filter(x => x.r.v === 'g' && x.n > s0 && (!strict || x.rel > 0))
    .sort((a, b) => b.rel - a.rel || a.mis - b.mis || b.n - a.n).slice(0, 3);
}
function altRow(f, key){
  const r = rate(f);
  return `<button class="frow" data-a="altPick" data-k="${key}"><span class="fn">${esc(f.n)}<small>${n0(f.k)} kcal · P ${n1(f.p)} · H ${n1(f.c)} · G ${n1(f.f)} por 100 ${unitOf(f)}${f.src === 'off' ? ' · Open Food Facts' : ''}</small></span><span class="vtag"><span class="vsc v-${r.v}">${score100(r)}</span></span></button>`;
}
function altHTML(st){
  const f = st.f, r = rate(f); if (r.v === 'g') return '';
  const off = Array.isArray(f.ct) && f.ct.length > 0;
  st.altL = altLocal(f, f.src === 'off');
  const a = st.alt || {}, rows = [...st.altL.map((x, i) => altRow(x.f, 'l' + i)), ...(a.list || []).map((x, i) => altRow(x, 'o' + i))];
  if (!rows.length && !off) return '';
  let h = `<section class="alts"><h3>${ic('swap')} Alternativas más sanas</h3>${rows.join('')}`;
  if (off) {
    if (a.busy) h += '<div class="status"><span class="spin"></span><span>Buscando productos parecidos…</span></div>';
    else if (!a.done) h += `<button class="btn sec" data-a="altOff">${ic('search')} Buscar productos parecidos en el súper</button>`;
    else if (!(a.list || []).length) h += `<p class="note">${esc(a.err || 'No he encontrado productos parecidos con mejor nota en Open Food Facts.')}</p>`;
  }
  return h + `<p class="note">${off ? 'Productos de la misma categoría con mejor nota según tu criterio. ' + OFF_ATTR : 'De la base de la app, de la misma categoría y con mejor nota.'}</p></section>`;
}
function foodExtras(st){ return addHTML(st.f) + altHTML(st); }
A.altPick = (t, ev, o) => {
  const k = t.dataset.k || '', i = +k.slice(1), st = o.st;
  const f = k[0] === 'l' ? (st.altL[i] || {}).f : ((st.alt || {}).list || [])[i];
  if (f) foodSheet({f, meal: st.meal, date: st.date});
};
const OFF_FIELDS = 'code,product_name,product_name_es,generic_name_es,brands,nutriments,nova_group,categories_tags,ingredients_tags,additives_tags,serving_quantity';
async function getJSON(url, ms){
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), ms || 15000);
  try { const r = await fetch(url, {signal: ctl.signal}); if (!r.ok) throw new Error('http ' + r.status); return await r.json(); } finally { clearTimeout(to); }
}
A.altOff = async (t, ev, o) => {
  const st = o.st, f = st.f, s0 = score100(rate(f)), tags = (f.ct || []).slice(-2).reverse();
  st.alt = {busy: true}; renderSheet(o);
  const seen = new Set([f.bc]), found = [];
  try {
    for (const [tag, es] of [[tags[0], 1], [tags[1], 1], [tags[0], 0]]) {
      if (!tag || found.length >= 5) continue;
      const j = await getJSON(`https://world.openfoodfacts.org/api/v2/search?categories_tags=${encodeURIComponent(tag)}${es ? '&countries_tags=en:spain' : ''}&page_size=50&fields=${OFF_FIELDS}`);
      for (const p of (j && j.products) || []) {
        if (!p || !p.code || seen.has(p.code)) continue; seen.add(p.code);
        const x = offFood(p, p.code); if (!x || !(x.k > 0)) continue;
        const r = rate(x), n = score100(r);
        if (r.v === 'g' && n > s0) found.push({f: x, n});
      }
    }
    found.sort((a, b) => b.n - a.n);
    st.alt = {done: true, list: found.slice(0, 5).map(x => x.f)};
  } catch (e) {
    st.alt = {done: true, list: [], err: navigator.onLine ? 'No he podido conectar con Open Food Facts. Inténtalo otra vez.' : 'Sin conexión: para buscar productos hace falta internet.'};
  }
  if (o.el.isConnected) renderSheet(o);
};
SECTIONS.push({t: 'Aditivos y alternativas más sanas', k: 'aditivos e yuka nota alternativa sano escanear', ic: 'barcode', fn: () => offSheet({date: NV.date})});


/* ===== herramientas: RPE/RIR y series de calentamiento ===== */
IC.gauge = '<path d="M3.5 16a8.5 8.5 0 1 1 17 0"/><path d="M12 16l4.2-5"/><circle cx="12" cy="16" r="1.4"/>';
const RPE_SEEN = 'novalift-rpe-visto', WU_SEEN = 'novalift-calentamiento-visto';
const RPE_ROWS = [['10', '0', 'No podías hacer ni una más'], ['9,5', '0-1', 'Quizá una más, o un poco más de peso'], ['9', '1', 'Te quedaba 1 repetición'], ['8,5', '1-2', 'Te quedaban 1 o 2'], ['8', '2', 'Te quedaban 2'], ['7', '3', 'Te quedaban 3: el peso subía rápido'], ['6', '4', 'Te quedaban 4 o más'], ['1-5', '5+', 'Calentamiento: muy fácil']];
const rirChips = (k, v) => `<div class="units rirc" role="group">${[0, 1, 2, 3, 4].map(n => `<button class="chip" aria-pressed="${+v === n}" data-a="rpeRir" data-k="${k}" data-v="${n}">${n}<small>RPE ${10 - n}</small></button>`).join('')}</div>`;
function rpeSheet(){
  const seen = !!lsg(RPE_SEEN); lss(RPE_SEEN, '1');
  openSheet({kind: 'rpe', st: {kg: '', r: '', rir: 2, tr: '', trir: 2, inc: 2.5}, render: o => ({h: `<h2>RPE y RIR</h2>${xBtn}`, b: `
  <details class="explain"${seen ? '' : ' open'}><summary>${ic('spark')} ¿Qué es y para qué sirve?</summary>
   <p><b>RIR</b> son las <b>repeticiones en reserva</b>: las que te quedaban al terminar la serie. Si haces 8 y podrías haber hecho 2 más, has entrenado a <b>RIR 2</b>.</p>
   <p><b>RPE</b> es el <b>esfuerzo percibido</b>, del 1 al 10. Mide lo mismo, pero al revés: <b>RPE = 10 − RIR</b>. RPE 10 es no poder hacer ni una más (llegar al fallo).</p>
   <p><b>Para qué sirve:</b> para elegir el peso según cómo estés ese día y entrenar duro sin llegar siempre al fallo. Para ganar músculo, la mayoría de las series funcionan bien a <b>RIR 1-3 (RPE 7-9)</b>. El fallo, mejor solo en la última serie o en máquinas.</p>
   <p><b>Un truco:</b> al principio cuesta saber cuántas te quedaban, y casi todos pensamos que menos de las reales. Si dudas, apunta una más.</p>
  </details>
  <section><h3>La escala</h3><table class="rpet"><tr><th>RPE</th><th>RIR</th><th>Cómo se siente</th></tr>${RPE_ROWS.map(([a, b, c]) => `<tr><td><b>${a}</b></td><td>${b}</td><td>${c}</td></tr>`).join('')}</table></section>
  <section><h3>1. Una serie que hayas hecho</h3><div class="grid2"><label class="f">Peso (kg)<input class="in" inputmode="decimal" data-f="rpeIn" data-k="kg" value="${esc(o.st.kg)}" placeholder="80" autocomplete="off"></label><label class="f">Repeticiones<input class="in" inputmode="numeric" data-f="rpeIn" data-k="r" value="${esc(o.st.r)}" placeholder="8" autocomplete="off"></label></div>
   <span class="flab">¿Cuántas te quedaban? (RIR)</span>${rirChips('rir', o.st.rir)}<div id="rpeA">${rpeA(o.st)}</div></section>
  <section><h3>2. ¿Cuánto peso pongo?</h3><label class="f">Repeticiones que quieres hacer<input class="in" inputmode="numeric" data-f="rpeIn" data-k="tr" value="${esc(o.st.tr)}" placeholder="10" autocomplete="off"></label>
   <span class="flab">Dejando en reserva (RIR)</span>${rirChips('trir', o.st.trir)}
   <label class="f">Redondear a<select class="in" data-f="rpeInc">${[[2.5, '2,5 kg (barra)'], [2, '2 kg (mancuernas)'], [1, '1 kg'], [5, '5 kg (máquinas)']].map(([v, l]) => `<option value="${v}"${+o.st.inc === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
   <div id="rpeB">${rpeB(o.st)}</div></section>
  <p class="note">Se calcula con la fórmula de Epley contando también las repeticiones que te quedaban (repeticiones + RIR), igual que la calculadora de 1RM. Es más fiable entre 3 y 12 repeticiones.</p>`})});
}
function rpeA(st){
  const kg = num(st.kg), r = Math.round(num(st.r)), rir = +st.rir || 0;
  if (!(kg > 0 && r > 0)) return '<p class="empty">Escribe el peso y las repeticiones de una serie reciente.</p>';
  const eff = r + rir;
  return `<div class="gres"><span class="muted">Tu 1RM estimado</span><div class="wbig" style="font-size:44px">${n1(e1(kg, eff))} <small>kg</small></div><p class="note" style="margin:4px 0 0">${n1(kg)} kg × ${r} dejando ${rir} en reserva (RPE ${10 - rir}) equivale a unas ${eff} repeticiones hasta el fallo.</p></div>${eff > 15 ? '<p class="note">Con tantas repeticiones la estimación es poco fiable.</p>' : ''}`;
}
function rpeB(st){
  const kg = num(st.kg), r = Math.round(num(st.r)), rir = +st.rir || 0, tr = Math.round(num(st.tr)), trir = +st.trir || 0, inc = +st.inc || 2.5;
  if (!(kg > 0 && r > 0)) return '<p class="empty">Rellena primero el paso 1.</p>';
  if (!(tr > 0)) return '<p class="empty">Escribe cuántas repeticiones quieres hacer.</p>';
  const v = e1(kg, r + rir), w = rmFor(v, tr + trir, inc);
  return `<div class="gres"><span class="muted">Ponte unos</span><div class="wbig" style="font-size:44px">${n1(w)} <small>kg</small></div><p class="note" style="margin:4px 0 0">Para ${tr} repeticiones dejando ${trir} en reserva (RPE ${10 - trir}).</p></div>
   <div class="scroll"><table class="rmt"><tr><th>Si quieres dejar…</th>${[0, 1, 2, 3].map(x => `<th>RIR ${x}</th>`).join('')}</tr><tr><td>kg para ${tr} reps</td>${[0, 1, 2, 3].map(x => `<td>${n1(rmFor(v, tr + x, inc))}</td>`).join('')}</tr></table></div>
   ${tr + trir > 15 ? '<p class="note">Con tantas repeticiones la estimación es poco fiable: tómalo como orientación.</p>' : ''}`;
}
function rpeUpd(o){ const a = $('#rpeA', o.el), b = $('#rpeB', o.el); if (a) a.innerHTML = rpeA(o.st); if (b) b.innerHTML = rpeB(o.st); }
FI.rpeIn = (t, ev, o) => { o.st[t.dataset.k] = t.value; rpeUpd(o); };
FC.rpeInc = (t, ev, o) => { o.st.inc = +t.value; rpeUpd(o); };
A.rpeRir = (t, ev, o) => {
  o.st[t.dataset.k] = +t.dataset.v;
  t.parentNode.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(c === t)));
  rpeUpd(o);
};
A.rpeCalc = () => rpeSheet();

/* ----- series de calentamiento ----- */
function wuPlan(kg, eq, bar){
  const step = eq === 'bar' ? 2.5 : eq === 'db' ? 2 : 5, out = [];
  if (!(kg > 0)) return out;
  let prev = 0;
  if (eq === 'bar') { if (kg <= bar + step) return out; out.push({kg: bar, r: 10, bar: 1}); prev = bar; }
  const sch = kg >= 100 ? [[.4, 8], [.6, 5], [.75, 3], [.85, 2], [.92, 1]] : kg >= 60 ? [[.45, 8], [.65, 5], [.8, 3], [.9, 1]] : kg >= 25 ? [[.5, 8], [.7, 5], [.85, 3]] : [[.5, 10], [.75, 6]];
  for (const [p, r] of sch) {
    const w = Math.round(kg * p / step) * step;
    if (w <= prev || w >= kg || w < step) continue;
    out.push({kg: w, r}); prev = w;
  }
  return out;
}
function platesSide(total, bar){
  let side = (total - bar) / 2; const out = [];
  for (const p of [25, 20, 15, 10, 5, 2.5, 1.25]) while (side >= p - 1e-9) { out.push(p); side -= p; }
  return out;
}
function wuOut(st){
  const kg = num(st.kg), bar = +st.bar || 20;
  if (!(kg > 0)) return '<p class="empty">Escribe el peso con el que vas a hacer tu primera serie de verdad.</p>';
  const plan = wuPlan(kg, st.eq, bar);
  if (!plan.length) return '<p class="note">Con ese peso no hace falta calentar con series aparte: haz 1 serie ligera de 10-15 repeticiones y empieza.</p>';
  const unit = st.eq === 'db' ? ' por mancuerna' : '';
  const rows = plan.map((s, i) => `<div class="wurow"><span class="wun">${i + 1}</span><span class="wuw"><span><b>${s.bar ? 'Barra sola' : n1(s.kg) + ' kg'}</b> × ${s.r}</span>${s.bar ? `<small>${n1(bar)} kg</small>` : st.eq === 'bar' ? `<small>Por lado: ${platesSide(s.kg, bar).map(n2).join(' + ') || '—'}</small>` : ''}</span><span class="wur">${i < plan.length - 1 ? '30-60 s' : '1-2 min'}</span></div>`).join('');
  return `<div class="wul">${rows}<div class="wurow last"><span class="wun">${ic('dumb')}</span><span class="wuw"><b>${n1(kg)} kg${unit}</b><small>Tu primera serie efectiva</small></span><span class="wur"></span></div></div><p class="note">A la derecha, el descanso después de cada una. Pesos redondeados a ${st.eq === 'bar' ? '2,5' : st.eq === 'db' ? '2' : '5'} kg${unit}.</p>`;
}
function wuSheet(kg, eq, onAdd){
  const seen = !!lsg(WU_SEEN); lss(WU_SEEN, '1');
  openSheet({kind: 'wu', st: {kg: kg || '', eq: eq || 'bar', bar: S.set.bar || 20, onAdd}, render: o => ({h: `<h2>Series de calentamiento</h2>${xBtn}`, b: `
  <details class="explain"${seen ? '' : ' open'}><summary>${ic('spark')} ¿Para qué sirve?</summary>
   <p>Subir el peso poco a poco antes de tu primera serie de verdad <b>prepara músculos y articulaciones</b>, te deja <b>ensayar la técnica</b> con el mismo movimiento y reduce el riesgo de lesión.</p>
   <p>Las series de calentamiento <b>no deben cansarte</b>: cada vez más peso y menos repeticiones. Hacen falta sobre todo en el <b>primer ejercicio de cada músculo</b>; en los siguientes suele bastar con 1 serie ligera.</p>
  </details>
  <div class="grid2"><label class="f">Peso de tu serie (kg)<input class="in big" inputmode="decimal" data-f="wuKg" value="${esc(ins(o.st.kg))}" placeholder="60" autocomplete="off"></label><label class="f">Material<select class="in" data-f="wuEq">${[['bar', 'Barra'], ['db', 'Mancuernas'], ['maq', 'Máquina o polea']].map(([v, l]) => `<option value="${v}"${o.st.eq === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label></div>
  ${o.st.eq === 'bar' ? `<label class="f">Barra<select class="in" data-f="wuBar">${[20, 15, 10].map(v => `<option value="${v}"${+o.st.bar === v ? ' selected' : ''}>${v} kg</option>`).join('')}</select></label>` : ''}
  <div id="wuOut">${wuOut(o.st)}</div>`,
    f: o.st.onAdd ? '<button class="btn pri" data-a="wuAdd">Añadir al entreno</button>' : ''})});
}
FI.wuKg = (t, ev, o) => { o.st.kg = t.value; const x = $('#wuOut', o.el); if (x) x.innerHTML = wuOut(o.st); };
FC.wuEq = (t, ev, o) => { o.st.eq = t.value; renderSheet(o); };
FC.wuBar = (t, ev, o) => { o.st.bar = +t.value; const x = $('#wuOut', o.el); if (x) x.innerHTML = wuOut(o.st); };
A.wuAdd = (t, ev, o) => {
  const plan = wuPlan(num(o.st.kg), o.st.eq, +o.st.bar || 20);
  if (!plan.length) { toast('Con ese peso no hacen falta series de calentamiento'); return; }
  o.st.onAdd(plan, num(o.st.kg)); closeSheet(o); toast(`${plan.length} ${plan.length === 1 ? 'serie' : 'series'} de calentamiento añadidas`);
};
A.wuCalc = () => wuSheet('');


/* ===== pasos automáticos con la app de Android "Novalift Pasos" (Salud conectada) ===== */
const HC = {at: '', st: '', last: 0, busy: false};
const HC_PKG = 'com.novalift.pasos';
const IS_ANDROID = /Android/i.test(navigator.userAgent);
const hcOn = () => !!(S.set.hc && S.set.hc.code);
function hcRepo(){
  const m = location.hostname.match(/^([^.]+)\.github\.io$/i), seg = location.pathname.split('/').filter(Boolean)[0];
  return m && seg ? [m[1], seg] : ['jorgesierrilla-cmd', 'Novalift'];
}
const hcApk = () => { const [u, r] = hcRepo(); return `https://github.com/${u}/${r}/releases/latest/download/novalift-pasos.apk`; };
const hcDoc = code => `https://firestore.googleapis.com/v1/projects/${FB_CFG.projectId}/databases/(default)/documents/pasos/${code}?key=${FB_CFG.apiKey}`;
function hcCode(){
  if (!hcOn()) {
    const b = new Uint8Array(24); crypto.getRandomValues(b);
    const code = btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    S.set.hc = {code, at: new Date().toISOString()}; touchS();
  }
  return S.set.hc.code;
}
const hcIntent = code => `intent://pair?c=${code}#Intent;scheme=novalift;package=${HC_PKG};S.browser_fallback_url=${encodeURIComponent(hcApk())};end`;
function hcAgo(){
  if (HC.st === 'wait' || (!HC.at && hcOn())) return 'esperando los primeros datos';
  const t = Date.parse(HC.at); if (!t) return '';
  const m = Math.round((Date.now() - t) / 60000);
  return m < 2 ? 'actualizado ahora' : m < 60 ? `actualizado hace ${m} min` : m < 48 * 60 ? `actualizado hace ${Math.round(m / 60)} h` : `actualizado hace ${Math.round(m / 1440)} días`;
}
async function hcPull(force){
  if (!hcOn() || HC.busy || !navigator.onLine) return;
  if (!force && Date.now() - HC.last < 3 * 60e3) return;
  HC.busy = true; HC.last = Date.now();
  try {
    const r = await fetch(hcDoc(S.set.hc.code), {cache: 'no-store'});
    if (r.status === 404) { HC.st = 'wait'; HC.at = ''; return; }
    if (!r.ok) throw new Error('http ' + r.status);
    const j = await r.json(), fl = j.fields || {}, d = ((fl.d || {}).mapValue || {}).fields || {};
    HC.at = (fl.at && fl.at.stringValue) || ''; HC.st = 'ok';
    const today = ds(), min = addD(today, -40); let ch = 0;
    for (const [k, v] of Object.entries(d)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || k < min || k > today) continue;
      const n = Math.max(0, Math.min(150000, Math.round(+(v.integerValue || v.doubleValue || 0))));
      if (!n || (D[k] && +D[k].sa === n)) continue;
      const day = ensureDay(k); day.sa = n; saveD(day); ch++;
    }
    if (ch) render();
  } catch (e) {
    HC.st = 'err';
  } finally {
    HC.busy = false;
    SH.filter(x => x.kind === 'hc' || x.kind === 'steps').forEach(s => renderSheet(s));
  }
}
async function hcForget(){
  if (!hcOn()) return;
  try { await fetch(hcDoc(S.set.hc.code), {method: 'DELETE'}); } catch (e) { /* sin conexión: se queda huérfano, sin datos personales */ }
}
function hcBox(d){
  if (hcOn()) {
    const a = D[d] && +D[d].sa;
    return `<div class="hcbox on">${ic('walk')}<span><b>Pasos automáticos</b><small>${a ? n0(a) + ' desde Salud conectada · ' : ''}${esc(hcAgo())}</small></span><button class="link" data-a="hcOpen">Ajustes</button></div>`;
  }
  if (!IS_ANDROID) return '';
  return `<button class="hcbox" data-a="hcOpen">${ic('walk')}<span><b>¿Quieres que se apunten solos?</b><small>Conecta Salud conectada con la app Novalift Pasos</small></span></button>`;
}
function hcSheet(){
  openSheet({kind: 'hc', st: {}, render: () => {
    if (!IS_ANDROID) return {h: `<h2>Pasos automáticos</h2>${xBtn}`, b: `<p>Los pasos automáticos funcionan con <b>Novalift Pasos</b>, una pequeña app que solo existe para <b>Android</b>: lee los pasos que cuenta el móvil en Salud conectada.</p><p class="note">En iPhone, apunta los pasos a mano mirando la app Salud.</p>`};
    const on = hcOn();
    const state = !on ? '' : HC.st === 'ok' ? `<p class="hcst ok">${ic('walk')} Conectada · ${esc(hcAgo())}</p>`
      : HC.st === 'err' ? '<p class="hcst err">No he podido comprobar la conexión. Revisa que tengas internet.</p>'
      : '<p class="hcst wait"><span class="spin"></span> Esperando los primeros datos de Novalift Pasos…</p>';
    return {h: `<h2>Pasos automáticos</h2>${xBtn}`, b: `
      <p>Tu móvil ya cuenta los pasos y los guarda en <b>Salud conectada</b>. La app <b>Novalift Pasos</b> los lee y los manda aquí solos, más o menos cada hora, sin que tengas que abrirla.</p>
      ${state}
      ${on && HC.st === 'ok' ? '<details class="explain"><summary>Cómo instalarla en otro móvil</summary>' : ''}<ol class="hcsteps">
        <li><b>Instala Novalift Pasos</b><span>Al abrir el archivo, Android te pedirá permiso para instalar apps de fuera de Play Store: acéptalo solo para esta.</span><a class="btn sec" href="${hcApk()}" rel="noopener">${ic('down')} Descargar la app</a></li>
        <li><b>Conéctala con tu Novalift</b><span>Se abrirá Novalift Pasos ya enlazada contigo.</span><a class="btn pri" href="#" data-hc="1">${on ? 'Volver a conectar' : 'Conectar'}</a></li>
        <li><b>Da permiso</b><span>En Novalift Pasos pulsa «Dar permiso» y deja que lea tus pasos, también en segundo plano.</span></li>
      </ol>${on && HC.st === 'ok' ? '</details>' : ''}
      <p class="note">Solo se leen los pasos. Se guardan en tu Firebase con un código aleatorio que solo conocen tu cuenta y esa app. Si apuntas una cifra a mano, se queda la más alta.</p>
      ${on ? '<button class="btn ghost danger" data-a="hcOff">Desconectar</button>' : ''}`};
  }});
  hcPull(true);
}
/* el enlace lleva el código: se genera justo al pulsar, no antes */
document.addEventListener('click', ev => {
  const a = ev.target.closest && ev.target.closest('a[data-hc]'); if (!a) return;
  a.href = hcIntent(hcCode());
  HC.st = HC.st || 'wait'; setTimeout(() => hcPull(true), 4000);
}, true);
A.hcOpen = () => hcSheet();
A.hcOff = async (t, ev, o) => {
  if (!await ask({t: '¿Desconectar los pasos automáticos?', m: 'Los pasos ya apuntados se quedan. Después, desinstala Novalift Pasos del móvil.', ok: 'Desconectar', danger: true})) return;
  await hcForget(); delete S.set.hc; HC.st = ''; HC.at = ''; touchS(); closeSheet(o); render(); toast('Pasos automáticos desconectados');
};
document.addEventListener('visibilitychange', () => { if (!document.hidden) hcPull(); });
setInterval(() => { if (!document.hidden) hcPull(); }, 10 * 60e3);
setTimeout(() => hcPull(true), 2500);
SECTIONS.push({t: 'Pasos automáticos (Salud conectada)', k: 'pasos automaticos salud conectada health connect android novalift pasos', ic: 'walk', fn: () => hcSheet()});

/* ===== rangos de fuerza por grupo muscular (como en un videojuego) ===== */
/* Tiers: nombre, color claro, color oscuro, color del mapa */
const RK_T = [['Hierro', '#c3c8d0', '#4b515b', '#8d949f'], ['Bronce', '#f0b98a', '#7d4119', '#cd8a52'], ['Plata', '#f4f7fb', '#7f8a9a', '#c6cfdb'], ['Oro', '#ffe58a', '#b97f00', '#f5c02a'],
  ['Platino', '#a6f5ea', '#14857c', '#3fd0c2'], ['Diamante', '#b5d8ff', '#2f5fd6', '#62a0ff'], ['Élite', '#ffb3ee', '#6f24e8', '#c25cff']];
const RK_N = ['III', 'II', 'I'];
const RK_G = ['pecho', 'espalda', 'hombro', 'biceps', 'triceps', 'cuad', 'isq', 'gemelo', 'core'];
/* Escala de Novalift, versión 2. Cada ejercicio tiene su propia curva: [M, s, F]
   M: 1RM de quien está justo en la mitad (hombre de 75 kg), en veces su peso · F: lo mismo en una mujer de 60 kg
   s: cuánto se separan los fuertes de los demás. En una máquina se cargan muchos kilos antes de ser «avanzado», así que su s es mayor.
   Quien está en el percentil z levanta M·(1 + s·z)². Los valores están redondeados a partir de estadísticas públicas de fuerza por ejercicio. */
const RK_C = {
  bench: [1.22, .19, .8], incbench: [1.05, .2, .66], decbench: [1.26, .2, .8], dbbench: [.51, .235, .33], incdb: [.46, .235, .29], chestpress: [1.15, .245, .6], incpress: [1.05, .25, .54], decpress: [1.25, .25, .68], smithbench: [1.15, .215, .7],
  pecdeck: [1.08, .23, .63], cablefly: [.44, .3, .24], dbfly: [.3, .27, .16], pullover: [.42, .27, .26], closebench: [1.08, .2, .66],
  latpd: [1.03, .19, .74], cablerow: [1.07, .19, .75], machrow: [1.26, .234, .85], lowrow: [1.35, .24, .9], tbar: [1.12, .215, .65], bbrow: [1.1, .18, .66], dbrow: [.58, .22, .33], sapd: [.5, .27, .3], onepd: [.49, .274, .33], machpull: [1.15, .235, .8], machpo: [.95, .26, .6],
  deadlift: [1.95, .155, 1.35], rdl: [1.5, .21, 1.05], dbrdl: [.55, .24, .38], dbshrug: [.52, .25, .28], bbshrug: [1.75, .23, .95], lumbar: [1.3, .27, .9], goodm: [.95, .24, .65],
  ohp: [.77, .195, .46], dbohp: [.39, .235, .22], machohp: [.97, .264, .54], smithohp: [.8, .22, .46], dblat: [.19, .3, .1], machlat: [.71, .297, .35], cablelat: [.18, .32, .1], revfly: [.75, .28, .42], dbrev: [.17, .3, .1], facepull: [.55, .28, .33], upright: [.72, .22, .42], landmine: [.5, .23, .3],
  bbcurl: [.59, .2, .34], ezcurl: [.56, .21, .32], dbcurl: [.27, .235, .16], hammer: [.29, .23, .17], machcurl: [.71, .229, .45], preacher: [.58, .235, .4], cablecurl: [.64, .3, .4], inccurl: [.23, .25, .14], revcurl: [.42, .23, .25], onecurl: [.27, .3, .16],
  pushdown: [.72, .27, .5], ropepd: [.58, .27, .38], cableohext: [.52, .28, .33], onepushd: [.27, .3, .17], dbtriext: [.42, .25, .25], skull: [.54, .25, .36], dbskull: [.21, .26, .13], kickback: [.16, .3, .1], dipmach: [1.33, .253, .9], machtri: [.85, .26, .52],
  squat: [1.65, .18, 1.18], front: [1.3, .19, .9], smithsq: [1.6, .2, 1.15], hack: [1.95, .245, 1.5], pend: [1.6, .25, 1.2], belt: [1.9, .25, 1.45], legpress: [2.85, .214, 2.4], hlegpress: [2.1, .227, 1.6], onepress: [1.55, .3, 1.25], legext: [1.2, .242, .94], dblunge: [.33, .27, .22], bulgarian: [.38, .27, .25], goblet: [.52, .25, .38], vsquat: [2.1, .25, 1.6], vpress: [2.2, .24, 1.8],
  lyingcurl: [.8, .24, .6], seatedcurl: [.99, .24, .76], standcurl: [.55, .3, .45], revhyper: [.95, .3, .8], hipthrust: [1.65, .277, 1.5], abduct: [1.25, .28, 1.15], adduct: [1.37, .283, 1.15], glutek: [1.05, .29, .85], cablekick: [.4, .3, .3], pullth: [.75, .32, .6], swing: [.5, .25, .36],
  calfmach: [1.7, .31, 1.4], seatcalf: [1.05, .3, .8], calfpress: [2.55, .315, 1.6], cablecrunch: [.95, .3, .6], abmach: [.95, .29, .62], rotary: [.8, .28, .55], woodchop: [.4, .29, .26],
  /* con tu cuerpo: (tu peso + lastre) × (1 + repeticiones / 30), en veces tu peso */
  pullup: [1.42, .143, 1.15], chinup: [1.46, .143, 1.18], dips: [1.62, .155, 1.28], pushup: [2.15, .18, 1.6], hlr: [1.5, .155, 1.38], bwsquat: [2.7, .23, 2.3]
};
const RK_REPS = {pullup: 1, chinup: 1, dips: 1, pushup: 1, hlr: 1, bwsquat: 1};
/* ejercicio: [curva, factor, fiabilidad (1 = lo mide muy bien), {grupo: cuánto depende de él}]
   Los fondos, por ejemplo, los empujan sobre todo el pecho y el hombro: para el tríceps cuentan la mitad. */
const RK_MAP = {
  pb: ['bench', 1, 1], pbi: ['incbench', 1, 1], pdb: ['decbench', 1, 1], pbm: ['dbbench', 1, 1], pim: ['incdb', 1, 1], ppm: ['chestpress', 1, .6], pic: ['incpress', 1, .6], pdm: ['decpress', 1, .6], pmp: ['smithbench', 1, .8], pip: ['smithbench', .87, .7],
  pec: ['pecdeck', 1, .6], cpo: ['cablefly', 1, .5], cpj: ['cablefly', .85, .4], apm: ['dbfly', 1, .6], aim: ['dbfly', .92, .5], pov: ['pullover', 1, .5, {pecho: .6, espalda: .6}], fon: ['dips', 1, 1, {pecho: .8, triceps: .5}], fas: ['dips', 1, .7, {pecho: .8, triceps: .5}],
  jal: ['latpd', 1, .9], jae: ['latpd', 1, .9], jap: ['latpd', 1, .9], jas: ['latpd', 1, .9, {espalda: 1, biceps: .3}], jmu: ['onepd', 1, .5], rsp: ['cablerow', 1, .9], rpu: ['cablerow', .52, .5], rma: ['machrow', 1, .6], ral: ['machrow', .95, .5], rba: ['bbrow', 1, 1], rmu: ['dbrow', 1, .9], rsb: ['dbrow', .8, .6], rtb: ['tbar', 1, .7],
  dom: ['pullup', 1, 1], doa: ['pullup', 1, .7], pul: ['sapd', 1, .5], pmu: ['deadlift', 1, 1, {espalda: .7, isq: .8}], pms: ['deadlift', 1.02, 1, {isq: .8, cuad: .4}],
  pmi: ['ohp', 1, 1], phm: ['dbohp', 1, 1], arn: ['dbohp', .85, .8], phq: ['machohp', 1, .6], pmm: ['smithohp', 1, .8], lmp: ['landmine', 1, .5], elm: ['dblat', 1, .6], elq: ['machlat', 1, .4], elp: ['cablelat', 1, .4], elf: ['dblat', 1.05, .5], dpo: ['revfly', 1, .4], paj: ['dbrev', 1, .4], pjp: ['dbrev', .8, .3], fpu: ['facepull', 1, .4], rme: ['upright', 1, .6], enc: ['dbshrug', 1, .5, {espalda: .4}], enb: ['bbshrug', 1, .5, {espalda: .4}],
  cba: ['bbcurl', 1, 1], cbz: ['ezcurl', 1, 1], cma: ['dbcurl', 1, 1], cmt: ['hammer', 1, .9], cmb: ['hammer', 1, .9], cpz: ['preacher', 1, .9], cpr: ['machcurl', 1, .6], cpl: ['cablecurl', 1, .6], cby: ['onecurl', 1, .5], ccu: ['cablecurl', .88, .5], cmi: ['inccurl', 1, .8], cco: ['dbcurl', .95, .7], csp: ['inccurl', .92, .6], cin: ['revcurl', 1, .4],
  tcu: ['ropepd', 1, .8], tba: ['pushdown', 1, .8], tka: ['cableohext', .55, .4], tov: ['cableohext', 1, .7], tun: ['onepushd', 1, .5], teu: ['dbtriext', .52, .6], pnm: ['dbtriext', 1, .7], pfr: ['skull', 1, 1], pfm: ['dbskull', 1, .7], ptr: ['kickback', 1, .3], tfm: ['dipmach', 1, .7, {triceps: .5, pecho: .4}], tex: ['machtri', 1, .6], pce: ['closebench', 1, 1, {triceps: .8, pecho: .5}],
  sen: ['squat', 1, 1], sfr: ['front', 1, 1], smp: ['smithsq', 1, .8], hac: ['hack', 1, .6], pen: ['pend', 1, .5], pre: ['legpress', 1, .6], prh: ['hlegpress', 1, .6], pr1: ['onepress', 1, .4], ext: ['legext', 1, .6], zan: ['dblunge', 1, .6], zin: ['dblunge', 1, .6], bul: ['bulgarian', 1, .7], gob: ['goblet', 1, .5], ssu: ['goblet', 1.15, .4], sub: ['dblunge', .95, .4],
  cft: ['lyingcurl', 1, .7], cfs: ['seatedcurl', 1, .7], pmr: ['rdl', 1, 1], pmd: ['dbrdl', 1, .7], pm1: ['dbrdl', .75, .4], gmb: ['goodm', 1, .6], htb: ['hipthrust', 1, .9], htm: ['hipthrust', .95, .5], abd: ['abduct', 1, .3], adu: ['adduct', 1, .3], gmq: ['glutek', 1, .3], pgl: ['cablekick', 1, .3], ptp: ['pullth', 1, .4], kbs: ['swing', 1, .3],
  gpi: ['calfmach', 1, .7], gse: ['seatcalf', 1, .7], gpr: ['calfpress', 1, .6], crm: ['abmach', 1, .6], crp: ['cablecrunch', 1, .7], rpo: ['woodchop', 1, .4], elc: ['hlr', 1, 1],
  pan: ['chestpress', 1.05, .6], ppo: ['cablefly', 1.25, .4], trv: ['latpd', 1.05, .7], jad: ['machpull', 1, .5], rbd: ['lowrow', 1, .6], pum: ['machpo', 1, .5], rmp: ['bbrow', 1.08, .8], elu: ['lumbar', 1, .4, {espalda: .6}], phd: ['machohp', 1.05, .6],
  cms: ['machcurl', 1, .6], cpa: ['onecurl', .85, .4], bel: ['belt', 1, .6], zmp: ['smithsq', .5, .6], cfp: ['standcurl', 1, .5], htp: ['hipthrust', .95, .8], mha: ['abduct', .55, .25], mhe: ['glutek', 1, .3], pdt: ['deadlift', 1.05, .7, {isq: .8, cuad: .5, espalda: .4}], rmd: ['rdl', 1, .8],
  gmp: ['calfmach', .95, .6], grt: ['calfpress', .55, .5], rtz: ['rotary', 1, .4], tab: ['abmach', 1.1, .5],
  ptm: ['chestpress', 1.05, .6], pcd: ['pecdeck', .95, .5], rtp: ['tbar', .95, .7], rud: ['machrow', .5, .5], jup: ['onepd', .95, .5], hre: ['revhyper', 1, .3], emq: ['bbshrug', 1, .4, {espalda: .4}], vik: ['machohp', .95, .6], elk: ['machlat', .95, .4], rpm: ['upright', .85, .4], efp: ['cablelat', 1.9, .4],
  tmc: ['machtri', .95, .6], vsq: ['vsquat', 1, .5], prv: ['vpress', 1, .5], cfr: ['standcurl', 1, .5], hpi: ['hipthrust', .85, .4], bmp: ['smithsq', .48, .6], gbu: ['calfmach', 1, .6],
  /* calistenia: el factor es la carga comparada con el ejercicio de la curva */
  kfl: ['pushup', 1, 1, {pecho: .8, triceps: .5}], kfr: ['pushup', .75, .6, {pecho: .8, triceps: .5}], kfi: ['pushup', .65, .6, {pecho: .8, triceps: .5}], kfp: ['pushup', 1.15, .8, {pecho: .8, triceps: .5}], kft: ['pushup', 1.05, .8, {triceps: .8, pecho: .6}], kfa: ['pushup', 1.5, .6, {pecho: .8, triceps: .5}], kfx: ['pushup', 1.15, .5, {pecho: .8, triceps: .4}], kf1: ['pushup', 2, .7, {pecho: .8, triceps: .6}],
  kfe: ['dips', .6, .5, {triceps: .8}], kfk: ['ohp', .5, .6], khp: ['ohp', .85, .7], kds: ['chinup', 1, 1, {espalda: 1, biceps: .5}], kdn: ['pullup', 1, .9], kdg: ['pullup', .6, .4], kap: ['bbrow', .6, .6], kas: ['bbrow', .6, .6, {espalda: 1, biceps: .3}], ksq: ['bwsquat', 1, .7], kps: ['squat', 1.3, .7], krt: ['hlr', .5, .5]
};
/* habilidades y aguantes: no hay tablas oficiales, así que es una escala propia y orientativa
   [segundos o repeticiones, nivel] (nivel 0 = Hierro III … 6 = Élite) */
const RK_SK = {
  kpi: {g: ['hab'], bp: [[15, 0.5], [30, 1], [60, 2], [120, 2.67]]}, kpl: {g: ['hab'], bp: [[2, 2], [10, 3], [30, 4], [60, 5], [120, 6]]},
  khp: {g: ['hab'], bp: [[1, 3], [5, 4], [10, 5], [20, 6]]}, kpn: {g: ['hab'], bp: [[10, 1], [30, 2], [60, 2.67]]}, ktp: {g: ['hab'], bp: [[3, 3], [10, 3.67], [20, 4.33], [30, 5]]},
  klt: {g: ['hab'], bp: [[3, 2], [10, 2.67], [20, 3.33], [30, 4]]}, klf: {g: ['hab'], bp: [[1, 4.33], [5, 5], [10, 5.67], [20, 6]]},
  kmu: {g: ['hab'], bp: [[1, 3], [3, 3.67], [5, 4.33], [10, 5.33], [15, 6]]}, kf1: {g: ['hab'], bp: [[1, 3], [3, 3.67], [5, 4.33], [10, 5.33], [20, 6]]},
  kps: {g: ['hab'], bp: [[1, 2], [5, 2.67], [10, 3.33], [20, 4]]}, kls: {g: ['hab', 'core'], bp: [[5, 1], [10, 1.67], [20, 2.67], [30, 3.33], [60, 5]]},
  kdf: {g: ['hab', 'core'], bp: [[1, 2.33], [3, 3], [5, 3.67], [10, 4.67], [15, 5.67]]}, khh: {g: ['core'], bp: [[15, 1], [30, 2], [60, 3], [90, 4], [120, 5], [180, 6]]},
  kns: {g: ['isq'], bp: [[1, 2], [3, 2.67], [5, 3.33], [8, 4], [12, 5], [20, 6]]}, kgp: {g: ['gemelo'], bp: [[10, 1], [20, 2], [25, 3], [35, 4], [45, 5], [60, 6]]}
};
function rkSkL(v, bp){
  if (!(v > 0)) return 0;
  if (v <= bp[0][0]) return bp[0][1] * v / bp[0][0];
  for (let i = 1; i < bp.length; i++) if (v <= bp[i][0]) { const [v0, l0] = bp[i - 1], [v1, l1] = bp[i]; return l0 + (l1 - l0) * (v - v0) / (v1 - v0); }
  return bp[bp.length - 1][1];
}
/* lo que hace falta para llegar a un nivel (null si esta habilidad no llega) */
function rkSkV(L, bp){
  if (L <= bp[0][1]) return bp[0][0] * L / (bp[0][1] || 1);
  for (let i = 1; i < bp.length; i++) if (L <= bp[i][1] + 1e-9) { const [v0, l0] = bp[i - 1], [v1, l1] = bp[i]; return v0 + (v1 - v0) * (L - l0) / ((l1 - l0) || 1); }
  return null;
}
function rkSkBest(id, since){
  const t = exType(id), out = {v: 0, set: null, w: null};
  for (const {w, e} of exSessions(id)) {
    if (w.start < since) break;
    for (const s of e.sets) { if (s.t === 'w') continue; const v = t === 't' ? +s.s || 0 : +s.r || 0; if (v > out.v) { out.v = v; out.set = s; out.w = w; } }
  }
  return out;
}
const RK_SRC = {pullup: 'dominadas', dips: 'fondos', hlr: 'elevaciones de piernas'};
const rkIdx = L => L >= 6 ? 18 : clamp(Math.floor(L * 3 + 1e-9), 0, 17);
const rkTier = i => Math.min(6, Math.floor(i / 3));
const rkName = i => i >= 18 ? 'Élite' : `${RK_T[rkTier(i)][0]} ${RK_N[i % 3]}`;
const rkCol = i => RK_T[rkTier(i)][3];
const rkFem = () => S.prof.sex === 'm';
/* dónde empieza cada rango, en percentiles de la gente que entrena con pesas:
   Bronce 5 %, Plata 20 %, Oro 50 %, Platino 70 %, Diamante 85 %, Élite 96 % */
const RK_Z = [-2.4, -1.645, -.842, 0, .524, 1.036, 1.751], RK_P = [0, 5, 20, 50, 70, 85, 96];
const rkPhi = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), q = .3989423 * Math.exp(-z * z / 2) * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - q : q; };
const rkZde = L => { if (L >= 6) return RK_Z[6]; const i = Math.max(0, Math.floor(L)); return RK_Z[i] + (RK_Z[i + 1] - RK_Z[i]) * (L - i); };
/* curva de un ejercicio para tu peso y tu sexo. Con más peso corporal se levanta más, pero no en proporción */
function rkThr(key, bw, fem){ const [M, s, F] = RK_C[key], ref = fem ? 60 : 75, k = bw / ref; return RK_REPS[key] ? {m: (fem ? F : M) * Math.pow(k, -.25), s: s + (fem ? .015 : 0)} : {m: (fem ? F : M) * ref * Math.pow(k, .8), s: s + (fem ? .045 : 0)}; }
const rkEn = (T, z) => { const q = Math.max(.12, 1 + T.s * z); return T.m * q * q; };
const rkBounds = T => RK_Z.map(z => rkEn(T, z));
const rkZ = (v, T) => (Math.sqrt(Math.max(0, v) / T.m) - 1) / T.s;
function rkLevel(v, T){
  if (!(v > 0)) return 0; const z = rkZ(v, T); if (z >= RK_Z[6]) return 6;
  for (let i = 5; i >= 0; i--) if (z >= RK_Z[i]) return i + (z - RK_Z[i]) / (RK_Z[i + 1] - RK_Z[i]);
  return 0;
}
const rkValFor = (L, T) => rkEn(T, rkZde(L));
const rkPct = L => clamp(Math.round(rkPhi(rkZde(L)) * 100), 1, 99);
/* rango de un grupo: media de tus mejores ejercicios, y pesan más los que mejor miden ese músculo.
   Una máquina o un ejercicio en el que ayudan otros músculos no bastan por sí solos para pasar de Oro. */
const RK_REF = .7, RK_MIN = .3, RK_TOPE = 4 - 1e-6, RK_TOPE2 = 10 / 3 - 1e-6;
function rkGrupo(list){
  if (!list.some(x => x.w >= RK_MIN)) return {L: null, usa: []}; const ref = list.filter(x => x.w >= RK_REF)[0] || null, usa = [];
  for (const x of list) { if (usa.length >= 3) break; if (ref && x !== ref && x.L < ref.L - 1.5) continue; usa.push(x); } if (ref && !usa.includes(ref)) { usa.pop(); usa.push(ref); }
  const sw = usa.reduce((a, x) => a + x.w, 0); let L = usa.reduce((a, x) => a + x.w * x.L, 0) / sw; const max = Math.max(...usa.map(x => x.w)) >= .5 || usa.length > 1 ? RK_TOPE : RK_TOPE2, tope = !ref && L > max; if (tope) L = max; return {L, usa, tope, solo: !ref};
}
/* mejor serie de los últimos 6 meses: 1RM estimado (con más de 12 repeticiones la cuenta deja de ser fiable, así que valen como 12) */
function rkBest(id, since, bw, mul = 1, abs = false){
  const t = exType(id), out = {v: 0, set: null, w: null, e1: 0};
  for (const {w, e} of exSessions(id)) {
    if (w.start < since) break;
    for (const s of e.sets) {
      if (s.t === 'w') continue;
      const r = +s.r || 0; if (r < 1) continue;
      let v = 0, kg = +s.kg || 0;
      if (t === 'w') { if (!(kg > 0)) continue; v = e1(kg * ladoX(id), Math.min(r, 12)); }
      else if (abs) v = mul * (t === 'as' ? Math.max(0, bw - kg) : bw + kg) * (1 + Math.min(r, 12) / 30);
      else if (t === 'bw') v = mul * (bw + kg) * (1 + r / 30) / bw;
      else if (t === 'as') v = mul * Math.max(0, bw - kg) * (1 + r / 30) / bw;
      if (v > out.v) { out.v = v; out.set = s; out.w = w; }
    }
  }
  return out;
}
function rkCompute(){
  const bw = num(S.prof.kg) || num(lastBw()), fem = rkFem();
  if (!(bw > 30 && bw < 300)) return {nobw: true, groups: [], n: 0};
  const since = Date.now() - 183 * 864e5, G = {};
  for (const id in RK_MAP) {
    const x = LIBM[id]; if (!x) continue;
    const [key, m = 1, fi = .5, gs] = RK_MAP[id], reps = !!RK_REPS[key], abs = !reps && x.t !== 'w';
    const b = rkBest(id, since, bw, reps || abs ? m : 1, abs); if (!(b.v > 0)) continue;
    const T = rkThr(key, bw, fem); if (!reps && !abs) T.m *= m;
    const L = rkLevel(b.v, T), q = gs || {[x.g]: 1};
    for (const g in q) (G[g] = G[g] || []).push({id, L, v: b.v, set: b.set, w: fi * q[g], wo: b.w, T, key, reps, abs, mul: m, t: x.t, otros: q[g] < .75});
  }
  const cal = isCalM();
  for (const id in RK_SK) {
    const x = LIBM[id]; if (!x) continue;
    const {g: gs, bp} = RK_SK[id], b = rkSkBest(id, since); if (!(b.v > 0)) continue;
    const L = rkSkL(b.v, bp);
    for (const g of gs) if (g !== 'hab' || cal) (G[g] = G[g] || []).push({id, L, v: b.v, set: b.set, w: .8, wo: b.w, sk: bp, t: x.t});
  }
  const groups = (cal ? [...RK_G, 'hab'] : RK_G).map(g => { const list = (G[g] || []).sort((a, b) => b.L - a.L); return {g, list, ...rkGrupo(list)}; });
  const have = groups.filter(x => x.L != null);
  return {bw, fem, groups, n: have.length, L: have.length ? have.reduce((a, x) => a + x.L, 0) / have.length : null};
}
function rkSnap(R){ const o = {}; for (const x of R.groups) if (x.L != null) o[x.g] = rkIdx(x.L); if (R.L != null) o.all = rkIdx(R.L); return o; }
/* después de cada entreno: ¿has subido de rango? */
function rkAfter(){
  const R = rkCompute(); if (R.nobw || !R.n) return [];
  const now = rkSnap(R), old = S.rkv === 2 && S.rk && typeof S.rk === 'object' ? S.rk : null, ups = []; S.rkv = 2;
  if (old) for (const g in now) { if (old[g] == null ? g !== 'all' : now[g] > old[g]) ups.push({g, from: old[g] == null ? null : old[g], to: now[g]}); }
  S.rk = now; touchS();
  return ups.sort((a, b) => (a.g === 'all') - (b.g === 'all') || b.to - a.to);
}

/* ----- emblemas ----- */
function rkDefs(){
  if (document.getElementById('rkdefs')) return;
  document.body.insertAdjacentHTML('afterbegin', `<svg id="rkdefs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>${RK_T.map((t, i) => `<linearGradient id="rkg${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t[1]}"/><stop offset=".55" stop-color="${t[3]}"/><stop offset="1" stop-color="${t[2]}"/></linearGradient>`).join('')}<radialGradient id="rkglow"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs></svg>`);
}
const RK_STAR = 'M40 25 L43.5 33.2 L52.4 34 L45.6 39.8 L47.7 48.5 L40 43.9 L32.3 48.5 L34.4 39.8 L27.6 34 L36.5 33.2 Z';
function rkBadge(i, cls = ''){
  const t = rkTier(i), [, , dk] = RK_T[t], el = i >= 18;
  const wings = t >= 5 ? `<path d="M14 20 C4 22 0 30 1 41 C5 36 9 34 14 35 Z M66 20 C76 22 80 30 79 41 C75 36 71 34 66 35 Z" fill="url(#rkg${t})" stroke="${dk}" stroke-width="2"/>` : t >= 3 ? `<path d="M14 26 L5 31 L14 36 Z M66 26 L75 31 L66 36 Z" fill="url(#rkg${t})" stroke="${dk}" stroke-width="2" stroke-linejoin="round"/>` : '';
  const crown = el ? `<path d="M27 6 L29 -5 L35 1 L40 -8 L45 1 L51 -5 L53 6 Z" fill="url(#rkg3)" stroke="#8a5a00" stroke-width="1.8" stroke-linejoin="round"/>` : '';
  const mid = el ? `<path d="${RK_STAR}" fill="#fff" stroke="${dk}" stroke-width="1.5" stroke-linejoin="round"/>` : `<text x="40" y="45" text-anchor="middle" font-family="Outfit,system-ui,sans-serif" font-weight="800" font-size="${i % 3 === 0 ? 17 : 19}" fill="${t === 2 ? '#3a4250' : '#15181d'}" letter-spacing=".5">${RK_N[i % 3]}</text>`;
  return `<svg class="rkb${cls ? ' ' + cls : ''}" viewBox="0 -10 80 84" aria-hidden="true" focusable="false">${wings}${crown}<path d="M40 3 L66 13 V38 C66 53 55 63 40 70 C25 63 14 53 14 38 V13 Z" fill="url(#rkg${t})" stroke="${dk}" stroke-width="2.6" stroke-linejoin="round"/><path d="M40 9.5 L60 17.3 V38 C60 49.5 51.5 57.5 40 63 C28.5 57.5 20 49.5 20 38 V17.3 Z" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="1.6"/><path d="M40 3 L66 13 V22 C55 17 46 16 40 16 C34 16 25 17 14 22 V13 Z" fill="#fff" fill-opacity=".18"/>${mid}</svg>`;
}
const rkProg = L => L >= 6 ? 1 : L * 3 - rkIdx(L);
const rkBar = (L, i) => `<div class="rkbar"><i style="width:${(rkProg(L) * 100).toFixed(1)}%;background:linear-gradient(90deg,${RK_T[rkTier(i)][3]},${RK_T[rkTier(i)][1]})"></i></div>`;
const rkNext = L => { const i = rkIdx(L); return i >= 18 ? '' : `${Math.floor(rkProg(L) * 100)} % hacia ${rkName(i + 1)}`; };
function rkStyle(R){ const st = {}; for (const x of R.groups) if (x.L != null) for (const m of GMUS[x.g] || []) st[m] = rkCol(rkIdx(x.L)); return st; }
const rkWho = R => `${R.fem ? 'una mujer' : 'un hombre'} de ${n1(wTo(R.bw))} ${wU()}`;
function rkSection(){
  rkDefs();
  const R = rkCompute();
  const head = `<div class="cardh"><h2 class="sl">Rangos de fuerza</h2><button class="link" data-a="rkInfo">Cómo funciona</button></div>`;
  if (R.nobw) return `<section class="card rkc" id="rangos">${head}<div class="rkempty">${rkBadge(0, 'dim')}<p>Apunta tu peso corporal y verás tu rango en cada grupo muscular, de Hierro a Élite. Los niveles dependen de lo que pesas.</p></div><div class="btns"><button class="btn sec" data-a="jump" data-t="bwc">Apuntar mi peso</button></div></section>`;
  if (!R.n) return `<section class="card rkc" id="rangos">${head}<div class="rkempty">${rkBadge(0, 'dim')}<p>${isCalM() ? 'Haz algún entreno' : 'Haz algún entreno con peso'} y aquí verás tu rango en cada grupo muscular: Hierro, Bronce, Plata, Oro, Platino, Diamante y Élite.</p></div></section>`;
  if (!S.rk || S.rkv !== 2) { S.rk = rkSnap(R); S.rkv = 2; touchS(); }
  const miss = R.groups.filter(x => x.L == null).map(x => GN[x.g] || x.g);
  const gi = rkIdx(R.L), rows = R.groups.filter(x => x.L != null).map(x => {
    const i = rkIdx(x.L), top = x.usa[0];
    return `<button class="rkrow" data-a="rkOpen" data-g="${x.g}">${rkBadge(i, 'sm')}<span class="rkt"><b>${esc(GN[x.g] || x.g)}</b><small>${esc(exName(top.id))}${x.usa.length > 1 ? ` y ${x.usa.length - 1} más` : ''}</small></span><span class="rkr"><b style="color:${RK_T[rkTier(i)][1]}">${rkName(i)}</b>${rkBar(x.L, i)}</span></button>`;
  }).join('');
  const st = rkStyle(R);
  return `<section class="card rkc" id="rangos">${head}
   <div class="rkmain">${rkBadge(gi, 'big')}<div class="rkmt"><span class="lab">Rango general</span><b class="rkname" style="color:${RK_T[rkTier(gi)][1]}">${rkName(gi)}</b>${rkBar(R.L, gi)}<small class="muted">${gi >= 18 ? 'Lo más alto. Enhorabuena.' : rkNext(R.L)}</small></div><div class="rkmaps">${bodySvg('F', st)}${bodySvg('B', st)}</div></div>
   <div class="rklist">${rows}</div>${miss.length ? `<p class="rkmiss">Sin rango todavía: ${esc(miss.join(', '))}. Haz algún ejercicio ${isCalM() ? '' : 'con peso '}de ${miss.length === 1 ? 'ese grupo' : 'esos grupos'}.</p>` : ''}
   <p class="note">${isCalM() ? `Tus mejores series de los últimos 6 meses, comparadas con otras personas que entrenan y pesan como tú (${esc(rkWho(R))}).` : `Tu 1RM estimado de los últimos 6 meses, comparado con otras personas que entrenan y pesan como tú (${esc(rkWho(R))}).`} <button class="link" data-a="rkProf">Cambiar perfil</button></p></section>`;
}
/* ----- detalle de un grupo ----- */
function rkSugg(x, Lt, bw){
  if (x.sk) { const v = rkSkV(Lt, x.sk); if (v == null) return 'ya estás en lo más alto de esta habilidad; para subir más, prueba una más difícil'; const n = Math.max(1, Math.ceil(v - 1e-9)); return x.t === 't' ? `aguanta ${n} s` : `${plural(n, 'repetición', 'repeticiones')} seguidas`; }
  const need = rkValFor(Lt, x.T), inc = exInc(x.id);
  if (x.abs) {
    const sk = +(x.set && x.set.kg) || 0, r = Math.ceil(30 * (need / (x.mul * (bw + sk)) - 1) - 1e-9);
    return r <= 12 ? `${plural(Math.max(1, r), 'repetición', 'repeticiones')} seguidas${sk > 0 ? ` con ${n1(sk)} kg de lastre` : ''}` : 'añade lastre o pasa a una variante más difícil';
  }
  if (x.reps) {
    const sk = x.t === 'as' ? +(x.set && x.set.kg) || 0 : x.t === 'bw' ? +(x.set && x.set.kg) || 0 : 0;
    const load = (x.t === 'as' ? Math.max(1, bw - sk) : bw + sk) * (x.mul || 1), r = Math.max(1, Math.ceil(30 * (need * bw / load - 1)));
    return x.t === 'as' ? `${plural(r, 'repetición', 'repeticiones')} con ${n1(sk)} kg de ayuda` : sk > 0 ? `${plural(r, 'repetición', 'repeticiones')} con ${n1(sk)} kg de lastre` : `${plural(r, 'repetición', 'repeticiones')} seguidas`;
  }
  const up = (r) => Math.ceil(need / (1 + r / 30) / inc - 1e-9) * inc;
  return `1RM de ${n1(need)} kg: por ejemplo ${n1(up(5))} kg × 5 o ${n1(up(8))} kg × 8`;
}
function rkSheet(g){
  rkDefs();
  openSheet({kind: 'rk', g, render: o => {
    const R = rkCompute(), x = R.groups.find(y => y.g === o.g);
    if (!x || x.L == null) return {h: `<h2>${esc(GN[o.g] || '')}</h2>${xBtn}`, b: '<p class="empty">Aún no hay datos de este grupo.</p>'};
    const i = rkIdx(x.L), top = x.usa.slice().sort((a, b) => b.w - a.w || b.L - a.L)[0], st = {};
    for (const m of GMUS[o.g] || []) st[m] = rkCol(i);
    /* para subir: cuánto tiene que mejorar el ejercicio que más pesa */
    const nextL = i >= 18 ? null : (i + 1) / 3, sw = x.usa.reduce((a, y) => a + y.w, 0), meta = nextL == null ? null : Math.min(6, top.L + (nextL - x.L) * sw / top.w);
    const cuenta = new Set(x.usa), fia = y => y.w >= .85 ? ['Cuenta mucho', 3] : y.w >= .5 ? ['Cuenta', 2] : ['Cuenta poco', 1];
    const row = y => { const j = rkIdx(y.L), [ft, fn] = fia(y); return `<button class="rkex${cuenta.has(y) ? '' : ' no'}" data-a="exOpen" data-id="${esc(y.id)}">${rkBadge(j, 'sm')}<span class="rkt"><b>${esc(exName(y.id))}</b><small>${y.reps || y.sk ? `${esc(fmtSet(y.set, y.t))}` : y.abs ? `${esc(fmtSet(y.set, y.t))} ≈ 1RM de ${n1(y.v)} kg` : `1RM estimado ${n1(y.v)} kg · ${esc(fmtSet(y.set, 'w'))}`} · ${esc(daysAgo(y.wo.start))}</small><small class="rkw w${fn}"><i></i><i></i><i></i>${cuenta.has(y) ? ft : 'No cuenta: tienes otros mejores'}${y.otros && cuenta.has(y) ? ' · ayudan otros músculos' : ''}</small></span><span class="rkr"><b style="color:${RK_T[rkTier(j)][1]}">${rkName(j)}</b><small>top ${100 - rkPct(y.L)} %</small></span></button>`; };
    const lad = [['Hierro', 0], ['Bronce', 1], ['Plata', 2], ['Oro', 3], ['Platino', 4], ['Diamante', 5], ['Élite', 6]];
    const bnd = top.sk ? lad.map(([, k]) => rkSkV(k, top.sk)) : rkBounds(top.T), it = rkTier(rkIdx(top.L));
    const val = v => v == null ? '—' : top.sk ? (top.t === 't' ? `${n0(Math.ceil(v - 1e-9))} s` : `${n0(Math.max(1, Math.ceil(v - 1e-9)))} reps`) : top.reps ? `${n0(Math.max(0, Math.round(30 * (v / (top.mul || 1) - 1))))} reps` : `${n1(Math.round(v * 2) / 2)} kg`;
    return {h: `<div class="shtt"><h2>${esc(GN[o.g] || '')}</h2><p class="muted small">Rango de fuerza</p></div>${xBtn}`,
      b: `<div class="rkhero">${rkBadge(i, 'big pop')}<div class="rkmt"><b class="rkname" style="color:${RK_T[rkTier(i)][1]}">${rkName(i)}</b>${rkBar(x.L, i)}<small class="muted">${i >= 18 ? 'Lo más alto en este grupo.' : rkNext(x.L)}</small></div><div class="rkmaps sm">${bodySvg(pickView(GMUS[o.g]), st, vbFor(o.g))}</div></div>
      <p class="note" style="margin:0">Más fuerte que el ${rkPct(x.L)} % de la gente que entrena con pesas y pesa como tú, más o menos.</p>
      ${x.solo ? `<section class="rkgoal"><h3>${x.tope ? `Tope: ${rkName(i)}` : 'Aún falta información'}</h3><p>Solo tengo máquinas o ejercicios en los que ayudan otros músculos, y ahí se mueven muchos kilos sin que eso diga cuánta fuerza tiene este grupo. Haz también ${esc(RK_BUE[o.g] || 'un ejercicio con peso libre')} para afinar el rango${x.tope ? ' y poder subir más' : ''}.</p></section>` : ''}
      ${nextL != null && !x.tope ? `<section class="rkgoal"><h3>Para subir a ${rkName(i + 1)}</h3><p>En ${esc(exName(top.id))}: ${esc(rkSugg(top, meta, R.bw))}.</p></section>` : ''}
      <section><h3>Lo que cuenta</h3><p class="note" style="margin:0 0 6px">Media de tus mejores ejercicios (hasta 3). Pesan más los que mejor miden este músculo.</p>${x.list.map(row).join('')}</section>
      <section><h3>Escalera en ${esc(exName(top.id))}</h3><table class="rkt2"><tr><th>Rango</th><th>${top.sk ? (top.t === 't' ? 'Segundos' : 'Repeticiones') : top.reps ? 'Repeticiones' : top.abs ? '1RM equivalente' : '1RM'} desde</th></tr>${lad.map(([n, k]) => `<tr class="${it === k ? 'on' : ''}"><td><span class="rkdot" style="background:${RK_T[k][3]}"></span>${n}</td><td>${k === 0 ? `menos de ${val(bnd[1])}` : val(bnd[k])}</td></tr>`).join('')}</table>
      <p class="note">${top.sk ? 'Las habilidades tienen una escala orientativa basada en las progresiones típicas de calistenia.' : top.reps ? 'Repeticiones seguidas con tu peso corporal; el lastre también suma.' + (top.mul && top.mul !== 1 ? ' En esta variante cada repetición cuenta más o menos según lo que cuesta.' : '') : top.abs ? `Cada repetición con tu peso equivale a mover unos ${n0(top.mul * R.bw)} kg. Calculado para ${esc(rkWho(R))}.` : `Calculado para ${esc(rkWho(R))}.`}</p></section>`,
      f: '<button class="btn pri" data-a="shClose">Hecho</button>'};
  }});
}
const RK_BUE = {pecho: 'press banca con barra o con mancuernas', espalda: 'dominadas, remo con barra o jalón al pecho', hombro: 'press militar con barra o con mancuernas', biceps: 'curl con barra o con mancuernas', triceps: 'press francés o extensión de tríceps en polea', cuad: 'sentadilla con barra o búlgara', isq: 'peso muerto rumano o curl femoral', gemelo: 'elevación de gemelos de pie', core: 'crunch en polea o elevaciones de piernas'};
function rkInfoSheet(){
  rkDefs();
  openSheet({kind: 'rkinfo', render: () => ({h: `<h2>Rangos de fuerza</h2>${xBtn}`, b: `
   <div class="rkladder">${[0, 3, 6, 9, 12, 15, 18].map(i => `<span>${rkBadge(i, 'sm')}<small>${RK_T[rkTier(i)][0]}</small></span>`).join('')}</div>
   <p>Cada grupo muscular tiene un rango, como en un videojuego: <b>Hierro, Bronce, Plata, Oro, Platino, Diamante y Élite</b>. Cada rango tiene tres niveles, <b>III, II y I</b>; el I es el más alto.</p>
   <section><h3>Cómo se calcula</h3>
   <ul style="margin:6px 0 0;padding-left:20px"><li>Tomo tu mejor serie de los <b>últimos 6 meses</b> en cada ejercicio y calculo tu 1RM estimado (fórmula de Epley, con 12 repeticiones como máximo).</li>
   <li>Lo comparo con lo que levanta otra gente que entrena, según tu <b>peso</b> y tu <b>sexo</b>. <b>Cada ejercicio tiene su propia escala</b>: 100 kg en una máquina de fondos no valen lo mismo que 100 kg en press banca.</li>
   <li>El rango de un grupo es la <b>media de tus mejores ejercicios</b> (hasta 3). Pesan más los que miden bien ese músculo (barra, mancuernas, dominadas) y menos las máquinas y los ejercicios en los que ayudan otros músculos.</li>
   <li>Solo con máquinas no se pasa de <b>Oro</b>: hace falta otro ejercicio que lo confirme.</li>
   <li>El rango general es la media de tus grupos.</li></ul></section>
   ${isCalM() ? `<section><h3>En calistenia</h3><ul style="margin:6px 0 0;padding-left:20px"><li>Las <b>flexiones, dominadas, dominadas supinas, fondos y sentadillas</b> se comparan con una escala de repeticiones seguidas.</li>
   <li>Las variantes cuentan según lo que cuestan: unas flexiones con rodillas valen menos que unas normales y unas arquero, más. Las repeticiones de <b>Extra</b> no cuentan.</li>
   <li>Las <b>habilidades</b> (pino, front lever, plancha, muscle-up, L-sit…) tienen su propio rango, con una escala orientativa basada en las progresiones típicas.</li></ul></section>` : ''}
   <table class="rkt2"><tr><th>Rango</th><th>Más fuerte que…</th></tr>${RK_T.map((t, i) => `<tr><td><span class="rkdot" style="background:${t[3]}"></span>${t[0]}</td><td>${i ? `el ${RK_P[i]} % de la gente que entrena` : 'estás empezando'}</td></tr>`).join('')}</table>
   <section><h3>Tenlo en cuenta</h3>
   <ul style="margin:6px 0 0;padding-left:20px"><li>Es <b>orientativo</b>. Las máquinas cambian mucho de un gimnasio a otro, así que úsalo para ver tu progreso, no para compararte con nadie.</li>
   <li>Para que salga bien, apunta tu <b>peso corporal</b> y tu <b>sexo</b> en el perfil.</li>
   <li>Las escalas están hechas con estadísticas públicas de gente que apunta sus pesos en apps como Strength Level, que suele ser más fuerte que la media.</li>
   <li>Las series de más de 12 repeticiones cuentan como si fueran de 12, y las de calentamiento no cuentan.</li>
   <li>Si llevas más de 6 meses sin hacer un ejercicio, deja de contar hasta que vuelvas a hacerlo.</li></ul></section>`,
   f: '<button class="btn pri" data-a="shClose">Entendido</button>'})});
}
/* celebración al terminar un entreno */
function rkUpHTML(ups){
  if (!ups || !ups.length) return '';
  return `<section class="rkup"><h3>¡Subes de rango!</h3>${ups.map(u => `<div class="rkuprow">${rkBadge(u.to, 'pop')}<span><b>${u.g === 'all' ? 'Rango general' : esc(GN[u.g] || u.g)}</b><small>${u.from == null ? 'Nuevo rango' : `${rkName(u.from)} →`} <b style="color:${RK_T[rkTier(u.to)][1]}">${rkName(u.to)}</b></small></span></div>`).join('')}</section>`;
}
A.rkOpen = t => rkSheet(t.dataset.g);
A.rkInfo = () => rkInfoSheet();
A.rkProf = () => { go('ajustes'); jumpTo('perfil'); };
SECTIONS.push({t: 'Rangos de fuerza', k: 'rango rangos nivel liga hierro bronce plata oro platino diamante elite fuerza tablas', ic: 'trophy', fn: () => { go('progreso'); jumpTo('rangos'); }});

/* ===== animaciones 3D de los ejercicios =====
   El visor va aparte (m3d.js + m3d.bin) y solo se carga la primera vez que se abre una ficha. */
let anSVG, anScan, anDef, anCap, anErrs, anToggle, anMini, anKey;
{
  /* miniaturas: un solo archivo con todos los ejercicios */
  const MINI = {"cols":13,"rows":21,"ids":["pb","pbi","pce","pmp","pbm","pim","apm","ppm","pic","pdm","pec","cpo","fon","jal","jae","jmu","rsp","rma","ral","rba","rmu","rtb","dom","kdx","kds","kdn","kdg","kde","kbh","doa","kap","kas","kbc","kmu","klt","klf","pul","pmu","pmr","hip","pmi","phm","phq","elm","elq","elp","dpo","fpu","enc","cba","cbz","cma","cmt","cmb","cmi","cpr","cpl","ccu","cby","tcu","tba","tov","tka","teu","pfr","pfm","tfm","tex","sen","smp","gob","hac","pen","pre","prh","gpr","ext","cfs","cft","zan","bul","htb","htm","abd","adu","pgl","gmq","gpi","gse","crm","crp","elc","krt","rab","pla","rpo","kfl","kft","kfi","kfp","kfr","kfa","kfx","kf1","kfe","kfk","khp","kpi","kpl","kpn","ktp","ksq","ksj","kzb","kbu","kps","kns","kpg","kgp","kls","khh","kdf","kpc","kcr","kmt","kbp","kco","cci","w_knees","kcz","w_jj","eli","bic","abk","rem","esc","ski","w_armc","w_armsw","w_catcow","w_thor","w_yt","w_legsw","w_lunge","w_gm","w_calf","w_deadbug","w_wrist","w_scappush","w_incpu","w_bwsq","w_bridge","w_plank","w_scappull","pdb","pip","cpj","aim","pov","fas","jap","jas","rpu","rsb","sup","fwk","arn","elf","paj","pjp","rme","pmm","enb","lmp","roe","cco","csp","cin","cpz","cmu","ptr","tun","pnm","sfr","ssu","sub","isw","zin","pr1","thr","pms","pmd","pm1","ptp","abp","gmb","kbs","pgu","psr","gma","cbi","cri","gir","pal","erp","elt","bdg","cam","jjk","e_pec","e_nin","e_tri","e_del","e_ant","e_cua","e_isq","e_glu","e_pso","e_gem","e_adu","e_cob","e_cue","e_rod","cms","cpa","pan","ppo","trv","jad","rbd","pum","rmp","elu","phd","bel","zmp","cfp","htp","mha","mhe","pdt","rmd","gmp","grt","rtz","tab","ccl","bre","ccv","ptm","pcd","rtp","rud","jup","hre","emq","vik","elk","rpm","efp","tmc","vsq","prv","sis","cfr","ghd","hpi","bmp","gbu","tib","fla","cde","stp"]}, MIX = {}; MINI.ids.forEach((k, i) => { MIX[k] = i; });
  /* ejercicios creados por ti: uno parecido según el grupo y el material */
  const GUESS = {pecho: e => e.eq === 'maq' ? 'ppm' : e.eq === 'pol' ? 'cpo' : e.eq === 'man' ? 'pbm' : 'pb', espalda: e => e.eq === 'pol' ? 'jal' : e.eq === 'man' ? 'rmu' : e.eq === 'bar' ? 'rba' : 'rma',
    hombro: e => e.eq === 'man' ? 'phm' : e.eq === 'pol' ? 'elp' : 'phq', biceps: e => e.eq === 'pol' ? 'cpl' : e.eq === 'bar' ? 'cba' : e.eq === 'maq' ? 'cpr' : 'cma', triceps: e => e.eq === 'pol' ? 'tcu' : e.eq === 'maq' ? 'tex' : 'pfm',
    cuad: e => e.eq === 'maq' ? 'pre' : e.eq === 'man' ? 'gob' : 'sen', isq: e => e.eq === 'bar' ? 'pmr' : 'cfs', gemelo: () => 'gpi', core: () => 'crp', cardio: () => 'cci'};
  const G0 = {...GUESS}, CALQ = ['sue', 'pc', 'bfi', 'par'];
  const cg = (g, f) => { GUESS[g] = e => CALQ.includes(e.eq) ? f(e) : G0[g](e); };
  cg('pecho', e => e.eq === 'par' ? 'fon' : 'kfl'); cg('espalda', e => e.eq === 'bfi' ? 'dom' : 'kap'); cg('hombro', () => 'kfk'); cg('biceps', () => 'kbc');
  cg('triceps', e => e.eq === 'par' ? 'fon' : 'kft'); cg('cuad', () => 'ksq'); cg('isq', () => 'kpg'); cg('core', e => e.eq === 'bfi' ? 'elc' : 'kcr'); cg('cardio', () => 'kbp');
  const keyOf = id => { if (MIX[id] != null) return id; const x = exGet(id); if (!x) return null; if (x.like && MIX[x.like] != null) return x.like; const g = GUESS[x.g]; return g ? g(x) : null; };
  anKey = keyOf;
  const TX = {}; for (const [ks, t] of Object.entries({
    'pb pbi pbm pim pmp pce pre prh': 'Baja en 2 s · empuja en 1 s',
    'ppm pic pdm': 'Empuja en 1 s · vuelve en 2 s',
    'pec cpo adu': 'Cierra en 1 s · abre en 2 s',
    'apm': 'Abre en 2 s · cierra en 1 s',
    'fon sen smp hac pen zan bul gob pmr ksq kzb kbu': 'Baja en 2 s · sube en 1 s',
    'jal jae jmu': 'Tira en 1 s · sube en 2 s',
    'rsp rma ral': 'Tira en 1 s · estira en 2 s',
    'rba rmu rtb': 'Tira en 1 s · baja en 2 s',
    'dom doa kds kdn': 'Sube en 1 s · baja en 2 s hasta estirar',
    'pul tcu tba': 'Baja en 1 s · sube en 2 s',
    'pmu': 'Sube en 1 s · baja controlando',
    'hip elm elq elp cba cbz cma cmt cmb cpr cpl cby ccu cmi ext cft': 'Sube en 1 s · baja en 2 s',
    'pmi phm phq': 'Empuja en 1 s · baja en 2 s',
    'dpo abd': 'Abre en 1 s · cierra en 2 s',
    'fpu': 'Tira en 1 s · vuelve en 2 s',
    'enc': 'Sube 1 s · aguanta 1 s · baja',
    'tka tov tex': 'Estira en 1 s · vuelve en 2 s',
    'teu pfr pfm': 'Estira en 1 s · baja en 2 s',
    'tfm': 'Empuja en 1 s · sube en 2 s',
    'cfs': 'Dobla en 1 s · vuelve en 2 s',
    'htb htm': 'Sube 1 s · aprieta 1 s · baja 2 s',
    'pgl': 'Atrás en 1 s · vuelve en 2 s',
    'gmq': 'Empuja atrás en 1 s · vuelve en 2 s',
    'gpi gse kgp': 'Sube 1 s · aguanta · baja 2 s',
    'gpr': 'Sube de puntillas 1 s · baja 2 s',
    'crm crp': 'Enrolla en 1 s · vuelve en 2 s',
    'elc krt': 'Sube en 1 s · baja en 2 s sin balanceo',
    'rab': 'Avanza en 2 s · vuelve en 1 s',
    'pla': 'Aguanta con el cuerpo recto y respira',
    'rpo': 'Gira en 1 s · vuelve en 2 s',
    'cci eli bic abk ccl bre ccv stp': 'Ritmo constante',
    'rem': 'Piernas, tronco y brazos · vuelve despacio',
    'esc': 'Paso firme y constante',
    'ski': 'Tira con todo el cuerpo · sube despacio',
    'kfl': 'Baja frenando en 2 s · empuja en 1 s',
    'kfi': 'Baja controlando · empuja en 1 s',
    'kfr': 'Rodillas apoyadas · baja frenando y empuja',
    'kfp': 'Pies en alto · baja frenando y empuja',
    'kfa': 'Baja hacia una mano con el otro brazo estirado',
    'kfx': 'Empuja explosivo, despega las manos y aterriza suave',
    'kf1': 'Pies abiertos y la otra mano a la espalda',
    'kft': 'Codos pegados · baja frenando y empuja',
    'kfe': 'Baja en 2 s hasta 90° · empuja sin subir los hombros',
    'kfk': 'Cadera arriba · baja la cabeza por delante de las manos',
    'khp': 'Baja la cabeza al suelo en 2 s y empuja',
    'kpi': 'Brazos estirados y empuja el suelo · aguanta',
    'kpl': 'Brazos estirados, cuerpo recto y aprieta los dedos para equilibrarte',
    'kpn': 'Brazos estirados · lleva los hombros por delante de las manos',
    'ktp': 'Brazos estirados, hombros por delante de las manos · aguanta',
    'kdg': 'La goma te ayuda abajo · sube en 1 s y baja en 2 s',
    'kdx': 'Sube con ayuda del cajón y baja en 4 s',
    'kde w_scappull': 'Brazos estirados: baja los hombros y vuelve despacio',
    'kap kas': 'Pecho a la barra en 1 s · baja en 2 s',
    'kbc': 'Dobla solo los codos · frente a la barra',
    'kmu': 'Tira explosivo, pasa el pecho por encima y empuja',
    'klt': 'Rodillas al pecho, espalda horizontal y brazos estirados',
    'klf': 'Cuerpo recto y horizontal, brazos estirados · aguanta',
    'kbh': 'Cuelga relajado y respira',
    'ksj': 'Baja, salta lo más alto que puedas y aterriza suave',
    'kps': 'Baja en 2 s sobre una pierna · la otra, estirada delante',
    'kns': 'Déjate caer recto lo más despacio que puedas',
    'kpg': 'Sube 1 s · aprieta · baja 2 s',
    'kls': 'Brazos estirados, hombros abajo y piernas rectas · aguanta',
    'khh': 'Zona lumbar pegada al suelo, hombros y piernas arriba',
    'kdf': 'Cuerpo recto · baja en 3 s apoyado en la parte alta de la espalda',
    'kpc': 'Codo bajo el hombro y cadera arriba · aguanta',
    'kcr': 'Despega los hombros en 1 s · baja despacio',
    'kmt': 'A buen ritmo, con la cadera baja',
    'kbp': 'Abajo, pies atrás, pies dentro y salta',
    'kco': 'Ritmo cómodo, pasos cortos y ligeros',
    'kcz': 'Saltos cortos sobre las puntas · gira con las muñecas',
    'w_jj': 'A buen ritmo',
    'w_knees': 'Rodillas a la altura de la cadera',
    'w_armc': 'Brazos estirados, de pequeño a grande',
    'w_armsw': 'Abre y cierra con soltura',
    'w_catcow': 'Despacio, siguiendo la respiración',
    'w_thor': 'Gira el tronco y mira tu mano',
    'w_yt': 'Sube en Y y aprieta las escápulas',
    'w_legsw': 'Suelto y controlado',
    'w_lunge': 'Alterna piernas · baja controlando',
    'w_gm': 'Cadera atrás despacio · sube apretando glúteos',
    'w_calf': 'Sube, aguanta un segundo y baja despacio',
    'w_deadbug': 'Brazo y pierna contrarios, sin despegar la espalda',
    'w_wrist': 'Balancéate suave sobre las muñecas',
    'w_scappush': 'Brazos estirados: junta y separa las escápulas'
  })) for (const k of ks.split(' ')) TX[k] = t;
  /* verbo de la fase en que trabaja el músculo | verbo de la vuelta */
  const VERB = {}; for (const [ks, t] of Object.entries({
    'ptm vik vsq prv': 'Empuja|Baja', 'pcd': 'Cierra|Abre', 'rtp rud': 'Tira|Estira', 'jup': 'Baja|Sube', 'hre emq elk rpm efp sis ghd bmp gbu fla': 'Sube|Baja', 'tmc': 'Estira|Vuelve', 'cfr': 'Dobla|Estira', 'hpi': 'Empuja|Vuelve', 'tib': 'Tira|Vuelve', 'cde': 'Enrolla|Baja', 'pan phd ppo': 'Empuja|Vuelve', 'trv jad pum': 'Baja|Sube', 'rbd rmp': 'Tira|Estira', 'elu cms cpa bel zmp htp pdt rmd gmp': 'Sube|Baja', 'cfp': 'Dobla|Estira', 'mha': 'Abre|Vuelve', 'mhe': 'Atrás|Vuelve', 'grt': 'Empuja|Vuelve', 'rtz': 'Gira|Vuelve', 'tab': 'Encoge|Vuelve',
    'pb pbi pce pmp pbm pim pmi phm phq pre prh kfl kfi kfr kfp kft kf1 kfe kfk khp': 'Empuja|Baja',
    'ppm pic pdm tfm gmq': 'Empuja|Vuelve',
    'pdb pip arn pmm lmp pr1': 'Empuja|Baja', 'aim': 'Cierra|Abre', 'cpj pov fas sup elf paj rme enb cco csp cin cpz cmu sfr ssu sub thr pms pmd pm1 gmb kbs pgu psr gma erp elt': 'Sube|Baja',
    'jap jas': 'Tira|Sube', 'rpu': 'Tira|Estira', 'rsb': 'Tira|Baja', 'pjp abp': 'Abre|Vuelve', 'roe': 'Gira|Vuelve', 'ptr tun pnm pal': 'Estira|Vuelve', 'ptp': 'Empuja|Vuelve', 'cri': 'Enrolla|Vuelve',
    'pec cpo apm adu': 'Cierra|Abre',
    'dpo abd': 'Abre|Cierra',
    'fon dom doa kds kdn kdg kdx pmu hip elm elq elp enc cba cbz cma cmt cmb cmi cpr cpl cby ccu sen smp hac pen gob zan bul ksq kzb kbu kps ext cft pmr htb htm kpg gpi gse gpr kgp elc krt kns kdf kcr rtbx w_yt w_calf w_gm': 'Sube|Baja',
    'jal jae jmu': 'Tira|Sube',
    'rsp rma ral': 'Tira|Estira',
    'rba rmu rtb kap kas': 'Tira|Baja',
    'fpu ski rem': 'Tira|Vuelve',
    'pul': 'Baja|Sube',
    'tcu tba tka tov teu tex pfr pfm': 'Estira|Vuelve',
    'cfs kbc': 'Dobla|Vuelve',
    'pgl': 'Atrás|Vuelve',
    'crm crp': 'Enrolla|Vuelve',
    'rab': 'Vuelve|Avanza',
    'rpo': 'Gira|Vuelve',
    'kmu': 'Sube|Vuelve',
    'kde w_scappull': 'Hombros abajo|Vuelve',
    'w_scappush': 'Separa las escápulas|Júntalas',
    'w_catcow': 'Redondea|Arquea',
    'w_thor': 'Abre y mira arriba|Pasa por debajo'
  })) for (const k of ks.split(' ')) VERB[k] = t.split('|');
  anDef = id => { const k = keyOf(id); return k ? {key: k} : null; };
  anCap = id => TX[keyOf(id)] || '';
  /* ----- errores comunes ----- */
  const E = {
    ptm: ['Colocarse muy arriba o muy abajo en el banco.', 'Despegar el culo del banco.', 'Doblar las muñecas hacia atrás.'],
    pcd: ['Empujar con las manos.', 'Subir los hombros hacia las orejas.', 'Abrir demasiado y forzar el hombro.'],
    rtp: ['Despegar el pecho para subir más peso.', 'Tirar encogiendo los hombros.', 'Bajar de golpe.'],
    rud: ['Girar todo el tronco para ayudarse.', 'Redondear la espalda.', 'Tirar con el bíceps en vez de con el codo.'],
    jup: ['Echarse a un lado para bajar el peso.', 'Encoger el hombro.', 'Tirar solo con la mano.'],
    hre: ['Coger impulso con un balanceo.', 'Subir mucho y arquear la zona lumbar.', 'Dejar caer las piernas.'],
    emq: ['Doblar los codos.', 'Girar los hombros en círculos.', 'Hacer rebotes con mucho peso.'],
    vik: ['Arquear la espalda al empujar.', 'Ayudarse con las piernas sin querer.', 'Abrir mucho los codos.'],
    elk: ['Subir los hombros hacia las orejas.', 'Balancear el cuerpo.', 'Empujar con las manos.'],
    rpm: ['Agarrar muy estrecho.', 'Subir los codos por encima del hombro.', 'Echar el cuerpo hacia atrás.'],
    efp: ['Coger impulso con la espalda.', 'Subir por encima de la cabeza.', 'Doblar mucho los codos.'],
    tmc: ['Abrir los codos.', 'Arquear la espalda.', 'Recortar el estiramiento de atrás.'],
    vsq: ['Levantar los talones.', 'Juntar las rodillas al subir.', 'Despegar la zona lumbar del respaldo.'],
    prv: ['Bajar tanto que se levante la zona lumbar.', 'Bloquear las rodillas arriba.', 'Poner los pies muy cerca del borde.'],
    sis: ['Inclinar mucho el tronco hacia delante.', 'Bajar de golpe.', 'Hacerla si te duelen las rodillas.'],
    cfr: ['Levantar la cadera al doblar la rodilla.', 'Dar tirones.', 'Dejar caer el rodillo.'],
    ghd: ['Doblar la cadera para subir.', 'Dejarse caer.', 'Arquear la espalda.'],
    hpi: ['Arquear la espalda al final.', 'Empujar con los brazos.', 'Doblar demasiado las rodillas.'],
    bmp: ['Poner el pie de delante muy cerca.', 'Empujar con la pierna de atrás.', 'Dejar que la rodilla se vaya hacia dentro.'],
    gbu: ['Doblar las rodillas para ayudarse.', 'Hacer rebotes abajo.', 'Recortar la subida.'],
    tib: ['Mover toda la pierna.', 'Ir demasiado rápido.', 'Cargar mucho el primer día.'],
    fla: ['Girar el tronco.', 'Bajar muy rápido.', 'Apoyar la barriga en vez de la cadera.'],
    cde: ['Subir con la espalda recta y a tirones.', 'Tirar del cuello con las manos.', 'Dejarse caer.'],
    stp: ['Cargar el peso en los brazos.', 'Ir de puntillas todo el rato.', 'Encorvar la espalda.'],
    pan: ['Despegar los hombros del respaldo al empujar.', 'Subir los codos a la altura de los hombros.', 'Soltar el peso de golpe en la vuelta.'],
    ppo: ['Inclinarse mucho hacia delante y empujar con el peso del cuerpo.', 'Llevar los codos por detrás de la espalda.', 'Dejar que el cable tire de los hombros al volver.'],
    trv: ['Balancear el tronco hacia atrás.', 'Tirar solo con las manos y los bíceps.', 'No estirar arriba del todo.'],
    jad: ['Encoger los hombros al tirar.', 'Recortar el recorrido por cargar demasiado.', 'Dejar que las palancas suban de golpe.'],
    rbd: ['Despegar el pecho para ayudarse.', 'Subir los hombros hacia las orejas.', 'Doblar las muñecas al tirar.'],
    pum: ['Tirar de la barra con las manos.', 'Arquear la espalda para bajar más peso.', 'Subir más de lo que permite tu hombro.'],
    rmp: ['Redondear la espalda.', 'Incorporarse para subir la barra.', 'Colocarse lejos de la barra.'],
    elu: ['Echarse muy atrás al final.', 'Hacerlo rápido o a tirones.', 'Cargar mucho peso el primer día.'],
    phd: ['Arquear la zona lumbar.', 'Empezar con los agarres por debajo de los hombros si te molesta.', 'Bloquear los codos de golpe.'],
    cms: ['Adelantar los codos al subir.', 'Despegar la espalda del respaldo.', 'No estirar los brazos abajo.'],
    cpa: ['Bajar los codos al tirar.', 'Ayudarse con el tronco.', 'Poner demasiado peso y perder la posición.'],
    bel: ['Tirar de los agarres para subir.', 'Inclinar mucho el tronco.', 'Meter las rodillas hacia dentro.'],
    zmp: ['Dar un paso demasiado corto.', 'Empujar con la pierna de atrás.', 'Meter la rodilla de delante hacia dentro.'],
    cfp: ['Separar el muslo del apoyo.', 'Arquear la espalda.', 'Dejar caer el peso.'],
    htp: ['Arquear la zona lumbar arriba.', 'Poner los pies muy lejos o muy cerca.', 'Empujar con las puntas de los pies.'],
    mha: ['Inclinarse hacia el lado contrario.', 'Girar la punta del pie hacia arriba.', 'Hacer el movimiento con impulso.'],
    mhe: ['Arquear la zona lumbar para llegar más atrás.', 'Volver sin controlar.', 'Cargar tanto que se mueva todo el cuerpo.'],
    pdt: ['Redondear la espalda al arrancar.', 'Subir la cadera antes que el pecho.', 'Echarse hacia atrás arriba.'],
    rmd: ['Redondear la espalda para bajar más.', 'Doblar mucho las rodillas.', 'Separarse de la barra.'],
    gmp: ['Rebotar abajo.', 'Doblar las rodillas.', 'Hacer medio recorrido.'],
    grt: ['Empujar con los muslos.', 'Bloquear las rodillas a la fuerza.', 'Hacer repeticiones cortas y rápidas.'],
    rtz: ['Girar con los brazos.', 'Usar mucho peso o ir rápido.', 'Pasar del punto en el que notas tirón en la espalda.'],
    tab: ['Tirar con los brazos.', 'Mover solo las piernas.', 'Volver de golpe.'],
    ccl: ['Sillín demasiado bajo.', 'Pedalear sin resistencia.', 'Cargar el peso en las manos.'],
    bre: ['Asiento muy lejos o muy cerca.', 'Hacer fuerza con las manos.', 'Ir siempre al mismo ritmo cómodo.'],
    ccv: ['Dar zancadas muy largas.', 'Agarrarse a los lados mientras corres.', 'Bajarse con la cinta en marcha.'],
    eli: ['Ponerte de puntillas todo el rato.', 'Echar todo el peso en las manetas.', 'Ir muy rápido sin nada de resistencia.'],
    bic: ['Sillín demasiado bajo: carga las rodillas.', 'Balancear la cadera al pedalear.', 'Encoger los hombros hacia las orejas.'],
    esc: ['Colgarte de las barandillas: haces la mitad del trabajo.', 'Subir solo con la punta del pie.', 'Encorvarte hacia delante.'],
    abk: ['Salir a tope y quedarte sin aire en 20 segundos.', 'Mover solo las piernas.', 'Encorvar la espalda.'],
    ski: ['Tirar solo con los brazos.', 'Hacer una sentadilla en vez de doblar la cadera.', 'Redondear la espalda al bajar.'],
    pdb: ['Rebotar la barra en el pecho.', 'Bajarla hacia el cuello.', 'Cargar mucho sin nadie que te ayude.'],
    pip: ['Banco demasiado vertical: trabaja más el hombro que el pecho.', 'Colocar mal el banco y que la barra caiga hacia el cuello.', 'Despegar los hombros del banco al empujar.'],
    cpj: ['Doblar y estirar los codos: el ángulo no cambia.', 'Subir los hombros hacia las orejas.', 'Echar el cuerpo hacia atrás para ayudarte.'],
    aim: ['Estirar los codos del todo.', 'Bajar más de lo que aguanta el hombro.', 'Usar tanto peso que acaba siendo un press.'],
    pov: ['Doblar mucho los codos: pasa a ser un ejercicio de tríceps.', 'Arquear la zona lumbar.', 'No comprobar que la mancuerna está bien cerrada.'],
    fas: ['Bajar solo un poco.', 'Encoger los hombros abajo.', 'Bajarte de la plataforma de golpe al acabar.'],
    jap: ['Tirar por detrás de la nuca.', 'Echarte muy atrás para mover más peso.', 'Tirar solo con los brazos: empieza bajando los hombros.'],
    jas: ['Balancear el tronco.', 'Cortar el recorrido arriba.', 'Doblar las muñecas al tirar.'],
    rpu: ['Girar el cuerpo para ayudarte.', 'Encoger el hombro al tirar.', 'Soltar la vuelta de golpe.'],
    rsb: ['Despegar el pecho del banco.', 'Subir los hombros hacia las orejas.', 'Dejar caer las mancuernas.'],
    sup: ['Subir de un tirón.', 'Doblar el cuello hacia atrás: mira al suelo.', 'Aguantar la respiración.'],
    fwk: ['Encorvarte o inclinarte hacia un lado.', 'Dar zancadas largas.', 'Soltar las mancuernas sin agacharte.'],
    arn: ['Girar las manos de golpe al final.', 'Arquear la zona lumbar.', 'Chocar las mancuernas arriba.'],
    elf: ['Coger impulso con la espalda.', 'Subir muy por encima de los hombros.', 'Encoger el trapecio.'],
    paj: ['Subir el tronco en cada repetición.', 'Tirar con la espalda en vez de abrir los brazos.', 'Usar demasiado peso.'],
    pjp: ['Doblar los codos y convertirlo en un remo.', 'Echar el cuerpo hacia atrás.', 'Subir los hombros.'],
    rme: ['Agarre muy estrecho: molesta en el hombro.', 'Subir los codos por encima de los hombros.', 'Coger impulso con las piernas.'],
    pmm: ['Bajar la barra por detrás de la nuca.', 'Arquear la zona lumbar.', 'Banco demasiado lejos de la barra.'],
    enb: ['Mover los hombros en círculos.', 'Doblar los codos.', 'Echar la cabeza hacia delante.'],
    lmp: ['Girar el tronco al empujar.', 'Arquear la espalda.', 'No fijar bien el extremo de la barra.'],
    roe: ['Separar el codo del cuerpo.', 'Girar el tronco.', 'Poner demasiado peso.'],
    cco: ['Separar el codo del muslo.', 'Ayudarte con el tronco.', 'Bajar a medias.'],
    csp: ['Echar los codos hacia atrás.', 'Despegar el pecho del banco.', 'Balancear el peso.'],
    cin: ['Doblar las muñecas.', 'Abrir los codos.', 'Balancearte.'],
    cpz: ['Despegar los codos.', 'Dejar caer la barra abajo.', 'Levantar los hombros para ayudarte.'],
    cmu: ['Levantar los antebrazos de los muslos.', 'Hacerlo rápido.', 'Usar demasiado peso.'],
    ptr: ['Bajar el codo al estirar.', 'Balancear la mancuerna.', 'Girar el tronco.'],
    tun: ['Separar el codo del cuerpo.', 'Echarte encima de la polea para empujar.', 'Cortar el recorrido.'],
    pnm: ['Abrir los codos hacia los lados.', 'Arquear la zona lumbar.', 'Bajar sin control y golpearte la nuca.'],
    sfr: ['Dejar caer los codos: la barra se va hacia delante.', 'Redondear la espalda.', 'Despegar los talones.'],
    ssu: ['Meter las rodillas hacia dentro.', 'Inclinar el tronco hacia delante.', 'Abrir tanto los pies que no puedes bajar.'],
    sub: ['Impulsarte con la pierna de abajo.', 'Cajón demasiado alto.', 'Dejarte caer al bajar.'],
    isw: ['Quedarte demasiado arriba.', 'Apoyar las manos en los muslos.', 'Aguantar la respiración.'],
    zin: ['Paso demasiado corto.', 'Meter la rodilla de delante hacia dentro.', 'Golpear el suelo con la rodilla.'],
    pr1: ['Torcer la cadera.', 'Meter la rodilla hacia dentro.', 'Despegar la zona lumbar del respaldo.'],
    thr: ['Empujar antes de terminar de subir.', 'Despegar los talones.', 'Arquear la espalda arriba.'],
    pms: ['Meter las rodillas hacia dentro.', 'Redondear la espalda.', 'Subir la cadera antes que los hombros.'],
    pmd: ['Redondear la espalda.', 'Doblar mucho las rodillas: no es una sentadilla.', 'Separar las mancuernas de las piernas.'],
    pm1: ['Girar la cadera hacia fuera.', 'Redondear la espalda.', 'Bajar rápido y perder el equilibrio.'],
    ptp: ['Tirar con los brazos.', 'Convertirlo en una sentadilla.', 'Arquear la espalda al terminar.'],
    abp: ['Inclinar el cuerpo hacia el otro lado.', 'Girar la punta del pie hacia arriba.', 'Balancear la pierna.'],
    gmb: ['Redondear la espalda.', 'Poner peso antes de dominar el gesto.', 'Bajar más de lo que te deja la parte de atrás del muslo.'],
    kbs: ['Levantar la pesa con los brazos.', 'Convertirlo en una sentadilla.', 'Redondear la espalda abajo.'],
    pgu: ['Dejar caer un lado de la cadera.', 'Arquear la zona lumbar.', 'Empujar con la punta del pie.'],
    psr: ['Arquear la zona lumbar para subir más.', 'Girar la cadera.', 'Hacerlo con impulso.'],
    gma: ['Recorrido corto.', 'Rebotar abajo.', 'Doblar las rodillas.'],
    cbi: ['Tirar de la cabeza con las manos.', 'Ir demasiado rápido.', 'Despegar la zona lumbar del suelo.'],
    cri: ['Coger impulso con las piernas.', 'Empujar con los brazos.', 'Bajar de golpe.'],
    gir: ['Mover solo los brazos.', 'Encorvar la espalda.', 'Ir tan rápido que pierdes la postura.'],
    pal: ['Dejar que el tronco gire.', 'Encoger los hombros.', 'Ponerte demasiado cerca de la polea.'],
    erp: ['Balancear las piernas.', 'Encoger los hombros.', 'Subir solo los muslos: al final, redondea la zona lumbar.'],
    elt: ['Despegar la zona lumbar al bajar.', 'Dejar caer las piernas.', 'Subir con impulso.'],
    bdg: ['Despegar la zona lumbar.', 'Ir deprisa.', 'Aguantar la respiración.'],
    cam: ['Agarrarte a las barras: gastas bastante menos.', 'Empezar con demasiada inclinación.', 'Encorvarte hacia delante.'],
    jjk: ['Caer con los talones.', 'Subir los brazos a medias.', 'Empezar a tope sin calentar.'],
    pb: ['Rebotar la barra en el pecho.', 'Despegar los glúteos del banco al empujar.', 'Abrir los codos en cruz, a 90°: castiga el hombro.'],
    pbi: ['Poner el banco demasiado vertical: trabaja más el hombro que el pecho.', 'Bajar la barra al cuello en vez de a la parte alta del pecho.', 'Arquear tanto la espalda que el banco deja de ser inclinado.'],
    pbm: ['Chocar las mancuernas arriba y perder la tensión.', 'Bajar sin control y con los codos en cruz.', 'Despegar los hombros del banco al final.'],
    pim: ['Banco demasiado vertical: se lo lleva el hombro.', 'Bajar las mancuernas demasiado abiertas.', 'Rebotar abajo en vez de controlar.'],
    ppm: ['Asiento mal ajustado: los agarres deben quedar a media altura del pecho.', 'Despegar la espalda del respaldo al empujar.', 'Bloquear los codos de golpe al final.'],
    pic: ['Asiento demasiado alto: los agarres deben salir a la altura de la parte alta del pecho.', 'Subir los hombros hacia las orejas.', 'Soltar el peso de golpe en la bajada.'],
    pdm: ['Despegar la espalda del respaldo.', 'Bloquear los codos de golpe.', 'Dejar caer el peso en la vuelta.'],
    pmp: ['Barra mal colocada: debe bajar a la mitad del pecho, no al cuello.', 'Olvidar ajustar los seguros.', 'Rebotar la barra en el pecho.'],
    pec: ['Asiento muy bajo: los hombros se van hacia delante.', 'Estirar del todo los codos: carga la articulación.', 'Abrir demasiado en la vuelta y perder el control.'],
    cpo: ['Doblar y estirar los codos: se convierte en un press.', 'Inclinarse demasiado hacia delante.', 'Volver rápido sin controlar el estiramiento.'],
    apm: ['Bajar demasiado y forzar el hombro.', 'Doblar y estirar los codos en cada repetición.', 'Usar tanto peso que se convierte en un press.'],
    fon: ['Bajar demasiado y forzar el hombro.', 'Subir los hombros hacia las orejas.', 'Bloquear los codos de golpe arriba.'],
    jal: ['Tirar con los brazos en vez de llevar los codos hacia abajo.', 'Echarse muy atrás y balancearse.', 'Bajar la barra por detrás de la nuca.'],
    jae: ['Balancear el tronco para mover más peso.', 'Subir los hombros al volver.', 'No estirar del todo arriba.'],
    jmu: ['Girar el tronco al tirar.', 'Llevar el codo hacia atrás en vez de hacia la cadera.', 'Soltar el peso de golpe.'],
    rsp: ['Balancear el tronco adelante y atrás.', 'Tirar solo con los bíceps, sin juntar las escápulas.', 'Redondear la espalda al estirar.'],
    rma: ['Despegar el pecho del apoyo.', 'Subir los hombros hacia las orejas.', 'Recorrido corto: estira del todo en cada repetición.'],
    ral: ['Despegar el pecho del apoyo.', 'Tirar solo con los brazos.', 'Soltar el peso de golpe arriba.'],
    rba: ['Redondear la espalda.', 'Incorporarte en cada repetición para coger impulso.', 'Llevar la barra al pecho en vez de hacia el ombligo.'],
    rmu: ['Girar el tronco para subir la mancuerna.', 'Tirar hacia el hombro en vez de hacia la cadera.', 'Redondear la espalda.'],
    rtb: ['Despegar el pecho del soporte.', 'Ayudarte con las piernas.', 'No bajar hasta estirar la espalda.'],
    dom: ['Medias repeticiones: baja hasta estirar los brazos.', 'Balancearte o patalear para subir.', 'Subir los hombros hacia las orejas abajo.'],
    doa: ['Poner demasiada ayuda y no ir quitándola.', 'Medias repeticiones.', 'Bajar de golpe.'],
    pul: ['Doblar los codos: se convierte en un jalón.', 'Mover el tronco para bajar la barra.', 'Subir rápido sin notar el estiramiento.'],
    pmu: ['Redondear la espalda.', 'Separar la barra de las piernas.', 'Tirar con la espalda antes que con las piernas.'],
    hip: ['Subir de más y arquear la zona lumbar.', 'Hacerlo con impulso.', 'Redondear la espalda al bajar con peso.'],
    pmi: ['Arquear la zona lumbar para empujar.', 'Sacar la barra hacia delante en vez de subirla recta.', 'No apretar abdomen y glúteos.'],
    phm: ['Arquear la espalda.', 'Chocar las mancuernas arriba.', 'Bajar poco: lleva las manos a la altura de las orejas.'],
    phq: ['Asiento mal ajustado: los agarres deben quedar a la altura de los hombros.', 'Despegar la espalda del respaldo.', 'Bloquear los codos de golpe.'],
    elm: ['Balancear el cuerpo para subir las mancuernas.', 'Subir por encima de los hombros y encogerlos.', 'Usar tanto peso que doblas mucho los codos.'],
    elq: ['Subir los hombros hacia las orejas.', 'Subir con impulso.', 'Bajar de golpe.'],
    elp: ['Girar el tronco al subir.', 'Subir por encima del hombro.', 'Soltar el peso en la bajada.'],
    dpo: ['Juntar mucho las escápulas: aquí trabaja el deltoides posterior, no la espalda.', 'Subir los hombros.', 'Usar impulso.'],
    fpu: ['Tirar con los codos bajos.', 'Echarte hacia atrás.', 'Usar tanto peso que pierdes la rotación.'],
    enc: ['Girar los hombros en círculo.', 'Doblar los codos para ayudarte.', 'Recorrido corto.'],
    cba: ['Balancear el tronco para subir.', 'Adelantar los codos al subir.', 'Bajar de golpe sin estirar del todo.'],
    cmt: ['Balancear el tronco.', 'Separar los codos del cuerpo.', 'Girar las muñecas: mantén el agarre neutro.'],
    cpr: ['Despegar los brazos del apoyo.', 'No estirar del todo al bajar.', 'Levantar los hombros al subir.'],
    cpl: ['Echarte atrás para subir.', 'Adelantar los codos.', 'Soltar el peso de golpe.'],
    cby: ['Adelantar el codo: debe quedar por detrás del cuerpo.', 'Girar el tronco.', 'No estirar del todo atrás.'],
    cmi: ['Despegar la espalda del banco.', 'Adelantar los codos al subir.', 'Bajar de golpe.'],
    tcu: ['Separar los codos del cuerpo.', 'Echar el cuerpo encima del peso.', 'Subir las manos por encima del pecho al volver.'],
    tka: ['Mover el hombro en vez de solo el codo.', 'Girar el tronco.', 'No estirar del todo.'],
    tov: ['Abrir los codos hacia fuera.', 'Arquear la zona lumbar.', 'Recorrido corto.'],
    teu: ['Abrir el codo hacia fuera.', 'Arquear la espalda.', 'Bajar de golpe detrás de la cabeza.'],
    pfr: ['Abrir los codos.', 'Mover los hombros: solo se mueve el codo.', 'Bajar sin control hacia la cara.'],
    tfm: ['Echar el cuerpo hacia delante.', 'Subir los hombros.', 'Bloquear los codos de golpe.'],
    tex: ['Despegar los brazos del apoyo.', 'Soltar el peso de golpe.', 'Recorrido corto.'],
    pce: ['Agarre demasiado estrecho: castiga las muñecas.', 'Abrir los codos.', 'Rebotar en el pecho.'],
    sen: ['Despegar los talones del suelo.', 'Meter las rodillas hacia dentro.', 'Redondear la espalda abajo.'],
    smp: ['Pies mal colocados: ajústalos para bajar cómodo.', 'Meter las rodillas hacia dentro.', 'Rebotar abajo.'],
    hac: ['Despegar la espalda o los talones.', 'Meter las rodillas hacia dentro.', 'Bloquear las rodillas de golpe arriba.'],
    pre: ['Despegar la zona lumbar del respaldo al bajar.', 'Bloquear las rodillas de golpe.', 'Meter las rodillas hacia dentro.'],
    ext: ['Subir con impulso y dejar caer el peso.', 'Despegar el culo del asiento.', 'Eje de la máquina lejos de la rodilla.'],
    zan: ['Paso demasiado corto: la rodilla se va muy adelante.', 'Meter la rodilla hacia dentro.', 'Inclinar el tronco hacia delante.'],
    bul: ['Pie de delante demasiado cerca del banco.', 'Meter la rodilla hacia dentro.', 'Empujar con la pierna de atrás.'],
    gob: ['Despegar los talones.', 'Redondear la espalda.', 'Meter las rodillas hacia dentro.'],
    cft: ['Levantar la cadera del banco.', 'Subir con impulso.', 'Soltar el peso de golpe al bajar.'],
    cfs: ['Rodillas lejos del eje de la máquina.', 'Despegar la espalda del respaldo.', 'No estirar del todo al volver.'],
    pmr: ['Redondear la espalda.', 'Doblar mucho las rodillas: se convierte en un peso muerto normal.', 'Separar la barra de las piernas.'],
    htb: ['Arquear la zona lumbar arriba en vez de apretar los glúteos.', 'Pies demasiado lejos: trabajan más los isquios.', 'Empujar con las puntas en vez de con los talones.'],
    abd: ['Hacerlo con impulso.', 'Despegar la espalda del respaldo.', 'Soltar el peso de golpe al volver.'],
    pgl: ['Arquear la zona lumbar al llevar la pierna atrás.', 'Girar la cadera.', 'Hacerlo con impulso.'],
    gpi: ['Recorrido corto: baja el talón del todo.', 'Rebotar abajo.', 'Doblar las rodillas para ayudarte.'],
    crm: ['Tirar con los brazos en vez de con el abdomen.', 'Mover la cadera en vez de enrollar la espalda.', 'Hacerlo deprisa.'],
    elc: ['Balancearte.', 'Subir las piernas con impulso.', 'Bajar de golpe.'],
    rab: ['Hundir la zona lumbar.', 'Ir más lejos de lo que puedes controlar.', 'Subir la cadera primero al volver.'],
    pla: ['Hundir la cadera.', 'Subir el culo demasiado.', 'Aguantar la respiración.'],
    rpo: ['Girar solo con los brazos.', 'Doblar los codos.', 'Hacerlo deprisa.'],
    cci: ['Agarrarte a las barras.', 'Correr encorvado con mucha inclinación.'], eli: ['Apoyarte en los brazos.', 'Encorvarte.'], bic: ['Sillín mal ajustado: abajo la rodilla debe quedar casi estirada.', 'Rebotar en el sillín.'],
    rem: ['Tirar con los brazos antes que con las piernas.', 'Encorvar la espalda.', 'Volver demasiado rápido.'], esc: ['Apoyarte en las barras.', 'Dar pasos cortos.'], abk: ['Encorvarte.', 'Usar solo las piernas.'], ski: ['Tirar solo con los brazos.', 'Redondear la espalda.'],
    kfl: ['Hundir la cadera o subir el culo: el cuerpo, recto.', 'Abrir los codos en cruz, a 90°.', 'Bajar solo un poco: lleva el pecho casi al suelo.'],
    kfi: ['Hundir la cadera.', 'Bajar solo la cabeza en vez del pecho.', 'Abrir los codos en cruz.'],
    kfr: ['Doblar la cadera: el cuerpo, recto de las rodillas a la cabeza.', 'Bajar solo un poco.', 'Abrir los codos en cruz.'],
    kfp: ['Hundir la cadera y cargar la zona lumbar.', 'Poner los pies tan altos que pierdes la técnica.', 'Abrir los codos en cruz.'],
    kfa: ['Doblar los dos brazos por igual: el de fuera, estirado.', 'Girar la cadera hacia un lado.', 'Bajar solo un poco.'],
    kfx: ['Aterrizar con los codos bloqueados.', 'Hundir la cadera al despegar.', 'Hacerlas cansado: la explosividad pide frescura.'],
    kf1: ['Pies juntos: ábrelos para tener equilibrio.', 'Girar tanto el tronco que la cadera se cae.', 'Bajar solo un poco.'],
    kft: ['Abrir los codos hacia fuera: pégalos al cuerpo.', 'Hundir la cadera.', 'Manos tan juntas que te duelen las muñecas.'],
    kfe: ['Bajar demasiado y forzar el hombro.', 'Subir los hombros hacia las orejas.', 'Alejar el cuerpo del banco.'],
    kfk: ['Bajar la cabeza justo entre las manos: llévala por delante.', 'Doblar la cadera tan poco que se convierte en una flexión normal.', 'Abrir los codos en cruz.'],
    khp: ['Manos demasiado lejos de la pared.', 'Abrir los codos en cruz.', 'Dejarse caer sobre la cabeza sin control.'],
    kpi: ['Doblar los codos.', 'Arquear mucho la espalda: mete las costillas.', 'Hombros hundidos: empuja el suelo.'],
    kpl: ['Doblar los codos.', 'Arquear la espalda en forma de plátano.', 'Mirar demasiado hacia las manos o hacia el pecho.'],
    kpn: ['Doblar los codos.', 'Hundir la cadera.', 'Juntar las escápulas en vez de separarlas.'],
    ktp: ['Doblar los codos.', 'Hombros por detrás de las manos: inclínate hacia delante.', 'Espalda arqueada: redondéala.'],
    kds: ['Balancearse para subir.', 'No estirar del todo los brazos abajo.', 'Subir solo hasta la mitad.'],
    kdn: ['Balancearse.', 'Subir los hombros hacia las orejas.', 'Bajar de golpe.'],
    kdg: ['Usar una goma tan gorda que no cuesta nada.', 'Rebotar abajo con la goma.', 'Recorrido corto.'],
    kdx: ['Bajar demasiado rápido: cuenta de 3 a 5 segundos.', 'Soltar arriba sin control.', 'Hacer tantas que pierdes la técnica.'],
    kde: ['Doblar los codos: los brazos, estirados.', 'Balancearse.', 'Hacerlo deprisa.'],
    kap: ['Hundir la cadera: el cuerpo, recto como una tabla.', 'Tirar con el cuello hacia la barra.', 'Recorrido corto: lleva el pecho a la barra.'],
    kas: ['Hundir la cadera.', 'Abrir los codos: pégalos al cuerpo.', 'Recorrido corto.'],
    kbc: ['Mover los hombros: solo se doblan los codos.', 'Hundir la cadera.', 'Bajar de golpe.'],
    kmu: ['Tirar sin explosividad: hasta la mitad no llegas.', 'Pasar un brazo y luego el otro (el «chicken wing»).', 'Balanceo descontrolado.'],
    klt: ['Doblar los codos.', 'Cadera por debajo de los hombros.', 'Hombros encogidos: empuja la barra hacia la cadera.'],
    klf: ['Doblar los codos.', 'Cadera caída o piernas dobladas.', 'Arquear la zona lumbar.'],
    kbh: ['Hundirse con los hombros pegados a las orejas si te molestan.', 'Balancearse.', 'Agarrar con los pulgares por encima si no tienes buen agarre.'],
    ksq: ['Despegar los talones.', 'Meter las rodillas hacia dentro.', 'Bajar solo un poco.'],
    ksj: ['Aterrizar con las piernas estiradas.', 'Meter las rodillas al caer.', 'Encadenar sin control.'],
    kzb: ['Paso demasiado corto.', 'Meter la rodilla hacia dentro.', 'Inclinar el tronco hacia delante.'],
    kbu: ['Pie de delante demasiado cerca del banco.', 'Meter la rodilla hacia dentro.', 'Empujar con la pierna de atrás.'],
    kps: ['Despegar el talón.', 'Meter la rodilla hacia dentro.', 'Dejarse caer abajo sin control.'],
    kns: ['Doblar la cadera: el cuerpo, recto de las rodillas a la cabeza.', 'Dejarse caer de golpe.', 'Anclaje flojo en los tobillos.'],
    kpg: ['Arquear la zona lumbar en vez de apretar los glúteos.', 'Empujar con las puntas.', 'Bajar de golpe.'],
    kgp: ['Recorrido corto: baja el talón del todo.', 'Rebotar abajo.', 'Doblar la rodilla para ayudarte.'],
    krt: ['Balancearse.', 'Subir con impulso.', 'Bajar de golpe.'],
    kls: ['Doblar los codos.', 'Hombros encogidos: empuja hacia abajo.', 'Doblar las rodillas sin querer.'],
    khh: ['Despegar la zona lumbar del suelo.', 'Tirar del cuello hacia delante.', 'Aguantar la respiración.'],
    kdf: ['Doblar la cadera.', 'Apoyarse en el cuello en vez de en la parte alta de la espalda.', 'Bajar de golpe.'],
    kpc: ['Dejar caer la cadera.', 'Codo lejos del hombro.', 'Girar el tronco hacia el suelo.'],
    kcr: ['Tirar de la cabeza con las manos.', 'Subir con impulso.', 'Despegar la zona lumbar.'],
    kmt: ['Subir mucho la cadera.', 'Hombros por detrás de las manos.', 'Ir tan rápido que pierdes la postura.'],
    kbp: ['Hundir la cadera al saltar atrás.', 'Aterrizar con las piernas estiradas.', 'Redondear la espalda al bajar.'],
    kco: ['Empezar demasiado rápido.', 'Zancadas muy largas que frenan.', 'Ir encorvado.'],
    kcz: ['Saltar demasiado alto.', 'Girar la comba con los brazos en vez de con las muñecas.', 'Caer con los talones.']
  };
  const ESAME = {cbz: 'cba', cma: 'cba', cmb: 'cmt', ccu: 'cpl', tba: 'tcu', pfm: 'pfr', pen: 'hac', prh: 'pre', htm: 'htb', adu: 'abd', gmq: 'pgl', gse: 'gpi', gpr: 'gpi', crp: 'crm'};
  anErrs = id => E[id] || E[ESAME[id]] || [];
  /* ----- visor ----- */
  const RM = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GI = {giro: '<path d="M20 11.5a8 8 0 0 0-14.3-4.4L3.5 9.5M3.5 4.5v5h5M4 12.5a8 8 0 0 0 14.3 4.4l2.2-2.4M20.5 19.5v-5h-5"/>', pau: '<path d="M8.5 5.5v13M15.5 5.5v13"/>', pla: '<path d="M8 5.2v13.6L19 12z" fill="currentColor"/>', gran: '<path d="M9 4.5H4.5V9M15 4.5h4.5V9M9 19.5H4.5V15M15 19.5h4.5V15"/>'};
  const gi = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${GI[k]}</svg>`;
  let LIB = null, VEL = 1;
  const lib = () => LIB || (LIB = new Promise((ok, mal) => { if (window.M3D) { ok(window.M3D); return; } const s = document.createElement('script'); s.src = 'm3d.js'; s.onload = () => window.M3D ? ok(window.M3D) : mal(new Error('m3d')); s.onerror = () => { LIB = null; s.remove(); mal(new Error('m3d')); }; document.head.append(s); }));
  /* se prepara con el móvil parado, para que la primera ficha se abra al momento */
  window.addEventListener('load', () => setTimeout(() => (window.requestIdleCallback || (f => setTimeout(f, 300)))(() => { if (!(navigator.connection && navigator.connection.saveData)) lib().then(m => m.cargar()).catch(() => {}); }, {timeout: 4000}), 2500));
  anMini = (id, cls = '') => { const i = MIX[keyOf(id)]; if (i == null) return ''; const c = i % MINI.cols, r = Math.floor(i / MINI.cols); return `<i class="mini${cls ? ' ' + cls : ''}" style="background-size:${MINI.cols * 100}% ${MINI.rows * 100}%;background-position:${(c / (MINI.cols - 1) * 100).toFixed(3)}% ${(r / (MINI.rows - 1) * 100).toFixed(3)}%" aria-hidden="true"></i>`; };
  anSVG = (id, o = {}) => {
    if (id !== '_fig' && !keyOf(id)) return '';
    if (o.still) return anMini(id);
    const mu = exGet(id) ? exMus(id).p.map(m => MUS[m]).filter(Boolean).slice(0, 2).join(' · ') : '';
    return `<div class="m3v${o.cls ? ' ' + o.cls : ''}" data-m3="${esc(id)}"${o.esp ? ' data-esp="1"' : ''}${o.mapa ? ` data-mapa="${esc(JSON.stringify(o.mapa))}"` : ''} role="img" aria-label="${esc(o.label || 'Animación del ejercicio')}">${id === '_fig' ? '<i class="mini vac"></i>' : anMini(id, o.esp ? 'pos esp' : 'pos')}${mu && !o.simple ? `<span class="m3l"><i></i>${esc(mu)}</span>` : ''}${o.simple ? '' : `<span class="m3p" hidden><b></b><em><i></i></em></span><span class="m3b"><button type="button" class="m3k" data-a="m3Vel" aria-label="Velocidad">${VEL === 1 ? '1×' : '½×'}</button><button type="button" class="m3k" data-a="m3Vis" aria-label="Cambiar el punto de vista">${gi('giro')}</button><button type="button" class="m3k" data-a="m3Gran" aria-label="Ver a pantalla completa">${gi('gran')}</button><button type="button" class="m3k" data-a="m3Pau" aria-label="Pausar o seguir">${gi(RM ? 'pla' : 'pau')}</button></span>${exType(id) === 'c' ? '' : `<button type="button" class="m3k gui" data-a="m3Gui">${ic('guia')} Haz la serie conmigo</button>`}`}<span class="m3h" hidden>Desliza para girar</span></div>`;
  };
  const AIRE = {c: 'suelta el aire', v: 'coge aire'};
  function montar(el){
    const id = el.dataset.m3, esp = el.dataset.esp === '1', uid = id + (esp ? '|e' : ''), k = id === '_fig' ? id : keyOf(id), act = window.M3D && M3D.activo(), sigue = act && act.o.uid === uid && !act.el.isConnected;
    if (act && act.el === el) return;
    const mu = exGet(id) ? exMus(id) : {p: [], s: []}, box = el.closest('.anbox'), P = el.querySelector('.m3p'), pb = P && P.querySelector('b'), pi = P && P.querySelector('em i'), vb = VERB[k], H = el.querySelector('.m3h'); let ult = null;
    const fa = !P || !vb ? null : (f, u) => {
      if (f < 0) return; const fl = (M3D.EJ[k] || {}).fl > 0, con = (f === 0) === fl; if (f === 0 || f === 2) { const t = con ? vb[0] : vb[1]; if (ult !== f) { ult = f; P.hidden = false; P.className = 'm3p' + (con ? ' con' : ''); pb.textContent = `${t} · ${con ? AIRE.c : AIRE.v}`; } pi.style.transform = `scaleX(${u.toFixed(3)})`; } else pi.style.transform = 'scaleX(1)';
    };
    const op = {id: k, uid, esp, p: mu.p, s: mu.s, mapa: el.dataset.mapa ? JSON.parse(el.dataset.mapa) : null, giro: k === '_fig' && !RM ? .012 : 0, vel: VEL, pausa: RM || !!(box && box.classList.contains('paused')), fase: fa, t: sigue ? act.t : 0,
      alTocar: P ? () => pausa(el) : null, alGirar: () => { if (H && !H.hidden) H.hidden = true; try { localStorage.setItem('m3h', '1'); } catch (e) { /* nada */ } }};
    lib().then(m => { if (!el.isConnected) return false; m.estilo(+S.set.m3s || 0); if (sigue) el.classList.add('ya'); const r = m.montar(el, op); const a = m.activo(); if (sigue && a && a.el === el) { a.az = act.az; a.c = act.c; a.D = act.D; a.zoom = act.zoom; a.libre = act.libre; } return r; }).then(ok => { if (ok) { el.dataset.on = '1'; let v = null; try { v = localStorage.getItem('m3h'); } catch (e) { v = '1'; } if (H && !v && P) { H.hidden = false; setTimeout(() => { H.hidden = true; }, 5200); } } else if (window.M3D && M3D.roto()) el.classList.add('no'); }).catch(() => el.classList.add('no'));
  }
  const pausa = el => { const p = window.M3D ? M3D.pausar(el) : null; if (p == null) return; const b = el.querySelector('[data-a="m3Pau"]'); if (b) b.innerHTML = gi(p ? 'pla' : 'pau'); el.classList.toggle('pau', p); };
  /* solo hay un lienzo: se coloca en la última ficha abierta o, si no hay, en la pantalla */
  anScan = root => {
    const top = SH.length ? [...SH].reverse().map(s => s.el).find(e => e && e.querySelector('.m3v')) : null, v = SH.length ? top && top.querySelector('.m3v') : $('#wk').hidden ? $('#view .m3v') : null;
    if (v && (!root || SH.length || root.contains(v))) montar(v);
  };
  anToggle = box => { const el = box && box.querySelector('.m3v'); if (el) pausa(el); };
  A.m3Pau = t => pausa(t.closest('.m3v'));
  A.m3Vel = t => { VEL = VEL === 1 ? .5 : 1; t.textContent = VEL === 1 ? '1×' : '½×'; const el = t.closest('.m3v'); if (window.M3D) M3D.velocidad(el, VEL); const b = el.querySelector('[data-a="m3Pau"]'); if (b) b.innerHTML = gi('pau'); el.classList.remove('pau'); };
  A.m3Vis = t => { const el = t.closest('.m3v'); if (!window.M3D) return; const n = ((+el.dataset.vi || 0) + 1) % 4, az = [null, 0, 90, 180][n]; el.dataset.vi = n; M3D.vista(el, az); const H = el.querySelector('.m3h'); if (H) { H.textContent = ['Vista normal', 'De frente', 'De lado', 'Por detrás'][n]; H.hidden = false; clearTimeout(H._t); H._t = setTimeout(() => { H.hidden = true; H.textContent = 'Desliza para girar'; }, 1100); } };
}

/* ===== calentamiento rápido antes de cada rutina ===== */
const WUM = {
  jj: {n: 'Saltos de tijera', s: 40, hi: ['th', 'sd'], c: 'Abre y cierra brazos y piernas a buen ritmo. Si prefieres no saltar, marcha rápido en el sitio.'},
  rod: {n: 'Rodillas arriba', s: 30, an: 'w_knees', hi: ['th'], c: 'Sube las rodillas a la altura de la cadera, alternando, como si corrieras en el sitio.'},
  brc: {n: 'Círculos de brazos', s: 30, an: 'w_armc', hi: ['sd', 'ua'], c: 'Brazos estirados: 15 s hacia delante y 15 s hacia atrás, de pequeños a grandes.'},
  abr: {n: 'Abre y cierra brazos', s: 30, an: 'w_armsw', hi: ['tu', 'sd'], c: 'Abre los brazos en cruz y crúzalos por delante del pecho, como en un abrazo.'},
  fli: {n: 'Flexiones inclinadas', s: 30, an: 'w_incpu', hi: ['tu', 'ua'], c: 'Manos en un banco. Baja el pecho controlando y empuja: de 8 a 10 suaves.'},
  gc: {n: 'Gato-camello', s: 30, an: 'w_catcow', hi: ['tu', 'tl'], c: 'A cuatro patas, redondea la espalda mirando al ombligo y luego arquéala mirando al frente.'},
  rtt: {n: 'Rotación torácica', s: 30, an: 'w_thor', hi: ['tu'], c: 'A cuatro patas, pasa una mano por debajo del cuerpo y llévala al techo girando el tronco. 15 s por lado.'},
  yt: {n: 'Elevaciones en Y', s: 30, an: 'w_yt', hi: ['tu', 'sd'], c: 'Inclinado hacia delante con la espalda recta, sube los brazos en Y apretando las escápulas.'},
  bpi: {n: 'Balanceo de piernas', s: 30, an: 'w_legsw', hi: ['th'], c: 'Apoyado en algo, balancea una pierna adelante y atrás. 15 s cada pierna.'},
  sen: {n: 'Sentadillas sin peso', s: 40, an: 'w_bwsq', hi: ['th', 'gl'], c: 'Baja hasta donde puedas con la espalda recta y los talones en el suelo.'},
  zan: {n: 'Zancadas alternas', s: 40, an: 'w_lunge', hi: ['th', 'gl'], c: 'Da un paso largo hacia atrás, baja la rodilla cerca del suelo y vuelve. Alterna las piernas.'},
  pue: {n: 'Puente de glúteo', s: 30, an: 'w_bridge', hi: ['gl', 'th'], c: 'Boca arriba con las rodillas dobladas, sube la cadera apretando los glúteos y baja despacio.'},
  bdi: {n: 'Buenos días', s: 30, an: 'w_gm', hi: ['th', 'gl', 'tl'], c: 'Manos en la nuca, lleva la cadera atrás con la espalda recta y vuelve a subir.'},
  tal: {n: 'Elevación de talones', s: 25, an: 'w_calf', hi: ['sh'], c: 'Sube de puntillas y baja despacio.'},
  bm: {n: 'Bicho muerto', s: 30, an: 'w_deadbug', hi: ['tl'], c: 'Boca arriba, estira el brazo y la pierna contrarios sin despegar la zona lumbar del suelo.'},
  pla: {n: 'Plancha', s: 30, an: 'w_plank', hi: ['tl', 'tu'], c: 'Antebrazos bajo los hombros y el cuerpo recto. Aprieta abdomen y glúteos.'}
};
WUM.jj.an = 'w_jj';
/* para la calistenia: muñecas y escápulas */
WUM.mun = {n: 'Muñecas', s: 30, an: 'w_wrist', hi: ['fa'], c: 'A cuatro patas con las palmas apoyadas, balancéate suave adelante y atrás para cargar las muñecas.'};
WUM.pfe = {n: 'Flexiones escapulares', s: 30, an: 'w_scappush', hi: ['tu', 'sd'], c: 'En posición de flexión con los brazos estirados, junta y separa las escápulas sin doblar los codos.'};
WUM.scp = {n: 'Escápulas en la barra', s: 30, an: 'w_scappull', hi: ['tu'], c: 'Colgado con los brazos estirados, baja los hombros, aguanta un segundo y vuelve despacio, sin doblar los codos.'};
const WU_ORD = ['jj', 'rod', 'brc', 'mun', 'abr', 'yt', 'pfe', 'scp', 'bpi', 'sen', 'zan', 'bdi', 'tal', 'gc', 'rtt', 'pue', 'bm', 'pla', 'fli'];
const WU_CAT = {pecho: 'push', hombro: 'push', triceps: 'push', espalda: 'pull', biceps: 'pull', cuad: 'leg', isq: 'leg', gemelo: 'leg', core: 'core'};
const WU_PREP = 5;
let WUP_SKIP = false;
function wupPlan(w){
  const wt = {push: 0, pull: 0, leg: 0, core: 0}, gs = new Set();
  for (const e of w.ex || []) {
    const x = exGet(e.id); if (!x) continue;
    const c = WU_CAT[x.g]; if (!c) continue;
    wt[c] += (Array.isArray(e.sets) ? e.sets.filter(s => s.t !== 'w').length : +e.sets) || 1; gs.add(x.g);
  }
  const cats = Object.keys(wt).filter(c => wt[c] > 0).sort((a, b) => wt[b] - wt[a]);
  const cal = modeOf() === 'c' || (w.ex || []).some(e => { const x = exGet(e.id); return x && !realmOf(x).includes('g'); });
  const pools = {push: cal ? ['mun', 'pfe', 'brc', 'fli', 'abr', 'rtt'] : ['brc', 'abr', 'rtt', 'yt', 'fli'], pull: cal ? ['scp', 'brc', 'mun', 'yt', 'gc', 'rtt'] : ['brc', 'gc', 'rtt', 'yt', 'abr'], core: ['bm', 'pla', 'gc'],
    leg: gs.has('isq') ? ['bpi', 'bdi', 'sen', 'pue', 'zan', 'tal'] : ['bpi', 'sen', 'zan', 'pue', 'tal']};
  if (!gs.has('gemelo')) pools.leg = pools.leg.filter(k => k !== 'tal');
  else pools.leg = ['bpi', 'sen', 'tal', ...pools.leg.filter(k => !['bpi', 'sen', 'tal'].includes(k))];
  const max = {push: 5, pull: 5, leg: 5, core: 2}, slots = {};
  let left = 6;
  for (const c of cats) { slots[c] = 1; left--; }
  while (left > 0) {
    const open = cats.filter(c => slots[c] < max[c]); if (!open.length) break;
    const c = open.reduce((b, k) => wt[k] / (slots[k] + 1) > wt[b] / (slots[b] + 1) ? k : b, open[0]);
    slots[c]++; left--;
  }
  const pick = [];
  for (const c of cats) { let n = slots[c]; for (const k of pools[c]) { if (n <= 0) break; if (!pick.includes(k)) { pick.push(k); n--; } } }
  const list = ['jj', ...pick];
  if (pick.length < 5) for (const k of ['rod', 'brc', 'sen', 'bpi']) if (list.length < 6 && !list.includes(k)) list.push(k);
  const gw = {}; for (const e of w.ex || []) { const x = exGet(e.id); if (x && WU_CAT[x.g]) gw[x.g] = (gw[x.g] || 0) + 1; }
  return {moves: list.sort((a, b) => WU_ORD.indexOf(a) - WU_ORD.indexOf(b)), cats, cal, groups: Object.keys(gw).sort((a, b) => gw[b] - gw[a])};
}
const wupSecs = p => p.moves.reduce((a, k) => a + WUM[k].s + WU_PREP, 0);
/* las mismas pantallas sirven para los estiramientos (st.est) */
const wuEst = o => !!o.st.est;
const wupFirst = w => (w.ex || []).findIndex(e => exType(e.id) === 'w');
function wupOffer(w){
  if (WUP_SKIP) { WUP_SKIP = false; return; }
  if (S.set.wup === false || !w || !(w.ex || []).length) return;
  wupSheet(w);
}
function wupSheet(w, routine){
  if (SH.find(x => x.kind === 'wup')) return;
  const plan = wupPlan(w);
  openSheet({kind: 'wup', cls: 'tall wusq', st: {plan, i: -1, ph: 'ov', end: 0, left: 0, paused: false, wid: w.id || null, rid: routine ? routine.id : null, name: w.n || (routine && routine.n) || ''},
    render: wupRender, onClose: o => { clearInterval(o.tm); o.tm = 0; }});
}
const wuMove = o => WUM[o.st.plan.moves[o.st.i]];
function wupRender(o){
  const st = o.st, p = st.plan, mins = Math.max(1, Math.round(wupSecs(p) / 60));
  if (wuEst(o) && st.ph === 'ov') return estOv(o, mins);
  if (wuEst(o) && st.ph === 'done') return estFin(o, mins);
  if (st.ph === 'ov') {
    const gn = p.groups.map(g => (GN[g] || g).toLowerCase()), what = !gn.length ? 'todo el cuerpo' : gn.length === 1 ? gn[0] : gn.slice(0, -1).join(', ') + ' y ' + gn[gn.length - 1];
    return {h: `<div class="shtt"><h2>Calentamiento</h2><p class="muted small">${esc(st.name)} · unos ${mins} min</p></div>${xBtn}`,
      b: `<p class="wuint">Primero activas el cuerpo y luego mueves lo que vas a entrenar hoy: <b>${esc(what)}</b>. Cada ejercicio dura unos segundos y la app te avisa del cambio.</p>
      <div class="wulist2">${p.moves.map((k, i) => { const m = WUM[k]; return `<div class="wuitem"><span class="wuth">${anMini(m.an)}</span><span class="wutx"><b>${i + 1}. ${esc(m.n)}</b><small>${m.s} s · ${esc(m.c)}</small></span></div>`; }).join('')}</div>
      <label class="row wuopt">Proponérmelo antes de cada rutina<input type="checkbox" data-f="sB" data-k="wup"${S.set.wup !== false ? ' checked' : ''}></label>`,
      f: `<button class="btn ghost" data-a="shClose">Saltar</button><button class="btn pri" data-a="wupGo">${ic('play', 1)} Empezar</button>`};
  }
  if (st.ph === 'done') {
    const w = LIVE.w && LIVE.w.id === st.wid ? LIVE.w : null, fi = w ? wupFirst(w) : -1;
    const r = !w && st.rid ? routines().find(x => x.id === st.rid) : null;
    return {h: `<h2>¡Listo!</h2>${xBtn}`,
      b: `<div class="wudone">${ic('check')}<p><b>Ya estás caliente.</b> ${p.cal ? 'Empieza por tu primer ejercicio: las primeras repeticiones, tranquilas y con buena técnica.' : 'Empieza por tu primer ejercicio con un peso ligero.'}</p></div>
      ${fi >= 0 ? `<section class="wunext"><h3>Ahora, series de aproximación</h3><p class="muted">Antes de tu primera serie fuerte de <b>${esc(exName(w.ex[fi].id))}</b>, haz 2 o 3 series subiendo el peso poco a poco. La app te las calcula.</p><button class="btn sec wide" data-a="wupSets">${ic('fire')} Calcular series de calentamiento</button></section>` : ''}`,
      f: r ? `<button class="btn ghost" data-a="shClose">Cerrar</button><button class="btn pri" data-a="wupRoutine">${ic('play', 1)} Empezar ${esc(r.n)}</button>` : `<button class="btn pri" data-a="shClose">Ir al entreno</button>`};
  }
  const m = wuMove(o), prep = st.ph === 'prep', nk = p.moves[st.i + 1], left = Math.max(0, Math.ceil(st.paused ? st.left : (st.end - Date.now()) / 1000));
  const lad = m.lad && !prep ? (st.lado ? 'Ahora el otro lado' : 'Primer lado') : '';
  return {h: `<div class="shtt"><h2>${o.st.tit || (wuEst(o) ? 'Estiramientos' : 'Calentamiento')}</h2><p class="muted small">${st.i + 1} de ${p.moves.length}</p></div>${xBtn}`,
    b: `<div class="wudots">${p.moves.map((k, i) => `<i class="${i < st.i ? 'ok' : i === st.i ? 'on' : ''}"></i>`).join('')}</div>
    <div class="anbox wubig${st.paused ? ' paused' : ''}" style="--gc:#ffd60a">${anSVG(m.an, {label: m.n, simple: 1, esp: !!st.lado})}</div>
    <div class="wuhead"><span class="lab">${prep ? 'Prepárate' : lad || 'Ahora'}</span><h2>${esc(m.n)}</h2><p>${esc(m.c)}</p></div>
    <div class="wutime${prep ? ' prep' : ''}"><b data-wu-left>${mmss(left)}</b><div class="rprog"><i data-wu-bar style="width:${wupFrac(o) * 100}%"></i></div></div>
    <p class="note">${nk ? `Después: ${esc(WUM[nk].n)} · ${WUM[nk].s} s` : 'Es el último. ¡Ya casi está!'}</p>`,
    f: `<button class="btn ghost" data-a="wupEnd">Terminar</button><button class="btn sec" data-a="wupPause">${st.paused ? `${ic('play', 1)} Seguir` : 'Pausa'}</button><button class="btn pri" data-a="wupNext">Siguiente ${ic('right')}</button>`};
}
function wupFrac(o){
  const st = o.st, tot = st.ph === 'prep' ? WU_PREP : (wuMove(o) || {}).s || 1;
  const left = st.paused ? st.left : (st.end - Date.now()) / 1000;
  return clamp(1 - left / tot, 0, 1);
}
function wupBeep(f, d, n = 1){
  if (!AC || !S.set.sound) return;
  try { for (let i = 0; i < n; i++) tone(AC.currentTime + 0.02 + i * (d + 0.08), f, d); } catch (e) { /* sin audio */ }
}
const wupVib = p => { if (S.set.vib) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* nada */ } } };
function wupPhase(o, ph){
  const st = o.st; st.ph = ph; st.paused = false; if (ph === 'prep') st.lado = 0;
  if (ph === 'prep' && wuEst(o)) estVoz(o, 1);
  if (ph === 'prep') st.end = Date.now() + WU_PREP * 1000;
  else if (ph === 'go') { st.end = Date.now() + wuMove(o).s * 1000; wupBeep(880, 0.16); wupVib(60); }
  st.last = -1; renderSheet(o);
}
function wupNext(o, skip){
  const st = o.st;
  if (st.ph === 'prep' && !skip) { wupPhase(o, 'go'); return; }
  if (st.i + 1 >= st.plan.moves.length) { clearInterval(o.tm); o.tm = 0; st.ph = 'done'; if (typeof movFin === 'function') movFin(o); wupBeep(1320, 0.22, 2); wupVib([80, 60, 160]); renderSheet(o); return; }
  st.i++; wupPhase(o, 'prep');
}
function wupTick(o){
  const st = o.st; if (!o.el || !o.el.isConnected) { clearInterval(o.tm); return; }
  if (st.paused || (st.ph !== 'prep' && st.ph !== 'go')) return;
  let left = (st.end - Date.now()) / 1000, guard = 0;
  while (left <= 0 && guard++ < 40 && (st.ph === 'prep' || st.ph === 'go')) { wupNext(o); if (st.ph !== 'prep' && st.ph !== 'go') return; left = (st.end - Date.now()) / 1000; }
  const s = Math.ceil(left), mv = wuMove(o);
  if (st.ph === 'go' && mv && mv.lad && !st.lado && left <= mv.s / 2) { st.lado = 1; wupBeep(990, 0.14, 2); wupVib([60, 60, 60]); estVoz(o, 2); renderSheet(o); }
  if (st.ph === 'prep' && s <= 3 && s >= 1 && st.last !== s) wupBeep(660, 0.08);
  if (st.ph === 'go' && s <= 3 && s >= 1 && st.last !== s) wupBeep(740, 0.06);
  st.last = s;
  const t = $('[data-wu-left]', o.el), b = $('[data-wu-bar]', o.el);
  if (t) t.textContent = mmss(Math.max(0, s)); if (b) b.style.width = (wupFrac(o) * 100).toFixed(1) + '%';
}
A.wupGo = (t, ev, o) => { audioOn(); o.st.t0 = Date.now(); o.st.i = 0; wupPhase(o, 'prep'); clearInterval(o.tm); o.tm = setInterval(() => wupTick(o), 250); };
A.wupNext = (t, ev, o) => wupNext(o, true);
A.wupPause = (t, ev, o) => {
  const st = o.st;
  if (st.paused) { st.end = Date.now() + st.left * 1000; st.paused = false; }
  else { st.left = Math.max(0, (st.end - Date.now()) / 1000); st.paused = true; }
  renderSheet(o);
};
A.wupEnd = (t, ev, o) => { clearInterval(o.tm); o.tm = 0; o.st.ph = 'done'; if (typeof movFin === 'function') movFin(o); renderSheet(o); };
A.wupSets = (t, ev, o) => {
  const w = LIVE.w; closeSheet(o);
  if (!w || w.id !== o.st.wid) return;
  const i = wupFirst(w); if (i < 0) return;
  const e = w.ex[i], x = exGet(e.id) || {};
  wuSheet(num(e.sets.find(s => s.t !== 'w' && s.kg)?.kg) || num(phVal(e, 0, 'kg')) || '', x.eq === 'bar' || x.eq === 'mp' ? 'bar' : x.eq === 'man' ? 'db' : 'maq', (list, kg) => {
    if (!LIVE.w || LIVE.w !== w) return;
    e.sets = [...list.map(s => ({t: 'w', kg: s.kg, r: s.r, done: false})), ...e.sets.filter(s => !(s.t === 'w' && !s.done && !s.kg))];
    const m = exm(e.id); if (m.cur == null && kg > 0) { m.cur = kg; touchS(); }
    touchLive(800); if (ED && ED.w === w) { rerenderEx(i); updStats(); }
  });
};
A.wupRoutine = (t, ev, o) => { const id = o.st.rid; closeSheet(o); WUP_SKIP = true; wStart(id); };
/* desde el buscador: el calentamiento de la rutina que te toca, sin empezar el entreno */
function wupStandalone(){
  if (LIVE.w) { wupSheet(LIVE.w); return; }
  const r = nextRoutine();
  if (!r) { wupSheet({n: 'Calentamiento general', ex: []}); return; }
  wupSheet({n: r.n, ex: r.ex}, r);
}
SECTIONS.push({t: 'Calentamiento antes de entrenar', k: 'calentamiento calentar movilidad antes rutina activacion', ic: 'fire', fn: () => wupStandalone()});

/* ===== calistenia: gimnasio, calistenia o las dos ===== */
IC.cali = '<path d="M4 4h16"/><path d="M8.5 4.5l3.5 4.5 3.5-4.5"/><circle cx="12" cy="11.2" r="1.9"/><path d="M12 13.2v4.3M12 17.5l-2.6 3.2M12 17.5l2.6 3.2"/>';
IC.mix = '<path d="M3 9.5v5M5.5 8v8M5.5 12h5"/><path d="M13 4.5h8"/><circle cx="17" cy="9.4" r="1.7"/><path d="M14.6 5l2.4 2.6L19.4 5M17 11.2v4.3M17 15.5l-2.2 3.5M17 15.5l2.2 3.5"/>';
const MODES = [['g', 'Gimnasio', 'Máquinas, barras y mancuernas'], ['c', 'Calistenia', 'Con tu peso: barra fija, paralelas y suelo'], ['gc', 'Las dos', 'Combinas el gimnasio y la calistenia']];
const MODE_IC = {g: 'dumb', c: 'cali', gc: 'mix'};
function modeOf(){ const m = S && S.set && S.set.mode; return m === 'c' || m === 'gc' ? m : 'g'; }
function isCalM(){ return modeOf() !== 'g'; }
/* dónde se hace un ejercicio: 'g', 'c' o 'gc' (los tuyos antiguos, de gimnasio) */
const realmOf = x => (x && x.m) || 'g';
const isCalEx = id => realmOf(exGet(id)).includes('c');
function exVis(e){ const m = modeOf(); return m === 'gc' || realmOf(e).includes(m); }
/* las rutinas de calistenia llevan m: 'c'; el resto son de gimnasio */
function rVis(r){ const m = modeOf(); return m === 'gc' || (r.m === 'c') === (m === 'c'); }
function routinesV(){ return routines().filter(rVis); }
function rGuess(r){
  const m = modeOf();
  if (m === 'c') return 'c';
  if (m === 'g' || !(r.ex || []).length) return '';
  const rs = r.ex.map(e => realmOf(exGet(e.id)));
  return rs.every(x => x.includes('c')) && rs.some(x => !x.includes('g')) ? 'c' : '';
}
/* al pasar a calistenia, las rutinas de calistenia de serie (si no las has borrado) */
function calEnsure(){
  if (S.rout === null) return;
  const dead = new Set(S.del.r || []);
  let n = 0;
  for (const r of VSTART) if (r.m === 'c' && !dead.has(r.id) && !S.rout.some(x => x.id === r.id)) { S.rout.push(clone(r)); n++; }
  if (n) touchS();
}
function setMode(m, quiet){
  if (!MODES.some(x => x[0] === m)) return;
  S.set.mode = m; if (m !== 'g') calEnsure();
  MQ.g = 'all'; MQ.q = ''; MQ.hid = false; touchS();
  if (quiet) return;
  render(); toast(m === 'c' ? 'Modo calistenia: ejercicios, rutinas y herramientas de calistenia' : m === 'gc' ? 'Gimnasio y calistenia: lo ves todo' : 'Modo gimnasio');
}
FC.sMode = t => setMode(t.value);
function modeApply(){
  const c = modeOf() === 'c';
  TITLES.maquinas = c ? 'Ejercicios' : 'Máquinas';
  const sp = document.querySelector('.tabs [data-v="maquinas"] span'); if (sp && sp.textContent !== TITLES.maquinas) sp.textContent = TITLES.maquinas;
  document.documentElement.classList.toggle('calm', c);
}
/* en calistenia, la lista va de lo más fácil a lo más difícil */
const CAL_ORD = ['kfr', 'kfi', 'kfl', 'kfp', 'kfa', 'kfx', 'kf1', 'fon', 'kbh', 'kde', 'kap', 'kas', 'kdx', 'kdg', 'dom', 'kds', 'kdn', 'kmu', 'klt', 'klf',
  'kfk', 'kpi', 'khp', 'kpn', 'ktp', 'kpl', 'kbc', 'kfe', 'kft', 'ksq', 'kzb', 'kbu', 'ksj', 'kps', 'kpg', 'kns', 'kgp',
  'pla', 'kpc', 'kcr', 'khh', 'kmt', 'krt', 'elc', 'rab', 'kls', 'kdf', 'kcz', 'kco', 'kbp'];
/* habilidades: un grupo más en Ejercicios y en los rangos */
GN.hab = 'Habilidades'; GCOL.hab = '#ffd60a'; GMUS.hab = [];

/* ----- apuntar series ----- */
/* en peso corporal: +kg solo si usas lastre; Extra = las que haces al fallar con la versión fácil */
function colsHasKg(e){ return e.sets.some(s => num(s.kg) > 0) || prevOf(e.id).some(s => num(s.kg) > 0); }
function colsOf(e){
  const t = exType(e.id), c = COLS[t];
  if (t !== 'bw') return c;
  const m = modeOf(), x = S.exm[e.id] || {};
  const kg = m === 'g' || colsHasKg(e) || !!x.lastre || (m === 'gc' && !isCalEx(e.id));
  const rx = (m !== 'g' && isCalEx(e.id)) || e.sets.some(s => num(s.rx) > 0) || prevOf(e.id).some(s => num(s.rx) > 0);
  return c.filter(([f]) => f === 'r' || (f === 'kg' ? kg : rx));
}
const MACH_EQ = ['maq', 'pol', 'mp'];
/* ¿textos de calistenia en la ficha de este ejercicio? */
function exCalTx(id){ const x = exGet(id) || {}; return isCalM() && !MACH_EQ.includes(x.eq) && (modeOf() === 'c' || isCalEx(id)); }
function notePh(id, lab){
  const x = exGet(id) || {};
  if (MACH_EQ.includes(x.eq)) return lab ? 'Ajustes de la máquina' : 'Ajustes de la máquina: asiento, agarre, pin…';
  return lab ? 'Notas' : x.eq === 'bar' || x.eq === 'man' ? 'Notas: agarre, banco, técnica…' : 'Notas: agarre, variante, altura de la barra…';
}
function calTip(w){
  if (modeOf() === 'g' || S.set.xtip || !(w.ex || []).some(e => exType(e.id) === 'bw' && isCalEx(e.id))) return '';
  return `<div class="xtip">${ic('spark')}<p><b>Al fallo:</b> sube rápido y baja frenando. Cuando ya no puedas, sigue con la versión fácil (rodillas apoyadas, goma o negativas) y apunta esas repeticiones en <b>Extra</b>.</p><button class="link" data-a="xtipOk">Entendido</button></div>`;
}
A.xtipOk = () => { S.set.xtip = 1; touchS(); if (ED) renderWk(); };
/* ¿has superado la misma serie de la última vez? */
function beatPrev(e, si){
  const s = e.sets[si], t = exType(e.id); if (!s || s.t === 'w') return '';
  const k = e.sets.slice(0, si).filter(x => x.t !== 'w').length, p = prevOf(e.id).filter(x => x.t !== 'w')[k]; if (!p) return '';
  if (t === 't') { const d = (num(s.s) || 0) - (num(p.s) || 0); return d > 0 ? `+${n0(d)} s respecto a la última vez` : ''; }
  if ((num(s.kg) || 0) + 0.01 < (num(p.kg) || 0)) return '';
  const d = (num(s.r) || 0) - (num(p.r) || 0);
  return d > 0 ? `+${plural(d, 'repetición', 'repeticiones')} respecto a la última vez` : '';
}
/* repeticiones en peso corporal: el «volumen» de la calistenia */
function wReps(w){
  let n = 0;
  for (const e of w.ex || []) { const t = exType(e.id); if (t !== 'bw' && t !== 'as') continue; for (const s of e.sets) if (isDone(s) && s.t !== 'w') n += (num(s.r) || 0) + (num(s.rx) || 0); }
  return n;
}
function volShow(w){ const v = wVol(w), r = wReps(w); return modeOf() === 'c' || (!(v > 0) && r > 0) ? {v: r, u: 'reps'} : {v, u: 'kg'}; }
const volLbl = w => { const x = volShow(w); return `${n0(x.v)} ${x.u}`; };
const volTile = w => { const x = volShow(w); return `<div class="tile"><b>${n0(x.v)}</b><span>${x.u === 'kg' ? 'kg de volumen' : 'repeticiones'}</span></div>`; };
const wkReps = wk => modeOf() === 'c' || (!(wk.vol > 0) && wk.reps > 0);
const wkVolTxt = wk => wkReps(wk) ? `${n0(wk.reps)} reps` : `${n0(wk.vol)} kg`;
const wkVolTile = wk => `<div class="tile"><b>${n0(wkReps(wk) ? wk.reps : wk.vol)}</b><span>${wkReps(wk) ? 'repeticiones esta semana' : 'kg movidos esta semana'}</span></div>`;
function recTxt(e, b){
  if (e.t === 't') return `${n0(b.s)} s`;
  if (e.t === 'bw' && !(b.kg > 0)) return `${n0(b.r)} reps`;
  return b.set ? esc(fmtSet(b.set, e.t)) : '—';
}
function toolBtns(){
  const m = modeOf(), b = (a, i, l) => `<button class="tool" data-a="${a}">${ic(i)} ${l}</button>`;
  const itv = b('itvOpen', 'timer', 'Intervalos: EMOM y Tabata');
  if (m === 'c') return itv + b('wupOpen', 'fire', 'Calentamiento') + b('estOpen', 'estira', 'Estiramientos') + b('rpeCalc', 'gauge', 'RPE y RIR');
  return b('plateCalc', 'disc', 'Calculadora de discos') + b('rmCalc', 'calc', 'Calculadora de 1RM') + b('rpeCalc', 'gauge', 'RPE y RIR') + b('wuCalc', 'fire', 'Series de calentamiento') + b('estOpen', 'estira', 'Estiramientos') + itv;
}
A.wupOpen = () => wupStandalone();

/* ----- temporizador de intervalos: isométricos, EMOM y Tabata ----- */
const ITV_LS = 'novalift-intervalos';
const ITV = {
  est: {n: 'Isométricos', d: 'Para aguantes como la plancha, el L-sit o el pino: tiempo de aguante, descanso y series.', f: [['w', 'Aguantar', 30, 5, 300, 5, 's'], ['r', 'Descanso', 60, 10, 300, 5, 's'], ['n', 'Series', 4, 1, 20, 1, '']]},
  emom: {n: 'EMOM', d: 'Cada minuto empiezas una serie y descansas lo que te sobre hasta el siguiente.', f: [['n', 'Minutos', 10, 1, 60, 1, ''], ['w', 'Cada', 60, 20, 180, 10, 's']]},
  tab: {n: 'Tabata', d: 'A tope durante el trabajo y quieto en el descanso. Lo clásico: 20 s y 10 s, 8 rondas.', f: [['w', 'Trabajo', 20, 5, 120, 5, 's'], ['r', 'Descanso', 10, 5, 120, 5, 's'], ['n', 'Rondas', 8, 1, 30, 1, '']]}
};
const ITV_PREP = 5;
function itvCfg(){
  let o = {}; try { o = JSON.parse(lsg(ITV_LS) || '{}') || {}; } catch (e) { o = {}; }
  const c = {ty: ITV[o.ty] ? o.ty : 'est'};
  for (const k in ITV) { c[k] = {}; for (const [f, , d, lo, hi] of ITV[k].f) { const v = +((o[k] || {})[f]); c[k][f] = v >= lo && v <= hi ? v : d; } }
  return c;
}
function itvSeq(c){
  const v = c[c.ty], q = [{k: 'prep', s: ITV_PREP, i: 0}];
  for (let i = 1; i <= v.n; i++) {
    q.push({k: 'work', s: v.w, i});
    if (c.ty !== 'emom' && i < v.n) q.push({k: 'rest', s: v.r, i});
  }
  return q;
}
const itvTot = q => q.reduce((a, p) => a + p.s, 0);
function itvSheet(){
  if (SH.find(x => x.kind === 'itv')) return;
  openSheet({kind: 'itv', cls: 'tall', st: {c: itvCfg(), ph: 'cfg', q: [], j: 0, end: 0, left: 0, paused: false, last: -1}, render: itvRender, onClose: o => { clearInterval(o.tm); o.tm = 0; if (!LIVE.w) wakeOff(); }});
}
const itvLab = (st, p) => p.k === 'prep' ? 'Prepárate' : p.k === 'rest' ? 'Descansa' : st.c.ty === 'emom' ? `Minuto ${p.i}` : st.c.ty === 'est' ? 'Aguanta' : '¡A tope!';
function itvRender(o){
  const st = o.st, c = st.c, T = ITV[c.ty];
  if (st.ph === 'cfg') {
    const v = c[c.ty], tot = itvTot(itvSeq(c)) - ITV_PREP;
    return {h: `<div class="shtt"><h2>Temporizador de intervalos</h2><p class="muted small">Suena y vibra en cada cambio</p></div>${xBtn}`,
      b: `<div class="seg itvseg" role="group" aria-label="Tipo">${Object.entries(ITV).map(([k, x]) => `<button data-a="itvTy" data-k="${k}" aria-pressed="${c.ty === k}">${x.n}</button>`).join('')}</div>
      <p class="muted">${esc(T.d)}</p>
      <div class="itvf">${T.f.map(([f, l, , lo, hi, stp, u]) => `<div class="step itvst"><span>${l}</span><div><button class="sb" data-a="itvStep" data-f="${f}" data-d="-${stp}" aria-label="${l}: menos"${v[f] <= lo ? ' disabled' : ''}>−</button><b>${u === 's' ? mmss(v[f]) : v[f]}</b><button class="sb" data-a="itvStep" data-f="${f}" data-d="${stp}" aria-label="${l}: más"${v[f] >= hi ? ' disabled' : ''}>+</button></div></div>`).join('')}</div>
      <p class="note">En total, ${mmss(tot)} sin contar los ${ITV_PREP} s para prepararte.${c.ty === 'emom' ? ' Si una serie te lleva más de medio minuto, baja las repeticiones.' : c.ty === 'est' ? ' Apunta luego tus segundos en el entreno.' : ''}</p>`,
      f: `<button class="btn pri" data-a="itvGo">${ic('play', 1)} Empezar</button>`};
  }
  if (st.ph === 'done') return {h: `<h2>¡Hecho!</h2>${xBtn}`, b: `<div class="wudone">${ic('check')}<p><b>${esc(T.n)} terminado.</b> ${c.ty === 'est' ? 'Apunta los segundos que has aguantado en tu entreno.' : 'Buen trabajo.'}</p></div>`,
    f: '<button class="btn sec" data-a="itvAgain">Otra vez</button><button class="btn pri" data-a="shClose">Cerrar</button>'};
  const p = st.q[st.j], nx = st.q[st.j + 1], left = Math.max(0, Math.ceil(st.paused ? st.left : (st.end - Date.now()) / 1000)), v = c[c.ty];
  const rounds = c.ty === 'emom' ? `Minuto ${Math.max(1, p.i)} de ${v.n}` : `${c.ty === 'est' ? 'Serie' : 'Ronda'} ${Math.max(1, p.i)} de ${v.n}`;
  return {h: `<div class="shtt"><h2>${esc(T.n)}</h2><p class="muted small">${rounds}</p></div>${xBtn}`,
    b: `<div class="itvbig ${p.k}${st.paused ? ' paused' : ''}"><span class="lab" data-itv-lab>${esc(itvLab(st, p))}</span><b data-itv-left>${mmss(left)}</b><div class="rprog"><i data-itv-bar style="width:${itvFrac(o) * 100}%"></i></div></div>
    <div class="wudots">${Array.from({length: v.n}, (_, i) => `<i class="${i + 1 < p.i || (i + 1 === p.i && p.k === 'rest') ? 'ok' : i + 1 === p.i ? 'on' : ''}"></i>`).join('')}</div>
    <p class="note" style="text-align:center">${nx ? `Después: ${esc(itvLab(st, nx))} · ${mmss(nx.s)}` : 'Es el último. ¡Ya casi está!'}</p>`,
    f: `<button class="btn ghost" data-a="itvEnd">Terminar</button><button class="btn sec" data-a="itvPause">${st.paused ? `${ic('play', 1)} Seguir` : 'Pausa'}</button><button class="btn pri" data-a="itvNext">Saltar ${ic('right')}</button>`};
}
function itvFrac(o){ const st = o.st, p = st.q[st.j]; if (!p) return 1; const left = st.paused ? st.left : (st.end - Date.now()) / 1000; return clamp(1 - left / (p.s || 1), 0, 1); }
function itvPhase(o, j){
  const st = o.st; st.j = j; st.paused = false; st.last = -1;
  const p = st.q[j]; st.end = Date.now() + p.s * 1000;
  if (p.k === 'work') { wupBeep(990, 0.22); wupVib(120); } else if (p.k === 'rest') { wupBeep(520, 0.16, 2); wupVib([60, 50, 60]); }
  renderSheet(o);
}
function itvNext(o){
  const st = o.st;
  if (st.j + 1 >= st.q.length) { clearInterval(o.tm); o.tm = 0; st.ph = 'done'; wupBeep(1320, 0.22, 3); wupVib([90, 60, 90, 60, 200]); if (!LIVE.w) wakeOff(); renderSheet(o); return; }
  itvPhase(o, st.j + 1);
}
function itvTick(o){
  const st = o.st; if (!o.el || !o.el.isConnected) { clearInterval(o.tm); return; }
  if (st.paused || st.ph !== 'run') return;
  let left = (st.end - Date.now()) / 1000, guard = 0;
  while (left <= 0 && guard++ < 200 && st.ph === 'run') { itvNext(o); if (st.ph !== 'run') return; left = (st.end - Date.now()) / 1000; }
  const s = Math.ceil(left);
  if (s <= 3 && s >= 1 && st.last !== s) wupBeep(st.q[st.j].k === 'work' ? 740 : 660, 0.07);
  st.last = s;
  const t = $('[data-itv-left]', o.el), b = $('[data-itv-bar]', o.el);
  if (t) t.textContent = mmss(Math.max(0, s)); if (b) b.style.width = (itvFrac(o) * 100).toFixed(1) + '%';
}
const itvSave = c => { try { lss(ITV_LS, JSON.stringify(c)); } catch (e) { /* nada */ } };
A.itvOpen = () => itvSheet();
A.itvTy = (t, ev, o) => { o.st.c.ty = t.dataset.k; itvSave(o.st.c); renderSheet(o); };
A.itvStep = (t, ev, o) => {
  const c = o.st.c, f = t.dataset.f, def = ITV[c.ty].f.find(x => x[0] === f); if (!def) return;
  c[c.ty][f] = clamp(c[c.ty][f] + +t.dataset.d, def[3], def[4]); itvSave(c); renderSheet(o);
};
A.itvGo = (t, ev, o) => { audioOn(); wakeOn(); const st = o.st; st.q = itvSeq(st.c); st.ph = 'run'; itvPhase(o, 0); clearInterval(o.tm); o.tm = setInterval(() => itvTick(o), 250); };
A.itvNext = (t, ev, o) => itvNext(o);
A.itvPause = (t, ev, o) => {
  const st = o.st;
  if (st.paused) { st.end = Date.now() + st.left * 1000; st.paused = false; } else { st.left = Math.max(0, (st.end - Date.now()) / 1000); st.paused = true; }
  renderSheet(o);
};
A.itvEnd = (t, ev, o) => { clearInterval(o.tm); o.tm = 0; o.st.ph = 'cfg'; if (!LIVE.w) wakeOff(); renderSheet(o); };
A.itvAgain = (t, ev, o) => { o.st.ph = 'cfg'; renderSheet(o); };

SECTIONS.push({t: 'Temporizador de intervalos: EMOM, Tabata e isométricos', k: 'emom tabata intervalos isometricos aguantar temporizador hiit calistenia cronometro', ic: 'timer', fn: () => itvSheet()},
  {t: 'Cómo entrenas: gimnasio o calistenia', k: 'modo calistenia gimnasio cambiar menu ejercicios peso corporal', ic: 'gear', fn: () => { go('ajustes'); jumpTo('aj-ent'); }},
  {t: 'Habilidades de calistenia', k: 'habilidades skills pino front lever plancha planche muscle up l-sit progresiones', ic: 'trophy', fn: () => { if (!isCalM()) { toast('Elige «Calistenia» o «Las dos» en Ajustes para verlas'); return; } MQ.g = 'hab'; MQ.q = ''; MQ.hid = false; go('maquinas'); }});

/* ===== recetas, mis platos y lista de la compra =====
   Las recetas van en recetas.js y sus imágenes en platos.bin; las dos cosas solo se cargan al usarlas. */
IC.recipe = '<path d="M5 4.5h11a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3z"/><path d="M5 16.5a3 3 0 0 1 3-3h11M9 8h6"/>';
IC.cart = '<path d="M3 4.5h2.2l2.1 10.2a1.6 1.6 0 0 0 1.6 1.3h7.9a1.6 1.6 0 0 0 1.6-1.2L20.5 8H6"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="16.5" cy="19.5" r="1.3"/>';
IC.heart = '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>';
IC.share = '<path d="M12 15V4M8 7.5 12 3.5l4 4M5.5 12v6.5a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5V12"/>';
let RLIB = null, RECS = null;
const recLib = () => RLIB || (RLIB = new Promise((ok, mal) => { if (window.RECETAS) { ok(); return; } const s = document.createElement('script'); s.src = 'recetas.js'; s.onload = () => window.RECETAS ? ok() : mal(new Error('recetas')); s.onerror = () => { RLIB = null; s.remove(); mal(new Error('recetas')); }; document.head.append(s); }));
const RMO = {D: 'Desayuno', C: 'Comida', N: 'Cena', S: 'Snack o postre'}, RMK = {des: 'D', com: 'C', mer: 'S', cen: 'N', otr: 'S'};
/* con gluten (la avena puede llevar trazas y la salsa de soja lleva trigo) y con leche */
const R_GLU = new Set('g05 g06 g07 g08 g09 g10 g11 g12 g15 g16 g18 g19 g20 g21 g22 g23 g24 g26 g27 g29 g30 g32 g33 g34 g39 g40 g44 g46 g49 g50 g51 g52 g53 g54 g55 g56 d17 c35 c38 p25 o06 o18'.split(' ')), R_ANI = new Set(['carne', 'pescado']);
const recLac = f => (f.cat === 'lacteo' && f.id !== 'l04' && f.id !== 'l05' && f.id !== 'l42') || ['l21', 's01', 's02', 's03', 'g50', 'o20'].includes(f.id);
const macSum = ing => { const t = {k: 0, p: 0, c: 0, s: 0, fi: 0, f: 0, sf: 0, sa: 0, g: 0}; for (const i of ing) { if (!i.x) continue; const v = scale(i.x, i.g); for (const k in v) t[k] += v[k]; t.g += +i.g || 0; } return t; };
const divM = (t, n) => { const o = {}; for (const k in t) o[k] = t[k] / n; return o; };
/* etiquetas que salen de los ingredientes */
function recTags(L, per, mo, min, ex){
  const t = new Set((ex || '').split(' ').filter(Boolean)), fs = L.map(i => i.x).filter(Boolean), veg = !fs.some(f => R_ANI.has(f.cat) || f.id === 'l25' || f.id === 'o13' || f.id === 'd15');
  if (veg) t.add('v'); if (veg && !fs.some(f => f.cat === 'huevo' || recLac(f) || ['d02', 'g26', 'o03', 'g46'].includes(f.id))) t.add('V');
  if (!fs.some(f => R_GLU.has(f.id))) t.add('g'); if (!fs.some(recLac)) t.add('l');
  if (per.p * 4 / per.k >= .24 && per.p >= (mo.includes('S') && !/[CN]/.test(mo) ? 13 : 24)) t.add('p'); if (min && min <= 15) t.add('r'); if (per.k < 400) t.add('k');
  for (const q of mo.split(' ')) t.add(q); return t;
}
function recAll(){
  if (RECS) return RECS; if (!window.RECETAS) return [];
  return (RECS = window.RECETAS.map(([id, n, mo, min, rac, dib, ing, desp, pas, tip, ex]) => {
    const L = ing.split(';').map(x => { const [f, g, m] = x.split(':'); return {f, g: +g, m, x: FOODM[f]}; }), tot = macSum(L), per = divM(tot, rac), t = recTags(L, per, mo, min, ex);
    return {id, n, mo: mo.split(' '), min, rac, dib, ing: L, desp, pas: pas.split('|'), tip, t, tot, per};
  }));
}
const RTAGS = [['', 'Todas'], ['fav', 'Favoritas'], ['mia', 'Mías'], ['p', 'Con mucha proteína'], ['r', '15 min o menos'], ['D', 'Desayuno'], ['C', 'Comida'], ['N', 'Cena'], ['S', 'Snack o postre'], ['k', 'Menos de 400 kcal'], ['v', 'Vegetariana'], ['V', 'Vegana'], ['g', 'Sin gluten'], ['l', 'Sin lácteos'], ['t', 'Para llevar'], ['f', 'Sin cocinar'], ['a', 'Freidora de aire'], ['e', 'Económica']];
const RTN = Object.fromEntries(RTAGS);
let recImg = r => plImg(r.mia ? plParecida(r) : r.id);
/* mis platos: {id, n, rac, ing: [{f, g, n, m: macros por 100 g, o: texto original, d: dudoso}], pas, des: despensa, min, mo, dib, mac: macros que pone la receta} */
const mine = () => (S.mrec || []).map(r => { const L = (r.ing || []).map(i => ({f: i.f, g: +i.g || 0, m: i.o || '', n: i.n, d: i.d, x: foodById(i.f) || (i.m ? {...i.m, id: i.f, n: i.n, un: []} : null)})), rac = Math.max(1, +r.rac || 1), tot = macSum(L), mo = r.mo || 'C N'; if (r.mac) for (const k of ['k', 'p', 'c', 'f']) if (r.mac[k] != null) tot[k] = r.mac[k] * rac; const per = divM(tot, rac), t = L.some(i => !i.x) ? new Set(mo.split(' ')) : recTags(L, per, mo, +r.min || 0, ''); t.add('mia'); return {id: r.id, n: r.n, mia: 1, mo: mo.split(' '), min: +r.min || 0, rac, dib: r.dib || '', ing: L, desp: r.des || '', pas: r.pas ? String(r.pas).split('\n').filter(Boolean) : [], tip: '', t, tot, per, mac: r.mac, rx: r.rx}; });
const recById = id => recAll().find(r => r.id === id) || mine().find(r => r.id === id) || null;
/* la receta como alimento, para el semáforo y el diario: valores por 100 g de plato */
function recFood(r){
  const g = r.tot.g || 1, q = k => Math.round(r.tot[k] / g * 1000) / 10, L = r.ing.filter(i => i.x), pe = f => L.filter(i => f(i.x)).reduce((a, i) => a + i.g, 0) / g;
  const nova = L.some(i => i.x.nova === 4 && i.g / g > .12) ? 4 : pe(x => x.nova >= 3) > .35 ? 3 : 1, kv = L.filter(i => ['verdura', 'fruta', 'legumbre'].includes(i.x.cat)).reduce((a, i) => a + i.g, 0) / g;
  return {id: r.id, n: r.n, cat: kv > .55 ? 'verdura' : 'plato', k: Math.round(r.tot.k / g * 100), p: q('p'), c: q('c'), s: q('s'), fi: q('fi'), f: q('f'), sf: q('sf'), sa: Math.round(r.tot.sa / g * 10000) / 100, nova, a: L.some(i => i.x.a || i.f === 'd01' || i.f === 'd02') ? 1 : 0, l: 0, x: 0, F: 0, src: 'rec', un: [['ración', Math.round(g / r.rac)]]};
}
SRC.rec = 'Receta de Novalift';
const gProt = r => `${n0(r.per.k)} kcal · ${n0(r.per.p)} g de proteína`;
/* ----- qué receta encaja con lo que queda del día ----- */
const RPE = {des: .24, com: .34, mer: .12, cen: .30};
function restoDia(d = NV.date){
  const t = dayTot(dayObj(d)), g = S.goal, day = dayObj(d), h = d === ds() ? new Date().getHours() : 12, fin = {des: 12, com: 17, mer: 20, cen: 25};
  const libres = Object.keys(RPE).filter(k => !((day.m && day.m[k]) || []).length && h < fin[k]); if (!libres.length) libres.push('cen'); const mk = libres[0], w = RPE[mk] / libres.reduce((a, k) => a + RPE[k], 0), k = Math.max(0, g.k - t.k), p = Math.max(0, g.p - t.p);
  return {mk, k: clamp(k * w, 150, Math.max(260, g.k * RPE[mk] * 1.6)), p: clamp(p * w, 10, 70), k0: k, p0: p};
}
function recFit(n = 6, d){
  const o = restoDia(d), mo = RMK[o.mk], fv = new Set(S.fav || []), dia = Math.floor(pd(ds()).getTime() / 864e5);
  const L = recAll().filter(r => r.mo.includes(mo)).map((r, i) => { const dk = Math.abs(r.per.k - o.k) / o.k, dp = Math.max(0, o.p - r.per.p) / Math.max(12, o.p); return {r, q: dk * 1.1 + dp * 1.3 - (fv.has(r.id) ? .25 : 0) + ((i * 37 + dia * 17) % 23) / 23 * .30}; }).sort((a, b) => a.q - b.q);
  return {o, l: L.slice(0, n).map(x => x.r)};
}
const recCard = r => `<button class="rcd" data-a="recOpen" data-id="${esc(r.id)}"><span class="rci">${recImg(r) ? `<img src="${recImg(r)}" alt="" loading="lazy" decoding="async">` : ic('food')}${r.min ? `<u>${r.min} min</u>` : ''}${(S.fav || []).includes(r.id) ? `<i class="rcf">${ic('heart', 1)}</i>` : ''}</span><b>${esc(r.n)}</b><small>${n0(r.per.k)} kcal · <em>${n0(r.per.p)} g prot.</em></small></button>`;
const recStripIn = () => { if (!window.RECETAS) return `<div class="rcs">${'<span class="rcd vac"><span class="rci"></span><b>&nbsp;</b><small>&nbsp;</small></span>'.repeat(3)}</div>`; const {o, l} = recFit(8); return `<p class="note" style="margin:-4px 0 8px">Para ${{des: 'el desayuno', com: 'la comida', mer: 'la merienda', cen: 'la cena'}[o.mk]}: unas ${n0(o.k)} kcal${o.p >= 12 ? ` y ${n0(o.p)} g de proteína` : ''}.</p><div class="rcs">${l.map(recCard).join('')}</div>`; };
function recStrip(){ if (!window.RECETAS) recLib().then(() => { const e = $('#recStrip'); if (e) e.innerHTML = recStripIn(); }).catch(() => {}); return `<section class="card" id="recetas"><div class="cardh"><h2 class="sl">Te encaja ahora</h2><button class="link" data-a="recHub">Ver recetas</button></div><div id="recStrip">${recStripIn()}</div>${comeBtns()}</section>`; }
/* ----- recetario ----- */
function recHub(tab = 'r', st = {}){
  openSheet({kind: 'rec', cls: 'tall', st: {tab, q: '', tag: '', ...st}, onClose: () => { if (VIEW === 'nutricion') render(); }, render: o => {
    const n = (S.shop || []).filter(x => !x.ok).length, T = [['r', 'Recetas'], ['m', 'Mis platos'], ['d', 'Despensa'], ['l', `Compra${n ? ` <u class="bdg">${n}</u>` : ''}`]];
    return {h: `<div class="seg3 seg4" role="tablist">${T.map(([k, l]) => `<button role="tab" aria-selected="${o.st.tab === k}" data-a="recTab" data-k="${k}">${l}</button>`).join('')}</div>${xBtn}`, b: o.st.tab === 'm' ? minesHTML() : o.st.tab === 'l' ? shopHTML() : o.st.tab === 'd' ? dspTabHTML() : recBody(o)};
  }});
  if (!window.RECETAS) recLib().then(() => { const o = SH.find(x => x.kind === 'rec'); if (o) renderSheet(o); }).catch(() => { const o = SH.find(x => x.kind === 'rec'); if (o) $('.shb', o.el).innerHTML = '<p class="err">No se han podido cargar las recetas. Comprueba la conexión y vuelve a abrirlas.</p>'; });
}
function recBody(o){
  if (!window.RECETAS) return '<div class="status"><span class="spin"></span><span>Preparando el recetario…</span></div>';
  return `<button class="btn acc wide rxb" data-a="rxNew">${ic('foto')} Añadir desde una captura o un texto</button><div class="sbox">${ic('search')}<input class="in" data-f="recQ" placeholder="Pollo, lentejas, sin horno…" value="${esc(o.st.q)}" aria-label="Buscar receta o ingrediente" autocomplete="off" enterkeyhint="search"></div><div class="chips">${RTAGS.filter(([k]) => k === 'fav' ? (S.fav || []).length : k === 'mia' ? (S.mrec || []).length : 1).map(([k, l]) => `<button class="chip" data-a="recTag" data-k="${k}" aria-pressed="${o.st.tag === k}">${l}</button>`).join('')}</div><div id="recList">${recList(o)}</div><p class="note">Las calorías y los macros salen de los pesos en crudo de cada ingrediente, incluido el aceite. «Sin gluten» y «sin lácteos» se calculan por ingredientes: si tienes alergia o eres celíaco, revisa siempre los envases.</p>`;
}
function recFind(q, tag = ''){
  const tk = toks(q); return [...mine(), ...recAll()].filter(r => (!tag || (tag === 'fav' ? (S.fav || []).includes(r.id) : r.t.has(tag))) && tk.every(t => (r.bus || (r.bus = norm(r.n + ' ' + r.ing.map(i => i.x ? i.x.n : '').join(' ') + ' ' + r.desp + ' ' + [...r.t].map(k => RTN[k] || '').join(' ')))).includes(t)));
}
let recList = o => {
  const L = recFind(o.st.q, o.st.tag), mias = L.filter(r => r.mia); if (!L.length) return `<p class="empty">${o.st.tag === 'fav' ? 'Aún no tienes favoritas: toca el corazón de una receta.' : 'No hay recetas con eso. Prueba con otro ingrediente.'}</p>`;
  if (!o.st.q && !o.st.tag) { const {l} = recFit(4), s = new Set(l.map(r => r.id)); return `<div style="margin-bottom:16px">${comeBtns(1)}</div>${mias.length ? `<div class="cardh"><h3>Mis recetas</h3>${mias.length > 4 ? `<button class="link" data-a="recTag2" data-k="mia">Ver las ${mias.length}</button>` : ''}</div><div class="rcg" style="margin-bottom:16px">${mias.slice(0, 4).map(recCard).join('')}</div>` : ''}<h3>Te encajan hoy</h3><div class="rcg">${l.map(recCard).join('')}</div><h3 style="margin-top:16px">Todas</h3><div class="rcg">${L.filter(r => !r.mia && !s.has(r.id)).map(recCard).join('')}</div>`; }
  return `<p class="note" style="margin:0 0 8px">${plural(L.length, 'receta')}</p><div class="rcg">${L.map(recCard).join('')}</div>`;
};
FI.recQ = (t, ev, o) => { o.st.q = t.value; $('#recList', o.el).innerHTML = recList(o); };
A.recTag = (t, ev, o) => { o.st.tag = t.dataset.k; $$('.chips .chip', o.el).forEach(c => c.setAttribute('aria-pressed', String(c === t))); $('#recList', o.el).innerHTML = recList(o); };
A.recTag2 = (t, ev, o) => { const b = $(`.chips .chip[data-k="${t.dataset.k}"]`, o.el); if (b) A.recTag(b, ev, o); $('.shb', o.el).scrollTop = 0; };
A.recTab = (t, ev, o) => { o.st.tab = t.dataset.k; renderSheet(o); $('.shb', o.el).scrollTop = 0; };
A.recHub = () => recHub('r'); A.recMine = () => recHub('m'); A.recShop = () => recHub('l');
A.recOpen = t => recSheet(t.dataset.id);
/* ----- ficha de una receta ----- */
const frac = x => { const e = Math.floor(x + .02), r = x - e, q = r < .12 ? '' : r < .38 ? '¼' : r < .62 ? '½' : r < .88 ? '¾' : ''; return (r >= .88 ? e + 1 : e || (q ? '' : 0)) + q; };
/* «2 pechugas» para otras raciones */
const medida = (m, k) => { if (!m) return ''; if (Math.abs(k - 1) < .01) return m; const a = m.match(/^(\d+)(?:-(\d+))? (.*)$/); return a && +a[1] ? `${frac(+a[1] * k)} ${a[3]}` : ''; };
const gRed = g => g < 10 ? n1(g) : n0(g < 60 ? Math.round(g) : Math.round(g / 5) * 5);
function recSheet(id, meal){
  const r = recById(id); if (!r) { toast('Esta receta ya no existe'); return; }
  openSheet({kind: 'rs', cls: 'tall', id, st: {rac: r.rac, com: 1, meal: meal || restoDia().mk, date: NV.date}, render: recRender});
}
function recRender(o){
  const r = recSt(o); if (!r) return {h: xBtn, b: '<p class="empty">Esta receta ya no existe.</p>'}; const st = o.st, k = st.rac / r.rac, fv = (S.fav || []).includes(r.id), f = recFood(r), v = rate(f), im = recImg(r), tg = [...r.t].filter(x => 'pvVglftae'.includes(x) && !(x === 'v' && r.t.has('V')));
  return {h: `<div class="shtt"><h2>${esc(r.n)}</h2><p class="muted small">${r.mia ? `${r.rx ? 'Receta tuya' : 'Plato tuyo'}${r.min ? ` · ${r.min} min` : ''}` : `${r.min} min · ${r.mo.map(m => RMO[m]).join(', ').toLowerCase()}`}</p></div>${`<button class="icb${fv ? ' fav' : ''}" data-a="recFav" aria-label="${fv ? 'Quitar de favoritas' : 'Guardar en favoritas'}" aria-pressed="${fv}">${ic('heart', fv)}</button>`}${xBtn}`,
    b: `${rfoHero(r, im)}<div class="mac4"><div><b>${n0(r.per.k)}</b><span>kcal</span></div><div><b>${n0(r.per.p)}</b><span>proteína g</span></div><div><b>${n0(r.per.c)}</b><span>hidratos g</span></div><div><b>${n0(r.per.f)}</b><span>grasas g</span></div></div><p class="note" style="margin:-6px 0 0">Por ración (${n0(r.tot.g / r.rac)} g en crudo) · fibra ${n1(r.per.fi)} g · sal ${n1(r.per.sa)} g · <span class="vd v-${v.v}"></span> ${VT[v.v].toLowerCase()} (${score100(v)}/100)</p>${r.rx ? rxAviso(r) : ''}${tg.length ? `<div class="gchips">${tg.map(x => `<span class="gchip" style="--gc:#2fd28b"><i></i>${RTN[x]}</span>`).join('')}</div>` : ''}
    <section><div class="cardh"><h3>Ingredientes</h3><span class="stepper mini2"><button class="sb" data-a="recRac" data-d="-1" aria-label="Menos raciones">−</button><b>${plural(st.rac, 'ración', 'raciones')}</b><button class="sb" data-a="recRac" data-d="1" aria-label="Más raciones">+</button></span></div><ul class="ring">${r.ing.map((i, j) => { const m = r.mia ? (k === 1 ? i.m : '') : medida(i.m, k); return `<li${i.d || !i.x ? ' class="du"' : ''}><b>${i.x || i.g ? `${gRed(i.g * k)} ${i.x && i.x.l ? 'ml' : 'g'}` : '?'}</b><span>${esc(i.x ? i.x.n.replace(/ \((?:crud[oa]|crud[oa]s|secas|secos|lata|bote)\)/, '') : i.n || '')}${m ? `<small>${esc(m)}</small>` : ''}${camFila(r, i, j, st)}</span></li>`; }).join('')}${r.desp ? `<li class="desp"><b>Despensa</b><span>${esc(r.desp)}</span></li>` : ''}</ul><div class="more"><button class="btn sec sm" data-a="recCart">${ic('cart')} A la compra</button><button class="btn sec sm" data-a="recShare">${ic('share')} Compartir</button></div><button class="link camx" data-a="camM" aria-pressed="${!!st.camM}">${ic('swap')} ${st.camM ? 'Dejar de cambiar' : 'Cambiar un ingrediente'}</button></section>
    ${camNota(r)}${r.pas.length ? `<section><div class="cardh"><h3>Preparación</h3>${r.pas.length > 1 ? `<button class="link" data-a="recCook">${ic('play', 1)} Paso a paso</button>` : ''}</div><ol class="tips">${r.pas.map(p => `<li>${esc(p)}</li>`).join('')}</ol></section>` : ''}${r.tip ? `<p class="rtip">${ic('spark')}<span>${esc(r.tip)}</span></p>` : ''}${r.mia ? `<div class="sech"><button class="btn sec" data-a="mrEdit">${ic('pen')} Editar</button><button class="btn ghost danger" data-a="mrDel">Borrar</button></div>` : ''}`,
    f: `<select class="in" data-f="recMeal" aria-label="Comida">${MEALS.map(([q, l]) => `<option value="${q}"${st.meal === q ? ' selected' : ''}>${l}${st.date !== ds() ? ' · ' + esc(fday(st.date).toLowerCase()) : ''}</option>`).join('')}</select><select class="in rsel" data-f="recCom" aria-label="Cuánto has comido">${[...new Set([.5, .75, 1, 1.25, 1.5, 1.75, 2, 3, st.com])].sort((a, b) => a - b).map(x => `<option value="${x}"${st.com === x ? ' selected' : ''}>${x === 1 ? '1 ración' : `${frac(x)} ${x < 1 ? 'ración' : 'raciones'}`}</option>`).join('')}</select><button class="btn pri" data-a="recAdd">Añadir · ${n0(r.per.k * st.com)} kcal</button>`};
}
FC.recMeal = (t, ev, o) => { o.st.meal = t.value; }; FC.recCom = (t, ev, o) => { o.st.com = +t.value; renderSheet(o); };
A.recRac = (t, ev, o) => { o.st.rac = clamp(o.st.rac + +t.dataset.d, 1, 20); renderSheet(o); };
A.recFav = (t, ev, o) => { const a = S.fav || (S.fav = []), i = a.indexOf(o.id); if (i >= 0) a.splice(i, 1); else a.unshift(o.id); touchS(); renderSheet(o); toast(i >= 0 ? 'Fuera de favoritas' : 'Guardada en favoritas'); };
A.recAdd = (t, ev, o) => { const r = recSt(o), f = recFood(r), g = Math.round(r.tot.g / r.rac * o.st.com), day = ensureDay(o.st.date); day.m[o.st.meal].push({k: uid(), fid: r.id, n: r.n, g, f: snap(f), ...camCx(r)}); saveD(day); afterAdd(o.st.date, `${r.n}: añadido a ${MN[o.st.meal].toLowerCase()}`); };
const recTxt2 = (r, rac) => { const k = rac / r.rac; return `${r.n}\n${plural(rac, 'ración', 'raciones')} · ${gProt(r)} por ración\n\nIngredientes\n${r.ing.map(i => `· ${gRed(i.g * k)} ${i.x && i.x.l ? 'ml' : 'g'} de ${i.x ? i.x.n : i.n}`).join('\n')}${r.desp ? `\n· ${r.desp}` : ''}${r.pas.length ? `\n\nPreparación\n${r.pas.map((p, i) => `${i + 1}. ${p}`).join('\n')}` : ''}\n\nReceta de Novalift`; };
async function shareTxt(title, text, url){ try { if (navigator.share) { await navigator.share(url ? {title, text, url} : {title, text}); return; } } catch (e) { if (e && e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(url ? `${text}\n${url}` : text); toast('Copiado: pégalo donde quieras'); } catch (e) { toast('No se ha podido compartir'); } }
/* ----- paso a paso: letra grande y temporizador ----- */
A.recCook = (t, ev, o) => cookSheet(o.id);
const minDe = s => { const m = s.match(/(\d+)(?:-(\d+))?\s*(min|segundos)/); return m ? (+(m[2] || m[1])) * (m[3] === 'min' ? 60 : 1) : 0; };
function cookSheet(id){
  const r = recById(id); if (!r) return; if (typeof wakeOn === 'function') wakeOn();
  openSheet({kind: 'cook', cls: 'tall', id, st: {i: 0}, onClose: () => { if (!LIVE.w && typeof wakeOff === 'function') wakeOff(); }, render: o => { const i = o.st.i, p = r.pas[i], s = minDe(p); return {h: `<div class="shtt"><h2>${esc(r.n)}</h2><p class="muted small">Paso ${i + 1} de ${r.pas.length}</p></div>${VOZ ? `<button class="icb${cookVoz ? ' fav' : ''}" data-a="cookV" aria-pressed="${!!cookVoz}" aria-label="Leer los pasos en voz alta" style="${cookVoz ? 'color:var(--acc)' : ''}">${ic('voz')}</button>` : ''}${xBtn}`, b: `<div class="wudots">${r.pas.map((x, j) => `<i class="${j < i ? 'ok' : j === i ? 'on' : ''}"></i>`).join('')}</div><p class="cookp">${esc(p)}</p>${s ? `<button class="btn sec" data-a="cookT" data-s="${s}" style="align-self:center">${ic('timer')} Temporizador de ${s >= 60 ? n0(s / 60) + ' min' : s + ' s'}</button>` : ''}`, f: `<button class="btn sec" data-a="cookN" data-d="-1"${i ? '' : ' disabled'}>Anterior</button><button class="btn pri" data-a="cookN" data-d="1">${i < r.pas.length - 1 ? 'Siguiente' : 'Terminar'}</button>`}; }});
}
A.cookN = (t, ev, o) => { const r = recById(o.id), n = o.st.i + +t.dataset.d; if (n >= r.pas.length) { closeSheet(o); toast('¡Buen provecho!'); return; } o.st.i = Math.max(0, n); renderSheet(o); cookLee(o); };
A.cookT = t => { audioOn(); restStart(+t.dataset.s, 'cocina'); toast('Temporizador en marcha'); };
/* ----- lista de la compra ----- */
function shopAdd(L){ const a = S.shop || (S.shop = []); for (const i of L) { const e = i.f && a.find(x => x.f === i.f && !x.ok); if (e) e.g = Math.round((+e.g || 0) + i.g); else a.push({k: uid(), f: i.f || '', n: i.n, g: Math.round(i.g || 0), c: i.c || '', ok: 0}); } if (a.length > 200) a.splice(0, a.length - 200); touchS(); }
A.recCart = (t, ev, o) => { const r = recById(o.id), k = o.st.rac / r.rac; shopAdd(r.ing.map(i => ({f: i.f, n: i.x ? i.x.n.replace(/ \((?:crud[oa]s?|secas|secos)\)/, '') : i.n, g: i.g * k, c: i.x ? i.x.cat : ''}))); toast('Añadido a la lista de la compra'); };
const shopQ = x => `${gRed(x.g)} ${(foodById(x.f) || {}).l ? 'ml' : 'g'}`, SHOPC = {plato: 'Despensa', cereal: 'Pan, pasta y arroz', tuberculo: 'Patatas y boniatos'};
function shopHTML(){
  const a = S.shop || [], C = Object.keys(CATS), ord = x => (C.indexOf(x.c) + 1) || 99, pen = a.filter(x => !x.ok).sort((p, q) => ord(p) - ord(q) || p.n.localeCompare(q.n, 'es')), ok = a.filter(x => x.ok); let c = null;
  const row = x => `<li class="${x.ok ? 'ok' : ''}"><button data-a="shopTog" data-k="${esc(x.k)}" aria-pressed="${!!x.ok}"><i>${ic('check')}</i><span>${esc(x.n)}</span>${x.g ? `<b>${shopQ(x)}</b>` : ''}</button></li>`;
  return `<div class="custom"><input class="in" id="shopNew" placeholder="Añadir algo a la lista" aria-label="Añadir algo a la lista" data-f="shopNew" data-enter="shopPut" autocomplete="off" enterkeyhint="done"><button class="btn acc" data-a="shopPut">Añadir</button></div>${pen.length ? `<ul class="shop">${pen.map(x => { const h = x.c !== c ? `<li class="cat">${esc(SHOPC[x.c] || CATS[x.c] || 'Otras cosas')}</li>` : ''; c = x.c; return h + row(x); }).join('')}</ul>` : `<p class="empty">${ok.length ? 'Ya lo tienes todo.' : 'La lista está vacía. Añade los ingredientes desde cualquier receta con «A la compra» o crea el menú de la semana. Lo que taches pasará a tu despensa.'}</p>${ok.length ? '' : `<button class="btn sec wide" data-a="semOpen">${ic('sem')} Menú de la semana</button>`}`}${ok.length ? `<h3>En el carro</h3><p class="muted small" style="margin:-4px 0 0">Lo que tachas pasa a tu despensa.</p><ul class="shop">${ok.map(row).join('')}</ul>` : ''}${a.length ? `<div class="more"><button class="btn sec" data-a="shopSend">${ic('share')} Enviar lista</button>${ok.length ? '<button class="btn sec" data-a="shopClr">Quitar tachados</button>' : ''}</div><button class="btn ghost danger" data-a="shopAll">Vaciar la lista</button>` : ''}`;
}
let shopNw = ''; FI.shopNew = t => { shopNw = t.value; };
A.shopPut = (t, ev, o) => { const n = shopNw.trim().slice(0, 60); if (!n) return; shopNw = ''; shopAdd([{n: cap(n), g: 0}]); renderSheet(o); const i = $('#shopNew', o.el); if (i) i.focus(); };
A.shopTog = (t, ev, o) => { const x = (S.shop || []).find(q => q.k === t.dataset.k); if (!x) return; x.ok = x.ok ? 0 : 1; touchS(); renderSheet(o); };
A.shopClr = (t, ev, o) => { S.shop = S.shop.filter(x => !x.ok); touchS(); renderSheet(o); };
A.shopAll = async (t, ev, o) => { if (!await ask({t: '¿Vaciar la lista?', ok: 'Vaciar', danger: true})) return; S.shop = []; touchS(); renderSheet(o); };
A.shopSend = () => shareTxt('Lista de la compra', 'Lista de la compra\n' + (S.shop || []).filter(x => !x.ok).map(x => `· ${x.n}${x.g ? ` (${shopQ(x)})` : ''}`).join('\n'));
/* ----- mis platos ----- */
function minesHTML(){ const L = mine(); return `<button class="btn acc" data-a="rxNew">${ic('foto')} Desde una captura o un texto</button><button class="btn sec" data-a="mrNew">${ic('plus')} Crear un plato a mano</button>${L.length ? L.map(r => `<button class="frow" data-a="recOpen" data-id="${esc(r.id)}">${recImg(r) ? `<span class="gsic rcm"><img src="${recImg(r)}" alt=""></span>` : ''}<span class="fn">${esc(r.n)}<small>${gProt(r)} · ${plural(r.rac, 'ración', 'raciones')}</small></span>${ic('right')}</button>`).join('') : '<p class="empty">Junta varios alimentos en un plato (tu desayuno de siempre, tu tupper…) y apúntalo después con un toque.</p>'}<p class="note">También puedes guardar una comida que ya tengas apuntada: toca los tres puntos de esa comida en Nutrición.</p>`; }
function mrSheet(r){
  const st = r ? {id: r.id, n: r.n, rac: r.rac || 1, ing: r.ing.map(i => ({f: i.f, n: i.n || (foodById(i.f) || {}).n, g: i.g, m: i.m, o: i.o, d: i.d})), pas: r.pas || '', q: '', des: r.des || '', min: r.min || '', ant: r, nuevo: !r.id} : {id: '', n: '', rac: 1, ing: [], pas: '', q: '', des: '', min: '', nuevo: true};
  openSheet({kind: 'mr', cls: 'tall', st, render: o => { const s = o.st; return {h: `<h2>${s.id ? (s.ant && s.ant.rx ? 'Revisar receta' : 'Editar plato') : 'Crear un plato'}</h2>${xBtn}`, b: `<label class="f">Nombre<input class="in" data-f="mrN" value="${esc(s.n)}" placeholder="Ej.: Mi tupper de arroz y pollo" autocomplete="off"></label><section><h3>Ingredientes</h3><div id="mrIng">${mrIng(s)}</div><div class="sbox">${ic('search')}<input class="in" data-f="mrQ" placeholder="Busca y toca para añadir" value="${esc(s.q)}" aria-label="Buscar ingrediente" autocomplete="off"></div><div id="mrRes">${mrRes(s)}</div></section><div class="two"><label class="f">¿Para cuántas raciones es?<input class="in" inputmode="numeric" data-f="mrR" value="${esc(ins(s.rac))}" autocomplete="off"></label><label class="f">Minutos (si quieres)<input class="in" inputmode="numeric" data-f="mrM" value="${esc(ins(s.min))}" autocomplete="off"></label></div>${s.des || (s.ant && s.ant.rx) ? `<label class="f">Despensa (sal, especias…)<input class="in" data-f="mrD" value="${esc(s.des)}" autocomplete="off"></label>` : ''}<label class="f">Preparación (si quieres)<textarea class="in" data-f="mrP" placeholder="Un paso por línea">${esc(s.pas)}</textarea></label>`, f: `<button class="btn pri" data-a="mrSave">Guardar ${s.ant && s.ant.rx ? 'receta' : 'plato'}</button>`}; }});
}
const mrX = i => foodById(i.f) || (i.m ? {...i.m, n: i.n} : null);
const mrTot = s => { const t = macSum(s.ing.map(i => ({x: mrX(i), g: num(i.g) || 0}))), r = Math.max(1, Math.round(num(s.rac)) || 1); return s.ing.length ? `<p class="mrt">Por ración: ${n0(t.k / r)} kcal · P ${n0(t.p / r)} · H ${n0(t.c / r)} · G ${n0(t.f / r)}</p>` : ''; };
const mrIng = s => s.ing.length ? `<ul class="ring ed">${s.ing.map((i, j) => `<li><input class="in" inputmode="decimal" data-f="mrG" data-j="${j}" value="${esc(ins(i.g))}" aria-label="Gramos de ${esc(i.n)}"><small>${(mrX(i) || {}).l ? 'ml' : 'g'}</small><button class="mrc${!mrX(i) ? ' no' : i.d ? ' du' : ''}" data-a="mrCam" data-j="${j}" aria-label="Cambiar ${esc(i.n)}"><b>${esc(mrX(i) ? i.n : `¿Qué es «${i.n}»?`)}</b>${i.o ? `<em>${esc(i.o)}</em>` : ''}</button><button class="icb" data-a="mrQuit" data-j="${j}" aria-label="Quitar ${esc(i.n)}">${ic('x')}</button></li>`).join('')}</ul><div id="mrTot">${mrTot(s)}</div>` : '<p class="empty">Añade el primer ingrediente con el buscador.</p>';
const mrRes = s => s.q.trim() ? (foodSearch(s.q).slice(0, 8).map(f => `<button class="frow" data-a="mrPut" data-id="${esc(f.id)}"><span class="fn">${esc(f.n)}<small>${n0(f.k)} kcal · P ${n1(f.p)} · H ${n1(f.c)} · G ${n1(f.f)}</small></span>${ic('plus')}</button>`).join('') || '<p class="empty">No está. Puedes crearlo a mano o escanearlo desde Nutrición y volver.</p>') : '';
/* cambiar un ingrediente por otro */
A.mrCam = (t, ev, o) => { const i = o.st.ing[+t.dataset.j]; if (!i) return; openSheet({kind: 'mrp', cls: 'tall', st: {q: i.n, i, o}, render: p => ({h: `<h2>Elige el alimento</h2>${xBtn}`, b: `${i.o ? `<p class="note" style="margin:0">En la receta pone: «${esc(i.o)}»</p>` : ''}<div class="sbox">${ic('search')}<input class="in" data-f="mrQ2" value="${esc(p.st.q)}" aria-label="Buscar alimento" autocomplete="off"></div><div id="mrP2">${mrPick(p)}</div><button class="btn sec" data-a="mfNew">${ic('pen')} Crear a mano</button>`})}); };
const mrPick = p => txPick(p).replace(/data-a="txEl"/g, 'data-a="mrEl"'); FI.mrQ2 = (t, ev, p) => { p.st.q = t.value; $('#mrP2', p.el).innerHTML = mrPick(p); };
A.mrEl = (t, ev, p) => { const f = foodById(t.dataset.id), {i, o} = p.st; if (!f) return; const nv = !mrX(i); i.f = f.id; i.n = f.n; delete i.m; delete i.d; if (nv && !(num(i.g) > 0)) { const x = i.o && rxIng(i.o); i.g = (x && x.g) || (f.un && f.un[0] && f.un[0][1]) || 100; } closeSheet(p); $('#mrIng', o.el).innerHTML = mrIng(o.st); };
FI.mrM = (t, ev, o) => { o.st.min = t.value; }; FI.mrD = (t, ev, o) => { o.st.des = t.value; };
FI.mrN = (t, ev, o) => { o.st.n = t.value; }; FI.mrP = (t, ev, o) => { o.st.pas = t.value; }; FI.mrQ = (t, ev, o) => { o.st.q = t.value; $('#mrRes', o.el).innerHTML = mrRes(o.st); };
FI.mrR = (t, ev, o) => { o.st.rac = t.value; const e = $('#mrTot', o.el); if (e) e.innerHTML = mrTot(o.st); }; FI.mrG = (t, ev, o) => { const i = o.st.ing[+t.dataset.j]; if (i) i.g = t.value; const e = $('#mrTot', o.el); if (e) e.innerHTML = mrTot(o.st); };
A.mrPut = (t, ev, o) => { const f = foodById(t.dataset.id); if (!f) return; o.st.ing.push({f: f.id, n: f.n, g: S.lastG[f.id] || (f.un && f.un[0] && f.un[0][1]) || 100}); o.st.q = ''; const q = $('[data-f="mrQ"]', o.el); if (q) { q.value = ''; q.focus(); } $('#mrRes', o.el).innerHTML = ''; $('#mrIng', o.el).innerHTML = mrIng(o.st); };
A.mrQuit = (t, ev, o) => { o.st.ing.splice(+t.dataset.j, 1); $('#mrIng', o.el).innerHTML = mrIng(o.st); };
A.mrNew = () => mrSheet(null); A.mrEdit = (t, ev, o) => { const r = (S.mrec || []).find(x => x.id === o.id); if (r) mrSheet(r); };
A.mrSave = (t, ev, o) => {
  const s = o.st, n = s.n.trim().slice(0, 70), ing = s.ing.map(i => { const x = mrX(i); return {f: i.f, n: i.n, g: Math.round((num(i.g) || 0) * 10) / 10, ...(i.o ? {o: i.o} : {}), ...(FOODM[i.f] || !x ? {} : {m: snap(x)}), ...(x ? {} : {d: 1})}; }).filter(i => i.g > 0 || i.d); if (!n) { toast('Ponle un nombre'); return; } if (!ing.length) { toast('Añade al menos un ingrediente'); return; }
  for (const i of ing) if (i.m) delete i.m.ad; const r = {id: s.id || 'mr' + uid(), n, rac: clamp(Math.round(num(s.rac)) || 1, 1, 30), ing, pas: String(s.pas || '').slice(0, 4000)}, e = s.ant && s.ant.id ? s.ant : {}; if (String(s.des).trim()) r.des = String(s.des).trim().slice(0, 240); if (num(s.min) > 0) r.min = Math.round(num(s.min)); for (const k of ['rx', 'dice', 'mac']) if (e[k]) r[k] = e[k]; if (r.mac && r.ing.every(i => !i.d) && (e.ing || []).some(i => i.d)) delete r.mac; { const q = rxFin({n: r.n, ing: r.ing.filter(i => i.f), rac: r.rac}); r.mo = e.mo && e.n === r.n ? e.mo : q.mo; if (q.dib) r.dib = q.dib; } const a = S.mrec || (S.mrec = []), j = a.findIndex(x => x.id === r.id); if (j >= 0) a[j] = r; else a.unshift(r); if (a.length > 150) a.length = 150; untomb('m', r.id); touchS(); closeSheet(o);
  for (const x of SH) if (x.kind === 'rec' || (x.kind === 'rs' && x.id === r.id)) renderSheet(x); if (!SH.length) render(); toast(e.rx ? 'Receta guardada' : 'Plato guardado en «Mis platos»');
};
A.mrDel = async (t, ev, o) => { if (!await ask({t: '¿Borrar este plato?', m: 'Lo que ya tengas apuntado en el diario se mantiene.', ok: 'Borrar', danger: true})) return; S.mrec = (S.mrec || []).filter(x => x.id !== o.id); tomb('m', o.id); touchS(); closeSheet(o); const h = SH.find(x => x.kind === 'rec'); if (h) renderSheet(h); };
/* ----- menú de cada comida: guardar como plato, copiar, vaciar ----- */
A.mealMenu = t => {
  const mk = t.dataset.m, d = NV.date, list = (dayObj(d).m || {})[mk] || [], ay = ((dayObj(addD(d, -1)).m || {})[mk] || []);
  menu(MN[mk], [ay.length ? {l: 'Repetir lo de ayer', ic: 'copy', fn: () => mealCopy(addD(d, -1), d, mk)} : null, list.length ? {l: 'Guardar como plato', ic: 'recipe', fn: () => mrSheet({id: '', n: '', rac: 1, ing: list.map(e => ({f: e.fid || 'e' + e.k, n: e.n, g: e.g, m: e.f})), pas: ''})} : null, list.length && d !== ds() ? {l: 'Copiar a hoy', ic: 'copy', fn: () => mealCopy(d, ds(), mk)} : null, {l: 'Buscar una receta', ic: 'food', fn: () => recHub('r', {tag: RMK[mk]})}, list.length ? {l: mk === 'pre' ? 'Vaciar el preentreno' : 'Vaciar esta comida', ic: 'trash', danger: true, fn: () => { const day = ensureDay(d), old = day.m[mk]; day.m[mk] = []; saveD(day); render(); toast(mk === 'pre' ? 'Preentreno vaciado' : `${MN[mk]}: vacía`, () => { day.m[mk] = old; saveD(day); render(); }); }} : null].filter(Boolean));
};
function mealCopy(a, b, mk){ const src = ((dayObj(a).m || {})[mk] || []); if (!src.length) return; const day = ensureDay(b), ks = []; for (const e of src) { const n = {...clone(e), k: uid()}; ks.push(n.k); day.m[mk].push(n); } saveD(day); NV.date = b; render(); toast(`${MN[mk]}: copiado`, () => { day.m[mk] = day.m[mk].filter(e => !ks.includes(e.k)); saveD(day); render(); }); }
A.mealAyer = t => mealCopy(addD(NV.date, -1), NV.date, t.dataset.m);
SECTIONS.push({t: 'Recetas', k: 'recetas cocina cocinar receta plato comida ideas saludable', ic: 'recipe', fn: () => recHub('r')}, {t: 'Mis platos', k: 'mis platos crear plato receta propia tupper', ic: 'recipe', fn: () => recHub('m')}, {t: 'Lista de la compra', k: 'lista compra supermercado ingredientes', ic: 'cart', fn: () => recHub('l')});

/* ===== entreno: superseries, nota de la sesión, peso por lado, programas y compartir rutinas ===== */
IC.link = '<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>';
IC.prog = '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4M8 14h3M8 17h6"/>';
IC.qr = '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.5v2.5H14zM17.5 17.5H20V20h-2.5zM20 14h-1M14 20h1"/>';
/* ----- superseries: un ejercicio con sn va unido al siguiente ----- */
function ssNext(i, a = ED ? ED.w.ex : []){ return a[i] && a[i].sn && a[i + 1] ? i + 1 : -1; }
function ssFirst(i, a = ED ? ED.w.ex : []){ let k = i; while (k > 0 && a[k - 1] && a[k - 1].sn) k--; return k; }
const ssIn = (i, a) => ssNext(i, a) >= 0 || (i > 0 && ssNext(i - 1, a) === i);
const ssCls = i => ssIn(i) ? ` ss${ssNext(i) >= 0 ? ' ssn' : ''}${ssFirst(i) === i ? ' ss0' : ''}` : '';
const ssTag = i => ssIn(i) && ssFirst(i) === i ? `<span class="sstag">${ic('link')} Superserie</span>` : '';
const ssIr = i => { setTimeout(() => { const el = $(`#wkBody .exb[data-ei="${i}"]`); if (el) el.scrollIntoView({block: 'start', behavior: 'smooth'}); }, 120); };
/* tras marcar una serie: ¿hay descanso o toca el siguiente de la superserie? */
function ssDone(i){
  const a = ED.w.ex, n = ssNext(i); if (n >= 0 && a[n].sets.some(s => !s.done)) { ssIr(n); return false; }
  const f = ssFirst(i); if (f !== i && a.slice(f, i + 1).some(e => e.sets.some(s => !s.done))) ssIr(f); return true;
}
A.rtSn = (t, ev, o) => { const e = o.st.r.ex[+t.dataset.i]; if (e.sn) delete e.sn; else e.sn = 1; renderSheet(o); };
/* ----- nota de la sesión ----- */
FI.wNote = t => { if (!ED) return; ED.w.no = t.value.slice(0, 600); saveED(); };
FI.wNoteS = (t, ev, o) => { const w = W[o.id]; if (!w) return; const v = t.value.slice(0, 600); if (v.trim()) w.no = v; else delete w.no; saveW(w); };
/* ----- máquinas en las que se apunta el peso de cada lado ----- */
const ladoX = id => (S.exm[id] || {}).lado ? 2 : 1;
FC.exmLado = (t, ev, o) => { const m = exm(o.id); if (t.value === '1') m.lado = 1; else delete m.lado; touchS(); renderSheet(o); toast(t.value === '1' ? 'El volumen y los rangos cuentan los dos lados' : 'El peso que apuntas es el total'); };
/* ----- programas ----- */
const NIV = ['', 'Principiante', 'Intermedio', 'Avanzado'];
const PROGS = [
  ['fb3', 'Cuerpo completo', 1, 3, 'g', 'Tres días y todo el cuerpo en cada uno, casi todo con máquinas. Es lo que más rinde al empezar o si solo puedes ir tres días.', [
    ['Cuerpo completo A', 'pre 3 8-12 120;ppm 3 8-12 90;jal 3 8-12 90;cfs 3 10-15 75;elq 3 12-15 60;crm 3 12-15 60'],
    ['Cuerpo completo B', 'gob 3 8-12 120;rsp 3 8-12 90;pim 3 8-12 90;htm 3 8-12 90;cma 2 10-12 60;tcu 2 10-15 60'],
    ['Cuerpo completo C', 'smp 3 8-10 120;rma 3 8-12 90;pec 3 10-15 75;cft 3 10-15 75;phm 3 8-12 90;pla 3 30-45 60']]],
  ['tp4', 'Torso y pierna', 2, 4, 'g', 'Cuatro días: dos de torso y dos de pierna. Cada músculo trabaja dos veces por semana, con un día más pesado y otro de más repeticiones.', [
    ['Torso A', 'pb 4 6-8 150;rba 4 6-8 120;phm 3 8-10 90;jal 3 8-12 90;elm 3 12-15 60;tcu 3 10-15 60 +;cma 3 10-12 75'],
    ['Pierna A', 'sen 4 6-8 180;pmr 3 8-10 120;ext 3 10-15 75;cft 3 10-15 75;gpi 4 10-15 60;crp 3 10-15 60'],
    ['Torso B', 'pim 4 8-10 120;jae 4 8-12 90;cpo 3 12-15 60;rsp 3 8-12 90;fpu 3 12-15 60;tov 3 10-15 60 +;cmt 3 10-12 75'],
    ['Pierna B', 'pre 4 10-12 120;htb 4 8-10 120;bul 3 8-10 90;cfs 3 10-15 75;gse 4 12-15 60;elc 3 10-15 60']]],
  ['ppl', 'Empuje, tirón y pierna', 2, 6, 'g', 'Tres rutinas en rotación. Con seis días das dos vueltas; con tres o cuatro, sigues por donde te quedaste.', [
    ['Empuje', 'pb 4 6-10 150;pim 3 8-12 90;phq 3 8-12 90;elm 4 12-15 60;cpo 3 12-15 60;tcu 3 10-15 60;tov 2 12-15 60'],
    ['Tirón', 'dom 4 5-10 120;rma 4 8-12 90;pul 3 10-15 75;fpu 3 12-15 60;cbz 3 8-12 75;cmt 3 10-12 60'],
    ['Pierna', 'sen 4 6-10 180;pre 3 10-12 120;pmr 3 8-10 120;cfs 3 10-15 75;ext 3 12-15 60;gpi 4 10-15 60']]],
  ['fza', 'Fuerza en básicos', 2, 3, 'g', 'Pocas repeticiones y descansos largos en los ejercicios grandes. Suma el salto más pequeño de discos cuando completes todas las series.', [
    ['Fuerza A', 'sen 5 5 180;pb 5 5 180;rba 4 6-8 150;pla 3 40-60 60'],
    ['Fuerza B', 'pmu 4 4-6 210;pmi 5 5 180;dom 4 5-8 150;elc 3 8-12 60'],
    ['Fuerza C', 'sen 4 6-8 180;pce 4 6-8 150;htb 4 6-8 150;rmu 3 8-10 90']]],
  ['glu', 'Glúteo y pierna', 2, 3, 'g', 'Dos días centrados en glúteo y pierna y uno de torso para compensar.', [
    ['Glúteo A', 'htb 4 8-10 120;bul 3 8-12 90;pmr 3 8-12 120;pgl 3 12-15 60;abd 3 15-20 60;crp 3 12-15 60'],
    ['Torso', 'jal 3 8-12 90;ppm 3 8-12 90;rsp 3 8-12 90;elm 3 12-15 60;tcu 2 10-15 60 +;cma 2 10-12 60'],
    ['Glúteo B', 'pre 4 10-12 120;htm 4 10-12 90;cfs 3 10-15 75;gmq 3 12-15 60;adu 3 12-15 60;gpi 3 12-15 60']]],
  ['exp', 'Exprés en superseries', 1, 3, 'g', 'Unos 40 minutos. Los ejercicios van por parejas sin descanso entre ellos, para días con poco tiempo.', [
    ['Exprés A', 'ppm 3 8-12 0 +;rma 3 8-12 90;pre 3 10-12 0 +;crm 3 12-15 90;elq 3 12-15 0 +;tcu 3 10-15 60'],
    ['Exprés B', 'jal 3 8-12 0 +;phq 3 8-12 90;cfs 3 10-15 0 +;ext 3 10-15 90;cma 3 10-12 0 +;pla 3 30-40 60'],
    ['Exprés C', 'pbm 3 8-12 0 +;rmu 3 8-12 90;zan 3 10-12 0 +;gpi 3 12-15 90;elm 3 12-15 0 +;crp 3 12-15 60']]],
  ['cas', 'En casa con mancuernas', 1, 3, 'g', 'Solo hacen falta un par de mancuernas y un trozo de suelo.', [
    ['En casa A', 'gob 4 10-15 90;kfl 4 fallo 90;rmu 4 8-12 90;elm 3 12-15 60;cma 3 10-12 60;pla 3 30-45 60'],
    ['En casa B', 'zan 3 10-12 90;phm 4 8-12 90;rmu 3 10-15 90;kpg 3 15-20 60;teu 3 10-15 60;kcr 3 15-20 60'],
    ['En casa C', 'bul 3 8-12 90;kfi 3 fallo 90;cmt 3 10-12 60;phm 3 10-12 90;kfe 3 10-15 60;kpc 3 20-30 45']]],
  ['ca1', 'Calistenia desde cero', 1, 3, 'c', 'Las bases con tu propio peso: empujar, tirar, pierna y abdomen. Solo necesitas una barra baja y el suelo.', [
    ['Calistenia A', 'kfi 4 8-12 90;kas 4 8-12 90;ksq 3 15-20 60;kpg 3 12-20 60;pla 3 20-40 60;kbh 2 20-40 60'],
    ['Calistenia B', 'kfr 4 8-12 90;kde 3 8-10 75;kzb 3 10-12 75;kfe 3 8-12 75;khh 3 15-30 60;kpc 3 15-30 45'],
    ['Calistenia C', 'kfi 3 fallo 90;kap 4 6-10 90;kbu 3 8-10 75;kft 3 5-10 75;krt 3 8-12 60;kmt 3 20-30 45']]],
  ['ca2', 'Tus primeras dominadas', 1, 3, 'c', 'Para pasar de cero a varias dominadas: bajadas lentas, goma y mucho trabajo de tirón.', [
    ['Dominadas A', 'kdx 4 3-5 120;kap 4 8-12 90;kde 3 8-10 60;kfl 3 fallo 90;pla 3 30-45 60'],
    ['Dominadas B', 'kdg 5 5-8 120;kas 3 8-12 90;kbc 3 8-12 60;ksq 3 15-20 60;kbh 3 20-40 60'],
    ['Dominadas C', 'kdx 3 3-5 120;kdg 3 6-8 90;kap 3 fallo 90;kfe 3 8-12 75;krt 3 8-12 60']]],
  ['ca3', 'Calistenia intermedia', 2, 4, 'c', 'Empuje, tirón y pierna, más un día de habilidades: pino, front lever y L-sit.', [
    ['Empuje en barras', 'fon 4 6-12 120;kfp 4 8-15 90;kfk 4 6-10 90;kft 3 8-15 75;pla 3 45-60 60'],
    ['Tirón en barras', 'dom 5 5-10 120;kds 3 6-10 90;kap 3 10-15 75;kbc 3 8-12 60;elc 4 8-12 75'],
    ['Pierna y abdomen', 'kps 4 4-8 90;kbu 3 10-15 75;kns 4 3-6 90;kgp 4 12-20 45;khh 3 30-45 60'],
    ['Habilidades', 'kpi 4 20-45 120;klt 5 8-15 120;kls 4 8-20 90;kpn 4 10-20 90;kds 3 5-8 120']]]
].map(([id, n, niv, dias, m, d, R]) => ({id, n, niv, dias, m, d, rut: R.map(([rn, x]) => ({n: rn, ...(m === 'c' ? {m: 'c'} : {}), ex: x.split(';').map(e => { const [i, s, r, t, sn] = e.split(' '); return {id: i, sets: +s, reps: r === 'fallo' ? 'fallo' : r, rest: +t, ...(sn ? {sn: 1} : {})}; })}))}));
const exLin = e => `${/fallo/i.test(e.reps || '') ? `${e.sets} series al fallo` : `${e.sets} × ${esc(e.reps || '—')}${exType(e.id) === 't' ? ' s' : ''}`}`;
/* fotos de los ejercicios principales de una rutina */
const progPics = L => { const v = []; for (const r of L) for (const e of r.ex.slice(0, 2)) if (!v.includes(e.id) && v.length < 4) v.push(e.id); return `<span class="ppics">${v.map(i => anMini(i)).join('')}</span>`; };
function progSheet(){
  openSheet({kind: 'progs', cls: 'tall', render: () => { const c = modeOf(), L = PROGS.filter(p => c === 'gc' || p.m === c); return {h: `<h2>Programas</h2>${xBtn}`, b: `<p class="muted">Rutinas ya pensadas para usar tal cual o cambiarlas a tu gusto. La app va eligiendo la que toca cada día.</p>${L.map(p => `<button class="pcard" data-a="progOpen" data-id="${p.id}">${progPics(p.rut)}<b>${esc(p.n)}</b><span class="muted small">${p.dias} días · ${NIV[p.niv].toLowerCase()} · unos ${estMin(p.rut[0])} min</span><span class="pdesc">${esc(p.d)}</span></button>`).join('')}`}; }});
}
A.progs = () => progSheet();
A.progOpen = t => { const p = PROGS.find(x => x.id === t.dataset.id); if (p) rutPrev({n: p.n, sub: `${p.dias} días por semana · ${NIV[p.niv].toLowerCase()}`, d: p.d, rut: p.rut, prog: 1}); };
/* vista previa de un programa o de una rutina compartida */
function rutPrev(x){
  openSheet({kind: 'rprev', cls: 'tall', st: x, render: o => { const p = o.st; return {h: `<div class="shtt"><h2>${esc(p.n)}</h2><p class="muted small">${esc(p.sub)}</p></div>${xBtn}`,
    b: `${p.d ? `<p>${esc(p.d)}</p>` : ''}${p.rut.map(r => `<section class="card alt"><div class="cardh"><h3>${esc(r.n)}</h3><span class="muted small">unos ${estMin(r)} min</span></div>${r.ex.map((e, i) => `<button class="exrow${ssIn(i, r.ex) ? ' ssr' + (ssNext(i, r.ex) < 0 ? ' ssz' : '') : ''}" data-a="exOpen" data-id="${esc(e.id)}">${exThumb(e.id, 'sm')}<span class="exn2">${esc(exName(e.id))}<small>${exLin(e)}${e.sn && r.ex[i + 1] ? ' · superserie' : e.rest ? ` · descanso ${mmss(e.rest)}` : ''}</small></span></button>`).join('')}</section>`).join('')}`,
    f: `<button class="btn pri" data-a="rutUsar">${p.prog ? 'Usar este programa' : p.rut.length > 1 ? `Guardar las ${p.rut.length} rutinas` : 'Guardar en mis rutinas'}</button>`}; }});
}
A.rutUsar = (t, ev, o) => {
  const p = o.st; matR(); const antes = clone(S.rout); for (const c of p.cex || []) if (!S.cex.some(x => x.id === c.id)) { S.cex.push(c); untomb('x', c.id); }
  const cal = p.rut[0].m === 'c'; if (p.prog) for (const r of S.rout) if (r.plan && (r.m === 'c') === cal) delete r.plan;
  const nue = p.rut.map(r => { const n = {id: 'r' + uid(), n: r.n, ex: clone(r.ex), ...(p.prog ? {plan: 1} : {})}, m = r.m || rGuess(n); if (m) n.m = m; return n; }); S.rout = p.prog ? [...nue, ...S.rout] : [...S.rout, ...nue]; touchS(); closeAll(); go('entreno'); render(); jumpTo('rutinas');
  toast(p.prog ? `Programa listo: empieza por «${nue[0].n}»` : nue.length > 1 ? 'Rutinas guardadas' : 'Rutina guardada', () => { for (const r of nue) tomb('r', r.id); S.rout = antes; touchS(); render(); });
};
/* ----- compartir rutinas con un enlace o un código QR ----- */
const b64u = u8 => { let s = ''; for (const x of u8) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const flujo = async (u8, T, k) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new T(k))).arrayBuffer());
async function rutCod(L, n){
  const cx = [...new Set(L.flatMap(r => r.ex.map(e => e.id)))].filter(i => !LIBM[i]).map(exGet).filter(Boolean).map(e => [e.id, e.n, e.g, e.eq, e.t, e.inc || 2.5, e.m || 'g', e.like || '']);
  const j = new TextEncoder().encode(JSON.stringify([1, n, L.map(r => [r.n, r.m || '', r.ex.map(e => [e.id, +e.sets || 3, e.reps || '', +e.rest || 0, e.sn ? 1 : 0])]), cx]));
  try { return 'z' + b64u(await flujo(j, CompressionStream, 'deflate-raw')); } catch (e) { return 'j' + b64u(j); }
}
async function rutLee(s){
  const m = String(s || '').match(/(?:r=)?([zj])([A-Za-z0-9_-]{16,6000})\s*$/); if (!m) throw new Error('formato'); let u = un64(m[2]); if (m[1] === 'z') u = await flujo(u, DecompressionStream, 'deflate-raw'); if (u.length > 60000) throw new Error('tamaño');
  const [v, n, L, cx] = JSON.parse(new TextDecoder().decode(u)); if (v !== 1 || !Array.isArray(L)) throw new Error('formato'); const tx = (x, k) => String(x == null ? '' : x).replace(/[<>]/g, '').slice(0, k);
  const cex = (Array.isArray(cx) ? cx : []).slice(0, 40).map(c => ({id: tx(c[0], 24).replace(/[^\w-]/g, ''), n: tx(c[1], 60), g: GN[c[2]] ? c[2] : 'pecho', eq: EQ[c[3]] ? c[3] : 'maq', t: TYPES[c[4]] ? c[4] : 'w', inc: clamp(+c[5] || 2.5, .5, 20), m: ['g', 'c', 'gc'].includes(c[6]) ? c[6] : 'g', ...(LIBM[c[7]] ? {like: c[7]} : {})})).filter(c => /^x/.test(c.id) && c.n);
  const ok = new Set(cex.map(c => c.id)), rut = L.slice(0, 12).map(r => ({n: tx(r[0], 50) || 'Rutina', ...(r[1] === 'c' || r[1] === 'g' ? {m: r[1]} : {}), ex: (Array.isArray(r[2]) ? r[2] : []).slice(0, 40).filter(e => exGet(e[0]) || ok.has(e[0])).map(e => ({id: e[0], sets: clamp(Math.round(+e[1]) || 3, 1, 12), reps: tx(e[2], 12), rest: clamp(Math.round(+e[3]) || 0, 0, 900), ...(e[4] ? {sn: 1} : {})}))})).filter(r => r.ex.length);
  if (!rut.length) throw new Error('vacía'); return {n: tx(n, 60) || rut[0].n, rut, cex};
}
/* código QR (modo byte, corrección L), hecho aquí para no depender de nadie */
function qrSvg(txt){
  const B = [...new TextEncoder().encode(txt)], EC = [7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26], NB = [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12];
  const raw = v => { let r = (16 * v + 128) * v + 64; if (v > 1) { const a = (v / 7 | 0) + 2; r -= (25 * a - 10) * a - 55; if (v > 6) r -= 36; } return r >> 3; }; let v = 1; while (v <= 25 && raw(v) - EC[v - 1] * NB[v - 1] < B.length + (v < 10 ? 2 : 3)) v++; if (v > 25) return '';
  const cap = raw(v) - EC[v - 1] * NB[v - 1], bits = []; const put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >> i & 1); }; put(4, 4); put(B.length, v < 10 ? 8 : 16); B.forEach(b => put(b, 8)); put(0, Math.min(4, cap * 8 - bits.length)); while (bits.length % 8) bits.push(0); const D = []; for (let i = 0; i < bits.length; i += 8) D.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let p = 0xec; D.length < cap; p ^= 0xec ^ 0x11) D.push(p);
  /* corrección de errores (Reed-Solomon) */
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = z << 1 ^ (z >> 7) * 0x11d; z ^= (y >> i & 1) * x; } return z & 255; }, nc = EC[v - 1], gen = new Array(nc).fill(0); gen[nc - 1] = 1; let rt = 1; for (let i = 0; i < nc; i++) { for (let j = 0; j < nc; j++) gen[j] = mul(gen[j], rt) ^ (gen[j + 1] || 0); rt = mul(rt, 2); }
  const nb = NB[v - 1], tot = raw(v), cor = nb - tot % nb, lar = tot / nb | 0, bl = []; let k = 0; for (let i = 0; i < nb; i++) { const d = D.slice(k, k += lar - nc + (i < cor ? 0 : 1)), r = new Array(nc).fill(0); for (const b of d) { const f = b ^ r.shift(); r.push(0); gen.forEach((g, j) => { r[j] ^= mul(g, f); }); } bl.push([d, r]); }
  const cw = []; for (let i = 0; i <= lar - nc; i++) for (const [d] of bl) if (i < d.length) cw.push(d[i]); for (let i = 0; i < nc; i++) for (const [, r] of bl) cw.push(r[i]);
  /* dibujo */
  const n = v * 4 + 17, M = Array.from({length: n}, () => new Array(n).fill(0)), F = Array.from({length: n}, () => new Array(n).fill(false)), set = (x, y, b) => { if (x >= 0 && y >= 0 && x < n && y < n) { M[y][x] = b ? 1 : 0; F[y][x] = true; } };
  for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); } for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)); set(cx + dx, cy + dy, d !== 2 && d !== 4); }
  if (v > 1) { const a = (v / 7 | 0) + 2, st = Math.ceil((v * 4 + 4) / (a * 2 - 2)) * 2, P = [6]; for (let p = n - 7; P.length < a; p -= st) P.splice(1, 0, p); P.forEach((x, i) => P.forEach((y, j) => { if ((i === 0 && j === 0) || (i === 0 && j === a - 1) || (i === a - 1 && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); })); }
  const fmt = m => { const d = 8 | m; let r = d; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >> 9) * 0x537; const b = (d << 10 | r) ^ 0x5412, g = i => b >> i & 1; for (let i = 0; i < 6; i++) set(8, i, g(i)); set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, g(i)); for (let i = 0; i < 8; i++) set(n - 1 - i, 8, g(i)); for (let i = 8; i < 15; i++) set(8, n - 15 + i, g(i)); set(8, n - 8, 1); }; fmt(0);
  if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >> 11) * 0x1f25; const b = v << 12 | r; for (let i = 0; i < 18; i++) { const a = n - 11 + i % 3, c = i / 3 | 0; set(a, c, b >> i & 1); set(c, a, b >> i & 1); } }
  let q = 0; for (let x = n - 1; x > 0; x -= 2) { if (x === 6) x = 5; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const X = x - j, y = (x + 1 & 2) === 0 ? n - 1 - i : i; if (!F[y][X] && q < cw.length * 8) { M[y][X] = cw[q >> 3] >> (7 - (q & 7)) & 1; q++; } } }
  const MK = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => ((x / 3 | 0) + (y / 2 | 0)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2], ap = m => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!F[y][x] && MK[m](x, y) === 0) M[y][x] ^= 1; };
  const nota = () => { let s = 0, neg = 0; for (let t = 0; t < 2; t++) for (let y = 0; y < n; y++) { let c = -1, l = 0; for (let x = 0; x < n; x++) { const z = t ? M[x][y] : M[y][x]; if (!t) neg += z; if (z === c) { l++; if (l === 5) s += 3; else if (l > 5) s++; } else { c = z; l = 1; } } } for (let y = 1; y < n; y++) for (let x = 1; x < n; x++) if (M[y][x] === M[y - 1][x] && M[y][x] === M[y][x - 1] && M[y][x] === M[y - 1][x - 1]) s += 3; return s + Math.floor(Math.abs(neg * 20 / (n * n) - 10)) * 10; };
  let mj = 0, best = 1e9; for (let m = 0; m < 8; m++) { ap(m); fmt(m); const s = nota(); if (s < best) { best = s; mj = m; } ap(m); } ap(mj); fmt(mj);
  let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (M[y][x]) { let l = 1; while (x + l < n && M[y][x + l]) l++; d += `M${x + 4} ${y + 4}h${l}v1h-${l}z`; x += l - 1; } return `<svg class="qr" viewBox="0 0 ${n + 8} ${n + 8}" shape-rendering="crispEdges" role="img" aria-label="Código QR"><rect width="${n + 8}" height="${n + 8}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
async function rutShare(L, n){
  if (!L.length) return; const url = location.origin + location.pathname.replace(/index\.html$/, '') + '#r=' + await rutCod(L, n);
  openSheet({kind: 'rshare', cls: 'narrow', st: {url, n, L}, render: o => ({h: `<h2>Compartir ${L.length > 1 ? 'mis rutinas' : 'rutina'}</h2>${xBtn}`, b: `<div class="qrbox">${qrSvg(url) || '<p class="muted">Son demasiados ejercicios para un QR: envía el enlace.</p>'}</div><p class="muted" style="text-align:center">Que lo escanee con la cámara del móvil, o mándale el enlace. Se comparten los ejercicios, las series y los descansos, no tus pesos.</p>`, f: `<button class="btn sec" data-a="rutCopia">${ic('copy')} Copiar</button><button class="btn pri" data-a="rutEnvia">${ic('share')} Enviar enlace</button>`})});
}
A.rutEnvia = (t, ev, o) => shareTxt(o.st.n, `${o.st.n}: mi rutina en Novalift`, o.st.url);
A.rutCopia = async (t, ev, o) => { try { await navigator.clipboard.writeText(o.st.url); toast('Enlace copiado'); } catch (e) { toast('No se ha podido copiar'); } };
A.rutTodas = () => rutShare(routinesV(), 'Mis rutinas');
A.rutImp = () => openSheet({kind: 'rimp', cls: 'narrow', st: {v: '', err: ''}, render: o => ({h: `<h2>Importar rutina</h2>${xBtn}`, b: `<label class="f">Pega el enlace que te han enviado<textarea class="in" data-f="rutPeg" placeholder="https://…#r=…">${esc(o.st.v)}</textarea></label>${o.st.err ? `<p class="err">${esc(o.st.err)}</p>` : ''}`, f: '<button class="btn pri" data-a="rutVer">Ver la rutina</button>'})});
FI.rutPeg = (t, ev, o) => { o.st.v = t.value.trim(); };
const rutAbre = async s => { const x = await rutLee(s); rutPrev({n: x.n, sub: x.rut.length > 1 ? `Te han compartido ${x.rut.length} rutinas` : 'Rutina compartida contigo', rut: x.rut, cex: x.cex}); };
A.rutVer = async (t, ev, o) => { try { const x = await rutLee(o.st.v); closeSheet(o); for (const c of x.cex) if (!exGet(c.id)) TMPX[c.id] = c; await rutAbre(o.st.v); } catch (e) { o.st.err = 'Ese enlace no es de una rutina de Novalift o está incompleto.'; renderSheet(o); } };
/* al abrir la app con un enlace (#r=…) o con un acceso directo del icono */
const ATAJO = {escanear: () => { go('nutricion'); offSheet({date: ds()}); }, comida: () => { go('nutricion'); searchSheet({meal: defMeal(), date: ds()}); }, recetas: () => { go('nutricion'); recHub('r'); }, entrenar: () => { go('entreno'); A.center(); }};
function abreHash(h){
  if (/^r=/.test(h)) { try { history.replaceState(null, '', '#entreno'); } catch (e) { /* nada */ } rutLee(h).then(x => { for (const c of x.cex) if (!exGet(c.id)) TMPX[c.id] = c; return rutAbre(h); }).catch(() => toast('El enlace de la rutina está incompleto')); return true; }
  const f = ATAJO[h]; if (!f) return false; try { history.replaceState(null, '', '#' + VIEW); } catch (e) { /* nada */ } f(); return true;
}
window.addEventListener('hashchange', () => abreHash(location.hash.slice(1)));
setTimeout(() => { if (HASH0) abreHash(HASH0); }, 350);
SECTIONS.push({t: 'Programas de entrenamiento', k: 'programas planes rutina hecha principiante torso pierna empuje tiron fuerza gluteo casa calistenia', ic: 'prog', fn: () => progSheet()}, {t: 'Importar una rutina compartida', k: 'importar compartir rutina enlace qr amigo', ic: 'link', fn: () => A.rutImp()});
/* ----- ejercicios parecidos: mismos músculos con otro material ----- */
function parecidos(id, n = 6){
  const x = exGet(id); if (!x || x.g === 'cardio') return []; const u = exMus(id), P = new Set(u.p), Q = new Set(u.s), md = modeOf(), her = new Set(routinesV().flatMap(r => r.ex.map(e => e.id)));
  return allEx().filter(e => e.id !== id && !S.hid.includes(e.id) && e.t !== 'c').map(e => { const v = exMus(e.id), a = v.p.filter(m => P.has(m)).length; if (!a) return null; const j = a / new Set([...v.p, ...P]).size, k = v.s.filter(m => Q.has(m)).length / Math.max(1, new Set([...v.s, ...Q]).size); return {e, q: j * 2 + k + (e.g === x.g ? .6 : 0) + (e.t === x.t ? .4 : 0) + (e.eq !== x.eq ? .12 : 0) + (her.has(e.id) ? .15 : 0) - (md === 'gc' ? 0 : 0)}; }).filter(Boolean).sort((a, b) => b.q - a.q).slice(0, n).map(z => z.e);
}
const parHTML = id => { const L = parecidos(id), co = L.map(e => exName(e.id).replace(/ \(.*\)/, '')); return L.length ? `<section><h3>Si está ocupada, prueba con</h3><div class="pars">${L.map((e, i) => `<button data-a="exOpen" data-id="${esc(e.id)}">${exThumb(e.id)}<b>${esc(co.filter(n => n === co[i]).length > 1 ? exName(e.id) : co[i])}</b><small>${esc(EQ[e.eq])}</small></button>`).join('')}</div></section>` : ''; };

/* ===== escáner: código de barras y tabla nutricional =====
   1. El código se busca en tus alimentos y, si no, en Open Food Facts.
   2. Si no está, la cámara lee la tabla del envase dentro del móvil: la foto no se envía a ningún sitio. */
IC.tabla = '<rect x="4.5" y="3.5" width="15" height="17" rx="2.5"/><path d="M8 8h8M8 12h5M15.5 12h.5M8 16h4M15.5 16h.5"/>';
IC.torch = '<path d="M13 3 6 13.5h5L10.5 21 18 10h-5.2z"/>';
IC.foto = '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="m4 16 4.5-4.5 4 4 2.5-2.5 5 5"/><circle cx="15.5" cy="9" r="1.4"/>';
const LEC_LS = 'novalift-lector', LEC = {w: null, off: 0, q: null};
const espera = ms => new Promise(r => setTimeout(r, ms));
const carga1 = {}; const cargaJS = u => carga1[u] || (carga1[u] = new Promise((ok, mal) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => { delete carga1[u]; s.remove(); mal(new Error(u)); }; document.head.append(s); }));
/* ----- lector de texto: corre aparte para que la app no se pare ----- */
const lecOff = () => { clearTimeout(LEC.off); if (LEC.w) { LEC.w.terminate(); LEC.w = null; } };
const lecDo = (m, tr, av) => LEC.q = (LEC.q || Promise.resolve()).catch(() => {}).then(() => new Promise((ok, mal) => {
  clearTimeout(LEC.off); const w = LEC.w || (LEC.w = new Worker('lector.js', {type: 'module'})), fin = (f, x) => { w.onmessage = w.onerror = null; LEC.off = setTimeout(lecOff, 60000); f(x); };
  w.onmessage = e => { const r = e.data; if (r.t === 'carga' || r.t === 'lee') { if (av) av(r.t, r.p); } else if (r.t === 'error') { lecOff(); mal(new Error(r.e)); } else { lss(LEC_LS, '1'); fin(ok, r); } };
  w.onerror = e => { lecOff(); mal(new Error('lector ' + (e.message || ''))); };
  w.postMessage(m, tr || []);
}));
const girado = (c, g) => { const o = document.createElement('canvas'); o.width = c.height; o.height = c.width; const x = o.getContext('2d'); x.translate(o.width / 2, o.height / 2); x.rotate(g * Math.PI / 2); x.drawImage(c, -c.width / 2, -c.height / 2); return o; };
const lecVale = v => !!v && ['p', 'c', 'f'].filter(k => v[k] != null).length + (v.k != null ? 1 : 0) >= 3;
/* foto (canvas) → valores por 100 g; si el texto sale de lado, la gira */
async function leeTabla(cv, av){
  await cargaJS('lector-etiqueta.js'); let mejor = null;
  for (const g of [0, 1, -1]) {
    const c = g ? girado(cv, g) : cv, d = c.getContext('2d', {willReadFrequently: true}).getImageData(0, 0, c.width, c.height), r = await lecDo({t: 'lee', px: d.data.buffer, w: c.width, h: c.height}, [d.data.buffer], av), v = ETQ.leer(r.out);
    if (lecVale(v)) return {v, cv: c}; if (!mejor && v) mejor = v;
    if (!g && !(r.out.filter(b => b.h > b.w * 1.4).length > r.out.length * .35)) break;
  }
  return {v: mejor, mal: 1};
}
function recorta(src, x, y, w, h, L = 1500){ const k = Math.min(1, L / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const q = c.getContext('2d', {willReadFrequently: true}); q.imageSmoothingQuality = 'high'; q.drawImage(src, x, y, w, h, 0, 0, c.width, c.height); return c; }
async function fotoCanvas(file){ const im = new Image(), u = URL.createObjectURL(file); try { im.src = u; await im.decode(); return recorta(im, 0, 0, im.naturalWidth, im.naturalHeight, 1800); } finally { URL.revokeObjectURL(u); } }
/* ----- lector de códigos: el del móvil o, si no tiene (iPhone), uno propio ----- */
const EAN = ['ean_13', 'ean_8', 'upc_a', 'upc_e'];
let CODF = null;
const codLector = () => CODF || (CODF = (async () => {
  if ('BarcodeDetector' in window) { try { const f = await BarcodeDetector.getSupportedFormats(); if (f.includes('ean_13')) { const d = new BarcodeDetector({formats: EAN.filter(x => f.includes(x))}); return async s => { const r = await d.detect(s); return r[0] ? r[0].rawValue : ''; }; } } catch (e) { /* se usa el propio */ } }
  await cargaJS('lector-codigos.js'); ZXingWASM.prepareZXingModule({overrides: {locateFile: (p, b) => p.endsWith('.wasm') ? new URL('lector-codigos.wasm', document.baseURI).href : b + p}});
  return async s => { const w = s.videoWidth || s.width, h = s.videoHeight || s.height, H = s.videoWidth ? h * .5 : h, c = recorta(s, 0, (h - H) / 2, w, H, 1100), r = await ZXingWASM.readBarcodes(c.getContext('2d').getImageData(0, 0, c.width, c.height), {formats: ['EAN13', 'EAN8', 'UPCA', 'UPCE'], tryHarder: true, maxNumberOfSymbols: 1}); return r[0] ? r[0].text : ''; };
})().catch(e => { CODF = null; throw e; }));
/* dígito de control de un código EAN o UPC */
const eanOk = c => { if (![8, 12, 13, 14].includes(c.length)) return false; let s = 0; for (let i = 0; i < c.length - 1; i++) s += +c[c.length - 2 - i] * (i % 2 ? 1 : 3); return (10 - s % 10) % 10 === +c[c.length - 1]; };
/* ----- pantalla ----- */
function offSheet({meal, date, modo, code} = {}){
  const ya = SH.find(x => x.kind === 'esc'); if (ya) closeSheet(ya);
  const o = openSheet({kind: 'esc', cls: 'tall', st: {m: modo || 'b', code: code || '', busy: '', p: 0, err: '', nf: null, meal: meal || null, date: date || NV.date}, onClose: o => { escCamOff(o); o.st.fin = 1; }, render: escRender});
  escUI(o); escCam(o);
}
function escRender(o){
  return {h: `<div class="seg3" role="tablist"><button role="tab" data-a="escM" data-k="b">Código de barras</button><button role="tab" data-a="escM" data-k="t">Tabla nutricional</button></div>${xBtn}`,
    b: `<div class="cam"><video playsinline muted autoplay></video><img alt="" hidden><div class="mira"><i></i><i></i><i></i><i></i><b></b></div><button class="icb luz" data-a="escLuz" aria-label="Linterna" hidden>${ic('torch', 1)}</button><p class="camt"></p></div><div class="dispa"><label class="icb filebtn" aria-label="Elegir una foto">${ic('foto')}<input type="file" accept="image/*" data-f="escF"></label><button class="obt" data-a="escDis" aria-label="Hacer la foto"></button><span></span></div><div class="esci"></div>`};
}
const ESC_T = {b: 'Apunta al código de barras', t: 'Que se vea la tabla entera, de cerca y sin reflejos'};
function escUI(o){
  if (!o.el.isConnected) return; const st = o.st, cam = $('.cam', o.el), b = st.m === 'b'; $$('.seg3 button', o.el).forEach(x => x.setAttribute('aria-selected', String(x.dataset.k === st.m)));
  cam.dataset.m = st.m; cam.classList.toggle('sin', !st.cam && !st.img); cam.classList.toggle('lee', !!st.busy); $('.dispa', o.el).hidden = b || !!st.busy || (!st.cam && !st.img); $('.camt', o.el).textContent = st.busy ? '' : st.cam ? ESC_T[st.m] : st.camErr ? '' : 'Abriendo la cámara…';
  const prog = (t, p) => `<div class="lprog"><div class="row2"><span>${t}</span><b>${p != null ? n0(p * 100) + ' %' : ''}</b></div><div class="bar"><i style="width:${p != null ? (p * 100).toFixed(1) : 100}%"></i></div></div>`;
  let h = ''; if (st.busy === 'cod') h = '<div class="status"><span class="spin"></span><span>Buscando el producto…</span></div>'; else if (st.busy === 'carga') h = prog('Descargando el lector (solo la primera vez)', st.p); else if (st.busy === 'lee') h = prog('Leyendo la tabla…', st.p);
  else {
    if (st.err) h += `<p class="err">${esc(st.err)}</p>`;
    if (st.mal) h += `<div class="more"><button class="btn sec" data-a="escMano">${ic('pen')} Escribirla a mano</button>${AI.ok ? `<button class="btn sec" data-a="aiGo" data-m="label">${ic('spark')} Leerla con Claude</button>` : ''}</div>`;
    if (!b && st.nf) h += `<div class="lec nf">${ic('barcode')}<div><b>${st.nf.n ? esc(st.nf.n) : 'Producto nuevo'}</b><p>${st.nf.n ? 'Está en la base de datos, pero sin tabla nutricional.' : 'No está en la base de datos.'} Haz una foto a su tabla y lo guardo con el código ${esc(st.code)}: la próxima vez saldrá al escanearlo.</p></div></div>`;
    if (!st.cam && st.camErr) h += `<p class="muted">${esc(st.camErr)}</p><label class="btn sec wide filebtn">${ic('cam')} ${b ? 'Hacer una foto al código' : 'Hacer o elegir una foto'}<input type="file" accept="image/*"${b ? ' capture="environment"' : ''} data-f="escF"></label>`;
    if (b) h += `<label class="f">O escribe el número<div class="custom"><input class="in" data-f="escN" inputmode="numeric" placeholder="8410000000000" value="${esc(st.code)}" data-enter="escBus" autocomplete="off"><button class="btn sec" data-a="escBus">Buscar</button></div></label><p class="note">Los productos vienen de Open Food Facts, una base de datos libre que rellenan voluntarios (${OFF_ATTR}). Si el tuyo no está, te propongo leer su tabla nutricional.</p>`;
    else h += `<p class="note">La foto se lee dentro de tu móvil y no se envía a ningún sitio.${lsg(LEC_LS) ? '' : ' La primera vez se descarga el lector (9 MB); después funciona sin conexión.'}</p>`;
  }
  $('.esci', o.el).innerHTML = h;
}
async function escCam(o){
  const st = o.st; st.camErr = ''; if (st.stream) return;
  try { if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('nada'); const s = await navigator.mediaDevices.getUserMedia({audio: false, video: {facingMode: {ideal: 'environment'}, width: {ideal: 1920}, height: {ideal: 1080}}}); if (st.fin) { s.getTracks().forEach(t => t.stop()); return; } st.stream = s; }
  catch (e) { st.camErr = e && e.name === 'NotAllowedError' ? 'No tengo permiso para usar la cámara. Puedes dárselo en los ajustes del navegador o usar una foto.' : 'No puedo abrir la cámara. Puedes usar una foto.'; escUI(o); return; }
  const v = $('video', o.el), tr = st.stream.getVideoTracks()[0]; v.srcObject = st.stream; try { await v.play(); } catch (e) { /* nada */ }
  try { const c = tr.getCapabilities ? tr.getCapabilities() : {}; if (c.torch) $('.luz', o.el).hidden = false; if (c.focusMode && c.focusMode.includes('continuous')) tr.applyConstraints({advanced: [{focusMode: 'continuous'}]}).catch(() => {}); } catch (e) { /* nada */ }
  st.cam = 1; escUI(o); escLoop(o);
}
function escCamOff(o){ const st = o.st; st.cam = 0; if (st.stream) { st.stream.getTracks().forEach(t => t.stop()); st.stream = null; } }
A.escLuz = (t, ev, o) => { const tr = o.st.stream && o.st.stream.getVideoTracks()[0]; if (!tr) return; o.st.luz = !o.st.luz; tr.applyConstraints({advanced: [{torch: o.st.luz}]}).catch(() => {}); t.classList.toggle('on', o.st.luz); };
A.escM = (t, ev, o) => { const st = o.st; if (st.busy) return; st.m = t.dataset.k; st.err = ''; st.mal = 0; escViva(o); escUI(o); if (st.m === 't') escPrep(); };
/* si el lector ya está descargado, se va preparando para que la foto salga rápida */
const escPrep = () => { cargaJS('lector-etiqueta.js').catch(() => {}); if (lsg(LEC_LS)) lecDo({t: 'prepara'}).catch(() => {}); };
function escViva(o){ const im = $('.cam img', o.el), v = $('video', o.el); o.st.img = 0; if (im) { im.hidden = true; im.removeAttribute('src'); } if (v && o.st.cam) v.play().catch(() => {}); }
async function escLoop(o){
  const st = o.st, v = $('video', o.el); let f, ult = '', n = 0; try { f = await codLector(); } catch (e) { if (st.m === 'b') { st.err = navigator.onLine ? 'Este navegador no puede leer códigos. Escribe el número.' : 'Sin conexión no puedo leer el código. Escribe el número.'; escUI(o); } return; }
  while (st.cam && o.el.isConnected) {
    if (st.m === 'b' && !st.busy && !st.para && v.readyState >= 2 && !document.hidden) { let c = ''; try { c = String(await f(v) || '').replace(/\D/g, ''); } catch (e) { /* otro intento */ } if (st.m === 'b' && !st.busy && c && eanOk(c)) { n = c === ult ? n + 1 : 1; ult = c; if (n >= 2) { n = 0; try { navigator.vibrate && navigator.vibrate(70); } catch (e) { /* nada */ } v.pause(); st.code = c; await escFind(o); } } }
    await espera(st.m === 'b' ? 110 : 500);
  }
}
FI.escN = (t, ev, o) => { o.st.code = t.value.replace(/\D/g, '').slice(0, 14); };
A.escBus = (t, ev, o) => { const st = o.st; if (!eanOk(st.code)) { st.err = /^\d{8,14}$/.test(st.code) ? 'Ese número no es correcto: revisa si has cambiado alguna cifra.' : 'El código tiene 8 o 13 números.'; escUI(o); return; } escFind(o); };
async function escFind(o){
  const st = o.st, code = st.code, mio = S.foods.find(f => f.bc === code && f.k >= 0); st.err = ''; st.mal = 0;
  if (mio) { closeSheet(o); foodSheet({f: mio, meal: st.meal, date: st.date}); return; }
  st.busy = 'cod'; escUI(o);
  try {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 12000), r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,product_name_es,generic_name_es,brands,nutriments,nova_group,categories_tags,ingredients_tags,additives_tags,serving_quantity,quantity`, {signal: ctl.signal}); clearTimeout(to);
    const j = await r.json(); if (!o.el.isConnected) return; st.busy = '';
    const p = j && j.status === 1 && j.product, f = p && offFood(p, code); if (f) { saveFood(f); closeSheet(o); foodSheet({f, meal: st.meal, date: st.date}); return; }
    st.nf = p ? offFood({...p, nutriments: {'energy-kcal_100g': 0}}, code) || {} : {}; if (st.nf.n && /^Producto \d+$/.test(st.nf.n)) st.nf = {}; st.m = 't'; escViva(o); escUI(o); escPrep();
  } catch (e) { if (!o.el.isConnected) return; st.busy = ''; st.err = navigator.onLine ? 'No he podido conectar con Open Food Facts. Inténtalo otra vez en unos segundos.' : 'Sin conexión no puedo buscar el código, pero sí leer la tabla nutricional.'; st.code = code; st.para = 1; setTimeout(() => { st.para = 0; }, 4000); escViva(o); escUI(o); }
}
/* ----- foto de la tabla ----- */
A.escDis = (t, ev, o) => {
  const v = $('video', o.el), box = $('.cam', o.el).getBoundingClientRect(); if (o.st.img) { o.st.err = ''; o.st.mal = 0; escViva(o); escUI(o); return; } if (!v || !v.videoWidth) return;
  const k = Math.max(box.width / v.videoWidth, box.height / v.videoHeight), w = Math.min(v.videoWidth, box.width / k), h = Math.min(v.videoHeight, box.height / k); escLee(o, recorta(v, (v.videoWidth - w) / 2, (v.videoHeight - h) / 2, w, h));
};
FC.escF = async (t, ev, o) => {
  const file = t.files && t.files[0]; if (!file) return; let c; try { c = await fotoCanvas(file); } catch (e) { o.st.err = 'No puedo abrir esa foto. Prueba con otra.'; escUI(o); return; }
  if (o.st.m === 't') { escLee(o, c); return; }
  try { const f = await codLector(), x = String(await f(c) || '').replace(/\D/g, ''); if (!eanOk(x)) throw new Error('nada'); o.st.code = x; escFind(o); } catch (e) { o.st.err = 'No veo ningún código en la foto. Acércate más o escribe el número.'; escUI(o); }
};
async function escLee(o, cv){
  const st = o.st, im = $('.cam img', o.el), foto = cv.toDataURL('image/jpeg', .8); im.src = foto; im.hidden = false; st.img = 1; st.err = ''; st.mal = 0; st.busy = lsg(LEC_LS) ? 'lee' : 'carga'; st.p = 0; escUI(o);
  const av = (t, p) => { if (t === 'carga' && lsg(LEC_LS)) return; const b = t === 'lee' ? 'lee' : 'carga'; if (b === st.busy && p - st.p < .02) return; st.busy = b; st.p = p; escUI(o); };
  let r = null; try { r = await leeTabla(cv, av); } catch (e) { if (!o.el.isConnected) return; st.busy = ''; st.mal = 1; st.err = navigator.onLine ? 'El lector no ha podido arrancar en este móvil. Puedes escribir los valores a mano.' : 'La primera vez hace falta internet para descargar el lector.'; escUI(o); return; }
  if (!o.el.isConnected) return; st.busy = '';
  if (r.mal) { st.mal = 1; st.v = r.v; st.err = 'No he podido leer bien la tabla. Hazla más de cerca, con luz, recta y sin reflejos.'; escUI(o); return; }
  const f = lecFood(r.v, st); closeSheet(o); mfSheet(f, st.meal, st.date, {foto: r.cv === cv ? foto : r.cv.toDataURL('image/jpeg', .8), v: r.v});
}
A.escMano = (t, ev, o) => { const st = o.st, f = lecFood(st.v || {}, st); closeSheet(o); mfSheet(f, st.meal, st.date, {foto: $('.cam img', o.el).src, v: st.v || {}}); };
function lecFood(v, st){
  const n = st.nf || {}, f = {id: 'm' + uid(), n: n.n || '', cat: n.cat || (v.ml ? 'bebida' : 'plato'), nova: n.nova || 3, a: n.a || 0, l: v.ml ? 1 : n.l || 0, x: 0, F: 0, un: v.rac ? [['ración', Math.round(v.rac)]] : [], src: 'etiqueta'};
  for (const [k] of MF) f[k] = v[k] != null ? v[k] : ''; if (f.k === '' && v.p != null && v.c != null && v.f != null) f.k = Math.round(4 * v.p + 4 * v.c + 9 * v.f + 2 * (v.fi || 0)); if (st.code) f.bc = st.code; if (n.ad) f.ad = n.ad; if (n.ct) f.ct = n.ct; return f;
}
/* ----- comprobación: las calorías salen de los macros (4 · 4 · 9) ----- */
function mfChk(f){
  const k = num(f.k), q = x => num(f[x]) || 0, e = 4 * q('p') + 4 * q('c') + 9 * q('f') + 2 * q('fi'); if (!(k > 0) || !(e > 0)) return ''; const d = Math.abs(e - k);
  return d <= Math.max(12, k * .12) ? `<p class="mfk ok">${ic('check')} Las calorías cuadran con los macros.</p>` : `<p class="mfk no">Con esos macros saldrían unas ${n0(e)} kcal, no ${n0(k)}. Revisa las cifras${f.x || f.cat === 'bebida' ? ' (con alcohol es normal que no cuadre)' : ' (si lleva edulcorantes, es normal que no cuadre)'}.</p>`;
}
const lecBox = x => { const fal = MF.filter(([k]) => x.v[k] == null).map(([, l]) => l.replace(/ \(.*/, '').replace(/^de ell[oa]s /, '').toLowerCase()); return `<div class="lec"><button data-a="lecVer" aria-label="Ver la foto en grande"><img src="${x.foto}" alt="Tu foto de la tabla"></button><div><b>Compáralo con la foto</b><p>${x.v.por && x.v.por !== 100 ? `La etiqueta solo daba valores por ración de ${n0(x.v.por)} g: los he pasado a 100 g. ` : ''}${fal.length ? `No he visto: ${esc(fal.join(', '))}. Si aparecen en el envase, escríbelos.` : 'He leído todos los valores. Ponle un nombre y guárdalo.'}</p></div></div>`; };
A.lecVer = (t, ev, o) => openSheet({kind: 'foto', render: () => ({h: `<h2>Foto de la tabla</h2>${xBtn}`, b: `<img class="lecg" src="${o.st.x.foto}" alt="Foto de la tabla nutricional">`})});
SECTIONS.splice(Math.max(0, SECTIONS.findIndex(s => s.ai)), 0, {t: 'Escanear código de barras', k: 'codigo barras escanear producto envase supermercado', ic: 'barcode', fn: () => offSheet({date: NV.date})}, {t: 'Leer la tabla nutricional de un envase', k: 'etiqueta tabla nutricional foto macros producto leer camara escanear', ic: 'tabla', fn: () => offSheet({date: NV.date, modo: 't'})});
/* ----- productos de súper por su nombre: solo al tocar el botón, porque Open Food Facts admite pocas búsquedas por minuto ----- */
const WEBF = {};
const webHTML = o => {
  const q = o.st.q.trim(), w = o.st.web; if (q.length < 3) return ''; if (!w || w.q !== q) return `<button class="frow webb" data-a="webGo">${ic('search')}<span class="fn">Buscar «${esc(q)}» en productos de súper<small>Marcas de Open Food Facts, con internet</small></span>${ic('right')}</button>`;
  if (w.busy) return '<div class="status"><span class="spin"></span><span>Buscando productos…</span></div>'; if (w.err) return `<p class="err">${esc(w.err)}</p>`;
  return w.list.length ? `<h3 style="margin-top:14px">Productos de súper</h3>${w.list.map(frow).join('')}<p class="note">${OFF_ATTR}. Compara los datos con la etiqueta.</p>` : `<p class="empty">No hay productos con ese nombre. Prueba con la marca, o escanea el código.</p>`;
};
const webPinta = o => { const e = $('#srList', o.el); if (e && o.el.isConnected) e.innerHTML = srList(o); };
A.webGo = async (t, ev, o) => {
  const q = o.st.q.trim(), w = o.st.web = {q, busy: 1, list: []}; webPinta(o); const e = encodeURIComponent, F = '&page_size=40&fields=' + OFF_FIELDS, cgi = es => `https://world.openfoodfacts.org/cgi/search.pl?action=process&json=1&search_terms=${e(q)}${es ? '&tagtype_0=countries&tag_contains_0=contains&tag_0=spain' : ''}&sort_by=unique_scans_n${F}`;
  const mira = j => { const vis = new Set(w.list.map(f => norm(f.n))); for (const p of (j && (j.products || j.hits)) || []) { if (!p || !p.code || w.list.length >= 15) continue; const f = offFood(p, String(p.code)); if (!f || !(f.k > 0) || vis.has(norm(f.n)) || /^Producto \d+$/.test(f.n)) continue; vis.add(norm(f.n)); const mio = S.foods.find(x => x.bc === f.bc); w.list.push(mio || f); WEBF[f.id] = f; } };
  try { try { mira(await getJSON(cgi(1), 14000)); if (!w.list.length) mira(await getJSON(cgi(0), 14000)); } catch (x) { if (!navigator.onLine) throw x; mira(await getJSON(`https://search.openfoodfacts.org/search?q=${e(q)}${F}`, 14000)); } }
  catch (x) { w.err = navigator.onLine ? 'Open Food Facts no responde ahora mismo. Espera un minuto o escanea el código.' : 'Sin conexión: para buscar productos hace falta internet.'; } w.busy = 0; if (o.st.web === w) webPinta(o);
};
A.srPick = (t, ev, o) => foodSheet({f: foodById(t.dataset.id) || WEBF[t.dataset.id], meal: o.st.meal, date: o.st.date});

/* ===== progreso: músculos de la semana en 3D, tarjetas para compartir, medidas y gasto real ===== */
IC.cinta = '<path d="M4 9.5a5 3 0 0 1 10 0v5a5 3 0 0 1-10 0z"/><path d="M4 9.5a5 3 0 0 0 10 0M14 12.5h6.5v5H9M17 17.5v-2M13.5 17.5v-1.5"/>';
const MESN = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
/* series efectivas: el músculo principal cuenta entera y el que ayuda, media */
function muscSer(ws, k = 1){
  const m = {}, g = {}; for (const w of ws) for (const e of w.ex) {
    const x = exGet(e.id); if (!x || x.g === 'cardio') continue; const n = e.sets.filter(s => s.t !== 'w').length * k; if (!n) continue; const u = exMus(e.id), ya = new Set([x.g]); g[x.g] = (g[x.g] || 0) + n;
    for (const p of u.p) m[p] = (m[p] || 0) + n; for (const s of u.s) { m[s] = (m[s] || 0) + n * .5; for (const q in GMUS) if (q !== 'cardio' && !ya.has(q) && GMUS[q].includes(s)) { ya.add(q); g[q] = (g[q] || 0) + n * .5; } }
  } return {m, g};
}
const mapaDe = m => { const o = {}; for (const k in m) if (m[k] > 0) o[k] = Math.min(1, .48 + .52 * m[k] / 12); return o; };
const MSV = {d: 7};
const SERZ = n => n < .5 ? ['z', 'Nada'] : n < 5 ? ['p', 'Poco'] : n < 10 ? ['m', 'Casi'] : n <= 20.5 ? ['b', 'Bien'] : ['a', 'Mucho'];
function musSection(){
  const d = MSV.d, ws = wlist().filter(w => Date.now() - w.start < d * 864e5), {m, g} = muscSer(ws, 7 / d), L = GROUPS.filter(([k]) => k !== 'cardio').map(([k, l]) => [k, l, g[k] || 0]), pen = L.filter(x => x[2] < 5).map(x => x[1].toLowerCase());
  return `<section class="card" id="mus"><div class="cardh"><h2 class="sl">Músculos trabajados</h2><div class="seg3 mini3"><button data-a="msV" data-d="7" aria-selected="${d === 7}">7 días</button><button data-a="msV" data-d="28" aria-selected="${d === 28}">4 semanas</button></div></div>${ws.length ? `<div class="mu3"><div class="mu3f">${anSVG('_fig', {mapa: mapaDe(m), simple: true, label: 'Músculos que has trabajado'})}<small>Gíralo con el dedo</small></div><div class="mu3l">${L.map(([k, l, n]) => { const z = SERZ(n); return `<div class="mz z-${z[0]}"><span>${esc(l)}<em>${z[1]}</em></span><div class="mzb"><i style="width:${Math.min(100, n / 24 * 100).toFixed(1)}%"></i></div><b>${n1(Math.round(n * 2) / 2)}</b></div>`; }).join('')}</div></div><p class="note">Series ${d === 7 ? 'de los últimos 7 días' : 'por semana, de media en 4 semanas'}; el músculo que ayuda cuenta media. La zona marcada (10-20) es la referencia habitual para ganar músculo.${pen.length && pen.length < 7 ? ` Vas corto de: <b>${esc(pen.join(', '))}</b>.` : ''}</p>` : '<p class="empty">Cuando registres entrenos verás aquí qué músculos trabajas más y cuáles se quedan cortos.</p>'}</section>`;
}
A.msV = t => { MSV.d = +t.dataset.d; const e = $('#mus'); if (e) { e.outerHTML = musSection(); anScan(); } };
/* ===== tarjetas para compartir (imagen de 1080 × 1920) ===== */
async function tarjeta({tit, sub, est, mapa, cal, lin, pie}){
  try { await Promise.all([document.fonts.load('800 80px Outfit'), document.fonts.load('600 40px Inter')]); } catch (e) { /* letra del sistema */ }
  const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), F = 'Outfit,system-ui,sans-serif', T = 'Inter,system-ui,sans-serif';
  x.fillStyle = '#12151b'; x.fillRect(0, 0, W, H); const y0 = 300;
  try { await cargaJS('m3d.js'); for (const [i, az] of [[0, 20], [1, 200]]) x.drawImage(await M3D._foto('_fig', 540, 1040, 0, az, mapa), i * 540, y0 - 40); M3D._suelta(); } catch (e) { /* sin 3D: se queda el fondo */ }
  { const q = x.createLinearGradient(470, 0, 610, 0); q.addColorStop(0, 'rgba(18,21,27,0)'); q.addColorStop(.5, 'rgba(18,21,27,.85)'); q.addColorStop(1, 'rgba(18,21,27,0)'); x.fillStyle = q; x.fillRect(470, y0 - 40, 140, 1040); }
  let g = x.createLinearGradient(0, y0 - 40, 0, y0 + 160); g.addColorStop(0, '#12151b'); g.addColorStop(1, 'rgba(18,21,27,0)'); x.fillStyle = g; x.fillRect(0, y0 - 40, W, 200); g = x.createLinearGradient(0, y0 + 660, 0, y0 + 1000); g.addColorStop(0, 'rgba(18,21,27,0)'); g.addColorStop(1, '#12151b'); x.fillStyle = g; x.fillRect(0, y0 + 660, W, 345); x.fillStyle = '#12151b'; x.fillRect(0, y0 + 998, W, 60);
  const cab = (t, mx, p0, w) => { let p = p0; do { x.font = `${w} ${p}px ${F}`; p -= 4; } while (x.measureText(t).width > mx && p > 40); };
  x.textBaseline = 'alphabetic'; x.fillStyle = '#ffd60a'; x.font = `800 44px ${F}`; x.fillText('NOVALIFT', 72, 118); x.fillStyle = '#fff'; cab(tit, W - 144, 104, 800); x.fillText(tit, 72, 236); x.fillStyle = '#a3aab5'; x.font = `600 38px ${T}`; x.fillText(sub, 72, 296);
  const rr = (a, b, w, h, r, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); }; let y = 1190; const n = est.length, cw = (W - 144 - (n - 1) * 24) / n;
  est.forEach(([v, l], i) => { const a = 72 + i * (cw + 24); rr(a, y, cw, 190, 34, '#1f242c'); x.fillStyle = '#fff'; x.textAlign = 'center'; cab(v, cw - 36, 76, 800); x.fillText(v, a + cw / 2, y + 102); x.fillStyle = '#a3aab5'; x.font = `600 31px ${T}`; x.fillText(l, a + cw / 2, y + 152); x.textAlign = 'left'; }); y += 246;
  if (cal) { const q = (W - 144 - 6 * 14) / 7, h = Math.min(58, (1790 - y - 40) / cal.filas - 12); x.font = `700 27px ${T}`; ['L', 'M', 'X', 'J', 'V', 'S', 'D'].forEach((l, i) => { x.fillStyle = '#7d8592'; x.textAlign = 'center'; x.fillText(l, 72 + i * (q + 14) + q / 2, y + 12); }); y += 32; for (let i = 0; i < cal.n; i++) { const p = i + cal.ini, a = 72 + (p % 7) * (q + 14), b = y + (p / 7 | 0) * (h + 12), on = cal.on.has(i + 1); rr(a, b, q, h, 17, on ? '#ffd60a' : '#1f242c'); x.fillStyle = on ? '#16181c' : '#7d8592'; x.font = `700 28px ${T}`; x.fillText(String(i + 1), a + q / 2, b + h / 2 + 10); } x.textAlign = 'left'; }
  if (lin) for (const [a, b, col] of lin.slice(0, 6)) { x.fillStyle = col || '#ff8a1f'; x.beginPath(); x.arc(84, y + 12, 9, 0, 7); x.fill(); x.textAlign = 'right'; x.font = `800 38px ${F}`; x.fillStyle = '#fff'; x.fillText(b, W - 72, y + 26); const bw = x.measureText(b).width; x.textAlign = 'left'; x.font = `600 35px ${T}`; let t = a; while (x.measureText(t).width > W - 72 - bw - 150 && t.length > 6) t = t.slice(0, -2).trimEnd() + '…'; x.fillStyle = '#d6dae1'; x.fillText(t.replace(/……$/, '…'), 116, y + 26); y += 72; }
  if (pie) { x.fillStyle = '#a3aab5'; x.font = `600 33px ${T}`; x.textAlign = 'center'; x.fillText(pie, W / 2, 1850); x.textAlign = 'left'; } return c;
}
/* datos de un mes: a = año, m = mes (0-11) */
function mesDatos(a, m){
  const i = new Date(a, m, 1).getTime(), f = new Date(a, m + 1, 1).getTime(), ws = wlist().filter(w => w.start >= i && w.start < f), min = ws.reduce((s, w) => s + Math.max(0, (w.end || w.start) - w.start), 0) / 6e4, vol = ws.reduce((s, w) => s + wVol(w), 0), pr = ws.reduce((s, w) => s + wPRs(w), 0), ser = ws.reduce((s, w) => s + wSets(w), 0); let mejor = null;
  for (const w of ws) for (const e of w.ex) for (const s of e.sets) if (s.pr) { const t = exType(e.id), v = t === 'w' ? e1(+s.kg || 0, +s.r || 0) : (+s.r || +s.s || 0); if (!mejor || v > mejor.v) mejor = {v, id: e.id, s, t}; }
  return {ws, min, vol, pr, ser, mejor, on: new Set(ws.map(w => new Date(w.start).getDate())), n: new Date(a, m + 1, 0).getDate(), ini: (new Date(a, m, 1).getDay() + 6) % 7, m: muscSer(ws, 7 / Math.max(7, Math.min(30, (Math.min(Date.now(), f) - i) / 864e5))).m};
}
const kgT = v => v >= 1e4 ? `${n1(v / 1000)} t` : `${n0(v)} kg`, hT = m => m < 60 ? `${n0(m)} min` : `${n0(m / 60)} h`;
function tarjSheet(tit, hacer, st = {}){
  openSheet({kind: 'tarj', cls: 'tall', st: {...st, hacer, url: ''}, onClose: o => { if (o.st.url) URL.revokeObjectURL(o.st.url); }, render: o => ({h: `<h2>${esc(tit)}</h2>${xBtn}`, b: `${o.st.nav ? `<div class="datenav"><button class="icb" data-a="mesN" data-d="-1" aria-label="Mes anterior">${ic('left')}</button><span class="dlab">${cap(MESN[o.st.m])} de ${o.st.a}</span><button class="icb" data-a="mesN" data-d="1" aria-label="Mes siguiente"${o.st.a * 12 + o.st.m >= new Date().getFullYear() * 12 + new Date().getMonth() ? ' disabled' : ''}>${ic('right')}</button></div>` : ''}<div class="tarj">${o.st.url ? `<img src="${o.st.url}" alt="${esc(tit)}">` : o.st.vac ? `<p class="empty">${esc(o.st.vac)}</p>` : '<div class="status"><span class="spin"></span><span>Preparando la imagen…</span></div>'}</div>`, f: o.st.url ? `<button class="btn sec" data-a="tarjG">Guardar</button><button class="btn pri" data-a="tarjC">${ic('share')} Compartir</button>` : ''})});
  tarjHaz(SH[SH.length - 1]);
}
async function tarjHaz(o){ const st = o.st, k = st.k = (st.k || 0) + 1; if (st.url) URL.revokeObjectURL(st.url); st.url = ''; st.vac = ''; renderSheet(o); await espera(60); try { const c = await st.hacer(o); if (st.k !== k || !o.el.isConnected) return; if (typeof c === 'string') st.vac = c; else { st.blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .92)); st.url = URL.createObjectURL(st.blob); } } catch (e) { console.error(e); st.vac = 'No he podido crear la imagen en este móvil.'; } if (st.k === k && o.el.isConnected) renderSheet(o); }
A.mesN = (t, ev, o) => { const st = o.st, n = st.a * 12 + st.m + +t.dataset.d; st.a = Math.floor(n / 12); st.m = n % 12; tarjHaz(o); };
A.tarjG = (t, ev, o) => { const a = document.createElement('a'); a.href = o.st.url; a.download = 'novalift.jpg'; document.body.append(a); a.click(); a.remove(); toast('Imagen guardada'); };
A.tarjC = async (t, ev, o) => { const f = new File([o.st.blob], 'novalift.jpg', {type: 'image/jpeg'}); try { if (navigator.canShare && navigator.canShare({files: [f]})) { await navigator.share({files: [f]}); return; } } catch (e) { if (e && e.name === 'AbortError') return; } A.tarjG(t, ev, o); };
A.mesSum = () => { const h = new Date(); tarjSheet('Resumen del mes', o => { const d = mesDatos(o.st.a, o.st.m); if (!d.ws.length) return 'Ese mes no tienes entrenos apuntados.'; const c = modeOf() === 'c' || !(d.vol > 0); return tarjeta({tit: `${cap(MESN[o.st.m])} ${o.st.a}`, sub: `${plural(d.on.size, 'día', 'días')} de entreno${d.pr ? ` · ${plural(d.pr, 'récord', 'récords')}` : ''}`, est: [[String(d.ws.length), d.ws.length === 1 ? 'entreno' : 'entrenos'], [hT(d.min), 'entrenando'], c ? [n0(d.ser), 'series'] : [kgT(d.vol), 'movidos']], mapa: mapaDe(d.m), cal: {n: d.n, ini: d.ini, on: d.on, filas: Math.ceil((d.n + d.ini) / 7)}, pie: d.mejor ? `Mejor marca: ${exName(d.mejor.id)} · ${fmtSet(d.mejor.s, d.mejor.t)}` : ''}); }, {nav: 1, a: h.getFullYear(), m: h.getMonth()}); };
A.wShare = (t, ev, o) => { const w = W[o.id]; if (!w) return; tarjSheet('Compartir entreno', () => { const v = volShow(w), L = w.ex.map(e => { const ty = exType(e.id), ss = e.sets.filter(s => s.t !== 'w'), b = ss.slice().sort((p, q) => (ty === 'w' ? e1(+q.kg || 0, +q.r || 0) - e1(+p.kg || 0, +p.r || 0) : (+q.r || +q.s || +q.min || 0) - (+p.r || +p.s || +p.min || 0)))[0]; return [exName(e.id).replace(/ \(.*\)/, ''), b ? `${fmtSet(b, ty)}${b.pr ? ' PR' : ''}` : `${e.sets.length} series`, GCOL[(exGet(e.id) || {}).g]]; }), mas = L.length - 6;
  return tarjeta({tit: w.n, sub: cap(fdayTs(w.start).toLowerCase()), est: [[fdur((w.end || w.start) - w.start), 'duración'], v.u === 'kg' ? [kgT(v.v), 'movidos'] : [n0(v.v), 'repeticiones'], [String(wSets(w)), 'series']], mapa: mapaDe(muscSer([w], 2.2).m), lin: L, pie: mas > 0 ? `y ${plural(mas, 'ejercicio')} más` : ''}); }); };
/* ===== medidas corporales ===== */
const MEDS = [['ci', 'Cintura', 'a la altura del ombligo'], ['pe', 'Pecho', 'por los pezones'], ['br', 'Brazo', 'contraído, en lo más grueso'], ['mu', 'Muslo', 'a medio muslo'], ['ca', 'Cadera', 'en lo más ancho'], ['ge', 'Gemelo', 'en lo más grueso'], ['cu', 'Cuello', 'bajo la nuez'], ['ho', 'Hombros', 'contorno']];
const medU = () => IMP() ? 'in' : 'cm', medT = v => IMP() ? v / 2.54 : v, medF = v => IMP() ? v * 2.54 : v;
const medLast = k => { for (let i = S.med.length - 1; i >= 0; i--) if (S.med[i][k] > 0) return S.med[i]; return null; };
/* % de grasa con cinta: ecuaciones de la Marina de EE. UU. (Hodgdon y Beckett, 1984) */
function grasaCinta(){
  const h = num(S.prof.h), c = medLast('ci'), n = medLast('cu'), q = medLast('ca'), f = S.prof.sex === 'm'; if (!(h > 0) || !c || !n || (f && !q)) return null; const l = Math.log10, d = f ? c.ci + q.ca - n.cu : c.ci - n.cu; if (d <= 5) return null;
  const v = f ? 495 / (1.29579 - .35004 * l(d) + .221 * l(h)) - 450 : 495 / (1.0324 - .19077 * l(d) + .15456 * l(h)) - 450; return v > 2 && v < 60 ? v : null;
}
function medSheet(){
  openSheet({kind: 'med', cls: 'tall', st: {v: {}, k: S.med.length ? (MEDS.find(([k]) => S.med.filter(x => x[k] > 0).length > 1) || MEDS[0])[0] : 'ci'}, render: o => { const st = o.st, gr = grasaCinta(), P = S.med.filter(x => x[st.k] > 0); if (P.length > 1) CH.set('med', {pts: P.map(x => ({x: pd(x.d).getTime(), y: Math.round(medT(x[st.k]) * 10) / 10})), unit: medU()});
    return {h: `<h2>Medidas</h2>${xBtn}`, b: `<p class="muted">Mídete siempre igual: por la mañana, relajado y con la cinta sin apretar. Una vez cada dos semanas basta.</p><div class="grid2">${MEDS.map(([k, l, d]) => { const u = medLast(k); return `<label class="f">${l} (${medU()})<input class="in" inputmode="decimal" data-f="medV" data-k="${k}" value="${esc(st.v[k] || '')}" placeholder="${u ? n1(medT(u[k])) : ''}" autocomplete="off"><small class="muted">${d}</small></label>`; }).join('')}</div>${gr ? `<div class="gres"><span class="muted">Grasa corporal aproximada</span><div class="wbig">${n0(gr)} <small>%</small></div><p class="note" style="margin:4px 0 0">Con cintura, cuello${S.prof.sex === 'm' ? ', cadera' : ''} y estatura. Puede fallar unos 3 o 4 puntos: fíjate en si sube o baja. <button class="link" data-a="medBf">Usarla en mis objetivos</button></p></div>` : `<p class="note">Con la cintura, el cuello${S.prof.sex === 'm' ? ', la cadera' : ''} y tu estatura calculo también tu grasa corporal aproximada.</p>`}${S.med.length ? `<section><h3>Cambios</h3><div class="chips">${MEDS.filter(([k]) => S.med.some(x => x[k] > 0)).map(([k, l]) => `<button class="chip" data-a="medK" data-k="${k}" aria-pressed="${k === st.k}">${l}</button>`).join('')}</div>${P.length > 1 ? '<div class="fig" data-ch="med"><svg></svg></div>' : ''}<div class="hist">${P.slice(-8).reverse().map((x, i, a) => { const p = P[P.length - 2 - i], df = p ? medT(x[st.k]) - medT(p[st.k]) : 0; return `<div class="hrow"><span>${esc(fday(x.d))}</span><span>${n1(medT(x[st.k]))} ${medU()}${p ? ` <small class="muted">${df > 0 ? '+' : df < 0 ? '−' : ''}${n1(Math.abs(df))}</small>` : ''}</span></div>`; }).join('')}</div></section>` : ''}`, f: '<button class="btn pri" data-a="medSave">Guardar las de hoy</button>'}; }});
}
A.med = () => medSheet(); FI.medV = (t, ev, o) => { o.st.v[t.dataset.k] = t.value; }; A.medK = (t, ev, o) => { o.st.k = t.dataset.k; renderSheet(o); };
A.medSave = (t, ev, o) => { const n = {}; for (const [k] of MEDS) { const v = medF(num(o.st.v[k])); if (v > 10 && v < 300) n[k] = Math.round(v * 10) / 10; } if (!Object.keys(n).length) { toast('Escribe al menos una medida'); return; } const d = ds(), e = S.med.find(x => x.d === d); if (e) Object.assign(e, n); else S.med.push({d, ...n}); S.med.sort((a, b) => a.d < b.d ? -1 : 1); if (S.med.length > 400) S.med.splice(0, S.med.length - 400); o.st.v = {}; o.st.k = Object.keys(n)[0]; touchS(); renderSheet(o); toast('Medidas guardadas'); };
A.medBf = () => { const g = grasaCinta(); if (!g) return; S.prof.bf = String(Math.round(g)); if (autoGoals()) toast('Objetivos recalculados con tu % de grasa'); else toast('Guardado en tu perfil'); touchS(); };
/* ===== gasto real: lo que comes menos lo que cambia tu peso (7.700 kcal por kilo) ===== */
function gastoReal(){
  const hoy = ds(), ini = addD(hoy, -28), K = [], P = S.bw.filter(x => x.d >= ini && x.d <= hoy); for (let i = 1; i <= 28; i++) { const d = addD(hoy, -i), k = dayTot(D[d]).k; if (k >= 700) K.push({d, k}); }
  const t = d => pd(d).getTime() / 864e5, sp = P.length > 1 ? t(P[P.length - 1].d) - t(P[0].d) : 0, fal = {dias: Math.max(0, 10 - K.length), pesos: Math.max(0, 4 - P.length), sp: sp < 10}; if (fal.dias || fal.pesos || fal.sp) return {fal, dias: K.length, pesos: P.length};
  const mx = P.reduce((a, x) => a + t(x.d), 0) / P.length, my = P.reduce((a, x) => a + x.kg, 0) / P.length; let sx = 0, sy = 0; for (const x of P) { const q = t(x.d) - mx; sx += q * q; sy += q * (x.kg - my); } const b = clamp(sy / sx, -.2, .2); let er = 0; for (const x of P) er += (x.kg - my - b * (t(x.d) - mx)) ** 2;
  const eb = Math.sqrt(er / Math.max(1, P.length - 2) / sx), md = K.reduce((a, x) => a + x.k, 0) / K.length, v = md - b * 7700, e = Math.max(80, Math.min(600, Math.round((eb * 7700 + 60) / 10) * 10)); if (!(v > 1000 && v < 6500)) return {fal, raro: 1, dias: K.length, pesos: P.length}; return {v: Math.round(v / 10) * 10, e, md, b, dias: K.length, pesos: P.length};
}
function gastoCard(){
  const g = gastoReal(), u = +S.prof.tdr || 0; if (!g.v) return g.dias >= 3 && !g.raro ? `<section class="card gst"><div class="cardh"><h2 class="sl">Tu gasto real</h2></div><p class="note">Comparando lo que comes con tu peso puedo calcular cuánto gastas de verdad. Llevas ${plural(g.dias, 'día', 'días')} de 10 con comidas y ${plural(g.pesos, 'peso', 'pesos')} de 4, repartidos en diez días o más.</p></section>` : '';
  const w = g.b * 7, dif = u && Math.abs(u - g.v) < 60;
  return `<section class="card gst"><div class="cardh"><h2 class="sl">Tu gasto real</h2><span class="muted small">últimas 4 semanas</span></div><div class="wbig">${n0(g.v)} <small>kcal al día (±${n0(g.e)})</small></div><p class="note">Comes ${n0(g.md)} kcal de media y tu peso ${Math.abs(w) < .05 ? 'se mantiene' : `${w > 0 ? 'sube' : 'baja'} ${n2(Math.abs(wTo(w)))} ${wU()} por semana`}. Solo es fiable si apuntas todo lo que comes.</p>${dif ? '<p class="note">Tus objetivos ya usan este dato.</p>' : '<button class="btn sec" data-a="gastoUse">Ajustar mis objetivos con este dato</button>'}</section>`;
}
A.gastoUse = async () => {
  const g = gastoReal(); if (!g.v) return; const ant = S.prof.tdr, p = clone(S.goal); S.prof.tdr = g.v; const c = calcGoals(); if (!c) { S.prof.tdr = ant; toast('Rellena antes tu edad, estatura y peso'); goalsSheet(); return; }
  if (!await ask({t: `Nuevo objetivo: ${n0(c.k)} kcal`, m: `Proteína ${n0(c.p)} g, hidratos ${n0(c.c)} g y grasas ${n0(c.f)} g. Ahora tienes ${n0(p.k)} kcal. Puedes volver al cálculo de siempre en «Cambiar objetivos».`, ok: 'Usarlo'})) { if (ant) S.prof.tdr = ant; else delete S.prof.tdr; return; }
  S.goal = {k: c.k, p: c.p, c: c.c, f: c.f, src: 'auto'}; touchS(); render(); toast('Objetivos ajustados a tu gasto real', () => { if (ant) S.prof.tdr = ant; else delete S.prof.tdr; S.goal = p; touchS(); render(); });
};
A.gastoOff = (t, ev, o) => { delete S.prof.tdr; autoGoals(); touchS(); renderSheet(o); toast('Vuelve a usarse la fórmula'); };
SECTIONS.push({t: 'Resumen del mes para compartir', k: 'resumen mes mensual compartir imagen historia instagram', ic: 'share', fn: () => A.mesSum()}, {t: 'Medidas corporales', k: 'medidas cintura brazo pecho muslo cadera cinta grasa corporal', ic: 'cinta', fn: () => medSheet()}, {t: 'Tu gasto real de calorías', k: 'gasto real tdee metabolismo calorias mantenimiento', ic: 'fire', fn: () => { go('nutricion'); jumpTo('gasto'); }});
/* ===== figura 3D de la tarjeta «Te toca»: se dibuja una vez por rutina y se guarda como imagen ===== */
const H3_LS = 'novalift-h3', H3 = {m: null, b: 0};
const h3Lee = () => { if (!H3.m) { try { const j = JSON.parse(lsg(H3_LS) || '{}'); H3.m = j.v === NOV_V && j.m ? j.m : {}; } catch (e) { H3.m = {}; } } return H3.m; };
function hero3(r, pv){
  const m = {}; for (const e of r.ex) { const u = exGet(e.id) ? exMus(e.id) : null; if (!u) continue; for (const k of u.s) m[k] = Math.max(m[k] || 0, .5); for (const k of u.p) m[k] = 1; } if (!Object.keys(m).length) return '';
  const k = pv + Object.keys(m).sort().map(x => x + (m[x] === 1 ? '' : '-')).join(''), u = h3Lee()[k]; if (!u && !H3.b) { H3.b = 1; (window.requestIdleCallback || (f => setTimeout(f, 500)))(() => h3Haz(k, pv, m), {timeout: 3000}); }
  return `<div class="hmaps h3" data-h3="${esc(k)}">${u ? `<img src="${u}" alt="">` : ''}</div>`;
}
async function h3Haz(k, pv, m){
  try { await cargaJS('m3d.js'); const c = await M3D._foto('_fig', 330, 500, 0, pv === 'B' ? 204 : 24, m, .93), u = c.toDataURL('image/webp', .86); M3D._suelta(); const L = h3Lee(); L[k] = u; const ks = Object.keys(L); while (ks.length > 8) delete L[ks.shift()]; try { localStorage.setItem(H3_LS, JSON.stringify({v: NOV_V, m: L})); } catch (e) { /* sin sitio */ } const el = $(`.hmaps[data-h3="${CSS.escape(k)}"]`); if (el && !el.firstChild) { el.innerHTML = `<img class="ent" src="${u}" alt="">`; } }
  catch (e) { const el = $('.hmaps.h3'); if (el) el.remove(); } H3.b = 0; const q = $('.hmaps.h3'); if (q && !q.firstChild && q.dataset.h3 !== k && VIEW === 'entreno') render();
}

/* ===== apuntar escribiendo o dictando: «2 huevos, 60 g de avena y un café con leche» =====
   Se entiende aquí mismo, sin internet y sin inteligencia artificial. */
const TXN = {un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, quince: 15, veinte: 20, veinticinco: 25, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90, cien: 100, ciento: 100, doscientos: 200, doscientas: 200, trescientos: 300, trescientas: 300, cuatrocientos: 400, quinientos: 500, medio: .5, media: .5};
const TXU = {kg: 1000, kilo: 1000, kilos: 1000, g: 1, gr: 1, grs: 1, gramo: 1, gramos: 1, ml: 1, mililitros: 1, cc: 1, cl: 10, l: 1000, litro: 1000, litros: 1000};
/* gramos de cada medida casera cuando el alimento no trae la suya */
const TXM = {cucharadita: 5, cucharada: 12, cuchara: 12, vaso: 200, vasito: 100, taza: 200, plato: 250, platazo: 350, bol: 250, tazon: 300, punado: 30, rebanada: 30, loncha: 20, rodaja: 20, lata: 80, bote: 200, onza: 10, filete: 130, cazo: 30, cacito: 30, scoop: 30, medida: 30, trozo: 60, racion: 0, pieza: 0, unidad: 0, tarrina: 125, copa: 120, cana: 200, tercio: 330, botellin: 200, botella: 330, sobre: 0, barrita: 0, pechuga: 150, lomo: 125, racimo: 150, cuna: 40, brick: 200, bola: 60, muslo: 90, yogur: 125, pizca: 1, chorro: 8, chorrito: 6};
/* palabras del día a día → alimento de la base. «crudo/cocido:tope»: hasta esos gramos se entiende en crudo */
const TXA = {}; 'crema de arroz:g47|longaniza:c32|lomo adobado:c33|cabeza de lomo:c34|aguja de cerdo:c34|pate:c36|jamoncito de pollo:c37|cuarto trasero:c37|mortadela:c39|chopped:c39|varita de merluza:p25|cheddar:l40|queso cheddar:l40|yogur de soja:l42|yogur 0%:l41|loncha de queso:l43|queso en loncha:l43|gouda:l43|havarti:l43|harina de maiz:g48|mollete:g49|ravioli:g50|tortellini:g50|noodle:g51|yakisoba:g51|ramen:g51|regana:g52|cracker:g53|biscote:g56|pan tostado:g56|weetabix:g55|patata gajo:t09|patata congelada:t09|col china:v36|pak choi:v36|menestra:v37|verdura congelada:v37|papaya:f29|castana:f30|gelatina:d16|cookie:d17|galleta de chocolate:d17|margarina:o20|salsa bolonesa:o21|pollo:c02|pechuga:c02|pechuga de pollo:c02|pollo a la plancha:c02|filete de pollo:c02|pollo asado:c04|pavo:c05|fiambre de pavo:c06|pavo en lonchas:c06|jamon:c08|jamon serrano:c08|jamon york:c07|jamon cocido:c07|york:c07|ternera:c14|filete de ternera:c14|filete:c14|carne picada:c15|hamburguesa:c16|cerdo:c17|lomo:c17|lomo de cerdo:c17|salmon:p01|merluza:p02|bacalao:p03|dorada:p04|lubina:p04|atun:p06|atun al natural:p06|sardina:p08|caballa:p09|gamba:p10|langostino:p10|huevo:h01|huevo cocido:h01|huevo frito:h01|clara:h02|leche:l02|leche entera:l01|leche desnatada:l03|yogur:l06|yogur griego:l08|yogur proteico:l10|yogur de proteina:l10|queso batido:l12|queso fresco batido:l12|queso fresco:l13|queso:l17|mantequilla:l21|arroz:g01/g02:120|arroz integral:g03/g04:120|pasta:g05/g06:140|macarron:g05/g06:140|espagueti:g05/g06:140|avena:g08|copo de avena:g08|pan:g09|pan integral:g10|pan de molde:g12|tostada:g10|tostada integral:g10|tortita:g13|tortita de arroz:g13|tortita de maiz:g14|cereal:g16|galleta:g20|patata:t02|patata cocida:t02|patata frita:t04|boniato:t03|lenteja:e01/e02:90|garbanzo:e03/e04:90|alubia:e05/e06:90|judia blanca:e05/e06:90|plato de lenteja:x03|lenteja con chorizo:x04|platano:f01|banana:f01|aguacate:f16|datil:f17|tomate:v04|tomate frito:o05|pimiento:v06|maiz:v16|ensalada:v21|pure de verdura:v20|aceite:o01|aceite de oliva:o01|aove:o01|mayonesa:o03|cafe:b01|cafe solo:b01|cafe con leche:b02|cortado:b02|te:b03|infusion:b03|refresco:b04|refresco zero:b05|refresco de cola:b04|zumo:b07|zumo de naranja:b06|cerveza:b10|cana:b10|tercio:b10|vino:b12|copa de vino:b12|chocolate:d05|chocolate negro:d04|crema de cacao:d06|helado:d07|miel:d02|azucar:d01|mermelada:d03|proteina:s01|whey:s01|batido de proteina:s01|proteina en polvo:s01|barrita de proteina:s02|barrita:g23|crema de cacahuete:n04|mantequilla de cacahuete:n04|cacahuete:n03|nuez:n02|nuec:n02|almendra:n01|fruto seco:n09|tortilla:x01|tortilla de patata:x01|pizza:x09|paella:x02|cocido:x05|croqueta:x08|macarron con tomate:x06|hummus:e10|tofu:e09|gazpacho:x31|gazpacho de brick:v18|brava:x13|patata brava:x13|ensaladilla:x14|ensaladilla rusa:x14|calamar frito:x15|calamar a la romana:x15|pincho moruno:x16|montadito:x17|bocadillo de jamon:x18|bocadillo de tortilla:x19|bocadillo de calamar:x20|sandwich mixto:x21|sandwich:x21|empanada:x22|empanadilla:x23|huevo roto:x24|miga:x25|carrillada:x26|caldereta:x27|callo:x28|fabada:x29|potaje:x30|salmorejo:x32|ajoblanco:x33|pisto:x34|boqueron:x37|boqueron frito:x36|pescaito frito:x38|pescado frito:x38|pulpo a la gallega:x39|gamba al ajillo:x40|champinon al ajillo:x41|torrezno:x42|morcilla:x43|patatera:x44|torta del casar:x45|salchichon:x47|nugget:x48|alita:x49|alita de pollo:x49|perrito caliente:x50|perrito:x50|pizza margarita:x52|burrito:x53|taco:x54|poke:x55|ensalada cesar:x56|arroz tre delicia:x57|rollito:x58|rollito de primavera:x58|pollo al curry:x59|lasana:x60|canelon:x61|arroz a la cubana:x62|merluza en salsa verde:x64|flamenquin:x65|san jacobo:x65|albondiga:x66|churro:x67|chocolate a la taza:x68|tostada con aceite y tomate:x69|tostada con tomate:x69|palmera:x71|donut:x72|rosquilla:x72|tarta de queso:x73|flan:x74|natilla:x75|arroz con leche:x76|torrija:x77|perrunilla:x78|turron:x79|turron blando:x79|turron duro:x80|polvoron:x81|mantecado:x81|roscon:x82|roscon de reye:x82|cubata:b15|copa:b15|tinto de verano:b16|vino blanco:b17|cava:b18|horchata:b19|colacao:b20|cola cao:b20|caseina:s04|gel:s05|gainer:s06|cottage:l30|queso cottage:l30|cuajada:l31|yogur proteico de sabor:l32|natilla de proteina:l33|pudin de proteina:l33|chuleta de cordero:c26|cordero:c26|entrecot:c27|presa:c28|pluma:c28|anchoa:p20|sardina fresca:p21|berberecho:p22|pan de centeno:g35|pico:g36|colin:g36|granola:g37|muesli:g38|seta:v31|canonigo:v32|esparrago blanco:v33|acelga:v35|caqui:f26|higo:f27|ciruela:f28|alioli:o14|salsa barbacoa:o15|guacamole:o16|palomita:t06|nacho:t08'.split('|').forEach(x => { const [k, v, t] = x.split(':'); TXA[k] = [v, +t || 0]; });
const txStem = s => norm(s).replace(/[().]/g, ' ').split(/\s+/).filter(Boolean).map(stem).join(' ');
const TXV = new Set('de del la el los las al a en con y mas unos unas algo poco poca sopera soperas colmada colmadas rasa rasas generosa buen buena'.split(' '));
/* mejor alimento para un nombre: primero lo que tú sueles usar */
function txFind(nom, g = 0){
  let k = txStem(nom); if (!k) return null; const tk = k.split(' ').filter(t => t.length > 1 && !TXV.has(t)); if (!tk.length) return null;
  const mp = mine().find(r => { const n = txStem(r.n); return n === k || (tk.length > 1 && tk.every(t => n.includes(t))); }); if (mp) return recFood(mp);
  const usa = S.recent.map(foodById).filter(Boolean).filter(f => { const n = norm(f.n); return tk.every(t => n.includes(t)); }); const al = TXA[k] || TXA[tk.join(' ')]; if (usa.length && (usa[0].src !== 'db' || !al || al[0].split('/').includes(usa[0].id))) return usa[0];
  if (al) { const [a, b] = al[0].split('/'); return FOODM[b && (!g || g > al[1]) ? b : a] || null; }
  const r = foodSearch(tk.join(' ')); if (r.length) return r[0]; if (tk.length > 1) { for (let n = tk.length - 1; n >= 1; n--) { const q = tk.slice(0, n).join(' '), a2 = TXA[q]; if (a2) { const [a, b] = a2[0].split('/'); return FOODM[b && (!g || g > a2[1]) ? b : a]; } const r2 = foodSearch(q); if (r2.length) return r2[0]; } } return null;
}
const txExacto = s => { const k = txStem(s); return !!(TXA[k] || (k.split(' ').length > 1 && [...S.foods, ...FOODS].some(f => txStem(f.n).startsWith(k)))); };
/* frase → cantidad, medida y nombre */
function txUna(s){
  const w = s.trim().split(/\s+/); let i = 0, n = null, u = null, med = null; const num1 = x => { const y = norm(x); if (/^\d+([.,]\d+)?$/.test(y)) return +y.replace(',', '.'); if (/^\d+\/\d+$/.test(y)) { const [a, b] = y.split('/'); return b > 0 ? a / b : null; } return {'½': .5, '¼': .25, '¾': .75}[x] || TXN[y] || null; };
  const pega = norm(w[0] || '').match(/^(\d+(?:[.,]\d+)?)([a-z]+)$/); if (pega && TXU[pega[2]]) { n = +pega[1].replace(',', '.'); u = TXU[pega[2]]; i = 1; }
  else { if (norm(w[0] || '') === 'un' && norm(w[1] || '') === 'par') { n = 2; i = 2; } else { let v = num1(w[0] || ''); if (v != null) { n = v; i = 1; for (;;) { const y = norm(w[i] || ''), z = num1(w[i] || ''); if (z != null && n >= 100 && z < 100) { n += z; i++; } else if (y === 'y' && n >= 30 && n < 100 && num1(w[i + 1] || '') < 10) { n += num1(w[i + 1]); i += 2; } else if (y === 'y' && /^medi[oa]$/.test(norm(w[i + 1] || ''))) { n += .5; i += 2; } else break; } } } const y = norm(w[i] || '').replace(/\.$/, ''); if (n != null && TXU[y]) { u = TXU[y]; i++; } }
  if (!u) { const y = stem(norm(w[i] || '')), z = {punado: 'punado', racion: 'racion'}[y] || (TXM[y] != null ? y : y.endsWith('ion') && TXM[y] != null ? y : null); if (z != null && w.length > i + 1) { med = z; i++; if (n == null) n = 1; } }
  let r = w.slice(i); while (r.length && TXV.has(norm(r[0]))) r.shift();
  if (n == null) { const m = r.join(' ').match(/^(.*?)\s*\(?\s*(\d+(?:[.,]\d+)?)\s*(kg|gr?s?|gramos?|ml|cl|l)\)?$/i); if (m) { n = +m[2].replace(',', '.'); u = TXU[norm(m[3])] || 1; r = m[1].split(/\s+/); } }
  return {n, u, med, nom: r.join(' ').replace(/[.()]+$/g, '').trim()};
}
function txGr(f, x){
  if (x.u) return Math.round(x.n * x.u * 10) / 10; const un = f.un || [], n = x.n || 1, busca = r => un.find(([l]) => { const q = norm(l).replace(/^\d+\s*/, ''); return q.startsWith(r) || stem(q.split(' ')[0]) === r; });
  if (x.med) { const e = busca(x.med); if (e) return Math.round(n * e[1]); if (TXM[x.med]) return Math.round(n * (x.med === 'cucharada' && f.cat === 'aceite' ? 10 : TXM[x.med])); if (un[0]) return Math.round(n * un[0][1]); }
  if (x.n != null) { const cu = ([l, g]) => { const q = norm(l), m = q.match(/^(\d+)\/(\d+)/); return g / (m ? m[1] / m[2] : /^medi[oa]\b/.test(q) ? .5 : /^un cuarto\b/.test(q) ? .25 : +(q.match(/^\d+/) || [1])[0] || 1); }, tk = txStem(x.nom || '').split(' ')[0], uno = un.find(([l]) => tk && txStem(l).split(' ').includes(tk)) || un.find(([l]) => /^(1|un|una)\b/.test(norm(l))) || un[0]; return Math.round(n * (uno ? cu(uno) : S.lastG[f.id] || 100)); } return S.lastG[f.id] || (un[0] && un[0][1]) || 100;
}
function txLee(t){
  t = ' ' + String(t || '').slice(0, 800).replace(/(\d)\s*%/g, '$1%').replace(/(\d),(\d)/g, '$1.$2').replace(/[\n;+·•]|,|\.(?!\d)/g, ' | ') + ' '; const NW = Object.keys(TXN).join('|');
  /* sin comas (al dictar): se corta antes de cada cantidad */
  t = t.replace(/([a-záéíóúñü%)]+)\s+(?=(\d+(?!\d*%)|½|¼)\b)/gi, (m, a) => TXV.has(norm(a)) || TXN[norm(a)] != null ? m : a + ' | ').replace(new RegExp(`([a-záéíóúñü)]+)\\s+(?=(?:${NW})\\s)`, 'gi'), (m, a) => TXV.has(norm(a)) || TXN[norm(a)] != null ? m : a + ' | ');
  const out = []; for (const seg of t.split('|')) { let s = seg.trim().replace(/^(?:y|e|con|mas|más|tambien|también|he comido|comi|comí|de postre|para beber|luego|despues|después)\s+/i, ''); if (!s) continue; const p = s.split(/\s+(con|y|e|más|mas)\s+/i), L = [p[0]]; for (let i = 1; i < p.length; i += 2) { const prev = L[L.length - 1], j = prev + ' ' + p[i] + ' ' + p[i + 1], a = txUna(prev), b = txUna(p[i + 1]); if (/^(treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa)$/i.test(prev.trim()) || /^medi[oa]$/i.test(p[i + 1].trim()) || (b.n == null && a.nom && txExacto(a.nom + ' ' + p[i] + ' ' + p[i + 1]))) L[L.length - 1] = j; else L.push(p[i + 1]); } out.push(...L); }
  /* «pollo 180 g»: la cantidad suelta va con lo anterior */
  const jun = []; for (const s of out.map(s => s.trim()).filter(s => s.length > 1)) { const x = txUna(s), y = jun.length ? txUna(jun[jun.length - 1]) : null; if (!x.nom && x.n != null && x.u && y && y.n == null) jun[jun.length - 1] += ' ' + s; else jun.push(s); }
  return jun.slice(0, 25).map(s => { const x = txUna(s); if (!x.nom) return null; if (x.med) { const c = txFind(x.med + ' de ' + x.nom); if (TXA[txStem(x.med + ' de ' + x.nom)] && c) return {s, f: c, g: txGr(c, {...x, med: x.med})}; } const f = txFind(x.nom, x.u ? x.n * x.u : 0); return {s, nom: x.nom, f, g: f ? txGr(f, x) : x.u ? x.n * x.u : 100}; }).filter(Boolean);
}
/* ----- pantalla ----- */
function txSheet({meal, date, txt} = {}){
  openSheet({kind: 'tx', cls: 'tall', st: {txt: txt || '', L: txt ? txLee(txt) : [], ov: {}, meal: meal || defMeal(), date: date || NV.date}, render: o => ({h: `<h2>Escribe lo que has comido</h2>${xBtn}`,
    b: `<textarea class="in txa" data-f="txT" rows="3" placeholder="Ej.: 2 huevos, 60 g de avena, un plátano y un café con leche" aria-label="Lo que has comido" autofocus>${esc(o.st.txt)}</textarea><p class="note" style="margin-top:-6px">También puedes dictarlo con el micrófono del teclado. Si no pones cantidad, uso tu última ración o la habitual.</p><div id="txL">${txList(o)}</div>`,
    f: `<select class="in" data-f="txM" aria-label="Comida">${MEALS.map(([k, l]) => `<option value="${k}"${o.st.meal === k ? ' selected' : ''}>${l}</option>`).join('')}</select><button class="btn pri" data-a="txAdd">${txBtn(o)}</button>`})});
}
const txOk = o => o.st.L.filter(x => x.f && num(x.g) > 0);
const txBtn = o => { const L = txOk(o); return L.length ? `Añadir ${L.length} · ${n0(L.reduce((a, x) => a + scale(x.f, num(x.g)).k, 0))} kcal` : 'Añadir'; };
const txSub = x => { const v = scale(x.f, num(x.g) || 0); return `${n0(v.k)} kcal · P ${n0(v.p)} · H ${n0(v.c)} · G ${n0(v.f)}`; };
function txList(o){ const L = o.st.L; return L.length ? L.map((x, i) => x.f ? `<div class="txr"><button class="txn" data-a="txCam" data-i="${i}"><span class="vd v-${rate(x.f).v}"></span><span>${esc(x.f.n)}<small id="txS${i}">${txSub(x)}</small></span></button><input class="ni" inputmode="decimal" data-f="txG" data-i="${i}" value="${esc(ins(x.g))}" aria-label="Gramos de ${esc(x.f.n)}"><em>${x.f.l ? 'ml' : 'g'}</em><button class="icb" data-a="txDel" data-i="${i}" aria-label="Quitar">${ic('x')}</button></div>` : `<div class="txr no"><button class="txn" data-a="txCam" data-i="${i}">${ic('search')}<span>No encuentro «${esc(x.nom || x.s)}»<small>Toca para buscarlo o crearlo</small></span></button><button class="icb" data-a="txDel" data-i="${i}" aria-label="Quitar">${ic('x')}</button></div>`).join('') + '<p class="note">Toca un alimento si no es el que querías.</p>' : ''; }
const txUpd = (o, l) => { if (l) $('#txL', o.el).innerHTML = txList(o); const b = $('[data-a="txAdd"]', o.el); b.textContent = txBtn(o); b.disabled = !txOk(o).length; };
let txTm = 0; FI.txT = (t, ev, o) => { o.st.txt = t.value; clearTimeout(txTm); txTm = setTimeout(() => { if (!o.el.isConnected) return; o.st.L = txLee(o.st.txt).map(x => { const v = o.st.ov[x.s]; return v ? {...x, f: v.f || x.f, g: v.g != null ? v.g : x.g, q: v.q} : x; }).filter(x => !x.q); txUpd(o, 1); }, 220); };
FI.txG = (t, ev, o) => { const x = o.st.L[+t.dataset.i]; if (!x) return; x.g = t.value; (o.st.ov[x.s] = o.st.ov[x.s] || {}).g = t.value; const s = $('#txS' + t.dataset.i, o.el); if (s) s.innerHTML = txSub(x); txUpd(o); };
FC.txM = (t, ev, o) => { o.st.meal = t.value; };
A.txDel = (t, ev, o) => { const [x] = o.st.L.splice(+t.dataset.i, 1); if (x) (o.st.ov[x.s] = o.st.ov[x.s] || {}).q = 1; txUpd(o, 1); };
A.txCam = (t, ev, o) => { const i = +t.dataset.i, x = o.st.L[i]; if (!x) return; openSheet({kind: 'txp', cls: 'tall', st: {q: x.nom || x.s, i, o}, render: p => ({h: `<h2>Elige el alimento</h2>${xBtn}`, b: `<div class="sbox">${ic('search')}<input class="in" data-f="txQ" value="${esc(p.st.q)}" aria-label="Buscar alimento" autocomplete="off"></div><div id="txP">${txPick(p)}</div><button class="btn sec" data-a="mfNew">${ic('pen')} Crear a mano</button>`})}); };
const txPick = p => { const tk = toks(p.st.q); let r = foodSearch(p.st.q); if (!r.length && tk.length > 1) r = foodSearch(tk[0]); return r.slice(0, 20).map(f => `<button class="frow" data-a="txEl" data-id="${esc(f.id)}"><span class="fn">${esc(f.n)}<small>${n0(f.k)} kcal · P ${n1(f.p)} · H ${n1(f.c)} · G ${n1(f.f)} por 100 ${unitOf(f)}</small></span></button>`).join('') || '<p class="empty">Nada con ese nombre.</p>'; };
FI.txQ = (t, ev, p) => { p.st.q = t.value; $('#txP', p.el).innerHTML = txPick(p); };
A.txEl = (t, ev, p) => { const f = foodById(t.dataset.id), o = p.st.o, x = o.st.L[p.st.i]; if (f && x) { const antes = x.f; x.f = f; if (!antes) x.g = txGr(f, txUna(x.s)); const v = o.st.ov[x.s] = o.st.ov[x.s] || {}; v.f = f; v.g = x.g; } closeSheet(p); txUpd(o, 1); };
A.txGo = (t, ev, o) => txSheet({meal: o && o.st ? o.st.meal : null, date: o && o.st ? o.st.date : NV.date, txt: t.dataset.t || ''});
A.txAdd = (t, ev, o) => {
  const L = txOk(o); if (!L.length) return; const day = ensureDay(o.st.date), ks = []; for (const x of L) { const g = num(x.g), e = {k: uid(), fid: x.f.id, n: x.f.n, g, f: snap(x.f)}; day.m[o.st.meal].push(e); ks.push(e.k); S.lastG[x.f.id] = g; S.recent = [x.f.id, ...S.recent.filter(q => q !== x.f.id)].slice(0, 25); } touchS(); saveD(day); afterAdd(o.st.date, `${plural(L.length, 'alimento')} en ${MN[o.st.meal].toLowerCase()}`);
};
SECTIONS.push({t: 'Escribir o dictar lo que he comido', k: 'escribir dictar voz apuntar varios alimentos comida rapido', ic: 'mic', fn: () => txSheet({date: NV.date})});

/* ===== menú del día: cuatro recetas que cuadran con lo que te queda ===== */
IC.menu4 = '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><path d="M14 16.5h6M17 13.5v6"/>';
const MNT = [['', 'Todo'], ['r2', 'Rápidas'], ['p', 'Con mucha proteína'], ['v', 'Vegetariano'], ['V', 'Vegano'], ['g', 'Sin gluten'], ['l', 'Sin lácteos'], ['e', 'Económico']];
const mnOk = (r, t) => !t || (t === 'r2' ? r.min && r.min <= 20 : r.t.has(t));
/* entran también tus recetas, si se han reconocido todos sus ingredientes */
const mnTodas = () => [...recAll(), ...mine().filter(r => r.per.k > 60 && !r.ing.some(i => !i.x))];
/* ingrediente principal, para no repetir pollo a mediodía y por la noche */
const mnBase = r => { const x = r.ing.filter(i => i.x && ['carne', 'pescado', 'huevo', 'legumbre'].includes(i.x.cat)).sort((a, b) => b.g - a.g)[0]; return x ? norm(x.x.n).split(' ').find(w => /pollo|pavo|ternera|cerdo|lomo|solomillo|atun|salmon|huevo|clara|lenteja|garbanzo|alubia|tofu|merluza|gamba/.test(w)) || x.f : ''; };
function mnHaz(st, solo){
  const g = S.goal, d = st.date, day = dayObj(d), t = dayTot(day), vac = Object.keys(RPE).filter(k => !((day.m && day.m[k]) || []).length), RS = (st.res || []).filter(k => vac.includes(k)); const L = vac.filter(k => !RS.includes(k)); if (!L.length) return null;
  /* comidas que no se cocinan (tupper, comer fuera): se les guarda su parte del día */ const gu = RS.reduce((a, k) => a + RPE[k], 0);
  const K = Math.max(L.length > 1 ? 300 : 200, g.k * (1 - gu) - t.k); /* si tocan comidas enormes, se añade un tentempié */ if (!st.solo4 && K / L.length > 860 && !((day.m && day.m.otr) || []).length) L.push('otr');
  const RP = {...RPE, otr: .14}, P = Math.max(12, g.p * (1 - gu) - t.p), F = Math.max(8, g.f * (1 - gu) - t.f), CH4 = Math.max(15, g.c * (1 - gu) - t.c), sw = L.reduce((a, k) => a + RP[k], 0), pre = new Set(), fv = new Set(S.fav || []); for (let i = 1; i <= 3; i++) for (const k in (dayObj(addD(d, -i)).m || {})) for (const e of dayObj(addD(d, -i)).m[k] || []) pre.add(e.fid);
  const pool = {}; for (const k of L) { let q = mnTodas().filter(r => r.mo.includes(RMK[k]) && mnOk(r, st.t)); if (q.length < 3) q = mnTodas().filter(r => r.mo.includes(RMK[k]) && (!'vVgl'.includes(st.t || '-') || r.t.has(st.t))); pool[k] = st.fijo && st.fijo[k] ? [st.fijo[k]] : q; if (!pool[k].length) return null; }
  /* con lo que hay en casa: cada cosa que habría que comprar cuenta en contra */ const FA = new Map(), T0 = st.casa ? new Set([...dsp(), ...(st.va || [])]) : null, GA = T0 && d <= addD(ds(), 1) ? dspGasta().filter(x => !x.duda) : [], US = new Map(), usa = r => { let n = US.get(r.id); if (n === undefined) { n = GA.length ? Math.min(.45, dspUsa(r, GA).reduce((a, y) => a + .1 + y.u * .15, 0)) : 0; US.set(r.id, n); } return n; }, falta = r => { let n = FA.get(r.id); if (n === undefined) { n = T0 ? Math.min(5, dspFaltaK(r, T0).size) : 0; FA.set(r.id, n); } return n; };
  const RAC = [.75, 1, 1.25, 1.5, 1.75, 2], pon = (k, r) => { const o = K * RP[k] / sw; let b = 1, e = 9; for (const x of RAC) { const q = Math.abs(r.per.k * x - o) / o; if (q < e) { e = q; b = x; } } return {r, x: b}; };
  const cost = m => { let k = 0, p = 0, f = 0, h = 0, c = 0; const id = new Set(), ba = new Set(); for (const q of L) { const {r, x} = m[q], o = K * RP[q] / sw; k += r.per.k * x; p += r.per.p * x; f += r.per.f * x; h += r.per.c * x; c += Math.max(0, Math.abs(r.per.k * x - o) / o - .25) * .35 + (id.has(r.id) ? 2 : 0) + (pre.has(r.id) ? .18 : 0) + (st.sem && st.sem[r.id] ? .45 * Math.min(3, st.sem[r.id]) : 0) - (fv.has(r.id) ? .06 : 0) + (x > 1.5 ? .16 : 0) + falta(r) * .17 - usa(r); id.add(r.id); const b = mnBase(r); if (b && ba.has(b)) c += .22; ba.add(b); } return c + Math.abs(k - K) / K * 3 + Math.max(0, P - p) / P * 1.8 + Math.max(0, f - F * 1.1) / F * .8 + Math.abs(h - CH4) / CH4 * .45 + Math.max(0, p - P * 1.3) / P * .5; };
  const azar = a => a[Math.floor(Math.random() * a.length)]; let mej = null, cm = 1e9; for (let n = 0; n < 60; n++) {
    let m = {}; for (const k of L) m[k] = solo && k !== solo && st.m[k] ? st.m[k] : pon(k, azar(solo === k ? pool[k].filter(r => !st.m[k] || r.id !== st.m[k].r.id) : pool[k])); let c = cost(m);
    for (let i = 0; i < 90; i++) { const k = solo || azar(L), v = m[k], nu = Math.random() < .45 ? {r: v.r, x: azar(RAC)} : pon(k, azar(pool[k])); if (solo && st.m[k] && nu.r.id === st.m[k].r.id) continue; m[k] = nu; const q = cost(m); if (q < c) c = q; else m[k] = v; }
    c += Math.random() * .12; if (c < cm) { cm = c; mej = m; }
  } return {m: mej, L};
}
/* interruptor «usar lo que tengo en casa» */
const casaOn = () => dsp().length > 2 && S.set.casa !== 0 ? 1 : 0;
const casaSw = st => dsp().length > 2 ? `<label class="row wuopt smrow casw"><span>Con lo que tengo en casa<small>Para comprar lo menos posible</small></span><input type="checkbox" data-f="casa"${st.casa ? ' checked' : ''}></label>` : '';
FC.casa = (t, ev, o) => { o.st.casa = t.checked ? 1 : 0; S.set.casa = o.st.casa; touchS(); if (o.kind === 'menu4') mnNuevo(o); else if (o.kind === 'cena') { o.st.ya = []; cenaNueva(o); } };
const mnTot = st => { const t = {k: 0, p: 0, c: 0, f: 0}; for (const k of st.L || []) for (const q in t) t[q] += st.m[k].r.per[q] * st.m[k].x; return t; };
const racT = x => x === 1 ? '1 ración' : `${frac(x)} ${x < 1 ? 'de ración' : 'raciones'}`;
function menuSheet(date){
  const st = {date: date || NV.date, t: (S.set.menu || ''), casa: casaOn(), m: {}, L: null, vac: ''};
  const o = openSheet({kind: 'menu4', cls: 'tall', st, onClose: () => { if (VIEW === 'nutricion') render(); }, render: mnRender}); recLib().then(() => { const q = smDia(st.date); if (q) { st.m = q.m; st.L = q.L; st.sem1 = 1; renderSheet(o); } else mnNuevo(o); }).catch(() => { st.vac = 'No se han podido cargar las recetas. Comprueba la conexión.'; renderSheet(o); });
}
function mnNuevo(o, solo){ if (!solo) o.st.sem1 = 0; const r = mnHaz(o.st, solo); if (!r) { o.st.L = null; o.st.vac = 'Hoy ya tienes algo apuntado en todas las comidas.'; } else { o.st.m = r.m; o.st.L = r.L; o.st.vac = ''; } if (o.el.isConnected) renderSheet(o); }
function mnRender(o){
  const st = o.st, L = st.L, day = dayObj(st.date), d0 = dayTot(day), t = mnTot(st), g = S.goal, dl = fday(st.date).toLowerCase(), hoy = /^(hoy|ayer|mañana)/.test(dl) ? 'de ' + dl : 'del ' + dl; const fil = `<div class="chips">${MNT.map(([k, l]) => `<button class="chip" data-a="mnT" data-k="${k}" aria-pressed="${st.t === k}">${l}</button>`).join('')}</div>${casaSw(st)}`;
  if (!L) return {h: `<h2>Menú ${esc(hoy)}</h2>${xBtn}`, b: st.vac ? `<p class="empty">${esc(st.vac)}</p>` : '<div class="status"><span class="spin"></span><span>Preparando el menú…</span></div>'};
  const bar = (l, k, col) => { const v = d0[k] + t[k]; return `<div><div class="mt">${l}<span>${n0(v)} / ${n0(g[k])}${k === 'k' ? '' : ' g'}</span></div><div class="bar"><i style="width:${Math.min(100, v / g[k] * 100).toFixed(1)}%;background:${col}"></i></div></div>`; }, fp = g.p - d0.p - t.p;
  return {h: `<div class="shtt"><h2>Menú ${esc(hoy)}</h2><p class="muted small">${st.sem1 ? 'El de tu menú de la semana' : d0.k > 0 ? 'Para lo que te queda del día' : 'Cuadrado con tus objetivos'}</p></div>${xBtn}`,
    b: `${fil}<div class="mac">${bar('Calorías', 'k', 'var(--acc)')}${bar('Proteína', 'p', '#4c8dff')}${bar('Hidratos', 'c', '#ffb020')}${bar('Grasas', 'f', 'var(--grn)')}</div>${L.map(k => { const {r, x} = st.m[k]; return `<div class="mn4"><button class="mn4b" data-a="mnVer" data-k="${k}"><span class="rci">${recImg(r) ? `<img src="${recImg(r)}" alt="">` : ic('food')}</span><span><em>${k === 'otr' ? 'Tentempié' : MN[k]}</em><b>${esc(r.n)}</b><small>${racT(x)} · ${n0(r.per.k * x)} kcal · ${n0(r.per.p * x)} g prot.${r.min ? ` · ${r.min} min` : ''}</small>${st.casa ? dspTag(dspFalta(r)) : ''}</span></button><button class="icb" data-a="mnCam" data-k="${k}" aria-label="Cambiar ${MN[k].toLowerCase()}">${ic('swap')}</button></div>`; }).join('')}${fp > 14 ? `<p class="rtip">${ic('spark')}<span>Te faltarían ${n0(fp)} g de proteína. Un batido o un yogur proteico los cubre, o prueba con «Con mucha proteína».</span></p>` : ''}<div class="more"><button class="btn sec" data-a="mnOtro">${ic('swap')} Otro menú</button><button class="btn sec" data-a="mnCompra">${ic('cart')} A la compra</button></div>`,
    f: `<button class="btn pri" data-a="mnAdd">Añadir todo a mi día</button>`};
}
A.menu4 = () => menuSheet(NV.date);
A.mnT = (t, ev, o) => { o.st.t = t.dataset.k; if (S.set.menu !== o.st.t) { S.set.menu = o.st.t; touchS(); } const x = $('.chips', o.el).scrollLeft; mnNuevo(o); const c = $('.chips', o.el); if (c) c.scrollLeft = x; };
A.mnOtro = (t, ev, o) => mnNuevo(o); A.mnCam = (t, ev, o) => mnNuevo(o, t.dataset.k);
A.mnVer = (t, ev, o) => { const {r, x} = o.st.m[t.dataset.k]; recSheet(r.id, t.dataset.k); const s = SH[SH.length - 1]; s.st.com = x; s.st.date = o.st.date; renderSheet(s); };
A.mnCompra = (t, ev, o) => { const L = []; for (const k of o.st.L) { const {r, x} = o.st.m[k]; L.push(...ingL(r, x / r.rac)); } const q = dspResta(L); if (!q.L.length) { toast('Ya lo tienes todo en casa'); return; } shopAdd(q.L); toast(q.hay ? 'Lo que te falta está en la lista de la compra' : 'Ingredientes en la lista de la compra'); };
A.mnAdd = (t, ev, o) => { const day = ensureDay(o.st.date), ks = []; for (const k of o.st.L) { const {r, x} = o.st.m[k], f = recFood(r), e = {k: uid(), fid: r.id, n: r.n, g: Math.round(r.tot.g / r.rac * x), f: snap(f)}; day.m[k].push(e); ks.push([k, e.k]); } saveD(day); NV.date = o.st.date; closeAll(); go('nutricion'); render(); toast('Menú añadido a tu día', () => { for (const [m, k] of ks) day.m[m] = day.m[m].filter(e => e.k !== k); saveD(day); render(); }); };
SECTIONS.push({t: 'Menú del día según mis macros', k: 'menu dia plan comidas generar dieta macros semanal', ic: 'menu4', fn: () => { go('nutricion'); menuSheet(ds()); }});

/* ===== detalles: botón «atrás» del móvil, ejercicio a pantalla completa y explicación en voz alta ===== */
IC.voz = '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>';
IC.stop = '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>';
/* ----- atrás: cierra lo que haya abierto en vez de salir de la app ----- */
const ATR = {yo: false};
const capas = () => document.querySelector('.m3v.gran') ? 3 : SH.length ? 2 : $('#wk') && !$('#wk').hidden ? 1 : 0;
function atrPon(){ if (history.state && history.state.nl) return; try { history.pushState({nl: 1}, ''); } catch (e) { /* nada */ } }
function atrQuita(){ setTimeout(() => { if (!capas() && !ATR.yo && history.state && history.state.nl) { ATR.yo = true; history.back(); setTimeout(() => { ATR.yo = false; }, 400); } }, 40); }
window.addEventListener('popstate', () => {
  if (ATR.yo) { ATR.yo = false; if (capas()) atrPon(); return; }
  const c = capas(); if (!c) return; if (c === 3) m3Gran(null); else if (c === 2) closeSheet(); else A.wMin(); if (capas()) atrPon();
});
/* ----- ejercicio a pantalla completa ----- */
function m3Gran(el){ const g = document.querySelector('.m3v.gran'), v = g || el; if (!v) return; if (g && typeof guiCierra === 'function') guiCierra(); v.classList.toggle('gran', !g); const b = v.querySelector('[data-a="m3Gran"]'); if (b) { b.setAttribute('aria-label', g ? 'Ver a pantalla completa' : 'Salir de pantalla completa'); if (!b._i) b._i = b.innerHTML; b.innerHTML = g ? b._i : ic('x'); } if (!g) atrPon(); }
A.m3Gran = t => m3Gran(t.closest('.m3v'));
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && document.querySelector('.m3v.gran')) { ev.stopImmediatePropagation(); m3Gran(null); } }, true);
/* ----- voz del propio móvil: gratis y sin internet ----- */
const VOZ = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window; let vozEl = null;
function vozPara(){ if (VOZ) speechSynthesis.cancel(); if (vozEl) { vozEl.innerHTML = `${ic('voz')} Escuchar`; vozEl = null; } }
function vozLee(tx, fin){
  if (!VOZ) return; speechSynthesis.cancel(); const L = [].concat(tx), vs = speechSynthesis.getVoices(), v = vs.find(x => x.lang === 'es-ES' && x.localService) || vs.find(x => x.lang === 'es-ES') || vs.find(x => /^es/.test(x.lang));
  L.forEach((t, i) => { const u = new SpeechSynthesisUtterance(t); u.lang = 'es-ES'; if (v) u.voice = v; u.rate = 1.02; if (i === L.length - 1) u.onend = u.onerror = () => { if (fin) fin(); }; speechSynthesis.speak(u); });
}
const vozBtn = () => VOZ ? `<button class="link" data-a="voz">${ic('voz')} Escuchar</button>` : '';
A.voz = (t, ev, o) => {
  if (vozEl === t) { vozPara(); return; } vozPara(); vozEl = t; t.innerHTML = `${ic('stop')} Parar`; const id = o.id, e = typeof anErrs === 'function' ? anErrs(id) : [];
  vozLee([exName(id).replace(/\\(.*?\\)/g, ''), ...exTips(id), ...(e.length ? ['Errores comunes.', ...e] : [])], () => { if (vozEl === t) vozPara(); });
};
/* en el paso a paso de las recetas */
let cookVoz = 0; A.cookV = (t, ev, o) => { cookVoz = cookVoz ? 0 : 1; if (cookVoz) cookLee(o); else vozPara(); renderSheet(o); };
const cookLee = o => { const r = recById(o.id); if (r && cookVoz) vozLee(`Paso ${o.st.i + 1}. ${r.pas[o.st.i]}`); };

/* ===== imágenes 3D de los platos =====
   Todas van juntas en platos.bin: «NVP1» + longitud del índice (4 bytes) + índice JSON {id: [inicio, largo]} + las imágenes webp seguidas.
   Se baja una sola vez, cuando hace falta la primera, y queda guardado en el móvil (sw.js). */
let PLT = null, PLP = null; const PLU = new Map(), PLM = new Map();
const plHueco = id => `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 490"><rect width="640" height="490" fill="#8a94a0" fill-opacity=".16"/><circle cx="320" cy="245" r="150" fill="#8a94a0" fill-opacity=".14"/><circle cx="320" cy="245" r="104" fill="#8a94a0" fill-opacity=".12"/></svg>')}#plt-${id}`;
function plCarga(){
  return PLP || (PLP = (async () => {
    const r = await fetch('platos.bin?' + (window.PLATOSV || '1')); if (!r.ok) throw new Error('platos'); const b = await r.blob(), h = new DataView(await b.slice(0, 8).arrayBuffer()); if (h.getUint32(0) !== 0x4e565031) throw new Error('platos');
    const n = h.getUint32(4), ix = JSON.parse(await b.slice(8, 8 + n).text()); PLT = {b, ix, o: 8 + n};
    /* las que ya estaban en pantalla esperando */
    for (const e of document.querySelectorAll('img[src*="#plt-"]')) { const u = plUrl(e.src.split('#plt-')[1]); if (u) e.src = u; }
  })().catch(() => { PLP = null; setTimeout(() => { if (!PLT && document.querySelector('img[src*="#plt-"]')) plCarga(); }, 15000); }));
}
function plUrl(id){ if (!PLT || !PLT.ix[id]) return ''; let u = PLU.get(id); if (!u) { const [a, l] = PLT.ix[id]; u = URL.createObjectURL(PLT.b.slice(PLT.o + a, PLT.o + a + l, 'image/webp')); PLU.set(id, u); } return u; }
/* dirección de la imagen, o un plato neutro mientras llega */
const plImg = id => { if (!id) return ''; if (!PLT) plCarga(); return plUrl(id) || plHueco(id); };

/* ----- recetas que añades tú: la imagen que más se parece ----- */
const PLK = {}; 'pollo=c01 c02 c03 c04 c23 c25 c37;pavo=c05 c06 c22;carne=c14 c15 c16 c24 c27 c30 c26 c35 c21 o21;lomo=c17 c18 c19 c20 c28 c33 c34;jamon=c07 c08 c09 c13 c29 c39;albondiga=c38;salchicha=c12 c32 c10 c11;pescado=p02 p03 p04 p18 p19 p15;salmon=p01 p14;atun=p05 p06 p07;caballa=p08 p09 p20 p21 p16;gamba=p10 p23;calamar=p13 p12 p17;almeja=p11 p22 p24;huevo=h01 h02 h03;queso=l13 l14 l15 l16 l17 l18 l19 l20 l24 l25 l27 l28 l29 l30 l37 l38 l40 l43;yogur=l06 l07 l08 l09 l10 l11 l12 l26 l32 l33 l39 l41 l42 l31;leche=l01 l02 l03 l04 l05 b13 l23 b20 s03;arroz=g01 g02 g03 g04 g47;pasta=g05 g06 g07 g34 g50;fideo=g28 g51;quinoa=g17 g27;cuscus=g18;avena=g08 g37 g38 g15 g16 g55;pan=g09 g10 g11 g12 g35 g46 g49 g33 g54 g56 g26;tortilla=g24 g25;lenteja=e01 e02 e14;garbanzo=e03 e04;alubia=e05 e06;guisante=e07;edamame=e11;soja=e08;tofu=e09 e13;hummus=e10;fresa=f05;frutorojo=f06 f21 f24 f15;platano=f01;kiwi=f08;mango=f14 f13 f09 f29;manzana=f02;pera=f12;uva=f07;citrico=f03 f04;datil=f17 f18 f25 f27;aguacate=f16 o16;tomate=v04;salsa=v17 o05 o09 v18;pepino=v05;zanahoria=v09;pimiento=v06 v07 v34;cebolla=v08 v23;brocoli=v01;coliflor=v14 v26 v36;hoja=v02 v03 v25 v32 v35;champi=v11 v31;esparrago=v15 v33;judia=v12 v37;calabacin=v10;maiz=v16;calabaza=v24;berenjena=v13;patata=t01 t02 t04 t09 t10;boniato=t03;fruto=n01 n02 n05 n06 n09 n14 f30;cacahuete=n03 n04 n15;chocolate=d04 d05 d06 d10 d11 d12;chia=n07;coco=f23'.split(';').forEach(x => { const [k, v] = x.split('='); v.split(' ').forEach(i => { PLK[i] = k; }); });
/* lo que nunca puede verse en la foto si la receta no lo lleva, y lo que manda en el plato */
const PLA1 = new Set('pollo pavo carne lomo jamon albondiga salchicha pescado salmon atun caballa gamba calamar'.split(' ')), PLB = new Set('arroz pasta fideo quinoa cuscus lenteja garbanzo alubia patata boniato yogur avena huevo tofu soja edamame guisante'.split(' '));
const PLE = {pollo: 'pavo', pavo: 'pollo', carne: 'albondiga', albondiga: 'carne', salchicha: 'albondiga', lomo: 'carne', caballa: 'atun', soja: 'carne', salsa: 'tomate', tomate: 'salsa', frutorojo: 'fresa', fresa: 'frutorojo', boniato: 'calabaza', quinoa: 'cuscus', cuscus: 'quinoa', fruto: 'cacahuete', cacahuete: 'fruto', citrico: 'mango'};
const plPeso = L => { const t = {}; let s = 0; for (const [k, g] of L) { const w = Math.sqrt(g) * (PLA1.has(k) ? 2 : PLB.has(k) ? 1.35 : 1); if (!(w > 0)) continue; t[k] = (t[k] || 0) + w; } for (const k in t) s += t[k]; for (const k in t) t[k] /= s; return t; };
const plIng = L => plPeso(L.map(i => { const id = i.x && i.x.id || i.f, s = {f20: 1, v22: 1}; return [s[id] ? '' : PLK[id] || (i.x ? {carne: 'carne', pescado: 'pescado', huevo: 'huevo', verdura: 'hoja'}[i.x.cat] : ''), +i.g || 0]; }).filter(x => x[0]));
/* tipo de plato por el nombre: cada uno solo se cambia por otro de los suyos */
const PLF = [['tortita', /\b(tortit|pancake|crep|gofre|waffle|frixuelo|filloa)/], ['tostarroz', /tortitas? de (arroz|maiz)/], ['tostada', /\b(tostada|toast|sandwich|bocadillo|bocata|montadito|mollete|pan con|pan de (?!platano)|bruschet)/], ['burger', /\b(hamburgues|burger|smash)/], ['wrap', /\b(wrap|burrito|taco|fajita|quesadilla|kebab|pita|enchilada|durum|rollito)/], ['pizza', /\b(pizza|calzone|coca de|focaccia)/], ['galleta', /\b(galleta|cookie)/], ['barrita', /\bbarrita/], ['bolita', /\b(bolita|energy ball|trufa|bombon)/], ['bizcocho', /\b(brownie|bizcocho|muffin|magdalena|mug ?cake|coulant|cake|plum|banana bread|pan de platano|donut|bundt)/], ['tarta', /\b(tarta|cheesecake|pastel de queso)/], ['flan', /\bflan/], ['helado', /\b(helado|sorbete|nice cream|polo)/], ['bebida', /\b(batido|smoothie|licuado|zumo|shake|horchata|cafe|latte)/], ['postre', /\b(mousse|natilla|pudin|pudding|compota|panna|gelatina|cuajada|yogur helado|crema de (cacao|chocolate))/], ['gazpacho', /\b(gazpacho|salmorejo|ajoblanco)/], ['sopa', /\b(sopa|caldo|ramen|consome|pho|noodles? soup)/], ['crema', /^(crema|pure|vichys|porrusalda|parmentier)/], ['hummus', /\b(hummus|guacamole|dip|pate)\b/], ['revuelto', /\b(revuelt|huevos? (rot|al plato|a la|con)|shakshuka|migas)/], ['tortilla', /\b(tortilla|omelet|frittata|quiche)/], ['guiso', /\b(guis|estofad|potaje|cocido|fabada|marmitako|olla|caldereta|chili|lentejas con|ragu|curry|goulash|callos)/], ['ensalada', /\bensalad|\b(bowl|bol|poke|buddha|cesar|tabule)\b/]];
const PLFE = {r01: 'avena', r02: 'avena', r06: 'yogur', r09: 'avena', r10: 'avena', r14: 'avena', r34: 'ensalada', r35: 'guiso', r53: 'wrap', r58: 'hummus', r64: 'bolita', r66: 'postre', r76: '', r78: 'postre', r79: 'magdalena', r90: 'yogur', r99: 'tostada', r102: 'yogur', r138: 'pizza', r139: 'yogur', r141: 'gazpacho', r115: 'tostada', r47: '', r59: 'helado', r62: 'aperitivo', r68: 'aperitivo', r107: '', r124: '', r133: 'ensalada', r134: 'sopa', r109: '', r54: '', r05: 'tostada', r69: '', r72: '', r15: '', r70: 'guiso', r71: 'crema', r126: 'crema'};
const PLDU = new Set(['tortita', 'galleta', 'barrita', 'bolita', 'bizcocho', 'tarta', 'flan', 'helado', 'bebida', 'postre', 'yogur', 'avena', 'fruta']);
function plTipo(id, n, V){
  if (id in PLFE) return PLFE[id]; const t = norm(n).replace(/queso (fresco )?batido/g, 'queso'); if (/ensalad/.test(t) && !/ensaladilla/.test(t)) return [...PLA1, 'tomate', 'hoja', 'pasta', 'arroz', 'garbanzo', 'lenteja', 'alubia'].some(k => V[k]) ? 'ensalada' : 'fruta'; if (/^(yogur|skyr|kefir)/.test(t)) return 'yogur'; if (PLF[1][1].test(t)) return 'tostarroz'; const f = PLF.find(f => f[1].test(t)), du = ['fresa', 'frutorojo', 'platano', 'kiwi', 'mango', 'manzana', 'pera', 'uva', 'citrico', 'datil', 'chocolate', 'miel', 'fruto', 'cacahuete', 'coco'].reduce((a, k) => a + (V[k] || 0), 0), sal = [...PLA1].some(k => V[k]);
  if (/porridge|gachas|overnight|avena (cremosa|nocturna|de la noche)|granola|muesli/.test(t)) return 'avena'; if (f && !(f[0] === 'ensalada' && !sal && (du > .3 || V.yogur > .3))) return f[0] === 'tortilla' && !V.huevo ? 'wrap' : f[0] === 'crema' && du > .35 ? 'postre' : f[0];
  if (sal) return V.lenteja || V.alubia ? 'guiso' : ''; if (V.yogur > .28 || (V.yogur && du > .3)) return 'yogur'; if (V.avena > .28) return 'avena'; if (du > .62) return 'fruta'; return V.lenteja > .2 || V.alubia > .2 ? 'guiso' : '';
}
/* platos sueltos que no son de ninguna receta: [imagen, tipo, ingredientes que se ven] */
const PLG = 'pollopat||pollo:150 patata:200 hoja:30;carnepat||lomo:150 patata:200 pimiento:60;ternera||carne:180 pimiento:100 cebolla:80;estofado|guiso|carne:180 patata:200 zanahoria:90 guisante:60 cebolla:50;pescens||pescado:180 hoja:60 tomate:60;salarroz||salmon:150 arroz:180 brocoli:100;ensalada|ensalada|hoja:80 atun:80 tomate:90 maiz:50 pepino:60 huevo:60;ensverde|ensalada|hoja:100 tomate:90 pepino:80 cebolla:30;pastaverd||pasta:220 calabacin:80 pimiento:60 champi:50 tomate:50;pastagam||pasta:220 gamba:120 tomate:60;pastasal||pasta:220 salmon:120 hoja:50;verduras||calabacin:120 pimiento:110 champi:80 zanahoria:80 cebolla:60;verdhorno||calabacin:120 pimiento:110 berenjena:100 patata:120 cebolla:60 tomate:70;batrojo|bebida|fresa:100 frutorojo:80 leche:200 yogur:60;batverde|bebida|kiwi:100 hoja:60 manzana:80 leche:150;bizcocho|bizcocho|avena:120 huevo:100 yogur:100;brownie|bizcocho|chocolate:120 huevo:100 fruto:40;tostadas|tostada|pan:80 tomate:80 queso:40;fruta|fruta|fresa:90 kiwi:80 platano:80 frutorojo:60 mango:80 uva:60;yogfruta|yogur|yogur:200 fresa:80 frutorojo:60 avena:30;empanados|empanado|pollo:180 pan:30 hoja:40;albsalsa|albondiga|carne:200 salsa:180;revuelto|revuelto|huevo:150 pan:50 tomate:60;cremarosa|crema|salsa:200 tomate:150 queso:20;croquetas|croqueta|;gratin|gratin|;paella||arroz:200 gamba:90 calamar:60 guisante:50 pimiento:50;arrozverd||arroz:200 zanahoria:60 guisante:60 huevo:60 jamon:40 pimiento:40;champis||champi:300;risotto||arroz:200 champi:120 queso:20;carbonara||pasta:220 jamon:60 huevo:60 queso:30;judias||judia:300 jamon:50;bravas||patata:300 salsa:70;alubias|guiso|alubia:250 salchicha:60 zanahoria:60 pimiento:30'.split(';').map(x => { const [n, f, v] = x.split('|'); return {id: 'g_' + n, f, v: plPeso(v.split(' ').filter(Boolean).map(y => y.split(':')).map(([k, g]) => [k, +g]))}; });
/* nombres que ya dicen cómo es el plato */
const PLD = [[/croqueta/, 'g_croquetas'], [/^(sandwich|bocadillo|bocata)/, 'r99'], [/curry.*(garbanzo|verdura|lenteja)|garbanzo.*curry/, 'r70'], [/curry/, 'r15'], [/lasan|lasagn|canelon|gratinad|gratin\b|musaka|moussaka|pastel de (carne|patata|verdura)/, 'g_gratin'], [/paella|arroz (con|de|del) (marisco|senyoret|gamba)|fideua/, 'g_paella'], [/berenjenas? rellen/, 'r32'], [/patatas? rellen/, 'r83'], [/boniatos? rellen/, 'r136'], [/^patatas? (brava|frita|asada|gajo|al horno|en gajos|en freidora|especiad|crujient)/, 'g_bravas'], [/arroz con leche/, 'r78'], [/manzanas? (asada|al horno)/, 'r66']];
let PLC = null; const plCat = () => PLC || (window.RECETAS ? (PLC = recAll().filter(r => !['r14', 'r62', 'r32'].includes(r.id)).map(r => { const v = plIng(r.ing); return {id: r.id, f: plTipo(r.id, r.n, v), v}; }).concat(PLG)) : []);
/* 1 = igual; por debajo de .3 no se parece y se deja el icono */
function plNota(v, f, c){
  let s = 0, e = 0; for (const k in v) { const a = c.v[k] || 0; if (a) s += Math.min(v[k], a); else if (PLE[k] && c.v[PLE[k]] && !v[PLE[k]]) s += Math.min(v[k], c.v[PLE[k]]) * .6; }
  for (const k in c.v) if (!v[k] && PLA1.has(k)) { const p = PLE[k] && v[PLE[k]] && !c.v[PLE[k]]; e += p ? .05 : .5 + c.v[k]; } for (const k in v) if (PLA1.has(k) && !c.v[k] && !(PLE[k] && c.v[PLE[k]])) e += v[k] * .7;
  for (const k in c.v) if (!v[k] && k !== PLE[k] && (PLB.has(k) || k === 'salsa')) { if (!v[PLE[k]]) e += c.v[k] * .6; } for (const k in v) if (PLB.has(k) && !c.v[k] && !c.v[PLE[k]]) e += v[k] * .5;
  if (f !== c.f) { const q = [f, c.f]; if (q.some(x => PLDU.has(x)) && !(q.includes('yogur') && (q.includes('avena') || q.includes('fruta')))) return -1; if (q.some(x => ['tostada', 'burger', 'wrap', 'pizza', 'tostarroz', 'sopa', 'crema', 'gazpacho', 'tortilla', 'empanado', 'albondiga', 'hummus', 'magdalena', 'revuelto', 'aperitivo'].includes(x))) return -1; e += .12; } else if (f) s += .3;
  return s - e;
}
function plParecida(r){
  const k = r.id + '|' + r.n + '|' + r.ing.map(i => i.f + ':' + Math.round(i.g / 10)).join(); if (PLM.has(k)) return PLM.get(k); const C = plCat(); if (!C.length) return '';
  const v = plIng(r.ing), t = norm(r.n), carne = [...PLA1].some(k => v[k]), d = PLD.find(d => d[0].test(t));
  const f = d ? '' : /empanad|rebozad|crujiente|nugget|milanesa|cachopo|san jacobo|cordon bleu|schnitzel/.test(t) && (v.pollo || v.lomo || v.pavo || v.carne) ? 'empanado' : /albondiga/.test(t) || v.albondiga > .2 ? 'albondiga' : plTipo('', r.n, v); let b = d ? d[1] : '', q = .34;
  if (!b) for (const c of C) { const n = plNota(v, f, c); if (n > q) { q = n; b = c.id; } }
  if (!b) b = {tortita: 'r03', galleta: 'r57', barrita: 'r60', bolita: 'r64', bizcocho: v.chocolate ? 'g_brownie' : 'g_bizcocho', tarta: 'r61', flan: 'r65', helado: 'r59', postre: v.chocolate ? 'r55' : 'r112', yogur: 'g_yogfruta', avena: 'r01', fruta: 'g_fruta', tostarroz: 'r63', bebida: v.chocolate ? 'r113' : v.kiwi || v.hoja ? 'g_batverde' : v.fresa || v.frutorojo ? 'g_batrojo' : v.platano || v.mango || v.leche ? 'r08' : '', burger: carne ? 'r42' : 'r36', wrap: /taco/.test(t) ? v.pescado || v.atun || v.salmon || v.gamba ? 'r53' : 'r128' : /quesadilla/.test(t) ? 'r121' : v.pollo || v.pavo ? 'r43' : v.carne || v.lomo ? 'r22' : 'r12', pizza: 'r41', gazpacho: 'r67', sopa: v.fideo || v.pasta ? 'r118' : 'r100', crema: v.tomate || v.salsa ? 'g_cremarosa' : v.calabaza || v.zanahoria || v.boniato ? 'r71' : 'r87', tostada: 'g_tostadas', tortilla: 'r38', revuelto: 'g_revuelto', hummus: 'r58', empanado: 'g_empanados', albondiga: 'g_albsalsa', ensalada: carne ? '' : 'g_ensverde'}[f] || 'g_neutro';
  PLM.set(k, b); return b;
}

/* ===== estiramientos guiados para después de entrenar ===== */
IC.estira = '<circle cx="16.6" cy="5.6" r="1.9"/><path d="M3.5 19.5h7.2l3.6-5L11 10.6 5 12.4M14.3 14.5l5.7 5"/>';
const EST = {
  e_pec: {n: 'Pecho en una puerta', s: 30, c: 'Antebrazos en el marco y codos a la altura del hombro. Da un paso y deja caer el pecho hacia delante.'},
  e_nin: {n: 'Postura del niño', s: 30, c: 'De rodillas, siéntate sobre los talones y lleva las manos por el suelo lo más lejos que puedas.'},
  e_tri: {n: 'Tríceps tras la cabeza', s: 40, lad: 1, c: 'Codo arriba y mano a la espalda. Con la otra mano, acerca el codo a la cabeza sin arquear la espalda.'},
  e_del: {n: 'Hombro cruzado', s: 40, lad: 1, c: 'Cruza el brazo estirado por delante del pecho y acércalo con el otro. El hombro, lejos de la oreja.'},
  e_ant: {n: 'Antebrazo y bíceps', s: 40, lad: 1, c: 'Brazo al frente, palma hacia fuera y dedos hacia abajo. Tira suave de los dedos con la otra mano.'},
  e_cua: {n: 'Cuádriceps de pie', s: 50, lad: 1, c: 'Agárrate a algo, coge el pie por detrás y acerca el talón al glúteo, con las rodillas juntas.'},
  e_isq: {n: 'Isquios con el talón al frente', s: 50, lad: 1, c: 'Adelanta un pie con la pierna estirada y la punta hacia arriba. Lleva la cadera atrás con la espalda recta.'},
  e_glu: {n: 'Glúteo tumbado', s: 50, lad: 1, c: 'Boca arriba, apoya un tobillo sobre la otra rodilla y tira de ese muslo hacia ti.'},
  e_pso: {n: 'Flexor de la cadera', s: 50, lad: 1, c: 'Una rodilla en el suelo. Aprieta el glúteo de ese lado y adelanta la cadera sin arquear la espalda.'},
  e_gem: {n: 'Gemelo en la pared', s: 40, lad: 1, c: 'Manos en la pared y una pierna atrás, bien estirada, con el talón pegado al suelo.'},
  e_adu: {n: 'Mariposa', s: 30, c: 'Sentado, junta las plantas de los pies y deja caer las rodillas hacia los lados con la espalda larga.'},
  e_cob: {n: 'Cobra', s: 25, c: 'Boca abajo con las manos bajo los hombros. Sube el pecho hasta donde la espalda esté cómoda.'},
  e_cue: {n: 'Cuello', s: 40, lad: 1, c: 'Inclina la cabeza hacia un lado y deja que la mano pese un poco encima. Sin tirones.'},
  e_rod: {n: 'Rodillas al pecho', s: 30, c: 'Boca arriba, abraza las rodillas y acércalas al pecho despacio para soltar la zona lumbar.'}
};
for (const k in EST) WUM[k] = {...EST[k], an: k, hi: []};
const EST_ORD = ['e_cue', 'e_del', 'e_tri', 'e_ant', 'e_pec', 'e_cua', 'e_isq', 'e_gem', 'e_pso', 'e_nin', 'e_cob', 'e_adu', 'e_glu', 'e_rod'];
const EST_G = {pecho: ['e_pec'], hombro: ['e_del', 'e_cue'], triceps: ['e_tri'], espalda: ['e_nin', 'e_rod'], biceps: ['e_ant'], cuad: ['e_cua', 'e_pso'], isq: ['e_isq', 'e_glu', 'e_adu'], gemelo: ['e_gem'], core: ['e_cob', 'e_rod'], cardio: ['e_gem', 'e_isq', 'e_pso']};
/* lo que más has trabajado va primero; entre 4 y 6 posturas */
function estPlan(ex){
  const wt = {}; for (const e of ex || []) { const x = exGet(e.id); if (!x || !EST_G[x.g]) continue; wt[x.g] = (wt[x.g] || 0) + ((Array.isArray(e.sets) ? e.sets.filter(s => s.t !== 'w').length : +e.sets) || 1); }
  const gs = Object.keys(wt).sort((a, b) => wt[b] - wt[a]), pick = [];
  for (let v = 0; v < 3 && pick.length < 6; v++) for (const g of gs) { const k = EST_G[g][v]; if (k && !pick.includes(k) && pick.length < 6) pick.push(k); }
  for (const k of ['e_isq', 'e_pec', 'e_nin', 'e_pso', 'e_del']) if (pick.length < (gs.length ? 4 : 6) && !pick.includes(k)) pick.push(k);
  return {moves: pick.sort((a, b) => EST_ORD.indexOf(a) - EST_ORD.indexOf(b)), groups: gs, cats: [], cal: false};
}
function estSheet(w){
  if (SH.find(x => x.kind === 'wup')) return; const plan = estPlan(w && w.ex);
  openSheet({kind: 'wup', cls: 'tall wusq', st: {est: 1, plan, i: -1, ph: 'ov', end: 0, left: 0, paused: false, lado: 0, wid: null, rid: null, name: w && w.n || 'Todo el cuerpo'}, render: wupRender, onClose: o => { clearInterval(o.tm); o.tm = 0; if (typeof vozPara === 'function') vozPara(); }});
}
function estOv(o, mins){
  const p = o.st.plan;
  return {h: `<div class="shtt"><h2>${o.st.tit || 'Estiramientos'}</h2><p class="muted small">${esc(o.st.name)} · unos ${mins} min</p></div>${xBtn}`,
    b: `<p class="wuint">${o.st.mov ? 'Muévete despacio, cada vez un poco más lejos, y respira sin prisa. No tiene que doler.' : `Entra despacio en cada postura hasta notar tensión, sin dolor ni rebotes, y respira. Sirve para ganar flexibilidad y bajar pulsaciones; las agujetas no las quita.`}</p>
    <div class="wulist2">${p.moves.map((k, i) => { const m = WUM[k]; return `<div class="wuitem"><span class="wuth">${anMini(m.an)}</span><span class="wutx"><b>${i + 1}. ${esc(m.n)}</b><small>${m.lad ? m.s / 2 + ' s por lado' : m.s + ' s'} · ${esc(m.c)}</small></span></div>`; }).join('')}</div>
    ${VOZ ? `<label class="row wuopt">Que me lo diga en voz alta<input type="checkbox" data-f="sB" data-k="estv"${S.set.estv ? ' checked' : ''}></label>` : ''}`,
    f: `<button class="btn ghost" data-a="shClose">Ahora no</button><button class="btn pri" data-a="wupGo">${ic('play', 1)} Empezar</button>`};
}
const estFin = o => o.st.mov ? {h: `<h2>¡Hecho!</h2>${xBtn}`, b: `<div class="wudone">${ic('check')}<p><b>Movilidad terminada.</b> ${o.st.ap ? `Queda apuntada en tu semana: ${plural(o.st.ap, 'minuto')}.` : ''} Con dos o tres sesiones a la semana notarás la diferencia.</p></div>`, f: '<button class="btn pri" data-a="shClose">Cerrar</button>'} : ({h: `<h2>¡Hecho!</h2>${xBtn}`, b: `<div class="wudone">${ic('check')}<p><b>Estiramientos terminados.</b> Bebe agua y a descansar. Con 2 o 3 días a la semana ya se gana flexibilidad.</p></div>`, f: '<button class="btn pri" data-a="shClose">Cerrar</button>'});
/* 1: nombre y explicación al prepararse · 2: aviso de cambio de lado */
function estVoz(o, q){ if (!o.st.est || !S.set.estv || typeof vozLee !== 'function') return; const m = wuMove(o); if (m) vozLee(q === 2 ? 'Cambia de lado.' : [m.n + '.', m.c]); }
const estCard = w => { const p = estPlan(w.ex); return `<button class="estc" data-a="estIr"><span class="wuth">${anMini(p.moves[0])}</span><span><b>Estira ${Math.max(1, Math.round(wupSecs(p) / 60))} minutos</b><small>${p.moves.length} posturas según lo que has entrenado</small></span>${ic('right')}</button>`; };
A.estOpen = () => { const w = wlist()[0], hoy = w && Date.now() - (w.end || w.start) < 5 * 36e5; estSheet(hoy ? w : null); };
A.estIr = (t, ev, o) => { const w = o && W[o.id]; estSheet(w || wlist()[0] || null); };
SECTIONS.push({t: 'Estiramientos', k: 'estirar estiramientos flexibilidad movilidad despues entrenar vuelta a la calma', ic: 'estira', fn: () => A.estOpen()});

/* ===== tus datos en Excel e importar entrenos de otras apps ===== */
/* ----- zip y xlsx mínimos, hechos aquí para no cargar ninguna librería ----- */
const CRC = (() => { let t = null; return u => { if (!t) { t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[i] = c >>> 0; } } let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = t[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }; })();
async function zipHaz(files){
  const te = new TextEncoder(), P = [], C = []; let off = 0;
  const d = new Date(), tm = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, dt = (d.getFullYear() - 1980) << 9 | (d.getMonth() + 1) << 5 | d.getDate();
  for (const [n, tx] of files) {
    const nm = te.encode(n), raw = te.encode(tx); let dat = raw, me = 0;
    if (typeof CompressionStream === 'function') { try { dat = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); me = 8; } catch (e) { dat = raw; me = 0; } }
    const cab = (sig, ext) => { const b = new DataView(new ArrayBuffer(ext ? 46 : 30)); let o = 0; const w2 = v => { b.setUint16(o, v, true); o += 2; }, w4 = v => { b.setUint32(o, v >>> 0, true); o += 4; }; w4(sig); if (ext) w2(20); w2(20); w2(0x800); w2(me); w2(tm); w2(dt); w4(CRC(raw)); w4(dat.length); w4(raw.length); w2(nm.length); w2(0); if (ext) { w2(0); w2(0); w2(0); w4(0); w4(off); } return new Uint8Array(b.buffer); };
    C.push(cab(0x02014b50, 1), nm); const h = cab(0x04034b50, 0); P.push(h, nm, dat); off += h.length + nm.length + dat.length;
  }
  const cs = C.reduce((a, x) => a + x.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
  return new Blob([...P, ...C, new Uint8Array(e.buffer)], {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
const xEsc = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const xCol = i => { let s = ''; for (i++; i; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; };
const xDia = d => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(d); return m ? Date.UTC(+m[1], m[2] - 1, +m[3]) / 864e5 + 25569 : null; };
/* hojas: [{n: nombre, w: anchos, r: filas}]; una fecha va como {d: 'aaaa-mm-dd'} */
function xlsxHaz(hojas){
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'http://schemas.openxmlformats.org/', hoja = h => `${X}<worksheet xmlns="${NS}spreadsheetml/2006/main"><cols>${h.w.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${h.r.map((f, y) => `<row r="${y + 1}">${f.map((c, x) => { const r = xCol(x) + (y + 1); if (c == null || c === '') return ''; if (typeof c === 'number') return Number.isFinite(c) ? `<c r="${r}"><v>${c}</v></c>` : ''; if (c.d) return `<c r="${r}" s="1"><v>${xDia(c.d)}</v></c>`; return `<c r="${r}" t="inlineStr"${y ? '' : ' s="2"'}><is><t xml:space="preserve">${xEsc(c)}</t></is></c>`; }).join('')}</row>`).join('')}</sheetData></worksheet>`;
  const T = NS + 'package/2006/', O = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
  return zipHaz([
    ['[Content_Types].xml', `${X}<Types xmlns="${T}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${O}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${O}styles+xml"/>${hojas.map((h, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${O}worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${X}<Relationships xmlns="${T}relationships"><Relationship Id="rId1" Type="${NS}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${X}<workbook xmlns="${NS}spreadsheetml/2006/main" xmlns:r="${NS}officeDocument/2006/relationships"><sheets>${hojas.map((h, i) => `<sheet name="${xEsc(h.n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${X}<Relationships xmlns="${T}relationships">${hojas.map((h, i) => `<Relationship Id="rId${i + 1}" Type="${NS}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${hojas.length + 1}" Type="${NS}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `${X}<styleSheet xmlns="${NS}spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="11"/><name val="Calibri"/><family val="2"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="14" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
    ...hojas.map((h, i) => [`xl/worksheets/sheet${i + 1}.xml`, hoja(h)])]);
}
function excelHojas(){
  const H = [], r1 = v => Math.round(v * 10) / 10, nu = v => { const x = num(v); return Number.isFinite(x) ? x : null; }, st = {w: 'Calentamiento', d: 'Drop set', f: 'Al fallo'};
  const E = [['Fecha', 'Entreno', 'Ejercicio', 'Grupo', 'Serie', 'Tipo de serie', 'Peso (kg)', 'Repeticiones', 'Segundos', 'Minutos', 'Km', 'Nota']];
  for (const w of wlist().slice().reverse()) for (const e of w.ex) { const x = exGet(e.id) || {}; let n = 0; for (const s of e.sets) { if (!isDone(s)) continue; E.push([{d: ds(new Date(w.start))}, w.n || '', exName(e.id), GN[x.g] || '', ++n, st[s.t] || 'Normal', nu(s.kg), nu(s.r), nu(s.s), nu(s.min), nu(s.km), n === 1 ? e.no || '' : '']); } }
  if (E.length > 1) H.push({n: 'Entrenos', w: [11, 28, 36, 18, 7, 14, 10, 13, 10, 9, 7, 30], r: E});
  const C = [['Fecha', 'Comida', 'Alimento', 'Cantidad (g)', 'kcal', 'Proteínas (g)', 'Hidratos (g)', 'Azúcares (g)', 'Fibra (g)', 'Grasas (g)', 'Sal (g)']], T = [['Fecha', 'kcal', 'Proteínas (g)', 'Hidratos (g)', 'Grasas (g)', 'Agua (ml)', 'Creatina', 'Pasos']];
  for (const d of Object.keys(D).sort()) { const x = D[d]; if (!x) continue; let hay = 0; for (const [mk, ml] of MEALS) for (const e of (x.m && x.m[mk]) || []) { const v = scale(e.f, e.g); hay = 1; C.push([{d}, ml, e.n || '', r1(+e.g || 0), Math.round(v.k), r1(v.p), r1(v.c), r1(v.s), r1(v.fi), r1(v.f), Math.round(v.sa * 100) / 100]); }
    if (hay || x.wa || x.cr || x.st) { const t = dayTot(x); T.push([{d}, hay ? Math.round(t.k) : null, hay ? r1(t.p) : null, hay ? r1(t.c) : null, hay ? r1(t.f) : null, x.wa || null, x.cr ? 'Sí' : 'No', x.st || null]); } }
  if (C.length > 1) H.push({n: 'Comidas', w: [11, 12, 38, 12, 8, 13, 12, 12, 10, 11, 8], r: C}); if (T.length > 1) H.push({n: 'Totales por día', w: [11, 8, 13, 12, 11, 10, 9, 9], r: T});
  const M = {}, ks = typeof MEDS === 'object' ? MEDS.filter(([k]) => S.med.some(x => x[k] > 0)) : []; for (const b of S.bw) M[b.d] = {...M[b.d], kg: b.kg}; for (const m of S.med || []) M[m.d] = {...M[m.d], ...m};
  if (Object.keys(M).length) H.push({n: 'Peso y medidas', w: [11, 10, ...ks.map(() => 13)], r: [['Fecha', 'Peso (kg)', ...ks.map(([, l]) => l + ' (cm)')], ...Object.keys(M).sort().map(d => [{d}, M[d].kg || null, ...ks.map(([k]) => M[d][k] || null)])]});
  return H;
}
function baja(blob, name){ const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 8000); }
A.excel = async () => { const H = excelHojas(); if (!H.length) { toast('Aún no hay nada que descargar'); return; } try { baja(await xlsxHaz(H), `Novalift ${ds()}.xlsx`); toast('Excel descargado'); } catch (e) { toast('No se ha podido crear el Excel'); } };
SECTIONS.push({t: 'Descargar mis datos en Excel', k: 'excel hoja calculo xlsx exportar descargar datos entrenos comidas', ic: 'tabla', fn: () => A.excel()}, {t: 'Importar entrenos de Hevy o Strong', k: 'importar hevy strong csv otra app pasar entrenos', ic: 'copy', fn: () => { go('ajustes'); jumpTo('datos'); }});

/* ----- importar el CSV de Hevy, Strong y parecidos ----- */
function csvLee(tx){
  tx = tx.replace(/^\ufeff/, ''); const l0 = tx.slice(0, tx.search(/\r?\n|$/)), n = c => l0.split(c).length, sep = n(';') > n(',') ? ';' : n('\t') > n(',') ? '\t' : ',', R = []; let f = [], v = '', q = false;
  for (let i = 0; i < tx.length; i++) { const c = tx[i]; if (q) { if (c === '"') { if (tx[i + 1] === '"') { v += '"'; i++; } else q = false; } else v += c; } else if (c === '"') q = true; else if (c === sep) { f.push(v); v = ''; } else if (c === '\n') { f.push(v); R.push(f); f = []; v = ''; } else if (c !== '\r') v += c; }
  if (v || f.length) { f.push(v); R.push(f); } return R.filter(r => r.some(x => x.trim()));
}
const IM_MES = {ene: 0, jan: 0, feb: 1, mar: 2, abr: 3, apr: 3, may: 4, jun: 5, jul: 6, ago: 7, aug: 7, sep: 8, oct: 9, nov: 10, dic: 11, dec: 11};
function fechaLee(s){
  s = String(s || '').trim(); let m = /^(\d{4})-(\d\d)-(\d\d)(?:[T ](\d\d?):(\d\d)(?::(\d\d))?)?/.exec(s); if (m) return new Date(+m[1], m[2] - 1, +m[3], +(m[4] || 12), +(m[5] || 0), +(m[6] || 0)).getTime();
  m = /^(\d\d?)\.? (?:de )?([a-záéí]{3})[a-z.]* (?:de )?(\d{4}),? *(?:(\d\d?):(\d\d))?/i.exec(s); if (m && norm(m[2]).slice(0, 3) in IM_MES) return new Date(+m[3], IM_MES[norm(m[2]).slice(0, 3)], +m[1], +(m[4] || 12), +(m[5] || 0)).getTime();
  m = /^(\d\d?)\/(\d\d?)\/(\d{4})(?:,? (\d\d?):(\d\d))?/.exec(s); if (m) return new Date(+m[3], m[2] - 1, +m[1], +(m[4] || 12), +(m[5] || 0)).getTime(); return NaN;
}
/* palabras de otras apps (en inglés o en español) → las nuestras */
const IMS = {}; for (const [k, v] of Object.entries({bench: 'banca banco', press: 'prensa', barbell: 'barra', dumbbell: 'mancuerna mancuernas db', machine: 'maquina', cable: 'polea cables', smith: 'multipower', incline: 'inclinado inclinada', decline: 'declinado declinada', squat: 'sentadilla sentadillas squats', deadlift: 'muerto', romanian: 'rumano rdl', row: 'remo rowing', pulldown: 'jalon', pullup: 'dominada dominadas pullups', chinup: 'chinups', dip: 'fondo fondos dips', pushup: 'flexion flexiones lagartijas pushups', raise: 'elevacion elevaciones raises', lateral: 'laterales side', front: 'frontal frontales', leg: 'pierna piernas legs', calf: 'gemelo gemelos pantorrilla pantorrillas calves', shoulder: 'hombro hombros militar', overhead: 'cabeza ohp', triceps: 'tricep', biceps: 'bicep', hammer: 'martillo', preacher: 'predicador scott', curl: 'curls', fly: 'apertura aperturas flys flyes butterfly crossover crossovers cruce', lunge: 'zancada zancadas lunges', bulgarian: 'bulgara', hip: 'cadera', thrust: 'thrusts', glute: 'gluteo gluteos', bridge: 'puente', abduction: 'abduccion abductores abductora', adduction: 'aduccion aductores aductora', plank: 'plancha', crunch: 'crunches abdominales situp', shrug: 'encogimiento encogimientos shrugs', kickback: 'patada kickbacks', assisted: 'asistido asistida asistidas asistidos', seated: 'sentado sentada', standing: 'pie', lying: 'tumbado tumbada', reverse: 'inverso inversa inverted', single: 'unilateral one una', close: 'cerrado estrecho', wide: 'ancho', bodyweight: 'corporal peso', extension: 'extensiones extensions', kettlebell: 'rusa kb', chest: 'pecho pec', back: 'espalda lumbar lumbares', rope: 'cuerda', treadmill: 'cinta', running: 'correr run carrera', cycling: 'bicicleta bike ciclismo spinning', elliptical: 'eliptica', skullcrusher: 'frances skullcrushers', hanging: 'colgado', knee: 'rodilla rodillas'})) { IMS[k] = k; for (const x of v.split(' ')) IMS[x] = k; }
const IMR = `pb bench press barbell|pb bench press|pbm bench press dumbbell|pbi incline bench press barbell|pim incline bench press dumbbell|pim incline press dumbbell|pdb decline bench press barbell|pdb decline bench press|pmp bench press smith|pip incline bench press smith|ppm chest press machine|pic incline chest press machine|pdm decline chest press machine|pec chest fly machine|pec pec deck|pec fly deck|pec fly machine|cpo cable fly|cpo cable chest fly|cpj low cable fly|apm chest fly dumbbell|apm fly dumbbell|aim incline chest fly dumbbell|aim incline fly dumbbell|fon dip|fon chest dip|fon triceps dip|fas dip assisted|fas chest dip assisted|kfe bench dip|kfl pushup|kfi incline pushup|kfp decline pushup|kfr knee pushup|kft diamond pushup|pov pullover dumbbell|jap lat pulldown|jap pulldown cable|jap lat pulldown cable|jap chest pulldown|jae close lat pulldown|jae close pulldown|jal wide neutral pulldown|jas reverse lat pulldown|jas reverse pulldown|jmu single lat pulldown|jmu single pulldown|jap lat pulldown machine|pul straight arm pulldown|pul straight arm lat pulldown cable|dom pullup|kds chinup|doa pullup assisted|doa assisted pullup machine|doa chinup assisted|rsp seated cable row|rsp seated row cable|rsp cable row|rma seated row machine|rma row machine|rma iso lateral row machine|ral high row machine|rba row barbell|rba bent over row barbell|rmu row dumbbell|rmu bent over row dumbbell|rmu single row dumbbell|rtb t bar row|rsb chest supported row dumbbell|rsb chest supported incline row dumbbell|rpu single cable row|pmu deadlift barbell|pmu deadlift|hip back extension|hip hyperextension|hip hiperextensiones|kap reverse row|kap australian pullup|kmu muscle up|sup superman|fwk farmers walk|kbh dead hang|klf front lever|pmi overhead press barbell|pmi overhead press|pmi shoulder press barbell|phm shoulder press dumbbell|phm overhead press dumbbell|phm seated shoulder press dumbbell|phq shoulder press machine|phq seated shoulder press machine|pmm overhead press smith|pmm shoulder press smith|arn arnold press|arn arnold press dumbbell|elm lateral raise dumbbell|elm lateral raise|elq lateral raise machine|elp lateral raise cable|elp single lateral raise cable|dpo rear delt reverse fly machine|dpo reverse fly machine|dpo rear delt fly machine|paj rear delt reverse fly dumbbell|paj reverse fly dumbbell|pjp rear delt reverse fly cable|pjp reverse fly cable|fpu face pull|fpu face pull cable|elf front raise dumbbell|elf front raise|rme upright row barbell|rme upright row|enc shrug dumbbell|enc shrug|enb shrug barbell|lmp landmine press|roe external rotation cable|khp handstand pushup|kfk pike pushup|kpl handstand|cba biceps curl barbell|cba curl barbell|cbz ez bar curl|cbz ez bar biceps curl|cbz curl z|cma biceps curl dumbbell|cma curl dumbbell|cmt hammer curl dumbbell|cmt hammer curl|ccu hammer curl cable|ccu rope curl cable|cpr preacher curl machine|cms biceps curl machine|cms arm curl machine|cms seated biceps curl machine|jad iso lateral pulldown|jad pulldown iso lateral machine|trv vertical traction|rbd low row machine|rbd iso lateral low row|pum pullover machine|rmp bent over row smith|rmp row smith|elu back extension machine|elu lower back machine|phd iso lateral shoulder press|phd shoulder press plate loaded machine|pan wide chest press machine|pan iso lateral chest press machine|ppo standing cable chest press|ppo chest press cable|cpa overhead curl cable|bel belt squat|bel belt squat machine|zmp split squat smith|zmp lunge smith|cfp standing leg curl|cfp standing leg curl machine|htp hip thrust smith|mha standing hip abduction machine|mhe hip extension machine|pdt deadlift machine|rmd romanian deadlift smith|gmp standing calf raise smith|gmp calf raise smith|grt calf extension machine seated|rtz torso rotation|rtz torso rotation machine|tab total abdominal machine|ptm lying chest press machine|rtp chest supported t bar row|rtp t bar row chest supported machine|rud single row machine|rud iso lateral single row|jup single lat pulldown cable|jup single pulldown cable|hre reverse hyperextension|hre reverse hyper|emq shrug machine|vik viking press|elk standing lateral raise machine|rpm upright row cable|efp front raise cable|tmc overhead triceps extension machine|vsq v squat|vsq v squat machine|prv vertical leg press|prv leg press vertical machine|sis sissy squat|cfr kneeling leg curl|cfr kneeling leg curl machine|ghd glute ham raise|ghd ghd|hpi standing hip thrust machine|bmp bulgarian split squat smith|bmp bulgarian squat smith|gbu donkey calf raise|tib tibialis raise|tib tibialis raise machine|fla side bend back extension|cde decline crunch|cde decline situp|stp stepper|stp step machine|ccl spinning|ccl indoor cycling|bre recumbent bike|ccv curved treadmill|cpz preacher curl barbell|cpz preacher curl|cpl biceps curl cable|cpl curl cable|cby bayesian curl|cby behind back curl cable|cmi seated incline curl dumbbell|cmi incline curl dumbbell|cco concentration curl|csp spider curl|cin reverse curl barbell|cin reverse curl|cmu wrist curl|tcu triceps rope pushdown|tcu triceps pushdown rope cable|tcu triceps extension rope|tba triceps pushdown|tba triceps pushdown cable|tba triceps extension cable|tov overhead triceps extension cable|tov overhead triceps extension|pfr skullcrusher barbell|pfr skullcrusher|pfm skullcrusher dumbbell|pnm triceps extension dumbbell|pnm overhead triceps extension dumbbell|tun single triceps pushdown cable|ptr triceps kickback dumbbell|pce close bench press barbell|tfm seated dip machine|tfm dip machine|tex triceps extension machine|sen squat barbell|sen squat|sen back squat barbell|sfr front squat|sfr front squat barbell|smp squat smith|hac hack squat|hac hack squat machine|pen pendulum squat|pre leg press|pre leg press machine|prh leg press horizontal machine|prh seated leg press|pr1 single leg press machine|ext leg extension|ext leg extension machine|zan lunge dumbbell|zan walking lunge dumbbell|zan lunge|zin reverse lunge dumbbell|zin reverse lunge|bul bulgarian split squat|bul bulgarian squat|bul bulgarian split squat dumbbell|gob goblet squat|ksq squat bodyweight|ksj jump squat|kzb lunge bodyweight|kps pistol squat|sub step up|sub step up dumbbell|isw wall sit|ssu sumo squat|ssu sumo squat kettlebell|thr thruster dumbbell|thr thruster|cft lying leg curl|cft lying leg curl machine|cft leg curl|cft femoral lying|cfs seated leg curl|cfs seated leg curl machine|cfs femoral seated|cfs curl femoral seated machine|cft curl femoral lying machine|pmr romanian deadlift barbell|pmr romanian deadlift|pmr stiff leg deadlift|pmd romanian deadlift dumbbell|pms sumo deadlift|pms sumo deadlift barbell|pm1 single leg romanian deadlift|htb hip thrust barbell|htb hip thrust|htm hip thrust machine|abd hip abduction machine|abd hip abduction|abd abduction|adu hip adduction machine|adu hip adduction|adu adduction|gmq glute kickback machine|pgl glute kickback cable|pgl standing cable glute kickback|abp hip abduction cable|kpg glute bridge|pgu single leg glute bridge|gmb good morning|gmb good morning barbell|kbs kettlebell swing|ptp cable pull through|kns nordic hamstrings curl|kns nordic curl|gpi standing calf raise|gpi standing calf raise machine|gpi calf raise|gse seated calf raise|gse seated calf raise machine|gpr calf press machine|gpr leg press calf|gpr calf extension machine|gma standing calf raise dumbbell|kgp single leg standing calf raise|crm crunch machine|crp cable crunch|elc hanging leg raise|krt hanging knee raise|rab ab wheel|rab abdominal wheel|pla plank|kpc side plank|kpc lateral plank|rpo cable woodchop|rpo cable twist|kcr crunch|cbi bicycle crunch|cri reverse crunch|gir russian twist|pal pallof press|erp knee raise parallel bars|erp leg raise parallel bars|elt lying leg raise|elt leg raise|bdg dead bug|kmt mountain climber|kls l sit|khh hollow hold|kdf dragon flag|cci treadmill|kco running|cam walking|cam incline walking treadmill|eli elliptical|eli elliptical trainer|bic cycling|bic stationary cycling|rem row machine|rem ergometro|esc stair machine|esc stair climber|esc stairmaster|abk air cycling|abk assault cycling|ski ski erg|ski skierg|kbp burpee|kcz jump rope|kcz comba|jjk jumping jack`.split('|').map(l => { const [id, ...t] = l.split(' '); return [id, t]; });
const IMC = new Set('smith machine cable dumbbell barbell incline decline single reverse assisted front close sumo bodyweight kettlebell seated lying hanging knee side rope preacher hammer band weighted'.split(' '));
const imTok = s => { let x = norm(s).replace(/pull[- ]?ups?/g, 'pullup').replace(/chin[- ]?ups?/g, 'chinup').replace(/push[- ]?ups?/g, 'pushup').replace(/sit[- ]?ups?/g, 'situp').replace(/skull ?crushers?/g, 'skullcrusher').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').map(w => IMS[w] || (w.length > 3 && w.endsWith('s') ? IMS[w.slice(0, -1)] || w : w)); return [...new Set(x.filter(w => !['de', 'del', 'con', 'en', 'el', 'la', 'al', 'a', 'the', 'with', 'y', 'and', 'grip', 'agarre'].includes(w)))]; };
function imBusca(n){
  const nn = norm(n), ya = [...LIB, ...S.cex.filter(e => !e.gone)].find(e => norm(e.n) === nn || norm(exName(e.id)) === nn); if (ya) return ya.id;
  const t = imTok(n), T = new Set(t); let best = null, bs = 0;
  for (const [id, r] of IMR) { if (!r.every(w => T.has(w))) continue; let s = r.length * 2; for (const w of t) if (!r.includes(w)) s -= IMC.has(w) ? 2.2 : .25; if (s > bs) { bs = s; best = id; } }
  return bs >= 1.6 ? best : null;
}
const imGrupo = n => { const t = new Set(imTok(n)), h = (...a) => a.some(x => t.has(x)); return h('chest', 'bench', 'pushup', 'fly', 'dip') ? 'pecho' : h('triceps', 'skullcrusher', 'pushdown') ? 'triceps' : h('biceps', 'curl') && !h('leg', 'femoral') ? 'biceps' : h('calf') ? 'gemelo' : h('glute', 'hip', 'femoral', 'hamstring', 'hamstrings', 'romanian', 'abduction', 'adduction') || (h('leg') && h('curl')) ? 'isq' : h('squat', 'leg', 'lunge', 'quad') ? 'cuad' : h('shoulder', 'overhead', 'lateral', 'delt', 'shrug', 'raise') ? 'hombro' : h('row', 'pulldown', 'pullup', 'chinup', 'back', 'lat', 'deadlift') ? 'espalda' : h('crunch', 'plank', 'ab', 'abs', 'core', 'twist') ? 'core' : h('running', 'treadmill', 'cycling', 'walking', 'cardio', 'elliptical') ? 'cardio' : 'pecho'; };
function imLee(tx){
  const R = csvLee(tx); if (R.length < 2) return null; const H = R[0].map(x => norm(x).replace(/[^a-z0-9]+/g, ' ').trim()), ix = (...n) => { for (const k of n) { const i = H.indexOf(k); if (i >= 0) return i; } return -1; };
  const c = {ex: ix('exercise title', 'exercise name', 'exercise', 'ejercicio', 'nombre del ejercicio'), st: ix('start time', 'date', 'fecha', 'workout date'), en: ix('end time'), du: ix('duration', 'workout duration', 'duracion'), n: ix('title', 'workout name', 'nombre del entreno', 'workout'), t: ix('set type', 'set order', 'orden de la serie'), kg: ix('weight kg', 'weight', 'weight kgs', 'peso', 'peso kg'), lb: ix('weight lbs', 'weight lb'), u: ix('weight unit'), r: ix('reps', 'repeticiones', 'repetitions'), km: ix('distance km', 'distance'), s: ix('duration seconds', 'seconds', 'segundos', 'time'), no: ix('exercise notes', 'notes', 'notas')};
  if (c.ex < 0 || c.st < 0 || (c.r < 0 && c.s < 0)) return null;
  const N = v => { v = String(v == null ? '' : v).trim().replace(',', '.'); const x = parseFloat(v); return Number.isFinite(x) ? x : 0; }, G = new Map(), nom = new Map();
  for (const f of R.slice(1)) {
    const st = fechaLee(f[c.st]), ex = (f[c.ex] || '').trim(); if (!Number.isFinite(st) || !ex) continue; const tp = norm(f[c.t] || ''); if (/rest|timer|note/.test(tp)) continue;
    let w = G.get(st); if (!w) { let en = c.en >= 0 ? fechaLee(f[c.en]) : NaN; if (!Number.isFinite(en) && c.du >= 0) { const d = String(f[c.du] || ''), h = /(\d+) ?h/.exec(d), m = /(\d+) ?m/.exec(d); if (h || m) en = st + ((h ? +h[1] * 60 : 0) + (m ? +m[1] : 0)) * 6e4; else if (/^\d+$/.test(d)) en = st + +d * 1000; } G.set(st, w = {st, en: Number.isFinite(en) && en > st && en - st < 864e5 ? en : st + 36e5, n: (c.n >= 0 && f[c.n] || 'Entreno').trim().slice(0, 50), ex: []}); }
    if (!nom.has(ex)) nom.set(ex, 0); nom.set(ex, nom.get(ex) + 1); let e = w.ex.find(x => x.n === ex); if (!e) w.ex.push(e = {n: ex, sets: [], no: c.no >= 0 ? (f[c.no] || '').trim().slice(0, 200) : ''});
    let kg = c.kg >= 0 ? N(f[c.kg]) : 0; if (c.lb >= 0 && !kg) kg = N(f[c.lb]) * .45359; else if (c.u >= 0 && /lb/.test(norm(f[c.u] || ''))) kg *= .45359;
    e.sets.push({t: /^w/.test(tp) ? 'w' : /^d/.test(tp) ? 'd' : /^f/.test(tp) ? 'f' : 'n', kg: Math.round(kg * 100) / 100, r: Math.round(N(f[c.r])), s: Math.round(N(f[c.s])), km: Math.round(N(f[c.km]) * 100) / 100});
  }
  const W2 = [...G.values()].sort((a, b) => a.st - b.st); if (!W2.length) return null; const map = {}; for (const n of nom.keys()) map[n] = imBusca(n); return {ws: W2, nom: [...nom.entries()].sort((a, b) => b[1] - a[1]), map};
}
const imYa = st => Object.values(W).some(w => w && Math.abs(w.start - st) < 12e4);
function imSheet(J){
  openSheet({kind: 'imcsv', cls: 'tall', st: J, render: o => {
    const J = o.st, nv = J.ws.filter(w => !imYa(w.st)).length, sin = J.nom.filter(([n]) => !J.map[n]), con = J.nom.filter(([n]) => J.map[n]), fila = ([n, k]) => `<div class="hrow imr"><span>${esc(n)}<small>${J.map[n] ? '→ ' + esc(exName(J.map[n])) : 'se creará como ejercicio nuevo'}</small></span><button class="link" data-a="imCam" data-n="${esc(n)}">${J.map[n] ? 'Cambiar' : 'Elegir'}</button></div>`;
    return {h: `<div class="shtt"><h2>Importar entrenos</h2><p class="muted small">${plural(J.ws.length, 'entreno', 'entrenos')} · del ${esc(fdayTs(J.ws[0].st).toLowerCase())} al ${esc(fdayTs(J.ws[J.ws.length - 1].st).toLowerCase())}</p></div>${xBtn}`,
      b: `${nv < J.ws.length ? `<p class="note">${plural(J.ws.length - nv, 'entreno ya está', 'entrenos ya están')} en la app y no se repetirá${J.ws.length - nv === 1 ? '' : 'n'}.</p>` : ''}${sin.length ? `<section><h3>No los reconozco (${sin.length})</h3><p class="muted small">Elige a cuál se parece o déjalos: se crearán con ese nombre.</p><div class="hist">${sin.map(fila).join('')}</div></section>` : ''}<section><h3>Reconocidos (${con.length})</h3><div class="hist">${con.map(fila).join('')}</div></section>`,
      f: `<button class="btn ghost" data-a="shClose">Cancelar</button><button class="btn pri" data-a="imGo"${nv ? '' : ' disabled'}>${nv ? 'Importar ' + plural(nv, 'entreno', 'entrenos') : 'Ya están todos'}</button>`};
  }});
}
A.imCam = (t, ev, o) => pickSheet({multi: false, title: t.dataset.n, onPick: ids => { o.st.map[t.dataset.n] = ids[0]; renderSheet(o); }});
A.imGo = (t, ev, o) => {
  const J = o.st, ids = {}; let n = 0;
  for (const w of J.ws) { if (imYa(w.st)) continue; const ex = [];
    for (const e of w.ex) { let id = J.map[e.n] || ids[e.n]; if (!id) { id = ids[e.n] = 'x' + uid(); const q = w.ex.concat(...J.ws.map(x => x.ex)).filter(x => x.n === e.n).flatMap(x => x.sets), kg = q.some(s => s.kg > 0), r = q.some(s => s.r > 0), km = q.some(s => s.km > 0), g = imGrupo(e.n); S.cex.push({id, n: e.n.slice(0, 60), g: km && !kg ? 'cardio' : g, eq: kg ? 'maq' : 'pc', t: km && !r ? 'c' : kg ? 'w' : r ? 'bw' : 't', inc: 2.5, m: modeOf()}); }
      const ty = exType(id), sets = e.sets.map(s => { const x = {t: s.t}; if (ty === 't') x.s = s.s || s.r; else if (ty === 'c') { x.min = Math.round(s.s / 6) / 10; if (s.km) x.km = s.km; } else { if (s.kg || ty === 'w') x.kg = s.kg; x.r = s.r; } return x; }); const y = ex.find(q => q.id === id); if (y) y.sets.push(...sets); else ex.push({id, reps: '', rest: exRest(id), sets, ...(e.no ? {no: e.no} : {})}); }
    const id = 'im' + w.st.toString(36); W[id] = {id, n: w.n, start: w.st, end: w.en, rid: null, u: Date.now(), ex}; untomb('w', id); queue('w/' + id, 1500); n++; }
  touchS(); closeSheet(o); render(); toast(`${plural(n, 'entreno importado', 'entrenos importados')}`);
};
/* el mismo botón de siempre: si es un CSV, son entrenos de otra app */
const impJ = FC.imp;
FC.imp = async t => { const f = t.files && t.files[0]; if (f && (/\.(csv|tsv|txt)$/i.test(f.name || '') || /csv/.test(f.type || ''))) { const tx = await f.text(); t.value = ''; const J = imLee(tx); if (!J) { toast('No reconozco ese archivo. Tiene que ser el CSV de Hevy o de Strong.'); return; } imSheet(J); return; } return impJ(t); };

/* ===== despensa: lo que tienes en casa =====
   Se llena con el ticket, con lo que tachas en la compra o a mano, y baja sola con lo que apuntas en el diario. */
IC.desp = '<path d="M5 8.5h14V19a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19zM4 4h16v4.5H4zM9.5 12.5h5"/>';
IC.tick = '<path d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4zM9 8h6M9 11.5h6M9 15h3.5"/>';
IC.cena = '<path d="M7 3.5v6.2a2 2 0 0 0 4 0V3.5M9 11.7v8.8M16.5 3.5c-1.7 1-2.5 3-2.5 5.2 0 2 .9 3.3 2.5 3.3zM16.5 3.5v17"/>';
/* cada cosa de la despensa vale por varios alimentos parecidos; la primera clave no se cambia nunca */
const DSP = [
  ['Básicos', 'Huevos:h01 h02|Leche:l01 l02 l03|Yogur natural:l06 l07 l08 l09 l10|Avena:g08 g29|Arroz:g01 g02 g03 g04|Pasta:g05 g06 g07|Pan:g09 g10 g11 g12 g26 g33 g35 g46 g49|Patata:t01 t02 t04|Cebolla:v08|Tomate:v04|Tomate triturado o frito:v17 o05 o09|Atún en lata:p06 p07'],
  ['Carne y pescado', 'Pollo:c01 c02 c03 c23 c37|Pavo:c05 c22|Fiambre de pavo o york:c06 c07|Jamón serrano:c08 c09|Carne picada:c15 c24 c16 c30|Ternera:c14 c27|Cerdo:c17 c18 c34|Lomo adobado:c33|Hamburguesas:c35 c25|Longaniza:c32|Salchichas:c12|Bacon:c13 c29|Chorizo o embutido:c10 c11 x46 x47 c39|Salmón:p01|Merluza o bacalao:p02 p03|Gambas:p10 p23|Atún fresco:p05|Lubina o dorada:p04|Caballa:p09 p16|Sardinas en lata:p08|Calamar o sepia:p13 p17|Varitas de merluza:p25|Surimi:p15|Tofu o tempeh:e09 e13|Soja texturizada:e08'],
  ['Verdura', 'Zanahoria:v09|Pimiento:v06 v07|Lechuga o rúcula:v03 v25 v32|Espinacas:v02 v35|Pepino:v05|Calabacín:v10|Champiñones o setas:v11 v31|Brócoli:v01|Coliflor:v14|Puerro:v23|Calabaza:v24|Maíz:v16|Judías verdes:v12|Espárragos:v15|Berenjena:v13|Guisantes:e07|Repollo o col china:v26 v36|Apio:v28|Verduras congeladas:v37|Aceitunas:v19|Piquillos:v34|Boniato:t03|Patatas congeladas:t09 t10'],
  ['Legumbres', 'Lentejas:e01 e02 e14|Garbanzos:e03 e04|Alubias:e05 e06|Edamame:e11|Hummus:e10'],
  ['Fruta', 'Plátano:f01|Fresas:f05|Frutos rojos:f06 f21 f24|Aguacate:f16|Manzana o pera:f02 f12|Naranja o mandarina:f03 f04|Uvas:f07|Mango:f14|Kiwi:f08|Pasas o dátiles:f17 f18'],
  ['Lácteos', 'Queso rallado o parmesano:l20 l25 l38|Queso fresco:l13 l14|Queso batido:l12|Queso en lonchas o cuña:l19 l17 l43 l40|Queso cottage:l30|Mozzarella:l18|Queso crema:l27 l28|Requesón:l15|Feta:l24|Bebida de soja:l04 l05 b13|Yogures de sabores:l41 l11 l32 l42|Nata:l22 l34'],
  ['Otros', 'Miel:d02|Cacao puro:d10|Chocolate negro:d04 d11|Frutos secos:n01 n02 n14 n05 n06|Semillas:n07 n10 n11 n12|Crema de cacahuete:n04 n15 n13|Salsa de soja:o06|Mostaza:o08|Leche de coco:o12|Caldo:o13|Pesto:o10|Tortillas para wraps:g24 g25|Cuscús o quinoa:g17 g18 g27|Fideos de arroz:g28|Ñoquis:g34|Fideos instantáneos:g51|Masa de pizza:g40|Picos o crackers:g36 g52 g53 g54 g56|Tortitas de arroz o maíz:g13 g14|Proteína en polvo:s01 s04']
].map(([t, l]) => [t, l.split('|').map(x => { const [n, i] = x.split(':'); return {n, k: i.split(' ')[0], ids: i.split(' ')}; })]);
const DSPM = {}, DSPK = {}; for (const [, L] of DSP) for (const x of L) { DSPK[x.k] = x; for (const i of x.ids) DSPM[i] = x; }
/* esto se da por hecho: aceite, vinagre, azúcar, ajo, pan rallado, maicena y limón */
const DSPB = new Set(['o01', 'o02', 'o07', 'o11', 'd01', 'v22', 'g30', 'g31', 'f20']);
/* lo que suele traer un envase (g): sirve para calcular cuándo queda poco */
const DSPP = {h01: 720, l01: 1000, l06: 500, g08: 500, g01: 1000, g05: 500, g09: 400, t01: 1500, v08: 1000, v04: 800, v17: 400, p06: 160, c01: 600, c05: 450, c06: 150, c08: 100, c15: 500, c14: 400, c17: 500, c33: 400, c35: 400, c32: 400, c12: 200, c13: 150, c10: 150, p01: 250, p02: 400, p10: 250, p05: 200, p04: 400, p09: 120, p08: 90, p13: 400, p25: 300, p15: 250, e09: 250, e08: 200, v09: 800, v06: 450, v03: 200, v02: 250, v05: 400, v10: 500, v11: 250, v01: 500, v14: 700, v23: 400, v24: 600, v16: 420, v12: 400, v15: 250, v13: 350, e07: 400, v26: 800, v28: 400, v37: 400, v19: 150, v34: 200, t03: 800, t09: 750, e01: 500, e03: 400, e05: 400, e11: 300, e10: 200, f01: 1000, f05: 500, f06: 250, f16: 350, f02: 1000, f03: 1000, f07: 500, f14: 400, f08: 600, f17: 250, l20: 200, l13: 250, l12: 500, l19: 180, l30: 200, l18: 125, l27: 200, l15: 250, l24: 200, l04: 1000, l41: 500, l22: 200, d02: 500, d10: 250, d04: 100, n01: 200, n07: 250, n04: 400, o06: 150, o08: 250, o12: 400, o13: 1000, o10: 190, g24: 320, g17: 500, g28: 250, g34: 500, g51: 85, g40: 260, g36: 250, g13: 120, s01: 1000, x09: 400, d07: 480, v18: 1000, x31: 1000, x32: 1000, v30: 200, x75: 500, b01: 250, b03: 40, f29: 600, o21: 260, o03: 400, o04: 500, d03: 300, l21: 250, g15: 400};
const DSPPC = {carne: 400, pescado: 300, huevo: 720, lacteo: 400, cereal: 400, tuberculo: 1000, legumbre: 400, fruta: 700, verdura: 400, fseco: 200, aceite: 500, dulce: 200, snack: 150, salsa: 300, plato: 400, bebida: 1000, suplemento: 1000};
/* cocido en el diario → crudo en la despensa */
const DSPC = {g02: .36, g04: .38, g06: .42, c02: 1.33, t04: 1.4};
const dsp = () => S.desp || (S.desp = []), dspI = () => S.dsi && typeof S.dsi === 'object' ? S.dsi : (S.dsi = {});
const dspK = id => (DSPM[id] || {}).k || id;
const sinPar = n => String(n || '').replace(/ \([^)]*\)/g, '').trim();
const dspN = k => DSPK[k] ? DSPK[k].n : sinPar((foodById(k) || {}).n);
const dspCat = k => (foodById(k) || {}).cat || 'plato';
const dspEnv = k => DSPP[k] || DSPPC[dspCat(k)] || 400;
/* gramos gastados cada día según el diario: {día: {clave: g}} */
function dspGasto(desde){
  const R = {}, hoy = ds(), rec = new Map(); for (let d = desde, n = 0; d <= hoy && n < 70; d = addD(d, 1), n++) { const x = D[d]; if (!x || !x.m) continue; const o = R[d] = {}, pon = (id, g) => { const k = dspK(id); o[k] = (o[k] || 0) + g * (DSPC[id] || 1); };
    for (const mk in x.m) for (const e of x.m[mk] || []) { if (!e || !e.fid) continue; if (FOODM[e.fid]) { pon(e.fid, +e.g || 0); continue; } let r = rec.get(e.fid); if (r === undefined) { r = recById(e.fid); rec.set(e.fid, r); } if (r && r.tot.g) { const cx = new Map((e.cx || []).map(c => [c[0], c])), tg = (e.cx || []).reduce((a, c) => a + c[2] - c[3], r.tot.g); for (const i of r.ing) { const c = cx.get(i.f), f = c ? c[1] : i.f; if (f && !DSPB.has(f)) pon(f, (c ? c[2] : i.g) * (+e.g || 0) / tg); } } } }
  return R;
}
/* cómo está cada cosa: e 1 bastante, 2 queda poco; q quizá se haya acabado; r gramos que deben de quedar */
function dspEst(){
  const I = dspI(), hoy = ds(), min = Object.values(I).reduce((a, x) => x && x.t && x.t < a ? x.t : a, hoy), G = dspGasto(min < addD(hoy, -69) ? addD(hoy, -69) : min), O = {};
  for (const k of dsp()) { const x = I[k]; if (!x || !x.t) { O[k] = {k, e: 1, q: 0, r: dspEnv(k), p: dspEnv(k), t: '', o: []}; continue; } let g = -(+x.c || 0); for (const d in G) if (d >= x.t) g += G[d][k] || 0; const p = +x.p || dspEnv(k), r = Math.max(0, (+x.g || 0) - Math.max(0, g)), z = r / p; O[k] = {k, e: z > .35 ? 1 : 2, q: g > 0 && z < .08 ? 1 : 0, r, p, t: x.t, o: x.o || []}; }
  return O;
}
const dspHoyC = k => { const h = ds(), G = dspGasto(h); return Math.round((G[h] || {})[k] || 0); };
/* entra algo en casa: lo que quedaba más lo nuevo */
function dspPon(id, g, o){
  const k = dspK(id); if (DSPB.has(k) || !foodById(k)) return ''; const I = dspI(), a = dsp(), ya = a.includes(k) ? dspEst()[k] : null, n = Math.round((g || dspEnv(k)) + (ya && ya.t ? ya.r : 0)); if (!ya) a.push(k);
  I[k] = {t: ds(), c: dspHoyC(k), g: n, p: n, o: [...new Set([...(o ? [String(o).slice(0, 40)] : []), ...(ya ? ya.o : [])])].slice(0, 3)}; if (S.dso) S.dso = S.dso.filter(x => x !== k); return k;
}
function dspFija(k, e){ /* lo dice la persona: 1 bastante, 2 poco, 0 se acabó */
  const I = dspI(), a = dsp(), x = I[k] || {}, p = Math.max(+x.p || 0, dspEnv(k)); if (e) { if (!a.includes(k)) a.push(k); I[k] = {t: ds(), c: dspHoyC(k), g: Math.round(e === 1 ? p : p * .3), p, o: x.o || [], ...(x.d0 || x.t ? {d0: x.d0 || x.t} : {}), ...(x.fz ? {fz: x.fz} : {})}; if (S.dso) S.dso = S.dso.filter(q => q !== k); }
  else { S.desp = a.filter(q => q !== k); delete I[k]; S.dso = [k, ...(S.dso || []).filter(q => q !== k)].slice(0, 30); }
}
/* lo que falta para una receta; las pizcas (menos de 8 g por ración) no cuentan */
function dspFaltaK(r, T = new Set(dsp())){ const F = new Map(); for (const i of r.ing) { if (!i.f || DSPB.has(i.f) || i.g / r.rac < 8) continue; const k = dspK(i.f); if (!T.has(k)) F.set(k, DSPK[k] ? DSPK[k].n : sinPar(i.x ? i.x.n : i.n)); } return F; }
const dspFalta = r => [...dspFaltaK(r).values()];
/* de una lista de ingredientes, quita lo que ya hay en casa (o deja solo lo que falta) */
function dspResta(L){
  if (!dsp().length) return {L, hay: 0}; const E = dspEst(), R = {}; let hay = 0; for (const k in E) R[k] = E[k].e === 1 ? Math.max(E[k].r, 1) : E[k].r; const O = [];
  for (const i of L) { if (!i.f) { O.push(i); continue; } if (DSPB.has(i.f)) { hay++; continue; } const k = dspK(i.f), f = DSPC[i.f] || 1; if (!E[k]) { O.push(i); continue; } const pide = (i.g || 0) * f; if (R[k] >= pide * .7) { R[k] -= pide; hay++; } else { const q = pide - R[k]; R[k] = 0; O.push({...i, g: q / f}); } }
  return {L: O, hay};
}
const ingL = (r, k) => r.ing.map(i => ({f: i.f, n: i.x ? i.x.n.replace(/ \((?:crud[oa]s?|secas|secos)\)/, '') : i.n, g: i.g * k, c: i.x ? i.x.cat : ''}));
/* ----- recetas con lo que hay ----- */
function dspHTML(o){
  const T = dsp(), n = T.length; return n ? `<div class="cardh"><h3>En casa tengo ${plural(n, 'cosa', 'cosas')}</h3><button class="link" data-a="recTab" data-k="d">Ver despensa</button></div><p class="muted small dsr">${esc(T.map(dspN).filter(Boolean).join(', '))}</p>` : `<h3>¿Qué tienes en casa?</h3><p class="muted small">Llena tu despensa y te digo qué puedes cocinar.</p><div class="more menb"><button class="btn acc" data-a="tkNew">${ic('tick')} Pasar un ticket</button><button class="btn sec" data-a="dspMas">Marcar a mano</button></div>`;
}
const dspTag = L => L.length ? `<small class="falta">Falta: ${esc(L.join(', ').toLowerCase())}</small>` : '<small class="todo">Lo tienes todo</small>';
function dspList(){
  if (dsp().length < 2) return '';
  const q = new Map(recFit(300).l.map((r, i) => [r.id, i])), T = new Set(dsp()), X = mnTodas().map(r => ({r, f: [...dspFaltaK(r, T).values()]})).filter(x => x.f.length <= 2 && x.f.length < x.r.ing.filter(i => !DSPB.has(i.f)).length).sort((a, b) => a.f.length - b.f.length || (q.has(a.r.id) ? q.get(a.r.id) : 500) - (q.has(b.r.id) ? q.get(b.r.id) : 500));
  if (!X.length) return '<p class="empty">Con eso todavía no sale ninguna. Añade alguna cosa más a la despensa.</p>';
  return [[0, 'Lo tienes todo'], [1, 'Te falta una cosa'], [2, 'Te faltan dos']].map(([n, t]) => { const L = X.filter(x => x.f.length === n); return L.length ? `<h3 class="dst">${t} (${L.length})</h3><div class="rcg">${L.slice(0, n ? 12 : 30).map(x => recCard(x.r).replace('</button>', dspTag(x.f) + '</button>')).join('')}</div>` : ''; }).join('');
}
const recList0 = recList; recList = o => o.st.tag === 'des' ? `<section class="dspc">${dspHTML(o)}</section><div id="dspL">${dspList()}</div>` : recList0(o);
RTAGS.splice(1, 0, ['des', 'Con lo que tengo']); RTN.des = 'Con lo que tengo';
/* ----- pestaña de la despensa ----- */
const DSPF = new Set(['carne', 'pescado', 'verdura', 'fruta']);
const dspDias = x => { const d = x.t ? Math.round((pd(ds()) - pd((dspI()[x.k] || {}).d0 || x.t)) / 864e5) : 0; return DSPF.has(dspCat(x.k)) && d >= 3 ? `hace ${d} días` : ''; };
function dspFila(x){
  const f = dspN(x.k), o = x.o.filter(q => norm(q) !== norm(f)).join(', '), di = dspDias(x), s = [o, dspCong(x.k) ? '' : di].filter(Boolean).join(' · '), fz = dspCong(x.k) ? `<button class="dsfz" data-a="dspFz" data-k="${esc(x.k)}" aria-label="${esc(f)}: sacar del congelador">${ic('nieve')} Congelado</button>` : '';
  return `<li class="dsw"><span><b>${esc(f)}</b>${s ? `<small>${esc(s)}</small>` : ''}${fz}</span><span class="ds3" role="group" aria-label="Cuánto queda de ${esc(f)}">${[[1, 'Bastante'], [2, 'Poco'], [0, 'Nada']].map(([e, l]) => `<button data-a="dspE" data-k="${esc(x.k)}" data-e="${e}" aria-pressed="${x.e === e}">${l}</button>`).join('')}</span></li>`;
}
function dspTabHTML(){
  const E = dspEst(), L = Object.values(E).filter(x => foodById(x.k)), n = L.length, cab = `<label class="rxop tkop"><input type="file" accept="image/*" multiple data-f="tkImg" class="vh" aria-label="Elegir la foto del ticket"><span class="rxi">${ic('tick')}</span><span><b>Pasar el ticket</b><small>Foto o captura de Mercadona, Carrefour o de otro súper.</small></span></label><div class="more menb"><button class="btn sec" data-a="dspMas">${ic('plus')} A mano</button><button class="btn sec" data-a="cenaOpen">${ic('cena')} ${esc(cenaT())}</button></div>`;
  const fin = (S.dso || []).filter(k => foodById(k)), fh = fin.length ? `<section><h3>Se ha acabado</h3><div class="chips wrap">${fin.map(k => `<button class="chip" data-a="dspVu" data-k="${esc(k)}" aria-label="Volver a ponerlo en casa: ${esc(dspN(k))}">${esc(dspN(k))}</button>`).join('')}</div><div class="more"><button class="btn sec" data-a="dspCo">${ic('cart')} A la compra</button><button class="btn sec" data-a="dspOl">Quitar de aquí</button></div></section>` : '';
  if (!n) return `${cab}<p class="empty">Tu despensa está vacía. Se llena con el ticket, con lo que taches en la lista de la compra o a mano. Con ella sabré qué puedes cocinar y qué falta por comprar.</p>${fh}`;
  const C = Object.keys(CATS), Q = L.filter(x => x.q), grupos = C.map(c => [c, L.filter(x => dspCat(x.k) === c).sort((a, b) => dspN(a.k).localeCompare(dspN(b.k), 'es'))]).filter(x => x[1].length);
  return `${cab}${Q.length ? `<section class="dsq"><h3>¿Se ha acabado?</h3><p class="muted small">Por lo que has apuntado estos días, puede que ya no quede.</p><ul class="dsl2">${Q.map(x => `<li class="dsw"><span><b>${esc(dspN(x.k))}</b></span><span class="ds3"><button data-a="dspE" data-k="${esc(x.k)}" data-e="0">Sí</button><button data-a="dspE" data-k="${esc(x.k)}" data-e="2">Aún queda</button></span></li>`).join('')}</ul></section>` : ''}${dspGasHTML(E)}<section><div class="cardh"><h3>En casa (${n})</h3><button class="link" data-a="dspCoc">Qué puedo cocinar</button></div>${grupos.map(([c, X]) => `<div class="dsgr"><h4>${esc(SHOPC[c] || CATS[c])}</h4><ul class="dsl2">${X.map(dspFila).join('')}</ul></div>`).join('')}</section>${fh}<p class="note">Lo que apuntas en tu día se va restando solo. Es un cálculo aproximado: corrige aquí lo que no cuadre. El aceite, la sal, el ajo y las especias se dan por hechos.</p><button class="btn ghost danger" data-a="dspClr">Vaciar la despensa</button>`;
}
const dspPinta = () => { for (const x of SH) if (x.kind === 'rec') { const y = $('.shb', x.el).scrollTop; renderSheet(x); $('.shb', x.el).scrollTop = y; } };
A.dspE = t => { const k = t.dataset.k, e = +t.dataset.e, old = clone({d: S.desp, i: S.dsi, o: S.dso || []}); dspFija(k, e); touchS(); dspPinta(); if (!e) toast(`Se acabó: ${dspN(k).toLowerCase()}`, () => { S.desp = old.d; S.dsi = old.i; S.dso = old.o; touchS(); dspPinta(); }); };
A.dspVu = t => { dspFija(t.dataset.k, 1); touchS(); dspPinta(); toast(`${dspN(t.dataset.k)}: de vuelta en casa`); };
A.dspCo = () => { const L = (S.dso || []).filter(k => foodById(k)); shopAdd(L.map(k => ({f: k, n: dspN(k), g: 0, c: dspCat(k)}))); S.dso = []; touchS(); dspPinta(); toast(`${plural(L.length, 'producto')} en la lista de la compra`); };
A.dspOl = () => { S.dso = []; touchS(); dspPinta(); };
A.dspClr = async () => { if (!await ask({t: '¿Vaciar la despensa?', ok: 'Vaciar', danger: true})) return; S.desp = []; S.dsi = {}; S.dso = []; touchS(); dspPinta(); };
A.dspCoc = (t, ev, o) => { o.st.tab = 'r'; o.st.tag = 'des'; o.st.q = ''; renderSheet(o); $('.shb', o.el).scrollTop = 0; const c = $('.chips .chip[data-k="des"]', o.el); if (c) c.scrollIntoView({block: 'nearest', inline: 'center'}); };
/* ----- añadir a mano ----- */
function dspAddSheet(){ openSheet({kind: 'dspa', cls: 'tall', st: {q: ''}, onClose: dspPinta, render: o => ({h: `<div class="shtt"><h2>Añadir a la despensa</h2><p class="muted small">Toca lo que tengas en casa</p></div>${xBtn}`, b: `<div class="sbox">${ic('search')}<input class="in" data-f="dspQ" value="${esc(o.st.q)}" placeholder="Buscar cualquier alimento" aria-label="Buscar alimento" autocomplete="off" enterkeyhint="search"></div><div id="dspR">${dspRes(o)}</div>`, f: '<button class="btn pri" data-a="shClose">Listo</button>'})}); }
const dspRes = o => { const T = new Set(dsp()), q = o.st.q.trim(); if (q) { const v = new Set(), L = foodSearch(q).filter(f => FOODM[f.id] && !DSPB.has(f.id)).slice(0, 12); return L.map(f => { const k = dspK(f.id), d = DSPK[k] && norm(DSPK[k].n) !== norm(sinPar(f.n)) ? DSPK[k].n : ''; if (v.has(k)) return ''; v.add(k); return `<button class="frow" data-a="dspS" data-id="${esc(f.id)}" aria-pressed="${T.has(k)}"><span class="fn">${esc(sinPar(f.n))}${d ? `<small>${esc(d)}</small>` : ''}</span>${T.has(k) ? ic('check') : ic('plus')}</button>`; }).join('') || '<p class="empty">No está. Prueba con otra palabra.</p>'; }
  return DSP.map(([t, L]) => `<div class="dsg"><b>${t}</b><div class="chips wrap">${L.map(x => `<button class="chip" data-a="dspT" data-k="${x.k}" aria-pressed="${T.has(x.k)}">${esc(x.n)}</button>`).join('')}</div></div>`).join(''); };
A.dspMas = () => dspAddSheet(); FI.dspQ = (t, ev, o) => { o.st.q = t.value; $('#dspR', o.el).innerHTML = dspRes(o); };
A.dspT = (t, ev, o) => { const k = t.dataset.k, hay = dsp().includes(k); if (hay) { S.desp = dsp().filter(q => q !== k); delete dspI()[k]; } else dspPon(k); touchS(); t.setAttribute('aria-pressed', String(!hay)); };
A.dspS = (t, ev, o) => { const k = dspK(t.dataset.id); if (dsp().includes(k)) { S.desp = dsp().filter(q => q !== k); delete dspI()[k]; } else dspPon(t.dataset.id, 0, DSPK[k] ? sinPar(foodById(t.dataset.id).n) : ''); touchS(); $('#dspR', o.el).innerHTML = dspRes(o); };
/* ----- la compra y la despensa van juntas ----- */
/* a la compra va solo lo que falta */
A.recCart = (t, ev, o) => { const r = recSt(o), {L} = dspResta(ingL(r, o.st.rac / r.rac)); if (!L.length) { toast('Ya lo tienes todo en casa'); return; } shopAdd(L); toast(L.length < r.ing.length ? `Añadido lo que te falta (${L.length})` : 'Añadido a la lista de la compra'); };
/* lo que se tacha en la compra entra en la despensa; si se destacha, vuelve a como estaba */
A.shopTog = (t, ev, o) => {
  const x = (S.shop || []).find(q => q.k === t.dataset.k); if (!x) return; x.ok = x.ok ? 0 : 1;
  if (x.ok) { let id = x.f && FOODM[x.f] ? x.f : ''; if (!id) { const c = tkCl(x.n); if (c.t === 'f' && !c.d) id = c.id; } const k = id && dspK(id); if (k && !DSPB.has(k)) { x.a = dsp().includes(k) ? clone(dspI()[k] || {}) : 0; x.dk = dspPon(id, Math.max(+x.g || 0, dspEnv(k)), DSPK[k] && x.n !== DSPK[k].n ? x.n : ''); } }
  else if (x.dk) { const I = dspI(); if (x.a) I[x.dk] = x.a; else { S.desp = dsp().filter(q => q !== x.dk); delete I[x.dk]; } delete x.dk; delete x.a; }
  touchS(); const y = $('.shb', o.el).scrollTop; renderSheet(o); $('.shb', o.el).scrollTop = y;
};
SECTIONS.push({t: 'Mi despensa', k: 'despensa nevera casa tengo ingredientes ticket compra super mercadona carrefour', ic: 'desp', fn: () => { go('nutricion'); recHub('d'); }}, {t: 'Recetas con lo que tengo en casa', k: 'despensa nevera ingredientes que cocino receta tengo casa aprovechar', ic: 'recipe', fn: () => recHub('r', {tag: 'des'})});

/* ===== calendario de entrenos, logros y fotos de progreso ===== */
IC.cal = '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>';
IC.medal = '<circle cx="12" cy="14.5" r="5.5"/><path d="M8.5 10 5.5 3.5h4l2.5 5M15.5 10l3-6.5h-4l-2.5 5M12 12.2l.8 1.6 1.7.2-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.2z"/>';
IC.sol = '<circle cx="12" cy="12" r="4"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>';
/* ----- calendario ----- */
const wGru = w => { const c = {}; for (const e of w.ex) { const g = (exGet(e.id) || {}).g; if (g) c[g] = (c[g] || 0) + e.sets.filter(s => s.t !== 'w').length; } return Object.keys(c).sort((a, b) => c[b] - c[a])[0] || 'cardio'; };
const MESL = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
function calHTML(){
  const h = new Date(), M = new Date(h.getFullYear(), h.getMonth() + (PG.cm || 0), 1), y = M.getFullYear(), m = M.getMonth(), nd = new Date(y, m + 1, 0).getDate(), off = (M.getDay() + 6) % 7, by = {}, hoy = ds(); let n = 0, ms = 0; const gs = new Set(), na = (S.act || []).filter(a => a.d.startsWith(`${y}-${String(m + 1).padStart(2, '0')}`)).length;
  for (const w of wlist()) { const d = new Date(w.start); if (d.getFullYear() !== y || d.getMonth() !== m) continue; (by[d.getDate()] = by[d.getDate()] || []).push(w); n++; ms += Math.max(0, (w.end || w.start) - w.start); }
  const ult = wlist().slice(-1)[0], hayAntes = ult && ult.start < M.getTime(); let c = '<i></i>'.repeat(off);
  for (let d = 1; d <= nd; d++) { const L = by[d], k = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`, ac = (S.act || []).some(a => a.d === k), cls = `cald${L ? ' hit' : ''}${ac ? ' hac' : ''}${k === hoy ? ' hoy' : ''}${k > hoy ? ' fut' : ''}`; if (L) { const g = wGru(L[0]); gs.add(g); c += `<button class="${cls}" data-a="calDia" data-d="${k}" style="--gc:${GCOL[g]}" aria-label="${d}: ${esc(L.map(w => w.n).join(', '))}">${d}${L.length > 1 ? '<u></u>' : ''}</button>`; } else c += k > hoy ? `<span class="${cls}">${d}</span>` : `<button class="${cls}" data-a="otroDia" data-d="${k}" aria-label="${d}: ${ac ? esc(actDia(k).map(actN).join(', ')) : 'sin entreno. Apuntar uno'}">${d}</button>`; }
  return `<section class="card calc"><div class="calh"><button class="icb" data-a="calM" data-d="-1" aria-label="Mes anterior"${hayAntes ? '' : ' disabled'}>${ic('left')}</button><div><b>${cap(MESL[m])} ${y}</b><small>${n ? `${plural(n, 'entreno', 'entrenos')} · ${fdur(ms)}` : 'sin entrenos'}${na ? ` · ${plural(na, 'actividad', 'actividades')}` : ''}</small></div><button class="icb" data-a="calM" data-d="1" aria-label="Mes siguiente"${(PG.cm || 0) < 0 ? '' : ' disabled'}>${ic('right')}</button></div><div class="calg">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(x => `<b>${x}</b>`).join('')}${c}</div>${gs.size ? `<div class="call">${GROUPS.filter(([g]) => gs.has(g)).map(([g, l]) => `<span style="--gc:${GCOL[g]}"><i></i>${esc(l)}</span>`).join('')}</div>` : ''}</section>`;
}
A.calM = t => { PG.cm = Math.min(0, (PG.cm || 0) + +t.dataset.d); const e = $('#hiBox'); if (e) e.innerHTML = calHTML(); };
A.calDia = t => { const L = wlist().filter(w => ds(new Date(w.start)) === t.dataset.d); if (L.length === 1) wViewSheet(L[0].id); else if (L.length) menu(cap(fday(t.dataset.d).toLowerCase()), L.map(w => ({l: `${w.n} · ${hhmm(w.start)}`, ic: 'dumb', fn: () => wViewSheet(w.id)}))); };
A.hiV = t => { S.set.hcal = t.dataset.v === 'c'; touchS(); PG.cm = 0; $$('#view .hseg button').forEach(b => b.setAttribute('aria-selected', String((b.dataset.v === 'c') === S.set.hcal))); $('#hiBox').innerHTML = hiHTML(); };
function hiHTML(){ const ws = wlist(); if (!ws.length) return '<p class="empty">Aquí aparecerán tus entrenos cuando termines el primero.</p>'; return S.set.hcal ? calHTML() : ws.slice(0, PG.n).map(wCard).join('') + (ws.length > PG.n ? '<button class="btn sec wide" data-a="histMore">Ver más entrenos</button>' : ''); }
const hiSeg = () => `<div class="seg3 mini3 hseg"><button data-a="hiV" data-v="l" aria-selected="${!S.set.hcal}">Lista</button><button data-a="hiV" data-v="c" aria-selected="${!!S.set.hcal}">Calendario</button></div>`;

/* ----- logros: se calculan con tus datos, no hay que apuntar nada ----- */
function logCtx(){
  const ws = wlist().slice().reverse(), c = {ws, n: ws.length, vol: 0, pr: 0, sem: 0, w4: 0, mad: 0, noc: 0}, wk = {};
  for (const w of ws) { c.vol += wVol(w); c.pr += wPRs(w); const k = ds(monday(new Date(w.start))), h = new Date(w.start).getHours(); wk[k] = (wk[k] || 0) + 1; if (h >= 4 && h < 8) c.mad++; if (h >= 22) c.noc++; }
  const ks = Object.keys(wk).sort(); let r = 0, ant = null; for (const k of ks) { r = ant && addD(ant, 7) === k ? r + 1 : 1; ant = k; c.sem = Math.max(c.sem, r); c.w4 = Math.max(c.w4, wk[k]); }
  const bw = num(lastBw()) || num(S.prof.kg) || 0, rel = (...ids) => bw > 0 ? Math.max(0, ...ids.map(i => bestOf(i).e1)) / bw : 0, reps = (...ids) => Math.max(0, ...ids.map(i => bestOf(i).r));
  c.pb = rel('pb', 'pbm'); c.sen = rel('sen', 'smp'); c.pmu = rel('pmu', 'pms'); c.dom = reps('dom', 'kds', 'kdn'); c.fle = reps('kfl', 'kft', 'kfp'); c.pla = bestOf('pla').s; c.fon = reps('fon');
  const dd = Object.keys(D).sort(), rac = f => { let b = 0, q = 0, a = null; for (const d of dd) { if (!f(D[d])) { continue; } q = a && addD(a, 1) === d ? q + 1 : 1; a = d; b = Math.max(b, q); } return b; };
  const com = x => x && x.m && MEALS.reduce((a, [k]) => a + (k === 'pre' ? 0 : 1) * (x.m[k] || []).length, 0) >= 2; c.com = rac(com); c.agua = rac(x => x && x.wa >= S.set.water); c.crea = rac(x => x && x.cr); c.prot = dd.filter(d => com(D[d]) && dayTot(D[d]).p >= S.goal.p * .95).length; c.pas = Math.max(0, ...dd.map(d => +D[d].st || 0));
  const rs = new Set(); for (const d of dd) for (const [k] of MEALS) for (const e of (D[d].m && D[d].m[k]) || []) if (e.f && e.f.src === 'rec') rs.add(e.fid || e.n); c.rec = rs.size;
  c.rk = -1; try { rkDefs(); const R = rkCompute(); if (R && R.groups) for (const g of R.groups) if (g.L != null) c.rk = Math.max(c.rk, rkTier(rkIdx(g.L))); } catch (e) { /* sin peso corporal no hay rangos */ } return c;
}
/* [id, icono, nombre, qué hay que hacer, valor, meta] · g gimnasio, c calistenia */
const LOGROS = [
  ['Constancia', 'cal', [['e1', 'Primer paso', 'Termina tu primer entreno', c => c.n, 1], ['e10', 'Cogiendo ritmo', 'Haz 10 entrenos', c => c.n, 10], ['e50', 'Ya es costumbre', 'Haz 50 entrenos', c => c.n, 50], ['e100', 'Centenario', 'Haz 100 entrenos', c => c.n, 100], ['e250', 'De la casa', 'Haz 250 entrenos', c => c.n, 250], ['s4', 'Un mes sin fallar', 'Entrena 4 semanas seguidas', c => c.sem, 4], ['s12', 'Tres meses', 'Entrena 12 semanas seguidas', c => c.sem, 12], ['s26', 'Medio año', 'Entrena 26 semanas seguidas', c => c.sem, 26], ['s52', 'Un año entero', 'Entrena 52 semanas seguidas', c => c.sem, 52], ['w4', 'Semana completa', 'Haz 4 entrenos en una semana', c => c.w4, 4]]],
  ['Fuerza', 'dumb', [['v10', '10 toneladas', 'Mueve 10.000 kg en total', c => c.vol, 1e4, 'g'], ['v100', '100 toneladas', 'Mueve 100.000 kg en total', c => c.vol, 1e5, 'g'], ['v1000', 'Mil toneladas', 'Mueve 1.000.000 kg en total', c => c.vol, 1e6, 'g'], ['pr10', 'Rompiendo marcas', 'Consigue 10 récords', c => c.pr, 10], ['pr50', 'Imparable', 'Consigue 50 récords', c => c.pr, 50], ['pb1', 'Tu peso en banca', 'Press banca con tu peso corporal (1RM estimado)', c => c.pb, 1, 'g'], ['sen15', 'Piernas de hierro', 'Sentadilla con 1,5 veces tu peso (1RM estimado)', c => c.sen, 1.5, 'g'], ['pmu2', 'El doble', 'Peso muerto con el doble de tu peso (1RM estimado)', c => c.pmu, 2, 'g'], ['oro', 'De oro', 'Llega a rango Oro en un músculo', c => c.rk, 3], ['dia', 'Diamante', 'Llega a rango Diamante en un músculo', c => c.rk, 5]]],
  ['Con tu cuerpo', 'cali', [['dom1', 'La primera dominada', 'Haz una dominada', c => c.dom, 1], ['dom10', 'Diez seguidas', 'Haz 10 dominadas en una serie', c => c.dom, 10], ['fle30', 'Treinta flexiones', 'Haz 30 flexiones en una serie', c => c.fle, 30], ['pla2', 'Como una tabla', 'Aguanta 2 minutos de plancha', c => c.pla, 120]]],
  ['Hábitos', 'heart', [['com7', 'Semana apuntada', 'Apunta tus comidas 7 días seguidos', c => c.com, 7], ['com30', 'Mes apuntado', 'Apunta tus comidas 30 días seguidos', c => c.com, 30], ['pro10', 'Proteína a punto', 'Llega a tu proteína 10 días', c => c.prot, 10], ['ag7', 'Bien hidratado', 'Llega a tu agua 7 días seguidos', c => c.agua, 7], ['cr30', 'Creatina sin fallar', 'Tómala 30 días seguidos', c => c.crea, 30], ['rec5', 'Buen cocinero', 'Prueba 5 recetas distintas', c => c.rec, 5], ['p10', '10.000 pasos', 'Anda 10.000 pasos en un día', c => c.pas, 1e4], ['mad', 'Madrugador', 'Entrena antes de las 8 de la mañana', c => c.mad, 1]]]
];
const logVis = x => !x[5] || modeOf() !== 'c';
function logCalc(){ const c = logCtx(), O = []; for (const [t, i, L] of LOGROS) for (const x of L) { if (!logVis(x)) continue; const v = Math.max(0, x[3](c) || 0); O.push({id: x[0], n: x[1], d: x[2], v, m: x[4], t, i, ok: v >= x[4] - 1e-9}); } return O; }
/* guarda el día en que se consigue; la primera vez no avisa de los que ya tenías */
function logNuevos(){ const L = logCalc(), pri = !S.log && wlist().length > 1, g = S.log || (S.log = {}), nv = []; let c = pri; for (const x of L) if (x.ok && !g[x.id]) { g[x.id] = pri ? 1 : ds(); c = true; if (!pri) nv.push(x); } if (c) touchS(); return nv; }
const logMed = (x, cl = '') => `<span class="lgm ${x.ok ? 'ok' : ''} ${cl}" style="--p:${Math.min(1, x.v / x.m).toFixed(3)}"><i>${ic(x.i)}</i></span>`;
const lgN = v => v >= 1000 ? n0(v) : n1(v);
function logCard(){ if (!wlist().length) return ''; const L = logCalc(), k = L.filter(x => x.ok).length, s = L.filter(x => !x.ok).sort((a, b) => b.v / b.m - a.v / a.m)[0]; return `<button class="card lgc" data-a="logros">${logMed({ok: 1, v: 1, m: 1, i: 'medal'})}<span><b>Logros · ${k} de ${L.length}</b><small>${s ? `El siguiente: ${esc(s.n.toLowerCase())} ${s.id === 'oro' || s.id === 'dia' ? '' : ` (${lgN(Math.min(s.v, s.m))} de ${lgN(s.m)})`}` : 'Los tienes todos. Enhorabuena.'}</small></span>${ic('right')}</button>`; }
A.logros = () => { logNuevos(); openSheet({kind: 'log', cls: 'tall', render: () => { const L = logCalc(), k = L.filter(x => x.ok).length; return {h: `<div class="shtt"><h2>Logros</h2><p class="muted small">${k} de ${L.length} conseguidos</p></div>${xBtn}`, b: LOGROS.map(([t]) => { const Q = L.filter(x => x.t === t); return Q.length ? `<section><h3>${t}</h3><div class="lgg">${Q.map(x => `<div class="lgi${x.ok ? ' ok' : ''}">${logMed(x)}<b>${esc(x.n)}</b><small>${esc(x.d)}</small><em>${x.ok ? (S.log && typeof S.log[x.id] === 'string' ? esc(fdd(pd(S.log[x.id]))) : 'Conseguido') : x.id === 'oro' || x.id === 'dia' ? `Vas por ${RK_T[clamp(Math.floor(x.v), 0, 6)][0]}` : `${lgN(x.v)} / ${lgN(x.m)}`}</em></div>`).join('')}</div></section>` : ''; }).join(''), f: '<button class="btn pri" data-a="shClose">Cerrar</button>'}; }}); };
const logFin = () => { const nv = logNuevos(); return nv.length ? `<section class="lgn">${nv.slice(0, 4).map(x => `<div>${logMed(x)}<span><small>¡Logro nuevo!</small><b>${esc(x.n)}</b></span></div>`).join('')}</section>` : ''; };

/* ----- fotos de progreso: se quedan en este móvil ----- */
let FDB = null; const FPO = [['f', 'De frente'], ['l', 'De lado'], ['e', 'De espalda']];
const fdb = () => FDB || (FDB = new Promise((ok, mal) => { const r = indexedDB.open('novalift-fotos', 1); r.onupgradeneeded = () => r.result.createObjectStore('f', {keyPath: 'id'}); r.onsuccess = () => ok(r.result); r.onerror = () => { FDB = null; mal(r.error); }; }));
const fTx = async (modo, f) => { const db = await fdb(); return new Promise((ok, mal) => { const t = db.transaction('f', modo), r = f(t.objectStore('f')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => mal(t.error); }); };
async function fotoMin(file, max){ const b = await createImageBitmap(file, {imageOrientation: 'from-image'}).catch(() => createImageBitmap(file)), k = Math.min(1, max / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); if (b.close) b.close(); return new Promise(ok => c.toBlob(ok, 'image/jpeg', .86)); }
function fotosSheet(){
  const o = openSheet({kind: 'fot', cls: 'tall', st: {p: 'f', L: null, a: null, b: null, x: 50, u: {}}, onClose: o => { for (const k in o.st.u) URL.revokeObjectURL(o.st.u[k]); }, render: fotRender}); fotCarga(o || SH[SH.length - 1]); }
/* cada foto queda unida a la cuenta con la que se hizo: en un móvil compartido, nadie ve las de otra persona */
const fotYo = () => (typeof SYNC !== 'undefined' && SYNC.user && SYNC.user.uid) || '';
async function fotosBorra(){ try { const yo = fotYo(), L = await fTx('readonly', s => s.getAll()); await fTx('readwrite', s => { for (const x of L) if (!x.u || x.u === yo) s.delete(x.id); }); } catch (e) { /* nada que borrar */ } }
async function fotCarga(o){ try { const T = (await fTx('readonly', s => s.getAll())).filter(x => x.p !== 'rec'), yo = fotYo(); o.st.L = T.filter(x => !x.u || x.u === yo).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.t0 - b.t0); o.st.ot = T.length - o.st.L.length; } catch (e) { o.st.L = []; o.st.err = 1; } fotSel(o); if (o.el && o.el.isConnected) renderSheet(o); }
const fotDe = o => (o.st.L || []).filter(x => x.p === o.st.p), fotU = (o, x) => o.st.u[x.id] || (o.st.u[x.id] = URL.createObjectURL(x.b));
function fotSel(o){ const L = fotDe(o); o.st.a = L.length ? L[0].id : null; o.st.b = L.length ? L[L.length - 1].id : null; }
const fotL = x => `${fdd(pd(x.d))}${x.kg ? ` · ${n1(wTo(x.kg))} ${wU()}` : ''}`;
function fotRender(o){
  const st = o.st, L = fotDe(o), a = L.find(x => x.id === st.a), b = L.find(x => x.id === st.b), sel = (k, v) => `<select class="in" data-f="fotS" data-k="${k}" aria-label="${k === 'a' ? 'Antes' : 'Después'}">${L.map(x => `<option value="${x.id}"${x.id === v ? ' selected' : ''}>${esc(fday(x.d))}</option>`).join('')}</select>`;
  let h = `<p class="muted small">Se guardan solo en este móvil: no se suben a ningún sitio ni van en la copia. Misma luz, misma postura y una vez al mes.</p><div class="seg3" role="tablist">${FPO.map(([k, l]) => `<button role="tab" data-a="fotP" data-k="${k}" aria-selected="${st.p === k}">${l}</button>`).join('')}</div>`;
  if (!st.L) h += '<div class="status"><span class="spin"></span><span>Abriendo tus fotos…</span></div>';
  else if (st.err) h += '<p class="err">Este navegador no deja guardar fotos (puede ser por el modo incógnito).</p>';
  else if (!L.length) h += `<p class="empty">Aún no hay ninguna en esta postura. Con dos fotos podrás compararlas deslizando el dedo.${st.ot ? ' En este móvil hay fotos de otra cuenta: solo se ven al entrar con ella.' : ''}</p>`;
  else if (L.length === 1 || !a || !b || a === b) h += `<figure class="fot1"><img src="${fotU(o, L[L.length - 1])}" alt="Foto del ${esc(fday(L[L.length - 1].d))}"><figcaption>${esc(fotL(L[L.length - 1]))}</figcaption></figure>`;
  else h += `<div class="fotc" style="--x:${st.x}%"><img src="${fotU(o, b)}" alt="Después"><img class="an" src="${fotU(o, a)}" alt="Antes"><i></i><span class="fa">${esc(fotL(a))}</span><span class="fb">${esc(fotL(b))}</span><input type="range" min="0" max="100" value="${st.x}" data-f="fotX" aria-label="Comparar antes y después"></div><div class="grid2 fots"><label class="f">Antes${sel('a', st.a)}</label><label class="f">Después${sel('b', st.b)}</label></div>`;
  if (L.length) h += `<button class="link" data-a="fotDel" style="align-self:center;color:var(--red)">Borrar la foto del ${esc(fday((b || L[L.length - 1]).d).toLowerCase())}</button>`;
  return {h: `<h2>Fotos de progreso</h2>${xBtn}`, b: h, f: `<label class="btn pri filebtn">${ic('cam')} Añadir foto ${esc((FPO.find(x => x[0] === st.p) || [])[1].toLowerCase())}<input type="file" accept="image/*" data-f="fotN"></label>`};
}
A.fotos = () => fotosSheet();
A.fotP = (t, ev, o) => { o.st.p = t.dataset.k; fotSel(o); renderSheet(o); };
FC.fotS = (t, ev, o) => { o.st[t.dataset.k] = t.value; renderSheet(o); };
FI.fotX = (t, ev, o) => { o.st.x = +t.value; t.closest('.fotc').style.setProperty('--x', t.value + '%'); };
FC.fotN = async (t, ev, o) => { const f = t.files && t.files[0]; t.value = ''; if (!f) return; try { const b = await fotoMin(f, 1400); await fTx('readwrite', s => s.put({id: uid(), u: fotYo(), d: ds(), t0: Date.now(), p: o.st.p, b, kg: num(lastBw()) || 0})); try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* nada */ } await fotCarga(o); toast('Foto guardada en este móvil'); } catch (e) { toast('No se ha podido guardar esa foto'); } };
A.fotDel = async (t, ev, o) => { const id = o.st.b; if (!id || !await ask({t: '¿Borrar esta foto?', m: 'No se puede recuperar.', ok: 'Borrar', danger: true})) return; await fTx('readwrite', s => s.delete(id)); if (o.st.u[id]) { URL.revokeObjectURL(o.st.u[id]); delete o.st.u[id]; } await fotCarga(o); };
SECTIONS.push({t: 'Logros', k: 'logros medallas insignias retos premios', ic: 'medal', fn: () => A.logros()}, {t: 'Calendario de entrenos', k: 'calendario mes dias entrenados historial', ic: 'cal', fn: () => { S.set.hcal = true; go('progreso'); jumpTo('hist'); }}, {t: 'Fotos de progreso', k: 'fotos progreso antes despues comparar cuerpo', ic: 'cam', fn: () => fotosSheet()});

/* ===== «haz la serie conmigo»: la figura marca el ritmo y la app cuenta ===== */
IC.guia = '<circle cx="12" cy="12.5" r="8"/><path d="M12 8.5v4l2.6 1.8M9 2.8h6"/>';
let GU = null; const G_ALT = new Set(['zin', 'cbi', 'gir', 'bdg', 'kfa', 'kmt', 'kzb']);
const G_DIF = new Set(['klf', 'klt', 'kpl', 'kpn', 'ktp', 'kls']); /* habilidades: se aguantan pocos segundos */
const guiT = id => exType(id) === 't';
function guiSerie(id){ if (!ED || ED.mode !== 'live') return null; const i = ED.w.ex.findIndex(e => e.id === id && e.sets.some(s => !s.done)); if (i < 0) return null; const e = ED.w.ex[i], si = e.sets.findIndex(s => !s.done); return {i, si, e, s: e.sets[si]}; }
function guiMeta(id){ const q = guiSerie(id), T = guiT(id); if (T) { const v = q ? num(q.s.s) || num(phVal(q.e, q.si, 's')) : num((lastSets(id)[0] || {}).s); return clamp(Math.round(v || (G_DIF.has(id) ? 10 : 30)), 5, 300); } const v = q ? num(q.s.r) || (parseRange(q.e.reps) || [])[1] || num(phVal(q.e, q.si, 'r')) : num((lastSets(id).find(s => s.t !== 'w') || {}).r); return clamp(Math.round(v || 10), 1, 50); }
const guiDi = t => { if (S.set.guiv !== false && typeof vozLee === 'function') vozLee(t); };
function guiHTML(){
  const g = GU, T = g.T, un = T ? 'segundos' : g.meta === 1 ? 'repetición' : 'repeticiones', bt = (a, l, c = '') => `<button type="button" class="btn ${c}" data-a="${a}">${l}</button>`;
  if (g.est === 'lista') return `<div class="gust"><button type="button" class="sb" data-a="guiN" data-d="-1" aria-label="Menos">−</button><span><b>${g.meta}</b><small>${un}</small></span><button type="button" class="sb" data-a="guiN" data-d="1" aria-label="Más">+</button></div><div class="gubt">${VOZ ? `<button type="button" class="icb" data-a="guiV" aria-pressed="${S.set.guiv !== false}" aria-label="Voz">${ic(S.set.guiv !== false ? 'voz' : 'mudo')}</button>` : ''}${bt('guiGo', `${ic('play', 1)} Empezar`, 'pri')}</div>`;
  if (g.est === 'cuenta') return `<div class="gunu"><b>${g.c}</b><small>Prepárate</small></div>`;
  if (g.est === 'va') return `<div class="gunu"><b>${T ? Math.max(0, g.meta - g.n) : g.n}</b><small>${T ? 'segundos' : `de ${g.meta}`}</small></div><div class="gubt">${bt('guiFin', 'Terminar', 'sec')}</div>`;
  const q = guiSerie(g.id); return `<div class="gunu"><b>${g.n}</b><small>${T ? 'segundos' : g.n === 1 ? 'repetición' : 'repeticiones'}. ¡Serie hecha!</small></div><div class="gubt">${bt('guiOtra', 'Repetir', 'sec')}${q && g.n > 0 ? bt('guiAp', 'Apuntar y descansar', 'pri') : ''}</div>`;
}
function guiPinta(){ if (!GU) return; let p = GU.el.querySelector('.m3g'); if (!p) { p = document.createElement('div'); p.className = 'm3g'; GU.el.append(p); } p.dataset.e = GU.est; p.innerHTML = guiHTML(); }
function guiCierra(){ if (!GU) return; clearInterval(GU.tm); const a = window.M3D && M3D.activo(); if (a && a.o === GU.o) a.o.fase = GU.f0; const p = GU.el.querySelector('.m3g'); if (p) p.remove(); GU.el.classList.remove('gui'); if (typeof vozPara === 'function') vozPara(); if (!LIVE.w && typeof wakeOff === 'function') wakeOff(); GU = null; }
function guiAbre(el){ if (GU) { const y = GU.el === el; guiCierra(); if (y) return; } const id = el.dataset.m3; if (!el.classList.contains('gran')) m3Gran(el); GU = {el, id, T: guiT(id), meta: guiMeta(id), n: 0, est: 'lista'}; el.classList.add('gui'); guiPinta(); }
A.m3Gui = t => guiAbre(t.closest('.m3v'));
A.guiIr = (t, ev, o) => { const el = o && $('.m3v', o.el); if (el) guiAbre(el); };
A.guiN = t => { const p = GU.T ? 5 : 1; GU.meta = clamp(GU.meta + p * +t.dataset.d, GU.T ? 5 : 1, GU.T ? 300 : 50); guiPinta(); };
A.guiV = () => { S.set.guiv = S.set.guiv === false; touchS(); guiPinta(); };
A.guiGo = () => {
  audioOn(); if (typeof wakeOn === 'function') wakeOn(); const g = GU, a = window.M3D && M3D.activo(); if (!a || a.el !== g.el) { toast('La figura aún no está lista'); return; }
  g.est = 'cuenta'; g.c = 3; g.n = 0; a.t = 0; M3D.pausar(g.el, true); guiPinta(); guiDi('Prepárate'); clearInterval(g.tm);
  g.tm = setInterval(() => { if (GU !== g) return; if (!g.el.isConnected) { guiCierra(); return; } g.c--; if (g.c > 0) { wupBeep(660, .08); guiPinta(); return; } clearInterval(g.tm); wupBeep(990, .2); wupVib(60); g.est = 'va'; g.t0 = Date.now(); guiPinta(); guiEngancha(); }, 1000);
};
function guiEngancha(){
  const g = GU, a = M3D.activo(); a.t = 0; g.o = a.o; g.f0 = a.o.fase; g.fa = 0; g.k = 0; const alt = G_ALT.has(g.id);
  if (!g.T && M3D.roto()) { g.tm = setInterval(() => { if (GU !== g || g.est !== 'va') return; if (!g.el.isConnected) { guiCierra(); return; } guiUna(); }, 3600); return; } /* móvil sin 3D: ritmo fijo */
  if (!g.T) a.o.fase = (f, u, k) => { if (g.f0) g.f0(f, u, k); if (GU !== g || g.est !== 'va') return; if (f < 0) { if (k < g.k - .5 || (alt && g.k < .5 && k >= .5)) guiUna(); g.k = k; } else { if (g.fa === 2 && f !== 2) guiUna(); g.fa = f; } };
  M3D.pausar(g.el, false); if (g.T) g.tm = setInterval(() => { if (GU !== g || g.est !== 'va') return; if (!g.el.isConnected) { guiCierra(); return; } const s = Math.floor((Date.now() - g.t0) / 1000); if (s === g.n) return; g.n = Math.min(s, g.meta); const q = g.meta - g.n; if (q <= 0) { guiAcaba(); return; } if (q <= 3) guiDi(String(q)); else if (q % 10 === 0) guiDi(`${q} segundos`); guiPinta(); }, 200);
}
function guiUna(){ const g = GU; g.n++; wupVib(20); if (g.n >= g.meta) { guiAcaba(); return; } guiDi(g.meta - g.n === 1 ? `${g.n}. La última.` : String(g.n)); if (S.set.guiv === false) wupBeep(740, .05); guiPinta(); }
function guiAcaba(){ const g = GU; g.est = 'fin'; clearInterval(g.tm); const a = M3D.activo(); if (a && a.o === g.o) a.o.fase = g.f0; setTimeout(() => { if (GU === g && g.est === 'fin') M3D.pausar(g.el, true); }, 250); wupBeep(1320, .22, 2); wupVib([80, 60, 160]); guiDi(g.n ? (g.T ? 'Tiempo. Serie hecha.' : `${g.n}. Serie hecha.`) : 'Serie terminada.'); guiPinta(); }
A.guiFin = () => guiAcaba(); A.guiOtra = () => { GU.est = 'lista'; GU.n = 0; M3D.pausar(GU.el, false); guiPinta(); };
A.guiAp = () => { const g = GU, q = guiSerie(g.id); if (!q) return; const n = g.n; q.s[g.T ? 's' : 'r'] = String(n); guiCierra(); m3Gran(null); closeAll(); saveED(); rerenderEx(q.i); A.setDone({dataset: {ei: q.i, si: q.si}}); };
IC.mudo = '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>';

/* ===== corregir entrenos pasados y cerrar solo el que se queda abierto ===== */
IC.lapiz = '<path d="m14.5 5.5 4 4L8.5 19.5 4 20l.5-4.5z"/><path d="m12.5 7.5 4 4"/>';
/* al editar, «Anterior» es lo que hacías antes de ese día, no lo de después */
const antesDe = (id, w) => { const s = exSessions(id, w.id), a = s.find(x => x.w.start < w.start) || s[s.length - 1]; return a ? a.e.sets : []; };
/* una serie nueva en un entreno ya hecho sale con lo de la última vez, para corregirla en vez de escribirla */
function rellena(e){ if (!ED || ED.mode !== 'edit') return e; e.sets.forEach((s, i) => { for (const [f] of colsOf(e)) if (f !== 'rx' && (s[f] == null || s[f] === '')) { const v = phVal(e, i, f); if (v !== '') s[f] = v; } s.done = true; }); return e; }
const edFoto = w => JSON.stringify([w.n, w.start, w.end, w.no || '', w.ex.map(e => [e.id, e.sn || 0, e.sets.map(s => [s.t, s.kg ?? '', s.r ?? '', s.rx ?? '', s.s ?? '', s.min ?? '', s.km ?? ''].map(String))])]);
wEdit = id => {
  const src = W[id]; if (!src) return; const w = clone(src);
  for (const e of w.ex) for (const s of e.sets) { for (const [f] of COLS[exType(e.id)]) if (s[f] != null) s[f] = ins(s[f]); s.done = true; }
  abreEd(w);
};
function abreEd(w, nuevo){ ED = {mode: 'edit', w, prev: {}, nuevo: !!nuevo}; ED.f0 = nuevo ? '' : edFoto(w); closeAll(); openWk(); }
/* apuntar un entreno de otro día: con una de tus rutinas o vacío */
function otroDia(d){
  const dia = d || addD(ds(), -1), L = routinesV(), haz = r => {
    const f = pd(dia); f.setHours(18, 0, 0, 0); const w = {id: uid(), n: r ? r.n : 'Entreno', start: Math.min(f.getTime(), Date.now() - 36e5), rid: r ? r.id : null, ex: []}; w.end = w.start + (r ? estMin(r) : 60) * 6e4;
    abreEd(w, 1); if (r) { w.ex = r.ex.filter(e => exGet(e.id)).map(e => conSn(e, rellena(newEx(e.id, e.sets, e.reps, e.rest)))); renderWk(); toast('Va con los pesos de la última vez: corrige lo que cambiara'); } else pickForWk();
  };
  menu(`Entreno ${/^(hoy|ayer)/i.test(fday(dia)) ? 'de ' + fday(dia).toLowerCase() : 'del ' + fday(dia).toLowerCase()}`, [...L.slice(0, 8).map(r => ({l: r.n, ic: 'dumb', fn: () => haz(r)})), {l: 'Vacío: añado yo los ejercicios', ic: 'plus', fn: () => haz(null)}]);
}
A.otroDia = t => otroDia(t.dataset.d);
A.wEditId = t => wEdit(t.dataset.id);
/* los días de «Esta semana» se pueden tocar */
A.diaEnt = t => { const d = t.dataset.d, L = wlist().filter(w => ds(new Date(w.start)) === d); if (!L.length) { otroDia(d); return; } if (L.length === 1) wViewSheet(L[0].id); else menu(cap(fday(d).toLowerCase()), L.map(w => ({l: `${w.n} · ${hhmm(w.start)}`, ic: 'dumb', fn: () => wViewSheet(w.id)}))); };
const edSale = () => { ED = LIVE.w ? {mode: 'live', w: LIVE.w, prev: {}} : null; closeWk(); render(); };
const wMin0 = A.wMin; A.wMin = async () => {
  if (!ED || ED.mode !== 'edit') { wMin0(); return; }
  if ((ED.nuevo ? ED.w.ex.length : ED.f0 !== edFoto(ED.w)) && !await ask({t: '¿Salir sin guardar?', m: 'Se perderán los cambios que has hecho en este entreno.', ok: 'Salir sin guardar', danger: true})) return; edSale();
};
/* récords de un entreno, comparados con lo que habías hecho hasta ese día */
function prRe(w){
  for (const e of w.ex) {
    const t = exType(e.id); if (!['w', 'bw', 't'].includes(t)) continue; const b = {e1: 0, kg: 0, r: 0, s: 0, n: 0};
    for (const x of exSessions(e.id, w.id)) { if (x.w.start >= w.start) continue; b.n++; for (const s of x.e.sets) if (s.t !== 'w') { b.e1 = Math.max(b.e1, e1(+s.kg || 0, +s.r || 0)); b.kg = Math.max(b.kg, +s.kg || 0); b.r = Math.max(b.r, +s.r || 0); b.s = Math.max(b.s, +s.s || 0); } }
    for (const s of e.sets) { delete s.pr; if (s.t === 'w' || !b.n) continue; const kg = +s.kg || 0, r = +s.r || 0, v = e1(kg, r);
      if (t === 't' ? (+s.s || 0) > b.s : t === 'bw' ? r > b.r || (kg > b.kg + .01 && r >= 1) : v > b.e1 + .05 || (kg > b.kg + .01 && r >= 1)) s.pr = 1;
      b.e1 = Math.max(b.e1, v); b.kg = Math.max(b.kg, kg); b.r = Math.max(b.r, r); b.s = Math.max(b.s, +s.s || 0); }
  } return w;
}
A.wSaveEdit = async () => {
  const nuevo = ED.nuevo, malas = ED.w.ex.reduce((a, e) => a + e.sets.filter(s => !validSet(s, exType(e.id))).length, 0), fin = finalize(ED.w);
  if (!fin.ex.length) { toast('Rellena al menos una serie para guardarlo'); return; }
  if (malas && !await ask({t: '¿Guardar el entreno?', m: `Hay ${plural(malas, 'serie')} sin peso o sin repeticiones. No se ${malas === 1 ? 'guardará' : 'guardarán'}.`, ok: 'Guardar'})) return;
  fin.end = Math.max(fin.start + 6e4, ED.w.end || fin.start + 36e5); if (W[fin.id] && W[fin.id].ac) fin.ac = W[fin.id].ac; prRe(fin); saveW(fin); updCur(fin); try { rkAfter(); } catch (e) { /* sin peso corporal */ }
  edSale(); toast(nuevo ? 'Entreno guardado' : 'Entreno actualizado');
};
/* ----- cierre automático ----- */
const AC_OP = [[45, '45 minutos'], [60, '1 hora'], [90, '1 hora y media'], [120, '2 horas'], [0, 'No cerrarlo']];
const acMin = () => S.set.acierra == null ? 60 : +S.set.acierra || 0;
const acUlt = w => Math.max(+w.la || (w === LIVE.w ? LIVE.u : 0) || 0, w.start || 0);
const acToca = () => { const m = acMin(), w = LIVE.w; return !!(m && w && Date.now() - acUlt(w) > m * 6e4); };
const acFilas = () => `<label class="row">Si olvido terminar un entreno, cerrarlo tras<select class="in" data-f="sAc">${AC_OP.map(([v, l]) => `<option value="${v}"${acMin() === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`;
FC.sAc = t => { S.set.acierra = +t.value; touchS(); };
/* guarda lo marcado y también lo escrito sin marcar; la hora de fin es la del último cambio */
function acCierra(){
  const w = LIVE.w; if (!w) return null; const la = acUlt(w), fuera = () => { LIVE.w = null; LIVE.rest = null; beepOff(); touchLive(300); if (ED && ED.mode === 'live') { ED = null; closeWk(); } wakeOff(); };
  if (W[w.id] && !w.sigue) { fuera(); render(); return null; }
  const c = clone(w); for (const e of c.ex) for (const s of e.sets) if (!s.done && validSet(s, exType(e.id))) s.done = true;
  const fin = finalize(c); fin.end = Math.max(fin.start + 6e4, la); fin.ac = 1; fuera();
  if (!fin.ex.length) { render(); toast('He cerrado un entreno abierto que no tenía series'); return null; }
  LIVE.prev = w; prRe(fin); saveW(fin); updCur(fin); try { rkAfter(); } catch (e) { /* sin peso corporal */ } touchLive(300); render(); acAviso(fin.id); return fin;
}
function acAviso(id){
  const w = W[id]; if (!w) return;
  openSheet({kind: 'acz', id, render: () => ({h: `<div class="shtt"><h2>He guardado tu entreno</h2><p class="muted small">Se había quedado abierto</p></div>${xBtn}`,
    b: `<p>Llevabas más de ${esc((AC_OP.find(x => x[0] === acMin()) || [0, 'una hora'])[1])} sin apuntar nada, así que lo he terminado con la hora de tu última serie.</p>${wCard(w)}<button class="btn ghost wide" data-a="acSigue">No había terminado: seguir con él</button>`,
    f: `<button class="btn sec" data-a="acEdita">${ic('lapiz')} Editar</button><button class="btn pri" data-a="shClose">Vale</button>`})});
}
A.acEdita = (t, ev, o) => wEdit(o.id);
A.acSigue = (t, ev, o) => { const w = LIVE.prev && LIVE.prev.id === o.id ? LIVE.prev : null; if (!w || LIVE.w) { toast('Ya no se puede reabrir, pero puedes editarlo'); return; } w.sigue = 1; w.la = Date.now(); LIVE.w = w; LIVE.prev = null; ED = {mode: 'live', w, prev: {}}; closeAll(); touchLive(300); openWk(); wakeOn(); render(); };
const acMira = () => { if (acToca() && !SH.some(x => x.kind === 'acz')) acCierra(); };
setInterval(() => { if (!document.hidden) acMira(); }, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(() => { if (!SYNC.ok || Date.now() - SYNC.at < 60000) acMira(); }, 1200); });
SECTIONS.push({t: 'Editar un entreno anterior', k: 'editar corregir modificar entreno ayer pasado olvidado ejercicio historial dia anterior', ic: 'lapiz', fn: () => { go('progreso'); jumpTo('hist'); }});
SECTIONS.push({t: 'Apuntar un entreno de otro día', k: 'apuntar añadir entreno ayer pasado olvidado otro dia', ic: 'lapiz', fn: () => otroDia()});

/* ===== añadir una receta desde una captura o un texto copiado =====
   Todo se entiende dentro del móvil: la captura no se envía a ningún sitio. */
/* ingredientes tal como se escriben en las recetas → alimento de la base (en crudo) */
const RXK = {}, rxKey = s => txStem(s).split(' ').filter(t => !TXV.has(t) && t !== 'e' && t !== 'o').join(' ');
`c01=pollo|pechuga|pechuga de pollo|filete de pollo|solomillo de pollo|tira de pollo|chicken|chicken breast
c23=pollo picado|carne picada de pollo|carne de pollo picada|ground chicken
c03=muslo|muslo de pollo|contramuslo|contramuslo de pollo|jamoncito|jamoncito de pollo|chicken thigh
c04=alita|alita de pollo|pollo entero|pollo asado
c05=pavo|pechuga de pavo|filete de pavo|turkey|turkey breast
c22=pavo picado|carne picada de pavo|ground turkey
c06=pavo en loncha|fiambre de pavo|loncha de pavo
c15=carne picada|carne picada de ternera|carne de ternera picada|ternera picada|carne molida|carne molida de res|vacuno picado|ground beef|minced beef|beef mince
c30=carne picada mixta|carne picada de cerdo|carne de cerdo picada|carne mixta|cerdo picado
c14=ternera|filete de ternera|carne de ternera|carne de res|carne para guisar|carne|beef|steak
c16=burger meat|hamburguesa de ternera
c18=solomillo|solomillo de cerdo
c17=lomo|lomo de cerdo|cinta de lomo|cerdo|carne de cerdo|magro|magro de cerdo|pork
c20=costilla|costilla de cerdo|costillar
c13=bacon|beicon|tocino|tira de bacon
c29=panceta|guanciale
c08=jamon|jamon serrano|taquito de jamon|jamon curado
c07=jamon york|jamon cocido|jamon dulce|york|ham
c32=longaniza|longaniza fresca|butifarra|chistorra|salchicha fresca
c33=lomo adobado|cinta de lomo adobada
c34=aguja|cabeza de lomo|aguja de cerdo
c36=pate|c38=albondiga|c39=mortadela
c10=chorizo|c12=salchicha|salchicha frankfurt|c31=sobrasada|x43=morcilla|c21=conejo|c26=cordero|chuleta de cordero|c28=presa|pluma
p01=salmon|lomo de salmon|filete de salmon|salmon fresco
p14=salmon ahumado|smoked salmon
p02=merluza|filete de merluza|pescado blanco|pescado|white fish
p03=bacalao|lomo de bacalao|bacalao desalado|cod
p04=lubina|dorada
p06=atun|lata de atun|atun al natural|atun en lata|atun en conserva|atun escurrido|bonito|tuna|canned tuna
p07=atun en aceite|atun en aceite de oliva
p05=atun fresco|lomo de atun
p23=gamba|langostino|gambon|camaron|gamba pelada|langostino crudo|gamba cruda|shrimp|prawn
p10=gamba cocida|langostino cocido
p25=varita de merluza|palito de merluza
p11=mejillon|p24=almeja|chirla|p13=calamar|anilla de calamar|chipiron|p17=sepia|p12=pulpo|p18=rape|p20=anchoa|p09=caballa|p08=sardina en aceite|p21=sardina|p15=surimi|palito de cangrejo
h01=huevo|huevo entero|huevo mediano|huevo grande|huevo batido|huevo cocido|huevo duro|egg|large egg|whole egg
h02=clara|clara de huevo|egg white
h03=yema|yema de huevo|egg yolk
l02=leche|leche semi|leche semidesnatada|leche sin lactosa|milk
l01=leche entera|whole milk
l03=leche desnatada|skimmed milk|skim milk
b13=leche de almendra|bebida de almendra|almond milk
l05=leche de avena|bebida de avena|leche vegetal|bebida vegetal|oat milk|plant milk
l04=leche de soja|bebida de soja|soy milk
o12=leche de coco|crema de coco|coconut milk|coconut cream
l22=nata|nata para cocinar|nata liquida|crema de leche|crema para cocinar|cream|cooking cream
l34=nata para montar|nata montada|heavy cream|whipping cream
l35=leche condensada|condensed milk
l36=leche evaporada|evaporated milk
l37=mascarpone|queso mascarpone
l20=queso rallado|queso en polvo|queso gratinado|queso para gratinar|queso para fundir|grated cheese|shredded cheese
l38=mozzarella rallada|queso mozzarella rallado|queso mozzarella
l18=mozzarella|mozzarella fresca|bola de mozzarella|burrata
l17=queso|queso semicurado|queso manchego|queso gouda|gouda|manchego|emmental|gruyere|cheese
l40=cheddar|queso cheddar|cheddar cheese|cheddar rallado
l16=queso curado
l19=queso en loncha|loncha de queso|queso de fundir|tranchete|queso havarti|cheese slice
l43=loncha de gouda|loncha de havarti|loncha de mozzarella
l42=yogur de soja|yogur vegetal|soy yogurt
l27=queso crema|queso de untar|queso para untar|queso philadelphia|philadelphia|cream cheese|crema de queso
l28=queso crema light|queso de untar light|queso crema ligero
l12=queso fresco batido|queso batido|queso batido desnatado
l13=queso fresco|queso de burgos|queso burgos
l25=parmesano|queso parmesano|queso parmesano rallado|grana padano|pecorino|pecorino romano|parmesan|parmesan cheese
l24=feta|queso feta|feta cheese
l29=queso de cabra|rulo de cabra|goat cheese
l15=requeson|ricotta|queso ricotta
l30=cottage|queso cottage|cottage cheese
l39=nata agria|crema agria|sour cream
l06=yogur|yogur natural|yogurt|yogurt natural
l07=yogur desnatado|yogur natural desnatado|yogur 0%
l08=yogur griego|yogurt griego|yogur griego natural|greek yogurt|greek yoghurt
l10=yogur proteico|yogur de proteina|yogur alto en proteina
l09=skyr|l26=kefir
o20=margarina
l21=mantequilla|ghee|butter
o01=aceite|aceite de oliva|aceite de oliva virgen|aceite de oliva virgen extra|aceite de oliva suave|aove|olive oil|extra virgin olive oil|oil
o02=aceite de girasol|aceite vegetal|aceite de sesamo|vegetable oil|sunflower oil|sesame oil
o17=aceite de coco|coconut oil
g01=arroz|arroz blanco|arroz basmati|arroz redondo|arroz largo|arroz bomba|arroz jazmin|rice|basmati rice|white rice
g02=arroz cocido|arroz ya cocido|cooked rice
g03=arroz integral|brown rice
g05=pasta|macarron|espagueti|espaguetti|spaghetti|tallarin|penne|fusilli|helice|fideo|linguine|rigatoni|placa de lasana|lamina de lasana|lasana|pasta seca|fideo de trigo
g51=noodle|fideo instantaneo|ramen|yakisoba
g50=ravioli|tortellini|pasta fresca rellena
g06=pasta cocida|g07=pasta integral|macarron integral|espagueti integral
g28=fideo de arroz|noodle de arroz|rice noodle|vermicelli
g08=avena|copo de avena|avena en copo|copo de avena fino|oat|rolled oat|oatmeal
g29=harina de avena|avena molida|avena en polvo|oat flour
g19=harina|harina de trigo|harina de fuerza|harina de reposteria|harina comun|harina blanca|flour|all purpose flour|plain flour
g32=harina integral|harina de trigo integral|harina de espelta|whole wheat flour
g42=harina de arroz|rice flour
g47=crema de arroz|harina de arroz precocida|cream of rice
n16=harina de almendra|almendra molida|almond flour|ground almond
e12=harina de garbanzo
g31=maicena|almidon de maiz|fecula de maiz|fecula de patata|cornstarch|corn starch|cornflour
g48=harina de maiz|harina de maiz precocida|harina pan|masarepa|corn flour
g30=pan rallado|panko|breadcrumb
g09=pan|barra de pan|pan blanco|baguette|chapata|pan rustico
g11=pan de molde|rebanada de pan de molde|bread
g12=pan de molde integral|g10=pan integral|tostada integral|pan tostado integral|whole wheat bread
g49=mollete|g52=regana|g53=cracker|g56=biscote|pan tostado
g35=pan de centeno|g26=pan de hamburguesa|pan de burger|burger bun
g46=brioche|pan brioche|pan de brioche
g24=tortilla de trigo|tortilla mexicana|tortilla integral|tortilla de trigo integral|fajita|tortita de trigo|wrap|tortilla|tortilla wrap
g25=tortilla de maiz|taco de maiz|corn tortilla
g33=pan de pita|pita|pan pita|g13=tortita de arroz|g14=tortita de maiz
g17=quinoa|quinua|g18=cuscus|couscous|cous cous|g27=bulgur
g34=noqui|gnocchi|g39=hojaldre|masa de hojaldre|masa brisa|masa quebrada|lamina de hojaldre
g40=masa de pizza|base de pizza|masa para pizza|g43=oblea de arroz|papel de arroz|lamina de papel de arroz|rice paper
g44=oblea de empanadilla|oblea para empanadilla|masa de empanadilla|g20=galleta|galleta maria|galleta digestive|biscuit
g37=granola|g38=muesli|g16=corn flake|copo de maiz|t08=nacho|totopo
t01=patata|papa|potato|t02=patata cocida|t03=boniato|batata|camote|sweet potato
t09=patata prefrita|patata gajo congelada
t10=salteado de patata
e02=lenteja cocida|lenteja de bote|bote de lenteja|e01=lenteja|lenteja pardina|lenteja seca|lentil
e14=lenteja roja|red lentil
e04=garbanzo|garbanzo cocido|bote de garbanzo|garbanzo de bote|chickpea|e03=garbanzo seco
e06=alubia|alubia cocida|alubia blanca|alubia roja|judia blanca|judia roja|judion|frijol|frijol negro|frijol rojo|bote de alubia|black bean|kidney bean|bean|e05=alubia seca
e07=guisante|guisante congelado|pea|e11=edamame|e08=soja texturizada|soja texturizada fina|e09=tofu|tofu firme|e13=tempeh|e10=hummus
f01=platano|platano maduro|banana|f02=manzana|apple|f03=naranja|orange|b06=zumo de naranja|orange juice|f04=mandarina
f05=fresa|fresa fresca|strawberry|strawberries|f24=fruto rojo|fruto del bosque|fruta del bosque|berry|berries|mixed berries
f06=arandano|blueberry|blueberries|f21=frambuesa|mora|raspberry|raspberries|f07=uva|grape|f08=kiwi|f09=pina|pineapple|f10=melon|f11=sandia
f12=pera|pear|f13=melocoton|durazno|peach|f14=mango|f15=cereza|cherry|cherries|f16=aguacate|palta|avocado|f17=datil|datil medjool|date|medjool date|f18=pasa|uva pasa|raisin
f20=limon|zumo de limon|jugo de limon|lima|zumo de lima|jugo de lima|lemon|lime|lemon juice|lime juice|f23=coco rallado|coco|desiccated coconut|shredded coconut|f22=granada|f25=orejon|f26=caqui|f27=higo|f28=ciruela|f29=papaya|f30=castana
v01=brocoli|broccoli|brecol|bimi|v02=espinaca|espinaca baby|kale|col rizada|spinach|v03=lechuga|mezclum|ensalada|brote verde|lettuce|v25=rucula|arugula|v32=canonigo
v04=tomate|tomate cherry|cherry tomato|tomate pera|tomate rama|tomate maduro|tomato|tomatoes|v17=tomate triturado|tomate natural triturado|tomate troceado|tomate en conserva|tomate pelado|passata|crushed tomato|canned tomato|tomate rallado
o05=tomate frito|salsa de tomate|salsa tomate|tomato sauce|o09=tomate concentrado|concentrado de tomate|pasta de tomate|tomato paste
v05=pepino|cucumber|v06=pimiento|pimiento rojo|pimiento amarillo|red pepper|bell pepper|red bell pepper|v07=pimiento verde|pimiento italiano|green pepper|v34=pimiento del piquillo|piquillo|pimiento asado
v08=cebolla|cebolla morada|cebolla roja|cebolla dulce|cebolla blanca|cebolleta|cebolla tierna|chalota|onion|red onion|spring onion|shallot
v22=ajo|diente de ajo|garlic|garlic clove|v23=puerro|leek|v09=zanahoria|carrot|v10=calabacin|zucchini|courgette|v13=berenjena|eggplant|aubergine
v11=champinon|champi|portobello|mushroom|v31=seta|shiitake|boletus|v12=judia verde|green bean|v14=coliflor|cauliflower|v15=esparrago|esparrago verde|esparrago triguero|triguero|asparagus|v33=esparrago blanco
v16=maiz|maiz dulce|lata de maiz|corn|sweetcorn|v19=aceituna|oliva|aceituna negra|oliva negra|olive|v24=calabaza|pumpkin|v36=col china|pak choi|bok choy
v37=menestra|verdura congelada|verdura para saltear|mezcla de verdura
v26=repollo|col|col lombarda|lombarda|cabbage|v27=remolacha|v28=apio|rama de apio|celery|v29=alcachofa|v30=pepinillo|alcaparra|v35=acelga
n01=almendra|almond|n02=nuez|nuec|nuez pecana|pinon|walnut|n03=cacahuete|mani|peanut|n05=pistacho|n06=anacardo|cashew|n14=avellana|hazelnut|n09=fruto seco
n04=crema de cacahuete|mantequilla de cacahuete|mantequilla de mani|crema de mani|peanut butter|n15=crema de almendra|mantequilla de almendra|crema de anacardo|almond butter
n07=chia|semilla de chia|chia seed|n10=sesamo|semilla de sesamo|ajonjoli|sesame seed|n11=semilla de calabaza|pipa de calabaza|n08=pipa de girasol|semilla de girasol|n12=lino|semilla de lino|n13=tahini|tahin
o03=mayonesa|mayo|mayonnaise|o04=ketchup|catsup|o06=salsa de soja|soja|salsa soja|tamari|soy sauce|o07=vinagre|vinagre de manzana|vinagre de arroz|vinagre de vino|vinagre de jerez|vinegar|o11=vinagre balsamico|vinagre de modena|crema balsamica|crema de vinagre balsamico
o08=mostaza|mostaza dijon|mostaza de dijon|mustard|o10=pesto|salsa pesto|o15=salsa barbacoa|barbacoa|salsa bbq|o18=salsa teriyaki|teriyaki|o21=salsa bolonesa|o19=sriracha|salsa sriracha|salsa picante|tabasco|sambal|hot sauce|o14=alioli|o16=guacamole
o13=caldo|caldo de pollo|caldo de verdura|caldo de carne|caldo de pescado|fumet|broth|chicken broth|stock|b17=vino blanco|white wine|b12=vino tinto|vino|b10=cerveza
d01=azucar|azucar moreno|azucar blanco|azucar glas|azucar glass|panela|sugar|brown sugar|powdered sugar|d02=miel|honey|d13=sirope|sirope de arce|sirope de agave|agave|jarabe de arce|maple syrup|agave syrup|sirope de datil
d11=chocolate|chocolate negro|chip de chocolate|pepita de chocolate|chocolate para fundir|chocolate fondant|chocolate 70%|dark chocolate|chocolate chip|d04=chocolate 85%|chocolate negro 85%|d05=chocolate con leche|milk chocolate|d12=chocolate blanco|white chocolate
d10=cacao|cacao puro|cacao en polvo|cacao puro en polvo|cacao desgrasado|cocoa|cocoa powder|d06=nutella|nocilla|crema de cacao|crema de avellana|d03=mermelada|jam|d15=gelatina|gelatina neutra|hoja de gelatina|lamina de gelatina|cola de pescado|d07=helado|d17=cookie de chocolate|galleta oreo|oreo
s01=proteina|proteina en polvo|proteina whey|whey|proteina de suero|proteina de vainilla|proteina de chocolate|proteina sabor vainilla|proteina sabor chocolate|proteina isolate|protein|protein powder|whey protein|vanilla protein|chocolate protein|s04=caseina|casein
d14=edulcorante|eritritol|stevia|estevia|sacarina|xilitol|endulzante|sweetener|erythritol|b01=cafe|cafe expreso|espresso|coffee|b04=coca cola|refresco de cola`.split(/[\n|]/).reduce((id, x) => { const i = x.search(/=(?=[a-z])/); if (/^[a-z]\d\d=/.test(x)) { id = x.slice(0, 3); x = x.slice(4); } else if (i > 0 && /^[a-z]\d\d$/.test(x.slice(0, i))) { id = x.slice(0, i); x = x.slice(i + 1); } RXK[rxKey(x)] = id; { const k = rxKey(x.replace(/e(?= |$)/g, 'es')); if (!RXK[k]) RXK[k] = id; } return id; }, '');
/* condimentos: se apuntan en «Despensa», no suman calorías */
const RXS = new Set('sal pimienta oregano perejil albahaca cilantro comino pimenton curcuma curry canela laurel tomillo romero levadura bicarbonato impulsor gasificante vainilla vainillina agua hielo especia hierba azafran colorante jengibre cayena guindilla eneldo menta hierbabuena cebollino clavo cardamomo anis hanout masala sazonador condimento chile chili aji salvia estragon mejorana cafeina aroma spray ralladura sumac zaatar umami mirin salt pepper oregan parsley basil cilantr coriander cumin paprika turmeric cinnamon thyme rosemary yeast baking vanilla water ice ginger seasoning spice dill mint chive nutmeg condiment especies'.split(' ').map(stem));
const RXS2 = new Set(['ajo polvo', 'cebolla polvo', 'ajo molido', 'ajo granulado', 'nuez moscada', 'esencia vainilla', 'extracto vainilla', 'pasta vainilla', 'aroma vainilla', 'vanilla extract', 'vanilla essence', 'lemon zest', 'baking powder', 'baking soda', 'garlic powder', 'onion powder', 'pastilla caldo', 'cubito caldo', 'aceite spray', 'piel limon', 'papel horno', 'salsa worcestershire', 'salsa perrin'].map(rxKey));
/* palabras que solo dicen cómo va cortado o cómo es: no cambian el alimento */
const RXM = /^(picad|trocead|cortad|rallad|pelad|lavad|fresc|madur|grand|pequen|median|hermos|entero?a?$|tierno?a?$|limpi|escurrid|desmigad|desmenuzad|laminad|fund|derretid|tamizad|batid|tostad|dorad|cocinad|congelad|descongelad|natural|ecologic|bio$|casero?a?$|extra|virgen|suave|fin[oa]$|grues|cort[oa]$|larg|normal|cualquier|gust|opcional|aprox|unid|dado|cubo|tira|tirita|rodaja|lamina|juliana|trozo|cuadradit|dadito|bruno|mitad|cuart|gajo|temperatura|ambiente|fri[oa]$|caliente|tibi|templad|dulc|sin$|piel|hueso|pepita|espina|semilla|lactosa|azucar|anadid|sabor|favorit|elegi|prefer|vuestr|tu$|tus$|bien$|muy$|recien|molid|granulad|desnatad|semidesnatad|light|0%|baj|s$|m$|l$|xl$|gras|magr|parte|poc|mas$|menos$|aproximad|chopped|diced|sliced|minced|fresh|large|small|medium|ripe|cooked|melted|optional|taste|boneless|skinless|unsalted|softened|frozen|ground|raw|of$|the$|a$|to$|for$|and$|para|servir|decorar|acompana|encim|topping|adornar|untar|freir|cocinar|hornear)/;
const RXU = {...TXU, oz: 28.35, onza: 28.35, onzas: 28.35, ounce: 28.35, ounces: 28.35, lb: 454, lbs: 454, libra: 454, libras: 454, pound: 454, mg: .001, dl: 100, mls: 1, grams: 1, gram: 1, kgs: 1000};
/* medidas: nombre normalizado → [clave, gramos si el alimento no trae la suya] */
const RXD = {}; 'cucharada:cucharada:12|cda:cucharada:12|cds:cucharada:12|cs:cucharada:12|c/s:cucharada:12|tbsp:cucharada:12|tablespoon:cucharada:12|cuchara:cucharada:12|cucharadita:cucharadita:5|cdta:cucharadita:5|cdita:cucharadita:5|cc:cucharadita:5|cp:cucharadita:5|c/c:cucharadita:5|c/p:cucharadita:5|tsp:cucharadita:5|teaspoon:cucharadita:5|taza:taza:0|cup:taza:0|vaso:vaso:200|vasito:vaso:100|pizca:pizca:1|pellizco:pizca:1|pinch:pizca:1|punado:punado:30|handful:punado:30|chorro:chorro:8|chorrito:chorro:6|chorreon:chorro:10|splash:chorro:8|diente:diente:4|clove:diente:4|lata:lata:0|can:lata:0|latita:lata:0|bote:bote:0|tarro:bote:0|frasco:bote:0|tin:lata:0|jar:bote:0|tarrina:tarrina:200|paquete:paquete:250|bolsa:bolsa:200|sobre:sobre:10|brick:brick:200|brik:brick:200|loncha:loncha:20|rebanada:rebanada:30|slice:rebanada:30|rodaja:rodaja:20|lamina:lamina:20|hoja:hoja:2|ramita:rama:2|rama:rama:2|manojo:manojo:80|filete:filete:125|lomo:lomo:125|pieza:pieza:0|unidad:pieza:0|unit:pieza:0|trozo:trozo:50|cazo:cacito:30|cacito:cacito:30|scoop:cacito:30|medida:cacito:30|bola:bola:125|onza:onza:10|nuez:nuez:10|copa:copa:120|bandeja:bandeja:400|stick:pieza:110'.split('|').forEach(x => { const [a, b, c] = x.split(':'); RXD[a] = [b, +c]; const q = stem(a + 's'); if (!RXD[q]) RXD[q] = RXD[a]; });
/* tazas y botes según lo que lleven dentro (g) */
const RXT = {g01: 190, g03: 190, g08: 90, g29: 110, g19: 125, g32: 125, g42: 150, n16: 100, d01: 200, g17: 170, g18: 180, g05: 90, l20: 100, l38: 100, v02: 30, v03: 40, d02: 340, d10: 90, l08: 245, n04: 250, g30: 110, f23: 80, e04: 165, e06: 170, e07: 145, s01: 100, d11: 170}, RXB = {e04: 250, e02: 250, e06: 250, v17: 390, o12: 400, v16: 140, o05: 350, p06: 56, p07: 56, p09: 80, l34: 200, l22: 200, o10: 190};
const RXCUP = {lacteo: 240, bebida: 240, fruta: 150, verdura: 120, fseco: 130, cereal: 150, legumbre: 180, carne: 140, pescado: 140, salsa: 240, aceite: 215, dulce: 160, suplemento: 100, tuberculo: 150};
/* tildes que se pierden al leer una imagen */
const RXTI = {}; 'limón brócoli fácil fáciles difícil plátano plátanos próximo cocción cocciones sartén jamón melón salmón atún calabacín pimentón champiñón champiñones piña niño niños año años pequeña pequeñas pequeño pequeños tamaño puñado puñados añade añadir añadimos añadiendo añadido añádelo añádela añades español española lasaña castaña caña mañana sofríe sofreír fríe freír azúcar maíz también más después además así según está están rápido rápida líquido líquida plástico práctico clásico cómodo días tía mínimo máximo último última microondas básico típico cítrico orgánico proteína proteínas calorías cúrcuma orégano cápsula tortícola estómago jengibre balsámico champán café té puré paté bisté chía sésamo cáscara pétalos dátil dátiles árbol fécula almíbar almidón tapón corazón ración razón algodón jabón montón rincón cartón colchón riñón piñón piñones melocotón esparrágo espárrago espárragos plátanitos cítricos vegetariano mézclalo mézclala remuévelo escúrrelo escúrrela escúrrelas escúrrelos déjalo déjala déjalos retíralo resérvalo resérvala resérvalos cuécelo cuécela cuécelos bátelo bátelos sírvelo sírvela córtalo córtala córtalos trocéalo trocéalos enfríalo tápalo hornéalo hornéalas dóralo dóralos dórala incorpóralo tritúralo tritúrala lávalo lávalos pélalo pélalas pícalo pícala sazónalo rellénalo enróllalo decóralo congélalo cocínalo pruébalo saltéalo saltéalos saltéala saltéalas rellénala rellénalos rellénalas espolvoréala añádelos sazónala tuéstalo tuéstalas derrítelo derrítela disuélvelo ciérralo dóblalo apágalo sácalo sácalos sácala ábrelo muévelo mézclalos mézclalas marínalo colócalo colócala colócalos estíralo pásalo échalo agrégalo ralla amásalo voltéalo voltéala voltéalas apártalo caliéntalo espolvoréalo salpiméntalo sofríelo sofríelas viértelo viértela inglés francés japonés estrés podéis tenéis queréis necesitarás obtendrás verás podrás quedará tendrás estará servirá cogéis hacéis cocéis añadís batís sacáis dejáis día fría frío fríos frías media vacía mantequilla sándwich sándwiches índice óptimo énfasis único única música héroe útil móvil fértil nórdica exótico'.split(' ').forEach(w => { RXTI[norm(w)] = w; }); for (const w of ['mas', 'media', 'esta', 'te', 'ralla', 'mantequilla', 'jengibre', 'microondas', 'vegetariano']) delete RXTI[w];
const RXEN = {salt: 'Sal', pepper: 'Pimienta', 'black pepper': 'Pimienta negra', cinnamon: 'Canela', vanilla: 'Vainilla', 'vanilla extract': 'Vainilla', 'baking powder': 'Levadura', 'baking soda': 'Bicarbonato', oregano: 'Orégano', paprika: 'Pimentón', cumin: 'Comino', water: 'Agua', 'garlic powder': 'Ajo en polvo', 'onion powder': 'Cebolla en polvo', parsley: 'Perejil', basil: 'Albahaca', ginger: 'Jengibre', turmeric: 'Cúrcuma', cilantro: 'Cilantro'};
const rxTildes = s => s.replace(/\b(minutos|min|poco|nada|algo|horas|unos|una vez|dos|tres) mas\b/gi, '$1 más').replace(/([a-záéíóúñ])[6](?=[a-záéíóúñ])/gi, '$1o').replace(/\bAfi?ad/g, 'Añad').replace(/\bafi?ad(?=[aei])/g, 'añad').replace(/[A-Za-zÁÉÍÓÚÑáéíóúñü]+/g, w => { const k = w.toLowerCase(); if (/[áéíóúñü]/.test(k)) return w; let v = RXTI[k] || (/[a-z]{2,}[cs]ion$/.test(k) ? k.slice(0, -2) + 'ón' : /[a-z]{3}ria$/.test(k) && RXTI[k] || ''); if (!v) return w; return w === w.toUpperCase() && w.length > 1 ? v.toUpperCase() : w[0] !== k[0] ? cap(v) : v; });
/* ----- texto → líneas limpias ----- */
const RXQ = {'¼': .25, '½': .5, '¾': .75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': .125};
function rxLimpia(s){
  return String(s || '').replace(/([0-9])\uFE0F?\u20E3/g, ' $1. ').replace(/🔟/g, ' 10. ').replace(/[\u200B-\u200F\u2060\uFE0F\u00AD]/g, '').replace(/\u00A0/g, ' ')
    .replace(/(\d)\s*([¼½¾⅓⅔⅛])/g, (m, a, b) => String(Math.round((+a + RXQ[b]) * 100) / 100)).replace(/[¼½¾⅓⅔⅛]/g, m => String(Math.round(RXQ[m] * 100) / 100)).replace(/\b(\d+)\s+y\s+(?:1\/2|media?o?)\b/gi, '$1.5').replace(/\b(\d+)\s+(\d)\/(\d)\b/g, (m, a, b, c) => +c ? String(Math.round((+a + b / c) * 100) / 100) : m).replace(/\b(\d)\s*\/\s*(\d)\b(?!\s*\/)/g, (m, a, b) => +b ? String(Math.round(a / b * 100) / 100) : m);
}
const RXBU = /^[\s\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\u200D]*(?:[-–—•·∙▪▫◦●○■□▢*»>→➡✓✔✅☑~+]|\.(?=\s)|\p{Extended_Pictographic})[\s\-–—•·▪*»>→~\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\u200D]*/u;
/* restos de la pantalla del móvil o de la red social */
const RXN = /^(\d{1,2}:\d{2}(\s*(am|pm))?|[45]g.*|\d{1,3}\s*%?|seguir|siguiendo|follow(ing)?|me gusta|responder|reply|compartir|share|guardar|save|comentar(ios)?|comments?|ver (los|las|todos|mas|más|traduccion|traducción|perfil).*|see (more|translation).*|hace \d+.*|\d+ ?(h|d|sem|min|w)$|publicaciones?|posts?|reels?|inicio|menu|menú|buscar|search|anuncio|publicidad|patrocinado|sponsored|suscr[ií]b.*|subscribe.*|<?\s*notas|editar|cancelar|listo|audio original.*|original audio.*|(les gusta|le gusta) a.*|liked by.*|[\d.,]+\s*(k|mil|m)?\s*(me gusta|likes?|comentarios?|visualizaciones|reproducciones|views|seguidores).*|www\..*|https?:\S+|imprimir( receta)?|saltar a.*|jump to.*|valoraci[oó]n.*|votos?.*|por [A-ZÁÉÍÓÚ]\w+$|copiar|pegar|traducir)$/i;
const RXHI = /^(?:lista (?:de|con) (?:los )?)?(ingredientes?|que necesitas|necesitas|necesitaras|vas a necesitar|que lleva|ingredients?|you will need|what you need|para (?:la|el|los|las) [a-z ]{3,28}|the [a-z]+)\b/, RXHP = /^(preparacion|elaboracion|instrucciones|pasos( a seguir)?|paso a paso|modo de preparacion|modo de hacer(lo)?|como (se )?(hace|hacer|prepara|preparar)(lo|la)?|procedimiento|metodo|preparalo|asi se hace|directions?|instructions?|method|steps?|how to make( it)?|preparation)\b/, RXHF = /^(informacion nutricional|valor(es)? nutricional(es)?|macros?|nutricion(al)?|nutrition(al)?( facts| info| information)?|nutrientes)\b/, RXHX = /^(notas?|consejos?|trucos?|tips?|conservacion|notes?|comentarios?|recetas? (relacionada|similar|parecida)s?|te puede interesar|guarda(lo|la|r)?\b|comparte|etiqueta|comenta|dale (a )?me gusta|sigueme|siguenos|si te (gusta|ha gustado))\b/;
/* macros que pone la propia receta */
function rxMac(s){
  const t = norm(s).replace(/(\d),(\d)/g, '$1.$2'), o = {}; let m = t.match(/(\d{2,4}(?:\.\d+)?)\s*(?:k?cal\b|calorias)/) || t.match(/(?:kcal|calorias|energia|cal)\s*:?\s*(\d{2,4}(?:\.\d+)?)/); if (m) o.k = +m[1];
  const NF = '(?:grasas?|gras|fats?|f)', N = {p: '(?:proteinas?|protes?|prot|protein|p)', c: '(?:hidratos(?: de carbono)?|carbohidratos|carbos?|carbs?|hc|ch|h|c)', f: '(?:grasas?|gras|fats?|g|f)'}, A = {}, B = {}; for (const k in N) { m = t.match(new RegExp(`(\\d{1,3}(?:\\.\\d+)?)\\s*(?:g|gr|gramos)?\\s*(?:de\\s+)?${k === 'f' ? NF : N[k]}\\b(?!\\s*de\\s+[a-z])`)); if (m) A[k] = +m[1]; m = t.match(new RegExp(`\\b${N[k]}\\s*[:=]?\\s*(\\d{1,3}(?:\\.\\d+)?)\\s*(?:g|gr)?\\b`)); if (m) B[k] = +m[1]; }
  if (A.f == null && (m = t.match(/\d\s*p\b.*\d\s*[ch]\b.*?(\d+(?:\.\d+)?)\s*g\b/))) A.f = +m[1]; const na = Object.keys(A).length, nb = Object.keys(B).length, q = na > nb || (na === nb && t.search(/\d/) < t.search(/prot|hidrat|carb|gras|fat|\bp\b/)) ? A : B; return Object.assign(o, q);
}
const rxEsMac = l => { const t = norm(l); if (/polvo|whey|scoop|cazo|cacito|sabor|aislad|isolate|powder/.test(t)) return false; if (/\d\s*k?cal\b|\d\s*calorias|\b(kcal|calorias)\s*:?\s*\d/.test(t)) return true; const n = (t.match(/prote|hidrat|carb|gras[ao]|\bfat|fibra|azucares/g) || []).length; return (n >= 2 && /\d/.test(t)) || /^(proteinas?|hidratos|carbohidratos|grasas?|fibra|carbs|protein|fat)( de carbono)?\s*:\s*\d/.test(t) || /^\d+(\.\d+)?\s*g?\s*(de\s+)?(proteinas|hidratos|carbohidratos|grasas?|carbs|fat|fibra)$/.test(t); };
const RXRA = /(\d+)(?:\s*(?:-|a|o|–)\s*\d+)?\s*(raciones|racion|porciones|porcion|personas|persona|comensales|servings?|people|pax)\b|(?:para|serves|sirve para|rinde(?: para)?|raciones|porciones|comensales|servings?|personas)\s*:?\s*(?:unas?\s+)?(\d+)\b|para (un|una|dos|tres|cuatro|cinco|seis|ocho|diez)\b(?: (?:persona|racion|comensal|porcion))?/, RXRU = /(?:salen|para|hace|rinde|makes|unas)\s*(?:unas\s*|unos\s*)?(\d+)\s*(unidades|galletas|cookies|tortitas|pancakes|muffins|magdalenas|croquetas|albondigas|bolitas|barritas|brownies|trozos|porciones|hamburguesas|tacos|rollitos|empanadillas)/;
const rxRac = t => { let m = t.match(RXRU); if (m) return +m[1]; m = t.match(RXRA); if (!m) return 0; const v = +(m[1] || m[3]) || TXN[m[4]] || 0; return v > 0 && v <= 40 ? Math.round(v) : 0; };
const rxMin = t => { const h = t.match(/(\d+(?:[.,]\d+)?)\s*(?:h|hr|hrs|horas?|hours?)\b(?:\s*(?:y\s*)?(\d+)\s*(?:min|m\b|'))?/), m = t.match(/(\d+)(?:\s*(?:-|a|–)\s*(\d+))?\s*(?:min|minutos|mins|minutes|')(?![a-z])/); const v = h ? parseFloat(h[1].replace(',', '.')) * 60 + (+h[2] || 0) : m ? +(m[2] || m[1]) : 0; return v > 0 && v < 1500 ? Math.round(v) : 0; };
/* ----- un ingrediente ----- */
function rxFood(nom, g){
  const all = txStem(nom.replace(/[,;:!?"«»*]/g, ' ')).split(' ').filter(t => t && !TXV.has(t) && t !== 'e' && t !== 'o' && !/^[\d.,/-]+$/.test(t)); if (!all.length) return null; const tk = all.slice(0, 7), full = tk.join(' '), mio = S.foods.find(f => rxKey(f.n) === full) || (tk.length > 1 && S.foods.find(f => { const n = rxKey(f.n); return tk.every(t => n.includes(t)); })); if (mio) return {f: mio, ok: 1};
  const cab = tk.findIndex(t => !RXM.test(t) || RXK[t]); let sec = tk[0] === 'ralladura' || tk[0] === 'esencia' || tk[0] === 'extracto' ? 1 : 0; for (let i = 0; i < tk.length - 1; i++) if (RXS2.has(tk[i] + ' ' + tk[i + 1])) sec = 1;
  if (sec || (cab >= 0 && RXS.has(tk[cab]) && !RXK[tk.slice(cab, cab + 2).join(' ')])) return {sec: 1};
  for (let n = Math.min(4, tk.length); n >= 1; n--) for (let i = 0; i + n <= tk.length; i++) { const q = tk.slice(i, i + n), id = RXK[q.join(' ')]; if (!id || !FOODM[id]) continue; const resto = tk.filter((t, j) => (j < i || j >= i + n) && !RXM.test(t) && !RXS.has(t) && !/^(lomo|filet|medallon|suprema|centro|tajada|loncha|anilla|cola|copo|polvo|bote|lata|conserva|remojo|agua|aceite|cocid|crud|sec[oa]|horno|plancha)/.test(t)); return {f: FOODM[id], ok: !resto.length || (i <= Math.max(0, cab) && n > 1) ? 1 : 0}; }
  for (let n = Math.min(3, tk.length); n >= 1; n--) { const a = TXA[tk.slice(0, n).join(' ')] || TXA[tk.slice(cab < 0 ? 0 : cab, (cab < 0 ? 0 : cab) + n).join(' ')]; if (a) return {f: FOODM[a[0].split('/')[0]], ok: n === tk.length ? 1 : 0}; }
  const lim = tk.filter(t => !RXM.test(t)), r = lim.length ? foodSearch(lim.join(' ')) : []; if (r.length) return {f: r[0], ok: 0}; const r2 = lim.length > 1 && lim[0].length > 3 ? foodSearch(lim[0]) : []; return r2.length ? {f: r2[0], ok: 0} : null;
}
function rxIng(raw){
  let s = raw.replace(RXBU, '').replace(/^\d+[.)]\s+(?=\d)/, '').replace(/(\d)\s*[xX×]\s*(?=\d+\s*(g|ml)\b)/, '$1 de ').replace(/(\d),(\d)/g, '$1.$2').replace(/\s+/g, ' ').trim(); if (!s) return null; const o = {o: s.slice(0, 90).replace(/\b0?\.5\b/g, '½').replace(/\b0?\.25\b/g, '¼').replace(/\b0?\.75\b/g, '¾').replace(/\b0?\.33\b/g, '⅓').replace(/\b0?\.67\b/g, '⅔').replace(/(\d)\.([5])\b/g, '$1½').replace(/(\d)\.(\d)/g, '$1,$2')};
  const au = /al gusto|to taste|c\/n|cantidad necesaria|opcional|optional/i.test(s); let g = null, n = null, med = null;
  /* gramos escritos en cualquier parte: «1 pechuga (200 g)» */
  const U = 'kg|kgs|kilos?|g|gr|grs|gramos?|grams?|ml|mls|cl|dl|l|litros?|oz|ounces?|onzas?|lbs?|libras?|pounds?', RG = new RegExp(`(\\d+(?:\\.\\d+)?)(?:\\s*(?:-|–|a|o)\\s*(\\d+(?:\\.\\d+)?))?\\s*(${U})\\b\\.?`, 'i'); let t = /chocolate/i.test(s) ? s.replace(/(\d)\s+%/g, '$1%') : s.replace(/(\d+(?:\.\d+)?)\s*%/g, ' '); let m = t.match(RG); if (m && norm(m[3]).startsWith('onza') && /chocolate/i.test(t)) m = null;
  if (m) { g = (m[2] ? (+m[1] + +m[2]) / 2 : +m[1]) * (RXU[norm(m[3])] || 1); const antes = t.slice(0, m.index), c = antes.match(/^\D{0,8}?(\d+(?:\.\d+)?|un|una|dos|tres|cuatro)\s+([a-záéíóúñ]+)/i); if (c && /\bde\s*(unos?\s*|unas?\s*)?$/i.test(antes)) { const k = +c[1] || TXN[norm(c[1])] || 1; if (k > 1) g *= k; } else if (/cada (un[oa]|lata)|c\/u/i.test(t.slice(m.index)) && c) g *= +c[1] || TXN[norm(c[1])] || 1; t = t.slice(0, m.index) + ' ' + t.slice(m.index + m[0].length); }
  t = t.replace(/\([^)]*\)?/g, ' ').replace(/[()[\]]/g, ' ').replace(/\s+/g, ' ').trim();
  let w = t.split(' ').filter(Boolean); const num1 = x => { const y = norm(x || '').replace(/[.,:]$/, ''); return /^\d+(\.\d+)?$/.test(y) ? +y : TXN[y] != null ? TXN[y] : null; };
  { const i = w.findIndex((x, j) => num1(x) != null && !(norm(x) === 'un' && 0) && (j < 4 || /^\d/.test(x))); if (i >= 0) { n = num1(w[i]); let j = i + 1; if (/^(-|–|a|o)$/.test(w[j] || '') && num1(w[j + 1]) != null) { n = (n + num1(w[j + 1])) / 2; j += 2; } else if (norm(w[j] || '') === 'y' && /^medi[oa]$/.test(norm(w[j + 1] || ''))) { n += .5; j += 2; } else if (/^medi[oa]$/.test(norm(w[j] || '')) && n >= 1) { n += .5; j++; } w = [...w.slice(0, i), ...w.slice(j)]; } else { const r = w.findIndex(x => /^\d+(\.\d+)?[-–]\d+(\.\d+)?$/.test(x)); if (r >= 0) { const [a, b] = w[r].split(/[-–]/); n = (+a + +b) / 2; w.splice(r, 1); } } }
  { const i = w.findIndex((x, j) => j < 3 && RXD[stem(norm(x).replace(/[.,]+$/, ''))] && !(j === 0 && w.length === 1)); if (i >= 0) { const k = stem(norm(w[i]).replace(/[.,]+$/, '')), junto = RXK[rxKey(w.slice(i).join(' '))] && /^(lomo|filete|nuez|lamina|hoja|bola|loncha|rebanada)$/.test(k); med = RXD[k]; if (!(junto && k === 'nuez')) w.splice(i, 1); else med = null; if (n == null) n = 1; } }
  let nom = w.join(' ').replace(/^(?:(?:de|del|la|el|los|las|of|the|a|an|sopera?s?|colmada?s?|rasa?s?|generos[oa]s?|buen[oa]?)\s+)+/i, '').trim(); const cm = nom.search(/,|\s[-–:]\s|:$/); if (cm > 2) nom = nom.slice(0, cm); nom = nom.replace(/\s*(?:al gusto|to taste|opcional|optional|c\/n|q\.?b\.?|cantidad necesaria|aprox(?:imadamente)?\.?|m[aá]s o menos)\s*\.?$/i, '').replace(/[.:;,]+$/, '').trim(); if (!nom || !/[a-záéíóúñ]{2}/i.test(nom)) return null; o.n = cap(nom.slice(0, 60));
  const r = rxFood(nom, g || 0); if (r && r.sec) return {...o, sec: 1}; if (!r) return {...o, f: '', g: g ? Math.round(g) : 0, d: 1}; const f = r.f; o.f = f.id; let duda = !r.ok;
  if (g == null) {
    if (n == null) { duda = duda || !au; g = f.cat === 'aceite' ? 10 : au ? Math.min(30, (f.un && f.un[0] && f.un[0][1]) || 20) : (f.un && f.un[0] && f.un[0][1]) || 50; if (au && scale(f, g).k > 40) duda = true; }
    else if (med && med[0] === 'taza') g = n * (RXT[f.id] || RXCUP[f.cat] || 150);
    else if (med && (med[0] === 'lata' || med[0] === 'bote')) { const u = (f.un || []).find(([l]) => /lata|bote/.test(l)); g = n * (RXB[f.id] || (u && u[1]) || 200); if (!RXB[f.id] && !u) duda = true; }
    else if (med && med[0] === 'cucharadita') { const u = (f.un || []).find(([l]) => /cucharadita/.test(l)), v = (f.un || []).find(([l]) => /^1 cucharada\b/.test(l)); g = n * (u ? u[1] : v ? v[1] / 3 : 5); }
    else if (med && med[0] === 'chorro') g = n * med[1];
    else if (med) g = txGr(f, {n, med: med[0], nom}) || n * (med[1] || 50); else { const G = (f.un || []); if (!G.length || /^ración|^puñado/.test(G[0][0])) duda = true; g = txGr(f, {n, nom: nom}); if (!(g > 0)) g = n * 100; }
    /* con «sopa» de cucharadas de harina, etc. la base ya trae su medida */
  }
  o.g = Math.max(.5, Math.round(g * 10) / 10); if (o.g > 3000) duda = true; if (duda) o.d = 1; return o;
}
/* una línea puede traer varios: «sal, pimienta y aceite», «2 claras + 1 huevo», «200 g de arroz y 100 g de maíz» */
function rxParte(l){
  let s = l.replace(RXBU, '').replace(/(\d),(\d)/g, '$1.$2').trim(); const pz = s.replace(/\([^)]*\)/g, m => m.replace(/[,+]/g, '\u0001').replace(/ y /g, '\u0002')); let L = pz.split(/\s\+\s|;\s*|\s\/\s(?=\d)/);
  L = L.flatMap(x => /,/.test(x) && (!/\d/.test(x) || (x.match(/,\s*(?:\d|un[oa]?\s|medi[oa]\s)/g) || []).length || (x.split(',').length > 2 && x.split(',').slice(1).some(q => /^\s*(\d|sal\b|pimienta|aceite)/i.test(q)))) ? x.split(/,\s*/) : [x]).flatMap(x => x.split(/\s+y\s+(?=(?:\d|un[oa]?\s|medi[oa]\s))/i));
  L = L.flatMap(x => { const p = x.split(/\s+(?:y|and|&)\s+/i); if (p.length < 2) return [x]; const sec = q => { const r = rxFood(q.replace(/^[\d.]+\s*\w*\s*/, '')); return r && r.sec; }; return !/\d/.test(x) || p.slice(1).every(sec) ? p : [x]; });
  return L.map(x => x.replace(/\u0001/g, ',').replace(/\u0002/g, ' y ').trim()).filter(x => /[a-záéíóúñ]{2}/i.test(x));
}
const RXVE = /\b(anad|agreg|mezcl|cort|coc(e|er|in)|cuec|hor?ne|calien|calent|bat(e|ir|imos)|sofri|sofre|dor(a|ar|amos)|pon(er|emos|ed)?|dej(a|ar|amos)|sirv|servi|tritur|remuev|remov|escurr|pel(a|ar)|pic(a|ar)|lav(a|ar)|incorpor|viert|verte|precal|amas|integr|echa|repos|enfri|saltea|retir|reserv|forma|cubr|add|mix|cook|bake|stir|heat|pour|serve|blend|chop|preheat|fry|boil|let)/;
const rxPareceIng = l => { const s = l.replace(RXBU, ''), t = norm(s); if (s.length > 85 || rxEsMac(l)) return 0; if (/^\d+(\.\d+)?(\s*[-–]\s*\d+(\.\d+)?)?\s*(g|gr|grs|gramos|kg|ml|cl|l|cdas?|cdtas?|cucharad|tazas?|latas?|dientes?|punad|cups?|tbsp|tsp|oz)\b/.test(t) || /^\d+(\.\d+)?(g|gr|kg|ml|cl)\b/.test(t) || /\b\d+(\.\d+)?\s*(g|gr|ml)\)?\.?$/.test(t)) return 2; if (/^(\d+(\.\d+)?|un|una|dos|tres|cuatro|medio|media)\s+[a-z]/.test(t) && s.split(' ').length <= 8 && !RXVE.test(t.split(' ').slice(1, 3).join(' '))) { const r = rxIng(s); return r && (r.f || r.sec) ? 2 : 0; } if (s.split(' ').length <= 6 && !RXVE.test(t)) { const r = rxFood(s); return r && (r.sec || r.ok) ? 1 : 0; } return 0; };
/* ----- texto completo → receta ----- */
function rxLee(ent, ocr){
  let L = (Array.isArray(ent) ? ent : rxLimpia(String(ent || '').slice(0, 12000)).split(/\r?\n/).map(t => ({t}))).map(l => ({...l, t: l.t.replace(/\s+/g, ' ').trim()})).filter(l => l.t);
  /* «Ingredientes: 200 g de arroz, 2 huevos…» en una sola línea, y todo pegado sin saltos */
  L = L.flatMap(l => { const p = l.t.split(/(?=\b(?:INGREDIENTES?|Ingredientes?|PREPARACI[OÓ]N|Preparaci[oó]n|ELABORACI[OÓ]N|Elaboraci[oó]n|INSTRUCCIONES|Instrucciones|PASOS|Ingredients|INGREDIENTS|Instructions|INSTRUCTIONS|Method|METHOD|Directions)\b\s*(?:\([^)]*\)\s*)?[:👇⬇])/u).filter(x => x.trim()); return p.length > 1 ? p.map(t => ({...l, t: t.trim()})) : [l]; });
  const R = {n: '', rac: 0, min: 0, ing: [], des: [], pas: [], mac: null, url: ''}; let z = 'cab', ultMac = -1; const cab = [], ing = [], pas = [], mac = [];
  const H = l => norm(l.t.replace(RXBU, '').replace(/^[^\p{L}\d]+/u, '').replace(/^\d+[.)]\s*/, '')).trim();
  const hayI = L.some(l => /^(?:lista de )?ingredient/.test(H(l))), hayP = L.some(l => RXHP.test(H(l)) && H(l).length < 60);
  const hs = L.map(l => l.h || 0).sort((a, b) => a - b), hm = hs[hs.length >> 1] || 0; let hdr = null;
  for (const l of L) {
    if (ocr && hdr && hdr.h > hm * 1.15 && Math.abs(l.h - hdr.h) < hdr.h * .2 && l.y - hdr.y < hdr.h * 4.4 && /^[a-záéíóúñ(]/.test(l.t)) { hdr = null; continue; } hdr = null;
    const h = H(l), cort = h.length < 48; const u = l.t.match(/https?:\/\/\S+/); if (u && !R.url) R.url = u[0]; if (!h || RXN.test(l.t.trim()) || /^[@#]\S+(\s+[@#]\S+)*$/.test(l.t.trim())) { if (/#\w+.*#\w+/.test(l.t) && z === 'pas') z = 'fin'; continue; } if (/#\w+/.test(l.t)) l.t = l.t.replace(/#[\p{L}\d_]+/gu, '').replace(/\s+/g, ' ').trim(); if (!l.t) continue;
    if (!R.rac) R.rac = rxRac(h.replace(/(\d),(\d)/g, '$1.$2')); if (z === 'cab' && !R.min && (h.length < 44 || /tiempo|total|listo|\||·/.test(h)) && !RXVE.test(h)) R.min = rxMin(h); else if (!R.min && /tiempo|total|listo en|\btime\b/.test(h)) R.min = rxMin(h);
    if (mac.length && ultMac === mac.length && /^(de )?(grasas?|hidratos|carbohidratos|proteinas?|fibra|fat|carbs|protein|kcal|por racion|por porcion)\b/.test(h) && h.length < 24) { mac[mac.length - 1] += ' ' + l.t; continue; } ultMac = -1;
    if (rxEsMac(l.t)) ultMac = mac.length + 1;
    if (rxEsMac(l.t) || (RXHF.test(h) && cort)) { mac.push(l.t); if (RXHF.test(h) && cort && !/\d/.test(h)) z = 'mac'; continue; } if (z === 'mac') { if (/^(proteina|hidratos|carbohidratos|grasa|fibra|azucar|sal|energia|sodio|kcal|calorias|saturad|protein|carbs|fat|fiber|sugar)/.test(h) && /\d/.test(h)) { mac.push(l.t); continue; } z = 'cab'; }
    const dos = l.t.indexOf(':'), resto = dos > 0 && dos < 46 ? l.t.slice(dos + 1).replace(/^[^\p{L}\d]+/u, '').trim() : '';
    if (RXHP.test(h) && (cort || resto)) { z = 'pas'; hdr = l; if (resto) pas.push({...l, t: resto}); continue; }
    if (RXHI.test(h) && !(z === 'cab' && !/^(?:lista (?:de|con) (?:los )?)?(ingredient|que nec|nec|vas a|que lleva|you|what)/.test(h) && hayI) && !(/^para /.test(h) && (z === 'pas' || h.split(' ').length > 6 || /\d/.test(h) || !/:$/.test(l.t.trim()) && !(z === 'ing')))) { z = 'ing'; hdr = l; if (resto && !/^\d+ (persona|racion|porcion|comensal)/.test(norm(resto))) ing.push({...l, t: resto}); continue; }
    if (RXHX.test(h) && (z === 'pas' || z === 'ing') && h.length < 90) { z = 'fin'; continue; } if (z === 'fin') continue;
    if (z === 'cab') { cab.push(l); continue; }
    if (z === 'ing') { if (/^\d+\s*[.)-]\s*[A-ZÁÉÍÓÚÑ]/.test(l.t) && RXVE.test(h) && !/^\d+[.)]\s*\d/.test(l.t)) { z = 'pas'; pas.push(l); continue; } if (!hayP && l.t.length > 40 && RXVE.test(h.split(' ').slice(0, 4).join(' ')) && !rxPareceIng(l.t)) { z = 'pas'; pas.push(l); continue; } ing.push(l); continue; }
    pas.push(l);
  }
  /* líneas partidas por el ancho de la pantalla: se unen solo si la palabra siguiente no cabía */
  const une = (A, esI) => { if (!ocr || !A.length) return A; const mx = Math.max(...A.map(l => l.x + l.w)), o = []; for (const l of A) { const p = o[o.length - 1], ini = RXBU.test(l.t) || (esI ? /^(\d|½|medi[oa]\s|una?\s|[A-ZÁÉÍÓÚÑ])/ : /^\d+\s*[.)]/).test(l.t), cw = p ? p.w0 / Math.max(6, p.n0) : 0; if (p && !ini && p.x0 + p.w0 + (l.t.split(' ')[0].length + .6) * cw > mx * .985 && l.y - p.y2 < Math.max(p.h, l.h) * 5) { p.t += ' ' + l.t; p.x0 = l.x; p.w0 = l.w; p.n0 = l.t.length; p.y2 = l.y; } else o.push({...l, y2: l.y, x0: l.x, w0: l.w, n0: l.t.length}); } return o; };
  /* sin el título «Ingredientes»: las líneas que parecen ingredientes */
  if (!ing.length) { const P = cab.map(l => rxPareceIng(l.t)), a = P.findIndex((x, i) => x === 2 || (x && P[i + 1])); if (a >= 0) { let b = a, f = 0; for (let i = a; i < cab.length; i++) { if (P[i]) { b = i; f = 0; } else if (++f > 2) break; } ing.push(...cab.slice(a, b + 1).filter((l, i) => P[a + i] || (l.t.length < 48 && RXBU.test(l.t)))); pas.unshift(...une(cab.slice(b + 1)).filter(l => l.t.length > 14 && (RXVE.test(norm(l.t)) || l.t.length > 40))); cab.length = a; } }
  const visto = new Set(); for (const l of une(ing, 1)) for (const p of rxParte(l.t)) { const x = rxIng(p); if (!x) continue; if (x.sec) { const q = RXEN[norm(x.n)] || x.n.replace(/^(un|una|unas|unos)\s+/i, ''), k = rxKey(q); if (!visto.has(k)) { visto.add(k); R.des.push(q); } } else if (R.ing.length < 40) { const y = x.f && R.ing.find(i => i.f === x.f && i.o === x.o); if (!y) R.ing.push(x); } }
  /* pasos */
  { const o = []; let tit = 0; for (const l of une(pas)) { let t = l.t.replace(RXBU, '').trim(); const m = t.match(/^(?:paso\s*)?(\d{1,2})\s*[.):\-ºª]*\s*(.*)$/i), num = m && +m[1] <= 25 && ((ocr && +m[1] === o.length + 1 && /^\d{1,2}\s+[A-ZÁÉÍÓÚÑ¿¡]/.test(t)) || /^(?:paso\s*)?\d{1,2}\s*[.):\-ºª]/i.test(t) || (!m[2] && t.length < 4)); if (num) { t = m[2]; o.push(t); tit = t.length > 2 && t.length < 36 && !/[.!:]$/.test(t); continue; } const u = o.length - 1; if (tit && u >= 0) { tit = 0; o[u] += ': ' + t; continue; } if (u >= 0 && (o[u] === '' || (ocr && !/[.!?:]$/.test(o[u]) && /^[a-záéíóúñ(,]/.test(t)))) o[u] = (o[u] + ' ' + t).trim(); else if (t.length > 2) o.push(t); }
    let q = o.map(t => cap(t.replace(/\s+/g, ' ').trim())).filter(t => t.length > 3); if (q.length <= 2 && q.join(' ').length > 90) { const fr = q.join(' ').match(/[^.!]+[.!]+|\S[^.!]*$/g) || q; q = []; for (const f of fr) { const t = f.trim(); if (!t) continue; if (q.length && q[q.length - 1].length < 26) q[q.length - 1] += ' ' + t; else q.push(t); } } R.pas = q.slice(0, 20).map(t => cap(t).slice(0, 420)); }
  /* título */
  { const maxX = ocr ? Math.max(...L.map(l => (l.x || 0) + (l.w || 0)), 1) : 0; const C = cab.filter(l => { const h = H(l); return /[a-z]{3}/.test(h) && !rxMin(h) && !/^(para \d|raciones|porciones|dificultad|tiempo|autor|por |guarda|sigueme|receta (completa|abajo)|total|preparacion|coccion|comida|cena|desayuno$|facil$|media$|aqui (tienes|os))/.test(h) && !/^@/.test(l.t) && !(rxRac(h) && h.length < 24); }); let b = C[0]; if (ocr && C.length > 1) { const hm = Math.max(...C.map(l => l.h)); b = C.find(l => l.h >= hm * .86) || b; }
    let t = b ? b.t : ''; const mt = t.match(/receta\s+(?:de la|de los|del|de)\s+(.{4,50}?)\s*(?:\s(?:es|que|esta|como)\s.*|[:.].*)?$/i); if (mt && !/^receta/i.test(t)) t = mt[1]; if (b && ocr) { let i = C.indexOf(b), n = 0; while (C[i + 1] && ++n < 3 && Math.abs(C[i + 1].h - b.h) < b.h * .22 && C[i + 1].y - C[i].y < b.h * 4.4 && (C[i].x + C[i].w > maxX * .7 || /^[a-záéíóúñ]/.test(C[i + 1].t) || Math.abs(C[i].x + C[i].w / 2 - C[i + 1].x - C[i + 1].w / 2) < b.h && C[i].h > 1.3 * (C[C.length - 1].h)) && rxPareceIng(C[i + 1].t) !== 2) { t += ' ' + C[++i].t; } }
    t = t.replace(/\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}\u200D]/gu, '').replace(/^[^\p{L}\d¿¡]+/u, '').replace(/^(?:receta\s*(?:de|:|para|del)?|recipe\s*:?|c[oó]mo (?:hacer|preparar))\s+/i, '').replace(/\s*[|·–-]\s*(?:receta|recetas|recipe)\b.*$/i, '').replace(/\s*\(?\s*(?:para|x)\s+\d+(?:\s+(?:personas|raciones|porciones))?\)?\s*$/i, '').replace(/\s+/g, ' ').trim(); if (t.length > 64) { const c = t.slice(0, 80).search(/[.!?:|]\s|,\s| - /); t = c > 8 ? t.slice(0, c) : t.slice(0, 64).replace(/\s+\S*$/, ''); } t = t.replace(/[.:,;\-–|]+$/, '').trim(); if (t && t === t.toUpperCase()) t = t.toLowerCase(); R.n = cap(t); }
  if (mac.length) { const m = rxMac(mac.join(' | ')); if (Object.keys(m).length) R.mac = m; } R.sinRac = !R.rac;
  return rxFin(R);
}
/* nombre, raciones, tipo de comida y dibujo */
const rxX = i => foodById(i.f);
function rxFin(R){
  const X = R.ing.filter(i => rxX(i)), tot = macSum(X.map(i => ({x: rxX(i), g: i.g}))); if (!R.rac) R.rac = clamp(Math.round(tot.k / 620) || 1, 1, 8);
  if (R.mac && R.mac.k && R.rac > 1 && tot.k) { const a = Math.abs(Math.log(R.mac.k / (tot.k / R.rac))), b = Math.abs(Math.log(R.mac.k / tot.k)); if (b < a - .3) { for (const k in R.mac) R.mac[k] = Math.round(R.mac[k] / R.rac * 10) / 10; } }
  const pr = X.slice().sort((a, b) => (scale(rxX(b), b.g).k + scale(rxX(b), b.g).p * 6) - (scale(rxX(a), a.g).k + scale(rxX(a), a.g).p * 6)).map(i => norm(rxX(i).n).split(/[ (]/).slice(0, 1).join('')); if (!R.n || R.n.length < 3) R.n = pr.length ? cap(`${norm(rxX(X[0]).n) ? rxX(X.slice().sort((a, b) => scale(rxX(b), b.g).p - scale(rxX(a), a.g).p)[0]).n.replace(/ \(.*\)/, '') : pr[0]}${X.length > 1 ? ' con ' + rxX(X.slice().sort((a, b) => b.g - a.g).find(i => i.f !== X.slice().sort((p, q) => scale(rxX(q), q.g).p - scale(rxX(p), p.g).p)[0].f) || X[0]).n.replace(/ \(.*\)/, '').toLowerCase() : ''}`) : 'Mi receta';
  const n = norm(R.n), dul = X.reduce((a, i) => a + (['dulce', 'fruta'].includes(rxX(i).cat) || ['g08', 'g29', 's01', 'g37'].includes(i.f) ? i.g : 0), 0) / (tot.g || 1), sal = X.some(i => ['carne', 'pescado', 'legumbre'].includes(rxX(i).cat));
  R.mo = /desayun|porridge|gachas|overnight|tostada|tortitas|pancake|gofre|waffle|crepe|granola/.test(n) ? 'D S' : /galleta|cookie|brownie|bizcocho|muffin|magdalena|tarta|helado|barrita|bolita|energy ball|batido|smoothie|postre|mousse|natilla|flan|donut|mug|pudin|cheesecake|churro|bowl proteico/.test(n) || (dul > .45 && !sal) ? (dul > .45 && X.some(i => ['g08', 'l08', 'l06', 'g37'].includes(i.f)) ? 'D S' : 'S') : 'C N';
  R.dib = rxDib(R, n); return R;
}
/* ingrediente → pieza del dibujo */
const RXP = {}; 'pollo=c01 c02 c23 c25;muslo=c03 c04 c37;pavo=c05 c06 c22;carne=c14 c15 c16 c24 c27 c30 c26 c35;lomo=c17 c18 c19 c20 c28 c33 c34;jamon=c07 c08 c09 c13 c29;albondiga=x66 c32 c38;pescado=p01 p02 p03 p04 p16 p18 p19;atun=p05 p06 p07;caballa=p08 p09 p20 p21;gamba=p10 p23 p11 p24;calamar=p13 p12 p17;huevo=h01;quesofundido=l20 l38 l17 l16 l19 l25 l40 l43;mozzarella=l18;feta=l24 l29 l13 l14;requeson=l15 l30 l27 l28 l37;yogursalsa=l39;arroz=g01 g02 g03 g04;pasta=g05 g06 g07 g34 g50;fideo=g28 g51;quinoa=g17 g27;cuscus=g18;avena=g08;yogur=l06 l07 l08 l09 l10 l12 l26;lenteja=e01 e02 e14;garbanzo=e03 e04;alubia=e05 e06;guisante=e07;edamame=e11;tofu=e09 e13;hummus=e10;fresa=f05;arandano=f06;frambuesa=f21 f24;platano=f01;kiwi=f08;mango=f14 f13 f09;manzana=f02;pera=f12;limon=f20;pasas=f18 f17;tomate=v04;pepino=v05;zanahoria=v09;pimiento=v06 v07 v34;cebolla=v08 v23;brocoli=v01 v14;hoja=v02 v03 v25 v32 v35;col=v26 v36;champi=v11 v31;esparrago=v15;judia=v12 v37;calabacin=v10;maiz=v16;calabaza=v24;berenjena=v13;patata=t01 t02 t09 t10;boniato=t03;aceituna=v19;salsa=v17 o05;almendra=n01;avellana=n14 n02 n06;cacahuete=n03 n04;chocolate=d11 d04 d05;coco=f23 o12;sesamo=n10;semilla=n11 n08 n12;chia=n07;miel=d02 d13;cacaobol=d10;leche=l01 l02 l03 l05 l04 b13'.split(';').forEach(x => { const [k, v] = x.split('='); v.split(' ').forEach(i => { RXP[i] = k; }); });
function rxDib(R, n){
  const P = []; const L = R.ing.filter(i => RXP[i.f]).sort((a, b) => b.g - a.g); for (const i of L) { const p = RXP[i.f]; if (!P.includes(p)) P.push(p); } if (!P.length) return ''; const q = (t, ...a) => t + '|' + [...new Set([...a, ...P].filter(Boolean))].slice(0, 5).join(','), no = (...x) => { for (const k of x) { const i = P.indexOf(k); if (i >= 0) P.splice(i, 1); } };
  if (/tortitas?|pancake|crepe|gofre|waffle/.test(n) && !/arroz|maiz/.test(n)) { no('avena', 'huevo', 'leche', 'yogur'); return q('plato', 'tortita'); } if (/tostada|toast/.test(n)) return q('plato', 'tostada'); if (/tortilla/.test(n) && P.includes('huevo')) { no('huevo'); return q('plato', 'tortilla'); } if (/revuelto/.test(n)) { no('huevo'); return q('sarten', 'revuelto'); }
  if (/hamburgues|burger/.test(n)) return `burger|${P.includes('lenteja') ? 'lenteja' : 'carne'},hoja,tomate`; if (/wrap|burrito|taco|fajita|quesadilla|kebab|pita/.test(n)) return q('wrap'); if (/pizza/.test(n)) { no('salsa', 'mozzarella', 'quesofundido'); return q('pizza', 'salsa', 'mozzarella'); }
  if (/galleta|cookie/.test(n)) return 'bandeja|galleta,' + (P.includes('chocolate') ? 'chocolate' : P[0]); if (/barrita/.test(n)) return 'bandeja|barrita,' + P[0]; if (/bolita|energy ball|trufa/.test(n)) return 'plato|bolita,coco,almendra'; if (/brownie|bizcocho|muffin|magdalena|mug|cake|coulant/.test(n)) return 'taza|bizcocho,chocolate'; if (/tarta|cheesecake/.test(n)) return `porcion|tartaqueso,${P.includes('frambuesa') ? 'frambuesa' : 'fresa'}`; if (/flan|pudin/.test(n)) return 'porcion|flan,canela'; if (/helado/.test(n)) return q('copa', 'helado'); if (/batido|smoothie|licuado/.test(n)) return q('vaso');
  if (/bolones/.test(n)) return 'plato|espagueti,bolonesa,hierba'; if (/chili/.test(n)) return 'olla|chili,alubia,maiz,hierba'; if (/gazpacho|salmorejo/.test(n)) return 'cuenco|gazpacho,pepino,pimiento'; if (/crema de|pure de|sopa|caldo/.test(n)) return q('cuenco', /calabaza|zanahoria/.test(n) ? 'cremacalabaza' : /sopa|caldo/.test(n) ? 'caldo' : 'cremaverde'); if (/espagueti|tallarin/.test(n)) { no('pasta'); return q('plato', 'espagueti'); }
  if (/guiso|estofad|potaje|cocido|olla|lenteja/.test(n) || ['lenteja', 'alubia', 'garbanzo'].includes(P[0])) { const b = P.find(x => ['lenteja', 'garbanzo', 'alubia'].includes(x)); if (b && !/ensalada/.test(n)) { no(b); return q('olla', b); } } if (/al horno|horno|bandeja|asad/.test(n)) return q('bandeja'); if (/sarten|salteado|wok/.test(n)) return q('sarten'); const base = P.find(x => ['arroz', 'pasta', 'quinoa', 'cuscus', 'fideo', 'yogur', 'avena', 'hummus'].includes(x)); if (base) { no(base); return q(/bowl|bol|poke|ensalada|yogur|avena|porridge/.test(n) || ['yogur', 'avena', 'hummus'].includes(base) ? 'bol' : 'plato', base); } return q(/bowl|bol\b|ensalada|poke/.test(n) ? 'bol' : 'plato');
}
/* ----- captura → líneas ----- */
/* palabras pegadas («BOWLPROTEICO»): se separan con el vocabulario de la app */
let RXVO = null; function rxSepara(t){
  return t.replace(/([a-z0-9])(?=[A-ZÁÉÍÓÚÑ]{9,})/g, '$1 ').replace(/(^|[^#\p{L}\d])([A-ZÁÉÍÓÚÑ]{9,}|[a-záéíóúñ]{16,})/gu, (m, a, w) => a + sep(w)); function sep(w){
    if (!RXVO) { RXVO = new Set('de del la el los las con sin y a al en para por mi tu bowl bol proteico proteica receta recetas saludable facil rapida rapido fit casero casera light tortitas tortita galletas galleta bizcocho brownie tarta batido ensalada crema sopa guiso horno sarten freidora aire airfryer relleno rellena rellenos estilo salsa desayuno comida cena snack postre minutos ingredientes proteina helado muffins magdalenas pizza hamburguesa hamburguesas burger wrap wraps tacos fajitas burrito lasana risotto porridge gachas overnight oats pancakes cookies mug cake cheesecake barritas bolitas energeticas calorias bajo bajas alto alta en'.split(' ')); const mete = s => norm(s).split(/[^a-z]+/).forEach(x => { if (x.length > 2) { RXVO.add(x); if (!x.endsWith('s')) RXVO.add(x + (/[aeiou]$/.test(x) ? 's' : 'es')); } }); FOODS.forEach(f => mete(f.n)); Object.keys(RXK).forEach(mete); }
    const k = norm(w), n = k.length; if (RXVO.has(k)) return w; const c = new Float64Array(n + 1).fill(1e9), v = new Int32Array(n + 1); c[0] = 0; for (let i = 0; i < n; i++) { if (c[i] > 1e8) continue; for (let l = 1; l <= 14 && i + l <= n; l++) { const s = k.slice(i, i + l), q = RXVO.has(s) ? .9 + (l < 3 ? .5 : 0) - l * .02 : 1.6 * l; if (c[i] + q < c[i + l]) { c[i + l] = c[i] + q; v[i + l] = i; } } } if (c[n] > n * .42) return w; const o = []; for (let i = n; i > 0; i = v[i]) o.unshift(w.slice(v[i], i)); return o.join(' '); }
}
function rxFilas(out){
  const B = out.filter(b => b.t.trim()).sort((a, b) => a.y - b.y), F = []; for (const b of B) { const f = F.find(f => Math.abs(f.y - b.y) < Math.min(f.h, b.h) * .62 && !f.b.some(q => Math.min(q.x + q.w, b.x + b.w) - Math.max(q.x, b.x) > Math.min(q.w, b.w) * .3)); if (f) { f.b.push(b); f.y = f.b.reduce((a, q) => a + q.y, 0) / f.b.length; f.h = Math.max(f.h, b.h); } else F.push({y: b.y, h: b.h, b: [b]}); }
  const R = F.sort((a, b) => a.y - b.y).map(f => { const q = f.b.sort((a, b) => a.x - b.x), t = q.map(b => b.t).join(' '); return {t: rxTildes(rxLimpia(rxSepara(t.replace(/(\d)[oO](?=\d|\s*(?:g|gr|ml|kg)\b)/g, '$10').replace(/\b[lI](?=\d)/g, '1').replace(/([a-záéíóúñ])6(?=[a-záéíóúñ])/gi, '$1o').replace(/([a-záéíóúñ)])(\d+\s*(?:g|gr|ml|kg)\b)/gi, '$1 $2').replace(/\s+(?:Seguir|Siguiendo|Follow|Following)\b\s*[.…·]*$/i, '').replace(/^[·.•*]\s*/, '· ').replace(/^(\d+)\s*[.,)](?=\S)/, '$1. ')))).trim(), x: q[0].x, y: f.y, h: f.h, w: q[q.length - 1].x + q[q.length - 1].w - q[0].x}; });
  /* el nombre de usuario se repite delante del texto en las redes */
  const us = R.filter(l => /^@?[a-z0-9._]{5,30}$/.test(l.t) && /[a-z0-9][._]+[a-z0-9]|[a-z]\d/.test(l.t)).map(l => l.t.replace(/[^a-z0-9]/g, '')); for (const l of R) for (const u of us) { const p = l.t.replace(/[^a-zA-Z0-9]/g, ''); if (p.length > u.length + 3 && p.toLowerCase().startsWith(u)) { let i = 0, n = 0; while (n < u.length && i < l.t.length) { if (/[a-zA-Z0-9]/.test(l.t[i])) n++; i++; } l.t = l.t.slice(i).trim(); } }
  return R.filter(l => l.t && !us.includes(l.t.replace(/[^a-z0-9]/g, '')));
}
let RXW = null, RXOFF = 0; const rxOff = () => { clearTimeout(RXOFF); if (RXW) { RXW.terminate(); RXW = null; } };
const rxOcr = (cv, av) => new Promise((ok, mal) => { clearTimeout(RXOFF); const w = RXW || (RXW = new Worker('lector-texto.js', {type: 'module'})), d = cv.getContext('2d', {willReadFrequently: true}).getImageData(0, 0, cv.width, cv.height); w.onmessage = e => { const r = e.data; if (r.t === 'carga' || r.t === 'lee') { if (av) av(r.t, r.p); } else if (r.t === 'error') { rxOff(); mal(new Error(r.e)); } else { RXOFF = setTimeout(rxOff, 45000); ok(r); } }; w.onerror = e => { rxOff(); mal(new Error('lector ' + (e.message || ''))); }; w.postMessage({t: 'lee', px: d.data.buffer, w: cv.width, h: cv.height}, [d.data.buffer]); });
async function rxCanvas(file){ const im = new Image(), u = URL.createObjectURL(file); try { im.src = u; await im.decode(); const w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, (h > w ? 1080 : 1500) / w, 5200 / h), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const q = c.getContext('2d', {willReadFrequently: true}); q.imageSmoothingQuality = 'high'; q.drawImage(im, 0, 0, c.width, c.height); return c; } finally { URL.revokeObjectURL(u); } }
/* varias capturas de la misma receta: se quita lo que se repite entre una y la siguiente */
function rxJunta(P){ let o = []; let y0 = 0; for (const L of P) { let k = 0; const a = o.map(l => rxKey(l.t)); if (a.length) for (let n = Math.min(L.length, a.length, 30); n >= 2; n--) { const c = L.slice(0, n + 4).map(l => rxKey(l.t)); for (let s = 0; s <= 4 && !k; s++) { const q = c.slice(s, s + n), f = a.slice(-n - 3); for (let t = 0; t <= 3; t++) if (q.length === n && f.slice(t, t + n).length === n && q.every((x, i) => x && x === f[t + i])) { o = o.slice(0, a.length - (f.length - t - n)); k = s + n; break; } } if (k) break; } const w = L.slice(k).map(l => ({...l, y: l.y + y0})); o = [...o, ...w]; y0 += Math.max(...L.map(l => l.y), 0) + 200; } return o; }
/* ----- pantalla ----- */
const rxDud = r => r.ing.filter(i => !i.x || i.d).length;
function rxSheet(txt){
  const ya = SH.find(x => x.kind === 'rx'); if (ya) closeSheet(ya);
  return openSheet({kind: 'rx', cls: 'tall', st: {txt: txt || '', busy: '', p: 0, err: ''}, onClose: o => { o.st.fin = 1; }, render: o => { const s = o.st; if (s.busy) return {h: `<h2>Añadir una receta</h2>${xBtn}`, b: `<div class="rxload"><span class="spin"></span><b id="rxT">${esc(s.busy)}</b><div class="bar"><i id="rxP" style="width:${Math.round(s.p * 100)}%"></i></div><p class="note">La captura se lee dentro del móvil, no se envía a ningún sitio.${lsg(LEC_LS) ? '' : ' La primera vez se descarga el lector (unos 9 MB) y ya se queda guardado.'}</p></div>`};
    return {h: `<div class="shtt"><h2>Añadir una receta</h2><p class="muted small">Ingredientes, calorías y macros, solos</p></div>${xBtn}`, b: `${s.err ? `<p class="err">${esc(s.err)}</p>` : ''}<label class="rxop"><input type="file" accept="image/*" multiple data-f="rxImg" class="vh" aria-label="Elegir capturas o fotos"><span class="rxi">${ic('foto')}</span><span><b>Desde una captura o foto</b><small>De Instagram, TikTok, una web, un libro… Puedes elegir varias si es larga.</small></span></label><section><div class="cardh"><h3>O pega el texto</h3><button class="link" data-a="rxPega">${ic('copy')} Pegar</button></div><textarea class="in" rows="9" data-f="rxTxt" placeholder="Copia la receta (de una web, de WhatsApp, de una descripción…) y pégala aquí" aria-label="Texto de la receta">${esc(s.txt)}</textarea></section><p class="note">Truco para iPhone: en la foto o la captura, mantén el dedo sobre el texto, elige «Copiar todo» y pégalo aquí.</p><button class="btn ghost" data-a="mrNew">${ic('pen')} Prefiero crearla a mano</button>`, f: '<button class="btn pri" data-a="rxVa">Añadir a mis recetas</button>'}; }});
}
const rxPon = (o, t, p) => { if (o.st.fin) return; o.st.busy = t; o.st.p = p; const a = $('#rxT', o.el), b = $('#rxP', o.el); if (a && b) { a.textContent = t; b.style.width = Math.round(p * 100) + '%'; } else renderSheet(o); };
const rxMal = (o, m) => { o.st.busy = ''; o.st.err = m; if (!o.st.fin) renderSheet(o); };
A.rxNew = () => { rxSheet(); }; FI.rxTxt = (t, ev, o) => { o.st.txt = t.value; };
A.rxPega = async (t, ev, o) => { try { const s = await navigator.clipboard.readText(); if (!s.trim()) { toast('No hay nada copiado'); return; } o.st.txt = s; renderSheet(o); } catch (e) { const a = $('[data-f="rxTxt"]', o.el); if (a) a.focus(); toast('Mantén el dedo en el cuadro y elige «Pegar»'); } };
A.rxVa = (t, ev, o) => { const s = (o.st.txt || '').trim(); if (!s) { toast('Pega el texto o elige una captura'); return; } if (/^https?:\/\/\S+$/.test(s)) { rxMal(o, 'Eso es solo el enlace y desde aquí no puedo abrir esa página. Copia el texto de la receta o hazle una captura.'); return; } rxMete(o, rxLee(s), 'txt'); };
async function rxFotos(o, F){
  F = [...F].slice(0, 8); if (!F.length) return; const P = [], P0 = []; try { rxPon(o, 'Abriendo la captura…', .02); for (let i = 0; i < F.length; i++) { const c = await rxCanvas(F[i]), n = F.length > 1 ? ` ${i + 1} de ${F.length}` : ''; const r = await rxOcr(c, (q, p) => rxPon(o, q === 'carga' ? 'Preparando el lector…' : `Leyendo la captura${n}…`, q === 'carga' ? p * .25 : .25 + (i + p) / F.length * .75)); lss(LEC_LS, '1'); P.push(rxFilas(r.out)); P0.push(r.out); } } catch (e) { rxMal(o, navigator.onLine === false && !lsg(LEC_LS) ? 'La primera vez necesito conexión para descargar el lector.' : 'No he podido leer esa imagen. Prueba con otra captura o copia el texto.'); return; }
  /* si lo que llega es un ticket de la compra, va a la despensa */ if (!o.st.fin && P.some(L => tkPinta(L.map(l => l.t).join('\n')))) { closeSheet(o); tkMete(tkSheet(), tkJunta(P0.map(q => tkLee(tkFilas(q))))); return; }
  if (o.st.fin) return; const L = rxJunta(P); if (L.length < 2) { rxMal(o, 'No encuentro texto en esa imagen. Haz la captura con los ingredientes a la vista.'); return; } rxMete(o, rxLee(L, 1), 'cap', L.map(l => l.t).join('\n'));
}
FC.rxImg = (t, ev, o) => { const F = t.files ? [...t.files] : []; t.value = ''; rxFotos(o, F); };
/* se guarda sola y se abre; si falta algo, lo dice */
function rxMete(o, R, src, txt){
  const ok = R.ing.filter(i => i.f), nueva = {n: R.n.slice(0, 70), rac: clamp(R.rac, 1, 40), ing: R.ing.map(i => ({f: i.f, n: i.f ? (foodById(i.f) || {}).n || i.n : i.n, g: i.g, o: i.o, ...(i.d ? {d: 1} : {}), ...(i.f && !FOODM[i.f] ? {m: snap(foodById(i.f) || {})} : {})})), pas: R.pas.join('\n').slice(0, 4000), des: R.des.slice(0, 16).join(', ').replace(/^./, c => c.toUpperCase()).slice(0, 240), min: R.min, mo: R.mo, dib: R.dib, rx: 1, ...(R.sinRac ? {sr: 1} : {}), ...(R.mac ? {dice: R.mac} : {})}; for (const i of nueva.ing) if (i.m) delete i.m.ad;
  if (!ok.length) { rxMal(o, src === 'cap' ? 'He leído la captura, pero no encuentro los ingredientes. Haz otra donde se vean con sus cantidades, o corrige el texto de abajo.' : 'No encuentro los ingredientes. Pon uno en cada línea, con su cantidad.'); if (txt) { o.st.txt = txt; renderSheet(o); } return; }
  /* si faltan ingredientes por reconocer y la receta trae sus macros completos, valen los suyos */
  if (R.mac && ['k', 'p', 'c', 'f'].every(k => R.mac[k] != null) && R.ing.some(i => !i.f)) nueva.mac = R.mac;
  const a = S.mrec || (S.mrec = []), rep = a.find(x => norm(x.n) === norm(nueva.n)); nueva.id = 'mr' + uid(); if (rep) nueva.n = (nueva.n + ' (2)').slice(0, 74); a.unshift(nueva); if (a.length > 150) a.length = 150; touchS(); closeSheet(o); const fin = () => { for (const x of SH) if (x.kind === 'rec') renderSheet(x); recSheet(nueva.id); toast('Añadida a tus recetas', () => { S.mrec = S.mrec.filter(x => x.id !== nueva.id); tomb('m', nueva.id); touchS(); for (const x of SH.slice()) if (x.kind === 'rs' && x.id === nueva.id) closeSheet(x); for (const x of SH) if (x.kind === 'rec') renderSheet(x); }); }; recLib().then(fin, fin);
}
/* aviso en la ficha: qué conviene mirar y qué decía la receta */
function rxAviso(r){
  const q = (S.mrec || []).find(x => x.id === r.id); if (!q || !q.rx) return ''; const sin = r.ing.filter(i => !i.x).length, du = r.ing.filter(i => i.x && i.d).length, T = []; if (sin) T.push(`${plural(sin, 'ingrediente')} sin reconocer`); if (du) T.push(`${plural(du, 'cantidad', 'cantidades')} o ${du === 1 ? 'alimento' : 'alimentos'} por confirmar`); if (q.sr) T.push(`no ponía para cuántas raciones: he puesto ${r.rac}`); const d = q.dice; let c = '';
  if (d && d.k) { const x = Math.round(Math.abs(d.k - macSum(r.ing).k / r.rac)), M = [d.k ? `${n0(d.k)} kcal` : '', d.p != null ? `P ${n0(d.p)}` : '', d.c != null ? `H ${n0(d.c)}` : '', d.f != null ? `G ${n0(d.f)}` : ''].filter(Boolean).join(' · '); c = `<div class="rxd"><span>La receta dice <b>${M}</b> por ración${r.mac ? '' : x > d.k * .25 ? '; con los ingredientes sale distinto' : x > d.k * .12 ? '; se acerca a lo que sale' : '; cuadra con los ingredientes'}.</span>${d.k && d.p != null && d.c != null && d.f != null ? `<button class="link" data-a="rxDice">${r.mac ? 'Usar los calculados' : 'Usar los suyos'}</button>` : ''}</div>`; }
  return T.length || c ? `<section class="rxav${T.length ? ' ojo' : ''}">${T.length ? `<p><b>Échale un vistazo:</b> ${esc(T.join('; '))}.</p><button class="btn sec sm" data-a="mrEdit">${ic('pen')} Revisar ingredientes</button>` : ''}${c}</section>` : '';
}
A.rxDice = (t, ev, o) => { const q = (S.mrec || []).find(x => x.id === o.id); if (!q) return; if (q.mac) delete q.mac; else q.mac = {...q.dice}; touchS(); renderSheet(o); };
/* ----- llega algo compartido desde otra app (Android) ----- */
async function rxCompartido(){
  try { const c = await caches.open('novalift-compartido'), K = await c.keys(); if (!K.length) return; const F = []; let txt = ''; for (const k of K) { const r = await c.match(k); if (/\/texto$/.test(k.url)) txt = await r.text(); else F.push(await r.blob()); await c.delete(k); } go('nutricion'); const o = rxSheet(F.length ? '' : txt); if (F.length) rxFotos(o, F); else if (/\d/.test(txt) && txt.length > 60) A.rxVa(null, null, o); } catch (e) { rxSheet(); }
}
ATAJO.compartido = rxCompartido; ATAJO.receta = () => { go('nutricion'); rxSheet(); };
SECTIONS.push({t: 'Añadir una receta desde una captura', k: 'receta captura screenshot foto pantallazo pegar texto copiar importar instagram tiktok ingredientes', ic: 'foto', fn: () => { go('nutricion'); rxSheet(); }});

/* ===== nombre que suele llevar escrito cada máquina ===== */
const MQN = {ppm: 'Chest Press', pic: 'Incline Chest Press', pdm: 'Decline Chest Press', pan: 'Wide Chest Press', pec: 'Pectoral o Pec Fly', fas: 'Assisted Dip', jal: 'Lat Machine o Pulldown', jap: 'Lat Machine o Pulldown', trv: 'Vertical Traction', jad: 'Pulldown', jmu: 'Pulldown', rsp: 'Pulley o Low Row', rma: 'Row o Seated Row', rbd: 'Low Row', ral: 'High Row o Upper Back', rtb: 'T-Bar Row', doa: 'Assisted Pull-up', pum: 'Pullover', elu: 'Lower Back o Back Extension',
  phq: 'Shoulder Press', phd: 'Shoulder Press', elq: 'Delts Machine o Lateral Raise', dpo: 'Reverse Fly', cms: 'Arm Curl', cpr: 'Preacher Curl', tfm: 'Seated Dip', tex: 'Arm Extension', hac: 'Hack Squat', pen: 'Pendulum Squat', bel: 'Belt Squat', pre: 'Linear Leg Press', prh: 'Leg Press', pr1: 'Leg Press', ext: 'Leg Extension', cft: 'Lying o Prone Leg Curl', cfs: 'Seated Leg Curl', cfp: 'Standing Leg Curl', htm: 'Hip Thrust', abd: 'Abductor', adu: 'Adductor', gmq: 'Glute Press o Rear Kick', mha: 'Multi Hip o Standing Abductor', mhe: 'Multi Hip', pdt: 'Deadlift',
  gpi: 'Standing Calf', gse: 'Seated Calf', grt: 'Rotary Calf o Calf', crm: 'Abdominal Crunch', tab: 'Total Abdominal', rtz: 'Rotary Torso', cci: 'Run o Treadmill', cam: 'Run o Treadmill', ccv: 'Curved Treadmill', eli: 'Elliptical o Synchro', bic: 'Bike', bre: 'Recline', ccl: 'Group Cycle', rem: 'Row o Rower', esc: 'Climb o Stairs', ski: 'Ski', abk: 'Air Bike',
  ptm: 'Bench Press', pcd: 'Pectoral', rtp: 'T-Bar Row', rud: 'Row', hre: 'Reverse Hyper', emq: 'Shrug', vik: 'Viking Press', elk: 'Lateral Raise', tmc: 'Overhead Triceps', vsq: 'V-Squat', prv: 'Vertical Leg Press', sis: 'Sissy Squat', cfr: 'Kneeling Leg Curl', ghd: 'GHD o Glute Ham', hpi: 'Glute Drive o Hip Thrust', gbu: 'Donkey Calf', tib: 'Tibia', stp: 'Step o Stepper'};
for (const id in MQN) if (LIBM[id]) LIBM[id].kw += ' ' + MQN[id].toLowerCase().replace(/ o /g, ' ');
const mqNom = id => MQN[id] && LIBM[id] ? `<p class="note mqn">En la máquina suele poner <b lang="en">${esc(MQN[id])}</b></p>` : '';

/* ===== otras actividades (pádel, fútbol, senderismo…) y sesiones de movilidad para los días de descanso ===== */
IC.act = '<circle cx="14.2" cy="4.6" r="1.8"/><path d="M4.5 20.5l4-4.2 1.4-4 3.6-3.4 2.6 3 3.6.6M13.5 8.9 9.4 8 6.6 10.8M9.9 12.3l3.8 3-.9 5.2"/>';
IC.movi = '<circle cx="12" cy="4.8" r="1.8"/><path d="M12 7.5v5.2M5 10.2l7-1.4 7 1.4M12 12.7 7.4 17l-3 .6M12 12.7l4.6 4.3 3 .6"/>';
/* [clave, nombre, intensidad en METs: suave, normal, fuerte, con distancia] · valores redondeados del Compendio de actividades físicas */
const ACT = [['pad', 'Pádel', 5, 6, 8], ['fut', 'Fútbol', 5.5, 7, 9.5], ['cam', 'Caminar', 2.8, 3.6, 4.8, 1], ['cor', 'Correr', 7, 9, 11.5, 1], ['bic', 'Bicicleta', 5, 7.5, 10, 1], ['nat', 'Natación', 5, 6.5, 9, 1], ['sen', 'Senderismo', 4.5, 5.8, 7.5, 1], ['bas', 'Baloncesto', 5, 6.5, 8.5], ['ten', 'Tenis', 5, 7, 8.5], ['mov', 'Movilidad o yoga', 2.2, 2.6, 3.5], ['cla', 'Clase dirigida', 4.5, 6.5, 8.5], ['box', 'Boxeo o artes marciales', 5.5, 7.5, 10], ['esc', 'Escalada', 5, 6.5, 8], ['bai', 'Baile', 3.5, 5, 7], ['esq', 'Esquí o nieve', 4.5, 6, 8], ['otr', 'Otra', 3.5, 5, 7]];
const ACTM = Object.fromEntries(ACT.map(a => [a[0], a])), ACT_I = ['Suave', 'Normal', 'Fuerte'];
const actKg = () => num(S.prof.kg) || num(lastBw()) || 75;
/* gasto por encima de estar en reposo */
const actKcal = a => { const x = ACTM[a.k] || ACTM.otr; return Math.round(Math.max(.5, x[2 + clamp(a.i == null ? 1 : a.i, 0, 2)] - 1) * actKg() * (a.m || 0) / 60 / 5) * 5; };
const actN = a => a.k === 'otr' && a.n ? a.n : (ACTM[a.k] || ACTM.otr)[1];
const actL = () => (S.act || []).slice().sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : (b.t || 0) - (a.t || 0));
const actDia = d => (S.act || []).filter(a => a.d === d);
const actTx = a => `${a.m} min${a.km ? ` · ${n1(a.km)} km` : ''} · unas ${n0(actKcal(a))} kcal`;
const actRow = a => `<button class="actr" data-a="actEd" data-id="${esc(a.id)}"><i>${ic(a.k === 'mov' ? 'movi' : 'act')}</i><span><b>${esc(actN(a))}</b><small>${esc(cap(fday(a.d).toLowerCase()))} · ${actTx(a)}</small></span>${ic('right')}</button>`;
function actSheet(d, id){
  const a = id ? (S.act || []).find(x => x.id === id) : null, st = a ? {...a} : {k: 'pad', m: 60, i: 1, km: '', n: '', d: d || ds()};
  openSheet({kind: 'act', cls: 'tall', st, render: o => { const s = o.st, x = ACTM[s.k]; return {h: `<h2>${a ? 'Editar actividad' : 'Otra actividad'}</h2>${xBtn}`, b: `<div class="actg" role="group" aria-label="Actividad">${ACT.map(([k, n]) => `<button class="chip" data-a="actK" data-k="${k}" aria-pressed="${s.k === k}">${n}</button>`).join('')}</div>
    ${s.k === 'otr' ? `<label class="f">¿Cuál?<input class="in" data-f="actN" value="${esc(s.n || '')}" placeholder="Ej.: patinar" autocomplete="off"></label>` : ''}
    <section><h3>¿Cuánto tiempo?</h3><div class="actm"><button class="sb" data-a="actMm" data-d="-5" aria-label="5 minutos menos">−</button><b id="actMn">${s.m} min</b><button class="sb" data-a="actMm" data-d="5" aria-label="5 minutos más">+</button></div><div class="chips">${[20, 30, 45, 60, 90, 120].map(m => `<button class="chip" data-a="actMs" data-m="${m}" aria-pressed="${s.m === m}">${m} min</button>`).join('')}</div></section>
    <section><h3>¿Cómo ha sido?</h3><div class="seg3">${ACT_I.map((l, i) => `<button data-a="actI" data-i="${i}" aria-selected="${s.i === i}">${l}</button>`).join('')}</div></section>
    <div class="two"><label class="f">Día<input class="in" type="date" data-f="actD" value="${esc(s.d)}" max="${ds()}"></label>${x[5] ? `<label class="f">Kilómetros (si quieres)<input class="in" inputmode="decimal" data-f="actKm" value="${esc(ins(s.km))}" autocomplete="off"></label>` : ''}</div>
    <p class="note" id="actQ">${actQ(s)}</p>${a ? '<button class="btn ghost danger" data-a="actDel">Borrar</button>' : ''}`, f: `<button class="btn pri" data-a="actOk">${a ? 'Guardar' : 'Apuntar'}</button>`}; }});
}
const actQ = s => `Unas ${n0(actKcal(s))} kcal además de lo que gastas en reposo. Es una estimación por tu peso (${n1(wTo(actKg()))} ${wU()}). No se suma a tus calorías del día: tu objetivo ya cuenta con tu nivel de actividad.`;
const actPin = o => renderSheet(o);
A.actNew = t => actSheet(t && t.dataset && t.dataset.d || null); A.actEd = t => actSheet(null, t.dataset.id);
A.actK = (t, ev, o) => { o.st.k = t.dataset.k; actPin(o); }; A.actI = (t, ev, o) => { o.st.i = +t.dataset.i; actPin(o); };
A.actMs = (t, ev, o) => { o.st.m = +t.dataset.m; actPin(o); }; A.actMm = (t, ev, o) => { o.st.m = clamp(o.st.m + +t.dataset.d, 5, 600); actPin(o); };
FI.actN = (t, ev, o) => { o.st.n = t.value; }; FI.actKm = (t, ev, o) => { o.st.km = t.value; }; FC.actD = (t, ev, o) => { if (t.value && t.value <= ds()) o.st.d = t.value; };
A.actOk = (t, ev, o) => { const s = o.st, a = S.act || (S.act = []), km = num(s.km), r = {id: s.id || 'a' + uid(), k: s.k, d: s.d, m: Math.round(s.m), i: s.i, t: s.t || Date.now(), ...(ACTM[s.k][5] && km > 0 ? {km: Math.round(km * 100) / 100} : {}), ...(s.k === 'otr' && String(s.n || '').trim() ? {n: cap(String(s.n).trim().slice(0, 40))} : {})}, j = a.findIndex(x => x.id === r.id); if (j >= 0) a[j] = r; else a.unshift(r); if (a.length > 400) a.length = 400; touchS(); closeSheet(o); render(); toast(`${actN(r)}: ${s.id ? 'guardado' : 'apuntado'}`); };
A.actDel = async (t, ev, o) => { if (!await ask({t: '¿Borrar esta actividad?', ok: 'Borrar', danger: true})) return; S.act = (S.act || []).filter(x => x.id !== o.st.id); tomb('a', o.st.id); touchS(); closeSheet(o); render(); };
/* dentro de «Esta semana»: lo apuntado y dos accesos */
function actSemana(){
  const m = ds(monday()), L = actL().filter(a => a.d >= m), t = L.reduce((q, a) => q + (a.m || 0), 0);
  return `${L.length ? `<div class="acts">${L.slice(0, 3).map(actRow).join('')}${L.length > 3 ? `<p class="note">Y ${L.length - 3} más: ${fdur(t * 6e4)} en total esta semana.</p>` : ''}</div>` : ''}<div class="more actb"><button class="btn sec sm" data-a="actNew">${ic('act')} Otro deporte</button><button class="btn sec sm" data-a="movOpen">${ic('movi')} Movilidad</button></div>`;
}
/* al tocar un día: sus entrenos, sus actividades y apuntar algo más */
function diaMenu(d){
  const L = wlist().filter(w => ds(new Date(w.start)) === d), Q = actDia(d); if (!Q.length) return false;
  menu(cap(fday(d).toLowerCase()), [...L.map(w => ({l: `${w.n} · ${hhmm(w.start)}`, ic: 'dumb', fn: () => wViewSheet(w.id)})), ...Q.map(a => ({l: `${actN(a)} · ${a.m} min`, ic: 'act', fn: () => actSheet(null, a.id)})), {l: 'Apuntar un entreno', ic: 'plus', fn: () => otroDia(d)}, {l: 'Apuntar otra actividad', ic: 'plus', fn: () => actSheet(d)}]); return true;
}
for (const k of ['diaEnt', 'calDia']) { const f = A[k]; A[k] = (t, ev, o) => { if (!diaMenu(t.dataset.d)) f(t, ev, o); }; }
{ const f = A.otroDia; A.otroDia = (t, ev, o) => { const d = t && t.dataset && t.dataset.d; if (!d || !diaMenu(d)) f(t, ev, o); }; }

/* ----- movilidad ----- */
Object.assign(WUM, {m_gc: {...WUM.gc, s: 40}, m_rtt: {...WUM.rtt, s: 50, c: 'A cuatro patas, pasa una mano por debajo del cuerpo y llévala al techo girando el tronco. Cambia de lado a la mitad.'}, m_pue: {...WUM.pue, s: 40}, m_bdi: {...WUM.bdi, s: 40}, m_sen: {...WUM.sen, s: 40, c: 'Baja despacio hasta donde llegues con los talones en el suelo, aguanta un segundo abajo y sube.'}, m_zan: {...WUM.zan, s: 50}, m_bpi: {...WUM.bpi, s: 50}, m_brc: {...WUM.brc, s: 40}, m_abr: {...WUM.abr, s: 30}, m_yt: {...WUM.yt, s: 40}, m_bm: {...WUM.bm, s: 40}, m_mun: {...WUM.mun, s: 40}});
const MOV = [
  {id: 'todo', n: 'Todo el cuerpo', d: 'Para soltar agujetas y no quedarte parado.', g: [], m: ['m_brc', 'm_gc', 'm_rtt', 'm_sen', 'm_zan', 'e_isq', 'e_pec', 'e_nin']},
  {id: 'cad', n: 'Cadera y piernas', d: 'Viene bien si te cuesta bajar en la sentadilla.', g: ['cuad', 'isq', 'gemelo'], m: ['m_bpi', 'm_zan', 'm_sen', 'e_pso', 'e_adu', 'e_glu', 'e_gem']},
  {id: 'hom', n: 'Hombros y espalda alta', d: 'Para presses y dominadas con menos rigidez.', g: ['pecho', 'hombro', 'espalda', 'triceps', 'biceps'], m: ['m_brc', 'm_abr', 'm_rtt', 'm_yt', 'e_pec', 'e_del', 'e_tri', 'e_nin']},
  {id: 'esp', n: 'Espalda baja', d: 'Movimientos suaves si pasas muchas horas sentado.', g: ['core', 'espalda'], m: ['m_gc', 'm_pue', 'm_bm', 'e_cob', 'e_glu', 'e_rod', 'e_nin']},
  {id: 'cor', n: 'Cinco minutos', d: 'Corta, para cualquier momento del día.', g: [], m: ['m_gc', 'm_rtt', 'm_sen', 'e_isq', 'e_pso', 'e_pec']}
];
const movPlan = x => ({moves: x.m.filter(k => WUM[k]), groups: [], cats: [], cal: false}), movMin = x => Math.max(1, Math.round(wupSecs(movPlan(x)) / 60));
/* la recomendada depende de lo que hayas entrenado en los dos últimos días */
function movRec(){ const c = {}, d0 = Date.now() - 2.2 * 864e5; for (const w of wlist()) { if (w.start < d0) break; for (const e of w.ex) { const g = (exGet(e.id) || {}).g; if (g) c[g] = (c[g] || 0) + e.sets.length; } } let b = null, v = 0; for (const x of MOV) { const q = x.g.reduce((a, g) => a + (c[g] || 0), 0); if (q > v) { v = q; b = x; } } return b || MOV[0]; }
function movSheet(){
  const r = movRec(); openSheet({kind: 'movs', cls: 'tall', render: () => ({h: `<div class="shtt"><h2>Movilidad</h2><p class="muted small">Sesiones cortas para los días de descanso</p></div>${xBtn}`, b: `<div class="movl">${[r, ...MOV.filter(x => x !== r)].map((x, i) => `<button class="movc${i ? '' : ' hoy1'}" data-a="movGo" data-k="${x.id}"><span class="wuth">${anMini(WUM[x.m[i ? 1 : 0]].an)}</span><span><b>${x.n}</b><small>${i ? '' : wlist().length ? 'La que mejor te viene hoy · ' : ''}${movMin(x)} min · ${x.m.length} ejercicios</small><em>${x.d}</em></span>${ic('right')}</button>`).join('')}</div><p class="note">Muévete despacio y sin dolor. Con dos o tres sesiones a la semana ya se nota. Si tienes una lesión, pregunta antes a un profesional.</p>`})});
}
A.movOpen = () => movSheet();
A.movGo = t => { const x = MOV.find(q => q.id === t.dataset.k); if (!x) return; const p = movPlan(x); openSheet({kind: 'wup', cls: 'tall wusq', st: {est: 1, mov: x.id, tit: 'Movilidad', plan: p, i: -1, ph: 'ov', end: 0, left: 0, paused: false, lado: 0, wid: null, rid: null, name: x.n, t0: 0}, render: wupRender, onClose: o => { clearInterval(o.tm); o.tm = 0; if (typeof vozPara === 'function') vozPara(); }}); };
/* al terminar queda apuntada como actividad del día */
function movFin(o){ const s = o.st; if (!s.mov || s.gua) return; const min = Math.round((Date.now() - (s.t0 || Date.now())) / 6e4); s.gua = 1; if (min < 2) return; const a = S.act || (S.act = []); a.unshift({id: 'a' + uid(), k: 'mov', d: ds(), m: Math.max(3, min), i: 1, t: Date.now()}); touchS(); s.ap = min; if (VIEW === 'entreno') render(); }
SECTIONS.push({t: 'Movilidad para días de descanso', k: 'movilidad descanso descansar recuperar cadera hombros espalda lumbar yoga estirar sesion guiada', ic: 'movi', fn: () => movSheet()}, {t: 'Apuntar otra actividad o deporte', k: 'actividad deporte padel futbol correr nadar bici senderismo caminar tenis otro dia calorias', ic: 'act', fn: () => actSheet()});

/* ===== menú de la semana y su lista de la compra ===== */
IC.sem = '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2"/>';
IC.tup = '<rect x="3.5" y="9" width="17" height="10.5" rx="2.5"/><path d="M2.5 9h19M8 9V6.5A1.5 1.5 0 0 1 9.5 5h5A1.5 1.5 0 0 1 16 6.5V9M10 13.5h4"/>';
IC.fuera = '<path d="M4 10.5 5.5 5h13l1.5 5.5M5 10.5V19.5h14v-9M4 10.5h16M10 19.5v-5h4v5"/>';
/* lo guardado: S.sem = {t: filtro, rep: cocinar menos, c: comidas, d: {día: {comida: [receta, raciones]}}, p: {día: {comida: 't' tupper | 'f' fuera}}} · S.semh = lo mismo por día de la semana, para la próxima vez */
const smGet = () => S.sem && typeof S.sem === 'object' && S.sem.d ? S.sem : null;
const smDias = d0 => Array.from({length: 7}, (_, i) => addD(d0, i));
const smRec = q => q ? recById(q[0]) : null;
/* menú guardado para un día, listo para la pantalla del menú del día */
function smDia(d){ const s = smGet(), x = s && s.d[d]; if (!x) return null; const m = {}, L = []; for (const k of ['des', 'com', 'mer', 'cen']) { const r = smRec(x[k]); if (r && !((dayObj(d).m || {})[k] || []).length) { m[k] = {r, x: x[k][1]}; L.push(k); } } return L.length ? {m, L} : null; }
function smHaz(st){
  const O = {}, usa = {}, dias = smDias(st.d0), va = new Set(), T = new Set(dsp()); let ant = null;
  dias.forEach((d, i) => {
    const fijo = {}; /* cocinar menos: la comida y la cena se hacen un día para dos */ if (st.rep && ant && i % 2) for (const k of ['com', 'cen']) { const r = smRec(ant[k]); if (r) fijo[k] = r; } const q = mnHaz({date: d, t: st.t, m: {}, sem: usa, solo4: 1, fijo, casa: st.casa, va: [...va], res: smRes(st, d)}); if (!q) { if (Object.keys(st.p[d] || {}).length) O[d] = {}; ant = null; return; } const x = {}; for (const k of q.L) { x[k] = [q.m[k].r.id, q.m[k].x]; if (st.casa) for (const f of dspFaltaK(q.m[k].r, T).keys()) va.add(f); }
    for (const k in x) usa[x[k][0]] = (usa[x[k][0]] || 0) + 1; O[d] = x; ant = x;
  }); return O;
}
const smTot = x => { const t = {k: 0, p: 0}; for (const k in x) { const r = smRec(x[k]); if (r) { t.k += r.per.k * x[k][1]; t.p += r.per.p * x[k][1]; } } return t; };
/* comidas de ese día que no se cocinan: las no elegidas, los tuppers y las de fuera */
const smRes = (st, d) => SMC.map(x => x[0]).filter(k => !st.c.includes(k) || (st.p[d] || {})[k]);
const SMP = [['', 'Cocino'], ['t', 'Tupper'], ['f', 'Fuera']], SMPN = {t: 'Tupper', f: 'Comes fuera'};
const SMC = [['des', 'Desayuno'], ['com', 'Comida'], ['mer', 'Merienda'], ['cen', 'Cena']];
function semSheet(){
  const g = smGet(), hoy = ds(), vale = g && Object.keys(g.d).some(d => d >= hoy), st = {d0: vale ? Object.keys(g.d).sort()[0] : hoy, t: g ? g.t || '' : S.set.menu || '', rep: g ? g.rep !== 0 : true, c: g && g.c && g.c.length ? g.c.slice() : SMC.map(x => x[0]), D: vale ? clone(g.d) : null, cfg: !vale, p: vale && g.p ? clone(g.p) : {}, casa: vale && g.casa != null ? g.casa : casaOn()};
  const hab = () => { st.p = {}; for (const d of smDias(st.d0)) { const h = (S.semh || {})[pd(d).getDay()]; if (h) st.p[d] = {...h}; } }; if (!vale) hab();
  if (vale && st.d0 < hoy && Object.keys(g.d).filter(d => d >= hoy).length < 2) { st.d0 = hoy; st.D = null; st.cfg = true; hab(); }
  const o = openSheet({kind: 'sem', cls: 'tall', st, onClose: () => { if (VIEW === 'nutricion') render(); }, render: semRender}); recLib().then(() => { if (o.el.isConnected) renderSheet(o); }).catch(() => { o.st.err = 1; renderSheet(o); });
}
function semRender(o){
  const s = o.st, cab = {h: `<div class="shtt"><h2>Menú de la semana</h2><p class="muted small">${s.D && !s.cfg ? `${/^(hoy|ayer|mañana)$/i.test(fday(s.d0)) ? 'De' : 'Del'} ${esc(fday(s.d0).toLowerCase())} al ${esc(fday(addD(s.d0, 6)).toLowerCase())}` : 'Cuadrado con tus calorías y tu proteína'}</p></div>${xBtn}`};
  if (s.err) return {...cab, b: '<p class="err">No se han podido cargar las recetas. Comprueba la conexión.</p>'}; if (!window.RECETAS) return {...cab, b: '<div class="status"><span class="spin"></span><span>Preparando las recetas…</span></div>'};
  if (s.cfg || !s.D) return {...cab, b: `<section><h3>¿Qué comidas?</h3><div class="chips wrap">${SMC.map(([k, l]) => `<button class="chip" data-a="smC" data-k="${k}" aria-pressed="${s.c.includes(k)}">${l}</button>`).join('')}</div></section><section><h3>¿Algún día no cocinas?</h3><p class="muted small">Toca una casilla para cambiarla: tupper o comer fuera. Con el nombre de la comida cambias toda la semana.</p>${smRej(s)}</section><section><h3>¿Alguna preferencia?</h3><div class="chips wrap">${MNT.map(([k, l]) => `<button class="chip" data-a="smT" data-k="${k}" aria-pressed="${s.t === k}">${l}</button>`).join('')}</div></section><label class="row wuopt smrow"><span>Cocinar menos<small>La misma comida y cena dos días seguidos</small></span><input type="checkbox" data-f="smRep"${s.rep ? ' checked' : ''}></label>${dsp().length > 2 ? `<label class="row wuopt smrow"><span>Con lo que tengo en casa<small>Para comprar lo menos posible</small></span><input type="checkbox" data-f="smCasa"${s.casa ? ' checked' : ''}></label>` : ''}<p class="note">Uso las recetas de la app y las tuyas. Las raciones se ajustan a ${n0(S.goal.k)} kcal y ${n0(S.goal.p)} g de proteína al día.</p>`, f: `${s.D ? '<button class="btn sec" data-a="smCfg">Volver</button>' : ''}<button class="btn pri" data-a="smHaz">${ic('sem')} Crear el menú</button>`};
  const hoy = ds(); return {...cab, b: `${smDias(s.d0).map(d => { const x = s.D[d], pl = s.p[d] || {}; if (!x) return ''; const t = smTot(x), nr = [...new Set(SMC.map(x => x[0]).filter(k => pl[k] && s.c.includes(k)).map(k => pl[k] === 't' ? 'tupper' : 'comer fuera'))].join(' y '); return `<section class="smd${d < hoy ? ' pas' : ''}${d === hoy ? ' hoy' : ''}"><div class="cardh"><div><h3>${esc(cap(fday(d).toLowerCase()))}</h3><p class="muted small">${t.k ? `${n0(t.k)} kcal · ${n0(t.p)} g prot.` : ''}${nr ? (t.k ? ` + ${nr}` : cap(nr)) : ''}</p></div>${d >= hoy ? `<button class="link" data-a="smDp" data-d="${d}">Tupper o fuera</button>` : ''}</div>${SMC.filter(([k]) => x[k] || (pl[k] && s.c.includes(k))).map(([k, l]) => { if (!x[k]) return `<div class="smt"><span class="gsic">${ic(pl[k] === 't' ? 'tup' : 'fuera')}</span><span><em>${l}</em><b>${SMPN[pl[k]]}</b><small>Le guardo unas ${n0(Math.round(S.goal.k * RPE[k] / 10) * 10)} kcal y ${n0(S.goal.p * RPE[k])} g de proteína</small></span></div>`; const r = smRec(x[k]); return r ? `<div class="mn4"><button class="mn4b" data-a="smVer" data-d="${d}" data-k="${k}"><span class="rci">${recImg(r) ? `<img src="${recImg(r)}" alt="" loading="lazy">` : ic('food')}</span><span><em>${l}</em><b>${esc(r.n)}</b><small>${racT(x[k][1])} · ${n0(r.per.k * x[k][1])} kcal${r.min ? ` · ${r.min} min` : ''}</small></span></button><button class="icb" data-a="smCam" data-d="${d}" data-k="${k}" aria-label="Cambiar ${l.toLowerCase()}">${ic('swap')}</button></div>` : ''; }).join('')}</section>`; }).join('')}<div class="more"><button class="btn sec" data-a="smCfg">${ic('swap')} Hacer otro menú</button><button class="btn sec" data-a="smEnv">${ic('share')} Enviar</button></div>`, f: `<button class="btn pri" data-a="smCompra">${ic('cart')} Pasar a la lista de la compra</button>`};
}
const smGua = s => { S.sem = {t: s.t, rep: s.rep ? 1 : 0, c: s.c, d: s.D, p: s.p, casa: s.casa ? 1 : 0}; touchS(); };
/* rejilla de la semana: días por comidas */
const smRej = s => { const C = SMC.filter(([k]) => s.c.includes(k)); return `<div class="smg" style="--n:${C.length}"><span></span>${C.map(([k, l]) => `<button class="smgh" data-a="smCol" data-k="${k}" aria-label="Cambiar ${l.toLowerCase()} toda la semana">${l}</button>`).join('')}${smDias(s.d0).map(d => { const f = pd(d); return `<b>${DOW[f.getDay()].slice(0, 3)} ${f.getDate()}</b>${C.map(([k, l]) => { const v = (s.p[d] || {})[k] || ''; return `<button class="smgc ${v}" data-a="smCel" data-d="${d}" data-k="${k}" aria-label="${l} del ${esc(fday(d).toLowerCase())}: ${SMP.find(x => x[0] === v)[1].toLowerCase()}">${v ? ic(v === 't' ? 'tup' : 'fuera') : ''}${SMP.find(x => x[0] === v)[1]}</button>`; }).join('')}`; }).join('')}</div>`; };
const smPon = (s, d, k, v) => { const o = s.p[d] || (s.p[d] = {}); if (v) o[k] = v; else delete o[k]; if (!Object.keys(o).length) delete s.p[d]; }, smSig = v => ({'': 't', t: 'f', f: ''})[v || ''], smQ = o => { const y = $('.shb', o.el).scrollTop; renderSheet(o); $('.shb', o.el).scrollTop = y; };
A.smCel = (t, ev, o) => { const {d, k} = t.dataset; smPon(o.st, d, k, smSig((o.st.p[d] || {})[k])); smQ(o); };
A.smCol = (t, ev, o) => { const k = t.dataset.k, D7 = smDias(o.st.d0), v = D7.map(d => (o.st.p[d] || {})[k] || ''), n = smSig(v.every(x => x === v[0]) ? v[0] : 'f'); for (const d of D7) smPon(o.st, d, k, n); smQ(o); };
FC.smCasa = (t, ev, o) => { o.st.casa = t.checked ? 1 : 0; };
/* cambiar un día suelto de un menú ya hecho */
A.smDp = (t, ev, o) => { const d = t.dataset.d; openSheet({kind: 'smp', st: {d, o}, render: p => { const s = o.st, pl = s.p[d] || {}; return {h: `<h2>${esc(cap(fday(d).toLowerCase()))}</h2>${xBtn}`, b: `<ul class="dsl2">${SMC.filter(([k]) => s.c.includes(k)).map(([k, l]) => `<li class="dsw"><span><b>${l}</b></span><span class="ds3" role="group" aria-label="${l}">${SMP.map(([v, n]) => `<button data-a="smDpv" data-k="${k}" data-v="${v}" aria-pressed="${(pl[k] || '') === v}">${n}</button>`).join('')}</span></li>`).join('')}</ul>`}; }}); };
A.smDpv = (t, ev, p) => { const {d, o} = p.st, s = o.st, {k, v} = t.dataset; smPon(s, d, k, v); if (v) delete s.D[d][k]; else if (!s.D[d][k]) { const q = smUno(s, d, k); if (q) s.D[d][k] = q; } smGua(s); renderSheet(p); smQ(o); };
/* una receta para una sola comida, sin tocar las demás */
function smUno(s, d, k){ const usa = {}; for (const q in s.D) for (const z in s.D[q]) usa[s.D[q][z][0]] = (usa[s.D[q][z][0]] || 0) + 2; const m = {}; for (const z in s.D[d]) { const r = smRec(s.D[d][z]); if (r) m[z] = {r, x: s.D[d][z][1]}; } const q = mnHaz({date: d, t: s.t, m, sem: usa, solo4: 1, casa: s.casa, res: smRes(s, d)}, k); return q && q.m[k] ? [q.m[k].r.id, q.m[k].x] : null; }
A.semOpen = () => semSheet();
A.smC = (t, ev, o) => { const c = o.st.c, i = c.indexOf(t.dataset.k); if (i >= 0) { if (c.length > 1) c.splice(i, 1); } else c.push(t.dataset.k); renderSheet(o); }; A.smT = (t, ev, o) => { o.st.t = t.dataset.k; renderSheet(o); };
FC.smRep = (t, ev, o) => { o.st.rep = t.checked; }; A.smCfg = (t, ev, o) => { o.st.cfg = !o.st.cfg; renderSheet(o); $('.shb', o.el).scrollTop = 0; };
A.smHaz = (t, ev, o) => { const s = o.st, H = {}; for (const d in s.p) H[pd(d).getDay()] = s.p[d]; s.d0 = ds(); s.p = {}; for (const d of smDias(s.d0)) if (H[pd(d).getDay()]) s.p[d] = {...H[pd(d).getDay()]}; t.disabled = true; setTimeout(() => { const D2 = smHaz(s); if (!Object.keys(D2).length) { toast('No hay recetas suficientes con eso'); renderSheet(o); return; } s.D = D2; s.cfg = false; S.semh = {}; for (const d in s.p) S.semh[pd(d).getDay()] = {...s.p[d]}; smGua(s); renderSheet(o); $('.shb', o.el).scrollTop = 0; }, 30); };
A.smCam = (t, ev, o) => { const s = o.st, {d, k} = t.dataset, nv = smUno(s, d, k); if (!nv) return; const old = s.D[d][k]; s.D[d][k] = nv; /* si ese plato se cocina para dos días, cambia en los dos */ if (s.rep) for (const e of [addD(d, 1), addD(d, -1)]) if (s.D[e] && s.D[e][k] && s.D[e][k][0] === old[0]) { s.D[e][k] = [nv[0], s.D[e][k][1]]; break; } smGua(s); const y = $('.shb', o.el).scrollTop; renderSheet(o); $('.shb', o.el).scrollTop = y; };
A.smVer = (t, ev, o) => { const {d, k} = t.dataset, q = o.st.D[d][k]; recSheet(q[0], k); const s = SH[SH.length - 1]; s.st.com = q[1]; s.st.date = d < ds() ? NV.date : d; renderSheet(s); };
/* los ingredientes de toda la semana, sumados */
function smLista(D2){ const M = new Map(), hoy = ds(); for (const d in D2) { if (d < hoy) continue; for (const k in D2[d]) { const r = smRec(D2[d][k]); if (!r) continue; for (const i of r.ing) { const q = i.g / r.rac * D2[d][k][1], id = i.f || i.n, e = M.get(id); if (e) e.g += q; else M.set(id, {f: i.f, n: i.x ? i.x.n.replace(/ \((?:crud[oa]s?|secas|secos)\)/, '') : i.n, g: q, c: i.x ? i.x.cat : ''}); } } } return [...M.values()]; }
A.smCompra = (t, ev, o) => { const todo = smLista(o.st.D), {L, hay} = dspResta(todo), pen = (S.shop || []).filter(x => !x.ok).length, pon = cero => { const old = S.shop; if (cero) S.shop = []; shopAdd(L); recHub('l'); toast(`${plural(L.length, 'producto')} en la lista${hay ? `; ${hay === 1 ? 'otro ya lo tienes' : `otros ${hay} ya los tienes`}` : ''}`, cero && old.length ? () => { S.shop = old; touchS(); const h = SH.find(x => x.kind === 'rec'); if (h) renderSheet(h); } : undefined); }; if (!L.length) { toast(todo.length ? 'Ya lo tienes todo en casa' : 'Ese menú ya ha pasado: haz uno nuevo'); return; } if (pen) menu('Ya tienes cosas en la lista', [{l: `Sumarlo a lo que hay (${pen})`, ic: 'plus', fn: () => pon(0)}, {l: 'Empezar una lista nueva', ic: 'cart', fn: () => pon(1)}]); else pon(1); };
A.smEnv = (t, ev, o) => { const D2 = o.st.D; shareTxt('Menú de la semana', 'Menú de la semana\n\n' + smDias(o.st.d0).filter(d => D2[d]).map(d => `${cap(fday(d).toLowerCase())}\n${SMC.filter(([k]) => D2[d][k] || (o.st.p[d] || {})[k]).map(([k, l]) => { if (!D2[d][k]) return `· ${l}: ${SMPN[o.st.p[d][k]].toLowerCase()}`; const r = smRec(D2[d][k]); return r ? `· ${l}: ${r.n} (${racT(D2[d][k][1])})` : ''; }).filter(Boolean).join('\n')}`).join('\n\n')); };
SECTIONS.push({t: 'Menú de la semana', k: 'menu semana semanal planificar dieta comidas compra lista tupper batch cooking', ic: 'sem', fn: () => { go('nutricion'); semSheet(); }});

/* ===== preentreno: qué tomar antes según lo que vas a entrenar y el tiempo que falta =====
   Va aparte de las comidas (day.m.pre), pero cuenta en el total del día. Combinaciones propias; los hidratos se
   ajustan al peso: poco si falta poco, más si da tiempo a digerirlo. */
IC.pre = '<path d="M13 3 6.5 13H11l-1 8 7.5-11H13z"/>';
IC.bici = '<circle cx="6" cy="16.5" r="3.6"/><circle cx="18" cy="16.5" r="3.6"/><path d="M6 16.5 9.5 9.5h6L18 16.5M9.5 9.5l3 7H6M12.5 16.5l3-7M8 9.5h2.6M15.5 9.5 14.8 7H17"/>';
RMK.pre = 'S';
/* [clave, nombre, detalle, icono, hidratos en g por kg de peso si faltan 15-30 min, 1 h y 2-3 h, por qué] */
const PRT = [
  ['cal', 'Calistenia', 'Dominadas, fondos, habilidades', 'cali', [.3, .5, .9], 'Mueves tu propio peso, así que conviene llegar con energía y el estómago ligero.'],
  ['fue', 'Fuerza pesada', 'Pocas repeticiones, mucho peso', 'disc', [.4, .8, 1.3], 'Las series pesadas gastan los hidratos que guarda el músculo. Algo de proteína también viene bien.'],
  ['pes', 'Pesas', 'Rutina normal de gimnasio', 'dumb', [.35, .6, 1.1], 'Los hidratos ayudan sobre todo en sesiones largas, de muchas series, o si llevas horas sin comer.'],
  ['res', 'Bici o correr', 'Más de una hora', 'bici', [.5, 1, 1.8], 'Aquí es donde más se nota comer antes. Si pasas de hora y media, llévate algo para el camino.'],
  ['int', 'Deporte intenso', 'Fútbol, pádel, HIIT, crossfit', 'fire', [.4, .7, 1.3], 'Hay muchos cambios de ritmo: hidratos fáciles de digerir y nada pesado.'],
  ['sua', 'Algo suave', 'Caminar, movilidad, sesión corta', 'movi', [.2, .3, .5], 'Para algo suave o corto no hace falta preentreno. Si tienes hambre, con una fruta basta.']
];
const PRTM = Object.fromEntries(PRT.map(x => [x[0], x])), PRH = ['15-30 min', '1 hora', '2-3 horas'];
const PRHT = ['Falta poco: algo pequeño, casi sin grasa ni fibra.', 'Con una hora, hidratos fáciles y poca grasa.', 'Da tiempo a digerir una comida normal, sin pasarse con la grasa.'];
/* [id, nombre, cuándo, para qué (1-3), dibujo, ingredientes «alimento:gramos:paso:máximo» (paso 0 = fijo), cómo se hace] */
const PRC = [
  ['pla', 'Plátano', '01', 'cal3 fue2 pes3 res2 int3 sua3', 'plato|platano', 'f01:120:60:240', 'Mejor maduro: se digiere antes.'],
  ['yom', 'Yogur con miel', '01', 'cal3 fue2 pes3 res1 int2 sua2', 'bol|yogur,miel', 'l07:125:0;d02:20:5:40', 'Con yogur desnatado: la grasa del griego tarda más en digerirse.'],
  ['ypl', 'Yogur con plátano y miel', '12', 'cal3 fue3 pes3 res2 int2 sua2', 'bol|yogur,platano,miel', 'l07:125:0;f01:120:60:180;d02:10:5:30', 'Plátano en rodajas y la miel por encima.'],
  ['dat', 'Dátiles', '01', 'cal3 fue2 pes2 res3 int3 sua2', 'plato|datil', 'f17:32:8:64', 'Fáciles de llevar en la mochila.'],
  ['tmi', 'Tortitas de arroz con miel', '01', 'cal3 fue3 pes3 res2 int3 sua1', 'plato|tortitaarroz,miel', 'g13:16:8:48;d02:15:5:35', 'Ligeras y listas en un minuto.'],
  ['tme', 'Tortitas de arroz con mermelada', '01', 'cal2 fue2 pes3 res3 int3 sua1', 'plato|tortitaarroz,fresa', 'g13:16:8:48;d03:20:10:50', 'Ligeras y listas en un minuto.'],
  ['tpm', 'Tostada de pan blanco con miel', '01', 'cal1 fue3 pes2 res3 int2', 'plato|tostada,miel', 'g09:30:15:105;d02:10:5:30', 'Pan blanco mejor que integral: antes de entrenar, menos fibra.'],
  ['iso', 'Plátano y bebida isotónica', '0', 'res3 int2 fue1', 'plato|platano', 'f01:120:60:180;b08:250:50:500', 'La bebida, a sorbos pequeños.'],
  ['cam', 'Crema de arroz con miel', '1', 'cal2 fue3 pes3 res3 int3', 'bol|cremaarroz,miel', 'g47:40:10:90;d02:15:5:35', 'Remueve la crema de arroz con agua caliente hasta que espese y echa la miel.'],
  ['cay', 'Crema de arroz con yogur y miel', '12', 'cal3 fue3 pes3 res2 int2', 'bol|cremaarroz,yogursalsa,miel', 'g47:40:10:100;l07:125:0;d02:15:5:30', 'Haz la crema con agua caliente, déjala templar y añade el yogur y la miel.'],
  ['cap', 'Crema de arroz con plátano', '12', 'cal2 fue3 pes3 res3 int3', 'bol|cremaarroz,platano', 'g47:40:10:110;f01:120:60:180', 'Haz la crema con agua caliente y pon el plátano en rodajas.'],
  ['bat', 'Batido de plátano y leche', '12', 'cal2 fue3 pes3 res2 int1 sua1', 'copa|platano,leche', 'f01:120:60:240;l02:250:0;d02:10:5:30', 'Todo a la batidora. Si la leche te sienta pesada, elige otra opción.'],
  ['ppm', 'Pan con mermelada y plátano', '12', 'cal1 fue2 pes2 res3 int3', 'plato|tostada,platano,fresa', 'g09:60:15:135;d03:20:10:50;f01:120:60:180', 'Pan blanco, mermelada y el plátano aparte o en rodajas.'],
  ['bpv', 'Bocadillo de pavo y una mandarina', '2', 'cal2 fue3 pes3 res1 int2', 'plato|tostada,pavo', 'g09:75:15:150;c06:50:0;f04:70:0', 'Sin salsas ni quesos grasos.'],
  ['arp', 'Arroz con pollo', '2', 'cal1 fue3 pes3 res2 int2', 'plato|arroz,pollo', 'g02:200:25:425;c02:120:0;o01:5:0', 'El arroz se pesa ya cocido. Poco aceite.'],
  ['pat', 'Pasta con atún y tomate', '2', 'cal1 fue3 pes2 res3 int3', 'plato|pasta,atun,cherry', 'g06:200:25:400;p06:56:0;v17:80:0;o01:5:0', 'La pasta se pesa ya cocida. Con tomate triturado, sin nata.'],
  ['pto', 'Pasta con tomate', '2', 'cal1 fue2 pes2 res3 int3', 'plato|pasta,cherry,hierba', 'g06:200:25:425;v17:120:0;o01:5:0', 'La pasta se pesa ya cocida.'],
  ['avp', 'Avena con leche y plátano', '2', 'cal3 fue2 pes3 res3 int2 sua1', 'bol|avena,platano', 'g08:50:10:90;l02:250:0;f01:120:60:180', 'La avena lleva fibra: por eso, con dos horas de margen o más.'],
  ['avs', 'Avena con bebida de soja y plátano', '2', 'cal3 fue2 pes3 res3 int2 sua1', 'bol|avena,platano,canela', 'g08:50:10:90;l04:250:0;f01:120:60:180', 'La avena lleva fibra: por eso, con dos horas de margen o más.'],
  ['pah', 'Patata cocida con huevo', '2', 'cal3 fue2 pes2 res1 int1', 'plato|patata,huevo', 't02:300:50:600;h01:110:0', 'Sal, unas gotas de limón y listo.'],
  ['pap', 'Patata cocida con pollo', '2', 'cal3 fue2 pes2 res2 int2', 'plato|patata,pollo', 't02:300:50:650;c02:100:0;o01:5:0', 'Se puede dejar hecha del día anterior.'],
  ['pau', 'Patata cocida con hummus', '2', 'cal2 fue1 pes2 res2 int2', 'plato|patata,garbanzo', 't02:300:50:650;e10:30:0', 'Con poco hummus, para no pasarte de grasa.'],
  ['art', 'Arroz con tofu', '2', 'cal2 fue2 pes3 res2 int2', 'plato|arroz,tofu', 'g02:200:25:425;e09:100:0', 'El arroz se pesa ya cocido. Tofu a la plancha, con poco aceite.'],
  ['man', 'Mandarinas', '012', 'cal1 int1 sua3', 'plato|mandarina', 'f04:140:70:280', 'Refrescan y no pesan.'],
  ['uva', 'Uvas', '012', 'cal2 pes1 res1 int2 sua3', 'plato|uva', 'f07:120:30:240', 'Frescas, de la nevera.']
].map(([id, n, h, w, dib, ing, como]) => {
  const L = ing.split(';').map(x => { const [f, g, s, m] = x.split(':'); return {f, x: FOODM[f], g: +g, s: +s, m: +m || 0}; });
  return {id, n, h: [...h].map(Number), w: Object.fromEntries(w.split(' ').map(q => [q.slice(0, 3), +q[3]])), dib, ing: L, como, t: recTags(L, {p: 0, k: 1}, 'S', 0, '')};
});
/* medida de casa: [gramos, una, varias] · y nombre corto */
const PRU = {f01: [120, 'unidad', 'unidades'], l07: [125, 'yogur', 'yogures'], d02: [20, 'cucharada', 'cucharadas'], d03: [20, 'cucharada', 'cucharadas'], f17: [8, 'unidad', 'unidades'], g13: [8, 'tortita', 'tortitas'], g09: [30, 'rebanada', 'rebanadas'], b08: [500, 'botella', 'botellas'], g47: [10, 'cucharada', 'cucharadas'], l02: [250, 'vaso', 'vasos'], l04: [250, 'vaso', 'vasos'], c06: [10, 'loncha', 'lonchas'], f04: [70, 'unidad', 'unidades'], p06: [56, 'lata', 'latas'], o01: [5, 'cucharadita', 'cucharaditas'], g08: [10, 'cucharada', 'cucharadas'], h01: [55, 'huevo', 'huevos'], t02: [200, 'patata', 'patatas'], e10: [15, 'cucharada', 'cucharadas'], c02: [120, 'filete', 'filetes']};
const PRN = {l07: 'yogur natural desnatado', g47: 'crema de arroz en polvo', g09: 'pan blanco', c06: 'pechuga de pavo en lonchas', g02: 'arroz blanco cocido', c02: 'pechuga de pollo a la plancha', g06: 'pasta cocida', p06: 'atún al natural', v17: 'tomate triturado', o01: 'aceite de oliva', g08: 'copos de avena', l04: 'bebida de soja', t02: 'patata cocida'};
const prNom = f => PRN[f.id] || f.n.replace(/ \(.*?\)/g, '').toLowerCase();
const prUd = (id, g) => { const u = PRU[id]; if (!u) return ''; const n = g / u[0], q = frac(n); return `${q} ${n > 1.12 ? u[2] : u[1]}`; };
const prHay = id => PRC.find(c => c.id === id);
const PRP = [['l', 'Sin lácteos'], ['g', 'Sin gluten'], ['V', 'Vegano']];
const prPref = () => Array.isArray(S.set.prn) ? S.set.prn.filter(k => PRP.some(x => x[0] === k)) : [];
/* tipo de entreno que toca, según la rutina */
function prDe(r){
  const m = modeOf(); if (!r || !(r.ex || []).length) return m === 'c' ? 'cal' : 'pes';
  if (r.m === 'c' || r.ex.every(e => isCalEx(e.id) && !realmOf(exGet(e.id)).includes('g'))) return 'cal';
  let s = 0, car = 0, pesa = 0; for (const e of r.ex) { const n = +e.sets || (Array.isArray(e.sets) ? e.sets.length : 1) || 1, x = exGet(e.id) || {}, q = String(e.reps || '').match(/\d+/g); s += n; if (x.g === 'cardio') car += n; else if (x.t === 'w' && q && +q[q.length - 1] <= 6) pesa += n; }
  return car > s * .6 ? 'res' : pesa >= s * .3 ? 'fue' : 'pes';
}
const prKg = () => clamp(actKg(), 40, 120);
/* hidratos que se buscan, en gramos */
function prMeta(s){
  const a = PRTM[s.t][4][s.h]; let g = a * prKg(); if (S.prof.obj === 'def') g *= .85; if (s.com) g *= .4;
  return Math.max(s.com || s.t === 'sua' ? 12 : 18, Math.min(Math.round(g / 5) * 5, Math.round((S.goal.c || 290) * .5 / 5) * 5));
}
/* cantidades de una combinación para llegar a esos hidratos */
function prAjusta(c, T){
  let fijo = 0, var1 = 0; for (const i of c.ing) { const h = i.x.c * i.g / 100; if (i.s) var1 += h; else fijo += h; }
  const k = var1 ? clamp((T - fijo) / var1, .3, 4) : 1, L = c.ing.map(i => ({f: i.f, x: i.x, g: i.s ? clamp(Math.round(i.g * k / i.s) * i.s, i.s, i.m) : i.g}));
  /* si con el redondeo se queda corto o largo, corrige paso a paso */
  const H = () => L.reduce((a, i) => a + i.x.c * i.g / 100, 0); for (let n = 0; n < 12; n++) { const d = T - H(); let b = null, e = Math.abs(d); c.ing.forEach((i, j) => { if (!i.s) return; const g = L[j].g + Math.sign(d) * i.s; if (g < i.s || g > i.m) return; const q = Math.abs(d - Math.sign(d) * i.x.c * i.s / 100); if (q < e - .01) { e = q; b = [j, g]; } }); if (!b) break; L[b[0]].g = b[1]; }
  return {c, L, tot: macSum(L)};
}
function prLista(s){
  const T = prMeta(s), no = prPref(), hoy = Math.floor(pd(ds()).getTime() / 864e5), usa = {};
  for (let i = 1; i <= 21; i++) { const x = D[addD(ds(), -i)]; for (const e of (x && x.m && x.m.pre) || []) usa[e.pr] = 1; }
  return PRC.filter(c => c.h.includes(s.h) && c.w[s.t] && no.every(k => c.t.has(k))).map((c, i) => {
    const a = prAjusta(c, T), e = Math.abs(a.tot.c - T) / T;
    return {...a, e, q: c.w[s.t] - e * 3 + (['fue', 'pes'].includes(s.t) && s.h ? Math.min(20, a.tot.p) / 20 * .7 : 0) - (s.com ? Math.max(0, a.tot.k - T * 4) / 60 : 0) + (usa[c.id] ? .35 : 0) + (i * 29 + hoy * 13) % 17 / 17 * .7};
  }).sort((a, b) => b.q - a.q);
}
const prImg = c => plImg('p_' + c.id);
const prIng = i => `<li><b>${n0(i.g)} ${i.x.l ? 'ml' : 'g'}</b> ${esc(prNom(i.x))}${prUd(i.f, i.g) ? ` <small>${prUd(i.f, i.g)}</small>` : ''}</li>`;
const prCard = (a, i) => `<article class="pnc"><div class="pnh"><span class="rci">${prImg(a.c) ? `<img src="${prImg(a.c)}" alt="">` : ic('pre')}</span><span><b>${esc(a.c.n)}</b><small>${n0(a.tot.c)} g de hidratos · ${n0(a.tot.p)} g de proteína · ${n0(a.tot.k)} kcal</small></span></div><ul class="pni">${a.L.map(prIng).join('')}</ul><p class="note">${esc(a.c.como)}</p><button class="btn ${i ? 'sec' : 'pri'}" data-a="prAdd" data-id="${a.c.id}">${ic('plus')} Apuntar</button></article>`;
function preSheet(d){
  const r = LIVE.w || nextRoutine(), t = prDe(r);
  const o = openSheet({kind: 'pre', cls: 'tall', st: {d: d || NV.date, t, h: [0, 1, 2].includes(S.set.prh) ? S.set.prh : 1, com: false, p: 0, r: r && (r.ex || []).length ? r.n : '', rt: t}, render: preRender});
}
function preRender(o){
  const s = o.st, x = PRTM[s.t], T = prMeta(s), L = prLista(s), n = Math.max(1, Math.ceil(L.length / 3)), pg = s.p % n, V = L.slice(pg * 3, pg * 3 + 3), no = prPref(), tarde = new Date().getHours() >= 16;
  return {h: `<div class="shtt"><h2>Preentreno</h2><p class="muted small">Qué tomar antes de entrenar</p></div>${xBtn}`,
    b: `<section><h3>¿Qué vas a entrenar?</h3><div class="pnt" role="group" aria-label="Tipo de entreno">${PRT.map(([k, l, de, i]) => `<button data-a="prT" data-k="${k}" aria-pressed="${s.t === k}">${ic(i)}<b>${l}</b><small>${de}</small></button>`).join('')}</div>${s.r && s.t === s.rt ? `<p class="note pnn">Marcado por tu próxima rutina: ${esc(s.r)}.</p>` : ''}</section>
    <section><h3>¿Cuánto falta para empezar?</h3><div class="seg3" role="group">${PRH.map((l, i) => `<button data-a="prH" data-h="${i}" aria-selected="${s.h === i}" aria-pressed="${s.h === i}">${l}</button>`).join('')}</div><label class="row wuopt smrow"><span>He comido hace menos de 3 h</span><input type="checkbox" data-f="prC"${s.com ? ' checked' : ''}></label></section>
    <section><h3>${s.com ? 'Seguramente no necesitas nada más' : s.t === 'sua' ? 'No hace falta, pero si tienes hambre' : `Busca unos ${n0(T)} g de hidratos`}</h3><p class="pnw">${s.com ? `Esa comida ya te sirve de preentreno. Si aun así te apetece algo, que sea pequeño: unos ${n0(T)} g de hidratos.` : `${x[5]} ${PRHT[s.h]}`}</p>
    <div class="chips wrap pnp">${PRP.map(([k, l]) => `<button class="chip" data-a="prP" data-k="${k}" aria-pressed="${no.includes(k)}">${l}</button>`).join('')}</div></section>
    <div class="pnl">${V.map(prCard).join('')}</div>${n > 1 ? `<button class="btn sec wide" data-a="prO">${ic('swap')} Ver otras opciones</button>` : ''}
    <details class="explain"><summary>${ic('spark')} ¿Y un café?</summary><p>Es opcional. A algunas personas les ayuda a rendir si lo toman entre 30 y 60 minutos antes. Un café solo lleva unos 80 mg de cafeína.</p><p><b>No pases de 200 mg de una vez</b>, unos dos cafés solos. Es el límite que da la EFSA para adultos sanos, y cuenta también el té, los refrescos y las bebidas energéticas.</p><p>${tarde ? '<b>A esta hora puede quitarte el sueño</b>: mejor sin café.' : 'Si entrenas por la tarde o por la noche, mejor sin café: puede quitarte el sueño.'} Si eres menor, estás embarazada o dando el pecho, tienes un problema de corazón o tomas medicación, pregunta antes a tu médico.</p></details>
    <p class="note">Bebe agua un rato antes. Prueba lo nuevo en un entreno normal, no el día de una carrera o un partido. La miel y la mermelada tienen nota baja en la app porque son azúcar; un poco antes de entrenar tiene sentido, a cualquier hora no tanto. Las cantidades son orientativas y están calculadas para ${n1(wTo(prKg()))} ${wU()}${num(S.prof.kg) || num(lastBw()) ? '' : ' (pon tu peso en el perfil para ajustarlas)'}. Si tienes diabetes, alergias o una enfermedad, consulta con tu médico o dietista.</p>`};
}
const prPin = o => { const b = $('.shb', o.el), y = b ? b.scrollTop : 0; renderSheet(o); const c = $('.shb', o.el); if (c) c.scrollTop = y; };
A.preOpen = () => preSheet();
A.prT = (t, ev, o) => { o.st.t = t.dataset.k; o.st.p = 0; prPin(o); };
A.prH = (t, ev, o) => { o.st.h = +t.dataset.h; o.st.p = 0; S.set.prh = o.st.h; touchS(); prPin(o); };
FC.prC = (t, ev, o) => { o.st.com = t.checked; o.st.p = 0; prPin(o); };
A.prP = (t, ev, o) => { const a = prPref(), i = a.indexOf(t.dataset.k); if (i >= 0) a.splice(i, 1); else a.push(t.dataset.k); S.set.prn = a; o.st.p = 0; touchS(); prPin(o); };
A.prO = (t, ev, o) => { o.st.p++; renderSheet(o); const l = $('.pnl', o.el); if (l) l.scrollIntoView({block: 'start'}); };
A.prAdd = (t, ev, o) => {
  const c = prHay(t.dataset.id); if (!c) return; const a = prAjusta(c, prMeta(o.st)), d = o.st.d, day = ensureDay(d), ks = [];
  for (const i of a.L) { const e = {k: uid(), fid: i.f, n: i.x.n, g: i.g, f: snap(i.x), pr: c.id}; day.m.pre.push(e); ks.push(e.k); }
  saveD(day); NV.date = d; closeAll(); if (VIEW !== 'nutricion') go('nutricion'); else render(); jumpTo('preen');
  toast('Preentreno apuntado', () => { const x = ensureDay(d); x.m.pre = x.m.pre.filter(e => !ks.includes(e.k)); saveD(x); render(); });
};
/* tarjeta de Nutrición: una línea si no hay nada; si lo hay, lo apuntado */
function preCard(d, day, filas){
  const L = (day.m && day.m.pre) || [];
  if (!L.length) return d === ds() ? `<button class="card lgc pnb" id="preen" data-a="preOpen"><span class="gsic">${ic('pre')}</span><span><b>Preentreno</b><small>Qué tomar antes de entrenar</small></span>${ic('right')}</button>` : '';
  const k = L.reduce((a, e) => a + scale(e.f, e.g).k, 0);
  return `<section class="meal" id="preen"><div class="mealh"><h3>Preentreno</h3><span class="muted">${n0(k)} kcal</span><button class="icb" data-a="mealMenu" data-m="pre" aria-label="Más opciones del preentreno">${ic('more', 1)}</button><button class="icb mas" data-a="preOpen" aria-label="Añadir al preentreno">${ic('plus')}</button></div>${filas(L, 'pre')}</section>`;
}
SECTIONS.push({t: 'Preentreno', k: 'preentreno pre entreno antes de entrenar que comer tomar energia hidratos miel crema de arroz cafe cafeina', ic: 'pre', fn: () => { go('nutricion'); preSheet(ds()); }});

/* ===== ticket de la compra → despensa =====
   El ticket se lee dentro del móvil. El diccionario es propio: nombres genéricos y abreviaturas, no el catálogo de ningún súper. */
const TKD = `c01=pechuga|pechuga pollo|pechuga familiar|pechuga extra|filete pechuga|filete pollo|solomillo pollo|tira pollo|taco pollo|pollo|pollo fileteado
c02=pechuga plancha|pollo plancha|pollo cocido|tira pollo asado
c03=contramuslo deshuesado|contramuslo sin piel|muslo deshuesado
c04=pollo asado|pollo rustido
c05=pechuga pavo fresca|filete pavo|solomillo pavo|taco pavo|pavo
c06=pechuga pavo|pechuga pavo bipack|pavo loncha|fiambre pavo|pavo braseado|pavo bipack|jamon pavo|pavo cocido|pavo fina loncha|fiambre pechuga
c07=jamon cocido|jamon york|york|jamon coc|jamon c|jamon braseado|fiambre magro|magro cocido|lacon|fiambre|jamon dulce
c08=jamon serrano|jamon curado|jamon|jamon reserva|jamon gran reserva|taco jamon|serrano loncha
c09=jamon iberico|paleta iberica|jamon bellota|paleta bellota|jamon cebo
c10=chorizo|sarta|sarta dulce|sarta picante|chorizo pavo|chorizo iberico|chorizo oreado
c11=fuet|espetec|fuet espetec|longaniza pascua|secallona
c12=salchicha|frankfurt|salchicha frankfurt|frankfurt viena|salchicha viena|bratwurst|salchicha pavo|salchicha pollo
c13=bacon|cinta bacon|bacon loncha|beicon|taco bacon|bacon ahumado
c14=ternera|vacuno|filete ternera|filete vacuno|anojo|filete plancha|filete tierno|filete extra tierno|plancha guisar|guisar|babilla|cadera|redondo|contra|escalopin|carne guisar|ragout|morcillo|estofado ternera|filete primera|filete|falda|osobuco|carrillada
c15=carne picada|picada|picada vacuno|picada ternera|carne picada vacuno|vacuno picada|vacuno picado|picada anojo
c16=burger meat|burger vacuno|burger m vacuno|burger meat vacuno|burger meat lomo|hamburguesa vacuno|hamburguesa ternera|hamburguesa angus|burger angus|burger ternera|burger
c17=lomo|lomo cerdo|filete lomo|cinta lomo|chuleta|chuleta cerdo|chuleta lomo|cerdo|magro|magro cerdo|lomo fresco|medallon cerdo|filete cerdo|pinchito cerdo
c18=solomillo|solomillo cerdo|c19=secreto|secreto iberico|c20=costilla|codillo|costilla churrasco|churrasco|costillar|costilla cerdo
c21=conejo|c22=picada pavo|carne picada pavo|c23=picada pollo|carne picada pollo|preparado pollo
c25=burger pollo|hamburguesa pollo|burger pavo|hamburguesa pavo|burger espinaca|burger pollo espinaca
c26=cordero|chuleta cordero|pierna cordero|paletilla cordero|chuletilla|c27=entrecot|chuleton|lomo bajo|lomo alto|chuleta vacuno|chuleta ternera
c28=presa|pluma iberica|abanico|lagarto iberico|c29=panceta|c30=picada mixta|picada cerdo|picada vacuno cerdo|carne picada mixta|carne picada cerdo
c31=sobrasada|c32=longaniza|salchicha fresca|butifarra|chistorra|longaniza tripa|longaniza pollo
c33=lomo adobado|adobado|cinta adobado|pincho adobado|c34=cabeza lomo|filete cabeza lomo|aguja|aguja cerdo|chuleta aguja
c35=burger vacuno cerdo|burger mixta|hamburguesa mixta|burger cerdo|hamburguesa cerdo|hamburguesa|burger lomo cerdo
c36=pate|pate iberico|pate cerdo|foie|c37=jamoncito|jamoncito pollo|muslo|muslo pollo|contramuslo|cuarto trasero|trasero|pollo entero|alita|alita pollo|pollo limpio|cuarto pollo
c38=albondiga|albondiga pollo|albondiga ternera|c39=mortadela|chopped|galantina|x43=morcilla|x46=lomo embuchado|cana lomo|maxi lomo loncha|lomo loncha|lomo curado|x47=salchichon|salami|x48=nugget|x07=empanado|pechuga empanada|pollo empanado|filete empanado|x65=san jacobo|flamenquin|x08=croqueta|x42=torrezno|corteza
p01=salmon|lomo salmon|rodaja salmon|filete salmon|p14=salmon ahumado|ahumado
p02=merluza|medallon merluza|f merluza|filete merluza|lomo merluza|medallon mer|pescadilla|panga|tilapia|perca|lenguado|gallo|fletan|corazon merluza
p03=bacalao|lomo bacalao|migas bacalao|p04=dorada|lubina|p05=atun fresco|lomo atun|bonito fresco|medallon atun
p06=atun natural|atun claro natural|p07=atun|atun claro|atun oliva|atun aceite|atun girasol|atun claro oliva|bonito|melva|filete melva|ventresca
p08=sardina|sardinilla|sardina oliva|p09=caballa|filete caballa|caballa oliva|p10=gamba cocida|langostino cocido
p23=gamba|langostino|gamba pelada|gambon|langostino pelado|carabinero|p11=mejillon|p12=pulpo|p13=calamar|chipiron|pota|puntilla|anilla calamar|p17=sepia|p18=rape|p19=trucha|p20=anchoa|p21=sardina fresca|boqueron|x37=boqueron vinagre|p22=berberecho|p24=almeja|chirla
p15=surimi|palito mar|aro surimi|arito surimi|palito cangrejo|barrita mar|p25=varita|varita merluza|palito merluza|merluza empanada|figurita merluza|filete merluza empanado|x15=anilla romana|calamar romana|calamar andaluza
h01=huevo|huevo fresco|huevo campero|huevo grande|huevo suelo|huevo cocido|huevo gallina|h02=clara|clara huevo
l01=leche entera|l02=leche|leche semi|leche semidesnatada|semidesnatada|leche lactosa|leche fresca|leche calcio|l03=leche desnatada|desnatada
l04=bebida soja|leche soja|l05=bebida avena|leche avena|avena barista|bebida arroz|b13=bebida almendra|leche almendra|b19=horchata
l06=yogur natural|yogur|yogur casero|l07=yogur desnatado|yogur natural desnatado|natural desnatado|desnatado natural|desn natural|desn nat|yogur natural 0%
l08=yogur griego|griego|griego natural|greek|yogur griego natural|yogur estilo griego|l42=alpro|yogur alpro|greek alpro|yogur soja|soja natural|yogur vegetal|postre soja
l09=skyr|yogur skyr|l10=proteina natural|yogur proteina natural|l32=proteina|yogur proteina|yopro|proteina arandano|proteina fresa|proteina vainilla|proteina coco|proteina limon|proteina platano|proteina frutos rojos|yogur proteico|postre proteina|hipro
l33=natilla proteina|pudin proteina|pudding proteina|flan proteina|mousse proteina|proteina flan vainilla|proteina natilla|proteina pudin|proteina mousse|proteina natilla chocolate
l41=yogur 0%|yogur sabor 0%|yogur 0% sabor|yogur desnatado sabor|yogur desnatado fruta|activia 0%|yogur 0% fresa
l11=yogur sabor|yogur macedonia|yogur fresa|yogur limon|yogur coco|yogur danone|danone|danonino|petit|actimel|yogur bebible|yogur beber|beber|yogur fruta|bifidus|activia|yogur cereal|yogur vainilla|l casei
l26=kefir|l31=cuajada|x75=natilla|natilla vainilla|natilla danone|natilla chocolate|copa chocolate|mousse|x74=flan|flan huevo|flan vainilla|crema catalana|x76=arroz leche
l12=queso batido|queso fresco batido|fresco batido|batido 0%|batido desnatado
l13=queso fresco|queso burgos|burgos|queso fresco burgos|queso fresco cabra|l14=queso fresco 0%|burgos 0%|burgos desnatado|queso 0%|queso fresco light
l15=requeson|ricotta|l30=cottage|queso cottage|l16=queso curado|queso viejo|queso anejo|manchego|queso manchego|queso oveja|queso iberico
l17=queso|queso semicurado|q semi|q mitad semi|queso mitad|queso mezcla|queso tierno|queso semi|queso cuna|cuna|queso mezcla tierno
l43=loncha queso|queso loncha|queso loncha mozzarella|loncha mozzarella|gouda|havarti|edam|emmental|maasdam|queso gouda|queso havarti|q loncha
l19=tranchete|quesito|queso fundir|queso fundido|queso sandwich|loncha fundir|l40=cheddar|queso cheddar|queso cheddar loncha
l18=mozzarella|mozzarella bola|mozzarella fresca|queso mozzarella|burrata|perla mozzarella|l38=mozzarella rallada|rallado mozzarella|queso rallado pizza|rallado pizza|q rallado pizza|queso rallado mozzarella
l20=queso rallado|rallado|q rallado|queso rallado fundir|rallado queso|rallado gratinar|l25=parmesano|grana padano|queso rallado polvo|queso polvo|queso parmesano|q rallado polvo
l24=feta|queso feta|l29=queso cabra|rulo cabra|rulo|cabra rulo|l27=queso crema|queso untar|crema queso|philadelphia|queso crema untar|untar|l28=queso untar light|untar light|queso crema light|l37=mascarpone
l22=nata cocinar|nata|nata culinaria|nata liquida|crema cocinar|l34=nata montar|nata montada|nata spray|l35=leche condensada|l36=leche evaporada|l21=mantequilla|mantequilla lactosa|o20=margarina
l23=batido|batido chocolate|batido cacao|batido vainilla|batido fresa|s03=batido proteina|s01=proteina polvo|whey|isolate|proteina whey|s02=barrita proteina|barrita proteica|x45=torta casar|torta serena
g01=arroz|arroz largo|arroz redondo|arroz thai|arroz basmati|arroz bomba|arroz jazmin|arroz vaporizado|arroz extra
g02=arroz ultracongelado|vasito arroz|arroz vasito|arroz cocido|arroz microondas|arroz congelado|x57=arroz tres delicias|tres delicias|g03=arroz integral|g04=arroz integral vasito|vasito arroz integral
g05=pasta|macarron|espagueti|spaghetti|spaguetti|helice|fideo|fideo cabello|cabello angel|tallarin|penne|fusilli|lazo|lasana instantanea|placa lasana|nido|tiburon|pajarita|g07=pasta integral|macarron integral|espagueti integral|helice integral
g50=ravioli|tortellini|tortelloni|cappelletti|raviolone|panzerotti|pasta rellena|pasta fresca|agnolotti|x60=lasana|lasana bolonesa|lasana carne|x61=canelon|g34=noqui|noqui patata
g28=fideo arroz|noodle arroz|pad thai|g51=noodle|noodle pollo|yakisoba|yak|yak bolsa|yak soja|ramen|yatekomo|noodle ternera|noodle curry
g08=avena|copo avena|g29=harina avena|g19=harina|harina trigo|harina bizcocho|harina pizza|harina fuerza|harina reposteria|g32=harina integral|g48=harina maiz|harinamaiz|harina maiz precocida|harina pan|g31=maicena|maizena|fecula|g30=pan rallado|panko|g42=harina arroz|g47=crema arroz
g09=pan|barra|barra pan|baguette|chapata|barra grande|barra rustica|pan pueblo|pan rustico|hogaza|papuseco|panecillo|pan cristal|barra gallega|pan viena|pan gallego|bollo pan|barra extra
g10=pan integral|barra integral|barra cereal|g11=pan molde|pan blanco|pan blanco familiar|pan sandwich|pan m|pan molde blanco|pan corteza|pan tostar
g12=pan molde integral|pan m 100%|pan m int|pan m 100% int|pan m 100% integral|pan semilla|pan molde semilla|pan cereal|pan multicereal|pan 100% integral|pan espelta|pan avena
g35=pan centeno|g49=mollete|pan mollete|g26=pan hamburguesa|pan burger|maxi burger|maxi hamburguesa|maxi burguer|pan perrito|pan hot dog|burger bimbo|pan bocata
g46=brioche|pan leche|media noche|bollo leche|pan brioche|g33=pan pita|pita|pan kebab
g24=tortilla trigo|wrap|tortilla wrap|fajita|t 100%|t 100% integral|tortilla 100% integral|tortilla integral|tortilla mexicana|durum|tortilla avena|tortilla fajita|tortilla|g25=tortilla maiz|tortilla maiz wrap|taco maiz|taco mexicano
g14=tortita maiz|g13=tortita arroz|tortita|tortita arroz integral|g36=pico|piquito|colin|palito pan|rosquilleta|piquito salvado|pico integral|g52=regana|regana integral|torta aceite
g53=cracker|tuc|galleta salada|cracker normal|galleta tuc|cracker integral|galleta cracker|g54=anitin|anitin tomate|crostini|pan tostado aceite|pan crujiente|g56=biscote|pan tostado|tostada|pan tostado integral
g20=galleta|galleta maria|maria|digestive|galleta avena|galleta integral|galleta digestive|galleta dorada|d17=cookie|cookie chocolate|galleta chocolate|oreo|principe|cream cookie|galleta rellena|galleta choco|barquillo
g21=croissant|croissant cacao|croissant rell|croisant|d09=napolitana|g22=magdalena|muffin|bizcocho|sobao|bizcochito|madalena|x72=donut|berlina|dot|x71=palmera|palmerita
g15=cereal|cereal chocolate|chocoday|cereal relleno|cereal miel|krispies|crispies|cereal choco|cereal azucarado|g16=corn flake|copo maiz|copo trigo|g55=weetabix|cereal weetabix|cereal integral|cereal fibra|g37=granola|crunchy|cruesli|g38=muesli|g23=barrita cereal|barrita
g17=quinoa|g18=cuscus|couscous|g27=bulgur|g39=hojaldre|masa hojaldre|masa brisa|masa quebrada|g40=masa pizza|base pizza|masa fresca pizza|g44=oblea empanadilla|masa empanadilla|oblea|g43=papel arroz|oblea arroz
t01=patata|patata malla|patata lavada|patata guarnicion|patata freir|patata cocer|patata bolsa|patata nueva|patata roja|t03=boniato|batata
t09=patata gajo|patata prefrita|patata prefreg|patata prefreg fina|patata congelada|patata baston|patata corte|patata horno|patata deluxe|patata rizada|t10=salteado patata
t05=patata frita|patata lisa|patata onda|patata ondulada|patata extracrunch|patata jamon|patata serrano|patata sabor|patata queso|patata queso cebolla|patata churreria|patata light|patata campesina|pringles|lay|snack|aperitivo|cheeto|dorito|gusanito|risketo|patata sal|patata aceite oliva
t08=nacho|totopo|nacho queso|t06=palomita|palomita sal|palomita mantequilla
e02=lenteja cocida|lenteja m cocida|lenteja bote|e01=lenteja|lenteja pardina|lenteja castellana|e14=lenteja roja|e04=garbanzo cocido|garbanzo m cocido|garbanzo bote|e03=garbanzo|garbanzo pedrosillano|e06=alubia cocida|alubia blanca cocida|judia cocida|frejol|frijol|frejol negro|alubia bote|alubia roja cocida
e05=alubia|alubia blanca|judion|judia pinta|faba|e07=guisante|e08=soja texturizada|e09=tofu|e13=tempeh|seitan|heura|e10=hummus|e11=edamame|x29=fabada|x05=cocido madrileno|cocido|x04=lenteja chorizo|lenteja riojana|x03=lenteja verdura|x28=callo
f01=banana|platano|platano canarias|banana granel|f02=manzana|golden|fuji|manzana roja|manzana golden|gala|granny|f03=naranja|naranja zumo|naranja mesa|f04=mandarina|clementina|f05=fresa|freson|f06=arandano|f21=frambuesa|mora|f24=fruto rojo|frutos rojos|frutos bosque|fresa congelada|f07=uva|uva blanca|uva rosada|uva negra|f08=kiwi|kiwi amarillo|kiwi verde|f09=pina|pina natural
f10=melon|f11=sandia|sandia baja semilla|f12=pera|pera conferencia|conferencia|f13=melocoton|nectarina|paraguayo|albaricoque|f14=mango|f15=cereza|picota|f16=aguacate|f17=datil|f18=pasa|uva pasa|f19=almibar|pina jugo|melocoton almibar|macedonia|coctel fruta|f20=limon|lima|zumo limon|f22=granada|f23=coco rallado|coco|f25=orejon|f26=kaki|caqui|sharoni|persimon|f27=higo|breva|f28=ciruela|f29=papaya|f30=castana
b07=zumo|nectar|zumo naranja|zumo pina|zumo melocoton|zumo manzana|zumo multifruta|b06=zumo naranja exprimido|zumo exprimido|zumo refrigerado
v01=brocoli|brecol|v02=espinaca|espinaca congelada|espinaca baby|v03=lechuga|iceberg|corazon romana|lechuga romana|romana|ensalada|mezclum|brote tierno|brote|cogollo|cogollo tudela|lollo|ensalada bolsa|ensalada gourmet|escarola|v25=rucula|v32=canonigo
v04=tomate|tomate rama|tomate pera|tomate ensalada|t cherry|tomate cherry|cherry|tomate canario|tomate raf|tomate rosa|tomate kumato|tomate daniela|v05=pepino|v06=pimiento|pimiento rojo|pimiento congelado|pimiento tricolor|pimiento tira|v07=pimiento verde|pimiento italiano|pimiento freir|pimiento padron|v34=piquillo|pimiento piquillo|pimiento asado
v08=cebolla|cebolla tierna|cebolleta|cebolla tubo|cebolla cong|cebolla morada|cebolla dulce|cebolla malla|cebolla congelada|cebolla troceada|v09=zanahoria|zanahoria bolsa|zanahoria rallada|v10=calabacin|v11=champinon|champinon laminado|champinon entero|portobello|v31=seta|shiitake|shi take|seta cardo|seta shi take|v12=judia verde|judia plana|judia redonda|v13=berenjena|v14=coliflor|v15=esparrago|esparrago verde|triguero|v33=esparrago blanco|esparrago bote|v16=maiz|maiz dulce|mazorca
v17=tomate triturado|tomate natural triturado|tomate entero|tomate troceado|tomate pelado|tomate natural|o05=tomate frito|salsa tomate|salsa tomate albahaca|tomate frito casero|o09=tomate concentrado|v18=gazpacho|gazpacho tradicional|gazpacho pack|x32=salmorejo|v19=aceituna|aceituna rellena|aceituna gordal|aceituna hueso|aceituna negra|ac estilo casero|ac|ac rellena|ac gordal|ac manzanilla
v20=pure|crema calabaza|crema verdura|crema calabacin|crema puerro|pure verdura|v22=ajo|ajo seco|ajo morado|ajo malla|v23=puerro|v24=calabaza|v26=repollo|col|lombarda|col blanca|col lisa|v36=col china|pak choi|v27=remolacha|v28=apio|v29=alcachofa|v30=pepinillo|alcaparra|banderilla|v35=acelga
v37=menestra|salteado verdura|parrillada verdura|verdura congelada|verdura|wok verdura|verdura wok|ensaladilla congelada|ensaladilla ultracongelada|verdura paella|salteado campestre|salteado|salteado wok|x14=ensaladilla|ensaladilla rusa
n01=almendra|almendra repelada|almendra natural|almendra tostada|n02=nuez|nuec|nuec natural|nuez natural|nuez cascara|nuez pelada|n03=cacahuete|cacahuete repelado|n04=crema cacahuete|mantequilla cacahuete|n05=pistacho|n06=anacardo|n07=chia|n08=pipa|pipa girasol|pipa pelada|n09=coctel|fruto seco|mezcla fruto seco|mix fruto seco|coctel fruto seco|n10=sesamo|n11=pipa calabaza|semilla calabaza|n12=lino|semilla lino|n13=tahini|n14=avellana|avellana repelada|n15=crema almendra|n16=harina almendra|almendra molida
o03=mayonesa|mayonesa ligera|salsa mayonesa|salsa cesar|salsa rosa|salsa yogur|salsa roquefort|salsa ranchera|o04=ketchup|o06=salsa soja|o08=mostaza|o10=pesto|salsa pesto|o12=leche coco|o14=alioli|ali oli|allioli|o15=salsa barbacoa|barbacoa|o16=guacamole|o18=teriyaki|salsa teriyaki|o19=sriracha|tabasco|salsa picante|salsa brava|o21=salsa bolonesa|bolonesa|salsa carbonara|o13=caldo|sopa|sopa fideo|caldo pollo|caldo paella|fumet|caldo cocido|caldo verdura|caldo pescado|caldo carne
o01=aceite|aceite oliva|aove|aceite virgen|aceite oliva virgen|o02=aceite girasol|o17=aceite coco|o07=vinagre|vinagre manzana|vinagre vino|vinagre jerez|o11=balsamico|vinagre modena|modena|crema balsamica
d01=azucar|azucar moreno|azucar blanco|d02=miel|d03=mermelada|confitura|c fresa|c melocoton|c ciruela|c frambuesa|d04=chocolate 85%|chocolate negro 85%|chocolate negro 99%|chocolate negro 90%|chocolate 99%|chocolate 90%|d11=chocolate negro|chocolate 70%|chocolate 72%|chocolate fondant|chocolate postre
d05=chocolate|chocolate leche|chocolate almendra|fussion|fussion pistacho|kit kat|kinder|bombon|chocolatina|tableta|chocolate avellana|huevo chocolate|d12=chocolate blanco|d06=crema cacao|nutella|nocilla|crema avellana|crema pistacho|d08=gominola|golosina|caramelo|regaliz|chuche|nube|d10=cacao puro|cacao desgrasado|cacao polvo|b20=cacao soluble|cola cao|colacao|nesquik|cacao instantaneo|d13=sirope|agave|d14=edulcorante|stevia|eritritol|sacarina
d07=helado|tarrina helado|cono|sandwich nata|magnum|polo|granizado|d16=gelatina|gelly|gelatina 0%|gelatina sabor|d15=gelatina neutra|gelatina hoja|x79=turron|turron blando|turron jijona|x80=turron duro|turron alicante|x81=polvoron|mantecado|x82=roscon|x73=tarta queso|cheesecake|tarta|x78=perrunilla|x67=churro|porra|x68=chocolate taza
b01=cafe|cafe molido|capsula|cafe capsula|cafe soluble|nescafe|capsula cafe|cafe natural|cafe mezcla|cafe grano|b03=infusion|te|te verde|manzanilla|poleo|poleo menta|tila|rooibos|infusion jengibre
b04=coca cola|cocacola|refresco|fanta|pepsi|sprite|refresco cola|refresco naranja|casera|b05=coca cola zero|cocacola zero|zero|refresco zero|pepsi max|refresco light|coca zero|b08=isotonica|aquarius|powerade|gatorade|bebida isotonica|b09=bebida energetica|monster|red bull|energetica|b10=cerveza|cruzcampo|mahou|estrella galicia|estrella damm|amstel|heineken|b11=cerveza sin|cerveza 0|cerveza 0%|cerveza tostada 0|b12=vino|vino tinto|rioja|ribera|b17=vino blanco|rueda|verdejo|b18=cava|b16=tinto verano|b14=gaseosa|agua gas
x01=tortilla patata|tortilla pat|tortilla pat cebolla|tortilla cebolla|tortilla fresca|tortilla espanola|x09=pizza|pizza queso|pizza jamon queso|pizza carbonara|pizza barbacoa|pizza fam|pizza atun|pizza prosciutto|x02=paella|x12=sushi|x22=empanada|empanada atun|x23=empanadilla|x58=rollito|rollito primavera|x34=pisto|x21=sandwich|x56=ensalada cesar|ensalada pasta|x39=pulpo gallega|x53=burrito|x66=albondiga salsa|x59=pollo curry`;
/* lo que no es comida o no va a la despensa */
const TKN1 = 'papel higienico servilleta gel champu acondicionador mascarilla desodorante deo colonia perfume cepillo dentifrico dental enjuague enj colgate dentadura lejia amoniaco deterg detergente suavizante lavavajilla lavavajillas fairy quitagrasa quitamancha limpiacristales limpiacristal limpiador limpiahogar limpieza friegasuelo fregasuelo fregona mopa bayeta estropajo escoba recogedor percarbonato ambientador vela insecticida panal toallita compresa tampon salvaslip protegeslip plegado preservativo algodon bastoncillo facial corporal solar locion maquillaje esmalte laca cera cuchilla maquinilla espuma aftershave pila bombilla film aluminio guante pienso cierra basura chicle agua font lanjaron bezoya solan mondariz jabon esponja wc toalla calcetin planta revista encendedor hielo plastico blanq talco colg ducha antical desatascador perro gato mascota carbon cerilla mechero tinte crema-manos ron ginebra vodka whisky licor vermut anis higien multiusos abrillantador donacion vale tarjeta envase mineral dentifrica anticaspa'.split(' ');
const TKN2 = ['rollo cocina', 'crema mano', 'pasta diente', 'prot normal', 'papel cocina', 'bolsa', 'bolsa basura', 'tira nasal', 'hilo dental', 'crema gel', 'after sun', 'gasto envio'];
/* especias y cosas que se dan por hechas */
const TKB = 'sal pimienta oregano perejil albahaca cilantro comino pimenton curcuma curry canela laurel tomillo romero levadura bicarbonato impulsor gasificante vainilla especia hierbabuena menta azafran colorante jengibre cayena guindilla eneldo cebollino clavo sazonador condimento nuez-moscada cardamomo ajo-granulado ajo-polvo ajo-molido cebolla-polvo cebolla-granulada pastilla-caldo caldo-pastilla avecrem'.split(' ').map(x => x.replace('-', ' '));
/* palabras de relleno: no dicen qué alimento es */
const TKR = 'crf carref carrefour hacendado bosque verde deliplus dia lidl aldi eroski consum alcampo hipercor granel fam familiar familiares familia pack packs bipack bpk bpack tripack extra bandeja bande bote lata tarrina malla bolsa paquete caja brick brik botella garrafa ud uds unid unidad unidades u kg kgs gr grs ml cl lt l g k m s xl gde grande grandes gran mediano mediana pequeno pequena mini maxi cat categoria especial classic clasico clasica tradicional casero casera estilo estil receta natural fresco fresca frescos frescas congelado congelada ultracongelado ultracongelada cong ultracong seleccion premium eco bio ecologico ecologica integral blanco blanca rojo roja verde amarillo negro negra dulce dulces suave picante sin con s c de del la el los las y a al en para por hueso piel tripa lactosa azucar azucares gluten sal gusto sabor sabores fina finas fino finos fileteada fileteado filete filetes loncha lonchas lonch loncheado cinta cintas taco tacos taquitos tira tiras medallon medallones lomos rodaja rodajas trozo trozos troceado troceada laminado laminada entero entera enteros limpio limpia pelado pelada pelados cortado cortada zip fte oliv oliva aceite girasol origen espana nacional iberico iberica duroc angus barra selec instantaneo instantanea instantaneas ahumado ahumada cocido cocida cocidos cocidas asado light desnatado desnatada bajo baja semillas semilla nuevo nueva duo docena media precocida precocinado andres casares facundo zespri bimbo campofrio danone marino bicen bicentury mozzar tom hierbab docena trad flores soletilla dijon transparente ligero ligera hierbas'.split(' ');
/* cómo se escriben bien al enseñarlos */
const TKT = {s: 'sin', fussion: 'fussion', hierbab: 'hierbabuena', mozzar: 'mozzarella', tom: 'tomate', gaseosa: 'gaseosa', noquis: 'ñoquis', noqui: 'ñoqui', regana: 'regañá', reganas: 'regañás', canonigos: 'canónigos', pina: 'piña', lasana: 'lasaña', bolonesa: 'boloñesa', champinon: 'champiñón', champinones: 'champiñones', atun: 'atún', salmon: 'salmón', platano: 'plátano', jamon: 'jamón', melon: 'melón', limon: 'limón', maiz: 'maíz', pequeno: 'pequeño', brocoli: 'brócoli', calabacin: 'calabacín', turron: 'turrón', polvoron: 'polvorón', melocoton: 'melocotón', cuscus: 'cuscús', salchichon: 'salchichón', pate: 'paté', cafe: 'café', te: 'té', salpicon: 'salpicón', datil: 'dátil', arandanos: 'arándanos', arandano: 'arándano', albondigas: 'albóndigas', castana: 'castaña', castanas: 'castañas', proteina: 'proteína', proteinas: 'proteínas', macarron: 'macarrón', esparragos: 'espárragos', pimenton: 'pimentón', oregano: 'orégano', cunas: 'cuñas', cuna: 'cuña', requeson: 'requesón', mejillon: 'mejillón', mejillones: 'mejillones', edulcorante: 'edulcorante', azucar: 'azúcar', int: 'integral', fam: 'familiar', burguer: 'burger', beicon: 'beicon', panales: 'pañales', bano: 'baño', q: 'queso', cong: 'congelada', coc: 'cocido', panuelos: 'pañuelos', anojo: 'añojo'};
/* raíz de la palabra: noodles = noodle, tomates = tomate */
const tkS = w => { const q = stem(w); return q.length > 4 && q.endsWith('e') ? q.slice(0, -1) : q; };
let TKX = null;
function tkDic(){
  if (TKX) return TKX; const E = [], V = new Map(), mete = (w, lem) => { w = norm(w); if (w && !V.has(w)) V.set(w, lem || w); }; let id = '';
  for (let x of TKD.split(/[\n|]/)) { if (/^[a-z]\d\d=/.test(x)) { id = x.slice(0, 3); x = x.slice(4); } const T = x.split(' ').map(w => tkS(norm(w))); E.push({id, T, s: T.reduce((a, t) => a + Math.min(6, t.length) + 2, 0) + (T.length - 1) * 2}); for (const w of x.split(' ')) { mete(w); mete(tkS(w)); if (w.length > 2 && !/%/.test(w)) { mete(w + 's'); mete(w + 'es'); } } }
  for (const w of [...TKN1, ...TKN2.flatMap(x => x.split(' ')), ...TKB.flatMap(x => x.split(' ')), ...TKR, 'refrig', 'verano', 'cocinar', 'cebollas']) { mete(w); if (w.length > 3) mete(w + 's'); }
  for (const f of FOODS) for (const w of norm(f.n).split(/[^a-z]+/)) if (w.length > 3) { mete(w); mete(w + 's'); }
  const P = {}; for (const w of V.keys()) if (w.length > 3) (P[w.length] = P[w.length] || []).push(w); const n1 = new Set(TKN1.map(tkS)), n2 = TKN2.map(x => x.split(' ').map(tkS)), b1 = new Set(TKB.filter(x => !/ /.test(x)).map(tkS)), b2 = TKB.filter(x => / /.test(x)).map(x => x.split(' ').map(tkS)), R = new Set(TKR.map(tkS));
  const I = new Map(); for (const e of E) for (const t of new Set(e.T)) { if (!I.has(t)) I.set(t, []); I.get(t).push(e); }
  return (TKX = {E, V, P, I, n1, n2, b1, b2, R, m: new Map()});
}
/* letras que el lector confunde: cuestan la mitad */
const TKO = {}; for (const g of ['o0dqcu', 'il1jt', 'nmhr', 'b8', 's5', 'ec', 'g6q', 'vu', 'pf', 'z2', 'ao']) for (const a of g) for (const b of g) if (a !== b) TKO[a + b] = 1;
function tkDist(a, b, mx){ const n = a.length, m = b.length; let p = Array.from({length: m + 1}, (_, j) => j); for (let i = 1; i <= n; i++) { const c = [i]; let mn = i; for (let j = 1; j <= m; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : TKO[a[i - 1] + b[j - 1]] ? .6 : 1)); if (c[j] < mn) mn = c[j]; } if (mn > mx) return 9; p = c; } return p[m]; }
function tkArregla(w){ /* palabra mal leída → la más parecida del diccionario */
  const X = tkDic(); if (X.V.has(w) || w.length < 4 || /\d/.test(w) && w.replace(/\d/g, '').length < 3) return w; if (X.m.has(w)) return X.m.get(w); const mx = w.length < 5 ? .7 : w.length < 8 ? 1.1 : 1.4; let b = w, q = mx + .01; for (let l = w.length - 1; l <= w.length + 1; l++) for (const v of X.P[l] || []) { const d = tkDist(w, v, q); if (d < q) { q = d; b = v; } } X.m.set(w, b); return b; }
/* palabras pegadas: TOMATEPERACRF → tomate pera crf */
function tkSepara(w){
  const X = tkDic(), n = w.length; if (X.V.has(w) || n < 5) return [w]; const c = new Float64Array(n + 1).fill(1e9), v = new Int32Array(n + 1); c[0] = 0; for (let i = 0; i < n; i++) { if (c[i] > 1e8) continue; for (let l = 1; l <= 15 && i + l <= n; l++) { const s = w.slice(i, i + l), q = X.V.has(s) && (l > 2 || /^(de|m|t|y|s|c|a)$/.test(s)) ? 1 + (l < 3 ? 1.1 : l < 4 ? .35 : 0) - l * .03 : 1.7 * l; if (c[i] + q < c[i + l]) { c[i + l] = c[i] + q; v[i + l] = i; } } }
  const o = []; for (let i = n; i > 0; i = v[i]) o.unshift(w.slice(v[i], i)); if (o.length < 2) return [w]; const sab = o.filter(x => x.length > 2 && X.V.has(x)), cub = sab.reduce((a, x) => a + x.length, 0); if ((c[n] < 1.55 * o.length && c[n] < n * .5) || (sab.length > 1 && cub >= n * .62)) return o; /* una sola palabra mal leída */ const a = tkArregla(w); if (a !== w) return [a]; return c[n] < n * .62 ? o : [w];
}
function tkPal(s){ /* nombre del ticket → palabras limpias */
  let t = norm(s).replace(/([a-z]{2})0(?=[a-z]{2})/g, '$1o').replace(/([a-z]{2})1(?=[a-z]{2})/g, '$1i').replace(/([a-z]{2})5(?=[a-z]{2})(?!5(?:uds?|kgs?|grs?|ml|cl|lt)\b)/g, '$1s').replace(/^\s*panm(?![a-z])/, 'pan m').replace(/^yopr[o0]?(?=\s|\d|$)/, 'yopro ').replace(/(\d)\s*%/g, '$1% ').replace(/([a-z])(\d)/g, '$1 $2').replace(/(\d)([a-z]{4,})/g, '$1 $2').replace(/[^a-z0-9%]+/g, ' ').trim();
  t = t.replace(/^prot(?=\s)(?! normal)/, 'proteina'); return t.split(' ').filter(Boolean).flatMap(w => /^\d/.test(w) ? [w] : tkSepara(w).map(tkArregla));
}
/* gramos que pone el propio nombre: 175G, 4X125G, 1L, DOCENA */
function tkGr(W, s){
  const t = norm(s).replace(/(\d),(\d)/g, '$1.$2').replace(/([a-wyz])(\d)/g, '$1 $2'); let m = t.match(/(\d{1,2})\s*x\s*(\d+(?:\.\d+)?)\s*(kg|g|gr|ml|cl|l)?\b/); const U = {kg: 1000, k: 1000, l: 1000, cl: 10}; if (m && (m[3] || +m[2] > 20)) return m[1] * m[2] * (U[m[3]] || 1); if (m && +m[2] <= 3 && /l\d|\dl/.test(t)) return m[1] * m[2] * 1000;
  m = t.match(/(\d+(?:\.\d+)?)\s*(kg|gr|g|ml|m|cl|l)(?![a-z])/); if (m) { const g = +m[1] * (U[m[2]] || 1); if (g >= 20 && g <= 12000) return g; } const hu = W.some(w => /^huevos?$/.test(w)); if (hu) { m = t.match(/(\d{1,2})\s*huevo/) || t.match(/\b(\d{1,2})\s*(?:u|ud|uds)?\b/); return (m && +m[1] >= 4 ? +m[1] : /media docena/.test(t) ? 6 : 12) * 60; }
  if (W.some(w => /^(yogur|natilla|flan|griego|gelatina|proteina)/.test(w)) && (m = t.match(/\bx?\s*(\d{1,2})\s*(?:u|ud|uds)?\b(?!\s*%)/)) && +m[1] > 1) return m[1] * 125; return 0;
}
/* nombre → {t: 'f' comida, 'b' se da por hecho, 'n' no es comida, '?' no lo sé; id, d dudoso} */
const tkKey = W => W.map(tkS).filter(w => !/^\d+$/.test(w)).join(' ');
function tkCl(s, W0){
  const X = tkDic(), W = W0 || tkPal(s), T = W.map(tkS), H = new Set(T), k = tkKey(W), mio = (S.tkm || {})[k]; if (mio) return mio === '-' ? {t: 'n', k, m: 1} : foodById(mio) ? {t: 'f', id: mio, k, m: 1} : {t: '?', k}; if (!T.some(t => /[a-z]{2}/.test(t))) return {t: '?', k};
  const ini = T.find(t => !/^\d/.test(t) && !/^(bolsa|pack|bandeja|bote|lata|caja|tarrina|botella|malla|paquet|x)$/.test(t)) || T[0], no = X.n2.some(p => p.length > 1 && p.every(t => H.has(t))), nn = T.find(t => X.n1.has(t));
  if ((nn || no) && !(H.has('arroz') && H.has('papel')) && !(H.has('ga') || (nn === 'agua' && H.has('gas'))) && !(nn === 'gel' && 0)) return {t: 'n', k}; if (X.b1.has(ini) || X.b2.some(p => p.every(t => H.has(t)))) return {t: 'b', k};
  let b = null, q = 0; const vis = new Set(); for (const t of H) for (const e of X.I.get(t) || []) { if (vis.has(e)) continue; vis.add(e); if (!e.T.every(z => H.has(z))) continue; const z = e.s + (e.T.includes(ini) ? 5 : 0) + (e.T[0] === ini ? 1 : 0); if (z > q) { q = z; b = e; } }
  if (b) { if (DSPB.has(b.id)) return {t: 'b', k, id: b.id}; return {t: 'f', id: b.id, k, d: b.T.includes(ini) || X.R.has(ini) ? 0 : 1}; } if (T[0] === 'bolsa') return {t: 'n', k};
  if (T.some(t => X.b1.has(t)) && T.every(t => X.b1.has(t) || X.R.has(t) || /^\d/.test(t))) return {t: 'b', k}; const L = W.filter(w => !/^\d/.test(w) && !X.R.has(tkS(w))); if (!L.length) return {t: '?', k}; const r = rxFood(L.join(' ')); if (r && r.sec) return {t: 'b', k}; if (r && r.f && FOODM[r.f.id]) return DSPB.has(r.f.id) ? {t: 'b', k} : {t: 'f', id: r.f.id, k, d: 1}; return {t: '?', k};
}
const tkNom = W => cap(W.filter((w, i) => !/^(crf|carref|bipack|bpk|x|u|ud|uds)$/.test(w) && (w.length > 2 || /^\d|^(de|y|a|el|la|te|kg|gr|g|l|t|m|q|c|ac|en)$/.test(w) || (w === 's' && /^(tripa|hueso|lactosa|sal|gluten|azucar|piel)/.test(W[i + 1] || '')))).map(w => TKT[w] || rxTildes(w)).join(' ').replace(/\b(\d+)\s*x\s*(\d+)\b/g, '$1×$2').replace(/\s+/g, ' ').trim());
/* ----- cajas de texto → renglones, aunque el papel esté torcido o arrugado ----- */
function tkFilas(out){
  /* la misma línea leída dos veces (donde se montan dos trozos de la imagen) */ { const o = []; for (const b of out.slice().sort((a, b) => (b.c || 0) - (a.c || 0) || b.w - a.w)) if (!o.some(q => Math.abs(q.y - b.y) < Math.max(q.h, b.h) * .5 && Math.min(q.x + q.w, b.x + b.w) - Math.max(q.x, b.x) > Math.min(q.w, b.w) * .6)) o.push(b); out = o; }
  const B = out.slice().sort((a, b) => a.x - b.x), an = B.filter(b => b.w > b.h * 5 && b.a != null).map(b => b.a).sort((a, b) => a - b), am = an[an.length >> 1] || 0, F = [];
  for (const b of B) { let m = null, q = 1e9; const cx = b.x + b.w / 2; for (const f of F) { const u = f.b[f.b.length - 1], ux = u.x + u.w / 2; if (b.x < u.x + u.w - Math.min(u.w, b.w) * .25) continue; const an1 = u.a != null && u.w > u.h * 6 && Math.abs(u.a - am) < .08 ? u.a : am, dy = Math.abs(b.y - (u.y + Math.tan(an1) * (cx - ux))); if (dy < Math.max(u.h, b.h) * .85 && dy < q) { q = dy; m = f; } } if (m) m.b.push(b); else F.push({b: [b]}); }
  return F.map(f => ({b: f.b, y: f.b[0].y, x: f.b[0].x, h: f.b[0].h, t: f.b.map(b => b.t).filter(Boolean).join(' ').trim(), np: f.b.filter((b, i) => i && (!b.t || /^-?\s*\d+\s*[.,]\s*\w{2}\s*€?$/.test(b.t))).length})).sort((a, b) => a.y - b.y);
}
const TKFIN = /^\W*(total|subtotal|sub total|importe total|\d{1,3} ?art)|total ?a ?pagar|tarjeta ?banc|^iva\b|base ?imponible|^entrega|^cambio\b|^efectivo|a ?pagar/, TKDTO = /descuento|dto\b|dto\.|cupon|promocion|\bpromo\b|ahorro|\b\d? ?\d ?x ?\d en |en ?el ?mas|2a ?unidad|2 ?a ?ud|\bvale\b|club|cheque|redondeo/, TKCAB = /telefono|telf|tlf|\bcif\b|\bnif\b|factura|simplificada|\bc\.?p\.?\b|atencion|cliente|centros ?comerc|www|http|destacar|compartir|devolver|gracias|horario|cajer|\bcaja\b|\bop\b|\d{1,2}[/:]\d{2}[/:]\d{2,4}|\b\d{1,2}:\d{2}\b|avenida|\bavda?\b|\bcalle\b|\bc\/|s\.a\b|badajoz|caceres|merida|descripc|p\. ?unit/;
const tkSuper = t => /mercadona/.test(t) ? 'Mercadona' : /carrefour/.test(t) ? 'Carrefour' : /\blidl\b/.test(t) ? 'Lidl' : /\baldi\b/.test(t) ? 'Aldi' : /\bdia\b.*(retail|s\.?a)|supermercados dia/.test(t) ? 'Dia' : /eroski/.test(t) ? 'Eroski' : /consum\b/.test(t) ? 'Consum' : /alcampo/.test(t) ? 'Alcampo' : '';
const tkPinta = t => { const s = norm(t); return /factura simplif|p\. ?unit|art\. ?total|total ?a ?pagar|mercadona|centros comerciales carrefour|(^|\n)\W*total\b.*\d/.test(s) && (s.match(/\d+[.,]\d{2}\b/g) || []).length > 4 || (s.match(/(^|\n).{4,40}\s-?\d{1,3}[.,]\d{2}(?=\n|$)/g) || []).length > 7; };
/* renglones → productos */
function tkLee(F){
  const N = F.map(f => norm(f.t)), todo = N.join('\n'); let a = 0, z = F.length; N.forEach((t, i) => { if (/descripc|p\.? ?unit/.test(t) || (/^[*=\-_ .]{6,}$/.test(t) && i < F.length * .6)) a = i + 1; }); for (let i = a; i < F.length; i++) if (TKFIN.test(N[i])) { z = i; break; }
  let visto = a > 0; const R = [], fe = todo.match(/\b(\d{1,2})[/.-](\d{1,2})[/.-](20\d{2}|\d{2})\b/); let u = null;
  for (let i = a; i < z; i++) {
    const f = F[i], t = N[i].replace(/\s+/g, ' ').trim(); if (!t || /^[^a-z0-9]+$/.test(t)) continue; let m;
    if ((m = t.match(/^(\d{1,2}[.,]\s?\d{3})\s*(?:kg|k\b|x)/)) || (m = t.match(/^(\d{1,2}[.,]\d{3})\b.*\/\s*kg/))) { if (u) u.g = Math.round(parseFloat(m[1].replace(/\s/g, '').replace(',', '.')) * 1000); continue; }
    if (TKDTO.test(t) || /^-/.test(t)) { u = null; continue; } if ((m = t.match(/^(\d{1,2})\s*[x*]\s*(?:\(|\d|$)/)) && !/[a-z]{3}/.test(t.slice(m[0].length))) { if (u) u.n = +m[1]; continue; }
    if (TKCAB.test(t) && !(f.np && !/telef|telf|cif|nif|factura|destacar/.test(t)) || !/[a-z]{3}/.test(t.replace(/\b(eur|kg)\b/g, ''))) continue;
    /* sin cabecera reconocible: lo de antes del primer precio es el nombre y la dirección de la tienda */ const pr = f.np || /\d[.,]\d{2}\s*€?$/.test(t); if (!visto && !pr && !/^\d{1,2}\s*[x*]\s*[(\d]|^\d{1,2}[.,]\s?\d{3}\s*kg/.test(N[i + 1] || '')) continue; visto = true;
    let s = f.b.map((b, j) => j && /^-?\s*\d+\s*[.,]\s*\w{2}\s*€?$/.test(b.t) ? '' : b.t).join(' ').replace(/\s+-?\d+[.,]\d{2}\s*€?\s*[A-Z]?$/, '').replace(/\s+-?\d+[.,]\d{2}\s*€?$/, '').trim(), n = 1;
    s = s.replace(/\s+(?:[A-Z]{1,2}\d{2,3}|\d[A-Z]\d{2})$/, ''); /* código de oferta */ m = s.match(/^(\d{1,3})\s*(?=[A-Za-zÁÉÍÓÚÑ+]|\d{1,2}\s*HUEVO)/i);
    if (m && !/^\d+\s*(?:%|x\s*\d)/i.test(s)) { const d = m[1], res = s.slice(m[0].length); if (f.np >= 2) { n = +d <= 40 ? +d : +d[0]; s = res; } else if (/^huevo/i.test(res)) s = d.length > 2 ? d.slice(1) + ' ' + res : d + ' ' + res; else if (d.length === 1) { n = +d; s = res; } else { n = 1; s = (d[0] === '1' ? d.slice(1) + ' ' : d + ' ') + res; } } else if (f.np >= 2) n = 2; /* dos precios (unidad y total): son varios aunque no se lea cuántos */
    s = s.replace(/^[+·.\-–*'"|\s]+/, '').trim(); if ((s.match(/[a-záéíóúñ]/gi) || []).length < 3) continue; const W = tkPal(s); if (!W.length) continue; u = {s, W, n: clamp(n || 1, 1, 40), g: 0, x: tkGr(W, s), np: f.np}; R.push(u);
  }
  let d = ''; if (fe) { const y = +fe[3] < 100 ? 2000 + +fe[3] : +fe[3], q = `${y}-${String(fe[2]).padStart(2, '0')}-${String(fe[1]).padStart(2, '0')}`; if (+fe[2] <= 12 && +fe[1] <= 31 && q <= ds() && q > addD(ds(), -400)) d = q; }
  return {it: R.map(r => { const c = tkCl(r.s, r.W), g = r.g || (r.x || (c.id ? dspEnv(dspK(c.id)) : 0)) * r.n; return {o: tkNom(r.W) || cap(r.s.toLowerCase()), n: r.n, kg: r.g, g: Math.round(g), ...c}; }), su: tkSuper(todo), d};
}
/* varias fotos del mismo ticket: se quita lo que se repite entre una y la siguiente */
function tkJunta(P){ const o = P[0]; for (const q of P.slice(1)) { const A = o.it.map(x => x.k), B = q.it.map(x => x.k); let k = 0; for (let n = Math.min(A.length, B.length); n >= 2 && !k; n--) if (A.slice(-n).every((x, i) => x === B[i])) k = n; o.it.push(...q.it.slice(k)); o.su = o.su || q.su; o.d = o.d || q.d; } return o; }
/* ----- pantalla ----- */
const tkOcr = (cv, av) => new Promise((ok, mal) => { clearTimeout(RXOFF); const w = RXW || (RXW = new Worker('lector-texto.js', {type: 'module'})), d = cv.getContext('2d', {willReadFrequently: true}).getImageData(0, 0, cv.width, cv.height); w.onmessage = e => { const r = e.data; if (r.t === 'carga' || r.t === 'lee') { if (av) av(r.t, r.p); } else if (r.t === 'error') { rxOff(); mal(new Error(r.e)); } else { RXOFF = setTimeout(rxOff, 45000); ok(r); } }; w.onerror = e => { rxOff(); mal(new Error('lector ' + (e.message || ''))); }; w.postMessage({t: 'lee', px: d.data.buffer, w: cv.width, h: cv.height, tk: 1}, [d.data.buffer]); });
function tkSheet(){ const ya = SH.find(x => x.kind === 'tk'); if (ya) closeSheet(ya); return openSheet({kind: 'tk', cls: 'tall', st: {busy: '', p: 0, err: '', it: null}, onClose: o => { o.st.fin = 1; }, render: tkRender}); }
const tkPon = (o, t, p) => { if (o.st.fin) return; o.st.busy = t; o.st.p = p; const a = $('#rxT', o.el), b = $('#rxP', o.el); if (a && b) { a.textContent = t; b.style.width = Math.round(p * 100) + '%'; } else renderSheet(o); };
async function tkFotos(o, F){
  F = [...F].slice(0, 6); if (!F.length) return; o.st.err = ''; const P = []; try { tkPon(o, 'Abriendo el ticket…', .02); for (let i = 0; i < F.length; i++) { const c = await rxCanvas(F[i]), n = F.length > 1 ? ` ${i + 1} de ${F.length}` : ''; const r = await tkOcr(c, (q, p) => tkPon(o, q === 'carga' ? 'Preparando el lector…' : `Leyendo el ticket${n}…`, q === 'carga' ? p * .25 : .25 + (i + p) / F.length * .75)); lss(LEC_LS, '1'); P.push(tkLee(tkFilas(r.out))); } } catch (e) { if (o.st.fin) return; o.st.busy = ''; o.st.err = navigator.onLine === false && !lsg(LEC_LS) ? 'La primera vez necesito conexión para descargar el lector.' : 'No he podido leer esa imagen. Prueba con otra foto.'; renderSheet(o); return; }
  if (!o.st.fin) tkMete(o, tkJunta(P));
}
function tkMete(o, R){ const s = o.st; s.busy = ''; if (!R.it.length) { s.err = 'No encuentro productos en esa imagen. Pon el ticket estirado, con luz y sin sombras, y que se lean los nombres.'; renderSheet(o); return; } s.it = R.it.map((x, i) => ({...x, i})); s.su = R.su; s.d = R.d; s.ver = 0; s.rep = tkVisto(s.it); renderSheet(o); const b = $('.shb', o.el); if (b) b.scrollTop = 0; }
const tkHue = it => it.map(x => x.k).sort().join('|').split('').reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(36), tkVisto = it => (S.tks || []).includes(tkHue(it));
const tkFila = x => { const f = x.t === 'f' ? foodById(x.id) : null, q = x.kg ? `${n1(x.kg / 1000)} kg` : x.n > 1 ? `× ${x.n}` : ''; return `<li class="tki${x.t === '?' ? ' no' : x.d ? ' du' : ''}"><button class="tkn" data-a="tkCam" data-i="${x.i}"><b>${esc(f ? sinPar(f.n) : x.o)}</b>${f ? (s => s ? `<small>${esc(s)}</small>` : '')([norm(x.o) === norm(sinPar(f.n)) ? '' : x.o, q].filter(Boolean).join(' · ')) : '<small>Toca para decirme qué es</small>'}</button><button class="icb" data-a="tkNo" data-i="${x.i}" aria-label="Quitar ${esc(x.o)}">${ic('x')}</button></li>`; };
function tkRender(o){
  const s = o.st, cab = {h: `<div class="shtt"><h2>${s.it ? 'Revisa el ticket' : 'Pasar el ticket'}</h2><p class="muted small">${s.it ? [s.su, s.d ? fday(s.d).toLowerCase() : ''].filter(Boolean).join(' · ') || 'Comprueba que está todo' : 'De la compra a tu despensa'}</p></div>${xBtn}`};
  if (s.busy) return {...cab, b: `<div class="rxload"><span class="spin"></span><b id="rxT">${esc(s.busy)}</b><div class="bar"><i id="rxP" style="width:${Math.round(s.p * 100)}%"></i></div><p class="note">El ticket se lee dentro del móvil, no se envía a ningún sitio.${lsg(LEC_LS) ? '' : ' La primera vez se descarga el lector (unos 9 MB) y ya se queda guardado.'}</p></div>`};
  const elige = (t, d) => `<label class="rxop"><input type="file" accept="image/*" multiple data-f="tkImg2" class="vh" aria-label="Elegir la foto del ticket"><span class="rxi">${ic('foto')}</span><span><b>${t}</b><small>${d}</small></span></label>`;
  if (!s.it) return {...cab, b: `${s.err ? `<p class="err">${esc(s.err)}</p>` : ''}${elige('Foto o captura del ticket', 'Si es largo, puedes elegir varias.')}<ul class="tips"><li>Estira el papel y hazle la foto de cerca, con buena luz.</li><li>Si tienes el ticket en la app o en el correo del súper, una captura se lee aún mejor.</li><li>Antes de guardar podrás corregir lo que haga falta.</li></ul>`};
  const F = s.it.filter(x => x.t === 'f' && !x.d), D2 = s.it.filter(x => x.t === '?' || (x.t === 'f' && x.d)), N = s.it.filter(x => x.t === 'n' || x.t === 'b'), n = s.it.filter(x => x.t === 'f').length, viejo = s.d && s.d < addD(ds(), -9);
  return {...cab, b: `${s.rep ? '<p class="rtip"><span>Este ticket ya lo habías pasado. Si lo guardas otra vez, se sumará.</span></p>' : viejo ? `<p class="rtip"><span>Es del ${esc(fday(s.d).toLowerCase())}: quita con la ✕ lo que ya no te quede.</span></p>` : ''}${D2.length ? `<section><h3>Míralos tú (${D2.length})</h3><p class="muted small">No los tengo claros. Tócalos para corregirlos: la próxima vez me acuerdo.</p><ul class="tkl">${D2.map(tkFila).join('')}</ul></section>` : ''}${F.length ? `<section><h3>Para la despensa (${F.length})</h3><ul class="tkl">${F.map(tkFila).join('')}</ul></section>` : ''}${N.length ? `<section class="tkf"><button class="link" data-a="tkVer" aria-expanded="${!!s.ver}">${s.ver ? 'Ocultar' : 'Ver'} lo que no guardo (${N.length})</button>${s.ver ? `<p class="muted small">Lo que no es comida, y las especias y básicos que se dan por hechos. Toca uno si me he equivocado.</p><div class="chips wrap">${N.map(x => `<button class="chip" data-a="tkCam" data-i="${x.i}">${esc(x.o)}</button>`).join('')}</div>` : ''}</section>` : ''}`, f: `<button class="btn pri" data-a="tkGua"${n ? '' : ' disabled'}>${ic('desp')} Guardar ${plural(n, 'producto')}</button>`};
}
const tkApr = (x, v) => { if (!x.k) return; const m = S.tkm && typeof S.tkm === 'object' ? S.tkm : (S.tkm = {}); m[x.k] = v; const K = Object.keys(m); if (K.length > 500) delete m[K[0]]; touchS(); };
A.tkNew = () => { recLib().catch(() => {}); tkSheet(); };
const tkEmp = F => { if (!F.length) return; recLib().catch(() => {}); tkFotos(tkSheet(), F); };
FC.tkImg = t => { const F = t.files ? [...t.files] : []; t.value = ''; tkEmp(F); }; FC.tkImg2 = (t, ev, o) => { const F = t.files ? [...t.files] : []; t.value = ''; tkFotos(o, F); };
A.tkVer = (t, ev, o) => { o.st.ver = !o.st.ver; const y = $('.shb', o.el).scrollTop; renderSheet(o); $('.shb', o.el).scrollTop = y; };
const tkRe = o => { const y = $('.shb', o.el).scrollTop; renderSheet(o); $('.shb', o.el).scrollTop = y; };
A.tkNo = (t, ev, o) => { const x = o.st.it.find(q => q.i === +t.dataset.i); if (!x) return; const j = o.st.it.indexOf(x); o.st.it.splice(j, 1); tkRe(o); toast(`Fuera: ${x.o}`, () => { o.st.it.splice(j, 0, x); tkRe(o); }); };
/* corregir: elegir el alimento o decir que no es comida */
A.tkCam = (t, ev, o) => { const x = o.st.it.find(q => q.i === +t.dataset.i); if (!x) return; openSheet({kind: 'tkp', cls: 'tall', st: {q: tkQ0(x), x, o}, render: p => ({h: `<div class="shtt"><h2>¿Qué es?</h2><p class="muted small">En el ticket: ${esc(x.o)}</p></div>${xBtn}`, b: `<div class="sbox">${ic('search')}<input class="in" data-f="tkQ" value="${esc(p.st.q)}" placeholder="Buscar alimento" aria-label="Buscar alimento" autocomplete="off" enterkeyhint="search"></div><div id="tkP">${tkPick(p)}</div>`, f: '<button class="btn sec" data-a="tkNc">No es comida o no lo guardo</button>'})}); };
/* se empieza buscando la primera palabra del ticket que dé resultados */
const tkQ0 = x => (x.o || '').split(' ').filter(w => w.length > 3 && !/^\d/.test(w)).find(w => foodSearch(w).some(f => FOODM[f.id])) || (x.t === 'f' ? sinPar((foodById(x.id) || {}).n).split(' ')[0] : '');
const tkPick = p => { const q = p.st.q.trim(); return q ? foodSearch(q).filter(f => FOODM[f.id]).slice(0, 20).map(f => `<button class="frow" data-a="tkEl" data-id="${esc(f.id)}"><span class="fn">${esc(f.n)}<small>${esc(CATS[f.cat] || '')}</small></span></button>`).join('') || '<p class="empty">Nada con ese nombre. Elige algo parecido: es solo para saber qué tienes.</p>' : '<p class="empty">Escribe qué es, por ejemplo «yogur» o «pan».</p>'; };
FI.tkQ = (t, ev, p) => { p.st.q = t.value; $('#tkP', p.el).innerHTML = tkPick(p); };
A.tkEl = (t, ev, p) => { const {x, o} = p.st, f = foodById(t.dataset.id); if (!f) return; if (x.t !== 'f' || !x.g) x.g = Math.round((x.kg || dspEnv(dspK(f.id))) * (x.kg ? 1 : x.n)); x.t = 'f'; x.id = f.id; x.d = 0; tkApr(x, f.id); for (const y of o.st.it) if (y !== x && y.k === x.k) { y.t = 'f'; y.id = f.id; y.d = 0; } closeSheet(p); tkRe(o); };
A.tkNc = (t, ev, p) => { const {x, o} = p.st; tkApr(x, '-'); for (const y of o.st.it) if (y.k === x.k) { y.t = 'n'; y.d = 0; } closeSheet(p); tkRe(o); };
A.tkGua = (t, ev, o) => {
  const s = o.st, L = s.it.filter(x => x.t === 'f' && foodById(x.id)); if (!L.length) return; const old = clone({d: S.desp || [], i: S.dsi || {}, o: S.dso || [], s: S.shop || [], t: S.tks || []}), M = new Map(); for (const x of L) { const k = dspK(x.id), e = M.get(k) || {id: x.id, g: 0, o: []}; e.g += x.g || 0; e.o.push(x.o); M.set(k, e); }
  for (const [k, e] of M) { dspPon(e.id, e.g, ''); if (dspI()[k]) dspI()[k].o = [...new Set([...e.o, ...(dspI()[k].o || [])])].slice(0, 3); } let ta = 0; for (const x of S.shop || []) if (!x.ok && x.f && M.has(dspK(x.f))) { x.ok = 1; ta++; }
  /* lo que se guarda aunque estuviera en duda queda aprendido */ for (const x of L) if (x.d) tkApr(x, x.id); S.tks = [tkHue(s.it), ...(S.tks || [])].slice(0, 20); touchS(); closeSheet(o); const h = SH.find(x => x.kind === 'rec'); if (h) { h.st.tab = 'd'; renderSheet(h); $('.shb', h.el).scrollTop = 0; } else recHub('d');
  toast(`${plural(M.size, 'cosa', 'cosas')} en la despensa${ta ? ` y ${ta === 1 ? 'una tachada' : ta + ' tachadas'} de la compra` : ''}`, () => { S.desp = old.d; S.dsi = old.i; S.dso = old.o; S.shop = old.s; S.tks = old.t; touchS(); dspPinta(); });
};
ATAJO.ticket = () => { go('nutricion'); A.tkNew(); };
SECTIONS.push({t: 'Pasar un ticket de la compra', k: 'ticket recibo foto escanear compra super mercadona carrefour lidl dia despensa', ic: 'tick', fn: () => { go('nutricion'); A.tkNew(); }});

/* ===== ¿qué ceno hoy? tres platos que cuadran con lo que te queda del día y con lo que hay en casa ===== */
const CENQ = {des: '¿Qué desayuno?', com: '¿Qué como hoy?', mer: '¿Qué meriendo?', cen: '¿Qué ceno hoy?'}, CENL = {des: 'el desayuno', com: 'la comida', mer: 'la merienda', cen: 'la cena'};
const cenaMk = () => { const m = restoDia(ds()).mk; return CENQ[m] ? m : 'cen'; }, cenaT = () => CENQ[cenaMk()];
/* los cuatro botones de «¿qué como?» */
const comeBtns = rec => `<div class="come4"><button class="btn acc" data-a="cenaOpen">${ic('cena')} ${cenaT()}</button>${rec ? `<button class="btn sec" data-a="tkNew">${ic('tick')} Pasar un ticket</button>` : `<button class="btn sec" data-a="dspOpen">${ic('desp')} Mi despensa</button>`}<button class="btn sec" data-a="menu4">${ic('menu4')} Menú del día</button><button class="btn sec" data-a="semOpen">${ic('sem')} De la semana</button></div>`;
/* lo que toca en esa comida: lo que queda del día, guardando sitio para las que faltan después */
function cenaMeta(mk, d){
  const day = dayObj(d), t = dayTot(day), g = S.goal, O = ['des', 'com', 'mer', 'cen'], h = d === ds() ? new Date().getHours() : 0, fin = {des: 12, com: 17, mer: 20, cen: 25}, des = O.slice(O.indexOf(mk) + 1).filter(k => !((day.m && day.m[k]) || []).length && h < fin[k]), w = RPE[mk] / (RPE[mk] + des.reduce((a, k) => a + RPE[k], 0)), k0 = g.k - t.k, p0 = g.p - t.p;
  return {k0, p0, k: clamp(k0 * w, mk === 'mer' ? 120 : 260, Math.max(320, g.k * RPE[mk] * 1.35)), p: clamp(p0 * w, mk === 'mer' ? 8 : 20, 65), poco: k0 * w < (mk === 'mer' ? 100 : 240)};
}
function cenaHaz(st, n = 3){
  const o = cenaMeta(st.mk, st.date), E = dspEst(), T = new Set(Object.keys(E).filter(k => !E[k].q)), pre = new Map(), fv = new Set(S.fav || []), RAC = [.75, 1, 1.25, 1.5, 1.75, 2]; for (let i = 0; i <= 3; i++) for (const L of Object.values(dayObj(addD(st.date, -i)).m || {})) for (const e of L || []) pre.set(e.fid, Math.max(pre.get(e.fid) || 0, .5 - i * .1));
  const gas = dspGasta(E); let pool = mnTodas().filter(r => r.mo.includes(RMK[st.mk]) && mnOk(r, st.t)); if (pool.length < 3) pool = mnTodas().filter(r => mnOk(r, st.t));
  const X = pool.map(r => { let x = 1, e = 9; for (const q of RAC) { const z = Math.abs(r.per.k * q - o.k) / o.k; if (z < e - .02) { e = z; x = q; } } const F = dspFaltaK(r, T), f = [...F.values()], us = dspUsa(r, gas); return {r, x, f, us, q: e * 1.2 + Math.max(0, o.p - r.per.p * x) / Math.max(15, o.p) * 1.1 + (st.casa ? Math.min(5, f.length) * .32 : 0) + (pre.get(r.id) || 0) - (fv.has(r.id) ? .08 : 0) - Math.min(.6, us.reduce((a, y) => a + .16 + y.u * .2, 0)) + (x > 1.75 ? .2 : x > 1.5 ? .1 : 0) + Math.random() * .1}; }).filter(x => !(st.ya || []).includes(x.r.id)).sort((a, b) => a.q - b.q);
  const R = []; while (R.length < n && X.length) { let b = 0, q = 1e9; X.slice(0, 60).forEach((c, i) => { let z = c.q; for (const s of R) { const m = mnBase(s.r); if (m && m === mnBase(c.r)) z += .3; if (s.r.dib && c.r.dib && s.r.dib.split(',')[0] === c.r.dib.split(',')[0]) z += .1; } if (z < q) { q = z; b = i; } }); R.push(X.splice(b, 1)[0]); }
  return {o, L: R};
}
function cenaSheet(mk){
  const st = {mk: mk || cenaMk(), t: S.set.menu || '', casa: casaOn(), date: ds(), ya: [], L: null}; const o = openSheet({kind: 'cena', cls: 'tall', st, onClose: () => { if (VIEW === 'nutricion') render(); }, render: cenaRender}); recLib().then(() => cenaNueva(o)).catch(() => { st.err = 1; renderSheet(o); });
}
function cenaNueva(o, mas){ const s = o.st; if (mas && s.L) s.ya.push(...s.L.map(x => x.r.id)); if (!window.RECETAS) return; let r = cenaHaz(s); if (r.L.length < 3 && s.ya.length) { s.ya = []; r = cenaHaz(s); } s.L = r.L; s.o = r.o; if (o.el.isConnected) { renderSheet(o); $('.shb', o.el).scrollTop = 0; } }
function cenaRender(o){
  const s = o.st, cab = {h: `<div class="shtt"><h2>${CENQ[s.mk]}</h2><p class="muted small">${s.o ? s.o.poco ? 'Hoy ya casi has llegado a tus calorías: algo ligero' : `Te tocan unas ${n0(s.o.k)} kcal y ${n0(s.o.p)} g de proteína` : 'Según lo que te queda del día'}</p></div>${xBtn}`};
  if (s.err) return {...cab, b: '<p class="err">No se han podido cargar las recetas. Comprueba la conexión.</p>'}; if (!s.L) return {...cab, b: '<div class="status"><span class="spin"></span><span>Buscando…</span></div>'};
  return {...cab, b: `<div class="seg3 mini5" role="tablist">${SMC.map(([k, l]) => `<button role="tab" data-a="cenaM" data-k="${k}" aria-selected="${s.mk === k}">${l}</button>`).join('')}</div><div class="chips">${MNT.map(([k, l]) => `<button class="chip" data-a="cenaF" data-k="${k}" aria-pressed="${s.t === k}">${l}</button>`).join('')}</div>${casaSw(s)}${dsp().length < 3 ? `<button class="rtip rtb" data-a="tkNew">${ic('tick')}<span>Pasa el ticket de la compra y te propondré platos con lo que tienes en casa.</span></button>` : ''}${s.L.map((c, i) => { const {r, x, f} = c; return `<article class="cen"><button class="cenb" data-a="cenaVer" data-i="${i}"><span class="rci">${recImg(r) ? `<img src="${recImg(r)}" alt="">` : ic('food')}${r.min ? `<u>${r.min} min</u>` : ''}</span><span><b>${esc(r.n)}</b><small>${racT(x)} · ${n0(r.per.k * x)} kcal · ${n0(r.per.p * x)} g prot.</small>${dsp().length > 2 ? dspTag(f) : ''}${dspUsaTag(c.us || [])}</span></button><div class="cenx"><button class="btn sec sm" data-a="cenaVer" data-i="${i}">Ver receta</button>${f.length && dsp().length > 2 ? `<button class="btn sec sm" data-a="cenaCo" data-i="${i}">${ic('cart')} Comprar</button>` : ''}<button class="btn acc sm" data-a="cenaAdd" data-i="${i}">Apuntar</button></div></article>`; }).join('') || '<p class="empty">No hay recetas con eso. Prueba a quitar el filtro.</p>'}<button class="btn sec" data-a="cenaMas">${ic('swap')} Otras tres</button><button class="link cenl" data-a="cenaTup">¿Tupper o comes fuera? Apúntalo escribiendo</button>`};
}
A.cenaOpen = () => cenaSheet(); A.dspOpen = () => recHub('d');
A.cenaM = (t, ev, o) => { o.st.mk = t.dataset.k; o.st.ya = []; o.st.L = null; cenaNueva(o); }; A.cenaMas = (t, ev, o) => cenaNueva(o, 1);
A.cenaF = (t, ev, o) => { o.st.t = t.dataset.k; if (S.set.menu !== o.st.t) { S.set.menu = o.st.t; touchS(); } o.st.ya = []; const x = $('.chips', o.el).scrollLeft; cenaNueva(o); $('.chips', o.el).scrollLeft = x; };
A.cenaVer = (t, ev, o) => { const {r, x} = o.st.L[+t.dataset.i]; recSheet(r.id, o.st.mk); const s = SH[SH.length - 1]; s.st.com = x; s.st.date = o.st.date; renderSheet(s); };
A.cenaCo = (t, ev, o) => { const {r, x} = o.st.L[+t.dataset.i], q = dspResta(ingL(r, x / r.rac)); shopAdd(q.L); toast(`${plural(q.L.length, 'producto')} en la lista de la compra`); };
A.cenaAdd = (t, ev, o) => { const {r, x} = o.st.L[+t.dataset.i], day = ensureDay(o.st.date), f = recFood(r); day.m[o.st.mk].push({k: uid(), fid: r.id, n: r.n, g: Math.round(r.tot.g / r.rac * x), f: snap(f)}); saveD(day); afterAdd(o.st.date, `${r.n}: añadido a ${MN[o.st.mk].toLowerCase()}`); };
A.cenaTup = (t, ev, o) => { const m = o.st.mk; closeSheet(o); txSheet({meal: m, date: ds()}); };
SECTIONS.push({t: '¿Qué ceno hoy?', k: 'cena que ceno como hoy ideas rapido despensa macros propuesta comida desayuno merienda', ic: 'cena', fn: () => { go('nutricion'); cenaSheet(); }});

/* ===== «Gasta antes»: lo fresco que lleva días en casa =====
   Días en la nevera: [desde cuándo conviene gastarlo, desde cuándo hay que mirarlo bien antes de usarlo].
   Guía: tablas de conservación de OCU y FoodSafety.gov (pollo, carne picada y pescado crudos, 1 o 2 días; carne en piezas, de 3 a 5). */
const DSV = {c01: [1, 4], c05: [1, 4], c15: [1, 3], c35: [1, 3], c32: [1, 4], p01: [1, 3], p02: [1, 3], p10: [1, 3], p05: [1, 3], p04: [1, 3], p13: [1, 3], c14: [2, 6], c17: [2, 6], c33: [3, 9],
  v03: [3, 9], v02: [3, 9], v11: [3, 9], v15: [3, 9], v01: [4, 12], v12: [4, 11], v05: [5, 13], v10: [5, 14], v04: [5, 13], v13: [5, 13], v06: [6, 16], v14: [6, 15], v23: [7, 18], v28: [7, 18], f05: [2, 6], f06: [2, 7], f16: [3, 8], f01: [4, 10], f14: [4, 10], f07: [5, 12], l13: [6, 18], l15: [6, 16], l30: [6, 16]};
IC.nieve = '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M12 6.5 9.8 4.6M12 6.5l2.2-1.9M12 17.5l-2.2 1.9M12 17.5l2.2 1.9"/>';
const dspCong = k => { const x = dspI()[k]; return !!x && (!!x.fz || (x.o || []).some(o => /\b(ultra)?cong/i.test(norm(o)))); };
const dspEdad = k => { const x = dspI()[k]; return x && x.t ? Math.max(0, Math.round((pd(ds()) - pd(x.d0 || x.t)) / 864e5)) : 0; };
/* lista ordenada por prisa: u va de 0 (hay tiempo) a 1 (hoy) y duda = ya toca mirarlo antes de usarlo */
function dspGasta(E = dspEst()){
  return Object.values(E).filter(x => DSV[x.k] && x.t && !x.q && !dspCong(x.k)).map(x => { const d = dspEdad(x.k), [a, b] = DSV[x.k]; return {k: x.k, d, u: clamp((d - a + 1) / (b - a + 1), 0, 1), duda: d > b, si: d >= a}; }).filter(x => x.si).sort((a, b) => b.duda - a.duda || b.u - a.u || b.d - a.d);
}
const dspHace = d => d === 1 ? 'desde ayer' : `hace ${d} días`;
function dspGasHTML(E){
  const L = dspGasta(E); if (!L.length) return ''; const fila = x => `<li class="dsw"><span><b>${esc(dspN(x.k))}</b><small>${dspHace(x.d)}${x.duda ? ' · mira si sigue bien' : ''}</small></span><span class="ds3"><button data-a="dspFz" data-k="${esc(x.k)}">Congelar</button><button data-a="dspE" data-k="${esc(x.k)}" data-e="0">Se acabó</button></span></li>`;
  return `<section class="dsq dsg7"><div class="cardh"><h3>Gasta antes</h3><button class="link" data-a="cenaOpen">Ver ideas</button></div><ul class="dsl2">${L.slice(0, 5).map(fila).join('')}</ul><p class="muted small">Si el envase trae fecha, manda la del envase. Lo que no vayas a usar pronto, congélalo.</p></section>`;
}
A.dspFz = t => { const k = t.dataset.k, I = dspI(), x = I[k] || (I[k] = {t: ds(), c: 0, g: dspEnv(k), p: dspEnv(k), o: []}), n = dspN(k); if (dspCong(k)) { delete x.fz; x.o = (x.o || []).filter(o => !/\b(ultra)?cong/i.test(norm(o))); x.d0 = ds(); toast(`${n}: fuera del congelador`); } else { x.fz = ds(); toast(`${n}: en el congelador`, () => { delete x.fz; touchS(); dspPinta(); }); } touchS(); dspPinta(); };
/* lo que se aprovecha en una receta: [{k, u}] */
const dspUsa = (r, L) => L.length ? L.filter(x => !x.duda && r.ing.some(i => dspK(i.f) === x.k && i.g / r.rac >= 30)) : [];
const dspUsaTag = L => L.length ? `<small class="usa">Gasta: ${esc(L.slice(0, 3).map(x => dspN(x.k)).join(', ').toLowerCase())}</small>` : '';

/* ===== tu foto en cada receta: se queda en este móvil, como las fotos de progreso ===== */
const RFO = new Map(); let RFOP = null;
const recImg0 = recImg; let RFO1 = 0; recImg = r => (RFO1 || rfoHay(), RFO.has(r.id)) ? RFO.get(r.id).u : recImg0(r);
const rfoCarga = () => RFOP || (RFOP = fTx('readonly', s => s.getAll()).then(T => { const yo = fotYo(); for (const x of T || []) if (x.p === 'rec' && (!x.u || x.u === yo) && x.b) RFO.set(x.r, {id: x.id, u: URL.createObjectURL(x.b)}); if (RFO.size) for (const o of SH) if (['rec', 'rs', 'cena', 'menu4', 'sem'].includes(o.kind)) renderSheet(o); }).catch(() => {}));
const recLibF = recLib; const rfoHay = () => { if (RFO1) return; RFO1 = 1; try { if (typeof indexedDB !== 'undefined') recLibF().then(rfoCarga).catch(() => {}); } catch (e) { /* sin fotos */ } };
function rfoHero(r, im){ rfoHay(); const mia = RFO.has(r.id); return `<div class="rhero${im ? '' : ' sin'}">${im ? `<img src="${im}" alt="">` : ''}${im && r.mia && !mia ? '<span class="rho">Imagen orientativa</span>' : ''}<label class="rhf">${ic('cam')}<span>${mia ? 'Cambiar foto' : 'Pon tu foto'}</span><input type="file" accept="image/*" data-f="rfoN" aria-label="${mia ? 'Cambiar la foto' : 'Poner una foto tuya'} de ${esc(r.n)}"></label>${mia ? `<button class="rhq" data-a="rfoQ" aria-label="Quitar tu foto">${ic('x')}</button>` : ''}</div>`; }
async function rfoFuera(id){ const x = RFO.get(id); if (!x) return; RFO.delete(id); URL.revokeObjectURL(x.u); await fTx('readwrite', s => s.delete(x.id)); }
FC.rfoN = async (t, ev, o) => { const f = t.files && t.files[0], id = o.id; t.value = ''; if (!f) return; try { const b = await fotoMin(f, 900); await rfoFuera(id); const q = {id: 'rec-' + uid(), u: fotYo(), d: ds(), t0: Date.now(), p: 'rec', r: id, b}; await fTx('readwrite', s => s.put(q)); RFO.set(id, {id: q.id, u: URL.createObjectURL(b)}); for (const s of SH) if (s === o || s.kind !== 'rs') renderSheet(s); toast('Foto guardada en este móvil'); } catch (e) { toast('No se ha podido guardar esa foto'); } };
A.rfoQ = async (t, ev, o) => { await rfoFuera(o.id); for (const s of SH) if (s === o || s.kind !== 'rs') renderSheet(s); toast('Vuelve la imagen de la app'); };

/* ===== cambiar un ingrediente de una receta por otro parecido, y compartir la receta como imagen ===== */
/* grupos que se pueden cambiar entre sí gramo a gramo (o con el factor indicado) */
const CAMG = 'c01 c05 c17 c18 c14 c03 e09 e13|c15 c24 c22 c23 c30 c16 e08*.4|p01 p02 p03 p04 p18 p19 p16 p05|p06 p07 p09 p08|p10 p23 p13 p17|l07 l06 l10 l09 l08 l12 l42 l26|l30 l15 l13 l14 l24 l18|l20 l38 l18 l17 l43 l40 l25|l02 l01 l03 l04 l05 b13|g01 g03 g17 g18 g27 g05 g07|g02 g04 g06|g10 g09 g12 g11 g35 g49|g24 g25|t01 t03|t02 t01|e02 e04 e06|e01 e03 e05 e14|v10 v06 v13 v01 v14 v12 v15 v11 v09 v07 v37|v02 v03 v25 v32 v35|f01 f02 f12 f05 f06 f24 f08 f14|n02 n01 n14 n03 n06 n05|n04 n15 n13|d02 d13|g08 g38|c07 c06 c08|c13 c08 c07|e07 e11 v16'.split('|').map(g => g.split(' ').map(x => { const [f, k] = x.split('*'); return [f, +k || 1]; }));
/* alternativas para un alimento: primero lo que hay en casa y luego lo que tenga macros más parecidos */
function camPara(f){
  const a = FOODM[f]; if (!a) return []; const T = new Set(dsp()), v = new Map(); for (const G of CAMG) { const y = G.find(x => x[0] === f); if (!y) continue; for (const [id, k] of G) if (id !== f && FOODM[id] && !v.has(id)) v.set(id, k / y[1]); }
  return [...v].map(([id, k]) => { const x = FOODM[id]; return {id, k, x, casa: T.has(dspK(id)), d: Math.abs(x.k * k - a.k) / 100 + Math.abs(x.p * k - a.p) / 12}; }).sort((p, q) => q.casa - p.casa || p.d - q.d);
}
const camN = f => sinPar((FOODM[f] || {}).n).toLowerCase();
/* la receta con los cambios hechos: cam = {posición: alimento} */
function recCam(r, cam){
  if (!r || !cam || !Object.keys(cam).length) return r; const tot = {...r.tot}, ing = r.ing.map((i, j) => { const f = cam[j], x = f && FOODM[f]; if (!x) return i; const c = camPara(i.f).find(q => q.id === f), g = Math.round(i.g * (c ? c.k : 1)), A1 = scale(i.x, i.g), B1 = scale(x, g); for (const q in B1) tot[q] = Math.max(0, (tot[q] || 0) + B1[q] - (A1[q] || 0)); tot.g += g - i.g; return {f, g, m: '', x, de: i}; }), per = divM(tot, r.rac);
  return {...r, ing, tot, per, t: recTags(ing, per, r.mo.join(' '), r.min, [...r.t].filter(q => 'tfae'.includes(q) || q === 'mia').join(' ')), cam};
}
const recSt = o => recCam(recById(o.id), o.st.cam);
/* aviso en la lista: si falta algo y hay un sustituto en casa */
function camFila(r, i, j, st){
  if (i.de) return `<small class="camo">En lugar de ${esc(camN(i.de.f))} <button class="link" data-a="camNo" data-j="${j}">Deshacer</button></small>`; if (!i.x || !FOODM[i.f]) return ''; if (st.camM) return camPara(i.f).length ? `<button class="camb" data-a="camEl" data-j="${j}">${ic('swap')} Cambiar</button>` : '';
  if (dsp().length < 3 || DSPB.has(i.f) || i.g / r.rac < 8 || dsp().includes(dspK(i.f))) return ''; const c = camPara(i.f).find(x => x.casa); return c ? `<small class="camo">No lo tienes. <button class="link" data-a="camPon" data-j="${j}" data-id="${c.id}">Usar ${esc(camN(c.id))}</button></small>` : '';
}
const camNota = r => { const L = r.ing.filter(i => i.de); return L.length ? `<p class="rtip">${ic('swap')}<span>${L.map(i => `Donde pone ${esc(camN(i.de.f))}, usa ${esc(camN(i.f))}`).join('. ')}. Vigila el punto: puede necesitar algo más o menos de tiempo.</span></p>` : ''; };
A.camM = (t, ev, o) => { o.st.camM = !o.st.camM; const y = $('.shb', o.el).scrollTop; renderSheet(o); $('.shb', o.el).scrollTop = y; };
const camPon = (o, j, f) => { o.st.cam = {...(o.st.cam || {})}; if (f) o.st.cam[j] = f; else delete o.st.cam[j]; o.st.camM = false; const y = $('.shb', o.el).scrollTop; renderSheet(o); $('.shb', o.el).scrollTop = y; };
A.camPon = (t, ev, o) => { camPon(o, t.dataset.j, t.dataset.id); toast('Cambiado: los macros ya cuentan con ello'); }; A.camNo = (t, ev, o) => camPon(o, t.dataset.j, '');
A.camEl = (t, ev, o) => {
  const j = +t.dataset.j, r0 = recById(o.id), i = r0.ing[j], P = recSt(o).per, L = camPara(i.f).slice(0, 8);
  openSheet({kind: 'camb', st: {}, render: () => ({h: `<div class="shtt"><h2>Cambiar ${esc(camN(i.f))}</h2><p class="muted small">Cómo queda cada ración</p></div>${xBtn}`, b: `<div class="caml">${L.map(c => { const q = recCam(r0, {...(o.st.cam || {}), [j]: c.id}), dk = q.per.k - P.k, dp = q.per.p - P.p, sg = v => v > 0 ? '+' : v < 0 ? '−' : ''; return `<button class="frow" data-a="camSi" data-id="${c.id}"><span class="fn">${esc(sinPar(c.x.n))}<small>${Math.abs(dk) < 3 && Math.abs(dp) < 1 ? 'Casi igual' : `${sg(dk)}${n0(Math.abs(dk))} kcal · ${sg(Math.round(dp))}${n0(Math.abs(dp))} g de proteína`}</small></span>${c.casa ? '<em class="camc">En casa</em>' : ic('right')}</button>`; }).join('')}</div>`})});
  SH[SH.length - 1].st.o = o; SH[SH.length - 1].st.j = j;
};
A.camSi = (t, ev, s) => { const {o, j} = s.st, id = t.dataset.id; closeSheet(s); camPon(o, j, id); toast('Cambiado: los macros ya cuentan con ello'); };
/* al diario va con lo que lleva de verdad, y la despensa descuenta el cambio */
const camCx = r => r.cam ? {cx: r.ing.filter(i => i.de).map(i => [i.de.f, i.f, i.g, i.de.g])} : {};
/* ----- receta como imagen (1080 × 1350) ----- */
async function recTarj(r, rac){
  try { await Promise.all([document.fonts.load('800 80px Outfit'), document.fonts.load('600 40px Inter')]); } catch (e) { /* letra del sistema */ }
  if (!PLT && !(RFO.has(r.id))) { try { await plCarga(); } catch (e) { /* sin imagen */ } }
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), F = 'Outfit,system-ui,sans-serif', T = 'Inter,system-ui,sans-serif', k = rac / r.rac; x.fillStyle = '#12151b'; x.fillRect(0, 0, W, H); const ih = 700;
  try { const im = new Image(); im.src = recImg(r); await im.decode(); const z = Math.max(W / im.naturalWidth, ih / im.naturalHeight), w = im.naturalWidth * z, h = im.naturalHeight * z; x.save(); x.beginPath(); x.rect(0, 0, W, ih); x.clip(); x.imageSmoothingQuality = 'high'; x.drawImage(im, (W - w) / 2, (ih - h) / 2, w, h); x.restore(); } catch (e) { /* sin imagen */ }
  let g = x.createLinearGradient(0, ih - 260, 0, ih); g.addColorStop(0, 'rgba(18,21,27,0)'); g.addColorStop(1, '#12151b'); x.fillStyle = g; x.fillRect(0, ih - 260, W, 262); g = x.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, 'rgba(18,21,27,.7)'); g.addColorStop(1, 'rgba(18,21,27,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 150);
  x.textBaseline = 'alphabetic'; x.fillStyle = '#ffd60a'; x.font = `800 40px ${F}`; x.fillText('NOVALIFT', 64, 84); if (r.min) { x.fillStyle = '#fff'; x.font = `700 36px ${T}`; x.textAlign = 'right'; x.fillText(`${r.min} min`, W - 64, 84); x.textAlign = 'left'; }
  const parte = (t, mx) => { const O = []; let a = ''; for (const w of t.split(' ')) { const q = a ? a + ' ' + w : w; if (x.measureText(q).width > mx && a) { O.push(a); a = w; } else a = q; } O.push(a); return O; }; let p = 72, L; do { x.font = `800 ${p}px ${F}`; L = parte(r.n, W - 128); p -= 6; } while (L.length > 2 && p > 44); L = L.slice(0, 3); let y = ih - 22 - (L.length - 1) * (p + 12); x.fillStyle = '#fff'; for (const l of L) { x.fillText(l, 64, y); y += p + 14; }
  y = ih + 34; const M = [[n0(r.per.k), 'kcal'], [`${n0(r.per.p)} g`, 'proteína'], [`${n0(r.per.c)} g`, 'hidratos'], [`${n0(r.per.f)} g`, 'grasas']], cw = (W - 128 - 3 * 18) / 4; M.forEach(([v, l], i) => { const a = 64 + i * (cw + 18); x.fillStyle = '#1f242c'; x.beginPath(); x.roundRect(a, y, cw, 142, 28); x.fill(); x.textAlign = 'center'; x.fillStyle = i === 1 ? '#6ba4ff' : '#fff'; x.font = `800 52px ${F}`; x.fillText(v, a + cw / 2, y + 72); x.fillStyle = '#a3aab5'; x.font = `600 27px ${T}`; x.fillText(l, a + cw / 2, y + 114); x.textAlign = 'left'; });
  y += 200; x.fillStyle = '#a3aab5'; x.font = `600 29px ${T}`; x.fillText(`Ingredientes para ${plural(rac, 'ración', 'raciones')} · macros por ración`, 64, y); y += 14; const I = r.ing.map(i => [`${gRed(i.g * k)} ${i.x && i.x.l ? 'ml' : 'g'}`, cap(i.x ? sinPar(i.x.n) : i.n || '')]), dos = I.length > 5, mxI = dos ? 10 : 5, col = dos ? (W - 128 - 40) / 2 : W - 128, fil = Math.ceil(Math.min(I.length, mxI) / (dos ? 2 : 1)), st = Math.min(62, (H - 92 - y) / Math.max(1, fil));
  I.slice(0, mxI).forEach(([q, n], i) => { const a = 64 + (dos ? (i % 2) * (col + 40) : 0), b = y + st * (dos ? i / 2 | 0 : i) + st * .72; x.fillStyle = '#ffd60a'; x.font = `800 33px ${F}`; x.fillText(q, a, b); const qw = Math.max(118, x.measureText(q).width + 18); x.fillStyle = '#e7eaee'; x.font = `600 31px ${T}`; let t = n; if (i === mxI - 1 && I.length > mxI) t = `${n} y ${I.length - mxI} más`; while (x.measureText(t).width > col - qw && t.length > 5) t = t.slice(0, -2).trimEnd() + '…'; x.fillText(t.replace(/……+$/, '…'), a + qw, b); });
  x.fillStyle = '#7d8592'; x.font = `600 27px ${T}`; x.textAlign = 'center'; x.fillText(RFO.has(r.id) ? 'Receta de Novalift' : 'Receta de Novalift · imagen orientativa', W / 2, H - 38); x.textAlign = 'left'; return c;
}
A.recShare = (t, ev, o) => { const r = recSt(o), rac = o.st.rac; menu('Compartir la receta', [{l: 'Como imagen', ic: 'foto', fn: () => tarjSheet('Compartir receta', () => recTarj(r, rac))}, {l: 'Como texto, con los pasos', ic: 'share', fn: () => shareTxt(r.n, recTxt2(r, rac))}]); };

/* ===== «Hoy»: cuánto peso poner en cada ejercicio =====
   Doble progresión: primero llegas arriba del rango en todas las series y luego subes el peso. Si te quedas corto dos días, baja;
   si llevas muchas sesiones igual, un día suave; tras semanas sin hacerlo, vuelve más ligero; y si es nuevo, se calcula con tus otros ejercicios. */
IC.hoy = '<path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.4"/>';
const coOn = () => S.set.coa !== false;
/* una sesión resumida: peso de trabajo, repeticiones con ese peso y 1RM estimado */
function coSes({w, e}, t){
  const L = e.sets.filter(s => (s.t === 'n' || s.t === 'f') && (+s.r || 0) > 0 && (t !== 'w' || (+s.kg || 0) > 0)); if (!L.length) return null;
  const kg = Math.max(...L.map(s => +s.kg || 0)), T = L.filter(s => (+s.kg || 0) >= kg * .985); return {f: w.start, kg, r: T.map(s => +s.r), e: Math.max(...L.map(s => e1(+s.kg || 0, Math.min(+s.r, 15)))), tot: L.reduce((a, s) => a + +s.r, 0)};
}
const coHist = (id, t, excl) => { const O = []; for (const x of exSessions(id, excl)) { const s = coSes(x, t); if (s) O.push(s); if (O.length >= 40) break; } return O; };
const coRed = (v, inc, abajo) => Math.max(inc, (abajo ? Math.floor(v / inc + 1e-6) : Math.round(v / inc)) * inc);
const coSem = n => n < 14 ? `${n} días` : `${Math.round(n / 7)} semanas`;
/* atasco: cinco sesiones o más, en diez días como poco, sin mejorar ni el 1RM estimado ni las repeticiones */
function coAtasco(H){
  if (H.length < 5) return 0; const R = H.slice(0, 3), V = H.slice(3, 9), mx = (L, k) => Math.max(...L.map(x => x[k])), re = mx(R, 'e'); if (re > mx(V, 'e') * 1.004 || mx(R, 'tot') > mx(H.slice(3, 6), 'tot') || (H[0].f - H[3].f) / 864e5 < 10 || Math.min(...R.map(x => x.kg)) < mx(H.slice(0, 9), 'kg') * .95) return 0;
  let n = 3; while (n < H.length && H[n].e >= re * .985 && H[n].e <= re * 1.02) n++; return n;
}
/* qué toca hoy según el historial H (lo más reciente primero) */
function coDecide(H, [lo, hi], inc, hoy = Date.now()){
  const a = H[0]; if (!a) return null; const K = a.kg, dias = Math.floor((hoy - a.f) / 864e5), b = H[1], med = x => x.r.reduce((s, r) => s + r, 0) / x.r.length;
  if (dias >= 21) { const kg = Math.min(K, coRed(K * (dias >= 60 ? .8 : dias >= 35 ? .85 : .9), inc, 1)); if (kg < K) return {t: 'vuelve', kg, por: `Llevas ${coSem(dias)} sin hacerlo: empieza más suave y sube en unos días.`}; }
  /* después del día suave se vuelve al peso de antes */
  if (b && K <= b.kg * .955 && coAtasco(H.slice(1))) return {t: 'retoma', kg: b.kg, por: 'Vuelve a tu peso después del día suave.'};
  if (a.r.every(r => r >= hi)) return {t: 'sube', kg: K + inc, por: `La última vez llegaste a ${hi} en ${a.r.length > 1 ? 'todas las series' : 'la serie'}. Toca subir.`};
  if (b && Math.abs(b.kg - K) < inc * .5 && med(a) <= lo - 1 && med(b) <= lo - 1) { const kg = Math.min(K - inc, coRed(K * .93, inc)); if (kg > 0) return {t: 'baja', kg, por: `Con ${n1(K)} kg te has quedado dos veces por debajo de ${lo}. Baja un poco y vuelve a subir.`}; }
  const n = coAtasco(H); if (n) {
    let v = 0; while (v < H.length - 1 && coAtasco(H.slice(v + 1))) v++; const kg = Math.min(K - inc, coRed(K * .88, inc));
    if (v % 3 === 0 && kg > 0) return {t: 'suave', kg, por: `Llevas ${n} sesiones sin mejorar. Haz hoy un día suave, sin acercarte al fallo, y la próxima vuelve a ${n1(K)} kg.`};
    if (v % 3 === 1) return {t: 'cambia', kg: K, por: `Llevas ${n} sesiones igual. Prueba unas semanas con otro ejercicio parecido o con otro rango de repeticiones.`};
  }
  return {t: 'repite', kg: K, por: med(a) < lo ? `Quédate en este peso hasta llegar a ${lo} en todas.` : 'Intenta una repetición más que la última vez.', corto: med(a) < lo ? `llega a ${lo} en todas` : 'una repetición más'};
}
/* primera vez: se estima con lo que mueves en otros ejercicios del mismo músculo (las mismas curvas que los rangos) */
let CORK = null; const coRk = () => { const k = Object.keys(W).length + '|' + (S.prof.kg || '') + '|' + S.prof.sex; if (!CORK || CORK.k !== k) CORK = {k, R: rkCompute()}; return CORK.R; };
function coNuevo(id, hi, inc){
  const m = RK_MAP[id], x = exGet(id); if (!m || !x || typeof rkCompute !== 'function') return null; const R = coRk(); if (R.nobw || !R.groups.length) return null; const [key, f = 1, , gs] = m; if (RK_REPS[key]) return null;
  let s = 0, p = 0; const pon = (g, w) => { for (const q of ((R.groups.find(y => y.g === g) || {}).list || []).filter(y => !y.sk && y.id !== id)) { const z = q.w * w; s += rkZde(q.L) * z; p += z; } }; for (const g in gs || {[x.g]: 1}) pon(g, (gs || {[x.g]: 1})[g]);
  const mus = p >= .5; if (!mus) { for (const y of R.groups) if (!y.sk) pon(y.g, .4); if (p < .5) return null; }
  const T = rkThr(key, R.bw, R.fem), z = Math.min(1.2, s / p) - (mus ? .1 : .4), max = rkEn({m: T.m * f, s: T.s}, z) / ladoX(id), v = max / (1 + (hi + 2) / 30) * .95, bar = x.eq === 'bar' ? num(S.set.bar) || 20 : 0; let kg = coRed(v, inc, 1); if (bar && kg < bar) kg = bar; if (!(kg > 0)) return null;
  return {t: 'nuevo', kg, por: mus ? `Calculado con tus otros ejercicios de ${(GN[x.g] || '').toLowerCase()}. Ajústalo si te sobra o te falta.` : 'Calculado con el resto de tus ejercicios. Ajústalo si te sobra o te falta.'};
}
/* consejo para un ejercicio: {t, kg, tit, por} o null */
function consejo(id, reps, excl){
  const t = exType(id); if (t === 'c' || t === 'as' || /fallo/i.test(reps || '')) return null; const rg = parseRange(reps) || (t === 'w' ? [8, 12] : null), inc = exInc(id), H = coHist(id, t, excl);
  if (t === 't') { const a = exSessions(id, excl)[0], s = a ? Math.max(0, ...a.e.sets.map(x => +x.s || 0)) : 0; return s ? {t: 'repite', corto: `aguanta ${n0(s + 5)} s`, tit: `${n0(s + 5)} segundos`, por: `Cinco más que tu última marca (${n0(s)} s).`} : null; }
  if (t === 'bw') { const a = H[0]; if (!a || !rg) return null; const L = a.kg > 0 ? ` con ${n1(a.kg)} kg` : ''; return a.r.every(r => r >= rg[1]) ? {t: 'sube', kg: a.kg + inc, tit: `${n1(a.kg + inc)} kg de lastre`, por: `Llegaste a ${rg[1]} en todas. Añade peso o pasa a una variante más difícil.`} : {t: 'repite', corto: 'una repetición más', tit: `una repetición más${L}`, por: `La última vez: ${a.r.join(', ')}.`}; }
  let c = H.length ? coDecide(H, rg, inc) : coNuevo(id, rg[1], inc); if (!c) return H.length ? null : {t: 'nuevo', tit: 'busca tu peso', por: 'Es la primera vez: elige uno con el que te sobren 2 o 3 repeticiones.'};
  return {...c, tit: `${c.t === 'nuevo' ? 'unos ' : ''}${n1(c.kg)} kg${c.t === 'suave' ? '' : ` × ${rg[0] === rg[1] ? rg[0] : rg.join('‑')}`}`};
}
const coDe = e => { if (!coOn() || !ED || ED.mode !== 'live') return null; ED.co = ED.co || {}; let c = ED.co[e.k]; if (c === undefined) c = ED.co[e.k] = consejo(e.id, e.reps, ED.w.id); return c; };
/* si solo toca repetir, basta con unas palabras en la línea de «Última vez» */
const coCorto = e => { const c = coDe(e); return c && c.t === 'repite' && c.corto ? ` · <b>hoy, ${esc(c.corto)}</b>` : ''; };
function coChip(e, i){
  const c = coDe(e); if (!c || c.t === 'repite' || e.sets.every(s => s.done)) return '';
  const pone = c.kg > 0 && e.sets.some(s => s.t !== 'w' && !s.done && (num(s.kg) || 0) !== c.kg), x = `<span class="coi">${ic('hoy')}</span><span class="cot"><b>Hoy: ${esc(c.tit)}</b><small>${esc(c.por)}</small></span>`;
  return pone ? `<button class="co co-${c.t}" data-a="coPon" data-ei="${i}">${x}<em>Poner</em></button>` : `<div class="co co-${c.t}">${x}</div>`;
}
A.coPon = t => { const i = +t.dataset.ei, e = ED && ED.w.ex[i], c = e && ED.co && ED.co[e.k]; if (!c || !(c.kg > 0)) return; let n = 0; for (const s of e.sets) if (s.t !== 'w' && !s.done) { s.kg = ins(c.kg); n++; } saveED(); rerenderEx(i); toast(`${n1(c.kg)} kg en ${plural(n, 'serie')}`); };
/* en la ficha del ejercicio */
const coFicha = id => { if (!coOn() || exType(id) !== 'w' || !exSessions(id).length) return ''; let r = (exSessions(id)[0].e || {}).reps || ''; if (!r) for (const q of routines()) { const e = q.ex.find(x => x.id === id); if (e) { r = e.reps; break; } } const c = consejo(id, r, LIVE.w ? LIVE.w.id : ''); return c ? `<div class="co co-${c.t} cof"><span class="coi">${ic('hoy')}</span><span class="cot"><b>Próxima vez: ${esc(c.tit)}</b><small>${esc(c.por)}</small></span></div>` : ''; };
SECTIONS.push({t: 'Qué peso poner en cada ejercicio', k: 'consejo peso subir progresion sobrecarga cuanto peso pongo descarga estancado hoy', ic: 'hoy', fn: () => { go('ajustes'); jumpTo('aj-ent'); }});

/* ===== repaso de la semana: cómo ha ido y qué conviene hacer en la siguiente =====
   El aviso sale en Entreno de lunes a miércoles hasta que se abre. También está en Progreso. */
IC.rep7 = '<path d="M5 5.5h14V20H5zM5 9.5h14M9 3.5v3.5M15 3.5v3.5M8.5 14.5l2.3 2.3 4.4-4.6"/>';
const repLun = k => { const m = monday(); m.setDate(m.getDate() - 7 * k); return m; };
/* 1RM estimado (o repeticiones) de un ejercicio en una lista de entrenos */
const repMej = (ws, id, t) => { let v = 0; for (const w of ws) for (const e of w.ex) if (e.id === id) for (const s of e.sets) if (s.t !== 'w') v = Math.max(v, t === 'w' ? e1(+s.kg || 0, Math.min(+s.r || 0, 15)) : t === 't' ? +s.s || 0 : +s.r || 0); return v; };
/* cuánto cambia el peso por semana en las cuatro últimas (null si no hay datos bastantes) */
function repPeso(fin){
  const P = S.bw.filter(x => x.d > addD(fin, -28) && x.d <= fin), t = x => pd(x.d).getTime() / 864e5; if (P.length < 4 || t(P[P.length - 1]) - t(P[0]) < 12) return null; const mx = P.reduce((a, x) => a + t(x), 0) / P.length, my = P.reduce((a, x) => a + x.kg, 0) / P.length; let a = 0, b = 0; for (const x of P) { a += (t(x) - mx) ** 2; b += (t(x) - mx) * (x.kg - my); } return {s: clamp(b / a, -.3, .3) * 7, kg: my};
}
function repDatos(k = 1){
  const l = repLun(k), f = repLun(k - 1), T = wlist(), en = (a, b) => T.filter(w => w.start >= a.getTime() && w.start < b.getTime()), ws = en(l, f), ant = en(repLun(k + 6), l), sem = [1, 2, 3, 4].map(i => en(repLun(k + i), repLun(k + i - 1)).length), hab = sem.reduce((a, b) => a + b, 0) / 4, dl = ds(l), dias = Array.from({length: 7}, (_, i) => addD(dl, i));
  const min = ws.reduce((a, w) => a + clamp((w.end || w.start) - w.start, 0, 5 * 36e5), 0) / 6e4, vol = ws.reduce((a, w) => a + wVol(w), 0), pr = ws.reduce((a, w) => a + wPRs(w), 0), ser = ws.reduce((a, w) => a + wSets(w), 0);
  const ids = new Set(ws.flatMap(w => w.ex.map(e => e.id))), mej = []; for (const id of ids) { const t = exType(id); if (!['w', 'bw', 't'].includes(t)) continue; const a = repMej(ant, id, t), b = repMej(ws, id, t); if (a > 0 && b > a * 1.004) mej.push({id, t, a, b, p: (b / a - 1) * 100}); } mej.sort((a, b) => Math.min(b.p, 15) - Math.min(a.p, 15));
  const N = dias.map(d => dayTot(D[d])).filter(t => t.k >= 700), nu = N.length >= 3 ? {n: N.length, k: N.reduce((a, t) => a + t.k, 0) / N.length, p: N.reduce((a, t) => a + t.p, 0) / N.length} : null, act = (S.act || []).filter(a => a.d >= dl && a.d < ds(f)).length;
  return {k, l, f, ws, ant, hab, min, vol, pr, ser, mej, nu, act, peso: repPeso(addD(ds(f), -1)), n: ws.length, m: muscSer(ws).g, m8: muscSer(en(repLun(k + 4), l), 7 / 28).g};
}
/* hasta tres consejos, de lo que más se nota a lo que menos */
function repCons(r){
  const O = [], g = S.goal, c = calcGoals(), dir = c && g.src !== 'man' ? Math.sign(c.adj) : 0; if (r.hab >= 2 && r.n < r.hab - 1.2) O.push({i: 'play', t: r.n ? `${r.n === 1 ? 'Fue 1 entreno' : `Fueron ${r.n} entrenos`} y sueles hacer ${n0(r.hab)}` : `Sin entrenos, y sueles hacer ${n0(r.hab)}`, d: 'Una semana floja no estropea nada. Retoma por donde ibas, sin querer recuperarlo todo de golpe.', a: 'ent', l: 'Ver mi rutina'});
  if (r.nu && g.p > 0 && r.nu.p < g.p * .87) O.push({i: 'food', t: `Te faltaron unos ${n0(g.p - r.nu.p)} g de proteína al día`, d: `Media de ${n0(r.nu.p)} g de ${n0(g.p)} g. Con un plato rico en proteína en la cena se arregla casi todo.`, a: 'prot', l: 'Ver recetas'});
  if (r.peso && dir) { const q = r.peso.s / r.peso.kg * 100, v = `${n2(Math.abs(wTo(r.peso.s)))} ${wU()} por semana`; if (dir > 0 && q < .1) O.push({i: 'scale', t: q < -.1 ? 'Quieres ganar y tu peso baja' : 'Quieres ganar y tu peso no sube', d: `Come unas 150 kcal más al día durante dos semanas y mira la báscula.`, a: 'obj', l: 'Ver objetivos'}); else if (dir > 0 && q > .6) O.push({i: 'scale', t: 'Tu peso sube demasiado deprisa', d: `Sube ${v}. Quita unas 150 kcal al día para ganar menos grasa.`, a: 'obj', l: 'Ver objetivos'}); else if (dir < 0 && q > -.15) O.push({i: 'scale', t: q > .1 ? 'Quieres perder y tu peso sube' : 'Quieres perder y tu peso no baja', d: 'Repasa que lo apuntas todo y, si es así, quita unas 150 kcal al día.', a: 'obj', l: 'Ver objetivos'}); else if (dir < 0 && q < -1.1) O.push({i: 'scale', t: 'Tu peso baja demasiado deprisa', d: `Baja ${v}. Come unas 150 kcal más al día para no perder músculo.`, a: 'obj', l: 'Ver objetivos'}); }
  if (r.n && r.n >= r.hab - 1.2) { const F = GROUPS.filter(([q]) => q !== 'cardio' && (r.m8[q] || 0) >= 2 && (r.m[q] || 0) < 6).map(([q, l]) => [q, l, r.m[q] || 0]).sort((a, b) => a[2] - b[2]); if (F.length) O.push({i: 'chart', t: `${cap(F.slice(0, 2).map(x => x[1].toLowerCase()).join(' y '))}: pocas series`, d: `${F.slice(0, 2).map(x => `${x[1]}, ${n1(x[2])}`).join(' · ')}. Lo que mejor funciona suele ser entre 10 y 20 por semana.`, a: 'mus', l: 'Ver músculos'}); }
  if (r.k === 1) { const Q = [...new Set(r.ws.flatMap(w => w.ex.map(e => e.id)))].filter(id => exType(id) === 'w').map(id => { const e = exSessions(id)[0].e; return {id, c: consejo(id, e.reps, '')}; }).filter(x => x.c), at = Q.filter(x => ['suave', 'cambia', 'baja'].includes(x.c.t)), su = Q.filter(x => x.c.t === 'sube'); if (at.length) O.push({i: 'hoy', t: `${exName(at[0].id).replace(/ \(.*\)/, '')}: atascado`, d: at[0].c.por.replace('Haz hoy', 'Haz'), a: 'ex', id: at[0].id, l: 'Ver ejercicio'});
    if (su.length) O.push({i: 'up', t: su.length === 1 ? `Sube de peso en ${exName(su[0].id).replace(/ \(.*\)/, '').toLowerCase()}` : `Sube de peso en ${su.length} ejercicios`, d: `${su.slice(0, 3).map(x => `${exName(x.id).replace(/ \(.*\)/, '')}: ${n1(x.c.kg)} kg`).join(' · ')}${su.length > 3 ? '…' : ''}`, a: su.length === 1 ? 'ex' : 'ent', id: su[0].id, l: su.length === 1 ? 'Ver ejercicio' : 'Ver mi rutina'}); }
  return O.slice(0, 3);
}
const repHay = r => r.n > 0 || (r.nu && r.nu.n >= 4), repId = r => ds(r.l), repFe = r => { const a = r.l, b = new Date(r.f); b.setDate(b.getDate() - 1); return a.getMonth() === b.getMonth() ? `${a.getDate()} al ${b.getDate()} de ${MESN[b.getMonth()]}` : `${fdd(a)} al ${fdd(b)}`; };
function repCard(){
  const h = new Date().getDay(); if (h < 1 || h > 3 || LIVE.w) return ''; const id = ds(repLun(1)); if (S.set.rpv === id) return ''; const r = repDatos(1); if (!repHay(r)) return ''; const q = [r.n ? plural(r.n, 'entreno') : '', r.pr ? plural(r.pr, 'récord') : '', r.nu ? `${n0(r.nu.p)} g de proteína al día` : ''].filter(Boolean).slice(0, 3).join(' · ');
  return `<button class="card lgc rpc" data-a="repOpen"><span class="gsic">${ic('rep7')}</span><span><b>Repaso de tu semana</b><small>${esc(q)}</small></span>${ic('right')}</button>`;
}
function repSheet(k = 1){
  openSheet({kind: 'rep', cls: 'tall', st: {k}, onClose: () => { if (VIEW === 'entreno') render(); }, render: o => {
    const r = repDatos(o.st.k), C = repHay(r) ? repCons(r) : [], dif = r.n - r.hab, cali = !(r.vol > 0); if (o.st.k === 1 && S.set.rpv !== repId(r)) { S.set.rpv = repId(r); touchS(); } o.st.C = C;
    const nav = `<div class="datenav"><button class="icb" data-a="repN" data-d="1" aria-label="Semana anterior"${o.st.k >= 26 ? ' disabled' : ''}>${ic('left')}</button><span class="dlab">${o.st.k === 1 ? 'La semana pasada' : `Hace ${o.st.k} semanas`}</span><button class="icb" data-a="repN" data-d="-1" aria-label="Semana siguiente"${o.st.k <= 1 ? ' disabled' : ''}>${ic('right')}</button></div>`;
    const b = !repHay(r) ? '<p class="empty">Esa semana no tiene entrenos ni comidas apuntadas.</p>' : `<div class="tiles rpt"><div class="tile"><b>${r.n}</b><span>${r.n === 1 ? 'entreno' : 'entrenos'}${r.hab >= 1 ? ` · ${Math.abs(dif) < 1 ? 'lo de siempre' : dif > 0 ? 'más que otras' : 'menos que otras'}` : ''}</span></div><div class="tile"><b>${hT(r.min)}</b><span>entrenando</span></div><div class="tile"><b>${cali ? n0(r.ser) : kgT(r.vol)}</b><span>${cali ? 'series' : 'movidos'}</span></div>${r.nu ? `<div class="tile"><b>${n0(r.nu.p)} g</b><span>de proteína al día${S.goal.p > 0 ? `, de ${n0(S.goal.p)}` : ''}</span></div>` : `<div class="tile"><b>${r.pr}</b><span>${r.pr === 1 ? 'récord' : 'récords'}</span></div>`}</div>
    ${r.mej.length ? `<section><h3>Has mejorado en</h3><div class="hist">${r.mej.slice(0, 4).map(x => `<button class="hrow rpm" data-a="exOpen" data-id="${esc(x.id)}"><span>${esc(exName(x.id))}</span><span>${x.t === 'w' ? `${n1(x.a)} → <b>${n1(x.b)} kg</b>` : `${n0(x.a)} → <b>${n0(x.b)} ${x.t === 't' ? 's' : 'reps'}</b>`}</span></button>`).join('')}</div>${r.mej.some(x => x.t === 'w') ? '<p class="note">En kilos, tu 1RM estimado frente a las seis semanas anteriores.</p>' : ''}</section>` : ''}
    <section><h3>${o.st.k === 1 ? 'Para esta semana' : 'Lo que faltó'}</h3>${C.length ? `<div class="rpl">${C.map((c, i) => `<button data-a="repIr" data-i="${i}"><span class="gsic">${ic(c.i)}</span><span><b>${esc(c.t)}</b><small>${esc(c.d)}</small><em>${c.l}</em></span></button>`).join('')}</div>` : '<p class="note">Todo en orden. Sigue así y suma poco a poco.</p>'}</section>${r.peso ? `<p class="note">Tu peso ${Math.abs(r.peso.s) < .05 ? 'se mantiene' : `${r.peso.s > 0 ? 'sube' : 'baja'} ${n2(Math.abs(wTo(r.peso.s)))} ${wU()} por semana`}, según las cuatro últimas.</p>` : ''}`;
    return {h: `<div class="shtt"><h2>Repaso de la semana</h2><p class="muted small">Del ${repFe(r)}</p></div>${xBtn}`, b: nav + b, f: '<button class="btn pri" data-a="shClose">Hecho</button>'}; }});
}
A.repOpen = () => repSheet(1); A.repN = (t, ev, o) => { o.st.k = clamp(o.st.k + +t.dataset.d, 1, 26); renderSheet(o); $('.shb', o.el).scrollTop = 0; };
A.repIr = (t, ev, o) => { const c = o.st.C[+t.dataset.i]; if (!c) return; if (c.a === 'ex') { exSheet(c.id); return; } closeSheet(o); if (c.a === 'prot') { go('nutricion'); recHub('r', {tag: 'p'}); } else if (c.a === 'obj') { go('nutricion'); goalsSheet(); } else if (c.a === 'mus') { go('progreso'); jumpTo('mus'); } else { go('entreno'); const r = nextRoutine(); if (r) routineView(r.id); } };
SECTIONS.push({t: 'Repaso de la semana', k: 'repaso resumen semana semanal informe consejos que mejorar', ic: 'rep7', fn: () => repSheet(1)});

/* ===== aviso del descanso con el móvil bloqueado o en otra app =====
   Al esconderse la app se le deja el encargo al service worker; al volver se cancela. En iPhone el sistema para las apps web y no se puede. */
const DSN_LS = 'novalift-descanso', dsnHay = () => 'Notification' in window && 'serviceWorker' in navigator && !/iPhone|iPad|iPod/.test(navigator.userAgent) && navigator.standalone === undefined;
const dsnOn = () => dsnHay() && S.set.avr !== false && Notification.permission === 'granted';
/* lo siguiente que toca, para el texto del aviso */
function dsnTexto(){
  const r = R(); if (r && r.lab === 'cocina') return ['¡Tiempo!', 'El temporizador de la receta ha terminado.']; const w = LIVE.w; if (!w) return ['Descanso terminado', '']; let u = -1; w.ex.forEach((e, i) => { if (e.sets.some(s => s.done)) u = i; });
  const q = w.ex.findIndex((e, i) => i >= Math.max(0, u) && e.sets.some(s => !s.done)), e = w.ex[q >= 0 ? q : w.ex.findIndex(x => x.sets.some(s => !s.done))]; if (!e) return ['Descanso terminado', 'Ya no te quedan series por hacer.']; const n = e.sets.findIndex(s => !s.done); return ['Descanso terminado', `${exName(e.id)} · serie ${n + 1} de ${e.sets.length}`];
}
const dsnSW = m => { try { navigator.serviceWorker.ready.then(r => r.active && r.active.postMessage(m)).catch(() => {}); } catch (e) { /* nada */ } };
let dsnPuesto = false;
function dsnPon(){ const r = R(); if (!document.hidden || !r || r.fired || !dsnOn()) return; const [t, b] = dsnTexto(); dsnPuesto = true; dsnSW({k: 'descanso', fin: r.end, t, b, v: S.set.vib ? 1 : 0, s: S.set.sound ? 1 : 0}); }
/* si el service worker se hubiera dormido, avisa la propia página */
const restFire0 = restFire; restFire = () => { const r = R(), f = r && !r.fired && document.hidden && dsnOn(), x = f && dsnTexto(); restFire0(); if (f) dsnSW({k: 'descanso', fin: r.end, ya: 1, t: x[0], b: x[1], v: S.set.vib ? 1 : 0, s: S.set.sound ? 1 : 0}); };
function dsnFuera(){ if (dsnPuesto) { dsnPuesto = false; dsnSW({k: 'descanso', fin: 0}); } }
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { dsnPon(); return; } dsnFuera(); const r = R(), fin = r && (r.fired || Date.now() > r.end);
  /* se ofrece una sola vez, cuando ya se ve para qué sirve */
  if (fin && LIVE.w && dsnHay() && S.set.avr !== false && Notification.permission === 'default' && !lsg(DSN_LS)) { lss(DSN_LS, '1'); setTimeout(async () => { if (await ask({t: '¿Te aviso cuando acabe el descanso?', m: 'Te llegará aunque bloquees el móvil o estés en otra app, por ejemplo cambiando de canción.', ok: 'Sí, avísame'})) dsnPide(); }, 500); }
});
async function dsnPide(){ let p = Notification.permission; if (p === 'default') { try { p = await Notification.requestPermission(); } catch (e) { p = 'denied'; } } S.set.avr = p === 'granted'; touchS(); if (VIEW === 'ajustes') render(); toast(p === 'granted' ? 'Listo: te avisaré al acabar el descanso' : 'Sin permiso no puedo avisarte. Actívalo en los ajustes del móvil'); return p === 'granted'; }
const dsnFila = () => dsnHay() ? `<label class="row"><span>Aviso del descanso con el móvil bloqueado<small class="muted" style="display:block;font-size:13.5px">También si estás en otra app</small></span><input type="checkbox" data-f="avr"${dsnOn() ? ' checked' : ''}></label>` : '';
FC.avr = async t => { if (!t.checked) { S.set.avr = false; touchS(); return; } S.set.avr = true; if (!await dsnPide()) t.checked = false; };

/* ===== novedades de la versión y licencias ===== */
const NOV_V = '14', NOV_LS = 'novalift-novedades';
const NOVS = [
  ['hoy', 'Cuánto peso poner hoy', 'En cada ejercicio, la app te dice si toca subir, repetir o hacer un día suave. Si es nuevo, calcula con qué peso empezar.', () => { go('entreno'); jumpTo('rutinas'); }],
  ['rep7', 'Repaso de tu semana', 'Cada lunes: qué has mejorado, qué ha faltado y tres consejos para la semana que empieza.', () => { go('entreno'); repSheet(1); }],
  ['timer', 'Aviso del descanso', 'En Android te avisa al acabar el descanso aunque bloquees el móvil o estés en otra app.', () => { go('ajustes'); jumpTo('aj-ent'); }],
  ['plato', 'Los platos, en 3D', 'Imágenes nuevas y más reales en las 142 recetas y en el preentreno. Ahora también puedes compartir una receta como imagen.', () => { go('nutricion'); recHub('r'); }],
  ['swap', 'Cambia un ingrediente', '¿No tienes pollo? Usa pavo. La app te dice qué vale de lo que hay en casa y recalcula los macros.', () => { go('nutricion'); recHub('r'); }],
  ['tick', 'Pasa el ticket a tu despensa', 'Hazle una foto al ticket de Mercadona, Carrefour u otro súper y la app sabrá qué tienes en casa y qué conviene gastar antes.', () => { go('nutricion'); A.tkNew(); }],
  ['cena', '¿Qué ceno hoy?', 'Tres platos que cuadran con las calorías y la proteína que te quedan, usando lo que hay en tu despensa.', () => { go('nutricion'); cenaSheet(); }],
  ['tup', 'Semana con tuppers', 'Marca los días que llevas tupper o comes fuera: el menú les guarda su parte y cuadra el resto.', () => { go('nutricion'); semSheet(); }],
  ['pre', 'Preentreno a tu medida', 'Dile qué vas a entrenar y cuánto falta: te propone qué tomar, con cantidades para tu peso.', () => { go('nutricion'); preSheet(ds()); }],
  ['libro', 'La guía, dentro de la app', 'Todo lo que puedes hacer con Novalift, con imágenes. Está en Ajustes.', () => { go('ajustes'); jumpTo('guia'); }]
];
function novSheet(){
  lss(NOV_LS, NOV_V);
  openSheet({kind: 'nov', render: () => ({h: `<div class="shtt"><h2>Novedades</h2><p class="muted small">Novalift ${NOV_V}</p></div>${xBtn}`, b: `<div class="novl">${NOVS.map(([i, t, d], j) => `<button data-a="novGo" data-i="${j}"><span class="gsic">${ic(i)}</span><span><b>${t}</b><small>${d}</small></span>${ic('right')}</button>`).join('')}</div>`, f: '<button class="btn pri" data-a="shClose">Entendido</button>'})});
}
A.novGo = (t, ev, o) => { const f = NOVS[+t.dataset.i][3]; closeSheet(o); f(); };
A.nov = () => novSheet();
/* una sola vez, al actualizar; a quien estrena la app no se le enseña */
const novVe = n => {
  if (lsg(NOV_LS) === NOV_V || HASH0.startsWith('r=') || ATAJO[HASH0]) return; const tapa = [...document.querySelectorAll('#login,#onb')].some(e => !e.hidden && e.offsetHeight > 0), usada = S.u && (Object.keys(W).length || Object.keys(D).length);
  if (!usada && !tapa) { lss(NOV_LS, NOV_V); return; } if (!tapa && !LIVE.w && !SH.length && !document.hidden) { novSheet(); return; } if (n < 6) setTimeout(() => novVe(n + 1), 4000);
};
setTimeout(() => novVe(0), 1500);
const LICS = [
  ['Cuerpo 3D', 'malla base de MakeHuman (CC0, dominio público), con músculos, ropa, movimientos y aparatos propios de Novalift.'],
  ['Alimentos de la lista', 'valores aproximados y orientativos, puestos a mano tomando como guía tablas públicas (BEDCA y USDA) y etiquetas típicas. No son datos oficiales.'],
  ['Alimentos escaneados', OFF_ATTR + ', con licencia Open Database License. Lo que corrijas se queda en tu móvil.'],
  ['Lector de etiquetas', 'modelos PP-OCR de PaddleOCR (Apache 2.0), reducidos y adaptados, y motor ONNX Runtime Web de Microsoft (MIT).'],
  ['Lector de códigos', 'zxing-wasm (MIT), basado en zxing-cpp (Apache 2.0). Solo se usa si tu móvil no trae uno.'],
  ['Recetas y sus imágenes', 'textos propios e imágenes en 3D hechas para Novalift (con Blender). No son fotos de platos reales.'],
  ['Letras', 'Inter y Outfit (SIL Open Font License).'],
  ['Cuenta y avisos', 'Firebase, de Google (Apache 2.0).']
];
const licCard = () => `<section class="card" id="lic"><h2 class="sl">Acerca de</h2><p>Novalift ${NOV_V}</p><div class="btns"><button class="btn sec" data-a="nov">Ver novedades</button></div><details class="licd"><summary>Licencias y créditos</summary><ul>${LICS.map(([a, b]) => `<li><b>${a}:</b> ${b}</li>`).join('')}</ul><p class="note">Los textos completos de las licencias están en el archivo LICENCIAS.txt de la app: <a href="LICENCIAS.txt" target="_blank" rel="noopener">verlo</a>.</p></details><p class="note">Novalift no sustituye a un médico, un dietista ni un entrenador. Si tienes una lesión o una enfermedad, consúltalo antes.</p></section>`;
/* guía en PDF: va con la app (guia.pdf) y se guarda en el móvil la primera vez que se abre */
IC.plato = '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/>';
IC.libro = '<path d="M12 6.5C10 5 7 4.5 4 4.8v13.4c3-.3 6 .2 8 1.7 2-1.5 5-2 8-1.7V4.8c-3-.3-6 .2-8 1.7zM12 6.5v13.4"/>';
IC.baja = '<path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 19.5h14"/>';
const guiaCard = () => `<section class="card guic" id="guia"><div><span class="gsic">${ic('libro')}</span><span><b>Guía de Novalift</b><small>Cómo sacarle partido a la app, paso a paso y con imágenes.</small></span></div><div class="more"><a class="btn pri" href="guia.pdf" target="_blank" rel="noopener">${ic('libro')} Abrir</a><a class="btn sec" href="guia.pdf" download="Guia de Novalift.pdf">${ic('baja')} Descargar</a></div></section>`;
const ajV8 = VIEWS.ajustes; VIEWS.ajustes = () => ajV8().replace(SETD, SETD + guiaCard()).replace(/<\/div>\s*$/, licCard() + '</div>');
SECTIONS.push({t: 'Guía de Novalift (PDF)', k: 'guia pdf manual ayuda instrucciones como funciona tutorial descargar', ic: 'libro', fn: () => { go('ajustes'); jumpTo('guia'); }}, {t: 'Novedades', k: 'novedades version cambios nuevo', ic: 'spark', fn: () => novSheet()}, {t: 'Licencias y créditos', k: 'licencias creditos software libre acerca version', ic: 'list', fn: () => { go('ajustes'); jumpTo('lic'); }});


const hot = window.claude && window.claude.hot;
if (hot && typeof hot.ready === 'function') hot.ready(start); else start(hot && hot.data ? hot.data : {});
})();
