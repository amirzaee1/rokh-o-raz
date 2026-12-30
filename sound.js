'use strict';
/* صدا: یک آهنگ خیلی آرام که با اولین لمس شروع می‌شود، و یک «تینگ» بلور برای هر انتخاب. */
const Sound = (() => {
  const btn = document.getElementById('mute'), LOOP = 48, HEAD = .5; // آهنگ در فایل کمی بیشتر از یک دور است تا سر حلقه درز نداشته باشد
  let ac, out, song, on = true; try { on = localStorage.getItem('poost-sound') !== 'off' } catch {}
  const paint = () => btn.setAttribute('aria-pressed', on);
  function wake() {
    if (!on) return; const C = self.AudioContext || self.webkitAudioContext; if (!C) return;
    if (!ac) {
      ac = new C(); out = ac.createGain(); out.gain.value = 1; out.connect(ac.destination);
      fetch('sound/aram.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).then(b => {
        song = ac.createBufferSource(); song.buffer = b; song.loop = true; song.loopStart = HEAD; song.loopEnd = HEAD + LOOP; const g = ac.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(1, ac.currentTime + 4); song.connect(g).connect(out); song.start(0, HEAD);
      }).catch(() => {});
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  }
  /* بلور: چند هماهنگِ ناهم‌ضریب با محو شدن بلند؛ همیشه از گام خود آهنگ */
  const NOTE = [1174.66, 1318.51, 1479.98, 1760, 1975.53, 2349.32];
  function ting(i = 0, v = 1) {
    if (!on) return; wake(); if (!ac) return; const t = ac.currentTime + .01, f = NOTE[i % NOTE.length];
    [[1, .030, 1.9], [2.76, .010, 1.0], [5.40, .004, .45], [1.003, .016, 2.3]].forEach(([m, a, d]) => {
      const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a * v, t + .006); g.gain.exponentialRampToValueAtTime(1e-5, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .05);
    });
  }
  /* دست روی شیشه‌ی خیس: نفسِ خیلی آرام تا وقتی انگشت حرکت می‌کند */
  let air, breath; function rub(v = 0) {
    if (!on || !ac || ac.state !== 'running') return; const t = ac.currentTime;
    if (!air) { const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; air = ac.createBufferSource(); air.buffer = b; air.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = .8; breath = ac.createGain(); breath.gain.value = 0; air.connect(f).connect(breath).connect(out); air.start() }
    breath.gain.cancelScheduledValues(t); breath.gain.setTargetAtTime(Math.min(.016, v * .0011), t, .05); breath.gain.setTargetAtTime(0, t + .12, .10);
  }
  const duck = d => { if (out) out.gain.setTargetAtTime(d ? .1 : 1, ac.currentTime, .25) }; // وقتی مشتری حرف می‌زند، آهنگ عقب می‌رود
  btn.addEventListener('click', () => { on = !on; try { localStorage.setItem('poost-sound', on ? 'on' : 'off') } catch {} paint(); if (on) wake(); else { ac?.suspend(); hush() } }); // hush در rokh.js
  addEventListener('click', e => { if (!btn.contains(e.target)) wake() }, true);
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (on) ac.resume().catch(() => {}) });
  paint(); return {ting, rub, wake, duck, get on() { return on }, get state() { return ac?.state }, get song() { return !!song }};
})();
