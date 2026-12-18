// LUMA voices: a built-in speech engine (meSpeak / eSpeak, works the same on every device)
// sent through real robot effects: ring modulator, bit crusher, metal comb filter, radio filter, echo, tremolo.
// Each preset = engine voice (variant, pitch, speed) + its own effect chain + its own electronic sound.
const M = 'm', W = 'w';
export const LUMA_VOICES = [
  { id: 'robo', gain: 0.76, name: 'Klassik-Roboter', g: W, desc: 'metallisch und flach, der typische Roboter', v: 'f1', pitch: 45, speed: 165, comb: [6, .65], fx: 'chirp' },
  { id: 'bord', gain: 0.78, name: 'Tiefer Bordcomputer', g: M, desc: 'riesig und langsam, mit Hall wie im Raumschiff', v: 'm3', pitch: 10, speed: 130, rate: .82, lp: 2200, echo: [.28, .38], fx: 'low' },
  { id: 'freund', gain: 0.81, name: 'Freundliche KI', g: W, desc: 'hell und weich, nur leicht elektronisch', v: 'f2', pitch: 65, speed: 160, comb: [3, .3], fx: 'soft' },
  { id: 'mini', gain: 1.4, name: 'Mini-Helferbot', g: W, desc: 'winzig, quietschig und superschnell', v: 'f5', pitch: 90, speed: 190, rate: 1.4, crush: 6, fx: 'tri' },
  { id: 'retro', gain: 1.36, name: 'Retro-Computer', g: M, desc: '8-Bit wie ein alter Spielautomat, abgehackt', v: 'm1', pitch: 50, speed: 150, gap: 6, crush: 4, fx: 'blip' },
  { id: 'funk', gain: 2, name: 'Funkspruch', g: M, desc: 'kratzig über Funk, mit Rauschen', v: 'm2', pitch: 45, speed: 175, bp: [1700, 1.6], crush: 7, fx: 'static', after: 'static' },
  { id: 'kommandant', gain: 0.7, name: 'Kommandant', g: M, desc: 'männlich, tief und bestimmt, leichter Metallklang', v: 'm6', pitch: 22, speed: 150, comb: [12, .4], echo: [.1, .18], fx: 'low' },
  { id: 'kampf', gain: 1.03, name: 'Kampfroboter', g: M, desc: 'gigantisch, verzerrt, mit Motorbrummen', v: 'm3', pitch: 0, speed: 140, rate: .72, ring: 32, comb: [15, .7], fx: 'heavy' },
  { id: 'dalek', gain: 1.95, name: 'Schnarr-Roboter', g: M, desc: 'schnarrend wie ein Roboter aus einem alten Film', v: 'm1', pitch: 40, speed: 155, ring: 55, fx: 'chirp' },
  { id: 'pilot', gain: 1.7, name: 'Cooler Pilot', g: M, desc: 'männlich, locker und schnell, aus dem Cockpit', v: 'm4', pitch: 48, speed: 195, bp: [2100, 1], fx: 'static' },
  { id: 'professor', gain: 1.2, name: 'Professor-Bot', g: M, desc: 'alt, knarzig und wackelig', v: 'croak', pitch: 35, speed: 115, trem: 7, comb: [9, .35], fx: 'soft' },
  { id: 'wache', gain: 1.1, name: 'Sicherheits-KI', g: M, desc: 'kalt und streng, mit Alarm', v: 'm7', pitch: 18, speed: 150, ring: 95, echo: [.18, .3], fx: 'alarm' },
  { id: 'schiff', gain: 0.5, name: 'Schiffs-KI', g: W, desc: 'weiblich, ruhig und schwebend im Raum', v: 'f4', pitch: 50, speed: 150, echo: [.22, .3], comb: [3, .25], fx: 'soft' },
  { id: 'alien', gain: 1.27, name: 'Alien-Bot', g: M, desc: 'völlig fremd, blubbernd und schwebend', v: 'f3', pitch: 95, speed: 105, rate: .9, ring: 380, trem: 9, fx: 'warble' },
  { id: 'glitch', gain: 1.47, name: 'Kaputter Roboter', g: M, desc: 'stottert, springt in der Tonhöhe, zerhackt', v: 'klatt', pitch: 55, speed: 175, crush: 3, glitch: true, fx: 'glitch' },
  { id: 'blech', gain: 0.73, name: 'Blechdose', g: M, desc: 'spricht wie aus einer engen Metallröhre', v: 'm5', pitch: 60, speed: 160, comb: [2, .88], fx: 'blip' },
];

