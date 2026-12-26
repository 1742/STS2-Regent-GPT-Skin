// Lord v033 timing, animated over the selected Lord idle. Run from the project root.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {execFileSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
import * as S from '../../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js'
import {renderer} from '../raster.mjs'
import {motionDir} from '../paths.mjs'
import {orb} from '../../vfx/orrery-orb.mjs'
const require=createRequire(import.meta.url)
const {createCanvas:C,loadImage,Path2D}=require('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const ff=require.resolve('../../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
const root='build/lord-command-c1/',src='build/lord-guard-c1/export/regent-study',dest=root+'export/regent-study'
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),mode=process.argv[2]??'video'
const cfg=read(motionDir(false,'command')+'config/clip.json'),{start,fps}=cfg
const N=150,W=860,H=940,s=.5,X=438,Y=886
const clamp=t=>Math.min(1,Math.max(0,t)),mix=(a,b,t)=>a+(b-a)*t
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)}
function curve(t,...k){
 for(let i=2;i<k.length;i+=2)if(t<k[i])return mix(k[i-1],k[i+1],smooth((t-k[i-2])/(k[i]-k[i-2])))
 return k.at(-1)
}
const release=start+24
const handAt=i=>i<start+12||i>=start+39?null:i<release?'pinch':'release'
const twist=a=>curve(a,.19,0,.35,.17,.46,.21,.51,-.15,.62,-.06,.84,0)
const round=x=>+x.toFixed(6)
async function build(){
 fs.mkdirSync(root+'export',{recursive:true})
 const rig=read(src+'.spine-json'),bones={},slots={}
 const base=await loadImage(src+'.png')
 const sheet=C(base.width,base.height+384),g=sheet.getContext('2d')
 g.drawImage(base,0,0)
 let atlas=fs.readFileSync(src+'.atlas','utf8').trimEnd().replace('size:'+base.width+','+base.height,'size:'+sheet.width+','+sheet.height)
 // Bind the two authored v007 contours to the forearm's palm socket.
 // The original canvas mirrors X then turns 90 degrees into wrist space.
 let x=8
 for(const [name,ox,oy] of [['pinch',116,333],['release',54,284]]){
  const image=await loadImage('assets/character/shared/command/v007/parts/'+name+'.png')
  const {width:w,height:h}=image,y=base.height+8
  assert(x+w<sheet.width&&y+h<sheet.height)
  g.drawImage(image,x,y)
  atlas+='\n'+name+'\nbounds:'+ [x,y,w,h].join(',')
  const vertices=[[0,0],[w,0],[w,h],[0,h]].flatMap(([u,v])=>[(oy-v)*.448,(u-ox)*.448])
  rig.skins[0].attachments.palm[name]={type:'mesh',width:w,height:h,vertices,
   uvs:[0,0,1,0,1,1,0,1],triangles:[0,1,2,0,2,3],hull:4}
  x+=w+12
 }
 fs.writeFileSync(dest+'.png',sheet.toBuffer('image/png'))
 fs.writeFileSync(dest+'.atlas',atlas+'\n')
 rig.animations.command={bones,slots}
 for(const name of ['near_upper','near_sleeve','near_cuff','bodice','lock']){
  slots[name]={attachment:[{time:.06,name:'open_'+name},{time:1.02,name}]}
 }
 slots.near_hand={attachment:[{time:.24,name:null},{time:.78,name:'near_hand'}]}
 slots.palm={attachment:[{time:.24,name:'pinch'},{time:.48,name:'release'},{time:.78,name:null}]}
 const palm=rig.bones.find(b=>b.name==='palm'),axis=palm.rotation*Math.PI/180
 for(let i=0;i<=cfg.count-1;i++){
  const time=i/fps
  const lift=curve(time,0,0,.34,1,.46,.98,.51,1.06,.61,1,1.04,0)
  const follow=curve(time,.05,0,.42,1,.63,.7,1.12,0)
  const upper=curve(time,0,0,.26,-31,.42,-25,.52,-29,.62,-28,1.03,0)
  const elbow=curve(time,.035,0,.35,-123,.46,-126,.51,-118,.62,-119,1.04,0)
  const key=(n,type,obj)=>((bones[n]??={})[type]??=[]).push({time,...obj})
  const rot=(n,v)=>key(n,'rotate',{value:round(v)})
  for(const [name,value] of Object.entries({near_upper:upper,near_elbow:elbow,near_hand:-9*lift,
   chest:.8*lift,head:4*lift,neck:.6*lift,lock:-2*follow,cape:1.8*follow,hair1:follow,hair2:follow,
   palm:-twist(time)*180/Math.PI}))rot(name,value)
  // The power palm sits 22 units past the wrist. Snap uses 16.
  const offset=-6*curve(time,0,0,.2,1,.8,1,1,0)
  key('palm','translate',{x:round(offset*Math.cos(axis)),y:round(offset*Math.sin(axis))})
  for(let j=0;j<7;j++)rot('tail'+(j+1),[0,-.7,-.7,-.75,-.75,0,0][j]*follow)
 }
 fs.writeFileSync(dest+'.spine-json',JSON.stringify(rig))
}
function actor(){
 const atlas=new S.TextureAtlas(fs.readFileSync(dest+'.atlas','utf8'))
 const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(read(dest+'.spine-json'))
 const sk=new S.Skeleton(data),loop=data.findAnimation('idle_loop'),command=data.findAnimation('command')
 const pose=(i,phase=8,play=true)=>{
  sk.setToSetupPose()
  loop.apply(sk,-1,phase+i/fps,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn)
  const a=(i-start)/fps
  if(play&&a>=0&&a<cfg.count/fps)command.apply(sk,-1,a+.000001,false,[],1,S.MixBlend.add,S.MixDirection.mixIn)
  sk.updateWorldTransform(S.Physics.update)
  return sk.findBone('far_hand')
 }
 return {sk,pose}
}
function verify(){
 const {sk,pose}=actor(),phases=[0,3.3,8,13,18,23.7]
 const point=b=>[b.worldX,b.worldY],dist=([x,y],[u,v])=>Math.hypot(x-u,y-v)
 let foot=0,tail=0,join=0,wrist=0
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
   const palm=sk.findSlot('palm').getAttachment()
   assert.equal(palm?.name??null,handAt(i))
   assert.equal(!!sk.findSlot('near_hand').getAttachment(),!palm)
   if(palm)wrist=Math.max(wrist,Math.abs(dist(point(sk.findBone('palm')),point(sk.findBone('near_hand')))-16))
   if(i===start||i===start+cfg.count-1){
    const before=sk.bones.map(point)
    pose(i,phase,false)
    sk.bones.forEach((b,j)=>join=Math.max(join,dist(point(b),before[j])))
   }
  }
 }
 const report={phases,foot,tail,join,wrist,start,release}
 console.log(report)
 assert(Math.max(foot,tail,join,wrist)<.001)
 fs.writeFileSync(root+'check.json',JSON.stringify(report,null,2))
}
function shine(g,x,y,k,size){
 if(k<=0)return
 g.save();g.translate(x,y);g.scale(size,size);g.globalAlpha=k
 const glow=g.createRadialGradient(0,0,0,0,0,42)
 glow.addColorStop(0,'#fff7cd');glow.addColorStop(1,'#ffbd5400')
 g.fillStyle=glow;g.fillRect(-43,-43,86,86)
 g.fillStyle='#fffbe6';g.fill(new Path2D('M0 -28 L4 -4 L19 0 L4 4 L0 28 L-4 4 L-19 0 L-4 -4 Z'))
 g.restore()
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
  b.fillText((j?'新版':'原版')+' Lord   /   响指号令',mid,36)
 }
 for(let i=first;i<last;i++){
  if(stills&&![0,33,38,41,42,47,53,54,57,64,68,69,75,83,86].includes(i))continue
  g.drawImage(bg,0,0)
  const frame=await loadImage(root+'original/'+i+'.png')
  g.drawImage(frame,X-cfg.anchor[0],Y-786)
  const b0=pose(i-.09*fps),p=b0.localToWorld({x:60,y:38})
  const a=(i-start)/fps,t=8+i/fps
  const x=X+s*p.x,y=Y-s*p.y+1120/480*(-34+1.35*Math.sin(t*Math.PI/2))
  pose(i)
  g.save();g.translate(W,0)
  g.drawImage(view.raster(),0,0)
  g.drawImage(orb(t,8,2),x-84,y-84,168,168)
  if(i>=release&&i<release+6){
   pose(release-1)
   const snap=sk.findBone('near_hand')
   shine(g,X+s*snap.worldX+18,Y-s*snap.worldY-55,curve(a,.48,1,.52,.62,.60,0),.44)
  }
  shine(g,x,y,curve(a,.46,0,.50,1,.58,.42,.76,0),1.24)
  g.restore()
  if(stills)fs.writeFileSync(root+'sample-'+i+'.png',cv.toBuffer('image/png'))
  else fs.writeFileSync(root+'frames/'+String(i).padStart(3,'0')+'.jpg',cv.toBuffer('image/jpeg',97))
 }
}
if(mode==='video'||mode==='stills'){
 fs.mkdirSync(root+'original',{recursive:true})
 if(mode==='video'||!fs.existsSync(root+'original/149.png'))execFileSync(process.execPath,['tools/rig/minions.mjs','snap'],{env:{...process.env,GPT_FRAME_DIR:root+'original/'},stdio:'inherit'})
}
if(mode==='chunk')await render(+process.argv[3],+process.argv[4])
else if(mode!=='page'){
 await build();verify()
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
 const stops=[[30,'起手'],[42,'捏指'],[53,'蓄势'],[54,'响指'],[57,'回弹'],[69,'松指'],[86,'收势']]
 const page={title:'响指号令',clip:'command',gesture:'响指',fps,last:N-1,origin:start,zero:'起手',
  arms:'[118,146,552,440]',cape:'[102,200,310,304]',
  cues:stops.map(([f,label])=>'<button data-frame="'+f+'">'+label+'　'+String(f).padStart(3,'0')+'</button>').join('')}
 const html=fs.readFileSync(new URL('./attack.html',import.meta.url),'utf8')
 fs.writeFileSync(root+'index.html',html.replace(/{{(\w+)}}/g,(_,key)=>page[key])
  .replace('>披肩</button>','>响指与袖口</button>').replace('</small>','　<a style="color:#f5d598" href="detail.mp4">响指半速</a></small>'))
 const encode=(name,rate,filter=[],path='frames',count=N)=>execFileSync(ff,['-loglevel','error','-y',
  '-framerate',String(rate),'-i',root+path+'/%03d.jpg','-frames:v',String(count),...filter,
  '-an','-c:v','libx264','-g','10','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',root+name+'.mp4'],{stdio:'inherit'})
 encode('command',fps)
 encode('detail',fps/2,['-filter_complex','split[l][r];[l]crop=552:440:118:146[left];[r]crop=552:440:978:146[right];[left][right]hstack'])
 execFileSync(ff,['-loglevel','error','-y','-i',root+'command.mp4','-filter_complex','fps=25,scale=860:470:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle','-loop','0',root+'command.gif'],{stdio:'inherit'})
}
