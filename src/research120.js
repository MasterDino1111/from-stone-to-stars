import {execute100} from './lab100.js';
import {ITEMS,BUILDINGS} from './data.js';
const groups=[
 'H . . . . . . . . . . . . . . . . He',
 'Li Be . . . . . . . . . . B C N O F Ne',
 'Na Mg . . . . . . . . . . Al Si P S Cl Ar',
 'K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr',
 'Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe',
 'Cs Ba . Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn',
 'Fr Ra . Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og',
 '. . La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu',
 '. . Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr'
];
const stores={C:'kohle',Fe:'eisen',Cu:'kupfer',Sn:'zinn',Si:'silizium',Au:'gold',Al:'aluminium',Zn:'zink',Co:'kobalt',Ti:'titan',He:'helium3'};
const names={C:'Kohlenstoff',Fe:'Eisen',Cu:'Kupfer',Sn:'Zinn',Si:'Silizium',Au:'Gold',Al:'Aluminium',Zn:'Zink',Co:'Kobalt',Ti:'Titan',He:'Helium'};
export function elements120(main,s){
 const table=document.createElement('article');table.className='elements120';
 table.innerHTML='<h3>Periodensystem</h3><p>Helle Felder zeigen Elemente mit Lagerbezug. Wähle ein Feld für passende Maschinen.</p><div><section></section></div><output></output>';
 main.append(table);const content=table.querySelector('section'),out=table.querySelector('output');
 groups.forEach((line,row)=>{
   let number=[1,3,11,19,37,55,87,57,89][row];
   line.split(' ').forEach((id,j)=>{
     if(id==='.'){if((row===5||row===6)&&j===2)number+=15;return;}
     const n=number++,item=stores[id],b=document.createElement('button');
     b.style.gridArea=(row+1)+' / '+(j+1);b.dataset.has=item?'1':'0';
     b.innerHTML='<small>'+n+'</small>'+id;
     b.onclick=()=>{
       const list=Object.values(BUILDINGS).filter(v=>v.input?.[item]).map(v=>v.name);
       out.textContent=(names[id]||id)+' · Ordnungszahl '+n+(ITEMS[item]?' · '+ITEMS[item].name+' im Inventar '+(s.inv[item]||0)+' · '+(list.slice(0,10).join(', ')||'Noch keine Maschinen'):' · Keine Lagerzuordnung');
     };
     content.append(b);
   });
 });
 content.querySelector('[data-has="1"]').click();
}
export function gate120(a,b,op,threshold){
 if(!['LICHT','REGEN','TEMP','BEWEGUNG','DEPOT'].includes(a)||!['LICHT','REGEN','TEMP','BEWEGUNG','DEPOT'].includes(b)||!['AND','OR','XOR'].includes(op)||!Number.isInteger(threshold)||threshold<0||threshold>100)throw Error('Schaltung prüfen');
 return ['IN A '+a,'GT C A '+threshold,'IN B '+b,'GT D B '+threshold,op+' E C D','OUT E','PIX 3 3 E'].join('\n');
}
export function circuit120({card,select,button,edit,w,v}){
 card('Logikgatter','Zwei Sensoren, ein Schwellenwert und ein Gatter. Die Schaltung erzeugt ein Programm für den Bordrechner.');
 const sensors=['LICHT','REGEN','TEMP','BEWEGUNG','DEPOT'];
 const left=select(sensors),op=select(['AND','OR','XOR']),right=select(sensors),limit=select(['über 0','über 10','über 25','über 50','über 75']);
 right.value=1;
 button('Schaltung in Editor laden',()=>{
   const code=gate120(sensors[left.value],sensors[right.value],op.selectedOptions[0].textContent,[0,10,25,50,75][limit.value]);
   edit.value=code;
   const vm=execute100(code,{LICHT:Math.round((w.daylight??1)*100),REGEN:Math.round((w.rain40||0)*100),TEMP:Math.round(v.six?.temp??20)});
   return 'Eingänge '+vm.r.C+' und '+vm.r.D+' · Ausgang '+vm.r.E+' · Noch nicht übertragen';
 });
}
