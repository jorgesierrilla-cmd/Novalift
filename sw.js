/* Novalift: funciona sin conexión. Cambia VERSION al subir una versión nueva. */
const VERSION = 'novalift-22-1';
/* en.js (textos en inglés) no está aquí: solo lo descarga quien elige ese idioma, y desde entonces se guarda con cada versión */
const SHELL = ['./', 'index.html', 'app.js', 'data.js', 'config.js', 'manifest.webmanifest', 'm3d.js', 'm3d.bin', 'mini.webp', 'recetas.js', 'lector-texto.js', 'LICENCIAS.txt', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-180.png', 'icons/badge-96.png'];
/* lector de etiquetas y de códigos (archivos lector*, menos lector-texto.js, que va con cada versión): se guarda la primera vez que se usa y no se vuelve a descargar.
   Si cambias alguno de esos archivos, sube también el número de LECTOR. */
const LECTOR = 'novalift-lector-1';
/* imágenes de los platos: van todas en platos.bin?número. Se baja la primera vez que hace falta y solo se repite si cambian las imágenes */
const PLATOS = 'novalift-platos';
self.addEventListener('install', e => { e.waitUntil(caches.match('en.js').catch(() => null).then(en => caches.open(VERSION).then(c => c.addAll([...SHELL, ...(en ? ['en.js'] : [])].map(u => new Request(u, {cache: 'reload'}))))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== LECTOR && k !== PLATOS && k !== COMP).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
/* «Compartir → Novalift» en Android: la captura o el texto se guardan un momento en el móvil y la app los recoge */
const COMP = 'novalift-compartido';
async function compartido(req){
  try {
    const f = await req.formData(), c = await caches.open(COMP); for (const k of await c.keys()) await c.delete(k); let n = 0;
    for (const x of f.getAll('fotos')) if (x && x.size) await c.put(`compartido/${++n}`, new Response(x, {headers: {'content-type': x.type || 'image/jpeg'}}));
    const t = [...new Set(['title', 'text', 'url'].map(k => String(f.get(k) || '').trim()).filter(Boolean))].join('\n'); if (t) await c.put('compartido/texto', new Response(t));
  } catch (e) { /* se abre la app igualmente */ }
  return Response.redirect(new URL('./#compartido', self.registration.scope).href, 303);
}
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method === 'POST' && url.origin === location.origin && url.pathname.endsWith('/compartir')) { e.respondWith(compartido(req)); return; }
  if (req.method !== 'GET' || url.hostname.endsWith('openfoodfacts.org')) return;
  const own = url.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname) || (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/'));
  if (!own && !font) return;
  if (own && /\/lector(?!-texto\.js)[^/]*$/.test(url.pathname)) {
    e.respondWith(caches.open(LECTOR).then(async c => (await c.match(req, {ignoreSearch: true})) || fetch(req).then(r => { if (r && r.status === 200) c.put(req, r.clone()); return r; })));
    return;
  }
  if (own && url.pathname.endsWith('/platos.bin')) {
    e.respondWith(caches.open(PLATOS).then(async c => {
      const hit = await c.match(req); if (hit) return hit;
      try { const r = await fetch(req); if (r && r.status === 200) { const q = r.clone(); e.waitUntil(c.put(req, q).then(() => c.keys()).then(ks => Promise.all(ks.filter(k => k.url !== req.url).map(k => c.delete(k)))).catch(() => {})); } return r; } catch (_) { return (await c.match(req, {ignoreSearch: true})) || Response.error(); }
    }));
    return;
  }
  /* la guía (PDF) pesa: se descarga la primera vez que se abre y queda guardada hasta la próxima versión */
  const gu = own && /\/(guia(?:-en)?\.pdf)$/.exec(url.pathname); if (gu) {
    e.respondWith(caches.open(VERSION).then(async c => (await c.match(gu[1])) || fetch(gu[1], {cache: 'no-cache'}).then(r => { if (r && r.status === 200) c.put(gu[1], r.clone()); return r; })));
    return;
  }
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(req, {ignoreSearch: own});
    const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    const r = await net;
    return r || (req.mode === 'navigate' ? c.match('index.html') : Response.error());
  }));
});

/* fin del descanso con la app escondida: la página deja el encargo y lo cancela al volver */
let DESC = 0;
self.addEventListener('message', e => {
  const m = e.data || {}; if (m.k !== 'descanso') return; const id = ++DESC, quita = () => self.registration.getNotifications({tag: 'nova-descanso'}).then(L => L.forEach(n => n.close())).catch(() => {});
  if (!m.fin) { e.waitUntil(quita()); return; }
  e.waitUntil(new Promise(ok => setTimeout(ok, Math.max(0, Math.min(m.fin - Date.now(), 290000)))).then(async () => {
    if (id !== DESC || Date.now() < m.fin - 1500) return; if (m.ya && (await self.registration.getNotifications({tag: 'nova-descanso'})).some(n => n.data && n.data.fin === m.fin)) return;
    return self.registration.showNotification(m.t || 'Descanso terminado', {body: m.b || '', icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', tag: 'nova-descanso', renotify: true, silent: !m.s && !m.v, ...(m.v ? {vibrate: [250, 120, 250, 120, 450]} : {}), data: {url: './#entreno', fin: m.fin}});
  }));
});

/* avisos: llegan por Firebase Cloud Messaging aunque la app esté cerrada */
self.addEventListener('push', e => {
  let p = {}; try { p = e.data ? e.data.json() : {}; } catch (_) { p = {}; }
  const d = p.data || p.notification || {};
  e.waitUntil(self.registration.showNotification(d.title || 'Novalift', {body: d.body || '', icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', tag: d.tag || 'nova', data: {url: d.url || './#nutricion'}}));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  if (e.notification.tag === 'nova-descanso') { e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(cs => { const c = cs.find(x => x.url.startsWith(self.registration.scope)); return c ? c.focus() : self.clients.openWindow(new URL('./#entreno', self.registration.scope).href); })); return; }
  const url = new URL((e.notification.data && e.notification.data.url) || './#nutricion', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(cs => {
    const c = cs.find(x => x.url.startsWith(self.registration.scope));
    if (c) { if ('navigate' in c) c.navigate(url).catch(() => {}); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
