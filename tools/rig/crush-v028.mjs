import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
import {orb} from '../vfx/orrery-orb.mjs';
const {createCanvas:C,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const base='assets/character/rig/v021/export/regent-study',tmp='.godot/v028-crush/';
fs.mkdirSync(tmp,{recursive:true});
const atlas=new S.TextureAtlas(fs.readFileSync(base+'.atlas','utf8'));
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(JSON.parse(fs.readFileSync(base+'.json')));
const sk=new S.Skeleton(data),idle=data.findAnimation('idle_loop'),bone=n=>sk.findBone(n);
// Only edit the working texture. The idle atlas retains its original pixels.
async function cleanAtlas(path){
 const im=await loadImage(path),tex=C(im.width,im.height),ctx=tex.getContext('2d');
 ctx.drawImage(im,0,0);
 ctx.save();ctx.translate(155,890);ctx.globalCompositeOperation='destination-out';
 ctx.fill(new Path2D('M215 302 L258 302 L258 350 L232 350 Z'));ctx.restore();
 // Restore the sleeve fabric exposed by elbow flexion.
 ctx.save();ctx.globalCompositeOperation='source-atop';ctx.fillStyle='#44354c';
 ctx.fillRect(1509,1002,109,47);ctx.restore();
 ctx.save();ctx.translate(1789,890);ctx.fillStyle='#f7e7df';
 ctx.fill(new Path2D('M16 35 Q22 19 42 14 L46 41 L18 53 Z'));ctx.restore();
 return tex;
}
const {raster}=await renderer(base,sk,C,cleanAtlas,.5,true,[1240,1632,648,1572]);
const c=C(640,816),g=c.getContext('2d'),tau=Math.PI*2;
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,u)=>a+(b-a)*u;
function ease(x){x=clamp(x);return x*x*(3-2*x)}
function curve(t,...keys){
 for(let i=2;i<keys.length;i+=2)if(t<keys[i])return mix(keys[i-1],keys[i+1],ease((t-keys[i-2])/(keys[i]-keys[i-2])));
 return keys.at(-1);
}
function pose(t,a){
 sk.setToSetupPose();idle.apply(sk,-1,t,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 const lift=curve(a,0,0,.08,-.09,.30,1,.39,.91,.51,.86,1.05,-.035,1.28,0);
 const hit=curve(a,.26,0,.38,1,.49,.75,.85,0);
 const follow=curve(a,.12,0,.33,-1,.55,1,.96,-.34,1.33,0);
 const curl=curve(a,.20,0,.30,.28,.36,1,.58,1,.78,.36,.97,0);
 const rot=(n,v)=>bone(n).rotation+=v;
 rot('spine',1.6*lift-2.1*hit);rot('chest',1.8*lift-2.3*hit);
 rot('near_upper',1.8*hit);
 rot('neck',-1.4*lift+hit);rot('head',-2*lift-2*hit);
 rot('lock',3.4*lift+hit);
 rot('far_upper',18*lift+9*hit);rot('far_elbow',20*lift-4*hit);
 rot('far_hand',-12*lift+19*curl);
 for(const [n,v] of Object.entries({hair1:2,hair2:2,hair3:2,cape:2,tail1:2,tail2:3,tail3:2,tail4:1,left_panel:1,right_panel:1}))
  rot(n,v*follow);
 sk.updateWorldTransform(S.Physics.update);
 const b=bone('far_hand'),point=(x,y)=>[344+(b.worldX+x*b.a-y*b.b)/2,(1572-b.worldY-x*b.c+y*b.d)/2];
 return {b,point,curl};
}
// Interpolate matching contours in wrist coordinates. The four fingers
// fold toward the palm, then the thumb crosses the tucked fingertips.
function hand(u){
 const skin='#ffdbd1',shade='#e8aaa4',line='#bb7978';
 function shape(open,closed,color,k=u){
  const nums=closed.match(/-?[\d.]+/g).map(Number);let i=0;
  const d=open.replace(/-?[\d.]+/g,n=>mix(+n,nums[i++],k));assert.equal(i,nums.length);
  g.fillStyle=color;g.fill(new Path2D(d));
 }
 shape('M-10 -10 L26 -42 Q43 -59 72 -49 L92 -37 L81 -6 Q53 -9 26 -6 L-10 21 Z',
       'M-10 -10 L22 -40 Q37 -58 67 -53 L84 -24 L61 13 Q42 15 24 6 L-10 21 Z',shade);
 shape('M-7 -12 L27 -43 Q42 -58 72 -49 L92 -37 L77 -9 Q55 -13 24 -9 L-3 12 Z',
       'M-7 -12 L22 -40 Q38 -56 67 -52 L80 -25 L59 8 Q41 11 24 2 L-3 12 Z',skin);
 for(let i=3;i>=0;i--){
  const f=clamp(u*1.12+i*.04-.10),x=mix(75,[76,79,76,68][i],f);
  const y=mix(-33+i*6,-44+i*15,f),len=[47,58,49,37][i];
  g.save();g.translate(x,y);g.rotate(-.34*Math.sin(f*Math.PI));
  const open='M-13 -4 Q12 -3 '+(len-9)+' -26 Q'+(len+4)+' -33 '+len+' -24 Q26 0 1 8 L-13 8 Z';
  const closed='M-19 -9 Q13 -14 12 -3 Q14 8 4 9 Q-17 13 -24 6 L-23 -3 Z';
  shape(open,closed,shade,f);
  g.translate(-.6,-1.8);shape(open,closed,i===3?'#f7c9bf':skin,f);g.restore();
 }
 const thumb=clamp((u-.14)/.86);
 shape('M20 -32 Q33 -56 51 -54 Q73 -56 94 -61 Q99 -50 73 -44 L50 -37 Q38 -29 28 -24 Z',
       'M20 -32 Q33 -55 53 -54 Q72 -49 76 -14 Q74 -3 61 -12 L48 -30 Q40 -23 28 -18 Z',shade,thumb);
 shape('M20 -32 Q33 -56 51 -54 Q73 -56 94 -61 Q95 -51 71 -46 L48 -40 Q38 -29 28 -24 Z',
       'M20 -32 Q33 -55 53 -54 Q71 -49 75 -16 Q72 -7 63 -15 L48 -33 Q40 -23 28 -18 Z',skin,thumb);
 g.globalAlpha*=u;g.fillStyle=line;g.fill(new Path2D('M47 -33 Q55 -23 60 -15 Q53 -20 47 -33'));
}
function glow(x,y,r,alpha){
 const grad=g.createRadialGradient(x,y,0,x,y,r);
 grad.addColorStop(0,'rgba(255,241,178,'+alpha+')');grad.addColorStop(.36,'rgba(255,189,82,'+alpha*.44+')');grad.addColorStop(1,'#ffc46600');
 g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);
}
function spark(x,y,r,col){
 g.beginPath();for(let i=0;i<8;i++){const a=i*tau/8,d=i%2?r*.21:r;g.lineTo(x+.75*d*Math.cos(a),y+d*Math.sin(a))}
 g.closePath();g.fillStyle=col;g.fill();
}
function debris(x,y,age,back){
 if(age<0)return;
 for(let i=0;i<(back?38:78);i++){
  const h=(Math.sin(i*171.71+3)*1734.3%1+1)%1,j=(i*.61803)%1;
  const u=clamp((age-(back?h*.13:0))/(back?.32+.16*j:.24+h*.39));
  if(!u||u===1)continue;
  const ang=i*2.39996+.24*Math.sin(i*7)+(back?u*1.1:.13*u);
  const d=back?(1-u)**1.6*(45+55*h)+8:(1-(1-u)**3)*(40+82*j);
  g.save();g.translate(x+d*Math.cos(ang),y+d*Math.sin(ang)*.87+(back?0:26*u*u));
  g.globalAlpha=back?Math.sin(Math.PI*u):1-ease((u-.22)/.78);
  const col=['#fff8ce','#ffc774','#e2ccff','#ffe5a9'][i%4];
  if(i%5===0){glow(0,0,10,.38);spark(0,0,2+5*h,col)}
  else if(i%3===0){
   g.rotate(ang+u*(i%2?4:-4));g.strokeStyle=col;g.lineWidth=1.2+h;
   g.beginPath();g.arc(0,22,22,-1.9,-1.9+(back?.25:.58)*(1-u*.75));g.stroke();
  }else{
   g.rotate(ang+u*2);g.fillStyle=col;g.beginPath();g.moveTo(-1,-1.3);g.lineTo(3+h*8,0);g.lineTo(-2,1);g.fill();
  }
  g.restore();
 }
}
const frames=process.argv.includes('--cycle')?Array.from({length:525},(_,i)=>150+2*i):process.argv.slice(2).map(Number);
const foot=()=>['near_foot','far_foot'].flatMap(n=>[bone(n).worldX,bone(n).worldY]);
pose(8,-1);const fixed=foot();
for(const i of frames.length?frames:Array.from({length:150},(_,i)=>i)){
 const t=8+i/50,a=(i%150-40)/50;
 const [px,py]=pose(t-.09,a-.09).point(60,-38);
 const {b,point,curl}=pose(t,a),[wx,wy]=point(0,0),[hx,hy]=point(57,-23);
 assert.deepEqual(foot(),fixed);
 const grab=curve(a,.04,0,.20,.48,.34,1,.63,1,1.04,0);
 const x=mix(px,hx,grab),y=mix(py+1120/480*(-34+1.35*Math.sin(t*tau/4)),hy,grab);
 const size=curve(a,.08,1,.19,1.06,.30,.56,.34,.25,.36,0,.68,0,.80,.23,1.06,1.06,1.24,1);
 const slot=sk.findSlot('far_hand'),replace=Number(curl>.035);
 slot.color.a=1-replace;
 if(process.env.GPT_FRAME_DIR)g.clearRect(0,0,c.width,c.height);else{g.fillStyle='#343d42';g.fillRect(0,0,640,816);}
 if(!process.env.GPT_FRAME_DIR){g.fillStyle='#252c31';g.beginPath();g.ellipse(316,784,107,10,0,0,tau);g.fill();}
 // Fill newly exposed seams behind the original cut pieces.
 {
  const xy=n=>[344+bone(n).worldX/2,786-bone(n).worldY/2];
  const [ex,ey]=xy('far_elbow'),[sx,sy]=xy('far_upper');
  g.strokeStyle='#42344b';g.lineWidth=34;g.lineCap='round';g.beginPath();
  g.moveTo(sx+6,sy+21);g.lineTo(ex,ey-4);g.lineTo(mix(ex,wx,.65),mix(ey,wy,.65));g.stroke();
  g.beginPath();g.arc(ex-1,ey+2,20,0,tau);g.fillStyle='#42344b';g.fill();
 }
 g.drawImage(raster(),20,0);
 if(replace){g.save();g.transform(b.a/2,-b.c/2,-b.b/2,b.d/2,wx,wy);g.globalAlpha=replace;hand(curl);g.restore()}
 if(size>0){
  const r=84*size,loss=a>.36?.4*(1-ease((a-.76)/.29)):0;
  g.drawImage(orb(t,8,2,loss),x-r,y-r,2*r,2*r);
  if(curl>.45){
   g.save();g.transform(b.a/2,-b.c/2,-b.b/2,b.d/2,wx,wy);
   g.globalAlpha=ease((curl-.45)/.54);hand(curl);g.restore();
  }
 }
 const flash=curve(a,.25,0,.34,.38,.36,1,.40,.44,.52,0);
 const origin=pose(t-a+.36,.36).point(57,-23);
 debris(...origin,a-.34,false);debris(x,y,a-.65,true);
 if(flash){glow(hx,hy,116,flash);g.save();g.globalAlpha=flash;spark(hx,hy,47*flash,'#ffdc85');spark(hx,hy,34*flash,'#fffde6');g.restore()}
 fs.writeFileSync((process.env.GPT_FRAME_DIR||tmp)+i+'.png',c.toBuffer('image/png'));
}
