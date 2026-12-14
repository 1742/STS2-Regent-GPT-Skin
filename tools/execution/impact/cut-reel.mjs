// Single-screen projection. The five excerpts are copied, never
// re-encoded or interleaved. Only the 30-frame chapter cards are new.
import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {ff,ffmpeg} from '../eclipse/cine.mjs';
import {impact,hashes,assertIdentical} from './splice.mjs';
import {encode} from './render.mjs';
import {sheet,moon,star,frame,oval,ease} from './graphics.mjs';
import {rect,type} from './proof.mjs';
import {takeInfo} from './cut-proof.mjs';

const chapters=Array.from('OABCD'),hold=30;
const ink='#0e0b19',paper='#fff6de',brass='#efc682',lav='#b49bff',pale='#b4acc8';
const cap='Microsoft YaHei',mono='Consolas',serif='Georgia';

function heading(g,d,n){
 const i=chapters.indexOf(d.code),a=n/hold;
 rect(g,0,0,1920,1080,ink);
 frame(g,960,540,-.246);
 const shift=61*a;
 oval(g,0,0,1460+shift,384+shift*.26,'#34284c',1.6);
 oval(g,0,0,1463+shift,407+shift*.26,'#261e3c',3);
 oval(g,0,0,1561+shift,391+shift*.35,'#493855',1.05);
 g.restore();
 type(g,'A S T R A     /     E C L I P S E',960,134,28,brass,serif,false,'center');
 type(g,'0'+(i+1)+'     /     05',132,132,29,pale,mono);
 type(g,d.soft?'金线减闪':'黑白闪切',1788,132,28,d.soft?brass:pale,cap,false,'right');
 for(let k=0;k<5;k++){
   const x=960+86*(k-2),r=k===i?17:13;
   moon(g,x,322,r,(k-2)*.31,k===i?brass:'#635479',-.18);
   if(k===i)oval(g,x,322,r+12+2*a,r+12+2*a,brass,1.2)
 }
 const title=d.code==='O'?'原剪':d.code+'    '+d.title;
 type(g,title,960,473,100,paper,cap,true,'center');
 type(g,d.version+'     /     '+(d.extra?'+'+d.extra+' f':'BASE'),960,580,34,pale,mono,false,'center');
 const x=960+468*(ease(a,-.1,1.12)-.5);
 rect(g,721,650,478,1.5,'#5c4969');
 star(g,x,651,21,11,brass,-.09,.22);
 for(const [j,word] of ['裂幕','放射','入瞳'].entries()){
   const x=960+252*(j-1);
   type(g,word,x-11,757,33,pale,cap,false,'right');
   type(g,String(d.trio[j]).padStart(2,'0'),x+17,759,49,[paper,lav,brass][j],mono,true)
 }
 type(g,'24 FPS      /      1 ×',132,952,26,pale,mono);
 const ending=213+d.extra;
 type(g,'F146    —    F'+ending,1788,952,26,pale,mono,false,'right')
}

async function slate(d,file){
 const [c,g]=sheet(1920,1080,1);
 const proc=spawn(ff,['-v','error','-n','-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-r','24','-i','-',
    '-vf','setsar=0',...encode,file],{stdio:['pipe','ignore','inherit']});
 const done=once(proc,'close');
 try{
   for(let i=0;i<hold;i++){
     heading(g,d,i);
     if(!proc.stdin.write(Buffer.from(c.data())))await once(proc.stdin,'drain')
   }
 }finally{
   proc.stdin.end();
   if((await done)[0]!==0)throw Error('Slate failed '+file)
 }
}
async function sequence(soft,dir){
 const f=dir+'/reel'+(soft?'-soft':'')+'.mp4';
 if(fs.existsSync(f))throw Error('Choose a fresh destination');
 const work='.godot/astra-cadence';
 fs.mkdirSync(work,{recursive:true});fs.mkdirSync(dir,{recursive:true});
 const scratch=fs.mkdtempSync(work+'/reel-'),items=[],check=[];
 let length=0;
 for(const code of chapters){
   const d=takeInfo(code,soft),a=scratch+'/'+code+'.mp4',b=d.folder+'/strike.mp4';
   await slate(d,a);
   items.push([a,hold],[b,68+d.extra]);length+=hold;
   const cards=hashes(a),images=hashes(b);
   if(cards.length!==hold||images.length!==68+d.extra||new Set(cards).size!==hold)throw Error('Frame count '+b);
   console.log(d.title,'starts',length);
   length+=images.length;check.push(...cards,...images)
 }
 const list=scratch+'/program.ffconcat';
 fs.writeFileSync(list,'ffconcat version 1.0\n'+items.map(([src,count])=>{
   const local=path.relative(scratch,src).replaceAll('\\','/');
   if(local.includes("'"))throw Error('Quote in filename');
   return "file '"+local+"'\nduration "+count/24+'\n'
 }).join(''));
 ffmpeg('-f','concat','-safe','0','-i',list,'-map','0:v','-an','-c:v','copy','-movflags','+faststart',f);
 assertIdentical(check,hashes(f),f);
 console.log(f,length,'frames verified including all five excerpts')
}
for(const soft of [false,true])await sequence(soft,process.argv[2]??impact+'/v012/review');
