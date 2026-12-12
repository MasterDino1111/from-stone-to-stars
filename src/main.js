import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ITEMS, BUILDINGS, RESEARCH, RESEARCH_NAMES, GOAL_COPPER, DIRS } from './data.js';
import { height, isWater, inIsland, buildTerrain, buildGrid, R } from './terrain.js';
import { World } from './sim.js';
import { initCloud, saveGame, loadGame, resetGame } from './save.js';
import { Sky } from './sky.js';
import { buildWater } from './water.js';
import { wind, swayMaterial, buildGrass } from './nature.js';
import { Fire } from './fire.js';
import { MeilerFx } from './meiler.js';
import { Particles } from './particles.js';
import { Physics } from './physics.js';
import { Animals } from './animals.js';
import { Sound } from './audio.js';
import { riverDist } from './terrain.js';

const $ = id => document.getElementById(id);

// ------------------------------------------------------------------ renderer & scene
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#9fd3ec');
scene.fog = new THREE.Fog('#bfe2f0', 45, 140);
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 500);
const hemi = new THREE.HemisphereLight('#d8eefa', '#6b5a3a', 0.9); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff1d6', 2.4);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 });
sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04;
scene.add(sun, sun.target);

const { mesh: terrain } = buildTerrain();
scene.add(terrain);
const sky = new Sky(scene, renderer, sun, hemi);
const { mesh: water, uniforms: waterU } = buildWater(sky.uniforms);
scene.add(water);
const nature = buildGrass(scene);
const particles = new Particles(scene);
const sound = new Sound();
let physics, animals;
// pool of point lights handed to the nearest fires and lanterns
const lightPool = Array.from({ length: 6 }, () => { const l = new THREE.PointLight('#ffb36b', 0, 9, 1.6); scene.add(l); return l; });
const headlamp = new THREE.SpotLight('#e8f2ff', 0, 22, 0.5, 0.5, 1.2); scene.add(headlamp, headlamp.target);
const grid = buildGrid(); scene.add(grid);
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });

// ------------------------------------------------------------------ models
const MODEL_NAMES = ['astronaut_rig', 'kapselwrack', 'laubbaum', 'kiefer', 'felsen', 'eisenerz', 'lagerfeuer', 'meiler', 'wasserrad', 'lederband', 'holzfaeller',
  'steinbruch', 'kiste', 'lehmofen', 'erzmine', 'rutsche', 'item_holz', 'item_stein', 'item_kohle', 'item_erz', 'item_kupfer'];
const TPL = {};
const models = {
  clone(name) { const o = TPL[name].clone(true); return o; },
};
async function loadModels() {
  const loader = new GLTFLoader(); let done = 0;
  await Promise.all(MODEL_NAMES.map(n => new Promise((res, rej) => loader.load(`/models/${n}.glb`, g => {
    g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true;
      const m = o.material; if (m.emissive && m.emissive.r + m.emissive.g + m.emissive.b > 0.05) { m.emissiveIntensity = 1.5; o.castShadow = false; }
      if (m.name?.startsWith('glass')) { m.transparent = true; m.opacity = 0.55; }
      if (m.name?.startsWith('water')) { m.transparent = true; m.opacity = 0.8; }
      if (n === 'laubbaum' || n === 'kiefer') swayMaterial(m, n === 'kiefer' ? 0.035 : 0.05, 0.9); } });
    if (n === 'lagerfeuer') g.scene.getObjectByName('lagerfeuer_flamme')?.removeFromParent();
    if (n === 'meiler') g.scene.getObjectByName('meiler_rauch')?.removeFromParent();
    TPL[n] = g.scene; done++; $('loading').textContent = `Modelle ${done} / ${MODEL_NAMES.length}`; res();
  }, undefined, rej))));
}

// ------------------------------------------------------------------ state
const state = { inv: { holz: 0, stein: 0, erz: 0, kohle: 0, kupfer: 0 }, researched: [], stats: { holz: 0, stein: 0, erz: 0, made_kohle: 0, made_kupfer: 0, auto: 0, kisteKupfer: 0 }, won: false };
let world, player, dirty = false;
const unlocked = () => RESEARCH.filter(r => state.researched.includes(r.id)).flatMap(r => r.unlocks);

function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ------------------------------------------------------------------ small animation helpers
const anims = [];
const easeOutBack = x => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;
function grow(obj, target, dur = 0.45) { let t = 0; obj.scale.setScalar(0.001); return dt => { t += dt / dur; obj.scale.setScalar(target * Math.max(0.001, easeOutBack(Math.min(1, t)))); return t < 1; }; }
function pulse(obj, base) { let t = 0; return dt => { t += dt * 5; obj.scale.set(base * (1 + Math.sin(t * Math.PI) * 0.08), base * (1 - Math.sin(t * Math.PI) * 0.06), base * (1 + Math.sin(t * Math.PI) * 0.08)); if (t >= 1) obj.scale.setScalar(base); return t < 1; }; }
function wobble(obj) { let t = 0; const r0 = obj.rotation.x, r1 = obj.rotation.z; return dt => { t += dt; const a = Math.exp(-t * 6) * Math.sin(t * 40) * 0.05; obj.rotation.x = r0 + a; obj.rotation.z = r1 + a * 0.6; if (t > 0.6) { obj.rotation.x = r0; obj.rotation.z = r1; } return t <= 0.6; }; }
function sink(obj, base) { let t = 0; return dt => { t += dt; obj.scale.setScalar(base * Math.max(0.001, 1 - t * 1.5)); if (t > 0.66) obj.visible = false; return t <= 0.66; }; }
function treeFall(n, axis) {
  const obj = n.obj; let ang = 0, vel = 0.15, t = 0, bounced = false; const q0 = obj.quaternion.clone();
  return dt => {
    t += dt;
    if (ang < 1.5) { vel += Math.sin(ang + 0.05) * 3.2 * dt; ang = Math.min(1.5, ang + vel * dt); }
    else if (!bounced) { bounced = true; vel = -vel * 0.15; const cx = n.x + .5, cz = n.z + .5, gy = height(cx, cz);
      const tip = new THREE.Vector3(cx, gy, cz).addScaledVector(new THREE.Vector3(axis.z, 0, -axis.x), -2.2);
      particles.dust(tip.x, gy, tip.z, 30, '#9c8a6a'); particles.leaves(tip.x, gy + 0.5, tip.z, 20); }
    else { ang = Math.min(1.5, ang + vel * dt); vel += 3 * dt; }
    obj.quaternion.copy(new THREE.Quaternion().setFromAxisAngle(axis, ang)).multiply(q0);
    if (t > 2.2) { obj.scale.multiplyScalar(Math.pow(0.02, dt)); obj.position.y -= dt * 0.6; }
    if (t > 3.6) { obj.visible = false; return false; }
    return true;
  };
}
function nodeCollider(n, on) {
  if (!physics) return;
  const k = 'n' + n.idx, cx = n.x + .5, cz = n.z + .5, gy = height(cx, cz);
  if (!on) { physics.removeStatic(k); return; }
  if (n.type === 'baum') physics.addStatic(k, cx, gy + 0.6, cz, 0.22, 0.6, 0.22); else physics.addStatic(k, cx, gy + 0.25, cz, 0.55 * n.baseScale / 0.62, 0.35, 0.55 * n.baseScale / 0.62);
}

