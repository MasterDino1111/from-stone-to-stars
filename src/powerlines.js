import * as THREE from 'three';
// Cables between linked power poles (and from a pole to the source that feeds it), sagging a little.
const mat = new THREE.MeshStandardMaterial({ color: '#2a2622', roughness: .6 });
export class PowerLines {
  constructor(scene) { this.scene = scene; this.group = new THREE.Group(); scene.add(this.group); this.sig = ''; this.t = 0; }
  anchor(b) {
    const s = b.def.size, cx = b.x + s / 2, cz = b.z + s / 2;
    if (b.type === 'holzmast') return new THREE.Vector3(cx, b.y + 2.78, cz);
    if (b.topY === undefined) { const box = new THREE.Box3().setFromObject(b.obj); b.topY = isFinite(box.max.y) ? box.max.y - b.y : 1.5; }
    return new THREE.Vector3(cx, b.y + Math.max(.8, b.topY * (b.type === 'strommast' ? .92 : .6)), cz);
  }
  update(dt, world) {
    this.t -= dt; if (this.t > 0) return; this.t = .5;
    const { parent } = world.net(); let sig = '';
    for (const [m, p] of parent) sig += m.id + '>' + p.id + ';';
    if (sig === this.sig) return; this.sig = sig;
    for (const c of [...this.group.children]) { this.group.remove(c); c.geometry.dispose(); }
    for (const [m, p] of parent) {
      const a = this.anchor(m), b = this.anchor(p), L = a.distanceTo(b), sag = .18 + L * .035, pts = [];
      for (let i = 0; i <= 14; i++) { const t = i / 14, v = a.clone().lerp(b, t); v.y -= sag * 4 * t * (1 - t); pts.push(v); }
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, .028, 5, false), mat); tube.castShadow = true; this.group.add(tube);
    }
  }
}
