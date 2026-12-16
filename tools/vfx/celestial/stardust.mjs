import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
const req=createRequire(import.meta.url),{createCanvas,loadImage}=req('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const out='build/vfx/stardust/',base='assets/vfx/shared/arena/v001/export/',ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
fs.mkdirSync(out,{recursive:true});
const c=createCanvas(1280,720),draw=req('./stardust.js')(c.getContext('2d'),await loadImage(base+'arena.png'),await loadImage(base+'poses.png'),createCanvas);
const pixels=(...a)=>{draw(...a);return Buffer.from(c.data())};
assert(pixels(124,0).equals(pixels(124,16)));
for(let i=1;i<7;i++)assert(pixels(124+i*145,i).equals(pixels(124+i*145,16)));
assert(pixels(5000,0).equals(pixels(5000,16)));
for(let i=0;i<16;i++){const s=draw.shot(i,4,'random');assert.deepEqual(s.point(1),[s.X,s.Y])}
console.log(Array.from({length:8},(_,i)=>draw.shot(i,4,'random').far?'far':'near'));
for(const t of [100,150,235,307,342,455,622,901,1070,1240]){
 draw(t);fs.writeFileSync(out+t+'.png',c.toBuffer('image/png'))
}
if(!process.argv.includes('--still')){
 for(const [name,count,gap,target] of [['six',6,145,'random'],['one',1,300,'far'],['rapid',16,85,'random'],['focus',4,300,'near']]){
  const enc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','60','-i','-','-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',out+name+'.mp4'],{stdio:['pipe','inherit','inherit']});
  const done=once(enc,'close');
  for(let i=-18;i/60*1000<1480+(count-1)*gap;i++){
   draw(i/60*1000,count,gap,target);if(!enc.stdin.write(c.data()))await once(enc.stdin,'drain')
  }
  enc.stdin.end();if((await done)[0])throw Error(name)
 }
 if(spawnSync(ff,['-loglevel','error','-y','-i',out+'six.mp4','-filter_complex','crop=1100:478:60:55,setpts=2*PTS,fps=30,scale=880:-2,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer','-loop','0',out+'six.gif'],{stdio:'inherit'}).status)throw Error('gif')
}
