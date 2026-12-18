import * as THREE from 'three';

// Models for the Bronze Age built in code (same low-poly look as the Blender assets), plus tinted variants of loaded models.
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.85, metalness: o.m ?? 0, flatShading: true, emissive: o.e || '#000000', emissiveIntensity: o.ei ?? 1, transparent: !!o.t, opacity: o.t ?? 1 });
const mesh = (geo, mat, x = 0, y = 0, z = 0, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; return m; };
const box = (w, h, d, mat, x, y, z, ry) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, ry);
const cyl = (rt, rb, h, mat, x, y, z, seg = 7) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z);
const jitter = (geo, a) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + (Math.random() - .5) * a, p.getY(i) + (Math.random() - .5) * a, p.getZ(i) + (Math.random() - .5) * a); geo.computeVertexNormals(); return geo; };

const wood = M('#9b6a3d'), woodD = M('#6e4a2b'), woodL = M('#c49a66'), stone = M('#9a948a'), stoneD = M('#7a756d'), sand = M('#e3cf9a'), sandD = M('#cdb57d'),
  soil = M('#6b4a2e'), soilD = M('#553a24'), straw = M('#e2c16a'), rope = M('#c8b48a'), bronze = M('#c9953c', { r: 0.35, m: 0.75 }), copper = M('#c87a4a', { r: 0.4, m: 0.6 }),
  glass = M('#bfe8f5', { r: 0.1, m: 0.1, t: 0.6 }), cloth = M('#e9e2d0'), dark = M('#2a2522'), fish = M('#9fb4c4', { r: 0.4, m: 0.3 }), green = M('#6f9a42');

export function tinted(src, color, k = 0.6, extra = {}) {
  const o = src.clone(true), c = new THREE.Color(color);
  o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); if (!m.material.emissive || m.material.emissive.getHex() === 0) m.material.color.lerp(c, k); Object.assign(m.material, extra); } });
  return o;
}

