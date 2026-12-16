import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {createCanvas}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const paint=require('./celestial-ui.cjs');
const sheet=createCanvas(2048,1152),out=sheet.getContext('2d');
// Supersample the thin rings. Slots 16..143 hold one 12-second Earth rotation.
for(let k=0;k<144;k++){
    if(k>=2&&k<6)continue;
    if(k>=11&&k<16)continue;
    const tile=createCanvas(384,384),c=tile.getContext('2d');
    const size=k>=16?18:k>=3&&k<6?8:96;
    c.translate(192,192);c.scale(384/size,384/size);
    paint(c,2,k>=16?(k-16)*12/128:0,3,3,3,k);
    out.imageSmoothingQuality='high';
    out.drawImage(tile,k%16*128,Math.floor(k/16)*128,128,128);
}
const dest=new URL('../../assets/ui/counters/v012/export/',import.meta.url);
fs.mkdirSync(dest,{recursive:true});
fs.writeFileSync(new URL('game.png',dest),sheet.toBuffer('image/png'));
