import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {outline} from './execution-target.mjs'
const {createCanvas,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const root='assets/vfx/execution',src=root+'/closeup/v002/A.mp4',dir=root+'/hit/v003'
fs.mkdirSync(dir,{recursive:true})
const tmp=fs.mkdtempSync('.godot/split-')
const ff=(...args)=>execFileSync('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-y',...args])
const enc=['-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart']
ff('-i',src,'-vf','trim=start_frame=160','-start_number','0',tmp+'/sky%d.png')
const c=createCanvas(1280,720),g=c.getContext('2d'),sheet=createCanvas(1440,810)
const arena=await loadImage('assets/vfx/strike/v007/arena.png'),bug=new Path2D(outline)
const sat=x=>Math.min(1,Math.max(0,x)),s=(a,b,x)=>{let t=sat((x-a)/(b-a));return t*t*(3-2*t)}
const rand=i=>{let x=Math.sin(i*47.13+1)*47231;return x-Math.floor(x)}
// Lock the incoming cut, enemy seam and returning sky to the axis of rift/v007.
const angle=-.413,X=662,Y=512/1.5+(X-662)*Math.tan(angle)
function glow(x,y,w,h,a,color,p){
 g.save();g.translate(x,y);g.rotate(a);g.scale(w,h);g.globalCompositeOperation='screen';g.globalAlpha=sat(p)
 const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,color);q.addColorStop(1,color+'00')
 g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()
}
import {splitPainter} from './execution-split.mjs'
const half=splitPainter({createCanvas,g,arena,bug,angle,s,rand})
const W=1280,H=720,base='#080617'
let frame=0
function save(){
 const j=[25,29,34,41,48,57,64,74,137].indexOf(frame)
 if(j>=0)sheet.getContext('2d').drawImage(c,j%3*480,Math.floor(j/3)*270,480,270)
 fs.writeFileSync(tmp+'/f'+(frame++)+'.png',c.toBuffer('image/png'))
}
function axis(){g.translate(X,Y);g.rotate(angle)}
function seam(t,width,p){
 g.save();axis();g.globalAlpha=p
 const end=-580+395+925*Math.min(1,t/5)
 g.beginPath();g.rect(-590,-180,end+590,360);g.clip()
 const q=g.createLinearGradient(-580,0,747,0)
 for(const [x,col] of [[0,'#ff903800'],[.13,'#ffad53'],[.43,'#fffde4'],[.85,'#fff9ba'],[1,'#ffba55']])q.addColorStop(x,col)
 g.fillStyle=q;g.shadowColor='#ff943a';g.shadowBlur=15
 g.beginPath();g.moveTo(-580,0);g.quadraticCurveTo(70,-width*2,970,0);g.quadraticCurveTo(70,width*2,-580,0);g.fill()
 g.restore()
 glow(X,Y,790,21+width*2,angle,'#ff9c37',p*.43*s(-1,5,t))
}
function enemy(t){
 const fade=1-s(14,26,t),gap=5*s(3,6,t)+32*s(11,26,t)
 g.fillStyle=base;g.fillRect(0,0,W,H)
 if(fade>0){
  glow(X,Y,620,390,0,'#624bac',fade*.78)
  glow(X,Y+146,640,16,0,'#9f8af2',fade*.48)
  glow(X,Y+140,430,76,0,'#594ca9',fade*.55)
  g.save();g.globalAlpha=fade;axis();g.scale(1.31,1.31)
  const f=t<5?20+t:26+Math.max(0,t-10)*4.3
  half(f,-1,gap);half(f,1,gap);g.restore()
  for(let j=0;j<540;j++){
   let age=t-13-rand(j)*8
   if(age<0)continue
   g.save();axis();g.translate((rand(j+33)-.5)*254+age*age*1.7,(j%2?1:-1)*(gap+rand(j+67)*82+age*3))
   g.globalAlpha=fade*s(11,2,age);g.fillStyle=j%3?'#ffcf73':'#fffbe6'
   g.fillRect(0,0,2+rand(j+12)*age*2,1.6);g.restore()
  }
 }
 const flash=Math.exp(-(((t-3)/1.5)**2))
 seam(t,1.8+flash*4,1)
 glow(X,Y,7,215,-.1,'#fffbe4',flash)
 glow(X,Y,240,160,0,'#ffd899',flash*.8)
 // A single gold negative keeps the cut visible through the change of viewpoint.
 if(t===4){
  g.fillStyle='#ffdb8b';g.fillRect(0,0,W,H)
  g.save();axis();g.fillStyle=base
  for(const side of [-1,1]){
   g.save();g.translate(0,side*6);g.beginPath();g.rect(-230,side<0?-230:0,460,230);g.clip()
   g.rotate(-angle);g.scale(-3.22,3.22);g.translate(-815,-409);g.fill(bug);g.restore()
  }
  g.fillRect(-900,-3,1800,6);g.restore()
 }
}
async function sky(i){g.drawImage(await loadImage(tmp+'/sky'+i+'.png'),0,0)}
// Cut on the first visible stroke. Hold the empty seam for six frames.
for(let i=0;i<=25;i++){await sky(i);save()}
for(let t=0;t<32;t++){enemy(t);save()}
// Reveal the moving sky from the seam outward. The aperture is soft at the
// edges and wider near its centre. Its axis never moves during the reveal.
for(let i=36;i<156;i++){
 await sky(i)
 const t=i-36
 if(t<23){
  const im=g.getImageData(0,0,W,H),p=im.data
  const r=t/23,span=2+990*r**2.35,soft=3+156*r
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const u=(x-X)*.916-(y-Y)*.401,v=(x-X)*.401+(y-Y)*.916
   const d=span*(1-.35*Math.min(1,(u/730)**2))-Math.abs(v)
   const a=s(-soft,soft,d),k=(y*W+x)*4
   p[k]=8+(p[k]-8)*a;p[k+1]=6+(p[k+1]-6)*a;p[k+2]=23+(p[k+2]-23)*a
  }
  g.putImageData(im,0,0)
  seam(12,1.8+8*s(0,12,t),1-s(1,12,t))
 }
 const end=s(133,155,i)
 glow(890,237,1100,140+590*end,angle,'#fff3ba',end)
 g.fillStyle='rgba(255,255,255,'+end**2+')';g.fillRect(0,0,W,H)
 save()
}
fs.writeFileSync(dir+'/beats.jpg',sheet.toBuffer('image/jpeg',95))
ff('-framerate','30','-i',tmp+'/f%d.png',...enc,dir+'/hit.mp4')
ff('-i',src,'-i',dir+'/hit.mp4','-filter_complex','[0:v]trim=end_frame=160,setpts=PTS-STARTPTS[a];[a][1:v]concat=n=2:v=1:a=0',...enc,dir+'/scene.mp4')
ff('-i',dir+'/hit.mp4','-vf','trim=start_frame=16:end_frame=105,setpts=4*(PTS-STARTPTS)','-r','30',...enc,dir+'/slow.mp4')
for(const name of fs.readdirSync(tmp))fs.unlinkSync(tmp+'/'+name)
fs.rmdirSync(tmp)
