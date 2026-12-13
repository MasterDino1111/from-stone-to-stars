// Generative background music with Web Audio: soft pads and a sparse melody on a pentatonic scale.
// The mood follows the time of day (warm major by day, calm minor at night) and gets livelier in later epochs.
const DAY = [0, 2, 4, 7, 9], NIGHT = [0, 3, 5, 7, 10];
const CHORDS_DAY = [[0, 4, 7], [5, 9, 12], [-3, 0, 4], [7, 11, 14]], CHORDS_NIGHT = [[0, 3, 7], [-4, 0, 3], [5, 8, 12], [-2, 2, 5]];
const hz = n => 220 * 2 ** (n / 12);

export class Music {
  constructor() { this.ctx = null; this.vol = 0.5; this.on = true; this.t = 0; this.next = 0; this.bar = 0; }
  start(ctx, dest) {
    if (this.ctx) return; this.ctx = ctx;
    this.out = ctx.createGain(); this.out.gain.value = this.vol * 0.22;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
    // simple echo for space
    const dl = ctx.createDelay(1.5); dl.delayTime.value = 0.42; const fb = ctx.createGain(); fb.gain.value = 0.35; const wet = ctx.createGain(); wet.gain.value = 0.3;
    this.bus = ctx.createGain(); this.bus.connect(lp); lp.connect(this.out); lp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(this.out);
    this.out.connect(dest);
    this.next = ctx.currentTime + 1;
  }
  setVolume(v) { this.vol = v; if (this.out) this.out.gain.setTargetAtTime(this.on ? v * 0.22 : 0, this.ctx.currentTime, 0.3); }
  setOn(on) { this.on = on; this.setVolume(this.vol); }
  note(f, t, dur, gain, type = 'sine') {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.6, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + dur + 0.1);
  }
  // night: 0..1, epoch: 1..3
  update(night, epoch) {
    if (!this.ctx || !this.on) return;
    const c = this.ctx; if (c.currentTime < this.next - 0.2) return;
    const t = this.next, isNight = night > 0.5, beat = isNight ? 0.85 : 0.6 - (epoch - 1) * 0.05, bar = beat * 8;
    const chord = (isNight ? CHORDS_NIGHT : CHORDS_DAY)[this.bar % 4], scale = isNight ? NIGHT : DAY;
    chord.forEach((n, i) => { this.note(hz(n - 12), t, bar * 1.05, 0.05, 'triangle'); this.note(hz(n), t + i * 0.04, bar, 0.03); });
    this.note(hz(chord[0] - 24), t, bar, 0.06, 'sine');
    let k = 0;
    for (let s = 0; s < 8; s++) {
      if (Math.random() < (isNight ? 0.25 : 0.35 + epoch * 0.05)) { k = Math.max(0, Math.min(scale.length * 2 - 1, k + Math.floor(Math.random() * 5) - 2));
        const n = scale[k % scale.length] + 12 * Math.floor(k / scale.length) + 12; this.note(hz(n), t + s * beat, beat * (1.5 + Math.random()), 0.045, isNight ? 'sine' : 'triangle'); }
    }
    if (epoch >= 2 && !isNight) for (let s = 0; s < 8; s += 2) this.note(hz(chord[0] - 12) * 2, t + s * beat, 0.12, 0.02, 'square');
    this.bar++; this.next = t + bar;
  }
}
