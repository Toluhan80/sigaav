/* Kuşak defteri: ana menüde (Profil) karakterin kuşağına sokulu çalışma kitabı. Dokununca kuşaktan çıkıp açılır.
   İçindekiler asıl çalışmaları açar (calis.js); Emsile Kitabı bir bölümdür (kitap.js). Puan, soru ve kayıt hesabı burada yoktur. */
(function () {
  const $ = s => document.querySelector(s), R = document.documentElement, D = () => window.__dunya, e = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';'), ik = k => D().ikon(k), bekle = ms => new Promise(r => setTimeout(r, ms));
  // defterin portre içindeki yeri: ortasının yatay ve dikey oranı (kaynak/kkitap_resim.py yazar)
  const VAR = { kok: [.6575, .6886], kale: [.465, .6988], rasat: [.6625, .6833], endulus: [.66, .6833], kalyon: [.6725, .6731], sefer: [.6388, .6968], bozkir: [.4525, .7032] }, GEN = .11;
  const sakin = () => R.classList.contains('anim-calm') || matchMedia('(prefers-reduced-motion:reduce)').matches, tema = () => D() && D().tema() || '', var_ = () => VAR[tema()], img = (a, k) => 'dunya/img/' + a + '-' + (k || tema()) + '.webp', oku = k => { try { return localStorage.getItem(k); } catch (h) { return null; } }, yaz = (k, v) => { try { localStorage.setItem(k, v); } catch (h) {} };
  let kap, acik = false, no = 0, atla = null, gecmis = false, yut = 0;

  // ---- ana menüdeki karakterin kuşağı: resim portrenin üst katmanıdır, dokunma alanı ölçülüp üstüne konur
  const kusak = h => var_() ? h.replace(/<\/span>$/, '<img class="kk-on" src="' + img('kk-on') + '" alt=""></span>') : h;
  // portre kutuya sığdırılır (sol alta yaslı); defterin ekrandaki yeri
  function yer() { const q = $('#d-prof .d-kis .kk-on'), v = var_(); if (!q || !v) return null; const w0 = q.offsetWidth, h0 = q.offsetHeight; if (!w0) return null; const w = Math.min(w0, h0 * 5 / 6), h = w * 1.2, k = q.closest('.d-kis'), kp = q.parentNode; return { x: k.offsetLeft + kp.offsetLeft + w * v[0], y: k.offsetTop + kp.offsetTop + h0 - h + h * v[1], w: w * GEN }; }
  let goz = null;
  function menude() {
    if (window.__ara) window.__ara.menude();
    const kim = $('#d-prof .d-kim'), k = kim && kim.querySelector('.d-kis'); if (!k || !var_()) return; const n = +oku('siga_kk_ipucu') || 0, b = document.createElement('button'); b.type = 'button'; b.id = 'kk-dk'; b.setAttribute('aria-label', 'Çalışma defterini aç'); b.innerHTML = '<i></i>' + (n < 4 ? '<span>Çalışma</span>' : ''); k.after(b);
    const koy = () => { const y = yer(); if (!y) return; b.style.cssText = 'left:' + y.x + 'px;top:' + y.y + 'px;width:' + Math.max(48, y.w * 1.5) + 'px;height:' + Math.max(52, y.w * 1.7) + 'px'; const s = b.querySelector('span'); if (s) s.style.marginLeft = Math.max(0, 100 + s.offsetWidth / 2 - y.x) + 'px'; }; if (goz) goz.disconnect(); goz = new ResizeObserver(koy); goz.observe(kim); koy();
  }

  // ---- içindekiler
  const L = [['Öğren', 'd', [['emsile', 'Emsile Kitabı'], ['muh', 'Muhtelife'], ['tab', 'Tablolar'], ['gram', 'Gramer']]], ['Soru çöz', '', [['quiz', 'Quiz Kur'], ['ayet', 'Ayet ve Hadis'], ['yeni', 'Fiil Çarkı']]], ['Oyna', '', [['esl', 'Eşleştirme'], ['doldur', 'Tablo Doldur'], ['can', '3 Canlı']]], ['Bak', 'd', [['ara', 'Arama'], ['analiz', 'Analiz']]]];
  const sat = x => '<button type="button" class="kk-s" data-k="' + x[0] + '">' + (x[0] === 'emsile' ? '<i class="kk-em"></i>' : window.__calis.simge(x[0])) + '<b>' + x[1] + '</b>' + (x[0] === 'emsile' ? '<small>' + e(window.__kitap.sayi()) + '</small>' : '') + '</button>';
  // bugün ne çalışılsın: önce günü gelen tekrar, sonra en çok yanlış yapılan sîga, hiç yanlış yoksa yolun sıradaki durağı
  function bugun() {
    const u = (typeof userProfile !== 'undefined' && userProfile) || {}, F = window.VERBS || {}, Y = window.__yol, ar = t => '<span dir="rtl" class="arabic-text">' + t + '</span>'; let t = 0; try { if (window.__leitnerRender) window.__leitnerRender(); const m = /\((\d+)/.exec(($('#lt-go') || {}).textContent || ''); t = m ? +m[1] : 0; } catch (h) {}
    const z = Object.values(u.sigaStats || {}).filter(x => window.__sigaWeak(x) && F[x.verbId]).sort((a, b) => a.correct / a.total - b.correct / b.total || b.total - a.total)[0];
    if (t) return { k: 'tekrar', bas: 'Tekrar zamanı', alt: t + ' sîga bugün yeniden sorulmayı bekliyor.', dg: 'Tekrar et', ar: z && z.ar ? ar(window.__arTemiz(z.ar)) : '' };
    if (z) return { k: 'zayif', bas: z.siga, alt: (F[z.verbId] || {}).name + ', ' + (z.total - z.correct) + ' yanlışın var.', dg: 'Bunu çalış', ar: z.ar ? ar(window.__arTemiz(z.ar)) : '' };
    const n = Y && Y.next(); if (n) return { k: 'yol', n, bas: (F[n.v] || {}).name + ', ' + n.s.lbl, alt: 'Yolculukta sıradaki durağın.', dg: 'Başla', ar: (F[n.v] || {}).arRoot ? ar(F[n.v].arRoot) : '' };
    return { k: 'quiz', bas: 'Yolun sonuna geldin', alt: 'Bildiklerini taze tutmak için bir quiz kur.', dg: 'Quiz Kur', ar: '' };
  }
  const kapali = k => !!(window.__kapali && window.__kapali(k));
  let B = null;
  function sayfa() {
    B = bugun(); const bk = kapali({ tekrar: 'quiz', zayif: 'quiz', yol: 'yol', quiz: 'quiz' }[B.k]); return '<div class="kk-sf kk-bg"' + (bk ? ' hidden' : '') + '><h3>Bugün bunu çalış</h3><div class="kk-bu">' + B.ar + '<div><b>' + e(B.bas) + '</b><small>' + e(B.alt) + '</small></div><button type="button" class="kk-dg" data-k="bugun">' + B.dg + '</button></div></div><div class="kk-sf kk-ic"><h2>İçindekiler</h2><div class="kk-l">' + L.map(g => [g[0], g[1], g[2].filter(x => !kapali(x[0]))]).filter(g => g[2].length).map(g => '<section class="' + g[1] + '"><h3>' + g[0] + '</h3><div>' + g[2].map(sat).join('') + '</div></section>').join('') + '</div></div>';
  }

  // ---- açılış
  const kut = x => x.getBoundingClientRect(), can = (x, k, ms, o) => x.animate(k, Object.assign({ duration: ms, easing: 'cubic-bezier(.3,.7,.25,1)', fill: 'both' }, o)).finished.catch(() => {});
  function kur() {
    kap = document.createElement('div'); kap.id = 'kk'; kap.setAttribute('role', 'dialog'); kap.setAttribute('aria-label', 'Çalışma kitabı'); kap.innerHTML = '<div class="kk-ka"></div><div class="kk-kt"><i></i></div><div class="kk-nur"></div><button type="button" class="kk-x" data-k="kapat" aria-label="Kitabı kapat">' + ik('carpi') + '</button><div class="kk-ac"></div>'; document.body.append(kap); kap.addEventListener('click', tikla);
    addEventListener('popstate', () => { if (yut) { yut--; return; } if (!acik || !gecmis || R.classList.contains('ktp-on')) return; gecmis = false; kapat(1); }, true); addEventListener('resize', sigdir);
  }
  function sigdir() { if (!acik) return; const a = kap.querySelector('.kk-ac'), l = kap.querySelector('.kk-ic'); if (!l) return; a.style.setProperty('--kz', 1); let z = 1; while (z > .7 && (l.scrollHeight > l.clientHeight + 1 || (innerWidth < 760 && a.scrollHeight > a.clientHeight + 1))) { z -= .03; a.style.setProperty('--kz', z.toFixed(2)); } }
  function goster() { const a = kap.querySelector('.kk-ac'); a.innerHTML = sayfa(); kap.dataset.e = 'ac'; sigdir(); return a; }
  // kısa: çalışmadan dönüşte sayfa hemen gelir
  async function ac(kisa) {
    if (!var_()) return false; if (acik) { if (kisa) goster(); return true; } if (!kap) kur(); acik = true; const n = ++no, v = var_(); const r0 = $('#kk-dk') && kut($('#kk-dk'));
    kap.style.setProperty('--ktp', 'url(' + new URL(img('ktp'), document.baseURI).href + ')'); kap.style.setProperty('--syf', 'url(' + new URL(img('syf'), document.baseURI).href + ')'); kap.dataset.e = ''; kap.dataset.d = tema(); R.classList.add('kk-on'); gecmis = false; const it = () => { if (n !== no || !acik) return; try { if (!(history.state && history.state.kk)) history.pushState({ yol: 1, kk: 1 }, '', location.href); gecmis = true; } catch (h) {} }; kisa ? setTimeout(() => { if (acik && !gecmis) it(); }, 400) : it();   // çalışmadan dönerken uygulamanın kendi geri adımı bitsin
    if (!kisa) { yaz('siga_kk_ipucu', (+oku('siga_kk_ipucu') || 0) + 1); const s = $('#kk-dk span'); if (s && +oku('siga_kk_ipucu') > 3) s.remove(); }
    if (kisa || sakin()) { D().perde(true); goster(); return true; }
    const T = kap.querySelector('.kk-kt'), I = T.firstChild, nur = kap.querySelector('.kk-nur'), dur = ms => Promise.race([bekle(ms), new Promise(r => { atla = r; })]), gec = () => n !== no || kap.dataset.e === 'ac'; T.getAnimations().forEach(a => a.cancel()); I.style.backgroundPosition = '0 0'; T.style.opacity = 0;
    can(kap.querySelector('.kk-ka'), { opacity: [0, 1] }, 420); D().perde(true);
    const k = r0 && r0.width ? r0 : { left: innerWidth / 2, top: innerHeight * .4, width: 0, height: 0 }, y0 = yer(), bas = { x: k.left + k.width / 2, y: k.top + k.height / 2, w: (y0 ? y0.w : 26) * 480 / 243 };
    // kitap kuşaktan çıkar, küçük bir yay çizip önümüze gelir
    const t = kut(T), cx = t.left + t.width / 2, cy = t.top + t.height / 2, s = bas.w / t.width, dx = bas.x - cx, dy = bas.y - cy; T.style.opacity = 1;
    await Promise.race([can(T, [{ transform: `translate(${dx}px,${dy}px) scale(${s}) rotate(-3deg)` }, { transform: `translate(${dx * .62 - 26}px,${dy * .55}px) scale(${s + (1 - s) * .34}) rotate(-9deg)`, offset: .45 }, { transform: 'none' }], 560, { easing: 'cubic-bezier(.45,.05,.25,1)' }), new Promise(r => { atla = r; })]); if (gec()) return true;
    for (let f = 1; f < 12; f++) { I.style.backgroundPosition = (f % 4) * 100 / 3 + '% ' + (f / 4 | 0) * 50 + '%'; if (f === 6) { nur.classList.remove('on'); void nur.offsetWidth; nur.classList.add('on'); } await dur(40); if (gec()) return true; }
    const a = goster(); can(a, { opacity: [0, 1], transform: ['scale(.72)', 'scale(1)'] }, 420); can(T, { opacity: [1, 0], transform: ['none', 'scale(1.25)'] }, 320); return true;
  }
  function kapat(tarihten) { if (!acik) return; acik = false; no++; R.classList.remove('kk-on'); kap.dataset.e = ''; kap.querySelector('.kk-ac').innerHTML = ''; if (gecmis && !tarihten) { gecmis = false; yut++; try { history.back(); } catch (h) { yut--; } } gecmis = false; D().perde(false); if (window.__sade) window.__sade.yenile(); }
  function tikla(ev) {
    ev.stopPropagation(); const b = ev.target.closest('button'); if (!b) { if (kap.dataset.e !== 'ac') { no++; kap.querySelectorAll('.kk-kt').forEach(x => { x.getAnimations().forEach(a => a.cancel()); x.style.opacity = 0; }); goster(); } return; }   // açılış sırasında dokunmak sahneyi atlar
    const k = b.dataset.k; if (k === 'kapat') return kapat(); if (k === 'emsile') return window.__kitap.ac(1);
    const Y = window.__yol, is = k === 'bugun' ? { tekrar: () => $('#lt-go').click(), zayif: () => startWeakSigaQuiz(), yol: () => Y.play(B.n), quiz: () => window.__calis.ac('quiz') }[B.k] : () => window.__calis.ac(k); kapat(1); if (is) is(); if (k === 'yeni') { const ov = $('#yf-ov'); if (ov) { const g = new MutationObserver(() => { if (ov.isConnected) return; g.disconnect(); setTimeout(() => { if (!acik && !$('#quiz-screen:not(.hidden)') && D().ekran() === 'prof') ac(1); }, 120); }); g.observe(document.body, { childList: true }); } }   // geçmişte geri gidilmez: yeni açılan ekranı kapatırdı
  }
  document.addEventListener('click', ev => { if (ev.target.closest && ev.target.closest('#kk-dk')) { ev.stopPropagation(); ac(); } }, true);
  window.__kk = { kusak, menude, ac: k => { if (!var_()) return false; ac(k); return true; }, kapat, yut: () => { yut++; }, acik: () => acik, var: () => !!var_(), sayfa: () => { if (acik && kap.dataset.e === 'ac') goster(); } };
})();
/* Arama: ana menüde kahramanın başına dokununca açılır. Bölümleri, oyunları ve fiilleri bulur;
   çekim ve sîga araması uygulamanın kendi Arama ekranındadır (yazılan söz oraya taşınır). */
