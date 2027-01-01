/* Sîga Avı — Çevrimdışı Web Audio ses efektleri ve 7 dünyaya özel ortam müziği motoru.
   Sıfır dış dosya / sıfır kütüphane: tüm ambiyans, makam ezgileri ve oyun efektleri Web Audio API ile üretilir. */
(function () {
  'use strict';
  const R = document.documentElement;
  const K_MUZIK = 'siga_music_v1';
  const K_SFX = 'siga_sfx_v1';

  // 7 dünya müzik ve ambiyans profilleri (sakin, dikkat dağıtmayan modal/pentatonik ezgiler)
  const DUNYALAR = {
    kok:     { drone: [146.83, 220.00], scale: [293.66, 329.63, 392.00, 440.00, 523.25, 587.33], tempo: 2100, wave: 'sine',     amb: 'ruzgar', cut: 900  },
    kale:    { drone: [130.81, 196.00], scale: [261.63, 277.18, 329.63, 349.23, 392.00, 440.00], tempo: 2400, wave: 'triangle', amb: 'ates',   cut: 1100 },
    rasat:   { drone: [164.81, 246.94], scale: [329.63, 392.00, 493.88, 587.33, 659.25, 783.99], tempo: 2300, wave: 'sine',     amb: 'gece',   cut: 1400 },
    endulus: { drone: [146.83, 220.00], scale: [293.66, 311.13, 369.99, 392.00, 440.00, 466.16], tempo: 1850, wave: 'triangle', amb: 'su',     cut: 1600 },
    kalyon:  { drone: [130.81, 196.00], scale: [261.63, 293.66, 329.63, 392.00, 440.00, 523.25], tempo: 2200, wave: 'sine',     amb: 'dalga',  cut: 850  },
    sefer:   { drone: [146.83, 220.00], scale: [293.66, 329.63, 349.23, 440.00, 466.16, 554.37], tempo: 1950, wave: 'triangle', amb: 'nabiz',  cut: 1000 },
    bozkir:  { drone: [110.00, 164.81], scale: [220.00, 261.63, 293.66, 329.63, 392.00, 440.00], tempo: 2050, wave: 'triangle', amb: 'bozkir', cut: 1200 }
  };

  let muzikAcik = true;
  let sfxAcik = true;
  try {
    if (localStorage.getItem(K_MUZIK) === '0') muzikAcik = false;
    if (localStorage.getItem(K_SFX) === '0') sfxAcik = false;
  } catch (e) {}

  let ctx = null, sfxBus = null, musBus = null, musFilter = null;
  let gürültüBuf = null;
  let aktifDunya = '', notaTimer = 0, adim = 0;
  let droneNodes = [], ambNodes = [];
  let basladi = false, duraklatildi = false, sonUi = 0;

  function dunyaSimdi() {
    const k = R.dataset.dunya || (function () { try { return localStorage.getItem('siga_dunya_v1') || 'kok'; } catch (e) { return 'kok'; } })();
    return DUNYALAR[k] ? k : 'kok';
  }

  function kisikMi() {
    const ws = document.getElementById('welcome-screen');
    return !!(ws && ws.classList.contains('hidden'));
  }

  function hedefSeviye() {
    if (!muzikAcik || duraklatildi || document.hidden) return 0.0001;
    return kisikMi() ? 0.095 : 0.20;
  }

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

      musFilter = ctx.createBiquadFilter();
      musFilter.type = 'lowpass';
      musFilter.frequency.value = 2400;

      musBus = ctx.createGain();
      musBus.gain.value = 0.0001;
      musBus.connect(musFilter);
      musFilter.connect(ctx.destination);
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    } catch (e) { return null; }
  }

  function gurultuAl(c) {
    if (gürültüBuf && gürültüBuf.sampleRate === c.sampleRate) return gürültüBuf;
    const len = c.sampleRate * 3;
    const buf = c.createBuffer(1, len, c.sampleRate);
    const ch = buf.getChannelData(0);
    // Pembe (pink) gürültü: rüzgâr, su ve dalga için sıcak doku
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.96900 * b2 + w * 0.1538520;
      b3 = 0.86650 * b3 + w * 0.3104856;
      b4 = 0.55000 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.0168980;
      ch[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.045;
      b6 = w * 0.115926;
    }
    gürültüBuf = buf;
    return buf;
  }

  function seviyeGuncelle(sure) {
    if (!ctx || !musBus) return;
    const now = ctx.currentTime;
    const h = hedefSeviye();
    try {
      musBus.gain.cancelScheduledValues(now);
      musBus.gain.setValueAtTime(Math.max(0.0001, musBus.gain.value), now);
      musBus.gain.exponentialRampToValueAtTime(h, now + (sure || 0.45));
    } catch (e) {}
  }

  function temizleKatman() {
    clearTimeout(notaTimer);
    notaTimer = 0;
    const kapa = list => {
      list.forEach(n => {
        try { if (n.stop) n.stop(); } catch (e) {}
        try { if (n.disconnect) n.disconnect(); } catch (e) {}
      });
      list.length = 0;
    };
    kapa(droneNodes);
    kapa(ambNodes);
  }

  function katmanKur(dunyaAdi) {
    const c = baglamAl();
    if (!c || !musBus) return;
    temizleKatman();
    const prof = DUNYALAR[dunyaAdi] || DUNYALAR.kok;
    aktifDunya = dunyaAdi;
    if (musFilter) musFilter.frequency.setTargetAtTime(prof.cut + 900, c.currentTime, 0.4);

    // 1) Sıcak alt bordun (drone pad)
    prof.drone.forEach((f, idx) => {
      const o = c.createOscillator(), g = c.createGain(), flt = c.createBiquadFilter();
      o.type = idx === 0 ? 'sine' : 'triangle';
      o.frequency.value = f;
      flt.type = 'lowpass';
      flt.frequency.value = 380;
      g.gain.value = idx === 0 ? 0.11 : 0.045;
      o.connect(flt); flt.connect(g); g.connect(musBus);
      o.start();
      droneNodes.push(o, g, flt);
    });

    // 2) Dünyaya özel ambiyans katmanı (rüzgâr / dalga / su / ateş / gece)
    try {
      const src = c.createBufferSource();
      src.buffer = gurultuAl(c);
      src.loop = true;
      const flt = c.createBiquadFilter();
      const g = c.createGain();
      const lfo = c.createOscillator();
      const lfoG = c.createGain();

      if (prof.amb === 'dalga') {
        flt.type = 'bandpass'; flt.frequency.value = 360; flt.Q.value = 0.8;
        g.gain.value = 0.16; lfo.frequency.value = 0.14; lfoG.gain.value = 180;
      } else if (prof.amb === 'su') {
        flt.type = 'bandpass'; flt.frequency.value = 1150; flt.Q.value = 1.6;
        g.gain.value = 0.07; lfo.frequency.value = 0.35; lfoG.gain.value = 260;
      } else if (prof.amb === 'ates') {
        flt.type = 'bandpass'; flt.frequency.value = 720; flt.Q.value = 2.0;
        g.gain.value = 0.06; lfo.frequency.value = 1.4; lfoG.gain.value = 220;
      } else if (prof.amb === 'gece') {
        flt.type = 'bandpass'; flt.frequency.value = 600; flt.Q.value = 3.2;
        g.gain.value = 0.045; lfo.frequency.value = 0.09; lfoG.gain.value = 120;
      } else {
        flt.type = 'lowpass'; flt.frequency.value = prof.amb === 'bozkir' ? 520 : 440; flt.Q.value = 0.7;
        g.gain.value = 0.10; lfo.frequency.value = 0.18; lfoG.gain.value = 140;
      }

      lfo.type = 'sine';
      lfo.connect(lfoG);
      lfoG.connect(flt.frequency);
      src.connect(flt); flt.connect(g); g.connect(musBus);
      src.start(); lfo.start();
      ambNodes.push(src, flt, g, lfo, lfoG);
    } catch (e) {}

    // 3) Yavaş makam/pentatonik ezgi döngüsü
    const motif = [0, 2, 4, 3, 1, 5, 4, 2];
    const cal = () => {
      if (!muzikAcik || duraklatildi || document.hidden || aktifDunya !== dunyaAdi) return;
      if (ctx && ctx.state === 'running') {
        const now = ctx.currentTime + 0.02;
        const nIdx = motif[adim % motif.length];
        const f = prof.scale[nIdx % prof.scale.length];
        adim++;

        const o = ctx.createOscillator();
        const flt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        o.type = prof.wave;
        o.frequency.setValueAtTime(f, now);
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(prof.cut, now);
        flt.frequency.exponentialRampToValueAtTime(Math.max(320, prof.cut * 0.42), now + 1.5);

        const atak = prof.wave === 'sine' ? 0.12 : 0.025;
        const pik = prof.wave === 'sine' ? 0.10 : 0.085;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(pik, now + atak);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.75);

        o.connect(flt); flt.connect(g); g.connect(musBus);
        o.start(now); o.stop(now + 1.85);

        // Rasathane'de hafif kristal üst armonik; Sefer'de yumuşak davul nabzı
        if (dunyaAdi === 'rasat' && adim % 2 === 0) {
          const b = ctx.createOscillator(), bg = ctx.createGain();
          b.type = 'sine'; b.frequency.setValueAtTime(f * 2, now + 0.15);
          bg.gain.setValueAtTime(0.0001, now + 0.15);
          bg.gain.exponentialRampToValueAtTime(0.035, now + 0.19);
          bg.gain.exponentialRampToValueAtTime(0.0001, now + 1.3);
          b.connect(bg); bg.connect(musBus);
          b.start(now + 0.15); b.stop(now + 1.35);
        } else if (dunyaAdi === 'sefer' && adim % 2 === 1) {
          const d = ctx.createOscillator(), dg = ctx.createGain();
          d.type = 'sine';
          d.frequency.setValueAtTime(98, now);
          d.frequency.exponentialRampToValueAtTime(52, now + 0.24);
          dg.gain.setValueAtTime(0.0001, now);
          dg.gain.exponentialRampToValueAtTime(0.11, now + 0.012);
          dg.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
          d.connect(dg); dg.connect(musBus);
          d.start(now); d.stop(now + 0.30);
        }
      }
      const sapma = 0.85 + Math.random() * 0.35;
      notaTimer = setTimeout(cal, Math.round(prof.tempo * sapma));
    };
    notaTimer = setTimeout(cal, 700);
    seviyeGuncelle(0.7);
  }

  function muzikBaslat() {
    if (!muzikAcik || duraklatildi || document.hidden) return;
    const d = dunyaSimdi();
    if (!droneNodes.length || aktifDunya !== d) katmanKur(d);
    else seviyeGuncelle(0.4);
  }

  function muzikDurdur() {
    seviyeGuncelle(0.2);
    clearTimeout(notaTimer);
    notaTimer = 0;
    setTimeout(() => {
      if (!muzikAcik || duraklatildi || document.hidden) temizleKatman();
    }, 240);
  }

  // Zenginleştirilmiş oyun ses efektleri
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
      return true;
    }
    if (ad === 'sandik') {
      vur(c, t, 180, 260, 0.14, 0.09, 'triangle', 700);
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => vur(c, t + 0.12 + i * 0.075, f, f, 0.28, 0.12, 'sine'));
      return true;
    }
    if (ad === 'seviye') {
      [392.00, 493.88, 587.33, 783.99, 987.77].forEach((f, i) => vur(c, t + i * 0.09, f, f, i === 4 ? 0.52 : 0.22, 0.14, 'triangle', 4000));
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
    if (muzikAcik) { basladi = true; muzikBaslat(); }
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
    if (muzikAcik) muzikBaslat();
  }

  // Olay dinleyicileri
  document.addEventListener('pointerdown', ilkEtkilesim, { once: true, passive: true });
  document.addEventListener('keydown', ilkEtkilesim, { once: true, passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) muzikDurdur();
    else if (basladi && muzikAcik && !duraklatildi) muzikBaslat();
  });

  // Dünya değişimi ve soru ekranına geçişte ses yumuşatma (ducking)
  new MutationObserver(() => {
    const d = dunyaSimdi();
    if (basladi && muzikAcik && !duraklatildi && !document.hidden && d !== aktifDunya) {
      efekt('gecis');
      katmanKur(d);
    }
  }).observe(R, { attributes: true, attributeFilter: ['data-dunya'] });

  const duckIzle = () => {
    const ws = document.getElementById('welcome-screen');
    if (!ws) return;
    new MutationObserver(() => seviyeGuncelle(0.35)).observe(ws, { attributes: true, attributeFilter: ['class'] });
  };

  // Oyun olayları: yeni ödül/rütbe, sandık ve hafif menü dokunuşu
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
    if (typeof soundEnabled !== 'undefined') {
      sfxAcik = !!soundEnabled;
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur);
  else kur();

  window.__ses = {
    get muzikAcik() { return muzikAcik; },
    get sfxAcik() { return sfxAcik; },
    get dunya() { return aktifDunya || dunyaSimdi(); },
    dunyalari: Object.keys(DUNYALAR),
    muzikDegistir,
    sfxAyarla,
    ton: (type, tur) => efekt(type, tur),
    efekt,
    duraklat() { duraklatildi = true; muzikDurdur(); },
    surdur() { duraklatildi = false; if (basladi && muzikAcik && !document.hidden) muzikBaslat(); }
  };
})();
