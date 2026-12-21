import {vehicles180,road180,ships} from './vehicles180.js';
import {utilityCars,devices,heavy} from './build170.js';
// Shared by the vehicle editor, free construction mode and flight controls.
export const aircraft=['cargo162','doppel162','rettung162'];
export const road=[...road180,...heavy,'bus162','quad162','schlepper162'];
export const airframe=t=>['helikopter','jet','raumgleiter',...aircraft].includes(t)?'flieger':
 ['velo','moto','schiene','laster','panzer',...road].includes(t)?'rover':t==='taucherboot'||ships.includes(t)?'bootshaus':t;
export const vehicles={
 ...vehicles180,...utilityCars,
 cargo162:['✈','Frachtflugzeug',4.8,{aluminium:10,motor:2,steuerung:1,platte:6},'#d9dfec'],
 doppel162:['✈','Doppeldecker',3.7,{holz:9,segel:4,motor:1,rotorblatt:2},'#df4438'],
 rettung162:['✚','Rettungshelikopter',3.6,{rotorblatt:4,motor:2,scheibe:3,akkupack:1},'#ffb535'],
 bus162:['▣','Flughafenbus',2.1,{fahrwerk:1,reifen:4,polster:4,scheibe:4},'#56c4cd'],
 quad162:['◆','Geländequad',2.8,{reifen:4,motor:1,polster:1,stahl:3},'#42cc82'],
 schlepper162:['⚙','Gepäckschlepper',1.8,{reifen:4,motor:1,platte:4},'#e9992a']
};
const field=(icon,title,cost,desc,size=1,walk=false)=>[icon,title,cost,desc,{kind:'airfield',size,walk}];
export const facilities={
 hangar162:field('⌂','Flugzeughangar',{stahl:12,platte:12,glas:4},'Rolltor bedienen und Fahrzeuge in der Nähe umbauen.',6,true),
 turm162:field('◉','Kontrollturm',{stahl:6,glas:6,steuerung:1},'Flugplätze, Entfernungen und Wetter abrufen.',2),
 terminal162:field('✈','Passagierterminal',{stahl:8,glas:8,polster:3},'Linienflug zwischen zwei Terminals anbieten.',3),
 piste162:field('⚌','Start- und Landebahn',{stein:8,platte:1},'Segmente aneinanderbauen. Drei in einer Reihe für Linienflüge.',3,true),
 taxi162:field('↳','Rollweg',{stein:4},'Gelbe Leitlinie zum Vorfeld.',2,true),
 pad162:field('H','Helikopterlandeplatz',{stein:6,stahl:1},'Alternative zur Piste für Hubschrauberflüge.',3,true),
 tank162:field('⛽','Flugfeldtankstelle',{stahl:4,rohrteil:2},'Treibstoff für Starts im Umkreis von 24 m einlagern.',2),
 feuer162:field('✦','Pistenfeuer',{ledmodul:1,stahl:1},'Beleuchtete Schwelle für Nachtanflüge.',1,true),
 wind162:field('⚑','Windsack',{segel:1,stahl:1},'Zeigt die simulierte Windrichtung.'),
 gep162:field('▤','Gepäckausgabe',{stahl:3,holz:3},'Gepäck im Lager einlegen und abholen.',2)
};
facilities.gep162[4].kind='storage';
const home=(icon,title,cost,desc)=>[icon,title,cost,desc,{kind:'living',house:true}];
export const furnishings={
 ...devices,
 lesepult162:home('📖','Lesepult',{holz:3},'Ausgeliehene Bücher und Lesezeichen öffnen.'),
 uhr162:home('◷','Standuhr',{holz:3,zahnrad:1},'Wecker für eine Spielstunde stellen.'),
 karten162:home('◎','Kartentisch',{holz:3,glas:1},'Ortsdaten und Karte öffnen.'),
 truhe162:home('▤','Kommode',{holz:5},'Gegenstände sicher einlagern.'),
 sessel162:home('♧','Lesesessel',{holz:3,polster:1},'Hinsetzen und lesen.')
};
furnishings.truhe162[4].kind='storage';
furnishings.sessel162[4].walk=true;
export function fieldModel(id,b){
 const steel='#465f72',white='#edf3ec',red='#ff5639',glass='#42869b',gold='#ffb648',wood='#995839',black='#243845';
 const sides=[-1,1];
 if(id==='hangar162'){
  b(steel,0,1.55,-2.9,6,3.1,.15);
  for(const s of sides){
   b(steel,2.92*s,1.54,0,.14,3.08,6);
   b(white,1.5*s,3.38,0,3.15,.18,6.14,-s*.21);
   for(let i=-2;i<=2;i++){b(glass,3*s,2.25,i,.06,.54,.88);b(white,s*2.81,1.52,i,.14,3,.12)}
   b(gold,s*2.72,1.5,2.95,.2,3,.17);
   b(steel,s*1.3,1.46,2.86,2.61,2.92,.1,0,s<0?'gateL':'gateR');
  }
  b(red,0,3,2.99,5.35,.2,.14);
 }else if(id==='turm162'){
  b(white,0,2,0,1,4,1);b(steel,0,3.8,0,2,.24,2);b(glass,0,4.35,0,1.78,.88,1.78);b(steel,0,4.85,0,2,.17,2);
  for(const x of sides)for(const z of sides)b(white,.88*x,4.36,.88*z,.09,.89,.09);
  b(red,0,5.3,0,.09,.9,.09);b(white,0,5.74,0,1.2,.26,.09,0,'radar162');
 }else if(id==='terminal162'){
  b(glass,0,.85,0,2.89,1.7,2.7);b(white,0,1.77,0,3.18,.18,3.16);
  for(let i=-3;i<=3;i++)b(steel,i*.47,.83,1.38,.06,1.67,.07);
  b(black,0,.59,1.4,.86,1.18,.1);b(gold,0,1.35,1.44,1,.19,.1);
 }else if(['piste162','taxi162','pad162'].includes(id)){
  const n=facilities[id][4].size;
  b('#394655',0,.042,0,n,.08,n);
  if(id==='pad162'){for(const s of sides)b(white,s*.5,.093,0,.2,.02,1.8);b(white,0,.093,0,1,.02,.2)}
  else b(id==='piste162'?white:gold,0,.093,0,.1,.02,id==='piste162'?1.45:2);
  for(const s of sides)b(white,s*(n/2-.13),.09,0,.07,.02,n);
 }else if(id==='wind162'){
  b(steel,0,1.45,0,.075,2.9,.075);
  for(let i=0;i<6;i++)b(i%2?white:red,.085+.16*i,2.8-i*.055,0,.18,.31-.027*i,.31-.027*i,-.3);
 }else if(id==='feuer162'){
  b(black,0,.07,0,.7,.14,.3);
  for(const s of sides){const lamp=b('#67fff1',.2*s,.19,0,.19,.14,.19,0,'lamp162');lamp.material.emissive.set('#2fbdbb')}
 }else if(id==='tank162'){
  for(const s of sides){b(steel,.43*s,.72,0,.78,1.44,1.56);b(gold,.43*s,.95,0,.8,.24,1.58)}
  b(black,0,.68,.84,.55,1.36,.22);b(glass,0,1,.97,.38,.25,.08);
 }else if(id==='gep162'){
  b(steel,0,.34,0,2,.68,1.72);for(let i=-4;i<=4;i++)b(black,.22*i,.72,0,.19,.09,1.66);
  for(const s of sides)b(s>0?gold:red,.5*s,.94,.32*s,.6,.38,.39,0,'case'+s);
 }else if(id==='uhr162'){
  b(wood,0,.95,0,.61,1.9,.38);b(white,0,1.53,.21,.46,.46,.07);b(black,.06,1.59,.26,.035,.19,.03,-.7,'hand162');
  b(gold,0,.75,.21,.045,1,.05);b(gold,0,.3,.22,.25,.25,.06);
 }else if(id==='truhe162'){
  b(wood,0,.45,0,.94,.9,.62);for(let i=0;i<3;i++){b('#c58d59',0,.17+i*.28,.32,.88,.23,.06);b(gold,0,.17+i*.28,.38,.16,.05,.07)}
 }else if(id==='sessel162'){
  b('#19646b',0,.27,0,.88,.48,.8);b('#308583',0,.75,-.32,.9,.71,.2);
  for(const s of sides)b(wood,.39*s,.54,0,.14,.31,.78);
 }else if(id==='lesepult162'||id==='karten162'){
  b(wood,0,.44,0,.2,.88,.2);b(wood,0,.07,0,.7,.14,.6);b(wood,0,.89,0,.97,.1,.76);
  for(const s of sides)b(id==='lesepult162'?white:glass,.19*s,.98,0,.38,.065,.52,s*.08);
  for(let i=-2;i<=2;i++)b(id==='lesepult162'?wood:gold,.14*i,1.025,i*.055,.1,.02,.04);
 }
}
