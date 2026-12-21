import * as T from 'three';
import {weapons} from './forge13.js';

export function holdPulse(actor,id){
 const v=weapons[id];
 if(actor.gun153)actor.gun153.visible=false;
 if(!v?.pulse||v.vehicle)return;
 const long=v.range>30;
 const gun=actor.gun153=(actor.guns153??={})[id]??=make(v.color,long);
 if(!gun.parent)actor.obj.add(gun);
 const kick=Math.max(0,1-(performance.now()-(actor.fire153||0))/170);
 gun.visible=true;
 gun.position.set(.62-.1*kick,1.28+.04*kick,actor.armR.position.z);
 gun.rotation.z=.19*kick;
 actor.armR.rotation.z=1.18+.22*kick;
 actor.armR.rotation.x=0;
 if(long)actor.armL.rotation.z=1.4;
}
function make(c,long){
 const g=new T.Group();
 function b(color,x,y,w,h,d,angle=0){
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.45}));
  o.position.set(x,y,0);o.rotation.z=angle;g.add(o);
 }
 b('#1c3043',0,0,long?.74:.35,.14,.103);
 b('#9cbbca',-.11,-.116,.11,.21,.09,-.22);
 b(c,.02,.018,long?.52:.28,.039,.112);
 b('#526878',long?.39:.19,0,.102,.103,.092);
 if(long){b('#38424d',-.39,-.018,.2,.17,.124);b('#5f818d',-.05,.1,.17,.06,.061)}
 return g;
}
