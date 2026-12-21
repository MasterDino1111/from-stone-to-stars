import {devices,deviceModel} from './build170.js';
import {facilities,furnishings,fieldModel} from './airfield162.js';
import {pads,chassis} from './fleet.js';
import {plants,goods} from './materials.js';
import {machines,recipes} from './automation.js';
import {PART_MACHINES} from './parts.js';
import {chamfer} from './craft.js';
import * as T from 'three';
import {HOUSE_DEFS,buildHouse} from './houses.js';
import {H,WALLS,ROOFS,BUILD_DEFS,DECO_DEFS,POWER_DEFS,DORF_DEFS,CITY_DEFS,DEEP_DEFS,buildModular} from './modular.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const belt={kind:'belt',speed:2.6,top:.38};
export const extraBuildings={},icons={},groups=[];
function group(name,entries){
 groups.push({name,items:Object.keys(entries)});
 for(const [id,[icon,title,cost,desc,opts]] of Object.entries(entries)){
   icons[id]=icon;
   extraBuildings[id]={size:1,scale:1,kind:'custom',name:title,cost,desc,...opts};
 }
}
group('Logistik',{
 bergband:['⛰','Bergband',{holz:2,kupfer:1},'Folgt der Neigung in beide Richtungen.',belt],
 weiche:['⑂','Verteiler',{holz:3,kupfer:2},'Abwechselnd geradeaus und rechts. Wartet bei Rückstau.',belt],
 filter:['◈','Sortierer',{holz:3,eisen:1},'Erze und Metalle rechts, alles andere geradeaus.',belt],
 bruecke:['🌉','Bandbrücke',{stein:3,holz:2},'Erhöhtes Band über Land und Wasser.',{...belt,top:1.22,span:true}],
 schiene:['🛤','Gleis',{holz:1,eisen:1},'R legt die Fahrtrichtung fest. E startet die Güterlore. Auch für Waren.',{...belt,speed:5,top:.22,walk:true}],
 lift:['↕','Lastenlift',{holz:6,eisen:3},'Fährt Spieler und Fracht auf 3 m. Oben in Pfeilrichtung aussteigen.',{...belt,speed:.35,walk:true,top:.24}],
 damm:['🌊','Staudamm',{stein:18,eisen:4},'Staut bis zu 8 Felder hinter dem Wehr. Vorsicht bei tiefen Ufern! Liefert Tag und Nacht Strom bis 12 Felder.',{kind:'power',size:2,water:true,radius:12}],
});
group('Automatisierung',machines);
for(const id of Object.keys(machines))extraBuildings[id].automatic=true;
group('Teilefabrik',PART_MACHINES);
for(const [category,entries] of Object.entries(plants)){
 group(category,entries);
 for(const id of Object.keys(entries))if(extraBuildings[id].input&&!extraBuildings[id].dedicated)recipes.push(id);
}
recipes.push('induktion','glaswanne','kupferofen','raffinerie');
for(const id of Object.keys(PART_MACHINES)){extraBuildings[id].automatic=true;if(!recipes.includes(id))recipes.push(id);}
group('Industrie',{
 bestelllager:['🚛','Bestelllager',{fahrwerk:1,reifen:4,steuerung:1},'Mit E einen Zielbestand festlegen. Ein LKW fährt über Strassen zum Vorratslager und holt bis zu 10 Stück über der Reserve ab. Entnahme per Greifer.',{kind:'storage',elec:true}],
 ladebahnhof:['🚂','Ladebahnhof',{eisen:8,kupfer:3,chip:1},'Mit E oder per Band beladen. Der Zug bringt bis zu 12 Stück über verbundene Gleise zum nächsten Zielbahnhof.',{kind:'storage',elec:true}],
 zielbahnhof:['🚉','Zielbahnhof',{eisen:5,holz:4},'Empfängt Züge. Gibt Waren in Pfeilrichtung aus.',{kind:'storage'}],
 bauport:['🏗️','Bauroboter',{eisen:6,chip:2,glas:2},'Mit V kopieren und im Umkreis von 24 Feldern einsetzen. Der Roboter verbaut Material aus dem Rucksack. Umschalt + Klick baut direkt.',{kind:'station',elec:true,radius:24}],
 lieferbox:['🚁','Lieferdrohne',{eisen:4,chip:2,kupfer:2},'Lager füllen und mit E den Zielbestand im Rucksack einstellen. Liefert bis zu 5 Stück pro Flug über 40 Felder.',{kind:'storage',elec:true,radius:40}],
 logik:['🔀','Wenn-dann-Schalter',{chip:1,kupfer:3},'Lager hinter den Schalter stellen. Der Pfeil zeigt auf die Maschine, die bei erfüllter Bedingung läuft.',{kind:'station'}],
 akku:['🔋','Solarspeicher',{kupfer:5,glas:2,eisen:3},'Im Radius eines Solarpanels laden. Liefert nachts bis zu 300 Sekunden Strom für 8 Felder.',{kind:'station',radius:8}],
 pumpe:['🛢️','Ölpumpe',{eisen:5,kupfer:3},'Gewinnt alle 4 Sekunden Rohöl. Mit mindestens einem Rohr an eine Raffinerie anschliessen.',{kind:'station',elec:true}],
 rohr:['➕','Ölrohr',{eisen:1},'Verbindet Pumpe und Raffinerie über direkt benachbarte Felder.',{kind:'station',walk:true}],
 raffinerie:['🏭','Raffinerie',{glas:3,eisen:6,kupfer:3},'Verarbeitet zwei Fässer Rohöl zu Treibstoff.',{kind:'crafter',elec:true,input:{rohoel:2},makes:'treibstoff',time:6}],
 generator:['⚡','Treibstoffgenerator',{eisen:6,kupfer:4},'Mit E oder Band befüllen. Ein Fass Treibstoff liefert 50 Sekunden Strom für 9 Felder.',{kind:'station',input:{treibstoff:1},radius:9}]
});
for(const id of groups.at(-1).items)Object.assign(extraBuildings[id],{industrial:true,special:id!=='raffinerie'});
const lab={kind:'station',lab:true,elec:true};
group('Erfinderwerkstatt',{
 montage33:['⌘','Montagebank',{stahl:3,chip:1,kabel:2},'Mit E deine Erfindungen planen, testen und in Serie bauen. Benötigt Strom.',{kind:'station',elec:true,studio:true}],
 kranwerk:['⚙','Modulkran',{motor:1,stahl:3,seil:1},'E öffnet die Montage. Zwischen zwei Lagern aufstellen. Strom erforderlich.',lab],
 formdruck:['▧','3D-Drucker',{motor:1,steuerung:1,stahl:2},'Eigene Blöcke der Baufabrik als Bausatz drucken. Mit E starten.',lab],
 leitstand:['⌨','Prozessrechner',{chip:2,kabel:3,sensor:1},'Steuert die Maschine vor sich. Ein Roboterdepot an der Seite kann Waren transportieren.',lab],
 kernlabor:['⚛','Materiallabor',{optik:1,glas:2,platine:1},'Untersuche mit E Materialproben und bestimme Isotope.',lab],
 biotop:['♧','Forschungsbiotop',{scheibe:3,ton:2,sensor:1},'Beobachte den Nahrungskreislauf. Gib Erde und Wasser hinzu. Nahrung kommt vorne heraus.',lab]
});
group('Kernenergie',{
 reaktor:['⚛','Spaltungsreaktor',{messkopf:1,leichtbau:2,beton:8},'Spielmodell der Kernspaltung. Ein Kernmodul und vier Wasser liefern 96 kW für 120 Sekunden. Mit E oder Band befüllen.',{kind:'station',input:{kernmodul:1,wasserkanne:4},radius:14,industrial:true,special:true}]
});
group('Haustechnik',{
 herd34:['🍳','Elektroherd',{platte:2,kabel:2,glas:1},'Mit Strom ein Fleisch zu einem Braten garen. Mit E befüllen oder ein Band anschliessen.',{kind:'crafter',input:{fleisch:1},makes:'braten',time:3,elec:true,house:true}],
 garagentor:['▤','Garagentor',{platte:2,feder:2},'Öffnet sich bei Annäherung. Mehrere nebeneinander bilden ein breites Tor.',{kind:'station',walk:true}],
 hauslift:['↕','Hauslift',{motor:1,seil:2,stahl:2},'Mit E zwischen Erdgeschoss und Obergeschoss fahren. Einen OG-Boden daneben setzen.',{kind:'station',walk:true,elec:true}],
 wasserleitung:['🚰','Wasserleitung',{rohrteil:1},'Verbindet Brunnenpumpe mit Waschbecken und Dusche.',{kind:'station',walk:true}],
 becken:['🚰','Waschbecken',{porzellan:1,rohrteil:1},'E zum Trinken. Benötigt eine Verbindung zur Brunnenpumpe.',{kind:'station'}],
 dusche:['🚿','Dusche',{fliese:2,rohrteil:2,scheibe:1},'E zum Duschen. Frischt die Ausdauer auf.',{kind:'station',walk:true}],
 schiebefenster:['🪟','Schiebefenster',{scheibe:2,balken:1},'Mit E die Fensterhälften verschieben.',{kind:'station'}],
 ablage:['🗄','Warentisch',{balken:2,schraube:1},'Mit E einlagern. Die erste Ware steht auf der Tischplatte.',{kind:'storage'}],
 ladestation:['🔌','Ladesäule',{kabel:2,zelle:2},'Leitet Strom zu Fahrzeugstellplätzen und Maschinen weiter.',{kind:'power',relay:true,radius:6}],
 kurve:['↱','Kurvenband',{holz:2,kupfer:1},'Nimmt Ware von hinten an und lenkt sie nach rechts.',{...belt,turn:true}],
 kreuzung:['✚','Bandkreuzung',{eisen:2,kupfer:2},'Förderbänder kreuzen sich ohne Richtungswechsel. Je eine Ware passiert die Mitte.',{...belt,cross:true}],
 schutzzone:['🚩','Baugrenze',{holz:4,farbtuch:1},'Nur die Spielleitung darf im Umkreis von 12 Feldern bauen, drehen und abreissen.',{kind:'station'}]
});
for(const id of groups.at(-1).items)extraBuildings[id].utility=true;
group('Fahrzeuge',pads);
group('Flughafen',facilities);
group('Wohnkomfort',furnishings);
group('Hausbau',{
 boden:['▦','Dielen',{holz:2},'Grundfläche für Wände und Möbel.',{kind:'floor'}],
 wand:['▤','Holzwand',{holz:3},'Eine Wand mit tragenden Balken.'],
 fenster:['▥','Fensterwand',{holz:2,glas:1},'Verglaste Wand mit Fensterkreuz.'],
 tuer:['🚪','Haustür',{holz:3},'Öffnet sich, wenn du näher kommst.',{walk:true}],
 dach:['⌂','Dach',{holz:3},'Ziegeldach über Wänden und Möbeln.',{walk:true}],
 treppe:['◩','Treppe',{holz:3},'Stufen zur nächsten Ebene.',{walk:true}],
 tisch:['🍽','Tisch',{holz:2},'Esstisch mit Keramikschale.'],
 bank:['🪑','Sitzbank',{holz:2},'Mit E ausruhen.',{walk:true}],
 ...BUILD_DEFS,
 ...HOUSE_DEFS,
});
group('Verzierung',DECO_DEFS);
group('Strom',POWER_DEFS);
group('Dorf & Projekte',DORF_DEFS);
group('Stadt',CITY_DEFS);
group('Tiefe & Welt',DEEP_DEFS);
group('Mauerwerk',{
 steinboden:['▦','Steinplatten',{stein:3},'Ebene, verfugte Bodenplatten.',{kind:'floor'}],
 steinwand:['▤','Bruchsteinwand',{stein:4},'Massives Mauerwerk mit versetzten Fugen.'],
 fachwerk:['╳','Fachwerk',{holz:3,stein:1},'Heller Putz mit gekreuzten Streben.'],
 panorama:['▥','Panoramafenster',{holz:2,glas:3},'Raumhohes Glas im Holzrahmen.'],
 schiefer:['▰','Schieferdach',{stein:3},'Flaches Dach über Möbeln und Wänden.',{walk:true}],
 glasdach:['◇','Glasdach',{glas:2,holz:1},'Oberlicht für den Wintergarten.',{walk:true}],
});
group('Einrichtung',{
 polsterbett:['🛏','Polsterbett',{holz:3,fell:2},'Holzbett mit Kissen und Wolldecke.'],
 bibliothek:['📚','Bibliothek',{holz:4},'Vier Fächer mit bunten Büchern.'],
 sofa:['🛋','Sofa',{holz:2,fell:2},'Gepolstertes Sofa mit Armlehnen.'],
 schrank:['▥','Kleiderschrank',{holz:4,kupfer:1},'Doppeltüren mit Messinggriffen.'],
 webteppich:['▧','Webteppich',{fell:2},'Gewebter Teppich mit Bordüre.',{walk:true}],
 pflanze:['🪴','Zimmerpflanze',{stein:1,holz:1},'Blattpalme im Tontopf.'],
 feuerstelleInnen:['🔥','Wohnzimmerkamin',{stein:5,holz:1},'Steinkamin mit glühender Glut.'],
 stuhl:['🪑','Stuhl',{holz:2},'Passend zum Esstisch.'],
});
export const walls=['wand','fenster','tuer','steinwand','fachwerk','panorama'];
for(const id of WALLS)extraBuildings[id].wall=true;
for(const id of ['dach','schiefer','glasdach',...ROOFS])extraBuildings[id].roof=true;
for(const group of groups.filter(g=>['Hausbau','Mauerwerk','Einrichtung'].includes(g.name)))
 for(const id of group.items)if(!extraBuildings[id].hollow)extraBuildings[id].house=true;
