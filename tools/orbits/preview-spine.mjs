import fs from 'node:fs';
import {once} from 'node:events';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from '../rig/raster.mjs';
import {orb} from '../vfx/orrery-orb.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const [, ,outfit,action,rate,length]=process.argv;
const base=(outfit==='lord'?'build/lord-orbits/project/lord_study':'build/astra-hurt/flat/export')+'/regent-study';
const atlas=new S.TextureAtlas(fs.readFileSync(base+'.atlas','utf8'));
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(JSON.parse(fs.readFileSync(base+'.spine-json')));
const s=new S.Skeleton(data),scale=864/1980;
const {raster}=await renderer(base,s,C,loadImage,scale,true,[1650,1980,841.5,1868]);
function pose(t){
 s.setToSetupPose();
 const apply=(name,time,blend)=>data.findAnimation(name).apply(s,-1,time,true,[],1,blend,S.MixDirection.mixIn);
 apply('idle_loop',t,S.MixBlend.replace);
 if(action==='hurt' && t>=9 && t<9.82)apply('hurt',t-9,S.MixBlend.add);
 s.updateWorldTransform(S.Physics.update);
}
for(let i=0;i<Number(length);i++){
 const t=i/rate+(action==='hurt'?8.55:0);
 // Match the delayed palm tracking of the hurt study.
 pose((t+24-.09)%24);
 const b=s.findBone('far_hand');
 const x=scale*(841.5+b.worldX+60*b.a+38*b.b);
 const y=scale*(1868-b.worldY-60*b.c-38*b.d+1.4/.3*(-34+1.35*Math.sin(t*Math.PI/2)));
 pose(t);
 const img=raster(),r=scale*50/.3;
 img.getContext('2d').drawImage(orb(t,8,2),x-r,y-r,2*r,2*r);
 if(!process.stdout.write(Buffer.from(img.data())))await once(process.stdout,'drain');
}
