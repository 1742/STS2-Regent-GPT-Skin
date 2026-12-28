import fs from 'node:fs';
import {createRequire} from 'node:module';
import * as S from '../../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from '../../rig/raster.mjs';
import {orb} from '../orrery-orb.mjs';
const {createCanvas,loadImage}=createRequire(import.meta.url)('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
export async function idle(suit){
 const base='assets/character/'+suit+'/rig/current/export/regent-study';
 const atlas=new S.TextureAtlas(fs.readFileSync(base+'.atlas','utf8'));
 const sk=new S.Skeleton(new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(JSON.parse(fs.readFileSync(base+'.spine-json'))));
 const anim=sk.data.findAnimation('idle_loop');
 const {raster}=await renderer(base,sk,createCanvas,loadImage,.5,true,[1472,1632,688,1572]);
 const pose=createCanvas(736,816),g=pose.getContext('2d');
 let x,y;
 function sample(i){
  const t=8+i/60;
  sk.setToSetupPose();anim.apply(sk,-1,t,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
  sk.updateWorldTransform(S.Physics.update);
  const b=sk.findBone('orb_anchor'),chest=sk.findBone('chest');
  const tx=344+.5*b.worldX,ty=786-.5*b.worldY+(-32.53+1.29*Math.sin(t*Math.PI/2))*.5/.205;
  const f=1-Math.exp(-1/60/.075);
  x=x==null?tx:x+(tx-x)*f;y=y==null?ty:y+(ty-y)*f;
  if(i< -12)return;
  g.clearRect(0,0,736,816);g.drawImage(raster(),0,0);
  g.drawImage(orb(Math.floor(t*20+.0001)/20,8,2),x-84,y-84,168,168);
  return {pose,x:chest.worldX*.1365,y:106-chest.worldY*.1365,a:-Math.atan2(chest.c,chest.a)*.5}
 }
 for(let i=-65;i< -12;i++)sample(i);
 return sample
}
