import fs from 'node:fs';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url),{createCanvas,loadImage,GlobalFonts,Path2D}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const out=new URL('../../assets/ui/piles/v005/export/',import.meta.url);
const preview=new URL('../../design/ui/',import.meta.url);
fs.mkdirSync(out,{recursive:true});
fs.mkdirSync(preview,{recursive:true});
const scene=await loadImage(fileURLToPath(new URL('../../assets/ui/piles/v005/source/battle.png',import.meta.url)));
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
function hex(w,h,b,...p){poly([[-w,0],[-w+b,-h],[w-b,-h],[w,0],[w-b,h],[-w+b,h]],...p)}
function deck(m){
 const t=m?ice:gold,light=m?'#e3f6ff':cream,face=m?'#30345c':'#492e45';
 const card=(x,y,a,front)=>at(x,y,a,()=>{
  rect(-15,-20,30,40,2.5,front?t:light,ink,2.1);
  rect(-13.4,-18.4,26.8,36.8,1.6,front?grad(-19,20,m?'#515797':'#834554',face):face);
  if(!front)return;
  rect(-11,-16,22,32,1,null,t,.85);
  for(let j of [-1,1]){star(0,14*j,2.8,t);for(let i of [-1,1])dot(i*9,j*14,1,t)}
  if(m)moon(10);else sun(11);
 });
 if(!m){
  at(0,0,-.30,()=>{rect(-17,-18,34,42,3,light,ink,2);for(let y of [18,20])path('M-14 '+y+' H14',null,'#b68a69',.9);
   card(1,-2,0,true)})
 }else{
  card(-5,2,-.21,false);card(4,1,.36,false);card(1,-2,.13,true)
 }
}
function count(m){
 let t=m?ice:gold;
 hex(13,11,6,ink,ink,3),hex(12,10.5,5.5,'#352538',t,1.7);
}
function label(str,x,y,font,w){c.textAlign='center';c.textBaseline='alphabetic';c.font=font;const m=c.measureText(str);y+=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;c.lineJoin='round';c.strokeStyle=ink;c.lineWidth=w;c.strokeText(str,x,y);c.fillStyle=white;c.fillText(str,x,y)}
// Use nearby scenery to cover the three stock controls in this screenshot only.
let bg=make(1280,720);bg.drawImage(scene,0,0);
for(let [x,y,w,h,sx,sy] of [[6,657,68,57,95,657],[1205,655,73,59,1100,655],[1068,560,151,68,1068,487]]){
 let d=bg.getImageData(x,y,w,h),b=bg.getImageData(sx,sy,w,h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){let a=Math.min(1,i/5,j/5,(w-i-1)/5,(h-j-1)/5);for(let n=0;n<3;n++){let p=4*(j*w+i)+n;d.data[p]+=a*(b.data[p]-d.data[p])}}
 bg.putImageData(d,x,y)
}
function exhaust(layer='both'){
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
function turn(){
 // Sunset over an arched horizon, with the moon just above the opposite slope.
 const g=c.createLinearGradient(-60,0,60,0);g.addColorStop(0,gold);g.addColorStop(.48,cream);g.addColorStop(1,ice);
 dot(0,-13,19,ink,ink,2);
 dot(0,-13,17.8,grad(-31,-6,'#ffeb95','#ffad50','#ed7250'));
 path('M0 -31 A18 18 0 0 1 17 -10 L-12 -10 Q5 -16 0 -31','#363859');
 at(9,-22,0,()=>moon(4.6));star(3,-17,1.6,white);
 for(let x of [-25,-33,25,33])star(x,Math.abs(x)===25?-21:-18,Math.abs(x)===25?2.8:1.6,x<0?gold:ice);
 const plate='M-56 -15 H56 L71 3 L56 21 H-56 L-71 3 Z';
 path(plate,ink,ink,5);path(plate,grad(-18,23,'#454268','#232940','#363454'),g,2.4);
}
const tile=(w,h,draw)=>{c=make(w*6,h*6);c.scale(6,6);c.translate(w/2,h/2);draw();return c};
const turnTile=tile(168,76,()=>turn());
label('结束第1回合',0,2,'17px Ya',3);
function previewDraw(){
 const art=tile(76,68,()=>deck(false));
 const badge=tile(32,32,()=>count(false));
 c=art;c.drawImage(badge.canvas,6,-2,32,32);label('5',22,14,'16px Num',2);
 return art.canvas;
}
// Native button rectangles are 512x256 at half scale, pile icons are 80x80.
// Export only artwork. The game draws text and handles interaction.
const native=(name,w,h,scale,fn)=>{
 c=make(w,h);c.translate(w/2,h/2);c.scale(scale,scale);fn();save(name,c);return c.canvas;
};
const plate=native('turn',512,256,3,()=>turn());
const glow=make(512,256);
glow.filter='blur(9px)';glow.drawImage(plate,0,0);glow.filter='none';
glow.globalCompositeOperation='destination-out';glow.drawImage(plate,0,0);
glow.globalCompositeOperation='source-in';glow.fillStyle='white';glow.fillRect(0,0,512,256);
save('glow',glow);
for(const m of [false,true]){
 const name=m?'discard':'draw';
 native(name,320,320,6,()=>deck(m));
 native(name+'Count',192,192,6,()=>count(m));
}
for(const layer of ['ring','cards'])native(layer,320,320,6,()=>{
 c.translate(-1,-1);exhaust(layer);
});
const draw=previewDraw();
const discardTile=tile(76,68,()=>deck(true));
const badge=tile(32,32,()=>count(true));
c=discardTile;c.drawImage(badge.canvas,-38,-2,32,32);label('0',-22,14,'16px Num',2);
const vortex=tile(54,54,()=>exhaust());
// The game owns this centred counter. Bake it only into the mockup.
c=vortex;c.font='20px Num';c.textAlign='center';c.textBaseline='middle';
c.lineWidth=3;c.strokeStyle='#341f2f';c.fillStyle='#ffb5e2';
c.strokeText('1',1,0);c.fillText('1',1,0);
const full=make(1280,720);full.imageSmoothingQuality='high';full.drawImage(bg.canvas,0,0);
full.drawImage(draw,-3,649,76,68);full.drawImage(discardTile.canvas,1206,649,76,68);
full.drawImage(turnTile.canvas,1058,556,168,76);
// NExhaustPileButton's resting centre is 50,250 from bottom right at 1080p.
full.drawImage(vortex.canvas,1220,527,53,53);fs.writeFileSync(new URL('battle.png',preview),full.canvas.toBuffer('image/png'));
const view=make(848,382);view.imageSmoothingQuality='high';view.fillStyle='#211f30';view.fillRect(0,0,848,382);
view.drawImage(draw,15,27,152,136);view.drawImage(turnTile.canvas,190,24,336,152);
view.drawImage(discardTile.canvas,528,27,152,136);view.drawImage(vortex.canvas,709,40,108,108);
view.drawImage(full.canvas,0,519,300,201,0,181,300,201);
view.drawImage(full.canvas,990,519,290,201,558,181,290,201);
view.font='18px Ya';view.textAlign='center';view.fillStyle='#ebe4fb';
view.fillText('战斗界面两侧',429,276);
view.font='15px Ya';view.fillStyle='#c4bad5';view.fillText('示例已有 1 张消耗牌',429,306);
fs.writeFileSync(new URL('piles.png',preview),view.canvas.toBuffer('image/png'));
