import {surfaceKind} from './coast151.js';
// Local east/south coordinates in metres, projected onto a spherical Earth.
// Mercator is only used for DEM lookup, not as a game distance.
const rad=Math.PI/180,R=6371008.8;
export const wrap=x=>((x+180)%360+360)%360-180;
export function coordinates(input){
 let s=String(input).trim();
 try{s=decodeURIComponent(s)}catch{return}
 const pair=s.match(/!3d(-?[\d.]+)!4d(-?[\d.]+)/)||s.match(/(?:^|@|[?&](?:q|query|ll|center)=|\/search\/|\/place\/)([+-]?[\d.]+)[\s,+]+([+-]?[\d.]+)(?=$|[,/&#?])/i);
 if(pair&&Math.abs(+pair[1])<=90&&Math.abs(+pair[2])<=180)return [+pair[1],+pair[2]];
}
export function point([lat,lon],east,south){
 const d=Math.hypot(east,south)/R;
 if(!d)return [lat,lon];
 if(Math.abs(lat)===90)return [Math.sign(lat)*(90-d/rad),wrap(lon+Math.atan2(east,Math.sign(lat)*south)/rad)];
 const phi=lat*rad,b=Math.atan2(east,-south);
 const a=Math.sin(phi)*Math.cos(d)+Math.cos(phi)*Math.sin(d)*Math.cos(b);
 const l=Math.atan2(Math.sin(b)*Math.sin(d)*Math.cos(phi),Math.cos(d)-Math.sin(phi)*a);
 return [Math.asin(Math.max(-1,Math.min(1,a)))/rad,wrap(l/rad+lon)];
}
export function mercator(lat,lon){
 return [(wrap(lon)+180)/360,.5-Math.asinh(Math.tan(lat*rad))/(2*Math.PI)];
}
export const decode=(r,g,b)=>r*256+g+b/256-32768;
export function sample(data,w,h,x,y,loop=false){
 const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;
 const l=loop?(i+w)%w:Math.max(0,Math.min(i,w-1)),r=loop?(l+1)%w:Math.min(w-1,Math.max(0,i+1));
 const a=Math.max(0,Math.min(j,h-1))*w,b=Math.max(0,Math.min(j+1,h-1))*w;
 return (data[a+l]*(1-u)+data[a+r]*u)*(1-v)+(data[b+l]*(1-u)+data[b+r]*u)*v;
}
export const nearFuji=(lat,lon)=>Math.abs(lat-35.36)<.1&&Math.abs(lon-138.73)<.12;
const fujiTiles={
 '10/906/404':'fuji10-906-404',
 '11/1812/808':'fuji11-1812-808',
 '11/1813/808':'fuji11-1813-808',
 '12/3626/1617':'fuji12-3626-1617',
 '13/7252/3234':'fuji13-7252-3234',
 '13/7252/3235':'fuji13-7252-3235',
 '13/7253/3234':'fuji13-7253-3234',
 '13/7253/3235':'fuji13-7253-3235',
 '14/14505/6469':'fuji14-14505-6469',
};
export const snowline=(lat,lon=earth.origin?.[1])=>nearFuji(lat,lon)?2380:Math.max(0,5150-53*Math.abs(lat)-Math.max(0,Math.abs(lat)-46)*63);
export const earth={origin:null,tiles:new Map(),revision:0,farTiles:new Map(),farRevision:0};
export function local(x,z){return point(earth.origin,x-1.5,z-5.5)}
export function level(lat){return Math.max(9,Math.round(13+Math.log2(Math.cos(lat*rad)/.7)))}
const id=(z,x,y)=>z+'/'+((x%2**z+2**z)%2**z)+'/'+y;
const requests=new Map(),failed=new Map();
async function png(url,localFile){
 let src;
 try{
  const res=await fetch(url,{signal:AbortSignal.timeout(10000),referrerPolicy:'no-referrer'});
  if(!res.ok)throw Error(res.status);
  const im=new Image();
  im.src=localFile?'data:image/png;base64,'+(await res.text()).trim():(src=URL.createObjectURL(await res.blob()));
  await im.decode();
  const el=document.createElement('canvas');el.width=im.width;el.height=im.height;
  const ctx=el.getContext('2d');ctx.drawImage(im,0,0);
  const pixels=ctx.getImageData(0,0,el.width,el.height).data,grid=new Float32Array(pixels.length/4);
  for(let i=0;i<grid.length;i++)grid[i]=decode(pixels[4*i],pixels[4*i+1],pixels[4*i+2]);
  return grid;
 }finally{if(src)URL.revokeObjectURL(src)}
}
export async function overview(){
 earth.base=await png('/relief13.txt',true);
 earth.coasts=true;
}
export const inCanyon=(lat,lon)=>Math.abs(lat-36.105)<.16&&Math.abs(lon+112.11)<.28;
const canyonTiles={
 '10/192/401':'canyon10-192-401',
 '10/193/401':'canyon10-193-401',
 '11/386/803':'canyon11-386-803',
 '12/772/1606':'canyon12-772-1606',
 '12/772/1607':'canyon12-772-1607',
 '13/1544/3214':'canyon13-1544-3214',
 '13/1544/3215':'canyon13-1544-3215',
 '13/1545/3214':'canyon13-1545-3214',
 '13/1545/3215':'canyon13-1545-3215',
 '14/3089/6429':'canyon14-3089-6429',
 '14/3089/6430':'canyon14-3089-6430',
 '14/3090/6429':'canyon14-3090-6429',
 '14/3090/6430':'canyon14-3090-6430'
};
async function load(k,far=false){
 const tiles=far?earth.farTiles:earth.tiles;
 if(tiles.has(k)){
  const t=tiles.get(k);tiles.delete(k);tiles.set(k,t);return;
 }
 if(requests.has(k))return requests.get(k);
 if(failed.get(k)>Date.now())return;
 const here=fujiTiles[k]||canyonTiles[k]||{'13/4437/3167':'etna13','10/554/395':'etna10','12/2135/1457':'alps12','10/533/364':'alps10'}[k];
 const promise=png(here?'/'+here+'.txt':'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/'+k+'.png',!!here).then(data=>{
  if(data.length!==65536)throw Error('Kachelformat');
  tiles.set(k,data);
  if(tiles.size>(far?42:64))tiles.delete(tiles.keys().next().value);
  if(!far)earth.revision++;
 }).catch(()=>{failed.set(k,Date.now()+45000)}).finally(()=>requests.delete(k));
 requests.set(k,promise);return promise;
}
export async function stream(lat,lon){
 if(Math.abs(lat)>85.0511)return;
 const [u,v]=mercator(lat,lon),keys=[];
 const zoom=level(lat);
 for(const z of new Set([zoom,zoom-3,...(zoom===13&&Math.abs(lat-46)<.3&&Math.abs(lon-7.65)<.3?[12]:[])])){
  const n=2**z,x=Math.floor(u*n-.5),y=Math.floor(v*n-.5);
  for(let i=x;i<=x+1;i++)for(let j=y;j<=y+1;j++)if(j>=0&&j<n)keys.push(id(z,i,j));
 }
 if(nearFuji(lat,lon))keys.push(...Object.keys(fujiTiles));
 if(inCanyon(lat,lon))keys.push(...Object.keys(canyonTiles));
 await Promise.all([...new Set(keys)].map(k=>load(k)));
}
// Load the two coarser DEM levels independently of the simulation's height cache.
export async function panorama(lat,lon){
 if(Math.abs(lat)>85.0511)return;
 const [u,v]=mercator(lat,lon);
 const keys=new Set();
 for(const z of [level(lat)-7,level(lat)-5]){
  const n=2**z,x=Math.floor(u*n),y=Math.floor(v*n);
  for(let i=x-1;i<=x+1;i++)for(let j=y-1;j<=y+1;j++)if(j>=0&&j<n)keys.add(id(z,i,j));
 }
 async function next(){
  while(keys.size){const k=keys.values().next().value;keys.delete(k);await load(k,true)}
 }
 await Promise.all([next(),next(),next(),next()]);earth.farRevision++;
}
export function relief(lat,lon,detail=true,far=false){
 let h=sample(earth.base,720,360,(wrap(lon)+180)*2-.5,(90-lat)*2-.5,true);
 if(!detail||Math.abs(lat)>85.0511)return h;
 const [u,v]=mercator(lat,lon),zoom=level(lat);
 let coverage=0;
 const top=inCanyon(lat,lon)||nearFuji(lat,lon)?14:zoom;
 for(let z=zoom-(far?7:3);z<=top;z++){
  const tiles=z<zoom-3?earth.farTiles:earth.tiles;
  const n=2**z,x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),data=tiles.get(id(z,i,j));
  if(!data)continue;
  const px=(x-i)*256-.5,py=(y-j)*256-.5;
  const gap=Math.min(tiles.has(id(z,i-1,j))?256:px,tiles.has(id(z,i+1,j))?256:255-px,
   tiles.has(id(z,i,j-1))?256:py,tiles.has(id(z,i,j+1))?256:255-py);
  const f=Math.max(0,Math.min(1,gap/32));
  const weight=f*f*(3-2*f);
  h+=(sample(data,256,256,px,py)-h)*weight;
  if(z>=zoom-2)coverage=Math.max(coverage,weight);
 }
 if(earth.coasts&&coverage<1){
  const kind=surfaceKind(far?Math.round(lat*400)/400:lat,lon);
  const corrected=kind===1?Math.max(2,h):kind===0?Math.min(-2,h):h;
  h+=(corrected-h)*(1-coverage);
 }
 return h;
}
export function quality(lat,lon){
 if(Math.abs(lat)<85.0511){
  const [u,v]=mercator(lat,lon);
  for(let z=inCanyon(lat,lon)||nearFuji(lat,lon)?14:level(lat);z>=level(lat)-3;z--){
   if(earth.tiles.has(id(z,Math.floor(u*2**z),Math.floor(v*2**z))))return 'Raster ~'+Math.round(40030228*Math.cos(lat*rad)/256/2**z)+' m';
  }
 }
 return 'Grobrelief · ½°';
}
// Memoise six-metre samples for physics, plants, roads and repeated mesh queries.
const cache=new Map();
let revision=-1;
function vertex(x,z){
 if(revision!==earth.revision){cache.clear();revision=earth.revision}
 const key=x*4000001+z;
 let h=cache.get(key);
 if(h===undefined){
  h=relief(...local(x*6,z*6));
  // DEM water is often encoded at exactly sea level. Keep its bed below waves.
  if(h<.05)h=Math.min(-2.8,h);
  if(cache.size>480000)cache.clear();
  cache.set(key,h);
 }
 return h;
}
export function ground13(x,z){
 x/=6;z/=6;
 const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j;
 if(!u&&!v)return vertex(i,j);
 return (vertex(i,j)*(1-u)+vertex(i+1,j)*u)*(1-v)+(vertex(i,j+1)*(1-u)+vertex(i+1,j+1)*u)*v;
}
