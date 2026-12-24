import * as THREE from 'three';
import { bakeStatic } from './performance.js';
import { ITEMS, BUILDINGS, RESEARCH, RESEARCH_NAMES } from './data.js';
import { BUILD_GROUPS, BUILD_ICONS, ITEM_ICONS } from './visuals.js';
import { height, inIsland, isWater } from './terrain.js';
import { reserved } from './mountain.js';
import { person } from './villagers.js';
import { ACH, SUIT_COLORS } from './achievements.js';
import { PRICE, PLANETS, Planet } from './v10.js';

// =====================================================================================
// v1.3 "Abenteuer": Bergdorf mit Überlebenden und Aufgaben, Weihnachten, Kochtopf mit Rezepten, Tauchen,
// Telegraf mit Morse-Rätseln, Blitzableiter, Sternbilder im Teleskop, Module auf Planeten, Meteoriten,
// zahme Alien-Begleiter. (Asteroidengürtel: v10.js, Firma und Fotos: social.js)
// =====================================================================================
Object.assign(ITEMS, {
  perle: { name: 'Perle', color: '#f4f0f8', model: 'item_perle' },
  meteorit: { name: 'Meteorit', color: '#4a3a3a', model: 'item_meteorit' },
});
Object.assign(ITEM_ICONS, { perle: '🦪', meteorit: '☄️' });
Object.assign(PRICE, { perle: 80, meteorit: 150 });
Object.assign(BUILDINGS, {
  kochtopf: { name: 'Kochtopf', size: 1, scale: 1, kind: 'fun', cost: { stein: 6, kupfer: 3 }, desc: 'Mit E kochen: Rezepte machen satt und geben dir für ein paar Minuten besondere Kräfte.' },
  telegraf: { name: 'Telegraf', size: 1, scale: 1, kind: 'fun', cost: { kupfer: 8, holz: 6, glas: 2 }, desc: 'Empfängt Morsezeichen. Mit E entschlüsseln: Jede Nachricht bringt Taler, manche verraten einen Schatz.' },
  blitzableiter: { name: 'Blitzableiter', size: 1, scale: 1, kind: 'fun', cost: { kupfer: 10, eisen: 4, stein: 6 }, desc: 'Fängt Blitze bei Gewitter. Danach laufen alle Maschinen in 15 m Umkreis 90 Sekunden doppelt so schnell. Schützt Bäume vor Feuer.' },
});
Object.assign(BUILD_ICONS, { kochtopf: '🍲', telegraf: '📟', blitzableiter: '⚡' });
const sci = BUILD_GROUPS.find(g => g.name === 'Wissenschaft'); if (sci) sci.items.push('telegraf', 'blitzableiter'); else BUILD_GROUPS.splice(BUILD_GROUPS.length - 1, 0, { name: 'Wissenschaft', items: ['telegraf', 'blitzableiter'] });
BUILD_GROUPS.find(g => g.name === 'Dorf & Essen')?.items.push('kochtopf');
RESEARCH.push(
  { id: 'kochen', unlocks: ['kochtopf'], cost: { stein: 10, kupfer: 2 }, needs: ['jagd', 'lehmofen'], fact: 'Kochen machte Nahrung leichter verdaulich. Forschende glauben, dass es unseren Vorfahren half, grössere Gehirne zu entwickeln.', luma: 'Ein Topf über dem Feuer: Aus einfachen Zutaten werden Gerichte mit besonderen Kräften.' },
  { id: 'telegraf', unlocks: ['telegraf'], cost: { kupfer: 8, glas: 2 }, needs: ['bronze'], epoch: 2, fact: 'Samuel Morse schickte 1844 die erste Telegrafen-Nachricht von Washington nach Baltimore. SOS heisst ··· ––– ···.', luma: 'Mit Kupferdraht und Strom lassen sich kurze und lange Signale senden: das Morsealphabet.' },
  { id: 'blitz', unlocks: ['blitzableiter'], cost: { kupfer: 10, eisen: 4 }, needs: ['eisen'], epoch: 3, fact: 'Benjamin Franklin erfand 1752 den Blitzableiter. Ein Blitz ist fünfmal heisser als die Oberfläche der Sonne.', luma: 'Eine Metallspitze lockt den Blitz an und leitet seine Energie sicher in den Boden.' },
);
Object.assign(RESEARCH_NAMES, { kochen: 'Kochtopf', telegraf: 'Telegraf', blitz: 'Blitzableiter' });
ACH.push(
  { id: 'bergdorf', name: 'Retter der Berge', desc: 'Allen vier Überlebenden im Bergdorf geholfen', check: c => (c.stats.bergdorf || 0) >= 4, reward: 'Anzugfarbe Bergkristall' },
  { id: 'weihnacht', name: 'Christkind', desc: 'Alle 12 versteckten Weihnachtsgeschenke gefunden', check: c => (c.stats.geschenke || 0) >= 12, reward: 'Anzugfarbe Weihnachtsrot' },
  { id: 'taucher', name: 'Tiefseetaucher', desc: '5 Perlen beim Tauchen gefunden', check: c => (c.stats.perlen || 0) >= 5, reward: 'Anzugfarbe Tiefseeblau' },
  { id: 'sterne2', name: 'Sterngucker', desc: 'Alle 8 Sternbilder gefunden', check: c => (c.stats.sternbilder || 0) >= 8, reward: 'Anzugfarbe Nachthimmel' },
);
SUIT_COLORS.push({ id: 'bergkristall', name: 'Bergkristall', c: '#cfe8f0', ach: 'bergdorf' }, { id: 'weihnacht', name: 'Weihnachtsrot', c: '#c8102e', ach: 'weihnacht' },
  { id: 'tiefsee', name: 'Tiefseeblau', c: '#1a4a8a', ach: 'taucher' }, { id: 'nacht', name: 'Nachthimmel', c: '#1c1a3a', ach: 'sterne2' });

const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? .85, metalness: o.m ?? 0, flatShading: true, emissive: o.e || '#000', emissiveIntensity: o.ei ?? 1, transparent: !!o.t, opacity: o.t ?? 1, side: o.side ?? THREE.FrontSide, depthWrite: o.dw ?? true });
const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; };
const box = (g, w, h, d, mat, x, y, z, ry = 0) => { const m = mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z); m.rotation.y = ry; g.add(m); return m; };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const compass = (dx, dz) => ['Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten', 'Norden', 'Nordosten'][(Math.round(Math.atan2(dz, dx) / (Math.PI / 4)) + 8) % 8];

// ---------------------------------------------------------------- models
export function v12Models(TPL) {
  const it = fn => { const g = new THREE.Group(); fn(g); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
  const stone = M('#8f8a82'), dark = M('#3a3a3a'), cu = M('#c87a4a', { m: .6, r: .35 }), wood = M('#9b6a3d'), woodD = M('#6e4a2b');
  TPL.item_perle = it(g => { g.add(mesh(new THREE.SphereGeometry(.09, 12, 10), M('#f8f4ff', { m: .3, r: .15, e: '#fff', ei: .15 }), 0, .1, 0)); });
  TPL.item_meteorit = it(g => { const r = mesh(new THREE.DodecahedronGeometry(.16, 0), M('#3a2e2c', { m: .5, r: .5, e: '#a03010', ei: .35 }), 0, .14, 0); g.add(r); });
  TPL.kochtopf = it(g => {
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.add(mesh(new THREE.DodecahedronGeometry(.1, 0), stone, Math.cos(a) * .32, .07, Math.sin(a) * .32)); }
    const fire = mesh(new THREE.ConeGeometry(.14, .3, 6), M('#ff8a3a', { e: '#ff5a10', ei: 2.2 }), 0, .2, 0); fire.name = 'topf_feuer'; fire.castShadow = false; g.add(fire);
    for (const x of [-.38, .38]) { const p = mesh(new THREE.CylinderGeometry(.025, .025, .8, 5), woodD, x, .4, 0); g.add(p); }
    g.add(mesh(new THREE.CylinderGeometry(.025, .025, .85, 5).rotateZ(Math.PI / 2), woodD, 0, .78, 0));
    const pot = mesh(new THREE.CylinderGeometry(.24, .2, .28, 12), dark, 0, .52, 0); g.add(pot);
    const soup = mesh(new THREE.CylinderGeometry(.21, .21, .02, 12), M('#c8822a', { e: '#7a3a00', ei: .3 }), 0, .65, 0); soup.name = 'topf_suppe'; g.add(soup);
    g.add(mesh(new THREE.TorusGeometry(.24, .02, 5, 14).rotateX(Math.PI / 2), M('#555'), 0, .66, 0));
    const spoon = mesh(new THREE.CylinderGeometry(.012, .012, .45, 4), wood, .1, .8, 0); spoon.rotation.z = -.5; g.add(spoon);
  });
  TPL.telegraf = it(g => {
    box(g, .9, .06, .6, wood, 0, .75, 0); for (const [x, z] of [[-.4, -.25], [.4, -.25], [-.4, .25], [.4, .25]]) box(g, .06, .75, .06, woodD, x, .375, z);
    box(g, .3, .05, .2, M('#2a2a2a'), -.15, .8, 0); const key = box(g, .22, .03, .04, cu, -.15, .86, 0); key.name = 'telegraf_taste';
    g.add(mesh(new THREE.SphereGeometry(.03, 6, 4), M('#222'), -.05, .89, 0));
    box(g, .25, .2, .18, M('#5a4a3a'), .22, .88, 0); g.add(mesh(new THREE.CylinderGeometry(.05, .05, .2, 8).rotateZ(Math.PI / 2), cu, .22, .95, .1));
    const lamp = mesh(new THREE.SphereGeometry(.04, 8, 6), M('#ff4030', { e: '#ff2010', ei: .2 }), .22, 1.02, -.05); lamp.name = 'telegraf_lampe'; g.add(lamp);
    g.add(mesh(new THREE.CylinderGeometry(.015, .015, 1.6, 4), woodD, .4, 1.55, -.25));
    for (let i = 0; i < 3; i++) g.add(mesh(new THREE.CylinderGeometry(.006, .006, .8, 3).rotateZ(1.2), cu, .05 + i * .02, 1.3 + i * .1, -.25));
  });
  TPL.blitzableiter = it(g => {
    g.add(mesh(new THREE.CylinderGeometry(.25, .32, .3, 8), stone, 0, .15, 0));
    g.add(mesh(new THREE.CylinderGeometry(.04, .05, 4.2, 6), cu, 0, 2.4, 0));
    g.add(mesh(new THREE.ConeGeometry(.08, .4, 6), M('#e8c070', { m: .8, r: .2 }), 0, 4.7, 0));
    for (let i = 0; i < 4; i++) g.add(mesh(new THREE.TorusGeometry(.12, .015, 4, 10).rotateX(Math.PI / 2), cu, 0, 1 + i * .8, 0));
    const glow = mesh(new THREE.SphereGeometry(.18, 10, 8), M('#bfe8ff', { e: '#7ad0ff', ei: 2, t: .7 }), 0, 4.7, 0); glow.name = 'blitz_ladung'; glow.visible = false; glow.castShadow = false; g.add(glow);
    for (let i = 0; i < 3; i++) { const w = mesh(new THREE.CylinderGeometry(.012, .012, 1.4, 3), cu, Math.cos(i * 2.1) * .5, .2, Math.sin(i * 2.1) * .5); w.rotation.set(Math.sin(i * 2.1) * .9, 0, -Math.cos(i * 2.1) * .9); g.add(w); }
  });
}

