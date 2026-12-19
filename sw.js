// Sîga Avı — çevrimdışı önbellek (ağ öncelikli; internet kesilirse son görülen sürüm açılır)
// v2: adres sonundaki ?v=... gibi ekler önbellekte ayrı kopya oluşturmaz (önbellek şişmesi düzeltildi).
const CACHE = 'siga-avi-v2';
const OK_HOSTS = ['cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));

// Aynı sitedeki dosyalar için anahtar: sorgu eki olmadan adres (index.html?v=123 → index.html)
function keyFor(req) {
  const u = new URL(req.url);
  if (u.origin === self.location.origin) { u.search = ''; u.hash = ''; return u.href; }
  return req.url;
}

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== self.location.origin && OK_HOSTS.indexOf(u.hostname) < 0) return;
  const key = keyFor(r);
  e.respondWith(
    fetch(r).then(res => {
      if (res && (res.ok || res.type === 'opaque')) {
        const c = res.clone();
        caches.open(CACHE).then(ch => ch.put(key, c)).catch(() => {});
      }
      return res;
    }).catch(async () => {
      const ch = await caches.open(CACHE);
      const hit = await ch.match(key);
      if (hit) return hit;
      if (r.mode === 'navigate') {
        const base = new URL('./', self.location.href).href;
        const nav = (await ch.match(base)) || (await ch.match(base + 'index.html'));
        if (nav) return nav;
      }
      return Response.error();
    })
  );
});
