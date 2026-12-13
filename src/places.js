import * as THREE from 'three';
import { Fire } from './fire.js';

// Two special places outside the island: a crystal cave inside the mountain and the Moon.
// Each has its own ground, walls, light, collectibles and an exit.
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.9, metalness: o.m ?? 0, flatShading: true, emissive: o.e || '#000', emissiveIntensity: o.ei ?? 1, side: o.side ?? THREE.FrontSide });
const jitter = (geo, a) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + (Math.random() - .5) * a, p.getY(i) + (Math.random() - .5) * a, p.getZ(i) + (Math.random() - .5) * a); geo.computeVertexNormals(); return geo; };
export const CAVE = new THREE.Vector3(700, 0, 0), MOON = new THREE.Vector3(-1500, 0, 0);
export const CAVE_DOORS = [new THREE.Vector3(-25, 0, -23), new THREE.Vector3(41, 0, 31)];
const MR = 42, TW = 3;
// tunnel system: chambers connected by tunnels (local coordinates)
const CHAMBERS = [{ x: 0, z: 0, r: 9 }, { x: 26, z: 6, r: 8 }, { x: 18, z: -24, r: 9 }, { x: -22, z: -12, r: 7 }, { x: -4, z: 26, r: 8 }, { x: 44, z: -10, r: 6 }];
const TUNNELS = [[0, 1], [1, 2], [2, 0], [0, 3], [0, 4], [1, 5], [2, 5]];
// exits: chamber + direction, and where you come out on the island
export const CAVE_EXITS = [{ ch: 0, dx: 0, dz: -1, door: 0 }, { ch: 5, dx: 1, dz: 0, door: 1 }];
const segD = (px, pz, A, B) => { const vx = B.x - A.x, vz = B.z - A.z, t = Math.max(0, Math.min(1, ((px - A.x) * vx + (pz - A.z) * vz) / (vx * vx + vz * vz))); return Math.hypot(px - A.x - vx * t, pz - A.z - vz * t); };
const CRATERS = Array.from({ length: 18 }, (_, i) => ({ x: Math.cos(i * 2.4) * (8 + (i * 7) % 30), z: Math.sin(i * 2.4) * (8 + (i * 11) % 30), r: 2 + (i * 5) % 6 }));
const moonH = (x, z) => { let h = 0; for (const c of CRATERS) { const d = Math.hypot(x - c.x, z - c.z) / c.r; if (d < 1.3) h += d < 1 ? -0.6 * (1 - d * d) * c.r * 0.25 : 0.25 * Math.sin((d - 1) / 0.3 * Math.PI) * c.r * 0.12; } return h; };

