import {legacyFrames} from './legacy.mjs';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {createCanvas:C,loadImage}=require('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const dir='build/vfx/shared/arena/';
fs.mkdirSync(dir,{recursive:true});
const bg=C(1280,720),b=bg.getContext('2d'),poses=C(3520,3150),p=poses.getContext('2d');
b.drawImage(await loadImage('assets/vfx/shared/arena/v001/source/idle.png'),0,0);
const patch=b.getImageData(215,259,185,234),src=b.getImageData(410,259,185,234);
for(let y=0;y<234;y++)for(let x=0;x<185;x++){
 const a=Math.min(1,x/23,(184-x)/17,y/23,(233-y)/5);
 for(let k=0;k<3;k++){const i=(185*y+x)*4+k;patch.data[i]=patch.data[i]*(1-a)+src.data[i]*a}
}
b.putImageData(patch,215,259);
p.imageSmoothingQuality='high';
const attack=legacyFrames('attack');
for(let i=0;i<69;i++)p.drawImage(await loadImage(attack+(40+i)+'.png'),i%10*352,Math.floor(i/10)*450,352,450);
fs.writeFileSync(dir+'arena.png',bg.toBuffer('image/png'));
fs.writeFileSync(dir+'poses.png',poses.toBuffer('image/png'));
