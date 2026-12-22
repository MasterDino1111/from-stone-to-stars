import * as THREE from 'three';
import { height0 } from './terrain.js';
import { freshwater } from './map14.js';
// Hostile creatures (v12.2). They come out at night, in caves and in deep pits, chase and bite the player and flee or vanish at sunrise.
// Light (fire, torches, lamps, houses) keeps them away. Fight back with the spear (F) or a punch (V); a watchtower shoots at them.

const KINDS = {
  wolf: { name: 'Schattenwolf', hp: 1, dmg: .12, speed: 4.6, sight: 16, reach: 1.5, cd: 1.1, drop: { fell: 1, fleisch: 1 } },
  schleim: { name: 'Sumpfschleim', hp: .9, dmg: .07, speed: 2.2, sight: 11, reach: 1.3, cd: 1.3, drop: { nahrung: 1 } },
  krabbler: { name: 'Höhlenkrabbler', hp: .8, dmg: .1, speed: 5.2, sight: 14, reach: 1.3, cd: .9, drop: { kristall: 1 } },
  fledermaus: { name: 'Nachtflatterer', hp: .45, dmg: .06, speed: 6, sight: 20, reach: 1.4, cd: 1.6, drop: { fell: 1 }, fly: true },
  golem: { name: 'Steingolem', hp: 3.2, dmg: .25, speed: 2, sight: 12, reach: 2, cd: 2, drop: { eisen: 2, kristall: 2, stein: 6 } },
};
export const MOB_NAMES = Object.fromEntries(Object.entries(KINDS).map(([k, v]) => [k, v.name]));
const LIGHTS = /wachturm|lagerfeuer|fackel|laterne|lampe|licht|feuerstelle|grillstelle|haus|hütte|huette|leuchtturm/;

