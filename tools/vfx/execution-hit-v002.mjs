import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {outline} from './execution-target.mjs'
const {createCanvas,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const root='assets/vfx/execution',src=root+'/closeup/v002/A.mp4',dir=root+'/hit/v002'
fs.mkdirSync(dir,{recursive:true})
const tmp=fs.mkdtempSync('.godot/split-')
const ff=(...args)=>execFileSync('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-y',...args])
const enc=['-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart']
ff('-i',src,'-vf','trim=start_frame=160','-start_number','0',tmp+'/sky%d.png')
const c=createCanvas(1280,720),g=c.getContext('2d'),sheet=createCanvas(1440,810)
const arena=await loadImage('assets/vfx/strike/v007/arena.png'),bug=new Path2D(outline)
const sat=x=>Math.min(1,Math.max(0,x)),s=(a,b,x)=>{let t=sat((x-a)/(b-a));return t*t*(3-2*t)}
const rand=i=>{let x=Math.sin(i*47.13+1)*47231;return x-Math.floor(x)}
// Project the foreground onto the same axis and pullback as rift/v007 and closeup/v002.
const angle=-.413,X=306,Y=512/1.5+(X-662)*Math.tan(angle)
function glow(x,y,w,h,a,color,p){
 g.save();g.translate(x,y);g.rotate(a);g.scale(w,h);g.globalCompositeOperation='screen';g.globalAlpha=sat(p)
 const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,color);q.addColorStop(1,color+'00')
 g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()
}
import {splitPainter} from './execution-split.mjs'
const half=splitPainter({createCanvas,g,arena,bug,angle,s,rand})
for(let i=0;i<156;i++){
 g.drawImage(await loadImage(tmp+'/sky'+i+'.png'),0,0)
 const t=Math.min(1,i/16),z=Math.exp(Math.log(3.65)*(1-t)**1.65)
 const gap=5*s(25,28,i)+57*s(34,89,i),pulse=Math.exp(-(((i-27)/2.2)**2))
 g.save();g.translate(1280*.51,720*(.49+.025*t));g.scale(z,z)
 g.translate(X-1280*.51,Y-720*(.49+.025*t))
 const shade=1-s(36,76,i)
 g.save();g.globalAlpha=shade;g.fillStyle='#070517aa';g.beginPath();g.ellipse(0,116,156,11,0,0,7);g.fill();g.restore()
 glow(0,114,260,19,0,'#977bff',.36*shade)
 g.rotate(angle)
 if(i<92){half(i,-1,gap);half(i,1,gap)}
 const line=s(24,26,i)*(1-s(37,67,i))
 glow(0,0,390,28+gap,0,'#ff9927',line)
 glow(0,0,280,3+gap*.48,0,'#ffffd5',line)
 glow(0,0,10,161,0,'#fffad4',pulse)
 glow(0,0,170,132,0,'#ffda73',pulse*.65)
 for(let j=0;j<1150;j++){
  let side=rand(j)>.5?1:-1,u=(rand(j+2)-.5)*218,v=rand(j+3)*95
  let age=i-42-(v+.19*u+rand(j+4)*45)/4.6
  if(age<0||age>42)continue
  let x=u+age**1.5*(.36+rand(j+5)),y=side*(gap+v+age*(rand(j+6)-.3)*2)
  g.save();g.translate(x,y);g.rotate(.2*Math.sin(j+age*.08))
  g.globalAlpha=s(42,8,age);g.fillStyle=j%4?'#ffdf89':'#fffcdf'
  let r=1+rand(j+7)*3;g.beginPath();g.moveTo(-r,0);g.lineTo(r,r*.5);g.lineTo(r+age*.44,0);g.fill();g.restore()
 }
 g.restore()
 // Two graphic accents keep both silhouettes and the same horizon in place.
 if(i===27||i===28){
  const im=g.getImageData(0,0,1280,720),p=im.data
  for(let k=0;k<p.length;k+=4){
   const ink=p[k]+p[k+1]+p[k+2]>530
   const light=i===28?!ink:ink
   p[k]=light?255:15;p[k+1]=light?(i===27?250:204):10;p[k+2]=light?(i===27?238:101):33
  }
  g.putImageData(im,0,0)
  // Keep the foreground legible even where the flare crosses the shell.
  g.save();g.translate(X,Y);g.rotate(angle)
  g.fillStyle=i===27?'#fffaee':'#0f0a21'
  for(const side of [-1,1]){
   g.save();g.translate(0,side*8);g.beginPath();g.rect(-180,side<0?-180:0,360,180);g.clip()
   g.rotate(-angle);g.scale(-2.46,2.46);g.translate(-815,-409);g.fill(bug);g.restore()
  }
  g.fillStyle=i===27?'#0f0a21':'#ffcc65';g.fillRect(-143,-8,286,16);g.restore()
 }
 const end=s(133,155,i)
 glow(890,237,1100,140+590*end,angle,'#fff3ba',end)
 g.fillStyle='rgba(255,255,255,'+end**2+')';g.fillRect(0,0,1280,720)
 const j=[17,26,28,32,45,57,69,91,131].indexOf(i)
 if(j>=0)sheet.getContext('2d').drawImage(c,j%3*480,Math.floor(j/3)*270,480,270)
 fs.writeFileSync(tmp+'/f'+i+'.png',c.toBuffer('image/png'))
}
fs.writeFileSync(dir+'/beats.jpg',sheet.toBuffer('image/jpeg',95))
ff('-framerate','30','-i',tmp+'/f%d.png',...enc,dir+'/hit.mp4')
ff('-i',src,'-i',dir+'/hit.mp4','-filter_complex','[0:v]trim=end_frame=160,setpts=PTS-STARTPTS[a];[a][1:v]concat=n=2:v=1:a=0',...enc,dir+'/scene.mp4')
ff('-i',dir+'/hit.mp4','-vf','trim=start_frame=16:end_frame=90,setpts=4*(PTS-STARTPTS)','-r','30',...enc,dir+'/slow.mp4')
for(const name of fs.readdirSync(tmp))fs.unlinkSync(tmp+'/'+name)
fs.rmdirSync(tmp)
