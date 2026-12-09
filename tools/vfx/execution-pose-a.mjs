import {createRequire} from 'node:module'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import fs from 'node:fs'
const {createCanvas,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const root='assets/vfx/execution',dir=root+'/pose/v002',art=await loadImage(root+'/pose/v001/poses.png')
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
const rad=Math.PI/180,S=(a,b,t)=>{let u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
function part(points){
 const c=createCanvas(480,340),g=c.getContext('2d');g.translate(-1050,0);g.beginPath()
 for(let [x,y] of points)g.lineTo(x,y)
 g.closePath();g.clip();g.drawImage(art,0,0);return c
}
const body=part([[1050,0],[1300,0],[1300,74],[1291,88],[1296,98],[1340,320],[1050,337]])
const upper=part([[1280,75],[1319,72],[1319,90],[1291,90],[1280,84]])
const fore=part([[1313,71],[1349,70],[1349,89],[1313,90]])
const blade=part([[1348,60],[1518,20],[1518,65],[1350,114],[1348,114]])
function pose(g,t,x,y,scale){
 const lift=S(.52,.974,t),elbow=S(.57,1.01,t),snap=S(.635,1.016,t),settle=S(1.018,1.41,t),wind=S(.04,.5,t)
 let a=52+9*wind-68*lift+7*settle,b=66+7*wind-83*elbow+10*settle,c=95+8*wind-113*snap+10*settle
 g.save();g.translate(x,y+scale*1.7*Math.sin(t*3));g.scale(scale,scale)
 g.rotate(rad*(3*wind-5*lift+2*settle));g.translate(-1278,-125)
 g.save();g.translate(1290,82);g.rotate(rad*a)
 g.drawImage(upper,-240,-82)
 g.fillStyle='#32263e';g.beginPath();g.arc(26,0,5.5,0,Math.PI*2);g.fill()
 g.translate(26,0);g.rotate(rad*(b-a));g.drawImage(fore,-266,-82)
 g.translate(33,-4);g.rotate(rad*(c-b));g.drawImage(blade,-299,-78);g.restore()
 g.drawImage(body,1050,0);g.restore()
}
function encode(name,w,h){
 const p=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',w+'x'+h,'-r','30','-i','-','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',dir+'/'+name+'.mp4'],{stdio:['pipe','inherit','inherit']})
 const done=once(p,'exit')
 return {async push(c){if(!p.stdin.write(c.data()))await once(p.stdin,'drain')},async end(){p.stdin.end();if((await done)[0])throw Error(name)}}
}
const close=createCanvas(960,720),g=close.getContext('2d'),slow=encode('slow',960,720),sheet=createCanvas(1440,720),s=sheet.getContext('2d')
for(let i=0;i<156;i++){
 let t=i/90;g.fillStyle='#28253c';g.fillRect(0,0,960,720);pose(g,t,430,315,1.78)
 let j=[44,62,71,79,92,136].indexOf(i)
 if(j>=0)s.drawImage(close,j%3*480,Math.floor(j/3)*360,480,360)
 await slow.push(close)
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