function genWorld() {
  world = new World(scene, models);
  const rnd = mulberry(1234);
  const free = (x, z) => inIsland(x + 0.5, z + 0.5) && !isWater(x + 0.5, z + 0.5) && height(x + 0.5, z + 0.5) > 0.4 && !world.nodeTiles.has(x + ',' + z) && Math.hypot(x - 1, z - 5) > 6;
  const deco = (name, x, z, rot, tiles) => { const o = models.clone(name); o.position.set(x, height(x, z), z); o.rotation.y = rot; world.root.add(o);
    for (const [tx, tz] of tiles) world.nodeTiles.set(tx + ',' + tz, { type: 'deco' }); };
  deco('kapselwrack', -2.5, 2.5, 0.6, [[-4, 1], [-3, 1], [-2, 1], [-4, 2], [-3, 2], [-2, 2], [-4, 3], [-3, 3], [-2, 3], [-1, 2], [-1, 3]]);
  deco('lagerfeuer', 3.5, 2.5, 0, [[3, 2]]);
  let n = 0;
  for (let i = 0; i < 900 && n < 95; i++) {
    const x = Math.floor((rnd() * 2 - 1) * R), z = Math.floor((rnd() * 2 - 1) * R);
    if (!free(x, z) || height(x + .5, z + .5) > 3.3) continue;
    const cl = Math.sin(x / 7) + Math.cos(z / 6) + 0.3;        // clustered forests
    if (cl < 0 && rnd() > 0.25) continue;
    world.addNode('baum', x, z, 0.75 + rnd() * 0.5, rnd() * 6.28, 6); n++;
  }
  n = 0;
  for (let i = 0; i < 600 && n < 30; i++) {
    const x = Math.floor((rnd() * 2 - 1) * R), z = Math.floor((rnd() * 2 - 1) * R);
    if (!free(x, z)) continue;
    world.addNode('fels', x, z, 0.7 + rnd() * 0.6, rnd() * 6.28, 8); n++;
  }
  n = 0;
  for (let i = 0; i < 400 && n < 14; i++) {
    const a = rnd() * 6.28, r = rnd() * 8, x = Math.floor(15 + Math.cos(a) * r), z = Math.floor(-11 + Math.sin(a) * r);
    if (!free(x, z)) continue;
    world.addNode('erz', x, z, 0.8 + rnd() * 0.4, rnd() * 6.28, 6); n++;
  }
  world.addNode('erz', 6, 9, 0.9, 1, 6); world.addNode('fels', 5, 8, 0.8, 2, 8); world.addNode('baum', -2, 9, 1, 0, 6); world.addNode('baum', 6, 3, 0.9, 1, 6);
  world.onDeliver = (b, t) => { if (t === 'kupfer') state.stats.kisteKupfer++; anims.push(pulse(b.obj, b.def.scale)); sound.thud(b.x + .5, b.y, b.z + .5); };
  world.nodes.forEach((n, i) => { n.idx = i; nodeCollider(n, true); });
  world.onDrop = (t, x, y, z, vx, vz) => physics.spawn(t, { x, y, z }, { x: vx, y: 0.5, z: vz }, false);
  world.onPlace = (b, loading) => {
    const s = b.def.size;
    if (b.type === 'meiler') meilerFx.set(b.id, new MeilerFx(scene, b, particles, sound));
    for (const [tx, tz] of world.footprint(b.type, b.x, b.z)) nature.clearTile(tx, tz);
    if (b.def.kind !== 'belt') physics.addStatic('b' + b.id, b.x + s / 2, b.y + 0.7, b.z + s / 2, s / 2 * 0.9, 0.75, s / 2 * 0.9);
    if (!loading) { anims.push(grow(b.obj, b.def.scale)); particles.dust(b.x + s / 2, b.y, b.z + s / 2, 10 + s * 8); sound.thunk(b.x + s / 2, b.y, b.z + s / 2); }
  };
  world.onRemove = b => { physics.removeStatic('b' + b.id); meilerFx.get(b.id)?.dispose(); meilerFx.delete(b.id); const s = b.def.size; particles.dust(b.x + s / 2, b.y, b.z + s / 2, 20, '#8a7a62'); sound.crumble(b.x + s / 2, b.y, b.z + s / 2); };
  world.onDeplete = (n, instant) => {
    nodeCollider(n, false);
    if (instant) { n.obj.visible = false; return; }
    const cx = n.x + .5, cz = n.z + .5, cy = height(cx, cz);
    if (n.type === 'baum') {
      const away = new THREE.Vector3(cx - player.pos.x, 0, cz - player.pos.z).normalize();
      const axis = new THREE.Vector3(away.z, 0, -away.x);  // fall away from the player
      anims.push(treeFall(n, axis)); setTimeout(() => sound.treefall(cx, cy, cz), 0);
      particles.leaves(cx, cy + 2.5, cz, 18, n.model === 'kiefer' ? '#4F8F55' : '#86B957');
    } else {
      particles.dust(cx, cy + 0.3, cz, 30, n.type === 'erz' ? '#9a6a4a' : '#a9a49a');
      particles.chips(cx, cy + 0.5, cz, n.type === 'erz' ? '#B5653A' : '#9A948A', 16);
      sound.crumble(cx, cy, cz); anims.push(sink(n.obj, n.baseScale));
    }
  };
  world.onRegrow = n => { n.obj.visible = true; n.obj.rotation.x = n.obj.rotation.z = 0; n.obj.quaternion.setFromEuler(new THREE.Euler(0, n.obj.userData.ry || 0, 0));
    n.obj.position.y = height(n.x + .5, n.z + .5) - 0.05; anims.push(grow(n.obj, n.baseScale, 2.5)); nodeCollider(n, true); };
  world.nodes.forEach(n => n.obj.userData.ry = n.obj.rotation.y);
}

