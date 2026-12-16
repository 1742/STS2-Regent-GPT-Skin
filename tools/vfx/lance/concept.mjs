import fs from 'node:fs';
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url),{createCanvas,loadImage}=req('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const root='assets/vfx/lance/v007/source/',out='build/vfx/lance/';
fs.mkdirSync(out,{recursive:true});
const img=await loadImage(root+'spiral.png');
function fit(img,width,height){
 const c=createCanvas(img.width,img.height);c.getContext('2d').drawImage(img,0,0);
 // Mask only the exterior matte. The pale facets inside the ink contour stay opaque.
 {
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
const body=fit(img,362,84);
const sprite=createCanvas(1480,368),ctx=sprite.getContext('2d');
ctx.translate(1464,184);ctx.scale(4,4);body(ctx);
fs.writeFileSync(out+'body.png',sprite.toBuffer('image/png'));