function sandhaufen() {
  const g = new THREE.Group();
  g.add(mesh(jitter(new THREE.ConeGeometry(0.55, 0.38, 9, 2), 0.05), sand, 0, 0.17, 0));
  g.add(mesh(jitter(new THREE.ConeGeometry(0.32, 0.22, 7, 1), 0.04), sandD, 0.3, 0.1, 0.2));
  for (let i = 0; i < 3; i++) g.add(mesh(new THREE.SphereGeometry(0.04, 5, 3).scale(1, 0.4, 1), M(['#f4e6d0', '#e8b4a0', '#d9d0c0'][i]), Math.cos(i * 2) * 0.45, 0.03, Math.sin(i * 2) * 0.45));
  return g;
}
function itemSand() { const g = new THREE.Group(); g.add(mesh(jitter(new THREE.ConeGeometry(0.2, 0.16, 8, 1), 0.02), sand, 0, 0.08, 0)); return g; }
function itemNahrung() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.SphereGeometry(0.16, 8, 5).scale(1.5, 0.75, 1), M('#c98a3e'), 0, 0.11, 0));
  for (let i = -1; i <= 1; i++) g.add(box(0.03, 0.02, 0.18, M('#e8c27a'), i * 0.09, 0.22, 0));
  g.add(mesh(new THREE.SphereGeometry(0.07, 6, 4).scale(2, 0.8, 1), fish, 0.05, 0.05, 0.18));
  return g;
}
function sandgrube() {
  const g = new THREE.Group();
  g.add(mesh(jitter(new THREE.CylinderGeometry(0.75, 0.55, 0.12, 10), 0.04), sandD, 0, 0.0, 0));
  g.add(mesh(jitter(new THREE.ConeGeometry(0.5, 0.45, 8), 0.06), sand, -0.45, 0.22, 0.45));
  // sieve on a wooden frame
  for (const [x, z] of [[0.35, -0.55], [0.85, -0.55], [0.35, -0.05], [0.85, -0.05]]) g.add(cyl(0.035, 0.035, 0.7, wood, x, 0.35, z));
  g.add(box(0.6, 0.04, 0.6, M('#b9a27a'), 0.6, 0.62, -0.3)); g.add(box(0.64, 0.08, 0.06, woodD, 0.6, 0.66, -0.6)); g.add(box(0.64, 0.08, 0.06, woodD, 0.6, 0.66, 0));
  // wheelbarrow + shovel
  const wb = new THREE.Group(); wb.position.set(-0.4, 0, -0.5); wb.rotation.y = 0.5;
  wb.add(box(0.45, 0.18, 0.32, woodD, 0, 0.25, 0)); wb.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 8).rotateX(Math.PI / 2), dark, 0.25, 0.1, 0));
  wb.add(box(0.5, 0.03, 0.03, wood, -0.35, 0.22, 0.12)); wb.add(box(0.5, 0.03, 0.03, wood, -0.35, 0.22, -0.12)); wb.add(mesh(jitter(new THREE.ConeGeometry(0.18, 0.1, 6), 0.02), sand, 0, 0.38, 0));
  g.add(wb);
  const sh = new THREE.Group(); sh.position.set(0.1, 0.05, 0.6); sh.rotation.set(0.3, 0, 0.9); sh.add(cyl(0.02, 0.02, 0.8, wood, 0, 0.4, 0)); sh.add(box(0.16, 0.2, 0.02, M('#7a7470', { m: 0.5 }), 0, 0, 0)); g.add(sh);
  g.add(box(0.06, 0.6, 0.06, wood, -0.85, 0.3, 0.85)); g.add(box(0.4, 0.22, 0.03, woodL, -0.85, 0.62, 0.85));
  return g;
}
function feld() {
  const g = new THREE.Group();
  g.add(box(1.9, 0.06, 1.9, soil, 0, 0.02, 0));
  for (let i = 0; i < 6; i++) g.add(box(1.8, 0.05, 0.12, soilD, 0, 0.07, -0.78 + i * 0.31));
  const wheat = new THREE.Group(); wheat.name = 'feld_weizen';
  const stalk = new THREE.BoxGeometry(0.025, 0.5, 0.025).translate(0, 0.25, 0), ear = new THREE.BoxGeometry(0.05, 0.12, 0.05).translate(0, 0.52, 0);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 12; j++) { const x = -0.82 + j * 0.15 + (Math.random() - .5) * 0.05, z = -0.78 + i * 0.31 + (Math.random() - .5) * 0.06;
    const s = new THREE.Group(); s.position.set(x, 0.08, z); s.rotation.set((Math.random() - .5) * 0.2, Math.random() * 3, (Math.random() - .5) * 0.2);
    s.add(new THREE.Mesh(stalk, green)); s.add(new THREE.Mesh(ear, straw)); s.scale.setScalar(0.8 + Math.random() * 0.4); wheat.add(s); }
  g.add(wheat);
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, x = Math.sign(Math.cos(a)) * Math.min(1, Math.abs(Math.cos(a)) * 1.5) * 0.98, z = Math.sign(Math.sin(a)) * Math.min(1, Math.abs(Math.sin(a)) * 1.5) * 0.98;
    g.add(box(0.06, 0.4, 0.06, woodD, x, 0.2, z)); }
  for (const [x, z, ry] of [[0, -0.98, 0], [0, 0.98, 0], [-0.98, 0, Math.PI / 2], [0.98, 0, Math.PI / 2]]) g.add(box(1.96, 0.04, 0.04, wood, x, 0.3, z, ry));
  // scarecrow
  const sc = new THREE.Group(); sc.position.set(0.6, 0, 0.55);
  sc.add(cyl(0.025, 0.025, 1.1, wood, 0, 0.55, 0)); sc.add(box(0.6, 0.03, 0.03, wood, 0, 0.85, 0)); sc.add(box(0.26, 0.3, 0.14, M('#7a8fb0'), 0, 0.8, 0));
  sc.add(mesh(new THREE.SphereGeometry(0.1, 6, 4), straw, 0, 1.08, 0)); sc.add(mesh(new THREE.ConeGeometry(0.17, 0.12, 7), M('#8a6a3a'), 0, 1.18, 0));
  g.add(sc);
  return g;
}
function fischerei() {
  const g = new THREE.Group();
  for (let i = 0; i < 8; i++) g.add(box(0.22, 0.05, 1.3, i % 2 ? wood : woodL, -0.8 + i * 0.23, 0.42, 0.1));
  for (const [x, z] of [[-0.85, -0.5], [-0.85, 0.7], [0.85, -0.5], [0.85, 0.7], [0, 0.7], [0, -0.5]]) g.add(cyl(0.05, 0.06, 1.2, woodD, x, -0.15, z));
  // small hut
  g.add(box(0.7, 0.55, 0.5, wood, -0.5, 0.72, -0.35)); g.add(mesh(new THREE.ConeGeometry(0.6, 0.35, 4).rotateY(Math.PI / 4).scale(1, 1, 0.8), straw, -0.5, 1.17, -0.35));
  // fishing rod, net, barrel with fish
  const rod = new THREE.Group(); rod.name = 'fischerei_rute'; rod.position.set(0.5, 0.45, 0.6);
  rod.add(mesh(new THREE.CylinderGeometry(0.012, 0.02, 1.4, 5).translate(0, 0.7, 0).rotateX(0.9), woodD, 0, 0, 0));
  const line = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 1.2, 3).translate(0, -0.6, 0), M('#f0f0f0')); line.position.set(0, 0.9, 1.1); rod.add(line);
  const bob = mesh(new THREE.SphereGeometry(0.04, 6, 4), M('#e8463a'), 0, -1.17, 0); bob.name = 'fischerei_pose'; line.add(bob);
  g.add(rod);
  g.add(cyl(0.16, 0.14, 0.32, woodD, 0.55, 0.6, -0.4, 9)); for (let i = 0; i < 3; i++) g.add(mesh(new THREE.SphereGeometry(0.05, 6, 4).scale(2.2, 0.8, 1), fish, 0.5 + i * 0.05, 0.78, -0.42 + i * 0.03));
  const net = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.4, 4, 3), M('#c8b48a', { t: 0.75 })); net.position.set(-0.2, 0.75, -0.6); net.material.side = THREE.DoubleSide; g.add(net);
  return g;
}
function sternwarte() {
  const g = new THREE.Group();
  g.add(mesh(jitter(new THREE.CylinderGeometry(1.25, 1.35, 0.3, 14), 0.03), stoneD, 0, 0.15, 0));
  g.add(mesh(new THREE.CylinderGeometry(1.0, 1.05, 1.6, 14), stone, 0, 1.05, 0));
  for (let i = 0; i < 4; i++) g.add(box(2.06, 0.06, 0.06, stoneD, 0, 0.45 + i * 0.4, 0, i * 0.4));
  g.add(box(0.45, 0.8, 0.08, woodD, 0, 0.65, 1.02));
  const dome = new THREE.Group(); dome.name = 'sternwarte_kuppel'; dome.position.y = 1.85;
  dome.add(mesh(new THREE.SphereGeometry(1.05, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), copper, 0, 0, 0));
  dome.add(box(0.3, 0.9, 1.15, dark, 0, 0.45, 0.5));
  const tube = new THREE.Group(); tube.position.set(0, 0.3, 0.2); tube.rotation.x = -0.75;
  tube.add(mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.6, 10).rotateX(Math.PI / 2), bronze, 0, 0, 0.6));
  const lens = mesh(new THREE.CircleGeometry(0.12, 10), M('#a8e4ff', { e: '#3a7a9a', ei: 0.6, r: 0.05 }), 0, 0, 1.41); tube.add(lens);
  dome.add(tube); g.add(dome);
  for (let i = 0; i < 3; i++) g.add(box(0.5, 0.12, 0.3, stoneD, 0, 0.06 + i * 0.0, 1.3 + i * 0.0));
  return g;
}


