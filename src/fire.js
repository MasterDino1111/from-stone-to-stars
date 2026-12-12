import * as THREE from 'three';

// Living fire: camera-facing flame sheets driven by scrolling noise, plus a glowing ember bed.
const NOISE = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * vn(p); p = p * 2.03 + 1.7; a *= 0.5; } return v; }`;

const flameMat = (seed, core) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
  blending: core ? THREE.AdditiveBlending : THREE.NormalBlending,
  uniforms: { uTime: { value: 0 }, uSeed: { value: seed }, uPower: { value: 1 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `varying vec2 vUv; uniform float uTime, uSeed, uPower; ${NOISE}
    void main(){
      vec2 uv = vUv; float t = uTime;
      float x = (uv.x - 0.5) * 2.0;
      float n1 = fbm(vec2(x * 1.6 + uSeed, uv.y * 2.4 - t * 2.2));
      float n2 = fbm(vec2(x * 3.5 - uSeed * 2.0, uv.y * 4.5 - t * 3.6));
      float bend = (n1 - 0.5) * 0.9 * uv.y + sin(t * 1.7 + uSeed) * 0.08 * uv.y;   // tongues lick sideways
      float w = mix(0.95, 0.05, pow(uv.y, 0.8));                                     // teardrop: wide base, thin tip
      float d = abs(x + bend) / w;
      float body = 1.0 - smoothstep(0.35, 1.0, d);
      float top = 1.0 - smoothstep(0.25, 0.95, uv.y * ${core ? '1.5' : '1.0'} + (n2 - 0.5) * 0.7 - (n1 - 0.5) * 0.3);
      float f = body * top * smoothstep(0.0, 0.12, uv.y) * uPower;
      f = clamp(f * (0.75 + n2 * 0.6), 0.0, 1.0);
      vec3 deep = vec3(0.55, 0.06, 0.01), orange = vec3(1.0, 0.38, 0.04), yellow = vec3(1.0, 0.78, 0.28), white = vec3(1.0, 0.95, 0.8);
      vec3 col = mix(deep, orange, smoothstep(0.05, 0.35, f));
      col = mix(col, yellow, smoothstep(0.4, 0.7, f));
      col = mix(col, white, smoothstep(0.75, 0.95, f));
      ${core ? 'gl_FragColor = vec4(col * f * 1.4, 1.0);' : 'gl_FragColor = vec4(col * 1.25, smoothstep(0.03, 0.3, f) * 0.95);'}
    }`,
});

const emberMat = (seed) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending,
  uniforms: { uTime: { value: 0 }, uSeed: { value: seed }, uPower: { value: 1 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `varying vec2 vUv; uniform float uTime, uSeed, uPower; ${NOISE}
    void main(){ vec2 p = vUv - 0.5; float r = length(p) * 2.0; if (r > 1.0) discard;
      float n = fbm(p * 9.0 + uSeed + vec2(uTime * 0.15, -uTime * 0.1));
      float pulse = 0.6 + 0.4 * sin(uTime * 2.0 + n * 12.0);
      float g = smoothstep(0.45, 0.85, n) * pulse * (1.0 - smoothstep(0.4, 1.0, r)) * uPower;
      gl_FragColor = vec4(vec3(1.0, 0.35, 0.05) * g * 1.6 + vec3(1.0, 0.8, 0.4) * pow(g, 3.0), 1.0); }`,
});

export class Fire {
  // size: flame height in metres
  constructor(parent, x, y, z, size = 0.9, ember = 0.5) {
    this.group = new THREE.Group(); this.group.position.set(x, y, z); parent.add(this.group);
    this.sheets = []; this.power = 1; this.target = 1; this.flick = 1;
    const geo = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
    const layers = [[0, 0, 0.95, 1, false], [0.12, 0.05, 0.6, 0.7, false], [-0.1, -0.06, 0.55, 0.65, false], [0, 0.02, 0.5, 0.75, true]];
    layers.forEach(([ox, oz, w, h, core], i) => {
      const m = new THREE.Mesh(geo, flameMat(i * 3.7 + Math.random() * 10, core));
      m.position.set(ox * size, 0, oz * size); m.scale.set(w * size * 0.9, h * size, 1); m.renderOrder = 4 + (core ? 1 : 0); m.frustumCulled = false;
      this.group.add(m); this.sheets.push(m);
    });
    if (ember) { const e = new THREE.Mesh(new THREE.PlaneGeometry(ember * 2, ember * 2).rotateX(-Math.PI / 2), emberMat(Math.random() * 10));
      e.position.y = 0.02; e.renderOrder = 3; this.group.add(e); this.ember = e; }
  }
  setPower(p) { this.target = p; }
  update(dt, t, camera) {
    this.power += (this.target - this.power) * Math.min(1, dt * 1.5);
    this.flick = 0.85 + Math.sin(t * 9.1) * 0.06 + Math.sin(t * 23.7) * 0.05 + Math.random() * 0.06;
    const cam = camera.position, gp = this.group.getWorldPosition(new THREE.Vector3());
    const yaw = Math.atan2(cam.x - gp.x, cam.z - gp.z), pq = this.group.parent ? new THREE.Euler().setFromQuaternion(this.group.parent.getWorldQuaternion(new THREE.Quaternion()), 'YXZ').y : 0;
    this.group.visible = this.power > 0.01;
    for (const s of this.sheets) { s.rotation.y = yaw - pq - this.group.rotation.y; s.material.uniforms.uTime.value = t; s.material.uniforms.uPower.value = this.power * (0.92 + this.flick * 0.1); }
    if (this.ember) { this.ember.material.uniforms.uTime.value = t; this.ember.material.uniforms.uPower.value = Math.max(0.35, this.power); }
  }
  dispose() { this.group.parent?.remove(this.group); this.group.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); }
}
