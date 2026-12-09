// Rig artwork: hand-traced ownership boundaries in v009 A source pixels.
// Hidden overlap is allowed only underneath fully opaque foreground pixels.
const fs=require('fs'),path=require('path');
const dep='../../../../.godot/rig-analysis/node_modules/';
const {createCanvas,loadImage,Path2D,GlobalFonts}=require(dep+'@napi-rs/canvas');
const {GIFEncoder,quantize,applyPalette}=require(dep+'gifenc');
const {compose,scale,x,y}=require('./compose.cjs');
GlobalFonts.registerFromPath('C:/Windows/Fonts/msyh.ttc','Ya');
const dir=__dirname+'/',W=1090,H=1443,N=W*H;
const ctx=(w=W,h=H)=>{const g=createCanvas(w,h).getContext('2d');g.imageSmoothingQuality='high';return g};
const save=(n,g)=>fs.writeFileSync(dir+n+'.png',(g.canvas||g).toBuffer('image/png'));
const ids=['tail','hair-left','hair-right','lining','skirt-left','body','legs','skirt-right'];
const labels=['龙尾','左发','右发','后裙与星图','左裙','头、上身与合手','双腿与靴子','右裙'];
const pivots=[[706,1004],[486,300],[578,244],[448,649],[359,659],[463,611],[457,710],[494,625]];
const degrees=[1.7,-2.1,2.4,.45,1.1,.18,-.55,-.9];
const paths=[
 'M0 1158 H256 L263 1167 L391 1223 L445 1331 L479 1272 L705 1164 L685 1121 L727 1156 L749 1092 L716 1044 Q818 992 908 1061 L973 930 H1090 V1443 H0Z',
 'M0 0 H420 L483 269 L532 493 L416 648 L0 702Z',
 'M420 0 H1090 V931 L812 920 L683 801 L644 701 L582 655 L461 616 L495 370 L483 269Z',
 '',
 'M136 803 L277 697 L278 815 L293 915 L263 918 L255 961 Q255 966 212 971 L198 1038 Q194 1042 159 1045 Q155 1083 188 1119 L88 1094 L60 941Z',
 'M415 190 L535 30 L699 0 H857 L865 210 L706 227 L657 220 L603 205 L586 221 L645 259 L552 267 L553 309 L578 316 L579 336 Q600 335 597 360 Q603 436 635 506 Q641 533 553 534 L528 559 L540 589 L590 659 Q540 629 498 604 L455 654 L369 635 L408 570 L422 534 Q372 585 367 555 Q349 526 365 492 L355 490 L399 414 L400 382 Q415 360 441 354 L495 330 L497 304 L485 268 L451 257Z',
 'M217 685 L282 656 Q294 626 332 628 Q387 628 421 654 L508 694 L477 800 Q440 789 403 759 Q416 806 424 912 L434 920 L431 989 L466 1046 L485 1095 L483 1151 L466 1145 L465 1185 L424 1237 L407 1180 L406 1113 L392 1084 L395 1050 L373 987 L339 947 L350 932 L277 814 Q248 760 237 732Z',
 'M392 633 L450 652 L495 604 Q545 637 590 659 L673 784 L785 898 L723 954 Q751 982 908 1048 L908 1061 Q818 992 716 1044 L654 893 L611 888 L596 822 L556 818 L594 950 Q507 991 496 1033 L516 914 L449 901 L478 798 L497 730 L464 708 L423 654Z'
];
function mask(d){const g=ctx();g.fill(new Path2D(d));return g.getImageData(0,0,W,H).data}
function pixels(g){return g.getImageData(0,0,W,H)}
// Snap the traced lines to local colour boundaries. Keep the original pixels.
function refine(owner,src){
 const depth=new Uint8Array(N),old=owner.slice(),queue=new Int32Array(N);
 let end=0;
 for(let p=W;p<N-W;p++)if(src[4*p+3]&&[p-1,p+1,p-W,p+W].some(q=>old[q]!==old[p]&&src[4*q+3])){
   depth[p]=1;queue[end++]=p;
 }
 for(let k=0;k<end;k++){
   const p=queue[k];if(depth[p]>=9)continue;
   for(const q of [p-1,p+1,p-W,p+W])if(!depth[q]&&src[4*q+3]){depth[q]=depth[p]+1;queue[end++]=q}
 }
 for(let k=0;k<end;k++){
   const p=queue[k];if(depth[p]>7)continue;
   let best=Infinity;
   for(let dy=-13;dy<=13;dy++)for(let dx=-13;dx<=13;dx++){
     const q=p+dx+dy*W;if(src[4*q+3]!==255||(depth[q]&&depth[q]<7))continue;
     const dist=dx*dx+dy*dy,score=dist*4+(src[4*q]-src[4*p])**2+(src[4*q+1]-src[4*p+1])**2+(src[4*q+2]-src[4*p+2])**2;
     if(score<best){best=score;owner[p]=old[q]}
   }
 }
 // Return small detached slivers to the nearest continuous part.
 const component=new Int32Array(N),largest=ids.map(()=>[0,0]);let id=0;
 for(let p=0;p<N;p++)if(src[4*p+3]&&!component[p]){
   component[p]=++id;queue[0]=p;end=1;
   for(let k=0;k<end;k++){
     const u=queue[k];
     for(const q of [u-1,u+1,u-W,u+W])if(src[4*q+3]&&!component[q]&&owner[q]===owner[p]){
       component[q]=id;queue[end++]=q;
     }
   }
   if(end>largest[owner[p]][0])largest[owner[p]]=[end,id];
 }
 end=0;
 for(let p=0;p<N;p++){
   if(component[p]===largest[owner[p]][1])queue[end++]=p;
   else component[p]=0;
 }
 for(let k=0;k<end;k++){
   const p=queue[k];
   for(const q of [p-1,p+1,p-W,p+W])if(!component[q]&&src[4*q+3]){
     component[q]=component[p];owner[q]=owner[p];queue[end++]=q;
   }
 }
}
async function main(){
 fs.mkdirSync(dir+'parts',{recursive:true});
 const original=ctx(),under=ctx();
 original.imageSmoothingEnabled=false;original.drawImage(await loadImage(dir+'../v009/A-character.png'),0,0);
 under.drawImage(await loadImage(dir+'lining-study.png'),0,0,W,H);
 const src=pixels(original).data,fill=pixels(under).data,owner=new Uint8Array(N).fill(3);
 // The generated plate has alpha ~253 across solid fabric, and faint noise outside.
 for(const a of [src,fill])for(let j=0;j<a.length;j+=4){
   if(a[j+3]>=235)a[j+3]=255;
   else if(a[j+3]<=10)a.fill(0,j,j+4);
 }
 for(const i of [1,2,0,4,5,6,7]){
   const m=mask(paths[i]);for(let p=0;p<N;p++)if(m[4*p+3]>=128)owner[p]=i;
 }
 for(let p=0;p<N;p++)if(owner[p]===3&&p<590*W)owner[p]=p%W<505?1:2;
 refine(owner,src);
 // Keep the pale boot piping with the boots, even where it borders dark lining.
 const boots=mask('M349 932 L424 908 L434 914 L433 929 L434 971 L439 972 L438 993 L453 1030 L465 1048 L465 1066 L485 1095 L484 1151 L477 1147 L475 1116 Q463 1136 467 1177 Q466 1196 423 1237 L407 1180 L411 1148 L405 1105 L406 1096 L393 1076 L393 1052 Q389 1022 366 989 L365 978 L340 941 L351 949Z');
 for(let v=933;v<1238;v++)for(let u=334;u<490;u++){
   const p=v*W+u;if(owner[p]===3||owner[p]===6)owner[p]=boots[4*p+3]>=128?6:3;
 }
 // Transfer the antialiased silver trim to the moving boot instead of leaving
 // a bright ghost contour on the lining. Never touch the embroidered stars.
 const before=owner.slice();
 for(let v=807;v<1240;v++)for(let u=270;u<490;u++){
   const p=v*W+u;if(before[p]!==3||src[p*4]<103)continue;
   const radius=v>=933&&v<972?10:3;
   outer:for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++)
     if(before[p+dy*W+dx]===6){owner[p]=6;break outer}
 }
 const skirt=mask('M342 633 L504 609 L591 671 L689 831 L725 967 L704 1121 L446 1315 L152 1078 L198 855Z');
 const layers=[],manifest={width:W,height:H,placement:{scale,x,y},layers:[]};
 const spread=[29,22,24,17,16,12,14,0];
 for(let i=0;i<ids.length;i++){
   const g=ctx(),im=pixels(g),buf=im.data,queue=new Int32Array(N),dist=new Int16Array(N).fill(-1);
   let end=0,extra=0;
   for(let p=0;p<N;p++){
     const j=4*p;if(!src[j+3])continue;
     const own=owner[p]===i,lining=i===3&&owner[p]>i&&src[j+3]===255&&skirt[j+3]&&fill[j+3]===255&&fill[j]<145;
     if(!own&&!lining)continue;
     const a=own?src:fill;buf.set(a.subarray(j,j+4),j);
     if(!own)extra++;
     if(own&&buf[j+3]===255){queue[end++]=p;dist[p]=0}
   }
   // Extend adjacent colours underneath the next layer for small rig rotations.
   for(let k=0;k<end;k++){
     const p=queue[k];if(dist[p]>=spread[i])continue;
     for(const q of [p-1,p+1,p-W,p+W]){
       if(q<0||q>=N||dist[q]>=0||owner[q]<=i||src[4*q+3]!==255)continue;
       if(i===0&&q%W<600)continue;
       dist[q]=dist[p]+1;queue[end++]=q;
       if(!buf[4*q+3]){extra++;buf.set(buf.subarray(4*p,4*p+4),4*q)}
       else if(i===3){
         const f=dist[q]/spread[i];
         for(let k=0;k<3;k++)buf[4*q+k]=buf[4*p+k]*(1-f)+buf[4*q+k]*f;
       }
     }
   }
   // Soften only the hidden bleed, never the approved surface.
   g.putImageData(im,0,0);
   const smooth=ctx();smooth.filter='blur(5px)';smooth.drawImage(g.canvas,0,0);
   const blurred=pixels(smooth).data;
   for(let p=0;p<N;p++)if(dist[p]>0)for(let k=0;k<3;k++)buf[4*p+k]=blurred[4*p+k];
   let l=W,r=0,t=H,b=0;
   for(let p=0;p<N;p++)if(buf[4*p+3]){const u=p%W,v=Math.floor(p/W);l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,v);b=Math.max(b,v)}
   g.putImageData(im,0,0);
   const tile=ctx(r-l+1,b-t+1);tile.imageSmoothingEnabled=false;tile.drawImage(g.canvas,-l,-t);
   save('parts/'+ids[i],tile);
   const info={id:ids[i],file:'parts/'+ids[i]+'.png',x:l,y:t,width:r-l+1,height:b-t+1,pivot:pivots[i],hiddenPixels:extra};
   manifest.layers.push(info);layers.push({...info,img:await loadImage(dir+info.file)});
 }
 fs.writeFileSync(dir+'parts.json',JSON.stringify(manifest,null,2));
 function draw(g,phase=0,turn=false){
   layers.forEach(({img,x,y,pivot:[px,py]},i)=>{
     g.save();g.translate(px,py);g.rotate(degrees[i]*Math.PI/180*(turn?Math.sin(phase+i*.48):0));
     g.drawImage(img,x-px,y-py);g.restore();
   });
 }
 const rest=ctx();rest.imageSmoothingEnabled=false;draw(rest);save('assembled',rest);
 const check=pixels(rest).data;let changed=0;
 for(let p=0;p<N;p++)if([0,1,2,3].some(k=>src[4*p+k]!==check[4*p+k]))changed++;
 console.log({changed});if(changed)throw Error('Rest pose mismatch');
 save('reconstructed',await compose(rest.canvas));
 const board=ctx(1440,1060);board.fillStyle='#171c2d';board.fillRect(0,0,1440,1060);
 function label(t,x,y,size,color='#f4e8cf'){board.fillStyle=color;board.font=size+'px Ya';board.fillText(t,x,y)}
 label('日蚀圣所    /    选人立绘拆件',36,55,31);
 label('v010     ·     95%     /     原位拼合',36,107,21);
 board.drawImage(rest.canvas,8,159,641,849);
 for(const [j,i] of [5,1,2,0,3,6,4,7].entries()){
   const {img,width:w,height:h}=layers[i],u=662+j%2*387,v=86+Math.floor(j/2)*240;
   board.fillStyle='#242b40';board.fillRect(u,v,372,228);
   label(String(i+1).padStart(2,'0')+'    '+labels[i],u+16,v+29,19);
   const s=Math.min(342/w,177/h);board.drawImage(img,u+186-w*s/2,v+132-h*s/2,w*s,h*s);
 }
 save('parts-preview',board);
 const gif=GIFEncoder(),frame=ctx(545,722);let palette;
 for(let i=0;i<72;i++){
   frame.fillStyle='#242b40';frame.fillRect(0,0,545,722);frame.save();frame.scale(.47,.47);frame.translate(34,43);draw(frame,i*Math.PI/36,true);frame.restore();
   const data=frame.getImageData(0,0,545,722).data;palette??=quantize(data,256);
   gif.writeFrame(applyPalette(data,palette),545,722,{palette:i?undefined:palette,delay:80});
 }
 gif.finish();fs.writeFileSync(dir+'joint-check.gif',gif.bytes());
}
main().catch(e=>{console.error(e);process.exitCode=1});
