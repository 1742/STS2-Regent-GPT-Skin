import fs from 'node:fs';
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url),{createCanvas,loadImage}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const dir=process.argv[2],rows=[],c=createCanvas(1536,1536),g=c.getContext('2d');

function save(id,paint,x=448,y=512){
 g.resetTransform();g.clearRect(0,0,c.width,c.height);g.save();g.translate(x,y);paint();g.restore();
 const data=c.data();let l=c.width,r=-1,t=c.height,b=-1;
 for(let j=0;j<c.height;j++)for(let i=0,k=j*c.width*4+3;i<c.width;i++,k+=4){
  if(data[k]<3)continue;
  l=Math.min(l,i);r=Math.max(r,i);t=Math.min(t,j);b=j;
 }
 if(r<0||!l||!t||r===c.width-1||b===c.height-1)throw Error('Empty or clipped mass frame '+id);
 l-=2;t-=2;
 const tile=createCanvas((r-l+6)&~3,(b-t+6)&~3);
 tile.getContext('2d').drawImage(c,-l,-t);
 const file='mass-'+id+'.sheet';
 fs.writeFileSync(dir+'/'+file,tile.toBuffer('image/png'));
 rows.push([0,id,file,l-x,t-y,1,0,tile.width,tile.height].join('\t'));
}
const base='assets/vfx/shared/arena/v001/export/';
const draw=req('../vfx/mass/scene.js')(g,await loadImage(base+'arena.png'),await loadImage(base+'poses.png'),createCanvas,req('../vfx/mass/collapse.js'));
for(let i=1;i<=71;i++){
 const ms=i*20,rise=1-(1-Math.min(1,Math.max(0,(ms-14)/374)))**3;
 const y=408-(45+(81+68*Math.sqrt(10/24))*.47)*rise;
 save(i,()=>{g.translate(-814,-y);draw(ms,10,false,false,false,true)},768,768);
}
fs.writeFileSync(dir+'/mass.tsv',rows.join('\n')+'\n');
