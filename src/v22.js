import * as THREE from 'three';
import { ITEMS, BUILDINGS, RESEARCH, RESEARCH_NAMES } from './data.js';
import { icons } from './workshop.js';
import { isWater } from './terrain.js';
// v2.2: handbook, research tree, production statistics, city needs and levels, roads with carts, drought and sprinklers,
// moon base with freight, space elevator, time-lapse, gamepad and creative mode.

const LEVELS = [['Weiler', 0, 0], ['Dorf', 4, .5], ['Kleinstadt', 10, .65], ['Stadt', 20, .75], ['Grossstadt', 35, .82]];
const LEISURE = { blumenbeet: 1, brunnen: 2, laterne: .5, bank: 1, teppich: .3, topfpflanze: .3, hecke: .3, spielrutsche: 2, trampolin: 2, dorfplatz_bau: 6, leuchtturm_bau: 3, markt: 2, schule: 2, zaun: .2, gartenbank: 1 };
const MOON_MODS = [
  ['lande', '🛬', 'Landeplatz', { eisen: 25, bronze: 10, treibstoff: 4 }, 'Ohne Landeplatz kann keine Fracht fliegen.'],
  ['bohrer', '⛏️', 'Mondbohrer', { eisen: 20, kupfer: 15 }, 'Fördert jeden Tag 6 Mondgestein.'],
  ['helium', '🫧', 'Helium-Extraktor', { eisen: 15, glas: 12, chip: 2 }, 'Gewinnt jeden Tag 2 Helium-3.'],
  ['labor', '🔬', 'Mondlabor', { glas: 10, chip: 3, eisen: 10 }, 'Forscht mit: jeden Tag 1 Chip.'],
  ['kuppel', '🏠', 'Wohnkuppel', { glas: 20, holz: 20, nahrung: 10 }, 'Astronauten arbeiten schneller: alle Mengen ×1,5.'],
];
const LIFT = [
  { stein: 120, eisen: 40 }, { eisen: 80, kupfer: 40, bronze: 20 }, { eisen: 100, glas: 40, chip: 6 },
  { mondgestein: 40, eisen: 80, chip: 8 }, { helium3: 20, mondgestein: 40, gold: 6, chip: 10 },
];

