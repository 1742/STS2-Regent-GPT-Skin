// Lord v036 timing, animated over the selected Lord idle. Run from the project root.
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
const root='build/lord-dispatch-c1/',src='build/lord-command-c1/export/regent-study',dest=root+'export/regent-study'
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),mode=process.argv[2]??'video'
const cfg=read(motionDir(false,'dispatch')+'config/clip.json'),{start,fps}=cfg
const N=100,W=860,H=940,s=.5,X=438,Y=886
const clamp=t=>Math.min(1,Math.max(0,t)),mix=(a,b,t)=>a+(b-a)*t
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)}
function curve(t,...k){
 for(let i=2;i<k.length;i+=2)if(t<k[i])return mix(k[i-1],k[i+1],smooth((t-k[i-2])/(k[i]-k[i-2])))
 return k.at(-1)
}
const round=x=>+x.toFixed(6)
const handAt=i=>i>=start+5&&i<start+33?'point_hand':null
const reach=t=>curve(t,.06,0,.31,1,.42,.92,.76,0)
const raise=t=>curve(t,.04,0,.31,1,.42,.98,.74,0)
const farArm=t=>12*reach(t)+38*raise(t)
const liftCape=t=>.38*farArm(t)

// The v036 hand paths in minions.mjs live in half-resolution wrist space.
// Keep the index on a separate joint so that it opens after the palm.
async function addHand(rig){
 const base=await loadImage(src+'.png'),sheet=C(base.width,base.height+96),g=sheet.getContext('2d')
 g.drawImage(base,0,0)
 let atlas=fs.readFileSync(src+'.atlas','utf8').trimEnd().replace('size:'+base.width+','+base.height,'size:'+sheet.width+','+sheet.height)
 const skin=rig.skins[0].attachments
 rig.bones.push({name:'index',parent:'palm',x:54,y:14})
 rig.slots.splice(rig.slots.findIndex(s=>s.name==='palm'),0,{name:'index',bone:'index'})
 skin.index={}
 const skinTone='#ffdbd1',shadow='#e4aaa6',light='#ffe4da'
 const fill=(color,d)=>{g.fillStyle=color;g.fill(new Path2D(d))}
 for(const [slot,name,left,top,w,h,x] of [['palm','point_hand',-10,-16,54,36,12],['index','point_index',-8,-8,50,18,148]]){
  const y=base.height+10
  g.save();g.translate(x-2*left,y-2*top);g.scale(2,2)
  if(slot==='index'){
   fill(skinTone,'M-5 -4 Q4 -5 12 -3 L34 -3 Q40 -2 37 1 L15 3 L0 4 Z')
   fill(light,'M0 -4 L12 -3 L34 -3 L31 -2 L5 -1 Z')
   fill(shadow,'M5 3 L33 1 L14 3.5 L6 4 Z')
  }else{
   fill(shadow,'M-7 -7 L12 -9 L25 -11 L36 -6 L34 9 L25 15 L12 10 L-7 7 Z')
   fill(skinTone,'M-6 -8 L12 -10 Q22 -13 30 -10 L38 -6 L34 6 L24 12 L9 7 L-6 6 Z')
   fill(shadow,'M19 6 L26 -3 L37 -3 L40 4 L35 10 L30 11 L27 14 L22 12 Z')
   fill(skinTone,'M24 6 L28 -2 L36 -2 L39 3 L35 8 L32 7 L34 3 L31 2 L29 8 L26 12 L23 10 Z')
   fill(skinTone,'M10 -5 Q19 -11 23 -8 L34 0 Q35 4 31 4 L22 0 L16 5 Z')
   fill(shadow,'M15 6 L22 -1 L32 4 L23 2 Z')
  }
  g.restore()
  atlas+='\n'+name+'\nbounds:'+ [x,y,2*w,2*h].join(',')
  skin[slot][name]={type:'region',x:2*left+w,y:-2*top-h,width:2*w,height:2*h}
 }
 fs.writeFileSync(dest+'.png',sheet.toBuffer('image/png'))
 fs.writeFileSync(dest+'.atlas',atlas+'\n')
}
async function build(){
 fs.mkdirSync(root+'export',{recursive:true})
 const rig=read(src+'.spine-json'),bones={},slots={}
 await addHand(rig)
 const on=.06,off=.72
 rig.animations.dispatch={bones,slots,drawOrder:[{time:on,offsets:[{slot:'far_upper',offset:-1}]},{time:off,offsets:[]}]}
 for(const n of ['near_upper','near_sleeve','near_cuff','bodice','lock','far_upper','cape']){
  const part=({far_upper:'cast_far_upper',cape:'cape_lift'})[n]??'open_'+n
  slots[n]={attachment:[{time:on,name:part},{time:off,name:n}]}
 }
 for(const [slot,name] of [['near_hand',null],['palm','point_hand'],['index','point_index']]){
  slots[slot]={attachment:[{time:.1,name},{time:.66,name:slot==='near_hand'?slot:null}]}
 }
 const rest=actor(src)
 const palm=rig.bones.find(b=>b.name==='palm'),axis=palm.rotation*Math.PI/180
 for(let i=0;i<cfg.count;i++){
  const t=i/fps,r=reach(t),h=raise(t),k=curve(t,.09,0,.28,1,.44,1,.65,0)
  const lift=curve(t,0,0,.23,1,.32,.9,.66,0),follow=curve(t,.04,0,.28,1,.70,0)
  const upper=curve(t,0,0,.15,9,.31,59,.42,57,.75,0)+20*h
  const elbow=curve(t,.02,0,.17,69,.31,18,.42,19,.56,52,.74,0)
  const chest=.8*lift-3*r
  const key=(n,type,obj)=>((bones[n]??={})[type]??=[]).push({time:t,...obj})
  const rot=(n,v)=>key(n,'rotate',{value:round(v)})
  // Cancel the idle forearm angle during the held point, as in v036.
  rest.pose(i+start,8,false)
  const idleAngle=rest.sk.findBone('palm').getWorldRotationX()
  const direction=k*(.055*180/Math.PI-idleAngle-upper-elbow-chest)
  const active=curve(t,0,0,.10,1,.66,1,.76,0)
  for(const [n,v] of Object.entries({near_upper:upper,near_elbow:elbow,palm:direction,
   index:-.45*(1-k)*180/Math.PI*active,far_upper:farArm(t),far_elbow:4*r+4*h,far_hand:-13*r-42*h,
   chest,neck:.6*lift,head:1.4*lift-2*r,lock:-2*follow,cape:1.8*follow,hair1:follow,hair2:follow}))rot(n,v)
  key('palm','translate',{x:round(-2*active*Math.cos(axis)),y:round(-2*active*Math.sin(axis))})
  for(let j=0;j<7;j++)rot('tail'+(j+1),[0,-.7,-.7,-.75,-.75,0,0][j]*follow)
  const carry=.72*liftCape(t)+.2*liftCape(t-1/fps)+.08*liftCape(t-2/fps)
  const loose=.25*carry+.38*liftCape(t-2/fps)+.26*liftCape(t-4/fps)+.11*liftCape(t-6/fps)
  // The forearm passes in front of the drape. The extra overhead wrap
  // stays hidden here so its corner cannot emerge below the lining.
  rot('cape_pin',.27*carry);rot('cape_inner',.19*loose);rot('cape_crest',carry);rot('cape_hem',.9*loose)
 }
 fs.writeFileSync(dest+'.spine-json',JSON.stringify(rig))
}
function actor(path=dest){
 const atlas=new S.TextureAtlas(fs.readFileSync(path+'.atlas','utf8'))
 const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(read(path+'.spine-json'))
 const sk=new S.Skeleton(data),loop=data.findAnimation('idle_loop'),dispatch=data.findAnimation('dispatch')
 const pose=(i,phase=8,play=true)=>{
  sk.setToSetupPose()
  loop.apply(sk,-1,phase+i/fps,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn)
  const a=(i-start)/fps
  if(play&&a>=0&&a<cfg.count/fps)dispatch.apply(sk,-1,a+.000001,false,[],1,S.MixBlend.add,S.MixDirection.mixIn)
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
   assert.equal(!!sk.findSlot('index').getAttachment(),!!palm)
   assert.equal(!!sk.findSlot('near_hand').getAttachment(),!palm)
   if(phase===8&&i>=start+14&&i<=start+22)
    assert(Math.abs(sk.findBone('index').getWorldRotationX()-.055*180/Math.PI)<.001)
   if(palm)wrist=Math.max(wrist,Math.abs(dist(point(sk.findBone('palm')),point(sk.findBone('near_hand')))-20))
   if(i===start||i===start+cfg.count-1){
    const before=sk.bones.map(point)
    pose(i,phase,false)
    sk.bones.forEach((b,j)=>join=Math.max(join,dist(point(b),before[j])))
   }
  }
 }
 const report={phases,foot,tail,join,wrist,start,point:start+16}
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
  b.fillText((j?'新版':'原版')+' Lord   /   前指遣使',mid,36)
 }
 for(let i=first;i<last;i++){
  if(stills&&![0,30,34,35,38,41,43,46,50,53,57,62,63,69].includes(i))continue
  g.drawImage(bg,0,0)
  const frame=await loadImage(root+'original/'+i+'.png')
  g.drawImage(frame,X-cfg.anchor[0],Y-786)
  const a=(i-start)/fps,t=8+i/fps
  const lag=.09-.08*curve(a,-.08,0,.07,1,.69,1,.87,0)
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
 if(mode==='video'||!fs.existsSync(root+'original/99.png'))execFileSync(process.execPath,['tools/rig/minions.mjs','high'],{env:{...process.env,GPT_FRAME_DIR:root+'original/'},stdio:'inherit'})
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
 const stops=[[30,'起手'],[35,'屈肘'],[41,'抬掌'],[46,'前指'],[51,'定势'],[58,'收臂'],[69,'回位']]
 const page={title:'前指遣使',clip:'dispatch',gesture:'前指',fps,last:N-1,origin:start,zero:'起手',
  arms:'[262,106,496,454]',cape:'[328,230,372,300]',
  cues:stops.map(([f,label])=>'<button data-frame="'+f+'">'+label+'　'+String(f).padStart(3,'0')+'</button>').join('')}
 const html=fs.readFileSync(new URL('./attack.html',import.meta.url),'utf8')
 fs.writeFileSync(root+'index.html',html.replace(/{{(\w+)}}/g,(_,key)=>page[key])
  .replace('>披肩</button>','>披肩与袖口</button>').replace('</small>','　<a style="color:#f5d598" href="detail.mp4">前指半速</a></small>'))
 const encode=(name,rate,filter=[],path='frames',count=N)=>execFileSync(ff,['-loglevel','error','-y',
  '-framerate',String(rate),'-i',root+path+'/%03d.jpg','-frames:v',String(count),...filter,
  '-an','-c:v','libx264','-g','10','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',root+name+'.mp4'],{stdio:'inherit'})
 encode('dispatch',fps)
 encode('detail',fps/2,['-filter_complex','split[l][r];[l]crop=496:454:262:106[left];[r]crop=496:454:1122:106[right];[left][right]hstack'])
 execFileSync(ff,['-loglevel','error','-y','-i',root+'dispatch.mp4','-filter_complex','fps=25,scale=860:470:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle','-loop','0',root+'dispatch.gif'],{stdio:'inherit'})
}
