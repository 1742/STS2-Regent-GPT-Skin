import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';

const require=createRequire(import.meta.url);
const {createCanvas:C,loadImage}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const ff=require.resolve('../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe');
const dir='assets/character/astra/rest-site/v002',preview='design/character/rooms';
const original='.godot/rest-v001-reference',alternate='.godot/rest-v002-preview';
for(const [folder,flags] of [[original,[]],[alternate,['--v002']]]){
 assert.equal(spawnSync(process.execPath,['tools/game/rest.mjs','.',folder,...flags],{stdio:'inherit'}).status,0);
}
fs.mkdirSync(preview,{recursive:true});
fs.cpSync(alternate+'/gpt_regent/rest',dir+'/export',{recursive:true});
const rigs=[];
for(const folder of [original+'/gpt_regent/rest',dir+'/export']){
 const base=folder+'/rest';
 const json=JSON.parse(fs.readFileSync(base+'.spine-json'));
 const loader=new S.AtlasAttachmentLoader(new S.TextureAtlas(fs.readFileSync(base+'.atlas','utf8')));
 const sk=new S.Skeleton(new S.SkeletonJson(loader).readSkeletonData(json));
 const loop=sk.data.findAnimation('hive_loop');
 assert.equal(loop.duration,8);
 const {raster}=await renderer(base,sk,C,loadImage,.8,true,[600,780,258,735]);
 rigs.push({sk,loop,raster,json});
}
assert.deepEqual(rigs[0].json.animations,rigs[1].json.animations);
const w=480,h=624,canvas=C(2*w,h+40),g=canvas.getContext('2d');
const out=preview+'/rest-site.mp4',fps=20;
const proc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','960x664',
 '-framerate',String(fps),'-i','pipe:0','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
const done=once(proc,'close');
const bg=g.createLinearGradient(0,0,0,h+40);
bg.addColorStop(0,'#463a41');bg.addColorStop(1,'#725448');
for(let i=0;i<8*fps;i++){
 g.fillStyle=bg;g.fillRect(0,0,canvas.width,canvas.height);
 for(const [j,{sk,loop,raster}] of rigs.entries()){
  sk.setToSetupPose();loop.apply(sk,-1,i/fps,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
  sk.updateWorldTransform(S.Physics.update);
  g.drawImage(raster(),w*j,40);
  g.textAlign='center';g.font='17px Microsoft YaHei';g.fillStyle='#fae9df';
  g.fillText(j?'第二套 · 篝火 v002':'黑白装 · 篝火 v001',w*(j+.5),28);
 }

 if(!proc.stdin.write(Buffer.from(g.getImageData(0,0,canvas.width,canvas.height).data.buffer)))await once(proc.stdin,'drain');
}
proc.stdin.end();assert.equal((await done)[0],0);
const encoded=spawnSync(ff,['-loglevel','error','-y','-i',out,'-filter_complex','fps=12.5,scale=600:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer','-loop','0',preview+'/rest-site.gif'],{stdio:'inherit'});
assert.equal(encoded.status,0);
