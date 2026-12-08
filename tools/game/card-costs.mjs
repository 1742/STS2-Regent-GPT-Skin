import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {createCanvas}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const paint=require('../../design/ui/counters/v002/draw.js');
const legacy=process.argv.includes('--v002');
const out=new URL('../../design/ui/frames/'+(legacy?'v002':'v003')+'/',import.meta.url);
fs.mkdirSync(out,{recursive:true});
for(const moon of [false,true]){
 const c=createCanvas(440,440).getContext('2d');
 c.translate(220,220);c.scale(5,5);
 for(const part of [10,moon?1:0,moon?7:6])paint(c,2,0,3,3,3,part);
 if(legacy){
  paint(c,2,0,3,3,3,moon?9:8);
  if(!moon){c.translate(0,-32);paint(c,2,0,3,3,3,16)}
 }else{
  // One continuous rim stays legible at hand size without the tiny orbit markers.
  c.beginPath();c.arc(0,0,30.4,0,Math.PI*2);
  c.strokeStyle=moon?'#b9e9ff':'#ffda88';c.lineWidth=2.8;c.stroke();
 }
 fs.writeFileSync(new URL(moon?'luna.png':'sol.png',out),c.canvas.toBuffer('image/png'));
}
