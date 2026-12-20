import * as THREE from 'three';
import {parseBlueprint} from './team.js';
import { ITEMS, RESEARCH } from './data.js';
import { height, inIsland, isWater, R } from './terrain.js';
// v1.7: quest board, treasure maps, community projects, mini-games, star book (lexicon, comets, space station).
const ICON = { holz: '🪵', stein: '🪨', erz: '⛏️', kohle: '⚫', kupfer: '🟠', glas: '🔷', bronze: '🥉', eisen: '⚙️', nahrung: '🍞', gold: '🥇', chip: '💾', sand: '🏖️', zinn: '⚪', fell: '🦊', kristall: '💎', braten: '🍖' };

const PLANETS = [
  ['☀️', 'Sonne', 'Unser Stern, eine riesige Kugel aus heissem Gas.', [['Durchmesser', '1,39 Mio. km (109 Erden)'], ['Temperatur', 'ca. 5500 °C aussen, 15 Mio. °C im Kern'], ['Alter', 'ca. 4,6 Mrd. Jahre']], 'Das Licht der Sonne braucht gut 8 Minuten bis zur Erde.'],
  ['☿', 'Merkur', 'Der kleinste und sonnennächste Planet.', [['Abstand zur Sonne', '58 Mio. km'], ['Ein Jahr', '88 Tage'], ['Monde', 'keine']], 'Tagsüber über 400 °C, nachts unter −170 °C.'],
  ['♀', 'Venus', 'Gleich gross wie die Erde, aber mit einer giftigen, dichten Atmosphäre.', [['Abstand zur Sonne', '108 Mio. km'], ['Oberfläche', 'ca. 465 °C'], ['Monde', 'keine']], 'Ein Tag auf der Venus dauert länger als ihr Jahr.'],
  ['🌍', 'Erde', 'Der einzige bekannte Planet mit Leben und flüssigem Wasser an der Oberfläche.', [['Abstand zur Sonne', '150 Mio. km (1 AE)'], ['Durchmesser', '12 742 km'], ['Monde', '1']], '71 % der Oberfläche sind Wasser.'],
  ['🌙', 'Mond', 'Der Begleiter der Erde. Er zeigt uns immer dieselbe Seite.', [['Abstand zur Erde', '384 400 km'], ['Durchmesser', '3474 km'], ['Schwerkraft', '1/6 der Erde']], '1969 betraten Menschen zum ersten Mal den Mond.'],
  ['♂', 'Mars', 'Der rote Planet, rot wegen Eisenoxid (Rost) im Staub.', [['Abstand zur Sonne', '228 Mio. km'], ['Ein Tag', '24 h 37 min'], ['Monde', '2 (Phobos, Deimos)']], 'Der Olympus Mons ist fast dreimal so hoch wie der Mount Everest.'],
  ['♃', 'Jupiter', 'Der grösste Planet, ein Gasriese mit einem gewaltigen Sturm: dem Grossen Roten Fleck.', [['Abstand zur Sonne', '778 Mio. km'], ['Durchmesser', '139 820 km (11 Erden)'], ['Monde', 'über 90']], 'In den Grossen Roten Fleck würde die Erde gut hineinpassen.'],
  ['♄', 'Saturn', 'Der Planet mit den prächtigsten Ringen aus Eis und Gestein.', [['Abstand zur Sonne', '1,4 Mrd. km'], ['Dichte', 'geringer als Wasser'], ['Monde', 'über 140']], 'Saturn würde in einer riesigen Badewanne schwimmen.'],
  ['⛢', 'Uranus', 'Ein Eisriese, der auf der Seite liegt und um die Sonne rollt.', [['Abstand zur Sonne', '2,9 Mrd. km'], ['Ein Jahr', '84 Erdjahre'], ['Monde', '28']], 'Seine Achse ist um 98° gekippt.'],
  ['♆', 'Neptun', 'Der äusserste Planet, tiefblau und stürmisch.', [['Abstand zur Sonne', '4,5 Mrd. km'], ['Wind', 'bis 2100 km/h'], ['Monde', '16']], 'Neptun wurde zuerst berechnet und erst dann im Teleskop gefunden.'],
  ['☄️', 'Kometen', 'Schmutzige Schneebälle aus Eis und Staub. Nahe der Sonne bilden sie einen leuchtenden Schweif.', [['Kern', 'meist 1–20 km'], ['Schweif', 'bis Millionen km lang'], ['Bekannt', 'Halley alle 76 Jahre']], 'Der Schweif zeigt immer von der Sonne weg.'],
];
const MODULES = [
  ['kern', '🛰️', 'Kernmodul', { eisen: 20, kupfer: 15, chip: 2 }, 'Das Herz der Station. Ohne Kern geht nichts.'],
  ['solar', '🔆', 'Solarflügel', { glas: 16, kupfer: 10, chip: 2 }, 'Bringt jeden Tag 30 Münzen ein.'],
  ['garten', '🌱', 'Gewächshaus', { glas: 12, holz: 10, nahrung: 5 }, 'Erntet jeden Tag 4 Nahrung im All.'],
  ['labor', '🔬', 'Labor', { eisen: 12, glas: 8, chip: 3 }, 'Stellt jeden Tag 1 Chip her.'],
  ['wohn', '🛏️', 'Wohnmodul', { eisen: 14, fell: 4, holz: 10 }, 'Platz für Astronauten. Die Station leuchtet nachts.'],
  ['dock', '🚀', 'Andockring', { eisen: 18, bronze: 10, gold: 2 }, 'Für Besuch: Jeden Tag kommt ein Händler mit etwas Gold.'],
];
const PAINT = { wall: ['#efe2c6', '#ead9b8', '#f4f1ea', '#d9e0e6', '#e8c8a8', '#f2d98a', '#bfd8c0', '#e6b8b0', '#c8d4e8', '#9a8878'],
  roof: ['#8f3b2b', '#a5452f', '#6e4a3a', '#4f5b66', '#2f4f3a', '#3a3f58', '#7a6a5a', '#b06a2a'], shut: ['#4f7a4a', '#3f6f8a', '#a8423a', '#3a3a3a', '#e0b040', '#7a4a8a', '#f4f1ea'] };
