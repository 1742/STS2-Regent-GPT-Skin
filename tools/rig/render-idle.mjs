import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const d='assets/character/rig/v004/',out=d+'preview/',base=d+'export/regent-study',read=p=>fs.readFileSync(base+p,'utf8');
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(read('.atlas')))).readSkeletonData(JSON.parse(read('.json')));
const s=new S.Skeleton(data),{raster,c}=await renderer(base,s,C,loadImage,.6,true);
function pose(t,play=null,demo=false){
 s.setToSetupPose();
 const apply=(n,u)=>data.findAnimation(n).apply(s,-1,u,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 apply(demo?'demo':'idle_loop',t);
 if(play!==null)apply('play',play);
 s.updateWorldTransform(S.Physics.update);
 return [...s.bones.flatMap(b=>[b.worldX,b.worldY,b.a,b.b,b.c,b.d]),...s.slots.map(q=>q.getAttachment()?.name)];
}
function compare(a,b){a.forEach((x,i)=>assert(typeof x==='number'?Math.abs(x-b[i])<.003:x===b[i],i+' '+x+' vs '+b[i]))}
compare(pose(0),pose(12));
for(const t of [0,.57,3.2,6.4,9.7,11.99])for(const k of [0,2.4])compare(pose(t),pose(t,k));
const at=t=>t>=4&&t<6.4?t-4:t>=8&&t<10.4?t-8:null;
for(let i=0;i<=360;i++){const t=i/30;compare(pose(t,at(t)),pose(t,null,true))}
// Measure mesh extents, including transparent margins, in source pixels.
for(const name of ['tail','hair_back','skirt_far']){
 pose(0);
 const slot=s.findSlot(name),a=slot.getAttachment(),xy=new Float32Array(a.worldVerticesLength);
 const samples=[];
 for(let i=0;i<360;i++){
  pose(i/30);a.computeWorldVertices(slot,0,xy.length,xy,0,2);
  samples.push(xy.slice());
 }
 let max=0;
 for(let k=0;k<xy.length;k+=2){
  const span=j=>Math.max(...samples.map(v=>v[j]))-Math.min(...samples.map(v=>v[j]));
  max=Math.max(max,Math.hypot(span(k),span(k+1)));
 }
 console.log(name,'largest mesh vertex bounding diagonal',max.toFixed(1));
}
console.log('Loop, 6 phases and 361 demo samples passed');
const board=C(1320,730),g=board.getContext('2d');g.fillStyle='#293645';g.fillRect(0,0,1320,730);
[0,3.15,3.2].forEach((t,i)=>{pose(t);g.drawImage(raster(),360,144,132,90,360*i,0,360,245)});
[0,3,5,9.7].forEach((t,i)=>{pose(t,at(t));g.drawImage(raster(),i*330,270,330,456)});
fs.writeFileSync(out+'check.png',board.toBuffer('image/png'));
if(!process.argv.includes('--video'))process.exit(0);
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
function encoder(name){
 const proc=spawn(ff,['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','720x996','-r','30','-i','pipe:0','-c:v','libx264','-threads','4','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',out+name+'.mp4'],{stdio:['pipe','inherit','inherit']});
 return {stream:proc.stdin,done:once(proc,'exit')};
}
const idle=encoder('idle'),demo=encoder('demo'),video=C(c.width,c.height),v=video.getContext('2d');
function frame(t,u){
 pose(t,u);raster();
 v.fillStyle='#283443';v.fillRect(0,0,c.width,c.height);v.fillStyle='#1a2231';v.beginPath();v.ellipse(383,949,113,11,0,0,2*Math.PI);v.fill();v.drawImage(c,0,0);
 return v.getImageData(0,0,c.width,c.height).data;
}
for(let i=0;i<360;i++){
 const t=i/30,u=at(t),a=frame(t,null);
 for(const [enc,buf] of [[idle,a],[demo,u===null?a:frame(t,u)]])if(!enc.stream.write(buf))await once(enc.stream,'drain');
}
for(const enc of [idle,demo]){enc.stream.end();assert.equal((await enc.done)[0],0)}
for(const n of ['idle','demo'])assert.equal(spawnSync(ff,['-y','-loglevel','error','-i',out+n+'.mp4','-filter_complex','fps=20,scale=360:498:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle','-loop','0',out+n+'.gif'],{stdio:'inherit'}).status,0);
