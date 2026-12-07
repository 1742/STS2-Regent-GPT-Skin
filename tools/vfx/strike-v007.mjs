import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
const require=createRequire(import.meta.url),study=require('./ring-v007.js');
const {createCanvas:C,loadImage}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const dir='assets/vfx/strike/v007/',ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
fs.mkdirSync(dir,{recursive:true});
const bg=C(1280,720),b=bg.getContext('2d'),poses=C(3520,3150),p=poses.getContext('2d');
b.drawImage(await loadImage('assets/game/0.2.0/idle.png'),0,0);
const patch=b.getImageData(215,259,185,234),src=b.getImageData(410,259,185,234);
for(let y=0;y<234;y++)for(let x=0;x<185;x++){
 const a=Math.min(1,x/23,(184-x)/17,y/23,(233-y)/5);
 for(let k=0;k<3;k++){const i=(185*y+x)*4+k;patch.data[i]=patch.data[i]*(1-a)+src.data[i]*a}
}
b.putImageData(patch,215,259);
p.imageSmoothingQuality='high';
for(let i=0;i<69;i++)p.drawImage(await loadImage('.godot/game-build/motion-frames/attack/'+(40+i)+'.png'),i%10*352,Math.floor(i/10)*450,352,450);
fs.writeFileSync(dir+'arena.png',bg.toBuffer('image/png'));
fs.writeFileSync(dir+'poses.png',poses.toBuffer('image/png'));
const scene=C(1280,720),draw=study(scene.getContext('2d'),bg,poses),pair=C(960,880),g=pair.getContext('2d');
function compare(t){
 for(let j=0;j<2;j++){
  draw(t,j);g.drawImage(scene,160,80,960,440,0,j*440,960,440);
  g.fillStyle='#111522df';g.fillRect(18,18+j*440,198,37);
  g.font='bold 19px Arial';g.fillStyle='#ffdf98';g.fillText(j?'B    Contact  180 ms':'A    Contact  270 ms',30,43+j*440);
 }
 g.fillStyle='#111522';g.fillRect(0,438,960,4);
 g.fillStyle='#111522df';g.fillRect(790,18,151,37);
 g.fillStyle=t>=180?'#ffdf98':'#ddd';g.fillText((t>=0?'+':'')+t+' ms',814,43)
}
for(const t of [110,180,240,270,440,620]){
 compare(t);fs.writeFileSync(dir+t+'.png',pair.toBuffer('image/png'))
}
if(process.argv.includes('--still'))process.exit();
const enc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','960x880','-r','100','-i','-','-an','-vcodec','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',dir+'compare.mp4'],{stdio:['pipe','inherit','inherit']});
const done=once(enc,'close');
for(let t=-300;t<1500;t+=10){compare(t);if(!enc.stdin.write(pair.data()))await once(enc.stdin,'drain')}
enc.stdin.end();if((await done)[0])throw Error('video');
const gif=spawnSync(ff,['-loglevel','error','-y','-i',dir+'compare.mp4','-filter_complex','setpts=2*PTS,fps=50,scale=640:-2,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer','-loop','0',dir+'compare.gif'],{stdio:'inherit'});
if(gif.status)throw Error('gif');
