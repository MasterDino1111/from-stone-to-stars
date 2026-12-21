// Fictional game recipes. The prototype unlocks series production at a pad.
export const programs=[
 ['Puls-Pistole',28,2,.44,'#56f4e3',null,{stahl:2,leder:2},{platine:1,chip:1}],
 ['Impulsgewehr',42,3,.32,'#ffd46e',null,{aluminium:4,stahl:3},{steuerung:1,sensor:2}],
 ['Panzer · Luchs',52,8,1.65,'#ffc163','panzer',{stahl:8,zahnrad:4},{motor:1,steuerung:1}],
 ['Jet · Falke',72,5,.52,'#76eaff','jet',{aluminium:8,titan:2},{motor:2,steuerung:2}]
].map(([name,range,power,cool,color,vehicle,shell,system])=>({
 name,range,power,cool,color,vehicle,pulse:true,tech:'strom',
 steps:[
  ['Entwurf','werk_platine',{platine:1}],
  [vehicle?'Fahrzeugrahmen':'Gehäuse',vehicle==='jet'?'werk_aluminium':'werk_stahl',shell],
  ['Systemmontage','werk_steuerung',system],
  ['Funktionsprüfung','werk_sensor',{sensor:1,akkupack:1}]
 ]
}));
export function project(s,w,v){
 const step=s.journey.program153?.[v.name]||0;
 const [title,station,cost]=v.steps[step]||[];
 const reason=!title?'Abgeschlossen':s.creative?'':!['jagd',v.tech].every(t=>s.researched.includes(t))?'Forschung fehlt':
  !w.buildings.some(b=>b.type===station&&!b.broken&&!b.paused&&!b.flooded)?'Station fehlt oder ruht':
  Object.entries(cost).some(([k,n])=>!(s.inv[k]>=n))?'Material fehlt':'';
 return {step,title,station,cost,reason};
}
export function advance(s,w,v,index,expected){
 const {step,cost,reason}=project(s,w,v);
 if(reason)return reason;
 if(step!==expected)return 'Arbeitsschritt bereits geändert';
 if(!s.creative)for(const [k,n] of Object.entries(cost))s.inv[k]-=n;
 (s.journey.program153??={})[v.name]=step+1;
 if(step+1===v.steps.length)(s.journey.forge13??=[]).push(index);
 return '';
}
export function combatModel(id,b){
 const dark='#213140',steel='#506572',white='#d4e4df',light='#65eeff',olive='#728562';
 if(id==='panzer'){
  b(dark,0,.52,0,3.5,.62,1.93);
  b(olive,0,.86,0,3.26,.47,1.96);
  b(olive,1.62,.8,0,.56,.48,1.87,-.42);
  b(olive,-.54,1.28,0,1.65,.63,1.46);
  b(dark,-.76,1.62,0,.76,.09,.87);
  b(steel,1.37,1.37,0,2.55,.18,.18);
  b(dark,2.63,1.37,0,.45,.27,.28);
  b('#ffb953',2.86,1.37,0,.03,.13,.13);
  for(const s of [-1,1]){
   b(dark,0,.38,s*1.05,3.61,.75,.38);
   for(let i=-3;i<=3;i++){
    b(steel,i*.48,.37,s*1.25,.4,.4,.04,.78);
    b(olive,i*.48,.37,s*1.28,.22,.22,.04);
    b(olive,i*.48,.87,s*1.1,.44,.26,.41);
   }
   b(light,1.87,.86,s*.72,.08,.14,.24);
   b(steel,-.5,1.31,s*.77,1.47,.24,.13);
   b('#fdab4e',-.84,1.31,s*.85,.34,.17,.035);
  }
 }else{
  b(steel,-.25,.57,0,4.65,.64,1.13);
  b(white,2.05,.55,0,1.25,.49,.8,-.13);
  b(dark,2.87,.47,0,.67,.31,.44,-.08);
  b('#34708c',.45,.99,0,1.49,.54,.85,-.12);
  for(const s of [-1,1]){
   b(white,-.3,.51,1.7*s,1.43,.15,3.22).rotation.y=-s*.48;
   b(steel,-2.15,.63,1.08*s,.74,.13,1.6).rotation.y=-s*.32;
   b(white,-2.1,1.08,.63*s,.78,1.13,.12,.41).rotation.x=.26*s;
   b(dark,-1.26,.52,.61*s,2.82,.59,.48);
   b(light,-2.7,.52,.61*s,.11,.34,.33);
   b('#ffa74d',-1.04,.51,3.1*s,.61,.18,.09);
   b(dark,-1.4,.18,.52*s,.36,.36,.17);
  }
  b(dark,1.44,.18,0,.36,.36,.17);
 }
}
