// OpenFreeMap / OpenMapTiles, data from OpenStreetMap contributors.
// Never send a save, a player ID or a precise location to a tile provider.
import {VectorTile,classifyRings} from '@mapbox/vector-tile';
import Pbf from 'pbf';
import * as T from 'three';
import {earth,local,mercator,wrap,ground13} from './geo13.js';

const endpoint='https://tiles.openfreemap.org/planet';
const size=2048,span=1600,scale=size/span;
const cache=new Map();
const basin={value:null},center151={value:new T.Vector2(1e7,1e7)};
export const lake16={sun:{value:new T.Vector3(0,1,0)},sky:{value:new T.Color('#b8d9ee')},haze:{value:0}};
export const current151={value:0};
const basinSpan=32000;
const layer={value:null},offset={value:new T.Vector2(1e7,1e7)};
export const naturalCover={wood:'#387347',forest:'#387347',grass:'#88aa59',glacier:'#b8dfeb',ice:'#dbeffa',rock:'#87847e',sand:'#e6cb96',wetland:'#62866a',scrub:'#73935b',heath:'#93875d',bare_rock:'#898680',scree:'#99938b'};
export function naturalFeature(name,s){
 const type=s.class;
 if(name==='landcover'){
  if(['orchard','vineyard','farmland','farm','plant_nursery','golf_course','village_green','allotments','meadow','park','garden','grass','recreation_ground'].includes(s.subclass))return false;
  return Object.hasOwn(naturalCover,type);
 }
 if(s.brunnel==='tunnel'||s.man_made||['reservoir','canal','ditch','dock','drain','basin','swimming_pool'].includes(s.subclass))return false;
 return name==='waterway'?['river','stream','brook','creek','spring'].includes(type):name==='water'||name==='water_name'?['lake','river','ocean','sea','pond','bay','strait','water','stream','oxbow','lagoon','natural','riverbank'].includes(type):name==='mountain_peak'&&type==='peak';
}
let version;
async function get(url){
 const r=await fetch(url,{signal:AbortSignal.timeout(9000),referrerPolicy:'no-referrer'});
 if(!r.ok)throw Error(String(r.status));
 return r;
}
export async function vectors(lat,lon,wide=false){
 const z=wide?10:14,n=2**z;
 if(Math.abs(lat)>85.05)return [];
 try{
  if(!version){
   const spec=await (await get(endpoint)).json();
   const t=spec.tiles.find(t=>t.startsWith(endpoint+'/')&&t.endsWith('/{z}/{x}/{y}.pbf'));
   if(!t)return [];
   version=t;
  }
  const [u,v]=mercator(lat,lon),x=u*n,y=v*n;
  const half=Math.min(1.4,(wide?16500:850)*n/(40030228*Math.cos(lat*Math.PI/180)));
  const tasks=[];
  for(let i=Math.floor(x-half);i<=Math.floor(x+half);i++)for(let j=Math.floor(y-half);j<=Math.floor(y+half);j++){
   if(j<0||j>=n)continue;
   const a=(i+n)%n,k=z+'/'+a+'/'+j;
   tasks.push(async()=>{
    if(cache.has(k))return cache.get(k);
    try{
     const url=version.replace('{z}',z).replace('{x}',a).replace('{y}',j);
     const buf=await (await get(url)).arrayBuffer();
     const layers=new VectorTile(new Pbf(new Uint8Array(buf))).layers;
     const tile={i:a,j,layers:Object.fromEntries(['landcover','waterway','water','mountain_peak','water_name'].map(k=>[k,layers[k]]))};
     cache.set(k,tile);if(cache.size>16)cache.delete(cache.keys().next().value);
     return tile;
    }catch{return null}
   });
  }
  return (await Promise.all(tasks.map(f=>f()))).filter(Boolean);
 }catch{return []}
}
// Inverse of the game's azimuthal equidistant projection, including the date line.
export function toGame(origin,lat,lon){
 const rad=Math.PI/180,p=origin[0]*rad,a=lat*rad,b=wrap(lon-origin[1])*rad;
 const east=Math.cos(a)*Math.sin(b),north=Math.cos(p)*Math.sin(a)-Math.sin(p)*Math.cos(a)*Math.cos(b);
 const len=Math.hypot(east,north);
 const k=len?6371008.8*Math.atan2(len,Math.sin(p)*Math.sin(a)+Math.cos(p)*Math.cos(a)*Math.cos(b))/len:0;
 return [1.5+east*k,5.5-north*k];
}
function world(i,j,n){
 return toGame(earth.origin,Math.atan(Math.sinh(Math.PI*(1-2*j/n)))*180/Math.PI,i*360/n-180);
}
function canvas(){
 const el=document.createElement('canvas');el.width=el.height=size;return el;
}
export function channelWidth(s,wide=false){
 const w=parseFloat(s.width);
 return Math.max(wide?18:1.2,Number.isFinite(w)&&w>0?Math.min(w,800):s.class==='river'?9:2);
}
function footprint(x,z){
 const m=earth.detail;
 if(!m)return 0;
 const i=Math.floor((x-m.x)*scale+size/2),j=Math.floor((z-m.z)*scale+size/2);
 return i>=0&&i<size&&j>=0&&j<size?m.mask[j*size+i]:0;
}
export const freshwater=(x,z)=>footprint(x,z)===1;
export function channelDepth(x,z){
 if(!freshwater(x,z))return 0;
 for(const r of [.6,1.4,3,6]){
  if(!freshwater(x+r,z)||!freshwater(x-r,z)||!freshwater(x,z+r)||!freshwater(x,z-r))return r*.4;
 }
 return 4;
}
export const barren=(x,z)=>footprint(x,z)>0&&footprint(x,z)<4;
export const woodland=(x,z)=>footprint(x,z)===4;
export function drawNatural(g,u,v,s){
 const w=earth.basin;
 if(w)g.drawImage(w.paint,u(w.x-basinSpan/2),v(w.z-basinSpan/2),basinSpan*s,basinSpan*s);
 const m=earth.detail;if(m)g.drawImage(m.paint,u(m.x-span/2),v(m.z-span/2),span*s,span*s);
}

