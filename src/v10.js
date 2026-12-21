import {fills,soilIndex,soilType,alterSoil} from './soil16.js';
import {extract} from './deposits16.js';
import {surface110} from './surface110.js';
import {origin,diameters} from './globe110.js';
import {choose110} from './landing110.js';
import {detail} from './craft.js';
import {buildModule,addModule,powered} from './colonies.js';
import * as THREE from 'three';
import { ITEMS, BUILDINGS, RESEARCH, RESEARCH_NAMES } from './data.js';
import { BUILD_GROUPS, BUILD_ICONS, ITEM_ICONS } from './visuals.js';
import { digIndex, DIG, DIGW, digState, digAt, height, height0, HALF_N, N as TN, inIsland } from './terrain.js';
import { reserved } from './mountain.js';
import { MOON } from './places.js';

// =====================================================================================
// v1.0 "Graben, Handeln, Fliegen"
//  * Welt umformen (wie Foundry): Schaufel mit K, graben, aufschütten, ebnen, Teiche anlegen
//  * Bergbau-Firma (wie MineMogul): Taler, Erzverkauf, Laden mit Upgrades, Steinbrecher, Goldsieb, Tiefbohrer
//  * Planeten (wie No Man's Sky): Raumschiff, sechs zufällig erzeugte Welten, Scanner, Lebenserhaltung
// =====================================================================================

// ---------------------------------------------------------------- data
Object.assign(ITEMS, {
  schnee:{name:'Schnee',color:'#e7f7ff',model:'item_schnee'},
  erde: { name: 'Erde', color: '#7a5a3a', model: 'item_erde' },
  kobalt: { name: 'Kobalt', color: '#3a7aff', model: 'item_kobalt', epoch: 4 },
  ferrit: { name: 'Ferrit', color: '#6a5a58', model: 'item_ferrit', epoch: 4 },
  sporen: { name: 'Giftsporen', color: '#c050e0', model: 'item_sporen', epoch: 4 },
  obsidian: { name: 'Obsidian', color: '#2a2030', model: 'item_obsidian', epoch: 4 },
  seife: { name: 'Seife', color: '#f4e8c8', model: 'item_seife', epoch: 2 },
});
Object.assign(ITEM_ICONS, { diamant: '💎', seife: '🧼', erde: '🟫', kobalt: '🔵', ferrit: '⬛', sporen: '🍄', obsidian: '🌋' });
Object.assign(BUILDINGS, {
  verkauf: { name: 'Erzverkauf', size: 2, scale: 1, kind: 'storage', cost: { holz: 20, stein: 12, kupfer: 4 },
    desc: 'Verkauft alles, was per Band hineinkommt, für Taler. Mit E: dein Inventar verkaufen und den Laden öffnen.' },
  steinbrecher: { name: 'Steinbrecher', size: 1, scale: 1, kind: 'crafter', input: { stein: 2 }, makes: 'sand', time: 3, cost: { stein: 14, kupfer: 4 },
    desc: 'Zermalmt 2 Stein zu 1 Sand (3 Sekunden). Sand wird im Goldsieb zu Gold.' },
  goldsieb: { name: 'Goldsieb', size: 1, scale: 1, kind: 'crafter', input: { sand: 4 }, makes: 'gold', time: 10, cost: { holz: 10, kupfer: 6 },
    desc: 'Wäscht 4 Sand und findet 1 Gold (10 Sekunden). So arbeiteten Goldwäscher am Klondike.' },
  tiefbohrer: { name: 'Tiefbohrer', size: 2, scale: 1, kind: 'producer', makes: 'erz', time: 3, near: 'erz', radius: 3, cost: { eisen: 6, kupfer: 8, stein: 10 },
    desc: 'Bohrt tief in ein Erzvorkommen und fördert alle 3 Sekunden 1 Erz. Muss neben Erz stehen.' },
  chemielabor: { name: 'Chemielabor', size: 2, scale: 1, kind: 'crafter', input: { fleisch: 1, kohle: 1 }, makes: 'seife', time: 6, cost: { glas: 6, kupfer: 6, stein: 10 },
    desc: 'Kocht aus Fett (1 Fleisch) und Asche (1 Holzkohle) Seife (6 Sekunden). Seife verkauft sich gut.' },
  ballon: { name: 'Heissluftballon', size: 3, scale: 1, kind: 'fun', cost: { fell: 6, holz: 20, kupfer: 4 },
    desc: 'Mit E einsteigen. Leertaste: höher steigen, WASD: lenken, E: landen. Von oben siehst du die ganze Insel.' },
});
Object.assign(BUILD_ICONS, { verkauf: '🪙', steinbrecher: '🔨', goldsieb: '🥇', tiefbohrer: '🛢️', chemielabor: '⚗️', ballon: '🎈' });
BUILD_GROUPS.splice(BUILD_GROUPS.length - 1, 0, { name: 'Bergbau', items: ['verkauf', 'steinbrecher', 'goldsieb', 'tiefbohrer'] }, { name: 'Wissenschaft', items: ['chemielabor', 'ballon'] });
RESEARCH.push(
  { id: 'bergbau', unlocks: ['verkauf', 'steinbrecher', 'goldsieb'], cost: { holz: 15, stein: 15, kupfer: 3 }, needs: ['lehmofen'],
    fact: 'Beim Goldrausch am Klondike (1896) wuschen Tausende Goldsucher Sand in Pfannen. Gold ist schwer und bleibt unten liegen.',
    luma: 'Rohstoffe haben einen Wert. Im Erzverkauf tauschst du sie gegen Taler und kaufst bessere Werkzeuge. Taste L öffnet den Laden.' },
  { id: 'tiefbau', unlocks: ['tiefbohrer'], cost: { eisen: 10, kupfer: 10 }, needs: ['bergbau', 'eisen'], epoch: 3,
    fact: 'Das tiefste Bohrloch der Welt, die Kola-Bohrung in Russland, reicht über 12 Kilometer in die Erde.',
    luma: 'Mit gehärtetem Eisen bohren wir tief in die Erzadern. Der Tiefbohrer fördert ohne Pause.' },
);
RESEARCH.push({ id: 'chemie', unlocks: ['chemielabor', 'ballon'], cost: { glas: 5, kupfer: 5, fell: 2 }, needs: ['glas'], epoch: 2,
  fact: 'Seife entsteht, wenn Fett mit Lauge aus Holzasche reagiert. Die Babylonier kannten das schon vor 4500 Jahren. Warme Luft ist leichter als kalte: Darum steigt ein Heissluftballon.',
  luma: 'Chemie! Aus Fett und Asche wird Seife. Und mit einem Fell-Ballon voll heisser Luft können wir fliegen, wie die Brüder Montgolfier 1783.' });
Object.assign(RESEARCH_NAMES, { bergbau: 'Bergbau-Handel', tiefbau: 'Tiefbohrer', chemie: 'Chemielabor und Heissluftballon' });

export const PRICE = {...Object.fromEntries(Object.entries(ITEMS).filter(([,d])=>d.category).map(([id,d])=>[id,({Textilien:6,Geologie:3,Lebensmittel:5,Metallurgie:16,Chemie:9,Feintechnik:24,Präzisionsbau:28,Raumfahrt:50})[d.category]])),diamant:120,rohoel:4,treibstoff:12, ersatzteil: 24, holz: 1, stein: 1, erde: 1, sand: 2, kohle: 3, erz: 3, zinn: 4, kupfer: 6, glas: 8, nahrung: 4, fleisch: 3, braten: 6, fell: 5,
  seife: 18, bronze: 12, eisenerz: 6, eisen: 14, gold: 30, kristall: 40, chip: 60, mondstein: 25, kobalt: 35, ferrit: 30, sporen: 45, obsidian: 50 };
const UPGRADES = [
  { id: 'hacke', name: 'Spitzhacke', icon: '⛏️', max: 5, cost: [50, 120, 250, 500, 900], desc: l => `+${30 * l}% Chance auf ein Extra-Item beim Abbauen` },
  { id: 'band', name: 'Schnelle Bänder', icon: '⏩', max: 3, cost: [150, 400, 900], desc: l => `Alle Bänder ${20 * l}% schneller` },
  { id: 'schaufel', name: 'Grosse Schaufel', icon: '🪏', max: 3, cost: [60, 200, 500], desc: l => `Schaufel gräbt ${25 * l}% mehr auf einmal` },
  { id: 'tank', name: 'Sauerstofftank', icon: '🫧', max: 3, cost: [200, 500, 1000], desc: l => `Lebenserhaltung auf Planeten hält ${50 * l}% länger` },
  { id: 'scanner', name: 'Tiefenscanner', icon: '📡', max: 2, cost: [300, 800], desc: l => `Scanner reicht ${12 * l} m weiter, Entdeckungen bringen ${50 * l}% mehr` },
];
const BUY = [['holz', 10, 15], ['stein', 10, 15], ['kohle', 5, 20], ['kupfer', 5, 40], ['eisen', 5, 90], ['glas', 3, 30]];

