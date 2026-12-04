import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const root='assets/character/rig/',out=root+'v008/preview/',result={};
for(const ver of ['v007','v008']){
 const base=root+ver+'/export/regent-study',read=e=>fs.readFileSync(base+e,'utf8');
 const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(read('.atlas')))).readSkeletonData(JSON.parse(read('.json')));
 const s=new S.Skeleton(data),idle=data.findAnimation('idle_loop'),snap=data.findAnimation('snap');
 const {raster,dst}=await renderer(base,s,C,loadImage,.5,true);
 function pixels(t){
  s.setToSetupPose();idle.apply(s,-1,1,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
  snap.apply(s,-1,t,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
  s.updateWorldTransform(S.Physics.update);raster();return dst.slice()
 }
 // Compare the two sides of the attachment boundary at a fixed idle phase.
 function jump(t){
  const a=pixels(t-.00001),b=pixels(t+.00001);let count=0;
  for(let i=0;i<a.length;i+=4){
   let delta=Math.abs(a[i+3]-b[i+3]);
   for(let k=0;k<3;k++)delta=Math.max(delta,Math.abs(a[i+k]*a[i+3]-b[i+k]*b[i+3])/255);
   if(delta>24)count++;
  }
  return count
 }
 result[ver]=(ver==='v007'?[.018,.575]:[.006,.75]).map(jump);
 for(const name of ['snap','snap_double']){
  const st=new S.AnimationState(new S.AnimationStateData(data)),hits=[];
  s.setToSetupPose();st.addListener({event:(_,e)=>hits.push(+e.time.toFixed(3))});
  st.setAnimation(0,'idle_loop',true);st.setAnimation(1,name,false);
  for(let i=0;i<144;i++){
   st.update(1/120);st.apply(s);s.updateWorldTransform(S.Physics.update);
   assert(s.bones.every(b=>Number.isFinite(b.worldX+b.worldY)));
  }
  assert.deepEqual(hits,name==='snap'?[.16]:[.16,.4]);
  assert.equal(s.findSlot('arms').getAttachment().name,'arms');
  assert.equal(s.findSlot('hand').getAttachment(),null);
 }
}
console.log('Changed pixels at sleeve swaps (enter, exit)',result);
assert(result.v008.every((n,i)=>n<result.v007[i]));
if(process.argv.includes('--check'))process.exit(0);
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
function run(args){assert.equal(spawnSync(ff,['-y','-loglevel','error',...args],{stdio:'inherit'}).status,0)}
for(const n of ['snap','double']){
 run(['-i',root+'v007/preview/'+n+'.mp4','-i',out+n+'.mp4','-filter_complex','[0:v]crop=416:402:166:18[a];[1:v]crop=416:402:166:18[b];[a][b]hstack','-c:v','libx264','-threads','4','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',out+'compare-'+n+'.mp4']);
}
run(['-i',out+'compare-snap.mp4','-filter_complex','setpts=3*PTS,fps=30,scale=664:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4','-loop','0',out+'compare.gif']);
