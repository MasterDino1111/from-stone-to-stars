import * as THREE from 'three';
// Avatar studio: every colour channel of the suit, the surface finish, body proportions and accessories (hat, back) can be set freely.

export const CUSTOM0 = { on: false, main: '#e2e6e8', accent: '#e8743b', second: '#9aa3ad', boots: '#2a2f36', visor: '#1b2a44', glow: '#3fb8ff', finish: 'matt',
  height: 1, build: 1, arms: 1, limbs: 1, head: 'none', headC: '#f0c040', back: 'none', backC: '#c0473a' };
const CHANNELS = [['main', ['#e2e6e8', '#eef2f5', '#c1c1c1']], ['accent', ['#e8743b', '#ff4a3a']], ['second', ['#9aa3ad', '#b8c2cc']], ['boots', ['#2a2f36', '#36455b']], ['visor', ['#1b2a44']], ['glow', ['#3fb8ff', '#5fe0ff']]];
const FINISH = { matt: [.85, .05], glanz: [.25, .1], metall: [.3, .85], leucht: [.5, .1] };
export const HEADS = { none: 'Nichts', antenne: 'Antenne', krone: 'Krone', hoerner: 'Hörner', zylinder: 'Zylinder', kappe: 'Kappe', ring: 'Heiligenschein', ohren: 'Hasenohren', propeller: 'Propellerhut' };
export const BACKS = { none: 'Nichts', fluegel: 'Flügel', umhang: 'Umhang', rakete: 'Raketen-Rucksack', flossen: 'Drachenzacken' };
const near = (a, hexes) => hexes.some(h => { const b = new THREE.Color(h); return Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b) < .09; });

