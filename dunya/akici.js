/* Akıcılık: yumuşak ekran girişi, dokunma karşılığı, tek hız düzeni, hafif efekt, resimleri önceden indirme. */
(function () {
  const R = document.documentElement, sakin = () => R.classList.contains('anim-calm');
  document.head.appendChild(document.createElement('style')).textContent = `
    :root{--h-dokun:.1s;--h-pencere:.2s;--h-ekran:.3s}
    :is(button,[role="button"]){touch-action:manipulation}
    html:not(.anim-calm) :is(button,[role="button"]):not(:disabled):active{scale:.97}
    html:not(.anim-calm) #dun .d-ek{transition:opacity var(--h-ekran),visibility var(--h-ekran)}
    html:not(.anim-calm) #dun :is(#cal-ac,#ktp-ac){transition:opacity var(--h-ekran)}
    html:not(.anim-calm) #cel-ov{animation-duration:var(--h-pencere)}
    html:not(.anim-calm) #lnc-ov{animation-duration:var(--h-ekran)}
    html:is(.gk-0,.gk-1,.gk-2) *{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
    html:is(.gk-0,.gk-1,.gk-2) #app-strip{background:rgba(250,247,240,.96)!important}
    html.dark:is(.gk-0,.gk-1,.gk-2) #app-strip{background:rgba(29,47,54,.96)!important}
    @keyframes akPop{0%{transform:scale(1)}45%{transform:scale(1.045)}100%{transform:scale(1)}}
    @keyframes akSars{0%,100%{transform:translateX(0)}20%{transform:translateX(-6px)}45%{transform:translateX(5px)}70%{transform:translateX(-3px)}}
    html:not(.anim-calm) .ak-pop{animation:akPop .22s cubic-bezier(.22,1,.36,1)}
    html:not(.anim-calm) .ak-sars{animation:akSars .26s ease-out}
    .kb-mil{position:fixed;left:50%;z-index:65;pointer-events:none;padding:6px 16px;border-radius:999px;font:900 16px/1.2 Inter,system-ui,sans-serif;color:#1a1208;background:linear-gradient(135deg,#fde68a,#f59e0b);border:2px solid #fff6d6;box-shadow:0 8px 22px rgba(0,0,0,.45);white-space:nowrap}`;
  addEventListener('touchstart', () => {}, { passive: true }); // iPhone'da basılı görünüm için gerekli

  // Semantik dokunsal titreşim: APK'da yerel Capacitor Haptics, web'de navigator.vibrate
  const K_TIT = 'siga_haptic_v1';
  let titAcik = true;
  try { titAcik = localStorage.getItem(K_TIT) !== '0'; } catch (e) {}
  const KALIP = { dokun: 8, dogru: 14, seri: [14, 35, 22], yanlis: [26, 45, 26], uyari: [18, 30, 18], odul: [18, 40, 28], zafer: [20, 40, 35] };
  function titret(tip, k) {
    if (!titAcik || sakin() || matchMedia('(prefers-reduced-motion:reduce)').matches) return false;
    if (typeof window.__mobilHaptic === 'function') return window.__mobilHaptic(tip, k);
    if (!navigator.vibrate) return false;
    const p = tip === 'sandik' ? ((k || 0) >= 3 ? [18, 35, 30] : 14 + (k || 0) * 8) : (KALIP[tip] || 10);
    try { return !!navigator.vibrate(p); } catch (x) { return false; }
  }
  titret.acik = () => titAcik;
  titret.ayarla = v => {
    titAcik = typeof v === 'boolean' ? v : !titAcik;
    try { localStorage.setItem(K_TIT, titAcik ? '1' : '0'); } catch (e) {}
    const b = document.getElementById('app-menu-haptic');
    if (b) b.textContent = '📳 Titreşim: ' + (titAcik ? 'Açık' : 'Kapalı');
    if (titAcik) titret('dokun');
    return titAcik;
  };
  window.__titret = titret;
  function titMenuEkle() {
    const pop = document.getElementById('app-menu-pop');
    if (!pop || document.getElementById('app-menu-haptic')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.id = 'app-menu-haptic';
    b.style.cssText = 'display:block;width:100%;text-align:left;padding:10px 12px;border-radius:10px;font-weight:800;font-size:14px;background:transparent;min-height:44px';
    b.textContent = '📳 Titreşim: ' + (titAcik ? 'Açık' : 'Kapalı');
    b.onclick = () => { pop.classList.add('hidden'); titret.ayarla(); };
    pop.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', titMenuEkle); else titMenuEkle();
  addEventListener('pointerdown', e => { const b = e.target && e.target.closest && e.target.closest('.d-btn,#d-git,.option-btn,.d-oyl button'); if (b && !b.disabled) titret('dokun'); }, { passive: true });

  // Yeni açılan ekran solarak gelir. Ekranı açan kod değişmez, yalnız görünüşe eklenir.
  const gir = el => { if (!sakin() && el.animate && !document.hidden) el.animate([{ opacity: .15 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' }); };
  const mo = new MutationObserver(L => { const ilk = new Map(); for (const m of L) if (!ilk.has(m.target)) ilk.set(m.target, m.oldValue || ''); ilk.forEach((once, e) => { if (/(^| )hidden( |$)/.test(once) && !e.classList.contains('hidden')) gir(e); }); });
  document.querySelectorAll('[id$="-screen"]').forEach(e => mo.observe(e, { attributes: true, attributeFilter: ['class'], attributeOldValue: true }));
  const dmn = document.getElementById('dmn');
  if (dmn) new MutationObserver(() => { if (dmn.classList.contains('on') && dmn.firstElementChild) gir(dmn); }).observe(dmn, { attributes: true, attributeFilter: ['data-sayfa'] });

  // Sık açılan sayfaların resimleri boş anda, sırayla indirilir. Zayıf telefonda ve veri tasarrufunda yapılmaz.
  const c = navigator.connection;
  setTimeout(() => {
    if ((navigator.deviceMemory && navigator.deviceMemory <= 2) || (c && c.saveData) || R.classList.contains('gk-0') || !window.__kalite || !window.__dunya) return;
    const w = window.__dunya.tema(), L = ['calis', 'canli', 'rutbe', 'mk-ortak'].concat(w ? ['mk-' + w] : []);
    const sira = () => { const a = L.shift(); if (!a) return; const i = new Image(); i.onload = i.onerror = () => setTimeout(sira, 250); i.src = window.__kalite.img(a); };
    sira();
  }, 6000);
})();
