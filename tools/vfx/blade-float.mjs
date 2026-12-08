import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from '../rig/raster.mjs';
import {orb} from './orrery-orb.mjs';
const req=createRequire(import.meta.url),{createCanvas:C,loadImage}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const root='assets/vfx/sovereign/',out=root+'orbit/v001/',base='assets/character/rig/v021/export/regent-study';
fs.mkdirSync(out,{recursive:true});
if(!process.argv.includes('--reuse')){
 if(!process.argv.includes('--texture')){
 const read=e=>fs.readFileSync(base+e,'utf8'),data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(read('.atlas')))).readSkeletonData(JSON.parse(read('.json')));
 const sk=new S.Skeleton(data),anim=data.findAnimation('idle_loop'),{raster}=await renderer(base,sk,C,loadImage,.25,true,[1120,1632,648,1572]);
 const page=C(1920,1800),g=page.getContext('2d');g.imageSmoothingQuality='high';
 for(let i=0;i<480;i++){
  const t=i/20,j=i%80,x=j%10*192,y=Math.floor(j/10)*225;
  if(!j)g.clearRect(0,0,1920,1800);
  sk.setToSetupPose();anim.apply(sk,-1,t,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);sk.updateWorldTransform(S.Physics.update);
  g.drawImage(raster(),x+6,y,153.07,223.04);
  const b=sk.findBone('far_hand'),px=(648+b.worldX+60*b.a+38*b.b)*.13667,py=(1572-b.worldY-60*b.c-38*b.d)*.13667;
  g.drawImage(orb(t,8,2),x+6+px-23,y+py-45+Math.sin(t*Math.PI/2),46,46);
  if(j===79)fs.writeFileSync(out+'idle'+Math.floor(i/80)+'.png',page.toBuffer('image/png'))
 }
 }
 // Render the approved artwork against the arena using its dark matte as a transparency key.
 const src=await loadImage(root+'design/v002/shattered-star.png'),c=C(2000,320),ctx=c.getContext('2d');
 ctx.drawImage(src,-128,-206);
 const im=ctx.getImageData(0,0,2000,320),d=im.data;
 for(let i=0;i<d.length;i+=4)d[i+3]=255*Math.max(0,Math.min(1,(Math.max(d[i]-13,d[i+1]-5,d[i+2]-21)-5)/34));
 ctx.putImageData(im,0,0);
 let tex=c;
 for(const w of [1000,500,250]){
  const next=C(w,w*.16),ng=next.getContext('2d');ng.imageSmoothingQuality='high';
  ng.drawImage(tex,0,0,next.width,next.height);tex=next;
  if(w===1000)fs.writeFileSync(out+"sprite-large.png",tex.toBuffer("image/png"));
 }
 fs.writeFileSync(out+'sprite.png',tex.toBuffer('image/png'));
}
if(process.argv.includes('--texture'))process.exit();
const [bg,sword,...idle]=await Promise.all(['assets/vfx/strike/v007/arena.png',out+'sprite.png',...Array.from({length:6},(_,i)=>out+'idle'+i+'.png')].map(x=>loadImage(x)));
const c=C(1280,720),g=c.getContext('2d'),draw=req('./blade-float.js')(g,bg,sword,idle);
console.log('period',draw.period);
for(const n of [1,3,5]){draw(0,n,.14);fs.writeFileSync(out+n+'.png',c.toBuffer('image/png'))}
if(process.argv.includes('--still'))process.exit();
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const pair=C(1408,512),h=pair.getContext('2d');
for(const n of [0,1,3,5]){
 const canvas=n?c:pair,fps=30,frames=Math.round(fps*draw.period/(n?1:2));
 const enc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',canvas.width+'x'+canvas.height,'-r',String(fps),'-i','-','-an','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',out+(n||'compare')+'.mp4'],{stdio:['pipe','inherit','inherit']});
 const done=once(enc,'close');
 for(let i=0;i<frames;i++){
  const f=(.14+i/frames)%1,t=i/fps;
  if(n)draw(t,n,f);
  else for(const [j,k] of [1,3].entries()){draw(t,k,f);h.drawImage(c,0,48,704,512,j*704,0,704,512)}
  if(!enc.stdin.write(canvas.data()))await once(enc.stdin,'drain')
 }
 enc.stdin.end();if((await done)[0])throw Error('encode');
}
