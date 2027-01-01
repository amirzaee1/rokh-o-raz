'use strict';
const app = document.getElementById('app'), root = document.documentElement, $ = s => app.querySelector(s), $$ = s => [...app.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, nap = (ms, least = 0) => new Promise(r => setTimeout(r, calm ? least : ms)), fa = n => n.toLocaleString('fa');
const safe = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let now = {ans: []}, busy = false, token = 0, half = 'sobh'; // token: هر صفحه‌ی تازه، کارهای نیمه‌تمام صفحه‌ی قبل را باطل می‌کند؛ half: صبح یا شبِ برنامه
const drops = document.querySelector('.steps'); drops.innerHTML = '<i></i>'.repeat(Q.length + 1);
const box = () => document.getElementById('stage').getBoundingClientRect(), px = e => { const b = box(); return [e.clientX - b.left, e.clientY - b.top] };
const has = id => id && ANDAZE[id];

/* هر قدم یک خانه در تاریخچه است: دکمه‌ی برگشت گوشی، قدم قبلی را می‌آورد */
const go = next => { try { history.pushState(next, '') } catch {} render(next, true) }; // بعضی قاب‌ها تاریخچه را می‌بندند؛ تست باید باز هم جلو برود
try { history.scrollRestoration = 'manual' } catch {} // جای اسکرول را خودمان برمی‌گردانیم
addEventListener('popstate', e => render(e.state || {ans: []}, false));
const paint = w => { root.dataset.world = w; document.querySelector('meta[name=theme-color]').content = w === 'sobh' ? '#F2F6F7' : '#101F27' };
function render(state, fresh) {
  now = state; busy = false; token++; half = 'sobh'; const n = state.ans.length, step = !n && !state.on ? 'start' : n < need(state.ans) ? 'ask' : state.done ? fresh ? 'pak' : 'answer' : 'sign';
  root.dataset.step = step; paint(step === 'answer' ? 'sobh' : 'shab'); drops.childNodes.forEach((d, i) => d.classList.toggle('on', i <= n)); document.getElementById('card').close?.();
  scrollTo(0, 0); root.classList.remove('deep'); Ayne.sleep(false); if (step !== 'start') { Ayne.film(); hush() } ({start, ask, sign, pak, answer})[step](fresh); const h = $('h1,h2'); if (fresh && h) { h.tabIndex = -1; h.focus({preventScroll: true}) }
}
/* انگشت روی آینه: بخار پاک می‌شود، لبه‌ی پایینِ رد انگشت چکه می‌کند */
function finger(el, moved = () => {}) {
  let p = null, low = null; el.addEventListener('pointerdown', e => { if (e.button || e.target.closest('button,input,label')) return; p = px(e); low = p; Ayne.wipe(...p); moved(); try { el.setPointerCapture(e.pointerId) } catch {} });
  el.addEventListener('pointermove', e => { if (!p) return; const q = px(e), d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < 2) return; Ayne.wipe(...q, ...p); Sound.rub(d); p = q; if (q[1] > low[1]) low = q; moved() });
  const up = () => { if (p) { Ayne.drip(low[0], low[1] + 30, 5, 70 + Math.random() * 90); p = null } }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}

/* دستی که نشان می‌دهد بخار با انگشت پاک می‌شود؛ تا وقتی alive بله بگوید */
const guide = (alive, y) => { const h = $('.hand'); if (calm || !h || !alive()) return; const b = box(), t0 = performance.now(); let was = null; h.style.opacity = 1;
  const f = t => { if (!h.isConnected) return; if (!alive()) return h.style.opacity = 0; const k = Math.min(1, (t - t0) / 1500), p = [b.width * (.76 - .52 * k), b.height * (y + .035 * Math.sin(k * 9))]; h.style.transform = `translate(${p[0]}px,0)`; h.style.top = p[1] + 'px'; if (was) Ayne.wipe(...p, ...was); was = p; k < 1 ? requestAnimationFrame(f) : h.style.opacity = 0 }; requestAnimationFrame(f) };

