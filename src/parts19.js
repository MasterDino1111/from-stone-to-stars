import * as T from 'three';

// References are stable in the original, unmerged mesh traversal. Store only
// changes. Motion stays on the source node, including its child parts.
export const forms=['Quader','Zylinder','Kugel','Ring','Keil'];
export function meshes(g){
 const out=[];g.traverse(o=>{if(o.isMesh)out.push(o)});return out;
}
export const blank=(i)=>[i,0,0,0,1,1,1,0,0,0,'',0,0];
export function decode(code,n){
 if(!code)return [];
 if(typeof code!=='string'||code.length>35000)return null;
 let rows;try{rows=JSON.parse(code)}catch{return null}
 if(!Array.isArray(rows)||rows.length>n+100)return null;
 const ids=new Set();let extra=0,hidden=0;
 for(const r of rows){
  if(!Array.isArray(r)||r.length!==13)return null;
  const i=r[0],mode=r[12];
  if(!Number.isInteger(i)||i< -forms.length||i>=n||![0,1,2].includes(mode))return null;
  if(mode===1){if(++extra>100)return null}
  else{if(i<0||ids.has(i))return null;ids.add(i);if(mode===2)hidden++}
  if(r.slice(1,10).some((v,k)=>!Number.isFinite(v)||(k<3?Math.abs(v)>15:k<6?v<.02||v>8:Math.abs(v)>360)))return null;
  if(typeof r[10]!=='string'||!/^$|^#[0-9a-f]{6}$/i.test(r[10])||![0,1,2,3,4].includes(r[11]))return null;
 }
 return n>hidden||extra?rows:null;
}
const shapes=[new T.BoxGeometry(.5,.5,.5),new T.CylinderGeometry(.25,.25,.5,20),new T.SphereGeometry(.25,20,12),new T.TorusGeometry(.2,.05,10,24),new T.CylinderGeometry(.25,.25,.5,3)];
const paint=new T.MeshStandardMaterial({color:0x71cbb9});
export function modify(g,rows){
 const source=meshes(g),out=source.slice();
 for(const r of rows){
  if(r[12]!==1)continue;
  const orig=source[r[0]],o=orig?orig.clone(false):new T.Mesh(shapes[-r[0]-1],paint);
  o.castShadow=true;(orig?.parent||g).add(o);out.push(o);
 }
 let extra=source.length;
 for(const r of rows){
  const o=out[r[12]===1?extra++:r[0]],m=o.material=o.material.clone();
  if(r[12]===2){m.visible=false;o.castShadow=false;continue}
  for(const [k,key] of ['x','y','z'].entries()){
   o.position[key]+=r[1+k];o.scale[key]*=r[4+k];o.rotation[key]+=r[7+k]*Math.PI/180;
  }
  if(o.name==='axle180')o.userData.rest=o.position.y;
  o.userData.offset19=new T.Vector3(...r.slice(1,4));o.userData.home19=[o.position.y,o.scale.y,o.rotation.x,o.rotation.y,o.rotation.z];
  if(r[10]){m.color.set(r[10]);m.vertexColors=false}
  if(r[11]){
   m.transparent=r[11]===3;m.depthWrite=!m.transparent;m.opacity=m.transparent?.44:1;
   m.metalness=r[11]===2?.68:.03;m.roughness=[0,.95,.27,.13,.42][r[11]];
   m.emissive.copy(m.color).multiplyScalar(r[11]===4?.85:0);
  }
 }
 return out;
}
export function dress(g,code){
 if(code){const rows=decode(code,meshes(g).length);if(rows)modify(g,rows)}
 return g;
}
export function install19(state,key,model,base,code){
 const j=state.journey,old=j.details19?.[key]||'';
 if(old!==base||typeof code!=='string')return false;
 const n=meshes(model).length,rows=decode(code,n);
 if(!rows)return false;
 const count=a=>a.filter(r=>r[12]===1).length;
 const cost=Math.max(0,count(rows)-count(decode(old,n)||[]));
 if(!state.creative&&cost){
  if(!(state.inv.leichtbau>=cost))return false;
  state.inv.leichtbau-=cost;
 }
 j.details19??={};
 if(rows.length)j.details19[key]=JSON.stringify(rows);else delete j.details19[key];
 return true;
}
