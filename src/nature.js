import {barren193} from './caldera193.js';
import {vegetation} from './climate15.js';
import {reserved} from './mountain.js';
import * as THREE from 'three';
import {barren} from './map14.js';
import {earth,snowline} from './geo13.js';
import { R as ISL, height, isWater, inIsland, riverDist } from './terrain.js';

export const wind = { uFeet:{value:new THREE.Vector2()}, uTime: { value: 0 }, uStrength: { value: 1 } };

// sway any material in the wind: displacement grows with height above the object's base
export function swayMaterial(mat, amount = 0.06, from = 0.9) {
  if (mat.userData.sway) return;
  mat.userData.sway = true;
  mat.onBeforeCompile = sh => {
    sh.uniforms.uTime = wind.uTime; sh.uniforms.uStrength = wind.uStrength;
    sh.vertexShader = 'uniform vec2 uFeet; uniform float uTime; uniform float uStrength;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      {
        #ifdef USE_INSTANCING
        vec3 wp=instanceMatrix[3].xyz;
        #else
        vec3 wp=modelMatrix[3].xyz;
        #endif
        float k = max(transformed.y - ${from.toFixed(2)}, 0.0);
        float s = sin(uTime * 1.3 + wp.x * 0.21 + wp.z * 0.17) + 0.4 * sin(uTime * 3.1 + wp.x * 0.7 + transformed.y);
        transformed.x += s * k * ${amount.toFixed(3)} * uStrength; transformed.z += cos(uTime * 1.1 + wp.z * 0.2) * k * ${(amount * 0.6).toFixed(3)} * uStrength; }`);
  };
  mat.needsUpdate = true;
}

// instanced grass tufts and flowers with wind
export function buildGrass(scene) {
  const blade = new THREE.BufferGeometry();
  const P = [], C = [];
  const dark = new THREE.Color('#6f9a42'), light = new THREE.Color('#b3d96f');
  for (let b = 0; b < 5; b++) {
    const a = b / 5 * Math.PI * 2 + Math.random(), r = 0.06, h = 0.13 + Math.random() * 0.12, lean = 0.07;
    const x = Math.cos(a) * r, z = Math.sin(a) * r, tx = x + Math.cos(a) * lean, tz = z + Math.sin(a) * lean, w = 0.03;
    P.push(x - w * Math.sin(a), 0, z + w * Math.cos(a), x + w * Math.sin(a), 0, z - w * Math.cos(a), tx, h, tz);
    C.push(dark.r, dark.g, dark.b, dark.r, dark.g, dark.b, light.r, light.g, light.b);
  }
  blade.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  blade.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  blade.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9 });
  const windVertex = sh => {
    sh.uniforms.uFeet=wind.uFeet;
    sh.uniforms.uTime = wind.uTime; sh.uniforms.uStrength = wind.uStrength;
    sh.vertexShader = 'uniform vec2 uFeet; uniform float uTime; uniform float uStrength;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec2 ip = instanceMatrix[3].xz; float k = transformed.y * 2.5;
        vec2 away=ip-uFeet;float hit=1.-smoothstep(.08,.76,length(away));
        transformed.y*=1.-.74*hit;transformed.xz+=away*hit*k*.58;
        transformed.x += (sin(uTime * 2.2 + ip.x * 0.45 + ip.y * 0.3) * 0.07 + sin(uTime * 5.0 + ip.x * 2.0) * 0.015) * k * uStrength;
        transformed.z += cos(uTime * 1.7 + ip.y * 0.4) * 0.04 * k * uStrength; }`);
  };
  mat.onBeforeCompile = sh => { windVertex(sh);
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;'); };
  // normals point up for soft lighting
  const nrm = blade.attributes.normal; for (let i = 0; i < nrm.count; i++) nrm.setXYZ(i, 0, 1, 0);
  // grass in chunks of 16 m: only chunks in front of the camera and within the view distance get drawn
  const COUNT = 56000, CH = 16, chunks = new Map(), tiles = new Map(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  let n = 0;
  for (let i = 0; i < COUNT * 3 && n < COUNT; i++) {
    const radius=n<46000?126:ISL, x = (Math.random() * 2 - 1) * radius, z = (Math.random() * 2 - 1) * radius, hy = height(x, z);
    if (barren193(x,z)||!vegetation(x,z,false)||barren(x,z)||(z< -46&&x>26&&x<86)||Math.hypot(x-37,z-84)<14||reserved(x,z) || !inIsland(x, z) || hy < 0.45 || hy > (earth.origin?snowline(earth.origin[0])-700:3.6) || isWater(x, z) || riverDist(x, z) < 3.4) continue;
    const slope = Math.abs(height(x + 0.5, z) - hy) + Math.abs(height(x, z + 0.5) - hy); if (slope > 0.35) continue;
    if (Math.hypot(x + 2.5, z - 2.5) < 2.2) continue;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.random() * 6.28); const sc = 0.7 + Math.random() * 0.9;
    m.compose(p.set(x, hy - 0.02, z), q, s.set(sc, sc * (0.8 + Math.random() * 0.6), sc));
    const ck = Math.floor(x / CH) + ',' + Math.floor(z / CH); if (!chunks.has(ck)) chunks.set(ck, { mats: [], cx: (Math.floor(x / CH) + 0.5) * CH, cz: (Math.floor(z / CH) + 0.5) * CH });
    const c = chunks.get(ck); c.mats.push(m.clone());
    const key = Math.floor(x) + ',' + Math.floor(z); if (!tiles.has(key)) tiles.set(key, []); tiles.get(key).push([ck, c.mats.length - 1]); n++;
  }
  for (const c of chunks.values()) {
    const g = new THREE.InstancedMesh(blade, mat, c.mats.length); c.mats.forEach((mm, i) => g.setMatrixAt(i, mm)); g.receiveShadow = true;
    g.computeBoundingSphere(); c.mesh = g; c.total = c.mats.length; c.mats = null; scene.add(g);
  }
  // flowers
  const fGeo = new THREE.IcosahedronGeometry(0.05, 0); const stem = new THREE.CylinderGeometry(0.008, 0.008, 0.25, 3); stem.translate(0, 0.125, 0);
  fGeo.translate(0, 0.27, 0);
  const fMat = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.6 });
  const sMat = new THREE.MeshStandardMaterial({ color: '#4f7a33' });
  [sMat, fMat].forEach(mm => mm.onBeforeCompile = windVertex);
  const FC = 5000, flowers = new THREE.InstancedMesh(fGeo, fMat, FC), stems = new THREE.InstancedMesh(stem, sMat, FC);
  const palette = ['#F2D04B', '#FFFFFF', '#B07CE8', '#F27B9B', '#F28C38'].map(c => new THREE.Color(c));
  const flowerSpots = [];
  let f = 0;
  for (let i = 0; i < FC * 6 && f < FC; i++) {
    const cx = (Math.random() * 2 - 1) * 34, cz = (Math.random() * 2 - 1) * 34;           // clustered meadows
    for (let k = 0; k < 12 && f < FC; k++) {
      const x = cx + (Math.random() - 0.5) * 4, z = cz + (Math.random() - 0.5) * 4, hy = height(x, z);
      if (barren193(x,z)||!vegetation(x,z,false)||barren(x,z)||(z< -46&&x>26&&x<86)||Math.hypot(x-37,z-84)<14||reserved(x,z) || !inIsland(x, z) || hy < 0.5 || hy > 3.2 || riverDist(x, z) < 3.5) continue;
      m.compose(p.set(x, hy, z), q.identity(), s.setScalar(0.8 + Math.random() * 0.6));
      flowers.setMatrixAt(f, m); stems.setMatrixAt(f, m); flowers.setColorAt(f, palette[Math.floor(Math.random() * palette.length)]);
      const key = Math.floor(x) + ',' + Math.floor(z); if (!tiles.has(key)) tiles.set(key, []); tiles.get(key).push(-1 - f);
      if (k === 0) flowerSpots.push(new THREE.Vector3(x, hy, z)); f++;
    }
  }
  flowers.count = stems.count = f; scene.add(flowers, stems);
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  return {
    flowerSpots,
    clearTile(x, z) {          // hide grass/flowers under a building
      const list = tiles.get(x + ',' + z); if (!list) return;
      for (const i of list) { if (Array.isArray(i)) { const c = chunks.get(i[0]); c.mesh.setMatrixAt(i[1], zero); c.mesh.instanceMatrix.needsUpdate = true; } else { flowers.setMatrixAt(-1 - i, zero); stems.setMatrixAt(-1 - i, zero); } }
      flowers.instanceMatrix.needsUpdate = stems.instanceMatrix.needsUpdate = true;
    },
    grassMat: mat,
    // density 0..1 and view distance for grass
    setDensity(d) { for (const c of chunks.values()) c.mesh.count = Math.floor(c.total * d); },
    cull(cam, dist, hide) { for (const c of chunks.values()) c.mesh.visible = !hide && Math.hypot(c.cx - cam.x, c.cz - cam.z) < dist; flowers.visible = stems.visible = !hide; },
  };
}
