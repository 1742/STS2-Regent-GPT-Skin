import {createRequire} from 'node:module'
import fs from 'node:fs'
const {createCanvas,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const root='assets/vfx/execution',dir=root+'/pose/v001'
const poses=await loadImage(dir+'/poses.png'),sky=await loadImage(root+'/rift/v007/open.jpg')
const board=createCanvas(1440,1482),g=board.getContext('2d')
const write=(c,n)=>fs.writeFileSync(dir+'/'+n+'.jpg',c.toBuffer('image/jpeg',96))
const grid=createCanvas(1536,1024),p=grid.getContext('2d')
p.fillStyle='#29273e';p.fillRect(0,0,1536,1024);p.drawImage(poses,0,0)
const cuts=[[[1050,0],[1536,0],[1536,316],[1360,325],[1050,338]],[[1050,338],[1360,325],[1536,316],[1536,623],[1350,631],[1310,676],[1050,676]],[[1050,676],[1310,676],[1350,631],[1536,623],[1536,1024],[1050,1024]]]
function actor(ctx,i,x,y,height){
 const s=height/[312,300,303][i]
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.translate(-[1278,1276,1271][i],-[125,467,811][i])
 ctx.beginPath();for(const pt of cuts[i])ctx.lineTo(...pt);ctx.closePath();ctx.clip();ctx.drawImage(poses,0,0);ctx.restore()
}
for(let i=0;i<3;i++){
 const id='ABC'[i],y=i*494
 p.font='bold 30px Arial';p.fillStyle='#f9d694';p.fillText(id,34,56+i*338)
 g.fillStyle='#252438';g.fillRect(0,y,576,486);g.fillStyle='#10101a';g.fillRect(0,y+486,1440,8)
 g.fillStyle='#f9d694';g.font='bold 36px Arial';g.fillText(id,28,y+53)
 actor(g,i,254,y+[177,181,211][i],336)
 const scene=createCanvas(1920,1080),h=scene.getContext('2d');h.drawImage(sky,0,0)
 // Same upper torso anchor and body height in all three views.
 h.filter='brightness(0.47)';actor(h,i,984,517,168);h.filter='none'
 write(scene,id);g.drawImage(scene,576,y,864,486)
}
write(grid,'keys');write(board,'compare')
const mini=createCanvas(720,741);mini.getContext('2d').drawImage(board,0,0,720,741);write(mini,'preview')