function tunnelM() {
  const g = new THREE.Group();
  g.add(box(1, 0.08, 0.7, stoneD, 0, 0.04, 0));
  const arch = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.1, 6, 10, Math.PI).rotateY(Math.PI / 2), stone); arch.position.set(-0.3, 0.08, 0); g.add(arch);
  g.add(box(0.5, 0.06, 0.5, dark, -0.2, 0.09, 0));
  g.add(box(0.55, 0.05, 0.42, M('#7a5a3a'), 0.22, 0.12, 0));
  g.add(mesh(jitter(new THREE.SphereGeometry(0.3, 6, 4).scale(1, 0.5, 1.2), 0.04), M('#6b8a42'), -0.35, 0.3, 0));
  return g;
}
function stall() {
  const g = new THREE.Group();
  g.add(box(1.9, 0.04, 1.9, M('#8a7a4a'), 0, 0.02, 0));
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.add(box(0.06, 0.45, 0.06, woodD, Math.cos(a) * 0.92, 0.22, Math.sin(a) * 0.92)); }
  for (const r of [0.2, 0.38]) g.add(mesh(new THREE.TorusGeometry(0.92, 0.02, 4, 24).rotateX(Math.PI / 2), wood, 0, r, 0));
  g.add(box(0.7, 0.5, 0.6, wood, -0.45, 0.25, -0.45)); g.add(mesh(new THREE.ConeGeometry(0.6, 0.35, 4).rotateY(Math.PI / 4), straw, -0.45, 0.67, -0.45));
  g.add(box(0.5, 0.12, 0.25, woodD, 0.4, 0.06, -0.5)); g.add(box(0.44, 0.06, 0.2, straw, 0.4, 0.13, -0.5));
  const goat = (x, z, ry, n) => { const q = new THREE.Group(); q.name = n; q.position.set(x, 0, z); q.rotation.y = ry; const fur = M(n === 'ziege_a' ? '#f0ece4' : '#8a6a4a');
    q.add(mesh(new THREE.SphereGeometry(0.14, 7, 5).scale(1.6, 1, 1), fur, 0, 0.3, 0)); q.add(mesh(new THREE.SphereGeometry(0.08, 6, 4), fur, 0.24, 0.42, 0));
    q.add(mesh(new THREE.ConeGeometry(0.02, 0.1, 4), M('#4a4040'), 0.22, 0.52, 0.03)); q.add(mesh(new THREE.ConeGeometry(0.02, 0.1, 4), M('#4a4040'), 0.22, 0.52, -0.03));
    for (const [lx, lz] of [[0.12, 0.06], [0.12, -0.06], [-0.12, 0.06], [-0.12, -0.06]]) q.add(box(0.03, 0.22, 0.03, M('#4a4040'), lx, 0.11, lz)); g.add(q); };
  goat(0.3, 0.3, 0.6, 'ziege_a'); goat(-0.2, 0.45, 2.2, 'ziege_b');
  return g;
}
function brunnen() {
  const g = new THREE.Group();
  g.add(mesh(jitter(new THREE.CylinderGeometry(0.36, 0.4, 0.4, 10, 1, true), 0.02), stone, 0, 0.2, 0)); g.children[0].material.side = THREE.DoubleSide;
  g.add(mesh(new THREE.CircleGeometry(0.33, 10).rotateX(-Math.PI / 2), M('#4a8ab0', { r: 0.1, m: 0.2 }), 0, 0.3, 0));
  for (const x of [-0.32, 0.32]) g.add(box(0.05, 0.7, 0.05, woodD, x, 0.6, 0));
  g.add(mesh(new THREE.ConeGeometry(0.5, 0.3, 4).rotateY(Math.PI / 4), M('#8a4a2a'), 0, 1.05, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.66, 6).rotateZ(Math.PI / 2), wood, 0, 0.82, 0)); g.add(cyl(0.07, 0.06, 0.12, woodD, 0, 0.6, 0));
  return g;
}
function markt() {
  const g = new THREE.Group();
  g.add(box(1.4, 0.5, 0.6, wood, 0, 0.25, 0.2)); g.add(box(1.5, 0.05, 0.7, woodL, 0, 0.52, 0.2));
  for (const x of [-0.7, 0.7]) for (const z of [-0.2, 0.55]) g.add(box(0.05, 1.3, 0.05, woodD, x, 0.65, z));
  const aw = new THREE.Group(); aw.position.set(0, 1.3, 0.18); aw.rotation.x = 0.25; g.add(aw);
  for (let i = 0; i < 6; i++) aw.add(box(0.26, 0.03, 0.95, M(i % 2 ? '#e8463a' : '#f4ebe0'), -0.65 + i * 0.26, 0, 0));
  [['#e8b04a', -0.45], ['#c87a4a', -0.1], ['#7fb04a', 0.25], ['#9fd8e8', 0.55]].forEach(([c, x]) => g.add(mesh(new THREE.SphereGeometry(0.09, 6, 4), M(c), x, 0.6, 0.15)));
  g.add(cyl(0.16, 0.14, 0.35, woodD, -0.8, 0.18, -0.6, 8)); g.add(cyl(0.16, 0.14, 0.35, woodD, -0.4, 0.18, -0.75, 8));
  return g;
}
function schule() {
  const g = new THREE.Group();
  g.add(box(1.7, 1.0, 1.2, M('#d9c8a8'), 0, 0.5, 0)); g.add(mesh(new THREE.ConeGeometry(1.3, 0.7, 4).rotateY(Math.PI / 4).scale(1, 1, 0.75), M('#8a3a2a'), 0, 1.35, 0));
  g.add(box(0.3, 0.6, 0.05, woodD, 0, 0.3, 0.61));
  for (const x of [-0.55, 0.55]) g.add(box(0.3, 0.3, 0.05, M('#bfe8f5', { r: 0.1 }), x, 0.6, 0.61));
  const tower = new THREE.Group(); tower.position.set(0, 1.75, 0); g.add(tower);
  tower.add(box(0.3, 0.35, 0.3, M('#d9c8a8'), 0, 0, 0)); tower.add(mesh(new THREE.ConeGeometry(0.26, 0.3, 4).rotateY(Math.PI / 4), M('#8a3a2a'), 0, 0.32, 0));
  const bell = mesh(new THREE.CylinderGeometry(0.04, 0.09, 0.12, 8), bronze, 0, -0.02, 0); bell.name = 'schule_glocke'; tower.add(bell);
  g.add(box(0.5, 0.35, 0.04, M('#2a4a3a'), -1.05, 0.6, 0.2));
  return g;
}
function lampe() {
  const g = new THREE.Group();
  g.add(cyl(0.05, 0.08, 1.9, M('#3a3a40', { m: 0.6, r: 0.4 }), 0, 0.95, 0));
  g.add(box(0.45, 0.04, 0.04, M('#3a3a40', { m: 0.6 }), 0.2, 1.85, 0));
  const bulb = mesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshStandardMaterial({ color: '#fff4d0', emissive: '#ffcc66', emissiveIntensity: 0 }), 0.4, 1.74, 0); bulb.name = 'lampe_licht'; g.add(bulb);
  g.add(mesh(new THREE.ConeGeometry(0.14, 0.12, 8, 1, true), M('#3a3a40', { m: 0.6 }), 0.4, 1.83, 0));
  return g;
}
function chipfabrik() {
  const g = new THREE.Group();
  g.add(box(1.8, 0.9, 1.6, M('#c8ccd2', { m: 0.3, r: 0.4 }), 0, 0.45, 0)); g.add(box(1.85, 0.12, 1.65, M('#3a3a40'), 0, 0.96, 0));
  for (let i = 0; i < 4; i++) g.add(box(0.3, 0.2, 0.02, M('#5fe0ff', { e: '#2a8aaa', ei: 0.6 }), -0.6 + i * 0.4, 0.6, 0.81));
  g.add(box(0.5, 0.5, 0.06, M('#3fb87a', { e: '#1a5a3a', ei: 0.5 }), 0.5, 1.3, 0)); g.add(cyl(0.12, 0.14, 0.7, M('#8a8a90', { m: 0.6 }), -0.6, 1.3, -0.4));
  return g;
}
const itemGold = () => { const g = new THREE.Group(); g.add(mesh(new THREE.BoxGeometry(0.28, 0.12, 0.14).translate(0, 0.06, 0), M('#f0c040', { m: 0.95, r: 0.2 }))); return g; };
const itemKristall = () => { const g = new THREE.Group(); g.add(mesh(new THREE.OctahedronGeometry(0.15).scale(0.7, 1.3, 0.7).translate(0, 0.18, 0), M('#b48cff', { e: '#5a2a9a', ei: 0.6, r: 0.1, m: 0.2 }))); return g; };
const itemMond = () => { const g = new THREE.Group(); g.add(mesh(jitter(new THREE.DodecahedronGeometry(0.14, 0), 0.03).translate(0, 0.12, 0), M('#c8c8cc'))); return g; };

