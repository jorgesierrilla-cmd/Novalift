/* Novalift: funciona sin conexión. Cambia VERSION al subir una versión nueva. */
const VERSION = 'novalift-12-3';
const SHELL = ['./', 'index.html', 'app.js', 'data.js', 'config.js', 'manifest.webmanifest', 'm3d.js', 'm3d.bin', 'mini.webp', 'recetas.js', 'LICENCIAS.txt', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-180.png', 'icons/badge-96.png'];
/* lector de etiquetas y de códigos (archivos lector*): se guarda la primera vez que se usa y no se vuelve a descargar.
   Si cambias alguno de esos archivos, sube también el número de LECTOR. */
const LECTOR = 'novalift-lector-1';
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== LECTOR && k !== COMP).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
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
  if (own && /\/lector[^/]*$/.test(url.pathname)) {
    e.respondWith(caches.open(LECTOR).then(async c => (await c.match(req, {ignoreSearch: true})) || fetch(req).then(r => { if (r && r.status === 200) c.put(req, r.clone()); return r; })));
    return;
  }
  /* la guía (PDF) pesa: se descarga la primera vez que se abre y queda guardada hasta la próxima versión */
  if (own && url.pathname.endsWith('/guia.pdf')) {
    e.respondWith(caches.open(VERSION).then(async c => (await c.match('guia.pdf')) || fetch('guia.pdf', {cache: 'no-cache'}).then(r => { if (r && r.status === 200) c.put('guia.pdf', r.clone()); return r; })));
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

/* avisos: llegan por Firebase Cloud Messaging aunque la app esté cerrada */
self.addEventListener('push', e => {
  let p = {}; try { p = e.data ? e.data.json() : {}; } catch (_) { p = {}; }
  const d = p.data || p.notification || {};
  e.waitUntil(self.registration.showNotification(d.title || 'Novalift', {body: d.body || '', icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', tag: d.tag || 'nova', data: {url: d.url || './#nutricion'}}));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './#nutricion', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(cs => {
    const c = cs.find(x => x.url.startsWith(self.registration.scope));
    if (c) { if ('navigate' in c) c.navigate(url).catch(() => {}); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