// ------------------------------------------------------------------ player & camera
const keys = {};
const cam = { yaw: 0.6, pitch: 0.55, dist: 11 };
function makePlayer() {
  const o = models.clone('astronaut_rig'); scene.add(o);
  const part = n => o.getObjectByName(n);
  player = { obj: o, pos: new THREE.Vector3(1.5, 0, 5.5), vy: 0, face: 0, coolUntil: 0, walk: 0, speed: 0, swing: 0, lastStep: 0,
    legL: part('astro_leg_l'), legR: part('astro_leg_r'), armL: part('astro_arm_l'), armR: part('astro_arm_r'), body: part('astro_body') };
  player.pos.y = height(player.pos.x, player.pos.z);
}
function blocked(x, z) {
  if (!inIsland(x, z)) return true;
  const tx = Math.floor(x), tz = Math.floor(z);
  const b = world.at(tx, tz); if (b && b.def.kind !== 'belt') return true;
  const n = world.nodeTiles.get(tx + ',' + tz);
  if (n && (n.type === 'deco' || (n.amount > 0 && Math.hypot(x - tx - 0.5, z - tz - 0.5) < 0.45))) return true;
  return false;
}
function updatePlayer(dt) {
  let fx = 0, fz = 0;
  if (keys.KeyW) fz -= 1; if (keys.KeyS) fz += 1; if (keys.KeyA) fx -= 1; if (keys.KeyD) fx += 1;
  if (keys.ArrowLeft) cam.yaw += dt * 1.8; if (keys.ArrowRight) cam.yaw -= dt * 1.8;
  const moving = fx || fz;
  if (moving) {
    const l = Math.hypot(fx, fz); fx /= l; fz /= l;
    const s = Math.sin(cam.yaw), c = Math.cos(cam.yaw);
    const dx = fx * c + fz * s, dz = -fx * s + fz * c;
    const wet = isWater(player.pos.x, player.pos.z) ? 0.5 : 1;
    const sp = 5.2 * wet * dt;
    const nx = player.pos.x + dx * sp, nz = player.pos.z + dz * sp;
    if (!blocked(nx, player.pos.z)) player.pos.x = nx;
    if (!blocked(player.pos.x, nz)) player.pos.z = nz;
    const target = Math.atan2(-dz, dx);
    let d = target - player.face; d = Math.atan2(Math.sin(d), Math.cos(d)); player.face += d * Math.min(1, dt * 12);
  }
  const ground = Math.max(height(player.pos.x, player.pos.z), -0.2);
  if (keys.Space && player.pos.y <= ground + 0.01) player.vy = 5.5;
  player.vy -= 16 * dt; player.pos.y += player.vy * dt;
  if (player.pos.y < ground) { player.pos.y = ground; player.vy = 0; }
  const grounded = player.pos.y <= ground + 0.01;
  player.speed += ((moving ? 1 : 0) - player.speed) * Math.min(1, dt * 10);
  const wet = isWater(player.pos.x, player.pos.z);
  if (moving && grounded) player.walk += dt * (wet ? 5 : 9.5);
  const sw = Math.sin(player.walk) * 0.75 * player.speed, air = grounded ? 0 : 1;
  const bob = grounded ? Math.abs(Math.cos(player.walk)) * 0.05 * player.speed : 0;
  const breathe = Math.sin(performance.now() / 700) * 0.012 * (1 - player.speed);
  player.obj.position.set(player.pos.x, player.pos.y + bob, player.pos.z);
  player.obj.rotation.y = player.face;
  if (player.legL) {
    player.legL.rotation.z = sw * (1 - air) + air * 0.5; player.legR.rotation.z = -sw * (1 - air) - air * 0.2;
    player.armL.rotation.z = -sw * 0.8 + air * -0.9; player.armL.rotation.x = air * 0.4 + breathe * 2;
    player.swing = Math.max(0, player.swing - dt * 3.2);
    const chop = player.swing > 0 ? Math.sin((1 - player.swing) * Math.PI) * 2.2 : 0;
    player.armR.rotation.z = sw * 0.8 + air * -0.9 + chop; player.armR.rotation.x = -air * 0.4 - breathe * 2;
    player.body.rotation.z = -player.speed * 0.08 + chop * 0.06; player.body.position.y = breathe;
  }
  // footsteps on each half stride
  const stepIdx = Math.floor(player.walk / Math.PI);
  if (moving && grounded && stepIdx !== player.lastStep) { player.lastStep = stepIdx; sound.step(player.pos.x, player.pos.y, player.pos.z, wet);
    if (wet) particles.splash(player.pos.x, player.pos.z, 5, 0.4); }
  if (grounded && player.vy === 0 && player.wasAir) { player.wasAir = false; sound.step(player.pos.x, player.pos.y, player.pos.z, wet); particles.dust(player.pos.x, player.pos.y, player.pos.z, 5); }
  if (!grounded) player.wasAir = true;
  // headlamp at night
  const fwd = new THREE.Vector3(Math.cos(player.face), 0, -Math.sin(player.face));
  headlamp.position.set(player.pos.x, player.pos.y + 1.6, player.pos.z).addScaledVector(fwd, 0.25);
  headlamp.target.position.copy(headlamp.position).addScaledVector(fwd, 6).add(new THREE.Vector3(0, -1.4, 0));
  headlamp.intensity = (1 - sky.day) * 30;
  // camera
  const tgt = new THREE.Vector3(player.pos.x, player.pos.y + 1.3, player.pos.z);
  const off = new THREE.Vector3(Math.sin(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), Math.cos(cam.yaw) * Math.cos(cam.pitch)).multiplyScalar(cam.dist);
  const want = tgt.clone().add(off);
  want.y = Math.max(want.y, height(want.x, want.z) + 0.6, 0.6);
  camera.position.lerp(want, Math.min(1, dt * 10)); camera.lookAt(tgt);
  sound.listener = { x: camera.position.x, y: camera.position.y, z: camera.position.z, rx: Math.cos(cam.yaw), rz: -Math.sin(cam.yaw) };
}

