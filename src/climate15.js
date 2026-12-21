import {surfaceKind} from './coast151.js';
import {inCanyon} from './geo13.js';
import zones from './zones15.js';
import {earth,local,snowline} from './geo13.js';

// The first byte of a run stores the class and two low bits of length - 1.
const pixels=new Uint8Array(3240*1620);
function decode(){
 const data=atob(zones);
 let pos=0;
 for(let i=0;i<data.length;){
  let c=data.charCodeAt(i++),id=(c&31)+1,n=(c>>5)&3,shift=2;
  while(c&128){c=data.charCodeAt(i++);n+=(c&127)<<shift;shift+=7}
  pixels.fill(id,pos,pos+n+1);pos+=n+1;
 }
 if(pos!==pixels.length)throw Error('Klimaraster unvollständig');
}
decode();
const codes='- Af Am As Aw BSh BSk BWh BWk Cfa Cfb Cfc Csa Csb Csc Cwa Cwb Cwc Dfa Dfb Dfc Dfd Dsa Dsb Dsc Dsd Dwa Dwb Dwc Dwd EF ET Meer'.split(' ');
const profiles=[];
function add(ids,name,color,rain,trees,grass,cold=1){
 for(const i of ids)profiles[i]={code:codes[i],id:i,name,color,rain,trees,grass,cold};
}
add([1],'Tropischer Regenwald','#367f43',.8,1,1,0);
add([2],'Tropischer Monsun','#479541',.62,1,1,0);
add([3,4],'Savanne','#c5ae58',.26,.19,.72,0);
add([5],'Heisse Steppe','#cda366',.14,.06,.22,0);
add([6],'Kalte Steppe','#b0a166',.18,.09,.36);
add([7],'Heisse Wüste','#edba6d',.022,0,0,0);
add([8],'Kältewüste','#caaa82',.046,0,.015);
add([9],'Feuchte Subtropen','#64994b',.48,.85,1,.15);
add([10,11],'Ozeanisches Klima','#7eaa5d',.4,.87,1,.65);
add([12,13,14],'Mittelmeerklima','#adad64',.26,.43,.68,.12);
add([15,16,17],'Subtropisches Hochland und Monsun','#71a54f',.45,.8,1,.32);
add([18,19,22,23,26,27],'Kontinentalklima','#78974d',.31,.85,.9);
add([20,21,24,25,28,29],'Taiga','#537a58',.3,1,.55);
add([30],'Eiswüste','#edf5fc',.14,0,0,1);
add([31],'Tundra','#989572',.25,0,.19,1);
add([32],'Meer und Küste','#80a25f',.35,.7,.8);
export function climate(lat,lon){
 const row=Math.max(0,Math.min(1619,Math.floor((90-lat)*9)));
 return profiles[pixels[row*3240+((Math.floor((lon+180)*9)%3240)+3240)%3240]];
}
export function zone(x,z){return earth.origin?climate(...local(x,z)):profiles[10]}
export function vegetation(x,z,tree){
 if(!earth.origin)return true;
 const c=zone(x,z);
 const v=Math.sin(x*43.713+z*79.11)*7352.61;
 if(inCanyon(...local(x,z)))return tree&&v-Math.floor(v)<.09;
 return v-Math.floor(v)<(tree?c.trees:c.grass);
}
export function weatherAt(p,day){
 if(!earth.origin)return {rain:.32,cold:1,season:day};
 const [lat,lon]=local(p.x,p.z),c=climate(lat,lon);
 const season=day+(lat<0?6:0),summer=Math.cos((season-4.5)*Math.PI/6);
 const dry=c.code[1]==='s'?summer:c.code[1]==='w'||c.id===2?-summer:0;
 const ice=c.id===30||p.y>snowline(lat,lon);
 return {rain:inCanyon(lat,lon)?.13:Math.min(.94,c.rain*(1-.83*dry)),cold:ice?1:c.cold,ice,season};
}

