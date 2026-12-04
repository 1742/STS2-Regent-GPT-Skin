import fs from 'node:fs';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
const drape=process.argv.includes('--drape'),joined=drape||process.argv.includes('--idle');const {dir,base,phase}=await import(drape?'./drape.mjs':joined?'./idle-fall.mjs':'./fall.mjs');export {dir};
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(fs.readFileSync(base+'.atlas','utf8')))).readSkeletonData(JSON.parse(fs.readFileSync(base+'.json')));
const s=new S.Skeleton(data),{raster,c}=await renderer(base,s,C,loadImage,.375,true,[1920,1664,1120,1584]);
export function body(t){
 s.setToSetupPose();data.findAnimation(joined&&t<0?'idle_loop':'die').apply(s,-1,joined&&t<0?phase+t:Math.max(0,t),false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 s.updateWorldTransform(S.Physics.update);raster();return c;
}
const board=C(2160,1872),b=board.getContext('2d');b.fillStyle='#374348';b.fillRect(0,0,2160,1872);
for(const [i,t] of (drape?[.3,.46,.57,.66,.74,.82,.91,1.05,1.45]:joined?[-.04,0,.12,.17,.29,.39,.57,.82,1.65]:[0,.22,.38,.55,.71,.82,.96,1.12,1.65]).entries()){
 const x=i%3*720,y=Math.floor(i/3)*624;b.fillStyle='#76818a';b.fillRect(x,y+594,720,1);b.drawImage(body(t),x,y);
}
fs.writeFileSync(dir+'/preview/motion.png',board.toBuffer('image/png'));
