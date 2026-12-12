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
    this.master.connect(comp); comp.connect(c.destination);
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
    mk('wind', 'lowpass', 420); mk('ocean', 'lowpass', 700); mk('river', 'bandpass', 1400, 0.6); mk('rain', 'highpass', 900);
    mk('fire', 'bandpass', 500, 0.5); mk('rattle', 'bandpass', 2600, 2); mk('furnace', 'lowpass', 220);
    // wind gust LFO
    const lfo = c.createOscillator(); lfo.frequency.value = 0.07; const lg = c.createGain(); lg.gain.value = 180;
    lfo.connect(lg); lg.connect(this.loops.wind.f.frequency); lfo.start();
    const lfo2 = c.createOscillator(); lfo2.frequency.value = 0.11; const lg2 = c.createGain(); lg2.gain.value = 250;
    lfo2.connect(lg2); lg2.connect(this.loops.ocean.f.frequency); lfo2.start();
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
  pop(x, y, z) { this.at(x, y, z, 0.6, 15, (g, p) => this.tone({ f0: 500, f1: 1100, dur: 0.09, gain: g * 0.25, pan: p, curve: 'lin' })); }
  thunk(x, y, z) { this.at(x, y, z, 1, 30, (g, p) => { this.tone({ type: 'triangle', f0: 110, f1: 55, dur: 0.25, gain: g * 0.7, pan: p });
    this.burst({ dur: 0.3, gain: g * 0.4, pan: p, freq: 500, f1: 150 }); }); }
  crumble(x, y, z) { this.at(x, y, z, 1, 30, (g, p) => { for (let i = 0; i < 6; i++) this.burst({ t: i * 0.05 + Math.random() * 0.03, dur: 0.12, gain: g * 0.4, pan: p, freq: 700 + Math.random() * 600 }); }); }
  splash(x, y, z, size = 1) { this.at(x, y, z, size, 25, (g, p) => this.burst({ dur: 0.35 * size, gain: g * 0.6, pan: p, filt: 'bandpass', freq: 1500, f1: 500, q: 0.8 })); }
  thud(x, y, z) { this.at(x, y, z, 0.5, 15, (g, p) => this.tone({ type: 'triangle', f0: 140, f1: 70, dur: 0.1, gain: g * 0.5, pan: p })); }
  treefall(x, y, z) { this.at(x, y, z, 1.2, 40, (g, p) => { for (let i = 0; i < 10; i++) this.burst({ t: i * 0.06, dur: 0.15, gain: g * 0.25, pan: p, filt: 'bandpass', freq: 600 + i * 120, q: 2 });
    this.tone({ type: 'triangle', f0: 70, f1: 35, t: 0.9, dur: 0.6, gain: g * 0.9, pan: p }); this.burst({ t: 0.9, dur: 0.8, gain: g * 0.6, pan: p, freq: 400, f1: 80 }); }); }
  creak(x, y, z) { this.at(x, y, z, 0.6, 20, (g, p) => this.tone({ type: 'sawtooth', f0: 160 + Math.random() * 60, f1: 120, dur: 0.5, gain: g * 0.05, pan: p, attack: 0.15 })); }
  jingle() { if (!this.ctx) return; [523, 659, 784, 1046].forEach((f, i) => this.tone({ type: 'triangle', f0: f, t: i * 0.09, dur: 0.5, gain: 0.12, harm: 0.2 })); }
  click() { if (!this.ctx) return; this.tone({ f0: 900, f1: 700, dur: 0.05, gain: 0.08 }); }
  error() { if (!this.ctx) return; this.tone({ type: 'square', f0: 220, f1: 180, dur: 0.15, gain: 0.05 }); }

  // ---------- animals
  bird(pan, g, kind) {
    const k = kind ?? Math.floor(Math.random() * 5);
    if (k === 0) { // trill
      const f = 3800 + Math.random() * 1500; for (let i = 0; i < 8 + Math.random() * 8; i++) this.tone({ f0: f, f1: f * 1.15, t: i * 0.045, dur: 0.035, gain: g * 0.08, pan });
    } else if (k === 1) { // tee-too
      const f = 2600 + Math.random() * 800; for (let i = 0; i < 2 + Math.random() * 3; i++) { this.tone({ f0: f, f1: f * 0.98, t: i * 0.45, dur: 0.18, gain: g * 0.09, pan }); this.tone({ f0: f * 0.78, t: i * 0.45 + 0.2, dur: 0.18, gain: g * 0.08, pan }); }
    } else if (k === 2) { // cascade
      let f = 5200 + Math.random() * 800; for (let i = 0; i < 6; i++) { this.tone({ f0: f, f1: f * 0.7, t: i * 0.09, dur: 0.07, gain: g * 0.07, pan, harm: 0.2 }); f *= 0.9; }
    } else if (k === 3) { // cuckoo-like call in the distance
      this.tone({ f0: 690, f1: 680, dur: 0.28, gain: g * 0.08, pan, attack: 0.04 }); this.tone({ f0: 560, f1: 550, t: 0.34, dur: 0.38, gain: g * 0.07, pan, attack: 0.04 });
    } else { // chirps
      for (let i = 0; i < 3 + Math.random() * 4; i++) { const f = 3000 + Math.random() * 2500; this.tone({ f0: f, f1: f * (1.3 + Math.random() * 0.4), t: i * (0.1 + Math.random() * 0.1), dur: 0.06, gain: g * 0.07, pan, curve: 'lin' }); }
    }
  }
  cricket(pan, g) { const f = 4200 + Math.random() * 900; for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) this.tone({ f0: f, t: r * 0.32 + i * 0.03, dur: 0.02, gain: g * 0.035, pan }); }
  owl(pan, g) { [0, 0.55, 0.8].forEach((t, i) => this.tone({ f0: i ? 360 : 400, f1: i ? 330 : 360, t, dur: i ? 0.22 : 0.4, gain: g * 0.12, pan, attack: 0.06 })); }
  frog(pan, g) { const f = 140 + Math.random() * 120; for (let i = 0; i < 2; i++) this.tone({ type: 'sawtooth', f0: f, f1: f * 0.8, t: i * 0.13, dur: 0.1, gain: g * 0.05, pan }); }
  gull(pan, g) { for (let i = 0; i < 2 + Math.random() * 3; i++) this.tone({ type: 'sawtooth', f0: 1600, f1: 900, t: i * 0.32, dur: 0.26, gain: g * 0.03, pan, attack: 0.03, curve: 'lin' }); }
  deer(x, y, z) { this.at(x, y, z, 0.8, 40, (g, p) => this.tone({ type: 'sawtooth', f0: 600, f1: 300, dur: 0.35, gain: g * 0.04, pan: p, attack: 0.02 })); }
  thunder(gain = 1) { if (!this.ctx) return; this.burst({ dur: 0.25, gain: 0.5 * gain, freq: 2000, f1: 300 }); this.burst({ t: 0.1, dur: 4.5, gain: 0.9 * gain, freq: 260, f1: 60, q: 0.4 }); }

  // ---------- per-frame ambience
  update(dt, env) {
    if (!this.ctx || !this.enabled) return;
    const { day, rain, nearRiver, nearOcean, altitude, fireD, furnaceD, rattleD, treesNear, wheelD } = env;
    this.loopLevel('wind', 0.05 + altitude * 0.012 + rain * 0.05);
    this.loopLevel('ocean', 0.32 / (1 + (nearOcean / 10) ** 2));
    this.loopLevel('river', 0.28 / (1 + (nearRiver / 4) ** 2));
    this.loopLevel('rain', rain * 0.22, 1.2);
    this.loopLevel('fire', 0.25 / (1 + (fireD / 3) ** 2));
    this.loopLevel('furnace', 0.4 / (1 + (furnaceD / 3) ** 2));
    this.loopLevel('rattle', 0.08 / (1 + (rattleD / 3) ** 2));
    // fire crackle
    if (fireD < 12 && Math.random() < dt * 8) { const g = 0.4 / (1 + (fireD / 3) ** 2); this.burst({ dur: 0.015 + Math.random() * 0.02, gain: g, filt: 'highpass', freq: 1500 + Math.random() * 3000, pan: Math.random() - 0.5 }); }
    if (wheelD < 15 && Math.random() < dt * 0.7) this.creak(this.listener.x + wheelD * 0.5, 0, this.listener.z);
    const T = this.timers;
    const birdRate = day * (1 - rain * 0.8) * (0.3 + Math.min(1, treesNear / 8) * 1.2);
    T.bird -= dt * birdRate;
    if (T.bird <= 0) { T.bird = 1.2 + Math.random() * 3; this.bird(Math.random() * 2 - 1, 0.5 + Math.random() * 0.8); }
    const night = 1 - day;
    T.cricket -= dt * night * (1 - rain);
    if (T.cricket <= 0) { T.cricket = 0.25 + Math.random() * 0.8; this.cricket(Math.random() * 2 - 1, 0.4 + Math.random() * 0.6); }
    T.owl -= dt * night;
    if (T.owl <= 0) { T.owl = 14 + Math.random() * 25; this.owl(Math.random() * 2 - 1, 0.6); }
    T.frog -= dt * night / (1 + (nearRiver / 8) ** 2);
    if (T.frog <= 0) { T.frog = 0.4 + Math.random() * 1.5; this.frog(Math.random() * 2 - 1, 0.8); }
    T.gull -= dt * day / (1 + (nearOcean / 15) ** 2);
    if (T.gull <= 0) { T.gull = 5 + Math.random() * 10; this.gull(Math.random() * 2 - 1, 0.7); }
  }
}
