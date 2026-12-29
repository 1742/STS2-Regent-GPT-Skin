// Run from the repository root. Bake only the short lead-in with the project's live rig.
import fs from 'node:fs'
import {createRequire} from 'node:module'
import * as S from '../../../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js'
import {renderer} from '../../../../tools/rig/raster.mjs'
import {orb} from '../../../../tools/vfx/orrery-orb.mjs'
const {createCanvas,loadImage}=createRequire(import.meta.url)('../../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const base='assets/character/astra/rig/current/export/regent-study'
const atlas=new S.TextureAtlas(fs.readFileSync(base+'.atlas','utf8'))
const rig=new S.Skeleton(new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(JSON.parse(fs.readFileSync(base+'.spine-json'))))
const anim=rig.data.findAnimation('idle_loop')
const {raster}=await renderer(base,rig,createCanvas,loadImage,.375,true,[1472,1632,688,1576])
const frames=[]
let x,y
for(let i=-30;i<66;i++){
 const t=8+i/30
 rig.setToSetupPose()
 anim.apply(rig,-1,t,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn)
 rig.updateWorldTransform(S.Physics.update)
 const b=rig.findBone('orb_anchor'),tx=b.worldX*.1365,ty=102.5-b.worldY*.1365+(-32.53+1.29*Math.sin(t*Math.PI/2))*.1365/.205
 const k=1-Math.exp(-1/30/.075)
 x=x==null?tx:x+k*(tx-x);y=y==null?ty:y+k*(ty-y)
 if(i<0)continue
 const p=Math.min(1,Math.max(0,(i-45)/14))
 const rings=orb(t,8,2,p*.78,null,p,1+.48*p)
 frames.push({x,y,body:raster().toDataURL('image/webp',.96),rings:rings.toDataURL('image/png'),size:rings.width/4*.1365/.205})
}
fs.mkdirSync('assets/character/lord/void/g3-v001/derived',{recursive:true})
fs.writeFileSync('assets/character/lord/void/g3-v001/derived/astra-entry.js','window.astraEntry='+JSON.stringify({frames})+';\n')
console.log(frames.length,frames[45].x,frames[45].y)
