// Each pair is a capture before and after the fix. Centre both on the actual
// render handoff, which can trail the animation log by one display frame.
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const {createCanvas,loadImage}=require('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const ff=require.resolve('../../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe');
const [out,...runs]=process.argv.slice(2);
assert.equal(runs.length,4);
const shots=runs.map(dir=>{
 const rows=fs.readFileSync(dir+'/motions.csv','utf8').trim().split(/\r?\n/).slice(1).map(line=>line.split(','));
 const cut=rows.findLastIndex(r=>r[3]==='writing')+1;
 assert(cut>0 && rows[cut][3]==='idle');
 const times=rows.map(r=>+r[0]-rows[cut][0]);
 let prior=-1,img;
 return async t=>{
  const k=times.findLastIndex(v=>v<=t+1e-5);
  if(k!==prior){
   img=await loadImage(dir+'/f'+String(k).padStart(5,'0')+'.jpg');
   prior=k;
  }
  return img;
 };
});
const c=createCanvas(1080,1064),g=c.getContext('2d');
g.fillStyle='#181426';g.fillRect(0,0,c.width,c.height);
g.textAlign='center';g.font='bold 24px "Microsoft YaHei"';g.fillStyle='#ffe3af';
g.fillText('修正前',270,34);g.fillText('修正后',810,34);
const job=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1080x1064','-r','60','-i','-',
 '-c:v','libx264','-crf','14','-pix_fmt','yuv420p','-preset','veryfast','-movflags','+faststart',out],
 {stdio:['pipe','inherit','inherit']});
const done=once(job,'close');
for(const speed of [1,1,.25,.25]){
 for(let i=-Math.round(36/speed);i<Math.round(26/speed);i++){
  const frames=await Promise.all(shots.map(f=>f(i*speed/60)));
  for(const [j,img] of frames.entries()){
   const x=540*(j%2)+3,y=51+(j>>1)*506;
   g.drawImage(img,177,241,267,250,x,y,534,500);
   g.fillStyle='#181426cf';g.fillRect(x,y,97,34);
   g.fillStyle='#eee4ff';g.font='bold 19px "Microsoft YaHei"';g.fillText(j<2?'Astra':'Lord',x+48,y+24);
  }
  g.fillStyle='#181426';g.fillRect(466,0,148,49);
  g.fillStyle='#e8dbff';g.fillText(speed===1?'原速':'¼ 速',540,33);
  if(!job.stdin.write(c.data()))await once(job.stdin,'drain');
 }
}
job.stdin.end();assert.equal((await done)[0],0);
execFileSync(ff,['-v','error','-xerror','-i',out,'-f','null','-']);
