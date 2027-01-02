/* Kuşam: her dünyanın kendi market eşyası. Para, satın alma ve takma asıl uygulamanın kodunda kalır; burada yalnız liste değişir. */
(function () {
  const Y = ['bas', 'omuz', 'boyun', 'bel', 'sirt'], F = { bas: 120, omuz: 300, boyun: 60, bel: 90, sirt: 180, sirt2: 240 };
  // [altı eşya], [iki çerçeve: ad, renkler], [üç rozet], [üç unvan], konfeti: ad, renkler
  const L = {
    kok: [['Yaprak taç', 'Baykuş', 'Palamut', 'Su matarası', 'Sadak', 'Orman asası'], [['Sarmaşık', '#dff5b0,#5f9a3c,#a8cf62,#2f5a24'], ['Kehribar', '#ffe9a8,#c9862a,#ffd27a,#7a4a12']], [['🌳', 'Çınar'], ['🍂', 'Güz yaprağı'], ['🦌', 'Geyik']], [['🌱', 'Fidan'], ['🥾', 'Orman Yolcusu'], ['🌳', 'Ulu Çınar']], ['Yaprak yağmuru', '#7a9e3a,#ffd76a,#f0a33a,#b5642a']],
    kale: [['Kızıl tüy', 'Şahin', 'Sur nişanı', 'Hançer', 'Kalkan', 'Sur sancağı'], [['Dövme demir', '#f1f3f6,#7d8590,#c9ced6,#3f444d'], ['Köz', '#ffd9a0,#d4512a,#ffb765,#6d1518']], [['🏰', 'Burç'], ['🛡️', 'Kalkan'], ['🔥', 'Meşale']], [['🧱', 'Taş Ustası'], ['🏰', 'Burç Nöbetçisi'], ['🛡️', 'Kale Kumandanı']], ['Kıvılcım', '#ff9a3c,#ffd27a,#ff5a2a,#c1272a']],
    rasat: [['Yıldız iğnesi', 'Kar baykuşu', 'Hilal kolye', 'Usturlap', 'Harita tüpü', 'Teleskop'], [['Ay ışığı', '#ffffff,#8fb6d8,#dff1ff,#3f6f9a'], ['Gece mavisi', '#a5e4ff,#1d4a9a,#58b8ea,#0a1c4a']], [['🔭', 'Teleskop'], ['🌙', 'Hilal'], ['☄️', 'Kuyruklu yıldız']], [['✨', 'Yıldız Sayan'], ['🔭', 'Gök Gözcüsü'], ['🌌', 'Rasathane Reisi']], ['Yıldız tozu', '#ffffff,#a5e4ff,#58b8ea,#ffe9a8']],
    endulus: [['Tavus tüyü', 'Güvercin', 'Firuze kolye', 'Anahtarlar', 'Ud', 'Rulo çantası'], [['Çini', '#ffffff,#1546a8,#9fd8e0,#12439c'], ['Altın kakma', '#fff3b0,#d59a3c,#ffe9a8,#8a5a18']], [['🕌', 'Kubbe'], ['🌺', 'Avlu çiçeği'], ['🦚', 'Tavus']], [['📜', 'Divan Talebesi'], ['🖋️', 'Saray Kâtibi'], ['🕌', 'Kurtuba Âlimi']], ['Çiçek yağmuru', '#e8483c,#ff8f5a,#fff0e0,#12a39b']],
    kalyon: [['Kaptan tüyü', 'Papağan', 'Pusula', 'Dürbün', 'Çapraz halat', 'Filama'], [['Halat', '#f6e6bf,#a8854e,#e6cc94,#6b4a22'], ['Deniz', '#d8fbff,#1f7f8c,#7fd0d8,#0b3f4a']], [['⚓', 'Çapa'], ['🧭', 'Pusula'], ['🐬', 'Yunus']], [['🪢', 'Tayfa'], ['⚓', 'Levent'], ['🧭', 'Kaptan']], ['Deniz köpüğü', '#ffffff,#a0dce1,#1f7f8c,#ffc978']],
    sefer: [['Altın sorguç', 'Doğan', 'Cenk nişanı', 'Barutluk', 'Tüfek', 'Al sancak'], [['Al kadife', '#ffc2b8,#c1272a,#ff7a66,#6d0f14'], ['Sırma', '#fff6cf,#d9a52e,#ffe9a0,#8a5a10']], [['🥁', 'Mehter davulu'], ['🎖️', 'Nişan'], ['🐎', 'Küheylan']], [['🥾', 'Nefer'], ['⚔️', 'Serdengeçti'], ['🥁', 'Yeniçeri Ağası']], ['Zafer', '#c1272a,#f0c95a,#fffaf0,#27509a']],
    bozkir: [['At kılı tuğ', 'Kartal', 'Yıldız kolye', 'Deri matara', 'Ok ve yay', 'Gök sancak'], [['Turkuaz', '#d8fffb,#12a39b,#7fe6dc,#0b5a58'], ['Bozkır altını', '#fff0c4,#c9962e,#ffe09a,#7a5212']], [['🦅', 'Kartal'], ['🏹', 'Yay'], ['🏔️', 'Karlı dağ']], [['🐎', 'Akıncı'], ['🏹', 'Alp'], ['🦅', 'Sultan Muhafızı']], ['Turkuaz rüzgâr', '#1fb5ab,#ffe09a,#f4f0e0,#1c4a8e']]
  };
  // satılan dünyalar: Ağaç ücretsizdir
  const DN = { kale: ['Sur', 1000], rasat: ['Rasathane', 1200], endulus: ['Endülüs', 1400], kalyon: ['Kalyon', 1600], sefer: ['Sefer', 2000], bozkir: ['Bozkır', 2400] };
  // market inmediyse boş bir market kullanılır: dünya yine açılır, yalnız alışveriş olmaz
  if (!window.__mkt) console.error('Market bulunamadı, kuşam boş başladı');
  const M = window.__mkt || { items: {}, owns: () => false, state: () => ({ own: {}, on: {} }), wear() {}, reward() {} }, resimYolu = a => window.__kalite ? window.__kalite.img(a) : 'dunya/img/' + a + '.webp';
  window.__ogrAnahtar = window.__ogrAnahtar || (kok => { let c = ''; try { c = (window.__sigaCode && window.__sigaCode.get()) || ''; } catch (e) {} if (!c) return kok; const k = kok + '_' + c; try { if (localStorage.getItem(k) == null && !localStorage.getItem(kok + '_tasindi')) { const v = localStorage.getItem(kok); if (v != null) { localStorage.setItem(k, v); localStorage.setItem(kok + '_tasindi', c); } } } catch (e) {} return k; });
  const IT = M.items, KEY = 'siga_kusam_v1', W = {}, RK = {}, RKOD = { x: 'r_test', y: 'r_duel', z: 'r_yol' };   // RKOD: bütün dünyaların rozet kodları
  let t = '', kod = 0x120, css = '';
  for (const d in L) {
    const [e, c, r, u, f] = L[d], o = W[d] = {};
    e.forEach((n, i) => { const s = i > 4 ? 'sirt2' : Y[i]; o[d + '_' + s] = { k: 'w-' + d + '-' + Y[Math.min(i, 4)], c: '', n, p: F[s], g: '', r3: d + '-' + s }; });
    c.forEach((x, i) => { const id = d + '_c' + i, y = x[1].split(','); o[id] = { k: 'ring', c: String.fromCharCode(kod++), n: x[0], p: [70, 220][i], r: y[1] }; css += '.frm.fr-' + id + '{--fr:conic-gradient(' + [...y, ...y, y[0]].join() + ')}'; });
    r.forEach((x, i) => { RKOD[String.fromCharCode(kod)] = d + '_r' + i; o[d + '_r' + i] = { k: 'badge', c: String.fromCharCode(kod++), n: x[1], p: [40, 80, 160][i], g: x[0] }; });
    u.forEach((x, i) => { o[d + '_u' + i] = { k: 'title', c: String.fromCharCode(kod++), n: x[1], p: [80, 150, 280][i], g: x[0] }; });
    o[d + '_f'] = { k: 'fx', n: f[0], p: 130, g: '🎉' }; RK[d + '_f'] = f[1].split(','); for (const id in o) o[id].id = id;
  }
  for (const d in DN) IT['dn_' + d] = { id: 'dn_' + d, k: 'dunya', c: '', n: DN[d][0], p: DN[d][1], g: '', d };
  const HEPSI_ACIK = false;
  if (HEPSI_ACIK) { const o = M.owns; M.owns = id => /^dn_/.test(id) || o(id); const d = M.state; M.state = () => { const s = d(), h = {}; for (const k in DN) h['dn_' + k] = 0; return { ...s, own: { ...h, ...s.own } }; }; }
  const sahip = k => k === 'kok' || M.owns('dn_' + k), fiyat = k => (DN[k] || [])[1] || 0;
  document.head.appendChild(document.createElement('style')).textContent = css;
  window.__tumEsya = Object.assign({}, IT, ...Object.values(W));   // başkalarının çerçeve ve unvanı hangi dünyadan olursa olsun görünür
  const GOR = M.items = Object.assign({}, IT); for (const id in GOR) if (GOR[id].k === 'dunya') delete GOR[id];   // dışarıya açık liste (dünyalar hariç): nesne hep aynı, içi yenilenir
  const oku = () => { try { return JSON.parse(localStorage.getItem(window.__ogrAnahtar(KEY))) || {}; } catch (e) { return {}; } }, ORT = ['ring', 'badge', 'title', 'fx'];
  function kur(k) {   // dünya değişince market listesi de değişir; alınan her şey hesapta kalır
    if (t === k || !W[k]) return; t = k; for (const id in IT) if (!IT[id].e && IT[id].k !== 'ui' && IT[id].k !== 'dunya') delete IT[id]; for (const id in GOR) delete GOR[id]; Object.assign(IT, W[k]); for (const id in IT) if (IT[id].k !== 'dunya') GOR[id] = IT[id];
    const s = oku()[k] || {}, st = M.state(); ORT.forEach(x => { const id = s[x], su = st.on[x]; if (id && st.own[id] != null && IT[id]) { if (su !== id) M.wear(id, true); } });
  }
  function tak(id, v) { M.wear(id, v); const x = IT[id]; if (x && ORT.includes(x.k)) { const o = oku(); (o[t] || (o[t] = {}))[x.k] = v ? id : ''; try { localStorage.setItem(window.__ogrAnahtar(KEY), JSON.stringify(o)); } catch (e) {} } }
  const yuva = () => Y.map(s => 'w-' + t + '-' + s), takili = () => { const st = M.state(), o = {}; yuva().concat(ORT).forEach(k => { const id = st.on[k]; if (id && st.own[id] != null && IT[id]) o[k] = id; }); return o; };
  // karakterin resmi: üstüne takılı eşyaların saydam resimleri biner. ck: çerçeve de çizilsin
  function resim(on, ck) { on = on || takili(); return '<span class="kp' + (ck && on.ring ? ' frm fr-' + on.ring : '') + '"><img src="dunya/img/pro-' + t + '.webp" alt="" decoding="async">' + yuva().reverse().filter(k => on[k]).map(k => '<img src="' + resimYolu('es-' + IT[on[k]].r3) + '" alt="" decoding="async">').join('') + '</span>'; }
  window.__kusam = { rozetId: x => RKOD[String(x || '')[4]] || '', sahip, fiyat, DN, hediye() {}, kur, tak, takili, resim, yuva, esya: () => IT, renk: fx => RK[fx], kucuk: id => '<img class="ek" src="dunya/img/ek-' + IT[id].r3 + '.webp" alt="" decoding="async" draggable="false">',
    don(kap) {   // seçili eşya hafifçe sağa sola döner; yalnız "Çok yüksek" grafikte ve animasyon açıkken
      const h = kap.querySelector('[data-dn]'); if (h && window.__kalite && window.__kalite.k === 3 && !document.documentElement.classList.contains('anim-calm') && !matchMedia('(prefers-reduced-motion: reduce)').matches) h.classList.add('dnr');
    } };
})();
