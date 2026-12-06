import {orb} from "./orrery-orb.mjs";
import fs from 'node:fs';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const base='assets/character/rig/v021/export/regent-study',read=e=>fs.readFileSync(base+'.'+e,'utf8');
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(read('atlas')))).readSkeletonData(JSON.parse(read('json')));
const sk=new S.Skeleton(data),idle=data.findAnimation('idle_loop'),tau=2*Math.PI;
function palm(t){
 sk.setToSetupPose();idle.apply(sk,-1,t,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);sk.updateWorldTransform(S.Physics.update);
 const b=sk.findBone('far_hand'),x=b.worldX+60*b.a+38*b.b,y=b.worldY+60*b.c+38*b.d;
 return [328+(648+x)*240/1120,39+(1572-y)*240/1120];
}
const compare=process.argv.includes('--compare');
if(compare||process.argv.includes('--limit')){
 const variants=compare?[[4,4],[6,3],[8,2]]:[[3,3],[4,4],[5,5],[6,6],[8,8],[10,10],[8,2]];
 const dir=compare?'.godot/orrery-v003/':'.godot/orrery-v002/';fs.mkdirSync(dir,{recursive:true});
 for(let i=0;i<480;i+=2){
  const t=i/20,[x,y]=palm(t-.09),cy=y-34+1.35*Math.sin(t*tau/4);
  const bg=await loadImage('.godot/v021-idle-frames/pair-'+i+'.png');
  const c=C(305*variants.length,391),g=c.getContext('2d'),z=C(216*variants.length,216),h=z.getContext('2d');
  g.imageSmoothingQuality=h.imageSmoothingQuality='high';
  h.fillStyle='#1b2024';h.fillRect(0,0,z.width,z.height);
  for(const [j,[n,primary]] of variants.entries()){
   const o=orb(t,n,primary);
   g.drawImage(bg,305,0,305,391,j*305,0,305,391);
   g.drawImage(o,x-305+j*305-36,cy-36,72,72);
   h.drawImage(o,j*216,0,216,216);
  }
  fs.writeFileSync(dir+i+'.png',c.toBuffer('image/png'));
  fs.writeFileSync(dir+'z'+i+'.png',z.toBuffer('image/png'));
 }
}else{
const out='.godot/orrery-v001/';fs.mkdirSync(out,{recursive:true});
for(let i=0;i<480;i++){
 const t=i/20,[x,y]=palm(t-.09),cy=y-34+1.35*Math.sin(t*tau/4);
 const bg=await loadImage('.godot/v021-idle-frames/pair-'+i+'.png');
 const c=C(610,391),g=c.getContext('2d'),z=C(576,288),h=z.getContext('2d');
 g.imageSmoothingQuality='high';h.fillStyle='#1b2024';h.fillRect(0,0,576,288);
 for(let j=0;j<2;j++){
  const o=orb(t,j+2);g.drawImage(bg,305,0,305,391,j*305,0,305,391);
  g.drawImage(o,x-305+j*305-36,cy-36,72,72);h.drawImage(o,j*288,0);
 }
 fs.writeFileSync(out+i+'.png',c.toBuffer('image/png'));
 fs.writeFileSync(out+'z'+i+'.png',z.toBuffer('image/png'));
}

}
