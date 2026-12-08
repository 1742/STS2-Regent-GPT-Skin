import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
const req=createRequire(import.meta.url),{createCanvas,loadImage}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const out='assets/vfx/lunar/v003/',base='assets/vfx/strike/v007/',ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
fs.mkdirSync(out,{recursive:true});
const c=createCanvas(1280,720),draw=req('./lunar-v001.js')(c.getContext('2d'),await loadImage(base+'arena.png'),await loadImage(base+'poses.png'),createCanvas,true);
for(const mode of ['ring','burst']){
 const enc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','50','-i','-','-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p',out+mode+'.mp4'],{stdio:['pipe','inherit','inherit']});
 const done=once(enc,'close');
 for(let t=-300;t<1950;t+=20){
  draw(t,4,false,300,true,true,mode,true);
  if(t===280)fs.writeFileSync(out+mode+'.png',c.toBuffer('image/png'));
  if(!enc.stdin.write(c.data()))await once(enc.stdin,'drain')
 }
 enc.stdin.end();if((await done)[0])throw Error(mode)
}
const filter='[0:v]crop=480:300:578:236[a];[1:v]crop=480:300:578:236[b];[a][b]hstack,trim=start=0.4:end=1.95,setpts=2*(PTS-STARTPTS),fps=25,split[c][d];[c]palettegen[p];[d][p]paletteuse=dither=bayer';
if(spawnSync(ff,['-loglevel','error','-y','-i',out+'ring.mp4','-i',out+'burst.mp4','-filter_complex',filter,'-loop','0',out+'compare.gif'],{stdio:'inherit'}).status)throw Error('compare');
