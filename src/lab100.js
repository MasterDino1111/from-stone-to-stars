import {inspect,compile,run} from './invent.js';
import {machineStep50,launch50,lab} from './world50.js';
import {spend} from './research36.js';

export function simulate100(plan,light,rain){
 const info=inspect(plan);
 if(info.fault)throw Error(info.fault);
 const o={kind:'rig',plan,x:0,z:0,phase:0,wear:0,power:0,active:true},v={items:[o]},s={inv:{kohle:4}};
 const w={daylight:light,at:()=>null};let seconds=0,peak=20;
 for(let i=0;i<480;i++){
   machineStep50(s,v,o,.25,o,rain,w);
   if(o.running)seconds+=.25;
   peak=Math.max(peak,o.temp);
 }
 return {seconds,peak:Math.round(peak),coal:4-s.inv.kohle,charge:Math.round(o.charge),mass:Math.round(info.kg),rpm:Math.round(info.rpm)};
}
export function execute100(code,sensors){
 const vm={};const rows=compile(code);
 for(let i=0;i<8;i++)run(rows,vm,sensors);
 return vm;
}
export function rocket100(count,load){
 if(!Number.isInteger(count)||count<1||count>4||!Number.isInteger(load)||load<0||load>20)throw Error('1–4 Stufen und 0–20 Tonnen wählen.');
 let mass=1+load,delta=0;const burns=[];
 for(let i=0;i<count;i++){
   const dry=1+i,fuel=5*(i+1),total=mass+dry+fuel;
   const speed=3400*Math.log(total/(mass+dry));
   burns.unshift({mass:total,fuel,speed:Math.round(speed)});delta+=speed;mass=total;
 }
 return {mass,burns,delta:Math.round(delta),bill:{treibstoff:burns.reduce((n,b)=>n+b.fuel,0),motor:count,stahl:count*2}};
}
export function lift100(s,count,load){
 const r=rocket100(count,load),v=lab(s);
 if(r.delta<7800)return 'Zu wenig Geschwindigkeit. Reduziere die Nutzlast oder ergänze Stufen.';
 if(v.orbit.length>=16)return 'Alle 16 Umlaufbahnen sind belegt.';
 const bill={...r.bill,motor:r.bill.motor+2,stahl:r.bill.stahl+6,chip:2,kabel:4};
 if(load)bill.eisenerz=load;
 if(!spend(s,bill))return 'Material fehlt.';
 launch50({...s,creative:true},400,.01,28);
 const o=v.orbit.at(-1);o.launch100={...r,load,started:v.clock};
 return 'Start gelungen · Satellit '+v.orbit.length+' im Orbit';
}
export function poll100(d){
 const c=d.soc;if(!c)return;
 const list=d.sites.flatMap(b=>b.families||[]);
 if(!list.length)return;
 if(!c.council100||d.months>=c.council100.next){
   const counts=[0,0,0];
   for(const f of list)counts[(f.cash<500||f.complaint70==='Miete')?0:f.kids?1:2]++;
   const winner=counts.indexOf(Math.max(...counts));
   c.council100={next:d.months+12,counts,winner};
   c.news.unshift('Wahl · '+['Wohnen','Bildung','Umwelt'][winner]+' gewinnt mit '+counts[winner]+' Stimmen.');
   c.news.length=Math.min(c.news.length,20);
 }
 const vote=c.council100;
 if(vote.winner===2&&c.seven)c.seven.air=Math.max(0,(c.seven.air||0)-list.length);
 for(const f of list){
   if(vote.winner===1&&f.kids)f.education=Math.min(100,(f.education||0)+2);
   if(vote.winner===0&&!f.owner&&f.cash<500&&c.bank>=20&&c.aid100){c.bank-=20;f.cash+=20;}
   if(f.complaint70!==f.lastComplaint100){
     const history=f.memory100??=[];
     history.unshift('Monat '+d.months+' · '+(f.complaint70||'Beschwerde erledigt'));
     history.length=Math.min(6,history.length);f.lastComplaint100=f.complaint70;
   }
 }
}
export function festival100(s,d){
 const c=d.soc,people=d.sites.flatMap(b=>b.families||[]);
 if(c.festival100===d.months||!people.length)return 'Ein Fest pro Monat mit mindestens einem Haushalt.';
 if(s.money<200||!spend(s,{nahrung:people.length}))return '200 Taler und eine Nahrung pro Haushalt nötig.';
 s.money-=200;c.festival100=d.months;
 for(const f of people){f.joy=Math.min(100,f.joy+12);f.relation=Math.min(100,(f.relation||0)+8);}
 c.news.unshift('Stadtfest · '+people.length+' Haushalte feiern zusammen.');return c.news[0];
}
