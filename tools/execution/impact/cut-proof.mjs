// All moving comparisons share elapsed time from F146, including the
// return to the actor. No stretching, padding or pausing inside the impact.
import fs from 'node:fs';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {pathToFileURL} from 'node:url';
import {sheet,star} from './graphics.mjs';
import {ff,h264,slowed,fresh} from '../eclipse/cine.mjs';
import {pad,rect,type,theme as p} from './proof.mjs';
import {impact,hashFile} from './splice.mjs';

export const series={
 O:['v010','glint','原剪'],
 A:['v011','snap','轻顿'],
 B:['v011','tension','蓄势'],
 C:['v011','portrait','凝眸'],
 D:['v012','return','回光']
};
export const lo=146,hi=214;
export const state=(d,f)=>[
  [0,'起势'],[42,'抬眸'],[68,'遮日'],[90,'凝视'],[107,'牵幕'],[141,'甩袖'],
  [159,'掩日'],[166,'合相'],[171,'切开'],[176,'裂幕'],[d.lift,'放射'],[d.eye,'入瞳'],
  [d.turn,d.soft?'金线':'反相'],[d.turn+2,'收星'],[d.white,'白场'],[d.white+3,'回身'],
  [d.white+35,'海报'],[d.total,'片尾']
].findLast(([n])=>f>=n)[1];

export function takeInfo(code,soft=false){
 const [version,name,title]=series[code];
 const folder=impact+'/'+version+'/'+(soft?(code==='O'?'gilt':name)+'-soft':name);
 const file=folder+'/astra.mp4';
 const {total,master}=JSON.parse(fs.readFileSync(folder+'/splice.json'));
 if(hashFile(file)!==master)throw Error('Changed master '+file);
 const list=fs.readFileSync(folder+'/exposure.csv','utf8').trim().split(/\r?\n/).slice(1).map(t=>t.split(','));
 const mark=id=>+list.find(([,key])=>id===key)[0];
 const lift=mark('lift'),eye=mark('gaze'),turn=code==='O'?191:mark('negative'),white=turn+4;
 if(total!==white+89||list.length!==white-159)throw Error('Wrong edit '+file);
 return {code,version,name,title,soft,folder,file,total,lift,eye,turn,white,
    trio:[lift-176,eye-lift,turn-eye],extra:total-284}
}
const row=72,bar=4;
function header(g,arr,f,from,to){
 const w=960;
 for(const [i,d] of arr.entries()){
   const x=i%2*w,y=(i>>1)*row,mid=y+(row-bar)/2;
   const tint=d.code==='O'?p.sub:d.code==='D'?p.gold:p.violet;
   rect(g,x,y,w,row,p.ink);rect(g,x,y+row-bar,w,bar,p.edge);
   rect(g,x,y+row-bar,Math.round(w*(f-from+1)/(to-from)),bar,p.gold);
   if(d.code==='O')star(g,x+34,mid,12,17,tint,-.115);
   else type(g,d.code,x+34,mid,31,tint,'Consolas',true,'center');
   type(g,d.title,x+64,mid-1,26,p.paper,'Microsoft YaHei',true);
   type(g,d.version,x+148,mid,21,p.muted,'Consolas');
   type(g,d.soft?'金线减闪':'黑白闪切',x+249,mid,20,tint);
   type(g,d.trio.join('  /  '),x+478,mid,22,p.sub,'Consolas',false,'center');
   type(g,state(d,f),x+807,mid-1,23,p.paper,'Microsoft YaHei',true,'right');
   type(g,f>=d.total?'—':'F'+pad(f),x+930,mid,27,p.gold,'Consolas',true,'right')
 }
}

export async function screening(out,arr,full=false){
 if(![2,4].includes(arr.length))throw Error('Need two or four versions.');
 const rows=arr.length>>1,from=full?0:lo;
 const to=Math.max(...arr.map(d=>full?d.total:hi+d.extra));
 const [c,g]=sheet(1920,row*rows,1);
 const inputs=arr.flatMap(d=>['-i',d.file]);
 const graph=arr.map((d,i)=>{
   const pad=to>d.total?',tpad=stop='+String(to-d.total)+':stop_mode=add:color=0x11101b':'';
   return '['+i+':v]trim=start_frame='+from+':end_frame='+Math.min(d.total,to)+',setpts=PTS-STARTPTS,'+
     'scale=960:540:flags=lanczos,setsar=1,format=yuv420p'+pad+'[v'+i+']'
 });
 graph.push('['+arr.length+':v]format=yuv420p,setsar=1'+(rows===1?'[top]':',split=2[b0][b1]'));
 if(rows===2)graph.push('[b0]crop=1920:72:0:0[top]','[b1]crop=1920:72:0:72[bot]');
 graph.push('[v0][v1]hstack=inputs=2:shortest=1[first]');
 if(rows===2)graph.push('[v2][v3]hstack=inputs=2:shortest=1[second]');
 graph.push((rows===1?'[top][first]':'[top][first][bot][second]')+'vstack=inputs='+arr.length+':shortest=1[all]');
 const proc=spawn(ff,['-v','error','-xerror','-n',...inputs,
   '-f','rawvideo','-r','24','-s','1920x'+row*rows,'-pix_fmt','rgba','-i','-',
   '-filter_complex',graph.join(';'),'-map','[all]','-frames:v',String(to-from),...h264,out],
   {stdio:['pipe','ignore','inherit']});
 const done=once(proc,'close');
 try{
   for(let f=from;f<to;f++){
     header(g,arr,f,from,to);
     if(!proc.stdin.write(Buffer.from(c.data())))await once(proc.stdin,'drain')
   }
 }finally{
   proc.stdin.end();
   if((await done)[0]!==0)throw Error('Proof encode failed '+out)
 }
 console.log(out,from,to-1)
}
export async function review(version,out=impact+'/'+version+'/review'){
 const early=version==='v011';
 if(!early&&version!=='v012')throw Error('Choose v011 or v012');
 fresh(out);
 const parts=early?['O','A','B','C']:['O','D'];
 for(const soft of [false,true]){
   const arr=parts.map(code=>takeInfo(code,soft));
   const base=out+(early?'/cuts':'/sync')+(soft?'-soft':'');
   await screening(base+'.mp4',arr);
   slowed(base+'.mp4',base+'-slow.mp4',3)
 }
 if(!early){
   await screening(out+'/full-sync.mp4',parts.map(code=>takeInfo(code)),true);
   const [a,b]=[false,true].map(soft=>takeInfo('D',soft));
   await screening(out+'/inks.mp4',[a,b]);
   slowed(a.folder+'/strike.mp4',out+'/strike-slow.mp4',3);
   slowed(b.folder+'/strike.mp4',out+'/strike-soft-slow.mp4',3)
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 await review(process.argv[2],process.argv[3]);
