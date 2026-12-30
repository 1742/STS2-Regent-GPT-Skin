'use strict'
// The drawn D artwork contains three distinct inks. Separate cyan, fuchsia and
// violet from the neutral printing before tinting. Never tint the battlefield.
const inks=[
 ['青红原版','#28faff','#ff128e','#8730e9'],
 ['电紫荧绿','#9b36ff','#acff00','#8420f4'],
 ['明黄钴蓝','#ffeb00','#2350ff','#1945ef'],
 ['猩红冷白','#ffffff','#ff1229','#eb031d'],
 ['紫罗兰金','#ad53ff','#ffcc52','#7e34dc'],
 ['光谱色散','#00f4ff','#ff284b','#ffc800'],
 ['纯黑纯白','#ffffff','#000000','#000000'],
 ['多段变色','#ff235e','#a3ff00','#8543ff']
]
const chips=inks.map(a=>a.slice(1).map(hex=>hex.slice(1).match(/../g).map(v=>parseInt(v,16))))
const shade=surface(600,650),baseInk=shade.createImageData(600,650)
const trace=new Uint32Array(600*650),weightsRGB=new Float32Array(600*650*4)
let traceCount=0,stamp=-1
function analyse(d,pose){
 if(stamp===pose)return
 stamp=pose;traceCount=0
 const pixels=d.getContext('2d').getImageData(0,0,600,650).data
 baseInk.data.set(pixels)
 for(let i=0;i<pixels.length;i+=4){
  if(!pixels[i+3])continue
  const r=pixels[i],g=pixels[i+1],b=pixels[i+2]
  const low=Math.min(r,g,b),chroma=Math.max(r,g,b)-low
  if(chroma<=3){
   baseInk.data[i]=baseInk.data[i+1]=baseInk.data[i+2]=g
   continue
  }
  const c=clamp((g-r)/chroma*1.4),m=clamp(((r-low)/chroma-.52)*2.6)*(1-c)
  const j=traceCount*4
  trace[traceCount++]=i
  weightsRGB[j]=low
  weightsRGB[j+1]=chroma*c/255
  weightsRGB[j+2]=chroma*m/255
  weightsRGB[j+3]=chroma*(1-c-m)/255
 }
}
const rainbow=Array.from({length:360},(_,h)=>[0,240,120].map(k=>Math.round(255*clamp(Math.abs((h+k)%360-180)/60-1))))
function separation(index,d,pose,t,len){
 const id=index
 if(id===0)return [d,inks[0][1],inks[0][2]]
 analyse(d,pose)
 const out=baseInk.data
 let [a,b,c]=chips[id],phase=t*14,prior=-1,kind=id
 for(let n=0;n<traceCount;n++){
  const i=trace[n],j=n*4
  const x=i>>2,y=Math.floor(x/600)
  if(id===7&&y!==prior){
   prior=y
   // A colour change travels down through the independently timed strips.
   const p=t/(len-1)-.56*(Math.floor(y/36)*36-302)/530
   kind=p<.29?0:p<.49?1:p<.65?5:6
   ;[a,b,c]=chips[kind]
  }
  if(kind===5){
   const h=(y*.73+(x%600)*.27+phase|0)%360
   a=rainbow[h];b=rainbow[(h+145)%360];c=rainbow[(h+280)%360]
  }
  const l=weightsRGB[j],u=weightsRGB[j+1],v=weightsRGB[j+2],w=weightsRGB[j+3]
  for(let k=0;k<3;k++)out[i+k]=l+u*a[k]+v*b[k]+w*c[k]
 }
 shade.putImageData(baseInk,0,0)
 const bars=id===7?[0,1,5,6][Math.floor(4*t/len)]:id
 return [shade.canvas,...(bars===5?['hsl('+phase+' 100% 55%)','hsl('+(phase+155)+' 100% 55%)']:inks[bars].slice(1,3))]
}
function coloredDelay(g,e,d,pose,t,len,key,index){
 const [sprite,a,b]=separation(index,d,pose,t,len)
 delay(g,e,sprite,t,len,key,a,b)
}