// ---------------------------------------------------------------- small helpers
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.85, metalness: o.m ?? 0, flatShading: true, emissive: o.e || '#000', emissiveIntensity: o.ei ?? 1, transparent: !!o.t, opacity: o.t ?? 1, side: o.side ?? THREE.FrontSide });
const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; };
const box = (g, w, h, d, mat, x, y, z) => { const m = mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z); g.add(m); return m; };
const cyl = (g, rt, rb, h, mat, x, y, z, s = 8) => { const m = mesh(new THREE.CylinderGeometry(rt, rb, h, s), mat, x, y, z); g.add(m); return m; };
const jit = (geo, a, r = Math.random) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + (r() - .5) * a, p.getY(i) + (r() - .5) * a, p.getZ(i) + (r() - .5) * a); geo.computeVertexNormals(); return geo; };
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function vnoise(x, z, s = 0) { const h = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = h(xi, zi), b = h(xi + 1, zi), c = h(xi, zi + 1), d = h(xi + 1, zi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }

// ---------------------------------------------------------------- models
function buildModels(TPL) {
  const wood = M('#9b6a3d'), woodD = M('#6e4a2b'), stone = M('#8f8a82'), steel = M('#6f7c88', { m: .6, r: .4 }), gold = M('#f0c040', { m: .7, r: .3, e: '#6a4a00', ei: .3 }), red = M('#b84a3a');
  const it = (fn) => { const g = new THREE.Group(); fn(g); return g; };
  TPL.item_erde = it(g => g.add(mesh(jit(new THREE.DodecahedronGeometry(.17, 0), .06), M('#7a5a3a'), 0, .12, 0)));
  TPL.item_kobalt = it(g => { for (let i = 0; i < 3; i++) { const c = mesh(new THREE.OctahedronGeometry(.1 + i * .02, 0).scale(1, 1.8, 1), M('#3a7aff', { m: .3, r: .2, e: '#1040c0', ei: .5 }), (i - 1) * .08, .16, (i % 2) * .05); c.rotation.z = (i - 1) * .4; g.add(c); } });
  TPL.item_ferrit = it(g => g.add(mesh(jit(new THREE.IcosahedronGeometry(.16, 0), .05), M('#6a5a58', { m: .7, r: .35 }), 0, .14, 0)));
  TPL.item_sporen = it(g => { g.add(mesh(new THREE.SphereGeometry(.14, 8, 6).scale(1, 1.2, 1), M('#c050e0', { e: '#a020c0', ei: .8 }), 0, .16, 0)); for (let i = 0; i < 5; i++) g.add(mesh(new THREE.SphereGeometry(.03, 5, 4), M('#f0e0ff', { e: '#e0a0ff', ei: 1 }), Math.cos(i * 1.3) * .12, .2 + (i % 2) * .06, Math.sin(i * 1.3) * .12)); });
  TPL.item_obsidian = it(g => { const o = mesh(new THREE.TetrahedronGeometry(.2, 0), M('#2a2030', { m: .2, r: .05 }), 0, .14, 0); o.rotation.set(.4, .3, .2); g.add(o); });
  // Erzverkauf: market hut with scales and a big coin sign
  TPL.verkauf = it(g => {
    box(g, 1.9, .14, 1.9, stone, 0, .07, 0);
    for (const [x, z] of [[-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8]]) cyl(g, .06, .07, 1.9, woodD, x, 1.05, z, 6);
    const roof = mesh(new THREE.ConeGeometry(1.55, .8, 4), M('#c0392b'), 0, 2.35, 0); roof.rotation.y = Math.PI / 4; g.add(roof);
    box(g, 1.7, .5, .5, wood, 0, .45, .55); box(g, 1.8, .06, .6, M('#c49a66'), 0, .72, .55);
    cyl(g, .02, .02, .5, steel, .4, 1.0, .55, 5); box(g, .5, .02, .02, steel, .4, 1.25, .55);
    for (const x of [.17, .63]) { cyl(g, .1, .08, .03, gold, x, 1.05, .55, 10); }
    for (let i = 0; i < 5; i++) cyl(g, .07, .07, .03, gold, -.4 + (i % 3) * .05, .76 + i * .032, .5, 10);
    const sign = new THREE.Group(); sign.position.set(0, 1.6, .95); sign.name = 'verkauf_muenze'; g.add(sign);
    sign.add(mesh(new THREE.CylinderGeometry(.32, .32, .06, 20).rotateX(Math.PI / 2), gold)); sign.add(mesh(new THREE.TorusGeometry(.26, .025, 5, 20), M('#c0901a', { m: .7 })));
    box(g, 1.2, .5, .6, M('#d9b77a'), -.2, .4, -.55);
  });
  TPL.steinbrecher = it(g => {
    box(g, .9, .5, .9, steel, 0, .25, 0); box(g, .7, .08, .7, M('#3a3f44'), 0, .52, 0);
    const hop = mesh(new THREE.CylinderGeometry(.42, .2, .4, 4, 1, true), M('#8a939c', { m: .5, side: THREE.DoubleSide }), 0, .78, 0); hop.rotation.y = Math.PI / 4; g.add(hop);
    const jaw = new THREE.Group(); jaw.name = 'steinbrecher_backe'; jaw.position.set(0, .6, 0); g.add(jaw); box(jaw, .5, .12, .12, M('#c0a060', { m: .6 }), 0, 0, 0);
    cyl(g, .18, .18, .08, red, .5, .3, 0, 12).rotation.z = Math.PI / 2;
    for (const x of [-.3, .3]) box(g, .1, .1, .1, M('#2a2a2a'), x, .05, .45);
  });
  TPL.goldsieb = it(g => {
    for (const z of [-.35, .35]) { const r = mesh(new THREE.TorusGeometry(.3, .04, 4, 10, Math.PI), woodD, 0, .3, z); r.rotation.z = Math.PI; g.add(r); }
    const tray = new THREE.Group(); tray.name = 'goldsieb_wiege'; tray.position.y = .38; g.add(tray);
    box(tray, .8, .06, .7, wood, 0, 0, 0); for (const z of [-.33, .33]) box(tray, .8, .14, .04, wood, 0, .08, z); box(tray, .04, .14, .7, wood, -.38, .08, 0);
    for (let i = 0; i < 4; i++) box(tray, .03, .03, .62, M('#5a3a20'), -.25 + i * .15, .05, 0);
    tray.add(mesh(new THREE.CircleGeometry(.12, 10).rotateX(-Math.PI / 2), gold, .15, .04, .1));
    const pan = mesh(new THREE.CylinderGeometry(.22, .14, .07, 12, 1, true), M('#8a7050', { m: .5, side: THREE.DoubleSide }), .55, .1, .3); g.add(pan);
  });
  TPL.tiefbohrer = it(g => {
    box(g, 1.9, .2, 1.9, M('#55606a', { m: .4 }), 0, .1, 0);
    for (const [x, z] of [[-.6, -.6], [.6, -.6], [-.6, .6], [.6, .6]]) { const l = cyl(g, .05, .05, 3.2, steel, x * .7, 1.7, z * .7, 5); l.rotation.set(-z * .12, 0, x * .12); }
    for (let i = 0; i < 5; i++) { const y = .6 + i * .6, s = .95 - i * .1; for (const r of [0, 1, 2, 3]) { const b = box(g, s, .04, .04, steel, 0, y, 0); b.rotation.y = r * Math.PI / 2; b.position.set(Math.sin(r * Math.PI / 2) * s * .5, y, Math.cos(r * Math.PI / 2) * s * .5); } }
    box(g, .5, .25, .5, M('#e0a020', { m: .4 }), 0, 3.3, 0);
    const drill = new THREE.Group(); drill.name = 'tiefbohrer_bohrer'; g.add(drill);
    cyl(drill, .07, .07, 3.2, M('#9aa4ae', { m: .8, r: .2 }), 0, 1.7, 0, 6); const bit = mesh(new THREE.ConeGeometry(.16, .4, 6), M('#c0c8d0', { m: .9 }), 0, .2, 0); bit.rotation.x = Math.PI; drill.add(bit);
    box(g, .7, .6, .5, M('#c0392b'), .75, .5, .6); cyl(g, .08, .08, .7, M('#333'), .95, 1.1, .6, 6);
  });
  TPL.item_seife = it(g => { g.add(mesh(new THREE.BoxGeometry(.3, .12, .2), M('#f4e8c8', { r: .5 }), 0, .07, 0)); g.add(mesh(new THREE.SphereGeometry(.05, 6, 4), M('#ffffff', { t: .7 }), .08, .16, 0)); });
  TPL.chemielabor = it(g => {
    box(g, 1.8, .08, 1.0, M('#7a5a3a'), 0, .9, 0); for (const [x, z] of [[-.8, -.4], [.8, -.4], [-.8, .4], [.8, .4]]) box(g, .08, .9, .08, woodD, x, .45, z);
    box(g, 1.7, .05, .9, M('#d8d8d0'), 0, .3, 0);
    const glass = (c) => M(c, { t: .55, r: .1, e: c, ei: .4 });
    const flask = (x, z, c, h) => { const f = new THREE.Group(); f.position.set(x, .94, z); g.add(f); f.add(mesh(new THREE.SphereGeometry(.14, 10, 8), glass(c), 0, .14, 0)); f.add(mesh(new THREE.CylinderGeometry(.04, .04, h, 8), M('#cfefff', { t: .4 }), 0, .28 + h / 2, 0)); return f; };
    flask(-.5, 0, '#6af07a', .2); flask(.05, .15, '#f0a040', .3); flask(.5, -.1, '#7ab0ff', .25);
    const burner = cyl(g, .07, .09, .12, steel, .05, 1.0, .15, 8); burner.position.y = .97;
    const bub = new THREE.Group(); bub.name = 'labor_blase'; bub.position.set(.05, 1.25, .15); g.add(bub);
    for (let i = 0; i < 3; i++) bub.add(mesh(new THREE.SphereGeometry(.03, 5, 4), M('#ffffff', { t: .6 }), (i - 1) * .03, i * .08, 0));
    box(g, .5, .5, .3, M('#5a7a8a', { m: .3 }), -.6, 1.2, -.35); cyl(g, .03, .03, .5, steel, .6, 1.2, -.3, 5);
    box(g, .4, .04, .3, M('#f4e8c8'), .55, .3 + .06, 0);
  });
  TPL.ballon = it(g => {
    box(g, 2.6, .1, 2.6, M('#8a7a5a'), 0, .05, 0);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; cyl(g, .03, .03, .5, woodD, Math.cos(a) * 1.1, .3, Math.sin(a) * 1.1, 4); }
    const fly = new THREE.Group(); fly.name = 'ballon_flug'; g.add(fly);
    const basket = M('#a0703a'); box(fly, .9, .6, .9, basket, 0, .4, 0); for (let i = 0; i < 4; i++) box(fly, .95, .04, .95, woodD, 0, .15 + i * .15, 0);
    for (const [x, z] of [[-.4, -.4], [.4, -.4], [-.4, .4], [.4, .4]]) { const r = cyl(fly, .012, .012, 1.4, M('#c8b48a'), x * 1.4, 1.35, z * 1.4, 4); r.rotation.set(z * .5, 0, -x * .5); }
    cyl(fly, .1, .14, .2, steel, 0, 1.05, 0, 8);
    const fl = mesh(new THREE.ConeGeometry(.12, .45, 8), M('#ffb040', { e: '#ff7010', ei: 2.5, t: .85 }), 0, 1.35, 0); fl.name = 'ballon_flamme'; fly.add(fl);
    const env = new THREE.Group(); env.position.y = 3.4; env.name = 'ballon_huelle'; fly.add(env);
    const cols = ['#e8463a', '#ffd23a', '#3a8ae8', '#f4ebe0'];
    for (let i = 0; i < 12; i++) { const seg = mesh(new THREE.SphereGeometry(1.7, 4, 12, i / 12 * Math.PI * 2, Math.PI * 2 / 12, 0, Math.PI * .78), M(cols[i % 4], { side: THREE.DoubleSide, r: .7 }), 0, 0, 0); seg.scale.y = 1.15; env.add(seg); }
    env.add(mesh(new THREE.CylinderGeometry(.55, .35, .5, 12, 1, true), M('#e8463a', { side: THREE.DoubleSide }), 0, -1.75, 0));
  });
  // spaceship
  TPL.raumschiff = it(g => {
    const hull = M('#e8ecf0', { m: .5, r: .3 }), acc = M('#ff6a3a', { m: .3, r: .4 }), glass = M('#60c8ff', { m: .1, r: .05, e: '#1a5a8a', ei: .6 });
    const body = mesh(new THREE.CylinderGeometry(.55, .75, 4.2, 10).rotateX(Math.PI / 2), hull, 0, 1.3, 0); g.add(body);
    g.add(mesh(new THREE.ConeGeometry(.55, 1.6, 10).rotateX(Math.PI / 2), hull, 0, 1.3, 2.9));
    const cp = mesh(new THREE.SphereGeometry(.5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .8, 1.8), glass, 0, 1.75, .9); g.add(cp);
    for (const s of [-1, 1]) { const w = mesh(new THREE.BoxGeometry(2.6, .1, 1.6), hull, s * 1.6, 1.1, -.6); w.rotation.z = s * -.12; w.rotation.y = s * .25; g.add(w);
      g.add(mesh(new THREE.BoxGeometry(.4, .14, 1.0), acc, s * 2.8, .95, -.9)); g.add(mesh(new THREE.CylinderGeometry(.22, .28, 1.4, 8).rotateX(Math.PI / 2), M('#555c66', { m: .7 }), s * .9, 1.0, -1.8)); }
    for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(.08, .9, .9), acc, s * .3, 1.95, -1.6));
    const flame = new THREE.Group(); flame.name = 'schiff_flamme'; g.add(flame);
    for (const x of [-.9, 0, .9]) flame.add(mesh(new THREE.ConeGeometry(.2, .7, 8).rotateX(-Math.PI / 2), M('#7ae0ff', { e: '#40c0ff', ei: 2.5, t: .8 }), x, x ? 1.0 : 1.3, x ? -2.8 : -2.6));
    for (const [x, z] of [[-.7, 1.2], [.7, 1.2], [0, -1.4]]) { cyl(g, .05, .05, .8, M('#444'), x, .4, z, 5); cyl(g, .18, .2, .06, M('#444'), x, .03, z, 8); }
    g.add(mesh(new THREE.BoxGeometry(.5, .04, .9), acc, 0, 1.3 + .58, .2));
  });
  for (const k of ['item_erde', 'item_kobalt', 'item_ferrit', 'item_sporen', 'item_obsidian', 'item_seife', 'verkauf', 'steinbrecher', 'goldsieb', 'tiefbohrer', 'raumschiff', 'chemielabor', 'ballon']) TPL[k].traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
}

