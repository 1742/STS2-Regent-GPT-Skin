import {createRequire} from 'node:module'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const {createCanvas,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const d='assets/vfx/execution/sanctuary/v002/',im=await loadImage(d+'wide.png'),c=createCanvas(1280,720),g=c.getContext('2d')
const p=spawn('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','30','-i','-','-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',d+'push.mp4'],{stdio:['pipe','inherit','inherit']})
const done=once(p,'exit')
g.imageSmoothingQuality='high'
for(let n=0;n<90;n++){
 const t=Math.min(1,Math.max(0,(n-10)/63)),u=t*t*(3-2*t),z=1.14*Math.pow(5.1/1.14,u)
 const x=.257-(.25+.20*u)/z,y=.497-(.423-.14*u)/z
 g.drawImage(im,x*im.width,y*im.height,im.width/z,im.height/z,0,0,1280,720)
 if(!p.stdin.write(c.data()))await once(p.stdin,'drain')
}
p.stdin.end();if((await done)[0])throw Error('encode failed')
