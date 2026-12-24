import {overview202} from './earth202.js';
import {carry202,newSeat} from './living202.js';
import {fieldPanel194,pinAction,tide194,journal194,near194,strength194} from './expedition194.js';
import {fieldEffects,riverBank} from './field194.js';
import {summit,roof193,barren193} from './caldera193.js';
import {ships} from './vehicles180.js';
import {panel180} from './panel180.js';
import {regionalTick} from './region180.js';
const radio180={channel:0};
let menu180;
function openRegion180(){
 for(const k in keys)keys[k]=false;
 panel180(state,world,coop,t=>navigator35.go(t),()=>{dirty=true;renderInv();v10.renderMoney();queueSave();sendInv(true)},radio180);
}
import {person as passenger170} from './villagers.js';
import {boarding,swing,nature as localNature} from './nature170.js';
import {patch170,tick170} from './life170.js';
import {panel170} from './ui170.js';
import {fixed,drive170,service,instruments,cabin} from './flight170.js';
function open170(b){
 if(places?.kind)return;
 for(const key in keys)keys[key]=false;
 panel170(b,{s:state,w:world,p:player,act,coop,pouch:()=>coop.isGuest?guestBag:bags.get(coop.id),studio:()=>openStudio()});
}
import './port162.css';
import {airportAction,fieldTick,hub,isDesk,panel162,pump162,track162} from './port162.js';
import {creep16,field16} from './field16.js';
import {mineMenu,sale16} from './mine16.js';
import {deep,shaft,moveMine,unload,tick16,commerce16,extract,take,loads} from './deposits16.js';
import {soilType} from './soil16.js';
import {holdPulse} from './pulse153.js';
import {project as program153} from './arsenal153.js';
import {choose,wound} from './hunt152.js';
import {receiveLife,packLife,updateLegacy} from './pack152.js';
import {canyonStart, rimPlants, clearRim} from './canyon151.js';
import {stormEffects} from './storm15.js';
import {waterMeshY,oceanOrigin,coast} from './swell15.js';
import {fieldBook} from './book152.js';
import {fauna15} from './fauna15.js';
import {alpineMenu,drawAlps,ride as ride15,station,obstacle15,covered15} from './alpine15.js';
import {cellAt,planDrift,connectDrifts,drawDrifts,driftWall} from './tunnel15.js';
import {regionalModels} from './trees151.js';
import {CHAPTERS,ORDER,currentStep,chapterOf,createStory} from './story20.js';
import {createClimate} from './climate20.js';
import {createPassport} from './passport20.js';
import {models20,driftwood} from './models20.js';
import './story20.css';
import {vegetation,zone,climate as climateOf} from './climate15.js';
import {atCity,rise,storey,railing,liftPanel} from './storeys.js';
import {offlineRoutes} from './offline.js';
import {cockpit} from './gloves.js';
import {compass} from './siteUI.js';
import {projects} from './projectUI.js';
import {manage,lifeTick,ice} from './life36.js';
import {openLab} from './lab36.js';
import {drawLife} from './scenery36.js';
import {exchange,privatePlot} from './exchange36.js';
import {plot,mount,company,businessTick,applyLines,configureSite,digRoute,terraform,layRow,sendProbe,probeTick,drivePower} from './projects.js';
import {showTunnels,snowSlide,galleryWall} from './landworks.js';
import {studio} from './studio.js';
import {operate} from './invent.js';
import {courier120} from './works120.js';
import {link120} from './copilot120.js';
import {roadWork120} from './roads120.js';
import {updateRegions} from './regions.js';
import {drawRigs} from './rig.js';
import {academy,progress,reward} from './academy.js';
import {labAction,runSystems,visualSystems} from './systems.js';
import {openBook,manual} from './handbook.js';
import './handbook.css';
import {configure,plan} from './industry.js';
import {controls,machineStatus,accessible,warehouse,transfer,dashboard} from './warehouse.js';
import './warehouse.css';
import {finishModels,shade} from './craft.js';
import { createV10, v10Models } from './v10.js';
import { createV12, v12Models } from './v12.js';
import { createV17 } from './v17.js';
import { registerBlock } from './v25.js';
import { PowerLines } from './powerlines.js';
import { setVillagerToast } from './villagers.js';
import { playIntro } from './intro.js';
import { createSocial } from './social.js';
import {dressingRoom} from './dressing.js';
import {catalog,unlockTech} from './catalog.js';
import {weapons,available,forge,checkForge} from './forge13.js';
import {earth,snowline} from './geo13.js';
import {barren,freshwater,current151,channelDepth,lake16} from './map14.js';
import {gear,peerTravel} from './travel13.js';
import {visibility} from './visibility151.js';
const sight=visibility();
import {landscape,limit} from './horizon14.js';
import {baseHeight} from './terrain.js';
import {pockets} from './team.js';
import {faucet,protectedTile} from './home.js';
import {fleet,fly,spin} from './fleet.js';
import {drive40,drawRear} from './drive40.js';
import {transport} from './traffic41.js';
import {resumeCity} from './civic41.js';
import {civ,tick60,catchUp} from './civil60.js';
import {visit80} from './space80.js';
import {tracks90} from './tracks90.js';
import {laptop100} from './laptop100.js';
import {backpack100,order100} from './bag100.js';
import {grab100} from './grab100.js';
import {hub90,wheel100} from './hub90.js';
import {step80} from './orbit80.js';
import {atelier} from './atelier50.js';
import {draw50} from './build50.js';
import {solid50,floor50,distance,step50} from './world50.js';
import {roadPreview} from './streets60.js';
import {cellar70} from './projects.js';
import {tick70} from './city70.js';
import {streetLife} from './urban40.js';
import {cityPulse,manageTown} from './town40.js';
import {cityUI} from './cityUI.js';
import {drawDistrict} from './districtView.js';
import {tickDistrict,buildSite,contract,district,indexSites,syncPeople} from './district.js';
import {garage,fitPlan,customCar,supported} from './garage.js';
import {carModel,vehicle,expedition,resolveJourney,objective,landmarks} from './journey.js';
let journey;
import {workshop} from "./workshop.js";
import {skins,trim,bodies} from './skins.js';
import {FactoryBatches,distantModels,Quality,Changes,makeLods,mergeParts} from './performance.js';
import { CUSTOM0, applyCustom, animateCustom, customPanel, applyPaint, loadPaint, paintPanel } from './avatar.js';
const peerPaint = new Map();
import { partModels } from './parts.js';
const qualityMonitor=new Quality(), changes=new Changes(); let saverT = 0;
let cullResources;
import {bindSuit,joint,animateRig} from './motion.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ITEMS, BUILDINGS, RESEARCH, RESEARCH_NAMES, GOAL_COPPER, DIRS, NODE_ITEM, NODE_NAME, CAPSULE_NEED } from './data.js';
import { buildProcModels } from './procmodels.js';
import { enhanceModels, ITEM_ICONS, BUILD_GROUPS, BUILD_ICONS } from './visuals.js';

import { Villagers } from './villagers.js';
import { RepairSigns } from './repair.js';
import { houseWallAt, insideHouse, setWindowGlow, houseGround } from './houses.js';
const houseAt = () => { const b = !places?.kind && world.at(Math.floor(player.pos.x), Math.floor(player.pos.z)); return b?.def.hollow ? b : null; };
import { WALLS, ROOFS, fitRoof, H as WALL_H } from './modular.js';
import './space110.css';
import { atlas100 } from './atlas100.js';
import { Minimap } from './minimap.js';
import { PlayerFx } from './playerfx.js';
import { Ports, addChute } from './ports.js';
import { Emotes, EMOTES } from './emotes.js';
import { Pet } from './pet.js';
import { Music } from './music.js';
import { Race, fmtTime } from './race.js';
import {cell,solid,reserved,roof} from './mountain.js';
import {legacyHeight} from './terrain.js';
import { Places } from './places.js';
import { Voice } from './voice.js';
import { Seasons, WeatherFx, Trader, STORY, TEAM_GOALS, Stats, DAYS_PER_SEASON } from './extras.js';
import { setupTouch } from './touch.js';
import { Achievements, ACH, SUIT_COLORS, PATCHES, VISORS, PETS } from './achievements.js';
import {frontierLabel,frontierAction,advanceSettlements} from './frontier.js';
import { nearestSite,region, DIGW, height, isWater, inIsland, buildTerrain, buildGrid, R } from './terrain.js';
import { World } from './sim.js';
import {Rooms} from './rooms.js';
import { supabase,accountMenu, backups,restore120,cacheGame, cloudReady, initCloud, saveGame, loadGame, resetGame, listSlots, useSlot, renameSlot, deleteSlot, activeSlot, slotName } from './save.js';
import { Sky } from './sky.js';
import { buildWater } from './water.js';
import { createReflection } from './reflect.js';
import { wind, swayMaterial, buildGrass } from './nature.js';
import { Fire } from './fire.js';
import { MeilerFx } from './meiler.js';
import { Particles } from './particles.js';
import { Physics } from './physics.js';
import { Animals } from './animals.js';
import { Sound } from './audio.js';
import { riverDist } from './terrain.js';
import { Coop } from './coop.js';

const $ = id => document.getElementById(id);

// ------------------------------------------------------------------ renderer & scene
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.matrixAutoUpdate=false;
const factoryBatches=new FactoryBatches(scene);
scene.background = new THREE.Color('#9fd3ec');
scene.fog = new THREE.Fog('#bfe2f0', 45, 140);
let watch36=null;
const lens36=new THREE.PerspectiveCamera(68,1,.08,130);
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 500);
scene.add(camera);const showGloves=cockpit(camera);
const hemi = new THREE.HemisphereLight('#d8eefa', '#6b5a3a', 0.9); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff1d6', 2.4);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 });
sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04;
scene.add(sun, sun.target);

const { mesh: terrain } = buildTerrain();
if(canyonStart)rimPlants(scene,height);
const wildlife15=fauna15(scene);const openAnimals=()=>fieldBook(wildlife15,player.pos);
const horizon13=landscape(scene,terrain);let kit13;
scene.add(terrain);
const sky = new Sky(scene, renderer, sun, hemi);
const { mesh: water, uniforms: waterU } = buildWater(sky.uniforms);
const reflection = createReflection(renderer, scene, camera, waterU, () => [water, v24?.pool]);
scene.add(water);
const nature = buildGrass(scene);
const particles = new Particles(scene);
const sound = new Sound();
let physics, animals;
// pool of point lights handed to the nearest fires and lanterns
const lightPool = Array.from({ length: 6 }, () => { const l = new THREE.PointLight('#ffb36b', 0, 9, 1.6); scene.add(l); return l; });
const headlamp = new THREE.SpotLight('#e8f2ff', 0, 22, 0.5, 0.5, 1.2); scene.add(headlamp, headlamp.target);
const grid = buildGrid(); scene.add(grid);
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });

// ------------------------------------------------------------------ models
const MODEL_NAMES = ['astronaut_rig', 'kapselwrack', 'laubbaum', 'kiefer', 'felsen', 'eisenerz', 'lagerfeuer', 'meiler', 'wasserrad', 'lederband', 'holzfaeller',
  'steinbruch', 'kiste', 'lehmofen', 'erzmine', 'rutsche', 'item_holz', 'item_stein', 'item_kohle', 'item_erz', 'item_kupfer',
  'item_glas', 'item_eisen', 'hochofen', 'steinhuette', 'eisenband', 'rakete', 'dampfmaschine', 'greifarm', 'strommast', 'solarpanel', 'elektroband', 'item_chip'];
const TPL = {};
const models = {
  clone(name) { const o = TPL[name].clone(true); return o; },
};
async function loadModels() {
  const loader = new GLTFLoader(); let done = 0;
  // models can also come embedded in the page (window.__EMB, base64 GLB), for hosts that cannot serve .glb files
  const fromEmb = (n, ok, fail) => { try { const b = atob(window.__EMB[n]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); loader.parse(u.buffer, '', ok, fail); } catch (e) { fail(e); } };
  await Promise.all(MODEL_NAMES.map(n => new Promise((res, rej) => (window.__EMB?.[n] ? (u, ok, p, fail) => fromEmb(n, ok, fail) : loader.load.bind(loader))(`${import.meta.env.BASE_URL}models/${n}.glb`, g => {
    g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true;
      const m = o.material; if (m.emissive && m.emissive.r + m.emissive.g + m.emissive.b > 0.05) { m.emissiveIntensity = 1.5; o.castShadow = false; }
      if (m.name?.startsWith('glass')) { m.transparent = true; m.opacity = 0.55; }
      if (m.name?.startsWith('water')) { m.transparent = true; m.opacity = 0.8; }
      if (n === 'laubbaum' || n === 'kiefer') swayMaterial(m, n === 'kiefer' ? 0.035 : 0.05, 0.9); } });
    if (n === 'lagerfeuer') g.scene.getObjectByName('lagerfeuer_flamme')?.removeFromParent();
    if (n === 'meiler') g.scene.getObjectByName('meiler_rauch')?.removeFromParent();
    TPL[n] = g.scene; done++; $('loading').textContent = `Modelle ${done} / ${MODEL_NAMES.length}`; res();
  }, undefined, rej))));
  buildProcModels(TPL); partModels(TPL); models20(TPL);
  workshop(TPL);v10Models(TPL);v12Models(TPL);finishModels(TPL);enhanceModels(TPL);
  const shaded=new WeakSet();for(const g of Object.values(TPL))shade(g,shaded);
  if (TPL.kiste) { const g = TPL.kiste.clone(true), band = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#59d8ff', emissive: '#2aa8ff', emissiveIntensity: 1.2 }));
    const bb = new THREE.Box3().setFromObject(g), sz = bb.getSize(new THREE.Vector3()); band.scale.set(sz.x * 1.02, sz.y * .1, sz.z * 1.02); band.position.set((bb.min.x + bb.max.x) / 2, bb.min.y + sz.y * .62, (bb.min.z + bb.max.z) / 2); g.add(band); TPL.inventartruhe = g; }
  try { for (const n of ['felsen','eisenerz','zinnerz','magnetit','sandhaufen']) mergeParts(TPL[n]); } catch (e) { console.warn('merge', e); }
  try { await makeLods(['laubbaum','kiefer','felsen','eisenerz','zinnerz','magnetit','sandhaufen'].map(n=>TPL[n])); } catch (e) { console.warn('lod', e); }
}

// ------------------------------------------------------------------ state
const state = { journey:{}, inv: { vogelfeder:0,schuppe:0,haizahn:0,fluegelstaub:0,rohoel:0,treibstoff:0,fleisch: 0, braten: 0, fell: 0, holz: 0, stein: 0, erz: 0, kohle: 0, kupfer: 0, sand: 0, glas: 0, zinn: 0, bronze: 0, nahrung: 0, eisenerz: 0, eisen: 0, gold: 0, kristall: 0, chip: 0, mondstein: 0 }, researched: [],
  stats: { holz: 0, stein: 0, erz: 0, sand: 0, zinn: 0, nahrung: 0, glas: 0, bronze: 0, made_kohle: 0, made_kupfer: 0, made_glas: 0, made_bronze: 0, made_eisen: 0, eisenerz: 0, eisen: 0, auto: 0, kisteKupfer: 0 },
  won: false, goals: [], story: [], team: { i: 0, base: null }, moon: null, capsule: { bronze: 0, glas: 0, kupfer: 0 }, capsuleFixed: false, launched: false, hungry: false, ruinRecovered: false };
const dedicated37=globalThis.__vszsDedicated===true;
const coop = new Coop(),bags=pockets(),market36=exchange();let guestBag={},remote36={};
const SET0 = { horizon:200, adaptive:true, name: '', vol: 0.8, music: 0.5, shadows: true, suit: 'weiss', visor: 'blau', patch: 'ch', pet: 'fuchs', quality: 'mittel', res: 1, shadowQ: 'mittel', grass: 0.6, view: 1, fov: 50, sens: 1, invertY: false, fps: false, shake: true, ui: 1, hints: true, map: true, effects: 1, selfEcho: true, sprintToggle: false, hunger: true, enemies: 'normal', climate: true, intro: '' };
const settings = (() => { try { return { ...SET0, ...JSON.parse(localStorage.getItem('vszs-settings') || '{}') }; } catch (e) { return { ...SET0 }; } })();
if (!settings.name) settings.name = 'Astronaut ' + (10 + Math.floor(Math.random() * 90));
let world, player, ruins, dirty = false;
link120(coop);
const unlocked = () => [...RESEARCH.filter(r => state.researched.includes(r.id)).flatMap(r => r.unlocks), ...Object.keys(state.kits || {}).filter(k => state.kits[k] > 0 && BUILDINGS[k])].filter(canDeploy153);
function canDeploy153(id){
 if(id!=='jet'&&id!=='panzer'||state.creative)return true;
 return available(state,weapons.findIndex(v=>v.vehicle===id));
}
const hasKit = t => (state.kits?.[t] || 0) > 0;

function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ------------------------------------------------------------------ small animation helpers
const anims = [];
const easeOutBack = x => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;
function grow(obj, target, dur = 0.45) { let t = 0; obj.scale.setScalar(0.001); return dt => { t += dt / dur; obj.scale.setScalar(target * Math.max(0.001, easeOutBack(Math.min(1, t)))); return t < 1; }; }
function pulse(obj, base) { let t = 0; return dt => { t += dt * 5; obj.scale.set(base * (1 + Math.sin(t * Math.PI) * 0.08), base * (1 - Math.sin(t * Math.PI) * 0.06), base * (1 + Math.sin(t * Math.PI) * 0.08)); if (t >= 1) obj.scale.setScalar(base); return t < 1; }; }
function wobble(obj) { let t = 0; const r0 = obj.rotation.x, r1 = obj.rotation.z; return dt => { t += dt; const a = Math.exp(-t * 6) * Math.sin(t * 40) * 0.05; obj.rotation.x = r0 + a; obj.rotation.z = r1 + a * 0.6; if (t > 0.6) { obj.rotation.x = r0; obj.rotation.z = r1; } return t <= 0.6; }; }
function sink(obj, base) { let t = 0; return dt => { t += dt; obj.scale.setScalar(base * Math.max(0.001, 1 - t * 1.5)); if (t > 0.66) obj.visible = false; return t <= 0.66; }; }
function treeFall(n, axis) {
  const obj = n.obj; let ang = 0, vel = 0.15, t = 0, bounced = false; const q0 = obj.quaternion.clone();
  return dt => {
    if(n.amount>0)return false;
    t += dt;
    if (ang < 1.5) { vel += Math.sin(ang + 0.05) * 3.2 * dt; ang = Math.min(1.5, ang + vel * dt); }
    else if (!bounced) { bounced = true; vel = -vel * 0.15; const cx = n.x + .5, cz = n.z + .5, gy = height(cx, cz);
      const tip = new THREE.Vector3(cx, gy, cz).addScaledVector(new THREE.Vector3(axis.z, 0, -axis.x), -2.2);
      particles.dust(tip.x, gy, tip.z, 30, '#9c8a6a'); particles.leaves(tip.x, gy + 0.5, tip.z, 20); }
    else { ang = Math.min(1.5, ang + vel * dt); vel += 3 * dt; }
    obj.quaternion.copy(new THREE.Quaternion().setFromAxisAngle(axis, ang)).multiply(q0);
    if(t>2.35){obj.visible=false;return false;}
    return true;
  };
}
function nodeCollider(n, on) {
  if (!physics||n.map14) return;
  const k = 'n' + n.idx, cx = n.x + .5, cz = n.z + .5, gy = height(cx, cz);
  if (!on) { physics.removeStatic(k); return; }
  if (n.type === 'baum') physics.addStatic(k, cx, gy + 0.6, cz, 0.22, 0.6, 0.22); else physics.addStatic(k, cx, gy + 0.25, cz, 0.55 * n.baseScale / 0.62, 0.35, 0.55 * n.baseScale / 0.62);
}

function genWorld() {
  world = new World(scene, models);
  const ice=height(1.5,5.5)>snowline(earth.origin[0])-600;
  const rnd = mulberry(1234); world.pick = rnd;
  const oldIsland=(x,z)=>Math.hypot(x,z*1.08)<80.5;
  const free = (x, z) => oldIsland(x + 0.5, z + 0.5) && legacyHeight(x + 0.5, z + 0.5) > 0.4 && !world.nodeTiles.has(x + ',' + z) && Math.hypot(x - 1, z - 5) > 6;
  const deco = (name, x, z, rot, tiles) => { const o = models.clone(name); o.position.set(x, height(x, z), z); o.rotation.y = rot; world.root.add(o);
    for (const [tx, tz] of tiles) world.nodeTiles.set(tx + ',' + tz, { type: 'deco' }); };
  let unpacked=false;
  world.unpack14=()=>{
   if(unpacked||!state.journey.camp14)return;
   unpacked=true;
   deco('kapselwrack', -2.5, 2.5, 0.6, [[-4, 1], [-3, 1], [-2, 1], [-4, 2], [-3, 2], [-2, 2], [-4, 3], [-3, 3], [-2, 3], [-1, 2], [-1, 3]]);
   deco('lagerfeuer', 3.5, 2.5, 0, [[3, 2]]);
  };
  let n = 0;
  for (let i = 0; i < 5200 && n < 430; i++) {
    const x = Math.floor((rnd() * 2 - 1) * 82), z = Math.floor((rnd() * 2 - 1) * 82);
    if (!free(x, z) || legacyHeight(x + .5, z + .5) > 3.3) continue;
    const cl = Math.sin(x / 7) + Math.cos(z / 6) + 0.3;        // clustered forests
    if (cl < 0 && rnd() > 0.25) continue;
    if(ice)continue;
    world.addNode('baum', x, z, 0.75 + rnd() * 0.5, rnd() * 6.28, 6); n++;
  }
  n = 0;
  for (let i = 0; i < 3000 && n < 130; i++) {
    const x = Math.floor((rnd() * 2 - 1) * 82), z = Math.floor((rnd() * 2 - 1) * 82);
    if (!free(x, z)) continue;
    world.addNode('fels', x, z, 0.7 + rnd() * 0.6, rnd() * 6.28, 8); n++;
  }
  n = 0;
  for (let i = 0; i < 400 && n < 14; i++) {
    const a = rnd() * 6.28, r = rnd() * 8, x = Math.floor(15 + Math.cos(a) * r), z = Math.floor(-11 + Math.sin(a) * r);
    if (!free(x, z)) continue;
    world.addNode('erz', x, z, 0.8 + rnd() * 0.4, rnd() * 6.28, 6); n++;
  }
  n = 0;
  for (let i = 0; i < 400 && n < 10; i++) {     // second ore field in the eastern highlands
    const a = rnd() * 6.28, r = rnd() * 9, x = Math.floor(34 + Math.cos(a) * r), z = Math.floor(26 + Math.sin(a) * r);
    if (!free(x, z)) continue; world.addNode('erz', x, z, 0.8 + rnd() * 0.4, rnd() * 6.28, 6); n++;
  }
  n = 0;
  for (let i = 0; i < 600 && n < 18; i++) {     // tin on the north-west mountain
    const a = rnd() * 6.28, r = 3 + rnd() * 10, x = Math.floor(-32 + Math.cos(a) * r), z = Math.floor(-30 + Math.sin(a) * r);
    if (!free(x, z)) continue; world.addNode('zinn', x, z, 0.8 + rnd() * 0.4, rnd() * 6.28, 6); n++;
  }
  n = 0;
  for (let i = 0; i < 800 && n < 16; i++) {     // magnetite (iron ore) in the south
    const a = rnd() * 6.28, r = rnd() * 9, x = Math.floor(6 + Math.cos(a) * r), z = Math.floor(40 + Math.sin(a) * r);
    if (!free(x, z)) continue; world.addNode('magnetit', x, z, 0.8 + rnd() * 0.4, rnd() * 6.28, 6); n++;
  }
  n = 0;
  for (let i = 0; i < 8000 && n < 70; i++) {    // sand piles along the beaches
    const a = rnd() * 6.28, r = 82 * (0.8 + rnd() * 0.2), x = Math.floor(Math.cos(a) * r), z = Math.floor(Math.sin(a) * r / 1.08), h = legacyHeight(x + .5, z + .5);
    if (!oldIsland(x + .5, z + .5) || h < 0.08 || h > 0.38 || world.nodeTiles.has(x + ',' + z)) continue;
    world.addNode('sand', x, z, 0.8 + rnd() * 0.5, rnd() * 6.28, 5); n++;
  }
  world.addNode('erz', 6, 9, 0.9, 1, 6); world.addNode('fels', 5, 8, 0.8, 2, 8); world.addNode('baum', -2, 9, 1, 0, 6); world.addNode('baum', 6, 3, 0.9, 1, 6);
  // Append resources only after the old seeded sequence (save format wv3).
  const outer=mulberry(807);
  for(let i=0,count=0;i<5200&&count<440;i++){
    const x=Math.floor((outer()*2-1)*126),z=Math.floor((outer()*2-1)*126);
    const a=x+.5,b=z+.5,h=baseHeight(a,b);
    if(Math.hypot(a,b*1.08)>=124.5||Math.hypot(a,b*1.08)<82||!inIsland(a,b)||reserved(a,b)||world.nodeTiles.has(x+','+z)||h<.13)continue;
    const type=h<.42?'sand':ice?'zinn':outer()<.68?'baum':outer()<.4?'erz':'fels';
    world.addNode(type,x,z,.8+outer()*.48,outer()*6.28,6);count++;
  }
  // Append clustered groves and mineral deposits without shifting previous node IDs.
  const wild=mulberry(1414);
  for(let i=0;i<950;i++){
    const cx=(wild()*2-1)*R,cz=(wild()*2-1)*R;
    if(Math.hypot(cx,cz*1.08)<157||height(cx,cz)<.15)continue;
    for(let j=0;j<5;j++){
      const x=Math.floor(cx+wild()*14-7),z=Math.floor(cz+wild()*14-7);
      const h=height(x+.5,z+.5);
      if(h<.12||world.nodeTiles.has(x+','+z))continue;
      const t=h<.45?'sand':h>snowline(earth.origin[0])-600?(wild()<.5?'zinn':'fels'):wild()<.74?'baum':wild()<.5?'erz':'fels';
      world.addNode(t,x,z,.78+wild()*.6,wild()*6.28,6);
    }
  }
  // Deserts, ice and high mountains: driftwood and dead trunks, so every start has enough wood. Appended last (save format).
  const cold20=earth.origin&&height(0,0)>snowline(earth.origin[0])-900;
  if(earth.origin&&(ice||cold20||climateOf(...earth.origin).trees<.45)){
    const dr=mulberry(2020);
    for(let i=0,c=0;i<900&&c<34;i++){
      const a=dr()*6.283,r=7+dr()*68,x=Math.floor(Math.cos(a)*r),z=Math.floor(Math.sin(a)*r),rot=dr()*6.28;
      if(!free(x,z)||world.nodeTiles.has(x+','+z)||height(x+.5,z+.5)<.2)continue;
      const d=world.addNode('baum',x,z,.9,rot,8);d.drift=true;d.model='totholz';
      const o=driftwood();o.traverse(q=>q.userData.nodeRef=d);d.obj.clear().add(o);c++;
    }
  }
  world.physics=physics;
  world.inventory=state.inv;
  world.pilotFor=b=>b.owner?coop.peers.get(b.owner)?.pos:world.pilot;
  world.received=(k,n)=>{renderInv();dirty=true;sendInv(true);toast('Drohne liefert '+n+' × '+ITEMS[k].name);};
  world.checkBuild=job=>{
    if(!unlocked().includes(job.t))return 'Forschung fehlt';
    const cost=price(job.t);
    return canAfford(cost)?'':'Benötigt '+costText(cost);
  };
  world.construct=job=>{
    pay(price(job.t));
    const {t,x,z,r,recipe,rule}=job,b=world.place(t,x,z,r);
    if(recipe&&b.def.program&&unlocked().includes(recipe))world.program(b,recipe);
    if(rule)configure(b,rule.k,rule.n,rule.op);
    hostEv({a:'place',t,x,z,r,id:b.id});dirty=true;sendInv(true);queueSave();return true;
  };
  world.finished=()=>toast('Bauplan fertig!');

  world.onRepair=b=>{
    dirty=true;hostEv({a:'fixed',id:b.id});
    toast('Wartungsstation · '+b.def.name+' repariert');
  };
  world.onDeliver = (b, t) => { if (b.def.toInv && !coop.isGuest && b.store[t] > 0) { b.store[t]--; give(t, 1); }
    if (t === 'kupfer') state.stats.kisteKupfer++; anims.push(pulse(b.obj, b.def.scale)); sound.thud(b.x + .5, b.y, b.z + .5); };
  world.nodes.forEach((n, i) => { n.idx = i;n.map14=barren193(n.x+.5,n.z+.5)||(canyonStart&&clearRim(n,height))||height(n.x+.5,n.z+.5)<.07||freshwater(n.x+.5,n.z+.5)||n.type==="baum"&&!n.drift&&Math.hypot(n.x,n.z)>11&&(barren(n.x+.5,n.z+.5)||!vegetation(n.x,n.z,true));nodeCollider(n, true); });
  world.onDrop = (t, x, y, z, vx, vz) => coop.isGuest ? null : physics.spawn(t, { x, y, z }, { x: vx, y: 0.5, z: vz }, false);
  world.onLevel=b=>{
    const body=physics.statics.get('b'+b.id);
    if(body){body.position.y=b.y+(b.def.slab?-.07:b.def.block?WALL_H/8:b.def.kind==='floor'?.06:.7);body.aabbNeedsUpdate=true;}
  };
  world.roadCover70=(n,covered)=>{world.resourceVersion++;nodeCollider(n,!covered&&n.amount>0);};
  world.onPlace = (b, loading) => {
    if(b.type==='strasse')for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)nature.clearTile(b.x+i,b.z+j);
    const s = b.def.size;
    if (b.type === 'meiler') meilerFx.set(b.id, new MeilerFx(scene, b, particles, sound));
    addChute(b, world);
    for (const [tx, tz] of world.footprint(b.type, b.x, b.z)) nature.clearTile(tx, tz);
    if(b.def.slab||b.def.block){
      const h=b.def.slab?.07:WALL_H/8;
      physics.addStatic('b'+b.id,b.x+.5,b.y+(b.def.slab?-h:h),b.z+.5,.5,h,.5);
    }else if (b.def.kind === 'floor') physics.addStatic('b' + b.id, b.x + .5, b.y + .06, b.z + .5, .5, .08, .5);
    else if (b.def.kind !== 'belt' && !b.def.walk) physics.addStatic('b' + b.id, b.x + s / 2, b.y + 0.7, b.z + s / 2, s / 2 * 0.9, 0.75, s / 2 * 0.9);

    if (snowOn) b.obj.traverse(o => { if (o.name === 'snow') o.visible = true; });
    if (!loading) { anims.push(grow(b.obj, b.def.scale)); particles.dust(b.x + s / 2, b.y, b.z + s / 2, 10 + s * 8); sound.thunk(b.x + s / 2, b.y, b.z + s / 2); }
  };
  world.onRemove = b => { physics.removeStatic('b' + b.id);  meilerFx.get(b.id)?.dispose(); meilerFx.delete(b.id); const s = b.def.size; particles.dust(b.x + s / 2, b.y, b.z + s / 2, 20, '#8a7a62'); sound.crumble(b.x + s / 2, b.y, b.z + s / 2); };
  world.onDeplete = (n, instant) => {
    nodeCollider(n, false);
    if (instant) { n.obj.visible = false; return; }
    const cx = n.x + .5, cz = n.z + .5, cy = height(cx, cz);
    if (n.type === 'baum') {
      const away = new THREE.Vector3(cx - player.pos.x, 0, cz - player.pos.z).normalize();
      if(!coop.isGuest&&state.journey.world50?.six?.hazards)for(let i=1;i<5;i++){
        const hit=world.at(Math.floor(cx+i*away.x),Math.floor(cz+i*away.z));
        if(hit&&!hit.def.walk){hit.broken=true;hostEv({a:'broken',id:hit.id});break;}
      }
      const axis = new THREE.Vector3(away.z, 0, -away.x);  // fall away from the player
      if(!coop.isGuest){
        const logs=state.journey.logs202??=[];
        logs.push({x:cx,z:cz,dx:away.x,dz:away.z,t:sky.time,length:Math.min(3.6,Math.max(1.45,n.baseScale*3.6))});
        if(logs.length>32)logs.shift();
      }
      anims.push(treeFall(n, axis)); setTimeout(() => sound.treefall(cx, cy, cz), 0);
      particles.leaves(cx, cy + 2.5, cz, 18, n.model === 'kiefer' ? '#4F8F55' : '#86B957');
    } else {
      particles.dust(cx, cy + 0.3, cz, 30, n.type === 'erz' ? '#9a6a4a' : '#a9a49a');
      particles.chips(cx, cy + 0.5, cz, n.type === 'erz' ? '#B5653A' : '#9A948A', 16);
      sound.crumble(cx, cy, cz); anims.push(sink(n.obj, n.baseScale));
    }
  };
  world.onRegrow = n => { n.obj.matrixWorldAutoUpdate=true;n.obj.visible = true; n.obj.rotation.x = n.obj.rotation.z = 0; n.obj.quaternion.setFromEuler(new THREE.Euler(0, n.obj.userData.ry || 0, 0));
    n.obj.position.y = height(n.x + .5, n.z + .5) - 0.05; if(n.type!=='baum')anims.push(grow(n.obj, n.baseScale, 2.5)); nodeCollider(n, !n.covered70); };
  for(const n of world.nodes){
    if(Math.hypot(n.x+89,n.z+24)<7||Math.hypot(n.x-37,n.z-84)<6||height(n.x+.5,n.z+.5)<0)world.removeNode(n);
  }
  world.nodes.forEach(n => n.obj.userData.ry = n.obj.rotation.y);
}

// ------------------------------------------------------------------ player & camera
const keys = {};
const cam = canyonStart ? {yaw:-.20,pitch:.19,dist:5.6} : { yaw: 1.58, pitch: 0.12, dist: 10 };
function makePlayer() {
  const o = models.clone('astronaut_rig'); scene.add(o);
  const part = n => o.getObjectByName(n);
  player = { obj: o, pos: new THREE.Vector3(1.5, 0, 5.5), vy: 0, face: canyonStart?Math.PI/2+cam.yaw:0, coolUntil: 0, walk: 0, speed: 0, swing: 0, lastStep: 0,
    legL: part('astro_leg_l'), legR: part('astro_leg_r'), armL: part('astro_arm_l'), armR: part('astro_arm_r'), body: part('astro_body') };
  bindSuit(player);
  player.joints=[joint(player.legL,-.43,-1),joint(player.legR,-.43,-1),joint(player.armL,-.29,1),joint(player.armR,-.29,1)];
  const vent=summit();
  if(vent){
    if(Math.hypot(player.pos.x-vent.x,player.pos.z-vent.z)<24)player.pos.set(vent.x-19,0,vent.z);
    const dx=player.pos.x-vent.x,dz=player.pos.z-vent.z;
    cam.yaw=Math.atan2(dx,dz);cam.pitch=Math.hypot(dx,dz)<40?.59:.18;
    player.face=cam.yaw+Math.PI/2;
  }
  player.pos.y = height(player.pos.x, player.pos.z);
}
function zoomView(first) {
  if(first===(cam.dist===0))return;
  if(first){
    cam.previousDistance=Math.max(4,cam.dist);cam.previousPitch=cam.pitch;
    cam.dist=0;cam.pitch=.04;
  }else{
    cam.dist=cam.previousDistance||5;cam.pitch=cam.previousPitch??.42;
  }
  toast(first?'Ich-Perspektive · Rechte Maustaste zum Umsehen · Herauszoomen oder F4':'Aussenansicht');
}
// in water you swim at the surface (-0.2); in a dry pit you stand on its floor
const frozen36=(x,z)=>ice(x,z,seasonInfo.winter);
function surface42(x,z){
 if(freshwater(x,z)&&height(x,z)>.05)return height(x,z)+.045;
 const local=v24?.surface(x,z),base=world?.waterAt(x,z)||0;
 if(local!==undefined)return local??-1e9;
 const h=height(x,z);
 if(h>7)return -1e9;
 const sea=base+waterMeshY(x,z,sky.time,waterU.uSwell15.value.y,state.journey.world50?.six?.wave15);
 return isWater(x,z)||sea>0&&h<sea?sea:-1e9;
}
const waterFloor=(x,z)=>surface42(x,z)+(frozen36(x,z)?.06:-.23);
function blocked(x, z) {
  if (places?.kind==='moon'||places?.kind==='planet') return places.blocked(x,z);
  if(fly(player.vehicle)&&player.alt>3)return !inIsland(x,z);
  if(ships.includes(player.vehicle))return surface42(x,z)<=height(x,z)||!inIsland(x,z);
  if(player.vehicle==='taucherboot')return surface42(x,z)-height(x,z)<.12||!inIsland(x,z);
  const cap=!places?.kind?roof193(x,z):undefined;
  if(cap!=null&&player.pos.y<cap-.4&&(player.pos.y>cap-3.9||height(x,z)>cap-4))return true;
  if(!places?.kind&&(driftWall(state.journey,x,z,player.pos.y)||obstacle15(state.journey,x,z)))return true;
  if (solid50(state.journey.world50,x,z,player.pos.y)||!inIsland(x,z)||solid(x,z)||galleryWall(world,x,z)||journey?.blocked(x,z)) return true;
  const tx = Math.floor(x), tz = Math.floor(z);
  if(!player.vehicle&&railing(world,player.pos,x,z))return true;
  const b = world.at(tx, tz);
  if(b?.type==='hangar162'&&player.pos.y<b.y+3){
   const angle=b.rot*Math.PI/2,dx=x-b.x-3,dz=z-b.z-3;
   const lx=dx*Math.cos(angle)+dz*Math.sin(angle),lz=dz*Math.cos(angle)-dx*Math.sin(angle);
   if(Math.abs(lx)>2.66||lz< -2.66||lz>2.65&&!hub(state).open[b.id])return true;
  }
  if(world.obstructed(x,z,player.pos.y))return true;
  if (b?.def.hollow && houseWallAt(b, x, z, player.pos.y)) return true;
  const n = world.nodeTiles.get(tx + ',' + tz);
  if (n && !n.map14 && !n.covered70 && (n.type === 'deco' || (n.amount > 0 && Math.hypot(x - tx - 0.5, z - tz - 0.5) < 0.45))) return true;
  return false;
}
function updatePlayer(dt) {
  if(player.tow180){
    const q=coop.peers.get(player.tow180)?.pos;
    if(q?.vehicle==='tow180'&&['rover','camper180','laster','moto'].includes(player.vehicle)&&Number.isFinite(q.face+q.x+q.z)&&Math.hypot(q.x-player.pos.x,q.z-player.pos.z)<15){
     const x=q.x-5*Math.cos(q.face),z=q.z+5*Math.sin(q.face);
     if(!blocked(x,z)){
      player.pos.set(x,world.ground(x,z),z);player.visY=player.pos.y;player.face=q.face;
      player.obj.position.copy(player.pos);player.obj.rotation.y=q.face;player.vy=0;return;
     }
    }
    player.tow180=null;toast('Abschleppseil gelöst.');
  }
  if(player.down180){
    const v=coop.peers.get(player.carrier180)?.pos;
    if(v&&!v.env&&!v.down180&&!v.vehicle&&Number.isFinite(v.x+v.y+v.z)&&Math.hypot(v.x-player.pos.x,v.z-player.pos.z)<5)player.pos.set(v.x,v.y+.8,v.z);
    else player.carrier180=null;
    player.speed=0;player.vy=0;player.obj.position.copy(player.pos);player.obj.rotation.z=1.45;player.visY=player.pos.y;return;
  }
  if(player.vine170&&!places?.kind){swing(player,keys,dt,height);return}
  if(player.gondola15){
    if(places.kind)player.gondola15=null;
    else {ride15(player,sky.time);return}
  }
  if(player.passenger){
    const q=coop.peers.get(player.passenger)?.pos;
    if(q?.vehicle&&!q.env&&![q.x,q.y,q.z,q.face].some(v=>!Number.isFinite(v))){
      player.seat202=seat202(player.passenger,q.vehicle);
      if(player.seat202<0){player.passenger=null;toast('Fahrzeug voll');return}
      cabin(player,q,keys,dt);
      player.visY=player.pos.y;player.vy=0;player.face=q.face;player.obj.position.copy(player.pos);player.obj.rotation.y=q.face;
      return;
    }
    player.passenger=null;
  }
  if (player.slide) {player.obj.visible=true;updateSlide(dt); return; }
  let fx = 0, fz = 0;
  if (keys.KeyW||keys.autoWalk) fz -= 1; if (keys.KeyS) fz += 1; if (keys.KeyA) fx -= 1; if (keys.KeyD) fx += 1;
  if (photo) { // free camera
    const s = Math.sin(cam.yaw), c = Math.cos(cam.yaw), sp = (keys.ShiftLeft ? 16 : 7) * dt;
    photoTgt.x += (fx * c + fz * s) * sp; photoTgt.z += (-fx * s + fz * c) * sp;
    if (keys.KeyQ) photoTgt.y -= sp; if (keys.KeyE) photoTgt.y += sp;
    photoTgt.y = Math.max(photoTgt.y, height(photoTgt.x, photoTgt.z) + 0.3); fx = fz = 0;
  }
  if (keys.ArrowLeft) cam.yaw += dt * 1.8; if (keys.ArrowRight) cam.yaw -= dt * 1.8;
  if(player.vehicle==='schiene')fx=fz=0;
  journey?.travel(player,dt);
  if(player.garage&&world.byId(player.garage.id)!==player.garage)journey.ride(player);
  if(fly(player.vehicle)&&!fixed(player.vehicle)||player.vehicle==='taucherboot'){
    const delta=((keys.Space?1:0)-(keys.KeyQ?1:0))*dt*7;
    player.alt=player.vehicle==='taucherboot'?Math.max(-6,Math.min(0,player.alt+delta)):Math.max(0,Math.min(60,player.alt+delta));
  }
  const driving=!!player.vehicle&&!places?.kind;
  player.brake120=player.vehicle==='rover'&&!!(keys.Space||player.driveControls?.brake);
  if(driving){
    const tyre=state.journey.world50?.tuning?.tyre;
    const grip=player.vehicle==='rover'?(frozen36(player.pos.x,player.pos.z)?(tyre===2?4.3:1.2):6-2*sky.rain-1.6*seasonInfo.winter+(tyre===1?1.2:tyre===2?-.55:0)):8;
    player.rollX=THREE.MathUtils.damp(player.rollX||0,player.brake120?0:fx,player.brake120?grip*2:grip,dt);
    player.rollZ=THREE.MathUtils.damp(player.rollZ||0,player.brake120?0:fz,player.brake120?grip*2:grip,dt);
    fx=Math.abs(player.rollX)>.015?player.rollX:0;fz=Math.abs(player.rollZ)>.015?player.rollZ:0;
    [fx,fz]=drive170(state,player,keys,dt,cam.yaw,fx,fz);
  }else player.rollX=player.rollZ=0;
  kit13?.style19(state.journey.details19);
  const gearSpeed=kit13?.move(dt,fx,fz,cam.yaw,!places?.kind&&!photo&&!player.vehicle&&!player.emote)||0;
  if(gearSpeed){fx=kit13.x;fz=kit13.z}
  else if(kit13?.active){fx=fz=0}
  const moving = fx || fz;
  if(moving||keys.Space||places?.kind||player.vehicle){player.rest50=null;player.ladder50=null;}
  if(player.ladder50){
    const o=player.ladder50;player.vy=2.6;
    if(player.pos.y>=o.y+o.h){player.ladder50=null;player.vy=2;}
  }
  player.sprint=false;
  player.drive=THREE.MathUtils.damp(player.drive||0,moving?1:0,12,dt);
  if (moving && player.emote) emotes.stop(player);
  if (moving) {
    const l = Math.max(driving?1:0,Math.hypot(fx, fz)); fx /= l; fz /= l;
    const s = Math.sin(cam.yaw), c = Math.cos(cam.yaw);
    const dx = fx * c + fz * s, dz = -fx * s + fz * c;
    const wet = fleet[player.vehicle]?(player.factor||fleet[player.vehicle][2]):player.vehicle==='bootshaus'?(player.factor||1.55):!places?.kind && !frozen36(player.pos.x,player.pos.z) && surface42(player.pos.x,player.pos.z)>height(player.pos.x,player.pos.z)+.08 && !world.deckAt(player.pos.x, player.pos.z) ? 0.5 : 1;
    player.sprint = (keys.touchSprint || (settings.sprintToggle ? sprintOn : keys.ShiftLeft)) && stamina > 0.05 && !photo && (!settings.hunger || satiety > .18); player.snowSlow=Math.max(0,(player.snowSlow||0)-dt);const sp = gearSpeed?gearSpeed*dt:(player.slow20||1) * (player.snowSlow?1.4:player.sprint ? 8.8 : 5.2) * (.35+.65*player.drive) * wet * (player.eff40||1) * dt / (1+(state.journey.trailers?.[player.garage?.id]?.n||0)/100) * (settings.hunger && satiety < .18 ? .72 : 1) * (world.street60?.cells.has(Math.floor(player.pos.x)+','+Math.floor(player.pos.z)) ? 1.35 : 1);
    // Limit the travel per stair update so sprinting cannot skip three risers.
    const ahead=world.at(Math.floor(player.pos.x+dx*sp),Math.floor(player.pos.z+dz*sp));
    const travel=!places?.kind&&ahead?.def.stairs!=null?Math.min(sp,.32):sp;
    const beforeX=player.pos.x,beforeZ=player.pos.z;
    const steps=Math.max(1,Math.ceil(travel/.34));
    for(let i=0;i<steps;i++){
      const nx=player.pos.x+dx*travel/steps,nz=player.pos.z+dz*travel/steps;
      const startX=player.pos.x,startZ=player.pos.z;
      if(!blocked(nx,player.pos.z))player.pos.x=nx;
      if(!blocked(player.pos.x,nz))player.pos.z=nz;
      if(player.vehicle==='rover'&&player.speed>.7&&Math.hypot(player.pos.x-startX,player.pos.z-startZ)<travel*.38/steps&&travel>dt*5)player.crash50=true;
    }
    if(kit13?.skiing&&Math.hypot(player.pos.x-beforeX,player.pos.z-beforeZ)<travel*.48)kit13.loseSpeed();
    const target = Math.atan2(-dz, dx);
    let d = target - player.face; d = Math.atan2(Math.sin(d), Math.cos(d)); player.face += d * (-Math.expm1(-dt * 12));
  }
  stamina = Math.max(0, Math.min(1, stamina + dt * (player.sprint && moving ? -0.12 : 0.18)));
  $('stamina').style.width = (stamina * 100) + '%'; $('staminaBox').classList.toggle('hidden', stamina > 0.99);
  if(player.vehicle==='bootshaus'&&surface42(player.pos.x,player.pos.z)<=height(player.pos.x,player.pos.z))journey.ride(player);
  if(!places?.kind&&!player.vehicle&&player.onGround)carry202(state.journey.world50?.items,player.pos,dt,(x,z)=>!blocked(x,z));
  const trampoline = !places?.kind && world.at(Math.floor(player.pos.x), Math.floor(player.pos.z))?.type === 'trampolin';
  let ground = fly(player.vehicle)?Math.max(0,world.ground(player.pos.x,player.pos.z))+player.alt:player.vehicle==='taucherboot'?Math.max(world.ground(player.pos.x,player.pos.z),surface42(player.pos.x,player.pos.z)+player.alt-.22):ships.includes(player.vehicle)?Math.max(height(player.pos.x,player.pos.z),surface42(player.pos.x,player.pos.z))+.06:player.vehicle==='bootshaus'?Math.max(world.ground(player.pos.x,player.pos.z),surface42(player.pos.x,player.pos.z))+.18:player.vehicle==='schiene'?world.ground(player.pos.x,player.pos.z)+.38:places?.kind ? Math.max(-.2,places.ground(player.pos.x, player.pos.z)) : Math.max(floor50(state.journey.world50,player.pos.x,player.pos.z,player.pos.y),houseAt() ? houseGround(houseAt(), player.pos.x, player.pos.z, player.pos.y) : world.surface(player.pos.x,player.pos.z,player.pos.y), trampoline ? world.at(Math.floor(player.pos.x), Math.floor(player.pos.z)).y + .4 : kit13?.float ? Math.max(surface42(player.pos.x,player.pos.z),height(player.pos.x,player.pos.z))+.13 : waterFloor(player.pos.x, player.pos.z));
  const cap=!places?.kind?roof193(player.pos.x,player.pos.z):undefined;
  if(cap!=null&&player.pos.y>=cap-.4)ground=Math.max(ground,cap);
  if (trampoline && player.pos.y <= ground + .12 && player.vy <= 0) { player.vy = keys.Space ? 13.2 : 8.4; player.onGround = false; player.jumped = true; if (keys.Space) ach.bump('bounce'); sound.step(player.pos.x, ground, player.pos.z, false); }
  if(kit13?.skiing&&player.onGround&&kit13.launch&&!keys.Space){player.vy=kit13.launch;player.onGround=false;player.jumped=true}
  if (!player.vehicle && !kit13?.float && keys.Space && player.onGround&&(!kit13?.skiing||!player.skiHeld)) { player.vy = kit13?.skiing?3.9+kit13.slopeVy:5.5; player.onGround = false; player.jumped = true; }
  player.skiHeld=!!keys.Space;
  const ceiling=cap!=null&&player.pos.y<cap-.4?{y:cap-2}:!places?.kind&&world.slabAt(player.pos.x,player.pos.z);
  const belowCeiling=ceiling&&player.pos.y<ceiling.y-.36;
  if(tools194.mode==='rope'&&!places?.kind&&!player.vehicle&&near194(state,player.pos,'rope194')){
    player.vy=keys.Space?3.3:Math.max(-1,player.vy);
  }
  player.vy -= (kit13?.skiing?9.81:places?.gravity ?? 16) * dt; player.pos.y += player.vy * dt;
  if(belowCeiling&&player.pos.y>ceiling.y-2.04){player.pos.y=ceiling.y-2.04;player.vy=Math.min(player.vy,0);}
  if (player.pos.y < ground) { if (player.vy < -6) landT = 0.25; player.pos.y = ground; player.vy = 0; player.jumped = false; }
  // walking downhill: stay glued to the ground instead of hopping off every little edge
  // fast on skis or the sledge: over a crest you take off instead of being pulled down onto the slope
  else if(kit13?.skiing&&player.onGround&&!player.jumped&&player.pos.y-ground<.22+Math.abs(kit13.slopeVy)*dt*1.5){player.pos.y=ground;player.vy=0}
  else if (player.onGround && !player.jumped && player.vy <= 0 && player.pos.y - ground < 0.5 && !(kit13?.fast && player.pos.y - ground > 0.12)) { player.pos.y = ground; player.vy = 0; }
  if(places && places.kind!=='moon' && places.kind!=='planet'){
    const inside=cell(player.pos.x,player.pos.z)===1;
    if(inside && !places.kind){toast('Ostberg · Helle Wege auf der Karte führen in höhere Stollen, dunkle in die Tiefe.');setMode(null);}
    places.kind=inside?'cave':null;
    if(inside){const cap=roof(player.pos.x,player.pos.z)-2.1;if(player.pos.y>cap){player.pos.y=cap;player.vy=Math.min(player.vy,0);}}
  }
  const grounded = player.pos.y <= ground + 0.02; player.onGround = grounded;
  // smoothed height for the model and the camera (the low-poly ground has small steps)
  if (places?.kind === 'cave' || player.visY === undefined || !grounded || Math.abs(player.visY - player.pos.y) > 1) player.visY = player.pos.y; else player.visY += (player.pos.y - player.visY) * (-Math.expm1(-dt * (player.vehicle==="rover"?[12,5,20][state.journey.world50?.tuning?.spring||0]:12)));
  player.speed += ((moving ? 1 : 0) - player.speed) * (-Math.expm1(-dt * 10));
  const deck = player.vehicle||world.deckAt(player.pos.x,player.pos.z)||['bootshaus','angel'].includes(world.at(Math.floor(player.pos.x),Math.floor(player.pos.z))?.type);
  const waterY=surface42(player.pos.x,player.pos.z),depth=waterY-height(player.pos.x,player.pos.z)+(waterY>.05?channelDepth(player.pos.x,player.pos.z):0);
  if(!deck&&!places.kind&&!player.vehicle&&!player.jumped&&depth>.5&&player.pos.y<waterY+1.25){
    player.pos.y=waterY+(kit13?.float?.13:-.23);player.vy=0;player.visY=player.pos.y;
    player.obj.position.y=player.pos.y;
  }
  const wet=player.wet20=!kit13?.float&&!places?.kind&&!deck&&!frozen36(player.pos.x,player.pos.z)&&depth>.025&&player.pos.y<waterY+.1;
  const deep=(wet&&depth>.5)||!!places?.surface?.water();
  player.swimming=deep;
  player.stroke=(player.stroke||0)+dt*(2+3*player.speed);
  player.float42=THREE.MathUtils.damp(player.float42||0,deep?1:0,9,dt);
  if (moving && grounded) player.walk += dt * (wet ? 5 : player.sprint ? 13 : 9.5);
  player.idle = moving || player.swing > 0 ? 0 : (player.idle || 0) + dt;
  const sw = Math.sin(player.walk) * 0.75 * player.speed, air = grounded ? 0 : 1;
  const bob = grounded ? Math.abs(Math.cos(player.walk)) * 0.05 * player.speed : 0;
  const breathe = Math.sin(performance.now() / 700) * 0.012 * (1 - player.speed);
  player.obj.position.set(player.pos.x, player.visY + bob*(1-player.float42) - player.float42*(.76-.17*player.speed-.033*Math.sin(player.stroke*2)), player.pos.z);
  player.obj.rotation.y = player.face + (player.idle > 5 ? Math.sin(player.idle * 0.7) * 0.35 * Math.min(1, (player.idle - 5) / 2) : 0);
  if (player.legL) {
    player.legL.rotation.z = sw * (1 - air) + air * 0.5; player.legR.rotation.z = -sw * (1 - air) - air * 0.2;
    player.armL.rotation.z = -sw * 0.8 + air * -0.9; player.armL.rotation.x = air * 0.4 + breathe * 2;
    player.swing = Math.max(0, player.swing - dt * 3.2);
    const chop = player.swing > 0 ? Math.sin((1 - player.swing) * Math.PI) * 2.2 : 0;
    player.armR.rotation.z = sw * 0.8 + air * -0.9 + chop; player.armR.rotation.x = -air * 0.4 - breathe * 2;
    player.body.rotation.z = -player.speed * 0.08 + chop * 0.06; player.body.position.y = player.hipHeight + breathe;
    if (deep) { const st=player.stroke,v=player.speed;
      player.armL.rotation.z=.92+Math.sin(st)*(.38+v);
      player.armR.rotation.z=.92-Math.sin(st)*(.38+v);
      player.armL.rotation.x=.44+.32*Math.cos(st);player.armR.rotation.x=-.44+.32*Math.cos(st);
      player.legL.rotation.z=.29*Math.sin(2*st)-.38*v;player.legR.rotation.z=-.29*Math.sin(2*st)-.38*v;
      player.body.rotation.z=-.18-.88*v;
      if (Math.random() < dt * 5*player.speed) particles.splash(player.pos.x, player.pos.z, 3, 0.3); }
    // idle: now and then check the wrist display
    if (!wet && player.idle > 8 && (player.idle % 12) < 2) { player.armL.rotation.z = 1.3; player.armL.rotation.x = 0.9; }
  }
  player.legL.rotation.x=player.legL.rotation.y=player.legR.rotation.x=player.legR.rotation.y=0;
  moreAnims(dt, moving, grounded, deep);
  if(!kit13?.skiing)kit13?.pose(dt);
  player.gunIndex153=!player.vehicle&&!kit13?.active&&!player.emote&&!player.swimming&&available(state,equipped13)&&weapons[equipped13]?.pulse?equipped13:0;
  holdPulse(player,player.gunIndex153);
  if(player.rest50){
    const o=player.rest50;
    if(o.shape===10){player.obj.rotation.set(0,o.a,-1.57,'YXZ');player.obj.position.set(o.x-.7*Math.cos(o.a),o.y+o.h+.48,o.z+.7*Math.sin(o.a));player.sleep50=true;}
    else {player.obj.position.y+=o.h;if(!player.emote)doEmote('sit');}
  }else if(player.sleep50){player.sleep50=false;player.obj.rotation.z=0;}
  if (player.emote) player.obj.position.y += emotes.apply(player, dt, clock.elapsedTime);
  // blend every joint towards its new pose, so switching between walk, run, jump and idle never snaps
  for (const k of ['legL', 'legR', 'armL', 'armR', 'body']) { const o = player[k]; if (!o) continue; const pr = player['_' + k] || (player['_' + k] = o.rotation.clone()), f = Math.min(1, dt * 16);
    pr.x += (o.rotation.x - pr.x) * f; pr.y += (o.rotation.y - pr.y) * f; pr.z += (o.rotation.z - pr.z) * f; o.rotation.set(pr.x, pr.y, pr.z); }
  if(player.swing>0&&player.strike&&pfx){
    const tool=pfx.tools[pfx.tool];
    if(tool){
      const s=player.strike;
      const target=player.armR.worldToLocal(new THREE.Vector3(s.x,s.y,s.z));
      const delta=target.sub(tool.position);
      const swing=Math.sin((1-player.swing)*Math.PI);
      tool.quaternion.identity().slerp(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1,0,0),delta.clone().normalize()),swing);
      tool.scale.x=1+Math.max(0,Math.min(1.7,delta.length()/.52-1))*swing;
    }
  }else if(pfx&&player.strike){for(const tool of Object.values(pfx.tools)){tool.scale.x=1;tool.quaternion.identity();}player.strike=null;}
  if(player.vehicle){
    player.legL.rotation.z=player.legR.rotation.z=1.3;
    player.armL.rotation.z=player.armR.rotation.z=1+.35*Math.sin(clock.elapsedTime*6);
    player.body.rotation.z=.12;
  }
  // footsteps on each half stride
  if(grounded&&!kit13?.active&&!wet&&!player.vehicle&&!places.kind&&!player.emote&&!player.rest50){
    const p=player.pos,dx=Math.cos(player.face)*.21,dz=-Math.sin(player.face)*.21;
    const foot=(leg,sign)=>{
      const x=p.x+dx*sign,z=p.z+dz*sign;
      const y=Math.max(world.surface(x,z,p.y),floor50(state.journey.world50,x,z,p.y));
      leg.scale.y=THREE.MathUtils.damp(leg.scale.y,1-THREE.MathUtils.clamp((y-p.y)*.84,-.13,.28),14,dt);
    };
    foot(player.legL,1);foot(player.legR,-1);
  }else if(player.legL)player.legL.scale.y=player.legR.scale.y=1;
  if(kit13?.skiing)kit13.pose(dt);
  const stepIdx = Math.floor(player.walk / Math.PI);
  if (moving && grounded && !kit13?.active && !deep && stepIdx !== player.lastStep) {
    if(!coop.isGuest&&state.journey.world50?.six){const c=civ(state);c.dirt=Math.min(1,(c.dirt||0)+(sky.rain>.2?.015:.002));} player.lastStep = stepIdx; sound.step(player.pos.x, player.pos.y, player.pos.z, wet);
    const hh = height(player.pos.x, player.pos.z); if (player.sprint) particles.dust(player.pos.x, player.pos.y, player.pos.z, 2); if (!places?.kind && (!wet && hh < 0.4 || (sky.rain>.35&&hh<2) || player.pos.z< -61 || seasonInfo.winter > 0.5)) pfx?.footprint(player.pos.x, hh, player.pos.z, player.face, stepIdx % 2);
    if (wet) particles.splash(player.pos.x, player.pos.z, 5, 0.4); }
  if(kit13?.skiing&&grounded)player.wasAir=false;
  if (grounded && player.vy === 0 && player.wasAir) { player.wasAir = false; sound.step(player.pos.x, player.pos.y, player.pos.z, wet); particles.dust(player.pos.x, player.pos.y, player.pos.z, 5); }
  if (!grounded) player.wasAir = true;
  // headlamp at night
  const first=(cam.dist===0||(!places?.kind&&player.pos.y<roof193(player.pos.x,player.pos.z)-2)||!places?.kind&&cellAt(state.journey,player.pos)?.top>player.pos.y+1.4)&&!photo&&!camOverride;
  player.first70=first;
  player.clock120=sky.hour;player.food120=satiety;
  showGloves(first&&!player.passenger&&(!player.vehicle||player.vehicle==='rover'),player,dt,cam.pitch,state.journey.world50?.six);
  if(kit13?.skiing&&!rdrag&&!photo){
    const turn=player.face-Math.PI/2-cam.yaw;
    cam.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*(first?1:1-Math.exp(-dt*4));
  }else if(first)player.face=cam.yaw+Math.PI/2;
  const fwd = new THREE.Vector3(Math.cos(player.face), 0, -Math.sin(player.face));
  headlamp.position.set(player.pos.x, player.pos.y + 1.6, player.pos.z).addScaledVector(fwd, 0.25);
  headlamp.target.position.copy(headlamp.position).addScaledVector(fwd, 6).add(new THREE.Vector3(0, -1.4, 0));
  headlamp.intensity = places?.kind==='cave'||state.journey.deep16?.addons.lampe16&&cellAt(state.journey,player.pos)?38:(1 - sky.day) * 30;
  // camera
  // the camera height follows smoothly, faster when you fall far (cliff jumps), instead of snapping back and forth
  { const dy = player.pos.y - (player.camY ?? player.pos.y); player.camY = player.camY === undefined || Math.abs(dy) > 40 ? player.pos.y : player.camY + dy * Math.min(1, dt * (Math.abs(dy) > 1.5 ? 9 : kit13?.active ? 7 : 5)); }
  const tgt = photo ? photoTgt.clone() : new THREE.Vector3(player.pos.x, player.camY + 1.3, player.pos.z);
  const off = new THREE.Vector3(Math.sin(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), Math.cos(cam.yaw) * Math.cos(cam.pitch)).multiplyScalar(first?1:places?.kind === 'cave' ? Math.min(cam.dist||4, 4) : cam.dist||6);
  const want = tgt.clone().add(off);
  want.y = places?.kind ? Math.max(want.y, places.ground(want.x, want.z) + 0.6) : Math.max(want.y, height(want.x, want.z) + 0.6, 0.6);
  if((places?.surface?.descending||camera.position.distanceToSquared(want)>35*35)&&!photo)camera.position.copy(want);
  else camera.position.lerp(want, (-Math.expm1(-dt * 10)));
  if(!photo && !places?.surface && tgt.x>45 && Math.abs(tgt.z)<62){
    // Clip the whole sight line, also when walking out around a bend.
    const delta=camera.position.clone().sub(tgt), steps=Math.ceil(delta.length()/.16);
    for(let i=1;i<=steps;i++){
      const x=tgt.x+delta.x*i/steps,z=tgt.z+delta.z*i/steps;
      if(solid(x,z,.19)||journey?.blocked(x,z)||(cell(x,z)===1 && (tgt.y+delta.y*i/steps>roof(x,z)-.55 || tgt.y+delta.y*i/steps<height(x,z)+.35))){
        camera.position.copy(tgt).addScaledVector(delta,(i-1)/steps);break;
      }
    }
  }
  player.obj.visible=!player.loan70&&!first&&(photo||!!camOverride||camera.position.distanceToSquared(tgt)>1.15**2);
  if(!player.obj.visible&&(!player.loan70||first)){
    camera.position.copy(tgt);camera.position.y=first?(player.visY??player.pos.y)+1.59-(player.float42||0)*(.72-.03*Math.sin((player.stroke||0)*2)):player.camY+1.54;
    headlamp.target.position.copy(camera.position).addScaledVector(off,-6);
    camera.lookAt(tgt.copy(camera.position).addScaledVector(off,-1));
  }else {
    if(!photo&&!places?.kind&&cam.pitch<.26)tgt.y+=Math.min(2.35,cam.dist*(.26-cam.pitch)*.94);
    camera.lookAt(tgt);
  }
  if (camOverride) camOverride(camera); else places?.surface?.camera(camera);
  if (world) updateCameraFade();
  sound.listener = { x: camera.position.x, y: camera.position.y, z: camera.position.z, rx: Math.cos(cam.yaw), rz: -Math.sin(cam.yaw) };
}

// ------------------------------------------------------------------ inventory & UI
function book30(initial){
 if(!running||$('factoryBook').open||document.querySelector('dialog[open]'))return;
 for(const k of Object.keys(keys))keys[k]=false;
 openBook({world,state,coop,pouch:()=>coop.isGuest?guestBag:bags.get(coop.id),known:unlocked,act,villagers,guest:coop.isGuest,save:()=>{dirty=true;queueSave();},initial});
}
function projectAction(a){
 if(coop.isGuest||places.kind||player.vehicle)return 'Steige aus und gehe auf die Heimatinsel.';
 let msg;
 if(a.op==='row'){
   msg=layRow(state,world,player.pos,a.type,a.dir,a.n,unlocked(),b=>hostEv({a:'place',t:b.type,x:b.x,z:b.z,r:b.rot,id:b.id}));
 }else if(['kanal','damm','stollen'].includes(a.op)){
   const r=digRoute(state,world,player.pos,a.op,a.dir,a.n);
   if(r.error)return r.error;
   terraform(r.pts,v10,nature);world.rebuildReservoirs();state.digDirty=true;hostEv({a:'land34',pts:r.pts});msg='Gelände umgebaut.';
 }else if(['found','buy','sell','hire','dismiss','deposit','withdraw','route'].includes(a.op)){
   msg=company(state,player.pos,a.op,a.name);v10.renderMoney();
 }else if(a.op==='probe')msg=sendProbe(state);
 else msg=configureSite(state,world,player.pos,a.op,a.value);
 dirty=true;renderInv();queueSave();sendInv(true);return msg;
}
const navigator35=compass();
const radius194=Number(localStorage.getItem('vszs-radius194'));
const tools194={radius:[40,75,112].includes(radius194)?radius194:112,mode:''};
const fx194=fieldEffects(scene,tools194);
const field194={journey:()=>state.journey,sky,pin:a=>act({...a,a:'pin194'}),open:openField194};
function openEarth202(){
 if(!running||places.kind)return toast('Auf der Erdoberfläche öffnen.');
 for(const k in keys)keys[k]=false;
 overview202({s:state,coop,act,bag:coop.isGuest?guestBag:bags.get(coop.id),
  open:k=>$(k).click(),lab:open50,photo:()=>{fx194.view('');setPhoto(true)},
  adaptive:{active:settings.adaptive,toggle:()=>{settings.adaptive=!settings.adaptive;applySettings();toast('Grafikautomatik '+(settings.adaptive?'an':'aus'))}}});
}
function seat202(driver,type){
 const ids=[];
 for(const [id,peer] of coop.peers)if(peer.pos?.driver202===driver)ids.push(id);
 return newSeat(type,ids,coop.id);
}
function openField194(){
 if(!running||places?.kind)return;
 fieldPanel194({...field194,s:state,p:player.pos,tools:tools194,nav:navigator35,host:!coop.isGuest,atlas:openAtlas100,build:()=>$('alpine15').click(),view:fx194.view,toast});
}
function openAtlas100(){
 if(!running||photo||mode||document.querySelector('dialog[open]'))return;
 if(places.surface)return places.surface.panel();
 if(places.kind)return toast('Die Weltkarte ist auf der Erdoberfläche verfügbar.');
 for(const k in keys)keys[k]=false;
 atlas100(world,player,state.journey.world50?.items||[],CAPSULE,navigator35,minimap?.destination,friendList,field194);
}
$('minimap').onclick=openAtlas100;
$('minimap').title='Weltkarte öffnen (Umschalt + N)';
function openProjects(initial=0){
 if(!running||document.getElementById('projects34'))return;
 for(const k in keys)keys[k]=false;
 projects(state,world,player,coop.isGuest,projectAction,{
   known:unlocked,initial,
   guide:t=>{navigator35.go(t);makePing(t.x,t.z,t.name,'#7cecd1');},
   share:coop.active?t=>{makePing(t.x,t.z,settings.name,'#ffd23a');coop.send('ping',{x:t.x,z:t.z,name:settings.name});}:null
 });
}
$('open37').onclick=()=>{
 if(!running||places?.kind||player.vehicle)return toast('Gehe zu Fuss auf die Heimatinsel.');
 for(const k in keys)keys[k]=false;
 cityUI(state,world,player.pos,a=>{
   const d=district(state);
   if(a.op==='world50')return open50();
   if(a.op==='guide'){
     const b=d.sites.find(o=>o.id===a.id);if(!b)return;
     const i=b.code.indexOf('D'),t={x:b.x+i%11+.5,z:b.z+Math.floor(i/11)+.5,name:b.name};
     navigator35.go(t);makePing(t.x,t.z,t.name,'#7cecd1');return;
   }
   if(coop.isGuest){
     if(a.op==='phone'){const info='Stadtverwaltung durch die Spielleitung.';if(a.cmd==='inspect')toast(info);return info;}
     if(![...coop.peers.values()].some(t=>t.host&&t.name==='Stadtserver'))return 'Die Spielleitung genehmigt Bau und Verträge.';
     act({a:'district37',request:a});return 'Auftrag beim Stadtserver. Öffne den Reiter erneut.';
   }
   if(a.op==='build'&&a.site.id&&a.site.floors){
     const t=atCity(world,player.pos.x,player.pos.z);
     if(t?.site.id===a.site.id&&storey(t.site,player.pos.y)===(a.site.level||0)&&!'FD'.includes(a.site.code[Math.floor(player.pos.x)-a.site.x+11*(Math.floor(player.pos.z)-a.site.z)]))return 'Du stehst im Bauweg.';
   }
   if(a.cmd==='road42'){
     const x=Math.floor(player.pos.x),z=Math.floor(player.pos.z);
     if(world.at(x,z)?.type==='strasse')a.road=x+','+z;
     world.routeTimer=0;
   }
   const msg=a.op==='phone'?manageTown(state,world,a):a.op==='build'?buildSite(state,world,player.pos,a.site):contract(state,a.op,a.id,a.i);
   if(a.cmd==='inspect')toast(msg);
   syncPeople(d);indexSites(world,d);world.districtDirty=true;v10.renderMoney();renderInv();dirty=true;queueSave();sendInv(true);return msg;
 },openGarage37);
};
function openDesk162(b){
 for(const k in keys)keys[k]=false;
 panel162(b,{s:state,w:world,p:player,sky,act,garage:v=>openGarage37(v),map:openAtlas100,sit:()=>{
  player.pos.set(b.x+.5,b.y+.45,b.z+.5);player.rest50={shape:8,h:.46};doEmote('sit');
 }});
}
import {trailer as wagon19} from './scenery36.js';
import {raw19,detailed19} from './journey.js';
import {travelRig} from './travel13.js';
import {liftModel19,liftKey19} from './alpine15.js';
import {install19} from './parts19.js';
import {studio19} from './studio19.js';
import './studio19.css';
const kits19=['','Ski','Schlitten','Schneeschuhe','Paddelboot'];
function choices19(p){
 const dist=o=>Math.hypot(p.x-o.x,p.z-o.z);
 const result=[];
 const bays=world.buildings.filter(o=>o.type==='hangar162'&&!o.broken&&dist({x:o.x+3,z:o.z+3})<6.5);
 for(const b of world.buildings){
  if(!supported.includes(b.type))continue;
  const d=dist({x:b.x+.5,z:b.z+.5});
  if(d>=4&&!bays.some(o=>Math.hypot(o.x+2.5-b.x,o.z+2.5-b.z)<=16))continue;
  const design=state.journey.designs?.[b.id]||'';
  if(b.type==='rover'&&state.journey.trailers?.[b.id])result.push({key:'wagon'+b.id,d,name:'Anhänger',make:()=>wagon19({},null,true)});
  result.push({key:String(b.id),b,d,design,name:b.def.name,make:()=>raw19(b.type,design)});
 }
 for(const r of state.journey.lifts||[]){
  const d=Math.min(dist(r.a),dist(r.b));if(d>=4)continue;
  result.push({key:liftKey19(r),d,lift:true,name:r.a.k==='chair180'?'Sessellift':r.a.k==='rack180'?'Zahnradbahn':'Gondel',make:()=>liftModel19(r.a.k)});
 }
 result.sort((a,b)=>a.d-b.d);
 for(let i=1;i<=4;i++)result.push({key:'gear'+i,name:kits19[i],make:()=>{
  const rig=travelRig();
  if(i===1)for(let k=0;k<2;k++){rig.runners[k].position.z=k?.19:-.19;rig.poles[k].position.set(.25,1.2,k?.42:-.42)}
  return rig.kits[i];
 }});
 return result;
}
function openGarage37(target){
 if(player.vehicle||places?.kind)return toast('Zum Umbauen im Freien aussteigen.');
 for(const k in keys)keys[k]=false;
 const list=choices19(player.pos);
 const show=v=>{
  const base=state.journey.details19?.[v.key]||'';
  studio19({model:v.make(),state,base,name:v.name,back:()=>openGarage37(),
   classic:v.b?()=>garage(v.b,state,act):null,
   save:code=>act({a:'parts19',key:v.key,base,code,design:v.design})});
 };
 const near=list.find(v=>v.b&&v.b===target);
 if(near)return show(near);
 const menu=document.createElement('dialog');menu.id='garage';menu.className='choose19';
 menu.innerHTML='<h2>Fahrzeugwerkstatt</h2><p>Stell dich neben dein Fahrzeug oder an eine Bergstation. Im Hangar erreichst du auch Fahrzeuge im Umkreis von 16 m.</p>';
 for(const v of list){
  if(v.key==='gear1')menu.insertAdjacentHTML('beforeend','<h3>Reiseausrüstung</h3><p>Diese Designs gelten für alle in dieser Welt.</p>');
  const btn=document.createElement('button');btn.textContent=v.name+(v.d!=null?' · '+v.d.toFixed(1)+' m':'')+'  ›';
  btn.onclick=()=>{menu.close();show(v)};menu.append(btn);
 }
 const close=document.createElement('button');close.textContent='Schliessen';close.onclick=()=>menu.close();menu.append(close);
 menu.onclose=()=>menu.remove();menu.onkeydown=e=>e.stopPropagation();document.body.append(menu);menu.showModal();
}
function parked19(b){
 const code=state.journey.details19?.[b.id],design=state.journey.designs?.[b.id];
 if(b.obj.userData.parts19===code&&b.obj.userData.design19===design)return;
 const old=b.obj.getObjectByName('parked');if(!old)return;
 const next=code||design?detailed19(b.type,design,code):carModel(b.type);
 next.name='parked';next.position.copy(old.position);next.visible=old.visible;next.scale.setScalar(.36);
 old.parent.add(next);old.removeFromParent();
 b.obj.userData.parts19=code;b.obj.userData.design19=design;
}
$('life36open').onclick=()=>{
 if(!running||document.getElementById('life36'))return;
 for(const k in keys)keys[k]=false;
 openLab(state,world,player,coop,a=>{
   if(a.op==='view'){
     const b=world.byId(a.i);
     if(!b||b.broken||b.paused||b.flooded||!world.hasElec(b)||places.kind||Math.hypot(player.pos.x-b.x,player.pos.z-b.z)>35)return 'Strom und höchstens 35 m Entfernung erforderlich.';
     watch36={b,until:performance.now()+8000};toast('Wachkamera · 8 Sekunden · Bewegen zum Beenden');return '';
   }
   if(coop.isGuest||places.kind||player.vehicle)return 'Die Spielleitung verwaltet die Heimatinsel zu Fuss.';
   let result;
   if(a.op==='right'){
     const c=state.journey.company,key=plot(player.pos);
     if(!c?.lots[key])return 'Kein eigenes Grundstück.';
     (c.rights??={})[key]=a.who;result='Baurechte aktualisiert.';
   }else result=manage(state,world,player,a);
   v10.renderMoney();dirty=true;renderInv();queueSave();sendInv(true);return result;
 },()=>coop.isGuest?remote36:market36.packet(),act);
};
$('projectOpen').onclick=()=>openProjects();
let orbitalView=null;
function enterOrbit(o){
 if(orbitalView)return;
 if(mode)setMode(null);
 for(const k in keys)keys[k]=false;
 orbitalView=visit80(state,o,()=>{dirty=true;queueSave();renderInv();sendInv(true);},()=>{orbitalView=null;for(const k in keys)keys[k]=false;});
}
function openLaptop100(){
 if(!running||places?.kind||player.vehicle)return toast('Zu Fuss auf der Heimatinsel öffnen.');
 if(coop.isGuest)return toast('Die Spielleitung verwaltet den Laptop.');
 for(const k in keys)keys[k]=false;
 district(state);
 laptop100(state,world,player,()=>{dirty=true;renderInv();v10.renderMoney();queueSave();sendInv(true);},
   page=>open50(page),b=>{watch36={b,rig:true,until:performance.now()+10000};toast('Kamera · Bewegen zum Beenden');});
}
function open50(space=false){
 if(!running||places?.kind||player.vehicle)return toast('Zu Fuss auf der Heimatinsel öffnen.');
 if(coop.isGuest)return toast('Die Spielleitung verwaltet das Weltlabor.');
 for(const k in keys)keys[k]=false;
 district(state);
 atelier(state,world,player,v24,()=>{dirty=true;renderInv();v10.renderMoney();queueSave();sendInv(true);},openStudio,openGarage37,b=>{watch36={b,rig:true,until:performance.now()+8000};toast('Roboterkamera · Bewegen zum Beenden');},()=>{
   const result=cellar70(state,world,player);
   if(result.error)return result.error;
   terraform(result.pts,v10,nature);world.rebuildReservoirs();state.digDirty=true;
   hostEv({a:'land34',pts:result.pts});return 'Keller gebaut · E an der Leiter zum Hochsteigen.';
 },enterOrbit,space);
}
function openStudio(b){
 if(!running)return;
 for(const k in keys)keys[k]=false;
 studio({state,b,guest:coop.isGuest,commit:()=>{dirty=true;renderInv();queueSave();sendInv(true);},
   build:()=>{if(unlocked().includes('montage33')){setMode(null);setMode('build','montage33');}
   else{toast('Erforsche zuerst Strom bei LUMA.');toggleLuma(true);}}});
}
$('studioOpen').onclick=()=>openStudio();
function lessons(station){
 if(!running)return;
 for(const k in keys)keys[k]=false;
 academy({state,world,player,steps:STEPS,known:unlocked,act,book:book30,guest:coop.isGuest,
   place:places?.kind,planet:state.planet,colonize:k=>{v10.colonize(k);renderInv();},
   plan:id=>{
     if(unlocked().includes(id)){setMode(null);setMode('build',id);}
     else{$('researchSearch').value=BUILDINGS[id].name;$('researchFilter').value='all';toggleLuma(true);}
   }
 },station);
}
$('academyOpen').onclick=()=>lessons();
$('book30').onclick=()=>book30();
$('inv').onclick=e=>{const k=e.target.closest('[data-ware]')?.dataset.ware;if(k)book30(k);};
let pack100,quick100;
function renderInv(bumpKey) {
  $('inv').innerHTML = Object.entries(ITEMS).filter(([k]) => state.inv[k] > 0).map(([k,it]) => `<div class="chip${k === bumpKey ? ' bump' : ''}" data-ware="${k}" title="${it.name} · Rezept"><span class="ic">${ITEM_ICONS[k] || '◆'}</span><div><small>${it.name}</small>${state.inv[k]}</div></div>`).join('') || '<span class="emptyInv">Inventar leer</span>';
  if (mode) renderBar();
  order100();pack100?.update();
  $('coop').style.top = ($('inv').offsetHeight + 24) + 'px';
}
// co-op roles: Baumeister builds 20 % cheaper, Forscher researches 25 % cheaper, Sammler finds extra items
const JOBS = { '': 'Keine Rolle', sammler: 'Sammler', baumeister: 'Baumeister', forscher: 'Forscher' };
const jobOf = from => from ? (coop.peers.get(from)?.job || '') : (coop.active ? coop.job : '');
function costFor(cost, kind, job) { const f = (kind === 'build' && job === 'baumeister' ? 0.8 : kind === 'research' && job === 'forscher' ? 0.75 : 1) * (kind === 'research' && world?.buildings.some(b => b.type === 'schule') ? 0.9 : 1);
  if (f === 1) return cost; const o = {}; for (const [k, v] of Object.entries(cost)) o[k] = Math.max(1, Math.ceil(v * f)); return o; }
const canAfford = c => state.creative || Object.entries(c).every(([k, v]) => state.inv[k] >= v);
const pay = c => { if (state.creative) return; for (const [k, v] of Object.entries(c)) state.inv[k] -= v; renderInv(); };
const costText = c => Object.entries(c).map(([k, v]) => `${v} ${ITEMS[k].name}`).join(', ');
function give(k, n = 1, count = true) { state.inv[k] += n; if (count) stats.log(k, n); if (count && state.stats[k] !== undefined) state.stats[k] += n; renderInv(k); dirty = true; }

function toast(msg, bad = false) {
  const d = document.createElement('div'); d.textContent = msg; if (bad) d.className = 'bad';
  $('toast').appendChild(d); setTimeout(() => d.remove(),msg.length>60?6500:2600);
  while ($('toast').children.length > 3) $('toast').firstChild.remove();
}

const NONE20={wasser:'Kein Fluss oder See in der Nähe. Nimm ein Windrad oder einen Taufänger.',baum:'Keine Bäume in der Nähe. Treibholz liegt oft in der Umgebung des Starts.'};
const has20=t=>world.buildings.some(b=>b.type===t);
// k: resource shown with arrow and distance, b: building opened in the LUMA guide. Numbers are saved, so only append.
const STEPS = [
  { t: 'Sammle Holz', k:'baum', none:NONE20.baum, p: 'Folge dem Pfeil zum nächsten Baum oder Treibholz und drücke E. Sammle 8 Holz.', v: () => state.stats.holz / 8 },
  { t: 'Sammle Stein', k:'fels', p: 'Graue Felsen liefern Stein. Folge dem Pfeil und sammle 6 Stein.', v: () => state.stats.stein / 6 },
  { t: 'Erfinde den Kohlemeiler', p: 'Drücke Tab, um LUMA zu öffnen, und erforsche den Kohlemeiler.', b:'meiler', v: () => +state.researched.includes('meiler') },
  { t: 'Mach Holzkohle', b:'meiler', p: 'Drücke B, wähle den Kohlemeiler und stell ihn auf. Geh hin und drücke E, um Holz hineinzulegen.', v: () => Math.max(state.stats.made_kohle, state.inv.kohle > 0 || world.buildings.some(b => b.type === 'meiler' && b.out.length) ? 1 : 0) },
  { t: 'Erfinde Holzrutsche und Kiste', b:'rutsche', p: 'LUMA zeigt dir, wie die Schwerkraft Dinge transportiert.', v: () => +state.researched.includes('rutsche') },
  { t: 'Deine erste Automatisierung', b:'holzfaeller', p: 'Erforsche einen Posten: Holzfäller neben Bäume, Steinbruch neben Felsen. Leg eine Rutsche von seinem Ausgang zu einer Kiste. 5 Items automatisch liefern.', v: () => state.stats.auto / 5 },
  { t: 'Schmelze Kupfer', k:'erz', p: 'Erforsche den Lehmofen. Er braucht Kupfererz (der Pfeil zeigt zum nächsten) und Holzkohle.', v: () => Math.max(state.stats.made_kupfer, state.inv.kupfer > 0 ? 1 : 0) },
  { t: 'Wasser- oder Windkraft', k:'wasser', none:NONE20.wasser, p: 'Erforsche Erzmine und Wasserrad. Stell das Wasserrad an einen Fluss oder See. Ohne Wasser in der Nähe baust du ein Windrad. Beide treiben Lederbänder an.', v: () => +world.buildings.some(b => ['wasserrad','windrad','damm'].includes(b.type)) },
  { t: `${GOAL_COPPER} Kupfer in Kisten`, b:'kiste', p: 'Baue eine Fabrik, die Kupfer ganz allein herstellt und in Kisten liefert.', v: () => state.stats.kisteKupfer / GOAL_COPPER },
  { t: 'Gründe ein Dorf', b:'steinhuette', p: 'Erforsche „Dorf“ bei LUMA und baue eine Steinhütte. Zwei Überlebende ziehen ein und helfen an Maschinen.', v: () => +has20('steinhuette') },
  { t: 'Nahrung für alle', b:'feld', p: 'Baue ein Weizenfeld oder am Wasser eine Fischerei. Sammle 10 Nahrung, damit niemand hungert.', v: () => state.stats.nahrung / 10 },
  { t: 'Glas aus Sand', k:'sand', p: 'Erforsche Glas. Ein Glasofen macht aus Sand und Holzkohle Glas. Der Pfeil zeigt zum nächsten Sandhaufen.', v: () => (state.stats.made_glas || 0) / 1 },
  { t: 'Finde Zinn', k:'zinn', p: 'Erforsche die Zinnmine. Zinnerz ist blau-grau. Folge dem Pfeil und sammle 5.', v: () => state.stats.zinn / 5 },
  { t: 'Bronze giessen', b:'bronzeofen', p: 'Erforsche Bronze. Die Bronzegiesserei mischt 3 Kupfer mit 1 Zinn.', v: () => (state.stats.made_bronze || 0) / 1 },
  { t: 'Repariere die Kapsel', p: 'Über Unterwegs dein Lager aufstellen. Bring dann 20 Bronze, 15 Glas und 20 Kupfer zur Kapsel und drücke E.', v: () => state.capsuleFixed ? 1 : Object.entries(CAPSULE_NEED).reduce((a, [k, v]) => a + state.capsule[k] / v, 0) / 3 },
  { t: 'Baue die Sternwarte', b:'sternwarte', p: 'Erforsche die Sternwarte und baue sie. Schau nachts durch das Teleskop.', v: () => +has20('sternwarte') },
  { t: 'Zurück zu den Sternen', b:'rakete', p: 'Erforsche die Rakete, baue sie und starte sie mit E.', v: () => +state.launched },
  { t: 'Eisen schmelzen', k:'magnetit', p: 'Erforsche Eisen. Eisenerz ist rotbraun, der Pfeil zeigt zum nächsten. Die Eisenhütte macht aus 2 Eisenerz und 2 Holzkohle 1 Eisen.', v: () => (state.stats.made_eisen || 0) / 1 },
  { t: 'Dampfkraft', b:'dampfmaschine', p: 'Erforsche die Dampfmaschine und füttere sie mit Holzkohle. Maschinen in der Nähe laufen 50 % schneller.', v: () => +world.buildings.some(b => b.type === 'dampfmaschine' && b.working) },
  { t: 'Greifarm', b:'greifarm', p: 'Baue einen Greifarm: Er nimmt Items aus einer Kiste oder Maschine hinter sich und legt sie vorne ab.', v: () => +world.buildings.some(b => b.type === 'greifarm' && b.working) },
  { t: 'Finde Trinkwasser', k:'wasser', none:'Kein Süsswasser in der Nähe. Erforsche „Speer und Grillstelle“ und baue einen Taufänger.', p: 'Geh an einen Fluss oder See und drücke H. Deine Feldflasche füllt sich mit. Wo Schnee liegt, kannst du auch Schnee essen.', v: () => settings.climate===false||state.creative ? 1 : +!!state.surv?.drunk },
  { t: 'Zieh dich passend an', p: 'Klick unten auf das Thermometer. Nähe dir ein Kleidungsstück, das zum Klima passt. Fell bekommst du auf der Jagd.', v: () => settings.climate===false||state.creative ? 1 : +((state.surv?.own.length||0)>1) },
  { t: 'Öffne deinen Reisepass', p: 'LUMA · Menü → Unterwegs → Reisepass. An bekannten Orten der Erde steht ein gelber Stempelkasten.', v: () => +!!state.passSeen },
  { t: 'Grabe 10 Meter tief', p: 'Drücke K für die Schaufel. In der Tiefe liegen Eisen, Gold und Kristalle. Vorsicht vor Höhlenkrabblern.', v: () => (state.deepest||0) / 10 },
  { t: 'Strom', b:'solarpanel', p: 'Erforsche Strom. Das Gold dafür findest du beim Graben ab 12 Metern Tiefe.', v: () => +state.researched.includes('strom') },
  { t: 'Dein erstes Fahrzeug', b:'velo', p: 'Baue unter Bauen → Fahrzeuge ein Velo, Moto oder Auto. In der Fahrzeugwerkstatt (F3) baust du es um.', v: () => +world.buildings.some(b => b.def.vehicle) },
  { t: 'Baufabrik', b:'baufabrik', p: 'Sie baut Bausätze für jedes Haus und eigene Blöcke nach deinem Entwurf.', v: () => +has20('baufabrik') },
  { t: 'Aus Rohstoff wird Bauteil', b:'saegewerk', p: 'Baue eine Maschine der Teilefabrik, zum Beispiel Sägewerk, Ziegelei oder Plattenpresse, und lass sie ein Teil herstellen.', v: () => ['balken','ziegel','beton','scheibe','platte','zahnrad','kabel'].some(k=>state.stats['made_'+k]>0||state.inv[k]>0) ? 1 : 0 },
  { t: 'Speer und Grillstelle', b:'grillstelle', p: 'Erforsche „Speer und Grillstelle“. Mit F jagst du, Fleisch macht satt und Fell gibt warme Kleidung.', v: () => +state.researched.includes('jagd') },
  { t: 'Flieg zum Mond', p: 'Nach dem Raketenstart geht die Reise weiter: Wähle im Menü den Mond.', v: () => +(places?.kind==='moon'||!!state.moonbase) },
];
// A step counts once it has been reached at any time, even before the tutorial got there.
// Reaching a later step also completes every earlier one.
let goalView = null, goalViewT = 0;   // browsing the steps with ◀ ▶ (null = current step)
function renderGoal() {
  if (!world) return;
  STEPS.forEach((st, k) => { if (!state.goals.includes(k) && st.v() >= 1) state.goals.push(k); });
  const cur = currentStep(state.goals), pos = goalView ?? cur, i = ORDER[pos], s = STEPS[i], done = state.goals.includes(i), v = done ? 1 : Math.min(1, s.v()), ch = chapterOf(i), c = CHAPTERS[ch];
  $('goalK').innerHTML = `<button class="gnav" data-g="-1" title="Vorheriges Ziel">◀</button> ${c.icon} ${c.name} · ${c.steps.indexOf(i) + 1}/${c.steps.length}${done ? ' · ✓' : pos > cur ? ' · später' : ''} <button class="gnav" data-g="1" title="Nächstes Ziel">▶</button>${goalView !== null ? ' <button class="gnav" data-g="0" title="Zum aktuellen Ziel">⟲</button>' : ''} <button class="gnav" data-g="9" title="Alle Kapitel">📖</button>`;
  $('goalT').textContent = s.t; $('goalP').textContent = s.p; $('goalB').style.width = (v * 100) + '%';
  $('goal').classList.toggle('browsing', goalView !== null);
  if (state.stats.kisteKupfer >= GOAL_COPPER && !state.won) { state.won = true; $('win').classList.remove('hidden'); dirty = true; }
}

$('goal').addEventListener('click', e => { const b = e.target.closest('.gnav'); if (!b) return; e.stopPropagation();
  const d = +b.dataset.g, cur = currentStep(state.goals); if (d === 9) { story20?.open(); return; }
  goalView = d === 0 ? null : Math.max(0, Math.min(ORDER.length - 1, (goalView ?? cur) + d)); if (goalView === cur) goalView = null; goalViewT = 20; renderGoal(); });
// ------------------------------------------------------------------ LUMA
let equipped13=0;
const era13=r=>['','Steinzeit','Bronzezeit','Eisenzeit'][r.epoch||1]||'Technik';
function renderLuma() {
 const q=$('researchSearch').value.trim().toLowerCase(),filter=$('researchFilter').value;
 const known=id=>state.researched.includes(id),costs=c=>Object.entries(c).map(([k,n])=>{
  const have=state.inv[k]||0;
  return `<span class="${!state.creative&&have<n?'miss':''}">${ITEMS[k].name} ${have}/${n}</span>`;
 }).join('');
 const cards=$('cards'),smith=filter==='forge';
 $('smith13').classList.toggle('selected',smith);
 $('researchProgress').textContent=state.researched.length+' / '+RESEARCH.length+' erforscht';
 if(smith){
  cards.innerHTML='<p class="guide13">Jagd und Verteidigung mit F. Prototypen benötigen vier Arbeitsschritte. Die passende Station muss in deiner Welt betriebsbereit sein. Die Gruppe teilt die geschmiedeten Waffen, jeder wählt selbst aus.</p>'+weapons.map((v,i)=>{
   if(!v.name.toLowerCase().includes(q))return '';
   const owned=available(state,i),need=!state.creative&&['jagd',v.tech].find(id=>!known(id));
   if(v.pulse){
    const {step,title,station,cost,reason}=program153(state,world,v);
    const done=owned&&(v.vehicle||equipped13===i);
    return `<article class="card"><small>${owned?'Geprüft':(step+1)+' / 4 · '+BUILDINGS[station].name}</small><h3>${v.name}</h3>
    <p>${v.range} m · ${v.power} Schaden · ${v.cool} s Pause</p>
    ${owned?v.vehicle?'<p>Bauen → Fahrzeuge · E einsteigen · F feuern</p>':'<p>F feuert einen Energieimpuls.</p>':
    '<p>'+v.steps.map(([t],j)=>j<step?'✓ '+t:j===step?'<b>'+t+'</b>':t).join(' › ')+'</p><div class="cost">'+costs(cost)+'</div>'}
    ${need?'<button class="need13" data-need="'+need+'">Zur Forschung · '+RESEARCH_NAMES[need]+'</button>':''}
    <button data-w="${i}" data-step="${step}" ${owned?done?'disabled':'':reason?'disabled':''}>${owned?v.vehicle?'✓ Bauplan bereit':done?'✓ Ausgerüstet':'Ausrüsten':reason||title}</button></article>`;
   }
   const reason=need?'Forschung fehlt':checkForge(state,world,i);
   const station=v.station?BUILDINGS[v.station].name:'Grundausrüstung';
   return `<article class="card"><small>${station}</small><h3>${v.name}</h3><p>${v.range} m Reichweite · ${v.power} Schaden · ${v.cool} s Pause</p>
   ${owned?'':`<div class="cost">${costs(v.cost)}</div>`}
   ${!owned&&need?`<button class="need13" data-need="${need}">Zur Forschung · ${RESEARCH_NAMES[need]}</button>`:''}
   <button data-w="${i}" ${owned?equipped13===i?'disabled':'':reason?'disabled':''}>${owned?equipped13===i?'✓ Ausgerüstet':'Ausrüsten':reason||'Schmieden'}</button></article>`;
  }).join('');
  cards.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{
   const i=+b.dataset.w;
   if(!available(state,i))act({a:'forge13',i,step:+b.dataset.step});
   if(weapons[i].vehicle)return;
   if(available(state,i)){equipped13=i;toast(weapons[i].name+' ausgerüstet · F');renderLuma()}
  });
 }else{
  const rows=RESEARCH.map(r=>{
   const needs=r.needs.filter(n=>!known(n)),cost=costFor(r.cost,'research',jobOf(null));
   const rank=known(r.id)?3:needs.length?2:canAfford(cost)?0:1;
   const benefits=r.unlocks.map(k=>BUILDINGS[k]?.name||k).join(' · ');
   const text=[RESEARCH_NAMES[r.id],benefits,r.luma,era13(r),...Object.keys(cost).map(k=>ITEMS[k].name)].join(' ').toLowerCase();
   return {r,needs,cost,rank,benefits,text};
  }).filter(o=>o.text.includes(q)&&(filter==='all'||filter==='open'&&o.rank<2||['ready','missing','locked','done'][o.rank]===filter)).sort((a,b)=>a.rank-b.rank);
  cards.innerHTML=rows.map(({r,needs,cost,rank,benefits})=>`<article class="card phase${rank}">
   <small>${era13(r)} · ${['Bereit','Material fehlt','Gesperrt','✓ Erforscht'][rank]}</small><h3>${RESEARCH_NAMES[r.id]}</h3>
   <p>${r.unlocks.length>3?benefits.split(' · ').slice(0,3).join(' · ')+' · +'+(r.unlocks.length-3):benefits||r.luma}</p>
   ${rank<2?`<div class="cost">${costs(cost)}</div>`:''}
   <details><summary>Mehr erfahren</summary>${r.unlocks.length>3?`<p>${benefits}</p>`:""}<p>${r.luma}</p><p>${r.fact}</p></details>
   ${rank===2?needs.map(n=>`<button class="need13" data-need="${n}">Zuerst · ${RESEARCH_NAMES[n]}</button>`).join(''):rank<2?`<button data-r="${r.id}" ${rank?'disabled':''}>Erforschen</button>`:''}</article>`).join('')||'<p>Keine passenden Erfindungen.</p>';
  cards.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>act({a:'research',id:b.dataset.r}));
 }
 cards.querySelectorAll('[data-need]').forEach(b=>b.onclick=()=>{
  $('researchSearch').value=RESEARCH_NAMES[b.dataset.need];$('researchFilter').value='all';cards.scrollTop=0;renderLuma();
 });
}
$('smith13').onclick=()=>{$('researchFilter').value=$('researchFilter').value==='forge'?'all':'forge';$('researchSearch').value='';$('cards').scrollTop=0;renderLuma()};
function toggleLuma(show = $('luma').classList.contains('hidden')) {
  $('luma').classList.toggle('hidden', !show); if (show) { renderLuma(); setMode(null); }
}

// ------------------------------------------------------------------ build mode
let mode = null, sel = null, rot = 0, ghost = null, hover = null, dragging = false, lastDrag = null;
let category=0,readyOnly=false;
let favorites=new Set();
try{favorites=new Set(JSON.parse(localStorage.getItem('vszs-favorites')||'[]').filter(k=>Object.hasOwn(BUILDINGS,k)));}catch{}
const price=t=>hasKit(t)?{}:costFor(BUILDINGS[t].cost,'build',jobOf(null));
const search=$('buildSearch');
function groupTools(){
 return catalog(category,search.value,favorites,new Set(unlocked()),t=>canAfford(price(t)),readyOnly);
}
function pickGroup(i){
 category=i;search.value='';$('tools').scrollLeft=0;
 chooseFirst();
}
function chooseFirst(){
 const first=groupTools().find(t=>unlocked().includes(t));
 setMode('build',first||null);
}
function nextGroup(){pickGroup((category+1)%BUILD_GROUPS.length);}
function openMine16(){
 if(!running||places?.kind||document.querySelector('dialog[open]'))return;
 for(const k in keys)keys[k]=false;
 setMode(null);v10?.setTool(0);
 mineMenu(state,player.pos,act);
}
function mineAct16(q,from){
 const p=from?coop.peers.get(from)?.pos:player.pos;
 if(!p||p.env||!Number.isFinite(p.x+p.z))return;
 const d=deep(state),{op,v}=q;
 function run(){
  if(op==='found')return company(state,p,'found','Terra Minerals');
  if(op==='shaft'){
   if(height(p.x,p.z)<.1||freshwater(p.x,p.z))return 'Wähle trockenen Boden.';
   return shaft(state,p);
  }
  if(op==='install'&&typeof v==='string'&&Object.hasOwn(loads,v)){
   if(d.addons[v]>=loads[v])return 'Bereits vollständig installiert.';
   if(!take(state,v))return ITEMS[v].name+' fehlt. Baue '+BUILDINGS['werk_'+v].name+'.';
   d.addons[v]=(d.addons[v]||0)+1;return ITEMS[v].name+' installiert.';
  }
  if(op==='port'){
   if(d.port)return 'Hafen bereits gebaut.';
   const water=Array.from({length:16},(_,i)=>[p.x+Math.cos(i*.393)*5,p.z+Math.sin(i*.393)*5]).find(([x,z])=>freshwater(x,z)||height(x,z)<0);
   if(!water)return 'Stelle dich ans Ufer.';
   if(!take(state,'container16'))return 'Ein Frachtcontainer fehlt.';
   d.port={x:p.x,z:p.z,to:water};return 'Hafen eröffnet.';
  }
  if(op==='energy'||op==='fertile'){
   if(!take(state,op==='energy'?'strom16':'duenger16'))return 'Material fehlt.';
   d[op]=Math.max(d.clock,d[op]||0)+180;return 'Drei Minuten aktiviert.';
  }
  if(['share','sellShare','order','ship','accept','cancel'].includes(op))return commerce16(state,op,q,from||'host',sale16);
  if(op==='unload')return unload(state);
  return moveMine(state,op,v);
 }
 d.message=run();v10?.renderMoney();saveAlps();
}
$('mines16').onclick=openMine16;
function saveAlps(){
 dirty=true;renderInv();queueSave();sendInv(true);
}
function dig15(){
 if(coop.isGuest){act({a:'wall16'});return}
 cut16(player.pos,player.face);
}
function cut16(pos,face,from){
 if(!pos||!Number.isFinite(pos.x+pos.y+pos.z+face)||pos.vehicle||pos.env||!from&&(player.vehicle||player.gondola15||places.kind))return toast('Die Spielleitung gräbt zu Fuss auf der Erde.',true);
 const j=state.journey;
 const r=planDrift(j,pos,face,(x,z)=>v10.canDig(x,z)||world.slabAt(x,z)||world.deckAt(x,z)?'Räume den Tunnelbereich zuerst frei.':null);
 if(r.error)return note(from,r.error,true);
 const mat=soilType(r.c.top,r.c.top-r.c.floor);
 terraform(r.pts,v10,nature);state.digDirty=true;
 (j.drifts??=[]).push(r.c);connectDrifts(j.drifts);
 give(mat,1);
 const ore=extract(state,r.c.x,r.c.z,r.c.top-r.c.floor);
 state.stats.gegraben=(state.stats.gegraben||0)+1;
 hostEv({a:'land34',pts:r.pts});saveAlps();note(from,'2 m gegraben · '+ITEMS[mat].name+(ore?' · +'+ore.amount+' '+ITEMS[ore.k].name:''));
}
$('alpine15').onclick=()=>{
 if(coop.isGuest||player.vehicle||player.gondola15||places.kind)return toast('Die Spielleitung baut zu Fuss auf der Erde.');
 setMode(null);for(const k of Object.keys(keys))keys[k]=false;
 alpineMenu(state,world,player,saveAlps,toast,dig15);
};
function setMode(m,s=null){
 if(m&&places?.kind)return toast('Bauen ist auf der Insel möglich.');
 if(!m){search.value='';readyOnly=false;category=0;search.blur();}
 if(s&&!mode){const i=BUILD_GROUPS.findIndex(g=>g.items.includes(s));if(i>=0)category=i;}
 if(m==='build'&&s&&!groupTools().includes(s))s=null;
 if(m==='build'&&s&&!unlocked().includes(s))s=null;
 if(m==='build'&&!s&&!mode&&unlocked().length===0)category=0;
 $('vitals').classList.toggle('hidden',!!m||!settings.hunger||!running);
 document.body.classList.toggle('building-mode',!!m);
 dragging=false;mode=m;sel=s;grid.visible=!!m;if(m&&player)grid.follow(player.pos.x,player.pos.z,true);
 $('bar').classList.toggle('hidden',!m);$('hint').classList.toggle('hidden',!!m);$('menuBtns').classList.toggle('hidden',!!m);
 if(ghost){scene.remove(ghost);if(ghost.userData.patch)ghost.geometry.dispose();ghost.materialPreview.dispose();ghost=null;}
 if(m==='build'&&s){
   const road=s==='strasse';
   const mat=road?new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.65,depthWrite:false}):
     new THREE.MeshStandardMaterial({color:'#8fd16a',transparent:true,opacity:.55,depthWrite:false});
   ghost=road?new THREE.Mesh(new THREE.BufferGeometry(),mat):models.clone(s);
   if(!road)ghost.scale.setScalar(BUILDINGS[s].scale);
   ghost.materialPreview=mat;
   ghost.traverse(o=>{if(o.isMesh){o.material=ghost.materialPreview;o.castShadow=false;}});
   scene.add(ghost);
 }
 renderBar();
 if(m)$('cats').querySelector('.on')?.scrollIntoView({inline:'nearest',block:'nearest'});
 if(m&&document.activeElement!==search)$('tools').querySelector('.on')?.scrollIntoView({inline:'nearest',block:'nearest'});
}
function renderBar(){
 if(!mode)return;
 const list=groupTools(),known=new Set(unlocked()),remove=mode==='remove';
 if(!remove&&sel&&!list.includes(sel)){chooseFirst();return;}
 $('ready').setAttribute('aria-pressed',readyOnly);
 $('removeBuild').setAttribute('aria-pressed',remove);
 $('searchCount').textContent=remove?'':list.length+' Teile';
 const categories=[{name:'★ Favoriten',items:[...favorites]},...BUILD_GROUPS];
 const cats=$('cats'),tools=$('tools'),x=cats.scrollLeft,y=tools.scrollLeft;
 cats.innerHTML=categories.map((g,i)=>`<button class="cat ${i-1===category&&!remove&&(!search.value||category===-1)?'on':''}" data-group="${i-1}">${g.name}<i>${g.items.filter(t=>known.has(t)).length}</i></button>`).join('');
 cats.scrollLeft=x;
 tools.innerHTML=remove?'<div class="rmhint">Gebäude anklicken, um die Hälfte des Materials zurückzubekommen. Esc beendet den Abriss.</div>':list.map((t,i)=>{
   const d=BUILDINGS[t],locked=!known.has(t),c=price(t),ok=canAfford(c);
   const tech=canDeploy153(t)?RESEARCH_NAMES[unlockTech(t)?.id]:'Waffenschmiede';
   return `<div class="part"><button class="tool ${sel===t?'on':''} ${locked?'locked':ok?'':'poor'}" data-t="${t}" title="${esc(d.desc)}"><em>${i<9&&!locked?i+1:''}</em><span class="bi">${BUILD_ICONS[t]||'⚙'}</span><b>${d.name}</b>${locked?`<span>🔒 ${tech} ↗</span>`:`<span class="cost">${materialCost(c)}</span>`}</button><button class="star" aria-label="${d.name} als Favorit" aria-pressed="${favorites.has(t)}" data-star="${t}">${favorites.has(t)?'★':'☆'}</button></div>`;
 }).join('')||`<div class="rmhint">${category===-1&&!favorites.size?'Markiere Bauteile mit ☆, um sie hier zu sammeln.':readyOnly?'Nichts baubar. Schalte den Filter aus, um fehlendes Material zu sehen.':'Kein Treffer. Suche nach einem anderen Bauteil oder Rohstoff.'}</div>`;
 tools.scrollLeft=y;
 for(const row of [cats,tools])updatePages(row);
 const tip=$('tip');tip.classList.toggle('hidden',!sel||remove);
 if(!sel||remove)return;
 const d=BUILDINGS[sel],c=price(sel),count=Math.min(...Object.entries(c).map(([k,v])=>Math.floor(state.inv[k]/v)));
 tip.innerHTML=`<strong>${d.name} · ${d.size}×${d.size}</strong> <b>${count}× baubar</b> <span>${d.desc}</span><div class="cost">${Object.entries(c).map(([k,v])=>`<span class="${state.inv[k]<v?'miss':''}">${ITEMS[k].name} ${state.inv[k]}/${v}</span>`).join('')}${d.makes?`<span>→ ${ITEMS[d.makes].name}</span>`:''}</div>`;
}
search.onfocus=()=>{for(const k in keys)keys[k]=false;};
search.oninput=()=>{if(category===-1)category=0;$('tools').scrollLeft=0;chooseFirst();};
search.onkeydown=e=>{
 if(e.key==='Escape'){e.preventDefault();search.value='';search.blur();chooseFirst();}
 if(e.key==='Enter'){e.preventDefault();search.blur();$('tools').querySelector('.tool')?.click();}
};
$('bar').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 const {t,group,star,page}=b.dataset;
 if(page){const row=b.parentElement.querySelector('div');row.scrollBy({left:+page*row.clientWidth*.8,behavior:'smooth'});return;}
 if(group!==undefined){pickGroup(+group);$('cats').querySelector('.on')?.scrollIntoView({inline:'nearest',block:'nearest'});}
 if(star){
   if(favorites.has(star))favorites.delete(star);else favorites.add(star);
   try{localStorage.setItem('vszs-favorites',JSON.stringify([...favorites]));}catch{}
   renderBar();
 }
 if(t){
   if(unlocked().includes(t))setMode('build',t);
   else{$('researchSearch').value=BUILDINGS[t].name;$('researchFilter').value=canDeploy153(t)?'all':'forge';toggleLuma(true);}
 }
 if(b.id==='ready'){readyOnly=!readyOnly;chooseFirst();}
 if(b.id==='removeBuild')removeOrBuild();
 if(b.id==='closeBuild')setMode(null);
 if(b.id==='rotateBuild')rot=(rot+1)%4;
};
function removeOrBuild(){if(mode==='remove')chooseFirst();else setMode('remove');}
function updatePages(row){
 const prev=row.previousElementSibling,next=row.nextElementSibling;
 const fits=row.scrollWidth<=row.clientWidth+1;
 prev.disabled=fits||row.scrollLeft<1;
 next.disabled=fits||row.scrollLeft+row.clientWidth>=row.scrollWidth-1;
}
const resizeCatalog=new ResizeObserver(entries=>entries.forEach(({target})=>updatePages(target)));
for(const id of ['cats','tools']){
 const row=$(id);resizeCatalog.observe(row);row.onscroll=()=>updatePages(row);
}
for(const id of ['cats','tools'])$(id).onwheel=e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX))$(id).scrollLeft+=e.deltaY;};
function materialCost(c) { return Object.entries(c).map(([k,v])=>`<span class="${state.inv[k]<v?'miss':''}">${ITEM_ICONS[k]||''} ${v} ${ITEMS[k].name}</span>`).join(''); }
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
function pickTerrain() {
  ray.setFromCamera(mouse, camera);
  const hit = ray.intersectObject(terrain, true)[0];
  return hit ? hit.point : null;
}
function pickObject() {
  ray.setFromCamera(mouse, camera);
  for (const h of ray.intersectObjects(world.root.children.filter(o=>o.visible),true)) {
    if(h.object.userData.building?.obj.visible===false||!h.object.visible||h.object.parent?.visible===false||h.object.parent?.parent?.visible===false)continue;
    if (h.object.userData.nodeRef) return { node: h.object.userData.nodeRef, d: h.distance };
    if (h.object.userData.building) return { building: h.object.userData.building, d: h.distance };
  }
  return null;
}
function hoverTile() {
  const part=BUILDINGS[sel];
  if(mode==='build'&&part&&(part.slab||part.upper||part.block||part.roof)){
    const b=pickObject()?.building;
    if(b){
      const snap=part.slab ? !b.def.slab&&!b.def.upper&&!b.def.block :
        b.def.slab||b.def.upper||b.def.block||b.def.kind==='floor'||b.def.wall;
      if(snap)return [b.x,b.z];
    }
  }
  const p = pickTerrain(); if (!p) return null;
  const s = sel ? BUILDINGS[sel].size : 1;
  return [Math.floor(p.x - (s - 1) / 2), Math.floor(p.z - (s - 1) / 2)];
}
function updateGhost() {
  if (mode !== 'build' || !ghost) { if (target?.building && !photo) { const b = target.building; ports.show(b.type, b.x, b.z, b.rot, b); } else ports.clear(); return; }
  const t = hoverTile(); if (!t) { ghost.visible = false; ports.clear(); return; }
  ports.show(sel, t[0], t[1], rot);
  ghost.visible = true; hover = t;
  const d = BUILDINGS[sel], s = d.size, [x, z] = t;
  let hy = world.placementY(sel, x, z);
  if(ROOFS.has(sel)){
    fitRoof(world,{x,z,y:hy,type:sel,rot,obj:ghost});hy=ghost.position.y;
  }
  const foundation=ghost.getObjectByName('foundation');
  if(foundation)foundation.visible=!d.upper;
  if(sel==='strasse')roadPreview(ghost,world,x,z,rot,hy);
  else {ghost.position.set(x + s / 2, hy, z + s / 2); ghost.rotation.y = -rot * Math.PI / 2;}
  const ok = !world.canPlace(sel, x, z) && (hasKit(sel) || canAfford(costFor(d.cost, 'build', jobOf(null))));
  ghost.traverse(o => { if (o.isMesh) o.material.color.set(ok ? '#8FD16A' : '#FF6B5B'); });
}
const placed=[],undone=[];
function buildHistory(redo){
 if(coop.isGuest||places?.kind)return toast('Nur für eigene Bauten auf der Heimatwelt.');
 if(redo){
   const p=undone.at(-1);if(!p)return toast('Keine Wiederholung verfügbar');
   const {t,x,z,r,cost}=p;
   if(world.canPlace(t,x,z)||!unlocked().includes(t)||!canAfford(cost))return toast('Feld belegt, Forschung oder Material fehlt');
   undone.pop();pay(cost);const b=world.place(t,x,z,r);placed.push({...p,b});
   hostEv({a:'place',t,x,z,r,id:b.id});
 }else{
   while(placed.length&&world.byId(placed.at(-1).b.id)!==placed.at(-1).b)placed.pop();
   const p=placed.at(-1);if(!p)return toast('Keine neue Platzierung verfügbar');
   const {b,x,z,cost}=p;
   if(state.journey.life170?.cars?.[b.id]?.cargo||state.journey.trailers?.[b.id]||mount(state,b)||state.journey.inventions?.units?.[b.id]?.plan||state.journey.inventions?.units?.[b.id]?.queue.length||b.item||b.out.length||Object.values(b.buf).some(Boolean)||Object.values(b.store).some(Boolean)||b.jobs?.length||b.trip||b.kitT||state.journey.lab?.devices?.[b.id]?.job||b===player.garage)return toast('Erst leeren oder Auftrag beenden');
   if(b.def.block&&world.stackAt(x,z).at(-1)!==b||b.def.slab&&(world.upperAt(x,z)||world.roofs.has(x+','+z))||b.def.kind==='floor'&&(world.at(x,z)||world.slabAt(x,z)||world.stackAt(x,z).length||world.roofs.has(x+','+z)))return toast('Zuerst die Teile darüber entfernen');
   placed.pop();undone.push(p);world.remove(b);
   for(const [k,n] of Object.entries(cost))state.inv[k]+=n;
   hostEv({a:'remove',id:b.id});
 }
 dirty=true;queueSave();renderInv();sendInv(true);toast(redo?'Wiederholt':'Platzierung rückgängig gemacht');
}
function tryPlace(x, z, r, quiet = false) {
  if(!canDeploy153(sel)){toast('Zuerst den Prototyp in der Waffenschmiede prüfen.');return null}
  const d = BUILDINGS[sel], why = world.canPlace(sel, x, z);
  if (why) { if (!quiet) { toast(why, true); sound.error(); } return null; }
  const kit = hasKit(sel) && !coop.isGuest, myCost = kit ? {} : costFor(d.cost, 'build', jobOf(null));
  if (!canAfford(myCost)) { if (!quiet) toast(`Zu wenig Material: ${costText(myCost)}`, true); return null; }
  player.handBuild=.54;
  if (coop.isGuest) { coop.send('act', { a: { a: 'place', t: sel, x, z, r } }); return null; }
  pay(myCost); if (kit) { state.kits[sel]--; if (!state.kits[sel]) { toast(`Letzter Bausatz „${d.name}“ verbaut.`); renderBar(); } } dirty = true; queueSave();
  const b = world.place(sel, x, z, r);
  undone.length=0;
  if(!kit){placed.push({b,t:sel,x,z,r,cost:myCost});if(placed.length>80)placed.shift();}
  hostEv({ a: 'place', t: sel, x, z, r, id: b.id, block: state.blocks?.find(q => q.id === sel) }); return b;
}

// ------------------------------------------------------------------ interaction
let target = null;
function findTarget() {
  const p = player.pos; let best = null, bd = 2.4;
  if (!places?.kind) for(let x=Math.floor(p.x)-3;x<=p.x+3;x++)for(let z=Math.floor(p.z)-3;z<=p.z+3;z++){const n=world.nodeTiles.get(x+','+z);if(n?.map14||!(n?.amount>0))continue; const d = Math.hypot(n.x + .5 - p.x, n.z + .5 - p.z); if (d < bd) { bd = d; best = { node: n }; } }
  if (state.journey.camp14&&Math.hypot(CAPSULE.x - p.x, CAPSULE.z - p.z) < 3.2) { best = { capsule: true }; bd = 1; }
  const pt = places?.target(p, state); if (places?.kind) best = pt ? { place: pt } : null; else if (pt) best = { place: pt };
  if (state.journey.camp14&&!places?.kind && Math.hypot(p.x-3.5,p.z-2.5)<2 && state.researched.includes('jagd')) best={campfire:true};
  if (!places?.kind && ruins && !coop.isGuest && Math.hypot(p.x-ruins.x,p.z-ruins.z)<3.2) best={ruins:true};
  if (!places?.kind && trader?.near(p)) best = { trader: true };
  if (!places?.kind && treasure && Math.hypot(treasure.x - p.x, treasure.z - p.z) < 2) best = { treasure: true };
  if(!places?.kind) for (const b of world.buildings) { if((isDesk(b)||b.def.kind==='life170'||b.def.kind==='storage')&&Math.abs(p.y-b.y)>2)continue; if ((['belt','power','floor'].includes(b.def.kind)&&b.type!=='schiene') || b.type==='trampolin'||(b.def.kind==='custom'&&!['angel','bootshaus','bank','gehege'].includes(b.type))) continue;
    const s = b.def.size, d = Math.hypot(Math.max(Math.abs(b.x + s / 2 - p.x) - s / 2, 0), Math.max(Math.abs(b.z + s / 2 - p.z) - s / 2, 0));
    if (d < 1.4 && d < bd + 0.6) { bd = d; best = { building: b }; } }
  if(!places?.kind&&best?.building){
    const focus=world.at(Math.floor(p.x+Math.cos(player.face)),Math.floor(p.z-Math.sin(player.face)));
    if(focus?.def.kind==='life170'||isDesk(focus)||accessible(focus)||focus?.def.studio||focus?.def.lab||focus?.def.industrial||focus?.def.vehicle)best={building:focus};
  }
  if (!places?.kind) for (const [i] of burning) { const n = world.nodes[i]; if (n && Math.hypot(n.x + .5 - p.x, n.z + .5 - p.z) < 3) { best = { fire: i }; break; } }
  const event=journey?.target(player,places.kind);
  if(event)best={event};
  if(player.passenger)best={event:{text:'Aussteigen'}};
  else if(player.vine170)best={event:{text:'Liane loslassen'}};
  else if(!player.vehicle&&!places?.kind)for(const [id,peer] of coop.peers){
    const q=peer.pos;
    if(q&&!q.env&&['liner180','camper180','segel180','schiene','bus162','cargo162','doppel162','rettung162','rover','laster','helikopter','flieger','raumgleiter','taucherboot','bootshaus'].includes(q.vehicle)&&Math.hypot(q.x-p.x,q.z-p.z,q.y-p.y)<2.6){best={rideWith:id,event:{text:'Mitfahren'}};break;}
  }
  if(!best&&!places?.kind&&!player.vehicle&&player.area!=='Heimat'){
    const site=nearestSite(p,state.journey,sky.time);
    if(site)best={site,event:{text:frontierLabel(site,state.journey)}};
  }
  if(!places.kind&&!player.vehicle&&!player.passenger)best=player.gondola15?{event:{text:sky.time<player.gondola15.depart?'Gondel · Warten abbrechen':'Gondelfahrt · Ausstieg am Ziel'}}:station(state.journey,p,sky.time)||best;
  if(!mode&&!places.kind&&!player.vehicle&&!player.passenger)for(const [id,peer] of coop.peers){
   const q=peer.pos;
   if(q?.down180&&!q.env&&Math.hypot(p.x-q.x,p.z-q.z,p.y-q.y)<3){
    best={rescue:id,event:{text:'Helfen · Umschalt + E zum Tragen'}};break;
   }
  }
  if(player.down180)best={event:{text:'Notruf aktiv · '+Math.ceil(player.down180)+' s'}};
  if(player.tow180)best={event:{text:'Seil lösen'}};
  else if(['rover','camper180','laster','moto'].includes(player.vehicle))for(const [id,v] of coop.peers){
   if(v.pos?.vehicle==='tow180'&&Math.hypot(p.x-v.pos.x,p.z-v.pos.z,p.y-v.pos.y)<7){
    best={tow:id,event:{text:'Abschleppen lassen · Umschalt + E aussteigen'}};break;
   }
  }
  target = best;
  const el = $('prompt');
  if (!best || mode) { el.classList.add('hidden'); return; }
  let txt = '';
  if(best.event)txt=best.event.text;
  else if (best.place) txt = best.place.txt;
  else if (best.ruins) txt=state.ruinRecovered?'Bergstation: Signal bereits geborgen':'Verfallene Bergstation: LUMA-Daten bergen';
  else if (best.campfire) txt = 'Lagerfeuer: Fleisch braten';
  else if (best.trader) txt = 'Händler: tauschen';
  else if (best.treasure) txt = 'Hier ist etwas vergraben: graben!';
  else if (best.fire !== undefined) txt = 'Feuer löschen!';
  else if (best.capsule) txt = state.capsuleFixed ? 'Kapsel: repariert, LUMA hat volle Kraft' : 'Kapsel reparieren: ' + Object.entries(CAPSULE_NEED).map(([k, v]) => `${ITEMS[k].name} ${state.capsule[k]}/${v}`).join(', ');
  else if (best.node) txt = { baum: 'Holz sammeln · '+best.node.amount+' übrig', fels: 'Stein abbauen', erz: 'Erz abbauen', sand: 'Sand schaufeln', zinn: 'Zinnerz abbauen', magnetit: 'Eisenerz abbauen' }[best.node.type];
  else if (best.building.broken) txt = best.building.fixer ? `${best.building.fixer.name} repariert ${best.building.def.name} (${Math.round((best.building.fixProg || 0) * 100)} %) · selbst reparieren: 2 Holz, 2 Stein` : `${best.building.def.name} ist kaputt: reparieren (2 Holz, 2 Stein)`;
  else if (best.building.flooded) txt = `${best.building.def.name} ist überflutet und wartet, bis das Wasser sinkt`;
  else { const b = best.building, d = b.def;
    if(b.type==='schiene')txt='In die Güterlore steigen';
    if(b.type==='bootshaus')txt='Boot nehmen · WASD zum Rudern';
    if(b.type==='bank')txt='Hinsetzen';
    if(b.type==='angel')txt=player.hook?.id===b.id?(performance.now()<player.hook.when?'Warte auf einen Biss …':performance.now()<player.hook.when+2000?'Jetzt einholen!':'Entwischt · neu auswerfen'):'Angel auswerfen';
    if(b.type==='gehege'){const n=state.journey.pens?.[b.id]||0;txt=n+'/5 Hasen · '+(n<2?'Zähmen für 2 Nahrung':n<5?'Züchten für 3 Nahrung':'Gehege voll');}
    if (d.kind === 'house') txt = `Steinhütte: 2 Bewohner${state.hungry ? ', hungrig!' : ''}`;
    if (b.type === 'spielrutsche') txt = 'Rutschbahn: hochklettern & rutschen';
    if (b.type === 'sternwarte') txt = 'Sternwarte: durch das Teleskop schauen';
    if (b.type === 'rakete') txt = state.launched ? 'Die Rakete ist gestartet' : !state.capsuleFixed ? 'Rakete: zuerst die Kapsel reparieren' : !world.buildings.some(o => o.type === 'sternwarte') ? 'Rakete: zuerst eine Sternwarte bauen' : 'RAKETE STARTEN';
    if (d.kind === 'storage') { const n = Object.values(b.store).reduce((a, c) => a + c, 0); txt = b.type === 'verkauf' ? 'Erzverkauf: Laden öffnen und verkaufen' : `${d.name} öffnen · ${n} Stück`; }
    if(d.vehicle)txt=d.name+' · Einsteigen'+(supported.includes(b.type)?' · F3 Fahrzeugbau':'')+(b.type==='laster'?' · Umschalt + E für Ladung':'');
    else if (b.type === 'ballon') txt = 'Heissluftballon: einsteigen und losfliegen';
    else if(d.utility&&d.kind==='station')txt=d.name+' · '+(b.type==='hauslift'?'Stockwerk wechseln':b.type==='schiebefenster'?'Fenster bewegen':d.desc);
    else if(d.studio)txt='Montagebank · '+(state.journey.inventions?.units?.[b.id]?.status||'Erfinderstudio öffnen');
    else if(d.lab)txt=d.name+' · '+(state.journey.lab?.devices?.[b.id]?.status||'Bedienen');
    else if(b.type==='werk_zuschnitt')txt='Laserschneider · '+(!world.hasElec(b)?'Strom fehlt':b.working?'Schneidet '+Math.floor(b.timer/b.def.time*100)+' %':b.out.length?'Zuschnitt nehmen':'Metallplatte einlegen');
    else if(b.type==='reaktor')txt='Spaltungsreaktor · '+(b.timer>0?'96 kW · '+Math.ceil(b.timer)+' s':(b.buf.kernmodul||0)+'/1 Kernmodul · '+(b.buf.wasserkanne||0)+'/4 Wasser');
    else if(d.kind==='station')txt=d.name+' · '+machineStatus(world,b)+(['logik','bauport'].includes(b.type)?' · Einstellen':(b.type==='generator'||b.type==='reaktor')?' · Befüllen':'');
    else if(d.program)txt='Crafter · '+ITEMS[d.makes].name+' · Rezept und Inventar öffnen';
    else if(d.kind==='service')txt='Wartungsstation · '+(b.buf.ersatzteil||0)+'/5 Ersatzteile · nachfüllen'+(world.hasElec(b)?'':' · kein Strom');
    else if (d.kind === 'crafter') txt = `${d.name}: befüllen` + (b.out.length ? `, ${b.out.length} ${ITEMS[d.makes].name} nehmen` : '') + ` (${Object.entries(d.input).map(([k]) => `${ITEMS[k].name} ${b.buf[k] || 0}`).join(', ')})`;
    else if (d.kind === 'engine') txt = `Dampfmaschine: ${b.working ? 'läuft, Maschinen in der Nähe 50 % schneller' : 'braucht Holzkohle'} (Holzkohle ${b.buf.kohle || 0}), befüllen`;
    else if (d.kind === 'inserter') txt = d.name+' · '+(d.reachTiles?'2 Felder Reichweite':'von hinten nach vorne')+(d.elec&&!world.hasElec(b)?' · kein Strom':'');
    else if (d.kind === 'village') txt = `${d.name}: ${d.desc}`;
    else if (d.kind === 'power') txt = `${d.name}: ${world.daylight > 0.2 || d.relay ? 'versorgt Gebäude im Umkreis von ' + d.radius + ' Feldern' : 'nachts kein Strom'}`;
    else if (d.kind === 'lamp') txt = `Strassenlampe: ${world.hasElec(b) ? 'hat Strom' : 'kein Strom (Solarpanel oder Strommast in die Nähe bauen)'}`;
    else if (d.kind === 'producer') txt = `${d.name}: ` + (b.out.length ? `${b.out.length} ${ITEMS[d.makes].name} nehmen` : b.working ? 'arbeitet …' : d.near ? `kein ${NODE_NAME[d.near]} in der Nähe` : 'Lager voll'); }
  if((isDesk(best.building)||best.building?.def.kind==='life170')&&!best.building.broken&&!best.building.flooded)txt=best.building.def.name+' · '+best.building.def.desc;
  if (best.building && (best.building.def.kind === 'producer' || best.building.def.kind === 'crafter')) { const b = best.building, d = b.def, m = (world.boost.get(b.id) || 1) * (world.engineBoost().get(b.id) || 1);
    const miss = d.input ? Object.entries(d.input).filter(([k, v]) => (b.buf[k] || 0) < v).map(([k]) => ITEMS[k].name) : [];
    txt += ` · ${(60 / d.time * m).toFixed(1)} pro Minute` + (d.elec && !world.hasElec(b) ? ' · kein Strom!' : miss.length ? ` · fehlt: ${miss.join(', ')}` : '') + (m > 1 ? ` · Bonus ×${m.toFixed(1)}` : ''); }
  if(el.dataset.prompt!==txt){el.dataset.prompt=txt;el.innerHTML=`<kbd>E</kbd>${txt}`;}
  el.classList.remove('hidden');
}
function interact(t = target) {
  if(player.down180)return;
  if(player.tow180){player.tow180=null;return}
  if(t?.tow&&!keys.ShiftLeft&&!keys.ShiftRight){player.tow180=t.tow;return}
  if(t?.rescue){coop.send('rescue180',{to:t.rescue,carry:!!(keys.ShiftLeft||keys.ShiftRight)});return}
  if(player.vine170){player.vine170=null;player.vy=1;return}
  if(player.gondola15){if(sky.time<player.gondola15.depart)player.gondola15=null;return}
  if(t?.r?.ys&&t?.depart!=null){
   const near=station(state.journey,player.pos,sky.time);
   if(near){player.gondola15=near;player.rest50=null;player.speed=0;toast('Gondel · Fahrt beginnt in '+Math.ceil(near.depart-sky.time)+' s')}
   return;
  }
  if(!places?.kind&&!player.vehicle&&!mode&&state.journey.world50){
    if(player.rest50){player.rest50=null;player.emote=null;return;}
    const o=state.journey.world50.items.filter(a=>a.kind==='part'&&!a.ruin&&[4,5,6,8,9,10,12,14].includes(a.shape)&&distance(player.pos,a)<2.15&&Math.abs(player.pos.y-a.y)<2).sort((a,b)=>distance(player.pos,a)-distance(player.pos,b))[0];
    if(o){
      if(o.shape===9){player.ladder50=o;return;}
      if(o.shape===8||o.shape===10){player.rest50=o;player.pos.set(o.x,o.y,o.z);player.face=o.a; if(o.shape===8)doEmote('sit');return;}
      if(coop.isGuest)return toast('Die Spielleitung bedient dieses Bauteil.');
      if(o.auto202)return toast('Automatik aktiv · Türsensor steuert den Eingang.');
      player.handBuild=.34;o.open=!o.open;dirty=true;queueSave();return;
    }
  }
  if(player.loan70){journey.ride(player);toast('Probefahrt beendet · Fahrzeug zurück am Standplatz');return;}
  if (!t || performance.now() < player.coolUntil) return;
  if(player.passenger){if(coop.peers.get(player.passenger)?.pos?.alt>1)return toast('Erst nach der Landung aussteigen.');player.passenger=null;return;}
  if(t.rideWith){
    const type=coop.peers.get(t.rideWith)?.pos?.vehicle;
    if(!type)return;
    const passengers=[...coop.peers.values()].filter(o=>o.pos?.driver202===t.rideWith);
    if(newSeat(type,passengers.map((_,i)=>String(i)),'~')<0)return toast('Fahrzeug voll.');
    player.aisle170=0;player.seated170=true;player.passenger=t.rideWith;return;}
  if(player.vehicle){if(fixed(player.vehicle)&&player.alt>1)return toast('Zuerst mit Q landen.');journey.ride(player);return;}
  if(t.site){act({a:'frontier',site:t.site.id,supply:!!(keys.ShiftLeft||keys.ShiftRight)});return;}
  if(t.event){player.coolUntil=performance.now()+500;act({a:'journey',key:t.event.key});return;}
  const special=t.building;
  if(special&&!special.broken){
    if(special.def.kind==='life170'&&!special.flooded)return open170(special);
    if(isDesk(special)&&!special.flooded)return openDesk162(special);
    if(['logik','bauport'].includes(special.type)){
      for(const key in keys)keys[key]=false;
      controls(special,world,act);return;
    }
    if(['hauslift','dusche','becken','schiebefenster'].includes(special.type)){
      act({a:'utility',id:special.id});return;
    }
    if(special.type==='laster'&&(keys.ShiftLeft||keys.ShiftRight)){
      warehouse({building:special,world,player,inv:state.inv,known:unlocked,act,toast});return;
    }
    if(special.def.studio){openStudio(special);return;}
    if(special.def.lab){lessons(special);return;}
    if(special.def.vehicle){
      const serviceState=state.journey.life170?.cars?.[special.id];
      if(!state.creative&&serviceState&&(serviceState.fuel<=0||serviceState.wear>=100))return toast('Wartung nötig · Umschalt + U → Fuhrpark',true);
      if(special.type!=='segel180'&&special.type!=='velo'&&!world.hasElec(special)&&!state.creative){
        if(pump162(state,world,special))act({a:'pump162',id:special.id});
        else if(!state.inv.treibstoff)return toast('Zum Start Strom am Stellplatz oder 1 Treibstoff bereitstellen',true);
        else act({a:'spend',k:'treibstoff',n:1});
      }
      journey.ride(player,special);player.coolUntil=performance.now()+400;return;
    }
    if(accessible(special)){
      for(const key in keys)keys[key]=false;
      player.coolUntil=performance.now()+400;
      warehouse({building:special,world,player,inv:state.inv,known:unlocked,act,toast});return;
    }
    if(['schiene','bootshaus'].includes(special.type)){journey.ride(player,special);player.coolUntil=performance.now()+400;return;}
    if(special.type==='bank'){doEmote('sit');return;}
    if(special.type==='gehege'){player.coolUntil=performance.now()+600;act({a:'journey',key:'gehege',id:special.id});return;}
    if(special.type==='angel'){
      const now=performance.now(),hook=player.hook;player.coolUntil=now+300;
      if(hook?.id===special.id&&now<hook.when+2000){
        player.hook=null;
        if(now<hook.when)return toast('Zu früh eingeholt!');
        act({a:'give',k:'nahrung',n:2});sound.jingle();toast('Fisch gefangen · 2 Nahrung');return;
      }
      player.hook={id:special.id,when:now+1600+Math.random()*3000};toast('Warte auf „Jetzt einholen!“');return;
    }
  }
  if (t.fire !== undefined) { player.coolUntil = performance.now() + 400; player.swing = 1; act({ a: 'douse', i: t.fire }); ach.bump('doused'); return; }
  if (t.capsule) { player.coolUntil = performance.now() + 400; act({ a: 'capsule' }); return; }
  if (t.place) { player.coolUntil = performance.now() + 350; usePlace(t.place); return; }
  if (t.ruins) { if (state.ruinRecovered) return toast('LUMA: Die Forschungskiste ist geborgen.'); state.ruinRecovered=true;give('kupfer',6);give('glas',3);give('stein',12);sound.jingle();toast('LUMA: Altes Forschungslager entdeckt! +6 Kupfer, +3 Glas, +12 Stein');dirty=true;queueSave();sendInv(true);return; }
  if (t.campfire) { player.coolUntil=performance.now()+500; act({a:'cook'}); return; }
  if (t.building?.type === 'spielrutsche') { startSlide(t.building); return; }
  if (t.trader) { openTrader(); return; }
  if (t.treasure) { player.coolUntil = performance.now() + 600; player.swing = 1; act({ a: 'treasure' }); return; }
  if (t.node) {
    const n = t.node, cx = n.x + .5, cz = n.z + .5, gy = height(cx, cz);
    // face the target and swing
    player.face = Math.atan2(-(cz - player.pos.z), cx - player.pos.x); player.swing = 1;
    if (n.amount <= 0) return;
    pfx?.use(n.type);
    player.handTool=n.type==='baum'?1:2;player.strike={x:cx,y:gy+(n.type==='baum'?1:.4),z:cz};
    if (coop.isGuest) coop.send('act', { a: { a: 'harvest', i: n.idx } }); else { world.harvest(n); hostEv({ a: 'harvest', i: n.idx, by: coop.id }); }
    player.coolUntil = performance.now() + 420;
    const hitY = n.type === 'baum' ? gy + 1.0 : n.type === 'sand' ? gy + 0.15 : gy + 0.4;
    if (n.type === 'sand') { sound.step(cx, hitY, cz, false); particles.dust(cx, hitY, cz, 10, '#e3cf9a'); }
    else if (n.type === 'baum') { sound.chop(cx, hitY, cz); particles.chips(cx, hitY, cz, '#C99560', 10); particles.leaves(cx, gy + 2.6, cz, 4); }
    else { sound.clink(cx, hitY, cz); particles.chips(cx, hitY, cz, n.type === 'erz' ? '#D98A4E' : '#B3AEA4', 10); particles.glow.spawn({ x: cx, y: hitY, z: cz, vx: (Math.random() - .5) * 3, vy: 2, vz: (Math.random() - .5) * 3, life: 0.4, size: 0.05, g: 6, r: 1, gg: 0.8, b: 0.4, a: 1 }); }
    if (n.amount > 0) anims.push(wobble(n.obj));
    if(!coop.isGuest)dropHarvest90(n);
    return;
  }
  player.coolUntil = performance.now() + 250;
  if (v12?.useBuilding(t.building)) return;
  if (v10?.useBuilding(t.building)) return;
  if (!coop.isGuest && t.building.def.kind === 'storage' && t.building.type !== 'verkauf' && !t.building.broken && v25?.openChest(t.building)) return;
  act({ a: 'use', id: t.building.id });
}
// building use: fill machines, take products, empty chests (runs on host / solo)
function useBuilding(b, mine) {
  const d = b.def; let got = 0, msg = [];
  const toast = m => msg.push(m);
  if (b.broken) { if (state.inv.holz >= 2 && state.inv.stein >= 2) { state.inv.holz -= 2; state.inv.stein -= 2; b.broken = false; toast(`${d.name} repariert`); renderInv(); }
    else toast('Zum Reparieren brauchst du 2 Holz und 2 Stein'); return msg; }
  if (b.type === 'sternwarte') { state.stats.scope = 1; toast(SCOPE_FACTS[Math.floor(Math.random() * SCOPE_FACTS.length)]); return msg; }
  if (b.type === 'rakete') { if (state.launched) return msg; if (!state.capsuleFixed) toast('Repariere zuerst die Kapsel beim Absturzort');
    else if (!world.buildings.some(o => o.type === 'sternwarte')) toast('LUMA braucht eine Sternwarte, um den Kurs zu berechnen'); else launch(b, true); return msg; }
  if (d.kind === 'storage') { for (const [k, v] of Object.entries(b.store)) { if (v) { give(k, v); got += v; } } b.store = {}; if (got) toast(`${got} Items aus der Kiste genommen`); }
  if (d.kind === 'crafter' || d.kind === 'engine'||d.kind==='service'||(b.type==='generator'||b.type==='reaktor')) {
    let put = 0;
    for (const [k, v] of Object.entries(d.input)) { const room = v * 5 - (b.buf[k] || 0), n = Math.min(room, state.inv[k]); if (n > 0) { b.buf[k] = (b.buf[k] || 0) + n; state.inv[k] -= n; put += n; } }
    if (put) { toast(`${put} Items in den ${d.name} gelegt`); renderInv(); }
  }
  if (b.out.length && (d.kind === 'crafter' || d.kind === 'producer')) { const n = b.out.length; give(d.makes, n); b.out = []; toast(`${n} ${ITEMS[d.makes].name} genommen`); }
  dirty = true; return msg;
}

// ------------------------------------------------------------------ actions (solo, host and co-op guests share one path)
function hostEv(e) { if (coop.isHost) coop.send('ev', { e }); }
function note(to, msg, bad = false) { if (!to) { toast(msg, bad); if (bad) sound.error(); } else coop.send('deny', { to, msg, bad }); }
const herdNet={remote:[],targets:[],seq:-1,sent:0,delay:0,cool:new Map()};
function bite152(to,n,pos){
 if(to)hostEv({a:'bite152',to,n,x:pos.x,z:pos.z});
 else if(!places?.kind&&!kit13?.float&&!player.vehicle)mobs?.hurtPlayer(n,pos);
}
function party152(){
 const players=[];
 if(!dedicated37&&!places.kind){
  const {x,y,z}=player.pos;
  players.push({x,y,z,safe:state.creative||kit13?.float||player.vehicle||['friedlich','aus'].includes(settings.enemies),
   swim:!!v12?.diving||surface42(x,z)>y-.35,hit:(n,g)=>bite152(null,n,g)});
 }
 if(coop.isHost)for(const [id,{pos}] of coop.peers){
  if(pos&&!pos.env&&Number.isFinite(pos.x+pos.z+pos.y))players.push({...pos,peer:id,hit:(n,g)=>bite152(id,n,g)});
 }
 return players;
}
function aim152(tool){
 const p=player.pos;
 const hit=choose([...herdNet.targets,...wildlife15.targets],{x:p.x,y:p.y,z:p.z,face:player.face},tool.range);
 if(hit)return {wild:hit.id,pos:new THREE.Vector3(hit.x,hit.y,hit.z)};
}
function strike152(a,from){
 const remote=from&&coop.peers.get(from)?.pos;
 if(from&&!remote||remote?.env||!from&&places?.kind)return;
 const p=remote||player.pos,idx=a.weapon;
 if(idx!==-1&&(!Number.isInteger(idx)||!weapons[idx]||!available(state,idx)&&!(state.creative&&weapons[idx].vehicle)))return;
 const tool=idx===-1?{range:2.45,power:1,cool:.45}:weapons[idx];
 const target=a.mob?mobs?.list.find(m=>m.net===a.mob):
  wildlife15.targets.find(v=>v.id===a.id)||herdNet.targets.find(v=>v.id===a.id);
 if(tool.vehicle&&(remote||player).vehicle!==tool.vehicle)return;
 const t=sky.time,key=from||'self';
 if(t<(herdNet.cool.get(key)||0))return;
 if(tool.pulse){
  const face=(remote||player).face||0;
  const start=[p.x,p.y+(tool.vehicle==='jet'?.53:1.36),p.z];
  const end=target?.pos||target||{x:p.x+Math.cos(face)*tool.range,y:start[1],z:p.z-Math.sin(face)*tool.range};
  const beam={a:'beam153',by:from||coop.id,start,end:[end.x,end.y+.32,end.z],idx};
  if(Math.hypot(end.x-p.x,end.y-p.y,end.z-p.z)>tool.range+1.9)return;
  for(let j=1;j<40;j++){
   const point=start.map((c,i)=>c+(beam.end[i]-c)*j/40);
   if(height(point[0],point[2])>point[1]){beam.end=point;beam.blocked=true;break}
  }
  herdNet.cool.set(key,t+tool.cool*.9);
  drawBeam153(beam);hostEv(beam);if(beam.blocked)return;
 }
 if(!target)return;
 const dest=target.pos||target;
 const d=Math.hypot(dest.x-p.x,dest.y-p.y,dest.z-p.z);
 if(!Number.isFinite(d)||d>tool.range+(idx===-1?.45:1.9))return;
 for(let i=.12;i<.96;i+=.12){
  const x=p.x+(dest.x-p.x)*i,z=p.z+(dest.z-p.z)*i;
  if(height(x,z)>p.y+1.45+(dest.y-p.y-.67)*i)return;
 }
 if(!tool.pulse)herdNet.cool.set(key,t+tool.cool*.68);
 if(a.mob){mobs.damage(target,idx===-1?(state.researched.includes('eisen')?.4:.25):tool.power*.55,p);return}
 let loot;
 if(target.g)loot=wound(target.g,target.member,tool.power,t);
 else{
  const o=target.o;if(!o.visible||o.userData.down152)return;
  const data=o.userData;
  data.hp152=(data.hp152??(target.name==='Reh'?2:1))-tool.power;
  loot=false;
  if(data.hp152<=0){
   o.visible=false;data.down152=t+45;if(target.original)target.original.respawn=45;
   loot=target.loot;
  }
 }
 if(loot===undefined)return;
 if(!loot)return note(from,'Treffer · '+target.name);
 const line=[];
 for(const [item,n] of Object.entries(loot)){give(item,n);line.push('+'+n+' '+ITEMS[item].name)}
 note(from,target.name+' · '+line.join(' · '));
 if(!from)ach.bump('hunt');
 dirty=true;queueSave();sendInv(true);herdNet.delay=0;
}

function act(a) { if (coop.isGuest) { coop.send('act', { a }); return; } return applyAct(a, null); }
function applyAct(a, from) {
  if(!a||typeof a.a!=='string')return;
  if(a.a==='wall16'&&from){const p=coop.peers.get(from)?.pos;return cut16(p,p?.face,from)}
  if(a.a==='port162'||a.a==='pump162'){
    const p=from?coop.peers.get(from)?.pos:player.pos;
    if(!p||p.env)return;
    if(a.a==='pump162'){
      const b=world.byId(a.id);
      if(!b?.def.vehicle||Math.hypot(p.x-b.x-.5,p.z-b.z-.5)>4)return;
      const pump=pump162(state,world,b);if(!pump)return;
      hub(state).fuel[pump.id]--;
    }else{
      const msg=airportAction(state,world,p,a);if(msg)note(from,msg);
    }
    dirty=true;queueSave();sendInv(true);renderInv();v10.renderMoney();return;
  }
  if(a.a==='life170'){
    const p=from?coop.peers.get(from)?.pos:player.pos;
    if(!p||places?.kind&&!from||a.to&&a.to!==coop.id&&!coop.peers.has(a.to))return;
    const msg=patch170(state,world,p,a,from||coop.id,!from,bags.get(from||coop.id),!from&&player.garage);
    if(msg&&from)note(from,msg);
    dirty=true;renderInv();v10.renderMoney();queueSave();sendInv(true);sendSync();return msg;
  }
  if(a.a==='mine16')return mineAct16(a,from);
  if(a.a==='strike152')return strike152(a,from);
  if(a.a==='camp14'){
    if(state.journey.camp14)return;
    if(freshwater(3.5,2.5)||freshwater(-2.5,2.5)||isWater(3.5,2.5)||isWater(-2.5,2.5))return note(from,'Der Startplatz liegt im Wasser.',true);
    for(let x=-4;x<=3;x++)for(let z=1;z<=3;z++){
      if(world.at(x,z))return note(from,'Der Startplatz ist schon bebaut.',true);
    }
    state.journey.camp14=true;world.unpack14();dirty=true;queueSave();sendInv(true);
    toast('Lagerfeuer und Kapsel stehen am Startort.');return;
  }
  if(a.a==='forge13'){
    const err=forge(state,world,a.i,a.step);
    if(err){note(from,err,true);return}
    sound.jingle();dirty=true;renderInv();sendInv(true);queueSave();
    if(shown('luma'))renderLuma();
    return;
  }
  if(a.a==='shovel16'){
   const pos=from?coop.peers.get(from)?.pos:player.pos;
   if(pos&&!pos.env){const event=v10?.shovel16(a,pos);if(event){hostEv(event);dirty=true;queueSave()}}
   return;
  }
  if (a.a === 'dig') { if (from !== null) v10?.remoteDig(a); hostEv({ ...a, by: from ?? coop.id }); dirty = true; return; }
  if(a.a==='district37'){
    if(!dedicated37||!from||!coop.isHost)return;
    const pos=coop.peers.get(from)?.pos,r=a.request;
    if(!r||!Number.isFinite(pos?.x)||!Number.isFinite(pos?.z)||pos.env||pos.vehicle)return;
    const d=district(state);
    try{
      let msg;
      if(r.op==='build'&&r.site){
        const {code,x,z,name,kind,paint,id}=r.site;
        if(typeof name!=='string'||!Number.isInteger(paint)||paint<0||paint>3||id!=null&&!Number.isInteger(id)||privatePlot(state,from,x,z,11)||protectedTile(world,x,z,11))return note(from,'Grundstück gesperrt',true);
        msg=buildSite(state,world,pos,{code,x,z,name,kind,paint,id});
      }else if(['hire','give','fire'].includes(r.op)&&Number.isInteger(r.i)&&Number.isInteger(r.id))msg=contract(state,r.op,r.id,r.i);
      else return;
      syncPeople(d);indexSites(world,d);world.districtDirty=true;dirty=true;sendInv(true);note(from,msg||'Gebäude fertig.');
    }catch{note(from,'Auftrag ungültig.',true);}
    return;
  }
  if(a.a==='market36'){
    if(from&&!coop.peers.has(from))return;
    note(from,market36.act(a,from||coop.id,bags,state));publishMarket();dirty=true;queueSave();sendInv(true);return;
  }
  const who = from ? (coop.peers.get(from)?.name || 'Mitspieler') : null;
  if(a.a==='lab'||a.a==='lesson'){
    if(from)return note(from,'Nur der Host kann diese Aktion ausführen.',true);
    if(a.a==='lab'){
      const b=world.byId(a.id);
      if(!b||places.kind||Math.hypot(player.pos.x-b.x-.5,player.pos.z-b.z-.5)>5)return;
      toast(labAction(state,world,b,a));
    }else if(reward(state,world,a.i))sound.jingle();
    renderInv();dirty=true;queueSave();sendInv(true);return;
  }
  if(a.a==='frontier'){
    const p=from?coop.peers.get(from)?.pos:player.pos;
    note(from,frontierAction(state,p,sky.time,a,world.drought));renderInv();dirty=true;return;
  }
  if(a.a==='pin194'){
    if(!pinAction(state.journey,a,!from))return note(from,'Route voll oder Punkt ungültig.',true);
    dirty=true;queueSave();sendInv(true);note(from,'Gemeinsame Route aktualisiert.');return;
  }
  if(a.a==='parts19'){
    const p=from?coop.peers.get(from)?.pos:player.pos;
    const v=p&&!p.env&&choices19(p).find(v=>v.key===a.key);
    if(!v||v.design!==a.design||!install19(state,v.key,v.make(),a.base,a.code))return note(from,'Umbau nicht möglich. Material, Entfernung und aktuellen Entwurf prüfen.',true);
    if(v.lift)state.journey.rev15=(state.journey.rev15||0)+1;
    dirty=true;renderInv();queueSave();note(from,'Umbau gespeichert · '+v.name);return;
  }
  if(a.a==='design'){
    const b=world.byId(a.id),p=from?coop.peers.get(from)?.pos:player.pos;
    if(b&&mount(state,b))return note(from,"Vor dem Umbau den Zusatzantrieb unter F8 ausbauen.",true);
    const bay=b&&p&&world.buildings.some(o=>o.type==='hangar162'&&!o.broken&&Math.hypot(o.x+3-p.x,o.z+3-p.z)<6.5&&Math.hypot(o.x+3-b.x-.5,o.z+3-b.z-.5)<=16);
    if(!b||!p||(!bay&&!(Math.hypot(p.x-b.x-.5,p.z-b.z-.5)<4))||!fitPlan(state,b,a.code,a.base))return note(from,'Teile fehlen, Aufbau ungültig oder Zelle im Team geändert. Öffne F3 erneut.',true);
    if(state.journey.details19)delete state.journey.details19[b.id];dirty=true;renderInv();note(from,'Aufbau montiert · Mit E losfahren');return;
  }
  if(from){
    const target=world.byId(a.id);
    const restricted=(w,x,z,size)=>privatePlot(state,from,x,z,size)||protectedTile(w,x,z,size);
    if(a.a==='place'&&(a.t==='schutzzone'||restricted(world,a.x,a.z,BUILDINGS[a.t]?.size))||
       ['remove','rot'].includes(a.a)&&target&&restricted(world,target.x,target.z,target.def.size)||
       a.a==='buildPlan'&&(!Array.isArray(a.parts)||a.parts.length>400||a.parts.some(p=>!p||p.t==='schutzzone'||restricted(world,p.x,p.z,BUILDINGS[p.t]?.size))))
      return note(from,'Baugrenze der Spielleitung',true);
  }
  if(['rule','cancelBuild','buildPlan'].includes(a.a)){
    const b=world.byId(a.id),pos=from?coop.peers.get(from)?.pos:player.pos;
    if(!b||!pos||Math.hypot(pos.x-b.x-.5,pos.z-b.z-.5)>(a.a==='buildPlan'?30:5))return;
    if(a.a==='rule'){
      if(!configure(b,a.k,a.n,a.op))return;
      b.owner=from;b.flight=null;b.ride=null;b.problem='';b.working=false;
      note(from,'Einstellung gespeichert');
    }else if(a.a==='cancelBuild'&&b.type==='bauport'){
      b.jobs=[];b.flight=null;b.problem='';note(from,'Auftrag gestoppt');
    }else if(a.a==='buildPlan'){
      if(!plan(world,b,a.parts,unlocked()))return note(from,'Auftrag belegt oder Bauplan ausser Reichweite',true);
      note(from,'Bauroboter übernimmt '+b.jobs.length+' Bauteile');
    }else return;
    dirty=true;sendSync();queueSave();return;
  }
  if(a.a==='utility'){
    const b=world.byId(a.id),p=from?coop.peers.get(from)?.pos:player.pos;
    if(!b||b.broken||!p||Math.hypot(p.x-b.x-.5,p.z-b.z-.5)>4)return;
    if(b.type==='hauslift'){
      if(!world.hasElec(b))return note(from,'Strom fehlt',true);
      b.up=!b.up;note(from,b.up?'Obergeschoss':'Erdgeschoss');
    }else if(b.type==='schiebefenster')b.open=!b.open;
    else if(['becken','dusche'].includes(b.type)){
      if(!faucet(world,b))return note(from,'Wasserleitung zur Brunnenpumpe prüfen und auf Wasser warten',true);
      b.spray=3;
      if(!from)stamina=1;else hostEv({a:'refresh',to:from});
      note(from,'Erfrischt!');
    }else return;
    dirty=true;queueSave();sendSync();return;
  }
  if(a.a==='pocket'){
    if(a.op==='pass'&&a.to!==coop.id&&!coop.peers.has(a.to))return;
    if(!bags.move(state.inv,from||coop.id,a.op,a.k,a.n,a.to))return;
    dirty=true;renderInv();sendInv(true);queueSave();return;
  }
  if(a.a==='manual'){
    if(!manual(state.inv,a.id,a.n,unlocked()))return note(from,'Zutaten oder Forschung fehlen',true);
    dirty=true;renderInv();sendInv(true);queueSave();note(from,a.n+' × '+ITEMS[BUILDINGS[a.id].makes].name);return;
  }
  if(a.a==='warehouse'){
    const b=world.byId(a.id),pos=from?coop.peers.get(from)?.pos:player.pos;
    if(!b||!pos||Math.hypot(pos.x-b.x-.5,pos.z-b.z-.5)>5)return;
    if(!transfer(world,b,state.inv,a,unlocked()))return note(from,'Nicht verfügbar oder Eingang voll',true);
    dirty=true;renderInv();sendInv();sendSync();queueSave();return;
  }
  if(a.a==='journey'){
    const pos=from?coop.peers.get(from)?.pos:player.pos;
    if(!pos)return;
    if(a.key==='gehege'){
      const b=world.byId(a.id);
      if(b?.type!=='gehege'||Math.hypot(pos.x-b.x-1,pos.z-b.z-1)>4)return;
    }else{
      const point=landmarks.find(o=>o[0]===a.key);
      if(!point||Math.hypot(pos.x-point[1],pos.z-point[2])>4)return;
    }
    const result=resolveJourney(state.journey,a.key,a.id,state.inv);
    if(result.error)return note(from,result.error,true);
    pay(result.cost);for(const [k,n] of Object.entries(result.reward))give(k,n);
    dirty=true;queueSave();sendInv(true);note(from,result.message);if(from)toast(result.message);return;
  }
  if (a.a === 'cook') { if (!state.researched.includes('jagd')) return; const n=Math.min(5,state.inv.fleisch); if (!n) return note(from,'Kein rohes Fleisch vorhanden',true); state.inv.fleisch-=n; give('braten',n); if (!from) ach.bump('cook'); note(from,n+' Braten fertig'); sendInv(true); queueSave(); return; }
  if (a.a === 'eat') { const k=a.k; if (!Object.keys(meals).includes(k)||state.inv[k]<1) return; state.inv[k]--; dirty=true; renderInv(); sendInv(true); queueSave(); return; }
  if (a.a === 'harvest') { const n = world.nodes[a.i]; if (!n || n.amount <= 0) return; world.harvest(n); hitFx(n); hostEv({ a: 'harvest', i: a.i, by: from }); return; }
  if (a.a === 'give') { if (Object.hasOwn(ITEMS,a.k)) give(a.k, Math.max(1,Math.min(50, a.n | 0 || 1))); renderGoal(); return; }
  if (a.a === 'use') { const b = world.byId(a.id); if (!b) return; for (const m of useBuilding(b, !from)) note(from, m); renderInv(); sendSync(); return; }
  if (a.a === 'place') {
    if(!Number.isInteger(a.x)||!Number.isInteger(a.z)||!DIRS[a.r]||!Number.isInteger(a.r))return;
    const d = BUILDINGS[a.t]; if (!d || !unlocked().includes(a.t)) return;
    const why = world.canPlace(a.t, a.x, a.z); if (why) return note(from, why, true);
    const cost = costFor(d.cost, 'build', jobOf(from));
    if (!canAfford(cost)) return note(from, `Zu wenig Material: ${costText(cost)}`, true);
    pay(cost); const b = world.place(a.t, a.x, a.z, a.r); hostEv({ a: 'place', t: a.t, x: a.x, z: a.z, r: a.r, id: b.id }); dirty = true; queueSave(); return; }
  if (a.a === 'rot') { const b = world.byId(a.id); if (b && b.def.kind === 'belt' && Number.isInteger(a.r)&&DIRS[a.r]) { world.setRot(b, a.r); hostEv(a); } return; }
  if (a.a === 'remove') { const b = world.byId(a.id); if (!b) return;
    if(state.journey.life170?.cars?.[b.id]?.cargo)return note(from,'Zuerst die Ladung absetzen.',true);
    if(state.journey.trailers?.[b.id])return note(from,'Erst den Anhänger unter Forschung zerlegen.',true);
    if(mount(state,b))return note(from,'Baue den Zusatzantrieb unter F8 aus.',true);
    const assembly=state.journey.inventions?.units?.[b.id];
    if(assembly?.plan||assembly?.queue.length)return note(from,'Erst Aufträge abschliessen und die Maschine einlagern.',true);
    if(state.journey.lab?.devices?.[b.id]?.job)return note(from,'Warte bis der Druck fertig ist.',true);
     if(b.def.slab&&(world.upperAt(b.x,b.z)||world.roofs.has(b.x+','+b.z)))return note(from,'Zuerst das Obergeschoss und Dach abbauen',true);
    if(b.def.block&&world.stackAt(b.x,b.z).at(-1)!==b)return note(from,'Zuerst den obersten Block abbauen',true);
    if (b.def.kind==='floor' && (world.at(b.x,b.z)||world.slabAt(b.x,b.z)||world.stackAt(b.x,b.z).length||world.roofs.has(b.x+','+b.z))) return note(from,'Entferne zuerst die Teile über dem Boden',true); if(state.journey.pens)delete state.journey.pens[b.id];const ref = world.remove(b); for (const [k, v] of Object.entries(ref)) state.inv[k] += v; renderInv();
    note(from, `${b.def.name} abgerissen`); hostEv({ a: 'remove', id: a.id }); dirty = true; queueSave(); return; }
  if (a.a === 'research') { const r = RESEARCH.find(x => x.id === a.id), cost = r && costFor(r.cost, 'research', jobOf(from)); if (!r || state.researched.includes(r.id) || !r.needs.every(n=>state.researched.includes(n)) || !canAfford(cost)) return;
    pay(cost); state.researched.push(r.id); dirty = true; sound.jingle();
    toast(who ? `${who} hat erfunden: ${RESEARCH_NAMES[r.id]}` : `Erfunden: ${RESEARCH_NAMES[r.id]}. Drücke B zum Bauen.`); setTimeout(() => toast(`LUMA: Wusstest du? ${r.fact}`), 1800);
    if (!$('luma').classList.contains('hidden')) renderLuma(); renderBar(); renderGoal(); queueSave(); sendInv(true); return; }
  if (a.a === 'douse') { if (burning.has(a.i)) { douse(a.i); hostEv({ a: 'douse', i: a.i }); note(from, 'Feuer gelöscht!'); } return; }
  if (a.a === 'capsule') { if (state.capsuleFixed) return; let put = 0;
    for (const [k, v] of Object.entries(CAPSULE_NEED)) { const n = Math.min(v - state.capsule[k], state.inv[k]); if (n > 0) { state.capsule[k] += n; state.inv[k] -= n; put += n; } }
    renderInv(); if (!put) return note(from, 'Die Kapsel braucht Bronze, Glas und Kupfer', true);
    if (Object.entries(CAPSULE_NEED).every(([k, v]) => state.capsule[k] >= v)) { state.capsuleFixed = true; capsuleGlow(); hostEv({ a: 'capsule' }); toast('Die Kapsel ist repariert! LUMA: „Alle Systeme laufen. Jetzt brauche ich nur noch eine Sternwarte und eine Rakete.“'); }
    else note(from, `${put} Teile in die Kapsel eingebaut`); dirty = true; sendInv(true); return; }
  if (a.a === 'launch') { const b = world.byId(a.id); if (b) useBuilding(b, !from); return; }
  if (a.a === 'spend') { if(!Object.hasOwn(ITEMS,a.k)||!Number.isSafeInteger(a.n)||a.n<=0)return;const n = Math.min(a.n | 0, state.inv[a.k] || 0); state.inv[a.k] -= n; renderInv(); dirty = true;queueSave(); return; }
  if (a.a === 'trade') { const o = trader.offers[a.i]; if (!o || trader.state !== 'docked') return; if (state.inv[o.w] < o.wn) return note(from, `Der Händler will ${o.wn} ${ITEMS[o.w].name}`, true);
    state.inv[o.w] -= o.wn; give(o.g, o.gn); note(from, `Getauscht: ${o.wn} ${ITEMS[o.w].name} gegen ${o.gn} ${ITEMS[o.g].name}`); renderInv(); return; }
  if (a.a === 'treasure') { if (!treasure) return; const r = [['gold', 3], ['kristall', 2], ['bronze', 8], ['glas', 8], ['eisen', 6]][Math.floor(Math.random() * 5)];
    give(r[0], r[1]); toast(`${who || 'Du'} hast den Schatz gefunden: ${r[1]} ${ITEMS[r[0]].name}!`); particles.sparks(treasure.x, height(treasure.x, treasure.z) + 0.5, treasure.z, 40); sound.jingle();
    setTreasure(null); coop.send('treasure', { x: null }); setTimeout(() => newTreasure(), 240000); return; }
  if (a.a === 'wish') { const k = ['kupfer', 'glas', 'bronze', 'gold', 'kristall'][Math.floor(Math.random() * 5)]; give(k, 2); note(from, `Dein Wunsch wurde erhört: 2 ${ITEMS[k].name}!`); return; }
}
const SCOPE_FACTS = [
  'LUMA: „Das helle Band am Himmel ist unsere Milchstrasse, von innen gesehen. Sie hat über 100 Milliarden Sterne.“',
  'LUMA: „Der Polarstern steht fast genau über dem Nordpol. Seefahrer haben sich jahrhundertelang an ihm orientiert.“',
  'LUMA: „Das Licht mancher Sterne war Tausende Jahre unterwegs. Du siehst sie, wie sie früher aussahen.“',
  'LUMA: „Ich habe die Raumstation gefunden! Sie kreist noch. Mit einer Rakete kommen wir hin.“',
  'LUMA: „Der Mond ist 384 000 km entfernt. Licht braucht nur etwas mehr als eine Sekunde dafür.“',
];
// visual + sound feedback when someone hits a resource node
function dropHarvest90(n){
    const k=NODE_ITEM[n.type],cx=n.x+.5,cz=n.z+.5,hitY=height(cx,cz)+(n.type==='baum'?1:.4);
    const toP = new THREE.Vector3(player.pos.x - cx, 0, player.pos.z - cz).normalize();
    physics.spawn(k, { x: cx + toP.x * 0.7, y: hitY + 0.3, z: cz + toP.z * 0.7 }, { x: toP.x * 2 + (Math.random() - .5), y: 3.5, z: toP.z * 2 + (Math.random() - .5) });
    v10?.harvestBonus(k, { x: cx + toP.x * 0.6, y: hitY, z: cz + toP.z * 0.6 });
    if (jobOf(null) === 'sammler' && Math.random() < 0.4) physics.spawn(k, { x: cx + toP.x * 0.5, y: hitY + 0.5, z: cz + toP.z * 0.5 }, { x: toP.x * 1.5 + (Math.random() - .5), y: 4, z: toP.z * 1.5 + (Math.random() - .5) });
}
function hitFx(n) {
  const cx = n.x + .5, cz = n.z + .5, gy = height(cx, cz), hitY = n.type === 'baum' ? gy + 1.0 : gy + 0.4;
  if (n.type === 'baum') { sound.chop(cx, hitY, cz); particles.chips(cx, hitY, cz, '#C99560', 10); } else { sound.clink(cx, hitY, cz); particles.chips(cx, hitY, cz, n.type === 'erz' ? '#D98A4E' : '#B3AEA4', 10); }
  if (n.amount > 0) anims.push(wobble(n.obj));
}

// count "made" items and automated deliveries
const origInsert = World.prototype.insert;
World.prototype.insert = function (b, t, dir) {
  origInsert.call(this, b, t, dir);
  if (b.def.kind !== 'belt') state.stats.auto++;
};
function countMade() {
  for (const b of world.buildings) {
    if (b.def.kind !== 'crafter' && b.def.kind !== 'producer') continue;
    const total = (b._made || 0);
    if (b.timer === 0 && b._lastTimer > 0) { if (b.type==='grillstelle') ach.bump('cook'); b._made = total + 1; stats.log(b.def.makes); if (b.def.kind === 'crafter') { const k = 'made_' + b.def.makes; state.stats[k] = (state.stats[k] || 0) + 1; } }
    b._lastTimer = b.timer;
  }
}

// ------------------------------------------------------------------ input
const shown = id => !$(id).classList.contains('hidden');
addEventListener('keydown', e => {
  if(document.querySelector('#desk162[open],#mine16[open],#wild152[open],#base110[open],#atlas100[open],#wheel100[open],#laptop100[open],#bag100[open],#hub90[open],#atelier50[open],.mobilePrefs[open],#projects34[open],#life36[open],#city37[open],#free37[open]')||document.getElementById('pocket')?.open||document.getElementById('academy')?.open||document.getElementById('studio')?.open)return;
  if(document.getElementById('garage')?.open||$('controls21').open||$('factoryBook').open)return;
  if($('warehouse').open){
    if(e.code==='Escape'){e.preventDefault();$('warehouse').close();}
    return;
  }
  if(social?.isOpen){
    if(e.code==='Escape'||(e.code==='KeyO'&&!e.target.matches?.('input,select'))){social.close();e.preventDefault();}
    return;
  }
  if($('journal').open){if(e.code==='KeyJ')$('journal').close();return;}
  if (e.target?.tagName === 'INPUT' || e.target?.tagName==='SELECT') { if(e.code==='Escape'&&shown('luma'))toggleLuma(false); return; }
  if(e.code==='KeyM'&&e.shiftKey&&!e.repeat){e.preventDefault();openMine16();return}
  if(e.code==='KeyI'&&e.shiftKey&&!e.repeat&&running&&!mode&&!photo&&!document.querySelector('dialog[open]')){e.preventDefault();openAnimals();return}
  if(e.code==='F2'&&e.shiftKey&&running&&!photo&&!mode&&!e.repeat){e.preventDefault();menu180();return}
  if(e.code==='KeyU'&&e.shiftKey&&running&&!photo&&!e.repeat){e.preventDefault();open170();return}
  if(e.code==='Space'&&running&&player?.passenger){if(!e.repeat)player.seated170=!player.seated170;return}
  if(e.code==='KeyF'&&running&&!photo&&player?.vehicle==='bagger170'){
    if(!e.repeat&&!player.scoop){player.scoop=1;act({a:'shovel16',s:-1,k:'erde',x:player.pos.x+Math.cos(player.face)*2.5,z:player.pos.z-Math.sin(player.face)*2.5})}
    return;
  }
  if(e.code==='F4'&&running&&!photo&&!camOverride&&!e.repeat){e.preventDefault();zoomView(cam.dist!==0);return;}
  if (e.code==='F1') { e.preventDefault(); $('controls').classList.toggle('hidden'); return; }
  if (shown('settings') || shown('controls') || shown('achs')) { if (e.code === 'Escape') closeM('achs'); if (e.code === 'Escape') { closeM('settings'); closeM('controls'); } return; }
  if (shown('start')) return;
  if((e.ctrlKey||e.metaKey)&&['KeyZ','KeyY'].includes(e.code)){e.preventDefault();buildHistory(e.shiftKey||e.code==='KeyY');return;}
  if(e.code==='KeyJ'&&e.shiftKey&&!e.repeat&&running&&!photo&&!mode){e.preventDefault();open50(true);return;}
  if(e.shiftKey&&e.code==='KeyN'&&!e.repeat){e.preventDefault();openAtlas100();return;}
  if(e.shiftKey&&e.code==='KeyQ'&&!e.repeat&&running&&!photo&&!mode){e.preventDefault();quick100();return;}
  if(e.shiftKey&&e.code==='KeyH'&&!e.repeat&&running&&!photo&&!mode){e.preventDefault();document.body.classList.toggle('quiet100');return;}
  if(e.shiftKey&&['KeyL','KeyB'].includes(e.code)&&!e.ctrlKey&&!e.metaKey&&running&&!photo){
    e.preventDefault();if(!e.repeat)e.code==='KeyB'?pack100.show():openLaptop100();return;
  }
  if(e.code==='F10'&&!e.repeat){e.preventDefault();open50();return;}
  if(e.code==='F9'&&!e.repeat){e.preventDefault();openProjects(5);return;}
  if(e.code==='F8'&&!e.repeat){e.preventDefault();openProjects();return;}
  if(e.code==='F7'&&!e.repeat){e.preventDefault();openStudio();return;}
  if(e.code==='F6'&&!e.repeat){e.preventDefault();lessons();return;}
  if(e.code==='F3'&&!e.repeat&&running){
    e.preventDefault();
    openGarage37();return;
  }
  if(e.code==='F2'&&!e.repeat){e.preventDefault();book30();return;}
  if (shown('pause')) { if (e.code === 'Escape') pause(false); return; }
  if(e.code==="KeyE"&&(player.vine170||target?.r?.ys||player.gondola15||player.vehicle||player.passenger||(target?.building?.def.lab||target?.building?.def.studio)&&!mode)){if(!e.repeat)interact();return;}
  if (running && !mode && !photo && pass20?.key(e)) { e.preventDefault(); return; }
  if (mobs?.key(e)) { e.preventDefault(); return; }
  if(e.code==='KeyV'&&!e.repeat&&running&&!mode&&!places.kind){
   const near=aim152({range:2.45});
   if(near){player.swing=1;act({a:'strike152',id:near.wild,weapon:-1});return}
  }
  if (v25?.key(e)) { e.preventDefault(); return; }
  if (v24?.key(e)) { e.preventDefault(); return; }
  if (v22?.key(e)) { e.preventDefault(); return; }
  if (v17?.key(e)) { e.preventDefault(); return; }
  if (bp?.step === 'paste' && e.code === 'KeyR') { const mz = Math.max(...bp.list.map(c => c.dz)); bp.list = bp.list.map(c => ({ ...c, dx: mz - c.dz, dz: c.dx, r: (c.r + 1) % 4 })); toast('Bauplan gedreht'); e.preventDefault(); return; }
  if (v12?.key(e)) { e.preventDefault(); return; }
  if (v10?.key(e)) { e.preventDefault(); return; }
  if (e.code === 'KeyO') { social?.open(); return; }
  if (shown('trade') || shown('stats')) { if (e.code === 'Escape' || e.code === 'KeyU') { closeM('trade'); closeM('stats'); } return; }
  if (shown('emotes') || shown('achs')) { if (e.code === 'Escape' || e.code === 'KeyT') { closeM('emotes'); closeM('achs'); }
    const n = e.code.startsWith('Digit') ? (+e.code.slice(5) || 10) : 0; if (shown('emotes') && n) doEmote(EMOTES[n - 1].id); return; }
  if (e.code === 'Tab') { e.preventDefault(); toggleLuma(); return; }
  if (shown('luma')) { if (e.code === 'Escape') toggleLuma(false); return; }
  if (e.code === 'Enter' && coop.active) { e.preventDefault(); openM('chat'); $('chatIn').focus(); return; }
  if (e.code === 'Escape' && photo) { setPhoto(false); return; }
  if (e.code === 'Escape' && bp) { bp = null; ports.clear(); toast('Blaupause beendet'); return; }
  if (e.code === 'Escape' && !mode) { pause(true); return; }
  keys[e.code] = true;
  if (e.code === 'KeyE'&&(!e.repeat||target?.node)) interact();
  if (e.code === 'KeyM') toggleSound();
  if (e.code === 'KeyN') $('minimap').classList.toggle('hidden');
  if (e.code === 'KeyG') doPing();
  if(e.code==='KeyJ')showJournal();
  if (e.code === 'KeyT') { openEmotes(); return; }
  if (e.code === 'KeyY' && wfx.wishT > 0) { wfx.wishT = 0; act({ a: 'wish' }); return; }
  if (e.code === 'KeyU') { openStats(); return; }
  if (e.code === 'ShiftLeft' && settings.sprintToggle) { sprintOn = !sprintOn; }
  if (e.code === 'KeyV') { blueprintKey(); return; }
  if (e.code === 'KeyC' && voice.on) { voice.setMuted(!voice.muted); toast(voice.muted ? 'Mikrofon stumm' : 'Mikrofon an'); return; }
  if (e.code === 'KeyP') { setPhoto(!photo); return; }
  if (photo && (e.code === 'KeyF' || e.code === 'Enter')) { snapshot2('foto'); return; }
  if (!e.repeat && !photo && e.code==='KeyF') { throwSpear(); return; }
  if (!e.repeat && !photo && e.code==='KeyH') { if (!clima20?.drink()) eatFood(); return; }
  if (!photo && mode && e.code==='KeyQ') { nextGroup(); return; }
  if (e.code === 'KeyB') setMode(mode === 'build' || mode === 'remove' ? null : 'build', sel || unlocked()[0] || null);
  if (e.code === 'KeyX') setMode(mode === 'remove' ? null : 'remove');
  if (e.code === 'KeyR' && mode === 'build') { rot = (rot + 1) % 4; }
  if (e.code === 'Escape') setMode(null);
  if (mode && /^Digit[1-9]$/.test(e.code)) { const t = groupTools()[+e.code.slice(5) - 1]; if (t&&unlocked().includes(t)) setMode('build', t); }
  if (e.code === 'Space') e.preventDefault();
});
addEventListener('keyup', e => keys[e.code] = false);
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

let rdrag = null;
const cv = renderer.domElement;
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointermove', e => {
  mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  if (rdrag) { cam.yaw -= (e.clientX - rdrag[0]) * 0.006 * settings.sens; cam.pitch = Math.min(1.35, Math.max(cam.dist===0?-1.38:-.55, cam.pitch + (e.clientY - rdrag[1]) * 0.004 * settings.sens * (settings.invertY ? -1 : 1))); rdrag = [e.clientX, e.clientY]; }
  if(dragging&&mode==='build'&&lastDrag&&(BUILDINGS[sel].wall||sel==='strasse')){
    const t=hoverTile();if(!t)return;
    const [x,z]=lastDrag,dx=t[0]-x,dz=t[1]-z;
    if(!dx&&!dz)return;
    const axis=Math.abs(dx)>=Math.abs(dz)?0:1;
    if(BUILDINGS[sel].wall&&rot%2!==axis){
      const prev=world.at(x,z);
      if(prev?.type===sel&&prev===placed.at(-1)?.b)act({a:'rot',id:prev.id,r:axis});
      rot=axis;
    }
    for(let n=0;n<10&&lastDrag[axis]!==t[axis];n++){
      const next=[...lastDrag];next[axis]+=Math.sign(t[axis]-next[axis]);
      if(world.at(...next)?.type!==sel&&!tryPlace(...next,rot,true)&&!coop.isGuest)break;
      lastDrag=next;
    }
  }
  if (dragging && mode === 'build' && BUILDINGS[sel].kind === 'belt') {
    const t = hoverTile(); if (!t || !lastDrag) return;
    const dx = t[0] - lastDrag[0], dz = t[1] - lastDrag[1];
    if (Math.abs(dx) + Math.abs(dz) === 1) {
      const dir = DIRS.findIndex(([a, b]) => a === dx && b === dz);
      const prev = world.at(lastDrag[0], lastDrag[1]); if (prev && prev.def.kind === 'belt') act({ a: 'rot', id: prev.id, r: dir });
      rot = dir;
      const ex = world.at(t[0], t[1]);
      if (ex && ex.def.kind === 'belt') act({ a: 'rot', id: ex.id, r: dir }); else tryPlace(t[0], t[1], dir, true);
      lastDrag = t;
    } else if (Math.abs(dx) + Math.abs(dz) > 1) lastDrag = t;
  }
});
cv.addEventListener('pointerdown', e => {
  if(e.pointerType==='touch')mouse.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);
  if (e.button === 2 || (e.button === 0 && !mode && e.shiftKey)) { rdrag = [e.clientX, e.clientY]; return; }
  if (e.button !== 0) return;
  if (mode === 'build' && sel) {
    const t = hoverTile(); if (!t) return;
    const b = tryPlace(t[0], t[1], rot);
    if (BUILDINGS[sel].kind === 'belt'||BUILDINGS[sel].wall||sel==='strasse') { dragging = true; lastDrag = t; }
    return;
  }
  if (mode === 'remove') {
    const o = pickObject();
    if(o?.building?.def.block)o.building=world.stackAt(o.building.x,o.building.z).at(-1);
    if (o?.building) act({ a: 'remove', id: o.building.id });
    return;
  }
  const o = pickObject();
  if (o?.node && Math.hypot(o.node.x + .5 - player.pos.x, o.node.z + .5 - player.pos.z) < 3.2) { interact({ node: o.node }); return; }
  if (o?.building && Math.hypot(o.building.x + o.building.def.size / 2 - player.pos.x, o.building.z + o.building.def.size / 2 - player.pos.z) < 3.2) { interact({ building: o.building }); return; }
  if(e.pointerType!=='touch')rdrag = [e.clientX, e.clientY];
});
addEventListener('pointerup', () => { rdrag = null; dragging = false; lastDrag = null; });
cv.addEventListener('wheel',e=>{
  if(!running||!e.deltaY||camOverride)return;
  if(!photo&&cam.dist===0){if(e.deltaY>0)zoomView(false);return;}
  if(!photo&&e.deltaY<0&&cam.dist<=2.25){zoomView(true);return;}
  cam.dist=THREE.MathUtils.clamp((cam.dist||6)*(e.deltaY<0?.88:1.12),2.2,30);
},{passive:true});

function toggleSound() { sound.setEnabled(!sound.enabled); $('btnSound').textContent = sound.enabled ? 'Ton an' : 'Ton aus'; }
$('btnSound').onclick = toggleSound;
$('btnLuma').onclick = () => toggleLuma(true);
$('lumaX').onclick = () => toggleLuma(false);
$('btnBuild').onclick = () => setMode(mode ? null : 'build', sel || unlocked()[0] || null);
$('winX').onclick = () => $('win').classList.add('hidden');
$('win2X').onclick = () => $('win2').classList.add('hidden');

// ------------------------------------------------------------------ saving
const rooms=new Rooms(supabase,coop,()=>{
  const c=state.journey.district?.soc;
  return {...snapshot(),routes:offlineRoutes(world),baseline42:c?{money:state.money,arrivals:c.arrivals||0,months:state.journey.district.months,tech:c.tech.length,shops:c.civic?.shops||0}:null};
},d=>{
  if(!matchingEarth(d,rooms.code))throw Error('Zum Startort der Gruppe …');
  applySnap(d);sky.weatherTimer=120;
  const districtData=state.journey.district;
  if(districtData?.soc){
    syncPeople(districtData);transport(world,districtData);world.districtDirty=true;
    const base=d.baseline42,c=districtData.soc;
    if(base&&d.cityAge>=10)c.away42=(districtData.months-base.months)+' Monate · '+((c.arrivals||0)-base.arrivals)+' Einzüge · '+((c.civic?.shops||0)-base.shops)+' Betriebe · '+(c.tech.length-base.tech)+' Entdeckungen · '+(state.money-base.money)+' Taler';
    if(d.cityAge>=300)toast('Dauerwelt · '+Math.floor(d.cityAge/60)+' Minuten im Hintergrund. Stand im Stadt-Handy.');
  }
},toast);
let visiting=false, saveTimer = null;
function snapshot() {
  const d=state.journey.district;
  if(d?.soc&&d.soc.lines.length&&!coop.isGuest)transport(world,d);
  return { v: 1,wild152:wildlife15.sim.save(),geo13:earth.origin,civicTime:Date.now(), ...Object.fromEntries(['levy', 'duties', 'wallets', 'kits', 'kitQueue', 'blocks', 'hp', 'mobKills', 'surv', 'pass', 'passSeen', 'chapters'].map(k => [k, state[k]])), fluid: v24 ? v24.saveFluids() : state.fluid, ...Object.fromEntries(['fossils', 'museum', 'deepest', 'trade', 'arch', 'nyShown', 'moonbase', 'lift', 'city', 'taxDay', 'creative', 'droughtUntil', 'liftDay', 'quests', 'maps', 'projects', 'comets', 'station', 'stationDay', 'cometTry', 'boatBest', 'blueprints', 'qdone', 'paint'].map(k => [k, state[k]])), berg: state.berg, xmas: state.xmas, morse: state.morse, stars: state.stars, pmods: state.pmods, meteors: state.meteors, dive: state.dive, recipes: state.recipes, companion: state.companion, buff: state.buff, chest: state.chest, money: state.money, week:state.week, visited:state.visited, outposts:state.outposts, up: state.up, disc: state.disc, digWidth:DIGW, dig: v10?.saveDig(), journey:state.journey,satiety, ruinRecovered: state.ruinRecovered, story: state.story, team: state.team, moon: places ? places.base : state.moon, profile: { ach: [...ach.done], local: { ...ach.local, emotes: undefined, emotesList: [...ach.local.emotes] }, looks: { suit: settings.suit, visor: settings.visor, patch: settings.patch, pet: settings.pet } }, time: sky.time, inv: bags.total(state.inv), researched: state.researched, stats: state.stats, won: state.won, goals: state.goals, capsule: state.capsule, capsuleFixed: state.capsuleFixed, launched: state.launched, player: [player.pos.x, player.pos.z], feetY:player.pos.y, cam, world: world.serialize() }; }
// save slots: list, load, rename and delete worlds in the start menu
function updateSlotBtn() {
  $('mSlots').textContent = `💾 Speicherstand: ${slotName()}`; $('mSlots').disabled = false;
  if (!$('reset').dataset.sure) $('reset').textContent = `„${slotName()}“ löschen und neu beginnen`;
}
async function renderSlots() {
  const el = $('slotList'); el.innerHTML = '<small>Lädt …</small>';
  const list = await listSlots(); el.innerHTML = '';
  for (const s of list) {
    const on = s.n === activeSlot(), row = document.createElement('div'); row.className = 'slot' + (on ? ' on' : '');
    const when = s.savedAt ? new Date(s.savedAt).toLocaleString('de-CH', { dateStyle: 'short', timeStyle: 'short' }) : '';
    row.innerHTML = `<div class="i"><b></b><small>${s.used ? `${s.research} Erfindungen · ${when}${s.won ? ' · 🚀' : ''}` : 'Leer'}${on ? ' · aktiv' : ''}</small></div>`;
    row.querySelector('b').textContent = on ? slotName() : s.name;
    const btn = (t, c, f) => { const b = document.createElement('button'); b.textContent = t; if (c) b.className = c; b.onclick = f; row.appendChild(b); return b; };
    if (on) btn('Spielen', 'go', () => { $('slotsMenu').classList.add('hidden'); $('mMain').classList.remove('hidden'); $('play').click(); });
    else { btn(s.used ? 'Laden' : 'Neue Welt', 'go', () => useSlot(s.n)); if (!s.used) btn('🎨 Kreativ', '', () => { try { localStorage.setItem('vszs-creative-' + s.n, '1'); } catch { /* ignore */ } useSlot(s.n); }); }
    if (s.used || on) btn('✏️', '', async () => { const n = prompt('Name der Welt', on ? slotName() : s.name); if (n === null) return; await renameSlot(s.n, n); if (on && s.used) await doSave(); renderSlots(); updateSlotBtn(); });
    const empty=list.find(o=>!o.used&&o.n!==activeSlot()&&o.n!==s.n);
    const copies=await backups(s.n);
    if(copies.length)btn('Sicherungen','',()=>{
      if(!empty)return toast('Du brauchst einen freien Spielstand für die Kopie.');
      const pick=document.createElement('dialog');pick.id='base110';
      const title=document.createElement('p');title.textContent='Kopie auf freiem Platz '+empty.n+' anlegen';pick.append(title);
      for(const copy of copies){
        const button=document.createElement('button');button.textContent=new Date(copy.at).toLocaleString('de-CH');
        button.onclick=async()=>{try{
          if(!await restore120(copy.raw,empty.n)){title.textContent='Platz belegt oder Cloud nicht erreichbar.';return;}
          pick.close();renderSlots();
        }catch{title.textContent='Nicht genug lokaler Speicher.';}};
        pick.append(button);
      }
      const cancel=document.createElement('button');cancel.textContent='Zurück';cancel.onclick=()=>pick.close();pick.append(cancel);
      document.body.append(pick);pick.onclose=()=>pick.remove();pick.showModal();
    });
    if (s.used && !on) { const d = btn('🗑', 'del', async () => { if (!d.classList.contains('sure')) { d.classList.add('sure'); d.textContent = 'Wirklich?'; return; } await deleteSlot(s.n); renderSlots(); }); }
    el.appendChild(row);
  }
}
async function doSave(manual = false) {
  if(rooms.code){
    if(manual&&await rooms.commit())toast('Dauerwelt gespeichert');
    return;
  }
  if (coop.isGuest||visiting) return;
  const where = await saveGame(snapshot()); dirty = where==='Fehler';
  if(dirty)return toast('Speichern fehlgeschlagen',true);
  $('btnSave').textContent = where === 'cloud' ? 'In der Cloud gespeichert' : 'Lokal gespeichert';
  setTimeout(() => $('btnSave').textContent = 'Speichern', 2500);
  if (manual) toast(where === 'cloud' ? 'Spielstand in der Cloud gespeichert' : 'Spielstand auf diesem Gerät gespeichert');
}
function queueSave() { clearTimeout(saveTimer); saveTimer = setTimeout(() => doSave(), 3000); }
$('btnSave').onclick = () => doSave(true);
setInterval(() => { if (dirty && world && running) doSave(); }, 30000);
addEventListener('beforeunload', () => { if (world && player && running && !coop.isGuest && !visiting) cacheGame({...snapshot(),savedAt:new Date().toISOString()}); if (coop.active) coop.leave(); });

// ------------------------------------------------------------------ living world: machine effects, lights, ambience
const CAMPFIRE = new THREE.Vector3(3.5, height(3.5, 2.5), 2.5);
const meilerFx = new Map();
let campFire = null;
function updateFx(dt, time) {
  const lights=[];
  world.unpack14();
  if(state.journey.camp14){
  if (!campFire) campFire = new Fire(scene, CAMPFIRE.x, CAMPFIRE.y + 0.06, CAMPFIRE.z, 1.3, 0.3);
  campFire.update(dt, time, camera);
  lights.push({ p: CAMPFIRE.clone().setY(CAMPFIRE.y + 0.55), i: 1.4 * campFire.flick, c: '#ffa257' });
  if (Math.random() < dt * 5) particles.sparks(CAMPFIRE.x + (Math.random() - .5) * 0.2, CAMPFIRE.y + 0.6, CAMPFIRE.z + (Math.random() - .5) * 0.2, 1);
  if (Math.random() < dt * 5) particles.soft.spawn({ x: CAMPFIRE.x + (Math.random() - .5) * 0.15, y: CAMPFIRE.y + 1.05, z: CAMPFIRE.z + (Math.random() - .5) * 0.15,
    vx: 0.12 + Math.random() * 0.1, vy: 0.6 + Math.random() * 0.3, vz: (Math.random() - .5) * 0.1, life: 3.5 + Math.random() * 2, size: 0.18, grow: 0.4, drag: 0.4, r: 0.42, gg: 0.4, b: 0.39, a: 0.3 });
  }
  let fireD = state.journey.camp14?player.pos.distanceTo(CAMPFIRE):999, furnaceD = 99, rattleD = 99, wheelD = 99;
  const nightK = Math.max(0, Math.min(1, (0.75 - sky.day) / 0.5)); setWindowGlow(nightK);
  const pt=world.roofs.get(Math.floor(player.pos.x)+','+Math.floor(player.pos.z));
  const underRoof=!places?.kind&&cam.dist!==0&&!!pt&&player.pos.y<pt.y+WALL_H;
  for (const b of world.buildings) {
    const s = b.def.size, cx = b.x + s / 2, cz = b.z + s / 2, d = Math.hypot(player.pos.x - cx, player.pos.z - cz);
    if(b.def.vehicle&&d<55)parked19(b);
    if (ROOFS.has(b.type) || b.type === 'giebel') { const show = !(underRoof && d < 14); const o = b.obj.getObjectByName(b.type === 'giebel' ? 'gtop' : 'roof'); if (o && o.visible !== show) o.visible = show; }
    if(b.def.light&&!b.broken&&d<14){
      const [c,h,power]=b.def.light,fire=b.def.base==='fackel'||b.type==='fackel';
      const pulse=fire?1+.085*Math.sin(time*9+b.id)+.05*Math.sin(time*17):1;
      if(fire){const bulb=b.obj.getObjectByName('bulb');if(bulb)bulb.scale.y=1.3*pulse;}
      lights.push({p:new THREE.Vector3(cx,b.y+h,cz),i:power*pulse,c,steady:true});
    }
    if (b.type === 'laterne' && nightK > 0.2) { const a = -b.rot * Math.PI / 2; lights.push({ p: new THREE.Vector3(cx + .32 * Math.cos(a), b.y + 1.95, cz - .32 * Math.sin(a)), i: 1.3 * nightK, c: '#ffcf7a' }); }
    if ((b.type === 'kamin' || (b.def.hollow && s >= 3)) && d < 60 && Math.random() < dt * 1.5) {
      if (b.type === 'kamin') particles.smoke(cx, b.y + 4.6, cz, 0.5);
      else { const a = -b.rot * Math.PI / 2, lx = s / 2 * .45, lz = -s / 2 * .35, wx = cx + lx * Math.cos(a) + lz * Math.sin(a), wz = cz - lx * Math.sin(a) + lz * Math.cos(a);
        const top = .22 + 2.3 * (b.def.levels || 1), rise = Math.tan((b.def.levels || 1) > 1 ? .78 : .66) * s / 2; particles.smoke(wx, b.y + top + rise * (1 - .35) + rise * .55 + .55, wz, 0.5); } }
    b.fx = (b.fx || Math.random()) - dt;
    if (b.def.hollow && d < b.def.size + 3) { const inside = insideHouse(b, player.pos.x, player.pos.z) && player.pos.y < b.y + 2.4 * (b.def.levels || 1), low = inside && player.pos.y < b.y + 2.2; const r = b.obj.getObjectByName('roof'), u = b.obj.getObjectByName('upper'); if (r && r.visible === inside) r.visible = !inside; if (u && u.visible === low) u.visible = !low; }
    else if (b.def.hollow) { const o = b.obj.getObjectByName('roof'); if (o && !o.visible) { o.visible = true; const u = b.obj.getObjectByName('upper'); if (u) u.visible = true; } }
    const rot = -b.rot * Math.PI / 2, local = (lx, lz) => [cx + lx * Math.cos(rot) - lz * Math.sin(rot), cz + lx * Math.sin(rot) + lz * Math.cos(rot)];
    if (b.type === 'holzfaeller' && b.working && b.fx <= 0) { b.fx = 1.3; const [x, z] = local(0.5, 0.33); particles.chips(x, b.y + 0.45, z, '#C99560', 6); sound.chop(x, b.y + 0.4, z); }
    if (b.type === 'steinbruch' && b.working && b.fx <= 0) { b.fx = 1.6; particles.dust(cx, b.y + 0.3, cz, 6, '#b8b2a6'); sound.clink(cx, b.y + 0.3, cz); }
    if (b.type === 'erzmine') { const [x, z] = local(0.74, 0.4); lights.push({ p: new THREE.Vector3(x, b.y + 0.85, z), i: 0.7, c: '#ffcf7a' });
      if (b.working && b.fx <= 0) { b.fx = 2.2; sound.clink(cx, b.y, cz); particles.dust(...local(0.6, 0).slice(0, 1), b.y + 0.2, local(0.6, 0)[1], 4, '#7a6a5a'); } }
    if (b.type === 'meiler') { const m = meilerFx.get(b.id); if (m) { m.update(dt, time, camera); if (m.heat > 0.05) { lights.push({ p: m.lightPos, i: 0.8 * m.heat * m.fire.flick, c: '#ff7a3a' }); fireD = Math.min(fireD, d); } } }
    if (b.type === 'lehmofen') { if (b.working) { const [hx, hz] = local(-0.19, 0.19); if (b.fx <= 0) { b.fx = 0.2; particles.smoke(hx, b.y + 1.7, hz, 0.9); if (Math.random() < 0.3) particles.sparks(hx, b.y + 1.6, hz, 1); }
      const [gx, gz] = local(0.85, 0); lights.push({ p: new THREE.Vector3(gx, b.y + 0.4, gz), i: 1.2, c: '#ff8a3a' }); furnaceD = Math.min(furnaceD, d); }
      const gl = b.obj.getObjectByName('lehmofen_glut'); if (gl) gl.scale.setScalar(0.9 + Math.sin(time * 17 + b.id) * 0.06 + Math.random() * 0.05); }
    if (b.type === 'wasserrad') { wheelD = Math.min(wheelD, d); if (b.fx <= 0) { b.fx = 0.12; particles.splash(cx + (Math.random() - .5) * 0.6, cz + (Math.random() - .5) * 0.4, 2, 0.5); } }
    if (b.type === 'feld') { const w = b.obj.getObjectByName('feld_weizen'); if (w) w.scale.y = 0.25 + 0.75 * Math.min(1, b.timer / b.def.time + b.out.length * 0.2); }
    if (b.type === 'fischerei') { const r = b.obj.getObjectByName('fischerei_rute'); if (r) r.rotation.x = Math.sin(time * 1.3 + b.id) * 0.06 + (b.working && b.timer / b.def.time > 0.85 ? -0.25 : 0); }
    if (b.type === 'sternwarte') { const k = b.obj.getObjectByName('sternwarte_kuppel'); if (k) k.rotation.y = time * 0.05; }
    if (b.type === 'bronzeofen' && b.working) { if (b.fx <= 0) { b.fx = 0.25; particles.smoke(cx, b.y + 2.1, cz, 0.9); if (Math.random() < 0.4) particles.sparks(cx, b.y + 2, cz, 2); } lights.push({ p: new THREE.Vector3(cx, b.y + 0.6, cz), i: 1.3, c: '#ff9a4a' }); furnaceD = Math.min(furnaceD, d); }
    if (b.type === 'glasofen' && b.working) { if (b.fx <= 0) { b.fx = 0.25; const [hx, hz] = local(-0.19, 0.19); particles.smoke(hx, b.y + 1.7, hz, 0.5); } lights.push({ p: new THREE.Vector3(cx, b.y + 0.5, cz), i: 1, c: '#ffc070' }); furnaceD = Math.min(furnaceD, d); }
    if (b.broken && Math.random() < dt * 3) { particles.smoke(cx, b.y + 1, cz, 0.2); if (Math.random() < 0.3) particles.sparks(cx, b.y + 0.8, cz, 3); }
    if (b.flooded && Math.random() < dt * 2) particles.splash(cx + (Math.random() - .5) * s, cz + (Math.random() - .5) * s, 3, 0.3);
    if (b.def.kind === 'belt' && b.item && !b.stuck) rattleD = Math.min(rattleD, d);
    if (b.def.kind === 'belt' && b.item) b.item.mesh.position.y += Math.sin(time * 18 + b.id) * 0.01;
  }
  for (const [i] of burning) { const n = world.nodes[i]; if (n) { lights.push({ p: new THREE.Vector3(n.x + .5, height(n.x + .5, n.z + .5) + 1.4, n.z + .5), i: 2, c: '#ff8a3a' }); fireD = Math.min(fireD, Math.hypot(n.x - player.pos.x, n.z - player.pos.z)); } }
  if (capsuleLight) capsuleLight.intensity = 4 + Math.sin(time * 2) * 1.5;
  for (const b of world.buildings) if (b.lampOn) lights.push({ p: new THREE.Vector3(b.x + 0.9, b.y + 1.7, b.z + 0.5), i: 2.5, c: '#ffe2a0' });
  const inCave = places?.kind === 'cave'; if (inCave) lights.splice(0, lights.length, ...places.lightSpots); else if (places?.kind) lights.length = 0;
  // nearest light sources get the pooled point lights (flickering fire)
  lights.sort((a, b) => a.p.distanceToSquared(player.pos) - b.p.distanceToSquared(player.pos));
  const night = 1 - sky.day;
  lightPool.forEach((l, i) => { const L = lights[i]; if (!L) { l.intensity = 0; return; } l.position.copy(L.p); l.color.set(L.c);
    l.intensity = L.steady?L.i*(3+night*3):L.i * (0.85 + Math.sin(time * 11 + i) * 0.08 + Math.random() * 0.1) * (inCave ? 9 : 2 + night * 6); l.distance = inCave ? 16 : L.steady?6:9; });
  // ambience
  let trees = 0; for (const n of world.nodesNear('baum',player.pos.x,player.pos.z,21)) if (Math.abs(n.x - player.pos.x) < 14 && Math.abs(n.z - player.pos.z) < 14) trees++;
  const r = Math.hypot(player.pos.x, player.pos.z * 1.08);
  sound.update(dt, { day: sky.day, rain: sky.rain, biome:zone(player.pos.x,player.pos.z).id,nearRiver: earth.origin?(freshwater(player.pos.x,player.pos.z)?0:50):Math.max(0, riverDist(player.pos.x, player.pos.z) - 2), nearOcean: earth.origin?Math.max(0,player.pos.y*5):Math.max(0, R - 2 - r), altitude: Math.max(0, player.pos.y),
    fireD, furnaceD, rattleD, treesNear: trees, wheelD });
  // wind gusts move grass and trees harder in storms
  wind.uFeet.value.set(player.pos.x,player.pos.z);wind.uTime.value += dt; wind.uStrength.value = .45 + Math.min(3,(sky.wind??10)*.034) + Math.sin(time * 0.13) * 0.3;
  if (Math.random() < dt * (0.4 + sky.rain * 2)) { const a = Math.random() * 6.28, rr = 4 + Math.random() * 12; const x = player.pos.x + Math.cos(a) * rr, z = player.pos.z + Math.sin(a) * rr;
    if (inIsland(x, z)) particles.leaves(x, height(x, z) + 3 + Math.random() * 2, z, 1, Math.random() < 0.5 ? '#86B957' : '#C9A24E'); }
  if (sky.rain > 0.3 && Math.random() < dt * sky.rain * 40) { const x = player.pos.x + (Math.random() - .5) * 30, z = player.pos.z + (Math.random() - .5) * 30; if (height(x, z) < 0) particles.splash(x, z, 2, 0.25); }
}



// ------------------------------------------------------------------ Bronze Age systems: capsule, fire, flood, breakdowns, village, rocket
const CAPSULE = new THREE.Vector3(-2.5, 0, 2.5);
const burning = new Map();           // node index -> { fire, t, spread }
let ports = null, emotes = null, pet = null, race = null, photo = false, photoTgt = new THREE.Vector3(), selfieT = 0, achT = 1;
let ach = new Achievements();
const music = new Music(), stats = new Stats(), voice = new Voice(coop);
let sprintOn = false, fpsN = 0, fpsT = 0, cullT = 0;
let places = null, seasons = null, wfx = null, trader = null, storyT = 2, stamina = 1, bp = null, challenge = null, treasure = null, treasureObj = null, seasonInfo = { season: 0, winter: 0, growth: 1 }, landT = 0;
let winterT = 1, snowOn = false;
let story20 = null, clima20 = null, pass20 = null;
let v22 = null, v24 = null, v25 = null, mobs = null;
const addModel = (id, obj) => { TPL[id] = obj; };
let v10 = null, social = null, v12 = null, v17 = null, powerLines = null, camOverride = null;
let pfx = null, villagers = null, repairSigns = null, minimap = null, capsuleLight = null, floodHold = 0, floodWarned = false, hungerT = 60, launching = null;
function loadExtra(d) {
  earth.fill16=d.journey?.fill16;
  navigator35.clear();
  state.ruinRecovered=!!d.ruinRecovered;
  satiety = typeof d.satiety==='number' ? Math.max(0,Math.min(1,d.satiety)) : 1;
  state.week=d.week||null;state.visited=d.visited||[];state.outposts=d.outposts||{};
  state.money = d.money || 0; state.up = d.up || {}; state.disc = d.disc || {}; if (v10) { v10.applyUpgrades(); v10.renderMoney(); v10.loadDig(d.dig,d.digWidth); }
  for (const k of ['berg', 'xmas', 'morse', 'stars', 'pmods', 'meteors', 'dive', 'recipes', 'companion', 'buff', 'chest', ...['fluid', 'levy', 'duties', 'wallets', 'kits', 'kitQueue', 'blocks', 'hp', 'mobKills', 'chapters', ...(coop.isGuest?[]:['surv','pass','passSeen']), 'fossils', 'museum', 'deepest', 'trade', 'arch', 'nyShown', 'moonbase', 'lift', 'city', 'taxDay', 'creative', 'droughtUntil', 'liftDay', 'quests', 'maps', 'projects', 'comets', 'station', 'stationDay', 'cometTry', 'boatBest', 'blueprints', 'qdone', 'paint']]) if (d[k] !== undefined) state[k] = d[k];
  if (v17) setTimeout(() => { try { v17.afterLoad(); v22?.afterLoad(); v24?.afterLoad(); } catch (e) { reportErr(e); } }, 0);
  if (v12) setTimeout(() => { try { v12.afterLoad(); } catch (e) { reportErr(e); } }, 0);
  state.journey=d.journey||{};state.story = d.story || []; state.team = d.team || { i: 0, base: null }; state.moon = d.moon || null;
  if (d.profile && !coop.isGuest) { for (const a of d.profile.ach || []) ach.done.add(a); Object.assign(ach.local, d.profile.local || {}); for (const e of d.profile.local?.emotesList || []) ach.local.emotes.add(e); ach.save();
    if (d.profile.looks) Object.assign(settings, d.profile.looks); } state.capsule = d.capsule || { bronze: 0, glas: 0, kupfer: 0 }; state.capsuleFixed = !!d.capsuleFixed; state.launched = !!d.launched; if (state.capsuleFixed) capsuleGlow(); }
function capsuleGlow() {
  if (capsuleLight||!state.journey.camp14) return;
  capsuleLight = new THREE.PointLight('#7fe0ff', 6, 7, 1.6); capsuleLight.position.set(CAPSULE.x, height(CAPSULE.x, CAPSULE.z) + 1.4, CAPSULE.z); scene.add(capsuleLight);
  particles.sparks(CAPSULE.x, capsuleLight.position.y, CAPSULE.z, 30);
}
function ignite(i, remote = false) {
  const n = world.nodes[i]; if (!n || n.amount <= 0 || burning.has(i) || n.type !== 'baum') return;
  const gy = height(n.x + .5, n.z + .5);
  burning.set(i, { fire: new Fire(scene, n.x + .5, gy + 0.9, n.z + .5, 2.8 * n.baseScale, 0.6), t: 16 + Math.random() * 6, spread: 6 });
  n.obj.traverse(o => { if (o.isMesh) { o.userData.matB = o.material; o.material = CHAR; } });
  if (!remote) hostEv({ a: 'burn', i });
}
const CHAR = new THREE.MeshStandardMaterial({ color: '#2b2219', emissive: '#5a1a05', emissiveIntensity: 0.6, roughness: 1, flatShading: true });
function douse(i) { const f = burning.get(i); if (!f) return; f.fire.dispose(); burning.delete(i); const n = world.nodes[i];
  n?.obj.traverse(o => { if (o.isMesh && o.userData.matB) { o.material = o.userData.matB; delete o.userData.matB; } }); if (n) { particles.smoke(n.x + .5, height(n.x + .5, n.z + .5) + 1, n.z + .5, 0.2, 8); sound.splash(n.x + .5, 0, n.z + .5, 0.8); } }
function burnOut(i, remote = false) {
  const n = world.nodes[i]; douse(i); if (!n || n.amount <= 0) return;
  const scars=state.journey.scars194??=[];
  scars.push({x:n.x+.5,z:n.z+.5,t:sky.time});if(scars.length>64)scars.shift();
  world.depleted.add(n);world.resourceVersion++;n.amount = 0; n.regrow = 90; world.onDeplete(n, false); if (!remote) hostEv({ a: 'burnout', i });
}
function updateFires(dt) {
  const district=state.journey.district;
  if(!coop.isGuest&&district?.sites?.length){
    const station=(kind,x,z)=>district.sites.find(b=>b.kind===kind&&Math.hypot(b.x-x,b.z-z)<110&&district.staff.some(t=>t.active&&t.id===b.id));
    if(state.hp<.55&&state.hp>0&&!places.kind&&station(2,player.pos.x,player.pos.z)){
      player.rescue202=(player.rescue202||0)+dt;
      if(player.rescue202>8){state.hp=.8;toast('Rettungsdienst · versorgt');player.rescue202=0;dirty=true}
    }else player.rescue202=0;
    if(burning.size){
      const [i,f]=burning.entries().next().value,n=world.nodes[i],b=station(11,n.x,n.z);
      if(b){
        f.response=(f.response||0)+dt;
        if(f.response>2+Math.hypot(b.x-n.x,b.z-n.z)/10){
          douse(i);hostEv({a:'douse',i});toast('Feuerwehr · Brand gelöscht');
        }
      }
    }
  }
  for (const [i, f] of burning) {
    const n = world.nodes[i]; f.fire.update(dt, clock.elapsedTime, camera);
    if (Math.random() < dt * 6) particles.smoke(n.x + .5, height(n.x + .5, n.z + .5) + 2.6, n.z + .5, 0.15);
    if (Math.random() < dt * 8) particles.sparks(n.x + .5, height(n.x + .5, n.z + .5) + 1.6, n.z + .5, 2);
    if (coop.isGuest) continue;
    f.t -= dt * (1 + sky.rain * 0.6); f.spread -= dt*(1+(state.journey.district?.soc?.climate||0)*.006);
    if(f.spread<=0){
      f.spread=7;
      const angle=wind.uTime.value*.026,strength=wind.uStrength.value;
      for(const m of world.nodesNear('baum',n.x+.5,n.z+.5,4.8)){
        if(burning.size>=10)break;
        if(burning.has(m.idx))continue;
        const dx=m.x-n.x,dz=m.z-n.z,dist=Math.hypot(dx,dz);
        const alignment=(dx*Math.cos(angle)+dz*Math.sin(angle))/Math.max(.1,dist);
        if(dist<2.6+strength*alignment&&Math.random()<(.32+.2*alignment)*(1-sky.rain*.87))ignite(m.idx);
      }
    }
    if (f.t <= 0) burnOut(i);
  }
}
function lightningStrike() {
  if (coop.isGuest || !running || Math.random() > 0.4) return;
  const trees = world.nodes.filter(n => n.type === 'baum' && n.amount > 0 && Math.hypot(n.x - player.pos.x, n.z - player.pos.z) < 26);
  if (!trees.length) return;
  const n = trees[Math.floor(Math.random() * trees.length)]; ignite(n.idx);
  particles.sparks(n.x + .5, height(n.x + .5, n.z + .5) + 3, n.z + .5, 40);
  toast('Ein Blitz hat einen Baum getroffen! Lauf hin und drück E zum Löschen.', true);
}
const events60={
  warn:t=>toast('⚠ Naturereignis · '+t,true),
  steam:o=>particles.smoke(o.x,o.y+1.5,o.z,.38),
  slide:()=>{
    const {x,z}=player.pos;
    let best=.25,point;
    for(let a=Math.round(x)-9;a<x+9;a++)for(let b=Math.round(z)-9;b<z+9;b++){
      const drop=height(a,b)-height(a+1,b);
      if(drop>best&&Math.abs(a)<507&&Math.abs(b)<507&&!world.at(a,b)&&!world.at(a+1,b)){point=[a,b];best=drop;}
    }
    if(point){
      const [x,z]=point;
      for(const [a,s] of [[x,-1],[x+1,1]]){
        const q={x:a,z,s,p:2};v10?.remoteDig(q);hostEv({a:'dig',...q});particles.dust(a,height(a,z),z,22);
      }
    }
  }
};
let erosionTime=0;
function hostHazards(dt) {
  // Heavy rain erodes unbuilt banks, leaving foundations and existing excavations intact.
  if(sky.rain>.65&&(erosionTime+=dt)>8){
    erosionTime=0;
    const z0=Math.floor(Math.random()*123)-61;
    const [x,z]=earth.origin?riverBank(player.pos):[Math.round(-13+5*Math.sin(z0/9)+2*Math.sin(z0/4.3)+(Math.random()<.5?1.5:-1.5)),z0];
    if(Number.isFinite(x)&&!world.buildings.some(b=>Math.hypot(b.x-x,b.z-z)<5)&&!world.nodeTiles.has(x+','+z)){
      v10?.erosion(x,z);if(earth.origin)v24?.release(x,z,.19);hostEv({a:'erosion',x,z});dirty=true;
    }
  }
  // flood: long heavy rain lets the river rise
  if (sky.rain > 0.8&&!sky.wx?.snow) floodHold += dt; else floodHold = Math.max(0, floodHold - dt * 2);
  const target = sky.wind>=118?1.2:floodHold > 35 ? 0.42 : tide194(sky.time);
  world.floodLevel += (target - world.floodLevel) * Math.min(1, dt * 0.05);
  if (world.floodLevel > 0.15 && !floodWarned) { floodWarned = true; toast('Hochwasser! Gebäude am Fluss stehen still, bis das Wasser sinkt.', true); }
  if (world.floodLevel < 0.05) floodWarned = false;
  // machines wear out now and then
  for (const b of world.buildings) if (b.working && !b.broken && (b.def.kind === 'producer' || b.def.kind === 'crafter') && Math.random() < dt / 600) {
    b.broken = true; toast(`${b.def.name} ist kaputt gegangen. Geh hin und drück E zum Reparieren.`, true); hostEv({ a: 'broken', id: b.id }); }
  // villagers eat
  hungerT -= dt;
  if (hungerT <= 0 && villagers.count) { hungerT = 90; let need = villagers.count;
    for (const b of world.buildings) { if (need <= 0) break;
      if (['feld','fischerei','grillstelle'].includes(b.type)) while (need > 0 && b.out.length) { b.out.pop(); need--; }
      if (b.def.kind === 'storage') while (need > 0 && b.store.nahrung > 0) { b.store.nahrung--; need--; } }
    const fromInv = Math.min(need, state.inv.nahrung); state.inv.nahrung -= fromInv; need -= fromInv; const roast=Math.min(need,state.inv.braten); state.inv.braten-=roast; need-=roast; renderInv();
    const was = state.hungry; state.hungry = need > 0;
    if (state.hungry && !was) toast('Die Dorfbewohner haben Hunger! Baue ein Weizenfeld oder eine Fischerei.', true);
    if (!state.hungry && was) toast('Die Dorfbewohner sind satt und arbeiten wieder.'); }
}
function launch(b, local) {
  if (launching || state.launched) return;
  state.launched = true; dirty = true; if (local) { hostEv({ a: 'launch', id: b.id }); sendInv(true); queueSave(); }
  const fl = b.obj.getObjectByName('rakete_flamme'); if (fl) fl.visible = true;
  launching = { b, t: 0, y0: b.obj.position.y };
  toast('LUMA: „Countdown läuft. 3 … 2 … 1 … Zündung!“');
}
function updateLaunch(dt) {
  for (const b of world.buildings) if (b.type === 'rakete') { const fl = b.obj.getObjectByName('rakete_flamme'); if (fl && !launching) fl.visible = false; }
  if (!launching) return;
  const L = launching, b = L.b, s = b.def.size; L.t += dt;
  const cx = b.x + s / 2, cz = b.z + s / 2;
  const go = Math.max(0, L.t - 3), y = L.y0 + go * go * 1.6;
  b.obj.position.y = y;
  for (let i = 0; i < 4; i++) particles.soft.spawn({ x: cx + (Math.random() - .5) * 1.2, y: Math.max(L.y0 + 0.2, y - 0.3), z: cz + (Math.random() - .5) * 1.2, vx: (Math.random() - .5) * 3, vy: -1 - Math.random(), vz: (Math.random() - .5) * 3,
    life: 3 + Math.random() * 2, size: 0.5, grow: 1.2, drag: 0.8, r: 0.85, gg: 0.83, b: 0.8, a: 0.5 });
  particles.sparks(cx, y, cz, 3);
  if (sound.ctx && Math.random() < dt * 20) sound.burst({ dur: 0.3, gain: 0.25 / (1 + L.t * 0.05), freq: 200 + Math.random() * 300, filt: 'lowpass' });
  if (settings.shake) camera.position.x += (Math.random() - .5) * 0.15 * Math.max(0, 1 - go / 6); camera.position.y += (Math.random() - .5) * 0.1 * Math.max(0, 1 - go / 6);
  if (L.t > 11 && !L.done) { L.done = true; b.obj.visible = false; $('win2').classList.remove('hidden'); sound.jingle(); renderGoal(); }
}
// camera: trees between camera and astronaut fade out
const fadeMats = new Map(), faded = new Set();
function fadeMat(m) { let f = fadeMats.get(m); if (!f) { f = m.clone(); f.onBeforeCompile = m.onBeforeCompile; f.customProgramCacheKey = m.customProgramCacheKey; f.transparent = true; f.opacity = 0.28; f.depthWrite = false; fadeMats.set(m, f); } return f; }
function setFaded(n, on) { n.obj.traverse(o => { if (!o.isMesh) return; if (on) { if (!o.userData.mat0) o.userData.mat0 = o.material; o.material = fadeMat(o.userData.mat0); } else if (o.userData.mat0) { o.material = o.userData.mat0; delete o.userData.mat0; } }); }
const _fa = new THREE.Vector3(), _fb = new THREE.Vector3(), _fc = new THREE.Vector3(), _fd = new THREE.Vector3(); let fadeFrame = 0;
function updateCameraFade() {
  if (++fadeFrame % 3 || places?.kind) return;
  const a = camera.position, b = _fb.set(player.pos.x, player.pos.y + 1.2, player.pos.z), ab = _fa.copy(b).sub(a), L2 = ab.lengthSq(), now = new Set(), R2 = (Math.sqrt(L2) + 4) ** 2;
  for (const n of world.nodesNear('baum',player.pos.x,player.pos.z,Math.min(20,Math.sqrt(R2)))) {
    if (!n.obj.visible || burning.has(n.idx)) continue;
    const dx = n.x + .5 - player.pos.x, dz = n.z + .5 - player.pos.z; if (dx * dx + dz * dz > R2) continue;
    const c = _fc.set(n.x + .5, n.obj.position.y + (n.tropical?Math.min(6*n.obj.scale.y,Math.max(1,a.y-n.obj.position.y)):2), n.z + .5);
    const t = Math.max(0, Math.min(1, _fd.copy(c).sub(a).dot(ab) / L2)); if (t > 0.92) continue;
    if (c.distanceTo(_fd.copy(a).addScaledVector(ab, t)) < (n.tropical?3.1:2.2) * n.baseScale) now.add(n);
  }
  for(const slab of world.slabs.values()){
    if(player.pos.y>=slab.y-.36||cam.dist===0||sel==='ogboden'||BUILDINGS[sel]?.upper)continue;
    const c=_fc.set(slab.x+.5,slab.y,slab.z+.5);
    const t=Math.max(0,Math.min(1,_fd.copy(c).sub(a).dot(ab)/L2));
    if(c.distanceToSquared(_fd.copy(a).addScaledVector(ab,t))<2.56){
      now.add(slab);const above=world.upperAt(slab.x,slab.z);if(above)now.add(above);
    }
  }
  for(const roof of world.roofs.values()){
    if(cam.dist===0)continue;
    const c=_fc.set(roof.x+.5,roof.y+2.42,roof.z+.5);
    const t=Math.max(0,Math.min(1,_fd.copy(c).sub(a).dot(ab)/L2));
    if(c.distanceToSquared(_fd.copy(a).addScaledVector(ab,t))<2.25)now.add(roof);
  }
  for (const n of faded) if (!now.has(n)) setFaded(n, false);
  for (const n of now) if (!faded.has(n)) setFaded(n, true);
  faded.clear(); for (const n of now) faded.add(n);
}
// pings: G marks a spot for everyone
const pingObjs = [];
function makePing(x, z, name, color = '#ff5a4a') {
  const y = height(x, z), g = new THREE.Group(); g.position.set(x, Math.max(0, y), z);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.25, 6, 8, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  beam.position.y = 3; g.add(beam);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.65, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, toneMapped: false })); ring.position.y = 0.05; g.add(ring);
  const tag = nameTag(`${name}: hier!`); tag.position.y = 3.4; g.add(tag);
  scene.add(g); pingObjs.push({ g, ring, t: 15 }); minimap?.ping(x, z, color); sound.click();
}
function updatePings(dt) { for (const p of pingObjs) { p.t -= dt; p.ring.scale.setScalar(1 + (p.t % 1) * 0.6); p.g.children.forEach(c => { if (c.material) c.material.opacity = Math.min(0.8, p.t / 3) * (c === p.ring ? 1 : 0.55); }); if (p.t <= 0) scene.remove(p.g); }
  for (let i = pingObjs.length - 1; i >= 0; i--) if (pingObjs[i].t <= 0) pingObjs.splice(i, 1); }
function doPing() { const pt = pickTerrain(), x = pt ? pt.x : player.pos.x, z = pt ? pt.z : player.pos.z; makePing(x, z, settings.name, '#ffd23a'); coop.send('ping', { x, z, name: settings.name }); }
coop.on('ping', p => { makePing(p.x, p.z, p.name); toast(`${p.name} hat eine Stelle markiert`); });



// ------------------------------------------------------------------ v0.6: tunnels, moon, seasons, voice, trader, treasure, stats, blueprints
function fade(fn) { $('flash').style.background = '#000'; $('flash').classList.add('on'); setTimeout(() => { fn(); $('flash').classList.remove('on'); setTimeout(() => $('flash').style.background = '', 400); }, 350); }
function usePlace(t) {
  if (v10?.usePlace(t)) return;
  if (t.kind === 'leave') fade(() => { if (t.door !== undefined) places.door = t.door; places.leave(player); });
  if (t.kind === 'node') { const n = t.node; n.amount--; player.swing = 1; pfx.use('fels');
    particles.chips(n.x, player.pos.y + 0.5, n.z, n.item === 'gold' ? '#f0c040' : n.item === 'kristall' ? '#b48cff' : '#c8c8cc', 10); sound.clink(n.x, player.pos.y, n.z);
    collect(n.item, player.pos); if (n.amount <= 0) { n.obj.visible = false; n.regrow = 120; } }
  if (t.kind === 'base') { const take = (k, n) => { const m = Math.max(0, Math.min(n, state.inv[k] || 0)); if (m) { if (coop.isGuest) { coop.send('act', { a: { a: 'spend', k, n: m } }); state.inv[k] -= m; } else state.inv[k] -= m; } renderInv(); return m; };
    const r = places.build(take); state.moon = places.base; dirty = true;
    if (r === 'stage') { sound.jingle(); particles.sparks(player.pos.x, player.pos.y + 1, player.pos.z, 40); toast(`Mondbasis Stufe ${places.base.stage} fertig!`); } else toast('Teile zur Mondbasis gebracht'); }
}
function goMoon() { if(player.vehicle)journey.ride(player); fade(() => { places.enter('moon', player); toast('Willkommen auf dem Mond! Wenig Schwerkraft: Spring mal. Sammle Mondgestein und baue die Mondbasis.'); }); }
const CAVE_BG = new THREE.Color('#060504'), MOON_BG = new THREE.Color('#000000');
function placesLight() {
  const k = places.kind;
  sky.clouds.visible = !k; if (k) sky.rainLines.visible = false;
  scene.background = k === 'cave' ? CAVE_BG : k === 'moon' ? MOON_BG : null; sky.dome.visible = k !== 'cave' && k !== 'planet';
  if (k === 'cave') { const depth=THREE.MathUtils.smoothstep(24-Math.abs(player.pos.z),0,8);sun.intensity *= 1-.98*depth; hemi.intensity = .85-.45*depth; hemi.color.set('#ffd8b0'); hemi.groundColor.set('#3a2a20'); scene.fog.color.set('#0a0806'); scene.fog.near = 6; scene.fog.far = 38; }
  if (k === 'planet') v10?.light(sun, hemi, scene, renderer);
  if (k === 'moon') { sun.intensity = 3; sun.color.set('#ffffff'); hemi.intensity = 0.25; scene.fog.near = 900; scene.fog.far = 2000; renderer.toneMappingExposure = 1; }
  if(places.surface){
    const daylight=.19+.81*places.surface.day;
    scene.fog.near=36;scene.fog.far=103;
    if(k==='moon')scene.fog.color.set(0x02040b);
    scene.fog.color.multiplyScalar(daylight);sun.intensity*=daylight;hemi.intensity*=.5+.5*daylight;
  }
}
// extra animations: sprint, jump tuck, landing squash, idle variants, shiver in winter, wipe the visor in rain, look at the stars
function moreAnims(dt, moving, grounded, wet) {
  const { body, armL, armR, legL, legR } = player; if (!legL || player.emote) return;
  armL.rotation.x = armR.rotation.x = 0;
  landT=Math.max(0,landT-dt);
  animateRig(player,dt,grounded,wet,landT,places?.kind?null:world);
  if(wet||player.windup>0||!grounded)return;
  if (moving || player.swing > 0) return;
  const i = player.idle || 0, k = Math.floor(i / 10) % 4, ph = i % 10;
  if (i < 4) return;
  if (seasonInfo.winter > 0.5 && !places?.kind) { body.rotation.y = Math.sin(clock.elapsedTime * 40) * 0.03; armL.rotation.z = 0.6; armR.rotation.z = 0.6; armL.rotation.x = 0.8; armR.rotation.x = -0.8; return; }
  if (sky.rain > 0.4 && !places?.kind && ph < 2.5) { armR.rotation.z = 2.3; armR.rotation.x = -0.5 + Math.sin(i * 8) * 0.5; return; }
  if ((1 - sky.day) > 0.7 && !places?.kind) { body.rotation.z = 0.35; return; }   // gaze at the stars
  if (k === 1 && ph < 2.5) { armL.rotation.z = 2.9; armR.rotation.z = 2.9; body.rotation.z = 0.12; }       // stretch
  if (k === 3 && ph < 2) { body.rotation.y = Math.sin(ph * 3) * 0.5; }                                      // look around
}
function v6Tick(dt, t) {
  places.update(dt, t, camera);
  seasonInfo = seasons.update(dt, sky.time / 600, player.pos, sky.rain);
  const under=places.kind||player.pos.y<roof193(player.pos.x,player.pos.z)-2||v12?.diving||covered15(state.journey,player.pos)||cellAt(state.journey,player.pos)||houseAt()||world.roofs?.has(Math.floor(player.pos.x)+','+Math.floor(player.pos.z))||player.gondola15;
  if(under){sky.rainLines.visible=false;seasons.snow.visible=false}
  water.material.uniforms.uIce.value = seasonInfo.winter;earth.snow=terrain.cover.value=state.journey.world50?.snow||0;
  terrain.wet120.value=THREE.MathUtils.damp(terrain.wet120.value,sky.rain*(1-seasonInfo.winter),sky.rain>.1?.28:.028,dt);
  $('clock').dataset.season = seasons.name;
  const wev = wfx.update(dt, { rain: sky.rain, night: 1 - sky.day, hour: sky.hour, center: player.pos, camera });
  if (wev === 'star' && !places.kind) toast('Eine Sternschnuppe! Drück schnell Y und wünsch dir was.');
  if (wev === 'rainbow' && !places.kind) { toast('Ein Regenbogen!'); ach.bump('rainbow'); }
  const tev = world.buildings.some(b=>b.type==='handelshafen'||b.type==='hafen')?trader.update(dt, t):null;
  if (tev === 'arrive') toast('Ein Händler-Schiff hat am Südstrand angelegt! Geh hin und drück E zum Tauschen.');
  if (tev === 'leave') toast('Das Händler-Schiff legt wieder ab.');
  voice.selfEcho = settings.selfEcho;
  voice.update({ pos: player.pos, face: player.face, env: places.kind || '' }, coop.peers);
  if (voice.on) $('micIcon').classList.toggle('on', voice.speaking), $('micIcon').classList.toggle('muted', voice.muted);
  $('micIcon').classList.toggle('hidden', !voice.on);
  // story radio
  storyT -= dt; if (storyT <= 0) { storyT = 2; const ctx = { ...state, stats: state.stats, moonStage: places.base.stage };
    const i = STORY.findIndex((st, k) => !state.story.includes(k) && st.when(ctx)); if (i >= 0) { state.story.push(i); radio(STORY[i].t, STORY[i].m); dirty = true; } }
  // team goal
  const tg = TEAM_GOALS[state.team.i % TEAM_GOALS.length]; if (state.team.base === null) state.team.base = state.stats[tg.key] || 0;
  const prog = (state.stats[tg.key] || 0) - state.team.base;
  $('team').innerHTML = `<span>Teamziel:</span> ${tg.name} <b>${Math.min(prog, tg.n)}/${tg.n}</b>`;
  if (prog >= tg.n && !coop.isGuest) { for (const [k, v] of Object.entries(tg.reward)) give(k, v, false); toast(`Teamziel geschafft! Belohnung: ${Object.entries(tg.reward).map(([k, v]) => `${v} ${ITEMS[k].name}`).join(', ')}`); sound.jingle(); state.team = { i: state.team.i + 1, base: null }; }
  // challenge
  if (challenge) { challenge.t -= dt; const got = (state.stats.made_kupfer || 0) - challenge.base;
    $('race').classList.remove('hidden'); $('race').innerHTML = `<b>${fmtTime(Math.max(0, challenge.t))}</b><span>Herausforderung: ${got} Kupfer hergestellt</span>`;
    if (challenge.t <= 0) { const best = +(localStorage.getItem('vszs-chal') || 0); toast(`Zeit um! ${got} Kupfer in 10 Minuten${got > best ? ' · Neuer Rekord!' : ''}`); if (got > best) localStorage.setItem('vszs-chal', got);
      if (coop.active) coop.send('chat', { name: '🏆 ' + settings.name, text: `Herausforderung: ${got} Kupfer` }); challenge = null; setTimeout(() => $('race').classList.add('hidden'), 4000); } }
  // treasure hunt: warmer / colder
  if (!coop.isGuest && treasure === null && !newTreasure.pending) { newTreasure.pending = true; setTimeout(() => newTreasure(), 90000); }
  if (treasure && !places.kind) { const d = Math.hypot(treasure.x - player.pos.x, treasure.z - player.pos.z);
    $('hunt').classList.remove('hidden'); $('hunt').innerHTML = `Schatzsuche: <b>${d < 4 ? 'brennend heiss!' : d < 10 ? 'heiss' : d < 25 ? 'warm' : d < 50 ? 'kalt' : 'eiskalt'}</b>`;
    if (treasureObj) treasureObj.visible = d < 6; } else $('hunt').classList.add('hidden');
  // lamps
  for (const b of world.buildings) if (b.type === 'lampe') { const on = (1 - sky.day) > 0.4 && world.hasElec(b); const L = b.obj.getObjectByName('lampe_licht'); if (L) L.material.emissiveIntensity = on ? 3 : 0; b.lampOn = on; }
  // villagers' wishes when you stand next to them
  if (!places.kind) for (const v of villagers.list) if (v.pos.distanceTo(player.pos) < 1.8 && !v.wishShown) { v.wishShown = 30; const wish = ['brunnen', 'markt', 'schule', 'feld'].find(w => !world.buildings.some(b => b.type === w));
    toast(`${v.name}: ${wish ? `„Ich wünsche mir einen ${BUILDINGS[wish].name}!“` : '„Danke, wir haben alles, was wir brauchen!“'}`); }
  for (const v of villagers.list) if (v.wishShown > 0) v.wishShown -= dt;
}
function radio(who, msg) { const el = $('radio'); el.innerHTML = `<div class="who">📻 ${who}</div><div class="msg"></div>`; el.classList.remove('hidden'); const m = el.querySelector('.msg'); let i = 0;
  clearInterval(radio.iv); radio.iv = setInterval(() => { m.textContent = msg.slice(0, ++i); if (i % 3 === 0) sound.click(); if (i >= msg.length) { clearInterval(radio.iv); setTimeout(() => el.classList.add('hidden'), 9000); } }, 28); }
function openTrader() {
  $('tradeList').innerHTML = trader.offers.map((o, i) => `<div class="offer"><span>${o.wn} ${ITEMS[o.w].name}</span><b>→</b><span>${o.gn} ${ITEMS[o.g].name}</span><button data-o="${i}" ${state.inv[o.w] >= o.wn ? '' : 'disabled'}>Tauschen</button></div>`).join('');
  $('tradeList').querySelectorAll('[data-o]').forEach(b => b.onclick = () => { act({ a: 'trade', i: +b.dataset.o }); setTimeout(openTrader, 300); });
  openM('trade');
}
function setTreasure(p) { treasure = p ? { x: p.x, z: p.z } : null; if (treasureObj) { scene.remove(treasureObj); treasureObj = null; }
  if (treasure) { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: '#6a4a2a', flatShading: true });
    g.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.06), m), {})); g.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.5), m), {}));
    g.position.set(treasure.x, height(treasure.x, treasure.z) + 0.04, treasure.z); g.rotation.y = 0.78; g.visible = false; scene.add(g); treasureObj = g; } }
function newTreasure() { newTreasure.pending = false; if (coop.isGuest || treasure) return;
  for (let k = 0; k < 50; k++) { const x = (Math.random() * 2 - 1) * R * 0.8, z = (Math.random() * 2 - 1) * R * 0.8;
    if (!reserved(x,z) && inIsland(x, z) && height(x, z) > 0.4 && !isWater(x, z)) { setTreasure({ x, z }); coop.send('treasure', { x, z }); toast('LUMA: „Ich habe eine Metall-Signatur im Boden entdeckt. Schatzsuche! Folge der Anzeige: warm oder kalt.“'); return; } } }
function renderFactory(){
 stats.draw($('statsCanvas'));dashboard($('factoryStatus'),world,player);
}
function openStats() { renderFactory(); openM('stats'); clearInterval(openStats.iv); openStats.iv = setInterval(() => { if (!shown('stats')) clearInterval(openStats.iv); else renderFactory(); }, 1000); }
function startChallenge(local) { challenge = { t: 600, base: state.stats.made_kupfer || 0 }; toast('Herausforderung: Stellt in 10 Minuten so viel Kupfer her wie möglich!'); if (local && coop.active) coop.send('chat', { name: '🏆 ' + settings.name, text: 'startet eine Herausforderung: 10 Minuten Kupfer!' }); }
// blueprints: V, then click two corners to copy; click again to paste the copy (Esc ends)
function blueprintKey() {
  if (mode) setMode(null);
  bp = { step: 'a' }; toast('Blaupause: Klicke auf die erste Ecke des Bereichs, den du kopieren willst.');
}
cv.addEventListener('pointerdown', e => {
  if (!bp || e.button !== 0) return; if(e.pointerType==='touch')mouse.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1); const t = hoverTile(); if (!t) return; e.stopImmediatePropagation();
  if (bp.step === 'a') { bp.a = t; bp.step = 'b'; toast('Jetzt die zweite Ecke anklicken.'); return; }
  if (bp.step === 'b') { const [x0, x1] = [Math.min(bp.a[0], t[0]), Math.max(bp.a[0], t[0])], [z0, z1] = [Math.min(bp.a[1], t[1]), Math.max(bp.a[1], t[1])];
    bp.list = world.buildings.filter(b => b.x >= x0 && b.z >= z0 && b.x + b.def.size - 1 <= x1 && b.z + b.def.size - 1 <= z1 && unlocked().includes(b.type)).map(b => ({ t: b.type, dx: b.x - x0, dz: b.z - z0, recipe:b.recipe,rule:b.rule,r: b.rot }));
    if (!bp.list.length) { toast('Da sind keine Gebäude drin.', true); bp = null; return; }
    bp.step = 'paste'; v17?.saveBlueprint(bp.list.map(c => ({ ...c }))); toast(`${bp.list.length} Gebäude kopiert und als Bauplan gespeichert (🎮 Spiele). Klicke dorthin, wo die Kopie hin soll. R dreht, Esc beendet.`); return; }
  if(bp.step==='paste'&&!e.shiftKey){
    const parts=bp.list.map(c=>({...c,x:t[0]+c.dx,z:t[1]+c.dz}));
    const port=world.buildings.find(b=>b.type==='bauport'&&!b.broken&&Math.hypot(player.pos.x-b.x-.5,player.pos.z-b.z-.5)<=30&&parts.every(p=>Math.hypot(p.x-b.x,p.z-b.z)<=b.def.radius)&&!(b.jobsLeft??b.jobs?.length));
    if(port){act({a:'buildPlan',id:port.id,parts});bp=null;return;}
  }
  if (bp.step === 'paste') { let ok = 0, fail = 0; for (const c of bp.list) { const x = t[0] + c.dx, z = t[1] + c.dz;
      if (world.canPlace(c.t, x, z) || !canAfford(costFor(BUILDINGS[c.t].cost, 'build', jobOf(null)))) { fail++; continue; }
      if (coop.isGuest) coop.send('act', { a: { a: 'place', t: c.t, x, z, r: c.r } }); else applyAct({ a: 'place', t: c.t, x, z, r: c.r }, null); ok++; }
    toast(`${ok} Gebäude gebaut${fail ? `, ${fail} passten nicht oder zu wenig Material` : ''}.`); }
}, true);

// ------------------------------------------------------------------ v0.5: emotes, photo mode, suit, pet, race, achievements, music
function doEmote(id) {
  closeM('emotes'); if (photo) return;
  emotes.play(player, id); ach.bump('emote', id); coop.send('emote', { id });
  if (id === 'selfie') selfieT = 1.3;
  if (id === 'highfive') for (const a of avatars.values()) if (a.emote?.id === 'highfive' && a.obj.position.distanceTo(player.obj.position) < 3) highFive(a);
}
function highFive(a) {
  const m = a.obj.position.clone().add(player.obj.position).multiplyScalar(0.5); particles.sparks(m.x, m.y + 2, m.z, 40); sound.jingle(); toast('High Five! 🙌'); ach.bump('highfive');
}
function openEmotes() {
  $('emoteRing').innerHTML = EMOTES.map((e, i) => { const a = i / EMOTES.length * Math.PI * 2 - Math.PI / 2;
    return `<button data-e="${e.id}" style="left:${50 + Math.cos(a) * 38}%;top:${50 + Math.sin(a) * 38}%"><span>${e.icon}</span><b>${e.name}</b><em>${(i + 1) % 10}</em></button>`; }).join('') + '<div class="mid">Emote<br><small>T oder Esc schliessen</small></div>';
  $('emoteRing').querySelectorAll('[data-e]').forEach(b => b.onclick = () => doEmote(b.dataset.e));
  openM('emotes');
}
function setPhoto(on) {
  photo = on; document.body.classList.toggle('photo', on);
  if(on&&cam.dist===0)zoomView(false);
  if (on) { photoTgt.set(player.pos.x, player.pos.y + 1.3, player.pos.z); setMode(null); toast('Fotomodus: WASD fliegen, Q/E hoch/runter, Maus drehen, F oder Enter: Foto, Esc: zurück'); }
}
function snapshot2(kind) {
  const hide = document.body.classList.contains('photo');
  renderer.render(scene, camera);
  const url = renderer.domElement.toDataURL('image/jpeg', 0.92), a = document.createElement('a');
  a.href = url; a.download = `vom-stein-zu-den-sternen-${kind}-${Date.now()}.jpg`; a.click();
  ach.bump('photos'); sound.click(); $('flash').classList.add('on'); setTimeout(() => $('flash').classList.remove('on'), 150);
  if (!hide) toast('Foto gespeichert (Download)');
}
// suit editor
SUIT_COLORS.push(...skins);
const suitHex = () => (SUIT_COLORS.find(c => c.id === settings.suit) || SUIT_COLORS[0]).c;
function tintSuit(obj, hex) {
  const col = new THREE.Color(hex);
  obj.traverse(m => { if (!m.isMesh || m.userData.fixedColor || m.material.name?.startsWith('visor')) return;
    if (!m.userData.base) { m.material = m.material.clone(); m.userData.base = m.material.color.clone(); }
    const b = m.userData.base; if (b.r > 0.55 && b.g > 0.55 && b.b > 0.55) m.material.color.copy(b).multiply(col); });
}
let dressing;
function updateDressing(key){
 if(!dressing)return;
 $('suitLabel').textContent=SUIT_COLORS.find(s=>s.id===settings.suit)?.name||'Anzug';
 dressing.sync(settings,suitHex(),(VISORS.find(v=>v.id===settings.visor)||VISORS[0]).c,key);
 try { applyCustom(dressing.actor, settings.custom); applyPaint(dressing.actor, settings.paint, true); } catch (e) { console.warn(e); }
}
function showSection(section){
 for(const b of document.querySelectorAll('[data-section]')){
   const on=b.dataset.section===section;
   b.setAttribute('aria-pressed',on);$(b.dataset.section).classList.toggle('hidden',!on);
 }
 $('dressScroll').scrollTop=0;
 if(section!=='posePanel')dressing?.stop();
}
function applySuit() {
  if (!player) return;
  tintSuit(player.obj, suitHex());trim(player,suitHex());
  const v = VISORS.find(x => x.id === settings.visor) || VISORS[0]; pfx?.setVisor(v.c); pfx?.setPatch(settings.patch);
  pet?.set(settings.pet);
  try { applyCustom(player, settings.custom); applyPaint(player, settings.paint, true); } catch (e) { console.warn('avatar', e); }
}
function renderLooks() {
  const sw = (list, key, kind) => list.map(x => { const ok = ach.has(x.ach), r = ACH.find(a => a.id === x.ach);
    return `<button class="sw ${settings[key] === x.id ? 'on' : ''} ${ok ? '' : 'locked'}" data-k="${key}" data-v="${x.id}" title="${ok ? x.name : 'Gesperrt: Erfolg „' + r.name + '“ (' + r.desc + ')'}">${kind === 'c' ? `<i style="background:${x.c}"></i>` : ''}${x.name}${ok ? '' : ' 🔒'}</button>`; }).join('');
  $('looks').innerHTML = `<div class="k">Ganzkörper-Skins</div><div class="sws">${sw(bodies,'suit','c')}</div><div class="k">Klassische Anzüge</div><div class="sws">${sw(SUIT_COLORS.filter(x=>!bodies.includes(x)), 'suit', 'c')}</div><div class="k">Visier</div><div class="sws">${sw(VISORS, 'visor', 'c')}</div>
    <div class="k">Abzeichen</div><div class="sws">${sw(PATCHES, 'patch')}</div><div class="k">Begleiter</div><div class="sws">${sw(PETS, 'pet')}</div><div id="avStudio"></div><div id="avPaint"></div>`;
  settings.custom = { ...CUSTOM0, ...(settings.custom || {}) };
  const cp = customPanel(settings.custom, (c, rerender) => { settings.custom = c; try{localStorage.setItem('vszs-settings',JSON.stringify(settings));}catch{} applySuit(); updateDressing('custom'); if (rerender) renderLooks(); if(running&&!visiting){dirty=true;queueSave();} });
  $('avStudio').innerHTML = cp.html; cp.bind($('avStudio'));
  const pp = paintPanel(url => { settings.paint = url; try{localStorage.setItem('vszs-settings',JSON.stringify(settings));}catch{ toast('Die Zeichnung ist zu gross zum Speichern.', true); }
    applyPaint(player, url, true); if (dressing) applyPaint(dressing.actor, url, true); if (coop.active) coop.send('paint', { url }); });
  $('avPaint').innerHTML = pp.html; pp.bind($('avPaint'));
  $('looks').querySelectorAll('.sw[data-k]').forEach(b => b.onclick = () => { if (b.classList.contains('locked')) { toast(b.title, true); return; } settings[b.dataset.k] = b.dataset.v;
    try{localStorage.setItem('vszs-settings',JSON.stringify(settings));}catch{}
    applySuit();updateDressing(b.dataset.k);renderLooks();if(running&&!visiting){dirty=true;queueSave();} });
}
function openAchs() {
  $('achList').innerHTML = ACH.map(a => `<div class="ach ${ach.has(a.id) ? 'got' : ''}"><b>${ach.has(a.id) ? '🏆' : '🔒'} ${a.name}</b><span>${a.desc}</span><em>Belohnung: ${a.reward}</em></div>`).join('');
  $('achCount').textContent = `${ACH.filter(a => ach.has(a.id)).length} von ${ACH.length}`;
  openM('achs');
}
function startRace(local) {
  race.start(); $('race').classList.remove('hidden'); setPhoto(false);
  if (local && coop.active) coop.send('race', { name: settings.name });
  toast('Wettrennen! Lauf durch alle 12 Ringe, der grüne ist der nächste.');
}
function extrasTick(dt, t) {
  boarding(scene,world,player,state,sky,!places?.kind,passenger170);
  localNature(scene,world,player,sky,dt,height,freshwater,particles,!places?.kind,state.journey.life170?.trees,state.journey.region180?.wave);
  if(sound.echo){
   const wet=places?.kind==='cave'||!!document.getElementById('desk162')?.querySelector('canvas');
   if(sound.wasWet!==wet){sound.wasWet=wet;sound.echo.gain.setTargetAtTime(wet?.25:0,sound.ctx.currentTime,.1)}
  }
  if(!places?.kind){
   if(!coop.isGuest&&state.journey.port162?.trip){
    track162(state,world,player);
    for(const peer of coop.peers.values())if(peer.pos&&!peer.pos.env)track162(state,world,peer.pos);
   }
   if(!coop.isGuest){
    tick170(state,dt);service(state,world,player,dt);
    for(const peer of coop.peers.values())service(state,world,peer.pos,dt);
   }
   instruments(state,player,dt);
   fieldTick(state,world,player,sky,dt,toast);
  }
  if (settings.custom?.on) animateCustom(player, t, player.speed || 0);
  for (const a of avatars.values()) if (a.cj && a.cj !== 'null') animateCustom(a, t, a.speed || 0);
  emotes.update(dt, t);
  const petName = { roboter: 'Dein Roboter', fuchs: 'Dein Fuchs', hund: 'Dein Hund', katze: 'Deine Katze' }[settings.pet] || 'Dein Begleiter';
  let petHome = null;
  if (!places?.kind && sky.day < 0.25 && !player.vehicle) { let bd = 40; for (const b of world.buildings) if (b.def.hollow) { const s = b.def.size, d = Math.hypot(b.x + s / 2 - player.pos.x, b.z + s / 2 - player.pos.z); if (d < bd) { bd = d; const a = -b.rot * Math.PI / 2, lx = s / 2 - .6, lz = -s / 2 + .7; petHome = new THREE.Vector3(b.x + s / 2 + lx * Math.cos(a) + lz * Math.sin(a), b.y + .22, b.z + s / 2 - lx * Math.sin(a) + lz * Math.cos(a)); } } }
  pet.update(dt, t, player, (x, z) => {
    if (Math.random() < 0.1 && v17?.addMap()) { toast(`${petName} hat eine alte Schatzkarte ausgegraben! (Taste I → Schatzkarten)`); return; }
    const k = ['holz', 'stein', 'erz', 'kohle', 'sand'][Math.floor(Math.random() * 5)];
    physics.spawn(k, { x, y: height(x, z) + 0.4, z }, { x: (player.pos.x - x) * 0.8, y: 3, z: (player.pos.z - z) * 0.8 });
    toast(`${petName} hat ${ITEMS[k].name} gefunden!`); }, particles, petHome);
  ports.update(t);
  // music follows day/night and epoch
  const ep = RESEARCH.some(r => r.epoch === 3 && state.researched.includes(r.id)) ? 3 : RESEARCH.some(r => r.epoch === 2 && state.researched.includes(r.id)) ? 2 : 1;
  music.setOn(sound.enabled); music.update(1 - sky.day, ep, places.kind === 'planet' ? v10?.planet?.p.biome.id : places.kind);
  // selfie: swing the camera in front of the astronaut, take the picture, swing back
  if (selfieT > 0) { selfieT -= dt; if (selfieT > 0.4) { cam.yaw += (player.face + Math.PI / 2 - 0.5 - cam.yaw) * Math.min(1, dt * 4); cam._d = cam._d ?? cam.dist; cam.dist += (3.2 - cam.dist) * Math.min(1, dt * 4); }
    else if (!cam._shot) { cam._shot = true; snapshot2('selfie'); } if (selfieT <= 0) { cam.dist = cam._d ?? cam.dist; delete cam._d; delete cam._shot; } }
  // race
  const ev = race.update(dt, player.pos);
  if (race.active || ev) { $('race').innerHTML = race.t < 0 ? `<b>${Math.ceil(-race.t)}</b>` : `<b>${fmtTime(Math.max(0, race.t))}</b><span>Ring ${Math.min(race.i + 1, 12)} / 12${race.best ? ` · Rekord ${fmtTime(race.best)}` : ''}</span>`; }
  if (ev?.startsWith('count')) sound.click(); if (ev === 'go') { sound.jingle(); toast('LOS!'); } if (ev === 'checkpoint') sound.pop(player.pos.x, player.pos.y, player.pos.z);
  if (ev === 'checkpoint' && race.next) minimap.ping(race.next.x, race.next.z, '#7dff6a');
  if (ev === 'go') minimap.ping(race.next.x, race.next.z, '#7dff6a');
  if (ev === 'finish') { sound.jingle(); toast(`Ziel! ${fmtTime(race.time)}${race.record ? ' · Neuer Rekord!' : ''}`); ach.bump('raced'); if (!ach.local.bestRace || race.time < ach.local.bestRace) ach.local.bestRace = race.time; ach.save();
    if (coop.active) coop.send('chat', { name: '🏁 ' + settings.name, text: `Ziel in ${fmtTime(race.time)}` }); setTimeout(() => $('race').classList.add('hidden'), 4000); }
  // achievements
  achT -= dt; if (achT <= 0) { achT = 1; for (const a of ach.check({ state, stats: state.stats, world })) { sound.jingle(); toast(`🏆 Erfolg: ${a.name} · Belohnung: ${a.reward}`); renderLooks(); } }
}

// ------------------------------------------------------------------ co-op
let lastInv = '', invT = 0, syncT = 0, posT = 0;
let lastDistrict37=-1,lastWorld50=-Infinity;
function sendInv(force = false) {
  if (!coop.isHost||!coop.peers.size) return;
  const shareCity=force||!state.journey.district||lastDistrict37!==state.journey.district.months;
  const journey={...state.journey};
  if(!shareCity)delete journey.district;
  if(force||performance.now()-lastWorld50>2000)lastWorld50=performance.now();
  else delete journey.world50;
  lastDistrict37=state.journey.district?.months;
  const j = JSON.stringify({ bags:bags.all(),money:state.money,levy:state.levy,duties:state.duties,wallets:state.wallets,journey,inv: state.inv, researched: state.researched, stats: state.stats, won: state.won, goals: state.goals, capsule: state.capsule, capsuleFixed: state.capsuleFixed, launched: state.launched, hungry: state.hungry });
  if (!force && j === lastInv) return; lastInv = j; coop.send('inv', JSON.parse(j));
}
function sendSync(force=false) {
  if (!coop.isHost) return;
  const pk = { ...changes.packet(world,force), time: sky.time, rain: sky.rainTarget, flood: world.floodLevel, broken: world.buildings.filter(b => b.broken).map(b => b.id) };
  // a full world can be several hundred KB: send it in parts so the realtime server does not drop the connection
  if (pk.b.length > 120) { const rows = pk.b, keep = pk.delta ? null : rows.map(r => r.id); for (let i = 0; i < rows.length; i += 120) { const last = i + 120 >= rows.length;
      coop.send('sync', { ...pk, b: rows.slice(i, i + 120), delta: true, removed: last ? pk.removed : [], keep: last ? keep : null, n: last ? (pk.delta ? pk.n : pk.n.map((v, j) => [j, v])) : [], ages: last ? pk.ages : [], part: !last }); } return; }
  coop.send('sync', pk);
}
function setItem(b, type) {
  if ((b.item?.type || null) === type) return;
  if (b.item?.mesh) world.itemRoot.remove(b.item.mesh);
  b.item = type ? { type, prog: b.item?.prog || 0, mesh: world.itemMesh(type) } : null;
}
function applySync(p) {
  if (p.keep) { const k = new Set(p.keep); for (const b of [...world.buildings]) if (!k.has(b.id)) world.remove(b); }
  const ids = new Set(p.delta?p.removed:p.b.map(s=>s.id));
  const byId=new Map(world.buildings.map(b=>[b.id,b]));
  for (const b of byId.values()) if (p.delta?ids.has(b.id):!ids.has(b.id)) world.remove(b);
  for (const s of p.b) {
    let b = byId.get(s.id);
    if (!b) { if (world.canPlace(s.t, s.x, s.z)) continue; b = world.place(s.t, s.x, s.z, s.r, { id: s.id }); }
    if (b.rot !== s.r) world.setRot(b, s.r);
    if(b.def.program&&s.recipe!==b.recipe)world.program(b,s.recipe);
    b.labStop=!!s.labStop;if(b.def.mobile)b.trip=s.trip||null;
    if(b.def.industrial)Object.assign(b,{charge:s.charge,rule:s.rule,flight:s.flight,ride:s.ride,problem:s.problem,jobsLeft:s.jobsLeft});
    if(b.def.kitFactory){b.kitT=s.kitT;b.recipe=s.recipe;}
    if(b.def.utility)Object.assign(b,{up:s.up,level:s.level,spray:s.spray});
    if(b.type==='schiebefenster')b.open=s.windowOpen;
    b.side=!!s.side;b.buf = s.buf; b.out = s.out; b.store = s.store; b.timer = s.timer; setItem(b, s.item);if(b.item)b.item.dir=s.dir;if(b.item&&Number.isFinite(s.prog))b.item.prog=s.prog;
  }
  const ages=new Map(p.ages||[]);
  p.n.forEach((a, i) => { if(p.delta)[i,a]=a; const n = world.nodes[i]; if (!n) return;
    if(n.type==='baum'&&a>0&&p.ages&&(!p.delta||ages.has(i)||n.amount<=0)){
      const previous=n.amount;
      world.setTreeAge(n,ages.get(i));
      n.amount=previous; // packet below carries the authoritative remaining amount
    }
    if (n.amount > 0 && a <= 0) { world.depleted.add(n);world.resourceVersion++;n.amount = a; n.regrow = 50; world.onDeplete(n, true); }
    else if (n.amount <= 0 && a > 0) { world.depleted.delete(n);world.resourceVersion++;n.amount = a; world.onRegrow(n); } else n.amount = a; });
  if (Math.abs(sky.time - p.time) > 3) sky.time = p.time;
  sky.rainTarget = p.rain; sky.weatherTimer = 1e9; world.floodLevel = p.flood || 0;
  const br = new Set(p.broken || []); for (const b of world.buildings) b.broken = br.has(b.id);
}
function drawBeam153(e){
 const v=weapons[e.idx];if(!v?.pulse||dedicated37)return;
 const shooter=e.by===coop.id?player:avatars.get(e.by);
 if(shooter)shooter.fire153=performance.now();
 const a=new THREE.Vector3(...e.start),b=new THREE.Vector3(...e.end);
 const ray=new THREE.Mesh(new THREE.CylinderGeometry(.018,v.vehicle?.093:.042,a.distanceTo(b),6),new THREE.MeshBasicMaterial({color:v.color}));
 ray.position.lerpVectors(a,b,.5);
 ray.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());
 scene.add(ray);particles.chips(...e.end,v.color,7);sound.pop(...e.start);
 setTimeout(()=>{scene.remove(ray);ray.geometry.dispose();ray.material.dispose()},105);
}
function applyEv(e) {
  if(e.a==='beam153')return drawBeam153(e);
  if(e.a==='life152'&&coop.isGuest)return receiveLife(herdNet,e,animals,wildlife15,mobs);
  if(e.a==='bite152'&&e.to===coop.id&&coop.isGuest)return bite152(null,Math.min(.3,e.n),e);
  if(e.a==='land34'&&Array.isArray(e.pts)&&e.pts.length>0&&e.pts.length<=72&&e.pts.every(t=>Array.isArray(t)&&t.length===3&&t.every(Number.isFinite)&&t.slice(0,2).every(n=>Number.isInteger(n)&&Math.abs(n)<=510)&&Math.abs(t[2])<12000)){
    terraform(e.pts,v10,nature);world.rebuildReservoirs();return;
  }
  if(e.a==='pour60'&&coop.isGuest){v24?.remotePour(e.x,e.z,e.fluid);return;}
  if(e.a==='eruption60'&&coop.isGuest){v24?.erupt(e.force);return;}
  if(e.a==='erosion'){v10?.erosion(e.x,e.z);if(earth.origin)v24?.release(e.x,e.z,.19);return;}
  if(e.a==='refresh'&&e.to===coop.id)stamina=1;
  if (e.a === 'dig') { if (e.by !== coop.id) v10?.remoteDig(e);v10?.refreshTool16(); return; }
  if (e.a === 'harvest') {
    const n=world.nodes[e.i];if(!n)return;
    if(coop.isGuest&&e.by===coop.id)dropHarvest90(n);
    if(n.amount>0){world.harvest(n);if(e.by!==coop.id)hitFx(n);}
  }
  if (e.a === 'place' && !world.byId(e.id)) { if (!BUILDINGS[e.t]) { const bl = e.block; if (!bl) return; registerBlock(bl, addModel); (state.blocks ||= []).push(bl); } if (world.canPlace(e.t, e.x, e.z)) return; world.place(e.t, e.x, e.z, e.r, null, e.id); }
  if (e.a === 'rot') { const b = world.byId(e.id); if (b) world.setRot(b, e.r); }
  if (e.a === 'remove') { const b = world.byId(e.id); if (b) world.remove(b); }
  if (e.a === 'burn') ignite(e.i, true); if (e.a === 'douse') douse(e.i); if (e.a === 'burnout') burnOut(e.i, true);
  if (e.a === 'capsule') { state.capsuleFixed = true; capsuleGlow(); toast('Die Kapsel ist repariert!'); }
  if (e.a === 'launch') { const b = world.byId(e.id); if (b) launch(b, false); }
  if (e.a === 'fixed') { const b = world.byId(e.id); if (b) b.broken = false; }
  if (e.a === 'broken') { const b = world.byId(e.id); if (b) { b.broken = true; toast(`${b.def.name} ist kaputt gegangen`, true); } }
}
function applyInv(p) {
  if(Number.isFinite(p.money)&&state.money!==p.money){state.money=p.money;v10?.renderMoney();}
  guestBag=p.bags?.[coop.id]||{};state.levy=p.levy;state.duties=p.duties;state.wallets=p.wallets;
  if(p.journey){p.journey.world50??=state.journey.world50;p.journey.district??=state.journey.district;state.journey=p.journey;applyLines(world,state);}
  const before = state.researched.length;
  Object.assign(state.inv, p.inv); Object.assign(state.stats, p.stats); state.won = p.won; state.goals = p.goals || state.goals;
  state.capsule = p.capsule || state.capsule; if (p.capsuleFixed && !state.capsuleFixed) { state.capsuleFixed = true; capsuleGlow(); } state.hungry = !!p.hungry;
  if (p.researched.length > before) { const id = p.researched[p.researched.length - 1]; sound.jingle(); toast(`Erfunden: ${RESEARCH_NAMES[id]}. Drücke B zum Bauen.`); }
  state.researched = p.researched;
  renderInv();v10?.refreshTool16(); if(mode||before!==state.researched.length)renderBar(); renderGoal(); if (!$('luma').classList.contains('hidden')) renderLuma();
}
function matchingEarth(d,code){
 if(!d.geo13||d.geo13.every((v,i)=>Math.abs(earth.origin[i]-v)<1e-7))return true;
 const url=new URL(location.href);
 url.searchParams.set('join',code);url.searchParams.set('geo',d.geo13.join(','));
 url.searchParams.set('recover','1');coop.leave();location.replace(url);return false;
}
function applySnap(d) {
  herdNet.seq=-1;herdNet.remote=[];herdNet.targets=[];mobs?.receive([]);
  market36.clear();guestBag={};placed.length=0;undone.length=0;
  visiting=true;clearTimeout(saveTimer);

  Object.assign(state.inv, d.inv); state.researched = d.researched || []; Object.assign(state.stats, d.stats); state.won = !!d.won; state.goals = d.goals || [];
  loadExtra(d);
  for (const b of state.blocks || []) { try { registerBlock(b, addModel); } catch (e) { reportErr(e); } }
  world.load(d.world || {});applyLines(world,state);indexSites(world,state.journey.district);
  sky.time = d.time || sky.time; sky.rainTarget = d.rain || 0; sky.weatherTimer = 1e9;
  if (d.player && inIsland(...d.player)) { player.pos.set(d.player[0], 0, d.player[1]); player.pos.y = world.surface(player.pos.x,player.pos.z,d.feetY??-Infinity); }
  renderInv(); renderGoal();
}
// other players: astronaut avatars with a floating name tag
const avatars = new Map();
// friends for the minimap and the world map: live positions of everyone in the game with you
const friendList = () => [...avatars].filter(([id, a]) => coop.peers.has(id) && a.obj.visible !== false).map(([id, a]) => ({ id, x: a.obj.position.x, z: a.obj.position.z, pos: a.obj.position, name: coop.peers.get(id)?.name || a.name || 'Freund', color: a.suit || '#7fb7ff' }));
function nameTag(text) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
  g.font = '700 30px Nunito, sans-serif'; const w = Math.min(248, g.measureText(text).width + 28);
  g.fillStyle = 'rgba(18,22,30,.78)'; g.beginPath(); g.roundRect((256 - w) / 2, 8, w, 46, 14); g.fill();
  g.fillStyle = '#F5F1E8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 32);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true }));
  sp.scale.set(1.6, 0.4, 1); sp.position.y = 2.25; sp.renderOrder = 10; return sp;
}
function avatarFor(id, name) {
  let a = avatars.get(id); if (a) return a;
  const o = models.clone('astronaut_rig');
  const part = n => o.getObjectByName(n);
  a = { obj: o, tag: nameTag(name), name, pos: new THREE.Vector3(), face: 0, legL: part('astro_leg_l'), legR: part('astro_leg_r'), armL: part('astro_arm_l'), armR: part('astro_arm_r'), body: part('astro_body') };
  bindSuit(a);
  o.add(a.tag); scene.add(o); avatars.set(id, a); return a;
}
function updateAvatars(dt) {
  for (const [id, p] of coop.peers) {
    if (!p.pos) continue; const a = avatarFor(id, p.name), q = p.pos;
    a.obj.visible=(q.env||'')===(places?.kind||'')&&Math.hypot(q.x-player.pos.x,q.z-player.pos.z)<100;
    if(a.travel){
      a.travel.group.visible=false;
      a.legL.rotation.set(0,0,0);a.legR.rotation.set(0,0,0);
    }
    if(!a.obj.visible)continue;
    if (a.name !== p.name) { a.obj.remove(a.tag); a.tag = nameTag(p.name); a.obj.add(a.tag); a.name = p.name; }
    const t = (a.target??=new THREE.Vector3()).set(q.x, q.y, q.z); if (a.pos.distanceTo(t) > 6) a.pos.copy(t); else a.pos.lerp(t, (-Math.expm1(-dt * 10)));
    let d = q.face - a.face; d = Math.atan2(Math.sin(d), Math.cos(d)); a.face += d * (-Math.expm1(-dt * 10));
    a.obj.position.copy(a.pos); a.obj.rotation.y = a.face;
    a.phase=(a.phase??q.walk)+dt*9.5*q.speed; a.phase+=(q.walk-a.phase)*Math.min(1,dt*7);
    const sw = Math.sin(a.phase) * 0.75 * q.speed, chop = q.swing > 0 ? Math.sin((1 - q.swing) * Math.PI) * 2.2 : 0;
    if (a.legL) { a.legL.rotation.z = sw; a.legR.rotation.z = -sw; a.armL.rotation.z = -sw * 0.8; a.armR.rotation.z = sw * 0.8 + chop; a.armR.rotation.x = 0; a.armL.rotation.x = 0; a.body.rotation.set(0, 0, 0); }
    const design=supported.includes(q.vehicle)&&state.journey.designs?.[q.garage];
    const detail=supported.includes(q.vehicle)&&state.journey.details19?.[q.garage];
    const tow=q.vehicle==='rover'&&state.journey.trailers?.[q.garage];
    const style=tow&&state.journey.details19?.['wagon'+q.garage];
    if(a.vehicleType!==q.vehicle||a.design!==design||a.detail19!==detail||a.wagonStyle!==style||a.wagonLoad!==tow?.n||!!a.wagon19!==!!tow){
      a.wagon19?.removeFromParent();a.wagon19=null;a.wagonStyle=style;a.wagonLoad=tow?.n;
      a.detail19=detail;
      a.design=design;
      a.vehicleType=q.vehicle;
      if(a.ride)a.obj.remove(a.ride);
      if(q.vehicle){
        a.ride=detail?detailed19(q.vehicle,design,detail):design&&customCar(design,q.vehicle)|| (Object.hasOwn(fleet,q.vehicle)?((a.cars??={})[q.vehicle]??=carModel(q.vehicle)):q.vehicle==='schiene'?(a.train??=vehicle(true)):(a.boat??=vehicle(false)));
        if(tow){a.wagon19=wagon19(tow,style);a.ride.add(a.wagon19)}
        a.ride.position.y=q.vehicle==='schiene'?-.22:-.1;
        a.obj.add(a.ride);
      }
    }
    if(a.ride&&q.vehicle&&fleet[q.vehicle])spin(a.ride,dt);
    if(q.vehicle)a.legL.rotation.z=a.legR.rotation.z=1.3;
    if(a.obj&&q.down180)a.obj.rotation.z=1.43;else if(a.obj&&a.down180)a.obj.rotation.z=0;
    a.down180=q.down180;
    if (q.speed > 0.2 && a.emote) emotes.stop(a);
    if (a.emote) a.obj.position.y += emotes.apply(a, dt, clock.elapsedTime);
    if (q.suit && a.suit !== q.suit) { a.suit = q.suit; tintSuit(a.obj, q.suit);trim(a,q.suit); a.cj = undefined; }
    { const cj = JSON.stringify(p.cust || null); if (a.cj !== cj) { a.cj = cj; a.pu = undefined; try { applyCustom(a, p.cust); } catch {} } }
    { const pu = peerPaint.get(id) || ''; if (a.pu !== pu) { a.pu = pu; try { applyPaint(a, pu); } catch {} } }
    holdPulse(a,q.vehicle||q.gear152?0:q.gun153);
    if(q.gear152&&!q.vehicle&&!q.env){
     if(!a.joints)a.joints=[joint(a.legL,-.43,-1),joint(a.legR,-.43,-1),joint(a.armL,-.29,1),joint(a.armR,-.29,1)];
     peerTravel(scene,a,q.gear152,dt,state.journey.details19);
    }else if(a.joints){for(const bend of a.joints)bend(0);a.motion152=null}
    if (!a.mic) { a.mic = nameTag('🔊'); a.mic.scale.set(0.8, 0.2, 1); a.mic.position.y = 2.65; a.obj.add(a.mic); } a.mic.visible = !!p.speaking;
  }
  for (const [id, a] of avatars) if (!coop.peers.get(id)?.pos) { scene.remove(a.obj);a.travel?.group.removeFromParent(); avatars.delete(id); }
}
let lastPosJ = '', lastPosT = 0;
function netPos(p) { const j = JSON.stringify(p), now = performance.now(); if (j === lastPosJ && now - lastPosT < 1500) return; lastPosJ = j; lastPosT = now; coop.send('pos', p); }
function netTick(dt) {
  if (!coop.active) return;
  const inMotion=!!kit13?.active||player.speed>.01||player.swing>0||!player.onGround||player.vehicle||player.slide;
  coop.cust = settings.custom?.on ? settings.custom : null;
  posT -= dt; if (!dedicated37&&(posT <= 0||inMotion&&posT>.125)) { posT=inMotion ? .125 : .6; netPos({ name: settings.name, x: +player.pos.x.toFixed(2), y: +player.pos.y.toFixed(2), z: +player.pos.z.toFixed(2),
    down180:!!player.down180,gun153:player.gunIndex153,gear152:kit13?.packet||null,swim:!kit13?.float&&(!!v12?.diving||surface42(player.pos.x,player.pos.z)>player.pos.y-.35),safe:!!kit13?.float||state.creative||['friedlich','aus'].includes(settings.enemies),
    face: +player.face.toFixed(2), walk: +player.walk.toFixed(2), speed: +player.speed.toFixed(2), swing: +player.swing.toFixed(2), suit: suitHex(), vehicle:player.vehicle||null,driver202:player.passenger||null, garage:player.garage?.id, alt:player.alt||0, env: places?.kind || '' }); }
  if(coop.isHost&&coop.peers.size&&(herdNet.delay-=dt)<=0){
    herdNet.delay=.24;hostEv(packLife(animals,wildlife15,mobs,++herdNet.sent));
  }
  if (coop.isHost && coop.peers.size) { invT -= dt; syncT -= dt; if (invT <= 0) { invT = 1; sendInv(); } if (syncT <= 0) { syncT = 2; sendSync(); } }
  updateAvatars(dt);
}
function renderPeers() {
  const el = $('coop');
  if (!coop.active) { el.classList.add('hidden'); return; }
  const jb = j => j ? ` · ${JOBS[j]}` : '';
  const names = [`<b>${esc(settings.name)}</b>${coop.isHost ? ' (Host)' : ''}${jb(coop.job)}`, ...[...coop.peers.values()].map(p => esc(p.name) + (p.host ? ' (Host)' : '') + jb(p.job))];
  el.innerHTML = `<div class="k">Co-op · Code <span id="coopCode" title="Klicken zum Kopieren">${rooms.code?'Dauerwelt · Link kopieren':coop.code}</span></div><div>${names.join('<br>')}</div>`;
  el.classList.remove('hidden');
  $('coopCode').onclick = () => copyInvite();
}
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function inviteLink() { const u = new URL(location.href); u.search = ''; u.searchParams.set('join', coop.code);u.searchParams.set('geo',earth.origin.join(',')); if (new URLSearchParams(location.search).get('net')) u.searchParams.set('net', 'local'); return u.toString(); }
function copyInvite() { navigator.clipboard?.writeText(inviteLink()).then(() => toast('Einladungslink kopiert'), () => toast(`Code: ${coop.code}`)); }
function chatLine(name, text) {
  const d = document.createElement('div'); d.innerHTML = `<b>${esc(name)}:</b> ${esc(text)}`; $('chatlog').appendChild(d);
  setTimeout(() => d.classList.add('old'), 9000); while ($('chatlog').children.length > 8) $('chatlog').firstChild.remove();
}
coop.on('peers', renderPeers);
coop.on('joined', p => { if (running) toast(`${p.name} ist beigetreten`); if (settings.paint) setTimeout(() => coop.send('paint', { url: settings.paint }), 2000); });
function publishMarket(){
 if(!coop.isHost)return;
 const {offers,orders}=market36.packet();
 coop.send('market36',{offers});
 for(const [to,items] of Object.entries(orders))if(to!==coop.id)coop.send('market36',{to,items});
}
coop.on('market36',msg=>{
 if(msg.to===coop.id&&Array.isArray(msg.items))remote36.orders={[coop.id]:msg.items};
 if(Array.isArray(msg.offers))remote36.offers=msg.offers;
});
coop.on('left', p => { if(coop.isHost){market36.leave(p.id);publishMarket();bags.release(p.id,state.inv);renderInv();sendInv(true);}toast(`${p.name} hat das Spiel verlassen`); if (coop.isGuest && p.host) { if(rooms.code)return rooms.lost();toast('Der Host hat das Spiel beendet', true); setTimeout(() => backToMenu(), 2500); } });
coop.on('hello', p => { if (coop.peers.size > 4) return;publishMarket(); coop.send('snap', { to: p.from,name:dedicated37?'Stadtserver':settings.name, data: { ...snapshot(), wild152:undefined,inv:state.inv,profile:undefined, rain: sky.rainTarget, goals: state.goals } }); sendSync(true); });
coop.on('act', p => { applyAct(p.a, p.from); sendInv(); });
coop.on('ev', p => {
 if(['life152','bite152','beam153'].includes(p.e?.a)&&p.from!==coop.authority)return;
 applyEv(p.e);
});
coop.on('inv', applyInv);
coop.on('sync', applySync);
coop.on('deny', p => { if (p.to === coop.id) { toast(p.msg, p.bad); if (p.bad) sound.error(); } });
coop.on('rescue180',q=>{
 const peer=coop.peers.get(q.from)?.pos;
 if(!peer||peer.env||peer.vehicle||peer.down180||q.to!==coop.id||!player.down180||places.kind||!(Math.hypot(peer.x-player.pos.x,peer.y-player.pos.y,peer.z-player.pos.z)<3.5))return;
 if(q.carry){player.carrier180=player.carrier180===q.from?null:q.from;return}
 state.hp=.42;player.down180=0;player.obj.rotation.z=0;player.carrier180=null;toast('Gerettet!');
});
coop.on('chat', p => {if(!p.channel||radio180.channel===p.channel)chatLine(p.name,p.text)});
coop.on('emote', p => { const a = avatars.get(p.from); if (a) emotes.play(a, p.id);
  if (p.id === 'highfive' && player.emote?.id === 'highfive' && a && a.obj.position.distanceTo(player.obj.position) < 3) highFive(a); });
coop.on('rtc', p => voice.onSignal(p));
coop.on('treasure', p => setTreasure(p.x === null ? null : p));
coop.on('paint', p => { if (p.from) peerPaint.set(p.from, p.url || ''); });
setInterval(() => { if (coop.active && coop.peers.size && settings.paint) coop.send('paint', { url: settings.paint }); }, 60000);
coop.on('race', p => { if (!race.active) { startRace(false); toast(`${p.name} hat ein Wettrennen gestartet!`); } });

async function joinFriend(code) {
  if(!/^[a-z0-9]{5}$/i.test(code)||places.kind||v10?.balloon)return toast('Kehre zum Beitreten zuerst auf die Insel zurück.',true);
  if (coop.active) { toast('Verlasse zuerst das aktuelle Co-op-Spiel.', true); return; }
  try { await doSave(); } catch (e) { /* keep going */ }
  toast('Verbinde mit deinem Freund …');
  const r = await coop.join(code, settings.name);
  if (r.error) { toast(r.error, true); return; }
  if(!matchingEarth(r.snap,code))return;
  applySnap(r.snap); renderPeers(); ach.bump('coop'); toast(`Du spielst jetzt mit im Spiel ${code}`);
}
async function startHost() {
  const code = await coop.host(undefined, settings.name);
  if (!code) { toast('Co-op-Server nicht erreichbar', true); return false; }
  renderPeers(); toast(`Co-op gestartet. Code: ${code}`); copyInvite(); ach.bump('coop'); return true;
}

// ------------------------------------------------------------------ menus
function openM(id){
 $(id).classList.remove('hidden');
 if(id==='settings'){
   dressing??=dressingRoom(models.clone('astronaut_rig'),tintSuit);
   showSection('looks');$('resetTurn').click();updateDressing();dressing.draw(0);
 }
}
function closeM(id){
 $(id).classList.add('hidden');
 if(id==='settings')dressing?.stop();
}
function showJournal(){
 const j=state.journey;
 $('mission').textContent=objective(j);
 $('records').textContent=(j.step>=5?'Log 01 · Als sich der Himmel grün färbte, schlossen wir die Stahltore. ':'')+(j.step>=6?'Log 02 · LUMA startete die Kapsel und rettete die Menschen im Bergdorf.':'');
 $('where').textContent='Dein Standort · '+Math.round(player.pos.x)+' / '+Math.round(player.pos.z);
 for(const k in keys)keys[k]=false; $('journal').showModal();
}
$('btnJournal').onclick=showJournal;
// compile every shader once at the start, so nothing stutters when new things come into view (flying down, turning around)
function startGame() {  closeM('start'); running = true; social.init(); clock.getDelta(); sound.start(); sound.volume = settings.vol; sound.setEnabled(sound.enabled); music.vol = settings.music; music.start(sound.ctx, sound.ctx.destination);
  if(!state.journey.camp14)toast('Unberührte Erde · Ausrüstung und Lager über die Höhenanzeige oder Shift + G.'); }
function showIntro() {
  if (places?.kind) return; running = false; document.body.classList.add('photo');
  const peers = [...avatars.entries()].map(([id, a]) => ({ name: coop.peers.get(id)?.name, pos: a.obj.position }));
  playIntro({ scene, camera, renderer, player, capsule: CAPSULE, peers, sound, onEnd: () => { document.body.classList.remove('photo'); running = true; clock.getDelta(); } });
}
function pause(show) {
  if (show) { $('pCode').innerHTML = coop.active ? `Co-op-Code: <b>${coop.code}</b>` : 'Einzelspieler'; $('pInvite').textContent = coop.active ? 'Einladungslink kopieren' : 'Freunde einladen (Co-op)';
    $('pSave').classList.toggle('hidden', coop.isGuest); $('pMoon').classList.toggle('hidden', !state.launched); $('pVoice').classList.toggle('hidden', !coop.active); $('pVoice').textContent = voice.on ? 'Sprachchat aus' : 'Sprachchat an (Mikrofon)'; $('pRoles').classList.toggle('hidden', !coop.active); renderRoles(); openM('pause'); } else closeM('pause');
}
async function backToMenu() {
  market36.clear();remote36={};watch36=null;
  if(rooms.code&&coop.isHost){if(!await rooms.commit(true)){rooms.timer=setInterval(()=>rooms.commit(),10000);return;}}
  else if (!coop.isGuest && world && running) await doSave();
  coop.leave(); const u = new URL(location.href); u.searchParams.delete('join');u.searchParams.delete('geo');u.searchParams.delete('recover'); location.href = u.toString();
}
const QUALITY = {
  niedrig: { res: 0.6, shadowQ: 'aus', grass: 0.25, view: 0.7, effects: 0.5, reflect: 0 },
  mittel: { res: 1, shadowQ: 'mittel', grass: 0.6, view: 1, effects: 1, reflect: 1 },
  hoch: { res: 1.5, shadowQ: 'hoch', grass: 0.85, view: 1.2, effects: 1, reflect: 1 },
  ultra: { res: 2, shadowQ: 'ultra', grass: 1, view: 1.5, effects: 1, reflect: 2 },
};
let lastShadow = '';
function applySettings() {
  sound.volume = settings.vol; if (sound.master) sound.setEnabled(sound.enabled);
  settings.shadows = settings.shadowQ !== 'aus';
  renderer.setPixelRatio(Math.min(devicePixelRatio, settings.res)); renderer.setSize(innerWidth, innerHeight);
  if (lastShadow !== settings.shadowQ) { lastShadow = settings.shadowQ; const sz = settings.shadowQ === 'ultra' ? 4096 : settings.shadowQ === 'hoch' ? 2048 : 1024; sun.shadow.mapSize.set(sz, sz); sun.shadow.radius = settings.shadowQ === 'ultra' ? 3 : 2; sun.shadow.map?.dispose(); sun.shadow.map = null; }
  nature.setDensity(settings.grass); camera.fov = settings.fov; camera.far = limit(settings.horizon); camera.updateProjectionMatrix();
  document.documentElement.style.setProperty('--ui', settings.ui); document.body.classList.toggle('nohints', !settings.hints);
  $('fps').classList.toggle('hidden', !settings.fps); $('minimap').classList.toggle('hidden', !settings.map);
  particles.scale = settings.effects;
  renderer.shadowMap.enabled = settings.shadows; sun.castShadow = settings.shadows;
  scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); });
  try { localStorage.setItem('vszs-settings', JSON.stringify(settings)); } catch (e) { /* ignore */ }
}
function renderRoles() {
  $('pRoles').innerHTML = '<div class="k">Deine Rolle im Co-op</div>' + Object.entries(JOBS).map(([k, v]) => `<button class="role ${coop.job === k ? 'on' : ''}" data-j="${k}">${v}</button>`).join('') +
    '<div class="rhint">Sammler: oft ein Extra-Item · Baumeister: 20 % günstiger bauen · Forscher: 25 % günstiger forschen</div>';
  $('pRoles').querySelectorAll('[data-j]').forEach(b => b.onclick = () => { coop.job = b.dataset.j; coop.heartbeat(); renderRoles(); renderPeers(); renderBar(); toast(`Deine Rolle: ${JOBS[coop.job]}`); });
}
function renderGfx() {
  const sel = (id, label, opts) => `<label class="field row">${label}<select data-s="${id}">${opts.map(([v, t]) => `<option value="${v}" ${String(settings[id]) === String(v) ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
  const rng = (id, label, min, max, step, fmt) => `<label class="field">${label} <em data-v="${id}">${fmt(settings[id])}</em><input type="range" data-s="${id}" min="${min}" max="${max}" step="${step}" value="${settings[id]}"></label>`;
  const chk = (id, label) => `<label class="field row">${label}<input type="checkbox" data-s="${id}" ${settings[id] ? 'checked' : ''}></label>`;
  const pct = v => Math.round(v * 100) + ' %';
  $('gfx').innerHTML = `<div class="k">Grafik</div>
    ${sel('quality', 'Qualität (Voreinstellung)', [['niedrig', 'Niedrig (schnell)'], ['mittel', 'Mittel'], ['hoch', 'Hoch'], ['ultra', 'Ultra'], ['eigene', 'Eigene']])}
    ${chk('adaptive','Auflösung bei niedrigen FPS automatisch anpassen')}${sel('res', 'Auflösung', [[0.5, '50 %'], [0.6, '60 %'], [0.75, '75 %'], [1, '100 %'], [1.5, '150 %'], [2, 'Retina (200 %)']])}
    ${sel('shadowQ', 'Schatten', [['aus', 'Aus'], ['mittel', 'Mittel'], ['hoch', 'Hoch'], ['ultra', 'Ultra (4K)']])}${sel('reflect', 'Wasser-Spiegelungen', [[0, 'Aus'], [1, 'Normal'], [2, 'Hoch']])}
    ${rng('grass', 'Grasdichte', 0, 1, 0.05, pct)}${rng('horizon', 'Fernsicht bei klarem Wetter', 10, 200, 10, v=>v+' km')}${rng('view', 'Detailreichweite', 0.5, 1.5, 0.05, pct)}${rng('effects', 'Partikel-Effekte', 0.2, 1, 0.1, pct)}
    ${rng('fov', 'Sichtfeld (FOV)', 35, 80, 1, v => v + '°')}${chk('shake', 'Kamera wackeln')}${chk('fps', 'FPS anzeigen')}
    <div class="k">Steuerung</div>${rng('sens', 'Maus-Empfindlichkeit', 0.3, 2.5, 0.1, pct)}${chk('invertY', 'Kamera hoch/runter umkehren')}${chk('sprintToggle', 'Rennen umschalten statt halten')}
    <div class="k">Spielregeln</div>${chk('hunger','Hunger aktivieren')}${chk('climate','Kälte, Hitze und Durst')}${sel('enemies', 'Feindliche Kreaturen', [['aus', 'Aus'], ['leicht', 'Leicht'], ['normal', 'Normal'], ['schwer', 'Schwer']])}
    <div class="k">Oberfläche</div>${rng('ui', 'Grösse der Anzeigen', 0.7, 1.3, 0.05, pct)}${chk('hints', 'Tasten-Hinweise unten anzeigen')}${chk('map', 'Minikarte anzeigen')}
    <div class="k">Sprachchat</div>${chk('selfEcho', 'Eigenes Echo in Höhlen hören')}`;
  $('gfx').querySelectorAll('[data-s]').forEach(el => el.oninput = el.onchange = () => {
    const k = el.dataset.s; let v = el.type === 'checkbox' ? el.checked : el.tagName === 'SELECT' && !isNaN(+el.value) ? +el.value : el.type === 'range' ? +el.value : el.value;
    settings[k] = v;
    if (k === 'quality' && QUALITY[v]) Object.assign(settings, QUALITY[v]);
    else if (['res', 'shadowQ', 'grass', 'view', 'effects', 'reflect'].includes(k)) settings.quality = 'eigene';
    applySettings(); if (el.tagName === 'SELECT' || k === 'quality') renderGfx(); else { const em = $('gfx').querySelector(`[data-v="${k}"]`); if (em) em.textContent = ({ horizon: x => x+' km', grass: pct, view: pct, effects: pct, sens: pct, ui: pct, fov: x => x + '°' }[k] || String)(v); }
  });
}
// first start on a computer without a fast graphics card: begin with the quick preset instead of waiting for it to stutter
function firstPreset20() {
  if (globalThis.__vszsDedicated || localStorage.getItem('vszs-settings')) return;
  try { const gl = renderer.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'), name = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    if (/SwiftShader|llvmpipe|Basic Render|HD Graphics|UHD Graphics|Iris\(R\) (Plus )?Graphics|Radeon\(TM\) (R[2-7] )?Graphics|Vega [2-8]\b|Mali-[GT][3-6]|Adreno \(TM\) [3-5]/i.test(name)) { Object.assign(settings, QUALITY.niedrig, { quality: 'niedrig' }); applySettings(); renderGfx(); } } catch {}
}
// animals and figures further away do not need their own shadow (each part would be drawn twice)
let trimT20 = 0;
function trimShadows20(dt) {
  if ((trimT20 -= dt) > 0) return; trimT20 = .7;
  for (const g of scene.children) { if (!g.isGroup || g.children.length < 4 || g.children.length > 60 || g === world.root || g === player.obj || !g.visible) continue;
    const far = g.position.distanceToSquared(player.pos) > 26 ** 2; if (g.position.lengthSq() < .01 || !!g.userData.far20 === far) continue; g.userData.far20 = far;
    g.traverse(o => { if (!o.isMesh) return; if (far) { if (o.castShadow) { o.userData.cast20 = true; o.castShadow = false; } } else if (o.userData.cast20) { o.castShadow = true; delete o.userData.cast20; } }); }
}
function initMenus() {
 for(const b of document.querySelectorAll('[data-section]'))b.onclick=()=>showSection(b.dataset.section);
  pack100=backpack100(state,ITEMS,ITEM_ICONS,book30,()=>{for(const k in keys)keys[k]=false;},()=>openDesk162(null),()=>open170());
  const ring=wheel100();quick100=()=>{for(const k in keys)keys[k]=false;ring();};
  menu180=hub90(open50,pack100.show,openLaptop100,quick100,{
   state,world:()=>world,pos:()=>player.pos,known:unlocked,price,afford:canAfford,researchCost:c=>costFor(c,'research',jobOf(null)),
   stop:()=>{for(const k in keys)keys[k]=false},
   actions:{earth202:openEarth202,story20:()=>story20?.open(),pass20:()=>pass20?.open(),wear20:()=>clima20?.open(),field194:openField194,garage19:()=>openGarage37(),atlas:openAtlas100,region:openRegion180,discover:()=>open170(),mobile:()=>document.dispatchEvent(new Event('allTouch180'))},
   go:t=>{navigator35.go(t);makePing(t.x,t.z,t.name,'#7cecd1');toast('Folge dem Pfeil. Am Ziel mit E sammeln.')},
   step:()=>{const at=currentStep(state.goals),i=ORDER[at];return {i,at,n:ORDER.length,s:STEPS[i]}},
   build:id=>{setMode(null);setMode('build',id)},
   research:q=>{$('researchSearch').value=q;$('researchFilter').value='all';toggleLuma(true);$('cards').scrollTop=0}
  });
  grab100(cv,camera,player,physics,()=>running&&!photo&&!mode&&!bp&&!places.kind&&!player.vehicle);
  $('goal').onclick=()=>{if(!mode&&!document.querySelector('dialog[open]'))menu180();else $('goal').classList.toggle('mini')};
  $('goal').title='Anleitung zum Ziel öffnen';
  $('researchSearch').oninput=renderLuma; $('researchFilter').onchange=renderLuma;
  renderGfx(); firstPreset20();
  $('setName').value = settings.name; $('setVol').value = Math.round(settings.vol * 100);
  $('setName').oninput = e => { settings.name = e.target.value.trim().slice(0, 18) || 'Astronaut'; applySettings(); renderPeers(); };
  $('setVol').oninput = e => { settings.vol = e.target.value / 100; applySettings(); };
  document.querySelectorAll('[data-open]').forEach(b => b.onclick = () => openM(b.dataset.open));
  document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => closeM(b.dataset.close));
  async function enterRoom(code){
    $('mJoinGo').disabled=$('mJoinBack').disabled=true;
    closeM('mMain');openM('mJoin');$('joinMsg').textContent='Dauerwelt wird geladen …';
    try{
      await rooms.open(code,settings.name);
      visiting=true;clearTimeout(saveTimer);
      startGame();renderPeers();toast('Dauerwelt · Code anklicken, um den privaten Link zu kopieren.');
    }catch(e){
      if(rooms.code)$('joinCode').value=rooms.code;
      rooms.code=null;$('joinMsg').textContent=e.message;
      if(new URLSearchParams(location.search).has('recover')&&code){
        const retry=setTimeout(()=>{if(!running&&!$('mJoin').classList.contains('hidden'))enterRoom(code);},5000);
        $('mJoinBack').addEventListener('click',()=>clearTimeout(retry),{once:true});
        $('mJoinGo').addEventListener('click',()=>clearTimeout(retry),{once:true});
      }
    }finally{$('mJoinGo').disabled=$('mJoinBack').disabled=false;}
  }
  $('persistent').disabled=!supabase;
  $('persistent').onclick=()=>{
    if(confirm('Dauerwelt als eigene Kopie erstellen? Wer den Code hat, kann mitbauen und die Welt weiterführen. Bis zu fünf pro Konto.'))enterRoom(null);
  };
  const last=localStorage.getItem('vszs-room');
  if(last&&supabase){$('lastRoom').classList.remove('hidden');$('lastRoom').onclick=()=>enterRoom(last);}
  $('mHost').onclick = async () => { $('mHost').disabled = true; $('mHost').textContent = 'Verbinde …'; startGame(); if (!await startHost()) { $('mHost').disabled = false; $('mHost').textContent = 'Co-op: Spiel hosten'; } };
  $('mJoinOpen').onclick = () => { closeM('mMain'); openM('mJoin'); $('joinCode').focus(); };
  $('mJoinBack').onclick = () => { closeM('mJoin'); openM('mMain'); };
  $('joinCode').oninput = e => e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  $('joinCode').onkeydown = e => { if (e.key === 'Enter') $('mJoinGo').click(); };
  $('mJoinGo').onclick = async () => {
    const code = $('joinCode').value.trim(); if(/^[A-F0-9]{24}$/.test(code))return enterRoom(code);
    if (code.length !== 5) { $('joinMsg').textContent = 'Ein Koop-Code hat 5 Zeichen, eine Dauerwelt 24.'; return; }
    $('mJoinGo').disabled = true; $('joinMsg').textContent = 'Suche das Spiel …';
    const r = await coop.join(code, settings.name);
    $('mJoinGo').disabled = false;
    if (r.error) { $('joinMsg').textContent = r.error; return; }
    if(!matchingEarth(r.snap,code))return;
  applySnap(r.snap); startGame(); renderPeers(); ach.bump('coop'); toast(`Du spielst jetzt mit im Spiel ${code}`);
  };
  $('pResume').onclick = () => pause(false);
  { const b = document.createElement('button'); b.className = 'big'; b.textContent = '🎬 Intro ansehen'; b.onclick = () => { pause(false); showIntro(); }; $('pResume').after(b); }
  $('pRace').onclick = () => { pause(false); startRace(true); };
  $('pStats').onclick = () => { pause(false); openStats(); };
  $('pChallenge').onclick = () => { pause(false); startChallenge(true); };
  $('pMoon').onclick = () => { pause(false); goMoon(); };
  $('win2Moon').onclick = () => { closeM('win2'); goMoon(); };
  $('pVoice').onclick = async () => { if (voice.on) { voice.disable(); toast('Sprachchat aus'); } else if (await voice.enable(sound.ctx)) toast('Sprachchat an. Mit C stummschalten.'); else toast('Kein Zugriff aufs Mikrofon', true); pause(true); };
  $('pAch').onclick = () => openAchs();
  $('mAch').onclick = () => openAchs();
  $('setMusic').value = Math.round(settings.music * 100); $('setMusic').oninput = e => { settings.music = e.target.value / 100; music.setVolume(settings.music); applySettings(); };
  renderLooks();
  $('pInvite').onclick = async () => { if (coop.active) copyInvite(); else if (await startHost()) pause(true); };
  $('pSave').onclick = () => { doSave(true); pause(false); };
  $('pMenu').onclick = () => backToMenu();
  $('btnMenu').onclick = () => pause(true);
  if ($('btnFriends')) $('btnFriends').onclick = () => social?.open();
  $('chatIn').onkeydown = e => {
    e.stopPropagation();
    if (e.key === 'Enter') { const t = e.target.value.trim(); if (t) { chatLine(settings.name, t); coop.send('chat', { channel:radio180.channel,name: settings.name, text: t.slice(0, 200) }); } e.target.value = ''; e.target.blur(); closeM('chat'); }
    if (e.key === 'Escape') { e.target.blur(); closeM('chat'); }
  };
  const j = new URLSearchParams(location.search).get('join');
  if (j) { closeM('mMain'); openM('mJoin'); $('joinCode').value = j.toUpperCase();
    if(/^[A-F0-9]{24}$/.test(j)&&new URLSearchParams(location.search).has('recover'))enterRoom(j);
    else if(/^[A-Z2-9]{5}$/.test(j)&&new URLSearchParams(location.search).has('recover'))setTimeout(()=>$('mJoinGo').click(),100);
    if(new URLSearchParams(location.search).has('geo')){
      $('mJoinBack').onclick=()=>location.assign(location.pathname);
      $('play').disabled=true;
    }
  }
  applySettings();
}

// ------------------------------------------------------------------ main loop
const clock = new THREE.Clock();
let mapT = 0;
let running = false;
// every part of a frame runs on its own: one error never freezes the whole game any more
const errSeen = new Set(); window.__errs = [];
function reportErr(e) {
  const msg = (e && e.message) || String(e); console.error(e); window.__errs.push(msg + ' | ' + ((e && e.stack) || '').split('\n')[1]);
  if (!errSeen.has(msg)) { errSeen.add(msg); try { toast('Kleiner Fehler (das Spiel läuft weiter): ' + msg, true); } catch (x) { /* ignore */ } }
}
const safe = fn => { try { fn(); } catch (e) { reportErr(e); } };
let regionTick=0,systemTick=0;
let tyreTracks;
function frame(dt, time, draw = true) {
  if((!running||!player?.vehicle)&&!$('speed36').hidden)$('speed36').hidden=true;
  if(running&&(regionTick-=dt)<=0){
    const pos=player.pos,prev=player.prev36,bag=coop.isGuest?guestBag:bags.get(coop.id);
    if(player.vehicle&&!photo){
      const speed=prev?Math.hypot(pos.x-prev.x,pos.z-prev.z)/Math.max(.01,time-prev.t)*3.6:0;
      const box=state.journey.trailers?.[player.garage?.id];
      $('speed36').textContent=Math.round(speed)+' km/h'+(player.vehicle==='rover'?player.dash50||'':'')+(box?' · '+(box.n||0)+'/30':'');$('speed36').hidden=false;
    }else $('speed36').hidden=true;
    player.prev36={x:pos.x,z:pos.z,t:time};
    const carry=Object.keys(bag).find(k=>bag[k]>0&&ITEMS[k]?.model);
    if(player.carryKey!==carry){
      player.carry?.removeFromParent();player.carryKey=carry;player.carry=null;
      if(carry){
        const o=player.carry=models.clone(ITEMS[carry].model);
        o.position.set(-.46,1.12,-.14);o.scale.setScalar(.56);player.torso.add(o);
      }
    }
    regionTick=.5;
    if(!coop.isGuest)advanceSettlements(state.journey,sky.time);
    if(player.area!=='Heimat')terrain.seasons(state.journey,sky.time);
  }
  if(places?.kind)horizon13(null,false);
  if(kit13)kit13.show(running&&!places?.kind&&!photo&&!mode&&!player.vehicle&&!shown('pause'));
  if(player&&!places?.kind){
    terrain.follow(player.pos.x,player.pos.z);horizon13(player.pos,true);
    water.position.x=oceanOrigin(player.pos.x);water.position.z=oceanOrigin(player.pos.z);
    const area=region(player.pos.x,player.pos.z);
    if(area!==player.area){if(player.area||area!=='Heimat')toast(area+' · '+Math.round(player.pos.x)+' / '+Math.round(player.pos.z));player.area=area;}
    if(grid.visible)grid.follow(player.pos.x,player.pos.z);
  }
  if (running) {
    safe(() => {
    if(!dedicated37){
      player.mud180=sky.rain>.52&&!sky.wx?.snow&&!world.street60?.cells.has(Math.floor(player.pos.x)+','+Math.floor(player.pos.z))&&!world.deckAt(player.pos.x,player.pos.z);
      player.eff40=drive40(scene,state,player,dt,time,sound,coop.isGuest,photo||places.kind);
      if(player.vehicle==='segel180')player.eff40=.55+Math.min(1,wind.uStrength.value)*(.42+.35*Math.cos(player.face+wind.uTime.value*.026));
      if(!orbitalView)updatePlayer(dt);
    }journey?.update(player,places.kind,time,dt);if(!dedicated37&&!orbitalView)updateSurvival(dt); ruins?.update(time,state.ruinRecovered);
    });
    safe(() => {
    const six=state.journey.world50?.six;
    const event=!places?.kind&&six?.left>0?six.event:null;
    const env = sky.update(dt,player.pos,sound,coop.isGuest,event);
    if(event){
      if(!six.front15&&!coop.isGuest)six.front15={x:player.pos.x,z:player.pos.z,start:sky.time};
      if((sky.nextEffect15??0)<=time){
        stormEffects(six,player.pos,sky.time,height,particles);
        sky.nextEffect15=time+.044;
      }
    }else if(six?.front15&&!six.left&&!coop.isGuest)delete six.front15;
    if(six?.event==='Seebeben'&&six.left>0&&!six.wave15&&!coop.isGuest){
      six.wave15={...coast(player.pos.x,player.pos.z,height),start:sky.time};
      if(player.pos.y<15)toast('Seebeben · Tsunami! Zwei Wellen rollen auf die Küste zu.',true);
      sendInv(true);
    }
    if(six?.wave15&&(!six.left||six.event!=='Seebeben')&&!coop.isGuest)delete six.wave15;
    const wave=six?.wave15;
    if(wave)waterU.uWave15.value.set(wave.x,wave.z,wave.dx,wave.dz);
    waterU.uSwell15.value.set(sky.time,Math.min(.56,.065+sky.wind*.004),wave?sky.time-wave.start:-1);
    current151.value=time;
    lake16.sun.value.copy(sky.uniforms.sunDir.value);lake16.sky.value.copy(sky.uniforms.horizon.value);
    lake16.haze.value=(state.journey.deep16?.pollution||0)/100;
    earth.pollution16=lake16.haze.value;waterU.uTime.value = time; waterU.uRain.value = env.rain; waterU.fogColor.value.copy(scene.fog.color); waterU.fogNear.value = scene.fog.near; waterU.fogFar.value = scene.fog.far;
    });
    safe(() => {
    placesLight();
    });
    safe(() => { if (v10) { if (mode && v10.tool) v10.setTool(0); v10.tick(dt, time); } });
    safe(() => { v12?.tick(dt, time); });
    safe(() => { v17?.tick(dt); v22?.tick(dt); v24?.tick(dt, time); v25?.tick(dt); powerLines?.update(dt, world); });
    safe(() => mobs?.tick(dt));
    safe(() => { clima20?.adopt(); clima20?.tick(dt); story20?.tick(dt); pass20?.tick(dt); hints20(dt); trimShadows20(dt); });
    if (goalView !== null && (goalViewT -= dt) <= 0) { goalView = null; renderGoal(); }
    safe(() => { winterT -= dt; if (winterT <= 0 && world) { winterT = 1;
      if(seasonInfo.winter>.6&&!places?.kind&&!player.swimming&&Math.random()<.5)particles.smoke?.(player.pos.x+.36*Math.cos(player.face),player.pos.y+1.53,player.pos.z-.36*Math.sin(player.face),.17);
      const weather60=state.journey.world50?.six;
      if(weather60&&player.obj){
        player.obj.traverse(part=>{
          if(part.userData.cbase?.ch!=='main'||!part.material?.color)return;
          const mat=part.material,old=part.userData.weather60;
          const base=old&&old.tinted.equals(mat.color)?old.base:mat.color.clone();
          mat.color.copy(base).multiplyScalar(1-.16*(weather60.wet||0)).lerp(new THREE.Color(0x745138),.45*(weather60.dirt||0));
          mat.roughness=Math.max(.12,part.userData.cbase.r-.4*(weather60.wet||0));
          part.userData.weather60={base,tinted:mat.color.clone()};
        });
      }
      const snowy = (state.journey.world50?.snow??seasonInfo.winter) > 0.45; if (snowy !== snowOn) { snowOn = snowy; for (const b of world.buildings) b.obj.traverse(o => { if (o.name === 'snow') o.visible = snowy; }); }
      if (!coop.isGuest && !places?.kind && seasonInfo.winter > 0.4 && sky.rain > 0.6 && Math.random() < 0.012) { const roofs = world.buildings.filter(b => !b.broken && (b.def.hollow || b.def.roof&&b.unsupported));
        const b = roofs[Math.floor(Math.random() * roofs.length)]; if (b) { b.broken = true; hostEv({ a: 'broken', id: b.id }); toast(`❄️ Der Wintersturm hat das Dach von ${b.def.name} beschädigt! Deine Dorfbewohner kommen zum Reparieren.`, true); } } } });
    safe(() => {
    if (!places.kind&&!v12?.diving) { const mist=sky.mist||0;
      scene.fog.near=50-42*mist;
      scene.fog.far=sight(dt,settings.horizon,sky.rain,sky.front?.fog);
      sky.uniforms.veil.value=1-THREE.MathUtils.smoothstep(scene.fog.far,230,1600);
      waterU.fogNear.value=scene.fog.near;waterU.fogFar.value=Math.min(scene.fog.far,860); }
    });
    safe(() => {
    cullT -= dt; if (cullT <= 0) { cullT = 0.25; nature.cull(camera.position, 30 + 45 * settings.view, !!places.kind);
      cullResources(player.pos,!!places.kind,48+62*settings.view,true);
      places.mountain.visible=false;
      for(const b of world.buildings)b.obj.visible=!places.kind&&b.obj.position.distanceToSquared(camera.position)<(40+50*settings.view)**2; }
    });
    safe(() => {
    fpsN++; fpsT += draw?lastFrameSeconds:dt; if (fpsT >= 0.5) { $('fps').textContent = Math.round(fpsN / fpsT) + ' FPS'; fpsN = 0; fpsT = 0; }
    });
    safe(() => {
    world.clockHour40=sky.hour;world.rain40=sky.rain;world.daylight = sky.day; const industry16=state.journey.deep16;
    world.growth=seasonInfo.growth*(1-(industry16?.pollution||0)*.006)*(industry16?.fertile>industry16?.clock?1.6:1);
    world.rain=sky.rain;
    });
    safe(() => {
    world.remote=coop.isGuest;world.pilot=places?.kind||dedicated37?null:player.pos;world.step(dt, time);
    if((systemTick+=dt)>=.25){
      if(coop.isGuest){
        tickDistrict(state,systemTick,true);
        const d=state.journey.district;
        if(d?.soc&&(!world.roads41||(world.guestRouteClock=(world.guestRouteClock||0)+systemTick)>=3)){
          transport(world,d);world.guestRouteClock=0;
        }
      }
      if(!coop.isGuest){
        regionalTick(state,world,systemTick,(b,broken)=>{
         hostEv({a:broken?'broken':'fixed',id:b.id});dirty=true;
         toast(b.def.name+(broken?' beschädigt':' repariert')+' · LUMA → Meine Welt',broken);
        });
        if(tick16(state,world,systemTick,sky.rain)){
         v10.renderMoney();dirty=true;queueSave();sendInv(true);
        }
        if(!places.kind&&!dedicated37){
         const pts=creep16(deep(state),player.pos,v10.canDig);
         if(pts){terraform(pts,v10,nature);hostEv({a:'land34',pts});dirty=true;state.digDirty=true}
        }
        businessTick(state,world,villagers.list,systemTick);
        world.visitors202=Array.from(coop.peers.values(),peer=>peer.pos).filter(Boolean);
        step50(state,world,player.pos,systemTick,sky,seasonInfo.winter,v24);
        for(const o of state.journey.world50?.orbit||[])step80(o,systemTick);
        if(!places.kind){
          const changed=state.journey.world50?.six?.months;
          tick70(state,world,systemTick);
          if(state.journey.district?.soc?.road120?.enabled){
            world.pave120=(world.pave120||0)-systemTick;
            if(world.pave120<=0){
              world.pave120=3;
              roadWork120(state,world,state.creative||unlocked().includes('strasse'),b=>{
                hostEv({a:'place',t:'strasse',x:b.x,z:b.z,r:0,id:b.id});dirty=true;renderInv();sendInv(true);
              });
            }
          }
          if(!places.kind)journal194(state.journey,player.pos,Math.floor(sky.time/600)+1);
          tick60(state,world,player.pos,systemTick,sky,seasonInfo.winter,v24,events60);
          world.conveyor60=state.journey.world50.six;
          if(changed!==world.conveyor60.months){dirty=true;v10?.renderMoney();}
          if(world.conveyor60.hazards&&world.conveyor60.left>0){
            const vent=summit(),force=strength194(world.conveyor60);
            for(const tree of world.nodesNear('baum',vent?.x??37,vent?.z??84,vent?72:24)){
              if(tree.amount>0&&(v24?.heatAt(tree.x,tree.z)>.3||vent&&force>1&&Math.hypot(tree.x-vent.x,tree.z-vent.z)<40+9*force&&Math.random()<.02))ignite(tree.idx);
            }
          }
        }
        if(probeTick(state,systemTick)){toast('Sonde zurück · 3 Gold gewonnen');renderInv();dirty=true;}
        if(coop.isHost)for(const peer of coop.peers.values()){
          const q=peer.pos;if(q?.vehicle&&q.garage&&q.garage!==player.garage?.id)drivePower(state.journey.drives?.[q.garage],systemTick,Math.min(1,Math.max(0,+q.speed||0)));
        }
        updateRegions(world,state,systemTick,sky.rain,seasonInfo.winter);lifeTick(world,state,systemTick,seasonInfo.winter);
        if(cityPulse(state,world,systemTick,sky.rain,sky)){syncPeople(state.journey.district);world.districtDirty=true;dirty=true;sendInv(true);}
        if(tickDistrict(state,systemTick)){world.districtDirty=true;renderInv();v10.renderMoney();dirty=true;queueSave();if(state.journey.district.staff.length)toast('Lohnlauf · '+state.journey.district.history[0].total+' Taler · '+state.journey.district.places+' Schulplätze');}
        operate(world,state,systemTick,{rain:sky.rain,visitors:Array.from(coop.peers.values(),peer=>peer.pos)});
        runSystems(world,state,systemTick,{time:sky.time,rain:sky.rain});
        const l=progress(state,world);
        const ready=Object.keys(l.completed).filter(k=>!l.claimed[k]).length;
        const label='✦ Akademie'+(ready?' · '+ready:'');
        if($('academyOpen').textContent!==label)$('academyOpen').textContent=label;
      }else if(world.labVersion!==world.layoutVersion){
        world.labVersion=world.layoutVersion;world.labs=world.buildings.filter(b=>b.def.lab);
      }
      systemTick=0;
    }
    field16(world,state,sky.time,player.pos);visualSystems(world,state,dt);drawRigs(world,state,dt);showTunnels(world,state);drawDrifts(world,state.journey);drawAlps(world,state.journey,sky.time);drawLife(world,state,dt,particles,seasonInfo.winter);drawDistrict(world,state,player.pos,dt);streetLife(world,state,player.pos,dt,time);draw50(world,state,player.pos,time,dt);liftPanel(world,player,places?.kind||photo||mode);
    if(draw&&!dedicated37)courier120(state,world,models,scene,places.kind);
    if(draw&&!dedicated37)(tyreTracks??=tracks90(scene))(player,state.journey.world50?.snow||0,!!places.kind);
    fx194.update(dt,player,world,state,sky,particles,sound,places.kind,houseAt());
    if(!places.kind)snowSlide(world,player,dt,seasonInfo.winter,sky.rain,particles,toast);
    if (!coop.isGuest) countMade();
    });
    safe(() => {
    // Send the finished pose once buoyancy has been applied.
    });
    safe(() => {
    physics.step(dt, player.pos, collect);
    });
    safe(() => {
    for (let i = anims.length - 1; i >= 0; i--) if (!anims[i](dt)) anims.splice(i, 1);
    });
    safe(() => {
    updateFx(dt, time); updateFires(dt); updateLaunch(dt); updatePings(dt);
    });
    safe(() => {
    if (!coop.isGuest) hostHazards(dt);
    });
    safe(() => {
    villagers.hungry = state.hungry; villagers.canRepair = !coop.isGuest; villagers.update(dt, time, 1 - sky.day, player.pos); repairSigns.update(world, time, camera.position);
    });
    safe(() => {
    v6Tick(dt, time);
    wildlife15(player.pos,sky.time,!places.kind,!!v12?.diving,camera,toast,coop.isGuest?[]:party152(),coop.isGuest?herdNet.remote:null);
    });
    safe(() => {
    water.position.y = world.floodLevel;
    const afloat=kit13?.alignBoat();
    netTick(dt);
    let count152=0;
    for(const a of avatars.values())if(count152<4&&a.travel?.group.visible&&a.travel.kits[4].visible){
     waterU.uFriends152.value[count152++].set(a.pos.x,a.pos.z,a.face,1);
    }
    while(count152<4)waterU.uFriends152.value[count152++].w=0;
    waterU.uHull.value.set(player.pos.x,player.pos.z,player.face,afloat?1:0);waterU.uFlood.value=world.floodLevel;
    waterU.uWake.value.set(player.pos.x,player.pos.z,player.swimming||kit13?.float?player.speed:(player.vehicle==='bootshaus'||ships.includes(player.vehicle))?player.speed:0);
    });
    safe(() => {
    pfx.update(dt, time, { night: 1 - sky.day, temp:sky.wx?.temp, particles });
    });
    safe(() => {
    extrasTick(dt, time);
    });
    safe(() => {
    $('minimap').style.visibility = places.kind==='moon'||places.kind==='planet' ? 'hidden' : '';
    });
    safe(() => {
    if(mapT<=dt)navigator35.update(player.pos,cam.yaw,places.kind,minimap);
    mapT -= dt;
    if(mapT<=0 && !$('minimap').offsetWidth)mapT=.15;
    if (mapT<=0 && places.kind==='cave' && !$('minimap').classList.contains('hidden')) {mapT=.12;minimap.tunnels(player);}
    if (mapT <= 0 && !places.kind && !$('minimap').classList.contains('hidden')) { mapT = 0.08; minimap.draw(0.08, { radius:tools194.radius,route:state.journey.route194,terrain, fluids:v24, world, peers: friendList(), player: player.pos, face: player.face, villagers: villagers.list, capsule: state.journey.camp14?CAPSULE:null, ruins: !coop.isGuest&&!state.ruinRecovered ? ruins:null }); }
    });
    safe(() => {
    animals.shared16=coop.isHost;if(!coop.isGuest)animals.update(dt, time, player.pos, { day: sky.day, rain: sky.rain });
    updateLegacy(herdNet,animals,dt,coop.isGuest,sky.time,player.pos);
    });
    safe(() => {
    if(!places.kind&&player.area==='Vulkan'){
      const x=192*(Math.floor(player.pos.x/192)+.5),z=192*(Math.floor(player.pos.z/192)+.5);
      const distance=Math.hypot(x-player.pos.x,z-player.pos.z),eruption=sky.time%90<11;
      if(distance<115&&Math.random()<dt*10)particles.smoke(x,height(x,z)+3,z,.4,3);
      if(eruption&&distance<115){
        const y=height(x,z)+8;
        particles.emit('glow',2,{x,y,z},()=>({vx:Math.random()*14-7,vz:Math.random()*14-7,vy:22+Math.random()*13,g:11,life:4,size:.62,r:1,gg:.28,b:.02,ground:true}));
        if(settings.shake&&distance<50)camera.position.y+=.05*Math.sin(45*time);
      }
    }
    particles.update(dt, (x, z) => Math.max(height(x, z), 0.03));
    });
    safe(() => {
    $('clock').textContent = `Tag ${Math.floor(sky.time / 600) + 1} · ${sky.label()}`;
    });
    safe(() => {
    findTarget(); updateGhost();
    });
    safe(() => {
    if (Math.floor(time * 2) !== Math.floor((time - dt) * 2)) renderGoal();
    });
  }
  if(orbitalView){
    if(!running||places?.kind||coop.isGuest){orbitalView.close();return;}
    const view=orbitalView.frame(dt,draw);
    if(view)renderer.render(view.scene,view.camera);
    return;
  }
  if(draw&&dressing&&shown('settings'))safe(()=>dressing.draw(dt));
  else if(draw)safe(()=>{
    try{
      if(running&&world)factoryBatches.begin(world);
      if(watch36){
        const {b,until}=watch36;
        if(!running||performance.now()>until||player.speed>.08||places.kind||(watch36.rig?!state.journey.world50?.items.includes(b)||!b.active:world.byId(b.id)!==b||b.broken||b.paused||!world.hasElec(b)))watch36=null;
        else {
          const [x,z]=DIRS[b.rot];lens36.aspect=camera.aspect;lens36.updateProjectionMatrix();
          if(watch36.rig){
            const offset=b.stride||0;
            lens36.position.set(b.x+x*(offset+.35),b.y+1.64,b.z+z*(offset+.35));
            lens36.lookAt(b.x+x*6,b.y+.8,b.z+z*6);
          }else {lens36.position.set(b.x+.5,b.y+2.5,b.z+.5);lens36.lookAt(b.x+.5+x*6,b.y+.6,b.z+.5+z*6);}
        }
      }
      const view202=watch36?lens36:running&&!places.kind?fx194.camera(camera,player.pos,sky.time):camera;
      if (!watch36 && water.visible && places && !places.kind&&!v12?.diving) safe(() => reflection.render(settings.reflect ?? 1, v24?.mirror(water.position.y + .02) ?? null,view202)); else waterU.uReflOn.value = 0;
      renderer.render(scene,view202);if(running&&!watch36)drawRear(renderer,scene,player);
    }finally{factoryBatches.end();}
  });
}
let lastFrameSeconds=.016;
function loop() {
  if(dedicated37){
    setTimeout(loop,50);
    const elapsed=Math.min(.25,clock.getDelta());
    if(running)for(let left=elapsed;left>1e-6;left-=.05)frame(Math.min(.05,left),clock.elapsedTime-left,false);
    return;
  }
  requestAnimationFrame(loop);
  const elapsed=clock.getDelta(),dt = Math.min(elapsed, 0.05), time = clock.elapsedTime;
  if(running&&settings.adaptive&&!document.hidden){
    const cap=coop.peers.size>2?1.25:navigator.maxTouchPoints?1.5:2;
    const ratio=renderer.getPixelRatio(),next=qualityMonitor.sample(elapsed,ratio,Math.min(devicePixelRatio,settings.res,cap));
    if(Math.abs(next-ratio)>.001)renderer.setPixelRatio(next);
    // weak computer: after 6 s below ~28 fps at the lowest resolution, turn on the power saver once
    saverT = elapsed < .3 && elapsed > 1 / 28 && next <= .61 ? saverT + elapsed : Math.max(0, saverT - elapsed * .5);
    if (saverT > 6 && !settings.saverDone) { settings.saverDone = true; Object.assign(settings, { shadowQ: 'aus', reflect: 0, grass: Math.min(settings.grass, .25), view: Math.min(settings.view, .75), effects: Math.min(settings.effects, .5) }); applySettings();
      toast('⚡ Sparmodus an: Schatten aus, weniger Gras und Detailreichweite, damit es flüssig läuft. In den Einstellungen änderbar.'); }
  }
  lastFrameSeconds=elapsed;frame(dt, time);
}
// test helper: run n frames of game logic quickly without drawing
let simTime = 0;
function simFrames(n, dt = 0.05) { for (let i = 0; i < n; i++) { simTime += dt; frame(dt, clock.elapsedTime + simTime, false); } return window.__errs.slice(-10); }

function collect(type, pos) {
  sound.pop(pos.x, pos.y, pos.z);
  if (coop.isGuest) { coop.send('act', { a: { a: 'give', k: type, n: 1 } }); state.inv[type]++; renderInv(type); return; }
  give(type); renderGoal();
}

async function boot() {
  camera.position.set(24,height(24,10)+12,10);camera.lookAt(0,height(0,0),0);
  loop();
  await loadModels();
  physics = new Physics(scene, models);
  physics.onSplash = (x, z, p) => { particles.splash(x, z, 12, 0.6 + p * 0.4); sound.splash(x, 0, z, 0.5 + p * 0.3); };
  genWorld();regionalModels(world.nodes); cullResources=distantModels(scene,world.nodes); makePlayer();
  animals = new Animals(scene, nature.flowerSpots, particles, sound);
  villagers = new Villagers(scene, world); villagers.town=state;villagers.onSale=()=>{renderInv();v10?.renderMoney();dirty=true;queueSave();}; repairSigns = new RepairSigns(scene);
  villagers.onRepair = (v, b) => { const s = b.def.size; toast(`${v.name} hat ${b.def.name} repariert`); particles.sparks(b.x + s / 2, b.y + 1, b.z + s / 2, 12); particles.dust(b.x + s / 2, b.y + .3, b.z + s / 2, 10); sound.thunk?.(b.x + s / 2, b.y, b.z + s / 2); hostEv({ a: 'fixed', id: b.id }); };
  minimap = new Minimap($('minimap')); pfx = new PlayerFx(scene, renderer, player);
  sky.onLightning = lightningStrike;
  ports = new Ports(scene, world); emotes = new Emotes(scene, particles, sound); pet = new Pet(scene); race = new Race(scene);
  pet.pos.copy(player.pos); applySuit();
  places = new Places(scene, { height, particles, sound, toast }); seasons = new Seasons(scene, TPL, terrain, sky, nature.grassMat); wfx = new WeatherFx(scene); trader = new Trader(scene, height);
  if (state.moon) Object.assign(places.base, state.moon), places.drawBase();
  state.geo13=earth.origin;
  world.mine16=b=>coop.isGuest||!!extract(state,b.x,b.z,5,true);
  v10 = createV10({ openMine:openMine16,dig15,scene, camera, player, state, give, toast, sound, particles, physics, nature, terrain, places, $, cv, models, coop,renderInv, get ach(){return ach;}, onPlanet:i=>social?.visitedPlanet(i),
    keys, cam, get world() { return world; }, act: a => act(a), setMode: m => setMode(m), getMode: () => mode, fade, markDirty: () => { dirty = true; },
    spendItem: (k, n) => { if (coop.isGuest) coop.send('act', { a: { a: 'spend', k, n } }); state.inv[k] = Math.max(0, state.inv[k] - n); renderInv(); dirty = true; } });
  social = createSocial({ state, settings, toast, give, $, sound, get ach(){return ach;}, coop, away:()=>visiting||coop.isGuest, persist:()=>{dirty=true;queueSave();}, get world() { return world; }, earn: n => v10.earn(n), saveSettings: () => applySettings(),
    spendItem: (k, n) => { if (coop.isGuest) coop.send('act', { a: { a: 'spend', k, n } }); state.inv[k] = Math.max(0, state.inv[k] - n); renderInv(); dirty = true; },
    place: () => places.kind === 'planet' ? 'auf ' + v10.planet.p.name : places.kind === 'moon' ? 'auf dem Mond' : places.kind === 'cave' ? 'im Ostberg' : 'auf der Insel',
    joinRoom: code => joinFriend(code), ensureHost: async () => { if(rooms.code){toast('Den privaten Link direkt im Koop-Fenster kopieren.');return null;}if (coop.isHost) return coop.code; if (coop.active) { toast('Du bist gerade Gast in einem anderen Spiel.', true); return null; } return (await startHost()) ? coop.code : null; } });
  music.onPiece = n => toast('♪ ' + n);
  setupTouch({ keys, cam, zoom:zoomView, book:book30, press: k => { dispatchEvent(new KeyboardEvent('keydown', { code: k })); setTimeout(() => dispatchEvent(new KeyboardEvent('keyup', { code: k })), 120); } });
  $('loading').textContent = 'Verbinde mit der Cloud …';
  const cloud = earth.cloud;

  if(cloud.account)ach=new Achievements(cloud.suffix);
  const save = earth.saved;earth.saved=null;
  try { if (!save && localStorage.getItem('vszs-creative-' + activeSlot())) { state.creative = true; localStorage.removeItem('vszs-creative-' + activeSlot()); setTimeout(() => toast('🎨 Kreativmodus: Bauen und Forschen kostet nichts.'), 4000); } } catch { /* ignore */ }
  if (save && save.v === 1) {
    Object.assign(state.inv, save.inv); state.researched = save.researched || []; Object.assign(state.stats, save.stats); state.won = !!save.won; state.goals = save.goals || []; loadExtra(save);
    if (save.player && inIsland(...save.player) && !solid(...save.player)) { player.pos.x = save.player[0]; player.pos.z = save.player[1]; player.pos.y = Math.max(world.ground(player.pos.x, player.pos.z), waterFloor(player.pos.x, player.pos.z)); }
    if (save.cam) Object.assign(cam, save.cam);
    if (save.time) sky.time = save.time;
    wildlife15.sim.load(save.wild152);
    for (const b of state.blocks || []) { try { registerBlock(b, addModel); } catch (e) { reportErr(e); } }
    world.load(save.world || {});applyLines(world,state);indexSites(world,state.journey.district);
    resumeCity(state,world,save);catchUp(state,save.civicTime);v10?.renderMoney();
    player.pos.y=Math.max(world.surface(player.pos.x,player.pos.z,save.feetY??-Infinity),waterFloor(player.pos.x,player.pos.z));
    $('play').textContent = 'Weiterspielen';
  } else $('play').textContent = 'Spielen';
  try { v12 = createV12({disembark:()=>kit13?.leave(),surface42, scene, camera, player, state, give, toast, sound, particles, places, $, coop, sky,
    get world() { return world; }, get v10() { return v10; }, get physics() { return physics; }, markDirty: () => { dirty = true; }, getMode: () => mode,
    earn: n => v10.earn(n), addSatiety: f => { satiety = Math.min(1, satiety + f); }, blocked: (x, z) => blocked(x, z),
    ground: (x, z) => places.kind ? places.ground(x, z) : Math.max(world.ground(x, z), waterFloor(x, z)),
    spendItem: (k, n) => { if (coop.isGuest) coop.send('act', { a: { a: 'spend', k, n } }); state.inv[k] = Math.max(0, state.inv[k] - n); renderInv(); dirty = true; } }); } catch (e) { reportErr(e); }
  try { v17 = createV17({ scene, camera, player, state, give, toast, sound, particles, $, coop, sky, avatars,
    get world() { return world; }, get places() { return places; }, get villagers() { return villagers; }, getMode: () => mode,
    earn: n => v10.earn(n), markDirty: () => { dirty = true; },
    spendItem: (k, n) => { if (coop.isGuest) coop.send('act', { a: { a: 'spend', k, n } }); state.inv[k] = Math.max(0, state.inv[k] - n); renderInv(); dirty = true; },
    setCamOverride: f => { camOverride = f; },
    pasteBlueprint: list => { if (mode) setMode(null); bp = { step: 'paste', list: list.map(c => ({ ...c })) }; toast(`Bauplan bereit (${list.length} Teile): Klicke dorthin, wo er hin soll. R dreht, Esc beendet.`); },
    swap: (b, type) => { const { x, z, rot } = b; if (coop.isGuest) return; world.remove(b); hostEv({ a: 'remove', id: b.id }); const nb = world.place(type, x, z, rot); hostEv({ a: 'place', t: type, x, z, r: rot, id: nb.id }); dirty = true; queueSave(); },
    sleep: () => sleepInBed() }); } catch (e) { reportErr(e); }
  powerLines = new PowerLines(scene); setVillagerToast(m => toast(m));
  $('btnStars').onclick = () => v17?.starBook(); $('btnGames').onclick = () => v17?.games();
  // v2.2 features load after the game is running (smaller first download)
  import('./v22.js').then(m => { v22 = m.createV22({ scene, player, state, toast, give, sound, renderer, sky, coop, stats, keys, cam, cv,
    get world() { return world; }, get places() { return places; }, get villagers() { return villagers; }, getMode: () => mode, season: () => seasonInfo?.season, slot: activeSlot,
    earn: n => v10.earn(n), markDirty: () => { dirty = true; }, setCamOverride: f => { camOverride = f; },
    spendItem: (k, n) => { if (coop.isGuest) coop.send('act', { a: { a: 'spend', k, n } }); state.inv[k] = Math.max(0, state.inv[k] - n); renderInv(); dirty = true; } });
    $('btnBook').onclick = () => v22.book('hb'); $('btnMoon').onclick = () => v22.moon(); }).catch(reportErr);
  import('./mobs.js').then(m => { TPL.wachturm ||= m.towerModel(); mobs = m.createMobs({rescue:()=>coop.active&&coop.peers.size>0&&!player.vehicle&&!player.passenger&&!player.vine170&&!places.kind,guest:()=>coop.isGuest,bite:bite152,strike:(id,n)=>act({a:'strike152',mob:id,weapon:-1}),
    nearest(pos){
     let p=player.pos,d=dedicated37?Infinity:p.distanceTo(pos);
     if(coop.isHost)for(const [peer,v] of coop.peers){
      const q=v.pos;if(!q||q.env||q.safe)continue;
      const r=Math.hypot(pos.x-q.x,pos.y-q.y,pos.z-q.z);
      if(r<d){p={...q,peer};d=r}
     }
     return p;
    },scene, player, state, toast, sound, height, isWater, inIsland, particles, camera, sky, settings, capsule: CAPSULE, fade,
    get world() { return world; }, get places() { return places; }, running: () => running, mode: () => mode, satiety: () => satiety, day: () => Math.floor(sky.time / 600),
    give: (k, n) => act({ a: 'give', k, n }), itemName: k => ITEMS[k]?.name || k, markDirty: () => { dirty = true; } }); }).catch(reportErr);
  import('./v25.js').then(m => { v25 = m.createV25({ coop,player, state, toast, sound, addModel, scene, particles, give: (k, n) => give(k, n, false), renderInv: () => renderInv(), itemIcon: k => ITEM_ICONS[k] || '•', refreshBuildMenu: () => renderBar(),
    get world() { return world; }, get places() { return places; }, getMode: () => mode, markDirty: () => { dirty = true; },
    spendItem: (k, n) => { if (coop.isGuest) coop.send('act', { a: { a: 'spend', k, n } }); state.inv[k] = Math.max(0, state.inv[k] - n); renderInv(); dirty = true; } }); }).catch(reportErr);
  import('./v24.js').then(m => { v24 = m.createV24({ scene, water,blocked,hostEv,player, state, toast, give, sound, particles, sky, coop, v10, fade,
    get world() { return world; }, get places() { return places; }, getMode: () => mode, refreshMesh: (...a) => v10.refreshMesh(...a),
    earn: n => v10.earn(n), markDirty: () => { dirty = true; }, setCamOverride: f => { camOverride = f; },
    breakBuilding: b => { b.broken = true; hostEv({ a: 'broken', id: b.id }); },
    spendItem: (k, n) => { if (coop.isGuest) coop.send('act', { a: { a: 'spend', k, n } }); state.inv[k] = Math.max(0, state.inv[k] - n); renderInv(); dirty = true; } }); }).catch(reportErr);
  journey=expedition(scene,world,state);
  if(journey.blocked(player.pos.x,player.pos.z))player.pos.set(109,height(109,-2.5),-2.5);
  accountMenu(save);loadPaint(settings.paint, () => applySuit());applySuit();social.week();

  $('loading').textContent = cloudReady() ? 'Lokale Sicherung und Cloud-Speicher' : (cloud.reason||'Cloud nicht erreichbar')+' · Spielstand auf diesem Gerät';
  $('play').disabled = false;
  try { start20(); } catch (e) { reportErr(e); }
  renderInv(); renderGoal();
  kit13=gear(player,scene,height,()=>running&&!places?.kind&&!photo&&!mode&&!player.vehicle,toast,()=>!!state.journey.camp14,()=>act({a:'camp14'}),()=>v12?.key({code:'KeyQ'}),()=>v12?.diving,surface42,openAnimals,particles);
  const earthBack=document.createElement('button');earthBack.className='mbtn';earthBack.textContent='Erde · Startort wechseln';earthBack.onclick=()=>location.assign(location.pathname);$('play').after(earthBack);
  initMenus(); $('mHost').disabled = false; $('mJoinOpen').disabled = false;
  updateSlotBtn();
  $('mSlots').onclick = () => { $('mMain').classList.add('hidden'); $('slotsMenu').classList.remove('hidden'); renderSlots(); };
  $('slotsBack').onclick = () => { $('slotsMenu').classList.add('hidden'); $('mMain').classList.remove('hidden'); updateSlotBtn(); };
  $('pSlots').onclick = async () => { $('pSlots').disabled = true; $('pSlots').textContent = 'Speichere …'; if (!coop.isGuest) await doSave(); location.reload(); };
  $('play').onclick = () => {
    startGame();
    if (!state.researched.length && state.stats.holz === 0) setTimeout(() => toast('LUMA: „Kannst du mich hören? Sammle zuerst Holz. Ich helfe dir dann weiter.“'), 600);
  };
  $('reset').onclick = async () => { if (!$('reset').dataset.sure) { $('reset').dataset.sure = 1; $('reset').textContent = 'Wirklich alles löschen? Nochmals klicken.'; return; }
    await resetGame(); state.goals = []; location.reload(); };
  if(dedicated37){
    window.__host37={
      async open(room){
        if(running)throw Error('Server läuft bereits');
        if(/^[A-F0-9]{24}$/.test(room)){
          await rooms.open(room,'Stadtserver');
          if(!coop.isHost){coop.leave();throw Error('Raum bereits aktiv');}
        }else if(location.hostname==='127.0.0.1'&&room==='LOCAL'&&new URLSearchParams(location.search).get('net')==='local'){
          await coop.host('LOCAL','Stadtserver');
        }else throw Error('Privater Raumcode erforderlich');
        visiting=true;running=true;clock.getDelta();closeM('start');
      },
      online:()=>running&&coop.isHost,
      async stop(){if(rooms.code&&coop.isHost)await rooms.commit(true);running=false;coop.leave();}
    };
  }
  window.__game = {get story20(){return story20},get clima20(){return clima20},get pass20(){return pass20},get expedition(){return journey},avatars,get gear152(){return kit13},wildlife15, get mobs(){return mobs;}, get fluids(){return v24;}, showIntro, get v12() { return v12; }, get social(){return social;}, get v10() { return v10; }, simFrames, throwSpear, eatFood, get satiety(){return satiety}, get trader() { return trader; }, get villagers() { return villagers; }, get places() { return places; }, goMoon, emotes, doEmote, startRace, setPhoto, ach, get race() { return race; }, lightningStrike, get burning() { return burning; }, launch, renderGoal, coop, act, cam, state, get world() { return world; }, get player() { return player; }, give, setMode, toggleLuma, sky, get physics() { return physics; }, get animals() { return animals; }, particles, sound };
}
// Survival and recreational movement. The world save retains fullness.
let satiety=1, spearCooldown=0, hudTimer=0;
const spears=[];
function throwSpear(){
 if(!running||photo||places?.kind||mode||player.slide)return;
 const mounted=weapons.find(v=>v.vehicle&&v.vehicle===player.vehicle);
 if(!mounted&&!state.creative&&!state.researched.includes('jagd'))return toast('Erforsche zuerst Speer und Grillstelle bei LUMA',true);
 if(spearCooldown>0)return;
 const tool=mounted||weapons[available(state,equipped13)?equipped13:0];
 if(tool.pulse){
  spearCooldown=tool.cool;
  const hit=mobs?.aim(player.pos,player.face,tool.range)||aim152(tool);
  act({a:'strike152',id:hit?.wild,mob:hit?.mob?hit.net:0,weapon:weapons.indexOf(tool)});
  return;
 }
 spearCooldown=tool.cool;player.windup=.76;
 const hit=null;
 const start=player.pos.clone().add(new THREE.Vector3(0,1.1,0));
 const end=hit?hit.pos.clone().add(new THREE.Vector3(0,hit.deer ? .65 : .28,0)):start.clone().add(new THREE.Vector3(Math.cos(player.face)*14,-.8,-Math.sin(player.face)*14));
 const g=new THREE.Group(), shaft=new THREE.Mesh(new THREE.CylinderGeometry(.018,.026,1.25,6),new THREE.MeshStandardMaterial({color:'#92613d',roughness:.92}));
 const point=new THREE.Mesh(new THREE.ConeGeometry(.065,.23,5),new THREE.MeshStandardMaterial({color:'#b1b6bb',roughness:.7}));point.position.y=.74;g.add(shaft,point);
 if(tool.color)point.material.color.set(tool.color);
 if(tool.axe){
  point.visible=false;shaft.scale.y=.65;
  const blade=new THREE.Mesh(new THREE.BoxGeometry(.36,.21,.075),point.material.clone());
  blade.position.set(.09,.32,0);g.add(blade);
 }else if(tool.knife){shaft.scale.y=.15;point.position.y=.23;point.scale.y=1.4;}
 g.position.copy(start);g.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),end.clone().sub(start).normalize());scene.add(g);
 spears.push({g,start,end,t:-.33,hit,tool});
 sound.step(start.x,start.y,start.z,false);
}
function sleepInBed() {
  if (sky.day >= 0.35) return toast('Du bist noch nicht müde. Schlafen geht abends und nachts.', true);
  if (coop.isGuest) return toast('Nur der Host kann die Nacht überspringen.', true);
  fade(() => { const d = Math.floor(sky.time / 600), h = sky.hour; sky.time = (h < 7 ? d : d + 1) * 600 + 7 / 24 * 600; satiety = Math.max(.2, satiety - .1); sendSync?.();
    toast('Gut geschlafen! Ein neuer Morgen beginnt.'); doSave(true); });
}
const meals={proviant:1,kuchen:.72,braten:.55,kaese:.45,brot:.42,honig:.32,nahrung:.3,milch:.22,fleisch:.15};
// key hints fade out once you know the basics; F1 always shows all keys
let hintT20=0;
function hints20(dt){ if(!settings.hints||settings.hintsDone||!running||mode)return; hintT20+=dt;
 if(hintT20>240){settings.hintsDone=true;settings.hints=false;applySettings();toast('Die Tastenhilfe ist jetzt ausgeblendet. F1 zeigt dir alle Tasten.');} }
let near20={t:0};
function close20(re,r){ // buildings matching re within r metres, refreshed twice a second
 const k=re.source,now=performance.now(),c=near20[k];if(c&&now-c.at<500)return c.v;
 const p=player.pos,v=world.buildings.some(b=>!b.broken&&re.test(b.type)&&Math.hypot(b.x+b.def.size/2-p.x,b.z+b.def.size/2-p.z)<r+b.def.size/2&&Math.abs(b.y-p.y)<4)||(!!state.journey.camp14&&re.test('lagerfeuer')&&Math.hypot(3.5-p.x,2.5-p.z)<r);
 near20[k]={at:now,v};return v;
}
function start20(){
 const stop=()=>{for(const k in keys)keys[k]=false},spend=(k,n)=>{if(coop.isGuest)coop.send('act',{a:{a:'spend',k,n}});state.inv[k]=Math.max(0,state.inv[k]-n);renderInv();dirty=true},base={state,player,toast,stop,running:()=>running,mode:()=>!!mode||photo,place:()=>!!places?.kind,dirty:()=>{dirty=true},itemName:k=>ITEMS[k]?.name||k,give:(k,n)=>act({a:'give',k,n}),jingle:()=>sound.jingle()};
 story20=createStory({...base,steps:STEPS,goal:$('goal'),guest:()=>coop.isGuest,earth:()=>!!earth.origin&&!places?.kind,world:()=>world,pos:()=>player.pos,yaw:()=>cam.yaw});
 clima20=createClimate({...base,spend,on:()=>settings.climate!==false,satiety:()=>satiety,near:close20,weather:()=>sky.wx||{},day:()=>sky.day,rain:()=>sky.rain,paused:()=>shown('pause')||shown('settings')||photo,
  inside:()=>world.buildings.some(b=>b.def.hollow&&Math.abs(b.x-player.pos.x)<8&&Math.abs(b.z-player.pos.z)<8&&insideHouse(b,player.pos.x,player.pos.z)),
  snow:()=>!!earth.origin&&(player.pos.y>=snowline(earth.origin[0])||earth.snow>.2),sip:()=>{player.handFood=.6;sound.pop(player.pos.x,player.pos.y,player.pos.z)}});
 pass20=createPassport({...base,scene,height,blocked:(x,z)=>world.nodeTiles.has(Math.floor(x)+','+Math.floor(z))||!!world.at(Math.floor(x),Math.floor(z))||blocked(x,z),banner:h=>story20.banner(h),go:t=>{navigator35.go(t);makePing(t.x,t.z,t.name,'#f2c230');toast('Folge dem Pfeil zum Stempelkasten.')}});
}
function eatFood(){
 if(!running||mode||photo||!settings.hunger)return;
 if(satiety>.995)return toast('Du bist bereits satt.');
 const k=Object.keys(meals).find(k=>state.inv[k]>0);
 if(!k)return toast('Keine Nahrung im Inventar',true);
 satiety=Math.min(1,satiety+meals[k]);
 player.handFood=.95;act({a:'eat',k});dirty=true;toast(ITEMS[k].name+' gegessen');sound.pop(player.pos.x,player.pos.y,player.pos.z);
}
function updateSurvival(dt){
 if(!shown('pause')&&!shown('luma')&&!shown('settings')&&settings.hunger&&!photo) satiety=Math.max(0,satiety-dt*(player.sprint ? .00085 : .0005));
 spearCooldown=Math.max(0,spearCooldown-dt);
 for(let i=spears.length-1;i>=0;i--){
  const s=spears[i];
  if(s.t<0){
    s.t+=dt;
    const hand=player.armR.localToWorld(new THREE.Vector3(.05,-.55,.02));
    s.g.position.copy(hand);
    const aim=new THREE.Vector3(Math.cos(player.face),.16,-Math.sin(player.face)).normalize();
    s.g.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),aim);
    if(s.t<0)continue;
    s.t=0;s.start.copy(hand);
    s.hit=places.kind?null:mobs?.aim(player.pos,player.face,s.tool.range)||aim152(s.tool);
    if(s.hit)s.end.copy(s.hit.pos).add(new THREE.Vector3(0,s.hit.deer ? .65 : .28,0));
    else s.end.copy(hand).addScaledVector(aim,s.tool.range).setY(hand.y-.8);
    s.duration=Math.max(.16,s.start.distanceTo(s.end)/21);
  }
  s.t+=dt/s.duration;
  const tangent=s.end.clone().sub(s.start);tangent.y+=Math.PI*.6*Math.cos(s.t*Math.PI);
  s.g.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),tangent.normalize());
  if(s.tool.axe)s.g.rotateZ(s.t*Math.PI*4);
  s.g.position.lerpVectors(s.start,s.end,Math.min(1,s.t));s.g.position.y+=Math.sin(Math.min(1,s.t)*Math.PI)*.6;
  if(s.t>=1){scene.remove(s.g);s.g.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});spears.splice(i,1);
   if(s.hit?.wild||s.hit?.mob)act({a:'strike152',id:s.hit.wild,mob:s.hit.mob?s.hit.net:0,weapon:weapons.indexOf(s.tool)});
   else if(s.hit?.killed){const meat=s.hit.deer?3:1,hide=s.hit.deer?2:1;act({a:'give',k:'fleisch',n:meat});act({a:'give',k:'fell',n:hide});ach.bump('hunt');dirty=true;toast('Jagd erfolgreich · +'+meat+' Fleisch · +'+hide+' Fell');}
   else if(s.hit)toast('Treffer!');
  }
 }
 hudTimer-=dt;if(hudTimer<=0){hudTimer=.15;$('vitals').classList.toggle('hidden', !settings.hunger||!!mode||photo||!!player.vehicle);$('food').style.width=(satiety*100)+'%';$('food').style.background=satiety<.18?'#ff7967':satiety<.4?'#eac36d':'#86d6a5';}
}
function startSlide(b){
 if(player.slide||photo||places?.kind)return;
 const local=(x,y,z)=>new THREE.Vector3(x,y,z).applyAxisAngle(new THREE.Vector3(0,1,0),-b.rot*Math.PI/2).add(new THREE.Vector3(b.x+1.5,b.y,b.z+1.5));
 player.slide={t:0,start:player.pos.clone(),top:local(-1.05,2.18,0),end:local(1.2,.35,0),exit:local(1.85,.02,0)};
 player.face=b.rot*Math.PI/2;player.vy=0;ach.bump('slide');toast('Los geht’s!');
}
function updateSlide(dt){
 const s=player.slide;s.t+=dt;
 if(s.t<1.15)player.pos.lerpVectors(s.start,s.top,s.t/1.15);
 else if(s.t<2.15){const u=s.t-1.15;player.pos.lerpVectors(s.top,s.end,u*u);}
 else {player.pos.lerpVectors(s.end,s.exit,Math.min(1,(s.t-2.15)*3));}
 player.obj.position.copy(player.pos);player.obj.rotation.y=player.face;
 if(player.legL){
   const climb=s.t<1.15,step=Math.sin(s.t*17);
   player.legL.rotation.z=climb ? .35+.35*step:1.36;player.legR.rotation.z=climb ? .35-.35*step:1.36;
   player.armL.rotation.z=climb?1.86-.57*step:2.52;player.armR.rotation.z=climb?1.86+.57*step:2.52;
   player.joints[0](climb ? .6+.4*step:.2);player.joints[1](climb ? .6-.4*step:.2);
   player.body.rotation.z=climb?-.09:.23;
   if(!climb)player.obj.position.y-=.68;
 }
 const look=player.pos.clone().add(new THREE.Vector3(0,1.1,0));camera.position.lerp(look.clone().add(new THREE.Vector3(Math.sin(cam.yaw)*5,3,Math.cos(cam.yaw)*5)),Math.min(1,dt*5));camera.lookAt(look);
 if(s.t>=2.5){player.slide=null;player.vy=0;player.visY=player.pos.y;player.onGround=false;if(isWater(player.pos.x,player.pos.z)){particles.splash(player.pos.x,player.pos.z,24,.8);sound.splash(player.pos.x,0,player.pos.z,.8);}}
}

boot();
