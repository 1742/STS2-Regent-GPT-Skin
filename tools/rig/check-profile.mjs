import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const d='assets/character/rig/'+(process.argv[2]==='v006'?'v006':'v005')+'/',base=d+'export/regent-study',read=p=>fs.readFileSync(base+p,'utf8');
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(read('.atlas')))).readSkeletonData(JSON.parse(read('.json')));
const s=new S.Skeleton(data),{raster,c,dst}=await renderer(base,s,C,loadImage,1,true);
assert.deepEqual(data.animations.map(a=>a.name),['idle_loop']);
function draw(t){
 s.setToSetupPose();data.animations[0].apply(s,-1,t,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 s.updateWorldTransform(S.Physics.update);raster();
}
draw(0);const start=Buffer.from(dst);
fs.writeFileSync(d+'preview/idle.png',c.toBuffer('image/png'));draw(12);assert(start.equals(Buffer.from(dst)));
const board=C(1200,760),g=board.getContext('2d');g.fillStyle='#344050';g.fillRect(0,0,1200,760);
[0,3.15,3.2].forEach((t,i)=>{
 draw(t);assert.equal(s.findSlot('blink').getAttachment()?.name,[undefined,'half','shut'][i]);
 g.drawImage(c,505,183,300,215,i*400,0,400,287);
 g.drawImage(c,0,0,1200,1660,i*400+30,287,340,470);
});
fs.writeFileSync(d+'preview/check.png',board.toBuffer('image/png'));
