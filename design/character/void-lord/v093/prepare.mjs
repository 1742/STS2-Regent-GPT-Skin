// Run from the repository root. Bake only the short lead-in with the project's live rig.
import fs from 'node:fs'
import {createRequire} from 'node:module'
import * as S from '../../../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js'
import {renderer} from '../../../../tools/rig/raster.mjs'
import {orb} from '../../../../tools/vfx/orrery-orb.mjs'
const {createCanvas,loadImage}=createRequire(import.meta.url)('../../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const dir=fileURLToPath(new URL('../../../../assets/character/lord/void/v093/',import.meta.url))
const dest=path.join(dir,'derived')
fs.mkdirSync(dest,{recursive:true})
function write(file,content){
  if(!fs.existsSync(file)||fs.readFileSync(file,'utf8')!==content)fs.writeFileSync(file,content)
}
const png=name=>'data:image/png;base64,'+fs.readFileSync(path.join(dir,'source',name+'.png')).toString('base64')
const image=fs.readFileSync(path.join(dir,'source/E2.png'))
if(image.readUInt32BE(16)!==1024||image.readUInt32BE(20)!==1536)throw Error('Check E2 anchors')
write(path.join(dest,'actors.js'),'window.lordInputs='+JSON.stringify({E2:png('E2')})+';\n')
write(path.join(dest,'stage.js'),'window.tangentInputs='+JSON.stringify({paper:png('arcade'),arena:png('arena')})+';\n')
const idle=JSON.parse(fs.readFileSync(path.resolve(dir,'source/idle.spine-json'))).animations.idle_loop.bones
const tracks={}
for(const n of 'hip spine chest neck head near_upper near_elbow near_hand far_upper far_elbow far_hand hair1 hair2 hair3 hair4 tail1 tail2 tail3 tail4 front_folds rear_folds left_panel right_panel'.split(' ')){
 const {rotate,translate}=idle[n]
 const save=(name,keys,k)=>{
  if(keys?.length!==481||keys.some((key,i)=>Math.abs((key.time||0)-i/20)>.0001))throw Error(name)
  tracks[name]=keys.slice(0,-1).map(p=>Math.round((p[k]||0)*10000))
 }
 if(rotate?.length>1)save(n,rotate,'value')
 if(translate?.length>1)for(const axis of 'xy')save(n+axis,translate,axis)
}
write(path.join(dir,'derived/idle-tracks.js'),'window.lordIdle='+JSON.stringify(tracks)+';\n')

const base=path.join(dir,'source/astra/regent-study')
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
write(path.join(dest,'astra-entry.js'),'window.astraEntry='+JSON.stringify({frames})+';\n')
console.log(frames.length,frames[45].x,frames[45].y)
