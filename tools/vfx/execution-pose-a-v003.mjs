import {createRequire} from 'node:module'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import fs from 'node:fs'
const {createCanvas,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const longer=process.argv.includes('--long'),factor=longer?1.35:1
const root='assets/vfx/execution',dir=root+(longer?'/pose/v004':'/pose/v003'),art=await loadImage(root+'/pose/v001/poses.png')
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
fs.mkdirSync(dir,{recursive:true})
import {swordPose} from './execution-sword-pose.mjs'
const {pose,joints,add,S}=swordPose(createCanvas,art,factor)
// Top-down inset for the slow study only. The rear camera is below the figure.
function plan(g,t){
 const {shoulder,elbow,wrist,sword}=joints(t)
 const unit=longer ? .41 : .49,xy=p=>[(p[0]-1278)*unit,-p[2]*unit]
 g.save();g.translate(810,639)
 g.fillStyle='#1d1b30';g.beginPath();g.roundRect(-134,-163,268,207,15);g.fill()
 g.fillStyle='#ccc7ec';g.font='18px Microsoft YaHei';g.textAlign='center'
 g.fillText('俯视 · 身前',0,-132);g.fillText('背面镜头',0,32)
 g.fillStyle='#958bae';g.beginPath();g.ellipse(0,0,17,8,0,0,Math.PI*2);g.fill()
 g.fillStyle='#e2daff';g.beginPath();g.arc(0,0,8,0,Math.PI*2);g.fill()
 g.lineCap='round';g.strokeStyle='#b5a7e1';g.lineWidth=5;g.beginPath();g.moveTo(...xy(shoulder));g.lineTo(...xy(elbow));g.lineTo(...xy(wrist));g.stroke()
 g.strokeStyle='#ffcd71';g.lineWidth=3;g.beginPath();g.moveTo(...xy(wrist));g.lineTo(...xy(add(wrist,sword.map(v=>v*(157+128*(factor-1))))));g.stroke()
 g.fillStyle='#fff0c2';g.beginPath();g.arc(...xy(wrist),4,0,Math.PI*2);g.fill();g.restore()
}
function encode(name,w,h){
 const p=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',w+'x'+h,'-r','30','-i','-','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',dir+'/'+name+'.mp4'],{stdio:['pipe','inherit','inherit']})
 const done=once(p,'exit')
 return {async push(c){if(!p.stdin.write(c.data()))await once(p.stdin,'drain')},async end(){p.stdin.end();if((await done)[0])throw Error(name)}}
}
if(longer){
 const board=createCanvas(1400,850),b=board.getContext('2d')
 b.fillStyle='#28253c';b.fillRect(0,0,1400,850)
 for(let row=0;row<2;row++){
  b.fillStyle='#ead9ab';b.font='bold 24px Arial';b.fillText(row?'v004   +35%':'v003',28,48+row*425)
  pose(b,.49,414,172+row*425,1.12,row?factor:1)
  pose(b,1.51,1010,172+row*425,1.12,row?factor:1)
 }
 fs.writeFileSync(dir+'/compare.jpg',board.toBuffer('image/jpeg',96))
}
const close=createCanvas(960,720),g=close.getContext('2d'),slow=encode('slow',960,720),sheet=createCanvas(1440,720),s=sheet.getContext('2d')
for(let i=0;i<156;i++){
 let t=i/90;g.fillStyle='#28253c';g.fillRect(0,0,960,720);pose(g,t,430,315,1.78)
 let j=[44,64,73,78,91,136].indexOf(i)
 if(j>=0)s.drawImage(close,j%3*480,Math.floor(j/3)*360,480,360)
 plan(g,t);await slow.push(close)
}
await slow.end();fs.writeFileSync(dir+'/motion.jpg',sheet.toBuffer('image/jpeg',95))
const w=1920,h=1080,scene=createCanvas(w,h),ctx=scene.getContext('2d'),im=ctx.createImageData(w,h),movie=encode('scene',w,h)
const reader=spawn(ff,['-loglevel','error','-i',root+'/rift/v007/rift.mp4','-f','rawvideo','-pix_fmt','rgba','pipe:1'],{stdio:['ignore','pipe','inherit']})
let used=0,i=0
for await(const chunk of reader.stdout){
 let off=0
 while(off<chunk.length){
  let n=Math.min(chunk.length-off,im.data.length-used);im.data.set(chunk.subarray(off,off+n),used);off+=n;used+=n
  if(used===im.data.length){
   ctx.putImageData(im,0,0);ctx.save();ctx.filter='brightness('+(.87-.40*S(.8,2.7,i/30))+')'
   pose(ctx,i/30,984,517,168/312);ctx.restore()
   if(i===143)fs.writeFileSync(dir+'/open.jpg',scene.toBuffer('image/jpeg',95))
   await movie.push(scene);i++;used=0
  }
 }
}
await movie.end();if(i!==156)throw Error('Frame count '+i)
