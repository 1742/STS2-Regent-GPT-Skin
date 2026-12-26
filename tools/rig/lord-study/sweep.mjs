// Lord v039 timing, animated over the selected Lord idle. Run from the project root.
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
const root='build/lord-sweep-c1/',src='build/lord-dispatch-c1/export/regent-study',dest=root+'export/regent-study'
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),mode=process.argv[2]??'video'
const cfg=read(motionDir(false,'sweep')+'config/clip.json'),{start,fps}=cfg
const N=100,W=860,H=940,s=.5,X=438,Y=886
const clamp=t=>Math.min(1,Math.max(0,t)),mix=(a,b,t)=>a+(b-a)*t
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)}
function curve(t,...k){
 for(let i=2;i<k.length;i+=2)if(t<k[i])return mix(k[i-1],k[i+1],smooth((t-k[i-2])/(k[i]-k[i-2])))
 return k.at(-1)
}
const round=x=>+x.toFixed(6)
// v039 starts the hand opening two frames before the torso moves.
const depthAt=a=>curve(a,.01,1,.065,.79,.12,1,.15,1,.215,.44,.275,1)
const opened=a=>curve(a,-.06,0,0,1,.73,1,.84,0)
const poseTime=i=>(i-30)/fps
function handAt(i){
 const k=opened(poseTime(i))
 if(k===0)return null
 return k===1?'straight':'straight_'+i
}
const drawHand=(g,k)=>{
 const skin='#ffdbd1',shade='#e5ada8',light='#ffe6db';
 function shape(color,rest,flat){
  const nums=flat.match(/-?[\d.]+/g).map(Number);let i=0;
  const path=rest.replace(/-?[\d.]+/g,n=>+n+(nums[i++]-n)*k);
  assert.equal(i,nums.length);g.fillStyle=color;g.fill(new Path2D(path));
 }
 shape(skin,'M5 -14 L49 -20 Q63 -21 74 -17 L99 -6 L117 -25 Q124 -29 121 -20 L123 -22 Q130 -25 126 -17 L122 -12 Q126 -13 122 -7 L111 6 Q107 13 101 14 L62 24 Q45 21 24 15 L5 14 Z',
  'M5 -14 L49 -20 Q63 -21 74 -18 L103 -15 L132 -12 Q141 -10 133 -5 L138 -5 Q145 -1 137 2 L128 3 Q135 7 125 10 L111 12 Q117 16 108 17 L65 21 Q45 21 24 15 L5 14 Z');
 shape(shade,'M5 11 Q38 14 63 18 L92 14 L119 -12 L104 11 Q94 21 60 24 L5 14 Z',
  'M5 10 Q38 13 63 16 L95 15 L124 9 L113 14 Q80 24 60 20 L5 14 Z');
 shape(shade,'M76 3 L98 -1 L121 -23 L100 4 Z','M75 -4 L104 -5 L134 -4 L104 -2 Z');
 shape(shade,'M71 10 L99 6 L116 -10 L100 9 Z','M73 6 L103 4 L128 3 L102 7 Z');
 shape(skin,'M22 -10 Q39 -28 61 -26 L95 -26 Q103 -26 99 -20 L68 -14 L55 -5 Z',
  'M22 -10 Q42 -27 59 -29 L90 -24 Q99 -19 91 -18 L66 -18 L53 -6 Z');
 shape(shade,'M50 -6 Q58 -18 97 -21 L70 -13 Z','M46 -10 Q61 -19 92 -16 L66 -15 Z');
 shape(light,'M16 -10 L49 -19 L74 -17 L53 -14 Z','M16 -10 L49 -19 L76 -15 L53 -14 Z');

}

// Keep the v039 contours for the two settling transitions. The straight
// hand is one attachment throughout the crossing and outward sweep.
async function addParts(rig,dx,dy){
 const skin=rig.skins[0].attachments,angle=Math.atan2(dy,dx),len=Math.hypot(dx,dy)
 const shaft=rig.bones.length,wrist=shaft+1
 rig.bones.push({name:'sweep_axis',parent:'near_elbow',rotation:angle*180/Math.PI},
  {name:'sweep_wrist',parent:'near_elbow',rotation:angle*180/Math.PI,x:dx,y:dy})
 rig.slots.splice(rig.slots.findIndex(s=>s.name==='near_hand')+1,0,{name:'sweep_hand',bone:'sweep_wrist'})
 skin.sweep_hand={}
 // A projected sleeve scales only along the forearm. The cuff sits on
 // the independent wrist joint and retains its width throughout the arc.
 for(const [part,joint] of [['near_sleeve',shaft],['near_cuff',wrist]]){
  const path='open_'+part,m=structuredClone(skin[part][path]),v=m.vertices
  for(let i=0;i<v.length;i+=5){
   assert(v[i]===1&&rig.bones[v[i+1]].name==='near_elbow')
   const x=v[i+2],y=v[i+3]
   v[i+1]=joint
   v[i+2]=(x*dx+y*dy)/len-(joint===wrist?len:0)
   v[i+3]=(y*dx-x*dy)/len
  }
  skin[part]['sweep_'+part]={...m,path}
 }
 const base=await loadImage(src+'.png'),sheet=C(base.width,base.height+80),g=sheet.getContext('2d')
 g.drawImage(base,0,0)
 let atlas=fs.readFileSync(src+'.atlas','utf8').trimEnd().replace('size:'+base.width+','+base.height,'size:'+sheet.width+','+sheet.height)
 let x=8
 for(let i=start;i<start+cfg.count;i++){
  const name=handAt(i)
  if(!name||skin.sweep_hand[name])continue
  const w=152,h=64,y=base.height+8
  assert(x+w<sheet.width)
  g.save();g.translate(x+4,y+32);drawHand(g,opened(poseTime(i)));g.restore()
  atlas+='\n'+name+'\nbounds:'+ [x,y,w,h].join(',')
  skin.sweep_hand[name]={type:'region',x:w/2-4,y:0,width:w,height:h}
  x+=w+8
 }
 fs.writeFileSync(dest+'.png',sheet.toBuffer('image/png'))
 fs.writeFileSync(dest+'.atlas',atlas+'\n')
}

