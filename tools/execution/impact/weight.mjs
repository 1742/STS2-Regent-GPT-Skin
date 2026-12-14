// Hold at F170, before either version has a high-contrast cut.
// First show the movement at real size, then inspect its construction.
import fs from 'node:fs';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {sheet,star} from './graphics.mjs';
import {impact} from './splice.mjs';
import {ff,h264} from '../eclipse/cine.mjs';
import {rect,type,pad,theme as p} from './proof.mjs';
import {fetch} from './boards.mjs';
import {reaction,platesForProp} from './counterproof.mjs';
import {drawing} from './fold.mjs';
import {prepareDark} from './penumbra.mjs';
import {engravings} from './plates.mjs';

const out=process.argv[2]??impact+'/v010/review';
const versions=['v009','v010'];
const src=v=>impact+'/'+v+'/glint/astra.mp4';
const board=async()=>{
 const w=384,h=248,margin=40,step=343,W=4*w+2*margin+30,H=158+4*step+14;
 const [canvas,k]=sheet(W,H,1),[art,g]=sheet();
 const [cut,clip]=sheet(1920,1080,1);
 const keys=[161,164,166,169];
 rect(k,0,0,W,H,p.ink);
 star(k,55,54,15,24,p.gold);
 type(k,'月影掠过甲壳    /    受力对照',90,52,32,p.paper,'Microsoft YaHei',true);
 type(k,'ASTRA   /   IMPACT    010',W-40,51,21,p.gold,'Consolas',false,'right');
 type(k,'保持同一命中点。上下两排取自成片，中间两排是落幅试画。局部放大。',40,105,20,p.sub);
 rect(k,40,139,W-80,2,p.edge);
 const stock=platesForProp(await prepareDark({sun:await engravings('brush')}));
 const variants=[
  ['v009','收环','轨道消失后，剪影的姿势变化很小。'],
  ['crush','轻压','断开白边，金线沿月影移动。前足收得太紧。'],
  ['sinking','下沉','加大起落。甲壳后落，月影扫过腹部。金边略宽。'],
  ['v010','悬停再下压','缩短金边，打开下颚与前足之间的空隙。合相时静止两格。']
 ];
 for(const [row,[kind,name,comment]] of variants.entries()){
   const y=158+row*step;
   type(k,kind,40,y+24,21,p.gold,'Consolas');
   type(k,name,230,y+23,22,p.paper,'Microsoft YaHei',true);
   type(k,comment,463,y+23,20,p.sub);
   const film=versions.includes(kind);
   const draw=film?fetch(src(kind),keys,1920):null;
   if(!film)stock.subject=reaction(kind);
   for(const [j,n] of keys.entries()){
     if(film)draw(clip,n,0,0);else drawing(g,stock,n-159,'glint');
     const x=margin+j*(w+10);
     k.drawImage(film?cut:art,495,190,1056,682,x,y+51,w,h);
     type(k,'F'+pad(n),x,y+51+h+18,17,p.sub,'Consolas')
   }
 }
 fs.writeFileSync(out+'/weight.jpg',canvas.toBuffer('image/jpeg',96),{flag:'wx'})
};
async function movie(){
 const ids=Array.from({length:18},(_,i)=>153+i);
 const art=versions.map(v=>fetch(src(v),ids,1920));
 const [c,g]=sheet(1920,620,1),[page,k]=sheet(1920,1080,1);
 const proc=spawn(ff,['-v','error','-xerror','-n','-f','rawvideo','-r','24','-s','1920x620','-pix_fmt','rgba','-i','-',
    ...h264,out+'/weight.mp4'],{stdio:['pipe','ignore','inherit']});
 const done=once(proc,'close');
 try{
   for(let i=0;i<84;i++){
     const close=i>=24,hold=i>=72||(!close&&i>=18);
     const frame=Math.min(170,close?159+Math.floor((i-24)/4):153+i);
     const labels=hold?'定格':close?'¼×    局部放大':'1×    原速';
     rect(g,0,0,1920,80,p.ink);
     rect(g,0,76,1920,4,p.edge);
     rect(g,0,76,1920*(frame-(close?158:152))/(close?12:18),4,p.gold);
     type(g,'v009   /   收环',38,39,25,p.sub,'Microsoft YaHei',true);
     type(g,labels,832,39,21,p.sub,'Microsoft YaHei',false,'right');
     type(g,'F'+pad(frame),960,39,32,p.paper,'Consolas',true,'center');
     type(g,close?'2× 画面':'全画幅',1088,39,20,p.sub);
     type(g,'v010   /   悬停再下压',1884,39,25,p.gold,'Microsoft YaHei',true,'right');
     for(const [j,draw] of art.entries()){
       draw(k,frame,0,0);
       if(close)g.drawImage(page,543,261,960,540,960*j,80,960,540);
       else g.drawImage(page,960*j,80,960,540)
     }
     if(!proc.stdin.write(Buffer.from(c.data())))await once(proc.stdin,'drain')
   }
 }finally{
   proc.stdin.end();
   if((await done)[0])throw Error('Weight comparison failed')
 }
}
fs.mkdirSync(out,{recursive:true});
await board();await movie();console.log(out+'/weight.jpg and weight.mp4, 84 frames');
