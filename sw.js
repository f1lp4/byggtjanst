// Byggtjänst offline: sparar programmets filer i webbläsaren så att det startar utan nät (installera via "Lägg till på hemskärmen" / "Installera app").
// Egna filer: nätet först (nyaste versionen), cachen om nätet saknas. Projekten ligger kvar i webbläsarens lagring på varje enhet.
const C = 'byggtjanst-202701011200';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-256.png', 'icon-512.png', 'icon-maskable-512.png',
  'lib/three.min.js', 'lib/OrbitControls.js', 'lib/pdf.min.js', 'lib/pdf.worker.min.js', 'lib/kok-data.js', 'lib/kok.js', 'lib/detalj3d.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return; // externt (t.ex. kartor, IKEA-länkar) går alltid via nätet
  e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(u.pathname, cp)); } return res; })
    .catch(() => caches.match(u.pathname, {ignoreSearch: true}).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
