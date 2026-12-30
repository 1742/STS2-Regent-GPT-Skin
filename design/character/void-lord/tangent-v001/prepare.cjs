// Bundle local byte streams to support file:// Canvas sampling.
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'../../../../assets')
const dir=path.join(root,'character/lord/void/tangent-v001/derived')
const png=file=>'data:image/png;base64,'+fs.readFileSync(path.join(root,file)).toString('base64')
fs.mkdirSync(dir,{recursive:true})
fs.writeFileSync(path.join(dir,'stage.js'),'window.tangentInputs='+JSON.stringify({
 paper:png('character/lord/void/scenes-v002/source/C.png'),
 arena:png('vfx/shared/arena/v001/export/arena.png')
})+';\n')