/* ---------- سؤال: سه تای اول شکل بخار، سه تای بعد محصولی که پشتش پیدا می‌شود ---------- */
const behind = (i, k) => { const a = [...now.ans]; a[i] = k; const s = skin(a); return i > 5 ? 0 : i === 3 ? mano(s, k) : i === 4 ? sunOf(s, k) : k === 'na' ? 0 : k === 'zedab' ? 22042 : of('misel', s) };
function ask() {
  const me = token, i = now.ans.length, q = Q[i] || MORE, opts = Object.entries(q.a), two = opts.length > 5;
  app.innerHTML = `<section class="scene ask"><h2 class="big in"><span class="unseen">سؤال ${fa(i + 1)} از ${fa(Math.max(Q.length, i + 1))}. </span>${q.q[0]} <b>${q.q[1]}</b></h2><div class="rows${two ? ' two' : ''}">${opts.map(([k, o], j) => `<button type="button" class="row in" style="--i:${j + 2}" data-a="${k}">${o.t}</button>`).join('')}</div></section>`;
  const rows = $$('.row'), wrap = $('.rows'); let on = null, since = 0, down = false, timer = 0, shown = -1;
  Ayne.blank(); Ayne.fog(1, 500); if (i > 2) Ayne.look('aram');
  const light = r => { if (r === on) return; on = r; since = performance.now(); rows.forEach(n => n.classList.toggle('on', n === r)); const k = r.dataset.a; if (q.a[k].g) { if (shown) { shown = 0; Ayne.set('shab', []).catch(() => {}) } return Ayne.look(q.a[k].g) }
    const id = behind(i, k); if (id === shown) return; shown = id; Ayne.set('shab', has(id) ? [id] : [], {one: true, ms: 420}).then(ok => { if (ok && me === token && shown === id) peek(has(id)) }).catch(() => {}) };
  // پنجره‌ی کوچکی در بخار، درست جلوی محصول
  const peek = on => { Ayne.blank(); if (!on) return; const o = Ayne.place()[0], b = box(), y1 = Ayne.foot, w = Math.min(o.w * .62, 74), t0 = performance.now(), top = y1 - o.h + 26, P = k => [o.x + Math.sin(k * 9.4) * o.w * .22, top + (y1 - 26 - top) * k]; let was = P(0); const f = t => { if (me !== token || shown !== o.id) return; const k = calm ? 1 : Math.min(1, (t - t0) / 620); for (let j = 1; j <= 6; j++) { const p = P(Math.min(1, k)); Ayne.wipe(...p, ...was, w + 24); was = p } if (k < 1) requestAnimationFrame(f); else Ayne.drip(...was, 4.5, 60) }; Ayne.keep = true; requestAnimationFrame(f) };
  light(rows[0]); if (i > 1 && i < 5) Ayne.ready('shab', Object.keys(Q[i + 1].a).map(k => { const a = [...now.ans, opts[0][0]]; a[i + 1] = k; const s = skin(a); return i + 1 === 3 ? mano(s, k) : i + 1 === 4 ? sunOf(s, k) : k === 'na' ? 0 : k === 'zedab' ? 22042 : of('misel', s) }).filter(has));
  const idle = () => { clearTimeout(timer); if (!calm) timer = setTimeout(() => { if (me !== token || busy || down) return; if (!document.hidden) light(rows[(rows.indexOf(on) + 1) % rows.length]); idle() }, i < 3 ? 3200 : 2800) }; idle();
  async function answer(r) {
    if (busy) return; busy = true; clearTimeout(timer); light(r); wrap.classList.add('hit'); Sound.ting(rows.indexOf(r) % 4 + i % 2); try { navigator.vibrate?.(8) } catch {}
    await nap(Math.max(520, 1000 - (performance.now() - since)), 380); /* کمتر از این، همان ضربه روی سؤال بعدی هم می‌نشیند */ if (me !== token) return; $('.scene').classList.add('gone'); await nap(240); if (me === token) go({ans: [...now.ans, r.dataset.a]});
  }
  const under = e => rows.find(r => { const b = r.getBoundingClientRect(), s = two ? 8 : 30; return e.clientY >= b.top && e.clientY < b.bottom && e.clientX > b.left - s && e.clientX < b.right + s });
  wrap.addEventListener('pointerdown', e => { if (busy || e.button) return; down = true; clearTimeout(timer); try { wrap.setPointerCapture(e.pointerId) } catch {} const r = under(e); if (r) light(r) });
  wrap.addEventListener('pointermove', e => { if (!down || busy) return; const r = under(e); if (r) light(r) });
  wrap.addEventListener('pointerup', e => { if (!down) return; down = false; const r = under(e); if (r) answer(r); else idle() }); wrap.addEventListener('pointercancel', () => { down = false; idle() });
  rows.forEach(r => r.addEventListener('click', () => answer(r))); /* صفحه‌خوان و صفحه‌کلید */ const g = $('.scene'); g.addEventListener('pointerdown', e => { if (wrap.contains(e.target)) e.stopPropagation() }, true); finger(g);
}

