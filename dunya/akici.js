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
    html.dark:is(.gk-0,.gk-1,.gk-2) #app-strip{background:rgba(29,47,54,.96)!important}`;
  addEventListener('touchstart', () => {}, { passive: true }); // iPhone'da basılı görünüm için gerekli
  addEventListener('pointerdown', e => { if (sakin() || !navigator.vibrate) return; const b = e.target && e.target.closest && e.target.closest('.d-btn,#d-git,.option-btn,.d-oyl button'); if (b && !b.disabled) try { navigator.vibrate(8); } catch (x) {} }, { passive: true });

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
