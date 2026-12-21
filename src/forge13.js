import {programs,advance,project} from './arsenal153.js';
export const weapons=[
 {name:'Holzspeer',tech:'jagd',range:16,power:1,cool:.95,cost:{}},
 {name:'Kupferspeer',tech:'lehmofen',station:'lehmofen',range:20,power:1,cool:.78,cost:{kupfer:3,holz:2,kohle:1},color:'#d7895b'},
 {name:'Bronze-Wurfaxt',tech:'bronze',station:'bronzeofen',range:11,power:2,cool:1.25,cost:{bronze:4,holz:2,kohle:2},color:'#e1a444',axe:true},
 {name:'Eisenjagdspeer',tech:'eisen',station:'eisenhuette',range:24,power:2,cool:1.1,cost:{eisen:6,holz:3,kohle:3},color:'#c4d6ed'},
 {name:'Eisen-Wurfmesser',tech:'eisen',station:'eisenhuette',range:9,power:1,cool:.58,cost:{eisen:3,holz:1,kohle:1},color:'#e4edff',knife:true},
 ...programs
];
export function available(s,i){
 return (s.creative||s.researched.includes('jagd'))&&(i===0||s.journey.forge13?.includes(i));
}
export function checkForge(s,world,i){
 const item=weapons[i];
 if(Number.isInteger(i)&&item?.pulse)return project(s,world,item).reason;
 if(!Number.isInteger(i)||!item?.station||available(s,i))return 'Bereits geschmiedet';
 if(!s.researched.includes('jagd')||!s.researched.includes(item.tech))return 'Forschung fehlt';
 if(!world.buildings.some(b=>b.type===item.station&&!b.broken&&!b.paused&&!b.flooded))return 'Ofen fehlt oder steht still';
 if(!s.creative&&!Object.entries(item.cost).every(([k,n])=>s.inv[k]>=n))return 'Material fehlt';
 return '';
}
export function forge(s,w,i,expected){
 if(Number.isInteger(i)&&weapons[i]?.pulse)return advance(s,w,weapons[i],i,expected);
 const reason=checkForge(s,w,i);
 if(reason)return reason;
 if(!s.creative)for(const [k,n] of Object.entries(weapons[i].cost))s.inv[k]-=n;
 (s.journey.forge13??=[]).push(i);
 return '';
}
