export function createTextures(THREE){
 const tex=(draw,w=512,h=512)=>{
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const context=canvas.getContext('2d');draw(context,w,h);
  const texture=new THREE.CanvasTexture(canvas);
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.colorSpace=THREE.SRGBColorSpace;
  return texture;
 };
let concrete=tex((x,w,h)=>{x.fillStyle='#555b55';x.fillRect(0,0,w,h);for(let i=0;i<15000;i++){x.fillStyle='rgba(0,0,0,'+(Math.random()*.16)+')';x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*4,1+Math.random()*3)}for(let i=0;i<22;i++){x.strokeStyle='#343a35';x.beginPath();x.moveTo(Math.random()*w,Math.random()*h);x.lineTo(Math.random()*w,Math.random()*h);x.stroke()}});let tile=tex((x,w,h)=>{x.fillStyle='#343c37';x.fillRect(0,0,w,h);for(let y=0;y<h;y+=64)for(let a=0;a<w;a+=64){x.fillStyle=(a/64+y/64)%2?'#414a43':'#303832';x.fillRect(a+2,y+2,60,60);x.strokeStyle='#171e19';x.lineWidth=3;x.strokeRect(a+1,y+1,62,62)}});let poster=tex((x,w,h)=>{x.fillStyle='#b8b6a8';x.fillRect(0,0,w,h);x.fillStyle='#202823';x.fillRect(15,15,w-30,h-30);x.fillStyle='#ddd8c5';x.textAlign='center';x.font='bold 42px Arial';x.fillText('НЕ ЖДИ',256,75);x.fillText('ПОМОЩИ',256,125);x.fillStyle='#737a70';x.fillRect(100,160,312,210);x.fillStyle='#161c18';x.beginPath();x.arc(256,240,72,0,7);x.fill();x.fillStyle='#d0cbbb';x.beginPath();x.arc(230,225,7,0,7);x.arc(282,225,7,0,7);x.fill();x.font='22px Arial';x.fillText('ВЫХОД РЯДОМ',256,420)});let sign=tex((x,w,h)=>{x.fillStyle='#14221a';x.fillRect(0,0,w,h);x.strokeStyle='#c4d0c3';x.lineWidth=8;x.strokeRect(8,8,w-16,h-16);x.fillStyle='#e5eee4';x.font='bold 170px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('0',128,135)},256,256);return{concrete,tile,poster,sign,tex}
}
