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
const LIB = G.ex.map(([id, n, g, eq, t, inc, p, s, kw]) => ({id, n, g, eq, t, inc, p: spl(p), s: spl(s), kw: kw || ''}));
const LIBM = Object.fromEntries(LIB.map(e => [e.id, e]));
const TIPS = G.tips || {};
/* colores por grupo muscular (pensados para fondo oscuro) */
const GCOL = {pecho: '#ff5a5f', espalda: '#4c8dff', hombro: '#ffb020', biceps: '#2fd17a', triceps: '#1fc8c1', cuad: '#9b7bff', isq: '#ff4fa3', gemelo: '#ff8a3d', core: '#38bdf8', cardio: '#a7b1c2'};
const GMUS = {pecho: ['pec'], espalda: ['lat', 'mid', 'trap'], hombro: ['delt', 'deltp'], biceps: ['bic'], triceps: ['tri'], cuad: ['quad'], isq: ['ham', 'glu'], gemelo: ['calf'], core: ['abs', 'obl'], cardio: ['quad', 'lat']};
const MUS = {pec: 'Pecho', delt: 'Hombro', deltp: 'Deltoides posterior', bic: 'Bíceps', tri: 'Tríceps', fore: 'Antebrazo', abs: 'Abdomen', obl: 'Oblicuos', trap: 'Trapecio', lat: 'Dorsal', mid: 'Espalda media', lumb: 'Lumbar', glu: 'Glúteo', quad: 'Cuádriceps', ham: 'Isquiotibiales', add: 'Aductores', calf: 'Gemelo'};
const FRONT_M = new Set(['pec', 'delt', 'bic', 'abs', 'obl', 'quad', 'add']);
const BACK_M = new Set(['trap', 'deltp', 'tri', 'lat', 'mid', 'lumb', 'glu', 'ham', 'calf']);
const LOWER_G = new Set(['cuad', 'isq', 'gemelo']);
const TYPES = {w: 'Peso × repeticiones', bw: 'Peso corporal (+ lastre)', as: 'Asistido (− kg de ayuda)', t: 'Tiempo', c: 'Cardio (minutos y km)'};
const COLS = {w: [['kg', 'kg'], ['r', 'Reps']], bw: [['kg', '+kg'], ['r', 'Reps']], as: [['kg', '−kg'], ['r', 'Reps']], t: [['s', 'Seg']], c: [['min', 'Min'], ['km', 'Km']]};
const REQ = {w: 'r', bw: 'r', as: 'r', t: 's', c: 'min'};
const STYPES = [['n', 'Normal'], ['w', 'Calentamiento'], ['d', 'Drop set'], ['f', 'Al fallo']];
const MEALS = [['des', 'Desayuno'], ['com', 'Comida'], ['mer', 'Merienda'], ['cen', 'Cena'], ['otr', 'Otros']];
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
const VSTART = G.starters.map((r, i) => ({id: r.id || 'st' + i, n: r.n, plan: r.plan ? 1 : 0, ex: r.ex.map(([id, sets, reps, rest]) => ({id, sets, reps, rest}))}));

/* ===== estado ===== */
const DEF = () => ({v: 2, u: 0, wiped: 0,
  set: {rest: 90, sound: true, vib: true, wake: true, water: 2500, crea: 5, bar: 20, units: 'met', pasos: {d: 8000, w: 56000, m: 240000},
    av: {on: false, crea: {on: true, t: '21:00'}, agua: {on: true, t: '20:00'}, prot: {on: true, t: '21:30'}}},
  prof: {sex: 'h', age: '', h: '', kg: '', act: 1.55, obj: 'mant', int: '', bf: ''},
  goal: {k: 2500, p: 150, c: 290, f: 80, src: 'prov'},
  exm: {}, cex: [], hid: [], rout: null, bw: [], foods: [], recent: [], lastG: {},
  del: {w: [], d: [], r: [], f: [], x: [], b: []}});
let S = DEF(), W = {}, D = {}, LIVE = {u: 0, w: null, rest: null};
let ED = null; // edición abierta: {mode: 'live'|'edit', w, prev}
function fixS(x){
  const d = DEF();
  x = (x && typeof x === 'object') ? x : {};
  for (const k in d) if (x[k] === undefined || (x[k] === null && k !== 'rout')) x[k] = d[k];
  for (const k of ['set', 'prof', 'goal', 'del']) x[k] = {...d[k], ...(x[k] || {})};
  for (const k of ['cex', 'hid', 'bw', 'foods', 'recent']) if (!Array.isArray(x[k])) x[k] = [];
  for (const k in d.del) if (!Array.isArray(x.del[k])) x.del[k] = [];
  if (x.rout !== null && !Array.isArray(x.rout)) x.rout = null;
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
  o.bw = uni(nw.bw, ol.bw, 'd', dead('b')).sort((a, b) => a.d < b.d ? -1 : 1);
  o.exm = {...(ol.exm || {}), ...(nw.exm || {})};
  o.lastG = {...(ol.lastG || {}), ...(nw.lastG || {})};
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
const exGet = id => LIBM[id] || S.cex.find(e => e.id === id) || null;
const exName = id => (S.exm[id] && S.exm[id].nm) || (exGet(id) || {}).n || 'Ejercicio borrado';
const exType = id => (exGet(id) || {}).t || 'w';
const exInc = id => (S.exm[id] && S.exm[id].inc) || (exGet(id) || {}).inc || 2.5;
const exRest = id => { const m = S.exm[id]; if (m && m.rest != null) return m.rest; return exType(id) === 'c' ? 0 : S.set.rest; };
const allEx = () => [...LIB, ...S.cex.filter(e => !e.gone)];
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
const prevOf = id => { if (!ED) return lastSets(id); ED.prev = ED.prev || {}; if (!ED.prev[id]) ED.prev[id] = lastSets(id, ED.w.id); return ED.prev[id]; };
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
    for (const s of e.sets) if (isDone(s) && s.t !== 'w') { const kg = num(s.kg), r = num(s.r); if (kg > 0 && r > 0) v += kg * r; }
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
  if (t === 'bw') return kg > 0 ? `+${n1(kg)} × ${rr}` : `× ${rr}`;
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
  let count = 0, vol = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(m); d.setDate(m.getDate() + i); const k = ds(d), ws = byDay[k] || [];
    count += ws.length; vol += ws.reduce((a, w) => a + wVol(w), 0);
    days.push({l: DL1[d.getDay()], n: d.getDate(), has: ws.length > 0, today: k === t});
  }
  const wk = new Set(wlist().map(w => ds(monday(new Date(w.start)))));
  let streak = 0; const cur = new Date(m); if (!wk.has(ds(cur))) cur.setDate(cur.getDate() - 7);
  while (wk.has(ds(cur))) { streak++; cur.setDate(cur.getDate() - 7); }
  return {days, count, vol, streak};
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
  return res.slice(0, 40).map(x => x[1]);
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
  const tdee = bmr * (+p.act || 1.55), it = intOf(p), adj = it ? it[2] : 0;
  const k = Math.round(tdee * (1 + adj) / 10) * 10;
  const pg = Math.round(kg * ({vol: 2, def: 2, mant: 1.8}[p.obj] || 1.8));
  const fg = Math.max(Math.round(kg * ({vol: 1, def: 0.8, mant: 0.9}[p.obj] || 0.9)), Math.round(k * 0.2 / 9));
  return {bmr: Math.round(bmr), tdee: Math.round(tdee), k, p: pg, f: fg, c: Math.max(0, Math.round((k - pg * 4 - fg * 9) / 4)), adj, tins: !!ffm, kg};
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
  $('#sheets').append(o.el); SH.push(o); renderSheet(o); lock();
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
}
function closeSheet(o = SH[SH.length - 1]){
  if (!o) return;
  const i = SH.indexOf(o); if (i >= 0) SH.splice(i, 1);
  o.el.remove(); unlock();
  if (o.onClose) o.onClose(o);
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
  calf: 'M39.5,152 Q37.5,166 40.3,180 L42.3,180 Q41.3,166 42.3,152 Z'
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
function exThumb(id, cls = ''){ const {st, c, mu, g} = exStyle(id); return `<span class="thumb${cls ? ' ' + cls : ''}" style="--gc:${c}">${bodySvg(pickView(mu.p), st, vbFor(g))}</span>`; }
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
const planList = () => routines().filter(r => r.plan);
function nextRoutine(){
  const all = routines(), pl = planList();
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
  const fn = VIEWS[VIEW] || VIEWS.entreno;
  $('#ttl').textContent = TITLES[VIEW] || 'Entreno';
  $$('.tabs [data-v]').forEach(b => b.setAttribute('aria-current', b.dataset.v === VIEW ? 'page' : 'false'));
  const v = $('#view');
  try { v.innerHTML = fn(); } catch (e) { console.error(e); v.innerHTML = '<p class="err">Algo ha fallado al mostrar esta sección. Recarga la página.</p>'; }
  observeFigs(); renderMini();
}
function go(v){
  if (!VIEWS[v]) v = 'entreno';
  VIEW = v; render(); window.scrollTo(0, 0);
  if (location.hash.slice(1) !== v) { try { location.hash = v; } catch (e) { /* sin hash */ } }
}
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (VIEWS[h] && h !== VIEW) { VIEW = h; render(); window.scrollTo(0, 0); } });
const searchBar = () => `<button class="gsbar" data-a="gSearch">${ic('search')}<span>Busca ejercicios, máquinas, rutinas, alimentos…</span></button>`;
const jump = items => `<nav class="jump" aria-label="Ir a una parte">${items.map(([id, l]) => `<button class="pill" data-a="jump" data-t="${id}">${l}</button>`).join('')}</nav>`;
const sl = (t, right = '', id = '') => `<div class="sech"${id ? ` id="${id}"` : ''}><h2 class="sl">${t}</h2>${right}</div>`;

