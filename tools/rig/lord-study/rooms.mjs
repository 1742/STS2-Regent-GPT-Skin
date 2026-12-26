// New Lord idle for rooms, combat clock and the merchant. All three read
// the same atlas. Reuse only the authored thinking arms and floor ellipse.
import fs from 'node:fs'
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import * as S from '../../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js'
import {renderer} from '../raster.mjs'
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const base='build/lord-flow-c1/export/regent-study',work='build/lord-081/',ref=work+'reference/gpt_regent/shop/shop'
const out=work+'import/gpt_regent/'
fs.mkdirSync(out+'shop',{recursive:true})
execFileSync(process.execPath,['tools/game/shop.mjs','.',work+'reference'])
const read=path=>JSON.parse(fs.readFileSync(path+'.spine-json'))
const j=read(base),old=read(ref)
let atlas=fs.readFileSync(base+'.atlas','utf8').trim()+'\n'
const tex=await loadImage(base+'.png'),arms=await loadImage(ref+'.png')
const c=C(tex.width,tex.height),g=c.getContext('2d')
g.drawImage(tex,0,0)
for(const [name,x,y,w,h,dx,dy] of [['chin',10,2120,340,360,1024,2032],['support',370,2120,340,360,1392,2032],['ground',756,2150,448,60,1024,2416]]){
 assert(!g.getImageData(dx,dy,w,h).data.some((v,i)=>i%4===3&&v))
 g.drawImage(arms,x,y,w,h,dx,dy,w,h)
 atlas+=name+'\nbounds:'+ [dx,dy,w,h].join(',')+'\n'
}
fs.writeFileSync(out+'regent-study.png',c.toBuffer('image/png'))
fs.writeFileSync(out+'regent-study.atlas',atlas)
const {idle_loop,hurt,hurt_eyes}=j.animations
j.animations={idle_loop,hurt,hurt_eyes}
for(const slot of j.slots){
 const parts=j.skins[0].attachments[slot.name]
 for(const name of Object.keys(parts))if(name!==slot.attachment&&slot.name!=='lids')delete parts[name]
 if(!Object.keys(parts).length)delete j.skins[0].attachments[slot.name]
}
function skeleton(rig){
 const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(atlas))).readSkeletonData(rig)
 return new S.Skeleton(data)
}
function pose(sk,clip,t){
 sk.setToSetupPose()
 sk.data.findAnimation(clip).apply(sk,-1,t,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn)
 sk.updateWorldTransform(S.Physics.update)
}
fs.writeFileSync(out+'regent-study.spine-json',JSON.stringify(j))
const idle=skeleton(j)
pose(idle,'idle_loop',9.4)
const view=await renderer(base,idle,C,loadImage,.5,true,[1200,1660,650,1584])
const shadow=view.raster()
const ctx=shadow.getContext('2d')
ctx.globalCompositeOperation='source-in';ctx.fillStyle='white';ctx.fillRect(0,0,600,830)
fs.writeFileSync(work+'shadow.png',shadow.toBuffer('image/png'))
const chest=idle.findBone('chest')
const pivot=chest.worldToLocal(new S.Vector2(94,924))
const arm=/^(near|far)_(upper|sleeve|cuff|hand)$/
for(const b of j.bones){
 if(b.name==='head')b.rotation=-9
 if(b.name==='neck')b.rotation=2
}
for(const s of j.slots)if(arm.test(s.name)){
 delete s.attachment
 delete j.skins[0].attachments[s.name]
 delete idle_loop.slots[s.name]
}
for(const n of ['chin','support','ground']){
 const slot=old.slots.find(s=>s.name===n)
 j.skins[0].attachments[n]=old.skins[0].attachments[n]
 if(n==='ground'){j.slots.unshift(slot);continue}
 j.bones.push({name:n,parent:'chest',x:pivot.x,y:pivot.y,rotation:-chest.getWorldRotationX()})
 j.slots.splice(-1,0,slot)
}
idle_loop.bones.chin=old.animations.relaxed_loop.bones.chin
j.animations={relaxed_loop:idle_loop,die:{slots:Object.fromEntries(j.slots.map(({name})=>[name,{alpha:[{value:1},{time:.25,value:1},{time:1.3,value:0}]}]))}}
const shop=skeleton(j)
const preview=await renderer(out+'regent-study',shop,C,loadImage,.35,true,[1200,1660,650,1584])
const board=C(1260,581),bg=board.getContext('2d')
bg.fillStyle='#393447';bg.fillRect(0,0,1260,581)
for(let i=0;i<=720;i++){
 pose(shop,'relaxed_loop',i/30)
 const at=n=>shop.findBone(n)
 for(const b of ['near_foot','far_foot']){
  const a=at(b),f=idle.findBone(b)
  assert(Math.hypot(a.worldX-f.worldX,a.worldY-f.worldY)<.001)
 }
 for(let k=1;k<=7;k++){
  const a=at('tail'+k),b=at(k===7?'tail_tip':'tail'+(k+1))
  assert(Math.abs(Math.hypot(a.worldX-b.worldX,a.worldY-b.worldY)-a.data.length)<.001)
 }
 if(i%240===0&&i<720)bg.drawImage(preview.raster(),420*i/240,0)
}
pose(shop,'die',1.3)
assert(shop.slots.every(s=>s.color.a===0))
fs.writeFileSync(work+'shop-study.png',board.toBuffer('image/png'))
fs.writeFileSync(out+'shop/shop.spine-json',JSON.stringify(j))
fs.writeFileSync(out+'shop/shop.atlas',atlas.replace('regent-study.png','shop.png'))
console.log('Merchant loop and die verified')
