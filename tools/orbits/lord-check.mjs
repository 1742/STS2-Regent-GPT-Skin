import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {createRequire} from 'node:module';
import {renderer} from '../rig/raster.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const root='build/lord-orbits/',base=root+'project/lord_study/regent-study';
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(fs.readFileSync(base+'.atlas','utf8')))).readSkeletonData(JSON.parse(fs.readFileSync(base+'.spine-json')));
const s=new S.Skeleton(data);
const {raster}=await renderer(base,s,C,loadImage,.5,true,[760,960,460,940]);
const c=C(1140,480),g=c.getContext('2d');
g.fillStyle='#232139';g.fillRect(0,0,1140,480);
const samples=[0,43,87];
let error=0,start;
for(let i=0;i<=164;i++){
 s.setToSetupPose();
 for(const [name,t,blend] of [['idle_loop',9+i/200,S.MixBlend.replace],['hurt',i/200,S.MixBlend.add]]){
  data.findAnimation(name).apply(s,-1,t,false,[],1,blend,S.MixDirection.mixIn);
 }
 s.updateWorldTransform(S.Physics.update);
 for(const name of ['near_leg','far_leg','left_panel','right_panel','lining']){
  const slot=s.findSlot(name),a=slot.getAttachment(),v=new Float32Array(a.worldVerticesLength);
  a.computeWorldVertices(slot,0,v.length,v,0,2);
  for(let k=0;k<a.triangles.length;k+=3){
   const [p,q,r]=a.triangles.slice(k,k+3).map(n=>2*n);
   assert((v[q]-v[p])*(v[r+1]-v[p+1])>(v[q+1]-v[p+1])*(v[r]-v[p]),name+' '+i);
  }
 }
 const foot=s.findBone('far_foot');
 if(!i)start=[foot.worldX,foot.worldY];
 error=Math.max(error,Math.hypot(foot.worldX-start[0],foot.worldY-start[1]));
 if(samples.includes(i))g.drawImage(raster(),380*samples.indexOf(i),0);
}
console.log('Support ankle displacement',error);
assert(error<.01);
fs.writeFileSync(root+'legs.png',c.toBuffer('image/png'));
