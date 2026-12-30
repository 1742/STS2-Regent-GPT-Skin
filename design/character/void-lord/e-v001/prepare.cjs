// Bundle the original transparent PNGs for Canvas readback on file://.
const path=require('node:path'),fs=require('node:fs')
const root=path.resolve(__dirname,'../../../../assets/character/lord/void')
const dir=path.join(root,'e-v001/derived')
const images={}
for(const id of 'ED'){
 const f=path.join(root,id==='D'?'forms-v001':'forms-v002','source',id+'.png')
 const png=fs.readFileSync(f)
 if(png.readUInt32BE(16)!==1024||png.readUInt32BE(20)!==1536)throw Error('Check anchors: '+id)
 images[id]='data:image/png;base64,'+png.toString('base64')
}
fs.mkdirSync(dir,{recursive:true})
fs.writeFileSync(path.join(dir,'actors.js'),'window.lordInputs='+JSON.stringify(images)+';\n')
