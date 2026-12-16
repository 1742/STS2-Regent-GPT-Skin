import fs from 'node:fs';
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url),{createCanvas}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const dir=process.argv[2],c=createCanvas(1280,720),g=c.getContext('2d');
const fx=req('../vfx/celestial/starlight.js')(g,null,null,createCanvas,ctx=>req('../vfx/celestial/projectile.js')(ctx,true,true,true));
const frames=[],path=[];
function save(id,x,y){
 const rgba=c.data();let l=c.width,r=-1,t=c.height,b=-1;
 for(let j=0,k=3;j<c.height;j++)for(let i=0;i<c.width;i++,k+=4){
  if(!rgba[k])continue;
  l=Math.min(l,i);r=Math.max(r,i);t=Math.min(t,j);b=j;
 }
 if(r<0)l=r=t=b=0;
 const w=(r-l+8)&~3,h=(b-t+8)&~3,name='star'+id+'.sheet';
 const tile=createCanvas(w,h);
 tile.getContext('2d').drawImage(c,2-l,2-t);
 fs.writeFileSync(dir+'/'+name,tile.toBuffer('image/png'));
 frames.push([0,id,name,l-2-x,t-2-y,1,0,w,h].join('\t'));
 g.clearRect(0,0,c.width,c.height);
}
// Separate the head and impact so neither stretches with target distance.
g.save();g.translate(320,320);fx.head(.51);g.restore();save(500,320,320);
for(let i=0;i<=30;i++){
 fx.halo(128+i*25,1);save(400+i,310,490);
}
for(let i=0;i<=32;i++){
 fx.impact(640,360,Math.max(0,i*1000/60-38));save(600+i,640,360);
}
for(let lane=0;lane<4;lane++)for(let i=0;i<=34;i++){
 const id=lane*100+i,t=305+(i-17)*1000/60;
 const [x,y,a,k,f]=fx.trail(lane,t);
 path.push([id,x-310,y-490,a,k,f].join('\t'));
 save(id,310,490);
}
for(const [name,rows] of [['star',frames],['star-path',path]])fs.writeFileSync(dir+'/'+name+'.tsv',rows.join('\n')+'\n');
