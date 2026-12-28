// Offline fold study only (legacy idle rigs). Use gallery.mjs for live footage.
// From the project root: node tools/vfx/invincible/motion.mjs [--still]
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {idle} from '../shared/idle.mjs';
import {frame,energy} from './mantle.mjs';
import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
const {createCanvas,loadImage}=createRequire(import.meta.url)('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const out='build/vfx/defense/invincible/';
fs.mkdirSync(out,{recursive:true});
// In chest coordinates the closed wings cover the waist while the face and
// orrery stay clear. Check the foreground separately from the opaque backdrop.
const probe=createCanvas(480,434).getContext('2d');
for(let i=31;i<=36;i++){
 probe.clearRect(0,0,480,434);probe.save();
 probe.translate(240,180);probe.scale(1.5,1.5);frame(i/60)(probe,true);probe.restore();
 for(const [name,x,y,w,h,alpha] of [
  ['waist',219,239,42,61,255],['face',228,125,24,24,0],['orrery',290,140,19,19,0]
 ]){
  const data=probe.getImageData(x,y,w,h).data;
  for(let n=3;n<data.length;n+=4)if(data[n]!==alpha)throw Error('Wing coverage '+name+' frame '+i)
 }
}
const bg=await loadImage('assets/vfx/shared/arena/v001/export/arena.png');
const characters=await Promise.all(['astra','lord'].map(idle));
const W=448,H=332,canvas=createCanvas(896,664),g=canvas.getContext('2d');
g.scale(2,2);g.translate(224,190);g.imageSmoothingQuality='high';
const tint=createCanvas(736,816),rim=tint.getContext('2d');
function render(t,actor,paint){
 g.drawImage(bg,-315,-383);
 function effect(front){
  g.save();g.translate(actor.x,actor.y);g.rotate(actor.a);paint(g,front);g.restore()
 }
 effect(false);
 const {life,flash}=energy(t);
 rim.clearRect(0,0,736,816);rim.drawImage(actor.pose,0,0);
 rim.save();rim.globalCompositeOperation='source-atop';
 const light=rim.createLinearGradient(110,0,530,0);
 light.addColorStop(0,'#cb9bffc9');light.addColorStop(.55,'#efdfff19');light.addColorStop(1,'#ffebb780');
 rim.fillStyle=light;rim.globalAlpha=life*(.39+.42*flash);rim.fillRect(0,0,736,816);rim.restore();
 g.drawImage(tint,-344*.273,106-786*.273,736*.273,816*.273);
 effect(true);return canvas
}
function board(titles,w,rows=1){
 const h=Math.round(w*H/W/2)*2,bar=46,c=createCanvas(titles.length*w,rows*h+bar),ctx=c.getContext('2d');
 ctx.fillStyle='#1b1530';ctx.fillRect(0,0,c.width,c.height);
 ctx.fillStyle='#ffe6c5';ctx.font='bold 21px "Microsoft YaHei"';ctx.textAlign='center';
 titles.forEach((title,i)=>ctx.fillText(title,(i+.5)*w,31));
 return {c,put(i,j){ctx.drawImage(canvas,w*i+1,bar+j*h,w-2,h-1)}}
}
const stages=board(['展翼','上沿内扣','合翼'],516,2);
const checks=board(['Astra','Lord'],450,7);
for(const [i,f] of [7,13,19,24,31,43,53].entries()){
 const t=f/60,paint=frame(t);
 for(let s=0;s<2;s++){
  render(t,characters[s](f),paint);
  checks.put(s,i);if([1,2,4].includes(i))stages.put([1,2,4].indexOf(i),s)
 }
}
for(const [file,item] of [['compare',stages],['timing',checks]])fs.writeFileSync(out+file+'.png',item.c.toBuffer('image/png'));
if(process.argv.includes('--still'))process.exit(0);
function video(name,canvas){
 const proc=spawn(ffmpeg,['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s',canvas.width+'x'+canvas.height,'-r','60','-i','-','-an','-c:v','libx264','-preset','veryfast','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',out+name+'.mp4'],{stdio:['pipe','inherit','inherit']});
 const done=once(proc,'close');
 return {async add(){if(!proc.stdin.write(canvas.data()))await once(proc.stdin,'drain')},async close(){proc.stdin.end();if((await done)[0])throw Error(name)}}
}


const ffmpeg='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const pair=board(['Astra','Lord'],752),movie=video('pair',pair.c);
for(const sample of characters)for(let i=-65;i< -12;i++)sample(i);
for(let f=-12;f<79;f++){
 const t=f/60,paint=frame(t);
 for(let s=0;s<2;s++){
  render(t,characters[s](f),paint);pair.put(s,0)
 }
 await movie.add()
}
await movie.close();

{
 const name='pair';
 execFileSync(ffmpeg,['-loglevel','error','-y','-i',out+name+'.mp4','-filter_complex',
  '[0:v]split[a][b];[b]setpts=2.5*PTS,fps=60[slow];[a][slow]concat=n=2:v=1:a=0,fps=60[v]',
  '-map','[v]','-an','-c:v','libx264','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',out+name+'-replay.mp4'])
}
