/* İç menüler: ilk denemenin düzeni, asıl uygulamanın verisi ve işlevleri. */
(function () {
  const $ = i => document.getElementById(i), R = document.documentElement, D = () => window.__dunya, M = () => window.__mkt;
  const e = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';'), nf = n => (+n || 0).toLocaleString('tr-TR'), ik = k => D().ikon(k), puan = () => (typeof userProfile !== 'undefined' && userProfile && +userProfile.totalScore) || 0;
  let simdi = '', sek = 'kos', sec = '', syf = 0, sira = 'w', fik = 'k', yedek = null;
  const kap = document.createElement('div'); kap.id = 'dmn'; kap.className = 'dm dm-dn';
  const BAS = { market: 'Market', sira: 'Sıralama', fikir: 'Fikir verenler', rutbe: 'Rütbe yolu', prof: 'Profilim', grafik: 'Grafik kalitesi', calis: 'Çalışma', ferman: 'Fermanlar', gunun: 'Günün Avı' };
  const ust = (ad, para = true) => '<header class="dm-ust"><button type="button" data-geri aria-label="Geri">' + ik('sol') + '</button><h2>' + ad + '</h2>' + (para ? '<span aria-label="Dirhem"><i></i>' + nf(M() ? M().balance() : 0) + '</span>' : '') + '</header>';

  // ---- sayfalı liste: ekrana sığan kadar satır, kalanı ‹ › ile. kendi: açılışta gösterilecek satır
  function sayfala(l, kendi, o2) {
    const R0 = [...l.children].filter(x => !x.matches('h3')); let s = l.nextElementSibling; if (s && s.classList.contains('dm-s')) s.remove(); R0.forEach(x => { x.hidden = false; }); if (l.scrollHeight <= l.clientHeight + 1) return;
    s = document.createElement('div'); s.className = 'dm-s'; s.innerHTML = '<button type="button" aria-label="Önceki">' + ik('sol') + '</button><b></b><button type="button" aria-label="Sonraki">' + ik('sag') + '</button>'; l.after(s);
    const H = l.clientHeight, S = [[]]; let y = 0; R0.forEach(x => { const h = x.offsetHeight + 6; if (y && y + h - 6 > H) { S.push([]); y = 0; } S[S.length - 1].push(x); y += h; });
    if (o2 && o2.dolu && S.length > 1) { const m = Math.max(...S.map(p => p.length)); S.length = 0; for (let b = R0.length; b > 0; b -= m) S.unshift(R0.slice(Math.max(0, b - m), b)); if (S[0].length < m) S[0] = R0.slice(0, m); }
    let n = Math.max(0, S.findIndex(p => p.includes(kendi))); if (o2 && o2.n) n = Math.min(o2.n, S.length - 1); const [o, i] = s.querySelectorAll('button'), yaz = () => { R0.forEach(x => { x.hidden = !S[n].includes(x); }); s.querySelector('b').textContent = n + 1 + ' / ' + S.length; o.disabled = !n; i.disabled = n > S.length - 2; if (o2) o2.n = n; };
    o.onclick = ev => { ev.stopPropagation(); n--; yaz(); }; i.onclick = ev => { ev.stopPropagation(); n++; yaz(); }; yaz();
  }
  const satir = (no, ad, alt, sag, ben, ek) => '<' + (ek ? 'button type="button" ' + ek : 'div') + ' class="dm-r' + (ben ? ' ben' : '') + '"><span class="n n' + no + '">' + no + '</span><span><b>' + e(ad) + '</b>' + (alt ? '<small>' + e(alt) + '</small>' : '') + '</span>' + sag + '</' + (ek ? 'button' : 'div') + '>';

  // ---- MARKET
  const K = window.__kusam, SEK = [['kos', 'Kuşam', []], ['dunya', 'Dünya', ['dunya']], ['ring', 'Çerçeve', ['ring']], ['badge', 'Rozet', ['badge']], ['title', 'Unvan', ['title']], ['box', 'Kutu', []]];
  // ürün resimleri: her dünyanın dokuz ürünü tek resimde (3x3): üç rozet, üç unvan, konfeti, iki çerçeve. Ortak olanlar mk-ortak
  const MK3 = ['r0', 'r1', 'r2', 'u0', 'u1', 'u2', 'f', 'c0', 'c1'], MKO = ['r_test', 'r_duel', 'r_yol', 'u_duello', 'box1', 'box2', 'box3'];
  const urun = (id, c) => { const o = MKO.indexOf(id), m = /^(kok|kale|rasat|endulus|kalyon|sefer|bozkir)_(\w+)$/.exec(id), n = o >= 0 ? o : m ? MK3.indexOf(m[2]) : -1; return n < 0 ? '' : '<i class="u3 ' + (c || '') + '" style="background-image:url(dunya/img/mk-' + (o >= 0 ? 'ortak' : m[1]) + '.webp);background-position:' + n % 3 * 50 + '% ' + Math.floor(n / 3) * 50 + '%"></i>'; };
  // takılı rozet: başkasında görünüm kodundan, kendinde takılı eşyadan. Eski rozetlerin resmi yoktur, onlar boş döner
  window.__rozet = x => urun(K.rozetId(x), 'kck'); window.__rozetim = () => urun(K.takili().badge || '', 'kck');
  function marketUst() {
    const m = M(), I = K.esya(), st = m.state(), bal = m.balance(), kutu = sek === 'box';
    const on = K.takili(), i = I[sec], dnm = i && i.k === 'dunya'; if (i && !dnm) on[i.k] = sec; const simdiki = D().tema(); const un = I[on.title], roz = I[on.badge];
    const yazi = dnm ? '<b>' + e(i.n) + '</b>' + (i.d === simdiki ? 'Şu an bu dünyadasın.' : st.own[sec] != null ? 'Bu dünya senin. Geç düğmesine bas.' : bal < i.p ? nf(i.p - bal) + ' dirhem daha gerekiyor.' : nf(i.p) + ' dirhem. Almak için fiyata bir kez daha dokun.') : sek === 'dunya' && !i ? 'Yeni bir dünya al: kendi karakteri, haritası ve eşyalarıyla gelir.' : i ? '<b>' + e(i.n) + '</b>' + (st.own[sec] != null ? 'Bu sende var.' : i.e ? e(i.h || 'Satılmaz, başarıyla kazanılır.') : bal < i.p ? i.p - bal + ' dirhem daha gerekiyor.' : 'Beğendiysen satın al.') : kutu ? 'Kutudan sende olmayan bir eşya çıkar.' : 'Eşyaya dokun, önce üzerinde gör.';
    return '<div class="kb">' + (dnm ? '<span class="kp"><img src="dunya/img/pro-' + i.d + '.webp" alt="" decoding="async"></span>' : K.resim(on, 1)) + '</div><div class="ky' + (i && i.r3 ? ' byk' : '') + '">' + (i && i.r3 ? '<span class="ek3" data-dn="' + i.r3 + '">' + K.kucuk(sec) + '</span>' : '') + '<h3>' + e(window.__sade.veri().ad || 'Oyuncu') + (roz ? ' ' + (urun(on.badge, 'kck') || '<span>' + roz.g + '</span>') : '') + '</h3>' + (un ? '<em>' + e(un.n) + '</em>' : '') + '<p>' + yazi + '</p></div>';
  }
  function marketOnizle() {
    const cz = kap.querySelector('.mk .dm-cz'); if (!cz) return ciz();
    cz.innerHTML = marketUst(); K.don(kap);
    const m = M(), I = K.esya(), st = m.state(), simdiki = D().tema();
    kap.querySelectorAll('.mk .dm-u').forEach(u => {
      const b = u.querySelector('[data-dene]'); if (!b) return; const id = b.dataset.dene, x = I[id]; if (!x) return;
      const on = sek === 'dunya' ? (sec === id || x.d === simdiki) : (sec === id || (st.own[id] != null && st.on[x.k] === id));
      u.classList.toggle('on', on);
    });
  }
  function market() {
    SEK[0][2] = K.yuva(); const m = M(), I = K.esya(), st = m.state(), bal = m.balance(), T = SEK.find(x => x[0] === sek), kutu = sek === 'box', L = kutu ? Object.keys(m.boxes).concat(Object.keys(I).filter(k => I[k].k === 'fx')) : Object.keys(I).filter(k => T[2].includes(I[k].k)).sort((a, b) => (I[a].e ? 1e6 : I[a].p || 0) - (I[b].e ? 1e6 : I[b].p || 0)), son = Math.max(1, Math.ceil(L.length / 6)); syf = Math.min(syf, son - 1);
    const simdiki = D().tema(), var3 = (id, y) => window.__esya3 ? window.__esya3.kutu(id, y) : y;
    const hucre = id => {
      if (sek === 'dunya') { const x = I[id], has = st.own[id] != null, bu = x.d === simdiki; return '<div class="dm-u' + (sec === id || bu ? ' on' : '') + '"><button type="button" class="r dh" data-dene="' + id + '" aria-label="' + e(x.n) + '"><i style="background-image:url(dunya/img/k0/' + x.d + '.webp)"></i><img src="dunya/img/pro-' + x.d + '.webp" alt="" decoding="async">' + (has ? '' : '<s>' + ik('kilit') + '</s>') + '</button><b>' + e(x.n) + '</b><button type="button" class="al' + (has && !bu ? ' y' : '') + '" data-al="' + id + '"' + (bu ? ' disabled' : '') + '>' + (bu ? 'Buradasın' : has ? 'Geç' : '<i class="pr"></i>' + nf(x.p)) + '</button></div>'; }
      if (kutu && m.boxes[id]) { const b = m.boxes[id], n = m.boxPool(id).length; return '<div class="dm-u"><div class="r">' + (urun(id) || var3(id, b.g)) + '</div><b>' + e(b.n) + '</b><small>' + b.min + '–' + b.max + ' değerinde</small><button type="button" class="al" data-kutu="' + id + '"' + (n ? '' : ' disabled') + '>' + (n ? b.p + ' dirhem' : 'Hepsi sende') + '</button></div>'; }
      const x = I[id], has = st.own[id] != null, w = has && st.on[x.k] === id;
      return '<div class="dm-u' + (sec === id || w ? ' on' : '') + '"><button type="button" class="r" data-dene="' + id + '" aria-label="' + e(x.n) + ' dene">' + (x.r3 ? K.kucuk(id) : x.k === 'ring' ? '<span class="kh u3c">' + K.resim({}) + urun(id) + '</span>' : urun(id) ? urun(id) : x.e ? var3(id, x.g) : '<span class="eg">' + x.g + '</span>') + '</button><b>' + e(x.n) + '</b><button type="button" class="al' + (has && !w ? ' y' : '') + '" data-al="' + id + '"' + (x.e && !has ? ' disabled' : '') + '>' + (w ? 'Çıkar' : has ? 'Tak' : x.e ? nf(Math.min(x.e[1], x.e[0]())) + ' / ' + x.e[1] : x.p + ' dirhem') + '</button></div>';
    };
    return '<div class="dm-ic mk"><div class="dm-k dm-cz">' + marketUst() + '</div><div class="dm-sek" role="tablist">' + SEK.map(x => '<button type="button" role="tab" data-sek="' + x[0] + '" aria-selected="' + (x[0] === sek) + '">' + x[1] + '</button>').join('') + '</div><div class="dm-gr" data-n="' + L.length + '">' + L.slice(syf * 6, syf * 6 + 6).map(hucre).join('') + '</div>' +
      (son > 1 ? '<div class="dm-s" style="color:#fff"><button type="button" data-syf="-1" aria-label="Önceki"' + (syf ? '' : ' disabled') + '>' + ik('sol') + '</button><b>' + (syf + 1) + ' / ' + son + '</b><button type="button" data-syf="1" aria-label="Sonraki"' + (syf < son - 1 ? '' : ' disabled') + '>' + ik('sag') + '</button></div>' : '') + '</div>';
  }
  function al(id) { const m = M(), i = K.esya()[id], st = m.state(); if (i.k === 'dunya') { if (st.own[id] != null) { sec = ''; D().gec(i.d); } else if (sec !== id || m.balance() < i.p) sec = id; else if (m.buy(id)) showToast('🎉 ' + i.n + ' dünyası açıldı!'); return ciz(); }
    if (st.own[id] != null) { K.tak(id, st.on[i.k] !== id); sec = ''; } else if (m.buy(id)) { sec = id; K.tak(id, true); } else showToast(i.p - m.balance() + ' dirhem daha gerekiyor.'); ciz(); }
  function kutuAc(id) { const m = M(), b = m && m.boxes[id]; if (!b) return; const n = b.p - m.balance(); if (n > 0) return showToast(n + ' dirhem daha gerekiyor.'); const w = m.box(id), x = w ? K.esya()[w] : null; if (x) { sek = SEK.find(s => s[2].includes(x.k)) ? SEK.find(s => s[2].includes(x.k))[0] : 'box'; sec = w; syf = 0; showToast('🎉 Kutudan çıktı: ' + x.n); } ciz(); }

  // ---- SIRALAMA ve FİKİR VERENLER: asıl pencere görünmeden açılır, içindekiler buraya satır satır taşınır
  const golge = () => document.querySelector('.nt-ov.golge'), golgeSil = () => document.querySelectorAll('.nt-ov.golge').forEach(x => x.remove());
  function golgeAc(f) { golgeSil(); f(); const g = [...document.querySelectorAll('.nt-ov')].pop(); if (!g) return; g.classList.add('golge'); let b = 0; new MutationObserver(() => { if (b) return; b = setTimeout(() => { b = 0; if (g.isConnected && (simdi === 'sira' || simdi === 'fikir')) ciz(true); }, 60); }).observe(g.firstChild, { childList: true, subtree: true }); }
  const oz = (x, s) => { const y = x.querySelector(s); return y ? y.textContent.trim() : ''; };
  // ortak parçalar: kürsü, sıra satırı. Kişi: { no, id, ad, ben, av, v (sayı), birim, alt, iz }
  const DENEME = () => !!window.__denemeBulutu;   // örnek kişiler yalnız denemede, liste boşken gösterilir
  const bas = ad => e(ad.replace(/^Örnek /, '').split(/\s+/).map(x => x[0] || '').slice(0, 2).join('').toLocaleUpperCase('tr'));
  const yuz = x => '<span class="sr-y">' + (x.ben ? K.resim(null, 1) : x.av || '<i>' + bas(x.ad) + '</i>') + '</span>';
  const say = x => x.say == null ? '<u>' + e(x.v) + '</u>' : '<u><span data-say="' + x.say + '">' + nf(x.say) + '</span>' + x.birim + '</u>';
  const kim = x => x.tik ? 'button type="button" data-kim="' + e(x.id) + '"' : 'div';   // yalnız profili açılabilen kişi düğmedir
  const kursu = L => '<div class="sr-pod">' + [1, 0, 2].map(i => { const x = L[i]; if (!x) return '<div class="sr-c s' + (i + 1) + ' bos"><span class="sr-m"><span class="sr-y"><i>?</i></span></span><b>Boş yer</b><u>seni bekliyor</u><em>' + (i + 1) + '</em></div>'; return '<' + kim(x) + ' class="sr-c s' + (i + 1) + (x.ben ? ' ben' : '') + '">' + (i ? '' : '<s aria-hidden="true"></s>') + '<span class="sr-m">' + (i ? '' : '<svg class="sr-tac" viewBox="0 0 32 22" aria-hidden="true"><path d="M2 20L1 4l8 7 7-10 7 10 8-7-1 16z"/></svg>') + yuz(x) + (x.roz ? '<span class="sr-rz">' + x.roz + '</span>' : '') + (x.iz ? '<span class="sr-iz">' + x.iz + '</span>' : '') + '</span><b>' + e(x.ad) + '</b>' + say(x) + (x.alt ? '<small>' + e(x.alt) + '</small>' : '') + '<em>' + (i + 1) + '</em></' + (x.tik ? 'button' : 'div') + '>'; }).join('') + '</div>';
  const sira1 = (x, en) => '<' + kim(x) + ' class="dm-r sr' + (x.ben ? ' ben' : '') + '" style="--w:' + Math.max(.04, (x.say || 0) / (en || 1)).toFixed(3) + '"><span class="n">' + x.no + '</span>' + yuz(x) + '<span><b class="adr"><q>' + e(x.ad) + '</q>' + (x.roz ? '<em>' + x.roz + '</em>' : '') + (x.iz ? '<em>' + x.iz + '</em>' : '') + '</b>' + (x.alt ? '<small>' + e(x.alt) + '</small>' : '') + '</span>' + say(x) + '</' + (x.tik ? 'button' : 'div') + '>';
  const ORNEK = ['Zeynep', 'Ali', 'Elif', 'Yusuf', 'Meryem', 'Hamza', 'Betül'];
  const ornekle = (L, f) => { if (!DENEME() || L.length >= 4) return false; ORNEK.forEach((a, i) => L.push(Object.assign({ id: 'ornek' + i, ad: 'Örnek ' + a, av: '', iz: '' }, f(i)))); L.sort((a, b) => b.say - a.say).forEach((x, i) => { x.no = i + 1; }); return true; };
  const orNot = '<p class="sr-or">“Örnek” yazanlar gerçek değil, yalnız denemede görünür.</p>';
  function siralama() {
    const g = golge(), P = g ? [...g.querySelectorAll('.lb-col[data-who]')] : [], S = g ? [...g.querySelectorAll('.lb-row[data-who]')] : [], bekle = !g || !!g.querySelector('.lb-skel'), h = g && !g.querySelector('[data-tab]') && !bekle ? oz(g, 'p') : '';
    const iz = x => (x.querySelector('.lb-fire:not(p .lb-fire)') ? '🔥' : '') + [...x.querySelectorAll('.lb-badge')].map(b => b.textContent).join('');
    const rz = x => window.__rozet(x.dataset.lk) || e((window.__lookOf && window.__lookOf(x.dataset.lk).badge) || '');
    const av = n => { if (!n) return ''; const c = n.cloneNode(true); c.querySelectorAll('.lb-crown').forEach(y => y.remove()); return c.firstElementChild ? c.firstElementChild.outerHTML : ''; };
    const L = P.map(x => ({ no: +oz(x, '.lb-step'), id: x.dataset.who, tik: 1, ad: (x.querySelector('.lb-name') || {}).title || '', av: av(x.querySelector('.lb-av')), say: +((x.querySelector('[data-cu]') || { dataset: {} }).dataset.cu || 0), ben: !!x.querySelector('.lb-sen'), iz: iz(x), roz: rz(x) })).concat(S.map(x => ({ no: +oz(x, '.lb-rank'), id: x.dataset.who, tik: 1, ad: (x.getAttribute('aria-label') || '').replace(/ profili$/, ''), av: x.children.length > 4 ? x.children[2].outerHTML : '', alt: oz(x, '.nt-sub'), say: +((x.querySelector('[data-cu]') || { dataset: {} }).dataset.cu || 0), ben: x.classList.contains('me'), iz: iz(x), roz: rz(x) }))).sort((a, b) => a.no - b.no);
    const or = !bekle && !h && ornekle(L, i => ({ say: [1980, 1720, 1510, 1180, 940, 620, 410][i], roz: urun([D().tema() + '_r2', D().tema() + '_r0', 'r_duel', D().tema() + '_r1', '', 'r_test', ''][i], 'kck') })); L.forEach(x => { x.birim = ' puan'; if (sira === 't' && !x.alt) x.alt = getLevelInfo(x.say).label.replace(/^\S+ /, ''); });
    const ben = L.find(x => x.ben), ust1 = ben && L.filter(x => x.no < ben.no).pop(), en = L.length ? L[0].say : 1;
    const ad = window.__adDurum && window.__sigaCode && window.__adDurum(window.__sigaCode.get());
    const serit = ad && ad.k === 'name' ? '<div class="sr-ben"><strong>⏳</strong><span><b>Adın onay bekliyor</b><small>Öğretmenin onaylayınca listede görünürsün</small></span></div>' : !L.length ? '' : '<div class="sr-ben">' + (ben ? '<strong>' + ben.no + '.</strong><span><b>Senin sıran</b><small>' + (ust1 ? 'Bir üst sıraya ' + nf(ust1.say - ben.say + 1) + ' puan' : 'Zirvedesin!') + '</small></span><u>' + nf(ben.say) + ' puan</u>' : '<strong>–</strong><span><b>Henüz listede değilsin</b><small>Bir test çöz, listeye gir</small></span>') + '</div>';
    return '<div class="dm-ic sr-ic"><div class="dm-sek">' + [['w', 'Bu hafta'], ['m', 'Bu ay'], ['t', 'Tümü']].map(x => '<button type="button" role="tab" data-sira="' + x[0] + '" aria-selected="' + (x[0] === sira) + '">' + x[1] + '</button>').join('') + '</div>' +
      (bekle || h ? '<p class="dm-bos">' + (h ? e(h) : 'Yükleniyor…') + '</p>' : kursu(L) + serit + (L.length > 3 ? '<div class="dm-l">' + L.slice(3).map(x => sira1(x, en)).join('') + '</div>' : '<p class="dm-bos">' + (L.length ? 'Listeye girecek arkadaşlarını bekliyor.' : 'Bu dönemde henüz kimse puan almadı. İlk sen ol!') + '</p>') + (or ? orNot : '')) + '</div>';
  }
  function fikir() {
    const g = golge(), S = g ? [...g.querySelectorAll('#kt-list .lb-row')] : [], F = g ? [...g.querySelectorAll('#kt-ideas .kt-f')] : [], bekle = !g || !!g.querySelector('.lb-skel');
    const L = S.map((x, i) => { const b = x.querySelector(':scope > div > div'), t = oz(x, '.nt-sub'), u = +((t.match(/(\d+) fikri/) || [])[1] || 0), n = +((t.match(/(\d+) faydalı/) || [])[1] || 0); return { no: i + 1, id: 'k' + i, ad: [...(b ? b.childNodes : [])].filter(y => y.nodeType === 3).map(y => y.textContent).join(''), ben: x.classList.contains('me'), u, say: n }; });
    const metin = g && oz(g, '#kt-list p'); let I = F.map(x => [oz(x, 'b'), oz(x, 'span')]);
    const or = !bekle && ornekle(L, i => ({ say: [9, 7, 5, 4, 3, 2, 1][i], u: [4, 3, 2, 1, 1, 0, 0][i] })); if (or && !I.length) I = [['Örnek Zeynep', 'Tablolar büyütüldü'], ['Örnek Ali', 'Markete yeni eşyalar geldi'], ['Örnek Elif', 'Zayıf sîga hatası düzeltildi']];
    L.forEach(x => { x.birim = ' fikir'; x.alt = x.u ? '🚀 ' + x.u + ' uygulandı' : ''; });
    const govde = bekle ? '<p class="dm-bos">Yükleniyor…</p>' : fik === 'k' ? (L.length ? kursu(L) + (L.length > 3 ? '<div class="dm-l">' + L.slice(3).map(x => sira1(x, L[0].say)).join('') + '</div>' : '<p class="dm-bos">Sıradaki fikir senden gelsin.</p>') : '<p class="dm-bos">' + e(metin || 'Henüz kimse yok.') + '</p>') :
      '<div class="sr-say"><strong data-say="' + I.length + '">' + I.length + '</strong><span>fikir öğrencilerden gelip<br>uygulamaya eklendi</span></div>' + (I.length ? '<div class="dm-l">' + I.map(x => '<div class="dm-f sr-f"><i aria-hidden="true">🚀</i><span><b>' + e(x[1]) + '</b><small>' + e(x[0]) + ' önerdi</small></span></div>').join('') + '</div>' : '<p class="dm-bos">Henüz eklenen fikir yok.</p>');
    return '<div class="dm-ic sr-ic"><div class="dm-sek" style="grid-template-columns:1fr 1fr">' + [['k', 'Kişiler'], ['f', 'Eklenen fikirler']].map(x => '<button type="button" role="tab" data-fik="' + x[0] + '" aria-selected="' + (x[0] === fik) + '">' + x[1] + '</button>').join('') + '</div>' + govde + (or ? orNot : '') + '<button type="button" class="dg" data-yaz>Fikrini yaz</button></div>';
  }
  // yalnız sekme ilk açıldığında: kürsü yükselir, sayılar sayar
  let girdi = '';
  function canlan() {
    if (!['sira', 'fikir', 'rutbe'].includes(simdi)) { girdi = ''; return; } const ic = kap.querySelector('.sr-ic'); if (!ic || !ic.querySelector('.sr-pod,.sr-say')) return; const k = simdi + (simdi === 'sira' ? sira : simdi === 'fikir' ? fik : rut); if (k === girdi) return; girdi = k;
    if (R.classList.contains('anim-calm') || matchMedia('(prefers-reduced-motion:reduce)').matches) return; ic.classList.add('giris');
    const S = [...ic.querySelectorAll('[data-say]')], t0 = performance.now(), adim = t => { const p = Math.min(1, (t - t0) / 900), q = 1 - Math.pow(1 - p, 3); S.forEach(x => { x.textContent = nf(Math.round(+x.dataset.say * q)); }); if (p < 1 && S[0] && S[0].isConnected) requestAnimationFrame(adim); else S.forEach(x => { x.textContent = nf(+x.dataset.say); }); }; adim(t0);
  }
  // ---- RÜTBE: geçilen, şimdiki ve sıradaki rütbe kürsüde; bütün rütbeler ve puanla açılan ödüller altta. Madalyalar tek resimde (5x3)
  let rut = 'r'; const rAd = i => LEVELS[i].label.replace(/^\S+ /, ''), mdl = (i, c) => '<span class="rt-m ' + (c || '') + '" style="background-position:' + (i % 5) * 25 + '% ' + Math.floor(i / 5) * 50 + '%"></span>';
  const sandik = (i, var_) => i && window.__chest ? window.__chest.slot(i, var_).replace('🎁 Sandık açıldı ✓', 'Sandık ✓').replace('🎁 Sandığı aç', '🎁 Aç') : '';
  function rutKursu(L, p) {
    const k = L.index, son = LEVELS.length - 1, bos = (c, ad, alt) => '<div class="sr-c ' + c + ' bos rt-bos"><span class="rt-y">' + ik(c === 's3' ? 'kupa' : 'yol') + '</span><b>' + ad + '</b><u>' + alt + '</u><em></em></div>';
    return '<div class="sr-pod rt-pod">' + (k ? '<div class="sr-c s2"><span class="rt-t">Geçtin</span>' + mdl(k - 1) + '<b>' + e(rAd(k - 1)) + '</b><u>' + nf(LEVELS[k - 1].min) + ' puan</u><em>' + k + '</em></div>' : bos('s2', 'Başlangıç', 'yolun başı')) +
      '<div class="sr-c s1 ben"><s aria-hidden="true"></s><span class="sr-m rt-b"><svg class="sr-tac" viewBox="0 0 32 22" aria-hidden="true"><path d="M2 20L1 4l8 7 7-10 7 10 8-7-1 16z"/></svg>' + mdl(k) + '</span><b>' + e(rAd(k)) + '</b><u>' + nf(LEVELS[k].min) + ' puan</u><em>' + (k + 1) + '</em></div>' +
      (k < son ? '<div class="sr-c s3"><span class="rt-t">Sıradaki</span>' + mdl(k + 1, 'kl') + '<b>' + e(rAd(k + 1)) + '</b><u>' + nf(LEVELS[k + 1].min) + ' puan</u><em>' + (k + 2) + '</em></div>' : bos('s3', 'Zirve', 'daha üstü yok')) + '</div>';
  }
  function rutbe() {
    const p = puan(), L = getLevelInfo(p), O = (window.__rewards ? window.__rewards() : []).filter(r => !r.c).sort((a, b) => a.p - b.p), sek = '<div class="dm-sek" style="grid-template-columns:1fr 1fr">' + [['r', 'Rütbeler'], ['o', 'Ödüller']].map(x => '<button type="button" role="tab" data-rut="' + x[0] + '" aria-selected="' + (x[0] === rut) + '">' + x[1] + '</button>').join('') + '</div>';
    if (rut === 'o') {
      const n = O.filter(r => p >= r.p).length, s = O.find(r => p < r.p), ilk = O.indexOf(s);
      return '<div class="dm-ic sr-ic">' + sek + '<div class="sr-say"><strong data-say="' + n + '">' + n + '</strong><span>' + (s ? 'avatar açtın, sıradaki için<br>' + nf(s.p - p) + ' puan kaldı' : 'avatarın hepsi açıldı') + '</span></div>' + (O.length ? '<div class="dm-l">' + O.map((r, i) => '<div class="dm-r sr rt-r' + (i === ilk ? ' sir' : '') + (p >= r.p ? '' : ' kl') + '" style="--w:' + (p >= r.p ? 1 : i === ilk ? Math.max(.04, p / r.p) : 0).toFixed(3) + '"><span class="n">' + (i + 1) + '</span><span class="sr-y"><i>' + e(r.g) + '</i></span><span><b>' + e(r.n) + '</b><small>' + nf(r.p) + ' puan</small></span><u>' + (p >= r.p ? 'Açıldı' : nf(r.p - p) + ' kaldı') + '</u></div>').join('') + '</div>' : '<p class="dm-bos">Puanla açılan ödül yok.</p>') + '</div>';
    }
    const serit = '<div class="sr-ben rt-s"><span><b>' + (L.next ? 'Sıradakine ' + nf(L.remaining) + ' kaldı' : 'En yüksek rütbedesin') + '</b><i class="rt-c"><i style="width:' + Math.max(3, L.pct) + '%"></i></i></span><u><span data-say="' + p + '">' + nf(p) + '</span> puan</u></div>';
    const sat = LEVELS.map((x, i) => { const gec = i < L.index, bu = i === L.index; return '<div class="dm-r sr rt-r' + (bu ? ' ben' : gec ? '' : ' kl') + '" style="--w:' + (gec ? 1 : 0) + '"><span class="n">' + (i + 1) + '</span>' + mdl(i, gec || bu ? '' : 'kl') + '<span><b>' + e(rAd(i)) + '</b><small>' + (bu || gec ? nf(x.min) + ' puan' + (bu ? ', buradasın' : '') : nf(x.min - p) + ' puan kaldı') + '</small></span>' + (sandik(i, p >= x.min) || '<u>' + (i <= L.index ? '✓' : '') + '</u>') + '</div>'; }).join('');
    return '<div class="dm-ic sr-ic">' + sek + rutKursu(L, p) + serit + '<div class="dm-l">' + sat + '</div></div>';
  }
  // ---- PROFİL: sayılar asıl profil penceresinden okunur
  let okuyor = false, bilgi = null; const profKapat = () => { if (window.__prof && window.__prof.close) return window.__prof.close(); const o = $('pf-ov'); if (o) o.remove(); };   // açık kalan pencere durum() ile sonsuz döngüye girmesin
  function profOku() { const bos = bilgi || { g: [], r: {}, n: '' }; if (!yedek || typeof yedek.prof !== 'function') return bos; okuyor = true; try { yedek.prof(); const o = $('pf-ov'); if (!o) return bos; bilgi = { g: [...o.querySelectorAll('.g>div')].map(x => ({ t: oz(x, 'small').replace(/^[^\p{L}]+/u, ''), v: x.querySelector('b').innerHTML, w: x.classList.contains('wd') })), r: {}, n: (oz(o, 'h2:nth-of-type(3) span') || '') }; o.querySelectorAll('.bd>div').forEach(x => { const m = x.querySelector('small'), ad = [...x.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim(); bilgi.r[ad] = [!x.classList.contains('no'), m ? m.textContent : '']; }); } finally { profKapat(); okuyor = false; } return bilgi; }
  function prof() {
    const b = profOku(), v = window.__sade.veri(), L = getLevelInfo(puan());
    return '<div class="dm-ic"><div class="dm-k dm-kim">' + K.resim(null, 1) + '<div><b>' + e(v.ad || 'Oyuncu') + ' ' + window.__rozetim() + '</b><small>' + L.level + '. rütbe: ' + e(L.label.replace(/^\S+ /, '')) + '</small><div class="c"><i style="width:' + L.pct + '%"></i></div><small>' + (L.next ? e(L.next.replace(/^\S+ /, '')) + ' için ' + nf(L.remaining) + ' puan' : 'En yüksek rütbedesin') + '</small></div></div><div class="dm-g">' + b.g.map(x => '<div' + (x.w ? ' class="wd"' : '') + '><small>' + e(x.t) + '</small><b>' + x.v + '</b></div>').join('') + '</div><div class="dm-iki"><button type="button" class="dg k" data-adim>Adımı değiştir</button><button type="button" class="dg a" data-avatar>Avatarım</button></div></div>';
  }

  // ---- açma, kapama
  // ---- GRAFİK KALİTESİ
  const GA = ['En akıcısı. Eski ve zayıf telefonlar için sade görünüm.', 'Dengeli. Az tanecik, hafif gölge.', 'Sis, rüzgâr, su ve gölgelerin hepsi açık.', 'En ayrıntılısı ve en parlağı. Pili hızlı bitirir.'];
  function grafik() { const G = window.__kalite; return '<div class="dm-ic"><div class="gk" role="radiogroup" aria-label="Grafik kalitesi">' + G.AD.map((a, i) => '<button type="button" role="radio" aria-checked="' + (i === G.k) + '" data-gk="' + i + '"' + (i === G.k ? ' class="on"' : '') + '><i>' + [0, 1, 2, 3].map(j => '<u' + (j <= i ? ' class="d"' : '') + '></u>').join('') + '</i><span><b>' + a + '</b><small>' + GA[i] + '</small></span><em>' + ik('tik') + '</em></button>').join('') + '</div><p class="gk-n">Oyun takılırsa ya da telefon ısınırsa bir alt seviyeye in. Puanın ve ilerlemen değişmez.</p></div>'; }
  const CIZ = { ferman: () => window.__gunluk.sayfa.ferman(), gunun: () => window.__gunluk.sayfa.gunun(), calis: () => window.__calis.hub(), grafik, market, sira: siralama, fikir, rutbe, prof };
  let imza = '';
  function ciz(ayni) {
    if (!CIZ[simdi]) return; const h = ust(BAS[simdi]) + CIZ[simdi](); if (ayni && h === imza) return; imza = h; kap.dataset.sayfa = simdi; kap.innerHTML = h; const l = kap.querySelector('.dm-l'); if (l) sayfala(l, l.querySelector('.ben,.sir'), simdi === 'rutbe' ? { dolu: 1 } : null); canlan(); if (simdi === 'market') { K.don(kap); if (window.__esya3) window.__esya3.vitrin(kap, ''); }
  }
  function ac(ad) {
    if (D().geri) D().geri();
    kapat(true); if (ad === 'calis' && window.__kk && window.__kk.ac(1)) return durum(); if (ad === 'gorus') { yedek.fb(); return durum(); } simdi = ad; sec = ''; if (ad === 'market') { if (!M()) { simdi = ''; return; } if (window.__featOff && window.__featOff('mkt')) { simdi = ''; return showToast('🔒 Market şu an öğretmen tarafından kapalı.'); } syf = 0; M().settle(true); }
    if (ad === 'sira') { sira = 'w'; golgeAc(() => yedek.lb('w')); } if (ad === 'rutbe') rut = 'r'; if (ad === 'fikir') { fik = 'k'; golgeAc(() => yedek.kt()); }
    kap.classList.add('on'); ciz(); durum();
  }
  function kapat(ic) { simdi = ''; girdi = ''; golgeSil(); kap.classList.remove('on'); kap.innerHTML = ''; if (window.__esya3 && window.__esya3.vitrin) window.__esya3.vitrin(kap, ''); if (!ic) durum(); }
  kap.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if ('geri' in d) return kapat(); if (d.calis) return window.__calis.ac(d.calis); if (d.gk) { window.__kalite.sec(+d.gk); return ciz(); } if (d.sek) { sek = d.sek; sec = ''; syf = 0; return ciz(); } if (d.syf) { syf += +d.syf; return ciz(); } if (d.dene) { sec = sec === d.dene ? '' : d.dene; if (sec && K.esya()[sec].k === 'fx') try { window.__cel.confetti(70, sec); } catch (x) {} return marketOnizle(); } if (d.al) return al(d.al); if (d.kutu) return kutuAc(d.kutu);
    if (d.sira) { sira = d.sira; golgeAc(() => yedek.lb(sira)); return ciz(); } if (d.fik) { fik = d.fik; return ciz(); } if (d.rut) { rut = d.rut; return ciz(); } if (d.kim) { const k = golge() && [...golge().querySelectorAll('[data-who]')].find(x => x.dataset.who === d.kim); if (k) k.click(); return; }
    if ('yaz' in d) return ac('gorus'); if (d.chest) return void window.__chest.open(+d.chest); if ('adim' in d) return window.__nameEdit(); if ('avatar' in d) { window.__skin.open(); avatarBaslik(); return; }
  });

  // avatar penceresi her seçimde yeniden çizilir; başlıklar her çizimde yeniden düzeltilir
  function avatarBaslik() { const k = document.querySelector('.skin-ov'); if (!k) return; const w = document.createTreeWalker(document.querySelector('.skin-ov'), 4); for (let n; (n = w.nextNode());) if (n.nodeValue.includes('Avatar ve tema')) n.nodeValue = 'Avatarım'; else if (/ödül açık/.test(n.nodeValue)) n.nodeValue = '★ ' + nf(puan()) + ' puanın var'; else if (/avatar ve temalar açılır/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace('avatar ve temalar', 'avatarlar');
  }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.skin-ov')) setTimeout(avatarBaslik, 0); }, true);
  // ---- asıl pencereler: aynı düğümler, yeni düzen
  const kart = (ic, c) => { const k = document.createElement('div'); k.className = 'dm-k ' + (c || ''); if (ic) k.innerHTML = ic; return k; };
  function basla(o, ad, geri) { o.classList.add('dm', 'dm-dn'); o.insertAdjacentHTML('afterbegin', ust(ad)); o.querySelector('[data-geri]').onclick = ev => { ev.stopPropagation(); geri(); }; }
  function gorus(o) {
    if (o.dataset.dm) return; o.dataset.dm = 1; basla(o, 'Görüş gönder', () => window.__fb.close()); const l = $('fb-list'), k = kart('<h3>Gönderdiklerin <span></span></h3>', 'bu'); l.before(k); k.append(l); l.className = 'dm-l'; $('fb-text').placeholder = 'Fikrini ya da gördüğün hatayı yaz';
    let ben = false; const duz = () => { if (ben) return; ben = true; const h = l.querySelector('h3'); if (h) h.remove(); const n = l.querySelectorAll('.it').length; k.querySelector('h3 span').textContent = n || ''; if (!n) l.innerHTML = '<p class="dm-bos">Henüz görüş göndermedin. İşe yarayan fikirler dirhem kazandırır.</p>'; else { const p = l.querySelector('.dm-bos'); if (p) p.remove(); sayfala(l); } setTimeout(() => { ben = false; }, 0); }; new MutationObserver(duz).observe(l, { childList: true }); duz();
  }
  function meydan(o) {
    const g = o.querySelector('.bot-g'), b = o.querySelector('.mey-bx'), son = o.querySelector('#mey-go'); if (!g || !son || o.dataset.dm) return; o.dataset.dm = 1; o.classList.add('dsy'); basla(o, 'Meydan Oku', () => o.querySelector('#mey-x').click());
    const on = o.querySelector('#mey-on'), cnt = o.querySelector('#mey-cnt'), L = [['#mey-m', 'Soru türü'], ['#mey-v', 'Fiil'], ['#mey-n', 'Soru sayısı']].map(x => { const a = document.createElement('label'); a.textContent = x[1]; a.append(o.querySelector(x[0])); return a; }), ay = kart('', 'dm-ay'), x = o.querySelector('#mey-x'); ay.append(...L); x.hidden = true; son.textContent = 'Arkadaşına meydan oku'; son.removeAttribute('style'); const N = [g, ay, son, x]; if (on) { const a = kart('<h3>Şu an aktif </h3>'); a.firstChild.append(cnt); a.append(on); N.unshift(a); } b.replaceChildren(...N); x.style.setProperty('display', 'none', 'important');
    g.querySelectorAll('small').forEach(s => { s.textContent = s.textContent.replace('✅ ', '').replace(/^Önce (.*)$/, "Önce $1'u yen"); });
  }
  function oda(o) {
    const c = o.querySelector('.wh-card'); if (!c || c.dataset.dm) return; c.dataset.dm = 1; const eski = o.querySelector(':scope>.dm-ust'); if (eski) eski.remove(); const x = $('wh-x'), kapa = x.onclick; basla(o, 'Arkadaş Odası', kapa); const ad = $('wh-name');
    if (ad) { const k = kart(ik('kisi') + '<b>Oda kur</b><p>PIN çıkar, arkadaşların girer.</p>', 'dm-oda'), g = kart(ik('gir') + '<b>Odaya gir</b><p>Arkadaşının PIN kodunu yaz.</p>', 'dm-oda'), a = kart('<h3>Adın</h3>'), m = $('wh-msg'), kr = $('wh-create'), jn = $('wh-join'), pn = $('wh-pinin'); a.append(ad); k.append(kr); g.append(pn, jn); jn.classList.remove('alt'); kr.textContent = 'Oda kur'; jn.textContent = 'Odaya gir'; pn.placeholder = 'PIN'; pn.removeAttribute('style'); a.style.flex = 'none'; c.replaceChildren(a, m, k, g); }
    else { const k = kart('', ''); x.parentNode.remove(); k.append(...c.childNodes); c.replaceChildren(k); }
  }
  // oyun kurulumları: özet ve Başla önde, seçenekler "Ayarlar" arkasında
  const FS = { n: 0 }, ayar = v => { if (!v) FS.n = 0; R.classList.toggle('dayar', !!v); if (v) fetihSayfa(); };
  function fetihSayfa() { const l = document.querySelector('#fetih-setup-panel .dm-ay'); if (l && l.offsetHeight) sayfala(l, null, FS); }
  function kurBas(p, ad, geri) { let u = p.parentNode.querySelector(':scope>.dm-ust'); if (!u) { u = document.createElement('div'); u.innerHTML = ust(ad); u = u.firstChild; p.before(u); u.querySelector('[data-geri]').onclick = () => { if (R.classList.contains('dayar')) ayar(0); else geri(); }; } const sp = u && u.querySelector('span'); if (sp) { const b = nf(M() ? M().balance() : 0); if (sp.lastChild && sp.lastChild.nodeType === 3) sp.lastChild.textContent = b; else sp.innerHTML = '<i></i>' + b; } }
  const evde = () => { ayar(0); goToHome('game'); };
  const dugme = (t, c, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'dg ' + c; b.textContent = t; b.onclick = f; return b; };
  function fetih() {
    const p = $('fetih-setup-panel'), w = p && p.querySelector('.max-w-2xl'); if (!w) return; p.classList.add('dm'); p.parentNode.classList.add('dm-dn'); kurBas(p, 'Sancak Fethi', evde); if (w.dataset.dm) return; w.dataset.dm = 1;
    const C = [...w.children], bs = $('ft-basla'), kapak = w.querySelector('.ft-kapak'), en = ($('ft-en') || {}).textContent || '', o = kart('', 'dm-ozet'), a = kart('', 'dm-ay'), b = document.createElement('div'); o.append(kapak); o.insertAdjacentHTML('beforeend', (() => { const f = (window.__ftd || {})[R.dataset.dunya]; return f ? '<h3>' + f.y.ad + '</h3><p>' + f.y.oz + '</p><p>' : '<h3>Kaleni kur, haritayı fethet</h3><p>Soruyu bil, komşu toprağı al. Rakip kalenin 3 burcunu yıkarsan bütün toprakları senin olur.</p><p>'; })() + e(en.replace('🏆 ', '')) + '</p>');
    C.filter(x => x !== bs && x !== kapak && !x.querySelector('h3') && x.id !== 'ft-canli').forEach(x => { if (x.classList.contains('grid')) x.className = 'dm-iki2'; a.append(x); }); const cn = C.find(x => x.id === 'ft-canli'); if (cn) { cn.style.display = 'none'; a.append(cn); } bs.className = 'dg a'; bs.textContent = 'Seferi başlat'; b.className = 'dm-bas'; b.append(dugme('Ayarlar', 'k', () => ayar(1)), bs); w.replaceChildren(o, a, b); const t = dugme('Tamam', 'dm-tmm', () => ayar(0)); w.append(t); if (R.classList.contains('dayar')) fetihSayfa();
  }
  function kacis() {
    const p = $('esc-setup-panel'), w = p && p.querySelector('.max-w-2xl'); if (!w) return; p.classList.add('dm'); p.parentNode.classList.add('dm-dn'); kurBas(p, 'Büyük Kaçış', evde); const kl = window.__gunKalan ? window.__gunKalan('robot_kacis') : -1, en = (($('esc-best-pill') || {}).textContent || '').replace('🏆 ', '') + (kl > 0 ? '. Bugün ' + kl.toLocaleString('tr-TR') + ' puan daha alabilirsin.' : kl ? '' : '. Bugünkü 1.500 puanın doldu.'), z = w.querySelector('.dm-en'); const gor = () => { const g = w.querySelector('.dm-ozet img'), oz = window.__kovala.ozel(), u = 'dunya/img/kacis-' + (oz || 'sahne') + '.webp', a = u + window.__kalite.k; if (g && g.dataset.u !== a) { g.dataset.u = a; g.setAttribute('src', u); if (oz) window.__kalite.ultra(g, 'img/kacis-' + oz + '.webp'); } }; if (z) { z.textContent = en; gor(); return; } setTimeout(gor, 0);
    const o = kart('<img src="dunya/img/kacis-sahne.webp" alt=""><h3>Robottan kaç, kapsüle ulaş!</h3><ul><li>' + ik('tik') + 'Doğru cevap seni bir adım ileri götürür.</li><li class="y">' + ik('carpi') + 'Yanlış cevapta ya da süre dolunca robot yaklaşır.</li><li>' + ik('kosu') + 'Üç doğruyu peş peşe yap, Boost kazan.</li></ul><p class="dm-en">' + e(en) + '</p>', 'dm-ozet'), G = w.querySelector('.grid'), bs = w.querySelector('[onclick="startEscapeGame()"]'), b = document.createElement('div'), eski = w.firstElementChild; eski.style.display = 'none'; G.className = 'dm-k dm-ay'; bs.className = 'dg a'; bs.textContent = 'Başla'; b.className = 'dm-bas'; b.append(dugme('Ayarlar', 'k', () => ayar(1)), bs); w.append(o, G, b, dugme('Tamam', 'dm-tmm', () => ayar(0)), eski);
    window.__kalite.ultra(o.querySelector('img'), 'img/kacis-sahne.webp');
  }
  const acikMi = (s, p) => { const a = $(s), b = $(p); return !!(a && b && !a.classList.contains('hidden') && !b.classList.contains('hidden')); };
  let drm = 0; const durumla = () => { if (!drm) drm = requestAnimationFrame(() => { drm = 0; durum(); }); };   // gözlemciler karede en çok bir kez çalıştırır
  function durum() {   // hangi menü açıksa arka plan ona göre durur
    const k = $('ky-ov'), m = $('mkt-ov'), p = $('pf-ov'); if (k) { const x = k.querySelector('[data-close]'); x && x.click(); ac('rutbe'); return; } if (m) { yedek.mktKapat(); ac('market'); return; } if (p && !okuyor) { profKapat(); ac('prof'); return; }
    document.querySelectorAll('.nt-ov:not(.golge)').forEach(x => { if (x.querySelector('.lb-tabs')) { x.remove(); ac('sira'); } else if (x.querySelector('#kt-list')) { x.remove(); ac('fikir'); } });
    const f = $('fb-ov'), y = document.querySelector('.mey-ov'), w = $('wh-ov'); if (f) gorus(f); if (y) meydan(y); if (w) oda(w); const F = acikMi('fetih-screen', 'fetih-setup-panel'), K = acikMi('escape-screen', 'esc-setup-panel'); R.classList.toggle('dkur', F || K); if (F) fetih(); if (K) kacis(); if (!F && !K) R.classList.remove('dayar');
    const on = !!(simdi || f || w || (y && y.classList.contains('dsy'))); if (R.classList.contains('dmn-on') !== on) { R.classList.toggle('dmn-on', on); D().perde(on); } R.classList.toggle('dmn-tam', !!(w || (y && y.classList.contains('dsy')))); D().kip();
  }
  window.__menu = {
    sayfala, ac, kapat, ciz, rozet: ad => { const r = (bilgi && bilgi.r[ad]) || profOku().r[ad] || [0, '']; return r; }, simdi: () => simdi === 'calis' || R.classList.contains('cal-on') ? 'yol' : simdi === 'market' ? 'mkt' : $('fb-ov') ? 'fb' : simdi ? 'ana' : '', kur: () => R.classList.contains('dkur'), durum,
    basla() {
      const F = window.__fb || {}, P = window.__prof || {}, MK = window.__mkt || { close() {} }; yedek = { fb: F.open, prof: P.open, lb: window.openLeaderboard, kt: window.openContrib, mktKapat: MK.close }; document.body.append(kap);
      F.open = () => ac('gorus'); MK.open = k => { document.querySelectorAll('.skin-ov').forEach(e => e.remove()); ac('market'); const s = k && SEK.find(x => x[2].includes(k)); if (s) { sek = s[0]; ciz(); } }; window.openRankPopup = () => ac('rutbe'); window.openLeaderboard = () => ac('sira'); window.openContrib = () => ac('fikir'); P.open = () => ac('prof');
      new MutationObserver(L => { if (L.some(x => [...x.addedNodes, ...x.removedNodes].some(n => n.nodeType === 1 && n !== kap))) { durumla(); if ([...L].some(x => [...x.removedNodes].some(n => n.id === 'sd-ov' || n.id === 'rs-name-ov' || (n.classList && n.classList.contains('skin-ov')))) && (simdi === 'rutbe' || simdi === 'prof')) ciz(); } }).observe(document.body, { childList: true });
      const g = $('fetih-setup-panel'); if (g) new MutationObserver(durumla).observe(g, { childList: true }); let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (!/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName)) ciz(); }, 200); });
    }
  };
})();