function model(kind, small) {
  const g = new THREE.Group(), M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, flatShading: true, ...o });
  const eye = M('#ff3020', { emissive: '#ff2010', emissiveIntensity: 2.5 });
  const add = (geo, mat, x, y, z, name) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; if (name) m.name = name; g.add(m); return m; };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  if (kind === 'wolf') { const fur = M('#2c2f38'), dark = M('#1a1c22');
    add(box(.95, .42, .38), fur, 0, .62, 0); add(box(.38, .34, .32), fur, .58, .78, 0, 'head'); add(box(.2, .14, .2), dark, .82, .72, 0);
    for (const z of [-.09, .09]) { add(new THREE.ConeGeometry(.06, .16, 4), dark, .52, 1.0, z); add(box(.04, .04, .04), eye, .74, .84, z * 1.1); }
    add(box(.42, .1, .1), fur, -.62, .74, 0, 'tail').rotation.z = .5;
    for (const [x, z, n] of [[.32, -.13, 'l0'], [.32, .13, 'l1'], [-.32, -.13, 'l2'], [-.32, .13, 'l3']]) { const l = add(box(.11, .44, .11), dark, x, .22, z, n); l.geometry.translate(0, -.22, 0); l.position.y = .44; }
  }
  if (kind === 'schleim') { const s = add(new THREE.IcosahedronGeometry(.48, 1), M('#5ad84a', { transparent: true, opacity: .78, roughness: .2, emissive: '#1a6a10', emissiveIntensity: .4 }), 0, .45, 0, 'blob');
    add(new THREE.IcosahedronGeometry(.18, 0), M('#2a5a20'), .05, .4, 0); for (const z of [-.13, .13]) add(box(.07, .07, .07), M('#102010', { emissive: '#d0ff40', emissiveIntensity: 1.5 }), .4, .58, z); }
  if (kind === 'krabbler') { const b = M('#1c1424'), e2 = M('#b040ff', { emissive: '#9020ff', emissiveIntensity: 2.5 });
    add(new THREE.SphereGeometry(.34, 10, 8), b, -.1, .42, 0).scale.set(1.2, .8, 1); add(new THREE.SphereGeometry(.2, 8, 6), b, .32, .4, 0);
    for (const z of [-.08, .08]) add(box(.05, .05, .05), e2, .5, .46, z);
    for (let i = 0; i < 8; i++) { const sd = i < 4 ? -1 : 1, x = -.3 + (i % 4) * .2, l = add(box(.05, .05, .55), b, x, .4, sd * .3, 'k' + i); l.rotation.x = sd * .6; } }
  if (kind === 'fledermaus') { const b = M('#2a1f2a');
    add(new THREE.SphereGeometry(.16, 8, 6), b, 0, 0, 0); for (const z of [-.05, .05]) add(box(.03, .03, .03), eye, .15, .05, z);
    for (const sd of [-1, 1]) { const w = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-.15, 0, sd * .55), new THREE.Vector3(.18, 0, sd * .5), new THREE.Vector3(0, 0, 0), new THREE.Vector3(.18, 0, sd * .5), new THREE.Vector3(.12, 0, sd * .1)]), M('#3a2a3a', { side: THREE.DoubleSide })); w.geometry.computeVertexNormals(); w.name = 'w' + sd; g.add(w); } }
  if (kind === 'golem') { const r = M('#6e6a62'), glow = M('#ff9a30', { emissive: '#ff7010', emissiveIntensity: 1.8 });
    add(box(1.1, 1.0, .8), r, 0, 1.3, 0); add(box(.6, .5, .55), r, .1, 2.05, 0, 'head'); for (const z of [-.13, .13]) add(box(.08, .08, .08), glow, .41, 2.1, z);
    add(box(.06, .7, .06), glow, .56, 1.3, .1); add(box(.06, .4, .06), glow, .56, 1.45, -.2);
    for (const [z, n] of [[-.62, 'a0'], [.62, 'a1']]) { const a = add(box(.35, 1.0, .35), r, 0, 1.0, z, n); a.geometry.translate(0, -.4, 0); a.position.y = 1.7; }
    for (const [z, n] of [[-.25, 'l0'], [.25, 'l1']]) { const l = add(box(.4, .8, .4), r, 0, .8, z, n); l.geometry.translate(0, -.4, 0); } }
  // health bar
  const bar = new THREE.Group(); bar.name = 'bar'; bar.visible = false; const bg = new THREE.Mesh(new THREE.PlaneGeometry(.8, .09), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .55, depthTest: false }));
  const fg = new THREE.Mesh(new THREE.PlaneGeometry(.78, .07), new THREE.MeshBasicMaterial({ color: '#ff4040', depthTest: false })); fg.name = 'fill'; fg.position.z = .001; bar.add(bg, fg); bar.renderOrder = 10; bar.position.y = kind === 'golem' ? 2.7 : kind === 'fledermaus' ? .45 : 1.35; g.add(bar);
  if (small) g.scale.setScalar(.55);
  return g;
}