// ---------------------------------------------------------------- planets
const BIOMES = [
  { id: 'eis', name: 'Eiswelt', icon: '❄️', ground: ['#e8f4fa', '#b4d2e6', '#8fb4d0'], sky: '#a8d0ee', fog: '#d0e6f4', flora: ['#7fd0ff', '#e8f8ff', '#5a8ae0', '#c0f0ff'], res: 'kobalt', hazard: 'Eiseskälte', g: .85, amp: 3.2 },
  { id: 'wueste', name: 'Wüstenwelt', icon: '🏜️', ground: ['#e8b468', '#cf8f4c', '#b0703a'], sky: '#f4cf98', fog: '#ecc088', flora: ['#5a8a3a', '#d06030', '#f0d070', '#8a5a2a'], res: 'ferrit', hazard: 'Hitze', g: 1.1, amp: 2.4 },
  { id: 'gift', name: 'Giftwelt', icon: '☣️', ground: ['#7a9a3a', '#5a7a2a', '#46602a'], sky: '#b4d068', fog: '#a2c058', flora: ['#c050e0', '#e0f040', '#40e0a0', '#ff70c0'], res: 'sporen', hazard: 'Giftgas', g: 1.0, amp: 2.8 },
  { id: 'urwald', name: 'Urwaldwelt', icon: '🌴', ground: ['#4a9a4a', '#337a3a', '#2a6030'], sky: '#94dcc8', fog: '#86c4b2', flora: ['#ff5a8a', '#ffd040', '#30c0ff', '#ff9a30'], res: 'kristall', hazard: null, g: .95, amp: 3.6 },
  { id: 'vulkan', name: 'Vulkanwelt', icon: '🌋', ground: ['#4a3a3a', '#2e2428', '#6a3a2a'], sky: '#5a2a28', fog: '#4a2420', flora: ['#ff6a20', '#ffc040', '#c02010', '#ff9050'], res: 'obsidian', hazard: 'Lavahitze', g: 1.2, amp: 4.2, glow: true },
  { id: 'exot', name: 'Exotische Welt', icon: '🔮', ground: ['#9a70d0', '#7a50b0', '#c090e0'], sky: '#2a1a4a', fog: '#3a2a5a', flora: ['#40ffd0', '#ff40c0', '#ffff60', '#60a0ff'], res: 'gold', hazard: 'Strahlung', g: .7, amp: 3.0, glow: true },
];
const SYL = ['Ka', 'Ve', 'Lo', 'Zu', 'Mi', 'Tor', 'Ra', 'Xe', 'No', 'Sil', 'Ar', 'Que', 'Dra', 'El', 'Yo', 'Fen'], END = ['ra', 'nis', 'tor', 'on', 'ia', 'us', 'ex', 'ar'], NUM = ['', ' II', ' IV', ' Prime', ' VII', ''];
const FLORA_A = ['Glimmer', 'Stachel', 'Leucht', 'Kugel', 'Schirm', 'Feder', 'Kristall', 'Flimmer', 'Sporen', 'Nebel'], FLORA_B = ['blume', 'pilz', 'gras', 'busch', 'palme', 'farn', 'kelch', 'rohr'];
const FAUNA_A = ['Hüpf', 'Glimmer', 'Panzer', 'Lang', 'Kugel', 'Stachel', 'Summ', 'Flausch', 'Horn', 'Watschel'], FAUNA_B = ['läufer', 'kriecher', 'grazer', 'hüpfer', 'stapfer', 'trottel', 'springer', 'schnauzer'];
const usedNames = new Set();
export const PLANETS = BIOMES.map((b, i) => { const r = rng(7919 * (i + 3) + 17); r(); r();
  const pick = a => a[Math.floor(r() * a.length)];
  let name = pick(SYL) + pick(END) + pick(NUM); while (usedNames.has(name)) name = pick(SYL) + pick(SYL).toLowerCase() + pick(END); usedNames.add(name);
  return { i, name, biome: b, seed: 5000 + i * 131, flora: Array.from({ length: 4 }, (_, k) => ({ id: k, name: pick(FLORA_A) + pick(FLORA_B), r: r(), r2: r(), col: b.flora[k % b.flora.length], col2: pick(b.flora), shape: Math.floor(r() * 4), h: .6 + r() * 2.4 })),
    fauna: Array.from({ length: 3 }, (_, k) => ({ id: k, name: pick(FAUNA_A) + pick(FAUNA_B), size: .4 + r() * .9, legs: [2, 4, 6][Math.floor(r() * 3)], col: `hsl(${Math.floor(r() * 360)},${50 + r() * 40}%,${45 + r() * 20}%)`, col2: pick(b.flora), neck: r(), horns: r() > .5, speed: 1 + r() * 2 })) }; });
export const PLANET_ORIGIN = i => new THREE.Vector3(3000 + i * 600, 0, 0);
const PR = 66;
function planetH(p, x, z) {   // x,z relative to the planet's centre
  const s = p.seed, a = p.biome.amp;
  let h = (vnoise(x / 16, z / 16, s) - .5) * a * 2 + (vnoise(x / 6, z / 6, s + 1) - .5) * a * .5;
  if (p.biome.id === 'vulkan') h += 7 * Math.exp(-((x - 30) ** 2 + (z + 25) ** 2) / 120) - 3 * Math.exp(-((x - 30) ** 2 + (z + 25) ** 2) / 12);
  if (p.biome.id === 'eis') h += Math.max(0, vnoise(x / 9, z / 9, s + 3) - .65) * 14;

  h *= Math.min(1, Math.hypot(x, z - 6) / 10 + .15);   // flat landing site
  return h + a + .6;   // keep the ground above 0 everywhere
}

