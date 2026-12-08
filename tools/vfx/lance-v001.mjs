import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
const req=createRequire(import.meta.url),{createCanvas,loadImage}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const continuous=process.argv.includes('--v007'),foreground=continuous||process.argv.includes('--v006'),deeper=foreground||process.argv.includes('--v005'),spinning=deeper||process.argv.includes('--v004'),original=process.argv.includes('--v003'),drill=spinning||original||process.argv.includes('--v002'),out=continuous?'assets/vfx/lance/v007/':foreground?'assets/vfx/lance/v006/':deeper?'assets/vfx/lance/v005/':spinning?'assets/vfx/lance/v004/':original?'assets/vfx/lance/v003/':drill?'assets/vfx/lance/v002/':'assets/vfx/lance/v001/',base='assets/vfx/strike/v007/',ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
fs.mkdirSync(out,{recursive:true});
const img=drill?await loadImage(spinning?'assets/vfx/lance/spin/v001/spin.png':'assets/vfx/lance/design/v003/body.png'):null;
const c=createCanvas(1280,720),draw=req('./starlight-v001.js')(c.getContext('2d'),await loadImage(base+'arena.png'),await loadImage(base+'poses.png'),createCanvas,drill?tools=>req(spinning?'./lance-v004.js':original?'./lance-v003.js':'./lance-v002.js')(tools,img,deeper,foreground,continuous):req('./lance-v001.js'));
const opts=['-loglevel','error','-y'];
function encode(...args){if(spawnSync(ff,[...opts,...args],{stdio:'inherit'}).status)throw Error('encode')}
for(const [name,far,count] of [['single',false,1],['triple',false,3],['eight',true,8]]){
 const extra=(count-1)*365;
 for(const t of [165,268,300,305,335,375,475,590,625,extra+370,extra+276,extra+420]){
  draw(t,far,count);fs.writeFileSync(out+name+'-'+t+'.png',c.toBuffer('image/png'))
 }
 if(process.argv.includes('--still'))continue;
 const enc=spawn(ff,[...opts,'-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','100','-i','-','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',out+name+'.mp4'],{stdio:['pipe','inherit','inherit']});
 const done=once(enc,'close');
 for(let t=-300;t<1500+extra;t+=10){draw(t,far,count);if(!enc.stdin.write(c.data()))await once(enc.stdin,'drain')}
 enc.stdin.end();if((await done)[0])throw Error(name);
 if(count<8)encode('-i',out+name+'.mp4','-filter_complex','crop=1160:490:54:54,setpts=2*PTS,fps=40,scale=800:-2,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer','-loop','0',out+name+'.gif')
}
if(!process.argv.includes('--still'))encode('-i',out+'single.mp4','-i',out+'triple.mp4','-filter_complex','[0:v]crop=1160:490:54:54[a];[1:v]crop=1160:490:54:54[b];[a][b]vstack,fps=50','-c:v','libx264','-crf','16',out+'compare.mp4')

const prev=continuous?'assets/vfx/lance/v006/triple.mp4':foreground?'assets/vfx/lance/v005/triple.mp4':deeper?'assets/vfx/lance/v004/triple.mp4':spinning?'assets/vfx/lance/v003/triple.mp4':'assets/vfx/lance/v002/triple.mp4';
if((spinning||original)&&!process.argv.includes('--still')&&fs.existsSync(prev)){
 encode('-i',out+'triple.mp4','-i',prev,'-filter_complex','[0:v]crop=1100:490:55:54[a];[1:v]crop=1100:490:55:54[b];[a][b]vstack,fps=50','-c:v','libx264','-crf','16',out+'previous.mp4')
}

const previousEight=continuous?'assets/vfx/lance/v006/eight.mp4':foreground?'assets/vfx/lance/v005/eight.mp4':'assets/vfx/lance/v004/eight.mp4';
if(deeper&&!process.argv.includes('--still')&&fs.existsSync(previousEight)){
 encode('-i',out+'eight.mp4','-i',previousEight,'-filter_complex','[0:v]crop=1200:490:48:54[a];[1:v]crop=1200:490:48:54[b];[a][b]vstack,fps=50','-c:v','libx264','-crf','16',out+'eight-previous.mp4')
}