(function () {
  const $ = s => document.querySelector(s), D = () => window.__dunya, e = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';'), oku = () => { try { return +localStorage.getItem('siga_ara_ipucu') || 0; } catch (h) { return 0; } };
  let kap = null, gecmis = false, yut = 0, goz = null;
  const sade = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[âîûı]/g, c => ({ â: 'a', î: 'i', û: 'u', ı: 'i' })[c]).replace(/[\u064B-\u065F\u0670\u0640\s'’-]/g, '').replace(/[أإآٱ]/g, 'ا');
  const b = (k, f) => Object.assign(f, { k }), c = k => b(k, () => window.__calis.ac(k)), m = k => b(k, () => window.__menu.ac(k)), d = k => b(k, () => D().git(k));
  const acik = () => L.filter(x => !(x[3].k && window.__kapali && window.__kapali(x[3].k)));
  // [ad, tür, ek arama sözleri, açan]
  const L = [['Quiz Kur', 'Çalışma', 'soru test sınav', c('quiz')], ['Muhtelife', 'Çalışma', 'emsile', c('muh')], ['Tablolar', 'Çalışma', 'çekim tablosu muttaride pdf', c('tab')], ['Gramer', 'Çalışma', 'konu anlatımı kural', c('gram')], ['Emsile Kitabı', 'Çalışma', 'defter', () => window.__kitap.ac()], ['Ayet ve Hadis', 'Çalışma', 'kuran', c('ayet')], ['Fiil Çarkı', 'Çalışma', 'yeni fiiller çark', c('yeni')], ['Analiz', 'Çalışma', 'ilerleme zayıf yanlış tekrar', c('analiz')], ['Kök ve Sîga Arama', 'Çalışma', 'sözlük kelime', c('ara')],
    ['Eşleştirme', 'Oyun', 'kart', c('esl')], ['Tablo Doldur', 'Oyun', 'boşluk', c('doldur')], ['3 Canlı', 'Oyun', 'üç can hayatta kal', c('can')], ['Sancak Fethi', 'Oyun', 'kale harita fetih', m('fetih')], ['Büyük Kaçış', 'Oyun', 'robot koşu', m('kacis')], ['Düello', 'Oyun', 'meydan okuma yarış', m('duello')], ['Canlı oda', 'Oyun', 'sınıf takım oda katıl', m('oda')],
    ['Yolculuk', 'Bölüm', 'harita durak yol', d('yol')], ['Oyun', 'Bölüm', 'oyunlar', d('oyun')], ['Market', 'Bölüm', 'dirhem eşya dünya satın al', m('market')], ['Sıralama', 'Bölüm', 'puan liderlik tablosu', m('sira')], ['Rütbeler', 'Bölüm', 'rütbe madalya ödül sandık', m('rutbe')], ['Görüş bildir', 'Bölüm', 'fikir öneri hata mesaj', m('gorus')], ['Fikir verenler', 'Bölüm', 'katkı', m('fikir')], ['Kahramanı değiştir', 'Bölüm', 'karakter avatar', d('kah')], ['Grafik ayarı', 'Bölüm', 'kalite yavaş kasma', m('grafik')]];
  function sonuc(q) {
    const s = sade(q), ar = /[\u0600-\u06FF]/.test(q), uy = x => sade(x).includes(s);
    if (!s) return ['Quiz Kur', 'Tablolar', 'Gramer', 'Sancak Fethi', 'Sıralama', 'Market'].map(a => acik().find(x => x[0] === a)).filter(Boolean);
    const bas = x => sade(x[0]).startsWith(s) ? 0 : uy(x[0]) ? 1 : 2, B = acik().filter(x => uy(x[0]) || (s.length > 1 && x[2].split(' ').some(k => sade(k).startsWith(s)))).sort((a, b) => bas(a) - bas(b));
    const F = Object.values(window.VERBS || {}).filter(v => uy(v.name) || uy(v.sub) || (ar && uy(v.arRoot))).slice(0, 6).map(v => [v.name + ', ' + v.sub, 'Fiil', '', () => ara(v.arRoot), v.arRoot]);
    return B.concat(F, [['“' + q.trim() + '” çekimlerde ara', 'Sîga ve kelime', '', () => ara(q.trim())]]).filter(x => !(window.__kapali && window.__kapali('ara') && (x[1] === 'Fiil' || x[1] === 'Sîga ve kelime')));
  }
  function ara(q) { const i = $('#quick-search-input'); if (i) i.value = q; window.__calis.ac('ara'); }
  let S = [];
  function ciz() {
    S = sonuc(kap.querySelector('input').value); kap.querySelector('ul').innerHTML = S.map((x, i) => '<li><button type="button" data-i="' + i + '"><b>' + e(x[0]) + '</b><small>' + x[1] + '</small>' + (x[4] ? '<span dir="rtl" class="arabic-text">' + e(x[4]) + '</span>' : '') + '</button></li>').join('');
  }
  function ac() {
    if (kap) return; kap = document.createElement('div'); kap.id = 'ara-ov'; kap.setAttribute('role', 'dialog'); kap.setAttribute('aria-label', 'Arama');
    kap.innerHTML = '<div class="ara-k"><div class="ara-u"><input type="search" dir="auto" autocomplete="off" enterkeyhint="search" aria-label="Arama" placeholder="Ne arıyorsun?"><button type="button" data-x aria-label="Aramayı kapat">' + D().ikon('carpi') + '</button></div><ul></ul></div>';
    document.body.append(kap); const i = kap.querySelector('input'); i.oninput = ciz; i.onkeydown = h => { if (h.key === 'Enter' && S.length) sec(0); if (h.key === 'Escape') kapat(); };
    kap.addEventListener('click', h => { h.stopPropagation(); const b = h.target.closest('button'); if (h.target === kap || (b && 'x' in b.dataset)) return kapat(); if (b) sec(+b.dataset.i); });
    ciz(); i.focus(); try { history.pushState({ yol: 1, ara: 1 }, '', location.href); gecmis = true; } catch (h) {}
    const s = $('#ara-bas span'); try { localStorage.setItem('siga_ara_ipucu', oku() + 1); } catch (h) {} if (s && oku() > 3) s.remove();
  }
  // secim: sonuç açılırken geçmişte geri gidilmez, yeni ekranı kapatırdı
  function kapat(secim, tarihten) { if (!kap) return; kap.remove(); kap = null; if (gecmis && !secim && !tarihten) { yut++; try { history.back(); } catch (h) { yut--; } } gecmis = false; }
  function sec(i) { const x = S[i]; if (!x) return; kapat(true); try { x[3](); } catch (h) { console.error(h); } }
  addEventListener('popstate', () => { if (yut) { yut--; return; } if (kap) kapat(false, true); }, true);
  // başın yeri: portre kutuya sığdırılır (sol alta yaslı); yatay merkez dünyaya göre
  const X = { bozkir: .643, sefer: .54 };
  function menude() {
    const kim = $('#d-prof .d-kim'), k = kim && kim.querySelector('.d-kis'); if (!k || !k.firstElementChild) return; const b = document.createElement('button'); b.type = 'button'; b.id = 'ara-bas'; b.setAttribute('aria-label', 'Arama'); b.innerHTML = oku() < 4 ? '<span>Ara</span>' : ''; k.after(b); b.onclick = h => { h.stopPropagation(); ac(); };
    const koy = () => { const q = k.firstElementChild, w0 = q.offsetWidth, h0 = q.offsetHeight; if (!w0) return; const w = Math.min(w0, h0 * 5 / 6), h = w * 1.2; b.style.cssText = 'left:' + (k.offsetLeft + q.offsetLeft + w * (X[D().tema()] || .56)) + 'px;top:' + (k.offsetTop + q.offsetTop + h0 - h + h * .2) + 'px;width:' + Math.max(48, w * .26) + 'px;height:' + Math.max(48, h * .26) + 'px'; };
    if (goz) goz.disconnect(); goz = new ResizeObserver(koy); goz.observe(kim); koy();
  }
  window.__ara = { menude, ac, kapat: () => kapat() };
})();