export function buildProcModels(TPL) {
  wood.name='wood';woodD.name='wood_dark';woodL.name='wood_light';stone.name='stone';stoneD.name='stone_dark';cloth.name='cloth';straw.name='thatch';
  Object.assign(TPL,{steg:deckModel(),grillstelle:grillModel(),spielrutsche:playgroundSlide(),trampolin:trampoline(),item_fleisch:meat("#ba655a"),item_braten:meat("#92502c"),item_fell:hide()});
  TPL.sandhaufen = sandhaufen();
  TPL.item_sand = itemSand();
  TPL.item_nahrung = itemNahrung();
  TPL.item_zinn = tinted(TPL.item_erz, '#8fa3bd', 0.75, { metalness: 0.4, roughness: 0.4 });
  TPL.item_bronze = tinted(TPL.item_eisen, '#c9953c', 0.85, { metalness: 0.8, roughness: 0.3 });
  TPL.zinnerz = tinted(TPL.eisenerz, '#9fb2c8', 0.6, { metalness: 0.3 });
  TPL.sandgrube = sandgrube();
  TPL.glasofen = tinted(TPL.lehmofen, '#9ec4cc', 0.35);
  TPL.zinnmine = tinted(TPL.erzmine, '#8fa3bd', 0.35);
  TPL.bronzeofen = TPL.hochofen;
  TPL.bronzeband = tinted(TPL.eisenband, '#c9953c', 0.7, { metalness: 0.7, roughness: 0.35 });
  TPL.item_eisenerz = tinted(TPL.item_erz, '#7a3a2a', 0.8, { roughness: 0.6 });
  TPL.magnetit = tinted(TPL.eisenerz, '#5a3028', 0.7, { metalness: 0.35, roughness: 0.5 });
  TPL.eisenmine = tinted(TPL.erzmine, '#7a4a3a', 0.35);
  TPL.eisenhuette = tinted(TPL.hochofen, '#5a5a60', 0.45);
  TPL.tunnel = tunnelM(); TPL.stall = stall(); TPL.brunnen = brunnen(); TPL.markt = markt(); TPL.schule = schule(); TPL.lampe = lampe(); TPL.chipfabrik = chipfabrik();
  TPL.item_gold = itemGold(); TPL.item_kristall = itemKristall(); TPL.item_mondstein = itemMond();
  for (const k of ['tunnel', 'stall', 'brunnen', 'markt', 'schule', 'lampe', 'chipfabrik', 'item_gold', 'item_kristall', 'item_mondstein']) TPL[k].traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  TPL.feld = feld();
  TPL.fischerei = fischerei();
  TPL.sternwarte = sternwarte();
  for (const k of ['sandhaufen', 'item_sand', 'item_nahrung', 'sandgrube', 'feld', 'fischerei', 'sternwarte'])
    TPL[k].traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
}

