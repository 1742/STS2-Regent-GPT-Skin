import {actionRig,rigBase,motionDir} from '../rig/paths.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
const {createCanvas:C,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const root=actionRig(false),base=rigBase(root),rep=rigBase(motionDir(false,'death'));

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
export {S,C,loadImage,Path2D,renderer,root,base,sk,idle,bone,texture};
export {json,rep};
