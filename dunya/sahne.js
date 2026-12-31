// Durak noktaları, 500x844 resim ölçüsünde. u: zemin ortası, d: ön kenar, l: ışık yeri (yoksa u)
window.__NOKTA = {"kok": {"u": [[336, 718], [169, 600], [328, 483], [178, 381], [297, 292]], "d": [[338, 749], [168, 625], [331, 503], [177, 397], [297, 304]]}, "kale": {"u": [[336, 716], [169, 594], [329, 472], [178, 366], [297, 272]], "d": [[338, 747], [168, 618], [331, 492], [177, 381], [299, 284]]}, "rasat": {"u": [[336, 716], [169, 594], [329, 472], [178, 366], [297, 272]], "d": [[338, 747], [168, 618], [331, 492], [177, 381], [299, 284]]}, "endulus": {"u": [[336, 716], [169, 594], [329, 472], [178, 366], [297, 272]], "d": [[338, 747], [168, 618], [331, 492], [177, 381], [299, 284]]}, "kalyon": {"u": [[270, 760], [216, 630], [265, 514], [227, 398], [262, 285]], "d": [[270, 770], [216, 638], [265, 521], [227, 404], [262, 289]], "l": [[324, 731], [179, 598], [318, 476], [186, 366], [294, 265]]}, "sefer": {"u": [[336, 716], [169, 594], [329, 472], [178, 366], [297, 272]], "d": [[338, 747], [168, 618], [331, 492], [177, 381], [299, 284]]}, "bozkir": {"u": [[336, 716], [169, 594], [329, 472], [178, 366], [297, 272]], "d": [[338, 747], [168, 618], [331, 492], [177, 381], [299, 284]]}};
// Canlı sahne: karanlık ve aydınlık iki resim, uzaklık haritasıyla birleşir. Kamera, sis, su, rüzgâr ve ışık burada.
window.__Sahne = (() => {
  const VS = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `#version 300 es
precision highp float;
uniform sampler2D A,B,D;uniform vec2 R,O,P;uniform float Q,S,T,BL,DK,FA,UZ;uniform int KA;uniform vec3 FG;uniform vec4 L[6];out vec4 o;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
void main(){
  vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/Q,g=(px-O)/S,W=vec2(500.,844.);
  vec3 m=texture(D,g/W).rgb;
  vec2 c=(R/Q*.5-O)/S;float y=clamp(1.-m.r*1.5,0.,1.);
  g+=P*(m.r-.42)*2.+(g-c)*(-UZ)*y;m=texture(D,g/W).rgb;
  float r=m.g,s=m.b;
  if(KA>0){g.x+=r*sin(T*1.6+g.y*.045+g.x*.03)*1.5;g.y+=r*r*sin(T*5.5+g.x*.28)*1.4;
  g+=s*(1.2-m.r)*vec2(sin(T*1.25+g.y*.21+sin(g.x*.05+T*.4)*2.),cos(T*1.05+g.x*.12+g.y*.09))*1.9;}
  vec2 u=clamp(g/W,vec2(.002),vec2(.998));
  vec3 a=texture(A,u,BL).rgb,b=texture(B,u,BL).rgb;float k=0.,hl=0.;
  if(KA>2&&BL<.5){vec2 e=.85/vec2(textureSize(B,0));vec3 a2=texture(A,u+e).rgb+texture(A,u-e).rgb+texture(A,u+vec2(e.x,-e.y)).rgb+texture(A,u-vec2(e.x,-e.y)).rgb,b2=texture(B,u+e).rgb+texture(B,u-e).rgb+texture(B,u+vec2(e.x,-e.y)).rgb+texture(B,u-vec2(e.x,-e.y)).rgb;a=clamp(a+(a-a2*.25)*.75,0.,1.);b=clamp(b+(b-b2*.25)*.75,0.,1.);}
  for(int i=0;i<5;i++){vec2 d=(g-L[i].xy)/L[i].z;k+=L[i].w*exp(-dot(d,d))*(KA>0?.93+.07*n(vec2(T*7.,float(i)*9.)):1.);if(KA>1)hl+=L[i].w*exp(-dot(d,d)*.42);}
  k+=L[5].w*smoothstep(L[5].y+34.,L[5].y-30.,g.y);
  vec3 q=mix(a,b,clamp(k,0.,1.));
  if(KA>0)q+=s*smoothstep(.74,.95,n(g*vec2(.16,.5)+vec2(T*.5,-T*.8)))*.16*FG*(1.-m.r);
  float f=KA<1?0.:smoothstep(.12,.75,m.r)*smoothstep(.38,.8,KA<2?n(g*vec2(.009,.02)+vec2(T*.045,T*.008)):fb(g*vec2(.009,.02)+vec2(T*.045,T*.008)));
  q=mix(q,FG*(.35+.65*clamp(k,0.,1.)),min(.8,f*FA*(KA>1?1.3:1.))*step(.01,1.-BL));
  // Yüksek ve Çok yüksek: ışık huzmeleri, fener parıltısı, derin renk; Çok yüksek'te hepsi daha güçlü
  if(KA>1){float w=KA>2?1.:.72,an=g.x*.86+g.y*.40,y1=g.y/W.y,hz=smoothstep(.34,.74,n(vec2(an*.024+T*.025,T*.045)))*smoothstep(.95,.02,y1);if(KA>2)hz*=.75+.5*n(vec2(an*.085-T*.05,3.));
  float y0=dot(q,vec3(.3,.59,.11));q=mix(vec3(y0),q,1.+.24*w);q=mix(q,q*q*(3.-2.*q),.38*w);
  q+=(1.-q)*FG*hz*.40*w*(1.-BL*.7);q+=(1.-q)*mix(FG,vec3(1.,.66,.28),.6)*sqrt(clamp(hl,0.,1.))*.36*w*(1.-BL*.5);q+=q*q*clamp(k,0.,1.)*.2*w;}
  vec2 v=px/(R/Q)*2.-1.;q*=DK*(1.-.2*dot(v,v)*.6);
  o=vec4(q+(h(gl_FragCoord.xy)-.5)*.012,1.);
}`;
  const PVS = '#version 300 es\nuniform vec2 R;uniform float Q;in vec4 a0;in vec4 a1;out vec4 vC;out float vK;void main(){vec2 ndc=vec2(a0.x*Q/R.x*2.-1.,1.-a0.y*Q/R.y*2.);gl_Position=vec4(ndc,0.,1.);gl_PointSize=max(1.,a0.z*Q);vC=a1;vK=a0.w;}';
  const PFS = '#version 300 es\nprecision mediump float;in vec4 vC;in float vK;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;if(vK>.5){float c=cos(vK),s=sin(vK);p=vec2(p.x*c-p.y*s,p.x*s+p.y*c);p.y*=1.9;}float d=dot(p,p);if(d>1.)discard;float a=smoothstep(1.,.25,d)*vC.a;o=vec4(vC.rgb*a,a);}';
  const tv = document.getElementById('d-sahne'), gl = tv && tv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
  const cam = { x: 0, y: 0, s: 1, bl: 0, dk: 1, uz: 0 }, isik = [0, 0, 0, 0, 0, 0]; let nok = [], sis = [1, 1, 1], sisG = .5, dok = {}, simdi = null, yetim = null, U = {}, w = 1, h = 1, q = 1, tilt = [0, 0], hed = [0, 0], cizildi = () => {};
  let prog = null, vbo = null, aLoc = 0, pProg = null, pVbo = null, pU = {}, pCap = 0, kayip = false, sonSec = null, sonNo = [];
  function kurGl() {
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
    const p = prog = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p);
    vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); aLoc = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(aLoc); gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['A', 'B', 'D', 'R', 'O', 'P', 'Q', 'S', 'T', 'BL', 'DK', 'FA', 'UZ', 'FG', 'L', 'KA']) U[n] = gl.getUniformLocation(p, n);
    gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1); gl.uniform1i(U.D, 2);
    // Tanecik shader'ı: tüm parçacıkları tek GPU çizim çağrısında (gl.POINTS) çizer
    const pp = pProg = gl.createProgram(); gl.attachShader(pp, sh(gl.VERTEX_SHADER, PVS)); gl.attachShader(pp, sh(gl.FRAGMENT_SHADER, PFS)); gl.linkProgram(pp);
    pU = { R: gl.getUniformLocation(pp, 'R'), Q: gl.getUniformLocation(pp, 'Q'), a0: gl.getAttribLocation(pp, 'a0'), a1: gl.getAttribLocation(pp, 'a1') };
    pVbo = gl.createBuffer(); pCap = 0;
  }
  if (gl) {
    kurGl();
    // Telefon arka planda ya da bellek azalınca GPU'yu geri alabilir: bağlam dönünce her şey yeniden kurulur, dünya kararmaz
    tv.addEventListener('webglcontextlost', e => { e.preventDefault(); kayip = true; dok = {}; simdi = yetim = null; });
    tv.addEventListener('webglcontextrestored', () => { kayip = false; dok = {}; simdi = yetim = null; sonCiz = ''; kurGl(); gl.viewport(0, 0, tv.width, tv.height); if (sonSec) sec(...sonSec).catch(() => console.error('Sahne resmi inmedi: ' + sonSec[0])); });
  }
  const resimImg = s => new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = x; i.src = s; });
  const resim = s => (gl && typeof createImageBitmap === 'function' && /^https?:/.test(location.protocol))
    ? fetch(s).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(b => createImageBitmap(b)).catch(() => resimImg(s))   // çözülemezse eski yol
    : resimImg(s);
  let sonCiz = '';
  function yukle(k) {   // bir dünyanın üç resmini getirir, ikinci istekte hazırdır
    const G = window.__kalite, no = k + G.k; if (dok[no]) return dok[no]; const s = Promise.all(['-off', '', '-h'].map(e => resim(G.img(k + e)))).then(R => gl ? R.map(i => {
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); if (i.close) i.close(); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }) : R);
    dok[no] = s; s.catch(() => { if (dok[no] === s) delete dok[no]; }); return s;   // resim inmezse kayıt silinir, sonraki istek yeniden dener
  }
  let istek = 0;   // hızlı geçişte geç inen eski dünya, yenisinin üstüne yazmasın
  async function sec(k, o) { sonSec = [k, o]; if (kayip) return; const no = ++istek, ad = k + window.__kalite.k, t = await yukle(k); if (no !== istek || kayip) return; if (yetim && yetim !== t) { if (gl) yetim.forEach(y => gl.deleteTexture(y)); } yetim = null; simdi = t; nok = o.nok; sis = o.sis; sisG = o.sisG; sonCiz = ''; if (gl) t.forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); }); azalt(ad); }
  // yalnız son iki dünya bellekte kalır; ötekilere dönülünce yeniden yüklenir
  function azalt(ad) { sonNo = [ad, ...sonNo.filter(x => x !== ad)].slice(0, 2); for (const x in dok) if (!sonNo.includes(x)) { const p = dok[x]; delete dok[x]; p.then(t => { if (gl && !kayip && t !== simdi && t !== yetim) t.forEach(y => gl.deleteTexture(y)); }).catch(() => {}); } }
  function temizle() { sonCiz = ''; for (const x in dok) { const p = dok[x]; delete dok[x]; p.then(t => { if (t === simdi) yetim = t; else if (gl) t.forEach(y => gl.deleteTexture(y)); }).catch(() => {}); } }
  function boy(a, b, d) { w = a; h = b; q = d; sonCiz = ''; if (!tv) return; tv.width = Math.round(a * d); tv.height = Math.round(b * d); if (gl) gl.viewport(0, 0, tv.width, tv.height); }
  function ciz(t, durgun) {
    if (!simdi || !tv || kayip) return; tilt[0] += (hed[0] + (durgun ? 0 : Math.sin(t * .35) * 3.2) - tilt[0]) * .06; tilt[1] += (hed[1] + (durgun ? 0 : Math.cos(t * .27) * 2) - tilt[1]) * .06;
    if (durgun) { const im = [cam.x.toFixed(2), cam.y.toFixed(2), cam.s.toFixed(4), cam.bl.toFixed(2), cam.dk.toFixed(2), cam.uz.toFixed(2), tilt[0].toFixed(2), tilt[1].toFixed(2), window.__kalite.k, isik.join(',')].join('|'); if (im === sonCiz) return; sonCiz = im; } else sonCiz = '';
    if (!gl) { const c = tv.getContext('2d'); c.setTransform(q, 0, 0, q, 0, 0); c.drawImage(simdi[isik[4] > .5 ? 1 : 0], cam.x, cam.y, 500 * cam.s, 844 * cam.s); c.fillStyle = `rgba(0,0,0,${1 - cam.dk})`; c.fillRect(0, 0, w, h); return; }
    gl.useProgram(prog); gl.disable(gl.BLEND); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.enableVertexAttribArray(aLoc); gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(U.R, tv.width, tv.height); gl.uniform1f(U.Q, q); gl.uniform2f(U.O, cam.x, cam.y); gl.uniform1f(U.S, cam.s); gl.uniform1f(U.T, durgun ? 0 : t); gl.uniform1f(U.BL, cam.bl); gl.uniform1f(U.DK, cam.dk); gl.uniform1f(U.UZ, cam.uz); gl.uniform1i(U.KA, window.__kalite.k); gl.uniform1f(U.FA, sisG); gl.uniform3fv(U.FG, sis); gl.uniform2f(U.P, tilt[0], tilt[1]);
    const L = [], tam = nok && nok.length > 4; for (let i = 0; i < 5; i++) { const n = tam && nok[i]; if (n) L.push(n[0], n[1] - 52 * n[2], 118 * n[2], isik[i]); else L.push(0, 0, 1, 0); } L.push(0, tam ? nok[4][1] - 44 : 0, 1, tam ? isik[5] : 0); gl.uniform4fv(U.L, L); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function tozCiz(buf, n) {
    if (!gl || !pProg || !n || !simdi || kayip) return;
    sonCiz = '';
    gl.useProgram(pProg); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform2f(pU.R, tv.width, tv.height); gl.uniform1f(pU.Q, q);
    gl.bindBuffer(gl.ARRAY_BUFFER, pVbo);
    const view = buf.subarray(0, n * 8);
    if (view.byteLength > pCap) { pCap = Math.max(view.byteLength, 2048); gl.bufferData(gl.ARRAY_BUFFER, pCap, gl.DYNAMIC_DRAW); }
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, view);
    if (pU.a0 >= 0) { gl.enableVertexAttribArray(pU.a0); gl.vertexAttribPointer(pU.a0, 4, gl.FLOAT, false, 32, 0); }
    if (pU.a1 >= 0) { gl.enableVertexAttribArray(pU.a1); gl.vertexAttribPointer(pU.a1, 4, gl.FLOAT, false, 32, 16); }
    gl.drawArrays(gl.POINTS, 0, n);
    if (pU.a1 >= 0 && pU.a1 !== aLoc) gl.disableVertexAttribArray(pU.a1);
  }
  return { cam, isik, sec, yukle, temizle, boy, ciz, toz: tozCiz, egil(x, y) { hed = [x, y]; }, get canli() { return !!gl; } };
})();
