import {rabbit,deer} from './animals.js';
import {pack,unpack} from './hunt152.js';

function actors(a){
 a.ensureFox();
 return [
  ...Array.from({length:26},(_,i)=>[a.rabbits[i]?.o,'Hase',{fleisch:1,fell:1},a.rabbits[i]]),
  ...Array.from({length:14},(_,i)=>[a.deer[i]?.o,'Reh',{fleisch:3,fell:2},a.deer[i]]),
  [a.predator.o,'Fuchs',{fleisch:1,fell:1}],
  ...a.flocks.flatMap(f=>f.birds.map(v=>[v.o,'Singvogel',{vogelfeder:1}])),
  ...a.gulls.map(v=>[v.o,'Möwe',{vogelfeder:2,fleisch:1}]),
  ...a.butterflies.map(v=>[v.o,'Schmetterling',{fluegelstaub:1}]),
  [a.fish,'Fisch',{nahrung:1,schuppe:1}]
 ];
}
export function packLife(a,wild,mobs,seq){
 const legacy=[];
 actors(a).forEach(([o],i)=>{
  if(!o?.visible)return;
  const {x,y,z}=o.position;
  legacy.push([i,Math.round(x*100),Math.round(y*100),Math.round(z*100),Math.round(o.rotation.y*100),Math.round(o.scale.x*100)]);
 });
 return {a:'life152',seq,r:a.rabbits.length,d:a.deer.length,legacy,groups:pack(wild.sim.active),mobs:mobs?.packet()||[],log:wild.sim.log.slice(0,4)};
}
export function receiveLife(net,e,a,wild,mobs){
 if(e.seq<=net.seq)return;
 net.seq=e.seq;
 net.remote=unpack(e.groups,net.remote);
 wild.sim.log.splice(0,14,...e.log);
 mobs?.receive(e.mobs);
 for(const [list,n,make] of [[a.rabbits,Math.min(e.r,26),rabbit],[a.deer,Math.min(e.d,14),()=>deer(false)]]){
  while(list.length<n){
   const o=make();a.scene.add(o);
   list.push({o,home:o.position.clone(),target:o.position.clone(),rest:1,hop:0,maturity:1,call:8,speed:0,walk:0,graze:0});
  }
  while(list.length>n)list.pop().o.removeFromParent();
 }
 const all=actors(a);
 for(const [o] of all)if(o)o.visible=false;
 for(const [i,x,y,z,angle,size] of e.legacy){
  const o=all[i]?.[0];if(!o)continue;
  o.visible=true;o.scale.setScalar(size/100);
  const to=o.userData.dest152={x:x/100,y:y/100,z:z/100,angle:angle/100};
  if(o.position.distanceToSquared(to)>25)o.position.copy(to);
 }
}
export function updateLegacy(net,a,dt,guest,t,p){
 net.targets=[];
 actors(a).forEach(([o,name,loot,original],i)=>{
  if(!o)return;
  const data=o.userData;
  if(guest){
   const to=data.dest152;
   if(!to){o.visible=false;return}
   const f=1-Math.exp(-dt*15);
   o.position.lerp(to,f);
   o.rotation.y+=Math.atan2(Math.sin(to.angle-o.rotation.y),Math.cos(to.angle-o.rotation.y))*f;
   if(original)for(const ch of o.children)ch.visible=o.position.distanceToSquared(p)<42**2;
   if(data.wings){const flap=Math.sin(t*14)*.71;data.wings[0].rotation.x=flap;data.wings[1].rotation.x=-flap}
  }else if(data.down152){
   if(data.down152>t)o.visible=false;
   else{delete data.down152;data.hp152=undefined}
  }
  if(!o.visible)return;
  net.targets.push({id:'l'+i,name,loot,o,original,x:o.position.x,y:o.position.y,z:o.position.z});
 });
}
