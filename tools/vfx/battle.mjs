import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from '../rig/raster.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
import {effects} from './effects.mjs';
export async function render(mode){
const root='assets/character/rig/v005/',base=root+'export/regent-study',out='assets/vfx/'+mode+'/'+(mode==='guard'?'v002':'v001')+'/';
fs.mkdirSync(out,{recursive:true});
const read=x=>fs.readFileSync(base+x,'utf8');
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(read('.atlas')))).readSkeletonData(JSON.parse(read('.json')));
const s=new S.Skeleton(data),idle=data.findAnimation('idle_loop'),{raster}=await renderer(base,s,C,loadImage,.4,true);
assert.equal(idle.duration,12);
const bg=C(1280,720),b=bg.getContext('2d');
b.drawImage(await loadImage(root+'combat/idle.png'),0,0);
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
const frame=C(1280,720),v=frame.getContext('2d'),tile=C(2112,624),g=tile.getContext('2d');
const {guard,strike,ease}=effects(g);
function draw(time){
 const slot=Math.floor(time/3),t=time%3-1;
 const defend=mode==='guard'||(mode==='compare'&&slot%2===0);
 const far=mode==='compare'?slot===3:slot%2===1;
 s.setToSetupPose();idle.apply(s,-1,time,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 s.updateWorldTransform(S.Physics.update);
 const actor=raster(),ag=actor.getContext('2d');
 if(t>=0&&t<(defend ? .7 : .39)){
  ag.save();ag.globalCompositeOperation='source-atop';ag.globalAlpha=defend ? ease(t/.1)*(1-ease((t-.29)/.36)) : ease(t/.06)*(1-ease((t-.11)/.28));
  const light=ag.createLinearGradient(240,0,386,0);
  light.addColorStop(0,'#68adff00');light.addColorStop(1,defend?'#adf5ffbb':'#bcf3ffcc');
  ag.fillStyle=light;ag.fillRect(0,0,480,664);ag.restore();
 }
 g.resetTransform();g.clearRect(0,0,tile.width,tile.height);g.scale(2,2);g.translate(-144,-192);
 const sphere=front=>{g.save();g.translate(315,383);guard(t,front);g.restore()};
 if(defend)sphere(false);
 const scale=.205*2/3;
 g.drawImage(actor,315-650*scale,489-1584*scale,1200*scale,1660*scale);
 if(defend)sphere(true);else strike(t,far);
 v.drawImage(bg,0,0);v.drawImage(tile,144,192,1056,312);
}
draw(1+(mode==='strike'?13:17)/60);fs.writeFileSync(out+'peak.png',frame.toBuffer('image/png'));
if(process.argv.includes('--still'))return;
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
// Send only the animated region. The remaining pixels come from the same battle still.
const width=mode==='guard'?360:1056;
const enc=spawn(ff,['-y','-loglevel','error','-framerate','60','-i',root+'combat/idle.png','-f','rawvideo','-pix_fmt','rgba','-s',width+'x312','-r','60','-i','pipe:0','-filter_complex','[0:v]loop=loop=-1:size=1:start=0,setpts=N/(60*TB)[bg];[bg][1:v]overlay=144:192:shortest=1','-c:v','libx264','-threads','4','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',out+mode+'.mp4'],{stdio:['pipe','inherit','inherit']});
const done=once(enc,'exit');
for(let i=0;i<720;i++){
 draw(i/60);
 if(!enc.stdin.write(v.getImageData(144,192,width,312).data))await once(enc.stdin,'drain');
}
enc.stdin.end();assert.equal((await done)[0],0);
assert.equal(spawnSync(ff,['-y','-loglevel','error','-i',out+mode+'.mp4','-t',mode==='guard'?'3':'6','-filter_complex',(mode==='guard'?'crop=540:360:102:192':'crop=1024:336:160:190')+',fps=30,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle','-loop','0',out+'detail.gif'],{stdio:'inherit'}).status,0);
}