export function createV22(ctx) {
  const { scene, player, state: S, toast, give, sound, renderer } = ctx;
  const world = () => ctx.world;
  S.moonbase ||= { mods: [], stock: {}, day: -1 }; S.lift ||= {}; S.city ||= 0; S.taxDay ??= -1;
  const css = document.createElement('style');
  css.textContent = `#v22hint{position:fixed;left:50%;bottom:178px;transform:translateX(-50%);padding:7px 13px;font-weight:700;font-size:13.5px;z-index:4}
  #v22city{position:fixed;right:14px;top:150px;padding:6px 11px;font-weight:800;font-size:13px;cursor:pointer;z-index:3}#v22drought{position:fixed;left:50%;top:14px;transform:translateX(-50%);padding:6px 12px;font-weight:800;z-index:3}
  .v22grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:8px}.v22card{padding:9px 11px;border-radius:10px;background:rgba(255,255,255,.06)}.v22card small{color:#a9c4bd}.v22card .c{font-size:12px;margin-top:4px}
  .v22tree{overflow:auto;max-height:60vh;border-radius:10px;background:#0b1b23}.v22bar{height:8px;border-radius:4px;background:#ffffff1a;margin:3px 0 9px}.v22bar>div{height:100%;border-radius:4px;background:#8de7cb}
  #v22search{width:100%;padding:9px 11px;border-radius:9px;border:1px solid #81bbae55;background:#0b1b23;color:#fff;font:inherit;margin-bottom:10px}`;
  document.head.appendChild(css);
  const el = (id, cls, html = '') => { const d = document.createElement('div'); d.id = id; d.className = cls; d.innerHTML = html; document.body.appendChild(d); return d; };
  const hint = el('v22hint', 'panel hidden'), cityChip = el('v22city', 'panel'), droughtChip = el('v22drought', 'panel hidden');
  const modal = html => { document.querySelectorAll('.v10m').forEach(e => e.remove()); const m = el('v22m', 'v10m', `<div class="panel" style="max-width:860px;width:min(860px,95vw);max-height:90vh;overflow:auto"><button class="x">×</button>${html}</div>`); m.querySelector('.x').onclick = () => m.remove(); return m; };
  const nm = k => ITEMS[k]?.name || k;
  const has = need => S.creative || Object.entries(need).every(([k, n]) => (S.inv[k] || 0) >= n);
  const needTxt = (need, prog = {}) => Object.entries(need).map(([k, n]) => `<span style="color:${(prog[k] ?? S.inv[k] ?? 0) >= n ? '#8de7cb' : '#ffb0a0'}">${prog[k] !== undefined ? prog[k] : (S.inv[k] || 0)}/${n} ${nm(k)}</span>`).join(' · ');
  const pay = need => { if (!S.creative) for (const [k, n] of Object.entries(need)) ctx.spendItem(k, n); };
  const day = () => Math.floor(ctx.sky.time / 600);
  const done = id => S.researched.includes(id);
  const tabs = on => `<div class="v17tabs">${[['hb', '📘 Handbuch'], ['tree', '🌳 Forschungsbaum'], ['stat', '📈 Statistik'], ['city', '🏘️ Stadt'], ['tl', '🎞️ Zeitraffer']].map(([k, n]) => `<button data-t="${k}" class="${k === on ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  const wire = m => m.querySelectorAll('[data-t]').forEach(b => b.onclick = () => book(b.dataset.t));

  // ------------------------------------------------------------------ handbook
  const unlockOf = k => RESEARCH.find(r => r.unlocks.includes(k));
  function handbook(q = '') {
    const qq = q.toLowerCase(), list = Object.entries(BUILDINGS).filter(([k, d]) => !qq || (d.name + ' ' + (d.desc || '') + ' ' + k).toLowerCase().includes(qq)).slice(0, 160);
    const m = modal(`${tabs('hb')}<h2>📘 Handbuch</h2><input id="v22search" placeholder="Suchen: z. B. Kupfer, Dach, Strom …" value="${q.replace(/"/g, '')}"><p><small>${list.length} Einträge · ✓ = schon freigeschaltet</small></p><div class="v22grid">${list.map(([k, d]) => { const r = unlockOf(k), ok = !r || done(r.id);
      return `<div class="v22card"><b>${icons[k] || '🏗️'} ${d.name}</b> <small>${d.size}×${d.size}</small><br><small>${d.desc || ''}</small><div class="c">💰 ${Object.entries(d.cost || {}).map(([i, n]) => `${n} ${nm(i)}`).join(', ') || 'gratis'}</div><div class="c">${ok ? '✓ freigeschaltet' : `🔒 Forschung: ${RESEARCH_NAMES[r.id] || r.id}`}${d.makes ? ` · stellt ${nm(d.makes)} her` : ''}${d.needs ? ` · braucht ${Object.keys(d.needs).map(nm).join(', ')}` : ''}${d.elec ? ' · ⚡ Strom' : ''}</div></div>`; }).join('')}</div>`);
    wire(m); const inp = m.querySelector('#v22search'); inp.focus(); inp.setSelectionRange(q.length, q.length);
    inp.oninput = () => { clearTimeout(inp.t); inp.t = setTimeout(() => handbook(inp.value), 250); };
  }
  // ------------------------------------------------------------------ research tree
  function tree() {
    const depth = new Map(), dOf = r => { if (depth.has(r.id)) return depth.get(r.id); depth.set(r.id, 0); const d = 1 + Math.max(-1, ...(r.needs || []).map(n => { const q = RESEARCH.find(x => x.id === n); return q ? dOf(q) : -1; })); depth.set(r.id, d); return d; };
    RESEARCH.forEach(dOf); const cols = []; for (const r of RESEARCH) (cols[depth.get(r.id)] ||= []).push(r);
    const W = 170, H = 46, pos = new Map(); cols.forEach((c, i) => c.forEach((r, j) => pos.set(r.id, [20 + i * (W + 40), 20 + j * (H + 14)])));
    const w = 40 + cols.length * (W + 40), h = 40 + Math.max(...cols.map(c => c.length)) * (H + 14);
    let svg = '';
    for (const r of RESEARCH) for (const n of r.needs || []) { const a = pos.get(n), b = pos.get(r.id); if (a && b) svg += `<path d="M${a[0] + W} ${a[1] + H / 2} C${a[0] + W + 25} ${a[1] + H / 2} ${b[0] - 25} ${b[1] + H / 2} ${b[0]} ${b[1] + H / 2}" stroke="${done(n) ? '#8de7cb' : '#4a5a60'}" stroke-width="2" fill="none"/>`; }
    for (const r of RESEARCH) { const [x, y] = pos.get(r.id), ok = done(r.id), avail = !ok && (r.needs || []).every(done);
      svg += `<g><rect x="${x}" y="${y}" width="${W}" height="${H}" rx="9" fill="${ok ? '#1f5a4c' : avail ? '#4a4320' : '#1a262c'}" stroke="${ok ? '#8de7cb' : avail ? '#f2c84a' : '#3a4a50'}" stroke-width="2"/><text x="${x + 10}" y="${y + 19}" fill="#fff" font-size="12.5" font-weight="800">${(RESEARCH_NAMES[r.id] || r.id).slice(0, 24)}</text><text x="${x + 10}" y="${y + 36}" fill="#a9c4bd" font-size="11">${ok ? '✓ erforscht' : avail ? '★ jetzt möglich' : '🔒 gesperrt'}</text></g>`; }
    const m = modal(`${tabs('tree')}<h2>🌳 Forschungsbaum</h2><p><small>Grün = erforscht, gelb = jetzt möglich (bei LUMA), grau = braucht zuerst die Forschungen links davon.</small></p><div class="v22tree"><svg width="${w}" height="${h}" font-family="Nunito,sans-serif">${svg}</svg></div>`); wire(m);
  }
  // ------------------------------------------------------------------ statistics
  const hist = []; let histT = 0, statItem = 'holz';
  function sample() { const pm = ctx.stats.perMinute(); hist.push({ t: Date.now(), pm, inv: { ...S.inv } }); if (hist.length > 60) hist.shift(); }
  function stoppers() {
    const w = world(), out = {}; if (!w) return out; const add = (why, b) => ((out[why] ||= []).push(b.def.name));
    for (const b of w.buildings) { if (b.broken) add('🔧 kaputt', b); else if (b.paused) add('⏸️ pausiert', b); else if (b.flooded) add('🌊 überflutet', b); else if (b.def.elec && !w.hasElec(b)) add('⚡ ohne Strom', b); else if (b.def.power && !w.powered(b)) add('⚙️ ohne Antrieb', b); }
    return out;
  }
  function stats() {
    const items = [...new Set(hist.flatMap(h => Object.keys(h.pm)))].filter(k => ITEMS[k]); if (items.length && !items.includes(statItem)) statItem = items[0];
    const st = stoppers();
    const m = modal(`${tabs('stat')}<h2>📈 Produktion</h2><p><small>Wie viel in der letzten Minute hergestellt wurde, und wie sich dein Vorrat in den letzten 10 Minuten verändert hat. Neue Messpunkte alle 10 Sekunden.</small></p>
      <div class="v17tabs">${items.map(k => `<button data-i="${k}" class="${k === statItem ? 'on' : ''}">${nm(k)}</button>`).join('') || '<small>Noch keine Produktion gemessen. Lass deine Maschinen etwas laufen.</small>'}</div>
      <canvas id="v22chart" width="800" height="240" style="width:100%;border-radius:10px;background:#0b1b23"></canvas>
      <h3>🚧 Wo es stockt</h3>${Object.keys(st).length ? Object.entries(st).map(([why, l]) => `<p><b>${why}:</b> ${l.length}× <small>${[...new Set(l)].slice(0, 6).join(', ')}</small></p>`).join('') : '<p>✓ Alle Maschinen laufen.</p>'}`);
    wire(m); m.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { statItem = b.dataset.i; stats(); });
    const cv = m.querySelector('#v22chart'), g = cv.getContext('2d'), W = cv.width, Hh = cv.height;
    if (hist.length < 2) { g.fillStyle = '#a9c4bd'; g.font = '700 16px Nunito'; g.fillText('Sammle Daten … in 20 Sekunden gibt es die erste Linie.', 20, 40); return; }
    const pm = hist.map(h => h.pm[statItem] || 0), inv = hist.map(h => h.inv[statItem] || 0), mx = Math.max(1, ...pm), mi = Math.max(1, ...inv);
    const line = (arr, max, col) => { g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); arr.forEach((v, i) => { const x = 40 + i / (arr.length - 1) * (W - 60), y = Hh - 30 - v / max * (Hh - 60); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); };
    g.strokeStyle = '#ffffff22'; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(40, 30 + i * (Hh - 60) / 4); g.lineTo(W - 20, 30 + i * (Hh - 60) / 4); g.stroke(); }
    line(inv, mi, '#f2c84a'); line(pm, mx, '#8de7cb');
    g.font = '700 13px Nunito'; g.fillStyle = '#8de7cb'; g.fillText(`hergestellt: ${pm.at(-1)} pro Minute (max ${mx})`, 44, 20); g.fillStyle = '#f2c84a'; g.fillText(`Vorrat: ${inv.at(-1)} (max ${mi})`, 380, 20);
  }
  // ------------------------------------------------------------------ city needs and level
  let cityT = 0, needs = { food: 1, home: 1, fun: 0, road: 0, sat: .5, pop: 0 };
  function computeCity() {
    const w = world(), v = ctx.villagers; if (!w || !v) return;
    const pop = v.count, homes = w.buildings.filter(b => ['steinhuette', 'haus2', 'haus3', 'haus4', 'haus3o'].includes(b.type));
    const houseSeats = v.list.filter(x => x.hut?.def.hollow).length;
    let fun = 0; for (const b of w.buildings) fun += LEISURE[b.type] || 0;
    let roadOk = 0; for (const h of homes) { const s = h.def.size; let ok = false; for (let x = h.x - 2; x < h.x + s + 2 && !ok; x++) for (let z = h.z - 2; z < h.z + s + 2 && !ok; z++) if (w.at(x, z)?.type === 'strasse') ok = true; if (ok) roadOk++; }
    needs = { pop, food: v.hungry ? .25 : 1, home: pop ? .5 + .5 * houseSeats / pop : 1, fun: pop ? Math.min(1, fun / (pop * 1.2)) : 1, road: homes.length ? roadOk / homes.length : 1 };
    needs.sat = Math.min(1,Math.max(0,(needs.food * 1.3 + needs.home + needs.fun + needs.road * .7) / 4 + (3-(S.levy??3))*.045));
    v.mood = .75 + needs.sat * .5;
    let lv = 0; LEVELS.forEach(([, p, s], i) => { if (pop >= p && needs.sat >= s) lv = i; });
    if (lv > S.city) { S.city = lv; const reward = [0, 200, 500, 1000, 2000][lv]; ctx.earn(reward); toast(`🏘️ Deine Siedlung ist jetzt eine ${LEVELS[lv][0]}! +${reward} Münzen`); sound.pickup?.(); ctx.markDirty(); }
    cityChip.textContent = `🏘️ ${LEVELS[S.city][0]} · ${pop} 👤 · ${needs.sat > .7 ? '😊' : needs.sat > .45 ? '🙂' : '😟'} ${Math.round(needs.sat * 100)} %`;
    const d = day(); if (S.taxDay !== d && pop) { S.taxDay = d; const tax = Math.round(pop * needs.sat * (S.levy??3)); if (tax) { ctx.earn(tax); toast(`🏘️ Die Bewohner zahlen ${tax} Münzen Steuern (zufrieden: ${Math.round(needs.sat * 100)} %).`); } }
  }
  function city() {
    const row = (n, v, tip) => `<p><b>${n}</b> ${Math.round(v * 100)} %<div class="v22bar"><div style="width:${v * 100}%"></div></div><small>${tip}</small></p>`;
    const next = LEVELS[S.city + 1];
    const m = modal(`${tabs('city')}<h2>🏘️ ${LEVELS[S.city][0]}</h2><p>${needs.pop} Bewohner · Zufriedenheit ${Math.round(needs.sat * 100)} %. Zufriedene Bewohner laufen und arbeiten schneller und zahlen jeden Morgen mehr Steuern.</p>
      ${row('🍞 Essen', needs.food, 'Fischerei, Felder, Ziegenstall: genug Nahrung, damit niemand hungert.')}
      ${row('🏠 Wohnen', needs.home, 'Bewohner in richtigen Häusern (Kleines Haus, Wohnhaus …) sind zufriedener als in Steinhütten.')}
      ${row('🎈 Freizeit', needs.fun, 'Blumenbeete, Brunnen, Bänke, Spielplatz, Dorfplatz und Leuchtturm in der Siedlung.')}
      ${row('🛣️ Strassen', needs.road, 'Häuser mit einer Strasse bis 2 Felder vor der Tür.')}
      <p>${next ? `Nächste Stufe: <b>${next[0]}</b> ab ${next[1]} Bewohnern und ${Math.round(next[2] * 100)} % Zufriedenheit.` : 'Höchste Stufe erreicht!'}</p>`); wire(m);
  }
  // ------------------------------------------------------------------ roads and carts
  const carts = []; let cartT = 0;
  const cartModel = () => { const g = new THREE.Group(), M = c => new THREE.MeshStandardMaterial({ color: c, flatShading: true });
    const box = new THREE.Mesh(new THREE.BoxGeometry(.6, .3, .4), M('#9a6a3a')); box.position.y = .45; g.add(box);
    const cargo = new THREE.Mesh(new THREE.BoxGeometry(.45, .2, .32), M(['#c08040', '#8d877d', '#e0c060'][Math.floor(Math.random() * 3)])); cargo.position.y = .7; g.add(cargo);
    for (const s of [-1, 1]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .06, 10), M('#4a3020')); wh.rotation.x = Math.PI / 2; wh.position.set(0, .2, s * .23); g.add(wh); }
    const goat = new THREE.Mesh(new THREE.BoxGeometry(.5, .32, .22), M('#e8e0d0')); goat.position.set(.65, .4, 0); g.add(goat); return g; };
  function roadPath(w, from) {
    const key = (x, z) => x + ',' + z, prev = new Map([[key(from.x, from.z), null]]), q = [from], ends = [];
    while (q.length && prev.size < 400) { const c = q.shift(); ends.push(c); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = { x: c.x + dx, z: c.z + dz }, k = key(n.x, n.z); if (prev.has(k) || w.at(n.x, n.z)?.type !== 'strasse') continue; prev.set(k, c); q.push(n); } }
    if (ends.length < 4) return null; let t = ends[Math.floor(ends.length / 2 + Math.random() * ends.length / 2)]; const path = [];
    while (t) { path.unshift(t); t = prev.get(key(t.x, t.z)); } return path;
  }
  function updateCarts(dt) {
    const w = world(); if (!w || ctx.places?.kind) return;
    cartT -= dt; if (cartT <= 0) { cartT = 3; const roads = w.buildings.filter(b => b.type === 'strasse'), want = Math.min(8, Math.floor(roads.length / 10));
      if (carts.length < want && roads.length) { const r = roads[Math.floor(Math.random() * roads.length)], p = roadPath(w, { x: r.x, z: r.z }); if (p) { const o = cartModel(); scene.add(o); carts.push({ o, p, i: 0, f: 0 }); } }
      while (carts.length > want) { const c = carts.pop(); scene.remove(c.o); } }
    for (const c of [...carts]) { const a = c.p[c.i], b = c.p[c.i + 1]; if (!b) { c.p.reverse(); c.i = 0; c.f = 0; continue; }
      if (w.at(b.x, b.z)?.type !== 'strasse') { scene.remove(c.o); carts.splice(carts.indexOf(c), 1); continue; }
      c.f += dt * 1.4; if (c.f >= 1) { c.f = 0; c.i++; continue; }
      const x = a.x + .5 + (b.x - a.x) * c.f, z = a.z + .5 + (b.z - a.z) * c.f, ra = w.at(a.x, a.z) || w.at(b.x, b.z);
      c.o.position.set(x + (b.z - a.z) * .22, (ra?.y ?? 0) + .06, z - (b.x - a.x) * .22); c.o.rotation.y = Math.atan2(-(b.z - a.z), b.x - a.x); }
  }
  // ------------------------------------------------------------------ drought and sprinklers
  let dryT = 0;
  function updateDrought(dt) {
    const w = world(); if (!w) return; const d = day();
    dryT -= dt; if (dryT <= 0) { dryT = 5;
      for (const b of w.buildings) if (b.type === 'bewaesserung') { let wet = false; for (let x = -6; x <= 6 && !wet; x += 1) for (let z = -6; z <= 6 && !wet; z += 1) if (x * x + z * z <= 36 && isWater(b.x + .5 + x, b.z + .5 + z)) wet = true; b.wet = wet; }
      if (!ctx.coop.isGuest && ctx.season() === 1 && !S.droughtUntil && Math.random() < .02) { S.droughtUntil = d + 2; toast('☀️ Dürre! Zwei Tage ohne Regen: Felder ohne Kanal oder Bewässerung wachsen nur noch langsam.', true); ctx.markDirty(); }
      if (S.droughtUntil && d >= S.droughtUntil) { S.droughtUntil = 0; toast('🌧️ Die Dürre ist vorbei.'); ctx.markDirty(); } }
    w.drought = !!S.droughtUntil; droughtChip.classList.toggle('hidden', !w.drought); droughtChip.textContent = '☀️ Dürre – Felder brauchen Wasser';
    for (const b of w.buildings) if (b.type === 'bewaesserung') { const s = b.obj.getObjectByName('spin'); if (s && b.wet) s.rotation.y += dt * 4; }
  }
  // ------------------------------------------------------------------ moon base
  function moonPay() { const d = day(); if (S.moonbase.day === d) return; S.moonbase.day = d; const f = S.moonbase.mods.includes('kuppel') ? 1.5 : 1, st = S.moonbase.stock;
    if (S.moonbase.mods.includes('bohrer')) st.mondgestein = (st.mondgestein || 0) + Math.round(6 * f);
    if (S.moonbase.mods.includes('helium')) st.helium3 = (st.helium3 || 0) + Math.round(2 * f);
    if (S.moonbase.mods.includes('labor')) st.chip = (st.chip || 0) + Math.round(1 * f); ctx.markDirty(); }
  function moon() {
    if (!done('rakete')) return modal('<h2>🌙 Mondbasis</h2><p>Erforsche zuerst die Rakete bei LUMA. Dann kannst du eine Basis auf dem Mond bauen.</p>');
    const st = S.moonbase.stock, stockTxt = Object.entries(st).filter(([, n]) => n > 0).map(([k, n]) => `${n} ${nm(k)}`).join(', ') || 'leer', canFly = S.moonbase.mods.includes('lande'), fuel = (S.inv.treibstoff || 0) >= 2 ? 'treibstoff' : 'kohle', fuelN = fuel === 'treibstoff' ? 2 : 20;
    const m = modal(`<h2>🌙 Mondbasis</h2><p>Die Basis arbeitet jeden Tag. Mit einer Frachtrakete holst du die Waren auf die Insel. Helium-3 und Mondgestein brauchst du für den Weltraumlift.</p>
      <div class="v17list">${MOON_MODS.map(([id, ic, n, need, d]) => { const b = S.moonbase.mods.includes(id), can = (id === 'lande' || canFly) && has(need);
        return `<div class="v17row"><div class="v17big">${ic}</div><div class="i"><b>${n}</b><br><small>${d}</small><br><small>${b ? '✓ gebaut' : needTxt(need)}</small></div><button data-m="${id}" ${b || !can ? 'disabled' : ''}>${b ? '✓' : 'Bauen'}</button></div>`; }).join('')}</div>
      <h3>📦 Lager auf dem Mond: ${stockTxt}</h3><button class="v17btn" id="v22fly" ${!canFly || stockTxt === 'leer' || (!S.creative && (S.inv[fuel] || 0) < fuelN) ? 'disabled' : ''}>🚀 Frachtrakete schicken (${fuelN} ${nm(fuel)})</button>`);
    m.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const mod = MOON_MODS.find(x => x[0] === b.dataset.m); if (!has(mod[3])) return; pay(mod[3]); S.moonbase.mods.push(mod[0]); ctx.markDirty(); toast(`🌙 ${mod[2]} steht auf dem Mond!`); moon(); });
    m.querySelector('#v22fly').onclick = () => { if (!S.creative) ctx.spendItem(fuel, fuelN); const got = []; for (const [k, n] of Object.entries(st)) if (n > 0) { give(k, n); got.push(`${n} ${nm(k)}`); st[k] = 0; }
      ctx.markDirty(); toast(`🚀 Die Frachtrakete ist gelandet: ${got.join(', ')}`); m.remove(); ctx.launchFx?.(); };
  }
  // ------------------------------------------------------------------ space elevator
  const lkey = b => `${b.x},${b.z}`;
  function showLift() { for (const b of world()?.buildings || []) if (b.type === 'weltraumlift') { const st = S.lift[lkey(b)]?.stage || 0; for (let i = 1; i <= 5; i++) { const g = b.obj.getObjectByName('st' + i); if (g) g.visible = i <= st; } } }
  function liftUI(b) {
    const L = S.lift[lkey(b)] ||= { stage: 0, prog: {} };
    if (L.stage >= 5) return modal('<h2>🗼 Weltraumlift</h2><p>Fertig! Der Lift fährt Tag und Nacht ins All. Jeden Tag kommt eine Lieferung von der Station und vom Mond automatisch herunter.</p>');
    const need = LIFT[L.stage];
    const m = modal(`<h2>🗼 Weltraumlift · Abschnitt ${L.stage + 1} von 5</h2><p>Das grösste Bauwerk der Insel. Jeder Abschnitt wächst 8 Meter in die Höhe, der letzte spannt ein Seil bis ins All.</p><p>${needTxt(need, L.prog)}</p>
      <div class="v17list">${Object.entries(need).map(([k, n]) => `<div class="v17row"><div class="i"><b>${nm(k)}</b> ${L.prog[k] || 0}/${n} <small>· du hast ${S.inv[k] || 0}</small></div><button data-k="${k}" ${(L.prog[k] || 0) >= n || (!S.creative && !(S.inv[k] > 0)) ? 'disabled' : ''}>Spenden</button></div>`).join('')}</div>`);
    m.querySelectorAll('[data-k]').forEach(btn => btn.onclick = () => { const k = btn.dataset.k, n = S.creative ? need[k] - (L.prog[k] || 0) : Math.min(S.inv[k] || 0, need[k] - (L.prog[k] || 0)); if (n <= 0) return;
      if (!S.creative) ctx.spendItem(k, n); L.prog[k] = (L.prog[k] || 0) + n;
      if (Object.entries(need).every(([kk, nn]) => (L.prog[kk] || 0) >= nn)) { L.stage++; L.prog = {}; showLift(); sound.pickup?.(); toast(L.stage >= 5 ? '🚀 Der Weltraumlift ist fertig! Er reicht bis ins All.' : `🗼 Abschnitt ${L.stage} fertig! Noch ${5 - L.stage}.`);
        if (L.stage >= 5) { ride(b); ctx.ach?.('lift'); } }
      ctx.markDirty(); if (L.stage < 5) liftUI(b); else m.remove(); });
  }
  let rideT = 0;
  function ride(b) { rideT = 9; document.querySelectorAll('.v10m').forEach(e => e.remove()); const cx = b.x + 1.5, cz = b.z + 1.5, y0 = b.y;
    ctx.setCamOverride(cam => { const t = 9 - rideT, y = y0 + 4 + t * t * 2.4; cam.position.set(cx + 6, y, cz + 6); cam.lookAt(cx, y - 6 - t * 3, cz); }); }
  const liftPay = () => { const d = day(); if (S.liftDay === d) return; const any = Object.values(S.lift).some(l => l.stage >= 5); if (!any) return; S.liftDay = d; give('helium3', 2); give('mondgestein', 4); give('chip', 1); toast('🗼 Der Weltraumlift bringt 2 Helium-3, 4 Mondgestein und 1 Chip herunter.'); ctx.markDirty(); };
  // ------------------------------------------------------------------ time-lapse (aerial frames in IndexedDB)
  const DB = 'vszs-timelapse', slot = () => 'w' + (ctx.slot?.() || 1); let dbp = null, tlT = 120, frames = 0, lastB = -1;
  const db = () => dbp ||= new Promise((res, rej) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore('f', { autoIncrement: true }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const store = async mode => (await db()).transaction('f', mode).objectStore('f');
  const rt = new THREE.WebGLRenderTarget(384, 216), aerial = new THREE.PerspectiveCamera(50, 384 / 216, 1, 900), cv = document.createElement('canvas'); cv.width = 384; cv.height = 216;
  async function capture() {
    const w = world(); if (!w || !w.buildings.length || ctx.places?.kind || w.buildings.length === lastB) return; lastB = w.buildings.length;
    let cx = 0, cz = 0; for (const b of w.buildings) { cx += b.x; cz += b.z; } cx /= w.buildings.length; cz /= w.buildings.length;
    let r = 20; for (const b of w.buildings) r = Math.max(r, Math.hypot(b.x - cx, b.z - cz)); r = Math.min(r, 140);
    aerial.position.set(cx + r * .7, r * 1.1 + 15, cz + r * .9); aerial.lookAt(cx, 0, cz);
    renderer.setRenderTarget(rt); renderer.render(scene, aerial); const px = new Uint8Array(384 * 216 * 4); renderer.readRenderTargetPixels(rt, 0, 0, 384, 216, px); renderer.setRenderTarget(null);
    const g = cv.getContext('2d'), img = g.createImageData(384, 216); for (let y = 0; y < 216; y++) img.data.set(px.subarray((215 - y) * 384 * 4, (216 - y) * 384 * 4), y * 384 * 4); g.putImageData(img, 0, 0);
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 196, 170, 20); g.fillStyle = '#fff'; g.font = '700 12px sans-serif'; g.fillText(`Tag ${day() + 1} · ${w.buildings.length} Gebäude`, 6, 210);
    const blob = await new Promise(res => cv.toBlob(res, 'image/jpeg', .8)); (await store('readwrite')).add({ s: slot(), blob, t: Date.now() }); frames++;
    if (frames % 20 === 0) { const all = await allFrames(); if (all.length > 300) { const s = await store('readwrite'), q = s.openCursor(); let drop = all.length - 300; q.onsuccess = () => { const c = q.result; if (!c || drop <= 0) return; if (c.value.s === slot()) { c.delete(); drop--; } c.continue(); }; } }
  }
  async function allFrames() { return new Promise(async res => { const out = [], q = (await store('readonly')).openCursor(); q.onsuccess = () => { const c = q.result; if (!c) return res(out); if (c.value.s === slot()) out.push(c.value); c.continue(); }; }); }
  async function timelapse() {
    const fr = await allFrames();
    const m = modal(`${tabs('tl')}<h2>🎞️ Zeitraffer</h2><p>Alle 2 Minuten (wenn sich etwas verändert hat) macht das Spiel ein Luftbild deiner Insel. Hier siehst du, wie deine Basis gewachsen ist. Bilder: <b>${fr.length}</b></p>
      <canvas id="v22tl" width="768" height="432" style="width:100%;border-radius:12px;background:#0b1b23"></canvas>
      <p><button class="v17btn" id="v22play" ${fr.length < 2 ? 'disabled' : ''}>▶ Abspielen</button> <button class="v17btn" id="v22vid" ${fr.length < 2 ? 'disabled' : ''}>💾 Als Video speichern</button> <button class="v17btn" id="v22clr" ${fr.length ? '' : 'disabled'}>🗑 Bilder löschen</button></p>`); wire(m);
    const c = m.querySelector('#v22tl'), g = c.getContext('2d'); const imgs = await Promise.all(fr.map(f => createImageBitmap(f.blob)));
    if (imgs.length) g.drawImage(imgs.at(-1), 0, 0, 768, 432); else { g.fillStyle = '#a9c4bd'; g.font = '700 18px Nunito'; g.fillText('Noch keine Bilder. Spiel ein bisschen weiter!', 30, 60); }
    const play = (rec) => new Promise(res => { let i = 0; const iv = setInterval(() => { if (!document.body.contains(c) || i >= imgs.length) { clearInterval(iv); res(); return; } g.drawImage(imgs[i++], 0, 0, 768, 432); }, 125); });
    m.querySelector('#v22play').onclick = () => play();
    m.querySelector('#v22vid').onclick = async () => { const rec = new MediaRecorder(c.captureStream(30), { mimeType: MediaRecorder.isTypeSupported('video/webm') ? 'video/webm' : '' }), parts = []; rec.ondataavailable = e => parts.push(e.data);
      rec.start(); await play(); rec.stop(); await new Promise(r => rec.onstop = r); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(parts, { type: 'video/webm' })); a.download = 'vom-stein-zu-den-sternen-zeitraffer.webm'; a.click(); toast('Zeitraffer-Video gespeichert'); };
    m.querySelector('#v22clr').onclick = async () => { const s = await store('readwrite'), q = s.openCursor(); q.onsuccess = () => { const cc = q.result; if (!cc) return timelapse(); if (cc.value.s === slot()) cc.delete(); cc.continue(); }; };
  }
  // ------------------------------------------------------------------ gamepad (PS5/Xbox controller)
  const pad = { was: {}, active: false, held: {} };
  const tap = code => { dispatchEvent(new KeyboardEvent('keydown', { code, key: code, bubbles: true })); setTimeout(() => dispatchEvent(new KeyboardEvent('keyup', { code, key: code, bubbles: true })), 60); };
  const pointer = type => { const r = ctx.cv.getBoundingClientRect(); ctx.cv.dispatchEvent(new PointerEvent(type, { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, button: 0, buttons: type === 'pointerdown' ? 1 : 0, bubbles: true, pointerType: 'mouse' })); };
  function updatePad(dt) {
    const gp = [...(navigator.getGamepads?.() || [])].find(g => g && g.connected && g.mapping === 'standard'); if (!gp) return;
    const ax = (i) => Math.abs(gp.axes[i]) > .25 ? gp.axes[i] : 0, B = i => (gp.buttons[i]?.value ?? 0) > .6;
    if (!pad.active && document.hasFocus() && [0, 1, 2, 3, 9].some(i => B(i))) { for (let i = 0; i < gp.buttons.length; i++) pad.was[i] = B(i); pad.active = true; toast('🎮 Controller verbunden: Linker Stick laufen, rechter Stick Kamera, ✕ springen, □ benutzen, R2 abbauen/bauen, R1 Baumenü, L1 drehen, △ LUMA, Options Menü.'); }
    const k = ctx.keys; if (!document.hasFocus()) { for (const c in pad.held) { k[c] = false; delete pad.held[c]; } return; }
    if (!pad.active) return;
    const set = (code, on) => { if (on) { k[code] = true; pad.held[code] = true; } else if (pad.held[code]) { k[code] = false; delete pad.held[code]; } };
    set('KeyW', ax(1) < -.3); set('KeyS', ax(1) > .3); set('KeyA', ax(0) < -.3); set('KeyD', ax(0) > .3); set('ShiftLeft', B(10)); set('Space', B(0));
    ctx.cam.yaw -= ax(2) * dt * 2.6; ctx.cam.pitch = Math.max(-.2, Math.min(1.3, ctx.cam.pitch + ax(3) * dt * 1.8));
    const edge = (i, fn) => { const p = B(i); if (p && !pad.was[i]) fn(); pad.was[i] = p; };
    edge(2, () => tap('KeyE')); edge(1, () => tap('Escape')); edge(3, () => tap('Tab')); edge(5, () => tap('KeyB')); edge(4, () => tap('KeyR')); edge(9, () => tap('Escape'));
    edge(12, () => tap('KeyF')); edge(13, () => tap('KeyH')); edge(14, () => book('hb')); edge(15, () => tap('KeyQ'));
    const r2 = B(7); if (r2 && !pad.was.r2) pointer('pointerdown'); if (!r2 && pad.was.r2) pointer('pointerup'); pad.was.r2 = r2;
  }
  // ------------------------------------------------------------------ per frame
  let prompt0 = null;
  function tick(dt) {
    if (rideT > 0) { rideT -= dt; if (rideT <= 0) ctx.setCamOverride(null); }
    updatePad(dt);
    const w = world(); if (!w || ctx.places?.kind) { hint.classList.add('hidden'); return; }
    cityT -= dt; if (cityT <= 0) { cityT = 4; computeCity(); moonPay(); liftPay(); }
    histT -= dt; if (histT <= 0) { histT = 10; sample(); }
    tlT -= dt; if (tlT <= 0) { tlT = 120; capture().catch(() => {}); }
    updateCarts(dt); updateDrought(dt);
    prompt0 = null;
    for (const b of w.buildings) if (b.type === 'weltraumlift' && Math.hypot(b.x + 1.5 - player.pos.x, b.z + 1.5 - player.pos.z) < 3.2) prompt0 = { t: 'E: Weltraumlift – Material spenden', fn: () => liftUI(b) };
    for (const b of w.buildings) if (b.type === 'weltraumlift' && (S.lift[lkey(b)]?.stage || 0) >= 5) { const c = b.obj.getObjectByName('climber'); if (c) c.position.y = 40 + (performance.now() / 60 % 120); }
    if (prompt0 && !ctx.getMode()) { hint.textContent = prompt0.t; hint.classList.remove('hidden'); } else hint.classList.add('hidden');
  }
  function key(e) {
    if (document.querySelector('.v10m')) return false;
    if (e.code === 'KeyE' && prompt0 && !ctx.getMode()) { prompt0.fn(); return true; }
    if (e.code === 'F1') { book('hb'); return true; }
    return false;
  }
  function book(t = 'hb') { if (t === 'hb') handbook(); if (t === 'tree') tree(); if (t === 'stat') stats(); if (t === 'city') city(); if (t === 'tl') timelapse(); }
  cityChip.onclick = () => book('city');
  function afterLoad() { showLift(); }
  afterLoad();
  return { tick, key, book, moon, afterLoad };
}
