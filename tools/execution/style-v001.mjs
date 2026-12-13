// Local-only reference measurements. Does not modify any production artwork.
import {createRequire} from 'node:module';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {claude} from '../rig/claude-idle.mjs';
const {createCanvas,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const root='assets/character/execution/style/v001/', ref='references/execution/claude/', local=ref+'style-v001/';
const work='.godot/cel-study/';
fs.mkdirSync(work,{recursive:true});fs.mkdirSync(local,{recursive:true});
const render=await claude(createCanvas,loadImage,work);
const idle=render(0);
fs.writeFileSync(local+'idle.png',idle.toBuffer('image/png'));
fs.copyFileSync(local+'idle.png',work+'idle.png');
const ffmpeg='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
execFileSync(ffmpeg,['-loglevel','error','-y','-i',ref+'shot-parts/a.mp4','-vf',
 "select='eq(n,31)',scale=1024:-2",'-frames:v','1',work+'shot31.png']);
for(const [key,list] of Object.entries({overgrowth:[15,104,66,126],tarot:[7,92,54,136],shot:[3,65,31,91]})){
 for(const frame of list)execFileSync(ffmpeg,
 ['-loglevel','error','-y','-i',ref+key+'-parts/a.mp4','-vf',"select='eq(n,"+frame+")',scale=960:-2",'-frames:v','1','-q:v','2',local+key+'-'+frame+'.jpg']);
}
const rows=[];
for(const [id,path] of Object.entries({Claude:local+'idle.png',v017:'assets/character/battle/v017/source/idle.png',A:root+'full.png',B:root+'simple.png',C:root+'balanced.png'})){
 const img=await loadImage(path),w=img.width,h=img.height;
 const src=createCanvas(w,h).getContext('2d');src.drawImage(img,0,0);
 const a=src.getImageData(0,0,w,h).data;
 let left=w,top=h,right=0,bottom=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  if(a[(x+y*w)*4+3]<128)continue;
  left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);
 }
 for(const size of [200,300,340]){
  const width=Math.round((right-left+1)*size/(bottom-top+1));
  const ctx=createCanvas(width,size).getContext('2d');
  ctx.imageSmoothingQuality='high';ctx.drawImage(img,left,top,right-left+1,bottom-top+1,0,0,width,size);
  const p=ctx.getImageData(0,0,width,size).data;
  const luma=i=>p[i]*.2126+p[i+1]*.7152+p[i+2]*.0722;
  let strong=0,total=0;
  for(let y=size*.60;y<size*.90;y++)for(let x=1;x<width;x++){
   const i=(y*width+x)*4;if(p[i+3]<192||p[i-1]<192)continue;
   total++;if(Math.abs(luma(i)-luma(i-4))>=32)strong++;
  }
  rows.push({id,size,width,strong,total,percent:+(100*strong/total).toFixed(2)})
 }
}
console.table(rows);
fs.writeFileSync(local+'measurements.json',JSON.stringify(rows,null,2)+'\n');
