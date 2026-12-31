// APK'nın yönetici girişini gerçek Android'de (öykünücü) dener: düğme → Chrome → giriş sayfası → uygulamaya dönüş.
// Ağ kapalıdır: gerçek Google'a ve Firebase'e istek gitmez, Google'ın düğmesi ve sunucu yanıtları taklittir. Kullanım: node scripts/emulator_giris.js APK
const { _android } = require('playwright'), { execSync } = require('child_process'), http = require('http'), fs = require('fs'), path = require('path');
const PK = 'com.toluhan80.sigaavi', APK = process.argv[2], KOK = path.resolve(__dirname, '../..'), Y = process.env.Y || 'cikti'; fs.mkdirSync(Y, { recursive: true });
const adb = c => { try { return execSync('adb ' + c, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 60000 }); } catch (e) { return 'HATA ' + (e.stdout || '') + (e.stderr || ''); } }, bek = ms => new Promise(r => setTimeout(r, ms));
let kal = 0; const ok = (a, o, x) => { if (!o) kal++; console.log((o ? 'GEÇTİ  ' : 'KALDI  ') + a + (o || x === undefined ? '' : '  ' + String(x).slice(0, 400))); };
const on = () => (adb('shell dumpsys activity activities').match(/(?:topResumedActivity|mResumedActivity|ResumedActivity)[^\n]*/) || [''])[0];
const kadar = async (f, ms) => { const t = Date.now(); let v; while (!(v = await f()) && Date.now() - t < ms) await bek(500); return v; };
const srv = http.createServer((q, r) => { r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); r.end(fs.readFileSync(path.join(KOK, 'mobil-giris.html'))); }).listen(8123);
const foto = n => { try { execSync('adb exec-out screencap -p > ' + Y + '/' + n + '.png', { timeout: 15000 }); } catch (x) {} };
setTimeout(() => { console.log('ZAMAN DOLDU, öndeki:', on()); foto('hata'); process.exit(1); }, 7 * 60e3);
(async () => {
  console.log(adb('install -r -g ' + APK).trim().split('\n').pop()); adb('reverse tcp:8123 tcp:8123'); adb('shell svc wifi disable'); adb('shell svc data disable');
  const [d] = await _android.devices(); d.setDefaultTimeout(60000); console.log('Android', adb('shell getprop ro.build.version.release').trim(), 'Chrome', (adb('shell dumpsys package com.android.chrome').match(/versionName=(\S+)/) || [])[1], 'WebView', (adb('shell dumpsys webviewupdate').match(/Current WebView package[^\n]*/) || [])[0]);
  const uyg = async () => { const w = await d.webView({ pkg: PK }); const p = await w.page(); await p.waitForFunction(() => !!document.getElementById('g-admin') || !!document.getElementById('g-google'), null, { timeout: 60000 }); return p; };
  const basla = () => adb('shell am start -W -n ' + PK + '/.MainActivity');
  const taklit = p => p.evaluate(() => { window.__giden = []; window.fetch = async (u, o) => { u = String(u && u.url || u); window.__giden.push(u.split('?')[0] + ' ' + (/signInWithIdp/.test(u) ? decodeURIComponent(JSON.parse(o.body).postBody) : '')); const j = /signInWithIdp/.test(u) ? { idToken: 'fb', refreshToken: 'r', expiresIn: '3600' } : /owners\?/.test(u) ? {} : null; return new Response(JSON.stringify(j || {}), { status: j ? 200 : 404 }); }; });
  // Chrome'un ilk açılış soruları çıkmasın
  adb("shell \"echo 'chrome --disable-fre --no-default-browser-check --no-first-run' > /data/local/tmp/chrome-command-line\""); adb('shell am set-debug-app --persistent com.android.chrome');
  basla(); let p = await uyg(); await bek(2500);
  const dugme = async () => { await p.evaluate(() => { const g = document.getElementById('g-admin'); if (g) g.click(); }); await p.waitForFunction(() => { const b = document.getElementById('g-tar'); return b && !b.disabled; }); };
  await dugme(); await bek(1200); foto('1-uygulama'); ok('uygulamada "Google ile giriş yap" düğmesi çıkar', true);
  await p.evaluate(() => document.getElementById('g-tar').click()); const chrome = await kadar(() => /chrome/.test(on()), 15000);
  const D = adb('shell dumpsys activity activities'), adres = (D.match(/https:\/\/toluhan80\.github\.io\/sigaav\/mobil-giris\.html\?v=1&k=[\w-]{87}/) || adb('logcat -d').match(/https:\/\/toluhan80\.github\.io\/sigaav\/mobil-giris\.html\?v=1&k=[\w-]{87}/) || [''])[0];
  ok('düğme telefonun tarayıcısını doğru adresle açar', chrome && adres, on() + ' | ' + adres); foto('2-tarayici');
  const sayfadan = async k => { // tarayıcıdaki giriş sayfası (taklit Google düğmesiyle), sonunda gerçek dokunuşla uygulamaya dönüş
    const c = await d.launchBrowser(); await c.route(/gsi\/client/, r => r.fulfill({ contentType: 'text/javascript', body: "window.google={accounts:{id:{initialize:o=>{window.__cb=o.callback},renderButton:e=>{e.innerHTML='<button id=gs style=\"padding:14px\">Google (taklit)</button>';e.firstChild.onclick=()=>window.__cb({credential:'BELGE.abc.ç'})}}}}" }));
    const g = c.pages()[0] || await c.newPage(); await g.goto('http://localhost:8123/mobil-giris.html?v=1&k=' + k); await g.locator('#gs').click(); await g.locator('#don').waitFor({ state: 'visible' }); foto('3-sayfa'); await g.locator('#don').click({ noWaitAfter: true }).catch(e => console.log('dokunuş:', String(e.message).split('\n')[0])); return c; };
  const k = (adres.match(/k=([\w-]{87})/) || [])[1] || ''; await taklit(p); let c = await sayfadan(k);
  ok('"Uygulamaya dön" uygulamayı öne getirir', await kadar(() => on().includes(PK), 15000), on());
  ok('giriş tamamlanır, yönetici paneli açılır', await kadar(() => p.evaluate(() => sessionStorage.getItem('siga_role') === 'admin' && !!document.getElementById('siga-panel')).catch(() => false), 15000), await p.evaluate(() => JSON.stringify(window.__giden) + (document.getElementById('g-err') || {}).textContent).catch(e => e.message));
  ok('Google belgesi uygulamaya eksiksiz ulaşır', /BELGE\.abc\.ç/.test(await p.evaluate(() => window.__giden.join()).catch(() => ''))); await bek(1500); foto('4-panel'); await Promise.race([c.close().catch(() => {}), bek(6000)]);
  // Android uygulamayı arada kapatırsa
  adb('shell pm clear ' + PK); basla(); await bek(1500); p = await uyg(); await bek(1500); await dugme(); await p.evaluate(() => document.getElementById('g-tar').click()); await kadar(() => /chrome/.test(on()), 15000);
  const k2 = (adb('shell dumpsys activity activities').match(/mobil-giris\.html\?v=1&k=([\w-]{87})/) || [])[1] || ''; await bek(9000); adb('shell am force-stop ' + PK); ok('uygulama arada kapatıldı', !/\d/.test(adb('shell pidof ' + PK)), adb('shell pidof ' + PK)); c = await sayfadan(k2 || k);
  await kadar(() => on().includes(PK), 15000); p = await uyg(); const son = await kadar(() => p.evaluate(() => { const e = document.getElementById('g-err'); return !!document.getElementById('g-tar') && e ? e.textContent.trim() || '' : ''; }).catch(() => ''), 25000);
  ok('uygulama yeniden açılınca giriş kaldığı yerden sürer (ağ kapalı olduğundan sunucuda durur)', !!son && !/tamamlanamadı\. Yeniden|süresi doldu/.test(son), son); foto('5-yeniden'); console.log('son ileti:', son);
  console.log(kal ? kal + ' KALDI' : 'HEPSİ GEÇTİ'); process.exit(kal ? 1 : 0);
})().catch(async e => { console.log('ÇÖKTÜ', e.stack || e); foto('hata'); process.exit(1); });
