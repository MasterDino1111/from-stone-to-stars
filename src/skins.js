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
 if(!actor.bands&&skin){
   const mat=new THREE.MeshStandardMaterial({roughness:.38,metalness:.2});
   actor.bands=[];
   for(const [o,y,r,h] of [[actor.armL,-.19,.102,.064],[actor.armR,-.19,.102,.064],[actor.legL,-.23,.107,.07],[actor.legR,-.23,.107,.07],[actor.torso,1.03,.252,.055]]){
     const band=new THREE.Mesh(ring,mat);band.scale.set(r,h,r);band.position.y=y;o.add(band);actor.bands.push(band);
   }
 }
 for(const band of actor.bands||[]){band.visible=!!skin;if(skin)band.material.color.set(skin.trim);}
}
