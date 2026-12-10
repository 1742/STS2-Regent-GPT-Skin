import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js'
import {renderer} from '../rig/raster.mjs'
import {orb} from './orrery-orb.mjs'
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const root='assets/vfx/execution',dir=root+'/iris/v001'
fs.mkdirSync(dir,{recursive:true})
const tmp=fs.mkdtempSync('.godot/iris-')
const ff=(...a)=>execFileSync('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-y',...a])
const enc=['-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart']
const base='assets/character/rig/v021/export/regent-study',read=e=>fs.readFileSync(base+e,'utf8')
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(read('.atlas')))).readSkeletonData(JSON.parse(read('.json')))
const sk=new S.Skeleton(data),idle=data.findAnimation('idle_loop')
const {raster}=await renderer(base,sk,C,loadImage,1,true,[1120,1632,648,1572])
const W=1280,H=720,c=C(W,H),g=c.getContext('2d'),arena=await loadImage('assets/vfx/strike/v007/arena.png')
const rand=i=>{let v=Math.sin(i*47.131+5)*68731;return v-Math.floor(v)}
const sat=x=>Math.max(0,Math.min(1,x)),smooth=(a,b,x)=>{let t=sat((x-a)/(b-a));return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
g.imageSmoothingQuality='high'
const {Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
ff('-i',root+'/glance/v001/source.mp4','-frames:v','26','-start_number','0',tmp+'/h%d.png')
ff('-i',root+'/pose/v004/scene.mp4','-vf','scale=1280:720','-q:v','2','-start_number','0',tmp+'/w%d.jpg')
function star(x,y,r,color){
 g.fillStyle=color;g.beginPath()
 for(let i=0;i<8;i++){const a=i*Math.PI/4,k=i%2?.18:1;g.lineTo(x+Math.cos(a)*r*k*.72,y+Math.sin(a)*r*k)}
 g.fill()
}
function battle(f){
 const t=f/30,p=smooth(4,46,f),up=smooth(40,78,f),dark=smooth(6,38,f)
 const z=.137*Math.exp(2.25*p+.38*up),cx=mix(320,640,p),cy=mix(498,360,p)
 const x=cx-620*z,y=cy-mix(1572,1370,p)*z+up*1170*z
 g.fillStyle='#0c0b22';g.fillRect(0,0,W,H)
 g.save();g.globalAlpha=1-dark
 const k=z/.137
 g.drawImage(arena,x-(320-620*.137)*k,y-(498-1572*.137)*k,W*k,H*k);g.restore()
 for(let i=0;i<170;i++){g.globalAlpha=dark*(.25+.5*rand(i+2));star(rand(i)*W,(rand(i+3)*H+up*140)%H,1+rand(i+8)*2,'#dbd1ff')}
 g.globalAlpha=1
 sk.setToSetupPose();idle.apply(sk,-1,t,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);sk.updateWorldTransform(S.Physics.update)
 g.drawImage(raster(),x,y,1120*z,1632*z)
 const b=sk.findBone('far_hand'),ox=x+(648+b.worldX+60*b.a+38*b.b)*z,oy=y+(1414-b.worldY-60*b.c-38*b.d+6*Math.sin(t*Math.PI/2))*z
 g.drawImage(orb(t,8,2),ox-168*z,oy-168*z,336*z,336*z)
}
// Coordinates below are twice the H3 crop beginning at (270,106).
function iris(wide,f,z){
 const reveal=smooth(101,120,f),through=smooth(119,140,f)
 const lid=new Path2D('M188 215 Q244 177 307 200 Q291 243 235 246 Q211 237 188 215')
 g.save();g.clip(lid);g.fillStyle='#fff1f0';g.fillRect(180,175,140,80)
 g.beginPath();g.ellipse(251,214,30,31,-.25,0,7);g.clip()
 const q=g.createLinearGradient(0,186,0,245);q.addColorStop(0,'#332047');q.addColorStop(.5,'#9474c2');q.addColorStop(1,'#ffdce9')
 g.fillStyle=q;g.fillRect(210,178,85,80)
 g.fillStyle='#2b1b49';g.beginPath();g.ellipse(251,218,4,10,0,0,7);g.fill()
 g.globalAlpha=reveal
 // Once the reflection fills the viewport, only the eyelids continue past camera.
 const w=Math.min(114,2*W/z)
 g.drawImage(wide,251-w/2,220-w*9/32,w,w*9/16)
 g.globalAlpha=reveal*(1-through);g.strokeStyle='#dabdff';g.lineWidth=.55
 g.beginPath();g.arc(251,219,25,.48,2.32);g.stroke()
 g.restore()
 g.fillStyle='#302038';g.fill(new Path2D('M163 213 C206 210 265 145 311 201 Q262 181 198 216 L226 244 Q200 227 163 213'))
 g.globalAlpha=1-through;star(246-16*reveal,202+4*reveal,11-6*reveal,'#fff6c1');g.globalAlpha=1
}
async function face(f){
 const n=Math.min(25,12+Math.round(Math.max(0,f-77)*.8))
 const h=await loadImage(tmp+'/h'+n+'.png')
 const pan=1-(1-sat((f-64)/15))**2
 // Exponential dolly keeps the apparent speed continuous across scales.
 const t=sat((f-80)/60),ease=t*t*(3-2*t)
 const z=2.12*Math.exp(Math.log(68/2.12)*ease)
 g.save();g.translate(640,360);g.scale(z,z)
 g.translate(-mix(376,395.5,smooth(82,110,f)),-mix(342,216,pan))
 g.drawImage(h,0,0)
 if(f>=99){
  g.translate(270,106);g.scale(.5,.5)
  const wide=await loadImage(tmp+'/w'+Math.floor(10*sat((f-106)/34)) +'.jpg')
  g.save();g.globalAlpha=smooth(99,107,f)
  // Composite the eye as one layer so the eyelash and reflection fade together.
  const alpha=g.globalAlpha
  if(alpha<1){g.save();iris(wide,f,z);g.restore();g.globalAlpha=1-alpha;g.drawImage(h,-540,-212,1792,1024)}
  else iris(wide,f,z)
  g.restore()
 }
 g.restore()
}
for(let f=0;f<=285;f++){
 const file=tmp+'/f'+f+'.jpg'
 if(f>140){fs.copyFileSync(tmp+'/w'+(f-130)+'.jpg',file);continue}
 g.fillStyle='#0c0b22';g.fillRect(0,0,W,H)
 if(f<64)battle(f);else await face(f)
 fs.writeFileSync(file,c.toBuffer('image/jpeg',97))
}
ff('-framerate','30','-i',tmp+'/f%d.jpg',...enc,dir+'/cut.mp4')
const picks=[0,21,42,54,63,68,75,81,94,103,111,118,126,137,170,235]
ff('-i',dir+'/cut.mp4','-vf','select='+picks.map(i=>'eq(n\\,'+i+')').join('+')+',scale=400:225,tile=4x4','-frames:v','1','-q:v','2',dir+'/beats.jpg')
for(const file of fs.readdirSync(tmp))fs.unlinkSync(tmp+'/'+file)
fs.rmdirSync(tmp)
