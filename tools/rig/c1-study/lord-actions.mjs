// Lord motion study. Additive tracks use the accepted idle's local bone axes.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {fileURLToPath} from 'node:url'
import * as S from '../../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js'
import {renderer} from '../raster.mjs'
import {orb} from '../../vfx/orrery-orb.mjs'
import {wing} from '../wings-v032.mjs'
import {motionDir} from '../paths.mjs'
const require=createRequire(import.meta.url)
const {createCanvas:C,loadImage}=require('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const ff=require.resolve('../../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
const root='build/lord-actions-c1',src='assets/character/lord/rig/current/export/regent-study'
const accepted='build/lord-idle-c1/export/regent-study',dest=root+'/export/regent-study'
const read=f=>JSON.parse(fs.readFileSync(f,'utf8')),round=x=>+x.toFixed(6)
const cfg=read(motionDir(false,'power')+'config/clip.json'),fps=cfg.fps
const clips={hurt:{n:100,d:.82,W:740,H:840,X:448,Y:800,s:.46},power:{n:155,d:cfg.count/fps,W:1040,H:800,X:562,Y:765,s:.4}}
const lead=25,zero=8+cfg.start/fps,mode=process.argv[2]
const {sin,PI,hypot}=Math,clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,u)=>a+(b-a)*u
function curve(t,...k){
 for(let i=2;i<k.length;i+=2)if(t<k[i]){
  const f=clamp((t-k[i-2])/(k[i]-k[i-2]))
  return mix(k[i-1],k[i+1],f*f*(3-2*f))
 }
 return k.at(-1)
}
// v032 timing, including the delay between the leading and trailing wings.
const opening=a=>curve(a,.21,0,.66,1,.84,.97,1.03,.94,1.61,0)
function powerPose(a){
 const fold=curve(a,0,0,.24,1,.52,0),open=opening(a)
 const arch=curve(a,.23,0,.64,1,.78,.93,1.12,.47,1.59,0)
 const wind=curve(a,.26,0,.75,1,1.04,.54,1.46,-.17,1.83,0)
 const tip=curve(a,.37,0,.84,1,1.17,.48,1.59,-.16,1.95,0)
 const gaze=curve(a,.06,0,.25,-1,.64,1,.77,.91,1.04,.18,1.52,0)
 return {lift:6*arch-5*fold,turn:{
  spine:2.6*arch-2*fold,chest:3.2*arch-3*fold,neck:3*gaze,head:7*gaze,
  lock:-10*gaze-2*wind,cape:3*wind,near_upper:12*fold-41*open,near_elbow:9*fold-10*open,
  far_upper:-10*fold+39*open,far_elbow:7*fold-89*open,far_hand:5*fold+26*open,
  hair1:-4*arch-3*wind,hair2:-6*wind,hair3:-6*tip,hair4:-3*tip,curl:-3*wind,
  left_panel:-2.4*wind,left_tip:-2*tip,right_panel:2*wind,right_tip:2*tip,fringe:-2*wind,upper_skirt:-.6*wind}}
}
// Reuse the authored open-arm repairs from v032 as alternate attachments.
// They must not change either the accepted idle or the original hurt atlas.
async function powerSkin(rig){
 const {rep,texture,base}=await import('../open-arm-rig.mjs')
 const repairs=await texture(base+'.png'),idle=await loadImage(accepted+'.png')
 const sheet=C(idle.width,idle.height+480),g=sheet.getContext('2d')
 g.drawImage(idle,0,0)
 const bounds=Object.fromEntries([...fs.readFileSync(rep+'.atlas','utf8').matchAll(/(\w+)\s+bounds:([\d,]+)/g)].map(([,k,r])=>[k,r.split(',').map(Number)]))
 let atlas=fs.readFileSync(accepted+'.atlas','utf8').trimEnd().replace('size:2048,2004','size:'+sheet.width+','+sheet.height)
 const slots=rig.animations.power.slots={},skin=rig.skins[0].attachments
 let x=16
 for(const n of ['lock','bodice','near_upper','near_sleeve','near_cuff','far_upper']){
  const key='open_'+n,[u,v,w,h]=bounds[n],y=idle.height+16
  assert(x+w<sheet.width&&y+h<sheet.height)
  g.drawImage(repairs,u,v,w,h,x,y,w,h)
  atlas+='\n'+key+'\nbounds:'+ [x,y,w,h].join(',')
  skin[n][key]=structuredClone(skin[n][n])
  slots[n]={attachment:[{time:.12,name:key},{time:1.53,name:n}]}
  x+=w+24
 }
 const [dx,dy]=[-56,-194],length=hypot(dx,dy)
 rig.bones.push({name:'palm',parent:'near_elbow',x:dx*(1+22/length),y:dy*(1+22/length),rotation:Math.atan2(dy,dx)*180/PI})
 rig.slots.splice(rig.slots.findIndex(o=>o.name==='near_hand')+1,0,{name:'palm',bone:'palm'})
 skin.palm={far_hand:{type:'region',x:63*.92,y:-18.5*.92,width:154,height:89,scaleX:.92,scaleY:-.92}}
 const angles=rig.animations.power.bones.near_upper.rotate
 const times=angles.filter(o=>opening(o.time)>.16).map(o=>o.time)
 const on=times[0],off=round(times.at(-1)+.01)
 slots.palm={attachment:[{time:on,name:'far_hand'},{time:off,name:null}]}
 slots.near_hand={attachment:[{time:on,name:null},{time:off,name:'near_hand'}]}
 rig.animations.power.bones.palm={rotate:angles.map(({time})=>({time,value:round(curve(time,0,0,on,1,off,1,1.68,0)*mix(.42,-.16,opening(time))*180/PI)}))}
 fs.writeFileSync(dest+'.atlas',atlas+'\n')
 fs.writeFileSync(dest+'.png',sheet.toBuffer('image/png'))
}
async function build(){
 const rig=read(accepted+'.spine-json'),original=read(src+'.spine-json').animations
 const bin=fs.readFileSync('build/c1-local/c1.bin'),ref=JSON.parse(bin.subarray(4,4+bin.readUInt32LE(0)))
 fs.mkdirSync(root+'/export',{recursive:true})
 // Keep Lord's recoil, expression and arm keys. His old leg rotations and sliding
 // tail root no longer apply on this rig.
 rig.animations.hurt_eyes=original.hurt_eyes
 rig.animations.power_eyes={slots:{lids:{attachment:[{time:.12,name:'half'},{time:.17,name:'closed'},{time:.73,name:'half'},{time:.78,name:null},{time:1.14,name:null}]}}}
 for(const [name,{d}] of Object.entries(clips)){
  const hurt=name==='hurt',bones={},frames=ref[name]
  if(hurt)for(const [key,value] of Object.entries(original.hurt.bones))
   if(!/^(hip|tail.*|.*_folds|.*_(thigh|leg|foot))$/.test(key))bones[key]=value
  rig.animations[name]={bones}
  const at=t=>{
   const v=clamp(t/d)*(frames.length-1),lo=Math.floor(v),hi=Math.ceil(v)
   return frames[lo].slice(0,14).map((x,j)=>mix(x,frames[hi][j],v-lo))
  }
  const hip=t=>[at(t)[0]*(hurt?2.20:1.85),-at(t)[1]*(hurt?1.72:1.5)]
  for(let i=0;i<=Math.round(d*100);i++){
   const time=i/100,p=at(time),[x,y]=hip(time)
   const key=(n,type,obj)=>((bones[n]??={})[type]??=[]).push({time,...obj})
   const turn=(n,a)=>key(n,'rotate',{value:round(a)})
   const move=(n,u,v)=>key(n,'translate',{x:round(u),y:round(v)})
   if(!hurt){
    const {turn:angles,lift}=powerPose(time)
    for(const [n,a] of Object.entries(angles))turn(n,a)
    move('chest',0,lift)
   }
   move('hip',x,y)
   for(const side of ['near','far']){
    const near=side==='near',kx=near?p[10]*1.93:.30*x-.32*y,ky=near?-p[11]*1.65:.43*y
    const fx=near?p[12]*1.94:0,fy=near?-p[13]*1.72:0
    move(side+'_leg',kx-x,ky-y)
    move(side+'_foot',fx-kx,fy-ky)
    if(hurt&&near)turn('near_foot',-.20*fy)
   }
   for(const [part,delay,wind] of [['rear_folds',.105,1],['front_folds',.065,.63],['hem',.08,.45]]){
    const [u,v]=hip(time-delay)
    move(part,.69*u-x-(hurt?26:39)*p[4]*wind,.19*v-.87*y+wind*(hurt?19:13)*p[5])
   }
   // Absolute bend at each station, differenced for the seven local FK keys.
   let prev=0
   for(let k=0;k<7;k++){
    const f=k/6
    const recoil=curve(time,0,0,.18+.14*f,1,.26+.10*f,.94,.62+.075*f,-.085,.82,0)
    const angle=hurt?-(16+53*f+105*f*f)*recoil-5*p[1]/21:
      -(5+16*f)*((1-f)*p[4]+f*p[5])
    turn('tail'+(k+1),angle-prev);prev=angle
   }
  }
 }
 await powerSkin(rig)
 fs.writeFileSync(dest+'.spine-json',JSON.stringify(rig))
}
function actor(path){
 const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(fs.readFileSync(path+'.atlas','utf8')))).readSkeletonData(read(path+'.spine-json'))
 const s=new S.Skeleton(data),loop=data.findAnimation('idle_loop')
 function pose(t,name,a){
  s.setToSetupPose()
  loop.apply(s,-1,t,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn)
  if(name&&a>=0&&a<=clips[name].d){
   data.findAnimation(name)?.apply(s,-1,a,false,[],1,S.MixBlend.add,S.MixDirection.mixIn)
   const eyes=data.findAnimation(name+'_eyes')
   if(eyes&&a<=eyes.duration)eyes.apply(s,-1,a,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn)
  }
  s.updateWorldTransform(S.Physics.update)
 }
 function pt(n){const b=s.findBone(n);return [b.worldX,b.worldY]}
 return {s,pose,pt,path}
}
function verify(){
 const r=actor(dest),report={}
 for(const [name,{d}] of Object.entries(clips)){
  let tail=0,foot=0,end=0,step=0
  for(const phase of [0,3.3,zero,13,18,23.7]){
   r.pose(phase)
   const feet=['near_foot','far_foot'].map(r.pt)
   for(let i=0;i<=Math.round(d*100);i++){
    const a=i/100,t=phase+a
    r.pose(t,name,a)
    for(let k=1;k<=7;k++){
     const [x,y]=r.pt('tail'+k),[u,v]=r.pt(k===7?'tail_tip':'tail'+(k+1))
     tail=Math.max(tail,Math.abs(hypot(x-u,y-v)-r.s.findBone('tail'+k).data.length))
    }
    for(const [j,n] of ['near_foot','far_foot'].entries()){
     const [x,y]=r.pt(n),delta=hypot(x-feet[j][0],y-feet[j][1])
     if(name==='hurt'&&!j)step=Math.max(step,delta)
     else foot=Math.max(foot,delta)
    }
    if(a===0||a===d){
     const matrices=()=>r.s.bones.flatMap(b=>[b.worldX,b.worldY,b.a,b.b,b.c,b.d])
     const before=matrices()
     r.pose(t)
     end=Math.max(end,...matrices().map((v,j)=>Math.abs(v-before[j])))
    }
   }
  }
  report[name]={tail,foot,end,step}
  console.log(name,report[name]);assert(Math.max(tail,foot,end)<.001)
 }
 fs.writeFileSync(root+'/check.json',JSON.stringify(report,null,2))
}
const orig=process.env.LORD_ORIGINAL||'.godot/game-build/motion-frames/power/'
async function render(name,first,last,stills=false){
 const {W,H,X,Y,s}=clips[name],power=name==='power',rigs=[actor(src),actor(dest)]
 const cv=C(W*2,H),g=cv.getContext('2d'),bg=C(W*2,H),b=bg.getContext('2d')

 const wc=C(W,H),wg=wc.getContext('2d')
 b.fillStyle='#101522';b.fillRect(0,0,W*2,H)
 for(const [j,r] of rigs.entries()){
  r.view=await renderer(r.path,r.s,C,loadImage,s,true,[W/s,H/s,X/s,Y/s])
  r.orbs=[]
  for(let i=-fps;i<last;i++){
   const a=(i-lead)/fps,t=zero+a
   r.pose(t,name,a)
   let [x,y]=r.pt('orb_anchor')
   y+=(32.53-1.29*sin(t*PI/2))/.205
   const f=1-Math.exp(-1/fps/.075)
   r.anchor=r.anchor?r.anchor.map((q,k)=>mix(q,k?y:x,f)):[x,y]
   if(i>=0)r.orbs.push(r.anchor)
  }
  const mid=W*(j+.5),grad=b.createRadialGradient(mid,H*.48,10,mid,H*.48,W*.75)
  grad.addColorStop(0,'#42465e');grad.addColorStop(1,'#171d2f')
  b.fillStyle=grad;b.fillRect(j*W+3,0,W-6,H)
  b.fillStyle='#101526aa';b.beginPath();b.ellipse(j*W+X-28,Y,240*s,12,0,0,2*PI);b.fill()
  b.textAlign='center';b.font='bold 22px Microsoft YaHei'
  b.fillStyle=j?'#f8d7a4':'#cad4ed'
  b.fillText('Lord   /   '+(j?'新版':'原版')+(power?'能力':'受击'),mid,36)
 }
 g.imageSmoothingQuality='high'
 for(let i=first;i<last;i++){
  if(stills&&!(power?[36,47,60,93,118]:[31,37,40,45,52]).includes(i))continue
  g.drawImage(bg,0,0)
  const a=(i-lead)/fps,t=zero+a
  for(const [j,r] of rigs.entries()){
   g.save();g.translate(j*W,0)
   if(!j&&power&&i>=lead&&i<lead+cfg.count){
    const frame=await loadImage(orig+(cfg.start+i-lead)+'.png')
    g.drawImage(frame,X-cfg.anchor[0]*2*s,Y-cfg.anchor[1]*2*s,frame.width*2*s,frame.height*2*s)
    g.restore();continue
   }
   r.pose(t,name,a)
   const xy=n=>{const [x,y]=r.pt(n);return [X+x*s,Y-y*s]}
   const [cx,cy]=xy('chest'),open=power?opening(a):0
   const fan=power?curve(a,.31,0,.72,1,.91,.98,1.02,.97,1.49,0):0
   const alpha=power?curve(a,.21,0,.37,1,1.27,1,1.57,0):0
   if(alpha>0){
    const arm=curve(a,.23,0,.64,1,.85,.97,1.06,.95,1.57,0)
    const settle=curve(a,.28,0,.54,-.42,.76,.33,1.03,0,1.46,.45,1.64,0)
    const delay=curve(a,.22,0,.48,.09,.71,0,1.05,0,1.32,-.07,1.54,0)
    wg.clearRect(0,0,W,H);wg.save();wg.translate(cx,cy);wg.scale(2*s,2*s)
    wing(wg,3,14,1,clamp(arm-delay),clamp(fan-delay),settle,1,fan)
    wing(wg,-30,12,-1,arm,fan,settle,1,fan)
    wg.restore();g.save();g.globalAlpha=alpha;g.drawImage(wc,0,0);g.restore()
   }
   g.drawImage(r.view.raster(),0,0)
   const detach=power?curve(a,.08,0,.38,1,1.20,1,1.68,0):0
   const [u,v]=r.orbs[i],x=mix(X+u*s,cx+242*s,detach)+48*s*sin(PI*detach),y=mix(Y-v*s,cy-(234+156*open)*s,detach)
   const size=168*s*(1+.08*fan)
   g.drawImage(orb(t,8,2),x-size,y-size,size*2,size*2)
   g.restore()
  }
  if(stills)fs.writeFileSync(root+'/'+name+i+'.png',cv.toBuffer('image/png'))
  else fs.writeFileSync(root+'/'+name+'/'+String(i).padStart(4,'0')+'.jpg',cv.toBuffer('image/jpeg',97))
 }
}
if(mode==='chunk')await render(process.argv[3],+process.argv[4],+process.argv[5])
else if(mode!=='page'){
 await build();verify()
 if(mode==='stills')for(const [name,{n}] of Object.entries(clips))await render(name,0,n,true)
}
if(mode==='video'){
 const frames=Array.from({length:cfg.count},(_,i)=>cfg.start+i)
 const missing=frames.filter(i=>!fs.existsSync(orig+i+'.png'))
 if(missing.length){
  const dir=root+'/original/'
  fs.mkdirSync(dir,{recursive:true})
  execFileSync(process.execPath,['tools/rig/'+cfg.renderer+'.mjs',...frames.map(String)],{stdio:'inherit',env:{...process.env,GPT_FRAME_DIR:dir}})
 }
 const workers=6
 for(const [name,{n}] of Object.entries(clips)){
  fs.mkdirSync(root+'/'+name,{recursive:true})
  await Promise.all(Array.from({length:workers},async (_,k)=>{
   const task=spawn(process.execPath,[fileURLToPath(import.meta.url),'chunk',name,Math.floor(k*n/workers),Math.floor((k+1)*n/workers)],{stdio:'inherit',env:{...process.env,LORD_ORIGINAL:missing.length?root+'/original/':orig}})
   assert.equal((await once(task,'close'))[0],0)
  }))
  execFileSync(ff,['-loglevel','error','-y','-framerate',String(fps),'-i',root+'/'+name+'/%04d.jpg','-frames:v',String(n),'-an','-c:v','libx264','-crf','15','-g','12','-pix_fmt','yuv420p','-movflags','+faststart',root+'/'+name+'.mp4'],{stdio:'inherit'})
 }
}
if(mode==='page'||mode==='video'){
 fs.copyFileSync(new URL('./lord-actions.html',import.meta.url),root+'/index.html')
 for(const name of Object.keys(clips))execFileSync(ff,['-loglevel','error','-y','-i',root+'/'+name+'.mp4','-filter_complex','fps=25,scale='+(name==='hurt'?814:988)+':-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle','-loop','0',root+'/'+name+'.gif'],{stdio:'inherit'})
}
