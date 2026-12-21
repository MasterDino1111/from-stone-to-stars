export const heavy=['kran170','stapler170','bagger170','tankwagen170'];
export const utilityCars={
 kran170:['⚙','Mobilkran',1.2,{stahl:8,motor:1,seil:2,reifen:4},'#ffaa25'],
 stapler170:['↟','Gabelstapler',1.3,{stahl:4,motor:1,reifen:4},'#e66839'],
 bagger170:['⚒','Bagger',1.15,{stahl:7,motor:1,platte:3},'#ffbf28'],
 tankwagen170:['⛽','Tankwagen',1.8,{stahl:5,motor:1,reifen:6,rohrteil:2},'#4aa5ad']
};
const appliance=(name,icon,cost,desc)=>[icon,name,cost,desc,{kind:'life170',house:true}];
export const devices={
 kuehl170:appliance('Kühlschrank','❄',{stahl:3,glas:1,kabel:1},'Lebensmittel kühlen und entnehmen.'),
 ofen170:appliance('Backofen','♨',{stahl:2,stein:2,glas:1},'Brot, Honigkuchen und Braten zubereiten.'),
 wasch170:appliance('Waschmaschine','◉',{motor:1,stahl:2,glas:1},'Anzug mit Wasser waschen.'),
 tv170:appliance('Fernseher','▣',{ledmodul:1,chip:1,glas:1},'Nachrichten aus deiner Welt.'),
 pc170:appliance('Computer','⌨',{chip:1,steuerung:1,ledmodul:1},'Stadtnetz und Werkzeuge öffnen.'),
 schacht170:appliance('3D-Grubeneingang','⛏',{holz:6,stahl:2},'Unter Tage in sechs Richtungen abbauen.')
};
devices.schacht170[4].house=false;
export function deviceModel(k,b){
 const steel='#b3c2ca',ink='#142532',dark='#384652',lit='#71fdd7';
 if(k==='pc170'||k==='tv170'){
  b('#ab704c',0,.65,0,.98,.07,.66);
  for(const s of [-1,1])b(ink,s*.4,.33,0,.075,.66,.58);
  b(ink,0,.8,-.1,.13,.26,.12);b(ink,0,1.19,-.1,.96,.6,.1);
  b('#24638a',0,1.19,-.035,.9,.52,.025);
  for(let i=0;i<5;i++)b(i%2?lit:'#55aadd',-.17+i*.023,1.34-i*.08,-.01,.44+i*.05,.03,.02);
  if(k==='pc170'){b(dark,0,.72,.17,.55,.05,.21);for(let i=-4;i<=4;i++)b(steel,i*.055,.75,.17,.04,.01,.14)}
 }else if(k==='schacht170'){
  b(ink,0,.04,0,.98,.08,.97);
  for(const s of [-1,1])b('#976446',s*.44,1,0,.12,2,.17);
  b('#edac40',0,2,0,1,.16,.19);for(let i=0;i<6;i++)b(steel,0,.16+i*.27,-.11,.82,.05,.05);
 }else{
  const fridge=k==='kuehl170';
  b(steel,0,fridge?.95:.51,0,.87,fridge?1.9:1.02,.8);
  b(ink,0,.87,.413,.84,.14,.04);b(lit,.24,.87,.45,.17,.052,.02);
  if(fridge){b(dark,-.31,1.33,.45,.05,.6,.08);b(dark,-.31,.44,.45,.05,.51,.08)}
  else{
   b(ink,0,.44,.425,.73,.67,.06);
   b(k==='ofen170'?'#c56229':'#377f97',0,.44,.46,.62,.53,.03);
   b(steel,0,.46,.5,.55,.052,.04,0,'rot170');
  }
 }
}
export function heavyModel(id,b){
 const steel='#546370',gold='#ffb028';
 if(id==='tankwagen170'){
  for(let i=-2;i<=2;i++)b(steel,-.84,1.22+i*.19,0,1.26,.2,1.5-i*i*.14);
  for(const x of [-1.28,-.47])b(gold,x,1.22,0,.07,1.01,1.55);
 }else if(id==='stapler170'){
  for(const s of [-1,1]){b(steel,1.2,1.36,s*.42,.13,2.7,.1);b(steel,1.8,.2,s*.42,1.29,.1,.12,0,'fork'+s)}
 }else{
  b(steel,-.74,1.34,0,.44,1.53,.79);
  if(id==='bagger170'){
   b(gold,.22,1.96,0,2.49,.23,.28,.66);b(gold,1.74,1.68,0,2.34,.24,.24,-1.13, 'shovelArm');
   b(steel,2.18,.49,0,.81,.42,.86,-.21,'bucket');
  }else{
   b(gold,1.31,3.17,0,5.2,.27,.28,.49);b(steel,3.59,3,0,.045,2.82,.045,0,'rope');
   b(gold,3.59,1.54,0,.19,.26,.19,0,'hook');
  }
 }
}
export function animateHeavy(g,p,v,dt){
 if(!heavy.includes(p.vehicle))return;
 const lift=g.userData.lift170=((g.userData.lift170||0)*Math.exp(-4*dt)+(v?.cargo?1:0)*(1-Math.exp(-4*dt)));
 for(const side of [-1,1]){
  const fork=g.getObjectByName('fork'+side);if(fork)fork.position.y=(fork.userData.home19?.[0]??.2)+lift;
 }
 const hook=g.getObjectByName('hook'),rope=g.getObjectByName('rope');
 if(hook&&rope){hook.position.y=(hook.userData.home19?.[0]??1.54)+lift;rope.position.y=(rope.userData.home19?.[0]??3)+lift*.5;rope.scale.y=(rope.userData.home19?.[1]??1)*(1-lift/2.82)}
 const bucket=g.getObjectByName('bucket');
 p.scoop=Math.max((p.scoop||0)-dt,0);
 if(bucket)bucket.rotation.z=(bucket.userData.home19?.[4]??-.21)+Math.sin(p.scoop*Math.PI)*1.4;
}
