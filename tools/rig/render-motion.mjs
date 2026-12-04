import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import {TextureAtlas,AtlasAttachmentLoader,SkeletonJson,Skeleton,Physics,MixBlend,MixDirection} from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
const req=createRequire(import.meta.url),{createCanvas:C,loadImage}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const d=process.argv.includes('--push')?'assets/character/rig/v003/':'assets/character/rig/v002/',base=d+'export/regent-study',read=p=>fs.readFileSync(p,'utf8'),atlas=new TextureAtlas(read(base+'.atlas')),data=new SkeletonJson(new AtlasAttachmentLoader(atlas)).readSkeletonData(JSON.parse(read(base+'.json'))),s=new Skeleton(data),anim=data.findAnimation('play');
import {renderer} from './raster.mjs';
const {raster,c,dst}=await renderer(base,s,C,loadImage);
function draw(t,hide=false){
 s.setToSetupPose();anim.apply(s,-1,t,false,[],1,MixBlend.replace,MixDirection.mixIn);s.updateWorldTransform(Physics.update);return raster(hide);
}
const save=(n,c)=>fs.writeFileSync(d+'preview/'+n+'.png',c.toBuffer('image/png'));
const board=C(1500,1200),b=board.getContext('2d');b.fillStyle='#465466';b.fillRect(0,0,1500,1200);
[0,.38,.5,.62,.72,.83,1.05,1.76,1.92].forEach((t,i)=>{draw(t);b.drawImage(c,425,340,760,608,(i%3)*500,Math.floor(i/3)*400,500,400);b.fillStyle='white';b.font='17px Arial';b.fillText(t+' s',i%3*500+10,Math.floor(i/3)*400+28)});
save('motion-check',board);save('underpaint',draw(0,true));save('idle',draw(0));const start=Buffer.from(dst);save('open',draw(1.05));draw(2.4);assert(start.equals(Buffer.from(dst)),'loop seam');
anim.apply(s,-1,.68,false,[],1,MixBlend.replace,MixDirection.mixIn);
data.findAnimation('idle_loop').apply(s,-1,0,true,[],1,MixBlend.replace,MixDirection.mixIn);
for(const slot of s.slots)assert.equal(slot.getAttachment()?.name??null,slot.data.attachmentName??null,'reset '+slot.data.name);
for(const b of s.bones)for(const key of ['x','y','rotation','scaleX','scaleY'])assert(Math.abs(b[key]-b.data[key])<.001,'reset '+b.data.name);
console.log('Loop and interrupted idle reset passed');
if(!process.argv.includes('--video'))process.exit(0);
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',out=d+'preview/',video=C(800,1000),vg=video.getContext('2d');
const enc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','800x1000','-r','30','-i','pipe:0','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',out+'play.mp4'],{stdio:['pipe','inherit','inherit']});
const done=once(enc,'exit'),sheet=C(3840,5976),sg2=sheet.getContext('2d');
for(let i=0;i<72;i++){
 draw(i/30);const small=C(480,664),sg=small.getContext('2d');sg.drawImage(c,0,0,480,664);sg2.drawImage(small,(i%8)*480,Math.floor(i/8)*664);vg.fillStyle='#283443';vg.fillRect(0,0,800,1000);vg.fillStyle='#1a2231';vg.beginPath();vg.ellipse(391,952,115,11,0,0,Math.PI*2);vg.fill();vg.drawImage(c,10,0,723,1000);
 if(!enc.stdin.write(vg.getImageData(0,0,800,1000).data))await once(enc.stdin,'drain');
}
enc.stdin.end();assert.equal((await done)[0],0);

fs.writeFileSync(out+'frames.webp',sheet.toBuffer('image/webp',94));

const gif=spawn(ff,['-loglevel','error','-y','-i',out+'play.mp4','-filter_complex','fps=25,scale=448:560:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle','-loop','0',out+'play.gif'],{stdio:'inherit'});
assert.equal((await once(gif,'exit'))[0],0);