export class Planet {
  constructor(p, ctx) {
    this.p = p; this.ctx = ctx; const o = PLANET_ORIGIN(p.i), b = p.biome, R = rng(p.seed);
    const g = new THREE.Group(); g.position.copy(o); this.g = g; this.o = o;
    // ground
    const geo = new THREE.PlaneGeometry(PR * 2 + 20, PR * 2 + 20, 120, 120).rotateX(-Math.PI / 2), pp = geo.attributes.position;
    for (let i = 0; i < pp.count; i++) pp.setY(i, planetH(p, pp.getX(i), pp.getZ(i)));
    const ng = geo.toNonIndexed(), np = ng.attributes.position, cols = new Float32Array(np.count * 3), c = new THREE.Color(), cs = b.ground.map(x => new THREE.Color(x));
    for (let i = 0; i < np.count; i += 3) { const y = (np.getY(i) + np.getY(i + 1) + np.getY(i + 2)) / 3, x = np.getX(i), z = np.getZ(i);
      c.copy(cs[y > b.amp * .9 ? 2 : vnoise(x / 4, z / 4, p.seed + 9) > .5 ? 0 : 1]).multiplyScalar(.9 + vnoise(x * .4, z * .4, 3) * .2);
      if (b.id === 'vulkan' && Math.hypot(x - 30, z + 25) < 3.5) c.set('#ff5010');
      for (let k = 0; k < 3; k++) cols.set([c.r, c.g, c.b], (i + k) * 3); }
    ng.setAttribute('color', new THREE.BufferAttribute(cols, 3)); ng.computeVertexNormals();
    const ground = new THREE.Mesh(ng, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .95 })); ground.receiveShadow = true; ground.visible=false; g.add(ground);
    // sky: big dome, a giant planet with a ring, stars when the sky is dark
    const dome = new THREE.Mesh(new THREE.SphereGeometry(320, 24, 12), new THREE.MeshBasicMaterial({ color: b.sky, side: THREE.BackSide, fog: false })); g.add(dome);
    const gas = new THREE.SphereGeometry(40, 64, 64), bands = [], baseCol = new THREE.Color(b.flora[1]), mist = new THREE.Color('#fff2da');
    for(let i=0;i<gas.attributes.position.count;i++){
      const v=new THREE.Vector3().fromBufferAttribute(gas.attributes.position,i).normalize();
      const lat=v.y+.021*Math.sin(v.x*9+v.y*4)+.011*Math.cos(v.z*19);
      const tone=baseCol.clone().lerp(mist,.34+.13*Math.sin(lat*35)+.08*Math.cos(lat*75));
      tone.multiplyScalar(.24+.79*Math.max(0,v.x*.45+v.y*.62+v.z*.64));
      bands.push(tone.r,tone.g,tone.b);
    }
    gas.setAttribute('color',new THREE.Float32BufferAttribute(bands,3));
    const big = new THREE.Mesh(gas, new THREE.MeshBasicMaterial({vertexColors:true,fog:false})); big.position.set(-120, 90, -200); g.add(big);
    const ring = new THREE.Mesh(new THREE.RingGeometry(55, 75, 48), new THREE.MeshBasicMaterial({ color: b.flora[2], transparent: true, opacity: .5, side: THREE.DoubleSide, fog: false })); ring.position.copy(big.position); ring.rotation.set(1.2, .3, 0); g.add(ring);
    if (b.glow || b.id === 'eis') { const sp = []; for (let i = 0; i < 900; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(300); if (v.y > 10) sp.push(v.x, v.y, v.z); }
      const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); g.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#fff', size: 1.3, sizeAttenuation: false, fog: false, transparent: true, opacity: b.glow ? 1 : .35 }))); }
    // ship at the landing site
    const ship = ctx.models.clone('raumschiff'); ship.position.set(0, planetH(p, 0, 6), 6); ship.rotation.y = Math.PI * .8; g.add(ship); this.ship = ship;
    // flora
    this.plants = [];
    for (let i = 0; i < 140; i++) { const a = R() * Math.PI * 2, rr = 8 + R() * (PR - 14), x = Math.cos(a) * rr, z = Math.sin(a) * rr, sp = p.flora[Math.floor(R() * 4)];
      const o2 = this.plant(sp, R); o2.position.set(x, planetH(p, x, z), z); o2.rotation.y = R() * 6; const s = .7 + R() * .6; o2.scale.setScalar(s); g.add(o2); this.plants.push({ obj: o2, sp, x: o.x + x, z: o.z + z }); }
    // creatures
    this.animals = [];
    for (const sp of p.fauna) for (let k = 0; k < 3; k++) { const a = R() * 6.28, rr = 12 + R() * (PR - 22), x = Math.cos(a) * rr, z = Math.sin(a) * rr;
      const c2 = this.creature(sp); c2.position.set(x, planetH(p, x, z), z); g.add(c2); this.animals.push({ obj: c2, sp, tx: x, tz: z, rest: R() * 3, t: R() * 9 }); }
    // resources and life-support plants
    this.nodes = [];
    const resMat = M(ITEMS[b.res].color, { m: .4, r: .3, e: ITEMS[b.res].color, ei: .25 });
    for (let i = 0; i < 26; i++) { const a = i * 2.39 + R(), rr = 9 + R() * (PR - 16), x = Math.cos(a) * rr, z = Math.sin(a) * rr;
      const n = new THREE.Group(); for (let k = 0; k < 3; k++) { const cr = mesh(new THREE.OctahedronGeometry(.25 + R() * .25, 0).scale(1, 1.8, 1), resMat, (R() - .5) * .6, .3, (R() - .5) * .6); cr.rotation.set(R() - .5, R() * 3, R() - .5); n.add(cr); }
      n.position.set(x, planetH(p, x, z), z); g.add(n); this.nodes.push({ place: 'planet', obj: n, x: o.x + x, z: o.z + z, item: b.res, amount: 3, regrow: 0, name: ITEMS[b.res].name });
    }
    if (b.hazard) for (let i = 0; i < 10; i++) { const a = i * 1.7 + R(), rr = 10 + R() * (PR - 18), x = Math.cos(a) * rr, z = Math.sin(a) * rr;
      const n = new THREE.Group(); n.add(mesh(new THREE.CylinderGeometry(.04, .06, .7, 5), M('#3a8a5a'), 0, .35, 0));
      const bub = mesh(new THREE.SphereGeometry(.28, 10, 8), M('#9ff0ff', { e: '#40c8ff', ei: .9, t: .8 }), 0, .85, 0); bub.name = 'blase'; n.add(bub);
      n.position.set(x, planetH(p, x, z), z); g.add(n); this.nodes.push({ place: 'planet', obj: n, x: o.x + x, z: o.z + z, item: 'life', amount: 1, regrow: 0, name: 'Sauerstoffblase' }); }
    g.traverse(m => { if (m.isMesh && m.material.fog !== false && !m.material.transparent) m.castShadow = true; });
  }
  plant(sp, R) {
    const g = new THREE.Group(), glow = this.p.biome.glow, mat = M(sp.col, { e: glow ? sp.col : '#000', ei: glow ? .6 : 1 }), stem = M(new THREE.Color(sp.col2).multiplyScalar(.6).getStyle());
    const h = sp.h;
    if (sp.shape === 0) { g.add(mesh(new THREE.CylinderGeometry(.05, .09, h, 5), stem, 0, h / 2, 0)); g.add(mesh(new THREE.SphereGeometry(.35 + sp.r * .4, 8, 6, 0, 6.3, 0, 1.6), mat, 0, h, 0)); }
    else if (sp.shape === 1) { for (let i = 0; i < 5; i++) { const s = mesh(new THREE.ConeGeometry(.08, h * (.6 + sp.r2 * .5), 5), mat, Math.cos(i * 1.26) * .15, h * .35, Math.sin(i * 1.26) * .15); s.rotation.set(Math.sin(i * 1.26) * .3, 0, -Math.cos(i * 1.26) * .3); g.add(s); } }
    else if (sp.shape === 2) { g.add(mesh(new THREE.CylinderGeometry(.07, .1, h, 5), stem, 0, h / 2, 0)); for (let i = 0; i < 6; i++) { const l = mesh(new THREE.BoxGeometry(.9, .03, .22), mat, Math.cos(i) * .4, h - .05, Math.sin(i) * .4); l.rotation.set(0, -i, -.35); g.add(l); } }
    else { g.add(mesh(jit(new THREE.IcosahedronGeometry(.45 + sp.r * .4, 0), .1, R), mat, 0, .4, 0)); for (let i = 0; i < 4; i++) g.add(mesh(new THREE.SphereGeometry(.08, 5, 4), M(sp.col2, { e: sp.col2, ei: .8 }), Math.cos(i * 1.6) * .4, .7, Math.sin(i * 1.6) * .4)); }
    detail(g,(b,p,t,hp)=>{
      if(sp.shape===0){
        const r=.35+sp.r*.4;
        for(let i=0;i<7;i++)p(sp.col2,.7*r*Math.sin(i*.898),h+.7*r,.7*r*Math.cos(i*.898),.08,.068,.08);
        t(sp.col2,0,h,0,r*.96,.04,r*.96);
      }
      if(sp.shape===1)p(sp.col,0,.16,0,.24,.27,.24);
      if(sp.shape===2)p(sp.col2,0,h+.066,0,.21,.22,.21);
      for(let i=0;i<5;i++)p(sp.col2,.179*Math.cos(i*1.257),.13,.179*Math.sin(i*1.257),.06,.27,.08,.82,-i*1.257+1.57);
    });
    return g;
  }
  creature(sp) {
    const g = new THREE.Group(), s = sp.size, body = M(sp.col), acc = M(sp.col2), eye = M('#111'), white = M('#fff');
    const inner = new THREE.Group(); inner.name = 'koerper'; g.add(inner);
    const legH = s * (.5 + (sp.legs === 2 ? .4 : 0));
    inner.add(mesh(new THREE.SphereGeometry(s * .5, 10, 8).scale(1, .8, sp.legs === 6 ? 1.7 : 1.3), body, 0, legH + s * .35, 0));
    const neck = sp.neck * s * .8, head = new THREE.Group(); head.position.set(0, legH + s * .5 + neck, s * .6 + neck * .3); inner.add(head);
    if (neck > .1) { const n = mesh(new THREE.CylinderGeometry(s * .1, s * .14, neck + .1, 6), body, 0, legH + s * .45 + neck / 2, s * .55); n.rotation.x = .4; inner.add(n); }
    head.add(mesh(new THREE.SphereGeometry(s * .28, 8, 6), body)); head.add(mesh(new THREE.SphereGeometry(s * .14, 6, 5), acc, 0, -s * .06, s * .22));
    for (const x of [-1, 1]) { head.add(mesh(new THREE.SphereGeometry(s * .08, 6, 5), white, x * s * .13, s * .1, s * .2)); head.add(mesh(new THREE.SphereGeometry(s * .045, 5, 4), eye, x * s * .14, s * .11, s * .26)); if (sp.horns) { const hn = mesh(new THREE.ConeGeometry(s * .05, s * .3, 5), acc, x * s * .15, s * .3, 0); hn.rotation.z = -x * .4; head.add(hn); } }
    const legs = []; const pairs = sp.legs / 2;
    for (let k = 0; k < pairs; k++) for (const x of [-1, 1]) { const leg = new THREE.Group(); const hip=legH+s*.21;
      leg.position.set(x*s*.269,hip,pairs===1?0:(k/(pairs-1)-.5)*s*(sp.legs===6?.97:.67));
      detail(leg,(b,p,t)=>{
        p(sp.col,0,-s*.087,0,s*.145,s*.246,s*.153);
        t(sp.col2,0,-hip*.6,0,s*.067,hip*.72,s*.067);
        p(sp.col2,0,-hip+s*.063,s*.042,s*.107,s*.084,s*.148);
      }); inner.add(leg); legs.push(leg); }
    const tail = mesh(new THREE.ConeGeometry(s * .1, s * .5, 5), acc, 0, legH + s * .4, -s * .7); tail.rotation.x = -1.9; inner.add(tail);
    detail(inner,(b,p)=>{
      for(let i=0;i<5;i++){
        const z=(i-2)*.219;
        p(sp.col2,0,legH+s*(.697-.47*z*z),z*s,s*.078,s*(.22-.035*i),s*.153,-.36);
      }
      for(const x of [-1,1])for(let i=0;i<4;i++)p(sp.col2,x*s*(.478-.031*Math.abs(i-1.5)),legH+s*.452,(i-1.5)*s*.18,.037*s,.079*s,.053*s,.35);
    });
    detail(head,(b,p)=>{for(const x of [-1,1]){
      p(0xffffff,x*.14*s,.133*s,.298*s,.015*s,.015*s,.015*s);
      p(sp.col2,x*.26*s,.105*s,0,.136*s,.052*s,.108*s,0,0,x*.51);
    }});
    g.userData.legs = legs; g.userData.head = head; return g;
  }
  drawOutpost(n) {
    this.out?.removeFromParent(); const g = new THREE.Group(), x = 6, z = 1; g.position.set(x, planetH(this.p, x, z), z); this.g.add(g); this.out = g;
    const st = M('#c8ccd2', { m: .5, r: .35 }), acc = M('#ff6a3a');
    g.add(mesh(new THREE.CylinderGeometry(1.1, 1.2, .3, 10), st, 0, .15, 0)); g.add(mesh(new THREE.SphereGeometry(.8, 12, 8, 0, 6.3, 0, 1.6), M('#9fd8ff', { t: .6, e: '#2a6a9a', ei: .4 }), 0, .3, 0));
    for (let k = 0; k < n; k++) { const d = new THREE.Group(); d.position.set(Math.cos(k * 2.1) * 1.8, 0, Math.sin(k * 2.1) * 1.8); g.add(d); d.add(mesh(new THREE.BoxGeometry(.6, .2, .6), st, 0, .1, 0));
      for (const [a, b] of [[-.2, -.2], [.2, -.2], [0, .25]]) d.add(mesh(new THREE.CylinderGeometry(.03, .03, 1.6, 4), st, a, .9, b)); const bit = mesh(new THREE.CylinderGeometry(.06, .06, 1.8, 6), acc, 0, .9, 0); bit.name = 'bohr'; d.add(bit); }
    g.add(mesh(new THREE.CylinderGeometry(.02, .02, 2, 4), st, -.9, 1.3, 0)); g.add(mesh(new THREE.SphereGeometry(.08, 6, 5), M('#7dff6a', { e: '#40ff40', ei: 2 }), -.9, 2.3, 0));
  }
  ground(x, z) { return planetH(this.p, x - this.o.x, z - this.o.z); }
  blocked(x, z) { return Math.hypot(x - this.o.x, z - this.o.z) > PR - 2; }
  update(dt, t, player) {
    const P = player.pos;
    for (const a of this.animals) { const o = a.obj; a.t += dt;
      const dx = a.tx - o.position.x, dz = a.tz - o.position.z, d = Math.hypot(dx, dz), near = Math.hypot(this.o.x + o.position.x - P.x, this.o.z + o.position.z - P.z);
      if (near < 3) { const ax = o.position.x - (P.x - this.o.x), az = o.position.z - (P.z - this.o.z), l = Math.hypot(ax, az) || 1; a.tx = o.position.x + ax / l * 8; a.tz = o.position.z + az / l * 8; a.rest = 0; }
      let moving = false;
      if (d > .3 && a.rest <= 0) { const sp = a.sp.speed * (near < 3 ? 2.2 : 1) * dt; o.position.x += dx / d * Math.min(sp, d); o.position.z += dz / d * Math.min(sp, d); o.rotation.y = Math.atan2(dx, dz); moving = true; }
      else if ((a.rest -= dt) < -4 + Math.random()) { const ang = Math.random() * 6.28, r = 4 + Math.random() * 10; a.tx = Math.max(-PR + 10, Math.min(PR - 10, o.position.x + Math.cos(ang) * r)); a.tz = Math.max(-PR + 10, Math.min(PR - 10, o.position.z + Math.sin(ang) * r)); a.rest = 1 + Math.random() * 4; }
      o.position.y = planetH(this.p, o.position.x, o.position.z);
      const L = o.userData.legs; for (let i = 0; i < L.length; i++) L[i].rotation.x = moving ? Math.sin(a.t * 9 * a.sp.speed + (i % 2) * Math.PI + Math.floor(i / 2)) * .6 : 0;
      o.getObjectByName('koerper').position.y = moving ? Math.abs(Math.sin(a.t * 9 * a.sp.speed)) * .06 : Math.sin(a.t * 2) * .02;
      o.userData.head.rotation.y = moving ? 0 : Math.sin(a.t * .8) * .5; }
    for (const pl of this.plants) if (pl.sp.shape === 2 || pl.sp.shape === 0) pl.obj.rotation.z = Math.sin(t * 1.3 + pl.x) * .03;
    for (const n of this.nodes) { if (n.item === 'life' && n.amount > 0) { const b = n.obj.getObjectByName('blase'); if (b) b.position.y = .85 + Math.sin(t * 2 + n.x) * .08; } }
    const f = this.ship.getObjectByName('schiff_flamme'); if (f) f.visible = false;
    this.out?.traverse(o => { if (o.name === 'bohr') o.rotation.y += dt * 6; });
  }
  dispose() { this.g.traverse(o => { if (o.isMesh || o.isPoints) { o.geometry?.dispose(); } }); this.g.removeFromParent(); }
}