export function createMobs(ctx) {
  const { scene, player, state: S, toast, sound, height, isWater, inIsland } = ctx;
  let serial=0;const mobs = []; let spawnT = 5, hurtT = 0, regenT = 0, punchCd = 0, towerT = 0, dayWarn = -1, flash = null;
  S.hp ??= 1; S.mobKills ||= {};
  const diff = () => ({ aus: 0, friedlich: 0, leicht: .6, normal: 1, schwer: 1.6 }[ctx.settings.enemies || 'normal'] ?? 1);
  const night = () => { const h = ctx.sky.hour; return h < 5.5 || h > 20.5; };
  const ground = (x, z) => height(x, z);
  const lit = (x, z) => ctx.world.buildings.some(b => LIGHTS.test(b.type) && Math.hypot(b.x - x, b.z - z) < (b.type.includes('haus') ? 12 : 9));
  // HUD: hearts bar next to the hunger bar, red flash when hit
  const hud = document.createElement('div'); hud.id = 'hpbar'; hud.className = 'panel hidden'; hud.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(78px * var(--ui, 1));display:flex;gap:6px;align-items:center;padding:6px 10px;z-index:5;font-weight:800';
  hud.innerHTML = '<span>❤️</span><div style="width:120px;height:10px;border-radius:6px;background:#0006;overflow:hidden"><div id="hpfill" style="height:100%;width:100%;background:linear-gradient(90deg,#ff3a4a,#ff8a6a);transition:width .2s"></div></div>';
  document.body.appendChild(hud);
  flash = document.createElement('div'); flash.style.cssText = 'position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 45%,rgba(200,0,0,.55));opacity:0;transition:opacity .25s;z-index:4'; document.body.appendChild(flash);

  function spawn(kind, x, z, small = false) {
    const k = KINDS[kind], g = model(kind, small), y = ground(x, z) + (k.fly ? 3 + Math.random() * 2 : 0); g.position.set(x, y, z); scene.add(g);
    const m = { net:++serial, mob: true, kind, k, g, pos: g.position, hp: k.hp * (small ? .4 : 1), maxHp: k.hp * (small ? .4 : 1), small, atkCd: 1, wander: Math.random() * 6, dir: Math.random() * 6.28, t: Math.random() * 10, hurt: 0, flee: false };
    mobs.push(m); return m;
  }
  function remove(m) { scene.remove(m.g); m.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); [].concat(o.material).forEach(x => x.dispose()); } }); mobs.splice(mobs.indexOf(m), 1); }
  function pickSpawn() {
    const P = player.pos, a = Math.random() * Math.PI * 2, r = 24 + Math.random() * 20, x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r;
    if (!inIsland(x, z) || lit(x, z)) return null;
    const h = ground(x, z), water = isWater(x, z), deep = height0(x, z) - h > 6; // depth below the natural ground, not height above the sea
    const nightNow = night(), cave = Math.hypot(x - 96, z) < 30;
    const opts = [];
    if (deep || cave) opts.push('krabbler', 'krabbler');
    if (nightNow && !water && h<1800) opts.push('wolf', 'wolf', 'fledermaus');
    if (nightNow && (water || freshwater(x, z))) opts.push('schleim', 'schleim');
    if (nightNow && !water && (ctx.day?.() || 0) >= 3 && Math.random() < .12) opts.push('golem');
    if (!opts.length || (water && !opts.includes('schleim'))) return null;
    const kind = opts[Math.floor(Math.random() * opts.length)]; if (water && kind !== 'schleim') return null;
    return [kind, x, z];
  }
  // spear: pick a creature roughly in front of the player
  function aim(pos, face, reach=15) {
    const fx = Math.cos(face), fz = -Math.sin(face); let best = null, bs = 0;
    for (const m of mobs) { const dx = m.pos.x - pos.x, dz = m.pos.z - pos.z, d = Math.hypot(dx, dz); if (Math.hypot(d,m.pos.y-pos.y)>reach || d < .3) continue; const dot = (dx * fx + dz * fz) / d; if (dot < .82) continue; const s = dot - d / 40; if (s > bs) { bs = s; best = m; } }
    return best;
  }
  function damage(m, n, from) {
    if (!mobs.includes(m)) return;
    if(ctx.guest?.()){ctx.strike(m.net,n);return}
    m.hp -= n; m.hurt = .25; const bar = m.g.getObjectByName('bar'); bar.visible = true; bar.getObjectByName('fill').scale.x = Math.max(0, m.hp / m.maxHp);
    if (from) { const dx = m.pos.x - from.x, dz = m.pos.z - from.z, d = Math.hypot(dx, dz) || 1; m.pos.x += dx / d * .7; m.pos.z += dz / d * .7; }
    ctx.particles?.chips?.(m.pos.x, m.pos.y + .6, m.pos.z, '#ff5040', 10);
    if (m.hp <= 0) {
      for (const [item, n2] of Object.entries(m.k.drop)) if (!m.small || Math.random() < .5) ctx.give(item, n2);
      S.mobKills[m.kind] = (S.mobKills[m.kind] || 0) + 1; toast(`${m.k.name} besiegt! ${Object.entries(m.k.drop).map(([k, v]) => `+${v} ${ctx.itemName(k)}`).join(' · ')}`);
      if (m.kind === 'schleim' && !m.small) for (let i = 0; i < 2; i++) spawn('schleim', m.pos.x + (i - .5), m.pos.z + .5, true);
      ctx.particles?.chips?.(m.pos.x, m.pos.y + .5, m.pos.z, m.kind === 'schleim' ? '#5ad84a' : '#9a9aa0', 24); remove(m); ctx.markDirty();
    }
  }
  function hurtPlayer(n, from) {
    if (player.down180 || !diff() || S.creative || ctx.safe?.()) return; S.hp = Math.max(0, S.hp - n * diff()); hurtT = 6; flash.style.opacity = '1'; setTimeout(() => flash.style.opacity = '0', 180); sound.error?.();
    const dx = player.pos.x - from.x, dz = player.pos.z - from.z, d = Math.hypot(dx, dz) || 1; player.pos.x += dx / d * .8; player.pos.z += dz / d * .8; if (player.onGround) player.vy = 4;
    if(S.hp<=0&&ctx.rescue?.()){
      player.down180=45;S.hp=.01;toast('Notruf · Freunde haben 45 Sekunden, um dich zu retten.',true);
    }else if(S.hp<=0)die();
  }
  function die() {
    toast('💀 Du wurdest besiegt! Du wachst an deinem Schlafplatz auf.', true);
    const bed = ctx.world.buildings.filter(b => /bett/.test(b.type)).sort((a, c) => Math.hypot(a.x - player.pos.x, a.z - player.pos.z) - Math.hypot(c.x - player.pos.x, c.z - player.pos.z))[0];
    const to = bed ? [bed.x + 1.5, bed.z + 1.5] : [ctx.capsule.x + 2.5, ctx.capsule.z + 1];
    ctx.fade?.(() => { player.pos.set(to[0], ctx.world.surface ? ctx.world.surface(to[0], to[1], -Infinity) : ground(to[0], to[1]), to[1]); player.vy = 0; S.hp = .6; for (const m of [...mobs]) if (Math.hypot(m.pos.x - player.pos.x, m.pos.z - player.pos.z) < 30) remove(m); });
  }
  function punch() {
    if (punchCd > 0 || !mobs.length) return false; punchCd = .45; player.swing = 1;
    const fx = Math.cos(player.face), fz = -Math.sin(player.face); let hit = false;
    for (const m of [...mobs]) { const dx = m.pos.x - player.pos.x, dz = m.pos.z - player.pos.z, d = Math.hypot(dx, dz); if (d < 2.4 && (dx * fx + dz * fz) / (d || 1) > .3 && Math.abs(m.pos.y - player.pos.y) < 2.5) { damage(m, S.researched.includes('eisen') ? .4 : .25, player.pos); hit = true; } }
    return hit;
  }

  function tick(dt) {
    if(player.down180){
      player.down180=Math.max(0,player.down180-dt);
      if(!player.down180){player.carrier180=null;player.obj.rotation.z=0;die();return}
      hurtT=6;
    }
    const off = (!ctx.guest?.()&&diff() === 0) || ctx.places?.kind; punchCd -= dt;
    hud.classList.toggle('hidden', !!off || !ctx.running() || !!ctx.mode());
    if (off) { for (const m of [...mobs]) remove(m); return; }
    document.getElementById('hpfill').style.width = (S.hp * 100).toFixed(0) + '%';
    // regenerate after a few quiet seconds (faster when well fed)
    hurtT -= dt; if (hurtT <= 0 && S.hp < 1) { S.hp = Math.min(1, S.hp + dt * (ctx.satiety() > .3 ? .02 : .006)); }
    if(ctx.guest?.()){
      const f=1-Math.exp(-dt*15);
      for(const m of mobs)if(m.to){
       m.pos.lerp(m.to,f);m.g.rotation.y+=Math.atan2(Math.sin(m.yaw-m.g.rotation.y),Math.cos(m.yaw-m.g.rotation.y))*f;
       m.t+=dt;
       for(let i=0;i<4;i++){const l=m.g.getObjectByName('l'+i);if(l)l.rotation.z=Math.sin(m.t*7+i*Math.PI)*.44}
      }
      return;
    }
    // sunrise warning / night warning
    const n = night(); if (n && dayWarn !== 1 && ctx.sky.hour > 20.5) { dayWarn = 1; toast('🌙 Die Nacht bricht an – Kreaturen kommen hervor. Licht und Häuser halten sie fern.'); } if (!n) dayWarn = 0;
    // spawning
    spawnT -= dt; const cap = Math.round(8 * diff());
    if (spawnT <= 0) { spawnT = 3 + Math.random() * 3; if (mobs.length < cap) { const s = pickSpawn(); if (s) spawn(...s); } }
    for (const m of [...mobs]) {
      const P=ctx.nearest?.(m.pos)||player.pos;
      const k = m.k, dx = P.x - m.pos.x, dz = P.z - m.pos.z, d = Math.hypot(dx, dz); m.t += dt; m.atkCd -= dt; m.hurt -= dt;
      if (d > 70) { remove(m); continue; }
      // day: surface creatures flee and fade, cave creatures stay underground
      const surface = m.kind !== 'krabbler'; if (surface && !n) { m.flee = true; m.fade = (m.fade || 0) + dt; if (m.fade > 6) { remove(m); continue; } }
      if (lit(m.pos.x, m.pos.z) && d > 3) m.flee = true; else if (n) m.flee = false;
      let tx = 0, tz = 0, sp = k.speed * (m.small ? 1.2 : 1);
      if (m.flee) { tx = -dx; tz = -dz; } else if (d < k.sight && !S.creative) { tx = dx; tz = dz; } else { m.wander -= dt; if (m.wander <= 0) { m.wander = 2 + Math.random() * 4; m.dir = Math.random() * 6.28; } tx = Math.cos(m.dir); tz = Math.sin(m.dir); sp *= .35; }
      const tl = Math.hypot(tx, tz) || 1; let nx = m.pos.x + tx / tl * sp * dt, nz = m.pos.z + tz / tl * sp * dt;
      if (!k.fly && m.kind !== 'schleim' && isWater(nx, nz)) { nx = m.pos.x; nz = m.pos.z; m.dir += 1.5; }
      if (d > k.reach * .8 || m.flee) { m.pos.x = nx; m.pos.z = nz; }
      const gy = ground(m.pos.x, m.pos.z);
      if (k.fly) { const want = d < 6 && !m.flee ? P.y + 1.1 + Math.sin(m.t * 3) * .3 : gy + 3.5 + Math.sin(m.t) * .8; m.pos.y += (want - m.pos.y) * Math.min(1, dt * 2.5); }
      else if (m.kind === 'schleim') { const hop = Math.abs(Math.sin(m.t * 4)); m.pos.y = Math.max(gy, isWater(m.pos.x, m.pos.z) ? -.1 : gy) + hop * .35; const b = m.g.getObjectByName('blob'); if (b) b.scale.set(1 + (1 - hop) * .2, .8 + hop * .3, 1 + (1 - hop) * .2); }
      else m.pos.y = gy;
      m.g.rotation.y = Math.atan2(-tz, tx);
      // walk animation
      const sw = Math.sin(m.t * sp * 2.2) * .5;
      for (let i = 0; i < 4; i++) { const l = m.g.getObjectByName('l' + i); if (l) l.rotation.z = (i % 2 ? -sw : sw); }
      for (let i = 0; i < 8; i++) { const l = m.g.getObjectByName('k' + i); if (l) l.rotation.y = Math.sin(m.t * 14 + i) * .3; }
      for (const sd of [-1, 1]) { const w = m.g.getObjectByName('w' + sd); if (w) w.rotation.x = sd * Math.sin(m.t * 16) * .8; }
      for (const n2 of ['a0', 'a1']) { const a = m.g.getObjectByName(n2); if (a) a.rotation.z = (n2 === 'a0' ? sw : -sw) * .6 - (m.atkCd > k.cd - .3 ? 1.2 : 0); }
      const tail = m.g.getObjectByName('tail'); if (tail) tail.rotation.y = Math.sin(m.t * 8) * .4;
      if (m.fade) m.g.scale.setScalar((m.small ? .55 : 1) * Math.max(.05, 1 - m.fade / 6));
      const bar = m.g.getObjectByName('bar'); if (bar.visible) bar.quaternion.copy(ctx.camera.quaternion).premultiply(m.g.quaternion.clone().invert());
      // attack
      if (!m.flee && d < k.reach && Math.abs(P.y - m.pos.y) < 2.2 && m.atkCd <= 0) { m.atkCd=k.cd;
       const amount=k.dmg*(m.small?.5:1);
       if(P.peer)ctx.bite(P.peer,amount,m.pos);else hurtPlayer(amount,m.pos); }
    }
    // watchtower: shoots the nearest creature in range
    towerT -= dt; if (towerT <= 0 && mobs.length) { towerT = 1.4;
      for (const b of ctx.world.buildings) { if (b.type !== 'wachturm' || b.broken) continue; const c = mobs.filter(m => Math.hypot(m.pos.x - b.x - 1, m.pos.z - b.z - 1) < 16).sort((a, q) => Math.hypot(a.pos.x - b.x, a.pos.z - b.z) - Math.hypot(q.pos.x - b.x, q.pos.z - b.z))[0];
        if (c) { arrow(new THREE.Vector3(b.x + 1, b.y + 4.2, b.z + 1), c); } } }
    for (let i = arrows.length - 1; i >= 0; i--) { const a = arrows[i]; a.t += dt * 2.2; const to = a.m.pos.clone().add(new THREE.Vector3(0, .5, 0)); a.g.position.lerpVectors(a.from, to, Math.min(1, a.t)); a.g.lookAt(to);
      if (a.t >= 1) { scene.remove(a.g); arrows.splice(i, 1); damage(a.m, .4, a.from); } }
  }
  const arrows = [];
  function arrow(from, m) { const g = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .7, 5).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#d8c090' })); g.position.copy(from); scene.add(g); arrows.push({ g, from, m, t: 0 }); }
  function key(e) { if (e.code === 'KeyV' && !e.repeat && ctx.running() && !ctx.mode()) { if (punch()) return true; } return false; }
  function packet(){
    return mobs.map(m=>[m.net,m.kind,+m.pos.x.toFixed(2),+m.pos.y.toFixed(2),+m.pos.z.toFixed(2),+m.g.rotation.y.toFixed(2),m.hp,m.small]);
  }
  function receive(rows){
    for(const m of [...mobs])if(!rows.some(r=>r[0]===m.net&&r[1]===m.kind)||!m.to)remove(m);
    for(const [id,k,x,y,z,yaw,hp,small] of rows){
     if(!Object.hasOwn(KINDS,k))continue;
     let m=mobs.find(v=>v.net===id&&v.to);
     if(!m){m=spawn(k,x,z,small);m.net=id;m.pos.y=y;m.to=m.pos.clone()}
     m.to.set(x,y,z);m.yaw=yaw;m.hp=hp;
     const bar=m.g.getObjectByName('bar');bar.visible=hp<m.maxHp;
     bar.getObjectByName('fill').scale.x=Math.max(0,hp/m.maxHp);
    }
  }
  return {packet,receive,hurtPlayer, tick, key, aim, damage, count: () => mobs.length, spawn, get list() { return mobs; } };
}

