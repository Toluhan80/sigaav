// Testlerin hepsini, birbirinden bağımsız bölümlere ayırıp aynı anda çalıştırır: node tools/test_hizli.js [işçi sayısı]
// Bölümler tests/run.js içindeki "  console.log('Başlık');" satırlarından ayrılır; ortak değişken kullananlar birlikte kalır.
const fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process');
const ROOT = path.join(__dirname, '..'), W = +process.argv[2] || 4, src = fs.readFileSync(path.join(ROOT, 'tests/run.js'), 'utf8');
const L = src.split('\n'), st = L.findIndex(l => l.startsWith('(async () => {')), marks = L.map((l, i) => i > st && /^  console\.log\('[^']+'\);$/.test(l) ? i : -1).filter(i => i >= 0);
const endI = L.findIndex((l, i) => i > marks[marks.length - 1] && /b\.close\(\)/.test(l) && /^  await b\.close/.test(l)); if (endI < 0) throw new Error('bitiş satırı bulunamadı');
const launch = L.findIndex((l, i) => i > st && /chromium\.launch\(/.test(l));
const secs = marks.map((m, k) => ({ k, t: L[m].slice(15, -3), s: L.slice(m, marks[k + 1] || endI).join('\n') }));
// bir bölümün tanımladığı (d) ve dışarıdan kullandığı (u) adlar: gerçek kapsam çözümlemesi
const acorn = require('acorn'), scope = require('eslint-scope');
secs.forEach(x => { const ast = acorn.parse('(async () => {\n' + x.s + '\n})();', { ecmaVersion: 2022, ranges: true, locations: false }), m = scope.analyze(ast, { ecmaVersion: 2022 }), fn = m.scopes.find(z => z.type === 'function'); x.d = new Set(fn.variables.map(v => v.name).filter(n => n !== 'arguments')); x.u = new Set(m.globalScope.through.map(r => r.identifier.name)); });
const par = secs.map((_, i) => i), find = i => par[i] === i ? i : (par[i] = find(par[i]));
secs.forEach((x, j) => { for (const n of x.u) { if (n === 'b') continue; for (let i = j - 1; i >= 0; i--) if (secs[i].d.has(n)) { par[find(j)] = find(i); break; } } });
const G = {}; secs.forEach((x, i) => (G[find(i)] = G[find(i)] || []).push(x));
module.exports = { G, secs };
const head = L.slice(0, st).join('\n').replace("path.join(__dirname, '..')", JSON.stringify(ROOT)), LB = secs.findIndex((x, i) => marks[i] < launch && (marks[i + 1] || endI) > launch);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'siga-test-')), TF = path.join(os.tmpdir(), 'siga-test-sure.json'); let T = {}; try { T = JSON.parse(fs.readFileSync(TF, 'utf8')); } catch (e) {}
if (process.argv.includes('--liste')) { Object.values(G).forEach(g => console.log(g.map(x => x.t).join(' + '))); process.exit(); }
const jobs = Object.values(G).map((g, i) => { const own = g.some(x => x.k === LB), f = path.join(dir, 'b' + i + '.js'), key = g.map(x => x.t).join('+'); fs.writeFileSync(f, head + '\n(async () => {\n' + (own ? '' : '  const b = await chromium.launch();\n') + g.map(x => x.s).join('\n') + '\n  await b.close(); process.exit(fails ? 1 : 0);\n})().catch(e => { console.error("ÇÖKTÜ", e); process.exit(2); });\n'); return { f, key, est: T[key] || g.reduce((a, x) => a + x.s.length / 400, 0) }; }).sort((a, b) => b.est - a.est);
// --parca=2/4: bölümleri süresine göre 4 eşit kümeye ayırıp yalnız 2.'yi çalıştırır. Dağıtım depodaki sureler dosyasından yapılır ki her makine aynı sonucu bulsun.
const parca = (process.argv.find(x => x.startsWith('--parca=')) || '').slice(8).split('/').map(Number);
if (parca[1]) { let S = {}; try { S = JSON.parse(fs.readFileSync(path.join(__dirname, 'test_sure.json'), 'utf8')); } catch (e) {}
  const yuk = Array(parca[1]).fill(0), bende = new Set();
  jobs.map(j => ({ j, s: S[j.key] || 20 })).sort((a, b) => b.s - a.s || (a.j.key < b.j.key ? -1 : 1)).forEach(x => { const i = yuk.indexOf(Math.min(...yuk)); yuk[i] += x.s; if (i === parca[0] - 1) bende.add(x.j); });
  jobs.splice(0, jobs.length, ...jobs.filter(j => bende.has(j))); console.log('parça ' + parca.join('/') + ': ' + jobs.length + ' bölüm'); }
const run = j => new Promise(r => { const t0 = Date.now(), p = spawn('node', [j.f], { env: process.env, cwd: ROOT }); let o = ''; p.stdout.on('data', d => o += d); p.stderr.on('data', d => o += d); const to = setTimeout(() => p.kill('SIGKILL'), 300e3); p.on('close', c => { clearTimeout(to); T[j.key] = Math.round((Date.now() - t0) / 1000); r({ c, o }); }); });
(async () => {
  const only = (process.argv.find(x => x.startsWith('--bolum=')) || '').slice(8); // yalnız adı uyan bölüm: --bolum=Sağlamlık
  const t0 = Date.now(), bad = []; let n = 0; const q = jobs.filter(j => !only || new RegExp(only).test(j.key)); const out = (o) => { n += (o.match(/^  ✓/gm) || []).length; };
  await Promise.all(Array.from({ length: W }, async () => { while (q.length) { const j = q.shift(), r = await run(j); if (r.c) { bad.push(j); j.ilk = (r.o.match(/^  ✗.*$/gm) || [r.o.slice(-300)]).join('\n').slice(0, 900); } else { out(r.o); process.stdout.write('.'); } } }));
  // aynı anda çalışırken zamanlama yüzünden takılan bölüm tek başına bir kez daha denenir; yine kalırsa gerçek hatadır
  let fail = 0; for (const j of bad) { const r = await run(j); if (!r.c) { out(r.o); console.log('\n(tek başına geçti: ' + j.key.slice(0, 90) + ')\n' + j.ilk); } else { fail++; out(r.o); console.log('\n✗ ' + j.key + '\n' + (r.o.match(/^  ✗.*$/gm) || []).concat(/ÇÖKTÜ/.test(r.o) ? [r.o.slice(r.o.indexOf("ÇÖKTÜ")).slice(0, 700)] : []).join('\n').slice(0, 1500)); } }
  try { fs.writeFileSync(TF, JSON.stringify(T)); } catch (e) {}
  console.log('\n' + n + ' test geçti, ' + fail + ' bölüm kaldı • ' + Math.round((Date.now() - t0) / 1000) + ' sn'); process.exit(fail ? 1 : 0);
})();
