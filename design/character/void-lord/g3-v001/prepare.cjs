// Local file:// pages cannot read pixels from a file image. Embed the unmodified PNG streams as local data URLs.
const fs=require('node:fs'),path=require('node:path')
const dir=path.resolve(__dirname,'../../../../assets/character/lord/void/g3-v001')
fs.mkdirSync(path.join(dir,'derived'),{recursive:true})
const data={}
for(const [key,file] of Object.entries({g3:'source/figure.png',eye:'../../../../expressions/hand/v004/export/divine.png'})){
 data[key]='data:image/png;base64,'+fs.readFileSync(path.join(dir,file)).toString('base64')
}
fs.writeFileSync(path.join(dir,'derived/inputs.js'),'window.lordInputs='+JSON.stringify(data)+';\n')
// Keep the shipped Lord rig read-only. Copy only the local 20 Hz idle channels used by G3.
const idle=JSON.parse(fs.readFileSync(path.resolve(dir,'../../rig/current/export/regent-study.spine-json'))).animations.idle_loop.bones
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
fs.writeFileSync(path.join(dir,'derived/idle-tracks.js'),'window.lordIdle='+JSON.stringify(tracks)+';\n')