// ------------------------------------------------------------------ inventory & UI
function renderInv(bumpKey) {
  $('inv').innerHTML = Object.entries(ITEMS).map(([k, it]) => `<div class="chip${k === bumpKey ? ' bump' : ''}"><i style="background:${it.color}"></i><div><small>${it.name}</small>${state.inv[k]}</div></div>`).join('');
}
const canAfford = c => Object.entries(c).every(([k, v]) => state.inv[k] >= v);
const pay = c => { for (const [k, v] of Object.entries(c)) state.inv[k] -= v; renderInv(); };
const costText = c => Object.entries(c).map(([k, v]) => `${v} ${ITEMS[k].name}`).join(', ');
function give(k, n = 1) { state.inv[k] += n; renderInv(k); dirty = true; }

function toast(msg, bad = false) {
  const d = document.createElement('div'); d.textContent = msg; if (bad) d.className = 'bad';
  $('toast').appendChild(d); setTimeout(() => d.remove(), 2600);
  while ($('toast').children.length > 3) $('toast').firstChild.remove();
}

const STEPS = [
  { t: 'Sammle Holz', p: 'Geh zu einem Baum und drücke E (oder klicke ihn an). Sammle 8 Holz.', v: () => state.stats.holz / 8 },
  { t: 'Sammle Stein', p: 'Graue Felsen liefern Stein. Sammle 6 Stein.', v: () => state.stats.stein / 6 },
  { t: 'Erfinde den Kohlemeiler', p: 'Drücke Tab, um LUMA zu öffnen, und erforsche den Kohlemeiler.', v: () => +state.researched.includes('meiler') },
  { t: 'Mach Holzkohle', p: 'Drücke B, wähle den Kohlemeiler und stell ihn auf. Geh hin und drücke E, um Holz hineinzulegen.', v: () => state.stats.made_kohle / 1 },
  { t: 'Erfinde Holzrutsche und Kiste', p: 'LUMA zeigt dir, wie die Schwerkraft Dinge transportiert.', v: () => +state.researched.includes('rutsche') },
  { t: 'Deine erste Automatisierung', p: 'Erforsche den Holzfäller-Posten und stell ihn neben Bäume. Leg eine Rutsche von seinem Ausgang zu einer Kiste. 5 Items automatisch liefern.', v: () => state.stats.auto / 5 },
  { t: 'Schmelze Kupfer', p: 'Erforsche den Lehmofen. Er braucht Erz (vom Hügel im Osten) und Holzkohle.', v: () => state.stats.made_kupfer / 1 },
  { t: 'Wasserkraft', p: 'Erforsche Erzmine und Wasserrad. Stell das Wasserrad an den Fluss im Westen: Es treibt schnelle Lederbänder an.', v: () => +world.buildings.some(b => b.type === 'wasserrad') },
  { t: `${GOAL_COPPER} Kupfer in Kisten`, p: 'Baue eine Fabrik, die Kupfer ganz allein herstellt und in Kisten liefert.', v: () => state.stats.kisteKupfer / GOAL_COPPER },
];
function renderGoal() {
  let i = STEPS.findIndex(s => s.v() < 1); if (i < 0) i = STEPS.length - 1;
  const s = STEPS[i], v = Math.min(1, s.v());
  $('goalK').textContent = `Ziel ${i + 1} von ${STEPS.length}`; $('goalT').textContent = s.t; $('goalP').textContent = s.p; $('goalB').style.width = (v * 100) + '%';
  if (state.stats.kisteKupfer >= GOAL_COPPER && !state.won) { state.won = true; $('win').classList.remove('hidden'); dirty = true; }
}

// ------------------------------------------------------------------ LUMA
function renderLuma() {
  $('cards').innerHTML = RESEARCH.map(r => {
    const done = state.researched.includes(r.id), open = r.needs.every(n => state.researched.includes(n));
    const cost = Object.entries(r.cost).map(([k, v]) => `<span class="${state.inv[k] < v && !done ? 'miss' : ''}">${v} ${ITEMS[k].name}</span>`).join('');
    const btn = done ? '<button disabled>Erfunden</button>' : !open ? `<button disabled>Zuerst: ${r.needs.filter(n => !state.researched.includes(n)).map(n => RESEARCH_NAMES[n]).join(', ')}</button>`
      : `<button data-r="${r.id}" ${canAfford(r.cost) ? '' : 'disabled'}>Erforschen</button>`;
    return `<div class="card ${done ? 'done' : open ? '' : 'locked'}"><h3>${RESEARCH_NAMES[r.id]}</h3><p>${r.luma}</p><div class="cost">${cost}</div>${btn}</div>`;
  }).join('');
  $('cards').querySelectorAll('button[data-r]').forEach(b => b.onclick = () => {
    const r = RESEARCH.find(x => x.id === b.dataset.r); if (!canAfford(r.cost)) return;
    pay(r.cost); state.researched.push(r.id); dirty = true; sound.jingle();
    toast(`Erfunden: ${RESEARCH_NAMES[r.id]}. Drücke B zum Bauen.`); renderLuma(); renderBar(); renderGoal(); queueSave();
  });
}
function toggleLuma(show = $('luma').classList.contains('hidden')) {
  $('luma').classList.toggle('hidden', !show); if (show) { renderLuma(); setMode(null); }
}

