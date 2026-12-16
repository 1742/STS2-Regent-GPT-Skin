import fs from 'node:fs';
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url),{createCanvas,loadImage}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const {brokenStone,starSunder}=req('../vfx/hammer/stone.js'),motion=req('../vfx/hammer/swing.js');
const parts=brokenStone(await loadImage('assets/vfx/hammer/v007/source/concepts.png'),createCanvas,true);
const dir=process.argv[2],scale=.8,c=createCanvas(1120,672),g=c.getContext('2d'),rows=[];
const fx=req('../vfx/hammer/strike.js')(g,null,null,createCanvas,ctx=>starSunder(ctx,parts,p=>motion(p,true),true));
// Extra margins preserve rising fragments and the far side of the ground wave.
g.scale(scale,scale);g.translate(0,80);
function save(id,x,y){
 const rgba=c.data();let l=c.width,r=-1,t=c.height,b=-1;
 for(let j=0,k=3;j<c.height;j++)for(let i=0;i<c.width;i++,k+=4){
  if(rgba[k]<2)continue;
  l=Math.min(l,i);r=Math.max(r,i);t=Math.min(t,j);b=j;
 }
 if(r<0)l=r=t=b=0;
 const w=(r-l+8)&~3,h=(b-t+8)&~3,name='hammer'+id+'.sheet';
 const tile=createCanvas(w,h);
 tile.getContext('2d').drawImage(c,2-l,2-t);
 fs.writeFileSync(dir+'/'+name,tile.toBuffer('image/png'));
 rows.push([0,id,name,(l-2)/scale-x,(t-2)/scale-80-y,1/scale,0,w,h].join('\t'));
 g.clearRect(0,-80,1400,840)
}
// The preview has 54 ten-ms steps before contact, then 25-ms steps.
// The origin is the caster's feet. Ground effects instead use the contact point.
for(let i=0;i<=96;i++){
 const t=i<=54?10*i:540+25*(i-54);
 if(i<=75){fx.body(t,814,433);save(i,310,490)}
 fx.wake(t,814,433);save(100+i,310,490)
}
for(let i=0;i<=48;i++){
 fx.impact(i*25,690,435);save(200+i,690,435)
}
fs.writeFileSync(dir+'/hammer.tsv',rows.join('\n')+'\n');
console.log('Hammer frames',rows.length)