// Sea-level temperatures approximate the seasonal cycle. Live temperatures
// already include the elevation of the weather grid, so only apply the delta.
export function temperature(lat,y,day,live){
 const base=live?live.temp+.0065*live.elevation:
  28-55*Math.sin(lat*Math.PI/180)**2+Math.cos((day-4.5)*Math.PI/6)*Math.min(16,Math.abs(lat)*.24);
 return base-.0065*Math.max(0,y);
}
let sample,next=0,busy=false,revision=0;
export const meteo={on:false,status:'Klimasimulation'};
export function switchWeather(){
 meteo.on=!meteo.on;revision++;next=0;sample=null;
 meteo.status=meteo.on?'Wetter wird abgerufen …':'Klimasimulation';
}
export function conditions(p,day,guest){
 const w=weatherAt(p,day);
 const [lat,lon]=earth.origin?local(p.x,p.z):[47,7];
 const now=Date.now(),distance=sample?Math.hypot(p.x-sample.x,p.z-sample.z):Infinity;
 if(meteo.on&&!guest&&!busy&&now>=next&&(!sample||distance>12000||now-sample.time>=900000)){
  const {x,z}=p,id=revision;
  busy=true;next=now+60000;
  fetch('https://api.open-meteo.com/v1/forecast?latitude='+lat.toFixed(2)+'&longitude='+lon.toFixed(2)+'&current=temperature_2m,precipitation,snowfall,cloud_cover,weather_code,wind_speed_10m',{signal:AbortSignal.timeout(7000),referrerPolicy:'no-referrer'})
  .then(r=>r.json()).then(({current:c,elevation})=>{
   if(id!==revision)return;
   if(!c||![elevation,c.temperature_2m,c.precipitation,c.cloud_cover,c.snowfall].every(Number.isFinite))throw Error();
   sample={x,z,time:now,elevation,temp:c.temperature_2m,rain:c.precipitation>0||c.snowfall>0?Math.min(1,.24+c.precipitation*.28+c.snowfall):0,
    wind:c.wind_speed_10m??0,code:c.weather_code,snow:c.snowfall>0,cloud:c.cloud_cover/100,thunder:c.weather_code>=95};
   meteo.status='Open-Meteo · '+new Date().toLocaleTimeString('de-CH',{hour:'2-digit',minute:'2-digit'});
  }).catch(()=>{if(id===revision){sample=null;meteo.status='Offline · Klimasimulation'}}).finally(()=>busy=false);
 }
 const live=!guest&&distance<18000&&now-sample.time<1800000?sample:null;
 const temp=temperature(lat,p.y,w.season,live)+(!live&&inCanyon(lat,lon)?13:0);
 const snow=temp<=1||w.ice||p.y>=4000||!!live?.snow;
 return {...w,lat,live,temp,snow};
}

export function sunPosition(lat,hour,day){
 const a=(hour-12)*Math.PI/12,phi=lat*Math.PI/180;
 const tilt=.4091*Math.sin((day-1.5)*Math.PI/6);
 const c=Math.cos(tilt),s=Math.sin(tilt);
 return [-c*Math.sin(a),Math.sin(phi)*s+Math.cos(phi)*c*Math.cos(a),Math.sin(phi)*c*Math.cos(a)-Math.cos(phi)*s];
}
export function forecast(wx,day,hour,rain,y){
 const t=day*600;
 const cycle=Math.floor(t/126);
 const noise=n=>{const a=Math.sin(n*91.741)*7238.87;return a-Math.floor(a)};
 const roll=noise(cycle),gust=noise(cycle+38),front=wx.live;
 const morning=hour>4&&hour<9;
 const fog=front?[45,48].includes(front.code):rain<.12&&wx.rain>.16&&roll<(morning?.31:.065);
 const cloud=front?.cloud??(fog?.93:Math.min(1,roll**3*.96+rain*.93));
 const speed=front?.wind??(gust<.025&&rain>.7?125:4+gust*17+rain*(24+gust*52));
 const hail=!wx.snow&&(front?[96,99].includes(front.code):rain>.7&&gust>.88);
 const change=!front&&rain>.18&&rain<.68&&gust>.72;
 let name;
 if(speed>=118)name=y<4?'Orkan · Sturmflut':'Orkan';
 else if(hail)name='Unwetter · Hagel';
 else if(fog)name='Nebel';
 else if(wx.snow&&rain>.03)name=speed>48?'Schneesturm':'Schneefall';
 else if(front?.thunder||rain>.72)name=speed>62?'Unwetter · Sturm':'Gewitter';
 else if(change)name='Wetterkapriolen';
 else if(rain>.15)name=wx.temp<7?'Hundswetter':speed>34?'Sauwetter':'Regen';
 else if(speed>62)name='Sturm';
 else if(wx.temp>38)name='Extremhitze';
 else if(cloud>.5)name='Bewölkt';
 else if(cloud>.23)name='Heiter';
 else if(y>1200)name='Kaiserwetter';
 else name=['Traumwetter','Prachtwetter','Bilderbuchwetter','Bombenwetter'][cycle%4];
 return {name,fog,cloud,speed,hail};
}

const swatches=profiles.map(c=>c&&[1,3,5].map(i=>parseInt(c.color.slice(i,i+2),16)));
const ice151=[227,238,243],rim151=[188,113,72];
export function atlasTone(lat,lon,h){
 const id=climate(lat,lon).id;
 const land=surfaceKind(lat,lon);
 if(land===2)return [43,126,161];
 if(!land){h=Math.min(0,h);return [15,Math.max(28,65+h*.005),Math.max(49,88+h*.005)]}
 if(id===30||h>snowline(lat,lon)&&id!==31&&id!==32)return ice151;
 if(inCanyon(lat,lon))return rim151;
 if(id===32)return [125,155,95];
 return swatches[id];
}