// ------------------------------------------------------------------ build mode
let mode = null, sel = null, rot = 0, ghost = null, hover = null, dragging = false, lastDrag = null;
function setMode(m, s = null) {
  mode = m; sel = s; grid.visible = !!m; $('bar').classList.toggle('hidden', !m); $('hint').classList.toggle('hidden', !!m); $('menuBtns').classList.toggle('hidden', !!m);
  if (ghost) { scene.remove(ghost); ghost = null; }
  if (m === 'build' && s) {
    ghost = models.clone(s); ghost.scale.setScalar(BUILDINGS[s].scale);
    ghost.traverse(o => { if (o.isMesh) { o.material = new THREE.MeshStandardMaterial({ color: '#8FD16A', transparent: true, opacity: 0.55, depthWrite: false }); o.castShadow = false; } });
    scene.add(ghost);
  }
  renderBar();
}
function renderBar() {
  if (!mode) return;
  const list = unlocked();
  const tools = list.map((t, i) => { const d = BUILDINGS[t];
    return `<button class="tool ${sel === t && mode === 'build' ? 'on' : ''} ${canAfford(d.cost) ? '' : 'poor'}" data-t="${t}"><em>${i + 1}</em><b>${d.name}</b><span>${costText(d.cost)}</span></button>`; }).join('');
  $('bar').innerHTML = (tools || '<div style="padding:8px 12px;color:var(--quiet)">Noch nichts erfunden. Öffne LUMA mit Tab.</div>') +
    `<button class="tool ${mode === 'remove' ? 'on' : ''}" data-t="__x"><em>X</em><b>Abreissen</b><span>Hälfte zurück</span></button>`;
  $('bar').querySelectorAll('.tool').forEach(b => b.onclick = () => b.dataset.t === '__x' ? setMode('remove') : setMode('build', b.dataset.t));
}

const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
function pickTerrain() {
  ray.setFromCamera(mouse, camera);
  const hit = ray.intersectObject(terrain, false)[0];
  return hit ? hit.point : null;
}
function pickObject() {
  ray.setFromCamera(mouse, camera);
  for (const h of ray.intersectObject(world.root, true)) {
    if (h.object.userData.nodeRef) return { node: h.object.userData.nodeRef, d: h.distance };
    if (h.object.userData.building) return { building: h.object.userData.building, d: h.distance };
  }
  return null;
}
function hoverTile() {
  const p = pickTerrain(); if (!p) return null;
  const s = sel ? BUILDINGS[sel].size : 1;
  return [Math.floor(p.x - (s - 1) / 2), Math.floor(p.z - (s - 1) / 2)];
}
function updateGhost() {
  if (mode !== 'build' || !ghost) return;
  const t = hoverTile(); if (!t) { ghost.visible = false; return; }
  ghost.visible = true; hover = t;
  const d = BUILDINGS[sel], s = d.size, [x, z] = t;
  let hy = -1e9; for (const [tx, tz] of world.footprint(sel, x, z)) hy = Math.max(hy, height(tx + .5, tz + .5));
  if (d.water) hy = 0; if (d.kind === 'belt') hy = height(x + s / 2, z + s / 2);
  ghost.position.set(x + s / 2, hy, z + s / 2); ghost.rotation.y = -rot * Math.PI / 2;
  const ok = !world.canPlace(sel, x, z) && canAfford(d.cost);
  ghost.traverse(o => { if (o.isMesh) o.material.color.set(ok ? '#8FD16A' : '#FF6B5B'); });
}
function tryPlace(x, z, r, quiet = false) {
  const d = BUILDINGS[sel], why = world.canPlace(sel, x, z);
  if (why) { if (!quiet) { toast(why, true); sound.error(); } return null; }
  if (!canAfford(d.cost)) { if (!quiet) toast(`Zu wenig Material: ${costText(d.cost)}`, true); return null; }
  pay(d.cost); dirty = true; queueSave();
  return world.place(sel, x, z, r);
}

// ------------------------------------------------------------------ interaction
let target = null;
function findTarget() {
  const p = player.pos; let best = null, bd = 2.4;
  for (const n of world.nodes) { if (n.amount <= 0) continue; const d = Math.hypot(n.x + .5 - p.x, n.z + .5 - p.z); if (d < bd) { bd = d; best = { node: n }; } }
  for (const b of world.buildings) { if (b.def.kind === 'belt' || b.def.kind === 'power') continue;
    const s = b.def.size, d = Math.hypot(Math.max(Math.abs(b.x + s / 2 - p.x) - s / 2, 0), Math.max(Math.abs(b.z + s / 2 - p.z) - s / 2, 0));
    if (d < 1.4 && d < bd + 0.6) { bd = d; best = { building: b }; } }
  target = best;
  const el = $('prompt');
  if (!best || mode) { el.classList.add('hidden'); return; }
  let txt = '';
  if (best.node) txt = { baum: 'Holz sammeln', fels: 'Stein abbauen', erz: 'Erz abbauen' }[best.node.type];
  else { const b = best.building, d = b.def;
    if (d.kind === 'storage') { const n = Object.values(b.store).reduce((a, c) => a + c, 0); txt = `Kiste: ${n} Items herausnehmen`; }
    else if (d.kind === 'crafter') txt = `${d.name}: befüllen` + (b.out.length ? `, ${b.out.length} ${ITEMS[d.makes].name} nehmen` : '') + ` (${Object.entries(d.input).map(([k]) => `${ITEMS[k].name} ${b.buf[k] || 0}`).join(', ')})`;
    else if (d.kind === 'producer') txt = `${d.name}: ` + (b.out.length ? `${b.out.length} ${ITEMS[d.makes].name} nehmen` : b.working ? 'arbeitet …' : `kein ${{ baum: 'Baum', fels: 'Fels', erz: 'Erz' }[d.near]} in der Nähe`); }
  el.innerHTML = `<kbd>E</kbd>${txt}`; el.classList.remove('hidden');
}
function interact(t = target) {
  if (!t || performance.now() < player.coolUntil) return;
  if (t.node) {
    const n = t.node, cx = n.x + .5, cz = n.z + .5, gy = height(cx, cz);
    // face the target and swing
    player.face = Math.atan2(-(cz - player.pos.z), cx - player.pos.x); player.swing = 1;
    const k = world.harvest(n); if (!k) return;
    player.coolUntil = performance.now() + 420;
    const hitY = n.type === 'baum' ? gy + 1.0 : gy + 0.4;
    if (n.type === 'baum') { sound.chop(cx, hitY, cz); particles.chips(cx, hitY, cz, '#C99560', 10); particles.leaves(cx, gy + 2.6, cz, 4); }
    else { sound.clink(cx, hitY, cz); particles.chips(cx, hitY, cz, n.type === 'erz' ? '#D98A4E' : '#B3AEA4', 10); particles.glow.spawn({ x: cx, y: hitY, z: cz, vx: (Math.random() - .5) * 3, vy: 2, vz: (Math.random() - .5) * 3, life: 0.4, size: 0.05, g: 6, r: 1, gg: 0.8, b: 0.4, a: 1 }); }
    if (n.amount > 0) anims.push(wobble(n.obj));
    const toP = new THREE.Vector3(player.pos.x - cx, 0, player.pos.z - cz).normalize();
    physics.spawn(k, { x: cx + toP.x * 0.7, y: hitY + 0.3, z: cz + toP.z * 0.7 }, { x: toP.x * 2 + (Math.random() - .5), y: 3.5, z: toP.z * 2 + (Math.random() - .5) });
    return;
  }
  const b = t.building, d = b.def; let got = 0;
  if (d.kind === 'storage') { for (const [k, v] of Object.entries(b.store)) { if (v) { give(k, v); got += v; } } b.store = {}; if (got) toast(`${got} Items aus der Kiste genommen`); }
  if (d.kind === 'crafter') {
    let put = 0;
    for (const [k, v] of Object.entries(d.input)) { const room = v * 5 - (b.buf[k] || 0), n = Math.min(room, state.inv[k]); if (n > 0) { b.buf[k] = (b.buf[k] || 0) + n; state.inv[k] -= n; put += n; } }
    if (put) { toast(`${put} Items in den ${d.name} gelegt`); renderInv(); }
  }
  if (b.out.length && (d.kind === 'crafter' || d.kind === 'producer')) { const n = b.out.length; give(d.makes, n); b.out = []; toast(`${n} ${ITEMS[d.makes].name} genommen`); }
  player.coolUntil = performance.now() + 250; dirty = true;
}

