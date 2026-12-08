import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),{createCanvas,loadImage,GlobalFonts}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas'),paint=require('../../design/ui/counters/v002/draw.js');
const out=new URL('../../design/ui/frames/v001/',import.meta.url),src=new URL('../../assets/game/0.2.33/',import.meta.url);
fs.mkdirSync(out,{recursive:true});
GlobalFonts.registerFromPath('C:/Windows/Fonts/msyh.ttc','Ya');
const save=(f,c)=>fs.writeFileSync(new URL(f+'.png',out),c.toBuffer('image/png'));
const ctx=(w,h)=>createCanvas(w,h).getContext('2d'),cl=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*cl(t),rgb=h=>h.match(/../g).map(x=>parseInt(x,16));
const styles=[
 ['A   星月银白','79759e','d8d8f1','fffaff','32304b'],
 ['B   星象仪','a46339','e9bb75','fff2ca','402d47'],
 ['C   龙娘紫','68518d','b59add','f3ecff','3c3448'],
 ['D   日月双色','a46339','efbb6b','fff2ca','242d50']
],ice=['42689b','87c6ee','defaff'].map(rgb);
const sol=ctx(440,440);sol.translate(220,220);sol.scale(5,5);
for(let k of [10,0,6,8])paint(sol,2,0,3,3,3,k);
sol.translate(0,-32);paint(sol,2,0,3,3,3,16);save('sol',sol.canvas);
const cards=await Promise.all([0,1,2].map(i=>loadImage(new URL('card'+i+'.png',src).pathname.replace(/^\/([A-Z]:)/,'$1'))));
// The common card's neutral banner separates the shared frame from gold rarity trim.
const ref=ctx(446,594);ref.drawImage(cards[2],417,50,446,594,0,0,446,594);
const neutral=ref.getImageData(0,0,446,594).data;
function card(id,k){
 const c=ctx(446,594);c.drawImage(cards[id],417,50,446,594,0,0,446,594);
 const im=c.getImageData(0,0,446,594),d=im.data,orig=d.slice(),[lo,mid,hi,panel]=styles[k].slice(1).map(rgb);
 for(let y=0;y<594;y++)for(let x=0;x<446;x++){
  let p=(446*y+x)*4;
  let q=p;
  if(x<96&&y<101&&Math.hypot(x-45,y-50)<50){q=(446*y+445-x)*4;d.set(orig.subarray(q,q+4),p)}
  let [r,g,b]=d.subarray(p,p+3);
  if(x<24||x>421||y<30||y>590)continue;
  if(x>=54&&x<=389&&y>=348&&y<=550){
   // Preserve white text, coloured inline symbols and their shadows.
   let a=cl((r-b)/38)*cl((94-b)/50)*cl((g-b)/29)*cl((33-r+g)/24);
   for(let n=0;n<3;n++)d[p+n]+=(panel[n]-[82,73,44][n])*a;
  }else if((x<54||x>389||y<84||y>550)&&neutral[q]>neutral[q+1]+10&&neutral[q+1]>neutral[q+2]+8&&r>g+10&&g>b+8){
   let l=(r+g-205)/82,t=k===3?cl(((x/446+y/594)*.5-.43)/.14):0;
   for(let n=0;n<3;n++){
    let ramp=(a,m,h)=>l<1?mix(a,m,l):mix(m,h,(l-1)/1.27);
    let col=mix(ramp(lo[n],mid[n],hi[n]),ramp(ice[0][n],ice[1][n],ice[2][n]),t);
    d[p+n]=mix(d[p+n],col*cl(r/132),cl((g-b)/48));
   }
  }
 }
 c.putImageData(im,0,0);c.imageSmoothingQuality='high';c.drawImage(sol.canvas,-2,3,94,94);
 // Keep the game's numeral silhouette, including its antialiased edge.
 let glyph=ctx(446,594),mask=glyph.createImageData(446,594);
 for(let y=32;y<71;y++)for(let x=30;x<60;x++){
  let p=(446*y+x)*4,a=cl((orig[p+2]-20)/204);
  mask.data.set([255,245,225,255*a],p);
 }
 glyph.putImageData(mask,0,0);c.shadowColor='#180f28';c.shadowBlur=3;c.shadowOffsetY=1;c.drawImage(glyph.canvas,0,0);return c.canvas;
}
const grid=styles.map((_,k)=>cards.map((_,i)=>card(i,k)));
// Average the covered source pixels so small numerals and thin rings stay legible.
function scaled(tile,w,h){
 const src=tile.getContext('2d').getImageData(0,0,446,594).data,c=ctx(w,h),im=c.createImageData(w,h);
 const dx=446/w,dy=594/h;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let p=4*(y*w+x),sum=[0,0,0],a=x*dx,b=y*dy;
  for(let j=Math.floor(b);j<Math.min(594,b+dy);j++)for(let i=Math.floor(a);i<Math.min(446,a+dx);i++){
   let weight=(Math.min(i+1,a+dx)-Math.max(i,a))*(Math.min(j+1,b+dy)-Math.max(j,b));
   for(let n=0;n<3;n++)sum[n]+=src[4*(446*j+i)+n]*weight;
  }
  im.data.set([...sum.map(v=>v/(dx*dy)),255],p);
 }
 c.putImageData(im,0,0);return c.canvas;
}
function board(w,h){let c=ctx(w,h);c.fillStyle='#181923';c.fillRect(0,0,w,h);c.textAlign='center';c.fillStyle='#fff3df';c.font='24px Ya';c.imageSmoothingQuality='high';return c}
for(let i=0;i<3;i++){
 let c=board(1440,540);
 styles.forEach(([name],k)=>{c.fillText(name,180+k*360,38);c.drawImage(scaled(grid[k][i],348,464),6+k*360,56)});
 save(['big-bang','convergence','venerate'][i],c.canvas)
}
let h=board(1000,550);
styles.forEach(([name],k)=>{let x=k%2*500,y=Math.floor(k/2)*275;h.fillText(name,x+250,y+34);for(let i=0;i<3;i++)h.drawImage(scaled(grid[k][i],154,205),x+13+i*160,y+48)});
save('small',h.canvas);