export function applyCustom(actor, c0) {
  if (!actor?.obj) return; const c = { ...CUSTOM0, ...(c0 || {}) }, on = !!c.on;
  // colours and finish
  actor.obj.traverse(m => {
    if (!m.isMesh || m.userData.acc || !m.material?.color || Array.isArray(m.material)) return;
    if (!m.userData.cbase) { const base = m.userData.base || m.material.color; const ch = CHANNELS.find(([, hx]) => near(base, hx)); if (!ch) { m.userData.cbase = { none: true }; return; }
      if (!m.userData.base) { m.material = m.material.clone(); m.userData.base = m.material.color.clone(); }
      m.userData.cbase = { ch: ch[0], r: m.material.roughness, mt: m.material.metalness, e: m.material.emissive?.clone(), ei: m.material.emissiveIntensity }; }
    const cb = m.userData.cbase; if (cb.none) return; const mat = m.material;
    if (!on) { if (cb.ch !== 'main') mat.color.copy(m.userData.base); mat.roughness = cb.r; mat.metalness = cb.mt; if (cb.e) { mat.emissive.copy(cb.e); mat.emissiveIntensity = cb.ei; } return; }
    mat.color.set(c[cb.ch]); const [r, mt] = FINISH[c.finish] || FINISH.matt;
    if (cb.ch === 'visor') { mat.roughness = .1; mat.metalness = .6; } else if (cb.ch === 'glow') { mat.emissive?.set(c.glow); mat.emissiveIntensity = 1.6; } else { mat.roughness = r; mat.metalness = mt;
      if (mat.emissive) { if (c.finish === 'leucht' && cb.ch !== 'boots') { mat.emissive.set(c[cb.ch]); mat.emissiveIntensity = .45; } else if (cb.e) { mat.emissive.copy(cb.e); mat.emissiveIntensity = cb.ei; } } }
  });
  // proportions
  const h = on ? c.height : 1, w = on ? c.build : 1;
  actor.custScale = on ? [w, h, w] : null; actor.obj.scale.set(w, h, w);
  for (const a of [actor.armL, actor.armR]) a?.scale.set(on ? c.limbs : 1, on ? c.arms : 1, on ? c.limbs : 1);
  for (const l of [actor.legL, actor.legR]) l?.scale.set(on ? c.limbs : 1, 1, on ? c.limbs : 1);
  // accessories on the body group (helmet top, back)
  const body = actor.body || actor.torso; if (!body) return;
  body.getObjectByName('custAcc')?.removeFromParent();
  if (!on || (c.head === 'none' && c.back === 'none')) return;
  if (!actor.accBox) { body.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(body.matrixWorld).invert(), bb = new THREE.Box3();
    body.traverse(o => { if (o.isMesh && !o.userData.acc) { o.geometry.computeBoundingBox(); bb.union(o.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld))); } }); actor.accBox = bb; }
  const bb = actor.accBox, top = new THREE.Vector3((bb.min.x + bb.max.x) / 2, bb.max.y, (bb.min.z + bb.max.z) / 2), size = bb.getSize(new THREE.Vector3()), s = Math.max(.2, Math.min(size.x, size.z));
  const g = new THREE.Group(); g.name = 'custAcc'; body.add(g);
  const M = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: .5, metalness: .2, ...o });
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true; o.userData.acc = true; g.add(o); return o; };
  const hc = M(c.headC), bc = M(c.backC), T = top;
  if (c.head === 'antenne') { add(new THREE.CylinderGeometry(.008 * s * 4, .008 * s * 4, s * .5, 6), M('#9aa0aa'), T.x, T.y + s * .25, T.z); add(new THREE.SphereGeometry(s * .08, 12, 8), M(c.headC, { emissive: c.headC, emissiveIntensity: 1.2 }), T.x, T.y + s * .52, T.z); }
  if (c.head === 'krone') { add(new THREE.CylinderGeometry(s * .3, s * .32, s * .16, 16, 1, true), M(c.headC, { metalness: .8, roughness: .3, side: THREE.DoubleSide }), T.x, T.y + s * .02, T.z);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(new THREE.ConeGeometry(s * .06, s * .16, 4), M(c.headC, { metalness: .8, roughness: .3 }), T.x + Math.cos(a) * s * .3, T.y + s * .16, T.z + Math.sin(a) * s * .3); } }
  if (c.head === 'hoerner') for (const sd of [-1, 1]) add(new THREE.ConeGeometry(s * .07, s * .38, 10), hc, T.x, T.y + s * .04, T.z + sd * s * .26, sd * -.5, 0, 0);
  if (c.head === 'zylinder') { add(new THREE.CylinderGeometry(s * .45, s * .45, s * .03, 20), hc, T.x, T.y, T.z); add(new THREE.CylinderGeometry(s * .27, s * .27, s * .45, 20), hc, T.x, T.y + s * .23, T.z); add(new THREE.CylinderGeometry(s * .275, s * .275, s * .07, 20), M('#c0473a'), T.x, T.y + s * .06, T.z); }
  if (c.head === 'kappe') { add(new THREE.SphereGeometry(s * .34, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), hc, T.x, T.y - s * .12, T.z); add(new THREE.BoxGeometry(s * .32, s * .025, s * .4), hc, T.x + s * .3, T.y - s * .1, T.z); }
  if (c.head === 'ring') add(new THREE.TorusGeometry(s * .28, s * .035, 8, 28), M(c.headC, { emissive: c.headC, emissiveIntensity: 1.4 }), T.x, T.y + s * .22, T.z, Math.PI / 2, 0, 0);
  if (c.head === 'ohren') for (const sd of [-1, 1]) { add(new THREE.CapsuleGeometry(s * .07, s * .38, 4, 8), hc, T.x, T.y + s * .22, T.z + sd * s * .14, sd * .25, 0, 0); }
  if (c.head === 'propeller') { add(new THREE.SphereGeometry(s * .3, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), hc, T.x, T.y - s * .1, T.z); add(new THREE.CylinderGeometry(s * .02, s * .02, s * .2, 6), M('#9aa0aa'), T.x, T.y + s * .27, T.z);
    const p = add(new THREE.BoxGeometry(s * .7, s * .015, s * .09), M('#f2d04a'), T.x, T.y + s * .37, T.z); p.name = 'spin'; }
  const back = bb.min.x, mid = (bb.min.y + bb.max.y) / 2;
  if (c.back === 'fluegel') for (const sd of [-1, 1]) { const wing = add(new THREE.BoxGeometry(s * .04, size.y * .55, s * .9), M(c.backC, { transparent: true, opacity: .85 }), back - s * .05, mid + size.y * .12, sd * s * .55, sd * .5, 0, 0); wing.name = 'flap' + sd; }
  if (c.back === 'umhang') { const cape = add(new THREE.PlaneGeometry(s * 1.1, size.y * .95, 1, 6), M(c.backC, { side: THREE.DoubleSide, roughness: .8 }), back - s * .06, bb.max.y - size.y * .55, (bb.min.z + bb.max.z) / 2, 0, Math.PI / 2, 0); cape.rotation.z = -.08; cape.name = 'cape'; }
  if (c.back === 'rakete') { for (const sd of [-1, 1]) { add(new THREE.CylinderGeometry(s * .13, s * .13, size.y * .45, 14), bc, back - s * .14, mid + size.y * .08, sd * s * .15); add(new THREE.ConeGeometry(s * .13, s * .18, 14), M('#e0e0e0', { metalness: .7 }), back - s * .14, mid + size.y * .38, sd * s * .15);
    const fl = add(new THREE.ConeGeometry(s * .09, s * .32, 10), M('#ffb030', { emissive: '#ff7a10', emissiveIntensity: 2, transparent: true, opacity: .9 }), back - s * .14, mid - size.y * .25, sd * s * .15, Math.PI, 0, 0); fl.name = 'flame'; } }
  if (c.back === 'flossen') for (let i = 0; i < 5; i++) add(new THREE.ConeGeometry(s * .08, s * .22, 4), bc, back - s * .03, bb.max.y - size.y * (.18 + i * .13), (bb.min.z + bb.max.z) / 2, 0, 0, Math.PI / 2);
}
// small motion for accessories (propeller turns, cape and wings move, flames flicker)
export function animateCustom(actor, t, speed = 0) {
  const g = (actor?.body || actor?.torso)?.getObjectByName('custAcc'); if (!g) return;
  for (const o of g.children) {
    if (o.name === 'spin') o.rotation.y = t * (8 + speed * 3);
    else if (o.name === 'cape') o.rotation.z = -.08 - Math.min(.7, speed * .12) - Math.sin(t * 5) * .04;
    else if (o.name.startsWith('flap')) o.rotation.x = (o.name.endsWith('-1') ? -1 : 1) * (.5 + Math.sin(t * 4) * .12);
    else if (o.name === 'flame') o.scale.y = .8 + Math.random() * .5;
  }
}

