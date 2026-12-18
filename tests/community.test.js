import test from 'node:test';
import assert from 'node:assert/strict';
import { Music, THEMES } from '../src/music.js';
import { PLANETS } from '../src/v10.js';
import { RESEARCH, BUILDINGS, ITEMS } from '../src/data.js';
import { BUILD_GROUPS } from '../src/visuals.js';

test('Jeder Planet sowie Mond und Höhle haben eigene Musik', () => {
  const music = new Music();
  const places = ['cave', 'moon', ...PLANETS.map(p => p.biome.id)];
  const themes = places.map(place => music.theme(1, place));
  assert.deepEqual(new Set([...themes, 'morgen', 'sonne', 'abend', 'nacht']), new Set(Object.keys(THEMES)));
  assert.equal(new Set(themes).size, 8);
  assert.equal(Object.keys(THEMES).length, 12);
});

test('Chemieforschung schaltet beide Bauten im Menü und das Seifenrezept frei', () => {
  const tech = RESEARCH.find(r => r.id === 'chemie');
  for (const key of ['chemielabor', 'ballon']) {
    assert.ok(tech.unlocks.includes(key) && BUILDINGS[key]);
    assert.ok(BUILD_GROUPS.some(g => g.items.includes(key)));
  }
  const lab = BUILDINGS.chemielabor;
  assert.deepEqual(lab.input, { fleisch: 1, kohle: 1 });
  assert.equal(ITEMS[lab.makes].name, 'Seife');
});
