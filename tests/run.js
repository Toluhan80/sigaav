// Sîga Avı duman testleri: `npm i` (bir kez) sonra `npm test`.
// Gerçek ağa gitmez: tüm dış istekler engellenir, PeerJS sahte bir BroadcastChannel sürümüyle değiştirilir.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const HTML_AD = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
// diğer testler ad penceresiyle ilgilenmez; ad kuralı kendi bölümünde tam dosyayla sınanır
const HTML = HTML_AD.replace('nameCheck(); setInterval(nameCheck, 1500);', '');
const SEED = `localStorage.setItem("siga_lb_name_ok_KARTAL-YILDIZ-4821","1");localStorage.setItem("siga_seen_ver",JSON.stringify("9999"));localStorage.setItem("siga_avi_ogrenci_kodu",JSON.stringify("KARTAL-YILDIZ-4821"));localStorage.setItem("siga_name_v1",JSON.stringify({"KARTAL-YILDIZ-4821":"Ö"}));document.documentElement.classList.add("anim-calm")`;
const page0 = HTML.replace(/apiKey: '[^']*'/, "apiKey: ''").replace('<head>', '<head><script>' + SEED + '</script>');
const FAKE_PEER = `(function(){const bc=new BroadcastChannel('fp');class C{constructor(p,t,i){this.p=p;this.peer=t;this.cid=i;this.h={};this.open=false}on(e,f){(this.h[e]=this.h[e]||[]).push(f);return this}emit(e,a){(this.h[e]||[]).forEach(f=>f(a))}send(m){bc.postMessage({kind:'data',to:this.peer,from:this.p.id,cid:this.cid,payload:JSON.parse(JSON.stringify(m))})}close(){bc.postMessage({kind:'close',to:this.peer,cid:this.cid});this.emit('close')}}
class P{constructor(id){this.id=id||('r'+Math.random().toString(36).slice(2));this.h={};this.cs={};bc.addEventListener('message',e=>{const d=e.data;if(d.to!==this.id)return;if(d.kind==='conn'){const c=new C(this,d.from,d.cid);c.open=true;this.cs[d.cid]=c;this.emit('connection',c);bc.postMessage({kind:'ack',to:d.from,cid:d.cid,from:this.id})}else if(d.kind==='ack'){const c=this.cs[d.cid];if(c){c.open=true;c.emit('open')}}else if(d.kind==='data'){const c=this.cs[d.cid];if(c)c.emit('data',d.payload)}else if(d.kind==='close'){const c=this.cs[d.cid];if(c)c.emit('close')}});setTimeout(()=>this.emit('open',this.id),30)}on(e,f){(this.h[e]=this.h[e]||[]).push(f);return this}emit(e,a){(this.h[e]||[]).forEach(f=>f(a))}connect(t){const i='c'+Math.random().toString(36).slice(2);const c=new C(this,t,i);this.cs[i]=c;bc.postMessage({kind:'conn',to:t,from:this.id,cid:i});return c}destroy(){}reconnect(){}}window.Peer=P})();`;
let fails = 0; const ok = (name, cond, extra) => { console.log((cond ? '  ✓ ' : '  ✗ ') + name + (cond ? '' : ' ' + (extra || ''))); if (!cond) fails++; };
const UCYOK = () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { return t === 'webgl2' && !this.isConnected && !document.querySelector('#kk-t') ? null : g.call(this, t, o); }; };
// test saati kurulu sayfada ms kadar ileri sarar; ağ cevapları için kısa bir gerçek ara bırakır
const hizli = async (p, ms) => { await p.clock.runFor(ms); await p.waitForTimeout(60); };
async function ctxOf(b, vw = 390, uc = false) { // uc: üç boyutlu figürler yalnız kendi bölümünde çizilir, yoksa yazılımla çizim öteki bölümleri yavaşlatır
  const ctx = await b.newContext({ viewport: { width: vw, height: 800 } });
  if (!uc) await ctx.addInitScript(UCYOK);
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

  console.log('Yarım kalan puan, puan simgesi, test ayarları');
  {
    const c9 = await ctxOf(b), y = await open(c9), Y = (f, a) => y.evaluate(f, a); await y.waitForTimeout(3000); await Y(() => { const o = document.getElementById('lnc-ov'); if (o) o.remove(); });
    const st = () => Y(() => ({ s: userProfile.totalScore || 0, q: userProfile.totalQuizzes || 0, b: userProfile.bestPercent || 0, h: (quizHistory[0] || {}).mode || '', k: Object.keys(localStorage).filter(x => x.startsWith('siga_draft')).length }));
    const a0 = await st(); await Y(() => { startQuiz(10); for (let i = 0; i < 3; i++) { handleAnswer(questions[currentIdx].correctIdx); nextQuestion(); } }); const sc = await Y(() => score); await Y(() => goToHome()); await y.waitForTimeout(300); const a1 = await st();
    ok('testten çıkınca puan kaydedilir', sc > 0 && a1.s === a0.s + sc && a1.k === 0, JSON.stringify([a0, a1, sc])); ok('yarım test: test sayısı ve rekor değişmez, "(yarım)" yazar', a1.q === a0.q && a1.b === a0.b && /yarım/.test(a1.h));
    await Y(() => { goToHome(); openProgressScreen(); goToHome(); }); ok('aynı puan ikinci kez eklenmez', (await st()).s === a1.s);
    await Y(() => { startQuiz(10); for (let i = 0; i < 10; i++) { handleAnswer(questions[currentIdx].correctIdx); nextQuestion(); } }); const sf = await Y(() => score); await y.waitForTimeout(300); await Y(() => goToHome()); await y.waitForTimeout(300); const a2 = await st(); ok('biten test bir kez kaydedilir', a2.s === a1.s + sf && a2.q === a1.q + 1 && a2.k === 0, JSON.stringify([a1, a2, sf]));
    await Y(() => { startQuiz(10); handleAnswer(questions[currentIdx].correctIdx); }); const sk = await Y(() => score);
{ const cs = await b.newContext({ viewport: { width: 390, height: 800 } }); await cs.route(/^https?:/, r => r.request().url() === 'https://app.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: page0 }) : r.fulfill({ status: 404, body: '' }));
      const o1 = await cs.newPage(); await o1.goto('https://app.test/'); await o1.waitForTimeout(2500); await o1.evaluate(() => { const o = document.getElementById('lnc-ov'); if (o) o.remove(); startQuiz(10); handleAnswer(questions[currentIdx].correctIdx); }); const o2 = await cs.newPage(); await o2.goto('https://app.test/'); await o2.waitForTimeout(5000); const nd = () => o2.evaluate(() => Object.keys(localStorage).filter(x => x.startsWith('siga_draft')).length);
      ok('test başka sekmede açıkken puanına dokunulmaz', await nd() === 1); await o1.close(); await o2.waitForTimeout(8000); ok('o sekme kapanınca puan eklenir', await nd() === 0 && await o2.evaluate(() => userProfile.totalScore > 0)); await cs.close(); }
    await y.reload(); await y.waitForTimeout(5000); const a3 = await st(); ok('uygulama kapanırsa sonraki açılışta eklenir', a3.s === a2.s + sk && a3.k === 0, JSON.stringify([a2, a3, sk]));
    await Y(() => { const o = document.getElementById('lnc-ov'); if (o) o.remove(); openSurvivalScreen(); startSurvivalGame(); }); await y.waitForTimeout(300); await Y(() => { window.__survN = 2; window.__survOk = 2; survScore = 25; handleSurvivalTimeout(); }); const ss = await Y(() => survScore); await Y(() => goToHome()); await y.waitForTimeout(200); ok('3 Canlı oyundan çıkınca puan kaydedilir', (await st()).s === a3.s + ss, JSON.stringify(await st())); const a4 = await st();
    await Y(() => { openTableFillScreen('nasara'); document.getElementById('tf-go').click(); const i = +document.querySelector('#tf-table .sel').dataset.i, ar = EMSILE_DB.filter(x => x.verbId === 'nasara' && x.group === 'mazi')[i].ar; [...document.querySelectorAll('.tf-chip')].find(c => c.textContent === ar).click(); goToHome(); }); await y.waitForTimeout(200); ok('Tablo Doldurma’dan çıkınca puan kaydedilir', (await st()).s === a4.s + 10);
    await Y(() => { startQuiz(5); }); await y.waitForTimeout(400); await Y(() => handleAnswer(questions[0].correctIdx)); await y.waitForTimeout(150);
    ok('puan simgesi soru yazısının üstüne gelmez', await Y(() => { const e = document.querySelector('.gf-badge').getBoundingClientRect(), t = document.getElementById('question-prompt').getBoundingClientRect(), d = document.getElementById('question-display').getBoundingClientRect(); return e.bottom <= t.top + 3 && e.bottom <= d.top; }), JSON.stringify(await Y(() => [document.querySelector('.gf-badge').getBoundingClientRect().bottom, document.getElementById('question-prompt').getBoundingClientRect().top])));
    await Y(() => nextQuestion()); ok('yeni soruda simge silinir', await Y(() => !document.querySelector('.gf-badge'))); await Y(() => goToHome());
    await Y(() => { openQuizSetup(); selectTestMode('ar_to_siga'); selectVerb('ketebe'); selectTense('mazi'); selectCount(30); selectDuration(30); goToHome(); quickStartNow(); goToHome(); }); await y.reload(); await y.waitForTimeout(1500); await Y(() => openQuizSetup());
    ok('test ayarları kapatıp açınca da hatırlanır', await Y(() => selectedTestMode === 'ar_to_siga' && selectedVerb === 'ketebe' && selectedTense === 'mazi' && selectedCount === 30 && questionDuration === 30), JSON.stringify(await Y(() => [selectedTestMode, selectedVerb, selectedTense, selectedCount, questionDuration])));
    await Y(() => openQuizSetup('ayet_hadis')); ok('ana sayfadan açılan test türü korunur', await Y(() => selectedTestMode === 'ayet_hadis')); ok('bu bölümde hata yok', !y.errs.length, y.errs[0]); await c9.close();
  }

  console.log('Devam kaydı, kayıt hatası, iki sekme, takım modu');
  { const cx = await ctxOf(b), y = await open(cx), Y = (f, a) => y.evaluate(f, a); const hazir = async () => { await y.waitForTimeout(2500); await Y(() => { document.querySelectorAll('#lnc-ov,.nt-ov').forEach(e => e.remove()); window.__lncOn = false; }); };
    await hazir(); await Y(() => sessionStorage.setItem('siga_role', 'member')); await y.reload(); await hazir();
    const durum = () => Y(() => ({ h: hintLevel, el: [...document.querySelectorAll('#options-grid button')].map((x, i) => x.style.textDecoration === 'line-through' ? i : -1).filter(i => i >= 0).join(), kutu: !document.getElementById('hint-box').classList.contains('hidden'), tl: timeLeftMs, p: isPaused, i: currentIdx, y: wrongCount, a: answered }));
    const don = async bekle => { await y.reload(); await y.waitForTimeout(bekle || 1800); return durum(); };
    for (const n of [1, 2]) {
      await Y(n => { goToHome(); startQuiz(10, null); timerEnabled = false; for (let i = 0; i < n; i++) showHint(); }, n); const d0 = await durum(); const d1 = await don(2200);
      ok(n + '. ipucu kapatıp açınca korunur', d0.h === n && d1.h === n && d1.el === d0.el && d1.kutu && (n < 2 || d0.el.length > 0), JSON.stringify([d0, d1]));
      if (n === 2) { const s = await Y(() => { const s0 = score; handleAnswer(questions[currentIdx].correctIdx); const g = score - s0; nextQuestion(); return [g, hintLevel, hintPts(5)]; }); ok('devam edilen soruda ipucu kesintisi sürer, yeni soruda sıfırlanır', s[0] < 10 && s[1] === 0, s.join()); }
      await Y(() => goToHome()); await hazir();
    }
    await Y(() => { startQuiz(10); selectTimerMode(true); timerEnabled = true; questionDuration = 15; startTimer(); timeLeftMs = 9000; timerDeadlineMs = Date.now() + 9000; }); const t1 = await don(2500);
    ok('kalan süre baştan başlamaz (geçen zaman düşülür)', t1.tl > 2500 && t1.tl < 7500 && !t1.a, JSON.stringify(t1));
    await Y(() => { goToHome(); startQuiz(10); timerEnabled = true; questionDuration = 15; startTimer(); timeLeftMs = 8000; timerDeadlineMs = Date.now() + 8000; togglePause(); }); const t2 = await don(3000);
    ok('duraklatılmış test duraklatılmış açılır', t2.p && t2.tl > 7000 && t2.tl <= 8000, JSON.stringify(t2));
    await Y(() => { togglePause(); goToHome(); startQuiz(10); timerEnabled = true; questionDuration = 15; startTimer(); timeLeftMs = 700; timerDeadlineMs = Date.now() + 700; window.__yerYaz(); }); const t3 = await don(2500);
    ok('süresi dolmuş soru bir kez süre doldu sayılır', t3.a && t3.y === 1, JSON.stringify(t3));
    await Y(() => goToHome()); await y.waitForTimeout(300);
    // kayıt başarısız
    const k0 = await Y(() => { startQuiz(5); const eski = Storage.prototype.setItem; window.__eski = eski; Storage.prototype.setItem = function (k, v) { if (k === 'siga_avi_profile_v1') throw new DOMException('dolu', 'QuotaExceededError'); return eski.call(this, k, v); }; const t = userProfile.totalScore || 0; for (let i = 0; i < 5; i++) { handleAnswer(questions[currentIdx].correctIdx); nextQuestion(); } return { t, s: score }; });
    await y.waitForTimeout(7000); const k1 = await Y(() => ({ t: userProfile.totalScore, d: Object.keys(localStorage).filter(k => k.startsWith('siga_draft')).length }));
    ok('kayıt başarısızsa taslak durur, puan bellekte bekler', k1.d === 1 && k1.t === k0.t, JSON.stringify([k0, k1]));
    await Y(() => { Storage.prototype.setItem = window.__eski; goToHome(); }); await y.waitForTimeout(7000); const k2 = await Y(() => ({ t: userProfile.totalScore, d: Object.keys(localStorage).filter(k => k.startsWith('siga_draft')).length, p: JSON.parse(localStorage.getItem('siga_avi_profile_v1')).totalScore }));
    ok('yer açılınca kaydedilir ve taslak silinir, iki kez eklenmez', k2.d === 0 && k2.t === k0.t + k0.s && k2.p === k2.t, JSON.stringify([k0, k2]));
    // takım modu
    await Y(() => { openQuizSetup(); selectGameMode('team'); selectTeamCount(4); goToHome(); }); const g1 = await Y(() => gameMode); await y.reload(); await hazir(); const g2 = await Y(() => { openQuizSetup(); return [gameMode, selectedTeamCount]; });
    ok('takım modu ve takım sayısı hatırlanır, ana sayfada bireyseldir', g1 === 'single' && g2[0] === 'team' && g2[1] === 4, JSON.stringify([g1, g2]));
    await Y(() => { selectGameMode('single'); goToHome(); }); ok('tek kişilik seçilirse tek kişilik açılır', await Y(() => { openQuizSetup(); const r = gameMode === 'single'; goToHome(); return r; }));
    ok('devam ve kayıt: hata yok', !y.errs.length, y.errs[0]); await cx.close(); }
  // iki sekme
  { const cs = await b.newContext({ viewport: { width: 390, height: 800 } }); await cs.route(/^https?:/, r => r.request().url() === 'https://app.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: page0 }) : r.fulfill({ status: 404, body: '' }));
    const ac = async () => { const o = await cs.newPage(); await o.goto('https://app.test/'); await o.waitForTimeout(2800); await o.evaluate(() => document.querySelectorAll('#lnc-ov,.nt-ov').forEach(e => e.remove())); return o; };
    const o1 = await ac(), o2 = await ac(), coz = (o, n) => o.evaluate(n => { startQuiz(10); for (let i = 0; i < n; i++) { handleAnswer(questions[currentIdx].correctIdx); nextQuestion(); } return score; }, n);
    const t0 = await o1.evaluate(() => userProfile.totalScore || 0), a = await coz(o1, 2), c = await coz(o2, 3), say = o => o.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('siga_draft')).length);
    ok('iki sekmenin taslağı ayrı durur', await say(o1) === 2);
    await o1.evaluate(() => goToHome()); await o1.waitForTimeout(600); ok('bir sekmeden çıkmak diğerinin taslağını silmez', await say(o1) === 1);
    await o2.evaluate(() => goToHome()); await o2.waitForTimeout(600); const son = await o1.evaluate(() => [userProfile.totalScore, JSON.parse(localStorage.getItem('siga_avi_profile_v1')).totalScore]);
    ok('iki sekmenin puanı da korunur', await say(o1) === 0 && son[1] === t0 + a + c, JSON.stringify([t0, a, c, son])); await cs.close(); }

  console.log('Tüm test türleri, modlar, hesap değiştirme, dolu depolama, çevrimdışı');
  for (const vw of [390, 1280]) {
    const cx = await ctxOf(b, vw), y = await open(cx), Y = (f, a) => y.evaluate(f, a); const hazir = async () => { await y.waitForTimeout(2500); await Y(() => { document.querySelectorAll('#lnc-ov,.nt-ov').forEach(e => e.remove()); window.__lncOn = false; }); };
    await hazir();
    const turler = ['meaning_to_siga', 'siga_to_meaning', 'ar_to_siga', 'ar_to_meaning', 'siga_builder', 'confusables', 'emsile_muhtelife', 'ayet_hadis'], kotu = [];
    for (const t of turler) {
      const r = await Y(t => { goToHome(); openQuizSetup(); selectTestMode(t); selectVerb(t === 'siga_builder' ? 'nasara' : 'all'); selectTense('all'); const s0 = userProfile.totalScore || 0, h0 = quizHistory.length; startQuiz(5); const n = questions.length;
        for (let i = 0; i < n; i++) { const q = questions[currentIdx]; if (q.isBuilder) { const c = q.validCombos[0]; ['tense', 'number', 'gender', 'person'].forEach(k => selectBuilderPart(k, c[k])); submitSigaBuilder(); } else handleAnswer(q.correctIdx); nextQuestion(); } const g = score; goToHome(); return { n, g, ds: (userProfile.totalScore || 0) - s0, dh: quizHistory.length - h0, d: Object.keys(localStorage).filter(k => k.startsWith('siga_draft')).length }; }, t);
      if (!(r.n > 0 && r.g > 0 && r.ds === r.g && r.dh === 1 && r.d === 0)) kotu.push(t + JSON.stringify(r));
    }
    ok(vw + 'px: 8 test türü çözülür, her biri bir kez kaydedilir', !kotu.length, kotu.join(' | '));
    await Y(() => { openQuizSetup(); selectTestMode('siga_to_meaning'); selectVerb('all'); startQuiz(5); const q = questions[0]; handleAnswer((q.correctIdx + 1) % 4); goToHome(); retryWrongQuestions(); });
    ok(vw + 'px: yanlışları tekrar açılır', await Y(() => questions.length === 1 && document.querySelectorAll('#options-grid button').length > 1));
    ok(vw + 'px: zayıf sîga testi ve analiz ekranı açılır', await Y(() => { goToHome(); startWeakSigaQuiz(); const n = document.querySelectorAll('#options-grid button').length; goToHome(); openProgressScreen(); const t = document.body.innerText.includes(String(userProfile.totalScore)); goToHome(); return n > 1 && t; }));
    await Y(() => { openSurvivalScreen(); startSurvivalGame(); }); await y.waitForTimeout(300);
    for (let i = 0; i < 3; i++) { await Y(() => handleSurvivalTimeout()); await y.waitForTimeout(1500); }
    ok(vw + 'px: 3 canlı oyun oynanır ve biter', await Y(() => survLives === 0 && !document.getElementById('survival-gameover-panel').classList.contains('hidden'))); await Y(() => goToHome());
    await Y(() => { openEscapeScreen(); startEscapeGame(); }); await y.waitForTimeout(1500);
    ok(vw + 'px: Büyük Kaçış açılır', await Y(() => [...document.querySelectorAll('button')].filter(x => x.offsetParent).length > 1)); await Y(() => goToHome()); await y.waitForTimeout(300);
    ok(vw + 'px: yatay taşma yok', await Y(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
    ok(vw + 'px: hata yok', !y.errs.length, y.errs[0]);
    if (vw === 390) {
      // çevrimdışı
      await cx.setOffline(true); const of = await Y(() => { const s0 = userProfile.totalScore; startQuiz(5); for (let i = 0; i < 5; i++) { handleAnswer(questions[currentIdx].correctIdx); nextQuestion(); } const g = score; goToHome(); return [userProfile.totalScore - s0, g, JSON.parse(localStorage.getItem('siga_avi_profile_v1')).totalScore === userProfile.totalScore]; });
      await cx.setOffline(false); await y.waitForTimeout(500); ok('internet yokken test kaydedilir, bağlanınca iki kez sayılmaz', of[0] === of[1] && of[2] && await Y(s => userProfile.totalScore >= s, 0), JSON.stringify(of));
      // depolama tamamen dolu
      const dolu = await Y(() => { const eski = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException('dolu', 'QuotaExceededError'); }; let h = ''; try { startQuiz(5); for (let i = 0; i < 5; i++) { handleAnswer(questions[currentIdx].correctIdx); nextQuestion(); } goToHome(); } catch (e) { h = e.message; } Storage.prototype.setItem = eski; return h; });
      ok('depolama doluyken test çökmeden biter', dolu === '' && !y.errs.length, dolu || y.errs[0]);
      // hesap değiştirme
      const eskiKod = await Y(() => window.__sigaCode.get());
      await Y(() => { startQuiz(10); handleAnswer(questions[currentIdx].correctIdx); window.__yerYaz && window.__yerYaz(); window.__sigaCode.set('ASLAN-DENIZ-1111'); }); const s1 = await Y(() => userProfile.totalScore || 0); await Y(() => goToHome()); await y.waitForTimeout(500);
      const h = await Y(k => ({ d: Object.keys(localStorage).filter(x => x.startsWith('siga_draft')), k, s: userProfile.totalScore || 0 }), eskiKod);
      ok('kod değişince eski öğrencinin yarım testi yeni hesaba yazılmaz', h.s === s1 && h.d.every(x => x.includes(eskiKod)), JSON.stringify([s1, h]));
    }
    await cx.close();
  }

  console.log('Süre çubuğu');
  { const q = await open(ctx); await q.waitForTimeout(500); const sx = () => q.evaluate(() => new DOMMatrix(getComputedStyle(document.getElementById('timer-bar')).transform).a);
    await q.evaluate(() => { const o = document.getElementById('lnc-ov'); if (o) o.remove(); startQuiz(10); timerEnabled = true; questionDuration = 10; startTimer(); }); await q.waitForTimeout(2000); const s1 = await sx(); ok('çubuk süreyle birlikte azalır', s1 > .7 && s1 < .85, s1);
    await q.evaluate(() => togglePause()); await q.waitForTimeout(300); const s2 = await sx(); await q.waitForTimeout(700); const s3 = await sx(); ok('duraklatınca çubuk durur', Math.abs(s2 - s3) < .005, [s2, s3].join()); await q.evaluate(() => togglePause()); await q.waitForTimeout(1000); const s4 = await sx(); ok('devam edince kaldığı yerden akar', s4 < s3 - .06 && s4 > s3 - .16, [s3, s4].join());
    await q.evaluate(() => handleAnswer(questions[0].correctIdx)); const s5 = await sx(); await q.waitForTimeout(500); ok('cevaplayınca çubuk durur', Math.abs(await sx() - s5) < .005); await q.evaluate(() => nextQuestion()); await q.waitForTimeout(200); ok('yeni soruda çubuk dolu başlar', await sx() > .94); await q.evaluate(() => goToHome()); await q.close(); }

  console.log('Zorluk seviyeleri');
  const zl = await open(ctx); const zr = await zl.evaluate(() => { const o = {}; for (const m of LEVEL_MODES) for (const l of ['orta', 'zor']) { selectedTestMode = m; selectedVerb = 'all'; selectedTense = 'all'; buildLevel = l; const q = buildQuestions(300); buildLevel = 'kolay'; o[m + l] = q.length > 200 && q.every(x => x.lv === l && x.options.length === 4 && new Set(x.options.map(z => z.text)).size === 4 && x.options[x.correctIdx]); } selectedTestMode = 'meaning_to_siga'; buildLevel = 'zor'; o.gizli = buildQuestions(50).every(x => x.options.every(z => z.isArabic && z.note && !z.isMixed)); buildLevel = 'kolay'; o.kolay = buildQuestions(50).every(x => x.options.every(z => z.isMixed)); return o; });
  ok('4 modda Orta ve Zor: 4 farklı şık, doğru cevap var', Object.values(zr).every(Boolean), JSON.stringify(zr));
  await zl.evaluate(() => { selectTestMode('meaning_to_siga'); selectLevel('zor'); startQuiz(10); }); await zl.waitForTimeout(400);
  ok('Zor: sîga adı cevaptan önce gizli, sonra görünür', await zl.evaluate(() => { const v = () => [...document.querySelectorAll('.opt-note')].filter(e => e.offsetParent).length, a = v(); handleAnswer(questions[0].correctIdx); return a === 0 && v() === 4; }));
  await zl.evaluate(() => { stopTimer(); selectLevel('kolay'); goToHome(); });

  console.log('Güncellemeler penceresi');
  const p2 = await open(ctx);
  await p2.evaluate(() => window.openUpdates()); await p2.waitForTimeout(300);
  await p2.evaluate(() => { document.querySelector('.nt-card').scrollTop = 800; });
  ok('✕ kapatma düğmesi uzun pencerede var', await p2.evaluate(() => !!document.querySelector('.nt-xtop')));
  await p2.click('.nt-xtop'); ok('✕ pencereyi kapatır', await p2.evaluate(() => !document.querySelector('.nt-ov')));

  console.log('Görev linki (zayıf sîga + gramer)');
  const p3 = await open(ctx); await p3.evaluate(() => { sessionStorage.setItem('siga_role', 'admin'); });
  await p3.reload(); await p3.waitForTimeout(1800);
  const rs = await p3.evaluate(() => ['nasara', 'katele', 'ketebe'].map(v => { const e = EMSILE_DB.filter(x => x.verbId === v)[3]; return { v, s: e.siga, ar: e.ar, c: 3, t: 10 }; }));
  await p3.evaluate(r => { window.__classWeakGet = async () => r; }, rs);
  ok('görev kartı yöneticinin ana sayfasında; menüde ve Quiz Kur’da yok', await p3.evaluate(() => !!document.getElementById('gv-home').offsetParent && !document.getElementById('app-menu-gorev') && !document.getElementById('gv-open')));
  await p3.click('#gv-home-weak'); await p3.waitForTimeout(250); await p3.selectOption('#gv-gn', '5'); await p3.click('#gv-make'); await p3.waitForTimeout(300);
  const link = await p3.inputValue('#gv-link'); ok('görev linki üretildi', /#gorev=/.test(link));
  const t = await p3.evaluate(l => __gorev.decodeTask(l.split('#gorev=')[1]), link);
  ok('görev 3 sîga + 5 gramer içerir', t && t.w.length === 3 && t.g === 5 && t.n === 8, JSON.stringify(t));
  await p3.evaluate(() => { window.__scq = 0; const o = window.startCustomQuiz; window.startCustomQuiz = function (qs) { window.__scq = qs.length; return o.apply(this, arguments); }; });
  await p3.click('#gv-test'); await p3.waitForTimeout(300); await p3.click('#gv-start'); await p3.waitForTimeout(700);
  ok('görev 8 karışık soru başlatır', await p3.evaluate(() => window.__scq) === 8);
  await p3.evaluate(() => { goToHome(); openTaskBuilder(); }); await p3.selectOption('#gv-m', 'meaning_to_siga'); await p3.selectOption('#gv-vb', 'nasara'); await p3.selectOption('#gv-tn', 'mazi'); await p3.selectOption('#gv-n', '5'); await p3.selectOption('#gv-l', 'zor'); await p3.click('#gv-make');
  const kt = await p3.evaluate(() => __gorev.decodeTask(document.getElementById('gv-link').value.split('gorev=')[1])); ok('konudan görev: fiil, çekim, sayı, zorluk linkte', kt.vb === 'nasara' && kt.t === 'mazi' && kt.n === 5 && kt.l === 'zor', JSON.stringify(kt));
  await p3.click('#gv-test'); await p3.waitForTimeout(300); await p3.click('#gv-start'); await p3.waitForTimeout(600); ok('zor görev zor soru sorar', await p3.evaluate(() => questions.length === 5 && questions.every(x => x.lv === 'zor' && x.verbId === 'nasara') && buildLevel === 'kolay'));
  const pm = await open(ctx); await pm.evaluate(() => sessionStorage.setItem('siga_role', 'member')); await pm.reload(); await pm.waitForTimeout(900); ok('öğrencide görev oluşturma yok', await pm.evaluate(() => { openTaskBuilder(); return !document.getElementById('gv-home') && !document.getElementById('gv-make'); })); await pm.close();

  console.log('Tablo Doldurma');
  const p4 = await open(ctx); await p4.evaluate(() => openTableFillScreen('nasara')); await p4.waitForTimeout(400);
  await p4.click('#tf-go'); await p4.waitForTimeout(500);
  ok('satırda sağdan sola Müfred, Tesniye, Cem', await p4.evaluate(() => { const g = [...document.querySelectorAll('#tf-table .tf-g:not(.tf-head)')]; return g.map(x => x.children.length).join() === '3,3,3,3,2' && g.every(x => { const c = [...x.children].map(e => e.getBoundingClientRect()); return c.every((z, i) => !i || (z.left < c[i - 1].left && Math.abs(z.top - c[0].top) < 2)); }) && [...g[0].querySelectorAll('[data-i]')].map(e => e.dataset.i).join() === '0,1,2'; }));
  const n0 = await p4.evaluate(() => document.querySelectorAll('#tf-table .tf-blank').length);
  await p4.click('#tf-table .tf-blank');
  for (let k = 0; k < 12; k++) { const n = await p4.evaluate(() => document.querySelectorAll('#tf-table .tf-blank').length); if (n < n0) break; await p4.evaluate(k => document.querySelectorAll('#tf-chips .tf-chip:not(.used)')[k]?.click(), k); await p4.waitForTimeout(150); if (await p4.evaluate(() => document.querySelectorAll('#tf-table .tf-blank').length) >= n0) await p4.click('#tf-table .tf-blank'); }
  ok('doğru çip hücreyi doldurur', await p4.evaluate(() => document.querySelectorAll('#tf-table .tf-blank').length) < n0);
  ok('meçhul: yalnızca müteaddî fiillerde, yazımı ma’lûmdan farklı', await p4.evaluate(() => { const P = EMSILE_DB.filter(x => x.passive), m = new Set(EMSILE_DB.filter(x => !x.passive).map(x => x.verbId + x.ar)), at = (v, s) => (P.find(x => x.verbId === v && x.siga === s) || {}).ar; return P.length === 17 * 66 && !P.some(x => ['harace', 'celese', 'zehebe'].includes(x.verbId) || m.has(x.verbId + x.ar) || /undefined/.test(x.ar + x.meaning)) && at('nasara', 'Mâzî Meçhul – Müfred Müzekker Gâib') === 'نُصِرَ' && at('ehrace', 'Muzâri Meçhul – Müfred Müzekker Gâib') === 'يُخْرَجُ' && at('katele', 'Mâzî Meçhul – Müfred Müzekker Gâib') === 'قُوتِلَ' && at('allame', 'Emr-i Hâzır Meçhul – Müfred Müzekker') === 'لِتُعَل\u0651\u064Eمْ'; }));
  ok('meçhul: testlerde karışık gelir, Sîga Kur parçaları tanır', await p4.evaluate(() => { const s = [selectedTestMode, selectedVerb, selectedTense]; selectedTestMode = 'siga_builder'; selectedVerb = 'nasara'; selectedTense = 'mazi'; const q = buildQuestions(28); [selectedTestMode, selectedVerb, selectedTense] = s; const t = q.map(x => (x.correctParts || x.target || {}).tense || String(x.sigaLabel || x.sigaKey)); return q.length >= 20 && t.some(x => /Meçhul/.test(x)) && t.some(x => !/Meçhul/.test(x)); }));
  await p4.evaluate(() => { openTableFillScreen('nasara'); }); await p4.click('[data-g="mazi"]'); await p4.click('[data-vc="p"]'); await p4.click('#tf-go'); await p4.waitForTimeout(400);
  ok('meçhul: Tablo Doldurma ayrı 14’lük tablo açar', await p4.evaluate(() => document.querySelectorAll('#tf-table [data-i]').length === 14 && /[نُ]صِر/.test(document.querySelector('#tf-table').textContent + document.querySelector('#tf-chips').textContent)));

  console.log('Oturumum açık kalsın');
  const p5 = await ctx.newPage(); await p5.addInitScript(() => { try { localStorage.setItem('siga_keep_siga_role', 'member'); sessionStorage.removeItem('siga_role'); } catch (e) {} });
  await p5.goto('http://app.test/'); await p5.waitForTimeout(600);
  ok('kayıtlı rol yeni oturuma geri yüklenir', await p5.evaluate(() => sessionStorage.getItem('siga_role')) === 'member');

  console.log('Arkadaş Odası (çark)');
  { const q = await open(ctx); await q.evaluate(() => { const o = document.getElementById('lnc-ov'); if (o) o.remove(); openLiveMenu(); document.getElementById('lv-host').click(); }); ok('tek Oyun Kur düğmesi, beş oyun aynı sayfada', await q.evaluate(() => [...document.querySelectorAll('#lh-game-cards [data-g]')].map(e => e.dataset.g).join() === 'tt,rr,tower,ck,fetih' && !/Takımlı|Bireysel/i.test(document.getElementById('live-screen').innerText))); await q.close(); }
  const mk = async () => { const q = await open(ctx); await q.waitForTimeout(1800); await q.evaluate(() => { const o = document.getElementById('lnc-ov'); if (o) o.remove(); window.__lncOn = false; }); await q.evaluate(() => openLiveMenu()); await q.waitForTimeout(200); ok('Canlı Oyun ekranında Arkadaş Odası düğmesi yok', !(await q.$('#lv-wheel'))); await q.evaluate(() => __sigaWheel.open()); return q; };
  const A = await mk(); await A.fill('#wh-name', 'Ali'); await A.click('#wh-create'); await A.waitForSelector('#wh-pin'); const pin = (await A.textContent('#wh-pin')).trim();
  const B = await mk(); await B.fill('#wh-name', 'Veli'); await B.fill('#wh-pinin', pin); await B.click('#wh-join'); await B.waitForSelector('#wh-pin', { timeout: 5000 });
  await A.waitForTimeout(400); ok('iki kişi odada', await A.evaluate(() => __sigaWheel.state().members) === 2);
  ok('oda sahibine beş oyun kartı çıkar, ötekine çıkmaz', await A.evaluate(() => document.querySelectorAll('#wh-act [data-oyun]:not([disabled])').length === 5) && await B.evaluate(() => !document.querySelector('#wh-act [data-oyun]')));
  await A.bringToFront(); await A.click('#wh-spin'); await A.waitForTimeout(7000);
  const bossA = await A.evaluate(() => __sigaWheel.state().boss), bossB = await B.evaluate(() => __sigaWheel.state().boss);
  ok('çark bir başkan seçer ve iki cihaz aynı kişiyi görür', !!bossA && bossA === bossB);
  { const [K, D] = bossA === 'h' ? [A, B] : [B, A]; await K.bringToFront(); await K.click('[data-dk="3"]'); await K.click('[data-oyun="tt"]'); await K.waitForSelector('#lh-pin', { timeout: 8000 }); ok('karta dokununca oyun hazır ayarla kurulur', await K.evaluate(() => /^\d{4}$/.test(document.getElementById('lh-pin').textContent.trim())));
    await D.bringToFront(); await K.waitForFunction(() => +document.getElementById('lh-n').textContent === 1, null, { timeout: 12000 }).catch(() => {}); ok('arkadaş dokunmadan oyuna katılır', await K.evaluate(() => +document.getElementById('lh-n').textContent === 1), await D.evaluate(() => document.getElementById('live-screen').innerText.slice(0, 200))); }

  console.log('Bulut yedeği ve hata kaydı (sahte Firestore)');
  const page1 = HTML.replace('<head>', '<head><script>' + SEED + '</script>');
  const store = {}, errsPosted = []; let dropReply = false;
  const fctx = await b.newContext({ viewport: { width: 390, height: 800 } });
  const fh = r => {
    const u = r.request().url(), m = r.request().method();
    if (u === 'https://app.test/') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: page1 });
    if (/peerjs/.test(u)) return r.fulfill({ contentType: 'text/javascript', body: FAKE_PEER });
    let mm;
    if ((mm = /documents\/backups\/([0-9a-f]+)/.exec(u))) {
      if (m === 'PATCH') { const cu = store[mm[1]], pq = new URL(u).searchParams, ut = pq.get('currentDocument.updateTime'); if ((pq.get('currentDocument.exists') === 'false' && cu) || (ut && (!cu || cu.updateTime !== ut))) return r.fulfill({ status: 400, contentType: 'application/json', body: '{"error":{"status":"FAILED_PRECONDITION"}}' }); store[mm[1]] = Object.assign(JSON.parse(r.request().postData()), { updateTime: new Date().toISOString() + '#' + Math.random() }); if (dropReply) return r.abort(); return r.fulfill({ contentType: 'application/json', body: JSON.stringify(store[mm[1]]) }); }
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
  for (const x of fctx.pages()) await x.close(); // önceki bölümün 777 puanlı sayfası aynı koda yazmasın
  for (const k of Object.keys(store)) delete store[k];
  const fctx2 = await b.newContext({ viewport: { width: 390, height: 800 } }); await fctx2.route(/^https?:/, fh);
  const dev = async c => { const x = await c.newPage(); x.on('dialog', d => d.accept()); await x.goto('https://app.test/'); await x.waitForTimeout(1200); return x; };
  const DA = await dev(fctx), DB = await dev(fctx2);
  const setP = (x, tot, n) => x.evaluate(([t, k]) => { userProfile.totalScore = t; userProfile.totalQuizzes = k; }, [tot, n]);
  // uygulamanın kendi otomatik eşitlemesi sürüyorsa istek atlanır (90 sn'de bir yeniden dener); testte bitmesini bekle
  const sync = async x => { let bz = 0; while (await x.evaluate(() => __backup.busy()) && bz < 50) { bz++; await x.waitForTimeout(100); } if (bz) console.log('    (otomatik eşitleme sürüyordu, ' + bz * 100 + ' ms beklendi)'); return x.evaluate(() => __backup.cloudSync(false)); };
  const tot = x => x.evaluate(() => userProfile.totalScore);
  const cloudTot = () => JSON.parse(Object.values(store)[0].fields.d.stringValue).userProfile.totalScore;
  await setP(DA, 100, 3); await sync(DA); ok('cihaz DA buluta 100 puan yazar', cloudTot() === 100);
  const peek = await DB.evaluate(async () => { const r = await __backup.cloudPeek('KARTAL-YILDIZ-4821'); if (r) __backup.cloudAdopt('KARTAL-YILDIZ-4821', r); return r && r.tot; });
  ok('cihaz DB girişte bulut ilerlemesini bulur ve yükler', peek === 100 && await tot(DB) === 100);
  await setP(DB, 200, 4); await sync(DB); ok('DB ilerler ve buluta yazar', cloudTot() === 200);
  await sync(DA); ok('DA açılınca DB\'nin ilerlemesini alır', await tot(DA) === 200);
  await setP(DA, 300, 5); await setP(DB, 250, 5); await sync(DB); await sync(DA); for (let i = 0; i < 20 && cloudTot() !== 350; i++) await DA.waitForTimeout(150);
  ok('iki cihazda ayrı kazanılan puanlar toplanır (200 + 100 + 50)', await tot(DA) === 350 && cloudTot() === 350, String(cloudTot()));
  await sync(DB); ok('DB de birleşmiş ilerlemeyi alır', await tot(DB) === 350);
  let lost = 0, base = 350; for (let k = 0; k < 6; k++) { const hi = base + 30 + k; await setP(DA, base + 20, 10 + k); await setP(DB, base + 10 + k, 10 + k); base = hi; await Promise.all([sync(DA), sync(DB)]); for (let i = 0; i < 40 && cloudTot() !== hi; i++) await DA.waitForTimeout(150); await sync(DB); await sync(DA); if (cloudTot() !== hi || await tot(DA) !== hi || await tot(DB) !== hi) lost++; }
  ok('iki cihaz tam aynı anda eşitlerse puan kaybolmaz (6 deneme)', lost === 0, String(lost));
  dropReply = true; await setP(DA, base + 40, 20); await sync(DA); dropReply = false; await sync(DA); await sync(DB);
  ok('cevabı kaybolan yazma puanı ikinci kez eklemez', cloudTot() === base + 40 && await tot(DA) === base + 40 && await tot(DB) === base + 40, String(cloudTot())); base += 40;
  dropReply = true; await setP(DA, base + 40, 21); await sync(DA); dropReply = false; await setP(DB, base + 5, 21); await sync(DB); await sync(DA); await sync(DB);
  ok('cevap kaybolmuşken öteki cihaz da ilerlerse toplam doğru', cloudTot() === base + 45 && await tot(DA) === base + 45 && await tot(DB) === base + 45, String(cloudTot()));
  const mg = await DA.evaluate(() => { const mk = (t, q, x) => ({ userProfile: { totalScore: t, totalQuizzes: q, totalQuestions: q * 10, totalCorrect: q * 5, sigaStats: x.ss }, quizHistory: [], leitner: { items: x.l }, extra: { yol: JSON.stringify(x.y), lb: JSON.stringify(x.lb) } }); const D = 864e5, a = mk(120, 3, { ss: { k1: { total: 2 } }, l: { p: { box: 1, nextReviewAt: 10 * D }, r: { box: 2, nextReviewAt: 5 * D } }, y: { 'n:1': { s: 3, b: 100 } }, lb: { wk: 'W2', w: 60, mo: 'M', m: 60, best: 4 } }), b = mk(110, 2, { ss: { k2: { total: 1 } }, l: { p: { box: 2, nextReviewAt: 11 * D } }, y: { 'n:1': { s: 1, b: 70 }, 'n:2': { s: 2, b: 90 } }, lb: { wk: 'W2', w: 50, mo: 'M', m: 50, best: 9 } }); const m = { tot: 100, n: 1, q: 10, c: 5, lb: { wk: 'W2', w: 40, mo: 'M', m: 40 } }; const o = __backup.mergeData(a, b, m), y = JSON.parse(o.extra.yol), l = JSON.parse(o.extra.lb); return [o.userProfile.totalScore, o.userProfile.totalQuizzes, Object.keys(o.userProfile.sigaStats).length, Object.keys(o.leitner.items).length, o.leitner.items.p.box, y['n:1'].s, y['n:2'].s, l.w, l.best].join(); });
  ok('birleştirmede yıldız, tekrar kutusu, haftalık puan ve rekor da korunur', mg === '130,4,2,2,1,3,2,70,9', mg);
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
  await mB.evaluate(() => { __sigaCode.set('ASLAN-KALEM-4321'); document.getElementById('siga-gate')?.remove(); }); await mB.waitForTimeout(1500); await mB.evaluate(() => document.querySelectorAll('.nt-ov').forEach(e => e.remove())); for (let i = 0; i < 20 && !await mB.evaluate(() => { document.querySelectorAll('.nt-ov').forEach(e => e.remove()); return !!document.querySelector('.mey-ov'); }); i++) await mB.waitForTimeout(400);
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
  const teker = async () => { await hp.mouse.move(195, 300); await hp.mouse.wheel(0, 400); await hp.waitForTimeout(900); return hp.evaluate(() => scrollY); };
  ok('açılış ekranı açıkken alttaki sayfa kaymaz ve görünmez', await teker() === 0 && await hp.evaluate(() => getComputedStyle(document.getElementById('welcome-screen')).visibility === 'hidden' && getComputedStyle(document.getElementById('aa-nav')).visibility === 'hidden'));
  await hp.evaluate(() => document.getElementById('lnc-s').click()); await hp.waitForTimeout(500);
  ok('seçimden sonra sayfa yeniden görünür ve kayar', await teker() > 0 && await hp.evaluate(() => getComputedStyle(document.getElementById('welcome-screen')).visibility === 'visible')); await hp.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  ok('Ders Çalış → seçim kapanır, ders sekmesi açılır', await hp.evaluate(() => !document.getElementById('lnc-ov') && !document.getElementById('welcome-hub-study').classList.contains('hidden')));
  ok('sade ana sayfa: Devam Et ve Yolculuk kartı var, arama gizli', await hp.evaluate(() => !!document.getElementById('hm2-go') && !!document.querySelector('#welcome-hub-study .hm2-added') && getComputedStyle(document.getElementById('home-search')).display === 'none'));
  await hp.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus')); }); await hp.waitForTimeout(2600);
  ok('arka plandan dönünce seçim ekranı tekrar çıkmaz', await hp.evaluate(() => !document.getElementById('lnc-ov')));
  await hp.evaluate(() => goToHome('game')); await hp.waitForTimeout(400);
  ok('Oyun Oyna: Meydan Oku var; Canlı Oyun ve Sıralama kartı yok', await hp.evaluate(() => !!document.getElementById('hm2-mey') && ![...document.querySelectorAll('#welcome-hub-game button')].some(e => e.offsetParent && /Canlı Oyun|Sıralama/.test(e.textContent))));
  ok('sıralama yalnız kupa düğmesinde; alt çubukta Canlı var; 🆕 ve Takım Yarışı yok', await hp.evaluate(() => !!document.getElementById('nt-lb-pill')?.offsetParent && (() => { const x = document.getElementById('nt-lb-pill').getBoundingClientRect(), y = document.getElementById('nt-kt-pill').getBoundingClientRect(); return x.top === y.top && y.left > x.right && x.width === y.width && Math.abs((x.left + y.right) / 2 - innerWidth / 2) < 3; })() && !document.getElementById('nt-mi-lb') && !document.getElementById('nt-lb-card') && !document.getElementById('nt-upd-pill') && !document.getElementById('mode-team-btn') && !!document.querySelector('#aa-nav [data-k="live"]') && !!document.querySelector('#app-menu-btn .nt-dot')));
  await hp.evaluate(() => document.getElementById('hm2-mey').click()); await hp.waitForTimeout(400);
  ok('Oyun Modu’nda hiçbir kart iki kez çıkmaz', await hp.evaluate(async () => { for (let i = 0; i < 3; i++) { goToHome('study'); await new Promise(r => setTimeout(r, 150)); goToHome('game'); await new Promise(r => setTimeout(r, 400)); } const t = [...document.querySelectorAll('#welcome-hub-game .hm2-card b')].filter(e => e.offsetParent).map(e => e.textContent); return t.length === 2 && new Set(t).size === 2; }));
  ok('Yolculuk istasyon adı kırpılmaz, sonraki istasyona binmez', await hp.evaluate(() => { __yol.open(); const n = [...document.querySelectorAll('.yl-node')].slice(0, 12), v = n.every((e, i) => { const l = e.querySelector('.yl-lbl').getBoundingClientRect(); const nx = document.querySelectorAll('.yl-node')[i + 1].getBoundingClientRect(); return getComputedStyle(e).overflow === 'visible' && l.bottom <= nx.top; }); __yol.close(); return v; }));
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
  console.log('Geri bildirim');
  { const fx = await b.newContext({ viewport: { width: 390, height: 800 } }); const posts = [], commits = [], pushes = []; let reward = null, ships = null, kat = null, oldPush = false;
    await fx.route(/^https?:/, r => { const q = r.request(), u = q.url(), j = o => r.fulfill({ contentType: 'application/json', body: JSON.stringify(o) });
      if (u === 'https://app.test/') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML });
      if (/documents\/feedback\?/.test(u)) { posts.push(JSON.parse(q.postData()).fields); posts.id = new URL(u).searchParams.get('documentId'); return j({}); }
      if (/documents\/rewards\//.test(u)) return reward ? j({ fields: { r: { mapValue: { fields: reward } }, ...(ships ? { u: { mapValue: { fields: ships } } } : {}) } }) : r.fulfill({ status: 404, body: '' });
      if (/config\/katki/.test(u)) return kat ? j({ fields: kat }) : r.fulfill({ status: 404, body: '{}' });
      if (/documents\/push\//.test(u)) { const F = JSON.parse(q.postData()).fields; if (oldPush && F.s) return r.fulfill({ status: 403, body: '{}' }); pushes.push(F); return j({}); }
      if (/documents:commit/.test(u)) { commits.push(JSON.parse(q.postData()).writes); return j({}); }
      if (/runQuery/.test(u) && /"feedback"/.test(q.postData() || '')) return j([{ document: { name: 'x/feedback/abc_1', fields: { sid: { stringValue: 'abc' }, name: { stringValue: 'Ali <b>Veli</b>' }, m: { stringValue: 'Tablolar daha büyük olsun' }, t: { integerValue: String(Date.now()) } } } }]);
      return r.fulfill({ status: 404, body: '' }); });
    const f = await fx.newPage(); const ferr = []; f.on('pageerror', e => ferr.push(e.message)); await f.goto('https://app.test/'); await f.waitForTimeout(1200);
    await f.evaluate(() => { document.getElementById('siga-gate')?.remove(); sessionStorage.setItem('siga_role', 'member'); __sigaCode.set('ASLAN-KALEM-4321'); });
    await f.waitForTimeout(4500); await f.evaluate(() => { document.querySelectorAll('.nt-ov,#lnc-ov').forEach(e => e.remove()); __fb.open(); }); await f.waitForTimeout(300);
    await f.fill('#fb-text', 'kısa'); await f.click('#fb-send'); ok('çok kısa mesaj gönderilmez', posts.length === 0);
    await f.fill('#fb-text', 'Tablolar daha büyük olsun'); await f.click('#fb-send'); await f.waitForTimeout(600);
    ok('mesaj kodsuz, kimlik özetiyle gönderilir', posts.length === 1 && !JSON.stringify(posts[0]).includes('ASLAN') && posts.id.startsWith(posts[0].sid.stringValue + '_') && /inceleyecek/.test(await f.textContent('#fb-list')));
    const bal = () => f.evaluate(() => __mkt.balance()); await f.evaluate(() => { for (let i = 0; i < 3; i++) __mkt.earnDay(100, 'x'); }); const b0 = await bal();
    reward = { [posts.id]: { integerValue: '100' } }; await f.evaluate(() => __fb.check(true)); await f.waitForTimeout(400); const b1 = await bal();
    await f.evaluate(() => __fb.check(true)); await f.waitForTimeout(400);
    ok('ödül günlük 100 sınırına takılmaz ve bir kez ödenir', b1 === b0 + 100 && await bal() === b1, b0 + '/' + b1 + '/' + await bal());
    ok('listede ödül görünür', /Harika • \+100/.test(await f.textContent('#fb-list')));
    // fikri güncellemeye giren öğrenci
    await f.evaluate(() => { __fb.close(); document.getElementById('fb-note')?.remove(); const k = 'siga_fb_v1_ASLAN-KALEM-4321', o = JSON.parse(localStorage.getItem(k)); o.n = []; localStorage.setItem(k, JSON.stringify(o)); document.querySelectorAll('.nt-ov,#cel-ov,.skin-ov').forEach(e => e.remove()); goToHome(); });
    ships = { [posts.id]: { integerValue: String(Date.now()) }, eski_1: { integerValue: String(Date.now() - 40 * 864e5) } }; await f.evaluate(() => __fb.check(true)); await f.waitForTimeout(3600);
    ok('fikri eklenene pencere çıkar', await f.evaluate(() => { const t = (document.getElementById('fb-note') || {}).textContent || ''; return /Fikrin uygulamaya eklendi/.test(t) && /Tablolar daha büyük/.test(t) && !/Dirhem/.test(t); }));
    if (process.env.SHOT) await f.screenshot({ path: '/tmp/fk1.png' });
    await f.evaluate(() => { document.querySelector('#fb-note button').click(); return __fb.check(true); }); await f.waitForTimeout(3400); ok('haber bir kez verilir', await f.evaluate(() => !document.getElementById('fb-note')));
    kat = { n: { mapValue: { fields: { aaa: { stringValue: 'Can <i>Er</i>' }, [posts[0].sid.stringValue]: { stringValue: 'Ali Veli' }, ccc: { stringValue: 'Ece Ak' } } } }, r: { mapValue: { fields: { aaa_1: { integerValue: '100' }, aaa_2: { integerValue: '75' }, ccc_1: { integerValue: '25' }, silinen_1: { integerValue: '100' }, [posts.id]: { integerValue: '50' } } } }, u: { mapValue: { fields: { [posts.id]: { timestampValue: '2026-12-23T10:00:00Z' } } } } };
    await f.evaluate(() => { document.getElementById('nt-kt-pill').click(); }); await f.waitForTimeout(500);
    ok('katkı listesi: eklenen fikir önde, silinen kişi yok, HTML işlenmez', await f.evaluate(() => { const r = [...document.querySelectorAll('#kt-list .lb-row')].map(e => e.textContent); return r.length === 3 && /Ali VeliSEN.*1 fikri uygulamada/.test(r[0]) && /Can <i>Er<\/i>.*2 faydalı/.test(r[1]) && /Ece/.test(r[2]); }), await f.evaluate(() => document.getElementById('kt-list')?.textContent));
    if (process.env.SHOT) await f.screenshot({ path: '/tmp/fk2.png' });
    kat.u.mapValue.fields.aaa_1 = { timestampValue: new Date().toISOString() }; kat.d = { mapValue: { fields: { aaa_1: { stringValue: 'Tablolar <u>büyüdü</u>' } } } };
    await f.evaluate(() => { document.querySelectorAll('.nt-ov,#news-bar').forEach(e => e.remove()); __news.ideaCheck(true); }); await f.waitForTimeout(500);
    ok('eklenen fikir adsız duyurulur, 💡 düğmesinde nokta çıkar', await f.evaluate(() => (document.getElementById('news-bar') || {}).textContent === '💡Bir öğrencinin fikri uygulamaya eklendi: Tablolar <u>büyüdü</u>' && document.getElementById('nt-kt-pill').classList.contains('yeni')), await f.evaluate(() => document.getElementById('news-bar')?.textContent));
    if (process.env.SHOT) await f.screenshot({ path: '/tmp/fk1.png' });
    await f.evaluate(() => { document.getElementById('news-bar')?.click(); return __news.ideaCheck(true); }); await f.waitForTimeout(900); ok('aynı duyuru ikinci kez çıkmaz', await f.evaluate(() => !document.getElementById('news-bar')));
    await f.evaluate(() => { document.querySelectorAll('.nt-ov').forEach(e => e.remove()); openUpdates(); }); await f.waitForTimeout(400); ok('Güncellemeler penceresinde ad yok', await f.evaluate(() => { const t = document.querySelector('.nt-ov').textContent; return !t.includes('Can <i>') && !t.includes('Ali Veli'); }));
    await f.evaluate(() => { document.querySelectorAll('.nt-ov').forEach(e => e.remove()); openContrib(); }); await f.waitForTimeout(500); ok('adlar ve eklenen fikirler 💡 penceresinde, nokta söner', await f.evaluate(() => { const t = document.getElementById('kt-ideas').textContent; return t.includes('Can <i>Er</i>') && t.includes('Tablolar <u>büyüdü</u>') && !document.getElementById('nt-kt-pill').classList.contains('yeni'); }), await f.evaluate(() => document.getElementById('kt-ideas').textContent));
    { const kapat = async ac => { await f.evaluate(() => document.querySelectorAll('.nt-ov').forEach(e => e.remove())); await f.evaluate(ac); await f.waitForTimeout(900); if (!await f.evaluate(() => { const x = document.querySelector('.nt-ov .nt-xtop'); return !!x && x.offsetParent !== null; })) return false; await f.click('.nt-ov .nt-xtop'); return f.evaluate(() => !document.querySelector('.nt-ov')); };
      ok('Fikir verenler penceresi çarpıyla kapanır', await kapat(() => { openContrib(); })); ok('Sıralama penceresi çarpıyla kapanır', await kapat(() => { openLeaderboard(); })); }
    { const cx = await ctxOf(b); await cx.route('http://app.test/', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML.replace('<head>', '<head><script>' + SEED + '</script>') })); await cx.route(/documents\/leaderboard/, r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ documents: [['a1', 'Ali Veli', 50], ['a2', 'İsimsiz oyuncu', 90], ['a3', 'KALEM-••21', 70], ['a4', 'Can Demir', 10]].map(([id, lbl, n]) => ({ name: 'x/leaderboard/' + id, fields: { lbl: { stringValue: lbl }, tot: { integerValue: String(n) } } })) }) }));
      const q = await open(cx); await q.evaluate(() => { document.querySelectorAll('#lnc-ov,.nt-ov').forEach(e => e.remove()); openLeaderboard('t'); }); await q.waitForTimeout(1200);
      const t = await q.evaluate(() => (document.querySelector('.lb-card') || {}).textContent || '');
      ok('sıralamada adsız oyuncular görünmez, adlılar görünür', t.includes('Ali Veli') && t.includes('Can Demir') && !t.includes('İsimsiz') && !t.includes('••'), t.slice(0, 160)); await cx.close(); }
    ok('sıralama ve geri bildirim pencerelerinde katkı listesi yok', await f.evaluate(() => { document.querySelectorAll('.nt-ov').forEach(e => e.remove()); __fb.open(); const a = !document.getElementById('fb-top'); __fb.close(); return a && !document.getElementById('lb-kt'); }));
    if (process.env.SHOT) await f.screenshot({ path: '/tmp/fk2.png' });
    await f.evaluate(() => { document.querySelectorAll('.nt-ov').forEach(e => e.remove()); Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: { ready: Promise.resolve({ pushManager: { getSubscription: async () => ({ toJSON: () => ({ endpoint: 'https://fcm.googleapis.com/x', keys: { p256dh: 'p', auth: 'a' } }) }) } }) } }); });
    oldPush = true; await f.evaluate(() => __push.subscribe()); ok('eski kurallarda abonelik kimliksiz yine yazılır', pushes.length === 1 && !pushes[0].s);
    oldPush = false; await f.evaluate(() => __fb.open()); await f.waitForTimeout(200);
    for (let i = 0; i < 3; i++) { await f.fill('#fb-text', 'Başka bir öneri numara ' + i); await f.click('#fb-send'); await f.waitForTimeout(300); }
    ok('mesaj sayısı sınırsız', posts.length === 4);
    await f.evaluate(() => { window.__copied = []; window.__copy = async v => { __copied.push(v); return true; }; });
    await f.click('#fb-list [data-cp="0"]'); ok('öğrenci kendi mesajını kopyalar', await f.evaluate(() => __copied[0] === 'Başka bir öneri numara 2'));
    await f.evaluate(() => { __fb.close(); sessionStorage.setItem('siga_role', 'admin'); sessionStorage.setItem('siga_admin_tok', JSON.stringify({ idToken: 'x', refreshToken: 'y', exp: Date.now() + 9e6 })); openAdminPanel('fb'); }); await f.waitForTimeout(700);
    ok('panelde mesaj güvenli gösterilir, 4 derece var', await f.evaluate(() => /Tablolar daha büyük/.test(document.getElementById('ap-body').textContent) && !document.querySelector('#ap-body b b') && document.querySelectorAll('[data-rate]').length === 4));
    await f.evaluate(() => { window.__copied = []; window.__copy = async v => { __copied.push(v); return true; }; });
    await f.click('[data-fcopy="abc_1"]'); ok('panelde mesaj kopyalanır', await f.evaluate(() => __copied[0] === 'Tablolar daha büyük olsun' && /Kopyalandı/.test(document.querySelector('[data-fcopy]').textContent)));
    await f.click('[data-rate="50"]'); await f.waitForTimeout(400);
    const w = commits.find(c => /feedback/.test(JSON.stringify(c))) || [];
    ok('işaretleyince mesaj ve ödül belgesi yazılır', w.length === 2 && w[0].update.fields.r.integerValue === '50' && /rewards\/abc$/.test(w[1].update.name) && w[1].updateMask.fieldPaths[0] === 'r.`abc_1`');
    ok('verilen ödül düşürülemez, yükseltilebilir', await f.evaluate(() => [...document.querySelectorAll('[data-rate]')].map(e => e.disabled).join() === 'true,true,false,false'));
    ok('derece katkı listesine de yazılır, mesaj metni yazılmaz', commits.some(c => /config\/katki$/.test(c[0].update?.name) && c[0].updateMask.fieldPaths.join() === 'r.`abc_1`,n.`abc`') && !JSON.stringify(commits).includes('Tablolar daha'));
    const c0 = commits.length; await f.click('[data-ship="abc_1"]'); ok('haber göndermeden önce onay ister', commits.length === c0 && await f.evaluate(() => /herkes görecek/.test(document.getElementById('ap-body').textContent))); await f.fill('#ap-idea', 'Tablolar büyütüldü');
    if (process.env.SHOT) await f.screenshot({ path: '/tmp/fk3.png' });
    await f.click('[data-ship="abc_1"]'); await f.waitForTimeout(400); const c1 = commits.slice(c0);
    ok('güncelleme yapıldı: mesaj, öğrenci ve katkı belgesi yazılır', c1.length === 2 && c1[0][0].update.fields.u && /rewards\/abc$/.test(c1[0][1].update.name) && c1[1][0].updateTransforms[0].fieldPath === 'u.`abc_1`' && c1[1][0].update.fields.d.mapValue.fields.abc_1.stringValue === 'Tablolar büyütüldü' && await f.evaluate(() => /Yayınlandı: Tablolar büyütüldü/.test(document.querySelector('[data-ship]').textContent)), JSON.stringify(c1));
    const c2 = commits.length; await f.click('[data-ship="abc_1"]'); await f.fill('#ap-idea', 'Yazı düzeltildi'); await f.click('[data-ship="abc_1"]'); await f.waitForTimeout(300); ok('yayınlanan yazı düzeltilir, yeniden bildirim gitmez', commits.length === c2 + 1 && !commits[c2][0].updateTransforms && commits[c2][0].updateMask.fieldPaths.includes('d.`abc_1`'));
    ok('geri bildirim: hata yok', !ferr.length, ferr.join('|')); await fx.close(); }
  console.log('Kupa yolu, süre, meçhul anlamları');
  { const kx = await b.newContext({ viewport: { width: 390, height: 800 } }); await kx.route(/^https?:/, r => r.request().url() === 'https://app.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }) : r.fulfill({ status: 404, body: '' }));
    const k = await kx.newPage(); const kerr = []; k.on('pageerror', e => kerr.push(e.message)); await k.goto('https://app.test/'); await k.waitForTimeout(1200);
    await k.evaluate(() => { document.getElementById('siga-gate')?.remove(); sessionStorage.setItem('siga_role', 'member'); __sigaCode.set('ASLAN-KALEM-4321'); });
    ok('meçhul anlamları zamirle düzgün', await k.evaluate(() => { const m = (v, s) => EMSILE_DB.find(x => x.verbId === v && x.siga === s).meaning; return m('nasara', 'Mâzî Meçhul – Müfred Müzekker Muhatab') === '(Sen erkek) sana yardım edildi' && m('katele', 'Emr-i Hâzır Meçhul – Müfred Müzekker') === '(Sen erkek) seninle savaşılsın!' && m('ketebe', 'Mâzî Meçhul – Müfred Müzekker Muhatab') === '(Sen erkek) yazıldın' && !EMSILE_DB.some(x => x.passive && /kendisiyle|yardım edilesin|undefined/.test(x.meaning)); }));
    await k.evaluate(() => { userProfile.totalScore = 900; openRankPopup(); }); await k.waitForTimeout(300);
    ok('kupa yolu: rütbeler, ödüller, bulunduğun durak', await k.evaluate(() => { const o = document.getElementById('ky-ov'); return o.querySelectorAll('.ky-st.rank').length === 15 && /Buradasın • 900/.test(o.querySelector('.here').textContent) && /Avatar/.test(o.textContent) && /teması/.test(o.textContent) && o.querySelector('.here').getBoundingClientRect().top < 800; }));
    await k.click('#ky-ov [data-close]'); ok('kupa yolu kapanır', await k.evaluate(() => !document.getElementById('ky-ov')));
    ok('süre sayılır, iki kayıt birleşince iki katına çıkmaz', await k.evaluate(async () => { const real = Date.now; let t = real(); Date.now = () => t; window.dispatchEvent(new Event('pointerdown')); document.dispatchEvent(new Event('visibilitychange')); for (let i = 0; i < 6; i++) { t += 10000; __time.tick(); } Date.now = real; const s = __time.stats(), raw = localStorage.getItem('siga_time_v1_ASLAN-KALEM-4321'); return s.today >= 60 && s.total === s.today && __time.merge(raw, raw) === raw && __time.read(__time.report()).week === s.week; }));
    await k.evaluate(() => { document.querySelectorAll('.nt-ov,#lnc-ov').forEach(e => e.remove()); openProgressScreen(); });
    ok('İlerleme ekranında süre kartı', await k.evaluate(() => /geçirdiğin süre/.test(document.getElementById('time-card').textContent)));
    ok('süre yedeğe dahil', await k.evaluate(() => !!__backup.buildBackup().extra.time));
    ok('yeni bölümlerde hata yok', !kerr.length, kerr.join('|')); await kx.close(); }
  console.log('Sandık, ödül bildirimi, mod');
  { let rw = false; const sx = await b.newContext({ viewport: { width: 390, height: 800 } }); await sx.addInitScript(() => sessionStorage.setItem('siga_role', 'member'));
    await sx.route(/^https?:/, r => r.request().url() === 'https://app.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }) : rw && /documents\/rewards\//.test(r.request().url()) ? r.fulfill({ contentType: 'application/json', body: JSON.stringify({ fields: { r: { mapValue: { fields: { z_1: { integerValue: '75' } } } } } }) }) : r.fulfill({ status: 404, body: '' }));
    const q = await sx.newPage(); const qerr = []; q.on('pageerror', e => qerr.push(e.message)); await q.goto('https://app.test/'); await q.waitForTimeout(1200);
    await q.evaluate(() => { sessionStorage.setItem('siga_role', 'member'); __sigaCode.set('ASLAN-KALEM-4321'); __sigaName.set('ASLAN-KALEM-4321', 'Ali Veli'); ['siga_lb_name_ok_', 'siga_nm_warn_v1_'].forEach(k => localStorage.setItem(k + 'ASLAN-KALEM-4321', '1')); document.getElementById('siga-gate')?.remove(); });
    await q.waitForTimeout(2500); const clean = () => q.evaluate(() => document.querySelectorAll('.nt-ov').forEach(e => e.remove()));
    await clean(); await q.evaluate(() => document.getElementById('lnc-s')?.click()); await q.waitForTimeout(800); await clean();
    const vis = () => q.evaluate(() => ['#welcome-tabs', '#daily-goal', '#welcome-hub-study', '#welcome-hub-game', '#aa-nav [data-k="quiz"]', '#aa-nav [data-k="live"]', '#aa-nav [data-k="mode"]'].map(s => { const e = document.querySelector(s); return e && e.offsetParent !== null && e.getBoundingClientRect().height > 0 ? 1 : 0; }).join(''));
    const v1 = await vis(); ok('ders modunda yalnız ders içeriği', v1 === '0010101', v1);
    await q.click('#aa-nav [data-k="mode"]'); await q.waitForTimeout(500); const v2 = await vis(); ok('oyun modunda yalnız oyun içeriği', v2 === '0001011', v2);
    await clean(); rw = true; await q.evaluate(() => __fb.check(true)); await q.waitForTimeout(3600); await clean(); await q.waitForTimeout(3200);
    ok('ödül kazanana bilgi penceresi', await q.evaluate(() => /Çok faydalı/.test((document.getElementById('fb-note') || {}).textContent || '')));
    await q.click('#fb-note button'); await q.waitForTimeout(3200); ok('Tamam deyince tekrar çıkmaz', await q.evaluate(() => !document.getElementById('fb-note')));
    await clean(); await q.evaluate(() => { userProfile.totalScore = 1000; }); await q.waitForTimeout(3000);
    ok('rütbe atlayınca sandık açılır', await q.evaluate(() => /Rütbe atladın/.test((document.getElementById('sd-ov') || {}).textContent || '')));
    const b0 = await q.evaluate(() => __mkt.balance()), pl = await q.evaluate(() => __chest.plan(2));
    const sr = await q.evaluate(() => { const A = __chest.soruYap(2), k = [...document.querySelectorAll('#sd-ov .sq-o .n')].map(e => e.textContent).join(); document.querySelector('#sd-ov .sd-x').click(); const kap = !document.getElementById('sd-ov') && !__mkt.opened(2); __chest.open(2, true); const ayni = [...document.querySelectorAll('#sd-ov .sq-o .n')].map(e => e.textContent).join() === k && document.querySelectorAll('#sd-ov .option-btn').length === 4; document.querySelector('#sd-ov [data-k="' + A.correctIdx + '"]').click(); document.querySelector('#sd-ov [data-k="' + (A.correctIdx + 1) % 4 + '"]').click(); return { kap, ayni, iki: __mkt.soru(2) === 2, acilmadi: !__mkt.opened(2) }; });
    ok('sandıktan önce soru gelir; kapatıp açınca soru değişmez, cevap bir kez verilir', Object.values(sr).every(Boolean), JSON.stringify(sr)); await q.click('#sd-ov .sq-r .sd-ok');
    await q.waitForFunction(() => /dokun/.test((document.querySelector('.sn-ip p') || {}).textContent), null, { timeout: 30000 }); for (let k = 0; k < 3; k++) { await q.evaluate(() => { const c = document.querySelector('.sd-chest'); c.click(); c.click(); }); await q.waitForTimeout(700); }
    await q.waitForSelector('.sd-ok', { timeout: 20000 }); await q.waitForFunction(a => document.querySelector('.sn-odul b').textContent === '+' + a, pl.amt * 2, { timeout: 20000 });
    ok('3 dokunuşta sandık açılır, ödül verilir (çift dokunuş sayılmaz)', await q.evaluate(a => __mkt.balance() === a.b0 + a.amt && document.querySelector('.sd-stars').textContent.length === a.st, { b0, amt: pl.amt * 2, st: pl.stars }));
    await q.click('.sd-ok'); ok('aynı sandık ikinci kez açılmaz', await q.evaluate(() => !__chest.open(2) && !__chest.open(9)));
    await q.evaluate(() => openRankPopup()); await q.waitForTimeout(300);
    ok('kupa yolunda açılmamış ve açılmış sandık', await q.evaluate(() => !!document.querySelector('#ky-ov [data-chest="1"]') && !document.querySelector('#ky-ov [data-chest="2"]') && /Sandık açıldı/.test(document.getElementById('ky-ov').textContent)));
    ok('sandık/mod: hata yok', !qerr.length, qerr.join('|')); await sx.close(); }
  console.log('Profil, rozet, tema, çerçeve');
  { const px = await b.newContext({ viewport: { width: 390, height: 800 } }); await px.addInitScript(() => sessionStorage.setItem('siga_role', 'member')); const lq = [];
    await px.route(/^https?:/, r => { const u = r.request().url(), d = r.request().postData() || ''; if (u === 'https://app.test/') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }); if (/runQuery/.test(u) && /"tot"/.test(d)) { lq.push(d); return r.fulfill({ contentType: 'application/json', body: JSON.stringify([{ document: { name: 'x/leaderboard/baska', fields: { tot: { integerValue: '50' } } } }]) }); } return r.fulfill({ status: 404, body: '' }); });
    const q = await px.newPage(); const perr = []; q.on('pageerror', e => perr.push(e.message)); await q.goto('https://app.test/'); await q.waitForTimeout(1200);
    await q.evaluate(() => { sessionStorage.setItem('siga_role', 'member'); __sigaCode.set('ASLAN-KALEM-4321'); __sigaName.set('ASLAN-KALEM-4321', 'Ali Veli'); ['siga_lb_name_ok_', 'siga_nm_warn_v1_'].forEach(k => localStorage.setItem(k + 'ASLAN-KALEM-4321', '1')); document.getElementById('siga-gate')?.remove(); });
    await q.waitForTimeout(2500); const clean = () => q.evaluate(() => document.querySelectorAll('.nt-ov,#cel-ov').forEach(e => e.remove()));
    await clean(); await q.evaluate(() => document.getElementById('lnc-s')?.click()); await q.waitForTimeout(600); await clean();
    await q.evaluate(() => { const k = 'siga_mkt_v1_ASLAN-KALEM-4321', o = JSON.parse(localStorage.getItem(k) || '{}'); o.e = Object.assign({ seed: 3000 }, o.e, { seed: 3000 }); localStorage.setItem(k, JSON.stringify(o)); });
    const bg = () => q.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--ar-bg').trim() + getComputedStyle(document.body).backgroundColor); const bg0 = await bg();
    await q.evaluate(() => __mkt.open('theme', 't_lavanta')); await q.waitForTimeout(300); const bg1 = await bg();
    ok('tema markette denenir ve ön izlemesi görünür', bg1 !== bg0 && await q.evaluate(() => document.querySelectorAll('#mkt-ov .skt').length === 2 && !!document.querySelector('#mkt-ov .skp[data-skin="lavanta"]') && __skin.theme() === ''));
    await q.evaluate(() => __mkt.close()); await q.waitForTimeout(300); ok('almadan çıkınca eski tema döner', await bg() === bg0);
    ok('alınan tema bütün arayüzü boyar', await q.evaluate(() => __mkt.buy('t_lavanta')) && await bg() === bg1 && await q.evaluate(() => ['', 'arena', 'saha', 'blok', 'murekkep'].every(u => { const R = document.documentElement; if (u) R.setAttribute('data-ui', u); else R.removeAttribute('data-ui'); R.classList.toggle('kv', !u); const v = getComputedStyle(R).getPropertyValue('--ar-bg').trim(); return v === '#E5D8FB'; })));
    ok('mağaza değere göre sıralı', await q.evaluate(() => { __mkt.open('badge'); const v = [...document.querySelectorAll('#mkt-ov .gr')[0].querySelectorAll('.it')].map(b => __mkt.items[b.dataset.id].p); __mkt.close(); return v.length > 5 && v.every((x, i) => !i || v[i - 1] <= x); }));
    ok('yeni eşyaların kodu benzersiz', await q.evaluate(() => { const s = Object.values(__mkt.items).filter(i => i.c).map(i => i.k + i.c); return new Set(s).size === s.length; }));
    await q.evaluate(() => { document.documentElement.removeAttribute('data-ui'); document.documentElement.classList.add('kv'); __mkt.open('ring', 'altin'); }); await q.waitForTimeout(200);
    ok('çerçeve ön izlemesi üç yerde görünür', await q.evaluate(() => document.querySelectorAll('#mkt-ov .frp .av2.fr-altin').length === 3));
    await q.evaluate(() => { __mkt.buy('altin'); __mkt.close(); }); await q.waitForTimeout(200);
    ok('çerçeve ana sayfadaki avatarda', await q.evaluate(() => { const e = document.getElementById('skin-av'), s = getComputedStyle(e, '::after'); return e.classList.contains('fr-altin') && /conic/.test(s.backgroundImage) && getComputedStyle(e).overflow === 'visible'; }));
    const tm = await q.evaluate(async () => { const real = Date.now; let sh = 0; Date.now = () => real() + sh; startQuiz(5); const n = questions.length; for (let i = 0; i < n; i++) { sh += 8000; timerDeadlineMs = 0; handleAnswer(questions[currentIdx].correctIdx); nextQuestion(); } await new Promise(r => setTimeout(r, 500)); Date.now = real; return { n, a: __prof.avg(), p: Object.values(__prof.state().p).reduce((x, y) => x + y, 0), c: correctCount }; });
    ok('soru süresi ölçülür, kusursuz quiz sayılır', tm.n === 5 && tm.a.n === 5 && tm.a.s >= 8 && tm.a.s < 8.6 && tm.p === 1, JSON.stringify(tm));
    await q.evaluate(() => { openProgressScreen(); }); ok('İlerleme’de saniye ortalaması', await q.evaluate(() => /8,\d sn/.test(document.getElementById('spd-card').textContent) && /5 soruya göre/.test(document.getElementById('spd-card').textContent)));
    await q.evaluate(() => { goToHome(); document.querySelectorAll('.nt-ov,#cel-ov,#sd-ov').forEach(e => e.remove()); userProfile.dailyLog = {}; for (let i = 0; i < 31; i++) { const d = new Date(Date.now() - (i + 340) * 864e5); userProfile.dailyLog[d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')] = 5; } });
    await q.evaluate(() => { const N = Date.now(); for (let i = 190; i >= 0; i -= 5) __prof.lead(true, N - i * 864e5); });
    const bd = await q.evaluate(() => Object.keys(__prof.award().b)); ok('1 yıllık, 30 gün seri, 6 aylık lider rozetleri', ['uye365', 'seri30', 'lider180', 'kus1'].every(k => bd.includes(k)) && !bd.includes('seri100'), bd.join());
    ok('ara 10 günü aşınca liderlik baştan sayılır, rozet kalır', await q.evaluate(() => { const N = Date.now(); __prof.lead(true, N + 20 * 864e5); const o = __prof.state(); return o.l.s === N + 20 * 864e5 && !!o.b.lider180; }));
    const n0 = lq.length; await q.evaluate(() => { userProfile.totalScore = 900; return __prof.leader(true); }); ok('liderlik tek belge okur', lq.length === n0 + 1 && /"limit":1/.test(lq[n0]) && await q.evaluate(() => __prof.state().l.s > 0));
    await q.waitForTimeout(300); await clean(); await q.evaluate(() => document.querySelectorAll('#sd-ov').forEach(e => e.remove())); await q.click('#skin-av'); await q.waitForTimeout(300);
    const pt = await q.evaluate(() => document.getElementById('pf-ov').textContent); ok('profilde istenen bilgiler var', ['Ali Veli', 'Uygulamada geçen süre', 'Toplam puan', 'Toplam quiz', 'Kusursuz quiz', 'En çok doğru yaptığın fiil', 'Envanterim', 'Altın çerçeve', 'Lavanta', '6 aylık lider'].every(x => pt.includes(x)), pt.slice(0, 300));
    ok('profilde hata bilgisi yok', !/zorlan|yanlış|hata/i.test(pt)); await q.click('#pf-ov [data-p="x"]');
    ok('profil yedekte, birleşince sayılar iki katına çıkmaz', await q.evaluate(() => { const v = __backup.buildBackup().extra.prof; return !!v && JSON.stringify(JSON.parse(__prof.merge(v, v)).p) === JSON.stringify(JSON.parse(v).p); }));
    await q.evaluate(() => { __mkt.close(); });
    ok('kutudan yalnız kendi değerinde, sende olmayan eşya çıkar; fiyat bir kez düşer', await q.evaluate(() => { const K = 'siga_mkt_v1_' + __sigaCode.get(), eski = localStorage.getItem(K); for (let i = 0; i < 30; i++) __mkt.reward('kutu' + i, 100); const sonuc = ['box1', 'box2', 'box3'].every(id => { const B = __mkt.boxes[id], pool = __mkt.boxPool(id), seen = new Set(); if (!pool.length) return false; for (let k = 0; k < pool.length; k++) { const b = __mkt.balance(), w = __mkt.box(id); const i = __mkt.items[w]; if (!i || seen.has(w) || !pool.includes(w) || i.p < B.min || i.p > B.max || i.k === 'ui' || i.e || __mkt.balance() !== b - B.p) return false; seen.add(w); } const b = __mkt.balance(); return __mkt.box(id) === '' && __mkt.balance() === b; }); if (eski == null) localStorage.removeItem(K); else localStorage.setItem(K, eski); return sonuc; }));
    ok('profil: hata yok', !perr.length, perr.join('|')); await px.close(); }
  console.log('Arka planda çizim');
  { for (const noW of [false, true]) { const wx = await b.newContext({ viewport: { width: 390, height: 800 } }); await wx.addInitScript(n => { sessionStorage.setItem('siga_role', 'member'); if (n) delete window.Worker; if (n) window.Worker = undefined; }, noW);
      await wx.route(/^https?:/, r => r.request().url() === 'https://app.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }) : r.fulfill({ status: 404, body: '' }));
      const q = await wx.newPage(); const we = []; q.on('pageerror', e => we.push(e.message)); q.on('console', m => { if (m.type() === 'error' && !/Failed to load|HTTP response code .404/.test(m.text())) we.push(m.text()); }); await q.goto('https://app.test/'); await q.waitForTimeout(800);
      await q.evaluate(() => { __sigaCode.set('ASLAN-KALEM-4321'); __sigaName.set('ASLAN-KALEM-4321', 'Ali Veli'); ['siga_lb_name_ok_', 'siga_nm_warn_v1_'].forEach(k => localStorage.setItem(k + 'ASLAN-KALEM-4321', '1')); }); await q.reload();
      await q.waitForFunction(() => window.__kv && __kv.S.O && __kv.S.O.ready, null, { timeout: 30000 }); await q.evaluate(() => document.getElementById('lnc-s').click()); await q.waitForFunction(() => __kv.S.H && (document.querySelector('.hm2-st canvas') || {}).width > 10, null, { timeout: 30000 });
      const n = await q.evaluate(() => { const c = document.querySelector('.kv-top canvas'), d = c.getContext('2d').getImageData(c.width / 2 | 0, c.height / 2 | 0, 1, 1).data; return { a: __kv.S.arka || 0, px: d[3] }; });
      ok(noW ? 'işçi yoksa sahne yine çizilir' : 'sahneler arka plandaki işçide çizilir', n.px === 255 && (noW ? n.a === 0 : n.a >= 8) && !we.length, JSON.stringify(n) + we.join('|')); await wx.close(); } }
  console.log('Canlı sahneler, sandık ve katmanlar');
  { const mk = async (u, anim) => { const c = await b.newContext({ viewport: { width: 390, height: 800 } }); await c.addInitScript(UCYOK); await c.addInitScript(([u, anim]) => { const C = 'ASLAN-KALEM-4321'; sessionStorage.setItem('siga_role', 'member'); localStorage.setItem('siga_anim_v1', anim); if (u) localStorage.setItem('siga_ui_v1', u); if (!localStorage.getItem('siga_mkt_v1_' + C)) localStorage.setItem('siga_mkt_v1_' + C, JSON.stringify({ e: { seed: 6000 }, c: {}, own: u ? { ['ui_' + u]: 1 } : {}, on: u ? { ui: 'ui_' + u } : {}, ot: 1 })); ['siga_lb_name_ok_', 'siga_nm_warn_v1_'].forEach(k => localStorage.setItem(k + C, '1')); localStorage.setItem('siga_chest_seen_' + C, '9'); }, [u, anim]);
      await c.route(/^https?:/, r => r.request().url() === 'https://app.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }) : r.fulfill({ status: 404, body: '' })); const q = await c.newPage(); q.errs = []; q.on('pageerror', e => q.errs.push(e.message)); q.on('console', m => { if (m.type() === 'error' && !/Failed to load|HTTP response code .404/.test(m.text())) q.errs.push(m.text()); });
      await q.goto('https://app.test/'); await q.waitForTimeout(500); await q.evaluate(() => { __sigaCode.set('ASLAN-KALEM-4321'); __sigaName.set('ASLAN-KALEM-4321', 'Ali Veli'); }); await q.reload(); await q.waitForSelector('#lnc-ov', { timeout: 15000 }); await q.waitForTimeout(900); return q; };
    for (const u of ['arena', 'saha', 'blok', 'murekkep']) { const q = await mk(u, 'full'); const a = await q.evaluate(() => !!document.querySelector('#lnc-ov>.fxs i')); await q.click('#lnc-g'); await q.waitForTimeout(2400);
      const h = await q.evaluate(() => ({ home: !document.getElementById('lnc-ov') && !document.getElementById('fx-w') && document.documentElement.dataset.mode === 'game', fx: !!document.querySelector('#welcome-screen>.fxs') && !!document.querySelector('.hm2-gm>.fxs') }));
      await q.evaluate(() => { document.querySelectorAll('.nt-ov,#cel-ov').forEach(e => e.remove()); startQuiz(5); }); await q.waitForTimeout(300); await q.keyboard.press(String.fromCharCode(97 + await q.evaluate(() => questions[currentIdx].correctIdx))); await q.waitForTimeout(120); if (!await q.evaluate(() => answered)) await q.evaluate(() => handleAnswer(questions[currentIdx].correctIdx)); await q.waitForTimeout(80);
      const k = await q.evaluate(() => ({ hit: document.getElementById('options-grid').classList.contains('fx-hit'), ok: document.querySelectorAll('.option-btn.is-ok').length })); await q.evaluate(() => { nextQuestion(); }); const cl = await q.evaluate(() => !document.getElementById('options-grid').classList.contains('fx-hit')); await q.evaluate(() => handleAnswer((questions[currentIdx].correctIdx + 1) % questions[currentIdx].options.length)); const ms = await q.evaluate(() => document.getElementById('options-grid').classList.contains('fx-miss'));
      ok(u + ': açılış, geçiş, ana sayfa ve cevap animasyonu', a && h.home && h.fx && k.hit && k.ok === 1 && cl && ms && !q.errs.length, JSON.stringify([a, h, k, cl, ms, q.errs])); await q.context().close(); }
    { const q = await mk('arena', 'calm'); ok('Sakin seviyede sahne yok, tek dokunuşla geçilir', await q.evaluate(() => !document.querySelector('.fxs'))); await q.click('#lnc-s'); await q.waitForTimeout(300); ok('Sakin: hemen ana sayfa', await q.evaluate(() => !document.getElementById('lnc-ov') && !document.getElementById('fx-w'))); await q.context().close(); }
    { const q = await mk('saha', 'full'); await q.evaluate(() => document.documentElement.classList.add('kv-lite')); await q.waitForTimeout(400); ok('Hafif seviyede sürekli hareket yok', await q.evaluate(() => !document.getAnimations().some(a => a.effect.target && a.effect.target.closest && a.effect.target.closest('.fxs') && a.effect.getTiming().iterations === Infinity))); await q.context().close(); }
    { const q = await mk('', 'full'); await q.waitForFunction(() => __kv.S.O && __kv.S.O.ready, null, { timeout: 30000 }); ok('kervan: bulut katmanı ve fenerle titreyen ışık', await q.evaluate(() => !!document.querySelector('.kv-sky .c') && /translate3d/.test(document.querySelector('.kv-ltw').style.transform)));
      await q.evaluate(() => document.getElementById('lnc-s').click()); await q.waitForTimeout(900); await q.evaluate(() => { document.querySelectorAll('.nt-ov,#cel-ov').forEach(e => e.remove()); userProfile.totalScore = 8000; }); const n0 = await q.evaluate(() => __kv.S.arka);
      await q.evaluate(() => __yol.open()); await q.waitForFunction(() => [...document.querySelectorAll('.yl-land canvas')].some(c => c.width > 50), null, { timeout: 30000 }); ok('harita zemini işçide çizilir', await q.evaluate(n => __kv.S.arka > n, n0)); await q.evaluate(() => __yol.close()); await q.waitForTimeout(500);
      await q.evaluate(() => { openRankPopup(); document.querySelector('.ky-scroll').scrollTop = 420; }); const t0 = await q.evaluate(() => document.querySelector('.ky-scroll').scrollTop); ok('kupa yolu üstte ve arka plan kilitli', await q.evaluate(() => getComputedStyle(document.getElementById('ky-ov')).zIndex === '9450' && document.documentElement.style.overflow === 'hidden'));
      await q.evaluate(() => __chest.open(3)); await q.keyboard.press('Escape'); await q.evaluate(() => { __mkt.soruYaz(3, false); __chest.open(3); }); await q.keyboard.press('Escape'); ok('Esc yalnız sandığı kapatır', await q.evaluate(() => !document.getElementById('sd-ov') && !!document.getElementById('ky-ov') && !__mkt.opened(3)));
      await q.evaluate(() => { localStorage.setItem('siga_sandik_basit', '1'); __chest.open(3); }); ok('çizim kapalıyken sade sandık açılır', await q.evaluate(() => !!document.querySelector('#sd-ov .sd-stage'))); for (let i = 0; i < 4; i++) { await q.evaluate(() => document.querySelector('.sd-chest').click()); if (i === 3) await q.keyboard.press('Escape'); await q.waitForTimeout(560); } await q.waitForTimeout(700);
      ok('açılırken Esc ödülü bozmaz', await q.evaluate(() => __mkt.opened(3) && !!document.querySelector('.sd-ok'))); await q.click('.sd-ok'); ok('Al: kaydırma korunur, düğme güncellenir', await q.evaluate(t => document.querySelector('.ky-scroll').scrollTop === t && !document.querySelector('[data-chest="3"]') && document.querySelectorAll('#ky-ov .ky-sd.got').length === 1, t0));
      await q.keyboard.press('Escape'); ok('Esc kupa yolunu kapatır, kilit açılır', await q.evaluate(() => !document.getElementById('ky-ov') && document.documentElement.style.overflow === '')); ok('kervan sahneleri: hata yok', !q.errs.length, q.errs.join('|')); await q.context().close(); } }
  console.log('Seri coşkusu, haritada yürüyüş, akıcılık');
  for (const u of ['', 'saha']) { const c = await b.newContext({ viewport: { width: 390, height: 800 } }); await c.addInitScript(u => { const C = 'ASLAN-KALEM-4321'; sessionStorage.setItem('siga_role', 'member'); if (!localStorage.getItem('siga_anim_v1')) localStorage.setItem('siga_anim_v1', 'full'); if (u) localStorage.setItem('siga_ui_v1', u); if (!localStorage.getItem('siga_mkt_v1_' + C)) localStorage.setItem('siga_mkt_v1_' + C, JSON.stringify({ e: { seed: 6000 }, c: {}, own: u ? { ['ui_' + u]: 1 } : {}, on: u ? { ui: 'ui_' + u } : {}, ot: 1 })); ['siga_lb_name_ok_', 'siga_nm_warn_v1_'].forEach(k => localStorage.setItem(k + C, '1')); localStorage.setItem('siga_chest_seen_' + C, '14'); }, u);
    await c.route(/^https?:/, r => r.request().url() === 'https://app.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }) : r.fulfill({ status: 404, body: '' })); const q = await c.newPage(), er = []; q.on('pageerror', e => er.push(e.message)); q.on('console', m => { if (m.type() === 'error' && !/Failed to load|HTTP response code .404/.test(m.text())) er.push(m.text()); });
    await q.goto('https://app.test/'); await q.waitForTimeout(500); await q.evaluate(() => { __sigaCode.set('ASLAN-KALEM-4321'); __sigaName.set('ASLAN-KALEM-4321', 'Ali Veli'); }); await q.reload(); await q.waitForSelector('#lnc-ov', { timeout: 15000 }); if (!u) { await q.waitForFunction(() => __kv.S.O && __kv.S.O.ready, null, { timeout: 30000 }); ok('deve yürüyüşü hazır karelerden', await q.evaluate(() => __kv.S.O.wk.c.width > 500 && /rotate/.test(__kv.S.O.ln[0].style.transform))); }
    await q.evaluate(() => document.getElementById('lnc-s').click()); await q.waitForTimeout(900); await q.evaluate(() => { document.querySelectorAll('.nt-ov,#cel-ov').forEach(e => e.remove()); __yol.play(__yol.nodes()[0]); }); await q.waitForTimeout(200);
    const lg = await q.evaluate(() => { const L = [], n = questions.length, ans = ok => handleAnswer(ok ? questions[currentIdx].correctIdx : (questions[currentIdx].correctIdx + 1) % questions[currentIdx].options.length); for (let i = 0; i < n; i++) { ans(i !== 3); const e = document.getElementById('fx-sk'); L.push(e ? e.className : ''); nextQuestion(); if (document.getElementById('fx-sk')) L.push('kaldı'); } return L; });
    ok((u || 'kervan') + ': seri 3 doğruda kutlanır, yanlışta sıfırlanır', JSON.stringify(lg) === JSON.stringify(['', '', 't1', '', '', '', 't1', '']), JSON.stringify(lg));
    await q.waitForTimeout(700); await q.evaluate(() => document.querySelectorAll('.nt-ov,#cel-ov').forEach(e => e.remove())); ok((u || 'kervan') + ': yürüyüş sıraya alındı', await q.evaluate(() => window.__yolWalk && __yolWalk.to === 1 && !!document.getElementById('yc-map'))); await q.evaluate(() => document.getElementById('yc-map').click()); await q.waitForSelector('.fx-wk', { timeout: 5000 }); const p1 = await q.evaluate(() => ({ t: document.querySelector('.fx-wk').style.transform, w: document.querySelector('.yl-node[data-i="1"]').classList.contains('fx-wait') })); await q.waitForTimeout(2900);
    ok((u || 'kervan') + ': yolcu yürür, kilit açılır', p1.w && await q.evaluate(t => { const e = document.querySelector('.fx-wk'); return (!e || e.style.transform !== t) && !document.querySelector('.fx-wait') && document.querySelector('.yl-node.cur').dataset.i === '1'; }, p1.t)); await q.evaluate(() => __yol.close()); await q.waitForTimeout(400); await q.evaluate(() => __yol.open()); await q.waitForTimeout(700); ok((u || 'kervan') + ': ikinci açılışta yürümez', await q.evaluate(() => !document.querySelector('.fx-wk,.fx-wait')));
    ok((u || 'kervan') + ': görünmeyen süsler durur', await q.evaluate(() => new Promise(r => { const o = document.getElementById('yol-ov'); o.scrollTop = o.scrollHeight; setTimeout(() => r(document.querySelector('.yl-node.cur').classList.contains('fx-off')), 500); })));
    ok((u || 'kervan') + ': iki kötü ölçümde seviye iner, "Tam" seçiliyse inmez', await q.evaluate(() => { __kv.S.lv = 2; __flow.verdict(60); __flow.verdict(60); const a = __kv.S.lv; localStorage.setItem('siga_anim_v1', 'auto'); __flow.verdict(60); const m = __kv.S.lv; __flow.verdict(60); return a === 2 && m === 2 && __kv.S.lv === 1 && document.documentElement.classList.contains('kv-lite'); }));
    ok((u || 'kervan') + ': hata yok', !er.length, er.join('|')); await c.close(); }
  console.log('Tam ekran arka plan');
  for (const u of ['', 'arena', 'saha', 'blok', 'murekkep']) { const c = await b.newContext({ viewport: { width: 390, height: 800 } }); await c.addInitScript(u => { const C = 'ASLAN-KALEM-4321'; sessionStorage.setItem('siga_role', 'member'); if (u) { localStorage.setItem('siga_ui_v1', u); localStorage.setItem('siga_mkt_v1_' + C, JSON.stringify({ e: { seed: 6000 }, c: {}, own: { ['ui_' + u]: 1 }, on: { ui: 'ui_' + u }, ot: 1 })); } ['siga_lb_name_ok_', 'siga_nm_warn_v1_'].forEach(k => localStorage.setItem(k + C, '1')); }, u);
    await c.route(/^https?:/, r => r.request().url() === 'https://app.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }) : r.fulfill({ status: 404, body: '' })); const q = await c.newPage(), er = []; q.on('pageerror', e => er.push(e.message));
    await q.goto('https://app.test/'); await q.waitForTimeout(500); await q.evaluate(() => { __sigaCode.set('ASLAN-KALEM-4321'); __sigaName.set('ASLAN-KALEM-4321', 'Ali Veli'); }); await q.reload(); await q.waitForSelector('#lnc-ov', { timeout: 15000 }); if (!u) await q.waitForFunction(() => __kv.S.O && __kv.S.O.ready, null, { timeout: 30000 }); await q.evaluate(() => document.getElementById('lnc-s').click()); await q.waitForTimeout(1500);
    if (!u) await q.waitForFunction(() => __kv.S.H, null, { timeout: 30000 });
    const r = await q.evaluate(u => { scrollTo(0, 9999); if (u) { const s = getComputedStyle(document.getElementById('welcome-screen'), '::before'); return s.position === 'fixed' && parseFloat(s.height) >= innerHeight && s.backgroundImage.startsWith('url('); } const t = document.querySelector('.kv-top'), bx = t.getBoundingClientRect(), k = t.querySelector('canvas'), d = k.getContext('2d').getImageData(k.width / 2 | 0, k.height - 3, 1, 1).data; return bx.top === 0 && bx.height >= innerHeight && d[3] === 255; }, u);
    ok((u || 'kervan') + ': arka plan tüm ekranı kaplar, kaydırınca durur', r && !er.length, er.join('|')); await c.close(); }
  console.log('Blok Atölyesi kabuğu');
  { const cx = await ctxOf(b), y = await open(cx), Y = (f, a) => y.evaluate(f, a); await y.waitForTimeout(1500); const px = () => Y(() => ['tas', 'kayrak', 'tugla', 'cini', 'ceviz', 'gun', 'gece'].filter(k => document.documentElement.style.getPropertyValue('--px-' + k)).join());
    ok('başka arayüzde doku üretilmez, logo gizlidir', await px() === '' && await Y(() => { const e = document.querySelector('.blk-logo'); return !e || getComputedStyle(e).display === 'none'; }));
    await Y(() => { window.__say = 0; const o = HTMLCanvasElement.prototype.toDataURL; HTMLCanvasElement.prototype.toDataURL = function () { window.__say++; return o.apply(this, arguments); }; document.querySelectorAll('#lnc-ov,.nt-ov').forEach(e => e.remove()); __ui.preview('blok'); }); await y.waitForTimeout(500);
    ok('blok açılınca dokular bir kez üretilir', /^tas,kayrak,tugla,cini,ceviz,(gun|gece)$/.test(await px()), await px()); const n1 = await Y(() => window.__say);
    await Y(() => { __ui.preview(''); }); await y.waitForTimeout(200); await Y(() => __ui.preview('blok')); await y.waitForTimeout(300); ok('tekrar açılınca yeniden üretilmez', n1 === 10 && await Y(() => window.__say) === n1, String(n1));
    ok('günlük hedef yüzdesi şeride yazılır', await Y(() => /^\d+$/.test(document.documentElement.style.getPropertyValue('--gun').trim())));
    await Y(() => { startQuiz(5); timerEnabled = true; questionDuration = 15; startTimer(); timeLeftMs = 4000; timerDeadlineMs = Date.now() + 4000; }); await y.waitForTimeout(500);
    ok('süre barı son saniyelerde kırmızıdır', await Y(() => getComputedStyle(document.getElementById('timer-bar')).backgroundColor === 'rgb(229, 57, 53)'));
    ok('Arapça yazı tipi korunur', await Y(() => { const e = document.createElement('span'); e.className = 'arabic-text'; document.body.appendChild(e); const f = getComputedStyle(e).fontFamily, a = document.documentElement.dataset.ui; e.remove(); return a === 'blok' && /Amiri|Noto Naskh/.test(f); }));
    // sesler: sahte ses bağlamı her düğümü sayar
    await Y(() => { goToHome(); const par = () => ({ setValueAtTime(v) { window.__gm = Math.max(window.__gm, this.g ? v : 0); }, exponentialRampToValueAtTime(v) { window.__gm = Math.max(window.__gm, this.g ? v : 0); }, linearRampToValueAtTime() {}, value: 0 }); window.__sf = 0; window.__gm = 0; window.__on = 0; const dg = k => { const o = { connect() {}, start() { window.__on++; }, stop() {}, frequency: par(), Q: par(), gain: par(), type: '' }; o.gain.g = true; if (k) o.buffer = null; return o; };
      audioCtx = { state: 'running', get currentTime() { return window.__sf; }, sampleRate: 8000, destination: {}, resume: () => Promise.resolve(), createOscillator: () => dg(), createGain: () => dg(), createBiquadFilter: () => dg(), createBufferSource: () => dg(1), createBuffer: (a, n) => ({ sampleRate: 8000, getChannelData: () => new Float32Array(n) }) }; soundEnabled = true; });
    const say = f => Y(f => { window.__on = 0; window.__gm = 0; window.__sf += 1; new Function(f)(); return [window.__on, +window.__gm.toFixed(3)]; }, f);
    const sd = await say("playTone('correct')"), sy = await say("playTone('wrong')"), sp = await say("__blokSes.patla()"), sa = await say("playTone('finish','al')"), sm = await say("playTone('finish')"), sf = await say("__blokSes.patla({fitil:true})");
    ok('blok sesleri çalar, ses düzeyi en çok .18', [sd, sy, sp, sa, sm, sf].every(a => a[0] > 0 && a[1] <= .18) && sf[0] === 1 && sa[0] === 6 && sm[0] === 8, JSON.stringify([sd, sy, sp, sa, sm, sf]));
    ok('patlama 400 ms içinde yinelenmez', await Y(() => { window.__sf += 1; __blokSes.patla(); window.__on = 0; window.__sf += .3; __blokSes.patla(); const a = window.__on; window.__sf += .2; __blokSes.patla(); return a === 0 && window.__on > 0; }));
    ok('ses kapalıyken blok sesi çalmaz', await Y(() => { soundEnabled = false; window.__on = 0; window.__sf += 1; playTone('correct'); __blokSes.patla(); __blokSes.tik(); soundEnabled = true; return window.__on === 0; }));
    // yolculuk, sandık
    await Y(() => __yol.open()); await y.waitForTimeout(400); ok('yolculukta beş bölge ve patika çizilir', await Y(() => document.querySelectorAll('#yol-ov .blk-b').length === 5 && document.querySelectorAll('.blk-ad').length === 5 && document.querySelectorAll('#yol-ov .yl-route').length === 1)); await Y(() => document.getElementById('yl-close').click());
    ok('başka arayüzde sesler ve bölgeler eskisi gibi', await Y(() => { __ui.preview('arena'); window.__on = 0; window.__sf += 1; playTone('correct'); const a = window.__on === 3 && !__blokSes.patla(); __yol.open(); const b = !document.querySelector('.blk-b') && !!document.querySelector('.yl-route'); document.getElementById('yl-close').click(); __ui.preview(''); return a && b; }));
    ok('blok kabuğu: hata yok', !y.errs.length, y.errs[0]); await cx.close(); }
  // Yeni Fiiller: derste olmayan fiiller
  { const cx = await ctxOf(b), y = await open(cx), Y = (f, a) => y.evaluate(f, a); await Y(() => { sessionStorage.setItem('siga_role', 'member'); }); await y.reload(); await y.waitForTimeout(1200); await Y(() => { document.querySelectorAll('#lnc-ov,.nt-ov').forEach(e => e.remove()); goToHome('study'); });
    ok('yeni fiillerin çekim tablosu eksiksiz, dersteki hiçbir fiil yok', await Y(() => { const D = __ek.db(), E = Object.values(__ek.EK), kok = Object.values(VERBS).map(v => (v.mezidType || '') + v.c1 + v.c2 + v.c3); return E.length === 50 && E.every(v => D.filter(x => x.verbId === v.id).length > 70) && !D.some(x => /undefined|null/.test(x.ar + x.meaning)) && !E.some(v => kok.includes((v.mezidType || '') + v.c1 + v.c2 + v.c3)); }));
    ok('örnek çekimler doğru', await Y(() => { const g = (n, s) => { const v = Object.values(__ek.EK).find(v => v.name === n), x = __ek.db().find(q => q.verbId === v.id && q.siga === s); return x.ar + '|' + x.meaning; }; return g('Dehale', 'Emr-i Hâzır – Müfred Müzekker') === 'اُدْخُلْ|(Sen erkek) gir!' && g('Fehime', 'Muzâri – Müfred Müennes Muhataba') === 'تَفْهَمِينَ|(Sen kadın) anlıyorsun / anlarsın' && g('Ekrame', "İsm-i Mef'ûl – Müfred Müzekker") === 'مُكْرَمٌ|ikram edilen (bir erkek/şey)' && g('Sâade', 'Mâzî Meçhul – Nefsi Mütekellim Vahdeh') === 'سُوعِدْتُ|(Ben) bana yardım edildi'; }));
    ok('her tür ve çekimde 4 farklı şık, tek doğru; ders verisi aynen geri gelir', await Y(() => { const n = EMSILE_DB.length, sv = selectedVerb, md = selectedTestMode; for (const t of ['m', 'z', 'k']) for (const s of ['ar_to_siga', 'ar_to_meaning', 'meaning_to_siga', 'siga_to_meaning']) for (const c of ['all', 'mazi', 'muzari', 'emr_hazir', 'nehy_hazir', 'emr_nehy_gaib', 'cahd', 'isim']) { const q = __ek.sorular({ t, s, c, n: 10 }); if (q.length !== 10 || q.some(x => new Set(x.options.map(o => o.text)).size !== 4 || x.correctIdx < 0 || x.verbId || x.sigaKey || (t !== 'k' && (t === 'z') !== !!__ek.EK[x.ekId].mezidType))) return false; } return EMSILE_DB.length === n && EMSILE_DB.every(x => VERBS[x.verbId]) && selectedVerb === sv && selectedTestMode === md; }));
    ok('her fiil tek başına dört soru biçiminde 4 farklı şıklı 10 soru verir', await Y(() => Object.keys(__ek.EK).every(v => ['ar_to_siga', 'ar_to_meaning', 'meaning_to_siga', 'siga_to_meaning'].every(s => { const q = __ek.sorular({ v, t: 'k', s, c: 'all', n: 3 }); return q.length === 3 && q.every(x => x.ekId === v && new Set(x.options.map(o => o.text)).size === 4 && x.correctIdx >= 0); }))));
    ok('bölümün adı Fiil Çarkı', await Y(() => document.querySelector('[data-ft-card="yeni"]').textContent.includes('Fiil Çarkı'))); await y.click('[data-ft-card="yeni"]');
    ok('seçim sorulmaz, 8 dilimli çark çıkar', await Y(() => !document.querySelector('#yf-ov [data-k]') && document.querySelectorAll('#yf-ov .yf-don path').length === 8 && document.querySelectorAll('#yf-ov button').length === 2));
    await y.click('#yf-ov .yf-go'); await y.waitForFunction(() => document.getElementById('yf-ov')?.dataset.fiil, null, { timeout: 9000 });
    const cikan = await Y(() => { const o = document.getElementById('yf-ov'), v = __ek.EK[o.dataset.fiil], m = new DOMMatrix(getComputedStyle(o.querySelector('.yf-don')).transform), a = Math.atan2(m.b, m.a) * 180 / Math.PI, i = ((Math.round(-a / 45) % 8) + 8) % 8; return { id: v.id, ayni: o.querySelectorAll('.yf-don text')[i].textContent === v.arRoot && o.querySelector('.yf-son').textContent.includes(v.sub) }; });
    ok('okun gösterdiği dilim ile yazılan fiil aynıdır', cikan.ayni); await y.waitForTimeout(2200);
    ok('test çıkan fiilin 10 sorusuyla başlar', await Y(id => questions.length === 10 && questions.every(q => q.ekId === id) && !document.getElementById('yf-ov') && !document.getElementById('quiz-screen').classList.contains('hidden'), cikan.id)); const bk = await Y(() => localStorage.getItem('siga_avi_leitner_v1') || ''); await Y(() => { for (let i = 0; i < 10; i++) { handleAnswer(i % 2 ? questions[currentIdx].correctIdx : (questions[currentIdx].correctIdx + 1) % 4); nextQuestion(); } }); await y.waitForTimeout(500);
    ok('test sonuna kadar gider, ders tekrar kutularına yazılmaz', await Y(bk => !document.getElementById('result-screen').classList.contains('hidden') && (localStorage.getItem('siga_avi_leitner_v1') || '') === bk, bk));
    ok('yalnız mücerred açıksa mücerred, yalnız mezîd açıksa mezîd sorulur', await Y(() => { const yed = Object.assign({}, VERBS), dene = mez => { Object.keys(VERBS).forEach(k => { if (!!VERBS[k].mezidType !== mez) delete VERBS[k]; }); __ek.ac(); const o = document.getElementById('yf-ov'), r = [...o.querySelectorAll('.yf-don text')].every(x => !!Object.values(__ek.EK).find(v => v.arRoot === x.textContent && !!v.mezidType === mez)); o.remove(); Object.assign(VERBS, yed); return r; }; return dene(false) && dene(true); }));
    ok('yeni fiiller: hata yok', !y.errs.length, y.errs[0]); await cx.close(); }
  // figürler ve üç boyutlu kaleler
  { const cx = await ctxOf(b, 390, true); await cx.addInitScript(() => { sessionStorage.setItem('siga_role', 'member'); localStorage.setItem('siga_ui_v1', 'blok'); const m = 'siga_mkt_v1_KARTAL-YILDIZ-4821'; if (!localStorage.getItem(m)) localStorage.setItem(m, JSON.stringify({ own: { ui_blok: 0 }, on: { ui: 'ui_blok' }, ot: 1 })); }); const y = await open(cx), Y = (f, a) => y.evaluate(f, a);
    await Y(() => { document.querySelectorAll('#lnc-ov,.nt-ov').forEach(e => e.remove()); window.__lncOn = false; goToHome('study'); }); const uc = await Y(() => !!document.createElement('canvas').getContext('webgl2'));
    const cizdi = (n) => y.waitForFunction(n => { const f = __blokFig.durum().f.filter(q => q[2]); return f.length >= n && f.every(q => q[1]); }, n, { timeout: 40000 }).then(() => true, () => false);
    ok('blok: ders sayfasında karakterler çizilir', !uc || await cizdi(5), JSON.stringify(await Y(() => __blokFig.durum()))); ok('karakter çizilince simge gizlenir, dokunma kartta kalır', !uc || await Y(() => { const e = document.querySelector('[data-ft-card="yol"] > .ic'), r = e.getBoundingClientRect(); return e.classList.contains('bf-v') && !document.elementFromPoint(r.x + 20, r.y + 20).classList.contains('bf'); }));
    ok('figürlerin üstü kesilmez', !uc || await Y(() => { const g = __blokFig.durum().f.length > 0, c = document.querySelector('#hm2-st .bf'), W = c.width, d = c.getContext('2d').getImageData(0, 0, W, W).data; let t = 0; for (; t < W; t++) { let n = 0; for (let i = 0; i < W; i++) if (d[(t * W + i) * 4 + 3] > 60) n++; if (n) return g && t < W * .3 && n < W * .3; } return false; }));
    ok('simge kutusu gizlenir, figür kartın içinde kalır', !uc || await Y(() => [...document.querySelectorAll('#welcome-screen .bf-v')].every(e => { const c = getComputedStyle(e), k = e.closest('button').getBoundingClientRect(), f = e.querySelector('.bf').getBoundingClientRect(); return c.backgroundColor === 'rgba(0, 0, 0, 0)' && c.borderTopColor === 'rgba(0, 0, 0, 0)' && f.left >= k.left - 8 && f.top >= k.top - 10 && f.bottom <= k.bottom; })), await Y(() => JSON.stringify([...document.querySelectorAll('#welcome-screen .bf-v')].map(e => getComputedStyle(e).borderTopColor))));
    await Y(() => { startQuiz(5); }); await y.waitForTimeout(700); ok('soru okunurken karakter yok', await Y(() => !__blokFig.durum().f.some(q => q[2]) && !document.querySelector('#feedback-box .bf')));
    await Y(() => handleAnswer((questions[currentIdx].correctIdx + 1) % questions[currentIdx].options.length)); await y.waitForTimeout(500); await Y(() => document.getElementById('single-score-bar').scrollIntoView({ block: 'center' })); ok('yanlışta Kamış, doğruda Hokka', !uc || await y.waitForFunction(() => __blokFig.durum().f.some(q => q[0] === 'kamis' && q[1] && q[2]), null, { timeout: 15000 }).then(() => Y(() => !__blokFig.durum().f.some(q => q[0] === 'hokka' && q[2])), () => false), JSON.stringify(await Y(() => [__blokFig.durum(), document.getElementById('feedback-box').textContent, document.getElementById('single-score-bar').getClientRects().length])));
    for (const u of ['arena', 'saha', 'murekkep', 'kervan']) {
      await Y(u => { __ui.preview(u === 'kervan' ? '' : u); goToHome('study'); scrollTo(0, 0); }, u); const hz = () => y.waitForFunction(u => { __blokFig.tara(); const f = __blokFig.durum().f.filter(q => q[2]); return f.length >= 2 && f.every(q => q[1] && q[0].startsWith(u + '.')); }, u, { timeout: 40000 }).then(() => true, () => false);
      ok(u + ': yalnız kendi figürleri çizilir', !uc || await hz(), JSON.stringify(await Y(() => __blokFig.durum()))); await Y(() => { goToHome('game'); document.querySelector('#welcome-hub-game .ft-kart').scrollIntoView({ block: 'start', behavior: 'instant' }); }); const c2 = !uc || await hz(); // Sancak Fethi kartının altındaki figürler görünsün
      ok(u + ': hiçbir figür kesilmez, karttan taşmaz', !uc || (c2 && await Y(() => [...document.querySelectorAll('#welcome-screen .bf')].filter(c => c.width > 1 && c.getClientRects().length && c.getBoundingClientRect().top < innerHeight - 90).every(c => { const W = c.width, d = c.getContext('2d').getImageData(0, 0, W, W).data; let a = W, b = -1, l = W, r = -1; for (let i = 0; i < W; i++) for (let k = 0; k < W; k++) if (d[(i * W + k) * 4 + 3] > 60) { a = Math.min(a, i); b = Math.max(b, i); l = Math.min(l, k); r = Math.max(r, k); } if (b < 0) return !c.parentElement.classList.contains('bf-v'); const R = c.getBoundingClientRect(), K = c.closest('.hm2-top,button').getBoundingClientRect(), s = R.width / W; return a > 0 && l > 0 && b < W - 1 && r < W - 1 && R.top + a * s >= K.top - 1 && R.top + b * s <= K.bottom + 1 && R.left + l * s >= K.left - 1 && R.left + r * s <= K.right + 1; })))); }
    await Y(() => { document.documentElement.dataset.ui = 'yok'; __blokFig.tara(); }); ok('figürü olmayan arayüzde hiçbir şey kalmaz', await Y(() => !document.querySelector('.bf,.bf-v,.bf-h,.bf-y') && !__blokFig.durum().acik && !__blokFig.durum().kapali)); await Y(() => __ui.preview(''));
    await Y(() => { HTMLCanvasElement.prototype.__g = HTMLCanvasElement.prototype.getContext; }); for (const kapali of [false, true]) { await Y(kapali => { if (kapali) HTMLCanvasElement.prototype.getContext = function (t, o) { return t === 'webgl2' ? null : this.__g(t, o); }; document.getElementById('kk-t')?.remove(); const s = document.getElementById('live-screen'); s.classList.remove('hidden'); const d = document.createElement('div'); d.id = 'kk-t'; d.innerHTML = '<div><canvas style="display:block;width:340px;height:240px"></canvas></div>'; s.prepend(d); const g = new Array(77).fill(-1); [[2, 3, 0], [8, 3, 1]].forEach(c => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(q => { g[(c[1] + q[1]) * 11 + c[0] + q[0]] = c[2]; })); window.__kg = g; RRScene.init(d.querySelector('canvas')); RRScene.kingStart({ cols: 11, rows: 7, teams: [{ name: 'Kırmızı', emoji: '🔴', col: '#ef4444' }, { name: 'Mavi', emoji: '🔵', col: '#3b82f6' }], castles: [{ x: 2, y: 3, t: 0 }, { x: 8, y: 3, t: 1 }], grid: g }); RRScene.start(); const h = g.slice(); h[4 * 11 + 3] = 0; RRScene.kingSync(h, 4 * 11 + 3); RRScene.kingSiege(1); }, kapali); await y.waitForTimeout(1500);
      ok(kapali ? 'WebGL2 yoksa eski harita çizilir' : 'krallık haritası üç boyutlu çizilir', await Y(k => { const st = RRScene.state(), n = document.querySelectorAll('#kk-t canvas').length; return st.running && (k ? !st.uc && n === 1 : st.uc && n === 2); }, kapali) || (!kapali && !uc), JSON.stringify(await Y(() => RRScene.state()))); await Y(() => { RRScene.kingReset(__kg); RRScene.kingEnd([0], 'Kazandı'); }); await y.waitForTimeout(400); await Y(() => RRScene.stop()); ok('sahne kapanınca tuval kalmaz', await Y(() => document.querySelectorAll('#kk-t canvas').length === 1)); }
    ok('figür ve kale: hata yok', !y.errs.length, y.errs[0]); await cx.close(); }
  { const cx = await ctxOf(b); await cx.route('http://app.test/', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML.replace('<head>', '<head><script>' + SEED + '</script>') })); await cx.addInitScript(() => { sessionStorage.setItem('siga_role', 'member'); localStorage.setItem('siga_avi_ogrenci_kodu', JSON.stringify('KARTAL-YILDIZ-4821')); localStorage.setItem('siga_seen_ver', JSON.stringify('9999')); localStorage.setItem('siga_name_v1', JSON.stringify({ 'KARTAL-YILDIZ-4821': 'Ali Veli' })); const m = 'siga_mkt_v1_KARTAL-YILDIZ-4821'; if (!localStorage.getItem(m)) localStorage.setItem(m, JSON.stringify({ own: { ui_blok: 0 }, on: { ui: 'ui_blok' }, e: { seed: 5000 }, ot: 1 })); }); const y = await open(cx), Y = (f, a) => y.evaluate(f, a); await y.waitForTimeout(1500);
    await Y(() => { document.querySelectorAll('#lnc-ov,.nt-ov').forEach(e => e.remove()); localStorage.setItem('siga_cfg_v1', JSON.stringify({ verbs: [], feat: { ui_arena: false, ui_blok: false } })); __mkt.open('ui'); document.querySelector('[data-tb="ui"]').click(); }); await y.waitForTimeout(300);
    ok('öğretmenin kapattığı arayüz markette yok, satın alınan durur', await Y(() => { const v = i => !!document.querySelector('#mkt-ov [data-id="' + i + '"]'); return !v('ui_arena') && v('ui_blok') && v('ui_saha') && v('ui_kervan') && __ui.get() === 'blok'; }));
    ok('kapalı arayüz satın alınamaz', await Y(() => __mkt.buy('ui_arena') === false && __mkt.buy('ui_saha') === true));
    await Y(() => { document.querySelector('#mkt-ov .bk').click(); document.getElementById('app-menu-btn').click(); }); await y.waitForTimeout(400); ok('kapalı arayüz seçicide görünmez', await Y(() => !document.querySelector('#ui-pick [data-u="arena"]') && !!document.querySelector('#ui-pick [data-u="blok"]') && !!document.querySelector('#ui-pick [data-u="saha"]')));
    ok('arayüz ayarı: hata yok', !y.errs.length, y.errs[0]); await cx.close(); }
  { const cx = await ctxOf(b); await cx.addInitScript(() => { sessionStorage.setItem('siga_role', 'member'); const m = 'siga_mkt_v1_KARTAL-YILDIZ-4821'; if (!localStorage.getItem(m)) localStorage.setItem(m, JSON.stringify({ own: { ui_blok: 0 }, on: { ui: 'ui_blok' }, e: { seed: 1 }, ot: 1 })); localStorage.setItem('siga_ui_v1', 'blok'); }); const y = await open(cx), Y = (f, a) => y.evaluate(f, a); await y.waitForTimeout(1500);
    ok('satın alınmış blok arayüzü takılı kalır', await Y(() => __ui.get() === 'blok' && __mkt.owns('ui_blok') && __ui.name('blok') === 'Blok Atölyesi'));
    for (const i of [1, 13]) { const r = await Y(async i => { document.querySelectorAll('#lnc-ov,.nt-ov,#sd-ov').forEach(e => e.remove()); userProfile.totalScore = 1e6; const P = __chest.plan(i), a = __mkt.balance(); __mkt.soruYaz(i, false); __chest.open(i); const s = __chest.sahne(); await s.p; const w = document.querySelector('.sn-stage canvas').width; for (let k = 0; k < 3; k++) { document.querySelector('.sd-chest').click(); s.dene.adim(30); } s.dene.adim(200); return { w, fark: __mkt.balance() - a, amt: P.amt, ad: document.querySelector('.sn-top small').textContent, st: P.stars }; }, i);
      ok(i + '. sandık piksel çizilir, ödül plan() ile aynıdır', r.w <= 140 && r.fark === r.amt && r.ad === ['', 'Ceviz Sandık', 'Firuze Sandık', 'Çinili Sandık', 'Altın Efsane Sandık'][r.st], JSON.stringify(r)); await y.waitForSelector('.sd-ok'); await y.click('.sd-ok'); }
    ok('blok sandığı: hata yok', !y.errs.length, y.errs[0]); await cx.close(); }

  console.log('Kaydırarak geçiş ve güncelleme bildirimi');
  { const c = await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true }); await c.addInitScript(() => { const C = 'ASLAN-KALEM-4321'; sessionStorage.setItem('siga_role', 'member'); ['siga_lb_name_ok_', 'siga_nm_warn_v1_'].forEach(k => localStorage.setItem(k + C, '1')); });
    await c.route(/^https?:/, r => r.request().url() === 'https://app.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }) : r.fulfill({ status: 404, body: '' })); const q = await c.newPage(), er = []; q.on('pageerror', e => er.push(e.message));
    await q.goto('https://app.test/'); await q.waitForTimeout(500); await q.evaluate(() => { __sigaCode.set('ASLAN-KALEM-4321'); __sigaName.set('ASLAN-KALEM-4321', 'Ali Veli'); }); await q.reload(); await q.waitForSelector('#lnc-ov', { timeout: 15000 }); await q.evaluate(() => document.getElementById('lnc-s').click()); await q.waitForTimeout(1500);
    const sw = dx => q.evaluate(dx => { document.querySelectorAll('.nt-ov,#cel-ov,#push-card').forEach(e => e.remove()); const el = document.elementFromPoint(195, 500), t = x => new Touch({ identifier: 1, target: el, clientX: x, clientY: 500 }), a = 195 - dx / 2; el.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [t(a)], changedTouches: [t(a)] })); el.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [t(a + dx)] })); return [['welcome-screen', 'start-screen', 'progress-screen', 'search-screen'].find(i => !document.getElementById(i).classList.contains('hidden')), document.documentElement.dataset.mode].join(':'); }, dx);
    const L = []; for (const d of [-160, -160, -160, -160, 160, 160, 160, 160, 160, -30]) { L.push(await sw(d)); await q.waitForTimeout(350); }
    ok('kaydırma: sayfalar ve diğer mod sırayla gezilir', JSON.stringify(L) === JSON.stringify(['start-screen:study', 'progress-screen:study', 'search-screen:study', 'welcome-screen:game', 'search-screen:study', 'progress-screen:study', 'start-screen:study', 'welcome-screen:study', 'welcome-screen:study', 'welcome-screen:study']), JSON.stringify(L));
    ok('bildirim menüde, hata yok', await q.evaluate(() => !!document.getElementById('app-menu-push')) && !er.length, er.join('|')); await c.close(); }
  console.log('Cihaz onayı');
  { const own = {}, joins = {}, docs = {}; let rules = 'old', n = 0, anon = 0;
    const serve = async c => { await c.route(/^https?:/, r => { const q = r.request(), u = new URL(q.url()), m = q.method(), j = (o, st) => r.fulfill({ status: st || 200, contentType: 'application/json', body: JSON.stringify(o), headers: { 'access-control-allow-origin': '*' } });
      if (q.url().split('#')[0] === 'https://app.test/') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML });
      if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
      if (/accounts:signUp/.test(u.href)) { anon++; const id = 'uid' + (++n); return j({ idToken: id, refreshToken: 'r-' + id, localId: id, expiresIn: '3600' }); }
      if (u.host !== 'firestore.googleapis.com') return r.fulfill({ status: 404, body: '' });
      const uid = (q.headers().authorization || '').replace('Bearer ', ''), path = u.pathname.split('/documents')[1] || '', [, col, id] = path.split('/'), body = m !== 'GET' && q.postData() ? JSON.parse(q.postData()) : null;
      const mine = k => !own[k] || own[k].includes(uid);
      if (col === 'owners') { if (rules === 'old') return j({}, 403); const k = id || u.searchParams.get('documentId'); if (m === 'GET') return !own[k] ? j({}, 404) : own[k].includes(uid) ? j({}) : j({}, 403); if (own[k]) return j({}, 409); own[k] = [uid]; return j({}); }
      if (col === 'joins') { if (rules === 'old') return j({}, 403); joins[id] = body.fields.c.stringValue; return j({}); }
      if (['backups', 'students', 'leaderboard', 'presence'].includes(col) && id) { if (rules === 'new' && !mine(id)) return j({}, 403); if (m === 'GET') return docs[col + id] ? j(docs[col + id]) : j({}, 404); docs[col + id] = { fields: body.fields, updateTime: '2026-01-01T00:00:00Z', by: uid }; return j({}); }
      return j({}, 404); }); };
    const mk = async code => { const c = await b.newContext({ viewport: { width: 390, height: 800 } }); await serve(c); await c.addInitScript(k => { sessionStorage.setItem('siga_role', 'member'); localStorage.setItem('siga_seen_ver', JSON.stringify('9999')); if (k && !localStorage.getItem('t_seed')) { localStorage.setItem('t_seed', '1'); localStorage.setItem('siga_avi_ogrenci_kodu', JSON.stringify(k)); localStorage.setItem('siga_lb_name_ok_' + k, '1'); localStorage.setItem('siga_name_v1', JSON.stringify({ [k]: 'Örnek Öğrenci' })); } }, code); const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('dialog', d => d.accept()); await p.goto('https://app.test/'); await p.waitForTimeout(1500); return p; };
    const C = 'NUR-SABIR-1234';
    const a = await mk(C); await a.evaluate(() => { window.__lbPush(); window.__sumPush(); }); await a.waitForTimeout(3000);
    ok('eski kurallarda: uyarı yok, yazmalar sürer', Object.keys(docs).some(k => k.startsWith('students')) && await a.evaluate(() => !document.getElementById('own-bar')), JSON.stringify(Object.keys(docs)));
    rules = 'new'; const a2 = await mk(C); await a2.waitForTimeout(5000);
    const sid = await a2.evaluate(c => __own.ids(c), C);
    ok('yeni kurallarda ilk telefon kodu sahiplenir', own[sid[0]] && own[sid[1]] && own[sid[0]][0] === own[sid[1]][0], JSON.stringify(own));
    await a2.evaluate(() => { userProfile.totalScore = 700; userProfile.totalQuizzes = 5; saveLocalCache(); __siga_store_now(); return __backup.cloudSync(false); }); await a2.waitForTimeout(500);
    ok('sahibin yedeği yazılır (kimlikle)', docs['backups' + sid[1]] && docs['backups' + sid[1]].by === own[sid[1]][0]);
    const nw = await mk(''); await nw.evaluate(c => { document.getElementById('home-login-input').value = c; [...document.querySelectorAll('#home-login-row button')][0].click(); }, C); await nw.waitForTimeout(1500);
    ok('yeni telefon onay ekranında bekler, kod açılmaz', await nw.evaluate(() => !!document.getElementById('own-wait') && !__sigaCode.get()) && Object.values(joins).includes(C));
    const num = await nw.evaluate(() => document.querySelector('#own-wait div[style*=monospace]').textContent), nid = Object.keys(joins)[0];
    ok('istek numarası yöneticininkiyle aynı', await nw.evaluate(u => String(__own.num(u)), nid) === num, num + ' ' + nid);
    own[sid[0]].push(nid); own[sid[1]].push(nid); await nw.waitForTimeout(7000);
    ok('onaydan sonra giriş olur ve ilerleme gelir', await nw.evaluate(() => !document.getElementById('own-wait') && __sigaCode.get() && userProfile.totalScore === 700), await nw.evaluate(() => __sigaCode.get() + ' ' + userProfile.totalScore));
    const old = await mk(C); await old.waitForTimeout(5000);
    ok('kodu zaten kayıtlı ikinci telefon: uyarı görünür', await old.evaluate(() => !!document.getElementById('own-bar')));
    await old.evaluate(() => { userProfile.totalScore = 900; userProfile.totalQuizzes = 7; saveLocalCache(); __siga_store_now(); return __backup.cloudSync(false); }); await old.waitForTimeout(500);
    const oid = Object.keys(joins).find(k => k !== nid);
    ok('onay beklerken yerel ilerleme durur, buluta yazılmaz', oid && await old.evaluate(() => userProfile.totalScore === 900) && docs['backups' + sid[1]].fields.tot.integerValue === '700');
    own[sid[0]].push(oid); own[sid[1]].push(oid); await old.waitForTimeout(22000);
    ok('onay gelince bekleyen ilerleme buluta gider', await old.evaluate(() => !document.getElementById('own-bar')) && +docs['backups' + sid[1]].fields.tot.integerValue >= 900, docs['backups' + sid[1]].fields.tot.integerValue);
    const errs = [a, a2, nw, old].flatMap(p => p.errs); ok('cihaz onayı: hata yok', !errs.length, errs.join('|'));
    for (const p of [a, a2, nw, old]) await p.context().close();
  }
  console.log('APK yönetici girişi');
  { // Google, uygulama içi pencerede giriş vermez: giriş tarayıcıdaki mobil-giris.html sayfasında yapılır, şifreli olarak uygulamaya döner
    const KP = fs.readFileSync(path.join(ROOT, 'mobil/src/mobil-kopru.js'), 'utf8'), SAYFA = fs.readFileSync(path.join(ROOT, 'mobil-giris.html'), 'utf8'), AH = HTML.replace(/<\/body>(?![\s\S]*<\/body>)/, () => '<script>' + KP + '</script></body>'), giden = [], er = []; let yonetici = true, surumJson = null;
    const c = await b.newContext({ viewport: { width: 390, height: 800 } });
    await c.addInitScript(() => { window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { App: { addListener: (n, f) => { (window.__din = window.__din || {})[n] = f; }, getInfo: () => Promise.resolve({ build: '10', version: '2026.12.31-8' }) } } }; localStorage.setItem('siga_seen_ver', JSON.stringify('9999')); });
    await c.route(/^https?:/, r => { const q = r.request(), u = q.url(), H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }, j = (o, s) => r.fulfill({ status: s || 200, contentType: 'application/json', headers: H, body: JSON.stringify(o) });
      if (u.split('#')[0] === 'https://app.test/') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: AH });
      if (/mobil-giris\.html/.test(u)) return r.fulfill({ status: 204, body: '' }); // telefonda bu adres tarayıcıda açılır, uygulama olduğu yerde kalır
      if (/mobil-surum\.json/.test(u)) return surumJson ? j(surumJson) : r.fulfill({ status: 404, headers: H, body: '{}' });
      if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: H });
      if (/signInWithIdp/.test(u)) { giden.push(decodeURIComponent(JSON.parse(q.postData()).postBody)); return j({ idToken: 'fb', refreshToken: 'r', expiresIn: '3600', email: 'o@example.com' }); }
      if (/documents\/owners\?/.test(u)) return yonetici ? j({}) : j({}, 403);
      if (/documents\/(students|flags|joins)/.test(u)) return j({ documents: [] }); if (/runQuery/.test(u)) return j([{}]);
      return r.fulfill({ status: 404, headers: H, body: '{}' }); });
    const p = await c.newPage(); p.on('pageerror', e => er.push(e.message)); let adres = ''; p.on('request', q => { if (/mobil-giris/.test(q.url())) adres = q.url(); });
    const ac = async () => { await p.goto('https://app.test/'); await p.waitForSelector('#g-admin', { timeout: 15000 }); await p.click('#g-admin'); await p.waitForSelector('#g-tar:not([disabled])'); };
    await ac(); ok('APK: Google betiği yerine kendi düğmesi çıkar', await p.evaluate(() => !document.querySelector('script[src*="gsi/client"]') && /Google ile giriş yap/.test(document.getElementById('g-tar').textContent)));
    await p.click('#g-tar'); await p.waitForTimeout(400); const durum = await p.evaluate(() => JSON.parse(localStorage.getItem('siga_mobil_giris')).t > 0).catch(() => false);
    ok('APK: düğme tarayıcıdaki giriş sayfasını açar', /^https:\/\/toluhan80\.github\.io\/sigaav\/mobil-giris\.html\?v=1&k=[\w-]{87}$/.test(adres) && durum, adres);
    // tarayıcı tarafı
    const t = await b.newContext({ viewport: { width: 390, height: 800 } }), disari = []; let gsi = true;
    await t.route(/^https?:/, r => { const u = r.request().url(); if (/mobil-giris\.html/.test(u)) return r.fulfill({ contentType: 'text/html; charset=utf-8', body: SAYFA }); if (/gsi\/client/.test(u) && gsi) return r.fulfill({ contentType: 'text/javascript', body: "window.google={accounts:{id:{initialize:o=>{window.__cb=o.callback;window.__ci=o.client_id},renderButton:e=>{e.innerHTML='<button id=\"gs\">G</button>';e.firstChild.onclick=()=>window.__cb({credential:'BELGE.abc.ç'})}}}}" }); disari.push(u); return r.abort(); });
    const g = await t.newPage(); g.on('pageerror', e => er.push(e.message)); await g.goto(adres); await g.click('#gs'); await g.waitForSelector('#don', { state: 'visible' });
    const donus = await g.evaluate(() => document.getElementById('don').getAttribute('href'));
    ok('giriş sayfası: sonuç yalnız uygulamanın paketine, şifreli döner', /^intent:\/\/giris\?k=[\w-]{87}&v=[\w-]{16}&d=[\w-]+#Intent;scheme=sigaavi;package=com\.toluhan80\.sigaavi;S\.browser_fallback_url=https%3A%2F%2Ftoluhan80\.github\.io%2Fsigaav%2Fmobil-giris\.html%3Fv%3D1%26eski%3D1;end$/.test(donus) && !/BELGE/.test(donus) && !disari.length && await g.evaluate(k => window.__ci === k && !localStorage.length && !sessionStorage.length, /GOOGLE_CLIENT_ID = '([^']+)'/.exec(HTML)[1]), donus);
    const url = donus.replace('intent:', 'sigaavi:').split('#')[0];
    // uygulama açık kalmışsa
    await p.evaluate(u => window.__din.appUrlOpen({ url: u }), url); await p.waitForFunction(() => sessionStorage.getItem('siga_role') === 'admin', null, { timeout: 8000 }).catch(() => {});
    ok('dönünce yönetici girişi tamamlanır, panel açılır', await p.evaluate(() => sessionStorage.getItem('siga_role') === 'admin' && !!document.getElementById('siga-panel') && !document.getElementById('siga-gate')) && giden[0] === 'id_token=BELGE.abc.ç&providerId=google.com', giden.join());
    ok('anahtar kullanılınca silinir', await p.evaluate(() => localStorage.getItem('siga_mobil_giris') === null));
    // uygulama arada kapanmışsa: ana kapıdan kendiliğinden sürer; yönetici olmayan hesap reddedilir
    yonetici = false; giden.length = 0; await p.evaluate(() => { sessionStorage.clear(); localStorage.clear(); localStorage.setItem('siga_seen_ver', JSON.stringify('9999')); }); await ac(); await p.click('#g-tar'); await p.waitForTimeout(400);
    await g.goto('about:blank'); await g.goto(adres); await g.click('#gs'); await g.waitForSelector('#don', { state: 'visible' }); const url2 = (await g.evaluate(() => document.getElementById('don').getAttribute('href'))).replace('intent:', 'sigaavi:').split('#')[0];
    await p.goto('https://app.test/'); await p.waitForSelector('#g-admin'); await p.evaluate(u => window.__din.appUrlOpen({ url: u }), url2); await p.waitForFunction(() => /yönetici değil/.test((document.getElementById('g-err') || {}).textContent || ''), null, { timeout: 8000 }).catch(() => {});
    ok('uygulama arada kapansa da giriş sürer; yönetici olmayan hesap reddedilir', giden.length === 1 && await p.evaluate(() => /yönetici değil/.test(document.getElementById('g-err').textContent) && sessionStorage.getItem('siga_role') !== 'admin'), giden.join());
    // başka anahtarla şifrelenmiş ya da süresi geçmiş dönüş
    await p.click('#g-back'); await p.click('#g-admin'); await p.waitForSelector('#g-tar:not([disabled])'); await p.click('#g-tar'); await p.waitForTimeout(400); giden.length = 0;
    await p.evaluate(u => window.__din.appUrlOpen({ url: u }), url); await p.waitForTimeout(400); const y1 = await p.evaluate(() => document.getElementById('g-err').textContent);
    await p.evaluate(() => { const a = JSON.parse(localStorage.getItem('siga_mobil_giris')); a.t -= 11 * 60e3; localStorage.setItem('siga_mobil_giris', JSON.stringify(a)); }); await p.evaluate(u => window.__din.appUrlOpen({ url: u }), url); await p.waitForTimeout(300);
    ok('yabancı ya da süresi geçmiş dönüş kabul edilmez', /tamamlanamadı/.test(y1) && /süresi doldu/.test(await p.evaluate(() => document.getElementById('g-err').textContent)) && !giden.length, y1);
    // yedek yol: tarayıcı geri dönmezse kopyalanan şifreli kod uygulamaya yapıştırılarak giriş tamamlanır
    yonetici = true; giden.length = 0; await p.click('#g-back'); await p.click('#g-admin'); await p.waitForSelector('#g-tar:not([disabled])'); await p.click('#g-tar'); await p.waitForTimeout(400);
    await g.goto('about:blank'); await g.goto(adres); await g.click('#gs'); await g.waitForSelector('#don', { state: 'visible' }); await g.click('#sorun'); await g.waitForSelector('#yedek', { state: 'visible' });
    const yedek = await g.evaluate(() => ({ d2: document.getElementById('don2').getAttribute('href'), kod: document.getElementById('kod').value }));
    const yedekRe = /^sigaavi:\/\/giris\?k=[\w-]{87}&v=[\w-]{16}&d=[\w-]+$/;
    ok('giriş sayfası: yedek doğrudan bağlantı ve şifreli kod hazırlar', yedekRe.test(yedek.d2) && yedek.d2 === yedek.kod && !/BELGE/.test(yedek.kod), JSON.stringify(yedek));
    const kutuAcik = await p.evaluate(() => getComputedStyle(document.getElementById('g-kod-kutu')).display !== 'none');
    await p.fill('#g-kod-in', 'gecersiz-kod'); await p.click('#g-kod-ok'); await p.waitForTimeout(200);
    const gecersizErr = await p.evaluate(() => document.getElementById('g-err').textContent);
    await p.fill('#g-kod-in', yedek.kod); await p.click('#g-kod-ok'); await p.waitForFunction(() => sessionStorage.getItem('siga_role') === 'admin', null, { timeout: 8000 }).catch(() => {});
    ok('yapıştırılan şifreli kodla yönetici girişi tamamlanır', kutuAcik && /Geçersiz/.test(gecersizErr) && await p.evaluate(() => sessionStorage.getItem('siga_role') === 'admin' && !!document.getElementById('siga-panel') && localStorage.getItem('siga_mobil_giris') === null) && giden[0] === 'id_token=BELGE.abc.ç&providerId=google.com', gecersizErr + '|' + giden.join());
    await g.goto('about:blank'); await g.goto('https://toluhan80.github.io/sigaav/mobil-giris.html'); ok('giriş sayfası uygulamasız açılırsa yönlendirir', await g.evaluate(() => /uygulamadan açılır/.test(document.body.innerText) && !document.getElementById('g')));
    // APK içi yeni sürüm bildirimi
    surumJson = { version: '2026.12.31-8', versionCode: 10, apkUrl: 'https://example.test/app.apk' };
    await p.evaluate(() => window.__mobil.surumDenetle());
    ok('sürüm kontrolü: aynı sürümde şerit çıkmaz', await p.evaluate(() => !document.getElementById('mobil-upd')));
    surumJson = { version: '2026.12.31-9', versionCode: 12, apkUrl: 'javascript:alert(1)' };
    await p.evaluate(() => window.__mobil.surumDenetle());
    ok('sürüm kontrolü: güvensiz URL reddedilir', await p.evaluate(() => !document.getElementById('mobil-upd')));
    surumJson = { version: '2026.12.31-9', versionCode: 12, apkUrl: 'https://example.test/app.apk', notes: 'Yeni özellik' };
    await p.evaluate(() => window.__mobil.surumDenetle());
    const updTxt = await p.evaluate(() => (document.getElementById('mobil-upd') || {}).textContent || '');
    await p.click('#mobil-upd-x').catch(() => {});
    ok('sürüm kontrolü: yeni sürümde şerit açılır ve kapanır', /v2026\.12\.31-9/.test(updTxt) && /Yeni özellik/.test(updTxt) && await p.evaluate(() => !document.getElementById('mobil-upd')), updTxt);
    ok('APK girişi: hata yok', !er.length, er.join('|')); await t.close(); await c.close(); }
  console.log('Sınıf onayı');
  { const KAYIT = {}, uye = {}, own = {}; let kural = 'yeni', kapali = true, onayli = [], n = 0, istek = [];
    const c = await b.newContext({ viewport: { width: 390, height: 800 } }), C = 'NUR-SABIR-1234';
    await c.route(/^https?:/, r => { const q = r.request(), u = new URL(q.url()), m = q.method(), H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }, j = (o, st) => r.fulfill({ status: st || 200, contentType: 'application/json', headers: H, body: JSON.stringify(o) });
      if (q.url().split('#')[0] === 'https://app.test/') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML });
      if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: H });
      if (/accounts:signUp/.test(u.href)) { const id = 'cihaz' + (++n); return j({ idToken: id, refreshToken: 'r', localId: id, expiresIn: '3600' }); }
      if (u.host !== 'firestore.googleapis.com') return r.fulfill({ status: 404, body: '' });
      const kim = (q.headers().authorization || '').replace('Bearer ', ''), [, col, id] = (u.pathname.split('/documents')[1] || '').split('/'), g = m !== 'GET' && q.postData() ? JSON.parse(q.postData()) : null, siniftan = !kapali || onayli.includes(uye[kim]); istek.push(m + ' ' + (col || 'sorgu'));
      if (col === 'owners') { const k = id || u.searchParams.get('documentId'); if (m === 'GET') return !own[k] ? j({}, 404) : own[k] === kim ? j({}) : j({}, 403); own[k] = kim; return j({}); }
      if (col === 'members') { if (kural === 'eski') return j({}, 403); if (m === 'GET') return uye[id] ? j({}) : j({}, 404); const s = g.fields.s.stringValue; if (id !== kim || own[s] !== kim || !onayli.includes(s)) return j({}, 403); uye[id] = s; return j({}); }
      if (col === 'leaderboard') { if (m === 'GET') return siniftan ? j({ documents: Object.keys(KAYIT).map(k => ({ name: 'x/leaderboard/' + k, fields: KAYIT[k] })) }) : j({}, 403); if (kapali && !onayli.includes(id)) return j({}, 403); KAYIT[id] = g.fields; return j({}); }
      if (/:runQuery/.test(u.pathname)) return /leaderboard|presence/.test(q.postData()) && !siniftan ? j({}, 403) : j([]);
      if (/:commit/.test(u.pathname)) return /presence/.test(q.postData()) && kapali && !onayli.some(x => q.postData().includes(x)) ? j({}, 403) : j({ commitTime: new Date().toISOString() });
      return m === 'GET' ? j({}, 404) : j({}); });
    await c.addInitScript(k => { sessionStorage.setItem('siga_role', 'member'); localStorage.setItem('siga_seen_ver', JSON.stringify('9999')); if (localStorage.getItem('t_seed')) return; localStorage.setItem('t_seed', '1'); localStorage.setItem('siga_avi_ogrenci_kodu', JSON.stringify(k)); localStorage.setItem('siga_name_v1', JSON.stringify({ [k]: 'Can Demir' })); ['siga_lb_name_ok_', 'siga_nm_warn_v1_'].forEach(x => localStorage.setItem(x + k, '1')); }, C);
    KAYIT.baska = { lbl: { stringValue: 'Başka Öğrenci' }, tot: { integerValue: '900' } };
    const p = await c.newPage(), er = []; p.on('pageerror', e => er.push(e.message)); await p.clock.install(); await p.goto('https://app.test/'); await p.waitForTimeout(1500); await hizli(p, 9000);
    const sira = async () => { await p.evaluate(() => { document.querySelectorAll('.nt-ov').forEach(e => e.remove()); openLeaderboard('t'); }); await p.waitForTimeout(700); return p.evaluate(() => [...document.querySelectorAll('.nt-ov')].map(e => e.textContent).join(' ')); };
    const s1 = await sira(); ok('onaysız öğrenci sıralamada ad görmez, nedenini okur', /henüz sınıfa eklemedi/.test(s1) && !/Başka/.test(s1), s1.slice(0, 160));
    ok('onaysız öğrencide aktif kişiler kapalı', await p.evaluate(() => __own.sinif() === true)); istek = [];
    await p.evaluate(() => { userProfile.totalScore = 420; userProfile.totalQuizzes = 4; saveLocalCache(); __lbPush(); __sumPush(); return __backup.cloudSync(false); }); await hizli(p, 3000); await p.waitForTimeout(500);
    ok('onaysız öğrencinin yedeği ve özeti yazılır, sıralamaya bir kez denenir', istek.includes('PATCH backups') && istek.includes('PATCH students') && istek.filter(x => x === 'PATCH leaderboard').length === 1, istek.join());
    const [sid] = await p.evaluate(k => __own.ids(k), C); onayli.push(sid); await hizli(p, 15000); const s2 = await sira(); await hizli(p, 3000); await p.waitForTimeout(500);
    ok('onaydan sonra liste açılır, puanı kaybolmadan sıralamaya girer', /Başka Öğrenci/.test(s2) && KAYIT[sid] && KAYIT[sid].tot.integerValue === '420' && await p.evaluate(() => __own.sinif() === false), s2.slice(0, 160));
    istek = []; await p.reload(); await p.waitForTimeout(1500); await hizli(p, 9000); ok('sonraki açılışta üyelik yeniden yazılmaz, liste açık', /Başka Öğrenci/.test(await sira()) && !istek.some(x => /members/.test(x)), istek.join());
    kural = 'eski'; kapali = false; await p.evaluate(() => localStorage.removeItem('siga_uye_v1')); await p.reload(); await p.waitForTimeout(1500); await hizli(p, 9000); ok('eski kurallarda sıralama eskisi gibi', /Başka Öğrenci/.test(await sira()) && await p.evaluate(() => __own.sinif() === false));
    ok('sınıf onayı: hata yok', !er.length, er.join('|')); await c.close(); }
  console.log('Bot düellosu, emoji, rütbe sandığı');
  { const bctx = await b.newContext({ viewport: { width: 390, height: 800 } });
  await bctx.addInitScript(() => { try { sessionStorage.setItem('siga_role', 'member'); } catch (e) {} });
  await bctx.route(/^https?:/, r => r.request().url() === 'https://app.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }) : r.fulfill({ status: 404, body: '' }));
  await bctx.clock.install(); // uzun beklemeler hizli() ile ileri sarılır; zamanlayıcıların sırası aynı kalır
  const bp = await bctx.newPage(); const errs = []; bp.on('pageerror', e => errs.push(e.message)); await bp.goto('https://app.test/'); await bp.waitForTimeout(1000);
  const clean = () => bp.evaluate(() => document.querySelectorAll('.nt-ov,#lnc-ov,#sd-ov').forEach(e => e.remove()));
  await bp.evaluate(() => { __sigaCode.set('ASLAN-KALEM-4321'); document.getElementById('siga-gate')?.remove(); }); await bp.waitForTimeout(1500); await clean();
  await bp.evaluate(() => __meydan.create()); await bp.waitForTimeout(300);
  ok('dört bot; yalnız ilki açık', await bp.evaluate(() => { const l = [...document.querySelectorAll('[data-bot]')]; return l.length === 4 && !l[0].disabled && l.slice(1).every(e => e.disabled); }));
  await bp.screenshot({ path: '/tmp/rv4/bot-panel.png' });
  await bp.evaluate(() => { window.__r = Math.random; document.getElementById('mey-n').value = '10'; document.querySelector('[data-bot="0"]').click(); }); await bp.waitForTimeout(3300);
  ok('bot düellosu başlar; emoji düğmesi ve bot ilerlemesi görünür', await bp.evaluate(() => questions.length === 10 && !document.getElementById('quiz-screen').classList.contains('hidden') && !!document.querySelector('#du-bar .du-open')));
  await bp.evaluate(() => { document.querySelector('#du-bar .du-open').click(); }); await bp.screenshot({ path: '/tmp/rv4/bot-emoji-sec.png' });
  await bp.evaluate(() => document.querySelector('#du-bar [data-e="3"]').click()); await bp.waitForTimeout(400);
  ok('emoji hareketli olarak uçar', await bp.evaluate(() => !!document.querySelector('.du-fly i') && document.querySelector('.du-fly').getAnimations().length > 0));
  await bp.screenshot({ path: '/tmp/rv4/bot-oyun.png' });
  for (let i = 0; i < 400; i++) { if (await bp.evaluate(() => { if (document.getElementById('mey-card')) return true; if (!answered) document.querySelectorAll('#options-grid .option-btn')[questions[currentIdx].correctIdx]?.click(); return false; })) break; await hizli(bp, 500); }
  await bp.waitForTimeout(1000);
  ok('10/10 → bot yenilir, sıradaki açılır', await bp.evaluate(() => { const c = document.getElementById('mey-card'); return !!c && /Kazandın/.test(c.textContent) && localStorage.getItem('siga_bot_v1_ASLAN-KALEM-4321') === '1'; }), await bp.evaluate(() => document.getElementById('mey-card')?.textContent));
  const kil = await bp.evaluate(async () => { const r = {}, V = id => !document.getElementById(id).classList.contains('hidden'), kart = () => document.getElementById('mey-card'), coz = async (n, m) => { for (let i = 0; i < 40 && V('quiz-screen'); i++) { const q = questions[currentIdx]; handleAnswer(i < n ? q.correctIdx : (q.correctIdx + 1) % q.options.length); nextQuestion(); } await new Promise(z => setTimeout(z, 60)); };
    r.kart = !!kart().querySelector('[data-kt]') && !document.getElementById('mc-next') && !document.getElementById('mc-bot') && __duello.kilitli(); goToHome(); __meydan.create(); r.panel = !document.querySelector('[data-bot]') && /10 soruluk/.test(document.querySelector('.mey-ov').textContent);
    document.querySelector('.mey-ov [data-kt]').click(); r.test = questions.length === 10 && quizCustomMeta.id === 'du_test' && !document.querySelector('.skin-ov'); await coz(6); r.alti = __duello.kilitli() && /en az 7 doğru/.test(kart().textContent);
    selectedTestMode = 'ar_to_siga'; selectedVerb = 'all'; startQuiz(8); await coz(8); r.sekiz = __duello.kilitli() && !kart(); startQuiz(10); await coz(7); r.yedi = !__duello.kilitli() && !!document.getElementById('mc-git'); return r; });
  ok('bir düellodan sonra yenisi 10 soruluk test geçilene kadar kapalı (6/10 açmaz, 8 soruluk açmaz, 7/10 açar)', Object.values(kil).every(Boolean), JSON.stringify(kil)); await bp.evaluate(() => { document.querySelectorAll('.nt-ov').forEach(e => e.remove()); document.getElementById('mc-git').click(); }); await bp.waitForTimeout(400);
  await bp.waitForTimeout(3000); await bp.screenshot({ path: '/tmp/rv4/bot-sonuc.png' });
  await bp.evaluate(() => { document.querySelectorAll('#cel-ov').forEach(e => e.remove()); document.querySelector('[data-bot="1"]').click(); }); await bp.waitForTimeout(3300);
  ok('test geçilince sıradaki botla yeni düello başlar', await bp.evaluate(() => __duello.state()?.bot?.i === 1 && document.querySelectorAll('#du-bar').length === 1 && !document.getElementById('quiz-screen').classList.contains('hidden')));
  await bp.evaluate(() => goToHome()); await bp.waitForTimeout(3000);
  ok('düellodan çıkınca emoji düğmesi kalkar', await bp.evaluate(() => !document.getElementById('du-bar')));
  await clean();
  ok('sandık büyük rütbede üst seviyeden başlar ve ödülü artar', await bp.evaluate(() => { const a = __chest.plan(1), c = __chest.plan(6), d = __chest.plan(13); return a.floor === 1 && c.stars >= 2 && d.stars === 4 && d.amt === 230; }));
  ok('sayfa hatası yok (bot)', !errs.length, errs.join(' | '));
  await bctx.close(); }
  { const wc = await b.newContext({ viewport: { width: 1366, height: 768 } }); await wc.route(/^https?:/, r => r.request().url() === 'https://app.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }) : r.fulfill({ status: 404, body: '' }));
    const w = await wc.newPage(); await w.goto('https://app.test/'); await w.waitForTimeout(1500); const fit = [];
    for (const ui of ['', 'arena', 'saha', 'blok', 'murekkep']) fit.push(await w.evaluate(async ui => { document.getElementById('siga-gate')?.remove(); const R = document.documentElement; if (ui) { R.classList.remove('kv'); R.classList.add('ar'); R.dataset.ui = ui; } openQuizSetup(); await new Promise(r => setTimeout(r, 150)); const e = document.querySelector('.strip-back'), r = e.getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(e); const t = g.getBoundingClientRect(); return t.width > 60 && t.left >= r.left && t.right <= r.right && t.top >= r.top && t.bottom <= r.bottom; }, ui));
    ok('bilgisayarda Ana Menü yazısı tuşa sığar (tüm arayüzler)', fit.every(Boolean), fit.join()); if (process.env.SHOT) await w.screenshot({ path: '/tmp/fk4.png' }); await w.evaluate(() => document.querySelector('.strip-back').click()); ok('Ana Menü tuşu ana sayfaya döner', await w.evaluate(() => !document.getElementById('welcome-screen').classList.contains('hidden'))); await wc.close(); }
  console.log('Oyunlarda ekran kaymaz');
  { const sc = await ctxOf(b); const mk = async () => { const q = await sc.newPage(); q.errs = []; q.on('pageerror', e => q.errs.push(e.message)); await q.setViewportSize({ width: 390, height: 664 }); await q.goto('http://app.test/'); await q.waitForTimeout(1500); await q.evaluate(() => { document.querySelectorAll('#lnc-ov,.nt-ov').forEach(e => e.remove()); window.__lncOn = false; }); return q; };
    const h = await mk(); await h.evaluate(() => { openLiveMenu(); document.getElementById('lv-host').click(); document.querySelector('#lh-game-cards [data-g="rr"]').click(); document.getElementById('lh-go').click(); }); await h.waitForSelector('#lh-pin', { timeout: 9000 }); const pin = await h.textContent('#lh-pin');
    const p = await mk(); await p.evaluate(x => openLiveJoin(x), pin); await p.waitForTimeout(300); await p.evaluate(x => { document.getElementById('lp-pin').value = x; document.getElementById('lp-name').value = 'Ali'; [...document.querySelectorAll('#live-body button')].find(b => /Katıl/.test(b.textContent)).click(); }, pin); await h.waitForTimeout(700);
    await h.bringToFront(); await h.evaluate(() => document.getElementById('lh-start').click()); await p.bringToFront(); await p.waitForSelector('#rr-opts', { timeout: 15000 });
    const T = new Set(); let over = 0; for (let i = 0; i < 5; i++) { const r = await p.evaluate(() => { scrollTo(0, 500); const o = document.getElementById('rr-opts'); if (!o) return null; const v = [Math.round(o.getBoundingClientRect().top), document.documentElement.scrollHeight - innerHeight, scrollY]; o.querySelector('button').click(); return v; }); if (r) { T.add(r[0]); over = Math.max(over, r[1], r[2]); } await p.waitForTimeout(1600); }
    ok('Robot Run: şıklar yerinden oynamaz, sayfa kaymaz', T.size === 1 && over <= 0, [...T].join() + ' / ' + over);
    await p.evaluate(() => { openLiveMenu(); }); ok('oyundan çıkınca sayfa yine normal kayar', await p.evaluate(() => !document.documentElement.classList.contains('rr-play') && !document.documentElement.classList.contains('rr-hold')));
    const e = await mk(); await e.evaluate(() => { goToHome('game'); openEscapeScreen(); document.getElementById('esc-pool-select').value = 'ayet_hadis'; startEscapeGame(); }); await e.waitForTimeout(4300); let eo = 0, cut = 0; for (let i = 0; i < 3; i++) { const r = await e.evaluate(() => { scrollTo(0, 500); const q = document.querySelector('#esc-body>div.p-5'), y = document.getElementById('esc-body'); const v = [document.documentElement.scrollHeight - innerHeight + scrollY, Math.max(q.scrollHeight - q.clientHeight, y.scrollHeight - y.clientHeight)]; document.querySelector('#esc-options-grid button')?.click(); return v; }); eo = Math.max(eo, r[0]); cut = Math.max(cut, r[1]); await e.waitForTimeout(2300); }
    ok('Büyük Kaçış tek ekrana sığar', eo <= 0 && cut <= 12, eo + ' / ' + cut); if (process.env.SHOT) await e.screenshot({ path: '/tmp/ss/es.png' });
    ok('kayma testinde hata yok', !h.errs.length && !p.errs.length && !e.errs.length, [...h.errs, ...p.errs, ...e.errs].join('|')); await sc.close(); }
  console.log('Sağlamlık taraması (2026-12-23)');
  { const sc = await ctxOf(b), errs = []; await sc.addInitScript(() => sessionStorage.setItem('siga_role', 'member')); const mk = async () => { const q = await sc.newPage(); q.on('pageerror', e => errs.push(e.message)); q.on('dialog', d => d.accept().catch(() => {})); await q.goto('http://app.test/'); await q.waitForTimeout(1500); await q.evaluate(() => { document.querySelectorAll('#lnc-ov,.nt-ov').forEach(e => e.remove()); window.__lncOn = false; }); return q; };
    const q = await mk(), Q = (f, a) => q.evaluate(f, a), scr = () => Q(() => [...document.querySelectorAll('[id$="-screen"]')].filter(e => e.offsetParent).map(e => e.id).join());
    ok('Türkçe ekler son ünlüye uyar (öldürülmediniz)', await Q(() => { const I = { a: 'ı', ı: 'ı', e: 'i', i: 'i', o: 'u', u: 'u', ö: 'ü', ü: 'ü' }; return EMSILE_DB.some(x => /öldürülmediniz/.test(x.meaning)) && EMSILE_DB.every(x => (x.meaning.match(/[a-zçğıöşü]+n[ıiuü]z(?![a-zçğıöşü])/g) || []).every(w => { const v = w.match(/[aıoueiöü]/g); return v.length < 2 || I[v[v.length - 2]] === v[v.length - 1]; })); }));
    const nav = []; for (const f of ['openProgressScreen()', 'openQuizSetup()', '__yol.open()', '__mkt.open()']) { await Q(f); await q.waitForTimeout(200); if (!await Q(() => { const h = !!history.state; if (h) history.back(); return h; })) { nav.push(''); errs.push(f + ' geçmiş kaydı eklemedi'); continue; } await q.waitForTimeout(300); nav.push(await Q(() => !document.getElementById('welcome-screen').classList.contains('hidden') && !document.querySelector('#yol-ov.on,#mkt-ov') && !history.state)); }
    ok('geri tuşu her ekrandan ana sayfaya döner', nav.every(Boolean), nav.join());
    await Q(() => openProgressScreen()); await q.waitForTimeout(150); await Q(() => __mkt.open()); await q.waitForTimeout(150); await Q(() => document.querySelector('#mkt-ov [data-do="close"]').click()); await q.waitForTimeout(300); ok('market kapanınca alttaki ekran yerinde kalır', await scr() === 'progress-screen', await scr());
    await Q(() => goToHome()); await q.waitForTimeout(300); for (let i = 0; i < 60; i++) { await Q(i => { const F = [() => goToHome(), () => openProgressScreen(), () => __mkt.open(), () => { const e = document.querySelector('#mkt-ov [data-do="close"]'); e && e.click(); }, () => __yol.open(), () => __yol.close(), () => openQuizSetup()]; F[(i * 5 + (i >> 2)) % 7](); if (i % 3 === 0) setTimeout(() => F[i % 7](), i % 9); }, i); await q.waitForTimeout(i % 4 ? 4 : 50); }
    await q.waitForTimeout(500); ok('hızlı geçişte Ana Menü uygulamadan çıkarmaz', /app\.test/.test(q.url()), q.url());
    await Q(() => localStorage.setItem('siga_avi_profiller_v1', 'null')); await Q(() => window.__siga_store_now()); ok('bozulmuş profil deposuna yeniden kayıt yapılır', await Q(() => { const m = JSON.parse(localStorage.getItem('siga_avi_profiller_v1')); return !!m && Object.values(m)[0].profile != null; }));
    ok('bozuk alanlı profil düzelir, sağlam alanlar kalır', await Q(() => { const p = mergeProfile({ totalScore: 'x', totalQuizzes: 7, sigaStats: [null], modeStats: { a: null, b: { total: 2 } }, verbStats: null }); return p.totalScore === 0 && p.totalQuizzes === 7 && !Object.keys(p.sigaStats).length && Object.keys(p.modeStats).join() === 'b' && !!p.verbStats.nasara; }));
    // canlı oyun: kötü niyetli oda sahibi / oyuncu
    const z = await sc.newPage(); await z.goto('http://app.test/'); await z.waitForTimeout(800); const PRE = /PREFIX = '([^']+)'/.exec(HTML)[1]; await z.evaluate(async id => { await __liveNet.loadPeer(); window.cs = []; window.pr = new Peer(id); pr.on('connection', c => cs.push(c)); }, PRE + '4444'); await z.waitForTimeout(200);
    await q.bringToFront(); await Q(() => { goToHome(); openLiveJoin('4444'); }); await q.waitForTimeout(300); await Q(() => { document.getElementById('lp-pin').value = '4444'; document.getElementById('lp-name').value = 'Ali'; [...document.querySelectorAll('#live-body button')].find(b => /Katıl/.test(b.textContent)).click(); }); await q.waitForTimeout(700);
    await z.evaluate(() => { const X = '<img src onerror=window.__xss=1>', all = { gain: X, streak: X, gap: X, caughtAt: X, rank: X, total: X, questions: X, correct: X, pct: X, boosts: X, stage: X, players: X, prompt: X, meta: X, html: X }, s = m => cs.forEach(c => c.send(m)); s({ t: 'welcome', name: X, color: X }); s({ t: 'q', qi: X, dur: X, total: X, options: [{ text: X }, { text: 'b' }], prompt: X, html: X }); s({ t: 'q', options: [null, null] }); s({ t: 'reveal', ok: true, ...all }); s({ t: 'reveal', chase: 1, caught: 1, ...all }); s({ t: 'end', chase: 1, caught: 1, ...all }); s({ t: 'end', rr: 1, tw: { h: X, teams: X }, awards: 'x', ...all }); s({ t: 'end', ...all }); }); await q.waitForTimeout(700);
    ok('kötü niyetli oda sahibi oyuncunun ekranında kod çalıştıramaz', await Q(() => !window.__xss && !document.querySelector('#live-screen img')) && /sıradasın/.test(await Q(() => document.getElementById('live-screen').textContent)));
    const h = await mk(); await h.evaluate(() => { openLiveMenu(); document.getElementById('lv-host').click(); document.querySelector('#lh-game-cards [data-g="tt"]').click(); document.getElementById('lh-go').click(); }); await h.waitForSelector('#lh-pin', { timeout: 9000 }); const pin = await h.textContent('#lh-pin');
    await z.evaluate(id => { const c = pr.connect(id); c.on('open', () => { c.send({ t: 'hello', key: '__proto__', name: 'Kötü' }); c.send({ t: 'hello', key: 'iyi', name: 'İyi' }); window.cc = c; }); }, PRE + pin); await h.waitForTimeout(500); const lob = await h.evaluate(() => document.getElementById('live-screen').textContent); ok('"__proto__" adlı oyuncu odaya alınmaz, diğeri alınır', /İyi/.test(lob) && !/Kötü/.test(lob));
    await h.evaluate(() => goToHome()); await z.evaluate(() => { for (const m of [{ t: 'hello', key: 'geç', name: 'Geç' }, { t: 'left' }, { t: 'ans' }]) cc.send(m); }); await h.waitForTimeout(400);
    ok('sağlamlık testinde hata yok', !errs.length, errs.join('|')); await sc.close(); }
  { // giriş ekranı: kontrol sürerken Geri
    const gc = await b.newContext({ viewport: { width: 390, height: 800 } }), ge = []; await gc.route(/^https?:/, async r => { if (r.request().url() === 'https://app.test/') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }); await new Promise(z => setTimeout(z, 500)); return r.fulfill({ status: 404, body: '' }).catch(() => {}); });
    const g = await gc.newPage(); g.on('pageerror', e => ge.push(e.message)); let dl = 0; g.on('dialog', d => { dl++; d.dismiss(); }); await g.goto('https://app.test/'); await g.waitForTimeout(1500); await g.click('#g-new'); await g.fill('#g-code-ed', 'SEKER-GUNES-1234'); await g.click('#g-back'); await g.waitForTimeout(1500);
    await g.click('#g-member'); await g.fill('#g-code-in', 'SEKER-GUNES-1234'); await g.click('#g-go'); await g.click('#g-back'); await g.waitForTimeout(1800); ok('kontrol sürerken Geri: hata da, arkadan gelen soru da yok', !ge.length && !dl, ge.join('|') + ' ' + dl);
    await g.click('#g-member'); await g.fill('#g-code-in', 'SEKER-GUNES-1234'); await g.click('#g-go'); await g.waitForTimeout(2200); ok('kayıtsız kodla giriş yeni profil sorusunu sorar', dl === 1 && !ge.length, dl + ' ' + ge.join('|')); await gc.close(); }
  { // yönetici paneli: bozuk ve kötü niyetli öğrenci kaydı
    const pc = await b.newContext({ viewport: { width: 390, height: 800 } }), pe = [], N = Date.now(), X = '<img src onerror=window.__xss=1>'; const E = o => ({ fields: Object.fromEntries(Object.entries(o).map(([k, x]) => [k, typeof x === 'number' ? { integerValue: String(x) } : { stringValue: x }])) });
    await pc.addInitScript(() => { sessionStorage.setItem('siga_role', 'admin'); sessionStorage.setItem('siga_admin_tok', JSON.stringify({ idToken: 'x', refreshToken: 'y', exp: Date.now() + 9e6 })); localStorage.setItem('siga_seen_ver', JSON.stringify('9999')); });
    const W = ['null', '[null]', '{"a":1}', '5', 'bozuk{', JSON.stringify([{ v: 'nasara', s: 'Mâzî', ar: X, c: X, t: X }, { v: 'nasara', s: X, ar: 'ا', c: 2, t: 6 }, { v: '_t', a: X, c: X }])];
    await pc.route(/^https?:/, r => { const u = r.request().url(), j = o => r.fulfill({ contentType: 'application/json', body: JSON.stringify(o) }); if (u === 'https://app.test/') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML });
      if (/documents\/students/.test(u)) return j({ documents: W.map((w, i) => ({ name: 'x/students/s' + i, ...E({ name: i ? 'Öğrenci ' + i : X, code: 'KOD-KOD-1234', acc: i === 5 ? X : 70, tot: i === 5 ? X : 100, n: i === 5 ? X : 3, q: X, last: N, rk: X, weak: w, vs: w }) })) });
      if (/documents\/joins/.test(u)) return j({ documents: [{ name: 'x/joins/a' }, { name: 'x/joins/b', ...E({ c: 'KOD-KOD-1234', dev: X, t: N }) }] }); if (/runQuery/.test(u)) return j([{ document: { name: 'x/results/1', ...E({ sid: 's5', pct: X, score: X, correct: X, total: X, mode: X, verb: X, t: N }) } }, { document: { name: 'x/results/2' } }]); return r.fulfill({ status: 404, body: '' }); });
    const p = await pc.newPage(); p.on('pageerror', e => pe.push(e.message)); await p.goto('https://app.test/'); await p.waitForTimeout(1200); await p.evaluate(() => openAdminPanel()); await p.waitForTimeout(700); const home = await p.evaluate(() => document.getElementById('ap-body').textContent);
    for (const t of ['fb', 'sys', 'stu']) { await p.click('#ap-foot [data-tab="' + t + '"]'); await p.waitForTimeout(300); } const n = await p.evaluate(() => document.querySelectorAll('#ap-list .st').length); for (const id of ['s0', 's5']) { await p.evaluate(id => document.querySelector('[data-tg="' + id + '"]').click(), id); await p.evaluate(id => document.querySelector('[data-dt="' + id + '"]').click(), id); await p.waitForTimeout(250); if (id === 's5') ok('Ayrıntılar bozuk veriyi süzer', await p.evaluate(() => /2\/6 doğru/.test(document.getElementById('rs-ov').textContent) && !document.querySelector('#rs-ov img') && !/NaN|undefined/.test(document.getElementById('rs-ov').textContent))); await p.click('#rs-x'); }
    ok('bozuk kayıt paneli kapatmaz, içindeki kod çalışmaz', /Test çözen/.test(home) && /Cihaz onayı/.test(home) && !/NaN|undefined/.test(home) && n === 6 && !pe.length && await p.evaluate(() => !window.__xss), n + ' ' + pe.join('|')); await pc.close(); }
  console.log('Öğrenci geri bildirimleri (2026-12-23)');
  { const oc = await ctxOf(b), errs = []; await oc.addInitScript(() => { sessionStorage.setItem('siga_role', 'member'); localStorage.setItem('siga_seen_ver', '"9999"'); localStorage.setItem('siga_push_asked', '1'); localStorage.setItem('siga_avi_ogrenci_kodu', '"ASLAN-KALEM-4321"'); if (!localStorage.getItem('siga_name_v1')) localStorage.setItem('siga_name_v1', JSON.stringify({ 'ASLAN-KALEM-4321': 'Ali Veli' })); localStorage.setItem('siga_lb_name_ok_ASLAN-KALEM-4321', '1'); localStorage.setItem('siga_nm_warn_v1_ASLAN-KALEM-4321', '1'); });
    const q = await oc.newPage(), Q = (f, a) => q.evaluate(f, a), W = t => q.waitForTimeout(t); q.on('pageerror', e => errs.push(e.message)); await q.setViewportSize({ width: 390, height: 700 }); const ac = async () => { await q.goto('http://app.test/'); await W(1800); }; await ac();
    await Q(() => { document.querySelectorAll('#lnc-ov,.nt-ov').forEach(e => e.remove()); window.__lncOn = false; window.__coz = async f => { for (let i = 0; i < 40 && !document.getElementById('quiz-screen').classList.contains('hidden'); i++) { handleAnswer(f(questions[currentIdx])); nextQuestion(); } await new Promise(z => setTimeout(z, 150)); }; });
    const zy = await Q(async () => { const r = []; selectedTestMode = 'ar_to_siga'; selectedVerb = 'all'; startQuiz(6); await __coz(x => (x.correctIdx + 1) % x.options.length); r.push(__weakEntries().length); for (let k = 0; k < 3; k++) { startWeakSigaQuiz(); await __coz(x => x.correctIdx); r.push(__weakEntries().length + ':' + userProfile.totalScore); } return r; });
    ok('telafi testi her zayıf sîgayı iki kez sorar; hepsi bilinince liste boşalır, sonsuz puan alınamaz', zy[0] > 0 && /^0:/.test(zy[1]) && zy[1] === zy[2] && zy[2] === zy[3], zy.join(' | '));
    const zt = await Q(async () => { const r = {}, ST = userProfile.sigaStats, K = Object.keys(ST).slice(0, 3); K.forEach(k => { ST[k].k = 0; ST[k].correct = 0; ST[k].total = 1; }); startWeakSigaQuiz(); const a = questions.map(q => q.sigaKey); r.iki = K.every(k => a.filter(x => x === k).length === 2) && a.length === 6; r.ard = !a.some((k, i) => i && k === a[i - 1]); r.bicim = K.every(k => { const l = questions.filter(q => q.sigaKey === k); return (l[0].question || l[0].prompt || '') + l[0].options.map(o => o.text).sort() !== (l[1].question || l[1].prompt || '') + l[1].options.map(o => o.text).sort(); }); const kot = K[0]; let bir = 0; await __coz(q => q.sigaKey === kot && !bir++ ? (q.correctIdx + 1) % q.options.length : q.correctIdx); r.kalan = __weakEntries().map(e => e.key).join() === kot; startWeakSigaQuiz(); r.tek = questions.length === 2; await __coz(q => q.correctIdx); r.bos = __weakEntries().length === 0; return r; });
    ok('telafi: iki ayrı biçim, art arda gelmez, yanlış yapılan listede kalır', Object.values(zt).every(Boolean), JSON.stringify(zt));
    const ye = await Q(async () => { const r = []; for (const id of ['gatele:emr', 'ketebe:mazi']) { const nd = __yol.nodes().find(n => n.id === id); for (let d = 0; d < 8; d++) { __yol.play(nd); const kot = new Set(questions.filter(q => /Tesniye/.test(q.sigaLabel)).slice(0, 2)); await __coz(q => kot.has(q) ? (q.correctIdx + 1) % q.options.length : q.correctIdx); if (kot.size) break; } const n = __weakEntries().length; startWeakSigaQuiz(); const m = questions.length; await __coz(q => q.correctIdx); r.push(n > 0 && m === n * 2 && !__weakEntries().length); } return r; });
    ok('Yolculukta yanlış yapılan ikiz yazılışlı sîganın telafisi açılır ve biter', ye.every(Boolean), ye.join());
    const ur = await Q(() => { const g = [selectedTestMode, selectedVerb, selectedTense], K = new Map(); for (const m of ['meaning_to_siga', 'siga_to_meaning', 'ar_to_siga', 'emsile_muhtelife', 'ayet_hadis', 'siga_builder', 'confusables']) { selectedTestMode = m; selectedTense = 'all'; for (const v of Object.keys(VERBS)) { selectedVerb = v; (buildQuestions(5000) || []).forEach(q => { if (q.sigaKey) K.set(q.sigaKey, { key: q.sigaKey, verbId: q.verbId, siga: q.sigaLabel, modeId: m }); }); } } [selectedTestMode, selectedVerb, selectedTense] = g; const L = [...K.values()]; return [L.length, ...[0, 1].map(t => { const S = new Set(__buildForEntries(L, t).map(q => q.sigaKey)); return L.filter(x => !S.has(x.key)).length; })]; });
    ok('kayda geçebilen her sîganın telafi sorusu üretilir (iki biçimde de)', ur[0] > 3000 && !ur[1] && !ur[2], ur.join());
    ok('yeniden yanlış yapılan sîga listeye geri döner', await Q(async () => { const k = Object.keys(userProfile.sigaStats)[0], s = userProfile.sigaStats[k]; await CloudAuth.saveQuizResult({ modeId: 'x', mode: 'x', total: 1, correct: 0, score: 0, percent: 0, sigaStats: { [k]: { verbId: s.verbId, siga: s.siga, correct: 0, total: 1, k: 0 } } }); return __weakEntries().map(e => e.key).join() === k; }));
    const il = await Q(() => { const yd = JSON.stringify(__leitner.load()), ss = userProfile.sigaStats; __leitner.clear(); userProfile.sigaStats = {}; const n = Date.now(), G = 864e5, sor = (k, ok) => recordQuestionStat({ sigaKey: k, verbId: 'nasara', sigaLabel: k, modeId: 'ar_to_siga' }, ok), it = k => __leitner.load().items[k] || {};
      sor('a', true); const r = [it('a').ilk === 1 && Math.round((it('a').nextReviewAt - n) / G) === 3 && __leitner.boxCounts().join() === '0,0,0,0' && !__leitner.due().length];
      userProfile.sigaStats.b = { verbId: 'nasara', siga: 'b', correct: 1, total: 1 }; sor('b', true); r.push(!it('b').box); for (let i = 0; i < 80; i++) sor('c' + i, true); r.push(Object.keys(__leitner.load().items).length === 60);
      const d = __leitner.load(); Object.values(d.items).forEach(x => { x.nextReviewAt = n - 1e3; }); d.items.y = { box: 1, nextReviewAt: n - 1, verbId: 'nasara', siga: 'y' }; __leitner.save(d); r.push(__leitner.due().length === 11 && __leitner.due()[0][0] === 'y'); sor('a', true); sor('c1', false); r.push(it('a').ilk === 2 && it('c1').box === 1 && !it('c1').ilk && !__leitner.due().some(x => x[0] === 'a'));
      __leitner.clear(); userProfile.sigaStats = ss; __leitner.save(JSON.parse(yd)); return r; });
    ok('ilk kez bilinen sîga üç gün sonra bir kez sorulur, kutulara sayılmaz, günde en çok 10', il.length === 5 && il.every(Boolean), il.join());
    ok('ayet soruları: her fiilde en az 3, şıklar ayrı, işaretli kelime var', await Q(() => Object.keys(VERBS).every(v => AYET_HADIS_QUESTIONS.filter(q => q.cat === v).length >= 3) && AYET_HADIS_QUESTIONS.every(q => q.opts.length === 4 && new Set(q.opts).size === 4 && q.opts[q.ans] && /<mark>[^<]+<\/mark>/.test(q.ar) && q.src && q.meal)));
    await Q(() => { goToHome('study'); __leitnerRender(); }); await W(400); ok('ana sayfada tek tekrar kartı var', await Q(() => document.querySelectorAll('#srs-card [data-tk]').length === 2 && !document.getElementById('home-weak-pill').offsetParent && !(document.getElementById('home-due-btn') || {}).offsetParent));
    await Q(() => { selectedTestMode = 'ayet_hadis'; selectedVerb = 'all'; startQuiz(5); }); await W(700); await Q(() => handleAnswer(questions[0].correctIdx)); await W(150);
    ok('cevaptan sonra "Sonraki Soru" kaydırmadan ekranda', await Q(() => { const r = document.getElementById('next-btn').getBoundingClientRect(); return r.top > 300 && r.bottom <= innerHeight; }));
    const ov = await Q(() => [...document.querySelectorAll('.nt-ov,#cel-ov')].map(e => e.textContent.slice(0, 60)).join('|')); await Q(() => { document.querySelectorAll('.nt-ov,#cel-ov').forEach(e => e.remove()); setAutoNext(true); }); await W(1900); const o1 = await Q(() => currentIdx + ',' + answered); await Q(() => handleAnswer((questions[1].correctIdx + 1) % questions[1].options.length)); await W(1900); const o2 = await Q(() => currentIdx + ',' + answered); await Q(() => setAutoNext(false)); ok('otomatik geçiş yalnız doğruda çalışır', o1 === '1,false' && o2 === '1,true', o1 + ' ' + o2 + ' ' + ov);
    const once = await Q(() => ({ s: score, t: userProfile.totalScore, p: JSON.stringify(questions.map(x => x.reviewPrompt)) })); await ac(); const son = await Q(() => ({ q: !document.getElementById('quiz-screen').classList.contains('hidden'), i: currentIdx, s: score, t: userProfile.totalScore, p: JSON.stringify(questions.map(x => x.reviewPrompt)), l: !!document.getElementById('lnc-ov') }));
    ok('kapanan uygulama aynı soruya döner, puan iki kez yazılmaz', son.q && son.i === 2 && son.s === once.s && son.t === once.t && son.p === once.p && !son.l, JSON.stringify([once, son]).slice(0, 300));
    await Q(() => goToHome('game')); await W(300); await ac(); ok('kapanan uygulama aynı bölümde açılır', await Q(() => document.documentElement.dataset.mode === 'game' && !document.getElementById('lnc-ov')));
    await Q(() => __prof.open()); await q.click('[data-p=ad]'); await q.fill('#rs-name-in', 'ali'); await q.click('#rs-name-go'); const er = await q.textContent('#rs-name-err'); await q.fill('#rs-name-in', 'ahmet kaya'); await q.click('#rs-name-go'); await W(200); await q.click('[data-p=ad]'); ok('profilden ad değişir: gerçek ad kuralı ve haftada bir sınırı', !!er && await Q(() => __sigaName.get() === 'Ahmet Kaya' && /Ahmet Kaya/.test(document.querySelector('#pf-ov h1').textContent) && !document.getElementById('rs-name-ov')));
    ok('geri bildirim düzeltmelerinde hata yok', !errs.length, errs.join('|')); await oc.close(); }
  { // canlı oyun: anında doğrulama ve bayrak
    const lc = await ctxOf(b), le = []; await lc.addInitScript(() => sessionStorage.setItem('siga_role', 'member')); const mk = async () => { const q = await lc.newPage(); q.on('pageerror', e => le.push(e.message)); q.on('dialog', d => d.accept().catch(() => {})); await q.goto('http://app.test/'); await q.waitForTimeout(1500); await q.evaluate(() => { document.querySelectorAll('#lnc-ov,.nt-ov').forEach(e => e.remove()); window.__lncOn = false; }); return q; };
    const h = await mk(), p = await mk(); await h.evaluate(() => { openLiveMenu(); document.getElementById('lv-host').click(); document.querySelector('#lh-game-cards [data-g="ck"]').click(); document.getElementById('lh-go').click(); }); await h.waitForSelector('#lh-pin', { timeout: 9000 }); const pin = await h.textContent('#lh-pin');
    await p.evaluate(() => openLiveJoin('')); await p.waitForTimeout(300); await p.evaluate(n => { document.getElementById('lp-pin').value = n; document.getElementById('lp-name').value = 'Veli'; [...document.querySelectorAll('#live-body button')].find(b => /Katıl/.test(b.textContent)).click(); }, pin.trim()); await p.waitForTimeout(700);
    await h.evaluate(() => [...document.querySelectorAll('#live-screen button')].find(e => /Başlat/.test(e.textContent)).click()); await h.waitForSelector('#rr-skip'); await h.click('#rr-skip'); await p.waitForSelector('#rr-opts button', { timeout: 9000 });
    const aninda = await p.evaluate(() => { document.querySelector('#rr-opts button').click(); return /Doğru|Yanlış/.test(document.getElementById('rr-note').textContent); }); ok('canlı oyunda cevap beklemeden doğrulanır', aninda);
    for (let i = 0; i < 400 && !await p.$('#ck-map'); i++) { await p.evaluate(() => { const o = document.querySelector('#rr-opts button'); if (o) o.click(); }); await p.waitForTimeout(250); }
    const by = await p.evaluate(async () => { const M = document.getElementById('ck-map'); if (!M) return 'harita yok'; const v = M.querySelector('[data-x]').getBoundingClientRect(), n = [...M.children].filter(e => !e.dataset.x).map(e => [e, e.getBoundingClientRect()]).sort((a, b) => Math.hypot(a[1].x - v.x, a[1].y - v.y) - Math.hypot(b[1].x - v.x, b[1].y - v.y))[0]; n[0].dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: n[1].x + n[1].width / 2, clientY: n[1].y + n[1].height / 2 })); await new Promise(z => setTimeout(z, 250)); return document.getElementById('live-screen').textContent; });
    ok('bayrak: yanına dokununca en yakın kareye dikilir', /Bayrak dikildi/.test(by), by.slice(0, 80)); ok('bayrak testinde hata yok', !le.length, le.join('|')); await lc.close(); }
  console.log('Gerçekçi sandıklar');
  { const sc = await ctxOf(b), se = []; await sc.addInitScript(() => { sessionStorage.setItem('siga_role', 'member'); localStorage.setItem('siga_seen_ver', '"9999"'); localStorage.setItem('siga_push_asked', '1'); localStorage.setItem('siga_avi_ogrenci_kodu', '"ASLAN-KALEM-4321"'); localStorage.setItem('siga_name_v1', JSON.stringify({ 'ASLAN-KALEM-4321': 'Ali Veli' })); localStorage.setItem('siga_lb_name_ok_ASLAN-KALEM-4321', '1'); localStorage.setItem('siga_nm_warn_v1_ASLAN-KALEM-4321', '1'); localStorage.setItem('siga_chest_seen_ASLAN-KALEM-4321', '99'); });
    const q = await sc.newPage(), Q = (f, a) => q.evaluate(f, a); q.on('pageerror', e => se.push(e.message)); await q.setViewportSize({ width: 390, height: 640 }); await q.goto('http://app.test/'); await q.waitForTimeout(1500); await Q(() => { document.querySelectorAll('#lnc-ov,.nt-ov').forEach(e => e.remove()); window.__lncOn = false; userProfile.totalScore = 36000; userProfile.tb = 14; });
    const hz = () => q.waitForFunction(() => /dokun/.test((document.querySelector('.sn-ip p') || {}).textContent || ''), null, { timeout: 30000 });
    const kd = []; for (let i = 1; i <= 14; i++) { await Q(i => { __mkt.soruYaz(i, i === 12); __chest.open(i); }, i); await hz(); kd.push(await Q(() => { __chest.sahne().dene.adim(3); return document.querySelector('.sn-stage canvas').width > 100; })); await q.keyboard.press('Escape'); } ok('14 rütbenin sandığı da hazırlanıp çizilir', kd.length === 14 && kd.every(Boolean) && await Q(() => !document.getElementById('sd-ov') && !__chest.sahne()));
    await Q(() => __chest.open(12)); await hz(); ok('dört yıldızlı başlık ekrana sığar', await Q(() => { const r = document.querySelector('.sn-top').getBoundingClientRect(), x = document.querySelector('.sd-x').getBoundingClientRect(); return r.left >= x.right && r.right <= innerWidth && r.height < 64; }), await Q(() => JSON.stringify(document.querySelector('.sn-top').getBoundingClientRect())));
    for (let k = 0; k < 3; k++) { await Q(() => { document.querySelector('.sd-chest').click(); __chest.sahne().dene.adim(25); }); } await q.keyboard.press('Escape'); ok('son dokunuşta ödül hemen yazılır, Esc bozmaz', await Q(() => __mkt.opened(12) && !!document.getElementById('sd-ov')));
    await Q(() => __chest.sahne().dene.adim(200)); await q.waitForSelector('.sd-ok'); ok('soru bilindiyse sayaç iki kat ödülü gösterir, ek ödeme ayrı yazılır', await Q(() => document.querySelector('.sn-odul b').textContent === '+' + __chest.plan(12).amt * 2 && +__mkt.state().e['c:12'] === __chest.plan(12).amt && +__mkt.state().e['cs:12'] === __chest.plan(12).amt)); await q.click('.sd-ok'); ok('Al deyince sahne kapanır, kaynaklar bırakılır', await Q(() => !document.getElementById('sd-ov') && !__chest.sahne() && !__chest.open(12)));
    await Q(() => { localStorage.setItem('siga_anim_v1', 'calm'); document.documentElement.classList.add('anim-calm'); __chest.open(5); }); await hz(); await Q(() => document.querySelector('.sd-chest').click()); await q.waitForSelector('.sd-ok'); ok('Sakin modda tek dokunuşta açılır', await Q(() => __mkt.opened(5) && document.querySelector('.sn-odul b').textContent === '+' + __chest.plan(5).amt)); await q.click('.sd-ok'); await Q(() => document.documentElement.classList.remove('anim-calm'));
    await Q(() => { hideAllScreens(); document.getElementById('live-screen').classList.remove('hidden'); const c = document.createElement('canvas'); c.style.cssText = 'display:block;width:100%;height:400px'; document.getElementById('live-body').replaceChildren(c); RRScene.init(c); window.__cz = 0; const o = __sandik.hazine; __sandik.hazine = (...a) => o(...a).then(z => { const k = z.ciz; z.ciz = (...x) => { window.__cz++; return k(...x); }; return z; }); RRScene.ttStart([{ key: 'a', name: 'Ahmet', on: true }, { key: 'b', name: 'Ömer', on: true }]); RRScene.ttSet('a', 9, 5); RRScene.start(); });
    await q.waitForFunction(() => window.__cz > 20, null, { timeout: 30000 }).catch(() => {}); ok('canlı Hazine Sandığı sahnesi yeni sandıkları çizer', await Q(() => window.__cz > 20)); await Q(() => RRScene.stop()); ok('sandık testinde hata yok', !se.length, se.join('|')); await sc.close(); }
  console.log('Yönetici paneli');
  const actx = await b.newContext({ viewport: { width: 390, height: 800 } }); let pub = null, cfgFail = false, cm = [], cmFail = false, ony = null;
  const enc = o => ({ fields: Object.fromEntries(Object.entries(o).map(([k, x]) => [k, typeof x === 'number' ? { integerValue: String(x) } : { stringValue: x }])) });
  const NOW = Date.now(), STU = [['s1', 'Örnek Bir', 92, 1], ['s2', 'Örnek İki', 58, 2], ['s3', '<img src=x onerror=window.__xss=1>', 64, 240]];
  await actx.addInitScript(() => { sessionStorage.setItem('siga_role', 'admin'); sessionStorage.setItem('siga_admin_tok', JSON.stringify({ idToken: 'x', refreshToken: 'y', exp: Date.now() + 9e6 })); localStorage.setItem('siga_seen_ver', JSON.stringify('9999')); });
  await actx.route(/^https?:/, r => { const q = r.request(), u = q.url(), j = o => r.fulfill({ contentType: 'application/json', body: JSON.stringify(o) });
    if (u === 'https://app.test/') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML });
    if (/config\/classroom/.test(u)) { if (q.method() === 'PATCH') { pub = JSON.parse(JSON.parse(q.postData()).fields.json.stringValue); return j({}); } return cfgFail ? r.fulfill({ status: 503, body: '' }) : j({ fields: { json: { stringValue: JSON.stringify({ v: 1, verbs: ['nasara', 'ketebe'], feat: { surv: false }, note: '3. hafta' }) } } }); }
    if (/config\/onay/.test(u)) return ony === null ? r.fulfill({ status: 403, body: '{}' }) : ony === 0 ? r.fulfill({ status: 404, body: '{}' }) : j(ony);
    if (/documents\/students/.test(u)) return j({ documents: STU.map(s => ({ name: 'x/students/' + s[0], ...enc({ name: s[1], code: 'KOD-KOD-1234', acc: s[2], tot: s[2] * 10, n: 12, last: NOW - s[3] * 36e5, rk: 'Çırak', weak: JSON.stringify([{ v: 'nasara', s: 'Cahd-ı Mutlak', ar: 'لَمْ يَنْصُرْ', c: 2, t: 6 }, { v: 'ketebe', s: 'Emr-i Gâib', ar: 'لِيَكْتُبْ', c: 3, t: 6 }, { v: 'nasara', s: 'Mâzî', ar: 'نَصَرَ', c: 4, t: 6 }]) }) })) });
    if (/documents\/joins/.test(u)) return j({ documents: [{ name: 'x/joins/dev9', ...enc({ c: 'KOD-KOD-1234', dev: 'Android • Chrome', t: NOW }) }] });
    if (/documents\/flags/.test(u)) return j({ documents: [{ name: 'x/flags/s1', ...enc({ k: 'name', nm: 'Örnek Bir', t: NOW }) }] });
    if (/documents:commit/.test(u)) { if (cmFail) return r.fulfill({ status: 403, body: '{}' }); const w = JSON.parse(q.postData()).writes; if (!(w.length === 1 && w[0].update && /\/presence\//.test(w[0].update.name))) cm.push(w); return j({}); } // yöneticinin "buradayım" kaydı sayılmaz
    if (/runQuery/.test(u) && /fieldFilter/.test(q.postData())) return j(cm.some(w => w.some(x => /results\//.test(x.delete || ''))) ? [{}] : [{ document: { name: 'x/results/0' } }]);
    if (/runQuery/.test(u)) return /"errors"/.test(q.postData()) ? j([{ document: { name: 'x/errors/1', ...enc({ m: 'TypeError: a', v: '1', ua: 'Android', scr: 'quiz', s: '', t: NOW }) } }]) : j([...Array(10)].map((_, i) => ({ document: { name: 'x/results/' + i, ...enc({ sid: 's2', pct: i < 5 ? 55 : 80, t: NOW - i * 36e5, mode: 'm', verb: 'nasara' }) } })));
    return r.fulfill({ status: 404, body: '' }); });
  const xp = await actx.newPage(); const xerr = []; xp.on('pageerror', e => xerr.push(e.message)); await xp.goto('https://app.test/'); await xp.waitForTimeout(1200);
  const X = f => xp.evaluate(f), tab = async t => { await xp.click(`#ap-foot [data-tab="${t}"]`); await xp.waitForTimeout(250); };
  ok('iki çekim tablosunda aynı kelime aynı yazılır', await X(() => Object.keys(MUHTELIFE_DB).every(v => MUHTELIFE_DB[v].filter(x => x.siga === 'Fiil-i Mâzî' || x.siga === 'Fiil-i Muzâri').every(x => EMSILE_DB.some(e => e.verbId === v && e.ar === x.ar)))));
  ok('Tüm Mücerred / Mezîd her test türünde soru üretir', await X(() => { const s = [selectedTestMode, selectedVerb, selectedTense]; selectedTense = 'all'; const r = TEST_MODES.every(m => ['all_mucerred', 'all_mezid'].every(v => { selectedTestMode = m.id; selectedVerb = v; const q = buildQuestions(10); return q.length > 0 && q.every(x => !!VERBS[x.verbId].mezidType === (v === 'all_mezid') || m.id === 'confusables'); })); [selectedTestMode, selectedVerb, selectedTense] = s; return r; }));
  ok('takım oyunundan sonra aramadan çalışma bireysel açılır', await X(() => { gameMode = 'team'; startVerbQuizFromSearch(Object.keys(VERBS)[0], 'muttaride'); const r = gameMode === 'single'; goToHome(); return r; }));
  await X(() => openAdminPanel()); await xp.waitForTimeout(700);
  ok('Özet: düşen ve girmeyen öğrenci listelenir', await X(() => { const t = document.getElementById('ap-body').textContent; return /%80’den %55’e/.test(t) && /10 gündür girmedi/.test(t) && !/Örnek Bir/.test(t); }));
  ok('panelde onay bekleyen telefon görünür', await xp.evaluate(() => /Cihaz onayı bekleyenler/.test(document.getElementById('ap-body').textContent)));
  await xp.screenshot({ path: '/tmp/rv4/m/onay.png' });
  await xp.evaluate(() => document.querySelector('[data-jok]').click()); await xp.waitForTimeout(400);
  ok('onay: iki sahiplik kaydına telefon eklenir, istek silinir', cm.length === 1 && cm[0].filter(w => /owners\//.test((w.update || {}).name || '') && w.updateTransforms).length === 2 && cm[0].some(w => /joins\/dev9/.test(w.delete || '')), JSON.stringify(cm));
  cm.length = 0;
  await xp.click('[data-st="s2"]'); await xp.waitForTimeout(250);
  ok('öğrenciye dokununca kartı açılır', await X(() => /Zayıf: Cahd/.test(document.querySelector('.st.on').textContent)));
  await xp.click('[data-hw="s2"]'); await xp.waitForTimeout(500);
  ok('Görev hazırla zayıf sîgaları seçili getirir', await X(() => document.querySelectorAll('[data-wi]:checked').length === 3));
  await xp.click('#gv-make'); await xp.waitForTimeout(300);
  ok('görev linki yalnızca o sîgalardan oluşur', await X(() => { const t = __gorev.decodeTask(document.getElementById('gv-link').value.split('gorev=')[1]); return t.w.length === 3 && t.ttl === 'Örnek için Tekrar Görevi'; }));
  await xp.click('[data-close]'); await xp.waitForTimeout(200);
  await xp.click('[data-dt="s2"]'); await xp.waitForTimeout(200); ok('Ayrıntılar açılır', await X(() => /Çözdüğü testler \(10\)/.test(document.getElementById('rs-ov').textContent)));
  await xp.click('#rs-back'); ok('geri dönünce panel yerinde', await X(() => !document.getElementById('rs-ov') && !!document.getElementById('ap-list')));
  await xp.click('[data-f="all"]'); await xp.fill('#ap-q', 'iki'); ok('arama süzer', await X(() => document.querySelectorAll('#ap-list .st').length === 1));
  await xp.fill('#ap-q', ''); ok('öğrenci adındaki HTML çalışmaz', await X(() => !window.__xss && document.querySelectorAll('#ap-list .st').length === 3 && !document.querySelector('#ap-list img')));
  ok('ad kontrolü: uygunsuz ad ve bekleyen istek işaretli', await X(() => { const t = [...document.querySelectorAll('#ap-list .st')].map(e => e.textContent); return /bekleniyor/.test(t.find(x => /Örnek Bir/.test(x))) && t.filter(x => /Ad uygun değil/.test(x)).length === 1 && !/uygun değil|Aynı ad|bekleniyor/.test(t.find(x => /Örnek İki/.test(x))); }));
  if (!await X(() => !!document.querySelector('[data-fix="s2"]'))) await xp.click('[data-tg="s2"]');
  cmFail = true; await xp.click('[data-fix="s2"]'); await xp.waitForTimeout(300); ok('kurallar eskiyse açıkça söyler, işaret koymaz', await X(() => /kurallarını güncellemen/.test(document.querySelector('.st.on').textContent) && !/bekleniyor/.test(document.querySelector('.st.on').textContent)));
  await xp.click('[data-dask="s2"]'); await xp.click('[data-dyes="s2"]'); await xp.waitForTimeout(300); ok('silme reddedilirse öğrenci listede kalır', await X(() => document.querySelectorAll('#ap-list .st').length === 3));
  cmFail = false; await xp.click('[data-fix="s2"]'); await xp.waitForTimeout(300); ok('ad düzeltme isteği gönderilir', cm.length === 1 && /flags\/s2$/.test(cm[0][0].update.name) && cm[0][0].update.fields.k.stringValue === 'name' && await X(() => /bekleniyor/.test(document.querySelector('.st.on').textContent)), JSON.stringify(cm));
  await xp.click('[data-dask="s2"]'); await xp.click('[data-dno]'); ok('silme onay ister, Vazgeç bir şey silmez', cm.length === 1 && await X(() => !document.querySelector('[data-dyes]')));
  await xp.click('[data-dask="s2"]'); await xp.click('[data-dyes="s2"]'); await xp.waitForTimeout(500);
  ok('silince bütün kayıtlar gider', (() => { const w = cm[1].map(x => x.delete ? x.delete.split('/documents/')[1].replace(/backups\/.*/, 'backups/#') : x.update.fields.k.stringValue).sort().join(); return w === 'backups/#,del,del,duels/s2,leaderboard/s2,presence/s2,students/s2' && /results\/0/.test(cm[2][0].delete); })(), JSON.stringify(cm[1]));
  ok('silinen öğrenci listeden çıkar', await X(() => document.querySelectorAll('#ap-list .st').length === 2));
  await tab('cfg'); ok('mevcut ayar yüklenir, değişiklik yokken kaydet çubuğu yok', await X(() => document.querySelectorAll('[data-v][aria-pressed="true"]').length === 2 && document.querySelector('[data-ft="surv"]').getAttribute('aria-checked') === 'false' && !document.querySelector('.save')));
  await X(() => { document.querySelector('[data-v][aria-pressed="false"]').click(); document.querySelector('[data-ft="yol"]').click(); document.querySelector('[data-ft="ui_arena"]').click(); }); ok('değişince uyarı çubuğu çıkar', await X(() => /Kaydedilmemiş/.test(document.querySelector('.save').textContent)));
  await tab('home'); await tab('cfg'); ok('sekme değişince taslak kaybolmaz', await X(() => document.querySelectorAll('[data-v][aria-pressed="true"]').length === 3));
  await xp.click('[data-a="save"]'); await xp.waitForTimeout(300);
  ok('yayınlanan ayar doğru', !!pub && pub.verbs.length === 3 && pub.feat.yol === false && pub.feat.surv === false && pub.feat.quiz === true && pub.note === '3. hafta' && await X(() => /Yayınlandı/.test(document.querySelector('.save').textContent)));
  ok('panelden arayüz kapatılabilir, Kervan Yolu kapatılamaz', pub.feat.ui_arena === false && pub.feat.ui_blok === true && await X(() => document.querySelectorAll('[data-ft^="ui_"]').length === 4 && !document.querySelector('[data-ft="ui_kervan"]')));
  await tab('sys'); await xp.waitForTimeout(300); ok('Sistem: sürüm ve hatalar', await X(() => document.getElementById('ap-body').textContent.includes(SIGA_APP_VERSION) && /TypeError: a/.test(document.getElementById('ap-body').textContent)));
  cfgFail = true; await X(() => openAdminPanel('cfg')); await xp.waitForTimeout(400); ok('ayar okunamazsa düzenleme kapalı (üstüne yazılmaz)', await X(() => /okunamadı/.test(document.getElementById('ap-body').textContent) && !document.querySelector('[data-v]')));
  ok('sınıf onayı: eski kurallarda bölüm görünmez', await X(() => !document.querySelector('[data-onac]')));
  { ony = 0; cm.length = 0; const yen = async t => { await X(() => openAdminPanel()); await xp.waitForTimeout(200); await xp.click('[data-a="ref"]'); await xp.waitForTimeout(900); if (t) await tab(t); }; await yen('sys'); const w = cm[0] && cm[0][0];
    ok('sınıf onayı: ilk açılışta şimdiki öğrenciler onaylanır, listeler kapanmaz', cm.length === 1 && /config\/onay$/.test(w.update.name) && w.currentDocument.exists === false && w.update.fields.on.booleanValue === false && w.update.fields.ids.arrayValue.values.length === 3 && await X(() => document.querySelector('[data-onac]').getAttribute('aria-checked') === 'false'), JSON.stringify(cm));
    ony = { fields: { on: { booleanValue: false }, ids: { arrayValue: { values: [{ stringValue: 's1' }, { stringValue: 's3' }] } } } }; cm.length = 0; await yen();
    ok('sınıf onayı: onaysız öğrenci Özet sayfasında bekler', await X(() => document.querySelectorAll('[data-onay]').length === 1 && document.querySelector('[data-onay]').dataset.onay === 's2'));
    await X(() => document.querySelector('[data-onac]').click()); await xp.waitForTimeout(400);
    ok('sınıf onayı: anahtar açılınca onaysızın sıralama kaydı kalkar', cm.length === 1 && cm[0][0].update.fields.on.booleanValue === true && !cm[0][0].update.fields.ids && cm[0].slice(1).map(x => x.delete.split('/documents/')[1]).join() === 'leaderboard/s2,presence/s2', JSON.stringify(cm)); cm.length = 0;
    await X(() => document.querySelector('[data-onay]').click()); await xp.waitForTimeout(400);
    ok('sınıf onayı: onay yalnız o öğrenciyi listeye ekler', cm.length === 1 && cm[0][0].updateTransforms[0].appendMissingElements.values[0].stringValue === 's2' && !('ids' in cm[0][0].update.fields) && await X(() => !document.querySelector('[data-onay]')), JSON.stringify(cm)); ony = null; }
  ok('panelde sayfa hatası yok', xerr.length === 0, xerr[0]); await actx.close();
  console.log('Öğretmenin işareti (öğrenci telefonu)');
  const gc = await b.newContext({ viewport: { width: 390, height: 800 } }); let flg = { k: 'name', nm: 'Ali Veli', t: 5 };
  await gc.addInitScript(() => { if (localStorage.getItem('t_seed')) return; localStorage.setItem('t_seed', '1'); const C = 'ASLAN-KALEM-4321', D = 'DENIZ-YOL-1111', J = (k, v) => localStorage.setItem(k, JSON.stringify(v)); sessionStorage.setItem('siga_role', 'member'); J('siga_seen_ver', '9999'); J('siga_avi_ogrenci_kodu', C); J('siga_name_v1', { [C]: 'Ali Veli', [D]: 'Can Demir' }); ['siga_lb_name_ok_', 'siga_nm_warn_v1_'].forEach(k => localStorage.setItem(k + C, '1')); J('siga_avi_profiller_v1', { [C]: { profile: { totalScore: 500 }, history: [] }, [D]: { profile: { totalScore: 70 }, history: [] } }); J('siga_mkt_v1_' + C, { a: 1 }); J('siga_mkt_v1_' + D, { a: 1 }); });
  await gc.route(/^https?:/, r => { const u = r.request().url(); return u === 'https://app.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML_AD }) : /documents\/flags/.test(u) && flg ? r.fulfill({ contentType: 'application/json', body: JSON.stringify(enc(flg)) }) : r.fulfill({ status: 404, body: '' }); });
  let gp = await gc.newPage(); await gp.goto('https://app.test/'); await gp.waitForFunction(() => /kabul etmedi/.test((document.getElementById('rs-name-ov') || {}).textContent || ''), null, { timeout: 9000 }).catch(() => {});
  ok('düzeltme istenince ad penceresi açılır', await gp.evaluate(() => !!document.getElementById('rs-name-ov')));
  await gp.fill('#rs-name-in', 'ali  VELİ'); await gp.click('#rs-name-go'); ok('aynı ad yeniden kabul edilmez', await gp.evaluate(() => !!document.getElementById('rs-name-ov') && /kabul etmedi/.test(document.getElementById('rs-name-err').textContent)));
  await gp.fill('#rs-name-in', 'Mehmet Kaya'); await gp.click('#rs-name-go'); await gp.waitForTimeout(300); await gp.reload(); await gp.waitForTimeout(4500);
  ok('ad düzelince bir daha sorulmaz', await gp.evaluate(() => !document.getElementById('rs-name-ov') && __sigaName.get('ASLAN-KALEM-4321') === 'Mehmet Kaya'));
  flg = { k: 'del', nm: '', t: 9 }; await gp.reload(); await gp.waitForFunction(() => /öğretmenin tarafından silindi/.test((document.getElementById('siga-gate') || {}).textContent || ''), null, { timeout: 12000 }).catch(() => {});
  ok('silinen kayıt telefondan temizlenir, giriş ekranı açıklar', await gp.evaluate(() => /öğretmenin tarafından silindi/.test((document.getElementById('siga-gate') || {}).textContent || '') && !Object.keys(localStorage).some(k => (k + localStorage.getItem(k)).includes('ASLAN-KALEM-4321')) && !((JSON.parse(localStorage.getItem('siga_avi_profile_v1') || '{}')).totalScore)));
  ok('aynı telefondaki başka öğrencinin kaydı durur', await gp.evaluate(() => JSON.parse(localStorage.getItem('siga_avi_profiller_v1'))['DENIZ-YOL-1111'].profile.totalScore === 70 && !!localStorage.getItem('siga_mkt_v1_DENIZ-YOL-1111')));
  ok('silinen kodla yeniden girilemez', await gp.evaluate(async () => (await __backup.cloudPeek('ASLAN-KALEM-4321')).gone === true)); await gc.close();
  const fc = await b.newContext({ viewport: { width: 390, height: 800 } });
  await fc.addInitScript(() => { sessionStorage.setItem('siga_role', 'member'); localStorage.setItem('siga_seen_ver', JSON.stringify('9999')); localStorage.setItem('siga_avi_ogrenci_kodu', JSON.stringify('ASLAN-KALEM-4321')); localStorage.setItem('siga_name_v1', JSON.stringify({ 'ASLAN-KALEM-4321': 'A B' })); localStorage.setItem('siga_lb_name_ok_ASLAN-KALEM-4321', '1'); localStorage.setItem('siga_cfg_v1', JSON.stringify({ v: 1, verbs: ['nasara', 'ketebe'], feat: { yeni: false, live: false, yol: false, mey: false, wheel: false, rank: false, mkt: false } })); });
  await fc.route(/^https?:/, r => r.request().url() === 'https://app.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }) : r.fulfill({ status: 503, body: '' }));
  const fp = await fc.newPage(); await fp.goto('https://app.test/'); await fp.waitForTimeout(2800); await fp.evaluate(() => { document.getElementById('lnc-g')?.click(); }); await fp.waitForTimeout(400);
  const vis = () => fp.evaluate(() => [...document.querySelectorAll('.hm2-card,#hm2-gm,#nt-lb-pill,#nt-lb-card')].filter(e => e.offsetParent).map(e => e.textContent.slice(0, 20)));
  const v1 = await vis(); await fp.evaluate(() => goToHome('study')); await fp.waitForTimeout(300); const v2 = await vis();
  ok('kapatılan bölümler öğrencide görünmez', v1.length === 0 && v2.length === 0, JSON.stringify([v1, v2]));
  ok('Yolculuk kapalıyken Devam Et hızlı teste döner', await fp.evaluate(() => /Hızlı Test/.test(document.getElementById('hm2-st').textContent)));
  ok('kapalı fiiller Yolculuk ve Meydan Oku verisinde yok', await fp.evaluate(() => __yol.nodes().length === 8 && Object.keys(VERBS).length === 2)); await fc.close();
  console.log('Yönetici tüm bölümler');
  { const ac = await b.newContext({ viewport: { width: 390, height: 800 } }); const lbW = [];
    await ac.addInitScript(() => { sessionStorage.setItem('siga_role', 'admin'); sessionStorage.setItem('siga_admin_tok', JSON.stringify({ idToken: 'x', refreshToken: 'y', exp: Date.now() + 9e6 })); localStorage.setItem('siga_seen_ver', JSON.stringify('9999')); });
    await ac.route(/^https?:/, r => { const u = r.request().url(); if (u === 'https://app.test/') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }); if (u.includes('/leaderboard/')) lbW.push(u); return r.fulfill({ status: 404, body: '{}' }); });
    const ap = await ac.newPage(); const errs = []; ap.on('pageerror', e => errs.push(e.message)); await ap.goto('https://app.test/'); await ap.waitForTimeout(2800);
    await ap.evaluate(() => goToHome('game')); await ap.waitForTimeout(500);
    ok('yönetici Market, Arkadaş Odası ve Meydan Oku’yu görür; açılış seçimi çıkmaz', await ap.evaluate(() => !document.getElementById('lnc-ov') && !!document.getElementById('hm2-mey') && /Market/.test(document.getElementById('welcome-hub-game').textContent) && /Arkadaş Odası/.test(document.getElementById('welcome-hub-game').textContent)));
    ok('yöneticide satılan her şey açık, adı Öğretmen', await ap.evaluate(() => __mkt.owns('ui_arena') && !__mkt.owns('u_duello') && __sigaName.get() === 'Öğretmen'));
    await ap.evaluate(() => __lbPush()); await ap.waitForTimeout(2000);
    ok('yönetici sıralamaya yazılmaz, hata yok', lbW.length === 0 && errs.length === 0, errs.join()); await ac.close(); }

  console.log('Başarı duyuruları (sahte Firestore)');
  { const nc = await b.newContext({ viewport: { width: 390, height: 800 } }); const writes = []; let block = true;
    await nc.addInitScript(() => { sessionStorage.setItem('siga_role', 'member'); localStorage.setItem('siga_seen_ver', JSON.stringify('9999')); localStorage.setItem('siga_avi_ogrenci_kodu', JSON.stringify('ASLAN-KALEM-4321')); localStorage.setItem('siga_name_v1', JSON.stringify({ 'ASLAN-KALEM-4321': 'Ali Veli' })); localStorage.setItem('siga_lb_name_ok_ASLAN-KALEM-4321', '1'); localStorage.setItem('siga_nm_warn_v1_ASLAN-KALEM-4321', '1'); });
    await nc.route(/^https?:/, r => { const u = r.request().url(), m = r.request().method(); if (u === 'https://app.test/') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }); if (u.includes(':runQuery') && (r.request().postData() || '').includes('"et"')) return r.fulfill({ contentType: 'application/json', body: JSON.stringify([{ document: { name: 'x/leaderboard/baska', fields: { lbl: { stringValue: 'Can <b>Demir</b>' }, ev: { stringValue: 's|25' }, et: { integerValue: String(Date.now()) } } } }]) }); if (u.includes('/leaderboard/') && m === 'PATCH') { const f = JSON.parse(r.request().postData()).fields; writes.push(Object.keys(f)); if (block && f.ev) return r.fulfill({ status: 403, body: '{}' }); return r.fulfill({ contentType: 'application/json', body: '{}' }); } return r.fulfill({ status: 404, body: '{}' }); });
    const np = await nc.newPage(); await np.goto('https://app.test/'); await np.waitForTimeout(2500);
    await np.evaluate(() => { document.getElementById('lnc-ov')?.remove(); goToHome('study'); }); await np.waitForTimeout(300);
    ok('Ders Çalış’ta Quiz Kur kartı yok', await np.evaluate(() => ![...document.querySelectorAll('#welcome-hub-study button')].some(e => e.offsetParent && /Quiz Kur/.test(e.textContent))));
    await np.evaluate(() => __news.check(true)); await np.waitForTimeout(500);
    ok('arkadaşın başarısı adıyla duyurulur (HTML işlenmez)', await np.evaluate(() => { const d = document.getElementById('news-bar'); return !!d && d.textContent.includes('Can <b>Demir</b> üst üste 25 doğru') && !d.querySelector('b'); }));
    await np.evaluate(() => { __news.note(0, 0, 600); __lbPush(); }); await np.waitForTimeout(2200);
    ok('başarı sıralama kaydına eklenir; eski kuralda onsuz yine yazılır', writes.some(k => k.includes('ev')) && !writes[writes.length - 1].includes('ev') && writes[writes.length - 1].includes('av'), JSON.stringify(writes));
    await nc.close(); }

  console.log('Aktif kişiler ve canlı düello');
  const fsx = new Map(); let denied = false, badShape = 0;
  const KEYS = { presence: 'av,b,nm,t,x', duels: 'a,an,ap,ar,av,b,bp,br,g,m,n,s,st,t,vb,x' };
  const mkDu = async (codeS, name, skewMs) => { const c = await b.newContext({ viewport: { width: 390, height: 800 } }); await c.clock.install();
    await c.addInitScript(([cd, nm, sk]) => { const N = Date.now; Date.now = () => N() + sk; sessionStorage.setItem('siga_role', 'member'); localStorage.setItem('siga_seen_ver', JSON.stringify('9999')); localStorage.setItem('siga_avi_ogrenci_kodu', JSON.stringify(cd)); localStorage.setItem('siga_name_v1', JSON.stringify({ [cd]: nm })); localStorage.setItem('siga_lb_name_ok_' + cd, '1'); localStorage.setItem('siga_cel_hi_' + cd, 'x'); }, [codeS, name, skewMs]);
    await c.route(/^https?:/, r => { const q = r.request(), u = q.url().split('#')[0], j = (o, s) => r.fulfill({ status: s || 200, contentType: 'application/json', body: JSON.stringify(o) });
      if (u === 'https://app.test/') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML });
      const base = 'projects/x/databases/(default)/documents';
      if (/documents:commit/.test(u)) { if (denied) return j({}, 403); const w = JSON.parse(q.postData()).writes[0], k = w.update.name.split('/documents')[1], cur = fsx.get(k), pre = w.currentDocument;
        if (pre && ((pre.exists === false && cur) || (pre.updateTime && (!cur || cur.updateTime !== pre.updateTime)))) return j({}, 400);
        const now = new Date(Date.now() + fsx.size * 0).toISOString(), f = Object.assign({}, cur && cur.fields, w.update.fields, { t: { timestampValue: now } });
        if (Object.keys(f).filter(x => x !== 'ae' && x !== 'be').sort().join() !== KEYS[k.split('/')[1]]) badShape++;
        fsx.set(k, { name: base + k, fields: f, updateTime: now + '#' + Math.random() }); return j({ commitTime: now }); }
      if (/documents:runQuery/.test(u) && /presence/.test(q.postData())) { if (denied) return j({}, 403); const min = JSON.parse(q.postData()).structuredQuery.where.fieldFilter.value.timestampValue; const L = [...fsx].filter(([k, d]) => k.startsWith('/presence/') && d.fields.t.timestampValue > min); return j(L.length ? L.map(([, d]) => ({ document: d })) : [{ readTime: 'x' }]); }
      const m = /documents(\/duels\/[^?]+)/.exec(u); if (m) { if (denied) return j({}, 403); const d = fsx.get(m[1]); return d ? j(d) : j({}, 404); }
      return r.fulfill({ status: 404, body: '' }); });
    const pg = await c.newPage(); pg.errs = []; pg.on('pageerror', e => pg.errs.push(e.message)); await pg.goto('https://app.test/'); await pg.waitForTimeout(2600); await pg.evaluate(() => { const o = document.getElementById('lnc-g'); if (o) o.click(); }); return pg; };
  const q1 = await mkDu('KALEM-DEFTER-1111', 'Ali Örnek', 0), q2 = await mkDu('ASLAN-KARTAL-2222', '<b>Veli</b> Örnek', 25 * 60e3); // ikinci telefonun saati 25 dk ileri
  for (const x of [q1, q2]) await x.evaluate(() => __duello.beat(true)); 
  await q1.evaluate(() => __meydan.create()); await q1.waitForSelector('#mey-on [data-du]', { timeout: 15000 });
  ok('aktif kişi üstte adıyla görünür, kendisi listede yok', await q1.evaluate(() => { const r = document.querySelectorAll('.on-r'); return r.length === 1 && r[0].querySelector('b').textContent === '<b>Veli</b> Örnek' && document.getElementById('mey-on').compareDocumentPosition(document.getElementById('mey-m')) === 4; }));
  if (process.env.SHOT) await q1.screenshot({ path: '/tmp/du1.png' });
  await q1.click('[data-du]'); await q1.waitForSelector('#mey-cx'); await q1.waitForTimeout(400); await q2.evaluate(() => __duello.inbox()); await q2.waitForSelector('#ma-no');
  ok('istek karşı tarafa gelir (saat farkına rağmen)', await q2.evaluate(() => /Ali Örnek/.test(document.querySelector('.mey-ask').textContent)));
  if (process.env.SHOT) await q2.screenshot({ path: '/tmp/du2.png' });
  await q2.click('#ma-no'); await q1.waitForSelector('#mey-cx', { state: 'detached', timeout: 8000 });
  ok('ret, isteyene bildirilir ve bekleme sayılır', await q1.evaluate(() => /müsait değil/.test(document.getElementById('app-toast').textContent) && __duello.state() === null));
  const ask2 = async () => { await q2.evaluate(() => __meydan.create()); await q2.waitForSelector('#mey-on [data-du]', { timeout: 15000 }); await q2.click('[data-du]'); await q2.waitForSelector('#mey-cx'); await q2.waitForTimeout(400); await q1.evaluate(() => __duello.inbox()); await q1.waitForSelector('#ma-ok'); };
  await ask2(); await q2.click('#mey-cx'); await q1.waitForSelector('.mey-ask', { state: 'detached', timeout: 9000 }); ok('geri çekilen istek karşı tarafta kapanır', true);
  await q2.waitForTimeout(2500); await ask2(); await q1.click('#ma-ok');
  const inQ = x => x.waitForFunction(() => !document.getElementById('quiz-screen').classList.contains('hidden'), null, { timeout: 12000 }); await inQ(q1); await inQ(q2);
  const qs = x => x.evaluate(() => questions.map(z => (z.prompt || '') + z.options.map(o => o.text).join('/')).join('#')); ok('iki taraf aynı sorularla başlar', await qs(q1) === await qs(q2));
  await q1.evaluate(() => __duello.beat()); await q1.waitForTimeout(200); ok('oyundayken “Oyunda” görünür', await q2.evaluate(async () => (await __duello.online())[0].b === 1));
  const solve = async (x, sec = 90) => { for (let t = 0; t < sec * 5; t++) { const son = await x.evaluate(() => { const c = document.getElementById('mey-card'); if (c && !document.getElementById('result-screen').classList.contains('hidden')) return true; if (!answered && !document.getElementById('quiz-screen').classList.contains('hidden')) document.querySelectorAll('#options-grid .option-btn')[questions[currentIdx].correctIdx].click(); return false; }); if (son) return true; await Promise.all([q1, q2].map(y => hizli(y, 500))); } return false; };
  const emo = (x, i) => x.evaluate(i => { document.querySelector('#du-bar .du-open').click(); document.querySelector('#du-bar [data-e="' + i + '"]').click(); }, i), sees = (x, e) => x.waitForFunction(e => [...document.querySelectorAll('.du-fly')].some(d => d.textContent.startsWith(e) && !/Sen$/.test(d.textContent)), e, { timeout: 9000, polling: 100 }).then(() => true, () => false);
  await emo(q1, 3); ok('emoji karşı tarafta uçar (a←b)', await sees(q2, '🔥')); await emo(q2, 1); ok('emoji karşı tarafta uçar (b←a)', await sees(q1, '😂'));
  ok('ilk bilen soruyu alır, düello sonuna kadar gider', await solve(q1)); for (const x of [q1, q2]) await x.waitForSelector('#mey-card [data-kt]', { timeout: 15000, state: 'attached' });
  ok('sonuç iki tarafta tutarlı', await q1.evaluate(() => /Kazandın/.test(document.getElementById('mey-card').textContent)) && await q2.evaluate(() => /kaybettin/.test(document.getElementById('mey-card').textContent)), await q1.evaluate(() => document.getElementById('mey-card').textContent) + ' | ' + await q2.evaluate(() => document.getElementById('mey-card').textContent));
  if (process.env.SHOT) { await q2.evaluate(() => { document.querySelectorAll('[class*="ov"][style], #cel-ov').forEach(() => {}); document.getElementById('mey-card').scrollIntoView({ block: 'center' }); }); await q2.waitForTimeout(4000); await q2.screenshot({ path: '/tmp/du3.png' }); }
  const gec = x => x.evaluate(async () => { document.querySelectorAll('#cel-ov,.nt-ov').forEach(e => e.remove()); document.querySelector('#mey-card [data-kt]').click(); const n = questions.length; for (let i = 0; i < 40 && !document.getElementById('quiz-screen').classList.contains('hidden'); i++) { handleAnswer(questions[currentIdx].correctIdx); nextQuestion(); } await new Promise(z => setTimeout(z, 200)); return n; });
  ok('düellodan sonra iki taraf da kilitli, listede test bekliyor görünür', await q1.evaluate(() => __duello.kilitli()) && await q2.evaluate(async () => { await __duello.beat(true); return __duello.kilitli(); }) && await (async () => { await q1.evaluate(() => __duello.beat(true)); return q2.evaluate(async () => { const o = (await __duello.online())[0]; return o.b === 0 && String(o.x)[11] === 'k'; }); })());
  ok('testi geçen yeniden müsait olur, rövanş düğmesi gelir', await gec(q2) === 10 && await q2.evaluate(() => !__duello.kilitli() && !!document.getElementById('mc-re')));
  await q2.evaluate(() => { document.querySelectorAll('#cel-ov,.nt-ov').forEach(e => e.remove()); document.getElementById('mc-re').click(); }); await q2.waitForSelector('#mey-cx'); await q2.waitForTimeout(400); await q1.evaluate(() => { document.querySelectorAll('#cel-ov,.nt-ov').forEach(e => e.remove()); return __duello.inbox(); }); await q2.waitForSelector('#mey-cx', { state: 'detached', timeout: 9000 });
  ok('testi geçmeyene gelen istek açılmaz, ne yapacağı söylenir', await q1.evaluate(() => !document.querySelector('.mey-ask') && /10 soruluk/.test(document.getElementById('app-toast').textContent))); await gec(q1); await q2.evaluate(() => { const N = Date.now; Date.now = () => N() + 40e3; }); await q2.waitForTimeout(300);
  await q2.evaluate(() => { document.querySelectorAll('#cel-ov,.nt-ov').forEach(e => e.remove()); document.getElementById('mc-re').click(); }); await q2.waitForSelector('#mey-cx'); await q2.waitForTimeout(400); await q1.evaluate(() => { document.querySelectorAll('#cel-ov,.nt-ov').forEach(e => e.remove()); return __duello.inbox(); }); await q1.waitForSelector('#ma-ok'); await q1.click('#ma-ok'); await q1.waitForTimeout(3000); await inQ(q2); await q2.waitForTimeout(800);
  await q1.evaluate(() => goToHome()); await q1.waitForTimeout(2500); await solve(q2, 30); await q2.waitForFunction(() => /Rakibin bıraktı/.test((document.getElementById('mey-card') || {}).textContent || ''), null, { timeout: 9000 }); ok('rövanş açılır; yarıda bırakan karşı tarafa bildirilir', true);
  ok('sunucuya yazılan alanlar kurallarla aynı', badShape === 0); ok('düelloda sayfa hatası yok', !q1.errs.length && !q2.errs.length, q1.errs[0] || q2.errs[0]);
  denied = true; await q1.evaluate(() => __duello.beat(true)); await q1.evaluate(() => { localStorage.removeItem('siga_du_kilit_v1_KALEM-DEFTER-1111'); goToHome(); __meydan.create(); }); await q1.waitForTimeout(500);
  ok('kural yayınlanmamışsa açıklama çıkar, linkle meydan okuma çalışır', await q1.evaluate(() => /sunucu ayarını/.test(document.getElementById('mey-on').textContent) && !!document.getElementById('mey-go')));
  await q1.context().close(); await q2.context().close();
  console.log('Dirhem ve Market');
  const kstore = new Map(); let lbBody = null, oldRules = false, lbTry = 0;
  const mkK = async (cd, init) => { const c = await b.newContext({ viewport: { width: 390, height: 800 } });
    await c.addInitScript(([cd, init]) => { if (!localStorage.getItem('siga_seen_ver')) { localStorage.setItem('siga_seen_ver', JSON.stringify('9999')); localStorage.setItem('siga_avi_ogrenci_kodu', JSON.stringify(cd)); localStorage.setItem('siga_name_v1', JSON.stringify({ [cd]: 'Ali Örnek' })); localStorage.setItem('siga_lb_name_ok_' + cd, '1'); Object.entries(init || {}).forEach(([k, v]) => localStorage.setItem(k, v)); } sessionStorage.setItem('siga_role', 'member'); }, [cd, init]);
    await c.route(/^https?:/, r => { const q = r.request(), u = q.url().split('#')[0]; if (u === 'https://app.test/') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML });
      if (/documents\/leaderboard\//.test(u) && q.method() === 'PATCH') { const f = JSON.parse(q.postData()).fields; lbTry++; if (oldRules && f.x) return r.fulfill({ status: 403, body: '{}' }); lbBody = f; return r.fulfill({ contentType: 'application/json', body: '{}' }); }
      const m = /backups\/(\w+)/.exec(u); if (m) { if (q.method() === 'PATCH') { kstore.set(m[1], JSON.parse(q.postData())); return r.fulfill({ contentType: 'application/json', body: '{}' }); } const d = kstore.get(m[1]); return d ? r.fulfill({ contentType: 'application/json', body: JSON.stringify(d) }) : r.fulfill({ status: 404, body: '{}' }); }
      return r.fulfill({ status: 404, body: '{}' }); });
    const pg = await c.newPage(); pg.errs = []; pg.on('pageerror', e => pg.errs.push(e.message)); await pg.goto('https://app.test/'); await pg.waitForTimeout(2600); await pg.evaluate(() => { const o = document.getElementById('lnc-g'); if (o) o.click(); }); return pg; };
  const k1 = await mkK('KALEM-DEFTER-1111'), K = (f, a) => k1.evaluate(f, a);
  await K(() => { userProfile.totalScore = 9000; __mkt.settle(); }); ok('başlangıç hediyesi 200 ile sınırlı ve bir kez', await K(() => { const a = __mkt.balance(); __mkt.settle(); return __mkt.balance() === a && (a === 200 || __mkt.state().e.seed === 0); }));
  await K(() => { const s = JSON.parse(localStorage.getItem('siga_mkt_v1_KALEM-DEFTER-1111') || '{}'); localStorage.setItem('siga_mkt_v1_KALEM-DEFTER-1111', JSON.stringify(Object.assign(s, { e: { seed: 200 } }))); });
  const sc0 = await K(() => userProfile.totalScore); await K(() => __mkt.open()); await k1.waitForTimeout(200);
  await k1.click('[data-id="sarik"]'); ok('almadan önce avatarda denenir', await K(() => /Deniyorsun: Sarık/.test(document.querySelector('#mkt-ov .me').textContent) && document.querySelectorAll('#mkt-ov .me svg').length >= 2 && !__mkt.owns('sarik')));
  if (process.env.SHOT) await k1.screenshot({ path: '/tmp/mk1.png' });
  await k1.click('[data-do="buy"]'); await k1.waitForTimeout(200); ok('satın alınca Dirhem düşer, puan düşmez, takılır', await K(s => __mkt.balance() === 80 && userProfile.totalScore === s && __mkt.look()[0] === 'a', sc0));
  ok('satılık unvanların adı hiçbir rütbeyle aynı değil', await K(() => { const f = x => x.toLocaleLowerCase('tr').replace(/[âîû]/g, c => ({ â: 'a', î: 'i', û: 'u' }[c])); return Object.values(__mkt.items).filter(i => i.k === 'title').every(i => !LEVELS.some(l => f(l.label).includes(f(i.n)))); }));
  ok('parası yetmeyen ya da başarı ürünü alınamaz', await K(() => !__mkt.buy('tac') && !__mkt.buy('u_duello') && !__mkt.buy('r_duel') && !__mkt.buy('sarik') && __mkt.balance() === 80));
  await k1.click('[data-tb="title"]'); await k1.click('[data-id="u_duello"]'); ok('Düello Şampiyonu satılmaz, koşulu yazar', await K(() => document.querySelector('#mkt-ov .act').disabled && /10 düello kazan • 0\/10/.test(document.querySelector('#mkt-ov .act').textContent)));
  if (process.env.SHOT) await k1.screenshot({ path: '/tmp/mk2.png' });
  const tl0 = Date.now(); while (!lbBody && Date.now() - tl0 < 8000) await k1.waitForTimeout(100); console.log('    (sıralama gönderimi ' + (Date.now() - tl0) + ' ms)'); ok('kostüm sıralamaya gönderilir', !!lbBody && lbBody.x.stringValue[0] === 'a' && lbBody.x.stringValue.length === 6 && !!lbBody.av, JSON.stringify([lbTry, lbBody && lbBody.x, lbBody && lbBody.av]));
  oldRules = true; lbBody = null; await K(() => __lbPush()); await k1.waitForTimeout(1700); ok('eski kurallarda sıralama yine yazılır (görünüm alanları olmadan)', !!lbBody && !lbBody.x && !lbBody.av && !!lbBody.lbl); oldRules = false;
  await k1.click('[data-tb="ui"]'); await k1.click('[data-id="ui_blok"]'); ok('arayüz satın almadan denenir', await K(() => document.documentElement.getAttribute('data-ui') === 'blok' && !__mkt.owns('ui_blok') && !document.documentElement.classList.contains('kv')));
  await k1.click('[data-tb="title"]'); ok('sekmeden çıkınca Kervan geri gelir', await K(() => !document.documentElement.hasAttribute('data-ui') && document.documentElement.classList.contains('kv')));
  ok('arayüzlerin en düşük fiyatı 800', await K(() => Math.min(...Object.values(__mkt.items).filter(i => i.k === 'ui' && !i.free).map(i => i.p)) === 800));
  await K(() => __mkt.close()); await k1.waitForTimeout(300); ok('geri kapanınca ana sayfada kalır', await K(() => !document.getElementById('mkt-ov') && !document.getElementById('welcome-screen').classList.contains('hidden')));
  await K(() => { window.__yolN = __yol.nodes()[0]; __yol.play(window.__yolN); }); await k1.waitForTimeout(500);
  const kn = await K(() => questions.length); for (let i = 0; i < kn; i++) { await K(() => { const z = questions[currentIdx]; document.querySelectorAll('#options-grid .option-btn')[z.correctIdx].click(); }); await k1.waitForTimeout(160); await K(() => { const e = document.getElementById('next-btn'); if (e && !e.disabled) e.click(); }); await k1.waitForTimeout(160); }
  await k1.waitForTimeout(2200); ok('test sonunda kazanç ve nedeni yazar (8 doğru + 3 yıldız)', await K(() => /\+23/.test(document.getElementById('mkt-gain').textContent) && /Doğru cevap: 8/.test(document.getElementById('mkt-gain').textContent) && /Yolculuk yıldızı: 15/.test(document.getElementById('mkt-gain').textContent) && __mkt.balance() === 103));
  if (process.env.SHOT) { await k1.waitForTimeout(3000); await K(() => { document.querySelectorAll('#cel-ov,.nt-ov').forEach(e => e.remove()); document.getElementById('mkt-gain').scrollIntoView({ block: 'center' }); }); await k1.screenshot({ path: '/tmp/mk3.png' }); }
  await K(() => { goToHome(); __mkt.settle(); __mkt.settle(); }); ok('aynı yıldız iki kez ödenmez', await K(() => __mkt.balance() === 103));
  await K(() => { for (let i = 0; i < 5; i++) __mkt.earnDay(60, 'x'); }); ok('günlük sınır 100', await K(() => __mkt.balance() === 200 - 120 + 15 + 100));
  await K(() => { for (let i = 0; i < 9; i++) dispatchEvent(new CustomEvent('siga:meydan', { detail: { live: 1, res: 'win' } })); dispatchEvent(new CustomEvent('siga:meydan', { detail: { live: 1, res: 'lose' } })); __mkt.settle(); }); ok('10 düello rozeti kazanılır, 9 galibiyet unvana yetmez', await K(() => __mkt.owns('r_duel') && !__mkt.owns('u_duello')));
  await K(() => { dispatchEvent(new CustomEvent('siga:meydan', { detail: { live: 1, res: 'win' } })); __mkt.settle(); }); ok('10. galibiyette Düello Şampiyonu açılır, para düşmez', await K(() => __mkt.owns('u_duello') && __mkt.balance() === 195));
  ok('iki cihaz birleşince para ve ürün iki kez yazılmaz', await K(() => { const A = JSON.stringify({ e: { seed: 50, 'd:2026-01-01:a': 30 }, own: { fes: 90 }, on: { hat: 'fes' }, ot: 5 }), B = JSON.stringify({ e: { seed: 50, 'd:2026-01-01:b': 90, 'y:q': 15 }, own: { gozluk: 60, fes: 90 }, on: {}, ot: 1 }); const m = __mkt.merge(A, B), m2 = JSON.parse(__mkt.merge(m, A)); const t = o => Object.entries(o).sort().join(); return t(m2.e) === t(JSON.parse(m).e) && t(m2.own) === t(JSON.parse(m).own) && m2.e['d:2026-01-01:a'] === 30 && m2.e.seed === 50 && Object.keys(m2.own).length === 2 && m2.on.hat === 'fes'; }));
  await K(() => __backup.cloudSync(false)); await k1.waitForTimeout(500); const kb0 = await K(() => __mkt.balance());
  const k2 = await mkK('KALEM-DEFTER-1111'); await k2.evaluate(() => __backup.cloudSync(false)); await k2.waitForTimeout(700);
  ok('ikinci cihazda ürünler ve bakiye gelir', await k2.evaluate(v => __mkt.owns('sarik') && __mkt.owns('u_duello') && __mkt.balance() === v, kb0), JSON.stringify([kb0, await k2.evaluate(() => __mkt.balance())]));
  await k2.evaluate(() => __mkt.buy('gozluk')); await k2.evaluate(() => __backup.cloudSync(false)); await k2.waitForTimeout(400); await K(() => __backup.cloudSync(false)); await k1.waitForTimeout(500);
  ok('yalnızca alışveriş yapılsa da eşitlenir', await K(v => __mkt.owns('gozluk') && __mkt.balance() === v - 60, kb0));
  ok('markette sayfa hatası yok', !k1.errs.length && !k2.errs.length, k1.errs[0] || k2.errs[0]);
  if (process.env.SHOT) { await K(() => { document.querySelectorAll('#cel-ov').forEach(e => e.remove()); goToHome('game'); }); await k1.waitForTimeout(4500); await K(() => document.querySelectorAll('#cel-ov').forEach(e => e.remove())); await k1.screenshot({ path: '/tmp/mk4.png' }); await K(() => { document.documentElement.classList.add('dark'); __mkt.open('hat'); }); await k1.waitForTimeout(300); await k1.screenshot({ path: '/tmp/mk5.png' });
    await K(() => { __mkt.close(); document.documentElement.classList.remove('dark'); const w = document.createElement('div'); w.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#fff;padding:8px'; w.innerHTML = ['🌱', '🦊', '🐼', '🦁', '🐬', '🦅', '🐯', '🚀', '🐉', '🦄', '⚡', '👑'].map(a => ['aaaa--', 'bbbb--', 'c--d--', 'd-ac--'].map(x => __avHtml(a, x, 60)).join(' ')).join(' '); document.body.appendChild(w); }); await k1.screenshot({ path: '/tmp/mk6.png' }); }
  await k1.context().close(); await k2.context().close();
  console.log('Market eşyaları üç boyutlu');
  { const kur = async uc => { const cx = await ctxOf(b, 390, uc); await cx.addInitScript(() => { sessionStorage.setItem('siga_role', 'member'); if (!localStorage.getItem('siga_mkt_v1_KARTAL-YILDIZ-4821')) localStorage.setItem('siga_mkt_v1_KARTAL-YILDIZ-4821', JSON.stringify({ e: { seed: 900 }, c: {}, own: { fes: 90, mor: 150 }, on: { hat: 'fes', cape: 'mor' }, ot: 1 })); }); const q = await open(cx); await q.evaluate(() => { document.querySelectorAll('#lnc-ov,.nt-ov').forEach(e => e.remove()); window.__lncOn = false; document.documentElement.classList.remove('anim-calm'); }); return [cx, q, (f, a) => q.evaluate(f, a)]; };
    const [cx, q, Q] = await kur(true);
    const kod = await Q(() => { const al = i => document.getElementById(i).textContent, M = new Function(al('fig-kod') + al('fig-kod2') + al('esya-kod') + '; return { ESYA };')(), I = __mkt.items, L = Object.keys(I).filter(k => I[k].k !== 'ui').concat(Object.keys(__mkt.boxes)); return { yok: L.filter(k => !M.ESYA[k]), fazla: Object.keys(M.ESYA).filter(k => !L.includes(k)), n: L.length }; });
    ok('marketteki her eşyanın üç boyutlu modeli var', !kod.yok.length && !kod.fazla.length && kod.n >= 46, JSON.stringify(kod));
    await Q(() => __mkt.open('badge')); await q.waitForFunction(() => { const l = [...document.querySelectorAll('#mkt-ov .e3')]; return l.length === 12 && l.every(e => { const i = e.querySelector('img'); return i && i.naturalWidth === 256; }); }, null, { timeout: 80000 });
    ok('rozetler üç boyutlu; avatardaki fes ve pelerin de', await Q(() => document.querySelectorAll('#mkt-ov .me .av2 .tk img').length === 2 && !document.querySelector('#mkt-ov .me .av2>svg')));
    const don = id => q.waitForFunction(id => { const d = __esya3.durum(); return d.canli === id && d.doner; }, id, { timeout: 30000 }).then(() => true, () => false);
    await q.click('[data-id="elmas"]'); const d1 = await don('elmas'); await q.click('[data-id="alev"]'); const d2 = await don('alev');
    ok('seçilen eşya yerinde döner; yenisi seçilince öncekinin tuvali kalkar', d1 && d2 && await Q(() => document.querySelectorAll('#mkt-ov .e3 canvas').length === 1 && !!document.querySelector('[data-id="alev"] canvas')));
    await Q(() => __mkt.close()); await q.waitForTimeout(400); ok('market kapanınca dönme durur', await Q(() => !__esya3.durum().canli));
    const n1 = await Q(() => __esya3.durum().n); await q.reload(); await q.waitForTimeout(1600); const d = await Q(() => __esya3.durum()); ok('ikinci açılışta resimler telefondan okunur, yeniden çizilmez', d.n >= 14 && d.n >= n1 && !d.acik, JSON.stringify([n1, d]));
    ok('üç boyutlu markette sayfa hatası yok', !q.errs.length, q.errs[0]); await cx.close();
    const [c2, q2, Q2] = await kur(false); await Q2(() => __mkt.open('hat')); await q2.waitForTimeout(900); ok('WebGL2 olmayan telefonda eski çizimler kalır', await Q2(() => __esya3.durum().kapali && document.querySelectorAll('#mkt-ov .e3 .e3y .av2').length === 14 && !document.querySelector('#mkt-ov .e3 img')) && !q2.errs.length, q2.errs[0]); await c2.close(); }
  console.log('Kervan Yolu sahneleri');
  const kvOpen = async (ls, nav) => { const c = await b.newContext({ viewport: { width: 390, height: 800 }, reducedMotion: nav && nav.rm ? 'reduce' : 'no-preference' }); await c.addInitScript(([ls, nav]) => { const J = JSON.stringify, C = 'ASLAN-KALEM-4321'; sessionStorage.setItem('siga_role', 'member'); localStorage.setItem('siga_seen_ver', J('9999')); localStorage.setItem('siga_avi_ogrenci_kodu', J(C)); localStorage.setItem('siga_name_v1', J({ [C]: 'A B' })); localStorage.setItem('siga_lb_name_ok_' + C, '1'); Object.entries(ls || {}).forEach(([k, v]) => localStorage.setItem(k, v)); Object.defineProperty(navigator, 'deviceMemory', { value: nav && nav.mem || 8 }); Object.defineProperty(navigator, 'hardwareConcurrency', { value: 8 }); }, [ls, nav]); await c.route(/^https?:/, r => r.request().url() === 'https://app.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }) : r.fulfill({ status: 404, body: '{}' })); const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load|bad HTTP response code/.test(m.text())) p.errs.push(m.text()); }); await p.goto('https://app.test/'); await p.waitForSelector('#kvo .cam.on', { timeout: 20000 }); return p; };
  const kv = await kvOpen(); await kv.waitForFunction(() => __kv.S.O.ready, null, { polling: 100 }); ok('güçlü telefonda seviye Tam', await kv.evaluate(() => __kvLv() === 'Tam'));
  await kv.click('.lnc-g', { timeout: 4000 }); await kv.waitForTimeout(250); ok('dokununca kapı açılır', await kv.evaluate(() => !!document.querySelector('#kvo .dr.open'))); await kv.waitForTimeout(1600); ok('kapıdan Oyun Modu’na girilir', await kv.evaluate(() => !document.getElementById('lnc-ov') && !document.getElementById('welcome-hub-game').classList.contains('hidden')));
  await kv.evaluate(() => __yol.open()); await kv.waitForFunction(() => [...document.querySelectorAll('.yl-land canvas')].some(e => e.style.opacity === '1'), null, { polling: 100, timeout: 20000 }); ok('harita yalnızca yakındaki bölgeleri çizer', await kv.evaluate(() => { const c = [...document.querySelectorAll('.yl-land canvas')]; return c.length === 20 && c.filter(e => e.width > 2).length < 8; }));
  await kv.evaluate(() => document.querySelector('.yl-node.cur').click()); await kv.waitForTimeout(300); ok('istasyona dokunmak çalışır', await kv.evaluate(() => document.getElementById('yol-sheet').classList.contains('on'))); ok('sahnelerde hata yok', !kv.errs.length, kv.errs[0]); await kv.context().close();
  const kz = await kvOpen(null, { mem: 2 }); ok('zayıf telefonda seviye Hafif', await kz.evaluate(() => __kvLv() === 'Hafif' && document.documentElement.classList.contains('kv-lite'))); await kz.context().close();
  const kr = await kvOpen(null, { rm: 1 }); ok('“hareketi azalt” açıksa Sakin', await kr.evaluate(() => __kvLv() === 'Sakin')); await kr.context().close();
  const ks = await kvOpen({ siga_kv_lv_v1: JSON.stringify({ lv: 1, fps: 28, at: Date.now() }) }); ok('önceki ölçüm hatırlanır', await ks.evaluate(() => __kvLv() === 'Hafif')); await ks.context().close();
  console.log('Sancak Fethi: kurallar ve sorular');
  { const fk = await ctxOf(b), f = await open(fk);
    ok('harita: 15 bölge, komşuluk iki yönlü, kopuk bölge yok', await f.evaluate(() => { const { BOLGE, ADJ } = __fetihCore, g = new Set([0]), y = [0]; while (y.length) ADJ[y.pop()].forEach(k => { if (!g.has(k)) { g.add(k); y.push(k); } }); return BOLGE.length === 15 && new Set(BOLGE.map(x => x[0])).size === 15 && ADJ.length === 15 && ADJ.every((l, a) => l.length && !l.includes(a) && l.every(k => ADJ[k].includes(a))) && g.size === 15; }));
    ok('ortanca, %50 kuralı, yakın tahmin sırası', await f.evaluate(() => { const C = __fetihCore, S = C.yeni({ n: 3, tur: 4 }), i = (l, sav) => C.tahminSirala(l, 10, S, 0, sav).map(x => x.i).join(''); return C.medyan([3, 900, 5]) === 5 && C.medyan([4, 6]) === 5 && C.medyan([]) === null && C.oranOk(1, 2) && !C.oranOk(2, 5) && !C.oranOk(0, 0) && i([{ i: 0, v: 14, ms: 1 }, { i: 1, v: 9, ms: 9 }, { i: 2, v: null, ms: 1 }]) === '102' && i([{ i: 0, v: 9, ms: 5 }, { i: 1, v: 11, ms: 4 }]) === '10' && i([{ i: 0, v: 9, ms: 5 }, { i: 1, v: 9, ms: 5 }], 1) === '10'; }));
    const r = await f.evaluate(async () => { // rastgele oynanan yüzlerce maçta kurallar hep tutar
      const C = __fetihCore, H = {}, not = k => { H[k] = (H[k] || 0) + 1; }, rn = n => Math.floor(Math.random() * n), sy = C.sayilar('all'); let dusen = 0;
      for (let g = 0; g < 600; g++) { const n = 2 + g % 2, tur = 3 + g % 4, S = C.yeni({ n, tur }); let sef = 0; const bak = () => { S.t.forEach(t => { const m = C.mulk(S, t.i).length; if (t.kale >= 0 && (S.sahip[t.kale] !== t.i || t.hp < 1 || t.hp > 3)) not('kale'); if (t.el && m) not('elenenin toprağı'); if (C.puan(S, t.i) !== m * 200 + (t.kale >= 0 ? 800 + t.hp * 200 : 0) + t.bonus) not('puan'); }); };
        const s = await C.yonet(S, { asama: async S => { if (S.faz === 'dagitim' && S.t.some(a => S.t.some(b => C.ADJ[a.kale].includes(b.kale)))) not('komşu kale'); if (S.faz === 'sefer' && S.sahip.includes(-1)) not('boş bölge'); bak(); }, sec: async (i, tip, L, ek) => { if (!L.length) not('seçenek yok'); L.forEach(r => { if (tip === 'hedef' ? S.sahip[r] < 0 || S.sahip[r] === i || (!ek.deniz && !C.ADJ[r].some(k => S.sahip[k] === i)) : S.sahip[r] >= 0) not('geçersiz ' + tip); }); if (tip === 'hedef') sef++; return L[rn(L.length)]; }, soru: () => 0, sayi: () => sy[rn(sy.length)], tahmin: async (q, T) => T.map(i => ({ i, v: q.c + rn(5) - 2, ms: rn(9000) })), tahminSonuc: async () => {}, carpisma: async () => ({ sal: Math.random() < .6, sav: Math.random() < .5 }), olay: async e => { bak(); if (e.tip === 'dusus') dusen++; } });
        if (sef > n * tur || s.length !== n || S.sahip.some(x => x < 0) || s.some((x, k) => k && s[k - 1].p < x.p)) not('bitiş'); } return { H, dusen }; });
    ok('600 maçta kural bozulmaz, kaleler düşebilir', !Object.keys(r.H).length && r.dusen > 5, JSON.stringify(r));
    ok('sefer sırası her tur kayar, paylaşım 2-1-0', await f.evaluate(() => { const C = __fetihCore; return [1, 2, 3, 4].map(e => C.seferSira(3, e).join('')).join() === '012,120,201,012' && [1, 2].map(e => C.seferSira(2, e).join('')).join() === '01,10' && C.dagit(3, 12).join() === '2,1,0' && C.dagit(3, 1).join() === '1,0,0' && C.dagit(2, 13).join() === '2,1'; }));
    ok('kuşatma: burç düşer, üçüncüde bütün toprak geçer', await f.evaluate(() => { const C = __fetihCore, S = C.yeni({ n: 2, tur: 4 }); C.kaleKur(S, 0, 0); C.kaleKur(S, 1, 14); S.sahip = S.sahip.map((x, r) => x >= 0 ? x : r < 7 ? 0 : 1); const a = C.carpismaUygula(S, 0, 1, 14, 'sal'), h1 = S.t[1].hp, b1 = S.t[0].bonus; C.carpismaUygula(S, 0, 1, 14, 'sal'); const c = C.carpismaUygula(S, 0, 1, 14, 'sal'); return a.tip === 'kusatma' && h1 === 2 && b1 === 100 && c.tip === 'dusus' && S.t[1].el && C.mulk(S, 0).length === 15 && S.t[0].bonus === 1300; }));
    const hv = await f.evaluate(() => { const C = __fetihCore, o = {}; ['karisik', 'muttaride', 'muhtelife', 'ayet_hadis', 'gramer'].forEach(h => { const l = C.sorular(h, 'all', 30); o[h] = l.length >= 24 && l.every(q => q.options.length >= 2 && q.options[q.correctIdx] && q.prompt) && new Set(l.map(q => (q.sigaKey || '') + q.modeId + q.reviewPrompt)).size === l.length; }); const s = C.sayilar('all'), v = t => (s.find(q => q.p.includes('“' + t + '”') && q.p.includes('kaçıncı')) || {}).c; o.sayi = s.length >= 25 && s.every(q => Number.isInteger(q.c) && q.c >= 0 && q.a); o.sira = [v('İsm-i Fâil'), v('Emr-i Hâzır'), v('Nehy-i Hâzır')].join(); o.harf = s.some(q => q.ar && /harekeler hariç/.test(q.p)) && s.filter(q => /harekeler hariç/.test(q.p)).every(q => q.c === normalizeArabicForSearch(q.ar).length); o.tek = C.sorular('muttaride', Object.keys(VERBS)[0], 30).length >= 24; return o; });
    ok('soru havuzları dolu ve tekrarsız, sayılar uygulama verisinden', hv.karisik && hv.muttaride && hv.muhtelife && hv.ayet_hadis && hv.gramer && hv.sayi && hv.harf && hv.tek && hv.sira === '4,13,14', JSON.stringify(hv)); ok('sayfa hatası yok (kurallar)', !f.errs.length, f.errs.join('|')); await fk.close(); }

  console.log('Sancak Fethi: tek kişilik ve aynı cihaz');
  { const fc = await ctxOf(b); await fc.addInitScript(() => { const o = performance.now.bind(performance), t = o(); performance.now = () => t + (o() - t) * 9; }); const f = await open(fc), F = (g, a) => f.evaluate(g, a); f.on('dialog', d => d.accept().catch(() => {})); await f.waitForTimeout(1500); await F(() => { document.querySelectorAll('#lnc-ov,.nt-ov').forEach(e => e.remove()); window.__kay = []; const o = CloudAuth.saveQuizResult; CloudAuth.saveQuizResult = function (r) { __kay.push(r); return o.apply(this, arguments); }; goToHome('game'); }); await f.waitForTimeout(300);
    ok('oyun sayfasında kart ve sayaç', await F(() => { const s = document.querySelector('#welcome-hub-game [data-ggrp]'); return /Strateji/.test(s.dataset.ggrp) && !!s.querySelector('[onclick*="openFetihScreen"]') && /6 oyun/.test(document.getElementById('wtab-game-count').textContent); }), await F(() => document.getElementById('wtab-game-count').textContent));
    await F(() => { // oyunu kendi kendine oynar; her panelde taşma ve kayma arar
      window.__oyna = async ay => { localStorage.setItem('siga_fetih_v1', JSON.stringify(Object.assign({ yol: 'bot', zorluk: 'acemi', havuz: 'karisik', fiil: 'all', tur: 4, sure: 20, n: 3, cevap: 'ortak', kaydet: false, adlar: ['Bir', 'İki', 'Üç'] }, ay))); openFetihScreen(); await new Promise(r => setTimeout(r, 120)); document.getElementById('ft-basla').click(); const t0 = Date.now(), T = new Set(), tik = e => e && e.dispatchEvent(new MouseEvent('click', { bubbles: true })); let kare = 0;
        while (Date.now() - t0 < 60000 && __fetih.state()) { await new Promise(r => setTimeout(r, 25)); if (!__fetih.state()) break; const q = document.getElementById('ft-panel'), c = q.className, d = document.getElementById('ft-dv'); kare++; if (document.documentElement.scrollHeight > innerHeight + 1) T.add('sayfa ' + (document.documentElement.scrollHeight - innerHeight)); if (/sorulu/.test(c) && q.scrollHeight > q.clientHeight + 2) T.add(c + ' ' + (q.scrollHeight - q.clientHeight)); if (d) { tik(d); continue; }
          if (/secer/.test(c)) { const l = [...document.querySelectorAll('.ft-cer path.on')]; if (l.length) tik(document.querySelector('.ft-bl path[data-r="' + l[Math.floor(Math.random() * l.length)].getAttribute('data-s') + '"]')); } else if (/sayi/.test(c)) (/ortak/.test(c) ? [...q.querySelectorAll('[data-o]')] : [q]).forEach(k => { if (k.classList.contains('kilit')) return; tik(k.querySelector('[data-n="6"]')); tik(k.querySelector('[data-n="ok"]')); }); else if (/sorulu/.test(c) && !/acik/.test(c)) { if (/ortak/.test(c)) q.querySelectorAll('[data-o]').forEach((o, i) => tik(o.querySelectorAll('[data-k]')[i])); else tik(q.querySelectorAll('.ft-sik button')[Math.floor(Math.random() * q.querySelectorAll('.ft-sik button').length)]); } }
        await new Promise(r => setTimeout(r, 250)); return { bitti: !__fetih.state(), sn: Math.round((Date.now() - t0) / 1000), kare, T: [...T], y: document.getElementById('fetih-result-panel').innerText.slice(0, 200) }; }; });
    const a = await F(() => __oyna({})); ok('botlarla oyun baştan sona biter, ekran kaymaz', a.bitti && a.kare > 60 && !a.T.length && /kazandı|Zafer/.test(a.y), JSON.stringify(a)); const k1 = await F(() => __kay.slice());
    ok('sonuç profile bir kez yazılır', k1.length === 1 && k1[0].modeId === 'sancak_fethi' && k1[0].mode === '⚔️ Sancak Fethi' && !k1[0].partial && k1[0].total > 0 && k1[0].percent === Math.round(k1[0].correct / k1[0].total * 100) && k1[0].score >= k1[0].correct * 10, JSON.stringify(k1).slice(0, 300));
    ok('yanlışlar tekrar çözülür', await F(async () => { const t = document.getElementById('ft-tekrar'); if (!t) return __kay[0].correct === __kay[0].total; const n = +/\((\d+)\)/.exec(t.textContent)[1]; t.click(); await new Promise(r => setTimeout(r, 300)); const ok = !document.getElementById('quiz-screen').classList.contains('hidden') && questions.length === n && document.getElementById('fetih-screen').classList.contains('hidden'); goToHome(); return ok; }));
    await F(() => { __kay.length = 0; }); const o2 = await F(() => __oyna({ yol: 'takim', n: 2 })); ok('aynı cihazda iki sancak ortak tahtayla oynar', o2.bitti && !o2.T.length && /kazandı/.test(o2.y), JSON.stringify(o2)); ok('takımlı oyun profile yazılmaz (anahtar kapalı)', await F(() => __kay.length === 0));
    ok('üç sancak sırayla gizli: önce "Hazırız" perdesi', await F(async () => { localStorage.setItem('siga_fetih_v1', JSON.stringify({ yol: 'takim', n: 3, cevap: 'gizli', tur: 4, sure: 45, havuz: 'karisik', fiil: 'all', adlar: ['Bir', 'İki', 'Üç'] })); openFetihScreen(); await new Promise(r => setTimeout(r, 100)); document.getElementById('ft-basla').click(); const t0 = Date.now(); while (Date.now() - t0 < 12000) { await new Promise(r => setTimeout(r, 25)); const p = document.getElementById('ft-panel'); if (/Hazırız/.test(p.textContent)) return /Bir baksın/.test(p.textContent) && !p.querySelector('.ft-soru'); const d = document.getElementById('ft-dv'); if (d) d.click(); const e = document.querySelector('.ft-cer path.on'); if (e && /secer/.test(p.className)) document.querySelector('.ft-bl path[data-r="' + e.getAttribute('data-s') + '"]').dispatchEvent(new MouseEvent('click', { bubbles: true })); } return false; }));
    ok('sekme gizlenince saat durur', await F(async () => { const g = v => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }; g(true); const x = __fetih.simdi(); await new Promise(r => setTimeout(r, 300)); const y = __fetih.simdi(); g(false); await new Promise(r => setTimeout(r, 100)); return x === y && __fetih.simdi() > y; }));
    await F(() => goToHome()); await f.waitForTimeout(400); ok('ekrandan çıkınca oyun ve sayaçlar kapanır', await F(() => !__fetih.state() && !document.getElementById('fetih-screen').classList.contains('ft-on') && !document.getElementById('ft-panel').innerHTML));
    ok('sayfa hatası yok (tek kişilik)', !f.errs.length, f.errs.join('|')); await fc.close(); }

  console.log('Sancak Fethi: canlı oda');
  { const fl = await ctxOf(b), le = []; await fl.clock.install(); const mk = async (w, h) => { const q = await fl.newPage(); q.on('pageerror', e => le.push(e.message)); q.on('dialog', d => d.accept().catch(() => {})); if (w) await q.setViewportSize({ width: w, height: h }); await q.goto('http://app.test/'); await q.waitForTimeout(1500); await q.evaluate(() => { document.querySelectorAll('#lnc-ov,.nt-ov').forEach(e => e.remove()); window.__lncOn = false; }); return q; };
    const h = await mk(1366, 768), H = (g, a) => h.evaluate(g, a); await H(() => { openFetihScreen(); document.getElementById('ft-canli').click(); });
    ok('kısayol Oyun Kur ekranını Sancak Fethi seçili açar', await H(() => { const $ = id => document.getElementById(id); return document.querySelector('#lh-game-cards [data-g="fetih"]').getAttribute('aria-pressed') === 'true' && [...$('lh-tw-n').options].map(o => o.textContent).join() === '2 Sancak,3 Sancak' && $('lh-tw-n').value === '3' && $('lh-fe-tur').value === '4' && $('lh-fe-sure').value === '15' && !$('lh-fe-box').classList.contains('hidden') && $('lh-total-l').classList.contains('hidden'); }));
    ok('başka oyunda takım sayısı ve süre geri gelir', await H(() => { const $ = id => document.getElementById(id), g = x => document.querySelector('#lh-game-cards [data-g="' + x + '"]').click(); g('tower'); const a = [...$('lh-tw-n').options].map(o => o.textContent).join() === '2 takım,3 takım,4 takım' && $('lh-fe-box').classList.contains('hidden') && !$('lh-total-l').classList.contains('hidden'); g('fetih'); return a && $('lh-tw-n').options.length === 2; }));
    await H(() => { document.getElementById('lh-fe-tur').value = '3'; document.getElementById('lh-fe-sure').value = '12'; document.getElementById('lh-go').click(); }); await h.waitForSelector('#lh-pin', { timeout: 9000 }); const pin = (await h.textContent('#lh-pin')).trim(), AD = ['Ali', 'Veli', 'Can'], ps = [];
    const kat = async (q, a) => { await q.evaluate(() => openLiveJoin('')); await q.waitForTimeout(200); await q.evaluate(([n, a]) => { document.getElementById('lp-pin').value = n; document.getElementById('lp-name').value = a; [...document.querySelectorAll('#live-body button')].find(b => /Katıl/.test(b.textContent)).click(); }, [pin, a]); await q.waitForTimeout(300); }; for (const a of AD) { const q = await mk(390, 664); ps.push(q); await kat(q, a); }
    const din = await fl.newPage(); await din.goto('http://app.test/'); await din.evaluate(() => { window.__M = []; new BroadcastChannel('fp').onmessage = e => { const d = e.data; if (d.kind === 'data' && d.payload && String(d.payload.t).startsWith('fe_')) __M.push(d.payload); }; });
    await H(() => document.getElementById('lh-start').click()); await h.waitForSelector('#rr-skip'); await h.click('#rr-skip');
    const cls = q => q.evaluate(() => { const p = document.getElementById('ft-tp') || document.getElementById('ft-lp'); return p ? p.className + (/Kaptan sensin/.test(p.textContent) ? ' KAPTAN' : '') : ''; }), bek = async (q, re, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { if (re.test(await cls(q))) return true; await hizli(q, 250); } return false; }, kaptan = async () => { const t = Date.now(); while (Date.now() - t < 15000) { for (const q of ps) if (/KAPTAN/.test(await cls(q))) return q; await hizli(h, 250); } return null; };
    const dokun = (q, ev) => q.evaluate(ev => { const e = document.querySelector(ev + ' .ft-cer path.on'); if (!e) return ''; const r = e.getAttribute('data-s'); document.querySelector(ev + ' .ft-bl path[data-r="' + r + '"]').dispatchEvent(new MouseEvent('click', { bubbles: true })); return r; }, ev), sahip = r => H(r => document.querySelector('#ft-lh .ft-bl path[data-r="' + r + '"]').getAttribute('class'), r);
    let k = await kaptan(); const r0 = k && await dokun(k, '#ft-th'); await h.waitForTimeout(400); ok('kaptan telefondan seçer, tahtaya işlenir', !!k && await sahip(r0) === 's0'); await kaptan(); const r1 = await dokun(h, '#ft-lh'); await h.waitForTimeout(400); ok('öğretmen tahtadan da seçebilir', await sahip(r1) === 's1');
    await kaptan(); await H(() => document.querySelector('[data-tadj="-60"]').click()); ok('kaptan seçmezse bölge kendiliğinden seçilir', await (async () => { const t = Date.now(); while (Date.now() - t < 13000) { if (await H(() => document.querySelectorAll('#ft-lh .ft-hp').length === 3)) return true; await hizli(h, 500); } return false; })());
    await bek(ps[0], /sayi/); await H(() => document.getElementById('tm-pause').click()); await h.waitForTimeout(300); const s0 = await h.textContent('#rr-time'); await h.waitForTimeout(1600); ok('duraklatınca süre durur, telefonda perde çıkar', s0 === await h.textContent('#rr-time') && !!await ps[0].$('#p-pause')); await H(() => document.getElementById('tm-pause').click()); await h.waitForTimeout(300);
    const yolla = (q, n) => q.evaluate(n => { const p = document.getElementById('ft-tp'); String(n).split('').forEach(x => p.querySelector('[data-n="' + x + '"]').click()); p.querySelector('[data-n="ok"]').click(); }, n); await yolla(ps[0], 5); await yolla(ps[1], 14); await h.waitForTimeout(300); ok('cevap sayacı', /^2 \/ 3 öğrenci/.test(await h.textContent('#fe-cev'))); await yolla(ps[2], 24); ok('herkes tahmin edince beklemeden açılır', await bek(h, /tablo/, 3000) && await bek(ps[2], /tablo/, 2000) && /Senin tahminin: 24/.test(await ps[2].textContent('#ft-tp')));
    const oto = async (dur, ms = 50000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await dur()) return true; await H(() => { const g = document.getElementById('fe-gec'); if (g) g.click(); }); for (const q of ps) { const c = await cls(q); if (/KAPTAN/.test(c)) await dokun(q, '#ft-th'); else if (/sorulu sayi$/.test(c.trim())) await yolla(q, 7).catch(() => {}); } await hizli(h, 500); } return false; }, soruda = async () => { const c = await cls(h); return /sorulu tahta/.test(c) && !/sayi|acik/.test(c); };
    ok('ilk çarpışma sorusu gelir', await oto(soruda)); await h.waitForTimeout(300); const mq = await din.evaluate(() => { const l = __M.filter(m => m.t === 'fe_q'), n = l[l.length - 1].no; return l.filter(m => m.no === n); });
    ok('soru telefona doğru cevapsız gider, şıklar karışık', mq.length === 3 && mq.every(m => Object.keys(m).sort().join() === 'cvp,d,dur,kale,left,no,q,r,sal,sav,t' && Object.keys(m.q).sort().join() === 'html,meta,options,prompt' && m.q.options.every(o => Object.keys(o).sort().join() === 'arPrefix,isArabic,isMixed,text')) && new Set(mq.map(m => JSON.stringify(m.q.options.map(o => o.text + o.arPrefix).sort()))).size === 1, JSON.stringify(mq[0] || {}).slice(0, 300));
    const yer = await Promise.all(ps.map(q => q.textContent('#ft-tp .ft-rz small'))), ix = re => yer.findIndex(x => re.test(x)), S = ps[ix(/Saldırıyoruz/)], V = ps[ix(/Savunuyoruz/)], G = ps[ix(/Gözlemci/)]; ok('saldıran, savunan ve gözlemci ayrılır', !!S && !!V && !!G, yer.join());
    ok('telefon ve tahta ekrana sığar', (await Promise.all([h, ...ps].map(q => q.evaluate(() => { const p = document.getElementById('ft-tp') || document.getElementById('ft-lp'); return document.documentElement.scrollHeight <= innerHeight + 1 && p.scrollHeight <= p.clientHeight + 2; })))).every(Boolean));
    const siklar = q => q.evaluate(() => [...document.querySelectorAll('#ft-tp .ft-sik [data-k]>span')].map(e => e.textContent).join('|') + [...document.querySelectorAll('#ft-ts .ft-sk b')].map(e => e.textContent)); await G.evaluate(() => document.querySelector('#ft-tp .ft-sik [data-k="1"]').click()); await H(() => document.querySelector('[data-tadj="60"]').click()); await h.waitForTimeout(200); const e0 = await siklar(G); await G.reload(); await G.waitForTimeout(1500); await G.evaluate(() => { document.querySelectorAll('#lnc-ov,.nt-ov').forEach(e => e.remove()); window.__lncOn = false; }); await kat(G, AD[ix(/Gözlemci/)]); await bek(G, /kilitli/, 12000); const e1 = await siklar(G), eK = await cls(G); ok('yeniden bağlanan aynı sancağa, aynı soruya ve cevabına döner', e0 === e1 && /kilitli/.test(eK), JSON.stringify([e0, e1, eK]).slice(0, 400));
    const bas = q => q.evaluate(() => document.querySelector('#ft-tp .ft-sik [data-k="0"]').click()); if (await soruda()) await bas(S); await h.waitForTimeout(800); const erken = /acik/.test(await cls(h)); if (await soruda()) await bas(V); ok('çarpışan iki sancak cevaplayınca açılır', !erken && await bek(h, /acik/, 3000) && await H(() => document.querySelectorAll('#ft-lp .ft-orn>div').length === 2)); ok('doğrusu telefonda sonradan açılır', await bek(S, /acik/, 2000) && await S.evaluate(() => document.querySelectorAll('#ft-tp .ft-sik .dogru').length === 1));
    ok('sefer sürer', await oto(soruda)); await H(() => document.getElementById('rr-stop').click()); await h.waitForSelector('#le-again', { timeout: 9000 }); ok('bitiş: sıralama ve son harita', await H(() => document.querySelectorAll('#live-body .ft-sira li').length === 3 && !!document.querySelector('#ft-lson svg'))); ok('telefonda sonuç, canlı geçmişe yazılır', /sancağı: \d+ harita puanı/.test(await S.textContent('#live-body')) && await S.evaluate(() => JSON.parse(localStorage.getItem('siga_live_hist_KARTAL-YILDIZ-4821') || '[]').some(x => x.g === '⚔️ Sancak Fethi')));
    ok('sınıf raporu', await H(() => { document.getElementById('lh-report-btn').click(); const t = document.getElementById('lh-report').textContent; document.getElementById('rp-close').click(); return /Sınıf Raporu — Sancak Fethi/.test(t) && /Ali/.test(t); })); await H(() => document.getElementById('le-again').click()); await h.waitForTimeout(500); ok('aynı odada yeni oyun, ekran düzeni eski hâline döner', await H(() => !!document.getElementById('lh-start') && !document.documentElement.classList.contains('fe-tah')) && await ps[0].evaluate(() => /Oyuna katıldın/.test(document.getElementById('live-body').textContent) && !document.documentElement.classList.contains('fe-tel')));
    { // uygulaması eski kalmış telefon: "hazır" demez, sancağının oranına ve kaptanlığa karışmaz
      const e = await fl.newPage(); await e.goto('http://app.test/'); await e.addScriptTag({ content: FAKE_PEER }); await e.evaluate(p => { const c = new Peer().connect('sigaavi-' + p); c.on('open', () => c.send({ t: 'hello', key: 'eski1', name: 'Eski' })); }, pin); await h.waitForTimeout(500); await H(() => document.getElementById('lh-start').click()); await h.waitForSelector('#rr-skip'); await h.click('#rr-skip'); await h.waitForTimeout(3600);
      ok('eski sürümdeki telefon öğretmene bildirilir, oyunu bekletmez', /Eski: uygulama eski kalmış/.test(await h.textContent('#rr-feed')) && /3 oyuncu|4 oyuncu/.test(await h.textContent('#rr-n')) && !/Kaptan Eski/.test(await h.textContent('#ft-lp')), await h.textContent('#rr-feed')); await e.close(); }
    await H(() => goToHome()); await h.waitForTimeout(700); ok('oda kapanınca telefonlara haber gider', /Öğretmen odayı kapattı/.test(await ps[0].textContent('#live-body'))); ok('sayfa hatası yok (canlı)', !le.length, [...new Set(le)].join('|')); await fl.close(); }

  console.log('Gerçek ad zorunlu');
  ok('ad denetimi sayfada açık', HTML !== HTML_AD);
  const nmPage = async (name, extra) => { const c = await b.newContext({ viewport: { width: 360, height: 640 } }); await c.addInitScript(([n, x]) => { if (localStorage.getItem('siga_seen_ver')) return; const C = 'ASLAN-KALEM-4321'; sessionStorage.setItem('siga_role', 'member'); localStorage.setItem('siga_seen_ver', JSON.stringify('9999')); localStorage.setItem('siga_avi_ogrenci_kodu', JSON.stringify(C)); if (n) localStorage.setItem('siga_name_v1', JSON.stringify({ [C]: n })); Object.entries(x || {}).forEach(([k, v]) => localStorage.setItem(k, v)); }, [name, extra]); await c.route(/^https?:/, r => r.request().url() === 'https://app.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML_AD }) : r.fulfill({ status: 404, body: '{}' })); const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto('https://app.test/'); await p.waitForTimeout(2500); return p; };
  const n1 = await nmPage('');
  ok('isimsiz öğrenciye kapatılamayan ad penceresi çıkar, silinme uyarısı yazar', await n1.evaluate(() => { const o = document.getElementById('rs-name-ov'); return !!o && /silinir/.test(o.textContent) && !o.querySelector('.nt-xtop') && o.contains(document.elementFromPoint(180, 320)); }));
  ok('ad kuralı uydurma adları eler, gerçek adları kabul eder', await n1.evaluate(() => ['', 'Ali', 'aa', 'A B', 'Ali 123', 'test deneme', 'asdf qwer', 'Aaaa Bbbb', 'xkcd mnbv', 'Ali Ali', 'İsimsiz Oyuncu', '😀 Ali'].every(x => __nameErr(x)) && ['Ali Veli', 'Şükrü Öz', 'Muhammed Emin Yıldız', "Ayşe Nur Kılıç", 'Ahmet Yılmaz', 'Işıl Ünlü', 'Hüsnü Âkif Er', 'Ali-Rıza Demir'].every(x => !__nameErr(x)) && __nameTidy('  ışıl   İNCE ') === 'Işıl İnce'));
  await n1.fill('#rs-name-in', 'kral oyuncu'); await n1.click('#rs-name-go'); ok('sahte ad kabul edilmez', await n1.evaluate(() => !!document.getElementById('rs-name-ov') && /gerçek/.test(document.getElementById('rs-name-err').textContent)));
  if (process.env.SHOT) await n1.screenshot({ path: '/tmp/nm1.png' });
  await n1.evaluate(() => document.getElementById('rs-name-ov').remove()); await n1.waitForTimeout(1800); ok('pencere silinse bile geri gelir', await n1.evaluate(() => !!document.getElementById('rs-name-ov')));
  await n1.fill('#rs-name-in', 'ali  veli'); await n1.click('#rs-name-go'); await n1.waitForTimeout(3300); ok('gerçek ad kaydedilir, uygulama açılır', await n1.evaluate(() => __sigaName.get() === 'Ali Veli' && !document.querySelector('.nt-ov') && !!document.getElementById('lnc-ov') && __lbLabel('ASLAN-KALEM-4321') === 'Ali Veli'));
  await n1.reload(); await n1.waitForTimeout(2500); ok('uyarı ikinci açılışta tekrarlanmaz', await n1.evaluate(() => !document.querySelector('.nt-ov'))); ok('ad akışında hata yok', !n1.errs.length, n1.errs[0]); await n1.context().close();
  const n2 = await nmPage('Örnek Öğrenci Bir'.replace('Öğrenci', 'Demir'), { 'siga_lb_name_ok_ASLAN-KALEM-4321': '1' }); ok('adı olana bir kez gerçek ad uyarısı çıkar', await n2.evaluate(() => { const o = document.getElementById('lb-name-ov'); return !!o && /Örnek Demir Bir/.test(o.textContent) && /silinir/.test(o.textContent); }));
  if (process.env.SHOT) await n2.screenshot({ path: '/tmp/nm2.png' });
  await n2.click('#lb-name-fix'); await n2.fill('#rs-name-in', 'Mehmet Kaya'); await n2.click('#rs-name-go'); await n2.waitForTimeout(2000); ok('uyarıdan ad düzeltilebilir', await n2.evaluate(() => __sigaName.get() === 'Mehmet Kaya' && !document.querySelector('.nt-ov'))); await n2.context().close();
  const n3 = await nmPage('Kartal'); ok('soyadı eksik olandan tam ad istenir', await n3.evaluate(() => document.getElementById('rs-name-in')?.value === 'Kartal')); await n3.context().close();
  console.log('Düzen: sabit düğmeler');
  const wc = await b.newContext({ viewport: { width: 390, height: 800 } }); await wc.addInitScript(() => { localStorage.setItem('siga_seen_ver', JSON.stringify('9999')); });
  await wc.route(/^https?:/, r => r.request().url() === 'https://app.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }) : r.fulfill({ status: 404, body: '{}' }));
  const wp = await wc.newPage(); await wp.goto('https://app.test/'); await wp.waitForTimeout(1500); await wp.evaluate(() => { document.getElementById('siga-gate')?.remove(); __yol.play(__yol.nodes()[2]); }); await wp.waitForTimeout(500);
  ok('istasyonda yazan soru sayısı gelenle aynı', await wp.evaluate(() => __yol.nodes().slice(0, 12).every(n => __yol.count(n) > 0) && __yol.count(__yol.nodes()[2]) === questions.length));
  const hits = []; const SC = ['quiz-screen', 'welcome-screen', 'start-screen', 'result-screen', 'match-screen', 'survival-screen', 'escape-screen', 'live-screen', 'tablefill-screen', 'grammar-screen', 'progress-screen', 'search-screen', 'tables-screen', 'muhtelife-screen'];
  for (const w of [360, 390, 412, 820, 1280]) { await wp.setViewportSize({ width: w, height: 800 }); for (const id of SC) { const r = await wp.evaluate(id => { const L = [...document.querySelectorAll('[id$="-screen"]')]; const was = L.filter(e => !e.classList.contains('hidden')); L.forEach(e => e.classList.toggle('hidden', e.id !== id)); if (typeof syncAppStrip === 'function') syncAppStrip(); scrollTo(0, 0); const M = document.getElementById('app-menu-btn').getBoundingClientRect(); const hit = [...document.querySelectorAll('#' + id + ' button, #app-strip button')].filter(e => { const q = e.getBoundingClientRect(); return q.width && q.height && getComputedStyle(e).visibility !== 'hidden' && q.left < M.right - 1 && q.right > M.left + 1 && q.top < M.bottom - 1 && q.bottom > M.top + 1; }).map(e => e.id || e.textContent.trim().slice(0, 20)); L.forEach(e => e.classList.toggle('hidden', !was.includes(e))); return hit; }, id); if (r.length) hits.push(w + ' ' + id + ': ' + r.join(',')); } }
  ok('⋮ düğmesi hiçbir ekranda düğme örtmüyor (14 ekran × 5 genişlik)', !hits.length, hits.join(' | '));
  await wp.setViewportSize({ width: 390, height: 800 }); await wp.click('#app-menu-btn'); await wp.waitForTimeout(150); const dk0 = await wp.evaluate(() => document.documentElement.classList.contains('dark')); await wp.click('#theme-toggle-btn');
  ok('koyu mod ⋮ menüsünden çalışır, palet düğmesi yok, yüzen düğme yok', await wp.evaluate(d => document.documentElement.classList.contains('dark') !== d && !document.getElementById('palette-cycle-btn') && !!document.querySelector('#app-menu-pop #theme-toggle-btn') && getComputedStyle(document.getElementById('theme-controls-dock')).position === 'static', dk0)); if (process.env.SHOT) await wp.screenshot({ path: '/tmp/fx1.png' });
  await wp.evaluate(() => { document.documentElement.classList.remove('dark'); document.getElementById('app-menu-pop').classList.add('hidden'); }); if (process.env.SHOT) { await wp.screenshot({ path: '/tmp/fx2.png' }); await wp.setViewportSize({ width: 360, height: 800 }); await wp.screenshot({ path: '/tmp/fx3.png' }); }
  await wc.close();
  console.log('Mini oyun puanları (Eşleştirme, Gramer testi)');
  {
    const mp = await (await b.newContext({ viewport: { width: 390, height: 800 } })).newPage();
    await mp.route(/^https?:/, r => r.request().url() === 'https://app.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }) : r.fulfill({ status: 404, body: '' }));
    await mp.goto('https://app.test/'); await mp.waitForTimeout(1500);
    const m = await mp.evaluate(async () => {
      const P = () => ({ s: userProfile.totalScore || 0, q: userProfile.totalQuizzes || 0, n: userProfile.totalQuestions || 0 });
      const before = P(); startMatchRound();
      const ids = matchPairs.map(p => p.id);
      selectMatchCard('ar', ids[0]); selectMatchCard('siga', ids[1]); await new Promise(r => setTimeout(r, 500));
      for (const id of ids) { selectMatchCard('ar', id); selectMatchCard('siga', id); }
      for (const id of ids) { selectMatchCard('ar', id); selectMatchCard('siga', id); }
      await new Promise(r => setTimeout(r, 600));
      const after = P();
      return { n: ids.length, ds: after.s - before.s, dq: after.q - before.q, dn: after.n - before.n, txt: document.getElementById('match-complete-summary').textContent };
    }).catch(e => ({ err: e.message }));
    ok('eşleştirme: hatasız çift 5 puan, bir kez, test sayısı artmaz', m.n >= 2 && m.ds === (m.n - 1) * 5 && m.dq === 0 && m.dn === m.n && m.txt.includes('+' + (m.n - 1) * 5 + ' puan'), JSON.stringify(m));
    const g = await mp.evaluate(async () => {
      const before = userProfile.totalScore || 0, q0 = userProfile.totalQuizzes || 0; startGrammarQuiz();
      const n = gramQuestions.length;
      for (let i = 0; i < n; i++) { const c = gramQuestions[gramIdx]._shuffledOpts.findIndex(o => o.isCorrect); handleGrammarAnswer(i ? c : (c + 1) % 4); nextGrammarQuestion(); }
      nextGrammarQuestion();
      await new Promise(r => setTimeout(r, 600));
      return { n, ds: (userProfile.totalScore || 0) - before, dq: (userProfile.totalQuizzes || 0) - q0, txt: document.getElementById('gram-res-subtitle').textContent };
    }).catch(e => ({ err: e.message }));
    ok('gramer testi: her doğru 10 puan, bir kez kaydedilir', g.n >= 2 && g.ds === (g.n - 1) * 10 && g.dq === 1 && g.txt.includes('+' + g.ds + ' puan'), JSON.stringify(g));
    await mp.close();
  }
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
  console.log('Açılış perdesi');
  for (const uye of [false, true]) {
    const oc = await b.newContext({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true }); await oc.addInitScript(UCYOK);
    let birak; const kapi = new Promise(r => { birak = r; }), oh = uye ? page0 : page0.replace("apiKey: ''", "apiKey: 'deneme'"), yari = oh.indexOf('<!-- MARKET: Dirhem'); // giriş kapısı yalnız anahtar varken açılır
    const osrv = require('http').createServer(async (q, s) => { if (q.url !== '/') { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); s.write(oh.slice(0, yari)); await kapi; s.end(oh.slice(yari)); });
    await new Promise(r => osrv.listen(0, '127.0.0.1', r)); await oc.route(/^https?:/, r => new URL(r.request().url()).hostname === '127.0.0.1' ? r.continue() : r.abort());
    await oc.addInitScript(u => {
      if (u) sessionStorage.setItem('siga_role', 'member'); window.__kay = 0;
      new PerformanceObserver(l => l.getEntries().forEach(e => { if (!e.hadRecentInput) window.__kay += e.value; })).observe({ type: 'layout-shift', buffered: true });
    }, uye);
    const op = await oc.newPage(); op.goto('http://127.0.0.1:' + osrv.address().port + '/').catch(() => {});
    await op.waitForFunction(() => document.getElementById('welcome-screen') && document.getElementById('aa-nav'), null, { timeout: 15000 }); await op.waitForTimeout(1700);
    ok((uye ? 'üye: ' : 'yeni kullanıcı: ') + 'sayfa inerken perde durur, yarım ana sayfa görünmez', await op.evaluate(() => getComputedStyle(document.getElementById('aa-splash')).display === 'flex' && getComputedStyle(document.getElementById('welcome-screen')).visibility === 'hidden'));
    birak(); await op.waitForFunction(() => !document.getElementById('aa-splash'), null, { timeout: 10000 }).catch(() => {}); await op.waitForTimeout(1200);
    const od = await op.evaluate(u => ({ p: !!document.getElementById('aa-splash') || document.documentElement.classList.contains('bekle'), e: !!document.getElementById(u ? 'lnc-ov' : 'siga-gate'), k: window.__kay }), uye);
    ok((uye ? 'üye: karşılama' : 'yeni kullanıcı: giriş') + ' ekranı kaymadan gelir', !od.p && od.e && od.k < 0.1, JSON.stringify(od));
    if (uye) { await op.evaluate(() => document.getElementById('lnc-s').click()); await op.waitForTimeout(300); ok('seçimden sonra ana sayfa görünür', await op.evaluate(() => getComputedStyle(document.getElementById('welcome-screen')).visibility === 'visible')); }
    await oc.close(); osrv.close();
  }

  console.log('Yavaş internette açılış (sw.js)');
  {
    let hal = 'hizli', surum = 'bir'; const sws = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'), bekleyen = [];
    const ssrv = require('http').createServer((q, s) => {
      if (/sw\.js/.test(q.url)) { s.writeHead(200, { 'Content-Type': 'text/javascript' }); return s.end(sws); }
      if (q.url.startsWith('/dunya/x.js')) { s.writeHead(200, { 'Content-Type': 'text/javascript', 'Cache-Control': 'no-store' }); return s.end(surum); }
      if (q.url.split('?')[0] !== '/') { s.writeHead(404); return s.end(); }
      if (hal === 'bozuk') { s.writeHead(503); return s.end('bozuk'); }
      const g = '<title>' + surum + '</title><p>' + 'x'.repeat(5000) + '</p>'; s.writeHead(200, { 'Content-Type': 'text/html', 'Cache-Control': 'no-store' });
      if (hal === 'yarim') { s.write(g.slice(0, 2000)); bekleyen.push(() => s.end(g.slice(2000))); } else s.end(g);
    });
    await new Promise(r => ssrv.listen(0, '127.0.0.1', r)); const SU = 'http://127.0.0.1:' + ssrv.address().port + '/', sc = await b.newContext(), sp = await sc.newPage();
    const ac = async () => { const t = Date.now(); await sp.goto(SU, { timeout: 15000 }); return { b: await sp.title(), ms: Date.now() - t }; };
    await ac(); await sp.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(r => navigator.serviceWorker.addEventListener('controllerchange', r, { once: true })); });
    await ac(); await sp.waitForTimeout(500);
    surum = 'iki'; let a = await ac(); ok('kayıtlı sürüm beklemeden açılır', a.b === 'bir' && a.ms < 1500, JSON.stringify(a));
    await sp.waitForTimeout(500); a = await ac(); ok('arkada inen yeni sürüm sonraki açılışta gelir', a.b === 'iki', JSON.stringify(a));
    surum = 'uc'; hal = 'yarim'; a = await ac(); ok('sayfa yarım inerken de kayıtlı sürüm hemen açılır', a.b === 'iki' && a.ms < 1500, JSON.stringify(a));
    bekleyen.forEach(f => f()); await sp.waitForTimeout(500); hal = 'bozuk'; a = await ac(); ok('arkada inen yeni sürüm kaydedilir, site arızalıyken o açılır', a.b === 'uc' && a.ms < 2500, JSON.stringify(a));
    hal = 'hizli'; surum = 'dort'; await sp.goto(SU + '?v=9', { timeout: 15000 }); ok('"Güncelle" adresi en yeni sürümü açar', await sp.title() === 'dort', await sp.title());
    const js = v => sp.evaluate(u => fetch(u).then(r => r.text()), 'dunya/x.js?v=' + v);
    const j1 = await js(1); await sp.waitForTimeout(300); surum = 'bes'; const j2 = await js(1), j3 = await js(2);
    ok('sürüm ekli dosya kayıttan okunur, yeni sürümü ağdan gelir', j1 === 'dort' && j2 === 'dort' && j3 === 'bes', [j1, j2, j3].join());
    surum = 'uc'; hal = 'hizli'; await sp.goto(SU + '?v=10'); await sp.waitForTimeout(500);
    ssrv.closeAllConnections(); ssrv.close(); a = await ac(); ok('internet yokken kayıtlı sürüm açılır', a.b === 'uc', JSON.stringify(a)); await sc.close();
  }

  console.log('Sıfırlama buluta yazılır, gün serisi, sürüm sırası');
  {
    const KOD = 'KARTAL-YILDIZ-4821', depo = {};
    const sayfa = page0.replace("apiKey: ''", "apiKey: 'sahte'").replace('const CHANGELOG = [', "const CHANGELOG = [ { v: '2099.01.01-10', d: '2099-01-01', t: 'deneme', items: ['x'] },");
    const cihaz = async () => {
      const c = await b.newContext({ viewport: { width: 390, height: 800 } });
      await c.route(/^https?:/, r => { const u = r.request().url(), m = r.request().method(); if (u === 'https://app.test/') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: sayfa });
        const k = /documents\/backups\/([0-9a-f]+)/.exec(u); if (!k) return r.fulfill({ status: 404, body: '' });
        if (m === 'PATCH') { depo[k[1]] = Object.assign(JSON.parse(r.request().postData()), { updateTime: 't' + Math.random() }); return r.fulfill({ contentType: 'application/json', body: JSON.stringify(depo[k[1]]) }); }
        return depo[k[1]] ? r.fulfill({ contentType: 'application/json', body: JSON.stringify(depo[k[1]]) }) : r.fulfill({ status: 404, body: '{}' }); });
      const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('dialog', d => d.accept());
      await p.goto('https://app.test/'); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelectorAll('#lnc-ov,.nt-ov').forEach(e => e.remove())); return p;
    };
    const coz = p => p.evaluate(() => { startQuiz(5); for (let i = 0; i < 5; i++) { handleAnswer(questions[currentIdx].correctIdx); nextQuestion(); } goToHome(); return userProfile.totalScore; });
    const bulut = () => { const d = Object.values(depo)[0]; return d ? JSON.parse(d.fields.d.stringValue).userProfile.totalScore : null; };
    const esitle = p => p.evaluate(() => __backup.cloudSync(false));
    const A = await cihaz(), eski = await coz(A); await esitle(A);
    const B = await cihaz(); await esitle(B);
    ok('ikinci cihaz buluttaki ilerlemeyi alır', eski > 0 && await B.evaluate(() => userProfile.totalScore) === eski);
    await A.evaluate(() => window.CloudAuth.resetProgress()); await esitle(A);
    ok('sıfırlama buluta yazılır', bulut() === 0, String(bulut()));
    await A.evaluate(() => __backup.cloudRestore()); await A.waitForTimeout(400);
    ok('sıfırlamadan sonra buluttan yükleme eski puanı getirmez', await A.evaluate(() => userProfile.totalScore) === 0);
    const C = await cihaz(); const yeniden = await coz(B); await esitle(B);
    ok('eski cihaz sıfırlanan ilerlemeyi geri getirmez, sonradan kazandığı kalır', await B.evaluate(() => userProfile.totalScore) === yeniden - eski && bulut() === yeniden - eski, JSON.stringify([eski, yeniden, bulut()]));
    const dolu = bulut(); await C.evaluate(() => { userProfile = Object.assign(userProfile, { totalScore: 0, totalQuizzes: 0 }); delete userProfile.rs; localStorage.removeItem('siga_cloud_meta_KARTAL-YILDIZ-4821'); }); await esitle(C);
    ok('hiç test çözmemiş yeni cihaz buluttaki dolu yedeği ezmez', bulut() === dolu && await C.evaluate(() => userProfile.totalScore) === dolu, JSON.stringify([dolu, bulut()]));
    const seri = await A.evaluate(() => { const L = {}, g = t => { const x = new Date(t); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }; for (let i = 0; i < 150; i++) L[g(Date.now() - i * 864e5)] = 1; userProfile.dailyLog = L; userProfile.dailyLogSeeded = true; window.__gunEkle(1); return userProfile.streakDays; });
    ok('gün serisi 120 günü aşar', seri === 150, String(seri));
    const yeniler = async v => { await A.evaluate(v => { document.querySelectorAll('.nt-ov').forEach(e => e.remove()); localStorage.setItem('siga_upd_prev', JSON.stringify(v)); window.openUpdates(); }, v); await A.waitForTimeout(200); return A.evaluate(() => +((document.querySelector('.nt-ov .nt-sub').textContent.match(/(\d+) yeni/) || [])[1] || 0)); };
    const s1 = await yeniler('2099.01.01-8'), s2 = await yeniler('2099.01.01-10'), s3 = await yeniler('2099.01.01');
    ok('-10 sürümü -8 görene yeni sayılır, eksik parça 0 sayılır', s1 === 1 && s2 === 0 && s3 === 1, JSON.stringify([s1, s2, s3]));
    ok('bu bölümde hata yok', !A.errs.length && !B.errs.length && !C.errs.length, A.errs[0] || B.errs[0] || C.errs[0]);
    for (const p of [A, B, C]) await p.context().close();
  }

  console.log('Bildirim betikleri aboneleri hizmet hesabıyla okur');
  {
    const os = require('os'), crypto = require('crypto'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'siga-bld-')), on = path.join(tmp, 'sahte.js'), kayit = path.join(tmp, 'istek.json');
    const anahtar = crypto.generateKeyPairSync('rsa', { modulusLength: 2048, privateKeyEncoding: { type: 'pkcs8', format: 'pem' }, publicKeyEncoding: { type: 'spki', format: 'pem' } });
    fs.writeFileSync(on, `const fs = require('fs'), M = require('module'), yol = M._load, I = [];
M._load = function (ad) { if (ad === 'web-push') return { setVapidDetails() {}, sendNotification: async () => {} }; if (ad === 'child_process') return { execFileSync: () => '' }; return yol.apply(this, arguments); };
const v = require('fs').readFileSync('index.html', 'utf8');
global.fetch = async (u, o) => { u = String(u); I.push({ u, a: (o && o.headers && o.headers.Authorization) || '', b: (o && o.body) || '' }); fs.writeFileSync(process.env.KAYIT, JSON.stringify(I));
  const j = x => ({ ok: true, status: 200, json: async () => x, text: async () => v });
  if (u.includes('oauth2.googleapis.com')) return j({ access_token: 'JETON' });
  if (u.includes('api.github.com')) return j(u.includes('/workflows/') ? { workflow_runs: [] } : { run_started_at: new Date().toISOString() });
  if (u.includes('config/katki')) return j({ fields: { u: { mapValue: { fields: { abc_1: { timestampValue: new Date(Date.now() - 60000).toISOString() } } } } } });
  return j({ documents: [] }); };`);
    for (const betik of ['bildirim', 'fikir']) {
      fs.rmSync(kayit, { force: true }); let cikti = '';
      try { cikti = execSync(`node -r "${on}" tools/${betik}.js 2>&1`, { cwd: ROOT, env: Object.assign({}, process.env, { KAYIT: kayit, FORCE: '1', VAPID_PRIVATE: 'x', GITHUB_REPOSITORY: 'a/b', GITHUB_RUN_ID: '1', GH_TOKEN: 'x', FIREBASE_SERVICE_ACCOUNT: JSON.stringify({ client_email: 'bot@ornek.test', private_key: anahtar.privateKey }) }) }).toString(); } catch (e) { cikti = String(e.stdout); }
      const I = fs.existsSync(kayit) ? JSON.parse(fs.readFileSync(kayit, 'utf8')) : [], liste = I.filter(x => /documents\/push\?/.test(x.u)), giris = I.find(x => /oauth2/.test(x.u));
      const jwt = giris ? new URLSearchParams(giris.b).get('assertion').split('.') : [];
      ok(betik + ': abone listesi oturumla, API anahtarı olmadan istenir', liste.length === 1 && liste[0].a === 'Bearer JETON' && !/[?&]key=/.test(liste[0].u), cikti.slice(-200));
      ok(betik + ': oturum isteği hizmet hesabıyla imzalı', jwt.length === 3 && crypto.verify('RSA-SHA256', Buffer.from(jwt[0] + '.' + jwt[1]), anahtar.publicKey, Buffer.from(jwt[2], 'base64url')));
      ok(betik + ': anahtar günlüğe yazılmaz', !/PRIVATE KEY/.test(cikti) && !cikti.includes(anahtar.privateKey.split('\n')[1]));
    }
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  await b.close();
  console.log(fails ? '\n' + fails + ' TEST BAŞARISIZ' : '\nTüm testler geçti'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
