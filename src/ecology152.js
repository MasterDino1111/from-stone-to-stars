import {suitable} from './habitat161.js';
import {earth} from './geo13.js';
import {chase,members} from './hunt152.js';
import {catalog,byPlace,biome} from './species152.js';
const hash=n=>{const v=Math.sin(n*31.27+2.37)*8173.55;return v-Math.floor(v)};
export const airborne=a=>['crow','eagle','owl','parrot','gull','toucan'].includes(a.shape);
export const aquatic=a=>['reef','ocean','lake'].includes(a.place)&&!airborne(a)&&!(a.shape==='duck'&&a.place!=='lake');
export const swimmer=a=>aquatic(a)&&!['duck','swan','otter'].includes(a.shape);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const heading=(a,b)=>Math.atan2(a.z-b.z,b.x-a.x);
export const food=(a,b)=>a!==b&&['p','f'].includes(a.diet)&&!['p','f'].includes(b.diet)&&
 (a.diet==='f'?aquatic(b):aquatic(a)===aquatic(b))&&(!airborne(b)||airborne(a))&&b.size<=a.size*1.42;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
export function createGroup(id,a,x,z,t){
 const r=hash(id),size=a.count;
 return {id,a,x,z,homeX:x,homeZ:z,angle:r*6.28,n:size,young:0,born:0,energy:.32+r*.35,
  next:t+60+hash(id+1)*165,activity:'Unterwegs',speed:0,phase:r*13,forage:1};
}
export function migrate(g,t){
 const season=Math.floor(t/1800)%4;
 const heading=season*Math.PI/2+hash(g.id)*1.2;
 const r=g.a.count>=3?27:10;
 return {x:g.homeX+Math.cos(heading)*r,z:g.homeZ-Math.sin(heading)*r};
}
export function step(groups,t,dt,canMove,events,players=[],sample){
 for(const g of groups){
  members(g);
  if(!g.n){
   if(g.parent==null&&t>=g.next){g.n=g.solo?1:Math.min(2,g.a.count);g.energy=.56;g.next=t+150;g.x=g.homeX;g.z=g.homeZ}
   continue;
  }
  const {a}=g,air=airborne(a),water=aquatic(a),hunter=a.diet==='p'||a.diet==='f';
  let child,mate,neighbour,gap=Infinity,target,threat,reach=air?42:30,danger=16;
  for(const b of groups){
   if(g===b||!b.n||Math.abs(b.x-g.x)>42||Math.abs(b.z-g.z)>42)continue;
   const d=distance(g,b);
   if(b.a===a&&d<24&&!b.young)mate=b;
   if(b.parent===g.id&&b.young&&d<32)child=b;
   if(d<gap&&d<1.1+(a.size+b.a.size)*1.18&&aquatic(b.a)===water&&airborne(b.a)===air){gap=d;neighbour=b}
   if(d<reach&&g.energy<.59&&food(a,b)){target=b;reach=d}
   if(d<danger&&b.energy<.59&&food(b.a,a)){threat=b;danger=d}
  }
  const nocturnal=['owl','fox','lynx','badger','Fennek','hedgehog'].includes(a.shape);
  const night=t%600<135||t%600>485;
  const resting=!water&&night!==nocturnal&&hash(g.id+Math.floor((t+hash(g.id)*11)/11))<.57;
  const startled=!hunter&&!air&&!water&&players.find(p=>!p.env&&Math.abs(p.y-g.y)<6&&distance(g,p)<8+a.size*2);
  if(startled){g.flee=t+2.2;g.away=heading(startled,g)}
  let aim=g.angle,speed=0;
  const dest=migrate(g,t),far=distance(g,dest);
  if(!air&&!water&&sample){
   g.thirst=Math.min(1,(g.thirst??hash(g.id+1)*.84)+dt/115);
   if(g.thirst>.69&&!(g.searchTime>t)){
    g.searchTime=t+12;g.pond=null;
    for(let i=0;i<20;i++){
     const angle=i*2.4,r=2+i*.78,x=g.x+r*Math.cos(angle),z=g.z+r*Math.sin(angle);
     if(sample(x,z).wet){g.pond={x,z};break}
    }
   }
  }
  const person=chase(g,t,players);
  if(person){
   aim=heading(g,person);speed=water?5.8:4.8;g.activity='Angriff';
   const d=distance(g,person);
   if(water)g.depth=Math.min(-.48,person.y-.26);
   if(d<1.25+a.size*.59&&Math.abs(person.y-(water?g.depth:g.y))<2.35&&!(g.cool>t)){
    g.cool=t+2.4;person.hit?.(Math.min(.26,.07+a.size*.067),g);
   }
  }else if(g.flee>t){
   aim=g.away;speed=3.4+Math.min(2,a.size);g.activity='Flucht';
  }else if(threat){
   aim=heading(threat,g);speed=3.6;g.activity='Flucht';
   }else if(neighbour){
   aim=heading(neighbour,g);speed=1.5;g.activity='Weicht aus';
  }else if(child&&distance(g,child)>5){
   aim=heading(g,child);speed=1.8;g.activity='Behütet Jungtier';
  }else if(g.young&&mate&&distance(g,mate)>4){
   aim=heading(g,mate);speed=1.65;g.activity='Folgt Muttertier';
  }else if(g.pond){
   if(distance(g,g.pond)>2.5){aim=heading(g,g.pond);speed=1.2;g.activity='Sucht Wasser'}
   else {g.activity='Trinkt';g.thirst-=dt*.39;if(g.thirst<=.1)g.pond=null}
  }else if(resting){g.activity='Ruht'}
  else if(target&&distance(g,target)<distance(g,{x:g.homeX,z:g.homeZ})+31&&distance(g,{x:g.homeX,z:g.homeZ})<54){
   aim=heading(g,target);speed=3.8+Math.min(1,g.n*.18);g.activity='Jagd';
   if(reach<1.2+a.size*.48&&target.n){
    target.n--;members(target);if(target.young)target.young--;
    if(!target.n)target.next=t+240;
    g.energy=1;events('Jagd',g,target);
   }
  }else if(!hunter&&g.energy<.78&&g.forage>.15&&!air&&(t+hash(g.id)*9)%9<2.4){
   aim+=Math.sin(t+g.id)*.35;speed=water?.62:.23;
   g.activity=water?'Nahrungssuche':'Frisst';g.energy+=dt*.023;g.forage-=dt*.015;
  }else if(far>13){
   aim=heading(g,dest);speed=air?4.5:1.2;g.activity='Wanderung';
  }else{
   aim=heading(g,dest)+1.43;speed=air?4:water?1:.53;
   g.activity=air?'Kreist':water?'Schwimmt':hunter?'Auf der Pirsch':'Unterwegs';
  }
  if(air&&!resting)speed=Math.max(3,speed);
  if(!hunter&&air)g.energy+=dt*.004;
  g.forage=Math.min(1,g.forage+dt*(speed?.006:.001));
  g.energy=clamp(g.energy-dt*(resting?.00045:.0016+speed*.00018),0,1);
  if(water&&earth.pollution16>.2)g.energy=Math.max(0,g.energy-dt*earth.pollution16*.04);
  if(!person)delete g.depth;
  if(g.young&&t-g.born>350)g.young=0;
  if(t>=g.next){
   const cap=Math.max(3,a.count+2);
   if(g.solo&&water&&earth.pollution16>.6&&g.energy<.08){g.n=0;events('Abwanderung',g)}
   else if(g.solo&&mate&&!g.young&&g.slot===0&&g.energy>.52&&!threat){
    const child=groups.find(c=>c.parent===g.id&&!c.n);
    if(child){Object.assign(child,{n:1,young:1,born:t,x:g.x+1.8,z:g.z,energy:.55,next:t+420});g.energy-=.18;events('Nachwuchs',g)}
   }else if(g.energy>.52&&g.n>=2&&g.n<cap&&!g.young&&!threat){
    g.n++;g.young=1;g.born=t;g.energy-=.18;events('Nachwuchs',g);
   }else if(g.energy<.04&&g.n>1){g.n--;g.energy=.31;g.young=0;events('Abwanderung',g)}
   g.next=t+160+hash(g.id+t)*130;
  }
  const turn=Math.atan2(Math.sin(aim-g.angle),Math.cos(aim-g.angle));
  g.angle+=clamp(turn,-dt*2.8,dt*2.8);
  g.speed=speed;
  const x=g.x+speed*dt*Math.cos(g.angle),z=g.z-speed*dt*Math.sin(g.angle);
  if(speed&&canMove(a,x,z,g)){g.x=x;g.z=z;g.phase+=speed*dt*3.4}
  else if(speed){
   g.speed=0;
   for(const delta of [1.2,-1.2,2.9]){
    const u=g.x+Math.cos(g.angle+delta)*speed*dt,v=g.z-Math.sin(g.angle+delta)*speed*dt;
    if(!canMove(a,u,v,g))continue;
    g.x=u;g.z=v;g.angle+=delta;g.speed=speed;g.phase+=speed*dt*3.4;break;
   }
  }
 }
}
export function ecology(sample){
 const groups=new Map(),seen={},log=[];
 let last,active=[],key='',clock=0;
 function events(label,g,b){
  log.unshift({time:clock,label,name:g.a.name,prey:b?.a.name});log.length=Math.min(14,log.length);
 }
 function validHome(a,g){
  const s=sample(g.homeX,g.homeZ);
  return suitable(a,s)&&(s.wet||s.y<0||biome(s.lat,s.lon,s.id,s.y)===a.place);
 }
 function seed(i,j,t){
  const id=i*999983+j,r=hash(id),x=i*32+4+hash(id+2)*24,z=j*32+4+hash(id+3)*24;
  const site=sample(x,z),where=site.wet?'lake':site.y<.05?Math.abs(site.lat)<26&&r<.72?'reef':'ocean':biome(site.lat,site.lon,site.id,site.y);
  const pool=byPlace[where].filter(a=>suitable(a,site));
  if(!pool.length)return null;
  const a=pool[Math.floor(hash(id+87+site.lat*.03)*pool.length)];
  return createGroup(id,a,x,z,t);
 }
 function canMove(a,x,z,g){
  const s=sample(x,z);
  if(!suitable(a,s))return false;
  if(airborne(a))return true;
  if(a.place==='lake')return s.wet;
  if(aquatic(a))return s.y< -Math.max(.65,a.size*.65);
  return !s.wet&&s.y>.05&&Math.abs(s.y-sample(g.x,g.z).y)<1.3;
 }
 function update(p,t,players=[]){
  const zones=[p,...players.filter(v=>!v.env&&v!==p)].map(v=>[Math.round(v.x/32),Math.round(v.z/32)]);
  const next=zones.flat().join(',');
  if(next!==key){
   key=next;active=[];
   const used=new Set();
   for(const [cx,cz] of zones)for(let i=cx-2;i<=cx+2;i++)for(let j=cz-2;j<=cz+2;j++){
    const k=i+','+j;
    if(used.has(k))continue;
    used.add(k);
    const base=groups.get(k)||seed(i,j,t);
    if(!base)continue;
    const count=Math.min(4,base.a.count);
    for(let slot=0;slot<count+(count>1?1:0);slot++){
     const key=slot?k+':'+slot:k;
     let g=groups.get(key);
     if(!g&&!slot)g=base;
     if(!g){
      const id=base.id+slot/8,angle=hash(base.id+31)*6.28+slot*2.4;
      const r=7+hash(id+43)*9;
      const x=base.homeX+r*Math.cos(angle),z=base.homeZ+r*Math.sin(angle);
      if(slot<count&&!canMove(base.a,x,z,base))continue;
      g=createGroup(id,base.a,x,z,t);
      if(slot===count){g.n=0;g.parent=base.id}
     }
     g.solo=true;g.slot=slot;g.n=Math.min(1,g.n);g.young=Math.min(g.young,g.n);
     groups.delete(key);groups.set(key,g);active.push(g);
    }
   }
   while(groups.size>Math.max(160,active.length))groups.delete(groups.keys().next().value);
  }
  if(last===undefined||t<last||t-last>1)last=t;
  while(t-last>=.125){clock=last+=.125;step(active,clock,.125,canMove,events,players,sample)}
  for(const g of active)g.y=sample(g.x,g.z).y;
  return active;
 }
 function save(){
  return {seen,log,groups:Array.from(groups,([k,g])=>[k,{...g,a:g.a.name}]).slice(-160)};
 }
 function load(data){
  if(!data)return;
  groups.clear();key='';last=undefined;
  for(const a of catalog)if(data.seen?.[a.name])seen[a.name]=data.seen[a.name];
  for(const [k,g] of (data.groups||[]).slice(-160)){
   const a=catalog.find(a=>a.name===g.a);
   if(a&&Number.isFinite(g.x+g.z+g.angle+g.phase+g.energy+g.n)&&suitable(a,sample(g.x,g.z))&&validHome(a,g))groups.set(k,{...g,a,n:clamp(g.n,0,12)});
  }
  log.splice(0,log.length,...(data.log||[]).slice(0,14));
 }
 return {update,save,load,seen,log,get last(){return last},get active(){return active}};
}
