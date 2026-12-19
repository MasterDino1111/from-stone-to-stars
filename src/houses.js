import * as T from 'three';
// Walk-in houses built as one piece, so they are always proportional and symmetrical:
// stone base, plank floor, timber-frame walls, evenly spaced windows, a centred door,
// a ceiling with beams and a real gable roof with overhang, ridge and chimney.
// Local layout: footprint s×s centred on 0, the door is on the +z side.

export const HOUSE_DEFS = {
  haus2: ['🏠', 'Kleines Haus', { holz: 14, stein: 6 }, '2×2 Felder. Fachwerkhaus mit Satteldach, Decke, Tür und Fenstern. Du kannst hineingehen.', { size: 2, walk: true, hollow: true, levels: 1, wallC: '#ead9b8', roofC: '#a5452f' }],
  haus3: ['🏡', 'Wohnhaus', { holz: 24, stein: 10, glas: 2 }, '3×3 Felder. Symmetrisches Wohnhaus mit Kamin, Fensterläden und Holzdecke. Begehbar.', { size: 3, walk: true, hollow: true, levels: 1, wallC: '#efe2c6', roofC: '#8f3b2b' }],
  haus4: ['🏘️', 'Grosses Haus', { holz: 36, stein: 16, glas: 4 }, '4×4 Felder. Grosses Bauernhaus mit breitem Dach, Kamin und sechs Fenstern. Begehbar.', { size: 4, walk: true, hollow: true, levels: 1, wallC: '#e6d4ae', roofC: '#6e4a3a' }],
  haus3o: ['🏢', 'Stadthaus', { holz: 40, stein: 14, glas: 4 }, '3×3 Felder, zwei Stockwerke. Erdgeschoss begehbar, oben Fenster rundum und ein steiles Dach.', { size: 3, walk: true, hollow: true, levels: 2, wallC: '#d9e0e6', roofC: '#4f5b66' }],
};

const H = 2.3, FLOOR = .22, WT = .16;            // storey height, floor top, wall thickness
const mats = new Map();
export const snowM = new T.MeshStandardMaterial({ color: '#f4f8fb', roughness: .9, flatShading: true });
const mat = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ color: c, flatShading: true, roughness: .8, ...o })); return mats.get(k); };
export const glassM = new T.MeshStandardMaterial({ color: '#9fd4e6', transparent: true, opacity: .35, roughness: .1, metalness: .2, emissive: '#ffb347', emissiveIntensity: 0 });
// windows glow warm at night (k = 0 by day … 1 at night)
export function setWindowGlow(k) { glassM.emissiveIntensity = k * 1.1; glassM.opacity = .35 + k * .45; }

// window and door positions along one wall, always symmetric around the middle
const LAYOUT = {
  2: { front: [], side: [0], back: [0] },
  3: { front: [-1, 1], side: [0], back: [-.85, .85] },
  4: { front: [-1.3, 1.3], side: [-.9, .9], back: [-1.3, 0, 1.3] },
};

