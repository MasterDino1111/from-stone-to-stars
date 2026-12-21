import {earth,snowline} from './geo13.js';
export const fills={erde:'#865b3c',schnee:'#f3fbff',stein:'#817c75',sand:'#e8c889',ton:'#ae623f',kalk:'#ddd5c4',obsidian:'#373047'};
export const soilIndex=(x,z)=>Math.round(x)+','+Math.round(z);
export function soilType(y,depth,surface){
 if(Object.hasOwn(fills,surface))return surface;
 if(depth<.45&&(earth.snow>.2||earth.origin&&y>snowline(earth.origin[0])))return 'schnee';
 return depth>5?'stein':depth>1.5?'ton':y<1?'sand':'erde';
}
export function alterSoil(s,x,z,dir,k){
 const layers=s.journey.fill16??={},key=soilIndex(x,z);
 if(dir===1&&Object.hasOwn(fills,k))(layers[key]??=[]).push(k);
 if(dir===-1&&layers[key]){layers[key].pop();if(!layers[key].length)delete layers[key]}
 earth.fill16=layers;
}
