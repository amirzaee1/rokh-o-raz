'use strict';
/* حرکت‌ها: موشن‌گرافی‌های صفحه، همه با کد، روی یک بوم شفاف جلوی عکس یا فیلم.
   هر حرکت یک تابع است: (c, t ثانیه, w, h, o)؛ حالتی نگه نمی‌دارد، پس با ساعتِ فیلم هم جلو و عقب می‌رود.
   Harekat.play(بوم, 'نام', ساعت, چیزهای لازم) شروع می‌کند و تابعِ ایست را برمی‌گرداند */
const Harekat = (() => {
  const TAU = Math.PI * 2, M = a => `rgba(180,227,206,${a})`, W = a => `rgba(242,246,247,${a})`, FONT = 'Vazirmatn,Tahoma,sans-serif';
  const cl = x => Math.min(1, Math.max(0, x)), S = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k) }, L = (a, b, k) => a + (b - a) * k, R = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x) };
  const arc = (c, x, y, r, a = 0, b = TAU) => { c.beginPath(); c.arc(x, y, Math.max(0, r), a, b); c.stroke() };
  const say = (c, s, x, y, size, a, col = W) => { c.font = `600 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col(a); c.fillText(s, x, y) };
  const wave = (c, w, y, t, k = 1) => { c.beginPath(); for (let x = -8; x <= w + 8; x += 8) c.lineTo(x, y + (Math.sin(x * .017 + t * 5) * 9 + Math.sin(x * .043 - t * 3.4) * 5) * k) };
  const sheet = (c, w, y, t, tall) => { // پرده‌ی آبی که پایین می‌آید
    wave(c, w, y, t); c.lineTo(w + 8, y - tall); c.lineTo(-8, y - tall); c.closePath(); const g = c.createLinearGradient(0, y - tall, 0, y + 10); g.addColorStop(0, 'rgba(206,232,238,0)'); g.addColorStop(1, 'rgba(206,232,238,.34)'); c.fillStyle = g; c.fill();
    wave(c, w, y, t); c.lineWidth = 2.5; c.strokeStyle = W(.85); c.stroke(); wave(c, w, y - 7, t + .3); c.lineWidth = 1; c.strokeStyle = W(.4); c.stroke();
    for (let i = 0; i < 15; i++) { const x = R(i) * w, l = 60 + R(i + 40) * tall * .8, e = c.createLinearGradient(0, y - l, 0, y); e.addColorStop(0, W(0)); e.addColorStop(1, W(.12 + R(i + 5) * .26)); c.lineWidth = 1.5 + R(i + 9) * 5; c.lineCap = 'round'; c.strokeStyle = e; c.beginPath(); c.moveTo(x, y - l); c.quadraticCurveTo(x + (R(i + 3) - .5) * 16, y - l / 2, x + (R(i + 8) - .5) * 10, y - 4); c.stroke() }
  };
  const drop = (c, x, y, r, a = 1) => { c.beginPath(); c.moveTo(x, y - r * 2.3); c.bezierCurveTo(x + r * .5, y - r, x + r, y - r * .5, x + r, y); c.arc(x, y, r, 0, Math.PI); c.bezierCurveTo(x - r, y - r * .5, x - r * .5, y - r, x, y - r * 2.3); c.fillStyle = W(.86 * a); c.fill(); c.beginPath(); c.arc(x - r * .3, y - r * .1, r * .25, 0, TAU); c.fillStyle = `rgba(255,255,255,${a})`; c.fill() };
  const label = (c, s, x, y, a, k = 1) => { // برچسب با خطِ وصل؛ k: چقدر بیرون آمده
    c.font = `600 16px ${FONT}`; const w = c.measureText(s).width + 28; c.globalAlpha = a; c.fillStyle = 'rgba(16,31,39,.82)'; c.beginPath(); c.roundRect ? c.roundRect(x - w / 2 * k, y - 17, w * k, 34, 17) : c.rect(x - w / 2 * k, y - 17, w * k, 34); c.fill(); c.globalAlpha = 1; if (k > .7) say(c, s, x, y + 1, 16, a * S(.7, 1, k)) };

  const DAY = [['دود', .25, .23], ['گرد و خاک', .70, .17], ['چربی', .78, .40], ['آرایش', .22, .45]];
  const all = {
    /* قدم اول: روزِ مانده روی صورت، با آب پایین می‌رود */
    shostan(c, t, w, h) {
      const y0 = -70, run = h + 190, front = y0 + run * cl((t - 1.25) / 1.9);
      DAY.forEach(([s, x, y], i) => { const a = S(.12 + i * .14, .5 + i * .14, t), X = x * w, Y = y * h, d = Math.max(0, t - 1.25 - 1.9 * (Y - y0) / run), q = a * (1 - S(.12, .75, d)), py = Y + Math.sin(t * 1.6 + i * 2) * 3 + d * 70 + d * d * 210; if (q <= 0) return;
        const g = c.createRadialGradient(X, py, 4, X, py, 62); g.addColorStop(0, `rgba(176,158,140,${.42 * q})`); g.addColorStop(1, 'rgba(176,158,140,0)'); c.fillStyle = g; c.fillRect(X - 70, py - 70, 140, 140 + d * 60); c.save(); c.translate(X, py); c.rotate((i % 2 ? 1 : -1) * .3 * d); say(c, s, 0, 0, 23, q); c.restore() });
      if (t > 1.2 && front < h + 100) sheet(c, w, front, t, h * .34);
      for (let i = 0; i < 11; i++) { const k = t - 1.9 - R(i) * .9, a = S(0, .2, k) * (1 - S(1.1, 1.9, k)); if (a > 0) drop(c, (.08 + R(i + 20) * .84) * w, (.10 + R(i + 60) * .46) * h + k * k * 60, 3 + R(i + 3) * 2.4, a * .9) }
    },
    /* قدم دوم: یک قطره می‌افتد، موجش پوستِ خشک را پر می‌کند */
    ab(c, t, w, h, o) {
      const x = w * .5, y = h * .36, y2 = Math.min(h * .66, (o.low || h * .7) - 44), t1 = .62;
      if (t < t1) drop(c, x, L(-30, y, (t / t1) ** 2), 13);
      for (let i = 0; i < 4; i++) { const k = t - t1 - i * .26, r = k * 185, a = k > 0 ? .85 * (1 - cl(r / (w * .8))) : 0; if (a > 0) { c.lineWidth = 2.6 - i * .4; c.strokeStyle = W(a); arc(c, x, y, r) } }
      const got = S(.9, 2.7, t), n = Math.round(w * .78 / 13), x0 = w * .11, step = w * .78 / n, at = q => S(0, .55, t - t1 - .35 - Math.abs(q - .5) * 1.7), Y = q => { const i = Math.round(q * n), m = at(q); return y2 + L((R(i) - .5) * 17 + 5, -19 * Math.sin(Math.PI * q) + Math.sin(q * 14 + t * 2) * 1.6, m) }, a = S(.05, .5, t) * (1 - S(o.T - .5, o.T - .1, t));
      c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 3; const g = c.createLinearGradient(x0, 0, x0 + w * .78, 0); for (let i = 0; i <= 10; i++) { const m = at(i / 10); g.addColorStop(i / 10, `rgba(${L(226, 180, m) | 0},${L(190, 227, m) | 0},${L(166, 206, m) | 0},${a})`) } c.strokeStyle = g; c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(x0 + i * step, Y(i / n)); c.stroke();
      for (let i = 1; i < n; i += 2) { const q = i / n, m = at(q) * a; if (m > 0) { c.beginPath(); c.arc(x0 + i * step, Y(q) + 13 + (i % 4 > 1 ? 9 : 0) + Math.sin(t * 3 + i) * 1.5, 2.3 * m, 0, TAU); c.fillStyle = M(.95 * m); c.fill() } }
      say(c, 'تشنه', w * .5, y2 - 40, 21, a * (1 - S(.25, .5, got))); say(c, 'سیراب', w * .5, y2 - 46, 23, a * S(.55, .85, got));
    },
    /* قدم سوم: آفتاب بالا می‌آید، ضدآفتاب جلویش سپر می‌شود */
    aftab(c, t, w, h, o) {
      const cx = w * .54, cy = h * .37, r = Math.min(w * .37, h * .22), sx = w * .13, sy = L(h * .46, h * .15, S(0, 1.2, t)), a0 = S(0, .6, t), th = Math.atan2(sy - cy, sx - cx), sh = S(1.35, 2.0, t), end = 1 - S(o.T - .45, o.T, t);
      let g = c.createRadialGradient(sx, sy, 6, sx, sy, 130); g.addColorStop(0, `rgba(255,244,214,${.95 * a0 * end})`); g.addColorStop(.22, `rgba(255,240,205,${.55 * a0 * end})`); g.addColorStop(1, 'rgba(255,240,205,0)'); c.fillStyle = g; c.fillRect(sx - 130, sy - 130, 260, 260); c.beginPath(); c.arc(sx, sy, 20 + Math.sin(t * 3) * 1.2, 0, TAU); c.fillStyle = `rgba(255,250,235,${a0 * end})`; c.fill();
      c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const q = th + (i - 3) * .21, hx = cx + Math.cos(q) * r, hy = cy + Math.sin(q) * r, dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, on = S(.6 + i * .05, 1.1 + i * .05, t) * end, deep = (1 - sh) * r * .55; if (on <= 0) continue;
        c.setLineDash([11, 9]); c.lineDashOffset = -t * 70; c.lineWidth = 2.4; c.strokeStyle = `rgba(255,236,190,${.9 * on})`; c.beginPath(); c.moveTo(sx + ux * 34, sy + uy * 34); c.lineTo(sx + ux * (34 + (d - 34 + deep) * on), sy + uy * (34 + (d - 34 + deep) * on)); c.stroke();
        if (sh > .3) { const nx = Math.cos(q), ny = Math.sin(q), k = 2 * (ux * nx + uy * ny), l = 46 * S(.3, 1, sh); c.strokeStyle = `rgba(255,236,190,${.7 * sh * end})`; c.beginPath(); c.moveTo(hx + nx * 5, hy + ny * 5); c.lineTo(hx + nx * 5 + (ux - k * nx) * l, hy + ny * 5 + (uy - k * ny) * l); c.stroke() } }
      c.setLineDash([]); if (sh > 0) { const b = .98 * sh; c.lineWidth = 16; c.strokeStyle = `rgba(255,255,255,${.28 * end * sh})`; arc(c, cx, cy, r - 7, th - b, th + b); c.lineWidth = 4; c.strokeStyle = `rgba(70,117,102,${.95 * end})`; arc(c, cx, cy, r + 1, th - b, th + b); label(c, 'سپر', cx + Math.cos(th + .98) * r, cy + Math.sin(th + .98) * r + 4, end * S(1.8, 2.1, t), S(1.8, 2.2, t)) }
    },

    /* عکس قبل و بعد: جای مشکل نشان داده می‌شود و وقتی خط از رویش رد شد، می‌پرد */
    nat(c, t, w, h, o) {
      const p = o.p() / 100 * w, n = o.n, a = (1 - S(5.4, 6.2, t)) * o.a(); if (a <= 0) return; const X = x => (.5 + (x - .5) * o.sx) * w, Y = y => (.5 + (y - .5) * o.sy) * h, dim = x => cl((x - p) / 24), hop = x => (p - x) / 52;
      const v = o.v(); if (v > .5) { const g = c.createLinearGradient(p - 70, 0, p, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.34)'); c.globalAlpha = Math.min(1, v / 4); c.fillStyle = g; c.fillRect(p - 70, 0, 70, h); c.globalAlpha = 1 }
      n.j.forEach(([x, y, rx, ry, x2, y2], g) => {
        if (n.z === 'noghte') for (let i = 0; i < 9; i++) { const q = i * 2.4 + g, k = Math.sqrt((i + .6) / 9), mx = X(x + Math.cos(q) * rx * k), my = Y(y + Math.sin(q) * ry * k), r = 7 + R(i + g * 9) * 5, e = S(.25 + i * .07, .55 + i * .07, t), d = dim(mx), b = hop(mx);
          if (d > 0) { c.lineWidth = 1.8; c.strokeStyle = W(.95 * a * e * d); arc(c, mx, my, r * L(2.4, 1, e) + Math.sin(t * 4 + i) * .7) } else if (b > 0 && b < 1 && e === 1) { c.lineWidth = 2; c.strokeStyle = M(.95 * a * (1 - b)); arc(c, mx, my, r + b * 15) } }
        else { // خط: منحنیِ نقطه‌چین دقیقاً روی خودِ چین؛ وقتی قبل و بعد از رویش رد شد، سبز می‌شود و محو
          const e = S(.2 + g * .16, .95 + g * .16, t), N = 26, P = q => { const u = 1 - q; return [X(u * u * x + 2 * u * q * rx + q * q * x2), Y(u * u * y + 2 * u * q * ry + q * q * y2)] }; c.lineCap = 'round'; if (e <= 0) return;
          for (let i = 0; i < N; i++) { const q = i / (N - 1); if (q > e) break; const [mx, my] = P(q), b = mx > p ? 0 : cl(hop(mx)), glow = .62 + .38 * Math.sin(t * 5 - i * .55); if (b >= 1) continue; c.beginPath(); c.arc(mx, my - b * 8, (i && i < N - 1 ? 1.9 : 3.6) * (1 + b * .6), 0, TAU); c.fillStyle = (mx > p ? W : M)(a * (1 - b) * (mx > p ? glow : 1)); c.shadowColor = 'rgba(16,31,39,.6)'; c.shadowBlur = 5; c.fill(); c.shadowBlur = 0 } }
      });
    },
    /* ویتامین سی: قطره می‌افتد و موجش هر دو طرفِ صورت را از قبل به بعد می‌برد */
    vitamin(c, t, w, h, o) {
      const k = t % 8.4, v = S(1.7, 3.6, k), y = v * (h + 30) - 14; o.set(k > 7.8 ? 1 - S(7.8, 8.35, k) : cl(y / h), k);
      if (k > .7 && k < 1.72) drop(c, w / 2, L(-30, -4, 0) + ((k - .7) / 1.02) ** 2 * 12, 1 + 13 * S(.7, 1.45, k));
      if (v > 0 && v < 1) sheet(c, w, y, t, 90);
      for (let i = 0; i < 9; i++) { const q = k - 2.2 - R(i) * 1.3, a = S(0, .2, q) * (1 - S(.8, 1.5, q)); if (a > 0) drop(c, (.06 + R(i + 20) * .88) * w, (.06 + R(i + 60) * .6) * h + q * q * 70, 2.6 + R(i) * 2, a) }
    },
    /* دکتر: رشته‌های شلِ زیر پوست، با اسم کلاژن سفت و مرتب می‌شوند */
    doktor(c, t, w, h, o) {
      const y0 = o.y, tall = h - y0, k = S(9.4, 11.7, t), n = 11, Y = (i, x) => y0 + (i + .5) / n * tall + (1 - k) * (Math.sin(x * .011 + i * 1.7 + t * .8) * 17 + Math.sin(x * .027 + i * 3 - t * .6) * 8); c.lineWidth = 1.6;
      for (let i = 0; i < n; i++) { c.strokeStyle = M(L(.15, .42, k) * (.6 + .4 * Math.sin(i * 2))); c.beginPath(); for (let x = -10; x <= w + 10; x += 12) c.lineTo(x, Y(i, x)); c.stroke() }
      if (k > 0) for (let i = 0; i < n - 1; i++) for (let j = 0; j < 9; j++) { const x = (j + (i % 2) * .5 + .25) / 9 * w, a = S(j / 9 * .6, j / 9 * .6 + .4, k) * .4, d = i % 2 ? 14 : -14; c.strokeStyle = M(a); c.beginPath(); c.moveTo(x, Y(i, x)); c.lineTo(x + d, L(Y(i, x), Y(i + 1, x + d), S(0, 1, k))); c.stroke() }
      const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(.04, 'rgba(0,0,0,0)'); g.addColorStop(.26, 'rgba(0,0,0,.8)'); g.addColorStop(.74, 'rgba(0,0,0,.8)'); g.addColorStop(.96, 'rgba(0,0,0,0)'); c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = g; c.fillRect(0, y0, w, tall); c.restore(); // پشت نوشته کم‌رنگ
      for (const b of [5.65, 6.57, 7.23]) { const q = (t - b) / .95; if (q > 0 && q < 1) { c.lineWidth = 3 * (1 - q); c.strokeStyle = M(.9 * (1 - q)); arc(c, w / 2, o.g, 40 + q * w * .6) } }
    },
    /* سرما: برف و دمایی که پایین می‌رود؛ با اسم کرم، دورش سپر می‌افتد و برف کنار می‌رود */
    sarma(c, t, w, h, o) {
      const {x, y, r} = o, sh = S(12.7, 13.3, t), cold = S(8.9, 11.4, t), num = Math.round(L(0, 5, S(9.5, 10.4, t)) + 5 * S(10.8, 11.4, t));
      c.lineWidth = 2; c.strokeStyle = W(.3); arc(c, x, y, r + 5); if (cold > 0 && sh < 1) { c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = `rgba(168,205,224,${.95 * (1 - sh)})`; arc(c, x, y, r + 5, Math.PI / 2, Math.PI / 2 + TAU * cold * .96) }
      if (sh > 0) { c.lineWidth = 16; c.strokeStyle = M(.22 * sh); arc(c, x, y, r + 11 + Math.sin(t * 4) * 1.5); c.lineWidth = 5; c.strokeStyle = M(sh); arc(c, x, y, r + 5, -Math.PI / 2 - Math.PI * sh, -Math.PI / 2 + Math.PI * sh) }
      for (let i = 0; i < 74; i++) { const v = 34 + R(i) * 62, z = 1.1 + R(i + 7) * 2.2; let fx = ((R(i + 30) * w + t * (12 + R(i) * 16) + Math.sin(t * 1.1 + i) * 11) % (w + 20)) - 10, fy = ((R(i + 90) * h + t * v) % (h + 20)) - 10; const dx = fx - x, dy = fy - y, d = Math.hypot(dx, dy) || 1, far = r + 22; let a = .85; if (d < far) { a = L(.4, .95, sh); const to = L(d, far + R(i + 5) * 7, sh); fx = x + dx / d * to; fy = y + dy / d * to } a *= 1 - S(y + r + 8, y + r + 40, fy); if (a < .02) continue; c.beginPath(); c.arc(fx, fy, z, 0, TAU); c.fillStyle = W(a); c.fill() } // برف روی نوشته نمی‌آید؛ کنار حرف فارسی شبیه نقطه می‌شود
      const a = S(9, 9.4, t) * (1 - S(12.5, 12.8, t)); if (a > 0) label(c, `${num.toLocaleString('fa')} درجه زیر صفر`, x, y + r + 4, a, S(9, 9.5, t)); if (sh > 0) label(c, 'بالم پوست حساس', x, y + r + 4, sh, sh);
    },
    /* کلینیک: موجِ دستگاه روی پوست؛ بعد هر محصول با اسمش نشان داده می‌شود */
    klinik(c, t, w, h, o) {
      const v = o.v; if (t < 4.95) for (let i = 0; i < 4; i++) { const q = (t * .8 + i / 4) % 1, x = L(.47, .37, S(3, 4.6, t)) * w; c.lineWidth = 2.4 * (1 - q); c.strokeStyle = W(.9 * (1 - q) * S(0, .5, t)); arc(c, x, .815 * v, 20 + q * 74) }
      const mark = (a, b, x, y, r, s, lx, ly) => { const k = S(a, a + .7, t), e = 1 - S(b - .25, b, t); if (k <= 0 || e <= 0) return; c.lineWidth = 2.4; c.strokeStyle = W(.95 * e); arc(c, x * w, y * v, r * w, -Math.PI / 2, -Math.PI / 2 + TAU * k); if (s) { c.lineWidth = 1.6; c.beginPath(); c.moveTo(x * w + Math.sign(lx - x) * r * w * .74, y * v + Math.sign(ly - y) * r * w * .74); c.lineTo(L(x * w + Math.sign(lx - x) * r * w * .74, lx * w, S(.5, 1, k)), L(y * v + Math.sign(ly - y) * r * w * .74, ly * v, S(.5, 1, k))); c.stroke(); label(c, s, lx * w, ly * v, e * S(.6, .9, k), S(.55, 1, k)) } };
      mark(5.05, 6.8, .55, .37, .17, 'سرم طلا', .80, .13); mark(9.75, 13.35, .725, .54, .17); mark(9.9, 11.15, .725, .54, .17, 'آبرسان طلا', .76, .15); mark(11.2, 13.35, .725, .54, .17, 'طلای ۲۴ عیار', .76, .15);
    },
  };

  function play(cv, name, clock, o = {}) {
    const c = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), draw = all[name], t0 = performance.now(); let W = 0, H = 0, on = true;
    const f = t => { if (!on) return; if (!cv.isConnected) return on = false; const w = cv.clientWidth, h = cv.clientHeight; if (w !== W || h !== H) { W = w; H = h; cv.width = w * dpr; cv.height = h * dpr } c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h); c.direction = 'rtl'; draw(c, clock ? clock() : Math.max(0, t - t0) / 1000, w, h, o); requestAnimationFrame(f) }; requestAnimationFrame(f);
    return () => { on = false; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height) };
  }
  return {play};
})();
