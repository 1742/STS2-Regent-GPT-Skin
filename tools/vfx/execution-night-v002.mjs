import {createRequire} from 'node:module'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const require=createRequire(import.meta.url)
const {createCanvas}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const dir='assets/vfx/execution/night/v002'
fs.mkdirSync(dir,{recursive:true})
const W=1920,H=1080,N=4096,M=2048,F=720
const {sin,cos,exp,sqrt,atan2,floor,PI}=Math
const sat=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t
function smooth(a,b,x){let t=sat((x-a)/(b-a));return t*t*(3-2*t)}
const G=x=>exp(-x*x)
let seed=939
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const noise=Float32Array.from({length:65536},()=>rand()-.5)
function field(x,y){
 let i=floor(x),j=floor(y),u=smooth(0,1,x-i),v=smooth(0,1,y-j)
 let a=(j&255)*256,b=((j+1)&255)*256,k=(i+1)&255;i&=255
 return mix(mix(noise[a+i],noise[a+k],u),mix(noise[b+i],noise[b+k],u),v)
}
// A periodic strip in orbital coordinates. Short bright heads trail off into
// fine tails. Longer, softer strokes overlap in the outer reaches.
function ribbons(count,soft){
 const map=new Float32Array(N*M)
 for(let i=0;i<count;i++){
  let y=rand()*(M-64)+32,x=floor(rand()*N),z=smooth(75,780,y)
  // Each arc has a different luminous head, local swell and interrupted wake.
  let broad=rand()<.18,peak=.43+.53*rand(),phase=rand()*16
  let len=(.14+rand()**2*1.45)*mix(149,610,z)*(soft?1.65:1)
  let w=(.36+.32*(1-z)+(broad?1.1+rand()*2.4:rand()**3*.9))*(soft?3:1)
  let amp=(.028+rand()**4*2.9)*(soft?.21:1)*(broad?.69:1)
  let tilt=(rand()-.5)*5,bend=(rand()-.5)*3
  let group=.68+.56*sin(y*.045)+.34*sin(y*.118+2)
  for(let j=0;j<len;j++){
   let u=j/len,h=G((u-peak)/.14),rag=field(u*7,phase)
   let width=w*(.51+.68*h+.23*sin(8*u+phase)+.42*rag)
   let p=amp*Math.max(.18,group)*smooth(0,.53,u)*smooth(1,.86,u)*(.52+.92*h+rag)
   let cy=y+tilt*u+bend*sin(PI*u),span=Math.ceil(width*2.6)
   for(let k=Math.max(0,floor(cy)-span);k<=Math.min(M-1,floor(cy)+span);k++)
    map[k*N+((x+j)&4095)]+=p*G((k-cy)/width)
  }
 }
 return map
}
const sharp=ribbons(8200,false),veil=ribbons(3200,true)
function sample(map,x,y){
 let i=floor(x),j=floor(y),u=x-i,v=y-j,k=(i+1)&4095;i&=4095;j*=N
 return mix(mix(map[j+i],map[j+k],u),mix(map[j+N+i],map[j+N+k],u),v)
}
const canvas=createCanvas(W,H),g=canvas.getContext('2d'),im=g.createImageData(W,H),out=im.data
const coords=new Float32Array(W*H*7)
// Solve a family of offset, tilted orbits. Their near sides spread into
// the upper left, while the small orbits recede into a low, dark throat.
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 let i=(y*W+x)*7,Y=(y-796)/.88,X=x-1060-.28*(y-796)
 let dx=.35,dy=-.31,A=1-dx*dx-dy*dy,B=X*dx+Y*dy
 let r=(sqrt(B*B+A*(X*X+Y*Y))-B)/A
 let a=atan2(Y-dy*r,X-dx*r),p=cos(a),q=sin(a)
 let m=field(x/270,y/190)+.45*field(x/98,y/72)+.15*field(x/35,y/30)
 let floorFade=smooth(919,755,y+13*m),outer=smooth(1320,510,r)
 let fan=G((p+.69)/.60)*smooth(.52,-.36,q),top=G((p-.13)/.86)*smooth(.3,-.7,q)
 let core=G((r-207)/143)*G((p+.98)/.30)*smooth(.42,-.24,q)
 let mask=(.08+.92*G((x-890)/655))*(1-.84*smooth(1190,1750,x))*(.52+.48*G((y-667)/380));let body=mask*outer*floorFade*(.17+.68*fan+.51*top)*smooth(12,124,r)
 let shade=smooth(80,330,r),haze=(.28+.72*shade)*(.76+.24*G((y-470)/390))*(1+.24*m)
 let fog=(body*.47+core*.75*floorFade)*(1+.29*m)
  // Bank of mist follows the left wall of the vortex, fading before the dark centre.
 let bank=G((x-676-.00055*(y-496)**2)/372)*G((y-535)/355)*floorFade*smooth(68,190,r)
 let folds=field(r/85+1.7*m,y/220)+.44*field(r/31+m,y/120)+.17*field(x/17,y/23)
 let mist=bank*Math.max(.08,.84+.93*m+.65*folds)
 let grain=noise[(x+y*W)&65535]*2
 coords[i]=a*N/(2*PI)+r*.32
 coords[i+1]=Math.min(2045,38+r*1.26+6.3*field(x/134,y/122)+.55*field(x/39,y/51))
 coords[i+2]=mask*floorFade*outer*smooth(4,100,r)*(.16+.63*fan+.92*top+1.05*G(r/355))
 coords[i+3]=body*.63+core*.48*floorFade
 let fade=smooth(1000,760,y+22*m)
 coords[i+4]=10+fade*(27*haze+fog*59+mist*51)+grain
 coords[i+5]=8+fade*(24*haze+fog*71+mist*41)+grain
 coords[i+6]=25+fade*(65*haze+fog*143+mist*110)+grain
}
const half=createCanvas(960,540),h=half.getContext('2d')
function draw(frame){
 let t=frame/F*N
 for(let k=0,i=0;k<out.length;k+=4,i+=7){
  let x=coords[i],y=coords[i+1],p=coords[i+2],b=coords[i+3]
  let s=sample(sharp,x-t,y),v=sample(veil,x-t,y),fast=sample(sharp,x-2*t+1773,y*.76+53)
  let f=1-exp(-p*(s*1.95+fast*.72)),l=(1-exp(-v*1.4))*b
  out[k]=coords[i+4]+182*f+79*l
  out[k+1]=coords[i+5]+182*f+86*l
  out[k+2]=coords[i+6]+158*f+109*l
  out[k+3]=255
 }
 g.putImageData(im,0,0)
 h.drawImage(canvas,0,0,960,540)
 g.save();g.filter='blur(0.65px)';g.drawImage(canvas,0,0)
 g.globalCompositeOperation='screen';g.globalAlpha=.21;g.filter='blur(12px)';g.drawImage(half,0,0,W,H);g.restore()
}
draw(0)
const first=canvas.toBuffer('image/png');draw(F);if(!first.equals(canvas.toBuffer('image/png')))throw Error('Loop mismatch');fs.writeFileSync(dir+'/sky.png',first)
h.drawImage(canvas,0,0,960,540)
fs.writeFileSync(dir+'/preview.jpg',half.toBuffer('image/jpeg',96))
if(!process.argv.includes('--still')){
 const ff=spawn('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-r','30','-i','-','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',dir+'/sky.mp4'],{stdio:['pipe','inherit','inherit']})
 const done=once(ff,'exit')
 for(let j=0;j<F;j++){if(j)draw(j);if(!ff.stdin.write(canvas.data()))await once(ff.stdin,'drain')}
 ff.stdin.end();if((await done)[0])throw Error('encode')
}
