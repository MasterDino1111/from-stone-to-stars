import * as THREE from 'three';
import { ITEMS, BUILDINGS } from './data.js';
import { BUILD_GROUPS } from './visuals.js';
import {chassis} from './fleet.js';
import { groups, icons,box,bake } from './workshop.js';
import { addTerm } from './catalog.js';
import { H } from './modular.js';
// v2.5: the building factory makes building kits for every house, decoration and project (even without the research),
// and the block workshop lets you design your own blocks (colour, material, shape) that stack like the wooden blocks.

const KIT_GROUPS = ['Fahrzeuge','Hausbau', 'Mauerwerk', 'Einrichtung', 'Verzierung', 'Obergeschoss', 'Blöcke & Treppen', 'Licht', 'Dorf & Projekte', 'Stadt', 'Tiefe & Welt', 'Hof & See'];
const MATS = { holz: ['Holz', { balken: 1 }], stein: ['Beton', { beton: 1 }], ziegel: ['Ziegel', { ziegel: 2 }], glas: ['Glas', { scheibe: 1 }], metall: ['Metall', { platte: 1 }], leucht: ['Leuchtend', { leuchtstein: 1 }] };
const SHAPES = { wuerfel: 'Würfel', halb: 'Halbblock', platte: 'Platte', saeule: 'Säule', fenster: 'Fensterblock', gitter: 'Gitter', zinne: 'Zinne', treppe: 'Treppe', keil: 'Schräge', bogen: 'Bogen', zaun: 'Zaun', kugel: 'Kugel auf Sockel', kristall: 'Kristall' };
const PATTERNS = { glatt: 'Glatt', ziegel: 'Ziegel', bretter: 'Bretter', kacheln: 'Kacheln', streifen: 'Streifen', punkte: 'Punkte', karo: 'Karo', rauten: 'Rauten', moos: 'Moos', sterne: 'Sterne', rost: 'Rost', marmor: 'Marmor' };
const PALETTE = ['#e8dcc4', '#c49a6a', '#8a5a34', '#5a3b2a', '#9aa0a6', '#5a5e66', '#2a2a30', '#c0473a', '#e08a3a', '#f2d04a', '#5ab84a', '#2f7f6a', '#3f6f8a', '#4a5ad8', '#8a5ad8', '#e07ab0', '#ffffff', '#9fe6ff'];
export const BLOCK0 = { name: 'Mein Block', color: '#c0473a', color2: '#e8dcc4', mat: 'ziegel', shape: 'wuerfel', pattern: 'ziegel', glow: 0, clear: 0, frame: true, size: 1, anim: 'none', speed: 1, func: 'none', note: 0, parts: [] };
export const ANIMS = { none: 'Keine', drehen: 'Drehen', schweben: 'Schweben', pulsieren: 'Pulsieren', blinken: 'Blinken', wackeln: 'Wackeln', huepfen: 'Hüpfen' };
export const FUNCS = { none: 'Keine', licht: '💡 Lichtquelle', sprung: '🦘 Sprungfeld', tempo: '💨 Tempofeld', klang: '🎵 Klangblock', teleport: '🌀 Teleporter', heilung: '❤️ Heilquelle' };
const PART_SHAPES = { box: '□ Quader', kugel: '○ Kugel', zylinder: '▮ Zylinder', kegel: '▲ Kegel', ring: '◯ Ring' };
// extra cost for every property: animations need gears, functions their own parts, each modelled part one material part
const ANIM_COST = { zahnrad: 1 }, FUNC_COST = { licht: { leuchtstein: 1 }, sprung: { platte: 1, zahnrad: 1 }, tempo: { kabel: 1, platte: 1 }, klang: { kabel: 1, zahnrad: 1 }, teleport: { leuchtstein: 2, kabel: 2 }, heilung: { leuchtstein: 1, scheibe: 1 } };

// pattern textures, drawn once per combination
const texCache = new Map();
function patternTex(p, c1, c2) {
  const key = p + c1 + c2; if (texCache.has(key)) return texCache.get(key);
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'); g.fillStyle = c1; g.fillRect(0, 0, 64, 64); g.fillStyle = c2; g.strokeStyle = c2;
  let r = 7; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  if (p === 'ziegel') { g.lineWidth = 3; for (let y = 0; y <= 64; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(64, y); g.stroke(); for (let x = (y / 16) % 2 ? 16 : 0; x < 64; x += 32) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 16); g.stroke(); } } }
  if (p === 'bretter') { g.lineWidth = 2; for (let x = 0; x <= 64; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 64); g.stroke(); } for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(rnd() * 64, rnd() * 64, 2, 0, 7); g.fill(); } }
  if (p === 'kacheln') { g.lineWidth = 3; for (let v = 0; v <= 64; v += 21.3) { g.beginPath(); g.moveTo(v, 0); g.lineTo(v, 64); g.moveTo(0, v); g.lineTo(64, v); g.stroke(); } }
  if (p === 'streifen') for (let y = 0; y < 64; y += 16) g.fillRect(0, y, 64, 8);
  if (p === 'punkte') for (let y = 8; y < 64; y += 16) for (let x = 8; x < 64; x += 16) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
  if (p === 'karo') for (let y = 0; y < 64; y += 16) for (let x = (y / 16) % 2 ? 16 : 0; x < 64; x += 32) g.fillRect(x, y, 16, 16);
  if (p === 'rauten') { g.beginPath(); for (const [x, y] of [[32, 0], [64, 32], [32, 64], [0, 32]]) g.lineTo(x, y); g.closePath(); g.fill(); }
  if (p === 'moos') for (let i = 0; i < 90; i++) { g.globalAlpha = .4 + rnd() * .5; g.beginPath(); g.arc(rnd() * 64, rnd() * 64, 1 + rnd() * 3.5, 0, 7); g.fill(); }
  if (p === 'sterne') for (let i = 0; i < 9; i++) { const x = rnd() * 64, y = rnd() * 64, s = 2 + rnd() * 3; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, rr = k % 2 ? s * .45 : s; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); }
  if (p === 'rost') for (let i = 0; i < 60; i++) { g.globalAlpha = .25 + rnd() * .5; g.fillRect(rnd() * 64, rnd() * 64, 2 + rnd() * 8, 2 + rnd() * 6); }
  if (p === 'marmor') { g.lineWidth = 1.5; for (let i = 0; i < 6; i++) { g.globalAlpha = .5; g.beginPath(); let x = rnd() * 64, y = 0; g.moveTo(x, y); while (y < 64) { x += (rnd() - .5) * 14; y += 6; g.lineTo(x, y); } g.stroke(); } }
  g.globalAlpha = 1; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; texCache.set(key, t); return t;
}
const blockMat = (b0) => { const b = { ...BLOCK0, ...b0 }, map = b.pattern !== 'glatt' ? patternTex(b.pattern, b.color, b.color2) : null;
  const o = { color: map ? '#ffffff' : b.color, map, roughness: .8, flatShading: true };
  if (b.mat === 'glas' || b.clear > 0) Object.assign(o, { transparent: true, opacity: Math.max(.15, 1 - Math.max(b.clear, b.mat === 'glas' ? .55 : 0)), roughness: .1, metalness: .1 });
  if (b.mat === 'metall') Object.assign(o, { roughness: .3, metalness: .7 });
  const gl = b.mat === 'leucht' ? Math.max(.9, b.glow) : b.glow; if (gl > 0) Object.assign(o, { emissive: b.color, emissiveIntensity: gl, emissiveMap: map });
  return new THREE.MeshStandardMaterial(o); };
