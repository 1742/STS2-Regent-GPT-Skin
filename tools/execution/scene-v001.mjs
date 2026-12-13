// Render a single game pose for the three wide-shot studies. Run from repo root.
import fs from 'node:fs';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from '../rig/raster.mjs';
import {orb} from '../vfx/orrery-orb.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const folder='assets/character/execution/scene/v001/';
const base='assets/character/rig/v040/export/regent-study';
const read=ext=>fs.readFileSync(base+ext,'utf8');
const skeleton=new S.Skeleton(new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(read('.atlas')))).readSkeletonData(JSON.parse(read('.json'))));
const {raster}=await renderer(base,skeleton,C,loadImage,.5,true,[1360,1680,700,1584]);
const W=1280,H=720,actor=C(W,H),g=actor.getContext('2d');
const t=8,x=314,y=489,s=.273;
skeleton.setToSetupPose();
skeleton.data.findAnimation('idle_loop').apply(skeleton,-1,t,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
skeleton.updateWorldTransform(S.Physics.update);
g.save();
g.translate(x-4,y-2);g.scale(1,.13);
const shadow=g.createRadialGradient(0,0,0,0,0,65);
shadow.addColorStop(0,'#090416c0');shadow.addColorStop(1,'#09041600');
g.fillStyle=shadow;g.fillRect(-65,-65,130,130);g.restore();
g.imageSmoothingQuality='high';
g.drawImage(raster(),x-350*s,y-792*s,680*s,840*s);
const palm=skeleton.findBone('orb_anchor'),d=168*s;
g.drawImage(orb(t,8,2),x+palm.worldX*.5*s-d/2,y-(palm.worldY+155)*.5*s-d/2,d,d);
const view=C(W,H),ctx=view.getContext('2d');
ctx.imageSmoothingQuality='high';
for(const name of ['ruins','collapse','starfall']){
 const scene=await loadImage(folder+name+'.png');
 ctx.drawImage(scene,0,0,W,H);
 ctx.drawImage(actor,0,0);
 fs.writeFileSync(folder+name+'-astra.png',view.toBuffer('image/png'));
}
