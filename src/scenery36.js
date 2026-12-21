import * as T from 'three';
import {box,bake} from './workshop.js';

function tree(oak=false){
 const g=new T.Group();
 box(g,'#775033',0,1,0,.28,2,.28);
 for(let i=0;i<3;i++){
   const o=new T.Mesh(oak?new T.DodecahedronGeometry(1.29-.21*i):new T.ConeGeometry(1.25-.24*i,1.75,7),new T.MeshStandardMaterial({color:(oak?['#57782e','#779d3f','#a0b755']:['#225943','#338261','#67a661'])[i],flatShading:true}));
   o.position.y=1.5+.68*i;g.add(o);
 }
 return bake(g);
}
function signal(){
 const g=new T.Group();
 box(g,'#48555b',.36,.82,.36,.07,1.64,.07);
 box(g,'#20313b',.36,1.7,.36,.29,.54,.29);
 for(const i of [0,1])box(g,i?'#ff533f':'#77ff96',.36,1.58+i*.24,.36,.32,.17,.32,0,'lamp');
 return bake(g);
}
export function drawLife(w,s,dt,particles,winter){
 w.lifeDraw=(w.lifeDraw||0)-dt;
 if(w.lifeDraw>0)return;
 w.lifeDraw=.5;
 const j=s.journey,pool=w.scenery??={trees:[],lights:[]};
 function get(list,i,make,x,z){
   if(!list[i]){const o=list.length?list[0].clone():make();w.root.add(o);list.push(o);}
   const o=list[i];o.visible=true;o.position.set(x,w.ground(x,z),z);return o;
 }
 let n=0,l=0,oak=0;pool.oaks??=[];
 for(const t of j.orchard||[]){
   if(w.at(t.x,t.z))continue;
   const o=t.species?get(pool.oaks,oak++,()=>tree(true),t.x+.5,t.z+.5):get(pool.trees,n++,tree,t.x+.5,t.z+.5);o.scale.setScalar(.14+.0086*t.growth);
   if(!o.getObjectByName('snow')){
     const cap=new T.Mesh(new T.ConeGeometry(.73,1,7),new T.MeshStandardMaterial({color:'#eff8ff'}));cap.name='snow';o.add(cap);cap.position.y=3.32;
   }
   o.getObjectByName('snow').visible=winter>.3;
 }
 for(let i=oak;i<pool.oaks.length;i++)pool.oaks[i].visible=false;
 let smoke=0;
 for(const b of w.buildings){
   if(b.working&&b.def.input?.kohle&&smoke++<24)particles.dust(b.x+.5,b.y+2,b.z+.5,2,'#686561');
   if(b.type==='strasse'&&j.transit?.[b.id]){
     const o=get(pool.lights,l++,signal,b.x+.5,b.z+.5);
     const phase=Math.floor((w.meterTime||0)/5)%2;
     o.children[0].visible=!phase;o.children[1].visible=!!phase;
   }
 }
 for(;n<pool.trees.length;n++)pool.trees[n].visible=false;
 for(;l<pool.lights.length;l++)pool.lights[l].visible=false;
}
import {dress} from './parts19.js';
export function trailer(cargo,code,raw=false){
 const g=new T.Group();
 box(g,'#566475',-1.4,.28,0,1.6,.1,.1);
 box(g,'#74543d',-2.1,.34,0,1.45,.11,1.04);
 for(const side of [-1,1]){
   box(g,'#408b91',-2.1,.6,.48*side,1.45,.48,.09);
   box(g,'#408b91',-2.1+side*.68,.6,0,.09,.48,.91);
   const wheel=new T.Mesh(new T.CylinderGeometry(.29,.29,.16,12),new T.MeshStandardMaterial({color:'#262734'}));
   wheel.rotation.x=Math.PI/2;wheel.position.set(-2.1,.29,.59*side);g.add(wheel);
 }
 if(raw)return g;
 dress(g,code);
 for(let i=0;i<(cargo.n||0)/5;i++)box(g,'#d99c57',-2.4+.6*(i%2),.6+.36*Math.floor(i/2),0,.56,.34,.78);
 return code?g:bake(g);
}
export function fox(){
 const g=new T.Group(),red='#d3612e';
 box(g,red,0,.43,0,.76,.35,.29);
 box(g,red,.39,.61,0,.35,.34,.34);
 box(g,'#ffe9c5',.58,.56,0,.22,.13,.17);
 box(g,red,-.55,.45,0,.58,.18,.19,.28);box(g,'#fff5df',-.86,.36,0,.17,.17,.17,.28);
 for(const k of [-1,1]){
   box(g,red,.35,.81,.12*k,.12,.19,.07);
   box(g,'#201e1d',.56,.66,.11*k,.05,.06,.04);
   for(const m of [-1,1])box(g,'#50332c',.26*m,.17,.11*k,.09,.34,.09);
 }
 return bake(g);
}