for(const id of ['bett','regal','teppich','topfpflanze','laterne'])extraBuildings[id].house=true;
// The same storey height drives geometry, walking surfaces and roof placement.
group('Blöcke & Treppen',{
 holzblock:['▣','Holzblock',{holz:2},'Stapelbar. Zwei Blöcke bilden ein Podest, vier reichen zum Obergeschoss.',{block:true}],
 steinblock:['◼','Steinblock',{stein:2},'Stapelbar und mit Holzblöcken kombinierbar. Vier Stück sind ein Stockwerk.',{block:true}],
 lauf1:['◩','Treppe unten',{holz:3},'R dreht den Aufstieg. Danach Treppe oben oder zwei Blöcke als Podest setzen.',{stairs:0}],
 lauf2:['◩','Treppe oben',{holz:4},'An Treppe unten oder Podest anschliessen. Am Ende OG-Boden setzen.',{stairs:1}],
});
group('Licht',{
 fackel:['🔥','Standfackel',{holz:2,kohle:1},'Flackerndes Feuerlicht ohne Strom.',{light:['#ff9740',1.38,1.7]}],
 leselicht:['💡','Stehleuchte',{holz:2,glas:1,kupfer:1},'Warmes Dauerlicht für Wohnräume.',{light:['#ffdf99',1.53,2.4]}],
 kristalllicht:['💎','Kristallleuchte',{stein:2,kristall:1},'Kühles, blaues Licht für Wege und Eingänge.',{light:['#77dfff',.72,2.2]}],
});
group('Obergeschoss',{
 ogboden:['▦','OG-Boden',{holz:3},'Begehbarer Boden über dem Erdgeschoss. Treppenöffnung frei lassen.',{slab:true,walk:true}],
});
for(const id of ['holzblock','steinblock','lauf1','lauf2','ogboden','fackel','leselicht','kristalllicht']){
 const d=extraBuildings[id];d.house=true;if(d.block||d.stairs!=null)d.walk=true;
}
extraBuildings.regal.kind='living';extraBuildings.regal.desc='Bücher mitnehmen, lesen und zurückgeben.';
export const upstairs=[...Object.keys(furnishings).filter(k=>k!=='schacht170'),'wand','fachwand','fenster','tuer','panorama','bank','tisch','bett','regal','sofa','leselicht','fackel','kristalllicht'];
for(const base of upstairs){
 const id='og_'+base,d=extraBuildings[base];
 groups.at(-1).items.push(id);icons[id]=icons[base];
 extraBuildings[id]={...d,house:true,upper:true,base,name:'OG · '+d.name,desc:'Auf OG-Boden setzen. '+d.desc};
}
group('Hof & See',{
 kanal:['💧','Bewässerung',{stein:4,holz:2},'Am Wasser bauen. Felder bis sechs Felder entfernt wachsen doppelt so schnell.',{water:true}],
 gehege:['🐇','Hasengehege',{holz:8},'Mit Nahrung Hasen anlocken, zähmen und züchten.',{size:2}],
 bootshaus:['⛵','Bootssteg',{holz:8,fell:1},'Auf dem Wasser. Mit E einsteigen und aussteigen, mit WASD rudern.',{water:true,walk:true}],
 angel:['🎣','Angelplatz',{holz:3},'Am Wasser mit E auswerfen und beim Biss erneut E drücken.',{water:true,walk:true}]
});
const wood='#af7543',dark='#583c31',steel='#536777',light='#b6cbd1',gold='#eda446',blue='#45bbce',red='#a64534';
const materials=new Map();
export function box(g,c,x,y,z,w,h,d,angle=0,name=''){
 if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.74}));
 const o=new T.Mesh(new T.BoxGeometry(w,h,d),materials.get(c));o.rotation.z=angle;o.name=name;o.position.set(x,y,z);g.add(o);return o;
}
// Join static model components into a single vertex-coloured mesh.
const material=new T.MeshStandardMaterial({vertexColors:true,flatShading:true});
export function bake(g){
 const list=[];
 for(const o of [...g.children]){
   if(!o.isMesh||o.name)continue;
   o.updateMatrix();
   chamfer(o);const geo=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix);
   const colors=new Float32Array(geo.attributes.position.count*3);
   for(let i=0;i<colors.length;i+=3)o.material.color.toArray(colors,i);
   geo.setAttribute('color',new T.BufferAttribute(colors,3));list.push(geo);g.remove(o);
 }
 if(list.length){const mesh=new T.Mesh(mergeGeometries(list),material);mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);}
 return g;
}
function car120(g,scale,body,complete){
 const group=new T.Group();group.scale.setScalar(scale);g.add(group);
 box(group,body,0,.145,0,.83,.135,.395);
 box(group,body,0,.24,0,.73,.08,.39);
 box(group,'#284256',-.04,.305,0,.43,.15,.342);
 box(group,body,-.04,.386,0,.38,.035,.36);
 for(const side of [-1,1]){
   box(group,body,-.055,.31,.177*side,.033,.15,.016);
   box(group,'#d3ffff',.413,.182,.126*side,.017,.055,.098);
   box(group,'#ff6055',-.414,.185,.125*side,.014,.065,.105);
   if(complete)for(const x of [-.255,.25]){
     const w=new T.Mesh(new T.CylinderGeometry(.096,.096,.07,12),new T.MeshStandardMaterial({color:0x17222d}));
     w.rotation.x=Math.PI/2;w.position.set(x,.096,side*.194);group.add(w);
     box(group,light,x,.096,side*.23,.076,.076,.012);
   }
 }
 return bake(group);
}
function machineModel(g,d,id){
 const b=(...args)=>box(g,...args),dark='#233747',brass='#eea54e',mint='#4eccc1',ivory='#d4ded3';
 const accent=d.accent|| (d.kind==='inserter'?brass:d.kind==='service'?'#ff6546':d.kind==='storage'?mint:id==='gewaechshaus'?'#80c85c':'#429aca');
 b(dark,0,.105,0,.95,.21,.95);
 for(const z of [-.415,.415])b(accent,0,.21,z,.94,.08,.07);
 if(['werk_rohbau','werk_lackiert','werk_fahrzelle','werk_montageauto','werk_pruefwagen'].includes(id)){
   const paint=id==='werk_lackiert',test=id==='werk_pruefwagen';
   for(let j=-4;j<=4;j++)b(steel,j*.099,.243,0,.064,.062,.63);
   for(const z of [-.37,.37]){
     b(ivory,0,.59,z,.095,.78,.09);
     b(dark,0,.95,z,.92,.088,.096);
     for(const x of [-.38,.38])b(brass,x,.42,z,.066,.36,.069);
   }
   const car=car120(g,.95,id==='werk_rohbau'?steel:test?'#10ad9a':'#df6247',test||id==='werk_montageauto');
   car.name='volt120';car.position.y=.272;
   const bridge=new T.Group();bridge.name='bridge120';g.add(bridge);
   box(bridge,test?mint:brass,0,.98,0,.13,.09,.89);
   for(const z of [-.265,.265]){
     box(bridge,dark,0,.81,z,.066,.31,.071);
     box(bridge,paint?'#ff905f':mint,0,.63,z,.085,.07,.082);
   }
   const scan=box(bridge,blue,0,.708,0,.018,.016,.49,0,'scan120');
   scan.material=new T.MeshBasicMaterial({color:paint?0xff9961:0x5bf8e4});scan.visible=false;
   return;
 }
 if(id==='werk_zuschnitt'){
   for(let i=-4;i<=4;i++)b('#55697a',i*.09,.24,0,.045,.06,.72);
   b(ivory,0,.28,0,.65,.02,.57);
   for(const z of [-.39,.39])b(dark,0,.54,z,.94,.12,.08);
   const head=new T.Group();head.name='gantry';g.add(head);
   box(head,brass,0,.64,0,.13,.1,.9);
   box(head,dark,0,.55,0,.15,.22,.16,0,'nozzle');
   box(head,'#fd5041',0,.365,0,.024,.15,.024,0,'beam').visible=false;
   box(head,'#ffef9b',0,.297,0,.075,.012,.075,0,'spark').visible=false;
   return;
 }
 if(id==='werk_nabe'){
   b(steel,0,.36,0,.9,.28,.68);
   b(accent,-.32,.68,0,.24,.48,.62);
   b(dark,.33,.63,0,.18,.35,.48);
   b(ivory,0,.68,0,.55,.19,.19,0,'spindle');
   b(brass,0,.58,.19,.13,.26,.18,0,'tool');
   return;
 }
 if(id==='werk_leichtbau'){
   b(steel,0,.29,0,.85,.16,.83);
   for(const z of [-1,1])b(ivory,0,.4,z*.19,.65,.065,.05);
   for(const x of [-1,1])b(ivory,x*.29,.4,0,.065,.065,.43);
   b(accent,-.33,.67,0,.16,.62,.28);
   const arm=new T.Group();arm.name='welder';arm.position.set(-.33,.94,0);g.add(arm);
   box(arm,brass,.23,0,0,.58,.14,.15);
   box(arm,dark,.45,-.24,0,.09,.42,.09);
   const arc=box(arm,'#aeffff',.45,-.48,0,.075,.085,.075,0,'arc');
   arc.material=new T.MeshBasicMaterial({color:'#d8ffff'});arc.visible=false;
   return;
 }
 if(d.mobile){
   const bot=d.bot,v=new T.Group();v.name='carrier';g.add(v);
   for(const z of [-1,1])b(brass,0,.23,z*.31,.8,.035,.06);
   box(v,bot?brass:ivory,0,0,0,.45,.23,.33);
   box(v,dark,.213,.038,0,.065,.12,.24);
   for(const z of [-1,1]){
     box(v,mint,.25,.045,z*.064,.02,.048,.046);
     for(const x of [-1,1]){
       if(bot)box(v,dark,x*.155,-.105,z*.181,.173,.18,.105);
       else{
         box(v,steel,x*.16,.03,z*.17,.1,.061,.31);
         const rotor=new T.Group();rotor.name='rotor';rotor.position.set(x*.16,.108,z*.31);
         box(rotor,dark,0,0,0,.31,.024,.046);
         box(rotor,mint,0,.002,0,.046,.027,.28);v.add(bake(rotor));
       }
     }
   }
   box(v,brass,0,bot?.21:-.2,0,.19,.17,.19,0,'cargo').visible=false;
   v.position.y=bot?.48:.7;bake(v);
 }else if(d.kind==='inserter'){
   const reach=d.reachTiles||1;
   b(steel,0,.54,0,.26,.78,.26);
   const arm=new T.Group();arm.name='transfer';arm.position.y=1.02;g.add(arm);
   box(arm,brass,reach*.46,0,0,reach+.14,.14,.14);
   box(arm,steel,reach*.48,.08,0,reach*.83,.06,.06);
   for(const z of [-1,1])box(arm,ivory,reach,-.12,z*.1,.12,.29,.065);
   box(arm,dark,0,.02,0,.25,.24,.25);b(mint,0,.75,0,.3,.06,.3);bake(arm);
 }else if(d.kind==='storage'){
   for(let i=0;i<3;i++){
     b(i===1?accent:steel,0,.36+i*.29,0,.86,.26,.8);
     for(const z of [-1,1])b(dark,0,.36+i*.29,z*.41,.31,.06,.04);
   }
   if(d.dispatch){
     b(ivory,0,1.24,0,.07,.38,.07);
     b(mint,0,1.45,0,.71,.09,.16,0,'radar');
   }else for(const x of [-.32,.32])b(wood,x,.68,0,.075,.94,.88);
 }else if(id==='gewaechshaus'){
   for(const z of [-1,1])for(const x of [-1,1]){
     b(steel,x*.4,.71,z*.4,.05,1,.05);
     b('#399961',x*.2,.49,z*.2,.14,.6,.14,x*.32);
     b('#a7d753',x*.22,.7,z*.2,.3,.115,.185,-x*.36);
   }
   b(ivory,0,1.19,0,.93,.12,.93);
   const pane=b(mint,0,.68,0,.82,.87,.82,0,'pane');
   pane.material=new T.MeshStandardMaterial({color:mint,transparent:true,opacity:.2,depthWrite:false});
 }else if(id==='teilepresse'||id==='crafter'||id==='werk_winkel'){
   if(id==='crafter'){b(mint,0,1.43,0,.56,.25,.38);b(dark,0,1.45,.2,.46,.14,.022);}
   for(const z of [-.36,.36])b(steel,0,.73,z,.31,1.04,.12);
   b(brass,0,1.27,0,.8,.22,.9);b(dark,0,1,0,.19,.55,.19);
   b(ivory,0,.68,0,.68,.18,.59,0,'piston');
   b(steel,0,.315,0,.76,.15,.64);
 }else if(d.category){
   const c=d.accent;
   b(steel,0,.47,0,.83,.53,.78);
   b(dark,.426,.44,0,.04,.26,.51);
   for(const s of [-1,1])b(c,0,.59,s*.39,.78,.1,.035);
   if(d.kind==='producer'){
     for(const s of [-1,1])b(ivory,0,1,s*.32,.12,.74,.1);
     b(c,0,1.37,0,.72,.13,.89);
     b(brass,0,.95,0,.32,.5,.32,0,'shaft');
   }else if(['Textilien','Lebensmittel','Chemie'].includes(d.category)){
     for(const s of [-1,1]){
       b(c,s*.2,1,0,.33,.55,.55);b(steel,s*.2,1.28,0,.36,.07,.58);
       b(ivory,s*.2,1,.28,.21,.21,.025);
     }
     b(brass,0,1.36,0,.61,.07,.13,0,'shaft');
   }else{
     b(dark,0,.84,0,.91,.17,.85);
     b(c,0,1,0,.74,.22,.73);
     b(ivory,0,1.15,0,.81,.08,.81);
     b(brass,0,1.26,0,.65,.12,.18,0,'shaft');
   }
 }else if(id==='wartung'){
   b(ivory,0,.66,0,.8,.88,.8);
   for(const z of [-1,1]){b(accent,0,.68,z*.41,.51,.145,.05);b(accent,0,.68,z*.41,.145,.52,.05);}
   b(steel,0,1.16,0,.86,.15,.86);b(accent,0,1.32,0,.54,.13,.16,0,'radar');
 }else{
   b(steel,0,.73,0,.83,1.03,.81);b(dark,0,1.28,0,.9,.14,.9);
   const band=id==='induktion'?'#ae86ec':id==='kupferofen'?'#ec7e45':mint;
   for(let i=0;i<3;i++)b(band,0,.78+i*.16,0,.91,.075,.89);
   for(const z of [-.25,.25])b(steel,-.18,1.48,z,.17,.34,.18);
   b(dark,.423,.51,0,.04,.37,.55);b(brass,.45,.51,0,.022,.21,.45);
 }
 const lamp=b(mint,.463,.245,0,.05,.085,.38,0,'working');
 lamp.material=new T.MeshBasicMaterial({color:'#80ffb7'});lamp.visible=false;
}

