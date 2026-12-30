'use strict';
/* آینه: صحنه (آب و محصول‌ها) پشت شیشه‌ی بخارگرفته.
   Ayne.set('sobh', [21945, 21941], {sel, big})  چیدن محصول‌ها روی آب؛ ms: مدت عوض شدن
   Ayne.fog(1)                 بخار کامل؛ 0 بی‌بخار
   Ayne.look('khoshk')         شکل بخار: aram، khoshk، charb، hassas
   Ayne.write('سارا')          اسم با رد انگشت روی بخار؛ قطره از ته حرف‌ها راه می‌افتد
   Ayne.wipe(x, y, x0, y0)     رد انگشت، به پیکسل صفحه؛ wiped چه سهمی پاک شده
   Ayne.open(x, y)             بخار از همان نقطه کنار می‌رود
   Ayne.film('negah', 'ab', .4)  فیلم پشت بخار؛ دومی با این شدت روی اولی می‌آید. بی‌ورودی: هیچ فیلمی
   Ayne.mist(fog, day)         بخار و روشنی، بی‌درنگ (با اسکرول)؛ heal(ms) رد انگشت و نوشته را آرام می‌بندد
   بدون WebGL2 همان صحنه با یک پرده‌ی ساده نشان داده می‌شود. */
const Ayne = (() => {
  const box = document.getElementById('stage'), cv = box.querySelector('canvas'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const gl = new URLSearchParams(location.search).has('sade') ? null : cv.getContext('webgl2', {alpha: false, antialias: false, powerPreference: 'high-performance'}), flat = gl ? null : cv.getContext('2d');
  const mk = (w, h) => Object.assign(document.createElement('canvas'), {width: w, height: h}); // foot: خط آب، ۶۰٪ قد صفحه؛ روی گوشی کوتاه بالاتر تا دکمه‌ها جا شوند
  let foot = 0, W = 0, H = 0, L = 0, dpr = 1, time = 0, last = 0, run = false, asleep = false, still = false, need = 9, dirty = true;
  const tw = {}, cur = {day: 0, fog: 1, big: .55, gloss: .5, crack: 0, blush: 0, dens: .5, open: 0, reel: 1};
  const LOOK = {aram: {big: .45, gloss: .5, crack: 0, blush: 0, dens: .42}, khoshk: {big: .2, gloss: .15, crack: 1, blush: 0, dens: .1}, charb: {big: 1, gloss: 1, crack: 0, blush: 0, dens: .95}, hassas: {big: .5, gloss: .5, crack: 0, blush: 1, dens: .5}};
  const to = (k, v, ms = 600) => { if (calm || !ms) { cur[k] = v; delete tw[k] } else tw[k] = {a: cur[k], b: v, t: performance.now(), ms}; wake() };

  /* ---------- عکس‌ها ---------- */
  const pics = new Map(), get = u => { if (!pics.has(u)) { const i = new Image(); i.src = u; pics.set(u, i.decode().then(() => i).catch(e => { pics.delete(u); throw e })) } return pics.get(u) };
  const url = (id, w) => `img/p/${id}-${w}.webp`, tex = new Map();
  const upload = (key, img, mip = true) => { if (!gl) { tex.set(key, img); return img } let t = tex.get(key); if (t) return t; t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    wrap(mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D); tex.set(key, t); return t };
  const wrap = min => { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE) };

  /* ---------- فیلم پشت بخار: تا فیلم برسد (یا گوشی اجازه ندهد) عکس همان صحنه می‌ماند ---------- */
  const films = new Map(); let reel = [];
  const film = n => { let f = films.get(n); if (!f) { f = {n, at: -1, t: 0}; films.set(n, f); get(`film/${n}.webp`).then(i => { f.img = i; dirty = true; wake() }).catch(() => {}) } return f };
  const load = f => { if (f.v || calm) return; const v = f.v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'auto'; v.tabIndex = -1; v.src = `film/${f.n}.mp4`; box.append(v) };
  const roll = () => { for (const f of films.values()) if (f.v) { if (!asleep && !still && !document.hidden && reel.some(r => r[0] === f)) { if (f.v.paused) f.v.play().catch(() => {}) } else if (!f.v.paused) f.v.pause() } };
  const show = (a, b, k = 0) => { reel = [[a, 1], [b, k]].filter(([n, al]) => n && al > .002).map(([n, al]) => [film(n), al]); reel.forEach(([f]) => load(f)); cur.reel = 1; delete tw.reel; dirty = true; roll(); wake() };
  const shot = f => { if (flat) return f.v?.readyState > 1 ? f.v : f.img; if (f.fresh) { f.fresh = false; const old = f.tex; if (!old) f.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, f.tex); if (!old) wrap(gl.LINEAR); try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, f.v); f.live = true } catch {} } return f.live ? f.tex : f.img && upload('film/' + f.n, f.img, false) };
  addEventListener('pointerdown', roll, true); // حالت کم‌مصرف گوشی: فیلم با اولین لمس راه می‌افتد

  /* ---------- برنامه‌های کارت گرافیک ---------- */
  const VS = `#version 300 es
in vec2 a;uniform vec4 r;uniform float up;out vec2 v;void main(){v=a;vec2 p=r.xy+a*r.zw;gl_Position=vec4(p.x*2.-1.,(p.y*2.-1.)*up,0,1);}`;
  const SPRITE = `#version 300 es
precision mediump float;in vec2 v;out vec4 o;uniform sampler2D t;uniform float al,dim,ref,sh;uniform vec3 tint;
void main(){if(sh>0.){vec2 d=(v-.5)*2.;float k=exp(-dot(d,d)*3.2);o=vec4(tint*k*sh,k*sh);return;}
vec4 c=texture(t,ref>0.?vec2(v.x,1.-v.y*.62):v);c.rgb=mix(c.rgb,tint*c.a,dim);float f=ref>0.?ref*pow(1.-v.y,1.7):1.;o=c*al*f;}`;
  const SMALL = `#version 300 es
precision mediump float;in vec2 v;out vec4 o;uniform sampler2D t;uniform vec2 px;void main(){vec4 s=vec4(0);float w=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){float k=exp(-float(i*i+j*j)*.28);s+=texture(t,v+vec2(i,j)*px)*k;w+=k;}o=s/w;}`;
  const MAIN = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D S,B,M,D;uniform vec2 R;uniform float T,fog,day,big,gloss,crack,blush,dens,base,op;uniform vec2 oc;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.13));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return ns(p)*.55+ns(p*2.1+3.7)*.29+ns(p*4.3+9.1)*.16;}
