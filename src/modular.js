import * as T from 'three';
import { glassM } from './houses.js';
// Building parts for your own houses, all on the same measures as the ready-made houses:
// storey height 2.3, walls on the tile centre line, roof pitch 35°.
// Roof parts find their height by themselves: they look for the next wall below them,
// so you build the walls first and then lay the roof from the edge to the middle.

export const H = 2.3, PITCH = .61, TAN = Math.tan(PITCH);
export const WALLS = new Set(['wand', 'fenster', 'tuer', 'fachwand', 'fachfenster', 'eckwand', 'giebel', 'fachtuer']);
export const ROOFS = new Set(['dachschraege', 'dachfirst', 'decke']);

export const BUILD_DEFS = {
  fachwand: ['🧱', 'Fachwerkwand', { holz: 2, stein: 1 }, 'Weisse Wand mit dunklem Holzrahmen, so hoch wie ein Stockwerk.'],
  fachfenster: ['🪟', 'Fachwerkfenster', { holz: 2, glas: 1 }, 'Fenster mit Läden und Blumenkasten. Leuchtet nachts warm.'],
  fachtuer: ['🚪', 'Fachwerktür', { holz: 3 }, 'Offene Haustür mit Vordach und Lampe.', { walk: true }],
  eckwand: ['⌜', 'Eckwand', { holz: 2, stein: 1 }, 'Für die Ecken: verbindet zwei Wände im rechten Winkel. R zum Drehen.'],
  giebel: ['⏶', 'Giebelwand', { holz: 3, stein: 1 }, 'Stirnwand unter dem Dach. Das Dreieck passt sich automatisch der Hausbreite an.'],
  decke: ['▭', 'Holzdecke', { holz: 2 }, 'Decke mit Balken auf Wandhöhe. Begehbar darunter.', { walk: true }],
  dachschraege: ['◺', 'Dachschräge', { holz: 2, stein: 1 }, 'Ziegeldach. Pfeil zeigt zur Wand hinunter. Sucht sich die richtige Höhe selbst.', { walk: true }],
  dachfirst: ['⌂', 'Dachfirst', { holz: 3, stein: 1 }, 'Die Mitte des Dachs mit Firstbalken. Kommt zwischen die Schrägen.', { walk: true }],
  kamin: ['🏭', 'Kamin', { stein: 6 }, 'Steinkamin durchs Dach. Raucht gemütlich.'],
};
export const DECO_DEFS = {
  blumenbeet: ['🌷', 'Blumenbeet', { holz: 1 }, 'Holzrahmen mit bunten Blumen.', { walk: true }],
  laterne: ['🏮', 'Laterne', { holz: 1, eisen: 1 }, 'Leuchtet nachts.'],
  zaun: ['🪵', 'Gartenzaun', { holz: 1 }, 'Weisser Lattenzaun. R zum Drehen.'],
  hecke: ['🌳', 'Hecke', { holz: 1 }, 'Gestutzte grüne Hecke.'],
  brunnen: ['⛲', 'Brunnen', { stein: 5, holz: 2 }, 'Steinbrunnen mit Dach und Eimer.'],
  bett: ['🛏', 'Bett', { holz: 3, fell: 1 }, 'Gemütliches Bett mit Decke und Kissen.'],
  regal: ['📚', 'Bücherregal', { holz: 3 }, 'Regal voller Bücher.'],
  teppich: ['🟥', 'Teppich', { fell: 1 }, 'Bunter Webteppich.', { walk: true }],
  topfpflanze: ['🪴', 'Topfpflanze', { holz: 1 }, 'Grüne Pflanze im Tontopf.'],
  wegplatten: ['⬜', 'Steinweg', { stein: 1 }, 'Pflastersteine für Wege zum Haus.', { walk: true }],
};

