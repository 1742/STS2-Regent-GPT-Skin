// Three additive attack clips for the v050 idle. No scene effects or game hooks.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {drawHand} from './crush-hand.mjs';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
const {createCanvas:C,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const path='assets/character/astra/rig/v050/export/regent-study';
const out='assets/character/astra/motions/attack/';
const read=ext=>fs.readFileSync(path+ext,'utf8');
const json=JSON.parse(read('.json')),skin=json.skins[0].attachments;
const image=await loadImage(path+'.png'),tex=C(image.width,image.height+1410),g=tex.getContext('2d');
g.drawImage(image,0,0);
let layout=read('.atlas').trimEnd().replace(/^size:.*/m,'size:'+tex.width+','+tex.height)+'\n';
const fill=(color,d)=>{g.fillStyle=color;g.fill(new Path2D(d))};
// Reuse the exposed torso, inside hair and shoulder painted for Astra's open
// arm pose. Keep the original v050 attachments untouched on the idle track.
process.argv.push('--v046');
const open=await import('./tune-rig.mjs');
const patch=await open.texture(open.base+'.png');
process.argv.pop();
const swapped=['hair','bodice','left_panel','lining','near_upper'];
for(const name of swapped){
 const key=name==='near_upper'?'tune_upper':name;
 const [x,y,w,h]=open.layout.split('\n'+key+'\nbounds:')[1].split('\n')[0].split(',').map(Number);
 const [dx,dy]=key==='tune_upper'?[900,3020]:name==='bodice'?[1755,2355]:[x,y+2710];
 assert(dx+w<=tex.width&&dy+h<=tex.height);
 g.drawImage(patch,x,y,w,h,dx,dy,w,h);
 layout+=name+'_open\nbounds:'+ [dx,dy,w,h].join(',')+'\n';
 skin[name][name+'_open']=key==='tune_upper'?open.json.skins[0].attachments.near_upper.tune_upper:structuredClone(skin[name][name]);
}
function region(slot,key,x,y,w,h,px,py,draw){
 layout+=key+'\nbounds:'+ [x,y,w,h].join(',')+'\n';
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x+px,y+py);draw();g.restore();
 (skin[slot]??={})[key]={type:'region',x:w/2-px,y:py-h/2,width:w,height:h};
}
// All hand shapes use the same wrist pivot. The book and orb are separate props.
for(let i=1;i<=8;i++)region('far_hand','grip'+i,8+186*(i-1),2230,178,116,24,78,()=>drawHand(g,Path2D,i/8));
region('far_hand','edge',1500,2230,190,116,24,66,()=>{
 fill('#d79396','M-12 -17L35 -29 Q57 -36 79 -25 L132 -12 Q149 -9 141 -4 L116 -5 L137 2 Q144 7 132 9 L102 6 L116 13 Q119 19 107 18 L66 11 L76 25 Q75 33 63 24 L31 9 L-10 14Z');
 fill('#ffdbd1','M-13 -18L36 -30 Q55 -36 80 -26 L131 -14 Q149 -11 141 -7 L102 -11 L137 0 Q141 5 129 5 L92 1 L112 11 Q119 16 103 13 L66 7 L54 7 L72 21 Q76 29 64 21 L33 5 L-11 12Z');
 fill('#f1b6b0','M52 -2Q63 -9 93 0 L73 0 L55 6Z');
});
region('far_hand','index',1700,2230,192,116,25,61,()=>{
 fill('#d99898','M-14 -15L32 -25 Q48 -34 68 -29L133 -27Q152 -26 145 -17L82 -10Q94 5 82 12L68 24Q52 34 26 18L-12 16Z');
 fill('#ffdbd1','M-15 -17L36 -27Q48 -35 71 -30L134 -28Q150 -26 144 -20L78 -14L86 -2Q87 6 77 7L68 18Q57 28 25 14L-12 13Z');
 fill('#e9aaa6','M41 12L57 -9L80 -10L85 0L72 -3L66 11L58 13L61 0L50 16Z');
 fill('#ffe3d7','M18 -11Q37 -22 50 -17L73 -5Q77 4 67 2L45 -5L34 6Z');
});
// Continuations are behind the existing painted joints, on the same arm bones.
function backing(name,parent,before,x,w,h,px,py,d){
 json.slots.splice(json.slots.findIndex(s=>s.name===before),0,{name,bone:parent});
 region(name,name,x,2360,w,h,px,py,()=>fill('#584875',d));
}
backing('elbow_back','far_elbow','under_sleeve',8,206,156,50,106,'M-30 1Q-38 -31 1 -34L115 -76L128 -32L21 27Q-8 39 -30 1Z');
backing('upper_back','far_upper','under_sleeve',226,164,256,58,48,'M-32 11Q-12 -29 21 -20L86 150Q71 193 28 173L-27 48Z');
backing('sleeve_back','near_elbow','near_upper',400,200,292,120,54,'M-34 8Q-17 -37 26 -18L-31 193L-79 187Z');
region('under_sleeve','sleeve_turn',620,2360,186,252,66,52,()=>{
 fill('#453866','M-32 4Q-35 -24 -4 -27Q31 -28 48 12L93 141Q81 186 24 186L-18 56Z');
 fill('#60517e','M-27 8Q-18 -33 22 -13L58 71L78 144Q51 171 27 164Z');
 fill('#776598','M-23 31L13 54L55 140L31 153Z');
 fill('#d8ad94','M7 117Q38 126 82 96L86 111Q56 139 12 128Z');
 fill('#ffebc2','M9 117Q48 125 82 97L83 103Q51 129 10 122Z');
});
const clamp=u=>Math.max(0,Math.min(1,u));
const round=n=>+n.toFixed(5);
function curve(t,...keys){
 for(let i=2;i<keys.length;i+=2)if(t<keys[i]){
  const u=clamp((t-keys[i-2])/(keys[i]-keys[i-2]));
  return keys[i-1]+(keys[i+1]-keys[i-1])*u*u*(3-2*u);
 }
 return keys.at(-1);
}
function channels(id,t){
 const A=id==='v053',B=id==='v054',C=!A&&!B;
 const q=(...keys)=>curve(t,0,0,...keys);
 // Time in milliseconds. The waist reverses first. The hand travels through
 // the shoulder's stop, then the cuffs and long locks finish their arcs.
 const load=(delay=0)=>curve(t-delay,0,0,A?112:B?130:145,1,A?230:B?241:268,0);
 const push=(delay=0)=>curve(t-delay,A?126:B?145:165,0,A?261:B?274:298,1,
                            A?386:B?395:480,.89,A?746:B?812:815,-.065,917,0);
 const wind=(lag=0)=>curve(t-lag,0,0,145,.54,306,-1,476,-.4,731,.36,928,-.09,1060,0);
 const gain=A?1:B?1.12:.74;
 const waist=load(),drive=push(),ribs=load(16),force=push(16),focus=push(34);
 const hip=k=>gain*(k[0]*waist+k[1]*drive);
 const hrot=hip([.83,-1.18]),back=gain*(3.45*ribs-6.1*force);
 const chest=gain*(4.9*ribs-9*force),head=gain*(5*load(32)-11.7*focus);
 const neck=.54*(head-chest);
 let upper,fore,hand,off,bend;
 if(A){
  upper=q(118,17,170,20,270,45,370,42,479,36,767,-4,960,0);
  fore=q(126,42,172,49,289,-52,391,-48,475,-43,735,9,986,0);
  hand=q(109,8,172,28,300,-49,410,-43,637,-6,774,6,954,0);
  off=q(118,8,274,-24,412,-19,757,4,969,0);
  bend=q(118,10,253,5,370,-7,688,10,937,0);
 }else if(B){
  upper=q(151,105,180,102,326,20,432,22,704,40,985,-3,1100,0);
  fore=q(158,72,193,70,310,-65,379,-71,485,-61,741,-9,900,7,1065,0);
  hand=q(118,25,180,62,268,2,360,-58,482,-48,730,-8,935,5,1080,0);
  off=q(145,19,311,-38,429,-29,809,9,1095,0);
  bend=q(143,26,315,0,404,-12,718,17,986,0);
 }else{
  upper=q(140,-3,197,3,306,67,471,65,545,60,842,-6,1045,0);
  fore=q(145,49,195,47,300,-17,490,-19,566,-17,803,16,1030,0);
  hand=q(138,12,210,15,309,-3,494,-5,575,-6,804,9,1050,0);
  off=q(177,-11,329,-43,510,-41,851,3,1060,0);
  bend=q(154,8,356,-5,489,-1,731,8,981,0);
 }
 const w=gain*wind(),lag=gain*wind(64);
 const r={hip:hrot,spine:back-hrot,chest:chest-back,neck,head:head-chest-neck,
  far_upper:upper-chest,far_elbow:fore-upper,far_hand:hand-fore,
  near_upper:off-chest,near_elbow:bend,near_hand:3.6*wind(41)-.24*bend,
  far_drape:-.28*fore+4.5*wind(43),near_drape:-.22*off+3.8*wind(75),
  cape:6.4*w,lock:-.66*head+3.3*w,
  hair1:-.78*head+3.3*w,hair2:-.17*head+3*lag,hair3:3.4*gain*wind(93),hair4:3*gain*wind(127),
  curl:4.4*gain*wind(144),
  tail1:1.6*w,tail2:2.6*lag,tail3:2.7*gain*wind(110),tail4:3.7*gain*wind(145),
  upper_skirt:-hrot+.85*w,skirt:-hrot+1.23*lag,hem:1.7*gain*wind(94),
  left_panel:-hrot+1.2*lag,right_panel:-hrot+.9*lag,left_tip:lag,right_tip:lag};
 const xy={hip:[hip([-19,40]),hip([-4,-13])],chest:[2.5*force,5*ribs-4*force],
   far_upper:[7*force,-2*force],upper_skirt:[2*w,0],skirt:[-.76*hip([-19,40])+3*lag,0]};
 // A separate empty control bone stores palm capture and prop scale. The
 // orrery still uses the animated hand's orb_anchor for its live position.
 const catchStar=A?q(85,.39,164,1,540,1,903,0):B?q(164,.48,345,1,600,.9,943,0):0;
 const size=A?curve(t,0,1,66,1.05,170,0,560,0,819,1.06,966,1):
  B?curve(t,0,1,110,.73,202,.38,312,0,647,0,940,1.06,1070,1):
  curve(t,0,1,135,.85,277,.49,350,.58,540,.59,888,1.05,1060,1);
 xy.star_control=[catchStar,size-1];
 xy.star_lift=C?[q(154,105,312,-55,520,-60,892,0),q(152,13,324,14,540,14,916,0)]:
  B?[q(164,55,317,0),q(165,-8,304,0)]:[0,0];
 const curl=A?q(98,.12,171,1,529,1,827,0):0;
 const palm=A?(curl>.04?'grip'+Math.max(1,Math.round(curl*8)):'far_hand'):
 B?(t>=187&&t<730?'edge':'far_hand'):(t>=211&&t<713?'index':'far_hand');
 return {r,xy,palm};
}
for(const name of ['star_control','star_lift'])json.bones.push({name,parent:'root'});
for(const id of ['v053','v054','v055']){
 const bones={},slots={far_hand:{attachment:[]}};
 for(const name of [...swapped,'far_upper','under_sleeve']){
  const next=name==='far_upper'?null:name==='under_sleeve'?'sleeve_turn':name+'_open';
  slots[name]={attachment:[{time:0,name},{time:.06,name:next},{time:.892,name}]};
 }
 for(const n of ['upper_back','elbow_back','sleeve_back'])slots[n]={attachment:[{time:0,name:null},{time:.04,name:n},{time:.96,name:null}]};
 for(let i=0;i<=122;i++){
  const time=i/100,{r,xy,palm}=channels(id,i*10);
  for(const [n,v] of Object.entries(r)){
   const track=bones[n]??={};(track.rotate??=[]).push({time,value:round(v)});
  }
  for(const [n,[x,y]] of Object.entries(xy)){
   const track=bones[n]??={};(track.translate??=[]).push({time,x:round(x),y:round(y)});
  }
  const keys=slots.far_hand.attachment;
  if(keys.at(-1)?.name!==palm)keys.push({time,name:palm});
 }
 json.animations[id]={bones,slots};
}
const target=out+'spine-v053-v055/export/';
fs.mkdirSync(target,{recursive:true});
for(const ext of ['json','spine-json'])fs.writeFileSync(target+'regent-study.'+ext,JSON.stringify(json));
fs.writeFileSync(target+'regent-study.atlas',layout);
fs.writeFileSync(target+'regent-study.png',tex.toBuffer('image/png'));
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(layout))).readSkeletonData(json);
for(const id of ['v053','v054','v055'])assert(Math.abs(data.findAnimation(id).duration-1.22)<.0001);
console.log(target,data.animations.map(a=>a.name));
