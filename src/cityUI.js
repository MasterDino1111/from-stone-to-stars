import {plan42,apartments} from './living42.js';
import {phoneHTML,phoneAction} from './phone40.js';
import {occupants,valuation,rent,price as quote,payRate,neighborhood} from './town40.js';
import {W,tools,kinds,wishes,roles,applicants,offer,appraisal,district,example,survey,findPlot,costs,plotCheck} from './district.js';
import {paints} from './districtView.js';
import {ITEMS} from './data.js';
import './city.css';
const taler=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'’');
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const button=(op,title,i='',on=false)=>'<button data-do="'+op+'" data-n="'+i+'" class="'+(on?'sel':'')+'">'+esc(title)+'</button>';
const options=(list,i)=>list.map((v,n)=>'<option value="'+n+'" '+(i===n?'selected':'')+'>'+esc(v)+'</option>').join('');
export function cityUI(s,w,p,commit,drive){
 const el=document.createElement('dialog');el.id='city37';document.body.append(el);
 el.innerHTML='<header><strong>Stadtbau</strong><nav></nav>'+button('exit','×')+'</header><main></main><footer role="status"></footer>';
 const main=el.querySelector('main'),tell=v=>el.querySelector('footer').textContent=v;
 let app=0,property=0,client=-1,page=0,a={kind:0,code:example(),name:'',paint:0,x:Math.floor(p.x)-5,z:Math.floor(p.z)+2},brush='F',selected=0,undo=[];
 const locate=()=>{const site=findPlot(w,district(s),p,a);if(site){a=site;return true;}return false;};
 locate();
 function btnVisit(o,i){
   return '<div class="line">'+button('inspect','Besichtigen',o.id+'-'+i)+button('rent','Vermieten · '+rent(o,i)+' / Monat',o.id+'-'+i)+'</div>';
 }
 function render(){
   const d=district(s),sites=d.sites;
   el.querySelector('nav').innerHTML=['Plan','Wünsche','Jobs','Orte','Handy'].map((label,i)=>button('tab',label,i,i===page)).join('')+button('car','Garage')+button('world50','Weltlabor');
   let h='';
   const row=(title,body)=>h+='<section><b>'+esc(title)+'</b>'+body+'</section>';
   if(page===0){
     const v=survey(a.code,a.kind),base=sites.find(b=>b.id===a.id),bill=costs(v,base&&{...base,code:plan42(base,a.level)});
     const why=plotCheck(w,d,a)||v.errors.join(' ');
     a.location=neighborhood(w,d,a);
     const deal=a.kind===0?quote(a,client):null,price=appraisal(v);
     if(a.kind===0)price.value=valuation(a);
     h='<div class="draft"><div><div class="line"><select id="ck" '+(a.id?'disabled':'')+'>'+options(kinds,a.kind)+'</select><input id="cn" maxlength="22" placeholder="Gebäudename" value="'+esc(a.name)+'"></div>'+
     (base?.floors?'<div class="line">'+Array.from({length:base.floors+1},(_,j)=>button('level',j?j+'. OG':'EG',j,j===(a.level||0))).join('')+'</div><small>Änderungen pro Etage vor dem Wechsel ausführen.</small>':'')+
     '<div class="map37">'+[...a.code].map((k,i)=>'<button title="'+tools[k][0]+'" data-do="tile" data-n="'+i+'" style="background:'+tools[k][2]+'">'+tools[k][1]+'</button>').join('')+'</div>'+
     '<div class="line">'+button('preset','Vorlage')+button('clear','Leer')+button('undo','↶ Zurück')+button('fresh','Neuer Plan')+'</div></div><div><div class="line">'+Object.keys(tools).filter(k=>k!=='X'||a.kind===7).map(k=>button('brush',tools[k][1]+' '+tools[k][0],k,k===brush)).join('')+'</div>'+
     '<p>Fassade & Dach <select id="color37">'+options(paints.map(o=>o[0]),a.paint)+'</select></p>'+
     '<div class="line">X '+a.x+' / Z '+a.z+' '+(a.id?'':button('find','Bauplatz suchen')+['←','→','↑','↓'].map((v,i)=>button('move',v,i)).join(''))+'</div>'+
     '<p>'+v.rooms.length+' Räume'+(a.kind===1?' · '+v.classes.length+' Klassen · '+v.seats+' Sitzplätze':'')+'</p>'+
     '<p>'+Object.entries(bill).map(([k,n])=>n+' '+ITEMS[k].name).join(' · ')+'</p>'+
     (a.kind===0?'<section><b>Hauswert · '+taler(price.value)+' Taler</b><p>'+price.area+' m² · Lage +'+a.location+' % · Fläche '+taler(price.space)+' · Räume +'+taler(price.layout)+' · Ausstattung +'+taler(price.interior)+'</p><small>1’000 bis 100’000 Taler vor Abzug für fehlende Wünsche</small></section>':'')+
     (deal?'<p>'+esc(wishes[client][0])+' · '+deal.percent+' % · '+taler(deal.price)+' / '+taler(deal.value)+' Taler<br>'+esc(deal.missing.join(' · '))+'</p>':'')+
     '<p class="check">'+esc(why||'Bauplatz und Einrichtung passen.')+'</p>'+button('build',a.id?'Umbau ausführen':'Jetzt bauen','',true)+'</div></div>';
   }
   if(page===1)wishes.forEach(([name,want,needs],i)=>{
     const home=sites.find(o=>o.res===i),lease=sites.find(o=>occupants(o).some(f=>f.i===i&&!f.owner));
     const available=sites.filter(o=>o.kind===0&&o.res==null&&occupants(o).length<apartments(o).length);
     row(name,'<p>'+esc(want)+'</p><p>'+Object.entries(needs).map(([k,n])=>n+' × '+tools[k][0]).join(' · ')+'</p>'+(lease?'Mietet in '+esc(lease.name):home?'✓ '+esc(home.name)+' · '+home.sale.percent+' % · '+taler(home.sale.price)+' Taler bezahlt · Bildung '+(home.education||0)+' %':button('house','Für mich planen',i)+available.map(o=>{
       const deal=quote(o,i);
       return '<p>'+esc(o.name)+' · '+deal.percent+' % · '+taler(deal.price)+' / '+taler(deal.value)+' Taler</p>'+(deal.missing.length?'<p>Fehlt · '+esc(deal.missing.join(' · '))+'</p>'+button('improve','Verbessern',o.id+'-'+i):'')+btnVisit(o,i)+(occupants(o).length?'':button('give','Für '+taler(deal.price)+' Taler verkaufen',o.id+'-'+i));
     }).join('')));
   });
   if(page===2){
     const workplaces=sites.filter(b=>roles.some(r=>r[1]===b.kind)),site=workplaces.find(b=>b.id===selected)||workplaces[0];selected=site?.id;
     const due=d.staff.reduce((v,t)=>v+payRate(t),0),expected=(d.pay||[]).reduce((v,t)=>v+t.income,0);
     row('Stadtkasse · '+Math.floor(s.money)+' Taler','<p>Monat '+(d.months+1)+' · Lohnlauf in '+Math.ceil(300-d.seconds)+' s · Löhne '+due+' · mögliche Einnahmen '+expected+' Taler</p><p>Ein Monat dauert 5 Minuten. Bezahlt wird in Vertragsreihenfolge. Ohne Lohn ruht der Dienst. Einnahmen hängen von bewohnten Häusern und Können ab.</p><div class="line">'+workplaces.map(b=>button('select',b.name+' #'+b.id,b.id,selected===b.id)).join('')+button('school','Schulhaus planen')+'</div>');
     if(site){
       const v=survey(site.code,site.kind);
       row(site.name+' · '+kinds[site.kind],site.kind===1?v.rooms.map((r,i)=>'<p>Raum '+(i+1)+' · '+r.seats+' Plätze · '+(r.board?'Tafel erreichbar':'Tafel fehlt oder versperrt')+'</p>').join(''):'<p>Pro Beruf kannst du eine Stelle besetzen.</p>');
       applicants.forEach(([name,skill,pay,role],i)=>{
         if(roles[role][1]!==site.kind)return;
         const t=d.staff.find(t=>t.i===i);
         const sales=Math.min(sites.reduce((n,b)=>n+occupants(b).length,0),skill)*roles[role][3];
         if(t)pay=payRate(t);
         row(roles[role][0]+' · '+name+' · '+skill+'/5','<p>'+pay+' Taler pro Monat · '+(role?'Umsatz bis '+sales+' Taler':'bis '+(skill+1)+' Kinder')+'</p>'+(t?(t.id===selected?'Erhalten '+t.balance+' Taler · '+(t.active?'im Dienst':'wartet auf Lohnlauf')+' '+button('fire','Entlassen',i):'Andere Stelle'):button('interview','Vorstellungsgespräch',i)));
       });
     }
     row('Berufe und Arbeitsplätze',roles.map(([title,kind],r)=>'<p>'+title+' · '+kinds[kind]+' '+button('jobplan','Planen',r)+'</p>').join(''));
     for(const m of d.history)row('Monat '+m.month,'<p>'+m.total+' Taler Lohn · '+m.income+' Einnahmen · '+m.places+' Schulplätze · '+m.learning+' Lernpunkte</p>');
   }
   if(page===3){
     row('Bauverzeichnis',button('fresh','Neues Gebäude'));
     row('Bestehende Gebäude einbinden','<p>Wähle eine Anlage im Umkreis von acht Metern. Im freien Bau kannst du Wände, Türen und Räume darum herum zeichnen. ◩ lässt die ursprüngliche Funktion frei.</p><div class="line">'+w.buildings.filter(b=>Math.hypot(b.x+.5-p.x,b.z+.5-p.z)<8&&b.def.size<=5).map(b=>button('around',b.def.name+' #'+b.id,b.id)).join('')+'</div>');
     for(const b of sites)row(b.name+' · '+kinds[b.kind]+(b.kind===0?' · '+taler(valuation(b))+' Taler':''),'<p>X '+(b.x+5)+' / Z '+(b.z+4)+' · '+Math.round(Math.hypot(b.x+5-p.x,b.z+4-p.z))+' m</p>'+button('edit','Umbauen',b.id)+button('guide','Weg zeigen',b.id)+(b.res==null&&!occupants(b).length?button('remove','Abbauen',b.id):''));
   }
   if(page===4)h=phoneHTML(s,w,app,property);
   main.innerHTML=h;
 }
 function fresh(kind){client=-1;brush='F';a={kind,code:example(kind),name:'',paint:a.paint,x:a.x,z:a.z};undo=[];page=0;locate();}
 el.oninput=e=>{if(e.target.id==='cn')a.name=e.target.value;};
 el.onchange=e=>{
   if(e.target.id==='p40site'){property=+e.target.value;render();return;}
   if(e.target.id==='ck'){fresh(+e.target.value);render();}
   if(e.target.id==='color37'){a.paint=+e.target.value;render();}
 };
 el.onclick=e=>{
   const target=e.target.closest('button');if(!target)return;
   const {do:op,n}=target.dataset,i=+n,d=district(s);
   if(target.dataset.phone){
     if(target.dataset.phone==='app'){app=+target.dataset.index;el.scrollTop=0;tell('Handy · Stadtverwaltung');}
     else tell(commit(phoneAction(el,target,d)));
     render();return;
   }
   if(op==='rent'||op==='inspect'){const [id,k]=n.split('-').map(Number);tell(commit({op:'phone',cmd:op,id,i:k}));if(op==='inspect'){el.close();return;}render();return;}
   if(op==='exit')return el.close();
   if(op==='world50'){el.close();commit({op});return;}
   if(op==='car'){el.close();drive();return;}
   if(op==='tab')page=i;
   if(['tab','school','fresh','house','jobplan','improve','edit'].includes(op)){el.scrollTop=0;tell('Änderungen werden erst beim Ausführen übernommen.');}
   if(op==='brush'){brush=n;tell(tools[n][0]+' ausgewählt. Tippe auf ein Feld.');}
   if(op==='fresh'||op==='school'||op==='house')fresh(op==='school'?1:0);
   if(op==='house'){client=i;tell(wishes[i][0]+' · '+wishes[i][1]);}
   if(op==='jobplan')fresh(roles[i][1]);
   if(op==='around'){
     const b=w.byId(i);if(!b)return;
     fresh(7);a.name=b.def.name;a.x=b.x-5+Math.floor(b.def.size/2);a.z=b.z-4+Math.floor(b.def.size/2);
     a.code=[...a.code].map((k,j)=>w.at(a.x+j%11,a.z+Math.floor(j/11))?'X':k).join('');
     tell('◩ markiert bestehende Anlagen. Plane Wände und Einrichtung darum herum.');el.scrollTop=0;
   }
   if(op==='level'){const old=d.sites.find(b=>b.id===a.id);a.level=i;a.code=plan42(old,i);undo=[];}
   if(op==='interview'){
     const [name,skill,wage,role]=applicants[i];
     const accept=confirm(name+' · '+roles[role][0]+'\n„Ich habe Stufe '+skill+' von 5 und möchte '+wage+' Taler im Monat.“\nVertrag für diesen Standort abschliessen?');
     if(accept)tell(commit({op:'hire',id:selected,i}));
   }
   if(op==='select')selected=i;
   if(op==='edit'||op==='improve'){
     const [id,k]=n.split('-').map(Number);
     a={...d.sites.find(b=>b.id===id)};client=k??-1;page=0;undo=[];
   }
   if(op==='guide'){commit({op,id:i});el.close();return;}
   if(op==='tile'||op==='preset'||op==='clear'){
     undo.push(a.code);if(undo.length>100)undo.shift();
     a.code=op==='tile'?a.code.slice(0,i)+brush+a.code.slice(i+1):op==='preset'?example(a.kind):'.'.repeat(99);
   }
   if(op==='undo'&&undo.length)a.code=undo.pop();
   if(op==='find')tell(locate()?'Nächster freier Platz gefunden.':'Kein Platz im Umkreis. Gehe auf eine freie Fläche.');
   if(op==='move'){a.x+=[-1,1,0,0][i];a.z+=[0,0,-1,1][i];}
   if(op==='build'){
     const reason=commit({op,site:a});tell(reason||'Gebaut. Nutze „Weg zeigen“, um zum Eingang zu gelangen.');
     if(!reason){page=3;if(a.kind!==0)selected=a.id||d.serial;fresh(a.kind);page=3;}
   }
   if(op==='remove'&&!confirm('Unbewohntes Gebäude ohne Materialrückgabe abbauen?'))return;
   if(['hire','fire','give','remove'].includes(op)){
     const [id,k]=n.split('-').map(Number);
     if(op==='give'){
       const deal=quote(d.sites.find(b=>b.id===id),k);
       if(deal.percent<100&&!confirm('Nur '+deal.percent+' % erfüllt. Für '+taler(deal.price)+' statt '+taler(deal.value)+' Taler endgültig verkaufen?'))return;
     }
     tell(commit({op,id:op==='give'||op==='remove'?id:selected,i:op==='give'?k:i}));
   }
   render();
 };
 el.onclose=()=>el.remove();render();tell('Wähle ein Bauteil und tippe auf ein Feld. Norden ist oben.');el.showModal();
}
