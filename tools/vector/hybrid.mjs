// Composite the ImageGen head and hair onto the original v007 RGBA pixels.
// Run from the repository root. ImageMagick handles lossless PNG decoding/encoding.
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
const {createCanvas,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const root='assets/character/battle/',dst=root+'v011/source/';
const read=p=>execFileSync('magick',[p,'-depth','8','rgba:-'],{maxBuffer:8000000});
const old=read(root+'v007/source/idle.png'),fresh=read(dst+'imagegen.png'),out=Buffer.from(old);
const ctx=createCanvas(1024,1536).getContext('2d');
ctx.fill(new Path2D('M0 163H448L478 177 509 179 542 151 564 146 573 104H639L644 167 680 182 708 189H760V397L655 397 629 376 625 369 585 369 584 402 564 434 513 465 501 477 516 510 538 556 557 588 500 677 492 677 470 721 478 739 398 873 378 879 345 872 270 862 194 920H0Z'));
const mask=ctx.getImageData(0,0,1024,1536).data;
for(let i=0;i<out.length;i+=4){
 const x=(i>>2)%1024,y=i>>12;
 if(!mask[i+3])continue;
 let w=mask[i+3]/255;
 // Blend only within matching flat planes, keeping the new hair edge intact.
 if(y<210&&x>444&&x<710){
   const seam=x<570?179-Math.max(0,x-509)*.83:167+Math.max(0,x-644)*.39;
   if((x<561||x>647)&&Math.abs(y-seam)<12&&old[i+3]>245&&fresh[i+3]>245)
     w=Math.max(0,Math.min(1,(y-seam)/12));
 }
 if(x>=654&&y>=Math.max(365,386-(x-658)*0.30))w=0;
 if(x>470&&y>348&&y<590&&old[i]<85&&fresh[i]<85)
   w*=Math.max(0,Math.min(1,(Math.max(old[i],fresh[i])-68)/17));
 for(let k=0;k<4;k++)out[i+k]=Math.round(old[i+k]*(1-w)+fresh[i+k]*w);
}
execFileSync('magick',['-size','1024x1536','-depth','8','rgba:-','PNG32:'+dst+'idle.png'],{input:out});
if(!read(dst+'idle.png').equals(out))throw Error('PNG round trip failed');
