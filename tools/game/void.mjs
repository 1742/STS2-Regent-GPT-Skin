// Bake only the membrane and ribs. Runtime draws stars at the exported
// moving anchors, so spending a charge never restarts the wing animation.
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {wing} from '../rig/wings-v032.mjs';
const req=createRequire(import.meta.url),{createCanvas:C}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const out=process.argv[2]+'/',c=C(400,216),g=c.getContext('2d'),bake={};
const render=req('../vfx/shared/wings.js')(g,C,wing,null,null,{},false,bake);
const page=C(2000,1944),ctx=page.getContext('2d'),rows=[];
let n=0;
function flush(){fs.writeFileSync(out+'wing'+Math.floor((n-1)/45)+'.sheet',page.toBuffer('image/png'));ctx.clearRect(0,0,2000,1944)}
function series(key,count,sample){
 for(let i=0;i<count;i++){
  const u=i/(count-1),x=n%5*400,y=Math.floor(n%45/5)*216;
  g.clearRect(0,0,400,216);g.save();g.translate(200,118);g.scale(.32,.32);
  render(...sample(u));g.restore();
  if(bake.points.length!==32)throw Error(key+' missing anchors');
  ctx.drawImage(c,x,y);
  rows.push([key,Math.floor(n/45),x,y,bake.fan,...bake.points].join('\t'));
  if(++n%45===0)flush()
 }
}
series('enter',39,u=>[.22+1.48*u,0,.22+1.48*u,0]);
series('refresh',25,u=>[0,u,10,0]);
for(const lit of [0,1]){
 series('open'+lit,25,u=>[0,lit,10,u]);
 series('idle'+lit,33,u=>[2.3*u-1.15,lit,10,0])
}
if(n%45)flush();
fs.writeFileSync(out+'wing.tsv',rows.join('\n')+'\n');
const s=C(128,128),p=s.getContext('2d');
for(const [r,col] of [[56,'#9481ff'],[31,'#ffdc84']]){
 const f=p.createRadialGradient(64,64,0,64,64,r);
 f.addColorStop(0,col);f.addColorStop(1,col+'00');p.fillStyle=f;p.fillRect(0,0,128,128)
}
for(const [r,col] of [[27,'#fff2ad'],[19,'white']]){
 p.beginPath();
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,d=i%2?r*.22:r;
  p.lineTo(64+.72*d*Math.cos(a),64+d*Math.sin(a))
 }
 p.fillStyle=col;p.fill()
}
fs.writeFileSync(out+'wing-star.sheet',s.toBuffer('image/png'));
