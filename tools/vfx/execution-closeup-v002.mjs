import fs from 'node:fs'
import {createRequire} from 'node:module'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const {createCanvas,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const root='assets/vfx/execution',dir=root+'/closeup/v002',ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
const W=1280,H=720,sheet=createCanvas(1440,540),b=sheet.getContext('2d')
let c=createCanvas(W,H),g=c.getContext('2d')
const turn=await loadImage(dir+'/turn.png')
const out=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','30','-i','pipe:0','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',dir+'/A.mp4'],{stdio:['pipe','inherit','inherit']})
const done=once(out,'exit')
let frame=0
async function push(){
 const j=[115,129,140,147,158,176].indexOf(frame++)
 if(j>=0)b.drawImage(c,j%3*480,Math.floor(j/3)*270,480,270)
 if(!out.stdin.write(c.data()))await once(out.stdin,'drain')
}
async function read(path,w,h,count,paint){
 const p=spawn(ff,['-loglevel','error','-i',path,'-frames:v',String(count),'-f','rawvideo','-pix_fmt','rgba','pipe:1'],{stdio:['ignore','pipe','inherit']})
 const end=once(p,'exit'),im=g.createImageData(w,h)
 let n=0,i=0
 for await(const buf of p.stdout){
  let off=0
  while(off<buf.length){
   let len=Math.min(buf.length-off,im.data.length-n)
   im.data.set(buf.subarray(off,off+len),n);off+=len;n+=len
   if(n===im.data.length){paint(im,i++);await push();n=0}
  }
 }
 if((await end)[0]||i!==count)throw Error(path)
}
await read(root+'/closeup/v001/A.mp4',W,H,123,im=>g.putImageData(im,0,0))
// Four storyboard angles. Pass the right cheek, let the hair fill the
// foreground, then pull away behind the horns. Keep her sword at rest.
c=createCanvas(W,H);g=c.getContext('2d')
g.imageSmoothingQuality='high'
for(const [id,n,z0,z1,x0,x1,y] of [[0,12,1.02,1.19,.68,.16,.52],[1,9,1.16,1.38,.89,.04,.49],[2,9,1.47,1,.59,.55,.42],[3,7,1.72,1,.50,.50,.22]]){
 let w=turn.width/2,h=turn.height/2,sw=Math.min(w-12,(h-12)*16/9),sh=sw*9/16
 for(let j=0;j<n;j++){
  let t=j/(n-1),z=z0+(z1-z0)*t
  let x=id%2*w+(w-sw)/2+(sw-sw/z)*(x0+(x1-x0)*t)
  g.drawImage(turn,x,Math.floor(id/2)*h+(h-sh)/2+(sh-sh/z)*y,sw/z,sh/z,0,0,W,H)
  await push()
 }
}
// Pull back on the actual pose shot and settle before the first cut of light.
const wide=createCanvas(1920,1080),ctx=wide.getContext('2d')
await read(root+'/pose/v004/scene.mp4',1920,1080,156,(im,i)=>{
 ctx.putImageData(im,0,0);g.clearRect(0,0,W,H)
 const t=Math.min(1,i/16),z=Math.exp(Math.log(3.65)*(1-t)**1.65)
 const w=1920/z,h=1080/z
 g.drawImage(wide,(1920-w)*.51,(1080-h)*(.49+.025*t),w,h,0,0,W,H)
})
out.stdin.end();if((await done)[0]||frame!==316)throw Error('encode')
fs.writeFileSync(dir+'/bridge.jpg',sheet.toBuffer('image/jpeg',96))