/* ---------- اسم ---------- */
function sign() {
  const me = token, old = now.name || ''; let timer = 0;
  app.innerHTML = `<section class="scene sign"><form autocomplete="on"><h2 class="big in">اسمت رو بنویس، <b>روی بخار می‌مونه</b></h2><div class="field in" style="--i:2"><input id="name" aria-label="اسمت" placeholder="اسمت" maxlength="18" autocomplete="given-name" enterkeyhint="done" value="${safe(old)}"></div><button class="main in" style="--i:5">بدون اسم ادامه بده</button></form></section>`;
  const nm = $('#name'), btn = $('.main'), show = ms => { const t = nm.value.trim(); btn.textContent = t ? 'همینه' : 'بدون اسم ادامه بده'; clearTimeout(timer); timer = setTimeout(() => me === token && Ayne.write(t, {y: .48, ms: ms || 900}), t ? 380 : 0) };
  Ayne.blank(); Ayne.look('aram'); Ayne.fog(1, 400); Ayne.set('shab', []).catch(() => {}); Ayne.ready('sobh', plan(now.ans).sobh.filter(has)); nm.addEventListener('input', () => show()); if (old) show();
  $('form').addEventListener('submit', e => { e.preventDefault(); if (document.activeElement === nm && !(e.submitter && nm.value.trim() === '')) { nm.blur(); if (!e.submitter || e.submitter === btn && e.detail === 0) return } if (busy) return; busy = true; Sound.ting(3); $('.scene').classList.add('gone'); nap(240).then(() => { if (me === token) go({ans: now.ans, name: nm.value.trim(), done: 1}) }) });
}

/* ---------- پاک کردن بخار ---------- */
function pak() {
  const me = token, P0 = plan(now.ans), who = now.name; let free = false, touched = false;
  app.innerHTML = `<section class="scene glass pak"><h2 class="unseen">بخار رو پاک کن</h2><span class="hand" aria-hidden="true"></span><div class="foot"><p class="in" style="--i:14">${who ? safe(who) + '، ' : ''}رازت پشت این بخاره. با انگشت پاکش کن.</p><button type="button" class="main in" style="--i:16">خودت پاکش کن</button></div></section>`;
  Ayne.blank(); Ayne.look('aram'); Ayne.fog(1, 500); const ready = Ayne.set('sobh', P0.sobh.filter(has), {ms: 1100}).catch(() => {}); setTimeout(() => me === token && paint('sobh'), calm ? 0 : 350);
  ready.then(() => me === token && !touched && Ayne.write(who || 'راز تو', {y: .4, ms: 1100}));
  const open = async (x, y) => { if (free) return; free = true; busy = true; Sound.ting(5, .9); $('.foot').classList.add('gone'); $('.hand').remove(); await ready; if (me !== token) return; await Ayne.open(x, y, 1500); if (me === token) { root.dataset.step = 'answer'; answer(true) } };
  let at = [0, 0]; finger($('.glass'), () => { touched = true; if (!free && Ayne.wiped > .36) open(...at) }); $('.glass').addEventListener('pointermove', e => { at = px(e) }); $('.main').addEventListener('click', () => open());
  nap(3300).then(() => guide(() => me === token && !touched && !free, .40)); // اگر دست نزد، خودش نشان می‌دهد چطور
}

