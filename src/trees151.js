import {jungleTree,tropical} from './jungle162.js';
import * as T from 'three';
import {zone} from './climate15.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

function tree(dry){
 const parts=[];
 function add(g,tint){
  if(g.index)g=g.toNonIndexed();
  const c=new T.Color(tint),a=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3);
  for(let i=0;i<a.count;i++)a.setXYZ(i,c.r,c.g,c.b);
  g.setAttribute('color',a);parts.push(g);
 }
 const wood=dry?'#976741':'#63402a';
 add(new T.CylinderGeometry(.127,.25,2.28,7).translate(0,1.09,0),wood);
 for(let k=0;k<5;k++){
  const a=k*2.4,h=2.61+k*.12;
  add(new T.CylinderGeometry(.05,.125,1.55,5).rotateZ(-.86).translate(.58,h-.99,0).rotateY(a),wood);
  add(new T.CylinderGeometry(.022,.078,.88,5).rotateZ(-.26).translate(1.18,h-.25,0).rotateY(a),wood);
  if(!dry)add(new T.IcosahedronGeometry(1,1).scale(1.57,.43,1.34).translate(1.15,h,0).rotateY(a),[0x657336,0x778435,0x869442,0x738538,0x889a43][k]);
 }
 const o=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,flatShading:true}));
 o.castShadow=o.receiveShadow=true;return o;
}
export function regionalModels(nodes){
 let dry,crown;
 for(const n of nodes){
  if(n.type!=='baum'||n.map14||n.drift)continue;
  const id=zone(n.x,n.z).id;
  if((id===1||id===2)&&n.obj.position.y<2350){
   const f=Math.sin(n.x*71.23+n.z*15.41)*1331.5,r=f-Math.floor(f);
   const kind=r<.26?0:r<.64?1:r<.86?2:3;
   const mesh=jungleTree(kind).clone();mesh.userData.nodeRef=n;
   n.obj.clear().add(mesh);n.model=tropical[kind];n.tropical=true;
  }
  if(id===3||id===4){n.obj.clear().add((crown??=tree(false)).clone());n.model='akazie'}
  if(id===7||id===8){n.obj.clear().add((dry??=tree(true)).clone());n.model='totholz'}
 }
}
