import {inCanyon} from './geo13.js';
export function species(lat,lon,id,h,seed,fallback){
 if(inCanyon(lat,lon))return seed<.6?'Dickhornschaf':'Puma';
 if(h>2900)return fallback;
 const africa=lat<33&&lat> -35&&lon> -18&&lon<51;
 if(africa&&[3,4,5].includes(id))return ['Zebra','Giraffe','Elefant','Löwe','Antilope'][Math.floor(seed*5)];
 if(id===7&&africa&&seed<.55)return 'Fennek';
 if(id===1||id===2)return lon< -30?'Jaguar':africa?'Waldelefant':'Tiger';
 if(lon>112&&lon<155&&lat< -10&&lat> -44)return 'Känguru';
 if(lat>35&&lat<56&&lon< -96&&lon> -115)return 'Bison';
 if(lat>40&&lat<63&&lon> -9&&lon<35&&id>=9&&id<25)return seed<.5?'Rothirsch':'Wildschwein';
 return fallback;
}
export function animal(k,t,part){
 const elephant=k==='Elefant'||k==='Waldelefant',g=k==='Giraffe',z=k==='Zebra',b=k==='Bison',roo=k==='Känguru',fox=k==='Fennek',stag=k==='Rothirsch',ram=k==='Dickhornschaf',boar=k==='Wildschwein';
 const colors={Giraffe:0xe1a84e,Zebra:0xe7e3d2,Elefant:0x887f75,Waldelefant:0x716960,Löwe:0xcf9348,Tiger:0xdb812d,Jaguar:0xe3af56,Puma:0xb58a58,Känguru:0xae7650,Bison:0x67432d,Rothirsch:0x965832,Dickhornschaf:0x95765d,Fennek:0xe6c88c,Wildschwein:0x604436};
 const c=colors[k];if(!c)return false;
 const dark=0x33271f,cream=0xf3dab0,cat=['Tiger','Jaguar','Löwe','Puma'].includes(k);
 const y=elephant?1.53:g?1.97:boar?.55:cat?.64:roo?.84:1.02;
 const w=elephant?.74:boar?.32:b?.54:.34;
 const top=y+(g?1.95:stag?.87:roo?.76:cat||boar?.14:.48),hx=g?1.31:roo?.56:1;
 part(c,0,y,0,elephant?1.33:roo?.49:1,w*1.2,w,roo?.85:0);
 part(c,roo?.27:.64,(top+y)/2,0,g?.23:w*.92,(top-y)*.59+w*.69,w*.87,g?-.47:-.56);
 part(c,hx,top,0,elephant?.57:.36,elephant?.56:.28,elephant?.55:.25);
 if(!elephant){
  part(cat?cream:c,hx+.24,top-.09,0,.26,.16,.19);
  part(dark,hx+.42,top-.04,0,.072,.082,.111);
 }
 if(k==='Löwe'||b)part(0x63371f,.65,top-.09,0,.5,.57,.53);
 if(b)part(0x4f3527,.26,y+.37,0,.64,.49,.5);
 if(elephant){
  for(let i=0;i<9;i++)part(c,1.38+.05*i,top-.11-.19*i+.01*i*i,Math.sin(t*.55)*i*.026,.21-i*.013,.23-i*.01,.18-i*.009,-.22);
 }
 for(const s of [-1,1]){
  part(dark,hx+(elephant?.4:.17),top+.045,s*(elephant?.32:.204),.046,.045,.042);
  part(c,hx-.10,top+(elephant?.03:.23),s*(elephant?.47:.164),elephant?.42:.1,elephant?.61:fox?.38:cat?.093:.16,elephant?.24:.095,0,s*.36);
  if(elephant||boar)part(cream,1.49,top-.22,s*(boar?.165:.31),boar?.13:.43,.071,.069,.28);
  if(g||stag||b)part(b?cream:dark,hx-.1,top+.37,s*.19,.051,stag?.49:.19,.051,.32,s*.31);
  if(stag)for(let j=0;j<3;j++)part(cream,hx-.15*j,top+.47+.13*j,s*(.23+.064*j),.038,.19,.04,-.49);
  if(ram)for(let j=0;j<9;j++)part(0xe0c394,hx-.14+.23*Math.cos(j*.58),top+.11+.235*Math.sin(j*.58),s*.257,.094,.096,.08);
  if(z||g||k==='Tiger'||k==='Jaguar')for(let i=-3;i<=3;i++){
   const spots=g||k==='Jaguar';
   part(g?0x995329:0x211e1b,i*.196,y+(spots?.11*Math.sin(i*4):0),s*w*(.91-i*i*.026),spots?.109:.048,spots?.115:.33,.052,i*.09);
   if(g)part(0x975530,.94+i*.099,y+1+i*.225,s*.178,.11,.103,.065);
  }
  for(const a of [-1,1]){
   const step=Math.sin(t)*s*a,reach=roo&&a===1?.5:y;
   const x=(roo?.32:elephant?.72:.54)*a,dx=.19*step;
   part(c,x+dx*.25,y-reach*.24,s*w*.61,elephant?.24:.143,reach*.39,elephant?.24:.139,.16*step);
   part(c,x+dx*.76,y-reach*.71,s*w*.61,elephant?.19:.082,reach*.327,elephant?.2:.085,.22*step);
   part(dark,x+dx+.04,y-reach+.073,s*w*.61,roo?.26:.15,.09,elephant?.19:.114);
  }
 }
 const tail=roo?1.1:cat?.76:.48;
 part(c,-.79-tail*.52,y-.23,Math.sin(t)*.15,tail,roo||fox?.175:.065,roo||fox?.152:.057,.39);
 return true;
}

export function bird(k,t,part){
 const duck=k==='Stockente',red=k==='Ara',white=k==='Möwe',eagle=k==='Weisskopfseeadler';
 const c=duck?0x77614a:red?0xd43729:white?0xe9ece8:0x332b26;
 const flap=duck?0:Math.sin(t)*(eagle?.21:.66);
 part(c,0,.13,0,.44,.19,.19);
 part(duck?0x1a6047:eagle?0xf9f3e2:c,.31,.30,0,.15,.15,.15);
 part(0xe3ac42,.48,.28,0,.144,.052,.067);
 part(c,-.43,.15,0,red?.44:.23,.045,.16,.16);
 for(const s of [-1,1]){
  part(0x12151b,.369,.34,s*.118,.023,.025,.024);
  if(duck){part(0x445c77,-.06,.15,s*.15,.26,.11,.058);continue}
  part(red?0xf6cd4f:c,0,.16+flap*.38,s*.42,.31,.075,.55,0,-s*flap);
  for(let j=0;j<4;j++)part(red?0x195992:0x252630,-.07*j,.16+flap*.84,s*(.99-.051*j),.083,.047,.38,0,-s*flap*.6);
 }
}
