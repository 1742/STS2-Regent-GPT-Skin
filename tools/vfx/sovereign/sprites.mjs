import fs from 'node:fs';
import {createRequire} from 'node:module';
import * as S from '../../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from '../../rig/raster.mjs';
import {orb} from '../orrery-orb.mjs';
const req=createRequire(import.meta.url),{createCanvas:C,loadImage}=req('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const root='assets/vfx/sovereign/',out='build/vfx/sovereign/orbit/source/',base='assets/character/lord/rig/v023/idle/export/regent-study';
fs.mkdirSync(out,{recursive:true});
{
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
