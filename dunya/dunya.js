/* Dünyalar: sahne, kahraman ve harita. Veri, soru, puan ve ilerleme uygulamanın kendi kodundan gelir. */
(function () {
  // zorunlu parçalardan biri inmediyse dünya katmanı hiç başlamaz, asıl uygulama çalışmayı sürdürür
  if (!window.__kalite || !window.__Sahne || !window.__NOKTA || !window.__kusam) { console.error('Dünya katmanı eksik dosya yüzünden başlamadı'); window.basla_dunya = () => {}; const yok = () => {}, bos = () => ''; window.__dunya = { yok: true, acik: () => false, ekran: bos, tema: bos, ikon: bos, git: yok, durum: yok, kip: yok, geri: yok, gec: yok, tazele: yok, perde: yok }; return; }
  const $ = i => document.getElementById(i), G = window.__kalite, R = document.documentElement, S = window.__Sahne, NOK = window.__NOKTA, KEY = 'siga_dunya_v1';
  const yazi = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  const sakin = () => { try { const m = localStorage.getItem('siga_anim_v1'); if (m === 'calm' || m === 'full') return m === 'calm'; } catch (e) {} return matchMedia('(prefers-reduced-motion:reduce)').matches; }, bekle = ms => new Promise(r => setTimeout(r, ms)), bildir = m => { if (typeof showToast === 'function') showToast(m); };
  const T = {
    kok: { ad: 'Ağaç', kad: 'Orman kılavuzu', kyz: 'Yolu bilen, feneri taşıyan.', v: '#ffd27a', b: '#cf9428', bf: '#241500', p: 'rgba(17,30,20,.8)', k: 'rgba(255,224,150,.32)', s: '#d8d5b8', zem: ['#101a13', '#18261b', '#22342a'], toz: 'yaprak', sis: [1, .86, .62], sisG: .42 },
    kale: { ad: 'Sur', kad: 'Sur muhafızı', kyz: 'Kuleleri aşıp kaleye çıkar.', v: '#ffb765', b: '#d4712a', bf: '#241500', p: 'rgba(35,16,16,.82)', k: 'rgba(255,170,110,.34)', s: '#e2cbbd', zem: ['#1a0f0f', '#281818', '#372222'], toz: 'kor', sis: [.95, .55, .36], sisG: .36 },
    rasat: { ad: 'Rasathane', kad: 'Müneccim çırağı', kyz: 'Yıldızları ve sîgaları sayar.', v: '#a5e4ff', b: '#4aa3d8', bf: '#04202f', p: 'rgba(10,20,42,.82)', k: 'rgba(150,210,255,.32)', s: '#c0d2e8', zem: ['#0a1226', '#121e3a', '#1b2a4d'], toz: 'kar', sis: [.62, .78, .98], sisG: .4 },
    endulus: { ad: 'Endülüs', kad: 'Saray talebesi', kyz: 'Çinili avludan divana yürür.', v: '#ffd894', b: '#d59a3c', bf: '#241500', p: 'rgba(18,30,48,.82)', k: 'rgba(255,220,160,.36)', s: '#dfd8c8', zem: ['#111a2a', '#1a2639', '#25344b'], toz: 'isilti', sis: [1, .86, .66], sisG: .2 },
    kalyon: { ad: 'Kalyon', kad: 'Kalyon levendi', kyz: 'Fenerden fenere yol alır.', v: '#ffc978', b: '#d18a35', bf: '#241500', p: 'rgba(6,28,38,.82)', k: 'rgba(160,220,225,.32)', s: '#c2dadb', zem: ['#08191f', '#0f272f', '#183740'], toz: 'isilti', sis: [.55, .82, .86], sisG: .5 },
    sefer: { ad: 'Sefer', kad: 'Yeniçeri', kyz: 'Savaş meydanını aşıp surlara çıkar.', v: '#ffd08a', b: '#c98a2e', bf: '#2a0a08', p: 'rgba(40,16,14,.84)', k: 'rgba(255,190,120,.34)', s: '#e6d2bb', zem: ['#1c1010', '#2a1917', '#3a2521'], toz: 'kor', sis: [.86, .72, .56], sisG: .5 },
    bozkir: { ad: 'Bozkır', kad: 'Selçuklu askeri', kyz: 'Kartalın izinde kervansaraya varır.', v: '#8ff0e4', b: '#1fa39b', bf: '#04211f', p: 'rgba(9,36,38,.84)', k: 'rgba(143,240,228,.32)', s: '#cfe0d6', zem: ['#0a1f20', '#12302f', '#1c4341'], toz: 'isilti', sis: [1, .9, .7], sisG: .28 }
  };
  const IZ = {
    ana: 'M5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', yol: 'M9 4L3 7v13l6-3 6 3 6-3V4l-6 3zM9 4v13M15 7v13', oyun: 'M7 8h10a5 5 0 0 1 5 6l-1 3a2.5 2.5 0 0 1-4 1l-2-2H9l-2 2a2.5 2.5 0 0 1-4-1l-1-3a5 5 0 0 1 5-6zM7 11v3M5.5 12.5h3M16 12h.01',
    mkt: 'M4 9l1-5h14l1 5M5 9v11h14V9M4 9h16M9 20v-6h6v6', fb: 'M4 4h16v12H9l-5 4z', kupa: 'M8 21h8M12 17v4M6 4h12v6a6 6 0 0 1-12 0zM6 6H3c0 4 1 5 4 5M18 6h3c0 4-1 5-4 5', ampul: 'M9 18h6M10 21h4M8 15a6.5 6.5 0 1 1 8 0v1H8z', nisan: 'M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM8 13l-2 8 6-3 6 3-2-8',
    tik: 'M4 13l5 5L20 6', kilit: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', sol: 'M15 5l-7 7 7 7', sag: 'M9 5l7 7-7 7', carpi: 'M6 6l12 12M18 6L6 18', kosu: 'M14 5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM6 11l4-3 3 2 2 3h3M11 9l-2 5 4 3v5M9 14l-2 4H3', kisi: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2 20c1-5 13-5 14 0M19 8v6M16 11h6', gir: 'M14 4h5v16h-5M4 12h11M11 8l4 4-4 4'
  };
  const ik = k => `<svg class="d-iz" viewBox="0 0 24 24" aria-hidden="true"><path d="${IZ[k]}"/></svg>`;
  const YUZ = [1, .9, .82, .74, .66];
  const GV = { kok: 119, kale: 119, rasat: 119, endulus: 119, sefer: 126, bozkir: 122 };   // videodan gelen gerçekçi yürüyüş: 5x4 kare (18 adım, 19. kare duruş), değer ekrandaki boy; diğerleri eski 13'lü şerit
  let tema = '', ekran = 'prof', acik = false, evde = false, fiil = 0, biten = 0, yuruyor = false, kutlama = null, yon = 1, imza = '', W0 = 390, H0 = 700, M = { s: 1, x: 0, y: 0 }, Q = window.__kalite.v.cs, ilk = false;

  // --- yapı
  const kutu = document.createElement('div'); kutu.id = 'dun';
  kutu.innerHTML = `<canvas id="d-toz" aria-hidden="true"></canvas>
<section id="d-prof" class="d-ek" aria-label="Profil"></section>
<section id="d-yol" class="d-ek" aria-label="Yolculuk"><div id="d-dur"></div><div class="d-ust"><div class="d-bas d-cam"><button type="button" id="d-onc" aria-label="Önceki fiil">${ik('sol')}</button><div><b id="d-fad"></b><span id="d-fsy"></span></div><button type="button" id="d-snr" aria-label="Sonraki fiil">${ik('sag')}</button></div><div class="d-kok d-cam" id="d-kok" lang="ar"></div></div></section>
<section id="d-oyun" class="d-ek" aria-label="Oyun"><h2 class="d-baslik">Oyun</h2><div id="d-gunluk"></div><div class="d-oyl">${[['Meydan Oku', 'Bire bir düello'], ['Sancak Fethi', 'Bölgeleri al'], ['Büyük Kaçış', 'Durma, koş'], ['Arkadaş Odası', 'Kodla gir']].map((o, i) => `<button type="button" class="d-cer" data-o="${i}"><span>${o[0]}<small>${o[1]}</small></span></button>`).join('')}</div></section>
<section id="d-kah" class="d-ek" aria-label="Kahraman seç"><p class="d-kus">Kahramanını seç</p><h2 class="d-baslik" id="d-khad"></h2><p id="d-khyz"></p><div id="d-cev"><div id="d-sah"><img id="d-kd" alt=""><div id="d-fig" role="img" aria-label="Kahraman"></div></div><button type="button" class="d-ok" data-y="-1" aria-label="Önceki kahraman">${ik('sol')}</button><button type="button" class="d-ok" data-y="1" aria-label="Sonraki kahraman">${ik('sag')}</button></div><div class="d-sec">${Object.keys(T).map(k => `<button type="button" data-t="${k}"><img src="dunya/img/pro-${k}.webp" alt=""><span>${T[k].ad}</span></button>`).join('')}</div><button type="button" class="d-btn" id="d-tmm">Bununla oyna</button></section>`;
  const tuval = $('d-sahne');
  // tanecik tuvali: yerles() kullanmadan önce hazır olmalı. 2B bağlam alınamazsa tx boş kalır, tanecik çizilmez
  const tv = kutu.querySelector('#d-toz'), tx = tv && tv.getContext('2d'); let tz = [], kiv = [], ts = 1, hz = 1;

  const oku = () => { try { return localStorage.getItem(window.__ogrAnahtar(KEY)) || ''; } catch (e) { return ''; } }, sakla = v => { try { localStorage.setItem(KEY, v); localStorage.setItem(window.__ogrAnahtar(KEY), v); } catch (e) {} };   // ortak anahtar açılış betikleri için son seçimi tutar

  const KS = window.__kusam, sahip = k => KS.sahip(k), kayitli = () => { const k = oku(); return T[k] && sahip(k) ? k : 'kok'; };
  // satın alınmamış dünya yalnız kahraman ekranında denenir; oradan çıkınca kendi dünyasına döner
  const geri = () => { if (acik && tema && !sahip(tema)) giy(kayitli()); };
  let emin = 0;
  function kilitler() {
    kutu.querySelectorAll('.d-sec button').forEach(b => { const a = sahip(b.dataset.t), x = b.querySelector('s'); if (a && x) x.remove(); else if (!a && !x) b.insertAdjacentHTML('beforeend', '<s>' + ik('kilit') + '</s>'); });
    const b = $('d-tmm'), f = KS.fiyat(tema), bal = window.__mkt ? window.__mkt.balance() : 0, nf = n => n.toLocaleString('tr-TR'); if (b && tema) b.textContent = sahip(tema) ? 'Bununla oyna' : emin ? 'Emin misin? ' + nf(f) + ' dirhem gidecek' : bal < f ? nf(f) + ' dirhem, ' + nf(f - bal) + ' eksiğin var' : nf(f) + ' dirhemle aç';
  }
  // --- tema: dünyanın renkleri uygulamanın öbür ekranlarına da geçer
  // renkler dunya.css'teki token bloğundan gelir; burada yalnız öznitelik ve çerçeve resimleri değişir
  const esitle = k => { const t = T[k], ad = n => `url(${new URL(`dunya/img/${n}-${k}.webp`, document.baseURI)})`; R.dataset.dunya = k; R.style.setProperty('--d-pan', G.cerceve(t) || ad('pan')); R.style.setProperty('--d-dug', G.dugme(t) || ad('dug')); };
  async function giy(k) {
    tema = k; KS.kur(k); const t = T[k]; esitle(k);
    if (window.__kovala) window.__kovala.hepsi();
    kutu.querySelectorAll('.d-oyl button').forEach((b, i) => b.style.setProperty('--r', `url(${new URL(G.img('oy-' + k + '-' + ['mey', 'fet', 'kac', 'oda'][i]), document.baseURI)})`)); kutu.querySelectorAll('.d-sec button').forEach(b => b.classList.toggle('on', b.dataset.t === k));
    $('d-khad').textContent = t.kad; $('d-khyz').textContent = t.kyz; $('d-kd').src = 'dunya/giris/kaide-' + k + '.webp'; $('d-fig').setAttribute('aria-label', t.kad); $('d-fig').style.backgroundImage = `url(${G.img('tur-' + k)})`; imza = ''; emin = 0; kilitler(); tozKur();
    try { await S.sec(k, { nok: (NOK[k].l || NOK[k].u).map((p, i) => [...p, YUZ[i]]), sis: t.sis, sisG: t.sisG }); } catch (e) { console.error('Sahne resmi inmedi: ' + k); } if (tema !== k) return; isikKur(); yerles(); cizProf();
  }
  const acikEk = i => { const e = $(i); return !!e && !e.classList.contains('hidden'); };
  function kip(zorla) {
    const v = true; R.classList.toggle('dark', v); if (window.__ui && (R.getAttribute('data-ui') === 'murekkep') !== v) window.__ui.preview(v ? 'murekkep' : null);
  }
  function ac(k) { acik = true; R.classList.add('dun'); kip(); giy(k); uyan(); }

  // --- profil
  function cizProf() {
    if (!acik || !window.__sade) return; const v = window.__sade.veri(), L = typeof getLevelInfo === 'function' ? getLevelInfo(v.puan) : { label: v.rutbe, pct: 0 }, ad = s => String(s || '').replace(/^[^\p{L}]+/u, '');
    const h = `<div class="d-kim"><button type="button" class="d-kis" data-i="kah" aria-label="Kahramanı değiştir">${window.__kk ? window.__kk.kusak(window.__kusam.resim()) : window.__kusam.resim()}</button><div class="d-bil"><button type="button" class="d-para d-cam" data-i="mkt" aria-label="Market"><i></i>${yazi(v.para)}</button><button type="button" class="d-kun d-cer" data-i="prof"><b${(v.ad || '').length > 18 ? ' class="uz"' : ''}>${yazi(v.ad || 'Oyuncu')}${window.__rozetim ? ' ' + window.__rozetim() : ''}</b><span>${yazi(ad(L.label))}</span>${window.__tesvik && window.__tesvik.var() ? '<em class="d-tv">Hafta içi 1,5 kat puan</em>' : ''}<div class="d-cub"><i style="width:${L.pct}%"></i></div><small>${L.next ? yazi(ad(L.next)) + ' için ' + L.remaining + ' puan' : 'En yüksek rütbedesin'}</small></button></div></div>
<div class="d-lev d-cer"><div class="d-say"><div><b>${v.puan}</b><span>Puan</span></div><div><b>${v.quiz}</b><span>Quiz</span></div><div><b>${v.roz.filter(b => b[2]).length}</b><span>Rozet</span></div></div><div class="d-roz">${v.roz.map(b => `<button type="button" data-r="${yazi(b[1])}" class="${b[2] ? 'al' : ''}" title="${yazi(b[1])}" aria-label="${yazi(b[1])}${b[2] ? '' : ' (kilitli)'}"><span>${b[0]}</span></button>`).join('')}</div></div>${window.__gunluk ? window.__gunluk.serit() : ''}
<div class="d-uc"><button type="button" class="d-cer" data-g="0">${ik('kupa')}Sıralama</button><button type="button" class="d-cer" data-g="1">${ik('ampul')}Fikir verenler</button><button type="button" class="d-cer" data-g="2">${ik('nisan')}Rütbe</button></div>`;
    if (h !== imza) { imza = h; $('d-prof').innerHTML = h; if (window.__gunluk) $('d-gunluk').innerHTML = window.__gunluk.serit(); if (window.__kk) window.__kk.menude(); }
  }

  // --- kamera
  const sig = (s, x, y) => { s = Math.max(s, W0 / 500, H0 / 844); return { s, x: Math.min(0, Math.max(W0 - 500 * s, x)), y: Math.min(0, Math.max(H0 - 844 * s, y)) }; };
  function bakis(e, d = Math.min(biten, 4)) {
    if (e === 'yol') return { ...M, bl: 0, dk: 1, uz: 0 };
    if (e === 'prof' || e === 'kah') { const s = M.s * 1.28; return { ...sig(s, W0 / 2 - 262 * s, 0), bl: 0, dk: e === 'kah' ? .95 : .9, uz: .1 }; }
    const p = NOK[tema].u[d], s = M.s * (e === 'dur' ? 1.75 : e === 'soru' ? 2.3 : 1.5); return { ...sig(s, W0 / 2 - p[0] * s, H0 * (e === 'dur' ? .56 : .34) - p[1] * s), bl: e === 'dur' ? 0 : .9, dk: e === 'dur' ? 1 : .74, uz: .16 };
  }
  let ucus = 0;
  function uc(hedef, ms = 900) {
    const c = S.cam, b = { ...c }, t0 = performance.now(), no = ++ucus; if (sakin() || !ms) { Object.assign(c, hedef); return Promise.resolve(); }
    return new Promise(r => { const f = n => { if (no !== ucus) return r(); const t = Math.min(1, (n - t0) / ms), e = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2; for (const k in hedef) c[k] = b[k] + (hedef[k] - b[k]) * e; t < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
  }
  function yerles() {
    if (!tema) return; H0 = innerHeight; const nv = $('aa-nav'), yan = nv && nv.offsetHeight > nv.offsetWidth ? nv.offsetWidth : 0, EN = innerWidth - yan; /* masaüstünde menü solda */ const gen = EN > H0 * .85; W0 = gen ? Math.round(H0 * .62) : EN; const sol = (EN - W0) / 2; R.classList.toggle('dun-gen', gen); R.style.setProperty('--d-gx', sol + 'px'); R.style.setProperty('--d-gw', W0 + 'px'); R.style.setProperty('--d-res', `url(${new URL(G.img(tema), document.baseURI)})`); const nav = $('aa-nav'), alan = H0 - (yan ? 0 : (nav && nav.offsetHeight) || 74), s = Math.max(W0 / 500, H0 / 844, Math.min(W0 / 390, (alan - 8) / 740)); M = { s, x: (W0 - 500 * s) / 2, y: Math.min(0, Math.max(alan - 844 * s, alan - 72 - NOK[tema].d[0][1] * s)) };
    S.boy(W0, H0, Math.min(Q, devicePixelRatio || 1)); ortuIm = ''; if (tx) { ts = Math.min(G.v.ts, devicePixelRatio || 1); tv.width = Math.round(W0 * ts); tv.height = Math.round(H0 * ts); tx.setTransform(ts, 0, 0, ts, 0, 0); } if (!yuruyor) { uc(bakis(evde ? ekran : 'soru'), 0); cizYol(); }
  }

  // --- yolculuk: her fiil bir harita. 1-4 fiilin durakları, 5 sıradaki fiilin kapısı
  const fiiller = () => Object.keys(window.VERBS || {}), duraklar = () => window.__yol ? window.__yol.nodes() : [], ilerleme = () => window.__yol ? window.__yol.state() : {}, dugum = i => duraklar().slice(i * 4, i * 4 + 4);
  const gecti = (p, n) => !!(n && p[n.id] && p[n.id].s >= 1);
  function acikMi(p, i) { const l = duraklar(); return i === 0 || gecti(p, l[i]) || gecti(p, l[i - 1]); }
  const bitenSay = (p, f) => { const d = dugum(f); let n = 0; while (n < 4 && gecti(p, d[n])) n++; return n; };
  const isikKur = () => { for (let i = 0; i < 5; i++) S.isik[i] = i < biten || biten > 3 ? 1 : i === biten ? .3 : 0; S.isik[5] = biten > 3 ? 1 : 0; };
  const nok = i => { const p = NOK[tema].u[i]; return [M.x + p[0] * M.s, M.y + p[1] * M.s]; }, alti = i => { const p = NOK[tema].d[i]; return [M.x + p[0] * M.s, M.y + p[1] * M.s]; };
  function cizYol() {
    if (!window.__yol || !tema) return; const F = fiiller(), V = window.VERBS[F[fiil]] || {}, p = window.__yol.state(), D = dugum(fiil), son = fiil >= F.length - 1, gelinir = acikMi(p, fiil * 4); let h = ''; if (D.length < 4) return;
    for (let i = 0; i < 5; i++) {
      const [x, y] = nok(i), [ax, ay] = alti(i), k = YUZ[i] * M.s, ok = i < biten && i < 4, sim = gelinir && i === biten && !(i === 4 && son && !0), kapi = i === 4;
      const ad = kapi ? (son ? 'Yolun sonu' : 'Sıradaki fiil') : D[i].s.lbl, yl = !kapi && p[D[i].id] ? p[D[i].id].s : 0, lx = Math.max(84, Math.min(W0 - 84, ax));
      h += `<div class="d-isi ${ok ? 'on' : sim ? 'on sim' : ''}" style="left:${x}px;top:${y}px;width:${128 * k}px;height:${62 * k}px"></div>`;
      if (!sim) h += `<div class="d-muh ${ok ? 'ok' : 'ki'}" style="left:${x}px;top:${y - 15 * k}px;width:${38 * k}px;height:${38 * k}px">${ik(ok ? 'tik' : 'kilit')}</div>`;
      if (sim && !(kapi && son)) h += `<button type="button" class="d-btn ${yuruyor ? 'yok' : ''}" id="d-git" data-n="${i}" style="left:${Math.max(98, Math.min(W0 - 98, ax))}px;top:${ay + 3}px"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="var(--d-bf)"/><path d="M12.5 9.5l10 6.5-10 6.5z" fill="var(--d-v)"/></svg><span><small>${kapi ? 'Sıradaki fiil' : ad + ', ' + window.__yol.count(D[i]) + ' soru'}</small><b>${kapi ? yazi((window.VERBS[F[fiil + 1]] || {}).name || 'Devam') : 'Başla'}</b></span></button>`;
      else h += `<button type="button" class="d-eti ${ok || sim ? 'ok' : ''}" data-n="${i}" style="left:${lx}px;top:${ay + 4}px">${ad}${ok ? '<em>' + [1, 2, 3].map(q => yl >= q ? '⭐' : '<u>⭐</u>').join('') + '</em>' : ''}</button>`;
    }
    const i = Math.min(biten, 4), k = YUZ[i] * M.s, gm = tema === 'kalyon', gv = GV[tema], yh = (gm ? 128 : gv || 134) * k; if (gelinir) h += gm ? `<img id="d-yur" alt="Kalyon" src="dunya/img/kisi-kalyon.webp" style="height:${yh}px;width:${yh * .9}px">` : `<div id="d-yur" role="img" aria-label="Kahraman" style="height:${yh}px;width:${yh * (gv ? 360 / 380 : 200 / 212)}px;background-image:url(dunya/img/yur-${tema}.webp);${gv ? 'background-size:500% 400%;background-position:75% 100%' : 'background-position:100% 0'}"></div>`;
    $('d-dur').innerHTML = h; $('d-fad').textContent = V.name || F[fiil]; $('d-fsy').textContent = `${fiil + 1}. fiil, ${biten} / 4`; $('d-kok').textContent = V.arRoot || ''; $('d-onc').disabled = !fiil; $('d-snr').disabled = son; if (!yuruyor) { yon = bakar(i); koy(...yer(i), 1); }
  }
  const bakar = i => { const u = NOK[tema].u; return (i < 4 ? u[i + 1][0] : 250) > u[i][0] ? 1 : -1; };   // karakter hep sıradaki durağa, son durakta kapıya bakar
  const yer = i => { const [x, y] = nok(i); return [x, y + 4 * M.s]; };
  function koy(x, y, olc, kare = GV[tema] ? 18 : 12) { const e = $('d-yur'); if (!e) return; const h = parseFloat(e.style.height), w = parseFloat(e.style.width), g = tema === 'kalyon'; e.style.transform = `translate3d(${x - w * (g ? .47 : .5)}px,${y - h * (g ? .94 : .955)}px,0) scale(${olc * (g ? 1 : yon)},${olc})`; if (!g) e.style.backgroundPosition = GV[tema] ? kare % 5 * 25 + '% ' + (kare / 5 | 0) * 100 / 3 + '%' : kare / 12 * 100 + '% 0'; }
  async function yuru(a, b) {
    const [x0, y0] = yer(a), [x1, y1] = yer(b), oran = YUZ[a] / YUZ[b], g = tema === 'kalyon'; if (!sakin()) { yon = x1 > x0 ? 1 : -1; const t0 = performance.now(), sure = g ? 2200 : 2900;
      await new Promise(r => { const f = n => { const t = Math.min(1, (n - t0) / sure), e = g ? (t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2) : t; koy(x0 + (x1 - x0) * e, y0 + (y1 - y0) * e + (g ? Math.sin(t * 9) * 1.5 : 0), oran + (1 - oran) * e, t < 1 ? GV[tema] ? Math.floor(t * 54) % 18 : Math.floor(t * 60) % 12 : undefined); t < 1 && evde ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }); }
    yuruyor = false; const es = $('d-yur'), eski = es && es.style.transform; cizYol(); const e = $('d-yur');
    if (e && eski && !g && !sakin() && e.style.transform !== eski) e.animate([{ transform: eski }, { transform: e.style.transform }], { duration: 300, easing: 'ease-in-out' });   // varınca sıradaki durağa döner
  }
  function yak(i, ms, son = 1) { const b = S.isik[i], t0 = performance.now(); return new Promise(r => { const f = n => { const t = Math.min(1, (n - t0) / ms); S.isik[i] = b + (son - b) * (t < 1 ? t * (1 + .35 * Math.sin(t * 40) * (1 - t)) : 1); t < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }); }
  let yolNo = 0;
  async function yolAc(f) { const no = ++yolNo, gec = () => no !== yolNo || ekran !== 'yol'; geri(); if (!window.__yol) { ekran = 'yol'; return goster(); }   // haritayı açar; yeni biten durak varsa ışığını yakıp yürütür
    const p = window.__yol.state(), n = window.__yol.next(), F = fiiller(), k = kutlama; kutlama = null; ekran = 'yol'; goster();
    if (k && !sakin()) {
      fiil = k.f; biten = k.i; isikKur(); yuruyor = true; biten = k.i + 1; cizYol(); yon = bakar(k.i); koy(...yer(k.i), YUZ[k.i] / YUZ[biten]); await uc(bakis('dur', k.i), 0); if (gec()) return; patla(.5); await yak(k.i, 1100); if (gec()) return;
      if (k.i === 3) { await uc({ ...bakis('prof'), dk: 1 }, 1600); if (gec()) return; await Promise.all([yak(5, 1400), yak(4, 1400)]); if (gec()) return; patla(.2); await bekle(700); if (gec()) return; } else yak(biten, 900, .3);
      await Promise.all([uc(bakis('yol'), 1400), yuru(k.i, biten)]); return;
    }
    fiil = f != null ? f : k ? k.f : n ? F.indexOf(n.v) : F.length - 1; if (fiil < 0) fiil = 0; biten = bitenSay(p, fiil); yuruyor = false; isikKur(); cizYol(); uc(bakis('yol'), 320);
  }
  window.addEventListener('siga:yol', e => { const d = e.detail || {}; if (!d.first) return; const f = fiiller().indexOf(d.verb), i = dugum(f).findIndex(n => n.id === d.id); if (f >= 0 && i >= 0) kutlama = { f, i }; });
  function fiilGec(y) { if (yuruyor) return; fiil = Math.max(0, Math.min(fiiller().length - 1, fiil + y)); biten = bitenSay(ilerleme(), fiil); isikKur(); cizYol(); }

  // --- ekranlar
  function goster() { kutu.querySelectorAll('.d-ek').forEach(x => x.classList.toggle('on', x.id === 'd-' + ekran)); if (window.__sade) window.__sade.yenile(); }
  function git(e, hiz) { if (e === 'yol') return yolAc(); if (e !== 'kah') geri(); else kilitler(); if (e === 'prof') cizProf(); ekran = e; goster(); uc(bakis(e), hiz === undefined ? 320 : hiz); }
  // kahraman: profildeki portrenin boydan hali; yana kaydırınca sıradaki gelir
  let tut = null;

  kutu.addEventListener('click', e => {
    const b = e.target.closest('button'), menu = window.__menu, sade = window.__sade, mkt = window.__mkt; if (!b) return; const d = b.dataset;
    if (d.y) { const l = Object.keys(T), i = (l.indexOf(tema) + +d.y + l.length) % l.length, c = $('d-cev'); c.classList.remove('gec'); c.style.setProperty('--yn', d.y); void c.offsetWidth; c.classList.add('gec'); return kutu.querySelector('.d-sec [data-t=' + l[i] + ']').click(); }
    if (d.t) { if (sahip(d.t)) sakla(d.t); giy(d.t); }
    else if (d.i === 'kah') git('kah'); else if (d.i === 'mkt') { if (menu) menu.ac('market'); } else if (d.i === 'prof') { if (menu) menu.ac('prof'); } else if (d.r) { const r = menu ? menu.rozet(d.r) : []; bildir(d.r + (r[0] ? ': kazandın' : r[1] ? ': ' + r[1] : '')); }
    else if (d.g) { if (menu) menu.ac(['sira', 'fikir', 'rutbe'][+d.g]); } else if (d.o) { if (sade) sade.oyun(+d.o); }
    else if (b.id === 'd-tmm') {
      if (sahip(tema)) { sakla(tema); git('prof'); }
      else if (mkt) { const eksik = KS.fiyat(tema) - mkt.balance(); if (eksik > 0) bildir(eksik.toLocaleString('tr-TR') + ' dirhem daha gerekiyor.'); else if (!emin) { emin = 1; kilitler(); } else if (mkt.buy('dn_' + tema)) { emin = 0; sakla(tema); kilitler(); bildir('🎉 ' + T[tema].ad + ' dünyası açıldı!'); } }
    }
    else if (b.id === 'd-onc') fiilGec(-1); else if (b.id === 'd-snr') fiilGec(1);
    else if (d.n != null) durakBas(+d.n);
  });
  function durakBas(i) {
    if (yuruyor || !window.__yol) return; const p = ilerleme(), son = fiil >= fiiller().length - 1;
    if (i === 4) { if (biten < 4) bildir('🔒 Önce bu fiilin dört durağını bitir.'); else if (!son) fiilGec(1); return; }
    if (!acikMi(p, fiil * 4 + i)) { bildir('🔒 Önce önceki istasyonu tamamla.'); return; } uc(bakis('soru', i), 700); kip(1); window.__yol.play(dugum(fiil)[i]);
  }
  const cv = kutu.querySelector('#d-cev'); cv.onpointerdown = e => { tut = e.target.closest('button') ? null : e.clientX; }; cv.onpointerup = e => { if (tut === null) return; const f = e.clientX - tut; tut = null; if (Math.abs(f) > 36) cv.querySelector('[data-y="' + (f < 0 ? 1 : -1) + '"]').click(); }; cv.onpointercancel = () => { tut = null; };

  // --- tanecikler
  const RNK = { yaprak: ['#ffd76a', '#c9b23a', '#f0a33a'], kor: ['#ff9a3c', '#ffd27a', '#ff5a2a'], kar: ['#ffffff', '#d5ebff'], isilti: ['#ffe9b8', '#fff7e0'] };
  const hexRgb = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  let gpuBuf = new Float32Array(256 * 8);
  function tozKur() { const t = T[tema].toz, r = Math.random; tz = Array.from({ length: Math.round({ yaprak: 24, kor: 38, kar: 60, isilti: 30 }[t] * G.v.tz) }, () => { const c = RNK[t][r() * RNK[t].length | 0]; return { x: r() * W0, y: r() * H0, r: .6 + r() * 1.8, v: .2 + r() * .7, f: r() * 6.3, c, rgb: hexRgb(c) }; }); }
  function patla(yk) { if (sakin() || (!tx && !S.canli)) return; for (let i = 0; i < 46 * G.v.kf; i++) { const a = Math.random() * 6.3, v = 2 + Math.random() * 5; kiv.push({ x: W0 / 2, y: H0 * yk, a: Math.cos(a) * v, b: Math.sin(a) * v - 2, o: 1, r: 1 + Math.random() * 2.4 }); } }
  // bozkırda kartal: haritanın içinde uçar. seferde surlara giden ok yağmuru
  const krt = new Image(); let ok = [], okT = 0;
  // Harita ölçüsüyle (500x844) uçar: yerdeki izdüşümü (X,Y), yüksekliği h. Boyu uzaklığa göre değişir, gölgesi yere güneşin tersine düşer,
  // önünde kalan kayaların arkasından geçer (ONU: kayanın dış çizgisi). Dönüşler kenardaki kayaların ardında, harita dışında olur.
  const ONU = [[[408, 408], [400, 418], [396, 440], [384, 490], [365, 552], [366, 562], [390, 567], [414, 565], [418, 540], [420, 470], [418, 424], [416, 414]], [[31, 110], [23, 128], [24, 141], [16, 190], [-60, 250], [-60, 320], [50, 312], [84, 302], [82, 284], [58, 200], [48, 142], [50, 130], [42, 120]], [[494, 127], [488, 138], [474, 205], [472, 236], [500, 238], [580, 240], [580, 120]]];
  // gölge yalnız zemine düşer: yakın ve uzak geçişte önüne çıkan direk ve kayalar
  const DIK = [[[[114, 492], [100, 516], [103, 584], [126, 586], [128, 516]], [[69, 502], [58, 518], [60, 534], [48, 632], [60, 640], [96, 638], [103, 626], [80, 534], [80, 516]]], [[[131, 274], [120, 294], [122, 354], [142, 358], [143, 294]], [[140, 198], [134, 210], [129, 262], [142, 268], [156, 260], [147, 210]], [[340, 194], [330, 215], [332, 270], [348, 270], [350, 215]]]];
  function kartal() {
    if (!krt.g && !krt.y && performance.now() > (krt.t || 0)) { krt.y = 1; krt.src = 'dunya/img/kartal.webp'; krt.decode().then(() => { const g = document.createElement('canvas'); g.width = 560; g.height = 400; const q = g.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(krt, 0, 0, 560, 400); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#2a1605'; q.fillRect(0, 0, 560, 400); krt.g = g; }).catch(() => { krt.y = 0; krt.n = (krt.n || 0) + 1; krt.t = performance.now() + Math.min(60, 3 * krt.n) * 1000; }); } if (!krt.g) return;   // resim inmediyse az sonra yeniden denenir
    const z = performance.now() / 1000 % 11, on = z < 3.8, t = on ? z : z - 5, T = on ? 3.8 : 4.8; if (t < 0 || t > T) return;
    const cirp = (u, S, n) => { const r = .25; return u <= 0 || u >= S ? 0 : (u < r ? u * u / (2 * r) : u < S - r ? u - r / 2 : S - r - (S - u) * (S - u) / (2 * r)) / (S - r) * n; }, p = cirp(t - .1, 2.05, 2) + cirp(t - T + 1.15, 1.15, 1), f = Math.floor(p * 35) % 35;
    const yn = on ? 1 : -1, q = (t / T * 2 - 1) * yn, X = 250 + q * 335, Y = on ? 540 - 42 * q * q : 288 + 26 * q * q, k = .76 + (Y - 288) / 252 * .36, h = (on ? 112 : 92) * k + Math.sin(z * 1.3) * 3 - Math.sin(p * 6.283) * 3 * k, b = 122 * k, eg = (on ? -84 : 52) * q / 335 * yn, c = S.cam;
    tx.save(); tx.translate(c.x, c.y); tx.scale(c.s, c.s); const kes = L => { for (const o of L) { const y = new Path2D(); y.rect(-200, -200, 900, 1300); o.forEach((n, i) => i ? y.lineTo(n[0], n[1]) : y.moveTo(n[0], n[1])); y.closePath(); tx.clip(y, 'evenodd'); } }; kes(ONU.slice(on ? 0 : 1, on ? 1 : 3));
    const ciz = (r, w) => tx.drawImage(r, f % 7 * w, (f / 7 | 0) * w, w, w, -b / 2, -b / 2, b, b);
    tx.save(); kes(DIK[on ? 0 : 1]); tx.globalAlpha = .62; tx.translate(X - h * .62, Y + h * .12); tx.transform(yn, 0, -.3, .5, 0, 0); ciz(krt.g, 80); tx.restore();
    tx.globalAlpha = on ? 1 : .9; tx.translate(X, Y - h); tx.rotate(Math.atan(eg) * yn); tx.scale(yn, .94); ciz(krt, 320); tx.restore();
  }
  function oklar() {
    const n = performance.now(); if (n > okT) { okT = n + 3600 + Math.random() * 2600; const s = Math.random() < .5 ? -1 : 1; for (let i = 0; i < 9; i++) ok.push({ t: -i * .035 - Math.random() * .05, x: W0 / 2 + s * W0 * (.42 + Math.random() * .12), y: H0 * (.40 + Math.random() * .05), a: W0 / 2 + s * W0 * (.05 + Math.random() * .22), b: H0 * (.10 + Math.random() * .05) }); }
    tx.lineCap = 'round'; for (const o of ok) { o.t += .02 * hz; if (o.t < 0 || o.t >= 1) continue; const P = t => [o.x + (o.a - o.x) * t, o.y + (o.b - o.y) * t - Math.sin(t * 3.14) * H0 * .10], p = P(o.t), q = P(Math.max(0, o.t - .035)); tx.globalAlpha = Math.min(1, (1 - o.t) * 5) * .85; tx.strokeStyle = '#3a2210'; tx.lineWidth = 1.6; tx.beginPath(); tx.moveTo(...q); tx.lineTo(...p); tx.stroke(); tx.fillStyle = '#ffd9a0'; tx.beginPath(); tx.arc(...p, 1.5, 0, 6.3); tx.fill(); } ok = ok.filter(o => o.t < 1); tx.globalAlpha = 1;
  }
  let tozDolu = false;
  function toz() {
    const gpu = S.canli && typeof S.toz === 'function';
    const aktif = (ekran === 'yol' || ekran === 'prof') && tz.length > 0 && !/(^| )(dmn|ktp|kk)-on( |$)/.test(R.className);
    const ozelEf = ekran === 'yol' && (tema === 'bozkir' || tema === 'sefer');
    const t = T[tema].toz;
    if (gpu) {
      let n = 0;
      const need = (aktif ? tz.length : 0) + kiv.length;
      if (need * 8 > gpuBuf.length) gpuBuf = new Float32Array(need * 8);
      if (aktif) for (const p of tz) {
        p.f += .03 * hz; if (t === 'kor') { p.y -= p.v * 1.4 * hz; p.x += Math.sin(p.f) * .5 * hz; } else if (t === 'kar') { p.y += p.v * 1.1 * hz; p.x += Math.sin(p.f) * .4 * hz; } else if (t === 'yaprak') { p.y += p.v * .9 * hz; p.x += (Math.sin(p.f) * .9 - .3) * hz; } else { p.y -= p.v * .25 * hz; p.x += Math.sin(p.f) * .2 * hz; }
        if (p.y < -9) p.y = H0 + 8; if (p.y > H0 + 9) p.y = -8; if (p.x < -9) p.x = W0 + 8; if (p.x > W0 + 9) p.x = -8; if (ekran === 'prof' && p.y > H0 * .3) continue;
        const j = n * 8, al = t === 'yaprak' ? .85 : .35 + .45 * Math.abs(Math.sin(p.f));
        gpuBuf[j] = p.x; gpuBuf[j + 1] = p.y; gpuBuf[j + 2] = t === 'yaprak' ? (1.6 + p.r * 1.7) * 2.2 : p.r * 2.2; gpuBuf[j + 3] = t === 'yaprak' ? (p.f * .6) % 6.28 + 1 : 0;
        gpuBuf[j + 4] = p.rgb[0]; gpuBuf[j + 5] = p.rgb[1]; gpuBuf[j + 6] = p.rgb[2]; gpuBuf[j + 7] = al; n++;
      }
      if (kiv.length) {
        const kr = hexRgb(T[tema].v);
        for (let i = kiv.length - 1; i >= 0; i--) {
          const k = kiv[i]; k.x += k.a * hz; k.y += k.b * hz; k.b += .16 * hz; k.o -= .025 * hz;
          if (k.o <= 0) { kiv[i] = kiv[kiv.length - 1]; kiv.pop(); continue; }
          const j = n * 8; gpuBuf[j] = k.x; gpuBuf[j + 1] = k.y; gpuBuf[j + 2] = k.r * 2.4; gpuBuf[j + 3] = 0;
          gpuBuf[j + 4] = kr[0]; gpuBuf[j + 5] = kr[1]; gpuBuf[j + 6] = kr[2]; gpuBuf[j + 7] = k.o; n++;
        }
      }
      if (n) S.toz(gpuBuf, n);
      if (tx) { if (ozelEf) { tozDolu = true; tx.clearRect(0, 0, W0, H0); if (tema === 'bozkir') kartal(); else oklar(); } else if (tozDolu) { tx.clearRect(0, 0, W0, H0); tozDolu = false; } }
      return;
    }
    if (!tx) return;
    if (!aktif && !ozelEf && !kiv.length) { if (tozDolu) { tx.clearRect(0, 0, W0, H0); tozDolu = false; } return; }
    tozDolu = true;
    tx.clearRect(0, 0, W0, H0);
    if (aktif) for (const p of tz) {
      p.f += .03 * hz; if (t === 'kor') { p.y -= p.v * 1.4 * hz; p.x += Math.sin(p.f) * .5 * hz; } else if (t === 'kar') { p.y += p.v * 1.1 * hz; p.x += Math.sin(p.f) * .4 * hz; } else if (t === 'yaprak') { p.y += p.v * .9 * hz; p.x += (Math.sin(p.f) * .9 - .3) * hz; } else { p.y -= p.v * .25 * hz; p.x += Math.sin(p.f) * .2 * hz; }
      if (p.y < -9) p.y = H0 + 8; if (p.y > H0 + 9) p.y = -8; if (p.x < -9) p.x = W0 + 8; if (p.x > W0 + 9) p.x = -8; if (ekran === 'prof' && p.y > H0 * .3) continue;
      tx.fillStyle = p.c; tx.globalAlpha = t === 'yaprak' ? .85 : .35 + .45 * Math.abs(Math.sin(p.f)); tx.beginPath(); if (t === 'yaprak') tx.ellipse(p.x, p.y, 1.6 + p.r * 1.7, (.7 + p.r * .7) * Math.abs(Math.cos(p.f)) + .5, p.f * .6, 0, 6.3); else tx.arc(p.x, p.y, p.r, 0, 6.3); tx.fill();
    }
    if (ekran === 'yol' && tema === 'bozkir') kartal(); if (ekran === 'yol' && tema === 'sefer') oklar();
    if (kiv.length) {
      tx.fillStyle = T[tema].v;
      for (let i = kiv.length - 1; i >= 0; i--) { const k = kiv[i]; k.x += k.a * hz; k.y += k.b * hz; k.b += .16 * hz; k.o -= .025 * hz; if (k.o <= 0) { kiv[i] = kiv[kiv.length - 1]; kiv.pop(); continue; } tx.globalAlpha = k.o; tx.beginPath(); tx.arc(k.x, k.y, k.r, 0, 6.3); tx.fill(); }
      tx.globalAlpha = 1;
    }
  }
  // --- döngü: yalnız sahne görünürken çizer, soru ekranında yavaşlar, ağır telefonda çözünürlüğü düşürür
  let sonT = 0, ort = 16, say = 0, agir = 0, tekrar = 0, sonDur = '', sonYakin = false, durEl = null, kutuSol = 0;
  // örtülü sahne: soru ya da menü arkasındaki karartılmış dünya, geçiş bittikten sonra saniyede bir çizilir
  let ortuT = 0, ortuIm = ''; const durgunOrtuMu = () => /(^| )(dmn|cal|kk|ktp)-on( |$)/.test(R.className), ortulu = () => !!document.querySelector('#siga-gate.gr') || durgunOrtuMu() || !!acikEk('quiz-screen');
  let kare = 0; const calisir = () => acik && tema && !document.hidden && R.classList.contains('dun-sahne'), uyan = () => { if (!kare && calisir()) kare = requestAnimationFrame(dongu); };   // sahne kapalıyken döngü durur
  document.addEventListener('visibilitychange', uyan);
  function dongu(n) {
    kare = 0; if (!calisir()) return; kare = requestAnimationFrame(dongu); const c = S.cam, o = c.s / M.s, ara = n - sonT;
    if (evde) {
      if (!durEl) durEl = $('d-dur');
      if (durEl) {
        const dx = (c.x - M.x * o).toFixed(2), dy = (c.y - M.y * o).toFixed(2), ds = o.toFixed(4), tr = `translate3d(${dx}px,${dy}px,0) scale(${ds})`, yk = o > 1.3;
        if (tr !== sonDur) { sonDur = tr; durEl.style.transform = tr; }
        if (yk !== sonYakin) { sonYakin = yk; durEl.classList.toggle('yakin', yk); }
      }
    }
    const durgunOrtu = durgunOrtuMu();
    if (ortulu()) { const im = [tema, W0, H0, Q, G.k, durgunOrtu].join(); if (!ortuT || im !== ortuIm) { ortuT = n; ortuIm = im; sonT = 0; } else if (durgunOrtu || (n - ortuT > 1500 && ara < 1000)) return; } else ortuT = 0;
    if (ara < (evde ? agir ? 30 : G.v.ara : G.k > 2 ? 46 : 95)) return; if (evde && durgunOrtu && sonT && ara < 95) return; sonT = n; hz = Math.min(3, ara / 33); S.ciz(n / 1000, sakin() || !G.k); if (sakin()) return; if (evde) toz();
    if (evde && ara < 400 && !ortulu()) { ort += (ara - ort) * .05; if (++say > 90 && ort > (agir || G.k !== 2 ? 46 : 27)) { if (!G.secili && Q > .8) { Q *= .75; say = 0; ort = agir ? 33 : G.v.ara; S.boy(W0, H0, Math.min(Q, devicePixelRatio || 1)); } else if (G.k === 2 && !agir) { agir = n; say = 0; ort = 33; } } if (agir && tekrar < 2 && n - agir > 20000) { agir = 0; tekrar++; say = 0; ort = G.v.ara; } }   // 'Yüksek'te 60 kare tutmuyorsa otomatik ayarda çözünürlük düşer, yine yetmezse 30 kareye inilir: telefon ısınmasın. Geçici takılma olabilir diye 20 sn sonra, en çok iki kez, 60 yeniden denenir
  }

  // --- sade katmanın çağırdığı kapı
  window.__dunya = {
    acik: () => acik, ekran: () => ekran, git, ikon: k => ik(k), 
    durum(ev) {   // uygulamanın hangi ekranda olduğunu sahneye bildirir
      R.classList.toggle('dun-sahne', !!(ev || acikEk('quiz-screen') || acikEk('result-screen') || (window.__menu && window.__menu.kur()) || acikEk('escape-screen') || acikEk('fetih-screen') || document.querySelector('#siga-gate'))); kip(); uyan();
      if (ev && !evde) { evde = true; KS.hediye(); if (ekran !== 'kah' && kayitli() !== tema) giy(kayitli()); kilitler(); if (kutlama || ekran === 'yol') yolAc(); else { cizProf(); goster(); uc(bakis(ekran), 700); } if (R.classList.contains('dmn-on')) perde(true); } else if (!ev && evde) { evde = false; uc(bakis('soru'), 700); }
      if (ev && ekran === 'prof') cizProf();
    },
    kip, geri, gec(k) { if (T[k] && sahip(k)) { sakla(k); giy(k); ortuIm = ''; } }, tazele() { Q = G.v.cs; ort = 16; say = 0; agir = tekrar = 0; ortuIm = ''; S.temizle(); if (acik && tema) giy(tema); }, tema: () => tema, profil: () => { if (evde && ekran === 'prof') cizProf(); }, perde: v => perde(v)
  };
  const perde = v => { if (evde) { uc(v ? { ...bakis('soru'), bl: 1, dk: .95 } : bakis(ekran), v ? 0 : 600); if (v) ortuIm = ''; } };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#yc-map'); if (b) { e.stopPropagation(); e.preventDefault(); ekran = 'yol'; if (typeof goToHome === 'function') goToHome('study'); } }, true);
  window.basla_dunya = () => {
    if (tuval) document.body.prepend(tuval); document.body.appendChild(kutu); durEl = $('d-dur'); addEventListener('resize', () => { if (acik) { yerles(); kutuSol = kutu.getBoundingClientRect().left; } }); if (window.ResizeObserver && $('aa-nav')) new ResizeObserver(() => { if (acik) { yerles(); kutuSol = kutu.getBoundingClientRect().left; } }).observe($('aa-nav'));   // sol menü açılıp kapanınca sahne yeniden ortalanır
    kutu.addEventListener('pointermove', e => S.egil(((e.clientX - kutuSol) / W0 - .5) * 16, (e.clientY / H0 - .5) * 9), { passive: true });
    if (T[oku()]) { ekran = 'prof'; ac(kayitli()); } else { ekran = 'kah'; ac('kok'); }
    kutuSol = kutu.getBoundingClientRect().left;
  };
})();
