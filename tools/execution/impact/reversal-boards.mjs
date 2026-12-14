// Read every tile from the decoded movie. No working layers, poses from
// another version, or reference film frames are used in these comparisons.
import fs from 'node:fs';
import {fetch} from './boards.mjs';
import {type,rect,theme as p} from './proof.mjs';
import {sheet,star} from './graphics.mjs';
import {widths,edits,review,frames,ms,take,beat,tone} from './totality.mjs';

const cap='Microsoft YaHei',mono='Consolas',gold=p.gold,ivory=p.paper,lilac=p.violet;
const left=42,mid=process.argv[2]??review('v014'),test=process.argv[3]??review('v013');
function art(w,h,title,desc,id='014'){
 const [c,g]=sheet(w,h,1);
 rect(g,0,0,w,h,p.ink);
 star(g,left+16,53,17,25,gold,-.1);
 type(g,title,left+54,52,36,ivory,cap,true);
 type(g,'ASTRA    /    TOTALITY     '+id,w-left,54,22,gold,mono,false,'right');
 type(g,desc,left,111,23,p.sub);
 rect(g,left,148,w-left*2,2,p.edge);
 return [c,g]
}
function save(c,name,where=mid){
 fs.mkdirSync(where,{recursive:true});
 const path=where+'/'+name+'.jpg';
 fs.writeFileSync(path,c.toBuffer('image/jpeg',96),{flag:'wx'});
 console.log(path,c.width,c.height)
}
function full(d){
 const w=448,h=252,step=h+50,W=left*2+w*4+36,H=180+5*step+27;
 const [c,g]=art(W,H,'F   全蚀     /     '+(d.soft?'金线减闪':'黑白闪切'),
   '每格一帧，按从左到右、从上到下的顺序读。入瞳和'+(d.soft?'金线':'反相')+'各 250 毫秒，收星 125 毫秒。');
 const ids=frames(192,212),put=fetch(d.movie,ids,w);
 for(const [i,n] of ids.entries()){
   const x=left+(i%4)*(w+12),y=180+Math.floor(i/4)*step;
   const j=n<193?0:n<199?1:n<205?2:n<208?3:n<211?4:5;
   const [start,count]=[[192,1],[193,6],[199,6],[205,3],[208,3],[211,1]][j];
   const color=[p.sub,lilac,gold,ivory,p.sub,p.sub][j];
   put(g,n,x,y);
   rect(g,x,y+h,w,3,color);
   type(g,'F'+n,x,y+h+23,21,color,mono,true);
   type(g,beat(d,n),x+85,y+h+22,19,ivory);
   if(count>1)type(g,(n-start+1)+' / '+count,x+w-3,y+h+23,18,p.sub,mono,false,'right')
 }
 save(c,'frames'+tone(d.soft))
}
function ladder(soft){
 const ids=frames(198,208),w=192,h=108,top=239,gutter=187;
 const W=left*2+gutter+10*(w+5)-5,H=top+widths.length*(h+17)+64;
 const [c,g]=art(W,H,'固定入瞳和收星     /     '+(soft?'金线':'反相')+' 2–8 帧',
   '每一列是同一整片帧号。入瞳固定 5 帧，收星固定 2 帧。首行保留 D，两端的关键画沿用 D。','013');
 for(const [j,n] of ids.entries())
   type(g,'F'+n,left+gutter+(w+5)*j+w/2,198,23,p.sub,mono,true,'center');
 type(g,'时长',left+3,198,22,ivory,cap,true);
 for(const [i,code] of widths.entries()){
   const d=take(code,soft),put=fetch(d.movie,ids,w),n=d.trio[1];
   const y=top+i*(h+17);
   type(g,(code==='D'?'D    ':'')+n+' 帧',left+2,y+32,25,code==='D'?ivory:lilac,cap,true);
   type(g,ms(n)+' ms',left+2,y+76,24,gold,mono);
   for(const [j,f] of ids.entries()){
     const x=left+gutter+j*(w+5);
     put(g,f,x,y);
     rect(g,x,y+h,w,5,f<d.reverse?gold:f<d.white?lilac:p.edge)
   }
 }
 type(g,'金线标出'+(soft?'暗日留在虹膜里的时间。':'反相。')+'紫线标出收星。每格约 41.7 毫秒。',left,H-38,21,p.sub);
 save(c,'widths'+tone(soft),test)
}
function timeline(){
 const w=1940,h=1194,cell=76,offset=296,colors=[lilac,ivory,gold],top=242;
 const [c,g]=art(w,h,'入瞳到白场     /     实际播放时长',
   '从放射撤掉的一刻对齐。每格是 1/24 秒。半速 D 只作参照，三版新剪辑均为原速。');
 for(const [i,s] of ['入瞳','反相','收星'].entries()){
   const x=left+143*i;
   rect(g,x,185,20,15,colors[i]);
   type(g,s,x+30,192,21,ivory)
 }
 type(g,'0.25 s',offset+6*cell,192,21,p.sub,mono,false,'center');
 type(g,'0.50 s',offset+12*cell,192,21,p.sub,mono,false,'center');
 type(g,'0.75 s',offset+18*cell,192,21,p.sub,mono,false,'center');
 type(g,'反相时长',w-left-5,192,22,gold,cap,true,'right');
 for(const [idx,[code,scale]] of [['D',1],['D',2],['E',1],['F',1],['G',1]].entries()){
   const d=take(code),y=top+idx*87;
   const name=code+'    '+(scale>1?'半速参照':d.title);
   if(code==='F')rect(g,23,y-9,w-46,78,'#2e2845');
   type(g,name,left+5,y+29,26,code==='F'?gold:ivory,cap,true);
   let x=offset;
   rect(g,x,y,18*cell,59,'#211e31');
   for(const [j,num] of d.trio.entries()){
     const size=num*scale,span=cell*size;
     rect(g,x,y,span-3,59,colors[j]);
     for(let i=1;i<size;i++)rect(g,x+cell*i-3,y,2,59,'#27223f44');
     type(g,ms(size)+' ms',x+span/2,y+31,23,p.ink,mono,true,'center');
     x+=span
   }
   for(let z=x;z<offset+18*cell;z+=cell)rect(g,z,y,2,59,p.edge);
   type(g,ms(scale*d.trio[1])+' ms',w-left-4,y+30,28,gold,mono,true,'right')
 }
 rect(g,left,691,w-2*left,1,p.edge);
 type(g,'F    /    反相的六帧',left,741,30,ivory,cap,true);
 type(g,'F199 – F204       250 ms',w-left,742,22,gold,mono,false,'right');
 const ids=frames(199,205),put=fetch(take('F').movie,ids,304);
 for(const [i,n] of ids.entries()){
   const x=left+i*310;
   put(g,n,x,800);
   type(g,'F'+n,x+11,998,22,p.sub,mono,true);
   type(g,['留住眼形','星心收小','日冕展开','白星冲开','星芒最大','稍稍回收'][i],x+106,998,21,ivory,cap)
 }
 rect(g,left,1050,w-left*2,1,p.edge);
 type(g,'D 的半速反相持续约 167 毫秒。F 多出约 83 毫秒，黑日和白星各多一格。回到紫眼后，黑星用三格收回瞳心。',left,1115,25,ivory);
 save(c,'timing')
}
// The "6" control and F have identical time in negative. Their stars
// reach the edge at different times. Match the flip, not the full clock.
function lineup(soft){
 const w=224,h=126,W=2*left+195+8*(w+6)-6,top=242;
 const rows=[['D',1],['D',2],['E',1],['6',1],['F',1],['G',1]];
 const [c,g]=art(W,top+rows.length*(h+57)+53,'从'+(soft?'金线出现':'翻黑')+'的第一格对齐',
   '每格经过 1/24 秒。第四行只延长中段，第五行把同样六格重新分配给黑日和白星。格下的帧号来自各自的完整演出。');
 const origin=left+195;
 for(let j=0;j<8;j++)type(g,'+'+ms(j)+' ms',origin+(w+6)*j+w/2,199,21,p.sub,mono,true,'center');
 for(const [idx,[code,speed]] of rows.entries()){
   const d=take(code,soft);
   const keys=frames(0,8).map(j=>d.negative+Math.floor(j/speed)),put=fetch(d.movie,keys,w);
   const y=top+idx*(h+57);
   if(code==='F')rect(g,24,y-8,W-48,h+49,'#2c243d');
   const label=code==='6'?'只延长':speed>1?'D   半速':code+'   '+d.title;
   type(g,label,left+2,y+36,25,code==='F'?gold:ivory,cap,true);
   type(g,ms(d.trio[1]*speed)+' ms',left+2,y+87,24,gold,mono);
   for(const [j,f] of keys.entries()){
     const x=origin+(w+6)*j;
     put(g,f,x,y);
     const col=f<d.reverse?gold:f<d.white?lilac:p.sub;
     rect(g,x,y+h,w,3,col);
     type(g,'F'+f,x,y+h+22,18,col,mono);
     type(g,beat(d,f),x+w-2,y+h+22,17,col,cap,false,'right')
   }
 }
 type(g,'每格约 41.7 毫秒。半速一行每幅画占两格。',left,c.height-39,21,p.sub);
 save(c,'keyframes'+tone(soft))
}
function penproof(){
 const w=736,h=414,gap=220,top=226;
 const [c,g]=art(w*2+gap+left*2,top+(h+20)*3+28,'六帧反相     /     同一拍的两种画法',
  '两列入瞳、反相、收星均为 6 / 6 / 3 帧。四角星的尺寸曲线一致，观察上睫毛、日冕两端和最后一格星芒的外轮廓。');
 const ids=[199,203,207],a=fetch(take('P').movie,ids,w),b=fetch(take('F').movie,ids,w);
 type(g,'修整前',left,192,23,p.sub,cap,true);
 type(g,'F   全蚀',left+w+gap,192,23,gold,cap,true);
 for(const [i,n] of ids.entries()){
   const y=top+i*(h+20),cx=c.width/2;
   a(g,n,left,y);b(g,n,left+w+gap,y);
   type(g,'F'+n,cx,y+h/2-26,29,gold,mono,true,'center');
   type(g,['白睫承接眼形','日冕向外舒展','黑星取代瞳孔'][i],cx,y+h/2+24,22,ivory,cap,false,'center')
 }
 save(c,'detail')
}
function plain(){
 const w=592,h=333,ids=[194,198,199,202,203,207],put=fetch(take('F').movie,ids,w);
 const [c,g]=sheet(w*3+8,h*2+4,1);
 rect(g,0,0,c.width,c.height,p.ink);
 ids.forEach((n,i)=>put(g,n,i%3*(w+4),Math.floor(i/3)*(h+4)));
 save(c,'selection')
}
function filmstrip(){
 // Columns in a row use the exact screen index from F193. Each strip
 // ends at the last star. Empty cells are outside the interactive track.
 const w=160,h=90,columns=18;
 const [c,g]=sheet(w*columns,h*21,1);
 rect(g,0,0,c.width,c.height,p.ink);
 let row=0;
 for(const soft of [false,true]){
   for(const code of (soft?'DEFG345678':'DEFG345678P')){
     const d=take(code,soft),ids=frames(193,d.white),put=fetch(d.movie,ids,w);
     ids.forEach((n,i)=>put(g,n,i*w,row*h));
     row++
   }
 }
 save(c,'strip')
}
for(const soft of [false,true]){
 full(take('F',soft));ladder(soft);lineup(soft)
}
timeline();penproof();plain();filmstrip()