const mats = new Map();
const M = c => { if (!mats.has(c)) mats.set(c, new T.MeshStandardMaterial({ color: c, flatShading: true, roughness: .8 })); return mats.get(c); };
const plaster = '#ece0c4', timber = '#5a3b2a', tile = '#9a3f2c', tile2 = '#7f3324', stone = '#8d877d', wood = '#b07a4a';
function add(p, c, x, y, z, w, h, d, o = {}) {
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), typeof c === 'string' ? M(c) : c); m.position.set(x, y, z);
  if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; if (o.name) m.name = o.name; m.castShadow = m.receiveShadow = true; p.add(m); return m;
}
const cyl = (p, c, x, y, z, r, h, seg = 8, o = {}) => { const m = new T.Mesh(new T.CylinderGeometry(r, o.r2 ?? r, h, seg), M(c)); m.position.set(x, y, z); if (o.rz) m.rotation.z = o.rz; if (o.rx) m.rotation.x = o.rx; m.castShadow = true; p.add(m); return m; };
const ball = (p, c, x, y, z, r) => { const m = new T.Mesh(new T.IcosahedronGeometry(r, 1), M(c)); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; };

function frameWall(g, opening) {
  // plaster panels with a timber frame; opening = {w, y0, y1} or null
  const W = .16;
  if (!opening) add(g, plaster, 0, H / 2, 0, 1, H, W);
  else {
    const side = (1 - opening.w) / 2;
    for (const s of [-1, 1]) add(g, plaster, s * (.5 - side / 2), H / 2, 0, side, H, W);
    if (opening.y0 > 0) add(g, plaster, 0, opening.y0 / 2, 0, opening.w, opening.y0, W);
    add(g, plaster, 0, (opening.y1 + H) / 2, 0, opening.w, H - opening.y1, W);
  }
  add(g, timber, 0, .06, 0, 1.01, .12, W + .04); add(g, timber, 0, H - .07, 0, 1.01, .14, W + .04);
  for (const s of [-1, 1]) add(g, timber, s * .45, H / 2, 0, .1, H, W + .05);
  if (!opening) { add(g, timber, 0, H / 2, 0, .08, H, W + .04); const d = add(g, timber, 0, H / 2, 0, .08, 1.15, W + .03); d.rotation.z = .62; d.scale.y = 1; }
}