// New low-poly structures, with individual boards, braces, bolts and material variations.
const rust = M('#b76b41', {m:.55,r:.5}), iron = M('#384a51',{m:.65,r:.4}), teal = M('#488f8c'), pale = M('#edc594');
function deckModel() {
  const g=new THREE.Group();
  for(let i=0;i<6;i++) g.add(box(.152,.12,.99,[wood,woodL,woodD][i%3],-.416+i*.166,.08,0));
  for(const x of [-.36,.36]) for(const z of [-.36,.36]) {
    g.add(cyl(.055,.075,2.15,woodD,x,-.97,z,6));
    g.add(cyl(.075,.075,.07,iron,x,.17,z,7));
  }
  for(const z of [-.35,.35]) g.add(box(.96,.12,.12,woodD,0,-.05,z));
  return g;
}
function grillModel() {
  const g=new THREE.Group();
  for(let i=0;i<11;i++){const a=i/11*Math.PI*2;g.add(mesh(jitter(new THREE.DodecahedronGeometry(.135),.02), i%2?stone:stoneD,Math.sin(a)*.32,.12,Math.cos(a)*.32));}
  g.add(cyl(.29,.33,.09,M('#432d25'),0,.06,0,12));
  for(let i=0;i<8;i++){const a=i*2.4;g.add(mesh(new THREE.DodecahedronGeometry(.075),M(i%2?'#ec7d32':'#702b17',{e:'#da4a18',ei:.4}),Math.sin(a)*.22,.11,Math.cos(a)*.22));}
  for(const x of [-.39,.39]) {g.add(cyl(.035,.05,.62,woodD,x,.31,0));g.add(box(.08,.08,.19,iron,x,.59,0));}
  const spit=new THREE.Group();spit.name='grill_spit';spit.position.y=.58;
  spit.add(mesh(new THREE.CylinderGeometry(.025,.025,.96,8).rotateZ(Math.PI/2),iron));
  spit.add(mesh(new THREE.SphereGeometry(.17,9,6).scale(1.7,.75,1),M('#9b4d2c',{r:.85})));
  for(const x of [-.14,0,.14])spit.add(box(.027,.27,.03,M('#d99754'),x,0,.035));
  spit.add(box(.05,.22,.04,woodL,.53,.09,0));g.add(spit);return g;
}
function playgroundSlide(){
  const g=new THREE.Group(), rail=M('#b8c3c5',{r:.38,m:.5});
  for(const z of [-.43,.43]){
    for(const x of [-1.15,-.75])g.add(box(.12,2.2,.12,woodD,x,1.1,z));
    g.add(box(.12,.74,.12,woodD,.95,.37,z));
    const ladder=box(.07,2.4,.07,iron,-1.37,1.04,z);ladder.rotation.z=-.15;g.add(ladder);
    const r=box(2.65,.13,.09,teal,.1,1.24,z);r.rotation.z=-.69;g.add(r);
    g.add(box(.76,.1,.1,woodL,-.98,2.08,z));
  }
  for(let i=0;i<8;i++)g.add(box(.1,.065,.83,woodL,-1.5+i*.035,.24+i*.24,0));
  const ramp=box(2.63,.08,.82,rail,.1,1.24,0);ramp.rotation.z=-.69;g.add(ramp);
  g.add(box(.78,.12,.92,wood,-1.02,2.13,0));
  for(const z of [-.42,.42]){g.add(box(.08,.65,.08,woodD,-1.12,2.42,z));g.add(box(.78,.08,.08,teal,-1.03,2.72,z));}
  return g;
}
function trampoline(){
 const g=new THREE.Group();const mat=M('#233b43',{r:.95});
 g.add(cyl(.84,.84,.075,mat,0,.38,0,28));g.add(mesh(new THREE.TorusGeometry(.88,.09,8,32).rotateX(Math.PI/2),teal,0,.41,0));
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2;const x=Math.cos(a),z=Math.sin(a);
   g.add(cyl(.037,.05,.4,iron,x*.78,.2,z*.78,7));
   const spring=box(.22,.028,.036,rust,x*.78,.4,z*.78,-a);g.add(spring);
 }
 for(let i=0;i<3;i++) g.add(mesh(new THREE.TorusGeometry(.29+i*.18,.008,4,24).rotateX(Math.PI/2),M('#57747a'),0,.424,0));
 return g;
}
function meat(c){const g=new THREE.Group();g.add(mesh(new THREE.DodecahedronGeometry(.16).scale(1.5,.65,1),M(c),0,.11,0));g.add(cyl(.04,.04,.16,pale,.08,.1,.02,7));return g;}
function hide(){const g=new THREE.Group();const sh=new THREE.Shape();sh.moveTo(-.22,-.14);sh.lineTo(-.11,-.19);sh.lineTo(0,-.1);sh.lineTo(.19,-.18);sh.lineTo(.25,.06);sh.lineTo(.1,.17);sh.lineTo(-.14,.15);sh.closePath();g.add(mesh(new THREE.ShapeGeometry(sh).rotateX(-Math.PI/2),M('#b49067'),0,.07,0));return g;}