let styled = false;
export function customPanel(c, onChange) {
  if (!styled) { styled = true; const st = document.createElement('style'); st.textContent = `.avcols{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.avc{display:flex;flex-direction:column;gap:3px;font-size:12px}.avc input{width:100%;height:30px;border:0;border-radius:8px;background:none;cursor:pointer}
.avs{display:block;font-size:12.5px;margin:6px 0}.avs input{width:100%}`; document.head.appendChild(st); }
  const col = (k, n) => `<label class="avc">${n}<input type="color" data-c="${k}" value="${c[k]}"></label>`;
  const sl = (k, n, a, b) => `<label class="avs">${n} <b>${Math.round(c[k] * 100)}%</b><input type="range" data-s="${k}" min="${a}" max="${b}" step="0.01" value="${c[k]}"></label>`;
  const btns = (k, list) => Object.entries(list).map(([id, n]) => `<button class="sw ${c[k] === id ? 'on' : ''}" data-b="${k}" data-v="${id}">${n}</button>`).join('');
  const html = `<div class="k">🎨 Avatar-Studio</div>
    <p><button class="sw ${c.on ? 'on' : ''}" id="avOn">${c.on ? '✔ Eigener Look ist an' : 'Eigenen Look einschalten'}</button> <button class="sw" id="avReset">Zurücksetzen</button></p>
    <div class="avgrid" style="${c.on ? '' : 'opacity:.45;pointer-events:none'}">
    <div class="k">Farben</div><div class="avcols">${col('main', 'Anzug')}${col('accent', 'Akzente')}${col('second', 'Teile')}${col('boots', 'Stiefel & Gelenke')}${col('visor', 'Visier')}${col('glow', 'Leuchten')}</div>
    <div class="k">Oberfläche</div><div class="sws">${btns('finish', { matt: 'Matt', glanz: 'Glänzend', metall: 'Metall', leucht: 'Leuchtend' })}</div>
    <div class="k">Form</div>${sl('height', 'Grösse', .75, 1.3)}${sl('build', 'Breite', .75, 1.35)}${sl('arms', 'Armlänge', .75, 1.35)}${sl('limbs', 'Arm- und Beindicke', .7, 1.5)}
    <div class="k">Kopf</div><div class="sws">${btns('head', HEADS)}</div>${col('headC', 'Farbe Kopfteil')}
    <div class="k">Rücken</div><div class="sws">${btns('back', BACKS)}</div>${col('backC', 'Farbe Rückenteil')}</div>`;
  const bind = root => {
    root.querySelector('#avOn').onclick = () => { c.on = !c.on; onChange(c, true); };
    root.querySelector('#avReset').onclick = () => { Object.assign(c, CUSTOM0, { on: true }); onChange(c, true); };
    root.querySelectorAll('[data-c]').forEach(i => i.oninput = () => { c[i.dataset.c] = i.value; onChange(c, false); });
    root.querySelectorAll('[data-s]').forEach(i => i.oninput = () => { i.previousElementSibling.textContent = Math.round(i.value * 100) + '%'; c[i.dataset.s] = +i.value; onChange(c, false); });
    root.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { c[b.dataset.b] = b.dataset.v; onChange(c, true); });
  };
  return { html, bind };
}
