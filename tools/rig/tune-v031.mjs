import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
import {orb} from '../vfx/orrery-orb.mjs';
const {createCanvas:C,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const root='assets/character/rig/',base=root+'v021/export/regent-study',rep=root+'v027/export/regent-study',tmp='.godot/v031-tune/';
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
 for(const [x,y,w,h] of [[155,890,258,450],[1105,5,562,695],[683,5,270,300],[1677,5,329,577],[100,1577,284,514],[1000,1580,224,346],[400,1580,340,330],[760,1580,190,196]]){
  g.clearRect(x,y,w,h);g.drawImage(repaired,x,y,w,h,x,y,w,h);
 }
 g.clearRect(5,116,96,168);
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
const {raster}=await renderer(base,sk,C,texture,.5,true,[1240,1632,648,1572]);
const c=C(640,816),g=c.getContext('2d'),pi=Math.PI,deg=180/pi;
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,u)=>a+(b-a)*u;
function ease(x){x=clamp(x);return x*x*(3-2*x)}
function curve(t,...k){
 for(let i=2;i<k.length;i+=2)if(t<k[i])return mix(k[i-1],k[i+1],ease((t-k[i-2])/(k[i]-k[i-2])));
 return k.at(-1);
}
const xy=n=>[344+bone(n).worldX/2,786-bone(n).worldY/2];
function pose(t,a){
 sk.setToSetupPose();idle.apply(sk,-1,t,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 const lean=curve(a,0,0,.36,1,.57,.9,1.13,0),sway=curve(a,.04,0,.32,-1,.68,.65,1.04,-.24,1.36,0);
 const rot=(n,d)=>bone(n).rotation+=d;
 rot('spine',-1.1*lean);rot('chest',-1.4*lean);rot('neck',-1*lean);rot('head',-3*lean);rot('lock',4*lean);
 rot('far_upper',-5*lean);rot('far_elbow',8*lean);rot('far_hand',-1*lean);
 for(const [n,v] of Object.entries({hair1:1,hair2:2,hair3:2,cape:1,tail1:2,tail2:2,tail3:1.5,tail4:1}))rot(n,v*sway);
 sk.updateWorldTransform(S.Physics.update);
 const b=bone('far_hand'),[x,y]=xy('far_hand');
 return [x+30*b.a+19*b.b,y-30*b.c-19*b.d+1120/480*(-34+1.35*Math.sin(t*pi/2))];
}
// Solve shoulder and elbow for the moving star. Interpolate joint angles
// on approach and release, preserving both lengths and the idle wrist.
function reach(a,x,y){
 const [sx,sy]=xy('near_upper'),[ex,ey]=xy('near_elbow'),[wx,wy]=xy('near_hand');
 const l=Math.hypot(ex-sx,ey-sy),m=Math.hypot(wx-ex,wy-ey);
 const lift=curve(a,0,0,.39,1,.63,1,1.02,0);
 const bend=curve(a,0,0,.35,1,.68,1,1.12,0);
 const sweep=curve(a,.42,0,.65,1);
 const angle=mix(-.47,-.73,sweep);
 const tx=x-4-24*sweep,ty=y+2-39*sweep;
 const dx=tx-46*Math.cos(angle)-sx,dy=ty-46*Math.sin(angle)-sy;
 const d=Math.hypot(dx,dy),cos=(l*l+d*d-(m+13)**2)/(2*l*d);
 const shoulder=Math.atan2(dy,dx)+Math.acos(Math.max(-1,Math.min(1,cos)));
 const fore=Math.atan2(dy-l*Math.sin(shoulder),dx-l*Math.cos(shoulder));
 const upperDelta=Math.atan2(ey-sy,ex-sx)-shoulder;
 const elbowDelta=Math.atan2(wy-ey,wx-ex)-fore-upperDelta;
 bone('near_upper').rotation+=deg*upperDelta*lift;
 bone('near_elbow').rotation+=deg*elbowDelta*bend+curve(a,.64,0,.79,22,1.03,0);
 sk.updateWorldTransform(S.Physics.update);
 const [u,v]=xy('near_hand'),[p,q]=xy('near_elbow');
 const forearm=Math.atan2(v-q,u-p),wrist=forearm-.24;
 const dir=mix(wrist,angle,curve(a,.06,0,.37,1,.66,1,1.07,0));
 const spread=curve(a,.06,0,.33,1,.66,1,1.06,0);
 if(a>=.39&&a<=.42)assert(Math.hypot(u+13*Math.cos(forearm)+46*Math.cos(dir)-tx,v+13*Math.sin(forearm)+46*Math.sin(dir)-ty)<2);
 return {u,v,dir,spread,forearm};
}
function hand(u,v,dir,k,forearm){
 g.save();g.translate(u,v);g.rotate(forearm);
 g.fillStyle='#e7ada7';g.beginPath();g.ellipse(10,0,3,8,0,0,2*pi);g.fill();
 g.translate(13,0);g.rotate(dir-forearm);g.scale(.39,.5);
 const skin='#ffdbd1',shade='#e7ada7';
 function shape(start,end,color){
  const nums=end.match(/-?[\d.]+/g).map(Number);let i=0;
  const d=start.replace(/-?[\d.]+/g,n=>mix(+n,nums[i++],k));assert.equal(i,nums.length);
  g.fillStyle=color;g.fill(new Path2D(d));
 }
 shape('M-10 -16 L40 -19 Q52 -20 66 -12 L90 -9 Q99 -5 93 -2 L61 4 Q63 11 83 12 L116 1 Q125 2 119 8 L90 24 Q76 34 56 29 L-9 15 Z',
       'M-10 -15 L38 -25 Q51 -27 63 -14 L115 -7 Q124 -4 117 0 L60 0 Q62 6 81 5 L110 5 Q119 8 110 12 L66 16 Q55 30 32 19 L-9 16 Z',skin);
 shape('M51 6 Q60 15 78 15 L108 4 Q121 3 112 11 L78 27 Q61 31 51 21 Z',
       'M42 7 Q59 13 71 13 L67 27 Q61 35 55 25 L52 18 Q41 23 35 16 Z',shade);
 shape('M48 5 Q61 12 79 14 L108 5 Q114 5 109 9 L76 23 Q58 28 45 21 Z',
       'M39 3 Q56 9 69 13 L65 26 Q61 30 58 23 L54 14 Q41 21 33 15 Z',skin);
 shape('M61 24 Q83 24 109 8 Q92 23 75 28 Z','M33 16 Q50 22 54 14 Q50 28 41 24 Z',shade);
 shape('M1 -14 Q31 -18 56 -13 L89 -9 Q93 -7 88 -6 L58 -5 Q41 2 35 7 Z',
       'M1 -13 Q28 -16 45 -29 L66 -14 Q72 -8 64 -9 L46 -16 Q38 -6 30 -4 Z',skin);
 shape('M40 5 Q51 -8 82 -6 Q54 -4 40 5 Z','M36 -5 Q45 -19 65 -9 Q46 -14 36 -5 Z',shade);
 shape('M-9 15 L-9 -15 L8 -16 L0 10 Q30 19 53 27 Z','M-9 15 L-9 -15 L9 -15 L-1 11 Q20 17 38 19 Z',shade);
 shape('M62 4 L83 0 L66 7 Z','M57 0 L114 -1 L61 4 Z',shade);
 g.restore();
}
function gleam(x,y,u){
 if(!u)return;
 g.save();g.translate(x,y);g.globalAlpha=u;
 const grad=g.createRadialGradient(0,0,1,0,0,44);grad.addColorStop(0,'#fff0b4ce');grad.addColorStop(1,'#ffc06600');
 g.fillStyle=grad;g.fillRect(-45,-45,90,90);
 g.scale(.8+.2*u,.8+.2*u);g.fillStyle='#fffbe1';g.fill(new Path2D('M0 -28 L5 -5 L20 0 L5 5 L0 28 L-5 5 L-20 0 L-5 -5 Z'));g.restore();
}
const frames=process.argv.includes('--cycle')?Array.from({length:525},(_,i)=>150+2*i):process.argv.slice(2).map(Number);
pose(8,-1);const feet=()=>[...xy('near_foot'),...xy('far_foot')],fixed=feet();
for(const i of frames.length?frames:Array.from({length:150},(_,i)=>i)){
 const t=8+i/50,a=(i%150-40)/50,[x,y]=pose(t-.09,a-.09);
 pose(t,a);const {u,v,dir,spread,forearm}=reach(a,x,y);assert.deepEqual(feet(),fixed);
 const replace=a>.06&&a<1.07;
 sk.findSlot('near_hand').color.a=replace?0:1;
 if(process.env.GPT_FRAME_DIR)g.clearRect(0,0,c.width,c.height);else{g.fillStyle='#343d42';g.fillRect(0,0,c.width,c.height);}
 if(!process.env.GPT_FRAME_DIR){g.fillStyle='#252c31';g.beginPath();g.ellipse(316,784,107,10,0,0,2*pi);g.fill();}
 g.drawImage(raster(),20,0);
 const turn=curve(a,.4,0,.63,.37,.89,.79,1.27,1);
 const r=84;g.drawImage(orb(t,8,2,0,null,turn),x-r,y-r,2*r,2*r);
 if(replace)hand(u,v,dir,spread,forearm);
 gleam(x,y,curve(a,.34,0,.42,1,.62,.23,.85,0));
 fs.writeFileSync((process.env.GPT_FRAME_DIR||tmp)+i+'.png',c.toBuffer('image/png'));
}
