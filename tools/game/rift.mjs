import fs from 'node:fs';
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url),{createCanvas}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const dir=process.argv[2],c=createCanvas(1600,512),g=c.getContext('2d');
const fx=req('../vfx/celestial/rift.js')(g,null,null,createCanvas),rows=[];
function save(hand,id,x,y){
 const rgba=c.data();let l=c.width,r=-1,t=c.height,b=-1;
 for(let j=0,k=3;j<c.height;j++)for(let i=0;i<c.width;i++,k+=4){
  if(!rgba[k])continue;
  l=Math.min(l,i);r=Math.max(r,i);t=Math.min(t,j);b=j;
 }
 if(r<0)l=r=t=b=0;
 const w=(r-l+8)&~3,h=(b-t+8)&~3,name='rift'+hand+'_'+id+'.sheet';
 const tile=createCanvas(w,h);
 tile.getContext('2d').drawImage(c,2-l,2-t);
 fs.writeFileSync(dir+'/'+name,tile.toBuffer('image/png'));
 rows.push([hand,id,name,l-2-x,t-2-y,1,0,w,h].join('\t'));
 g.clearRect(0,0,c.width,c.height);
}
// Keep the long cut horizontal in texture space. Rotate around the victim in game.
for(let i=-6;i<=50;i++){
 g.save();g.translate(1024,256);fx.cut(i*12.5);g.restore();save(0,i,1024,256);
}
for(let i=0;i<=25;i++){
 fx.palm(i*12.5,850,332);save(1,i,350,332);
}
fs.writeFileSync(dir+'/rift.tsv',rows.join('\n')+'\n');