function blockModel(b0) {
  const b = { ...BLOCK0, ...b0 }, root = new THREE.Group(), g = new THREE.Group(), m = blockMat(b), h = H / 4, k = b.size, dark = new THREE.MeshStandardMaterial({ color: new THREE.Color(b.color).multiplyScalar(.55), flatShading: true });
  const box = (w, hh, d, x, y, z, mat = m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const mesh = (geo, x, y, z, mat = m) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const frame = (hh, y0 = 0) => { if (!b.frame) return; for (const y of [y0 + .02, y0 + hh - .02]) box(1.01 * k, .04, 1.01 * k, 0, y, 0, dark); };
  switch (b.shape) {
    case 'wuerfel': box(k, h, k, 0, h / 2, 0); frame(h); break;
    case 'halb': box(k, h / 2, k, 0, h / 4, 0); frame(h / 2); break;
    case 'platte': box(k, .1, k, 0, .05, 0); break;
    case 'saeule': box(k, .08, k, 0, .04, 0, dark); mesh(new THREE.CylinderGeometry(.36 * k, .36 * k, h - .16, 14), 0, h / 2, 0); box(k, .08, k, 0, h - .04, 0, dark); break;
    case 'fenster': for (const [x, z, w, d] of [[-.45, 0, .1, 1], [.45, 0, .1, 1], [0, -.45, 1, .1], [0, .45, 1, .1]]) box(w * k, h, d * k, x * k, h / 2, z * k, b.frame ? dark : m);
      box(.8 * k, h - .1, .8 * k, 0, h / 2, 0, new THREE.MeshStandardMaterial({ color: b.color2, transparent: true, opacity: .35, roughness: .1 })); break;
    case 'gitter': for (let i = 0; i < 5; i++) { box(.06, h, k, -.4 + i * .2, h / 2, 0); } box(k, .06, k, 0, .03, 0, dark); box(k, .06, k, 0, h - .03, 0, dark); break;
    case 'zinne': box(k, h * .55, k, 0, h * .275, 0); for (const x of [-.3, .3]) for (const z of [-.3, .3]) box(.36 * k, h * .45, .36 * k, x * k, h * .775, z * k); break;
    case 'treppe': for (let i = 0; i < 3; i++) box(k, h * (i + 1) / 3, k / 3, 0, h * (i + 1) / 6, (i - 1) * k / 3); break;
    case 'keil': { const sh = new THREE.Shape([new THREE.Vector2(-.5, 0), new THREE.Vector2(.5, 0), new THREE.Vector2(.5, h)]); const geo = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false }); geo.translate(0, 0, -.5); geo.scale(k, 1, k); mesh(geo, 0, 0, 0); break; }
    case 'bogen': box(.25 * k, h, k, -.375 * k, h / 2, 0); box(.25 * k, h, k, .375 * k, h / 2, 0); { const t = new THREE.Mesh(new THREE.TorusGeometry(.32 * k, .1, 6, 14, Math.PI), m); t.rotation.y = Math.PI / 2; t.position.y = h * .3; t.scale.z = 1; g.add(t); } box(k, h * .2, k, 0, h * .9, 0); break;
    case 'zaun': for (const x of [-.4, .4]) box(.12, h, .12, x * k, h / 2, 0); for (const y of [h * .3, h * .75]) box(k, .08, .08, 0, y, 0); break;
    case 'kugel': box(k, h * .35, k, 0, h * .175, 0, dark); mesh(new THREE.IcosahedronGeometry(.34 * k, 2), 0, h * .35 + .3 * k, 0); break;
    case 'kristall': box(k * .9, .08, k * .9, 0, .04, 0, dark); mesh(new THREE.OctahedronGeometry(.3 * k, 0), 0, h * .5, 0).scale.set(1, 1.8, 1); mesh(new THREE.OctahedronGeometry(.16 * k, 0), .25 * k, h * .3, .15).scale.set(1, 1.6, 1); break;
  }
  // modelled extra parts
  for (const p of (b.parts || []).slice(0, 8)) { const pm = new THREE.MeshStandardMaterial({ color: p.c, roughness: .6, flatShading: true, ...(b.glow > 0 ? { emissive: p.c, emissiveIntensity: b.glow * .6 } : {}) }), z = p.s;
    const geo = p.t === 'kugel' ? new THREE.IcosahedronGeometry(z / 2, 2) : p.t === 'zylinder' ? new THREE.CylinderGeometry(z / 2, z / 2, z, 14) : p.t === 'kegel' ? new THREE.ConeGeometry(z / 2, z, 14) : p.t === 'ring' ? new THREE.TorusGeometry(z / 2, z / 8, 8, 18) : new THREE.BoxGeometry(z, z * (p.h || 1), z);
    const o = mesh(geo, p.x, h + p.y, p.z, pm); o.rotation.y = (p.r || 0) * Math.PI / 180; }
  if (b.func === 'teleport') { const r = new THREE.Mesh(new THREE.TorusGeometry(.36 * k, .04, 8, 24), new THREE.MeshStandardMaterial({ color: '#b07aff', emissive: '#8a4aff', emissiveIntensity: 1.5 })); r.rotation.x = Math.PI / 2; r.position.y = h + .03; g.add(r); }
  if (b.func === 'sprung') { const r = new THREE.Mesh(new THREE.CylinderGeometry(.34 * k, .34 * k, .04, 18), new THREE.MeshStandardMaterial({ color: '#5ab84a' })); r.position.y = h + .02; g.add(r); }
  if (b.func === 'tempo') for (const zz of [-.15, .15]) { const a = new THREE.Mesh(new THREE.ConeGeometry(.12, .25, 3), new THREE.MeshStandardMaterial({ color: '#f2d04a', emissive: '#f2a000', emissiveIntensity: .8 })); a.rotation.z = -Math.PI / 2; a.position.set(0, h + .03, zz); a.scale.y = .2; g.add(a); }
  g.name = 'body'; root.add(g); return root;
}
const blockGroup = BUILD_GROUPS.find(g => g.name === 'Blöcke & Treppen') || BUILD_GROUPS.at(-1);
const blockCost = b0 => { const b = { ...BLOCK0, ...b0 }, c = { ...MATS[b.mat]?.[1] || { balken: 1 } }, add = o => { for (const [k, n] of Object.entries(o)) c[k] = (c[k] || 0) + n; };
  if (b.glow > .5 && b.mat !== 'leucht') add({ leuchtstein: 1 }); if (b.anim !== 'none') add(ANIM_COST); if (FUNC_COST[b.func]) add(FUNC_COST[b.func]);
  if (b.parts?.length) add(Object.fromEntries(Object.entries(MATS[b.mat]?.[1] || { balken: 1 }).map(([k, n]) => [k, Math.ceil(n * b.parts.length / 2)]))); return c; };
