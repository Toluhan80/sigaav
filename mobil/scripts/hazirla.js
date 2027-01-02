#!/usr/bin/env node
// Ana depoyu değiştirmeden mobil/www/ paketini üretir.
// Kullanım: node scripts/hazirla.js [--ultra]
const fs = require('fs');
const path = require('path');

const MOBIL = path.resolve(__dirname, '..');
const ROOT = path.resolve(MOBIL, '..');
const WWW = path.join(MOBIL, 'www');
const ULTRA = process.argv.includes('--ultra');

function kopyala(kaynak, hedef, skipDir) {
  if (!fs.existsSync(kaynak)) return;
  const st = fs.statSync(kaynak);
  if (st.isDirectory()) {
    const ad = path.basename(kaynak);
    if (skipDir && skipDir(kaynak, ad)) return;
    fs.mkdirSync(hedef, { recursive: true });
    for (const e of fs.readdirSync(kaynak)) {
      kopyala(path.join(kaynak, e), path.join(hedef, e), skipDir);
    }
    return;
  }
  fs.mkdirSync(path.dirname(hedef), { recursive: true });
  fs.copyFileSync(kaynak, hedef);
}

function boyut(dir) {
  let bytes = 0, files = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      const r = boyut(p);
      bytes += r.bytes;
      files += r.files;
    } else {
      bytes += fs.statSync(p).size;
      files++;
    }
  }
  return { bytes, files };
}

fs.rmSync(WWW, { recursive: true, force: true });
fs.mkdirSync(WWW, { recursive: true });

// 1) Statik varlıklar (dunya/ultra ve dunya/img/k3 yalnız --ultra ile dahil edilir)
kopyala(path.join(ROOT, 'manifest.webmanifest'), path.join(WWW, 'manifest.webmanifest'));
kopyala(path.join(ROOT, 'tablolar'), path.join(WWW, 'tablolar'));
kopyala(path.join(ROOT, 'dunya'), path.join(WWW, 'dunya'), (full) => {
  if (!ULTRA && (full === path.join(ROOT, 'dunya', 'ultra') || full === path.join(ROOT, 'dunya', 'img', 'k3'))) return true;
  return false;
});

// 2) Yerel köprü betiği
kopyala(path.join(MOBIL, 'src', 'mobil-kopru.js'), path.join(WWW, 'mobil-kopru.js'));

// 3) index.html kopyası: kök dosya değişmez; yalnız mobil kopyada SW kapatılır ve köprü eklenir
let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const ver = (/const APP_VERSION = '([^']+)'/.exec(html) || [])[1] || '?';

const swHedef = "navigator.serviceWorker.register('sw.js')";
if (!html.includes(swHedef)) {
  console.error('Uyarı: sw.js kayıt satırı bulunamadı.');
  process.exit(1);
}
html = html.replace(
  swHedef,
  'Promise.resolve({ installing: null, addEventListener: function () {}, update: function () { return Promise.resolve(); } })'
);

const bodyIdx = html.lastIndexOf('</body>');
if (bodyIdx === -1) {
  console.error('Uyarı: </body> etiketi bulunamadı.');
  process.exit(1);
}
html = html.slice(0, bodyIdx) + `<script>window.__mobilUltra=${ULTRA ? 'true' : 'false'};</script>\n<script src="mobil-kopru.js"></script>\n` + html.slice(bodyIdx);

fs.writeFileSync(path.join(WWW, 'index.html'), html, 'utf8');

// 4) Eski bir Service Worker kalmışsa kendi kaydını silen boş sw.js
fs.writeFileSync(
  path.join(WWW, 'sw.js'),
  "self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.map(k=>caches.delete(k)))).then(()=>self.registration.unregister())));\n",
  'utf8'
);

const stat = boyut(WWW);
const mb = (stat.bytes / (1024 * 1024)).toFixed(2);
console.log(`mobil/www hazır • Sürüm: ${ver} • ${stat.files} dosya • ${mb} MB • ultra: ${ULTRA ? 'evet' : 'hayır'}`);
