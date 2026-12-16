import fs from 'node:fs';
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url),{createCanvas,loadImage}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const dir=process.argv[2],rows=[],c=createCanvas(1152,1024),g=c.getContext('2d');
const {moon,beam,contact,glow,glint}=req('../vfx/celestial/lunar.js')(g,null,null,null,true,true);
function save(id,paint,x=448,y=512){
 g.resetTransform();g.clearRect(0,0,c.width,c.height);g.save();g.translate(x,y);paint();g.restore();
 const data=c.data();let l=c.width,r=-1,t=c.height,b=-1;
 for(let j=0;j<c.height;j++)for(let i=0,k=j*c.width*4+3;i<c.width;i++,k+=4){
  if(data[k]<3)continue;
  l=Math.min(l,i);r=Math.max(r,i);t=Math.min(t,j);b=j;
 }
 if(r<0||!l||!t||r===c.width-1||b===c.height-1)throw Error('Empty or clipped lunar frame '+id);
 l-=2;t-=2;
 const tile=createCanvas((r-l+6)&~3,(b-t+6)&~3);
 tile.getContext('2d').drawImage(c,-l,-t);
 const file='lunar-'+id+'.sheet';
 fs.writeFileSync(dir+'/'+file,tile.toBuffer('image/png'));
 rows.push([0,id,file,l-x,t-y,1,0,tile.width,tile.height].join('\t'));
}
// One closed recoil cycle per actual shot. The beam stretches only along its axis.
for(let i=0;i<40;i++){
 const f=i/40,k=Math.max(0,1-Math.abs(f-.75)*5);
 save(i,()=>moon(0,.24+.72*Math.sin(Math.PI*f)**2,k,.85*Math.sin(f*Math.PI*2-.9)));
}
for(let i=0;i<24;i++){
 const u=i*10-60;
 save(100+i,()=>beam(640,240+u,[u],1,true,1),216);
}
for(let j=0;j<3;j++)for(let i=0;i<25;i++)
 save(200+j*30+i,()=>contact(i*20,j,1,.4,'ring'));
save(300,()=>glow(0,0,160,160,'#ffffff',1));
save(301,()=>{glow(0,0,40,40,'#dbc6ff',1);glint(0,0,10,'#ffdc92')});
// Idle silhouette for the floor projection once the live attack pose returns to Spine.
const poses=await loadImage('assets/vfx/shared/arena/v001/export/poses.png');
save(302,()=>g.drawImage(poses,0,0,352,450,-84,-217,176,225));
fs.writeFileSync(dir+'/lunar.tsv',rows.join('\n')+'\n');
