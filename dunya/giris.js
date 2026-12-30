/* Grafik kalitesi: düşük, orta, yüksek, çok yüksek. Sahne, oyun çizimi, resimler ve arayüz süsleri aynı ayara bakar. */
(function () {
  const KEY = 'siga_grafik_v1', R = document.documentElement, AD = ['Düşük', 'Orta', 'Yüksek', 'Çok yüksek'];
  // cs: sahnenin çözünürlük tavanı, ara: iki çizim arası ms, tz: tanecik oranı, ts: tanecik tuvali, ks: Büyük Kaçış tuvali, kf: konfeti oranı
  const V = [{ cs: .75, ara: 46, tz: 0, ts: 1, ks: 1, kf: .35 }, { cs: 1.1, ara: 28, tz: .45, ts: 1, ks: 1, kf: .7 }, { cs: 1.75, ara: 16, tz: 1, ts: 1, ks: 1.5, kf: 1 }, { cs: 3, ara: 14, tz: 1.8, ts: 2, ks: 3, kf: 1.6 }];
  let k = 2, secili = false; try { const s = localStorage.getItem(KEY); if (s !== null && V[+s]) { k = +s; secili = true; } } catch (e) {} if (!secili && navigator.deviceMemory && navigator.deviceMemory <= 4) k = 1;
  const uygula = () => { for (let i = 0; i < 4; i++) R.classList.toggle('gk-' + i, i === k); window.__gk = secili ? k : null; if (window.__kvKarar) window.__kvKarar(); };
  const svg = (w, h, s) => 'url("data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${s}</svg>`) + '")';
  const G = window.__kalite = {
    AD, get k() { return k; }, get v() { return V[k]; }, get secili() { return secili; },
    sec(n) { if (!V[n]) return; const ayni = n === k; k = n; secili = true; try { localStorage.setItem(KEY, n); } catch (e) {} uygula(); dugme(); if (!ayni && window.__dunya) window.__dunya.tazele(); },
    // dünya resimlerinin seviyeye uygun dosyası
    img(a) { const m = /^(kok|kale|rasat|endulus|kalyon|sefer|bozkir)(-off)?$/.test(a), u = k === 0 && (m || a.startsWith('tur-')) ? 'k0/' : k === 3 && (m || /^oy-/.test(a)) ? 'k3/' : ''; return 'dunya/img/' + u + a + '.webp'; },
    // Çok yüksek: resmin gerçekçi kopyası (dunya/ultra/) inince eskisinin yerine geçer; inmezse eski resim kalır
    ultra(el, yol, sonra) { if (k !== 3) return; const eski = el.getAttribute('src'), t = new Image(); t.onload = () => { if (k !== 3 || el.getAttribute('src') !== eski) return; el.src = t.src; if (sonra) sonra(); }; t.src = 'dunya/ultra/' + yol; },
    // düşük: çerçeve ve düğme düz çizilir, resim kullanılmaz
    cerceve: t => k ? '' : svg(360, 360, `<rect x="6" y="6" width="348" height="348" rx="34" fill="${t.zem[1]}"/><rect x="14" y="14" width="332" height="332" rx="28" fill="none" stroke="${t.b}" stroke-width="7"/>`),
    dugme: t => k ? '' : svg(510, 150, `<rect x="8" y="8" width="494" height="134" rx="26" fill="${t.b}"/><rect x="16" y="14" width="478" height="112" rx="20" fill="${t.v}"/>`)
  };
  uygula();
  // ⋮ menüsündeki düğme: ana ekranlarda sayfayı açar, oyun sürerken bir sonraki seviyeye geçer
  function dugme() {
    const p = document.getElementById('app-menu-pop'), a = document.getElementById('app-menu-anim'); if (!p || !a) return; let b = document.getElementById('app-menu-grafik');
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'app-menu-grafik'; b.style.cssText = a.style.cssText; a.after(b); b.onclick = () => { if (R.classList.contains('sade-ana')) { p.classList.add('hidden'); window.__menu.ac('grafik'); } else G.sec((k + 1) % 4); }; }
    const s = '🖥️ Grafik: ' + AD[k]; if (b.textContent !== s) b.textContent = s;
  }
  let n = 0; const bekle = setInterval(() => { dugme(); if (document.getElementById('app-menu-grafik') || ++n > 60) clearInterval(bekle); }, 250);
  addEventListener('load', () => { if (window.__cel && !window.__cel.gk) { const f = window.__cel.confetti; window.__cel.confetti = (n, fx) => f(Math.round((n || 90) * V[k].kf), fx); window.__cel.gk = 1; } });
})();
/* Giriş kapısı: üye kaydı, üye girişi ve yönetici girişi ekranlarının dünya görünümü.
   Kayıt ve giriş kuralları index.html içindeki gateRegister/gateLogin/gateAdmin işlevlerindedir; burası aynı düğme ve kutuları yeni yerlerine taşır.
   Kapıdaki dört haneli kilit, yazılan kodun rakamlarını gösterir. */