// یک لایه قطره‌ی ریز: xy شیبِ قطره، z پوشش
vec3 bead(vec2 p,float s,float fill,float sd){vec2 q=p/s;q.x+=.5*mod(floor(q.y),2.);vec2 i=floor(q),f=fract(q)-.5;float n=h1(i+sd);vec2 c=(h2(i+sd+3.7)-.5)*.42;float r=mix(.10,.29,pow(h1(i+sd+9.2),1.6))*step(n,fill);
 vec2 d=(f-c)/max(r,.001);d.x*=1.+.22*(h1(i+sd+5.1)-.5);d+=.10*sin(d.yx*2.6+n*6.28);float k=length(d),e=clamp(1.2/(r*s),.04,.5);return vec3(d,(1.-smoothstep(1.-e,1.,k))*step(.001,r));}
float cells(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),q=g+h2(i+g)*.86-f;float d=dot(q,q);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
vec3 lens(vec2 n,float amp){return texture(S,clamp(v-n*amp/R,0.,1.)).rgb;}
void main(){vec2 p=v*R;float m=texture(M,v).r;
 vec2 e=vec2(texture(M,v+vec2(1.5/R.x,0)).r-texture(M,v-vec2(1.5/R.x,0)).r,texture(M,v+vec2(0,1.5/R.y)).r-texture(M,v-vec2(0,1.5/R.y)).r);
 float od=length((p-oc)*vec2(1,.8))+26.*ns(p*.03+4.)+9.*ns(p*.12);float om=op>0.?1.-smoothstep(op-34.,op+6.,od):0.;m=max(m,om);
 float un=.80+.34*fbm(p*.013+vec2(0,T*.006)),th=clamp(fog*un,0.,1.)*(1.-m);
 float dp=max(0.,v.y-base);vec2 rp=dp>0.?vec2(sin(v.y*R.y*.21+T*1.5)*.0016+sin(v.y*R.y*.083-T*.9+v.x*7.)*.0022,sin(v.x*R.x*.05+T*1.1)*.0011)*smoothstep(0.,.05,dp):vec2(0);
 vec3 c=texture(S,v+rp+e*vec2(5)/R).rgb,b=texture(B,v+(vec2(ns(p*.05),ns(p*.05+9.))-.5)*.03).rgb;
 float lum=dot(b,vec3(.3,.55,.15));vec3 hz=mix(mix(b*.62,vec3(.125,.215,.255),.46)+.018,mix(b,vec3(.835,.885,.895),.62),day);
 // رگه‌ی دیده نشده‌ی بخار، دانه‌ی ریز و لبه‌ی سنگین‌تر آینه
 vec2 vg=v-.5;hz*=1.+(fbm(p*.02+11.)-.5)*mix(.30,.10,day)-dot(vg,vg)*mix(.42,.10,day);hz+=(h1(floor(p*1.6))-.5)*mix(.030,.034,day);
 if(crack>.01){vec2 q=p+7.*(vec2(ns(p*.03),ns(p*.03+5.))-.5);float a=cells(q/38.),a2=cells(q/16.+8.);float l=(1.-smoothstep(.0,.055,a))*.95+(1.-smoothstep(.0,.05,a2))*.34;hz=mix(hz,mix(c*.9,hz*.72,.35),clamp(l,0.,1.)*crack*.75);hz+=crack*(1.-smoothstep(.05,.12,a))*smoothstep(.02,.055,a)*.034;}
 if(blush>.01){float g=exp(-pow(length((p-vec2(R.x*.5,R.y*.43))/vec2(R.x*.40,R.y*.17)),2.)*1.1)*(.70+.6*fbm(p*.024+T*.05));hz=mix(hz,mix(vec3(.66,.33,.38),hz,.30),clamp(g*blush*.86,0.,.86));}
 vec3 col=mix(c,hz,th);
 float ed=clamp(length(e)*2.,0.,1.);col*=1.-.16*ed*fog;col+=ed*max(0.,-e.y)*fog*mix(.30,.16,day); // آبِ جمع‌شده لبه‌ی رد انگشت
 float alive=fog*(1.-om);vec3 q=vec3(0);float k=0.;
 for(int i=0;i<3;i++){float s=i==0?6.5:i==1?mix(11.,17.,big):mix(20.,46.,big);float fl=i==0?mix(.30,.62,dens):i==1?mix(.16,.62,dens):mix(.02,.66,dens*dens);vec3 z=bead(p+float(i)*31.7,s,fl*mix(1.,.16,m),float(i)*17.3);
  if(z.z>0.){float amp=i==0?6.:i==1?16.:34.;vec3 l=lens(z.xy,amp)*mix(.80,1.24,smoothstep(-.9,.9,z.y));float w=z.z*(i==0?.30:.62);l=mix(l,hz,i==0?.45:.16)*mix(1.,.84+.16*smoothstep(1.,.7,length(z.xy)),1.);vec2 hp=z.xy-vec2(-.34,-.42);l+=gloss*(i==0?.10:.52)*exp(-dot(hp,hp)*(i==2?26.:12.))*mix(.75,.9,day);col=mix(col,l,w*alive);}}
 vec4 d=texture(D,v);if(d.a>.05){vec2 n=(d.rg-.5)*2.;float w=smoothstep(.30,.62,d.a);vec3 l=lens(n,30.)*mix(.72,1.30,smoothstep(-.9,.95,n.y));vec2 hp=n-vec2(-.30,-.46);l+=.55*exp(-dot(hp,hp)*16.);l*=1.-.22*smoothstep(.72,1.05,length(n));col=mix(col,l,w*mix(.55,1.,d.b));}
 o=vec4(col+(h1(p+fract(T))-.5)/255.,1);}`;
  let sp, sm, main, quad, fS, fA, fB, tM, tD;
  const prog = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h) } gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n) } return {p, u} };
  const fbo = (w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); wrap(gl.LINEAR); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return {t, f, w, h, free() { gl.deleteTexture(t); gl.deleteFramebuffer(f) }} };
  function init() { sp = prog(VS, SPRITE); sm = prog(VS, SMALL); main = prog(VS, MAIN); quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); [tM, tD] = [0, 0].map(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); wrap(gl.LINEAR); return t }); tex.clear(); films.forEach(f => { f.tex = f.live = f.fresh = null }); fS = fA = fB = null }

  /* ---------- بخار، اسم و قطره‌ها؛ یک پیکسل بوم = یک پیکسل صفحه ---------- */
  const wipeC = mk(1, 1), nameC = mk(1, 1), maskC = mk(1, 1), dropC = mk(1, 1), [wc, nc, mc, dc] = [wipeC, nameC, maskC, dropC].map(c => c.getContext('2d')); let maskNew = true, dropNew = true, seen = new Set(), all = 1, drops = [], job = 0;
  const shape = (() => { const n = 64, c = mk(n, n), x = c.getContext('2d'), d = x.createImageData(n, n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = (i - 31.5) / 29, b = (j - 33) / 29, w = b < 0 ? 1 - .34 * b * b * -b * 2.2 : 1, u = a / Math.max(.3, w), r = Math.hypot(u, b), k = (j * n + i) * 4; d.data[k] = 127 + 127 * Math.max(-1, Math.min(1, u)); d.data[k + 1] = 127 + 127 * Math.max(-1, Math.min(1, b)); d.data[k + 2] = 255; d.data[k + 3] = 255 * Math.max(0, Math.min(1, (1.03 - r) * 7)) } x.putImageData(d, 0, 0); return c })();
  const rub = (c, x0, y0, x, y, w, soft = 7) => { c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#fff'; for (let i = 0; i < soft; i++) { c.globalAlpha = i === soft - 1 ? 1 : .22 + .10 * i; c.lineWidth = w * (1 - .46 * i / Math.max(1, soft - 1)); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x + .01, y); c.stroke() } c.globalAlpha = 1; maskNew = true };
  const drip = (x, y, r = 5, run = 120) => { if (drops.length < 34 && !calm) drops.push({x, y, r, v: 0, wait: Math.random() * 500, left: run, sway: Math.random() * 6}) };
  const wipe = (x, y, x0 = x, y0 = y, w = 74) => { rub(wc, x0, y0, x, y, w); const n = Math.ceil(Math.hypot(x - x0, y - y0) / 14) + 1; for (let i = 0; i <= n; i++) { const a = x0 + (x - x0) * i / n, b = y0 + (y - y0) * i / n; for (let dx = -26; dx <= 26; dx += 26) for (let dy = -26; dy <= 26; dy += 26) { const g = Math.floor((a + dx) / 26), k = Math.floor((b + dy) / 26); if (g >= 0 && k >= 0 && g * 26 < W && k * 26 < H * .66 && k * 26 > H * .2) seen.add(g + ',' + k) } } wake() };
  const blank = () => { wc.clearRect(0, 0, W, L); nc.clearRect(0, 0, W, L); seen = new Set(); drops = []; job++; close = 0; maskNew = dropNew = true; cur.open = 0; delete tw.open; wake() };
  /* اسم: خطِ نستعلیق که از راست به چپ، با سرعت دست، باز می‌شود؛ بعد از ته حرف‌ها قطره راه می‌افتد */
  async function write(text, {y = .4, ms = 1300, size = 0, wide = .78, drip: wet = true} = {}) {
    const my = ++job; close = 0; nc.clearRect(0, 0, W, L); maskNew = true; wake(); if (!text) return false; try { await document.fonts.load('80px Dast', text) } catch {} if (my !== job) return false;
    const t = mk(W, L), c = t.getContext('2d', {willReadFrequently: true}); c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; let f = size || Math.min(W * .34, 150); c.font = `${f}px Dast`; let m = c.measureText(text), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight; f = Math.min(f, f * W * wide / w); c.font = `${f}px Dast`; m = c.measureText(text);
    const x = W / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, by = H * y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2; c.fillStyle = c.strokeStyle = '#fff'; c.lineJoin = c.lineCap = 'round'; for (const [q, a] of [[f * .034 + 4.5, .22], [f * .034 + 3, .4], [f * .034 + 1.6, .6], [f * .034, 1]]) { c.globalAlpha = a; c.lineWidth = q; c.strokeText(text, x, by) } c.globalAlpha = 1; c.fillText(text, x, by);
    const r = x + m.actualBoundingBoxRight + 14, l = x - m.actualBoundingBoxLeft - 14, t0 = performance.now(), feet = [];
    if (wet) { const d = c.getImageData(0, 0, W, L).data; for (let gx = Math.max(6, l | 0); gx < Math.min(W - 6, r); gx += 9) for (let gy = Math.min(L - 1, by + f * 1.1 | 0); gy > by - f * 1.4; gy -= 2) if (d[(gy * W + gx) * 4 + 3] > 200) { feet.push([gx, gy]); break } }
    return new Promise(ok => { let was = r; const step = now => { if (my !== job) return ok(false); const k = calm || !ms ? 1 : Math.min(1, (now - t0) / ms), e = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2, at = r + (l - r) * e; if (was - at > .2) { const a = Math.max(0, Math.floor(at)), b = Math.min(W, Math.ceil(was) + 1); if (b > a) { nc.clearRect(a, 0, b - a, L); nc.drawImage(t, a, 0, b - a, L, a, 0, b - a, L) } was = at; maskNew = true } wake();
      if (k < 1) return requestAnimationFrame(step); feet.sort((a, b) => b[1] - a[1]); const used = []; for (const [a, b] of feet) if (used.length < 4 && used.every(u => Math.abs(u - a) > 34)) { used.push(a); setTimeout(() => my === job && drip(a, b, 3.6 + Math.random() * 2, 46 + Math.random() * 90), 260 + used.length * 420) } ok(true) }; requestAnimationFrame(step) });
  }
  let close = 0; const heal = (ms = 700) => { if (!close) { job++; close = ms; wake() } };
  let fade = 0; function wet(dt) { // هر فریم: بخار آرام برمی‌گردد، قطره‌ها با گیر و رها پایین می‌روند و راهشان پاک می‌شود
    if (close) { const k = Math.min(1, dt / close * 1.6); close = Math.max(0, close - dt); for (const c of [wc, nc]) if (close) { c.globalCompositeOperation = 'destination-out'; c.fillStyle = `rgba(0,0,0,${k})`; c.fillRect(0, 0, W, L); c.globalCompositeOperation = 'source-over' } else c.clearRect(0, 0, W, L); if (!close) { drops = []; dropNew = true } maskNew = true }
    if ((fade += dt) > 140) { fade = 0; if (seen.keep !== true && cur.fog > .2) { wc.globalCompositeOperation = 'destination-out'; wc.fillStyle = 'rgba(0,0,0,.012)'; wc.fillRect(0, 0, W, L); wc.globalCompositeOperation = 'source-over'; maskNew = true } }
    if (!drops.length && !dropNew) return; dc.clearRect(0, 0, W, L); dropNew = drops.length > 0;
    for (const d of drops) { if ((d.wait -= dt) <= 0 && d.left > 0) { d.v += ((d.r * d.r * .006 + .02) - d.v) * .05; const go = Math.min(d.left, d.v * dt), y0 = d.y, x0 = d.x; d.y += go; d.x += Math.sin(d.y * .045 + d.sway) * go * .10; d.left -= go; d.r = Math.max(2.4, d.r - go * .006); rub(nc, x0, y0, d.x, d.y, d.r * 1.6, 1); if (Math.random() < .007 * dt / 16) d.wait = 120 + Math.random() * 500, d.v *= .2 } else if (d.left <= 0) d.old = (d.old || 0) + dt;
      const a = d.old > 5000 ? Math.max(0, 1 - (d.old - 5000) / 1500) : 1, s = d.r * 2.5; dc.globalAlpha = a; dc.drawImage(shape, d.x - s / 2, d.y - s * .62 - d.v * 16, s, s * 1.18 + d.v * 22) } dc.globalAlpha = 1; drops = drops.filter(d => d.y < L + 20 && !(d.old > 6500));
  }

  /* ---------- چیدن محصول‌ها ---------- */
  let items = [], sel = -1; const bgs = {sobh: 0, shab: 0};
  function place(ids, one, low) { // کنار هم، از راست به چپ به ترتیب استفاده؛ اندازه‌ها نسبت به هم
    const n = ids.length, S = ids.map(i => ANDAZE[i]), wide = S.map(s => s[0] * s[1]), sum = wide.reduce((a, b) => a + b, 0), gap = n > 4 ? .55 : 1.1, top = low ? H * .355 : Math.max(183, H * .24), k = one ? Math.min((foot - top) * .92 / Math.max(...S.map(s => s[0])), W * .62 / sum) : Math.min((W - 26) / (sum + gap * (n - 1)), (foot - top) / Math.max(...S.map(s => s[0]))), g = one ? 0 : Math.min(gap * k + (W - 26 - (sum + gap * (n - 1)) * k) / (n + 1), 30); let x = W / 2 + (sum * k + g * (n - 1)) / 2;
    return ids.map((id, i) => { const w = wide[i] * k, o = {id, w, h: S[i][0] * k, x: x - w / 2}; x -= w + g; return o });
  }
  async function set(world, ids = [], {ms = 700, one = false, low = false} = {}) {
    const my = set.my = (set.my || 0) + 1, imgs = await Promise.all([get(`img/${world}.webp`), ...ids.map(i => get(url(i, world)))]); if (my !== set.my) return false; size(); upload(world, imgs[0]); ids.forEach((id, i) => upload(url(id, world), imgs[i + 1]));
    sel = -1; to('day', world === 'sobh' ? 1 : 0, ms); items.forEach(i => { i.gone = true; i.to = 0 }); for (const p of place(ids, one, low)) items.push({...p, world, one, low, a: calm || !ms ? 1 : 0, to: 1, s: 1, st: 1, d: 0, dt: 0}); if (calm || !ms) items = items.filter(i => !i.gone); set.ms = ms || 1; dirty = true; wake(); return true;
  }
  const live = () => items.filter(i => !i.gone), pick = i => { sel = i; live().forEach((o, j) => { o.st = i < 0 ? 1 : j === i ? Math.max(1, Math.min(1.24, (foot - Math.max(158, H * .2)) / o.h)) : .96; o.dt = i < 0 || j === i ? 0 : .42 }); dirty = true; wake() };
  const hit = (x, y) => { let best = -1, far = 30; live().forEach((o, i) => { const d = Math.max(0, Math.abs(x - o.x) - o.w / 2) + Math.max(0, y - foot - 40) + Math.max(0, foot - o.h - 20 - y); if (d < far) far = d, best = i }); return best };

  /* ---------- کشیدن ---------- */
  const rect = (p, x, y, w, h) => gl.uniform4f(p.u.r, x / W, y / L, w / W, h / L);
  function scene() {
    const by = foot, bg = w => { const s = Math.max(W / 1080, by / 1490.4, (L - by) / 993.6), a = 1080 * s, b = 2484 * s; return [(W - a) / 2, by - b * .6, a, b] }, cover = () => { const s = Math.max(W / 720, L / 1280); return [(W - 720 * s) / 2, (L - 1280 * s) / 2, 720 * s, 1280 * s] };
    if (flat) { const c = flat; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; for (const [w, a] of [['shab', 1], ['sobh', cur.day]]) if (tex.get(w) && a > 0) { c.globalAlpha = a; c.drawImage(tex.get(w), ...bg(w)) } for (const [f, al] of reel) { const p = shot(f); if (p) { c.globalAlpha = al * cur.reel; c.drawImage(p, ...cover()) } } for (const i of items) { c.globalAlpha = i.a * (1 - i.d * .5); c.drawImage(tex.get(url(i.id, i.world)), i.x - i.w * i.s / 2, by - i.h * i.s, i.w * i.s, i.h * i.s) } c.globalAlpha = cur.fog * .9; c.fillStyle = cur.day > .5 ? '#dfe8ea' : '#1b2f38'; c.fillRect(0, 0, W, L); c.globalAlpha = Math.min(1, cur.fog * 1.2); if (cur.fog > .05) c.drawImage(nameC, 0, 0, W, L); c.globalAlpha = 1; return }
    gl.bindFramebuffer(gl.FRAMEBUFFER, fS.f); gl.viewport(0, 0, fS.w, fS.h); gl.clearColor(.063, .122, .153, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(sp.p); gl.uniform1f(sp.u.up, 1); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(sp.u.t, 0);
    const put = (t, r, al = 1, dim = 0, ref = 0, sh = 0, tint = [.06, .12, .15]) => { gl.bindTexture(gl.TEXTURE_2D, t); rect(sp, ...r); gl.uniform1f(sp.u.al, al); gl.uniform1f(sp.u.dim, dim); gl.uniform1f(sp.u.ref, ref); gl.uniform1f(sp.u.sh, sh); gl.uniform3f(sp.u.tint, ...tint); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) };
    if (tex.get('shab') && cur.day < 1) put(tex.get('shab'), bg()); if (tex.get('sobh') && cur.day > 0) put(tex.get('sobh'), bg(), tex.get('shab') ? cur.day : 1);
    for (const [f, al] of reel) { const t = shot(f); if (t) put(t, cover(), al * cur.reel) }
    const order = items.map((o, i) => [o, i]).sort((a, b) => a[0].s - b[0].s); for (const [i] of order) { const t = tex.get(url(i.id, i.world)); if (!t || i.a <= .003) continue; const w = i.w * i.s, h = i.h * i.s, x = i.x - w / 2, day = i.world === 'sobh', tint = day ? [.80, .86, .87] : [.07, .15, .18];
      put(t, [x, by - 1.5, w, h * .62], i.a, i.d, day ? .40 : .46, 0, tint); put(t, [x - w * .16, by - w * .11, w * 1.32, w * .24], 1, 0, 0, i.a * (day ? .34 : .62), day ? [.30, .42, .46] : [.01, .04, .05]); put(t, [x, by - h, w, h], i.a, i.d, 0, 0, tint) }
    gl.disable(gl.BLEND); gl.useProgram(sm.p); gl.uniform1f(sm.u.up, 1); gl.uniform1i(sm.u.t, 0); gl.uniform4f(sm.u.r, 0, 0, 1, 1); for (const [a, b, k] of [[fS, fA, 3.2 / fA.w * .33], [fA, fB, 1.35 / fA.w], [fB, fA, 1.35 / fA.w]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h); gl.bindTexture(gl.TEXTURE_2D, a.t); gl.uniform2f(sm.u.px, k, k * W / L); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) }
  }
  const send = (t, c, unit) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c) };
  function draw() {
    if (dirty) scene(); if (flat) { if (!dirty) scene(); dirty = false; return } dirty = false;
    if (maskNew) { mc.globalCompositeOperation = 'source-over'; mc.fillStyle = '#000'; mc.fillRect(0, 0, W, L); mc.globalCompositeOperation = 'lighter'; mc.drawImage(wipeC, 0, 0); mc.drawImage(nameC, 0, 0); send(tM, maskC, 2); maskNew = false } send(tD, dropC, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(main.p); const u = main.u; gl.uniform1f(u.up, -1); gl.uniform4f(u.r, 0, 0, 1, 1); [[u.S, fS.t, 0], [u.B, fA.t, 1], [u.M, tM, 2], [u.D, tD, 3]].forEach(([l, t, i]) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(l, i) });
    gl.uniform2f(u.R, W, L); gl.uniform1f(u.T, time / 1000 % 600); gl.uniform1f(u.base, foot / L); for (const k of ['fog', 'day', 'big', 'gloss', 'crack', 'blush', 'dens']) gl.uniform1f(u[k], cur[k]); gl.uniform1f(u.op, cur.open); gl.uniform2f(u.oc, ...(open.at || [W / 2, H * .4])); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.activeTexture(gl.TEXTURE0);
  }
  let odd = false; function frame(t) {
    if (!run) return; if (asleep || document.hidden) { run = false; return } requestAnimationFrame(frame); const dt = Math.min(50, t - (last || t)); last = t; time += calm ? 0 : dt;
    let busy = need > 0; for (const k in tw) { const w = tw[k], p = Math.min(1, (t - w.t) / w.ms), e = k === 'open' ? p * p * (3 - 2 * p) : 1 - (1 - p) ** 3; cur[k] = w.a + (w.b - w.a) * e; if (k === 'day' || k === 'reel') dirty = true; if (p >= 1) delete tw[k]; busy = true }
    for (const i of items) { const k = 1 - Math.exp(-dt / (set.ms / 4)), q = calm ? 1 : 1 - Math.exp(-dt / 90); if (Math.abs(i.to - i.a) > .002 || Math.abs(i.st - i.s) > .001 || Math.abs(i.dt - i.d) > .002) { i.a += (i.to - i.a) * k; i.s += (i.st - i.s) * q; i.d += (i.dt - i.d) * q; dirty = busy = true } } if (items.some(i => i.gone && i.a < .01)) { items = items.filter(i => !(i.gone && i.a < .01)); dirty = true }
    for (const [f] of reel) if (f.v?.readyState > 1 && t - f.t > 38 && f.v.currentTime !== f.at) { f.at = f.v.currentTime; f.t = t; f.fresh = dirty = busy = true }
    if (drops.length || close) busy = true; wet(dt); if (need) need--; odd = !odd; if (busy || maskNew || dirty || odd && !calm) draw(); // بی‌حرکت که باشد، نیمی از فریم‌ها
  }
  function wake() { need = Math.max(need, 6); if (!run && !asleep && !document.hidden) { run = true; last = 0; requestAnimationFrame(frame) } }
  function size() {
    const w = box.clientWidth, h = box.clientHeight, l = cv.clientHeight || h, d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.2e6 / Math.max(1, w * l))); if (w === W && h === H && l === L && d === dpr) return; const old = [W, L].map(Math.round); [W, H, L, dpr] = [w, h, l, d]; foot = Math.round(h < 640 ? h - 276 : Math.min(h * .6, h - 304)); box.parentNode.style.setProperty('--foot', foot + 'px'); cv.width = Math.round(w * d); cv.height = Math.round(l * d);
    for (const c of [wipeC, nameC]) { const k = old[0] && mk(...old); if (k) k.getContext('2d').drawImage(c, 0, 0); c.width = w; c.height = l; if (k) c.getContext('2d').drawImage(k, 0, 0, w, l) } maskC.width = dropC.width = w; maskC.height = dropC.height = l; all = Math.ceil(w / 26) * Math.floor(h * .46 / 26); maskNew = dirty = true;
    if (gl) { [fS, fA, fB].forEach(f => f?.free()); fS = fbo(cv.width, cv.height); const a = Math.max(24, Math.round(w / 9)), b = Math.round(a * l / w); fA = fbo(a, b); fB = fbo(a, b) }
    const o = live(); if (o.length) place(o.map(i => i.id), o[0].one, o[0].low).forEach((p, i) => Object.assign(o[i], p)); wake();
  }
  const open = (x = W / 2, y = H * .4, ms = 1500) => { open.at = [x, y]; const r = Math.hypot(Math.max(x, W - x), Math.max(y, L - y) * .8) + 70; to('open', r, ms); return new Promise(ok => setTimeout(() => { cur.fog = 0; blank(); ok() }, calm ? 0 : ms + 40)) };
  if (gl) { init(); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); run = false; asleep = true }); cv.addEventListener('webglcontextrestored', async () => { init(); asleep = false; W = 0; const o = live(), w = cur.day > .5 ? 'sobh' : 'shab'; size(); await set(w, o.map(i => i.id), {ms: 0, one: !!o[0]?.one, low: !!o[0]?.low}) }) }
  size(); addEventListener('resize', size); document.addEventListener('visibilitychange', () => { roll(); wake() });
  return {still: v => { if (still !== v) { still = v; roll() } }, set, write, wipe, blank, heal, film: show, coming: n => load(film(n)), fadeFilm: ms => to('reel', 0, ms), mist: (fog, day) => { delete tw.fog; delete tw.day; if (cur.day !== day) dirty = true; cur.fog = fog; cur.day = day; wake() }, open, pick, hit, drip, place: () => live().map(o => ({id: o.id, x: o.x, w: o.w, h: o.h})), fog: (v, ms) => to('fog', v, ms), look: (n, ms = 900) => { for (const k in LOOK[n]) to(k, LOOK[n][k], ms) }, ready: (w, ids) => ids.forEach(i => get(url(i, w)).catch(() => {})), picture: get, url, sleep: v => { if (asleep === v) return; asleep = v; roll(); if (!v) wake() },
    get wiped() { return seen.size / all }, get foot() { return foot }, get gl() { return !!gl }, get now() { return {...cur, items: live().map(i => i.id), sel, drops: drops.length, films: reel.map(([f, al]) => [f.n, +al.toFixed(2), !!f.live])} }, set keep(v) { seen.keep = v }};
})();
