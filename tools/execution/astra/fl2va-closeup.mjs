// Shared compositing for the two H3 close-ups. Timings are relative to v005 F52.
import fs from 'node:fs';
import {spawnSync,spawn} from 'node:child_process';
import {once} from 'node:events';
import {createRequire} from 'node:module';
import {orb} from '../../vfx/orrery-orb.mjs';
const {ImageData}=createRequire(import.meta.url)('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const W=1280,H=720;
const root='assets/execution/astra/v015/entry',ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';

const dir=root+'/v005';
const mix=(a,b,t)=>a+(b-a)*t,clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const {sin,PI}=Math;
const rand=n=>{const x=sin(n*42.239+.287)*4786.92;return x-Math.floor(x)};
const ease=(f,a,b)=>smooth((f-a)/(b-a));
function path(rows,f){
 let j=rows.findIndex(a=>a[0]>=f);
 if(j===-1)return rows.at(-1).slice(1);
 if(!j)return rows[0].slice(1);
 const a=rows[j-1],b=rows[j],v=clamp((f-a[0])/(b[0]-a[0]));
 return a.slice(1).map((x,i)=>mix(x,b[i+1],v));
}
const size=W*H*4;
export function readFrames(name,count,folder=dir){
 const result=spawnSync(ff,['-v','error','-i',folder+'/'+name+'.mp4','-vf','scale=1280:720:flags=lanczos','-f','rawvideo','-pix_fmt','rgba','-'],{maxBuffer:330*1024*1024});
 if(result.status!==0||result.stdout.length!==count*size)throw Error('Invalid input '+name);
 return result.stdout;
}
let rise,lower;

export function frame(g,data,k){
 const pixels=new Uint8ClampedArray(data.buffer,data.byteOffset+k*size,size);
 g.putImageData(new ImageData(pixels,W,H),0,0);
}
export async function encode(file,canvas,count,paint){
 if(fs.existsSync(file))throw Error('Output exists: '+file);
 const enc=spawn(ff,['-v','error','-n','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','24','-i','-','-an','-c:v','libx264','-pix_fmt','yuv420p','-crf','14','-movflags','+faststart',file],{stdio:['pipe','ignore','inherit']});
 const done=once(enc,'close');
 for(let f=0;f<count;f++){
  paint(f);
  if(!enc.stdin.write(canvas.data()))await once(enc.stdin,'drain');
 }
 enc.stdin.end();
 if((await done)[0]!==0)throw Error('Video encode failed');
}

export function closeup(g,i,spin){
 const f=52+i;
 if(i>=0){
  if(f<=73)frame(g,rise??=readFrames('rise',22),i);
  else frame(g,lower??=readFrames('lower',56),f-73);
  if(f>=63)drawOrb(g,f,spin);
 }
 streak(g,f);
}
export function light(g,x,y,r,aspect,opacity,color='#ffbf69'){
 g.save();g.translate(x,y);g.scale(1,aspect);g.globalAlpha*=opacity;g.globalCompositeOperation='lighter';
 const a=g.createRadialGradient(0,0,0,0,0,r);
 a.addColorStop(0,color);a.addColorStop(.24,color+'65');a.addColorStop(1,color+'00');
 g.fillStyle=a;g.fillRect(-r,-r,2*r,2*r);g.restore();
}
export function spark(g,x,y,r,angle=0){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(.72*r,r);
 g.beginPath();g.moveTo(0,-1);for(let i=0;i<4;i++){g.quadraticCurveTo(.04,-.06,1,0);g.rotate(Math.PI/2)}
 g.closePath();g.fillStyle='#fff6ce';g.fill();g.restore();
}
// Measured palm positions in a 320 x 180 guide. F73 joins both H3 clips.
const keys=[
 [62,256,-90,27],[63,256,-21,27],[64,262,29,28],[65,265,47,28],
 [66,265,60,28],[67,265,65,28],[68,265,68,28],[70,265,72,28],[73,265,73,28],
 [74,267,80,29],[75,269,87,30],[77,260,92,30],[79,258,94,31],
 [81,255,94,31],[92,254,94,31],[99,254,94,31],[101,244,94,31],
 [102,244,94,31],[103,233,89,31],[105,220,87,32],[107,206,85,32],
 [109,198,83,33],[111,197,80,33],[115,196,80,33],[128,196,80,33]];
function drawOrb(g,f,spin){
 const [x,y,r]=path(keys,f).map(x=>x*4);
 const k=f-73,d=r*72/25;
 const flick=smooth((k-36)/14);
 const phase=8+(f-8)/24+2.25*flick;
 const cover=k>=30,extent=Math.max(d/2,r*(spin?.extent??1));
 const ox=Math.max(0,Math.floor(x-extent)),oy=Math.max(0,Math.floor(y-extent));
 const w=Math.min(W-ox,Math.ceil(2*extent)+1),h=Math.min(H-oy,Math.ceil(2*extent)+1);
 const under=cover?g.getImageData(ox,oy,w,h):null;
 if(spin)spin(g,x,y,r,phase,flick);
 else g.drawImage(orb(phase,8,2,0,null,flick),x-d/2,y-d/2,d,d);
 if(cover){
  // Rotoscope the pale hand against the blue sky as it passes over the rings.
  const top=g.getImageData(ox,oy,w,h);
  for(let i=0;i<under.data.length;i+=4){
    const a=under.data,skin=smooth((a[i]-102)/84)*smooth((a[i]-a[i+2]+86)/65);
    for(let j=0;j<3;j++)top.data[i+j]=mix(top.data[i+j],a[i+j],skin);
  }
  g.putImageData(top,ox,oy);
 }

 const pulse=Math.exp(-(((k-37)/2.35)**2));
 if(pulse>.005){
   const a=x-r*.93,b=y+.13*r;
   light(g,a,b,2.6*r,.85,pulse*.35);light(g,a,b,4.6*r,.027,pulse*.51);
   spark(g,a,b,pulse*r*.44,.16);
 }
}
// A glint skims the same diagonal through the transition to the shoe detail.
function streak(g,f){
 if(f<46||f>61)return;
 const t=(f-46)/15,a=sin(PI*t),x=1600-1830*t;
 g.save();g.translate(x,568-.226*(x-625)-590*ease(f,55,62));g.rotate(-.22+.08*t);
 const r=130*a;
 light(g,0,0,r,1,.55*a);light(g,0,0,560*a,.013,.77*a);
 spark(g,0,0,29*a,.14);
 for(let i=0;i<36;i++){
   const u=rand(i+29)*480;
   g.globalAlpha=a*rand(i+15);spark(g,u,-rand(i+212)*u*.29,7*rand(i+18),.15);
 }
 g.restore();
}
