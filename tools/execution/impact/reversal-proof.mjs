// Picture pairs from the actual masters. For the D half-speed test only,
// align the first frame of the negative. Other sync films use one clock.
import fs from 'node:fs';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import {ff,h264,slowed} from '../eclipse/cine.mjs';
import {rect,type,theme as p,pad} from './proof.mjs';
import {sheet} from './graphics.mjs';
import {take,tone,review,beat,ms} from './totality.mjs';
const h=72,cap='Microsoft YaHei',mono='Consolas';
const dir=process.argv[2]??review('v014');

function header(g,d,n,factor,x,k,total){
 const gold=d.code==='F'?p.gold:p.violet,back=d.soft?p.gold:p.paper;
 const name=d.code==='P'?'修整前':d.code==='L'?'只延长':d.code+'  '+d.title;
 const badge=d.soft?'金线':'反相';
 const active=n>=d.negative&&n<d.reverse;
 rect(g,x,0,960,h,p.ink);
 rect(g,x,h-4,960,4,p.edge);
 rect(g,x,h-4,Math.round(960*(k+1)/total),4,gold);
 type(g,name,x+28,33,28,gold,cap,true);
 type(g,['','1x','0.5x','1/3x'][factor],x+178,35,24,p.paper,mono,true);
 type(g,badge,x+293,34,22,back,cap);
 type(g,ms(d.trio[1]*factor)+' ms',x+357,35,23,back,mono);
 type(g,d.trio.join(' / '),x+555,35,21,p.sub,mono,false,'center');
 type(g,beat(d,n),x+808,33,25,active?gold:p.paper,cap,true,'right');
 type(g,'F'+pad(n),x+932,35,28,p.paper,mono,true,'right')
}
async function pair(file,a,b,lock=false,repeat=1){
 const width=1920;
 // D x0.5 starts on the settled tear, 18 frames before the flip.
 // F x1 starts with the silk falling, 36 frames before the flip.
 const from=lock?[a.negative-18,b.negative-36]:[146,146];
 const length=lock?72:(Math.max(a.white,b.white)+19-146)*repeat;
 const speed=lock?[2,1]:[repeat,repeat],pair=[a,b];
 const config=pair.map((d,i)=>{
   const last=from[i]+length/speed[i];
   assert(last<=d.count&&Number.isInteger(last));
   const slow=speed[i]>1?'fps='+24*speed[i]+',setpts='+speed[i]+'*PTS,fps=24,':'';
   return '['+i+':v]trim=start_frame='+from[i]+':end_frame='+last+',setpts=PTS-STARTPTS,'+
      slow+'scale=960:540:flags=lanczos,setsar=1,format=yuv420p[v'+i+']'
 });
 config.push('[2:v]format=yuv420p,setsar=1[top]','[v0][v1]hstack=inputs=2:shortest=1[pair]',
   '[top][pair]vstack=inputs=2:shortest=1[out]');
 const [c,g]=sheet(width,h,1);
 const worker=spawn(ff,['-v','error','-xerror','-n','-i',a.movie,'-i',b.movie,
   '-f','rawvideo','-pix_fmt','rgba','-r','24','-s',width+'x'+h,'-i','-',
   '-filter_complex',config.join(';'),'-map','[out]','-frames:v',String(length),...h264,file],
   {stdio:['pipe','ignore','inherit']});
 const done=once(worker,'close');
 try{
   for(let k=0;k<length;k++){
     for(let i=0;i<2;i++){
       header(g,pair[i],from[i]+Math.floor(k/speed[i]),speed[i],960*i,k,length)
     }
     if(!worker.stdin.write(Buffer.from(c.data())))await once(worker.stdin,'drain')
   }
 }finally{
   worker.stdin.end();
   assert.equal((await done)[0],0,file)
 }
 console.log(file,length+' f',from)
}
fs.mkdirSync(dir,{recursive:true});
for(const soft of [false,true]){
 const d=take('D',soft),f=take('F',soft),tag=tone(soft);
 const name=dir+'/sync'+tag;
 await pair(name+'.mp4',d,f);
 await pair(name+'-half.mp4',d,f,false,2);
 slowed(f.strike,dir+'/strike'+tag+'-half.mp4',2)
}
const f=take('F');
await pair(dir+'/half-vs-real.mp4',take('D'),f,true);
await pair(dir+'/retouch.mp4',take('P'),f);
await pair(dir+'/retouch-third.mp4',take('P'),f,false,3);
await pair(dir+'/inks.mp4',f,take('F',true));
await pair(dir+'/six.mp4',take('L'),f);
await pair(dir+'/six-half.mp4',take('L'),f,false,2);