export function buildModular(id, g) {
  if (id === 'fachwand') frameWall(g, null);
  else if (id === 'fachfenster') {
    frameWall(g, { w: .56, y0: .85, y1: 1.75 });
    add(g, timber, 0, .81, .08, .72, .08, .14); add(g, timber, 0, 1.79, 0, .66, .08, .21);
    add(g, timber, 0, 1.3, 0, .04, .9, .05); add(g, timber, 0, 1.3, 0, .56, .04, .05);
    add(g, glassM, 0, 1.3, 0, .56, .9, .02, { name: 'glass' });
    for (const s of [-1, 1]) add(g, '#4f7a4a', s * .43, 1.3, .1, .26, .92, .04);
    add(g, '#7a5a3a', 0, .69, .16, .54, .12, .14);
    for (let k = 0; k < 4; k++) add(g, k % 2 ? '#d84a6a' : '#f0d050', -.2 + k * .133, .79, .16, .09, .09, .09);
  } else if (id === 'fachtuer') {
    frameWall(g, { w: .78, y0: 0, y1: 2.02 });
    add(g, timber, 0, 2.08, 0, .96, .12, .22);
    const leaf = new T.Group(); leaf.position.set(-.39, 0, -.08); leaf.rotation.y = 1.2; g.add(leaf);
    for (let k = 0; k < 3; k++) add(leaf, k % 2 ? '#7a4a2a' : '#8a5530', .13 + k * .26, 1, 0, .25, 1.98, .07);
    // small canopy over the door with two brackets
    for (const s of [-1, 1]) { add(g, tile, s * .25, 2.26, .24, .5, .05, .44, { rz: -s * .45 }); add(g, timber, s * .4, 1.98, .2, .06, .06, .44, { rx: -.6 }); }
    add(g, '#2a2a2a', .32, 1.8, .14, .07, .07, .12); add(g, '#ffd27a', .32, 1.72, .2, .1, .12, .1);
  } else if (id === 'eckwand') {
    const W = .16;
    add(g, plaster, .21, H / 2, 0, .58, H, W); add(g, plaster, 0, H / 2, .21, W, H, .58);
    add(g, timber, 0, H / 2, 0, .2, H, .2);
    add(g, timber, .25, .06, 0, .5, .12, W + .04); add(g, timber, .25, H - .07, 0, .5, .14, W + .04);
    add(g, timber, 0, .06, .25, W + .04, .12, .5); add(g, timber, 0, H - .07, .25, W + .04, .14, .5);
    add(g, timber, .45, H / 2, 0, .1, H, W + .05); add(g, timber, 0, H / 2, .45, W + .05, H, .1);
  } else if (id === 'giebel') frameWall(g, null);
  else if (id === 'decke') {
    const roof = new T.Group(); roof.name = 'roof'; g.add(roof);
    for (const x of [-.3, 0, .3]) add(g, timber, x, H - .08, 0, .1, .14, 1.0);
    for (let i = 0; i < 4; i++) add(roof, i % 2 ? '#a06c40' : '#b47c4c', -.375 + i * .25, H + .02, 0, .245, .06, 1.0);
  } else if (id === 'dachschraege' || id === 'dachfirst') {
    // built with its lowest edge at y = 0; main.js lifts it to the right height
    const roof = new T.Group(); roof.name = 'roof'; g.add(roof);
    const beams = new T.Group(); beams.name = 'beams'; g.add(beams);   // ceiling beams, moved down to wall height in fitRoof
    for (const x of [-.3, 0, .3]) add(beams, timber, x, -.08, 0, .1, .14, 1.0);
    const slope = (z0, z1, y0, y1, name = '') => {          // panel from (z0,y0) to (z1,y1)
      const P = new T.Group(); if (name) P.name = name; roof.add(P);
      const L = Math.hypot(z1 - z0, y1 - y0), a = Math.atan2(y1 - y0, z1 - z0), cz = (z0 + z1) / 2, cy = (y0 + y1) / 2;
      add(P, tile, 0, cy + .05, cz, 1.0, .1, L + .02, { rx: -a });
      const rows = Math.max(1, Math.round(L / .22));
      let ny = Math.cos(a), nz = -Math.sin(a); if (ny < 0) { ny = -ny; nz = -nz; }
      for (let r = 0; r < rows; r++) { const t = (r + .5) / rows; add(P, r % 2 ? tile : tile2, 0, y0 + (y1 - y0) * t + .12 * ny, z0 + (z1 - z0) * t + .12 * nz, 1.02, .035, .07, { rx: -a }); }
      return P;
    };
    if (id === 'dachschraege') {
      slope(-.5, .5, TAN, 0);                                   // high side at -z, down towards +z (the wall)
      const e = slope(.5, 1.35, 0, -.85 * TAN, 'eave'); add(e, timber, 0, -.85 * TAN + .02, 1.33, 1.02, .09, .08);
    } else {
      slope(0, .5, .5 * TAN, 0); slope(0, -.5, .5 * TAN, 0);
      for (const s of [1, -1]) { const e = slope(s * .5, s * 1.35, 0, -.85 * TAN, s > 0 ? 'eave' : 'eave2'); add(e, timber, 0, -.85 * TAN + .02, s * 1.33, 1.02, .09, .08); }
      add(roof, timber, 0, .5 * TAN + .14, 0, 1.04, .13, .18);
    }
  } else if (id === 'kamin') {
    add(g, stone, 0, 2.2, 0, .5, 4.4, .5); add(g, '#6f6a62', 0, 4.42, 0, .62, .12, .62);
    for (let y = .3; y < 4.3; y += .45) add(g, '#7d776e', 0, y, 0, .52, .05, .52);
    add(g, '#2a2420', 0, .45, .2, .3, .4, .14); add(g, '#ff8a3a', 0, .32, .2, .18, .1, .1, { name: 'glut' });
  }
  // ---------------------------------------------------------------- decorations
  else if (id === 'blumenbeet') {
    for (const s of [-1, 1]) { add(g, wood, 0, .1, s * .42, .96, .2, .1); add(g, wood, s * .42, .1, 0, .1, .2, .76); }
    add(g, '#4a3320', 0, .16, 0, .76, .08, .76);
    const C = ['#e0485e', '#f2d04a', '#9a5ad8', '#f08a3a', '#ffffff'];
    for (let i = 0; i < 12; i++) { const x = -.28 + (i % 4) * .19, z = -.24 + Math.floor(i / 4) * .24; add(g, '#3f8a3a', x, .28, z, .03, .22, .03); ball(g, C[(i * 7) % 5], x, .42, z, .06); }
  } else if (id === 'laterne') {
    add(g, '#3a3a3a', 0, .06, 0, .32, .12, .32); cyl(g, '#2e2e2e', 0, 1.2, 0, .045, 2.3);
    add(g, '#2e2e2e', .18, 2.28, 0, .4, .05, .05); add(g, '#2e2e2e', .32, 2.15, 0, .2, .05, .2);
    add(g, '#ffd27a', .32, 1.97, 0, .16, .26, .16, { name: 'lamp' }); add(g, '#2e2e2e', .32, 1.8, 0, .2, .05, .2);
  } else if (id === 'zaun') {
    add(g, '#f1ece0', 0, .45, 0, 1, .06, .05); add(g, '#f1ece0', 0, .2, 0, 1, .06, .05);
    for (let i = 0; i < 5; i++) { add(g, '#f6f2e8', -.4 + i * .2, .33, .03, .1, .66, .03); add(g, '#f6f2e8', -.4 + i * .2, .68, .03, .07, .07, .03, { rz: .785 }); }
  } else if (id === 'hecke') {
    add(g, '#3c7a32', 0, .45, 0, .96, .9, .62); for (let i = 0; i < 6; i++) ball(g, i % 2 ? '#468a3a' : '#356e2c', -.4 + i * .16, .88, (i % 3 - 1) * .15, .14);
  } else if (id === 'brunnen') {
    const ring = new T.Mesh(new T.CylinderGeometry(.42, .44, .6, 12, 1, true), M(stone)); ring.position.y = .3; ring.material.side = T.DoubleSide; g.add(ring);
    cyl(g, '#2f5f7a', 0, .45, 0, .38, .05, 12); cyl(g, '#77726a', 0, .62, 0, .45, .05, 12);
    for (const s of [-1, 1]) add(g, timber, s * .38, 1.0, 0, .08, 1.3, .08);
    add(g, timber, 0, 1.25, 0, .84, .06, .06); cyl(g, '#6a4a30', 0, 1.15, 0, .05, .7, 8, { rz: Math.PI / 2 });
    for (const s of [-1, 1]) add(g, tile, 0, 1.72, s * .22, 1, .06, .56, { rx: s * .7 });
    add(g, '#7a5a3a', 0, .86, 0, .14, .16, .14); add(g, '#d8d0b8', 0, 1.0, 0, .01, .2, .01);
  } else if (id === 'bett') {
    add(g, wood, 0, .2, 0, .9, .25, .62); add(g, wood, -.44, .45, 0, .06, .7, .64); add(g, wood, .44, .32, 0, .06, .45, .64);
    add(g, '#f2eee6', 0, .38, 0, .82, .1, .56); add(g, '#b8483a', .12, .45, 0, .6, .06, .58); add(g, '#ffffff', -.3, .47, 0, .18, .08, .4);
  } else if (id === 'regal') {
    add(g, wood, 0, 1, -.3, .96, 2, .06); for (const s of [-1, 1]) add(g, wood, s * .46, 1, -.18, .05, 2, .3);
    const C = ['#a0483a', '#3f6a8a', '#5a8a4a', '#c99a4a', '#6a4a8a'];
    for (let r = 0; r < 4; r++) { add(g, wood, 0, .1 + r * .5, -.18, .9, .04, .3); for (let i = 0; i < 9; i++) add(g, C[(i + r * 2) % 5], -.38 + i * .095, .26 + r * .5, -.18, .07, .28 - (i % 3) * .03, .22); }
  } else if (id === 'teppich') {
    add(g, '#a8423a', 0, .02, 0, .92, .02, .92); add(g, '#e8c060', 0, .03, 0, .7, .02, .7); add(g, '#2f5f7a', 0, .04, 0, .44, .02, .44);
  } else if (id === 'topfpflanze') {
    cyl(g, '#b8603a', 0, .2, 0, .17, .4, 10, { r2: .12 }); cyl(g, '#4a3320', 0, .39, 0, .15, .03, 10);
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; ball(g, i % 2 ? '#4a9a3a' : '#3a7f30', Math.cos(a) * .12, .62 + (i % 3) * .1, Math.sin(a) * .12, .13); }
  } else if (id === 'wegplatten') {
    for (let i = 0; i < 4; i++) add(g, i % 2 ? '#a8a296' : '#9a948a', (i % 2 - .5) * .47, .03, (Math.floor(i / 2) - .5) * .47, .44, .06, .44);
  } else return false;
  return true;
}

