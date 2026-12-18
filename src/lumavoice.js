// LUMA voices: several robot voice presets the player can choose from in the settings.
// Each preset = speech settings (pitch, speed, preferred system voice) + its own electronic sound.
export const LUMA_VOICES = [
  { id: 'robo', name: 'Klassik-Roboter', g: 'w', desc: 'tief, flach, etwas schnell (bisherige Stimme)', pitch: .05, rate: 1.05, prefer: /anna|petra|helena|katja|sandy|shelley|grandma|google/i, fx: 'chirp' },
  { id: 'bord', name: 'Tiefer Bordcomputer', g: 'm', desc: 'langsam und mächtig wie ein Raumschiff', pitch: 0, rate: .8, prefer: /markus|yannick|viktor|martin|eddy|reed|rocko|flo|grandpa|google/i, fx: 'low' },
  { id: 'freund', name: 'Freundliche KI', g: 'w', desc: 'hell, warm und ruhig', pitch: 1.15, rate: 1, prefer: /anna|petra|helena|katja|sandy|shelley|grandma|google/i, fx: 'soft' },
  { id: 'mini', name: 'Mini-Helferbot', g: 'w', desc: 'hoch, schnell und frech', pitch: 2, rate: 1.35, prefer: /anna|petra|helena|katja|sandy|shelley|grandma|google/i, fx: 'tri' },
  { id: 'retro', name: 'Retro-Roboter', g: 'm', desc: 'abgehackt, Wort für Wort mit Piepsern', pitch: .3, rate: 1.1, prefer: /markus|yannick|viktor|martin|eddy|reed|rocko|flo|grandpa|google/i, fx: 'blip', words: true },
  { id: 'funk', name: 'Funkspruch', g: 'm', desc: 'wie über Funk, mit Rauschen', pitch: .5, rate: 1.15, prefer: /markus|yannick|viktor|martin|eddy|reed|rocko|flo|grandpa|google/i, fx: 'static' },
  { id: 'kommandant', name: 'Kommandant', g: 'm', desc: 'männlich, ruhig und bestimmt', pitch: .75, rate: .95, prefer: /markus|yannick|viktor|martin|eddy|reed|rocko|flo|grandpa|google/i, fx: 'low' },
  { id: 'kampf', name: 'Kampfroboter', g: 'm', desc: 'männlich, sehr tief, mit Motorbrummen', pitch: 0, rate: .88, prefer: /rocko|markus|yannick|viktor|martin|eddy|reed|rocko|flo|grandpa|google/i, fx: 'heavy' },
  { id: 'pilot', name: 'Cooler Pilot', g: 'm', desc: 'männlich, locker und schnell, über Funk', pitch: 1, rate: 1.12, prefer: /reed|eddy|flo|markus|yannick|viktor|martin|eddy|reed|rocko|flo|grandpa|google/i, fx: 'static' },
  { id: 'professor', name: 'Professor-Bot', g: 'm', desc: 'männlich, alt und weise, langsam', pitch: .45, rate: .82, prefer: /grandpa|markus|yannick|viktor|martin|eddy|reed|rocko|flo|grandpa|google/i, fx: 'soft' },
  { id: 'wache', name: 'Sicherheits-KI', g: 'm', desc: 'männlich, kalt und streng, mit Warnton', pitch: .15, rate: .95, prefer: /markus|yannick|viktor|martin|eddy|reed|rocko|flo|grandpa|google/i, fx: 'alarm' },
  { id: 'schiff', name: 'Schiffs-KI', g: 'w', desc: 'weiblich, ruhig und elegant', pitch: .8, rate: .92, prefer: /anna|petra|helena|katja|sandy|shelley|grandma|google/i, fx: 'soft' },
  { id: 'alien', name: 'Alien-Bot', g: 'm', desc: 'seltsam, langsam und schwebend', pitch: 2, rate: .7, prefer: /markus|yannick|viktor|martin|eddy|reed|rocko|flo|grandpa|google/i, fx: 'warble' },
  { id: 'glitch', name: 'Kaputter Roboter', g: 'm', desc: 'stottert, jedes Wort in anderer Tonhöhe', pitch: .5, rate: 1.15, prefer: /markus|yannick|viktor|martin|eddy|reed|rocko|flo|grandpa|google/i, fx: 'glitch', words: true, glitch: true },
];

