// World-space wave phases are shared between surface contacts and the water mesh.
export function seaHeight(x,z,t,amp,wave){
 const chop=amp*(Math.sin(x*.173+z*.083-t*1.41)+.46*Math.sin(z*.272-x*.112-t*1.86));
 if(!wave)return chop;
 const age=t-wave.start;
 if(age<=0||age>=18)return chop;
 const d=(x-wave.x)*wave.dx+(z-wave.z)*wave.dz-age*19+143;
 const pulse=(s,k)=>Math.exp(-((s/k)**2));
 return chop+Math.min(1,age,18-age)*(4.7*pulse(d,18)+2.55*pulse(d+81,21)-1.18*pulse(d-50,27));
}
export function coast(x,z,ground){
 let low=Infinity,dx=.8,dz=.6;
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8,u=Math.cos(a),v=Math.sin(a);
  const h=ground(x+u*82,z+v*82);
  if(h<low){low=h;dx=-u;dz=-v}
 }
 return {x,z,dx,dz};
}
export const swellShader=`
 uniform vec4 uWave15;
 uniform vec3 uSwell15;
 float pulse15(float s,float k){float u=s/k;return exp(-u*u);}
 float sea15(vec2 p){
  float t=uSwell15.x,age=uSwell15.z;
  float swell=uSwell15.y*(sin(p.x*.173+p.y*.083-t*1.41)+.46*sin(p.y*.272-p.x*.112-t*1.86));
  if(age<=0.||age>=18.)return swell;
  float d=dot(p-uWave15.xy,uWave15.zw)-age*19.+143.;
  return swell+min(1.,min(age,18.-age))*(4.7*pulse15(d,18.)+2.55*pulse15(d+81.,21.)-1.18*pulse15(d-50.,27.));
 }
`;

// Use the same triangle diagonal as Three.PlaneGeometry. Recentre the ocean
// only by whole cells, so crossing a chunk never changes its wave phase.
export const waveCell=1524/320;
export const oceanOrigin=x=>Math.round(x/(8*waveCell))*8*waveCell;
export function waterMeshY(x,z,t,amp,wave){
 const a=Math.floor(x/waveCell)*waveCell,b=Math.floor(z/waveCell)*waveCell;
 const u=(x-a)/waveCell,v=(z-b)/waveCell;
 const east=seaHeight(a+waveCell,b,t,amp,wave);
 const south=seaHeight(a,b+waveCell,t,amp,wave);
 return u+v<=1?
  (1-u-v)*seaHeight(a,b,t,amp,wave)+u*east+v*south:
  (u+v-1)*seaHeight(a+waveCell,b+waveCell,t,amp,wave)+(1-v)*east+(1-u)*south;
}
export function flotation(x,z,face,sample){
 const c=Math.cos(face),s=Math.sin(face),center=sample(x,z);
 const at=(i,j)=>{
  const h=sample(x+c*i+s*j,z-s*i+c*j);
  return Math.abs(h-center)<1.25?h:center;
 };
 const forward=(at(1.21,0)-at(-1.21,0))/2.42;
 const right=(at(0,.51)-at(0,-.51))/1.02;
 let top=center;
 for(const i of [-1.2,0,1.2])for(const j of [-.55,.55])
  top=Math.max(top,at(i,j)-i*forward-j*right);
 return {y:top+.16,pitch:Math.atan(forward),roll:-Math.atan(right)};
}
