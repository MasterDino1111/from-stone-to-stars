import * as T from 'three';
import { glassM, snowM } from './houses.js';
// Building parts for your own houses, all on the same measures as the ready-made houses:
// storey height 2.3, walls on the tile centre line, roof pitch 35°.
// Roof parts find their height by themselves: they look for the next wall below them,
// so you build the walls first and then lay the roof from the edge to the middle.

export const H = 2.3, PITCH = .61, TAN = Math.tan(PITCH);
export const WALLS = new Set(['steinwand','fachwerk','panorama','wand', 'fenster', 'tuer', 'fachwand', 'fachfenster', 'eckwand', 'giebel', 'fachtuer']);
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
export const POWER_DEFS = {
  holzmast: ['🪵', 'Holzmast', { holz: 3, kupfer: 1 }, 'Leitet den Strom von Wasserrädern mit einem Kabel weiter: bis 9 Felder zum nächsten Mast oder Wasserrad. Bänder und Maschinen bis 5 Felder um den Mast laufen.', { relay: true, radius: 9, reach: 5 }],
};
export const CITY_DEFS = {
  strasse: ['🛣️', 'Strasse', { stein: 1 }, 'Gepflasterte Strasse: Du und die Bewohner laufen schneller, Karren fahren darauf, und Häuser an der Strasse machen die Bewohner zufriedener.', { walk: true }],
  bewaesserung: ['💦', 'Bewässerung', { holz: 2, kupfer: 1 }, 'Sprinkler für Felder bis 5 Felder weit. Muss höchstens 6 Felder vom Wasser entfernt stehen. Schützt vor Dürre und verdoppelt die Ernte.'],
  weltraumlift: ['🗼', 'Weltraumlift (Megaprojekt)', { stein: 40, eisen: 20 }, 'Das grösste Bauwerk: in 5 Abschnitten bis ins All. Mit E Material spenden.', { size: 3 }],
};
export const DEEP_DEFS = {
  baufabrik: ['🏭', 'Baufabrik', { holz: 20, stein: 20, kupfer: 6 }, 'Baut Bausätze für jedes Haus, jede Einrichtung und jedes Projekt – auch ohne Forschung – und eigene Blöcke nach deinem Entwurf. Mit E öffnen. Nimmt Material vom Band für den Dauerbetrieb.', { size: 2, kitFactory: true }],
  tiefbohrer: ['🛢️', 'Tiefbohrer', { eisen: 12, kupfer: 8, stein: 10 }, 'Bohrt mit Strom 40 m tief und legt Mineralien (Erz, Kohle, Gold, Kristalle, selten Diamanten) aufs Band davor. Ohne Band sammelt er bis 20 Stück – mit E abholen.', { size: 2, elec: true }],
  grubenlift: ['🛗', 'Grubenlift', { holz: 6, eisen: 2 }, 'Mit E fährst du zwischen Grubenboden und Grubenrand hin und her.'],
  wasserpumpe: ['🚰', 'Wasserpumpe', { holz: 4, kupfer: 3 }, 'Steht nah am Wasser (bis 6 Felder) und pumpt Wasser in die Grube vor ihr. So baust du eigene Seen.'],
  geothermie: ['🌋', 'Erdwärme-Kraftwerk', { eisen: 15, kupfer: 10, stein: 20 }, 'Gibt viel Strom, wenn bis 4 Felder daneben Lava fliesst (ganz unten in einer 55-m-Grube).', { size: 2, relay: true, radius: 10 }],
  museum: ['🏛️', 'Museum', { stein: 30, holz: 20, glas: 6 }, 'Stelle Fossilien aus der Tiefe und Fundstücke der Expedition aus. Mit E öffnen, auch Tiefenrekord und Expeditionskarte.', { size: 3 }],
  feuerwerk: ['🎆', 'Feuerwerksrampe', { holz: 3, kohle: 3 }, 'Mit E ein Feuerwerk abschiessen (kostet 1 Kohle). An Silvester knallt es von selbst!'],
  handelshafen: ['⚓', 'Handelshafen', { holz: 20, stein: 10 }, 'Schicke ein Handelsschiff zu den Nachbarinseln. Jede Insel will andere Waren, die Preise ändern sich täglich.', { size: 2 }],
};
export const DORF_DEFS = {
  auftragstafel: ['📋', 'Auftragstafel', { holz: 4 }, 'Hier hängen jeden Tag neue Aufträge deiner Dorfbewohner. Mit E lesen.'],
  leuchtturm_bau: ['🗼', 'Leuchtturm-Baustelle', { holz: 6 }, 'Gemeinschaftsprojekt: Alle spenden Material, bis der Leuchtturm steht. Mit E spenden.', { size: 2 }],
  dorfplatz_bau: ['⛲', 'Dorfplatz-Baustelle', { holz: 6 }, 'Gemeinschaftsprojekt: Ein Dorfplatz mit Brunnen, Bänken und Baum. Mit E spenden.', { size: 3, walk: true }],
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
const plaster = '#ece0c4', timber = '#5a3b2a', tile = '#9a3f2c', tile2 = new T.Color(tile).multiplyScalar(.8).getStyle(), stone = '#8d877d', wood = '#b07a4a';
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
  for (const s of [-1, 1]) add(g, timber, s * .45, H / 2, 0, .115, H, W + .05);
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
    add(g, timber, .45, H / 2, 0, .115, H, W + .05); add(g, timber, 0, H / 2, .45, W + .05, H, .1);
  } else if (id === 'giebel') frameWall(g, null);
  else if (id === 'decke') {
    const roof = new T.Group(); roof.name = 'roof'; g.add(roof);
    for (const x of [-.3, 0, .3]) add(g, timber, x, H - .08, 0, .1, .14, 1.0);
    for (let i = 0; i < 4; i++) add(roof, i % 2 ? '#a06c40' : '#b47c4c', -.375 + i * .25, H + .02, 0, .253, .06, 1.012);
  } else if (id === 'dachschraege' || id === 'dachfirst') {
    // built with its lowest edge at y = 0; main.js lifts it to the right height
    const roof = new T.Group(); roof.name = 'roof'; g.add(roof);
    const beams = new T.Group(); beams.name = 'beams'; g.add(beams);   // ceiling beams, moved down to wall height in fitRoof
    for (const x of [-.3, 0, .3]) add(beams, timber, x, -.08, 0, .1, .14, 1.0);
    const slope = (z0, z1, y0, y1, name = '') => {          // panel from (z0,y0) to (z1,y1)
      const P = new T.Group(); if (name) P.name = name; roof.add(P);
      const L = Math.hypot(z1 - z0, y1 - y0), a = Math.atan2(y1 - y0, z1 - z0), cz = (z0 + z1) / 2, cy = (y0 + y1) / 2;
      add(P, tile, 0, cy + .05, cz, 1.018, .1, L + .03, { rx: -a });
      if (!name) { let sy = Math.cos(a), sz = -Math.sin(a); if (sy < 0) { sy = -sy; sz = -sz; } add(P, snowM, 0, cy + .05 + .09 * sy, cz + .09 * sz, 1.02, .06, L + .02, { rx: -a, name: 'snow' }).visible = false; }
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
  else if (id === 'holzmast') {
    cyl(g, '#6b4a30', 0, 1.45, 0, .08, 2.9, 7, { r2: .1 }); add(g, '#5a3b2a', 0, 2.62, 0, .9, .09, .1);
    for (const x of [-.36, 0, .36]) { cyl(g, '#e8e2d0', x, 2.72, 0, .035, .12, 6); cyl(g, '#3a3a3a', x, 2.79, 0, .02, .03, 6); }
    add(g, '#5a3b2a', -.22, 2.4, 0, .5, .05, .05, { rz: .7 }); add(g, '#e8c040', 0, 1.6, .09, .14, .14, .02);
  }
  else if (id === 'auftragstafel') {
    for (const s2 of [-1, 1]) add(g, timber, s2 * .4, .9, 0, .08, 1.8, .08);
    add(g, '#8a5a34', 0, 1.25, 0, .9, .75, .06); add(g, tile, 0, 1.78, .05, 1.05, .06, .3, { rx: -.3 });
    const P = ['#f6f0dc', '#fbe7a1', '#d8ecf6'];
    for (let i = 0; i < 3; i++) { add(g, P[i], -.28 + i * .28, 1.25 + (i % 2) * .06, .04, .22, .3, .01); add(g, '#c04030', -.28 + i * .28, 1.38 + (i % 2) * .06, .05, .03, .03, .01); }
  } else if (id === 'leuchtturm_bau' || id === 'dorfplatz_bau') {
    const s2 = id === 'leuchtturm_bau' ? 2 : 3, h2 = id === 'leuchtturm_bau' ? 3.5 : 1.2;
    add(g, '#9a948a', 0, .05, 0, s2 * .95, .1, s2 * .95);
    for (const x of [-1, 1]) for (const z of [-1, 1]) add(g, '#c49a5a', x * (s2 / 2 - .15), h2 / 2, z * (s2 / 2 - .15), .08, h2, .08);
    for (let y = .6; y < h2; y += 1) for (const z of [-1, 1]) { add(g, '#c49a5a', 0, y, z * (s2 / 2 - .15), s2 - .3, .06, .06); add(g, '#c49a5a', z * (s2 / 2 - .15), y, 0, .06, .06, s2 - .3); }
    add(g, '#8d877d', -s2 * .2, .3, s2 * .2, .5, .4, .4); add(g, '#b07a4a', s2 * .2, .2, -s2 * .2, .7, .2, .3); add(g, '#e8c040', 0, h2 + .3, 0, .5, .35, .02);
    // the scaffold and the finished building live in one model; v17 switches when the project is done
    const sc = new T.Group(); sc.name = 'scaffold'; for (const c of [...g.children]) sc.add(c); g.add(sc);
    const done = new T.Group(); done.name = 'done'; done.visible = false; g.add(done); buildModular(id === 'leuchtturm_bau' ? 'leuchtturm' : 'dorfplatz', done);
  } else if (id === 'leuchtturm') {
    for (let i = 0; i < 6; i++) cyl(g, i % 2 ? '#c93b32' : '#f4f1ea', 0, .5 + i * 1, 0, .78 - i * .06, 1.0, 14, { r2: .78 - (i + 1) * .06 });
    cyl(g, '#3a3a3a', 0, 6.05, 0, .62, .12, 14); cyl(g, '#2e2e2e', 0, 6.2, 0, .55, .25, 14);
    const lamp = new T.Mesh(new T.CylinderGeometry(.34, .34, .6, 12), new T.MeshStandardMaterial({ color: '#fff4c0', emissive: '#ffd060', emissiveIntensity: .8 })); lamp.position.y = 6.62; lamp.name = 'lamp'; g.add(lamp);
    cyl(g, '#c93b32', 0, 7.12, 0, .05, .45, 12, { r2: .5 }); add(g, '#2e2e2e', 0, .6, .76, .36, .9, .06);
    const beam = new T.Mesh(new T.ConeGeometry(1.6, 14, 16, 1, true), new T.MeshBasicMaterial({ color: '#fff2b0', transparent: true, opacity: .16, depthWrite: false, side: T.DoubleSide }));
    beam.rotation.z = Math.PI / 2; beam.position.set(7, 6.62, 0); beam.name = 'beamcone'; const rot = new T.Group(); rot.name = 'beam'; rot.position.y = 0; rot.add(beam); g.add(rot);
  } else if (id === 'dorfplatz') {
    add(g, '#a8a296', 0, .04, 0, 3, .08, 3);
    for (let i = 0; i < 16; i++) add(g, i % 2 ? '#9a948a' : '#b2ac9f', -1.3 + (i % 4) * .87, .085, -1.3 + Math.floor(i / 4) * .87, .8, .02, .8);
    const ring = new T.Mesh(new T.CylinderGeometry(.7, .75, .45, 16), M(stone)); ring.position.y = .3; g.add(ring);
    cyl(g, '#3f8fb0', 0, .5, 0, .62, .05, 16); cyl(g, stone, 0, .9, 0, .1, .8, 8); cyl(g, stone, 0, 1.3, 0, .35, .08, 12);
    const water = new T.Mesh(new T.CylinderGeometry(.06, .3, .5, 8, 1, true), new T.MeshStandardMaterial({ color: '#9fd8f0', transparent: true, opacity: .6 })); water.position.y = 1.1; water.name = 'fountain'; g.add(water);
    for (const [x, z, r] of [[-1.15, 0, Math.PI / 2], [1.15, 0, -Math.PI / 2], [0, 1.15, 0]]) { const bg = new T.Group(); bg.position.set(x, 0, z); bg.rotation.y = r; g.add(bg); add(bg, wood, 0, .4, 0, .9, .06, .3); add(bg, wood, 0, .62, -.13, .9, .3, .05); for (const s2 of [-1, 1]) add(bg, '#3a3a3a', s2 * .38, .2, 0, .05, .4, .3); }
    cyl(g, '#6a4a30', -1.1, .7, -1.1, .09, 1.4, 7); ball(g, '#4a8a3a', -1.1, 1.7, -1.1, .55); ball(g, '#3f7f32', -.85, 1.45, -1.0, .35);
    cyl(g, '#2e2e2e', 1.15, 1.1, -1.15, .04, 2.2, 6); add(g, '#ffd27a', 1.15, 2.25, -1.15, .18, .24, .18, { name: 'lamp' });
  }
  else if (id === 'strasse') {
    add(g, '#5c5852', 0, .03, 0, 1.0, .06, 1.0);
    for (let i = 0; i < 9; i++) add(g, i % 2 ? '#6e6a62' : '#66625b', -.33 + (i % 3) * .33, .065, -.33 + Math.floor(i / 3) * .33, .3, .02, .3);
  } else if (id === 'bewaesserung') {
    cyl(g, '#7a7a80', 0, .35, 0, .05, .7, 6); add(g, '#5a5a60', 0, .03, 0, .35, .06, .35);
    const head = new T.Group(); head.name = 'spin'; head.position.y = .72; g.add(head);
    add(head, '#3a6a8a', 0, 0, 0, .5, .05, .05); for (const s2 of [-1, 1]) add(head, '#9fd8f0', s2 * .25, .02, 0, .06, .06, .06);
  } else if (id === 'weltraumlift') {
    add(g, '#7a7f88', 0, .2, 0, 3, .4, 3); for (const x of [-1, 1]) for (const z of [-1, 1]) add(g, '#9aa0aa', x * 1.2, .9, z * 1.2, .3, 1.4, .3);
    add(g, '#2a2f38', 0, .45, 0, 1.6, .1, 1.6);
    for (let st = 1; st <= 5; st++) { const sg = new T.Group(); sg.name = 'st' + st; sg.visible = false; g.add(sg);
      const y0 = .5 + (st - 1) * 8, w = 1.2 - st * .14;
      for (const x of [-1, 1]) for (const z of [-1, 1]) add(sg, '#c8ccd4', x * w / 2, y0 + 4, z * w / 2, .1, 8, .1);
      for (let k = 0; k < 4; k++) { add(sg, '#e0a030', 0, y0 + 1 + k * 2, w / 2, w, .06, .06); add(sg, '#e0a030', 0, y0 + 1 + k * 2, -w / 2, w, .06, .06); add(sg, '#e0a030', w / 2, y0 + 1 + k * 2, 0, .06, .06, w); add(sg, '#e0a030', -w / 2, y0 + 1 + k * 2, 0, .06, .06, w); }
      if (st === 5) { cyl(sg, '#d8dce4', 0, y0 + 8 + 60, 0, .05, 120, 6); const c = new T.Mesh(new T.BoxGeometry(.8, 1, .8), new T.MeshStandardMaterial({ color: '#ffd860', emissive: '#ff9a20', emissiveIntensity: .5 })); c.name = 'climber'; c.position.y = y0 + 10; sg.add(c); } }
  }
  else if (id === 'baufabrik') {
    add(g, '#8a8f98', 0, .9, 0, 1.9, 1.8, 1.9); add(g, '#c0473a', 0, 1.9, 0, 2.0, .2, 2.0); add(g, '#3a3f48', -.5, 2.6, -.5, .3, 1.2, .3);
    add(g, '#2a2f38', 0, .6, .96, .9, 1.2, .04); add(g, '#e0a030', 0, 1.35, .97, 1.4, .18, .02);
    const arm = new T.Group(); arm.name = 'arm'; arm.position.set(.5, 2.0, .5); g.add(arm); add(arm, '#e0a030', .3, .35, 0, .7, .1, .1); add(arm, '#e0a030', .62, .2, 0, .08, .4, .08); add(arm, '#9aa0aa', 0, .2, 0, .14, .4, .14);
    for (let i = 0; i < 3; i++) add(g, ['#c49a6a', '#9aa0a6', '#5ab84a'][i], -.6 + i * .6, .15, 1.15, .4, .3, .3);
  } else if (id === 'tiefbohrer') {
    add(g, '#6a6e76', 0, .2, 0, 1.9, .4, 1.9); for (const x of [-1, 1]) for (const z of [-1, 1]) add(g, '#c49a30', x * .7, 1.6, z * .7, .12, 3.2, .12);
    for (let y = .8; y < 3.2; y += .8) { add(g, '#c49a30', 0, y, .7, 1.4, .06, .06); add(g, '#c49a30', 0, y, -.7, 1.4, .06, .06); }
    add(g, '#3a3f48', 0, 3.25, 0, 1.6, .2, 1.6); add(g, '#8a2a2a', .55, .7, .55, .5, .6, .5);
    const d = new T.Group(); d.name = 'drill'; g.add(d); cyl(d, '#9aa0aa', 0, 1.8, 0, .12, 3.0, 8); for (let k = 0; k < 6; k++) add(d, '#5a5f68', 0, .5 + k * .45, 0, .34, .06, .1, { ry: k * .5 });
  } else if (id === 'grubenlift') {
    for (const x of [-1, 1]) add(g, '#c49a30', x * .4, 1.5, 0, .1, 3, .1); add(g, '#c49a30', 0, 3, 0, .9, .1, .12);
    cyl(g, '#3a3a3a', 0, 2.85, 0, .14, .1, 10, { rx: Math.PI / 2 }); add(g, '#7a5a3a', 0, .15, 0, .8, .08, .8); for (const x of [-1, 1]) add(g, '#2a2a2a', x * .3, 1.55, 0, .02, 2.8, .02);
  } else if (id === 'wasserpumpe') {
    add(g, '#7a7f88', 0, .25, 0, .8, .5, .8); cyl(g, '#3f6f8a', 0, .8, 0, .18, .7, 10); add(g, '#3f6f8a', 0, 1.1, .35, .14, .14, .7); add(g, '#c49a30', .3, .7, 0, .08, .6, .08, { rz: .5 });
  } else if (id === 'geothermie') {
    add(g, '#5a5e66', 0, .3, 0, 1.9, .6, 1.9); cyl(g, '#d8dce4', -.45, 1.4, -.45, .38, 2.2, 12); cyl(g, '#d8dce4', .45, 1.1, -.45, .3, 1.6, 12);
    add(g, '#8a2a2a', .4, .9, .45, .7, .6, .6); cyl(g, '#e86a20', -.45, 2.55, -.45, .3, .1, 12);
  } else if (id === 'museum') {
    add(g, '#d8d2c4', 0, .15, 0, 3, .3, 3); add(g, '#ece6d8', 0, 2.55, -1.3, 3, .3, .4);
    for (let i = 0; i < 6; i++) cyl(g, '#f2ede2', -1.25 + i * .5, 1.35, 1.25, .1, 2.2, 10);
    const tri = new T.Shape(); tri.moveTo(-1.6, 0); tri.lineTo(1.6, 0); tri.lineTo(0, .7); tri.closePath(); const t2 = new T.Mesh(new T.ExtrudeGeometry(tri, { depth: .3, bevelEnabled: false }), M('#ece6d8')); t2.position.set(0, 2.45, 1.1); g.add(t2);
    add(g, '#ece6d8', 0, 2.5, 1.25, 3.2, .15, .4);
    for (let i = 0; i < 13; i++) { const x = -1.2 + (i % 5) * .6, z = -.9 + Math.floor(i / 5) * .55; add(g, '#a8a296', x, .45, z, .32, .3, .32); const f = new T.Group(); f.name = 'f' + i; f.visible = false; f.position.set(x, .66, z); g.add(f);
      i < 8 ? add(f, ['#c8b89a', '#a89070', '#e8e0d0', '#d8ccb0', '#d8ccb0', '#d8ccb0', '#d8ccb0', '#e8dcc0'][i], 0, .07, 0, .18, .14, .14) : add(f, ['#e0b040', '#8a6a4a', '#5a8a9a', '#c06040', '#9a7ab0'][i - 8], 0, .09, 0, .12, .18, .12); }
  } else if (id === 'feuerwerk') {
    add(g, '#7a5a3a', 0, .15, 0, .8, .3, .8); for (let i = 0; i < 4; i++) cyl(g, ['#d84a4a', '#4a8ad8', '#e0c040', '#5ab84a'][i], (i % 2 - .5) * .35, .6, (Math.floor(i / 2) - .5) * .35, .07, .6, 8, { rz: (i % 2 - .5) * .3 });
  } else if (id === 'handelshafen') {
    add(g, '#8a6a4a', 0, .12, 0, 2, .12, 2); for (const x of [-1, 1]) for (const z of [-1, 1]) cyl(g, '#5a4030', x * .9, .2, z * .9, .09, .8, 8);
    add(g, '#a8784a', -.5, .6, -.5, .7, .7, .7); add(g, '#7a5a3a', .45, .45, -.6, .5, .5, .5); cyl(g, '#5a4030', .7, 1.4, .6, .06, 2.6, 6); add(g, '#d84a4a', .95, 2.5, .6, .5, .3, .02);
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
function wallFor(world,b,x,z){
  const upper=b.def?.upper||ROOFS.has(b.type)&&world.highRoof(b.x,b.z);
  return upper?world.upperAt(x,z):world.at(x,z);
}
function distToWall(world, b, lx, lz, skipGable = false) {
  const [dx, dz] = step(b.rot, lx, lz);
  for (let i = 1; i <= 64; i++) { const o = wallFor(world,b,b.x + dx * i, b.z + dz * i); if (o && o.def.wall && !(skipGable && o.type === 'giebel')) return i; }
  return null;
}
function wallBeside(world, b, lx) { const [dx, dz] = step(b.rot, lx, 0), o = wallFor(world,b,b.x + dx, b.z + dz); return !!o?.def.wall; }
export function fitRoof(world, b) {
  if (b.type === 'decke') { b.obj.position.y = b.y; return; }
  if (b.type !== 'giebel') {   // stretch over a gable wall beside it so the roof covers it with a small overhang
    const eL = wallBeside(world, b, -1) ? .68 : 0, eR = wallBeside(world, b, 1) ? .68 : 0, r = b.obj.getObjectByName('roof');
    if (r) { r.scale.x = 1 + eL + eR; r.position.x = (eR - eL) / 2; }
  }
  if (b.type === 'dachschraege') {
    const i = distToWall(world, b, 0, 1);
    const below=wallFor(world,b,b.x,b.z),onWall=below?.def.wall&&below.rot%2===b.rot%2;
    const k=onWall?-1:i?i-1:0;
    b.obj.position.y = b.y + H + (k + .5) * TAN; const e = b.obj.getObjectByName('eave'); if(e){
      const [dx,dz]=step(b.rot,0,1),next=world.roofs.get((b.x+dx)+','+(b.z+dz));
      e.visible=k===0&&!(next?.type==='dachschraege'&&next.rot===b.rot);
    }
    const bm = b.obj.getObjectByName('beams'); if (bm) bm.position.y = -(k + .5) * TAN;
  } else if (b.type === 'dachfirst') {
    const i1 = distToWall(world, b, 0, 1), i2 = distToWall(world, b, 0, -1), m = Math.min(i1 ?? 99, i2 ?? 99), k = m === 99 ? 0 : m - 1;
    b.obj.position.y = b.y + H + (k + .5) * TAN;
    const bm = b.obj.getObjectByName('beams'); if (bm) bm.position.y = -(k + .5) * TAN;
    const e1 = b.obj.getObjectByName('eave'), e2 = b.obj.getObjectByName('eave2'); if (e1) e1.visible = (i1 ?? 1) === 1 && k === 0; if (e2) e2.visible = (i2 ?? 1) === 1 && k === 0;
  } else if (b.type === 'giebel') {
    const da = distToWall(world, b, -1, 0, true) ?? 1, db = distToWall(world, b, 1, 0, true) ?? 1;
    const shapeKey=da+','+db;
    if(b.gableKey===shapeKey)return;
    b.gableKey=shapeKey;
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
