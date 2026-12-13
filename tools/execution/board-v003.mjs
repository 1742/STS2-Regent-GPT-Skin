// Run from the repository root. Static storyboard plates, animated game orrery.
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import fs from 'node:fs';
import {orb} from '../vfx/orrery-orb.mjs';
const {createCanvas,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const dir='assets/character/execution/storyboard/v003/';
const sheets=await Promise.all(['lead3','end3'].map(s=>loadImage(dir+s+'.png')));
const W=1280,H=720, fps=60, film=createCanvas(W,H),ctx=film.getContext('2d');
const starts=[0,21,60,75,95,122,142,151,192]; // Editorial timebase 30 fps.
const anchors=[[356,114,38],[445,211,99],null,[609,104,52],[702,55,44],null,null,[486,204,56]];
const tau=2*Math.PI;
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
// Integral of smoothstep. Acceleration changes speed, never the current orbital phase.
const ramp=(f,a,b)=>{const x=(f-a)/(b-a);return x<=0?0:x>=1?f-(a+b)/2:(b-a)*x*x*x*(1-x/2)};
const phase=f=>8+(f+17*(ramp(f,29,41)-ramp(f,151,180)))/30;
function orbit(g,i,f){
 const [x,y,r]=anchors[i],size=r*72/25;
 const disc=orb(phase(f),8,2);
 const touch=i===1?smooth((f-21)/7)*(1-smooth((f-29)/5)):0;
 g.drawImage(disc,x-size/2+9*(1-touch)*(i===1),y-size/2+5*(1-touch)*(i===1),size,size);
 if(i===1)junction(g,387,141,.36*smooth((f-27)/2)*(1-smooth((f-29)/4)));
}
// Glow and core of the projected crossing. No moving star or projectile.
function junction(g,x,y,s){
 if(s<=0)return;
 g.save();g.translate(x,y);g.scale(s,s);
 const glow=g.createRadialGradient(0,0,0,0,0,78);glow.addColorStop(0,'#fffde7');glow.addColorStop(.2,'#ffc87599');glow.addColorStop(1,'#fc994000');
 g.fillStyle=glow;g.fillRect(-78,-78,156,156);
 g.beginPath();g.moveTo(0,-46);
 g.quadraticCurveTo(3,-3,46,0);g.quadraticCurveTo(3,3,0,46);
 g.quadraticCurveTo(-3,3,-46,0);g.quadraticCurveTo(-3,-3,0,-46);
 g.fillStyle='#fffde9';g.fill();g.restore();
}
function projections(g,f,hero){
 const p=smooth((f-96)/24);
 const meet=smooth((f-122)/16);
 const x=428,y=223; // Match the four-point negative shape in the impact plate.
 // Three-dimensional tilted circles under orthographic projection.
 for(const j of [7,6,5,4,3,2,1,0]){
  const sign=j%2?-1:1,primary=j<2;
  const q=primary?0:1+Math.floor((j-2)/2);
  const r=hero?385+q*39:632+q*36;
  const b=hero?142+q*21:84+q*18+6*Math.sin(f*.17+j);
  const angle=sign*(hero?.26+.05*q+.15*(1-p):.36+.08*q+.15*(1-meet));
  const opacity=hero?p*(primary?.82:.42):primary?1:.34;
  if(!opacity)continue;
  g.save();g.lineCap='round';g.globalAlpha=opacity;
  if(hero){
   g.translate(438,234);g.rotate(angle);g.scale(.3+.94*p,.5+.87*p);
  }else{
   g.translate(x,y);g.rotate(angle);
   // Opposing primary arcs become tangent to their respective crossing lines.
   g.translate(0,sign*(b+(1-meet)*139+q*23));
  }
  const a=sign*(f*.16+j*1.9);
  g.beginPath();
  const near=-sign*Math.PI/2;
  g.ellipse(0,0,r,b,0,hero?0:near-1.4,hero?tau:near+1.4);
  if(!primary){g.setLineDash([130+q*23,75,42,46]);g.lineDashOffset=sign*f*18}
  g.strokeStyle=primary?(j?'#ffe4a3':'#fff4cb'):(q===2?'#d2bfea':'#efc991');
  g.lineWidth=primary?(hero?1.65:2.5):1.2;
  if(primary){g.shadowColor='#ffbb60';g.shadowBlur=hero?6:10}
  g.stroke();
  if(primary&&hero){
   g.beginPath();g.arc(r*Math.cos(a),b*Math.sin(a),3.3,0,tau);g.fillStyle='#fff6ce';g.fill();
  }
  g.restore();
 }
 if(!hero)junction(g,x,y,smooth((f-135)/5));
}
function draw(f){
 const i=starts.findLastIndex(n=>n<=f),src=sheets[i>>2];
 const w=src.width/2,h=src.height/2;
 ctx.setTransform(1,0,0,1,0,0);
 ctx.drawImage(src,i%2*w+3,(i%4>=2?h:0)+3,w-6,h-6,0,0,W,H);
 ctx.setTransform(W/830,0,0,H/464,-3*W/830,-3*H/464);
 if(i===4||i===5)projections(ctx,f,i===4);
 if(anchors[i])orbit(ctx,i,f);
}
const samples=[12,42,70,89,119,140,145,172];
const board=createCanvas(1672,940),page=board.getContext('2d');
for(const [i,f] of samples.entries()){
 draw(f);
 const x=i%2*836,y=i%4>=2?470:0;
 page.fillStyle='#19152d';page.fillRect(x,y,836,470);
 page.drawImage(film,x+1,y+1,834,468);
 if(i%4===3)fs.writeFileSync(dir+(i===3?'opening':'return')+'.png',board.toBuffer('image/png'));
}
if(!process.argv.includes('--stills')){
 const ff=spawn('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',
 ['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r',String(fps),'-i','-',
 '-an','-c:v','libx264','-preset','fast','-crf','15','-g','30','-pix_fmt','yuv420p','-movflags','+faststart',dir+'orrery.mp4'],
 {stdio:['pipe','inherit','inherit']});
 const done=once(ff,'close');
 for(let n=0;n<starts.at(-1)*2;n++){
  draw(n/2);
  if(!ff.stdin.write(ctx.getImageData(0,0,W,H).data))await once(ff.stdin,'drain');
 }
 ff.stdin.end();
 const [status]=await done;
 if(status!==0)throw Error('ffmpeg exited '+status);
}
