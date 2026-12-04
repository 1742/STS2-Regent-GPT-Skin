import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const smooth=process.argv.includes('--smooth');
const d='assets/character/rig/'+(smooth?'v008/':'v007/'),out=d+'preview/',base=d+'export/regent-study';
const read=e=>fs.readFileSync(base+e,'utf8');
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(read('.atlas')))).readSkeletonData(JSON.parse(read('.json')));
const s=new S.Skeleton(data),idle=data.findAnimation('idle_loop'),snap=data.findAnimation('snap');
const {raster,c}=await renderer(base,s,C,loadImage,.5,true);
function render(t,at=t,anim=snap){
 s.setToSetupPose();idle.apply(s,-1,at,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 if(t>=0)anim.apply(s,-1,t,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 s.updateWorldTransform(S.Physics.update);raster();return c
}
const board=C(1440,960),g=board.getContext('2d');g.fillStyle='#303342';g.fillRect(0,0,1440,960);
(smooth?[0,.01,.03,.06,.09,.12,.18,.39,.43,.51,.63,.70]:[0,.02,.05,.075,.1,.15,.17,.24,.42,.47,.54,.59]).forEach((t,i)=>{const x=i%4*360,y=Math.floor(i/4)*320;g.drawImage(render(t),224,124,360,280,x,y,360,280);g.fillStyle='white';g.font='17px Arial';g.fillText(t+' s',x+16,y+302)});
fs.writeFileSync(out+'check.png',board.toBuffer('image/png'));
if(process.argv.includes('--check'))process.exit(0);
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const double=data.findAnimation('snap_double'),rate=60;
assert.deepEqual(JSON.parse(read('.json')).animations.idle_loop,JSON.parse(fs.readFileSync('assets/character/rig/v006/export/regent-study.json')).animations.idle_loop);
const tracks={};
for(const [name,anim,count] of [['snap',snap,1],['double',double,2]]){
 const times=[],frames=[],pts=[],dir=out+name+'-frames/';
 fs.mkdirSync(dir,{recursive:true});
 const frame=C(600,830),ctx=frame.getContext('2d');
 for(let i=0;i<96;i++){
  const t=(i-15)/rate,ev=[];
  if(t>=0)anim.apply(s,t-1/rate-1e-7,t,false,ev,1,S.MixBlend.replace,S.MixDirection.mixIn);
  times.push(...ev.map(e=>+e.time.toFixed(3)));
  render(t,i/rate,anim);
  const wrist=s.findBone('snap_wrist');
  pts.push([Math.round((650+wrist.worldX)/2+19),Math.round((1584-wrist.worldY)/2-64)]);
  const raised=smooth?t>=.006&&t<(count===1?.75:.99):t>=.018&&t<(count===1?.575:.815);
  assert.equal(!!s.findSlot('arms').getAttachment(),!raised);
  for(const n of ['upper','rest','fore','hand'])assert.equal(!!s.findSlot(n).getAttachment(),raised);
  ctx.fillStyle='#303342';ctx.fillRect(0,0,600,830);ctx.drawImage(c,0,0);
  if(i===0||i===95){
   const actual=c.toBuffer('image/png');render(-1,i/rate);assert(actual.equals(c.toBuffer('image/png')),'idle mismatch');
  }
  const path=dir+String(i).padStart(3,'0')+'.png';frames.push(path);fs.writeFileSync(path,frame.toBuffer('image/png'));
 }
 assert.deepEqual(times,count===1?[.16]:[.16,.4]);console.log(name,times);
 tracks[name]={events:times.map(t=>t+.25),points:pts};
 const run=args=>assert.equal(spawnSync(ff,['-y','-loglevel','error',...args],{stdio:'inherit'}).status,0);
 run(['-framerate','60','-i',dir+'%03d.png','-c:v','libx264','-threads','4','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',out+name+'.mp4']);
 if(count===1)run(['-i',out+name+'.mp4','-filter_complex','setpts=2*PTS,fps=25,scale=360:498:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4','-loop','0',out+'slow.gif']);
 for(const path of frames)fs.unlinkSync(path);
}
fs.writeFileSync(out+'timing.js','window.snapTiming='+JSON.stringify(tracks)+';');