/* ---------- جواب: برنامه‌ی صبح و شب ---------- */
const WORD = {foam: 'فوم', toner: 'تونر', misel: 'پاک‌کننده', cream: 'کرم', sun: 'ضدآفتاب'}, word = id => WORD[P[id].t] || (/سرم|روغن|ضد لک|ضد آکنه|دور چشم|قرمزی/.exec(P[id].fa) || ['مخصوص تو'])[0], DAY = '۸ دی ۱۴۰۵', GONE = ' فعلاً ناموجوده.';
function answer(fresh) {
  const me = token, {ans, name} = now, pl = plan(ans), s = SKIN[pl.face]; let sel = -1, tour = 0;
  const item = (id, i) => `<li><i data-bg="${id}"></i><span><b>${fa(i + 1)}. ${P[id].fa}، <u>${P[id].size}</u></b>${P[id].out ? GONE : ''}${P[id].kar.join('؛ ')}.<small><em>چطور؟</em> ${HOW[id] || HOW[P[id].t]}</small></span></li>`;
  app.innerHTML = `<section class="scene answer"><p class="kicker in">${name ? safe(name) + '،' : 'خب،'}</p><h1 class="in" style="--i:1">${s.is}؛<b>رازش ${s.raz}</b></h1><div class="tags"></div>
    <div class="panel in" style="--i:5"><div class="time" role="group" aria-label="صبح یا شب"><button type="button" data-h="sobh" aria-pressed="true">صبح</button><button type="button" data-h="shab" aria-pressed="false">شب</button></div><p class="tell" aria-live="polite"></p>
    <div class="foot"><button type="button" class="main send">عکس برنامه‌ات رو بفرست</button><button type="button" class="down" aria-label="برنامه، قدم به قدم"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></button></div></div></section>
  <section class="more" id="why"><p class="say">رازِ پوست ${s.fa}، <b>${s.raz}</b></p><p class="src">نفیس نوشته ${s.say}.</p>
    <h2>چرا این‌ها؟</h2>${reasons(ans).map(r => `<p class="why">${r}</p>`).join('')}
    <h2>صبح، قدم به قدم</h2><ul class="set">${pl.sobh.map(item).join('')}</ul><h2>شب، قدم به قدم</h2><ul class="set">${pl.shab.map(item).join('')}</ul>${typeof hameExtra === 'function' ? hameExtra(ans) : ''}
    <div class="acts"><button type="button" class="main send">عکس برنامه‌ات رو بفرست</button><button type="button" class="quiet" id="again">دوباره امتحان کن</button></div>
    <p class="small">کار هر محصول و روش مصرفش از صفحه‌ی خودش توی نفیس‌لایفه، ${DAY}. این تست برای انتخاب محصوله، نه تشخیص بیماری. هر محصول تازه رو اول روی یه تکه از پوست بازوت امتحان کن و روی پوست زخمی نزن. اگه پوستت بیماری یا مشکل جدی داره، اول برو پیش پزشک پوست. محصول‌ها از روی بسته‌ی واقعی خودشون سه‌بعدی ساخته شدن؛ بلندی‌شون نسبت به هم تقریبیه.</p></section>`;
  const tell = $('.tell'), tags = $('.tags'), ids = () => pl[half].filter(has), say = i => { const l = ids(), id = l[i]; return id ? `<b>${fa(pl[half].indexOf(id) + 1)}. ${P[id].fa}</b>${P[id].out ? GONE + ' ' : ''}${P[id].kar.slice(0, 2).join('؛ ')}` : `<b>${half === 'sobh' ? 'هر صبح' : 'هر شب'}، ${fa(l.length)} قدم</b>از راست شروع کن. روی هر کدوم بزن تا بگه چی کار می‌کنه.` };
  const talk = i => { tell.classList.add('off'); setTimeout(() => { if (me === token) { tell.innerHTML = say(i); tell.classList.remove('off') } }, calm ? 0 : 200) };
  const label = () => { const o = Ayne.place(); tags.innerHTML = o.map((p, i) => `<button type="button" data-i="${i}" aria-pressed="${i === sel}" aria-label="${P[p.id].fa}" style="left:${p.x}px;min-width:${Math.max(48, p.w)}px"><b>${fa(i + 1)}</b>${word(p.id)}</button>`).join(''); tags.classList.toggle('one', sel >= 0) };
  const choose = (i, by) => { if (by) tour++; sel = i === sel && by ? -1 : i; Ayne.pick(sel); tags.classList.toggle('one', sel >= 0); [...tags.children].forEach((b, j) => b.setAttribute('aria-pressed', j === sel)); talk(sel); if (by) Sound.ting(Math.max(0, sel), .6) };
  const walk = async () => { const my = ++tour; await nap(1500); for (let i = 0; i < ids().length; i++) { if (me !== token || my !== tour || scrollY > 60 || calm) return; choose(i); await nap(2600) } if (me === token && my === tour) choose(-1) }; // یک بار خودش قدم‌ها را معرفی می‌کند
  tell.innerHTML = say(-1); if (fresh) { label(); walk() } else { Ayne.blank(); Ayne.fog(0, 0); Ayne.set('sobh', ids(), {ms: 500}).then(ok => ok && me === token && label()).catch(() => {}) } Ayne.ready('shab', pl.shab.filter(has));
  $('.time').addEventListener('click', async e => { const h = e.target.closest('button')?.dataset.h; if (!h || h === half) return; const my = ++tour; half = h; sel = -1; Sound.ting(h === 'sobh' ? 4 : 1, .8); paint(h); $$('.time button').forEach(b => b.setAttribute('aria-pressed', b.dataset.h === h)); tags.innerHTML = ''; talk(-1);
    Ayne.look('aram', 0); Ayne.fog(.96, 380); await nap(330, 0); if (my !== tour || me !== token) return; const ok = await Ayne.set(h, ids(), {ms: 520}).catch(() => true); if (!ok || me !== token || my !== tour) return; Ayne.fog(0, 1300); await nap(500); if (me === token && my === tour) label() }); // بخار روی آینه می‌نشیند و کنار می‌رود
  tags.addEventListener('click', e => { const b = e.target.closest('button'); if (b) choose(+b.dataset.i, true) });
  const sc = $('.answer'); let from = null; sc.addEventListener('pointerdown', e => { from = e.target.closest('button') ? null : [e.clientX, e.clientY] }); sc.addEventListener('pointerup', e => { if (!from || Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 9) return; const i = Ayne.hit(...px(e)); if (i >= 0) choose(i, true); else if (sel >= 0) choose(-1, true) });
  relabel = () => tags.children.length && label(); $('.down').addEventListener('click', () => $('#why').scrollIntoView({behavior: calm ? 'auto' : 'smooth'})); $('#again').addEventListener('click', () => go({ans: []})); $$('.send').forEach(b => b.addEventListener('click', () => send(pl, name)));
  const seen = new IntersectionObserver(E => E.forEach(e => { if (e.isIntersecting) { if (has(e.target.dataset.bg)) e.target.style.backgroundImage = `url(${Ayne.url(e.target.dataset.bg, 'sobh')})`; seen.unobserve(e.target) } }), {rootMargin: '300px'}); $$('[data-bg]').forEach(n => seen.observe(n));
}
let relabel = () => {}; addEventListener('resize', () => requestAnimationFrame(() => root.dataset.step === 'answer' && relabel()));
if (!CSS.supports('height:100svh')) { const h = () => root.style.setProperty('--h', innerHeight + 'px'); h(); addEventListener('resize', h) } // مرورگرهای قدیمی: بلندی واقعی، نه با نوار آدرس
/* قفل مثل اپلیکیشن: چپ و راست و بزرگ‌نمایی را touch-action در style.css بسته؛ سافاریِ آیفون از لبه‌ی گوشی صفحه را ورق می‌زند و دو انگشتی بزرگ می‌کند، این‌جا بسته می‌شود */
if (/iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) { const stop = e => { if (e.cancelable) e.preventDefault() }, hard = {passive: false};
  addEventListener('gesturestart', stop, hard);
  /* لبه بسته است، پس اسکرولِ انگشتی که از لبه شروع می‌کند را خودمان می‌بریم؛ وگرنه صفحه زیر شست گیر می‌کند */
  let e0 = null, run = 0; const free = () => root.dataset.step === 'answer' || root.dataset.step === 'sign' || root.dataset.step === 'start' && !document.querySelector('.pin .mirror:not(.dar)');
  addEventListener('touchstart', e => { run++; e0 = null; const t = e.touches[0]; if (e.touches.length > 1) return stop(e); if (t.clientX >= 20 && t.clientX <= innerWidth - 20 || e.target.closest('button,a,input,label')) return; stop(e); if (free()) e0 = {y: t.clientY, t: e.timeStamp, v: 0, s: scrollY + t.clientY} }, hard);
  addEventListener('touchmove', e => { if (!e0) return; const y = e.touches[0].clientY, d = e0.y - y, dt = Math.max(1, e.timeStamp - e0.t); scrollTo(0, e0.s - y); e0 = {y, t: e.timeStamp, v: e0.v * .4 + d / dt * .6, s: e0.s} }, {passive: true});
  addEventListener('touchend', e => { if (!e0) return; let v = e.timeStamp - e0.t < 60 ? e0.v : 0, last = performance.now(), at = scrollY; e0 = null; const my = ++run, f = t => { if (my !== run || Math.abs(v) < .03 || Math.abs(scrollY - at) > 2) return; /* ته صفحه، یا اسکرولِ دیگری که وسطش آمد */ const dt = Math.min(40, t - last); last = t; scrollTo(0, at += v * dt); v *= Math.exp(-dt / 325); requestAnimationFrame(f) }; requestAnimationFrame(f) }) }
