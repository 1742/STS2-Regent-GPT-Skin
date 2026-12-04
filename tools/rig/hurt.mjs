import {grounded} from './grounded-hurt.mjs';
const weighted=process.argv.includes('--grounded');
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const src='assets/character/rig/v007/export/regent-study',dir='assets/character/rig/'+(weighted?'v010/':'v009/'),base=dir+'export/regent-study',out=dir+'preview/';
for(const p of [dir+'export',out])fs.mkdirSync(p,{recursive:true});
const rig=JSON.parse(fs.readFileSync(src+'.json'));
for(const ext of ['.atlas','.png'])fs.copyFileSync(src+ext,base+ext);
fs.cpSync('assets/character/rig/v007/parts',dir+'parts',{recursive:true});
// Extra controls above the idle motion have zero setup offsets in v007.
// Positive rotation leans the torso away from the opponent on screen right.
const curves={
 chest:[[0,0,0,0],[.035,4,-24,6],[.085,7.5,-46,9],[.135,6.9,-42,6],[.235,2.6,-17,-2],[.345,-.5,2,-1],[.47,0,0,0]],
 head:[[0,0],[.025,-3],[.072,2],[.115,-2],[.205,-8],[.29,-4],[.39,.55],[.495,0]],
 hair2:[[0,0],[.065,5],[.13,7],[.24,-7],[.32,-8],[.455,1],[.55,0]],
 hair3:[[0,0],[.09,3],[.16,5],[.29,-6],[.36,-4],[.48,1],[.55,0]],
 tail2:[[0,0],[.1,3],[.235,-7],[.32,-5],[.46,1.2],[.55,0]],
 tail3:[[0,0],[.14,4],[.275,-8],[.37,-4],[.49,1],[.55,0]],
 skirtL2:[[0,0],[.135,2.8],[.29,-2],[.45,.35],[.55,0]],
 skirtM2:[[0,0],[.14,1.4],[.30,-1],[.46,.2],[.55,0]],
 skirtR2:[[0,0],[.15,2],[.31,-1.6],[.47,.25],[.55,0]]
};
// Monotone cubic interpolation keeps extrema bounded; sample at 120 Hz for Spine.
function sample(keys,t,j){
 if(t<=0||t>=keys.at(-1)[0])return 0;
 const i=keys.findIndex(k=>k[0]>t)-1,a=keys[i],b=keys[i+1],dt=b[0]-a[0],u=(t-a[0])/dt;
 const slope=(a,b)=>(b[j]-a[j])/(b[0]-a[0]);
 function tangent(n){
  if(!n)return slope(keys[0],keys[1]);
  if(n===keys.length-1)return 0;
  const l=slope(keys[n-1],keys[n]),r=slope(keys[n],keys[n+1]);
  return l*r>0?2*l*r/(l+r):0;
 }
 return (1-u*u*(3-2*u))*a[j]+u*u*(3-2*u)*b[j]+dt*u*(1-u)*((1-u)*tangent(i)-u*tangent(i+1));
}
const round=x=>+x.toFixed(5);
function clip(hits){
 const bones={},attachment=[];
 for(const [name,keys] of Object.entries(curves)){
  const translate=name==='chest',b=bones[name]={rotate:[]};if(translate)b.translate=[];
  for(let f=0;f<=hits.at(-1)+66;f++){
   const v=[1,2,3].map(j=>{
    if(j>1&&!translate)return 0;
    let value=0;
    for(const h of hits){
     if(f<h)break;
     const t=(f-h)/120,u=Math.min(1,t/.09);
     // Keep the outgoing displacement at impact. Fade its residual as the next impulse rises.
     value=sample(keys,t,j)+value*(1-u*u*(3-2*u));
    }
    return round(value*(name.startsWith('skirt') ? 0.16 : name.startsWith('hair') ? 0.58 : 1));
   });
   const time=round(f/120);b.rotate.push({time,value:v[0]});
   if(translate)b.translate.push({time,x:v[1],y:v[2]});
  }
 }
 for(const h of hits)for(const [f,name] of [[1,'half'],[4,'shut'],[20,'half'],[32,null]]){
  if(!hits.some(next=>next>h&&next<=h+f))attachment.push({time:round((h+f)/120),name});
 }
 return {bones,slots:{blink:{attachment}}};
}
if(weighted)grounded(rig);else {rig.animations.hurt=clip([0]);
rig.animations.hurt_triple=clip([0,32,64]);}
for(const ext of ['.json','.spine-json'])fs.writeFileSync(base+ext,JSON.stringify(rig));
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(fs.readFileSync(base+'.atlas','utf8')))).readSkeletonData(rig);
const s=new S.Skeleton(data),idle=data.findAnimation('idle_loop');
const {raster,c,dst}=await renderer(base,s,C,loadImage,.5,true);
const apply=(anim,t,loop)=>anim.apply(s,-1,t,loop,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
function pose(anim,t,clock){
 s.setToSetupPose();apply(idle,clock,true);
 if(anim&&t>=0&&t<anim.duration){
  const eye=s.findSlot('blink'),original=eye.getAttachment();
  apply(anim,t,false);
  // Hand the eyes back to the live idle blink after the expression ends.
  if(t>=anim.duration-(weighted ? .45 : .55-32/120))eye.setAttachment(original);
 }
 s.updateWorldTransform(S.Physics.update);
}
const board=C(1200,880),g=board.getContext('2d');
g.fillStyle='#303342';g.fillRect(0,0,1200,880);
if(!process.argv.includes('--audit'))for(const [i,t] of (weighted?[0,.075,.15,.2,.267,.38,.52,.73]:[0,.05,.09,.15,.2,.27,.34,.53]).entries()){
 pose(data.findAnimation('hurt'),t,.4+t);raster();
 const x=i%4*300,y=Math.floor(i/4)*440;
 g.drawImage(c,x,y,290,400);g.fillStyle='white';g.font='18px Arial';g.fillText(t+' s',x+16,y+420);
}
if(!process.argv.includes('--audit'))fs.writeFileSync(out+'poses.png',board.toBuffer('image/png'));
if(process.argv.includes('--poses'))process.exit();
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
function run(args,input){
 const r=spawnSync(ff,['-y','-loglevel','error',...args],{input,encoding:null});
 if(r.status!==0)throw Error(r.stderr?.toString()||r.error);
}
function vertices(slot){
 const a=slot.getAttachment(),v=new Float32Array(a.worldVerticesLength||8);
 if(a.bones)a.computeWorldVertices(slot,0,v.length,v,0,2);else a.computeWorldVertices(slot,v,0,2);
 return v;
}
function signs(slot){
 const v=vertices(slot),a=slot.getAttachment(),tr=a.triangles||[0,1,2,2,3,0],result=[];
 for(let i=0;i<tr.length;i+=3){
  const [p,q,r]=tr.slice(i,i+3).map(x=>x*2);
  result.push(Math.sign((v[q]-v[p])*(v[r+1]-v[p+1])-(v[q+1]-v[p+1])*(v[r]-v[p])));
 }
 return result;
}
const audit=process.argv.includes('--audit'),bad={};const report={};
for(const [label,name] of [['single','hurt'],['triple','hurt_triple']]){
 const anim=data.findAnimation(name),frames=[],frame=C(600,830),ctx=frame.getContext('2d');
 let foot=0,flips=0,border=0,head=0;
 const eyes=[];
 for(let i=0;i<120;i++){
  const clock=i/60+Number(process.env.HURT_PHASE||0),t=i/60-.4;
  pose(null,t,clock);
  const hx=s.findBone('head').worldX;
  const ref=s.slots.filter(x=>x.getAttachment()&&x.data.name!=='blink').map(slot=>({slot,sign:signs(slot),v:vertices(slot)}));
  const compare=!audit&&(i===0||i===119||i===Math.ceil((anim.duration+.4)*60));
  if(compare)raster();const before=compare?Buffer.from(dst):null;
  pose(anim,t,clock);if(!audit)raster();
  if(compare)assert(before.equals(Buffer.from(dst.buffer,dst.byteOffset,dst.byteLength)));
  head=Math.max(head,hx-s.findBone('head').worldX);
  const eye=s.findSlot('blink').getAttachment()?.name||'open';
  if(eyes.at(-1)?.[1]!==eye)eyes.push([i,eye]);
  for(const {slot,sign,v} of ref){
   const w=vertices(slot);
   const count=signs(slot).filter((x,k)=>sign[k]!==x).length;
   flips+=count;
   if(count)(bad[slot.data.name]??=[]).push(i);
   if(slot.data.name.startsWith('leg_')){
    let p=1;for(let j=3;j<v.length;j+=2)if(v[j]<v[p])p=j;
    foot=Math.max(foot,Math.hypot(v[p]-w[p],v[p-1]-w[p-1]));
   }
  }
  if(audit)continue;
  for(let j=0;j<830;j++)if(dst[j*2400+3]||dst[j*2400+2399])border++;
  for(let j=0;j<600;j++)if(dst[j*4+3]||dst[829*2400+j*4+3])border++;
  ctx.fillStyle='#303342';ctx.fillRect(0,0,600,830);ctx.drawImage(c,0,0);
  frames.push(Buffer.from(ctx.getImageData(0,0,600,830).data));
 }
 report[label]={foot,flips,border,head,eyes};console.log(label,report[label]);if(audit)continue;
 assert.equal(flips+border,0);assert(foot<1);
 run(['-framerate','60','-f','rawvideo','-pixel_format','rgba','-video_size','600x830','-i','pipe:0','-c:v','libx264','-threads','4','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',out+label+'.mp4'],Buffer.concat(frames));
}
if(audit){console.log(bad);assert.deepEqual(bad,{});process.exit()}
run(['-i',out+'single.mp4','-i',out+'triple.mp4','-filter_complex','[0:v][1:v]hstack,scale=720:498:flags=lanczos,fps=30,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4','-loop','0',out+'compare.gif']);
if(weighted)run(['-i','assets/character/rig/v009/preview/triple.mp4','-i',out+'triple.mp4','-filter_complex','[0:v][1:v]hstack,scale=720:498:flags=lanczos,fps=30,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4','-loop','0',out+'revisions.gif']);
fs.writeFileSync(out+'checks.json',JSON.stringify(report,null,2));