(function () {
  const D = ['kok', 'kale', 'rasat', 'endulus', 'kalyon', 'sefer', 'bozkir'];
  const dunya = () => { let k = ''; try { k = localStorage.getItem('siga_dunya_v1') || ''; } catch (e) {} return D.includes(k) ? k : 'kok'; };
  const sakin = () => document.documentElement.classList.contains('anim-calm') || matchMedia('(prefers-reduced-motion:reduce)').matches;
  const I = { anahtar: 'M14.5 9.5a4.5 4.5 0 1 0-4.2 4.5l1.7 1.7h2v2h2v2.3h4V17l-5.6-5.6a4.5 4.5 0 0 0 .1-1.9zM8.6 8.6h.01', tuy: 'M20 4c-7 0-12 4-13 12l-3 4M7 16c6 0 10-3 11-7M10 12l4 .5', kopya: 'M9 9h11v11H9zM5 15H4V4h11v1', zar: 'M4 4h16v16H4zM8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01', geri: 'M15 5l-7 7 7 7', kalkan: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4', ileri: 'M9 5l7 7-7 7' };
  const ik = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
  const BAS = /^[^\p{L}\d“"]+/u;   // cümle başındaki emoji
  // --- kapı resmi: ekranlar arasında aynı düğüm kalır, böylece kamera kilide doğru akar
  let kapi = null, kd = '', konum = 'ana', g = null, acildi = 0;
  const HX = [.4051, .4658, .5265, .5872], ORAN = 780 / 900;
  function kapiKur() {
    const k = dunya(), u = k + (window.__kalite.k === 3 ? 3 : ''); if (kapi && kd === u) return kapi; kd = u;
    kapi = document.createElement('section'); kapi.className = 'gr-bg'; kapi.setAttribute('aria-hidden', 'true');
    const s = '<i></i>' + [...'0123456789'].map(x => `<i>${x}</i>`).join('');
    kapi.innerHTML = `<section class="gr-kp"><img src="dunya/giris/kapi-${k}.webp" alt=""><img class="ac" src="dunya/giris/kapi-${k}-ac.webp" alt=""><img class="kl" src="dunya/giris/kilit-${k}.webp" alt="">${HX.map(x => `<b style="left:${x * 100}%"><u>${s}</u></b>`).join('')}<s style="background-image:url(dunya/img/tur-${k}.webp)"></s></section>`;
    // gerçekçi kapıda kilit zaten keskin: eski kilit yaması üstüne konmaz
    const [kp, ac] = kapi.querySelectorAll('img'); window.__kalite.ultra(kp, `giris/kapi-${k}.webp`, () => kp.parentNode.classList.add('u')); window.__kalite.ultra(ac, `giris/kapi-${k}-ac.webp`); const kl = kapi.querySelector('img.kl'); window.__kalite.ultra(kl, `giris/kilit-${k}.webp`, () => kl.classList.add('u'));
    return kapi;
  }
  const hane = v => { if (kapi) kapi.querySelectorAll('b u').forEach((u, i) => { const c = v[i]; u.style.transform = `translateY(${-(c === undefined || c === ' ' ? 0 : +c + 1) * 100 / 11}%)`; }); };
  const son4 = t => { const m = String(t || '').replace(/\D/g, '').slice(0, 4); return m.padEnd(4, ' '); };
  function yer() {
    if (!g || !g.isConnected || !kapi) return; const vv = window.visualViewport, H = Math.round(vv ? vv.height : innerHeight), W = innerWidth, k = kapi.firstElementChild;
    g.style.height = H + 'px'; g.style.top = Math.round(vv ? vv.offsetTop : 0) + 'px';
    const gen = W >= 820 && W > H * 1.15, kb = !gen && H < 520; g.classList.toggle('gen', gen); g.classList.toggle('kb', kb);
    const tam = Math.max(H, gen ? 0 : 600), h = gen ? H * 1.16 : Math.max(tam * .84, W / ORAN), w = h * ORAN; k.style.width = w + 'px'; k.style.height = h + 'px';
    const ox = gen ? W * .34 : W / 2; let z = 1, x = ox - w * .4965, y = gen ? -H * .1 : 0;
    if (konum === 'kilit') { z = (gen ? Math.min(W * .25, 380) : kb ? Math.min(W * .4, H * .62) : Math.min(W * .66, H * .36)) / (w * .285); x = ox - w * .4965 * z; y = (gen ? H * .5 : kb ? H * .15 : H * .155) - h * .596 * z; }
    if (konum === 'ac') { z = gen ? 1.5 : 1.35; x = ox - w * .4965 * z; y = H * .5 - h * .52 * z; }
    k.style.transform = `translate(${x}px,${y}px) scale(${z})`;
  }
  const izle = (el, f) => { f(); new MutationObserver(f).observe(el, { childList: true, characterData: true, subtree: true }); };
  const sade = el => izle(el, () => { const t = el.textContent, y = t.replace(BAS, ''); if (/^✅/.test(t)) el.dataset.ok = 1; else if (t !== y || !/^(Kod müsait)/.test(t)) delete el.dataset.ok; if (/^(☁️|Müsaitlik)/.test(t)) el.dataset.bk = 1; else if (!/^Buluttaki/.test(t)) delete el.dataset.bk; if (y !== t) el.textContent = y; });
  // --- ekranlar
  window.__giris = kapiEl => {
    g = kapiEl; const eski = g.firstElementChild, q = s => eski.querySelector(s), al = (s, cls, ic) => { const e = q(s); if (!e) return document.createComment(''); e.removeAttribute('style'); if (cls) e.className = cls; if (ic) e.innerHTML = ic; return e; };
    const metin = eski.textContent, e = q('#g-new') ? 'ana' : q('#g-code-ed') ? 'kayit' : q('#g-code-in') ? 'kod' : q('#g-retry') ? 'hata' : /Yönetici girişi/.test(metin) ? 'yon' : 'bekle';
    const s = document.createElement('section'); s.className = 'gr-k'; const koy = (...a) => s.append(...a), ek = h => { const t = document.createElement('template'); t.innerHTML = h; s.append(t.content); };
    const keep = q('#g-keep'), acik = () => { if (!keep) return ''; const l = keep.closest('label'); l.removeAttribute('style'); keep.removeAttribute('style'); l.className = 'gr-on'; return l; };
    const geri = () => al('#g-back', 'gr-gr', ik('geri') + '<span>Geri</span>');
    const kose = { id: '', el: null };
    if (e === 'ana') {
      const uy = q('[role=alert]'); ek('<h1 class="gr-ad">Sîga <span>Avı</span></h1><p class="gr-alt">Arapça Sarf Platformu</p><section class="gr-bos"></section>');
      if (uy) { uy.removeAttribute('style'); uy.className = 'gr-uy'; uy.textContent = uy.textContent.replace(BAS, ''); koy(uy); }
      koy(al('#g-new', 'gr-b', ik('tuy') + '<span><b>Üye kaydı</b><small>İlk kez giriyorum, bana kod ver</small></span>'), al('#g-member', 'gr-b iki', ik('anahtar') + '<span><b>Üye girişi</b><small>Kodum var</small></span>'), al('#g-admin', 'gr-l', ik('kalkan') + '<span>Yönetici girişi</span>'));
    }
    if (e === 'kayit') {
      const p = document.createElement('section'); p.className = 'gr-p'; s.dataset.adim = 1; const kod = al('#g-code-ed'), ms = al('#g-code-msg', 'gr-m'), ad = al('#g-name'), am = al('#g-name-msg', 'gr-m'), ok = q('#g-ok'), ol = ok.closest('label'); ol.removeAttribute('style'); ok.removeAttribute('style'); ol.className = 'gr-on buyuk';
      const h = (c, x) => { const d = document.createElement('section'); d.className = c; if (x) d.innerHTML = x; return d; }, a1 = h('gr-a a1'), a2 = h('gr-a a2'), ikili = h('gr-iki'), ile = document.createElement('button'); kod.className = 'gr-kod'; ad.className = 'gr-i'; ile.type = 'button'; ile.className = 'gr-b'; ile.id = 'g-ileri'; ile.textContent = 'Devam et'; ile.disabled = true;
      ikili.append(al('#g-copy', 'gr-k2', ik('kopya') + '<span>Kopyala</span>'), al('#g-dice', 'gr-k2', ik('zar') + '<span>Başka öner</span>'));
      a1.innerHTML = '<h2>Kapının şifresi bu kod</h2><label class="gr-et" for="g-code-ed">İstersen değiştir: 2 kelime ve 4 rakam</label>'; a1.append(kod, ms, ikili);
      a1.append(h('gr-uy', '<b>Bu kodu unutma!</b> Her girişte sorulur, kod olmadan ilerlemene ulaşamazsın. Defterine yaz ya da fotoğrafını çek. Kimseyle paylaşma, kolay tahmin edilen bir kod seçme.'), ol, ile);
      a2.innerHTML = '<h2>Adını yaz</h2><p class="gr-kc"></p><label class="gr-et" for="g-name">Gerçek adın ve soyadın</label>'; a2.append(ad, am);
      const go = al('#g-go', 'gr-b', 'Kaydı bitir'); a2.append(h('gr-uy', '<b>Gerçek adını ve soyadını yaz.</b> Başka bir ad kullandığın anlaşılırsa kayıtların silinir. Diğer öğrenciler adını sıralamada ve aktif kişiler listesinde görür.'), acik(), go);
      p.append(a1, a2); const gb = geri(), g2 = document.createElement('button'); g2.type = 'button'; g2.id = 'g-geri1'; g2.className = 'gr-gr'; g2.innerHTML = ik('geri') + '<span>Koda dön</span>'; s.append(gb, g2, h('gr-bos'), p);
      const bak = () => { ile.disabled = !(ok.checked && ms.dataset.ok); hane(son4(kod.value)); }; sade(ms); izle(ms, bak); ok.addEventListener('change', bak); kod.addEventListener('input', () => { delete ms.dataset.ok; bak(); }); const bos = () => { am.style.visibility = ad.value.trim() ? '' : 'hidden'; }; ad.addEventListener('input', bos); bos();
      const adim = n => { s.dataset.adim = n; if (n === 2) { { const k = kod.value.trim().toLocaleUpperCase('en'); a2.querySelector('.gr-kc').textContent = window.__sigaCode && window.__sigaCode.norm ? window.__sigaCode.norm(k).replace(/-+/g, '-') : k; } if (innerWidth >= 820) ad.focus(); } else ok.focus({ preventScroll: true }); };
      ile.onclick = () => adim(2); g2.onclick = () => adim(1); ad.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ad.blur(); if (!go.disabled) go.click(); } });
    }
    if (e === 'kod') {
      const p = document.createElement('section'), cur = q('#g-cur'), i = al('#g-code-in', 'gr-kod'), er = al('#g-err', 'gr-m'); p.className = 'gr-p'; p.innerHTML = '<h2>Kodunu yaz, kapı açılsın</h2>'; er.setAttribute('role', 'alert');
      if (cur) { const c = cur.querySelector('span').textContent; p.append(al('#g-cur', 'gr-dv', `<span><small>Bu cihazdaki kod</small><b></b></span><em>Devam et</em>`)); cur.querySelector('b').textContent = c; p.insertAdjacentHTML('beforeend', '<label class="gr-et" for="g-code-in">Başka bir kodla gir</label>'); } else p.insertAdjacentHTML('beforeend', '<label class="gr-et" for="g-code-in">Örnek: KALEM-ILIM-4827</label>');
      p.append(i, er, acik(), al('#g-go', 'gr-b', 'Giriş yap')); koy(geri()); ek('<section class="gr-bos"></section>'); koy(p); sade(er); hane('    '); i.addEventListener('input', () => { hane(son4(i.value)); if (!er.dataset.bk) er.textContent = ''; });
    }
    if (e === 'yon') {
      const p = document.createElement('section'); p.className = 'gr-p'; p.innerHTML = `<section class="gr-mh">${ik('kalkan')}</section><h2>Yönetici girişi</h2><p>Yönetici Google hesabınla gir. Öğrenciler buradan girmez, onların girişi kodladır.</p>`;
      const gb = q('#g-google'); if (gb) { gb.removeAttribute('style'); gb.className = 'gr-go'; p.append(gb); } else p.insertAdjacentHTML('beforeend', '<p class="gr-uy">Google istemci kimliği (Web client ID) tanımlı değil.</p>');
      const er = al('#g-err', 'gr-m'); er.setAttribute('role', 'alert'); p.append(er, acik()); koy(geri()); ek('<section class="gr-bos"></section>'); koy(p); hane('    ');
    }
    if (e === 'hata') { const p = document.createElement('section'); p.className = 'gr-p'; p.innerHTML = '<h2>Kapı açılmadı</h2><p>Ayarlar alınamadı. İnternet bağlantını kontrol edip tekrar dene.</p>'; p.append(al('#g-retry', 'gr-b', 'Tekrar dene')); koy(geri()); ek('<section class="gr-bos"></section>'); koy(p); }
    if (e === 'bekle') ek('<p class="gr-bk" role="status">Kapı açılıyor…</p>');
    eski.remove(); const ilk = !kapi || !g.contains(kapi) && !kapi.isConnected && !kapi.dataset.v, K = kapiKur(); K.dataset.v = 1; g.classList.add('gr'); g.dataset.e = e;
    const once = konum; konum = e === 'ana' ? 'ana' : e === 'bekle' ? 'ac' : 'kilit';
    // yeniden eklenen düğümde geçiş çalışsın diye önce eski yer, sonra yeni yer yazılır
    g.append(K, s); K.classList.toggle('dur', true); if (!ilk) { const yeni = konum; konum = once; yer(); konum = yeni; K.getBoundingClientRect(); } else yer(); K.classList.toggle('dur', ilk || sakin());
    K.classList.toggle('ac', false); yer(); if (ilk) { K.getBoundingClientRect(); K.classList.toggle('dur', sakin()); }
    if (e === 'ana') hane('1234'); if (e === 'bekle') { acildi = performance.now(); requestAnimationFrame(() => K.classList.add('ac')); }
  };
  // onay sorusu: pano yerine aynı çerçevede açılır
  window.__girisSor = t => new Promise(r => {
    const p = g && g.querySelector('.gr-p'); if (!p) return r(confirm(t)); const o = document.createElement('section'); o.className = 'gr-p gr-sr'; o.setAttribute('role', 'alertdialog'); const m = String(t).split(/\n+/).map(x => x.replace(BAS, '').trim()).filter(Boolean);
    m.forEach((x, i) => { const e = document.createElement('p'); e.textContent = x; if (i === m.length - 1) e.className = 'son'; o.append(e); }); const b = (y, c, v) => { const e = document.createElement('button'); e.type = 'button'; e.className = c; e.textContent = y; e.onclick = () => { o.remove(); p.style.display = ''; r(v); }; o.append(e); return e; };
    const ev = b('Evet', 'gr-b', true); b('Vazgeç', 'gr-k2', false); p.style.display = 'none'; p.after(o); ev.focus({ preventScroll: true });
  });
  // kod kabul edilince sayfa yenilenmeden önce kapının açılışı görünsün
  window.__girisAc = () => new Promise(r => setTimeout(r, sakin() ? 0 : Math.max(0, 1250 - (performance.now() - acildi))));
  addEventListener('resize', yer); if (window.visualViewport) { visualViewport.addEventListener('resize', yer); visualViewport.addEventListener('scroll', yer); }
})();
