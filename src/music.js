// Nostalgic generative soundtrack: soft piano with a long hall, slow tempo, gentle chords and a short melody
// that repeats with small changes, then a quiet pause before the next piece.
// Every place has its own theme: meadow by day, evening light, starry night, the caves, the moon and each planet.
const hz = (n, base = 261.63) => base * 2 ** (n / 12);
const MAJ = [0, 2, 4, 7, 9, 11, 12, 14, 16, 19, 21], MIN = [0, 2, 3, 7, 8, 10, 12, 14, 15, 19, 20], LYD = [0, 2, 4, 6, 7, 11, 12, 14, 16, 18, 19], DOR = [0, 2, 3, 5, 7, 9, 10, 12, 14, 15, 17];
export const THEMES = {
  morgen: { name: 'Morgenwiese', key: 0, scale: MAJ, tempo: .66, chords: [[0, 4, 7, 11], [5, 9, 12, 16], [-3, 0, 4, 7], [7, 11, 14, 17]], bell: 0, pad: 0 },
  sonne: { name: 'Sonnige Felder', key: 2, scale: MAJ, tempo: .58, chords: [[0, 4, 7, 14], [-3, 0, 4, 9], [5, 9, 12, 16], [7, 11, 14, 19]], bell: 0, pad: 0 },
  abend: { name: 'Abendlicht', key: -3, scale: MAJ, tempo: .78, chords: [[5, 9, 12, 16], [4, 7, 11, 14], [2, 5, 9, 12], [0, 4, 7, 11]], bell: 0, pad: .3 },
  nacht: { name: 'Sternennacht', key: -5, scale: DOR, tempo: .92, chords: [[0, 3, 7, 10], [5, 9, 12, 15], [-2, 2, 5, 9], [3, 7, 10, 14]], bell: .3, pad: .5 },
  hoehle: { name: 'Tiefe Stollen', key: -10, scale: MIN, tempo: 1.05, chords: [[0, 3, 7], [-4, 0, 3], [-5, -2, 2], [-7, -4, 0]], bell: .2, pad: .8, low: 1 },
  mond: { name: 'Mondstaub', key: -1, scale: LYD, tempo: 1.0, chords: [[0, 4, 7, 11], [2, 6, 9, 14], [0, 4, 7, 11], [-1, 2, 6, 11]], bell: .8, pad: .9 },
  eis: { name: 'Eiskristall', key: 4, scale: LYD, tempo: .85, chords: [[0, 4, 11, 14], [2, 6, 9, 16], [-3, 4, 7, 11], [0, 7, 11, 18]], bell: 1, pad: .5 },
  wueste: { name: 'Wüstenwind', key: -4, scale: [0, 1, 4, 5, 7, 8, 10, 12, 13, 16, 17], tempo: .8, chords: [[0, 4, 7], [1, 5, 8], [0, 4, 7], [-2, 1, 5]], bell: .2, pad: .7 },
  gift: { name: 'Sporenwald', key: -6, scale: DOR, tempo: .9, chords: [[0, 3, 7, 10], [2, 5, 9, 12], [-4, 0, 3, 7], [-2, 2, 5, 9]], bell: .5, pad: .6 },
  urwald: { name: 'Grüne Tiefe', key: 5, scale: [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], tempo: .62, chords: [[0, 4, 7, 9], [-3, 0, 4, 7], [5, 9, 12, 14], [7, 11, 14, 16]], bell: .1, pad: .2 },
  vulkan: { name: 'Glutherz', key: -9, scale: MIN, tempo: 1.0, chords: [[0, 3, 7], [-2, 2, 5], [-4, 0, 3], [-5, -1, 2]], bell: 0, pad: 1, low: 1 },
  exot: { name: 'Fremde Lichter', key: 1, scale: LYD, tempo: .88, chords: [[0, 4, 7, 11], [6, 10, 13, 16], [2, 6, 9, 13], [-1, 4, 7, 11]], bell: .9, pad: .7 },
};

