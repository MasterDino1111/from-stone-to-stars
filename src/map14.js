// OpenFreeMap / OpenMapTiles, data from OpenStreetMap contributors.
// Never send a save, a player ID or a precise location to a tile provider.
import {VectorTile,classifyRings} from '@mapbox/vector-tile';
import Pbf from 'pbf';
import * as T from 'three';
import {earth,local,mercator,wrap,ground13} from './geo13.js';

const endpoint='https://tiles.openfreemap.org/planet',z=14,n=2**z;
const size=2048,span=1600,scale=size/span;
const cache=new Map();
const layer={value:null},offset={value:new T.Vector2(1e7,1e7)};
export const naturalCover={wood:'#387347',forest:'#387347',grass:'#88aa59',glacier:'#b8dfeb',ice:'#dbeffa',rock:'#87847e',sand:'#e6cb96',wetland:'#62866a',scrub:'#73935b',heath:'#93875d',bare_rock:'#898680',scree:'#99938b'};
export function naturalFeature(name,s){
 const type=s.class;
 if(name==='landcover'){
  if(['orchard','vineyard','farmland','farm','plant_nursery','golf_course','village_green','allotments','meadow','park','garden','grass','recreation_ground'].includes(s.subclass))return false;
  return Object.hasOwn(naturalCover,type);
 }
 if(s.brunnel||s.intermittent===1||s.man_made||['reservoir','canal','ditch','dock','drain','basin','swimming_pool'].includes(s.subclass))return false;
 return name==='waterway'?['river','stream'].includes(type):name==='water'||name==='water_name'?['lake','river','ocean','sea','pond','bay','strait'].includes(type):name==='mountain_peak'&&type==='peak';
}
let version;
async function get(url){
 const r=await fetch(url,{signal:AbortSignal.timeout(9000),referrerPolicy:'no-referrer'});
 if(!r.ok)throw Error(String(r.status));
 return r;
}
export async function vectors(lat,lon){
 if(Math.abs(lat)>85.05)return [];
 try{
  if(!version){
   const spec=await (await get(endpoint)).json();
   const t=spec.tiles.find(t=>t.startsWith(endpoint+'/')&&t.endsWith('/{z}/{x}/{y}.pbf'));
   if(!t)return [];
   version=t;
  }
  const [u,v]=mercator(lat,lon),x=u*n,y=v*n;
  const half=Math.min(1.4,850*n/(40030228*Math.cos(lat*Math.PI/180)));
  const tasks=[];
  for(let i=Math.floor(x-half);i<=Math.floor(x+half);i++)for(let j=Math.floor(y-half);j<=Math.floor(y+half);j++){
   if(j<0||j>=n)continue;
   const a=(i+n)%n,k=a+'/'+j;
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
function world(i,j){
 return toGame(earth.origin,Math.atan(Math.sinh(Math.PI*(1-2*j/n)))*180/Math.PI,i*360/n-180);
}
function canvas(){
 const el=document.createElement('canvas');el.width=el.height=size;return el;
}
function footprint(x,z){
 const m=earth.detail;
 if(!m)return 0;
 const i=Math.floor((x-m.x)*scale+size/2),j=Math.floor((z-m.z)*scale+size/2);
 return i>=0&&i<size&&j>=0&&j<size?m.mask[j*size+i]:0;
}
export const freshwater=(x,z)=>footprint(x,z)===1;
export const barren=(x,z)=>footprint(x,z)>0&&footprint(x,z)<4;
export const woodland=(x,z)=>footprint(x,z)===4;
export function drawNatural(g,u,v,s){
 const m=earth.detail;if(m)g.drawImage(m.paint,u(m.x-span/2),v(m.z-span/2),span*s,span*s);
}

export function drape(sh){
 sh.uniforms.map14=layer;sh.uniforms.start14=offset;
 sh.vertexShader='varying vec2 position14;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 position14=(modelMatrix*vec4(transformed,1.)).xz;`);
 sh.fragmentShader='varying vec2 position14;uniform sampler2D map14;uniform vec2 start14;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 uv14=(position14-start14)/1600.;
 vec4 detail14=texture2D(map14,uv14+.5);
 float blend14=1.-smoothstep(.43,.50,max(abs(uv14.x),abs(uv14.y)));
 diffuseColor.rgb=mix(diffuseColor.rgb,detail14.rgb,detail14.a*blend14);`);
}
const pause=()=>new Promise(r=>setTimeout(r,0));
export async function buildMap(tiles,x,z){
 if(!tiles.length)return null;
 const paint=canvas(),ctx=paint.getContext('2d'),mask=canvas().getContext('2d',{willReadFrequently:true});
 const names=[],seen=new Set();
 let covers=0,water=0,start=performance.now();
 for(const p of [ctx,mask]){
  p.setTransform(scale,0,0,scale,size/2-x*scale,size/2-z*scale);p.lineJoin=p.lineCap='round';
 }
 for(const name of ['landcover','waterway','water','mountain_peak','water_name']){
  for(const {i,j,layers} of tiles){
   const l=layers[name];if(!l)continue;
   const a=world(i,j),b=world(i+1,j),d=world(i,j+1);
   const project=(p,e)=>new T.Vector2(a[0]+((b[0]-a[0])*p.x+(d[0]-a[0])*p.y)/e,a[1]+((b[1]-a[1])*p.x+(d[1]-a[1])*p.y)/e);
   for(let k=0;k<l.length;k++){
    if(k%64===0&&performance.now()-start>7){await pause();start=performance.now()}
    const f=l.feature(k),s=f.properties,cl=s.class;
    if(!naturalFeature(name,s))continue;
    const rings=f.loadGeometry().map(r=>r.map(p=>project(p,f.extent)));
    let left=Infinity,right=-Infinity,up=Infinity,bottom=-Infinity;
    for(const r of rings)for(const p of r){left=Math.min(left,p.x);right=Math.max(right,p.x);up=Math.min(up,p.y);bottom=Math.max(bottom,p.y)}
    if(left>x+800||right<x-800||up>z+800||bottom<z-800)continue;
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
      p.fillStyle=p.strokeStyle=p===mask?'#010101':cl==='river'||cl==='stream'?'#368d9a':'#236982';p.lineWidth=cl==='river'?9:2;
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
 let busy=false,next=0;
 return (p,on)=>{

  if(!on||busy||Date.now()<next)return;
  const d=earth.detail;
  if(d&&Math.hypot(p.x-d.x,p.z-d.z)<380)return;
  busy=true;const {x,z}=p;
  vectors(...local(x,z)).then(v=>buildMap(v,x,z)).then(set).catch(console.warn).finally(()=>{busy=false;next=Date.now()+12000});
 };
}
