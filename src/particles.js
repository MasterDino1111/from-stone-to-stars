import * as THREE from 'three';

// Pooled point particles. One system with normal blending (smoke, dust, chips, splash, leaves), one additive (sparks, fireflies).
class System {
  constructor(scene, max, additive) {
    this.max = max; this.n = 0;
    this.p = []; for (let i = 0; i < max; i++) this.p.push({ life: 0 });
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(max * 3); this.col = new Float32Array(max * 4); this.size = new Float32Array(max);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('aColor', new THREE.BufferAttribute(this.col, 4));
    g.setAttribute('aSize', new THREE.BufferAttribute(this.size, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: { uScale: { value: 400 } },
      vertexShader: `attribute vec4 aColor; attribute float aSize; uniform float uScale; varying vec4 vC;
        void main(){ vC = aColor; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = aSize * uScale / -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec4 vC; void main(){ vec2 d = gl_PointCoord - 0.5; float r = length(d); if (r > 0.5) discard;
        float a = smoothstep(0.5, 0.15, r); gl_FragColor = vec4(vC.rgb, vC.a * a); }`,
    });
    this.points = new THREE.Points(g, mat); this.points.frustumCulled = false; this.points.renderOrder = 3; scene.add(this.points);
    this.geo = g;
  }
  spawn(o) {
    if (Particles.scale < 1 && Math.random() > Particles.scale) return;
    this.cur = ((this.cur || 0) + 1) % this.max; const q = this.p[this.cur];
    Object.assign(q, { x: o.x, y: o.y, z: o.z, vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0, life: o.life || 1, max: o.life || 1,
      size: o.size || 0.2, grow: o.grow || 0, g: o.g ?? 0, drag: o.drag ?? 0.5, r: o.r, gg: o.gg, b: o.b, a: o.a ?? 1, fade: o.fade ?? 1, ground: o.ground });
  }
  update(dt, groundFn) {
    let k = 0;
    for (const q of this.p) {
      if (q.life <= 0) continue;
      q.life -= dt; q.vy -= q.g * dt; const d = Math.exp(-q.drag * dt); q.vx *= d; q.vy *= d; q.vz *= d;
      q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.size += q.grow * dt;
      if (q.ground && groundFn) { const gy = groundFn(q.x, q.z); if (q.y < gy) { q.y = gy; q.vy *= -0.3; q.vx *= 0.6; q.vz *= 0.6; } }
      const t = q.life / q.max, a = q.a * (q.fade ? Math.min(1, t * 2) : 1) * Math.min(1, (1 - t) * 8 + 0.2);
      this.pos[k * 3] = q.x; this.pos[k * 3 + 1] = q.y; this.pos[k * 3 + 2] = q.z;
      this.col[k * 4] = q.r; this.col[k * 4 + 1] = q.gg; this.col[k * 4 + 2] = q.b; this.col[k * 4 + 3] = a; this.size[k] = q.size; k++;
    }
    this.geo.setDrawRange(0, k);
    for (const n of ['position', 'aColor', 'aSize']) this.geo.attributes[n].needsUpdate = true;
  }
}

const rgb = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
export class Particles {
  static scale = 1;
  set scale(v) { Particles.scale = v; }
  constructor(scene) { this.soft = new System(scene, 2500, false); this.glow = new System(scene, 800, true); }
  update(dt, groundFn) { this.soft.update(dt, groundFn); this.glow.update(dt, groundFn); }
  emit(sys, n, base, fn) { for (let i = 0; i < n; i++) this[sys].spawn(Object.assign({}, base, fn ? fn(i) : {})); }
  smoke(x, y, z, dark = 0.6, n = 1) {
    const c = rgb('#8f8a86').map(v => v * (0.6 + dark * 0.5));
    this.emit('soft', n, {}, () => ({ x: x + (Math.random() - 0.5) * 0.2, y, z: z + (Math.random() - 0.5) * 0.2, vx: 0.15 + Math.random() * 0.2, vy: 0.6 + Math.random() * 0.4, vz: (Math.random() - 0.5) * 0.2,
      life: 3 + Math.random() * 2, size: 0.3, grow: 0.45, drag: 0.3, r: c[0], gg: c[1], b: c[2], a: 0.45 }));
  }
  sparks(x, y, z, n = 1) { this.emit('glow', n, {}, () => ({ x, y, z, vx: (Math.random() - 0.5) * 0.8, vy: 1 + Math.random() * 1.5, vz: (Math.random() - 0.5) * 0.8,
    life: 0.8 + Math.random() * 0.8, size: 0.06, g: 0.5, drag: 0.8, r: 1, gg: 0.55 + Math.random() * 0.3, b: 0.15, a: 1 })); }
  chips(x, y, z, color = '#C99560', n = 8) { const c = rgb(color); this.emit('soft', n, {}, () => ({ x, y, z, vx: (Math.random() - 0.5) * 3, vy: 1.5 + Math.random() * 2, vz: (Math.random() - 0.5) * 3,
    life: 1.2, size: 0.07 + Math.random() * 0.05, g: 9, drag: 0.6, r: c[0], gg: c[1], b: c[2], a: 1, fade: 1, ground: true })); }
  dust(x, y, z, n = 14, color = '#b9a98c') { const c = rgb(color); this.emit('soft', n, {}, () => { const a = Math.random() * 6.28, s = 0.8 + Math.random() * 1.5;
    return { x, y: y + 0.1, z, vx: Math.cos(a) * s, vy: 0.3 + Math.random() * 0.5, vz: Math.sin(a) * s, life: 1.3 + Math.random(), size: 0.25, grow: 0.5, drag: 2, r: c[0], gg: c[1], b: c[2], a: 0.5 }; }); }
  splash(x, z, n = 16, power = 1) { this.emit('soft', n, {}, () => { const a = Math.random() * 6.28, s = Math.random() * 1.2 * power;
    return { x, y: 0.05, z, vx: Math.cos(a) * s, vy: (2 + Math.random() * 2) * power, vz: Math.sin(a) * s, life: 0.9, size: 0.08, g: 9.8, drag: 0.3, r: 0.85, gg: 0.95, b: 1, a: 0.8 }; }); }
  leaves(x, y, z, n = 6, color = '#86B957') { const c = rgb(color); this.emit('soft', n, {}, () => ({ x: x + (Math.random() - 0.5) * 2, y: y + Math.random(), z: z + (Math.random() - 0.5) * 2,
    vx: 0.4 + Math.random() * 0.5, vy: -0.3, vz: (Math.random() - 0.5) * 0.6, life: 3 + Math.random() * 2, size: 0.09, g: 0.25, drag: 1.2, r: c[0], gg: c[1], b: c[2], a: 1, ground: true })); }
  firefly(x, y, z) { this.glow.spawn({ x, y, z, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.2, vz: (Math.random() - 0.5) * 0.4, life: 2 + Math.random() * 2,
    size: 0.09, drag: 0.1, r: 0.8, gg: 1, b: 0.35, a: 1 }); }
}