export class Music {
  constructor() { this.ctx = null; this.vol = 0.5; this.on = true; this.piece = null; this.waitUntil = 0; this.want = 'morgen'; this.onPiece = () => {}; this.played = []; }
  start(ctx, dest) {
    if (this.ctx) return; this.ctx = ctx;
    this.out = ctx.createGain(); this.out.gain.value = this.vol * 0.5;
    // a long, soft hall made from decaying noise
    const len = ctx.sampleRate * 4.2, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    const rev = ctx.createConvolver(); rev.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = 0.55; const dry = ctx.createGain(); dry.gain.value = 0.75;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200;
    this.bus = ctx.createGain(); this.bus.connect(lp); lp.connect(dry); lp.connect(rev); rev.connect(wet); dry.connect(this.out); wet.connect(this.out);
    this.fade = ctx.createGain(); this.out.disconnect(); this.out.connect(this.fade); this.fade.connect(dest);
    this.waitUntil = ctx.currentTime + 3;
  }
  setVolume(v) { this.vol = v; if (this.out) this.out.gain.setTargetAtTime(this.on ? v * 0.5 : 0, this.ctx.currentTime, 0.3); }
  setOn(on) { if (on === this.on) return; this.on = on; this.setVolume(this.vol); }
  // soft piano: a few sine partials with a quick attack and a long decay
  piano(f, t, dur, gain) {
    const c = this.ctx, g = c.createGain(); g.connect(this.bus);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.012); g.gain.exponentialRampToValueAtTime(gain * .35, t + .35); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    for (const [m, a, det] of [[1, 1, 0], [2, .32, 3], [3, .12, -4], [4, .05, 0], [1, .5, 5]]) {
      const o = c.createOscillator(), og = c.createGain(); o.type = 'sine'; o.frequency.value = f * m; o.detune.value = det; og.gain.value = a; o.connect(og); og.connect(g); o.start(t); o.stop(t + dur + .05); }
  }
  bell(f, t, dur, gain) {
    const c = this.ctx, g = c.createGain(); g.connect(this.bus);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    for (const [m, a] of [[1, 1], [2.76, .35], [5.4, .12]]) { const o = c.createOscillator(), og = c.createGain(); o.frequency.value = f * m; og.gain.value = a; o.connect(og); og.connect(g); o.start(t); o.stop(t + dur + .05); }
  }
  pad(freqs, t, dur, gain) {
    const c = this.ctx, g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(g); g.connect(this.bus);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + dur * .4); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    for (const f of freqs) for (const d of [-7, 7]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; o.connect(lp); o.start(t); o.stop(t + dur + .05); }
  }
  // choose a theme from where you are; night: 0..1
  theme(night, place) {
    if (place === 'cave') return 'hoehle'; if (place === 'moon') return 'mond'; if (place && THEMES[place]) return place;
    if (night > .65) return 'nacht'; if (night > .35) return 'abend';
    return Math.random() < .5 ? 'morgen' : 'sonne';
  }
  newPiece(id) {
    const T = THEMES[id], r = () => Math.random(), deg = T.scale;
    // a short motif: scale degrees and rhythm slots, then repeated with variations
    const motif = []; let d = 4 + Math.floor(r() * 3);
    for (let s = 0; s < 8; s++) if (r() < (s % 2 ? .35 : .7)) { d = Math.max(0, Math.min(deg.length - 1, d + Math.floor(r() * 5) - 2)); motif.push([s, d]); }
    if (motif.length < 3) motif.push([0, 4], [3, 5], [6, 3]);
    const bars = 14 + Math.floor(r() * 6);
    this.piece = { id, T, motif, bar: 0, bars, next: this.ctx.currentTime + .3 };
    if (!this.played.includes(id)) this.played.push(id);
    this.onPiece(T.name);
  }
  update(night, epoch, place) {
    if (!this.ctx || !this.on) return;
    const c = this.ctx, now = c.currentTime;
    const wantId = place === 'cave' || place === 'moon' || (place && THEMES[place]) ? this.theme(night, place) : null;
    // a big change of place: let the current piece fade and start the new theme soon
    if (this.piece && wantId && this.piece.id !== wantId) { this.fade.gain.setTargetAtTime(0, now, .8); this.piece = null; this.waitUntil = now + 3.5; }
    if (!this.piece) {
      if (now < this.waitUntil) return;
      this.fade.gain.cancelScheduledValues(now); this.fade.gain.setTargetAtTime(1, now, .3);
      this.newPiece(wantId || this.theme(night, place)); return;
    }
    const P = this.piece; if (now < P.next - .25) return;
    const T = P.T, beat = T.tempo, t = P.next, ch = T.chords[P.bar % T.chords.length], base = 261.63 * 2 ** ((T.key - (T.low ? 12 : 0)) / 12);
    const part = P.bar < 2 ? 'intro' : P.bar >= P.bars - 2 ? 'outro' : 'main', vol = .1;
    // left hand: low root and a slow broken chord
    this.piano(hz(ch[0] - 12, base), t, beat * 9, vol * .9);
    if (part !== 'outro' || P.bar === P.bars - 2) ch.forEach((n, i) => this.piano(hz(n, base), t + beat * (i * .5 + (part === 'intro' ? 0 : 2)), beat * 6, vol * .45));
    if (T.pad) this.pad(ch.slice(0, 3).map(n => hz(n - 12, base)), t, beat * 8.4, .018 * T.pad);
    // right hand: the motif, slightly changed every few bars
    if (part === 'main') {
      const vary = P.bar % 4 === 3, up = P.bar % 8 >= 4 ? 2 : 0;
      for (const [s, d0] of P.motif) {
        if (vary && Math.random() < .3) continue;
        const d = Math.max(0, Math.min(T.scale.length - 1, d0 + (vary ? Math.floor(Math.random() * 3) - 1 : 0) + (up && s > 4 ? 1 : 0)));
        const f = hz(T.scale[d] + 12, base);
        if (T.bell && Math.random() < T.bell * .6) this.bell(f * 2, t + s * beat, beat * 5, .045); else this.piano(f, t + s * beat, beat * 4, vol * .8);
      }
    }
    if (part === 'outro' && P.bar === P.bars - 1) this.piano(hz(ch[0], base), t, beat * 10, vol * .6);
    P.bar++; P.next = t + beat * 8;
    if (P.bar >= P.bars) { this.piece = null; this.waitUntil = P.next + 6 + 20 + Math.random() * 30; }
  }
}
