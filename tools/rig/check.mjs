import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {TextureAtlas,AtlasAttachmentLoader,SkeletonJson,Skeleton,Physics,MixBlend,MixDirection} from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
const {createCanvas,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const d='assets/character/rig/v001/',base=d+'export/regent-study',read=p=>fs.readFileSync(p,'utf8'),reg=JSON.parse(read(d+'registration.json'));
const atlas=new TextureAtlas(read(base+'.atlas')),data=new SkeletonJson(new AtlasAttachmentLoader(atlas)).readSkeletonData(JSON.parse(read(base+'.json'))),s=new Skeleton(data);
const tex=await loadImage(base+'.png');
assert.equal(atlas.pages[0].width,tex.width);assert.equal(atlas.pages[0].height,tex.height);
assert.equal(data.slots.length,reg.parts.length);assert.equal(atlas.regions.length,data.slots.length);
assert.deepEqual(fs.readdirSync(d+'parts').filter(n=>n.endsWith('.png')).sort(),reg.parts.map(p=>p.name+'.png').sort());
const board=createCanvas(1200,960),bg=board.getContext('2d');bg.fillStyle='#252b3a';bg.fillRect(0,0,1200,960);
const report={bones:data.bones.length,parts:data.slots.length,meshes:data.defaultSkin.getAttachments().filter(a=>a.attachment.bones).length,poses:{}};
for(const [i,pose] of ['idle','open','idle'].entries()){
 data.findAnimation(pose==='idle'?'idle_loop':'pose_open').apply(s,-1,0,false,[],1,MixBlend.replace,MixDirection.mixIn);
 s.updateWorldTransform(Physics.update);
 const c=createCanvas(1024,1536),g=c.getContext('2d');let visible=0;
 for(const slot of s.drawOrder){
  const p=reg.parts.find(t=>t.name===slot.data.name),a=slot.getAttachment();
  assert.equal(!!a,p.pose==='both'||p.pose===pose,p.name);if(!a)continue;
  visible++;
  const r=a.region;assert.equal(r.name,p.name);assert.equal(r.width,p.w);assert.equal(r.height,p.h);
  const v=new Float32Array(a.worldVerticesLength||8);
  if(a.bones)a.computeWorldVertices(slot,0,v.length,v,0,2);else a.computeWorldVertices(slot,v,0,2);
  // Verify every runtime vertex against registered atlas UVs, including weighted meshes.
  for(let j=0;j<v.length;j+=2){
   assert(Math.abs(v[j]+560-(p.x+a.uvs[j]*tex.width-r.x))<.01,p.name+' x');
   assert(Math.abs(1528-v[j+1]-(p.y+a.uvs[j+1]*tex.height-r.y))<.01,p.name+' y');
  }
  g.drawImage(tex,r.x,r.y,p.w,p.h,p.x,p.y,p.w,p.h);
 }
 if(i===2)continue;
 const pixels=()=>g.getImageData(0,0,1024,1536).data,actual=pixels();
 const ref=await loadImage('assets/character/battle/'+(i?'v001':'v002')+'/source/idle.png');
 bg.drawImage(c,600*i+8,37,575,863);
 bg.fillStyle='#f4f4fa';bg.font='21px Arial';bg.fillText(i?'02    OPEN    /    v001 arms':'01    IDLE    /    v002',600*i+45,936);
 g.clearRect(0,0,1024,1536);g.drawImage(ref,0,0);const orig=pixels();
 let holes=0,extra=0,diff=0,n=0;
 for(let j=0;j<actual.length;j+=4){
  const a=actual[j+3],b=orig[j+3];if(b>200&&a<32)holes++;if(a>200&&b<32)extra++;
  if(b>200){n++;if(Math.max(...[0,1,2].map(k=>Math.abs(actual[j+k]-orig[j+k])))>20)diff++}
 }
 report.poses[pose]={visible,missingOpaquePixels:holes,extraOpaquePixels:extra,changedOpaqueFraction:diff/n};
}
fs.writeFileSync(d+'preview/poses.png',board.toBuffer('image/png'));
fs.writeFileSync(d+'preview/check.json',JSON.stringify(report,null,2)+'\n');console.log(report);
