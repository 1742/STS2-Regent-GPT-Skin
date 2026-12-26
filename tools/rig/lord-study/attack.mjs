// Lord v069 / round 27 and v080 / round 1. Drive the selected idle with the live actor's
// local motion deltas. The ground, draw order and clock stay in Spine units.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {fileURLToPath} from 'node:url'
import {inflateSync} from 'node:zlib'
import * as S from '../../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js'
import {renderer} from '../raster.mjs'
import {mesh} from '../mesh.mjs'
const require=createRequire(import.meta.url)
const {createCanvas:C,loadImage}=require('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const ff=require.resolve('../../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
const skill=process.argv.includes('--skill'),clip=skill?'skill':'attack',title=skill?'拨轮':'叠轨敕落'
const rapid=process.argv[2]==='rapid'
const root=rapid?'build/lord-arena-c1/'+clip+'/':'build/lord-'+clip+'-c1/',input='build/lord-actions-c1/export/regent-study',dest=root+'export/regent-study'
const mode=process.argv[2]??'video',read=p=>JSON.parse(fs.readFileSync(p,'utf8'))
const fps=60,N=rapid?480:180,start=rapid?0:15,release=rapid?152:87,end=rapid?479:162,W=860,H=940,s=H/1980,X=W*.51,Y=H-112*s
const smooth=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t))
const fade=i=>smooth((i-start)/5)*smooth((end-i)/15)
const round=x=>Math.round(x*1e6)/1e6
if(mode==='video')execFileSync('dotnet',['run','--project','tools/rig/lord-study/Score.csproj','--artifacts-path',root+'dotnet','-c','Release',...(skill?['--','--skill']:[])],{stdio:'inherit'})
const frames=read(root+'score.json')
assert.equal(frames.length,N)
assert.equal(frames[rapid?36:start].Phase,'aim')
assert.equal(frames[release].Phase,'fire')
async function skin(rig){
 const original=read(root+'score/rig.json'),rgba=fs.readFileSync(root+'score/atlas.rgba')
 const base=await loadImage(input+'.png'),sheet=C(base.width,base.height+288),g=sheet.getContext('2d')
 g.drawImage(base,0,0)
 let atlas=fs.readFileSync(input+'.atlas','utf8').trimEnd().replace('size:'+base.width+','+base.height,'size:'+sheet.width+','+sheet.height)
 const attachments=rig.skins[0].attachments
 // Every action-only part is a quad from the authored Lord atlas. Keep its
 // original pivot and slot so the wrist follows the forearm during the strike.
 let x=12
 for(const part of ['far_upper',skill?'quill':'extended',...new Set(frames.map(f=>f.far).filter(k=>k!=='far_hand'))]){
  const {uv,v}=original.parts[part],slot=original.names[v[1]]
  const [u,t,r,, ,b]=uv,w=r-u,h=b-t,y=base.height+14
  assert.equal(uv.length,8)
  assert(x+w<sheet.width&&y+h<sheet.height)
  const image=g.createImageData(w,h)
  for(let j=0;j<h;j++){
   const a=((t+j)*2048+u)*4
   image.data.set(rgba.subarray(a,a+w*4),j*w*4)
  }
  g.putImageData(image,x,y)
  const key='cast_'+part
  atlas+='\n'+key+'\nbounds:'+ [x,y,w,h].join(',')
  // LordBody turns the quill attachment's local axes, not the wrist.
  const rotation=part==='quill'?-97:0,a=rotation*Math.PI/180
  const cx=v[2]+w/2,cy=v[3]-h/2
  attachments[slot][key]={type:'region',x:cx*Math.cos(a)-cy*Math.sin(a),y:cx*Math.sin(a)+cy*Math.cos(a),
   width:w,height:h,...(rotation?{rotation}:{})}
  x+=w+14
 }
 fs.mkdirSync(root+'export',{recursive:true})
 fs.writeFileSync(dest+'.png',sheet.toBuffer('image/png'))
 fs.writeFileSync(dest+'.atlas',atlas+'\n')
}
// Swing around the small clasp, 32 px right and 43 px down in the cape.
// All four pivots coincide in setup space. Only the attack uses this skin.
function bindCape(rig){
 const B=Object.fromEntries(rig.bones.map(b=>[b.name,[b.name,0,0]]))
 for(const name of ['cape_inner','cape_crest','cape_hem','cape_pin']){
  rig.bones.push({name,parent:'cape',x:0,y:-16})
  B[name]=[name,0,16]
 }
 const slot=rig.skins[0].attachments.cape
 assert.deepEqual([slot.cape.width,slot.cape.height,slot.cape.vertices[2],slot.cape.vertices[3]],[180,191,-32,27])
 const cloth=mesh({x:-32,y:-27,w:180,h:191,spacing:4,weights:(x,y)=>{
  const v=y-16
  const free=smooth((Math.hypot(x,v)-16)/35)
  const inner=(1-smooth((x+.11*v)/(.70*Math.max(v,15))))*smooth((v+10)/28)
  const hem=smooth((v-75)/55)
  return {cape_pin:1-free,cape_inner:free*inner,cape_crest:free*(1-inner)*(1-hem),cape_hem:free*(1-inner)*hem}
 }},B)
 // A sliver of the white cuff belongs to the resting pose, not the
 // lifted cloth. Cut back the mesh to the lilac underside at the tip.
 const triangles=[]
 for(let i=0;i<cloth.triangles.length;i+=3){
  const face=cloth.triangles.slice(i,i+3)
  if(face.some(id=>{
   const x=cloth.uvs[2*id]*180,y=cloth.uvs[2*id+1]*191
   return x>=160 && 2*x+3*y>811
  }))continue
  triangles.push(...face)
 }
 slot.cape_lift={...cloth,triangles,path:'cape'}
}
// The back of the cape lies over the sleeve, from the shoulder to the
// elbow. Its local x axis runs along the upper arm. The front drape and
// its brooch stay on their original bones above this piece.
function coverArm(rig){
 const arm=rig.bones.find(b=>b.name==='far_elbow')
 const length=Math.hypot(arm.x,arm.y)
 rig.bones.push({name:'cape_wrap',parent:'far_upper',rotation:Math.atan2(arm.y,arm.x)*180/Math.PI})
 rig.slots.splice(rig.slots.findIndex(s=>s.name==='cape'),0,{name:'cape_wrap',bone:'cape_wrap'})
 const panel=mesh({x:0,y:0,w:180,h:191,spacing:8,weights:()=>({cape_wrap:1})},{cape_wrap:['cape_wrap',0,0]})
 // The lower wheel pose tucks the inside edge under the clasp.
 const inset=skill?35:5
 // Reuse the ivory and lilac fold above the badge. Keep the UV rows
 // along the fold so its width stays independent of the arm length.
 panel.vertices=[]
 const strip=(v,a,b,c,d)=>v<.25?a+4*v*(b-a):v<.5?b+4*(v-.25)*(c-b):c+2*(v-.5)*(d-c)
 for(let j=0;j<panel.uvs.length/2;j++){
  const u=panel.uvs[2*j],v=panel.uvs[2*j+1]
  const edge=-30-8*Math.sin(Math.PI*u)-10*u
  const reach=length-13+20*Math.sin(Math.PI*v)-42*v*v
  const x=inset+u*(reach-inset)
  const seam=8+28*u-2*Math.sin(1.4*Math.PI*u)
  const width=3+8*u
  const y=strip(v,edge,edge+seam,edge+seam+width,skill?15+26*u:30+52*u)
  panel.vertices.push(x,-y)
  panel.uvs[2*j]=(54+11*u)/180
  panel.uvs[2*j+1]=strip(v,18,29-2.7*u,38-.9*u,44)/191
 }
 rig.skins[0].attachments.cape_wrap={cape_wrap:{...panel,path:'cape'}}
}
async function build(){
 const rig=rapid?{animations:{}}:read(input+'.spine-json'),bones={},slots={}
 if(!rapid){
  await skin(rig)
  bindCape(rig)
  coverArm(rig)
 }
 const time=i=>round((i-start)/fps)
 const change=(name,fn)=>{
  const attachment=[]
  for(let i=start;i<=end;i++){
   const key=fn(frames[i],i)
   if(attachment.at(-1)?.name!==key)attachment.push({time:time(i),name:key})
  }
  slots[name]={attachment}
 }
 for(const side of ['near','far'])change(side+'_hand',f=>f[side]===side+'_hand'?f[side]:'cast_'+f[side])
 const open=i=>frames[i].Settle>.12
 change('cape_wrap',(_,i)=>open(i)?'cape_wrap':null)
 change('cape',(_,i)=>open(i)?'cape_lift':'cape')
 for(const n of ['lock','bodice','near_upper','near_sleeve','near_cuff','far_upper'])
  change(n,(_,i)=>open(i)?(n==='far_upper'?'cast_':'open_')+n:n)
 const drawOrder=[]
 for(let i=start+1;i<=end;i++)if(open(i)!==open(i-1))
  drawOrder.push({time:time(i),offsets:open(i)?[{slot:'far_upper',offset:-1}]:[]})
 rig.animations[clip]={bones,slots,drawOrder}
 const at=i=>frames[Math.max(start,Math.min(i,end))].pose
 const hip=i=>[at(i).hip[0]*.86,at(i).hip[1]*.91]
 // The upper arm picks up the cloth on the rise. Only the loose edge
 // trails the change of direction as the pointing hand goes down.
 const lift=i=>skill?Math.max(0,at(i).far_upper[2])*.38:Math.max(0,at(i).far_upper[2]-22)*.56
 for(let i=start;i<=end;i++){
  const p=at(i),f=fade(i),[x,y]=hip(i)
  const key=(n,type,obj)=>((bones[n]??={})[type]??=[]).push({time:time(i),...obj})
  const move=(n,u,v)=>key(n,'translate',{x:round(f*u),y:round(f*v)})
  const turn=(n,a)=>key(n,'rotate',{value:round(f*a)})
  move('hip',x,y)
  const carry=.72*lift(i)+.2*lift(i-1)+.08*lift(i-2)
  const loose=.25*carry+.38*lift(i-2)+.26*lift(i-4)+.11*lift(i-6)
  const raised=smooth((p.far_upper[2]-4)/39)
  key('cape_wrap','scale',{x:round(.68+.32*raised),y:round(.4+.6*raised)})
  turn('cape_pin',.27*carry)
  turn('cape_inner',.19*loose)
  turn('cape_crest',carry)
  turn('cape_hem',loose*.9)
  // Move the original hip turn to the base of the spine. The chain below
  // the belt stays in translation space, including the planted boot anchors.
  for(const n of ['spine','chest','neck','head','lock','cape','near_upper','near_elbow','near_hand','far_upper','far_elbow','far_hand','hair1','hair2','hair3','hair4','curl','fringe','left_panel','right_panel','left_tip','right_tip','upper_skirt','hem','skirt']){
   const [dx,dy,r]=p[n],under=['skirt','upper_skirt','left_panel','right_panel'].includes(n)
   turn(n,r+(n==='spine'?p.hip[2]:under?p.hip[2]*.58:0))
   if(['spine','chest','near_upper','far_upper','near_hand','near_elbow'].includes(n))move(n,dx,dy)
  }
  for(const [side,ratio] of [['near',.48],['far',.33]]){
   const u=x*ratio-.24*y,v=.38*y
   move(side+'_leg',u-x,v-y)
   move(side+'_foot',-u,-v)
  }
  for(const [n,lag,m] of [['rear_folds',7,.75],['front_folds',4,.73],['hem',6,.57],['skirt',3,.66]]){
   const [u,v]=hip(i-lag)
   move(n,m*u-x,.28*v-.88*y+Math.abs(u-x)*.12)
  }
  let prior=0
  for(let k=0;k<7;k++){
   const t=k/6,delay=2+k*2,q=at(i-delay)
   const swing=(q.tail1[2]+q.tail2[2]*t+q.tail3[2]*t*t+q.tail4[2]*t*t*t)*1.3
       +(.05+.12*t)*(hip(i-delay)[0]-x)-.036*x
   turn('tail'+(k+1),swing-prior)
   prior=swing
  }
 }
 if(rapid)fs.writeFileSync(root+'track.json',JSON.stringify(rig.animations[clip]))
 else fs.writeFileSync(dest+'.spine-json',JSON.stringify(rig))
}
function actor(){
 const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(fs.readFileSync(dest+'.atlas','utf8')))).readSkeletonData(read(dest+'.spine-json'))
 const sk=new S.Skeleton(data),loop=data.findAnimation('idle_loop'),action=data.findAnimation(clip)
 function pose(i,phase=8.8,play=true){
  sk.setToSetupPose()
  loop.apply(sk,-1,phase+i/fps,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn)
  if(play&&i>=start&&i<=end)action.apply(sk,-1,(i-start+.0001)/fps,false,[],1,S.MixBlend.add,S.MixDirection.mixIn)
  sk.updateWorldTransform(S.Physics.update)
 }
 const pt=n=>{const b=sk.findBone(n);return [b.worldX,b.worldY]}
 return {sk,pose,pt}
}
function verify(){
 const {sk,pose,pt}=actor(),err=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
 let foot=0,tail=0,join=0,minCapeArea=Infinity
 const stages=[0,3.3,8.8,13,18,23.7]
 for(const phase of stages){
  pose(0,phase)
  const boots=['near_foot','far_foot'],rest=boots.map(pt)
  for(let i=0;i<N;i++){
   pose(i,phase)
   const wrap=sk.findSlot('cape_wrap'),front=sk.findSlot('cape')
   assert.equal(!!wrap.getAttachment(),front.getAttachment().name==='cape_lift')
   if(i===52){
    assert.equal(wrap.getAttachment().name,'cape_wrap')
    assert(sk.drawOrder.indexOf(sk.findSlot('far_upper'))<sk.drawOrder.indexOf(wrap))
    assert(sk.drawOrder.indexOf(wrap)<sk.drawOrder.indexOf(front))
   }
   if(wrap.getAttachment())for(const slot of [front,wrap]){
    const cloth=slot.getAttachment()
    const points=new Float32Array(cloth.worldVerticesLength),tri=cloth.triangles
    cloth.computeWorldVertices(slot,0,points.length,points,0,2)
    for(let k=0;k<tri.length;k+=3){
     const a=tri[k]*2,b=tri[k+1]*2,c=tri[k+2]*2
     const area=(points[b]-points[a])*(points[c+1]-points[a+1])-(points[b+1]-points[a+1])*(points[c]-points[a])
     minCapeArea=Math.min(minCapeArea,area/2)
    }
   }
   boots.forEach((b,j)=>foot=Math.max(foot,err(rest[j],pt(b))))
   for(let k=1;k<=7;k++)tail=Math.max(tail,Math.abs(err(pt('tail'+k),pt(k===7?'tail_tip':'tail'+(k+1)))-sk.findBone('tail'+k).data.length))
   const {far,near}=frames[i]
   assert.equal(sk.findSlot('near_hand').getAttachment().name,near==='near_hand'?near:'cast_'+near)
   assert.equal(sk.findSlot('far_hand').getAttachment().name,far==='far_hand'?far:'cast_'+far)
   if(i===start||i===end){
    const before=sk.bones.map(b=>pt(b.data.name))
    pose(i,phase,false)
    sk.bones.forEach((b,k)=>join=Math.max(join,err(before[k],pt(b.data.name))))
   }
  }
 }
 console.log({foot,tail,join,minCapeArea})
 assert(Number.isFinite(minCapeArea)&&minCapeArea>0,'Inverted cape triangle')
 assert(Math.max(foot,tail,join)<.001)
 fs.writeFileSync(root+'check.json',JSON.stringify({stages,foot,tail,join,minCapeArea,start,release,end},null,2))
}
// Rebuild the v080 focus from the new wrists, retaining the original
// spin, trails and release timing sampled from Instrument.cs.
function wheelCenter(sk,f){
 const far=sk.findBone('far_hand'),near=sk.findBone('near_hand')
 const a=f.near==='quill'?-97*Math.PI/180:0
 const tip=near.localToWorld({x:115*Math.cos(a),y:115*Math.sin(a)})
 const palm=far.localToWorld({x:100,y:16}),home=far.localToWorld({x:60,y:38})
 home.y+=159-6*Math.sin(f.Time*Math.PI/2)
 const mix=(a,b,t)=>a+(b-a)*t
 return [mix(home.x,mix((tip.x+palm.x)/2+116,palm.x+30,f.Pulse),f.Ready),
         mix(home.y,mix((tip.y+palm.y)/2,palm.y+110,f.Pulse),f.Ready)]
}
async function render(first,last,stills=false){
 const {sk,pose,pt}=actor(),view=await renderer(dest,sk,C,loadImage,s,true,[W/s,H/s,X/s,Y/s])
 const cv=C(W*2,H),g=cv.getContext('2d'),bg=C(W*2,H),b=bg.getContext('2d')
 const layer=C(W,H),l=layer.getContext('2d'),px=l.createImageData(W,H)
 function draw(i,kind,x,y){
  px.data.set(inflateSync(fs.readFileSync(root+'score/'+i+'.'+kind)))
  l.putImageData(px,0,0)
  g.drawImage(layer,x,y)
 }
 b.fillStyle='#101522';b.fillRect(0,0,W*2,H)
 for(let j=0;j<2;j++){
  const mid=W*(j+.5),grad=b.createRadialGradient(mid,H*.48,10,mid,H*.48,W*.75)
  grad.addColorStop(0,'#42465e');grad.addColorStop(1,'#171d2f')
  b.fillStyle=grad;b.fillRect(j*W+3,0,W-6,H)
  b.fillStyle='#101526aa';b.beginPath();b.ellipse(j*W+X-28,Y,240*s,12,0,0,2*Math.PI);b.fill()
  b.textAlign='center';b.font='bold 23px Microsoft YaHei'
  b.fillStyle=j?'#f8d7a4':'#cad4ed'
  b.fillText((j?'新版':'原版')+' Lord   /   '+title,mid,36)
 }
 for(let i=first;i<last;i++){
  if(stills&&![0,24,42,52,78,90,93,97,113,131,150].includes(i))continue
  g.drawImage(bg,0,0)
  draw(i,'body',0,0)
  pose(i)
  g.drawImage(view.raster(),W,0)
  const [x,y]=skill?wheelCenter(sk,frames[i]):pt('far_hand'),[u,v]=skill?frames[i].orb:frames[i].wrist
  draw(i,'orb',W+Math.round(s*(x-u)),Math.round(s*(v-y)))
  if(stills)fs.writeFileSync(root+'sample-'+i+'.png',cv.toBuffer('image/png'))
  else fs.writeFileSync(root+'frames/'+String(i).padStart(3,'0')+'.jpg',cv.toBuffer('image/jpeg',97))
 }
}
if(rapid)await build()
else if(mode==='chunk')await render(+process.argv[3],+process.argv[4])
else if(mode!=='page'){
 await build();verify()
 if(mode==='stills')await render(0,N,true)
}
if(mode==='video'||mode==='render'){
 fs.mkdirSync(root+'frames',{recursive:true})
 const workers=6
 await Promise.all(Array.from({length:workers},async (_,k)=>{
  const task=spawn(process.execPath,[fileURLToPath(import.meta.url),'chunk',k*N/workers,(k+1)*N/workers,...(skill?['--skill']:[])],{stdio:'inherit'})
  assert.equal((await once(task,'close'))[0],0)
 }))
 execFileSync(ff,['-loglevel','error','-y','-framerate','60','-i',root+'frames/%03d.jpg','-frames:v','180','-an','-c:v','libx264','-crf','15','-g','12','-pix_fmt','yuv420p','-movflags','+faststart',root+clip+'.mp4'],{stdio:'inherit'})
}
if(['video','render','page'].includes(mode)){
 const stops=skill?[[15,'起手'],[38,'合手'],[52,'架环'],[87,'松手'],[93,'拨轮'],[100,'加速'],[122,'收势']]:
  [[15,'蓄力'],[52,'抬臂'],[78,'托举'],[87,'松手'],[93,'翻掌'],[97,'敕落'],[131,'收势']]
 const page={title,clip,fps,last:N-1,origin:release,zero:'松手',gesture:skill?'双手':'挥掌',
  arms:JSON.stringify(skill?[276,182,546,410]:[270,55,480,395]),
  cape:JSON.stringify(skill?[314,260,342,278]:[238,144,410,366]),
  cues:stops.map(([f,label])=>'<button data-frame="'+f+'">'+label+'　'+String(f).padStart(3,'0')+'</button>').join('')}
 const html=fs.readFileSync(new URL('./attack.html',import.meta.url),'utf8')
 fs.writeFileSync(root+'index.html',html.replace(/{{(\w+)}}/g,(_,key)=>page[key]))
 if(skill)execFileSync(ff,['-loglevel','error','-y','-framerate','30','-i',root+'frames/%03d.jpg',
  '-filter_complex','split[l][r];[l]crop=546:410:276:182[left];[r]crop=546:410:1136:182[right];[left][right]hstack',
  '-frames:v','180','-an','-c:v','libx264','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',root+'detail.mp4'],{stdio:'inherit'})
 execFileSync(ff,['-loglevel','error','-y','-i',root+clip+'.mp4','-filter_complex','fps=30,scale=860:470:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle','-loop','0',root+clip+'.gif'],{stdio:'inherit'})
}
