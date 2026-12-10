import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js'
import {renderer} from '../rig/raster.mjs'
import {orb} from './orrery-orb.mjs'
import {tiles} from './execution-tiles.mjs'
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const root='assets/vfx/execution',dir=root+'/opening/v001',src=root+'/ending/v002/scene.mp4'
fs.mkdirSync(dir,{recursive:true})
const tmp=fs.mkdtempSync('.godot/opening-')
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
const pieces=tiles(W,H,rand)
g.imageSmoothingQuality='high'
function glow(x,y,w,h,color,alpha){
 g.save();g.translate(x,y);g.scale(w,h);g.globalAlpha=sat(alpha);g.globalCompositeOperation='screen'
 const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,color);q.addColorStop(1,color+'00')
 g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()
}
function sky(f,z){
 g.fillStyle='#11132e';g.fillRect(0,0,W,H)
 glow(660,730,965,580,'#6954ac',.82);glow(985,324,420,395,'#6e405e',.26)
 g.save();g.translate(646,455);g.scale(z,z);g.rotate(f*.0018)
 for(let i=0;i<370;i++){
  const x=rand(i)*1700-850,y=rand(i+27)*1050-525,r=.4+rand(i+65)**5*1.7
  g.fillStyle='rgba(255,235,211,'+(.35+.25*Math.sin(i+f*.09))+')'
  g.fillRect(x,y,r,r)
 }
 for(let i=0;i<12;i++){
  const a=rand(i+42)*6.28,r=210+rand(i+11)*560
  g.beginPath();g.ellipse(0,0,r,r*.63,-.48,a,a+2.1)
  g.strokeStyle='#e9be8139';g.lineWidth=.85;g.stroke()
  for(let j=0;j<4;j++){
   const t=a+j*.53
   g.save();g.rotate(-.48);g.translate(r*Math.cos(t),r*.63*Math.sin(t))
   glow(0,0,12,12,'#ffb65a',.6);g.fillStyle='#fff0cb';g.fillRect(-1,-1,2,2);g.restore()
  }
 }
 g.restore()
}
function breakAway(f,ox,oy){
 if(f<15){g.drawImage(arena,0,0);return}
 if(f>43)return
 for(const {x,y,poly,j} of pieces){
  const dx=x-ox,dy=y-oy,d=Math.hypot(dx,dy),a=f-15-d*.006-rand(j)*2
  const t=sat((a-2)/18),k=t*t,travel=k*(840+rand(j+6)*440)
  g.save();g.translate(x+dx*travel/(d+1),y+dy*travel/(d+1))
  g.rotate((rand(j+18)-.5)*k*2.4);g.scale(1.009-.48*k,1.009-.85*k)
  g.beginPath();for(const [u,v] of poly)g.lineTo(u-x,v-y);g.closePath()
  g.globalAlpha=1-smooth(.54,1,t)
  if(a>0){g.strokeStyle='#ffe1a0';g.lineWidth=2.6;g.stroke()}
  g.clip();g.drawImage(arena,-x,-y);g.restore()
 }
}
// Keep evaluating the same idle loop while the arena leaves. Camera coordinates
// are independent of the hand bone, so the instrument retains its small drift.
const swingVersion=process.argv.includes('--swing-v003')?'v003':process.argv.includes('--swing-v002')?'v002':null
if(process.argv.includes('--wide')){
 const {renderWide}=await import('./execution-wide.mjs')
 await renderWide({root,tmp,ff,enc,g,c,C,loadImage,sk,idle,S,raster,orb,mix,smooth,breakAway,glow})
}else if(swingVersion){
 const {leadIn}=await import('./execution-swing-lead.mjs')
 await leadIn({root,tmp,ff,enc,g,c,loadImage,sk,idle,S,raster,orb,mix,smooth,breakAway,glow,version:swingVersion})
}else{
let origin
// Cut on the closed eyelids of the idle blink, before the eyes reopen.
for(let f=0;f<60;f++){
 const time=f/30,enter=smooth(19,41,f),push=smooth(38,62,f)
 sk.setToSetupPose();idle.apply(sk,-1,time,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn)
 sk.updateWorldTransform(S.Physics.update)
 const b=sk.findBone('far_hand'),px=648+b.worldX+60*b.a+38*b.b
 const py=1572-b.worldY-60*b.c-38*b.d-158+6*Math.sin(time*Math.PI/2)
 const scale=mix(.137,.32,enter)*Math.pow(4.05,push)
 const x=mix(320,640,enter)-620*scale+22*push,y=mix(mix(498,652,enter)-1572*scale,234-251*scale,push)
 const ox=x+px*scale,oy=y+py*scale
 if(f===15)origin=[ox,oy]
 sky(f,1+.16*enter+.44*push)
 breakAway(f,...(origin||[ox,oy]))
 glow(x+620*scale,y+1550*scale,440*scale,47*scale,'#c2a5ff',.34*enter)
 g.drawImage(raster(),x,y,1120*scale,1632*scale)
 const flare=smooth(9,17,f)*(1-smooth(17,30,f))
 glow(ox,oy,scale*303+110*flare,scale*303+110*flare,'#ffae43',.24+.62*flare)
 const size=336*scale
 g.drawImage(orb(time,8,2),ox-size/2,oy-size/2,size,size)
 glow(ox,oy,290,4,'#ffe096',flare);glow(ox,oy,7,94,'#fff6ce',flare)
 fs.writeFileSync(tmp+'/f'+f+'.jpg',c.toBuffer('image/jpeg',98))
}
ff('-framerate','30','-i',tmp+'/f%d.jpg','-i',src,'-filter_complex','[0:v]setsar=1[a];[a][1:v]concat=n=2:v=1:a=0',...enc,dir+'/scene.mp4')
ff('-i',dir+'/scene.mp4','-t','4.2',...enc,dir+'/opening.mp4')
ff('-i',dir+'/opening.mp4','-vf','select='+[5,18,24,29,40,48,54,59,60].map(i=>'eq(n\\,'+i+')').join('+')+',scale=480:270,tile=3x3','-frames:v','1','-q:v','2',dir+'/beats.jpg')
for(const file of fs.readdirSync(tmp))fs.unlinkSync(tmp+'/'+file)
fs.rmdirSync(tmp)
}
