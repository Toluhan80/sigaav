import re,sys,math
from urllib.parse import quote
S='/home/claude/sigaav/index.html'; s=open(S,encoding='utf-8').read(); assert 'multi-ui-css' not in s,'kaynakta zaten var'
def rep(a,b,n=1):
    global s; c=s.count(a); assert c==n,(a[:110],c); s=s.replace(a,b)
enc=lambda x:'data:image/svg+xml,'+quote(x,safe="/:=;,()' ")
def star(cx,cy,r,k=.72,n=8):
    p=[]
    for i in range(n*2): a=math.pi*i/n-math.pi/2; q=r if i%2==0 else r*k; p.append(f'{cx+math.cos(a)*q:.1f} {cy+math.sin(a)*q:.1f}')
    return 'M'+'L'.join(p)+'Z'
W=lambda b,h=250:f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 520 {h}' preserveAspectRatio='xMidYMin slice'>{b}</svg>"
def saha(d):
    a,b,l=('#0E3B2C','#0A2E22','.5') if d else ('#178A5E','#12784F','.75'); x=f"<rect width='520' height='250' fill='{a}'/>"
    x+=''.join(f"<rect x='{i*52}' width='26' height='250' fill='{b}'/>" for i in range(10))
    x+=f"<g fill='none' stroke='#fff' stroke-opacity='{l}' stroke-width='3'><path d='M0 118H520'/><circle cx='260' cy='118' r='62'/><path d='M160 0V34H360V0M40 250V200H-4M480 250V200H524'/></g><circle cx='260' cy='118' r='5' fill='#fff' fill-opacity='{l}'/>"
    lt="".join(f"<path d='M{q} -10L{q-120} 250H{q+120}Z' fill='#fff' fill-opacity='{'.05' if d else '.09'}'/>" for q in (70,450)); return W(x+lt)
