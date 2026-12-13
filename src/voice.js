// Voice chat for co-op: WebRTC audio between players, signalled over the co-op channel.
// Voices come from the speaker's position (quieter with distance), get a big echo in the tunnels
// and sound like a radio on the Moon. In caves you can also hear the echo of your own voice.
const ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }];

function impulse(ctx, secs, decay) {
  const len = Math.floor(ctx.sampleRate * secs), b = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** decay; }
  return b;
}
// dry/echo/radio chain; returns { input, setEnv(env) }
function fxChain(ctx, out) {
  const input = ctx.createGain(), dry = ctx.createGain(), wet = ctx.createGain(), radio = ctx.createGain();
  const conv = ctx.createConvolver(); conv.buffer = impulse(ctx, 3.2, 2.2);
  const dl = ctx.createDelay(1); dl.delayTime.value = 0.32; const fb = ctx.createGain(); fb.gain.value = 0.38;
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1700; bp.Q.value = 1.2;
  const sh = ctx.createWaveShaper(); const curve = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; curve[i] = Math.tanh(x * 3); } sh.curve = curve;
  input.connect(dry); dry.connect(out);
  input.connect(conv); conv.connect(wet); input.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(out);
  input.connect(bp); bp.connect(sh); sh.connect(radio); radio.connect(out);
  wet.gain.value = 0; radio.gain.value = 0;
  return { input, setEnv(env) { const t = ctx.currentTime;
    dry.gain.setTargetAtTime(env === 'moon' || env === 'echo' ? 0 : 1, t, 0.2); wet.gain.setTargetAtTime(env === 'cave' || env === 'echo' ? 0.8 : 0, t, 0.2); radio.gain.setTargetAtTime(env === 'moon' ? 0.9 : 0, t, 0.2); } };
}

