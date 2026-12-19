import * as THREE from 'three';
import { ITEMS, BUILDINGS } from './data.js';
import { BUILD_GROUPS } from './visuals.js';
import { groups, icons } from './workshop.js';
import { addTerm } from './catalog.js';
import { H } from './modular.js';
// v2.5: the building factory makes building kits for every house, decoration and project (even without the research),
// and the block workshop lets you design your own blocks (colour, material, shape) that stack like the wooden blocks.

const KIT_GROUPS = ['Hausbau', 'Mauerwerk', 'Einrichtung', 'Verzierung', 'Obergeschoss', 'Blöcke & Treppen', 'Licht', 'Dorf & Projekte', 'Stadt', 'Tiefe & Welt', 'Hof & See'];
const MATS = { holz: ['Holz', { holz: 1 }], stein: ['Stein', { stein: 1 }], ziegel: ['Ziegel', { stein: 1, erde: 1 }], glas: ['Glas', { glas: 1 }], metall: ['Metall', { eisen: 1 }], leucht: ['Leuchtend', { kristall: 1, glas: 1 }] };
const SHAPES = { wuerfel: 'Würfel', saeule: 'Säule', fenster: 'Fensterblock', zinne: 'Zinne', kugel: 'Kugel auf Sockel' };
const PALETTE = ['#e8dcc4', '#c49a6a', '#8a5a34', '#5a3b2a', '#9aa0a6', '#5a5e66', '#2a2a30', '#c0473a', '#e08a3a', '#f2d04a', '#5ab84a', '#2f7f6a', '#3f6f8a', '#4a5ad8', '#8a5ad8', '#e07ab0', '#ffffff', '#9fe6ff'];

  // ------------------------------------------------------------------ custom blocks
const blockMat = (b) => { const o = { color: b.color, roughness: .8, flatShading: true };
  if (b.mat === 'glas') Object.assign(o, { transparent: true, opacity: .45, roughness: .1, metalness: .1 });
  if (b.mat === 'metall') Object.assign(o, { roughness: .3, metalness: .7 });
  if (b.mat === 'leucht') Object.assign(o, { emissive: b.color, emissiveIntensity: .9 });
  return new THREE.MeshStandardMaterial(o); };
