import {animal} from './life151.js';
import {airborne,swimmer} from './ecology152.js';

const ink=0x282124,white=0xefe7d4,gold=0xe7a336;
export function model(a,t,p){
 const {shape:k,color:c}=a,swing=Math.sin(t),is=(...names)=>names.includes(k);
 if(animal(k,t,p))return;
 if(swimmer(a)){
  if(k==='ray'){
   p(c,0,0,0,.81,.18,.72);p(ink,-1,0,0,.89,.034,.04);
   for(const s of [-1,1])p(c,-.09,.21*swing,s*.79,.56,.084,.98,0,-s*swing*.48);
  }else if(k==='turtle'){
   p(c,0,0,0,.7,.29,.54);p(0xb5ad68,.68,0,0,.22,.15,.16);
   for(const s of [-1,1])for(const j of [-1,1])p(0x7a964f,j*.34,.09*swing,s*.53,.17,.06,.36,0,-s*swing*.52);
   for(let j=-1;j<=1;j++)p(0x5b6031,j*.32,.241-.04*Math.abs(j),0,.17,.06,.25);
  }else{
   const broad=is('whale','orca','dolphin'),tail=k==='clown'?white:c;
   p(c,0,0,0,.91,.32,.3);p(white,.18,-.146,0,.64,.176,.245);
   p(c,-.77,0,swing*.09,.46,.18,.146);
   p(tail,-1.14,0,swing*.19,.19,broad?.053:.38,broad?.47:.055,-.36);
   p(c,-.14,.29,0,.13,.21,.043,.45);
   if(k==='dolphin')p(c,.87,-.04,0,.31,.076,.109);
   for(const s of [-1,1]){
    p(c,.04,-.12,s*.32,.25,.04,broad?.38:.2,0,s*.53);
    if(k==='orca')p(white,.38,.08,s*.245,.165,.082,.041);
    if(is('clown','stripe'))for(const x of [-.47,-.09,.33])p(k==='clown'?white:ink,x,0,s*(.26-.24*x*x),.062,.286,.05,.08);
   }
  }
  for(const s of [-1,1])p(ink,k==='turtle'?.76:.58,.05,s*(k==='turtle'?.12:.18),.044,.05,.042);
  return;
 }
 if(airborne(a)||is('hen','crane','ostrich','peacock','duck','swan','penguin')){
  const long=is('swan','crane','ostrich'),big=k==='penguin',flight=airborne(a);
  const h=flight?.05:big?.48:k==='crane'?.81:k==='ostrich'?1:.28,head=h+(big?.36:long?.69:.21);
  const beak=k==='toucan'?.32:k==='crane'?.26:.11;
  p(c,0,h,0,big?.245:.44,big?.46:.238,.232);
  if(big)p(white,.095,h,0,.192,.388,.185);
  if(long)p(c,.264,h+.34,0,.094,.45,.098,-.28);
  const x=big?.03:.34;
  p(a.name==='Weisskopfseeadler'?white:a.name==='Stockente'?0x1e6037:c,x,head,0,.173,.18,.163);
  p(gold,x+.13+beak*.86,head-.01,0,beak,.066,.064);
  if(!big)p(k==='peacock'?0x26877b:c,-.39,h+.082,0,k==='parrot'?.42:.23,.05,.154,.17);
  for(const s of [-1,1]){
   p(ink,x+.086,head+.043,s*.12,.033,.029,.032);
   if(flight){
    const flap=swing*(k==='eagle'?.23:.68);
    p(c,0,h+flap*.38,s*.42,.31,.078,.54,0,-s*flap);
    for(let j=0;j<4;j++)p(k==='parrot'?0x265f93:ink,-.073*j,h+flap*.86,s*(.98-.052*j),.091,.043,.37,0,-s*flap*.6);
   }else{
    p(c,-.06,h,s*.2,.27,.128,.078,big?.97:.1);
    if(!is('duck','swan'))p(gold,s*swing*.067,h*.46,s*.11,.043,h*.56,.044,s*swing*.17);
   }
  }
  if(k==='peacock')for(let j=-4;j<=4;j++)p(0x347562,-.51,.63,j*.083,.1,.47,.086,.36,0-j*.19);
  return;
 }
 if(is('snake','lizard')){
  for(let j=0;j<14;j++)p(j%3?c:0x80633c,.75-.127*j,.087,Math.sin(j*.59-t)*.177,.158,.115-j*.005,.118-j*.005);
  p(c,.86,.12,-swing*.16,.176,.105,.146);
  for(const s of [-1,1]){
   p(ink,.926,.17,-swing*.16+s*.104,.024,.024,.024);
   if(k==='lizard')for(const j of [-1,1])p(c,j*.4,.07,s*.185,.089,.063,.224,0,s*.2);
  }
  return;
 }
 const low=is('mouse','marmot','hare','squirrel','hedgehog','badger','otter'),heavy=is('bear','buffalo','rhino','panda','tapir','gnu');
 const tall=is('moose','llama','camel','camel2'),sit=is('meerkat','ape');
 const y=low?.337:sit?.67:tall?1.19:heavy?.85:.82,w=heavy?.52:low?.31:.32;
 const x=sit?.22:low?.52:.86,h=y+(sit?.59:low?.18:tall?.82:heavy?.235:.48);
 const dark=is('panda','badger','dog','gnu')?ink:c;
 p(c,0,y,0,low?.61:sit?.47:.91,heavy?.6:sit?.61:.39,w,sit?.93:0);
 p(c,x*.68,(h+y)*.5,0,.253,(h-y)*.59+.19,.256,-.44);
 p(c,x,h,0,.34,.287,.252);
 p(k==='anteater'?c:white,x+.217,h-.081,0,k==='anteater'?.46:.19,.119,.156);
 p(ink,x+(k==='anteater'?.61:.37),h-.035,0,.074,.072,.092);
 if(k==='rhino')p(white,x+.305,h+.153,0,.082,.26,.086,-.23);
 if(is('camel','camel2'))for(let j=0;j<(k==='camel'?1:2);j++)p(c,-.21+j*.51,y+.34,0,.32,.36,.28);
 if(is('horse','gnu'))p(ink,.43,y+.42,0,.137,.41,.15,-.46);
 if(k==='hedgehog')for(let j=-3;j<4;j++)p(ink,j*.115,y+.23,0,.087,.17,.24,.32);
 for(const s of [-1,1]){
  const ear=k==='hare'?.41:is('fox','lynx','cat','dog')?.205:.105;
  p(k==='panda'?ink:c,x-.116,h+.193+ear*.39,s*.154,.091,ear,.087,.23,s*.32);
  if(is('panda','badger','gazelle','oryx'))p(ink,x+.135,h+.032,s*.191,.102,.089,.066);
  p(ink,x+.184,h+.05,s*.204,.042,.046,.04);
  if(is('gazelle','oryx','ibex','buffalo','gnu','moose')){
   const wide=is('buffalo','gnu','moose');
   p(wide?white:ink,x-.075,h+.377,s*(wide?.348:.156),.06,k==='oryx'?.62:.33,k==='moose'?.18:.057,.31,s*(wide?.99:.2));
   if(wide)p(white,x-.106,h+.58,s*.574,.054,.165,.056,.2);
  }
  if(is('spots','lynx','hyena','doe','okapi'))for(let j=0;j<8;j++)p(k==='doe'||k==='okapi'?white:ink,(j%4-1.5)*.222,y+(j<4?.12:-.08),s*.275,.063,k==='okapi'?.17:.052,.058);
  for(const j of [-1,1]){
   const foot=j*(low?.29:sit?.27:.46),stride=swing*j*s;
   p(dark,foot+stride*.14*y,y*.54,s*w*.62,heavy?.18:.113,y*.61,heavy?.167:.115,stride*.25);
   p(ink,foot+stride*.26*y,.076,s*w*.62,.134,.089,.117);
  }
 }
 const bush=is('fox','squirrel','anteater','badger');
 p(c,low?-.58:-.86,y+(k==='squirrel'?.32:-.119),swing*.091,bush?.53:.31,bush?.189:.083,bush?.17:.081,k==='squirrel'?-1:.34);
}
