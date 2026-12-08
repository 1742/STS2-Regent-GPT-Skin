import fs from 'node:fs';
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url),{createCanvas,loadImage}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const flat=process.argv.includes('--v004');
const root='assets/vfx/lance/design/',out=root+(flat?'v004/':'v003/'),base='assets/vfx/strike/v007/';
fs.mkdirSync(out,{recursive:true});
const [old,img,bg,poses]=await Promise.all([root+'v001/B.png',root+'v003/spiral.png',base+'arena.png',base+'poses.png'].map(p=>loadImage(p)));
function fit(img,width,height){
 const c=createCanvas(img.width,img.height);c.getContext('2d').drawImage(img,0,0);
 // Mask only the exterior matte. The pale facets inside the ink contour stay opaque.
 if(img!==old){
  const ctx=c.getContext('2d'),im=ctx.getImageData(0,0,c.width,c.height),d=im.data;
  const stack=[0],seen=new Uint8Array(d.length/4);
  while(stack.length){
   const i=stack.pop(),j=i*4;
   if(seen[i])continue;
   seen[i]=1;
   if(d[j+3]>100&&d[j]<110&&d[j+1]<70&&d[j+2]<120)continue;
   d[j+3]=0;
   if(i%c.width)stack.push(i-1);
   if(i%c.width<c.width-1)stack.push(i+1);
   if(i>=c.width)stack.push(i-c.width);
   if(i+c.width<seen.length)stack.push(i+c.width)
  }
  ctx.putImageData(im,0,0);
 }
 const pixels=c.data(),xs=[];
 let left=img.width,right=0,top=img.height,bottom=0;
 for(let y=0;y<img.height;y++)for(let x=0;x<img.width;x++){
  if(pixels[(y*img.width+x)*4+3]<100)continue;
  left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
  (xs[x]??=[]).push(y)
 }
 const tip=xs.slice(right-7,right+1).flat(),axis=tip.reduce((a,b)=>a+b,0)/tip.length;
 const sx=width/(right-left),sy=height/(bottom-top);
 console.log({left,right,top,bottom,axis});
 return g=>g.drawImage(c,-right*sx,-axis*sy,img.width*sx,img.height*sy)
}
const before=fit(old,452,106),body=fit(img,362,84);
const flatBody=flat?req('./lance-flat-v004.js'):null;
const wake=req('./lance-wake.js');
if(!flat){
 const sprite=createCanvas(1480,368),ctx=sprite.getContext('2d');
 ctx.translate(1464,184);ctx.scale(4,4);body(ctx);
 fs.writeFileSync(out+'body.png',sprite.toBuffer('image/png'))
}
if(flat){
 const sprite=createCanvas(1480,368),ctx=sprite.getContext('2d');
 ctx.translate(1464,184);ctx.scale(4,4);flatBody(ctx);
 fs.writeFileSync(out+'body.png',sprite.toBuffer('image/png'))
}
const sheet=createCanvas(1380,816),g=sheet.getContext('2d');
g.fillStyle='#191824';g.fillRect(0,0,1380,816);
for(let i=0;i<2;i++){
 const frame=createCanvas(1280,720);
 const draw=req('./starlight-v001.js')(frame.getContext('2d'),bg,poses,createCanvas,
  tools=>req('./lance-v001.js')(tools,before,452/390,flat||i?wake(tools,flat&&i?flatBody:body,flat&&i===1):null));
 draw(300,false,1,false);
 if(i)fs.writeFileSync(out+'battle.png',frame.toBuffer('image/png'));
 const y=i*408;
 g.fillStyle='#f4d497';g.font='bold 24px "Microsoft YaHei"';
 g.fillText(flat&&i?'v004    平涂直尾':flat||i?'v003    连续螺旋':'v002    修长版',28,y+58);
 g.save();g.translate(475,y+204);(flat&&i?flatBody:flat||i?body:before)(g);g.restore();
 g.drawImage(frame,0,55,1050,490,510,y,870,406);
 g.fillStyle='#484051';g.fillRect(0,y+407,1380,1)
}
fs.writeFileSync(out+'compare.jpg',sheet.toBuffer('image/jpeg',96));
