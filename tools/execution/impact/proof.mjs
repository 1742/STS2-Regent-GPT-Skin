// Frame-synchronous v015 / impact proof. Number the header independently
// of the picture. Neither side is seeking, matching by eye or time-warped.
import fs from 'node:fs';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {pathToFileURL} from 'node:url';
import {sheet,star} from './graphics.mjs';
import {ff,h264,fresh,slowed} from '../eclipse/cine.mjs';
import {source,impact,count,rate,first,last,hashes,original,assertIdentical,hashFile} from './splice.mjs';

export const version=process.argv.includes('--v010')?'v010':'v009',folder=impact+'/'+version;
export const outputArg=()=>process.argv.slice(2).find(v=>!v.startsWith('--'));
export const prints={base:source,glint:folder+'/glint/astra.mp4',gold:folder+'/gilt-soft/astra.mp4'};
export const proof=folder+'/review',start=146,stop=214;
export const beats=[
 [0,'入场'],[42,'抬眸'],[68,'遮日'],[90,'凝视'],[107,'牵幕'],[141,'甩袖'],[159,'八环收拢'],
 [166,'合相'],[171,'破日'],[176,'裂幕'],[180,'主爆发'],[188,'撤线'],[191,'日蚀入眸'],
 [195,'白场'],[198,'回身'],[230,'海报']
];
export const beat=f=>beats.findLast(k=>k[0]<=f)[1];
export const pad=n=>String(n).padStart(3,'0');
export const theme={ink:'#11101b',wash:'#1c192b',edge:'#373248',paper:'#fff6df',
  gold:'#edc57e',violet:'#c8bafa',sub:'#aaa6bd',muted:'#7f7891'};
export function rect(g,x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
export function type(g,s,x,y,size,color=theme.paper,font='Microsoft YaHei',bold=false,align='left'){
 g.font=(bold?'bold ':'')+size+'px "'+font+'"';
 g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;
 g.fillText(s,x,y)
}
function bar(g,f,soft,lo,hi){
 const t=theme,h=80;
 rect(g,0,0,1920,h,t.ink);
 rect(g,0,76,1920,4,t.edge);
 rect(g,0,76,1920*(f-lo+1)/(hi-lo),4,t.gold);
 type(g,'原片',31,37,26,t.paper,'Microsoft YaHei',true);
 type(g,'ECLIPSE   /   v015',115,39,21,t.sub,'Consolas');
 type(g,'F'+pad(f),960,38,32,t.paper,'Consolas',true,'center');
 type(g,beat(f),868,36,22,t.violet,'Microsoft YaHei',false,'right');
 type(g,(f/rate).toFixed(3)+' s',1053,39,21,t.sub,'Consolas');
 star(g,1453,37,13,22,t.gold);
 type(g,'眸中日蚀',1485,37,26,t.paper,'Microsoft YaHei',true);
 type(g,soft?'金线减闪':'黑白闪切',1621,37,22,t.gold);
 type(g,'IMPACT  '+version,1890,39,20,t.sub,'Consolas',false,'right')
}
export function checkPrints(){
 const a=original();
 for(const [name,path] of Object.entries(prints).slice(1)){
   const b=hashes(path);
   if(b.length!==count)throw Error('No variable length clips in the proof');
   assertIdentical(a.slice(0,first),b.slice(0,first),name+' intro');
   assertIdentical(a.slice(last),b.slice(last),name+' coda');
   const plates=hashes(path.replace('/astra.mp4','/plates.mp4'));
   assertIdentical(plates,b.slice(first,last),name+' negative');
   const report=JSON.parse(fs.readFileSync(path.replace('/astra.mp4','/splice.json')));
   if(report.master!==hashFile(path))throw Error('Stale copy of '+name);
   console.log('Verified '+name+' at all '+count+' presentation timestamps')
 }
}
export async function pair(out,soft,lo=start,hi=stop){
 const [c,g]=sheet(1920,80,1);
 const part='trim=start_frame='+lo+':end_frame='+hi+',setpts=PTS-STARTPTS,scale=960:540:flags=lanczos,setsar=1,format=yuv420p';
 const graph='[0:v]'+part+'[a];[1:v]'+part+'[b];[a][b]hstack=inputs=2:shortest=1[pair];'+
   '[2:v]format=yuv420p,setsar=1[bar];[bar][pair]vstack=inputs=2:shortest=1[v]';
 const proc=spawn(ff,['-v','error','-xerror','-n','-i',prints.base,'-i',soft?prints.gold:prints.glint,
   '-f','rawvideo','-r',String(rate),'-s','1920x80','-pix_fmt','rgba','-i','-','-filter_complex',graph,
   '-map','[v]','-frames:v',String(hi-lo),...h264,out],{stdio:['pipe','ignore','inherit']});
 const done=once(proc,'close');
 try{
   for(let f=lo;f<hi;f++){
     bar(g,f,soft,lo,hi);
     if(!proc.stdin.write(Buffer.from(c.data())))await once(proc.stdin,'drain')
   }
 }finally{
   proc.stdin.end();
   if((await done)[0]!==0)throw Error('Proof encode failed '+out);
 }
 console.log(out,hi-lo)
}
export async function proofs(out=proof){
 checkPrints();
 fresh(out);
 for(const soft of [true,false]){
   const src=out+'/sync'+(soft?'-soft':'');
   await pair(src+'.mp4',soft);
   slowed(src+'.mp4',src+'-slow.mp4',3)
 }
 await pair(out+'/full-sync.mp4',false,0,count)
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await proofs(outputArg());