async function build(){
 fs.mkdirSync(root+'export',{recursive:true})
 const rig=read(src+'.spine-json'),bones={},slots={}
 const {x:dx,y:dy}=rig.bones.find(b=>b.name==='near_hand')
 await addParts(rig,dx,dy)
 rig.animations.sweep={bones,slots}
 const relaxed=(cfg.count-1)/fps
 for(const n of ['near_upper','near_sleeve','near_cuff','bodice','lock']){
  const part=(n==='near_sleeve'||n==='near_cuff'?'sweep_':'open_')+n
  slots[n]={attachment:[{time:0,name:part},{time:relaxed,name:n}]}
 }
 slots.near_hand={attachment:[{time:0,name:null},{time:relaxed,name:'near_hand'}]}
 slots.sweep_hand={attachment:[]}
 // Keep the final few frames of the hair and tail follow-through after
 // the hand returns to the idle drawing.
 for(let i=start;i<=78;i++){
  const a=poseTime(i),time=(i-start)/fps
  const turn=curve(a,0,0,.12,-1,.27,1,.36,.83,.72,0)
  const trail=curve(a,.03,0,.17,-.4,.34,1,.58,-.21,.87,0)
  const tip=curve(a,.07,0,.21,-.24,.41,1,.65,-.15,.96,0)
  const drop=curve(a,.15,0,.275,1,.36,.95,.73,0)
  const angles={
   near_upper:curve(a,0,0,.12,-14,.265,-59,.36,-56,.73,0)+20*drop,
   near_elbow:curve(a,0,0,.12,151,.15,150,.28,-26,.37,-21,.69,0)+4*drop,
   spine:turn,chest:2.6*turn,head:1.4*turn,lock:-3*trail,far_upper:-3.6*turn,
   cape:4*trail,hair1:2*trail,hair2:3*trail,hair3:3*tip,hair4:2*tip,
   left_panel:-2*trail,left_tip:-2*tip,right_panel:trail,right_tip:tip
  }
  const key=(n,type,obj)=>((bones[n]??={})[type]??=[]).push({time,...obj})
  for(const [n,v] of Object.entries(angles))key(n,'rotate',{value:round(v)})
  for(const [j,v] of [-2*trail,-1.5*trail,-1.5*trail,-1.5*tip,-1.5*tip,-tip,-tip].entries())
   key('tail'+(j+1),'rotate',{value:round(v)})
  const depth=depthAt(a)
  key('sweep_axis','scale',{x:round(depth),y:1})
  for(const n of ['near_hand','sweep_wrist'])key(n,'translate',{x:round(dx*(depth-1)),y:round(dy*(depth-1))})
  const attach=slots.sweep_hand.attachment,name=handAt(i)
  if(attach.at(-1)?.name!==name)attach.push({time,name})
 }
 fs.writeFileSync(dest+'.spine-json',JSON.stringify(rig))
}
function actor(path=dest){
 const atlas=new S.TextureAtlas(fs.readFileSync(path+'.atlas','utf8'))
 const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(read(path+'.spine-json'))
 const sk=new S.Skeleton(data),loop=data.findAnimation('idle_loop'),sweep=data.findAnimation('sweep')
 const pose=(i,phase=8,play=true)=>{
  sk.setToSetupPose()
  loop.apply(sk,-1,phase+i/fps,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn)
  const a=(i-start)/fps
  // Spine stores key times as float32. Sample the exact keys even on the
  // fastest part of the crossing, without advancing the wrist a subframe.
  if(play&&a>=0&&i<=78)sweep.apply(sk,-1,Math.fround(a),false,[],1,S.MixBlend.add,S.MixDirection.mixIn)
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
   const hand=sk.findSlot('sweep_hand').getAttachment()
   assert.equal(hand?.name??null,handAt(i))
   assert.equal(!!sk.findSlot('near_hand').getAttachment(),!hand)
   const b=sk.findBone('sweep_wrist'),e=sk.findBone('near_elbow')
   wrist=Math.max(wrist,dist(point(b),point(sk.findBone('near_hand'))),
    Math.abs(dist(point(b),point(e))-Math.hypot(b.data.x,b.data.y)*depthAt(poseTime(i))))
   if(hand){
    assert(Math.abs(Math.hypot(b.a,b.c)-1)<.001)
    assert.equal(sk.findSlot('near_cuff').getAttachment().name,'sweep_near_cuff')
   }
   if(i===start||i===78){
    const before=sk.bones.map(point)
    pose(i,phase,false)
    sk.bones.forEach((b,j)=>join=Math.max(join,dist(point(b),before[j])))
   }
  }
 }
 const report={phases,foot,tail,join,wrist,start,gather:36,crossing:41,sweep:44}
 console.log(report)
 assert(Math.max(foot,tail,join,wrist)<.001)
 fs.writeFileSync(root+'check.json',JSON.stringify(report,null,2))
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
  b.fillText((j?'新版':'原版')+' Lord   /   君王之剑',mid,36)
 }
 for(let i=first;i<last;i++){
  if(stills&&![0,27,28,31,33,36,38,40,41,42,44,48,54,61,67,72,73,78].includes(i))continue
  g.drawImage(bg,0,0)
  const frame=await loadImage(root+'original/'+i+'.png')
  g.drawImage(frame,X-cfg.anchor[0],Y-786)
  const t=8+i/fps
  const lag=.09
  const b0=pose(i-lag*fps),p=b0.localToWorld({x:60,y:38})
  const x=X+s*p.x,y=Y-s*p.y+1120/480*(-34+1.35*Math.sin(t*Math.PI/2))
  pose(i)
  g.save();g.translate(W,0)
  g.drawImage(view.raster(),0,0)
  g.drawImage(orb(t,8,2),x-84,y-84,168,168)
  g.restore()
  if(stills)fs.writeFileSync(root+'sample-'+i+'.png',cv.toBuffer('image/png'))
  else fs.writeFileSync(root+'frames/'+String(i).padStart(3,'0')+'.jpg',cv.toBuffer('image/jpeg',97))
 }
}
if(mode==='video'||mode==='stills'){
 fs.mkdirSync(root+'original',{recursive:true})
 if(mode==='video'||!fs.existsSync(root+'original/99.png'))execFileSync(process.execPath,['tools/rig/sweep-v037.mjs','--straight'],{env:{...process.env,GPT_FRAME_DIR:root+'original/'},stdio:'inherit'})
}
if(mode==='chunk')await render(+process.argv[3],+process.argv[4])
else if(mode!=='page'){
 await build();verify()
 if(mode==='stills')await render(0,N,true)
}
if(['video','render'].includes(mode)){
 fs.mkdirSync(root+'frames',{recursive:true})
 const workers=5
 await Promise.all(Array.from({length:workers},async(_,j)=>{
  const child=spawn(process.execPath,[fileURLToPath(import.meta.url),'chunk',N*j/workers,N*(j+1)/workers],{stdio:'inherit'})
  assert.equal((await once(child,'close'))[0],0)
 }))
}

