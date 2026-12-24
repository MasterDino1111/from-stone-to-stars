import {stormWeather} from './storm15.js';
import {conditions,forecast,sunPosition} from './climate15.js';
import {height} from './terrain.js';
import * as THREE from 'three';

// Day-night cycle, weather, sky dome, sun/moon, stars and clouds.
const DAY_SECONDS = 600;            // one full day = 10 minutes
const KEYS = [                       // hour, zenith, horizon, sun color, sun intensity, hemi sky, hemi ground, hemi intensity, exposure
  [0, '#050a1a', '#0d1a33', '#8fa6ff', 0.35, '#2a3b66', '#0a0d14', 0.35, 1.25],
  [4.5, '#0a1430', '#1f2d52', '#8fa6ff', 0.3, '#2a3b66', '#0a0d14', 0.35, 1.2],
  [5.6, '#28366b', '#e9895a', '#ffb07a', 0.9, '#7a7aa8', '#3a2c28', 0.55, 1.1],
  [7, '#4f9ad6', '#f6d9b0', '#ffe2b8', 2.0, '#bcdcf2', '#6b5a3a', 0.8, 1.0],
  [12, '#3f8fd9', '#bfe3f5', '#fff6e6', 2.6, '#d8eefa', '#6b5a3a', 0.95, 1.0],
  [17, '#4a8fd0', '#f2d7a8', '#ffe0b0', 2.1, '#cfe2f0', '#6b5a3a', 0.85, 1.0],
  [19, '#3b3f7a', '#f08a5d', '#ff9a66', 1.0, '#8a7aa0', '#3a2c28', 0.55, 1.05],
  [20.3, '#121a3d', '#3a2f55', '#8fa6ff', 0.4, '#34406e', '#0a0d14', 0.4, 1.2],
  [24, '#050a1a', '#0d1a33', '#8fa6ff', 0.35, '#2a3b66', '#0a0d14', 0.35, 1.25],
];
const c1 = new THREE.Color(), c2 = new THREE.Color();
function lerpKey(h, idx) {
  let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] <= h) i++;
  const a = KEYS[i], b = KEYS[i + 1], t = (h - a[0]) / (b[0] - a[0]);
  if (typeof a[idx] === 'string') return c1.set(a[idx]).lerp(c2.set(b[idx]), t).clone();
  return a[idx] + (b[idx] - a[idx]) * t;
}

