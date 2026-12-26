import {actionRig,rigBase} from '../rig/paths.mjs';
import {fitSleeve} from './regalia-sleeve.mjs';
import {sampleWing} from './wing-socket.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
import {orb} from '../vfx/orrery-orb.mjs';
import {paintGuardHand} from './guard-hand-v030.mjs';
const {createCanvas:C,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const refined=process.argv.includes('--v030');
const alternate=process.argv.includes('--v044');
const base=rigBase(actionRig(alternate));
const tmp=alternate?'.godot/v044-guard/':refined?'.godot/v030-guard/':'.godot/v029-guard/';
fs.mkdirSync(tmp,{recursive:true});
const atlas=new S.TextureAtlas(fs.readFileSync(base+'.atlas','utf8'));
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(JSON.parse(fs.readFileSync(base+'.json')));
const sk=new S.Skeleton(data),idle=data.findAnimation('idle_loop'),bone=n=>sk.findBone(n);
// Only edit the working texture. The idle atlas retains its original pixels.
async function cleanAtlas(path){
 const im=await loadImage(path),tex=C(im.width,im.height),ctx=tex.getContext('2d');
 ctx.drawImage(im,0,0);
 if(alternate){fitSleeve(ctx,base,Path2D);return tex;}
 ctx.save();ctx.translate(155,890);ctx.globalCompositeOperation='destination-out';
 ctx.fill(new Path2D('M215 302 L258 302 L258 350 L232 350 Z'));ctx.restore();
 // Restore the sleeve fabric exposed by elbow flexion.
 ctx.save();ctx.globalCompositeOperation='source-atop';ctx.fillStyle='#44354c';
 ctx.fillRect(1509,1002,109,47);ctx.restore();
 ctx.save();ctx.translate(1789,890);ctx.fillStyle='#f7e7df';
 ctx.fill(new Path2D('M16 35 Q26 17 53 11 L46 41 L18 53 Z'));ctx.restore();
 return tex;
}
const detail=process.argv.includes('--detail'),zoom=detail?4:1;
const {raster}=await renderer(base,sk,C,cleanAtlas,.5*zoom,true,[1240,1632,648,1572]);
const c=C(736*zoom,816*zoom),g=c.getContext('2d'),tau=Math.PI*2;
g.scale(zoom,zoom);
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,u)=>a+(b-a)*u;
function ease(x){x=clamp(x);return x*x*(3-2*x)}
function curve(t,...keys){
 for(let i=2;i<keys.length;i+=2)if(t<keys[i])return mix(keys[i-1],keys[i+1],ease((t-keys[i-2])/(keys[i]-keys[i-2])));
 return keys.at(-1);
}
function pose(t,a){
 sk.setToSetupPose();idle.apply(sk,-1,t,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 // Brace with the forearm extended. The wrist turns before the rings lock.
 const reach=curve(a,0,0,.10,-.12,.36,1,.45,.96,.64,.96,1.10,-.035,1.34,0);
 const turn=curve(a,.06,0,.32,1,.65,1,1.09,0);
 const follow=curve(a,.08,0,.33,-1,.55,.58,.75,.39,1.05,1,1.38,0);
 const rot=(n,v)=>bone(n).rotation+=v;
 rot('spine',-1.6*reach);rot('chest',-.9*reach);
 rot('neck',1.4*reach);rot('head',2.1*reach);rot('lock',-3.5*reach);
 rot('near_upper',2*reach);rot('far_upper',30*reach);
 rot('far_elbow',-32*reach+9*turn);
 for(const [n,v] of Object.entries({hair1:1,hair2:2,hair3:2,cape:1,tail1:2,tail2:2,tail3:1.5,tail4:1,left_panel:1,right_panel:1}))
  rot(n,v*follow);
 sk.updateWorldTransform(S.Physics.update);
 const b=bone('far_hand'),point=(x,y)=>[344+(b.worldX+x*b.a-y*b.b)/2,(1572-b.worldY-x*b.c+y*b.d)/2];
 return {b,point,turn};
}
// Draw in wrist space. Fingers fan apart during the turn, then straighten.
// The thumb stays on the near side and the wrist remains seated in the cuff.
function hand(u){
 const skin='#ffdbd1',shade='#e9ada8';
 function shape(from,to,color){
  const nums=to.match(/-?[\d.]+/g).map(Number);let i=0;
  const d=from.replace(/-?[\d.]+/g,n=>mix(+n,nums[i++],u));assert.equal(i,nums.length);
  g.fillStyle=color;g.fill(new Path2D(d));
 }
 g.save();
 g.rotate(-1.36*u);
 g.scale(1,1-.29*u);
 g.translate(0,18*u);
 shape('M-11 -12 L30 -47 Q44 -58 72 -43 L89 -26 L73 -6 Q48 -8 25 -6 L-9 21 Z',
       'M-11 -23 L30 -34 Q45 -39 68 -38 L75 12 L48 16 Q20 11 6 1 L-10 1 Z',shade);
 shape('M-7 -13 L30 -47 Q44 -58 72 -43 L87 -27 L73 -9 Q48 -12 25 -9 L-4 12 Z',
       'M-7 -22 L30 -34 Q45 -39 68 -38 L75 10 L48 12 Q20 9 6 -2 L-8 -2 Z',skin);
 for(let i=3;i>=0;i--){
  const x=mix(72,63,u),y=mix(-34+6*i,-31+13*i,u);
  const len=mix([52,62,51,39][i],[62,68,59,44][i],u);
  const dy=mix(-24+i*1.5,[-10,-2,4,8][i],u)+(i-1.5)*7*Math.sin(Math.PI*u);
  g.save();g.translate(x,y);
  const finger=(color,offset)=>{
   g.beginPath();g.moveTo(-9,-7);g.quadraticCurveTo(len*.46,-5+dy*.45,len-7,dy-5);
   g.quadraticCurveTo(len+3,dy-6,len,dy+1);
   g.quadraticCurveTo(len*.62,dy*.66+7,3,8+offset);
   g.lineTo(-9,8+offset);g.fillStyle=color;g.fill();
  };
  finger(shade,0);g.translate(-.5,-1);finger(skin,-.5);g.restore();
 }
 shape('M18 -32 Q32 -55 51 -54 Q74 -55 94 -61 Q97 -50 72 -44 L51 -38 Q36 -29 24 -23 Z',
       'M10 -21 Q26 -43 40 -51 Q51 -58 69 -62 Q77 -55 57 -43 L48 -31 Q39 -22 20 -16 Z',shade);
 shape('M18 -32 Q32 -55 51 -54 Q74 -55 94 -61 Q94 -51 71 -46 L48 -40 Q36 -30 24 -23 Z',
       'M10 -21 Q26 -43 40 -51 Q51 -58 69 -62 Q73 -55 55 -45 L45 -33 Q37 -24 20 -19 Z',skin);
 g.restore();
 g.save();g.globalAlpha=ease(u);
 g.fillStyle=shade;g.fill(new Path2D('M-10 13 Q-10 -4 1 -21 L18 -16 Q18 5 -5 17 Z'));
 g.fillStyle=skin;g.fill(new Path2D('M-8 10 Q-8 -4 2 -23 L17 -18 Q17 2 0 12 Z'));
 g.restore();
}
const frames=detail?[62]:process.argv.includes('--cycle')?Array.from({length:525},(_,i)=>150+2*i):process.argv.slice(2).filter(n=>n!=='--v030'&&n!=='--v044').map(Number);
const feet=()=>['near_foot','far_foot'].flatMap(n=>[bone(n).worldX,bone(n).worldY]);
pose(8,-1);const fixed=feet();
for(const i of frames.length?frames:Array.from({length:150},(_,i)=>i)){
 const t=8+i/50,a=(i%150-40)/50;
 const [px,py]=pose(t-.09,a-.09).point(60,-38);
 const {b,point,turn}=pose(t,a),[wx,wy]=point(0,0);
 assert.deepEqual(feet(),fixed);
 if(sampleWing(i,bone))continue;
 const forward=curve(a,.015,0,.30,1,.72,1,1.16,0);
 const arc=Math.sin(Math.PI*forward);
 const x=mix(px,wx+91,forward)+19*arc;
 const y=mix(py+1120/480*(-34+1.35*Math.sin(t*tau/4)),wy-32,forward)-18*arc;
 const size=curve(a,.08,1,.39,1.78,.48,1.72,.69,1.72,1.15,1);
 const alignment=Array.from({length:8},(_,k)=>{
  const lag=[0,3,6,2,5,7,1,4][k]*.012;
  return curve(a,.09+lag,0,.31+lag,1,.65+lag,1,1.05+lag,0);
 });
 const hold=curve(a,.14,0,.38,1,.66,1,1.14,0);
 const clock=mix(t,t-a+.40,hold);
 if(i%150===62)assert(alignment.every(v=>v===1));
 const replace=turn>.015;
 sk.findSlot('far_hand').color.a=replace?0:1;
 if(process.env.GPT_FRAME_DIR)g.clearRect(0,0,c.width,c.height);else{g.fillStyle='#343d42';g.fillRect(0,0,c.width,c.height);}
 if(!process.env.GPT_FRAME_DIR){g.fillStyle='#252c31';g.beginPath();g.ellipse(316,784,107,10,0,0,tau);g.fill();}
 const xy=n=>[344+bone(n).worldX/2,786-bone(n).worldY/2];
 const [ex,ey]=xy('far_elbow'),[sx,sy]=xy('far_upper');
 g.strokeStyle=alternate?'#50436e':'#42344b';g.lineWidth=34;g.lineCap='round';g.beginPath();
 g.moveTo(sx+6,sy+21);g.lineTo(ex,ey-4);g.lineTo(mix(ex,wx,.65),mix(ey,wy,.65));g.stroke();
 g.beginPath();g.arc(ex-1,ey+2,20,0,tau);g.fillStyle=g.strokeStyle;g.fill();
 g.drawImage(raster(),20,0,620,816);
 const r=84*size;
 g.drawImage(orb(clock,8,2,0,alignment),x-r,y-r,2*r,2*r);
 if(replace){g.save();g.transform(b.a/2,-b.c/2,-b.b/2,b.d/2,wx,wy);
  if(refined)paintGuardHand(g,Path2D,turn);else hand(turn);
  g.restore()}
 fs.writeFileSync((process.env.GPT_FRAME_DIR||tmp)+(detail?'detail':i)+'.png',c.toBuffer('image/png'));
}
