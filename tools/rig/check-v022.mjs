import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
const base=v=>'assets/character/rig/'+v+'/export/regent-study.';
const read=(v,e)=>fs.readFileSync(base(v)+e,'utf8');
const alt=process.argv.includes('--v041');
const version=alt?'v041':process.argv.includes('--v023')?'v023':'v022';
const j=JSON.parse(read(version,'json')),old=JSON.parse(read(alt?'v040':'v021','json'));
if(alt){
 assert.deepEqual(j.bones,old.bones);
 assert.deepEqual(j.slots,old.slots);
 assert.deepEqual(j.animations.idle_loop,old.animations.idle_loop);
 assert.deepEqual(j.animations.hurt,JSON.parse(read('v023','json')).animations.hurt);
}else assert.deepEqual({...j,animations:{idle_loop:j.animations.idle_loop}},old);
const atlas=new S.TextureAtlas(read(version,'atlas'));
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(j);
const s=new S.Skeleton(data),idle=data.findAnimation('idle_loop'),hurt=data.findAnimation('hurt');
const signs=new Map();
// Try an impact every 100 ms of the idle, sampling the full recovery at 50 fps.
for(let i=0;i<240;i++)for(let k=0;k<=22;k++){
 s.setToSetupPose();
 idle.apply(s,-1,i/10+k/50,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 hurt.apply(s,-1,k/50+1e-7,false,[],1,S.MixBlend.add,S.MixDirection.mixIn);
 s.updateWorldTransform(S.Physics.update);
 for(const slot of s.slots){
  const a=slot.getAttachment();if(!a?.triangles)continue;
  const v=new Float32Array(a.worldVerticesLength);
  a.computeWorldVertices(slot,0,v.length,v,0,2);
  if(!signs.has(a))signs.set(a,[]);
  const ref=signs.get(a),tri=a.triangles;
  for(let n=0;n<tri.length;n+=3){
   const x=tri[n]*2,y=tri[n+1]*2,z=tri[n+2]*2;
   const det=(v[y]-v[x])*(v[z+1]-v[x+1])-(v[z]-v[x])*(v[y+1]-v[x+1]);
   ref[n]??=det;
   if(!(det*ref[n]>0))throw Error(a.name+' flipped at '+i+'/10 + '+k+'/50');
  }
 }
}
console.log(signs.size+' meshes passed at 240 starting phases');
