import {drawHand} from '../rig/crush-hand.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from '../rig/raster.mjs';
import {orb} from '../vfx/orrery-orb.mjs';
const {createCanvas:C,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const base='assets/character/astra/motions/attack/spine-v053-v055/export/regent-study';
const json=JSON.parse(fs.readFileSync(base+'.json'));
json.animations.idle_loop=JSON.parse(fs.readFileSync('assets/character/astra/rig/v041/export/regent-study.json')).animations.idle_loop;
const atlas=new S.TextureAtlas(fs.readFileSync(base+'.atlas','utf8'));
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(json);
const sk=new S.Skeleton(data),idle=data.findAnimation('idle_loop'),bone=n=>sk.findBone(n);
assert(['extend','high'].includes(process.argv[2]),'Expected extend or high');
const high=process.argv[2]==='high',sample=process.argv.includes('sample');
const dir='build/reach-live/'+(high?'high':'extend')+'/';
fs.mkdirSync(dir,{recursive:true});
const X=360,Y=925,W=800,H=960;
const {raster}=await renderer(base,sk,C,loadImage,.5,true,[W*2,H*2,X*2,Y*2]);
const c=C(W,H),g=c.getContext('2d'),tau=2*Math.PI;
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,u)=>a+(b-a)*u;
function ease(x){x=clamp(x);return x*x*(3-2*x)}
function curve(t,...keys){
 for(let i=2;i<keys.length;i+=2)if(t<keys[i])return mix(keys[i-1],keys[i+1],ease((t-keys[i-2])/(keys[i]-keys[i-2])));
 return keys.at(-1);
}
function pose(t,a){
 sk.setToSetupPose();idle.apply(sk,-1,t,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 const q=(...keys)=>curve(a,0,0,...keys);
 const lift=q(.045,-.025,.24,1,.282,1,.41,.55,.52,.51,.96,-.025,1.19,0);
 const body=q(.046,-.125,.218,1,.265,1,.435,.30,.88,-.08,1.10,0);
 const hit=q(.268,0,.393,1,.49,.92,.85,0);
 const wind=(lag=0)=>curve(a-lag,0,0,.08,-.2,.24,1,.39,-.7,.74,.23,1.12,0);
 const curl=q(.24,0,.30,.45,.36,1,.58,1,.78,.36,.97,0);
 const hip=(high?-34:39)*body+34*hit;
 bone('hip').x+=hip;bone('hip').y+=(high?5:-13)*body-10*hit;
 bone('skirt').x-=.75*hip;
 const waist=(high?1:-1)*body-hit,back=(high?4:-4)*body-4*hit;
 const chest=(high?8:-6)*body-6*hit,head=(high?1:-4)*body-8*hit;
 const upper=(high?114:74)*lift+19*hit;
 const fore=(high?24:7)*lift-42*hit;
 const palm=(high?4:-7)*lift+12*curl-22*hit;
 const near=(high?-40:-30)*body-22*hit;
 const rot={hip:waist,spine:back-waist,chest:chest-back,neck:(head-chest)*.5,head:(head-chest)*.5,
 far_upper:upper-chest,far_elbow:fore-upper,far_hand:palm-fore,near_upper:near-chest,near_elbow:(high?16:8)*body+5*hit,near_hand:4*wind(.03),
 lock:-.8*head+3*wind(),hair1:-.72*head+4*wind(),hair2:3*wind(.04),hair3:3*wind(.06),hair4:3*wind(.09),
 cape:5*wind(),far_drape:-.28*fore+4*wind(.04),near_drape:-.22*near+3*wind(.04),
 tail1:3*wind(),tail2:4*wind(.06),tail3:4*wind(.09),tail4:4*wind(.13),skirt:-waist,upper_skirt:-waist,hem:2*wind(.08),left_panel:-waist+wind(),right_panel:-waist+wind()};
 for(const [n,v] of Object.entries(rot))bone(n).rotation+=v;
 if(a>=.045&&a<.91)for(const [n,k] of Object.entries(json.animations.v053.slots)){
  if(n!=='far_hand')sk.setAttachment(n,k.attachment[1].name);
 }
 if(curl>.04)sk.setAttachment('far_hand','grip'+Math.max(1,Math.round(8*curl)));
 sk.updateWorldTransform(S.Physics.update);
 const b=bone('far_hand'),point=(x,y)=>[X+(b.worldX+x*b.a-y*b.b)/2,Y-(b.worldY+x*b.c-y*b.d)/2];
 return {b,point,curl};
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

const positions=[];
const feet=()=>['near_foot','far_foot'].flatMap(n=>[bone(n).worldX,bone(n).worldY]);
pose(8,-1);const fixed=feet();
// 0..15 lift, 16..24 close, 25..74 follow through. 75..146 breathing hold.
for(let i=0;i<147;i++){
 if(sample&&![0,8,15,24,29,42].includes(i))continue;
 const phase=(i-75)*tau/72;
 const a=i>=75?.24:i<=15?.24*i/15:i<=24?.24+.12*(i-15)/9:.36+(i-24)/50;
 const t=i>=75?9.04+.65*Math.sin(phase):8.8+a; const {b,point,curl}=pose(t,a),[wx,wy]=point(0,0),[hx,hy]=point(57,-23);
 assert.deepEqual(feet(),fixed);

 g.clearRect(0,0,W,H);g.drawImage(raster(),0,0);
 const grab=curve(a,0,0,.24,0,.30,.62,.36,1,.6,1,1.06,0);
 const [ax,ay]=point(60,-38),liftPad=curve(a,0,0,.24,1,.36,0);
 const x=mix(ax,hx,grab),y=mix(ay-79-9*liftPad+3*Math.sin(t*tau/4),hy-5,grab);
 const size=curve(a,0,1,.24,1,.26,.96,.32,.48,.38,0,.68,0,.84,.38,1.06,1.04,1.24,1);
 positions.push([x,y]);if((sample||i>15&&i<75)&&size>0){
  const r=84*size;
  g.drawImage(orb(t,8,2),x-r,y-r,2*r,2*r);if(curl>.04){g.save();g.transform(b.a/2,-b.c/2,-b.b/2,b.d/2,wx,wy);drawHand(g,Path2D,curl);g.restore()}

 }
 // Broken arcs leave the silhouette of the closed hand unobstructed.
 if(a>=.34&&a<.64){
  const u=(a-.34)/.30;
  for(let j=0;j<8;j++){
   const angle=j*tau/8+.22,dist=26+(1-(1-u)**3)*(43+j%3*13);
   g.save();g.translate(hx+dist*Math.cos(angle),hy+dist*Math.sin(angle)+17*u*u);
   g.globalAlpha=1-u*u;g.rotate(angle+u*(j%2?2:-2));
   g.strokeStyle=j%2?'#fff5c4':'#ffc459';g.lineWidth=3.6*(1-u);
   g.beginPath();g.arc(-28,0,28,-.42,.42);g.stroke();
   if(j%2) spark(5,7,8*(1-u),'#fffada');g.restore();
  }
  glow(hx+12,hy-13,44,.42*(1-u)**4);
  spark(hx+12,hy-13,20*(1-u)**5,'#fff6bf');
 }
 fs.writeFileSync(dir+(sample?'key':'')+i+'.png',c.toBuffer('image/png'));
}


if(!sample)fs.writeFileSync(dir+'anchors.txt',positions.map(p=>p.join(' ')).join('\n'));
