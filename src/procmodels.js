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

export function buildProcModels(TPL) {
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
  TPL.feld = feld();
  TPL.fischerei = fischerei();
  TPL.sternwarte = sternwarte();
  for (const k of ['sandhaufen', 'item_sand', 'item_nahrung', 'sandgrube', 'feld', 'fischerei', 'sternwarte'])
    TPL[k].traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
}
