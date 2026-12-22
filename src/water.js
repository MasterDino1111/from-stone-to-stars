import {swellShader} from './swell15.js';
import * as THREE from 'three';
import { height, riverDist, N, R } from './terrain.js';

// Realistic stylised water: depth colour, shore foam, flowing river, fresnel sky reflection, sun glints, rain ripples.
export function buildWater(skyUniforms) {
  const RES = 1024, SPAN = N + 8, half = SPAN / 2;
  const data = new Uint16Array(RES * RES * 4); const H = THREE.DataUtils.toHalfFloat;
  for (let j = 0; j < RES; j++) for (let i = 0; i < RES; i++) {
    const x = -half + (i + 0.5) / RES * SPAN, z = -half + (j + 0.5) / RES * SPAN, k = (j * RES + i) * 4;
    data[k] = H(height(x, z)); data[k + 1] = H(Math.max(0, 1 - riverDist(x, z) / 4.5) * (Math.hypot(x, z * 1.08) < R - 2 ? 1 : 0));
    data[k + 2] = 0; data[k + 3] = H(1);
  }
  const tex = new THREE.DataTexture(data, RES, RES, THREE.RGBAFormat, THREE.HalfFloatType);
  tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;

  const holes=new THREE.DataTexture(new Uint8Array(N*N),N,N,THREE.RedFormat);
  holes.needsUpdate=true;
  const uniforms = {
    uFriends152:{value:Array.from({length:4},()=>new THREE.Vector4(0,0,0,0))},uHull:{value:new THREE.Vector4(0,0,0,0)},uWave15:{value:new THREE.Vector4()},uSwell15:{value:new THREE.Vector3()},
    uPatch:{value:holes},uTile:{value:0},uWake:{value:new THREE.Vector3()},uFlood:{value:0},
    uTime: { value: 0 }, uHeight: { value: tex }, uSpan: { value: SPAN }, uRain: { value: 0 }, uIce: { value: 0 }, uLight: { value: 1 },
    zenith: skyUniforms.zenith, horizon: skyUniforms.horizon, sunDir: skyUniforms.sunDir, sunColor: skyUniforms.sunColor, night: skyUniforms.night,
    fogColor: { value: new THREE.Color() }, fogNear: { value: 40 }, fogFar: { value: 150 },
    uRefl: { value: null }, uReflOn: { value: 0 }, uReflMat: { value: new THREE.Matrix4() },uReflY:{value:0},
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,side:THREE.DoubleSide,
    vertexShader: swellShader+`uniform float uTile;attribute vec3 hydro; varying vec3 waterData; varying vec3 vW; uniform float uIce; uniform float uTime;
      void main(){ waterData=hydro; vec4 w = modelMatrix * vec4(position, 1.0);
        if(uTile<.5)w.y+=sea15(w.xz);
        vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
      uniform sampler2D uRefl; uniform float uReflOn,uReflY; uniform mat4 uReflMat;
      varying vec3 waterData; uniform float uTile,uFlood; uniform vec4 uHull,uFriends152[4]; uniform vec3 uWake; uniform sampler2D uPatch;
      uniform float uIce, uTime, uSpan, uRain, night, uLight, fogNear, fogFar; uniform sampler2D uHeight;
      uniform vec3 zenith, horizon, sunDir, sunColor, fogColor; varying vec3 vW;
      vec2 hash2(vec2 p){ p = vec2(dot(p, vec2(127.1,311.7)), dot(p, vec2(269.5,183.3))); return -1.0 + 2.0*fract(sin(p)*43758.5453); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
        return mix(mix(dot(hash2(i), f), dot(hash2(i+vec2(1,0)), f-vec2(1,0)), u.x), mix(dot(hash2(i+vec2(0,1)), f-vec2(0,1)), dot(hash2(i+vec2(1,1)), f-vec2(1,1)), u.x), u.y); }
      float waves(vec2 p, float flow){
        vec2 q = p + vec2(0.0, uTime * 1.6) * flow;
        float h = noise(q * 0.35 + uTime * 0.05) * 0.6 + noise(q * 0.9 - uTime * 0.12) * 0.3 + noise(q * 2.3 + vec2(uTime * 0.3, -uTime * 0.2)) * 0.12;
        h += noise(p * 4.7 + vec2(-uTime * .45, uTime * .38)) * 0.06 + noise(p * 9.5 + vec2(uTime * .7, uTime * .5)) * 0.025;
        h += noise(p * 7.0 + uTime * 3.0) * 0.05 * uRain;
        return h; }
      // surface pattern travels with the real current: two phases blend so it never jumps
      float drift(vec2 p, vec2 v){
        if(dot(v,v)<.0025)return waves(p,0.);
        float a=fract(uTime*.45),b=fract(uTime*.45+.5);
        return mix(waves(p-v*a*2.2,0.),waves(p-v*b*2.2+7.3,0.),abs(a*2.-1.));
      }
      void main(){
        // the mirror picture is only right for water at the mirrored level
        float mirror=uReflOn*(1.-smoothstep(.5,1.1,abs(vW.y-uReflY)));
        vec2 uv = vW.xz / uSpan + 0.5; vec4 T = texture2D(uHeight, uv);
        float ground = (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) ? -6.0 : T.r;
        vec2 patchUV=vW.xz/${N.toFixed(1)}+.5;
        bool local=uTile>.5;
        for(int i=0;i<5;i++){
          vec4 hull=uHull;
          if(i>0)hull=uFriends152[i-1];
          if(hull.w<.5)continue;
          vec2 rel=vW.xz-hull.xy;
          vec2 bow=vec2(cos(hull.z),-sin(hull.z));
          float along=dot(rel,bow)/1.44;
          if(abs(dot(rel,vec2(-bow.y,bow.x)))<.435*(1.-along*along))discard;
        }
        if(!local && max(abs(vW.x),abs(vW.z))<${(N/2).toFixed(1)} && texture2D(uPatch,patchUV).r>.5)discard;
        if (!local && ground>vW.y+.1) discard;
        vec2 vel=local?waterData.yz:vec2(0.);float rush=length(vel);float flow=local?clamp(rush*.4,0.,1.):T.g;
        float depth=local?waterData.x:max(.0,.02+vW.y-ground);
        float dist=length(vW.xz-uWake.xy);
        float wake=uWake.z*exp(-dist*1.3)*sin(dist*12.-uTime*7.);
        float fade=1.-smoothstep(12.,65.,distance(vW,cameraPosition));
        float e = 0.08; float h0 = local?drift(vW.xz,vel):waves(vW.xz, flow);
        float hx=local?drift(vW.xz+vec2(e,0.),vel):waves(vW.xz+vec2(e,0.),flow),hz=local?drift(vW.xz+vec2(0.,e),vel):waves(vW.xz+vec2(0.,e),flow);
        float rough=.55*(1.+min(.8,rush*.25));vec3 n=normalize(vec3(-(hx-h0)/e*rough,1.,-(hz-h0)/e*rough));
        n=normalize(mix(vec3(0.,1.,0.),n,.22+.78*fade)+vec3(vW.x-uWake.x,0.,vW.z-uWake.y)*wake*.48);
        {
          vec3 slope=normalize(cross(dFdx(vW),dFdy(vW)));
          n=normalize(n+vec3(slope.x,0.,slope.z)*sign(slope.y)*.82);
        }
        vec3 V = normalize(cameraPosition - vW);
        if(!gl_FrontFacing)n=-n;
        float fres = 0.04 + 0.96 * pow(1.0 - max(dot(n, V), 0.0), 5.0);
        vec3 R = reflect(-V, n);
        vec3 sky = mix(horizon, zenith, pow(clamp(R.y, 0.0, 1.0), 0.55));
        if (mirror > 0.01) { vec4 rc = uReflMat * vec4(vW.x, vW.y, vW.z, 1.0); vec2 ruv = rc.xy / rc.w + n.xz * (0.035 * fade + 0.008);
          if (ruv.x > 0.001 && ruv.x < 0.999 && ruv.y > 0.001 && ruv.y < 0.999) { vec3 rf = texture2D(uRefl, ruv).rgb; float edge=min(min(ruv.x,1.-ruv.x),min(ruv.y,1.-ruv.y));
          sky = mix(sky, rf, .78*mirror*smoothstep(.002,.095,edge)); } }
        vec3 L = normalize(sunDir);
        float spec = (pow(max(dot(R, L), 0.0), 420.0) * 2.2 + pow(max(dot(R, L), 0.0), 48.0) * 0.18) * (1.0 - uRain * 0.8) * (1.0 - night);
        float glint = step(0.9965, noise(vW.xz * 6.0 + uTime * 1.7) * 0.5 + 0.5 + dot(R, L) * 0.004) * pow(max(dot(R, L), 0.0), 6.0) * (1.0 - night) * fade;
        vec3 shallow = vec3(0.28, 0.72, 0.70), deep = vec3(0.03, 0.22, 0.36), river = vec3(0.20, 0.50, 0.55);
        vec3 body = mix(shallow, deep, smoothstep(0.0, 3.5, depth)); body = mix(body, river, flow * 0.5);
        body *= (0.25 + 0.75 * (1.0 - night)) * uLight;
        float bands=sin(h0*13.+vW.x*.7+uTime*.42)*cos(h0*9.-vW.z*.9+uTime*.34);
        body+=vec3(.09,.16,.13)*smoothstep(.69,1.,bands)*fade*(1.-night)*(1.-smoothstep(.4,3.,depth));
        vec3 col = mix(body, sky, clamp(fres * (.85+.15*mirror) + .12*mirror, 0.0, 1.0)) + sunColor * (spec * (0.4+1.15*fade) + glint * 1.6);
        float foamLine = (1.-smoothstep(0.0,.37,depth)) * (0.55 + 0.45 * sin(depth * 25.0 - uTime * 2.2 + noise(vW.xz * 0.8) * 4.0));
        float foam = clamp(foamLine * (0.6 + noise(vW.xz * 3.0 + uTime) * 0.8), 0.0, 1.0);
        if(!local)foam+=smoothstep(.55,2.8,vW.y-uFlood)*(.3+.9*noise(vW.xz*1.7+uTime));
        foam += abs(wake)*.38 + (local?smoothstep(1.4,4.5,rush)*(.35+.9*noise(vW.xz*2.6-vel*uTime*.35)):0.) + flow * smoothstep(0.15, 0.6, noise(vW.xz * 1.5 + vec2(0.0, uTime * 2.0))) * 0.35;
        col = mix(col, vec3(0.95) * (0.35 + 0.65 * (1.0 - night)), clamp(foam, 0.0, 1.0) * 0.8);
        float alpha = mix(0.45, 0.94, smoothstep(0.0, 2.0, depth)); alpha = max(alpha, fres * 0.9); alpha = max(alpha, foam * 0.9);
        col = mix(col, vec3(0.86, 0.93, 0.99) * (0.35 + 0.65 * (1.0 - night)), uIce * (1.0-smoothstep(11.0,12.0,distance(vW.xz,vec2(-50.0,44.0))))); alpha = mix(alpha, 0.98, uIce * (1.0-smoothstep(11.0,12.0,distance(vW.xz,vec2(-50.0,44.0)))));
        float fd = length(cameraPosition - vW);
        if(!local)alpha*=1.-smoothstep(420.,715.,fd);
        col = mix(col, fogColor, smoothstep(fogNear, fogFar, fd));
        gl_FragColor = vec4(col, alpha);
      }` });
  mat.forceSinglePass=true;mat.defaultAttributeValues.hydro=[0,0,0];
  const geo = new THREE.PlaneGeometry(N+500, N+500, 320, 320); geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat); mesh.position.y = 0.02; mesh.renderOrder = 2;
  return { mesh, uniforms };
}
