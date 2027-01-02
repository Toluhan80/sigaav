/* Günlük: Kombo Ateşi, Günün Avı ve Günlük Fermanlar. Asıl quiz akışına sarılarak bağlanır; puan, rütbe ve sandık hesabına dokunmaz.
   Kayıtlar öğrenci başınadır: siga_gunun_v1_<kod>, siga_ferman_v1_<kod>. Dirhem tarih anahtarlıdır (ga:, fm:, fms:), aynı gün iki kez yazılmaz. */
(function () {
  'use strict';
  const $ = i => document.getElementById(i), R = document.documentElement, D = () => window.__dunya, off = k => !!(window.__featOff && window.__featOff(k));
  const e = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  const kod = () => { try { return (window.__sigaCode && window.__sigaCode.get()) || 'yerel'; } catch (x) { return 'yerel'; } };
  const gun = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'], gunAd = g => +g.slice(8) + ' ' + AY[+g.slice(5, 7) - 1];
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
  const pj = s => { try { const o = JSON.parse(s || 'null'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (x) { return {}; } };
  const oku = k => { try { return pj(localStorage.getItem(k)); } catch (x) { return {}; } };
  const yaz = (k, o) => { const G = Object.keys(o).sort(); while (G.length > 21) delete o[G.shift()]; try { localStorage.setItem(k, JSON.stringify(o)); return true; } catch (x) { if (window.__kayitHata) window.__kayitHata(k, x); return false; } };
  const sakin = () => R.classList.contains('anim-calm') || matchMedia('(prefers-reduced-motion:reduce)').matches, gk = () => (window.__kalite ? window.__kalite.k : 2), hareket = () => !sakin() && gk() > 0;
  const acik = i => { const x = $(i); return !!x && !x.classList.contains('hidden'); }, meta = () => (typeof quizCustomMeta === 'undefined' ? null : quizCustomMeta);
  const ode = (k, n, neden) => (window.__mkt && window.__mkt.gunluk ? window.__mkt.gunluk(k, n, neden) : 0);
  const sar = (ad, f) => { const o = window[ad]; if (typeof o === 'function') window[ad] = f(o); };
  const IZ = { av: 'M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M12 12l8-8M16 4v4h4', fer: 'M7 4h11a2 2 0 0 1 2 2v1h-4M7 4a2 2 0 0 0-2 2v12a2 2 0 0 1-2 2h11a2 2 0 0 0 2-2V6a2 2 0 0 1 2-2M9 9h4M9 13h4' }, iz = k => '<svg class="d-iz" viewBox="0 0 24 24" aria-hidden="true"><path d="' + IZ[k] + '"/></svg>';

  // ================= 1) KOMBO ATEŞİ =================
  // Çarpan yalnız tek başına çözülen standart quiz, Yolculuk, Fiil Çarkı ve Zayıf Telafi'de. Düello, canlı oda, takım ve Günün Avı'nda kapalı.
  const K = { n: 0, s: 0, qs: null, x: 1, t0: 0 };
  const tekli = () => { if (typeof gameMode === 'undefined' || gameMode !== 'single' || !acik('quiz-screen')) return false; const m = meta(); return !m || m.id === 'yol' || m.id === 'weak_remedial' || m.id === 'fiil_carki' || (!m.id && /^Fiil Çarkı/.test(m.title || '')); };
  const carpan = n => (n >= 5 ? 2 : n >= 3 ? 1.5 : 1), xy = x => String(x).replace('.', ',');
  const yeniMi = () => { if (K.qs !== questions) { K.qs = questions; K.n = K.s = 0; K.x = 1; } };
  window.__kombo = {
    dogru() { yeniMi(); K.s++; if (!tekli()) { K.n = 0; return K.x = 1; } K.n++; return K.x = carpan(K.n); },   // asıl puan hesabı burayı çarpan olarak okur
    ses: () => (K.qs === questions && tekli() ? K.n : 0), tekli, durum: () => ({ n: K.n, x: K.x, s: K.s })
  };
  function halka() {
    const q = $('quiz-screen'); if (!q) return; let h = $('kb-hale'), r = $('kb-roz'); const n = tekli() && K.qs === questions ? K.n : 0, on = n >= 3;
    if (!h && !on) return; if (!h) { h = document.createElement('div'); h.id = 'kb-hale'; h.setAttribute('aria-hidden', 'true'); q.append(h); r = document.createElement('div'); r.id = 'kb-roz'; r.setAttribute('role', 'status'); }
    const k = $('question-prompt').parentNode; if (r.parentNode !== k) k.append(r); const t = on ? '🔥 x' + xy(carpan(n)) : ''; if (r.textContent !== t) { r.textContent = t; r.setAttribute('aria-label', on ? n + ' doğru peş peşe, puan ' + xy(carpan(n)) + ' kat' : ''); if (on && hareket() && r.animate) r.animate([{ transform: 'translateX(-50%) scale(1.5)' }, { transform: 'translateX(-50%) scale(1)' }], { duration: 260, easing: 'ease-out' }); }
    r.classList.toggle('on', on); h.classList.toggle('on', on); h.classList.toggle('ates', n >= 5);
  }
  function ucan(p) {   // doğru şıkkın üstünden süzülen puan
    if (sakin() || !(p > 0)) return; const b = document.querySelector('#options-grid .border-emerald-600') || $('siga-builder-panel'); if (!b || !b.offsetHeight) return; const r = b.getBoundingClientRect(), x = document.createElement('div');
    x.className = 'kb-uc'; x.setAttribute('aria-hidden', 'true'); x.textContent = '+' + p + (K.x > 1 ? ' (x' + xy(K.x) + '!)' : ''); x.style.left = r.left + r.width / 2 + 'px'; x.style.top = Math.max(70, r.top + 6) + 'px'; document.body.append(x);
    const a = x.animate([{ transform: 'translate(-50%,8px) scale(.7)', opacity: 0 }, { transform: 'translate(-50%,-10px) scale(1.1)', opacity: 1, offset: .2 }, { transform: 'translate(-50%,-74px) scale(1)', opacity: 0 }], { duration: 950, easing: 'ease-out' }); a.onfinish = () => x.remove(); setTimeout(() => x.remove(), 1300);
  }
  const MIL = { 3: '🔥 3× Seri!', 5: '⚡ 5× Ateş!', 8: '🌟 8× Durdurulamaz!', 10: '👑 10× Efsane!' };
  function mil(n) {   // kombo eşiklerinde kısa, akışı bozmayan kutlama rozeti
    const t = MIL[n]; if (!t || sakin()) return; const k = $('question-prompt') && $('question-prompt').parentNode; const top = k ? Math.max(54, k.getBoundingClientRect().top - 22) : 64;
    document.querySelectorAll('.kb-mil').forEach(x => x.remove()); const x = document.createElement('div'); x.className = 'kb-mil'; x.setAttribute('aria-hidden', 'true'); x.textContent = t; x.style.top = top + 'px'; document.body.append(x);
    const a = x.animate([{ transform: 'translate(-50%,10px) scale(.72)', opacity: 0 }, { transform: 'translate(-50%,-4px) scale(1.06)', opacity: 1, offset: .22 }, { transform: 'translate(-50%,-8px) scale(1)', opacity: 1, offset: .76 }, { transform: 'translate(-50%,-28px) scale(.94)', opacity: 0 }], { duration: 1150, easing: 'ease-out' }); a.onfinish = () => x.remove(); setTimeout(() => x.remove(), 1400);
  }
  function sikEfekt(ok) {
    if (sakin()) return;
    const el = ok ? document.querySelector('#options-grid .option-btn.border-emerald-600,#options-grid .option-btn.is-ok') : document.querySelector('#options-grid .option-btn.border-rose-500,#options-grid .option-btn.border-rose-600,#options-grid .option-btn.is-no');
    if (!el) return; const c = ok ? 'ak-pop' : 'ak-sars'; el.classList.remove(c); void el.offsetWidth; el.classList.add(c);
    el.addEventListener('animationend', () => el.classList.remove(c), { once: true });
  }
  const titre = () => { if (!hareket()) return; const k = $('question-prompt').parentNode; if (k.animate) k.animate([0, -7, 6, -4, 3, 0].map(x => ({ transform: 'translateX(' + x + 'px)' })), { duration: 300 }); };

  // her cevap buradan geçer: doğru mu, kaç salisede, kaç puan
  function cevap(o, arg, ben) {
    const a = answered, c = correctCount, p = score, qs = questions, i = currentIdx, r = o.apply(ben, arg); if (a || !answered || qs !== questions || i !== currentIdx || !acik('quiz-screen')) return r;
    try {
      const ok = correctCount > c, ms = Date.now() - K.t0; yeniMi(); if (!ok) { K.n = K.s = 0; K.x = 1; }
      const esik = ok && tekli() && !!MIL[K.n];
      if (window.__titret) window.__titret(ok ? (esik ? 'seri' : 'dogru') : 'yanlis');
      sikEfekt(ok);
      if (tekli()) { if (ok) { ucan(score - p); if (esik) mil(K.n); } else titre(); halka(); } if (meta() && meta().id === 'gunun_avi') avCevap(ok);
      if (gameMode === 'single') { if (ok) { ilerle('seri5', K.s, 1); if (ms < 4000) ilerle('hizli5', 1); } }
    } catch (x) { console.error(x); } return r;
  }
  ['handleAnswer', 'submitSigaBuilder', 'handleTimeout'].forEach(ad => sar(ad, o => function () { return cevap(o, arguments, this); }));
  sar('renderQuestion', o => function () { const r = o.apply(this, arguments); try { K.t0 = Date.now(); yeniMi(); halka(); avCiz(); } catch (x) { console.error(x); } return r; });

  // ================= 2) GÜNÜN AVI =================
  const AK = () => 'siga_gunun_v1_' + kod(), SK = () => 'siga_gunun_soru_' + kod(), META = { id: 'gunun_avi', title: 'Günün Avı', icon: '🎯' }, av = g => oku(AK())[g || gun()] || null;
  const avYaz = (g, r) => { const o = oku(AK()); o[g] = r; return yaz(AK(), o); }, snYaz = ms => { const s = ms / 1000; return s < 60 ? s.toFixed(1).replace('.', ',') + ' sn' : Math.floor(s / 60) + ' dk ' + Math.floor(s % 60) + ' sn'; };
  // Tarih ve açık fiiller aynıysa herkese aynı yedi soru: 1-4 orta, 5-6 tuzak, 7 patron
  function uret(g) {
    const r = window.__meydan.rng(hash('gunun|' + g + '|' + Object.keys(VERBS).sort().join(','))), sv = [selectedTestMode, selectedVerb, selectedTense, buildLevel, Math.random, window.__injectQs], S = [], gor = new Set();
    const al = (m, n, lv) => { selectedTestMode = m; buildLevel = lv; try { return buildQuestions(n) || []; } catch (x) { console.error(x); return []; } };
    const ekle = (L, n) => { for (const q of L) { if (n < 1) break; const a = q.sigaKey || '', b = String(q.displayHtml).replace(/\s+/g, ' ') + '|' + q.prompt; if ((a && gor.has(a)) || gor.has(b)) continue; if (a) gor.add(a); gor.add(b); S.push(q); n--; } return n; };
    try {
      selectedVerb = 'all'; selectedTense = 'all'; window.__injectQs = null; Math.random = r;
      const M = shuffle(['ar_to_siga', 'ar_to_meaning', 'meaning_to_siga', 'siga_to_meaning']); M.forEach(m => ekle(al(m, 6, 'orta'), 1)); if (S.length < 4) ekle(al('ar_to_siga', 12, 'orta'), 4 - S.length);
      const k = 6 - S.length, kal = ekle(al('confusables', 10, 'kolay'), k); if (kal) ekle(al('ar_to_siga', 12, 'zor'), kal);
      let p = off('ayet') ? 1 : ekle(al('ayet_hadis', 5, 'kolay'), 1); for (const m of ['siga_builder', 'emsile_muhtelife', 'ar_to_siga']) if (p) p = ekle(al(m, 6, 'zor'), 1);
      return S;
    } finally { [selectedTestMode, selectedVerb, selectedTense, buildLevel, Math.random, window.__injectQs] = sv; }
  }
  // Yarım kalan av, öğretmen o arada fiil kapatsa da aynı sorularla sürer: sorular telefonda da durur
  function sorular(g, sur) { if (sur) { const s = oku(SK()); if (s.g === g && Array.isArray(s.q) && s.q.length) return s.q; } const q = uret(g); try { localStorage.setItem(SK(), JSON.stringify({ g, q })); } catch (x) {} return q; }
  let A = null;   // süren av: { g, r (kayıt), ms, bas, te (öğrencinin süre ayarı), iv }
  const avda = () => !!A && acik('quiz-screen') && meta() && meta().id === 'gunun_avi' && A.qs === questions, sure = () => A.ms + (A.bas ? Date.now() - A.bas : 0);
  function avBasla() {
    const g = gun(), r = av(g) || { st: 'open', res: [], ms: 0, p: 0 }; if (r.st === 'done') { window.__menu.ac('gunun'); return; }
    let q; try { q = sorular(g, r.res.length > 0); } catch (x) { console.error(x); q = []; } if (q.length < 7) { showToast('⚠️ Günün Avı için yeterli açık fiil yok.'); return; }
    window.__menu.kapat(true); A = { g, r, ms: +r.ms || 0, bas: 0, te: timerEnabled, qs: null }; timerEnabled = false; R.classList.add('ga-on'); const n = r.res.length;
    try {
      window.startCustomQuiz(q, META, null); A.qs = questions; if (!acik('quiz-screen')) return avDur();
      if (n) { wrongReviews = []; wrongQuestionObjs = []; score = +r.p || 0; correctCount = r.res.filter(Boolean).length; wrongCount = n - correctCount; r.res.forEach((x, i) => { const s = questions[i]; recordQuestionStat(s, !!x); if (!x) { wrongReviews.push({ prompt: s.reviewPrompt, answer: s.reviewAnswer, reason: 'Yanlış cevap', verbId: s.verbId || '', ar: s.learnArabic || '' }); wrongQuestionObjs.push(s); } });
        if (n >= questions.length) { currentIdx = questions.length - 1; answered = true; showResults(); return; } currentIdx = n; renderQuestion(); showToast('▶️ ' + (n + 1) + '. sorudan devam ediyorsun.'); }
      A.iv = setInterval(avTik, 100); avCiz();
    } catch (x) { console.error(x); avDur(); }
  }
  function avTik() { if (!avda()) return avDur(); const s = $('ga-sure'); if (s) s.textContent = snYaz(sure()); if (A.bas && A.r.res.length && Date.now() - (A.son || 0) > 1500) { A.son = Date.now(); avYaz(A.g, Object.assign({}, A.r, { ms: Math.round(sure()) })); } }
  function avCiz() {
    if (!A || !avda()) return; if (!answered && !A.bas) A.bas = Date.now(); let s = $('ga-ser'); if (!s) { s = document.createElement('div'); s.id = 'ga-ser'; $('timer-bar-wrap').after(s); }
    s.innerHTML = '<div role="img" aria-label="' + (currentIdx + 1) + '. soru, ' + A.r.res.filter(Boolean).length + ' doğru">' + questions.map((q, i) => '<i class="' + (i < A.r.res.length ? (A.r.res[i] ? 'ok' : 'no') : i === currentIdx ? 'bu' : '') + (i === 6 ? ' yl' : i > 3 ? ' tz' : '') + '">' + (i === 6 ? '★' : i > 3 ? '!' : i + 1) + '</i>').join('') + '</div><b id="ga-sure">' + snYaz(sure()) + '</b>';
  }
  function avCevap(ok) { if (!A || A.r.res.length !== currentIdx) return; A.ms = sure(); A.bas = 0; A.r.res.push(ok ? 1 : 0); A.r.ms = Math.round(A.ms); A.r.p = score; avYaz(A.g, A.r); avCiz(); }
  function avDur() { if (!A) return; clearInterval(A.iv); if (A.r.st !== 'done' && A.r.res.length) { A.r.ms = Math.round(sure()); avYaz(A.g, A.r); } timerEnabled = A.te; A = null; R.classList.remove('ga-on'); const s = $('ga-ser'); if (s) s.remove(); if (window.__sade) window.__sade.yenile(); }
  document.addEventListener('siga:screen', () => setTimeout(() => { if (A && !avda()) avDur(); }, 0)); window.addEventListener('pagehide', () => { if (A && avda() && A.r.res.length) avYaz(A.g, Object.assign({}, A.r, { ms: Math.round(sure()) })); });
  const odulAv = r => { const d = r.res.filter(Boolean).length; return d * 3 + 10 + (d === 7 ? 10 : 0); };
  const metin = (g, r) => !r ? '' : '⚔️ Sîga Avı • ' + gunAd(g) + ' | ' + r.res.filter(Boolean).length + '/7 🔥 | ' + snYaz(r.ms) + ' | ' + r.res.map((x, i) => (x ? (i === 6 ? '⭐' : '🟩') : '🟥')).join('');
  const kartIc = (g, r) => { const d = r.res.filter(Boolean).length; return '<div class="ga-b">Günün Avı, ' + gunAd(g) + '</div><div class="ga-s"><b>' + d + ' / 7</b><span>' + snYaz(r.ms) + '</span></div><div class="ga-k" role="img" aria-label="7 sorunun ' + d + ' tanesi doğru">' + r.res.map((x, i) => '<i class="' + (x ? 'ok' : 'no') + (i === 6 ? ' yl' : '') + '">' + (i === 6 && x ? '★' : x ? '✓' : '✕') + '</i>').join('') + '</div>' + (off('mkt') || !r.dirhemPaid ? '' : '<p class="ga-d"><i class="ga-pr"></i>+' + odulAv(r) + ' Dirhem' + (d === 7 ? ', tam isabet!' : '') + '</p>') + '<p class="ga-n">Bugün herkes bu yedi soruyu çözüyor. Yeni av yarın.</p>'; };
  async function kopyala(k, g) {
    const t = metin(g, av(g)), eski = k.querySelector('.ga-met'); if (eski) eski.remove(); let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (x) {}
    const a = document.createElement('textarea'); a.className = 'ga-met'; a.readOnly = true; a.rows = 2; a.value = t; a.setAttribute('aria-label', 'Paylaşım metni');
    if (!ok) { k.append(a); a.focus(); a.select(); try { ok = document.execCommand('copy'); } catch (x) {} if (ok) a.remove(); } showToast(ok ? '📋 Sonucun kopyalandı. Sohbete yapıştırabilirsin.' : 'Kopyalanamadı. Metni seçip kendin kopyala.');
  }
  sar('showResults', o => function () {
    const bu = avda() || (A && A.qs === questions) ? A : null, rs = o.apply(this, arguments); R.classList.toggle('ga-son', !!bu); halka(); if (!bu) return rs;
    try {
      const r = bu.r, g = bu.g; if (r.res.length < 7) return rs; bugun(); r.st = 'done'; r.ms = Math.round(bu.ms); avYaz(g, r); try { localStorage.removeItem(SK()); } catch (x) {} r.dirhemPaid = ode('ga:' + g, odulAv(r)) > 0; avYaz(g, r); avDur(); ilerle('gunun', 1);
      const h = document.querySelector('#result-screen > div'), c = document.createElement('div'); c.id = 'yol-card'; c.className = 'ga'; c.innerHTML = kartIc(g, r) + '<div class="bt"><button type="button" id="yc-next" data-gu="kop" data-g="' + g + '">Sonucu paylaş</button><button type="button" data-gu="fm">Fermanlar</button><button type="button" data-gu="ev">Bitir</button></div>'; const x = $('yol-card'); if (x) x.remove(); h.insertBefore(c, h.firstChild);
    } catch (x) { console.error(x); } return rs;
  });

  // ================= 3) GÜNLÜK FERMANLAR =================
  const FK = () => 'siga_ferman_v1_' + kod(), kalis = k => () => window.__calis.ac(k);
  const zayif = () => { try { return window.__weakEntries().length > 0; } catch (x) { return false; } }, vade = () => { try { return window.__leitner.due().length > 0; } catch (x) { return false; } };
  const F = {   // k: tür, h: hedef, v: bugün yapılabilir mi, g: Git düğmesi
    seri5: { k: 0, h: 5, a: 'Tek oturumda üst üste 5 doğru yap', v: () => !off('quiz'), g: kalis('quiz') },
    dogru15: { k: 0, h: 15, a: 'Herhangi bir oyunda 15 doğru cevap ver', v: () => true, g: kalis('quiz') },
    hizli5: { k: 0, h: 5, a: '4 saniyeden kısa sürede 5 doğru yap', v: () => !off('quiz'), g: kalis('quiz') },
    muhur: { k: 1, h: 1, a: 'Emsile Kitabı’nda 1 sayfa mühürle', v: () => !!window.__kitap, g: () => window.__kitap.ac() },
    telafi: { k: 1, h: 1, a: 'Zayıf Telafi ya da Tekrar’dan 1 oturum bitir', v: () => zayif() || vade(), g: () => (vade() ? window.startLeitnerReview() : window.startWeakSigaQuiz()) },
    durak: { k: 1, h: 1, a: 'Yolculuk’ta 1 durak tamamla', v: () => !off('yol'), g: () => D().git('yol') },
    gunun: { k: 2, h: 1, a: 'Günün Avı’nı tamamla', v: () => true, g: () => avBasla() },
    kacis: { k: 2, h: 1, a: 'Büyük Kaçış’ta 1 tur oyna', v: () => !off('esc'), g: () => window.openEscapeScreen() },
    can5: { k: 2, h: 5, a: '3 Canlı’da 5 seri yap', v: () => !off('surv'), g: kalis('can') }
  };
  function sec(g) { return [0, 1, 2].map(k => { const L = Object.keys(F).filter(x => F[x].k === k), b = hash('ferman|' + g + '|' + k) % L.length; return L.map((_, i) => L[(b + i) % L.length]).find(x => F[x].v()) || ['dogru15', 'muhur', 'gunun'][k]; }); }
  function bugun() {   // günün üç fermanı ilk bakışta belirlenir; öğretmen o gün birini kapatırsa bitmemiş olanın yerine açık bir yedek gelir
    const g = gun(), o = oku(FK()); let r = o[g], y = false; if (!r || !Array.isArray(r.id) || r.id.length !== 3 || r.id.some(x => !F[x])) { r = o[g] = { id: sec(g), n: [0, 0, 0], sd: 0 }; y = true; const a = av(g), i = r.id.indexOf('gunun'); if (a && a.st === 'done' && i >= 0) { r.n[i] = 1; ode('fm:' + g + ':' + i, 15); } }
    r.id.forEach((x, i) => { const kapali = { seri5: 'quiz', hizli5: 'quiz', durak: 'yol', kacis: 'esc', can5: 'surv' }[x]; if (r.n[i] < F[x].h && kapali && off(kapali)) { r.id[i] = sec(g)[i]; r.n[i] = 0; const a = av(g); if (r.id[i] === 'gunun' && a && a.st === 'done') { r.n[i] = 1; ode('fm:' + g + ':' + i, 15); } y = true; } }); if (y) yaz(FK(), o); return r;
  }
  const tamam = (r, i) => r.n[i] >= F[r.id[i]].h, kac = r => [0, 1, 2].filter(i => tamam(r, i)).length;
  function ilerle(id, n, enCok) {   // enCok: toplanmaz, en iyi değer tutulur (seri)
    const r = bugun(), i = r.id.indexOf(id); if (i < 0 || tamam(r, i) || !(n > 0)) return; const h = F[id].h; r.n[i] = Math.min(h, enCok ? Math.max(r.n[i], n) : r.n[i] + n); const o = oku(FK()); o[gun()] = r; yaz(FK(), o); if (!tamam(r, i)) return;
    ode('fm:' + gun() + ':' + i, 15); const son = kac(r) === 3; setTimeout(() => showToast('📜 Ferman tamam: ' + F[id].a + (off('mkt') ? '' : ' (+15 Dirhem)') + (son ? ' Günlük sandığın hazır!' : '')), 900); if (window.__sade) window.__sade.yenile();
  }
  // kancalar: bütün oyunların sonucu saveQuizResult'tan geçer
  (function kanca() {
    if (!window.CloudAuth || !window.CloudAuth.__mk) return setTimeout(kanca, 100); const o = window.CloudAuth.saveQuizResult;
    window.CloudAuth.saveQuizResult = async function (r) { const c = await o.apply(this, arguments); try { if (window.__sonucYeni(r)) { ilerle('dogru15', +r.correct || 0); if (!r.partial || r.full) { if (r.modeId === 'weak_remedial' || r.modeId === 'leitner_review') ilerle('telafi', 1); if (r.modeId === 'robot_kacis') ilerle('kacis', 1); } } } catch (x) { console.error(x); } return c; };
  })();
  window.addEventListener('siga:yol', x => { if (x.detail && x.detail.stars >= 1) ilerle('durak', 1); }); window.addEventListener('siga:muhur', () => ilerle('muhur', 1));
  sar('handleSurvivalAnswer', o => function () { const r = o.apply(this, arguments); try { ilerle('can5', survStreak, 1); } catch (x) {} return r; });
  function fermanSayfa() {
    const r = bugun(), n = kac(r), para = !off('mkt');
    return '<div class="dm-ic fr"><p class="fr-u">Her gün üç kısa görev. ' + (para ? 'Her biri 15 Dirhem, üçü bitince sandık açılır.' : 'Üçü bitince sandık açılır.') + '</p>' + r.id.map((id, i) => { const f = F[id], ok = tamam(r, i); return '<div class="dm-k fr-r' + (ok ? ' ok' : '') + '"><span class="fr-n">' + (ok ? '✓' : i + 1) + '</span><div><b>' + e(f.a) + '</b><div class="fr-c"><i style="transform:scaleX(' + r.n[i] / f.h + ')"></i></div><small>' + r.n[i] + ' / ' + f.h + '</small></div>' + (ok ? '<em>Tamam</em>' : '<button type="button" class="fr-g" data-gu="git" data-f="' + id + '" aria-label="' + e(f.a) + ', git">Git</button>') + '</div>'; }).join('') +
      '<button type="button" class="dg a" data-gu="sandik"' + (n === 3 && !r.sd ? '' : ' disabled') + '>' + (r.sd ? 'Bugünün sandığı açıldı' : n === 3 ? 'Günlük sandığı aç' : 'Sandık için ' + (3 - n) + ' ferman kaldı') + '</button></div>';
  }
  function sandik() {   // rütbe sandığının sahnesi; ödül son dokunuşta tarih anahtarıyla yazılır
    const g = gun(), r = bugun(); if (kac(r) < 3 || r.sd || $('sd-ov')) return; const S = window.__sandik, calm = sakin(), para = !off('mkt'); let sahne = null, bitti = false;
    const al = () => { if (bitti) return; bitti = true; const o = oku(FK()), y = o[g]; if (y && !y.sd) { y.sd = 1; yaz(FK(), o); ode('fms:' + g, 40); } };
    const ov = document.createElement('div'); ov.id = 'sd-ov'; ov.className = 'sn'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Günlük sandık');
    const shut = () => { if (sahne) { sahne.kapat(); sahne = null; } ov.remove(); document.removeEventListener('keydown', tus, true); if (window.__scrollLock) window.__scrollLock(); if (window.__menu.simdi() && document.querySelector('#dmn[data-sayfa="ferman"].on')) window.__menu.ciz(); if (window.__sade) window.__sade.yenile(); }, tus = x => { if (x.key === 'Escape') { x.preventDefault(); x.stopPropagation(); shut(); } };
    const dugme = () => { const b = document.createElement('button'); b.type = 'button'; b.className = 'sd-ok'; b.textContent = 'Al'; b.onclick = shut; ov.append(b); }; document.addEventListener('keydown', tus, true);
    const sade = () => { ov.className = 'sn ga-sade'; ov.innerHTML = '<button type="button" class="sd-x" aria-label="Sonra aç">✕</button><div class="ga-kutu"><h3>Günlük sandık</h3><i class="ga-pr b"></i><b>?</b><span></span><button type="button" class="sd-ok">Aç</button></div>'; const b = ov.querySelector('.sd-ok'); ov.querySelector('.sd-x').onclick = shut; b.onclick = () => { al(); ov.querySelector('b').textContent = para ? '+40' : '✓'; ov.querySelector('span').textContent = para ? 'Dirhem' : 'Bugünün fermanları tamam'; b.textContent = 'Al'; b.onclick = shut; ov.querySelector('.sd-x').remove(); try { playTone('finish'); } catch (x) {} b.focus(); }; };
    if (calm || gk() < 1 || !S || !S.izin() || !para) { sade(); document.body.append(ov); ov.querySelector('.sd-ok').focus(); return; }
    ov.innerHTML = '<div class="sn-stage"><button type="button" class="sd-chest" aria-label="Sandığa dokun"></button></div><button type="button" class="sd-x" aria-label="Sonra aç">✕</button><div class="sn-top"><b>Günlük sandık</b><small>Üç ferman tamam</small></div><div class="sn-odul" aria-hidden="true"><b>+0</b><span>Dirhem</span></div><div class="sn-ip"><p>Sandık hazırlanıyor…</p><div class="sd-dots"><i></i><i></i><i></i></div></div><div class="sn-sr" role="status" aria-live="polite"></div>'; document.body.append(ov); const q = c => ov.querySelector(c); q('.sd-x').onclick = shut; if (window.__scrollLock) window.__scrollLock();
    const vurus = k => { const son = k < 0 || k === 2; ov.querySelectorAll('.sd-dots i').forEach((d, n) => d.classList.toggle('on', son || n <= k)); if (son) { al(); q('.sd-x').remove(); q('.sn-ip').style.visibility = 'hidden'; } else q('.sn-ip p').textContent = k ? 'Son dokunuş' : 'İki dokunuş kaldı'; };
    try { let ses = false; try { ses = !!soundEnabled; } catch (x) {} sahne = S.rutbe({ stage: q('.sn-stage'), tus: q('.sd-chest'), kutu: q('.sn-odul'), say: q('.sn-odul b'), duyur: q('.sn-sr'), kad: 4, kademeler: null, odul: 40, ui: 'kervan', koyu: true, har: (navigator.deviceMemory || 8) <= 2 ? 'hafif' : 'tam', ses, vurus, acildi: () => setTimeout(() => { if (ov.isConnected) { ov.classList.add('open'); dugme(); } }, 900), hazir: () => { q('.sn-ip p').textContent = 'Sandığa dokun'; } }); q('.sd-chest').onclick = () => sahne && sahne.vur(); sahne.p.catch(x => { console.error(x); if (ov.isConnected && !bitti) { if (sahne) { try { sahne.kapat(); } catch (y) {} sahne = null; } sade(); } }); } catch (x) { console.error(x); sahne = null; sade(); }
  }

  // ================= bağlar: şerit, pencere, yedek =================
  function serit() { if (!window.__sade) return ''; const r = av(), a = r && r.st === 'done' ? r.res.filter(Boolean).length + '/7 ✓' : r && r.res.length ? 'Devam et' : 'Oyna', f = bugun(), n = kac(f); return '<div class="d-gun"><button type="button" class="d-cer" data-gu="av">' + iz('av') + '<span>Günün Avı<em>' + a + '</em></span></button><button type="button" class="d-cer' + (n === 3 && !f.sd ? ' hazir' : '') + '" data-gu="fm">' + iz('fer') + '<span>Fermanlar<em>' + (n === 3 && !f.sd ? 'Sandık hazır!' : f.sd ? '3/3 ✓' : n + '/3') + '</em></span></button></div>'; }
  document.addEventListener('click', x => {
    const b = x.target.closest && x.target.closest('[data-gu]'); if (!b || b.disabled) return; const k = b.dataset.gu; x.stopPropagation();
    const ev = () => { if (!acik('welcome-screen')) { goToHome('study'); D().git('prof', 0); } };
    if (k === 'av') return avBasla(); if (k === 'fm') { ev(); return window.__menu.ac('ferman'); } if (k === 'ev') return ev(); if (k === 'kop') return void kopyala(b.closest('.ga'), b.dataset.g || gun()); if (k === 'sandik') return sandik(); if (k === 'git') { window.__menu.kapat(true); try { F[b.dataset.f].g(); } catch (y) { console.error(y); } window.__menu.durum(); }
  }, true);
  const birles = (a, b, f) => { const x = pj(a), y = pj(b), o = Object.assign({}, x); Object.keys(y).forEach(g => { o[g] = x[g] ? f(x[g], y[g]) : y[g]; }); return JSON.stringify(o); }, top = L => (L || []).reduce((t, v) => t + (+v || 0), 0);
  window.__gunluk = {
    serit, basla: avBasla, uret, metin, bugun, ilerle, sayfa: { ferman: fermanSayfa, gunun: () => { const g = gun(), r = av(g); return r && r.st === 'done' ? '<div class="dm-ic"><div class="dm-k ga">' + kartIc(g, r) + '<button type="button" class="dg a" data-gu="kop">Sonucu kopyala ve paylaş</button></div></div>' : '<div class="dm-ic"><button type="button" class="dg a" data-gu="av">Günün Avı’na başla</button></div>'; } },
    // iki cihaz: biten av yarımı, uzun olan kısayı geçer; fermanda en ileri durum kalır, açılmış sandık açık kalır
    avBirles: (a, b) => birles(a, b, (x, y) => { const s = r => (r.st === 'done' ? 100 : 0) + (r.res || []).length, k = s(y) > s(x) ? y : x; return Object.assign({}, k, { dirhemPaid: !!(x.dirhemPaid || y.dirhemPaid) }); }),
    fermanBirles: (a, b) => birles(a, b, (x, y) => { const ayni = String(x.id) === String(y.id), k = !ayni && top(y.n) > top(x.n) ? y : x; return Object.assign({}, k, { n: ayni ? x.n.map((v, i) => Math.max(+v || 0, +(y.n || [])[i] || 0)) : k.n, sd: x.sd || y.sd ? 1 : 0 }); })
  };
})();
