/* AK Quality service worker: makes the app installable and opens instantly.
   App files: network first, revalidated every time (so updates arrive), cached copy when offline.
   Libraries and fonts from CDNs: cached after first use.
   Microsoft sign-in, Graph and SharePoint are never cached. */
const V = 'akq-v4';
const SHELL = ['./', './index.html', './checklists.js', './msal-browser.min.js', './config.js', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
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
      if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(V).then(x => x.put(req, c)); }
      return r;
    })));
  }
});