export function buildHouse(g, d) {
  const s = d.size, half = s / 2, lv = d.levels || 1, top = FLOOR + H * lv;
  const add = (parent, c, x, y, z, w, h, dd, o = {}) => { const m = new T.Mesh(new T.BoxGeometry(w, h, dd), typeof c === 'string' ? mat(c) : c); m.position.set(x, y, z); if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; if (o.name) m.name = o.name; m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const b = (...a) => add(g, ...a);
  const stone = '#8d877d', stoneD = '#6f6a62', timber = '#5a3b2a', plank = '#b07a4a', plank2 = '#c08a58', shutter = d.levels > 1 ? '#3f6f8a' : '#4f7a4a';
  const upper = new T.Group(); upper.name = 'upper'; g.add(upper);
  const roof = new T.Group(); roof.name = 'roof'; g.add(roof);

  // stone base (reaches into the ground on slopes) and plank floor
  b(stone, 0, -.4, 0, s, 1.2, s);
  for (let i = 0; i < s * 4; i++) b(i % 2 ? plank : plank2, -half + .125 + i * .25, FLOOR - .03, 0, .245, .06, s - .1);
  b(stoneD, 0, FLOOR + .02, half - .02, .95, .04, .3); // door step

  // one wall: length L along local axis, centred at (cx, cz), facing 'ang'; openings: {c, w, y0, y1, kind}
  function wall(parent, y0, L, cx, cz, ang, openings, wallC) {
    const W = new T.Group(); W.position.set(cx, 0, cz); W.rotation.y = ang; parent.add(W);
    const edges = [-L / 2, L / 2]; for (const o of openings) edges.push(o.c - o.w / 2, o.c + o.w / 2); edges.sort((a, z) => a - z);
    for (let i = 0; i < edges.length - 1; i++) {
      const a = edges[i], e = edges[i + 1], w = e - a; if (w < .005) continue; const mid = (a + e) / 2;
      const o = openings.find(q => mid > q.c - q.w / 2 && mid < q.c + q.w / 2);
      if (!o) add(W, wallC, mid, y0 + H / 2, 0, w, H, WT);
      else { if (o.y0 > .01) add(W, wallC, mid, y0 + o.y0 / 2, 0, w, o.y0, WT); add(W, wallC, mid, y0 + (o.y1 + H) / 2, 0, w, H - o.y1, WT); }
    }
    // timber frame: sill, top beam, posts at the ends and between the tiles, a band under the windows
    add(W, timber, 0, y0 + .06, 0, L + .02, .12, WT + .04);
    add(W, timber, 0, y0 + H - .07, 0, L + .02, .14, WT + .04);
    for (let k = 0; k <= Math.round(L); k++) { const x = -L / 2 + k * (L / Math.round(L)); if (!openings.some(o => Math.abs(x - o.c) < o.w / 2 + .06)) add(W, timber, Math.max(-L / 2 + .06, Math.min(L / 2 - .06, x)), y0 + H / 2, 0, .12, H, WT + .05); }
    for (const o of openings) {
      if (o.kind === 'door') {
        add(W, timber, o.c - o.w / 2 - .05, y0 + o.y1 / 2, 0, .1, o.y1, WT + .06); add(W, timber, o.c + o.w / 2 + .05, y0 + o.y1 / 2, 0, .1, o.y1, WT + .06);
        add(W, timber, o.c, y0 + o.y1 + .06, 0, o.w + .2, .12, WT + .06);
        const leaf = new T.Group(); leaf.position.set(o.c - o.w / 2, y0, -WT / 2); leaf.rotation.y = 1.2; W.add(leaf);  // door stands open inwards
        for (let k = 0; k < 4; k++) add(leaf, k % 2 ? '#7a4a2a' : '#8a5530', o.w / 8 + k * o.w / 4, o.y1 / 2, 0, o.w / 4 - .01, o.y1 - .04, .07);
        add(leaf, '#e0a840', o.w - .12, o.y1 * .48, .06, .06, .06, .06);
      } else {
        const wy = y0 + (o.y0 + o.y1) / 2, wh = o.y1 - o.y0;
        add(W, timber, o.c, y0 + o.y0 - .04, WT / 2, o.w + .16, .08, .14);            // sill outside
        add(W, timber, o.c, y0 + o.y1 + .04, 0, o.w + .12, .08, WT + .05);
        for (const sx of [-1, 1]) add(W, timber, o.c + sx * (o.w / 2 + .03), wy, 0, .06, wh, WT + .05);
        add(W, timber, o.c, wy, 0, .04, wh, .05); add(W, timber, o.c, wy, 0, o.w, .04, .05); // window cross
        add(W, glassM, o.c, wy, 0, o.w, wh, .02, { name: 'glass' });
        for (const sx of [-1, 1]) { add(W, shutter, o.c + sx * (o.w / 2 + .2), wy, WT / 2 + .03, .3, wh + .04, .04); add(W, '#2e3a2e', o.c + sx * (o.w / 2 + .2), wy, WT / 2 + .055, .02, wh - .1, .01); }
        add(W, '#7a5a3a', o.c, y0 + o.y0 - .14, WT / 2 + .1, o.w, .12, .14);              // flower box
        for (let k = 0; k < 4; k++) add(W, k % 2 ? '#d84a6a' : '#f0d050', o.c - o.w / 2 + .1 + k * (o.w - .2) / 3, y0 + o.y0 - .04, WT / 2 + .1, .09, .09, .09);
      }
    }
    return W;
  }
  const L = LAYOUT[s], win = c => ({ c, w: .62, y0: .85, y1: 1.75, kind: 'win' }), inset = half - WT / 2;
  for (let level = 0; level < lv; level++) {
    const y0 = FLOOR + level * H, P = level ? upper : g, wc = d.wallC;
    const front = level ? [0, ...L.front].map(win) : [{ c: 0, w: .9, y0: 0, y1: 2.0, kind: 'door' }, ...L.front.map(win)];
    wall(P, y0, s, 0, inset, 0, front, wc);
    wall(P, y0, s, 0, -inset, Math.PI, L.back.map(win), wc);
    wall(P, y0, s - WT * 2, inset, 0, Math.PI / 2, L.side.map(win), wc);
    wall(P, y0, s - WT * 2, -inset, 0, -Math.PI / 2, L.side.map(win), wc);
    if (level) add(upper, timber, 0, y0 + .02, 0, s + .1, .1, s + .1);                  // band between the storeys
    // corner posts
    for (const x of [-1, 1]) for (const z of [-1, 1]) add(P, timber, x * (half - .06), y0 + H / 2, z * (half - .06), .16, H, .16);
  }
  if (lv > 1) {   // upper floor with a stairwell along the left wall, stairs going up towards the back
    const sx0 = -half + WT, sx1 = sx0 + .75, zb = half - .5, zt = -half + .5, n = 10;
    add(upper, plank, (sx1 + half - WT) / 2, FLOOR + H + .0, 0, half - WT - sx1, .14, s - WT * 2);
    add(upper, plank, (sx0 + sx1) / 2, FLOOR + H, (zt + (-half + WT)) / 2, .75, .14, zt + half - WT);
    for (let i = 0; i < n; i++) { const f = (i + 1) / n, z = zb - (zb - zt) * (i + .5) / n; add(g, i % 2 ? plank : plank2, (sx0 + sx1) / 2, FLOOR + f * H / 2, z, .72, f * H, (zb - zt) / n + .01); }
    for (let i = 0; i <= 4; i++) add(upper, timber, sx1 + .04, FLOOR + H + .45, zt + i * (zb - zt) / 4, .05, .9, .05);
    add(upper, timber, sx1 + .04, FLOOR + H + .9, (zt + zb) / 2, .07, .07, zb - zt + .05);
  }
  // ceiling: beams always visible, boards on top belong to the roof group (hidden while you are inside)
  const nb = Math.round(s / .6);
  for (let i = 0; i < nb; i++) b(timber, -half + (i + .5) * s / nb, top - .1, 0, .12, .16, s - .1);
  for (let i = 0; i < s * 4; i++) add(roof, i % 2 ? '#a06c40' : '#b47c4c', -half + .125 + i * .25, top + .02, 0, .245, .06, s - .05);
  // gable roof: ridge along x, slopes towards front and back, with overhang
  const pitch = lv > 1 ? .78 : .66, ov = .32, run = half + ov, rise = Math.tan(pitch) * half, slope = run / Math.cos(pitch), len = s + ov * 2;
  for (const sz of [-1, 1]) {
    const cz = sz * run / 2, cy = top + rise - Math.tan(pitch) * run / 2 + .06;
    add(roof, d.roofC, 0, cy, cz, len, .1, slope, { rx: sz * pitch });
    const sn = add(roof, snowM, 0, cy + Math.cos(pitch) * .1, cz + sz * Math.sin(pitch) * .1, len + .04, .07, slope + .02, { rx: sz * pitch, name: 'snow' }); sn.visible = false;
    const th = sz * pitch, rows = Math.round(slope / .22), dark = new T.Color(d.roofC).multiplyScalar(.8).getStyle();  // tile rows
    for (let r = 0; r < rows; r++) { const t = (r + .5) / rows - .5; add(roof, r % 2 ? d.roofC : dark, 0, cy - Math.sin(th) * t * slope + Math.cos(th) * .065, cz + Math.cos(th) * t * slope + Math.sin(th) * .065, len + .02, .035, .07, { rx: th }); }
    add(roof, timber, 0, top + .02, sz * (half + ov - .05), len, .08, .1);              // eaves board
  }
  add(roof, timber, 0, top + rise + .14, 0, len + .06, .14, .2);                       // ridge beam
  // gable triangles on both ends with a small round window
  const tri = new T.Shape(); tri.moveTo(-half, 0); tri.lineTo(half, 0); tri.lineTo(0, rise); tri.closePath();
  const triG = new T.ExtrudeGeometry(tri, { depth: WT, bevelEnabled: false });
  for (const sx of [-1, 1]) {
    const m = new T.Mesh(triG, mat(d.wallC)); m.rotation.y = Math.PI / 2; m.position.set(sx > 0 ? half - WT : -half, top, 0); m.castShadow = true; roof.add(m);
    if (s >= 3) { const r = new T.Mesh(new T.CylinderGeometry(.2, .2, WT + .04, 12), mat(timber)); r.rotation.z = Math.PI / 2; r.position.set(sx * (half - WT / 2), top + rise * .42, 0); roof.add(r);
      const gl = new T.Mesh(new T.CylinderGeometry(.15, .15, WT + .06, 12), glassM); gl.rotation.z = Math.PI / 2; gl.position.copy(r.position); gl.name = 'glass'; roof.add(gl); }
  }
  // chimney on the back slope
  if (s >= 3) {
    const cx = half * .45, cz = -half * .35, base = top + rise * (1 - Math.abs(cz) / half), hgt = rise * .55 + .8;
    add(roof, stone, cx, base + hgt / 2 - .3, cz, .42, hgt, .42); add(roof, stoneD, cx, base + hgt - .28, cz, .52, .1, .52);
  }
  // small canopy over the door on two brackets
  for (const sx of [-1, 1]) { add(roof, d.roofC, sx * .3, FLOOR + 2.32, half + .3, .66, .06, .62, { rz: -sx * .5 }); add(g, timber, sx * .52, FLOOR + 2.1, half + .2, .06, .06, .42, { rx: -.7 }); }
  // flower pots beside the door, a house number and a weather vane on the ridge
  for (const sx of [-1, 1]) { const p = new T.Mesh(new T.CylinderGeometry(.13, .09, .26, 8), mat('#b8603a')); p.position.set(sx * .68, FLOOR + .13, half + .25); p.castShadow = true; g.add(p);
    for (let k = 0; k < 5; k++) { const f = new T.Mesh(new T.IcosahedronGeometry(.08, 0), mat(k % 2 ? '#3f8a3a' : (sx > 0 ? '#e0485e' : '#f2d04a'))); f.position.set(sx * .68 + Math.cos(k * 1.3) * .07, FLOOR + .32 + (k % 2) * .06, half + .25 + Math.sin(k * 1.3) * .07); g.add(f); } }
  b('#2f5f7a', .62, FLOOR + 1.6, half + .01, .2, .16, .03); b('#f4f0ea', .62, FLOOR + 1.6, half + .025, .1, .08, .01);
  const vane = new T.Group(); vane.position.set(-half * .4, top + rise + .2, 0); roof.add(vane);
  add(vane, '#2a2a2a', 0, .3, 0, .03, .6, .03); add(vane, '#2a2a2a', 0, .45, 0, .34, .02, .02); add(vane, '#2a2a2a', 0, .45, 0, .02, .02, .34);
  add(vane, '#2a2a2a', .02, .72, 0, .26, .14, .02); add(vane, '#2a2a2a', .12, .82, 0, .07, .1, .02); add(vane, '#2a2a2a', -.13, .78, 0, .05, .16, .02);
  // stepping stones to the door
  for (let k = 0; k < 2; k++) b(k ? '#a8a296' : '#9a948a', 0, .02, half + .45 + k * .42, .5, .05, .34);
  // lamp over the door
  b('#2a2a2a', 0, FLOOR + 2.25, half + .12, .08, .08, .16); b('#ffd27a', 0, FLOOR + 2.16, half + .2, .12, .14, .12);
  // move wall pieces out of their helper groups so they can be merged into a few meshes
  g.updateMatrixWorld(true);
  const flat = grp => { for (const W of [...grp.children]) if (W.isGroup && !W.name) { for (const m of [...W.children]) { if (m.isGroup) for (const mm of [...m.children]) grp.attach(mm); else grp.attach(m); } grp.remove(W); } };
  flat(g); flat(upper);
  return g;
}

// floor height at (x, z) for someone at height y (two-storey houses have stairs and an upper floor)
export function houseGround(b, x, z, y) {
  if ((b.def.levels || 1) < 2) return b.y + FLOOR;
  const s = b.def.size, half = s / 2, a = -b.rot * Math.PI / 2, dx = x - (b.x + half), dz = z - (b.z + half);
  const lx = dx * Math.cos(a) - dz * Math.sin(a), lz = dx * Math.sin(a) + dz * Math.cos(a);
  if (lx < -half + WT + .78 && lz < half - .4 && lz > -half + .45) { const f = Math.max(0, Math.min(1, (half - .5 - lz) / (s - 1))); return b.y + FLOOR + f * H + .02; }
  return b.y + (y > b.y + FLOOR + H - .7 ? FLOOR + H + .07 : FLOOR);
}
// is a point (world x, z) inside the wall band of a hollow house? The door gap stays open.
export function houseWallAt(b, x, z, y = -1e9) {
  const s = b.def.size, half = s / 2, a = -b.rot * Math.PI / 2, dx = x - (b.x + half), dz = z - (b.z + half);
  const lx = dx * Math.cos(a) - dz * Math.sin(a), lz = dx * Math.sin(a) + dz * Math.cos(a), band = half - .28;
  if (Math.abs(lx) < band && Math.abs(lz) < band) return false;
  if (lz > 0 && Math.abs(lx) < .42 && y < b.y + 2.2) return false;                      // doorway (ground floor only)
  return true;
}
// is a point inside the house (for hiding the roof)?
export function insideHouse(b, x, z) {
  const s = b.def.size, half = s / 2, a = -b.rot * Math.PI / 2, dx = x - (b.x + half), dz = z - (b.z + half);
  const lx = dx * Math.cos(a) - dz * Math.sin(a), lz = dx * Math.sin(a) + dz * Math.cos(a);
  return Math.abs(lx) < half - .1 && Math.abs(lz) < half - .1;
}
