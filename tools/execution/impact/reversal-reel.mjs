// Four 1x cuts or seven isolated exposure lengths. The titles are new.
// The films are the original excerpt packets, verified after concatenation.
import fs from 'node:fs';
import path from 'node:path';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {ff,ffmpeg} from '../eclipse/cine.mjs';
import {hashes,assertIdentical} from './splice.mjs';
import {encode} from './render.mjs';
import {type,rect,theme as p} from './proof.mjs';
import {sheet,frame,oval,moon,star,ease} from './graphics.mjs';
import {take,ms,widths,edits,tone,review} from './totality.mjs';
import {study} from './render-inversion.mjs';

const hold=26,cap='Microsoft YaHei',mono='Consolas';
function title(g,d,n,i,batch){
 const a=(n+.5)/hold,count=batch.length,isTest=count===7;
 const col=d.soft?p.gold:p.violet;
 rect(g,0,0,1920,1080,'#100d1c');
 frame(g,960,574,-.216);
 for(const [r,h,shift,color] of [[1480,391,36,'#382e49'],[1466,414,45,'#29223a'],[1548,406,49,'#423555']]){
   oval(g,0,0,r+shift*a,h+.32*shift*a,color,1.9)
 }
 g.restore();
 type(g,'A S T R A      /      T O T A L I T Y',960,120,28,p.gold,'Georgia',false,'center');
 type(g,'0'+(i+1)+'    /    0'+count,138,117,30,p.sub,mono);
 type(g,d.soft?'金线减闪':'黑白闪切',1782,117,30,d.soft?p.gold:p.sub,cap,false,'right');
 for(let k=0;k<count;k++){
   const shift=k-(count-1)/2,x=960+84*shift;
   moon(g,x,302,16,shift*1.5/(count-1),k===i?p.gold:'#695884',-.2);
   if(k===i)oval(g,x,302,28+a*3,28+a*3,p.gold,1.5)
 }
 const [u,v,w]=d.trio;
 const name=isTest?(d.soft?'金线  ':'反相  ')+v+'  帧':d.code+'    '+d.title;
 type(g,name,960,464,110,p.paper,cap,true,'center');
 const timing=isTest?(d.code==='D'?'D    /    ':'')+ms(v)+' ms':
       (d.soft?'金线    ':'反相    ')+ms(v)+' ms';
 type(g,timing,960,590,39,col,isTest?mono:cap,false,'center');
 rect(g,705,659,510,1.5,'#524462');
 star(g,705+510*ease(a,-.06,1.06),660,20,13,p.gold,-.08,.22);
 for(const [idx,txt] of ['入瞳',d.soft?'金线':'反相','收星'].entries()){
   const x=960+265*(idx-1);
   type(g,txt,x-12,766,34,p.sub,cap,false,'right');
   type(g,String(d.trio[idx]).padStart(2,'0'),x+17,767,52,idx===1?col:p.paper,mono,true)
 }
 type(g,'1x     /     24 FPS',140,953,27,p.sub,mono);
 type(g,'F146    –    F'+(d.white+18),1782,953,27,p.sub,mono,false,'right');
 type(g,'ASTRA   '+d.version+'     /     '+(u+v+w)+' f',960,952,27,p.sub,mono,false,'center')
}
async function slate(file,d,i,chapters){
 const [c,g]=sheet(1920,1080,1);
 const enc=spawn(ff,['-v','error','-xerror','-n','-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-r','24','-i','-',
     '-vf','setsar=0',...encode,file],{stdio:['pipe','ignore','inherit']});
 const done=once(enc,'close');
 try{
   for(let n=0;n<hold;n++){
     title(g,d,n,i,chapters);
     if(!enc.stdin.write(Buffer.from(c.data())))await once(enc.stdin,'drain')
   }
 }finally{
   enc.stdin.end();
   assert.equal((await done)[0],0,file)
 }
}
async function reel(dir,soft,chapters){
 fs.mkdirSync(dir,{recursive:true});fs.mkdirSync(study,{recursive:true});
 const dest=dir+'/reel'+tone(soft)+'.mp4';
 assert(!fs.existsSync(dest),dest);
 const temp=fs.mkdtempSync(study+'/slate-'),all=[],items=[];
 for(const [i,code] of chapters.entries()){
   const source=take(code,soft),card=temp+'/'+i+'.mp4';
   await slate(card,source,i,chapters);
   const a=hashes(card),b=hashes(source.strike);
   assert.equal(a.length,hold);assert.equal(new Set(a).size,hold);
   assert.equal(b.length,source.white+19-146);
   items.push([card,a.length],[source.strike,b.length]);
   console.log(code,'starts',all.length+hold,'in',dest);
   all.push(...a,...b)
 }
 const list=temp+'/cuts.ffconcat';
 fs.writeFileSync(list,'ffconcat version 1.0\n'+items.map(([src,n])=>{
   const file=path.relative(temp,src).replaceAll('\\','/');
   assert(!file.includes("'"));return "file '"+file+"'\nduration "+n/24+'\n'
 }).join(''));
 ffmpeg('-f','concat','-safe','0','-i',list,'-map','0:v','-an','-c:v','copy','-movflags','+faststart',dest);
 assertIdentical(hashes(dest),all,dest);
 console.log('Verified',dest,all.length,'frames')
}
const args=process.argv.slice(2);
const root=args.find(v=>v.startsWith('--out='))?.slice(6);
const requests=args.filter(v=>!v.startsWith('--'));
for(const [ver,chapters] of [['v013',widths],['v014',edits]]){
 if(requests.length&&!requests.includes(ver))continue;
 for(const soft of [false,true])await reel(root?root+'/'+ver+'/review':review(ver),soft,chapters)
}
