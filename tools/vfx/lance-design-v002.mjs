import fs from 'node:fs';
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url),{createCanvas,loadImage}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const root='assets/vfx/lance/design/',out=root+'v002/',base='assets/vfx/strike/v007/';
fs.mkdirSync(out,{recursive:true});
const [img,bg,poses]=await Promise.all([root+'v001/B.png',base+'arena.png',base+'poses.png'].map(p=>loadImage(p)));
// Original B's visible bounds and tip axis, measured by lance-design-v001.mjs.
// Keep the contact point fixed while adjusting the sprite's in-scene dimensions.
const right=2158,axis=367.07,length=2143,height=690;
const sheet=createCanvas(1440,720),g=sheet.getContext('2d');
g.fillStyle='#191824';g.fillRect(0,0,1440,720);
for(const [i,w,h] of [[0,390,390*height/length],[1,452,106]]){
 const sx=w/length,sy=h/height,frame=createCanvas(1280,720);
 const body=t=>t.drawImage(img,-right*sx,-axis*sy,img.width*sx,img.height*sy);
 const draw=req('./starlight-v001.js')(frame.getContext('2d'),bg,poses,createCanvas,
  tools=>req('./lance-v001.js')(tools,body,w/390));
 draw(287,false,1,false);
 if(i)fs.writeFileSync(out+'battle.png',frame.toBuffer('image/png'));
 const y=i*360;
 g.fillStyle='#f4d497';g.font='bold 25px "Microsoft YaHei"';
 g.fillText(i?'B   修长版':'B   原版',34,y+54);
 g.fillStyle='#cbc3dc';g.font='20px "Microsoft YaHei"';
 g.fillText(Math.round(w)+' × '+Math.round(h)+' px',34,y+90);
 g.save();g.translate(571,y+206);g.scale(1.18,1.18);body(g);g.restore();
 g.drawImage(frame,103,81,920,400,614,y,826,359);
 g.fillStyle='#484051';g.fillRect(0,y+359,1440,1);
}
fs.writeFileSync(out+'compare.jpg',sheet.toBuffer('image/jpeg',96));
