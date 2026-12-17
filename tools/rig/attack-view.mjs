import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import fs from 'node:fs';
import {renderer} from './raster.mjs';
import {orb} from '../vfx/orrery-orb.mjs';
import {attackPose,quickFrame} from './attack-player.mjs';
import assert from 'node:assert/strict';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
export const src='assets/character/astra/motions/attack/spine-v053-v055/export/regent-study';
const cache='.godot/strike-study/',root='references/astra-strike/';
for(const dir of [cache,root])fs.mkdirSync(dir,{recursive:true});
const w=520,h=680,scale=.38,X=260,Y=643;
const id=process.argv[2],mode=process.argv[3];
assert(['claude','v043','v053','v054','v055'].includes(id));
const path=id==='v043'?'assets/character/astra/rig/v041/export/regent-study':src;
const atlas=new S.TextureAtlas(fs.readFileSync(path+'.atlas','utf8'));
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(JSON.parse(fs.readFileSync(path+'.json')));
const sk=new S.Skeleton(data);
const {raster,dst}=await renderer(path,sk,C,loadImage,scale,true,[w/scale,h/scale,X/scale,Y/scale]);
const canvas=C(w,h),g=canvas.getContext('2d');
const gaps={},bounds=new Set(),flips={},refs=new Map();
const full=mode==='movie';
const numbers=full?Array.from({length:120},(_,i)=>20*i-500):[0,80,120,160,200,240,280,320,380,460,620,780,920,1100];
const file=full?fs.openSync((id==='claude'?root:cache)+id+'.rgba','w'):null;
function verify(name,v){
 const a=sk.findSlot(name).getAttachment(),tri=a.triangles;if(!tri)return;
 const ref=refs.get(a)||new Float32Array(tri.length);
 refs.set(a,ref);
 for(let j=0;j<tri.length;j+=3){
  const i=tri[j]*2,k=tri[j+1]*2,l=tri[j+2]*2;
  const det=(v[k]-v[i])*(v[l+1]-v[i+1])-(v[k+1]-v[i+1])*(v[l]-v[i]);
  ref[j] ||=det;
  if(!(ref[j]*det>0))flips[name]=(flips[name]||0)+1;
 }
}
if(mode==='check'){
 const t0=sk.findBone('near_foot'),t1=sk.findBone('far_foot');
 attackPose(S,sk,id,0,-1);
 const feet=()=>[t0,t1].flatMap(b=>[b.worldX,b.worldY,b.a,b.b,b.c,b.d]);
 const fixed=feet(),ranges=[];
 for(let phase=0;phase<24;phase+=.5){
  const xs=[];
  for(let t=0;t<=1220;t+=10){
   attackPose(S,sk,id,phase+t/1000,t);
   assert.deepEqual(feet(),fixed);
   xs.push(sk.findBone('head').worldX);
   for(const slot of sk.slots){
    const a=slot.getAttachment();if(!a?.triangles)continue;
    const v=new Float32Array(a.worldVerticesLength);a.computeWorldVertices(slot,0,v.length,v,0,2);
    verify(slot.data.name,v);
   }
   if(t===0||t===1220){
    const values=()=>sk.bones.flatMap(b=>[b.worldX,b.worldY,b.a,b.b,b.c,b.d]);
    const expected=values();attackPose(S,sk,id,phase+t/1000,-1);
    values().forEach((v,i)=>assert(Math.abs(v-expected[i])<.002));
   }
  }
  ranges.push((Math.max(...xs)-Math.min(...xs))*300/1484);
 }
 console.log(id,Math.min(...ranges),Math.max(...ranges),flips);assert.deepEqual(flips,{});process.exit(0);
}
for(const ms of numbers){
 const t=8.8+ms/1000;
 g.fillStyle='#202634';g.fillRect(0,0,w,h);
 g.fillStyle='#141a27';g.beginPath();g.ellipse(235,Y+1,82,7,0,0,Math.PI*2);g.fill();
 g.imageSmoothingQuality='high';
 if(id==='claude'){
  const attack=ms>=0&&ms<=1120;
  const idx=attack?ms/20:2*Math.floor(((ms<0?8000+ms:ms-1120)%8000)/40);
  const img=await loadImage('references/astra-claude-motion/'+(attack?'attack':'idle')+'/'+idx+'.png');
  const z=1484*scale/440;g.drawImage(img,250-350*z,Y-502*z,img.width*z,img.height*z);
 }else if(id==='v043'&&ms>=0&&quickFrame(ms)<69){
  const img=await loadImage(cache+'old/'+(40+quickFrame(ms))+'.png');
  g.drawImage(img,X-344*scale*2,Y-786*scale*2,img.width*scale*2,img.height*scale*2);
 }else{
  const clock=id==='v043'&&ms>0?t+.38:t;
  const p=attackPose(S,sk,id,clock,id==='v043'?-1:ms);
  const img=raster(false,verify);
  for(const name of ['hip','spine','neck','near_upper','near_elbow','far_elbow','near_hand','far_hand']){
   const b=sk.findBone(name),x=Math.round(X+b.worldX*scale),y=Math.round(Y-b.worldY*scale);
   if(dst[4*(y*w+x)+3]<170)(gaps[name]??=[]).push(ms);
  }
  for(let k=0;k<h;k++)if(dst[4*w*k+3]||dst[4*w*(k+1)-1])bounds.add(ms);
  g.drawImage(img,0,0);
  const x=X+p.x*scale,y=Y-p.y*scale,r=168*scale*p.size;
  if(r>0)g.drawImage(orb(clock,8,2),x-r,y-r,2*r,2*r);
 }
 if(full)fs.writeFileSync(file,g.getImageData(0,0,w,h).data);
 else fs.writeFileSync(cache+id+'-'+ms+'.png',canvas.toBuffer('image/png'));
}
if(full)fs.closeSync(file);
console.log(id,{gaps,bounds,flips});
assert.equal(bounds.size,0);assert.deepEqual(flips,{});assert.deepEqual(gaps,{});
