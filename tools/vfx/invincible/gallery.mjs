// node tools/vfx/invincible/gallery.mjs ASTRA_RUN LORD_RUN
// Use the first frame with new block as the shared timeline marker.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {execFileSync,spawn} from 'node:child_process';
import {once} from 'node:events';
const require=createRequire(import.meta.url);
const {createCanvas,loadImage}=require('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const ff=require.resolve('../../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe');
const runs=process.argv.slice(2);
assert.equal(runs.length,2,'Expected Astra and Lord capture directories');
const dest='design/vfx/invincible/v002/';
const scenes=[['preview','手动出牌'],['automatic','升级牌自动打出'],['void','虚空形态']];
const fps=40,lead=22,count=100;
const encode=['-an','-c:v','libx264','-crf','14','-pix_fmt','yuv420p','-preset','veryfast','-movflags','+faststart'];
const clips=runs.map((dir,index)=>{
 const suit=index?'lord':'astra',folder=dest+suit+'/';
 fs.mkdirSync(folder,{recursive:true});
 const log=fs.readFileSync(dir+'/game.log','utf8');
 for(const text of ['actor ready lord='+(index?'True':'False'),'guard passed frames',
   'guard invincible events=1 matched=1 block=10','guard invincible automatic events=2 matched=2 block=23',
   'mantle restored Void Form 2 -> 1','exclusive mantle frames','released bytes=0 banks=0'])assert(log.includes(text),text);
 assert.deepEqual([...log.matchAll(/\[fx\] mantle (\w+)/g)].map(m=>m[1]),['manual','automatic','manual']);
 const rows=fs.readFileSync(dir+'/motions.csv','utf8').trim().split(/\r?\n/).slice(1).map(line=>line.split(','));
 assert(rows.every((r,i)=>+r[0]===i/fps),'Record with GPT_REGENT_GUARD_CAPTURE=1');
 const hits=rows.map((r,n)=>n&&+r[2]>+rows[n-1][2]?n:-1).filter(n=>n>=0);
 assert.deepEqual(hits.map(n=>+rows[n][2]),[10,23,10]);
 return hits.map((n,j)=>{
  const start=n-lead;
  assert(start>=0 && start+count<=rows.length);
  const paths=Array.from({length:count},(_,k)=>{
   const f=start+k;
   assert.equal(rows[f][3],'idle');
   return dir+'/f'+String(f).padStart(5,'0')+'.jpg';
  });
  const file=folder+scenes[j][0]+'.mp4';
  execFileSync(ff,['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','-',...encode,file],
   {input:Buffer.concat(paths.map(p=>fs.readFileSync(p)))});
  console.log(suit,scenes[j][0],n,rows[n][0]);
  return paths;
 });
});
// Matched crops of the two game captures, followed by a half-speed replay.
const pair=createCanvas(1440,624),sheet=createCanvas(1500,832);
const g=pair.getContext('2d'),h=sheet.getContext('2d');
function band(ctx,w,height){
 ctx.fillStyle='#181529';ctx.fillRect(0,0,w,height);
 ctx.textAlign='center';ctx.fillStyle='#ffe6bf';ctx.font='bold 23px "Microsoft YaHei"';
}
band(h,1500,832);
['展翼','合翼','收翼'].forEach((s,i)=>h.fillText(s,250+i*500,33));
const temp='build/vfx/defense/invincible-live';
fs.mkdirSync(temp,{recursive:true});
const job=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1440x624','-r',String(fps),
 '-i','-',...encode,temp+'/live.mp4'],{stdio:['pipe','inherit','inherit']});
const done=once(job,'close');
for(const [j,[,title]] of scenes.entries()){
 band(g,1440,624);
 g.fillText('Astra  ·  C1',360,37);g.fillText('Lord',1080,37);
 g.fillStyle='#c9b9ec';g.fillText(title,720,37);
 for(let k=0;k<count;k++){
  const still=[9,21,32].indexOf(k-lead);
  for(let i=0;i<2;i++){
   const img=await loadImage(clips[i][j][k]);
   g.drawImage(img,60,134,512,402,720*i+2,60,716,562);
   if(!j&&still>=0)h.drawImage(img,60,134,512,402,500*still+1,48+392*i,498,390);
  }
  if(!job.stdin.write(pair.data()))await once(job.stdin,'drain');
 }
}
job.stdin.end();assert.equal((await done)[0],0);
fs.writeFileSync(dest+'compare.png',sheet.toBuffer('image/png'));
// Isolate the return to the persistent wings for frame-by-frame review.
execFileSync(ff,['-v','error','-y','-ss',String(2*count/fps),'-i',temp+'/live.mp4',
 '-vf','setpts=2*PTS,fps=40',...encode,dest+'void-return.mp4']);
execFileSync(ff,['-v','error','-y','-i',temp+'/live.mp4','-filter_complex',
 '[0:v]split[a][b];[b]setpts=2*PTS,fps=40[s];[a][s]concat=n=2:v=1:a=0,fps=40[v]','-map','[v]',...encode,dest+'pair-replay.mp4']);
execFileSync(ff,['-v','error','-y','-i',temp+'/live.mp4','-t','2.5','-filter_complex',
 'trim=duration=2.5,fps=20,scale=864:-2:flags=lanczos,split[x][y];[x]palettegen[p];[y][p]paletteuse=dither=bayer:bayer_scale=4','-loop','0',dest+'fold.gif']);
