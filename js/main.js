import { spawnAnomaly } from './js/anomalies.js';
(()=>{'use strict';
const $=id=>document.getElementById(id);window.addEventListener('error',e=>{const d=$('desc');if(d)d.textContent='ОШИБКА ЗАПУСКА: '+(e.message||'неизвестная ошибка')+' (обнови страницу и сообщи этот текст разработчику)';});window.addEventListener('unhandledrejection',e=>{const d=$('desc');if(d)d.textContent='ОШИБКА ЗАПУСКА: '+(e.reason?.message||String(e.reason));});let scene,camera,renderer,clock,audio,master,level=0,running=false,anomaly=false,turned=false,yaw=0,pitch=0,keys={},lamps=[],poster,door,bin,sign,noteObject,flashlight,flashlightOn=true,flashlightBattery=100,batteryCell,batteryCellTaken=false,noteRead=false,noteOpen=false,odd=[],sectorDecor=[],step=0,turning=0,turnGoal=0,walked=false;const sectorNames=["ПОДЗЕМНЫЙ ПЕРЕХОД","ЗАКРЫТЫЙ АРХИВ","ЖИЛОЙ БЛОК","МЕДИЦИНСКОЕ КРЫЛО","ТЕХНИЧЕСКИЙ ЭТАЖ","СТАРАЯ СТАНЦИЯ","СЛУЖЕБНЫЙ ТОННЕЛЬ","НУЛЕВОЙ СЕКТОР"];
const START=7,END=-25;const mat=(c,r=1)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
function tex(draw,w=512,h=512){let c=document.createElement('canvas');c.width=w;c.height=h;let x=c.getContext('2d');draw(x,w,h);let t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t}
function textures(){let concrete=tex((x,w,h)=>{x.fillStyle='#555b55';x.fillRect(0,0,w,h);for(let i=0;i<15000;i++){x.fillStyle='rgba(0,0,0,'+(Math.random()*.16)+')';x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*4,1+Math.random()*3)}for(let i=0;i<22;i++){x.strokeStyle='#343a35';x.beginPath();x.moveTo(Math.random()*w,Math.random()*h);x.lineTo(Math.random()*w,Math.random()*h);x.stroke()}});let tile=tex((x,w,h)=>{x.fillStyle='#343c37';x.fillRect(0,0,w,h);for(let y=0;y<h;y+=64)for(let a=0;a<w;a+=64){x.fillStyle=(a/64+y/64)%2?'#414a43':'#303832';x.fillRect(a+2,y+2,60,60);x.strokeStyle='#171e19';x.lineWidth=3;x.strokeRect(a+1,y+1,62,62)}});let poster=tex((x,w,h)=>{x.fillStyle='#b8b6a8';x.fillRect(0,0,w,h);x.fillStyle='#202823';x.fillRect(15,15,w-30,h-30);x.fillStyle='#ddd8c5';x.textAlign='center';x.font='bold 42px Arial';x.fillText('НЕ ЖДИ',256,75);x.fillText('ПОМОЩИ',256,125);x.fillStyle='#737a70';x.fillRect(100,160,312,210);x.fillStyle='#161c18';x.beginPath();x.arc(256,240,72,0,7);x.fill();x.fillStyle='#d0cbbb';x.beginPath();x.arc(230,225,7,0,7);x.arc(282,225,7,0,7);x.fill();x.font='22px Arial';x.fillText('ВЫХОД РЯДОМ',256,420)});let sign=tex((x,w,h)=>{x.fillStyle='#14221a';x.fillRect(0,0,w,h);x.strokeStyle='#c4d0c3';x.lineWidth=8;x.strokeRect(8,8,w-16,h-16);x.fillStyle='#e5eee4';x.font='bold 170px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('0',128,135)},256,256);return{concrete,tile,poster,sign}}
let T;
function box(w,h,d,m,x,y,z){let o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);scene.add(o);return o}
function build(){scene=new THREE.Scene();scene.background=new THREE.Color(0x182019);scene.fog=new THREE.FogExp2(0x18221b,.018);camera=new THREE.PerspectiveCamera(74,innerWidth/innerHeight,.08,100);camera.position.set(0,1.65,START);scene.add(camera);
let wm=new THREE.MeshStandardMaterial({map:T.concrete}),fm=new THREE.MeshStandardMaterial({map:T.tile}),pm=new THREE.MeshStandardMaterial({map:T.poster}),sm=new THREE.MeshStandardMaterial({map:T.sign,emissive:0x17251b});
box(4.8,.18,38,fm,0,-.09,-9);box(4.8,.18,38,wm,0,3.15,-9);box(.18,3.2,38,wm,-2.4,1.5,-9);box(.18,3.2,38,wm,2.4,1.5,-9);
box(10,.18,5,fm,5,-.09,-26.5);box(10,.18,5,wm,5,3.15,-26.5);box(.18,3.2,5,wm,10,1.5,-26.5);box(10,3.2,.18,wm,5,1.5,-24);box(10,3.2,.18,wm,5,1.5,-29);
for(let z=-2;z>-27;z-=5){for(let s of [-1,1]){let d=box(.08,2.3,.95,mat(0x343d37),s*2.29,1.2,z);if(!door)door=d;box(.03,2.15,.05,mat(0x69746b),s*2.23,1.2,z-.38);box(.04,.08,.08,mat(0xa18f61),s*2.2,1.05,z+.32)}}
poster=box(1.15,1.55,.06,pm,-2.29,1.75,-5);poster.rotation.y=Math.PI/2;
for(let z=4;z>-28;z-=5){box(.85,.09,2.2,mat(0x101713),0,3.02,z);let bulb=box(.62,.025,1.85,new THREE.MeshBasicMaterial({color:0xc4d6c5}),0,2.96,z);let light=new THREE.PointLight(0xd5e5d5,1.35,11);light.position.set(0,2.7,z);scene.add(light);lamps.push({light,bulb,base:1.35,phase:Math.random()*7})}
sign=box(.8,.8,.08,sm,0,2.2,-26.8);sign.rotation.y=Math.PI;noteObject=box(.04,.48,.34,mat(0xc8bd91),2.27,1.35,-10);batteryCell=box(.22,.42,.12,mat(0x9ebd75),1.45,.28,-16);batteryCell.material.emissive=new THREE.Color(0x263d16);batteryCell.userData.pickup=true;noteObject.rotation.z=-.08;noteObject.userData.note=true;bin=box(.55,.8,.55,mat(0x242b27),1.6,.4,-20);bin.userData.home=bin.position.clone();
let ambient=new THREE.AmbientLight(0x9eae9f,.38);scene.add(ambient);scene.add(new THREE.HemisphereLight(0xb4c5b5,0x202820,.32));flashlight=new THREE.SpotLight(0xe5f0dc,2.2,17,Math.PI/7,.45,1.2);flashlight.position.set(0,0,0);flashlight.target.position.set(0,0,-1);camera.add(flashlight);camera.add(flashlight.target);
}
function audioInit(){let C=window.AudioContext||window.webkitAudioContext;if(!C)return;audio=new C();master=audio.createGain();master.gain.value=.4;master.connect(audio.destination);let o=audio.createOscillator(),g=audio.createGain(),f=audio.createBiquadFilter();o.type='sawtooth';o.frequency.value=52;f.type='lowpass';f.frequency.value=120;g.gain.value=.018;o.connect(f);f.connect(g);g.connect(master);o.start()}
function tone(freq,dur,type='sine',vol=.12,delay=0){if(!audio)return;let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay;o.type=type;o.frequency.setValueAtTime(freq,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.05)}
function foot(){tone(75+Math.random()*25,.12,'triangle',.08)}function success(){tone(440,.14,'sine',.12);tone(660,.2,'sine',.12,.13);tone(880,.25,'sine',.1,.28)}function fail(){tone(95,.8,'sawtooth',.3);tone(48,1,'square',.2,.12)}
function drone(){tone(42,2.8,'sawtooth',.16);tone(47,2.4,'triangle',.08,.12)}
function resetScene(){noteRead=false;batteryCellTaken=false;if(batteryCell){batteryCell.visible=true;}anomaly=false;turned=false;turning=0;walked=false;yaw=0;pitch=0;camera.position.set(0,1.65,START);camera.rotation.set(0,0,0);lamps.forEach(l=>{l.light.color.setHex(0xb9cbb7);l.light.intensity=l.base;l.bulb.material=new THREE.MeshBasicMaterial({color:0xc4d6c5})});poster.material=new THREE.MeshStandardMaterial({map:T.poster});door.scale.y=1;bin.position.copy(bin.userData.home);bin.rotation.set(0,0,0);sign.material=new THREE.MeshStandardMaterial({map:T.sign,emissive:0x17251b});odd.forEach(o=>scene.remove(o));odd=[];applySectorTheme()}
function updateLevel(){ $('level').textContent='СЕКТОР '+level+' / 8';$('stats').firstChild.textContent=sectorNames[Math.min(level,7)];$('objective').textContent=['ЗАДАЧА: ИЗУЧИ ПЕРЕХОД','ЗАДАЧА: НАЙДИ ДОКУМЕНТЫ','ЗАДАЧА: ПРОВЕРЬ КВАРТИРЫ','ЗАДАЧА: ОСМОТРИ ПАЛАТЫ','ЗАДАЧА: ПРОВЕРЬ ОБОРУДОВАНИЕ','ЗАДАЧА: НАЙДИ ПУТЬ НА ПЛАТФОРМУ','ЗАДАЧА: ИДИ ПО ТОННЕЛЮ','ЗАДАЧА: ДОБЕРИСЬ ДО НУЛЯ'][Math.min(level,7)]}
function labelTexture(text,accent){return tex((x,w,h)=>{x.fillStyle='#101713';x.fillRect(0,0,w,h);x.fillStyle=accent;x.fillRect(0,0,w,18);x.fillStyle='#e3e9df';x.font='bold 34px Arial';x.textAlign='center';x.fillText(text, w/2, h/2+12);x.strokeStyle='#8b988c';x.lineWidth=5;x.strokeRect(8,8,w-16,h-16)},512,128)}
function addSectorProp(w,h,d,color,x,y,z){const p=box(w,h,d,mat(color),x,y,z);sectorDecor.push(p);return p}
function applySectorTheme(){
 sectorDecor.forEach(o=>scene.remove(o));sectorDecor=[];
 if(batteryCell){batteryCell.position.set(level%2? -1.45:1.45,.28,-15.5-(level%3)*2);batteryCell.visible=true;}
 const palettes=[
  {fog:0x18221b,light:0xd5e5d5,accent:'#b7c9b8',name:'ПЕРЕХОД'},
  {fog:0x20231d,light:0xe2d5ad,accent:'#d2b66c',name:'АРХИВ'},
  {fog:0x1c2026,light:0xb6c9df,accent:'#9fb5d2',name:'ЖИЛОЙ БЛОК'},
  {fog:0x202024,light:0xd6d2dc,accent:'#c2b5c9',name:'МЕДБЛОК'},
  {fog:0x20251f,light:0xc9d6ad,accent:'#a8bd82',name:'ТЕХЭТАЖ'},
  {fog:0x1c2025,light:0xb4cbd4,accent:'#9cc4d0',name:'СТАНЦИЯ'},
  {fog:0x171d1d,light:0xc2c9c4,accent:'#9eaaa4',name:'ТОННЕЛЬ'},
  {fog:0x211b20,light:0xd6b8c9,accent:'#c58ca7',name:'НУЛЕВОЙ'}
 ];
 const p=palettes[Math.min(level,7)];
 scene.fog.color.setHex(p.fog);scene.background.setHex(p.fog);
 lamps.forEach(l=>{l.light.color.setHex(p.light);l.base=level===7?1.55:1.35;l.light.intensity=l.base});
 const board=new THREE.Mesh(new THREE.BoxGeometry(1.25,.42,.07),new THREE.MeshStandardMaterial({map:labelTexture(p.name,p.accent),emissive:0x101010}));
 board.position.set(-2.28,2.55,-2.2);board.rotation.y=Math.PI/2;scene.add(board);sectorDecor.push(board);
// У каждого сектора собственная архитектура, а не общий набор труб.
const steel=new THREE.MeshStandardMaterial({color:0x303a35,metalness:.72,roughness:.48});
const darkSteel=new THREE.MeshStandardMaterial({color:0x151c19,metalness:.58,roughness:.62});
const rust=new THREE.MeshStandardMaterial({color:0x604333,metalness:.35,roughness:.82});
const addCylinder=(radius,length,material,x,y,z,axis='z')=>{
 const m=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,length,12),material);
 if(axis==='z')m.rotation.x=Math.PI/2;
 if(axis==='x')m.rotation.z=Math.PI/2;
 m.position.set(x,y,z);scene.add(m);sectorDecor.push(m);return m;
};
const addGlow=(x,y,z,w=.65,d=1.1,color=0xb9d5c1)=>{
 const m=addSectorProp(w,.035,d,color,x,y,z);
 m.material=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.72});
 return m;
};
if(level===0){
 // Подземный переход: широкие бетонные пилоны, кабельные лотки и мокрый пол.
 for(let z=-5;z>-27;z-=5.5){
  for(const x of [-2.12,2.12]){addSectorProp(.32,3.05,.48,0x414a43,x,1.5,z);addSectorProp(.42,.12,.62,0x68746a,x,2.95,z)}
  addSectorProp(.16,.16,4.1,0x252e29,0,2.82,z);
  addSectorProp(.7,.025,1.8,0x26332d,0,.025,z);
 }
 for(let i=0;i<7;i++){const stain=new THREE.Mesh(new THREE.CircleGeometry(.3+Math.random()*.4,20),new THREE.MeshStandardMaterial({color:0x18221d,roughness:.12,metalness:.25,transparent:true,opacity:.8,side:THREE.DoubleSide}));stain.rotation.x=-Math.PI/2;stain.position.set((Math.random()-.5)*3.4,.02,-5-Math.random()*20);scene.add(stain);sectorDecor.push(stain)}
 addCylinder(.07,25,steel,-1.82,2.72,-14);addCylinder(.05,25,rust,1.82,2.76,-14);
}
if(level===1){
 // Архив: высокие двусторонние стеллажи формируют узкие проходы.
 for(let z=-7;z>-25;z-=5.2)for(const x of [-1.72,1.72]){
  addSectorProp(.16,2.75,1.55,0x514735,x,1.38,z);
  for(const y of [.48,1.08,1.68,2.28]){addSectorProp(.34,.07,1.48,0x9a8962,x,y,z);addSectorProp(.24,.28,.42,0x786747,x+(x<0?.22:-.22),y+.17,z-.32);addSectorProp(.24,.28,.42,0x5c604b,x+(x<0?.22:-.22),y+.17,z+.3)}
  addSectorProp(.08,2.8,.08,0x292b24,x+(x<0?.18:-.18),1.4,z-.72);
 }
 addGlow(0,2.96,-14,.5,22,0xd5bd80);
}
if(level===2){
 // Жилой блок: дверные ниши, короткие поперечные стены и окна.
 for(let z=-7;z>-25;z-=6.2)for(const side of [-1,1]){
  const x=side*2.08;
  addSectorProp(.18,2.5,1.8,0x34404a,x,1.25,z);
  addSectorProp(.08,2.25,1.28,0x788b98,x-side*.08,1.15,z);
  addSectorProp(.09,2.05,1.08,0x26333d,x-side*.14,1.12,z);
  addSectorProp(.08,.08,.08,0xc4ad79,x-side*.2,1.08,z+.55);
  addSectorProp(.12,1.15,1.1,0x526879,x,2.55,z-2.05);
  addGlow(side*1.9,2.45,z-2.05,.42,.7,0x91b6d2);
 }
 // Потолочные балки делают коридор похожим на старый жилой подъезд.
 for(let z=-5;z>-27;z-=3.1)addSectorProp(4.5,.14,.22,0x303943,0,2.98,z);
}
if(level===3){
 // Медицинское крыло: палаты с перегородками, койками и подвесными ширмами.
 for(let z=-8;z>-25;z-=7){
  for(const side of [-1,1]){
   const x=side*1.35;
   addSectorProp(1.05,.16,2.25,0x9ba5a4,x,.58,z);
   addSectorProp(1.08,.12,.42,0xd0d0c8,x,.72,z-.78);
   for(const dx of [-.42,.42])addSectorProp(.07,.55,.07,0x777f80,x+dx,.28,z);
   addSectorProp(.07,1.95,.07,0xa6a4aa,side*2.12,1.2,z);
   addSectorProp(.04,1.8,1.35,0x777382,side*2.12,1.2,z);
   addGlow(side*2.16,2.55,z,.28,.9,0xc9d1d6);
  }
  addSectorProp(3.9,.12,.16,0x4c5056,0,2.92,z-2.5);
 }
}
if(level===4){
 // Технический этаж: крупные генераторы и открытые трубные магистрали.
 for(let z=-8;z>-25;z-=5.8){
  addSectorProp(1.05,1.65,1.25,0x343e35,-1.35,.83,z);
  addSectorProp(1.12,.12,1.3,0x83916e,-1.35,1.68,z);
  for(let x of [-1.62,-1.08])addCylinder(.07,.12,steel,x,.85,z,'y');
  addSectorProp(.62,.82,.72,0x4b5545,1.55,.42,z);
  addSectorProp(.68,.12,.78,0x9b7548,1.55,.88,z);
  for(let k=0;k<4;k++)addSectorProp(.025,.025,.025,0xd0b65f,1.28+k*.17,1.02,z-.4);
 }
 for(const y of [2.48,2.68,2.86])addCylinder(.09,26, y===2.68?rust:steel,1.82,y,-14);
}
if(level===5){
 // Старая станция: платформа, жёлтая кромка, колонны и скамьи.
 addSectorProp(1.25,.28,26,0x4d5b60,-1.48,.12,-14);
 addSectorProp(.12,.035,26,0xd5b653,-.82,.28,-14);
 for(let z=-7;z>-26;z-=6){
  addSectorProp(.22,3,.28,0x596970,-2.05,1.5,z);
  addSectorProp(1.25,.16,.42,0x66777a,-1.35,.62,z);
  for(const x of [-1.82,-.88])addSectorProp(.08,.55,.08,0x35454a,x,.35,z);
  addSectorProp(.1,1.4,.1,0x87999b,1.92,1.8,z);
  addGlow(1.9,2.65,z,.34,.85,0x9dc8d0);
 }
}
if(level===6){
 // Служебный тоннель: круглые бетонные кольца и густые кабели.
 for(let z=-5;z>-27;z-=3.5){
  addSectorProp(.2,3.05,.28,0x46504b,-2.05,1.5,z);
  addSectorProp(.2,3.05,.28,0x46504b,2.05,1.5,z);
  addSectorProp(4.15,.2,.28,0x46504b,0,2.92,z);
  addSectorProp(.18,.18,.3,0x46504b,0,.08,z);
 }
 for(let i=0;i<5;i++)addCylinder(.025+i*.008,26,i%2?rust:darkSteel,-1.65+i*.16,2.55+i*.09,-14);
}
if(level===7){
 // Нулевой сектор: геометрия ломается, стены смещаются, балки висят под углом.
 for(let z=-6;z>-27;z-=4.5){
  const lean=(Math.floor(Math.abs(z))%2?1:-1);
  const pillar=addSectorProp(.16,3.3,.18,0x80546d,lean*1.82,1.5,z);
  pillar.rotation.z=lean*.13;
  const beam=addSectorProp(4.1,.12,.16,0x80546d,0,2.75,z);
  beam.rotation.z=-lean*.12;
  const shard=addSectorProp(.7,.7,.12,0x43283c,-lean*.8,1.25,z-.8);
  shard.rotation.z=lean*.42;
 }
 addGlow(0,2.8,-14,.75,24,0xd28aaa);
}
 // Архитектурный портал каждого сектора — визуальная граница новой зоны.
 const frameColor=[0x68766b,0x88764e,0x53677c,0x756879,0x687653,0x526b78,0x65706b,0x87536b][level];
 addSectorProp(.2,2.75,.22,frameColor,-1.88,1.38,-3.1);
 addSectorProp(.2,2.75,.22,frameColor,1.88,1.38,-3.1);
 addSectorProp(3.95,.2,.24,frameColor,0,2.78,-3.1);
 if(level===1){ // архивные стеллажи и коробки
  for(let z=-8;z>-24;z-=5){for(let y of [.45,1.05,1.65,2.25])addSectorProp(.12,.07,1.15,0x9b8960,-1.82,y,z);addSectorProp(.12,2.25,.12,0x554b38,-1.82,1.12,z-.52);addSectorProp(.12,2.25,.12,0x554b38,-1.82,1.12,z+.52);addSectorProp(.42,.32,.42,0x766447,-1.48,.25,z-.2)}
 }
 if(level===2){ // жилые двери и окна с холодным светом
  for(let z=-8;z>-24;z-=7){addSectorProp(.12,2.25,1.35,0x354353,2.12,1.12,z);addSectorProp(.035,.75,.5,0x9db4c8,2.04,1.55,z-.12);addSectorProp(.08,.08,.08,0xc6b783,1.98,1.05,z+.42);addSectorProp(.12,1.8,1.1,0x3d4855,-2.12,.9,z-3)}
 }
 if(level===3){ // койки и медицинские ширмы
  for(let z=-8;z>-24;z-=7){addSectorProp(.9,.18,1.8,0x9aa1a0,1.35,.55,z);addSectorProp(.9,.12,.35,0xd0d0c8,1.35,.72,z-.55);addSectorProp(.06,2.2,.06,0xaaa5b0,1.82,1.25,z-.85);addSectorProp(.06,2.2,.06,0xaaa5b0,1.82,1.25,z+.85);addSectorProp(.04,1.8,1.7,0x777382,1.82,1.25,z)}
 }
 if(level===4){ // генераторы и магистральные трубы
  for(let z=-8;z>-24;z-=6){addSectorProp(.85,1.35,.9,0x394536,-1.45,.68,z);addSectorProp(.9,.08,.94,0x87936d,-1.45,1.38,z);addSectorProp(.12,.12,4.2,0x9b7548,1.95,2.55,z);addSectorProp(.12,.12,4.2,0x596d58,1.72,2.25,z)}
 }
 if(level===5){ // станционная платформа, скамьи и указатели
  for(let z=-9;z>-24;z-=7){addSectorProp(1.25,.18,.42,0x53636a,-1.35,.62,z);addSectorProp(.08,.55,.08,0x37454b,-1.82,.35,z);addSectorProp(.08,.55,.08,0x37454b,-.88,.35,z);addSectorProp(.05,1.25,.05,0x91a8aa,1.9,1.8,z)}
  addSectorProp(.08,.04,25,0xd0b45c,1.55,.04,-15);
 }
 if(level===6){ // тоннельные бетонные рёбра и кабели
  for(let z=-7;z>-25;z-=4){addSectorProp(.18,3,.22,0x4b5550,-2.05,1.5,z);addSectorProp(.18,3,.22,0x4b5550,2.05,1.5,z);addSectorProp(4.1,.18,.22,0x4b5550,0,2.9,z);addSectorProp(.05,.05,3.6,0x9a9d83,1.75,2.55,z)}
 }
 if(level===7){ // невозможная геометрия нулевого сектора
  for(let z=-7;z>-25;z-=5){addSectorProp(.1,2.8,.1,0x995b78,-1.35,1.4,z);addSectorProp(.1,2.8,.1,0x995b78,1.35,1.4,z);addSectorProp(2.8,.08,.08,0x995b78,0,2.35,z);addSectorProp(.7,.7,.08,0x452a3c,0,1.2,z)}
  addSectorProp(2.8,.08,.08,0xd28aaa,0,2.8,-23);
 }
}
function openNote(){if(noteOpen||noteRead)return;noteOpen=true;$('storyTitle').textContent='ЗАПИСКА № 0'+(level+1);$('storyText').textContent=['«Если лампы горят ровно — продолжай путь. Если увидишь то, чего раньше не было, возвращайся. Не доверяй указателям. Особенно тем, на которых написано ВЫХОД».','«Архив закрыт по приказу № 17. Все папки о повторяющихся коридорах изъяты. Если ты читаешь это, значит, кто-то снова открыл хранилище».','«В квартирах никто не жил с 1998 года. Но каждую ночь диспетчер получает заявки на свет в окнах. Не отвечай на звонки из пустых комнат».','«Палаты должны быть пустыми. Персонал эвакуирован. Если услышишь, как тебя зовут из-за ширмы, не подходи».','«Не включай резервный генератор. Он питает не лампы, а то, что движется между ними».','«Поезд не числится в расписании. Если двери откроются, не заходи, даже если внутри кто-то просит о помощи».','«Туннель построен короче, чем он выглядит. Мы измеряли его трижды. Каждый раз он становился длиннее».','«Нулевой сектор не является частью здания. Это место, откуда здание смотрит на нас».'][Math.min(level,7)];$('story').classList.remove('hide');document.exitPointerLock?.();noteRead=true;$('prompt').textContent='ЗАПИСКА ДОБАВЛЕНА В ЖУРНАЛ'}
function closeNote(){noteOpen=false;$('story').classList.add('hide');if(running)renderer.domElement.requestPointerLock?.()}
function end(win){running=false;document.exitPointerLock?.();$('hud').classList.add('hide');$('title').innerHTML=win?'ТЫ<br>ВЫШЕЛ':'СМЕНА<br>ПРЕРВАНА';$('desc').textContent=win?'Все восемь секторов пройдены. Но кто-то остался в переходе.':'Ты ошибся. Объект вернул тебя в сектор 0.';$('rules').innerHTML=win?'<li>Все восемь секторов пройдены.</li>':'<li>Смотри внимательнее.</li><li>Обычный коридор — вперёд, аномалия — назад.</li>';$('start').textContent='ИГРАТЬ СНОВА';$('overlay').classList.remove('hide')}
function decide(ok){if(ok){level++;success();updateLevel();if(level===8){end(true);return}}else{level=0;fail();updateLevel();end(false)}resetScene()}
function start(){try{audioInit();if(audio?.state==='suspended')audio.resume();flashlightBattery=100;flashlightOn=true;flashlight.visible=true;$('batteryHud').textContent='ФОНАРЬ: 100%';level=0;noteRead=false;updateLevel();resetScene();running=true;$('overlay').classList.add('hide');$('hud').classList.remove('hide');renderer.domElement.requestPointerLock?.()}catch(err){console.error(err);$('desc').textContent='НЕ УДАЛОСЬ НАЧАТЬ ИГРУ: '+(err?.message||err);$('overlay').classList.remove('hide')}}
function moveMouse(e){if(!running||document.pointerLockElement!==renderer.domElement)return;yaw-=e.movementX*.0022;pitch=Math.max(-1.3,Math.min(1.3,pitch-e.movementY*.0018));camera.rotation.order='YXZ';camera.rotation.y=yaw;camera.rotation.x=pitch}
function init(){T=textures();build();renderer=new THREE.WebGLRenderer({antialias:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;document.body.appendChild(renderer.domElement);clock=new THREE.Clock();addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE'&&running&&!noteOpen&&batteryCell&&!batteryCellTaken&&camera.position.distanceTo(batteryCell.position)<2.1){batteryCellTaken=true;batteryCell.visible=false;flashlightBattery=Math.min(100,flashlightBattery+45);tone(760,.16,'sine',.1);$('prompt').textContent='ЭЛЕМЕНТ ПИТАНИЯ: +45%';$('batteryHud').textContent='ФОНАРЬ: '+Math.round(flashlightBattery)+'%';}else if(e.code==='KeyE'&&running&&!noteOpen&&!noteRead&&camera.position.distanceTo(noteObject.position)<2.7)openNote();if(e.code==='KeyF'&&running&&!noteOpen){flashlightOn=!flashlightOn;flashlight.visible=flashlightOn;tone(flashlightOn?520:220,.08,'square',.04)}});addEventListener('keyup',e=>keys[e.code]=false);$('storyClose').onclick=closeNote;addEventListener('mousemove',moveMouse);renderer.domElement.addEventListener('click',()=>{if(running&&document.pointerLockElement!==renderer.domElement)renderer.domElement.requestPointerLock?.()});$('start').onclick=start;animate()}
function animate(){requestAnimationFrame(animate);let dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;if(running&&!noteOpen){if(flashlightOn){flashlightBattery=Math.max(0,flashlightBattery-dt*.22);if(flashlightBattery<=0){flashlightOn=false;flashlight.visible=false;tone(150,.2,'square',.05);}}$('batteryHud').textContent='ФОНАРЬ: '+Math.round(flashlightBattery)+'%';$('prompt').textContent=!noteRead&&camera.position.distanceTo(noteObject.position)<2.7?'[ E ] ПРОЧИТАТЬ ЗАПИСКУ':'';let f=(keys.KeyW?1:0)-(keys.KeyS?1:0),s=(keys.KeyD?1:0)-(keys.KeyA?1:0),moving=f||s,speed=(keys.ShiftLeft||keys.ShiftRight?3.2:2.25)*dt;let dir=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));const next=camera.position.clone();next.addScaledVector(dir,f*speed);next.addScaledVector(right,s*speed);
// Физические границы: основной коридор и боковой выход после поворота.
if(turned&&!anomaly){next.x=THREE.MathUtils.clamp(next.x,-1.95,9.45);next.z=THREE.MathUtils.clamp(next.z,-28.05,-24.95)}else{next.x=THREE.MathUtils.clamp(next.x,-2.05,2.05);next.z=THREE.MathUtils.clamp(next.z,-26.1,START+.15)}camera.position.x=next.x;camera.position.z=next.z;camera.position.y=1.65+(moving?Math.sin(t*11)*.018:0);if(moving&&((step+=dt)>(keys.ShiftLeft?.31:.44))){foot();step=0}
if(!anomaly&&!turned&&camera.position.z<-25.5){turned=true;turning=1;turnGoal=yaw-Math.PI/2}
if(!anomaly&&!walked&&camera.position.z<-12){walked=true;(anomaly=true,spawnAnomaly({THREE,scene,mat,lamps,poster,door,bin,sign,box,odd,tone,drone,$}))}
if(anomaly&&turning){let d=turnGoal-yaw;while(d>Math.PI)d-=Math.PI*2;while(d< -Math.PI)d+=Math.PI*2;let change=Math.sign(d)*Math.min(Math.abs(d),dt*2.3);yaw+=change;camera.rotation.y=yaw;if(Math.abs(d)<.04)turning=0}
if(!anomaly&&turning){let d=turnGoal-yaw;while(d>Math.PI)d-=Math.PI*2;while(d< -Math.PI)d+=Math.PI*2;yaw+=Math.sign(d)*Math.min(Math.abs(d),dt*2.3);camera.rotation.y=yaw;if(Math.abs(d)<.04)turning=0}
if(anomaly&&!turning&&camera.position.z>START-.4)decide(true);
if(!anomaly&&turned&&!turning&&camera.position.x>8.5)decide(true);
if(batteryCell&&!batteryCellTaken){batteryCell.rotation.y+=dt*.7;batteryCell.position.y=.28+Math.sin(t*2.2)*.045;}lamps.forEach(l=>{if(!anomaly)l.light.intensity=l.base*(.94+Math.sin(t*3+l.phase)*.04)});
odd.forEach(o=>{if(o.geometry?.type==='BoxGeometry')o.position.y=.3+Math.sin(t*2)*.25});
}renderer.render(scene,camera)}
init();
})();
