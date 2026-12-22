import * as THREE from 'three';
import {PART_ICONS} from './parts.js';
export const ITEM_ICONS={...PART_ICONS,rohoel:'🛢️',treibstoff:'⛽',ersatzteil:'⚙️',holz:'🪵',stein:'🪨',erz:'🟠',kohle:'⬛',kupfer:'🟤',sand:'🏜️',glas:'🔹',zinn:'⚪',bronze:'🟫',nahrung:'🌾',eisenerz:'🪨',eisen:'⚙️',gold:'🟡',kristall:'💎',chip:'▣',mondstein:'🌑',fleisch:'🥩',braten:'🍖',fell:'🟫'};
import {groups,icons} from './workshop.js';
export const BUILD_GROUPS=[
 {name:'Transport',items:['rutsche','lederband','bronzeband','elektroband','tunnel','greifarm','kiste','inventartruhe']},
 {name:'Rohstoffe',items:['holzfaeller','steinbruch','erzmine','sandgrube','zinnmine','eisenmine']},
 {name:'Verarbeitung',items:['meiler','lehmofen','glasofen','bronzeofen','eisenhuette','chipfabrik']},
 {name:'Energie',items:['wasserrad','windrad','dampfmaschine','solarpanel','strommast','lampe']},
 {name:'Dorf & Essen',items:['steinhuette','feld','fischerei','stall','brunnen','markt','schule','grillstelle']},
 {name:'Bauen & Spass',items:['taufaenger','steg','spielrutsche','trampolin']},
 {name:'Verteidigung',items:['wachturm']},
 ...groups,{name:'Ziele',items:['sternwarte','rakete']}
];
export const BUILD_ICONS={...icons,wachturm:'🗼',windrad:'🌬️',taufaenger:'💧',rutsche:'↘️',lederband:'➡️',bronzeband:'⏩',elektroband:'⚡',tunnel:'🚇',greifarm:'🦾',kiste:'📦',inventartruhe:'🎒',holzfaeller:'🪓',steinbruch:'⛏️',erzmine:'🪨',sandgrube:'🏜️',zinnmine:'⛏️',eisenmine:'⛏️',meiler:'🔥',lehmofen:'🏺',glasofen:'🔷',bronzeofen:'⚱️',eisenhuette:'🏭',chipfabrik:'▣',wasserrad:'💧',dampfmaschine:'⚙️',solarpanel:'☀️',strommast:'⚡',lampe:'💡',steinhuette:'🏠',feld:'🌾',fischerei:'🎣',stall:'🐐',brunnen:'🪣',markt:'🏪',schule:'🏫',grillstelle:'🍖',steg:'🌉',spielrutsche:'🛝',trampolin:'◉',sternwarte:'🔭',rakete:'🚀'};
// Small shared, deterministic material textures. Generate UVs for legacy GLB meshes
// which currently have positions/normals only. Geometry and maps remain shared by clones.
const hash=(x,y)=>{let n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);};
const textureCache = new Map();
export function grain(kind) {
 if(textureCache.has(kind))return textureCache.get(kind);
 const n=128,data=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   let v=218+hash(x,y)*24;
   if(kind==='wood'){
     const rings=x*.39+1.4*Math.sin(y*.098)+2*Math.sin(x*.098+y*.049);
     v=226+10*Math.cos(rings)+hash(x,y)*14-32*Math.pow(.5+.5*Math.sin(rings*2),9);
   }
   if(kind==='metal')v=237+hash(x,2)*12+hash(x,y)*6;
   if(kind==='cell')v=(x%32<2||y%48<2)?255:175+hash(x,y)*15+(x%4===0?19:0);
   if(kind==='leaf')v=216+hash(x>>2,y>>2)*28+hash(x,y)*10;
   if(kind==='stone')v=212+12*Math.sin(x*.31+y*.27)+hash(x,y)*26;
   if(kind==='cloth')v=224+((x+y)%4<2?14:0)+hash(x,y)*10;
   if(kind==='terrain')v=218+hash(x,y)*30+7*Math.sin(x*.27)*Math.sin(y*.31);
   const i=(y*n+x)*4;data[i]=data[i+1]=data[i+2]=Math.min(255,Math.round(v));data[i+3]=255;
 }
 const t=new THREE.DataTexture(data,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;textureCache.set(kind,t);return t;
}
function addProjectionUV(g){
 if(g.attributes.uv)return;
 const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2);
 for(let i=0;i<p.count;i++){
   const nx=Math.abs(n?.getX(i)||0),ny=Math.abs(n?.getY(i)||0),nz=Math.abs(n?.getZ(i)||0);
   const u=nx>ny&&nx>nz?p.getZ(i):p.getX(i),v=ny>nx&&ny>nz?p.getZ(i):p.getY(i);
   uv[i*2]=u*1.8;uv[i*2+1]=v*1.8;
 }
 g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
}
export function enhanceModels(templates){
 const seen=new Set();
 for(const tpl of Object.values(templates))tpl.traverse(o=>{
  if(!o.isMesh)return;
  for(const m of [].concat(o.material)){
    const name=m.name?.toLowerCase()||'';
    const kind=/wood|bark|thatch|rope/.test(name)?'wood':/stone|rock|moss|clay|earth|coal/.test(name)?'stone':/white|suit|cloth|leather/.test(name)?'cloth':/cell/.test(name)?'cell':/leaf|pine/.test(name)?'leaf':m.metalness>.32?'metal':null;
    if(kind){
      addProjectionUV(o.geometry);
      if(!seen.has(m)&&!m.map){
        m.map=grain(kind);
        if(kind==='metal'||kind==='cell'){
          m.metalness=Math.min(.69,m.metalness);m.roughness=.34;
          if(kind==='cell')m.color.set('#407bd5');
        }else{
          m.roughness=Math.max(m.roughness,.74);
          if(kind==='stone'||kind==='wood'){m.bumpMap=m.map;m.bumpScale=kind==='wood'?.004:.009;}
        }
        m.needsUpdate=true;
      }
    }
    seen.add(m);
  }
 });
}
