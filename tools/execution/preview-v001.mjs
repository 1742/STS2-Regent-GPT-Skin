// Encode the 96 PNG drawings after running astra-v001.mjs.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const rate=48000, length=rate*1.6, samples=new Float32Array(length*2);
const dir='assets/character/execution/v001', cache='.godot/astra-shot';
const {PI,exp,sin,cos}=Math, tau=2*PI;
let seed=19841;
const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1};
const bell=(t,hz,len)=>{
 if(t<=0)return 0;
 return (1-exp(-550*t))*exp(-t/len)*(sin(tau*t*hz)+.34*sin(tau*t*hz*2.006)+.12*sin(tau*t*hz*3.11));
};
for(let channel=0;channel<2;channel++){
 let low=0,mid=0,peak=0;
 for(let i=0;i<length;i++){
  const t=i/rate, a=t-1.302, air=noise(), time=t-channel*.0015;
  low+=(air-low)*.019;mid+=(air-mid)*.096;peak+=(air-peak)*.37;
  let amp=.18*bell(time-.036,554.37,.27)+.1*bell(time-.116,831,.33)+.06*bell(time-.213,1108,.43);
  const gust=exp(-(((t-.865)/.33)**2)),pass=exp(-(((t-.988+.045*channel)/.071)**2));
  amp+=gust*(.17*sin(tau*(48*t+19*t*t))+.7*low+.085*sin(tau*(152*t+104*t*t)))+.54*pass*(mid-low);
  if(a>0){
   amp+=exp(-a*19)*(1-exp(-a*980))*(.91*sin(tau*(68*a+.96*(1-exp(-125*a))))+.63*mid);
   amp+=.46*(air-peak)*exp(-a*129);
  }
  amp+=.23*bell(time-1.353,1108.73,.15)+.14*bell(time-1.39,1661.22,.13)+.08*bell(time-1.416,2217.46,.113);
  samples[2*i+channel]=.73*Math.tanh(amp)*Math.min(1,(1.6-t)/.080);
 }
}
fs.writeFileSync(cache+'/cue.f32',Buffer.from(samples.buffer));
function encode(...args){
 execFileSync('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-y',...args],{stdio:'inherit'});
}
const input=['-framerate','60','-i',cache+'/shot-%03d.png'];
encode(...input,'-f','f32le','-ar','48000','-ac','2','-i',cache+'/cue.f32','-t','1.6','-c:v','libx264','-crf','14','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',dir+'/astra.mp4');
encode('-framerate','15','-i',cache+'/shot-%03d.png','-frames:v','96','-c:v','libx264','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',dir+'/slow.mp4');
const picks=[0,12,24,32,39,44,49,53,56,58,60,63,68,71,73,75,78,81,84,95];
const draw="drawtext=fontfile='C\\:/Windows/Fonts/arial.ttf':text='%{n}':fontcolor=white:fontsize=18:box=1:boxcolor=black@0.6:x=8:y=8";
encode(...input,'-vf',"scale=448:252,"+draw+",select='"+picks.map(n=>'eq(n,'+n+')').join('+')+"',tile=4x5",'-frames:v','1','-q:v','2',dir+'/storyboard.jpg');