let ctxA = null, presetId = 'robo', engine = null, engineP = null, current = null;
export function setLumaPreset(id) { if (LUMA_VOICES.some(p => p.id === id)) presetId = id; }
export const getLumaPreset = () => presetId;

function loadEngine() {
  if (engine) return Promise.resolve(engine);
  return engineP ||= Promise.all([import('mespeak'), import('mespeak/src/mespeak_config.json'), import('mespeak/voices/de.json')]).then(([m, c, v]) => {
    const ms = m.default || m; ms.loadConfig(c.default || c); ms.loadVoice(v.default || v); return engine = ms;
  });
}
export const preloadLuma = () => loadEngine().catch(() => null);

function tone(ctx, type, f0, f1, at, dur, vol) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + dur);
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.0001, at + dur); o.connect(g); g.connect(ctx.destination); o.start(at); o.stop(at + dur + .02);
}
function noise(ctx, at, dur, vol) {
  const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = .7;
  g.gain.setValueAtTime(vol, at); g.gain.linearRampToValueAtTime(0, at + dur); s.connect(f); f.connect(g); g.connect(ctx.destination); s.start(at);
}
export function lumaFx(ctx, fx, at) {
  if (!ctx || !fx) return 0; const t = at ?? ctx.currentTime + .01;
  if (fx === 'chirp') { for (let i = 0; i < 3; i++) tone(ctx, 'square', 900 + i * 300, 400 + i * 200, t + i * .06, .05, .04); return .2; }
  if (fx === 'low') { tone(ctx, 'sine', 220, 180, t, .18, .14); tone(ctx, 'sine', 165, 130, t + .22, .25, .14); return .5; }
  if (fx === 'soft') { tone(ctx, 'sine', 600, 1200, t, .25, .07); tone(ctx, 'triangle', 900, 1500, t + .12, .2, .04); return .35; }
  if (fx === 'tri') { for (let i = 0; i < 4; i++) tone(ctx, 'square', 1500 + i * 400, 2200 + i * 300, t + i * .045, .035, .03); return .22; }
  if (fx === 'blip') { tone(ctx, 'square', 700, 700, t, .07, .04); tone(ctx, 'square', 1050, 1050, t + .09, .07, .04); return .2; }
  if (fx === 'static') { noise(ctx, t, .35, .07); tone(ctx, 'sine', 1000, 1000, t + .3, .08, .05); return .45; }
  if (fx === 'heavy') { tone(ctx, 'sawtooth', 70, 55, t, .4, .08); tone(ctx, 'square', 140, 90, t + .05, .3, .03); return .42; }
  if (fx === 'alarm') { tone(ctx, 'square', 880, 880, t, .12, .04); tone(ctx, 'square', 660, 660, t + .15, .12, .04); return .33; }
  if (fx === 'warble') { for (let i = 0; i < 6; i++) tone(ctx, 'sine', 500 + (i % 2) * 400, 700 + (i % 2) * 300, t + i * .07, .07, .05); return .48; }
  if (fx === 'glitch') { for (let i = 0; i < 5; i++) tone(ctx, 'square', 200 + Math.random() * 1800, 200 + Math.random() * 1800, t + i * .04, .03, .03); return .22; }
  return 0;
}

