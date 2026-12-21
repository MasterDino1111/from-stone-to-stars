// One grid drives the mountain shell, tunnel walls, map and collision.
export const doors = [{x:94,z:25},{x:98,z:-25}];
export const rooms = [[94,15,4.4],[85,7,4.6],[87,-9,4.8],[98,-15,4.3],[106,-5,4.7],[104,9,4.6],[96,0,6.6]];
export const routes = [
 [[94,26],[94,15],[88,12],[85,7],[84,0],[87,-9],[93,-11],[98,-15],[98,-26]],
 [[94,15],[104,9],[108,3],[106,-5],[102,-11],[98,-15]],
 [[85,7],[92,5],[96,0],[100,-4],[106,-5]],
 [[87,-9],[92,-5],[96,0],[101,4],[104,9]]
];
function nearLine(x,z,[a,b],[c,d]){
 const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));
 return Math.hypot(x-a-u*t,z-b-v*t)<2.25;
}
function classify(x,z){
 if(Math.abs(z)>24||Math.abs(x-96)>17-.016*z*z+1.2*Math.sin(z*.51))return 0;
 if(Math.hypot(x-87,z-15)<3.8||nearLine(x,z,[86,9],[87,15])||nearLine(x,z,[87,15],[94,15])||
    Math.hypot(x-108,z+13)<3.3||nearLine(x,z,[104,-9],[108,-13])||
    (x>105&&x<111.5&&z> -8&&z< .5))return 1;
 if(rooms.some(([a,b,r])=>Math.hypot(x-a,z-b)<r)||
    routes.some(path=>path.some((p,i)=>i>0&&nearLine(x,z,path[i-1],p))))return 1;
 return 2;
}
export const cells=[];
const grid=new Map();
for(let x=76;x<116;x++)for(let z=-24;z<24;z++){
 const kind=classify(x+.5,z+.5);
 if(kind){grid.set(x*100+z,kind);cells.push([x,z,kind]);}
}
import {earth} from './geo13.js';
export function cell(x,z){
 if(earth.origin)return 0;
 if(x<76||x>=116||z< -24||z>=24)return 0;
 return grid.get(Math.floor(x)*100+Math.floor(z))||0;
}
export const reserved=(x,z)=>!!cell(x,z)||doors.some(d=>Math.abs(x-d.x)<4&&Math.abs(z-d.z)<5);
export function solid(x,z,r=.32){
 return cell(x-r,z-r)===2||cell(x+r,z-r)===2||cell(x-r,z+r)===2||cell(x+r,z+r)===2;
}
// Stagger the high galleries so the two side paths crest at different
// points. Both descend into the crystal basin. Portals stay level.
export function relief(x,z){
 const t=Math.min(1,Math.max(0,(21-Math.abs(z))/6));
 const ridge=(a,b)=>Math.exp(-(((x-a)/9)**2+((z-b)/8)**2));
 return t*t*(3-2*t)*(5.1*ridge(87,-9)+4.7*ridge(104,9)-.65*ridge(96,0));
}
export const roof=(x,z)=>5.6+Math.max(0,4.5-.65*Math.hypot(x-96,z))+relief(x,z)+.32*Math.sin(x*1.8+z*.4)+.24*Math.cos(z*1.7-x)+
 Math.max(0,...rooms.map(([a,b])=>2.1-.4*Math.hypot(x-a,z-b)));
