import * as T from 'three';
export function cockpit(camera){
 const root=new T.Group(),hands=[];
 camera.add(root);root.visible=false;
 const pad=new T.SphereGeometry(1,12,8),cuff=new T.CylinderGeometry(1,1,1,12).rotateX(Math.PI/2);
 const shell=new T.MeshStandardMaterial({color:0xc5d5db,roughness:.68});
 const grip=new T.MeshStandardMaterial({color:0x203444});
 const band=new T.MeshStandardMaterial({color:0xffaf38,metalness:.4});
 for(const side of [-1,1]){
   const hand=new T.Group();root.add(hand);hands.push(hand);
   function add(geo,mat,x,y,z,w,h,d){
     const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(w,h,d);hand.add(m);
   }
   add(cuff,shell,0,0,.113,.05,.05,.17);
   add(cuff,grip,0,0,.039,.048,.048,.05);
   add(cuff,band,0,0,.049,.051,.051,.014);
   add(pad,grip,0,0,-.019,.041,.04,.061);
   add(pad,shell,0,.014,-.017,.042,.034,.049);
   add(pad,grip,-side*.031,.01,-.048,.019,.021,.034);
   for(let i=0;i<4;i++)add(pad,grip,(i-1.5)*.017,.004,-.062,.011,.025,.025);
 }
 return (show,p)=>{
   root.visible=show;if(!show)return;
   const swing=Math.sin((p.swing||0)*Math.PI);
   hands.forEach((hand,i)=>{
     const side=i?1:-1,reach=i?swing:0,step=Math.sin(p.walk||0)*side*p.speed;
     hand.position.set(side*(.155-.055*reach),-.153+.014*step+.07*reach,-.39+.024*step-.16*reach);
     for(let j=0;j<4;j++){
       const digit=hand.children[6+j],flex=.16+reach*(1.08-j*.1)+.05*Math.sin(p.walk+j*.45);
       digit.rotation.x=flex;digit.position.y=.004-.013*Math.sin(flex);digit.position.z=-.062+.008*Math.sin(flex);
     }
     hand.rotation.set(.49+.1*step-.2*reach,side*.32,side*.16);
   });
 };
}