const MOD_WALLS = ['fachwand', 'fachfenster', 'fachtuer', 'eckwand', 'giebel', 'dachschraege', 'dachfirst', 'decke', 'kamin'];
const PROJECTS = { leuchtturm_bau: { into: 'Leuchtturm', need: { stein: 120, holz: 60, glas: 20, kupfer: 20 } }, dorfplatz_bau: { into: 'Dorfplatz', need: { stein: 90, holz: 50, eisen: 10, nahrung: 10 } } };

export function createV17(ctx) {
  const { scene, camera, player, state: S, give, toast, sound, particles, $ } = ctx;
  const world = () => ctx.world;
  S.quests ||= null; S.paint ||= {}; S.maps ||= []; S.projects ||= {}; S.comets ||= []; S.station ||= []; S.boatBest ||= 0; S.blueprints ||= []; S.qdone ||= 0;
  const css = document.createElement('style');
  css.textContent = `#v17hint{position:fixed;left:50%;bottom:140px;transform:translateX(-50%);padding:7px 13px;font-weight:700;font-size:13.5px;z-index:4}
  .v17tabs{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 12px}.v17tabs button{padding:7px 11px;border-radius:9px;border:0;background:#24414a;color:#fff;font-weight:700;cursor:pointer}.v17tabs button.on{background:#8de7cb;color:#08302a}
  .v17list{display:flex;flex-direction:column;gap:8px}.v17row{display:flex;gap:10px;align-items:center;padding:9px 11px;border-radius:10px;background:rgba(255,255,255,.06)}.v17row .i{flex:1}.v17row small{color:#a9c4bd}
  .v17row button,.v17btn{padding:7px 11px;border-radius:8px;border:0;font-weight:800;cursor:pointer;background:#8de7cb;color:#08302a}.v17row button:disabled,.v17btn:disabled{background:#3a4a4e;color:#8a9a9e;cursor:default}
  .v17big{font-size:30px;width:44px;text-align:center}.v17facts{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;margin:8px 0}.v17facts b{color:#8de7cb}
  #v17timer{position:fixed;top:64px;left:50%;transform:translateX(-50%);padding:8px 16px;font-weight:900;font-size:18px;z-index:5}#v17blind{position:fixed;inset:0;background:#000;z-index:6;display:grid;place-items:center;color:#fff;font-size:28px;font-weight:900}
  #v17map{width:100%;border-radius:12px;background:#1b4a66;display:block}`;
  document.head.appendChild(css);
  const el = (id, cls, html = '') => { const d = document.createElement('div'); d.id = id; d.className = cls; d.innerHTML = html; document.body.appendChild(d); return d; };
  const hint = el('v17hint', 'panel hidden'), timerEl = el('v17timer', 'panel hidden');
  const modal = html => { document.querySelectorAll('.v10m').forEach(e => e.remove()); const m = el('v17m', 'v10m', `<div class="panel" style="max-width:640px;width:min(640px,94vw);max-height:88vh;overflow:auto"><button class="x">×</button>${html}</div>`); m.querySelector('.x').onclick = () => m.remove(); return m; };
  const has = need => Object.entries(need).every(([k, n]) => (S.inv[k] || 0) >= n);
  const needTxt = need => Object.entries(need).map(([k, n]) => `<span style="color:${(S.inv[k] || 0) >= n ? '#8de7cb' : '#ffb0a0'}">${ICON[k] || ''} ${S.inv[k] || 0}/${n} ${ITEMS[k]?.name || k}</span>`).join(' · ');
  const pay = need => { for (const [k, n] of Object.entries(need)) ctx.spendItem(k, n); };
  const day = () => Math.floor(ctx.sky.time / 600);
  const researched = id => S.researched.includes(id);

  // ------------------------------------------------------------------ quest board
  function makeQuests() {
    const pool = [['holz', 20, 40], ['stein', 20, 30], ['nahrung', 5, 8], ['kohle', 8, 10]];
    if (researched('lehmofen')) pool.push(['kupfer', 8, 15]); if (researched('glas')) pool.push(['glas', 6, 14]);
    if (researched('bronze')) pool.push(['bronze', 5, 18]); if (researched('eisen')) pool.push(['eisen', 6, 20]);
    if (researched('jagd')) pool.push(['braten', 3, 12], ['fell', 2, 10]);
    const vl = ctx.villagers?.list || [], who = i => vl.length ? `${vl[i % vl.length].name} (${vl[i % vl.length].prof || 'Dorf'})` : ['Hanna', 'Oskar', 'Lina'][i];
    const list = []; const used = new Set();
    for (let i = 0; i < 3; i++) { let p; do p = pool[Math.floor(Math.random() * pool.length)]; while (used.has(p[0]) && used.size < pool.length); used.add(p[0]);
      const n = Math.round(p[1] * (1 + Math.random() * .6)); list.push({ k: p[0], n, money: p[2] * Math.ceil(n / p[1]) * 3, who: who(i), done: false }); }
    S.quests = { day: day(), list }; ctx.markDirty();
  }
  function questBoard() {
    if (!S.quests || S.quests.day !== day()) makeQuests();
    const m = modal(`<h2>📋 Auftragstafel</h2><p>Jeden Morgen hängen hier neue Aufträge. Erledigt heute: ${S.quests.list.filter(q => q.done).length}/3 · insgesamt ${S.qdone}</p><div class="v17list">${S.quests.list.map((q, i) => `
      <div class="v17row"><div class="v17big">${ICON[q.k] || '📦'}</div><div class="i"><b>${q.n} ${ITEMS[q.k].name}</b><br><small>für ${q.who} · Belohnung ${q.money} Münzen${i === 2 ? ' · vielleicht eine Schatzkarte' : ''}</small></div>
      <button data-q="${i}" ${q.done || (S.inv[q.k] || 0) < q.n ? 'disabled' : ''}>${q.done ? '✓ Erledigt' : 'Abgeben'}</button></div>`).join('')}</div>`);
    m.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const q = S.quests.list[+b.dataset.q]; if (q.done || (S.inv[q.k] || 0) < q.n) return;
      ctx.spendItem(q.k, q.n); q.done = true; S.qdone++; ctx.earn(q.money); sound.coin?.() || sound.pickup?.();
      toast(`Auftrag erledigt! ${q.who.split(' ')[0]} bedankt sich. +${q.money} Münzen`);
      if ((+b.dataset.q === 2 || Math.random() < .25) && addMap()) toast('Als Dank bekommst du eine alte Schatzkarte! (Taste I → Schatzkarten)');
      ctx.markDirty(); questBoard(); });
  }

  // ------------------------------------------------------------------ treasure maps
  function addMap() {
    if (S.maps.filter(m => !m.found).length >= 3) return false;
    for (let k = 0; k < 80; k++) { const x = (Math.random() * 2 - 1) * R * .8, z = (Math.random() * 2 - 1) * R * .8;
      if (inIsland(x, z) && height(x, z) > .5 && !isWater(x, z) && !world().at(Math.floor(x), Math.floor(z))) { S.maps.push({ x: +x.toFixed(1), z: +z.toFixed(1), found: false, n: S.maps.length + 1 }); ctx.markDirty(); return true; } }
    return false;
  }
  function drawMap(cv, m) {
    const g = cv.getContext('2d'), W = cv.width, H = cv.height, sc = W / (R * 2.2);
    const img = g.createImageData(W, H);
    for (let py = 0; py < H; py += 1) for (let px = 0; px < W; px += 1) { const x = (px - W / 2) / sc, z = (py - H / 2) / sc, h = inIsland(x, z) ? height(x, z) : -5, i = (py * W + px) * 4;
      const c = h < .05 ? [42, 92, 128] : h < .6 ? [214, 196, 140] : h < 6 ? [118, 150, 82] : h < 14 ? [128, 120, 100] : [236, 236, 236]; img.data.set([...c, 255], i); }
    g.putImageData(img, 0, 0); g.fillStyle = 'rgba(120,80,40,.25)'; g.fillRect(0, 0, W, H);
    const X = W / 2 + m.x * sc, Y = H / 2 + m.z * sc; g.strokeStyle = '#c0281e'; g.lineWidth = 5; g.beginPath(); g.moveTo(X - 9, Y - 9); g.lineTo(X + 9, Y + 9); g.moveTo(X + 9, Y - 9); g.lineTo(X - 9, Y + 9); g.stroke();
    const P = [W / 2 + player.pos.x * sc, H / 2 + player.pos.z * sc]; g.fillStyle = '#fff'; g.beginPath(); g.arc(P[0], P[1], 5, 0, 7); g.fill(); g.strokeStyle = '#000'; g.lineWidth = 2; g.stroke();
  }
  function maps(tabs) {
    const open = S.maps.filter(m => !m.found);
    const m = modal(`${tabs}<h2>🗺️ Schatzkarten</h2>${open.length ? `<p>Das rote X zeigt den Schatz, der weisse Punkt bist du. Geh hin und drücke dort E zum Graben.</p>${open.map(o => `<p><b>Karte ${o.n}</b> · noch ${Math.round(Math.hypot(o.x - player.pos.x, o.z - player.pos.z))} m</p><canvas id="v17map" data-n="${o.n}" width="420" height="300"></canvas>`).join('')}` : '<p>Du hast gerade keine Schatzkarte. Karten bekommst du von der Auftragstafel, von deinem Haustier und beim Tauchen.</p>'}<p><small>Gefundene Schätze: ${S.maps.filter(m => m.found).length}</small></p>`);
    m.querySelectorAll('canvas').forEach(c => drawMap(c, open.find(o => o.n === +c.dataset.n))); wireTabs(m);
  }
  function digTreasure(m) {
    m.found = true; ctx.markDirty();
    const loot = [['gold', 3], ['glas', 6], ['kupfer', 10], ['kristall', 1], ['chip', 1]].filter(([k]) => ITEMS[k]).sort(() => Math.random() - .5).slice(0, 2);
    for (const [k, n] of loot) give(k, n); const money = 80 + Math.floor(Math.random() * 120); ctx.earn(money);
    particles.sparks?.(m.x, height(m.x, m.z) + .5, m.z, 20); particles.dust?.(m.x, height(m.x, m.z), m.z, 14, '#8a6a4a');
    toast(`Schatz gefunden! ${loot.map(([k, n]) => `${n} ${ITEMS[k].name}`).join(', ')} und ${money} Münzen`);
  }

  // ------------------------------------------------------------------ community projects
  const pkey = b => `${b.x},${b.z}`;
  const isDone = b => !!S.projects[pkey(b)]?.done;
  function showDone() { for (const b of world()?.buildings || []) if (PROJECTS[b.type]) { const d = isDone(b); const a = b.obj.getObjectByName('done'), c = b.obj.getObjectByName('scaffold'); if (a) a.visible = d; if (c) c.visible = !d; } }
  function projectUI(b) {
    const P = PROJECTS[b.type], prog = S.projects[pkey(b)] ||= {};
    const rows = Object.entries(P.need).map(([k, n]) => { const g = prog[k] || 0; return `<div class="v17row"><div class="v17big">${ICON[k] || '📦'}</div><div class="i"><b>${ITEMS[k].name}</b> ${g}/${n}<div class="bar" style="height:7px;margin-top:5px"><div style="width:${Math.min(100, g / n * 100)}%;height:100%;background:#8de7cb;border-radius:4px"></div></div><small>Du hast ${S.inv[k] || 0}</small></div>
      <button data-k="${k}" ${g >= n || !(S.inv[k] > 0) ? 'disabled' : ''}>Spenden</button></div>`; }).join('');
    const total = Object.entries(P.need).reduce((a, [k, n]) => a + Math.min(1, (prog[k] || 0) / n), 0) / Object.keys(P.need).length;
    const m = modal(`<h2>${b.def.name}</h2><p>Gemeinschaftsprojekt: ${Math.round(total * 100)} % fertig. ${ctx.coop.active ? 'Alle Spieler können spenden.' : 'Im Co-op können deine Freunde mitspenden.'}</p><div class="v17list">${rows}</div>`);
    m.querySelectorAll('[data-k]').forEach(btn => btn.onclick = () => { const k = btn.dataset.k, n = Math.min(S.inv[k] || 0, P.need[k] - (prog[k] || 0)); if (n <= 0) return;
      ctx.spendItem(k, n); donate(pkey(b), k, n, ctx.coop.name || 'Du'); projectUI(b); });
  }
  function donate(key, k, n, who) {
    if (ctx.coop.isGuest) { ctx.coop.send('v17', { k: 'don', key, item: k, n, who }); const p = S.projects[key] ||= {}; p[k] = (p[k] || 0) + n; return; }
    const p = S.projects[key] ||= {}; p[k] = (p[k] || 0) + n; ctx.markDirty(); ctx.coop.send('v17', { k: 'proj', key, prog: p });
    if (who !== (ctx.coop.name || 'Du')) toast(`${who} hat ${n} ${ITEMS[k].name} gespendet`);
    const b = world().buildings.find(x => pkey(x) === key && PROJECTS[x.type]); if (!b) return; const P = PROJECTS[b.type];
    if (Object.entries(P.need).every(([kk, nn]) => (p[kk] || 0) >= nn)) { S.projects[key] = { done: true }; ctx.coop.send('v17', { k: 'proj', key, prog: S.projects[key] }); showDone(); toast(`🎉 Gemeinschaftsprojekt fertig: ${P.into}!`); particles.sparks?.(b.x + 1, b.y + 2, b.z + 1, 40); ctx.coop.send('chat', { name: '🎉', text: 'Gemeinschaftsprojekt fertig!' }); }
  }

  // ------------------------------------------------------------------ mini-games
  let boat = null, hs = null, contest = null;
  const ringMat = new THREE.MeshStandardMaterial({ color: '#ffd23a', emissive: '#ff9a20', emissiveIntensity: .6 });
  function startBoat() {
    if (player.vehicle !== 'bootshaus') return toast('Setz dich zuerst in ein Boot (Bootssteg, E) und öffne dann „🎮 Spiele“ → Bootsrennen.', true);
    const pts = []; for (let x = -R; x <= R; x += 3) for (let z = -R; z <= R; z += 3) if (inIsland(x, z) && height(x, z) < -.35) pts.push(new THREE.Vector3(x, 0, z));
    let cur = player.pos.clone(), dir = new THREE.Vector3(Math.cos(player.face), 0, -Math.sin(player.face)); const cps = [];
    for (let i = 0; i < 8; i++) { let best = null, bs = -1e9;
      for (const p of pts) { const d = p.distanceTo(cur); if (d < 9 || d > 18 || cps.some(c => c.distanceTo(p) < 8)) continue; const sc = p.clone().sub(cur).normalize().dot(dir) * 2 - Math.abs(d - 13) * .1; if (sc > bs) { bs = sc; best = p; } }
      if (!best) break; dir = best.clone().sub(cur).normalize(); cur = best; cps.push(best); }
    if (cps.length < 4) return toast('Hier ist zu wenig Wasser für eine Rennstrecke. Fahr auf den Fluss oder den See.', true);
    const rings = cps.map((p, i) => { const r = new THREE.Mesh(new THREE.TorusGeometry(1.6, .14, 8, 24), ringMat); r.position.set(p.x, 1.2, p.z); r.rotation.y = i < cps.length - 1 ? Math.atan2(cps[i + 1].x - p.x, cps[i + 1].z - p.z) : 0; scene.add(r); return r; });
    boat = { rings, i: 0, t: 0 }; toast(`Bootsrennen! Fahr durch alle ${rings.length} goldenen Ringe. Los!`); timerEl.classList.remove('hidden');
  }
  function endBoat(won) {
    for (const r of boat.rings) { scene.remove(r); r.geometry.dispose(); }
    if (won) { const t = boat.t, best = !S.boatBest || t < S.boatBest; if (best) S.boatBest = +t.toFixed(1); ctx.earn(40); toast(`Ziel! ${t.toFixed(1)} s${best ? ' · Neuer Rekord!' : ` · Rekord ${S.boatBest} s`} · +40 Münzen`); ctx.markDirty(); }
    boat = null; timerEl.classList.add('hidden');
  }
  const peers = () => [...(ctx.coop.peers?.values?.() || [])].map(p => p.name).filter(Boolean);
  function startHide() {
    if (!ctx.coop.active || !peers().length) return toast('Verstecken geht nur im Co-op mit Freunden.', true);
    hs = { seeker: ctx.coop.id, name: ctx.coop.name || 'Sucher', phase: 'hide', t: 45, found: [] }; ctx.coop.send('v17', { k: 'hs', ...hs }); toast('Du suchst! Die anderen haben 45 Sekunden zum Verstecken.');
  }
  function startContest() {
    if (!ctx.coop.active || !peers().length) return toast('Der Bauwettbewerb geht nur im Co-op mit Freunden.', true);
    contest = { t: 300, votes: {} }; ctx.coop.send('v17', { k: 'bw', t: 300 }); toast('Bauwettbewerb! 5 Minuten: Baut das schönste Haus. Danach stimmt ihr ab.');
  }
  function voteUI() {
    const names = [ctx.coop.name || 'Ich', ...peers()].filter((n, i, a) => a.indexOf(n) === i);
    const m = modal(`<h2>🏆 Abstimmung</h2><p>Wer hat am schönsten gebaut? (Nicht du selbst.)</p><div class="v17list">${names.filter(n => n !== (ctx.coop.name || 'Ich')).map(n => `<div class="v17row"><div class="i"><b>${n}</b></div><button data-n="${n}">Stimme geben</button></div>`).join('')}</div>`);
    m.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { ctx.coop.send('v17', { k: 'vote', n: b.dataset.n }); onVote(b.dataset.n); m.remove(); toast('Danke für deine Stimme!'); });
  }
  function onVote(n) { if (!contest) return; contest.votes[n] = (contest.votes[n] || 0) + 1; }
  function coopMsg(p) {
    if (p.k === 'don' && !ctx.coop.isGuest) donate(p.key, p.item, p.n, p.who);
    if (p.k === 'proj') { S.projects[p.key] = p.prog; showDone(); }
    if (p.k === 'hs') { hs = { ...p }; if (p.phase === 'hide') toast(`${p.name} sucht! Versteck dich in 45 Sekunden.`); }
    if (p.k === 'found' && hs) { hs.found = p.found; toast(`${p.who} wurde gefunden!`); }
    if (p.k === 'hsend') { hs = null; timerEl.classList.add('hidden'); toast(p.msg); }
    if (p.k === 'bw') { contest = { t: p.t, votes: {} }; toast('Bauwettbewerb gestartet! 5 Minuten: Baut das schönste Haus.'); }
    if (p.k === 'vote') onVote(p.n);
  }
  ctx.coop.on('v17', coopMsg);

  // ------------------------------------------------------------------ star book: lexicon, comets, station
  const cometObjs = [];
  function cometSprite(c) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const g = cv.getContext('2d');
    const gr = g.createLinearGradient(0, 32, 256, 32); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.8, c.color + 'aa'); gr.addColorStop(1, '#ffffff');
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, 26); g.lineTo(240, 28); g.lineTo(256, 32); g.lineTo(240, 36); g.lineTo(0, 38); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(244, 32, 7, 0, 7); g.fill();
    const t = new THREE.CanvasTexture(cv); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); s.scale.set(60, 15, 1); return s;
  }
  function refreshComets() { for (const o of cometObjs) scene.remove(o); cometObjs.length = 0; for (const c of S.comets.slice(-3)) { const s = cometSprite(c); scene.add(s); cometObjs.push(s); } }
  const stationG = new THREE.Group(); scene.add(stationG);
  function buildStation() {
    stationG.clear(); if (!S.station.length) return;
    const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: .5, metalness: .4, flatShading: true });
    const cyl = (c, r, h, x, y, z, rz = 0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 12), M(c)); m.position.set(x, y, z); m.rotation.z = rz; stationG.add(m); return m; };
    if (S.station.includes('kern')) { cyl('#dfe4ea', 2, 8, 0, 0, 0, Math.PI / 2); cyl('#8a96a4', 2.3, .6, 0, 0, 0, Math.PI / 2); }
    if (S.station.includes('solar')) for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(2, .15, 14), M('#2a4a8a')); p.position.set(0, 0, s * 9.5); stationG.add(p); cyl('#9aa6b4', .2, 5, 0, 0, s * 4, Math.PI / 2).rotation.set(Math.PI / 2, 0, 0); }
    if (S.station.includes('garten')) { const g = new THREE.Mesh(new THREE.SphereGeometry(2.2, 12, 8), new THREE.MeshStandardMaterial({ color: '#9fe0b0', transparent: true, opacity: .55, roughness: .1 })); g.position.set(6, 0, 0); stationG.add(g); }
    if (S.station.includes('labor')) cyl('#e8d8a8', 1.6, 5, -6.5, 0, 0, Math.PI / 2);
    if (S.station.includes('wohn')) { const w = cyl('#f0f0f0', 1.5, 6, 0, 3.5, 0); w.add(new THREE.PointLight('#ffd890', 0, 40)); }
    if (S.station.includes('dock')) { const r = new THREE.Mesh(new THREE.TorusGeometry(3.5, .35, 8, 32), M('#c0c8d0')); r.position.set(-10, 0, 0); r.rotation.y = Math.PI / 2; stationG.add(r); }
    stationG.position.set(30, 150, -40);
  }
  const stationPay = () => { const d = day(); if (S.stationDay === d || !S.station.length) return; S.stationDay = d; const got = [];
    if (S.station.includes('solar')) { ctx.earn(30); got.push('30 Münzen'); } if (S.station.includes('garten')) { give('nahrung', 4); got.push('4 Nahrung'); }
    if (S.station.includes('labor')) { give('chip', 1); got.push('1 Chip'); } if (S.station.includes('dock')) { give('gold', 1); got.push('1 Gold'); }
    if (got.length) toast(`🛰️ Lieferung von der Raumstation: ${got.join(', ')}`); ctx.markDirty(); };
  let orbit = 0;
  function orbitView() {
    if (!S.station.length) return; document.querySelectorAll('.v10m').forEach(e => e.remove()); orbit = 10; toast('Blick von der Raumstation auf die Insel …');
    ctx.setCamOverride(cam => { const t = performance.now() / 1000; cam.position.set(stationG.position.x + Math.cos(t * .1) * 30, 175, stationG.position.z + Math.sin(t * .1) * 30); cam.lookAt(0, 0, 0); });
  }
  function tabsHtml(on) { return `<div class="v17tabs">${[['lex', '📖 Lexikon'], ['com', '☄️ Kometen'], ['sta', '🛰️ Raumstation'], ['map', '🗺️ Schatzkarten']].map(([k, n]) => `<button data-tab="${k}" class="${k === on ? 'on' : ''}">${n}</button>`).join('')}</div>`; }
  function wireTabs(m) { m.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => starBook(b.dataset.tab)); }
  function starBook(tab = 'lex', sel = 0) {
    if (tab === 'map') return maps(tabsHtml('map'));
    let html = tabsHtml(tab);
    if (tab === 'lex') { const p = PLANETS[sel]; html += `<h2>📖 Sternenbuch</h2><div class="v17tabs">${PLANETS.map((q, i) => `<button data-p="${i}" class="${i === sel ? 'on' : ''}">${q[0]} ${q[1]}</button>`).join('')}</div><h3>${p[0]} ${p[1]}</h3><p>${p[2]}</p><div class="v17facts">${p[3].map(([a, b]) => `<b>${a}</b><span>${b}</span>`).join('')}</div><p>💡 ${p[4]}</p>`; }
    if (tab === 'com') { const night = ctx.sky.day < .3, stw = world().buildings.some(b => b.type === 'sternwarte'), tried = S.cometTry === day();
      html += `<h2>☄️ Kometen</h2><p>Mit der Sternwarte kannst du nachts den Himmel nach neuen Kometen absuchen. Wer einen findet, darf ihn benennen!</p>
      <button class="v17btn" id="v17search" ${!night || !stw || tried ? 'disabled' : ''}>🔭 Himmel absuchen</button> <small>${!stw ? 'Du brauchst eine Sternwarte.' : !night ? 'Geht nur nachts.' : tried ? 'Heute Nacht schon gesucht.' : ''}</small>
      <div class="v17list" style="margin-top:12px">${S.comets.map(c => `<div class="v17row"><div class="v17big">☄️</div><div class="i"><b>${c.name}</b><br><small>entdeckt an Tag ${c.day + 1}</small></div></div>`).join('') || '<p><small>Noch keine Kometen entdeckt.</small></p>'}</div>`; }
    if (tab === 'sta') { const ok = researched('rakete');
      html += `<h2>🛰️ Raumstation</h2>${ok ? `<p>Baue Modul für Modul eine Station im Orbit. Sie schwebt hoch über der Insel und schickt jeden Tag Lieferungen.</p><div class="v17list">${MODULES.map(([id, ic, n, need, d]) => { const built = S.station.includes(id), can = (id === 'kern' || S.station.includes('kern')) && has(need);
        return `<div class="v17row"><div class="v17big">${ic}</div><div class="i"><b>${n}</b><br><small>${d}</small><br><small>${built ? '✓ gebaut' : needTxt(need)}</small></div><button data-mod="${id}" ${built || !can ? 'disabled' : ''}>${built ? '✓' : 'Bauen'}</button></div>`; }).join('')}</div>
        <p><button class="v17btn" id="v17orbit" ${S.station.length ? '' : 'disabled'}>👀 Blick von oben auf die Insel</button></p>` : '<p>Erforsche zuerst die Rakete bei LUMA.</p>'}`; }
    const m = modal(html); wireTabs(m);
    m.querySelectorAll('[data-p]').forEach(b => b.onclick = () => starBook('lex', +b.dataset.p));
    m.querySelector('#v17search')?.addEventListener('click', () => { S.cometTry = day(); ctx.markDirty();
      if (Math.random() < .45) { const name = (prompt('Du hast einen neuen Kometen entdeckt! Wie soll er heissen?', `Komet ${ctx.coop.name || 'Dean'}`) || '').trim().slice(0, 24) || `Komet ${S.comets.length + 1}`;
        S.comets.push({ name, day: day(), color: ['#9fd8ff', '#b8ffcf', '#ffd2a0', '#e0b8ff'][S.comets.length % 4] }); refreshComets(); ctx.earn(60); toast(`☄️ ${name} ist jetzt in deinem Sternenbuch! +60 Münzen`); }
      else toast('Heute Nacht war kein neuer Komet zu sehen. Versuch es morgen wieder.'); starBook('com'); });
    m.querySelectorAll('[data-mod]').forEach(b => b.onclick = () => { const mod = MODULES.find(x => x[0] === b.dataset.mod); if (!has(mod[3])) return; pay(mod[3]); S.station.push(mod[0]); buildStation(); ctx.markDirty(); toast(`🛰️ ${mod[2]} ist im Orbit angedockt!`); starBook('sta'); });
    m.querySelector('#v17orbit')?.addEventListener('click', orbitView);
  }
  function games() {
    const bps = S.blueprints;
    const m = modal(`<h2>🎮 Minispiele & Baupläne</h2><div class="v17list">
      <div class="v17row"><div class="v17big">🚣</div><div class="i"><b>Bootsrennen</b><br><small>Im Boot durch goldene Ringe fahren. Rekord: ${S.boatBest ? S.boatBest + ' s' : '–'}</small></div><button id="g1">Start</button></div>
      <div class="v17row"><div class="v17big">🙈</div><div class="i"><b>Verstecken</b><br><small>Co-op: Du suchst, die anderen verstecken sich.</small></div><button id="g2">Start</button></div>
      <div class="v17row"><div class="v17big">🏆</div><div class="i"><b>Bauwettbewerb</b><br><small>Co-op: 5 Minuten bauen, dann abstimmen.</small></div><button id="g3">Start</button></div></div>
      <h3 style="margin-top:16px">📐 Gespeicherte Baupläne</h3><button id="planIn">Bauplan aus Code laden</button><p><small>Mit V kopierst du einen Bereich (zwei Ecken anklicken). Er wird hier gespeichert. Beim Einfügen dreht R den Plan.</small></p>
      <div class="v17list">${bps.map((b, i) => `<div class="v17row"><div class="v17big">📐</div><div class="i"><b>${b.name}</b><br><small>${b.list.length} Teile</small></div><button data-bp="${i}">Einfügen</button><button data-share="${i}">Teilen</button><button data-ren="${i}">✏️</button><button data-del="${i}">🗑</button></div>`).join('') || '<p><small>Noch keine Baupläne.</small></p>'}</div>`);
    m.querySelector('#g1').onclick = () => { m.remove(); startBoat(); }; m.querySelector('#g2').onclick = () => { m.remove(); startHide(); }; m.querySelector('#g3').onclick = () => { m.remove(); startContest(); };
    m.querySelectorAll('[data-bp]').forEach(b => b.onclick = () => { m.remove(); ctx.pasteBlueprint(S.blueprints[+b.dataset.bp].list); });
    m.querySelector('#planIn').onclick=()=>{
      const list=parseBlueprint(prompt('Bauplan-Code einfügen'));
      if(!list)return toast('Ungültiger Bauplan oder fehlende Bauteile',true);
      saveBlueprint(list);m.remove();ctx.pasteBlueprint(list);
    };
    m.querySelectorAll('[data-share]').forEach(btn=>btn.onclick=async()=>{
      const code=JSON.stringify(bps[+btn.dataset.share].list);
      try{await navigator.clipboard.writeText(code);toast('Bauplan-Code kopiert');}catch{prompt('Bauplan-Code kopieren',code);}
    });
    m.querySelectorAll('[data-ren]').forEach(b => b.onclick = () => { const bp = S.blueprints[+b.dataset.ren], n = prompt('Name des Bauplans', bp.name); if (n) { bp.name = n.slice(0, 30); ctx.markDirty(); games(); } });
    m.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { S.blueprints.splice(+b.dataset.del, 1); ctx.markDirty(); games(); });
  }
  function saveBlueprint(list) { S.blueprints.unshift({ name: `Bauplan ${S.blueprints.length + 1}`, list }); S.blueprints.length = Math.min(12, S.blueprints.length); ctx.markDirty(); }

  // ------------------------------------------------------------------ paint brush
  const baseOf = b => b.def.hollow ? { wall: b.def.wallC, roof: b.def.roofC, shut: (b.def.levels || 1) > 1 ? '#3f6f8a' : '#4f7a4a' } : { wall: '#ece0c4', roof: '#9a3f2c', shut: '#4f7a4a' };
  function recolor(b, part, hex) {
    const cur = { ...baseOf(b), ...(S.paint[pkey(b)] || {}) }; if (cur[part] === hex) return;
    const from = new THREE.Color(cur[part]), to = new THREE.Color(hex), facs = part === 'roof' ? [1, .82, .8] : [1];
    b.obj.traverse(o => {
      if (!o.isMesh) return;
      if (o.geometry.attributes.color && !o.material.transparent) {
        if (!o.userData.own) { o.geometry = o.geometry.clone(); o.userData.own = true; }
        const a = o.geometry.attributes.color, c = a.array;
        for (let i = 0; i < c.length; i += 3) for (const f of facs) if (Math.abs(c[i] - from.r * f) < .01 && Math.abs(c[i + 1] - from.g * f) < .01 && Math.abs(c[i + 2] - from.b * f) < .01) { c[i] = to.r * f; c[i + 1] = to.g * f; c[i + 2] = to.b * f; break; }
        a.needsUpdate = true;
      } else if (o.material.color && !o.material.transparent && o.name !== 'snow' && o.name !== 'glass') {
        for (const f of facs) if (Math.abs(o.material.color.r - from.r * f) < .01 && Math.abs(o.material.color.g - from.g * f) < .01 && Math.abs(o.material.color.b - from.b * f) < .01) { o.material = o.material.clone(); o.material.color.copy(to).multiplyScalar(f); break; }
      }
    });
    S.paint[pkey(b)] = { ...(S.paint[pkey(b)] || {}), [part]: hex };
  }
  function paintTargets(b) { if (b.def.hollow) return [b]; return world().buildings.filter(o => MOD_WALLS.includes(o.type) && Math.abs(o.x - b.x) <= 7 && Math.abs(o.z - b.z) <= 7); }
  function painter(b) {
    const cur = { ...baseOf(b), ...(S.paint[pkey(b)] || {}) };
    const row = (part, label) => `<h3>${label}</h3><div style="display:flex;gap:8px;flex-wrap:wrap">${PAINT[part].map(c => `<button data-part="${part}" data-c="${c}" style="width:38px;height:38px;border-radius:9px;border:${cur[part] === c ? '3px solid #fff' : '2px solid #0004'};background:${c};cursor:pointer"></button>`).join('')}</div>`;
    const m = modal(`<h2>🎨 Malerpinsel</h2><p>${b.def.hollow ? b.def.name : 'Dein selbst gebautes Haus (alle Wand- und Dachteile in der Nähe)'} anmalen. Kostenlos!</p>${row('wall', 'Wände')}${row('roof', 'Dach')}${row('shut', 'Fensterläden')}`);
    m.querySelectorAll('[data-part]').forEach(btn => btn.onclick = () => { for (const t of paintTargets(b)) recolor(t, btn.dataset.part, btn.dataset.c); ctx.markDirty(); sound.pickup?.(); painter(b); });
  }
  function applyPaint() { for (const b of world()?.buildings || []) { const p = S.paint[pkey(b)]; if (!p) continue; const keep = { ...p }; delete S.paint[pkey(b)]; for (const [part, c] of Object.entries(keep)) recolor(b, part, c); } }

  // ------------------------------------------------------------------ per frame
  let prompt0 = null, hsT = 0;
  function tick(dt) {
    prompt0 = null;
    if (orbit > 0) { orbit -= dt; if (orbit <= 0) ctx.setCamOverride(null); }
    stationG.rotation.y += dt * .05; if (stationG.children.length) { const w = stationG.getObjectByProperty('type', 'PointLight'); if (w) w.intensity = ctx.sky.day < .3 ? 60 : 0; }
    for (let i = 0; i < cometObjs.length; i++) { const s = cometObjs[i], t = ctx.sky.time * .002 + i * 2; s.position.set(Math.cos(t) * 220, 120 + i * 25, Math.sin(t) * 220 - 60); s.material.opacity = ctx.sky.day < .35 ? .9 : 0; s.material.rotation = .3 + i * .4; }
    stationPay();
    const w = world(); if (!w || ctx.places?.kind) { hint.classList.add('hidden'); return; }
    // nearby things for E
    for (const b of w.buildings) { const s = b.def.size, d = Math.hypot(b.x + s / 2 - player.pos.x, b.z + s / 2 - player.pos.z);
      if (d > s / 2 + 1.6) continue;
      if (b.type === 'auftragstafel') prompt0 = { t: 'E: Auftragstafel lesen', fn: questBoard };
      if (PROJECTS[b.type] && !isDone(b)) prompt0 = { t: `E: ${b.def.name} – Material spenden`, fn: () => projectUI(b) };
      if (['bett','polsterbett','og_bett'].includes(b.type)&&Math.abs(player.pos.y-b.y)<1.5) prompt0 = { t: ctx.sky.day < .35 ? 'E: Schlafen bis zum Morgen' : 'E: Bett (schlafen geht nur abends und nachts)', fn: () => ctx.sleep() };
    }
    if (!prompt0) for (const b of w.buildings) { const s = b.def.size, d = Math.hypot(b.x + s / 2 - player.pos.x, b.z + s / 2 - player.pos.z);
      if ((b.def.hollow && d < s / 2 + 1.5) || (MOD_WALLS.includes(b.type) && b.type !== 'kamin' && d < 1.3)) { prompt0 = { t: `E: ${b.def.hollow ? b.def.name : 'Haus'} anmalen 🎨`, fn: () => painter(b) }; break; } }
    for (const m of S.maps) if (!m.found && Math.hypot(m.x - player.pos.x, m.z - player.pos.z) < 2.2) prompt0 = { t: 'E: Schatz ausgraben!', fn: () => digTreasure(m) };
    if (prompt0 && !ctx.getMode()) { hint.textContent = prompt0.t; hint.classList.remove('hidden'); } else hint.classList.add('hidden');
    // lighthouse beam, plaza fountain
    for (const b of w.buildings) { if (b.type === 'leuchtturm_bau' && isDone(b)) { const g = b.obj.getObjectByName('beam'); if (g) { g.rotation.y += dt * .8; g.visible = ctx.sky.day < .35; } }
      if (b.type === 'dorfplatz_bau' && isDone(b)) { const f = b.obj.getObjectByName('fountain'); if (f) f.scale.y = 1 + Math.sin(performance.now() / 150) * .08; } }
    // boat race
    if (boat) { boat.t += dt; timerEl.textContent = `🚣 ${boat.t.toFixed(1)} s · Ring ${boat.i + 1}/${boat.rings.length}`;
      boat.rings.forEach((r, i) => { r.material = ringMat; r.visible = i >= boat.i; r.scale.setScalar(i === boat.i ? 1 + Math.sin(boat.t * 6) * .06 : .8); });
      const r = boat.rings[boat.i]; if (r && Math.hypot(r.position.x - player.pos.x, r.position.z - player.pos.z) < 2.4) { boat.i++; sound.pickup?.(); if (boat.i >= boat.rings.length) endBoat(true); }
      if (boat && player.vehicle !== 'bootshaus') { toast('Rennen abgebrochen: Du bist ausgestiegen.'); endBoat(false); } }
    // hide and seek
    if (hs) { hs.t -= dt; const me = ctx.coop.id, seeker = hs.seeker === me;
      let blind = document.getElementById('v17blind');
      if (hs.phase === 'hide') { timerEl.classList.remove('hidden'); timerEl.textContent = seeker ? `🙈 Augen zu! ${Math.ceil(hs.t)} s` : `🏃 Versteck dich! ${Math.ceil(hs.t)} s`;
        if (seeker && !blind) blind = el('v17blind', '', '🙈 Augen zu … zähle bis 45'); if (hs.t <= 0) { hs.phase = 'seek'; hs.t = 180; blind?.remove(); if (seeker) toast('Such sie! Lauf nah an sie heran (3 Meter).'); } }
      else { timerEl.textContent = `🔎 ${hs.name} sucht · ${Math.ceil(hs.t)} s · gefunden: ${hs.found.length}/${peers().length}`; blind?.remove();
        if (seeker) { for (const [id, a] of ctx.avatars) { const nm = ctx.coop.peers?.get?.(id)?.name || 'Jemand'; if (hs.found.includes(nm)) continue; if (a.pos.distanceTo(player.pos) < 3) { hs.found.push(nm); ctx.coop.send('v17', { k: 'found', found: hs.found, who: nm }); toast(`Gefunden: ${nm}!`); } }
          if (hs.found.length >= peers().length || hs.t <= 0) { const msg = hs.found.length >= peers().length ? `${hs.name} hat alle gefunden!` : `Zeit um! ${peers().length - hs.found.length} haben sich gut versteckt.`; ctx.coop.send('v17', { k: 'hsend', msg }); toast(msg); hs = null; timerEl.classList.add('hidden'); } }
        else if (hs.t <= -5) { hs = null; timerEl.classList.add('hidden'); } } }
    // build contest
    if (contest) { contest.t -= dt; timerEl.classList.remove('hidden');
      if (contest.t > 0) timerEl.textContent = `🏆 Bauwettbewerb · ${Math.floor(contest.t / 60)}:${String(Math.floor(contest.t % 60)).padStart(2, '0')}`;
      else if (!contest.voted) { contest.voted = true; contest.end = 30; voteUI(); }
      else { contest.end -= dt; timerEl.textContent = `🗳️ Abstimmung läuft · ${Math.ceil(contest.end)} s`;
        if (contest.end <= 0) { const v = Object.entries(contest.votes).sort((a, b) => b[1] - a[1]); toast(v.length ? `🏆 ${v[0][0]} gewinnt den Bauwettbewerb mit ${v[0][1]} Stimme${v[0][1] > 1 ? 'n' : ''}!` : 'Niemand hat abgestimmt.'); if (v[0]?.[0] === ctx.coop.name) ctx.earn(100); contest = null; timerEl.classList.add('hidden'); } } }
  }
  function key(e) {
    if (document.querySelector('.v10m')) return false;
    if (e.code === 'KeyE' && prompt0 && !ctx.getMode()) { prompt0.fn(); return true; }
    if (e.code === 'KeyI' && !ctx.getMode()) { starBook(); return true; }
    return false;
  }
  function afterLoad() { refreshComets(); buildStation(); applyPaint(); showDone(); }
  afterLoad();
  return { tick, key, afterLoad, addMap, saveBlueprint, starBook, games, questBoard, get prompt() { return prompt0; }, get busy() { return !!(boat || hs || contest); } };
}
