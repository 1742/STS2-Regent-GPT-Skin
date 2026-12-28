// Export two synchronized 40 fps gallery clips from the offline game captures.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const ff=createRequire(import.meta.url).resolve('../../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe');
const runs=process.argv.slice(2);
assert.equal(runs.length,2,'Expected Astra and Lord capture folders');
for(const [i,suit] of ['astra','lord'].entries()){
 const dir=runs[i];
 const log=fs.readFileSync(dir+'/game.log','utf8');
 for(const text of ['actor ready lord='+(i?'True':'False'),'guard passed frames',
   'writing returned to idle','cosmic restored orrery','guard cosmic events=1 matched=1 block=6'])
  assert(log.includes(text),text);
 const rows=fs.readFileSync(dir+'/motions.csv','utf8').trim().split(/\r?\n/).slice(1).map(s=>s.split(','));
 const poses=rows.filter(r=>r[3]==='writing');
 assert(poses.length>20&&poses.every(r=>+r[4]%2===0)&&poses.some(r=>+r[4]%3!==0));
 const zero=poses.map(r=>+r[0]-(+r[4]+1)/60).sort((a,b)=>a-b)[Math.floor(poses.length/2)];
 const frames=Array.from({length:120},(_,j)=>{
  const t=zero-.55+j/40;
  const k=rows.reduce((best,r,n)=>Math.abs(r[0]-t)<Math.abs(rows[best][0]-t)?n:best,0);
  return fs.readFileSync(dir+'/f'+String(k).padStart(5,'0')+'.jpg');
 });
 const root='design/vfx/cosmic/v002/'+suit;
 fs.mkdirSync(root,{recursive:true});
 const file=root+'/preview.mp4';
 execFileSync(ff,['-loglevel','error','-y','-f','image2pipe','-framerate','40','-vcodec','mjpeg','-i','-',
  '-an','-c:v','libx264','-crf','14','-pix_fmt','yuv420p','-preset','veryfast','-movflags','+faststart',file],
  {input:Buffer.concat(frames)});
 execFileSync(ff,['-v','error','-xerror','-i',file,'-f','null','-']);
 console.log(suit,file,fs.statSync(file).size);
}
