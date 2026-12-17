import {actionRig,rigBase,motionDir} from '../rig/paths.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
import {fitSleeve} from './regalia-sleeve.mjs';
const {createCanvas:C,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const alternate=['--v045','--v046','--v047','--v048','--v049','--merchant-v003','--merchant-v004','--merchant-v005'].some(flag=>process.argv.includes(flag));
const root=actionRig(alternate),base=rigBase(root),rep=rigBase(motionDir(alternate,'death'));
// Use the repaired bodice and exposed side hair from the same illustration.
const json=JSON.parse(fs.readFileSync(base+'.json'));
const repair=JSON.parse(fs.readFileSync(rep+'.json'));
assert.deepEqual(json.animations.idle_loop,repair.animations.idle_loop);
const backing=alternate?[['side_hair','tail'],['tail_base','lining']]:[['under_hair','tail'],['side_lock','bodice'],['fold','left_panel'],['tail_root','lining']];
if(process.argv.includes('--v046')||process.argv.includes('--v048'))backing.push(['under_sleeve','bodice']);
for(const [name,before] of backing){
 json.slots.splice(json.slots.findIndex(s=>s.name===before),0,repair.slots.find(s=>s.name===name));
 json.skins[0].attachments[name]=repair.skins[0].attachments[name];
}
json.skins[0].attachments.hair=repair.skins[0].attachments.hair;
let layout=fs.readFileSync(rep+'.atlas','utf8');
if(alternate){
 // Under the lifted near sleeve the upper arm needs its full shoulder-to-elbow length.
 layout=layout.trimEnd()+'\ntune_upper\nbounds:1340,1660,124,248\n';
 json.skins[0].attachments.near_upper.tune_upper={type:'region',x:0,y:-66,width:124,height:248};
 json.slots.find(slot=>slot.name==='near_upper').attachment='tune_upper';
}
const atlas=new S.TextureAtlas(layout);
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(json);
const sk=new S.Skeleton(data),idle=data.findAnimation('idle_loop'),bone=n=>sk.findBone(n);
async function texture(path){
 if(alternate){
  const fixed=await loadImage(rep+'.png'),c=C(fixed.width,fixed.height),g=c.getContext('2d');
  g.drawImage(fixed,0,0);
  const original=await loadImage(path);
  g.clearRect(0,0,original.width,original.height);g.drawImage(original,0,0);
  fitSleeve(g,base,Path2D);
  const fill=(color,path)=>{g.fillStyle=color;g.fill(new Path2D(path))};
  g.save();g.translate(1340,1660);
  fill('#e9b4ac','M31 50Q33 18 61 16Q88 15 98 38Q102 63 83 105L77 128 28 119Z');
  fill('#ffdbcf','M32 52Q37 22 61 19Q84 19 94 38Q96 57 80 98L74 111 32 104Z');
  fill('#594972','M29 100Q55 108 83 98L75 155 59 225Q42 242 16 224L17 174Z');
  fill('#76618e','M28 107L49 111 28 213 18 223 18 180Z');
  fill('#e5c6a4','M29 97Q56 105 84 95L83 102Q55 114 28 105Z');
  g.restore();
  function editPart(name,paint){
   const [x,y,w,h]=layout.split('\n'+name+'\nbounds:')[1].split('\n')[0].split(',').map(Number);
   g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();paint();g.restore();
  }
  if(process.argv.includes('--v046')){
   // The right forearm normally covers the top corner of the skirt lining.
   editPart('lining',()=>{
    g.globalCompositeOperation='destination-out';
    fill('#fff','M365 51Q383 83 383 118L420 168 465 174V18Z');
   });
  }
  editPart('bodice',()=>{
   g.globalCompositeOperation='destination-out';
   fill('#fff','M0 0H57L65 130Q49 184 70 226Q78 261 91 296L73 321 64 353 38 433 0 460Z');
  });
  editPart('left_panel',()=>{
   g.globalCompositeOperation='destination-out';
   fill('#fff','M0 0H340Q326 93 296 145Q238 191 211 298L195 316H0Z');
   g.globalCompositeOperation='source-atop';
   fill('#66577c','M296 144Q248 206 215 309L205 319 193 312Q226 196 270 154Z');
  });
  // Complete the back lock across the area uncovered by the lifted forearm.
  const [hx,hy,hw,hh]=layout.split('\nhair\nbounds:')[1].split('\n')[0].split(',').map(Number);
  g.save();g.translate(hx,hy);g.beginPath();g.rect(0,0,hw,hh);g.clip();
  fill('#ad97be','M429 132Q419 235 345 321Q278 402 244 494Q221 550 181 568Q232 579 282 525Q267 580 216 630Q297 607 362 500L462 267Z');
  fill('#b7a1c5','M419 141Q437 200 379 329Q320 447 255 542Q282 540 313 502Q290 578 232 632Q333 595 388 456Q441 340 467 222L493 126Z');
  fill('#cbb5d4','M423 179Q428 242 368 368Q325 451 269 516Q301 497 341 438Q417 333 439 230Z');
  g.globalCompositeOperation='destination-out';
  fill('#fff','M232 632Q333 595 388 456Q441 340 467 222L493 126 575 159 499 499 352 654 230 654Z');
  g.restore();
  return c;
 }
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
export {S,C,loadImage,Path2D,renderer,root,base,sk,idle,bone,texture};
export {json,layout};
