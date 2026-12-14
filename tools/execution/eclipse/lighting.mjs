// Offline optical comparison, same take, camera and physical mask on both sides.
// From the root: node tools/execution/eclipse/lighting.mjs [new folder] --hd
import {C,W,H,S,P,Q,encode,fresh,root,usePlates} from './cine.mjs';
import {gaze} from './gaze.mjs';
import {director} from './director.mjs';
import fs from 'node:fs';

const compareOnly=process.argv.includes('--sheet-only');
const target=process.argv.slice(2).find(v=>!v.startsWith('--'))??root+'/v014/lighting';
const dest=compareOnly?target:fresh(target);
if(compareOnly)fs.mkdirSync(dest,{recursive:true});
usePlates(director.plates);
const settings={...director.face},shot=gaze(settings),n=settings.reach.length;
const start=director.entry.dive.length+director.entry.tilt.length+settings.gaze.length;
const dark='#15122a',paper='#fff6e8',gold='#fbd18b';
const card=C(960/S,788/S),b=card.getContext('2d');
b.scale(1/S,1/S);b.fillStyle=dark;b.fillRect(0,0,960,788);
const select=[12,14,16,18,22,26];
const frames=[],percent=[];
function text(g,label,x,y,c,size){
 g.fillStyle=c;g.font='bold '+size+'px "Microsoft YaHei"';g.fillText(label,x,y);
}
const cel=C(W,H),ctx=cel.getContext('2d');
// Average each complete 6x6 (4x4 at 720p) pixel block for the tiny silhouettes.
// This avoids sampling just one part of a one-pixel eyelash on every sixth row.
function thumb(x,y){
 const raw=ctx.getImageData(0,0,P,Q).data,tiny=b.createImageData(320,180);
 const scale=P/320,area=scale*scale;
 for(let j=0,k=0;j<180;j++)for(let i=0;i<320;i++,k+=4){
    let r=0,g=0,blue=0;
    for(let v=0;v<scale;v++){
      let l=4*((j*scale+v)*P+i*scale);
      for(let u=0;u<scale;u++,l+=4){
        r+=raw[l];g+=raw[l+1];blue+=raw[l+2];
      }
    }
    tiny.data[k]=r/area;tiny.data[k+1]=g/area;tiny.data[k+2]=blue/area;tiny.data[k+3]=255;
 }
 b.putImageData(tiny,x,y);
}
for(let i=0;i<n;i++){
 if(compareOnly&&!select.includes(settings.reach[i]))continue;
 const pair=C(W,H),g=pair.getContext('2d');
 g.fillStyle=dark;g.fillRect(0,0,W,H);
 const f=i+start,k=settings.reach[i],pos=select.indexOf(k);
 for(let col=0;col<2;col++){
    settings.bare=col===0;
    const [,raw,cover]=shot.draw(ctx,shot.cuts[1]+i);
    if(col&&cover!==percent[i])throw Error('Different masks at frame '+f);
    percent[i]=cover;
    const u=640*col;
    g.drawImage(cel,u+4,64,632,355.5);
    // The crops are identical throughout, including the path into the disc.
    g.drawImage(cel,282*S,158*S,365*S,310*S,u+4,431,288,245);
    g.drawImage(cel,799*S,22*S,464*S,338*S,u+300,431,336,245);
    text(g,col?'B    逆光、指缝与眼睫':'A    只看轮廓与遮挡',u+15,42,col?gold:paper,23);
    if(pos!==-1){
      const left=pos%3*320,top=col*394+Math.floor(pos/3)*180+34;
      thumb(left,top);
      b.fillStyle=dark;b.fillRect(left,top,41,16);
      text(b,'F'+String(f).padStart(3,'0'),left+4,top+13,paper,12);
      if(!pos)text(b,col?'B     逆光、指缝与眼睫':'A     只看轮廓与遮挡',10,top-10,gold,16);
    }
    if(raw!==k)throw Error('Exposure shifted');
 }
 text(g,'F'+String(f).padStart(3,'0'),1110,42,paper,20);
 text(g,'遮光 '+(percent[i]*100).toFixed(2)+'%',14,706,paper,17);
 g.fillStyle='#574d76';g.fillRect(175,695,1086,5);
 g.fillStyle=gold;g.fillRect(175,695,1086*percent[i],5);
 frames.push(pair);
}
fs.writeFileSync(dest+'/small.png',card.toBuffer('image/png'),{flag:'wx'});
if(compareOnly)process.exit(0);
const screen=C(W,H),g=screen.getContext('2d');
await encode(dest+'/compare.mp4',screen,n*5,f=>{
 const slow=f>=n*2,i=slow?Math.floor((f-2*n)/3):f%n;
 g.drawImage(frames[i],0,0,W,H);
 text(g,slow?'1/3 ×':'1 ×',1194,42,gold,19);
});
console.log(dest,n*5,'frames, max coverage',Math.max(...percent));
