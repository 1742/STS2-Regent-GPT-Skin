import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
import {wing} from './wings-v032.mjs';
import {orb} from '../vfx/orrery-orb.mjs';
const {createCanvas:C,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const root='assets/character/rig/',base=root+'v021/export/regent-study',rep=root+'v027/export/regent-study',tmp='.godot/v032-awaken/';
fs.mkdirSync(tmp,{recursive:true});
// Use the repaired bodice and exposed side hair from the same illustration.
const json=JSON.parse(fs.readFileSync(base+'.json'));
const repair=JSON.parse(fs.readFileSync(rep+'.json'));
assert.deepEqual(json.animations.idle_loop,repair.animations.idle_loop);
for(const [name,before] of [['under_hair','tail'],['side_lock','bodice'],['fold','left_panel'],['tail_root','lining']]){
 json.slots.splice(json.slots.findIndex(s=>s.name===before),0,repair.slots.find(s=>s.name===name));
 json.skins[0].attachments[name]=repair.skins[0].attachments[name];
}
json.skins[0].attachments.hair=repair.skins[0].attachments.hair;
const atlas=new S.TextureAtlas(fs.readFileSync(rep+'.atlas','utf8'));
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(json);
const sk=new S.Skeleton(data),idle=data.findAnimation('idle_loop'),bone=n=>sk.findBone(n);
async function texture(path){
 const c=C(2048,2110),g=c.getContext('2d');g.drawImage(await loadImage(path),0,0);
 const fill=(color,d)=>{g.fillStyle=color;g.fill(new Path2D(d))};
 const repaired=await loadImage(rep+'.png');
 for(const [x,y,w,h] of [[155,890,258,450],[1105,5,562,695],[683,5,270,300],[1677,5,329,577],[100,1577,284,514],[1000,1580,224,346],[400,1580,340,330],[760,1580,190,196],[1904,890,129,103],[1789,890,105,121],[119,1463,154,89]]){
  g.clearRect(x,y,w,h);g.drawImage(repaired,x,y,w,h,x,y,w,h);
 }
 g.clearRect(5,116,96,168);
 g.clearRect(423,1051,25,60);
 g.save();g.translate(1509,890);g.clearRect(0,0,109,159);
 fill('#372a40','M2 13 Q23 0 49 19 L107 142 Q84 161 55 155 Z');g.restore();
 g.save();g.translate(155,890);g.globalCompositeOperation='destination-out';
 fill('#fff','M215 302 L258 302 L258 350 L232 350 Z');g.restore();
 g.save();g.translate(873,890);g.clearRect(0,0,92,228);
 fill('#392c41','M20 40 Q29 4 64 12 Q91 16 85 54 L55 202 Q26 225 1 195 Z');
 fill('#302539','M85 47 L55 202 L27 211 Q54 145 85 47');g.restore();
 g.save();g.translate(975,890);g.clearRect(0,0,115,205);
 fill('#403047','M44 22 Q61 -4 91 12 Q109 23 99 58 L57 202 L2 186 Z');
 fill('#35283e','M97 53 L57 202 L31 194 Q73 125 97 53');g.restore();
 g.save();g.translate(5,1463);g.clearRect(0,0,104,97);
 fill('#fae9de','M20 6 Q60 3 103 28 L83 90 Q44 69 1 67 Z');
 fill('#d4bfd0','M20 6 L30 8 L15 65 L1 67 Z');
 g.beginPath();g.ellipse(42,77,43,8,.27,0,2*Math.PI);g.fillStyle='#a28ca8';g.fill();g.restore();
 return c;
}
const {raster}=await renderer(base,sk,C,texture,.5,true,[1580,1780,790,1620]);
const W=1280,H=960,c=C(W,H),g=c.getContext('2d'),wc=C(W,H),wg=wc.getContext('2d');
const palm=await loadImage(root+'v021/parts/far_hand.png');
const tau=2*Math.PI,clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,u)=>a+(b-a)*u;
function ease(x){x=clamp(x);return x*x*(3-2*x)}
function curve(t,...k){
 for(let i=2;i<k.length;i+=2)if(t<k[i])return mix(k[i-1],k[i+1],ease((t-k[i-2])/(k[i]-k[i-2])));
 return k.at(-1);
}
const xy=n=>[640+bone(n).worldX/2,880-bone(n).worldY/2];
function pose(t,a){
 sk.setToSetupPose();idle.apply(sk,-1,t,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 const fold=curve(a,0,0,.24,1,.52,0);
 const open=curve(a,.21,0,.66,1,.84,.97,1.03,.94,1.61,0);
 const arch=curve(a,.23,0,.64,1,.78,.93,1.12,.47,1.59,0);
 const wind=curve(a,.26,0,.75,1,1.04,.54,1.46,-.17,1.83,0);
 const tip=curve(a,.37,0,.84,1,1.17,.48,1.59,-.16,1.95,0);
 const gaze=curve(a,.06,0,.25,-1,.64,1,.77,.91,1.04,.18,1.52,0);
 const angles={spine:2.6*arch-2*fold,chest:3.2*arch-3*fold,neck:3*gaze,head:7*gaze,
  lock:-10*gaze-2*wind,cape:3*wind,near_upper:12*fold-41*open,near_elbow:9*fold-10*open,
  far_upper:-10*fold+39*open,far_elbow:7*fold-89*open,far_hand:5*fold+26*open,
  hair1:-4*arch-3*wind,hair2:-6*wind,hair3:-6*tip,hair4:-3*tip,curl:-3*wind,
  tail1:-6*wind,tail2:-6*wind,tail3:-5*tip,tail4:-4*tip,
  left_panel:-2.4*wind,left_tip:-2*tip,right_panel:2*wind,right_tip:2*tip,fringe:-2*wind,upper_skirt:-.6*wind};
 for(const [n,d] of Object.entries(angles))bone(n).rotation+=d;
 bone('chest').y+=6*arch-5*fold;
 if(a>=.12&&a<1.14)sk.setAttachment('lids',a<.17?'half':a<.73?'closed':a<.78?'half':null);
 sk.updateWorldTransform(S.Physics.update);
 const b=bone('far_hand'),[x,y]=xy('far_hand');
 return {open,x:x+30*b.a+19*b.b,y:y-30*b.c-19*b.d+1120/480*(-34+1.35*Math.sin(t*tau/4))};
}
const frames=process.argv.includes('--cycle')?Array.from({length:500},(_,i)=>200+2*i):process.argv.slice(2).map(Number);
pose(8,-1);const feet=()=>[...xy('near_foot'),...xy('far_foot')],fixed=feet();
for(const i of frames.length?frames:Array.from({length:200},(_,i)=>i)){
 const t=8+i/50,a=(i%200-40)/50,lag=pose(t-.09,a-.09),{open}=pose(t,a);
 assert.deepEqual(feet(),fixed);
 const arm=curve(a,.23,0,.64,1,.85,.97,1.06,.95,1.57,0);
 const fan=curve(a,.31,0,.72,1,.91,.98,1.02,.97,1.49,0);
 const alpha=curve(a,.21,0,.37,1,1.27,1,1.57,0);
 const settle=curve(a,.28,0,.54,-.42,.76,.33,1.03,0,1.46,.45,1.64,0);
 const detach=curve(a,.08,0,.38,1,1.20,1,1.68,0);
 const [cx,cy]=xy('chest'),x=mix(lag.x,cx+121,detach)+24*Math.sin(Math.PI*detach),y=mix(lag.y,cy-117-78*open,detach);
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#343d42';g.fillRect(0,0,W,H);g.translate(44,0);
 g.fillStyle='#252c31';g.beginPath();g.ellipse(612,878,107,10,0,0,tau);g.fill();
 if(alpha>0){
  wg.clearRect(0,0,W,H);
  const delay=curve(a,.22,0,.48,.09,.71,0,1.05,0,1.32,-.07,1.54,0);
  wing(wg,cx+3,cy+14,1,clamp(arm-delay),clamp(fan-delay),settle,1,fan);
  wing(wg,cx-30,cy+12,-1,arm,fan,settle,1,fan);
  g.save();g.globalAlpha=alpha;g.drawImage(wc,0,0);g.restore();
 }
 const replace=open>.16;
 sk.findSlot('near_hand').color.a=replace?0:1;
 g.drawImage(raster(),245,70);
 if(replace){
  const [wx,wy]=xy('near_hand'),[ex,ey]=xy('near_elbow'),angle=Math.atan2(wy-ey,wx-ex);
  g.save();g.translate(wx,wy);g.rotate(angle);g.translate(11,0);g.rotate(mix(-.42,.16,open));g.scale(.46,-.46);
  g.drawImage(palm,-14,-63);g.restore();
 }
 const r=84*(1+.08*fan);g.drawImage(orb(t,8,2),x-r,y-r,2*r,2*r);
 fs.writeFileSync(tmp+i+'.png',c.toBuffer('image/png'));
}
