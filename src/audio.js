// Procedural sound engine: every sound is synthesized with Web Audio, no audio files.
const AC = window.AudioContext || window.webkitAudioContext;

export class Sound {
  constructor() {
    this.ctx = null; this.enabled = true; this.volume = 0.8;
    this.listener = { x: 0, y: 0, z: 0, rx: 1, rz: 0 };   // position + right vector
    this.loops = {};
    this.timers = { bird: 2, cricket: 0, owl: 20, frog: 3, gull: 8, thunder: 0 };
  }

  start() {
    if (this.ctx) { this.ctx.resume(); return; }
    this.ctx = new AC();
    const c = this.ctx;
    this.master = c.createGain(); this.master.gain.value = this.enabled ? this.volume : 0;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    this.master.connect(comp);
    const delay=c.createDelay();delay.delayTime.value=.16;
    this.echo=c.createGain();this.echo.gain.value=0;
    this.master.connect(delay);delay.connect(this.echo);this.echo.connect(comp); comp.connect(c.destination);
    // noise buffers
    const n = c.sampleRate * 3; this.noise = c.createBuffer(1, n, c.sampleRate);
    const d = this.noise.getChannelData(0); let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965; b2 = 0.57 * b2 + w * 1.0526; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2; }
    const mk = (name, filt, freq, q = 0.7) => {
      const src = c.createBufferSource(); src.buffer = this.noise; src.loop = true; src.playbackRate.value = 0.8 + Math.random() * 0.4;
      const f = c.createBiquadFilter(); f.type = filt; f.frequency.value = freq; f.Q.value = q;
      const g = c.createGain(); g.gain.value = 0; src.connect(f); f.connect(g); g.connect(this.master); src.start();
      this.loops[name] = { g, f, src };
    };
    mk('wind', 'lowpass', 420); mk('ocean', 'lowpass', 520); mk('river', 'lowpass', 900, 0.9); mk('rain', 'highpass', 900);
    mk('fire', 'lowpass', 320, 0.5); mk('rattle', 'bandpass', 2600, 2); mk('furnace', 'lowpass', 220);
    // wind gust LFO
    const lfo = c.createOscillator(); lfo.frequency.value = 0.07; const lg = c.createGain(); lg.gain.value = 180;
    lfo.connect(lg); lg.connect(this.loops.wind.f.frequency); lfo.start();
    const lfo2 = c.createOscillator(); lfo2.frequency.value = 0.11; const lg2 = c.createGain(); lg2.gain.value = 250;
    lfo2.connect(lg2); lg2.connect(this.loops.ocean.f.frequency); lfo2.start();
    // ocean swell: waves rise and fall instead of a constant hiss
    const sw = c.createGain(); sw.gain.value = 0.6; const O = this.loops.ocean; O.f.disconnect(); O.f.connect(sw); sw.connect(O.g);
    const lfo3 = c.createOscillator(); lfo3.frequency.value = 0.09; const lg3 = c.createGain(); lg3.gain.value = 0.4; lfo3.connect(lg3); lg3.connect(sw.gain); lfo3.start();
    // brook babble: slow random movement of the filter
    this.babble = 0;
  }

  setEnabled(on) { this.enabled = on; if (this.master) this.master.gain.setTargetAtTime(on ? this.volume : 0, this.ctx.currentTime, 0.1); }

  // ---------- spatial helpers
  spatial(x, y, z, vol = 1, range = 30) {
    const L = this.listener, dx = x - L.x, dz = z - L.z, dy = y - L.y;
    const d = Math.hypot(dx, dy, dz);
    if (d > range * 2.5) return null;
    const g = vol / (1 + (d / (range * 0.25)) ** 2);
    const pan = d > 0.01 ? Math.max(-1, Math.min(1, (dx * L.rx + dz * L.rz) / d)) : 0;
    return { g, pan };
  }
  out(gain, pan) {
    const c = this.ctx, g = c.createGain(); g.gain.value = gain;
    const p = c.createStereoPanner ? c.createStereoPanner() : null;
    if (p) { p.pan.value = pan; g.connect(p); p.connect(this.master); } else g.connect(this.master);
    return g;
  }
  loopLevel(name, level, tau = 0.4) { const l = this.loops[name]; if (l) l.g.gain.setTargetAtTime(Math.max(0, level), this.ctx.currentTime, tau); }

  tone({ type = 'sine', f0, f1 = f0, t = 0, dur = 0.1, gain = 0.2, pan = 0, attack = 0.005, harm = 0, curve = 'exp' }) {
    const c = this.ctx, now = c.currentTime + t;
    const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, now);
    if (curve === 'exp') o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), now + dur); else o.frequency.linearRampToValueAtTime(f1, now + dur);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(gain, now + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(g); g.connect(this.out(1, pan)); o.start(now); o.stop(now + dur + 0.05);
    if (harm) this.tone({ type, f0: f0 * 2, f1: f1 * 2, t, dur, gain: gain * harm, pan, attack });
  }
  burst({ t = 0, dur = 0.08, gain = 0.3, pan = 0, filt = 'lowpass', freq = 1200, q = 0.7, f1 = null }) {
    const c = this.ctx, now = c.currentTime + t;
    const s = c.createBufferSource(); s.buffer = this.noise; s.playbackRate.value = 0.7 + Math.random() * 0.6;
    const f = c.createBiquadFilter(); f.type = filt; f.frequency.setValueAtTime(freq, now); f.Q.value = q;
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, now + dur);
    const g = c.createGain(); g.gain.setValueAtTime(gain, now); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    s.connect(f); f.connect(g); g.connect(this.out(1, pan)); s.start(now, Math.random() * 2); s.stop(now + dur + 0.05);
  }

  // ---------- one-shot effects at world positions
  at(x, y, z, vol, range, fn) { if (!this.ctx || !this.enabled) return; const s = this.spatial(x, y, z, vol, range); if (s && s.g > 0.003) fn(s.g, s.pan); }

  step(x, y, z, wet) { this.at(x, y, z, 0.5, 10, (g, p) => wet ? this.burst({ dur: 0.18, gain: g * 0.5, pan: p, filt: 'bandpass', freq: 900, f1: 400, q: 1.2 })
    : this.burst({ dur: 0.07, gain: g * 0.35, pan: p, freq: 900 + Math.random() * 500 })); }
  chop(x, y, z) { this.at(x, y, z, 1, 25, (g, p) => { this.burst({ dur: 0.05, gain: g * 0.8, pan: p, filt: 'bandpass', freq: 1800, q: 1.5 });
    this.tone({ type: 'triangle', f0: 180, f1: 90, dur: 0.12, gain: g * 0.6, pan: p }); }); }
  clink(x, y, z) { this.at(x, y, z, 1, 25, (g, p) => { const f = 2400 + Math.random() * 1200;
    this.tone({ f0: f, f1: f * 0.98, dur: 0.35, gain: g * 0.18, pan: p }); this.tone({ f0: f * 1.51, dur: 0.2, gain: g * 0.08, pan: p });
    this.burst({ dur: 0.04, gain: g * 0.5, pan: p, filt: 'highpass', freq: 2500 }); }); }
  pop(x, y, z) { this.at(x, y, z, 0.6, 15, (g, p) => { this.burst({ dur: 0.12, gain: g * 0.18, pan: p, filt: 'bandpass', freq: 1300, f1: 600, q: 0.8 });
    this.tone({ type: 'triangle', f0: 170, f1: 120, dur: 0.08, gain: g * 0.12, pan: p }); }); }
  thunk(x, y, z) { this.at(x, y, z, 1, 30, (g, p) => { this.tone({ type: 'triangle', f0: 110, f1: 55, dur: 0.25, gain: g * 0.7, pan: p });
    this.burst({ dur: 0.3, gain: g * 0.4, pan: p, freq: 500, f1: 150 }); }); }
  crumble(x, y, z) { this.at(x, y, z, 1, 30, (g, p) => { for (let i = 0; i < 6; i++) this.burst({ t: i * 0.05 + Math.random() * 0.03, dur: 0.12, gain: g * 0.4, pan: p, freq: 700 + Math.random() * 600 }); }); }
  splash(x, y, z, size = 1) { this.at(x, y, z, size, 25, (g, p) => this.burst({ dur: 0.35 * size, gain: g * 0.6, pan: p, filt: 'bandpass', freq: 1500, f1: 500, q: 0.8 })); }
  thud(x, y, z) { this.at(x, y, z, 0.4, 12, (g, p) => { this.tone({ type: 'triangle', f0: 120, f1: 80, dur: 0.09, gain: g * 0.25, pan: p }); this.burst({ dur: 0.05, gain: g * 0.12, pan: p, freq: 700 }); }); }
  treefall(x, y, z) { this.at(x, y, z, 1.2, 40, (g, p) => { for (let i = 0; i < 10; i++) this.burst({ t: i * 0.06, dur: 0.15, gain: g * 0.25, pan: p, filt: 'bandpass', freq: 600 + i * 120, q: 2 });
    this.tone({ type: 'triangle', f0: 70, f1: 35, t: 0.9, dur: 0.6, gain: g * 0.9, pan: p }); this.burst({ t: 0.9, dur: 0.8, gain: g * 0.6, pan: p, freq: 400, f1: 80 }); }); }
  creak(x, y, z) { this.at(x, y, z, 0.6, 20, (g, p) => this.tone({ type: 'sawtooth', f0: 160 + Math.random() * 60, f1: 120, dur: 0.5, gain: g * 0.05, pan: p, attack: 0.15 })); }
  jingle() { if (!this.ctx) return; [392, 494, 587, 784].forEach((f, i) => this.voice({ f: [f, f], t: i * 0.12, dur: 0.9, gain: 0.05, cut: 2500 })); }
  click() { if (!this.ctx) return; this.tone({ f0: 900, f1: 700, dur: 0.05, gain: 0.08 }); }
  error() { if (!this.ctx) return; this.tone({ type: 'square', f0: 220, f1: 180, dur: 0.15, gain: 0.05 }); }

  // ---------- natural voices: smooth pitch contours, vibrato, soft envelopes, distance muffling
  voice({ f, t = 0, dur = 0.2, gain = 0.05, pan = 0, type = 'sine', vib = 0, vibD = 0, am = 0, amD = 0, bp = 0, q = 1, cut = 9000, env = 'bell' }) {
    const c = this.ctx, now = c.currentTime + t, N = 32;
    const o = c.createOscillator(); o.type = type;
    const fc = new Float32Array(N); for (let i = 0; i < N; i++) { const u = i / (N - 1) * (f.length - 1), k = Math.floor(u), w = u - k, a = f[k], b = f[Math.min(f.length - 1, k + 1)];
      const s = w * w * (3 - 2 * w); fc[i] = a + (b - a) * s; }
    o.frequency.setValueCurveAtTime(fc, now, dur);
    if (vib) { const v = c.createOscillator(); v.frequency.value = vib; const vg = c.createGain(); vg.gain.value = vibD; v.connect(vg); vg.connect(o.frequency); v.start(now); v.stop(now + dur + 0.05); }
    const g = c.createGain(), ec = new Float32Array(N);
    for (let i = 0; i < N; i++) { const u = i / (N - 1); ec[i] = gain * (env === 'bell' ? Math.sin(Math.PI * u) ** 1.5 : Math.min(1, u * 12) * (1 - u) ** 1.2) + 1e-5; }
    g.gain.setValueCurveAtTime(ec, now, dur);
    let node = o;
    if (am) { const ag = c.createGain(); ag.gain.value = 1 - amD; const ao = c.createOscillator(); ao.frequency.value = am; const ad = c.createGain(); ad.gain.value = amD;
      ao.connect(ad); ad.connect(ag.gain); ao.start(now); ao.stop(now + dur + 0.05); node.connect(ag); node = ag; }
    if (bp) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = bp; b.Q.value = q; node.connect(b); node = b; }
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cut; node.connect(lp); lp.connect(g);
    g.connect(this.out(1, pan)); o.start(now); o.stop(now + dur + 0.05);
  }
  breath({ t = 0, dur = 0.3, gain = 0.03, pan = 0, freq = 500, q = 3 }) { this.burst({ t, dur, gain, pan, filt: 'bandpass', freq, q }); }

  bird(pan, g, kind) {
    const k = kind ?? Math.floor(Math.random() * 5), cut = 2500 + g * 6000, R = (a, b) => a + Math.random() * (b - a);
    if (k === 0) { // blackbird: slow fluty melodic phrase, ends with a soft twitter
      let t = 0; const base = R(1500, 2100);
      for (let i = 0; i < 3 + Math.random() * 3; i++) { const a = base * R(0.85, 1.35), d = R(0.12, 0.28);
        this.voice({ f: [a * 0.95, a * R(1.05, 1.2), a * R(0.85, 1.0)], t, dur: d, gain: g * 0.035, pan, vib: R(18, 30), vibD: a * 0.012, cut }); t += d + R(0.03, 0.09); }
      for (let i = 0; i < 4; i++) { const a = R(4200, 6000); this.voice({ f: [a, a * 0.8], t: t + i * 0.05, dur: 0.04, gain: g * 0.012, pan, cut }); }
    } else if (k === 1) { // robin: thin warbling, rising and falling
      let t = 0;
      for (let i = 0; i < 5 + Math.random() * 5; i++) { const a = R(2600, 5200), d = R(0.06, 0.16);
        this.voice({ f: [a, a * R(0.7, 1.3), a * R(0.8, 1.2)], t, dur: d, gain: g * 0.022, pan, vib: R(40, 80), vibD: a * 0.02, cut }); t += d + R(0.01, 0.06); }
    } else if (k === 2) { // chaffinch: accelerating descending trill with a flourish
      let t = 0, a = R(4800, 5600), d = 0.09;
      for (let i = 0; i < 9; i++) { this.voice({ f: [a * 1.08, a * 0.88], t, dur: d * 0.8, gain: g * 0.022, pan, cut }); t += d; d *= 0.9; a *= 0.95; }
      this.voice({ f: [a * 1.1, a * 1.5, a * 0.9], t: t + 0.03, dur: 0.22, gain: g * 0.026, pan, vib: 45, vibD: 60, cut });
    } else if (k === 3) { // wood pigeon in the distance: soft breathy coo
      const a = R(380, 450); [[0, 0.45], [0.55, 0.6], [1.25, 0.3], [1.6, 0.3]].forEach(([t, d]) => {
        this.voice({ f: [a * 0.95, a, a * 0.9], t, dur: d, gain: g * 0.035, pan, cut: 900, vib: 5, vibD: 4 }); this.breath({ t, dur: d, gain: g * 0.006, pan, freq: a * 2, q: 4 }); });
    } else { // great tit / sparrow: short gliding call notes
      const a = R(3000, 4200);
      for (let i = 0; i < 2 + Math.random() * 3; i++) { this.voice({ f: [a, a * 1.04], t: i * 0.36, dur: 0.11, gain: g * 0.02, pan, vib: 60, vibD: 40, cut });
        this.voice({ f: [a * 0.8, a * 0.72], t: i * 0.36 + 0.14, dur: 0.13, gain: g * 0.018, pan, cut }); }
    }
  }
  cricket(pan, g) { const f = 4300 + Math.random() * 500; for (let r = 0; r < 3; r++) this.voice({ f: [f, f], t: r * 0.34, dur: 0.16, gain: g * 0.012, pan, am: 32, amD: 0.95, cut: 6000 }); }
  owl(pan, g) { // tawny owl: hoo ... hu-hu-huuuu
    const a = 380; this.voice({ f: [a * 0.95, a, a * 0.92], dur: 0.7, gain: g * 0.05, pan, vib: 6, vibD: 6, cut: 900 });
    [[1.3, 0.12], [1.5, 0.12], [1.7, 1.1]].forEach(([t, d], i) => this.voice({ f: [a * 0.98, a * 1.02, a * (i === 2 ? 0.88 : 0.97)], t, dur: d, gain: g * 0.045, pan, vib: 8, vibD: i === 2 ? 14 : 4, cut: 900 }));
    this.breath({ dur: 0.7, gain: g * 0.008, pan, freq: 760, q: 5 }); }
  frog(pan, g) { const f = 260 + Math.random() * 180; for (let i = 0; i < 2; i++) this.voice({ f: [f * 1.05, f, f * 0.9], t: i * 0.22, dur: 0.16, gain: g * 0.035, pan, am: 38, amD: 0.85, bp: f * 2.2, q: 2, cut: 2000, env: 'pluck' }); }
  gull(pan, g) { for (let i = 0; i < 2 + Math.random() * 3; i++) { const a = 1100 + Math.random() * 200;
    this.voice({ type: 'sawtooth', f: [a * 0.8, a * 1.15, a * 0.7], t: i * 0.38, dur: 0.3, gain: g * 0.02, pan, bp: 1800, q: 2.5, cut: 2600, vib: 25, vibD: 30 }); } }
  deer(x, y, z) { this.at(x, y, z, 0.6, 40, (g, p) => this.voice({ type: 'sawtooth', f: [520, 640, 360], dur: 0.45, gain: g * 0.02, pan: p, bp: 900, q: 2, cut: 1600, vib: 9, vibD: 20 })); }
  thunder(gain = 1) { if (!this.ctx) return; this.burst({ dur: 0.25, gain: 0.5 * gain, freq: 2000, f1: 300 }); this.burst({ t: 0.1, dur: 4.5, gain: 0.9 * gain, freq: 260, f1: 60, q: 0.4 }); }

  // ---------- per-frame ambience
  update(dt, env) {
    if (!this.ctx || !this.enabled) return;
    const { day, rain, nearRiver, nearOcean, altitude, fireD, furnaceD, rattleD, treesNear, wheelD } = env;
    const dry=env.biome>=5&&env.biome<=8,tropical=env.biome<=3;
    const wildlife=env.biome>=30||altitude>3200?0:dry?.16:tropical?1.7:1;
    this.loopLevel('wind', (dry?.085:.05) + Math.min(0.09, altitude * 0.012) + rain * 0.05);
    this.loopLevel('ocean', 0.09 / (1 + (nearOcean / 9) ** 2), 1.5);
    this.loopLevel('river', 0.06 / (1 + (nearRiver / 3) ** 2), 1.0);
    this.babble += dt; if (this.babble > 0.4) { this.babble = 0; this.loops.river.f.frequency.setTargetAtTime(650 + Math.random() * 500, this.ctx.currentTime, 0.3); }
    this.loopLevel('rain', rain * 0.22, 1.2);
    this.loopLevel('fire', 0.18 / (1 + (fireD / 3) ** 2));
    this.loopLevel('furnace', 0.4 / (1 + (furnaceD / 3) ** 2));
    this.loopLevel('rattle', 0.08 / (1 + (rattleD / 3) ** 2));
    // fire crackle
    if (fireD < 12 && Math.random() < dt * 10) { const g = 0.3 / (1 + (fireD / 3) ** 2) * (0.3 + Math.random() ** 3 * 1.5); this.burst({ dur: 0.008 + Math.random() * 0.025, gain: g, filt: 'bandpass', freq: 1200 + Math.random() * 3500, q: 1.5, pan: Math.random() - 0.5 }); }
    if (wheelD < 15 && Math.random() < dt * 0.7) this.creak(this.listener.x + wheelD * 0.5, 0, this.listener.z);
    const T = this.timers;
    const birdRate = wildlife * day * (1 - rain * 0.8) * (0.3 + Math.min(1, treesNear / 8) * 1.2);
    T.bird -= dt * birdRate;
    if (T.bird <= 0) { T.bird = 2.5 + Math.random() * 5; this.bird(Math.random() * 1.6 - 0.8, 0.25 + Math.random() * 0.7); }
    const night = 1 - day;
    T.cricket -= wildlife * dt * night * (1 - rain);
    if (T.cricket <= 0) { T.cricket = 0.6 + Math.random() * 1.4; this.cricket(Math.random() * 2 - 1, 0.4 + Math.random() * 0.6); }
    T.owl -= wildlife * dt * night;
    if (T.owl <= 0) { T.owl = 14 + Math.random() * 25; this.owl(Math.random() * 2 - 1, 0.6); }
    T.frog -= wildlife * dt * night / (1 + (nearRiver / 8) ** 2);
    if (T.frog <= 0) { T.frog = 1.5 + Math.random() * 3; this.frog(Math.random() * 2 - 1, 0.6); }
    T.gull -= dt * day / (1 + (nearOcean / 15) ** 2);
    if (T.gull <= 0) { T.gull = 5 + Math.random() * 10; this.gull(Math.random() * 2 - 1, 0.7); }
  }
}