const heroMaps = st => { const pv = pickView(Object.keys(st)); return `<div class="hmaps">${bodySvg('F', st, 'full', pv === 'F' ? '' : 'alt')}${bodySvg('B', st, 'full', pv === 'B' ? '' : 'alt')}</div>`; };
function heroCard(){
  if (LIVE.w) {
    const st = routineStyle(LIVE.w);
    return `<section class="hero"><div class="hx"><span class="hl">Entreno en curso</span><h2>${esc(LIVE.w.n)}</h2><p class="hs"><span data-wk-time>${hms((Date.now() - LIVE.w.start) / 1000)}</span> · ${plural(wSets(LIVE.w), 'serie hecha', 'series hechas')}</p></div>${heroMaps(st)}<div class="hbtn"><button class="btn acc" data-a="wOpen">${ic('play', 1)} Continuar</button></div></section>`;
  }
  const r = nextRoutine();
  if (!r) return `<section class="hero"><div class="hx"><span class="hl">Empieza</span><h2>Crea tu primera rutina</h2><p class="hs">O empieza un entreno vacío y apunta lo que hagas.</p></div><div class="hbtn"><button class="btn acc" data-a="wStart">${ic('plus')} Entreno vacío</button><button class="btn glass" data-a="rNew">Nueva rutina</button></div></section>`;
  const st = routineStyle(r), sets = r.ex.reduce((a, e) => a + (+e.sets || 0), 0);
  return `<section class="hero"><div class="hx"><span class="hl">${r.plan ? 'Te toca' : 'Tu rutina'}</span><h2>${esc(r.n)}</h2><div class="gchips">${routineGroups(r).map(gchip).join('')}</div><p class="hs">${plural(r.ex.length, 'ejercicio')} · ${plural(sets, 'serie')} · unos ${estMin(r)} min</p></div>${heroMaps(st)}<div class="hbtn"><button class="btn acc" data-a="rStart" data-id="${esc(r.id)}">${ic('play', 1)} Empezar</button><button class="btn glass" data-a="rView" data-id="${esc(r.id)}">Ver ejercicios</button></div></section>`;
}
function routineCard(r, nx){
  const st = routineStyle(r), sets = r.ex.reduce((a, e) => a + (+e.sets || 0), 0);
  return `<article class="rcard${nx && nx.id === r.id ? ' next' : ''}"><button class="rmain" data-a="rView" data-id="${esc(r.id)}"><span class="rmaps">${bodySvg('F', st, 'full', 'sm')}${bodySvg('B', st, 'full', 'sm')}</span><span class="rtx"><b>${esc(r.n)}</b><span class="gchips">${routineGroups(r).map(gchip).join('')}</span><span class="muted small">${plural(r.ex.length, 'ejercicio')} · ${plural(sets, 'serie')}${nx && nx.id === r.id ? ' · te toca' : r.plan ? ' · en tu rotación' : ''}</span></span></button><div class="rbot"><button class="icb" data-a="rMenu" data-id="${esc(r.id)}" aria-label="Opciones de ${esc(r.n)}">${ic('more', 1)}</button><button class="btn acc sm" data-a="rStart" data-id="${esc(r.id)}">${ic('play', 1)} Empezar</button></div></article>`;
}
function wCard(w){
  const pr = wPRs(w), st = routineStyle(w), gs = routineGroups(w);
  const lo = gs.some(g => LOWER_G.has(g)), up = gs.some(g => !LOWER_G.has(g) && g !== 'cardio');
  return `<button class="wcard" data-a="wView" data-id="${esc(w.id)}"><span class="wmaps">${bodySvg(pickView(Object.keys(st)), st, lo && up ? 'full' : lo ? 'low' : 'up', 'sm')}</span><span class="wtx"><span class="wct"><b>${esc(w.n)}</b><span class="muted small">${esc(fdayTs(w.start))} · ${fdur((w.end || w.start) - w.start)}</span></span><span class="wcs"><span>${n0(wVol(w))} kg</span><span>${plural(wSets(w), 'serie')}</span>${pr ? `<span class="prb">${pr} PR</span>` : ''}</span><span class="muted small">${esc(w.ex.map(e => `${e.sets.length} × ${exName(e.id)}`).join(' · '))}</span></span></button>`;
}
function vEntreno(){
  const wk = weekInfo(), Rt = routines(), last = wlist()[0], nx = nextRoutine();
  let h = searchBar() + jump([['rutinas', 'Rutinas'], ['crono', 'Cronómetro'], ['herr', 'Herramientas'], ['ultimo', 'Último entreno']]);
  h += heroCard();
  h += `<section class="card"><div class="cardh"><h2 class="sl">Esta semana</h2><span class="muted small">${wk.count ? `${plural(wk.count, 'entreno')} · ${n0(wk.vol)} kg` : 'Aún sin entrenos'}</span></div><div class="days">${wk.days.map(d => `<div class="day${d.has ? ' on' : ''}${d.today ? ' today' : ''}"><span class="dl">${d.l}</span><span class="dot">${d.has ? ic('check') : ''}</span><span class="dn">${d.n}</span></div>`).join('')}</div>${wk.streak > 1 ? `<p class="note" style="margin-top:8px">Llevas ${wk.streak} semanas seguidas entrenando.</p>` : ''}</section>`;
  h += sl('Rutinas', `<button class="btn sec sm" data-a="rNew">${ic('plus')} Nueva</button>`, 'rutinas');
  h += Rt.length ? `<div class="rlist">${Rt.map(r => routineCard(r, nx)).join('')}</div>` : '<p class="empty">No tienes rutinas. Crea una y empezarás con un toque, con tus series y descansos preparados.</p>';
  if (!LIVE.w) h += `<button class="btn sec wide" data-a="wStart">${ic('plus')} Empezar un entreno vacío</button>`;
  h += sl('Cronómetro de descanso', '', 'crono') + `<section class="card timer" id="plateCard">${plateCardInner()}</section>`;
  h += sl('Herramientas', '', 'herr') + `<div class="tools"><button class="tool" data-a="plateCalc">${ic('disc')} Calculadora de discos</button><button class="tool" data-a="rmCalc">${ic('calc')} Calculadora de 1RM</button><button class="tool" data-a="rpeCalc">${ic('gauge')} RPE y RIR</button><button class="tool" data-a="wuCalc">${ic('fire')} Series de calentamiento</button></div>`;
  h += sl('Último entreno', last ? '<a class="link" href="#progreso">Ver historial</a>' : '', 'ultimo') + (last ? wCard(last) : '<p class="empty">Aquí verás tu último entreno cuando termines el primero.</p>');
  return h;
}

const MQ = {q: '', g: 'all', hid: false};
function gtile(g, l){
  const n = allEx().filter(e => !S.hid.includes(e.id) && (g === 'all' || e.g === g)).length;
  const art = g === 'all' ? `${bodySvg('F', allStyle())}${bodySvg('B', allStyle())}` : bodySvg(pickView(GMUS[g]), groupStyle(g), vbFor(g));
  return `<button class="gtile" data-a="mqG" data-g="${g}" aria-pressed="${MQ.g === g}" style="--gc:${GCOL[g] || '#ffd60a'}"><span class="gm">${art}</span><b>${esc(l)}</b><small><em>${n}</em> ${n === 1 ? 'ejercicio' : 'ejercicios'}</small></button>`;
}
function vMaquinas(){
  const nh = S.hid.length;
  return `<div class="sbox big">${ic('search')}<input class="in" data-f="mqQ" placeholder="Buscar máquina o ejercicio" value="${esc(MQ.q)}" aria-label="Buscar máquina o ejercicio" autocomplete="off" enterkeyhint="search"></div>
  <div class="gtiles">${[['all', 'Todas'], ...GROUPS].map(([g, l]) => gtile(g, l)).join('')}</div>
  <div id="mqList">${mqList()}</div>
  <div class="sech" style="flex-wrap:wrap"><button class="btn sec" data-a="exNew">${ic('plus')} Crear máquina o ejercicio</button>${nh || MQ.hid ? `<button class="link" data-a="mqHid">${MQ.hid ? 'Volver a la lista' : `Ver ocultas (${nh})`}</button>` : ''}</div>
  <p class="note">Toca una máquina para apuntar su peso y los ajustes del asiento, ver la técnica y tu progreso. Si alguna no está en tu gimnasio, ocúltala desde su ficha.</p>`;
}
function mqList(){
  const tk = toks(MQ.q);
  const list = allEx().filter(e => (MQ.hid ? S.hid.includes(e.id) : !S.hid.includes(e.id)) && (MQ.g === 'all' || tk.length || e.g === MQ.g) && tk.every(t => norm(exName(e.id) + ' ' + e.n + ' ' + EQ[e.eq] + ' ' + GN[e.g] + ' ' + (e.kw || '')).includes(t)));
  if (!list.length) return `<p class="empty">${MQ.hid ? 'No tienes máquinas ocultas.' : 'No hay nada con ese nombre. Puedes crearlo con el botón de abajo.'}</p>`;
  list.sort((a, b) => gOrder[a.g] - gOrder[b.g] || exName(a.id).localeCompare(exName(b.id), 'es'));
  let h = tk.length && MQ.g !== 'all' && !MQ.hid ? `<p class="note">${plural(list.length, 'resultado', 'resultados')} en todos los grupos</p>` : '', cur = null;
  for (const e of list) {
    if (e.g !== cur) { if (cur !== null) h += '</section>'; cur = e.g; h += `<section class="exgrp"><h2 class="sl"><span class="gdot" style="--gc:${GCOL[e.g]}"></span>${esc(GN[e.g] || 'Otros')}</h2>`; }
    h += exRow(e);
  }
  return h + '</section>';
}
function exRow(e){
  const m = S.exm[e.id] || {}, t = e.t, last = exSessions(e.id)[0];
  const sub = [EQ[e.eq]]; if (last) sub.push('última vez ' + daysAgo(last.w.start));
  let right;
  if (t === 'w' || t === 'bw' || t === 'as') right = m.cur != null ? `<span class="kg">${t === 'as' ? '−' : t === 'bw' && m.cur > 0 ? '+' : ''}${n1(m.cur)}<small>kg</small></span>` : '<span class="kg none">—</span>';
  else right = last ? `<span class="kg" style="font-size:18px">${esc(fmtSet(last.e.sets[0], t))}</span>` : '<span class="kg none">—</span>';
  return `<button class="exrow" data-a="exOpen" data-id="${esc(e.id)}">${exThumb(e.id)}<span class="exn2">${esc(exName(e.id))}<small>${esc(sub.join(' · '))}</small></span>${right}</button>`;
}

