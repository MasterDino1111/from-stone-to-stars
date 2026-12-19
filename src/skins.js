import * as THREE from 'three';
export const skins=[
 ['orion','Orion','#324368','#ffc963'],['koralle','Korallenriff','#f45e63','#73ffe3'],
 ['dschungel','Dschungel','#1f6a53','#eeeb91'],['eis','Gletscher','#94e2fe','#3754ad'],
 ['vulkan','Vulkan','#373441','#ff6a30'],['nebula','Nebelstern','#8b62c9','#ffc1fb'],
 ['biene','Honigbiene','#ffbf31','#383239'],['rettung','Bergrettung','#bc2844','#fffaf0'],
 ['cyber','Cybernacht','#153143','#36ffca'],['sakura','Kirschblüte','#ee95b6','#632f60'],
 ['mars','Marsmission','#c85939','#ffd7a4'],['jade','Jade','#2eb3a4','#173e4f']
].map(([id,name,c,trim])=>({id,name,c,trim}));
const ring=new THREE.CylinderGeometry(1,1,1,12);
export function trim(actor,color){
 const skin=skins.find(s=>s.c===color);
 fitBody(actor,skin);
 if(!actor.bands&&skin){
   const mat=new THREE.MeshStandardMaterial({roughness:.38,metalness:.2});
   actor.bands=[];
   for(const [o,y,r,h] of [[actor.armL,-.19,.102,.064],[actor.armR,-.19,.102,.064],[actor.legL,-.23,.107,.07],[actor.legR,-.23,.107,.07],[actor.torso,1.03,.252,.055]]){
     const band=new THREE.Mesh(ring,mat);band.scale.set(r,h,r);band.position.y=y;o.add(band);actor.bands.push(band);
   }
 }
 for(const band of actor.bands||[]){band.visible=!!skin;if(skin)band.material.color.set(skin.trim);}
}

import {detail} from './craft.js';
export const bodies=[
 ['titan','Titan','#374b62','#ffad42'],
 ['lynx','Polar-Luchs','#d0e9f3','#257ead'],
 ['mantis','Smaragdkäfer','#146758','#b5ea64'],
 ['draco','Lavadrache','#802d37','#ff862e'],
 ['prism','Kristallwächter','#543f93','#73f3ff']
].map(([id,name,c,trim])=>({id,name,c,trim}));
skins.push(...bodies);

