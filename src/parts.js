import {goods,symbols,tech} from './materials.js';
import * as T from 'three';
// Parts factory (v2.7): small machines that turn raw materials into building parts. They take their inputs from belts or arms
// and push the finished part out the front, like every other crafter. Custom blocks and kits are built from these parts.

export const PART_ITEMS = { ...goods,
  balken: { name: 'Holzbalken', color: '#b8834a', model: 'item_balken' },
  ziegel: { name: 'Ziegel', color: '#b5523a', model: 'item_ziegel' },
  beton: { name: 'Betonplatte', color: '#a8a8a2', model: 'item_beton' },
  scheibe: { name: 'Glasscheibe', color: '#9fe0ff', model: 'item_scheibe' },
  platte: { name: 'Metallplatte', color: '#8a96a2', model: 'item_platte' },
  zahnrad: { name: 'Zahnrad', color: '#c8a050', model: 'item_zahnrad' },
  kabel: { name: 'Kabelrolle', color: '#d07030', model: 'item_kabel' },
  leuchtstein: { name: 'Leuchtstein', color: '#9fffe0', model: 'item_leuchtstein' },
};
export const PART_ICONS = { ...symbols, balken: '🪵', ziegel: '🧱', beton: '⬜', scheibe: '🪟', platte: '🔩', zahnrad: '⚙️', kabel: '🧵', leuchtstein: '💠' };

const m = (icon, name, cost, desc, input, makes, time, extra = {}) => [icon, name, cost, desc, { kind: 'crafter', input, makes, time, ...extra }];
export const PART_MACHINES = {
  saegewerk: m('🪚', 'Sägewerk', { holz: 8, stein: 4 }, 'Sägt aus 2 Holz einen Holzbalken. Holz per Band hinten oder mit E einlegen, der Balken kommt vorne raus.', { holz: 2 }, 'balken', 3),
  ziegelei: m('🧱', 'Ziegelei', { stein: 10, holz: 4 }, 'Brennt aus 2 Stein und 1 Kohle einen Ziegel.', { stein: 2, kohle: 1 }, 'ziegel', 4),
  betonmischer: m('🌀', 'Betonmischer', { stein: 12, holz: 6 }, 'Mischt aus 1 Stein und 1 Sand eine Betonplatte.', { stein: 1, sand: 1 }, 'beton', 3),
  scheibenwerk: m('🪟', 'Scheibenwerk', { stein: 8, glas: 4 }, 'Walzt aus 2 Glas eine Glasscheibe.', { glas: 2 }, 'scheibe', 4),
  plattenpresse: m('🔨', 'Plattenpresse', { eisen: 6, stein: 6 }, 'Presst aus 1 Eisen eine Metallplatte.', { eisen: 1 }, 'platte', 3),
  zahnradfraese: m('⚙️', 'Zahnradfräse', { eisen: 6, kupfer: 2 }, 'Fräst aus 1 Eisen und 1 Kupfer ein Zahnrad.', { eisen: 1, kupfer: 1 }, 'zahnrad', 4),
  kabelzieher: m('🧵', 'Kabelzieher', { kupfer: 6, holz: 4 }, 'Zieht aus 2 Kupfer eine Kabelrolle.', { kupfer: 2 }, 'kabel', 3),
  leuchtwerk: m('💠', 'Leuchtsteinwerk', { glas: 6, kupfer: 4 }, 'Schmilzt 1 Kristall und 1 Glas zu einem Leuchtstein. Braucht Strom.', { kristall: 1, glas: 1 }, 'leuchtstein', 5, { elec: true }),
};
// which research unlocks which part machine
export const PART_UNLOCKS = { rutsche: ['saegewerk', 'ziegelei', 'betonmischer'], glas: ['scheibenwerk'], eisen: ['plattenpresse', 'zahnradfraese'], wasserrad: ['kabelzieher'], greifarm: ['leuchtwerk'] };

(PART_UNLOCKS.strom??=[]).push('montage33','kranwerk','formdruck','leitstand','kernlabor','biotop');
(PART_UNLOCKS.rakete??=[]).push('reaktor');
for(const [id,ids] of Object.entries(tech))(PART_UNLOCKS[id]??=[]).push(...ids);

export function partModels(tpl) {
  const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .6, flatShading: true, ...o });
  const it = fn => { const g = new T.Group(); fn(g); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };
  const box = (g, c, x, y, z, w, h, d, o) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), M(c, o)); b.position.set(x, y, z); g.add(b); return b; };
  tpl.item_balken = it(g => { box(g, '#b8834a', 0, .08, 0, .42, .12, .14); box(g, '#8a5a30', .211, .08, 0, .01, .12, .14); });
  tpl.item_ziegel = it(g => { box(g, '#b5523a', 0, .07, 0, .3, .12, .16); box(g, '#d9cfc0', 0, .132, 0, .31, .01, .17); });
  tpl.item_beton = it(g => box(g, '#a8a8a2', 0, .05, 0, .32, .08, .32));
  tpl.item_scheibe = it(g => { box(g, '#9fe0ff', 0, .15, 0, .3, .28, .03, { transparent: true, opacity: .6, roughness: .1 }); box(g, '#6a5a4a', 0, .015, 0, .32, .03, .06); });
  tpl.item_platte = it(g => box(g, '#8a96a2', 0, .03, 0, .34, .04, .26, { metalness: .7, roughness: .3 }));
  tpl.item_zahnrad = it(g => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, t = box(g, '#c8a050', Math.cos(a) * .13, .05, Math.sin(a) * .13, .07, .07, .07, { metalness: .7, roughness: .3 }); t.rotation.y = -a; }
    const c = new T.Mesh(new T.CylinderGeometry(.12, .12, .07, 16), M('#c8a050', { metalness: .7, roughness: .3 })); c.position.y = .05; g.add(c); });
  tpl.item_kabel = it(g => { const r = new T.Mesh(new T.TorusGeometry(.11, .05, 8, 16), M('#d07030', { metalness: .5 })); r.rotation.x = Math.PI / 2; r.position.y = .06; g.add(r); });
  tpl.item_leuchtstein = it(g => { const s = new T.Mesh(new T.OctahedronGeometry(.13), M('#9fffe0', { emissive: '#40ffc0', emissiveIntensity: 1.2 })); s.position.y = .14; g.add(s); });
}
