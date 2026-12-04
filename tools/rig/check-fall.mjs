import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
const root='assets/character/rig/v013/',base=root+'export/regent-study';
const atlas=new S.TextureAtlas(fs.readFileSync(base+'.atlas','utf8'));
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(JSON.parse(fs.readFileSync(base+'.json')));
const s=new S.Skeleton(data),die=data.findAnimation('die');
for(const a of atlas.regions)assert(fs.existsSync(root+'parts/'+a.name+'.png'));
const locks=new Map(),bounds=[Infinity,Infinity,-Infinity,-Infinity];
for(let i=0;i<=168;i++){
 const t=i/100;s.setToSetupPose();die.apply(s,-1,t,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);s.updateWorldTransform(S.Physics.update);
 assert.equal(new Set(s.drawOrder).size,s.slots.length);
 for(const slot of s.drawOrder){
  const a=slot.getAttachment();if(!a){assert.equal(slot.data.name,'eyes');continue}
  const v=new Float32Array(a.worldVerticesLength||8);
  if(a.worldVerticesLength)a.computeWorldVertices(slot,0,v.length,v,0,2);else a.computeWorldVertices(slot,v,0,2);
  for(let k=0;k<v.length;k+=2){
   assert(Number.isFinite(v[k]+v[k+1]));
   bounds[0]=Math.min(bounds[0],v[k]);bounds[1]=Math.min(bounds[1],v[k+1]);
   bounds[2]=Math.max(bounds[2],v[k]);bounds[3]=Math.max(bounds[3],v[k+1]);
  }
  const name=slot.data.name;
  if(t>=({boot:0,rearShin:.82,palm:.96}[name]??Infinity)){
   if(!locks.has(name))locks.set(name,v);
   assert(v.every((x,j)=>Math.abs(x-locks.get(name)[j])<.001),name+' drift at '+t);
  }
 }
}
assert.equal(locks.size,3);
console.log({parts:atlas.regions.length,slots:s.slots.length,duration:die.duration,locked:[...locks.keys()],bounds});