// count "made" items and automated deliveries
const origInsert = World.prototype.insert;
World.prototype.insert = function (b, t) {
  origInsert.call(this, b, t);
  if (b.def.kind !== 'belt') state.stats.auto++;
};
function countMade() {
  for (const b of world.buildings) {
    if (b.def.kind !== 'crafter') continue;
    const total = (b._made || 0);
    if (b.timer === 0 && b._lastTimer > 0) { b._made = total + 1; if (b.def.makes === 'kohle') state.stats.made_kohle++; if (b.def.makes === 'kupfer') state.stats.made_kupfer++; }
    b._lastTimer = b.timer;
  }
}

// ------------------------------------------------------------------ input
addEventListener('keydown', e => {
  if (e.code === 'Tab') { e.preventDefault(); if ($('start').classList.contains('hidden')) toggleLuma(); return; }
  if (!$('luma').classList.contains('hidden') || !$('start').classList.contains('hidden')) { if (e.code === 'Escape') toggleLuma(false); return; }
  keys[e.code] = true;
  if (e.code === 'KeyE') interact();
  if (e.code === 'KeyM') toggleSound();
  if (e.code === 'KeyB') setMode(mode === 'build' || mode === 'remove' ? null : 'build', sel || unlocked()[0] || null);
  if (e.code === 'KeyX') setMode(mode === 'remove' ? null : 'remove');
  if (e.code === 'KeyR' && mode === 'build') { rot = (rot + 1) % 4; }
  if (e.code === 'Escape') setMode(null);
  if (mode && /^Digit[1-9]$/.test(e.code)) { const t = unlocked()[+e.code.slice(5) - 1]; if (t) setMode('build', t); }
  if (e.code === 'Space') e.preventDefault();
});
addEventListener('keyup', e => keys[e.code] = false);
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

let rdrag = null;
const cv = renderer.domElement;
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointermove', e => {
  mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  if (rdrag) { cam.yaw -= (e.clientX - rdrag[0]) * 0.006; cam.pitch = Math.min(1.35, Math.max(0.12, cam.pitch + (e.clientY - rdrag[1]) * 0.004)); rdrag = [e.clientX, e.clientY]; }
  if (dragging && mode === 'build' && BUILDINGS[sel].kind === 'belt') {
    const t = hoverTile(); if (!t || !lastDrag) return;
    const dx = t[0] - lastDrag[0], dz = t[1] - lastDrag[1];
    if (Math.abs(dx) + Math.abs(dz) === 1) {
      const dir = DIRS.findIndex(([a, b]) => a === dx && b === dz);
      const prev = world.at(lastDrag[0], lastDrag[1]); if (prev && prev.def.kind === 'belt') world.setRot(prev, dir);
      rot = dir;
      const ex = world.at(t[0], t[1]);
      if (ex && ex.def.kind === 'belt') world.setRot(ex, dir); else tryPlace(t[0], t[1], dir, true);
      lastDrag = t;
    } else if (Math.abs(dx) + Math.abs(dz) > 1) lastDrag = t;
  }
});
cv.addEventListener('pointerdown', e => {
  if (e.button === 2 || (e.button === 0 && !mode && e.shiftKey)) { rdrag = [e.clientX, e.clientY]; return; }
  if (e.button !== 0) return;
  if (mode === 'build' && sel) {
    const t = hoverTile(); if (!t) return;
    const b = tryPlace(t[0], t[1], rot);
    if (BUILDINGS[sel].kind === 'belt') { dragging = true; lastDrag = t; }
    return;
  }
  if (mode === 'remove') {
    const o = pickObject();
    if (o?.building) { const ref = world.remove(o.building); for (const [k, v] of Object.entries(ref)) state.inv[k] += v; renderInv(); toast(`${o.building.def.name} abgerissen`); dirty = true; queueSave(); }
    return;
  }
  const o = pickObject();
  if (o?.node && Math.hypot(o.node.x + .5 - player.pos.x, o.node.z + .5 - player.pos.z) < 3.2) { interact({ node: o.node }); return; }
  if (o?.building && Math.hypot(o.building.x + o.building.def.size / 2 - player.pos.x, o.building.z + o.building.def.size / 2 - player.pos.z) < 3.2) { interact({ building: o.building }); return; }
  rdrag = [e.clientX, e.clientY];
});
addEventListener('pointerup', () => { rdrag = null; dragging = false; lastDrag = null; });
cv.addEventListener('wheel', e => { cam.dist = Math.min(30, Math.max(4, cam.dist * (1 + Math.sign(e.deltaY) * 0.1))); }, { passive: true });

