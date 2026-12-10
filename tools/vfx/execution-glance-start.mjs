// 抬眼特写 glance/v001 首帧：atlas/v001 glance 抠绿，叠在 wide/v005 隧道夜空的右上局部（无日蚀），1792×1024 给视频模型
import fs from 'node:fs'
import {createRequire} from 'node:module'
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const {max,min}=Math,sat=x=>max(0,min(1,x))
const W=1792,H=1024,c=C(W,H),g=c.getContext('2d')
const sky=await loadImage('.godot/structure/ref/sky.png'),im=await loadImage('assets/vfx/execution/atlas/v001/source/glance.png')
// 夜空：取洞口右上的星轨，放大并轻微虚化，像长焦背景
g.filter='blur(3px)';g.drawImage(sky,780,40,520,297,-20,-12,W+40,H+24);g.filter='none'
g.fillStyle='rgba(2,2,10,.25)';g.fillRect(0,0,W,H)
const k=C(im.width,im.height),q=k.getContext('2d');q.drawImage(im,0,0);const d=q.getImageData(0,0,im.width,im.height),p=d.data
for(let i=0;i<p.length;i+=4){const lead=p[i+1]-max(p[i],p[i+2]);p[i+3]=sat((70-lead)/40)*255;if(lead>0)p[i+1]=max(p[i],p[i+2])+lead*.15}
q.putImageData(d,0,0)
const s=1.12,w=im.width*s,h=im.height*s;g.drawImage(k,W*.47-w/2,H-h+60,w,h)
fs.writeFileSync('assets/vfx/execution/glance/v001/start.png',c.toBuffer('image/png'))
console.log('ok')
