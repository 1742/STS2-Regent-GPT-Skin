import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {createCanvas}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const paint=require('./celestial-ui.cjs');
const out=new URL('../../assets/ui/inline/v001/export/',import.meta.url);
fs.mkdirSync(out,{recursive:true});
const preview=createCanvas(440,180),p=preview.getContext('2d');
p.fillStyle='#3c3541';p.fillRect(0,0,440,180);
for(const [i,name] of ['energy','star'].entries()){
 const tile=createCanvas(384,384),c=tile.getContext('2d'),ink='#241d37',light=i?'#b9e9ff':'#ffda88';
 c.translate(192,192);c.scale(4.5,4.5);
 function disk(r,col){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle=col;c.fill()}
 disk(34,ink);
 paint(c,2,0,3,3,3,i);
 // Widen the six petals and use a single silhouette in the 24px text slot.
 disk(27,ink);disk(24,light);disk(21,i?'#343456':'#402d47');
 if(i){
  c.beginPath();c.moveTo(0,-21);
  c.quadraticCurveTo(5,-5,21,0);c.quadraticCurveTo(5,5,0,21);
  c.quadraticCurveTo(-5,5,-21,0);c.quadraticCurveTo(-5,-5,0,-21);
  c.fillStyle='#e3f8ff';c.fill();
 }else{
  for(let k=0;k<8;k++){c.rotate(Math.PI/4);c.beginPath();c.moveTo(-4,-12);c.lineTo(0,-20);c.lineTo(4,-12);c.fillStyle=light;c.fill()}
  disk(10.5,'#ffbf55');disk(7,'#fff2bd');
 }
 const icon=createCanvas(24,24),g=icon.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(tile,0,0,24,24);
 fs.writeFileSync(new URL(name+'.png',out),icon.toBuffer('image/png'));
 p.drawImage(tile,20+i*220,30,120,120);p.drawImage(icon,166+i*220,78);
}
const design=new URL('../../design/ui/',import.meta.url);
fs.mkdirSync(design,{recursive:true});
fs.writeFileSync(new URL('inline.png',design),preview.toBuffer('image/png'));