// Reuse five rigid shells per suit. Each shell follows its own original joint.
const cache=new Map();
function shells({id,c,trim:accent}){
 if(cache.has(id))return cache.get(id);
 const core='#19293d',silver='#c1d6da',titan=id==='titan',cat=id==='lynx',bug=id==='mantis',dragon=id==='draco';
 const parts=[];
 function part(draw){
   const group=new THREE.Group();detail(group,draw);
   const m=group.children[0];m.name='shell_'+id;parts.push(m);
 }
 part((b,p,t,h)=>{
   // Front is +X. Leave the visor, chest display and oxygen pack exposed.
   h(core,0,1.4,0,.221,.043,Math.PI/2);
   h(accent,0,1.42,0,.239,.018,Math.PI/2);
   if(titan){
     b(c,-.088,1.61,0,.36,.46,.53);
     b(core,.016,1.823,0,.41,.065,.56);
     b(accent,.205,1.82,0,.075,.056,.46);
     b(core,.025,1.1,0,.44,.38,.52);
     for(let i=0;i<3;i++)b(silver,.25,1+i*.055,0,.026,.031,.24);
   }else if(cat){
     p('#efffff',0,1.36,0,.35,.14,.38);
     for(let i=0;i<5;i++)p(i===4?accent:c,-.24-i*.093,.86-.105*Math.sin(i*.9),0,.137,.105,.088);
   }else if(bug){
     p(core,-.32,1.16,0,.22,.42,.34);
     for(let i=0;i<3;i++)t(i===1?accent:core,0,.93+i*.08,0,.26,.058,.26);
   }else if(dragon){
     for(let i=0;i<4;i++)p(accent,-.26+i*.09,1.78-.025*i,0,.073,.19,.05,0,0,.4);
     for(let i=0;i<5;i++)p(c,-.27-i*.103,.88-i*.075,0,.17,.137-i*.014,.118-i*.014);
   }else{
     h(accent,0,1.91,0,.255,.024,Math.PI/2);
     p(accent,.235,1.22,0,.08,.15,.106);
   }
   for(const s of [-1,1]){
     b(core,.14,1.22,.186*s,.17,.33,.09,s*.19);
     b(accent,.229,1.26,.171*s,.023,.17,.047,s*.19);
     t(accent,-.04,1.61,s*.264,.098,.046,.098,Math.PI/2);
     if(cat){
       p(c,-.056,1.823,s*.17,.106,.189,.116,s*.32);
       p('#ed9187',.013,1.846,s*.177,.048,.104,.069,s*.32);
       p('#fcf2e4',.132,1.478,s*.126,.137,.076,.127);
     }else if(bug){
       p('#32af88',-.414,1.17,s*.205,.19,.455,.245,s*.28);
       t(core,.01,1.89,s*.143,.019,.36,.019,s*.48);
       p(accent,.01,2.055,s*.223,.045,.046,.045);
     }else if(dragon){
       p('#ffdda0',-.115,1.823,s*.165,.074,.218,.069,s*.42,0,.49);
       p('#be4c33',-.42,1.27,s*.42,.066,.43,.22,s*.66);
       b(core,-.42,1.32,s*.415,.072,.86,.052,s*.66);
     }else if(!titan){
       for(let i=0;i<3;i++)p(i===1?accent:c,-.33,1.27,s*(.18+i*.12),.087,.51-i*.055,.114,s*(.3+i*.39));
       p(accent,-.02,1.76,.236*s,.071,.185,.053,s*.36);
     }
   }
 });
 for(const arm of [true,false])for(const s of [-1,1])part((b,p,t)=>{
   const r=arm?.131:.147;
   if(titan){
     b(c,0,-.093,0,r*2.24,.296,r*2.2);
     b(accent,.012,-.04,0,r*2.28,.052,r*2.24);
     for(let i=0;i<3;i++)b(core,r*1.14,-.108-i*.04,0,.024,.024,.145);
   }else{
     p(c,0,-.105,0,r*1.34,.211,r*1.25);
     if(cat)p('#f9ffff',0,-.21,0,r*1.34,.097,r*1.29);
     if(bug)p(accent,.086,-.104,0,.086,.137,.118);
     if(!bug&&!cat)for(let i=0;i<2;i++)p(i?accent:c,-.034,-.12+i*.1,s*r,.078,.155,.066,s*.78);
   }
   t(core,0,-.236,0,r,.063,r);
   t(accent,0,-.25,0,r+.003,.028,r+.003);
   if(!arm)b(accent,.113,-.336,0,.068,.123,.144);
 });
 cache.set(id,parts);return parts;
}
function fitBody(actor,skin){
 const body=bodies.find(b=>b===skin);
 if(actor.bodyStyle===body)return;
 actor.bodyStyle=body;
 for(const mesh of actor.shells||[])mesh.removeFromParent();
 actor.shells=[];
 // Widen the armour or slim the limbs without moving shoulders, feet or hands.
 const width=({titan:1.18,lynx:.95,mantis:.91,draco:1.07,prism:.98})[body?.id]||1;
 for(const limb of [actor.armL,actor.armR,actor.legL,actor.legR]){
   const rest=limb.userData.restScale??=limb.scale.toArray();
   limb.scale.set(rest[0]*width,rest[1],rest[2]*width);
 }
 if(!body)return;
 const anchors=[actor.torso,actor.armL,actor.armR,actor.legL,actor.legR];
 shells(body).forEach((m,i)=>{
   const clone=m.clone();anchors[i].add(clone);actor.shells.push(clone);
 });
}
