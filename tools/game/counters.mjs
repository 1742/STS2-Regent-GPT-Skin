import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {createCanvas}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const paint=require('../../design/ui/counters/v002/draw.js');
const legacy=process.argv.includes('--v007');
const sheet=createCanvas(2048,1152),out=sheet.getContext('2d');
// Supersample the thin rings. Slots 16..143 hold one 12-second Earth rotation.
for(let k=0;k<144;k++){
    if(!legacy&&k>=2&&k<6)continue;
    if(k>=11&&k<16)continue;
    const tile=createCanvas(384,384),c=tile.getContext('2d');
    const size=k>=16?18:k>=3&&k<6?8:96;
    c.translate(192,192);c.scale(384/size,384/size);
    paint(c,legacy?1:2,k>=16?(k-16)*12/128:0,3,3,3,k);
    out.imageSmoothingQuality='high';
    out.drawImage(tile,k%16*128,Math.floor(k/16)*128,128,128);
}
fs.writeFileSync(new URL('../../design/ui/counters/'+(legacy?'v007':'v012')+'/game.png',import.meta.url),sheet.toBuffer('image/png'));
