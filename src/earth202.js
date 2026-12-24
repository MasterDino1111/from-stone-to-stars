import {ITEMS} from './data.js';
import {name42} from './living42.js';
import './earth202.css';
export function overview202({s,coop,bag,act,open,lab,photo,adaptive}){
 const dialog=document.createElement('dialog');dialog.id='earth202';
 dialog.innerHTML='<header><div><small>20.2　 /　 WELT</small><h2>Lebendige Erde</h2></div><button aria-label="Schliessen">×</button></header><nav></nav><section></section>';
 document.body.append(dialog);
 dialog.onclose=()=>dialog.remove();dialog.onkeydown=e=>e.stopPropagation();
 const nav=dialog.querySelector('nav'),main=dialog.querySelector('section');
 dialog.querySelector('button').onclick=()=>dialog.close();
 function add(parent,tag,text){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e}
 function action(title,hint,fn){
  const b=add(main,'button',title);add(b,'span',hint);b.onclick=()=>{dialog.close();fn()};
 }
 const j=s.journey,d=j.district,v=j.world50;
 const pages={
  Entdecken(){
   action('Bauwerkstatt','Rolltreppen, Türen, Baupläne und Grundstücke',()=>lab(1));
   action('Maschinen','Türsensor, Lüfter und Funkkamera aufstellen',()=>lab(2));
   action('Erfinden','Eigene Teile kombinieren und programmieren',()=>open('studioOpen'));
   action('Wasser & Energie','Brunnen, Turbinen, Schleusen und Pumpen',()=>lab(0));
   action('Haustechnik','Aufzug, Klima, Strom und Sanitäranlagen',()=>lab(6));
   action('Stadtplanung','Häuser, Arbeitsplätze und Rettungsdienste',()=>open('open37'));
   action('Fahrzeuge','Werkstatt, Tankstelle und Fahrzeughandel',()=>lab(4));
   action('Transport','Anhänger, Güterbahn und Abfahrtszeiten',()=>open('life36open'));
   action('Fotomodus','WASD bewegen · Q/E Höhe · Enter Foto · Esc zurück',photo);
   action('Grafikautomatik · '+(adaptive.active?'An':'Aus'),'Passt die Auflösung an die Bildrate an',adaptive.toggle);
  },
  Stadt(){
   const homes=d?.sites||[],families=homes.flatMap(b=>b.families||[]);
   const pop=families.reduce((n,f)=>n+1+(f.partner?1:0)+(f.kids||0),0);
   add(main,'h3',pop+' Bewohner · '+families.length+' Haushalte');
   if(!families.length)action('Erste Wohnung bauen','Erfülle Wohnwünsche und biete das Haus zur Miete an.',()=>open('open37'));
   for(const b of homes){
    for(const f of b.families||[]){
     const row=add(main,'article',name42(f.i)+' · '+b.name);
     add(row,'span',Math.round(f.joy)+' % zufrieden · '+Math.floor(f.cash)+' Taler verfügbar');
     add(row,'span',['Konto',f.partner&&'Partnerkonto',f.kids?'Kinderkonto':''].map((t,i)=>t&&t+' '+Math.floor(f.accounts202?.[i]||0)).filter(Boolean).join(' · '));
    }
    if(b.firm)add(main,'article',b.firm.name+' · '+Math.floor(b.firm.profit)+' Taler Gewinn');
   }
   add(main,'h3','Bereitschaft');
   for(const [id,title] of [[2,'Rettungsdienst'],[11,'Feuerwehr']]){
    const ready=homes.some(b=>b.kind===id&&d.staff?.some(t=>t.id===b.id&&t.active));
    add(main,'article',title+' · '+(ready?'im Dienst':'Gebäude und Personal nötig'));
   }
  },
  Technik(){
   const items=v?.items||[];
   add(main,'h3','Betrieb vor Ort');
   add(main,'article',items.filter(t=>t.running).length+' Maschinen aktiv · '+items.filter(t=>t.auto202).length+' automatische Türen');
   for(const o of items.filter(t=>t.strain>0||t.ruin))add(main,'article','Bauteil #'+o.id+' · '+(o.ruin?'eingestürzt':'überlastet · '+Math.round(o.strain)+' s'));
   action('Automatische Tür','Tür bauen. Türsensor höchstens 4 m daneben aufstellen. Kohle oder Turbinenstrom bereitstellen.',()=>lab(2));
   action('Kamera verbinden','Funkkamera und Funkmonitor auf demselben Kanal platzieren. Dann am Monitor Livebild wählen.',()=>lab(2));
   action('Rolltreppe','Unter Form wählen. Die Treppe fährt in Richtung der lokalen X-Achse. Drehung in Grad einstellen.',()=>lab(1));
   action('Einsturzgefahr','Bei aktiven Naturgefahren können überlastete Teile nach 12 Sekunden einstürzen. Baue zuerst Stützen.',()=>lab(1));
  },
  Team(){
   action('Freunde einladen','Gemeinsam bauen und Fahrzeuge teilen',()=>open('btnFriends'));
   const peers=[...coop.peers],stock=Object.entries(bag||{}).filter(([k,n])=>ITEMS[k]&&n>0);
   if(!peers.length||!stock.length)action('Rucksack öffnen','Für eine Übergabe brauchst du einen Mitspieler und Material im persönlichen Rucksack.',()=>open('bag90'));
   else{
    add(main,'h3','Direkt übergeben');
    const select=(title,opts)=>{const e=add(main,'select','');e.ariaLabel=title;opts.forEach(([k,t])=>e.add(new Option(t,k)));return e};
    const friend=select('Empfänger',peers.map(([id,t])=>[id,t.name]));
    const item=select('Gegenstand',stock.map(([k,n])=>[k,ITEMS[k].name+' × '+n]));
    const num=select('Anzahl',[1,5,10].map(n=>[n,String(n)]));
    const button=add(main,'button','Übergeben');
    button.onclick=()=>{
     if(bag[item.value]<+num.value){button.textContent='Zu wenig im Rucksack';return}
     act({a:'pocket',op:'pass',to:friend.value,k:item.value,n:+num.value});dialog.close();
    };
   }
   for(const [i,t] of (v?.templates||[]).entries()){
    add(main,'h3','Bauplan '+(i+1)+' · '+t.length+' Teile');
    const a=add(main,'textarea','');a.readOnly=true;a.value='BAU5-'+JSON.stringify(t);a.onclick=()=>a.select();
    const copy=add(main,'button','Baucode kopieren');
    copy.onclick=async()=>{try{await navigator.clipboard.writeText(a.value);copy.textContent='Kopiert'}catch{a.select();copy.textContent='Markierten Code kopieren'}};
   }
  }
 };
 for(const [name,render] of Object.entries(pages)){
  const tab=add(nav,'button',name);
  tab.onclick=()=>{for(const e of nav.children)e.classList.toggle('active',e===tab);main.replaceChildren();main.scrollTop=0;render()};
 }
 nav.firstChild.click();dialog.showModal();
}
