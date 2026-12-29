// Firebase hizmet hesabıyla Firestore okuma. Anahtar FIREBASE_SERVICE_ACCOUNT ortam değişkeninden gelir (GitHub Secrets); dosyaya ve günlüğe yazılmaz.
const crypto = require('crypto');
const b64 = x => Buffer.from(x).toString('base64url');
async function jeton() {
  let h; try { h = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || ''); } catch (e) { h = null; } // ayrıştırma hatasının metni anahtardan parça taşıyabilir: yazdırılmaz
  if (!h || !h.client_email || !h.private_key) throw new Error('FIREBASE_SERVICE_ACCOUNT gizli anahtarı tanımlı değil ya da bozuk.');
  const aud = 'https://oauth2.googleapis.com/token', t = Math.floor(Date.now() / 1000);
  const govde = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64(JSON.stringify({ iss: h.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud, iat: t, exp: t + 3600 }));
  let imza; try { imza = crypto.sign('RSA-SHA256', Buffer.from(govde), h.private_key).toString('base64url'); } catch (e) { throw new Error('Hizmet hesabı anahtarı okunamadı.'); }
  const r = await fetch(aud, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: govde + '.' + imza }).toString() });
  if (!r.ok) throw new Error('Hizmet hesabıyla oturum açılamadı: ' + r.status);
  return (await r.json()).access_token;
}
// Bildirim aboneleri, sayfa sayfa
async function* aboneler(projectId) {
  const t = await jeton(); let token = '';
  do {
    const r = await fetch(`https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/push?pageSize=300` + (token ? '&pageToken=' + token : ''), { headers: { Authorization: 'Bearer ' + t } });
    if (!r.ok) throw new Error('Abone listesi okunamadı: ' + r.status);
    const j = await r.json(); token = j.nextPageToken || '';
    yield j.documents || [];
  } while (token);
}
module.exports = { jeton, aboneler };
