export function spawnAnomaly({THREE,scene,mat,lamps,poster,door,bin,sign,box,odd,tone,drone,$}){let n=Math.floor(Math.random()*12);
if(n===0)lamps.forEach(l=>{l.light.color.setHex(0xff1710);l.light.intensity=1.2});
if(n===1)poster.material=mat(0x8d1714);
if(n===2)door.scale.y=1.65;
if(n===3){let g=new THREE.Group();g.add(new THREE.Mesh(new THREE.CapsuleGeometry(.28,.9,4,7),mat(0x020303)));g.children[0].position.y=.8;let h=new THREE.Mesh(new THREE.SphereGeometry(.25,8,6),mat(0x010101));h.position.y=1.55;g.add(h);g.position.set(.1,0,-19);g.userData.anomalyType='shadow';scene.add(g);odd.push(g)}
if(n===4){bin.position.x-=.9;bin.rotation.z=.25}
if(n===5){let h=new THREE.Mesh(new THREE.SphereGeometry(.35,12,10),mat(0xc7bfae));h.position.set(-1.7,1.7,-18);scene.add(h);odd.push(h)}
if(n===6){let p=box(.5,.5,.5,mat(0x8e1111),1.4,.3,-17);odd.push(p)}
if(n===7)sign.material=mat(0x8b1512);
if(n===8){lamps[2].light.intensity=0;lamps[2].bulb.material=new THREE.MeshBasicMaterial({color:0x170000})}
if(n===9){let g=new THREE.Group();for(let i=0;i<4;i++){let s=new THREE.Mesh(new THREE.BoxGeometry(.08,1.3,.08),mat(0x020202));s.position.set((i-1.5)*.17,.65,0);g.add(s)}g.position.set(0,0,-19);g.userData.anomalyType='watchers';scene.add(g);odd.push(g)}
if(n===10){
 // Высокая сутулая сущность с непропорционально длинными руками.
 const creature=new THREE.Group();
 const skin=new THREE.MeshStandardMaterial({color:0x050706,roughness:1});
 const joint=new THREE.MeshStandardMaterial({color:0x111714,roughness:1});
 const addPart=(geo,material,x,y,z,rx=0,ry=0,rz=0)=>{
  const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);creature.add(m);return m;
 };
 // Узкий торс, наклонённая шея и непропорционально маленькая голова.
 addPart(new THREE.CapsuleGeometry(.19,.82,5,8),skin,0,1.28,0,0,0,-.16);
 addPart(new THREE.CylinderGeometry(.075,.11,.42,7),joint,-.08,1.88,0,0,0,-.28);
 addPart(new THREE.SphereGeometry(.19,9,7),skin,-.16,2.13,-.015,.12,0,-.2);
 // Длинные руки почти до колен.
 for(const side of [-1,1]){
  const shoulderX=side*.19, elbowX=side*.43, handX=side*.56;
  const upper=addPart(new THREE.CylinderGeometry(.065,.09,.72,7),skin,(shoulderX+elbowX)/2,1.35,0,0,0,side*.3);
  upper.position.y=1.38;
  addPart(new THREE.CylinderGeometry(.045,.065,.68,7),joint,(elbowX+handX)/2,.91,-.03,0,0,-side*.12);
  addPart(new THREE.SphereGeometry(.085,7,6),skin,handX,.55,-.04);
  for(let f=0;f<3;f++)addPart(new THREE.CylinderGeometry(.012,.022,.24,5),skin,handX+side*(f-1)*.045,.39,-.06,0,0,side*.12);
 }
 // Ноги слегка вывернуты в стороны, ступни почти касаются пола.
 for(const side of [-1,1]){
  addPart(new THREE.CylinderGeometry(.075,.11,.72,7),skin,side*.12,.48,0,0,0,side*.12);
  addPart(new THREE.CylinderGeometry(.045,.075,.48,7),joint,side*.2,.19,-.06,0,0,-side*.22);
  addPart(new THREE.BoxGeometry(.13,.08,.28),skin,side*.2,.055,-.13);
 }
 // Два тусклых отражающих глаза заметны только в свете фонаря.
 const eyes=new THREE.MeshStandardMaterial({color:0xb6c9ad,emissive:0x71896b,emissiveIntensity:1.8});
 addPart(new THREE.SphereGeometry(.025,6,5),eyes,-.22,2.16,-.17);
 addPart(new THREE.SphereGeometry(.025,6,5),eyes,-.11,2.16,-.17);
 creature.position.set(-1.05,0,-18);
 creature.rotation.y=.28;
 creature.userData.anomalyType='stalker';
 scene.add(creature);odd.push(creature);
}
if(n===11){
 // Ложный выход: подсвеченная дверь появляется там, где раньше была глухая стена.
 const portal=new THREE.Group();
 const frame=new THREE.MeshStandardMaterial({color:0x4c2924,metalness:.45,roughness:.7});
 const glow=new THREE.MeshStandardMaterial({color:0x260604,emissive:0xa51d14,emissiveIntensity:1.4});
 const postL=new THREE.Mesh(new THREE.BoxGeometry(.13,2.55,.16),frame);postL.position.set(-.68,1.27,0);portal.add(postL);
 const postR=postL.clone();postR.position.x=.68;portal.add(postR);
 const lintel=new THREE.Mesh(new THREE.BoxGeometry(1.48,.14,.16),frame);lintel.position.set(0,2.55,0);portal.add(lintel);
 const doorPanel=new THREE.Mesh(new THREE.BoxGeometry(1.18,2.35,.07),glow);doorPanel.position.set(0,1.18,-.035);portal.add(doorPanel);
 const signPanel=new THREE.Mesh(new THREE.BoxGeometry(.82,.24,.08),new THREE.MeshBasicMaterial({color:0xc52d20}));signPanel.position.set(0,2.73,-.02);portal.add(signPanel);
 const beacon=new THREE.PointLight(0xc52d20,1.8,5);beacon.position.set(0,2.35,.45);portal.add(beacon);
 portal.position.set(0,0,-20.5);portal.userData.anomalyType='falseExit';portal.userData.beacon=beacon;
 scene.add(portal);odd.push(portal);
}
// Игрок сам решает, когда развернуться: аномалия не управляет камерой.
$('objective').textContent='АНОМАЛИЯ ОБНАРУЖЕНА — РАЗВЕРНИСЬ И ВЕРНИСЬ';
drone()}


