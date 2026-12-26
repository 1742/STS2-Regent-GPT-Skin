// Lord action review, one continuous idle clock. Run after attack and death.
import fs from 'node:fs'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {execFileSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import {inflateSync} from 'node:zlib'
import assert from 'node:assert/strict'
import * as S from '../../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js'
import {renderer} from '../raster.mjs'
import {renderDeath} from '../death-v026.mjs'
import {wing} from '../wings-v032.mjs'
import {paintGuardHand} from '../guard-hand-v030.mjs'
import {orb} from '../../vfx/orrery-orb.mjs'
const require=createRequire(import.meta.url)
const {createCanvas:C,loadImage,Path2D}=require('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const ff=require.resolve('../../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
const mode=process.argv[2]??'video',file=fileURLToPath(import.meta.url)
const root='build/lord-flow-c1/',base=root+'export/regent-study',read=p=>JSON.parse(fs.readFileSync(p,'utf8'))
const folder=name=>'build/lord-'+name+'-c1/'
const arena=mode==='arena',rapid=arena&&process.argv.includes('--rapid')
const permanent=arena&&process.argv.includes('--void')
const battle='build/lord-arena-c1/',out=arena?battle+(permanent?'void/':rapid?'rapid/':'mixed/'):root
const fps=30,phase=rapid?19:14.3,W=1320,H=1040,X=700,Y=974,s=.5,tau=Math.PI*2
const events=(rapid?[[0,'attack','攻击'],[270,'skill','施法']]:[
 [45,'attack','叠轨敕落'],[112,'guard','翻掌防御'],[168,'hurt','受击'],
 [190,'skill','拨轮施法'],[260,'command','仆从号令'],[291,'dispatch','前指遣使'],
 [324,'power','能力展翼'],[378,'sweep','君王之剑'],[422,'attack','叠轨敕落'],
 [491,'hurt','受击'],[539,'death','死亡']
]).map(([at,id,label])=>({at,id,label}))
const death=rapid?510:events.at(-1).at,N=rapid?death:death+162
const clamp=t=>Math.max(0,Math.min(1,t)),mix=(a,b,t)=>a+(b-a)*t
function e(a,b,t){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
function curve(t,...p){
 for(let i=2;i<p.length;i+=2)if(t<p[i])return mix(p[i-1],p[i+1],e(p[i-2],p[i],t))
 return p.at(-1)
}
// The attack and skill were made in parallel. Merge only the missing hands
// into the last accepted export. Preserve every slot and bone index.
async function build(){
 for(const sub of ['export','frames'])fs.mkdirSync(root+sub,{recursive:true})
 const src=folder('death')+'export/regent-study',alt=folder('attack')+'export/regent-study'
 const rig=read(src+'.spine-json'),attack=read(alt+'.spine-json')
 assert.deepEqual(rig.bones.slice(0,attack.bones.length),attack.bones)
 assert.deepEqual(rig.animations.idle_loop,attack.animations.idle_loop)
 const skin=rig.skins[0].attachments
 const tex=await loadImage(src+'.png'),hands=await loadImage(alt+'.png')
 const canvas=C(tex.width,tex.height+208),g=canvas.getContext('2d')
 g.drawImage(tex,0,0)
 let atlas=fs.readFileSync(src+'.atlas','utf8').trimEnd().replace('size:'+tex.width+','+tex.height,'size:'+canvas.width+','+canvas.height)
 const regions=fs.readFileSync(alt+'.atlas','utf8')
 let x=10
 for(const [slot,parts] of Object.entries(attack.skins[0].attachments))for(const [name,m] of Object.entries(parts)){
  if(skin[slot][name])continue
  assert(['near_hand','far_hand'].includes(slot))
  const [u,v,w,h]=regions.split('\n'+name+'\nbounds:')[1].split('\n')[0].split(',').map(Number)
  const y=tex.height+10
  assert(x+w<canvas.width&&y+h<canvas.height)
  g.drawImage(hands,u,v,w,h,x,y,w,h)
  atlas+='\n'+name+'\nbounds:'+ [x,y,w,h].join(',')
  skin[slot][name]=m;x+=w+12
 }
 rig.animations.attack=attack.animations.attack
 fs.writeFileSync(base+'.spine-json',JSON.stringify(rig))
 fs.writeFileSync(base+'.atlas',atlas+'\n')
 fs.writeFileSync(base+'.png',canvas.toBuffer('image/png'))
}
if(!arena&&!['chunk','end','page','encode','gif'].includes(mode))await build()
const rig=read(base+'.spine-json')
if(rapid)for(const {id} of events)rig.animations[id]=read(battle+id+'/track.json')
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(fs.readFileSync(base+'.atlas','utf8')))).readSkeletonData(rig)
const idle=data.findAnimation('idle_loop'),sk=new S.Skeleton(data),bone=n=>sk.findBone(n)
for(const ev of events)ev.end=ev.at+data.findAnimation(ev.id).duration*fps
const active=f=>events.filter(ev=>ev.at<=f&&f<=ev.end+1e-5)
const title=f=>active(f).map(ev=>ev.label).join(' → ')||'待机'
const clock=f=>phase+f/fps
function pose(f,offset=0){
 sk.setToSetupPose()
 idle.apply(sk,-1,clock(f)+offset,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn)
 // Overlap only the returning part of a clip with the next wind-up. Both
 // contributions are local deltas on the same hip, knee and tail chain.
 for(const {at,end,id} of active(f)){
  const a=(f-at)/fps,clip=data.findAnimation(id)
  const weight=id==='death'?1:e(0,.12,(end-f)/fps)
  clip.apply(sk,-1,Math.fround(a+0.0000005),false,[],weight,S.MixBlend.add,S.MixDirection.mixIn)
  const eyes=data.findAnimation(id+'_eyes')
  if(eyes&&a<=eyes.duration)eyes.apply(sk,-1,a,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn)
 }
 sk.updateWorldTransform(S.Physics.update)
}
const names=['hip','near_thigh','near_leg','near_foot','far_thigh','far_leg','far_foot',...Array.from({length:7},(_,k)=>'tail'+(k+1)),'tail_tip']
const xy=n=>[X+s*bone(n).worldX,Y-s*bone(n).worldY]
const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
const round=x=>+x.toFixed(3)
function verify(){
 const tracks=[],cuts=events.flatMap(ev=>[ev.at,Math.ceil(ev.end)]).filter(f=>f>0&&f<N&&f<=death)
 const offsets=[0,3.3,8,13,18,23.7]
 let lengthError=0,planted=0,join=0
 const report=[]
 for(const offset of offsets){
  pose(0,offset)
  const rest=names.map(xy)
  let prev,peak=0,where=0
  for(let f=0;f<N;f++){
   pose(f,offset)
   const p=names.map(xy)
   if(offset===0)tracks.push(p.map(q=>q.map(round)))
   if(f<death&&!active(f).some(ev=>ev.id==='hurt'))
    for(const k of [3,6])planted=Math.max(planted,dist(p[k],rest[k]))
   for(let k=7;k<14;k++)lengthError=Math.max(lengthError,Math.abs(dist(p[k],p[k+1])/s-bone(names[k]).data.length))
   if(f&&f<death&&dist(prev[14],p[14])>peak){peak=dist(prev[14],p[14]);where=f}
   prev=p
  }
  // Evaluate on either side of each actual key, including the idle wrap.
  for(const cut of [...events.flatMap(ev=>[ev.at,ev.end]),(24-phase-offset%24+24)%24*fps]){
   if(cut>death)continue
   pose(cut-.00001,offset);const a=names.map(xy)
   pose(cut+.00001,offset)
   join=Math.max(join,...names.map((n,j)=>dist(xy(n),a[j])))
  }
  report.push({offset,maxTipStep:round(peak),frame:where})
 }
 const edges=cuts.map(f=>({f,action:title(f),steps:[0,2,3,5,6,14].map(k=>round(dist(tracks[f][k],tracks[f-1][k])))}))
 const stats={fps,N,phase,planted,lengthError,join,report,edges}
 fs.writeFileSync(out+'check.json',JSON.stringify(stats,null,2))
 fs.writeFileSync(out+'track.json',JSON.stringify({events,fps,N,tracks,phase}))
 console.log({planted,lengthError,join,report,edges:edges.map(e=>[e.f,...e.steps])})
 assert(lengthError<.001&&planted<.001&&join<.01)
}
if(['video','check','samples'].includes(mode))verify()

// Maintain one delayed palm trajectory through idle and clip boundaries.
function home(f){
 const send=active(f).find(ev=>ev.id==='dispatch')
 const lag=.09-(send ? .08*curve((f-send.at)/fps,0,0,.07,1,.69,1,.78,0) : 0)
 pose(f-lag*fps)
 const [x,y]=xy('orb_anchor')
 return [x,y-79.33+3.15*Math.sin(clock(f)*Math.PI/2)]
}
const scorePath=n=>rapid?battle+n+'/':folder(n)
const score=Object.fromEntries(['attack','skill'].map(n=>[n,read(scorePath(n)+'score.json')]))
function cast(g,id,a){
 const i=Math.round(a*60)+(rapid?0:15),r=score[id][i]
 const hand=bone('far_hand')
 let x=hand.worldX,y=hand.worldY
 if(id==='skill'){
  const theta=r.near==='quill'?-97*Math.PI/180:0
  const tip=bone('near_hand').localToWorld({x:115*Math.cos(theta),y:115*Math.sin(theta)})
  const palm=hand.localToWorld({x:100,y:16}),defaultOrb=hand.localToWorld({x:60,y:38})
  x=mix(defaultOrb.x,mix((tip.x+palm.x)/2+116,palm.x+30,r.Pulse),r.Ready)
  y=mix(defaultOrb.y+159-6*Math.sin(r.Time*Math.PI/2),mix((tip.y+palm.y)/2,palm.y+110,r.Pulse),r.Ready)
 }
 const [u,v]=id==='skill'?r.orb:r.wrist,scale=940/1980
 const layer=C(860,940),ctx=layer.getContext('2d'),pixels=ctx.createImageData(860,940)
 pixels.data.set(inflateSync(fs.readFileSync(scorePath(id)+'score/'+i+'.orb')))
 ctx.putImageData(pixels,0,0)
 // The archived effect pass used a different projection from this stage.
 g.drawImage(layer,X+s*(x-u)-860*.51*s/scale,Y+s*(v-y)+112*s-940*s/scale,860*s/scale,940*s/scale)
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
function wings(g,a){
 const alpha=curve(a,.21,0,.37,1,1.27,1,1.57,0)
 if(!alpha)return 0
 const fan=curve(a,.31,0,.72,1,.91,.98,1.02,.97,1.49,0)
 const arm=curve(a,.23,0,.64,1,.85,.97,1.06,.95,1.57,0)
 const settle=curve(a,.28,0,.54,-.42,.76,.33,1.03,0,1.46,.45,1.64,0)
 const delay=curve(a,.22,0,.48,.09,.71,0,1.05,0,1.32,-.07,1.54,0)
 const layer=C(W,H),l=layer.getContext('2d')
 l.translate(...xy('chest'))
 wing(l,3,14,1,clamp(arm-delay),clamp(fan-delay),settle,1,fan)
 wing(l,-30,12,-1,arm,fan,settle,1,fan)
 g.save();g.globalAlpha=alpha;g.drawImage(layer,0,0);g.restore()
 return fan
}
function instrument(g,f,[x,y],fan){
 const t=clock(f),age=id=>{const ev=active(f).find(q=>q.id===id);return ev?(f-ev.at)/fps:-1}
 const guard=age('guard'),power=age('power'),cmd=age('command')
 const hand=bone('far_hand'),[wx,wy]=xy('far_hand')
 let time=t,radius=84,align
 if(power>=0){
  const k=curve(power,.08,0,.38,1,1.20,1,1.68,0),[cx,cy]=xy('chest')
  const open=curve(power,.21,0,.66,1,.84,.97,1.03,.94,1.61,0)
  x=mix(x,cx+121,k)+24*Math.sin(Math.PI*k);y=mix(y,cy-117-78*open,k)
  radius*=1+.08*fan
 }
 if(guard>=0){
  const k=curve(guard,.015,0,.30,1,.72,1,1.16,0),arc=Math.sin(Math.PI*k)
  x=mix(x,wx+91,k)+19*arc;y=mix(y,wy-32,k)-18*arc
  radius*=curve(guard,.08,1,.39,1.78,.48,1.72,.69,1.72,1.15,1)
  align=[0,3,6,2,5,7,1,4].map(j=>{const d=j*.012;return curve(guard,.09+d,0,.31+d,1,.65+d,1,1.05+d,0)})
  time=mix(t,t-guard+.40,curve(guard,.14,0,.38,1,.66,1,1.14,0))
 }
 const kind=age('skill')>=0?'skill':'attack',a=age(kind)
 const k=rapid?curve(a,0,0,.48,1,7.73,1,7.96,0):curve(a,0,0,.16,1,2,1,2.23,0)
 g.save()
 if(k<1){
  g.globalAlpha=1-k
  g.drawImage(orb(time,8,2,0,align),x-radius,y-radius,radius*2,radius*2)
 }
 if(k>0){g.globalAlpha=k;cast(g,kind,a)}
 g.restore()
 if(guard>=0&&!sk.findSlot('far_hand').getAttachment()){
  const u=curve(guard,.06,0,.32,1,.65,1,1.09,0)
  g.save();g.transform(s*hand.a,-s*hand.c,-s*hand.b,s*hand.d,wx,wy)
  g.rotate(.09*u);paintGuardHand(g,Path2D,u);g.restore()
 }
 if(cmd>=0){
  shine(g,x,y,curve(cmd,.46,0,.50,1,.58,.42,.76,0),1.24)
  if(cmd>=.48&&cmd<.6){
   pose(f-(cmd-.46)*fps)
   const [u,v]=xy('near_hand')
   shine(g,u+18,v-55,curve(cmd,.48,1,.52,.62,.60,0),.44)
  }
 }
}
const field=arena&&process.argv[3]!=='check'?await (await import('./arena.mjs')).battlefield(out,rapid):null
function stage(){
 const cv=C(W,H),g=cv.getContext('2d'),bg=C(W,H),b=bg.getContext('2d')
 const grad=b.createRadialGradient(664,514,45,664,514,830)
 grad.addColorStop(0,'#444a63');grad.addColorStop(1,'#141b2e')
 b.fillStyle=grad;b.fillRect(0,0,W,H)
 g.imageSmoothingQuality='high'
 function clear(f){
  if(field){g.clearRect(0,0,W,H);return}
  const t=(f-death)/fps,k=e(.26,2.02,t)
  g.drawImage(bg,0,0)
  g.save();g.globalAlpha=(1-.52*k)*(1-e(2.98,3.92,t));g.fillStyle='#101526aa';g.beginPath()
  g.ellipse(X-29-8*k,Y-2,110-32*k,10-3*k,0,0,tau);g.fill();g.restore()
 }
 function save(f){
  if(field){field(f,cv,X,Y,s);return}
  g.font='bold 24px Microsoft YaHei';g.fillStyle='#f7d69f';g.fillText('Lord   /   '+title(f),36,48)
  g.font='21px Consolas';g.fillStyle='#c7cfe3';g.fillText('F'+String(f).padStart(3,'0'),W-96,48)
  fs.writeFileSync(root+'frames/'+String(f).padStart(3,'0')+'.jpg',cv.toBuffer('image/jpeg',97))
 }
 return {clear,save,g}
}
async function chunk(ids){
 const {g,clear,save}=stage(),view=await renderer(base,sk,C,loadImage,s,true,[W*2,H*2,X*2,Y*2])
 const mantle=permanent&&require('../../vfx/shared/wings.js')(g,C,wing,null,null,{wingsOnly:true})
 for(const f of ids){
  clear(f)
  const anchor=home(f)
  pose(f)
  const power=active(f).find(q=>q.id==='power')
  const age=power?(f-power.at)/fps:0
  let fan=0
  if(mantle){
   // Hold two stars for this motion review. The live power owns the actual count.
   fan=e(.23,.72,age)*(1-e(1.01,1.69,age))
   const chest=bone('chest')
   g.save();g.translate(...xy('chest'));g.rotate(-.5*Math.atan2(chest.c,chest.a))
   mantle(f/fps,2,10,fan)
   g.restore()
  }else if(power)fan=wings(g,age)
  g.drawImage(view.raster(),0,0)
  instrument(g,f,anchor,fan)
  save(f)
 }
}
// Render the death from the actual ongoing phase. Translate the original
// particle field into the common camera, with no rescaling or idle reset.
async function end(){
 const {clear,save,g}=stage(),view=await renderer(base,sk,C,loadImage,s,true,[1600,2080,884,1948])
 const figure=t=>{pose(death+t*fps);return view.raster()}
 const anchor=t=>{
  const [x,y]=home(death+Math.min(t,.51)*fps),k=e(.26,.79,t)
  return [mix(x-X+442,619-32*e(.48,2.78,t),k),mix(y,362-121*e(.4,2.63,t)-18*e(2.63,4,t),k)]
 }
 renderDeath({C,W:800,H:1040,ground:972,figure,anchor,orb:(t,...p)=>orb(clock(death)+t-8,...p),e,clamp,mix,tau},(i,c)=>{
  if(i<18)return
  const f=death+i-18;clear(f);g.drawImage(c,X-442,0);save(f)
 },true)
}
if(arena){
 if(process.argv[3]==='check')verify()
 else if(process.argv[3]==='death')await end()
 else if(process.argv[3]==='samples')await chunk(rapid?[0,37,48,84,139,151,159,169,183,200,207,280,302,431,451]:[86,125,176,230,275,301,347,386,495,538])
 else await chunk(Array.from({length:+process.argv[4]-Number(process.argv[3])},(_,i)=>i+Number(process.argv[3])))
}
if(mode==='chunk')await chunk(Array.from({length:+process.argv[4]-Number(process.argv[3])},(_,i)=>i+Number(process.argv[3])))
if(mode==='end')await end()
if(mode==='samples')await chunk([0,82,86,94,112,127,172,177,190,225,231,260,275,291,300,347,378,386,495,538])
if(mode==='video'||mode==='render'){
 const workers=5
 const tasks=Array.from({length:workers},(_,i)=>['chunk',Math.floor(i*death/workers),Math.floor((i+1)*death/workers)])
 tasks.push(['end'])
 await Promise.all(tasks.map(async args=>{
  const child=spawn(process.execPath,[file,...args],{stdio:'inherit'})
  assert.equal((await once(child,'close'))[0],0)
 }))
}

if(['video','render','page','encode','gif'].includes(mode)){
 const html=fs.readFileSync(new URL('flow.html',import.meta.url),'utf8')
 fs.writeFileSync(root+'index.html',html.replace('{{DATA}}',fs.readFileSync(root+'track.json','utf8')))
 if(mode!=='page'){
  const run=args=>execFileSync(ff,['-y','-loglevel','error',...args],{stdio:'inherit'})
  const h264=['-an','-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-g','10','-movflags','+faststart']
  if(mode!=='gif'){
   run(['-framerate',String(fps),'-i',root+'frames/%03d.jpg','-frames:v',String(N),...h264,root+'flow.mp4'])
   run(['-framerate',String(fps/2),'-i',root+'frames/%03d.jpg','-frames:v',String(N),'-vf','crop=782:628:182:392',...h264,root+'legs.mp4'])
  }
  run(['-i',root+'flow.mp4','-filter_complex','trim=start_frame=96:end_frame=404,setpts=PTS-STARTPTS,fps=15,scale=660:520:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle','-frames:v','154','-loop','0',root+'excerpt.gif'])
 }
}