// ---------------------------------------------------------------- data for the systems
const SURV = [
  { id: 'hanna', name: 'Hanna', role: 'Heilerin', seed: 21, intro: 'Grüss dich, Astronaut! Ich bin Hanna. Seit dem Sonnensturm pflege ich die Leute hier oben, aber uns geht das Essen aus.', need: { braten: 8 }, thanks: 'Danke! Endlich wieder richtig satt. Als Dank verrate ich dir mein Rezept für Bergkräutertee: Im Kochtopf macht er dich flink.', reward: { taler: 250, recipe: 'tee' } },
  { id: 'oskar', name: 'Oskar', role: 'Schmied', seed: 34, intro: 'Oskar, Schmied. Meine Esse ist kalt. Ohne Eisen und Holzkohle kann ich nichts reparieren.', need: { eisen: 15, kohle: 10 }, thanks: 'Die Esse glüht wieder! Ich habe deine Spitzhacke geschärft. Damit findest du öfter etwas extra.', reward: { taler: 300, up: 'hacke' } },
  { id: 'lina', name: 'Lina', role: 'Bäuerin', seed: 47, intro: 'Hoi, ich bin Lina. Unsere Felder sind verwildert und die Zäune kaputt. Mit Nahrung und Holz fangen wir neu an.', need: { nahrung: 20, holz: 40 }, thanks: 'Schau, die ersten Halme wachsen! Hier, nimm etwas von unserer ersten Ernte mit.', reward: { taler: 300, items: { nahrung: 15, braten: 4 } } },
  { id: 'ruedi', name: 'Ruedi', role: 'alter Funker', seed: 58, intro: 'Grüezi! Ruedi mein Name. Früher war ich Funker. Mein Telegraf ist kaputt, dabei höre ich manchmal noch Signale von anderen Überlebenden.', need: { kupfer: 12, glas: 4 }, thanks: 'Er tickt wieder! Ich schenke dir den Bauplan. Mit einem eigenen Telegrafen kannst du die Morsezeichen entschlüsseln.', reward: { taler: 200, research: 'telegraf' } },
];
const RECIPES = [
  { id: 'teller', name: 'Bratenteller', icon: '🍖', need: { braten: 2, nahrung: 1 }, food: 1, buff: 'tempo', dur: 180, desc: 'Ganz satt und 3 Minuten 25 % schneller unterwegs' },
  { id: 'suppe', name: 'Fischsuppe', icon: '🍲', need: { nahrung: 3 }, food: .6, buff: 'glueck', dur: 180, desc: 'Satt und 3 Minuten öfter Extra-Funde beim Abbauen' },
  { id: 'tee', name: 'Bergkräutertee', icon: '🍵', need: { nahrung: 1, holz: 1 }, food: .25, buff: 'tempo', dur: 120, desc: 'Ein Rezept von Hanna aus dem Bergdorf: 2 Minuten flink', locked: true },
  { id: 'pilz', name: 'Sporenpfanne', icon: '🍄', need: { sporen: 1, fleisch: 1 }, food: .5, buff: 'glueck', dur: 300, desc: 'Mit Giftsporen von fremden Welten (gut durchgebraten!): 5 Minuten Glück' },
  { id: 'riegel', name: 'Weltraum-Riegel', icon: '🍫', need: { kristall: 1, nahrung: 2 }, food: .4, buff: 'luft', dur: 300, desc: 'Lebenserhaltung voll und 5 Minuten halber Verbrauch auf Planeten' },
];
const BUFF = { tempo: ['🏃', 'Tempo'], glueck: ['🍀', 'Glück'], luft: ['🫧', 'Luft'] };
const MORSE = { A: '·–', B: '–···', C: '–·–·', D: '–··', E: '·', F: '··–·', G: '––·', H: '····', I: '··', J: '·–––', K: '–·–', L: '·–··', M: '––', N: '–·', O: '–––', P: '·––·', Q: '––·–', R: '·–·', S: '···', T: '–', U: '··–', V: '···–', W: '·––', X: '–··–', Y: '–·––', Z: '––··' };
const MSGS = [['SOS', 'Ein Hilferuf! Irgendwo da draussen gibt es noch andere.'], ['HALLO', 'Jemand grüsst! Die Überlebenden suchen Kontakt.'], ['LUMA', 'Sie kennen LUMA! Vielleicht eine andere Raumstation?'],
  ['SCHATZ', 'Ein Hinweis auf einen Schatz! Eine Kiste ist auf deiner Insel aufgetaucht.'], ['MOND', 'Sie haben die Mondbasis gesehen!'], ['STERN', 'Eine Nachricht von ganz weit weg …'], ['FEUER', 'Sie warnen vor Waldbränden. Baue Blitzableiter!'], ['BERG', 'Grüsse aus dem Bergdorf, sagt Ruedi.']];
const CONST = [
  { id: 'wagen', name: 'Grosser Wagen', s: [[0, 0], [1, .15], [2, .1], [3, .35], [3.3, 1.3], [4.4, 1.5], [4.6, .55]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]], fact: 'Die zwei hinteren Kastensterne zeigen zum Polarstern. So findet man Norden.' },
  { id: 'kassio', name: 'Kassiopeia', s: [[0, 0], [1, 1], [2, .3], [3, 1.1], [4, .2]], l: [[0, 1], [1, 2], [2, 3], [3, 4]], fact: 'Das grosse W am Himmel. Es steht dem Grossen Wagen genau gegenüber.' },
  { id: 'orion', name: 'Orion', s: [[1, 0], [3, .2], [1.6, 1.6], [2, 1.65], [2.4, 1.7], [.8, 3.2], [3.2, 3]], l: [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [0, 1]], fact: 'Der Himmelsjäger. Die drei Sterne in der Mitte sind sein Gürtel. Beteigeuze, oben links, ist ein roter Riesenstern.' },
  { id: 'schwan', name: 'Schwan', s: [[2, 0], [2, 1], [2, 2], [2, 3.2], [.6, 1.4], [3.4, 1.2]], l: [[0, 1], [1, 2], [2, 3], [4, 1], [1, 5]], fact: 'Auch Kreuz des Nordens genannt. Deneb, sein hellster Stern, ist über 2000 Lichtjahre entfernt.' },
  { id: 'leier', name: 'Leier', s: [[0, 0], [.6, .9], [1.4, 1], [.4, 1.9], [1.2, 2]], l: [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4]], fact: 'Ihr hellster Stern Wega war vor 14 000 Jahren der Polarstern und wird es in 12 000 Jahren wieder sein.' },
  { id: 'loewe', name: 'Löwe', s: [[0, 0], [.5, -.6], [1.2, -.8], [1.8, -.3], [1.6, .4], [3.5, .6], [3.2, 1.4], [1.4, 1.2]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 7], [4, 5], [5, 6], [6, 7]], fact: 'Regulus, das Herz des Löwen, dreht sich so schnell, dass er an den Polen abgeplattet ist.' },
  { id: 'skorpion', name: 'Skorpion', s: [[0, 0], [.4, .5], [.9, .9], [1.2, 1.6], [1.3, 2.4], [1.9, 3], [2.6, 3.1], [3, 2.6]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]], fact: 'Antares, sein rotes Herz, ist so gross, dass er bis zur Bahn des Mars reichen würde.' },
  { id: 'kwagen', name: 'Kleiner Wagen', s: [[0, 0], [.8, .3], [1.5, .4], [2.2, .8], [2.3, 1.6], [3, 1.7], [3.1, 1.0]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]], fact: 'Der Stern an der Deichselspitze ist der Polarstern. Er steht fast genau über dem Nordpol.' },
];
const MODS = [
  { id: 'habitat', name: 'Habitat-Kuppel', icon: '🏠', cost: { eisen: 10, glas: 4 }, desc: 'In ihrer Nähe füllt sich deine Lebenserhaltung auf.' },
  { id: 'bohrer', name: 'Planetenbohrer', icon: '⛏️', cost: { eisen: 8, kupfer: 4 }, desc: 'Fördert den Rohstoff des Planeten ins Lager, auch wenn du weg bist.' },
  { id: 'lager', name: 'Lagersilo', icon: '🛢️', cost: { eisen: 5, stein: 10 }, desc: 'Sammelt, was die Bohrer fördern. Mit E abholen.' },
  { id: 'solar', name: 'Solarfeld', icon: '☀️', cost: { glas: 4, kupfer: 4 }, desc: 'Jedes Solarfeld lässt alle Bohrer hier 50 % schneller arbeiten.' },
  { id: 'lampe', name: 'Landelicht', icon: '💡', cost: { kupfer: 2 }, desc: 'Leuchtet in der Nacht und markiert deine Basis.' },
];

