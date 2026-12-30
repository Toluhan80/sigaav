/* Kayıp Emsile Kitabı: muttaride ve muhtelife tabloları. Oku, yazılar solsun, yerine koy, bekçiye ezberden cevap ver, yıldızı yak.
   Tablolar uygulamanın kendi VERBS, EMSILE_DB ve MUHTELIFE_DB verisinden okunur. Her tablo mühürlendiğinde bir defa puan verir (soru başına 10); dirheme dokunmaz. Kayıt öğrenci başınadır. */
(function () {
  const $ = s => document.querySelector(s), R = document.documentElement, D = () => window.__dunya, e = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  const sakin = () => R.classList.contains('anim-calm') || matchMedia('(prefers-reduced-motion:reduce)').matches, bekle = ms => new Promise(r => setTimeout(r, sakin() ? Math.min(ms, 90) : ms));
  const kar = a => { a = a.slice(); for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }, tek = a => [...new Set(a)], ik = k => D().ikon(k);
  const KAN = '<svg viewBox="0 0 24 30" aria-hidden="true"><path d="M12 2v4M7 9h10M8 9c-3 5-3 10 0 14h8c3-4 3-9 0-14M9 26h6"/><path d="M12 13c2 2 2 5 0 6-2-1-2-4 0-6"/></svg>';
  const TUR = { mut: 'Muttaride', muh: 'Muhtelife' }, SOLUK = 10; // bu kadar gün bakılmayan yıldızın ışığı zayıflar
  const BEKCI = { kok: ['Orman kurdu', 'Bu sayfanın kokusunu tanırım. Ezberden oku, vereyim.'], kale: ['Kara şövalye', 'Surdan sayfasız geçilmez. Ezberden oku.'], rasat: ['Tunç bekçi', 'Bu sayfayı bana ezberden oku.'], endulus: ['Mermer aslan', 'Yüzyıllardır bu sayfayı koruyorum. Ezberden oku.'], kalyon: ['Korsan', 'Sayfa benim ganimetim. Ezberden okursan senindir.'], sefer: ['Haçlı askeri', 'Sayfa bende. Geri almak için ezberden oku.'], bozkir: ['Moğol askeri', 'Bozkırın sayfasını herkese vermem. Ezberden oku.'] };

  // ---- kayıt: { "mut/nasara/mazi": gün }
  const ANAHTAR = () => 'siga_kitap_v1_' + ((window.__sigaCode && window.__sigaCode.get()) || 'yerel'), bugun = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  const oku = () => { try { const x = JSON.parse(localStorage.getItem(ANAHTAR())); return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; } catch (h) { return {}; } };
  function muhurle(k) { const x = oku(); x[k] = bugun(); try { localStorage.setItem(ANAHTAR(), JSON.stringify(x)); return true; } catch (h) { return false; } }

  // ---- puan: her tablo için bir defa; "odul/..." işareti yazılamazsa puan verilmez
  const PUAN = 10;
  function odul(k, n, fiil) {
    const x = oku(), o = 'odul/' + k, C = window.CloudAuth; if (o in x || !C || typeof C.saveQuizResult !== 'function') return 0;
    x[o] = bugun(); try { localStorage.setItem(ANAHTAR(), JSON.stringify(x)); } catch (h) { return 0; }
    const r = { modeId: 'kitap', mode: '📖 Emsile Kitabı', verb: fiil, score: n * PUAN, correct: 0, total: 0, percent: 100, partial: true, mini: true, rid: 'ktp:' + ANAHTAR() + ':' + k + ':' + x[o], verbStats: {}, sigaStats: {} }; try { C.saveQuizResult(r); } catch (h) { console.error(h); }
    return r.score; // yazılan gerçek puan
  }
  // iki cihazın kaydı birleşirken ne mühür ne de "puanı verildi" işareti kaybolur
  function birlestir(a, b) { const p = v => { try { const o = JSON.parse(v || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (h) { return {}; } }, o = p(a); Object.entries(p(b)).forEach(([k, v]) => { o[k] = Math.max(+o[k] || 0, +v || 0); }); return JSON.stringify(o); }

  // ---- tablolar
  let onbel = {};
  function tablolar(tur, id) {
    const a = tur + id; if (onbel[a]) return onbel[a]; let L = [];
    if (tur === 'mut') for (const g of TENSE_GROUPS) for (const p of [false, true]) { if (g.id === 'all') continue; const h = EMSILE_DB.filter(x => x.verbId === id && x.group === g.id && !!x.passive === p); if (h.length) L.push({ id: g.id + (p ? '-p' : ''), ad: g.label + (p ? ' (meçhul)' : ''), kis: g.label, mec: p, h: h.map(x => { const s = x.siga.replace(' Meçhul', ''), i = s.lastIndexOf(' – '); return { z: s.slice(0, i), r: s.slice(i + 3), ar: x.ar, an: x.meaning }; }) }); }
    else { const M = MUHTELIFE_DB[id] || []; (M.length > 14 ? [[0, 7], [7, 14], [14, 19], [19, 24]] : [[0, 7], [7, 14]]).forEach(([x, y]) => { const h = M.slice(x, y); if (h.length) L.push({ id: x + 1 + '-' + y, ad: x + 1 + '-' + y + '. sîgalar', h: h.map(m => ({ z: '', r: m.siga, ar: m.ar, an: m.meaning })) }); }); }
    return onbel[a] = L;
  }
  const fiiller = () => Object.values(window.VERBS || {}), yol = (f, t) => tur + '/' + f + '/' + t, sayi = (x, f, tr) => tablolar(tr, f).filter(t => x[tr + '/' + f + '/' + t.id] != null).length, tamam = (x, f, tr) => sayi(x, f, tr) === tablolar(tr, f).length;

  // ---- ışık tozu
  let kok, cv, cx, T = [], G = [], cizim = 0, son = 0, oran = 1; const im = document.createElement('canvas');
  function boy() { if (!cv) return; oran = Math.min(window.__kalite.v.ts > 1 ? 2 : 1.5, devicePixelRatio || 1); cv.width = innerWidth * oran; cv.height = innerHeight * oran; const n = sakin() ? 0 : Math.round(22 * window.__kalite.v.tz); G = Array.from({ length: n }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: 1 + Math.random() * 2.4, h: 4 + Math.random() * 9, f: Math.random() * 6 })); }
  function toz(r, n, geri) { if (sakin() || !window.__kalite.v.tz) return; n = Math.round(n * Math.min(1.3, .4 + window.__kalite.v.tz * .6)); for (let i = 0; i < n; i++) { const x = r.left + Math.random() * r.width, y = r.top + r.height * (.2 + .6 * Math.random()), o = .7 + Math.random() * .8; T.push(geri ? { x: x + (Math.random() - .5) * 150, y: y - 60 - Math.random() * 90, hx: x, hy: y, t: 0, o: o * .7, r: 2 + Math.random() * 4 } : { x, y, vx: (Math.random() - .5) * 46, vy: -22 - Math.random() * 66, t: -Math.random() * .35, o, r: 2 + Math.random() * 4.5 }); } bas(); }
  function bas() { if (!cizim && acik && !document.hidden) { son = performance.now(); cizim = requestAnimationFrame(kare); } }
  function kare(z) {
    const d = Math.min(.05, (z - son) / 1000); son = z; cx.setTransform(oran, 0, 0, oran, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight); if (!acik) { cizim = 0; T = []; return; } cx.globalCompositeOperation = 'lighter';
    for (const g of G) { g.y -= g.h * d; if (g.y < -9) { g.y = innerHeight + 9; g.x = Math.random() * innerWidth; } cx.globalAlpha = .18 + .16 * Math.sin(z / 900 + g.f); const r = g.r * 2.4; cx.drawImage(im, g.x + Math.sin(z / 1700 + g.f) * 9 - r, g.y - r, r * 2, r * 2); }
    const Y = []; T = T.filter(p => p.t < p.o); for (const p of T) { p.t += d; if (p.t < 0) continue; const u = Math.min(1, p.t / p.o); let x = p.x, y = p.y, a = 1 - u; if (p.yol) { const s = u * u * (3 - 2 * u), q = p.yol; x = (1 - s) * (1 - s) * q[0] + 2 * (1 - s) * s * q[2] + s * s * q[4]; y = (1 - s) * (1 - s) * q[1] + 2 * (1 - s) * s * q[3] + s * s * q[5]; a = 1; if (u < .97) Y.push({ x, y, vx: (Math.random() - .5) * 30, vy: 20 * Math.random(), t: 0, o: .6, r: 3 }); } else if (p.hx !== undefined) { const s = u * u * (3 - 2 * u); x += (p.hx - x) * s; y += (p.hy - y) * s; a = Math.sin(Math.PI * u); } else { p.x += p.vx * d; p.y += p.vy * d; } cx.globalAlpha = Math.max(0, a); const r = p.r * 2; cx.drawImage(im, x - r, y - r, r * 2, r * 2); }
    T = T.concat(Y); cx.globalAlpha = 1; cizim = document.hidden || (!T.length && !G.length) ? 0 : requestAnimationFrame(kare);
  }

  // ---- pencere
  let acik = false, ekran = '', no = 0, kilit = false, tur = 'mut', syf = 0, fi = null, sec = 0, tb = null, E = null, B = null, gecmis = false;
  const kut = x => x.getBoundingClientRect(), dun = () => D().tema() || 'kok', gorsel = (a, k) => `url(${new URL('dunya/img/' + a + '-' + (k || dun()) + '.webp', document.baseURI)})`;
  function yaz(ad, h) { no++; kilit = false; ekran = ad; const g = $('#ktp-ic'); g.className = 'kt-e-' + ad; g.innerHTML = h; kok.dataset.e = ad; g.classList.remove('gor'); void g.offsetWidth; g.classList.add('gor'); }
  const ust = (geri, ad, alt, ar) => `<header class="kt-ust"><button type="button" class="kt-c" data-a="${geri}" aria-label="Geri">${ik('sol')}</button><div><h2>${ad}</h2><p id="kt-alt">${alt}</p></div>${ar || ''}</header>`, ara = s => `<span class="kt-ar">${s}</span>`;
  function ac(ic) {   // ic: kuşak kitabının içinden açıldı, kapak sahnesi atlanır
    if (acik) return; onbel = {}; acik = true; R.classList.add('ktp-on'); kok.style.setProperty('--ktp', gorsel('ktp')); kok.style.setProperty('--syf', gorsel('syf')); new Image().src = 'dunya/img/bek-' + dun() + '.webp'; D().perde(true); boy(); bas();
    try { history.pushState({ yol: 1, kitap: 1 }, '', location.href); gecmis = true; } catch (h) { gecmis = false; } ic ? icindekiler() : giris();
  }
  function kapat(tarihten) { if (!acik) return; acik = false; no++; R.classList.remove('ktp-on'); $('#ktp-ic').innerHTML = ''; ekran = ''; const kk = window.__kk && window.__kk.acik() ? window.__kk : null; if (kk) kk.sayfa(); else D().perde(false); if (gecmis && !tarihten) { gecmis = false; if (kk) kk.yut(); try { history.back(); } catch (h) {} } gecmis = false; dugme(); }
  addEventListener('popstate', () => { if (!acik || !gecmis) return; const g = { gok: icindekiler, syf: () => gokyuzu('ayni'), bek: () => gokyuzu('ayni') }[ekran]; if (!g) return kapat(true); g(); try { history.pushState({ yol: 1, kitap: 1 }, '', location.href); } catch (h) {} });

  // ---- kapak
  function giris() {
    const x = oku(), ilk = !Object.keys(x).length; yaz('gir', `<button type="button" class="kt-c kt-x" data-a="kapat" aria-label="Kitabı kapat">${ik('carpi')}</button><div><h2>Kayıp Emsile Kitabı</h2><p>${ilk ? 'Sayfaları yedi dünyaya dağıldı, yazıları silindi. Onları yerine sen koyacaksın.' : 'Kaldığın yerden devam et.'}</p></div><div class="kt-ktp"><i></i></div><button type="button" class="kt-dg" data-a="ackapak">Kitabı aç</button>`);
  }
  async function kapakAc() {
    kilit = true; const n = no, i = $('.kt-ktp i'), nur = $('#ktp-nur'); if (sakin()) return icindekiler();
    for (let f = 1; f < 12; f++) { i.style.backgroundPosition = (f % 4) * 100 / 3 + '% ' + (f / 4 | 0) * 50 + '%'; if (f === 4) toz(kut($('.kt-ktp')), 70); if (f === 7) { nur.classList.remove('on'); void nur.offsetWidth; nur.classList.add('on'); } await bekle(75); if (n !== no) return; } await bekle(220); if (n === no) icindekiler();
  }

  // ---- içindekiler: her fiil bir bölüm
  function icindekiler() {
    const F = fiiller(), x = oku(), s = Math.max(1, Math.ceil(F.length / 6)); syf = Math.min(syf, s - 1); const bit = F.filter(f => tamam(x, f.id, tur)).length;
    yaz('ick', ust('kapat', 'İçindekiler', `${bit} / ${F.length} bölüm tamam`) + `<div class="kt-sek" role="tablist">${Object.keys(TUR).map(k => `<button type="button" role="tab" aria-selected="${k === tur}" data-tur="${k}">${TUR[k]}</button>`).join('')}</div>` + (F.length ? `<div class="kt-bol">${F.slice(syf * 6, syf * 6 + 6).map(f => { const L = tablolar(tur, f.id), n = sayi(x, f.id, tur), t = n === L.length && n; return `<button type="button" class="kt-krt${t ? ' altin' : ''}" data-f="${e(f.id)}">${ara(f.arRoot)}<b>${e(f.name)}</b><small>${t ? 'Tamamlandı' : n + ' / ' + L.length + ' sayfa'}</small><span class="kt-par">${L.map(q => `<i class="${x[tur + '/' + f.id + '/' + q.id] != null ? 'ok' : ''}"></i>`).join('')}</span></button>`; }).join('')}</div><div class="kt-say"><button type="button" class="kt-c" data-s="-1" aria-label="Önceki"${syf ? '' : ' disabled'}>${ik('sol')}</button><b>${syf + 1} / ${s}</b><button type="button" class="kt-c" data-s="1" aria-label="Sonraki"${syf < s - 1 ? '' : ' disabled'}>${ik('sag')}</button></div>` : '<p class="kt-bos">Şu an açık fiil yok.</p>'));
  }

  // ---- gökyüzü: her tablo bir yıldız
  const YL = { 13: [[50, 26], [31, 15], [12, 18], [12, 42], [12, 66], [31, 66], [50, 78], [69, 66], [88, 66], [88, 42], [88, 18], [69, 15], [50, 52]], 7: [[50, 24], [18, 14], [14, 52], [26, 82], [74, 82], [86, 52], [82, 14]], 4: [[28, 20], [74, 28], [70, 78], [24, 70]], 2: [[28, 34], [72, 62]] };
  const yerler = n => YL[n] || Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 - i * 2 * Math.PI / n; return [50 + 37 * Math.cos(a), 47 + 32 * Math.sin(a)]; }), cizgi = n => Array.from({ length: n - (n === 13 || n === 2 ? 1 : 0) }, (_, i) => [i, n === 13 && i === 11 ? 0 : (i + 1) % n]).concat(n === 13 ? [[0, 12], [12, 6]] : []);
  function gokyuzu(secili, yeni) {
    const L = tablolar(tur, fi.id), x = oku(), P = yerler(L.length), g = bugun(), yan = i => x[yol(fi.id, L[i].id)] != null, n = L.filter((_, i) => yan(i)).length;
    if (typeof secili === 'number') sec = secili; else if (secili !== 'ayni') { const i = L.findIndex((_, i) => !yan(i)); sec = i < 0 ? 0 : i; }
    yaz('gok', ust('ick', e(fi.name) + ' takımyıldızı', `${TUR[tur]}, ${n} / ${L.length} yıldız yandı`, ara(fi.arRoot)) + `<div class="kt-gok${n === L.length ? ' tam' : ''}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${cizgi(L.length).map(c => `<line class="${yan(c[0]) && yan(c[1]) ? 'ok' : ''}" x1="${P[c[0]][0]}" y1="${P[c[0]][1]}" x2="${P[c[1]][0]}" y2="${P[c[1]][1]}"/>`).join('')}</svg>${L.map((t, i) => `<button type="button" class="kt-yl${yan(i) && i !== yeni ? ' yan' : ''}${yan(i) && g - x[yol(fi.id, t.id)] >= SOLUK ? ' zay' : ''}" style="left:${P[i][0]}%;top:${P[i][1]}%" data-y="${i}" aria-label="${e(t.ad)}${yan(i) ? ', mühürlü' : ''}"><b></b></button>`).join('')}</div><div class="kt-alt kt-k"></div>`); panel();
  }
  function panel() {
    const t = tablolar(tur, fi.id)[sec], g = oku()[yol(fi.id, t.id)], f = g == null ? -1 : bugun() - g; kok.querySelectorAll('.kt-yl').forEach((b, i) => { b.classList.toggle('sec', i === sec); b.setAttribute('aria-pressed', i === sec); });
    $('.kt-alt').innerHTML = `<h3>${e(t.ad)}</h3><p>${f < 0 ? t.h.length + ' sîga. Önce oku, sonra yazılar solacak.' : f >= SOLUK ? 'Işığı zayıfladı. Bekçiye yeniden oku, parlasın.' : 'Mühürlendi.' + (tamam(oku(), fi.id, tur) ? ' Bu takımyıldız tamam.' : '')}</p>${f < 0 ? '<button type="button" class="kt-dg" data-a="syf">Sayfayı aç</button>' : '<div class="kt-iki"><button type="button" class="kt-c kt-u" data-a="syf">Çalış</button><button type="button" class="kt-dg" data-a="bek">Bekçiye git</button></div>'}`;
  }

  // ---- sayfa
  const sig = h => (h.z && tb.cok ? h.z + ', ' : '') + h.r, turlar = n => n >= 14 ? [4, 8, 14] : n >= 12 ? [4, 8, 12] : n > 5 ? [3, n] : [2, n], ikiz = () => { if (tur !== 'mut' || fi.id === 'nasara' || !(window.VERBS || {}).nasara || typeof fi.bab !== 'number') return null; const t = tablolar('mut', 'nasara').find(q => q.id === tb.id); return t && t.h.length === tb.h.length ? t : null; };
  function sayfaSec() { const t = tablolar(tur, fi.id)[sec]; tb = { ...t, cok: tek(t.h.map(h => h.z)).length > 1 }; }
  function sayfa(zor) {
    sayfaSec(); const H = tb.h; E = { tur: 0, T: [0].concat(turlar(H.length)), sol: new Set(), sec: 0, sc: null, yan: new Set(), zor: zor || new Set(), ara: false, ikiz: false }; const hc = i => `<button type="button" class="kt-hc" data-h="${i}"><span lang="ar">${H[i].ar}</span></button>`; let g;
    if (tur === 'muh') g = H.map((h, i) => `<div class="kt-sat tek"><span>${e(h.r)}</span><div>${hc(i)}</div></div>`).join('');
    else { const S = []; H.forEach((h, i) => { const m = /^(Müfred|Tesniye|Cem)\s+(.+)$/.exec(h.r), ad = m ? m[2] : 'Nefsi Mütekellim', k = h.z + ad; let s = S.find(q => q.k === k); if (!s) S.push(s = { k, ad: (tb.cok ? h.z + ' ' : '') + ad, c: [] }); s.c.push(i); }); g = '<div class="kt-bas"><span></span><span>Cem</span><span>Tesniye</span><span>Müfred</span></div>' + S.map(s => `<div class="kt-sat"><span>${e(s.ad)}</span><div${s.c.length === 2 ? ' class="iki"' : ''}>${s.c.map(hc).join('')}</div></div>`).join(''); }
    yaz('syf', ust('gok', e(tb.kis || tb.ad), '', ara(fi.arRoot)) + `<div class="kt-adm">${'<i></i>'.repeat(E.T.length + 1)}</div><div class="kt-prs">${g}</div><div class="kt-dip"></div>`); sigdir(); tazele();
  }
  function sigdir() { const p = $('.kt-prs'); if (!p || !p.offsetHeight) return; const L = [...p.querySelectorAll('.kt-hc')]; let f = 30; const koy = () => p.style.setProperty('--fs', f + 'px'); koy(); while (f > 13 && L.some(h => h.firstElementChild.getBoundingClientRect().width > h.clientWidth - 6 || f * 1.5 > h.clientHeight)) { f--; koy(); } secSig(); }
  function sorSig() { const q = $('.kt-sor'); if (!q) return; let z = 1; q.style.setProperty('--z', 1); while (z > .74 && [...q.children].reduce((t, x) => t + x.offsetHeight, 0) > q.clientHeight - 4) { z -= .04; q.style.setProperty('--z', z); } }
  function secSig() { sorSig(); const L = [...kok.querySelectorAll('.kt-sec button')]; if (!L.length) return; let f = 25; const k = L[0].parentNode, koy = () => k.style.setProperty('--ss', f + 'px'); koy(); while (f > 14 && L.some(b => b.scrollWidth > b.clientWidth + 1 || b.firstElementChild.getBoundingClientRect().width > b.clientWidth - 8 || f * 1.45 > b.clientHeight)) { f--; koy(); } const h = kok.querySelector('.kt-ust h2'); if (h) { let q = 25; h.style.fontSize = ''; while (q > 15 && h.scrollWidth > h.clientWidth) h.style.fontSize = --q + 'px'; } }
  const siklar = (L, a) => `<div class="kt-sec">${L.map((s, i) => `<button type="button" class="kt-c" data-${a}="${i}"><span lang="ar">${s}</span></button>`).join('')}</div>`;
  function secenek(h) { const b = tek(kar(tb.h.map(q => q.ar)).concat(kar(tablolar(tur, fi.id).flatMap(t => t.h.map(q => q.ar))))).filter(a => a !== h.ar); return kar([h.ar, ...b.slice(0, 3)]); }
  const anlam = a => { let L = tb.h.filter(h => h.ar === a); if (!L.length) L = tablolar(tur, fi.id).flatMap(t => t.h).filter(h => h.ar === a); return tek(L.map(h => tur === 'muh' ? h.r + ', ' + h.an : h.an)).slice(0, 2).join(' / '); };
  function tazele() {
    const d = $('.kt-dip'), H = tb.h, bit = E.tur === E.T.length - 1; kok.querySelectorAll('.kt-adm i').forEach((q, i) => { q.className = i < E.tur || (i === E.tur && E.ara) ? 'ok' : i === E.tur ? 'su' : ''; });
    kok.querySelectorAll('.kt-hc').forEach((q, i) => { const k = E.sol.has(i); q.classList.toggle('sol', k); q.classList.toggle('sec', E.sec === i && !E.ara); q.firstElementChild.setAttribute('aria-hidden', k); k ? q.setAttribute('aria-label', sig(H[i]) + ', silinmiş') : q.removeAttribute('aria-label'); });
    $('#kt-alt').textContent = (tb.mec ? 'Meçhul. ' : '') + (E.tur === 0 ? 'Oku, bir kelimeye dokun' : E.ara ? E.T[E.tur] + ' sîga yerine döndü' : E.sol.size + ' sîga silinmiş');
    if (E.tur === 0) { const h = H[E.sec]; d.innerHTML = `<div class="kt-sor kt-k">${ara(h.ar)}<b>${e(h.an)}</b><small>${e(sig(h))}</small></div><button type="button" class="kt-dg" data-a="soldur">Okudum, yazılar solsun</button>`; }
    else if (E.ara) d.innerHTML = `<div class="kt-sor kt-k"><b>${bit ? 'Bütün sayfayı ezberden kurdun.' : 'Yazılar geri geldi.'}</b><small>${bit ? 'Kitabın bekçisi seni duydu.' : `Şimdi ${E.T[E.tur + 1]} sîga birden solacak.`}</small></div><button type="button" class="kt-dg" data-a="${bit ? 'bek' : 'soldur'}">${bit ? 'Bekçinin karşısına çık' : 'Devam et'}</button>`;
    else { const h = H[E.sec], z = ikiz(); if (!E.sc) E.sc = secenek(h); d.innerHTML = `<div class="kt-sor kt-k"><b>${e(h.an)}</b><small>${e(sig(h))}</small>${z ? E.ikiz ? `<small class="iz">Nasara’da: <span class="kt-ar">${z.h[E.sec].ar}</span></small>` : '<button type="button" class="kt-iz" data-a="ikiz">Nasara’ya bak</button>' : ''}</div>` + siklar(E.sc, 'c'); secSig(); }
  }
  async function soldur() {
    kilit = true; const n = no, H = tb.h; E.tur++; E.ara = false; const a = E.T[E.tur], L = tek([...kar([...E.zor]), ...kar(H.map((_, i) => i))]).slice(0, a); E.zor.clear(); E.sec = -1; kok.querySelectorAll('.kt-hc.sec').forEach(h => h.classList.remove('sec')); $('#kt-alt').textContent = 'Aklında tut'; $('.kt-dip').innerHTML = '<div class="kt-sor kt-k"><b>Yazılar soluyor…</b><small>Aklında tut.</small></div>';
    for (const i of L) { E.sol.add(i); const h = $(`.kt-hc[data-h="${i}"]`); h.classList.add('sol'); toz(kut(h), a > 9 ? 12 : 18); await bekle(a > 9 ? 65 : 110); if (n !== no) return; } await bekle(650); if (n !== no) return; E.sec = Math.min(...E.sol); E.sc = null; tazele(); kilit = false;
  }
  async function koy(i, b) {
    const s = E.sc[i], h = tb.h[E.sec]; if (s !== h.ar) { E.zor.add(E.sec); b.classList.add('yan'); b.disabled = true; const q = $('.kt-sor'); q.classList.add('hat'); q.innerHTML = `<b>İstenen: ${e(tur === 'muh' ? h.r : h.an)}</b><small>Seçtiğin: ${e(anlam(s))}</small>`; sorSig(); return; }
    kilit = true; const n = no, c = $(`.kt-hc[data-h="${E.sec}"]`); b.classList.add('dog'); toz(kut(c), 24, true); await bekle(260); if (n !== no) return; c.classList.add('yeni'); E.sol.delete(E.sec); c.classList.remove('sol', 'sec'); await bekle(220); if (n !== no) return; setTimeout(() => c.classList.remove('yeni'), 500);
    E.sc = null; E.ikiz = false; if (E.sol.size) { const j = [...E.sol].sort((x, y) => x - y); E.sec = j.find(x => x > E.sec) ?? j[0]; } else { E.ara = true; E.sec = -1; toz(kut($('.kt-prs')), 60); } tazele(); kilit = false;
  }

  // ---- bekçi
  function bekci() {
    const k = dun(), zor = E && ekran === 'syf' ? E.zor : new Set(); sayfaSec(); const g = new Set(), L = [...kar([...zor]), ...kar(tb.h.map((_, i) => i))].filter(i => !g.has(tb.h[i].ar) && g.add(tb.h[i].ar)).slice(0, 6); B = { can: 3, no: -1, L, zor: new Set() };
    yaz('bek', ust('gok', BEKCI[k][0], `${e(tb.ad)}, ${L.length} soru`, `<div class="kt-can" role="img" aria-label="3 kandil">${KAN.repeat(3)}</div>`) + `<div class="kt-bkc"><img src="dunya/img/bek-${k}.webp" alt="Mührü tutan ${BEKCI[k][0].toLocaleLowerCase('tr')}"></div><div class="kt-dip"><div class="kt-sor kt-k"><b>“${BEKCI[k][1]}”</b><small>Her yanlışta bir kandil söner. Kandiller bitmeden ${L.length} soruyu geçen mührü alır.</small></div><button type="button" class="kt-dg" data-a="sor">Hazırım</button></div>`);
  }
  function sor() { B.no++; const h = tb.h[B.L[B.no]]; B.sc = secenek(h); $('#kt-alt').textContent = `${B.no + 1}. soru / ${B.L.length}`; $('.kt-dip').innerHTML = `<div class="kt-sor kt-k"><b>${e(h.an)}</b><small>${e(sig(h))}</small></div>` + siklar(B.sc, 'b'); secSig(); }
  async function cevap(j, b) {
    kilit = true; const n = no, i = B.L[B.no], d = tb.h[i].ar, ok = B.sc[j] === d; $(`[data-b="${B.sc.indexOf(d)}"]`).classList.add('dog');
    if (ok) toz(kut(b), 22); else { b.classList.add('yan'); B.can--; const c = kok.querySelectorAll('.kt-can svg')[B.can]; c.classList.add('sn'); $('.kt-can').setAttribute('aria-label', B.can + ' kandil'); toz(kut(c), 14); const z = $('.kt-bkc'); z.classList.remove('kiz'); void z.offsetWidth; z.classList.add('kiz'); B.zor.add(i); }
    await bekle(ok ? 600 : 1700); if (n !== no) return; kilit = false; if (!B.can) return bitir(false); B.no === B.L.length - 1 ? bitir(true) : sor();
  }
  function bitir(ok) {
    let puan = 0, yazildi = true; if (ok) { const k = yol(fi.id, tb.id); if (muhurle(k)) { puan = odul(k, B.L.length, fi.id); window.dispatchEvent(new Event('siga:muhur')); } else { yazildi = false; if (typeof showToast === 'function') showToast('Telefonun hafızası dolu, mühür kaydedilemedi.'); } }
    ok = ok && yazildi; $('#kt-alt').textContent = !yazildi ? 'Mühür kaydedilemedi, yeniden dene' : ok ? 'Mühür senin' : 'Kandiller söndü'; $('.kt-dip').innerHTML = ok ? '<div class="kt-sor kt-k"><b>“Sayfa artık senin. Mührü al.”</b><small>' + (puan ? '+' + puan + ' puan kazandın.' : 'Bu sayfanın puanını daha önce aldın.') + '</small></div><button type="button" class="kt-dg" data-a="muhur">Mührü al</button>' : '<div class="kt-sor kt-k"><b>“Sayfaya dön, sonra yine gel.”</b><small>Takıldığın sîgalar ilk önce solacak.</small></div><button type="button" class="kt-dg" data-a="tekrar">Sayfaya dön</button>';
    if (ok) { const r = kut($('.kt-bkc')); toz({ left: r.left + r.width / 2 - 50, top: r.top + r.height * .4, width: 100, height: 90 }, 80); }
  }
  async function muhur() {
    const r = kut($('.kt-bkc')), bx = r.left + r.width / 2, by = r.top + r.height * .55, vardi = yol(fi.id, tb.id) in oku(); if (!vardi) return gokyuzu('ayni'); gokyuzu('ayni', sec); kilit = true; const n = no; await bekle(420); if (n !== no) return;
    const y = kok.querySelectorAll('.kt-yl')[sec], k = kut(y), x = k.left + k.width / 2, z = k.top + k.height / 2; if (!sakin()) { T.push({ t: 0, o: 1.3, r: 13, yol: [bx, by, innerWidth * .12, innerHeight * .35, x, z] }); bas(); } await bekle(1300); if (n !== no) return; y.classList.add('yan'); toz({ left: x - 14, top: z - 14, width: 28, height: 28 }, 60);
    if (tamam(oku(), fi.id, tur)) { $('.kt-gok').classList.add('kutla'); toz(kut($('.kt-gok')), 130); $('.kt-alt').innerHTML = `<h3>${e(fi.name)} tamamlandı</h3><p>Bu bölümün bütün sayfaları mühürlendi. İçindekilerde altına döndü.</p><button type="button" class="kt-dg" data-a="ick">İçindekilere dön</button>`; } else { const L = tablolar(tur, fi.id), s = oku(), i = L.findIndex(t => s[yol(fi.id, t.id)] == null); await bekle(900); if (n !== no) return; sec = i < 0 ? sec : i; panel(); } kilit = false;
  }

  const IS = { kapat: () => kapat(), ackapak: kapakAc, ick: icindekiler, gok: () => gokyuzu('ayni'), syf: () => sayfa(), bek: bekci, soldur, sor, muhur, ikiz: () => { E.ikiz = true; tazele(); }, tekrar: () => { sayfa(B.zor); soldur(); } };
  function tikla(ev) {
    const b = ev.target.closest('button'); if (!b || b.disabled) return; ev.stopPropagation(); const a = b.dataset; if (kilit && !['kapat', 'ick', 'gok'].includes(a.a)) return;
    if (a.a) IS[a.a](); else if (a.tur) { tur = a.tur; syf = 0; icindekiler(); } else if (a.s) { syf += +a.s; icindekiler(); } else if (a.f) { fi = VERBS[a.f]; gokyuzu(); } else if (a.y) { sec = +a.y; panel(); } else if (a.c) koy(+a.c, b); else if (a.b) { if (!kilit) cevap(+a.b, b); } else if (a.h) { const i = +a.h; if (E.tur === 0 || (E.sol.has(i) && !E.ara && i !== E.sec)) { E.sec = i; E.sc = null; E.ikiz = false; tazele(); } }
  }

  // ---- Yolculuk'taki süzülen kitap
  function dugme() { const b = $('#ktp-ac'); if (!b) return; const x = oku(), F = fiiller(), n = F.reduce((t, f) => t + (tamam(x, f.id, 'mut') ? 1 : 0) + (tamam(x, f.id, 'muh') ? 1 : 0), 0); b.style.setProperty('--ktp', gorsel('ktp')); b.querySelector('small').textContent = n + ' / ' + F.length * 2; }
  function kur() {
    const y = $('#d-yol'); if (!y || $('#ktp-ac') || !D() || D().yok || typeof EMSILE_DB === 'undefined' || typeof MUHTELIFE_DB === 'undefined') return; { im.width = im.height = 32; const c = im.getContext('2d'), g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fffbe6'); g.addColorStop(.25, 'rgba(255,220,130,.95)'); g.addColorStop(1, 'rgba(255,180,60,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); }
    const b = document.createElement('button'); b.type = 'button'; b.id = 'ktp-ac'; b.innerHTML = '<i></i><span>Emsile Kitabı<small></small></span>'; y.append(b); b.addEventListener('click', ev => { ev.stopPropagation(); ac(); });
    kok = document.createElement('div'); kok.id = 'ktp'; kok.setAttribute('role', 'dialog'); kok.setAttribute('aria-label', 'Kayıp Emsile Kitabı'); kok.innerHTML = '<div id="ktp-ic"></div><div id="ktp-nur"></div><canvas id="ktp-toz" aria-hidden="true"></canvas>'; document.body.append(kok); cv = $('#ktp-toz'); cx = cv.getContext('2d'); kok.addEventListener('click', tikla);
    addEventListener('resize', () => { if (acik) { boy(); sigdir(); bas(); } }); document.addEventListener('visibilitychange', bas); document.fonts.ready.then(sigdir); new MutationObserver(dugme).observe(R, { attributes: true, attributeFilter: ['data-dunya'] }); dugme(); setInterval(() => { if (!acik && R.classList.contains('sade-ana')) dugme(); }, 4000);
  }
  window.__kitap = { sayi: () => { const x = oku(), F = fiiller(); return F.reduce((t, f) => t + (tamam(x, f.id, 'mut') ? 1 : 0) + (tamam(x, f.id, 'muh') ? 1 : 0), 0) + ' / ' + F.length * 2; }, ac, kapat, kur, merge: birlestir, durum: () => ({ acik, ekran, sec, tur, fi: fi && fi.id, E, B, tb }), oku };
  if (document.readyState === 'complete') kur(); else addEventListener('load', kur); const t = setInterval(() => { kur(); if ($('#ktp-ac')) clearInterval(t); }, 400); setTimeout(() => clearInterval(t), 20000);
})();
