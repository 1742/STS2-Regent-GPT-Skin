import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
const req=createRequire(import.meta.url),{createCanvas:C,loadImage}=req('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const root='assets/vfx/sovereign/orbit/',out='build/vfx/sovereign/orbit/',prev=root+'v002/source/';
fs.mkdirSync(out,{recursive:true});
const [bg,small,large,...idle]=await Promise.all(['assets/vfx/shared/arena/v001/export/arena.png',prev+'sprite.png',prev+'sprite-large.png',...Array.from({length:6},(_,i)=>prev+'idle'+i+'.png')].map(x=>loadImage(x)));
const c=C(1280,720),draw=req('./growth.js')(C,bg,small,large,idle)(c.getContext('2d'));
for(const n of [1,3,5]){draw(0,.14,n);fs.writeFileSync(out+n+'.png',c.toBuffer('image/png'))}
if(process.argv.includes('--still'))process.exit();
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
for(const name of ['growth','five']){
 const canvas=c,fps=30,frames=Math.round(fps*(name==='growth'?14:draw.period));
 const enc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',canvas.width+'x'+canvas.height,'-r',String(fps),'-i','-','-an','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',out+name+'.mp4'],{stdio:['pipe','inherit','inherit']});
 const done=once(enc,'close');
 for(let i=0;i<frames;i++){
  const t=i/fps,p=(.14+t/draw.period)%1;
  draw(t,p,name==='five'?5:0);
  if(!enc.stdin.write(canvas.data()))await once(enc.stdin,'drain')
 }
 enc.stdin.end();if((await done)[0])throw Error('encode')
}