function toggleSound() { sound.setEnabled(!sound.enabled); $('btnSound').textContent = sound.enabled ? 'Ton an' : 'Ton aus'; }
$('btnSound').onclick = toggleSound;
$('btnLuma').onclick = () => toggleLuma(true);
$('lumaX').onclick = () => toggleLuma(false);
$('btnBuild').onclick = () => setMode(mode ? null : 'build', sel || unlocked()[0] || null);
$('winX').onclick = () => $('win').classList.add('hidden');

// ------------------------------------------------------------------ saving
let saveTimer = null;
function snapshot() { return { v: 1, time: sky.time, inv: state.inv, researched: state.researched, stats: state.stats, won: state.won, player: [player.pos.x, player.pos.z], cam, world: world.serialize() }; }
async function doSave(manual = false) {
  const where = await saveGame(snapshot()); dirty = false;
  $('btnSave').textContent = where === 'cloud' ? 'In der Cloud gespeichert' : 'Lokal gespeichert';
  setTimeout(() => $('btnSave').textContent = 'Speichern', 2500);
  if (manual) toast(where === 'cloud' ? 'Spielstand in der Cloud gespeichert' : 'Spielstand auf diesem Gerät gespeichert');
}
function queueSave() { clearTimeout(saveTimer); saveTimer = setTimeout(() => doSave(), 3000); }
$('btnSave').onclick = () => doSave(true);
setInterval(() => { if (dirty && world) doSave(); }, 30000);
addEventListener('beforeunload', () => { if (world && player) { try { localStorage.setItem('vszs-save-v1', JSON.stringify({ ...snapshot(), savedAt: new Date().toISOString() })); } catch (e) { /* ignore */ } } });

// ------------------------------------------------------------------ living world: machine effects, lights, ambience
const CAMPFIRE = new THREE.Vector3(3.5, height(3.5, 2.5), 2.5);
const meilerFx = new Map();
let campFire = null;
function updateFx(dt, time) {
  if (!campFire) campFire = new Fire(scene, CAMPFIRE.x, CAMPFIRE.y + 0.06, CAMPFIRE.z, 1.3, 0.3);
  campFire.update(dt, time, camera);
  const lights = [{ p: CAMPFIRE.clone().setY(CAMPFIRE.y + 0.55), i: 1.4 * campFire.flick, c: '#ffa257' }];
  if (Math.random() < dt * 5) particles.sparks(CAMPFIRE.x + (Math.random() - .5) * 0.2, CAMPFIRE.y + 0.6, CAMPFIRE.z + (Math.random() - .5) * 0.2, 1);
  if (Math.random() < dt * 5) particles.soft.spawn({ x: CAMPFIRE.x + (Math.random() - .5) * 0.15, y: CAMPFIRE.y + 1.05, z: CAMPFIRE.z + (Math.random() - .5) * 0.15,
    vx: 0.12 + Math.random() * 0.1, vy: 0.6 + Math.random() * 0.3, vz: (Math.random() - .5) * 0.1, life: 3.5 + Math.random() * 2, size: 0.18, grow: 0.4, drag: 0.4, r: 0.42, gg: 0.4, b: 0.39, a: 0.3 });
  let fireD = player.pos.distanceTo(CAMPFIRE), furnaceD = 99, rattleD = 99, wheelD = 99;
  for (const b of world.buildings) {
    const s = b.def.size, cx = b.x + s / 2, cz = b.z + s / 2, d = Math.hypot(player.pos.x - cx, player.pos.z - cz);
    b.fx = (b.fx || Math.random()) - dt;
    const rot = -b.rot * Math.PI / 2, local = (lx, lz) => [cx + lx * Math.cos(rot) - lz * Math.sin(rot), cz + lx * Math.sin(rot) + lz * Math.cos(rot)];
    if (b.type === 'holzfaeller' && b.working && b.fx <= 0) { b.fx = 1.3; const [x, z] = local(0.5, 0.33); particles.chips(x, b.y + 0.45, z, '#C99560', 6); sound.chop(x, b.y + 0.4, z); }
    if (b.type === 'steinbruch' && b.working && b.fx <= 0) { b.fx = 1.6; particles.dust(cx, b.y + 0.3, cz, 6, '#b8b2a6'); sound.clink(cx, b.y + 0.3, cz); }
    if (b.type === 'erzmine') { const [x, z] = local(0.74, 0.4); lights.push({ p: new THREE.Vector3(x, b.y + 0.85, z), i: 0.7, c: '#ffcf7a' });
      if (b.working && b.fx <= 0) { b.fx = 2.2; sound.clink(cx, b.y, cz); particles.dust(...local(0.6, 0).slice(0, 1), b.y + 0.2, local(0.6, 0)[1], 4, '#7a6a5a'); } }
    if (b.type === 'meiler') { const m = meilerFx.get(b.id); if (m) { m.update(dt, time, camera); if (m.heat > 0.05) { lights.push({ p: m.lightPos, i: 0.8 * m.heat * m.fire.flick, c: '#ff7a3a' }); fireD = Math.min(fireD, d); } } }
    if (b.type === 'lehmofen') { if (b.working) { const [hx, hz] = local(-0.19, 0.19); if (b.fx <= 0) { b.fx = 0.2; particles.smoke(hx, b.y + 1.7, hz, 0.9); if (Math.random() < 0.3) particles.sparks(hx, b.y + 1.6, hz, 1); }
      const [gx, gz] = local(0.85, 0); lights.push({ p: new THREE.Vector3(gx, b.y + 0.4, gz), i: 1.2, c: '#ff8a3a' }); furnaceD = Math.min(furnaceD, d); }
      const gl = b.obj.getObjectByName('lehmofen_glut'); if (gl) gl.scale.setScalar(0.9 + Math.sin(time * 17 + b.id) * 0.06 + Math.random() * 0.05); }
    if (b.type === 'wasserrad') { wheelD = Math.min(wheelD, d); if (b.fx <= 0) { b.fx = 0.12; particles.splash(cx + (Math.random() - .5) * 0.6, cz + (Math.random() - .5) * 0.4, 2, 0.5); } }
    if (b.def.kind === 'belt' && b.item && !b.stuck) rattleD = Math.min(rattleD, d);
    if (b.def.kind === 'belt' && b.item) b.item.mesh.position.y += Math.sin(time * 18 + b.id) * 0.01;
  }
  // nearest light sources get the pooled point lights (flickering fire)
  lights.sort((a, b) => a.p.distanceToSquared(player.pos) - b.p.distanceToSquared(player.pos));
  const night = 1 - sky.day;
  lightPool.forEach((l, i) => { const L = lights[i]; if (!L) { l.intensity = 0; return; } l.position.copy(L.p); l.color.set(L.c);
    l.intensity = L.i * (0.85 + Math.sin(time * 11 + i) * 0.08 + Math.random() * 0.1) * (2 + night * 6); });
  // ambience
  let trees = 0; for (const n of world.nodes) if (n.type === 'baum' && n.amount > 0 && Math.abs(n.x - player.pos.x) < 14 && Math.abs(n.z - player.pos.z) < 14) trees++;
  const r = Math.hypot(player.pos.x, player.pos.z * 1.08);
  sound.update(dt, { day: sky.day, rain: sky.rain, nearRiver: Math.max(0, riverDist(player.pos.x, player.pos.z) - 2), nearOcean: Math.max(0, R - 2 - r), altitude: Math.max(0, player.pos.y),
    fireD, furnaceD, rattleD, treesNear: trees, wheelD });
  // wind gusts move grass and trees harder in storms
  wind.uTime.value += dt; wind.uStrength.value = 0.8 + sky.rain * 1.6 + Math.sin(time * 0.13) * 0.3;
  if (Math.random() < dt * (0.4 + sky.rain * 2)) { const a = Math.random() * 6.28, rr = 4 + Math.random() * 12; const x = player.pos.x + Math.cos(a) * rr, z = player.pos.z + Math.sin(a) * rr;
    if (inIsland(x, z)) particles.leaves(x, height(x, z) + 3 + Math.random() * 2, z, 1, Math.random() < 0.5 ? '#86B957' : '#C9A24E'); }
  if (sky.rain > 0.3 && Math.random() < dt * sky.rain * 40) { const x = player.pos.x + (Math.random() - .5) * 30, z = player.pos.z + (Math.random() - .5) * 30; if (height(x, z) < 0) particles.splash(x, z, 2, 0.25); }
}

