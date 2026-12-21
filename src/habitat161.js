import {nearFuji} from './geo13.js';

// Conservative game ranges. A cell can legitimately be empty.
export function woodland({lat,lon,id,y}){
 return y>.4&&y<1900&&lat>35&&lat<62&&lon>-11&&lon<42&&id>=9&&id<30;
}
export function suitable(a,s){
 const {lat,lon,id,y,wet}=s;
 if(a.place==='reef'||a.place==='ocean'){
  if(y>=0||wet)return false;
  if(a.place==='reef'&&(Math.abs(lat)>26||y< -85))return false;
  if(a.name.startsWith('Atlantische'))return lon>-85&&lon<16&&lat>15;
  if(a.name==='Wanderalbatros')return lat< -28;
  if(a.name==='Silbermöwe')return lat>32;
  return true;
 }
 if(y<.05)return false;
 if(nearFuji(lat,lon)&&y>=1800)return false;
 if(a.place==='lake')return wet&&y<2600&&id!==30;
 if(wet)return false;
 const high=a.place==='alp'||a.place==='andes'||a.name==='Schneeleopard';
 if(y>(high?(a.place==='alp'?3200:4900):a.place==='steppe'?3100:2250))return false;
 if(id===30&&a.place!=='tundra'||id===31&&!high&&!['tundra','arc'].includes(a.place))return false;
 if([7,8].includes(id)&&!['sah','south','aus','rim','steppe','andes'].includes(a.place))return false;
 if(a.place==='tundra'&&y>450)return false;
 if(a.place==='aus'){
  if(lat< -44||lat> -10||lon<112||lon>154)return false;
  if(a.name==='Koala')return lon>139&&id!==7&&lat> -39;
  if(a.name==='Dornteufel')return id>=5&&id<=8;
 }
 if(a.place==='ama'&&(lon> -34||lon< -92||lat>19))return false;
 if(a.place==='ind'&&(lon>132||lon<65||lat< -10))return false;
 if(a.place==='sah'&&id!==7&&id!==8&&id!==5&&id!==6)return false;
 if(a.place==='asia'){
  if(nearFuji(lat,lon)&&a.shape==='Tiger')return false;
  if(a.name==='Amurtiger')return lon>=130&&lon<137&&lat>=43&&lat<49&&y<1300;
  if(a.name==='Grosser Panda')return lon>=102&&lon<109&&lat>=28&&lat<35;
  if(a.name==='Kleiner Panda')return lon<105&&lat<34;
  if(a.name==='Mandschurenkranich')return lat>42&&y<800;
  if(a.name==='Mandarinente')return y<900;
 }
 if(a.name==='Bengaltiger')return lat>8&&lat<30&&lon>73&&lon<97&&y<1700;
 if(a.name==='Borneo-Orang-Utan')return lat>-4.5&&lat<7&&lon>108&&lon<120;
 if(a.name==='Panzernashorn')return lat>24&&lat<29&&lon>=80&&lon<97&&y<800;
 if(a.name==='Schneeleopard')return y>2300;
 if(a.name==='Alpenmurmeltier'&&y>2950)return false;
 if(a.place==='alp'&&(lon<5||lon>17||lat<44||lat>48.5))return ['Steinadler','Bartgeier'].includes(a.name);
 return true;
}
