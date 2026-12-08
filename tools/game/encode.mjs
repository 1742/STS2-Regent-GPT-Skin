import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {pipeline} from 'node:stream/promises';
const input=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]);
const ff=path.resolve('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe');
const times=fs.readFileSync(path.join(input,'times.txt'),'utf8').trim().split(/\s+/).map(Number);
const meteor=fs.existsSync(path.join(input,'events.txt'))&&fs.readFileSync(path.join(input,'events.txt'),'utf8').includes('meteor contact')&&
 fs.readFileSync(path.join(input,'game.log'),'utf8').includes('[test] meteor passed');
const landing=fs.existsSync(path.join(input,'events.txt'))&&fs.readFileSync(path.join(input,'events.txt'),'utf8').includes('landing contact');
if(!times.length || times.at(-1)<(meteor||landing?7:13) || times.some((t,i)=>!Number.isFinite(t)||(i&&t<=times[i-1])))throw Error('Incomplete capture');
const fps=process.argv[4]==="--40fps"?40:times.length/times.at(-1)>40?60:25;
fs.mkdirSync(out,{recursive:true});
// Sample the nearest captured frame at each output timestamp. The bundled
// FFmpeg concat demuxer otherwise rounds individual JPEG timestamps to 25 Hz.
async function* frames(){
 let i=0,buf;
 for(let n=0;n<=Math.round(times.at(-1)*fps);n++){
  const prev=i;
  while(i+1<times.length && times[i]+times[i+1]<=2*n/fps)i++;
  if(!buf||i!==prev)buf=await fs.promises.readFile(path.join(input,'f'+String(i).padStart(5,'0')+'.jpg'));
  yield buf;
 }
}
const enc=spawn(ff,['-loglevel','error','-y','-f','image2pipe','-r',String(fps),'-vcodec','mjpeg','-i','pipe:0','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',path.join(out,'combat.mp4')],{stdio:['pipe','inherit','inherit']});
const done=once(enc,'exit');
await pipeline(frames(),enc.stdin);
if((await done)[0]!==0)throw Error('Encoding failed');
if(fs.existsSync(path.join(input,'motions.csv'))){
 for(const n of ['motions.csv','events.txt'])fs.copyFileSync(path.join(input,n),path.join(out,n));
}else if(fs.existsSync(path.join(input,'death.csv'))){
 fs.copyFileSync(path.join(input,'death.csv'),path.join(out,'death.csv'));
}else for(const n of ['idle','attack','defend','return'])fs.copyFileSync(path.join(input,n+'.png'),path.join(out,n+'.png'));
console.log(times.length,'frames',times.at(-1),'seconds');
