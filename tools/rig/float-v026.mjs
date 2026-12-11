// Scheme C. Sample the selected idle and hurt, then key the release in bone space.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
import {orb} from '../vfx/orrery-orb.mjs';
import {prepare} from './float-parts.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const regalia=process.argv.includes('--v042');
const repair=process.argv.includes('--v027'),version=regalia?'v042':repair?'v027':'v026';
const base='assets/character/rig/'+(regalia?'v041':'v023')+'/export/regent-study',tmp='.godot/'+version+'-death/',out=process.env.GPT_FRAME_DIR||'assets/character/rig/'+version+'/';
for(const p of [tmp,out+'preview',out+'export'])fs.mkdirSync(p,{recursive:true});
const read=e=>fs.readFileSync(base+'.'+e,'utf8'),json=JSON.parse(read('json'));
const fixed=out+'export/regent-study';
const atlas=await prepare(base,fixed,json,createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas'),repair,regalia);
const loader=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(atlas)));
const data=loader.readSkeletonData(json),s=new S.Skeleton(data),idle=data.findAnimation('idle_loop'),hurt=data.findAnimation('hurt');
const W=800,H=1040,X=118,Y=188,ground=Y+784;
const {raster}=await renderer(fixed,s,C,loadImage,.5,true,[W*2,H*2,648+X*2,1572+Y*2]);
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,k)=>a+(b-a)*k;
function e(a,b,t){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
const b=n=>s.findBone(n),tau=2*Math.PI;
function pose(t){
 s.setToSetupPose();
 idle.apply(s,-1,8+t,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 if(t>=0&&t<.44)hurt.apply(s,-1,t,false,[],1,S.MixBlend.add,S.MixDirection.mixIn);
 const rise=e(.26,2.02,t),arch=e(.13,1.81,t),open=e(.48,1.98,t),loose=e(.74,2.31,t),wind=e(.64,2.4,t),drift=e(2,4.6,t);
 const sway=Math.sin((t-1.4)*2.6)*wind;
 if(t>.23)s.setAttachment('lids',t<.88?'half':'closed');
 b('root').y+=2*(114*rise+19*drift+4*sway);
 b('root').x-=2*(9*rise+4*drift);
 const angles={
  spine:5*arch,chest:4*arch,neck:7*arch,head:10*e(.44,1.96,t),
  near_upper:-18*open,near_elbow:-6*loose,near_hand:10*loose,
  far_upper:22*open,far_elbow:-79*open,far_hand:-38*loose,cape:4*wind,
  lock:-15*arch-3*wind,hair1:-16*arch,hair2:-13*wind+1.5*sway,hair3:-12*wind+1.5*sway,hair4:-7*wind,curl:-6*wind,
  tail1:-10*wind,tail2:-8*loose+2*sway,tail3:-8*wind+3*sway,tail4:-6*wind+3*sway,
  near_leg:-3*rise,far_leg:2*rise,near_foot:-21*open,far_foot:-14*loose,
  left_panel:-3*wind,left_tip:-3*wind,right_panel:2*wind,right_tip:2*wind,fringe:-2*wind,
  upper_skirt:-1*wind,skirt:-1.5*wind,hem:-2*wind
 };
 for(const [n,a] of Object.entries(angles))b(n).rotation+=a;
 b('near_leg').y+=18*loose;b('far_leg').y-=10*loose;
 s.updateWorldTransform(S.Physics.update);
}
const point=(n,x=0,y=0)=>{const a=b(n);return [X+324+(a.worldX+x*a.a+y*a.b)/2,Y+786-(a.worldY+x*a.c+y*a.d)/2]};
function anchor(t){
 // Release the orb into its own trajectory before the wrist drops.
 const release=e(.26,.79,t);
 pose(Math.min(t-.09,.42));
 const [x,y]=point('far_hand',60,38);
 return [mix(x,619-32*e(.48,2.78,t),release),mix(y-79+3.15*Math.sin((8+t)*tau/4),Y+174-121*e(.4,2.63,t)-18*e(2.63,4,t),release)];
}
const canvas=C(W,H),g=canvas.getContext('2d');
function figure(t){
 pose(t);
 g.clearRect(0,0,W,H);
 g.drawImage(raster(),0,0);
 return canvas;
}
function study(t){
 const [x,y]=anchor(t);figure(t);
 g.drawImage(orb(8+t,8,2),x-84,y-84,168,168);
 g.globalCompositeOperation='destination-over';g.fillStyle='#222b32';g.beginPath();g.ellipse(412,ground,110,10,0,0,tau);g.fill();
 g.fillStyle='#343d42';g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';
 fs.writeFileSync(tmp+'p'+t+'.png',canvas.toBuffer('image/png'));
}
if(process.argv.includes('--study'))for(const t of [0,.4,.9,1.3,2,3])study(t);
export {fs,assert,C,S,s,loader,json,base,tmp,out,W,H,ground,pose,point,anchor,figure,canvas,g,orb,e,clamp,mix,tau};
