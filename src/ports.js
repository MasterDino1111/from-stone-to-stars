import * as THREE from 'three';
import { BUILDINGS, ITEMS, DIRS, NODE_NAME } from './data.js';
import { height } from './terrain.js';

// Shows where a building takes things in (blue arrows) and where its products come out (orange arrow),
// plus the working radius of mines, engines and water wheels. Used for the build ghost and the building you look at.
const arrowGeo = (() => {
  const s = new THREE.Shape(); s.moveTo(-0.32, -0.12); s.lineTo(0.05, -0.12); s.lineTo(0.05, -0.26); s.lineTo(0.38, 0); s.lineTo(0.05, 0.26); s.lineTo(0.05, 0.12); s.lineTo(-0.32, 0.12); s.closePath();
  return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2);
})();
const OUT = new THREE.MeshBasicMaterial({ color: '#ff9a3c', transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false });
const IN = new THREE.MeshBasicMaterial({ color: '#4fc3ff', transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false });
const RING = new THREE.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });

function label(text, color) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 80; const g = c.getContext('2d');
  g.font = '700 34px Nunito, sans-serif'; const w = Math.min(500, g.measureText(text).width + 36);
  g.fillStyle = 'rgba(14,18,26,.85)'; g.beginPath(); g.roundRect((512 - w) / 2, 10, w, 60, 18); g.fill();
  g.strokeStyle = color; g.lineWidth = 4; g.stroke();
  g.fillStyle = '#F5F1E8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 41);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true }));
  sp.scale.set(2.4, 0.375, 1); sp.renderOrder = 12; return sp;
}
const names = obj => Object.keys(obj).map(k => ITEMS[k].name).join(' + ');

export class Ports {
  constructor(scene, world) { this.scene = scene; this.world = world; this.g = new THREE.Group(); scene.add(this.g); this.key = ''; }
  clear() { this.g.traverse(o => { if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } }); this.g.clear(); this.key = ''; }
  arrow(x, z, dir, mat, y) {
    const m = new THREE.Mesh(arrowGeo, mat); m.position.set(x, y ?? Math.max(0, this.world.ground(x, z)) + 0.06, z);
    m.rotation.y = -Math.atan2(dir[1], dir[0]); m.renderOrder = 6; this.g.add(m); return m;
  }
  show(type, x, z, rot, b = null) {
    const key = `${b?.recipe},${type},${x},${z},${rot},${b?.out?.length || 0}`; if (key === this.key) return; this.clear(); this.key = key;
    const d = b?.def||BUILDINGS[type]; if (!d) return;
    const s = d.size, cx = x + s / 2, cz = z + s / 2, [dx, dz] = DIRS[rot];
    const top = (px, pz) => Math.max(0, this.world.ground(px, pz)) + 0.06;
    if (d.kind === 'belt' || d.kind === 'inserter') {
      const span=(d.reachTiles||1)-.25;this.arrow(cx-dx*span,cz-dz*span,[dx,dz],IN);if(!d.turn)this.arrow(cx+dx*span,cz+dz*span,[dx,dz],OUT);
      if(d.turn||d.cross)this.arrow(cx-dz*span,cz+dx*span,[-dz,dx],OUT);
      if(type==='filter'||type==='weiche')this.arrow(cx-dz*.75,cz+dx*.75,[-dz,dx],OUT);
      if (d.kind === 'inserter') { const l = label(d.reachTiles?'2 Felder hinten → 2 Felder vorne':'Hinten aufnehmen → vorne ablegen', '#ff9a3c'); l.position.set(cx, top(cx, cz) + 1.6, cz); this.g.add(l); }
      return;
    }
    // output: the tile the building hands its products to
    if (d.makes||d.reserve||d.bot||type==='zielbahnhof'||type==='logik') {
      const [ox, oz] = this.world.outTile({ def: d, x, z, rot });
      const px = ox + 0.5, pz = oz + 0.5;
      this.arrow(px - dx * 0.15, pz - dz * 0.15, [dx, dz], OUT);
      const l = label(d.makes?`raus: ${ITEMS[d.makes].name}`:type==='logik'?'Schalten':type==='zielbahnhof'?'Fracht':d.bot?'Fundstücke':'Überschuss', '#ff9a3c'); l.position.set(px + dx * 0.3, top(px, pz) + 0.75, pz + dz * 0.3); this.g.add(l);
    }
    // inputs: belts or grabber arms pointing into any side
    if (d.input || d.kind === 'storage') {
      const sides = [[1, 0], [0, 1], [-1, 0], [0, -1]];
      sides.forEach(([sx, sz], i) => {
        const px = cx + sx * (s / 2 + 0.45), pz = cz + sz * (s / 2 + 0.45);
        if ((d.makes||d.reserve||d.bot||type==='zielbahnhof'||type==='logik') && i === rot) return;          // that side is the exit
        this.arrow(px, pz, [-sx, -sz], IN);
      });
      const txt = d.kind === 'storage' ? 'rein: alles, von jeder Seite' : `rein: ${names(d.input)}`;
      const back = (rot + 2) % 4, [bx, bz] = sides[back];
      const l = label(txt, '#4fc3ff'); l.position.set(cx + bx * (s / 2 + 0.6), top(cx, cz) + 0.9, cz + bz * (s / 2 + 0.6)); this.g.add(l);
    }
    // working radius
    const r = d.radius || (type === 'wasserrad' ? BUILDINGS.wasserrad.radius : 0);
    if (r) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.08, r + 0.08, 64).rotateX(-Math.PI / 2), RING);
      ring.position.set(cx, top(cx, cz) + 0.3, cz); ring.renderOrder = 5; this.g.add(ring);
      if (d.near) { const l = label(`braucht ${NODE_NAME[d.near]} im Kreis`, '#ffe27a'); l.position.set(cx, top(cx, cz) + 2.2, cz); this.g.add(l); }
    }
  }
  update(t) { this.g.children.forEach(o => { if (o.isMesh && o.geometry === arrowGeo) o.material.opacity = 0.65 + Math.sin(t * 5) * 0.3; }); }
}

// a small wooden chute on the exit side of every machine, so you can see where things come out
export function addChute(b, world) {
  if (!b.def.makes || b.def.size < 2) return;
  const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: '#8a5a34', roughness: 0.9, flatShading: true });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.34), wood); base.position.set(0, 0.32, 0); base.rotation.z = -0.35; g.add(base);
  for (const z of [-0.16, 0.16]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.03), wood); w.position.set(0, 0.37, z); w.rotation.z = -0.35; g.add(w); }
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.14), new THREE.MeshStandardMaterial({ color: ITEMS[b.def.makes].color, roughness: 0.6 })); sign.position.set(-0.15, 0.55, 0); g.add(sign);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  // place it on the edge between the building and its real output tile (computed by the simulation)
  const s = b.def.size, [ox, oz] = world.outTile(b), [dx, dz] = DIRS[b.rot];
  const wp = new THREE.Vector3(ox + 0.5 - dx * 0.55, b.obj.position.y, oz + 0.5 - dz * 0.55);
  b.obj.updateMatrixWorld(true);
  const wq = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -Math.atan2(dz, dx), 0));
  g.position.copy(b.obj.worldToLocal(wp));
  g.quaternion.copy(b.obj.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(wq));
  g.scale.setScalar(1 / b.def.scale);
  b.obj.add(g);
}
