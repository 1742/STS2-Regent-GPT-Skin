// Still proofs use the actual decoded masters, not the original design sketches.
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {ff} from '../eclipse/cine.mjs';
import {impact} from './splice.mjs';
import {sheet,star,ImageData} from './graphics.mjs';
import {proof,prints,rect,type,pad,theme as p,version,outputArg} from './proof.mjs';

export function fetch(file,keys,w){
 const h=w*9/16,ids=[...new Set(keys)].sort((a,b)=>a-b);
 const pick=ids.map(n=>'eq(n,'+n+')').join('+');
 const ops="select='"+pick+"',scale="+w+':'+h+':flags=lanczos';
 const bytes=w*h*4,expected=bytes*ids.length;
 const r=spawnSync(ff,['-v','error','-xerror','-i',file,'-vf',ops,'-frames:v',String(ids.length),
   '-vsync','0','-pix_fmt','rgba','-f','rawvideo','-'],{maxBuffer:expected+1000000});
 if(r.status||r.stdout.length!==expected)throw Error(file+' decoded '+r.stdout.length+' expected '+expected+' '+r.stderr);
 const frames=ids.map((n,i)=>new ImageData(new Uint8ClampedArray(r.stdout.buffer,r.stdout.byteOffset+bytes*i,bytes),w,h));
 return (g,n,x,y)=>{
   const img=frames[ids.indexOf(n)];
   if(!img)throw Error('Missing '+n);
   g.putImageData(img,x,y)
 }
}
const mono='Consolas',face='Microsoft YaHei';
const issue='ASTRA   /   IMPACT    '+version.slice(1);
function board(w,h,title,tagline){
 const [c,g]=sheet(w,h,1);
 rect(g,0,0,w,h,p.ink);
 star(g,55,54,15,24,p.gold,-.12);
 type(g,title,90,52,32,p.paper,face,true);
 type(g,issue,w-40,51,21,p.gold,mono,false,'right');
 type(g,tagline,40,105,20,p.sub);
 rect(g,40,139,w-80,2,p.edge);
 return [c,g]
}
function save(dir,file,c){
 const path=dir+'/'+file+'.jpg';
 fs.writeFileSync(path,c.toBuffer('image/jpeg',96),{flag:'wx'});
 console.log(path,c.width,c.height)
}
function compare(dir){
 const data=[
  [161,'星芒收小'],[165,'紫带入影'],[170,'合相'],[173,'剪影反白'],
  [177,'天幕裂开'],[181,'剪影崩开'],[185,'执月重现'],[189,'移光入瞳'],[192,'白星张开'],[194,'黑星收束']
 ];
 const ids=data.map(x=>x[0]),w=624,h=w*9/16,mid=174,W=w*2+mid+80,top=209;
 const [c,g]=board(W,top+(h+14)*ids.length+27,'眸中日蚀    /    同帧对照','左侧保留原片。右侧采用黑白闪切。中缝标记整片帧号及新版动作。');
 const left=fetch(prints.base,ids,w),right=fetch(prints.glint,ids,w);
 type(g,'原片    /    ECLIPSE v015',40,174,21,p.sub);
 type(g,'新版    /    IMPACT '+version,W-w-40,174,21,p.gold);
 for(const [i,[n,label]] of data.entries()){
    const y=top+i*(h+14),row=y+h/2;
    left(g,n,40,y);right(g,n,W-w-40,y);
    type(g,'F'+pad(n),W/2,row-19,27,p.gold,mono,true,'center');
    type(g,label,W/2,row+20,21,p.paper,face,false,'center');
    if(i+1<data.length)rect(g,40,y+h+6,W-80,1,p.edge)
 }
 save(dir,'keyframes',c)
}
function triptych(dir){
 const ids=[172,173,175,180,188,189,190,191,192,193,194,195];
 const w=464,h=w*9/16,W=3*w+208,top=216;
 const [c,g]=board(W,top+(h+10)*ids.length+38,'闪切与金线    /    逐帧曝光','黑白闪切在 F191 抽去紫色眼睛，换上暗日。金线减闪保留眼白和纸色，只在虹膜内变暗。');
 const columns=[[prints.base,'原片 v015'],[prints.glint,'黑白闪切'],[prints.gold,'金线减闪']];
 for(const [j,[source,label]] of columns.entries()){
   const put=fetch(source,ids,w),x=142+j*(w+12);
   type(g,label,x,175,23,j===2?p.gold:j===1?p.violet:p.sub,face,true);
   ids.forEach((n,i)=>{
     const y=top+(h+10)*i;
     put(g,n,x,y);
     if(!j)type(g,'F'+pad(n),40,y+h/2,23,p.paper,mono,true)
   })
 }
 save(dir,'flashes',c)
}
function directions(dir){
 const studies=[
  ['v001/brush','金焰','笔锋替代刻度，第一版放射仍较平均。'],
  ['v001/regalia','垂冠','冠冕与流苏抢先吸引视线。'],
  ['v001/litho','斜版','粗墨和斜光增强方向，暗场余地变少。'],
  ['v003/duet','对望','侧脸和手势分居两端，视线沿斜线穿过命中点。'],
  ['v007/veil','反印','四角星出现在日蚀里，保留一笔睫毛。'],
  [version+'/glint','眸中日蚀','紫带聚拢，日轮裂开，破口露出执月和眼睛。']
 ];
 const w=384,h=w*9/16,ids=[163,177,184,192],W=4*w+3*10+80,top=158;
 const [c,g]=board(W,top+studies.length*(h+95)+32,'图形试印    /    取舍','每行是一种方案，每列是相同帧号。末行是本轮推荐。');
 for(const [i,[path,label,caption]] of studies.entries()){
   const put=fetch(impact+'/'+path+'/astra.mp4',ids,w),y=top+i*(h+95);
   type(g,path,40,y+26,19,p.gold,mono);
   type(g,label,299,y+25,22,p.paper,face,true);
   type(g,caption,472,y+25,19,p.sub);
   for(const [j,n] of ids.entries()){
      const x=40+j*(w+10);
      put(g,n,x,y+54);
      type(g,'F'+n,x,y+h+69,17,p.sub,mono)
   }
 }
 save(dir,'directions',c)
}
function sheetOfFrames(dir,key,file){
 const ns=Array.from({length:36},(_,i)=>159+i);
 const w=400,h=w*9/16,cols=4,W=cols*(w+8)+72;
 const [c,g]=board(W,164+9*(h+41)+28,'F159 – 194    /    '+(key==='gold'?'金线减闪':'黑白闪切'),'从左至右，每格一帧。全片 24 fps，F195 恢复原片白场。');
 const draw=fetch(prints[key],ns,w);
 for(const [i,n] of ns.entries()){
   const x=40+i%cols*(w+8),y=164+Math.floor(i/cols)*(h+41);
   draw(g,n,x,y);
   type(g,'F'+n,x,y+h+16,18,[159,171,176,180,188,191,193].includes(n)?p.gold:p.sub,mono);
   if(i%cols===cols-1)type(g,(n/24).toFixed(3)+' s',x+w,y+h+16,16,p.muted,mono,false,'right')
 }
 save(dir,file,c)
}
function hero(dir){
 const w=656,h=w*9/16,ids=[164,170,177,183,189,192];
 const [c,g]=sheet(w*3+8,h*2+4,1);
 rect(g,0,0,c.width,c.height,p.ink);
 const draw=fetch(prints.glint,ids,w);
 ids.forEach((n,i)=>draw(g,n,(i%3)*(w+4),Math.floor(i/3)*(h+4)));
 save(dir,'selection',c)
}
export function viewerArt(dir=proof){
 const ids=[161,170,173,177,183,189,192,194];
 const [c,g]=sheet(320*ids.length,360,1);
 [prints.gold,prints.glint].forEach((file,j)=>{
   const put=fetch(file,ids,320);
   ids.forEach((n,i)=>put(g,n,i*320,j*180))
 });
 save(dir,'strip',c);
 const [still,brush]=sheet(1280,720,1);
 fetch(prints.gold,[146],1280)(brush,146,0,0);
 save(dir,'cover',still)
}
export function build(dir=proof){
 fs.mkdirSync(dir,{recursive:true});
 hero(dir);compare(dir);triptych(dir);directions(dir);
 sheetOfFrames(dir,'glint','frames');sheetOfFrames(dir,'gold','frames-soft');
 viewerArt(dir)
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)build(outputArg());
