// Isolate the time spent in Astra's eye. The same D drawing is used right
// through the cut at F193. Then use the 3/4/5/6 exposure paths that were
// drawn for O/B/D/C. The reversal and white are the same D frames, shifted.
// This is a screening aid. It reads no material from the reference films.
import fs from 'node:fs';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {ff,h264} from '../eclipse/cine.mjs';
import {impact} from './splice.mjs';
import {sheet,star,oval,frame,ease} from './graphics.mjs';
import {fetch} from './boards.mjs';
import {takeInfo} from './cut-proof.mjs';
import {theme as p,rect,type} from './proof.mjs';

const dir=process.argv[2]??impact+'/v012/review';
const W=1440,H=810,eye=193,face='Microsoft YaHei',mono='Consolas';
const sizes=[3,4,5,6],sources=['O','B','D','C'];
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const label=e=>Math.round(e*1000/24)+' ms';
const times=[7,10,6,4];
const [still,draw]=sheet(W,H,1);

function samples(soft){
 const d=takeInfo('D',soft);
 const base=fetch(d.file,range(176,217),W);
 const donors=sources.map((code,i)=>{
   const take=takeInfo(code,soft);
   if(take.trio[2]!==i+3||d.eye!==eye)throw Error('Stale edit');
   return {first:take.eye,expose:code==='D'?base:fetch(take.file,range(take.eye+1,take.eye+i+2),W)}
 });
 return (e,f)=>{
    const eyeFrame=f-eye;
    if(eyeFrame<=0)base(draw,f,0,0);
    else if(eyeFrame<e){
       const take=donors[e-3];
       take.expose(draw,take.first+eyeFrame,0,0)
    }else base(draw,f+5-e,0,0);
    return still
 }
}

function page(image){
 const [c,g]=sheet(2072,1084,1);
 rect(g,0,0,c.width,c.height,p.ink);
 star(g,60,55,16,23,p.gold);
 type(g,'回光    /    只换入瞳的时长与金光轨迹',96,52,35,p.paper,face,true);
 type(g,'ASTRA    /    24 FPS',2028,54,24,p.gold,mono,false,'right');
 type(g,'四行都在 F193 撤掉放射。前面的裂幕和拼贴完全相同。金线标出眼睛仍然完整的帧。',42,108,24,p.sub);
 for(let i=0;i<7;i++){
   const x=186+i*264;
   type(g,'F'+(eye+i),x,177,23,p.sub,mono)
 }
 for(const [i,e] of sizes.entries()){
   const top=206+216*i;
   rect(g,40,top-8,c.width-80,1,p.edge);
   type(g,e+' 帧',44,top+65,30,e===5?p.gold:p.paper,face,true);
   type(g,label(e),44,top+108,21,p.sub,mono);
   for(let j=0;j<7;j++){
     const x=186+j*264,lit=j<e;
     g.drawImage(image(e,eye+j),x,top+9,256,144);
     if(lit)rect(g,x,top+154,256,4,p.gold);
     type(g,lit?'入瞳':j<e+2?'反相':'收星',x,top+178,18,lit?p.gold:p.sub)
   }
 }
 fs.writeFileSync(dir+'/eye-cuts.jpg',c.toBuffer('image/jpeg',96),{flag:'wx'})
}

function slate(g,n,hold,e,soft){
 const t=n/hold;
 rect(g,0,0,W,H,p.ink);
 frame(g,W/2,H/2,-.23);
 oval(g,0,0,1040+35*t,299+9*t,'#422e57',1.5);
 oval(g,0,0,1091+35*t,304+19*t,'#30243e',1.4);
 g.restore();
 type(g,'A S T R A     /     0 1 2',W/2,93,25,p.gold,'Georgia',false,'center');
 type(g,e?'0'+(e-2)+'    /    04':'F193',84,94,24,p.sub,mono);
 type(g,soft?'金线减闪':'黑白闪切',W-84,93,24,p.sub,face,false,'right');
 type(g,e?'入瞳    '+e+' 帧':'四版同时入瞳',W/2,300,72,p.paper,face,true,'center');
 type(g,e?label(e):'1 / 3   ×',W/2,398,40,p.gold,mono,false,'center');
 const start=(W-27*30-3*18)/2;
 let x=start;
 for(const [i,r] of times.entries()){
   const w=i===2?(e||6):r;
   for(let j=0;j<r;j++){
     rect(g,x+j*30,499,25,12,j<w?['#827798','#aa8ff7','#f1ce89','#efe9fa'][i]:p.edge)
   }
   type(g,['裂幕 7','放射 10','入瞳','收束 4'][i],x+(r*30-5)/2,548,21,i===2?p.gold:p.sub,face,false,'center');
   if(i===2)star(g,x+10+30*(w-1)*ease(t,-.1,1.12),474,11,16,p.gold);
   x+=30*r+18
 }
 type(g,e?'1 ×     /     24 FPS':'同时撤掉放射，按各自的节奏收星',W/2,714,e?21:24,p.sub,e?mono:face,false,'center')
}

async function movie(soft){
 const dest=dir+'/eye-cuts'+(soft?'-soft':'')+'.mp4';
 if(fs.existsSync(dest))throw Error('Choose a new output directory');
 const get=samples(soft);
 if(!soft)page(get);
 const [c,g]=sheet(W,H,1);
 const proc=spawn(ff,['-v','error','-xerror','-n','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r','24','-i','-',...h264,dest],
  {stdio:['pipe','ignore','inherit']});
 const done=once(proc,'close');
 let count=0;
 const send=async source=>{
   const bytes=Buffer.from(source.data());
   if(!proc.stdin.write(bytes))await once(proc.stdin,'drain');
   count++
 };
 try{
   for(const e of sizes){
     for(let n=0;n<26;n++){slate(g,n,26,e,soft);await send(c)}
     for(let f=176;f<=eye+e+14;f++)await send(get(e,f))
   }
   for(let n=0;n<30;n++){slate(g,n,30,0,soft);await send(c)}
   for(let f=184;f<=215;f++){
     rect(g,0,0,W,H,p.ink);
     for(const [i,e] of sizes.entries()){
       const x=i%2*720+32,y=Math.floor(i/2)*405;
       const beat=f<187?'放射':f<eye?'拼贴':f<eye+e?'入瞳':f<eye+e+2?(soft?'金线':'反相'):f<eye+e+4?'收星':f<eye+e+7?'白场':'回身';
       type(g,e+' 帧',x,y+18,20,p.paper,face,true);
       type(g,label(e),x+74,y+19,18,p.sub,mono);
       type(g,'F'+f,x+328,y+19,19,p.sub,mono,false,'center');
       type(g,beat,x+656,y+18,19,beat==='入瞳'?p.gold:p.violet,face,true,'right');
       g.drawImage(get(e,f),x,y+36,656,369);
     }
     for(let j=0;j<3;j++)await send(c)
   }
 }finally{
   proc.stdin.end();
   if((await done)[0]!==0)throw Error('Failed to encode '+dest)
 }
 console.log(dest,count)
}
fs.mkdirSync(dir,{recursive:true});
for(const soft of [false,true])await movie(soft);
