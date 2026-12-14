// node tools/game/execution-reel.mjs <record run directory> <output.mp4>
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const [run,output]=process.argv.slice(2);
if(!run||!output)throw Error('Expected record run directory and output.mp4');
const ffmpeg=path.resolve('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe');
const times=fs.readFileSync(path.join(run,'capture-us.txt'),'utf8').trim().split(/\s+/).map(Number);
if(times[0]!==0||times.some((us,i)=>!Number.isFinite(us)||(i&&us<=times[i-1])))throw Error('Invalid frame times');
// Sample on the display clock so a short 24 fps exposure isn't lost to a
// second 24 fps rounding pass. No interpolated images.
const fps=60;
const frames=[];
let cached=-1;
for(let k=0,i=0;k*1e6/fps<=times.at(-1);k++){
    const t=k*1e6/fps;
    while(i+1<times.length&&times[i+1]<=t)i++;
    frames.push(i===cached ? frames.at(-1) : fs.readFileSync(path.join(run,'capture',String(i).padStart(4,'0')+'.jpg')));
    cached=i;
}
fs.mkdirSync(path.dirname(output),{recursive:true});
const mix=path.join(run,'mix.wav');
const sound=fs.existsSync(mix)?['-i',mix,'-c:a','aac','-b:a','192k']:['-an'];
execFileSync(ffmpeg,['-v','error','-n','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-',
    ...sound,'-t',String(frames.length/fps),'-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',output],
    {input:Buffer.concat(frames),stdio:['pipe','inherit','inherit']});
console.log(output,frames.length,'frames at',fps,'fps');