const PG = {n: 8};
function vProgreso(){
  const ws = wlist(), now = Date.now(), d30 = ws.filter(w => now - w.start < 30 * 864e5), wk = weekInfo();
  const lb = S.bw.length ? S.bw[S.bw.length - 1] : null;
  let h = searchBar() + jump([['bwc', 'Peso corporal'], ['mus', 'Músculos'], ['recs', 'Marcas'], ['hist', 'Historial']]);
  h += `<div class="tiles"><div class="tile"><b>${d30.length}</b><span>entrenos en 30 días</span></div><div class="tile"><b>${n0(wk.vol)}</b><span>kg movidos esta semana</span></div><div class="tile"><b>${wk.streak}</b><span>semanas seguidas</span></div><div class="tile"><b>${lb ? n1(wTo(lb.kg)) : '—'}</b><span>${wU()} de peso corporal</span></div></div>`;
  const m = monday(), weeks = [];
  for (let i = 11; i >= 0; i--) { const s = new Date(m); s.setDate(m.getDate() - 7 * i); const e = new Date(s); e.setDate(s.getDate() + 7); weeks.push({s, c: ws.filter(w => w.start >= s.getTime() && w.start < e.getTime()).length}); }
  const mx = Math.max(3, ...weeks.map(x => x.c));
  h += `<section class="card"><div class="cardh"><h2 class="sl">Entrenos por semana</h2><span class="muted small">últimas 12 semanas</span></div><div class="wkbars">${weeks.map((x, i) => `<div class="wb"><span class="wn">${x.c || ''}</span><span class="trk"><i class="${x.c ? '' : 'z'}" style="height:${x.c ? (x.c / mx * 100).toFixed(1) : 3}%"></i></span><small>${i % 4 === 0 ? esc(fdd(x.s)) : ''}</small></div>`).join('')}</div></section>`;
  const bw = S.bw; let trend = '';
  if (bw.length >= 2) {
    const la = bw[bw.length - 1], ref = [...bw].reverse().find(x => x.d <= addD(la.d, -28)) || bw[0], dif = la.kg - ref.kg;
    trend = `${dif > 0 ? '+' : dif < 0 ? '−' : ''}${n1(Math.abs(wTo(dif)))} ${wU()} desde el ${esc(fdd(pd(ref.d)))}`;
    CH.set('bw', {pts: bw.slice(-120).map(x => ({x: pd(x.d).getTime(), y: Math.round(wTo(x.kg) * 10) / 10})), unit: wU()});
  }
  h += `<section class="card" id="bwc"><div class="cardh"><h2 class="sl">Peso corporal</h2>${trend ? `<span class="muted small">${trend}</span>` : ''}</div><div class="bwin"><input class="in" inputmode="decimal" data-f="bwIn" data-enter="bwSave" placeholder="Peso de hoy en ${wU()}" aria-label="Peso de hoy en ${wU()}" autocomplete="off"><button class="btn acc" data-a="bwSave">Guardar</button></div>${bw.length >= 2 ? '<div class="fig" data-ch="bw"><svg></svg></div>' : `<p class="note">${bw.length ? 'Apunta otro día para ver la gráfica.' : 'Pésate por la mañana, en ayunas: así los datos se pueden comparar.'}</p>`}${bw.length ? `<div>${bw.slice(-4).reverse().map(x => `<div class="bwr"><span>${esc(fday(x.d))}</span><b>${n1(wTo(x.kg))} ${wU()}</b><button class="icb" data-a="bwDel" data-d="${esc(x.d)}" aria-label="Borrar el peso de ${esc(fday(x.d))}">${ic('x')}</button></div>`).join('')}</div>` : ''}</section>`;
  const ms = {};
  for (const w of d30) for (const e of w.ex) { const gr = (exGet(e.id) || {}).g; if (!gr || gr === 'cardio') continue; ms[gr] = (ms[gr] || 0) + e.sets.filter(s => s.t !== 'w').length; }
  const mmax = Math.max(1, ...Object.values(ms));
  h += `<section class="card" id="mus"><div class="cardh"><h2 class="sl">Series por grupo muscular</h2><span class="muted small">últimos 30 días</span></div>${d30.length ? GROUPS.filter(([g]) => g !== 'cardio').map(([g, l]) => `<div class="hb"><span>${esc(l)}</span><div class="bar"><i style="width:${((ms[g] || 0) / mmax * 100).toFixed(1)}%;background:${GCOL[g]}"></i></div><b>${ms[g] || 0}</b></div>`).join('') + '<p class="note" style="margin-top:8px">Referencia orientativa para ganar músculo: unas 10 a 20 series por grupo a la semana, es decir, unas 40 a 80 en 30 días.</p>' : '<p class="empty">Cuando registres entrenos verás qué grupos trabajas más y cuáles se quedan cortos.</p>'}</section>`;
  const recs = allEx().filter(e => e.t === 'w').map(e => ({e, b: bestOf(e.id)})).filter(x => x.b.n).sort((a, b) => b.b.n - a.b.n).slice(0, 8);
  h += `<section class="card" id="recs"><div class="cardh"><h2 class="sl">Mejores marcas</h2><span class="muted small">tus ejercicios más hechos</span></div>${recs.length ? recs.map(({e, b}) => `<button class="rec" data-a="exOpen" data-id="${esc(e.id)}">${exThumb(e.id, 'sm')}<span>${esc(exName(e.id))}<small>${plural(b.n, 'sesión', 'sesiones')} · 1RM estimado ${n1(b.e1)} kg</small></span><b>${b.set ? esc(fmtSet(b.set, 'w')) : '—'}</b></button>`).join('') : '<p class="empty">Tus récords aparecerán aquí.</p>'}</section>`;
  h += sl('Historial', '', 'hist');
  h += ws.length ? ws.slice(0, PG.n).map(wCard).join('') + (ws.length > PG.n ? '<button class="btn sec wide" data-a="histMore">Ver más entrenos</button>' : '') : '<p class="empty">Aquí aparecerán tus entrenos cuando termines el primero.</p>';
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
  let h = `<div class="gsrow"><button class="gsbar" data-a="fSearch">${ic('search')}<span>Busca un alimento: macros y si es saludable</span></button><button class="gsscan" data-a="offGo" aria-label="Escanear código de barras">${ic('barcode')}<span>Escanear</span></button></div>` + jump([['comidas', 'Comidas'], ['crea', 'Creatina y agua'], ['pasos', 'Pasos'], ['semana', 'Últimos 7 días']]);
  h += `<div class="datenav"><button class="icb" data-a="nDay" data-d="-1" aria-label="Día anterior">${ic('left')}</button><button class="dlab" data-a="nToday">${esc(fday(d))}</button><button class="icb" data-a="nDay" data-d="1" aria-label="Día siguiente"${d >= today ? ' disabled' : ''}>${ic('right')}</button></div>`;
  h += `<section class="card nsum">${dish(t.k, g.k)}<div class="mac">${macroRow('Proteína', t.p, g.p, '#4c8dff')}${macroRow('Hidratos', t.c, g.c, 'var(--acc)')}${macroRow('Grasas', t.f, g.f, 'var(--grn)')}</div>${t.k > 0 ? qualityRow(t) : ''}<button class="link goalbtn" data-a="goals">${g.src === 'prov' ? 'Objetivo provisional: calcula el tuyo' : 'Cambiar objetivos'}</button></section>`;
  const cr = day.cr, wa = day.wa || 0, wg = S.set.water || 2500, stk = creaStreak();
  h += `<div class="two" id="crea"><section class="card"><div class="cardh"><h2 class="sl">Creatina</h2><span class="muted small">${n1(S.set.crea)} g al día</span></div><button class="tog${cr ? ' on' : ''}" data-a="crTog" aria-pressed="${!!cr}">${cr ? `${ic('check')} Tomada a las ${hhmm(cr.t)}` : 'Marcar como tomada'}</button><div class="dots14" title="Últimos 14 días">${creaDots(d)}</div><p class="note">${stk > 1 ? `Racha: ${stk} días seguidos` : stk === 1 ? 'Racha: 1 día' : 'Tómala cada día, también los de descanso.'}</p></section>`;
  h += `<section class="card"><div class="cardh"><h2 class="sl">Agua</h2><span class="muted small">objetivo ${n1(wg / 1000)} L</span></div><div class="wbig">${n2(wa / 1000)} <small>L</small></div><div class="bar"><i style="width:${Math.min(100, wa / wg * 100).toFixed(1)}%;background:#4c8dff"></i></div><div class="wbtns"><button class="btn sec" data-a="waAdd" data-v="-250" aria-label="Quitar 250 ml">−</button><button class="btn sec" data-a="waAdd" data-v="250">+250</button><button class="btn sec" data-a="waAdd" data-v="500">+500</button></div></section></div>`;
  h += stepsCard(d);
  h += sl('Comidas', '', 'comidas');
  for (const [mk, ml] of MEALS) {
    const list = (day.m && day.m[mk]) || [], k = list.reduce((a, e) => a + scale(e.f, e.g).k, 0);
    h += `<section class="meal"><div class="mealh"><h3>${ml}</h3>${list.length ? `<span class="muted">${n0(k)} kcal</span>` : ''}<button class="btn sec sm" data-a="fAdd" data-m="${mk}" aria-label="Añadir a ${ml.toLowerCase()}">${ic('plus')} Añadir</button></div>${list.length ? list.map(e => { const v = scale(e.f, e.g), r = rate(e.f); return `<button class="ent" data-a="fEdit" data-m="${mk}" data-k="${esc(e.k)}"><span class="vd v-${r.v}" title="${VT[r.v]}"></span><span class="en">${esc(e.n)}<small>${n0(e.g)} ${e.f.l ? 'ml' : 'g'} · P ${n1(v.p)} · H ${n1(v.c)} · G ${n1(v.f)}</small></span><span class="ek">${n0(v.k)}<small>kcal</small></span></button>`; }).join('') : '<p class="empty">Nada apuntado</p>'}</section>`;
  }
  return h + week7(d);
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
   <p class="note" style="margin-top:8px">Los valores de la base son aproximados (tablas BEDCA y USDA y etiquetas típicas en España). Para un producto concreto, lo más exacto es la foto de su etiqueta.</p></section>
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
function wStart(rid, from){
  if (LIVE.w) { openWk(); return; }
  let w;
  if (from) w = {id: uid(), n: from.n, start: Date.now(), rid: from.rid || null, ex: from.ex.filter(e => exGet(e.id)).map(e => newEx(e.id, e.sets.filter(s => s.t !== 'w').length, e.reps, e.rest))};
  else {
    const r = rid ? routines().find(x => x.id === rid) : null;
    w = {id: uid(), n: r ? r.n : defName(), start: Date.now(), rid: r ? r.id : null, ex: r ? r.ex.filter(e => exGet(e.id)).map(e => newEx(e.id, e.sets, e.reps, e.rest)) : []};
  }
  ED = {mode: 'live', w, prev: {}};
  LIVE.w = w; touchLive(800); audioOn(); openWk(); wakeOn(); render();
  if (!w.ex.length) pickForWk();
}
function openWk(){
  if (!ED && LIVE.w) ED = {mode: 'live', w: LIVE.w, prev: {}};
  if (!ED) return;
  $('#wk').hidden = false; lock(); renderWk(); renderMini();
}
function closeWk(){ const wk = $('#wk'); wk.hidden = true; wk.innerHTML = ''; unlock(); renderMini(); }
function renderWk(){
  const w = ED.w, live = ED.mode === 'live', wk = $('#wk'), st = wk.scrollTop;
  wk.innerHTML = `<div class="wkin"><header class="wkh"><button class="icb" data-a="wMin" aria-label="${live ? 'Minimizar el entreno' : 'Cerrar sin guardar'}">${ic(live ? 'down' : 'x')}</button><div class="wkt"><input class="wkname" data-f="wName" value="${esc(w.n)}" aria-label="Nombre del entreno" autocomplete="off"><div class="wkstats">${live ? `<span><b data-wk-time>${hms((Date.now() - w.start) / 1000)}</b></span>` : `<span>${esc(fdayTs(w.start))}</span>`}<span><b id="wkVol">${n0(wVol(w))}</b> kg</span><span><b id="wkSets">${wSets(w)}</b> series</span></div></div><button class="btn pri sm" data-a="${live ? 'wFinish' : 'wSaveEdit'}">${live ? 'Terminar' : 'Guardar'}</button></header>
  ${live ? '' : `<div class="editmeta"><label class="f">Fecha<input class="in" type="date" data-f="edDate" value="${ds(new Date(w.start))}" max="${ds()}"></label><label class="f">Duración (min)<input class="in" inputmode="numeric" data-f="edDur" value="${Math.max(1, Math.round(((w.end || w.start) - w.start) / 60000))}"></label></div>`}
  <div id="wkBody">${w.ex.map((e, i) => exBlock(e, i)).join('')}</div>
  <div class="wkfoot">${w.ex.length ? '' : '<p class="empty">Añade el primer ejercicio para empezar a apuntar series.</p>'}<button class="btn sec big" data-a="wAddEx">${ic('plus')} Añadir ejercicio</button>${live ? '<button class="btn ghost danger" data-a="wDiscard">Descartar entreno</button>' : ''}</div></div><div id="restBar" class="restbar"></div>`;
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
  const prev = prevOf(e.id); if (!prev.length) return '';
  const t = exType(e.id), line = setsLine(prev, t); if (!line) return '';
  let h = `Última vez: ${esc(line)}`;
  if (t === 'w') {
    const work = prev.filter(s => s.t !== 'w'), rg = parseRange(e.reps), kg = Math.max(0, ...work.map(s => +s.kg || 0));
    if (rg && kg > 0 && work.length && work.every(s => (+s.r || 0) >= rg[1])) h += ` · <b>prueba con ${esc(n1(kg + exInc(e.id)))} kg</b>`;
  }
  if (e.reps) h += ` · objetivo ${esc(e.reps)} ${t === 't' ? 's' : 'reps'}`;
  return h;
}
function exBlock(e, i){
  const t = exType(e.id), cols = COLS[t], prev = prevOf(e.id), m = S.exm[e.id] || {}, hint = progHint(e);
  const rows = e.sets.map((s, si) => {
    const p = prev[si], lab = setLabel(e, si);
    return `<div class="srow${s.done ? ' done' : ''}"><button class="stype t-${s.t}" data-a="setType" data-ei="${i}" data-si="${si}" aria-label="Serie ${lab}: cambiar tipo o borrar">${lab}</button><button class="prev" data-a="setPrev" data-ei="${i}" data-si="${si}" aria-label="Copiar la serie anterior">${s.pr ? '<span class="prb">PR</span> ' : ''}${p ? esc(fmtSet(p, t)) : '—'}</button>${cols.map(([f, l]) => `<input class="ni" inputmode="decimal" autocomplete="off" data-f="setVal" data-k="${f}" data-ei="${i}" data-si="${si}" value="${esc(s[f] ?? '')}" placeholder="${esc(phVal(e, si, f))}" aria-label="${esc(l)}, serie ${lab}">`).join('')}<button class="chk" data-a="setDone" data-ei="${i}" data-si="${si}" aria-pressed="${!!s.done}" aria-label="Serie ${lab} hecha">${ic('check')}</button></div>`;
  }).join('');
  return `<article class="exb" data-ei="${i}"><div class="exh"><button class="exhb" data-a="exOpen" data-id="${esc(e.id)}">${exThumb(e.id, 'sm')}<span class="exn">${esc(exName(e.id))}</span></button><button class="icb" data-a="exMenu" data-ei="${i}" aria-label="Opciones de ${esc(exName(e.id))}">${ic('more', 1)}</button></div>${hint ? `<p class="hint">${hint}</p>` : ''}<input class="exnote" data-f="exNote" data-ei="${i}" value="${esc(m.note || '')}" placeholder="Ajustes de la máquina: asiento, agarre, pin…" aria-label="Ajustes de la máquina" autocomplete="off">${ED.mode === 'live' ? `<button class="restchip" data-a="exRest" data-ei="${i}">${ic('timer')} Descanso: ${e.rest ? mmss(e.rest) : 'sin temporizador'}</button>` : ''}<div class="sets c${cols.length}"><div class="shd"><span>Serie</span><span>Anterior</span>${cols.map(c => `<span>${c[1]}</span>`).join('')}<span>${ic('check')}</span></div>${rows}</div><button class="btn ghost" data-a="setAdd" data-ei="${i}">${ic('plus')} Añadir serie</button></article>`;
}
function rerenderEx(i){ const el = $(`#wkBody .exb[data-ei="${i}"]`); if (el && ED.w.ex[i]) el.outerHTML = exBlock(ED.w.ex[i], i); }
function renderBody(){ const b = $('#wkBody'); if (!b) return; b.innerHTML = ED.w.ex.map((e, i) => exBlock(e, i)).join(''); updStats(); }
function updStats(){ const v = $('#wkVol'), s = $('#wkSets'); if (v) v.textContent = n0(wVol(ED.w)); if (s) s.textContent = wSets(ED.w); }
const saveED = (d = 2500) => { if (ED && ED.mode === 'live') touchLive(d); };
function isPR(id, s){ const b = bestOf(id, ED.w.id); if (!b.n) return false; const kg = num(s.kg), r = num(s.r); return e1(kg, r) > b.e1 + 0.05 || (kg > b.kg + 0.01 && r >= 1); }
function pickForWk(){
  pickSheet({title: 'Añadir ejercicios', onPick: ids => {
    if (!ED) return;
    for (const id of ids) ED.w.ex.push(newEx(id));
    saveED(); renderWk();
    setTimeout(() => { const l = $('#wkBody .exb:last-child'); if (l) l.scrollIntoView({block: 'start', behavior: 'smooth'}); }, 60);
  }});
}
function finalize(w){
  const o = {id: w.id, n: (w.n || '').trim() || 'Entreno', start: w.start, end: w.end || Date.now(), rid: w.rid || null, ex: []};
  for (const e of w.ex) {
    const t = exType(e.id), sets = [];
    for (const s of e.sets) {
      if (!s.done || !validSet(s, t)) continue;
      const r = {t: s.t || 'n'};
      for (const [f] of COLS[t]) { const v = num(s[f]); if (Number.isFinite(v)) r[f] = v; }
      if (s.pr) r.pr = 1;
      sets.push(r);
    }
    if (sets.length) o.ex.push({id: e.id, reps: e.reps || '', rest: e.rest || 0, sets});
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
  const fin = finalize(w); fin.end = Date.now(); saveW(fin); updCur(fin);
  const prs = []; for (const e of fin.ex) for (const s of e.sets) if (s.pr) prs.push({id: e.id, s});
  LIVE.w = null; restStop(); touchLive(300); ED = null; closeWk(); wakeOff(); render(); summarySheet(fin, prs);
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
    for (const [f] of COLS[ty]) if (s[f] == null || s[f] === '') { const v = phVal(e, si, f); if (v !== '') s[f] = v; }
    if (!validSet(s, ty)) {
      const need = ty === 'w' && !Number.isFinite(num(s.kg)) ? 'kg' : REQ[ty];
      toast({kg: 'Escribe el peso', r: 'Escribe las repeticiones', s: 'Escribe los segundos', min: 'Escribe los minutos'}[need]);
      const inp = $(`#wkBody .exb[data-ei="${i}"] input[data-si="${si}"][data-k="${need}"]`); if (inp) inp.focus();
      return;
    }
    s.done = true;
    if (ty === 'w' && s.t !== 'w' && isPR(e.id, s)) { s.pr = 1; toast(`Nuevo récord en ${exName(e.id)}`); }
    if (ED.mode === 'live' && e.rest > 0) restStart(e.rest, exName(e.id));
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
  if (i > 0) items.push({l: 'Subir', ic: 'up', fn: () => mvEx(i, -1)});
  if (i < ED.w.ex.length - 1) items.push({l: 'Bajar', ic: 'down', fn: () => mvEx(i, 1)});
  items.push({l: 'Cambiar por otro ejercicio', ic: 'swap', fn: () => pickSheet({multi: false, title: 'Cambiar ejercicio', onPick: ids => {
    const nid = ids[0]; if (!nid || !ED) return;
    e.id = nid; e.rest = exRest(nid); e.reps = exType(nid) === 'w' ? (e.reps || '8-12') : '';
    for (const s of e.sets) { for (const k of ['kg', 'r', 's', 'min', 'km']) delete s[k]; if (ED.mode === 'live') s.done = false; delete s.pr; }
    saveED(); renderBody();
  }})});
  items.push({l: 'Quitar ejercicio', ic: 'trash', danger: true, fn: () => {
    const old = ED.w.ex.splice(i, 1)[0]; saveED(); renderBody();
    toast('Ejercicio quitado', () => { if (!ED) return; ED.w.ex.splice(i, 0, old); saveED(); renderBody(); });
  }});
  menu(exName(e.id), items);
};

/* ===== hojas de entreno ===== */
function summarySheet(w, prs){
  openSheet({kind: 'sum', id: w.id, render: () => ({
    h: `<div class="shtt"><h2>Entreno guardado</h2><p class="muted small">${esc(w.n)} · ${fdur(w.end - w.start)}</p></div>${xBtn}`,
    b: `<div class="tiles"><div class="tile"><b>${n0(wVol(w))}</b><span>kg de volumen</span></div><div class="tile"><b>${wSets(w)}</b><span>${wSets(w) === 1 ? 'serie efectiva' : 'series efectivas'}</span></div><div class="tile"><b>${w.ex.length}</b><span>${w.ex.length === 1 ? 'ejercicio' : 'ejercicios'}</span></div><div class="tile"><b>${prs.length}</b><span>${prs.length === 1 ? 'récord' : 'récords'}</span></div></div>${prs.length ? `<section><h3>Récords de hoy</h3><div class="hist">${prs.map(p => `<div class="hrow"><span>${esc(exName(p.id))}</span><span>${esc(fmtSet(p.s, 'w'))} <span class="prb">PR</span></span></div>`).join('')}</div></section>` : ''}<p class="note">El peso de trabajo de cada máquina se ha actualizado en Máquinas.</p>`,
    f: `${w.rid ? '' : '<button class="btn sec" data-a="saveAsRoutine">Guardar como rutina</button>'}<button class="btn pri" data-a="shClose">Hecho</button>`})});
}
A.saveAsRoutine = (t, ev, o) => {
  const w = W[o.id]; if (!w) return;
  matR();
  const r = {id: 'r' + uid(), n: w.n, ex: w.ex.map(e => ({id: e.id, sets: e.sets.filter(s => s.t !== 'w').length || e.sets.length, reps: e.reps || '', rest: e.rest || exRest(e.id)}))};
  S.rout.push(r); w.rid = r.id; saveW(w); touchS(); closeSheet(o); render(); toast('Rutina guardada');
};
function wViewSheet(id){
  openSheet({kind: 'wv', id, render: o => {
    const w = W[o.id]; if (!w) return {h: xBtn, b: '<p class="empty">Este entreno ya no existe.</p>'};
    return {h: `<div class="shtt"><h2>${esc(w.n)}</h2><p class="muted small">${esc(fdayTs(w.start))} · ${hhmm(w.start)} · ${fdur((w.end || w.start) - w.start)}</p></div>${xBtn}`,
      b: `<div class="tiles"><div class="tile"><b>${n0(wVol(w))}</b><span>kg de volumen</span></div><div class="tile"><b>${wSets(w)}</b><span>${wSets(w) === 1 ? 'serie efectiva' : 'series efectivas'}</span></div><div class="tile"><b>${wPRs(w)}</b><span>${wPRs(w) === 1 ? 'récord' : 'récords'}</span></div></div>${w.ex.map(e => { const t = exType(e.id); let n = 0; return `<section><button class="exhb" data-a="exOpen" data-id="${esc(e.id)}">${exThumb(e.id, 'sm')}<span class="exn">${esc(exName(e.id))}</span></button><div class="hist">${e.sets.map(s => `<div class="hrow"><span>${s.t === 'n' ? 'Serie ' + (++n) : {w: 'Calentamiento', d: 'Drop set', f: 'Al fallo'}[s.t] || 'Serie'}</span><span>${esc(fmtSet(s, t))}${s.pr ? ' <span class="prb">PR</span>' : ''}</span></div>`).join('')}</div></section>`; }).join('')}`,
      f: '<button class="btn ghost danger" data-a="wDelete">Borrar</button><button class="btn sec" data-a="wEditGo">Editar</button><button class="btn pri" data-a="wRepeat">Repetir</button>'};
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
    b: `<label class="f">Nombre<input class="in" data-f="rtName" value="${esc(r.n)}" placeholder="Ej.: Torso A" autocomplete="off"></label>${r.ex.length ? r.ex.map((e, i) => `<div class="rte"><div class="rteh"><b>${esc(exName(e.id))}</b><div class="rtea"><button class="icb" data-a="rtMv" data-i="${i}" data-d="-1" aria-label="Subir"${i ? '' : ' disabled'}>${ic('up')}</button><button class="icb" data-a="rtMv" data-i="${i}" data-d="1" aria-label="Bajar"${i < r.ex.length - 1 ? '' : ' disabled'}>${ic('down')}</button><button class="icb" data-a="rtDel" data-i="${i}" aria-label="Quitar">${ic('x')}</button></div></div><div class="rteg"><div class="step">Series<div><button class="sb" data-a="rtSets" data-i="${i}" data-d="-1" aria-label="Una serie menos">−</button><b>${e.sets}</b><button class="sb" data-a="rtSets" data-i="${i}" data-d="1" aria-label="Una serie más">+</button></div></div><label class="f">Reps<input class="in" data-f="rtReps" data-i="${i}" value="${esc(e.reps || '')}" placeholder="8-12" autocomplete="off"></label><label class="f">Descanso<select class="in" data-f="rtRest" data-i="${i}">${restOpts(e.rest != null ? e.rest : exRest(e.id))}</select></label></div></div>`).join('') : '<p class="empty">Añade los ejercicios de esta rutina.</p>'}<button class="btn sec wide" data-a="rtAdd">${ic('plus')} Añadir ejercicios</button><label class="chkrow"><input type="checkbox" data-f="rtPlan"${r.plan ? ' checked' : ''}>En mi rotación semanal: la app te dice cuál te toca</label>`,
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
    {l: 'Duplicar', ic: 'copy', fn: () => { matR(); const c = clone(r); c.id = 'r' + uid(); c.n = r.n + ' (copia)'; S.rout.push(c); touchS(); render(); }},
    {l: 'Borrar', ic: 'trash', danger: true, fn: () => delRoutine(r.id)}]);
};

/* ===== elegir ejercicios ===== */
function pickSheet(opt){
  return openSheet({kind: 'pick', cls: 'tall', st: {q: '', g: 'all', sel: [], multi: opt.multi !== false, onPick: opt.onPick, title: opt.title || 'Añadir ejercicios'}, render: pkRender});
}
const pkFoot = o => `<button class="btn pri" data-a="pkDone"${o.st.sel.length ? '' : ' disabled'}>${o.st.sel.length ? `Añadir ${plural(o.st.sel.length, 'ejercicio')}` : 'Elige uno o varios'}</button>`;
function pkRender(o){
  const st = o.st;
  return {h: `<h2>${esc(st.title)}</h2>${xBtn}`,
    b: `<div class="sbox">${ic('search')}<input class="in" data-f="pkQ" placeholder="Buscar: jalón, prensa, curl…" value="${esc(st.q)}" aria-label="Buscar ejercicio" autocomplete="off"></div><div class="chips">${[['all', 'Todos'], ...GROUPS].map(([g, l]) => `<button class="chip" data-a="pkG" data-g="${g}" aria-pressed="${st.g === g}">${esc(l)}</button>`).join('')}</div><div id="pkList">${pkList(o)}</div><button class="btn sec wide" data-a="exNew">${ic('plus')} Crear máquina o ejercicio</button>`,
    f: st.multi ? pkFoot(o) : ''};
}
function pkList(o){
  const st = o.st, tk = toks(st.q), used = new Map();
  wlist().slice(0, 30).forEach((w, wi) => w.ex.forEach(e => { if (!used.has(e.id)) used.set(e.id, wi); }));
  const list = allEx().filter(e => !S.hid.includes(e.id) && (st.g === 'all' || e.g === st.g) && tk.every(t => norm(exName(e.id) + ' ' + EQ[e.eq] + ' ' + GN[e.g]).includes(t)));
  const ru = id => used.has(id) ? used.get(id) : 999;
  list.sort((a, b) => (!tk.length && st.g === 'all' ? ru(a.id) - ru(b.id) : 0) || gOrder[a.g] - gOrder[b.g] || exName(a.id).localeCompare(exName(b.id), 'es'));
  if (!list.length) return '<p class="empty">No hay ningún ejercicio con ese nombre. Créalo con el botón de abajo.</p>';
  return list.map(e => { const on = st.sel.includes(e.id); return `<button class="pkrow${on ? ' on' : ''}" data-a="pkTog" data-id="${esc(e.id)}" aria-pressed="${on}">${exThumb(e.id, 'sm')}<span class="exn2"><b>${esc(exName(e.id))}</b><small>${esc(GN[e.g] || '')} · ${esc(EQ[e.eq] || '')}${used.has(e.id) ? ' · hecho hace poco' : ''}</small></span>${on ? ic('check') : ''}</button>`; }).join('');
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
  openSheet({kind: 'newex', cls: 'narrow', st: {n: '', g: MQ.g !== 'all' ? MQ.g : 'pecho', eq: 'maq', t: 'w'}, render: o => ({h: `<h2>Nueva máquina o ejercicio</h2>${xBtn}`,
    b: `<label class="f">Nombre<input class="in" data-f="nxN" value="${esc(o.st.n)}" placeholder="Ej.: Press de pecho Hammer" autocomplete="off"></label><label class="f">Grupo muscular<select class="in" data-f="nxG">${GROUPS.map(([g, l]) => `<option value="${g}"${o.st.g === g ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label><label class="f">Equipo<select class="in" data-f="nxE">${Object.entries(EQ).map(([k, l]) => `<option value="${k}"${o.st.eq === k ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label><label class="f">Qué apuntas<select class="in" data-f="nxT">${Object.entries(TYPES).map(([k, l]) => `<option value="${k}"${o.st.t === k ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`,
    f: '<button class="btn pri" data-a="nxSave">Crear</button>'})});
}
A.exNew = () => newExSheet();
FI.nxN = (t, ev, o) => { o.st.n = t.value; };
FC.nxG = (t, ev, o) => { o.st.g = t.value; };
FC.nxE = (t, ev, o) => { o.st.eq = t.value; if (t.value === 'car') { o.st.t = 'c'; o.st.g = 'cardio'; } else if (t.value === 'pc' && o.st.t === 'w') o.st.t = 'bw'; renderSheet(o); };
FC.nxT = (t, ev, o) => { o.st.t = t.value; };
A.nxSave = (t, ev, o) => {
  const n = o.st.n.trim(); if (!n) { toast('Ponle un nombre'); return; }
  const e = {id: 'x' + uid(), n: n.slice(0, 60), g: o.st.g, eq: o.st.eq, t: o.st.t, inc: o.st.eq === 'man' ? 2 : (o.st.eq === 'bar' || o.st.eq === 'mp') ? 2.5 : 5};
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
  let body = `<section class="exhero" style="--gc:${xs.c}"><div class="maps">${bodySvg('F', xs.st)}${bodySvg('B', xs.st)}</div><div class="mus"><div><span class="lab">Trabaja sobre todo</span><div class="gchips">${xs.mu.p.map(k => `<span class="gchip" style="--gc:${xs.c}"><i></i>${esc(MUS[k] || k)}</span>`).join('')}</div></div>${xs.mu.s.length ? `<div><span class="lab">También</span><div class="gchips">${xs.mu.s.map(k => `<span class="gchip soft" style="--gc:${xs.c}"><i></i>${esc(MUS[k] || k)}</span>`).join('')}</div></div>` : ''}<a class="btn glass2" href="${esc(yt)}" target="_blank" rel="noopener">${ic('video')} Ver vídeos de la técnica</a></div></section>`;
  if (tips.length) body += `<section><h3>Cómo hacerlo</h3><ol class="tips">${tips.map(tp => `<li>${esc(tp)}</li>`).join('')}</ol></section>`;
  if (t === 'w' || t === 'bw' || t === 'as') body += `<div class="cur"><span class="lab">${t === 'as' ? 'Ayuda actual' : t === 'bw' ? 'Lastre actual' : 'Peso de trabajo'}<small>${m.d ? 'actualizado: ' + esc(fday(m.d).toLowerCase()) : 'apúntalo aquí o se rellena al terminar un entreno'}</small></span><span class="stepper"><button class="sb" data-a="curStep" data-d="-1" aria-label="Bajar">−</button><input inputmode="decimal" data-f="exmCur" value="${esc(ins(m.cur))}" placeholder="0" aria-label="Kilos" autocomplete="off"><button class="sb" data-a="curStep" data-d="1" aria-label="Subir">+</button></span></div>`;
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
  body += `<label class="f">Ajustes de la máquina<textarea class="in" data-f="exmNote" placeholder="Asiento en 4, respaldo en 2, agarre neutro…">${esc(m.note || '')}</textarea></label><div class="grid2"><label class="f">Descanso<select class="in" data-f="exmRest">${restOpts(exRest(id))}</select></label>${t === 'w' || t === 'bw' || t === 'as' ? `<label class="f">Salto de peso<select class="in" data-f="exmInc">${[0.5, 1, 1.25, 2, 2.5, 5, 10].map(v => `<option value="${v}"${exInc(id) === v ? ' selected' : ''}>${n2(v)} kg</option>`).join('')}</select></label>` : '<span></span>'}</div><label class="f">Nombre en tu gimnasio<input class="in" data-f="exmName" value="${esc(m.nm || '')}" placeholder="${esc(x.n || '')}" autocomplete="off"></label>`;
  return {h: `<div class="shtt"><h2>${esc(exName(id))}</h2><p class="muted small">${esc(GN[x.g] || '')} · ${esc(EQ[x.eq] || '')} · ${esc(TYPES[t])}</p></div>${xBtn}`, b: body,
    f: `<button class="btn ghost${hidden ? '' : ' danger'}" data-a="exHide">${hidden ? 'Volver a mostrar' : 'No está en mi gimnasio'}</button>${custom ? '<button class="btn ghost danger" data-a="exDel">Borrar</button>' : ''}<button class="btn pri" data-a="shClose">Hecho</button>`};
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
  return `<div class="gres"><span class="muted">Basal ${n0(g.bmr)} kcal${g.tins ? ' (con tu % de grasa)' : ''} · gasto diario ${n0(g.tdee)} kcal${adj}</span><div class="big4"><div><b>${n0(g.k)}</b><span>kcal</span></div><div><b>${n0(g.p)}</b><span>proteína g</span></div><div><b>${n0(g.c)}</b><span>hidratos g</span></div><div><b>${n0(g.f)}</b><span>grasas g</span></div></div></div>`;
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
      b: `<div class="rvhero"><div class="rvmaps">${bodySvg('F', st)}${bodySvg('B', st)}</div><div class="gchips">${gs.map(gchip).join('')}</div></div>${blocks.map(([gl, list]) => `<section><h2 class="sl">${esc(gl)}</h2>${list.map(e => `<button class="exrow" data-a="exOpen" data-id="${esc(e.id)}">${exThumb(e.id)}<span class="exn2">${esc(exName(e.id))}<small>${e.sets} × ${esc(e.reps || '—')}${exType(e.id) === 't' ? ' s' : ''} · descanso ${e.rest ? mmss(e.rest) : 'sin temporizador'}</small></span>${ic('right')}</button>`).join('')}</section>`).join('')}`,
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
  openSheet({kind: 'gs', cls: 'tall', st: {q: ''}, render: o => ({h: `<h2>Buscar</h2>${xBtn}`,
    b: `<div class="sbox big">${ic('search')}<input class="in" data-f="gsQ" placeholder="Ejercicio, máquina, rutina, alimento o sección" value="${esc(o.st.q)}" autocomplete="off" enterkeyhint="search" aria-label="Buscar en la app" autofocus></div><div id="gsList">${gsList(o)}</div>`})});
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
  const used = new Set(routines().flatMap(r => r.ex.map(e => e.id)));
  const rank = e => { const n = norm(exName(e.id)); return (n.startsWith(tk[0]) ? 0 : tk.every(t => n.includes(t)) ? 2 : 4) + (used.has(e.id) ? 0 : 1); };
  const exAll = allEx().filter(e => !S.hid.includes(e.id) && tk.every(t => norm(exName(e.id) + ' ' + e.n + ' ' + EQ[e.eq] + ' ' + GN[e.g] + ' ' + (e.kw || '')).includes(t)))
    .sort((a, b) => rank(a) - rank(b) || gOrder[a.g] - gOrder[b.g] || exName(a.id).localeCompare(exName(b.id), 'es'));
  const exs = exAll.slice(0, 10);
  if (exs.length) h += '<h2 class="sl">Ejercicios y máquinas</h2>' + exs.map(e => row(add(() => exSheet(e.id)), exName(e.id), `${GN[e.g]} · ${EQ[e.eq]}${used.has(e.id) ? ' · en tus rutinas' : ''}`, exThumb(e.id))).join('')
    + (exAll.length > exs.length ? row(add(() => { MQ.q = q; MQ.g = 'all'; MQ.hid = false; go('maquinas'); }), `Ver los ${exAll.length} ejercicios`, 'en Máquinas', lic('dumb')) : '');
  const rs = routines().filter(r => tk.every(t => norm(r.n + ' ' + r.ex.map(e => exName(e.id)).join(' ')).includes(t))).slice(0, 5);
  if (rs.length) h += '<h2 class="sl">Rutinas</h2>' + rs.map(r => row(add(() => routineView(r.id)), r.n, plural(r.ex.length, 'ejercicio'), lic('list'))).join('');
  const fs = foodSearch(q).slice(0, 6);
  if (fs.length) h += '<h2 class="sl">Alimentos</h2>' + fs.map(f => { const r = rate(f); return row(add(() => foodSheet({f, date: NV.date})), f.n, `${n0(f.k)} kcal por 100 ${unitOf(f)} · ${VT[r.v]}`, `<span class="gsic"><span class="vd v-${r.v}"></span></span>`); }).join('');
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
  const res = foodSearch(q);
  return res.length ? res.map(frow).join('') : '<p class="empty">No está en la base de la app. Prueba con otra palabra o usa las opciones de abajo.</p>';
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
  return {h: `<div class="shtt"><h2>${esc(f.n)}</h2><p class="muted small">${esc(SRC[f.src] || SRC.db)} · ${esc(CATS[f.cat] || 'Otros')}</p></div>${xBtn}`,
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
function mfSheet(f, meal, date){
  const st = {f: f ? clone(f) : {id: 'm' + uid(), n: '', cat: 'plato', k: '', p: '', c: '', s: '', fi: '', f: '', sf: '', sa: '', nova: 3, a: 0, l: 0, x: 0, F: 0, un: [], src: 'man'}, meal, date, edit: !!f};
  openSheet({kind: 'mf', st, render: o => {
    const x = o.st.f;
    return {h: `<h2>${o.st.edit ? 'Editar alimento' : 'Crear alimento'}</h2>${xBtn}`,
      b: `<label class="f">Nombre<input class="in" data-f="mfN" value="${esc(x.n)}" placeholder="Ej.: Yogur proteico de fresa" autocomplete="off"></label><p class="muted">Copia los valores de la etiqueta por 100 g (o por 100 ml si es una bebida).</p><div class="grid2">${MF.map(([k, l]) => `<label class="f">${l}<input class="in" inputmode="decimal" data-f="mfV" data-k="${k}" value="${esc(ins(x[k]))}" autocomplete="off"></label>`).join('')}</div><label class="f">Grado de procesado<select class="in" data-f="mfNova">${[1, 2, 3, 4].map(v => `<option value="${v}"${+x.nova === v ? ' selected' : ''}>${NOVA[v]}</option>`).join('')}</select></label><p class="note">Es ultraprocesado si lleva ingredientes que no usarías en casa: aromas, edulcorantes, almidones modificados, jarabes, emulgentes…</p><label class="f">Tipo de alimento<select class="in" data-f="mfCat">${Object.entries(CATS).map(([k, l]) => `<option value="${k}"${x.cat === k ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>${[['a', 'Lleva azúcar añadido, miel o siropes'], ['l', 'Es una bebida (valores por 100 ml)'], ['F', 'Es frito o rebozado'], ['x', 'Lleva alcohol']].map(([k, l]) => `<label class="chkrow"><input type="checkbox" data-f="mfB" data-k="${k}"${x[k] ? ' checked' : ''}>${l}</label>`).join('')}<div id="mfV">${verdictHTML(mfFood(x))}</div>`,
      f: '<button class="btn pri" data-a="mfSave">Guardar</button>'};
  }});
}
const mfUpd = o => { $('#mfV', o.el).innerHTML = verdictHTML(mfFood(o.st.f)); };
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
A.mqHid = () => { MQ.hid = !MQ.hid; render(); };
A.histMore = () => { PG.n += 10; render(); };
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
  if (LIVE.w) { ED = {mode: 'live', w: LIVE.w, prev: {}}; openWk(); }
  setInterval(tick, 250);
  dbInit(); capsInit();
  try { if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => ({S, W, D, L: LIVE})); } catch (e) { /* sin recarga en caliente */ }
}

/* ===== versión independiente: funciona sin Claude ===== */
SRC.off = 'Open Food Facts';
IC.barcode = '<path d="M4 5v14M7 5v14M11 5v14M14 5v14M18 5v14M20.5 5v14" stroke-width="1.6"/>';
function syncText(){ return 'Todo se guarda en este móvil, también sin conexión. Haz una copia de vez en cuando con «Exportar copia» y guárdala en Drive o similar.'; }
setSync('local');
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* nada */ }
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});

SECTIONS.splice(Math.max(0, SECTIONS.findIndex(s => s.ai)), 0, {t: 'Escanear código de barras', k: 'codigo barras escanear producto envase supermercado etiqueta', ic: 'barcode', fn: () => offSheet({date: NV.date})});

function srMore(){
  const ai = AI.ok;
  return `<section class="card" style="display:flex;flex-direction:column;gap:10px"><h3>¿No lo encuentras?</h3><div class="more">${ai ? `<button class="btn sec" data-a="aiGo" data-m="text">${ic('spark')} Descríbelo</button><button class="btn sec" data-a="aiGo" data-m="photo">${ic('cam')} Foto del plato</button><button class="btn sec" data-a="aiGo" data-m="label">${ic('label')} Foto de la etiqueta</button>` : ''}<button class="btn sec" data-a="offGo">${ic('barcode')} Código de barras</button><button class="btn sec" data-a="mfNew">${ic('pen')} Crear a mano</button></div><p class="note">${ai ? 'Claude estima los valores (de la etiqueta los lee tal cual) y el código de barras los busca en Open Food Facts. Todo se valora con el mismo criterio.' : 'El código de barras busca el producto en Open Food Facts (gratis, con internet). Si añades tu clave de la API de Claude en Ajustes, también podrás describir lo que has comido o hacerle una foto.'}</p></section>`;
}
A.offGo = (t, ev, o) => offSheet({meal: o && o.st ? o.st.meal : null, date: o && o.st ? o.st.date : NV.date});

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

/* ===== código de barras + Open Food Facts ===== */
const BD = 'BarcodeDetector' in window;
function offSheet({meal, date} = {}){
  openSheet({kind: 'off', st: {code: '', busy: false, err: '', cam: false, meal: meal || null, date: date || NV.date},
    onClose: o => offCamStop(o.st), render: o => {
      const st = o.st;
      let b = '';
      if (st.cam) b += `<div class="scan"><video playsinline muted autoplay></video><span class="scanline"></span></div><p class="note" style="text-align:center">Apunta al código de barras del envase</p><button class="btn sec" data-a="offCamOff">Cancelar</button>`;
      else if (BD) b += `<button class="btn pri big" data-a="offCam">${ic('cam')} Escanear con la cámara</button>`;
      b += `<label class="f">${BD ? 'O escribe el número' : 'Escribe el número del código de barras'}<div class="custom"><input class="in" data-f="offCode" inputmode="numeric" placeholder="8410000000000" value="${esc(st.code)}" data-enter="offFind" autocomplete="off"><button class="btn sec" data-a="offFind"${st.busy ? ' disabled' : ''}>Buscar</button></div></label>`;
      if (st.busy) b += `<div class="status"><span class="spin"></span><span>Buscando el producto…</span></div>`;
      if (st.err) b += `<p class="err">${esc(st.err)}</p>`;
      b += `<p class="note">Los datos vienen de Open Food Facts, una base de datos libre que rellenan voluntarios. Si algo no cuadra con la etiqueta, puedes corregirlo después en «Mis alimentos».</p>`;
      return {h: `<h2>Código de barras</h2>${xBtn}`, b};
    }});
}
FI.offCode = (t, ev, o) => { o.st.code = t.value.replace(/\D/g, '').slice(0, 14); };
A.offCam = async (t, ev, o) => {
  const st = o.st; st.err = '';
  try {
    st.stream = await navigator.mediaDevices.getUserMedia({video: {facingMode: 'environment'}, audio: false});
  } catch (e) { st.err = 'No puedo usar la cámara. Revisa el permiso o escribe el número.'; renderSheet(o); return; }
  st.cam = true; renderSheet(o);
  const v = $('.scan video', o.el); if (!v) { offCamStop(st); return; }
  v.srcObject = st.stream; try { await v.play(); } catch (e) { /* nada */ }
  let det; try { det = new BarcodeDetector({formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e']}); } catch (e) { det = new BarcodeDetector(); }
  const loop = async () => {
    if (!st.cam || !o.el.isConnected) return;
    try {
      const r = await det.detect(v);
      if (r && r[0] && r[0].rawValue) { st.code = r[0].rawValue.replace(/\D/g, ''); offCamStop(st); try { navigator.vibrate && navigator.vibrate(80); } catch (e) { /* nada */ } renderSheet(o); offFind(o); return; }
    } catch (e) { /* sigue */ }
    setTimeout(loop, 250);
  };
  loop();
};
function offCamStop(st){ st.cam = false; if (st.stream) { st.stream.getTracks().forEach(tr => tr.stop()); st.stream = null; } }
A.offCamOff = (t, ev, o) => { offCamStop(o.st); renderSheet(o); };
A.offFind = (t, ev, o) => offFind(o);
async function offFind(o){
  const st = o.st, code = st.code;
  if (!/^\d{8,14}$/.test(code)) { st.err = 'El código tiene entre 8 y 13 números.'; renderSheet(o); return; }
  const mine = S.foods.find(f => f.bc === code);
  if (mine) { closeSheet(o); foodSheet({f: mine, meal: st.meal, date: st.date}); return; }
  st.busy = true; st.err = ''; renderSheet(o);
  try {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 12000);
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,product_name_es,generic_name_es,brands,nutriments,nova_group,categories_tags,ingredients_tags,additives_tags,serving_quantity,quantity`, {signal: ctl.signal});
    clearTimeout(to);
    const j = await r.json();
    if (!j || j.status !== 1 || !j.product) throw {code: 'nf'};
    const f = offFood(j.product, code);
    if (!f) throw {code: 'nodata'};
    st.busy = false;
    saveFood(f); closeSheet(o); foodSheet({f, meal: st.meal, date: st.date});
  } catch (e) {
    st.busy = false;
    st.err = e && e.code === 'nf' ? 'Ese producto no está en Open Food Facts. Puedes crearlo a mano con los datos de la etiqueta.'
      : e && e.code === 'nodata' ? 'El producto está, pero sin tabla nutricional. Créalo a mano con los datos de la etiqueta.'
      : !navigator.onLine ? 'Sin conexión: para buscar por código hace falta internet.' : 'No he podido conectar con Open Food Facts. Inténtalo otra vez.';
    if (o.el.isConnected) renderSheet(o);
  }
}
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
const MODELS = [['claude-haiku-5-5', 'Haiku 5.5'], ['claude-sonnet-5-5', 'Sonnet 5.5']];
function lsg(k){ try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
function lss(k, v){ try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) { /* nada */ } }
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
   <p class="note" style="margin-top:8px">La clave se queda solo en este móvil y no va en las copias. Una foto con Haiku 5.5 cuesta alrededor de una décima de céntimo; Sonnet 5.5 es unas 20 veces más caro. El saldo es prepago: nunca se gasta más de lo que cargues.</p></section>`;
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
  try { if (!fb.apps.length) fb.initializeApp(FB_CFG); FBA = fb.auth(); } catch (e) { setSync('local'); return afterSync(); }
  FBA.getRedirectResult().catch(e => loginErr(e));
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
   <button class="link lgskip" data-a="lgSkip">Seguir sin cuenta (solo en este móvil)</button></div>`;
}
function loginErr(e){
  const c = (e && e.code) || '';
  const m = {'auth/invalid-credential': 'Correo o contraseña incorrectos.', 'auth/wrong-password': 'Correo o contraseña incorrectos.', 'auth/user-not-found': 'No hay ninguna cuenta con ese correo. Pulsa «Créala».', 'auth/invalid-login-credentials': 'Correo o contraseña incorrectos.',
    'auth/email-already-in-use': 'Ya hay una cuenta con ese correo: pulsa «Entra».', 'auth/weak-password': 'La contraseña necesita al menos 6 caracteres.', 'auth/invalid-email': 'Ese correo no es válido.', 'auth/missing-password': 'Escribe la contraseña.',
    'auth/popup-closed-by-user': '', 'auth/cancelled-popup-request': '', 'auth/popup-blocked': 'El navegador ha bloqueado la ventana de Google. Vuelve a pulsar o entra con tu correo.',
    'auth/operation-not-allowed': 'Ese método de acceso no está activado en Firebase (Authentication → Método de acceso).', 'auth/unauthorized-domain': 'Este dominio no está autorizado en Firebase (Authentication → Configuración → Dominios autorizados).',
    'auth/network-request-failed': 'Sin conexión. Conéctate a internet para entrar.', 'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos.'}[c];
  LG.busy = false; LG.err = m ?? ('No se ha podido entrar' + (c ? ` (${c})` : '') + '.'); LG.msg = '';
  if ($('#login') && !$('#login').hidden) renderLogin(); else if (LG.err) toast(LG.err);
}
A.lgGoogle = async () => {
  if (!FBA || !privGate()) return; LG.busy = true; LG.err = ''; renderLogin();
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
  try { await FBA.sendPasswordResetEmail(mail); LG.err = ''; LG.msg = 'Te he enviado un correo para cambiar la contraseña.'; } catch (e) { loginErr(e); return; }
  renderLogin(); $('#lgMail').value = mail;
};
A.lgSkip = () => { lss(SKIP_LS, '1'); hideLogin(); toast('Puedes entrar cuando quieras desde Ajustes'); maybeOnboard(); };
A.lgOpen = () => { lss(SKIP_LS, ''); LG.mode = 'in'; LG.err = ''; LG.msg = ''; if (FBA) showLogin(); else toast('Sin conexión: conéctate a internet para entrar'); };
A.lgOut = async () => {
  if (!await ask({t: '¿Cerrar sesión?', m: 'Tus datos se quedan guardados en tu cuenta. En este móvil se borrarán hasta que vuelvas a entrar.', ok: 'Cerrar sesión', danger: true})) return;
  try { await FBA.signOut(); } catch (e) { /* nada */ }
  S = DEF(); W = {}; D = {}; LIVE = {u: 0, w: null, rest: null}; Q.clear();
  try { localStorage.removeItem(LK); } catch (e) { /* nada */ }
  location.reload();
};
function accountCard(){
  const u = SYNC.user;
  return `<section class="card" id="cuenta"><h2 class="sl">Tu cuenta</h2>${u
    ? `<div class="row">Conectado como<span class="muted" style="text-align:right;overflow-wrap:anywhere">${esc(u.email || '')}</span></div><div class="btns"><button class="btn sec" data-a="exportData">Descargar mis datos</button><button class="btn sec" data-a="privOpen">Aviso de privacidad</button></div>
       <div class="btns"><button class="btn ghost" data-a="lgOut">Cerrar sesión</button><button class="btn ghost danger" data-a="delOpen">Eliminar mi cuenta</button></div>`
    : `<p class="muted">Sin cuenta, tus datos solo están en este móvil. Entra con Google o con tu correo para tenerlos a salvo y en cualquier dispositivo.</p><div class="btns"><button class="btn pri" data-a="lgOpen">Entrar o crear cuenta</button></div>`}</section>`;
}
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
}


/* ===== bienvenida: tu perfil al entrar ===== */
const OB = {step: 1};
const profOk = () => { const p = S.prof; return num(p.age) > 0 && num(p.h) > 0 && (num(p.kg) > 0 || num(lastBw()) > 0); };
function maybeOnboard(){
  if (profOk() || S.set.onb || privNeed()) return;
  const lg = $('#login'); if (lg && !lg.hidden) return;
  OB.step = 1; showOnb();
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
  const p = S.prof, s1 = OB.step === 1, list = INTS[p.obj] || [], cur = intOf(p);
  el.innerHTML = `<div class="obin">
   <div class="obtop"><span class="obdots" aria-label="Paso ${OB.step} de 2"><i class="on"></i><i class="${s1 ? '' : 'on'}"></i></span><button class="link" data-a="obSkip">Más tarde</button></div>
   ${s1 ? `<h1>Cuéntame sobre ti</h1><p class="lgsub">Con tu peso y tu estatura calculo tus calorías y tus macros. Puedes cambiarlo cuando quieras en Ajustes.</p>
   <div class="seg" role="group" aria-label="Unidades"><button data-a="obUnits" data-u="met" aria-pressed="${!IMP()}">kg · cm</button><button data-a="obUnits" data-u="imp" aria-pressed="${IMP()}">lb · ft · in</button></div>
   ${profFields('obf')}
   ${OB.err ? `<p class="err">${esc(OB.err)}</p>` : ''}
   <button class="btn pri big" data-a="obNext">Siguiente</button>`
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
   <label class="row">Descanso por defecto<select class="in" data-f="sRest">${restOpts(s.rest)}</select></label>
   <label class="row">Sonido al acabar el descanso<input type="checkbox" data-f="sB" data-k="sound"${s.sound ? ' checked' : ''}></label>
   <label class="row">Vibración<input type="checkbox" data-f="sB" data-k="vib"${s.vib ? ' checked' : ''}></label>
   <label class="row">Pantalla encendida durante el entreno<input type="checkbox" data-f="sB" data-k="wake"${s.wake ? ' checked' : ''}></label>
   <label class="row">Barra olímpica<select class="in" data-f="sBar">${[20, 15, 10].map(v => `<option value="${v}"${+s.bar === v ? ' selected' : ''}>${v} kg</option>`).join('')}</select></label>
   <div class="btns"><button class="btn sec" data-a="testBeep">${ic('timer')} Probar el aviso del descanso</button></div>
   <p class="note">El aviso del descanso suena y vibra con la app abierta. Si bloqueas el móvil, al volver verás el tiempo real.</p></section>
  <section class="card" id="aj-nut"><h2 class="sl">Nutrición</h2>
   <label class="row">Objetivo de agua (ml)<input class="in" inputmode="numeric" data-f="sNum" data-k="water" value="${esc(s.water)}"></label>
   <label class="row">Dosis de creatina (g)<input class="in" inputmode="decimal" data-f="sNum" data-k="crea" value="${esc(ins(s.crea))}"></label>
   <div class="row">Metas de pasos<span class="muted">${n0(pz.d)} / día</span></div>
   <div class="btns"><button class="btn sec" data-a="stGoalsOpen">${ic('walk')} Cambiar metas de pasos</button></div></section>
  ${typeof iaCard === 'function' ? iaCard() : ''}
  <section class="card" id="datos"><h2 class="sl">Tus datos</h2><p id="syncSt" class="muted">${esc(syncText())}</p>${SYNC.user ? '' : `<p class="note">${esc(bk)}</p>`}
   <div class="btns"><button class="btn sec" data-a="exportData">Exportar copia</button><label class="btn sec filebtn">Importar copia<input type="file" accept="application/json,.json" data-f="imp"></label>${navigator.clipboard && navigator.clipboard.readText ? '<button class="btn sec" data-a="impPaste">Pegar copia</button>' : ''}<button class="btn ghost danger" data-a="wipe">Borrar todo</button></div></section>
  <section class="card" id="crit"><h2 class="sl">Cómo valoro si un alimento es saludable</h2><p>No uso el Nutri-Score. Cada alimento suma o resta puntos según sus valores por 100 g:</p><ul>
   <li><b>Grado de procesado</b> (clasificación NOVA). Es lo que más pesa: lo natural suma y lo ultraprocesado resta.</li>
   <li><b>Resta</b> el azúcar añadido, la grasa saturada en exceso, la sal alta y que sea frito o rebozado.</li>
   <li><b>Suma</b> la proteína, la fibra, las grasas insaturadas (aceite de oliva, frutos secos, pescado azul) y ser fruta, verdura o legumbre.</li>
   <li><b>Las calorías no restan.</b> Si un alimento es muy calórico solo te aviso para que cuides la ración.</li>
   <li>Lo que lleva alcohol sale siempre como poco recomendable.</li></ul>
   <p class="note" style="margin-top:8px">Los valores de la base son aproximados (tablas BEDCA y USDA y etiquetas típicas en España). Para un producto concreto, lo más exacto es buscarlo por su código de barras o hacer una foto a su etiqueta.</p></section></div>`;
}
VIEWS.ajustes = vAjustesNova;
SECTIONS.push({t: 'Avisos y recordatorios', k: 'avisos notificaciones recordatorio creatina agua proteina', ic: 'bell', fn: () => { go('ajustes'); jumpTo('avisos'); }},
  {t: 'Tu perfil: peso, estatura y unidades', k: 'perfil peso estatura altura unidades libras pulgadas kg cm', ic: 'user', fn: () => { go('ajustes'); jumpTo('perfil'); }});


/* ===== privacidad: aviso, consentimiento, descargar y eliminar la cuenta ===== */
const PRIV = {v: 1, fecha: '5 de diciembre de 2026', resp: 'Jorge García León', mail: 'jorgesierrilla@gmail.com'};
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
  <li>Lo que apuntas en la app: entrenos, pesos, comidas, agua, creatina, pasos y ajustes.</li>
  <li>Para los avisos: un identificador de notificaciones de tu móvil, tu zona horaria y las horas que elijas.</li>
  <li>Si conectas la app <b>Novalift Pasos</b> (Android): los pasos de cada día que cuenta tu móvil en Salud conectada, guardados con un código aleatorio que solo conocen tu cuenta y esa app.</li></ul>
  <p>Nunca se guarda tu contraseña en claro: la gestiona Firebase de forma cifrada y nadie puede leerla. La app no accede a tu Gmail, tus contactos, tus fotos ni tu ubicación.</p>
  <h3>Para qué</h3>
  <p>Solo para que la app funcione: guardar y sincronizar tus datos, calcular tus calorías y macros y mandarte los avisos que actives. No se venden, no se usan para publicidad y no se comparten con nadie.</p>
  <h3>Por qué se pueden tratar</h3>
  <p>Por tu <b>consentimiento expreso</b>, que das al marcar la casilla (art. 6.1.a y 9.2.a del RGPD). Puedes retirarlo cuando quieras eliminando tu cuenta.</p>
  <h3>Dónde se guardan y quién los ve</h3>
  <p>En Google Firebase, que actúa como encargado del tratamiento con sus propias garantías de seguridad y de transferencia internacional de datos. Los avisos los envía un programa automático alojado en GitHub. Dentro de la app cada persona solo ve sus propios datos. Como administrador, el responsable podría acceder técnicamente a ellos, pero se compromete a no hacerlo salvo que tú se lo pidas (por ejemplo, para ayudarte con un problema).</p>
  <p>Si usas la IA con tu propia clave, el texto que le pidas se envía directamente desde tu móvil a Anthropic. Al buscar un código de barras, ese código se consulta en Open Food Facts.</p>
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
  const goo = (u.providerData || []).some(p => p && p.providerId === 'google.com');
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
    await hcForget();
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
  return h + `<p class="note">${off ? 'Productos de la misma categoría con mejor nota según tu criterio.' : 'De la base de la app, de la misma categoría y con mejor nota.'}</p></section>`;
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


const hot = window.claude && window.claude.hot;
if (hot && typeof hot.ready === 'function') hot.ready(start); else start(hot && hot.data ? hot.data : {});
})();
