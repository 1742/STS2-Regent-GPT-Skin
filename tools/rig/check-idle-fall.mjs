import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
async function load(version,view){
 const base='assets/character/rig/'+version+'/export/regent-study';
 const atlas=new S.TextureAtlas(fs.readFileSync(base+'.atlas','utf8'));
 const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(JSON.parse(fs.readFileSync(base+'.json')));
 const s=new S.Skeleton(data),r=await renderer(base,s,C,loadImage,.375,true,view);
 function apply(name,t){
  s.setToSetupPose();data.findAnimation(name).apply(s,-1,t,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
  s.updateWorldTransform(S.Physics.update);
 }
 return {s,apply,pixels(name,t){apply(name,t);r.raster();return r.dst.slice()}};
}
const old=await load('v010',[1920,1664,1080,1580]),next=await load(process.argv.includes('--drape')?'v015':'v014',[1920,1664,1120,1584]);
function compare(a,b,label){
 let different=0,large=0;
 for(let i=0;i<a.length;i+=4){
  let d=Math.abs(a[i+3]-b[i+3]);
  for(let j=0;j<3;j++)d=Math.max(d,Math.abs(a[i+j]*a[i+3]-b[i+j]*b[i+3])/255);
  if(d>1)different++;if(d>16)large++;
 }
 console.log(label,{different,large});assert(large<30);
}
for(const t of [0,2,3.2,4,9.7,11.98])compare(old.pixels('idle_loop',t),next.pixels('idle_loop',t),'idle '+t);
compare(old.pixels('idle_loop',4),next.pixels('die',0),'handoff');
const locks=new Map();
for(let i=0;i<=168;i++){
 const t=i/100;next.apply('die',t);
 assert.equal(new Set(next.s.drawOrder).size,next.s.slots.length);
 for(const slot of next.s.drawOrder){
  const a=slot.getAttachment();if(!a)continue;
  const v=new Float32Array(a.worldVerticesLength||8);
  if(a.worldVerticesLength)a.computeWorldVertices(slot,0,v.length,v,0,2);else a.computeWorldVertices(slot,v,0,2);
  assert(v.every(Number.isFinite));
  const n=slot.data.name;
  if(t>=({boot:.29,rearShin:.82,palm:.96}[n]??Infinity)){
   if(!locks.has(n))locks.set(n,v);
   assert(v.every((x,j)=>Math.abs(x-locks.get(n)[j])<.001),n+' drift');
  }
 }
}
assert.equal(locks.size,3);console.log('Contacts stable');
