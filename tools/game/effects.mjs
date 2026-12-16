import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {effects} from '../vfx/shared/guard.mjs';
const {createCanvas}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const out=process.argv[2];
// 60 Hz transparent layers in preview units. Only the trajectory depends on
// combat geometry. Load the PNG bytes directly so Godot never bleeds mip levels.
function sheet(name,size,count,x,y,paint){
 const atlas=createCanvas(size*8,size*Math.ceil(count/8)),a=atlas.getContext('2d');
 const tile=createCanvas(size*2,size*2),g=tile.getContext('2d'),fx=effects(g,true);
 for(let i=0;i<count;i++){
  g.resetTransform();g.clearRect(0,0,size*2,size*2);
  g.scale(2,2);g.translate(size/2-x,size/2-y);
  paint(fx,i/60);
  a.drawImage(tile,(i%8)*size,Math.floor(i/8)*size,size,size);
 }
 fs.writeFileSync(path.join(out,name+'.sheet'),atlas.toBuffer('image/png'));
}
for(const front of [false,true])sheet(front?'guard_front':'guard_back',264,51,0,0,(fx,t)=>fx.guard(t,front));