// custom blocks become real buildings with their own model; main.js registers saved ones before the world loads
export function registerBlock(b0, addModel) {
  const b = { ...BLOCK0, ...b0 };
  BUILDINGS[b.id] = { name: b.name, size: 1, scale: 1, kind: 'custom', block: true, cost: blockCost(b), anim: b.anim, speed: b.speed, func: b.func, note: b.note, desc: `Eigener Block: ${MATS[b.mat]?.[0]}, ${SHAPES[b.shape]}, Muster ${PATTERNS[b.pattern]}${b.anim !== 'none' ? ', Animation ' + ANIMS[b.anim] : ''}${b.func !== 'none' ? ', Funktion ' + FUNCS[b.func] : ''}. Stapelbar wie Holzblöcke.` };
  icons[b.id] = '🧱'; addModel(b.id, blockModel(b));
  if (!blockGroup.items.includes(b.id)) blockGroup.items.push(b.id); addTerm(b.id, `${b.name} eigener block ${MATS[b.mat]?.[0]} ${SHAPES[b.shape]} ${PATTERNS[b.pattern]}`);
}

export function createV25(ctx) {
  const { player, state: S, toast, sound } = ctx;
  const world = () => ctx.world;
  S.kits ||= {}; S.kitQueue ||= []; S.blocks ||= [];
  const el = (id, cls, html = '') => { const d = document.createElement('div'); d.id = id; d.className = cls; d.innerHTML = html; document.body.appendChild(d); return d; };
  const hint = el('v25hint', 'panel hidden'); hint.style.cssText = 'position:fixed;left:50%;bottom:254px;transform:translateX(-50%);padding:7px 13px;font-weight:700;font-size:13.5px;z-index:4';
  const modal = html => { document.querySelectorAll('.v10m').forEach(e => e.remove()); const m = el('v25m', 'v10m', `<div class="panel" style="max-width:820px;width:min(820px,95vw);max-height:90vh;overflow:auto"><button class="x">×</button>${html}</div>`); m.querySelector('.x').onclick = () => m.remove(); return m; };
  const nm = k => ITEMS[k]?.name || k;
  const kitCost = t => Object.fromEntries(Object.entries(BUILDINGS[t].cost || {}).filter(([k]) => ITEMS[k]).map(([k, n]) => [k, Math.ceil(n * 1.25)]));
  const kitTime = t => Math.max(3, Math.min(40, Object.values(BUILDINGS[t].cost || {}).reduce((a, n) => a + n, 0) / 4));
  const has = c => S.creative || Object.entries(c).every(([k, n]) => (S.inv[k] || 0) >= n);
  const pay = (c, times = 1) => { if (!S.creative) for (const [k, n] of Object.entries(c)) ctx.spendItem(k, n * times); };
  const costTxt = c => Object.entries(c).map(([k, n]) => `<span style="color:${(S.inv[k] || 0) >= n ? '#8de7cb' : '#ffb0a0'}">${n} ${nm(k)}</span>`).join(', ') || 'gratis';

  for (const b of S.blocks) registerBlock(b, ctx.addModel);

  // ------------------------------------------------------------------ factory UI
  let sel = { ...BLOCK0 }, tabOn = 'kits', filter = '';
  const kitList = () => { const out = []; for (const g of groups) if (KIT_GROUPS.includes(g.name)) for (const id of g.items) if (BUILDINGS[id] && !out.includes(id) && !BUILDINGS[id].name.includes('999')) out.push(id); return out; };
  // belt-fed continuous mode: the factory keeps building one chosen kit from the material delivered into it (no 25 % surcharge)
  const beltCost = t => S.blocks.some(x => x.id === t) ? Object.fromEntries(Object.entries(BUILDINGS[t].cost).map(([k, n]) => [k, n * 4])) : Object.fromEntries(Object.entries(BUILDINGS[t].cost || {}).filter(([k]) => ITEMS[k]));
  const storeHas = (b, c) => Object.entries(c).every(([k, n]) => (b.store?.[k] || 0) >= n);
  function autoBox(b) {
    const st = Object.entries(b.store || {}).filter(([, n]) => n > 0).map(([k, n]) => `${n} ${nm(k)}`).join(', ') || 'leer';
    if (!b.recipe || !BUILDINGS[b.recipe]) return `<div class="panel" style="padding:10px;margin-bottom:10px"><b>🔁 Dauerbetrieb</b>: Wähle bei einem Bausatz 🔁. Dann baut die Fabrik ihn immer wieder aus Material, das per Band oder Greifarm ankommt – ohne Aufpreis. <br><small>Im Lager: ${st}</small> ${st !== 'leer' ? '<button id="v25empty">Lager leeren</button>' : ''}</div>`;
    const c = beltCost(b.recipe), need = Object.entries(c).map(([k, n]) => `<span style="color:${(b.store?.[k] || 0) >= n ? '#8de7cb' : '#ffb0a0'}">${b.store?.[k] || 0}/${n} ${nm(k)}</span>`).join(', ');
    return `<div class="panel" style="padding:10px;margin-bottom:10px"><b>🔁 Dauerbetrieb: ${BUILDINGS[b.recipe].name}</b>${S.blocks.some(x => x.id === b.recipe) ? ' (4 Blöcke pro Durchgang)' : ''}<br><small>Braucht pro Stück: ${need}${b.kitT ? ` · in Arbeit, noch ${Math.ceil(b.kitT)} s` : ''}</small><br><small>Im Lager: ${st}</small> <button id="v25empty">Lager leeren</button></div>`;
  }
  function factory(b) {
    const tabs = `<div class="v17tabs">${[['kits', '🏠 Bausätze'], ['blocks', '🧱 Eigene Blöcke'], ['queue', `⏳ Warteschlange (${S.kitQueue.length})`]].map(([k, n]) => `<button data-tab="${k}" class="${k === tabOn ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    let html = `<h2>🏭 Baufabrik</h2>${tabs}`;
    if (tabOn === 'kits') { const list = kitList().filter(id => !filter || BUILDINGS[id].name.toLowerCase().includes(filter.toLowerCase()));
      html += `<p>Die Fabrik baut <b>Bausätze</b> für jedes Haus, jede Einrichtung und jedes Projekt – auch ohne Forschung. Ein Bausatz kostet etwas mehr Material, dafür baust du ihn danach gratis und sofort im Baumenü. ${world().hasElec(b) ? '⚡ Mit Strom: doppelt so schnell.' : 'Mit Strom arbeitet sie doppelt so schnell.'}</p>
        ${autoBox(b)}
        <input id="v25f" placeholder="Suchen …" value="${filter.replace(/"/g, '')}" style="width:100%;padding:8px 10px;border-radius:9px;border:1px solid #81bbae55;background:#0b1b23;color:#fff;font:inherit;margin-bottom:10px">
        <div class="v17list">${list.slice(0, 120).map(id => { const c = kitCost(id); return `<div class="v17row"><div class="v17big">${icons[id] || '🏗️'}</div><div class="i"><b>${BUILDINGS[id].name}</b> <small>${BUILDINGS[id].size}×${BUILDINGS[id].size} · ${Math.round(kitTime(id))} s · auf Lager: ${S.kits[id] || 0}</small><br><small>${costTxt(c)}</small></div>${[1, 5].map(n => `<button data-kit="${id}" data-n="${n}" ${has(Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v * n]))) ? '' : 'disabled'}>+${n}</button>`).join('')}<button data-auto="${id}" title="Dauerbetrieb mit Material vom Band" style="${b.recipe === id ? 'background:#8de7cb;color:#06201a' : ''}">🔁</button></div>`; }).join('')}</div>`; }
    if (tabOn === 'blocks') {
      const chip = (k, list) => Object.entries(list).map(([id, n]) => `<button data-set="${k}" data-v="${id}" class="v17btn" style="margin:2px;padding:6px 10px;${sel[k] === id ? '' : 'background:#24414a;color:#fff'}">${n}</button>`).join('');
      const sw = k => PALETTE.map(c => `<button data-col="${k}" data-v="${c}" style="width:26px;height:26px;margin:2px;border-radius:6px;border:${c === sel[k] ? '3px solid #fff' : '2px solid #0004'};background:${c};cursor:pointer"></button>`).join('') + ` <input type="color" data-pick="${k}" value="${sel[k]}" style="width:38px;height:28px;vertical-align:middle">`;
      const sl = (k, n, a, z) => `<label style="display:block;margin:6px 0">${n} <b>${Math.round(sel[k] * 100)}%</b><input type="range" data-sl="${k}" min="${a}" max="${z}" step="0.05" value="${sel[k]}" style="width:100%"></label>`;
      html += `<p>Entwirf deinen eigenen Block. Er erscheint im Baumenü unter „Blöcke & Treppen“. Gebaut wird er aus <b>Bauteilen</b> aus der Teilefabrik (Sägewerk, Ziegelei, Betonmischer, Scheibenwerk, Plattenpresse, Leuchtsteinwerk).</p>
        <div style="display:grid;grid-template-columns:1fr 230px;gap:14px;align-items:start"><div>
        <p><b>Name</b><br><input id="v25n" value="${sel.name.replace(/"/g, '')}" maxlength="22" style="width:100%;padding:8px;border-radius:8px;border:1px solid #81bbae55;background:#0b1b23;color:#fff;font:inherit"></p>
        <p><b>Hauptfarbe</b><br>${sw('color')}</p><p><b>Musterfarbe</b><br>${sw('color2')}</p>
        <p><b>Muster</b><br>${chip('pattern', PATTERNS)}</p>
        <p><b>Material</b> <small>(bestimmt die Bauteile)</small><br>${chip('mat', Object.fromEntries(Object.entries(MATS).map(([k, [n, c]]) => [k, `${n} · ${Object.keys(c).map(nm).join('+')}`])))}</p>
        <p><b>Form</b><br>${chip('shape', SHAPES)}</p>
        ${sl('size', 'Breite', .4, 1)}${sl('glow', 'Leuchten', 0, 2)}${sl('clear', 'Durchsichtig', 0, .85)}
        <h3>✨ Eigenschaften</h3><p><small>Jede Eigenschaft braucht eigene Bauteile (Animation: Zahnrad, Funktionen: siehe Kosten unten).</small></p>
        <p><b>Animation</b><br>${chip('anim', ANIMS)}</p>${sel.anim !== 'none' ? sl('speed', 'Tempo', .2, 3) : ''}
        <p><b>Funktion</b><br>${chip('func', FUNCS)}</p>${sel.func === 'klang' ? `<label style="display:block">Tonhöhe <b>${['C', 'D', 'E', 'F', 'G', 'A', 'H', 'c'][sel.note | 0]}</b><input type="range" data-sl="note" min="0" max="7" step="1" value="${sel.note}" style="width:100%"></label>` : ''}
        <p><small>${{ licht: 'Leuchtet nachts die Umgebung aus.', sprung: 'Draufstehen schleudert dich hoch in die Luft.', tempo: 'Darüberlaufen macht dich viel schneller.', klang: 'E spielt einen Ton – baue ganze Melodien.', teleport: 'E bringt dich zum nächsten Block der gleichen Sorte.', heilung: 'Daneben stehen füllt Leben und Sättigung auf.' }[sel.func] || ''}</small></p>
        <h3>🧩 Modellieren</h3><p><small>Setze bis zu 8 eigene Formen oben auf den Block. Jede Form kostet Material.</small></p>
        ${(sel.parts || []).map((p, i) => `<div class="panel" style="padding:8px;margin:6px 0"><div>${Object.entries(PART_SHAPES).map(([t, n]) => `<button data-pt="${i}" data-v="${t}" class="v17btn" style="margin:2px;padding:4px 8px;${p.t === t ? '' : 'background:#24414a;color:#fff'}">${n}</button>`).join('')} <input type="color" data-pc="${i}" value="${p.c}" style="width:34px;height:26px;vertical-align:middle"> <button data-pdel="${i}">🗑</button></div>
          ${[['x', 'Links/Rechts', -.5, .5], ['z', 'Vorne/Hinten', -.5, .5], ['y', 'Höhe', -.6, 1.2], ['s', 'Grösse', .08, 1], ['h', 'Streckung', .2, 4], ['r', 'Drehung', 0, 90]].map(([k, n, a, z]) => `<label style="display:inline-block;width:48%;font-size:12px">${n}<input type="range" data-pk="${i}" data-key="${k}" min="${a}" max="${z}" step="${k === 'r' ? 5 : .02}" value="${p[k] ?? (k === 'h' ? 1 : 0)}" style="width:100%"></label>`).join('')}</div>`).join('')}
        <p><button class="v17btn" id="v25addpart" ${(sel.parts || []).length >= 8 ? 'disabled' : ''}>➕ Form hinzufügen</button></p>
        <p><button class="v17btn" data-set="frame" data-v="${sel.frame ? '' : '1'}" style="${sel.frame ? '' : 'background:#24414a;color:#fff'}">${sel.frame ? '✔ Kantenrahmen' : 'Kantenrahmen aus'}</button></p>
        <p><button class="v17btn" id="v25save" ${S.blocks.length >= 32 ? 'disabled' : ''}>💾 Block erschaffen</button> <small>${S.blocks.length}/32 eigene Blöcke · kostet pro Stück ${costTxt(blockCost(sel))}</small></p></div>
        <div style="position:sticky;top:0"><canvas id="v25prev" width="230" height="230" style="border-radius:12px;background:#0b1b23;width:230px"></canvas><p><small>So sieht er gestapelt aus.</small></p></div></div>
        <h3>Deine Blöcke</h3><div class="v17list">${S.blocks.map(bl => { const c = BUILDINGS[bl.id].cost; return `<div class="v17row"><div class="v17big" style="color:${bl.color}">■</div><div class="i"><b>${bl.name}</b> <small>${MATS[bl.mat]?.[0]} · ${SHAPES[bl.shape]} · ${PATTERNS[bl.pattern || 'glatt']} · Bausätze: ${S.kits[bl.id] || 0}</small><br><small>pro Block ${costTxt(c)}</small></div><button data-edit="${bl.id}">✏️</button><button data-auto="${bl.id}" title="Dauerbetrieb mit Bauteilen vom Band" style="${b.recipe === bl.id ? 'background:#8de7cb;color:#06201a' : ''}">🔁</button><button data-kit="${bl.id}" data-n="10" ${has(Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v * 10]))) ? '' : 'disabled'}>+10</button><button data-del="${bl.id}">🗑</button></div>`; }).join('') || '<p><small>Noch keine eigenen Blöcke.</small></p>'}</div>`; }
    if (tabOn === 'queue') html += S.kitQueue.length ? `<div class="v17list">${S.kitQueue.map((q, i) => `<div class="v17row"><div class="v17big">${icons[q.t] || '🏗️'}</div><div class="i"><b>${q.n}× ${BUILDINGS[q.t]?.name || q.t}</b><br><small>${i === 0 ? `in Arbeit: noch ${Math.ceil(q.left)} s für das nächste Stück` : 'wartet'}</small></div></div>`).join('')}</div>` : '<p>Die Fabrik hat gerade nichts zu tun.</p>';
    const m = modal(html);
    m.querySelectorAll('[data-tab]').forEach(t => t.onclick = () => { tabOn = t.dataset.tab; factory(b); });
    const f = m.querySelector('#v25f'); if (f) { f.oninput = () => { clearTimeout(f.t); f.t = setTimeout(() => { filter = f.value; factory(b); m.querySelector('#v25f')?.focus(); }, 300); }; }
    m.querySelectorAll('[data-kit]').forEach(btn => btn.onclick = () => { const t = btn.dataset.kit, n = +btn.dataset.n, c = BUILDINGS[t].block && S.blocks.some(x => x.id === t) ? BUILDINGS[t].cost : kitCost(t);
      if (!has(Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v * n])))) return; pay(c, n);
      const q = S.kitQueue.find(x => x.t === t); if (q) q.n += n; else S.kitQueue.push({ t, n, left: BUILDINGS[t].block ? 1.5 : kitTime(t) }); ctx.markDirty(); toast(`🏭 ${n}× ${BUILDINGS[t].name} in Arbeit`); factory(b); });
    m.querySelectorAll('[data-auto]').forEach(x => x.onclick = () => { const id = x.dataset.auto; if(b.kitT)return toast('Warte, bis der laufende Bausatz fertig ist.'); b.recipe = b.recipe === id ? null : id; b.kitT = null; ctx.markDirty(); toast(b.recipe ? `🔁 Dauerbetrieb: ${BUILDINGS[id].name}. Liefere das Material per Band oder Greifarm in die Fabrik.` : 'Dauerbetrieb aus'); factory(b); });
    m.querySelector('#v25empty')?.addEventListener('click', () => { for (const [k, n] of Object.entries(b.store || {})) if (n > 0) ctx.give(k, n); b.store = {}; ctx.markDirty(); factory(b); });
    const keepName = () => { const n = m.querySelector('#v25n'); if (n) sel.name = n.value; };
    m.querySelectorAll('[data-col]').forEach(x => x.onclick = () => { keepName(); sel[x.dataset.col] = x.dataset.v; factory(b); });
    m.querySelectorAll('[data-pick]').forEach(x => x.addEventListener('input', () => { sel[x.dataset.pick] = x.value; preview(m); }));
    m.querySelectorAll('[data-pick]').forEach(x => x.addEventListener('change', () => { keepName(); factory(b); }));
    m.querySelectorAll('[data-set]').forEach(x => x.onclick = () => { keepName(); const k = x.dataset.set; sel[k] = k === 'frame' ? !!x.dataset.v : x.dataset.v; factory(b); });
    m.querySelectorAll('[data-sl]').forEach(x => { x.oninput = () => { sel[x.dataset.sl] = +x.value; x.previousElementSibling.textContent = Math.round(x.value * 100) + '%'; preview(m); }; });
    m.querySelector('#v25addpart')?.addEventListener('click', () => { keepName(); sel.parts = [...(sel.parts || []), { t: 'box', c: sel.color2, x: 0, y: .1, z: 0, s: .35, h: 1, r: 0 }]; factory(b); });
    m.querySelectorAll('[data-pt]').forEach(x => x.onclick = () => { keepName(); sel.parts[+x.dataset.pt].t = x.dataset.v; factory(b); });
    m.querySelectorAll('[data-pc]').forEach(x => x.addEventListener('input', () => { sel.parts[+x.dataset.pc].c = x.value; preview(m); }));
    m.querySelectorAll('[data-pdel]').forEach(x => x.onclick = () => { keepName(); sel.parts.splice(+x.dataset.pdel, 1); factory(b); });
    m.querySelectorAll('[data-pk]').forEach(x => x.oninput = () => { sel.parts[+x.dataset.pk][x.dataset.key] = +x.value; preview(m); });
    m.querySelectorAll('[data-edit]').forEach(x => x.onclick = () => { const bl = S.blocks.find(q => q.id === x.dataset.edit); if (bl) { sel = { ...BLOCK0, ...structuredClone(bl) }; delete sel.id; sel.name = bl.name + ' 2'; factory(b); } });
    m.querySelector('#v25save')?.addEventListener('click', () => { const name = (m.querySelector('#v25n').value || 'Mein Block').slice(0, 22), id = 'cb' + Date.now().toString(36);
      const bl = { ...structuredClone(sel), id, name }; S.blocks.push(bl); registerBlock(bl, ctx.addModel); S.kits[id] = (S.kits[id] || 0) + (S.creative ? 20 : 4); ctx.markDirty(); sound.pickup?.();
      toast(`🧱 „${name}“ erschaffen! 4 Stück liegen bereit (Baumenü → Blöcke & Treppen).`); ctx.refreshBuildMenu?.(); factory(b); });
    m.querySelectorAll('[data-del]').forEach(x => x.onclick = () => { const id = x.dataset.del; if (world().buildings.some(w => w.type === id)) return toast('Dieser Block ist noch verbaut. Reiss ihn zuerst ab.', true);
      S.blocks = S.blocks.filter(q => q.id !== id); delete S.kits[id]; blockGroup.items.splice(blockGroup.items.indexOf(id), 1); ctx.markDirty(); factory(b); });
    if (m.querySelector('#v25prev')) preview(m);
  }
  // 3D preview of the block being designed
  let prevR = null;
  function preview(m) {
    const cv = m.querySelector('#v25prev'); if (!cv) return;
    prevR ||= new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); prevR.setSize(230, 230, false);
    const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight('#ffffff', '#445566', 1.4)); const sun = new THREE.DirectionalLight('#fff', 1.6); sun.position.set(2, 4, 3); sc.add(sun);
    const o = blockModel({ ...sel }); for (let i = 0; i < 2; i++) { const c = o.clone(); c.position.y = i * H / 4; sc.add(c); } const o2 = o.clone(); o2.position.x = 1.02; sc.add(o2);
    const cam = new THREE.PerspectiveCamera(35, 1, .1, 50); cam.position.set(2.6, 2.3, 3.1); cam.lookAt(.5, .7, 0); prevR.render(sc, cam);
    cv.getContext('2d').clearRect(0, 0, 230, 230); cv.getContext('2d').drawImage(prevR.domElement, 0, 0);
  }

  // ------------------------------------------------------------------ chests: take and store single stacks
  function openChest(b) {
    const inv = S.inv, ic = k => ctx.itemIcon(k), row = (k, n, side) => `<div class="v17row"><div class="v17big">${ic(k)}</div><div class="i"><b>${nm(k)}</b> <small>${n}</small></div>${side === 'c'
      ? `<button data-take="${k}" data-n="1">1</button><button data-take="${k}" data-n="${n}">alle</button>` : `<button data-put="${k}" data-n="1">1</button><button data-put="${k}" data-n="10">10</button><button data-put="${k}" data-n="${n}">alle</button>`}</div>`;
    const chest = Object.entries(b.store).filter(([, n]) => n > 0), mine = Object.entries(inv).filter(([k, n]) => n > 0 && ITEMS[k]);
    const m = modal(`<h2>${b.def.toInv ? '🎒' : '📦'} ${b.def.name}</h2>${b.def.toInv ? '<p><small>Was per Band oder Greifarm hier ankommt, geht direkt in dein Inventar.</small></p>' : ''}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px"><div><h3>In der Truhe</h3><p><button class="v17btn" id="v25all" ${chest.length ? '' : 'disabled'}>⬅ Alles nehmen</button></p><div class="v17list">${chest.map(([k, n]) => row(k, n, 'c')).join('') || '<p><small>Leer</small></p>'}</div></div>
      <div><h3>Dein Inventar</h3><div class="v17list">${mine.map(([k, n]) => row(k, n, 'i')).join('') || '<p><small>Leer</small></p>'}</div></div></div>`);
    m.querySelectorAll('[data-take]').forEach(x => x.onclick = () => { const k = x.dataset.take, n = Math.min(+x.dataset.n, b.store[k] || 0); b.store[k] -= n; ctx.give(k, n); ctx.markDirty(); openChest(b); });
    m.querySelectorAll('[data-put]').forEach(x => x.onclick = () => { const k = x.dataset.put, n = Math.min(+x.dataset.n, inv[k] || 0); if (!n) return; inv[k] -= n; b.store[k] = (b.store[k] || 0) + n; ctx.renderInv(); ctx.markDirty(); openChest(b); });
    m.querySelector('#v25all').onclick = () => { for (const [k, n] of Object.entries(b.store)) if (n > 0) ctx.give(k, n); b.store = {}; ctx.markDirty(); openChest(b); };
    return true;
  }

  // ------------------------------------------------------------------ per frame
  let prompt0 = null;
  // placed custom blocks: animation and functions
  let live = [], liveT = 0, tt = 0, jumpCd = 0, healT = 0, lastP = null, au = null; const lights = [];
  const note = n => { try { au ||= new AudioContext(); const o = au.createOscillator(), g = au.createGain(), f = 261.63 * Math.pow(2, [0, 2, 4, 5, 7, 9, 11, 12][n | 0] / 12);
    o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.25, au.currentTime); g.gain.exponentialRampToValueAtTime(.001, au.currentTime + .9); o.connect(g).connect(au.destination); o.start(); o.stop(au.currentTime + .9); } catch {} };
  function blocksTick(dt, w) {
    tt += dt; liveT -= dt; if (liveT <= 0) { liveT = .5; live = w.buildings.filter(b => b.def.block && (b.def.anim && b.def.anim !== 'none' || b.def.func && b.def.func !== 'none'));
      const ls = live.filter(b => b.def.func === 'licht').sort((a, c) => Math.hypot(a.x - player.pos.x, a.z - player.pos.z) - Math.hypot(c.x - player.pos.x, c.z - player.pos.z)).slice(0, 4);
      while (lights.length < ls.length) { const l = new THREE.PointLight('#ffd8a0', 0, 9, 1.6); ctx.scene.add(l); lights.push(l); }
      lights.forEach((l, i) => { const b = ls[i]; l.intensity = b ? 5 : 0; if (b) { l.color.set(S.blocks.find(x => x.id === b.type)?.color || '#ffd8a0'); l.position.set(b.x + .5, b.y + H / 4 + .4, b.z + .5); } }); }
    for (const b of live) { const d = b.def, bd = b.obj.getObjectByName('body'); if (!bd || !b.obj.visible) continue; const t = tt * (d.speed || 1) + b.id;
      if (d.anim === 'drehen') bd.rotation.y = t * 1.5; else if (d.anim === 'schweben') bd.position.y = .12 + Math.sin(t * 2) * .12; else if (d.anim === 'pulsieren') bd.scale.setScalar(1 + Math.sin(t * 3) * .08);
      else if (d.anim === 'blinken') bd.visible = Math.sin(t * 4) > -.5; else if (d.anim === 'wackeln') bd.rotation.z = Math.sin(t * 3) * .18; else if (d.anim === 'huepfen') bd.position.y = Math.abs(Math.sin(t * 3)) * .3; }
    // standing on or next to a function block
    jumpCd -= dt; const P = player.pos;
    for (const b of live) { const d = b.def; if (!d.func || d.func === 'none') continue; const dx = P.x - b.x - .5, dz = P.z - b.z - .5, top = b.y + H / 4, onTop = Math.abs(dx) < .6 && Math.abs(dz) < .6 && P.y > top - .35 && P.y < top + .5;
      if (d.func === 'sprung' && onTop && jumpCd <= 0) { player.vy = 15; jumpCd = .6; ctx.sound.jump?.(); }
      if (d.func === 'tempo' && onTop && lastP) { P.x += (P.x - lastP.x) * 1.4; P.z += (P.z - lastP.z) * 1.4; }
      if (d.func === 'heilung' && Math.hypot(dx, dz) < 2.2) { healT -= dt; if (healT <= 0) { healT = 1; if (S.life !== undefined) S.life = Math.min(1, S.life + .05); ctx.heal?.(); } } }
    lastP = P.clone();
  }
  function tick(dt) {
    const w = world(); if (!w || ctx.places?.kind) { hint.classList.add('hidden'); return; }
    blocksTick(dt, w);
    const fabs = w.buildings.filter(b => b.type === 'baufabrik' && !b.broken);
    for(const b of fabs){
      const id=b.kitT&&BUILDINGS[b.recipe]?.vehicle?b.recipe:null;
      if(b.assemblyId!==id){
        if(b.assembly)b.obj.remove(b.assembly);
        b.assemblyId=id;b.assembly=null;
        if(id){
          const model=chassis(id,box,bake);model.position.set(0,2.04,0);model.scale.setScalar(.43);
          b.assembly=model;b.obj.add(model);
        }
      }
      if(b.assembly){
        const f=1-b.kitT/kitTime(id);
        b.assembly.rotation.y+=dt*.8;
        b.assembly.children.forEach((part,i,list)=>part.visible=i===list.length-1||i/list.length<f);
      }
    }
    if (!ctx.coop?.isGuest&&fabs.length && S.kitQueue.length) { const q = S.kitQueue[0], speed = fabs.length * (fabs.some(b => w.hasElec(b)) ? 2 : 1); q.left -= dt * speed;
      for (const b of fabs) { const a = b.obj.getObjectByName('arm'); if (a) a.rotation.y += dt * 2; }
      if (q.left <= 0) { S.kits[q.t] = (S.kits[q.t] || 0) + 1; q.n--; q.left = BUILDINGS[q.t]?.block ? 1.5 : kitTime(q.t); if (q.n <= 0) { S.kitQueue.shift(); toast(`🏭 Fertig: ${BUILDINGS[q.t]?.name} (${S.kits[q.t]} Bausätze bereit, im Baumenü gratis bauen)`); ctx.refreshBuildMenu?.(); } ctx.markDirty(); } }
    for (const b of fabs) { if (ctx.coop?.isGuest||!b.recipe || !BUILDINGS[b.recipe]) continue; b.store ||= {};
      if (!b.kitT) { const c = beltCost(b.recipe); if (storeHas(b, c)) { for (const [k, n] of Object.entries(c)) b.store[k] -= n; b.kitT = BUILDINGS[b.recipe].block ? 3 : kitTime(b.recipe);ctx.markDirty(); } }
      else { b.kitT -= dt * (w.hasElec(b) ? 2 : 1); const a = b.obj.getObjectByName('arm'); if (a) a.rotation.y += dt * 3;
        if (b.kitT <= 0) { b.kitT = null; S.kits[b.recipe] = (S.kits[b.recipe] || 0) + (S.blocks.some(x => x.id === b.recipe) ? 4 : 1); ctx.markDirty(); if ((S.kits[b.recipe] || 0) <= 4) ctx.refreshBuildMenu?.(); } } }
    prompt0 = null;
    for (const b of live) { const f = b.def.func; if ((f === 'klang' || f === 'teleport') && Math.hypot(b.x + .5 - player.pos.x, b.z + .5 - player.pos.z) < 1.8) prompt0 = f === 'klang'
      ? { t: `E: Ton spielen (${['C', 'D', 'E', 'F', 'G', 'A', 'H', 'c'][b.def.note | 0]})`, fn: () => note(b.def.note) }
      : { t: 'E: Teleportieren', fn: () => { const all = w.buildings.filter(o => o.type === b.type && o !== b); if (!all.length) return toast('Baue einen zweiten gleichen Teleporter-Block als Ziel.', true); const to = all[(all.indexOf(b.tpNext) + 1) % all.length] || all[0]; b.tpNext = to;
          player.pos.set(to.x + .5, to.y + H / 4 + .1, to.z + .5); player.vy = 0; ctx.particles?.sparks?.(to.x + .5, to.y + 1, to.z + .5, 30); note(7); } }; }
    for (const b of fabs) if (Math.hypot(b.x + 1 - player.pos.x, b.z + 1 - player.pos.z) < 2.6) prompt0 = { t: `E: Baufabrik${b.recipe && BUILDINGS[b.recipe] ? ` · 🔁 ${BUILDINGS[b.recipe].name}${b.kitT ? ' läuft' : ' wartet auf Material'}` : ''}${S.kitQueue.length ? ` (${S.kitQueue[0].n}× ${BUILDINGS[S.kitQueue[0].t]?.name} in Arbeit)` : ''}`, fn: () => ctx.coop?.isGuest?toast('Die Spielleitung steuert die Baufabrik.'):factory(b) };
    if (prompt0 && !ctx.getMode()) { hint.textContent = prompt0.t; hint.classList.remove('hidden'); } else hint.classList.add('hidden');
  }
  function key(e) { if (document.querySelector('.v10m')) return false; if (e.code === 'KeyE' && prompt0 && !ctx.getMode()) { prompt0.fn(); return true; } return false; }
  return { tick, key, openChest };
}
