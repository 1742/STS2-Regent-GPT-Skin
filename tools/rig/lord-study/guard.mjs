// Lord v029 timing, animated over the selected Lord idle. Run from the project root.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {execFileSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
import * as S from '../../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js'
import {renderer} from '../raster.mjs'
import {motionDir} from '../paths.mjs'
import {paintGuardHand} from '../guard-hand-v030.mjs'
import {orb} from '../../vfx/orrery-orb.mjs'
const require=createRequire(import.meta.url)
const {createCanvas:C,loadImage,Path2D}=require('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const ff=require.resolve('../../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
const root='build/lord-guard-c1/',src='build/lord-skill-c1/export/regent-study',dest=root+'export/regent-study'
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),mode=process.argv[2]??'video'
const cfg=read(motionDir(false,'guard')+'config/clip.json'),{start,fps}=cfg
const N=150,W=860,H=940,s=.5,X=438,Y=886,dt=1/fps
const clamp=t=>Math.min(1,Math.max(0,t)),mix=(a,b,t)=>a+(b-a)*t
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)}
function curve(t,...k){
 for(let i=2;i<k.length;i+=2)if(t<k[i])return mix(k[i-1],k[i+1],smooth((t-k[i-2])/(k[i]-k[i-2])))
 return k.at(-1)
}
const turn=a=>curve(a,.06,0,.32,1,.65,1,1.09,0)
const reach=a=>curve(a,0,0,.10,-.12,.36,1,.45,.96,.64,.96,1.10,-.035,1.34,0)
const follow=a=>curve(a,.08,0,.33,-1,.55,.58,.75,.39,1.05,1,1.38,0)
const rounded=x=>+x.toFixed(6)
function build(){
 fs.mkdirSync(root+'export',{recursive:true})
 for(const ext of ['.png','.atlas'])fs.copyFileSync(src+ext,dest+ext)
 const rig=read(src+'.spine-json'),bones={},slots={},drawOrder=[]
 rig.animations.guard={bones,slots,drawOrder}
 // The forearm stays on top of the bodice. The upper sleeve sits behind
 // the ribs and under the low drape used by the wheel pose.
 const set=(slot,name,off=null)=>{
  slots[slot]={attachment:[{time:.10,name},{time:1.06,name:off}]}
 }
 set('far_upper','cast_far_upper','far_upper')
 set('bodice','open_bodice','bodice')
 set('cape','cape_lift','cape')
 set('cape_wrap','cape_wrap')
 drawOrder.push({time:.10,offsets:[{slot:'far_upper',offset:-1}]},{time:1.06,offsets:[]})
 const lift=t=>Math.max(0,reach(t))*11.4
 let palm=false
 slots.far_hand={attachment:[]}
 for(let i=0;i<=69;i++){
  const time=i/fps,r=reach(time),u=turn(time),h=follow(time)
  const key=(n,type,obj)=>((bones[n]??={})[type]??=[]).push({time,...obj})
  const rot=(n,v)=>key(n,'rotate',{value:rounded(v)})
  if(palm!==(u>.015)){
   palm=!palm
   slots.far_hand.attachment.push({time,name:palm?null:'far_hand'})
  }
  for(const [n,v] of Object.entries({spine:-1.6*r,chest:-.9*r,neck:1.4*r,head:2.1*r,lock:-3.5*r,
   near_upper:2*r,far_upper:30*r,far_elbow:-32*r+9*u,hair1:h,hair2:2*h,hair3:2*h,cape:h,left_panel:h,right_panel:h}))rot(n,v)
  // Transfer the cumulative bend of the four original tail links onto seven.
  for(let j=0;j<7;j++)rot('tail'+(j+1),[2,1,1,.75,.75,.5,.5][j]*h)
  const carry=.72*lift(time)+.2*lift(time-dt)+.08*lift(time-2*dt)
  const loose=.25*carry+.38*lift(time-2*dt)+.26*lift(time-4*dt)+.11*lift(time-6*dt)
  const raised=smooth((30*r-4)/39)
  key('cape_wrap','scale',{x:rounded(.68+.32*raised),y:rounded(.4+.6*raised)})
  rot('cape_pin',.27*carry);rot('cape_inner',.19*loose);rot('cape_crest',carry);rot('cape_hem',.9*loose)
 }
 fs.writeFileSync(dest+'.spine-json',JSON.stringify(rig))
}
function actor(){
 const atlas=new S.TextureAtlas(fs.readFileSync(dest+'.atlas','utf8'))
 const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(read(dest+'.spine-json'))
 const sk=new S.Skeleton(data),loop=data.findAnimation('idle_loop'),guard=data.findAnimation('guard')
 const pose=(i,phase=8,play=true)=>{
  sk.setToSetupPose()
  loop.apply(sk,-1,phase+i/fps,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn)
  const a=(i-start)/fps
  if(play&&a>=0&&a<=1.38)guard.apply(sk,-1,a+.000001,false,[],1,S.MixBlend.add,S.MixDirection.mixIn)
  sk.updateWorldTransform(S.Physics.update)
  return sk.findBone('far_hand')
 }
 return {sk,pose}
}
function verify(){
 const {sk,pose}=actor(),phases=[0,3.3,8,13,18,23.7]
 const point=b=>[b.worldX,b.worldY],dist=([x,y],[u,v])=>Math.hypot(x-u,y-v)
 let foot=0,tail=0,join=0,minCapeArea=Infinity
 for(const phase of phases){
  pose(0,phase)
  const feet=['near_foot','far_foot'].map(n=>sk.findBone(n)),rest=feet.map(point)
  for(let i=0;i<N;i++){
   pose(i,phase)
   feet.forEach((b,j)=>foot=Math.max(foot,dist(point(b),rest[j])))
   for(let k=1;k<=7;k++){
    const b=sk.findBone('tail'+k),tip=sk.findBone(k===7?'tail_tip':'tail'+(k+1))
    tail=Math.max(tail,Math.abs(dist(point(b),point(tip))-b.data.length))
   }
   assert.equal(!sk.findSlot('far_hand').getAttachment(),turn((i-start)/fps)>.015)
   if(sk.findSlot('cape_wrap').getAttachment())for(const name of ['cape','cape_wrap']){
    const slot=sk.findSlot(name),m=slot.getAttachment(),tri=m.triangles,p=new Float32Array(m.worldVerticesLength)
    m.computeWorldVertices(slot,0,p.length,p,0,2)
    for(let k=0;k<tri.length;k+=3){
     const a=2*tri[k],b=2*tri[k+1],c=2*tri[k+2]
     minCapeArea=Math.min(minCapeArea,((p[b]-p[a])*(p[c+1]-p[a+1])-(p[b+1]-p[a+1])*(p[c]-p[a]))/2)
    }
   }
   if(i===start||i===start+69){
    const before=sk.bones.map(point)
    pose(i,phase,false)
    sk.bones.forEach((b,j)=>join=Math.max(join,dist(point(b),before[j])))
   }
  }
 }
 const report={phases,foot,tail,join,minCapeArea}
 console.log(report)
 assert(Math.max(foot,tail,join)<.001&&minCapeArea>0&&Number.isFinite(minCapeArea))
 fs.writeFileSync(root+'check.json',JSON.stringify(report,null,2))
}
// The original instrument eases from the delayed resting palm to a fixed
// distance in front of the wrist. The eight axes align in staggered order.
function instrument(g,t,a,anchor,hand){
 const [px,py]=anchor,wx=X+s*hand.worldX,wy=Y-s*hand.worldY
 const forward=curve(a,.015,0,.30,1,.72,1,1.16,0),arc=Math.sin(Math.PI*forward)
 const x=mix(px,wx+91,forward)+19*arc
 const y=mix(py+1120/480*(-34+1.35*Math.sin(t*Math.PI/2)),wy-32,forward)-18*arc
 const radius=84*curve(a,.08,1,.39,1.78,.48,1.72,.69,1.72,1.15,1)
 const align=[0,3,6,2,5,7,1,4].map(k=>{const d=k*.012;return curve(a,.09+d,0,.31+d,1,.65+d,1,1.05+d,0)})
 const clock=mix(t,t-a+.40,curve(a,.14,0,.38,1,.66,1,1.14,0))
 g.drawImage(orb(clock,8,2,0,align),x-radius,y-radius,2*radius,2*radius)
 const u=turn(a)
 if(u>.015){
  g.save()
  g.transform(s*hand.a,-s*hand.c,-s*hand.b,s*hand.d,wx,wy)
  // Counter the forearm's final turn so the palm stands along the rim.
  g.rotate(.09*u)
  paintGuardHand(g,Path2D,u)
  g.restore()
 }
}
async function render(first,last,stills=false){
 const {sk,pose}=actor(),view=await renderer(dest,sk,C,loadImage,s,true,[W/s,H/s,X/s,Y/s])
 const cv=C(W*2,H),g=cv.getContext('2d'),bg=C(W*2,H),b=bg.getContext('2d')
 b.fillStyle='#101522';b.fillRect(0,0,W*2,H)
 for(let j=0;j<2;j++){
  const mid=W*(j+.5),grad=b.createRadialGradient(mid,H*.48,10,mid,H*.48,W*.75)
  grad.addColorStop(0,'#42465e');grad.addColorStop(1,'#171d2f')
  b.fillStyle=grad;b.fillRect(j*W+3,0,W-6,H)
  b.fillStyle='#101526aa';b.beginPath();b.ellipse(j*W+X-28,Y,240*s,12,0,0,2*Math.PI);b.fill()
  b.textAlign='center';b.font='bold 23px Microsoft YaHei'
  b.fillStyle=j?'#f8d7a4':'#cad4ed'
  b.fillText((j?'新版':'原版')+' Lord   /   翻掌立盾',mid,36)
 }
 for(let i=first;i<last;i++){
  if(stills&&![0,40,45,47,49,52,56,60,62,73,80,87,93,103,110].includes(i))continue
  g.drawImage(bg,0,0)
  const frame=await loadImage(root+'original/'+i+'.png')
  g.drawImage(frame,X-cfg.anchor[0],Y-786)
  const b0=pose(i-.09*fps),p=b0.localToWorld({x:60,y:38})
  const hand=pose(i)
  g.save();g.translate(W,0)
  g.drawImage(view.raster(),0,0)
  instrument(g,8+i/fps,(i-start)/fps,[X+s*p.x,Y-s*p.y],hand)
  g.restore()
  if(stills)fs.writeFileSync(root+'sample-'+i+'.png',cv.toBuffer('image/png'))
  else fs.writeFileSync(root+'frames/'+String(i).padStart(3,'0')+'.jpg',cv.toBuffer('image/jpeg',97))
 }
}
if(mode==='video'||mode==='stills'){
 fs.mkdirSync(root+'original',{recursive:true})
 if(mode==='video'||!fs.existsSync(root+'original/149.png'))execFileSync(process.execPath,['tools/rig/'+cfg.renderer+'.mjs'],{env:{...process.env,GPT_FRAME_DIR:root+'original/'},stdio:'inherit'})
}
if(mode==='chunk')await render(+process.argv[3],+process.argv[4])
else if(mode!=='page'){
 build();verify()
 if(mode==='stills')await render(0,N,true)
}
if(['video','render'].includes(mode)){
 fs.mkdirSync(root+'frames',{recursive:true})
 const workers=6
 await Promise.all(Array.from({length:workers},async(_,j)=>{
  const child=spawn(process.execPath,[fileURLToPath(import.meta.url),'chunk',N*j/workers,N*(j+1)/workers],{stdio:'inherit'})
  assert.equal((await once(child,'close'))[0],0)
 }))
}
if(['video','render','page'].includes(mode)){
 const stops=[[40,'起手'],[45,'收腕'],[49,'翻掌'],[56,'立掌'],[60,'立盾'],[80,'回掌'],[97,'收势']]
 const page={title:'翻掌立盾',clip:'guard',gesture:'翻掌',fps,last:N-1,origin:start,zero:'起手',
  arms:'[308,164,466,362]',cape:'[324,232,326,260]',
  cues:stops.map(([f,label])=>'<button data-frame="'+f+'">'+label+'　'+String(f).padStart(3,'0')+'</button>').join('')}
 const html=fs.readFileSync(new URL('./attack.html',import.meta.url),'utf8')
 fs.writeFileSync(root+'index.html',html.replace(/{{(\w+)}}/g,(_,key)=>page[key])
  .replace('</small>','　<a style="color:#f5d598" href="game.mp4">游戏节奏</a>　<a style="color:#f5d598" href="detail.mp4">翻掌半速</a></small>'))
 const encode=(name,rate,filter=[],path='frames',count=N)=>execFileSync(ff,['-loglevel','error','-y',
  '-framerate',String(rate),'-i',root+path+'/%03d.jpg','-frames:v',String(count),...filter,
  '-an','-c:v','libx264','-g','10','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',root+name+'.mp4'],{stdio:'inherit'})
 encode('guard',fps)
 encode('detail',fps/2,['-filter_complex','split[l][r];[l]crop=466:362:308:164[left];[r]crop=466:362:1168:164[right];[left][right]hstack'])
 // Motions.Step compresses the first .40 s into GuardPeak (.16 s).
 const peak=Math.round(.16*fps),lock=Math.round(.40*fps),length=N-lock+peak
 fs.mkdirSync(root+'game',{recursive:true})
 const filename=i=>String(i).padStart(3,'0')+'.jpg'
 for(let i=0;i<length;i++){
  const j=i<start?i:i<start+peak?start+Math.floor((i-start)*lock/peak):i+lock-peak
  fs.copyFileSync(root+'frames/'+filename(j),root+'game/'+filename(i))
 }
 encode('game',fps,[],'game',length)
 execFileSync(ff,['-loglevel','error','-y','-i',root+'guard.mp4','-filter_complex','fps=25,scale=860:470:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle','-loop','0',root+'guard.gif'],{stdio:'inherit'})
}
