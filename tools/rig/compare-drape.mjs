import fs from 'node:fs';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
const {createCanvas}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const root='assets/character/rig/',out=root+'v015/preview/',label='.godot/rig-analysis/drape-label.png';
const c=createCanvas(1200,430),g=c.getContext('2d');
for(const [i,name] of ['v014','v015'].entries()){
 g.fillStyle='#fff2e6';g.font='bold 26px Arial';g.fillText(name,24+600*i,37);
}
g.fillStyle='#6d7079';g.fillRect(599,0,2,430);fs.writeFileSync(label,c.toBuffer('image/png'));
const run=args=>execFileSync(ff,['-y','-loglevel','error',...args]);
run(['-ss','2.48','-i',root+'v014/preview/slow.mp4','-ss','2.48','-i',out+'slow.mp4','-i',label,
 '-filter_complex','[0:v]crop=600:430:30:184[a];[1:v]crop=600:430:30:184[b];[a][b]hstack[pair];[pair][2:v]overlay=0:0',
 '-t','2.85','-pix_fmt','yuv420p','-c:v','libx264','-crf','15','-movflags','+faststart',out+'compare.mp4']);
run(['-i',out+'compare.mp4','-filter_complex','fps=25,scale=960:344:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4','-loop','0',out+'compare.gif']);
