// Run after the Lord sweep study. The production rig and its exports are read-only.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import * as S from '../../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js'
import {renderer} from '../raster.mjs'
import {motionDir} from '../paths.mjs'
import {renderDeath} from '../death-v026.mjs'
import {orb} from '../../vfx/orrery-orb.mjs'
const require=createRequire(import.meta.url)
const {createCanvas:C,loadImage}=require('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const ff=require.resolve('../../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
const root='build/lord-death-c1/',src='build/lord-sweep-c1/export/regent-study',dest=root+'export/regent-study'
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),mode=process.argv[2]??'video'
const ref=motionDir(false,'death'),cfg=read(ref+'config/clip.json'),{start,fps,anchor:[X,ground]}=cfg
const N=start+cfg.count,W=800,H=1040,tau=Math.PI*2
const clamp=t=>Math.min(1,Math.max(0,t)),mix=(a,b,t)=>a+(b-a)*t
function e(a,b,t){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
const round=x=>+x.toFixed(6)
function load(path){
 const atlas=new S.TextureAtlas(fs.readFileSync(path+'.atlas','utf8'))
 const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(read(path+'.spine-json'))
 return new S.Skeleton(data)
}
const apply=(sk,clip,t,add=false)=>sk.data.findAnimation(clip).apply(sk,-1,t,!add,[],1,add?S.MixBlend.add:S.MixBlend.replace,S.MixDirection.mixIn)
// The rectangular v023 boot cut carries both train colours along its sides.
// Trace the cuff and shaft in atlas pixels, keeping the original toe and heel.
function rightBoot(rig,slots){
 const skin=rig.skins[0].attachments,foot=rig.bones.findIndex(b=>b.name==='near_foot')
 const {width,height}=skin.near_boot.near_boot
 const m=skin.near_boot.death_boot={type:'mesh',path:'near_boot',width,height,vertices:[],uvs:[],triangles:[]}
 slots.near_boot={attachment:[{time:0,name:'death_boot'}]}
 const rows=[
  [[13,17],[23,13],[39,14],[57,13],[66,19]],
  [[14,28],[23,28],[39,28],[57,28],[65,28]],
  [[16,43],[24,43],[40,43],[56,43],[62,43]],
  [[18,61],[25,61],[40,61],[54,61],[59,61]],
  [[19,75],[26,75],[40,75],[52,75],[56,75]],
  [[18,86],[26,86],[40,86],[52,86],[57,86]],
  [[0,94],[25,94],[40,94],[55,94],[width,94]],
  [[0,110],[25,110],[40,110],[55,110],[width,110]],
  [[0,height],[25,height],[40,height],[55,height],[width,height]]
 ]
 for(const [i,row] of rows.entries())for(const [j,[u,v]] of row.entries()){
  const k=m.uvs.length/2,n=row.length
  m.uvs.push(u/width,v/height)
  m.vertices.push(1,foot,u-39,34-v,1)
  if(i&&j)m.triangles.push(k-n-1,k-n,k,k-n-1,k,k-1)
 }
}
// Follow the raised knee with the ivory fold, leaving the belt and the
// trailing strip free. Preserve the underlying idle and wind weights.
function kneeFold(rig,slots){
 const skin=rig.skins[0].attachments.left_panel,base=skin.left_panel
 const m=skin.death_fold={...base,path:'left_panel',vertices:[]}
 const drivers=new Map()
 slots.left_panel={attachment:[{time:0,name:'death_fold'}]}
 for(let i=0,k=0;i<base.vertices.length;k+=2){
  const u=base.uvs[k]*base.width,v=base.uvs[k+1]*base.height
  const lift=e(45,201,u)*e(130,500,v)*(1-e(595,720,v))
  const weights=[]
  for(let n=base.vertices[i++];n>0;n--,i+=4){
   const [bone,x,y,w]=base.vertices.slice(i,i+4)
   if(lift<1)weights.push(bone,x,y,w*(1-lift))
   if(lift>0){
    if(!drivers.has(bone)){
     const parent=rig.bones[bone].name
     drivers.set(bone,rig.bones.length)
     rig.bones.push({name:'knee_fold_'+parent,parent})
    }
    weights.push(drivers.get(bone),x,y,w*lift)
   }
  }
  m.vertices.push(weights.length/4,...weights)
 }
 return Array.from(drivers.values(),id=>rig.bones[id].name)
}
function releaseJoints(rig,slots){
 const skin=rig.skins[0].attachments
 const id=name=>rig.bones.findIndex(b=>b.name===name)
 for(const joint of ['far_foot','far_hand'])
  rig.bones.push({name:'release_'+joint,parent:joint})
 rig.bones.push({name:'lining_free',parent:'release_far_foot'})
 rightBoot(rig,slots)
 for(const name of ['far_leg','lining','far_hand']){
  const path='death_'+name,part=skin[name][path]={...skin[name][name],path:name,vertices:[]}
  slots[name]={attachment:[{time:0,name:path}]}
  const v=skin[name][name].vertices
  for(let i=0;i<v.length;){
   const links=[]
   for(let n=v[i++];n>0;n--,i+=4){
    const [j,x,y,w]=v.slice(i,i+4),joint=rig.bones[j].name
    const release=id('release_'+joint)
    if(release<0){links.push(j,x,y,w);continue}
    // Keep the point of the wrist inside the cuff. Only the palm and
    // fingers take the full angle. Let the shin follow ankle position.
    // Above the boot lip keep the lateral offset constant, so the
    // turning foot does not bend the middle of the calf.
    const k=name==='far_hand' ? .72*(1-e(-5,44,x)) :
     1-Math.min(1,19/Math.max(1,y))
    if(name==='lining'){
     // Keep the boot trim pinned without twisting the embroidered oval.
     const pin=1-e(24,77,Math.hypot(x,y-5))
     if(pin>0)links.push(release,x,y,w*pin)
     if(pin<1)links.push(id('lining_free'),x,y,w*(1-pin))
    }else{
     if(k>0)links.push(release,x,y,w*k)
     if(k<1)links.push(j,x,y,w*(1-k))
    }
   }
   part.vertices.push(links.length/4,...links)
  }
 }
}
function build(){
 fs.mkdirSync(root+'export',{recursive:true})
 for(const ext of ['.atlas','.png'])fs.copyFileSync(src+ext,dest+ext)
 const rig=read(src+'.spine-json'),bones={},v027=ref+'export/regent-study'
 const old=load(v027),rest=load(v027),death=read(v027+'.spine-json').animations.death
 const slots=structuredClone(death.slots)
 releaseJoints(rig,slots)
 const folds=kneeFold(rig,slots)
 for(const n of ['near_upper','near_sleeve','near_cuff','bodice','lock','far_upper'])
  slots[n]={attachment:[{time:.5,name:'open_'+n}]}
 rig.animations.death={bones,slots}
 // Strip the old 8 s idle sample out of v027. Its upper-body reaction and
 // wrist keys can now be applied on top of any phase of the new idle.
 const skip=/^(tail\d|near_leg|far_leg|near_foot|far_foot|left_panel|left_tip|right_panel|right_tip|fringe|skirt|upper_skirt|hem)$/
 for(let i=0;i<=153;i++){
  const time=i/fps
  old.setToSetupPose();rest.setToSetupPose()
  apply(old,'death',Math.fround(time),true);apply(rest,'idle_loop',8+time)
  const key=(n,type,obj)=>((bones[n]??={})[type]??=[]).push({time,...obj})
  const turn=(n,value)=>key(n,'rotate',{value:round(value)})
  const move=(n,x,y)=>key(n,'translate',{x:round(x),y:round(y)})
  for(const name of Object.keys(death.bones)){
   if(skip.test(name))continue
   const a=old.findBone(name),b=rest.findBone(name)
   turn(name,a.rotation-b.rotation);move(name,a.x-b.x,a.y-b.y)
  }
  const rise=e(.26,2.02,time),loose=e(.74,2.31,time),wind=e(.64,2.4,time)
  const sway=Math.sin((time-1.4)*2.6)*wind
  // The old knees pivoted about the root. Separate displacement at the
  // new knee and ankle keeps the boot angle independent of the thigh.
  const left=old.findBone('far_foot').rotation-rest.findBone('far_foot').rotation+2*rise
  turn('far_foot',left);turn('release_far_foot',-left)
  move('far_leg',4*rise,-6*loose);move('far_foot',9*rise,-4*loose)
  // Lift from the hip and let the knee flex as the body rises. The boot
  // inherits the shin transform throughout, including the slow settling arc.
  const thigh=6.5*e(.32,1.54,time)-2.6*e(1.54,2.61,time)
  const shin=-14*e(.43,1.71,time)+5.5*e(1.71,2.82,time)
  turn('near_thigh',thigh)
  turn('near_leg',shin-thigh)
  const pressure=e(.41,1.62,time)-.48*e(1.62,2.72,time)
  for(const joint of folds)move(joint,12*pressure,26*pressure)
  turn('release_far_hand',rest.findBone('far_hand').rotation-old.findBone('far_hand').rotation)
  for(const [n,delay,dx,dy] of [['rear_folds',.18,-20,17],['front_folds',.12,25,12],['hem',.23,-6,9]]){
   const lag=e(.26,2.02,time-delay)-rise
   move(n,dx*wind+4*sway,135*lag+dy*wind+5*sway)
   if(n==='front_folds')move('lining_free',dx*wind+4*sway-13*rise,135*lag+dy*wind+5*sway+10*loose)
  }
  // Spread the four bends over the seven constant-length tail segments.
  const angles=[1,2,3,4].map(k=>old.findBone('tail'+k).rotation-rest.findBone('tail'+k).rotation)
  const [a,b,c,d]=angles
  ;[a,b*.4,b*.6,c*.5,c*.5,d*.6,d*.4].forEach((v,k)=>turn('tail'+(k+1),v))
 }
 for(const [name,track] of Object.entries(bones)){
  if(track.rotate?.every(k=>!k.value))delete track.rotate
  if(track.translate?.every(k=>!k.x&&!k.y))delete track.translate
  if(!Object.keys(track).length)delete bones[name]
 }
 fs.writeFileSync(dest+'.spine-json',JSON.stringify(rig))
}
function actor(){
 const sk=load(dest),bone=n=>sk.findBone(n)
 function pose(t,phase=8,play=true){
  sk.setToSetupPose()
  apply(sk,'idle_loop',phase+t)
  if(play&&t>=0)apply(sk,'death',Math.fround(t),true)
  sk.updateWorldTransform(S.Physics.update)
 }
 function anchor(t){
  pose(Math.min(t-.09,.42))
  const b=bone('orb_anchor'),r=e(.26,.79,t)
  return [mix(X+b.worldX/2,619-32*e(.48,2.78,t),r),
   mix(974-b.worldY/2-79+3.15*Math.sin((8+t)*tau/4),362-121*e(.4,2.63,t)-18*e(2.63,4,t),r)]
 }
 return {sk,bone,pose,anchor}
}
function check(){
 const {sk,bone,pose}=actor(),phases=[0,3.3,8,13,18,23.7]
 const point=b=>[b.worldX,b.worldY],dist=([x,y],[u,v])=>Math.hypot(x-u,y-v)
 let tail=0,join=0,scale=0,arm=0,minBootArea=1,maxBootArea=1,ankleTwist=0
 const boot=sk.findSlot('near_boot')
 for(const phase of phases){
  pose(0,phase,false)
  const atRest=sk.bones.map(point)
  for(let i=0;i<N;i++){
   pose((i-start)/fps,phase)
   if(i===start)sk.bones.forEach((b,j)=>join=Math.max(join,dist(point(b),atRest[j])))
   if(i>=45)assert.equal(sk.findSlot('lids').getAttachment()?.name,'closed')
   if(i>=start){
    const calf=bone('near_leg'),foot=bone('near_foot')
    ankleTwist=Math.max(ankleTwist,Math.abs(foot.rotation),Math.hypot(foot.a-calf.a,foot.c-calf.c))
    const mesh=boot.getAttachment()
    assert.equal(mesh.name,'death_boot')
    const v=new Float32Array(mesh.worldVerticesLength)
    mesh.computeWorldVertices(boot,0,v.length,v,0,2)
    // A fold-over at the ankle would expose the lining as the foot drops.
    for(let k=0;k<mesh.triangles.length;k+=3){
     const a=2*mesh.triangles[k],b=2*mesh.triangles[k+1],c=2*mesh.triangles[k+2]
     const det=p=>(p[b]-p[a])*(p[c+1]-p[a+1])-(p[c]-p[a])*(p[b+1]-p[a+1])
     const ratio=-det(v)/(det(mesh.regionUVs)*mesh.region.width*mesh.region.height)
     minBootArea=Math.min(minBootArea,ratio);maxBootArea=Math.max(maxBootArea,ratio)
    }
   }
   for(const name of ['root','head','chest','near_hand','far_hand','near_foot','far_foot']){
    const b=bone(name)
    scale=Math.max(scale,Math.abs(Math.hypot(b.a,b.c)-1),Math.abs(Math.hypot(b.b,b.d)-1))
    if(name.endsWith('_hand'))arm=Math.max(arm,Math.abs(dist(point(b),point(b.parent))-Math.hypot(b.data.x,b.data.y)))
   }
   for(let k=1;k<=7;k++){
    const b=bone('tail'+k),tip=bone(k===7?'tail_tip':'tail'+(k+1))
    tail=Math.max(tail,Math.abs(dist(point(b),point(tip))-b.data.length))
   }
  }
 }
 const report={phases,tail,join,scale,arm,ankleTwist,minBootArea,maxBootArea,start,fps,N}
 console.log(report)
 assert(ankleTwist<.001&&minBootArea>.999&&maxBootArea<1.001)
 assert(Math.max(tail,join,scale,arm)<.001)
 fs.writeFileSync(root+'check.json',JSON.stringify(report,null,2))
}
async function render(stills){
 const {sk,pose,anchor}=actor(),view=await renderer(dest,sk,C,loadImage,.5,true,[1600,2080,X*2,1948])
 const figure=t=>{pose(t);return view.raster()}
 const cv=C(1720,1100),g=cv.getContext('2d'),bg=C(1720,1100),b=bg.getContext('2d')
 b.fillStyle='#101522';b.fillRect(0,0,1720,1100)
 for(let j=0;j<2;j++){
  const mid=860*(j+.5),grad=b.createRadialGradient(mid,510,10,mid,510,730)
  grad.addColorStop(0,'#42465e');grad.addColorStop(1,'#171d2f')
  b.fillStyle=grad;b.fillRect(j*860+3,0,854,1100)
  b.textAlign='center';b.font='bold 25px Microsoft YaHei'
  b.fillStyle=j?'#f8d7a4':'#cad4ed'
  b.fillText((j?'新版':'原版')+' Lord   /   死亡',mid,40)
 }
 fs.mkdirSync(root+'frames',{recursive:true})
 const samples=[0,18,21,32,33,45,56,68,83,102,115,128,143,158]
 const ids=stills?samples:Array.from({length:N},(_,i)=>i)
 const original=[]
 for(const i of ids)original[i]=await loadImage(root+'original/f'+i+'.png')
 function pair(i,frame){
  if(!original[i])return
  const t=(i-start)/fps,rise=e(.26,2.02,t)
  g.drawImage(bg,0,0)
  for(let j=0;j<2;j++){
   g.save();g.translate(30+j*860,50)
   g.globalAlpha=(1-.52*rise)*(1-e(2.98,3.92,t));g.fillStyle='#101526aa';g.beginPath()
   g.ellipse(413-8*rise,ground,110-32*rise,10-3*rise,0,0,tau);g.fill();g.globalAlpha=1
   g.drawImage(j?frame:original[i],0,0);g.restore()
  }
  if(stills)fs.writeFileSync(root+'sample-'+i+'.png',cv.toBuffer('image/png'))
  else fs.writeFileSync(root+'frames/'+String(i).padStart(3,'0')+'.jpg',cv.toBuffer('image/jpeg',97))
  original[i]=null
 }
 if(mode==='pose'){
  for(const i of ids)pair(i,figure((i-start)/fps))
 }else renderDeath({C,W,H,ground,anchor,figure,orb,e,clamp,mix,tau},pair,true)
}
if(mode==='video'||!fs.existsSync(root+'original/f179.png')&&['stills','render'].includes(mode))
 execFileSync(process.execPath,['tools/rig/death-v026.mjs','--v027'],{env:{...process.env,GPT_FRAME_DIR:root+'original/'},stdio:'inherit'})
if(mode!=='page'){
 build();check()
 if(mode!=='check')await render(mode==='stills'||mode==='pose')
}
if(['video','render','page'].includes(mode)){
 const stops=[[18,'受击'],[26,'离地'],[42,'星仪脱手'],[45,'闭眼'],[60,'垂臂'],[69,'屈膝'],[83,'悬浮'],[108,'消散'],[128,'星核'],[143,'余光']]
 const page={title:'死亡',clip:'death',gesture:'垂臂',fps,last:N-1,origin:start,zero:'受击',
  arms:'[184,144,548,616]',cape:'[280,268,406,378]',
  cues:stops.map(([f,label])=>'<button data-frame="'+f+'">'+label+'　'+String(f).padStart(3,'0')+'</button>').join('')}
 const html=fs.readFileSync(new URL('./attack.html',import.meta.url),'utf8')
 fs.writeFileSync(root+'index.html',html.replace(/{{(\w+)}}/g,(_,key)=>page[key])
  .replace('182vh - 392px','156vh - 345px').replaceAll('940','1100')
  .replace('<button id="guide"','<button id="boot">右靴</button><button id="guide"')
  .replace('const crops={','const crops={boot:[182,702,362,362],')
  .replace('[114,298,418,373]','[116,238,440,518]').replace('[125,418,530,504]','[113,464,544,588]')
  .replace('[230,390,887]','[254,438,1022]').replace('>披肩</button>','>披肩与手腕</button>')
  .replace('</small>','　<a style="color:#f5d598" href="detail.mp4">垂臂半速</a></small>'))
 const encode=(name,rate,count,filter=[])=>execFileSync(ff,['-loglevel','error','-y',
  '-framerate',String(rate),'-i',root+'frames/%03d.jpg','-frames:v',String(count),...filter,
  '-an','-c:v','libx264','-g','10','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',root+name+'.mp4'],{stdio:'inherit'})
 encode('death',fps,N)
 encode('detail',fps/2,108,['-filter_complex','split[l][r];[l]crop=548:616:184:144[left];[r]crop=548:616:1044:144[right];[left][right]hstack'])
 execFileSync(ff,['-loglevel','error','-y','-i',root+'death.mp4','-filter_complex','fps=15,scale=860:550:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle','-loop','0',root+'death.gif'],{stdio:'inherit'})
}
