// Achievements with small rewards (suit colours, patches, the robot companion).
export const ACH = [
  ...[['jaeger','Jäger','hunt','Jagdgrün'], ['grill','Grillmeister','cook','Glut'], ['rutschen','Rutschpartie','slide','Lagune'], ['himmel','Himmelsstürmer','bounce','Polarlicht']].map(([id,name,key,color])=>({id,name,desc:'Meistere die neue Aktivität',check:c=>c.local[key]>=1,reward:'Anzugfarbe '+color})),

  { id: 'holz100', name: 'Holzfäller', desc: '100 Holz gesammelt', check: c => c.stats.holz >= 100, reward: 'Anzugfarbe Waldgrün' },
  { id: 'erfinder', name: 'Erfinder', desc: '5 Dinge erfunden', check: c => c.state.researched.length >= 5, reward: 'Begleiter Roboter' },
  { id: 'genie', name: 'Genie', desc: '12 Dinge erfunden', check: c => c.state.researched.length >= 12, reward: 'Abzeichen Atom' },
  { id: 'fabrik', name: 'Fabrikchef', desc: '30 Gebäude gebaut', check: c => c.world.buildings.length >= 30, reward: 'Anzugfarbe Signalorange' },
  { id: 'band50', name: 'Förderband-Fan', desc: '50 Bänder verlegt', check: c => c.world.buildings.filter(b => b.def.kind === 'belt').length >= 50, reward: 'Anzugfarbe Kupfer' },
  { id: 'kohle', name: 'Köhler', desc: 'Erste Holzkohle gemacht', check: c => (c.stats.made_kohle || 0) >= 1, reward: 'Anzugfarbe Kohleschwarz' },
  { id: 'bronze', name: 'Bronzezeit', desc: 'Erste Bronze gegossen', check: c => (c.stats.made_bronze || 0) >= 1, reward: 'Anzugfarbe Bronze' },
  { id: 'eisen', name: 'Eisenzeit', desc: 'Erstes Eisen geschmolzen', check: c => (c.stats.made_eisen || 0) >= 1, reward: 'Abzeichen Blitz' },
  { id: 'dorf', name: 'Bürgermeister', desc: '3 Steinhütten gebaut', check: c => c.world.buildings.filter(b => b.type === 'steinhuette').length >= 3, reward: 'Anzugfarbe Himmelblau' },
  { id: 'feuer', name: 'Feuerwehr', desc: 'Einen Waldbrand gelöscht', check: c => c.local.doused >= 1, reward: 'Anzugfarbe Feuerrot' },
  { id: 'kapsel', name: 'Mechaniker', desc: 'Die Kapsel repariert', check: c => c.state.capsuleFixed, reward: 'Abzeichen Stern' },
  { id: 'sterne', name: 'Sternengucker', desc: 'Durch das Teleskop geschaut', check: c => !!c.stats.scope, reward: 'Visier Sternenlicht' },
  { id: 'rakete', name: 'Heimkehr', desc: 'Die Rakete gestartet', check: c => c.state.launched, reward: 'Abzeichen Rakete und Anzugfarbe Gold' },
  { id: 'emotes', name: 'Showtalent', desc: '5 verschiedene Emotes benutzt', check: c => c.local.emotes.size >= 5, reward: 'Anzugfarbe Pink' },
  { id: 'rennen', name: 'Rennfahrer', desc: 'Ein Wettrennen beendet', check: c => c.local.raced >= 1, reward: 'Visier Gold' },
  { id: 'rennen90', name: 'Blitzschnell', desc: 'Wettrennen unter 90 Sekunden', check: c => c.local.bestRace && c.local.bestRace < 90, reward: 'Anzugfarbe Neongrün' },
  { id: 'foto', name: 'Fotograf', desc: 'Ein Foto im Fotomodus gemacht', check: c => c.local.photos >= 1, reward: 'Abzeichen Kamera' },
  { id: 'coop', name: 'Teamwork', desc: 'Mit Freunden im Co-op gespielt', check: c => c.local.coop >= 1, reward: 'Anzugfarbe Lila' },
  { id: 'highfive', name: 'Gib mir fünf', desc: 'Ein High Five im Co-op', check: c => c.local.highfive >= 1, reward: 'Abzeichen Herz' },
];
export const SUIT_COLORS = [
  {id:'jagdgruen',name:'Jagdgrün',c:'#647d48',ach:'jaeger'}, {id:'glut',name:'Glut',c:'#f59063',ach:'grill'}, {id:'lagune',name:'Lagune',c:'#36b6b0',ach:'rutschen'}, {id:'polarlicht',name:'Polarlicht',c:'#b49df4',ach:'himmel'},

  { id: 'weiss', name: 'Weiss', c: '#f2f2f2' }, { id: 'grau', name: 'Mondgrau', c: '#b8bcc4' }, { id: 'sand', name: 'Sand', c: '#e6d5b0' },
  { id: 'gruen', name: 'Waldgrün', c: '#5f8f4a', ach: 'holz100' }, { id: 'orange', name: 'Signalorange', c: '#ff8a3c', ach: 'fabrik' }, { id: 'kupfer', name: 'Kupfer', c: '#c87a4a', ach: 'band50' },
  { id: 'schwarz', name: 'Kohleschwarz', c: '#3a3a40', ach: 'kohle' }, { id: 'bronze', name: 'Bronze', c: '#c9953c', ach: 'bronze' }, { id: 'blau', name: 'Himmelblau', c: '#7fb7ff', ach: 'dorf' },
  { id: 'rot', name: 'Feuerrot', c: '#e8463a', ach: 'feuer' }, { id: 'gold', name: 'Gold', c: '#f0c040', ach: 'rakete' }, { id: 'pink', name: 'Pink', c: '#ff7fae', ach: 'emotes' },
  { id: 'neon', name: 'Neongrün', c: '#7dff6a', ach: 'rennen90' }, { id: 'lila', name: 'Lila', c: '#a07fe0', ach: 'coop' },
];
export const PATCHES = [
  { id: 'ch', name: 'Schweiz' }, { id: 'stern', name: 'Stern', ach: 'kapsel' }, { id: 'atom', name: 'Atom', ach: 'genie' }, { id: 'blitz', name: 'Blitz', ach: 'eisen' },
  { id: 'rakete', name: 'Rakete', ach: 'rakete' }, { id: 'kamera', name: 'Kamera', ach: 'foto' }, { id: 'herz', name: 'Herz', ach: 'highfive' },
];
export const VISORS = [{ id: 'blau', name: 'Nachtblau', c: '#1b2a44' }, { id: 'silber', name: 'Silber', c: '#8a96a8' }, { id: 'gold', name: 'Gold', c: '#b8862a', ach: 'rennen' }, { id: 'stern', name: 'Sternenlicht', c: '#3a2a6a', ach: 'sterne' }];
export const PETS = [{ id: '', name: 'Keiner' }, { id: 'fuchs', name: 'Fuchs' }, { id: 'hund', name: 'Hund' }, { id: 'katze', name: 'Katze' }, { id: 'roboter', name: 'Roboter', ach: 'erfinder' }];

