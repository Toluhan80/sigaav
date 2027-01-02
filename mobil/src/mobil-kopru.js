/* Capacitor yerel köprüsü: yalnız mobil pakette (mobil/www/) yüklenir, web/PWA yapısını değiştirmez. */
(function () {
  const Cap = window.Capacitor;
  const P = (Cap && Cap.Plugins) || {};
  const yerel = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
  const R = document.documentElement;
  const RENK = {
    kok: '#101a13',
    kale: '#1a0f0f',
    rasat: '#0a1226',
    endulus: '#111a2a',
    kalyon: '#08191f',
    sefer: '#1c1010',
    bozkir: '#0a1f20'
  };
  const sakin = () => R.classList.contains('anim-calm');

  // Standart mobil pakette (--ultra olmadan) dunya/ultra ve dunya/img/k3 paket dışındadır;
  // kullanıcı "Çok yüksek" grafik seçerse 404 yerine standart yüksek çözünürlüklü varlıklar kullanılır.
  if (window.__mobilUltra === false && window.__kalite) {
    if (typeof window.__kalite.img === 'function') {
      const asilImg = window.__kalite.img.bind(window.__kalite);
      window.__kalite.img = function (a) {
        return String(asilImg(a)).replace('dunya/img/k3/', 'dunya/img/');
      };
    }
    window.__kalite.ultra = function () {};
  }

  function durumCubugu() {
    if (!yerel || !P.StatusBar) return;
    try { P.StatusBar.hide(); } catch (e) {}
  }

  // Tam ekran modunu koru: yalnız durum çubuğunu gizle (MainActivity.tamEkran yerel bayraklarını ezme)
  if (yerel && P.StatusBar) {
    durumCubugu();
  }

  // Açılış perdesi hazır olunca kapat
  addEventListener('load', () => {
    if (yerel && P.SplashScreen) {
      try { P.SplashScreen.hide(); } catch (e) {}
    }
  });

  // Titreşim köprüsü: semantik yerel Haptics (impact + notification) ve navigator.vibrate yönlendirmesi
  const titAcik = () => { try { return localStorage.getItem('siga_haptic_v1') !== '0'; } catch (e) { return true; } };
  if (yerel && P.Haptics) {
    window.__mobilHaptic = function (tip, k) {
      if (sakin() || !titAcik()) return false;
      try {
        if ((tip === 'seri' || tip === 'odul' || tip === 'zafer' || (tip === 'sandik' && (k || 0) >= 3)) && P.Haptics.notification) {
          Promise.resolve(P.Haptics.notification({ type: 'SUCCESS' })).catch(() => {});
          return true;
        }
        if (tip === 'yanlis' && P.Haptics.notification) {
          Promise.resolve(P.Haptics.notification({ type: 'ERROR' })).catch(() => {});
          return true;
        }
        if (tip === 'uyari' && P.Haptics.notification) {
          Promise.resolve(P.Haptics.notification({ type: 'WARNING' })).catch(() => {});
          return true;
        }
        const style = tip === 'sandik'
          ? ((k || 0) >= 2 ? 'HEAVY' : (k || 0) >= 1 ? 'MEDIUM' : 'LIGHT')
          : (tip === 'yanlis' ? 'HEAVY' : tip === 'dogru' ? 'MEDIUM' : 'LIGHT');
        Promise.resolve(P.Haptics.impact({ style })).catch(() => {});
        return true;
      } catch (e) { return false; }
    };
    const eskiTit = navigator.vibrate ? navigator.vibrate.bind(navigator) : null;
    navigator.vibrate = function (pattern) {
      if (sakin() || !titAcik()) return false;
      const ms = Array.isArray(pattern) ? Math.max(...pattern.filter((_, i) => i % 2 === 0), 0) : (+pattern || 0);
      if (ms <= 0) return true;
      try {
        if (Array.isArray(pattern) && pattern.length >= 3 && P.Haptics.notification) {
          Promise.resolve(P.Haptics.notification({ type: ms >= 55 ? 'WARNING' : 'SUCCESS' })).catch(() => {
            if (eskiTit) try { eskiTit(pattern); } catch (x) {}
          });
        } else {
          const style = ms >= 22 ? 'HEAVY' : ms >= 12 ? 'MEDIUM' : 'LIGHT';
          Promise.resolve(P.Haptics.impact({ style })).catch(() => {
            if (eskiTit) try { eskiTit(pattern); } catch (x) {}
          });
        }
      } catch (e) {
        if (eskiTit) try { eskiTit(pattern); } catch (x) {}
      }
      return true;
    };
  }

  // Android donanım geri tuşu yönetimi
  let sonGeri = 0;
  if (yerel && P.App && P.App.addListener) {
    P.App.addListener('backButton', () => {
      const pop = document.getElementById('app-menu-pop');
      if (pop && !pop.classList.contains('hidden')) {
        pop.classList.add('hidden');
        const mb = document.getElementById('app-menu-btn');
        if (mb) mb.setAttribute('aria-expanded', 'false');
        return;
      }
      const fb = document.getElementById('fb-ov');
      if (fb && window.__fb && window.__fb.close) { window.__fb.close(); return; }
      const dmn = document.getElementById('dmn');
      if (dmn && dmn.classList.contains('on') && window.__menu && window.__menu.kapat) { window.__menu.kapat(); return; }
      const sp = document.getElementById('siga-panel');
      if (sp) {
        const k = sp.querySelector('[data-close],#ap-close,#ap-x');
        if (k) { k.click(); return; }
      }
      const ust = document.querySelector('.nt-ov [data-close], .skin-ov [data-close]');
      if (ust) { ust.click(); return; }

      const ws = document.getElementById('welcome-screen');
      if (ws && ws.classList.contains('hidden')) {
        if (history.length > 1) history.back();
        else if (typeof goToHome === 'function') goToHome();
        return;
      }
      if (window.__dunya && window.__dunya.acik && window.__dunya.acik() && window.__dunya.ekran() !== 'prof') {
        window.__dunya.git('prof');
        return;
      }
      const now = Date.now();
      if (now - sonGeri < 1800) {
        try { P.App.minimizeApp(); } catch (e) {}
      } else {
        sonGeri = now;
        if (typeof showToast === 'function') showToast('Çıkmak için tekrar geri bas');
      }
    });

    // Uygulama arka plandan dönünce tam ekranı, sesi, bulut eşitlemesini ve APK sürümünü tazele
    P.App.addListener('appStateChange', ({ isActive }) => {
      if (!isActive) {
        try { if (window.__ses && window.__ses.duraklat) window.__ses.duraklat(); } catch (e) {}
        return;
      }
      durumCubugu();
      try { if (typeof audioCtx !== 'undefined' && audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {}); } catch (e) {}
      try { if (window.__ses && window.__ses.surdur) window.__ses.surdur(); } catch (e) {}
      try { if (window.__backup && window.__backup.cloudSync) window.__backup.cloudSync(false); } catch (e) {}
      surumDenetle(false);
    });
  }

  // APK içi yeni sürüm kontrolü: dosyalar cihazdan okunduğu için mobil-surum.json ağdan denetlenir
  const SURUM_URL = 'https://toluhan80.github.io/sigaav/mobil-surum.json', SURUM_ARALIK = 30 * 60e3, SURUM_KAPAT = 'siga_mobil_upd_kapat';
  let sonDenetim = 0;
  function surumBuyuk(a, b) {
    const pa = String(a || '').split(/[.-]/).map(Number), pb = String(b || '').split(/[.-]/).map(Number);
    for (let i = 0, n = Math.max(pa.length, pb.length); i < n; i++) {
      const x = pa[i] || 0, y = pb[i] || 0;
      if (x !== y) return x > y;
    }
    return false;
  }
  async function surumDenetle(zorla) {
    if (!yerel) return;
    if (!zorla && (document.hidden || navigator.onLine === false || Date.now() - sonDenetim < SURUM_ARALIK || document.getElementById('mobil-upd'))) return;
    sonDenetim = Date.now();
    try {
      const info = P.App && P.App.getInfo ? await P.App.getInfo().catch(() => null) : null;
      const mevcutKod = Number(info && info.build) || 0;
      const mevcutSurum = (info && info.version) || window.SIGA_APP_VERSION || '';
      const r = await fetch(SURUM_URL + '?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return;
      const d = await r.json();
      if (!d || typeof d.apkUrl !== 'string' || !/^https:\/\//.test(d.apkUrl)) return;
      const uzakKod = Number(d.versionCode) || 0, uzakSurum = String(d.version || '').trim();
      const yeniMi = (mevcutKod > 0 && uzakKod > 0)
        ? (uzakKod > mevcutKod || (uzakKod === mevcutKod && !!mevcutSurum && surumBuyuk(uzakSurum, mevcutSurum)))
        : (!!uzakSurum && !!mevcutSurum && surumBuyuk(uzakSurum, mevcutSurum));
      if (!yeniMi) return;
      const anahtar = (uzakKod || '') + ':' + uzakSurum;
      try { if (!zorla && sessionStorage.getItem(SURUM_KAPAT) === anahtar) return; } catch (e) {}
      const eski = document.getElementById('mobil-upd'); if (eski) eski.remove();
      const u = document.createElement('div');
      u.id = 'mobil-upd';
      u.setAttribute('role', 'status');
      u.style.cssText = 'position:fixed;left:10px;right:10px;top:max(10px,env(safe-area-inset-top,10px));z-index:420;max-width:32rem;margin:0 auto;background:linear-gradient(90deg,#065f46,#047857);color:#fff;border-radius:16px;padding:12px 14px;font-weight:800;font-size:14px;display:flex;align-items:center;justify-content:space-between;gap:10px;box-shadow:0 10px 30px rgba(0,0,0,.3)';
      const sol = document.createElement('div'); sol.style.cssText = 'min-width:0;flex:1;text-align:left';
      const baslik = document.createElement('div'); baslik.textContent = '🆕 Yeni sürüm yayında' + (uzakSurum ? ' (v' + uzakSurum + ')' : '') + '!';
      sol.appendChild(baslik);
      const not = d.notes ? String(d.notes).trim().slice(0, 90) : '';
      if (not) { const alt = document.createElement('div'); alt.style.cssText = 'font-size:12px;font-weight:600;opacity:.92;margin-top:2px;line-height:1.3'; alt.textContent = not; sol.appendChild(alt); }
      const sag = document.createElement('div'); sag.style.cssText = 'display:flex;gap:6px;flex-shrink:0';
      const indir = document.createElement('button'); indir.type = 'button'; indir.id = 'mobil-upd-go'; indir.textContent = 'İndir';
      indir.style.cssText = 'background:#fff;color:#065f46;border:0;border-radius:10px;padding:7px 12px;font-weight:900;font-size:14px;cursor:pointer';
      indir.onclick = () => { location.href = d.apkUrl; };
      const kapat = document.createElement('button'); kapat.type = 'button'; kapat.id = 'mobil-upd-x'; kapat.setAttribute('aria-label', 'Kapat'); kapat.textContent = '✕';
      kapat.style.cssText = 'background:transparent;color:#fff;border:0;padding:7px 6px;font-weight:900;font-size:14px;cursor:pointer';
      kapat.onclick = () => { try { sessionStorage.setItem(SURUM_KAPAT, anahtar); } catch (e) {} u.remove(); };
      sag.append(indir, kapat); u.append(sol, sag);
      if (document.body) document.body.appendChild(u);
    } catch (e) {}
  }
  if (yerel) setTimeout(() => surumDenetle(false), 6000);

  // Yönetici girişi: Google, uygulama içi pencerede (WebView) hesap seçtirmez. Giriş telefonun tarayıcısında, sitenin mobil-giris.html sayfasında yapılır;
  // sonuç bu girişe özel anahtarla şifrelenip sigaavi://giris adresiyle geri gelir. index.html, Google'ın betiği yerine buradaki id nesnesini kullanır.
  const GIRIS = 'https://toluhan80.github.io/sigaav/mobil-giris.html?v=1', GK = 'siga_mobil_giris', GSURE = 10 * 60e3, EC = { name: 'ECDH', namedCurve: 'P-256' };
  if (yerel) {
    let geri = null, bekleyen = '';
    const $ = i => document.getElementById(i), hata = t => { const e = $('g-err'); if (e) e.textContent = t; else if (t && typeof showToast === 'function') showToast(t); };
    const kod = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), coz = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const sil = () => { try { localStorage.removeItem(GK); } catch (e) {} };
    const aktifAnahtar = () => { try { const a = JSON.parse(localStorage.getItem(GK) || 'null'); return !!(a && a.t && Date.now() - a.t <= GSURE); } catch (e) { return false; } };
    const adresCoz = ham => { const t = String(ham || '').trim(); return /^intent:\/\/giris\?/.test(t) ? t.replace(/^intent:/, 'sigaavi:').split('#')[0] : t; };
    // tarayıcı açıkken Android uygulamayı kapatabilir: anahtar en çok 10 dakika durur, ilk kullanımda silinir
    async function anahtar() {
      const c = await crypto.subtle.generateKey(EC, true, ['deriveKey']), k = kod(await crypto.subtle.exportKey('raw', c.publicKey));
      return { k, j: await crypto.subtle.exportKey('jwk', c.privateKey) };
    }
    const ver = c => { bekleyen = ''; hata(''); const b = $('g-tar'); if (b) { b.disabled = true; b.textContent = 'Giriş yapılıyor…'; } Promise.resolve(geri({ credential: c })).finally(() => { const x = $('g-tar'); if (x) { x.disabled = false; x.textContent = 'Google ile giriş yap'; } }); };
    async function dondu(url) {
      if (!/^sigaavi:\/\/giris\?/.test(url || '')) return;
      const q = new URLSearchParams(url.slice(url.indexOf('?') + 1)); let a = null; try { a = JSON.parse(localStorage.getItem(GK) || 'null'); } catch (e) {}
      if (!a) return; // bu telefonda başlatılmamış ya da zaten kullanılmış giriş
      if (Date.now() - a.t > GSURE) { sil(); return hata('Girişin süresi doldu. Yeniden dene.'); }
      let c = ''; try {
        const an = await crypto.subtle.deriveKey({ name: 'ECDH', public: await crypto.subtle.importKey('raw', coz(q.get('k')), EC, false, []) }, await crypto.subtle.importKey('jwk', a.j, EC, false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
        c = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: coz(q.get('v')) }, an, coz(q.get('d'))));
      } catch (e) { return hata('Giriş tamamlanamadı. Yeniden dene.'); }
      sil(); const kk = $('g-kod-kutu'), ki = $('g-kod-in'); if (kk) kk.style.display = 'none'; if (ki) ki.value = '';
      if (geri && $('g-google')) return ver(c);
      bekleyen = c; // uygulama arada kapanmış: yönetici ekranı açılınca kaldığı yerden sürer
      let n = 0; const t = setInterval(() => { const b = $('g-admin'); if (!bekleyen || ++n > 40) return clearInterval(t); if (b) { clearInterval(t); b.click(); } }, 250);
    }
    window.google = window.google || {};
    window.google.accounts = Object.assign({}, window.google.accounts, { id: {
      initialize(o) { geri = o.callback; },
      renderButton(kutu) {
        const koyu = kutu.classList.contains('gr-go');
        const b = document.createElement('button'); b.type = 'button'; b.id = 'g-tar'; b.className = 'gr-b'; b.textContent = 'Google ile giriş yap';
        if (!koyu) b.style.cssText = 'width:100%;padding:13px;border-radius:14px;background:#047857;color:#fff;font-weight:800';
        const kk = document.createElement('div'); kk.id = 'g-kod-kutu';
        kk.style.cssText = 'display:' + (aktifAnahtar() ? 'flex' : 'none') + ';flex-direction:column;gap:8px;width:100%;padding:10px;border-radius:12px;border:1px solid ' + (koyu ? 'rgba(226,185,91,.35)' : '#d6d3d1') + ';background:' + (koyu ? 'rgba(255,255,255,.06)' : '#f5f5f4') + ';color:' + (koyu ? '#f3efe4' : '#1c1917') + ';text-align:left;box-sizing:border-box';
        const acik = document.createElement('div'); acik.style.cssText = 'font-size:12px;line-height:1.35;font-weight:600;color:' + (koyu ? '#d9d3c3' : '#44403c'); acik.textContent = 'Tarayıcı geri dönmediyse kopyaladığın kodu yapıştır:';
        const inp = document.createElement('input'); inp.type = 'text'; inp.id = 'g-kod-in'; inp.placeholder = 'sigaavi://giris?...'; inp.autocomplete = 'off'; inp.spellcheck = false;
        inp.style.cssText = 'width:100%;min-width:0;padding:9px 10px;border-radius:10px;border:1px solid ' + (koyu ? 'rgba(255,255,255,.22)' : '#a8a29e') + ';background:' + (koyu ? '#0d1510' : '#fff') + ';color:' + (koyu ? '#f3efe4' : '#1c1917') + ';font-size:13px;box-sizing:border-box';
        const satir = document.createElement('div'); satir.style.cssText = 'display:flex;gap:8px;width:100%';
        const yapBtn = document.createElement('button'); yapBtn.type = 'button'; yapBtn.id = 'g-kod-yap'; yapBtn.textContent = 'Panodan yapıştır';
        yapBtn.style.cssText = 'flex:1;min-width:0;min-height:40px;padding:8px 6px;border-radius:10px;border:1px solid ' + (koyu ? 'rgba(226,185,91,.55)' : '#047857') + ';background:transparent;color:' + (koyu ? '#f3efe4' : '#065f46') + ';font-size:13px;font-weight:700';
        const okBtn = document.createElement('button'); okBtn.type = 'button'; okBtn.id = 'g-kod-ok'; okBtn.textContent = 'Tamamla';
        okBtn.style.cssText = 'flex:1;min-width:0;min-height:40px;padding:8px 6px;border-radius:10px;border:0;background:' + (koyu ? '#e2b95b' : '#047857') + ';color:' + (koyu ? '#1b1406' : '#fff') + ';font-size:13px;font-weight:800';
        satir.append(yapBtn, okBtn); kk.append(acik, inp, satir);
        const tamamla = ham => {
          const u = adresCoz(ham);
          if (!/^sigaavi:\/\/giris\?/.test(u)) return hata('Geçersiz giriş kodu. Tarayıcıdaki "Giriş kodunu kopyala" düğmesini kullan.');
          let varMi = false; try { varMi = !!localStorage.getItem(GK); } catch (e) {}
          if (!varMi) return hata('Önce "Google ile giriş yap"a dokunup girişi başlat.');
          dondu(u);
        };
        okBtn.onclick = () => tamamla(inp.value);
        inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); tamamla(inp.value); } };
        yapBtn.onclick = async () => {
          try {
            if (navigator.clipboard && navigator.clipboard.readText) {
              const t = await navigator.clipboard.readText();
              if (t && t.trim()) { inp.value = t.trim(); return tamamla(t); }
            }
          } catch (e) {}
          inp.focus(); hata("Kutuya basılı tutup Yapıştır'a dokun.");
        };
        kutu.style.width = '100%'; kutu.style.flexDirection = 'column'; kutu.style.gap = '10px';
        kutu.replaceChildren(b, kk); if (bekleyen) return ver(bekleyen);
        let a = null; b.disabled = true; const yeni = () => anahtar().then(x => { a = x; b.disabled = false; }).catch(() => hata('Bu telefonda giriş açılamıyor. Paneli tarayıcıdan aç.')); yeni();
        b.onclick = () => { if (!a) return; try { localStorage.setItem(GK, JSON.stringify({ j: a.j, t: Date.now() })); } catch (e) {} kk.style.display = 'flex'; hata(''); location.href = GIRIS + '&k=' + a.k; a = null; b.disabled = true; setTimeout(yeni, 1500); };
      }
    } });
    if (P.App && P.App.addListener) P.App.addListener('appUrlOpen', o => dondu(o && o.url));
    if (P.App && P.App.getLaunchUrl) P.App.getLaunchUrl().then(o => { if (o && o.url) dondu(o.url); }).catch(() => {});
  }

  // Web Push koruması: yerel WebView içinde başarısız web-VAPID istemini bastır
  if (yerel) {
    try { if (!localStorage.getItem('siga_push_asked')) localStorage.setItem('siga_push_asked', '1'); } catch (e) {}
    document.addEventListener('click', e => {
      const b = e.target && e.target.closest && e.target.closest('#app-menu-push');
      if (!b || ('PushManager' in window)) return;
      e.stopPropagation();
      e.preventDefault();
      if (typeof showToast === 'function') showToast('Bildirimler tarayıcı sürümünde çalışır; mobil bildirim yakında eklenecek.');
    }, true);
    const basla = () => {
      const fs = document.getElementById('app-menu-fs');
      if (fs) fs.remove();
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();
  }

  window.__mobil = {
    yerel,
    platform: (Cap && Cap.getPlatform && Cap.getPlatform()) || 'web',
    get surum() { return window.SIGA_APP_VERSION || ''; },
    durumCubugu,
    surumDenetle: () => surumDenetle(true)
  };
})();