// ------------------------------------------------------------ automatic roof heights
const step = (rot, lx, lz) => { const a = -rot * Math.PI / 2; return [Math.round(lx * Math.cos(a) + lz * Math.sin(a)), Math.round(-lx * Math.sin(a) + lz * Math.cos(a))]; };
function distToWall(world, b, lx, lz, skipGable = false) {
  const [dx, dz] = step(b.rot, lx, lz);
  for (let i = 1; i <= 10; i++) { const o = world.at(b.x + dx * i, b.z + dz * i); if (o && WALLS.has(o.type) && !(skipGable && o.type === 'giebel')) return i; }
  return null;
}
function wallBeside(world, b, lx) { const [dx, dz] = step(b.rot, lx, 0), o = world.at(b.x + dx, b.z + dz); return !!o && WALLS.has(o.type); }
export function fitRoof(world, b) {
  if (b.type === 'decke') { b.obj.position.y = b.y; return; }
  if (b.type !== 'giebel') {   // stretch over a gable wall beside it so the roof covers it with a small overhang
    const eL = wallBeside(world, b, -1) ? .68 : 0, eR = wallBeside(world, b, 1) ? .68 : 0, r = b.obj.getObjectByName('roof');
    if (r) { r.scale.x = 1 + eL + eR; r.position.x = (eR - eL) / 2; }
  }
  if (b.type === 'dachschraege') {
    const i = distToWall(world, b, 0, 1), k = i ? i - 1 : 0;
    b.obj.position.y = b.y + H + (k + .5) * TAN; const e = b.obj.getObjectByName('eave'); if (e) e.visible = k === 0;
    const bm = b.obj.getObjectByName('beams'); if (bm) bm.position.y = -(k + .5) * TAN;
  } else if (b.type === 'dachfirst') {
    const i1 = distToWall(world, b, 0, 1), i2 = distToWall(world, b, 0, -1), m = Math.min(i1 ?? 99, i2 ?? 99), k = m === 99 ? 0 : m - 1;
    b.obj.position.y = b.y + H + (k + .5) * TAN;
    const bm = b.obj.getObjectByName('beams'); if (bm) bm.position.y = -(k + .5) * TAN;
    const e1 = b.obj.getObjectByName('eave'), e2 = b.obj.getObjectByName('eave2'); if (e1) e1.visible = (i1 ?? 1) === 1 && k === 0; if (e2) e2.visible = (i2 ?? 1) === 1 && k === 0;
  } else if (b.type === 'giebel') {
    const da = distToWall(world, b, -1, 0, true) ?? 1, db = distToWall(world, b, 1, 0, true) ?? 1;
    const old = b.obj.getObjectByName('gtop'); if (old) { old.removeFromParent(); old.geometry.dispose(); }
    const h = u => TAN * Math.max(0, Math.min(da + u, db - u));
    const sh = new T.Shape(); sh.moveTo(-.5, 0); sh.lineTo(-.5, h(-.5));
    const um = (db - da) / 2; if (um > -.5 && um < .5) sh.lineTo(um, h(um));
    sh.lineTo(.5, h(.5)); sh.lineTo(.5, 0); sh.closePath();
    const m = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: .16, bevelEnabled: false }), M(plaster)); m.position.set(0, H, -.08); m.name = 'gtop'; m.castShadow = true;
    m.scale.setScalar(1 / (b.def.scale || 1)); b.obj.add(m);
  }
}
export function refitAround(world, x, z, r = 12) {
  for (const b of world.buildings) if ((ROOFS.has(b.type) || b.type === 'giebel') && Math.abs(b.x - x) <= r && Math.abs(b.z - z) <= r) fitRoof(world, b);
}
