import {chamfer} from './craft.js';
import * as T from 'three';
import {HOUSE_DEFS,buildHouse} from './houses.js';
import {BUILD_DEFS,DECO_DEFS,POWER_DEFS,DORF_DEFS,buildModular} from './modular.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const belt={kind:'belt',speed:2.6,top:.38};
export const extraBuildings={},icons={},groups=[];
function group(name,entries){
 groups.push({name,items:Object.keys(entries)});
 for(const [id,[icon,title,cost,desc,opts]] of Object.entries(entries)){
   icons[id]=icon;
   extraBuildings[id]={size:1,scale:1,kind:'custom',name:title,cost,desc,...opts};
 }
}
group('Logistik',{
 bergband:['⛰','Bergband',{holz:2,kupfer:1},'Folgt der Neigung in beide Richtungen.',belt],
 weiche:['⑂','Verteiler',{holz:3,kupfer:2},'Abwechselnd geradeaus und rechts. Wartet bei Rückstau.',belt],
 filter:['◈','Sortierer',{holz:3,eisen:1},'Erze und Metalle rechts, alles andere geradeaus.',belt],
 bruecke:['🌉','Bandbrücke',{stein:3,holz:2},'Erhöhtes Band über Land und Wasser.',{...belt,top:1.22,span:true}],
 schiene:['🛤','Gleis',{holz:1,eisen:1},'R legt die Fahrtrichtung fest. E startet die Güterlore. Auch für Waren.',{...belt,speed:5,top:.22,walk:true}],
 lift:['↕','Lastenlift',{holz:6,eisen:3},'Fährt Spieler und Fracht auf 3 m. Oben in Pfeilrichtung aussteigen.',{...belt,speed:.35,walk:true,top:.24}],
 damm:['🌊','Staudamm',{stein:18,eisen:4},'Staut bis zu 8 Felder hinter dem Wehr. Vorsicht bei tiefen Ufern! Liefert Tag und Nacht Strom bis 12 Felder.',{kind:'power',size:2,water:true,radius:12}],
});
group('Hausbau',{
 boden:['▦','Dielen',{holz:2},'Grundfläche für Wände und Möbel.',{kind:'floor'}],
 wand:['▤','Holzwand',{holz:3},'Eine Wand mit tragenden Balken.'],
 fenster:['▥','Fensterwand',{holz:2,glas:1},'Verglaste Wand mit Fensterkreuz.'],
 tuer:['🚪','Haustür',{holz:3},'Öffnet sich, wenn du näher kommst.',{walk:true}],
 dach:['⌂','Dach',{holz:3},'Begehbarer Unterstand auf vier Pfosten.',{walk:true}],
 treppe:['◩','Treppe',{holz:3},'Stufen zur nächsten Ebene.',{walk:true}],
 tisch:['🍽','Tisch',{holz:2},'Esstisch mit Keramikschale.'],
 bank:['🪑','Sitzbank',{holz:2},'Mit E ausruhen.',{walk:true}],
 ...BUILD_DEFS,
 ...HOUSE_DEFS,
});
group('Verzierung',DECO_DEFS);
group('Strom',POWER_DEFS);
group('Dorf & Projekte',DORF_DEFS);
group('Hof & See',{
 kanal:['💧','Bewässerung',{stein:4,holz:2},'Am Wasser bauen. Felder bis sechs Felder entfernt wachsen doppelt so schnell.',{water:true}],
 gehege:['🐇','Hasengehege',{holz:8},'Mit Nahrung Hasen anlocken, zähmen und züchten.',{size:2}],
 bootshaus:['⛵','Bootssteg',{holz:8,fell:1},'Auf dem Wasser. Mit E einsteigen und aussteigen, mit WASD rudern.',{water:true,walk:true}],
 angel:['🎣','Angelplatz',{holz:3},'Am Wasser mit E auswerfen und beim Biss erneut E drücken.',{water:true,walk:true}]
});
const wood='#af7543',dark='#583c31',steel='#536777',light='#b6cbd1',gold='#eda446',blue='#45bbce',red='#a64534';
const materials=new Map();
export function box(g,c,x,y,z,w,h,d,angle=0,name=''){
 if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.74}));
 const o=new T.Mesh(new T.BoxGeometry(w,h,d),materials.get(c));o.rotation.z=angle;o.name=name;o.position.set(x,y,z);g.add(o);return o;
}
// Join static model components into a single vertex-coloured mesh.
const material=new T.MeshStandardMaterial({vertexColors:true,flatShading:true});
export function bake(g){
 const list=[];
 for(const o of [...g.children]){
   if(!o.isMesh||o.name)continue;
   o.updateMatrix();
   chamfer(o);const geo=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix);
   const colors=new Float32Array(geo.attributes.position.count*3);
   for(let i=0;i<colors.length;i+=3)o.material.color.toArray(colors,i);
   geo.setAttribute('color',new T.BufferAttribute(colors,3));list.push(geo);g.remove(o);
 }
 if(list.length){const mesh=new T.Mesh(mergeGeometries(list),material);mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);}
 return g;
}
export function workshop(tpl){
 for(const [id,d] of Object.entries(extraBuildings)){
 const g=new T.Group(),b=(...args)=>box(g,...args);
 const pair=[-1,1];
 if(d.kind==='belt'){
   if(id==='lift'){
     for(const z of pair)b(steel,0,1.58,.46*z,.13,3.16,.09);
     b(gold,0,.1,0,.98,.18,.86,0,'car');
   }else if(id==='schiene'){
     for(const x of [-.35,0,.35])b(dark,x,.05,0,.15,.1,.98);
     for(const z of pair)b(light,0,.13,z*.3,1,.09,.08);
     b(gold,.27,.15,0,.16,.05,.12);
   }else{
     if(d.span)for(const x of pair)b(steel,x*.34,.08,0,.14,2,.82);
     b(steel,0,d.top-.12,0,1,.18,.86);
     for(const x of [-.4,-.2,0,.2,.4])b(light,x,d.top-.02,0,.12,.05,.7);
     for(const z of pair)b(id==='filter'?blue:gold,0,d.top,z*.43,1,.12,.08);
     if(['weiche','filter'].includes(id))b(red,0,d.top+.05,.23,.14,.05,.49);
   }
 }
 if(['wand','tuer','fenster'].includes(id)){
   for(const x of pair)b(dark,x*.45,1.12,0,.1,2.24,.18);
   b(wood,0,2.19,0,.98,.11,.17);
   if(id==='tuer'){b(wood,0,1.06,0,.8,2.12,.1,0,'door');b(gold,.31,1,.09,.08,.1,.1,0,'handle');}
   else for(let i=0;i<10;i++)if(id==='wand'||i<4||i>7)b(i%2?wood:'#c58c58',0,.11+i*.215,0,.85,.208,.12);
   if(id==='fenster'){b(dark,0,1.29,0,.05,.86,.08);b(dark,0,1.29,0,.84,.05,.08);
     const glass=b(blue,0,1.29,0,.83,.87,.04,0,'glass');glass.material=new T.MeshStandardMaterial({color:blue,transparent:true,opacity:.27});}
 }
 if(id==='dach'){
   for(const x of pair){for(const z of pair)b(dark,x*.45,1.22,z*.45,.07,2.44,.07);b(red,x*.26,2.48,0,.64,.13,1.1,-x*.45);}
   b(wood,0,2.64,0,.12,.12,1.12);
 }
 if(id==='treppe'||id==='boden')for(let i=0;i<5;i++){
   const h=id==='boden'?.14:(i+1)*.18;b(i%2?wood:'#d09660',i*.2-.4,h/2,0,.196,h,1);}
 if(id==='tisch'||id==='bank'){
   const h=id==='bank'?.43:.76;
   b(wood,0,h,0,1,.12,.65);
   for(const x of pair)for(const z of pair)b(dark,x*.38,h*.5,z*.22,.1,h,.1);
   if(id==='bank')b(wood,0,.76,-.29,1,.36,.09);else b(blue,0,.88,0,.3,.12,.25);
 }
 if(id==='gehege')for(const x of pair)for(const z of pair){
   b(dark,x*.94,.39,z*.94,.1,.78,.1);b(wood,0,.4+.18*x,z*.94,1.94,.1,.09);b(wood,x*.94,.4+.18*z,0,.09,.1,1.94);
 }
 if(id==='damm'||id==='kanal'){
   const dam=id==='damm',w=dam?2:1,h=dam?2:.46;
   for(const z of pair)b(steel,0,0,z*(w/2-.09),w,h*1.6,.18);
   b(blue,0,h*.40,0,w,.12,w-.34);
   if(dam){b(light,.56,.2,0,.33,1.6,1.86);b(blue,.76,.17,0,.08,1.34,.92);b(gold,.61,1.09,0,.53,.16,1.9);}
 }
 if(id==='angel'||id==='bootshaus'){
   for(let i=-2;i<=2;i++)b(wood,i*.2,.14,0,.18,.17,1);
   for(const z of pair)b(dark,-.38,-.2,z*.39,.11,1.65,.11);
   if(id==='angel'){b(gold,.38,.77,0,.045,1.7,.045,-.66);b(light,.89,.77,0,.012,1.4,.012);}
   else {b(dark,0,1,0,.06,1.8,.06);b(red,.21,1.6,0,.4,.29,.05);}
 }
 if(d.hollow)buildHouse(g,d);
 if(d.hollow||buildModular(id,g)){const subs=[];g.traverse(o=>{if(o.isGroup&&o!==g)subs.push(o);});subs.reverse().forEach(bake);}
 tpl[id]=bake(g);
 }
}
