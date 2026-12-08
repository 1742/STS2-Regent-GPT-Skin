import fs from 'node:fs';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url),{createCanvas,loadImage,GlobalFonts,Path2D}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const chosen=process.argv.includes('--exhaust'),holes=chosen||process.argv.includes('--holes'),cuts=holes||process.argv.includes('--cuts'),turns=cuts||process.argv.includes('--turn');
const out=new URL('../../design/ui/piles/'+(chosen?'v005':holes?'v004':cuts?'v003':turns?'v002':'v001')+'/',import.meta.url);fs.mkdirSync(out,{recursive:true});
const scene=await loadImage(fileURLToPath(new URL('../../assets/game/0.2.35/battle.png',import.meta.url)));
GlobalFonts.registerFromPath('C:/Windows/Fonts/msyh.ttc','Ya');GlobalFonts.registerFromPath('C:/Windows/Fonts/georgiab.ttf','Num');
const make=(w,h)=>createCanvas(w,h).getContext('2d'),save=(n,c)=>fs.writeFileSync(new URL(n+'.png',out),c.canvas.toBuffer('image/png'));
const ink='#1e1931',gold='#f5c472',cream='#fff1c8',ice='#a9deff',vio='#a99be6',white='#fff9ec',tau=2*Math.PI;
let c;
function at(x,y,a,fn){c.save();c.translate(x,y);c.rotate(a);fn();c.restore()}
function finish(f,s,w=1){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.lineJoin='round';c.stroke()}}
function path(d,...p){let q=new Path2D(d);if(p[0]){c.fillStyle=p[0];c.fill(q)}if(p[1]){c.strokeStyle=p[1];c.lineWidth=p[2]||1;c.lineJoin='round';c.stroke(q)}}
function poly(pts,...p){c.beginPath();pts.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.closePath();finish(...p)}
function oval(x,y,r,h,...p){c.beginPath();c.ellipse(x,y,r,h,0,0,tau);finish(...p)}
const dot=(x,y,r,...p)=>oval(x,y,r,r,...p);
function rect(x,y,w,h,r,...p){c.beginPath();c.roundRect(x,y,w,h,r);finish(...p)}
function grad(y,h,...colors){let g=c.createLinearGradient(0,y,0,h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function star(x,y,r,col,h=1){at(x,y,0,()=>{c.scale(r,r*h);path('M0 -1 Q.16 -.15 1 0 Q.16 .15 0 1 Q-.16 .15 -1 0 Q-.16 -.15 0 -1',col)})}
function sun(r){for(let i=0;i<8;i++)at(0,0,i*tau/8,()=>poly([[-r*.19,-r*.52],[0,-r],[r*.19,-r*.52]],gold));dot(0,0,r*.48,cream);dot(0,0,r*.32,'#ffbd55')}
function moon(r){c.save();c.scale(r,r);path('M.29 -.92 A.96 .96 0 1 0 .88 .37 A.81 .81 0 0 1 .29 -.92',ice);star(.54,-.33,.45,white,1.24);c.restore()}
function wing(col){path('M-12 5 Q-7 -10 12 -13 Q9 -8 4 -5 L10 -6 Q7 -1 1 1 L7 0 Q1 8 -10 10Z',col,ink,.8);path('M-10 8 Q-4 -2 7 -9 Q-3 -1 -6 7Z','#968cca');path('M-7 7 L3 -1 -3 6Z','#beb3e7')}
function hex(w,h,b,...p){poly([[-w,0],[-w+b,-h],[w-b,-h],[w,0],[w-b,h],[-w+b,h]],...p)}
function deck(k,m){
 const s=m?-1:1,t=m?ice:gold,light=m?'#e3f6ff':cream,face=m?'#30345c':'#492e45';
 const card=(x,y,a,front)=>at(x,y,a,()=>{
  rect(-15,-20,30,40,2.5,front?t:light,ink,2.1);
  rect(-13.4,-18.4,26.8,36.8,1.6,front?grad(-19,20,m?'#515797':'#834554',face):face);
  if(!front)return;
  if(k===0){
   rect(-11,-16,22,32,1,null,t,.85);
   for(let j of [-1,1]){star(0,14*j,2.8,t);for(let i of [-1,1])dot(i*9,j*14,1,t)}
   if(m&&holes&&!chosen)at(0,0,-.48,()=>{c.scale(.47,.47);lens()});
   else if(m)moon(10);else sun(11);
  }else if(k===1){
   for(let j of [-1,1]){star(0,j*15,2,light);path('M-10 '+(j*12)+' L0 '+(j*17)+' L10 '+(j*12),null,t,.85)}
   dot(0,0,10,ink,t,1.4);at(0,0,m?.65:-.65,()=>{oval(0,0,15,4,null,light,1.25);dot(14,1,2,t,ink,.6)});
   if(m)star(0,0,7,ice,1.25);else dot(0,0,5.3,grad(-5,5,cream,'#ff9b40'));
  }else{
   poly([[0,-17],[12,0],[0,17],[-12,0]],m?'#454288':'#743954',t,1);
   at(0,0,0,()=>{c.scale(s*.89,.89);wing(white)});
   star(-s*6,-8,4,t);star(0,13,2.5,t);
  }
 });
 if(!m){
  at(0,0,-.30,()=>{rect(-17,-18,34,42,3,light,ink,2);for(let y of [18,20])path('M-14 '+y+' H14',null,'#b68a69',.9);
   if(k===1)path('M-11 16 H-4 V29 L-7 26 -11 29Z',gold,ink,1);
   card(1,-2,0,true)})
 }else{
  card(-5,2,-.21,false);card(4,1,.36,false);card(1,-2,.13,true)
 }
}
function count(k,m){
 let t=m?ice:gold;
 if(k===0)hex(13,11,6,ink,ink,3),hex(12,10.5,5.5,'#352538',t,1.7);
 if(k===1){dot(0,0,12,ink,ink,2);dot(0,0,10.8,m?'#282845':'#482d39',t,1.6)}
 if(k===2){rect(-12,-11,24,22,5,ink,ink,2);rect(-11,-10,22,20,4,'#392941',t,1.5)}
}
function button(k){
 if(k===0){
  hex(70,28,17,ink,ink,2);hex(68,26,16,grad(-26,26,cream,gold,'#bb7843'));hex(64,22,14,grad(-22,22,'#5c4055','#38273e','#493049'));
  hex(61,19,12,null,'#ce995d',.8);
  for(let s of [-1,1]){star(s*57,0,5,cream,1.5);star(0,s*20,4,cream,.64)}
 }else if(k===1){
  rect(-69,-25,138,50,25,ink,ink,3);
  const g=c.createLinearGradient(-60,0,60,0);g.addColorStop(0,gold);g.addColorStop(.5,cream);g.addColorStop(1,ice);
  rect(-68,-24,136,48,24,grad(-24,24,'#47436a','#25233e','#38365b'),g,2.6);
  oval(0,0,63,20,null,g,.85);
  for(let s of [-1,1]){at(s*59,0,0,()=>{dot(0,0,10,ink,s<0?gold:ice,1);if(s<0)sun(8);else moon(7)});star(0,20*s,3,white)}
 }else{
  hex(65,25,14,ink,ink,3);hex(64,24,14,grad(-24,24,'#655187','#3c2e53','#45355e'),gold,2);
  hex(60,20,12,null,vio,.9);
  for(let s of [-1,1])at(s*55,0,0,()=>{c.scale(s,1);at(5,-8,-.12,()=>wing(white));poly([[-5,0],[0,-8],[5,0],[0,8]],gold,ink,1.2);star(0,0,3,white,1.6)});
  for(let s of [-1,1])star(0,s*23,5,cream,.75)
 }
}
function label(str,x,y,font,w){c.textAlign='center';c.textBaseline='alphabetic';c.font=font;const m=c.measureText(str);y+=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;c.lineJoin='round';c.strokeStyle=ink;c.lineWidth=w;c.strokeText(str,x,y);c.fillStyle=white;c.fillText(str,x,y)}
// Use nearby scenery to cover the three stock controls in this screenshot only.
let bg=make(1280,720);bg.drawImage(scene,0,0);
for(let [x,y,w,h,sx,sy] of [[6,657,68,57,95,657],[1205,655,73,59,1100,655],[1068,560,151,68,1068,487]]){
 let d=bg.getImageData(x,y,w,h),b=bg.getImageData(sx,sy,w,h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){let a=Math.min(1,i/5,j/5,(w-i-1)/5,(h-j-1)/5);for(let n=0;n<3;n++){let p=4*(j*w+i)+n;d.data[p]+=a*(b.data[p]-d.data[p])}}
 bg.putImageData(d,x,y)
}
// The disk bends above the dark centre and crosses in front of its lower edge.
function lens(){
 const dark='#0c0a21',blue='#6b75db',pale='#d8faff';
 dot(0,0,15,dark,ink,2);
 path('M-27 3 Q-19 0 -17 -6 C-10 -24 11 -24 17 -6 Q19 0 27 3 Q15 4 12 -4 C8 -17 -9 -16 -12 -3 Q-15 4 -27 3Z',grad(-19,4,blue,ice,pale),ink,1);
 path('M-21 1 C-13 -1 -15 -15 0 -16 C-13 -13 -11 1 -21 1',white);
 path('M-18 5 Q-13 6 -11 10 Q0 24 12 9 Q14 5 21 4 Q10 4 8 9 Q0 17 -8 9 Q-10 5 -18 5Z','#ad94f1');
 path('M-28 2 Q-5 -1 28 2 Q16 8 -8 7 Q-23 6 -28 2Z',grad(1,8,pale,ice,blue),ink,.75);
 path('M-25 2 Q0 1 24 2 Q-4 5 -25 2',white);
}
function discard(k,layer='both'){
 if(!k)return deck(0,true);
 if(k===1){
  at(0,0,-.23,()=>{c.scale(1.10,1.10);lens()});
  star(-17,-14,3.2,cream,1.3);star(17,13,2.6,ice,1.3);return;
 }
 const slip=(x,y,r,a)=>at(x,y,a,()=>{
  c.scale(r,r);rect(-5,-7,10,14,1,cream,ink,1.3);rect(-3.8,-5.7,7.6,11.4,.6,'#514579');
  star(0,0,3,ice,1.35);
 });
 if(layer!=='cards')at(1,1,-.28,()=>{
  dot(0,0,17,'#0b0a20',ink,2);
  for(let i=0;i<3;i++)at(0,0,i*tau/3,()=>{
   path('M-9 -10 C4 -29 29 -14 21 8 C23 -7 9 -18 -9 -10Z',[ice,vio,'#7f85ef'][i],ink,.8);
   path('M-4 -15 Q13 -22 19 -5 Q12 -19 -4 -15',white);
  });
  dot(0,0,11.6,'#09081b',ice,1.6);
 });
 if(layer==='ring')return;
 slip(-16,-17,1.07,-.56);slip(-4,-15,.73,.4);slip(3,-9,.42,1.1);
 star(19,-12,2.7,cream);star(12,17,2.3,ice);
}
if(turns){
 const names=cuts?['A   短切角','B   折线下沿','C   双侧尖角']:['A   日落月升','B   白龙展翼','C   流星箭羽'];
 function turn(k){
  if(cuts||k===0){
   // Sunset over an arched horizon, with the moon just above the opposite slope.
   const g=c.createLinearGradient(-60,0,60,0);g.addColorStop(0,gold);g.addColorStop(.48,cream);g.addColorStop(1,ice);
   dot(0,-13,19,ink,ink,2);
   dot(0,-13,17.8,grad(-31,-6,'#ffeb95','#ffad50','#ed7250'));
   path('M0 -31 A18 18 0 0 1 17 -10 L-12 -10 Q5 -16 0 -31','#363859');
   at(9,-22,0,()=>moon(4.6));star(3,-17,1.6,white);
   for(let x of [-25,-33,25,33])star(x,Math.abs(x)===25?-21:-18,Math.abs(x)===25?2.8:1.6,x<0?gold:ice);
   if(cuts){
    const plate=[
     'M-58 -15 H58 L67 -6 V12 L58 21 H-58 L-67 12 V-6 Z',
     'M-60 -15 H60 L68 -7 L63 14 L50 19 L0 26 L-50 19 L-63 14 L-68 -7 Z',
     'M-56 -15 H56 L71 3 L56 21 H-56 L-71 3 Z'
    ][k];
    const trim=[
     'M-55 16 H55 L48 18 H-48 Z',
     'M-50 15 L0 21 L50 15 L0 23 Z',
     'M-51 16 H51 L44 18 H-44 Z'
    ][k];
    path(plate,ink,ink,5);path(plate,grad(-18,23,'#454268','#232940','#363454'),g,2.4);
    if(!holes){path(trim,g);star(0,k===1?22:17,4,cream,.8)}
    return;
   }
   const plate='M-67 -10 Q0 -24 67 -10 L65 15 Q0 33 -65 15 Z';
   path(plate,ink,ink,5);path(plate,grad(-18,23,'#454268','#232940','#363454'),g,2.4);
   path('M-54 15 Q0 28 54 15 Q0 23 -54 15',g);star(0,21,4,cream,.8);
  }else if(k===1){
   path('M-66 -14 Q0 -22 66 -14 L59 14 Q25 17 0 27 Q-25 17 -59 14Z',grad(-17,25,'#51446a','#302945','#504572'),ink,4);
   path('M-61 -14 Q0 -20 61 -14 M-54 14 Q-22 17 0 25 Q22 17 54 14',null,gold,2);
   for(let s of [-1,1])at(0,0,0,()=>{
    c.scale(s,1);
    path('M49 17 Q56 9 56 -8 Q67 -13 79 -30 Q79 -14 70 -6 L77 -10 Q75 0 66 6 L72 4 Q67 15 49 17Z',grad(-21,17,white,'#f2edff','#aba3e0'),ink,2);
    path('M53 14 Q63 5 70 -6 Q65 0 61 1 Q69 -10 75 -20 Q61 -4 58 -5 Q58 7 53 14','#9386c4');
    path('M51 16 Q59 8 60 -3',null,gold,1.7);
   });
   poly([[0,13],[6,20],[0,29],[-6,20]],gold,ink,1.5);star(0,20,3,white,1.6);
  }else{
   const body='M-72 -19 L45 -19 L57 -25 L78 0 L57 25 L45 19 L-72 19 L-63 0Z';
   path(body,ink,ink,5);path(body,grad(-24,23,cream,'#f3c77e','#c17c42'),cream,1.1);
   path('M-67 16 L43 16 L53 0 L43 19 L-69 19Z','#a06138');
   path('M-66 -16 L43 -16 L49 -6 L41 -13 L-64 -13Z','#fff0c4');
   path('M45 -19 L57 -25 L78 0 L57 25 L45 19 L57 0Z','#383453',ink,1.5);
   path('M56 -20 L73 0 L56 20 L69 0Z',ice);star(62,0,6,cream,1.55);
  }
 }
 if(holes){
  const tile=(w,h,draw)=>{c=make(w*6,h*6);c.scale(6,6);c.translate(w/2,h/2);draw();return c};
  const turnTile=tile(168,76,()=>turn(2));save('turn',turnTile);
  label('结束第1回合',0,2,'17px Ya',3);
  function pile(k){
   const m=k>=0,dx=m?-22:22,key='ABC'[k];
   const art=tile(76,68,()=>m?discard(k):deck(0,false));save(m?key+'-discard':'draw',art);
   const badge=tile(32,32,()=>count(0,m));save(m?'discard-count':'draw-count',badge);
   c=art;c.drawImage(badge.canvas,dx-16,-2,32,32);label(m?'0':'5',dx,14,'16px Num',2);
   return art.canvas;
  }
  if(chosen){
   // Native button rectangles are 512x256 at half scale, pile icons are 80x80.
   // Export only artwork. The game draws text and handles interaction.
   fs.mkdirSync(new URL('game/',out),{recursive:true});
   const native=(name,w,h,scale,fn)=>{
    c=make(w,h);c.translate(w/2,h/2);c.scale(scale,scale);fn();save('game/'+name,c);return c.canvas;
   };
   const plate=native('turn',512,256,3,()=>turn(2));
   const glow=make(512,256);
   glow.filter='blur(9px)';glow.drawImage(plate,0,0);glow.filter='none';
   glow.globalCompositeOperation='destination-out';glow.drawImage(plate,0,0);
   glow.globalCompositeOperation='source-in';glow.fillStyle='white';glow.fillRect(0,0,512,256);
   save('game/glow',glow);
   for(const m of [false,true]){
    const name=m?'discard':'draw';
    native(name,320,320,6,()=>deck(0,m));
    native(name+'Count',192,192,6,()=>count(0,m));
   }
   for(const layer of ['ring','cards'])native(layer,320,320,6,()=>{
    c.translate(-1,-1);discard(2,layer);
   });
   const draw=pile(-1);
   const discardTile=tile(76,68,()=>deck(0,true));save('discard',discardTile);
   const badge=tile(32,32,()=>count(0,true));save('discard-count',badge);
   c=discardTile;c.drawImage(badge.canvas,-38,-2,32,32);label('0',-22,14,'16px Num',2);
   const vortex=tile(54,54,()=>discard(2));save('exhaust',vortex);
   // The game owns this centred counter. Bake it only into the mockup.
   c=vortex;c.font='20px Num';c.textAlign='center';c.textBaseline='middle';
   c.lineWidth=3;c.strokeStyle='#341f2f';c.fillStyle='#ffb5e2';
   c.strokeText('1',1,0);c.fillText('1',1,0);
   const full=make(1280,720);full.imageSmoothingQuality='high';full.drawImage(bg.canvas,0,0);
   full.drawImage(draw,-3,649,76,68);full.drawImage(discardTile.canvas,1206,649,76,68);
   full.drawImage(turnTile.canvas,1058,556,168,76);save('empty',full);
   // NExhaustPileButton's resting centre is 50,250 from bottom right at 1080p.
   full.drawImage(vortex.canvas,1220,527,53,53);save('battle',full);
   const view=make(848,382);view.imageSmoothingQuality='high';view.fillStyle='#211f30';view.fillRect(0,0,848,382);
   view.drawImage(draw,15,27,152,136);view.drawImage(turnTile.canvas,190,24,336,152);
   view.drawImage(discardTile.canvas,528,27,152,136);view.drawImage(vortex.canvas,709,40,108,108);
   view.drawImage(full.canvas,0,519,300,201,0,181,300,201);
   view.drawImage(full.canvas,990,519,290,201,558,181,290,201);
   view.font='18px Ya';view.textAlign='center';view.fillStyle='#ebe4fb';
   view.fillText('战斗界面两侧',429,276);
   view.font='15px Ya';view.fillStyle='#c4bad5';view.fillText('示例已有 1 张消耗牌',429,306);
   save('preview',view);
  }else{
  const draw=pile(-1),sheet=make(814,750);
  sheet.fillStyle='#211f30';sheet.fillRect(0,0,814,750);
  sheet.imageSmoothingQuality='high';sheet.drawImage(draw,65,5,152,136);sheet.drawImage(turnTile.canvas,316,-4,352,159);
  for(let k=0;k<3;k++){
   const art=pile(k),y=144+k*202;
   c=make(1280,720);c.drawImage(bg.canvas,0,0);c.imageSmoothingQuality='high';
   c.drawImage(draw,-3,649,76,68);c.drawImage(art,1206,649,76,68);c.drawImage(turnTile.canvas,1058,556,168,76);
   save('ABC'[k]+'-battle',c);const full=c.canvas;
   c=sheet;c.fillStyle=k%2?'#211f30':'#2b293d';c.fillRect(0,y,814,202);c.save();c.translate(0,19);
   c.font='22px Ya';c.fillStyle=cream;c.fillText(['A   黑洞牌背','B   倾斜吸积盘','C   吞牌漩涡'][k],25,y+87);
   c.drawImage(art,191,y-3,190,170);
   c.restore();
   c.drawImage(full,0,518,185,202,398,y,185,202);
   c.drawImage(full,1049,518,231,202,583,y,231,202);
  }
  save('options',sheet);
  }
 }else{
 const sheet=make(966,555);
 for(let k=0;k<3;k++){
  let key='ABC'[k];c=make(1008,456);c.scale(6,6);c.translate(84,38);turn(k);save(key+'-turn',c);
  if(!cuts&&k===2){c.font='bold 17px Ya';c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;c.fillText('结束第1回合',-6,-1)}
  else label('结束第1回合',0,cuts?2:k===0?3:0,'17px Ya',3);
  let tile=c.canvas;
  c=make(1280,720);c.drawImage(bg.canvas,0,0);c.imageSmoothingQuality='high';
  for(let m of [0,1])at(m?1244:35,683,0,()=>{
   const t=make(384,384),main=c;c=t;c.scale(6,6);c.translate(32,32);deck(0,!!m);
   const dx=m?-22:22;at(dx,14,0,()=>count(0,!!m));label(m?'0':'5',dx,14,'16px Num',2);
   c=main;c.drawImage(t.canvas,-32,-32,64,64);
  });
  c.drawImage(tile,1058,556,168,76);save(key+'-battle',c);
  const full=c.canvas;c=sheet;let y=k*185;
  c.fillStyle=k%2?'#292738':'#201e2f';c.fillRect(0,y,966,185);
  c.font='21px Ya';c.fillStyle=cream;c.textAlign='left';c.fillText(names[k],22,y+35);
  c.imageSmoothingQuality='high';c.drawImage(tile,154,y+10,370,167);
  c.drawImage(full,0,515,221,205,536,y,200,185);
  c.drawImage(full,1025,515,255,205,736,y,230,185);
 }
 save('options',sheet);
 }
}else{
const names=['A   日月牌背','B   星象仪','C   龙翼印记'],board=make(1000,666),small=make(584,510);
for(let k=0;k<3;k++){
 const key='ABC'[k],tiles=[];
 for(let i=0;i<5;i++){
  const w=i===0?160:i<3?64:32,h=i===0?68:i<3?64:32;
  c=make(w*6,h*6);c.scale(6,6);c.translate(w/2,h/2);
  if(!i)button(k);else if(i<3)deck(k,i===2);else count(k,i===4);
  save(key+'-'+['turn','draw','discard','draw-count','discard-count'][i],c);tiles.push([c.canvas,w,h]);
 }
 function controls(x,y,z,draw,discard){
  const put=(i,x,y)=>{let [img,w,h]=tiles[i];c.drawImage(img,x-w/2,y-h/2,w,h)};
  at(x,y,0,()=>{c.scale(z,z);put(0,0,0);label('结束第1回合',0,0,'17px Ya',3)});
  for(let m of [0,1])at(...(m?discard:draw),0,()=>{c.scale(z,z);put(1+m,0,0);let dx=m?-22:22;put(3+m,dx,14);label(m?'0':'5',dx,14,'16px Num',2)})
 }
 c=make(1280,720);c.drawImage(bg.canvas,0,0);controls(1142,594,1,[35,683],[1244,683]);save(key+'-battle',c);
 let full=c.canvas;
 c=board;c.fillStyle=k%2?'#282739':'#201e2f';c.fillRect(0,k*222,1000,222);c.font='23px Ya';c.fillStyle=cream;c.textAlign='left';c.fillText(names[k],24,k*222+34);controls(500,k*222+125,2.38,[127,k*222+124],[877,k*222+124]);
 c=small;c.fillStyle='#211e2c';c.fillRect(0,k*170,584,170);c.font='21px Ya';c.fillStyle=cream;c.textAlign='center';c.fillText(names[k],272,k*170+89);c.drawImage(full,0,550,190,170,0,k*170,190,170);c.drawImage(full,1046,550,234,170,350,k*170,234,170);
}
save('options',board);save('corners',small);
}