let ctxA = null, presetId = 'robo', voiceName = '', voices = [];
const loadVoices = () => { voices = (speechSynthesis.getVoices?.() || []).filter(v => /^de/i.test(v.lang)); };
if (typeof speechSynthesis !== 'undefined') { loadVoices(); speechSynthesis.addEventListener?.('voiceschanged', loadVoices); }
export const germanVoices = () => voices.map(v => v.name);
export function setLumaPreset(id, vName = '') { if (LUMA_VOICES.some(p => p.id === id)) presetId = id; voiceName = vName || ''; }
export const getLumaPreset = () => presetId;

function tone(ctx, type, f0, f1, at, dur, vol) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + dur);
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.0001, at + dur); o.connect(g); g.connect(ctx.destination); o.start(at); o.stop(at + dur + .02);
}
function noise(ctx, at, dur, vol) {
  const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = .7;
  g.gain.setValueAtTime(vol, at); g.gain.linearRampToValueAtTime(0, at + dur); s.connect(f); f.connect(g); g.connect(ctx.destination); s.start(at);
}
export function lumaFx(ctx, fx) {
  if (!ctx) return 0; const t = ctx.currentTime + .01;
  if (fx === 'chirp') { for (let i = 0; i < 3; i++) tone(ctx, 'square', 900 + i * 300, 400 + i * 200, t + i * .06, .05, .04); return 200; }
  if (fx === 'low') { tone(ctx, 'sine', 220, 180, t, .18, .12); tone(ctx, 'sine', 165, 130, t + .22, .25, .12); return 500; }
  if (fx === 'soft') { tone(ctx, 'sine', 600, 1200, t, .25, .07); tone(ctx, 'triangle', 900, 1500, t + .12, .2, .04); return 350; }
  if (fx === 'tri') { for (let i = 0; i < 4; i++) tone(ctx, 'square', 1500 + i * 400, 2200 + i * 300, t + i * .045, .035, .03); return 220; }
  if (fx === 'blip') { tone(ctx, 'square', 700, 700, t, .06, .035); return 120; }
  if (fx === 'static') { noise(ctx, t, .35, .06); tone(ctx, 'sine', 1000, 1000, t + .3, .08, .05); return 450; }
  if (fx === 'heavy') { tone(ctx, 'sawtooth', 70, 55, t, .4, .07); tone(ctx, 'square', 140, 90, t + .05, .3, .03); return 420; }
  if (fx === 'alarm') { tone(ctx, 'square', 880, 880, t, .12, .04); tone(ctx, 'square', 660, 660, t + .15, .12, .04); return 330; }
  if (fx === 'warble') { for (let i = 0; i < 6; i++) tone(ctx, 'sine', 500 + (i % 2) * 400, 700 + (i % 2) * 300, t + i * .07, .07, .05); return 480; }
  if (fx === 'glitch') { for (let i = 0; i < 5; i++) tone(ctx, 'square', 200 + Math.random() * 1800, 200 + Math.random() * 1800, t + i * .04, .03, .03); return 220; }
  return 0;
}

export function speakLuma(text, { ctx, preset } = {}) {
  if (typeof speechSynthesis === 'undefined' || !text) return;
  const p = LUMA_VOICES.find(v => v.id === (preset || presetId)) || LUMA_VOICES[0];
  const clean = String(text).replace(/^LUMA:\s*/, '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '').trim().slice(0, 260);
  if (!clean) return;
  if (!ctx) { try { ctxA = ctxA || new (window.AudioContext || window.webkitAudioContext)(); ctxA.resume?.(); ctx = ctxA; } catch (e) { ctx = null; } }
  speechSynthesis.cancel();
  const voice = (voiceName && voices.find(v => v.name === voiceName)) || voices.find(v => p.prefer.test(v.name)) || voices[0] || null;
  const mk = s => { const u = new SpeechSynthesisUtterance(s); u.lang = 'de-DE'; if (voice) u.voice = voice; u.pitch = p.pitch; u.rate = p.rate; u.volume = .9; return u; };
  const delay = lumaFx(ctx, p.fx === 'blip' ? 'chirp' : p.fx);
  const wordFx = p.glitch ? 'glitch' : 'blip';
  setTimeout(() => {
    if (p.words) clean.split(/\s+/).forEach(w => { const u = mk(w); if (p.glitch) u.pitch = Math.random() * 2; u.onstart = () => lumaFx(ctx, wordFx); speechSynthesis.speak(u); });
    else { const u = mk(clean); if (p.fx === 'static') u.onend = () => lumaFx(ctx, 'static'); speechSynthesis.speak(u); }
  }, delay);
}