export class Places {
  constructor(scene, { height, particles, sound, toast }) {
    this.scene = scene; this.height = height; this.p = particles; this.sound = sound; this.toast = toast;
    this.kind = null; this.nodes = []; this.base = { stage: 0, mondstein: 0, chip: 0, eisen: 0 };
    this.buildDoor(); this.buildCave(); this.buildMoon();
  }
  buildDoor() { this.doorFires = []; CAVE_DOORS.forEach((d, i) => this.buildOneDoor(d, i ? 2.4 : -0.8)); }
  buildOneDoor(D, ry) {
    const g = new THREE.Group(), h = this.height(D.x, D.z); g.position.set(D.x, h, D.z); g.rotation.y = ry;
    const rock = M('#7a756d'); for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; const m = new THREE.Mesh(jitter(new THREE.DodecahedronGeometry(0.6, 0), 0.2), rock); m.position.set(Math.cos(a) * 1.3, Math.sin(a) * 1.6, 0); g.add(m); }
    const hole = new THREE.Mesh(new THREE.CircleGeometry(1.15, 12, 0, Math.PI), new THREE.MeshBasicMaterial({ color: '#050508' })); hole.position.z = 0.05; g.add(hole);
    this.doorFires.push(new Fire(g, -1.5, 0.9, 0.5, 0.45, 0), new Fire(g, 1.5, 0.9, 0.5, 0.45, 0));
    for (const x of [-1.5, 1.5]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.9, 5), M('#5a3a22')); s.position.set(x, 0.45, 0.5); g.add(s); }
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); this.scene.add(g);
  }
  // the walkable area (chambers + tunnels) in cave-local coordinates
  walk(lx, lz, pad = 0) { return CHAMBERS.some(c => Math.hypot(lx - c.x, lz - c.z) < c.r - pad) || TUNNELS.some(([i, j]) => segD(lx, lz, CHAMBERS[i], CHAMBERS[j]) < TW / 2 - pad); }
  buildCave() {
    const g = new THREE.Group(); g.position.copy(CAVE); g.visible = false; this.cave = g;
    const minX = -36, maxX = 56, minZ = -40, maxZ = 40, H = 4.6, PAD = 40;
    // floor and a closed ceiling
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(maxX - minX + PAD, maxZ - minZ + PAD, 60, 54).rotateX(-Math.PI / 2), M('#5e564e'));
    const fp = floor.geometry.attributes.position; for (let i = 0; i < fp.count; i++) fp.setY(i, (Math.random() - .5) * 0.08); floor.geometry.computeVertexNormals();
    floor.position.set((minX + maxX) / 2, 0, (minZ + maxZ) / 2); floor.receiveShadow = true; g.add(floor);
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(maxX - minX + PAD, maxZ - minZ + PAD, 40, 34).rotateX(Math.PI / 2), M('#2e2824', { side: THREE.DoubleSide }));
    const cp = ceil.geometry.attributes.position; for (let i = 0; i < cp.count; i++) cp.setY(i, (Math.random() - .5) * 0.6); ceil.geometry.computeVertexNormals();
    ceil.position.set((minX + maxX) / 2, H, (minZ + maxZ) / 2); g.add(ceil);
    // rock walls: a ring of boulders along the edge of the walkable area
    const spots = [];
    for (let x = minX; x <= maxX; x += 1.1) for (let z = minZ; z <= maxZ; z += 1.1) {
      if (this.walk(x, z, -0.2)) continue;                                   // inside: no rock
      if (!this.walk(x, z, -1.6)) continue;                                  // far outside: not needed
      spots.push([x + (Math.random() - .5) * 0.4, z + (Math.random() - .5) * 0.4]);
    }
    const rockGeo = jitter(new THREE.DodecahedronGeometry(1, 1), 0.25), wall = new THREE.InstancedMesh(rockGeo, M('#6a6158'), spots.length), mm = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    spots.forEach(([x, z], i) => { const sc = 0.9 + Math.random() * 0.5; q.setFromEuler(e.set(Math.random() * 3, Math.random() * 3, Math.random() * 3));
      mm.compose(new THREE.Vector3(x, H / 2 - 0.2, z), q, new THREE.Vector3(sc, H / 2 + 0.4, sc)); wall.setMatrixAt(i, mm); });
    wall.computeBoundingSphere(); wall.receiveShadow = true; g.add(wall);
    // stalactites hanging from the ceiling inside the walkable area
    const st = []; for (let k = 0; k < 220; k++) { const x = minX + Math.random() * (maxX - minX), z = minZ + Math.random() * (maxZ - minZ); if (this.walk(x, z, 0.6)) st.push([x, z]); }
    const stal = new THREE.InstancedMesh(new THREE.ConeGeometry(0.16, 1, 5).rotateX(Math.PI), M('#544a42'), st.length);
    st.forEach(([x, z], i) => { const h = 0.4 + Math.random() * 1.1; mm.compose(new THREE.Vector3(x, H - h / 2 - 0.1, z), q.identity(), new THREE.Vector3(1, h, 1)); stal.setMatrixAt(i, mm); }); g.add(stal);
    // torches (light comes from the shared light pool, not from many point lights)
    this.torches = []; this.lightSpots = [];
    const torch = (x, z) => { const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.2, 5), M('#5a3a22')); s2.position.set(x, 0.6, z); g.add(s2);
      this.torches.push({ fire: new Fire(g, x, 1.2, z, 0.5, 0), x: CAVE.x + x, z: CAVE.z + z }); this.lightSpots.push({ p: new THREE.Vector3(CAVE.x + x, 1.6, CAVE.z + z), i: 2.2, c: '#ffa257' }); };
    for (const c of CHAMBERS) for (let k = 0; k < 2; k++) { const a = k * Math.PI + c.x * 0.1; torch(c.x + Math.cos(a) * (c.r - 1.2), c.z + Math.sin(a) * (c.r - 1.2)); }
    for (const [i, j] of TUNNELS) { const A = CHAMBERS[i], B = CHAMBERS[j], len = Math.hypot(B.x - A.x, B.z - A.z), ang = Math.atan2(B.z - A.z, B.x - A.x), n = Math.floor(len / 10);
      for (let k = 1; k <= n; k++) { const t = k / (n + 1); torch(A.x + (B.x - A.x) * t + Math.sin(ang) * (TW / 2 - 0.4), A.z + (B.z - A.z) * t - Math.cos(ang) * (TW / 2 - 0.4)); } }
    const pool = new THREE.Mesh(new THREE.CircleGeometry(2.2, 20).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#2a5a7a', roughness: 0.05, metalness: 0.4 })); pool.position.set(CHAMBERS[1].x - 2, 0.05, CHAMBERS[1].z + 2); g.add(pool);
    // crystals and gold veins
    let idx = 0;
    for (const c of CHAMBERS) for (let i = 0; i < 4 + Math.floor(c.r / 3); i++, idx++) { const gold = idx % 2 === 0, a = idx * 2.1, r = 2 + (idx * 1.7) % (c.r - 3), x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r;
      const n = new THREE.Group(); n.position.set(x, 0, z);
      if (gold) { const rock = new THREE.Mesh(jitter(new THREE.DodecahedronGeometry(0.45, 0), 0.12), M('#5a524a')); rock.position.y = 0.3; n.add(rock);
        for (let k = 0; k < 5; k++) { const v = new THREE.Mesh(new THREE.DodecahedronGeometry(0.09, 0), M('#f0c040', { m: 0.9, r: 0.2, e: '#5a4010', ei: 0.6 })); v.position.set((Math.random() - .5) * 0.6, 0.2 + Math.random() * 0.4, (Math.random() - .5) * 0.6); n.add(v); } }
      else { for (let k = 0; k < 4; k++) { const cc = new THREE.Mesh(new THREE.OctahedronGeometry(0.18).scale(0.6, 1.8, 0.6), M('#b48cff', { e: '#8a4aff', ei: 1.4, r: 0.1, m: 0.1 })); cc.position.set((Math.random() - .5) * 0.4, 0.3, (Math.random() - .5) * 0.4); cc.rotation.set((Math.random() - .5) * 0.6, 0, (Math.random() - .5) * 0.6); n.add(cc); }
        this.lightSpots.push({ p: new THREE.Vector3(CAVE.x + x, 0.8, CAVE.z + z), i: 1, c: '#b48cff' }); }
      g.add(n); this.nodes.push({ place: 'cave', obj: n, x: CAVE.x + x, z: CAVE.z + z, item: gold ? 'gold' : 'kristall', amount: 3, regrow: 0, name: gold ? 'Goldader' : 'Kristall' });
    }
    // glowing exits on the chamber wall
    for (const ex of CAVE_EXITS) { const c = CHAMBERS[ex.ch], x = c.x + ex.dx * (c.r - 0.2), z = c.z + ex.dz * (c.r - 0.2);
      const door = new THREE.Mesh(new THREE.CircleGeometry(1.3, 16), new THREE.MeshBasicMaterial({ color: '#dff0ff', side: THREE.DoubleSide })); door.position.set(x, 1.3, z); door.lookAt(c.x, 1.3, c.z); g.add(door);
      this.lightSpots.push({ p: new THREE.Vector3(CAVE.x + c.x + ex.dx * (c.r - 1.5), 1.5, CAVE.z + c.z + ex.dz * (c.r - 1.5)), i: 2.5, c: '#cfe6ff' }); }
    this.scene.add(g);
  }
  buildMoon() {
    const g = new THREE.Group(); g.position.copy(MOON); g.visible = false; this.moon = g;
    const geo = new THREE.CircleGeometry(MR + 4, 96, 0, Math.PI * 2).rotateX(-Math.PI / 2), pa = geo.attributes.position;
    // circle geometry has only a rim; use a plane grid instead for crater detail
    const plane = new THREE.PlaneGeometry((MR + 4) * 2, (MR + 4) * 2, 120, 120).rotateX(-Math.PI / 2), pp = plane.attributes.position;
    for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), z = pp.getZ(i), d = Math.hypot(x, z); pp.setY(i, moonH(x, z) + (d > MR ? (d - MR) * 0.8 : 0) + (Math.random() - .5) * 0.05); }
    plane.computeVertexNormals(); geo.dispose(); void pa;
    const ground = new THREE.Mesh(plane, M('#a8a8ac')); ground.receiveShadow = true; g.add(ground);
    const stars = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 12), new THREE.MeshBasicMaterial({ color: '#000000', side: THREE.BackSide, fog: false })); g.add(stars);
    const sp = []; for (let i = 0; i < 1500; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(280); if (v.y > -20) sp.push(v.x, v.y, v.z); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    g.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: 1.2, sizeAttenuation: false, fog: false })));
    // the Earth hanging in the black sky
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#1f5fa8'; x.fillRect(0, 0, 256, 128);
    x.fillStyle = '#4f9a42'; for (let i = 0; i < 14; i++) { x.beginPath(); x.ellipse(Math.random() * 256, 20 + Math.random() * 88, 10 + Math.random() * 30, 6 + Math.random() * 16, Math.random(), 0, 7); x.fill(); }
    x.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 24; i++) { x.beginPath(); x.ellipse(Math.random() * 256, Math.random() * 128, 8 + Math.random() * 24, 2 + Math.random() * 5, 0, 0, 7); x.fill(); }
    const earth = new THREE.Mesh(new THREE.SphereGeometry(14, 32, 16), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), fog: false })); earth.position.set(70, 55, -120); g.add(earth); this.earth = earth;
    const halo = new THREE.Mesh(new THREE.SphereGeometry(15.5, 32, 16), new THREE.MeshBasicMaterial({ color: '#7fc0ff', transparent: true, opacity: 0.25, side: THREE.BackSide, fog: false })); halo.position.copy(earth.position); g.add(halo);
    // lander and moon base site
    const lander = new THREE.Group(); lander.position.set(0, moonH(0, 0), 4);
    lander.add(new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.1, 1.3, 8), M('#e8e8e8', { m: 0.4, r: 0.4 }))); lander.children[0].position.y = 1.4;
    lander.add(Object.assign(new THREE.Mesh(new THREE.ConeGeometry(0.8, 0.9, 8), M('#f2f2f2', { m: 0.3 })), {})); lander.children[1].position.y = 2.5;
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.78, leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 5), M('#c9953c', { m: 0.7 })); leg.position.set(Math.cos(a) * 1, 0.55, Math.sin(a) * 1); leg.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); lander.add(leg); }
    g.add(lander); this.lander = lander;
    this.baseG = new THREE.Group(); this.baseG.position.set(8, moonH(8, -6), -6); g.add(this.baseG); this.drawBase();
    for (let i = 0; i < 26; i++) { const a = i * 2.39, r = 6 + (i * 3.7) % (MR - 8), px = Math.cos(a) * r, pz = Math.sin(a) * r;
      const n = new THREE.Mesh(jitter(new THREE.DodecahedronGeometry(0.4 + (i % 3) * 0.12, 0), 0.12), M('#c8c8cc')); n.position.set(px, moonH(px, pz) + 0.25, pz); n.castShadow = true; g.add(n);
      this.nodes.push({ place: 'moon', obj: n, x: MOON.x + px, z: MOON.z + pz, item: 'mondstein', amount: 3, regrow: 0, name: 'Mondgestein' }); }
    g.traverse(o => { if (o.isMesh && o.material.fog !== false) o.castShadow = true; }); this.scene.add(g);
  }
  drawBase() {
    this.baseG.clear(); const st = this.base.stage, w = M('#eef0f2', { m: 0.3, r: 0.4 }), gl = M('#9fd8ff', { e: '#2a6a9a', ei: 0.6, r: 0.1 });
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.2, 0.15, 16), M('#7a7a80')); pad.position.y = 0.07; this.baseG.add(pad);
    if (st >= 1) { const hab = new THREE.Mesh(new THREE.SphereGeometry(1.4, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), w); hab.position.set(-1, 0.15, 0); this.baseG.add(hab);
      const win = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.08, 6, 20).rotateX(Math.PI / 2), gl); win.position.set(-1, 0.6, 0); this.baseG.add(win); }
    if (st >= 2) { const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 2.2, 10).rotateZ(Math.PI / 2), w); tube.position.set(1, 0.55, 0); this.baseG.add(tube);
      const g2 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 1.6), w); g2.position.set(2.2, 0.7, 0); this.baseG.add(g2); }
    if (st >= 3) { for (let i = 0; i < 3; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.8), M('#2a3a6a', { m: 0.6, r: 0.2 })); sp.position.set(2.2, 1.6 + i * 0.02, -1.5 + i * 1.5); sp.rotation.x = -0.4; this.baseG.add(sp); }
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 5), M('#cccccc', { m: 0.8 })); ant.position.set(-1, 2.6, 0); this.baseG.add(ant);
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.4), M('#d52b1e', { side: THREE.DoubleSide })); flag.position.set(-0.68, 3.5, 0); this.baseG.add(flag); }
    this.baseG.traverse(o => { if (o.isMesh) o.castShadow = true; });
  }
  get gravity() { return this.kind === 'moon' ? 2.7 : 16; }
  ground(x, z) { if (this.kind === 'cave') return CAVE.y; return MOON.y + moonH(x - MOON.x, z - MOON.z); }
  camOk(x, z) { return this.kind !== 'cave' || this.walk(x - CAVE.x, z - CAVE.z, 1.6); }
  blocked(x, z) { if (this.kind === 'cave') return !this.walk(x - CAVE.x, z - CAVE.z, 0.5); return Math.hypot(x - MOON.x, z - MOON.z) > MR - 1; }
  enter(kind, player) {
    this.kind = kind; this.cave.visible = kind === 'cave'; this.moon.visible = kind === 'moon';
    const c = kind === 'cave' ? CAVE : MOON, e = CAVE_EXITS[this.door || 0], ch = CHAMBERS[e.ch];
    if (kind === 'cave') player.pos.set(c.x + ch.x + e.dx * (ch.r - 2.5), 0, c.z + ch.z + e.dz * (ch.r - 2.5)); else player.pos.set(c.x, 0, c.z + 7); player.pos.y = this.ground(player.pos.x, player.pos.z);
  }
  leave(player) {
    const was = this.kind; this.kind = null; this.cave.visible = this.moon.visible = false;
    if (was === 'cave') { const d = CAVE_DOORS[this.door || 0]; player.pos.set(d.x + 2, 0, d.z + 2); }
    else { player.pos.set(2, 0, 7); }
    player.pos.y = this.height(player.pos.x, player.pos.z);
  }
  // nearest thing to use; returns { txt, kind, node? }
  target(pos, state) {
    if (!this.kind) { const i = CAVE_DOORS.findIndex(d => Math.hypot(pos.x - d.x, pos.z - d.z) < 3); return i >= 0 ? { txt: 'Tunnelsystem betreten', kind: 'enterCave', door: i } : null; }
    if (this.kind === 'cave') for (const e of CAVE_EXITS) { const c = CHAMBERS[e.ch]; if (Math.hypot(pos.x - CAVE.x - c.x - e.dx * (c.r - 1), pos.z - CAVE.z - c.z - e.dz * (c.r - 1)) < 2.6) return { txt: e.door ? 'Ausgang zum Hochland im Osten' : 'Ausgang zum Berg', kind: 'leave', door: e.door }; }
    if (this.kind === 'moon') {
      if (Math.hypot(pos.x - MOON.x, pos.z - (MOON.z + 4)) < 2.6) return { txt: 'Mit der Landefähre zurück zur Erde', kind: 'leave' };
      const bp = this.baseG.getWorldPosition(new THREE.Vector3());
      if (Math.hypot(pos.x - bp.x, pos.z - bp.z) < 3.6 && this.base.stage < 3) return { txt: `Mondbasis bauen (Stufe ${this.base.stage + 1}/3): Mondgestein ${this.base.mondstein}/20, Chips ${this.base.chip}/${3 * (this.base.stage + 1)}, Eisen ${this.base.eisen}/10`, kind: 'base' };
      if (Math.hypot(pos.x - bp.x, pos.z - bp.z) < 3.6) return { txt: 'Mondbasis: fertig! Willkommen im All', kind: 'none' };
    }
    let best = null, bd = 1.8;
    for (const n of this.nodes) { if (n.place !== this.kind || n.amount <= 0) continue; const d = Math.hypot(n.x - pos.x, n.z - pos.z); if (d < bd) { bd = d; best = n; } }
    return best ? { txt: `${best.name} abbauen`, kind: 'node', node: best } : null;
  }
  // deliver to the moon base; take(k, n) removes from inventory and returns how many were taken
  build(take) {
    const B = this.base, needChip = 3 * (B.stage + 1);
    B.mondstein += take('mondstein', 20 - B.mondstein); B.chip += take('chip', needChip - B.chip); B.eisen += take('eisen', 10 - B.eisen);
    if (B.mondstein >= 20 && B.chip >= needChip && B.eisen >= 10) { B.stage++; B.mondstein = B.chip = B.eisen = 0; this.drawBase(); return 'stage'; }
    return 'put';
  }
  update(dt, t, camera) {
    if (!this.kind) for (const f of this.doorFires) f.update(dt, t, camera);
    for (const n of this.nodes) if (n.amount <= 0) { n.regrow -= dt; if (n.regrow <= 0) { n.amount = 3; n.obj.visible = true; } }
    if (this.kind === 'cave') { const c = camera.position; for (const f of this.torches) { const near = Math.hypot(f.x - c.x, f.z - c.z) < 22; f.fire.group.visible = near; if (near) f.fire.update(dt, t, camera); }
      if (Math.random() < dt * 0.4) this.sound.splash?.(CAVE.x + 24, 0, CAVE.z + 8, 0.15); }
    if (this.kind === 'moon') this.earth.rotation.y += dt * 0.02;
  }
}
