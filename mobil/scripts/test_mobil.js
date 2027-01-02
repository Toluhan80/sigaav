// mobil/www/ paketini gerçek Firebase'e dokunmadan doğrular:
// 1) Açılış, APP_VERSION, WebGL2 sahne, __mobil köprüsü ve SW kapalı kontrolü
// 2) Temiz depolama ile öğrenci kodu buluttan geri yükleme akışı (sahte Firestore yanıtları)
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { chromium } = require('playwright');

const WWW = path.resolve(__dirname, '../www');
const ROOT_HTML = fs.readFileSync(path.resolve(__dirname, '../../index.html'), 'utf8');
const EXPECTED_VER = (/const APP_VERSION = '([^']+)'/.exec(ROOT_HTML) || [])[1];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.mp3': 'audio/mpeg',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json'
};

function startServer() {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      const full = path.join(WWW, rel);
      if (!full.startsWith(WWW) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        res.writeHead(404);
        return res.end('Not found');
      }
      const ext = path.extname(full).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(full).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

let fails = 0;
const ok = (name, cond, extra) => {
  console.log((cond ? '  ✓ ' : '  ✗ ') + name + (cond ? '' : ' ' + (extra || '')));
  if (!cond) fails++;
};

(async () => {
  const server = await startServer();
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/`;
  const browser = await chromium.launch({
    headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--no-sandbox']
  });

  try {
    console.log('1) Mobil paket açılışı ve WebGL2 kontrolü');
    const ctx1 = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
    const p1 = await ctx1.newPage();
    const errs1 = [];
    const notFound1 = [];
    p1.on('pageerror', e => errs1.push(e.message));
    p1.on('response', res => {
      if (res.url().startsWith(baseUrl) && res.status() === 404) notFound1.push(res.url());
    });
    await p1.route('**/*', r => {
      const u = r.request().url();
      if (u.startsWith(baseUrl) || u.startsWith('data:') || u.startsWith('blob:')) return r.continue();
      return r.abort();
    });
    await p1.addInitScript(() => {
      localStorage.setItem('siga_avi_ogrenci_kodu', JSON.stringify('TEST-MOBIL-1234'));
      localStorage.setItem('siga_lb_name_ok_TEST-MOBIL-1234', '1');
      localStorage.setItem('siga_name_v1', JSON.stringify({ 'TEST-MOBIL-1234': 'Test Öğrenci' }));
      localStorage.setItem('siga_seen_ver', JSON.stringify('9999'));
      localStorage.setItem('siga_dunya_v1', 'kok');
    });
    await p1.goto(baseUrl, { waitUntil: 'load', timeout: 30000 });
    await p1.waitForTimeout(1200);
    const info1 = await p1.evaluate(async () => ({
      ver: window.SIGA_APP_VERSION,
      hasMobil: !!window.__mobil,
      webgl: !!(window.__Sahne && window.__Sahne.canli),
      dunya: !!(window.__dunya && window.__dunya.acik && window.__dunya.acik()),
      swCount: ('serviceWorker' in navigator) ? (await navigator.serviceWorker.getRegistrations()).length : 0
    }));
    ok('sayfa hatasız açılır', errs1.length === 0, errs1[0]);
    ok('SIGA_APP_VERSION güncel (' + EXPECTED_VER + ')', info1.ver === EXPECTED_VER, info1.ver);
    ok('window.__mobil köprüsü yüklü', info1.hasMobil);
    ok('WebGL2 sahne çalışıyor', info1.webgl);
    ok('dünya arayüzü açık', info1.dunya);
    ok('Service Worker mobil pakette devre dışı', info1.swCount === 0, 'swCount=' + info1.swCount);
    const sesInfo = await p1.evaluate(() => {
      const s = window.__ses;
      if (!s) return { ok: false };
      const btn = document.getElementById('app-menu-music');
      const pop = document.getElementById('app-menu-pop');
      const before = s.muzikAcik;
      if (btn) btn.click();
      const after = s.muzikAcik;
      const saved = localStorage.getItem('siga_music_v1');
      s.muzikDegistir(true);
      s.efekt('correct'); s.efekt('wrong'); s.efekt('sandik'); s.efekt('seviye'); s.efekt('para');
      s.duraklat(); s.surdur();
      return {
        ok: true,
        dunyaSayisi: s.dunyalari.length,
        hasBtn: !!btn,
        toggled: before === true && after === false && saved === '0',
        lastId: pop && pop.lastElementChild ? pop.lastElementChild.id : ''
      };
    });
    ok('ses/müzik motoru yüklü (7 dünya) ve menü düğmesi çalışır', sesInfo.ok && sesInfo.dunyaSayisi === 7 && sesInfo.hasBtn && sesInfo.toggled && errs1.length === 0, JSON.stringify(sesInfo) + ' ' + (errs1[0] || ''));
    ok('menüde Çıkış yap en altta kalır', sesInfo.lastId === 'app-menu-item', sesInfo.lastId);
    const hapticInfo = await p1.evaluate(() => {
      const t = window.__titret;
      const btn = document.getElementById('app-menu-haptic');
      const pop = document.getElementById('app-menu-pop');
      if (typeof t !== 'function' || !btn) return { ok: false, reason: 'missing' };
      const initOpen = t.acik() === true && /Titreşim:\s*Açık/.test(btn.textContent || '');
      btn.click();
      const closedState = t.acik() === false && localStorage.getItem('siga_haptic_v1') === '0' && /Titreşim:\s*Kapalı/.test(btn.textContent || '') && t('dogru') === false;
      t.ayarla(true);
      const reopenedState = t.acik() === true && localStorage.getItem('siga_haptic_v1') === '1' && /Titreşim:\s*Açık/.test(btn.textContent || '');
      const lastId = pop && pop.lastElementChild ? pop.lastElementChild.id : '';
      return { ok: initOpen && closedState && reopenedState, initOpen, closedState, reopenedState, lastId };
    });
    ok('titreşim köprüsü ve menü düğmesi çalışır', hapticInfo.ok && hapticInfo.lastId === 'app-menu-item', JSON.stringify(hapticInfo));

    const hasUltra = fs.existsSync(path.join(WWW, 'dunya', 'ultra'));
    const hasK3 = fs.existsSync(path.join(WWW, 'dunya', 'img', 'k3'));
    const k3Info = await p1.evaluate(async () => {
      const flag = window.__mobilUltra;
      window.__kalite.sec(3);
      const paths = [
        window.__kalite.img('kok'),
        window.__kalite.img('kok-off'),
        window.__kalite.img('oy-kok-mey')
      ];
      await new Promise(r => setTimeout(r, 400));
      window.__kalite.sec(2);
      return { flag, paths };
    });
    const k3Ok = hasUltra
      ? true
      : (!hasK3 && k3Info.flag === false && k3Info.paths.every(p => p.startsWith('dunya/img/') && !p.includes('k3/')));
    ok('standart pakette k3/ultra hariç ve Çok yüksek grafik 404 vermez', k3Ok && notFound1.length === 0 && errs1.length === 0, JSON.stringify({ hasUltra, hasK3, k3Info, notFound1, errs1 }));
    await ctx1.close();

    console.log('2) Öğrenci kodu ile buluttan geri yükleme (sahte Firestore)');
    const CODE = 'DENEME-BULUT-4827';
    const bkId = crypto.createHash('sha256').update('siga-bk:' + CODE).digest('hex').slice(0, 24);
    const fakeBackup = {
      app: 'siga-avi',
      kind: 'backup',
      format: 1,
      appVersion: EXPECTED_VER,
      exportedAt: new Date().toISOString(),
      userProfile: {
        totalScore: 750,
        totalQuizzes: 12,
        totalQuestions: 120,
        totalCorrect: 108,
        bestPercent: 100,
        dailyGoal: 15,
        dailyLog: {},
        verbStats: {},
        modeStats: {},
        sigaStats: {}
      },
      quizHistory: [],
      extra: {}
    };

    const ctx2 = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
    const p2 = await ctx2.newPage();
    const errs2 = [];
    p2.on('pageerror', e => errs2.push(e.message));
    let backupHit = false;
    await p2.route('**/*', r => {
      const u = r.request().url();
      if (u.startsWith(baseUrl) || u.startsWith('data:') || u.startsWith('blob:')) return r.continue();
      if (u.includes('firestore.googleapis.com')) {
        if (u.includes('/backups/' + bkId)) {
          backupHit = true;
          return r.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              name: 'projects/mock/databases/(default)/documents/backups/' + bkId,
              updateTime: '2026-12-31T12:00:00Z',
              fields: {
                d: { stringValue: JSON.stringify(fakeBackup) },
                t: { integerValue: String(Date.now()) },
                tot: { integerValue: '750' },
                n: { integerValue: '12' }
              }
            })
          });
        }
        if (u.includes('/config/')) {
          return r.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              fields: { json: { stringValue: JSON.stringify({ verbs: [] }) } }
            })
          });
        }
        return r.fulfill({
          status: 404,
          contentType: 'application/json',
          body: JSON.stringify({ error: { code: 404, message: 'Not found', status: 'NOT_FOUND' } })
        });
      }
      return r.abort();
    });

    await p2.goto(baseUrl, { waitUntil: 'load', timeout: 30000 });
    await p2.waitForSelector('#g-member', { timeout: 10000 });
    await p2.click('#g-member');
    await p2.waitForSelector('#g-code-in', { timeout: 5000 });
    await p2.fill('#g-code-in', CODE);
    await p2.click('#g-go');
    await p2.waitForFunction(() => {
      const el = document.querySelector('#siga-gate .gr-sr');
      return el && /750 puan/.test(el.textContent) && /12 test/.test(el.textContent);
    }, { timeout: 10000 });
    ok('sahte Firestore yedeği okundu', backupHit);
    ok('geri yükleme onay penceresi puan/test gösterdi', true);

    const navPromise = p2.waitForNavigation({ waitUntil: 'load', timeout: 10000 }).catch(() => null);
    await p2.evaluate(() => {
      const btns = [...document.querySelectorAll('#siga-gate .gr-sr button')];
      const yes = btns.find(b => /Evet/i.test(b.textContent));
      if (yes) yes.click();
    });
    await navPromise;
    await p2.waitForTimeout(800);

    const restored = await p2.evaluate((code) => {
      const rawCode = JSON.parse(localStorage.getItem('siga_avi_ogrenci_kodu') || '""');
      const map = JSON.parse(localStorage.getItem('siga_avi_profiller_v1') || '{}');
      let prof = map[code] && map[code].userProfile;
      if (!prof) {
        for (const k of Object.keys(localStorage)) {
          if (k.includes(code) && /profile/i.test(k)) {
            try { prof = JSON.parse(localStorage.getItem(k)); } catch (e) {}
          }
        }
      }
      const liveProf = (typeof userProfile !== 'undefined' && userProfile) || null;
      return {
        rawCode,
        score: (liveProf && liveProf.totalScore) || (prof && prof.totalScore) || 0,
        quizzes: (liveProf && liveProf.totalQuizzes) || (prof && prof.totalQuizzes) || 0
      };
    }, CODE);

    ok('öğrenci kodu localStorage\'a kaydedildi', restored.rawCode === CODE, restored.rawCode);
    ok('buluttan puan (750) geri yüklendi', restored.score === 750, 'score=' + restored.score);
    ok('buluttan test sayısı (12) geri yüklendi', restored.quizzes === 12, 'quizzes=' + restored.quizzes);
    ok('geri yükleme akışında JS hatası yok', errs2.length === 0, errs2[0]);
    await ctx2.close();
  } finally {
    await browser.close();
    server.close();
  }

  console.log(`\nMobil test sonucu: ${fails === 0 ? 'TÜMÜ GEÇTİ' : fails + ' HATA'}`);
  process.exit(fails ? 1 : 0);
})();
