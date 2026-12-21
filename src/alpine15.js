import * as T from 'three';
import {box,bake} from './workshop.js';
import {height} from './terrain.js';
import {freshwater} from './map14.js';
import {ITEMS} from './data.js';

const metal='#334752',red='#d94d30',gold='#ffc65a',wood='#a16b42',oak='#d7a065',stone='#818785',light='#ffefbb';
const lineType=k=>['lift','chair180','rack180'].includes(k);
export const catalogue={
 tent194:['Expeditionszelt',{segel:2,seil:2,holz:4}],
 rope194:['Seilanker',{seil:2,eisen:1}],
 weather194:['Wetterstation',{eisen:3,kupfer:2,steuerung:1}],
 quake194:['Seismograf',{eisen:4,kupfer:3,steuerung:1}],
 drone194:['Drohnenplatz',{rotorblatt:4,akkupack:1,steuerung:1}],
 lab194:['Forschungsstation',{stahl:8,steuerung:2,glas:4,akkupack:1}],
 chair180:['Sessellift',{eisen:5,holz:3,seil:3}],
 rack180:['Zahnradbahn',{eisen:8,stahl:4,zahnrad:4}],
 lift:['Gondelstation',{eisen:8,holz:10,kupfer:3}],
 shelter:['Schutzhütte',{holz:12,stein:4}],
 pavilion:['Pavillon',{holz:8}],
 pergola:['Pergola',{holz:6}],
 bench:['Panoramabank',{holz:3}],
 table:['Picknicktisch',{holz:5}],
 arch:['Tor mit Querbalken',{holz:4}],
 fence:['Holzzaun',{holz:2}],
 wall:['Trockenmauer',{stein:5}],
 marker:['Wanderwegweiser',{holz:2}],
 light:['Laternenpfahl',{holz:2,glas:1,eisen:1}],
 rack:['Skiständer',{holz:3}],
 planter:['Blumenkasten',{holz:2,erde:1}],
 flag:['Gipfelfahne',{eisen:1,holz:2}]
};
function model(k){
 if(lineType(k))k="lift";
 const g=new T.Group(),part=(...a)=>box(g,...a);
 const beam=(x,z,h=2.6,c=wood)=>part(c,x,h/2,z,.16,h,.16);
 if(k==='tent194'||k==='lab194'){
  const lab=k==='lab194',cloth=lab?'#438779':'#db7227';
  for(const side of [-1,1]){
   const wall=part(cloth,side*(lab?1.55:1.04),lab?1.23:1.14,0,.1,lab?2.52:2.57,3.4);
   if(!lab)wall.rotation.z=side*.4;
   part(metal,side*.52,2.35,0,1.21,.12,3.54,side*-.23);
   for(const end of [-1,1])part(metal,side*1.46,.25,end*1.62,.08,.62,.08);
  }
  if(lab){
   part('#e0ece7',0,2.54,0,3.4,.15,3.6);
   part('#1a3341',0,2.66,0,2.3,.12,1.64);
   for(let x=-1;x<1.1;x+=.4)part('#739db1',x,2.74,0,.027,.01,1.6);
   for(const s of [-1,1])part(cloth,s*1.09,1.23,1.64,.9,2.5,.12);
   part(wood,0,.82,-1.13,2.2,.12,.67);for(const x of [-.86,.86])part(metal,x,.41,-1.13,.1,.82,.4);
   part(metal,0,1.23,-1.22,1.32,.75,.16);part('#80d6ce',0,1.24,-1.12,1.16,.57,.04);
   for(let i=0;i<11;i++)part('#2b575f',-.49+.096*i,1.18,-1.09,.048,.09+.24*Math.abs(Math.sin(i)),.025);
  }else{
   part(cloth,0,1.1,-1.63,1.28,2.2,.12);
   part('#314d61',-.55,.12,-.26,.68,.2,1.92);part('#d9d7bb',-.55,.26,-.98,.57,.16,.35);
   part(gold,0,2.1,0,.19,.25,.19);
  }
 }else if(k==='drone194'){
  part(metal,0,.08,0,2,.16,2);
  for(const s of [-1,1]){part(gold,s*.68,.17,0,.12,.02,1.48);part(gold,0,.17,s*.68,1.48,.02,.12)}
  part('#e2eae4',0,.32,0,.48,.2,.37);
  for(const x of [-.4,.4])for(const z of [-.4,.4]){part(metal,x/2,.32,z/2,.47,.05,.46);part('#222e34',x,.44,z,.49,.05,.13)}
 }else if(k==='rope194'){
  for(const x of [-.35,.35]){part(metal,x,.55,0,.11,1.14,.11);part(red,x,1.1,0,.16,.11,.16)}
  for(let i=0;i<6;i++)part(gold,0,.51+i*.07,0,.94,.058,.22);
 }else if(k==='weather194'||k==='quake194'){
  part(stone,0,.17,0,1.19,.34,1.19);
  part(metal,0,.68,0,.91,.76,.68);part('#92e7df',0,.71,.35,.7,.4,.04);
  if(k==='weather194'){
   part(light,0,1.95,0,.09,2.6,.09);
   part(red,.39,2.68,0,.76,.35,.06);
   for(const x of [-.43,.43]){part(metal,x/2,3.29,0,.49,.06,.06);part(light,x,3.33,0,.2,.18,.19)}
  }else{
   for(const x of [-.34,.34])part(light,x,1.52,0,.055,.98,.055);
   part(metal,0,2,0,.81,.06,.08);part(gold,0,1.7,0,.04,.61,.04);part(red,0,1.41,0,.29,.28,.26);
  }
 }else
 if(['lift','shelter','pavilion','pergola'].includes(k)){
  const lift=k==='lift',h=lift?3.5:2.7,w=lift?2.45:1.56;
  for(const s of [-1,1])for(const t of [-1,1])beam(s*w,t*1.42,h,lift?metal:wood);
  for(const s of [-1,1])part(oak,s*w,h,0,.21,.2,3.3);
  if(k==='pergola'){
   for(let i=-4;i<=4;i++)part(wood,0,h+.08,i*.4,3.65,.12,.16);
  }else{
   part(lift?red:metal,0,h+.17,0,w*2+.66,.22,3.52);
   part(lift?light:oak,0,h+.3,0,w*2+.36,.06,3.25);
   for(const s of [-1,1])part(gold,s*(w-.16),h-.14,0,.12,.1,2.5);
  }
  if(k==='shelter'){
   for(let i=0;i<11;i++){
    part(i%2?wood:oak,0,.13+i*.245,-1.42,3.16,.23,.15);
    for(const s of [-1,1])if(i<5||i>8)part(wood,s*w,.13+i*.245,0,.15,.23,2.83);
   }
  }
  if(lift){
   part(metal,0,3,0,4.8,.16,.27);
   for(const s of [-1,1])part(red,s*1.22,2.88,0,.48,.22,.6);
  }
 }else if(k==='bench'||k==='table'){
  for(const s of [-1,1]){
   const z=k==='table'?s*.81:0;
   part(oak,0,.46,z,2.3,.14,.46);
   for(const t of [-1,1])part(wood,t*.86,.22,z,.17,.44,.37);
   if(k==='bench'){part(wood,0,.91,-.25,2.3,.42,.14);break}
   part(wood,s*.72,.42,0,.19,.85,.76);
  }
  if(k==='table')part(oak,0,.86,0,2.3,.15,1);
 }else if(k==='arch'||k==='fence'){
  for(const s of [-1,1])beam(s*1.15,0,k==='arch'?2.7:1.18);
  for(const y of k==='arch'?[2.63]:[.48,.96])part(oak,0,y,0,2.7,.19,.15);
 }else if(k==='wall'){
  for(let i=0;i<4;i++)for(let j=-1;j<=1;j++)part(i%2?stone:'#686d70',j*.8+(i%2)*.16,.16+i*.305,0,.78,.3,.5);
 }else if(k==='rack'){
  for(const s of [-1,1])beam(s*.88,0,1.24);
  part(wood,0,1,0,1.95,.17,.18);
  for(let i=-3;i<=3;i++)if(i)part(i>0?red:'#3693a6',i*.2,.96,.19,.14,1.9,.1,.05);
 }else if(k==='planter'){
  part(wood,0,.23,0,1.7,.46,.52);
  for(let i=-4;i<=4;i++){
   part('#478449',i*.18,.56,0,.06,.32,.06);
   part(i%2?gold:red,i*.18,.74+.07*Math.sin(i),0,.16,.18,.19);
  }
 }else{
  beam(0,0,2.7,k==='marker'?wood:metal);
  if(k==='flag')part(red,.59,2.31,0,1.2,.72,.06);
  if(k==='light'){part(light,0,2.51,0,.47,.55,.47);part(metal,0,2.84,0,.65,.12,.65)}
  if(k==='marker')for(const s of [-1,1]){
   part(gold,s*.44,2+s*.22,0,1.2,.28,.1);
   part(gold,s*1.04,2+s*.22,0,.2,.2,.1,.785);
  }
 }
 return bake(g);
}
export function liftModel19(kind,color=red){return cabin(color,kind,true)}
function cabin(color,kind,raw=false){
 const g=new T.Group();
 if(kind==='chair180'){
  box(g,color,0,.49,0,1.48,.13,.62);box(g,metal,0,.77,-.29,1.48,.59,.1);
  for(const s of [-1,1])box(g,metal,.72*s,1.56,0,.07,2.17,.07);
  box(g,metal,0,2.66,0,1.55,.13,.12);box(g,metal,0,.93,.39,1.47,.07,.09);
  box(g,metal,0,.73,.19,.055,.42,.055);
  return raw?g:bake(g);
 }
 if(kind==='rack180'){
  box(g,metal,0,-.11,0,1.78,.21,2.64);
  for(const sign of [-1,1])for(const end of [-1,1])box(g,metal,.56*sign,-.19,end*.68,.16,.18,.47);
 }
 box(g,metal,0,-.08,0,1.84,.16,1.75);
 box(g,color,0,2.22,0,1.94,.2,1.87);
 if(kind!=='rack180')box(g,metal,0,2.48,0,.16,.48,.16);
 for(const a of [-1,1]){
  box(g,color,a*.86,.38,0,.13,.8,1.72);
  box(g,color,0,.32,a*.84,1.7,.67,.12);
  box(g,light,0,.65,a*.86,1.7,.07,.13);
  for(const b of [-1,1])box(g,metal,a*.83,1.43,b*.79,.1,1.52,.1);
 }
 return raw?g:bake(g);
}
// Twin cabins stay on opposite tracks. The profile is fixed at construction.
export function route(a,b,ground=height){
 const d=Math.hypot(b.x-a.x,b.z-a.z);
 if(d<12||d>600)return {error:'Stationen müssen 12 bis 600 m auseinanderliegen.'};
 const rail=a.k==='rack180';
 if(rail&&Math.abs(b.y-a.y)>d*.48)return {error:'Für die Zahnradbahn ist die Strecke zu steil.'};
 const n=Math.ceil(d/2),ys=[];
 for(let i=0;i<=n;i++){
  const f=i/n,h=ground(a.x+(b.x-a.x)*f,a.z+(b.z-a.z)*f);
  if(rail&&i>0&&i<n){
   if(h<0||Math.abs(h+.2-ys[i-1])>d/n*.48)return {error:'Die Bahn braucht durchgehend flaches Land. Versetze die zweite Station.'};
   ys.push(h+.2);continue;
  }
  ys.push(i===0?a.y+.2:i===n?b.y+.2:Math.max(h,0)+Math.min(8,1.45*Math.min(i,n-i)));
 }
 for(let i=1;i<=n;i++)ys[i]=Math.max(ys[i],ys[i-1]-2.6);
 for(let i=n-1;i>=0;i--)ys[i]=Math.max(ys[i],ys[i+1]-2.6);
 if(ys[0]>a.y+.21||ys[n]>b.y+.21)return {error:'Zu steil. Versetze die Station vom Hang weg.'};
 if(rail&&Math.abs(ys[n]-ys[n-1])>d/n*.48)return {error:'Die Zufahrt ist zu steil.'};
 const length=Math.hypot(d,b.y-a.y);
 return {a,b,ys,d,angle:Math.atan2(b.x-a.x,b.z-a.z),duration:Math.max(6,length/(rail?5:a.k==='chair180'?3.5:7))};
}
export function timetable(r,t){
 const half=r.duration+8,phase=t%(half*2),q=phase%half;
 const f=Math.max(0,(q-8)/r.duration),s=f*f*(3-2*f);
 return {u:phase<half?s:1-s,wait:q<8?0:half-q,depart:Math.floor(t/half)*half+8+(q>=8?half:0)};
}
export function location(r,f,side=0){
 const {a,b,ys,angle}=r,v=f*(ys.length-1),i=Math.floor(v);
 return new T.Vector3(a.x+(b.x-a.x)*f+side*Math.cos(angle),ys[i]+((ys[i+1]??ys[i])-ys[i])*(v-i),a.z+(b.z-a.z)*f-side*Math.sin(angle));
}
import {dress} from './parts19.js';
export const liftKey19=r=>'lift:'+r.a.k+':'+r.a.x+':'+r.a.z;
function railway(r,root,code){
 const set=new T.Group();root.add(set);
 for(const p of [r.a,r.b]){
  const g=model('lift');g.position.copy(p);g.rotation.y=r.angle;set.add(g);
 }
 const cars=[];
 for(const side of [-1,1]){
  const rail=r.a.k==='rack180';
  if(rail){
   for(const shift of [-.54,0,.54]){
    const line=r.ys.map((_,i)=>location(r,i/(r.ys.length-1),side*1.21+shift).add(new T.Vector3(0,-.14,0)));
    set.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(line),line.length*2,shift?.045:.076,5,false),cable));
   }
   const sleepers=new T.Group();set.add(sleepers);
   for(let i=0;i<r.d;i+=.84){
    const p=location(r,i/r.d,side*1.21);
    box(sleepers,wood,p.x,p.y-.186,p.z,1.65,.105,.22);
    sleepers.children.at(-1).rotation.y=r.angle;
   }
   bake(sleepers);
  }else{
  const points=r.ys.map((_,i)=>location(r,i/(r.ys.length-1),side*1.21).add(new T.Vector3(0,2.72,0)));
  set.add(new T.Mesh(new T.TubeGeometry(new T.CurvePath().copy(Object.assign(new T.CurvePath(),{curves:points.slice(1).map((p,i)=>new T.LineCurve3(points[i],p))})),points.length*2,.047,5,false),cable));
  }
  const car=dress(cabin(side<0?red:'#22889b',r.a.k,!!code),code);set.add(car);car.rotation.y=r.angle;cars.push(car);
 }
 if(r.a.k==='rack180')return cars;
 const poles=new T.Group();set.add(poles);
 for(let i=13;i<r.ys.length-5;i+=13){
  const p=location(r,i/(r.ys.length-1)),y=height(p.x,p.z);
  const g=new T.Group();g.position.set(p.x,y,p.z);g.rotation.y=r.angle;poles.add(g);
  box(g,metal,0,(p.y-y+2.92)/2,0,.36,p.y-y+2.92,.36);
  box(g,metal,0,p.y-y+2.94,0,3.2,.24,.33);
  box(g,stone,0,.37,0,1.1,.74,1.1);bake(g);
 }
 return cars;
}
const cable=new T.MeshStandardMaterial({color:metal});
export function drawAlps(w,j,t){
 const nodes=j.alps||[],routes=j.lifts||[],key=[nodes.length,routes.length,j.base15?.x,j.base15?.z,j.rev15].join('/');
 if(w.alpineKey!==key){
  w.alpineKey=key;
  w.alpine?.removeFromParent();w.alpine?.traverse(o=>o.geometry?.dispose());
  const root=w.alpine=new T.Group();w.root.add(root);
  for(const p of j.base15?[...nodes,j.base15]:nodes){
   const g=model(p.k);g.position.copy(p);g.rotation.y=p.angle;root.add(g);
  }
  w.cars=routes.map(r=>railway(r,root,j.details19?.[liftKey19(r)]));
 }
 routes.forEach((r,i)=>{
  const {u}=timetable(r,t);
  w.cars[i].forEach((car,id)=>car.position.copy(location(r,id?1-u:u,id?1.21:-1.21)));
 });
}
export function station(j,p,t){
 for(const r of j.lifts||[])for(const end of [0,1]){
  const base=end?r.b:r.a;
  if(Math.hypot(p.x-base.x,p.z-base.z,p.y-base.y)>3.6)continue;
  const {wait,depart}=timetable(r,t);
  const name=r.a.k==='chair180'?'Sessellift':r.a.k==='rack180'?'Zahnradbahn':'Gondel';
  return {r,end,depart,event:{text:wait?name+' anfordern · '+Math.ceil(wait)+' s':name+' einsteigen'}};
 }
}
export function ride(p,t){
 const {r,end,depart}=p.gondola15;
 if(t>=depart+r.duration){
  const h=end?r.a:r.b;p.pos.set(h.x,h.y+.15,h.z);p.gondola15=null;
 }else if(t>=depart-8){
  const {u}=timetable(r,t),side=(timetable(r,depart+.001).u>.5)!==!!end?1.21:-1.21;
  p.pos.copy(location(r,side>0?1-u:u,side));p.face=r.angle-Math.PI/2+end*Math.PI;
 }
 if(r.a.k==='chair180'&&p.legL&&p.gondola15){p.legL.rotation.z=p.legR.rotation.z=1.25;p.armL.rotation.z=p.armR.rotation.z=1}
 p.vy=0;p.visY=p.pos.y;p.obj.position.copy(p.pos);p.obj.rotation.y=p.face;
}
function radius(k){return lineType(k)?2.5:['tent194','lab194','shelter','pavilion','pergola'].includes(k)?1.6:['light','marker','flag'].includes(k)?.36:1.1}
function sites(j){return [...(j.alps||[]),...(j.base15?[j.base15]:[]),...(j.lifts||[]).flatMap(r=>[r.a,r.b])]}
export function covered15(j,p){
 return sites(j).some(q=>['tent194','lab194','shelter','pavilion','lift'].includes(q.k)&&Math.hypot(q.x-p.x,q.z-p.z)<radius(q.k)&&p.y<q.y+2.7);
}
export function obstacle15(j,x,z){
 for(const q of j.alps||[]){
  const a=x-q.x,b=z-q.z,c=Math.cos(q.angle),s=Math.sin(q.angle);
  const u=Math.abs(a*c-b*s),v=a*s+b*c;
  if(q.k==='tent194'&&u<1.6&&Math.abs(v)<1.6&&(u>.83||v< -1.3))return true;
  if(q.k==='lab194'&&u<1.78&&Math.abs(v)<1.81&&(u>1.32||v<-.69||v>1.4&&u>.49))return true;
  if(q.k==='shelter'&&u<1.77&&Math.abs(v)<1.6&&(u>1.31||v< -1.15))return true;
  if(['wall','fence','rack','planter','table','bench'].includes(q.k)&&u<1.24&&Math.abs(v)<(q.k==='table'?1:.4))return true;
 }
 return false;
}
export function construct(state,w,p,k){
 const j=state.journey,base=j.base15,inv=state.inv;
 if(k==='remove'){
  const nearest=sites(j).map(o=>({o,d:Math.hypot(o.x-p.pos.x,o.z-p.pos.z)})).sort((a,b)=>a.d-b.d)[0];
  if(!nearest||nearest.d>4)return 'Gehe näher an das Bauteil.';
  const q=nearest.o;
  if(q===base)delete j.base15;
  else if(lineType(q.k))j.lifts=j.lifts.filter(r=>{if(q!==r.a&&q!==r.b)return true;if(j.details19)delete j.details19[liftKey19(r)];return false});
  else j.alps.splice(j.alps.indexOf(q),1);
  j.rev15=(j.rev15||0)+1;
  return;
 }
 if(!Object.hasOwn(catalogue,k))return 'Unbekanntes Bauteil.';
 if(lineType(k)&&base&&base.k!==k)return 'Zuerst die angefangene Strecke fertigstellen.';
 const lift=lineType(k),r=radius(k),d=lift?0:r+1.35;
 const x=Math.round(p.pos.x+d*Math.cos(p.face)),z=Math.round(p.pos.z-d*Math.sin(p.face)),y=height(x,z);
 const q={k,x,z,y,angle:p.face-Math.PI/2};
 if((j.alps?.length||0)>=180&&!lift||lift&&(j.lifts?.length||0)>=12)return 'Baulimit erreicht.';
 if(y<.1||freshwater(x,z))return 'Wähle trockenen Boden.';
 if(sites(j).some(o=>Math.hypot(o.x-x,o.z-z)<r+radius(o.k)))return 'Halte mehr Abstand zu anderen Bauten.';
 for(let a=Math.floor(x-r);a<x+r;a++)for(let b=Math.floor(z-r);b<z+r;b++){
  if(Math.abs(height(a+.5,b+.5)-y)>1.65)return 'Zu steil. Ebne den Platz mit K.';
  const n=w.nodeTiles.get(a+','+b);
  if(w.at(a,b)||n&&!n.map14&&n.amount>0)return 'Bauplatz zuerst räumen.';
 }
 const path=lift&&base?route(base,q):null;
 if(path?.error)return path.error;
 const cost=catalogue[k][1];
 if(!state.creative){
  if(Object.entries(cost).some(([id,n])=>!(inv[id]>=n)))return 'Es fehlt Material.';
  for(const [id,n] of Object.entries(cost))inv[id]-=n;
 }
 if(path){(j.lifts??=[]).push(path);delete j.base15}
 else if(lift)j.base15=q;
 else (j.alps??=[]).push(q);
}
export function alpineMenu(state,w,p,save,toast,dig){
 const dlg=document.createElement('dialog');dlg.id='alps15';
 const base=state.journey.base15;
 dlg.innerHTML='<header><strong>Bergbau & Ausflugsziele</strong><button type="button" aria-label="Schliessen">×</button></header><p>Station am Standort setzen. Dann 12–600 m weiter dieselbe Bahn erneut wählen. Mit E einsteigen. Andere Teile entstehen vor dir.</p><div></div>';
 document.body.append(dlg);dlg.onclose=()=>dlg.remove();
 dlg.querySelector('button').onclick=()=>dlg.close();
 dlg.onkeydown=e=>e.stopPropagation();
 const grid=dlg.querySelector('div');
 function button(name,info,on){
  const b=document.createElement('button'),sub=document.createElement('small');
  b.textContent=name;sub.textContent=info;b.append(sub);b.onclick=on;grid.append(b);return b;
 }
 button('Seitwärts graben','2 m in Blickrichtung · auch mit 4 × K',()=>{dlg.close();dig()});
 for(const [k,[name,cost]] of Object.entries(catalogue)){
  const text=Object.entries(cost).map(([id,n])=>n+' '+(ITEMS[id]?.name||id)).join(' · ');
  const label=lineType(k)&&base?.k===k?'Zweite Station · '+Math.round(Math.hypot(base.x-p.pos.x,base.z-p.pos.z))+' m':name;
  const b=button(label,state.creative?'Kreativmodus':text,()=>{
   const error=construct(state,w,p,k);dlg.close();
   if(error)return toast(error,true);
   save();toast(lineType(k)?(base?'Bahn fährt · mit E einsteigen':'Erste Station steht. Zweiten Standort wählen.') :name+' gebaut.');
  });
  if(!state.creative&&Object.entries(cost).some(([id,n])=>!(state.inv[id]>=n)))b.className='missing';
 }
 button('Nächstes Teil entfernen','Bis 4 m · ganze Bahn bei Station · ohne Erstattung',()=>{
  if(!confirm('Nächstes Bergbauteil oder die ganze Gondelbahn ohne Erstattung entfernen?'))return;
  const error=construct(state,w,p,'remove');dlg.close();if(error)return toast(error,true);save();
 });
 dlg.showModal();
}