// builds the robot effect chain for one preset
function chain(ctx, p, at, dur) {
  const input = ctx.createGain(), out = ctx.createGain(); let node = input; const stops = [];
  const add = n => { node.connect(n); node = n; };
  if (p.crush) { const ws = ctx.createWaveShaper(), steps = 2 ** p.crush, c = new Float32Array(4096); for (let i = 0; i < c.length; i++) { const x = i / 2047.5 - 1; c[i] = Math.round(x * steps / 2) / (steps / 2); } ws.curve = c; add(ws); }
  if (p.ring) { const rg = ctx.createGain(), o = ctx.createOscillator(), mix = ctx.createGain(), dry = ctx.createGain(); rg.gain.value = 0; o.frequency.value = p.ring; o.connect(rg.gain); o.start(at); stops.push(o); dry.gain.value = .25; node.connect(rg); node.connect(dry); rg.connect(mix); dry.connect(mix); node = mix; }
  if (p.comb) { const d = ctx.createDelay(.1), fb = ctx.createGain(), mix = ctx.createGain(); d.delayTime.value = p.comb[0] / 1000; fb.gain.value = p.comb[1]; node.connect(mix); node.connect(d); d.connect(fb); fb.connect(d); d.connect(mix); node = mix; }
  if (p.bp) { const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = p.bp[0]; f.Q.value = p.bp[1]; add(f); const g = ctx.createGain(); g.gain.value = 2.2; add(g); }
  if (p.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = p.lp; add(f); }
  if (p.trem) { const tg = ctx.createGain(), o = ctx.createOscillator(), og = ctx.createGain(); tg.gain.value = .6; og.gain.value = .4; o.frequency.value = p.trem; o.connect(og); og.connect(tg.gain); o.start(at); stops.push(o); add(tg); }
  if (p.echo) { const d = ctx.createDelay(1), fb = ctx.createGain(), mix = ctx.createGain(); d.delayTime.value = p.echo[0]; fb.gain.value = p.echo[1]; node.connect(mix); node.connect(d); d.connect(fb); fb.connect(d); d.connect(mix); node = mix; }
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 6; add(comp);
  const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 2; lim.ratio.value = 20; lim.attack.value = .002;
  node.connect(out); out.connect(lim); lim.connect(ctx.destination);
  stops.forEach(o => o.stop(at + dur + 2));
  return { input, out };
}

let reqId = 0;
export async function speakLuma(text, { ctx, preset, volume = 1 } = {}) {
  const clean = String(text || '').replace(/^LUMA:\s*/, '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '').trim().slice(0, 260);
  if (!clean) return;
  const p = LUMA_VOICES.find(v => v.id === (preset || presetId)) || LUMA_VOICES[0];
  if (!ctx) { try { ctxA ||= new (window.AudioContext || window.webkitAudioContext)(); ctx = ctxA; } catch (e) { return; } }
  try { ctx.resume?.()?.catch?.(() => {}); } catch (e) {} const my = ++reqId;
  let eng; try { eng = await loadEngine(); } catch (e) { return; }
  if (my !== reqId) return;
  const wav = eng.speak(clean, { rawdata: 'arraybuffer', variant: p.v, pitch: p.pitch, speed: p.speed, wordgap: p.gap || 0, amplitude: 120 });
  if (!wav) return;
  let buf; try { buf = await ctx.decodeAudioData(wav.slice(0)); } catch (e) { return; }
  if (my !== reqId) return;
  stopLuma();
  const at = ctx.currentTime + .02, pre = lumaFx(ctx, p.fx, at), rate = p.rate || 1, dur = buf.duration / rate;
  const src = ctx.createBufferSource(); src.buffer = buf; src.playbackRate.value = rate;
  if (p.glitch) { let t = 0; while (t < dur) { src.playbackRate.setValueAtTime(rate * (Math.random() < .3 ? .55 + Math.random() * .9 : 1), at + pre + t); t += .08 + Math.random() * .12; } }
  const c = chain(ctx, p, at, pre + dur); c.out.gain.value = .85 * volume * (p.gain || 1); src.connect(c.input); src.start(at + pre);
  if (p.after) setTimeout(() => lumaFx(ctx, p.after), (pre + dur) * 1000);
  current = { src, out: c.out };
  src.onended = () => { setTimeout(() => { try { c.out.disconnect(); } catch (e) {} }, 2500); if (current?.src === src) current = null; };
}
export function stopLuma() { if (current) { try { current.src.stop(); } catch (e) {} current = null; } }
