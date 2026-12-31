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

  // Titreşim köprüsü: akici.js ve kovala.js içindeki navigator.vibrate çağrılarını yerel Haptics'e yönlendirir
  if (yerel && P.Haptics) {
    const eskiTit = navigator.vibrate ? navigator.vibrate.bind(navigator) : null;
    navigator.vibrate = function (pattern) {
      if (sakin()) return false;
      const ms = Array.isArray(pattern) ? Math.max(...pattern.filter((_, i) => i % 2 === 0), 0) : (+pattern || 0);
      if (ms <= 0) return true;
      try {
        const style = ms >= 22 ? 'HEAVY' : ms >= 12 ? 'MEDIUM' : 'LIGHT';
        Promise.resolve(P.Haptics.impact({ style })).catch(() => {
          if (eskiTit) try { eskiTit(pattern); } catch (x) {}
        });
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

    // Uygulama arka plandan dönünce tam ekranı, sesi ve bulut eşitlemesini tazele
    P.App.addListener('appStateChange', ({ isActive }) => {
      if (!isActive) return;
      durumCubugu();
      try { if (typeof audioCtx !== 'undefined' && audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {}); } catch (e) {}
      try { if (window.__backup && window.__backup.cloudSync) window.__backup.cloudSync(false); } catch (e) {}
    });
  }

  // Yönetici girişi: Google, uygulama içi pencerede (WebView) hesap seçtirmez. Giriş telefonun tarayıcısında, sitenin mobil-giris.html sayfasında yapılır;
  // sonuç bu girişe özel anahtarla şifrelenip sigaavi://giris adresiyle geri gelir. index.html, Google'ın betiği yerine buradaki id nesnesini kullanır.
  const GIRIS = 'https://toluhan80.github.io/sigaav/mobil-giris.html?v=1', GK = 'siga_mobil_giris', GSURE = 10 * 60e3, EC = { name: 'ECDH', namedCurve: 'P-256' };
  if (yerel) {
    let geri = null, bekleyen = '';
    const $ = i => document.getElementById(i), hata = t => { const e = $('g-err'); if (e) e.textContent = t; else if (t && typeof showToast === 'function') showToast(t); };
    const kod = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), coz = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const sil = () => { try { localStorage.removeItem(GK); } catch (e) {} };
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
      sil(); if (geri && $('g-google')) return ver(c);
      bekleyen = c; // uygulama arada kapanmış: yönetici ekranı açılınca kaldığı yerden sürer
      let n = 0; const t = setInterval(() => { const b = $('g-admin'); if (!bekleyen || ++n > 40) return clearInterval(t); if (b) { clearInterval(t); b.click(); } }, 250);
    }
    window.google = window.google || {};
    window.google.accounts = Object.assign({}, window.google.accounts, { id: {
      initialize(o) { geri = o.callback; },
      renderButton(kutu) {
        const b = document.createElement('button'); b.type = 'button'; b.id = 'g-tar'; b.className = 'gr-b'; b.textContent = 'Google ile giriş yap';
        if (!kutu.classList.contains('gr-go')) b.style.cssText = 'width:100%;padding:13px;border-radius:14px;background:#047857;color:#fff;font-weight:800';
        kutu.style.width = '100%'; kutu.replaceChildren(b); if (bekleyen) return ver(bekleyen);
        let a = null; b.disabled = true; const yeni = () => anahtar().then(x => { a = x; b.disabled = false; }).catch(() => hata('Bu telefonda giriş açılamıyor. Paneli tarayıcıdan aç.')); yeni();
        b.onclick = () => { if (!a) return; try { localStorage.setItem(GK, JSON.stringify({ j: a.j, t: Date.now() })); } catch (e) {} hata(''); location.href = GIRIS + '&k=' + a.k; a = null; b.disabled = true; setTimeout(yeni, 1500); };
      }
    } });
    if (P.App && P.App.addListener) P.App.addListener('appUrlOpen', o => dondu(o && o.url));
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
    durumCubugu
  };
})();
