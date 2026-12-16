import fs from 'node:fs';
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url),{createCanvas}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const dir=process.argv[2],c=createCanvas(1024,896),g=c.getContext('2d');
const fx=req('../vfx/celestial/pulse.js')(g,null,null,createCanvas,true),rows=[];
function frame(id,paint){
 g.save();g.translate(512,448);paint();g.restore();
 const rgba=c.data();let l=c.width,r=-1,t=c.height,b=-1;
 for(let j=0,k=3;j<c.height;j++)for(let i=0;i<c.width;i++,k+=4){
  if(!rgba[k])continue;
  l=Math.min(l,i);r=Math.max(r,i);t=Math.min(t,j);b=j;
 }
 if(r<0)l=r=512,t=b=448;
 const w=(r-l+8)&~3,h=(b-t+8)&~3,name='pulse'+id+'.sheet';
 const tile=createCanvas(w,h);
 tile.getContext('2d').drawImage(c,2-l,2-t);
 fs.writeFileSync(dir+'/'+name,tile.toBuffer('image/png'));
 rows.push([0,id,name,l-514,t-450,1,0,w,h].join('\t'));
 g.clearRect(0,0,c.width,c.height);
}
// Animate the corona separately from radius, so hits can follow the game clock.
for(let i=0;i<48;i++)frame(i,()=>fx.sun(i*25,96,1,0));
for(let i=0;i<=16;i++)frame(100+i,()=>fx.shell({R:360,f:1,v:i*30}));
for(let i=0;i<=15;i++)frame(200+i,()=>fx.collapse(-225+i*16));
for(let i=0;i<=37;i++)frame(300+i,()=>{g.translate(-918,-452);fx.ground(i*1000/60)});
for(const [base,lead] of [[400,122],[500,267]])for(let i=0;i<=24;i++)
 frame(base+i,()=>{g.translate(-634,-292);fx.seed((lead+35)*i/24,lead)});
frame(600,()=>{g.rotate(-.36);fx.ray('#fffdf4',0,0,238,6);fx.ray('#fffdf4',0,0,6,151)});
frame(601,()=>fx.glow(0,0,382,102,'#ffebc4',.34));
frame(602,()=>{g.rotate(-.36);fx.glow(0,0,89,19,'#ffdb84',.5);fx.ray('#fffdf4',0,0,72,2);fx.ray('#fffdf4',0,0,2,13)});
// One sweep of the magnetic axis, sampled at three jet intensities.
const pulsar=req('../vfx/celestial/pulse.js')(g,null,null,createCanvas,true,req('../vfx/celestial/pulsar.js'));
for(let level=0;level<3;level++)for(let i=0;i<40;i++)
 frame(700+level*40+i,()=>pulsar.sun(i*2*Math.PI/(40*.0067),96,1,level/2));
fs.writeFileSync(dir+'/pulse.tsv',rows.join('\n')+'\n');
