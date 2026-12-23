// Yeni sürüm yayınlanınca abone telefonlara bildirim gönderir (.github/workflows/bildirim.yml çalıştırır).
const fs = require('fs'), cp = require('child_process'), webpush = require('web-push');
const html = fs.readFileSync('index.html', 'utf8');
const ver = s => (/const APP_VERSION = '([^']+)'/.exec(s) || [])[1];
const pick = re => (re.exec(html) || [])[1];
const V = ver(html), PUB = pick(/const PUSH_PUB = '([^']+)'/), KEY = pick(/const SIGA_FB = \{ apiKey: '([^']+)'/), PID = pick(/projectId: '([^']+)'/);
const SITE = 'https://toluhan80.github.io/sigaav/';
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const before = process.env.BEFORE || '', force = process.env.FORCE === '1';
  if (!force && /^[0-9a-f]{40}$/.test(before) && !/^0+$/.test(before)) {
    let old = ''; try { old = cp.execFileSync('git', ['show', before + ':index.html'], { encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (e) {}
    if (old && ver(old) === V) return console.log('Sürüm değişmemiş, bildirim yok.');
  }
  if (!process.env.VAPID_PRIVATE) return console.log('::warning::VAPID_PRIVATE gizli anahtarı tanımlı değil; bildirim gönderilmedi.');
  webpush.setVapidDetails(SITE, PUB, process.env.VAPID_PRIVATE.trim());
  // yeni sürüm gerçekten yayına girene kadar bekle
  for (let i = 0; i < 40; i++) {
    const t = await fetch(SITE + 'index.html?t=' + Date.now(), { cache: 'no-store' }).then(r => r.text()).catch(() => '');
    if (ver(t) === V) break;
    if (i === 39) throw new Error('Yeni sürüm yayında görünmüyor');
    await wait(15000);
  }
  const m = /const CHANGELOG = \[\s*\{ v: '[^']*', d: '[^']*', t: '([^']*)'/.exec(html);
  const msg = JSON.stringify({ title: 'Sîga Avı güncellendi 🎉', body: (m ? m[1] : 'Yeni sürüm') + ' — açıp bak!' });
  let token = '', n = 0, ok = 0, gone = 0;
  do {
    const r = await fetch(`https://firestore.googleapis.com/v1/projects/${PID}/databases/(default)/documents/push?key=${KEY}&pageSize=300` + (token ? '&pageToken=' + token : ''));
    if (!r.ok) throw new Error('Abone listesi okunamadı (Firestore kuralları güncel mi?): ' + r.status);
    const j = await r.json(); token = j.nextPageToken || '';
    await Promise.all((j.documents || []).map(async d => {
      const f = d.fields || {}, s = k => (f[k] || {}).stringValue || ''; n++;
      try { await webpush.sendNotification({ endpoint: s('e'), keys: { p256dh: s('k'), auth: s('a') } }, msg, { TTL: 2419200, topic: 'surum', urgency: 'high' }); ok++; }
      catch (e) { if (e.statusCode === 404 || e.statusCode === 410) gone++; else console.log('gönderilemedi', e.statusCode || e.message); }
    }));
  } while (token);
  console.log(`Sürüm ${V}: ${n} abone, ${ok} gönderildi, ${gone} geçersiz.`);
})().catch(e => { console.error(e.message); process.exit(1); });
