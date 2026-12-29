'use strict'
const root='../../../../'
const inputs={
 ...window.lordInputs,
 dark:root+'assets/vfx/shared/arena/v001/export/arena.png',
 sand:root+'references/void-fitting-v001/sand.png',scene:root+'references/void-fitting-v001/scene.png'
}
const art={},plates={},worlds={},scale=205/1447,anchor=385.5,R=3
const PI=Math.PI,TAU=PI*2,clamp=v=>Math.min(1,Math.max(0,v))
function surface(w,h,s=1){
 const c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s)
 const g=c.getContext('2d');g.scale(s,s);g.imageSmoothingQuality='high';return g
}
function random(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function backdrop(sand){
 const g=surface(1280,720)
 g.drawImage(art.dark,0,0)
 if(sand){
  g.drawImage(art.sand,0,58,1280,458,0,58,1280,458)
  g.drawImage(art.scene,140,489,160,27,140,489,160,27)
  g.drawImage(art.sand,147,492,146,24,247,492,146,24)
  for(let y=516;y<568;y++){g.globalAlpha=(568-y)/52;g.drawImage(art.scene,0,y,1280,1,0,y,1280,1)}
 }
 return g.canvas
}
// Per-material swatches: dress, hair, hair shade, ivory, skin, lining, purple sword, gold, star, hair ends.
const pigments={
 A:'110a25 fdfaff b59aff fffefb ffdac3 5230c1 9424ff e5dbff 090813 7221ff',
 B:'090914 222039 e8a647 fbd586 f6dbbf 101023 ffbb2d fffff3 0b0918 ffea9b',
 D:'101028 88fff3 00a8c8 f3fffd 08051d 280947 ff2269 1dffed ffffff ff2468',
}
function color(hex){return hex.match(/../g).map(c=>parseInt(c,16))}
function mix(a,b,k){k=clamp(k);return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]}
function initPaint(target=plates,bladePixels=null){
 const g=surface(1024,1536)
 g.drawImage(art.g3,0,0)
 const data=g.getImageData(0,0,1024,1536),p=data.data,mask=new Uint8Array(1024*1536)
 // Keep original coverage and outlines, classify only the colour of the material.
 for(let j=0;j<mask.length;j++){
  const i=j*4,x=j%1024,y=j>>10,r=p[i],v=p[i+1],b=p[i+2]
  if(p[i+3]<12)continue
  const hair=(y<388||x<385&&y<802||x<478&&y<604&&x>282&&b>180)
  const sword=(!bladePixels||bladePixels[i+3]>127)&&x>274&&y>842&&Math.abs(y-875-(x-282)*.704)<50
  const white=x>742&&y>605&&Math.abs(x-751-(y-593)*.385)<35
  let m=0
  if(r>174&&r-b>65&&v<209)m=7
  else if(r>209&&v>154&&r-b>39&&v-b>8)m=4
  else if(b-r>34&&b-v>76||sword&&b>151&&v<160)m=6
  else if(r>222&&v>210)m=white?11:3
  else if(b>107&&b>=r-2)m=hair?(b>208?1:2):5
  if(m===0&&(white||sword)&&r<55)m=8
  if((x<279&&y>900&&x<335-(y-900)*.36)&&m===5)m=10
  mask[j]=m
 }
 target.G=art.g3
 for(const [id,swatches] of Object.entries(pigments)){
  const pal=swatches.split(' ').map(color)
  pal[10]=pal[2];pal[11]=color(({B:'ffedaf',D:'43ffff'})[id]||'fffaff')
  const out=g.createImageData(1024,1536),o=out.data
  for(let j=0;j<mask.length;j++){
   const i=j*4,a=p[i+3]
   if(a<2)continue
   const x=j%1024,y=j>>10,m=mask[j],k=(y-276)/404,shade=(p[i+1]-36)*.24
   let c=pal[m]
   if(m===1||m===2)c=mix(c,pal[9],(k+(345-x)*.0014-.32)*1.75)
   if(m===10)c=mix(pal[2],pal[9],(y-950)/470)
   if(id==='A'){
    if(m===5&&y<720)c=pal[1]
    if(m===0&&y>700&&x>520)c=mix(c,pal[6],(y-1060)/355)
    if(m===6)c=mix(c,[240,174,255],(x-385)/640)
   }else if(id==='B'){
    if(m===1||m===2)c=mix(pal[0],pal[6],(x+y*.4-528)/82)
    if(m===2&&x<365)c=mix(pal[0],pal[6],.19)
    if(m===3&&y>730)c=mix(c,pal[0],(y-885)/305)
    if(m===5&&y<720)c=pal[6]
    if(m===4&&y>735)c=pal[4]
    if(m===4&&y<380)c=pal[0]
    if(m===5&&y>780)c=[37,24,47]
    if(m===5&&y>1270&&x>374&&x<595)c=pal[6]
    if(m===0&&y<360)c=pal[6]
   }else if(id==='D'){
    if(m===5)c=y<699?pal[6]:[20,103,149]
    if(m===3&&y>720)c=mix(c,pal[1],(y-840)/450)
   }
   let fine=m===0?shade:m===4?0:(p[i+1]-165)*.045
   if(id==='D'&&y%20<3)fine-=44
   if(id==='B'&&m===3&&((x+y)%13<4))fine-=50
   if(a>140){
    // Rim on the shadow side, kept inside the source silhouette.
    const rim=p[i-13]<90||p[i+16387]<90
    if(id==='B'&&rim&&y<830&&x<408)c=pal[6]
    if(id==='A'&&rim&&m===11)c=pal[0]
   }
   for(let n=0;n<3;n++)o[i+n]=c[n]+fine
   o[i+3]=a
  }
  const s=surface(1024,1536);s.putImageData(out,0,0);target[id]=s.canvas
 }
}
function actor(g,id){
 g.drawImage(plates[id],-479*scale,-743.5*scale,1024*scale,1536*scale)
}
async function ready(){
 await Promise.all(Object.entries(inputs).map(async([k,v])=>{
  const im=new Image();im.src=v;await im.decode();art[k]=im
 }))
 worlds.dark=backdrop(false);worlds.sand=backdrop(true);initPaint()
}
