import * as THREE from 'three';
// Floating repair signs over broken buildings: a red wrench when it is broken,
// an orange hammer with a progress bar while a villager is fixing it.
function badge(icon, bg) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(66, 68, 54, 0, 7); g.fill();
  g.fillStyle = bg; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.fill();
  g.lineWidth = 8; g.strokeStyle = '#fff'; g.stroke();
  g.font = '64px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(icon, 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const spriteMat = map => new THREE.SpriteMaterial({ map, depthTest: false, transparent: true });

export class RepairSigns {
  constructor(scene) {
    this.scene = scene; this.signs = new Map();
    this.tex = { broken: badge('🔧', '#d9413a'), fix: badge('🔨', '#e8962a') };
    const bar = (c, o) => new THREE.SpriteMaterial({ color: c, depthTest: false, transparent: true, opacity: o });
    this.barBg = bar('#1d1d1d', .7); this.barFg = bar('#7de35a', 1);
  }
  top(b) {
    if (b.topY === undefined) { const box = new THREE.Box3().setFromObject(b.obj); b.topY = isFinite(box.max.y) ? box.max.y - b.y : 1.5; }
    return b.topY;
  }
  update(world, time, camPos) {
    const seen = new Set();
    for (const b of world.buildings) {
      if (!b.broken) continue; seen.add(b.id);
      let s = this.signs.get(b.id);
      if (!s) {
        const icon = new THREE.Sprite(spriteMat(this.tex.broken)); icon.renderOrder = 999;
        const bg = new THREE.Sprite(this.barBg), fg = new THREE.Sprite(this.barFg); bg.renderOrder = 999; fg.renderOrder = 1000;
        const g = new THREE.Group(); g.add(icon, bg, fg); this.scene.add(g); s = { g, icon, bg, fg }; this.signs.set(b.id, s);
      }
      const half = b.def.size / 2, fixing = !!b.fixer, dist = camPos.distanceTo(s.g.position);
      s.g.visible = dist < 70;
      s.g.position.set(b.x + half, b.y + this.top(b) + .7 + Math.sin(time * 2.4 + b.id) * .12, b.z + half);
      s.icon.material.map = fixing ? this.tex.fix : this.tex.broken;
      const k = Math.max(.75, Math.min(2.2, dist / 9)) * (fixing ? 1 : 1 + Math.max(0, Math.sin(time * 5)) * .12);
      s.icon.scale.setScalar(.85 * k);
      s.bg.visible = s.fg.visible = fixing;
      if (fixing) {
        const p = Math.max(0, Math.min(1, b.fixProg || 0)), w = .9 * k;
        // offsets via sprite centers so the bar stays under the icon from every side
        const bh = .16 * k, fh = .1 * k, D = .62 * k, pp = Math.max(.02, p);
        s.bg.scale.set(w + .06 * k, bh, 1); s.bg.center.set(.5, .5 + D / bh);
        s.fg.scale.set(w * pp, fh, 1); s.fg.center.set(1 / (2 * pp) * (w / (w)), .5 + D / fh);
      }
    }
    for (const [id, s] of this.signs) if (!seen.has(id)) { this.scene.remove(s.g); s.icon.material.dispose(); this.signs.delete(id); }
  }
}
