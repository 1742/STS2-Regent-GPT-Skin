import {character,rigBase,motionDir} from '../rig/paths.mjs';
import {sampleWing} from './wing-socket.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {orb} from '../vfx/orrery-orb.mjs';
const alternateHigh=process.argv.includes('--v048');
const alternate=alternateHigh||process.argv.includes('--v047');
const [mode,...args]=process.argv.slice(2).filter(arg=>arg!=='--v047'&&arg!=='--v048');
const {S,C,loadImage,Path2D,renderer,base,sk,idle,bone,texture}=await import(alternate?'./tune-rig.mjs':'./open-arm-rig.mjs');
if(alternate)assert.equal(mode,alternateHigh?'high':'snap');
assert(['snap','wave','point','high'].includes(mode));
const high=mode==='high',snap=mode==='snap',point=high||mode==='point';
const version=alternateHigh?'v048':alternate?'v047':high?'v036':point?'v035':snap?'v033':'v034';
const tmp='.godot/'+version+'-'+mode+'/';
fs.mkdirSync(tmp,{recursive:true});
async function pointTexture(path){
 const atlas=await texture(path),ctx=atlas.getContext('2d');
 // The forward reach exposes the waist. Keep the full repaired bodice.
 const repaired=await loadImage(rigBase(motionDir(false,'death'))+'.png');
 ctx.drawImage(repaired,155,890,258,450,155,890,258,450);
 return atlas;
}
const {raster}=await renderer(base,sk,C,point&&!alternateHigh?pointTexture:texture,.5,true,[1240,1632,648,1572]);
const c=C(640,816),g=c.getContext('2d'),pi=Math.PI;
const hands=snap?await Promise.all(['pinch','release'].map(n=>loadImage(character+'shared/command/v007/parts/'+n+'.png'))):[];
const xy=n=>[344+bone(n).worldX/2,786-bone(n).worldY/2];
function curve(t,...k){
 for(let i=2;i<k.length;i+=2)if(t<k[i]){
  const u=Math.max(0,(t-k[i-2])/(k[i]-k[i-2]));
  return k[i-1]+(k[i+1]-k[i-1])*u*u*(3-2*u);
 }
 return k.at(-1);
}
function pose(t,a){
 sk.setToSetupPose();idle.apply(sk,-1,t,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 const lift=snap?curve(a,0,0,.34,1,.46,.98,.51,1.06,.61,1,1.04,0):curve(a,0,0,.23,1,.32,.9,.66,0);
 const follow=snap?curve(a,.05,0,.42,1,.63,.7,1.12,0):curve(a,.04,0,.28,1,.70,0);
 const upper=snap?curve(a,0,0,.26,-31,.42,-25,.52,-29,.62,-28,1.03,0):curve(a,0,0,.18,-10,.32,-36,.66,0);
 const elbow=snap?curve(a,.035,0,.35,-123,.46,-126,.51,-118,.62,-119,1.04,0):curve(a,.01,0,.21,-48,.32,-32,.64,0);
 const wrist=snap?-9*lift:curve(a,0,0,.18,28,.24,17,.33,-33,.42,-21,.68,0);
 for(const [n,d] of Object.entries({near_upper:upper,near_elbow:elbow,near_hand:wrist,
  chest:lift*.8,head:lift*(snap?4:1.4),neck:lift*.6,lock:-2*follow,cape:1.8*follow,
  hair1:follow,hair2:follow,tail2:-1.4*follow,tail3:-1.5*follow}))bone(n).rotation+=d;
 if(point){
  // Bend first, then send the elbow forward below the occupied palm.
  bone('near_upper').rotation+=curve(a,0,0,.15,9,.31,59,.42,57,.75,0)-upper;
  bone('near_elbow').rotation+=curve(a,.02,0,.17,69,.31,18,.42,19,.56,52,.74,0)-elbow;
  bone('near_hand').rotation-=wrist;
  const reach=curve(a,.06,0,.31,1,.42,.92,.76,0);
  bone('chest').rotation-=3*reach;
  bone('head').rotation-=2*reach;
  bone('far_upper').rotation+=12*reach;
  bone('far_elbow').rotation+=4*reach;
  bone('far_hand').rotation-=13*reach;
  if(high){
   const raise=curve(a,.04,0,.31,1,.42,.98,.74,0);
   bone('near_upper').rotation+=20*raise;
   bone('far_upper').rotation+=38*raise;
   bone('far_elbow').rotation+=4*raise;
   bone('far_hand').rotation-=42*raise;
  }
 }
 sk.updateWorldTransform(S.Physics.update);
 const b=bone('far_hand'),[x,y]=xy('far_hand');
 return [x+30*b.a+19*b.b,y-30*b.c-19*b.d+1120/480*(-34+1.35*Math.sin(t*pi/2))];
}
function shine(x,y,k,size){
 if(!k)return;
 g.save();g.translate(x,y);g.globalAlpha=k;g.scale(size,size);
 const grad=g.createRadialGradient(0,0,0,0,0,42);
 grad.addColorStop(0,'#fff7cd');grad.addColorStop(1,'#ffbd5400');
 g.fillStyle=grad;g.fillRect(-43,-43,86,86);
 g.fillStyle='#fffbe6';g.fill(new Path2D('M0 -28 L4 -4 L19 0 L4 4 L0 28 L-4 4 L-19 0 L-4 -4 Z'));g.restore();
}
function fingers(a){
 const [x,y]=xy('near_hand'),[ex,ey]=xy('near_elbow'),f=Math.atan2(y-ey,x-ex);
 const release=+(a>=.48),twist=curve(a,.19,0,.35,.17,.46,.21,.51,-.15,.62,-.06,.84,0);
 g.save();g.translate(x,y);g.rotate(f);g.translate(8,0);g.rotate(pi/2+twist);g.scale(-.224,.224);
 g.drawImage(hands[release],release?-54:-116,release?-284:-333);
 g.restore();
}
function pointHand(a){
 const [x,y]=xy('near_hand'),[ex,ey]=xy('near_elbow'),f=Math.atan2(y-ey,x-ex);
 const k=curve(a,.09,0,.28,1,.44,1,.65,0);
 const dir=f*(1-k)-.055*k;
 g.save();g.translate(x,y);g.rotate(f);g.translate(10,0);g.rotate(dir-f);
 const skin='#ffdbd1',shadow='#e4aaa6',light='#ffe4da';
 const fill=(color,d)=>{g.fillStyle=color;g.fill(new Path2D(d))};
 fill(shadow,'M-7 -7 L12 -9 L25 -11 L36 -6 L34 9 L25 15 L12 10 L-7 7 Z');
 fill(skin,'M-6 -8 L12 -10 Q22 -13 30 -10 L38 -6 L34 6 L24 12 L9 7 L-6 6 Z');
 // Uncurl the index separately so the wrist can settle before the fingertip.
 g.save();g.translate(27,-7);g.rotate(.45*(1-k));
 fill(skin,'M-5 -4 Q4 -5 12 -3 L34 -3 Q40 -2 37 1 L15 3 L0 4 Z');
 fill(light,'M0 -4 L12 -3 L34 -3 L31 -2 L5 -1 Z');
 fill(shadow,'M5 3 L33 1 L14 3.5 L6 4 Z');g.restore();
 fill(shadow,'M19 6 L26 -3 L37 -3 L40 4 L35 10 L30 11 L27 14 L22 12 Z');
 fill(skin,'M24 6 L28 -2 L36 -2 L39 3 L35 8 L32 7 L34 3 L31 2 L29 8 L26 12 L23 10 Z');
 fill(skin,'M10 -5 Q19 -11 23 -8 L34 0 Q35 4 31 4 L22 0 L16 5 Z');
 fill(shadow,'M15 6 L22 -1 L32 4 L23 2 Z');
 g.restore();
}
const period=snap?150:100,all=Array.from({length:period},(_,i)=>i);
const cycle=Array.from({length:(1200-period)/2},(_,i)=>period+i*2);
const frames=args[0]==='--cycle'?cycle:args.length?args.map(Number):all;
pose(8,-1);const feet=()=>[...xy('near_foot'),...xy('far_foot')],fixed=feet();
for(const i of frames){
 const t=8+i/50,a=(i%period-30)/50;
 // Follow the raised palm more closely during its faster vertical travel.
 const lag=high?.09-.08*curve(a,-.08,0,.07,1,.69,1,.87,0):.09;
 const [x,y]=pose(t-lag,a-lag);
 pose(t,a);assert.deepEqual(feet(),fixed);
 if(sampleWing(i,bone))continue;
 const swap=point?a>=.10&&a<.66:snap&&a>=.24&&a<.78;
 sk.findSlot('near_hand').color.a=swap?0:1;
 if(process.env.GPT_FRAME_DIR)g.clearRect(0,0,c.width,c.height);else{g.fillStyle='#343d42';g.fillRect(0,0,640,816);}
 if(!process.env.GPT_FRAME_DIR){g.fillStyle='#252c31';g.beginPath();g.ellipse(316,784,107,10,0,0,2*pi);g.fill();}
 // Lift the loose hem with the supporting forearm, keeping the cuff opening
 // at the wrist. This gives the horizontal index finger a clear silhouette.
 const liftCuff=alternateHigh?curve(a,.04,0,.31,1,.42,.98,.74,0):0;
 function drape(name,vertices){
  if(name!=='far_cuff'&&name!=='far_sleeve')return;
  const wrist=bone('far_hand');
  const elbow=bone('far_elbow');
  for(let k=0;k<vertices.length;k+=2){
   const dx=vertices[k]-wrist.worldX,dy=vertices[k+1]-wrist.worldY;
   const free=Math.min(1,Math.max(0,(Math.hypot(dx,dy)-55)/150));
   const end=name==='far_cuff'?1:Math.min(1,Math.hypot(vertices[k]-elbow.worldX,vertices[k+1]-elbow.worldY)/165);
   const angle=.48*liftCuff*free*free*(3-2*free)*end;
   vertices[k]=wrist.worldX+dx*Math.cos(angle)-dy*Math.sin(angle);
   vertices[k+1]=wrist.worldY+dx*Math.sin(angle)+dy*Math.cos(angle);
  }
 }
 g.drawImage(raster(false,liftCuff?drape:null),20,0);
 if(swap)(point?pointHand:fingers)(a);
 g.drawImage(orb(t,8,2),x-84,y-84,168,168);
 if(snap){
  // Leave the glint at the pinch point as the wrist recoils.
  if(a>=.48&&a<.60){
   pose(t-a+.46,.46);
   const [u,v]=xy('near_hand');
   shine(u+18,v-55,curve(a,.48,1,.52,.62,.60,0),.44);
  }
  shine(x,y,curve(a,.46,0,.50,1,.58,.42,.76,0),1.24);
 }
 fs.writeFileSync((process.env.GPT_FRAME_DIR||tmp)+i+'.png',c.toBuffer('image/png'));
}