// =====================================================================================
export function createV12(ctx) {
  const { scene, camera, player, state, give, toast, sound, particles, places, $ } = ctx;
  const v10 = () => ctx.v10;
  const S = state; S.berg ||= {}; S.xmas ||= { found: [], deco: 0 }; S.morse ||= { done: [] }; S.stars ||= []; S.pmods ||= {}; S.meteors ||= []; S.dive ||= { items: [] }; S.recipes ||= {};
  const css = document.createElement('style');
  css.textContent = `#v12hint{position:fixed;left:50%;bottom:104px;transform:translateX(-50%);padding:7px 13px;font-weight:700;font-size:13.5px;z-index:4}
  #buffs{position:fixed;top:92px;left:50%;transform:translateX(-50%);display:flex;gap:6px;z-index:4}#buffs span{padding:4px 10px;font-weight:800;font-size:13px}
  #underwater{position:fixed;inset:0;pointer-events:none;z-index:2;opacity:0;transition:opacity .6s;background:radial-gradient(ellipse at center,rgba(40,140,190,.18),rgba(5,40,80,.65))}#underwater.on{opacity:1}
  #breath{position:fixed;left:50%;top:130px;transform:translateX(-50%);padding:6px 12px;font-weight:800;z-index:4}
  .dlg{display:flex;gap:14px;align-items:flex-start}.dlg .av{font-size:44px;width:70px;height:70px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.08);flex:none}
  .need{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}.need span{padding:4px 9px;border-radius:8px;background:rgba(255,255,255,.08);font-weight:700;font-size:13px}.need span.ok{background:rgba(125,255,106,.2)}.need span.miss{background:rgba(255,107,91,.18)}
  .morse{font-size:28px;letter-spacing:4px;font-weight:800;text-align:center;margin:14px 0;color:#ffd23a;word-break:break-word}.mtab{display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:4px;font-size:13px;margin:10px 0}
  .mtab span{padding:3px 6px;border-radius:6px;background:rgba(255,255,255,.05)}.v10m input.big{font-size:20px;padding:8px 12px;width:100%;text-transform:uppercase;background:rgba(0,0,0,.3);border:1px solid var(--line);color:var(--ink);border-radius:10px}
  #starmap{width:100%;border-radius:12px;background:#050818;cursor:crosshair;display:block}`;
  document.head.appendChild(css);
  const el = (id, cls, html = '') => { const d = document.createElement('div'); d.id = id; d.className = cls; d.innerHTML = html; document.body.appendChild(d); return d; };
  const rays=document.createElement('style');
  rays.textContent=`#underwater.on:before{content:"";position:absolute;inset:-40%;background:repeating-linear-gradient(112deg,transparent 0 7%,#c6ffff17 10%,transparent 12% 16%,#d0ffff24 17%,transparent 22%);mask-image:linear-gradient(#000,transparent 82%);animation:rays202 11s ease-in-out infinite alternate;opacity:var(--sun202,.5)}@keyframes rays202{to{transform:translateX(9%) skewX(-5deg)}}`;
  document.head.append(rays);
  const hint = el('v12hint', 'panel hidden'), buffs = el('buffs', ''), under = el('underwater', ''), breath = el('breath', 'panel hidden');
  const modal = (id, html) => { document.querySelectorAll('.v10m').forEach(e => e.remove()); const m = el(id, 'v10m', `<div class="panel"><button class="x">×</button>${html}</div>`); m.querySelector('.x').onclick = () => m.remove(); m.onclick = e => { if (e.target === m) m.remove(); }; return m; };
  const has = need => Object.entries(need).every(([k, n]) => (S.inv[k] || 0) >= n);
  const needHtml = need => `<div class="need">${Object.entries(need).map(([k, n]) => `<span class="${(S.inv[k] || 0) >= n ? 'ok' : 'miss'}">${ITEM_ICONS[k] || ''} ${S.inv[k] || 0}/${n} ${ITEMS[k].name}</span>`).join('')}</div>`;
  const pay = need => { for (const [k, n] of Object.entries(need)) ctx.spendItem(k, n); };
  const world = () => ctx.world;
  // a free flat spot near (x,z), deterministic; r = radius in metres
  function findSpot(cands, r, flat = 1.6) {
    for (const [cx, cz] of cands) {
      let ok = inIsland(cx, cz), lo = 1e9, hi = -1e9;
      for (let dz = -r; dz <= r && ok; dz += 1) for (let dx = -r; dx <= r && ok; dx += 1) { const x = cx + dx, z = cz + dz, h = height(x, z);
        if (h < .4 || isWater(x, z) || reserved(x, z) || world().at(Math.floor(x), Math.floor(z))) ok = false; lo = Math.min(lo, h); hi = Math.max(hi, h); }
      if (ok && hi - lo < flat) return [cx, cz];
    }
    return null;
  }
  const clearNodes = (x, z, r) => { for (const n of world().nodes) if (n.obj && !n.removed && Math.hypot(n.x + .5 - x, n.z + .5 - z) < r) world().removeNode(n); };

  // ================================================ BERGDORF
  const village = { houses: [], people: [] };
  function buildVillage() {
    const R = rng(77), cands = []; for (let i = 0; i < 60; i++) { const a = R() * 6.28, r = 50 + R() * 50; cands.push([Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r / 1.08)]); }
    const spot = findSpot([[-62, -18], [-70, 10], [55, 50], [-30, 62], ...cands], 9, 3.2); if (!spot) return;
    const [cx, cz] = spot; village.c = new THREE.Vector3(cx, height(cx, cz), cz); clearNodes(cx, cz, 12);
    const G = new THREE.Group(); scene.add(G); village.g = G;
    const sign = new THREE.Group(); sign.position.set(cx, height(cx, cz), cz); G.add(sign);
    box(sign, .12, 1.4, .12, M('#6e4a2b'), 0, .7, 0); box(sign, 1.4, .4, .06, M('#c49a66'), 0, 1.2, 0);
    // a well in the middle
    const well = new THREE.Group(); well.position.set(cx, height(cx, cz), cz + 2.5); G.add(well);
    well.add(mesh(new THREE.CylinderGeometry(.7, .8, .7, 12, 1, true), M('#8f8a82', { side: THREE.DoubleSide }), 0, .35, 0)); well.add(mesh(new THREE.CircleGeometry(.65, 12).rotateX(-Math.PI / 2), M('#2a5a7a'), 0, .3, 0));
    for (const x of [-.6, .6]) box(well, .08, 1.5, .08, M('#6e4a2b'), x, 1.05, 0); const wr = mesh(new THREE.ConeGeometry(.95, .5, 4), M('#7a4a2a'), 0, 2, 0); wr.rotation.y = Math.PI / 4; well.add(wr);
    SURV.forEach((s, i) => {
      const a = i / 4 * Math.PI * 2 + .4, hx = cx + Math.cos(a) * 6.5, hz = cz + Math.sin(a) * 6.5, hy = height(hx, hz), face = Math.atan2(cz - hz, cx - hx);
      const house = new THREE.Group(); house.position.set(hx, hy, hz); house.rotation.y = -face + Math.PI / 2; G.add(house);
      const intact = houseModel(i, false), ruin = houseModel(i, true); house.add(intact, ruin);
      village.houses.push({ house, intact, ruin });
      const p = person(s.seed); p.g.scale.multiplyScalar(1); const px = cx + Math.cos(a) * 3.6, pz = cz + Math.sin(a) * 3.6;
      p.g.position.set(px, height(px, pz), pz); p.g.rotation.y = face + Math.PI; G.add(p.g);
      village.people.push({ ...p, s, pos: new THREE.Vector3(px, height(px, pz), pz), t: Math.random() * 6 });
    });
    try { for (const h of village.houses) { bakeStatic(h.intact); bakeStatic(h.ruin); } for (const c of [...G.children]) if (!village.houses.some(h => h.house === c) && !village.people.some(p => p.g === c)) bakeStatic(c); } catch (e) { console.warn(e); }
    refreshVillage();
  }
  function houseModel(i, ruin) {
    const g = new THREE.Group(), st = M(['#9a948a', '#8a857c', '#a09a8e', '#938c80'][i]), wd = M('#7a5232'), roofC = M(['#8a3a2a', '#5a4a3a', '#7a5a2a', '#4a5a6a'][i]), W = 4.2, D = 3.6, H = 2.6;
    if (!ruin) {
      box(g, W, H, .3, st, 0, H / 2, -D / 2); box(g, W, H, .3, st, 0, H / 2, D / 2 - .15).visible = false;
      box(g, .3, H, D, st, -W / 2, H / 2, 0); box(g, .3, H, D, st, W / 2, H / 2, 0);
      box(g, (W - 1.2) / 2, H, .3, st, -(W / 4 + .3), H / 2, D / 2); box(g, (W - 1.2) / 2, H, .3, st, (W / 4 + .3), H / 2, D / 2); box(g, 1.2, .5, .3, st, 0, H - .25, D / 2);
      box(g, 1.0, 2.0, .08, wd, 0, 1.0, D / 2 + .12);
      for (const x of [-1.4, 1.4]) { box(g, .7, .6, .1, M('#ffd890', { e: '#ffb040', ei: .5 }), x, 1.5, D / 2 + .1); box(g, .8, .08, .14, wd, x, 1.18, D / 2 + .12); }
      for (const z of [-1, 1]) { const r = box(g, W + .6, .12, D * .62, roofC, 0, H + .75, z * D * .27); r.rotation.x = z * .62; }
      box(g, .5, 1.2, .5, st, W / 2 - .7, H + 1.1, -.6);
      for (let k = 0; k < 4; k++) box(g, W + .1, .08, .08, wd, 0, .4 + k * .7, -D / 2 - .05);
      const lamp = mesh(new THREE.SphereGeometry(.1, 8, 6), M('#ffe0a0', { e: '#ffb040', ei: 2 }), .8, 2.1, D / 2 + .3); g.add(lamp);
    } else {
      box(g, W, 1.1, .3, st, 0, .55, -D / 2); box(g, .3, 1.7, D, st, -W / 2, .85, 0); box(g, .3, .8, D * .6, st, W / 2, .4, -D * .2);
      box(g, 1.3, .7, .3, st, -1.3, .35, D / 2);
      for (let k = 0; k < 9; k++) { const r = mesh(new THREE.DodecahedronGeometry(.18 + (k % 3) * .08, 0), st, ((k * 37) % 30) / 10 - 1.5, .12, ((k * 53) % 26) / 10 - 1.3); g.add(r); }
      const beam = box(g, .14, .14, 3.5, wd, .5, .6, 0); beam.rotation.x = .3; beam.rotation.y = .4;
      const beam2 = box(g, .14, .14, 2.8, wd, -.6, .3, .4); beam2.rotation.y = -.8;
    }
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return g;
  }
  function refreshVillage() { SURV.forEach((s, i) => { const done = !!S.berg[s.id]; const h = village.houses[i]; if (!h) return; h.intact.visible = done; h.ruin.visible = !done; }); }
  function talk(i) {
    const s = SURV[i], done = S.berg[s.id];
    const m = modal('dorf', `<div class="dlg"><div class="av">${['🧑‍⚕️', '🧔', '👩‍🌾', '👴'][i]}</div><div><h2>${s.name} <small style="color:var(--quiet);font-size:14px">· ${s.role}</small></h2>
      <p style="line-height:1.5">${done ? s.thanks : s.intro}</p>${done ? '<b>✅ Erledigt. Das Haus ist wieder aufgebaut.</b>' : `<b>Bring mir:</b>${needHtml(s.need)}<button class="go" ${has(s.need) ? '' : 'disabled'}>Übergeben</button>`}</div></div>
      <div class="sub" style="margin-top:12px">Bergdorf: ${Object.keys(S.berg).length}/4 Überlebenden geholfen</div>`);
    m.querySelector('.go')?.addEventListener('click', () => {
      if (!has(s.need)) return; pay(s.need); S.berg[s.id] = 1; S.stats.bergdorf = Object.keys(S.berg).length;
      const r = s.reward; if (r.taler) ctx.earn(r.taler); if (r.items) for (const [k, n] of Object.entries(r.items)) give(k, n);
      if (r.recipe) S.recipes[r.recipe] = 1; if (r.up) S.up[r.up] = Math.min(5, (S.up[r.up] || 0) + 1); if (r.research && !S.researched.includes(r.research)) S.researched.push(r.research);
      refreshVillage(); sound.jingle?.(); particles.sparks(village.c.x, village.c.y + 2, village.c.z, 30); ctx.markDirty(); talk(i);
      if (Object.keys(S.berg).length === 4) { toast('Das Bergdorf lebt wieder! Alle vier Häuser sind aufgebaut. 🎉'); for (let k = 0; k < 6; k++) setTimeout(() => particles.sparks(village.c.x + (Math.random() - .5) * 10, village.c.y + 6 + Math.random() * 4, village.c.z + (Math.random() - .5) * 10, 40), k * 400); }
    });
  }

  // ================================================ WEIHNACHTEN (im Dezember)
  const xmas = { on: new Date().getMonth() === 11, gifts: [] };
  function buildXmas() {
    if (!xmas.on) return;
    const spot = findSpot([[9, 12], [12, 6], [-6, 14], [14, -4], [-8, -6], [16, 14]], 2.5, 1.5); if (!spot) return;
    const [x, z] = spot; clearNodes(x, z, 3.5); const g = new THREE.Group(); g.position.set(x, height(x, z), z); scene.add(g); xmas.tree = g; xmas.pos = new THREE.Vector3(x, height(x, z), z);
    g.add(mesh(new THREE.CylinderGeometry(.22, .3, 1.2, 8), M('#5a3a22'), 0, .6, 0));
    for (let i = 0; i < 5; i++) g.add(mesh(new THREE.ConeGeometry(2.4 - i * .42, 1.6, 10), M(i % 2 ? '#2e6e3a' : '#357a40'), 0, 1.6 + i * 1.05, 0));
    const star = mesh(new THREE.OctahedronGeometry(.4, 0), M('#ffd23a', { e: '#ffb020', ei: 2.5, m: .6 }), 0, 7.1, 0); star.name = 'stern'; g.add(star);
    xmas.balls = [];
    const cols = ['#e8463a', '#ffd23a', '#3a8ae8', '#f4f4f4', '#d040c0'];
    for (let i = 0; i < 48; i++) { const lv = Math.floor(i / 12), y = 1.3 + lv * 1.2 + (i % 3) * .3, r = 2.3 - (y - 1) * .37, a = i * 2.4;
      const b = mesh(new THREE.SphereGeometry(.13, 8, 6), M(cols[i % 5], { e: cols[i % 5], ei: .9, m: .5, r: .2 }), Math.cos(a) * r, y, Math.sin(a) * r); b.userData.lv = lv; b.visible = false; g.add(b); xmas.balls.push(b); }
    const R = rng(1225);
    for (let i = 0; i < 12; i++) { let p = null; for (let k = 0; k < 40 && !p; k++) { const a = R() * 6.28, r = 15 + R() * 95, px = Math.cos(a) * r, pz = Math.sin(a) * r / 1.08; if (inIsland(px, pz) && height(px, pz) > .5 && !reserved(px, pz) && !world().at(Math.floor(px), Math.floor(pz))) p = [px, pz]; }
      if (!p) continue; const gg = new THREE.Group(), c = cols[i % 5]; gg.position.set(p[0], height(p[0], p[1]), p[1]); gg.rotation.y = R() * 6;
      gg.add(mesh(new THREE.BoxGeometry(.5, .4, .5), M(c), 0, .2, 0)); gg.add(mesh(new THREE.BoxGeometry(.52, .42, .1), M('#ffffff'), 0, .2, 0)); gg.add(mesh(new THREE.BoxGeometry(.1, .42, .52), M('#ffffff'), 0, .2, 0));
      gg.add(mesh(new THREE.TorusGeometry(.09, .03, 4, 8), M('#ffffff'), 0, .45, 0)); scene.add(gg); xmas.gifts.push({ i, g: gg, x: p[0], z: p[1] }); }
    // snow
    const N = 1600, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 60; pos[i * 3 + 1] = Math.random() * 30; pos[i * 3 + 2] = (Math.random() - .5) * 60; }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    xmas.snow = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: .12, transparent: true, opacity: .85, depthWrite: false })); scene.add(xmas.snow);
    refreshXmas();
  }
  function refreshXmas() { if (!xmas.tree) return; xmas.balls.forEach(b => b.visible = b.userData.lv < S.xmas.deco + (S.xmas.deco >= 3 ? 1 : 0)); for (const gf of xmas.gifts) gf.g.visible = !S.xmas.found.includes(gf.i); }
  function treeDialog() {
    const d = S.xmas.deco, need = { glas: 5, kupfer: 2 };
    const m = modal('xmas', `<h2>🎄 Weihnachtsbaum</h2><div class="sub">Frohe Weihnachten auf der Insel! Schmücke den Baum und finde die 12 versteckten Geschenke (${S.xmas.found.length}/12).</div>
      ${d < 3 ? `<p>Für die nächste Reihe Kugeln (${d + 1}/3) brauchst du:</p>${needHtml(need)}<button class="go" ${has(need) ? '' : 'disabled'}>Schmücken</button>` : '<p><b>✨ Der Baum ist fertig geschmückt! Er leuchtet über der ganzen Insel.</b></p>'}
      <div class="sub">Tipp: Die Geschenke liegen irgendwo auf der Insel im Gras. Halte Ausschau nach bunten Päckchen.</div>`);
    m.querySelector('.go')?.addEventListener('click', () => { if (!has(need)) return; pay(need); S.xmas.deco++; refreshXmas(); sound.jingle?.(); particles.sparks(xmas.pos.x, xmas.pos.y + 4, xmas.pos.z, 30); if (S.xmas.deco >= 3) { ctx.earn(300); toast('Der Weihnachtsbaum strahlt! +300 Taler'); } ctx.markDirty(); treeDialog(); });
  }
  function openGift(gf) {
    S.xmas.found.push(gf.i); S.stats.geschenke = S.xmas.found.length; gf.g.visible = false; particles.sparks(gf.x, height(gf.x, gf.z) + .5, gf.z, 25); sound.jingle?.();
    const r = [['taler', 120], ['gold', 3], ['kristall', 2], ['braten', 5], ['glas', 8], ['taler', 200], ['kupfer', 12], ['eisen', 8], ['taler', 80], ['chip', 2], ['perle', 2], ['taler', 300]][gf.i];
    if (r[0] === 'taler') ctx.earn(r[1]); else give(r[0], r[1]);
    toast(`🎁 Geschenk ${S.xmas.found.length}/12: ${r[1]} ${r[0] === 'taler' ? 'Taler' : ITEMS[r[0]].name}!${S.xmas.found.length === 12 ? ' Alle gefunden: Der Weihnachtsanzug gehört dir!' : ''}`); ctx.markDirty();
  }

  // ================================================ KOCHTOPF & BUFFS
  function cook() {
    const list = RECIPES.filter(r => !r.locked || S.recipes[r.id]);
    const m = modal('kochen', `<h2>🍲 Kochtopf</h2><div class="sub">Gerichte machen satt und geben dir für eine Weile besondere Kräfte. ${RECIPES.some(r => r.locked && !S.recipes[r.id]) ? 'Ein geheimes Rezept kennt jemand im Bergdorf …' : ''}</div>
      <div class="grid">${list.map(r => `<div class="card"><b>${r.icon} ${r.name}</b><small>${r.desc}</small>${needHtml(r.need)}<button class="go" data-r="${r.id}" ${has(r.need) ? '' : 'disabled'}>Kochen und essen</button></div>`).join('')}</div>`);
    m.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const r = RECIPES.find(x => x.id === b.dataset.r); if (!has(r.need)) return; pay(r.need);
      ctx.addSatiety(r.food); S.buff = { id: r.buff, until: Date.now() + r.dur * 1000 }; if (r.buff === 'luft') S.life = 1;
      sound.crunch?.() || sound.pop?.(player.pos.x, player.pos.y, player.pos.z); toast(`${r.icon} ${r.name}: lecker! ${BUFF[r.buff][0]} ${BUFF[r.buff][1]} für ${Math.round(r.dur / 60)} Minuten`); S.stats.gekocht = (S.stats.gekocht || 0) + 1; m.remove(); ctx.markDirty(); });
  }
  const buffOn = id => S.buff && S.buff.id === id && Date.now() < S.buff.until;
  const origBonus = v10().harvestBonus;
  v10().harvestBonus = (k, pos) => { origBonus(k, pos); if (buffOn('glueck') && Math.random() < .5) { ctx.physics.spawn(k, { x: pos.x, y: pos.y + .5, z: pos.z }, { x: (Math.random() - .5) * 2, y: 4, z: (Math.random() - .5) * 2 }); particles.sparks(pos.x, pos.y + .3, pos.z, 6); } };

  // ================================================ TELEGRAF & MORSE
  function morse() {
    const next = MSGS.findIndex(m => !S.morse.done.includes(m[0]));
    if (next < 0) { modal('morse', '<h2>📟 Telegraf</h2><p>Alle Nachrichten entschlüsselt! Die anderen Überlebenden melden sich bald wieder.</p>'); return; }
    const [word, story] = MSGS[next], code = [...word].map(c => MORSE[c]).join('   ');
    const m = modal('morse', `<h2>📟 Telegraf · Nachricht ${next + 1}/${MSGS.length}</h2><div class="sub">Piep, piep … Eine Nachricht kommt herein. Kurz = · und lang = –. Zwischen den Buchstaben ist eine Pause.</div>
      <div class="morse">${code}</div><button class="sm" id="play" style="border:0;border-radius:8px;padding:6px 10px;font-weight:700;cursor:pointer">🔊 Nochmal hören</button>
      <div class="mtab">${Object.entries(MORSE).map(([k, v]) => `<span><b>${k}</b> ${v}</span>`).join('')}</div>
      <input class="big" id="mi" placeholder="Was heisst das?" maxlength="12"><div style="margin-top:10px"><button class="go" id="mc">Prüfen</button></div>`);
    const playIt = () => { const c = sound.ctx; if (!c) return; let t = c.currentTime + .1;
      for (const ch of word) { for (const s of MORSE[ch]) { const o = c.createOscillator(), g = c.createGain(), d = s === '·' ? .09 : .27; o.frequency.value = 680; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .01); g.gain.setValueAtTime(.12, t + d); g.gain.linearRampToValueAtTime(0, t + d + .02); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + .05); t += d + .09; } t += .25; } };
    playIt(); m.querySelector('#play').onclick = playIt;
    const inp = m.querySelector('#mi'); inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') m.querySelector('#mc').click(); }; inp.focus();
    m.querySelector('#mc').onclick = () => { if (inp.value.trim().toUpperCase() !== word) { toast('Noch nicht ganz. Vergleiche jedes Zeichen mit der Tabelle.', true); return; }
      S.morse.done.push(word); ctx.earn(120); sound.jingle?.(); toast(`Entschlüsselt: „${word}“. ${story} +120 Taler`);
      if (word === 'SCHATZ') spawnChest(); ctx.markDirty(); morse(); };
  }
  const chests = [];
  function spawnChest(at) {
    let p = at; if (!p) { const R = Math.random; for (let k = 0; k < 60 && !p; k++) { const a = R() * 6.28, r = 20 + R() * 90, x = Math.cos(a) * r, z = Math.sin(a) * r / 1.08; if (inIsland(x, z) && height(x, z) > .6 && !reserved(x, z) && !world().at(Math.floor(x), Math.floor(z))) p = [x, z]; } }
    if (!p) return; if (!at) { S.chest = p; toast(`Die Schatzkiste liegt im ${compass(p[0] - player.pos.x, p[1] - player.pos.z)}. Folge dem goldenen Lichtstrahl!`); }
    const g = new THREE.Group(); g.position.set(p[0], height(p[0], p[1]), p[1]); scene.add(g);
    g.add(mesh(new THREE.BoxGeometry(.8, .5, .55), M('#7a4a22'), 0, .25, 0)); g.add(mesh(new THREE.CylinderGeometry(.28, .28, .8, 8, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI / 2), M('#8a5a2a'), 0, .5, 0));
    g.add(mesh(new THREE.BoxGeometry(.84, .08, .58), M('#d0a040', { m: .7 }), 0, .45, 0));
    const beam = mesh(new THREE.CylinderGeometry(.25, .25, 40, 8, 1, true), M('#ffd23a', { e: '#ffb020', ei: 1.5, t: .25, dw: false, side: THREE.DoubleSide }), 0, 20, 0); beam.castShadow = false; g.add(beam);
    chests.push({ g, x: p[0], z: p[1] });
  }

  // ================================================ BLITZABLEITER
  const bolts = [];
  const origLightning = ctx.sky.onLightning;
  ctx.sky.onLightning = (...a) => {
    const rods = world().buildings.filter(b => b.type === 'blitzableiter' && Math.hypot(b.x - player.pos.x, b.z - player.pos.z) < 90);
    if (!rods.length || places.kind) return origLightning?.(...a);
    const r = rods[Math.floor(Math.random() * rods.length)], top = new THREE.Vector3(r.x + .5, r.y + 4.9, r.z + .5);
    const pts = [new THREE.Vector3(top.x + (Math.random() - .5) * 20, top.y + 60, top.z + (Math.random() - .5) * 20)];
    for (let i = 1; i < 10; i++) { const k = i / 10; pts.push(new THREE.Vector3(pts[0].x + (top.x - pts[0].x) * k + (Math.random() - .5) * 3, pts[0].y + (top.y - pts[0].y) * k, pts[0].z + (top.z - pts[0].z) * k + (Math.random() - .5) * 3)); } pts.push(top);
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#e8f4ff' })); scene.add(line); bolts.push({ line, t: .35 });
    particles.sparks(top.x, top.y, top.z, 50); r.charge = 90; sound.thunder?.(1);
    if (Math.hypot(r.x - player.pos.x, r.z - player.pos.z) < 40) toast('⚡ Der Blitzableiter hat einen Blitz gefangen! Maschinen in der Nähe arbeiten 90 Sekunden doppelt so schnell.');
  };

  // ================================================ STERNBILDER (Sternwarte)
  function starmap() {
    const left = CONST.filter(c => !S.stars.includes(c.id));
    const m = modal('sterne', `<h2>🔭 Sternwarte</h2><div class="sub" id="sq"></div><canvas id="starmap" width="720" height="420"></canvas><div class="sub" id="sf"></div><div id="sb"></div>`);
    const cv = m.querySelector('canvas'), g = cv.getContext('2d'), R = rng(Date.now() % 1e6);
    if (!left.length) { m.querySelector('#sq').textContent = 'Du hast alle 8 Sternbilder gefunden! Der Himmel ist jetzt dein Freund.'; drawAll(); return; }
    const target = left[Math.floor(R() * left.length)], decoy = CONST.filter(c => c !== target)[Math.floor(R() * 7)];
    const place = (c, ox, oy, sc) => c.s.map(([x, y]) => [ox + x * sc, oy + y * sc]);
    const sc = 42 + R() * 14, tx = 60 + R() * 360, ty = 50 + R() * 200, dx = (tx > 330 ? 40 : 430) + R() * 60, dy = 60 + R() * 200;
    const T = place(target, tx, ty, sc), D = place(decoy, dx, dy, sc), field = Array.from({ length: 260 }, () => [R() * 720, R() * 420, R() * 1.2 + .3]);
    m.querySelector('#sq').innerHTML = `Finde <b>${target.name}</b> und klicke auf einen seiner Sterne. ${S.stars.length}/8 gefunden. Am schönsten ist es nachts, aber das Teleskop sieht auch am Tag.`;
    const hintC = document.createElement('canvas'); hintC.width = 160; hintC.height = 100; const h = hintC.getContext('2d'); h.fillStyle = '#0a1028'; h.fillRect(0, 0, 160, 100);
    const bx = Math.max(...target.s.map(s => s[0])) || 1, by = Math.max(...target.s.map(s => s[1])) || 1, ks = Math.min(130 / bx, 70 / by);
    h.strokeStyle = 'rgba(255,210,58,.6)'; for (const [a, b] of target.l) { h.beginPath(); h.moveTo(15 + target.s[a][0] * ks, 15 + target.s[a][1] * ks); h.lineTo(15 + target.s[b][0] * ks, 15 + target.s[b][1] * ks); h.stroke(); }
    h.fillStyle = '#fff'; for (const [x, y] of target.s) { h.beginPath(); h.arc(15 + x * ks, 15 + y * ks, 2.5, 0, 7); h.fill(); }
    hintC.style.cssText = 'float:right;border-radius:8px;margin-left:8px'; m.querySelector('#sq').prepend(hintC);
    let found = false;
    const draw = () => { g.fillStyle = '#050818'; g.fillRect(0, 0, 720, 420);
      for (const [x, y, r] of field) { g.fillStyle = `rgba(255,255,255,${.3 + r * .4})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      for (const [x, y] of [...D, ...T]) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill(); }
      if (found) { g.strokeStyle = '#ffd23a'; g.lineWidth = 2; for (const [a, b] of target.l) { g.beginPath(); g.moveTo(...T[a]); g.lineTo(...T[b]); g.stroke(); } g.fillStyle = '#ffd23a'; g.font = 'bold 18px sans-serif'; g.fillText(target.name, T[0][0], T[0][1] - 14); } };
    draw();
    cv.onclick = e => { if (found) return; const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * 720 / r.width, y = (e.clientY - r.top) * 420 / r.height;
      if (T.some(([a, b]) => Math.hypot(a - x, b - y) < 16)) { found = true; S.stars.push(target.id); S.stats.sternbilder = S.stars.length; ctx.earn(60); sound.jingle?.(); draw();
        m.querySelector('#sf').innerHTML = `<b>✨ ${target.name}!</b> ${target.fact} (+60 Taler)`; m.querySelector('#sb').innerHTML = `<button class="go">${S.stars.length < 8 ? 'Nächstes Sternbild' : 'Fertig'}</button>`; m.querySelector('#sb .go').onclick = () => S.stars.length < 8 ? starmap() : m.remove(); ctx.markDirty(); }
      else if (D.some(([a, b]) => Math.hypot(a - x, b - y) < 16)) toast(`Das ist ${decoy.name}, nicht ${target.name}. Schau dir die Form oben rechts an!`, true);
      else toast('Da ist nichts Besonderes. Suche die Form aus dem kleinen Bild.', true); };
    function drawAll() { g.fillStyle = '#050818'; g.fillRect(0, 0, 720, 420); CONST.forEach((c, i) => { const P = place(c, 20 + (i % 4) * 175, 30 + Math.floor(i / 4) * 200, 30); g.strokeStyle = '#ffd23a'; for (const [a, b] of c.l) { g.beginPath(); g.moveTo(...P[a]); g.lineTo(...P[b]); g.stroke(); } g.fillStyle = '#fff'; for (const [x, y] of P) { g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill(); } g.fillStyle = '#ffd23a'; g.font = '14px sans-serif'; g.fillText(c.name, P[0][0], P[0][1] - 10); }); }
  }

  // ================================================ PLANETEN-MODULE
  let lastPlanet = null, modG = null;
  const modMesh = id => { const g = new THREE.Group(), st = M('#d8dce2', { m: .5, r: .35 }), gl = M('#9fd8ff', { t: .6, e: '#2a6a9a', ei: .5 });
    if (id === 'habitat') { g.add(mesh(new THREE.CylinderGeometry(1.6, 1.7, .4, 14), st, 0, .2, 0)); g.add(mesh(new THREE.SphereGeometry(1.5, 16, 10, 0, 6.3, 0, 1.57), gl, 0, .4, 0)); g.add(mesh(new THREE.BoxGeometry(.8, 1.1, .8), st, 1.6, .55, 0)); }
    if (id === 'bohrer') { g.add(mesh(new THREE.BoxGeometry(1.2, .3, 1.2), st, 0, .15, 0)); for (const [a, b] of [[-.4, -.4], [.4, -.4], [0, .45]]) g.add(mesh(new THREE.CylinderGeometry(.05, .05, 2.6, 5), st, a, 1.4, b)); const d = mesh(new THREE.CylinderGeometry(.1, .1, 2.8, 6), M('#ff6a3a'), 0, 1.4, 0); d.name = 'mbohr'; g.add(d); }
    if (id === 'lager') { g.add(mesh(new THREE.CylinderGeometry(.9, .9, 2.4, 12), st, 0, 1.2, 0)); g.add(mesh(new THREE.SphereGeometry(.9, 12, 6, 0, 6.3, 0, 1.57), st, 0, 2.4, 0)); g.add(mesh(new THREE.BoxGeometry(.3, .3, .1), M('#ffd23a', { e: '#ffb020' }), 0, 1.6, .9)); }
    if (id === 'solar') { for (let i = 0; i < 3; i++) { const p = mesh(new THREE.BoxGeometry(1.4, .05, .9), M('#2a3a6a', { m: .6, r: .2 }), (i - 1) * 1.5, .9, 0); p.rotation.x = -.5; g.add(p); g.add(mesh(new THREE.CylinderGeometry(.04, .04, .9, 4), st, (i - 1) * 1.5, .45, 0)); } }
    if (id === 'lampe') { g.add(mesh(new THREE.CylinderGeometry(.06, .08, 2.2, 6), st, 0, 1.1, 0)); g.add(mesh(new THREE.SphereGeometry(.18, 8, 6), M('#fff2c0', { e: '#ffd060', ei: 2.5 }), 0, 2.3, 0)); }
    return g; };
  function drawMods() { const P = v10().planet; if (!P) return; modG?.removeFromParent(); modG = new THREE.Group(); P.g.add(modG);
    for (const m of S.pmods[P.p.i]?.list || []) { const o = modMesh(m.t), lx = m.x - P.o.x, lz = m.z - P.o.z; o.position.set(lx, P.ground(m.x, m.z) - P.o.y, lz); o.rotation.y = m.r || 0; modG.add(o); if (m.t === 'lampe') { const L = new THREE.PointLight('#ffd890', 3, 12, 1.6); L.position.set(lx, o.position.y + 2.3, lz); modG.add(L); } } }
  function planetProd(i) { const D = S.pmods[i]; if (!D) return 0; const drills = D.list.filter(m => m.t === 'bohrer').length, silos = D.list.filter(m => m.t === 'lager').length, sol = D.list.filter(m => m.t === 'solar').length;
    if (!drills || !silos) { D.last = Date.now(); return 0; } const per = 40000 / (1 + .5 * sol), n = Math.floor((Date.now() - D.last) / per);
    if (n > 0) { D.store = Math.min(40 * silos, (D.store || 0) + n * drills); D.last += n * per; } return D.store || 0; }
  function buildMenu() {
    const P = v10().planet, i = P.p.i, D = S.pmods[i] ||= { list: [], store: 0, last: Date.now() };
    const m = modal('pbau', `<h2>🏗️ Basis auf ${esc(P.p.name)}</h2><div class="sub">Module werden vor dir aufgestellt. Bohrer brauchen ein Lagersilo. Gebaut: ${D.list.length}/12</div>
      <div class="grid">${MODS.map(o => `<div class="card"><b>${o.icon} ${o.name}</b><small>${o.desc}</small>${needHtml(o.cost)}<button class="go" data-m="${o.id}" ${has(o.cost) && D.list.length < 12 ? '' : 'disabled'}>Aufstellen</button></div>`).join('')}</div>
      ${D.list.length ? '<button class="sm" id="undo" style="border:0;border-radius:8px;padding:6px 10px;cursor:pointer">Letztes Modul abbauen (Material zurück)</button>' : ''}`);
    m.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const o = MODS.find(x => x.id === b.dataset.m); if (!has(o.cost)) return; pay(o.cost);
      const f = player.face, x = player.pos.x + Math.cos(f) * 3.2, z = player.pos.z - Math.sin(f) * 3.2; planetProd(i);
      D.list.push({ t: o.id, x: +x.toFixed(2), z: +z.toFixed(2), r: -f }); drawMods(); sound.jingle?.(); toast(`${o.name} aufgestellt`); m.remove(); ctx.markDirty(); });
    m.querySelector('#undo')?.addEventListener('click', () => { const o = D.list.pop(), def = MODS.find(x => x.id === o.t); for (const [k, n] of Object.entries(def.cost)) give(k, n); drawMods(); m.remove(); ctx.markDirty(); });
  }

  // ================================================ METEORITEN
  const met = { objs: [], streaks: [], night: -1 };
  function meteorObj(p) { const g = new THREE.Group(); g.position.set(p.x, height(p.x, p.z), p.z); scene.add(g);
    g.add(mesh(new THREE.DodecahedronGeometry(.55, 0), M('#3a2e2c', { m: .5, r: .5, e: '#c04010', ei: .6 }), 0, .3, 0));
    const beam = mesh(new THREE.CylinderGeometry(.3, .3, 50, 8, 1, true), M('#ff7a30', { e: '#ff5010', ei: 1.5, t: .22, dw: false, side: THREE.DoubleSide }), 0, 25, 0); beam.castShadow = false; g.add(beam); return g; }
  function meteorShower() {
    toast('☄️ Ein Meteoritenschauer! Schau in den Himmel. Gleich schlagen welche ein.');
    for (let i = 0; i < 26; i++) setTimeout(() => { const a = Math.random() * 6.28, sx = player.pos.x + Math.cos(a) * 80, sz = player.pos.z + Math.sin(a) * 80;
      const g = new THREE.Mesh(new THREE.CylinderGeometry(.08, .02, 9, 5), new THREE.MeshBasicMaterial({ color: '#fff0c0', transparent: true, opacity: .9, fog: false })); g.position.set(sx, 70 + Math.random() * 20, sz);
      const dir = new THREE.Vector3(-Math.cos(a) + (Math.random() - .5), -.5, -Math.sin(a) + (Math.random() - .5)).normalize(); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().negate()); scene.add(g); met.streaks.push({ g, dir, t: 1.6 }); }, i * 450);
    setTimeout(() => { const n = 1 + Math.floor(Math.random() * 3);
      for (let k = 0; k < n; k++) { let p = null; for (let j = 0; j < 40 && !p; j++) { const a = Math.random() * 6.28, r = 15 + Math.random() * 50, x = player.pos.x + Math.cos(a) * r, z = player.pos.z + Math.sin(a) * r;
          if (inIsland(x, z) && height(x, z) > .6 && !reserved(x, z) && !world().at(Math.floor(x), Math.floor(z)) && !world().nodes.some(nd => nd.amount > 0 && Math.hypot(nd.x - x, nd.z - z) < 3)) p = { x: +x.toFixed(1), z: +z.toFixed(1) }; }
        if (!p) continue; try { v10().remoteDig({ x: p.x, z: p.z, s: -1, p: 1 }); } catch (e) { }
        S.meteors.push(p); met.objs.push({ p, g: meteorObj(p) }); particles.sparks(p.x, height(p.x, p.z) + 1, p.z, 60); particles.dust(p.x, height(p.x, p.z) + .3, p.z, 30, '#6a5040'); sound.thunder?.(.6);
        if (k === 0) toast(`Einschlag im ${compass(p.x - player.pos.x, p.z - player.pos.z)}! Folge dem roten Lichtstrahl zum Meteoriten.`); }
      ctx.markDirty(); }, 9000);
  }

  // ================================================ BEGLEITER
  let comp = null;
  function makeCompanion() { if (!S.companion) return; comp?.g.removeFromParent(); const P = PLANETS[S.companion.p], sp = P?.fauna[S.companion.s]; if (!sp) return;
    const o = Planet.prototype.creature.call({ p: P }, { ...sp, size: Math.min(.75, sp.size) }); scene.add(o); comp = { g: o, sp, pos: player.pos.clone(), t: 0, find: 150 }; }

  // ================================================ TAUCHEN
  const dive = { on: false, breath: 1, things: [] };
  function buildSea() {
    const R = rng(4242), cols = ['#ff6a8a', '#ffb040', '#a060ff', '#40e0c0', '#ff4040', '#f0f060'];
    for (let k = 0; k < 1600 && dive.things.length < 54; k++) { const a = R() * 6.28, r = 40 + R() * 100, x = Math.cos(a) * r, z = Math.sin(a) * r, h = height(x, z);
      if (h > -1.1 || h < -18) continue; const n = dive.things.length, type = n < 40 ? 'coral' : n < 54 ? 'clam' : 'chest', g = new THREE.Group(); g.position.set(x, h, z); g.rotation.y = R() * 6;
      if (type === 'coral') { const c = cols[n % cols.length]; for (let i = 0; i < 4; i++) { const b = mesh(new THREE.ConeGeometry(.08, .5 + R() * .6, 5), M(c, { e: c, ei: .3 }), (R() - .5) * .4, .3, (R() - .5) * .4); b.rotation.set((R() - .5) * .8, 0, (R() - .5) * .8); g.add(b); } }
      if (type === 'clam') { g.add(mesh(new THREE.SphereGeometry(.25, 8, 4, 0, 6.3, 0, 1.4).scale(1, .5, 1), M('#c8b8a8'), 0, .05, 0)); const top = mesh(new THREE.SphereGeometry(.25, 8, 4, 0, 6.3, 0, 1.4).scale(1, .5, 1), M('#d8c8b8'), 0, .1, -.1); top.rotation.x = -.6; g.add(top); g.add(mesh(new THREE.SphereGeometry(.06, 8, 6), M('#fff', { e: '#fff', ei: .4 }), 0, .1, 0)); }
      if (type === 'chest') { g.add(mesh(new THREE.BoxGeometry(.7, .45, .5), M('#5a3a1a'), 0, .22, 0)); g.add(mesh(new THREE.BoxGeometry(.74, .06, .54), M('#b09040', { m: .6 }), 0, .44, 0)); g.rotation.z = .2; }
      scene.add(g); dive.things.push({ i: n, type, g, x, z }); }
    for (const t of dive.things) if (S.dive.items.includes(t.i)) t.g.visible = t.type === 'coral';
  }

  // ================================================ build everything once the world is ready
  if(Object.keys(S.berg).length)buildVillage();
  if(S.xmas.deco||S.xmas.found.length)buildXmas();
  try { buildSea(); } catch (e) { console.warn('see', e); }
  function afterLoad() { refreshVillage(); refreshXmas(); for (const o of met.objs) o.g.removeFromParent(); met.objs = S.meteors.map(p => ({ p, g: meteorObj(p) }));
    for (const c of chests) c.g.removeFromParent(); chests.length = 0; if (S.chest) spawnChest(S.chest); makeCompanion(); for (const t of dive.things) t.g.visible = t.type === 'coral' || !S.dive.items.includes(t.i); }
  afterLoad();

  // ================================================ per-frame
  let last = player.pos.clone();
  function nearest(list, r) { let best = null, bd = r; for (const o of list) { const d = Math.hypot(o.x - player.pos.x, o.z - player.pos.z); if (d < bd) { bd = d; best = o; } } return best; }
  let prompt = null;
  function tick(dt, t) {
    const island = !places.kind, P = player.pos; prompt = null;
    // buffs
    if (buffOn('tempo') && island && !ctx.v10.balloon && !dive.on) { const dx = P.x - last.x, dz = P.z - last.z, d = Math.hypot(dx, dz); if (d > .001 && d < .6) { const nx = P.x + dx * .25, nz = P.z + dz * .25; if (!ctx.blocked(nx, nz)) { P.x = nx; P.z = nz; } } }
    if (buffOn('luft') && places.kind === 'planet') S.life = Math.min(1, S.life + dt / 320);
    buffs.innerHTML = S.buff && Date.now() < S.buff.until ? `<span class="panel">${BUFF[S.buff.id][0]} ${BUFF[S.buff.id][1]} ${Math.floor((S.buff.until - Date.now()) / 60000)}:${String(Math.floor((S.buff.until - Date.now()) / 1000) % 60).padStart(2, '0')}</span>` : '';
    // village people idle animation, look at the player
    if (village.g && village.c) { const far = P.distanceTo(village.c) > 95; village.g.visible = island && !far; for (const v of village.people) v.g.visible = island && P.distanceTo(v.pos) < 45; }
    for (const v of village.people) { v.t += dt; const d = v.pos.distanceTo(P); const tgt = d < 6 ? Math.atan2(-(P.z - v.pos.z), P.x - v.pos.x) : v.g.rotation.y;
      v.g.rotation.y += ((tgt - v.g.rotation.y + Math.PI * 3) % (Math.PI * 2) - Math.PI) * Math.min(1, dt * 3);
      v.armR.root.rotation.z = d < 4 && !S.berg[v.s.id] ? 2.6 + Math.sin(v.t * 8) * .4 : Math.sin(v.t * 1.3) * .05; v.body.rotation.y = Math.sin(v.t * .7) * .05; }
    if (island && village.c) { const i = village.people.findIndex(v => v.pos.distanceTo(P) < 2.4); if (i >= 0) prompt = { txt: `${SURV[i].name} (${SURV[i].role}): reden`, fn: () => talk(i) }; }
    // christmas
    if (xmas.tree) { xmas.tree.getObjectByName('stern').rotation.y += dt; xmas.balls.forEach((b, i) => { if (b.visible) b.material.emissiveIntensity = .5 + .5 * Math.sin(t * 3 + i); });
      if (island && Math.hypot(xmas.pos.x - P.x, xmas.pos.z - P.z) < 3.4) prompt = { txt: 'Weihnachtsbaum: schmücken', fn: treeDialog };
      for (const gf of xmas.gifts) if (gf.g.visible) { gf.g.position.y = height(gf.x, gf.z) + Math.abs(Math.sin(t * 2 + gf.i)) * .08; }
      const gf = island && nearest(xmas.gifts.filter(g => g.g.visible), 1.8); if (gf) prompt = { txt: '🎁 Geschenk öffnen', fn: () => openGift(gf) };
      xmas.snow.visible = island; if (island) { const p = xmas.snow.geometry.attributes.position; xmas.snow.position.set(Math.round(P.x), 0, Math.round(P.z));
        for (let i = 0; i < p.count; i++) { let y = p.getY(i) - dt * 1.4; if (y < -2) y = 30; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(t + i) * dt * .2); } p.needsUpdate = true; } }
    // chests, meteors
    for (const c of chests) c.g.children[3] && (c.g.children[3].material.opacity = .18 + .1 * Math.sin(t * 3));
    const ch = island && nearest(chests, 1.8); if (ch) prompt = { txt: 'Schatzkiste öffnen', fn: () => { ch.g.removeFromParent(); chests.splice(chests.indexOf(ch), 1); S.chest = null; ctx.earn(400); give('gold', 4); give('kristall', 2); sound.jingle?.(); particles.sparks(ch.x, height(ch.x, ch.z) + 1, ch.z, 50); toast('Schatz! +400 Taler, 4 Gold, 2 Kristall'); ctx.markDirty(); } };
    const mt = island && nearest(met.objs.map(o => ({ ...o, x: o.p.x, z: o.p.z })), 2.2);
    if (mt) prompt = { txt: '☄️ Meteorit aufheben', fn: () => { const o = met.objs.find(m => m.p === mt.p); o.g.removeFromParent(); met.objs.splice(met.objs.indexOf(o), 1); S.meteors.splice(S.meteors.indexOf(o.p), 1); give('meteorit', 1); give('eisen', 3); sound.clink?.(P.x, P.y, P.z); toast('Meteorit! Er besteht aus Eisen und Nickel aus dem All. (Verkauf: 150 Taler)'); ctx.markDirty(); } };
    for (const s of met.streaks) { s.t -= dt; s.g.position.addScaledVector(s.dir, dt * 70); s.g.material.opacity = Math.max(0, s.t / 1.6); if (s.t <= 0) s.g.removeFromParent(); } met.streaks = met.streaks.filter(s => s.t > 0);
    const night = 1 - ctx.sky.day, dayNo = Math.floor(ctx.sky.time / 600);
    if (island && night > .8 && met.night !== dayNo && !ctx.coop.isGuest) { met.night = dayNo; if (Math.random() < .35) meteorShower(); }
    // lightning rods
    for (const b of bolts) { b.t -= dt; if (b.t <= 0) b.line.removeFromParent(); } for (let i = bolts.length - 1; i >= 0; i--) if (bolts[i].t <= 0) bolts.splice(i, 1);
    for (const r of world().buildings) {
      if (r.type === 'blitzableiter') { const gl = r.obj.getObjectByName('blitz_ladung'); if (gl) { gl.visible = r.charge > 0; gl.scale.setScalar(1 + .2 * Math.sin(t * 10)); }
        if (r.charge > 0) { r.charge -= dt; for (const b of world().buildings) if ((b.def.kind === 'producer' || b.def.kind === 'crafter') && b.working && Math.hypot(b.x - r.x, b.z - r.z) < 15) b.timer += dt; if (Math.random() < dt * 3) particles.sparks(r.x + .5, r.y + 4.7, r.z + .5, 3); } }
      if (r.type === 'kochtopf') { const s = r.obj.getObjectByName('topf_suppe'); if (s) s.position.y = .65 + Math.sin(t * 3) * .01; if (Math.random() < dt * 1.5 && Math.hypot(r.x - P.x, r.z - P.z) < 30) particles.smoke(r.x + .5, r.y + .8, r.z + .5, .12); }
      if (r.type === 'telegraf') { const L = r.obj.getObjectByName('telegraf_lampe'), k = r.obj.getObjectByName('telegraf_taste'), on = S.morse.done.length < MSGS.length && Math.sin(t * 6) > .3 && Math.sin(t * 1.3) > 0; if (L) L.material.emissiveIntensity = on ? 2.5 : .2; if (k) k.rotation.z = on ? -.08 : 0; }
    }
    // planet modules
    const PL = v10().planet;
    if (PL !== lastPlanet) { lastPlanet = PL; if (PL) drawMods(); }
    if (PL&&places.surface?.home) { const D = S.pmods[PL.p.i];
      if (D) { modG?.traverse(o => { if (o.name === 'mbohr') o.rotation.y += dt * 5; });
        for (const m of D.list) { const d = Math.hypot(m.x - P.x, m.z - P.z);
          if (m.t === 'habitat' && d < 4.5) S.life = Math.min(1, S.life + dt * .25);
          if (m.t === 'lager' && d < 2.6) { const n = planetProd(PL.p.i); prompt = { txt: `Lagersilo: ${n} ${ITEMS[PL.p.biome.res]?.name} abholen`, fn: () => { const k = PL.p.biome.res, n2 = planetProd(PL.p.i); if (!n2) return toast('Das Silo ist noch leer.'); D.store = 0; give(k, n2); toast(`${n2} ${ITEMS[k].name} aus dem Silo geholt`); ctx.markDirty(); } }; } } }
      // taming
      if (!S.companion || S.companion.p !== PL.p.i || true) { const a = PL.animals.find(a => a.obj.getWorldPosition(new THREE.Vector3()).distanceTo(P) < 2.8);
        if (a && !(S.companion && S.companion.p === PL.p.i && S.companion.s === a.sp.id)) prompt = { txt: `${a.sp.name}: mit 3 Nahrung zähmen`, fn: () => { if ((S.inv.nahrung || 0) < 3) return toast('Du brauchst 3 Nahrung zum Zähmen.', true); ctx.spendItem('nahrung', 3);
          S.companion = { p: PL.p.i, s: a.sp.id, name: a.sp.name }; makeCompanion(); sound.jingle?.(); particles.sparks(P.x, P.y + 1, P.z, 20); toast(`${a.sp.name} folgt dir jetzt überallhin! Auf der Insel sucht er Rohstoffe für dich.`); ctx.markDirty(); } }; } }
    // companion follows
    if (comp) { const target = P.clone().add(new THREE.Vector3(-Math.cos(player.face) * 1.6 + Math.sin(player.face) * .8, 0, Math.sin(player.face) * 1.6 + Math.cos(player.face) * .8));
      const d = comp.pos.distanceTo(target); if (d > 25) comp.pos.copy(target); const moving = d > .4; if (moving) comp.pos.lerp(target, Math.min(1, dt * 2.5));
      comp.pos.y = ctx.ground(comp.pos.x, comp.pos.z); comp.t += dt; comp.g.position.copy(comp.pos);
      if (moving) comp.g.rotation.y = Math.atan2(target.x - comp.pos.x, target.z - comp.pos.z); const L = comp.g.userData.legs || []; L.forEach((l, i) => l.rotation.x = moving ? Math.sin(comp.t * 10 + (i % 2) * Math.PI) * .6 : 0);
      if (island) { comp.find -= dt; if (comp.find <= 0) { comp.find = 150 + Math.random() * 60; const k = ['erz', 'kupfer', 'zinn', 'kristall', 'gold', 'stein'][Math.floor(Math.random() * 6)], n = k === 'gold' || k === 'kristall' ? 1 : 3;
        give(k, n); particles.sparks(comp.pos.x, comp.pos.y + .5, comp.pos.z, 12); toast(`${S.companion.name} hat ${n} ${ITEMS[k].name} ausgegraben!`); } } }
    // diving
    const deep = island && ctx.surface42(P.x,P.z)-height(P.x,P.z)>1 && (P.y<ctx.surface42(P.x,P.z)+.25||dive.on);
    if (!deep && dive.on) stopDive();
    if (deep && !dive.on && !prompt) hint.innerHTML = '<kbd>Q</kbd> tauchen';
    if (dive.on) { const g = height(P.x, P.z), ty = Math.max(g + .35, ctx.surface42(P.x,P.z)-18); dive.y += (ty - dive.y) * Math.min(1, dt * 2); dive.breath -= dt / 30;
      player.obj.position.y = dive.y; camera.position.y=Math.max(height(camera.position.x,camera.position.z)+.55,Math.min(ctx.surface42(P.x,P.z)-.42,dive.y+1.68)); camera.lookAt(P.x, dive.y + .8, P.z);
      ctx.scene.fog.color.set('#145a7a'); ctx.scene.fog.near = 1; ctx.scene.fog.far = 22; under.style.setProperty('--sun202',String(Math.max(0,Math.min(1,(ctx.sky?.day??.65)*(1-(ctx.surface42(P.x,P.z)-dive.y)/24)))));under.classList.add('on'); breath.classList.remove('hidden'); breath.textContent = `🫧 Luft ${Math.max(0, Math.round(dive.breath * 100))}%`;
      if (Math.random() < dt * 6) particles.glow.spawn({ x: P.x + (Math.random() - .5) * .3, y: dive.y + 1.4, z: P.z + (Math.random() - .5) * .3, vx: 0, vy: 1.2, vz: 0, life: 1.4, size: .05, g: -.5, r: .8, gg: .95, b: 1, a: .8 });
      if (dive.breath <= 0) { toast('Luft ist alle! Du tauchst auf.', true); stopDive(); }
      const th = nearest(dive.things.filter(o => o.type !== 'coral' && o.g.visible).map(o => ({ ...o, x: o.x, z: o.z })), 1.9);
      if (th) prompt = { txt: th.type === 'clam' ? '🦪 Muschel öffnen' : '🧰 Versunkene Kiste öffnen', fn: () => { const o = dive.things[th.i]; o.g.visible = false; S.dive.items.push(o.i);
        if (o.type === 'clam') { give('perle', 1); S.stats.perlen = (S.stats.perlen || 0) + 1; toast('Eine Perle! (80 Taler beim Verkauf)'); } else { ctx.earn(250); give('gold', 2); toast('Versunkener Schatz: +250 Taler, 2 Gold'); } sound.jingle?.(); ctx.markDirty(); } }; }
    hint.classList.toggle('hidden', !prompt && !(deep && !dive.on)); if (prompt) hint.innerHTML = `<kbd>E</kbd> ${esc(prompt.txt)}`;
    last.copy(P);
  }
  function startDive() { ctx.disembark?.();dive.on = true; dive.breath = 1; dive.y = player.pos.y; toast('Du tauchst! Erkunde Riffe und Fischschwärme. Q: auftauchen.'); }
  function stopDive() { dive.on = false; under.classList.remove('on'); breath.classList.add('hidden'); }
  function key(e) {
    if (document.querySelector('.v10m')) return false;
    if (e.code === 'KeyE' && prompt) { prompt.fn(); return true; }
    if (e.code === 'KeyQ' && !places.kind && !ctx.getMode()) { if (dive.on) { stopDive(); return true; } if (ctx.surface42(player.pos.x,player.pos.z)-height(player.pos.x,player.pos.z)>1 && player.pos.y < ctx.surface42(player.pos.x,player.pos.z)+.25) { startDive(); return true; } }
    if (e.code === 'KeyB' && places.kind === 'planet') { if(places.surface&&!places.surface.home)places.surface.panel();else buildMenu(); return true; }
    return false;
  }
  function useBuilding(b) {
    if (b.type === 'kochtopf') { cook(); return true; }
    if (b.type === 'telegraf') { morse(); return true; }
    if (b.type === 'sternwarte') { starmap(); return true; }
    return false;
  }
  return { tick, key, useBuilding, afterLoad, get diving() { return dive.on; }, meteorShower, starmap, morse, cook, talk, village, xmas, buildMenu, get prompt() { return prompt; } };
}