export function workshop(tpl){
 const snow=new T.Group();
 for(let i=0;i<3;i++)box(snow,'#edf9ff',.09*(i-1),.1+(i%2)*.08,0,.19,.17,.23,i*.4);
 tpl.item_schnee=bake(snow);
 for(const [i,[id,d]] of Object.entries(goods).entries()){
   const g=new T.Group(),c=new T.Color(d.color).offsetHSL((i%7-3)*.023,0,(i%5-2)*.044);
   if(['montageauto','pruefwagen'].includes(id))car120(g,.47,id==='pruefwagen'?blue:red,true);
   else if(['Textilien','Chemie'].includes(d.category)){
     for(const z of [-.1,0,.1])box(g,z===0?c:steel,0,.13,z,.24,z===0?.24:.15,.1);
     box(g,'#ffedcb',0,.13,0,.11,.13,.37);
   }else if(['Feintechnik','Raumfahrt'].includes(d.category)){
     box(g,dark,0,.09,0,.32,.16,.28);
     box(g,c,0,.18,0,.21,.065,.19);
     for(let j=-1;j<=1;j++)box(g,gold,.14,.12,j*.08,.1,.06,.04);
   }else {
     for(let j=0;j<3;j++)box(g,j===1?d.color:c,0,.04+.071*j,0,.34-j*.04,.065,.23);
   }
   tpl[d.model]=bake(g);
 }

 for(const id of ['rohoel','treibstoff']){
   const barrel=new T.Group();
   box(barrel,id==='rohoel'?dark:'#fc852e',0,0,0,.26,.36,.26);
   for(const y of [-.12,.12])box(barrel,steel,0,y,0,.28,.04,.28);
   tpl['item_'+id]=bake(barrel);
 }
 const chest=new T.Group(),lid=new T.Group();
 lid.name='lid';lid.position.set(0,.55,-.397);chest.add(lid);
 box(chest,dark,0,.065,0,.86,.13,.8);
 for(const k of [-1,1]){
   box(chest,wood,0,.3,k*.37,.84,.49,.061);
   box(chest,wood,k*.395,.3,0,.06,.49,.73);
   box(lid,steel,k*.304,.064,.397,.07,.15,.827);
 }
 box(lid,'#c98948',0,.065,.397,.86,.134,.806);
 box(lid,gold,0,.027,.817,.11,.15,.04);
 bake(lid);tpl.kiste=bake(chest);
 const gear=new T.Group();
 for(let i=0;i<8;i++){const a=i*Math.PI/4;box(gear,steel,.13*Math.cos(a),.13*Math.sin(a),0,.095,.068,.075,a);}
 box(gear,gold,0,0,0,.218,.218,.08);box(gear,dark,0,0,0,.093,.093,.09);tpl.item_ersatzteil=bake(gear);
 for(const [id,d] of Object.entries(extraBuildings)){
 if(d.upper){tpl[id]=tpl[d.base].clone();continue;}
 const g=new T.Group(),b=(...args)=>box(g,...args);
 const pair=[-1,1];
 if(devices[id])deviceModel(id,b);
 else if(facilities[id]||furnishings[id])fieldModel(id,b);
 if(d.utility){
   if(id==='herd34'){
     b(light,0,.5,0,.89,1,.77);b(dark,0,1,0,.94,.06,.82);
     for(const x of pair)for(const z of pair)b(steel,x*.22,1.04,z*.19,.29,.024,.26);
     b(steel,0,.45,.39,.78,.58,.04);b(dark,0,.43,.42,.61,.39,.04);
     b(wood,0,.73,.46,.61,.044,.05);
     for(const x of [-.29,-.1,.1,.29])b(dark,x,.87,.41,.09,.09,.06);
     b('#fd892b',0,.43,.45,.55,.28,.02,0,'herd34_glut');
   }else if(id==='garagentor'||id==='schiebefenster'){
     for(const s of pair)b(steel,.47*s,H/2,0,.07,H,.17);
     if(id==='garagentor'){
       const gate=new T.Group();gate.name='gate';g.add(gate);
       for(let i=0;i<10;i++)box(gate,i%2?steel:light,0,H*(i+.5)/10,0,1,H/10,.11);
       box(gate,gold,0,.14,.08,.45,.08,.07);bake(gate);
     }else{
       b(wood,0,.45,0,1,.9,.18);b(wood,0,H-.16,0,1,.32,.18);
       for(const s of pair){
         const pane=b('#82d3ed',s*.23,1.44,s*.04,.47,1.08,.067,0,s===1?'glass':'fixed');
         pane.material=new T.MeshStandardMaterial({color:'#75cbde',transparent:true,opacity:.43});
       }
     }
   }else if(id==='hauslift'){
     for(const s of pair)b(steel,.45*s,1.9,-.44,.08,3.8,.09);
     b(gold,0,.05,0,.98,.1,.98,0,'platform');
   }else if(id==='ablage'){
     b(wood,0,.8,0,.96,.12,.91);
     for(const x of pair)for(const z of pair)b(dark,x*.37,.4,z*.33,.1,.8,.1);
   }else if(id==='schutzzone'){
     b(wood,0,1,0,.1,2,.1);b(red,.32,1.78,0,.62,.38,.08);b(gold,0,.1,0,.45,.2,.45);
   }else if(id==='ladestation'){
     b(steel,0,.75,0,.48,1.5,.41);b('#52f1bc',0,1,.21,.34,.48,.06);
     b(gold,0,1.5,0,.56,.1,.46);
   }else if(id==='wasserleitung'){
     for(const a of [0,1.57])b(blue,0,.07,0,1,.12,.12).rotation.y=a;
     b(light,0,.08,0,.2,.16,.2);
   }else if(id==='becken'||id==='dusche'){
     const h=id==='becken'?1.22:2.32;
     b(light,0,(h-.3)/2,-.36,.1,h+.3,.12);b(steel,0,h-.07,-.17,.16,.09,.49);
     b('#e5eee9',0,.08,0,.86,.16,.88);
     if(id==='becken'){b(light,0,.44,0,.41,.87,.42);b('#c7edfa',0,.91,0,.88,.18,.73);}
     const rain=new T.Group();rain.name='spray';g.add(rain);
     for(let i=-2;i<=2;i++)box(rain,'#67d4f6',i*.067,id==='becken'?1.06:1.16,0,.023,id==='becken'?.17:1.94,.023);
     bake(rain);rain.visible=false;
   }
 }
 if(d.vehicle){
   b(steel,0,.04,0,.98,.08,.98);
   for(const s of [-1,1])b(gold,0,.092,s*.44,.93,.03,.06);
   const mini=chassis(id,box,bake);mini.scale.setScalar(.36);mini.position.y=.12;mini.name='parked';g.add(mini);
 }
 if(d.studio){
   b(steel,0,.12,0,.96,.24,.96);
   b(dark,0,.24,0,.92,.08,.92);
   for(const s of [-1,1]){
     b('#73ffd7',0,.285,s*.435,.9,.018,.028);
     for(let j=-3;j<=3;j++)b(gold,s*.456,.17,j*.105,.06,.044,.058);
   }
 }
 if(d.lab){
   b(dark,0,.1,0,.97,.2,.97);
   const cyan='#64efcf',navy='#203749',ivory='#e6ebe7';
   for(const z of [-.43,.43])b(gold,0,.19,z,.94,.06,.04);
   if(id==='kranwerk'){
     b(steel,0,.91,0,.32,1.52,.32);
     for(let i=0;i<5;i++)b(gold,0,.42+i*.24,0,.35,.08,.35);
     const joint=new T.Group();joint.name='joint';joint.position.y=1.68;g.add(joint);
     box(joint,gold,-.42,0,0,1.34,.14,.2);
     box(joint,navy,.21,0,0,.38,.32,.32);
     box(joint,navy,-1,-.39,0,.024,.78,.024);
     box(joint,gold,-1,-.78,0,.16,.14,.16);
   }else if(id==='formdruck'){
     for(const x of [-.39,.39])for(const z of [-.39,.39])b(steel,x,.71,z,.07,1,.07);
     b(navy,0,1.21,0,.95,.17,.95);b(cyan,0,.24,0,.75,.04,.75);
     b(gold,0,.45,0,.22,.22,.19,0,'printHead');
   }else if(id==='biotop'){
     b(wood,0,.26,0,.82,.15,.82);
     const crop=new T.Group();crop.name='crop';crop.position.y=.33;g.add(crop);
     for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)box(crop,i===j?cyan:'#6bd05a',i*.23,.24,j*.23,.18,.5+i*.09,.18);
     for(const z of [-.4,.4])b(steel,0,.78,z,.055,1.13,.055);
     b(ivory,0,1.36,0,.85,.1,.88);
   }else if(id==='kernlabor'){
     b(ivory,-.23,.66,0,.16,.93,.35);b(navy,0,.42,0,.75,.075,.65);
     b(blue,0,.5,0,.32,.065,.25);b(ivory,-.06,1,0,.5,.17,.25);
     b(navy,.1,.99,0,.15,.56,.16);b(cyan,.1,.69,0,.12,.05,.12);
   }else{
     b(steel,0,.58,0,.84,.78,.86);b(navy,0,1.23,0,.28,.58,.92);
     b(cyan,.15,1.23,0,.025,.44,.78,0,'screen');
     for(let i=0;i<5;i++)b(ivory,.3,1,i*.125-.25,.15,.06,.1);
   }
 }else if(id==='reaktor'){
   b(dark,0,.13,0,.95,.26,.95);
   for(let i=0;i<12;i++){
     const a=i*Math.PI/6;
     b(i%3?steel:gold,.34*Math.cos(a),.68,.34*Math.sin(a),.18,1,.18);
   }
   b('#72ecff',0,1.18,0,.56,.09,.56,0,'led');
 }else if(d.industrial)industrialModel(g,id);
 if(d.automatic)machineModel(g,d,id);
 if(d.block){
   const stone=id==='steinblock';
   b(stone?steel:dark,0,H/8,0,1,H/4,1);
   for(const y of [.06,H/4-.06])b(stone?'#939ea5':wood,0,y,0,1.01,.088,1.01);
   for(let i=0;i<4;i++)b(stone?'#a9afb1':'#d49757',i*.25-.375,H/4-.023,0,.247,.048,1);
 }
 if(d.stairs!=null){
   if(d.stairs)b(dark,0,H/4,0,.99,H/2,.99);
   for(let i=0;i<6;i++){
     const h=H*(d.stairs/2+(i+1)/12),x=(i+.5)/6-.5;
     b(i%2?wood:'#c58b54',x,h/2,0,.168,h-.04,.99);
     b('#edbb78',x,h-.023,0,.174,.046,1);
   }
   for(const z of pair)b(dark,0,d.stairs*H/2+.49,z*.469,1.43,.115,.061,Math.atan(H/2));
   for(const z of pair)b(steel,.405,(d.stairs+1)*H/2+.008,z*.061,.158,.016,.032).rotation.y=z*.59;
 }
 if(d.slab){
   b(dark,0,-.095,0,1,.092,1);
   for(let i=0;i<5;i++)b(i%2?wood:'#c78d55',i*.2-.4,-.033,0,.201,.066,1);
 }
 if(d.light){
   const [tint,y]=d.light,fire=id==='fackel',gem=id==='kristalllicht';
   b(steel,0,.06,0,.41,.12,.41);
   b(gold,0,.129,0,.32,.04,.32);
   b(fire?wood:dark,0,y/2,0,gem?.23:.082,y,.082);
   b(gold,0,y-.2,0,.24,.065,.24);
   const lamp=new T.Mesh(gem||fire?new T.OctahedronGeometry(.21):new T.CylinderGeometry(.14,.24,.32,12),
      new T.MeshStandardMaterial({color:tint,emissive:tint,emissiveIntensity:1.4,roughness:.4}));
   lamp.name='bulb';lamp.position.y=y;lamp.scale.y=gem?1.75:fire?1.3:1;g.add(lamp);
   if(!gem&&!fire)for(const sign of pair)b(gold,0,y+.17*sign,0,.32,.032,.32);
 }
 if(d.kind==='belt'){
   if(d.cross||d.turn){
     b(steel,0,d.top-.1,0,1,.19,1);
     for(let i=0;i<7;i++){
       const a=i*Math.PI/12;
       if(d.turn)b(gold,-.5+.5*Math.sin(a),d.top,.5-.5*Math.cos(a),.074,.045,.67).rotation.y=-a;
       else for(const r of [0,1])b(light,r?0:(i-3)*.15,d.top+r*.019,r?(i-3)*.15:0,r?.72:.057,.035,r?.057:.72);
     }
   }else if(id==='lift'){
     for(const z of pair)b(steel,0,1.58,.46*z,.13,3.16,.09);
     b(gold,0,.1,0,.98,.18,.86,0,'car');
   }else if(id==='schiene'){
     for(const x of [-.35,0,.35])b(dark,x,.05,0,.15,.1,.98);
     for(const z of pair)b(light,0,.13,z*.3,1,.09,.08);
     b(gold,.27,.15,0,.16,.05,.12);
   }else{
     if(d.span)for(const x of pair)b(steel,x*.34,.08,0,.14,2,.82);
     b(steel,0,d.top-.12,0,1,.18,.86);
     for(const x of [-.4,-.2,0,.2,.4])b(light,x,d.top-.02,0,.12,.05,.7);
     for(const z of pair)b(id==='filter'?blue:gold,0,d.top,z*.43,1,.12,.08);
     if(['weiche','filter'].includes(id))b(red,0,d.top+.05,.23,.14,.05,.49);
   }
 }
 if(d.wall||d.kind==='floor')b('#695449',0,-.5,0,1,1,d.wall?.16:1,0,'foundation');
 if(walls.includes(id)){
   // Solid backing overlaps the posts. The decorative seams never pierce the wall.
   for(const x of pair)b(dark,x*.453,1.15,0,.112,2.32,.19);
   b(dark,0,2.255,0,1.014,.11,.18);
   if(id==='tuer'){
     b(wood,0,1.125,0,.827,2.26,.11,0,'door');b(gold,.31,1,.09,.08,.1,.1,0,'handle');
   }else{
     b(dark,0,.04,0,1.01,.1,.17);
     if(id==='fenster'||id==='panorama'){
       const low=id==='fenster'?.86:.06;
       if(low>.1)b(wood,0,.43,0,.88,.88,.14);
       b(dark,0,low,0,.88,.07,.17);
       b(dark,0,1.55,0,.85,.045,.1);
       if(id==='fenster')b(dark,0,1.55,0,.045,1.42,.1);
       const pane=b(blue,0,(low+2.27)/2,0,.86,2.31-low,.04,0,'glass');
       pane.material=new T.MeshStandardMaterial({color:blue,transparent:true,opacity:.29});
     }else{
       b(id==='fachwerk'?'#ffdfb4':id==='steinwand'?steel:dark,0,1.16,0,.88,2.34,.124);
       if(id==='wand')for(let i=0;i<10;i++)b(i%2?wood:'#c58c58',0,.122+i*.224,0,.84,.222,.15);
       if(id==='fachwerk')for(const k of pair)b(wood,0,1.16,0,.085,2.32,.16,k*.348);
       if(id==='steinwand')for(let i=0;i<8;i++){
         const cut=i%2?.34:.51;
         b('#9d9ca0',-.42+cut/2,.2+i*.273,0,cut,.27,.158);
         b('#898a91',cut/2,.2+i*.273,0,.84-cut,.27,.16);
       }
     }
   }
 }
 if(d.wall&&id!=='eckwand'){
   for(const k of pair){
     const join=b(dark,k*.252,1.15,0,.514,2.308,.148,0,'return'+k);
     join.rotation.y=Math.PI/2;join.position.set(0,1.15,k*.252);join.visible=false;
   }
 }
 if(d.roof&&!ROOFS.has(id)){
   const c=id==='dach'?red:steel;
   const posts=new T.Group();posts.name='supports';
   for(const i of pair)for(const j of pair)box(posts,dark,i*.453,1.135,j*.453,.08,2.3,.08);
   g.add(bake(posts));
   for(const k of pair)b(dark,0,2.315,k*.456,1.012,.12,.1);
   if(id==='glasdach'){
     for(const x of [-.456,0,.456])b(dark,x,2.32,0,.095,.09,1.012);
     const pane=b(blue,0,2.33,0,1.004,.04,1.004,0,'glass');
     pane.material=new T.MeshStandardMaterial({color:blue,transparent:true,opacity:.35});
   }else{
     b(c,0,2.325,0,1.012,.14,1.012);
     for(let i=0;i<5;i++)b(id==='dach'?'#d56e49':'#687987',0,2.4,i*.2-.4,1.004,.06,.19,.0);
   }
 }
 if(id==='treppe'||d.kind==='floor'){
   if(d.kind==='floor')b(id==='boden'?dark:steel,0,-.185,0,1,.59,1);
   for(let i=0;i<5;i++){
     const h=d.kind==='floor'?.14:(i+1)*.18;
     b(id==='steinboden'?(i%2?'#989899':'#acaeae'):i%2?wood:'#d09660',i*.2-.4,h/2,0,.2,h,1);
   }
 }
 if(id==='polsterbett'||id==='sofa'||id==='stuhl'){
   const bed=id==='polsterbett',chair=id==='stuhl',w=chair?.54:.97,l=bed?1:.59;
   for(const x of pair)for(const z of pair)b(dark,x*w*.39,.2,z*l*.4,.08,.4,.08);
   b(wood,0,.34,0,w,.12,l);b(bed?'#397598':'#219790',0,.44,0,w,.14,l);
   b(id==='sofa'?'#15535e':dark,0,.65,-l*.44,w,.54,.1);
   if(bed){b('#f9ebd2',0,.55,-.27,.69,.11,.26);b(gold,0,.516,.3,.96,.024,.08);}
   if(id==='sofa')for(const x of pair)b('#15535e',x*.43,.54,0,.13,.28,l);
 }
 if(id==='bibliothek'||id==='schrank'){
   b(dark,0,.94,-.2,.94,1.88,.09);
   for(const k of pair)b(wood,k*.44,.94,0,.08,1.88,.5);
   for(let i=0;i<=4;i++)b(wood,0,.04+.45*i,0,.93,.08,.51);
   if(id==='bibliothek')for(let i=0;i<4;i++)for(let j=0;j<7;j++){
     const h=.22+.05*((i+j)%3);b([red,steel,gold,blue][(j+i)%4],j*.106-.34,.08+i*.45+h/2,0,.098,h,.3);
   }else for(const k of pair){b('#97552f',k*.22,.94,.26,.434,1.81,.06);b(gold,k*.07,.95,.32,.04,.18,.05);}
 }
 if(id==='webteppich'){b(red,0,.016,0,.99,.032,.99);b(gold,0,.034,0,.85,.012,.85);b('#285571',0,.043,0,.74,.012,.74);}
 if(id==='pflanze'){
   b('#c15b38',0,.2,0,.39,.4,.39);b(dark,0,.4,0,.43,.07,.43);
   for(let i=0;i<7;i++){const a=i*2.4;b(i%2?'#34815e':'#89b74c',.17*Math.sin(a),.72,.17*Math.cos(a),.13,.74,.11,-.45*Math.sin(a)).rotation.x=.45*Math.cos(a);}
 }
 if(id==='feuerstelleInnen'){
   b('#372a30',0,.52,-.18,.94,1,.2);for(const k of pair)b(steel,k*.39,.5,0,.2,1,.56);
   b(wood,0,1.02,0,1,.12,.61);b(steel,0,1.72,-.1,.56,1.35,.37);
   for(let i=-1;i<=1;i++)b(i?red:gold,i*.15,.27,.05,.14,i?.31:.49,.15,i*.23);
 }
 if(id==='tisch'||id==='bank'){
   const h=id==='bank'?.43:.76;
   b(wood,0,h,0,1,.12,.65);
   for(const x of pair)for(const z of pair)b(dark,x*.38,h*.5,z*.22,.1,h,.1);
   if(id==='bank')b(wood,0,.76,-.29,1,.36,.09);else b(blue,0,.88,0,.3,.12,.25);
 }
 if(id==='gehege')for(const x of pair)for(const z of pair){
   b(dark,x*.94,.39,z*.94,.1,.78,.1);b(wood,0,.4+.18*x,z*.94,1.94,.1,.09);b(wood,x*.94,.4+.18*z,0,.09,.1,1.94);
 }
 if(id==='damm'||id==='kanal'){
   const dam=id==='damm',w=dam?2:1,h=dam?2:.46;
   for(const z of pair)b(steel,0,0,z*(w/2-.09),w,h*1.6,.18);
   b(blue,0,h*.40,0,w,.12,w-.34);
   if(dam){b(light,.56,.2,0,.33,1.6,1.86);b(blue,.76,.17,0,.08,1.34,.92);b(gold,.61,1.09,0,.53,.16,1.9);}
 }
 if(id==='angel'||id==='bootshaus'){
   for(let i=-2;i<=2;i++)b(wood,i*.2,.14,0,.18,.17,1);
   for(const z of pair)b(dark,-.38,-.2,z*.39,.11,1.65,.11);
   if(id==='angel'){b(gold,.38,.77,0,.045,1.7,.045,-.66);b(light,.89,.77,0,.012,1.4,.012);}
   else {b(dark,0,1,0,.06,1.8,.06);b(red,.21,1.6,0,.4,.29,.05);}
 }
 if(d.hollow)buildHouse(g,d);
 if(d.hollow||buildModular(id,g)){const subs=[];g.traverse(o=>{if(o.isGroup&&o!==g)subs.push(o);});subs.reverse().forEach(bake);}
 tpl[id]=bake(g);
 }
}

