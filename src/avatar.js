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

// ===================================================================== skin painting
// One 256x256 picture: left half is the front, right half the back. It is projected onto the suit in the pose at rest,
// so the drawing moves with arms and legs.
export const paintCanvas = document.createElement('canvas'); paintCanvas.width = paintCanvas.height = 256;
const paintTex = new THREE.CanvasTexture(paintCanvas); paintTex.colorSpace = THREE.SRGBColorSpace;
export function loadPaint(url, done) { const g = paintCanvas.getContext('2d'); g.clearRect(0, 0, 256, 256); if (!url) { paintTex.needsUpdate = true; done?.(); return; } const im = new Image(); im.onload = () => { g.drawImage(im, 0, 0); paintTex.needsUpdate = true; done?.(); }; im.src = url; }
export const paintChanged = () => { paintTex.needsUpdate = true; };
const texFor = new Map();
function peerTex(url) { if (texFor.has(url)) return texFor.get(url); const cv = document.createElement('canvas'); cv.width = cv.height = 256; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const im = new Image(); im.onload = () => { cv.getContext('2d').drawImage(im, 0, 0); t.needsUpdate = true; }; im.src = url; texFor.set(url, t); if (texFor.size > 12) texFor.delete(texFor.keys().next().value); return t; }
export function applyPaint(actor, url, own = false) {
  if (!actor?.obj) return; const tex = own ? paintTex : url ? peerTex(url) : null; const on = own ? !!url : !!tex;
  const limbs = [actor.armL, actor.armR, actor.legL, actor.legR, actor.body].filter(Boolean), saved = limbs.map(l => l.rotation.clone());
  limbs.forEach(l => l.rotation.set(0, 0, 0)); const rs = actor.obj.rotation.clone(), ps = actor.obj.position.clone(), ss = actor.obj.scale.clone();
  actor.obj.rotation.set(0, 0, 0); actor.obj.position.set(0, 0, 0); actor.obj.scale.set(1, 1, 1); actor.obj.updateMatrixWorld(true);
  actor.obj.traverse(m => {
    if (!m.isMesh || m.userData.acc || !m.material?.color || Array.isArray(m.material)) return;
    const base = m.userData.base || m.material.color; if (near(base, ['#1b2a44', '#3fb8ff', '#5fe0ff'])) return; // not on the visor or lights
    if (!CHANNELS.some(([, hx]) => near(base, hx))) return;
    if (!m.userData.base) { m.material = m.material.clone(); m.userData.base = m.material.color.clone(); }
    const mat = m.material, rest = m.matrixWorld.clone();
    if (!on) { if (mat.userData.paint) { mat.userData.paint.uOn.value = 0; } return; }
    if (!mat.userData.paint) { const u = mat.userData.paint = { uPaint: { value: tex }, uRest: { value: rest }, uOn: { value: 1 } };
      mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
        sh.vertexShader = 'uniform mat4 uRest; varying vec3 vPP; varying vec3 vPN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPP = (uRest * vec4(position, 1.0)).xyz; vPN = normalize(mat3(uRest) * normal);');
        sh.fragmentShader = 'uniform sampler2D uPaint; uniform float uOn; varying vec3 vPP; varying vec3 vPN;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 if (uOn > 0.5) { float vv = clamp(vPP.y / 1.9, 0.0, 1.0); float zr = clamp((vPP.z + 0.45) / 0.9, 0.0, 1.0);
   vec2 puv = vPN.x >= 0.0 ? vec2((1.0 - zr) * 0.5, vv) : vec2(0.5 + zr * 0.5, vv); vec4 pc = texture2D(uPaint, puv); diffuseColor.rgb = mix(diffuseColor.rgb, pc.rgb, pc.a); }`); };
      mat.customProgramCacheKey = () => 'suitpaint'; mat.needsUpdate = true; }
    else { mat.userData.paint.uPaint.value = tex; mat.userData.paint.uRest.value = rest; mat.userData.paint.uOn.value = 1; }
  });
  actor.obj.rotation.copy(rs); actor.obj.position.copy(ps); actor.obj.scale.copy(ss); limbs.forEach((l, i) => l.rotation.copy(saved[i])); actor.obj.updateMatrixWorld(true);
}
// the drawing panel
export function paintPanel(onSave) {
  const html = `<div class="k">🖌️ Anzug bemalen</div><p><small>Links die Vorderseite, rechts die Rückseite. Die hellen Umrisse zeigen Helm, Körper, Arme und Beine.</small></p>
    <div style="position:relative;width:256px;height:256px;margin:auto;border-radius:10px;overflow:hidden;background:#0b1b23">
      <canvas id="pGuide" width="256" height="256" style="position:absolute;inset:0;pointer-events:none"></canvas><canvas id="pDraw" width="256" height="256" style="position:absolute;inset:0;touch-action:none;cursor:crosshair"></canvas></div>
    <div class="avcols" style="margin-top:8px"><label class="avc">Farbe<input type="color" id="pCol" value="#ff3a6a"></label><label class="avs" style="grid-column:span 2">Pinsel <b id="pSzL">8</b><input type="range" id="pSz" min="1" max="40" value="8"></label></div>
    <div class="sws"><button class="sw on" data-tool="pinsel">🖌️ Pinsel</button><button class="sw" data-tool="radierer">🧽 Radierer</button><button class="sw" data-tool="stempel">⭐ Stempel</button><button class="sw" data-tool="text">🔤 Text</button><button class="sw" id="pMirror">🪞 Spiegeln aus</button></div>
    <div class="sws" id="pStamps" style="display:none">${['⭐', '❤️', '⚡', '🔥', '😀', '💀', '🌙', '☀️', '🍀', '🇨🇭', '🚀', '👑'].map(s => `<button class="sw" data-stamp="${s}">${s}</button>`).join('')}</div>
    <p id="pTextRow" style="display:none"><input id="pText" maxlength="14" placeholder="Text, dann ins Bild klicken" style="width:100%;padding:7px;border-radius:8px;border:1px solid #81bbae55;background:#0b1b23;color:#fff;font:inherit"></p>
    <div class="sws"><button class="sw" id="pFill">🪣 Ganz füllen</button><button class="sw" id="pUndo">↶ Zurück</button><button class="sw" id="pClear">🗑 Alles löschen</button></div>`;
  const bind = root => {
    const cv = root.querySelector('#pDraw'), g = cv.getContext('2d'), gd = root.querySelector('#pGuide').getContext('2d');
    g.drawImage(paintCanvas, 0, 0);
    // guide outlines (front: z mirrored, back: z straight)
    gd.strokeStyle = 'rgba(200,240,230,.35)'; gd.lineWidth = 1.5; gd.setLineDash([4, 3]);
    const Y = y => (1 - y / 1.9) * 256, Zf = z => (1 - (z + .45) / .9) * 128, Zb = z => 128 + (z + .45) / .9 * 128;
    for (const Z of [Zf, Zb]) { const r = (a, b, y0, y1) => { const x0 = Math.min(Z(a), Z(b)), x1 = Math.max(Z(a), Z(b)); gd.strokeRect(x0, Y(y1), x1 - x0, Y(y0) - Y(y1)); };
      gd.beginPath(); gd.ellipse((Z(-.24) + Z(.24)) / 2, Y(1.63), Math.abs(Z(.24) - Z(-.24)) / 2, (Y(1.42) - Y(1.85)) / 2, 0, 0, 7); gd.stroke();
      r(-.25, .25, .74, 1.42); r(.26, .4, .82, 1.38); r(-.4, -.26, .82, 1.38); r(.04, .22, 0, .74); r(-.22, -.04, 0, .74); }
    gd.setLineDash([]); gd.strokeStyle = 'rgba(255,255,255,.5)'; gd.beginPath(); gd.moveTo(128, 0); gd.lineTo(128, 256); gd.stroke();
    gd.fillStyle = 'rgba(255,255,255,.55)'; gd.font = '700 11px sans-serif'; gd.fillText('VORNE', 8, 14); gd.fillText('HINTEN', 136, 14);
    let tool = 'pinsel', stamp = '⭐', mirror = false, down = false, last = null; const undo = [];
    const col = () => root.querySelector('#pCol').value, sz = () => +root.querySelector('#pSz').value;
    const push = () => { undo.push(g.getImageData(0, 0, 256, 256)); if (undo.length > 25) undo.shift(); };
    const sync = () => { const p = paintCanvas.getContext('2d'); p.clearRect(0, 0, 256, 256); p.drawImage(cv, 0, 0); paintChanged(); };
    const save = () => { sync(); const blank = !g.getImageData(0, 0, 256, 256).data.some((v, i) => i % 4 === 3 && v > 0); onSave(blank ? '' : cv.toDataURL('image/png')); };
    const mirrorX = x => x < 128 ? 128 - x : 384 - x; // mirror inside its own half (left-right of the body)
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 256 / r.width, (e.clientY - r.top) * 256 / r.height]; };
    const line = (a, b) => { g.globalCompositeOperation = tool === 'radierer' ? 'destination-out' : 'source-over'; g.strokeStyle = col(); g.lineWidth = sz(); g.lineCap = g.lineJoin = 'round';
      g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); if (mirror) { g.beginPath(); g.moveTo(mirrorX(a[0]), a[1]); g.lineTo(mirrorX(b[0]), b[1]); g.stroke(); } g.globalCompositeOperation = 'source-over'; };
    const put = ([x, y]) => { g.textAlign = 'center'; g.textBaseline = 'middle';
      const draw = px => { if (tool === 'stempel') { g.font = `${sz() * 2 + 10}px sans-serif`; g.fillText(stamp, px, y); } else { const t = root.querySelector('#pText').value; if (!t) return; g.fillStyle = col(); g.font = `800 ${sz() + 8}px sans-serif`; g.fillText(t, px, y); } };
      draw(x); if (mirror && tool === 'stempel') draw(mirrorX(x)); };
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); push(); const p = pos(e); if (tool === 'stempel' || tool === 'text') { put(p); sync(); save(); return; } down = true; last = p; line(p, [p[0] + .01, p[1]]); sync(); };
    cv.onpointermove = e => { if (!down) return; const p = pos(e); line(last, p); last = p; sync(); };
    cv.onpointerup = cv.onpointercancel = () => { if (!down) return; down = false; save(); };
    root.querySelector('#pSz').oninput = e => root.querySelector('#pSzL').textContent = e.target.value;
    root.querySelectorAll('[data-tool]').forEach(b => b.onclick = () => { tool = b.dataset.tool; root.querySelectorAll('[data-tool]').forEach(x => x.classList.toggle('on', x === b));
      root.querySelector('#pStamps').style.display = tool === 'stempel' ? '' : 'none'; root.querySelector('#pTextRow').style.display = tool === 'text' ? '' : 'none'; });
    root.querySelectorAll('[data-stamp]').forEach(b => b.onclick = () => { stamp = b.dataset.stamp; root.querySelectorAll('[data-stamp]').forEach(x => x.classList.toggle('on', x === b)); });
    root.querySelector('#pMirror').onclick = e => { mirror = !mirror; e.target.textContent = mirror ? '🪞 Spiegeln an' : '🪞 Spiegeln aus'; e.target.classList.toggle('on', mirror); };
    root.querySelector('#pFill').onclick = () => { push(); g.fillStyle = col(); g.fillRect(0, 0, 256, 256); save(); };
    root.querySelector('#pUndo').onclick = () => { const d = undo.pop(); if (d) { g.putImageData(d, 0, 0); save(); } };
    root.querySelector('#pClear').onclick = () => { push(); g.clearRect(0, 0, 256, 256); save(); };
  };
  return { html, bind };
}
