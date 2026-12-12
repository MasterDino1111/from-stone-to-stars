import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ITEMS, BUILDINGS, RESEARCH, RESEARCH_NAMES, GOAL_COPPER, DIRS } from './data.js';
import { height, isWater, inIsland, buildTerrain, buildGrid, R } from './terrain.js';
import { World } from './sim.js';
import { initCloud, saveGame, loadGame, resetGame } from './save.js';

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

const { mesh: terrain, water } = buildTerrain();
scene.add(terrain, water);
const grid = buildGrid(); scene.add(grid);
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });

// ------------------------------------------------------------------ models
const MODEL_NAMES = ['astronaut', 'kapselwrack', 'laubbaum', 'kiefer', 'felsen', 'eisenerz', 'lagerfeuer', 'meiler', 'wasserrad', 'lederband', 'holzfaeller',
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
      if (m.name?.startsWith('water')) { m.transparent = true; m.opacity = 0.8; } } });
    TPL[n] = g.scene; done++; $('loading').textContent = `Modelle ${done} / ${MODEL_NAMES.length}`; res();
  }, undefined, rej))));
}

// ------------------------------------------------------------------ state
const state = { inv: { holz: 0, stein: 0, erz: 0, kohle: 0, kupfer: 0 }, researched: [], stats: { holz: 0, stein: 0, erz: 0, made_kohle: 0, made_kupfer: 0, auto: 0, kisteKupfer: 0 }, won: false };
let world, player, dirty = false;
const unlocked = () => RESEARCH.filter(r => state.researched.includes(r.id)).flatMap(r => r.unlocks);

function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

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
  world.onDeliver = (b, t) => { if (t === 'kupfer') state.stats.kisteKupfer++; };
}

// ------------------------------------------------------------------ player & camera
const keys = {};
const cam = { yaw: 0.6, pitch: 0.55, dist: 11 };
function makePlayer() {
  const o = models.clone('astronaut'); scene.add(o);
  player = { obj: o, pos: new THREE.Vector3(1.5, 0, 5.5), vy: 0, face: 0, coolUntil: 0 };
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
  const bob = moving && player.pos.y <= ground + 0.01 ? Math.abs(Math.sin(performance.now() / 110)) * 0.06 : 0;
  player.obj.position.set(player.pos.x, player.pos.y + bob, player.pos.z);
  player.obj.rotation.y = player.face;
  player.obj.rotation.z = moving ? Math.sin(performance.now() / 110) * 0.04 : 0;
  // camera
  const tgt = new THREE.Vector3(player.pos.x, player.pos.y + 1.3, player.pos.z);
  const off = new THREE.Vector3(Math.sin(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), Math.cos(cam.yaw) * Math.cos(cam.pitch)).multiplyScalar(cam.dist);
  const want = tgt.clone().add(off);
  want.y = Math.max(want.y, height(want.x, want.z) + 0.6, 0.6);
  camera.position.lerp(want, Math.min(1, dt * 10)); camera.lookAt(tgt);
  sun.position.set(player.pos.x + 18, 30, player.pos.z + 12); sun.target.position.copy(tgt);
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
    pay(r.cost); state.researched.push(r.id); dirty = true;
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
  if (why) { if (!quiet) toast(why, true); return null; }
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
    const k = world.harvest(t.node); if (!k) return;
    player.coolUntil = performance.now() + 380; give(k); state.stats[k]++; renderGoal();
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

$('btnLuma').onclick = () => toggleLuma(true);
$('lumaX').onclick = () => toggleLuma(false);
$('btnBuild').onclick = () => setMode(mode ? null : 'build', sel || unlocked()[0] || null);
$('winX').onclick = () => $('win').classList.add('hidden');

// ------------------------------------------------------------------ saving
let saveTimer = null;
function snapshot() { return { v: 1, inv: state.inv, researched: state.researched, stats: state.stats, won: state.won, player: [player.pos.x, player.pos.z], cam, world: world.serialize() }; }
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

// ------------------------------------------------------------------ main loop
const clock = new THREE.Clock();
let running = false;
function loop() {
  const dt = Math.min(clock.getDelta(), 0.05), time = clock.elapsedTime;
  if (running) {
    updatePlayer(dt);
    world.step(dt, time); countMade();
    findTarget(); updateGhost();
    if (Math.floor(time * 2) !== Math.floor((time - dt) * 2)) renderGoal();
  }
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

async function boot() {
  camera.position.set(30, 25, 30); camera.lookAt(0, 0, 0);
  loop();
  await loadModels();
  genWorld(); makePlayer();
  $('loading').textContent = 'Verbinde mit der Cloud …';
  const cloud = await initCloud();
  const save = await loadGame();
  if (save && save.v === 1) {
    Object.assign(state.inv, save.inv); state.researched = save.researched || []; Object.assign(state.stats, save.stats); state.won = !!save.won;
    if (save.player) { player.pos.x = save.player[0]; player.pos.z = save.player[1]; player.pos.y = height(player.pos.x, player.pos.z); }
    if (save.cam) Object.assign(cam, save.cam);
    world.load(save.world || {});
    $('play').textContent = 'Weiterspielen';
  } else $('play').textContent = 'Spielen';
  $('loading').textContent = cloud.ok ? 'Spielstand wird in der Cloud gespeichert.' : `${cloud.reason}: Spielstand wird auf diesem Gerät gespeichert.`;
  $('play').disabled = false;
  renderInv(); renderGoal();
  $('play').onclick = () => {
    $('start').classList.add('hidden'); running = true; clock.getDelta();
    if (!state.researched.length && state.stats.holz === 0) setTimeout(() => toast('LUMA: „Kannst du mich hören? Sammle zuerst Holz. Ich helfe dir dann weiter.“'), 600);
  };
  $('reset').onclick = async () => { if (!$('reset').dataset.sure) { $('reset').dataset.sure = 1; $('reset').textContent = 'Wirklich alles löschen? Nochmals klicken.'; return; }
    await resetGame(); location.reload(); };
  window.__game = { state, get world() { return world; }, get player() { return player; }, give, setMode, toggleLuma };
}
boot();
