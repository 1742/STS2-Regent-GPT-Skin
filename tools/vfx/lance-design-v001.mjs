import fs from 'node:fs';
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url),{createCanvas,loadImage}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const dir='assets/vfx/lance/design/v001/',base='assets/vfx/strike/v007/';
const [bg,poses]=await Promise.all(['arena','poses'].map(n=>loadImage(base+n+'.png')));
const sheet=createCanvas(1440,1080),g=sheet.getContext('2d');
g.fillStyle='#191824';g.fillRect(0,0,1440,1080);
for(const [i,key] of ['A','B','C'].entries()){
 const img=await loadImage(dir+key+'.png'),c=createCanvas(img.width,img.height),ctx=c.getContext('2d');
 ctx.drawImage(img,0,0);
 const pixels=c.data(),xs=[];
 let left=img.width,right=0,top=img.height,bottom=0;
 for(let y=0;y<img.height;y++)for(let x=0;x<img.width;x++){
  if(pixels[(y*img.width+x)*4+3]<100)continue;
  left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
  (xs[x]??=[]).push(y)
 }
 const tip=xs.slice(right-7,right+1).flat(),axis=tip.reduce((a,b)=>a+b,0)/tip.length;
 console.log(key,img.width,img.height,left,right,top,bottom,axis);
 const k=390/(right-left),frame=createCanvas(1280,720);
 const draw=req('./starlight-v001.js')(frame.getContext('2d'),bg,poses,createCanvas,
  tools=>req('./lance-v001.js')(tools,h=>h.drawImage(img,-right*k,-axis*k,img.width*k,img.height*k)));
 draw(287,false,1,false);
 fs.writeFileSync(dir+key+'-battle.png',frame.toBuffer('image/png'));
 const y=i*360,f=Math.min(544/(right-left),232/(bottom-top));
 g.fillStyle='#f4d497';g.font='bold 26px "Microsoft YaHei"';
 g.fillText(key+'    '+['星晶长矛','螺旋钻矛','星环长矛'][i],36,y+48);
 g.drawImage(img,307-(left+right)*f/2,y+192-(top+bottom)*f/2,img.width*f,img.height*f);
 g.drawImage(frame,103,81,920,400,614,y,826,359);
 g.fillStyle='#484051';g.fillRect(0,y+359,1440,1)
}
fs.writeFileSync(dir+'compare.jpg',sheet.toBuffer('image/jpeg',96));