// =====================================================================================
export function createV10(ctx) {
  const { scene, camera, player, state, give, toast, sound, particles, physics, nature, terrain, places, $, cv } = ctx;
  for (const k of Object.keys(ITEMS)) state.inv[k] ||= 0;
  state.money ||= 0; state.up ||= {}; state.dig ||= []; state.disc ||= {}; state.life ??= 1; state.outposts ||= {}; state.visited ||= [];
  const css = document.createElement('style');
  css.textContent = `#money{position:fixed;top:54px;left:50%;transform:translateX(-50%);padding:6px 12px;font-weight:800;font-size:15px;display:flex;gap:6px;align-items:center;cursor:pointer;z-index:4}
  #money b{color:#ffd23a}#lifeBar{position:fixed;left:50%;bottom:58px;transform:translateX(-50%);display:flex;gap:8px;align-items:center;padding:7px 12px;font-size:13px;font-weight:700}
  #lifeBar .vb{width:170px;height:9px;border-radius:5px;background:rgba(0,0,0,.4);overflow:hidden}#lifeFill{height:100%;background:#5fd0ff;transition:width .4s}
  #toolHint select,#toolHint button{font:inherit;background:#14343c;color:white;border:1px solid #437378;border-radius:7px;padding:6px}
  #toolHint{pointer-events:auto;z-index:15;max-width:95vw;width:max-content;position:fixed;left:50%;top:104px;transform:translateX(-50%);padding:8px 14px;font-weight:700;font-size:13.5px}
  .v10m{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(5,8,14,.55);z-index:30}
  .v10m>div{width:min(760px,calc(100vw - 28px));max-height:calc(100vh - 60px);overflow:auto;padding:18px 20px}
  .v10m h2{margin:0 0 4px;font-size:22px}.v10m .sub{color:var(--quiet);margin-bottom:12px;font-size:13.5px}
  .v10m .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;margin:8px 0 14px}
  .v10m .card{border:1px solid var(--line);border-radius:12px;padding:10px;background:rgba(255,255,255,.04);display:flex;flex-direction:column;gap:5px}
  .v10m .card b{font-size:15px}.v10m .card small{color:var(--quiet);line-height:1.35}
  .v10m button.go{border:0;border-radius:9px;padding:7px 10px;font-weight:800;background:var(--accent);color:#1a1108;cursor:pointer;margin-top:auto}
  .v10m button.go:disabled{opacity:.4;cursor:default}.v10m .x{float:right;border:0;background:none;color:var(--ink);font-size:22px;cursor:pointer}
  .v10m .sell{display:flex;flex-wrap:wrap;gap:6px}.v10m .sell button{border:1px solid var(--line);background:rgba(255,255,255,.06);color:var(--ink);border-radius:9px;padding:5px 9px;cursor:pointer;font-weight:700}
  #warp{position:fixed;inset:0;z-index:40;pointer-events:none;opacity:0;transition:opacity .5s;background:radial-gradient(circle,#fff 0,#7ac8ff 8%,#102040 40%,#000 75%)}#warp.on{opacity:1}
  #warp i{position:absolute;left:50%;top:50%;width:2px;height:80px;background:linear-gradient(#fff0,#fff);transform-origin:0 0;animation:warpL .5s linear infinite}
  @keyframes warpL{from{transform:rotate(var(--a)) translateY(20px) scaleY(.2);opacity:0}to{transform:rotate(var(--a)) translateY(60vmax) scaleY(1.5);opacity:1}}`;
  document.head.appendChild(css);
  const div = (id, cls, html = '') => { const d = document.createElement('div'); d.id = id; if (cls) d.className = cls; d.innerHTML = html; document.body.appendChild(d); return d; };
  const moneyEl = div('money', 'panel', ''); moneyEl.title = 'Taler · L öffnet den Laden'; moneyEl.onclick = () => openShop();
  const lifeEl = div('lifeBar', 'panel hidden', '<span>🫧</span><span id="lifeTxt">Lebenserhaltung</span><div class="vb"><div id="lifeFill"></div></div>');
  const hintEl = div('toolHint', 'panel hidden');
  const warp = div('warp', '', Array.from({ length: 60 }, (_, i) => `<i style="--a:${i * 6}deg;animation-delay:${(i * 37 % 50) / 100}s"></i>`).join(''));
  const renderMoney = () => { moneyEl.innerHTML = `🪙 <b>${Math.floor(state.money)}</b> Taler`; };
  renderMoney();
  const spend = n => { if (state.money < n) { toast(`Dafür brauchst du ${n} Taler.`, true); sound.error?.(); return false; } state.money -= n; renderMoney(); ctx.markDirty(); return true; };
  const earn = n => { state.money += n; renderMoney(); ctx.markDirty(); };

  // ------------------------------------------------ upgrades
  const lvl = id => state.up[id] || 0;
  const beltBase = new Map(); for (const [k, d] of Object.entries(BUILDINGS)) if (d.kind === 'belt' && d.speed) beltBase.set(k, d.speed);
  const applyUpgrades = () => { for (const [k, s] of beltBase) BUILDINGS[k].speed = s * (1 + .2 * lvl('band')); };
  applyUpgrades();

  // ------------------------------------------------ shop
  let shopEl = null;
  function openShop() {
    shopEl?.remove();
    const sellable = Object.keys(PRICE).filter(k => state.inv[k] > 0);
    const total = sellable.reduce((s, k) => s + PRICE[k] * state.inv[k], 0);
    shopEl = div('shop', 'v10m', `<div class="panel"><button class="x">×</button><h2>🪙 Minen-Laden</h2><div class="sub">Du hast <b style="color:#ffd23a">${Math.floor(state.money)} Taler</b>. Verkaufe Rohstoffe am Erzverkauf (auch per Band) und kaufe Upgrades.</div>
      <h3>Verkaufen</h3><div class="sell">${sellable.length ? sellable.map(k => `<button data-s="${k}" title="${PRICE[k]} Taler pro Stück">${ITEM_ICONS[k] || ''} ${state.inv[k]} ${ITEMS[k].name} → ${PRICE[k] * state.inv[k]}</button>`).join('') + `<button data-s="__all">Alles verkaufen → ${total}</button>` : '<span style="color:var(--quiet)">Nichts zu verkaufen.</span>'}</div>
      <h3>Upgrades</h3><div class="grid">${UPGRADES.map(u => { const l = lvl(u.id), c = u.cost[l]; return `<div class="card"><b>${u.icon} ${u.name} ${'★'.repeat(l)}${'☆'.repeat(u.max - l)}</b><small>${l ? 'Jetzt: ' + u.desc(l) + '<br>' : ''}${l < u.max ? 'Nächste Stufe: ' + u.desc(l + 1) : 'Maximal ausgebaut'}</small>${l < u.max ? `<button class="go" data-u="${u.id}" ${state.money < c ? 'disabled' : ''}>Kaufen: ${c} Taler</button>` : ''}</div>`; }).join('')}</div>
      <h3>Rohstoffe kaufen</h3><div class="sell">${BUY.map(([k, n, c], i) => `<button data-b="${i}" ${state.money < c ? 'disabled' : ''}>${ITEM_ICONS[k] || ''} ${n} ${ITEMS[k].name} für ${c}</button>`).join('')}</div></div>`);
    shopEl.querySelector('.x').onclick = () => shopEl.remove(); shopEl.onclick = e => { if (e.target === shopEl) shopEl.remove(); };
    shopEl.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const ks = b.dataset.s === '__all' ? Object.keys(PRICE).filter(k => state.inv[k] > 0) : [b.dataset.s]; let got = 0;
      for (const k of ks) { const n = state.inv[k]; if (!n) continue; ctx.spendItem(k, n); got += n * PRICE[k]; } if (got) { earn(got); sound.jingle?.(); toast(`Verkauft für ${got} Taler`); } openShop(); });
    shopEl.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { const u = UPGRADES.find(u => u.id === b.dataset.u), l = lvl(u.id); if (l >= u.max || !spend(u.cost[l])) return;
      state.up[u.id] = l + 1; applyUpgrades(); sound.jingle?.(); toast(`${u.name} Stufe ${l + 1}: ${u.desc(l + 1)}`); openShop(); });
    shopEl.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { const [k, n, c] = BUY[+b.dataset.b]; if (!spend(c)) return; give(k, n); sound.pop?.(player.pos.x, player.pos.y, player.pos.z); openShop(); });
  }
  const isOpen = () => !!document.querySelector('.v10m');
  const closeAll = () => { document.querySelectorAll('.v10m').forEach(e => e.remove()); };

  // ------------------------------------------------ selling building: sells everything delivered
  let sellT = 0;
  function sellTick(dt) {
    if (ctx.coop.isGuest) return; sellT -= dt; if (sellT > 0) return; sellT = .5;
    for (const b of ctx.world.buildings) if (b.type === 'verkauf') { let got = 0;
      for (const [k, n] of Object.entries(b.store)) if (n > 0) { got += (PRICE[k] || 1) * n; b.store[k] = 0; }
      if (got) { earn(got); state.stats.sold = (state.stats.sold || 0) + got; particles.sparks?.(b.x + 1, b.y + 1.6, b.z + 1, Math.min(14, 3 + got / 4)); if (Math.hypot(b.x + 1 - player.pos.x, b.z + 1 - player.pos.z) < 16) sound.pop?.(b.x + 1, b.y + 1, b.z + 1); } }
  }
  function harvestBonus(k, pos) { const l = lvl('hacke'); if (l && Math.random() < .3 * l) { physics.spawn(k, { x: pos.x, y: pos.y + .4, z: pos.z }, { x: (Math.random() - .5) * 2, y: 4, z: (Math.random() - .5) * 2 }); particles.sparks?.(pos.x, pos.y + .3, pos.z, 4); } }

  // ================================================ TERRAFORMING
  let fill16='erde';
  let tool = 0; const TOOLS = ['', 'Graben', 'Aufschütten', 'Ebnen', 'Seitwärts · zum Hang drehen und klicken'];
  const ring = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd23a', transparent: true, opacity: .8, depthTest: false }));
  ring.renderOrder = 9; ring.visible = false; scene.add(ring);
  let hit = null, holding = false, holdT = 0, flatY = null;
  const mouse = new THREE.Vector2(); cv.addEventListener('pointermove', e => { mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); });
  function refreshMesh(x0,z0,x1,z1){
    if(ctx.world?.street60)ctx.world.dig60=(ctx.world.dig60||0)+1;
    terrain.refresh(x0,z0,x1,z1);
    // physics heightfield
    const hf = physics.hf, HH = physics.hfH;
    if (hf) { for (let z = Math.floor(z0); z <= Math.ceil(z1); z++) for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const i = x + HH, j = HH - z; if (hf.data[i] && hf.data[i][j] !== undefined) hf.data[i][j] = height(x, z); } hf.update(); }
  }
  // dig or fill at x,z. s = -1 dig, +1 fill, 0 flatten towards y
  function applyDig(x, z, s, power, fy) {
    const r = 1.7 + .45 * power, amt = .45 * (1 + .25 * power); let vol = 0;
    digState.on = true;
    for (let iz = Math.floor(z - r); iz <= Math.ceil(z + r); iz++) for (let ix = Math.floor(x - r); ix <= Math.ceil(x + r); ix++) {
      const d = Math.hypot(ix - x, iz - z); if (d > r) continue;
      const gx = ix + HALF_N, gz = iz + HALF_N; if (gx < 0 || gz < 0 || gx > TN || gz > TN) continue;
      const w = (1 - d / r) ** 1.5, o = gz * DIGW + gx, base = height0(ix, iz), cur = base + DIG[o];
      let target = s === 0 ? cur + Math.max(-amt * w, Math.min(amt * w, fy - cur)) : cur + s * amt * w;
      target = Math.min(base + 40, Math.max(base - 60, target));   // dig up to 60 m deep, pile up to 40 m high
      vol += Math.abs(target - cur); DIG[o] = target - base;
    }
    for (let tz = Math.floor(z - r); tz <= Math.ceil(z + r); tz++) for (let tx = Math.floor(x - r); tx <= Math.ceil(x + r); tx++) if (Math.abs(digAt(tx + .5, tz + .5)) > .12) nature.clearTile(tx, tz);
    refreshMesh(x - r - 1, z - r - 1, x + r + 1, z + r + 1);
    digHook?.('apply', x, z, r);
    return vol;
  }
  function erosion(x,z){
    if(!Number.isInteger(x)||!Number.isInteger(z)||Math.abs(z)>=HALF_N-1||Math.abs(x)>=HALF_N-1)return;
    const i=(z+HALF_N)*DIGW+x+HALF_N;
    if(Math.abs(DIG[i])>.32)return;
    digState.on=true;DIG[i]-=.04;state.digDirty=true;
    refreshMesh(x-1,z-1,x+1,z+1);
  }
  function canDig(x, z) {
    if (places.kind) return 'Hier kannst du nicht graben.';
    if (!inIsland(x,z)||Math.max(Math.abs(x),Math.abs(z))>HALF_N-5) return 'Graben ist nur auf den Heimatinseln möglich.';
    if (reserved(x, z)) return 'Der Fels des Ostbergs ist zu hart.';
    for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) { const b = ctx.world.at(Math.floor(x) + dx, Math.floor(z) + dz); if (b && Math.hypot(dx, dz) < 2.6) return 'Zu nah an einem Gebäude'; }
    for (const n of ctx.world.nodes) if (!n.map14 && n.amount > 0 && Math.hypot(n.x + .5 - x, n.z + .5 - z) < 1.5) return 'Hier steht ein Baum oder Fels im Weg';
    return null;
  }
  function useTool() {
    if(tool===4){holding=false;ctx.dig15();return}
    if (!hit || !tool) return;
    const why = canDig(hit.x, hit.z); if (why) { if (holdT <= 0) toast(why, true); holdT = .6; return; }
    const pw = lvl('schaufel');
    const s = tool === 1 ? -1 : tool === 2 ? 1 : 0;
    if (tool === 3 && flatY === null) flatY = height(hit.x, hit.z);
    if(s===1&&!state.creative&&!state.inv[fill16]){holding=false;toast(ITEMS[fill16].name+' fehlt',true);return}
    ctx.act({a:'shovel16',x:+hit.x.toFixed(2),z:+hit.z.toFixed(2),s,f:flatY,k:fill16});
    const gy = height(hit.x, hit.z); particles.dust(hit.x, gy + .1, hit.z, 10, s > 0 ? '#9a7a52' : '#7b5a3c'); sound.step?.(hit.x, gy, hit.z, false);
    player.swing = 1; player.face = Math.atan2(-(hit.z - player.pos.z), hit.x - player.pos.x);
  }
  function shovel16(a,pos){
   const {x,z,s,k,f}=a;
   if(!pos||![x,z].every(Number.isFinite)||Math.hypot(pos.x-x,pos.z-z)>9.6||![-1,0,1].includes(s)||!Object.hasOwn(fills,k)||canDig(x,z)||s===0&&!Number.isFinite(f))return;
   if(s===1&&!state.creative&&!(state.inv[k]>0))return;
   const before=state.journey.fill16?.[soilIndex(x,z)]?.at(-1);
   const mat=soilType(height(x,z),-digAt(x,z),before),p=lvl('schaufel');
   const vol=applyDig(x,z,s,p,f);
   if(vol<.02)return;
   alterSoil(state,x,z,s,k);
   refreshMesh(x-2,z-2,x+2,z+2);
   if(s<0){
    give(mat,1);
    if(!before)digFinds(x,z);
   }else if(s>0&&!state.creative)ctx.spendItem(k,1);
   state.digDirty=true;state.stats.gegraben=(state.stats.gegraben||0)+1;ctx.markDirty();
   refreshTool16();
   return {a:'dig',x,z,s,p,f,mat16:k};
  }
  // minerals by depth below the original ground: the deeper, the rarer and more valuable
  const LAYERS = [[0, 'Erdreich'], [1.5, 'Lehm'], [5, 'Grauer Fels'], [12, 'Schiefer'], [25, 'Basalt'], [40, 'Tiefengestein']];
  const FINDS = [ // [from depth, item, chance]
    [1.5, 'stein', .5], [1.5, 'erz', .12], [5, 'stein', .6], [5, 'erz', .22], [5, 'zinn', .12], [5, 'kohle', .15], [12, 'eisenerz', .2], [12, 'kohle', .18], [12, 'gold', .05], [12, 'kristall', .03],
    [25, 'gold', .1], [25, 'kristall', .08], [25, 'eisenerz', .2], [25, 'diamant', .015], [40, 'obsidian', .25], [40, 'diamant', .04], [40, 'kristall', .12]];
  let lastLayer = 0, digHook = null;
  function digFinds(x, z) {
    const depth = -digAt(x, z), y = height(x, z), got = [];
    if(depth>1.5&&Math.random()<.29){
     const ore=extract(state,x,z,depth);
     if(ore){ctx.renderInv();toast('+'+ore.amount+' '+ITEMS[ore.k].name)}
    }
    for (const [d, k, p] of FINDS) if (depth >= d && Math.random() < p && (d < 25 || depth >= d + 0)) { if (FINDS.some(f => f[1] === k && f[0] > d && depth >= f[0])) continue; give(k, 1); got.push(k); }
    const rare = got.find(k => ['gold', 'kristall', 'diamant', 'obsidian'].includes(k));
    if (rare) { particles.sparks?.(x, y + .3, z, 14); if (rare === 'diamant') toast(`💎 Ein Diamant in ${Math.round(depth)} m Tiefe!`); else if (Math.random() < .3) toast(`✨ ${ITEMS[rare].name} gefunden (${Math.round(depth)} m tief)`); }
    const li = LAYERS.reduce((a, l, i) => depth >= l[0] ? i : a, 0);
    if (li > lastLayer) { lastLayer = li; toast(`⛏️ ${Math.round(depth)} m tief – neue Schicht: ${LAYERS[li][1]}. Hier gibt es ${[...new Set(FINDS.filter(f => f[0] === LAYERS[li][0]).map(f => ITEMS[f[1]].name))].join(', ')}.`); }
    if (li < lastLayer && depth < LAYERS[lastLayer][0] - 3) lastLayer = li;
    digHook?.('find', x, z, depth);
  }
  function remoteDig(a) { if(a.mat16)alterSoil(state,a.x,a.z,a.s,a.mat16);applyDig(a.x, a.z, a.s, a.p || 0, a.f); state.digDirty = true; }
  function setTool(t) {
    tool = t; flatY = null; ring.visible = !!t; hintEl.classList.toggle('hidden', !t);
    if(!t){holding=false;return}
    ctx.setMode(null);
    hintEl.innerHTML='<select aria-label="Schaufelmodus">'+['Graben','Aufschütten','Ebnen','Seitwärts'].map((v,i)=>'<option value="'+(i+1)+'">'+v+'</option>').join('')+'</select> <select aria-label="Baumaterial"></select> <button>⛏ Bergbau</button> <button aria-label="Beenden">×</button>';
    const [mode,mat]=hintEl.querySelectorAll('select');
    mode.value=t;mode.onchange=()=>setTool(+mode.value);
    mat.onchange=()=>{fill16=mat.value;setTool(2)};
    hintEl.querySelector('button').onclick=()=>{setTool(0);ctx.openMine()};
    hintEl.lastChild.onclick=()=>setTool(0);
    refreshTool16();
  }
  function refreshTool16(){
    const select=hintEl.querySelectorAll('select')[1];if(!tool||!select)return;
    select.innerHTML=Object.keys(fills).map(k=>'<option value="'+k+'">'+ITEMS[k].name+' · '+(state.creative?'∞':state.inv[k]||0)+'</option>').join('');
    select.value=fill16;
  }
  function cursor() {
    if(tool===4){ring.visible=false;return}
    if (!tool) return;
    const rc = new THREE.Raycaster(); rc.setFromCamera(mouse, camera); const o = rc.ray.origin, d = rc.ray.direction; hit = null;
    for (let t = 1; t < 70; t += .3) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; if (y < height(x, z)) { hit = { x, z }; break; } }
    if (hit && Math.hypot(hit.x - player.pos.x, hit.z - player.pos.z) > 9) hit = null;
    ring.visible = !!hit; if (hit) { const r = 1.7 + .45 * lvl('schaufel'); ring.scale.setScalar(r); ring.position.set(hit.x, height(hit.x, hit.z) + .08, hit.z); ring.material.color.set(canDig(hit.x, hit.z) ? '#ff6b5b' : tool === 2 ? '#8fd16a' : tool === 3 ? '#5fd0ff' : '#ffd23a'); }
  }
  cv.addEventListener('pointerdown', e => { if (!tool || e.button !== 0 || e.shiftKey) return; e.stopImmediatePropagation(); holding = true; holdT = 0; useTool(); holdT = .16; }, true);
  addEventListener('pointerup', () => { holding = false; flatY = null; });
  function saveDig() { const out = []; for (let i = 0; i < DIG.length; i++) if (Math.abs(DIG[i]) > .005) out.push(i, Math.round(DIG[i] * 100)); return out; }
  function loadDig(arr,width=265) {
    let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
    if(digState.on)for(let i=0;i<DIG.length;i++)if(DIG[i]){
      const x=i%DIGW-HALF_N,z=Math.floor(i/DIGW)-HALF_N;
      x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);
    }
    DIG.fill(0);digState.on=!!arr?.length;
    arr=arr||[];
    for (let k = 0; k < arr.length; k += 2) { const i = digIndex(arr[k],width); DIG[i] = arr[k + 1] / 100; const x = i % DIGW - HALF_N, z = Math.floor(i / DIGW) - HALF_N; x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z);
      if (Math.abs(DIG[i]) > .12) nature.clearTile(x, z); }
    if(Number.isFinite(x0))refreshMesh(x0 - 1, z0 - 1, x1 + 1, z1 + 1);
  }

  // ================================================ PLANETS
  let planet = null;
  function colonize(k){
    if(!planet||places.kind!=='planet'||ctx.coop.isGuest)return;
    if(!places.surface?.home)return places.surface?.panel();
    const x=Math.round(player.pos.x-planet.o.x+2.6*Math.cos(player.face)),z=Math.round(player.pos.z-planet.o.z-2.6*Math.sin(player.face));
    const err=buildModule(state,planet.p.i,x,z,k);
    if(err)return toast(err,true);
    ctx.markDirty();toast('Modul gebaut · F6 für weitere Module');
  }
  function updateColony(dt){
    const list=state.journey.colonies?.[planet.p.i]||[];
    while((planet.drawn||0)<list.length){
      planet.drawn??=0;addModule(planet,list[planet.drawn++]);
    }
    for(const b of list){
      if(b.k==='solar'||!powered(list,b))continue;
      if(b.k==='klima'&&!ctx.coop.isGuest&&list.some(o=>o.k==='garten'&&Math.hypot(o.x-b.x,o.z-b.z)<=8&&powered(list,o))){
        const air=state.journey.air??={},id=planet.p.i;
        air[id]=Math.min(1,(air[id]||0)+dt/600);
      }
      if(places.surface?.home&&b.k==='haus'&&Math.hypot(player.pos.x-planet.o.x-b.x,player.pos.z-planet.o.z-b.z)<4)state.life=Math.min(1,state.life+dt*.12);
      if(b.k==='garten'&&!ctx.coop.isGuest){
        b.age=(b.age||0)+dt;
        if(b.age>=60){b.age-=60;give('nahrung',1);}
      }
    }
  }
  const moonShip = ctx.models.clone('raumschiff'); moonShip.position.set(-7, 0, 9); moonShip.rotation.y = -.6; places.moon.add(moonShip);
  const moonShipW = () => moonShip.getWorldPosition(new THREE.Vector3());
  // extend the Places object with a 'planet' kind
  const orig = { ground: places.ground.bind(places), blocked: places.blocked.bind(places), target: places.target.bind(places), update: places.update.bind(places), leave: places.leave.bind(places) };
  const gDesc = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(places), 'gravity');
  Object.defineProperty(places, 'gravity', { get() { return this.kind === 'planet' ? 16 * planet.p.biome.g : gDesc.get.call(this); }, configurable: true });
  function clearSurface(){places.surface?.dispose();places.surface=null;}
  function startSurface(i){
    const old=i===6?orig.ground:(x,z)=>planet.ground(x,z);
    places.surface=surface110(ctx,i,planet,old,openGalaxy);
  }
  const originalEnter=places.enter.bind(places);
  places.enter=(k,p)=>{
    leavePlanet();originalEnter(k,p);
    if(k==='moon')startSurface(6);
  };
  places.ground = (x, z) => places.surface?places.surface.height(x,z):places.kind === 'planet' ? planet.ground(x, z) : orig.ground(x, z);
  places.blocked = (x, z) => places.surface?places.surface.blocked(x,z):places.kind === 'planet' ? planet.blocked(x, z) : orig.blocked(x, z);
  places.update = (dt, t, cam) => { places.surface?.tick(dt,t); if (places.kind === 'planet') { planet.update(dt, t, player); for (const n of planet.nodes) if (n.amount <= 0) { n.regrow -= dt; if (n.regrow <= 0) { n.amount = n.item === 'life' ? 1 : 3; n.obj.visible = true; } } } else orig.update(dt, t, cam); };
  places.target = (pos, st) => {
    const ore=places.surface?.findOre();
    if(ore)return {kind:'ore110',ore,txt:'Kristallader abbauen'};
    if(places.surface&&!places.surface.home)return null;
    if (places.kind === 'moon') { const w = moonShipW(); if (Math.hypot(pos.x - w.x, pos.z - w.z) < 3.4) return { txt: 'Raumschiff: Galaxiekarte öffnen', kind: 'ship' }; }
    if (places.kind === 'planet') {
      const s = planet.ship.getWorldPosition(new THREE.Vector3()); if (Math.hypot(pos.x - s.x, pos.z - s.z) < 3.6) return { txt: 'Raumschiff: Galaxiekarte (Lebenserhaltung wird aufgefüllt)', kind: 'ship' };
      let best = null, bd = 1.9; for (const n of planet.nodes) { if (n.amount <= 0) continue; const d = Math.hypot(n.x - pos.x, n.z - pos.z); if (d < bd) { bd = d; best = n; } }
      return best ? { txt: best.item === 'life' ? 'Sauerstoffblase einatmen' : `${best.name} abbauen`, kind: 'node', node: best } : null;
    }
    return orig.target(pos, st);
  };
  places.leave = p => { clearSurface(); if (places.kind === 'planet') leavePlanet(); orig.leave(p); };
  function leavePlanet() { clearSurface(); if (!planet) return; planet.dispose(); planet = null; places.moon.visible = false; }
  // ---- outposts on planets: extract the planet's resource over real time, even while you are away
  const OUT_RATE = 45000;
  function outpost(i) { const o = state.outposts[i]; if (!o) return null; const now = Date.now(), n = Math.floor((now - o.last) / OUT_RATE);
    if (n > 0) { o.store = Math.min(30 * o.n, (o.store || 0) + n * o.n); o.last += n * OUT_RATE; } return o; }
  function collectOutpost(i) { const o = outpost(i); if (!o || !o.store) return 0; const k = PLANETS[i].biome.res, n = o.store; o.store = 0; give(k, n); toast(`Aussenposten: ${n} ${ITEMS[k].name} abgeholt`); ctx.markDirty(); return n; }
  function buildOutpost(i) { const o = outpost(i), lv = o ? o.n : 0; if (lv >= 3) return; const cost = 150 * (lv + 1), fe = 5 * (lv + 1);
    if ((state.inv.eisen || 0) < fe) return toast(`Für den Aussenposten brauchst du ${fe} Eisen.`, true);
    if (!spend(cost)) return; ctx.spendItem('eisen', fe);
    if (o) o.n++; else state.outposts[i] = { n: 1, last: Date.now(), store: 0 };
    toast(lv ? `Aussenposten auf Stufe ${lv + 1} ausgebaut` : `Aussenposten gebaut! Er sammelt ${ITEMS[PLANETS[i].biome.res].name}, auch wenn du weg bist.`); sound.jingle?.();
    if (planet?.p.i === i) planet.drawOutpost(state.outposts[i].n); }
  function enterPlanet(i) {
    leavePlanet(); places.moon.visible = false; places.cave.visible = false;
    planet = new Planet(PLANETS[i], ctx); scene.add(planet.g); places.kind = 'planet'; state.planet = i;startSurface(i);
    const sp = planet.ship.getWorldPosition(new THREE.Vector3()); player.pos.set(sp.x + 2.5, 0, sp.z + 2.5); player.pos.y = planet.ground(player.pos.x, player.pos.z); player.vy = 0;
    state.life = Math.max(state.life, 1); const P = PLANETS[i]; ctx.onPlanet(i);ctx.markDirty();
    if (state.outposts[i]) { planet.drawOutpost(state.outposts[i].n); setTimeout(() => {if(planet?.p.i===i)collectOutpost(i);}, 2500); }
    toast(`Willkommen auf ${P.name} (${P.biome.name})! ${P.biome.hazard ? `Achtung: ${P.biome.hazard}. Behalte die Lebenserhaltung im Blick.` : 'Hier ist die Luft atembar.'} Z scannt Tiere und Pflanzen.`);
    ctx.ach?.bump?.('planet');
  }
  function fly(dest,landing=origin()) {
    closeAll(); if(dest==='erde')warp.classList.add('on'); sound.slide?.(player.pos.x, player.pos.y, player.pos.z, 1.8);
    setTimeout(() => {
      if (dest === 'erde') { if (places.kind) places.leave(player); }
      else if (dest === 'mond') { leavePlanet(); places.enter('moon', player); }
      else enterPlanet(dest);
      if(places.surface){
        places.surface.arrive(landing);
        (state.journey.landings??={})[places.surface.i]=landing.toArray();
      }
      ctx.markDirty(); setTimeout(() => warp.classList.remove('on'), 500);
    }, dest==='erde'?1300:740);
  }
  function openGalaxy() {
    closeAll(); if(!places.surface||places.surface.at().distanceTo(origin())*diameters[places.surface.i]*500<12)state.life=1;
    const d = state.disc;
    const el = div('galaxy', 'v10m', `<div class="panel"><button class="x">×</button><h2>🚀 Galaxiekarte</h2><div class="sub">Wähle ein Ziel. Jeder Planet hat eigene Rohstoffe, Pflanzen und Tiere. Scanne mit <b>Z</b> neue Arten für Taler.</div>
      <div class="grid">${PLANETS.map(P => { const dd = d[P.i] || { f: [], a: [] }; const here = places.kind === 'planet' && planet?.p.i === P.i;
        return `<div class="card"><b>${P.biome.icon} ${P.name}</b><small>${P.biome.name} · Ø ${diameters[P.i]} km · Schwerkraft ${Math.round(P.biome.g * 100)}%<br>Rohstoff: ${ITEM_ICONS[P.biome.res] || ''} ${ITEMS[P.biome.res].name}<br>${P.biome.hazard ? '⚠️ ' + P.biome.hazard : '✅ Atembare Luft'}<br>Entdeckt: ${dd.f.length}/4 Pflanzen, ${dd.a.length}/3 Tiere</small><button class="go" data-p="${P.i}" >${here ? 'Landeplatz wechseln' : 'Landeplatz wählen'}</button></div>`; }).join('')}
      ${places.kind === 'planet' ? (() => { const i = planet.p.i, o = outpost(i), lv = o ? o.n : 0; return `<div class="card"><b>🏗️ Aussenposten hier ${'★'.repeat(lv)}${'☆'.repeat(3 - lv)}</b><small>${lv ? `Sammelt ${lv} ${ITEMS[planet.p.biome.res].name} pro 45 Sekunden (auch offline), Lager: ${o.store || 0}/${30 * lv}` : `Ein Bohrer, der ${ITEMS[planet.p.biome.res].name} sammelt, auch wenn du nicht hier bist.`}</small>${lv < 3 ? `<button class="go" data-o="build">${lv ? 'Ausbauen' : 'Bauen'}: ${150 * (lv + 1)} Taler + ${5 * (lv + 1)} Eisen</button>` : ''}${o?.store ? '<button class="go" data-o="take">Lager abholen</button>' : ''}</div>`; })() : ''}
      <div class="card"><b>🌍 Erde</b><small>Zurück zu deiner Insel und Fabrik.</small><button class="go" data-p="erde">Heimfliegen</button></div>
      <div class="card"><b>🌕 Mond</b><small>Ø 20 km · Mondbasis</small><button class="go" data-p="mond">Landeplatz wählen</button></div></div></div>`);
    el.querySelector('.x').onclick = () => el.remove(); el.onclick = e => { if (e.target === el) el.remove(); };
    el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { if (b.dataset.o === 'build') buildOutpost(planet.p.i); else collectOutpost(planet.p.i); openGalaxy(); });
    el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
      if(b.dataset.p==='erde')return fly('erde');
      const i=b.dataset.p==='mond'?6:+b.dataset.p;
      choose110(i,i===6?'Mond':PLANETS[i].name,state,n=>fly(i===6?'mond':i,n),i===6?2.7/16:PLANETS[i].biome.g,ctx.coop);
    });
  }
  // planet node use: life bubbles refill, everything else goes through the normal harvest
  function usePlace(t) {
    if(t.kind==='ore110'){places.surface?.mine(t.ore);return true;}
    if (t.kind === 'ship') { openGalaxy(); return true; }
    if (t.kind === 'node' && t.node.item === 'life') { const n = t.node; n.amount = 0; n.obj.visible = false; n.regrow = 90; state.life = Math.min(1, state.life + .4);
      particles.splash?.(n.x, n.z, 12, .6); sound.pop?.(n.x, player.pos.y, n.z); toast('Frischer Sauerstoff: +40% Lebenserhaltung'); return true; }
    return false;
  }
  // scanner (Z): on planets discover species, on Earth show nearby ores
  let scanT = 0; const pulse = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#5fd0ff', transparent: true, opacity: .8, side: THREE.DoubleSide, depthWrite: false })); pulse.visible = false; scene.add(pulse);
  let pulseT = 0;
  function scan() {
    if (scanT > 0) return; scanT = 1.5; pulseT = 1; pulse.visible = true; sound.boing?.(player.pos.x, player.pos.y, player.pos.z, .3);
    const R = 18 + 12 * lvl('scanner'), bonus = 1 + .5 * lvl('scanner'), P = player.pos;
    if (places.kind === 'planet') {
      const id = planet.p.i, dd = state.disc[id] ||= { f: [], a: [] }; let found = [];
      for (const pl of places.surface.home?planet.plants:[]) if (!dd.f.includes(pl.sp.id) && Math.hypot(pl.x - P.x, pl.z - P.z) < R) { dd.f.push(pl.sp.id); found.push([pl.sp.name, 15]); }
      for (const a of places.surface.home?planet.animals:[]) { const w = a.obj.getWorldPosition(new THREE.Vector3()); if (!dd.a.includes(a.sp.id) && Math.hypot(w.x - P.x, w.z - P.z) < R) { dd.a.push(a.sp.id); found.push([a.sp.name, 40]); particles.sparks?.(w.x, w.y + 1, w.z, 10); } }
      for(const a of places.surface.life){
        const kind=a.fauna?'a':'f',sp=(a.fauna?planet.p.fauna:planet.p.flora)[a.species];
        if(Math.hypot(P.x-planet.o.x-a.x,P.z-planet.o.z-a.z)<R&&!dd[kind].includes(sp.id)){
          dd[kind].push(sp.id);found.push([sp.name,a.fauna?40:15]);
        }
      }
      if (found.length) { const sum = Math.round(found.reduce((s, f) => s + f[1], 0) * bonus); earn(sum); sound.jingle?.(); toast(`Neue Arten entdeckt: ${found.map(f => f[0]).join(', ')} (+${sum} Taler)`);
        if (dd.f.length === 4 && dd.a.length === 3) { earn(200); toast(`${planet.p.name} komplett erforscht! Bonus: +200 Taler`); } }
      else toast(`Scanner: Hier gibt es nichts Neues. Erforscht: ${dd.f.length}/4 Pflanzen, ${dd.a.length}/3 Tiere.`);
      return;
    }
    if (!places.kind) { let n = 0; const ore = { erz: '#ff9a4a', zinn: '#a0c0ff', magnetit: '#ff5040', sand: '#ffe0a0', fels: '#d0d0d0' };
      for (const nd of ctx.world.nodes) if (nd.amount > 0 && ore[nd.type] && nd.type !== 'fels' && Math.hypot(nd.x - P.x, nd.z - P.z) < R) { n++; const y = height(nd.x + .5, nd.z + .5); for (let k = 0; k < 6; k++) particles.glow.spawn({ x: nd.x + .5, y: y + .6 + k * .4, z: nd.z + .5, vx: 0, vy: .6, vz: 0, life: 2.5, size: .14, g: 0, r: 1, gg: .7, b: .3, a: 1 }); }
      toast(n ? `Scanner: ${n} Erz-, Zinn- und Sandvorkommen in der Nähe leuchten auf.` : 'Scanner: Keine Erze in der Nähe.'); }
  }

  // ================================================ HOT-AIR BALLOON
  let balloon = null;
  function startBalloon(b) {
    if (balloon || places.kind) return; const part = b.obj.getObjectByName('ballon_flug'); if (!part) return;
    scene.attach(part); setTool(0);
    balloon = { b, part, pos: new THREE.Vector3(b.x + 1.5, 0, b.z + 1.5), base: b.y, alt: 0, phase: 'up', last: player.pos.clone(), dist: ctx.cam.dist, burn: 0 };
    balloon.last.set(balloon.pos.x, b.y + .3, balloon.pos.z); player.pos.copy(balloon.last);
    toast('Heissluftballon: Leertaste heizt (höher), WASD lenkt, E landet.'); ctx.cam.dist = Math.max(ctx.cam.dist, 13);
  }
  function balloonTick(dt, t) {
    const B = balloon; if (!B) return;
    const dx = player.pos.x - B.last.x, dz = player.pos.z - B.last.z;
    B.pos.x += dx * .7 + Math.sin(t * .05) * dt * .4; B.pos.z += dz * .7 + Math.cos(t * .04) * dt * .3;
    const r = Math.hypot(B.pos.x, B.pos.z * 1.08); if (r > 118) { B.pos.x *= 118 / r; B.pos.z *= 118 / r; }
    const heat = ctx.keys.Space; B.burn = heat ? 1 : Math.max(0, B.burn - dt * 2);
    if (B.phase === 'up') { B.alt = Math.min(heat ? 70 : Math.max(32, B.alt), B.alt + dt * (heat ? 6 : 3)); if (B.alt >= 32 && !heat) B.alt -= dt * .3; }
    const gnd = Math.max(height(B.pos.x, B.pos.z), 0);
    let y = Math.max(gnd + 1.2, B.base + B.alt);
    if (B.phase === 'down') { B.alt = Math.max(gnd - B.base, B.alt - dt * 5); y = Math.max(gnd, B.base + B.alt);
      if (y <= gnd + .05) { B.b.obj.attach(B.part); B.part.position.set(0, 0, 0); B.part.rotation.set(0, 0, 0);
        player.pos.set(B.pos.x + 1.2, gnd, B.pos.z); player.vy = 0; ctx.cam.dist = B.dist; balloon = null; toast('Sanft gelandet! Der Ballon fliegt von allein zurück zu seinem Platz.'); state.stats.ballon = (state.stats.ballon || 0) + 1; return; } }
    B.part.position.set(B.pos.x, y, B.pos.z); B.part.rotation.z = Math.sin(t * .7) * .03; B.part.rotation.x = Math.cos(t * .6) * .03;
    const fl = B.part.getObjectByName('ballon_flamme'); if (fl) { fl.visible = B.burn > 0 || Math.random() < .3; fl.scale.setScalar(.6 + B.burn * .8 + Math.random() * .2); }
    if (B.burn > .5 && Math.random() < dt * 4) sound.whoosh?.(B.pos.x, y + 1, B.pos.z);
    player.pos.set(B.pos.x, y + .2, B.pos.z); player.vy = 0; player.visY = player.pos.y; B.last.copy(player.pos);
  }

  // ================================================ per-frame
  function tick(dt, t) {
    sellTick(dt); cursor(); state.stats.zeit = (state.stats.zeit || 0) + dt; try { balloonTick(dt, t); } catch (e) { balloon = null; throw e; }
    if (holding && tool) { holdT -= dt; if (holdT <= 0) { holdT = .17; useTool(); } }
    scanT -= dt; if (pulseT > 0) { pulseT -= dt * .8; const r = (1 - pulseT) * (18 + 12 * lvl('scanner')); pulse.scale.setScalar(Math.max(.1, r)); pulse.position.set(player.pos.x, player.pos.y + .3, player.pos.z); pulse.material.opacity = Math.max(0, pulseT) * .8; if (pulseT <= 0) pulse.visible = false; }
    // life support on hostile planets
    const hostile = places.kind === 'planet' && planet.p.biome.hazard&&(state.journey.world50?.climate?.[planet.p.i]||0)<100;
    lifeEl.classList.toggle('hidden', places.kind !== 'planet');
    if (places.kind === 'planet') {
      if(planet&&places.kind==='planet')updateColony(dt);
      if (hostile) state.life = Math.max(0, state.life - dt / (160 * (1+(state.journey.world50?.climate?.[planet.p.i]||0)/25) * (1 + .5 * lvl('tank')) * (1+3*(state.journey.air?.[planet?.p.i]||0))));
      const s = planet.ship.getWorldPosition(new THREE.Vector3()); if (places.surface?.home && Math.hypot(player.pos.x - s.x, player.pos.z - s.z) < 4) state.life = Math.min(1, state.life + dt * .2);
      $('lifeFill').style.width = state.life * 100 + '%'; $('lifeFill').style.background = state.life < .25 ? '#ff6b5b' : '#5fd0ff';
      $('lifeTxt').textContent = hostile ? `Schutz vor ${planet.p.biome.hazard}` : 'Lebenserhaltung (atembare Luft)';
      if (hostile && state.life < .25 && !state.lifeWarn) { state.lifeWarn = 1; toast('Lebenserhaltung niedrig! Atme eine Sauerstoffblase ein oder geh zurück zum Raumschiff.', true); }
      if (state.life > .3) state.lifeWarn = 0;
      if (state.life <= 0) { state.life = .6; toast('Lebenserhaltung leer! Dein Anzug bringt dich automatisch zum Raumschiff zurück.', true);
        ctx.fade(() => places.surface?.arrive(origin())); }
    }
    // machine animations
    for (const b of ctx.world.buildings) {
      if (b.type === 'verkauf') { const m = b.obj.getObjectByName('verkauf_muenze'); if (m) m.rotation.y = t * 1.5; }
      else if (b.type === 'steinbrecher' && b.working) { const j = b.obj.getObjectByName('steinbrecher_backe'); if (j) j.position.x = Math.sin(t * 18) * .08; if (Math.random() < dt * 4) particles.dust(b.x + .5, b.y + .8, b.z + .5, 3, '#b3aea4'); }
      else if (b.type === 'chemielabor') { const bb = b.obj.getObjectByName('labor_blase'); if (bb) { bb.visible = b.working; bb.children.forEach((c, i) => { c.position.y = ((t * .6 + i * .33) % 1) * .3; }); } if (b.working && Math.random() < dt * 2) particles.smoke(b.x + 1, b.y + 1.5, b.z + 1, .15); }
      else if (b.type === 'goldsieb' && b.working) { const w = b.obj.getObjectByName('goldsieb_wiege'); if (w) w.rotation.z = Math.sin(t * 6) * .2; }
      else if (b.type === 'tiefbohrer' && b.working) { const d = b.obj.getObjectByName('tiefbohrer_bohrer'); if (d) { d.rotation.y += dt * 8; d.position.y = Math.sin(t * 2) * .15; } if (Math.random() < dt * 3) particles.dust(b.x + 1, b.y + .3, b.z + 1, 4, '#8a6a4a'); }
    }
    if (!state.moneyShown && state.researched.includes('bergbau')) { state.moneyShown = 1; }
    moneyEl.classList.toggle('hidden', !state.researched.includes('bergbau') && !state.money);
  }

  // ------------------------------------------------ keys
  function key(e) {
    if (isOpen()) { if (e.code === 'Escape' || e.code === 'KeyL') { closeAll(); return true; } return true; }
    if (balloon) { if (e.code === 'KeyE') { balloon.phase = 'down'; toast('Landeanflug …'); return true; } if (e.code === 'KeyK' || e.code === 'KeyB') return true; }
    if (e.code === 'KeyK') { if (places.kind) { toast('Graben geht nur auf der Insel.', true); return true; } if(e.repeat)return true;setTool(e.shiftKey?4:(tool+1)%5); if (tool === 1) toast('Schaufel: Klick und halte, um zu graben. K wechselt zu Aufschütten, Ebnen und Seitwärts.'); return true; }
    if (e.code === 'Escape' && tool) { setTool(0); return true; }
    if (e.code === 'KeyL') { openShop(); return true; }
    if (e.code === 'KeyZ') { scan(); return true; }
    return false;
  }
  return { shovel16,refreshTool16,erosion,colonize,setDigHook: f => { digHook = f; }, refreshMesh: (...a) => refreshMesh(...a), tick, key, harvestBonus, usePlace, openShop, openGalaxy, remoteDig, saveDig, loadDig, enterPlanet, fly, renderMoney, get tool() { return tool; }, get hit() { return hit; }, canDig, setTool, applyUpgrades,
    useBuilding(b) { if (b.type === 'ballon') { startBalloon(b); return true; } if (b.type !== 'verkauf') return false; openShop(); return true; }, earn, get balloon() { return balloon; }, collectOutpost, buildOutpost,
    light(sun, hemi, sc, renderer) { if (places.kind !== 'planet' || !planet) return; const b = planet.p.biome; sc.background = new THREE.Color(b.sky); sc.fog.color.set(b.fog); sc.fog.near = 30; sc.fog.far = 190;
      sun.intensity = b.glow ? 1.2 : 2.6; sun.color.set(b.glow ? '#ffd0e0' : '#fff6e0'); hemi.intensity = b.glow ? .8 : .6; hemi.color.set(b.sky); hemi.groundColor.set(b.ground[1]); renderer.toneMappingExposure = 1; },
    get planet() { return planet; }, PLANETS };
}
export const v10Models = buildModels;