export class Achievements {
  constructor(suffix="") {
    this.suffix=suffix;
    try { this.done = new Set(JSON.parse(localStorage.getItem('vszs-ach'+this.suffix) || '[]')); this.local = { doused: 0, raced: 0, photos: 0, coop: 0, highfive: 0, bestRace: 0, ...JSON.parse(localStorage.getItem('vszs-achl'+this.suffix) || '{}') }; }
    catch (e) { this.done = new Set(); this.local = { doused: 0, raced: 0, photos: 0, coop: 0, highfive: 0, bestRace: 0 }; }
    this.local.emotes = new Set(this.local.emotesList || []);
  }
  has(id) { return !id || this.done.has(id); }
  bump(k, v = 1) { if (k === 'emote') this.local.emotes.add(v); else this.local[k] = (this.local[k] || 0) + v; this.save(); }
  save() { try { localStorage.setItem('vszs-ach'+this.suffix, JSON.stringify([...this.done])); localStorage.setItem('vszs-achl'+this.suffix, JSON.stringify({ ...this.local, emotes: undefined, emotesList: [...this.local.emotes] })); } catch (e) { /* ignore */ } }
  // returns newly unlocked achievements
  check(ctx) {
    const fresh = [];
    for (const a of ACH) if (!this.done.has(a.id)) { try { if (a.check({ ...ctx, local: this.local })) { this.done.add(a.id); fresh.push(a); } } catch (e) { /* not ready */ } }
    if (fresh.length) this.save();
    return fresh;
  }
}
