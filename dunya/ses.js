/* Sîga Avı — 7 dünyaya özel gerçek kayıtlı ortam müziği (dunya/ses/*.mp3) ve Web Audio ses efektleri.
   Müzikler Kevin MacLeod (incompetech.com), CC BY 4.0 lisanslıdır (dunya/ses/LISANS.txt). */
(function () {
  'use strict';
  const R = document.documentElement;
  const K_MUZIK = 'siga_music_v1';
  const K_SFX = 'siga_sfx_v1';

  const PARCALAR = {
    kok:     'dunya/ses/kok.mp3',
    kale:    'dunya/ses/kale.mp3',
    rasat:   'dunya/ses/rasat.mp3',
    endulus: 'dunya/ses/endulus.mp3',
    kalyon:  'dunya/ses/kalyon.mp3',
    sefer:   'dunya/ses/sefer.mp3',
    bozkir:  'dunya/ses/bozkir.mp3'
  };

  let muzikAcik = true;
  let sfxAcik = true;
  try {
    if (localStorage.getItem(K_MUZIK) === '0') muzikAcik = false;
    if (localStorage.getItem(K_SFX) === '0') sfxAcik = false;
  } catch (e) {}

  let ctx = null, sfxBus = null;
  let aktifDunya = '', aktifSes = null, fadeTimer = 0;
  let basladi = false, duraklatildi = false, sonUi = 0;
  const havuz = {};

  function dunyaSimdi() {
    const k = R.dataset.dunya || (function () { try { return localStorage.getItem('siga_dunya_v1') || 'kok'; } catch (e) { return 'kok'; } })();
    return PARCALAR[k] ? k : 'kok';
  }

  function kisikMi() {
    const ws = document.getElementById('welcome-screen');
    return !!(ws && ws.classList.contains('hidden'));
  }

  function hedefSeviye() {
    if (!muzikAcik || duraklatildi || document.hidden) return 0;
    return kisikMi() ? 0.14 : 0.34;
  }

  function audioAl(dunyaAdi) {
    if (havuz[dunyaAdi]) return havuz[dunyaAdi];
    const a = new Audio();
    a.src = new URL(PARCALAR[dunyaAdi], document.baseURI).href;
    a.loop = true;
    a.preload = 'none';
    a.volume = 0;
    havuz[dunyaAdi] = a;
    return a;
  }

  function seviyeKaydir(el, hedef, sureMs, bitince) {
    if (!el) return;
    const bas = el.volume;
    const adimlar = Math.max(1, Math.round((sureMs || 400) / 40));
    let i = 0;
    const t = setInterval(() => {
      i++;
      const oran = Math.min(1, i / adimlar);
      try { el.volume = Math.max(0, Math.min(1, bas + (hedef - bas) * oran)); } catch (e) {}
      if (i >= adimlar) {
        clearInterval(t);
        if (bitince) bitince();
      }
    }, 40);
    return t;
  }

  function seviyeGuncelle(sureMs) {
    if (!aktifSes) return;
    clearInterval(fadeTimer);
    fadeTimer = seviyeKaydir(aktifSes, hedefSeviye(), sureMs || 350);
  }

  function muzikCal(dunyaAdi) {
    if (!muzikAcik || duraklatildi || document.hidden) return;
    const hedef = dunyaAdi || dunyaSimdi();
    if (aktifDunya === hedef && aktifSes) {
      if (aktifSes.paused) {
        try { const p = aktifSes.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
      }
      seviyeGuncelle(400);
      return;
    }

    const eski = aktifSes;
    if (eski) {
      seviyeKaydir(eski, 0, 420, () => { try { eski.pause(); } catch (e) {} });
    }

    const yeni = audioAl(hedef);
    aktifDunya = hedef;
    aktifSes = yeni;
    try {
      yeni.volume = 0;
      const p = yeni.play();
      if (p && p.catch) p.catch(() => {});
    } catch (e) {}
    clearInterval(fadeTimer);
    fadeTimer = seviyeKaydir(yeni, hedefSeviye(), 550);
  }

  function muzikDurdur() {
    clearInterval(fadeTimer);
    const el = aktifSes;
    if (!el) return;
    fadeTimer = seviyeKaydir(el, 0, 220, () => {
      if (!muzikAcik || duraklatildi || document.hidden) {
        try { el.pause(); } catch (e) {}
      }
    });
  }

  // Web Audio SFX motoru
  function baglamAl() {
    if (ctx) {
      if (ctx.state === 'suspended') {
        try { ctx.resume().catch(() => {}); } catch (e) {}
      }
      return ctx;
    }
    try {
      if (typeof initializeAudio === 'function') initializeAudio();
      const C = window.AudioContext || window.webkitAudioContext;
      ctx = (typeof audioCtx !== 'undefined' && audioCtx) ? audioCtx : (C ? new C() : null);
      if (!ctx) return null;
      sfxBus = ctx.createGain();
      sfxBus.gain.value = 0.92;
      sfxBus.connect(ctx.destination);
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    } catch (e) { return null; }
  }

  function vur(c, t, f0, f1, dur, pik, wave, cut) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = wave || 'triangle';
    o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(pik, t + Math.min(0.012, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (cut) {
      const flt = c.createBiquadFilter();
      flt.type = 'lowpass'; flt.frequency.value = cut;
      o.connect(flt); flt.connect(g);
    } else {
      o.connect(g);
    }
    g.connect(sfxBus || c.destination);
    o.start(t); o.stop(t + dur + 0.03);
  }

  function efekt(ad, ekstra) {
    if (!sfxAcik) return false;
    if (typeof soundEnabled !== 'undefined' && !soundEnabled) return false;
    const c = baglamAl();
    if (!c) return false;
    const t = c.currentTime + 0.005;

    if (ad === 'correct') {
      const seri = window.__kombo && window.__kombo.ses ? window.__kombo.ses() : (Number(ekstra) || 1);
      const taban = [523.25, 587.33, 659.25, 739.99, 783.99, 880, 987.77, 1046.5][Math.max(0, Math.min(8, seri) - 1)];
      vur(c, t,        taban,          taban,          0.13, 0.14, 'triangle', 3200);
      vur(c, t + 0.08, taban * 1.2599, taban * 1.2599, 0.15, 0.15, 'triangle', 3600);
      vur(c, t + 0.16, taban * 1.4983, taban * 1.4983, 0.26, 0.17, 'sine',     4200);
      if (seri >= 3) vur(c, t + 0.16, taban * 0.749, taban * 0.749, 0.30, 0.06, 'sine');
      if (seri >= 5) vur(c, t + 0.23, taban * 2, taban * 2, 0.34, 0.09, 'sine');
      return true;
    }
    if (ad === 'wrong') {
      vur(c, t,        140,  96,  0.18, 0.18, 'sine');
      vur(c, t + 0.02, 260, 196,  0.22, 0.10, 'triangle', 900);
      return true;
    }
    if (ad === 'tick') {
      vur(c, t, 920, 680, 0.045, 0.075, 'triangle', 2200);
      return true;
    }
    if (ad === 'nabiz') {
      const f = 430 + (3 - (ekstra || 3)) * 55;
      vur(c, t,        f, f * 0.96, 0.09, 0.06, 'sine');
      vur(c, t + 0.13, f, f * 0.96, 0.07, 0.035, 'sine');
      return true;
    }
    if (ad === 'timeout') {
      vur(c, t,        349.23, 293.66, 0.18, 0.12, 'triangle', 1200);
      vur(c, t + 0.16, 261.63, 196.00, 0.34, 0.13, 'triangle', 1000);
      return true;
    }
    if (ad === 'finish') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => vur(c, t + i * 0.11, f, f, i === 3 ? 0.45 : 0.18, 0.15, 'triangle', 3800));
      vur(c, t + 0.33, 523.25, 523.25, 0.48, 0.08, 'sine');
      if (window.__titret) window.__titret('zafer');
      return true;
    }
    if (ad === 'ui') {
      const simdi = Date.now();
      if (simdi - sonUi < 70) return true;
      sonUi = simdi;
      vur(c, t, 640, 480, 0.035, 0.045, 'sine', 1800);
      return true;
    }
    if (ad === 'para') {
      vur(c, t,        1318.5, 1318.5, 0.09, 0.11, 'sine');
      vur(c, t + 0.07, 1760.0, 1760.0, 0.18, 0.12, 'sine');
      if (window.__titret) window.__titret('odul');
      return true;
    }
    if (ad === 'sandik') {
      vur(c, t, 180, 260, 0.14, 0.09, 'triangle', 700);
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => vur(c, t + 0.12 + i * 0.075, f, f, 0.28, 0.12, 'sine'));
      if (window.__titret) window.__titret('odul');
      return true;
    }
    if (ad === 'seviye') {
      [392.00, 493.88, 587.33, 783.99, 987.77].forEach((f, i) => vur(c, t + i * 0.09, f, f, i === 4 ? 0.52 : 0.22, 0.14, 'triangle', 4000));
      if (window.__titret) window.__titret('zafer');
      return true;
    }
    if (ad === 'gecis') {
      [392.00, 493.88, 587.33].forEach((f, i) => vur(c, t + i * 0.055, f, f, 0.20, 0.06, 'sine'));
      return true;
    }
    return false;
  }

  function muzikDugmeGuncelle() {
    const b = document.getElementById('app-menu-music');
    if (b) b.textContent = '🎵 Ortam müziği: ' + (muzikAcik ? 'Açık' : 'Kapalı');
  }

  function muzikDegistir(yeni) {
    muzikAcik = typeof yeni === 'boolean' ? yeni : !muzikAcik;
    try { localStorage.setItem(K_MUZIK, muzikAcik ? '1' : '0'); } catch (e) {}
    muzikDugmeGuncelle();
    if (muzikAcik) { basladi = true; muzikCal(dunyaSimdi()); }
    else muzikDurdur();
    if (typeof showToast === 'function') showToast(muzikAcik ? '🎵 Ortam müziği açıldı.' : '🔇 Ortam müziği kapatıldı.');
  }

  function sfxAyarla(acik) {
    sfxAcik = !!acik;
    try { localStorage.setItem(K_SFX, sfxAcik ? '1' : '0'); } catch (e) {}
  }

  function menuEkle() {
    const pop = document.getElementById('app-menu-pop');
    if (!pop || document.getElementById('app-menu-music')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'app-menu-music';
    b.style.cssText = 'display:block;width:100%;text-align:left;padding:10px 12px;border-radius:10px;font-weight:800;font-size:14px;background:transparent;min-height:44px';
    b.onclick = () => { pop.classList.add('hidden'); muzikDegistir(); };
    pop.appendChild(b);
    muzikDugmeGuncelle();
  }

  function ilkEtkilesim() {
    if (basladi) return;
    basladi = true;
    if (muzikAcik) muzikCal(dunyaSimdi());
  }

  document.addEventListener('pointerdown', ilkEtkilesim, { once: true, passive: true });
  document.addEventListener('keydown', ilkEtkilesim, { once: true, passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) muzikDurdur();
    else if (basladi && muzikAcik && !duraklatildi) muzikCal(dunyaSimdi());
  });

  new MutationObserver(() => {
    const d = dunyaSimdi();
    if (basladi && muzikAcik && !duraklatildi && !document.hidden && d !== aktifDunya) {
      efekt('gecis');
      muzikCal(d);
    }
  }).observe(R, { attributes: true, attributeFilter: ['data-dunya'] });

  const duckIzle = () => {
    const ws = document.getElementById('welcome-screen');
    if (!ws) return;
    new MutationObserver(() => seviyeGuncelle(350)).observe(ws, { attributes: true, attributeFilter: ['class'] });
  };

  window.addEventListener('siga:unlock', () => efekt('seviye'));
  document.addEventListener('click', e => {
    const t = e.target && e.target.closest;
    if (!t) return;
    if (t.call(e.target, '[data-chest], [data-gu="sandik"]')) return void efekt('sandik');
    if (t.call(e.target, '#aa-nav button, #app-menu-btn, .d-btn, .dm-sek button')) efekt('ui');
  }, { passive: true });

  function kur() {
    menuEkle();
    duckIzle();
    if (typeof soundEnabled !== 'undefined') sfxAcik = !!soundEnabled;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur);
  else kur();

  window.__ses = {
    get muzikAcik() { return muzikAcik; },
    get sfxAcik() { return sfxAcik; },
    get dunya() { return aktifDunya || dunyaSimdi(); },
    dunyalari: Object.keys(PARCALAR),
    parcalar: Object.assign({}, PARCALAR),
    muzikDegistir,
    sfxAyarla,
    ton: (type, tur) => efekt(type, tur),
    efekt,
    duraklat() { duraklatildi = true; muzikDurdur(); },
    surdur() { duraklatildi = false; if (basladi && muzikAcik && !document.hidden) muzikCal(dunyaSimdi()); }
  };
})();
