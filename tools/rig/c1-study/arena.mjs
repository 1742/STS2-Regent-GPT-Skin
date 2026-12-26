// Run after sequence.py with node tools/rig/c1-study/stage.mjs queue --arena
import fs from 'node:fs'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {spawn} from 'node:child_process'
const req=createRequire(import.meta.url)
const {createCanvas,loadImage}=req('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
export async function battlefield(){
 const dir='build/c1-motion/queue/'
 const base=await loadImage('assets/vfx/shared/arena/v001/export/arena.png')
 const screen=createCanvas(1280,720),g=screen.getContext('2d')
 const half=createCanvas(624,450),h=half.getContext('2d')
 h.imageSmoothingEnabled=true
 h.imageSmoothingQuality='low'
 const shot=req('../../vfx/celestial/stardust.js')(g,base,createCanvas(1,1),createCanvas)
 const fires=Object.entries(JSON.parse(fs.readFileSync(dir+'attack.json'))).filter(([,cue])=>cue==='fire').map(([i])=>Number(i))
 const total=JSON.parse(fs.readFileSync(dir+'frames.json')).length
 const ff=spawn('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',
  ['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','30','-i','pipe:0','-an','-vcodec','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',dir+'arena.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=once(ff,'close')
 let frame=0
 g.imageSmoothingEnabled=true
 g.imageSmoothingQuality='low'
 return async actor=>{
  const index=fires.findLastIndex(f=>f<=frame)
  const elapsed=frame-fires[index]
  if(index>=0&&elapsed<24)shot(elapsed*1000/30,1,145,index%2?'far':'near',4+index)
  else g.drawImage(base,0,0)
  // Original idle spans y=286..488, centred over the 75/75 bar.
  const scale=203/750
  h.clearRect(0,0,624,450)
  h.drawImage(actor,0,0,624,450)
  g.drawImage(half,320-594*scale,486-841*scale,actor.width*scale,actor.height*scale)
  if([5,158,430].includes(frame))fs.writeFileSync(dir+'arena'+frame+'.png',screen.toBuffer('image/png'))
  if(!ff.stdin.write(Buffer.from(screen.data())))await once(ff.stdin,'drain')
  if(++frame===total){
   ff.stdin.end()
   const [code]=await done
   if(code!==0)throw new Error('ffmpeg exit '+code)
  }
 }
}
