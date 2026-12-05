// Novalift · envía los avisos de creatina, agua y proteína.
// Lo ejecuta GitHub Actions cada 15 minutos (.github/workflows/avisos.yml). No necesita instalar nada.
// Necesita el secreto FIREBASE_SA: la clave de la cuenta de servicio de Firebase (archivo JSON).
import crypto from 'node:crypto';

const SA = (() => { try { return JSON.parse(process.env.FIREBASE_SA || '{}'); } catch { return {}; } })();
const MEALS = ['des', 'com', 'mer', 'cen', 'otr'];
const DEF_AV = {crea: {on: true, t: '21:00'}, agua: {on: true, t: '20:00'}, prot: {on: true, t: '21:30'}};

const b64u = x => Buffer.from(x).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
export async function accessToken(sa = SA, fetchFn = fetch){
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({alg: 'RS256', typ: 'JWT'}));
  const claim = b64u(JSON.stringify({iss: sa.client_email, scope: 'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/firebase.messaging', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600}));
  const sig = b64u(crypto.createSign('RSA-SHA256').update(head + '.' + claim).sign(sa.private_key));
  const r = await fetchFn('https://oauth2.googleapis.com/token', {method: 'POST', headers: {'content-type': 'application/x-www-form-urlencoded'}, body: new URLSearchParams({grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${head}.${claim}.${sig}`}).toString()});
  const j = await r.json();
  if (!j.access_token) throw new Error('No se ha podido entrar en Google: ' + JSON.stringify(j).slice(0, 300));
  return j.access_token;
}

// hora y fecha locales de cada persona
export function local(tz, now = new Date()){
  let f;
  try { f = new Intl.DateTimeFormat('en-CA', {timeZone: tz || 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}); }
  catch { f = new Intl.DateTimeFormat('en-CA', {timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}); }
  const o = Object.fromEntries(f.formatToParts(now).map(x => [x.type, x.value]));
  return {d: `${o.year}-${o.month}-${o.day}`, t: `${o.hour === '24' ? '00' : o.hour}:${o.minute}`};
}
const mins = t => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
const n1 = x => (Math.round(x * 10) / 10).toLocaleString('es-ES');
const n0 = x => Math.round(x).toLocaleString('es-ES');

// qué avisos tocan ahora (misma lógica que la app)
export function due({av, S, day, now, sent}){
  const out = [], set = (S && S.set) || {}, goal = (S && S.goal) || {};
  if (!av || !av.on) return out;
  const cur = mins(now.t);
  for (const k of ['crea', 'agua', 'prot']) {
    const a = {...DEF_AV[k], ...(av[k] || {})};
    if (!a.on || (sent.k || []).includes(k)) continue;
    const at = mins(a.t);
    if (cur < at || cur - at > 180 || cur > mins('23:45')) continue;
    if (k === 'crea' && !(day && day.cr)) out.push({k, title: 'Creatina', body: `Aún no has marcado la creatina de hoy (${n1(+set.crea || 5)} g).`});
    if (k === 'agua') { const wg = +set.water || 2500, wa = +(day && day.wa) || 0; if (wa < wg) out.push({k, title: 'Agua', body: `Te faltan ${n1((wg - wa) / 1000)} L de agua para tu objetivo de hoy.`}); }
    if (k === 'prot') {
      const pg = +goal.p || 0; let pt = 0;
      for (const mk of MEALS) for (const e of (day && day.m && day.m[mk]) || []) pt += (+(e.f && e.f.p) || 0) * (+e.g || 0) / 100;
      if (pg && pt < pg * 0.9) out.push({k, title: 'Proteína', body: `Te faltan ${n0(pg - pt)} g de proteína para tu objetivo de hoy.`});
    }
    out.checked = [...(out.checked || []), k];
  }
  return out;
}

export async function run({sa = SA, fetchFn = fetch, now = new Date(), log = console.log} = {}){
  if (!sa.client_email || !sa.private_key) { log('Falta el secreto FIREBASE_SA: no hay nada que enviar.'); return {sent: 0}; }
  const P = sa.project_id, tok = await accessToken(sa, fetchFn), H = {authorization: 'Bearer ' + tok, 'content-type': 'application/json'};
  const FS = `https://firestore.googleapis.com/v1/projects/${P}/databases/(default)/documents`;
  const getJ = async path => { const r = await fetchFn(`${FS}/${path}`, {headers: H}); if (r.status === 404) return null; if (!r.ok) throw new Error(`Firestore ${r.status} en ${path}`); const d = await r.json(); const v = d.fields && d.fields.j && d.fields.j.stringValue; try { return v ? JSON.parse(v) : null; } catch { return null; } };
  const patch = (path, field, value) => fetchFn(`${FS}/${path}?updateMask.fieldPaths=${field}`, {method: 'PATCH', headers: H, body: JSON.stringify({fields: {[field]: {stringValue: JSON.stringify(value)}}})});
  let docs = [], page = '';
  do {
    const r = await fetchFn(`${FS}/push?pageSize=300${page ? '&pageToken=' + encodeURIComponent(page) : ''}`, {headers: H});
    if (!r.ok) throw new Error('No se puede leer la lista de avisos: ' + r.status);
    const j = await r.json(); docs = docs.concat(j.documents || []); page = j.nextPageToken || '';
  } while (page);
  let n = 0, people = 0;
  for (const doc of docs) {
    const uid = doc.name.split('/').pop(), f = doc.fields || {};
    let cfg = {}, sent = {}; try { cfg = JSON.parse((f.j && f.j.stringValue) || '{}'); } catch { /* nada */ } try { sent = JSON.parse((f.s && f.s.stringValue) || '{}'); } catch { /* nada */ }
    if (!cfg.token || !cfg.av || !cfg.av.on) continue;
    people++;
    const t = local(cfg.tz, now);
    if (sent.d !== t.d) sent = {d: t.d, k: []};
    const S = await getJ(`users/${uid}/data/main`), day = await getJ(`users/${uid}/data/main/d/${t.d}`);
    const list = due({av: cfg.av, S, day, now: t, sent});
    const checked = list.checked || [];
    let tokenOk = true;
    for (const m of list) {
      const r = await fetchFn(`https://fcm.googleapis.com/v1/projects/${P}/messages:send`, {method: 'POST', headers: H, body: JSON.stringify({message: {token: cfg.token, data: {title: m.title, body: m.body, tag: 'nova-' + m.k, url: (cfg.url || './') + '#nutricion'}, webpush: {headers: {Urgency: 'high', TTL: '10800'}}}})});
      if (r.ok) n++;
      else { const e = await r.text(); if (r.status === 404 || /UNREGISTERED|registration-token-not-registered|INVALID_ARGUMENT/.test(e)) { tokenOk = false; break; } log(`Aviso no enviado (${r.status})`); }
    }
    if (!tokenOk) { await patch(`push/${uid}`, 'j', {...cfg, token: ''}); continue; }
    if (checked.length) { sent.k = [...new Set([...(sent.k || []), ...checked])]; await patch(`push/${uid}`, 's', sent); }
  }
  log(`Personas con avisos: ${people} · avisos enviados: ${n}`);
  return {sent: n, people};
}

if (import.meta.url === `file://${process.argv[1]}`) run().catch(e => { console.error(e.message || e); process.exit(1); });