export class Sky {
  constructor(scene, renderer, sun, hemi) {
    this.scene = scene; this.renderer = renderer; this.sun = sun; this.hemi = hemi;
    this.time = 8 / 24 * DAY_SECONDS; this.day = 1;
    this.rain = 0; this.rainTarget = 0; this.weatherTimer = 120; this.cloudiness = 0.3;
    this.flash = 0; this.nextThunder = 10;
    this.uniforms = { polar194:{value:0},solar194:{value:0},ash194:{value:0},veil:{value:0}, veilColor:{value:new THREE.Color()}, zenith: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() },
      moonDir: { value: new THREE.Vector3() }, night: { value: 0 }, sunColor: { value: new THREE.Color() }, time: { value: 0 }, cloud: { value: 0 } };
    const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.uniforms,
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_Position = p.xyww; }',
      fragmentShader: `uniform float polar194,solar194,ash194,veil; uniform vec3 veilColor; uniform vec3 zenith, horizon, sunDir, moonDir, sunColor; uniform float night, time, cloud; varying vec3 vD;
        float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164)))*43758.5453); }
        void main(){
          vec3 d = normalize(vD); float y = max(d.y, -0.2);
          vec3 col = mix(horizon, zenith, pow(clamp(y,0.0,1.0), 0.55));
          float sd = max(dot(d, sunDir), 0.0);
          col += sunColor * (smoothstep(.99978,.9999,sd)*5. + pow(sd, 380.0) * 1.1 + pow(sd, 14.0) * 0.35) * (1.0 - night * 0.9) * (1.0 - cloud * .99);
          col=mix(col,vec3(.018,.013,.025),solar194*smoothstep(.99964,.99972,sd));
          float md = max(dot(d, moonDir), 0.0);
          col += vec3(0.85,0.9,1.0) * (smoothstep(0.9994, 0.9997, md) * 1.2 + pow(md, 60.0) * 0.08) * night;
          vec3 sp = floor(d * 380.0); float s = h(sp);
          float tw = 0.6 + 0.4 * sin(time * 2.0 + s * 50.0);
          col += vec3(step(0.9965, s) * tw * night * (1.0 - cloud) * smoothstep(0.0, 0.25, y));
          float belt = abs(dot(d,normalize(vec3(.43,.62,-.68)))+.04*sin(8.*d.x));
          float dust = .38+.33*h(floor(d*32.))+.29*h(floor(d*92.));
          float darkSky=night*(1.-cloud)*smoothstep(.02,.4,y);
          col += vec3(.17,.17,.26)*exp(-belt*11.)*dust*darkSky;
          float phase=mod(time,23.);
          if(phase<1.3){
            float head=.84-phase*1.13;
            float trail=smoothstep(-.003,.004,d.x-head)*(1.-smoothstep(.004,.23,d.x-head));
            col+=vec3(.9,.95,1.)*darkSky*trail*exp(-abs(d.y-.57-.31*d.x)*370.)*smoothstep(.0,.4,d.z);
          }
          float arch = .44+.115*sin(6.*d.x+time*.11)+.06*sin(12.*d.z-time*.18);
          float curtain = exp(-abs(y-arch)*14.)*(.55+.4*sin(d.x*56.+d.z*29.+time*.8));
          col += mix(vec3(.04,.83,.54),vec3(.40,.2,.92),smoothstep(arch-.03,arch+.09,y))*curtain*polar194*night*(1.-cloud)*smoothstep(.0,.6,-d.z);
          col += vec3(.94,.23,.08)*pow(sd,6.)*exp(-abs(y)*7.)*exp(-abs(sunDir.y)*5.);
          col = mix(col, vec3(dot(col, vec3(0.33))) * 0.8, cloud * 0.55);
          if (d.y < 0.0) col = mix(col, horizon * 0.8, clamp(-d.y * 4.0, 0.0, 1.0));
          col=mix(col,col*.16+vec3(.10,.071,.06),ash194);
          gl_FragColor = vec4(mix(col,veilColor,veil*(1.-smoothstep(.02,.48,y))), 1.0);
        }` });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), mat); this.dome.renderOrder = -1; scene.add(this.dome);

    // clouds: puffy low-poly clusters
    this.clouds = new THREE.Group(); scene.add(this.clouds);
    this.cloudMat = new THREE.MeshStandardMaterial({ color: '#ffffff', flatShading: true, roughness: 1, transparent: true, opacity: 0.92 });
    const puff = new THREE.IcosahedronGeometry(1, 1);
    for (let i = 0; i < 26; i++) {
      const g = new THREE.Group(), n = 4 + Math.floor(Math.random() * 5);
      for (let k = 0; k < n; k++) { const m = new THREE.Mesh(puff, this.cloudMat); const s = 3 + Math.random() * 4;
        m.scale.set(s * 1.3, s * 0.7, s); m.position.set((k - n / 2) * 4 + Math.random() * 2, Math.random() * 1.5, Math.random() * 4 - 2); m.castShadow = true; g.add(m); }
      g.position.set((Math.random() * 2 - 1) * 160, 38 + Math.random() * 14, (Math.random() * 2 - 1) * 160);
      g.userData.alt=g.position.y;g.userData.speed = 0.6 + Math.random() * 0.8; this.clouds.add(g);
    }
    // rain streaks around the camera
    const N = 5000, pos = new Float32Array(N * 6);
    this.rainGeo = new THREE.BufferGeometry(); this.rainGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.rainData = Array.from({ length: N }, () => [Math.random() * 60 - 30, Math.random() * 30, Math.random() * 60 - 30, 18 + Math.random() * 8]);
    this.rainLines = new THREE.LineSegments(this.rainGeo, new THREE.LineBasicMaterial({ color: '#aac4dd', transparent: true, opacity: 0.0 }));
    this.rainLines.frustumCulled = false; scene.add(this.rainLines);
  }

  get hour() { return (this.time / DAY_SECONDS * 24) % 24; }
  setHour(h) { this.time = h / 24 * DAY_SECONDS; }

  update(dt, center, sound, guest=false, event=null) {
    this.time += dt; const h = this.hour;
    const wx=this.wx=conditions(center,this.time/600,guest);
    const sunDir = new THREE.Vector3(...sunPosition(wx.lat,h,this.time/600));
    const solar=6+Math.asin(THREE.MathUtils.clamp(sunDir.y,-1,1))*12/Math.PI;
    const lightHour=h<12?solar:24-solar;
    const moonDir = sunDir.clone().multiplyScalar(-1); moonDir.y = Math.abs(moonDir.y) * 0.9 + 0.1; moonDir.normalize();
    const night = THREE.MathUtils.smoothstep(-sunDir.y, -0.05, 0.18);
    this.day = 1 - night;
    // weather state machine

    if(wx.live){this.rainTarget=wx.live.rain;this.weatherTimer=0}
    else this.weatherTimer -= dt;
    if (!wx.live&&this.weatherTimer <= 0) {
      const r = Math.random();
      this.rainTarget = r < wx.rain*.6 ? 1 : r < wx.rain ? 0.5 : 0;
      this.weatherTimer = this.rainTarget ? 70 + Math.random() * 80 : 150 + Math.random() * 200;
    }
    const front=this.front=forecast(wx,this.time/600,h,this.rain,center.y);
    const forced=stormWeather(event,wx,front);
    this.rain=THREE.MathUtils.damp(this.rain,forced??this.rainTarget,forced==null?.18:.82,dt);
    this.cloudiness=THREE.MathUtils.damp(this.cloudiness,front.cloud,.27,dt);
    this.wind=THREE.MathUtils.damp(this.wind??10,front.speed,.45,dt);
    this.mist=THREE.MathUtils.damp(this.mist??0,front.fog?1:0,.22,dt);
    const zen = lerpKey(lightHour, 1), hor = lerpKey(lightHour, 2), sunC = lerpKey(lightHour, 3);
    const grey = new THREE.Color(event==='Sandsturm'?'#ce995f':event==='Schneesturm'?'#d4e2e7':'#6b7480');
    if(event==='Hitzewelle')hor.lerp(new THREE.Color('#ffb060'),this.day*.62);
    zen.lerp(grey.clone().multiplyScalar(0.6 + 0.4 * this.day), this.cloudiness*.73);
    hor.lerp(grey.clone().multiplyScalar(0.7 + 0.5 * this.day), this.cloudiness*.73);
    // lightning
    if (!wx.snow&&(front.hail||event==='Tornado'||(wx.live?wx.live.thunder:this.rain > 0.7))) { this.nextThunder -= dt; if (this.nextThunder <= 0) { this.nextThunder = 8 + Math.random() * 20; this.flash = 1; this.onLightning?.(); setTimeout(() => sound?.thunder(0.6 + Math.random() * 0.4), 300 + Math.random() * 1500); } }
    this.flash = Math.max(0, this.flash - dt * 3);
    const U = this.uniforms;
    U.zenith.value.copy(zen); U.horizon.value.copy(hor); U.sunDir.value.copy(sunDir); U.moonDir.value.copy(moonDir);
    U.polar194.value=Math.min(1,Math.max(0,(Math.abs(wx.lat)-50)/14));
    U.solar194.value=Math.max(0,1-Math.abs(this.time%4200-1500)/24);
    U.ash194.value+=((event==='Ausbruch'?1:0)-U.ash194.value)*Math.min(1,dt*.35);
    U.night.value = night; U.sunColor.value.copy(sunC); U.time.value += dt; U.cloud.value = this.cloudiness;
    if (this.flash > 0) { U.zenith.value.lerp(new THREE.Color('#dfe8ff'), this.flash * 0.6); U.horizon.value.lerp(new THREE.Color('#dfe8ff'), this.flash * 0.6); }
    this.dome.position.copy(center);
    // lights: sun by day, moon by night
    const lightDir = this.day > 0.05 ? sunDir : moonDir;
    // Snap the moving light to its shadow texels to reduce shimmer.
    const focus=this.sun.target.position.copy(center),shadow=this.sun.shadow;
    if(shadow?.mapSize?.x){
      const step=(shadow.camera.right-shadow.camera.left)/shadow.mapSize.x;
      focus.multiplyScalar(1/step).round().multiplyScalar(step);
    }
    this.sun.position.copy(focus).addScaledVector(lightDir, 40);
    this.sun.color.copy(sunC);
    this.sun.intensity = lerpKey(lightHour, 4) * (1 - this.cloudiness*(.72+.08*Math.sin(U.time.value*.23+center.x*.008+center.z*.013))) + this.flash * 3;
    this.sun.intensity*=(1-.8*U.ash194.value)*(1-.88*U.solar194.value);
    this.hemi.color.copy(lerpKey(lightHour, 5)); this.hemi.groundColor.copy(lerpKey(lightHour, 6));
    this.hemi.intensity = lerpKey(lightHour, 7) * (1 - this.rain * 0.3) + this.flash;
    this.renderer.toneMappingExposure = lerpKey(lightHour, 8);
    this.scene.fog.color.copy(hor).lerp(grey,this.mist*.85);
    U.veilColor.value.copy(this.scene.fog.color).convertLinearToSRGB();
    U.veil.value=0;
    this.scene.background = hor;
    // clouds
    const cc = new THREE.Color('#ffffff').lerp(new THREE.Color('#5d636b'), this.rain).multiplyScalar(0.35 + 0.65 * this.day);
    this.cloudMat.color.copy(cc); this.cloudMat.emissive?.copy(sunC).multiplyScalar(0.08 * this.day);
    this.clouds.children.forEach((g, i) => { g.position.x += g.userData.speed * dt * (1 + this.wind*.07); if (g.position.x > center.x + 180) g.position.x = center.x - 180;
      if(Math.abs(g.position.z-center.z)>180)g.position.z=center.z+((i*127)%330)-165;
      if(Math.abs(g.position.x-center.x)>180)g.position.x=center.x+((i*83)%330)-165;
      const {x,z}=g.position;
      let top=Math.max(center.y,height(x,z));
      for(const a of [-21,0,21])for(const b of [-10,10])top=Math.max(top,height(x+a,z+b));
      g.position.y=Math.max(top+28,center.y+g.userData.alt+38,g.position.y-dt*6);
      g.visible=i<Math.ceil(this.cloudiness*26);
      g.scale.setScalar(Math.min(1,Math.max(.01,this.cloudiness*26-i))); });
    // rain
    const p = this.rainGeo.attributes.position.array, k = this.rain;
    this.rainLines.material.color.set(front.hail?'#f6fcff':'#aac4dd');
    this.rainLines.material.opacity = k * (front.hail?.95:.55); this.rainLines.visible = !wx.snow&&k > 0.02;
    if (this.rainLines.visible) {
      this.rainData.forEach((r, i) => { r[0]+=dt*this.wind*.105;if(r[0]>30)r[0]-=60;r[1] -= r[3] * dt; if (r[1] < -2) { r[1] = 28; r[0] = Math.random() * 60 - 30; r[2] = Math.random() * 60 - 30; }
        const x = center.x + r[0], y = center.y + r[1], z = center.z + r[2], j = i * 6;
        p[j] = x; p[j + 1] = y; p[j + 2] = z; p[j + 3] = x - (front.hail?.025:this.wind*.003); p[j + 4] = y + (front.hail?.1:.7); p[j + 5] = z; });
      this.rainGeo.attributes.position.needsUpdate = true;
    }
    return { sunDir: lightDir, night, rain: wx.snow?0:this.rain };
  }

  label() {
    const h = this.hour, hh = Math.floor(h), mm = Math.floor((h - hh) * 60 / 10) * 10;
    const w=this.day<.1&&this.rain<.03&&this.cloudiness<.24?'Klare Nacht':this.front?.name??'Heiter';
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')} · ${w} · ${Math.round(this.wx?.temp??0)} °C`;
  }
}