export class Voice {
  constructor(coop) { this.coop = coop; this.on = false; this.muted = false; this.peers = new Map(); this.ctx = null; this.selfEcho = true; this.env = ''; }
  async enable(ctx) {
    if (this.on) return true;
    this.ctx = ctx;
    try { this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch (e) { return false; }
    this.on = true;
    // own voice: level meter + echo monitor (only in caves)
    const src = ctx.createMediaStreamSource(this.stream); this.meter = ctx.createAnalyser(); this.meter.fftSize = 256; src.connect(this.meter);
    this.monitorGain = ctx.createGain(); this.monitorGain.gain.value = 0; const mfx = fxChain(ctx, this.monitorGain); this.monitorFx = mfx;
    const onlyWet = ctx.createGain(); onlyWet.gain.value = 1; src.connect(onlyWet); onlyWet.connect(mfx.input); this.monitorGain.connect(ctx.destination);
    this.coop.send('rtc', { type: 'hello' });
    return true;
  }
  disable() { if (!this.on) return; this.on = false; this.stream.getTracks().forEach(t => t.stop()); for (const id of [...this.peers.keys()]) this.drop(id); this.coop.send('rtc', { type: 'bye' }); }
  setMuted(m) { this.muted = m; this.stream?.getAudioTracks().forEach(t => t.enabled = !m); }
  level(an) { if (!an) return 0; const a = new Uint8Array(an.fftSize); an.getByteTimeDomainData(a); let s = 0; for (const v of a) s += (v - 128) ** 2; return Math.sqrt(s / a.length) / 128; }
  get speaking() { return this.on && !this.muted && this.level(this.meter) > 0.04; }
  peer(id) {
    let p = this.peers.get(id); if (p) return p;
    const pc = new RTCPeerConnection({ iceServers: ICE }); p = { pc, id };
    this.stream.getTracks().forEach(t => pc.addTrack(t, this.stream));
    pc.onicecandidate = e => { if (e.candidate) this.coop.send('rtc', { type: 'ice', to: id, c: e.candidate.toJSON() }); };
    pc.ontrack = e => {
      const st = e.streams[0]; const el = new Audio(); el.srcObject = st; el.muted = true; el.play().catch(() => {}); p.el = el;   // Chrome needs the element to start the stream
      const ctx = this.ctx, src = ctx.createMediaStreamSource(st), an = ctx.createAnalyser(); an.fftSize = 256; src.connect(an);
      const pan = ctx.createPanner(); pan.panningModel = 'HRTF'; pan.distanceModel = 'linear'; pan.refDistance = 3; pan.maxDistance = 45; pan.rolloffFactor = 1;
      const fx = fxChain(ctx, pan); src.connect(fx.input); pan.connect(ctx.destination); Object.assign(p, { src, an, pan, fx });
    };
    pc.onconnectionstatechange = () => { if (['failed', 'closed'].includes(pc.connectionState)) this.drop(id); };
    this.peers.set(id, p); return p;
  }
  drop(id) { const p = this.peers.get(id); if (!p) return; try { p.pc.close(); } catch (e) { /* closed */ } p.pan?.disconnect(); this.peers.delete(id); }
  async onSignal(m) {
    if (!this.on || (m.to && m.to !== this.coop.id)) return;
    const from = m.from;
    if (m.type === 'hello' || m.type === 'hi') { if (m.type === 'hello') this.coop.send('rtc', { type: 'hi' });
      if (this.coop.id < from && !this.peers.has(from)) { const p = this.peer(from); const o = await p.pc.createOffer(); await p.pc.setLocalDescription(o); this.coop.send('rtc', { type: 'offer', to: from, sdp: o.sdp }); } return; }
    if (m.type === 'offer') { const p = this.peer(from); await p.pc.setRemoteDescription({ type: 'offer', sdp: m.sdp }); const a = await p.pc.createAnswer(); await p.pc.setLocalDescription(a); this.coop.send('rtc', { type: 'answer', to: from, sdp: a.sdp }); return; }
    if (m.type === 'answer') { const p = this.peers.get(from); if (p) await p.pc.setRemoteDescription({ type: 'answer', sdp: m.sdp }); return; }
    if (m.type === 'ice') { const p = this.peers.get(from); if (p) try { await p.pc.addIceCandidate(m.c); } catch (e) { /* late */ } return; }
    if (m.type === 'bye') this.drop(from);
  }
  // me: {pos, face, env}; others: id -> {pos, env}
  update(me, others) {
    if (!this.on || !this.ctx) return;
    const L = this.ctx.listener, t = this.ctx.currentTime;
    if (L.positionX) { L.positionX.setTargetAtTime(me.pos.x, t, 0.05); L.positionY.setTargetAtTime(me.pos.y + 1.5, t, 0.05); L.positionZ.setTargetAtTime(me.pos.z, t, 0.05);
      L.forwardX.setTargetAtTime(Math.cos(me.face), t, 0.05); L.forwardY.value = 0; L.forwardZ.setTargetAtTime(-Math.sin(me.face), t, 0.05); L.upX.value = 0; L.upY.value = 1; L.upZ.value = 0; }
    for (const [id, p] of this.peers) { const o = others.get(id); if (!o?.pos || !p.pan) continue;
      p.pan.positionX.setTargetAtTime(o.pos.x, t, 0.05); p.pan.positionY.setTargetAtTime(o.pos.y + 1.5, t, 0.05); p.pan.positionZ.setTargetAtTime(o.pos.z, t, 0.05);
      const oe = o.pos.env, env = oe === 'moon' || me.env === 'moon' ? 'moon' : oe === 'cave' || me.env === 'cave' ? 'cave' : ''; if (p.envNow !== env) { p.envNow = env; p.fx.setEnv(env); }
      o.speaking = this.level(p.an) > 0.04; }
    if (this.env !== me.env) { this.env = me.env; this.monitorFx.setEnv('echo'); this.monitorGain.gain.setTargetAtTime(me.env === 'cave' && this.selfEcho ? 0.35 : 0, t, 0.2); }
  }
}