// the watchtower model
export function towerModel() {
  const g = new THREE.Group(), M = c => new THREE.MeshStandardMaterial({ color: c, roughness: .85, flatShading: true });
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const wood = M('#8a5a34'), dark = M('#5a3b22'), roof = M('#6a3a2a');
  for (const x of [.25, 1.75]) for (const z of [.25, 1.75]) add(new THREE.BoxGeometry(.18, 3.6, .18), wood, x, 1.8, z);
  for (const y of [1.2, 2.4]) { add(new THREE.BoxGeometry(1.7, .08, .08), dark, 1, y, .25); add(new THREE.BoxGeometry(1.7, .08, .08), dark, 1, y, 1.75); }
  add(new THREE.BoxGeometry(2.1, .14, 2.1), wood, 1, 3.6, 1);
  for (const [x, z, w, d] of [[1, .0, 2.1, .08], [1, 2, 2.1, .08], [0, 1, .08, 2.1], [2, 1, .08, 2.1]]) add(new THREE.BoxGeometry(w, .55, d), dark, x, 3.95, z);
  add(new THREE.ConeGeometry(1.6, 1.1, 4), roof, 1, 5.1, 1).rotation.y = Math.PI / 4;
  for (const x of [.25, 1.75]) for (const z of [.25, 1.75]) add(new THREE.BoxGeometry(.1, .9, .1), wood, x, 4.5, z);
  const f = add(new THREE.ConeGeometry(.15, .5, 6), new THREE.MeshStandardMaterial({ color: '#ff9a30', emissive: '#ff6a10', emissiveIntensity: 2 }), 1.9, 4.5, 1.9);
  return g;
}
