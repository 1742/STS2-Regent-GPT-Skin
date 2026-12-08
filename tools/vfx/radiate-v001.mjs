import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
const req=createRequire(import.meta.url),{createCanvas,loadImage}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const out='assets/vfx/radiate/v001/',base='assets/vfx/strike/v007/',ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(out+'arena.js','window.pulseArena="data:image/png;base64,'+fs.readFileSync(base+'arena.png').toString('base64')+'";');
const c=createCanvas(1280,720),args=[c.getContext('2d'),await loadImage(base+'arena.png'),await loadImage(base+'poses.png'),createCanvas,true];
const pulse=req('./pulse-v001.js'),draw=pulse(...args,req('./radiate-v001.js')),old=pulse(...args);
const common=['-loglevel','error','-y'],video=['-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart'];
for(const t of [90,154,184,269,371,515,894,1320,1695]){
 draw(t,4,true,true,true,true,122);fs.writeFileSync(out+t+'.png',c.toBuffer('image/png'))
}
if(!process.argv.includes('--still')){
 for(const [name,count,fn] of [['four',4,draw],['double',2,draw],['original',2,old]]){
  const enc=spawn(ff,[...common,'-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','50','-i','-',...video,out+name+'.mp4'],{stdio:['pipe','inherit','inherit']});
  const done=once(enc,'close');
  for(let t=-300;t<1780+(count-2)*370;t+=20){
   fn(t,count,true,true,true,true,122);
   if(!enc.stdin.write(c.data()))await once(enc.stdin,'drain')
  }
  enc.stdin.end();if((await done)[0])throw Error(name)
 }
 function run(...args){if(spawnSync(ff,[...common,...args],{stdio:'inherit'}).status)throw Error(args.at(-1))}
 run('-i',out+'double.mp4','-i',out+'original.mp4','-filter_complex','[0:v]crop=1120:490:80:54[a];[1:v]crop=1120:490:80:54[b];[a][b]vstack',...video,out+'compare.mp4');
 for(const name of ['four','compare'])run('-i',out+name+'.mp4','-filter_complex',(name==='four'?'crop=1120:490:80:54,':'')+'setpts=2*PTS,fps=25,scale=700:-2,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer','-loop','0',out+name+'.gif')
}
