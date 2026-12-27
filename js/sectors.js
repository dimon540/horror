function labelTexture(tex,text,accent){return tex((x,w,h)=>{x.fillStyle='#101713';x.fillRect(0,0,w,h);x.fillStyle=accent;x.fillRect(0,0,w,18);x.fillStyle='#e3e9df';x.font='bold 34px Arial';x.textAlign='center';x.fillText(text, w/2, h/2+12);x.strokeStyle='#8b988c';x.lineWidth=5;x.strokeRect(8,8,w-16,h-16)},512,128)}
function addSectorProp({box,mat,scene,sectorDecor},{box,mat,scene,sectorDecor},w,h,d,color,x,y,z){const p=box(w,h,d,mat(color),x,y,z);sectorDecor.push(p);return p}
export function buildSectorTheme({THREE,scene,level,batteryCell,lamps,mat,box,sectorDecor,tex}){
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
 const board=new THREE.Mesh(new THREE.BoxGeometry(1.25,.42,.07),new THREE.MeshStandardMaterial({map:labelTexture(tex,p.name,p.accent),emissive:0x101010}));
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
 const m=addSectorProp({box,mat,scene,sectorDecor},w,.035,d,color,x,y,z);
 m.material=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.72});
 return m;
};
if(level===0){
 // Подземный переход: широкие бетонные пилоны, кабельные лотки и мокрый пол.
 for(let z=-5;z>-27;z-=5.5){
  for(const x of [-2.12,2.12]){addSectorProp({box,mat,scene,sectorDecor},.32,3.05,.48,0x414a43,x,1.5,z);addSectorProp({box,mat,scene,sectorDecor},.42,.12,.62,0x68746a,x,2.95,z)}
  addSectorProp({box,mat,scene,sectorDecor},.16,.16,4.1,0x252e29,0,2.82,z);
  addSectorProp({box,mat,scene,sectorDecor},.7,.025,1.8,0x26332d,0,.025,z);
 }
 for(let i=0;i<7;i++){const stain=new THREE.Mesh(new THREE.CircleGeometry(.3+Math.random()*.4,20),new THREE.MeshStandardMaterial({color:0x18221d,roughness:.12,metalness:.25,transparent:true,opacity:.8,side:THREE.DoubleSide}));stain.rotation.x=-Math.PI/2;stain.position.set((Math.random()-.5)*3.4,.02,-5-Math.random()*20);scene.add(stain);sectorDecor.push(stain)}
 addCylinder(.07,25,steel,-1.82,2.72,-14);addCylinder(.05,25,rust,1.82,2.76,-14);
}
if(level===1){
 // Архив: высокие двусторонние стеллажи формируют узкие проходы.
 for(let z=-7;z>-25;z-=5.2)for(const x of [-1.72,1.72]){
  addSectorProp({box,mat,scene,sectorDecor},.16,2.75,1.55,0x514735,x,1.38,z);
  for(const y of [.48,1.08,1.68,2.28]){addSectorProp({box,mat,scene,sectorDecor},.34,.07,1.48,0x9a8962,x,y,z);addSectorProp({box,mat,scene,sectorDecor},.24,.28,.42,0x786747,x+(x<0?.22:-.22),y+.17,z-.32);addSectorProp({box,mat,scene,sectorDecor},.24,.28,.42,0x5c604b,x+(x<0?.22:-.22),y+.17,z+.3)}
  addSectorProp({box,mat,scene,sectorDecor},.08,2.8,.08,0x292b24,x+(x<0?.18:-.18),1.4,z-.72);
 }
 addGlow(0,2.96,-14,.5,22,0xd5bd80);
}
if(level===2){
 // Жилой блок: дверные ниши, короткие поперечные стены и окна.
 for(let z=-7;z>-25;z-=6.2)for(const side of [-1,1]){
  const x=side*2.08;
  addSectorProp({box,mat,scene,sectorDecor},.18,2.5,1.8,0x34404a,x,1.25,z);
  addSectorProp({box,mat,scene,sectorDecor},.08,2.25,1.28,0x788b98,x-side*.08,1.15,z);
  addSectorProp({box,mat,scene,sectorDecor},.09,2.05,1.08,0x26333d,x-side*.14,1.12,z);
  addSectorProp({box,mat,scene,sectorDecor},.08,.08,.08,0xc4ad79,x-side*.2,1.08,z+.55);
  addSectorProp({box,mat,scene,sectorDecor},.12,1.15,1.1,0x526879,x,2.55,z-2.05);
  addGlow(side*1.9,2.45,z-2.05,.42,.7,0x91b6d2);
 }
 // Потолочные балки делают коридор похожим на старый жилой подъезд.
 for(let z=-5;z>-27;z-=3.1)addSectorProp({box,mat,scene,sectorDecor},4.5,.14,.22,0x303943,0,2.98,z);
}
if(level===3){
 // Медицинское крыло: палаты с перегородками, койками и подвесными ширмами.
 for(let z=-8;z>-25;z-=7){
  for(const side of [-1,1]){
   const x=side*1.35;
   addSectorProp({box,mat,scene,sectorDecor},1.05,.16,2.25,0x9ba5a4,x,.58,z);
   addSectorProp({box,mat,scene,sectorDecor},1.08,.12,.42,0xd0d0c8,x,.72,z-.78);
   for(const dx of [-.42,.42])addSectorProp({box,mat,scene,sectorDecor},.07,.55,.07,0x777f80,x+dx,.28,z);
   addSectorProp({box,mat,scene,sectorDecor},.07,1.95,.07,0xa6a4aa,side*2.12,1.2,z);
   addSectorProp({box,mat,scene,sectorDecor},.04,1.8,1.35,0x777382,side*2.12,1.2,z);
   addGlow(side*2.16,2.55,z,.28,.9,0xc9d1d6);
  }
  addSectorProp({box,mat,scene,sectorDecor},3.9,.12,.16,0x4c5056,0,2.92,z-2.5);
 }
}
if(level===4){
 // Технический этаж: крупные генераторы и открытые трубные магистрали.
 for(let z=-8;z>-25;z-=5.8){
  addSectorProp({box,mat,scene,sectorDecor},1.05,1.65,1.25,0x343e35,-1.35,.83,z);
  addSectorProp({box,mat,scene,sectorDecor},1.12,.12,1.3,0x83916e,-1.35,1.68,z);
  for(let x of [-1.62,-1.08])addCylinder(.07,.12,steel,x,.85,z,'y');
  addSectorProp({box,mat,scene,sectorDecor},.62,.82,.72,0x4b5545,1.55,.42,z);
  addSectorProp({box,mat,scene,sectorDecor},.68,.12,.78,0x9b7548,1.55,.88,z);
  for(let k=0;k<4;k++)addSectorProp({box,mat,scene,sectorDecor},.025,.025,.025,0xd0b65f,1.28+k*.17,1.02,z-.4);
 }
 for(const y of [2.48,2.68,2.86])addCylinder(.09,26, y===2.68?rust:steel,1.82,y,-14);
}
if(level===5){
 // Старая станция: платформа, жёлтая кромка, колонны и скамьи.
 addSectorProp({box,mat,scene,sectorDecor},1.25,.28,26,0x4d5b60,-1.48,.12,-14);
 addSectorProp({box,mat,scene,sectorDecor},.12,.035,26,0xd5b653,-.82,.28,-14);
 for(let z=-7;z>-26;z-=6){
  addSectorProp({box,mat,scene,sectorDecor},.22,3,.28,0x596970,-2.05,1.5,z);
  addSectorProp({box,mat,scene,sectorDecor},1.25,.16,.42,0x66777a,-1.35,.62,z);
  for(const x of [-1.82,-.88])addSectorProp({box,mat,scene,sectorDecor},.08,.55,.08,0x35454a,x,.35,z);
  addSectorProp({box,mat,scene,sectorDecor},.1,1.4,.1,0x87999b,1.92,1.8,z);
  addGlow(1.9,2.65,z,.34,.85,0x9dc8d0);
 }
}
if(level===6){
 // Служебный тоннель: круглые бетонные кольца и густые кабели.
 for(let z=-5;z>-27;z-=3.5){
  addSectorProp({box,mat,scene,sectorDecor},.2,3.05,.28,0x46504b,-2.05,1.5,z);
  addSectorProp({box,mat,scene,sectorDecor},.2,3.05,.28,0x46504b,2.05,1.5,z);
  addSectorProp({box,mat,scene,sectorDecor},4.15,.2,.28,0x46504b,0,2.92,z);
  addSectorProp({box,mat,scene,sectorDecor},.18,.18,.3,0x46504b,0,.08,z);
 }
 for(let i=0;i<5;i++)addCylinder(.025+i*.008,26,i%2?rust:darkSteel,-1.65+i*.16,2.55+i*.09,-14);
}
if(level===7){
 // Нулевой сектор: геометрия ломается, стены смещаются, балки висят под углом.
 for(let z=-6;z>-27;z-=4.5){
  const lean=(Math.floor(Math.abs(z))%2?1:-1);
  const pillar=addSectorProp({box,mat,scene,sectorDecor},.16,3.3,.18,0x80546d,lean*1.82,1.5,z);
  pillar.rotation.z=lean*.13;
  const beam=addSectorProp({box,mat,scene,sectorDecor},4.1,.12,.16,0x80546d,0,2.75,z);
  beam.rotation.z=-lean*.12;
  const shard=addSectorProp({box,mat,scene,sectorDecor},.7,.7,.12,0x43283c,-lean*.8,1.25,z-.8);
  shard.rotation.z=lean*.42;
 }
 addGlow(0,2.8,-14,.75,24,0xd28aaa);
}
 // Архитектурный портал каждого сектора — визуальная граница новой зоны.
 const frameColor=[0x68766b,0x88764e,0x53677c,0x756879,0x687653,0x526b78,0x65706b,0x87536b][level];
 addSectorProp({box,mat,scene,sectorDecor},.2,2.75,.22,frameColor,-1.88,1.38,-3.1);
 addSectorProp({box,mat,scene,sectorDecor},.2,2.75,.22,frameColor,1.88,1.38,-3.1);
 addSectorProp({box,mat,scene,sectorDecor},3.95,.2,.24,frameColor,0,2.78,-3.1);
 if(level===1){ // архивные стеллажи и коробки
  for(let z=-8;z>-24;z-=5){for(let y of [.45,1.05,1.65,2.25])addSectorProp({box,mat,scene,sectorDecor},.12,.07,1.15,0x9b8960,-1.82,y,z);addSectorProp({box,mat,scene,sectorDecor},.12,2.25,.12,0x554b38,-1.82,1.12,z-.52);addSectorProp({box,mat,scene,sectorDecor},.12,2.25,.12,0x554b38,-1.82,1.12,z+.52);addSectorProp({box,mat,scene,sectorDecor},.42,.32,.42,0x766447,-1.48,.25,z-.2)}
 }
 if(level===2){ // жилые двери и окна с холодным светом
  for(let z=-8;z>-24;z-=7){addSectorProp({box,mat,scene,sectorDecor},.12,2.25,1.35,0x354353,2.12,1.12,z);addSectorProp({box,mat,scene,sectorDecor},.035,.75,.5,0x9db4c8,2.04,1.55,z-.12);addSectorProp({box,mat,scene,sectorDecor},.08,.08,.08,0xc6b783,1.98,1.05,z+.42);addSectorProp({box,mat,scene,sectorDecor},.12,1.8,1.1,0x3d4855,-2.12,.9,z-3)}
 }
 if(level===3){ // койки и медицинские ширмы
  for(let z=-8;z>-24;z-=7){addSectorProp({box,mat,scene,sectorDecor},.9,.18,1.8,0x9aa1a0,1.35,.55,z);addSectorProp({box,mat,scene,sectorDecor},.9,.12,.35,0xd0d0c8,1.35,.72,z-.55);addSectorProp({box,mat,scene,sectorDecor},.06,2.2,.06,0xaaa5b0,1.82,1.25,z-.85);addSectorProp({box,mat,scene,sectorDecor},.06,2.2,.06,0xaaa5b0,1.82,1.25,z+.85);addSectorProp({box,mat,scene,sectorDecor},.04,1.8,1.7,0x777382,1.82,1.25,z)}
 }
 if(level===4){ // генераторы и магистральные трубы
  for(let z=-8;z>-24;z-=6){addSectorProp({box,mat,scene,sectorDecor},.85,1.35,.9,0x394536,-1.45,.68,z);addSectorProp({box,mat,scene,sectorDecor},.9,.08,.94,0x87936d,-1.45,1.38,z);addSectorProp({box,mat,scene,sectorDecor},.12,.12,4.2,0x9b7548,1.95,2.55,z);addSectorProp({box,mat,scene,sectorDecor},.12,.12,4.2,0x596d58,1.72,2.25,z)}
 }
 if(level===5){ // станционная платформа, скамьи и указатели
  for(let z=-9;z>-24;z-=7){addSectorProp({box,mat,scene,sectorDecor},1.25,.18,.42,0x53636a,-1.35,.62,z);addSectorProp({box,mat,scene,sectorDecor},.08,.55,.08,0x37454b,-1.82,.35,z);addSectorProp({box,mat,scene,sectorDecor},.08,.55,.08,0x37454b,-.88,.35,z);addSectorProp({box,mat,scene,sectorDecor},.05,1.25,.05,0x91a8aa,1.9,1.8,z)}
  addSectorProp({box,mat,scene,sectorDecor},.08,.04,25,0xd0b45c,1.55,.04,-15);
 }
 if(level===6){ // тоннельные бетонные рёбра и кабели
  for(let z=-7;z>-25;z-=4){addSectorProp({box,mat,scene,sectorDecor},.18,3,.22,0x4b5550,-2.05,1.5,z);addSectorProp({box,mat,scene,sectorDecor},.18,3,.22,0x4b5550,2.05,1.5,z);addSectorProp({box,mat,scene,sectorDecor},4.1,.18,.22,0x4b5550,0,2.9,z);addSectorProp({box,mat,scene,sectorDecor},.05,.05,3.6,0x9a9d83,1.75,2.55,z)}
 }
 if(level===7){ // невозможная геометрия нулевого сектора
  for(let z=-7;z>-25;z-=5){addSectorProp({box,mat,scene,sectorDecor},.1,2.8,.1,0x995b78,-1.35,1.4,z);addSectorProp({box,mat,scene,sectorDecor},.1,2.8,.1,0x995b78,1.35,1.4,z);addSectorProp({box,mat,scene,sectorDecor},2.8,.08,.08,0x995b78,0,2.35,z);addSectorProp({box,mat,scene,sectorDecor},.7,.7,.08,0x452a3c,0,1.2,z)}
  addSectorProp({box,mat,scene,sectorDecor},2.8,.08,.08,0xd28aaa,0,2.8,-23);
 }
}

