import {summit,bowl,barren193} from './caldera193.js';
import {jungleTree} from './jungle162.js';
import {fills,soilIndex} from './soil16.js';
import {strata,canyonStart} from './canyon151.js';
import {zone} from './climate15.js';
import {drape,barren,freshwater} from './map14.js';
import {earth,ground13,snowline} from './geo13.js';
import {cell,relief} from './mountain.js';
import * as THREE from 'three';
import { grain } from './visuals.js';

export const R = 510;          // island radius in tiles (meters)
export const N = 1024;          // grid is N x N tiles, centred on 0
const HALF = N / 2;

// deterministic value noise
function hash(x, z) { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

// Shared irregular edges for the island's dry hills and forest.
export function islandCover(x,z){
 if(earth.origin)return "";
 if(x>14&&x<103&&z< -32&&z> -121){
   if(((x-56)/32)**2+((z+73)/29)**2<.62+.84*vnoise(x/13,z/12))return 'sand';
 }
 if(x< -39&&x> -122&&z> -10&&z<78){
   if(((x+81)/30)**2+((z-31)/33)**2<.53+vnoise(x/10,z/15))return 'forest';
 }
 return '';
}
export function riverDist(x, z) {
  if(earth.origin)return 1000;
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
export const basalt50=new Set();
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
 if(earth.origin){
  const vent=summit(),h=vent?bowl(vent,x,z,ground13(x,z)):ground13(x,z);
  if(h<.05&&h> -5)return -5-3.7*vnoise(x/17,z/17)-1.9*vnoise(x/4,z/4);
  return h;
 }
 let h=baseHeight(x,z);
 // Keep the resource seed independent of the newer terrain features.
 if(z>64&&z<104&&x>17&&x<57){
   const r=Math.hypot(x-37,z-84);
   if(r<19)h=h*Math.min(1,Math.max(0,(r-7)/12))+Math.max(0,Math.min(8.2,9.1-(r-3)*.606))-2.55*Math.max(0,1-(r/4.05)**2);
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
// Chunked outer world. Original resource, digging and settlement coordinates stay stable.
export function region(x,z){
 if(earth.origin){
  const h=height(x,z);
  if(h<.05)return 'Meer';
  if(Math.hypot(x,z)<530)return 'Heimat';
  const c=zone(x,z);
  if(h>snowline(earth.origin[0])-700||c.id===30||c.id===31)return 'Schneegebirge';
  return [7,8].includes(c.id)?'Wüste':c.id<3?'Dschungel':c.id<7?c.name:'Wald';
 }
 if(Math.hypot(x,z*1.08)<526)return 'Heimat';
 const i=Math.floor(x/192),j=Math.floor(z/192);
 return ['Wüste','Dschungel','Schneegebirge','Moor','Vulkan','Ruinenstadt'][Math.floor(hash(i+83,j-12)*6)];
}
function outer(x,z,r){
 const a=vnoise(x/100,z/100),b=vnoise(x/25,z/25),c=vnoise(x/6,z/6);
 const zone=region(x,z);
 const u=x-192*(Math.floor(x/192)+.5),v=z-192*(Math.floor(z/192)+.5);
 const d=Math.hypot(u,v),mix=Math.min(1,Math.max(0,(94-Math.max(Math.abs(u),Math.abs(v)))/29));
 const base=13*(a-.39)+3*(b-.5)+.43*c;
 let h=base;
 if(zone==='Schneegebirge')h+=32*b+7*c;
 if(zone==='Vulkan')h+=Math.max(0,34-d*.52)-Math.max(0,19-1.35*d);
 if(zone==='Moor')h=.8*(a-.5)+1.8*(b-.5);
 if(zone==='Wüste')h=2+3*b+1.1*Math.cos(x*.16+z*.21);
 if(zone==='Ruinenstadt')h=2+.3*c;
 return Math.max(-4,Math.min((r-548)*.22,base+(h-base)*mix));
}
const yields={
 'Wüste':['Kaktus','wasserkanne',2,220],'Dschungel':['Tropenbaum','holz',5,320],
 'Savanne':['Akazie','holz',4,280],
 'Wald':['Baum','holz',4,300],
 'Moor':['Sumpfbaum','harz',3,420],'Vulkan':['Lavablock','obsidian',2,1800],
 'Schneegebirge':['Erzader','eisenerz',4,1800],'Ruinenstadt':['Ruine','platte',3,900]
};
export function sitesAt(x,z){
 if(Math.hypot(x,z*1.08)<530)return [];
 const zone=region(x,z),city=zone==='Ruinenstadt',jungle=zone==='Dschungel'||zone==='Wald',swamp=zone==='Moor',list=[];
 if(!yields[zone])return list;
 for(let i=0;i<(city?9:jungle?32:zone==='Savanne'?3:swamp?15:6);i++){
   const dx=city?(i%3-1)*10:hash(x+i,z)*30-15,dz=city?(Math.floor(i/3)-1)*10:hash(z-i,x+1)*30-15;
   const y=height(x+dx,z+dz);if(y<.3||barren193(x+dx,z+dz)||barren(x+dx,z+dz)||freshwater(x+dx+1,z+dz)||freshwater(x+dx-1,z+dz)||freshwater(x+dx,z+dz+1)||freshwater(x+dx,z+dz-1))continue;
   const [name,item,n,delay]=yields[zone];
   list.push({i,dx,dz,y,x:x+dx,z:z+dz,id:[x,z,i].join('/'),zone,name,item,n,delay});
 }
 return list;
}
export function nearestSite(p,journey,time){
 if(!p||!Number.isFinite(p.x+p.z+p.y)||Math.hypot(p.x,p.z*1.08)<510)return;
 let best,d=2.65;
 const cx=Math.floor(p.x/32)*32+16,cz=Math.floor(p.z/32)*32+16;
 for(let x=cx-32;x<=cx+32;x+=32)for(let z=cz-32;z<=cz+32;z+=32){
   if(Math.max(Math.abs(p.x-x),Math.abs(p.z-z))>18)continue;
   for(const s of sitesAt(x,z)){
     const r=Math.hypot(s.x-p.x,s.z-p.z,s.y-p.y);
     if(r<d&&!(journey.harvests?.[s.id]>time)){best=s;d=r;}
   }
 }
 return best;
}
function scenery(chunk){
 const {x,z}=chunk.position;
 if(Math.hypot(x,z*1.08)<530)return;
 const zone=region(x,z),city=zone==='Ruinenstadt',jungle=zone==='Dschungel'||zone==='Wald',swamp=zone==='Moor';
 if(zone==='Dschungel'){
   const tree=jungleTree(hash(x,z)<.64?1:2),o=new THREE.Object3D();
   const shapes=new THREE.InstancedMesh(tree.geometry.userData.lod,tree.material,32);
   shapes.count=0;shapes.userData.shared162=true;
   for(const s of sitesAt(x,z)){
    o.position.set(s.dx,s.y-.06,s.dz);o.rotation.y=hash(x+s.i,z)*6.28;
    o.scale.setScalar(.68+hash(z+s.i,x)*.68);o.updateMatrix();
    s.first=shapes.count;shapes.setMatrixAt(shapes.count++,o.matrix);s.end=shapes.count;
    (chunk.userData.sites??=[]).push(s);
   }
   chunk.add(shapes);chunk.userData.scenery=shapes;return;
 }
 const geo=jungle||swamp||zone==='Savanne'||zone==='Wüste'||zone==='Schneegebirge'?new THREE.DodecahedronGeometry(.64,0):new THREE.BoxGeometry(1,1,1),mat=new THREE.MeshStandardMaterial({flatShading:true});
 const shapes=new THREE.InstancedMesh(geo,mat,256),o=new THREE.Object3D(),c=new THREE.Color();
 let count=0;
 function part(dx,dz,y,w,h,d,color){
   o.position.set(dx,y+h/2,dz);o.scale.set(w,h,d);o.updateMatrix();
   shapes.setMatrixAt(count,o.matrix);shapes.setColorAt(count++,c.set(color));
 }
 for(const site of sitesAt(x,z)){
   const {i,dx,dz,y}=site,first=count;
   const seed=hash(x+i*19,z-i*5);
   o.rotation.set(0,city?0:seed*Math.PI,0);
   const h=2+hash(x+i,z-i)*6;
   if(city){
     part(dx,dz,y-.45,5,h, .38,'#857c72');
     part(dx-2.3,dz+2,y-.45,.38,h*.66,4,'#6e736b');
     for(let k=1;k<h-1;k+=2)part(dx,dz+.21,y+k,3.2,.94,.14,'#354851');
     part(dx,dz+2,y-.3,5,.38,4,'#78746e');
     // Broken floor slabs and moss outline the remaining storeys.
     part(dx,dz+.9,y+h*.65,4.9,.22,2.25,'#aea389');
     part(dx-2,dz+.3,y+h*.65,.22,h*.31,.28,'#526643');
     part(dx+1.85,dz+.4,y+.28,1.25,.52,.82,'#706b60');
   }else if(jungle||swamp){
     part(dx,dz,y-.45,.36,h,.36,'#5c483a');
     part(dx,dz,y+h-1,3,1.4,3,swamp?'#647b42':'#206148');
     part(dx,dz,y+h,1.75,1.3,1.9,swamp?'#809b49':'#448e4d');
     part(dx+.72,dz+.45,y+h-.7,1.65,.87,1.7,swamp?'#869655':seed<.5?'#539347':'#2d8155');
     for(const side of [-1,1]){
       o.rotation.set(.09,seed*6,side*.65);
       part(dx+side*.41,dz,y+h-1.9,.23,1.6,.24,'#684833');
       o.rotation.set(.14,seed*6,0);
       part(dx+side*.64,dz-side*.71,y+h-.75,1.8,1.36,1.75,side>0?'#507837':'#356438');
     }
     if(swamp){
       for(const sign of [-1,1]){
         o.rotation.set(0,0,sign*.52);part(dx+sign*.33,dz,y-.32,.16,1.43,.24,'#594936');
       }
     }
   }else if(zone==='Savanne'){
     part(dx,dz,y-.22,.41,3.4,.41,'#66492d');
     for(const side of [-1,1]){
       o.rotation.z=side*.82;
       part(dx+side*.55,dz,y+1.75,.24,1.94,.24,'#60422d');
       o.rotation.z=0;
       part(dx+side*1.03,dz,y+3,3.76,.83,3.5,'#73813e');
     }
   }else if(zone==='Wüste'){
     o.rotation.set(0,0,0);part(dx,dz,y-.28,.41,h*.45,.42,'#6b964e');part(dx,dz,y+h*.2,1.45,.33,.35,'#6b964e');
     o.rotation.set(0,0,0);
     part(dx+.55,dz,y+h*.2,.3,h*.17,.32,'#749641');
     part(dx-.54,dz,y+h*.2,.3,h*.09,.32,'#62823c');
     if(seed>.52)part(dx,dz,y+h*.45-.28,.27,.19,.27,'#fc8052');
   }else if(zone==='Vulkan'){
     for(let j=0;j<5;j++){
       o.rotation.set(.08*j,i*1.89+j,.16*Math.sin(j+i));
       const a=dx+Math.sin(j*2.4)*j*.33,b=dz+Math.cos(j*2.4)*j*.33;
       part(a,b,height(x+a,z+b)-.49,.84,h*.22+.43-.14*j,.82,j%2?'#41343e':'#5d4341');
     }
   }else {
     o.rotation.set(.09,seed*3,.13);
     part(dx,dz,y-.6,h*.46,h*.48,h*.32,'#758493');
     part(dx,dz,y-.6+h*.46,h*.47,.22,h*.34,'#eef8ff');
     part(dx+.54,dz+.55,y-.3,h*.32,h*.31,h*.27,'#a8c6d5');
   }
   site.first=first;site.end=count;
   (chunk.userData.sites??=[]).push(site);
 }
 shapes.count=count;chunk.add(shapes);chunk.userData.scenery=shapes;
}

export function baseHeight(x,z){
 const r=Math.hypot(x,z*1.08);
 if(r>521)return outer(x,z,r);
 if(r>126){
   // Preserve the original beaches. Beyond the strait, noise cuts bays into the highlands.
   const land=vnoise(x/86,z/86),ridge=vnoise(x/30,z/30);
   const barrier=Math.min((r-144)*.32,(493-r)*.16);
   const inland=1.3+9*(land-.48)+2*(ridge-.48)+.5*vnoise(x/6,z/6);
   const high=13*Math.max(0,land-.55)*ridge*2;
   const coast=Math.max(-3,Math.min(barrier,inland+high));
   if(r>=135)return coast;
   return THREE.MathUtils.lerp(legacyHeight(x,z,126),coast,(r-126)/9);
 }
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
// only places that were water from the start count as water: dug pits on land stay dry
export const isWater = (x, z) => height(x, z) < 0.05 && height0(x, z) < 0.05;
export const inIsland = (x, z) => Number.isFinite(x)&&Number.isFinite(z)&&Math.max(Math.abs(x),Math.abs(z))<1000000;
export const tileCenter = t => t + 0.5;                // tile index -> world coord
export const toTile = w => Math.floor(w);

export function digIndex(i,width=265){
 const half=(width-1)/2;
 return (Math.floor(i/width)-half+HALF)*DIGW+(i%width-half+HALF);
}
export function buildTerrain() {
  const C = { sand: new THREE.Color('#E3CF9A'), grass: new THREE.Color('#7FA650'), grass2: new THREE.Color('#8DB55B'), rock: new THREE.Color('#9A948A'),
    bed: new THREE.Color('#6E8F7A'), deep: new THREE.Color('#C9B98C') };
  const c = new THREE.Color();
  const mesh=new THREE.Group(), live=new Map(), span=32;
  mesh.name='terrain';mesh.matrixAutoUpdate=false;
  const tex=grain('terrain').clone();tex.repeat.set(span/2.64,span/2.64);tex.needsUpdate=true;
  mesh.material=new THREE.MeshStandardMaterial({vertexColors:true,map:tex,flatShading:true,roughness:.95});
  mesh.cover={value:0};mesh.wet120={value:0};
  mesh.material.onBeforeCompile=sh=>{
    sh.uniforms.cover50=mesh.cover;sh.uniforms.wet120=mesh.wet120;
    sh.fragmentShader='uniform float cover50,wet120;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      diffuseColor.rgb*=1.-wet120*.22;
      float mask50=clamp((diffuseColor.g-.05)*7.,0.,1.);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.77,.86,.95),mask50*cover50*.91);`);
    drape(sh);if(canyonStart)strata(sh);
    // Rain darkens porous ground. Only mapped water gets the glossy surface.
    sh.fragmentShader=sh.fragmentShader.replace('#include <lights_physical_fragment>',`
      float waterMask192 = smoothstep(.02, .98, amountB);
      roughnessFactor = mix(roughnessFactor, .95 - .59 * wet120, waterMask192);
      #include <lights_physical_fragment>
      float gloss192 = mix(.14, 1., waterMask192);
      material.specularColor *= gloss192;
      material.specularF90 *= gloss192;`);
  };
  function paint(chunk,from=0,to=span+1){
   const g=chunk.geometry,p=g.attributes.position,col=g.attributes.color;
   let right;
   for(let i=from*(span+1);i<to*(span+1);i++){
    const xs=p.getX(i)+chunk.position.x,zs=p.getZ(i)+chunk.position.z;
    const hy=i%(span+1)===0?height(xs,zs):right;right=height(xs+1,zs);const slope=Math.abs(hy-right);
    p.setY(i,hy);
    const cover=islandCover(xs,zs);
    if(earth.origin){
      const vent=summit(),line=snowline(earth.origin[0]);
      c.set(vent&&Math.hypot(xs-vent.x,zs-vent.z)<32?(slope>.52?'#6f5346':'#453b39'):hy<=0?'#bfae88':hy>line?(slope>1.12?'#a3adba':'#edf7ff'):hy<1?'#e7d39e':hy>line-700||slope>.65?'#928e86':hy>line-1100?'#9da76e':zone(xs,zs).color);
    }else if (cell(xs,zs)) c.set('#66594e');
    else if (hy < -0.2) c.copy(riverDist(xs, zs) < 3.5 ? C.bed : C.deep);
    else if (hy < 0.35) c.copy(C.sand);
    else if(Math.hypot(xs,zs*1.08)>526){
      const area=region(xs,zs);
      c.set(({'Wüste':'#e8ba72','Dschungel':'#457d45','Moor':'#5b754d','Schneegebirge':hy>9?'#e7f6ff':'#97a7b6','Ruinenstadt':'#958c71','Vulkan':hy>22?'#633e3c':'#574649'})[area]);
    }
    else if(Math.hypot(xs-37,zs-84)<14)c.set(hy>7?'#42333c':'#664e4a');
    else if(hy>5.2&&zs< -42)c.set('#e0eff5');
    else if(cover==='sand')c.set(hash(xs,zs)>.45?'#dab171':'#dfbb7a');
    else if(cover==='forest')c.set('#387d50');
    else if (slope > 0.55 || hy > 3.4) c.copy(C.rock);
    else c.copy(hash(Math.floor(xs / 2), Math.floor(zs / 2)) > 0.5 ? C.grass : C.grass2);
    // Keep colour variation continuous across chunk boundaries.
    if(hy>.35&&xs*xs+zs*zs>130*130){
      const patch=vnoise(xs/21,zs/21);
      c.multiplyScalar(.77+.41*patch);
      if(hy<1.25)c.lerp(C.sand,.36*(1.25-hy));
    }
    c.multiplyScalar(.92 + vnoise(xs*.35,zs*.35)*.18);
    const delta=digState.on?digAt(xs,zs):0;
    if(Math.abs(delta)>.08)c.set(delta>0?'#a4865e':delta>-1.5?'#795739':delta>-5?'#8a5a40':delta>-12?'#7a7670':delta>-25?'#5a5660':delta>-40?'#3e3b46':'#4a2c28');
    if(earth.fill16&&digState.on){
     const mat=earth.fill16[soilIndex(xs,zs)]?.at(-1);
     if(mat)c.set(fills[mat]);
    }
    if(basalt50.size&&Math.abs(xs)<HALF&&Math.abs(zs)<HALF&&basalt50.has((zs+HALF)*DIGW+xs+HALF))c.set('#302939').multiplyScalar(.66+.68*hash(xs,zs));
    col.setXYZ(i,c.r,c.g,c.b);
   }
   if(to<=span)return;
   p.needsUpdate=col.needsUpdate=true;
   g.computeVertexNormals();g.computeBoundingSphere();
  }
  // Keep recently visited ground on the GPU. Queue only the missing edge strips.
  let previous='',pending=[],spare=[],painting=null;
  const cold=new Map(),capacity=28;
  function recycle(chunk){
    const decoration=chunk.userData.scenery;
    if(decoration){
      chunk.remove(decoration);if(!decoration.userData.shared162){decoration.geometry.dispose();decoration.material.dispose();}
      decoration.dispose();delete chunk.userData.scenery;delete chunk.userData.sites;
    }
    if(spare.length<12)spare.push(chunk);else chunk.geometry.dispose();
  }
  function begin({key,i,j}){
    let chunk=spare.pop();
    if(!chunk){
      const g=new THREE.PlaneGeometry(span,span,span,span).rotateX(-Math.PI/2);
      g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3),3));
      chunk=new THREE.Mesh(g,mesh.material);chunk.receiveShadow=true;
      chunk.matrixAutoUpdate=false;
    }
    chunk.position.set((i+.5)*span,0,(j+.5)*span);
    chunk.updateMatrix();
    return {key,chunk,row:0};
  }
  function finish({key,chunk}){
    scenery(chunk);mesh.add(chunk);chunk.updateMatrixWorld(true);live.set(key,chunk);
  }
  mesh.follow=(x,z)=>{
    const ix=Math.floor(x/span),iz=Math.floor(z/span),center=ix+','+iz;
    if(center!==previous){
      const initial=!previous;
      previous=center;
      const needed=new Set();pending=[];
      for(let i=ix-5;i<=ix+5;i++)for(let j=iz-5;j<=iz+5;j++){
        const distance=(i-ix)**2+(j-iz)**2;
        if(distance>36)continue;
        const key=i+','+j;needed.add(key);
        if(live.has(key))continue;
        if(cold.has(key)){
          const chunk=cold.get(key);cold.delete(key);mesh.add(chunk);live.set(key,chunk);
        }else pending.push({i,j,key,distance});
      }
      if(painting){recycle(painting.chunk);painting=null;}
      for(const [key,chunk] of live)if(!needed.has(key)){
        mesh.remove(chunk);live.delete(key);cold.set(key,chunk);
      }
      while(cold.size>capacity){
        const key=cold.keys().next().value;recycle(cold.get(key));cold.delete(key);
      }
      pending.sort((a,b)=>b.distance-a.distance);
      // At spawn or after a teleport the landing area must exist before the next draw.
      while(pending.length&&(initial||pending.at(-1).distance<=2)){
        const task=begin(pending.pop());paint(task.chunk);finish(task);
      }
    }
    if(!pending.length&&!painting)return;
    const end=performance.now()+1.35;
    do{
      painting??=begin(pending.pop());
      const to=Math.min(span+1,painting.row+6);
      paint(painting.chunk,painting.row,to);
      painting.row=to;
      if(to>span){finish(painting);painting=null;break;}
    }while(performance.now()<end);
  };
  mesh.refresh=(x0,z0,x1,z1)=>{
    // Editing or restoring a save also invalidates cached ground and partial rows.
    if(painting)painting.row=0;
    for(const chunk of [...live.values(),...cold.values()]){
      const {x,z}=chunk.position;
      if(x+16>=x0&&x-16<=x1&&z+16>=z0&&z-16<=z1)paint(chunk);
    }
  };
  mesh.seasons=(journey,time)=>{
    const zero=new THREE.Matrix4().makeScale(0,0,0);
    for(const chunk of live.values()){
      const shapes=chunk.userData.scenery;
      for(const site of chunk.userData.sites||[]){
        const hide=journey.harvests?.[site.id]>time||barren(site.x,site.z)||height(site.x,site.z)<.28;
        if(hide===!!site.hidden)continue;
        if(hide)site.hidden=[];
        for(let i=site.first;i<site.end;i++){
          if(hide){
            const original=new THREE.Matrix4();shapes.getMatrixAt(i,original);
            site.hidden.push(original);shapes.setMatrixAt(i,zero);
          }else shapes.setMatrixAt(i,site.hidden[i-site.first]);
        }
        if(!hide)site.hidden=null;
        shapes.instanceMatrix.needsUpdate=true;shapes.boundingSphere=null;
      }
    }
  };
  mesh.follow(0,0);
  return {mesh};
}

export function buildGrid(){
 const g=new THREE.BufferGeometry(),G=20;
 const p=new THREE.BufferAttribute(new Float32Array(12*(2*G+1)*2*G),3);
 g.setAttribute('position',p);
 const l=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.12}));
 l.visible=false;
 let center='';
 l.follow=(x,z,force=false)=>{
   const a=Math.round(x/8)*8,b=Math.round(z/8)*8;
   if(!force&&center===a+','+b)return;
   center=a+','+b;let k=0;
   const point=(i,j)=>p.setXYZ(k++,i,height(i,j)+.04,j);
   for(let i=-G;i<=G;i++)for(let j=-G;j<G;j++){
     point(a+i,b+j);point(a+i,b+j+1);point(a+j,b+i);point(a+j+1,b+i);
   }
   p.needsUpdate=true;g.computeBoundingSphere();
 };
 return l;
}
