// Local comparison only. All Claude inputs and the resulting review stay in references/.
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
const {createCanvas:C,loadImage,GlobalFonts}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const root='references/astra-idle-b/',cache='.godot/idle-b/',w=520,h=660;
fs.mkdirSync(root,{recursive:true});
const reference=root+'claude.rgba';
async function prepareClaude(){
 const cached='references/astra-claude-motion/idle/';
 const c=C(w,h),g=c.getContext('2d');
 g.imageSmoothingQuality='high';
 let frame;
 if(Array.from({length:200},(_,i)=>fs.existsSync(cached+2*i+'.png')).every(Boolean)){
  frame=i=>loadImage(cached+2*i+'.png');
 }else{
  const dir='../sts-2-fool-claude-skin-references/claude-assets/ClaudeFool/.godot/imported/';
  const read=ext=>fs.readFileSync(dir+fs.readdirSync(dir).find(n=>n.startsWith('fool.')&&n.endsWith(ext)));
  const atlas=new S.TextureAtlas(JSON.parse(read('.spatlas')).atlas_data);
  const data=new S.SkeletonBinary(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(new Uint8Array(read('.spskel')));
  const tex=read('.ctex'),pos=tex.indexOf('RIFF');
  const sk=new S.Skeleton(data),idle=data.findAnimation('idle_loop');
  assert.equal(idle.duration,8);
  const {raster}=await renderer('ref',sk,C,()=>loadImage(tex.subarray(pos,pos+8+tex.readUInt32LE(pos+4))),.5,true,[1400,1120,700,1000]);
  frame=i=>{
   sk.setToSetupPose();idle.apply(sk,-1,i/25,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
   sk.updateWorldTransform(S.Physics.update);
   for(const slot of sk.slots)if(/^(fx_|px_|shadow)|\+/.test(slot.data.name))slot.setAttachment(null);
   return raster();
  };
 }
 const fd=fs.openSync(reference,'w');
 try{
  for(let i=0;i<200;i++){
   g.fillStyle='#202634';g.fillRect(0,0,w,h);
   g.fillStyle='#141a27';g.beginPath();g.ellipse(264,627,83,7,0,0,Math.PI*2);g.fill();
   const img=await frame(i),s=593.6/440;
   g.drawImage(img,282-s*350,627-s*502,img.width*s,img.height*s);
   fs.writeFileSync(fd,g.getImageData(0,0,w,h).data);
  }
 }finally{fs.closeSync(fd)}
}
const options=['现版 Astra','Claude','自然','灵动','舒展'];
const ids=['v041','0.9.9.3','v050','v051','v052'];
function headings(){
 GlobalFonts.registerFromPath('C:/Windows/Fonts/msyh.ttc','Ya');
 const c=C(w*5,84),g=c.getContext('2d');
 g.fillStyle='#141a27';g.fillRect(0,0,c.width,c.height);
 g.textAlign='center';g.textBaseline='middle';
 options.forEach((name,i)=>{
  const x=i*w;
  g.fillStyle=['#c4ccdc','#ffc299','#b7decf','#cbbcff','#f2cbdf'][i];
  g.font='32px Ya';g.fillText(name+'   '+ids[i],x+w/2,42);
  g.fillRect(x+28,80,w-56,4);
 });
 fs.writeFileSync(cache+'heading.png',c.toBuffer('image/png'));
}
function run(args){
 const p=spawnSync(ff,['-loglevel','error','-y',...args],{stdio:'inherit',windowsHide:true});
 if(p.error)throw p.error;assert.equal(p.status,0);
}
const raw=['-f','rawvideo','-pix_fmt','rgba','-s','520x660','-r','25'];
const encode=['-c:v','libx264','-threads','6','-preset','veryfast','-crf','14','-pix_fmt','yuv420p','-g','25','-movflags','+faststart'];
headings();
if(!fs.existsSync(reference)||fs.statSync(reference).size!==w*h*4*200)await prepareClaude();
if(process.argv.includes('--prepare'))process.exit(0);
const input=ids.flatMap((v,i)=>{
 if(i===1)return ['-stream_loop','2',...raw,'-i',reference];
 const file=cache+v+'.rgba';
 assert.equal(fs.statSync(file).size,w*h*4*600);
 return [...raw,'-i',file];
});
const join='[0:v][1:v][2:v][3:v][4:v]hstack=inputs=5:shortest=1[body];[5:v][body]vstack=inputs=2:shortest=1,format=yuv420p[out]';
run([...input,'-loop','1','-framerate','25','-i',cache+'heading.png','-filter_complex',join,'-map','[out]','-frames:v','600',...encode,root+'idle.mp4']);
run(['-i',root+'idle.mp4','-vf','scale=1320:378:flags=lanczos',...encode,root+'game-size.mp4']);
run(['-ss','2.72','-i',root+'idle.mp4','-frames:v','1','-vf','scale=1560:446:flags=lanczos',root+'lineup.png']);
fs.copyFileSync('tools/rig/idle-b-review.html',root+'index.html');
