import * as THREE from 'three';
// Intro cutscene: the solar storm, the capsule falling to the island, the landing, LUMA and the goal.
// In co-op the camera also shows the friends who are playing along.

// LUMA's robot voice: a short electronic chirp, then speech with a low, flat, slightly fast voice
let voiceOn = true, deVoice = null;
const pickVoice = () => { const vs = speechSynthesis.getVoices?.() || []; deVoice = vs.find(v => /de(-|_)/i.test(v.lang) && /google|anna|helena|katja|markus|yannick|petra/i.test(v.name)) || vs.find(v => /^de/i.test(v.lang)) || null; };
if (typeof speechSynthesis !== 'undefined') { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
export function setLumaVoice(on) { voiceOn = on; if (!on && typeof speechSynthesis !== 'undefined') speechSynthesis.cancel(); }
export function lumaSay(text, sound) {
  if (!voiceOn || typeof speechSynthesis === 'undefined' || !text) return;
  const ctx = sound?.ctx;
  if (ctx) { const t = ctx.currentTime; for (let i = 0; i < 3; i++) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.setValueAtTime(900 + i * 300, t + i * .06); o.frequency.exponentialRampToValueAtTime(400 + i * 200, t + i * .06 + .05);
    g.gain.setValueAtTime(.04, t + i * .06); g.gain.exponentialRampToValueAtTime(.0001, t + i * .06 + .05); o.connect(g); g.connect(ctx.destination); o.start(t + i * .06); o.stop(t + i * .06 + .06); } }
  const clean = String(text).replace(/^LUMA:\s*/, '').replace(/[🎉🚀⚡☄️🎁✨🌍🌕📻]/gu, '').slice(0, 260);
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(clean); u.lang = 'de-DE'; if (deVoice) u.voice = deVoice; u.pitch = .05; u.rate = 1.05; u.volume = .9;
  setTimeout(() => speechSynthesis.speak(u), ctx ? 200 : 0);
}

const SCENES = [
  { d: 6.5, txt: 'Im Jahr 2187 trifft ein gewaltiger Sonnensturm die Erde.', luma: 'Warnung. Sonnensturm der höchsten Stufe. Alle Systeme auf der Erde fallen aus.' },
  { d: 6.5, txt: 'Strom, Städte, Technik: Alles fällt aus. Die Menschen müssen von vorne beginnen.', luma: 'Die Zivilisation ist zurückgesetzt. Kein Strom, keine Maschinen. Nur noch Steine und Holz.' },
  { d: 7, txt: 'Deine Raumkapsel kehrt zur Erde zurück … und stürzt auf eine Insel.', luma: 'Antrieb beschädigt. Notlandung. Festhalten!' },
  { d: 7, txt: 'Du hast überlebt. Und LUMA, deine Bord-KI, auch.', luma: 'Hallo Astronaut. Ich bin LUMA. Ich kenne das Wissen der Menschheit. Gemeinsam bauen wir alles wieder auf.' },
  { d: 8, txt: 'Dein Ziel: von der Steinzeit bis zu den Sternen. Sammle, erfinde, baue Fabriken, repariere die Kapsel, baue eine Rakete und fliege zum Mond und zu fremden Planeten.', luma: 'Unser Ziel: von der Steinzeit bis zu den Sternen. Fangen wir an. Drück Tab, um mit mir zu erfinden.' },
];

