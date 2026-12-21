// Sîga Avı duman testleri: `npm i` (bir kez) sonra `npm test`.
// Gerçek ağa gitmez: tüm dış istekler engellenir, PeerJS sahte bir BroadcastChannel sürümüyle değiştirilir.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const HTML = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const SEED = `localStorage.setItem("siga_lb_name_ok_KARTAL-YILDIZ-4821","1");localStorage.setItem("siga_seen_ver",JSON.stringify("9999"));localStorage.setItem("siga_avi_ogrenci_kodu",JSON.stringify("KARTAL-YILDIZ-4821"));localStorage.setItem("siga_name_v1",JSON.stringify({"KARTAL-YILDIZ-4821":"Ö"}));document.documentElement.classList.add("anim-calm")`;
const page0 = HTML.replace(/apiKey: '[^']*'/, "apiKey: ''").replace('<head>', '<head><script>' + SEED + '</script>');
const FAKE_PEER = `(function(){const bc=new BroadcastChannel('fp');class C{constructor(p,t,i){this.p=p;this.peer=t;this.cid=i;this.h={};this.open=false}on(e,f){(this.h[e]=this.h[e]||[]).push(f);return this}emit(e,a){(this.h[e]||[]).forEach(f=>f(a))}send(m){bc.postMessage({kind:'data',to:this.peer,from:this.p.id,cid:this.cid,payload:JSON.parse(JSON.stringify(m))})}close(){bc.postMessage({kind:'close',to:this.peer,cid:this.cid});this.emit('close')}}
class P{constructor(id){this.id=id||('r'+Math.random().toString(36).slice(2));this.h={};this.cs={};bc.addEventListener('message',e=>{const d=e.data;if(d.to!==this.id)return;if(d.kind==='conn'){const c=new C(this,d.from,d.cid);c.open=true;this.cs[d.cid]=c;this.emit('connection',c);bc.postMessage({kind:'ack',to:d.from,cid:d.cid,from:this.id})}else if(d.kind==='ack'){const c=this.cs[d.cid];if(c){c.open=true;c.emit('open')}}else if(d.kind==='data'){const c=this.cs[d.cid];if(c)c.emit('data',d.payload)}else if(d.kind==='close'){const c=this.cs[d.cid];if(c)c.emit('close')}});setTimeout(()=>this.emit('open',this.id),30)}on(e,f){(this.h[e]=this.h[e]||[]).push(f);return this}emit(e,a){(this.h[e]||[]).forEach(f=>f(a))}connect(t){const i='c'+Math.random().toString(36).slice(2);const c=new C(this,t,i);this.cs[i]=c;bc.postMessage({kind:'conn',to:t,from:this.id,cid:i});return c}destroy(){}reconnect(){}}window.Peer=P})();`;
let fails = 0; const ok = (name, cond, extra) => { console.log((cond ? '  ✓ ' : '  ✗ ') + name + (cond ? '' : ' ' + (extra || ''))); if (!cond) fails++; };
async function ctxOf(b, vw = 390) {
  const ctx = await b.newContext({ viewport: { width: vw, height: 800 } });
  await ctx.route(/^https?:/, r => { const u = r.request().url(); if (u === 'http://app.test/') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: page0 }); if (/peerjs/.test(u)) return r.fulfill({ contentType: 'text/javascript', body: FAKE_PEER }); return r.fulfill({ status: 404, body: '' }); });
  return ctx;
}
async function open(ctx) { const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto('http://app.test/'); await p.waitForTimeout(1000); return p; }

