/* AK Quality service worker: makes the app installable and opens instantly.
   App files: network first, revalidated every time (so updates arrive), cached copy when offline.
   Libraries (3D, Excel, PDF) and fonts: downloaded once into their own cache, so the app works offline.
   Microsoft sign-in, Graph and SharePoint are never cached. */
const V = 'akq-v14', LIB = 'akq-lib-v1';
const LIBS = ['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
  'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js',
  'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
  'https://fonts.googleapis.com/css2?family=Inter:wght@300..750&family=Outfit:wght@200..700&family=IBM+Plex+Mono:wght@400;500;600&display=swap'];
const SHELL = ['./', './index.html', './checklists.js', './msal-browser.min.js', './config.js', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(Promise.all([
    caches.open(V).then(c => c.addAll(SHELL)),
    // libraries: best effort, one failing does not stop the install
    caches.open(LIB).then(c => Promise.all(LIBS.map(u => c.match(u).then(h => h || c.add(u)).catch(() => {}))))
  ]).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== LIB).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (/\.apk(\?|$)/i.test(e.request.url)) return;  // the Android app file is never cached
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (/(^|\.)(graph\.microsoft\.com|login\.microsoftonline\.com|login\.live\.com|sharepoint\.com|sharepointonline\.com)$/.test(u.hostname)) return;
  if (u.origin === self.location.origin) {
    // always ask the server (bypass the browser's 10-minute GitHub Pages cache) so a new version arrives on the next open
    e.respondWith(fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }).then(r => {
      if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(req, c)); }
      return r;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
    return;
  }
  if (/(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|alcdn\.msauth\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(LIB).then(x => x.put(req, c)); }
      return r;
    })));
  }
});