export function playIntro({ scene, camera, renderer, player, capsule, peers = [], sound, onEnd }) {
  const ui = document.createElement('div'); ui.id = 'intro';
  ui.innerHTML = `<style>#intro{position:fixed;inset:0;z-index:60;pointer-events:auto;cursor:pointer}#intro .bar{position:absolute;left:0;right:0;height:11vh;background:#000;transition:height .8s}#intro .t{top:0}#intro .b{bottom:0}
    #intro .cap{position:absolute;left:50%;bottom:14vh;transform:translateX(-50%);width:min(820px,90vw);text-align:center;color:#fff;font-size:clamp(17px,2.3vw,26px);font-weight:700;text-shadow:0 2px 12px #000;line-height:1.4;opacity:0;transition:opacity .6s}
    #intro .skip{position:absolute;right:18px;top:calc(11vh + 12px);color:#fff;background:rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.3);border-radius:10px;padding:7px 12px;font-weight:700;cursor:pointer}
    #intro .title{position:absolute;left:50%;top:34%;transform:translate(-50%,-50%);color:#fff;font-size:clamp(30px,6vw,64px);font-weight:900;letter-spacing:1px;text-shadow:0 4px 30px #000;opacity:0;transition:opacity 1s;text-align:center}
    #intro .title small{display:block;font-size:.32em;font-weight:700;opacity:.85;margin-top:8px}#intro .fade{position:absolute;inset:0;background:#000;transition:opacity 1.2s}</style>
    <div class="fade"></div><div class="bar t"></div><div class="bar b"></div><div class="title">Vom Stein zu den Sternen<small></small></div><div class="cap"></div><button class="skip">Überspringen ⏭</button>`;
  document.body.appendChild(ui);
  const cap = ui.querySelector('.cap'), title = ui.querySelector('.title'), fadeEl = ui.querySelector('.fade');
  const names = peers.map(p => p.name).filter(Boolean);
  title.querySelector('small').textContent = names.length ? `Mit dabei: ${names.join(', ')}` : '';
  // the falling capsule: a glowing fireball with a smoke trail
  const ball = new THREE.Group(); scene.add(ball);
  ball.add(new THREE.Mesh(new THREE.SphereGeometry(1.2, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffb060' })));
  ball.add(new THREE.Mesh(new THREE.SphereGeometry(2.2, 16, 12), new THREE.MeshBasicMaterial({ color: '#ff6a20', transparent: true, opacity: .35, depthWrite: false })));
  const trail = []; for (let i = 0; i < 30; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: i < 6 ? '#ff9040' : '#888888', transparent: true, opacity: .5, depthWrite: false })); scene.add(m); trail.push(m); }
  const light = new THREE.PointLight('#ff8040', 40, 120, 1.5); ball.add(light);
  const C = new THREE.Vector3(capsule.x, 0, capsule.z), start = C.clone().add(new THREE.Vector3(-260, 220, -160));
  const fog0 = scene.fog ? [scene.fog.near, scene.fog.far] : null; if (scene.fog) { scene.fog.near = 250; scene.fog.far = 900; }
  const total = SCENES.reduce((a, s) => a + s.d, 0); let t = 0, idx = -1, ended = false, lastT = performance.now();
  const ppos = () => player.pos.clone();
  const end = () => { if (ended) return; ended = true; speechSynthesis?.cancel?.(); fadeEl.style.opacity = 1;
    setTimeout(() => { ball.removeFromParent(); trail.forEach(m => m.removeFromParent()); if (fog0) { scene.fog.near = fog0[0]; scene.fog.far = fog0[1]; } ui.remove(); onEnd?.(); }, 700); };
  ui.querySelector('.skip').onclick = e => { e.stopPropagation(); end(); };
  const keyEnd = e => { if (e.code === 'Escape' || e.code === 'Space' || e.code === 'Enter') { removeEventListener('keydown', keyEnd, true); e.stopPropagation(); end(); } };
  addEventListener('keydown', keyEnd, true);
  setTimeout(() => { fadeEl.style.opacity = 0; title.style.opacity = 1; }, 100); setTimeout(() => title.style.opacity = 0, 4200);
  function frame() {
    if (ended) return; const now = performance.now(), dt = Math.min(.05, (now - lastT) / 1000); lastT = now; t += dt;
    let acc = 0, k = 0; for (; k < SCENES.length; k++) { if (t < acc + SCENES[k].d) break; acc += SCENES[k].d; }
    if (k >= SCENES.length) { removeEventListener('keydown', keyEnd, true); end(); return; }
    if (k !== idx) { idx = k; cap.style.opacity = 0; setTimeout(() => { cap.textContent = SCENES[k].txt; cap.style.opacity = 1; }, 350); lumaSay(SCENES[k].luma, sound); }
    const u = (t - acc) / SCENES[k].d, P = ppos();
    if (scene.fog && k <= 2) { scene.fog.near = 250; scene.fog.far = 900; } else if (scene.fog && fog0) { scene.fog.near = fog0[0]; scene.fog.far = fog0[1]; }
    if (k <= 1) { // high above the island, slowly turning; the sky flickers like a solar storm
      const a = t * .05 + 1; camera.position.set(Math.cos(a) * 150, 95 - t * 2, Math.sin(a) * 150); camera.lookAt(0, 0, 0);
      ball.visible = false; trail.forEach(m => m.visible = false);
      if (Math.random() < .04) { fadeEl.style.transition = 'opacity .08s'; fadeEl.style.background = '#b0e8ff'; fadeEl.style.opacity = .35; setTimeout(() => { fadeEl.style.opacity = 0; fadeEl.style.transition = 'opacity 1.2s'; fadeEl.style.background = '#000'; }, 90); }
    } else if (k === 2) { // the capsule falls; the camera follows it down
      const e = u * u, pos = start.clone().lerp(C.clone().setY(2), e); ball.visible = true; ball.position.copy(pos);
      trail.forEach((m, i) => { m.visible = true; const q = Math.max(0, e - i * .012); m.position.copy(start.clone().lerp(C.clone().setY(2), q)); m.scale.setScalar(.6 + i * .12); m.material.opacity = .45 * (1 - i / 30); });
      camera.position.copy(pos.clone().add(new THREE.Vector3(30 - u * 10, 12 - u * 4, 40 - u * 15))); camera.lookAt(pos);
      if (u > .96 && !ball.userData.boom) { ball.userData.boom = true; sound?.thunder?.(1); fadeEl.style.transition = 'opacity .1s'; fadeEl.style.background = '#fff'; fadeEl.style.opacity = .9; setTimeout(() => { fadeEl.style.transition = 'opacity 1.2s'; fadeEl.style.opacity = 0; setTimeout(() => fadeEl.style.background = '#000', 1200); }, 150); }
    } else { // around the player (and friends) at the crash site
      ball.visible = false; trail.forEach(m => m.visible = false);
      let c = P.clone(), r = 7; for (const p of peers) if (p.pos) { c.add(p.pos); } if (peers.some(p => p.pos)) { c.divideScalar(1 + peers.filter(p => p.pos).length); r = 9; }
      const a = (k === 3 ? 0 : 1.6) + u * 1.1; camera.position.set(c.x + Math.cos(a) * r, c.y + 3 + (k === 4 ? u * 10 : 0), c.z + Math.sin(a) * r); camera.lookAt(c.x, c.y + 1.2, c.z);
    }
    renderer.render(scene, camera); requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return { end };
}
