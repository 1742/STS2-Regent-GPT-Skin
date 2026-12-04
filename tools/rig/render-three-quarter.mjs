import fs from 'node:fs';
import assert from 'node:assert/strict';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const d='assets/character/rig/v006/',out=process.env.REGENT_PREVIEW_DIR??(d+'preview/'),base=d+'export/regent-study';
const read=ext=>fs.readFileSync(base+ext,'utf8');
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(read('.atlas')))).readSkeletonData(JSON.parse(read('.json')));
const s=new S.Skeleton(data),anim=data.findAnimation('idle_loop');
assert.equal(anim.duration,12);assert.equal(data.animations.length,1);
function pose(t){
 s.setToSetupPose();anim.apply(s,-1,t,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 s.updateWorldTransform(S.Physics.update);
}
const reg=JSON.parse(fs.readFileSync(d+'parts/registration.json'));
const marks=[['hair_back',144,888],['hair_back',48,768],['skirt_left',336,1488],['skirt_right',792,1464],['leg_front',696,1512],['leg_back',480,1512]];
const samples=marks.map(()=>[]);
let min=Infinity,worst;
for(let frame=0;frame<=360;frame++){
 pose(frame/30);
 for(const {name,x,y,w,h} of reg){
  const slot=s.findSlot(name),a=slot.getAttachment(),v=new Float32Array(a.worldVerticesLength);
  a.computeWorldVertices(slot,0,v.length,v,0,2);
  for(let i=0;i<a.triangles.length;i+=3){
   const j=2*a.triangles[i],k=2*a.triangles[i+1],l=2*a.triangles[i+2];
   const det=((v[k]-v[j])*(v[l+1]-v[j+1])-(v[l]-v[j])*(v[k+1]-v[j+1]))/576;
   assert(Number.isFinite(det));if(det<min){min=det;worst=[name,frame,v[j],v[j+1]]}
  }
  marks.forEach(([n,u,b],i)=>{if(n!==name)return;
   const j=a.regionUVs.findIndex((p,k)=>k%2===0&&Math.abs(p*w+x-u)<.01&&Math.abs(a.regionUVs[k+1]*h+y-b)<.01);
   assert(j>=0);samples[i].push([v[j],v[j+1]]);
  });
 }
}
console.log({min,worst});
samples.forEach((arr,i)=>{const span=k=>Math.max(...arr.map(v=>v[k]))-Math.min(...arr.map(v=>v[k]));
 console.log(marks[i],span(0),span(1));if(i>=4)assert(Math.max(span(0),span(1))<.001)});
assert(min>0,'mesh inversion');
if(process.argv.includes('--check'))process.exit(0);
const {raster,c}=await renderer(base,s,C,loadImage,.6,true);
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const enc=spawn(ff,['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','720x996','-r','30','-i','pipe:0','-c:v','libx264','-threads','4','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',out+'idle.mp4'],{stdio:['pipe','inherit','inherit']});
const done=once(enc,'close'),frame=C(720,996),g=frame.getContext('2d'),board=C(1440,996),q=board.getContext('2d');
for(let i=0;i<360;i++){
 if(i%60===0)console.log('frame',i);
 pose(i/30);raster();g.fillStyle='#424650';g.fillRect(0,0,720,996);g.drawImage(c,0,0);
 if(i%45===0)q.drawImage(frame,(i/45%4)*360,Math.floor(i/180)*498,360,498);
 if(!enc.stdin.write(g.getImageData(0,0,720,996).data))await once(enc.stdin,'drain');
}
enc.stdin.end();assert.equal((await done)[0],0);
fs.writeFileSync(out+'phases.png',board.toBuffer('image/png'));
assert.equal(spawnSync(ff,['-y','-loglevel','error','-i',out+'idle.mp4','-filter_complex','fps=20,scale=360:498:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle','-loop','0',out+'idle.gif'],{stdio:'inherit'}).status,0);