function blockModel(b) {
  const g = new THREE.Group(), m = blockMat(b), h = H / 4, dark = new THREE.MeshStandardMaterial({ color: new THREE.Color(b.color).multiplyScalar(.6), flatShading: true });
  const box = (w, hh, d, x, y, z, mat = m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  if (b.shape === 'wuerfel') { box(1, h, 1, 0, h / 2, 0); if (b.mat === 'ziegel') for (let r = 0; r < 3; r++) box(1.01, .02, 1.01, 0, (r + 1) * h / 4, 0, dark); if (b.mat === 'holz') for (const y of [.05, h - .05]) box(1.01, .06, 1.01, 0, y, 0, dark); }
  if (b.shape === 'saeule') { box(1, .08, 1, 0, .04, 0, dark); const c = new THREE.Mesh(new THREE.CylinderGeometry(.36, .36, h - .16, 14), m); c.position.y = h / 2; c.castShadow = true; g.add(c); box(1, .08, 1, 0, h - .04, 0, dark); }
  if (b.shape === 'fenster') { for (const [x, z, w, d] of [[-.45, 0, .1, 1], [.45, 0, .1, 1], [0, -.45, 1, .1], [0, .45, 1, .1]]) box(w, h, d, x, h / 2, z, dark); box(.8, h - .1, .8, 0, h / 2, 0, new THREE.MeshStandardMaterial({ color: b.color, transparent: true, opacity: .35, roughness: .1 })); }
  if (b.shape === 'zinne') { box(1, h * .55, 1, 0, h * .275, 0); for (const x of [-.3, .3]) for (const z of [-.3, .3]) box(.36, h * .45, .36, x, h * .55 + h * .225, z); }
  if (b.shape === 'kugel') { box(1, h * .35, 1, 0, h * .175, 0, dark); const s = new THREE.Mesh(new THREE.IcosahedronGeometry(.34, 2), m); s.position.y = h * .35 + .3; s.castShadow = true; g.add(s); }
  return g;
}
const blockGroup = BUILD_GROUPS.find(g => g.name === 'Blöcke & Treppen') || BUILD_GROUPS.at(-1);
// custom blocks become real buildings with their own model; main.js registers saved ones before the world loads
export function registerBlock(b, addModel) {
  const cost = Object.fromEntries(Object.entries(MATS[b.mat][1]).map(([k, n]) => [k, n * (b.shape === 'saeule' || b.shape === 'kugel' ? 1 : 2)]));
  BUILDINGS[b.id] = { name: b.name, size: 1, scale: 1, kind: 'custom', block: true, cost, desc: `Eigener Block: ${MATS[b.mat][0]}, ${SHAPES[b.shape]}. Stapelbar wie Holzblöcke.` };
  icons[b.id] = '🧱'; addModel(b.id, blockModel(b));
  if (!blockGroup.items.includes(b.id)) blockGroup.items.push(b.id); addTerm(b.id, `${b.name} eigener block ${MATS[b.mat][0]} ${SHAPES[b.shape]}`);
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
  let sel = { name: 'Mein Block', color: '#c0473a', mat: 'ziegel', shape: 'wuerfel' }, tabOn = 'kits', filter = '';
  const kitList = () => { const out = []; for (const g of groups) if (KIT_GROUPS.includes(g.name)) for (const id of g.items) if (BUILDINGS[id] && !out.includes(id) && !BUILDINGS[id].name.includes('999')) out.push(id); return out; };
  function factory(b) {
    const tabs = `<div class="v17tabs">${[['kits', '🏠 Bausätze'], ['blocks', '🧱 Eigene Blöcke'], ['queue', `⏳ Warteschlange (${S.kitQueue.length})`]].map(([k, n]) => `<button data-tab="${k}" class="${k === tabOn ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    let html = `<h2>🏭 Baufabrik</h2>${tabs}`;
    if (tabOn === 'kits') { const list = kitList().filter(id => !filter || BUILDINGS[id].name.toLowerCase().includes(filter.toLowerCase()));
      html += `<p>Die Fabrik baut <b>Bausätze</b> für jedes Haus, jede Einrichtung und jedes Projekt – auch ohne Forschung. Ein Bausatz kostet etwas mehr Material, dafür baust du ihn danach gratis und sofort im Baumenü. ${world().hasElec(b) ? '⚡ Mit Strom: doppelt so schnell.' : 'Mit Strom arbeitet sie doppelt so schnell.'}</p>
        <input id="v25f" placeholder="Suchen …" value="${filter.replace(/"/g, '')}" style="width:100%;padding:8px 10px;border-radius:9px;border:1px solid #81bbae55;background:#0b1b23;color:#fff;font:inherit;margin-bottom:10px">
        <div class="v17list">${list.slice(0, 120).map(id => { const c = kitCost(id); return `<div class="v17row"><div class="v17big">${icons[id] || '🏗️'}</div><div class="i"><b>${BUILDINGS[id].name}</b> <small>${BUILDINGS[id].size}×${BUILDINGS[id].size} · ${Math.round(kitTime(id))} s · auf Lager: ${S.kits[id] || 0}</small><br><small>${costTxt(c)}</small></div>${[1, 5].map(n => `<button data-kit="${id}" data-n="${n}" ${has(Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v * n]))) ? '' : 'disabled'}>+${n}</button>`).join('')}</div>`; }).join('')}</div>`; }
    if (tabOn === 'blocks') {
      html += `<p>Entwirf deinen eigenen Block. Er erscheint danach im Baumenü unter „Blöcke & Treppen“ und lässt sich stapeln wie Holz- und Steinblöcke.</p>
        <div style="display:grid;grid-template-columns:1fr 220px;gap:14px;align-items:start"><div>
        <p><b>Name</b><br><input id="v25n" value="${sel.name.replace(/"/g, '')}" maxlength="22" style="width:100%;padding:8px;border-radius:8px;border:1px solid #81bbae55;background:#0b1b23;color:#fff;font:inherit"></p>
        <p><b>Farbe</b><br>${PALETTE.map(c => `<button data-col="${c}" style="width:30px;height:30px;margin:2px;border-radius:7px;border:${c === sel.color ? '3px solid #fff' : '2px solid #0004'};background:${c};cursor:pointer"></button>`).join('')} <input type="color" id="v25c" value="${sel.color}" style="width:40px;height:32px;vertical-align:middle"></p>
        <p><b>Material</b><br>${Object.entries(MATS).map(([k, [n]]) => `<button data-mat="${k}" class="v17btn" style="margin:2px;${k === sel.mat ? '' : 'background:#24414a;color:#fff'}">${n}</button>`).join('')}</p>
        <p><b>Form</b><br>${Object.entries(SHAPES).map(([k, n]) => `<button data-shape="${k}" class="v17btn" style="margin:2px;${k === sel.shape ? '' : 'background:#24414a;color:#fff'}">${n}</button>`).join('')}</p>
        <p><button class="v17btn" id="v25save" ${S.blocks.length >= 16 ? 'disabled' : ''}>💾 Block erschaffen</button> <small>${S.blocks.length}/16 eigene Blöcke</small></p></div>
        <canvas id="v25prev" width="220" height="220" style="border-radius:12px;background:#0b1b23"></canvas></div>
        <h3>Deine Blöcke</h3><div class="v17list">${S.blocks.map(bl => { const c = BUILDINGS[bl.id].cost; return `<div class="v17row"><div class="v17big" style="color:${bl.color}">■</div><div class="i"><b>${bl.name}</b> <small>${MATS[bl.mat][0]} · ${SHAPES[bl.shape]} · Bausätze: ${S.kits[bl.id] || 0}</small><br><small>pro Block ${costTxt(c)}</small></div><button data-kit="${bl.id}" data-n="10" ${has(Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v * 10]))) ? '' : 'disabled'}>+10</button><button data-del="${bl.id}">🗑</button></div>`; }).join('') || '<p><small>Noch keine eigenen Blöcke.</small></p>'}</div>`; }
    if (tabOn === 'queue') html += S.kitQueue.length ? `<div class="v17list">${S.kitQueue.map((q, i) => `<div class="v17row"><div class="v17big">${icons[q.t] || '🏗️'}</div><div class="i"><b>${q.n}× ${BUILDINGS[q.t]?.name || q.t}</b><br><small>${i === 0 ? `in Arbeit: noch ${Math.ceil(q.left)} s für das nächste Stück` : 'wartet'}</small></div></div>`).join('')}</div>` : '<p>Die Fabrik hat gerade nichts zu tun.</p>';
    const m = modal(html);
    m.querySelectorAll('[data-tab]').forEach(t => t.onclick = () => { tabOn = t.dataset.tab; factory(b); });
    const f = m.querySelector('#v25f'); if (f) { f.oninput = () => { clearTimeout(f.t); f.t = setTimeout(() => { filter = f.value; factory(b); m.querySelector('#v25f')?.focus(); }, 300); }; }
    m.querySelectorAll('[data-kit]').forEach(btn => btn.onclick = () => { const t = btn.dataset.kit, n = +btn.dataset.n, c = BUILDINGS[t].block && S.blocks.some(x => x.id === t) ? BUILDINGS[t].cost : kitCost(t);
      if (!has(Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v * n])))) return; pay(c, n);
      const q = S.kitQueue.find(x => x.t === t); if (q) q.n += n; else S.kitQueue.push({ t, n, left: BUILDINGS[t].block ? 1.5 : kitTime(t) }); ctx.markDirty(); toast(`🏭 ${n}× ${BUILDINGS[t].name} in Arbeit`); factory(b); });
    m.querySelectorAll('[data-col]').forEach(x => x.onclick = () => { sel.name = m.querySelector('#v25n').value; sel.color = x.dataset.col; factory(b); });
    m.querySelector('#v25c')?.addEventListener('input', e => { sel.color = e.target.value; preview(m); });
    m.querySelectorAll('[data-mat]').forEach(x => x.onclick = () => { sel.name = m.querySelector('#v25n').value; sel.mat = x.dataset.mat; factory(b); });
    m.querySelectorAll('[data-shape]').forEach(x => x.onclick = () => { sel.name = m.querySelector('#v25n').value; sel.shape = x.dataset.shape; factory(b); });
    m.querySelector('#v25save')?.addEventListener('click', () => { const name = (m.querySelector('#v25n').value || 'Mein Block').slice(0, 22), id = 'cb' + Date.now().toString(36);
      const bl = { id, name, color: sel.color, mat: sel.mat, shape: sel.shape }; S.blocks.push(bl); registerBlock(bl, ctx.addModel); S.kits[id] = (S.kits[id] || 0) + (S.creative ? 20 : 4); ctx.markDirty(); sound.pickup?.();
      toast(`🧱 „${name}“ erschaffen! 4 Stück liegen bereit (Baumenü → Blöcke & Treppen).`); ctx.refreshBuildMenu?.(); factory(b); });
    m.querySelectorAll('[data-del]').forEach(x => x.onclick = () => { const id = x.dataset.del; if (world().buildings.some(w => w.type === id)) return toast('Dieser Block ist noch verbaut. Reiss ihn zuerst ab.', true);
      S.blocks = S.blocks.filter(q => q.id !== id); delete S.kits[id]; blockGroup.items.splice(blockGroup.items.indexOf(id), 1); ctx.markDirty(); factory(b); });
    if (m.querySelector('#v25prev')) preview(m);
  }
  // 3D preview of the block being designed
  let prevR = null;
  function preview(m) {
    const cv = m.querySelector('#v25prev'); if (!cv) return;
    prevR ||= new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); prevR.setSize(220, 220, false);
    const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight('#ffffff', '#445566', 1.4)); const sun = new THREE.DirectionalLight('#fff', 1.6); sun.position.set(2, 4, 3); sc.add(sun);
    const o = blockModel({ ...sel }); for (let i = 0; i < 2; i++) { const c = o.clone(); c.position.y = i * H / 4; sc.add(c); } const o2 = o.clone(); o2.position.x = 1.02; sc.add(o2);
    const cam = new THREE.PerspectiveCamera(35, 1, .1, 50); cam.position.set(2.2, 1.9, 2.6); cam.lookAt(.5, .5, 0); prevR.render(sc, cam);
    cv.getContext('2d').clearRect(0, 0, 220, 220); cv.getContext('2d').drawImage(prevR.domElement, 0, 0);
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
  function tick(dt) {
    const w = world(); if (!w || ctx.places?.kind) { hint.classList.add('hidden'); return; }
    const fabs = w.buildings.filter(b => b.type === 'baufabrik' && !b.broken);
    if (fabs.length && S.kitQueue.length) { const q = S.kitQueue[0], speed = fabs.length * (fabs.some(b => w.hasElec(b)) ? 2 : 1); q.left -= dt * speed;
      for (const b of fabs) { const a = b.obj.getObjectByName('arm'); if (a) a.rotation.y += dt * 2; }
      if (q.left <= 0) { S.kits[q.t] = (S.kits[q.t] || 0) + 1; q.n--; q.left = BUILDINGS[q.t]?.block ? 1.5 : kitTime(q.t); if (q.n <= 0) { S.kitQueue.shift(); toast(`🏭 Fertig: ${BUILDINGS[q.t]?.name} (${S.kits[q.t]} Bausätze bereit, im Baumenü gratis bauen)`); ctx.refreshBuildMenu?.(); } ctx.markDirty(); } }
    prompt0 = null;
    for (const b of fabs) if (Math.hypot(b.x + 1 - player.pos.x, b.z + 1 - player.pos.z) < 2.6) prompt0 = { t: `E: Baufabrik${S.kitQueue.length ? ` (${S.kitQueue[0].n}× ${BUILDINGS[S.kitQueue[0].t]?.name} in Arbeit)` : ''}`, fn: () => factory(b) };
    if (prompt0 && !ctx.getMode()) { hint.textContent = prompt0.t; hint.classList.remove('hidden'); } else hint.classList.add('hidden');
  }
  function key(e) { if (document.querySelector('.v10m')) return false; if (e.code === 'KeyE' && prompt0 && !ctx.getMode()) { prompt0.fn(); return true; } return false; }
  return { tick, key, openChest };
}
