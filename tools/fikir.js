// Fikri uygulamaya eklenen öğrencinin telefonuna bildirim gönderir (.github/workflows/fikir.yml 15 dakikada bir çalıştırır).
// Kaynak: herkese açık config/katki belgesi (u: { mesajId: zaman }). mesajId = <sıralama kimliği>_<zaman>. Günlüğe ad ya da kimlik yazılmaz.
const fs = require('fs'), cp = require('child_process');
const pickNew = (u, since, until) => [...new Set(Object.entries(u || {}).filter(([, v]) => { const t = Date.parse(v.timestampValue || ''); return t > since && t <= until; }).map(([id]) => id.slice(0, id.lastIndexOf('_'))))];
module.exports = { pickNew };
if (require.main === module) (async () => {
  const html = fs.readFileSync('index.html', 'utf8'), pick = re => (re.exec(html) || [])[1];
  const PUB = pick(/const PUSH_PUB = '([^']+)'/), KEY = pick(/const SIGA_FB = \{ apiKey: '([^']+)'/), PID = pick(/projectId: '([^']+)'/);
  const base = `https://firestore.googleapis.com/v1/projects/${PID}/databases/(default)/documents/`;
  const gh = p => fetch(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}/actions/${p}`, { headers: { Authorization: 'Bearer ' + process.env.GH_TOKEN, Accept: 'application/vnd.github+json' } }).then(r => { if (!r.ok) throw new Error('GitHub ' + r.status); return r.json(); });
  // aralık: son başarılı çalışmanın başlangıcı → bu çalışmanın başlangıcı; kimse atlanmaz, kimseye iki kez gitmez
  const until = Date.parse((await gh('runs/' + process.env.GITHUB_RUN_ID)).run_started_at);
  const last = ((await gh('workflows/fikir.yml/runs?status=success&per_page=1')).workflow_runs || [])[0];
  const since = last ? Date.parse(last.run_started_at) : until - 3600e3;
  const r = await fetch(base + 'config/katki?key=' + KEY);
  if (r.status === 404 || r.status === 403) return console.log('Katkı belgesi yok ya da kurallar eski:', r.status);
  if (!r.ok) throw new Error('Katkı belgesi okunamadı: ' + r.status);
  const ids = pickNew((((await r.json()).fields || {}).u || { mapValue: {} }).mapValue.fields, since, until);
  if (!ids.length) return console.log('Yeni haber yok.');
  if (!process.env.VAPID_PRIVATE) throw new Error('VAPID_PRIVATE tanımlı değil');
  cp.execFileSync('npm', ['install', '--no-save', 'web-push@3.6.7'], { stdio: 'ignore' });
  const webpush = require('web-push'); webpush.setVapidDetails('https://toluhan80.github.io/sigaav/', PUB, process.env.VAPID_PRIVATE.trim());
  const msg = JSON.stringify({ tag: 'fikir', title: 'Fikrin uygulamaya eklendi 🚀', body: 'Uygulama senin geri bildirimine göre güncellendi. Teşekkürler!' });
  let token = '', ok = 0, bad = 0;
  do {
    const q = await fetch(base + 'push?key=' + KEY + '&pageSize=300' + (token ? '&pageToken=' + token : '')); if (!q.ok) throw new Error('Abone listesi okunamadı: ' + q.status);
    const j = await q.json(); token = j.nextPageToken || '';
    for (const d of j.documents || []) {
      const s = k => ((d.fields || {})[k] || {}).stringValue || ''; if (!ids.includes(s('s'))) continue;
      try { await webpush.sendNotification({ endpoint: s('e'), keys: { p256dh: s('k'), auth: s('a') } }, msg, { TTL: 2419200, topic: 'fikir', urgency: 'high' }); ok++; } catch (e) { bad++; }
    }
  } while (token);
  console.log(`${ids.length} kişi, ${ok} telefona gönderildi, ${bad} gönderilemedi.`);
})().catch(e => { console.error(e.message); process.exit(1); });