addEventListener('scroll', () => { if (root.dataset.step === 'start') return pose(); root.classList.toggle('deep', scrollY > 60); Ayne.sleep(root.dataset.step === 'answer' && scrollY > innerHeight * .96) }, {passive: true});

/* عکسِ فرستادنی: صبح بالا، شب پایین، اندازه‌ی استوری */
async function draw(pl, name) {
  const W = 1080, H = 1920, cv = Object.assign(document.createElement('canvas'), {width: W, height: H}), c = cv.getContext('2d'), s = SKIN[pl.face]; await Promise.all(['300 60px Vazirmatn', '600 60px Vazirmatn', '80px Dast'].map(f => document.fonts.load(f, 'پوست'))); c.direction = 'rtl';
  for (const [k, h] of ['sobh', 'shab'].entries()) {
    const y0 = k * 1010, hh = k ? 910 : 1010, by = y0 + (k ? 610 : 745), ink = k ? '#F2F6F7' : '#101F27', acc = k ? '#B4E3CE' : '#467566', bg = await Ayne.picture(`img/${h}.webp`), l = pl[h].filter(has), im = await Promise.all(l.map(i => Ayne.picture(Ayne.url(i, h))));
    c.save(); c.beginPath(); c.rect(0, y0, W, hh); c.clip(); c.drawImage(bg, 0, by - 1490, 1080, 2484); const S = l.map(i => ANDAZE[i]), sum = S.reduce((a, b) => a + b[0] * b[1], 0), q = Math.min((W - 130) / (sum + 1.2 * (l.length - 1)), 25.5); let x = W / 2 + (sum * q + 1.2 * q * (l.length - 1)) / 2;
    l.forEach((id, i) => { const h1 = S[i][0] * q, w = h1 * S[i][1], cx = x - w / 2; c.save(); c.translate(0, 2 * by - 2); c.scale(1, -1); c.globalAlpha = .22; c.drawImage(im[i], cx - w / 2, by - h1, w, h1); c.restore(); x -= w + 1.2 * q; S[i].cx = cx; S[i].box = [cx - w / 2, by - h1, w, h1] });
    const g = c.createLinearGradient(0, by, 0, by + 210), r = k ? '16,31,39' : '205,215,217'; g.addColorStop(0, `rgba(${r},0)`); g.addColorStop(1, `rgba(${r},.92)`); c.fillStyle = g; c.fillRect(0, by, W, hh); l.forEach((id, i) => c.drawImage(im[i], ...S[i].box)); c.textAlign = 'center';
    l.forEach((id, i) => { c.fillStyle = acc; c.font = '600 40px Vazirmatn'; c.fillText(fa(i + 1), S[i].cx, by + 78); c.fillStyle = ink; c.font = '400 32px Vazirmatn'; c.fillText(word(id), S[i].cx, by + 126) });
    c.font = '600 50px Vazirmatn'; c.fillStyle = acc; if (k) { const m = c.createLinearGradient(0, y0, 0, y0 + 190); m.addColorStop(0, 'rgba(203,214,216,1)'); m.addColorStop(.35, 'rgba(150,172,178,.62)'); m.addColorStop(1, 'rgba(60,90,100,0)'); c.fillStyle = m; c.fillRect(0, y0, W, 190); c.fillStyle = acc; c.textAlign = 'right'; c.fillText('شب', W - 70, y0 + 170) } else { c.fillStyle = ink; c.font = '200 62px Vazirmatn'; c.fillText(name ? `برنامه‌ی پوست ${name}` : 'برنامه‌ی پوست من', W / 2, 140, W - 120); c.font = '300 40px Vazirmatn'; c.fillStyle = acc; c.fillText(`پوست ${s.fa}؛ رازش ${s.raz}`, W / 2, 212); c.font = '600 50px Vazirmatn'; c.textAlign = 'right'; c.fillText('صبح', W - 70, 296) } c.textAlign = 'center'; c.restore();
  }
  c.fillStyle = '#B5C4CB'; c.font = '300 34px Vazirmatn'; c.fillText('رخ و راز', W / 2, H - 56); return new Promise(r => cv.toBlob(r, 'image/jpeg', .92));
}
async function send(pl, name) {
  if (busy === 'send') return; busy = 'send'; const url = location.href.split('#')[0], say = `پوست من ${SKIN[pl.face].fa} شد. پوست تو چیه؟`, dlg = document.getElementById('card'), p = dlg.querySelector('p');
  try {
    const b = await draw(pl, name), f = new File([b], 'poost.jpg', {type: 'image/jpeg'});
    if (navigator.canShare?.({files: [f]})) try { return await navigator.share({files: [f], text: `${say}\n${url}`}) } catch (e) { if (e.name === 'AbortError') return }
    const i = dlg.querySelector('img'); i.alt = 'عکس برنامه‌ی پوست تو'; if (i.src) URL.revokeObjectURL(i.src); i.src = URL.createObjectURL(b); p.textContent = 'انگشتت رو روی عکس نگه دار و ذخیره‌ش کن.'; dlg.showModal();
    try { await navigator.clipboard.writeText(`${say}\n${url}`); p.textContent += ' متن و لینکش هم کپی شد.' } catch {}
  } catch (e) { console.warn(e) } finally { busy = false }
}
{ const d = document.getElementById('card'); d.addEventListener('click', e => { if (e.target === d || e.target.closest('button')) d.close() }) }
document.getElementById('back').addEventListener('click', () => { if ((history.state?.ans?.length || history.state?.on) && !window.claude) return history.back(); go(now.done ? {ans: now.ans, name: now.name} : now.ans.length ? {ans: now.ans.slice(0, -1), on: 1} : {ans: []}) });
const boot = s => render(s?.ans ? s : history.state?.ans ? history.state : {ans: []}, false), hot = window.claude?.hot; hot?.snapshot?.(() => ({...now}));
hot?.ready ? hot.ready(boot) : boot(hot?.data);
