// Both guard previews use 720p stage units with the chest 106 units above the floor.
import {createRequire} from 'node:module';
import fs from 'node:fs';
const {createCanvas}=createRequire(import.meta.url)('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');

export function exportWall(out,name,{width,height,ox,oy,length,layers,scale:resolution=1.5,step=1},draw){
 const rows=[],c=createCanvas(width,height),g=c.getContext('2d');
 for(const rear of layers)for(let i=0;i<length;i+=step){
  const scale=typeof resolution==='function'?resolution(i):resolution;
  g.resetTransform();g.clearRect(0,0,c.width,c.height);
  g.translate(ox,oy);g.scale(scale,scale);draw(g,i/60,rear);
  const data=c.data();
  let l=c.width,r=-1,a=c.height,b=-1;
  for(let y=0;y<c.height;y++)for(let x=0,j=y*c.width*4+3;x<c.width;x++,j+=4){
   if(data[j]<3)continue;
   l=Math.min(l,x);r=Math.max(r,x);a=Math.min(a,y);b=Math.max(b,y);
  }
  if(r<0)continue;
  if(l<2||a<2||r>=c.width-2||b>=c.height-2)throw Error('Clipped frame '+i);
  l-=2;a-=2;
  const tile=createCanvas((r-l+6)&~3,(b-a+6)&~3);
  tile.getContext('2d').drawImage(c,-l,-a);
  const file=name+(+rear)+'_'+i+'.sheet';
  fs.writeFileSync(out+'/'+file,tile.toBuffer('image/png'));
  rows.push([+rear,i,file,(l-ox)/scale,(a-oy)/scale-106,1/scale,0,tile.width,tile.height].join('\t'));
 }
 fs.writeFileSync(out+'/'+name+'.tsv',rows.join('\n')+'\n');
 console.log(name,rows.length,'frames');
}
