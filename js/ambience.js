// Sector-specific moving atmosphere. Kept separate from gameplay and collision.
export function createSectorAmbience({THREE,scene,level,camera}){
 const colors=[0xa9c5b0,0xd8c28a,0x9abbd8,0xc5b8cf,0xe3b36c,0x9bd5df,0xb5c4bd,0xd58eae];
 const color=colors[Math.min(level,7)];
 const count=level===4?42:level===7?34:58;
 const positions=new Float32Array(count*3);
 const velocity=new Float32Array(count*3);
 for(let i=0;i<count;i++){
  positions[i*3]=(Math.random()-.5)*4.1;
  positions[i*3+1]=.15+Math.random()*2.65;
  positions[i*3+2]=-2-Math.random()*20;
  velocity[i*3]=(Math.random()-.5)*.08;
  velocity[i*3+1]=(level===4?-.35:level===1?.12:.025)+Math.random()*.04;
  velocity[i*3+2]=(Math.random()-.5)*.12;
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
 // Tiny, low-contrast specks: atmospheric dust rather than glowing orbs.
 const material=new THREE.PointsMaterial({color,size:level===4?.014:.009,transparent:true,opacity:level===7?.3:.2,depthWrite:false,sizeAttenuation:true});
 const dust=new THREE.Points(geometry,material);scene.add(dust);
 const rings=[];
 if(level===7){
  for(let i=0;i<3;i++){
   const ring=new THREE.Mesh(new THREE.TorusGeometry(.55+i*.22,.018,6,48),new THREE.MeshBasicMaterial({color:0xc58ca7,transparent:true,opacity:.35-i*.07}));
   ring.position.set((i-1)*.48,1.35+i*.22,-12-i*5);
   ring.rotation.set(i*.7,.2*i,Math.PI/2.8);
   scene.add(ring);rings.push(ring);
  }
 }
 function update(delta,time){
  // Keep a moving cloud around the player, so dust is encountered along the whole route.
  dust.position.set(camera.position.x,0,camera.position.z);
  const a=geometry.attributes.position.array;
  for(let i=0;i<count;i++){
   const k=i*3;
   a[k]+=velocity[k]*delta+Math.sin(time*.7+i)*.0007;
   a[k+1]+=velocity[k+1]*delta;
   a[k+2]+=velocity[k+2]*delta;
   if(a[k+1]>3.05)a[k+1]=.12;
   if(a[k+1]<.08)a[k+1]=2.95;
   if(a[k+2]<-22)a[k+2]=-2;
   if(a[k+2]>-1.5)a[k+2]=-21.5;
   if(a[k]<-2.15)a[k]=2.1;
   if(a[k]>2.15)a[k]=-2.1;
  }
  geometry.attributes.position.needsUpdate=true;
  if(level===4)material.opacity=.16+.1*(.5+.5*Math.sin(time*13));
  if(level===7)rings.forEach((ring,i)=>{ring.rotation.x+=delta*(.12+i*.04);ring.rotation.z-=delta*(.18+i*.06);ring.position.y=1.35+i*.22+Math.sin(time*.8+i)*.08;});
 }
 function dispose(){
  scene.remove(dust);geometry.dispose();material.dispose();
  rings.forEach(r=>{scene.remove(r);r.geometry.dispose();r.material.dispose()});
 }
 return {update,dispose};
}
