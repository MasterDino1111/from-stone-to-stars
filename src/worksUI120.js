import {programs120,teach120} from './works120.js';
import {bureau,dispatch} from './city70.js';
import {ITEMS} from './data.js';
import {surname} from './town40.js';
export function industry120({s,w,card,select,act}){
 const r=bureau(s.journey.district),p=programs120(s);
 card('Volt · Elektroautos','Walzwerk → Karosseriepresse → Schweisszelle → Lackierkabine → Innenausbau → Endmontage → Rollenprüfstand. Die Endmontage braucht zusätzlich zwei Radsätze, ein Antriebsmodul und ein Steuergerät.');
 act(r.line120?'Zur Standardmontage':'Volt-Produktion aktivieren',()=>{r.line120=!r.line120;return r.line120?'Volt aktiv':'Standardmontage aktiv';});
 card('Auslieferung · '+(r.stock120||0)+' / 8 Autos','Stelle eine Kiste mit geprüften Autos höchstens 6 m vom Warenlager auf. Bei aktiver Volt-Produktion lädt es alle 8 Sekunden ein Auto. Alternativ wird ein geprüftes Auto aus deinem Inventar verwendet. Verbinde Warenlager, Autofabrik, Autohaus und Wohnhaus per Strasse.');
 act('Auto ausliefern',()=>dispatch(s,w));
 const stores=w.buildings.filter(b=>b.def.kind==='storage'),targets=w.buildings.filter(b=>['storage','engine','crafter','service'].includes(b.def.kind));
 card('Lieferroboter · '+p.count+' Fahrten',p.note||'Schritt vormachen bewegt ein Stück Ware. Die Schleife wiederholt deine Lieferungen alle 2 Sekunden und überspringt blockierte Ziele. Quelle mit Strom versorgen. Reichweite 32 m.');
 const name=b=>'#'+b.id+' '+(b.def.name||b.type)+' · '+b.x+', '+b.z;
 if(stores.length&&targets.length>1){
   const src=select(stores.map(b=>'Von '+name(b))),dst=select(targets.map(b=>'An '+name(b))),ware=select([]);
   function change(){
     ware.replaceChildren();const a=stores[src.value];
     for(const [k,n] of Object.entries(a.store||{}))if(n>0)ware.add(new Option((ITEMS[k]?.name||k)+' × '+n,k));
     if(!ware.options.length)ware.add(new Option('Kiste leer',''));
     if(targets[dst.value]===a)dst.value=String(targets.findIndex(b=>b!==a));
   }
   src.onchange=change;change();
   act('Schritt vormachen',()=>ware.value?teach120(s,w,{from:stores[src.value].id,to:targets[dst.value].id,key:ware.value}):'Keine Ware in der Kiste');
 }
 card('Programm · '+p.steps.length+' / 24',p.steps.map((a,j)=>(j+1)+'. #'+a.from+' → #'+a.to+' · '+(ITEMS[a.key]?.name||a.key)).join(' / ')||'Baue eine Kiste und ein Ziel. Fülle die Kiste, dann öffne den Laptop erneut.');
 if(p.steps.length){
   act(p.loop?'Schleife stoppen':'Schleife starten',()=>{p.loop=!p.loop;return p.loop?'Aktiv':'Pause';});
   act('Letzten Schritt entfernen',()=>{p.steps.pop();p.index=0;p.loop=false;return 'Programm pausiert';});
 }
}
export function profile120(f){
 const b=f.bio120;
 return ['Generation '+(f.generation||1),f.parent120!=null?'Elternhaus '+surname(f.parent120):'',Math.floor(f.age)+' Jahre',f.job||'Stellensuche','Vermögen '+Math.floor(f.cash)+' Taler',b?.talent,b?.business?'Eigener Betrieb · '+b.business.capital+' Taler Kapital · '+b.business.profit+' im Monat':'',...(b?.history||[]),...(f.memory100||[]),...(f.cv||[])].filter(Boolean).join(' • ');
}
