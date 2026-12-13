// From repository root: node tools/execution/fl2va-v004.mjs [output.mp4]
import fs from 'node:fs';
import {spawnSync,spawn} from 'node:child_process';
import {once} from 'node:events';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from '../rig/raster.mjs';
import {orb} from '../vfx/orrery-orb.mjs';
const {createCanvas:C,loadImage,ImageData}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const root='assets/character/execution/fl2va',ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const base='assets/character/rig/v040/export/regent-study',read=ext=>fs.readFileSync(base+ext,'utf8');
const skeleton=new S.Skeleton(new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(read('.atlas')))).readSkeletonData(JSON.parse(read('.json'))));
const idle=skeleton.data.findAnimation('idle_loop'),bone=n=>skeleton.findBone(n);
const {raster}=await renderer(base,skeleton,C,loadImage,.5,true,[1360,1680,700,1584]);
const W=1280,H=720,canvas=C(W,H),g=canvas.getContext('2d'),tau=Math.PI*2;
const [game,sky]=await Promise.all(['assets/game/0.2.52/battle.png',root+'/v004/terrace.png'].map(p=>loadImage(p)));
const mix=(a,b,t)=>a+(b-a)*t,clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
function pose(t,p){
 skeleton.setToSetupPose();
 idle.apply(skeleton,-1,t,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 for(const [n,v] of Object.entries({far_upper:11,far_elbow:-6,far_hand:-5,head:2,hair1:-8,hair2:-9,hair3:-5,tail1:-6,left_panel:-4,lock:-5}))bone(n).rotation+=v*p;
 skeleton.updateWorldTransform(S.Physics.update);
 return raster();
}

// The iris starts at the screenshot's palm. Keep the actor at game scale
// until the iris clears the feet. Inverse depth controls projected height.
function camera(f){
 const t=clamp((f-14)/30);
 const s=.273/(1-(1-.273/.881)*(t*t*(2.35-1.35*t)));
 const p=(s-.273)/.608;
 return {s,p,t,x:314+140*p,y:489+207*p};
}
function glow(x,y,r,aspect,opacity,color='#ffbf69'){
 g.save();g.translate(x,y);g.scale(1,aspect);g.globalAlpha*=opacity;g.globalCompositeOperation='lighter';
 const a=g.createRadialGradient(0,0,0,0,0,r);
 a.addColorStop(0,color);a.addColorStop(.24,color+'65');a.addColorStop(1,color+'00');
 g.fillStyle=a;g.fillRect(-r,-r,2*r,2*r);g.restore();
}
function star(x,y,r,angle=0){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(.72*r,r);
 g.beginPath();g.moveTo(0,-1);for(let i=0;i<4;i++){g.quadraticCurveTo(.04,-.06,1,0);g.rotate(Math.PI/2)}
 g.closePath();g.fillStyle='#fff6ce';g.fill();g.restore();
}
function terrace(f){
 const {s,p,t,x,y}=camera(f);
 const rise=162*(1-p);
 // A distant horizon and the upper strip of floor. Continue the reflections
 // below it. Floor marks and the contact shadow have their own projection.
 g.drawImage(sky,0,-rise,W,H);
 g.drawImage(sky,0,sky.height*628/H,sky.width,sky.height*92/H,0,628-rise,W,92+rise);
 const shade=g.createLinearGradient(0,H-rise-90,0,H);
 shade.addColorStop(0,'#36207500');shade.addColorStop(1,'#180f48c8');
 g.globalAlpha=1-smooth((p-.37)/.63);g.fillStyle=shade;g.fillRect(0,H-rise-90,W,rise+90);g.globalAlpha=1;
 const horizon=y-344*s,focus=790,dist=1/s;
 g.save();g.globalAlpha=(1-smooth((p-.46)/.54))*.6;
 // Project points on concentric circles in the horizontal marble plane.
 for(const r of [.48,.5,.83,1.6,1.615,2.2,2.8,3.8]){
   g.beginPath();
   for(let i=0;i<=240;i++){
     const a=tau*i/240,z=dist+r*Math.sin(a);
     if(z<.18)continue;
     const px=x+focus*r*Math.cos(a)/z,py=horizon+344/z;
     if(i===0)g.moveTo(px,py);else g.lineTo(px,py);
   }
   g.strokeStyle=r<.6?'#fff4d1':'#e5b484';g.lineWidth=r===1.6?3:1.2;g.stroke();
 }
 g.restore();
 g.save();g.translate(x,y-3*s);g.scale(1,.12);g.globalAlpha=.55;
 const shadow=g.createRadialGradient(0,0,0,0,0,238*s);
 shadow.addColorStop(0,'#180f49');shadow.addColorStop(1,'#180f4900');
 g.fillStyle=shadow;g.fillRect(-240*s,-240*s,480*s,480*s);g.restore();
 const layer=pose(8+(f-8)/24,smooth(t)),a=bone('orb_anchor');
 g.save();g.translate(x,y);g.scale(s,-s*.45);g.globalAlpha=.16*(1-p);
 g.drawImage(layer,-350,-792);g.restore();
 g.drawImage(layer,x-350*s,y-792*s,680*s,840*s);
 return [x+a.worldX*.5*s+5*p,y-(a.worldY+155)*.5*s-5*p,58*s];
}
function reveal(f){
 const t=clamp((f-7)/16),r=19+1150*t**1.61,angle=-.48+.24*t;
 if(t>=1)return;
 if(f<=7){g.drawImage(game,0,0);return}
 g.save();
 g.beginPath();g.rect(0,0,W,H);g.ellipse(352,329,r,.72*r,angle,0,tau);
 g.clip('evenodd');g.drawImage(game,0,0);g.fillStyle='rgba(17,8,52,'+(.47*smooth(t*2))+')';g.fillRect(0,0,W,H);g.restore();
 g.save();g.translate(352,329);g.rotate(angle);g.scale(1,.72);
 function rim(rad,width,col,a=0,b=tau){
  g.beginPath();g.arc(0,0,rad,a,b);g.lineWidth=width;g.strokeStyle=col;g.stroke();
 }
 rim(r+5,16,'#1b113d');rim(r+16,1,'#fff7cb');rim(r,4,'#ffdc87');rim(r-2,1.4,'#fffff1');
 for(let i=0;i<12;i++){
  const a=i*tau/12+t*.55;
  rim(r+9,3,i%3?'#a994ed':'#f7ce78',a+.018,a+.43);
  g.save();g.rotate(a);star(r+9,0,9+i%3*2);g.restore();
 }
 for(let i=0;i<120;i++){
  const a=i*tau/120-.38*t;
  rim(r+23,i%5?4:12,'#fbe1aa',a,a+1.8/r);
 }
 for(let i=0;i<4;i++){
  const a=t*1.9+tau*i/4;
  rim(.90*r,2,'#fff4c3',a,a+.78);
  glow(.9*r*Math.cos(a),.9*r*Math.sin(a),60,1,.55);
  star(.9*r*Math.cos(a),.9*r*Math.sin(a),16,a);
 }
 g.restore();
}

// Coordinates in a 320 × 180 framing guide, measured on the v003 hand.
const keys=[[0,145,43,13],[4,155,47,14],[8,163,50,16],[10,169,54,17],
 [16,174,56,18],[20,181,57,19],[24,196,59,21],[28,219,64,24],
 [30,230,69,25],[32,245,77,27],[34,251,85,29],[36,253,90,30],
 [40,254,93,31],[48,254,94,31],[55,254,94,31],[60,254,94,31],
 [62,249,94,31],[64,226,94,31],[65,222,91,31],[67,209,82,32],
 [69,208,81,32],[71,205,80,32],[74,204,80,32],[84,204,80,32]];
function track(k){
 const j=keys.findIndex(v=>v[0]>=k);
 const b=keys[j],a=keys[Math.max(0,j-1)];
 return a.slice(1).map((v,i)=>4*mix(v,b[i+1],j?(k-a[0])/(b[0]-a[0]):0));
}
function sphere(f,[x,y,r]){
 const k=f-44,d=r*72/25;
 const flick=smooth((k-66)/13);
 const disc=orb(8+(f-8)/24+1.6*flick,8,2,0,null,flick);
 const cover=k>=65,ox=Math.floor(x-d/2),oy=Math.floor(y-d/2),w=Math.ceil(d)+1;
 const under=cover?g.getImageData(ox,oy,w,w):null;
 g.drawImage(disc,x-d/2,y-d/2,d,d);
 if(cover){
  // Rotoscope the pale hand against the blue sky as it passes over the rings.
  const top=g.getImageData(ox,oy,w,w);
  for(let i=0;i<under.data.length;i+=4){
    const a=under.data,skin=smooth((a[i]-102)/84)*smooth((a[i]-a[i+2]+86)/65);
    for(let j=0;j<3;j++)top.data[i+j]=mix(top.data[i+j],a[i+j],skin);
  }
  g.putImageData(top,ox,oy);
 }
 const sweep=Math.exp(-(((f-44)/2.65)**2));
 if(sweep>.003){
   glow(x,y,350,.72,.28*sweep,'#ebbcff');
   glow(x,y,480,.012,.49*sweep);
   star(x,y,r*.9*sweep,.22);
 }
 const pulse=Math.exp(-(((f-11)/3.2)**2))+.58*Math.exp(-(((k-71)/2)**2));
 if(pulse>.005){
  glow(x,y,5*r,.82,pulse*.64);glow(x,y,8*r,.028,pulse*.65);
  star(x,y,pulse*r*1.6,.16);
 }
}
const footage=spawnSync(ff,['-v','error','-i',root+'/v003/joined.mp4','-vf','scale=1280:720:flags=lanczos','-f','rawvideo','-pix_fmt','rgba','-'],{maxBuffer:330*1024*1024});
const size=W*H*4;
if(footage.status||footage.stdout.length!==85*size)throw Error('Invalid v003 input');
const file=process.argv[2]??root+'/v004/joined.mp4';
if(fs.existsSync(file))throw Error('Output exists: '+file);
const enc=spawn(ff,['-v','error','-n','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','24','-i','-','-an','-c:v','libx264','-pix_fmt','yuv420p','-crf','14','-movflags','+faststart',file],{stdio:['pipe','ignore','inherit']});
const done=once(enc,'close');
for(let f=0;f<129;f++){
 const k=f-44;
 if(k<0){
   const point=terrace(f);
   sphere(f,point);
   reveal(f);
 }else{
   const pixels=new Uint8ClampedArray(footage.stdout.buffer,footage.stdout.byteOffset+k*size,size);
   g.putImageData(new ImageData(pixels,W,H),0,0);
   sphere(f,track(k));
 }
 if(!enc.stdin.write(canvas.data()))await once(enc.stdin,'drain');
}
enc.stdin.end();
if((await done)[0]!==0)throw Error('Video encode failed');
