// Sîga Avı — çevrimdışı önbellek (Service Worker v4)
//  • Uygulama dosyaları (aynı site): AĞ ÖNCELİKLİ — her açılışta en güncel sürüm; internet yoksa son görülen sürüm.
//    Sayfa: kayıtlı kopya BEKLEMEDEN açılır; yenisi arkada iner (sonraki açılışta ya da "Güncelle" ile gelir).
//    "Güncelle" (?v=...) ağı bekler ve güncel görsel/seslerin inmesi için medya önbelleğini tazeler.
//  • Google Fonts: ÖNBELLEK ÖNCELİKLİ — yazı tipleri değişmez; bir kez inince internetsiz de Arapça doğru görünür.
//  • CDN kütüphaneleri (Tailwind, PeerJS, QR): AĞ ÖNCELİKLİ, internet yoksa önbellekteki kopya.
//  • Adres sonundaki ?v=... gibi ekler önbellekte ayrı kopya oluşturmaz.
const SHELL = 'siga-avi-v4';
const FONTS = 'siga-avi-fonts-v1';
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
const CDN_HOSTS = ['cdn.tailwindcss.com', 'unpkg.com', 'cdn.jsdelivr.net', 'cdnjs.cloudflare.com'];
const KEEP = [SHELL, FONTS];

self.addEventListener('install', e => {
  self.skipWaiting();
  // uygulama kabuğunu önceden indir (başarısız olursa sorun değil; ilk açılışta zaten önbelleğe girer)
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(['./', './manifest.webmanifest']).catch(() => {})));
});
self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(ks => Promise.all(ks.filter(k => KEEP.indexOf(k) < 0).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));
self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

function keyFor(req) {
  const u = new URL(req.url);
  if (u.origin === self.location.origin) { u.search = ''; u.hash = ''; return u.href; }
  return req.url;
}
const storable = res => res && (res.ok || res.type === 'opaque');

function networkFirst(r, cacheName) {
  const key = keyFor(r);
  return fetch(r).then(res => {
    if (r.mode === 'navigate' && res.status >= 500) throw new Error('sunucu ' + res.status); // site geçici arızalıysa son görülen sürüm açılır
    if (storable(res)) { const c = res.clone(); caches.open(cacheName).then(ch => ch.put(key, c)).catch(() => {}); }
    return res;
  }).catch(async () => {
    const ch = await caches.open(cacheName);
    const hit = await ch.match(key);
    if (hit) return hit;
    if (r.mode === 'navigate') {
      const base = new URL('./', self.location.href).href;
      const nav = (await ch.match(base)) || (await ch.match(base + 'index.html'));
      if (nav) return nav;
    }
    return Response.error();
  });
}
async function medyaTemizle(ch) {
  const ks = await ch.keys();
  await Promise.all(ks.filter(k => /\/dunya\/.+\.(webp|mp3)(\?|$)/.test(k.url)).map(k => ch.delete(k)));
}
// Sayfa açılışı: ağ ile süre yarışır. Kayıtlı kopya yoksa (ilk ziyaret) süre sınırı yoktur.
const NAV_MS = 3000;
async function navigate(e) {
  const r = e.request, ch = await caches.open(SHELL), base = new URL('./', self.location.href).href;
  const hit = (await ch.match(keyFor(r))) || (await ch.match(base)) || (await ch.match(base + 'index.html'));
  if (!hit) return networkFirst(r, SHELL);
  const hasV = new URL(r.url).searchParams.has('v');
  const net = fetch(r).then(async res => {
    if (res.status >= 500) throw new Error('sunucu ' + res.status); // site geçici arızalıysa son görülen sürüm açılır
    const copy = res.clone(), body = await res.clone().arrayBuffer(); // yarım inen sayfa açılmasın: gövdenin tamamı beklenir
    if (storable(res) && body.byteLength) {
      await ch.put(keyFor(r), copy).catch(() => {});
      if (hasV) await medyaTemizle(ch).catch(() => {});
    }
    return res;
  });
  e.waitUntil(net.catch(() => {})); // süre dolsa da indirme sürer, kopya yenilenir
  if (!hasV) return hit; // uygulama beklemeden açılır
  let t; const late = new Promise(ok => { t = setTimeout(ok, NAV_MS, hit); });
  return Promise.race([net.catch(() => hit), late]).finally(() => clearTimeout(t));
}
// Sürüm ekli dosya hiç değişmez: kayıttaysa ağ beklenmez; yeni sürümü inince eskisi silinir.
async function surumlu(r) {
  const ch = await caches.open(SHELL), hit = await ch.match(r.url);
  if (hit) return hit;
  try {
    const res = await fetch(r);
    if (res.ok) { const c = res.clone(); ch.keys(r.url, { ignoreSearch: true }).then(ks => Promise.all(ks.map(k => ch.delete(k)))).then(() => ch.put(r.url, c)).catch(() => {}); }
    return res;
  } catch (e) { return (await ch.match(r.url, { ignoreSearch: true })) || Response.error(); }
}
async function cacheFirst(r, cacheName) {
  const ch = await caches.open(cacheName);
  const hit = await ch.match(r.url);
  if (hit) return hit;
  try {
    const res = await fetch(r);
    if (storable(res)) ch.put(r.url, res.clone()).catch(() => {});
    return res;
  } catch (e) { return Response.error(); }
}

