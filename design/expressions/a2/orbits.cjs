// Offline comparison. Only the two curved gold lines vary between columns.
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const path=require('node:path')
const {createCanvas,loadImage,GlobalFonts,Path2D}=require('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const {inputs,render:plain,keys,root}=require('../../../tools/game/a2.cjs')
function render(input,dy=0){
 return plain(input,(line,ink,gold)=>{
  const top = new Path2D('M134 61')
  top.quadraticCurveTo(306,22-dy,529,48)
  top.quadraticCurveTo(752,74+dy,656,55)
  const bottom = new Path2D('M52 343')
  bottom.quadraticCurveTo(100,391+dy,368,340)
  bottom.quadraticCurveTo(525,308+dy,616,317)
  for(const curve of [top,bottom]){line(curve,ink,4);line(curve,gold,2)}
 })
}
const ffmpeg=path.resolve(__dirname,'../../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
async function main(){
 const all=await inputs()
 const set=['ponder','smug','joy'].map(key=>all[keys.indexOf(key)])
 const gal=await loadImage(path.join(root,'hp/v003/export/galaxy.png'))
 GlobalFonts.registerFromPath('C:/Windows/Fonts/msyh.ttc','ya')
 const board=createCanvas(1080,676),g=board.getContext('2d')
 g.imageSmoothingQuality='high'
 g.fillStyle='#171729'
 g.fillRect(0,0,1080,676)
 g.font='22px ya'
 g.textAlign='center'
 const still=set.map(x=>render(x))
 for(const [j,title] of ['静止','轻摆','大幅摆动'].entries()){
  g.fillStyle=j===1?'#ffe0a0':'#dbd5ee'
  g.fillText(title,180+360*j,39)
 }
 const fps=30
 const enc=spawn(ffmpeg,['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1080x676','-r',String(fps),'-i','-','-c:v','libx264','-preset','fast','-crf','13','-pix_fmt','yuv420p','-movflags','+faststart','orbits.mp4'],{cwd:__dirname,stdio:['pipe','ignore','inherit']})
 const done=once(enc,'close')
 for(let frame=0;frame<8*fps;frame++){
  const a=frame*Math.PI*2/(fps*8)
  g.fillStyle='#171729'
  g.fillRect(0,54,1080,622)
  for(const [j,amount] of [0,10,28].entries()){
   for(const [r,input] of set.entries()){
    const panel=j===0?still[r]:render(input,amount*Math.sin(a*2))
    g.save()
    g.translate(10+j*360,58+r*204)
    g.scale(340/720,340/720)
    g.drawImage(panel,0,0)
    g.translate(656,60)
    g.rotate(a)
    g.drawImage(gal,-60,-60)
    g.restore()
   }
  }
  if(!enc.stdin.write(board.data()))await once(enc.stdin,'drain')
 }
 enc.stdin.end()
 if((await done)[0])throw Error('video encode failed')
}
main().catch(e=>{console.error(e);process.exitCode=1})
