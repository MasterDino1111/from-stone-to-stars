// Game data: items, buildings, research. All numbers are prototype starting values.
export const ITEMS = {
  holz: { name: 'Holz', color: '#B07A45', model: 'item_holz' },
  stein: { name: 'Stein', color: '#9A948A', model: 'item_stein' },
  erz: { name: 'Erz', color: '#B5653A', model: 'item_erz' },
  kohle: { name: 'Holzkohle', color: '#2E2B2A', model: 'item_kohle' },
  kupfer: { name: 'Kupfer', color: '#C87A4A', model: 'item_kupfer' },
};

// size = footprint in tiles; scale = model scale; kind = belt | producer | crafter | storage | power
export const BUILDINGS = {
  rutsche: { name: 'Holzrutsche', size: 1, scale: 1, kind: 'belt', speed: 1.1, top: 0.25, cost: { holz: 1 },
    desc: 'Transportiert Items. Läuft nur geradeaus oder bergab.' },
  lederband: { name: 'Lederband', size: 1, scale: 1, kind: 'belt', speed: 2.4, top: 0.47, power: true, cost: { holz: 2, kupfer: 1 },
    desc: 'Schnelles Band, läuft auch bergauf. Braucht ein Wasserrad in der Nähe (8 Felder).' },
  kiste: { name: 'Kiste', size: 1, scale: 1, kind: 'storage', cost: { holz: 4 },
    desc: 'Nimmt alles auf, was hineinläuft. E drücken, um alles herauszunehmen.' },
  holzfaeller: { name: 'Holzfäller-Posten', size: 2, scale: 0.95, kind: 'producer', makes: 'holz', near: 'baum', radius: 5, time: 5, cost: { holz: 8, stein: 3 },
    desc: 'Fällt alle 5 Sekunden Holz von Bäumen in der Nähe (5 Felder).' },
  steinbruch: { name: 'Steinbruch', size: 2, scale: 0.95, kind: 'producer', makes: 'stein', near: 'fels', radius: 5, time: 6, cost: { holz: 8, stein: 4 },
    desc: 'Bricht alle 6 Sekunden Stein aus Felsen in der Nähe.' },
  erzmine: { name: 'Erzmine', size: 2, scale: 0.95, kind: 'producer', makes: 'erz', near: 'erz', radius: 5, time: 7, cost: { stein: 12, kohle: 4 },
    desc: 'Fördert alle 7 Sekunden Erz aus Erzvorkommen in der Nähe.' },
  meiler: { name: 'Kohlemeiler', size: 2, scale: 0.68, kind: 'crafter', input: { holz: 2 }, makes: 'kohle', time: 6, cost: { holz: 4, stein: 6 },
    desc: 'Macht aus 2 Holz 1 Holzkohle (6 Sekunden).' },
  lehmofen: { name: 'Lehmofen', size: 2, scale: 0.95, kind: 'crafter', input: { erz: 1, kohle: 1 }, makes: 'kupfer', time: 6, cost: { stein: 12, kohle: 3 },
    desc: 'Schmilzt 1 Erz mit 1 Holzkohle zu 1 Kupfer (6 Sekunden).' },
  wasserrad: { name: 'Wasserrad', size: 2, scale: 0.55, kind: 'power', radius: 8, water: true, cost: { holz: 16, stein: 10, kupfer: 3 },
    desc: 'Muss am Fluss stehen. Treibt Lederbänder im Umkreis von 8 Feldern an.' },
};

export const RESEARCH = [
  { id: 'meiler', unlocks: ['meiler'], cost: { holz: 6, stein: 4 }, needs: [],
    luma: 'Holz, das ohne Sauerstoff erhitzt wird, verbrennt nicht. Es wird zu Holzkohle: fast reiner Kohlenstoff, der viel heisser brennt.' },
  { id: 'rutsche', unlocks: ['rutsche', 'kiste'], cost: { holz: 8 }, needs: [],
    luma: 'Die Schwerkraft arbeitet gratis. Eine Rinne mit Gefälle transportiert Dinge ganz ohne Kraft. Das ist dein erstes Förderband.' },
  { id: 'holzfaeller', unlocks: ['holzfaeller'], cost: { holz: 12, stein: 6 }, needs: ['rutsche'],
    luma: 'Die Dorfbewohner helfen dir, wenn du ihnen Werkzeug gibst. Ein fester Posten liefert Holz, während du etwas anderes machst.' },
  { id: 'steinbruch', unlocks: ['steinbruch'], cost: { holz: 10, stein: 12 }, needs: ['holzfaeller'],
    luma: 'Mit Keilen und einem Dreibein aus Holz lassen sich Felsen in Blöcke spalten. Ein Hebel vervielfacht deine Kraft.' },
  { id: 'lehmofen', unlocks: ['lehmofen'], cost: { stein: 14, kohle: 4 }, needs: ['meiler'],
    luma: 'Bei über 1000 °C holt Kohlenstoff den Sauerstoff aus dem Erz. Übrig bleibt reines Kupfer. So begann die Bronzezeit.' },
  { id: 'erzmine', unlocks: ['erzmine'], cost: { stein: 16, kohle: 6, kupfer: 2 }, needs: ['lehmofen', 'holzfaeller'],
    luma: 'Erzadern laufen tief in den Fels. Ein abgestützter Stollen macht das Graben sicher.' },
  { id: 'wasserrad', unlocks: ['wasserrad', 'lederband'], cost: { holz: 20, stein: 12, kupfer: 5 }, needs: ['erzmine', 'steinbruch'],
    luma: 'Fliessendes Wasser trägt Energie. Ein Wasserrad verwandelt sie in Drehung, und Rollen mit Leder tragen Lasten sogar bergauf.' },
];

export const RESEARCH_NAMES = { meiler: 'Kohlemeiler', rutsche: 'Holzrutsche und Kiste', holzfaeller: 'Holzfäller-Posten', steinbruch: 'Steinbruch',
  lehmofen: 'Lehmofen', erzmine: 'Erzmine', wasserrad: 'Wasserrad und Lederband' };

export const GOAL_COPPER = 25;

export const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // E S W N on the (x,z) grid