function industrialModel(g,id){
 const b=(...a)=>box(g,...a),mint='#56ffbc',amber='#ff993e',blue='#218699',white='#ecf3ea';
 const sub=name=>{const o=new T.Group();o.name=name;g.add(o);return o;};
 b(dark,0,.06,0,.96,.12,.94);
 b(mint,0,.15,.43,.32,.06,.05,0,'led');
 if(id==='bestelllager'){
   for(const s of [-1,1])b(gold,0,.17,s*.38,.96,.14,.08);
   const van=chassis('laster',box,bake);van.name='train';van.scale.setScalar(.48);van.position.y=.14;g.add(van);
 }else if(id==='ladebahnhof'||id==='zielbahnhof'){
   for(const s of [-1,1]){
     b(steel,0,.16,s*.19,1,.08,.06);
     b(amber,s*.4,.6,-.39,.07,1,.08);
   }
   b(blue,0,1.1,-.24,.98,.09,.48);
   for(let i=-2;i<=2;i++)b(i%2?amber:dark,i*.18,.98,-.35,.18,.1,.08);
   if(id==='ladebahnhof'){
     const t=sub('train');t.position.y=.34;
     box(t,dark,0,0,0,.95,.13,.52);
     box(t,amber,0,.18,0,.86,.29,.48);
     box(t,blue,.19,.4,0,.36,.2,.46);
     box(t,white,.19,.53,0,.47,.06,.53);
     for(const s of [-1,1]){
       box(t,white,.44,.2,s*.15,.04,.08,.1);
       for(const x of [-.3,.3])box(t,steel,x,-.07,s*.23,.16,.15,.1);
     }
     bake(t);
   }else b(gold,0,.32,-.31,.64,.35,.2);
 }else if(id==='bauport'||id==='lieferbox'){
   const c=id==='bauport'?amber:blue;
   b(c,0,.31,0,.8,.38,.76);b(steel,0,.52,0,.9,.06,.84);
   const f=sub('flyer');f.position.y=.78;
   box(f,white,0,0,0,.4,.19,.37);box(f,c,0,-.13,0,.26,.14,.23);
   for(const x of [-.26,.26])for(const z of [-.26,.26]){
     box(f,dark,x/2,.03,z,.32,.06,.16);
     box(f,mint,x,.1,z,.31,.03,.08);
   }bake(f);
 }else if(id==='akku'){
   b(blue,0,.57,0,.75,.92,.61);b(steel,0,1.05,0,.8,.1,.68);
   for(const x of [-.23,.23])b(gold,x,1.16,0,.12,.16,.13);
   const bar=b(mint,0,.2,.32,.49,.76,.04,0,'charge');bar.geometry.translate(0,.38,0);
   for(let i=1;i<=4;i++)b(dark,0,.2+i*.15,.35,.53,.023,.03);
 }else if(id==='logik'){
   b(steel,0,.44,0,.56,.68,.58);b(amber,.32,.58,0,.29,.12,.19);
   b('#fc5551',0,.52,.31,.28,.24,.05,0,'stop');
   for(const s of [-1,1])b(amber,.35,.8,s*.08,.08,.07,.22).rotation.y=-s*.7;
 }else if(id==='rohr'){
   for(const a of [0,Math.PI/2]){
     b(steel,0,.2,0,1,.17,.17).rotation.y=a;
     for(const s of [-1,1])b(gold,s*Math.cos(a)*.39,.2,s*Math.sin(a)*.39,.23,.23,.23);
   }
   b(blue,0,.21,0,.33,.26,.33);
 }else if(id==='pumpe'){
   b(steel,0,.55,0,.2,.86,.36);
   b(amber,0,1,0,.95,.14,.3,0,'pump');b(blue,-.29,.33,0,.33,.39,.54);
 }else{
   for(const s of [-1,1]){
     const h=id==='raffinerie'?1.2+s*.25:.59;
     b(id==='raffinerie'?blue:amber,s*.21,.12+h/2,0,.38,h,.64);
     for(const y of [.25,h])b(steel,s*.21,y,0,.41,.08,.69);
     b(dark,s*.21,h+.22,-.15,.2,.25,.24);
   }
   b(gold,0,.42,.36,.69,.11,.09);
 }
}
