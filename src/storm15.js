import {earth} from './geo13.js';
import {toGame} from './map14.js';
import {zone} from './climate15.js';

export const vents=[['Ätna',37.748,14.999],['Vesuv',40.821,14.426],['Anak Krakatau',-6.1009,105.4233],['Mauna Loa',19.475,-155.608],['Fuji',35.3606,138.7274]];
export const hazards=['Ausbruch','Seebeben','Erdrutsch','Tornado','Sandsturm','Schneesturm','Orkan','Hitzewelle','Hagelsturm'];
export function crater15(origin=earth.origin){
 if(!origin)return;
 for(const [name,lat,lon] of vents){
  const [x,z]=toGame(origin,lat,lon);
  if(Math.max(Math.abs(x),Math.abs(z))<490)return {name,x:Math.round(x),z:Math.round(z)};
 }
}
export function naturalHazard(p,wx,i){
 const climate=zone(p.x,p.z);
 const dry=climate.id>=5&&climate.id<=8;
 const options=wx?.snow?['Schneesturm','Orkan','Erdrutsch']:dry?['Sandsturm','Hitzewelle','Tornado']:['Hagelsturm','Orkan','Tornado','Erdrutsch','Erdbeben'];
 if(p.y<12)options.unshift('Seebeben');
 if(crater15())options.unshift('Ausbruch');
 return options[i%options.length];
}
export function stormWeather(name,wx,f){
 switch(name){
  case 'Schneesturm':wx.snow=true;wx.temp=Math.min(-4,wx.temp);break;
  case 'Hitzewelle':wx.temp=Math.max(40,wx.temp+12);wx.snow=false;break;
  case 'Sandsturm':f.fog=true;break;
  case 'Hagelsturm':f.hail=true;wx.snow=false;break;
  case 'Tornado':case 'Orkan':break;
  default:return;
 }
 f.name=name;
 f.cloud=name==='Hitzewelle'?.02:.97;
 f.speed=({Orkan:128,Tornado:98,Sandsturm:75,Schneesturm:84,Hagelsturm:56,Hitzewelle:8})[name];
 return ['Hitzewelle','Sandsturm'].includes(name)?0:1;
}
// The storm path is anchored when the front forms, so moving away works.
export function stormEffects(s,p,t,ground,particles){
 if(!s?.left||!s.front15)return;
 const f=s.front15,k=s.event,age=t-f.start;
 if(k==='Tornado'){
  const x=f.x+age*3-26,z=f.z+12+5*Math.sin(age*.4),y=Math.max(0,ground(x,z));
  for(let i=0;i<38;i++){
   const v=Math.random(),r=1.4+v*v*13,a=Math.random()*2*Math.PI;
   particles.emit('soft',1,{x:x+Math.cos(a)*r,y:y+v*52,z:z+Math.sin(a)*r,vx:-Math.sin(a)*r*1.6,vz:Math.cos(a)*r*1.6,
    vy:5,life:.44,size:3.5+r*.7,r:.19,gg:.21,b:.25,a:.54,fade:1});
  }
  particles.dust(x,y+.2,z,7,'#a4987f');
 }else if(k==='Sandsturm'){
  particles.emit('soft',20,{},()=>({x:p.x-23+Math.random()*33,y:p.y+Math.random()*12,z:p.z+Math.random()*38-19,
   vx:18,vy:.6,vz:1,life:1.35,size:3+Math.random()*8,r:.83,gg:.51,b:.21,a:.18,fade:1}));
 }else if(k==='Ausbruch'){
  const vent=crater15();if(!vent)return;
  const {x,z}=vent,y=ground(x,z)+1;
  particles.emit('soft',5,{x,y,z},()=>({vx:2+Math.random()*4,vy:14+Math.random()*12,vz:Math.random()*7-3.5,
   life:6,size:4,grow:3.2,r:.19,gg:.16,b:.15,a:.66,fade:1}));
  particles.emit('glow',6,{x,y,z},()=>({vx:Math.random()*18-9,vz:Math.random()*18-9,vy:15+Math.random()*19,g:13,life:4,size:.55,r:1,gg:.28,b:.025,ground:true}));
 }
}
