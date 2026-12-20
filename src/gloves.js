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
 const dial=document.createElement('canvas');dial.width=256;dial.height=134;
 const ctx=dial.getContext('2d'),texture=new T.CanvasTexture(dial);texture.colorSpace=T.SRGBColorSpace;
 const clock=new T.Mesh(new T.PlaneGeometry(.086,.045),new T.MeshBasicMaterial({map:texture,toneMapped:false}));
 clock.position.set(0,.052,.084);clock.rotation.x=-1.17;hands[0].add(clock);
 let stamp='';
 const gear=[];
 for(const [id,color] of [0xb8632c,0x99b6bc,0x87939d,0xffb739,0xb78952].entries()){
   const g=new T.Group();hands[1].add(g);gear.push(g);
   const part=(geo,material,y,z)=>{const m=new T.Mesh(geo,material);m.position.set(0,y,z);g.add(m);};
   const paint=new T.MeshStandardMaterial({color,roughness:.59});
   if(!id)part(new T.IcosahedronGeometry(.052,1),paint,.046,-.089);
   else{
     part(new T.CylinderGeometry(.009,.012,id===4?.68:.29,9),band,.067,-.075);
     if(id===4)part(new T.ConeGeometry(.026,.12,6),paint,.46,-.075);
     else part(new T.BoxGeometry(.048,id===1?.1:.052,id===2?.21:.115),paint,.19,-.075);
   }
 }
 let t=0;
 const legs=new T.Group();root.add(legs);
 const suit=(mat,x,y,z,a,b,c)=>{const m=new T.Mesh(pad,mat);m.position.set(x,y,z);m.scale.set(a,b,c);legs.add(m);return m;};
 suit(grip,0,-.74,.112,.244,.155,.143);
 const feet=[-1,1].map(i=>[suit(shell,.13*i,-.96,0,.11,.266,.104),suit(grip,.13*i,-1.31,0,.1,.226,.098),suit(grip,.13*i,-1.50,-.065,.118,.085,.174)]);
 const wheel=new T.Group();root.add(wheel);
 wheel.position.set(0,-.2,-.49);
 const ring=new T.Mesh(new T.TorusGeometry(.159,.014,8,36),grip);wheel.add(ring);
 for(let i=0;i<3;i++){
   const a=i*Math.PI*2/3,m=new T.Mesh(new T.BoxGeometry(.016,.16,.015),shell);
   m.position.set(.077*Math.sin(a),-.077*Math.cos(a),0);m.rotation.z=a;wheel.add(m);
 }
 const pedals=[-1,1].map(i=>suit(grip,i*.145,-1.21,-.69,.083,.12,.045));
 return (show,p,dt=.016,pitch=0,c)=>{
   t+=dt;p.handFood=Math.max(0,(p.handFood||0)-dt);p.handBuild=Math.max(0,(p.handBuild||0)-dt);
   root.visible=show;if(!show)return;
   const driving=p.vehicle==='rover';
   const minutes=Math.floor((p.clock120||0)*60);
   const text=String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
   const value=driving?Math.round((p.speed||0)*100):Math.round(100*(p.food120??1));
   if(stamp!==text+value+driving){
     stamp=text+value+driving;ctx.fillStyle='#09202a';ctx.fillRect(0,0,256,134);
     ctx.fillStyle='#dcfffc';ctx.font='bold 70px monospace';ctx.fillText(text,19,66);
     ctx.fillStyle='#88efd0';ctx.font='bold 28px system-ui';ctx.fillText((driving?'Antrieb ':'Satt ')+value+' %',20,103);
     ctx.fillRect(18,114,2.18*value,7);texture.needsUpdate=true;
   }
   wheel.visible=driving;
   wheel.rotation.z=T.MathUtils.damp(wheel.rotation.z,driving?Math.max(-1,Math.min(1,p.steer60||0)):0,8,dt);
   shell.roughness=.65-.47*(c?.wet||0);
   shell.color.setHex(0xc5d5db).lerp(band.color,(c?.dirt||0)*.42);
   for(const [i,m] of pedals.entries()){m.visible=driving;m.position.z=-.69-.055*(i?p.speed:1-p.speed);}
   legs.visible=pitch>.65&&!p.swimming&&!p.rest50;
   legs.rotation.x=pitch;
   for(const [i,[knee,calf,boot]] of feet.entries()){
     const stride=(i?1:-1)*Math.sin(p.walk||0)*p.speed;
     knee.rotation.x=stride*.31;knee.position.z=-.10-stride*.07;
     calf.position.z=-.14-stride*.16;boot.position.z=-.25-stride*.21;
     boot.position.y=-1.50+Math.max(0,stride)*.09;
   }
   const swing=Math.sin((p.swing||0)*Math.PI);
   const eat=Math.sin(Math.PI*p.handFood/.95),build=Math.sin(Math.PI*p.handBuild/.54);
   const wind=Math.min(1,(p.windup||0)/.76),throwing=Math.sin(Math.PI*wind);
   const tool=p.handFood?0:p.handBuild?3:wind>.54?4:p.swing?p.handTool:-1;
   gear.forEach((o,j)=>{o.visible=j===tool;});
   hands.forEach((hand,i)=>{
     const side=i?1:-1,reach=i?swing:0,step=Math.sin(p.walk||0)*side*p.speed;
     hand.position.set(side*(.155-.055*reach),-.153+.014*step+.07*reach,-.39+.024*step-.16*reach);
     for(let j=0;j<4;j++){
       const digit=hand.children[6+j],flex=(driving||p.grab100||tool>=0?.94:.16)+reach*(1.08-j*.1)+.05*Math.sin(p.walk+j*.45);
       digit.rotation.x=flex;digit.position.y=.004-.013*Math.sin(flex);digit.position.z=-.062+.008*Math.sin(flex);
     }
     hand.rotation.set(.49+.1*step-.2*reach,side*.32,side*.16);
     if(driving){
       const a=wheel.rotation.z;
       hand.position.set(side*.159*Math.cos(a),-.2+side*.159*Math.sin(a),-.438);hand.rotation.set(.15,side*.33,a);return;
     }
     if(p.grab100){hand.position.set(side*.11,-.09,-.56);hand.rotation.set(.2,side*.57,side*.22);return;}
     if(p.ladder50){const cycle=Math.sin(t*9)*side;hand.position.y+=.24+cycle*.16;hand.position.z-=.1;hand.rotation.x-=1.12;}
     const pulse=p.swimming?p.stroke:0,swim=p.float42||0;
     hand.position.y+=.006*Math.sin(t*2.7)+.025*step*(p.sprint?1:.3)+.026*Math.min(1,Math.abs(p.vy||0)/5);
     hand.position.x+=side*.067*swim*Math.cos(pulse);
     hand.position.z-=swim*(.08+side*.095*Math.sin(pulse));
     hand.rotation.z+=side*(.54*swim*Math.cos(pulse)+.14*step);
     if(i){
       hand.position.x-=.135*eat+.05*build;
       hand.position.y+=.12*eat+.075*build+.09*throwing;
       hand.position.z+=.15*eat-.075*build-.22*throwing*(1-wind);
       hand.rotation.x+=.6*eat-1.08*build-1.13*reach+1.3*(wind-.56)*throwing;
       hand.rotation.z+=.36*reach+.48*throwing;
     }else if(p.idle>8&&(p.idle%12)<2){
       const check=Math.sin(Math.PI*(p.idle%12)/2);hand.position.x+=check*.13;hand.position.y+=check*.115;hand.rotation.z-=check*.12;hand.rotation.x+=check*.78;hand.position.y+=check*.073;
     }
   });
 };
}