if(['video','render','page'].includes(mode)){
 const stops=[[28,'起手'],[36,'收臂'],[39,'转肘'],[41,'横掠'],[44,'直掌'],[54,'回摆'],[72,'收势']]
 const page={title:'君王之剑',clip:'sweep',gesture:'拂袖',fps,last:N-1,origin:start,zero:'起手',
  arms:'[80,172,600,454]',cape:'[130,254,454,326]',
  cues:stops.map(([f,label])=>'<button data-frame="'+f+'">'+label+'　'+String(f).padStart(3,'0')+'</button>').join('')}
 const html=fs.readFileSync(new URL('./attack.html',import.meta.url),'utf8')
 fs.writeFileSync(root+'index.html',html.replace(/{{(\w+)}}/g,(_,key)=>page[key])
  .replace('>披肩</button>','>披肩与袖口</button>').replace('</small>','　<a style="color:#f5d598" href="detail.mp4">拂袖半速</a></small>'))
 const encode=(name,rate,filter=[],path='frames',count=N)=>execFileSync(ff,['-loglevel','error','-y',
  '-framerate',String(rate),'-i',root+path+'/%03d.jpg','-frames:v',String(count),...filter,
  '-an','-c:v','libx264','-g','10','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',root+name+'.mp4'],{stdio:'inherit'})
 encode('sweep',fps)
 encode('detail',fps/2,['-filter_complex','split[l][r];[l]crop=600:454:80:172[left];[r]crop=600:454:940:172[right];[left][right]hstack'])
 execFileSync(ff,['-loglevel','error','-y','-i',root+'sweep.mp4','-filter_complex','fps=25,scale=860:470:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle','-loop','0',root+'sweep.gif'],{stdio:'inherit'})
}
