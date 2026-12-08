import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {createCanvas}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const paint=require('../../design/ui/counters/v004/draw.js');
const sheet=createCanvas(2048,2048),out=sheet.getContext('2d');
// Supersample the thin rings. Slots 16..255 hold one 12-second Earth rotation.
for(let k=0;k<256;k++){
    if(k>=12&&k<16)continue;
    const tile=createCanvas(384,384),c=tile.getContext('2d');
    const size=k>=16?68:k===11?16:112;
    c.translate(192,192);c.scale(384/size,384/size);
    paint(c,0,k>=16?(k-16)/20:0,3,3,3,true,k,true);
    out.imageSmoothingQuality='high';
    out.drawImage(tile,k%16*128,Math.floor(k/16)*128,128,128);
}
fs.writeFileSync(new URL('../../design/ui/counters/v006/game.png',import.meta.url),sheet.toBuffer('image/png'));