// ------------------------------------------------------------------ main loop
const clock = new THREE.Clock();
let running = false;
function loop() {
  const dt = Math.min(clock.getDelta(), 0.05), time = clock.elapsedTime;
  if (running) {
    updatePlayer(dt);
    const env = sky.update(dt, player.pos, sound);
    waterU.uTime.value = time; waterU.uRain.value = env.rain; waterU.fogColor.value.copy(scene.fog.color); waterU.fogNear.value = scene.fog.near; waterU.fogFar.value = scene.fog.far;
    world.step(dt, time); countMade();
    physics.step(dt, player.pos, collect);
    for (let i = anims.length - 1; i >= 0; i--) if (!anims[i](dt)) anims.splice(i, 1);
    updateFx(dt, time);
    animals.update(dt, time, player.pos, { day: sky.day, rain: sky.rain });
    particles.update(dt, (x, z) => Math.max(height(x, z), 0.03));
    $('clock').textContent = `Tag ${Math.floor(sky.time / 600) + 1} · ${sky.label()}`;
    findTarget(); updateGhost();
    if (Math.floor(time * 2) !== Math.floor((time - dt) * 2)) renderGoal();
  }
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

function collect(type, pos) {
  give(type); if (state.stats[type] !== undefined) state.stats[type]++;
  sound.pop(pos.x, pos.y, pos.z); renderGoal();
}

async function boot() {
  camera.position.set(30, 25, 30); camera.lookAt(0, 0, 0);
  loop();
  await loadModels();
  physics = new Physics(scene, models);
  physics.onSplash = (x, z, p) => { particles.splash(x, z, 12, 0.6 + p * 0.4); sound.splash(x, 0, z, 0.5 + p * 0.3); };
  genWorld(); makePlayer();
  animals = new Animals(scene, nature.flowerSpots, particles, sound);
  $('loading').textContent = 'Verbinde mit der Cloud …';
  const cloud = await initCloud();
  const save = await loadGame();
  if (save && save.v === 1) {
    Object.assign(state.inv, save.inv); state.researched = save.researched || []; Object.assign(state.stats, save.stats); state.won = !!save.won;
    if (save.player) { player.pos.x = save.player[0]; player.pos.z = save.player[1]; player.pos.y = height(player.pos.x, player.pos.z); }
    if (save.cam) Object.assign(cam, save.cam);
    if (save.time) sky.time = save.time;
    world.load(save.world || {});
    $('play').textContent = 'Weiterspielen';
  } else $('play').textContent = 'Spielen';
  $('loading').textContent = cloud.ok ? 'Spielstand wird in der Cloud gespeichert.' : `${cloud.reason}: Spielstand wird auf diesem Gerät gespeichert.`;
  $('play').disabled = false;
  renderInv(); renderGoal();
  $('play').onclick = () => {
    $('start').classList.add('hidden'); running = true; clock.getDelta(); sound.start();
    if (!state.researched.length && state.stats.holz === 0) setTimeout(() => toast('LUMA: „Kannst du mich hören? Sammle zuerst Holz. Ich helfe dir dann weiter.“'), 600);
  };
  $('reset').onclick = async () => { if (!$('reset').dataset.sure) { $('reset').dataset.sure = 1; $('reset').textContent = 'Wirklich alles löschen? Nochmals klicken.'; return; }
    await resetGame(); location.reload(); };
  window.__game = { cam, state, get world() { return world; }, get player() { return player; }, give, setMode, toggleLuma, sky, get physics() { return physics; }, get animals() { return animals; }, particles, sound };
}
boot();
