import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
import {orb} from '../vfx/orrery-orb.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const wide=process.argv.includes('--v023'),version=wide?'v023':'v022';
const src='assets/character/rig/v021/',dst='assets/character/rig/'+version+'/',tmp='.godot/'+version+'-hurt/';
for(const d of [dst+'export',dst+'preview',tmp])fs.mkdirSync(d,{recursive:true});
fs.cpSync(src+'parts',dst+'parts',{recursive:true,filter:p=>!p.endsWith('.import')});
const base=dst+'export/regent-study',old=src+'export/regent-study';
for(const ext of ['.png','.atlas'])fs.copyFileSync(old+ext,base+ext);
const json=JSON.parse(fs.readFileSync(old+'.json'));
// Local offsets in Spine units. Keep the idle playing underneath on track zero.
const times=[0,.02,.04,.08,.12,.16,.22,.28,.36,.44];
const body=[0,.43,.79,1,.93,.73,.39,.12,-.025,0];
const head=[0,.22,.59,.97,1,.81,.46,.14,-.035,0];
const drag=[0,-.16,-.32,-.46,-.23,.19,.52,.38,.07,0];
const bones={};
function rot(n,...terms){
 bones[n]={rotate:times.map((time,i)=>({time,value:terms.reduce((v,[k,a])=>v+k[i]*a,0)}))};
}
rot('spine',[body,3.8]);rot('chest',[body,2.4]);
bones.chest.translate=times.map((time,i)=>({time,x:-10*body[i],y:2*body[i]}));
rot('neck',[head,1.5]);rot('head',[head,3.2]);
rot('near_upper',[body,-2.8],[drag,.3]);rot('near_elbow',[body,1]);
rot('near_hand',[body,-4],[drag,1]);rot('far_upper',[body,-8],[drag,2]);
rot('far_elbow',[body,1],[drag,4]);rot('far_hand',[body,2],[drag,-5]);
rot('cape',[drag,6]);rot('lock',[head,-6.5],[drag,-.5]);
rot('hair1',[head,-3],[drag,1]);rot('hair2',[body,2],[drag,1.5]);rot('hair3',[drag,3]);
rot('tail1',[drag,4]);rot('tail2',[drag,3]);rot('tail3',[drag,2]);
if(wide){
 // Lead with the base. The tip follows through after the torso starts recovering.
 const wave=[
  [0,-1.4,-3,-4.7,-2.5,1.1,3.6,2.1,.25,0],
  [0,-.6,-1.9,-4,-3.5,-.3,3,2.5,.3,0],
  [0,0,-.5,-2.5,-3.7,-1.8,1.8,2.8,.7,0],
  [0,0,0,-1,-2.5,-2.4,.4,2.1,1,0]
 ];
 wave.forEach((values,i)=>bones['tail'+(i+1)]={rotate:times.map((time,k)=>({time,value:values[k]}))});
}
// Keep the lining on the idle wind curves. Extra bend can invert its hem mesh.
for(const n of ['left_panel','right_panel'])rot(n,[drag,1.8]);
for(const n of ['left_tip','right_tip'])rot(n,[drag,2.2]);
json.animations.hurt={bones,slots:{lids:{attachment:[{time:.02,name:'half'},{time:.04,name:'closed'},{time:.14,name:'half'},{time:.22,name:null}]}}};
for(const ext of ['.json','.spine-json'])fs.writeFileSync(base+ext,JSON.stringify(json));
const atlas=new S.TextureAtlas(fs.readFileSync(base+'.atlas','utf8'));
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(json);
const sk=new S.Skeleton(data),idle=data.findAnimation('idle_loop'),hurt=data.findAnimation('hurt');
const {raster}=await renderer(base,sk,C,loadImage,.5,true,[1120,1632,648,1572]);
const c=C(600,816),g=c.getContext('2d'),scale=1120/240/2;
function pose(t,age){
 sk.setToSetupPose();
 idle.apply(sk,-1,t,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 if(age>=0&&age<.44){
  const lids=sk.findSlot('lids'),blink=lids.getAttachment();
  hurt.apply(sk,-1,age+1e-7,false,[],1,S.MixBlend.add,S.MixDirection.mixIn);
  if(age>=.22)lids.setAttachment(blink);
 }
 sk.updateWorldTransform(S.Physics.update);
}
function palm(){
 const b=sk.findBone('far_hand');
 return [20+(648+b.worldX+60*b.a+38*b.b)/2,(1572-b.worldY-60*b.c-38*b.d)/2];
}
const feet=()=>['near_foot','far_foot'].flatMap(n=>{const b=sk.findBone(n);return [b.worldX,b.worldY,b.a,b.d]});
pose(0,-1);const fixed=feet();
const gaps=new Set(),small=C(270,367),sg=small.getContext('2d');
sg.imageSmoothingQuality='high';
// First three seconds also supply the close-up at 50 fps. The small loop
// spans the complete 24-second idle and orrery cycle at 25 fps.
for(let i=0;i<1200;i+=i<150?1:2){
 const t=8+i/50,age=(i%150-50)/50;
 // Outside the impact the v022 frames are identical.
 if(wide&&(age<=0||age>=.44)){
  const names=[...(i<150?[i+'.png']:[]),...(i%2===0?['small-'+i/2+'.png']:[])];
  if(names.every(n=>fs.existsSync('.godot/v022-hurt/'+n))){
   for(const n of names)fs.copyFileSync('.godot/v022-hurt/'+n,tmp+n);
   continue;
  }
 }
 pose(t-.09,age-.09);
 const [x,y]=palm(),cy=y+scale*(-34+1.35*Math.sin(t*Math.PI/2));
 pose(t,age);assert.deepEqual(feet(),fixed);
 if(i===55)assert.equal(sk.findSlot('lids').getAttachment()?.name,'closed');
 const layer=raster(),ctx=layer.getContext('2d');
 for(const n of ['neck','near_elbow','far_elbow','near_hand','far_hand','spine','hip']){
  const b=sk.findBone(n);
  if(ctx.getImageData(Math.round((648+b.worldX)/2),Math.round((1572-b.worldY)/2),1,1).data[3]<220)gaps.add(n);
 }
 g.fillStyle='#343d42';g.fillRect(0,0,c.width,c.height);
 g.fillStyle='#252c31';g.beginPath();g.ellipse(316,784,107,10,0,0,2*Math.PI);g.fill();
 g.drawImage(layer,20,0);g.imageSmoothingQuality='high';
 g.drawImage(orb(t,8,2),x-36*scale,cy-36*scale,72*scale,72*scale);
 if(i<150)fs.writeFileSync(tmp+i+'.png',c.toBuffer('image/png'));
 if(i%2===0){
  sg.drawImage(c,0,0,small.width,small.height);
  fs.writeFileSync(tmp+'small-'+i/2+'.png',small.toBuffer('image/png'));
 }
}
assert.deepEqual([...gaps],[]);
console.log('24 s, feet, joints and closed lids passed');