(async () => {
  console.log('Sözdizimi ve derleme');
  const scripts = [...HTML.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  let bad = 0; scripts.forEach((c, i) => { try { new Function(c); } catch (e) { bad++; console.log('   script', i, e.message); } });
  ok(scripts.length + ' inline script sözdizimi', bad === 0);
  try { ok('Tailwind CSS güncel (tools/build_css.py)', /zaten güncel/.test(execSync('python3 tools/build_css.py', { cwd: ROOT }).toString())); } catch (e) { ok('Tailwind derlemesi çalıştı', false, String(e.message).slice(0, 80)); }
  ok('CDN bağımlılığı yok (tailwind)', !/cdn\.tailwindcss\.com/.test(HTML));
  ok('APP_VERSION ve CHANGELOG aynı', (() => { const v = /const APP_VERSION = '([^']+)'/.exec(HTML)[1]; return new RegExp("\\{ v: '" + v.replace(/\./g, '\\.') + "'").test(HTML); })());

  const b = await chromium.launch(); const ctx = await ctxOf(b);
  console.log('Ana ekran, menü, gezinme');
  const p = await open(ctx);
  ok('sayfa hatasız açılır', p.errs.length === 0, p.errs[0]);
  await p.evaluate(() => document.getElementById('app-menu-btn').click()); await p.waitForTimeout(400);
  ok('⋮ menü açılır', await p.evaluate(() => getComputedStyle(document.getElementById('app-menu-pop')).visibility === 'visible'));
  await p.evaluate(() => document.getElementById('app-menu-btn').click()); await p.waitForTimeout(400);
  ok('⋮ menü kapanır', await p.evaluate(() => getComputedStyle(document.getElementById('app-menu-pop')).visibility === 'hidden'));
  await p.evaluate(() => openProgressScreen()); await p.waitForTimeout(300);
  ok('alt çubukta İlerleme seçili', await p.evaluate(() => document.querySelector('#aa-nav button.on')?.dataset.k === 'prog'));

  console.log('Quiz');
  await p.evaluate(() => quickStartNow()); await p.waitForTimeout(800);
  ok('hızlı başlat soru gösterir', await p.evaluate(() => [...document.querySelectorAll('#quiz-screen button')].filter(b => b.offsetParent).length >= 4));

  console.log('Güncellemeler penceresi');
  const p2 = await open(ctx);
  await p2.evaluate(() => window.openUpdates()); await p2.waitForTimeout(300);
  await p2.evaluate(() => { document.querySelector('.nt-card').scrollTop = 800; });
  ok('✕ kapatma düğmesi uzun pencerede var', await p2.evaluate(() => !!document.querySelector('.nt-xtop')));
  await p2.click('.nt-xtop'); ok('✕ pencereyi kapatır', await p2.evaluate(() => !document.querySelector('.nt-ov')));

  console.log('Görev linki (zayıf sîga + gramer)');
  const p3 = await open(ctx); await p3.evaluate(() => { sessionStorage.setItem('siga_role', 'admin'); });
  await p3.reload(); await p3.waitForTimeout(900);
  const rs = await p3.evaluate(() => ['nasara', 'katele', 'ketebe'].map(v => { const e = EMSILE_DB.filter(x => x.verbId === v)[3]; return { v, s: e.siga, ar: e.ar, c: 3, t: 10 }; }));
  await p3.evaluate(r => { window.__classWeakGet = async () => r; }, rs);
  await p3.evaluate(() => openTaskBuilder()); await p3.waitForTimeout(250);
  await p3.click('#gv-weak'); await p3.waitForTimeout(250); await p3.selectOption('#gv-gn', '5'); await p3.click('#gv-make'); await p3.waitForTimeout(300);
  const link = await p3.inputValue('#gv-link'); ok('görev linki üretildi', /#gorev=/.test(link));
  const t = await p3.evaluate(l => __gorev.decodeTask(l.split('#gorev=')[1]), link);
  ok('görev 3 sîga + 5 gramer içerir', t && t.w.length === 3 && t.g === 5 && t.n === 8, JSON.stringify(t));
  await p3.evaluate(() => { window.__scq = 0; const o = window.startCustomQuiz; window.startCustomQuiz = function (qs) { window.__scq = qs.length; return o.apply(this, arguments); }; });
  await p3.click('#gv-test'); await p3.waitForTimeout(300); await p3.click('#gv-start'); await p3.waitForTimeout(700);
  ok('görev 8 karışık soru başlatır', await p3.evaluate(() => window.__scq) === 8);

  console.log('Tablo Doldurma');
  const p4 = await open(ctx); await p4.evaluate(() => openTableFillScreen('nasara')); await p4.waitForTimeout(400);
  await p4.click('#tf-go'); await p4.waitForTimeout(500);
  const n0 = await p4.evaluate(() => document.querySelectorAll('#tf-table .tf-blank').length);
  await p4.click('#tf-table .tf-blank');
  for (let k = 0; k < 12; k++) { const n = await p4.evaluate(() => document.querySelectorAll('#tf-table .tf-blank').length); if (n < n0) break; await p4.evaluate(k => document.querySelectorAll('#tf-chips .tf-chip:not(.used)')[k]?.click(), k); await p4.waitForTimeout(150); if (await p4.evaluate(() => document.querySelectorAll('#tf-table .tf-blank').length) >= n0) await p4.click('#tf-table .tf-blank'); }
  ok('doğru çip hücreyi doldurur', await p4.evaluate(() => document.querySelectorAll('#tf-table .tf-blank').length) < n0);

  console.log('Oturumum açık kalsın');
  const p5 = await ctx.newPage(); await p5.addInitScript(() => { try { localStorage.setItem('siga_keep_siga_role', 'member'); sessionStorage.removeItem('siga_role'); } catch (e) {} });
  await p5.goto('http://app.test/'); await p5.waitForTimeout(600);
  ok('kayıtlı rol yeni oturuma geri yüklenir', await p5.evaluate(() => sessionStorage.getItem('siga_role')) === 'member');

  console.log('Arkadaş Odası (çark)');
  const mk = async () => { const q = await open(ctx); await q.waitForTimeout(1800); await q.evaluate(() => { const o = document.getElementById('lnc-ov'); if (o) o.remove(); window.__lncOn = false; }); await q.evaluate(() => openLiveMenu()); await q.waitForTimeout(200); await q.click('#lv-wheel'); return q; };
  const A = await mk(); await A.fill('#wh-name', 'Ali'); await A.click('#wh-create'); await A.waitForSelector('#wh-pin'); const pin = (await A.textContent('#wh-pin')).trim();
  const B = await mk(); await B.fill('#wh-name', 'Veli'); await B.fill('#wh-pinin', pin); await B.click('#wh-join'); await B.waitForSelector('#wh-pin', { timeout: 5000 });
  await A.waitForTimeout(400); ok('iki kişi odada', await A.evaluate(() => __sigaWheel.state().members) === 2);
  await A.bringToFront(); await A.click('#wh-spin'); await A.waitForTimeout(7000);
  const bossA = await A.evaluate(() => __sigaWheel.state().boss), bossB = await B.evaluate(() => __sigaWheel.state().boss);
  ok('çark bir başkan seçer ve iki cihaz aynı kişiyi görür', !!bossA && bossA === bossB);

  console.log('Bulut yedeği ve hata kaydı (sahte Firestore)');
  const page1 = HTML.replace('<head>', '<head><script>' + SEED + '</script>');
  const store = {}, errsPosted = [];
  const fctx = await b.newContext({ viewport: { width: 390, height: 800 } });
  const fh = r => {
    const u = r.request().url(), m = r.request().method();
    if (u === 'https://app.test/') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: page1 });
    if (/peerjs/.test(u)) return r.fulfill({ contentType: 'text/javascript', body: FAKE_PEER });
    let mm;
    if ((mm = /documents\/backups\/([0-9a-f]+)/.exec(u))) {
      if (m === 'PATCH') { store[mm[1]] = JSON.parse(r.request().postData()); return r.fulfill({ contentType: 'application/json', body: JSON.stringify(store[mm[1]]) }); }
      return store[mm[1]] ? r.fulfill({ contentType: 'application/json', body: JSON.stringify(store[mm[1]]) }) : r.fulfill({ status: 404, body: '{}' });
    }
    if (/documents\/errors/.test(u) && m === 'POST') { errsPosted.push(JSON.parse(r.request().postData())); return r.fulfill({ contentType: 'application/json', body: '{}' }); }
    return r.fulfill({ status: 404, body: '' });
  };
  await fctx.route(/^https?:/, fh);
  const q = await fctx.newPage(); q.errs = []; q.on('pageerror', e => q.errs.push(e.message)); q.on('dialog', d => d.accept());
  await q.goto('https://app.test/'); await q.waitForTimeout(1200);
  await q.evaluate(() => { userProfile.totalScore = 777; userProfile.totalQuizzes = 5; });
  ok('Profil Yedeği kartında bulut düğmeleri var', await q.evaluate(() => !!document.getElementById('bk-cup') && !!document.getElementById('bk-cdown')));
  const saved = await q.evaluate(() => __backup.cloudSave(true)); ok('buluta yedek alınır', saved === true);
  const doc = Object.values(store)[0]; const cloud = doc && JSON.parse(doc.fields.d.stringValue);
  ok('bulut kaydında puan var, ad ve kod yok', cloud && cloud.userProfile.totalScore === 777 && cloud.name === undefined && cloud.code === undefined && doc.fields.tot.integerValue === '777');
  await q.evaluate(() => { userProfile.totalScore = 5; userProfile.totalQuizzes = 1; });
  await q.evaluate(() => { localStorage.removeItem('siga_cloud_meta_KARTAL-YILDIZ-4821'); });
  ok('otomatik eşitleme, buluttaki daha ileri yedeği geri yazmaz; yeni cihaz buluttan alır', await q.evaluate(async () => { await __backup.cloudAuto(); return true; }) && JSON.parse(Object.values(store)[0].fields.d.stringValue).userProfile.totalScore === 777 && await q.evaluate(() => userProfile.totalScore) === 777);
  await q.evaluate(() => __backup.cloudRestore()); await q.waitForTimeout(300);
  ok('buluttan yükleme ilerlemeyi geri getirir', await q.evaluate(() => userProfile.totalScore) === 777);
  await q.evaluate(() => setTimeout(() => { throw new Error('test-hatasi-1'); }, 0)); await q.waitForTimeout(500);
  ok('betik hatası errors koleksiyonuna yazılır', errsPosted.some(e => /test-hatasi-1/.test(e.fields.m.stringValue)) && !!errsPosted[0].fields.v.stringValue);
  await q.evaluate(() => setTimeout(() => { throw new Error('test-hatasi-1'); }, 0)); await q.waitForTimeout(400);
  ok('aynı hata tekrar gönderilmez', errsPosted.filter(e => /test-hatasi-1/.test(e.fields.m.stringValue)).length === 1);

  console.log('Aynı kodla iki cihaz');
  for (const k of Object.keys(store)) delete store[k];
  const fctx2 = await b.newContext({ viewport: { width: 390, height: 800 } }); await fctx2.route(/^https?:/, fh);
  const dev = async c => { const x = await c.newPage(); x.on('dialog', d => d.accept()); await x.goto('https://app.test/'); await x.waitForTimeout(1200); return x; };
  const DA = await dev(fctx), DB = await dev(fctx2);
  const setP = (x, tot, n) => x.evaluate(([t, k]) => { userProfile.totalScore = t; userProfile.totalQuizzes = k; }, [tot, n]);
  const sync = x => x.evaluate(() => __backup.cloudSync(false));
  const tot = x => x.evaluate(() => userProfile.totalScore);
  const cloudTot = () => JSON.parse(Object.values(store)[0].fields.d.stringValue).userProfile.totalScore;
  await setP(DA, 100, 3); await sync(DA); ok('cihaz DA buluta 100 puan yazar', cloudTot() === 100);
  const peek = await DB.evaluate(async () => { const r = await __backup.cloudPeek('KARTAL-YILDIZ-4821'); if (r) __backup.cloudAdopt('KARTAL-YILDIZ-4821', r); return r && r.tot; });
  ok('cihaz DB girişte bulut ilerlemesini bulur ve yükler', peek === 100 && await tot(DB) === 100);
  await setP(DB, 200, 4); await sync(DB); ok('DB ilerler ve buluta yazar', cloudTot() === 200);
  await sync(DA); ok('DA açılınca DB\'nin ilerlemesini alır', await tot(DA) === 200);
  await setP(DA, 300, 5); await setP(DB, 250, 5); await sync(DB); await sync(DA);
  ok('iki cihaz da değişince puanı yüksek olan esas alınır (DA 300)', await tot(DA) === 300 && cloudTot() === 300);
  await sync(DB); ok('DB de birleşmiş ilerlemeyi alır', await tot(DB) === 300);
  await fctx2.close();
  await fctx.close();
  console.log('Kendi kodunu yazma');
  const kp = await (await b.newContext({ viewport: { width: 390, height: 800 } })).newPage();
  await kp.route(/^https?:/, r => r.request().url() === 'https://app.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }) : r.fulfill({ status: 404, body: '' }));
  await kp.goto('https://app.test/'); await kp.waitForTimeout(1200);
  await kp.click('#g-new'); await kp.waitForTimeout(400);
  await kp.fill('#g-name', 'Ali Veli'); await kp.check('#g-ok');
  await kp.fill('#g-code-ed', 'ab'); await kp.waitForTimeout(600);
  ok('geçersiz kodda devam kapalı', await kp.isDisabled('#g-go'));
  await kp.fill('#g-code-ed', 'Şeker-Güneş-1234'); await kp.waitForTimeout(900);
  ok('Türkçe harfli kod geçerli, devam açık', !(await kp.isDisabled('#g-go')));
  await kp.click('#g-go'); await kp.waitForTimeout(1200);
  ok('yazılan kod kaydedilir (SEKER-GUNES-1234)', await kp.evaluate(() => __sigaCode.get()) === 'SEKER-GUNES-1234');
  console.log('Avatar ve tema');
  const sp = await (await b.newContext({ viewport: { width: 390, height: 800 } })).newPage();
  await sp.route(/^https?:/, r => r.request().url() === 'https://app.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }) : r.fulfill({ status: 404, body: '' }));
  await sp.goto('https://app.test/'); await sp.waitForTimeout(1200);
  await sp.evaluate(() => { userProfile.totalScore = 1200; __skin.open(); }); await sp.waitForTimeout(300);
  ok('avatar düğmesi ana sayfada', await sp.evaluate(() => !!document.getElementById('skin-av')));
  ok('1200 puanda 6 avatar + 3 tema açık', await sp.evaluate(() => __skin.unlocked() === 6 + 3));
  await sp.evaluate(() => document.querySelector('[data-a="5"]').click()); await sp.waitForTimeout(100);
  await sp.evaluate(() => document.querySelector('[data-t="2"]').click()); await sp.waitForTimeout(100);
  ok('seçilen avatar ve tema uygulanır', await sp.evaluate(() => document.getElementById('skin-av').textContent === '🦅' && document.documentElement.getAttribute('data-skin') === 'gunbatimi'));
  await sp.evaluate(() => document.querySelector('[data-t="5"]').click()); await sp.waitForTimeout(100);
  ok('kilitli tema seçilemez', await sp.evaluate(() => document.documentElement.getAttribute('data-skin') === 'gunbatimi'));
  ok('seçim yedeğe dahil', await sp.evaluate(() => !!__backup.buildBackup().extra.skin));
  await sp.evaluate(() => { userProfile.totalScore = 10; __skin.apply(); });
  ok('puan düşerse ödül kilitlenir, varsayılana döner', await sp.evaluate(() => !document.documentElement.getAttribute('data-skin') && document.getElementById('skin-av').textContent === '🌱'));
  console.log('Kutlama ekranları');
  const cp = await (await b.newContext({ viewport: { width: 390, height: 800 } })).newPage();
  await cp.route(/^https?:/, r => r.request().url() === 'https://app.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }) : r.fulfill({ status: 404, body: '' }));
  await cp.goto('https://app.test/'); await cp.waitForTimeout(1200);
  await cp.evaluate(() => { window.dispatchEvent(new CustomEvent('siga:yol', { detail: { verb: 'nasara', chapterDone: true, first: true, stars: 3 } })); window.dispatchEvent(new CustomEvent('siga:unlock', { detail: {} })); }); await cp.waitForTimeout(300);
  ok('fiil tamamlama kartı çıkar', await cp.evaluate(() => /Nasara tamamlandı/.test(document.getElementById('cel-ov').textContent)));
  ok('konfeti canvas\'ı çizilir', await cp.evaluate(() => !!document.getElementById('cel-cv')));
  ok('aynı anda tek kart (ödül kartı kuyrukta)', await cp.evaluate(() => document.querySelectorAll('#cel-ov').length === 1));
  await cp.evaluate(() => document.getElementById('cel-ok').click()); await cp.waitForTimeout(500);
  ok('kapatınca sıradaki (ödül) kartı gelir', await cp.evaluate(() => /Yeni ödül/.test(document.getElementById('cel-ov').textContent) && !!document.getElementById('cel-go')));
  await cp.evaluate(() => document.getElementById('cel-go').click()); await cp.waitForTimeout(400);
  ok('“Profilime Git” avatar panelini açar', await cp.evaluate(() => !!document.querySelector('.skin-ov') && !document.getElementById('cel-ov')));
  await cp.evaluate(() => { document.querySelector('.skin-ov').remove(); document.documentElement.classList.add('anim-calm'); __cel.show({ ic: '🎉', t: 'x' }); }); await cp.waitForTimeout(200);
  ok('sakin modda konfeti çizilmez', await cp.evaluate(() => !document.getElementById('cel-cv')));
  console.log('Meydan okuma');
  const mctx = await b.newContext({ viewport: { width: 390, height: 800 } });
  await mctx.route(/^https?:/, r => r.request().url().split('#')[0] === 'https://app.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }) : r.fulfill({ status: 404, body: '' }));
  const mA = await mctx.newPage(); await mA.goto('https://app.test/'); await mA.waitForTimeout(1200);
  const sig = (pg, seed) => pg.evaluate(s => __meydan.makeQs({ s, m: 'meaning_to_siga', vb: 'all', n: 10 }).map(q => (q.prompt || '') + '|' + q.options.map(o => o.text).join('/')).join('#'), seed);
  const s1 = await sig(mA, 12345), s2 = await sig(mA, 12345), s3 = await sig(mA, 999);
  ok('aynı tohum aynı soru setini üretir', s1 === s2 && s1.length > 50);
  ok('farklı tohum farklı set üretir', s1 !== s3);
  const play = async pg => { const nq = await pg.evaluate(() => questions.length); for (let i = 0; i < nq; i++) { await pg.evaluate(() => { const q = questions[currentIdx], bt = document.querySelectorAll('#options-grid .option-btn'); if (bt[q.correctIdx]) bt[q.correctIdx].click(); }); await pg.waitForTimeout(200); await pg.evaluate(() => { const n = document.getElementById('next-btn'); if (n && !n.disabled) n.click(); }); await pg.waitForTimeout(200); } await pg.waitForTimeout(700); };
  const o = { v: 1, s: 777, m: 'meaning_to_siga', vb: 'all', n: 10, te: 0, d: 0, f: 'KARTAL-YILDIZ-••21', av: '🦅', ok: 5, p: 10 };
  const url = await mA.evaluate(o => __meydan.link(o), o);
  const mB = await mctx.newPage(); await mB.goto(url); await mB.waitForTimeout(800);
  await mB.evaluate(() => { __sigaCode.set('ASLAN-KALEM-4321'); document.getElementById('siga-gate')?.remove(); }); await mB.waitForTimeout(1500); await mB.evaluate(() => document.querySelectorAll('.nt-ov').forEach(e => e.remove())); await mB.waitForTimeout(1800);
  ok('link açılınca meydan okuma daveti çıkar', await mB.evaluate(() => /sana meydan okuyor/.test(document.querySelector('.mey-ov')?.textContent || '')));
  await mB.evaluate(() => document.getElementById('mey-acc').click()); await mB.waitForTimeout(600);
  ok('kabulde quiz aynı sorularla başlar', await mB.evaluate(() => questions.length === 10 && !document.getElementById('quiz-screen').classList.contains('hidden')));
  await play(mB);
  ok('hepsi doğru → rakibi (5/10) geçer, kazandı kartı', await mB.evaluate(() => { const c = document.getElementById('mey-card'); return !!c && c.classList.contains('win') && /Kazandın/.test(c.textContent); }));
  await mctx.close();
  console.log('Açılış seçimi ve sade ana sayfa');
  const hctx = await b.newContext({ viewport: { width: 390, height: 800 } });
  await hctx.addInitScript(() => { try { sessionStorage.setItem('siga_role', 'member'); } catch (e) {} });
  await hctx.route(/^https?:/, r => r.request().url() === 'https://app.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }) : r.fulfill({ status: 404, body: '' }));
  const hp = await hctx.newPage(); await hp.goto('https://app.test/'); await hp.waitForTimeout(1000);
  await hp.evaluate(() => { sessionStorage.setItem('siga_role', 'member'); __sigaCode.set('ASLAN-KALEM-4321'); document.getElementById('siga-gate')?.remove(); }); await hp.waitForTimeout(1500); await hp.evaluate(() => document.querySelectorAll('.nt-ov').forEach(e => e.remove())); await hp.waitForTimeout(2200);
  ok('üyede açılış seçimi çıkar', await hp.evaluate(() => !!document.getElementById('lnc-ov') && /Ders Çalış/.test(document.getElementById('lnc-ov').textContent) && /Oyun Oyna/.test(document.getElementById('lnc-ov').textContent)));
  await hp.evaluate(() => document.getElementById('lnc-s').click()); await hp.waitForTimeout(500);
  ok('Ders Çalış → seçim kapanır, ders sekmesi açılır', await hp.evaluate(() => !document.getElementById('lnc-ov') && !document.getElementById('welcome-hub-study').classList.contains('hidden')));
  ok('sade ana sayfa: Devam Et ve Yolculuk kartı var, arama gizli', await hp.evaluate(() => !!document.getElementById('hm2-go') && !!document.querySelector('#welcome-hub-study .hm2-added') && getComputedStyle(document.getElementById('home-search')).display === 'none'));
  await hp.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus')); }); await hp.waitForTimeout(2600);
  ok('arka plandan dönünce seçim ekranı tekrar çıkmaz', await hp.evaluate(() => !document.getElementById('lnc-ov')));
  await hp.evaluate(() => goToHome('game')); await hp.waitForTimeout(400);
  ok('Oyun Oyna: Meydan Oku ve Canlı Oyun kartları var', await hp.evaluate(() => !!document.getElementById('hm2-mey') && /Canlı Oyun/.test(document.getElementById('welcome-hub-game').textContent)));
  await hp.evaluate(() => document.getElementById('hm2-mey').click()); await hp.waitForTimeout(400);
  ok('Meydan Oku kartı paneli açar', await hp.evaluate(() => !!document.querySelector('.mey-ov')));
  await hp.evaluate(() => { document.querySelector('.mey-ov').remove(); goToHome('study'); }); await hp.waitForTimeout(300);
  await hp.evaluate(() => document.getElementById('hm2-go').click()); await hp.waitForTimeout(600);
  ok('Devam Et ilk Yolculuk istasyonunu başlatır', await hp.evaluate(() => !document.getElementById('quiz-screen').classList.contains('hidden') && questions.length >= 8));
  const ap = await (await b.newContext({ viewport: { width: 390, height: 800 } })).newPage();
  await ap.route(/^https?:/, r => r.request().url() === 'https://app.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }) : r.fulfill({ status: 404, body: '' }));
  await ap.goto('https://app.test/'); await ap.waitForTimeout(2800);
  ok('girişsiz/yönetici görünümünde seçim ekranı ve sade ana sayfa yok', await ap.evaluate(() => !document.getElementById('lnc-ov') && !document.documentElement.classList.contains('hm2')));
  console.log('Sıralamada ad soyad');
  const nctx = await b.newContext({ viewport: { width: 390, height: 800 } }); const sent = [];
  await nctx.route(/^https?:/, r => { const rq = r.request(); if (rq.url() === 'https://app.test/') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }); if (rq.url().includes('documents/leaderboard') && rq.method() === 'PATCH') { sent.push(JSON.parse(rq.postData()).fields.lbl.stringValue); return r.fulfill({ contentType: 'application/json', body: '{}' }); } return r.fulfill({ status: 404, body: '' }); });
  const np = await nctx.newPage(); await np.goto('https://app.test/'); await np.waitForTimeout(1200);
  await np.evaluate(() => { document.getElementById('siga-gate')?.remove(); __sigaCode.set('ASLAN-KALEM-4321'); __sigaName.set('ASLAN-KALEM-4321', 'Ali Veli'); __lbPush(); }); await np.waitForTimeout(2500);
  ok('bildirim görülmeden ad da kod da gönderilmez', sent.length > 0 && sent.every(x => x === 'İsimsiz oyuncu'));
  await np.evaluate(() => { localStorage.setItem('siga_lb_name_ok_ASLAN-KALEM-4321', '1'); __lbPush(); }); await np.waitForTimeout(2200);
  ok('bildirimden sonra sıralamaya ad soyad gönderilir', sent[sent.length - 1] === 'Ali Veli');
  await nctx.close();
  console.log('Yolculuk (ders haritası)');
  const yp = await (await b.newContext({ viewport: { width: 390, height: 800 } })).newPage();
  await yp.route(/^https?:/, r => r.request().url() === 'https://app.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }) : r.fulfill({ status: 404, body: '' }));
  await yp.goto('https://app.test/'); await yp.waitForTimeout(1200);
  ok('Yolculuk düğmesi ana sayfada', await yp.evaluate(() => !!document.getElementById('home-yol-btn')));
  await yp.evaluate(() => __yol.open()); await yp.waitForTimeout(300);
  ok('80 istasyon, yalnız ilki açık', await yp.evaluate(() => document.querySelectorAll('.yl-node').length === 80 && document.querySelectorAll('.yl-node:not(.lock)').length === 1));
  await yp.evaluate(() => __yol.play(__yol.nodes()[0])); await yp.waitForTimeout(500);
  const ynq = await yp.evaluate(() => questions.length);
  for (let i = 0; i < ynq; i++) {
    await yp.evaluate(() => { const q = questions[currentIdx], bt = document.querySelectorAll('#options-grid .option-btn'); if (bt[q.correctIdx]) bt[q.correctIdx].click(); });
    await yp.waitForTimeout(220);
    await yp.evaluate(() => { const n = document.getElementById('next-btn'); if (n && !n.disabled) n.click(); }); await yp.waitForTimeout(220);
  }
  await yp.waitForTimeout(700);
  ok('tam doğru → 3 yıldız kaydedilir', await yp.evaluate(() => (__yol.state()['nasara:mazi'] || {}).s === 3));
  ok('sonuç ekranında yıldız kartı var', await yp.evaluate(() => !!document.getElementById('yol-card')));
  await yp.evaluate(() => { goToHome(); __yol.open(); }); await yp.waitForTimeout(300);
  ok('ikinci istasyon açıldı', await yp.evaluate(() => document.querySelectorAll('.yl-node:not(.lock)').length === 2));
  ok('ilerleme yedeğe dahil', await yp.evaluate(() => { const b = __backup.buildBackup(); return !!(b.extra && b.extra.yol); }));
  await b.close();
  console.log(fails ? '\n' + fails + ' TEST BAŞARISIZ' : '\nTüm testler geçti'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