export function drape(sh){
 sh.uniforms.sun16=lake16.sun;sh.uniforms.sky16=lake16.sky;sh.uniforms.haze16=lake16.haze;
 sh.uniforms.basin151=basin;sh.uniforms.center151=center151;sh.uniforms.current151=current151;
 sh.uniforms.map14=layer;sh.uniforms.start14=offset;
 sh.vertexShader='varying vec2 position14;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 position14=(modelMatrix*vec4(transformed,1.)).xz;`);
 const noise16=`
 uniform vec3 sun16,sky16;uniform float haze16;
 float hashLake(vec2 p){
  vec3 h=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
  h+=dot(h,h.yzx+19.19);
  return fract((h.x+h.y)*h.z);
 }
 float lake(vec2 p){
  vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hashLake(q),hashLake(q+vec2(1,0)),f.x),
   mix(hashLake(q+vec2(0,1)),hashLake(q+1.),f.x),f.y);
 }`;
 sh.fragmentShader=noise16+'varying vec2 position14;uniform sampler2D basin151,map14;uniform vec2 center151;uniform float current151;uniform vec2 start14;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 uv14=(position14-start14)/1600.;
 vec4 detail14=texture2D(map14,uv14+.5);
 float blend14=1.-smoothstep(.43,.50,max(abs(uv14.x),abs(uv14.y)));
 diffuseColor.rgb=mix(diffuseColor.rgb,detail14.rgb,detail14.a*blend14*(1.-smoothstep(.52,.78,min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)))));`);
 // Apply after rock strata, before lighting. Fade the coarse layer out at the banks.
 sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
 vec2 uvB=(position14-center151)/32000.;
 float rimB=max(abs(uvB.x),abs(uvB.y));
 float basinAlpha=texture2D(basin151,uvB+.5).a*(1.-smoothstep(.42,.5,rimB));
 float wetB=detail14.a*smoothstep(.012,.045,detail14.b-detail14.g);
 float amountB=mix(basinAlpha,wetB,blend14);
 float nearB=1.-smoothstep(.035,.54,length(fwidth(position14)));
 if(amountB>.01){
   float t=current151;
   vec2 v=position14;
   float warp=lake(v*.095+vec2(.08*t,-.04*t));
   vec2 uvL=mat2(.84,-.54,.54,.84)*v;
   float swell=lake(uvL*vec2(.27,1.15)+vec2(warp+.14*t,warp*1.7-.5*t));
   float crest=lake(uvL*vec2(.65,3.3)+vec2(swell+.23*t,2.*warp-t*.81));
   float chop=lake(v*vec2(2.8,1.3)+vec2(-t*.64,1.7*swell));
   vec3 nLake=normalize(vec3((swell-.5)*.19+(chop-.5)*.23*nearB,1.,(crest-.5)*.37*nearB+(warp-.5)*.09));
   vec3 eyeL=normalize(vViewPosition);
   vec3 nView=mat3(viewMatrix)*nLake;
   float fres=pow(1.-clamp(dot(nView,eyeL),0.,1.),3.);
   vec2 px=vec2(2.7/2048.,0.);
   float bank=texture2D(map14,uv14+.5+px).a+texture2D(map14,uv14+.5-px).a+
              texture2D(map14,uv14+.5+px.yx).a+texture2D(map14,uv14+.5-px.yx).a;
   float shallowL=blend14*clamp((4.-bank)*.43+1.-detail14.a,0.,1.);
   vec3 pool=mix(vec3(.018,.099,.118),vec3(.063,.237,.21),.25+.62*warp+.13*swell);
   pool=mix(pool,vec3(.22,.38,.265),shallowL);
   vec3 skyL=mix(vec3(.24,.43,.57),vec3(.65,.76,.79),smoothstep(.44,.83,warp));
   float spec=pow(max(0.,dot(reflect(-eyeL,nView),mat3(viewMatrix)*sun16)),88.);
   pool=mix(pool,vec3(.19,.17,.07),haze16*.79);
   pool=mix(pool,mix(skyL,sky16,.57),.08+.72*fres)+spec*.43*max(sun16.y,0.)+nearB*(crest-.5)*.024;
   normal=normalize(mix(normal,nView,amountB));
   diffuseColor.rgb=mix(diffuseColor.rgb,pool,amountB);
 }`);
}
const pause=()=>new Promise(r=>setTimeout(r,0));
export async function buildMap(tiles,x,z,wide=false){
 const n=wide?1024:16384,span=wide?basinSpan:1600,scale=size/span;
 if(!tiles.length)return null;
 const paint=canvas(),ctx=paint.getContext('2d'),mask=canvas().getContext('2d',{willReadFrequently:true});
 const names=[],seen=new Set();
 let covers=0,water=0,start=performance.now();
 for(const p of [ctx,mask]){
  p.setTransform(scale,0,0,scale,size/2-x*scale,size/2-z*scale);p.lineJoin=p.lineCap='round';
 }
 for(const name of wide?['waterway','water']:['landcover','waterway','water','mountain_peak','water_name']){
  for(const {i,j,layers} of tiles){
   const l=layers[name];if(!l)continue;
   const a=world(i,j,n),b=world(i+1,j,n),d=world(i,j+1,n);
   const project=(p,e)=>new T.Vector2(a[0]+((b[0]-a[0])*p.x+(d[0]-a[0])*p.y)/e,a[1]+((b[1]-a[1])*p.x+(d[1]-a[1])*p.y)/e);
   for(let k=0;k<l.length;k++){
    if(k%64===0&&performance.now()-start>7){await pause();start=performance.now()}
    const f=l.feature(k),s=f.properties,cl=s.class;
    if(!naturalFeature(name,s)||s.intermittent===1)continue;
    const rings=f.loadGeometry().map(r=>r.map(p=>project(p,f.extent)));
    let left=Infinity,right=-Infinity,up=Infinity,bottom=-Infinity;
    for(const r of rings)for(const p of r){left=Math.min(left,p.x);right=Math.max(right,p.x);up=Math.min(up,p.y);bottom=Math.max(bottom,p.y)}
    if(left>x+span/2||right<x-span/2||up>z+span/2||bottom<z-span/2)continue;
    const label=s['name:de']||s.name||s.name_de;
    if(label&&!seen.has(label)){
     let best=Infinity,nearest;
     for(const r of rings)for(const p of r){
      const dist=(p.x-x)**2+(p.y-z)**2;if(dist<best){best=dist;nearest=p}
     }
     if(best<800**2){names.push({name:String(label),x:nearest.x,z:nearest.y});seen.add(label)}
    }
    if(f.type===1||name.endsWith('_name'))continue;
    const path=new Path2D();
    for(const r of rings){
     if(!r.length)continue;
     path.moveTo(r[0].x,r[0].y);
     for(let h=1;h<r.length;h++)path.lineTo(r[h].x,r[h].y);
     if(f.type===3)path.closePath();
    }
    if(name==='water'||name==='waterway'){
     for(const p of [ctx,mask]){
      p.fillStyle=p.strokeStyle=p===mask?'#010101':cl==='river'||cl==='stream'?'#368d9a':'#236982';p.lineWidth=channelWidth(s,wide);
      if(f.type===3)p.fill(path,'evenodd');else p.stroke(path);
     }water++;
    }else if(naturalCover[cl]&&f.type===3){
     ctx.fillStyle=naturalCover[cl]+'ba';ctx.fill(path,'evenodd');
     const id=cl==='wood'||cl==='forest'?4:cl==='ice'||cl==='glacier'?3:cl==='rock'||cl==='sand'||cl==='scree'?2:0;
     mask.fillStyle='rgb('+id+',0,0)';mask.fill(path,'evenodd');covers++;
    }
   }
  }
 }
 const rgba=mask.getImageData(0,0,size,size).data,flags=new Uint8Array(size*size);
 for(let i=0;i<flags.length;i++)flags[i]=rgba[4*i+3]>120?rgba[4*i]:0;
 return {x,z,paint,mask:flags,names,water,covers};
}
export function details14(scene){
 function set(detail){
  if(!detail)return;

  const tex=new T.CanvasTexture(detail.paint);tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;
  layer.value?.dispose();layer.value=tex;offset.value.set(detail.x,detail.z);earth.detail=detail;
 }
 set(earth.detail);
 let busy=false,next=0,wideBusy=false,retry=0;
 async function panorama(p){
  wideBusy=true;
  const {x,z}=p;
  try{
   const tiles=await vectors(...local(x,z),true);
   const [u,v]=mercator(...local(x,z));
   if(Math.abs(u*1024-193.5)<1.1&&Math.abs(v*1024-401.5)<1.1&&!tiles.some(t=>t.i===193&&t.j===401)){
    const rows=await (await get('/colorado151.json')).json();
    const water={length:rows.length,feature(k){
     const [type,extent,rings]=rows[k];
     return {type,extent,properties:{class:'river'},loadGeometry:()=>rings.map(r=>r.map(([x,y])=>({x,y})))};
    }};
    tiles.push({i:193,j:401,layers:{water}});
   }
   const w=await buildMap(tiles,x,z,true);
   if(!w)return;
   const tex=new T.CanvasTexture(w.paint);tex.flipY=false;
   basin.value?.dispose();basin.value=tex;earth.basin=w;center151.value.set(x,z);
  }finally{wideBusy=false;retry=Date.now()+25000}
 }
 return (p,on)=>{

  const w=earth.basin;
  if(on&&!wideBusy&&Date.now()>retry&&(!w||Math.hypot(p.x-w.x,p.z-w.z)>6500))panorama(p).catch(console.warn);
  if(!on||busy||Date.now()<next)return;
  const d=earth.detail;
  if(d&&Math.hypot(p.x-d.x,p.z-d.z)<380)return;
  busy=true;const {x,z}=p;
  vectors(...local(x,z)).then(v=>buildMap(v,x,z)).then(set).catch(console.warn).finally(()=>{busy=false;next=Date.now()+12000});
 };
}
