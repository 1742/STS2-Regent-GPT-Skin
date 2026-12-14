// Matching and mismatching action: the moving proofs line up at F146.
// In these stills each comparison starts on the named editorial cue.
import fs from 'node:fs';
import {sheet,star} from './graphics.mjs';
import {rect,type,theme as p,pad} from './proof.mjs';
import {takeInfo,state} from './cut-proof.mjs';
import {fetch} from './boards.mjs';
import {impact} from './splice.mjs';
const face='Microsoft YaHei',mono='Consolas';
const disk=process.argv[2]??impact;
const folder=ver=>disk+'/'+ver+'/review';
function page(w,h,headline,caption,tag='012'){
 const [c,g]=sheet(w,h,1);
 rect(g,0,0,w,h,p.ink);
 star(g,55,56,15,24,p.gold,-.12);
 type(g,headline,92,53,34,p.paper,face,true);
 type(g,'ASTRA    /    '+tag,w-40,55,23,p.gold,mono,false,'right');
 type(g,caption,40,107,22,p.sub);
 rect(g,40,143,w-80,2,p.edge);
 return [c,g]
}
function save(c,ver,name){
 const dir=folder(ver),path=dir+'/'+name+'.jpg';
 fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(path,c.toBuffer('image/jpeg',96),{flag:'wx'});
 console.log(path,c.width,c.height)
}
const frames=(first,count)=>Array.from({length:count},(_,i)=>first+i);
const id=(d)=>d.code==='O'?'v010  原剪':d.code+'   '+d.title;
function all(d){
 const w=320,h=w*9/16,cols=6,pitch=w+10;
 // Include all the intervening white and one frame of the returning actor.
 const keys=frames(159,d.white+4-159),next=fetch(d.file,keys,w);
 const rows=Math.ceil(keys.length/cols);
 const W=70+cols*pitch,H=190+rows*(h+48);
 const [c,g]=page(W,H,'眸中日蚀     /     '+id(d)+'     /     '+(d.soft?'金线减闪':'黑白闪切'),
  '24 fps     从 F159 读到 F'+(d.white+3)+'。裂幕 '+d.trio[0]+' 帧，放射 '+d.trio[1]+' 帧，入瞳 '+d.trio[2]+' 帧。金色帧号标记切点。',d.version.slice(1));
 for(const [i,n] of keys.entries()){
   const x=40+i%cols*pitch,y=201+(h+48)*Math.floor(i/cols);
   const important=[159,166,171,176,d.lift,d.eye,d.turn,d.turn+2,d.white,d.white+3].includes(n);
   type(g,'F'+pad(n),x,y-20,22,important?p.gold:p.sub,mono,true);
   if(important)type(g,state(d,n),x+w-2,y-22,20,p.gold,face,false,'right');
   next(g,n,x,y)
 }
 save(c,d.version,d.code==='D'?'frames'+(d.soft?'-soft':''):d.name+(d.soft?'-soft':''))
}
function beats(){
 const orig=takeInfo('O'),rec=takeInfo('D');
 const w=256,h=144,W=2000,pitch=w+8,H=1606;
 const [c,g]=page(W,H,'原剪与回光     /     同一动作往后看七帧',
  '三组各自从同一个动作起点排齐。每列相隔 1 帧，约 41.7 毫秒。看哪一格先进入下一拍。');
 const topics=[
  ['裂幕','从切开后回暗算起，原剪在第 5 格起爆。回光到第 7 格仍看得见敌人。',d=>176],
  ['拼贴','从放射的第 5 格算起，留意右上手势和左下侧脸同时在画面的时间。',d=>d.lift+4],
  ['入瞳','从撤掉射线算起，两版都一刀切入眼睛。金光到达瞳孔中心后再反相。',d=>d.eye]
 ];
 for(const [i,[title,caption,mark]] of topics.entries()){
   const top=187+480*i;
   type(g,title,40,top,26,p.gold,face,true);type(g,caption,162,top,21,p.paper);
   for(const [j,d] of [orig,rec].entries()){
     const row=top+63+j*199,k=mark(d),keys=frames(k,7);
     const draw=fetch(d.file,keys,w);
     type(g,d.version,40,row+50,23,p.sub,mono);
     type(g,d.title,40,row+88,24,j?p.gold:p.paper,face,true);
     for(const [col,n] of keys.entries()){
       const x=136+col*pitch;
       const main=state(d,n)===state(d,k);
       const color=main?(j?p.gold:p.violet):p.muted;
       type(g,'F'+n,x,row-20,20,color,mono,true);
       type(g,state(d,n),x+w-2,row-20,18,color,face,false,'right');
       draw(g,n,x,row);
       rect(g,x,row+h+3,w,4,main?color:p.edge);
     }
   }
 }
 save(c,'v012','keyframes')
}
function selection(){
 const keys=[178,182,186,190,194,198],w=768,h=w*9/16;
 const [c,g]=sheet(2*w+6,3*h+12,1);
 rect(g,0,0,c.width,c.height,p.ink);
 const draw=fetch(takeInfo('D').file,keys,w);
 for(const [i,n] of keys.entries())draw(g,n,(i%2)*(w+6),Math.floor(i/2)*(h+6));
 save(c,'v012','selection')
}
function lengths(){
 const W=1856,H=1104;
 const [c,g]=page(W,H,'七帧加在哪里     /     从裂幕到白场',
  '从第一次切割结束算起。色块长度按毫秒对齐，数字是各片自己的帧数。顶部参考只计时，三支参考的分段相同。');
 const rows=[{title:'三支参考',fps:30,trio:[8,12,4]},...Array.from('OABCD',s=>({...takeInfo(s),fps:24}))];
 const x0=266,span=1218,ms=1250;
 const colors=['#43405d','#9d85f5','#f3cc83','#ede8f8'];
 const legends=['裂幕后回暗','放射与拼贴','撤线后露底','反相和收束'];
 for(const [i,key] of legends.entries()){
   const x=x0+i*326;
   rect(g,x,190,24,24,colors[i]);
   type(g,key,x+40,201,23,p.paper,face,true)
 }
 type(g,'到白场',W-40,201,22,p.sub,face,false,'right');
 for(let i=0;i<=5;i++){
   const x=x0+i*span/5;
   type(g,i*250+' ms',x,266,19,p.sub,mono,false,'center');
   rect(g,Math.round(x),291,2,659,p.edge)
 }
 for(const [i,d] of rows.entries()){
   const y=343+i*110;
   type(g,i?id(d):d.title,40,y-12,25,i===5?p.gold:p.paper,face,true);
   type(g,d.fps+' fps',40,y+22,20,p.sub,mono);
   let t=0;
   for(const [j,f] of [...d.trio,4].entries()){
      const a=t; t+=1000*f/d.fps;
      const x=Math.round(x0+a/ms*span),width=Math.round(x0+t/ms*span)-x;
      rect(g,x,y-32,width-2,65,colors[j]);
      type(g,String(f),x+width/2,y,25,j?p.ink:p.paper,mono,true,'center')
   }
   type(g,Math.round(t)+' ms',W-40,y,27,i===5?p.gold:p.paper,mono,true,'right');
   if(i===0)rect(g,40,y+54,W-80,1,p.edge)
 }
 rect(g,40,974,W-80,2,p.edge);
 type(g,'D   回光',40,1033,25,p.gold,face,true);
 type(g,'裂幕多 3 帧，放射多 2 帧，入瞳多 2 帧。F198 开始的四格翻转沿用原剪。',260,1034,23,p.paper);
 save(c,'v012','timing')
}
function atlas(){
 const w=224,h=126,[c,g]=sheet(w*8,h*10,1);
 for(const [j,code] of Array.from('OABCD').entries())for(const soft of [false,true]){
   const d=takeInfo(code,soft);
   const keys=[168,172,d.lift-2,d.lift,d.eye-4,d.eye+1,d.turn+1,d.white+9];
   const draw=fetch(d.file,keys,w);
   for(const [i,f] of keys.entries())draw(g,f,w*i,h*(j*2+Number(soft)))
 }
 save(c,'v012','cues')
}
if(!process.argv.includes('--atlas')){
 for(const code of 'ABCD')for(const soft of [false,true])all(takeInfo(code,soft));
 beats();
 selection();
 lengths();
}
atlas();
