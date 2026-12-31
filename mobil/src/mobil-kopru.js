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

  function durumCubugu(renk) {
    if (!yerel || !P.StatusBar) return;
    const c = renk || RENK[R.dataset.dunya] || RENK.kok;
    try { P.StatusBar.setOverlaysWebView({ overlay: true }); } catch (e) {}
    try { P.StatusBar.setBackgroundColor({ color: c }); } catch (e) {}
    try { P.StatusBar.setStyle({ style: 'DARK' }); } catch (e) {}
    try { P.StatusBar.hide(); } catch (e) {}
  }

  // Durum çubuğunu aktif dünyanın rengine uydur
  if (yerel && P.StatusBar) {
    durumCubugu();
    new MutationObserver(() => durumCubugu()).observe(R, { attributes: true, attributeFilter: ['data-dunya'] });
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

  // Yönetici Google girişi notu: Google, gömülü WebView girişini kısıtlar
  function yoneticiNotu() {
    if (!yerel) return;
    const box = document.getElementById('g-google');
    if (!box || box.dataset.mobilNot) return;
    box.dataset.mobilNot = '1';
    const d = document.createElement('div');
    d.style.cssText = 'margin:8px 0 10px;padding:10px 12px;border-radius:12px;background:rgba(245,158,11,.14);border:1px solid rgba(245,158,11,.4);font-size:12.5px;line-height:1.45;text-align:center';
    d.innerHTML = '<b>Not:</b> Google, uygulama içi pencerede girişi kısıtlayabilir. Yönetici paneli için tarayıcıda açabilirsiniz.';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'Tarayıcıda Aç';
    btn.style.cssText = 'display:block;width:100%;margin-top:8px;padding:9px 12px;border-radius:10px;background:#047857;color:#fff;font-weight:800;font-size:13px';
    btn.onclick = () => { window.open('https://toluhan80.github.io/sigaav/', '_blank'); };
    d.appendChild(btn);
    box.after(d);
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
      yoneticiNotu();
      new MutationObserver(yoneticiNotu).observe(document.body, { childList: true, subtree: true });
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