// Dünyaya özel rütbe sandığı: resimli sahne. Aynı arayüzü verir (p, vur, kademe, kapat); ödül hesabı değişmez.
// Resim yüklenemezse p reddedilir ve uygulama sade sandığa döner.
(() => {
  const S = window.__sandik; if (!S) return; const asil = S.rutbe, IDS = ['kok', 'kale', 'rasat', 'endulus', 'kalyon', 'sefer', 'bozkir'];
  const cal = n => { try { playTone(n); } catch (e) {} };
  // eski çizim sandığı için olan dünya renk perdesi resimli sandıkta kapalı: altın paralar boyanmasın
  const st0 = document.createElement('style'); st0.textContent = '#sd-ov .sn-stage.sd-resim::before,#sd-ov .sn-stage.sd-resim::after{display:none!important}'; document.head.append(st0);
  S.rutbe = o => {
    const D = window.__dunya, id = D && D.acik() ? D.tema() : null; if (!IDS.includes(id) || !window.__kalite || window.__kalite.k !== 3) return asil(o); // resimli sandık yalnız Çok yüksek grafikte
    const sakin = o.har === 'sakin'; let n = 0, acik = false, olu = false, hazir = false, raf = 0, bekle = 0;
    const yol = d => 'dunya/sandik/' + id + '-' + d + '.webp';
    const yukle = d => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('sandik resmi: ' + d)); i.src = yol(d); });
    const st = o.stage, tus = o.tus;
    st.classList.add('sd-resim');
    st.style.background = 'radial-gradient(circle at 50% 56%,var(--d-z2,#3a2a22),var(--d-z0,#120c0a) 72%)';
    const isik = document.createElement('div'), img = new Image(), flas = document.createElement('div');
    isik.style.cssText = 'position:absolute;left:50%;top:58%;width:130vw;height:130vw;max-width:760px;max-height:760px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(255,224,130,.55),rgba(255,190,60,.16) 38%,transparent 66%);opacity:.22;pointer-events:none';
    flas.style.cssText = 'position:absolute;inset:0;background:#fff6d6;opacity:0;pointer-events:none';
    img.alt = ''; img.draggable = false; img.style.cssText = 'display:block;width:100%;height:auto;filter:drop-shadow(0 20px 18px rgba(0,0,0,.5))';
    // ışınlar: sandığın arkasında yavaş dönen yelpaze; yalnız transform ve opacity canlanır
    const isin = document.createElement('div'), maske = 'radial-gradient(circle,#000 14%,rgba(0,0,0,.55) 36%,transparent 66%)';
    isin.style.cssText = 'position:absolute;left:50%;top:54%;width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;border-radius:50%;opacity:0;pointer-events:none;background:repeating-conic-gradient(from 0deg,rgba(255,232,150,.55) 0deg 5deg,transparent 10deg 19deg,rgba(255,210,100,.34) 22deg 24deg,transparent 28deg 36deg)';
    isin.style.webkitMaskImage = isin.style.maskImage = maske;
    st.prepend(isik, isin); tus.append(img); st.append(flas);
    // paralar: ağızdan fırlar, sandığın önüne düşer ve orada kalır
    const sikke = m => { const r = tus.getBoundingClientRect(), s = st.getBoundingClientRect(), x0 = r.left - s.left + r.width / 2, y0 = r.top - s.top + r.height * .46, yer = r.top - s.top + r.height * .94;
      for (let i = 0; i < m; i++) { const e = document.createElement('i'), b = 13 + Math.random() * 12, yan = Math.random() * 2 - 1, x1 = Math.max(6, Math.min(s.width - b - 6, x0 + yan * s.width * .48)), y1 = yer + (Math.random() - .5) * r.height * .16, tepe = y0 - 60 - Math.random() * r.height * .55, bas = x0 + yan * r.width * .18;
        e.style.cssText = 'position:absolute;left:0;top:0;width:' + b + 'px;height:' + b + 'px;border-radius:50%;pointer-events:none;background:radial-gradient(circle at 36% 32%,#fff6c4 0 12%,#ffd24a 34%,#e99a16 62%,#ffd766 66% 74%,#a86008 92%);box-shadow:0 3px 5px rgba(0,0,0,.45);opacity:0'; st.append(e);
        const T = (x, y, a, k) => 'translate(' + x + 'px,' + y + 'px) rotate(' + a + 'deg) scaleY(' + k + ')', a = Math.random() * 360;
        e.animate([{ transform: T(bas, y0, 0, 1), opacity: 1, easing: 'cubic-bezier(.2,.6,.45,1)' }, { transform: T((bas + x1) / 2, tepe, a, .35), opacity: 1, offset: .42, easing: 'cubic-bezier(.55,0,.9,.45)' }, { transform: T(x1, y1, a * 2, .62), opacity: 1, offset: .84, easing: 'ease-out' }, { transform: T(x1 + yan * 8, y1 - 14, a * 2.2, .5), opacity: 1, offset: .92, easing: 'ease-in' }, { transform: T(x1 + yan * 14, y1, a * 2.4, .55), opacity: 1 }], { duration: 850 + Math.random() * 500, delay: Math.random() * 380, fill: 'forwards' }); } };
    const isinAc = () => { if (sakin) { isin.style.opacity = '.45'; return; } isin.style.opacity = '.8';
      an(isin, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.04)', offset: .6 }, { opacity: .8, transform: 'scale(1)' }], { duration: 700, easing: 'ease-out' });
      if (isin.animate) isin.animate([{ rotate: '0deg' }, { rotate: '360deg' }], { duration: 26000, iterations: Infinity }); };
    Object.assign(tus.style, { position: 'absolute', left: '50%', top: '58%', width: 'min(84vw,340px,48vh)', transform: 'translate(-50%,-50%)', background: 'none' }); tus.style.setProperty('box-shadow', 'none', 'important'); tus.style.setProperty('border', '0', 'important'); tus.style.setProperty('background', 'none', 'important'); tus.style.setProperty('overflow', 'visible', 'important');
    const an = (el, k, t) => { if (!sakin && el.animate) el.animate(k, t); };
    const p = Promise.all([yukle('kapali'), yukle('acik')]).then(() => { if (olu) return false; img.src = yol('kapali'); hazir = true; o.hazir(); return true; });
    const parilti = m => { if (sakin) return; for (let i = 0; i < m; i++) { const e = document.createElement('i'), a = Math.random() * Math.PI * 2, r = 90 + Math.random() * 150, b = 4 + Math.random() * 7;
      e.style.cssText = 'position:absolute;left:50%;top:56%;width:' + b + 'px;height:' + b + 'px;border-radius:50%;background:#ffe58a;box-shadow:0 0 10px 3px rgba(255,200,70,.7);pointer-events:none'; st.append(e);
      e.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * r + 'px,' + (Math.sin(a) * r - 40) + 'px) scale(.3)', opacity: 0 }], { duration: 600 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => e.remove(); } };
    const odul = () => { const e = o.kutu, b = o.say, v = o.odul; e.classList.add('on'); o.duyur && (o.duyur.textContent = '+' + v + ' Dirhem');
      if (sakin) { b.textContent = '+' + v; return; }
      an(e, [{ transform: 'translateY(60px) scale(.4)', opacity: 0 }, { transform: 'translateY(-8px) scale(1.1)', opacity: 1, offset: .65 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'ease-out' });
      const t0 = performance.now(), say = t => { if (olu) return; const k = Math.max(0, Math.min(1, (t - t0) / 900)); b.textContent = '+' + Math.round(v * (1 - Math.pow(1 - k, 3))); if (k < 1) raf = requestAnimationFrame(say); else cal('finish'); }; raf = requestAnimationFrame(say); };
    const ac = () => { if (olu) return; acik = true; img.src = yol('acik'); isik.style.opacity = '1';
      an(img, [{ transform: 'scale(.9,1.12)' }, { transform: 'scale(1.1,.9)', offset: .4 }, { transform: 'scale(1)' }], { duration: 460, easing: 'ease-out' });
      an(flas, [{ opacity: 0 }, { opacity: .85, offset: .2 }, { opacity: 0 }], { duration: 650 });
      if (window.__titret) window.__titret('sandik', 3);
      isinAc(); if (!sakin) sikke(o.har === 'hafif' ? 16 : 34); parilti(34); odul(); o.acildi(); };
    let kilit = 0;
    const vur = () => {
      if (olu || !hazir || acik || performance.now() < kilit) return;
      if (sakin) { o.vurus(-1); cal('finish'); ac(); return; }
      const k = n++; kilit = performance.now() + (k === 2 ? 2000 : 340); o.vurus(k); cal('correct');
      const g = 4 + k * 3; an(img, [{ transform: 'none' }, { transform: 'scale(1.08,.9) rotate(' + -g + 'deg)' }, { transform: 'scale(.93,1.08) rotate(' + g + 'deg)' }, { transform: 'rotate(' + -g / 2 + 'deg)' }, { transform: 'none' }], { duration: 420 });
      isik.style.opacity = String(.34 + k * .22); parilti(6 + k * 5); if (window.__titret) window.__titret('sandik', k); else try { navigator.vibrate && navigator.vibrate(14 + k * 8); } catch (e) {}
      if (k === 2) { bekle = setTimeout(() => { an(img, [0, -3, 3, -4, 4, -5, 5, 0].map(d => ({ transform: 'translateX(' + d + 'px) rotate(' + d / 2 + 'deg)' })), { duration: 300 }); bekle = setTimeout(ac, sakin ? 0 : 300); }, 300); }
    };
    return { p, vur, kademe: () => {}, kapat: () => { olu = true; clearTimeout(bekle); cancelAnimationFrame(raf); } };
  };
})();
