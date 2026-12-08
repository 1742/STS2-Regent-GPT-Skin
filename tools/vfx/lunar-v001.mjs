import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
const req=createRequire(import.meta.url),{createCanvas,loadImage}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const silver=process.argv.includes('--v002');
const out='assets/vfx/lunar/'+(silver?'v002/':'v001/'),base='assets/vfx/strike/v007/',ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(out+'arena.js','window.lunarArena="data:image/png;base64,'+fs.readFileSync(base+'arena.png').toString('base64')+'";');
const c=createCanvas(1280,720),draw=req('./lunar-v001.js')(c.getContext('2d'),await loadImage(base+'arena.png'),await loadImage(base+'poses.png'),createCanvas,silver);
for(const t of [150,208,256,429,558,1170,1330,1740]){
 draw(t);fs.writeFileSync(out+t+'.png',c.toBuffer('image/png'))
}
if(!process.argv.includes('--still')){
 for(const [name,count,far,gap] of [['four',4,false,300],['one',1,true,300],['eight',8,true,180]]){
  const enc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','50','-i','-','-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',out+name+'.mp4'],{stdio:['pipe','inherit','inherit']});
  const done=once(enc,'close');
  for(let t=-300;t<Math.max(1520,1050+(count-1)*gap);t+=20){
   draw(t,count,far,gap);if(!enc.stdin.write(c.data()))await once(enc.stdin,'drain')
  }
  enc.stdin.end();if((await done)[0])throw Error(name)
 }
 if(spawnSync(ff,['-loglevel','error','-y','-i',out+'four.mp4','-filter_complex','crop=1120:488:0:56,setpts=2*PTS,fps=25,scale=800:-2,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer','-loop','0',out+'four.gif'],{stdio:'inherit'}).status)throw Error('gif')
}

if(silver&&!process.argv.includes('--still')){
 const prev='assets/vfx/lunar/v001/four.mp4';
 if(fs.existsSync(prev)){
  const run=args=>{if(spawnSync(ff,['-loglevel','error','-y',...args],{stdio:'inherit'}).status)throw Error(args.at(-1))};
  run(['-i',out+'four.mp4','-i',prev,'-filter_complex','[0:v]crop=1120:488:0:56[a];[1:v]crop=1120:488:0:56[b];[a][b]vstack','-c:v','libx264','-crf','16','-pix_fmt','yuv420p',out+'compare.mp4']);
  run(['-i',out+'compare.mp4','-filter_complex','setpts=2*PTS,fps=25,scale=680:-2,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer','-loop','0',out+'compare.gif'])
 }
}
