import {cell,relief} from './mountain.js';
import * as THREE from 'three';
import { grain } from './visuals.js';

export const R = 126;          // island radius in tiles (meters)
export const N = 264;          // grid is N x N tiles, centred on 0
const HALF = N / 2;

// deterministic value noise
function hash(x, z) { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function riverDist(x, z) {
  const cx = -13 + 5 * Math.sin(z / 9) + 2 * Math.sin(z / 4.3);
  return Math.abs(x - cx);
}

// height in meters at world (x, z). Water surface is at y = 0.
export function legacyHeight(x, z, R=82) {
  const r = Math.hypot(x, z * 1.08);
  let h = 1.2 - Math.pow(Math.max(0, r - R * 0.72) / (R * 0.28), 2) * 2.4;
  h += (vnoise(x / 9, z / 9) - 0.5) * 0.9 + (vnoise(x / 3.5, z / 3.5) - 0.5) * 0.25;
  h += 4.2 * Math.exp(-((x - 15) ** 2 + (z + 11) ** 2) / 140);          // ore hill
  h += 2.0 * Math.exp(-((x + 2) ** 2 + (z - 24) ** 2) / 90);            // small hill
  h += 6.5 * Math.exp(-((x + 32) ** 2 + (z + 30) ** 2) / 160);          // tin mountain in the north-west
  h += 3.0 * Math.exp(-((x - 34) ** 2 + (z - 26) ** 2) / 120);          // eastern highlands
  h += (vnoise(x / 18 + 40, z / 18) - 0.5) * 1.2;                        // broad rolling land
  h += 10 * Math.exp(-(x ** 2 + (z + 64) ** 2) / 260);                     // snowy peak in the far north
  h += 4 * Math.exp(-((x - 60) ** 2 + (z + 30) ** 2) / 200);               // north-east hills
  h -= 3.4 * Math.exp(-((x + 50) ** 2 + (z - 44) ** 2) / 140);             // lake in the south-west
  const rd = riverDist(x, z);
  if (r < R * 0.98) {
    const k = Math.max(0, 1 - rd / 3.2);
    h = h * (1 - k) + (-0.55) * k;
  }
  return h;
}

// v1.0 terraforming: per-metre height offsets (dig and fill), added on top of the generated terrain
export const DIGW = N + 1, DIG = new Float32Array(DIGW * DIGW), digState = { on: false };
export function digAt(x, z) {
  const fx = x + HALF, fz = z + HALF, ix = Math.floor(fx), iz = Math.floor(fz);
  if (ix < 0 || iz < 0 || ix >= N || iz >= N) return 0;
  const tx = fx - ix, tz = fz - iz, o = iz * DIGW + ix, a = DIG[o], b = DIG[o + 1], c = DIG[o + DIGW], d = DIG[o + DIGW + 1];
  return a + (b - a) * tx + (c - a) * tz + (a - b - c + d) * tx * tz;
}
export function height(x, z) { return digState.on ? height0(x, z) + digAt(x, z) : height0(x, z); }
export const HALF_N = HALF;
export function height0(x,z){
 let h=baseHeight(x,z);
 // Keep the resource seed independent of the newer terrain features.
 if(z>64&&z<104&&x>17&&x<57){
   const r=Math.hypot(x-37,z-84);
   if(r<19)h=h*Math.min(1,Math.max(0,(r-7)/12))+Math.max(0,Math.min(8.2,9.1-(r-3)*.606));
 }
 if(z>57&&z<104&&x< -28&&x> -69){
   // A fault splits the ridge. A natural saddle crosses it at z=80.
   const d=Math.abs(x+48+2*Math.sin(z*.4));
   const shoulder=Math.max(0,1-Math.abs(z-80)/23);
   h+=shoulder*Math.max(0,1-d/16)*(9-12*Math.max(0,1-d/3)*Math.min(1,Math.max(0,(Math.abs(z-80)-1)/2)));
 }
 if(x>81&&x<113&&Math.abs(z)<19){
   const r=Math.min(Math.hypot(x-87,z-15),Math.hypot(x-108,z+13));
   if(r<2.9)h-=Math.min(2.5,(2.9-r)*1.35);
 }
 return h;
}
export function baseHeight(x,z){
 const r=Math.hypot(x,z*1.08);
 if(r<59)return legacyHeight(x,z);
 const edge=Math.min(1,Math.max(0,(r-59)/22));
 // Blend the old shoreline into the extended land without changing central heights.
 let h=legacyHeight(x,z,126);
 if(r<81) h=legacyHeight(x,z)*(1-edge)+h*edge;
 if(x>71&&x<121&&Math.abs(z)<35){
   const blend=Math.min(1,(x-71)/6,(121-x)/6,(35-Math.abs(z))/7);
   const floor=.64+relief(x,z)+1.48*Math.pow(z/25,2)+.09*Math.sin(x*.7+z*.5);
   h+=(floor-h)*blend;
 }
 if(x< -65)h+=Math.min(1,(-65-x)/12)*(5*Math.exp(-((x+90)**2+(z+25)**2)/240)-2.8*Math.exp(-((x+87)**2+(z-24)**2)/145));
 return h;
}
export const isWater = (x, z) => height(x, z) < 0.05;
export const inIsland = (x, z) => Math.hypot(x, z * 1.08) < R - 1.5;
export const tileCenter = t => t + 0.5;                // tile index -> world coord
export const toTile = w => Math.floor(w);

export function buildTerrain() {
  const seg = N * 1.5, size = N;
  const geo = new THREE.PlaneGeometry(size, size, seg, seg);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, height(pos.getX(i), pos.getZ(i)));
  const g = geo.toNonIndexed();
  const p = g.attributes.position, cols = new Float32Array(p.count * 3);
  const C = { sand: new THREE.Color('#E3CF9A'), grass: new THREE.Color('#7FA650'), grass2: new THREE.Color('#8DB55B'), rock: new THREE.Color('#9A948A'),
    bed: new THREE.Color('#6E8F7A'), deep: new THREE.Color('#C9B98C') };
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) {
    let hy = 0, xs = 0, zs = 0;
    for (let k = 0; k < 3; k++) { hy += p.getY(i + k); xs += p.getX(i + k); zs += p.getZ(i + k); }
    hy /= 3; xs /= 3; zs /= 3;
    const y0 = p.getY(i), y1 = p.getY(i + 1), y2 = p.getY(i + 2);
    const slope = Math.max(Math.abs(y0 - y1), Math.abs(y1 - y2), Math.abs(y0 - y2));
    if (cell(xs,zs)) c.set('#66594e');
    else if (hy < -0.2) c.copy(riverDist(xs, zs) < 3.5 ? C.bed : C.deep);
    else if (hy < 0.35) c.copy(C.sand);
    else if(Math.hypot(xs-37,zs-84)<14)c.set(hy>7?'#42333c':'#664e4a');
    else if(hy>5.2&&zs< -42)c.set('#e0eff5');
    else if(zs< -46&&xs>26&&xs<86)c.set(hash(xs,zs)>.45?'#dab171':'#dfbb7a');
    else if(xs< -53&&zs>4&&zs<59)c.set('#387d50');
    else if (slope > 0.55 || hy > 3.4) c.copy(C.rock);
    else c.copy(hash(Math.floor(xs / 2), Math.floor(zs / 2)) > 0.5 ? C.grass : C.grass2);
    c.multiplyScalar(.92 + vnoise(xs*.35,zs*.35)*.18);
    for (let k = 0; k < 3; k++) { cols[(i + k) * 3] = c.r; cols[(i + k) * 3 + 1] = c.g; cols[(i + k) * 3 + 2] = c.b; }
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  g.computeVertexNormals();
  const tex=grain('terrain').clone();tex.repeat.set(100,100);tex.needsUpdate=true;
  const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, map:tex, flatShading: true, roughness: 0.95 }));
  mesh.receiveShadow = true;
  mesh.name = 'terrain';

  const water = new THREE.Mesh(new THREE.CircleGeometry(400, 64), new THREE.MeshStandardMaterial({ color: '#3E9BC8', roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.82 }));
  water.rotation.x = -Math.PI / 2; water.position.y = 0.02; water.receiveShadow = true;
  return { mesh, water };
}

// grid line overlay for build mode
export function buildGrid() {
  const pts = [], G = Math.ceil(R + 2);
  for (let i = -G; i <= G; i++) for (let j = -G; j < G; j++) {
    pts.push(i, height(i, j) + 0.04, j, i, height(i, j + 1) + 0.04, j + 1);
    pts.push(j, height(j, i) + 0.04, i, j + 1, height(j + 1, i) + 0.04, i);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12 }));
  l.visible = false;
  return l;
}
