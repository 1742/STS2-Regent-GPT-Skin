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
const original='.godot/merchant-v002-reference';
assert.equal(spawnSync(process.execPath,['tools/game/shop.mjs','.',original],{stdio:'inherit'}).status,0);
const version=process.argv.includes('--v004')?'v004':'v003';
const dir='assets/character/merchant/'+version,preview=dir+'/preview';
fs.mkdirSync(preview,{recursive:true});
const rigs=[];
for(const folder of [original+'/gpt_regent/shop',dir+'/export']){
 const base=folder+'/shop';
 const json=JSON.parse(fs.readFileSync(base+'.spine-json'));
 const loader=new S.AtlasAttachmentLoader(new S.TextureAtlas(fs.readFileSync(base+'.atlas','utf8')));
 const sk=new S.Skeleton(new S.SkeletonJson(loader).readSkeletonData(json));
 const loop=sk.data.findAnimation('relaxed_loop');
 assert.equal(loop.duration,24);
 const {raster}=await renderer(base,sk,C,loadImage,.3,true,[1280,1640,688,1572]);
 rigs.push({sk,loop,raster,json});
}
assert.deepEqual(rigs[0].json.animations.relaxed_loop,rigs[1].json.animations.relaxed_loop);
if(version==='v004'){
 const detail=C(800,396),ctx=detail.getContext('2d');
 ctx.fillStyle='#54434a';ctx.fillRect(0,0,800,396);
 for(const [i,v] of ['v003','v004'].entries()){
  const base='assets/character/merchant/'+v+'/export/shop';
  const json=JSON.parse(fs.readFileSync(base+'.spine-json'));
  const atlas=new S.TextureAtlas(fs.readFileSync(base+'.atlas','utf8'));
  const sk=new S.Skeleton(new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(json));
  sk.setToSetupPose();sk.data.findAnimation('relaxed_loop').apply(sk,-1,4.6,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
  sk.updateWorldTransform(S.Physics.update);
  const {raster}=await renderer(base,sk,C,loadImage,.8,true,[500,450,258,1198]);
  ctx.drawImage(raster(),400*i,36);ctx.fillStyle='#fae9df';ctx.font='18px Microsoft YaHei';ctx.textAlign='center';
  ctx.fillText(i?'修订袖型 · v004':'上一稿 · v003',400*i+200,25);
 }
 fs.writeFileSync(preview+'/sleeves.png',detail.toBuffer('image/png'));
 if(process.argv.includes('--detail-only'))process.exit(0);
}
const w=384,h=492,canvas=C(2*w,h+40),g=canvas.getContext('2d');
const out=preview+'/compare.mp4',fps=20;
const proc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','768x532',
 '-framerate',String(fps),'-i','pipe:0','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
const done=once(proc,'close');
const bg=g.createLinearGradient(0,0,0,h+40);
bg.addColorStop(0,'#463a41');bg.addColorStop(1,'#725448');
for(let i=0;i<24*fps;i++){
 g.fillStyle=bg;g.fillRect(0,0,canvas.width,canvas.height);
 for(const [j,{sk,loop,raster}] of rigs.entries()){
  sk.setToSetupPose();loop.apply(sk,-1,i/fps,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
  sk.updateWorldTransform(S.Physics.update);
  g.drawImage(raster(),w*j,40);
  g.textAlign='center';g.font='17px Microsoft YaHei';g.fillStyle='#fae9df';
  g.fillText(j?'第二套 · 商店 '+version:'黑白装 · 商店 v002',w*(j+.5),28);
 }
 if(i===92)fs.writeFileSync(preview+'/thinking.png',canvas.toBuffer('image/png'));
 if(!proc.stdin.write(Buffer.from(g.getImageData(0,0,canvas.width,canvas.height).data.buffer)))await once(proc.stdin,'drain');
}
proc.stdin.end();assert.equal((await done)[0],0);
const encoded=spawnSync(ff,['-loglevel','error','-y','-i',out,'-filter_complex','fps=12.5,scale=600:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer','-loop','0',preview+'/compare.gif'],{stdio:'inherit'});
assert.equal(encoded.status,0);
