// Local plate IO and camera. All actor movement is in the H3 frames.
import {createRequire} from 'node:module';
import fs from 'node:fs';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
import {readFrames,frame as previewFrame,encode as previewEncode,light} from '../fl2va-closeup.mjs';
const {createCanvas,loadImage,ImageData}=createRequire(import.meta.url)('../../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
export {loadImage,ImageData,readFrames,light};
// This Canvas backend applies a transform to the complete path on fill.
// Explicit quadrants also keep the small glints symmetric at subpixel size.
export function fourPoints(g,fill,b=.145){
 g.beginPath();g.moveTo(1,0);
 g.bezierCurveTo(b,.038,.038,b,0,1);g.bezierCurveTo(-.038,b,-b,.038,-1,0);
 g.bezierCurveTo(-b,-.038,-.038,-b,0,-1);g.bezierCurveTo(.038,-b,b,-.038,1,0);
 g.closePath();g.fillStyle=fill;g.fill();
}
export function spark(g,x,y,r,angle=0){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(.72*r,r);
 fourPoints(g,'#fff8d9',.094);g.restore()
}
export const W=1280,H=720,root='assets/execution/astra/v015/film';
export const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
// Keep the camera, tracks and drawings in 720p coordinates. Only pixel IO,
// chroma keys and sampling masks operate in the underlying raster space.
export const S=process.argv.includes('--hd')?1.5:1,P=S*W,Q=S*H;
export function C(w,h){
 const c=createCanvas(w*S,h*S);
 if(S!==1)c.getContext('2d').scale(S,S);
 return c;
}
export function frame(g,data,k){
 if(S===1)return previewFrame(g,data,k);
 const size=P*Q*4, pixels=new Uint8ClampedArray(data.buffer,data.byteOffset+k*size,size);
 g.putImageData(new ImageData(pixels,P,Q),0,0);
}
export async function encode(file,canvas,count,paint){
 if(S===1)return previewEncode(file,canvas,count,paint);
 if(canvas.width!==P||canvas.height!==Q)throw Error('Wrong raster dimensions');
 const enc=spawn(ff,['-v','error','-n','-f','rawvideo','-pix_fmt','rgba','-s',P+'x'+Q,
   '-r','24','-i','-',...h264,file],{stdio:['pipe','ignore','inherit']});
 const done=once(enc,'close');
 try{
   for(let f=0;f<count;f++){
     paint(f);
     if(!enc.stdin.write(canvas.data()))await once(enc.stdin,'drain');
   }
 }finally{
   enc.stdin.end();
   if((await done)[0]!==0)throw Error('Video encode failed: '+file);
 }
}
export const mix=(a,b,t)=>a+(b-a)*t,clamp=t=>Math.min(1,Math.max(0,t));
export const smooth=t=>clamp(t)**2*(3-2*clamp(t));
export const ease=(f,a,b)=>smooth((f-a)/(b-a));
export const bell=(t,c,w)=>Math.exp(-(((t-c)/w)**2));
export const rand=i=>{const x=Math.sin(i*78.327+1.65)*4285.738;return x-Math.floor(x)};
export function path(keys,f){
 let i=keys.findIndex(k=>k[0]>=f);
 if (i<0) return keys.at(-1).slice(1);
 if (!i) return keys[0].slice(1);
 const a=keys[i-1], b=keys[i];
 return a.slice(1).map((x,j)=>mix(x,b[j+1],(f-a[0])/(b[0]-a[0])));
}
export function plate(folder,name,n){
 const raw=S===1?readFrames(name,n,root+'/'+folder):rgb(root+'/'+folder,name,n,'.mp4');
 const c=C(W,H), g=c.getContext('2d');
 return i=>{
   if(!Number.isInteger(i)||i<0||i>=n)throw Error('Bad frame '+name+' '+i);
   frame(g,raw,i);
   return c;
 };
}
let grading=null;
export function usePlates(options=null){grading=options}
// Only the currently playing take needs its decoded buffers in memory.
let playing;
function rgb(folder,name,count,ext='.mkv'){
 const file=folder+'/'+name+ext;
 const result=spawnSync(ff,['-v','error','-i',file,'-vf','scale='+P+':'+Q+':flags=lanczos','-f','rawvideo','-pix_fmt','rgba','-'],{maxBuffer:(count+1)*P*Q*4});
 if(result.status!==0||result.stdout.length!==count*P*Q*4)throw Error('Invalid plate '+file);
 return result.stdout;
}
export function take(version,name,n){
 if(!grading)return plate(version+'/raw',name,n);
 const {native,clean,proportions={}}=grading;
 const a=clean?proportions[name]??grading.gain??1:0;
 if(a<0||a>1)throw Error('Invalid restoration amount for '+name);
 const target=C(W,H),g=target.getContext('2d');
 const temp=a>0&&a<1?C(W,H):null;
 return i=>{
   if(!Number.isInteger(i)||i<0||i>=n)throw Error('Bad frame '+name+' '+i);
   if(playing?.target!==target){
     playing=null;
     playing={target,soft:a===1?null:rgb(native,name,n),sharp:a===0?null:rgb(clean,name,n)};
   }
   const {soft,sharp}=playing;
   frame(g,soft??sharp,i);
   if(temp){
     frame(temp.getContext('2d'),sharp,i);
     g.save();g.globalAlpha=a;g.drawImage(temp,0,0,W,H);g.restore();
   }
   return target;
 };
}
export function lens(g,src,z=1,x=640,y=360,angle=0,dx=0,dy=0){
 g.save();
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 g.translate(x+dx,y+dy);g.rotate(angle);g.scale(z,z);g.translate(-x,-y);
 g.drawImage(src,0,0,W,H);g.restore();
}
export function poly(g,points,color){
 g.beginPath();for(const [x,y] of points)g.lineTo(x,y);
 g.closePath();g.fillStyle=color;g.fill()
}
export function disk(g,x,y,r,fill){
 g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=fill;g.fill()
}
export function wash(g,color,alpha,op='source-over'){
 if(alpha<=0)return;
 g.save();g.globalCompositeOperation=op;g.globalAlpha=clamp(alpha);g.fillStyle=color;g.fillRect(0,0,W,H);g.restore();
}
export function ffmpeg(...args){
 const result=spawnSync(ff,['-v','error','-n',...args],{stdio:'inherit'});
 if(result.status!==0)throw result.error||Error('ffmpeg failed: '+result.status);
}
export const h264=['-an','-pix_fmt','yuv420p','-c:v','libx264','-crf','14','-movflags','+faststart'];
export function slowed(file,out,factor=3){
 ffmpeg('-i',file,'-vf','fps='+(factor*24)+',setpts='+factor+'*PTS','-r','24',...h264,out);
}
export function fresh(path){
 if(fs.existsSync(path))throw Error('Choose a fresh destination: '+path);
 fs.mkdirSync(path,{recursive:true});return path;
}
export function concat(files,output){
 const input=files.flatMap(f=>['-i',f]);
 const join=files.map((_,i)=>'['+i+':v]setsar=1[v'+i+'];').join('')+files.map((_,i)=>'[v'+i+']').join('')+'concat=n='+files.length+':v=1:a=0[out]';
 ffmpeg(...input,'-filter_complex',join,'-map','[out]',...h264,output);
}