def blok(d):
    sky,sun,g1,g2,dr,st=('#20303F','#E9E3CE','#1B5A36','#14482B','#4A3826','#3A4048') if d else ('#9CC7D6','#F6D873','#3E9A5D','#2A7F4E','#8A6A45','#8C8778'); H=[5,5,6,7,7,8,7,6,6,5,4,4,5,6,8,9,9,8,7,6,5,5]; u=26; x=f"<g shape-rendering='crispEdges'><rect width='520' height='250' fill='{sky}'/><rect x='400' y='26' width='52' height='52' fill='{sun}'/>"
    c='#fff'; o='.10' if d else '.7'
    for cx,cy in((40,46),(230,30)): x+=f"<path d='M{cx} {cy}h78v26h-78zM{cx+26} {cy-13}h39v13h-39z' fill='{c}' fill-opacity='{o}'/>"
    for i,h in enumerate(H):
        X=i*u; y=250-h*u+26; x+=f"<rect x='{X}' y='{y}' width='{u}' height='{u}' fill='{g1 if i%2 else g2}'/>"
        for j in range(1,h): x+=f"<rect x='{X}' y='{y+j*u}' width='{u}' height='{u}' fill='{dr if j<3 else st}'/>"+(f"<rect x='{X}' y='{y+j*u}' width='{u}' height='{u}' fill='#000' fill-opacity='.10'/>" if (i+j)%2 else '')
    for X,t in((52,5),(338,5)):
        b=250-H[X//u]*u+26; x+=f"<rect x='{X}' y='{b-52}' width='26' height='52' fill='#6B4A2A'/><path d='M{X-26} {b-104}h78v52h-78zM{X} {b-130}h26v26h-26z' fill='{g2}'/>"
    return W(x+'</g>')
def mur(d):
    bg,l,k=('#13201B','#D9A441','.34') if d else ('#EFE3C8','#A5843C','.55'); x=f"<rect width='520' height='250' fill='{bg}'/><g fill='none' stroke='{l}' stroke-opacity='{k}' stroke-width='1.6'>"
    for r in range(4):
        for c in range(8):
            cx,cy=c*78-13,r*78+8; x+=f"<path d='{star(cx,cy,30)}'/><path d='{star(cx,cy,14,.72)}'/><path d='M{cx+30} {cy}H{cx+48}M{cx} {cy+30}V{cy+48}M{cx+39} {cy+27}l12 12-12 12-12-12z'/>"
    return W(x+'</g>')
def aren(d):
    bg,a,b,g=('#111C33','#BE123C','#1B2C50','#FBBF24') if d else ('#1E3A5F','#BE123C','#28507F','#F59E0B')
    return W(f"<rect width='520' height='250' fill='{bg}'/><path d='M-40 250L120 -10H190L30 250Z' fill='{b}'/><path d='M60 250L220 -10H250L90 250Z' fill='{a}'/><path d='M104 250L264 -10H276L116 250Z' fill='{g}'/><path d='M330 250L490 -10H560L400 250Z' fill='{b}'/><path d='M430 250L590 -10H620L460 250Z' fill='{a}'/><g fill='#fff' fill-opacity='.10'>"+''.join(f"<circle cx='{300+i%9*24}' cy='{18+i//9*24}' r='{6-i//9}'/>" for i in range(45))+"</g>")
seal=lambda c,f:f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='{star(50,50,48,.8)}' fill='{f}' stroke='{c}' stroke-width='3'/><path d='{star(50,50,35,.72)}' fill='none' stroke='{c}' stroke-width='3'/><path d='{star(50,50,17,.6)}' fill='{c}'/></svg>"
css=open('/home/claude/ui/ui.css',encoding='utf-8').read()
for k,v in {'SAHA':saha(0),'SAHAD':saha(1),'BLOK':blok(0),'BLOKD':blok(1),'MUR':mur(0),'MURD':mur(1),'AREN':aren(0),'AREND':aren(1),'SEAL':seal('#F3D79A','none'),'SEALG':seal('#F3D79A','#184E3B')}.items(): css=css.replace(f'"@{k}@"','"'+enc(v)+'"')
assert '"@' not in css
# ortak katman: ölçüler değişken (varsayılan değerler aynı kalır)
i=s.index('<style id="arena-theme">'); j=s.index('</style>',i); a=s[i:j]
a=re.sub(r'border:2\.5px solid',r'border:var(--u-bw,2.5px) solid',a); a=re.sub(r'border:3px solid var\(--ar-edge\)',r'border:var(--u-bw,3px) solid var(--ar-edge)',a)
for px,v in ((18,'rc'),(16,'rc'),(14,'r2'),(12,'rb'),(10,'rs'),(9,'rs')): a=re.sub(rf'border-radius:{px}px(?=[;}}!])',rf'border-radius:var(--u-{v},{px}px)',a)
a=re.sub(r'inset 0 ([23])px 0 rgba\(255,255,255,(\.\d+)\)',r'var(--u-in,inset 0 \1px 0 rgba(255,255,255,\2))',a); s=s[:i]+a+s[j:]
# erken yükleme
rep("        p = localStorage.getItem('siga_avi_palette');\n      } catch (e) {}","        p = localStorage.getItem('siga_avi_palette');\n        const u = window.__UI_PREVIEW ? sessionStorage.getItem('siga_ui_pv') : localStorage.getItem('siga_ui_v1'); if (/^(arena|saha|blok|murekkep)$/.test(u || '')) document.documentElement.setAttribute('data-ui', u);\n      } catch (e) {}")
# kervan katmanı yalnızca seçiliyken çalışsın
rep("R.classList.add('kv');","const isKv = () => !R.hasAttribute('data-ui'); R.classList.toggle('kv', isKv()); const route0 = window.__arRoute;")
rep("  window.__arRoute = function () {\n    const ov = $('yol-ov')","  window.__arRoute = function () {\n    if (!isKv()) return route0 && route0(); const ov = $('yol-ov')")
rep("  function dress() {\n","  function dress() {\n    if (!isKv()) return;\n")
rep("decide(); job(textures); let dq","decide(); if (isKv()) job(textures); let dq")
rep(".forEach(e => e.remove()); job(textures); const y = $('yol-ov');",".forEach(e => e.remove()); document.querySelectorAll('#mkt-ov .me>canvas,#mkt-ov .kv-lp').forEach(e => e.remove()); if (!isKv()) { document.querySelectorAll('.kv-duel').forEach(e => e.classList.remove('kv-duel')); return; } job(textures); const y = $('yol-ov');")
rep("window.__kv = { S, G, decide, put, get };","window.__kv = { S, G, decide, put, get, reset };")
# market
rep("      f_altin: { k: 'fx'","      ui_kervan: { k: 'ui', n: 'Kervan Yolu', free: 1 }, ui_arena: { k: 'ui', n: 'Sîga Arenası', p: 800 }, ui_saha: { k: 'ui', n: 'Şampiyonlar Sahası', p: 1000 }, ui_blok: { k: 'ui', n: 'Blok Atölyesi', p: 1000 }, ui_murekkep: { k: 'ui', n: 'Mürekkep ve Pirinç', p: 800 },\n      f_altin: { k: 'fx'")
rep("const TB = [['kos', 'Kostüm', ['hat', 'eye', 'cape']], ","const uid = id => id.replace('ui_', '').replace('kervan', ''), has0 = (o, id) => !!IT[id].free || o.own[id] != null, tryUi = () => { if (window.__ui) window.__ui.preview(tab === 'ui' && sel ? uid(sel) : null); };\n    const TB = [['kos', 'Kostüm', ['hat', 'eye', 'cape']], ['ui', 'Arayüz', ['ui']], ")
rep("return i.k === 'theme' ? !!(window.__skin && window.__skin.theme() === i.th) : ","return i.k === 'ui' ? (window.__ui && window.__ui.pv ? window.__ui.cur() === uid(id) : i.free ? !o.on.ui || o.own[o.on.ui] == null : o.on.ui === id && o.own[id] != null) : i.k === 'theme' ? !!(window.__skin && window.__skin.theme() === i.th) : ")
rep("if (i) { const has = o.own[sel] != null, w = worn(sel);","if (i) { const has = has0(o, sel), w = worn(sel);")
rep("(has ? '<button type=\"button\" class=\"act\" data-do=\"' + (w ? 'off' : 'on')","(i.k === 'ui' && window.__ui && window.__ui.pv ? '<button type=\"button\" class=\"act\" data-do=\"pv\">Denemede kullan</button>' : i.free && w ? '<button type=\"button\" class=\"act\" disabled>✓ Kullanıyorsun</button>' : has ? '<button type=\"button\" class=\"act\" data-do=\"' + (w ? 'off' : 'on')")
rep("const x = IT[id], has = o.own[id] != null, w = has && worn(id);\n        const v = ","const x = IT[id], has = has0(o, id), w = (has || x.k === 'ui') && worn(id);\n        const v = x.k === 'ui' ? window.__ui.mini(uid(id)) : ")
rep("(has ? (w ? '✓ Takılı' : '✓ Sende')","(has || (w && x.k === 'ui') ? (w ? '✓ Takılı' : x.free ? 'Ücretsiz' : '✓ Sende')")
rep("'</div><div class=\"gr\">' + buy.map(cell)","'</div><div class=\"gr' + (tab === 'ui' ? ' ui' : '') + '\">' + buy.map(cell)")
rep("tab === 'theme' ? '<div class=\"nt\">Puanla","tab === 'ui' ? '<div class=\"nt\">Bir arayüze dokun, bütün ekran hemen o görünüme geçer. Satın almadan çıkarsan eski görünümün geri gelir.</div>' : tab === 'theme' ? '<div class=\"nt\">Puanla")
rep("function wear(id, onn) { const i = IT[id], o = load(); if (o.own[id] == null) return; if (i.k === 'theme')","function wear(id, onn) { const i = IT[id], o = load(); if (!has0(o, id)) return; if (i.free) { delete o.on.ui; save(o); } else if (i.k === 'theme')")
rep("function changed() { const o = load(); o.ot = Date.now(); save(o);","function changed() { const o = load(); o.ot = Date.now(); save(o); try { window.__ui.apply(); } catch (e) {}")
rep("if (d.tb) { tab = d.tb; sel = ''; return draw(); } if (d.id) { sel = d.id;","if (d.tb) { tab = d.tb; sel = ''; tryUi(); return draw(); } if (d.id) { sel = d.id; tryUi();")
rep("if (d.do === 'close') return close();","if (d.do === 'close') return close(); if (d.do === 'pv') { window.__ui.set(uid(sel)); sel = ''; return draw(); }")
rep("if (d.do === 'off') sel = ''; return draw(); } };","if (d.do === 'off') sel = ''; tryUi(); return draw(); } };")
rep("const ov = $('mkt-ov'); if (ov) ov.remove(); document.documentElement.style.overflow = '';","const ov = $('mkt-ov'); if (ov) ov.remove(); sel = ''; tryUi(); document.documentElement.style.overflow = '';")
rep("      draw(true);\n    }\n    function close(pop)","      tryUi(); draw(true);\n    }\n    function close(pop)")
k=s.rindex('</body>'); s=s[:k]+css+open('/home/claude/ui/ui.js',encoding='utf-8').read()+s[k:]
open('/home/claude/ui/index.html','w',encoding='utf-8').write(s)
y=s.replace('<head>','<head>\n<meta name="robots" content="noindex"><script>window.__UI_PREVIEW = 1;</script>',1); open('/home/claude/ui/yeni.html','w',encoding='utf-8').write(y); print(len(s),len(y))