// Живые аномалии обновляются отдельно от их создания.
export function updateAnomalies({odd,camera,delta,time}){
 let caught=false;
 for(const entity of odd){
  const kind=entity.userData?.anomalyType;
  if(kind==='stalker'){
   const dx=camera.position.x-entity.position.x;
   const dz=(camera.position.z-.65)-entity.position.z;
   const distance=Math.hypot(dx,dz);
   if(distance>1.12){const speed=.82*delta;entity.position.x+=dx/distance*speed;entity.position.z+=dz/distance*speed;}
   entity.rotation.y=Math.atan2(dx,dz)+Math.PI;
   entity.position.y=Math.sin(time*5)*.035;
   if(distance<1.22)caught=true;
  }else if(kind==='shadow'){
   entity.rotation.y=Math.sin(time*.8)*.12;
   entity.position.x=Math.sin(time*.65)*.12;
  }else if(kind==='watchers'){
   entity.children.forEach((figure,index)=>{figure.rotation.z=Math.sin(time*1.4+index*.8)*.035;});
  }else if(kind==='falseExit'){
   const beacon=entity.userData.beacon;
   if(beacon)beacon.intensity=1.1+Math.sin(time*7)*.65;
   entity.rotation.y=Math.sin(time*.8)*.025;
  }
 }
 return caught;
}
