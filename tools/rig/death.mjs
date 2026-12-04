import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const src='assets/character/rig/v010/export/regent-study',out='assets/character/rig/v011/preview/';
fs.mkdirSync(out,{recursive:true});
const rig=JSON.parse(fs.readFileSync(src+'.json')),hurt=rig.animations.hurt;
const sat=x=>Math.min(1,Math.max(0,x)),ease=x=>sat(x)**2*(3-2*sat(x)),ramp=(t,a,b)=>ease((t-a)/(b-a));
function at(keys,t,k){
 const i=keys.findIndex(f=>f.time>=t);
 if(i<=0)return keys[i===0?0:keys.length-1][k];
 const a=keys[i-1],b=keys[i];return a[k]+(b[k]-a[k])*(t-a.time)/(b.time-a.time);
}
// Follow the first recoil into a sustained weight shift, then lower the chin.
// This is a local overlay. Nothing here changes gameplay timing.
const die={bones:{},slots:{blink:{attachment:[{time:.02,name:'half'},{time:.055,name:'shut'}]}}};
for(const [bone,series] of Object.entries(hurt.bones)){
 const dst=die.bones[bone]={};
 for(const [kind,keys] of Object.entries(series)){
  const frames=dst[kind]=[];
  for(let i=0;i<=100;i++){
   const t=i/60,bow=ramp(t,.14,.75),rest=ramp(t,.63,1.46),f={time:t};
   for(const k of kind==='rotate'?['value']:['x','y']){
    let v=at(keys,Math.min(.19,t),k)*(1+.22*bow);
    if(bone==='head')v-=8*bow+1.2*rest;
    if(bone==='chest')v+=k==='value'?-3.7*bow:k==='x'?11*bow:-7*bow;
    if(bone.startsWith('hair'))v+=-3*bow+1.2*rest;
    if(bone.startsWith('tail'))v+=5*bow+2*rest;
    f[k]=+v.toFixed(4);
   }
   frames.push(f);
  }
 }
}
rig.animations.die=die;
fs.writeFileSync(out+'die-overlay.json',JSON.stringify(die));
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(fs.readFileSync(src+'.atlas','utf8')))).readSkeletonData(rig);
const s=new S.Skeleton(data),{raster,c}=await renderer(src,s,C,loadImage,.32,true);
const W=512,H=576,canvas=C(W,H),g=canvas.getContext('2d'),cut=C(W,H),m=cut.getContext('2d');
const apply=(n,t)=>data.findAnimation(n).apply(s,-1,t,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
function pose(t){
 s.setToSetupPose();apply('idle_loop',1+Math.min(t,1.45));if(t>=0)apply('die',t);
 s.updateWorldTransform(S.Physics.update);raster();
}
let seed=3127;
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const tau=2*Math.PI,ink='#e2d9ff',gold='#ffe7ad';
function line(x,y,X,Y,w,color){g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
function star(x,y,r,color){
 g.fillStyle=color;g.beginPath();
 for(let i=0;i<8;i++){const a=i*tau/8,l=i%2?r*.19:r;g.lineTo(x+l*Math.cos(a)*.76,y+l*Math.sin(a))}
 g.closePath();g.fill();
}
function ring(x,y,rx,ry,tilt,phase,span,ticks){
 g.save();g.translate(x,y);g.rotate(tilt);g.strokeStyle=ink;g.lineWidth=1;
 g.beginPath();g.ellipse(0,0,rx,ry,0,phase,phase+span);g.stroke();
 for(let i=0;i<ticks&&i/ticks<span/tau;i++){
  const a=phase+tau*i/ticks,l=i%6?3:10,cs=Math.cos(a),sn=Math.sin(a);
  line(rx*cs,ry*sn,(rx-l)*cs,(ry-l)*sn,i%6?.6:1.2,i%6?ink:gold);
 }
 g.restore();
}
// Use the bowed figure's opaque regions to place the departing stars.
pose(1.5);m.drawImage(c,64,22);
const alpha=m.getImageData(0,0,W,H).data,points=[];
while(points.length<520){
 const x=Math.floor(rand()*W),y=Math.floor(rand()*H);
 if(alpha[(y*W+x)*4+3]<140)continue;
 points.push({x,y,r:.6+rand()**4*4,delay:rand()*.19,dx:(rand()-.5)*118,dy:35+rand()*105});
}
const chart=[[283,69],[250,119],[268,166],[226,199],[178,214],[134,265],[108,319],[152,348],[207,330],[244,367],[224,411],[259,471],[315,445],[355,367],[311,326],[327,242],[299,185]];
const wave=x=>8*Math.sin(x*.061)+5*Math.sin(x*.17)+3*Math.sin(x*.51);
function draw(t){
 g.globalAlpha=1;g.fillStyle='#202336';g.fillRect(0,0,W,H);
 const form=ramp(t,.36,1.45),fade=1-ramp(t,2.39,3.16),sky=form*fade;
 const edge=620-760*sat((t-.83)/1.6);
 g.globalAlpha=.5*(1-ramp(t,.82,1.4));g.fillStyle='#0c0c19';g.beginPath();g.ellipse(274,518,102,9,0,0,tau);g.fill();
 if(sky>0){
  g.globalAlpha=sky*.55;
  ring(256,268,215,215,0,-1.57+.18*t,tau*form*fade,120);
  ring(256,268,232,73,-.53,.55*t,tau*form*fade,84);
  ring(256,268,221,85,.92,-.3*t,tau*form*fade,0);
  g.globalAlpha=sky*.28;g.setLineDash([3,6]);line(256,29,256,506,1,ink);line(22,268,490,268,1,ink);g.setLineDash([]);
 }
 if(edge>-135){
  pose(t);m.clearRect(0,0,W,H);m.drawImage(c,64,22);
  // Break the transition into irregular islands, preserving the silhouette as stardust.
  const img=m.getImageData(0,0,W,H),v=img.data;
  for(let y=Math.max(0,Math.floor(edge-190));y<H;y++)for(let x=0;x<W;x++){
   const i=4*(y*W+x);if(!v[i+3])continue;
   const noise=16*Math.sin(.084*x+.044*y)+18*Math.sin(.12*y-.05*x)+10*Math.sin(.37*x+.23*y)+7*Math.sin(.87*y-.54*x);
   const d=y-edge-wave(x)+noise+.24*(x-256);
   const lit=ramp(d,-73,4),grain=Math.sin(x*72.63+y*37.12)*43758.5;
   const opacity=1-ramp(d+50*(grain-Math.floor(grain)-.5),-35,38);
   for(let k=0;k<3;k++)v[i+k]+=([255,240,212][k]-v[i+k])*lit;
   v[i+3]*=opacity;
  }
  m.putImageData(img,0,0);
  g.globalAlpha=1;g.drawImage(cut,0,0);
 }
 for(const p of points){
  const u=(p.y-edge-wave(p.x))/406-p.delay+.07;
  if(u<0||u>1)continue;
  g.globalAlpha=(1-u)*fade;star(p.x+p.dx*u,p.y-p.dy*u,p.r*(1+u),p.r>2.6?gold:ink);
 }
 for(let i=chart.length-1;i>=0;i--){
  const [x,y]=chart[i],a=ramp(y-edge,-10,55)*(1-ramp(t,2.44+(1-y/H)*.38,2.83+(1-y/H)*.38));
  if(i){const [X,Y]=chart[i-1];g.globalAlpha=a*.8*ramp(Y-edge,-20,30);line(x,y,X,Y,1.25,ink)}
  g.globalAlpha=a;star(x,y,i%3?5:11,i%3?ink:gold);
 }
 const last=ramp(t,.51,.96)*(1-ramp(t,3.36,3.62));
 const r=7+15*ramp(t,2.38,3.09)+17*Math.exp(-(((t-3.34)/.052)**2));
 g.globalAlpha=last;star(283,69,r,gold);star(283,69,r*.41,'white');
 g.globalAlpha=1;
}
const board=C(1536,576),bg=board.getContext('2d');
for(const [i,t] of [.59,1.55,2.39].entries()){draw(t);bg.drawImage(canvas,i*W,0)}
fs.writeFileSync(out+'poses.png',board.toBuffer('image/png'));
if(process.argv.includes('--poses'))process.exit();
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
function run(args){const p=spawnSync(ff,['-y','-loglevel','error',...args],{stdio:'inherit'});if(p.status!==0)throw Error('encode failed')}
const raw='.godot/rig-analysis/death-v011.rgba',fd=fs.openSync(raw,'w');
try{for(let i=0;i<276;i++){draw(i/60-.45);fs.writeSync(fd,g.getImageData(0,0,W,H).data)}}finally{fs.closeSync(fd)}
run(['-f','rawvideo','-pixel_format','rgba','-video_size',W+'x'+H,'-framerate','60','-i',raw,'-pix_fmt','yuv420p','-c:v','libx264','-crf','15','-movflags','+faststart',out+'death.mp4']);
fs.unlinkSync(raw);
run(['-i',out+'death.mp4','-filter_complex','fps=25,scale=384:432:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4','-loop','0',out+'death.gif']);
