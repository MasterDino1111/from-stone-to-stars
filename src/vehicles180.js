export const ships=['segel180','liner180'];
export const road180=['camper180','tow180'];
export const vehicles180={
 segel180:['⛵','Segelboot',1.7,{segel:3,balken:4,seil:3},'#fef2cf'],
 liner180:['⛴','Kreuzfahrtschiff',2.25,{stahl:32,glas:12,motor:4,polster:8,steuerung:2},'#f8f6e7'],
 camper180:['▤','Wohnmobil',1.85,{fahrwerk:1,polster:3,motor:1,reifen:4,scheibe:3},'#99ccc6'],
 tow180:['⚙','Abschleppwagen',2,{fahrwerk:1,motor:1,seil:2,stahl:6,reifen:4},'#efa421']
};
export function vessel(id,b){
 const sail=id==='segel180',l=sail?4:11,beam=sail?1.6:3.9;
 for(let i=0;i<4;i++)b(i<2?'#933f36':i===2?'#163446':'#b98155',0,i*.18-.39,0,l-.4*(3-i),.2,beam-.22*(3-i));
 for(const side of [-1,1]){
  b('#e6ded2',0,.53,side*(beam*.5-.04),l,.065,.065);
  for(let x=-l*.5;x<=l*.5;x+=.75)b('#c3d0d3',x,.35,side*(beam*.5-.04),.045,.41,.045);
 }
 if(sail){
  b('#60351e',-.4,1.97,0,.085,3.86,.085);
  for(let i=0;i<17;i++){
   const k=i/17;
   b('#fffbdb',-1.19+.8*k,1.46+.14*i,.16*Math.sin(k*3.14),1.6*(1-k),.15,.08);
   b('#e99655',.64-k*.71,1.42+.114*i,-.06,1.56*(1-k),.12,.06);
  }
 }else{
  b('#f2f0e9',-1,2.26,0,8.4,.15,3.4);
  b('#e9edec',-1,3.15,0,6.8,1.69,2.95);
  for(const side of [-1,1])for(let i=0;i<8;i++){
   const x=-4+i*.82;
   b('#294357',x,3.26,side*1.5,.67,.62,.055);
   b('#e9edec',x,1.19,side*1.56,.13,2.12,.14);
   b('#b45237',x,.61,side*1.12,.49,.54,.48);
  }
  for(const x of [-3.4,-1]){b('#c65231',x,4.36,0,.79,1,.92);b('#293342',x,4.91,0,.8,.24,.93)}
  b('#142c38',3.2,.97,0,.47,.98,1.86);
 }
}
export function truck180(id,b,wheel){
 for(const z of [-.88,.88]){
  for(const x of [-1.68,1.38])wheel(x,z,.315);
  b('#5a8293',1.57,1.35,z,1.03,.78,.07);
 }
 b('#34434a',0,.48,0,4.9,.18,1.87);
 b(vehicles180[id][4],0,.78,0,4.81,.44,1.94);
 b('#375c6b',2.31,1.42,0,.12,.91,1.88,.13);
 b('#fff4df',1.54,1.88,0,1.69,.13,1.98);
 if(id==='camper180'){
  b('#fff7e3',-.81,2.99,0,3.38,.13,2.18);
  for(const side of [-1,1]){
   for(let j=0;j<4;j++)b('#eee6d7',-2.37+j,1.94,side*1.03,.115,1.98,.1);
   b('#f8f6e8',-.85,2.65,side*1.03,3.2,.52,.12);
  }
  b('#347085',-1.24,1.12,-.65,2.18,.25,.76);
  b('#f5f1e4',-2,1.29,-.67,.45,.15,.57);
  b('#83573c',-1.32,1.38,.74,1.7,.84,.42);
 }else{
  b('#ec8d18',-1.22,1.65,0,2.72,.19,.23,-.49);b('#283338',-2.4,1.78,0,.065,1.11,.065);
  b('#ffce4f',1.56,2.04,0,.3,.19,1.34);
 }
}
