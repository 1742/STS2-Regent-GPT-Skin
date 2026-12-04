import {effects} from './effects.mjs';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from '../rig/raster.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const root='assets/character/rig/v004/',base=root+'export/regent-study',out='assets/vfx/guard/v001/';
fs.mkdirSync(out,{recursive:true});
const read=x=>fs.readFileSync(base+x,'utf8');
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(read('.atlas')))).readSkeletonData(JSON.parse(read('.json')));
const s=new S.Skeleton(data),idle=data.findAnimation('idle_loop'),{raster}=await renderer(base,s,C,loadImage,.4,true);
assert.equal(idle.duration,12);
const bg=C(1280,720),b=bg.getContext('2d');
b.drawImage(await loadImage(root+'idle-only/idle.png'),0,0);
// Restore the narrow strip hidden by the screenshot's baked-in actor.
// Interpolate between nearby scenery, retaining the original shadow and HUD.
const patch=b.getImageData(220,270,160,220),p=patch.data;
for(let y=0;y<220;y++){
 let l=160,r=-1;
 for(let x=12;x<147;x++){
  const i=(160*y+x)*4;
  if(p[i+2]>33){l=Math.min(l,x);r=x}
 }
 if(r<0)continue;
 l-=4;r+=4;
 for(let x=l+1;x<r;x++)for(let k=0;k<3;k++){
  const i=640*y+k,f=(x-l)/(r-l);
  p[i+4*x]=p[i+4*l]*(1-f)+p[i+4*r]*f;
 }
}
b.putImageData(patch,220,270);
const frame=C(1280,720),v=frame.getContext('2d'),tile=C(1080,900),g=tile.getContext('2d');
const {guard:effect,ease}=effects(g);
const half=C(540,450),h=half.getContext("2d");
function draw(time,t){
 s.setToSetupPose();idle.apply(s,-1,time,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);s.updateWorldTransform(S.Physics.update);
 const actor=raster(),ag=actor.getContext('2d');
 if(t>=0&&t<.7){
  ag.save();ag.globalCompositeOperation='source-atop';ag.globalAlpha=ease(t/.1)*(1-ease((t-.29)/.36));
  const light=ag.createLinearGradient(240,0,386,0);light.addColorStop(0,'#68adff00');light.addColorStop(1,'#adf5ffbb');ag.fillStyle=light;ag.fillRect(0,0,480,664);ag.restore();
 }
 g.resetTransform();g.clearRect(0,0,1080,900);g.scale(3,3);g.translate(180,150);
 effect(t,false);
 const scale=.205*2/3;
 g.drawImage(actor,-650*scale,106-1584*scale,1200*scale,1660*scale);
 effect(t,true);
 h.clearRect(0,0,540,450);h.drawImage(tile,0,0,540,450);
 v.drawImage(bg,0,0);v.drawImage(half,135,233,360,300);
}
draw(1.29,.29);fs.writeFileSync(out+'peak.png',frame.toBuffer('image/png'));
if(process.argv.includes('--still'))process.exit(0);
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const enc=spawn(ff,['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','60','-i','pipe:0','-c:v','libx264','-threads','4','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',out+'guard.mp4'],{stdio:['pipe','inherit','inherit']});
const done=once(enc,'exit');
for(let i=0;i<720;i++){
 const time=i/60;draw(time,time%3-1);
 if(!enc.stdin.write(v.getImageData(0,0,1280,720).data))await once(enc.stdin,'drain');
}
enc.stdin.end();assert.equal((await done)[0],0);
assert.equal(spawnSync(ff,['-y','-loglevel','error','-i',out+'guard.mp4','-t','3','-filter_complex','crop=540:360:102:192,fps=30,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle','-loop','0',out+'detail.gif'],{stdio:'inherit'}).status,0);
