import fs from 'node:fs';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
import {orb} from '../vfx/orrery-orb.mjs';

const require=createRequire(import.meta.url);
const {createCanvas,loadImage}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const ff=require.resolve('../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe');
const impact=process.argv.includes('--hurt');
const version=impact?'v041':'v040';
const preview='assets/character/rig/'+version+'/preview',frames='.godot/'+version+'-compare';
fs.mkdirSync(frames,{recursive:true});
const scale=.375,view=[1184,1648,654,1584];
const rigs=[];
for(const version of (impact?['v023','v041']:['v021','v040'])){
 const base='assets/character/rig/'+version+'/export/regent-study';
 const json=JSON.parse(fs.readFileSync(base+'.json','utf8'));
 if(!rigs.length)json.bones.push({name:'orb_anchor',parent:'far_hand',x:60,y:38});
 const atlas=new S.TextureAtlas(fs.readFileSync(base+'.atlas','utf8'));
 const skeleton=new S.Skeleton(new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(json));
 const anim=skeleton.data.findAnimation('idle_loop');
 assert.equal(anim.duration,24);
 const {raster}=await renderer(base,skeleton,createCanvas,loadImage,scale,true,view);
 rigs.push({skeleton,anim,raster,json,hurt:skeleton.data.findAnimation('hurt')});
}
assert.deepEqual(rigs[0].json.bones,rigs[1].json.bones);
assert.deepEqual(rigs[0].json.animations,rigs[1].json.animations);
const w=view[0]*scale,h=view[1]*scale,c=createCanvas(2*w,h+36),g=c.getContext('2d');
function pose({skeleton,anim,hurt},time){
 skeleton.setToSetupPose();
 anim.apply(skeleton,-1,(time+24)%24,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 const age=time-1;
 if(impact&&age>=0&&age<.44){
  const lids=skeleton.findSlot('lids'),blink=lids.getAttachment();
  hurt.apply(skeleton,-1,age+1e-7,false,[],1,S.MixBlend.add,S.MixDirection.mixIn);
  if(age>=.22)lids.setAttachment(blink);
 }
 skeleton.updateWorldTransform(S.Physics.update);
}
const eyes=new Set();
const fps=impact?50:20;
for(let i=0;i<(impact?150:480);i++){
 const t=i/fps;
 g.fillStyle='#30343d';g.fillRect(0,0,c.width,c.height);
 const sphere=orb(t+8,8,2);
 for(const [j,rig] of rigs.entries()){
  pose(rig,t-(impact ? .09 : .075));
  const anchor=rig.skeleton.findBone('orb_anchor');
  const x=(view[2]+anchor.worldX)*scale;
  const y=(view[3]-anchor.worldY+(-32.53+1.29*Math.sin(t*Math.PI/2))/.205)*scale;
  pose(rig,t);
  eyes.add(rig.skeleton.findSlot('lids').getAttachment()?.name);
  const layer=rig.raster();
  if(impact){
   for(const name of ['neck','near_elbow','far_elbow','near_hand','far_hand','spine','hip']){
    const b=rig.skeleton.findBone(name);
    const alpha=layer.getContext('2d').getImageData(Math.floor((view[2]+b.worldX)*scale),Math.floor((view[3]-b.worldY)*scale),1,1).data[3];
    assert(alpha>=220,version+' '+name+' frame '+i);
   }
  }
  g.drawImage(layer,j*w,36);
  const size=336*scale;
  g.drawImage(sphere,j*w+x-size/2,36+y-size/2,size,size);
  g.fillStyle='#e6e3e9';g.font='18px Microsoft YaHei';g.textAlign='center';
  g.fillText(j?'v017 · 第二套':'v016 · 黑白原版',(j+.5)*w,26);
 }
 fs.writeFileSync(frames+'/'+String(i).padStart(3,'0')+'.png',c.toBuffer('image/png'));
}
assert.equal(eyes.size,3);
function encode(args){
 const r=spawnSync(ff,['-hide_banner','-loglevel','error','-y',...args],{stdio:'inherit'});
 if(r.status!==0)throw Error('ffmpeg failed '+r.status);
}
encode(['-framerate',String(fps),'-i',frames+'/%03d.png','-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',preview+'/compare.mp4']);
if(impact){
 encode(['-ss','0.80','-t','0.88','-i',preview+'/compare.mp4','-filter_complex','setpts=4*PTS,fps=25,scale=720:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer','-loop','0',preview+'/slow.gif']);
}
encode(['-i',preview+'/compare.mp4','-filter_complex','fps=10,scale=600:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer','-loop','0',preview+'/compare.gif']);
