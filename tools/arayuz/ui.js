  <script>
  (function () {
    const R = document.documentElement, $ = id => document.getElementById(id), DK = 'siga_ui_v1', PV = !!window.__UI_PREVIEW;
    const L = [['', 'Kervan Yolu', '#F5B02E', '#0B726D', '#6B2A14', '7px'], ['arena', 'Sîga Arenası', '#F59E0B', '#BE123C', '#0F172A', '6px'], ['saha', 'Şampiyonlar Sahası', '#065F46', '#E0A21B', '#123B2C', '4px'], ['blok', 'Blok Atölyesi', '#1E6B3E', '#DDA02A', '#3A352D', '0'], ['murekkep', 'Mürekkep ve Pirinç', '#FFFDF8', '#184E3B', '#B0965A', '50% 0 50% 0']];
    const ok = id => !!id && L.some(x => x[0] === id), nm = id => (L.find(x => x[0] === (id || '')) || L[0])[1];
    const member = () => { try { return sessionStorage.getItem('siga_role') === 'member' && !!window.__sigaCode.get(); } catch (e) { return false; } };
    let trial = null; // markette denenen
    function saved() {
      if (PV) try { return sessionStorage.getItem('siga_ui_pv') || ''; } catch (e) { return ''; }
      if (member() && window.__mkt) { const o = window.__mkt.state(), k = o.on.ui, id = String(k || '').replace('ui_', ''); return ok(id) && o.own[k] != null ? id : ''; }
      let v = ''; try { v = localStorage.getItem(DK) || ''; } catch (e) {} return ok(v) ? v : '';
    }
    function apply(id) {
      id = ok(id) ? id : ''; if ((R.getAttribute('data-ui') || '') === id) return; if (id) R.setAttribute('data-ui', id); else R.removeAttribute('data-ui');
      R.classList.toggle('kv', !id); if (window.__kv && window.__kv.reset) window.__kv.reset(); R.classList.remove('u-anim'); void R.offsetWidth; R.classList.add('u-anim'); setTimeout(() => R.classList.remove('u-anim'), 260); pick();
    }
    function sync() { const s = saved(); if (trial == null && !PV) try { if (s) localStorage.setItem(DK, s); else localStorage.removeItem(DK); } catch (e) {} apply(trial != null ? trial : s); }
    function set(id) { // yalnızca sahip olunan arayüz takılabilir
      trial = null; id = ok(id) ? id : '';
      if (PV) { try { sessionStorage.setItem('siga_ui_pv', id); } catch (e) {} } else if (!id) window.__mkt.wear('ui_kervan', true); else if (window.__mkt.owns('ui_' + id)) window.__mkt.wear('ui_' + id, true); else return false;
      sync(); showToast('🎨 Arayüz: ' + nm(id)); return true;
    }
    const sw = x => '<span class="u-sw" style="--c1:' + x[2] + ';--c2:' + x[3] + ';--c3:' + x[4] + ';--rr:' + x[5] + '"></span>';
    function pick() { // ⋮ menüsündeki seçici
      const d = $('theme-controls-dock'), m = $('app-menu-pop'); if (!d || !m || !m.contains(d)) return; let p = $('ui-pick'); const show = PV || (member() && !(window.__featOff && window.__featOff('mkt'))); if (!show) { if (p) p.remove(); return; }
      const cur = saved(), own = x => PV || !x[0] || window.__mkt.owns('ui_' + x[0]), k = cur + L.map(own); if (p && p.dataset.k === k) return; if (!p) { p = document.createElement('div'); p.id = 'ui-pick'; d.before(p); p.onclick = e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); if (!set(b.dataset.u)) { document.body.click(); window.__mkt.open('ui', 'ui_' + b.dataset.u); } }; }
      p.dataset.k = k; p.innerHTML = '<b>Arayüz seç</b><div class="g">' + L.map(x => '<button type="button" data-u="' + x[0] + '" class="' + (x[0] === cur ? 'on' : '') + '">' + sw(x) + '<span style="flex:1">' + x[1] + '</span>' + (x[0] === cur ? '✓' : own(x) ? '' : '🔒') + '</button>').join('') + '</div>';
    }
    // markette görünen küçük ekran çizimi
    const mini = id => { const M = { '': ['#F3C98A', '#FFF3D9', '#8C4A22', '#0B726D', '#F5B02E', 6], arena: ['#EBF0F5', '#FFFFFF', '#0F172A', '#BE123C', '#F59E0B', 5], saha: ['#0B6B4A', '#FFFFFF', '#123B2C', '#065F46', '#E0A21B', 3], blok: ['#CFC5B0', '#F7F4EE', '#3A352D', '#1E6B3E', '#DDA02A', 0], murekkep: ['#F1EADC', '#FFFDF8', '#B0965A', '#184E3B', '#D09A3E', 2] }[id], [b, s, e, c, g, r] = M;
      const bg = { '': '<path d="M0 46Q30 30 62 44T130 36T170 44V112H0Z" fill="#DB9A4C"/><circle cx="128" cy="20" r="10" fill="#FFF1C4"/>', arena: '<path d="M-10 60L70 -20M30 100L150 -20M90 120L190 20" stroke="#0F172A" stroke-opacity=".08" stroke-width="12"/>', saha: '<path d="M0 0H20V112H0ZM40 0H60V112H40ZM80 0H100V112H80ZM120 0H140V112H120Z" fill="#fff" fill-opacity=".07"/><circle cx="80" cy="16" r="20" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/><path d="M0 16H160" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>', blok: '<path d="M0 32H16V22H40V30H64V14H88V24H120V16H144V28H160V46H0Z" fill="#1E6B3E"/><path d="M0 46H160V56H0Z" fill="#8A6A45"/>', murekkep: '<g fill="none" stroke="#B0965A" stroke-width="1.4" transform="translate(80 18)"><rect x="-13" y="-13" width="26" height="26"/><rect x="-13" y="-13" width="26" height="26" transform="rotate(45)"/></g>' }[id], rc = (x, y, w, h, f, st) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + f + '"' + (st ? ' stroke="' + e + '" stroke-width="2"' : '') + '/>';
      return '<span class="u-mini"><svg viewBox="0 0 160 112" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="160" height="112" fill="' + b + '"/>' + bg + rc(10, 36, 140, 28, c, 1) + rc(96, 44, 46, 13, g, 0) + rc(16, 43, 48, 5, '#fff', 0) + rc(16, 52, 32, 4, 'rgba(255,255,255,.6)', 0) + rc(10, 70, 66, 34, s, 1) + rc(84, 70, 66, 34, s, 1) + rc(17, 77, 14, 14, g, 0) + rc(91, 77, 14, 14, c, 0) + rc(35, 80, 32, 4, e, 0) + rc(109, 80, 32, 4, e, 0) + '</svg></span>'; };
    window.__ui = { list: L.map(x => ({ id: x[0] || 'kervan', name: x[1] })), get: () => R.getAttribute('data-ui') || 'kervan', set, apply: sync, mini, name: nm, cur: saved, preview: id => { trial = id == null ? null : (ok(id) ? id : ''); sync(); }, pv: PV };
    sync(); setInterval(() => { sync(); pick(); }, 1500); const am = $('app-menu-btn'); if (am) am.addEventListener('click', () => setTimeout(pick, 0));
    // soru ekranında desen kapalı; doğru şıkka işaret
    const q = $('quiz-screen'), qz = () => R.classList.toggle('u-quiz', !!q && !q.classList.contains('hidden')); if (q) { new MutationObserver(qz).observe(q, { attributes: true, attributeFilter: ['class'] }); qz(); }
    const seal = () => document.querySelectorAll('.option-btn').forEach(b => { const l = b.querySelector('.opt-letter'); b.classList.toggle('is-ok', !!l && l.classList.contains('bg-emerald-600')); }); document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.option-btn')) setTimeout(seal, 30); });
    if (PV) { // yalnızca deneme sayfası
      const b = document.createElement('button'); b.id = 'u-pv'; b.type = 'button'; b.textContent = '🎨'; b.setAttribute('aria-label', 'Arayüz önizleme'); document.body.appendChild(b);
      const draw = () => { let p = $('u-pvb'); if (!p) { p = document.createElement('div'); p.id = 'u-pvb'; document.body.appendChild(p); } const c = saved(); p.innerHTML = '<p><b>Deneme sayfası.</b> Burada arayüz değiştirmek ücretsizdir, Dirhem harcanmaz.</p><div class="g">' + L.map(x => '<button type="button" data-u="' + x[0] + '" class="' + (x[0] === c ? 'on' : '') + '">' + x[1] + '</button>').join('') + '<button type="button" data-x="dark">' + (R.classList.contains('dark') ? '☀️ Aydınlık' : '🌙 Karanlık') + '</button></div><button type="button" data-x="kapat" style="width:100%;margin-top:8px">Kapat</button>'; };
      b.onclick = () => { if ($('u-pvb')) $('u-pvb').remove(); else draw(); }; document.addEventListener('click', e => { const t = e.target.closest('#u-pvb button'); if (!t) return; e.stopPropagation(); if (t.dataset.x === 'kapat') return $('u-pvb').remove(); if (t.dataset.x === 'dark') { const d = $('theme-toggle-btn'); if (d) d.click(); } else set(t.dataset.u); draw(); }, true);
    }
  })();
  </script>
