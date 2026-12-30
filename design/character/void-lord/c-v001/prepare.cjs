// Preserve local file:// readback for the stage and its battle overlay.
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'../../../../assets')
const dir=path.join(root,'character/lord/void/c-v001/derived')
const png=file=>'data:image/png;base64,'+fs.readFileSync(path.join(root,file)).toString('base64')
fs.mkdirSync(dir,{recursive:true})
fs.writeFileSync(path.join(dir,'scene.js'),'window.cInputs='+JSON.stringify({
 ruins:png('character/lord/void/scenes-v001/source/C.png'),
 forest:png('vfx/shared/arena/v001/export/arena.png')
})+';\n')
