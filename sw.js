/* Novalift: funciona sin conexión. Cambia VERSION al subir una versión nueva. */
const VERSION = 'novalift-7';
/* animaciones grabadas: se guardan al instalar para verlas sin conexión (si alguna falla, la app la dibuja) */
const ANIM = ["anim/abd.mp4", "anim/abk.mp4", "anim/adu.mp4", "anim/apm.mp4", "anim/bic.mp4", "anim/bul.mp4", "anim/cba.mp4", "anim/cby.mp4", "anim/cbz.mp4", "anim/cci.mp4", "anim/ccu.mp4", "anim/cfs.mp4", "anim/cft.mp4", "anim/cma.mp4", "anim/cmb.mp4", "anim/cmi.mp4", "anim/cmt.mp4", "anim/cpl.mp4", "anim/cpo.mp4", "anim/cpr.mp4", "anim/crm.mp4", "anim/crp.mp4", "anim/doa.mp4", "anim/dom.mp4", "anim/dpo.mp4", "anim/elc.mp4", "anim/eli.mp4", "anim/elm.mp4", "anim/elp.mp4", "anim/elq.mp4", "anim/enc.mp4", "anim/esc.mp4", "anim/ext.mp4", "anim/fon.mp4", "anim/fpu.mp4", "anim/gmq.mp4", "anim/gob.mp4", "anim/gpi.mp4", "anim/gpr.mp4", "anim/gse.mp4", "anim/hac.mp4", "anim/hip.mp4", "anim/htb.mp4", "anim/htm.mp4", "anim/jae.mp4", "anim/jal.mp4", "anim/jmu.mp4", "anim/kap.mp4", "anim/kas.mp4", "anim/kbc.mp4", "anim/kbh.mp4", "anim/kbp.mp4", "anim/kbu.mp4", "anim/kco.mp4", "anim/kcr.mp4", "anim/kcz.mp4", "anim/kde.mp4", "anim/kdf.mp4", "anim/kdg.mp4", "anim/kdn.mp4", "anim/kds.mp4", "anim/kdx.mp4", "anim/kf1.mp4", "anim/kfa.mp4", "anim/kfe.mp4", "anim/kfi.mp4", "anim/kfk.mp4", "anim/kfl.mp4", "anim/kfp.mp4", "anim/kfr.mp4", "anim/kft.mp4", "anim/kfx.mp4", "anim/kgp.mp4", "anim/khh.mp4", "anim/khp.mp4", "anim/klf.mp4", "anim/kls.mp4", "anim/klt.mp4", "anim/kmt.mp4", "anim/kmu.mp4", "anim/kns.mp4", "anim/kpc.mp4", "anim/kpg.mp4", "anim/kpi.mp4", "anim/kpl.mp4", "anim/kpn.mp4", "anim/kps.mp4", "anim/krt.mp4", "anim/ksj.mp4", "anim/ksq.mp4", "anim/ktp.mp4", "anim/kzb.mp4", "anim/pb.mp4", "anim/pbi.mp4", "anim/pbm.mp4", "anim/pce.mp4", "anim/pdm.mp4", "anim/pec.mp4", "anim/pen.mp4", "anim/pfm.mp4", "anim/pfr.mp4", "anim/pgl.mp4", "anim/phm.mp4", "anim/phq.mp4", "anim/pic.mp4", "anim/pim.mp4", "anim/pla.mp4", "anim/pmi.mp4", "anim/pmp.mp4", "anim/pmr.mp4", "anim/pmu.mp4", "anim/ppm.mp4", "anim/pre.mp4", "anim/prh.mp4", "anim/pul.mp4", "anim/rab.mp4", "anim/ral.mp4", "anim/rba.mp4", "anim/rem.mp4", "anim/rma.mp4", "anim/rmu.mp4", "anim/rpo.mp4", "anim/rsp.mp4", "anim/rtb.mp4", "anim/sen.mp4", "anim/ski.mp4", "anim/smp.mp4", "anim/tba.mp4", "anim/tcu.mp4", "anim/teu.mp4", "anim/tex.mp4", "anim/tfm.mp4", "anim/tka.mp4", "anim/tov.mp4", "anim/w_armc.mp4", "anim/w_armsw.mp4", "anim/w_bridge.mp4", "anim/w_bwsq.mp4", "anim/w_calf.mp4", "anim/w_catcow.mp4", "anim/w_deadbug.mp4", "anim/w_gm.mp4", "anim/w_incpu.mp4", "anim/w_jj.mp4", "anim/w_knees.mp4", "anim/w_legsw.mp4", "anim/w_lunge.mp4", "anim/w_plank.mp4", "anim/w_scappull.mp4", "anim/w_scappush.mp4", "anim/w_thor.mp4", "anim/w_wrist.mp4", "anim/w_yt.mp4", "anim/zan.mp4"];
const SHELL = ['./', 'index.html', 'app.js', 'data.js', 'config.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-180.png', 'icons/badge-96.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL).then(() => Promise.all(ANIM.map(u => c.add(u).catch(() => {}))))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.hostname.endsWith('openfoodfacts.org')) return;
  const own = url.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname) || (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/'));
  if (!own && !font) return;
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
