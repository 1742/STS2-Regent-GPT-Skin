import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
const req=createRequire(import.meta.url),{createCanvas,loadImage}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const clean=process.argv.includes('--v004'),fan=clean||process.argv.includes('--v003'),back=fan||process.argv.includes('--v002');
const root='assets/vfx/',out=root+(clean?'starlight/v004/':fan?'starlight/v003/':back?'starlight/v002/':'starlight/v001/'),base=root+'strike/v007/';
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
fs.mkdirSync(out,{recursive:true});
const c=createCanvas(1280,720),draw=req('./starlight-v001.js')(c.getContext('2d'),await loadImage(base+'arena.png'),await loadImage(base+'poses.png'),createCanvas,back?ctx=>req('./starlight-v002.js')(ctx,fan,clean):null);
for(const [name,far,count] of [['single',false,1],['far',true,1],['triple',false,3],['quad',true,4]]){
 for(const t of [65,150,200,260,285,305,395,480,565,680,1100]){
  draw(t,far,count);fs.writeFileSync(out+name+'-'+t+'.png',c.toBuffer('image/png'))
 }
 if(process.argv.includes('--still'))continue;
 const enc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','100','-i','-','-an','-vcodec','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',out+name+'.mp4'],{stdio:['pipe','inherit','inherit']});
 const done=once(enc,'close');
 for(let t=-300;t<1500+(count-1)*(fan?155:235);t+=10){draw(t,far,count);if(!enc.stdin.write(c.data()))await once(enc.stdin,'drain')}
 enc.stdin.end();if((await done)[0])throw Error(name);
 if(name==='single'||name==='triple'){
  const filter='crop=1050:490:136:54,setpts=2*PTS,fps=40,scale=800:-2,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer';
  if(spawnSync(ff,['-loglevel','error','-y','-i',out+name+'.mp4','-filter_complex',filter,'-loop','0',out+name+'.gif'],{stdio:'inherit'}).status)throw Error('gif')
 }
}

if(back&&!fan&&!process.argv.includes('--still')&&fs.existsSync(root+'starlight/v001/single.mp4')){
 const args=['-loglevel','error','-y','-i',out+'single.mp4','-i',root+'starlight/v001/single.mp4','-filter_complex',
 '[0:v]crop=1060:490:110:54[a];[1:v]crop=1060:490:110:54[b];[a][b]vstack,fps=50',
 '-c:v','libx264','-crf','16','-pix_fmt','yuv420p',out+'compare.mp4'];
 if(spawnSync(ff,args,{stdio:'inherit'}).status)throw Error('comparison')
}
if(back&&!fan&&!process.argv.includes('--still')&&fs.existsSync(root+'strike/v005/strike.mp4')){
 const args=['-loglevel','error','-y','-i',out+'single.mp4','-ss','0.595','-i',root+'strike/v005/strike.mp4','-filter_complex',
 '[0:v]crop=1060:490:110:54[a];[1:v]crop=1060:490:110:54[b];[a][b]vstack=shortest=1,fps=50',
 '-c:v','libx264','-crf','16','-pix_fmt','yuv420p',out+'legacy.mp4'];
 if(spawnSync(ff,args,{stdio:'inherit'}).status)throw Error('legacy comparison')
}

if(fan&&!process.argv.includes('--still')){
 const prev=root+(clean?'starlight/v003/':'starlight/v002/')+'triple.mp4';
 if(fs.existsSync(prev)){
  const args=['-loglevel','error','-y','-i',out+'triple.mp4','-i',prev,'-filter_complex',
   '[0:v]crop=1060:490:110:54[a];[1:v]crop=1060:490:110:54[b];[a][b]vstack,fps=50',
   '-c:v','libx264','-crf','16','-pix_fmt','yuv420p',out+'compare.mp4'];
  if(spawnSync(ff,args,{stdio:'inherit'}).status)throw Error('comparison')
 }
}
