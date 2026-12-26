// Bake local channels, attachment indices and weights only. The battle actor
// supplies live attack/skill deltas. Never sample the body into a frame sheet.
import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import * as S from '../../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js'
import {paintGuardHand} from '../guard-hand-v030.mjs'
import {wing} from '../wings-v032.mjs'
import {orb} from '../../vfx/orrery-orb.mjs'
const {createCanvas:C,Path2D}=createRequire(import.meta.url)('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const release=process.argv.includes('--packed')
const base='build/lord-flow-c1/export/regent-study',out=release?'build/lord-081/':'build/lord-live/'
fs.mkdirSync(out,{recursive:true})
const json=JSON.parse(fs.readFileSync(base+'.spine-json'))
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(fs.readFileSync(base+'.atlas','utf8')))).readSkeletonData(json)
const sk=new S.Skeleton(data),meshes=[],lookup=new Map()
const joints=sk.bones.map(b=>b.data.name),slots=sk.slots.map(b=>b.data.name)
const parents=sk.bones.map(b=>b.parent?.data.index??-1)
for(const [i,b] of sk.bones.entries())assert(parents[i]<i&&!b.shearX&&!b.shearY)
for(const {slotIndex,name,attachment:a} of data.defaultSkin.getAttachments()){
 const uv=Array.from(a.uvs),indices=Array.from(a.triangles??[0,1,2,2,3,0]),weights=[],v=a.vertices??a.offset
 let k=0,j=0
 for(let i=0;i<uv.length;i+=2){
  const n=a.bones?a.bones[k++]:1
  weights.push(n)
  for(let t=0;t<n;t++)weights.push(a.bones?a.bones[k++]:sk.slots[slotIndex].bone.data.index,v[j++],v[j++],a.bones?v[j++]:1)
 }
 assert.equal(j,v.length)
 lookup.set(a,meshes.length)
 meshes.push({slot:slotIndex,name,uv,indices,weights})
}
const clips={}
for(const anim of data.animations){
 const name=anim.name
 if(['attack','skill'].includes(name))continue
 const fps=name==='idle_loop'?30:60,count=Math.round(anim.duration*fps)+1
 const keys=[],channels=new Float32Array(count*joints.length*5)
 const raw=json.animations[name]
 for(let i=0;i<count;i++){
  const time=i/fps
  sk.setToSetupPose()
  anim.apply(sk,-1,time+.000001,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn)
  const eyes=data.findAnimation(name+'_eyes')
  if(eyes&&time<=eyes.duration)eyes.apply(sk,-1,time+.000001,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn)
  let p=i*joints.length*5
  for(const b of sk.bones){
   const d=b.data,base=name==='idle_loop'
   channels[p++]=b.x-(base?0:d.x)
   channels[p++]=b.y-(base?0:d.y)
   channels[p++]=(b.rotation-(base?0:d.rotation))*Math.PI/180
   channels[p++]=b.scaleX-(base?0:d.scaleX)
   channels[p++]=b.scaleY-(base?0:d.scaleY)
  }
  const parts=sk.slots.map(slot=>{
   const n=slot.data.name
   if(name!=='idle_loop'&&!raw.slots?.[n]&&!(n==='lids'&&eyes&&time<=eyes.duration))return -2
   return lookup.get(slot.getAttachment())??-1
  })
  keys.push([...parts,...sk.drawOrder.map(s=>s.data.index)])
 }
 clips[name]={fps,keys,channels:Buffer.from(channels.buffer).toString('base64')}
}
const blobs=[]
function blob(b){const h=Buffer.alloc(4);h.writeUInt32LE(b.length);blobs.push(h,b)}
blob(Buffer.from(JSON.stringify({joints,parents,slots,meshes,clips})))
function image(key,b){blob(Buffer.from(key));blob(b)}
if(release)image('floor',fs.readFileSync(out+'shadow.png'))
else image('atlas',fs.readFileSync(base+'.png'))
for(let i=0;i<=24;i++){
 const c=C(260,300),g=c.getContext('2d'),u=i/24
 g.translate(85,200);g.rotate(.09*u);paintGuardHand(g,Path2D,u)
 image('hand'+i,c.toBuffer('image/png'))
}
const clamp=x=>Math.max(0,Math.min(1,x))
function curve(t,...p){
 for(let i=2;i<p.length;i+=2)if(t<p[i]){
  const u=clamp((t-p[i-2])/(p[i]-p[i-2]))
  return p[i-1]+(p[i+1]-p[i-1])*u*u*(3-2*u)
 }
 return p.at(-1)
}
for(let i=0;i<=36;i++){
 const align=[0,3,6,2,5,7,1,4].map(j=>curve(i/30-j*.012,.08,0,.31,1,.65,1,1.14,0))
 image('guard'+i,orb(8.8+i/30,8,2,0,align).toBuffer('image/png'))
}
for(let i=6;i<=48;i++){
 const t=i/30,c=C(640,376),g=c.getContext('2d')
 const fan=curve(t,.31,0,.72,1,.91,.98,1.02,.97,1.49,0)
 const arm=curve(t,.23,0,.64,1,.85,.97,1.06,.95,1.57,0)
 const settle=curve(t,.28,0,.54,-.42,.76,.33,1.03,0,1.46,.45,1.64,0)
 const delay=curve(t,.22,0,.48,.09,.71,0,1.05,0,1.32,-.07,1.54,0)
 g.translate(320,192);g.scale(.5,.5)
 wing(g,3,14,1,clamp(arm-delay),clamp(fan-delay),settle,1,fan)
 wing(g,-30,12,-1,arm,fan,settle,1,fan)
 image('power'+i,c.toBuffer('image/png'))
}
blob(Buffer.alloc(0))
const bundle=gzipSync(Buffer.concat(blobs))
fs.writeFileSync(out+'lord.bin',bundle)
console.log({joints:joints.length,meshes:meshes.length,bytes:bundle.length})