// Dünya resimleri ve sesleri: kayıtlı kopya hemen gösterilir, günde bir arkada yenilenir. İnternetsiz de açılır, öğrencinin paketini az harcar.
const RESIM_MS = 864e5;
async function resim(e) {
  const r = e.request, ch = await caches.open(SHELL), key = keyFor(r), hit = await ch.match(key); if (!hit) return networkFirst(r, SHELL);
  const t = Date.parse(hit.headers.get('date') || '') || 0; if (Date.now() - t > RESIM_MS) e.waitUntil(networkFirst(new Request(r.url, { cache: 'no-cache' }), SHELL).catch(() => {}));
  return hit;
}

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === self.location.origin && /\/(mobil-giris\.html|mobil-surum\.json)$/.test(u.pathname)) return; // APK'nın yönetici girişi ve sürüm bilgisi: hep ağdan, kayıtlı dosyayla karışmaz
  if (u.origin === self.location.origin && r.mode === 'navigate') return e.respondWith(navigate(e));
  if (u.origin === self.location.origin && /\/dunya\/.+\.(webp|woff2|mp3)$/.test(u.pathname)) return e.respondWith(resim(e));
  if (u.origin === self.location.origin && /\/dunya\/.+\.(js|css)$/.test(u.pathname) && u.searchParams.has('v')) return e.respondWith(surumlu(r));
  if (u.origin === self.location.origin) return e.respondWith(networkFirst(r, SHELL));
  if (FONT_HOSTS.indexOf(u.hostname) >= 0) return e.respondWith(cacheFirst(r, FONTS));
  if (CDN_HOSTS.indexOf(u.hostname) >= 0) return e.respondWith(networkFirst(r, SHELL));
  // diğer her şey (PeerJS sinyal sunucusu, Firebase, Google girişi) doğrudan ağa gider
});

// ---- güncelleme bildirimi: uygulama kapalıyken de gelir ----
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch (x) {}
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const vis = cs.filter(c => c.visibilityState === 'visible');
    if (vis.length) { if (d.tag === 'fikir') vis.forEach(c => c.postMessage({ t: 'fikir' })); return; } // uygulama açıkken "Güncelle" şeridi ya da pencere zaten çıkar
    return self.registration.showNotification(d.title || 'Sîga Avı güncellendi', { body: d.body || 'Yeni sürüm yayında.', tag: d.tag || 'surum', renotify: false });
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => x.url.startsWith(self.registration.scope));
    return c ? c.focus() : self.clients.openWindow(self.registration.scope);
  }));
});
