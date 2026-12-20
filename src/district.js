import {plan42,apartments,address,listHouse} from './living42.js';
import {price,occupants,skill,payRate,societyMonth,syncHomes,neighborhood,supports} from './town40.js';
import {height,isWater,inIsland} from './terrain.js';
import {reserved} from './mountain.js';
import {spend} from './research36.js';

export const W=11,H=9,month=300;
export const tools={
 X:['Bestand','◩','#444e6d'],'.':['Frei','·','#19323d'],F:['Boden','▪','#a38160'],W:['Wand','▰','#e6d6b8'],G:['Fenster','▤','#86cfe2'],D:['Tür','⇥','#e7a440'],
 T:['Tisch','▦','#be7950'],C:['Stuhl','h','#d5b064'],B:['Tafel','▣','#287566'],S:['Bett','▱','#829ee3'],R:['Regal','▥','#875239'],L:['Licht','✦','#ffdb72'],P:['Pflanze','♣','#70bf77'],K:['Herd','◉','#797789'],A:['Tresen','═','#bf6d83']
};
export const kinds=['Wohnhaus','Schulhaus','Klinik','Restaurant','Laden','Bibliothek','Werkstatt','Freier Bau','Gärtnerei','Bäckerei','Hotel','Feuerwache','Post'];
export const wishes=[
 ['Mira','Ich möchte ein helles Zimmer zum Lesen.',{S:1,R:1,L:1,G:2}],
 ['Noah & Lea','Wir ziehen zusammen. Können wir zu zweit essen?',{S:2,T:1,C:2,K:1}],
 ['Elif','Ich wünsche mir viele Pflanzen und ein Fenster am Bett.',{S:1,P:3,G:1}],
 ['Luca','Ich brauche einen Arbeitsplatz mit Bücherregalen.',{S:1,C:1,T:1,R:2,L:1}],
 ['Familie Aoki','Wir brauchen Platz für drei und eine Küche.',{S:3,G:2,K:1,T:1,C:3}],
 ['Sofia','Ich brauche ein Atelier mit viel Licht.',{G:4,L:2,T:2,C:1,S:1}],
 ['Ben','Ich liebe Pflanzen und koche selber.',{K:1,S:1,P:2,T:1}],
 ['Nina & Tim','Wir wollen ein Lesezimmer mit zwei Sesseln.',{S:2,C:2,R:3,L:2}],
 ['Jonas','Ich wünsche mir einen Arbeitsraum mit Tafel.',{S:1,B:1,T:1,C:1,G:2}],
 ['Familie Frei','Wir brauchen vier Betten und zwei Esstische.',{S:4,T:2,C:4,K:1}]
];
export const teachers=[['Nina Frei',1,6],['Ben Roth',2,10],['Sofia Keller',3,15],['Jonas Graf',4,21],['Aiko Meier',5,28],['Tim Berger',2,10],['Mila Arif',4,21],['Noé Simon',3,15]];
// [profession, workplace, base wage, service value per skill level]
export const roles=[
 ['Lehrkraft',1,4,0],['Arzt',2,9,6],['Pflegefachkraft',2,5,5],['Koch',3,5,6],['Servicekraft',3,3,5],
 ['Verkäufer',4,4,6],['Lagerist',4,4,5],['Bibliothekar',5,4,4],['Forscher',5,8,5],
 ['Mechaniker',6,6,6],['Elektriker',6,6,6],['Gärtner',8,3,5],['Florist',8,3,5],
 ['Bäcker',9,4,6],['Rezeptionist',10,4,5],['Hauswart',10,3,5],['Feuerwehrkraft',11,5,4],['Postbote',12,3,5]
];
export const applicants=teachers.map(t=>[...t,0]);
for(let r=1;r<roles.length;r++){
 const names=['Lina','Ali','Anna','Louis','Maja','Emil','Mara','Leo','Luna','Matteo','Clara','Finn','Liam','Sara','Simon','Nora','Ayla'];
 for(const skill of [2,4]){
   const name=names[(r+(skill===4?6:0))%names.length]+' '+['Weiss','Rossi','Kuhn','Haller','Müller','Brun','Suter'][r%7];
   applicants.push([name,skill,roles[r][2]+skill*3,r]);
 }
}
const requirements=[{S:1},{B:1,T:1,C:1},{S:2,L:1,R:1},{K:1,C:2,T:1},{A:1,R:2},{R:3,T:1,C:1},{T:2,L:1},{},{P:4,T:1},{K:1,T:1,R:1},{S:2,A:1,L:1},{R:1,L:1,T:1},{A:1,R:1,T:1}];
export const district=s=>s.journey.district??={sites:[],serial:0,seconds:0,months:0,staff:[],paid:{},history:[]};
export function example(kind=0){
 const a=Array(W*H).fill('.'),set=(x,z,v)=>a[x+z*W]=v;
 for(let x=1;x<=9;x++)for(let z=1;z<=7;z++)set(x,z,x===1||x===9||z===1||z===7?'W':'F');
 for(const x of [3,7]){set(x,1,'G');set(x,7,'G');}
 set(5,7,'D');
 if(kind===1){
   for(let z=1;z<8;z++)set(5,z,'W');
   for(const x of [3,7]){
     set(x,7,'D');set(x,2,'B');
     for(const k of [-1,1]){set(x+k,4,'T');set(x+k,5,'C');}
   }
 }else{
   let i=0;
   for(const [k,n] of Object.entries(kind===0?{S:1,L:1,R:1}:requirements[kind]))
     for(let j=0;j<n;j++)set(2+i++,2,k);
 }
 return a.join('');
}
function adj(i){return [i%W?i-1:-1,i%W<W-1?i+1:-1,i>=W?i-W:-1,i<W*(H-1)?i+W:-1];}
const add=(d,k,n=1)=>d[k]=(d[k]||0)+n;
export function survey(code,kind){
 if(typeof code!=='string'||code.length!==W*H||[...code].some(k=>!Object.hasOwn(tools,k))||!Number.isInteger(kind)||!kinds[kind])throw Error('Ungültiger Grundriss');
 const rooms=[],counts={},bill={},seen=new Set(),access=new Set(),errors=[];
 for(let i=0;i<code.length;i++){
   const k=code[i];if(k==='.')continue;add(counts,k);
   if(k==='X'){if(kind!==7)errors.push('Bestand nur im freien Bau einbinden.');continue;}add(bill,'holz',k==='F'?1:2);
   if(k==='G')add(bill,'glas');if(k==='W'||k==='K')add(bill,'stein');
   if(k==='D'&&adj(i).some(j=>j<0||code[j]==='.'))access.add(i);
 }
 for(const i of access)for(const j of adj(i))if('FD'.includes(code[j]))access.add(j);
 for(let i=0;i<code.length;i++){
   if(seen.has(i)||'.WGD'.includes(code[i]))continue;
   const tiles=new Set([i]),items={},chairs=[],tables=new Set();
   let closed=true,open=false,board=false;
   for(const t of tiles){
     seen.add(t);add(items,code[t]);
     if(access.has(t)&&code[t]==='F')open=true;
     if(code[t]==='C')chairs.push(t);
     if(code[t]==='T')tables.add(t);
     if(code[t]==='B'&&adj(t).some(j=>access.has(j)))board=true;
     for(const j of adj(t)){
       if(j<0||code[j]==='.')closed=false;
       else if(!'WGD'.includes(code[j]))tiles.add(j);
     }
   }
   let seats=0;
   for(const c of chairs){
     const table=adj(c).find(j=>tables.has(j));
     if(table!=null&&adj(c).some(j=>access.has(j))){seats++;tables.delete(table);}
   }
   rooms.push({items,open,closed,seats:closed&&open&&board?seats:0,board});
 }
 if(!counts.F)errors.push('Freie Bodenfläche einplanen.');
 if(!rooms.length)errors.push('Zeichne einen Innenraum.');
 const gap=[...code].some((k,t)=>k==='.'&&[-W-1,-W+1,W-1,W+1].some(d=>Math.abs(t%W-(t+d)%W)===1&&code[t+d]&&!'.WGD'.includes(code[t+d])));
 if(gap||rooms.some(r=>!r.closed))errors.push('Die Aussenwand hat eine Lücke.');
 if(rooms.some(r=>!r.open))errors.push('Jeder Raum braucht einen freien Weg durch eine Tür nach draussen.');
 const inside=Object.assign({},counts);
 for(const [k,n] of Object.entries(requirements[kind]))if((inside[k]||0)<n)errors.push('Fehlt · '+(n-(inside[k]||0))+' × '+tools[k][0]);
 const classes=rooms.filter(r=>r.seats>0),seats=classes.reduce((n,r)=>n+r.seats,0);
 if(kind===1&&!seats)errors.push('Tafel und Stuhl am Tisch brauchen je einen freien Zugang im gleichen Raum.');
 return {rooms,counts,bill,errors,seats,classes};
}
// The first bed is included in the base price. Credit only a limited number of each furnishing.
const premiums={G:[800,8],R:[1200,4],L:[1000,6],S:[2000,4],K:[4000,2],T:[1600,3],C:[800,6],P:[600,6],B:[900,2],A:[1100,2]};
export function appraisal({rooms,counts}){
 const sizes=rooms.map(r=>Object.values(r.items).reduce((sum,n)=>sum+n,0));
 const area=sizes.reduce((sum,n)=>sum+n,0);
 const space=Math.max(1,area-1)*1000;
 const layout=Math.min(3,Math.max(0,sizes.filter(n=>n>=4).length-1))*6000;
 let interior=0;
 for(const [key,[price,limit]] of Object.entries(premiums)){
   const qty=Math.max(0,(counts[key]||0)-(key==='S'?1:0));
   interior+=price*Math.min(limit,qty);
 }
 return {area,space,layout,interior,value:Math.min(100000,space+layout+interior)};
}
export function offer(site,i){
 const want=wishes[i];if(!want||site.kind!==0)return null;
 const a=survey(site.code,0),missing=[];
 let total=0,met=0;
 for(const [k,n] of Object.entries(want[2])){
   const have=Math.min(n,a.counts[k]||0);
   total+=n;met+=have;
   if(have<n)missing.push((n-have)+' × '+tools[k][0]);
 }
 if(i===2){
   total++;
   if([...site.code].some((k,t)=>k==='S'&&adj(t).some(j=>site.code[j]==='G')))met++;
   else missing.push('Bett am Fenster');
 }
 const valid=!a.errors.length;
 const percent=valid?Math.round(met*100/total):0;
 const {value}=appraisal(a);
 return {valid,ratio:met/total,percent,value,price:valid?Math.floor(value*met/total):0,missing:[...a.errors,...missing]};
}
export const fits=(site,i)=>offer(site,i)?.percent===100;
export function plotCheck(w,d,a){
 let low=Infinity,high=-Infinity;
 for(let i=0;i<W*H;i++){
   if(a.code[i]==='.')continue;
   const x=a.x+i%W,z=a.z+Math.floor(i/W),k=x+','+z;
   if(a.code[i]==='X'){
     if(!w.at(x,z))return 'Bestandsfeld ohne Gebäude bei '+x+' / '+z;
     continue;
   }
   if(w.at(x,z)||w.nodeTiles?.has(k)||w.slabs?.has(k)||w.roofs?.has(k)||w.stackAt?.(x,z)?.length||w.floors?.has(k)||w.cityTiles?.get(k)?.site.id!=null&&w.cityTiles.get(k).site.id!==a.id)return 'Belegt bei '+x+' / '+z;
   if(!inIsland(x,z)||isWater(x+.5,z+.5)||reserved(x,z))return 'Wasser oder Fels bei '+x+' / '+z;
   const y=height(x+.5,z+.5);low=Math.min(y,low);high=Math.max(high,y);
   if(high-low>.55)return 'Gelände zu steil.';
 }
 a.y=high+.06;return '';
}
export function findPlot(w,d,p,a){
 const x=Math.floor(p.x)-5,z=Math.floor(p.z)-4;
 for(let n=0;n<=28;n++)for(let dz=-n;dz<=n;dz++)for(let dx=-n;dx<=n;dx++){
   if(Math.max(Math.abs(dx),Math.abs(dz))!==n||Math.hypot(dx,dz)>30)continue;
   const b={...a,x:x+dx,z:z+dz};
   if(Math.abs(dx)<=5&&Math.abs(dz)<=4)continue;
   if(!plotCheck(w,d,b))return b;
 }
}
export function indexSites(w,d){
 w.cityTiles=new Map();
 for(const site of d?.sites||[])for(let i=0;i<W*H;i++){
   const k=site.code[i];if(k!=='.'&&k!=='X')w.cityTiles.set((site.x+i%W)+','+(site.z+Math.floor(i/W)),{site,k});
 }
}
export function costs(plan,old){
 const bill={...plan.bill};
 if(old){const paid=survey(old.code,old.kind).bill;for(const k in bill)bill[k]=Math.max(0,bill[k]-(paid[k]||0));}
 return bill;
}
export function buildSite(s,w,pos,a){
 const d=district(s),old=d.sites.find(o=>o.id===a.id);
 if(!Number.isInteger(a.x)||!Number.isInteger(a.z)||Math.hypot(a.x+5-pos.x,a.z+4-pos.z)>32)return 'Baustelle zu weit entfernt.';
 if(!old&&d.sites.length>=64)return '64 Grundstücke belegt.';
 const check=survey(a.code,a.kind);
 const level=a.level||0;
 if(level&&(!old||!Number.isInteger(level)||level<1||level>(old.floors||0)))return 'Stockwerk fehlt.';
 if(old&&old.kind===0&&occupants(old).length>apartments({...old,...(level?{plans:{...old.plans,[level]:a.code}}:{code:a.code})}).length)return 'Für jede Familie ein Schlafzimmer erhalten.';
 if(old&&old.floors){
   const same=[...a.code].every((k,i)=>'X.'.includes(k)||'X.'.includes(old.code[i])?k===old.code[i]:old.code[i]==='D'?k==='D':true);
   if(!same)return 'Aussenmass, Bestand und Lifttüren erhalten.';

 }
 if(check.errors.length)return check.errors[0];
 if(!level&&old?.res!=null&&offer(a,old.res).percent<old.sale.percent)return 'Die Bewohner brauchen ihre Ausstattung.';
 if(old?.floors&&(check.counts.W||0)<7+old.floors)return 'Tragende Wände erhalten.';
 if(old?.construction)return 'Zuerst den Ausbau abschliessen.';
 if(old&&old.kind!==a.kind)return 'Gebäudetyp beibehalten.';
 if(old&&(a.x!==old.x||a.z!==old.z))return 'Beim Umbau bleibt der Standort erhalten.';
 const reason=plotCheck(w,d,a);if(reason)return reason;
 const local=Math.floor(pos.x)-a.x,row=Math.floor(pos.z)-a.z;
 if(local>=0&&local<W&&row>=0&&row<H&&!'.FDX'.includes(a.code[local+row*W]))return 'Du stehst im Bauweg.';
 if(level){
   if(!spend(s,costs(check,{...old,code:plan42(old,level)})))return 'Material fehlt.';
   (old.plans??={})[level]=a.code;if(old.kind===0)listHouse(old);return '';
 }
 if(!spend(s,costs(check,old)))return 'Material fehlt.';
 const site={id:old?.id??++d.serial,x:a.x,z:a.z,y:a.y,kind:a.kind,code:a.code,name:String(a.name||'').trim().slice(0,22)||kinds[a.kind],paint:a.paint|0,res:old?.res};
 if(w.buildings)site.location=neighborhood(w,d,site);
 if(old)Object.assign(old,site);else d.sites.push(site);
 if(site.kind===0){
   if(!old){site.listing=1;site.wait42=30;}
   listHouse(old||site);
 }
 indexSites(w,d);return '';
}
export function contract(s,op,id,i){
 const d=district(s),b=d.sites.find(a=>a.id===id);
 if(!b)return 'Grundstück fehlt.';
 if(op==='give'&&!occupants(b).length&&!d.sites.some(o=>occupants(o).some(f=>f.i===i))&&b.res==null&&offer(b,i)?.valid&&!d.paid[i]&&!d.sites.some(o=>o.res===i)){
   const deal=price(b,i);if(!b.families?.length)delete b.families;b.res=i;b.sale=deal;b.listing=0;delete b.bid;d.paid[i]=true;s.money+=deal.price;syncHomes(d);
   return wishes[i][0]+' ist eingezogen · '+deal.percent+' % · +'+deal.price+' Taler';
 }
 if(op==='hire'&&applicants[i]&&!d.staff.some(t=>t.i===i)){
   const role=applicants[i][3];
   if(b.kind!==roles[role][1])return 'Falscher Arbeitsplatz.';
   const taken=d.staff.filter(t=>t.id===id&&applicants[t.i][3]===role).length;
   if(taken>=(role===0?survey(b.code,1).classes.length:1))return 'Alle Stellen dieses Berufs sind besetzt.';
   if(d.staff.length>=32)return 'Maximal 32 Verträge.';
   d.staff.push({i,id,balance:0,active:false});return 'Vertrag abgeschlossen.';
 }
 if(op==='fire'){
   d.staff=d.staff.filter(t=>t.i!==i||t.id!==id);
   if(b.kind===1){d.places=0;d.learning=0;
     for(const q of d.pay||[])if(q.role===0&&d.staff.some(t=>t.i===q.i&&t.active)){d.places+=q.places;d.learning+=q.skill*q.places;}}
   return 'Vertrag beendet.';
 }
 if(op==='remove'&&!occupants(b).length&&b.res==null&&!d.staff.some(t=>t.id===id)){d.sites=d.sites.filter(o=>o!==b);return 'Gebäude abgebaut.';}
 return 'Wünsche oder Vertrag prüfen.';
}
export function monthly(s,d){
 let total=0,places=0,learning=0,income=0;
 for(const q of d.pay||[]){
   const t=d.staff.find(t=>t.i===q.i);
   if(!t)continue;
   t.active=q.places>0&&s.money>=q.wage;
   if(!t.active)continue;
   s.money-=q.wage;t.balance+=q.wage;total+=q.wage;
   if(q.role===0){places+=q.places;learning+=q.places*q.skill;}
   else income+=q.income;
 }
 s.money+=income;
 d.months++;d.places=places;d.learning=learning;
 d.history.unshift({month:d.months,total,places,learning,income});d.history.length=Math.min(12,d.history.length);
 for(const b of d.sites)if(b.res!=null&&learning>0){
   b.education=Math.min(100,(b.education||0)+Math.min(5,learning)*2);
   learning=Math.max(0,learning-5);
 }
 societyMonth(s,d);
}
export function tickDistrict(s,dt,visualOnly=false){
 const d=s.journey.district;if(!d)return false;
 d.travel=(d.travel||0)+dt;
 if(d.travel>=2){
   const steps=Math.floor(d.travel/2);d.travel%=2;
   for(const p of d.people||[]){p.step=(p.step+steps)%p.route.length;p.xyz=p.route[p.step];}
 }
 if(visualOnly){d.seconds=Math.min(month,d.seconds+dt);return false;}
 d.seconds+=dt;let changed=false;
 while(d.seconds>=month){d.seconds-=month;monthly(s,d);changed=true;}
 return changed;
}
// A shared path consists only of walkable floor tiles. Save the actual 3D position too.
export function routeFor(b,start=0){
 const floors=[...b.code].flatMap((k,i)=>k==='F'?[i]:[]);
 const route=[floors[start%floors.length]],visited=new Set(route);
 while(route.length<10){
   const next=adj(route.at(-1)).find(i=>!visited.has(i)&&b.code[i]==='F');
   if(next==null)break;
   visited.add(next);route.push(next);
 }
 return route.concat(route.slice(1,-1).reverse()).map(i=>[b.x+i%W+.5,b.y,b.z+Math.floor(i/W)+.5]);
}
export function syncPeople(d){
 const list=[];
 for(const b of d.sites){
   const ids=b.kind===0?(b.res!=null?['h'+b.res]:occupants(b).map(f=>'h'+f.i)):d.staff.filter(t=>t.id===b.id).map(t=>'t'+t.i);
   ids.forEach((key,i)=>{
     const room=b.kind===0?address(b,i):{level:0};
     const route=routeFor({...b,code:plan42(b,room.level)},i*7),old=d.people?.find(p=>p.key===key),step=(old?.step||0)%route.length;
     list.push({key,route,step,xyz:route[step],site:b.id,...room});
   });
 }
 d.people=list;
 const demand=d.sites.reduce((n,b)=>n+Math.max(occupants(b).length,b.res!=null?1:0),0);
 d.pay=d.staff.map(t=>{
   const b=d.sites.find(s=>s.id===t.id),rank=skill(t),wage=payRate(t),role=applicants[t.i][3];
   if(role!==0)return {i:t.i,wage,skill:rank,role,places:1,income:Math.min(demand,rank)*roles[role][3]};
   const n=d.staff.filter(x=>x.id===t.id).sort((a,b)=>skill(b)-skill(a)).indexOf(t);
   const room=survey(b.code,1).classes.sort((a,b)=>b.seats-a.seats)[n];
   return {i:t.i,wage,skill:rank,role,places:Math.min(room?.seats||0,rank+1),income:0};
 });
}
export function expertise(d,...roles){
 return d?.staff?.reduce((n,t)=>n+(t.active&&roles.includes(applicants[t.i][3])?skill(t):0),0)||0;
}
