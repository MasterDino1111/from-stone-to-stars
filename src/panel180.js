import {region180,policies,commission,stars} from './region180.js';
import {ITEMS} from './data.js';
import {surname} from './town40.js';
import {civ,traits} from './civil60.js';
export function panel180(s,w,coop,guide,save,radio){
 const d=document.createElement('dialog');d.id='desk162';document.body.append(d);
 const el=(tag,t)=>{const a=document.createElement(tag);a.textContent=t;d.append(a);return a};
 const line=t=>el('p',t),title=t=>el('h3',t);
 const button=(t,f)=>{const b=el('button',t);b.onclick=f;return b};
 let tab='Versorgung',feedback='';
 const manage=(label,fn)=>{if(!coop.isGuest)button(label,()=>{feedback=fn()||'Gespeichert';save();draw()})};
 function draw(){
  const r=region180(s),c=civ(s),sites=s.journey.district?.sites||[],people=sites.flatMap(o=>o.families||[]);
  d.replaceChildren();
  button('Schliessen ×',()=>d.close()).className='exit';
  el('small','LUMA   /   18');el('h2','Meine Welt');
  for(const t of ['Versorgung','Gemeinde','Handel','Funk'])button((tab===t?'● ':'')+t,()=>{feedback='';tab=t;draw()});
  if(feedback)line(feedback);
  if(coop.isGuest)line('Die Spielleitung verwaltet die gemeinsame Welt.');
  if(tab==='Versorgung'){
   const issues=w.buildings.filter(b=>b.broken||b.flooded||b.heat180>=70||b.def.elec&&!b.paused&&!w.hasElec(b));
   title(issues.length?'Hilfe benötigt · '+issues.length:'Keine Störungen');
   for(const b of issues.slice(0,12)){
    const cause=b.broken?'Defekt':b.flooded?'Überflutet':b.heat180>=70?'Zu heiss · pausieren':'Ohne Strom';
    button(cause+' · '+b.def.name+' ↗',()=>{d.close();guide({name:b.def.name,x:b.x+.5,z:b.z+.5})});
   }
   title('Reparaturdienst');
   line('Benötigt eine Werkstatt oder Feuerwache und 1 Ersatzteil je Einsatz. Im Lager liegen '+(s.inv.ersatzteil||0)+'.');
   if(!sites.some(o=>o.kind===6||o.kind===11))line('Öffne Bauen → Stadt bauen und errichte eine Werkstatt.');
   manage(r.dispatch?'Dienst stoppen':'Dienst aktivieren',()=>{r.dispatch=!r.dispatch});
   title('Naturgefahren');
   line('Bei Stürmen können Stromleitungen ausfallen und Beben können Dämme beschädigen. Störungen erhöhen die Ladenpreise.');
   manage(c.hazards?'Gefahren ausschalten':'Gefahren einschalten',()=>{c.hazards=!c.hazards;if(!c.hazards){c.left=0;delete r.wave}});
   if(s.creative&&c.hazards)for(const event of ['Orkan','Erdbeben'])manage(event+' testen',()=>{c.event=event;c.left=18;delete c.front15;w.incident180=false});
  }else if(tab==='Gemeinde'){
   title('Gemeinderat · '+people.length+' Haushalte');
   line(r.mayor==null?'Sobald der erste Haushalt eingezogen ist, wird gewählt.':'Bürgermeister · '+surname(r.mayor)+' · '+policies[r.law]);
   line('Alle sechs Spielmonate wählen die Haushalte. Versorgung verteilt Vorräte, Naturschutz beschleunigt das Nachwachsen und Industrie erhöht die Produktion.');
   for(const [i,name] of policies.entries())manage((r.ballot===i?'✓ ':'')+name,()=>{r.ballot=i;return 'Stimme für die nächste Wahl abgegeben.'});
   line('Essensreserve · '+r.reserve);
   manage('5 Nahrung spenden',()=>{if(!(s.inv.nahrung>=5))return 'Es fehlen Lebensmittel.';s.inv.nahrung-=5;r.reserve+=5});
   for(const f of people){
    title(surname(f.i)+' · '+Math.floor(f.age)+' Jahre');
    line((f.job||'Ohne Stelle')+' · '+Math.floor(f.cash)+' Taler · '+(traits[f.trait]||'Neu zugezogen')+(f.birth180?' · Geburtstag am '+f.birth180.day+'.'+f.birth180.month+'.':''));
   }
  }else if(tab==='Handel'){
   title('Nachbarorte');
   if(!r.towns.length)line('Familienbetriebe mit 1’800 Talern Kapital können alle sechs Monate einen Handelsort gründen.');
   for(const t of r.towns){
    line(t.name+' · '+t.pop+' Einwohner · '+t.stock+' Holz');
    manage('3 Holz kaufen · 12 Taler',()=>{if(s.money<12||t.stock<3)return 'Vorrat oder Geld fehlt.';t.stock-=3;s.money-=12;s.inv.holz=(s.inv.holz||0)+3});
   }
   title('Handel mit anderen Sternen');
   line('Baue im Orbit eine Station mit Dock, Crew und AURORA. Pro Fahrt werden automatisch 4 Einheiten Stationsfracht und 2 Treibstoff verbraucht.');
   for(const [i,o] of (s.journey.world50?.orbit||[]).entries()){
    const a=o.base80;if(!a)continue;
    title('Station '+(i+1));
    const flight=r.routes.find(q=>q.station===i);
    if(flight){
     line(stars[flight.star]+' · '+(ITEMS[flight.k]?.name||flight.k)+' · '+(flight.left?flight.left+' Monate bis Ankunft':'Wartet auf Abflug')+' · '+flight.earned+' Taler');
     if(!flight.left)manage('Route beenden',()=>{r.routes.splice(r.routes.indexOf(flight),1)});
    }else{
     const choices=el('select','');
     for(const k of ['kobalt','ferrit','sporen','kristall','obsidian','gold','mondstein'])choices.add(new Option((ITEMS[k]?.name||k)+' · '+(a.stock?.[k]||0),k));
     for(const [j,name] of stars.entries())manage(name+' · '+(j+2)+' Monate · '+(140+j*65)+' Taler',()=>commission(s,i,j,choices.value)?'Route eingetragen.':'Dock, Crew oder Schiff fehlt.');
    }
   }
  }else{
   title('Textfunk · Chat mit Enter');
   line('Wählt denselben Kanal, um Nachrichten zu sehen. Alle Kanäle sind öffentlich.');
   for(const [i,k] of ['Alle','Bau','Flug','Rettung'].entries())button((radio.channel===i?'✓ ':'')+k,()=>{radio.channel=i;draw()});
   title('Rettung');
   line('Bei einem Notruf kannst du die Person markieren. Geh zu ihr und drücke E, um ihr aufzuhelfen. Mit Umschalt + E kannst du sie tragen.');
   for(const v of coop.peers.values())if(v.pos?.down180)button(v.name+' finden',()=>{d.close();guide({...v.pos,name:v.name})});
  }
  if(tab!=='Funk'){title('Letzte Ereignisse');for(const e of [...r.events,...c.news].slice(0,5))line(e)}
 }
 d.onclose=()=>d.remove();draw();d.showModal();
}
