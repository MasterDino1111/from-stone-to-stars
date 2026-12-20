import {material} from './systems.js';
export const metals=['stahl','kupfer','aluminium','eisen'];
export function alloy(a,b,ratio){
 if(!metals.includes(a)||!metals.includes(b)||a===b||![1,2,3].includes(ratio))return null;
 const A=material(a),B=material(b),f=ratio/4,mix=k=>A[k]*f+B[k]*(1-f);
 // Fictional material model, used only by the game.
 const hard=mix('hard')+2*f*(1-f),flex=mix('flex'),density=mix('density');
 return {a,b,ratio,hard,flex,density,limit:Math.round(mix('limit')),load:hard*8+flex*3,efficiency:Math.min(1.32,1+(hard+flex-density)/40)};
}
export function spend(s,bill){
 if(s.creative)return true;
 if(!Object.entries(bill).every(([k,n])=>s.inv[k]>=n))return false;
 for(const [k,n] of Object.entries(bill))s.inv[k]-=n;
 return true;
}
export function testSample(s,{a,b,ratio,load,name}){
 const m=alloy(a,b,ratio);
 if(!m||!Number.isInteger(load)||load<1||load>120||typeof name!=='string'||!name.trim()||name.length>24)return 'Wähle zwei verschiedene Metalle, einen Namen und eine Prüflast von 1 bis 120.';
 const samples=s.journey.samples??=[];
 if(samples.length>=24)return 'Versuchsbuch voll. Entferne eine alte Probe.';
 if(!spend(s,{[a]:ratio,[b]:4-ratio}))return 'Vier passende Metallstücke fehlen.';
 const ok=m.load>=load;
 samples.push({...m,name:name.trim(),ok,loadTest:load});
 return ok?'Belastung bestanden. Die Probe kann in einen Antrieb eingebaut werden.':'Die Probe ist gebrochen. LUMA empfiehlt eine geringere Last oder mehr Stahl.';
}
export function tune(s,b,index){
 const d=s.journey.drives?.[b?.id],list=s.journey.samples,m=list?.[index];
 if(!d||!m?.ok||!Number.isInteger(index))return 'Stelle dich neben ein Fahrzeug mit Zusatzantrieb und wähle eine bestandene Probe.';
 if(d.plan.alloy)return 'Dieser Antrieb besitzt bereits eine Legierung.';
 d.plan={...d.plan,alloy:{a:m.a,b:m.b,ratio:m.ratio,name:m.name}};list.splice(index,1);
 d.boost*=m.efficiency;d.rate/=m.efficiency;
 return 'Legierung eingebaut. Mehr Schub und geringerer Verbrauch.';
}
export const chipPrograms={
 'Uhr':'CLR\nMOD A T 8\nPIX A 3 1\nSTORE 0 A',
 'Lichtschalter':'IN A LICHT\nGT B 40 A\nOUT B\nCLR\nPIX 3 3 B',
 'Bewegungsmelder':'IN A BEWEGUNG\nOUT A\nSEND A\nCLR\nPIX 4 4 A',
 'Zähler':'LOAD A 0\nADD A A 1\nSTORE 0 A\nMOD B A 8\nCLR\nPIX B 5 1',
 'Lieferroboter':'IN A DEPOT\nGT B A 0\nSKIP B\nBRING 1\nNOT C B\nSKIP C\nHOLE 1'
};
