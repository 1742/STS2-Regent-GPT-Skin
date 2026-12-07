// Offline selection reel. Run from the repository root after exporting 0.2.0 motion frames.
import fs from 'node:fs';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
import {createRequire} from 'node:module';
const {createCanvas,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const out='assets/vfx/strike/v006/',game='assets/game/0.2.0/';
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
fs.mkdirSync(out,{recursive:true});
const c=createCanvas(1280,720),g=c.getContext('2d'),bg=createCanvas(1280,720),b=bg.getContext('2d');
b.drawImage(await loadImage(game+'idle.png'),0,0);
// Feather a neighbouring strip of the same arena over the baked idle pose. Keep HUD intact.
const patch=b.getImageData(215,259,185,234),src=b.getImageData(410,259,185,234);
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>1-(1-clamp(x))**3;
for(let y=0;y<234;y++)for(let x=0;x<185;x++){
 const a=clamp(Math.min(x/23,(184-x)/17,y/23,(233-y)/5));
 for(let k=0;k<3;k++){const i=(185*y+x)*4+k;patch.data[i]=patch.data[i]*(1-a)+src.data[i]*a}
}
b.putImageData(patch,215,259);
const hero=await Promise.all(Array.from({length:69},(_,i)=>loadImage('.godot/game-build/motion-frames/attack/'+(40+i)+'.png')));
const pi=Math.PI,tau=2*pi,ivory='#fffbe0',gold='#ffd478',blue='#b2caff',violet='#897ac9';
function local(x,y,r,a,fn){if(a<=0)return;g.save();g.translate(x,y);g.rotate(r);g.globalAlpha*=clamp(a);fn();g.restore()}
function poly(p,col){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=col;g.fill()}
function ray(l,w,col){poly([[-l,0],[-w*.7,-w],[w*2,0],[-w*.7,w]],col)}
function star(r,w,col){poly([[r,0],[w,w],[0,r*.72],[-w,w],[-r,0],[-w,-w],[0,-r*.72],[w,-w]],col)}
function glow(r,col,a=1){
 if(r<=0)return;local(0,0,0,a,()=>{const f=g.createRadialGradient(0,0,0,0,0,r);
 f.addColorStop(0,col+'ed');f.addColorStop(.23,col+'78');f.addColorStop(1,col+'00');g.fillStyle=f;g.fillRect(-r,-r,2*r,2*r)})
}
function ring(r,sy,lo,hi,col,w){if(r<=0)return;g.beginPath();g.ellipse(0,0,r,r*sy,0,lo,hi);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function scale(r,phase,n=48){
 for(let i=0;i<n;i++)local(0,0,phase+tau*i/n,1,()=>{g.fillStyle=i%4?gold:ivory;g.fillRect(r,-.55,i%4?3:8,1.1)})
}
function fragments(u,angle,wide,col){
 const p=ease(u/.36);
 for(let i=0;i<31;i++){
  const a=angle+pi*(i%2)+wide*Math.sin(i*4.32),d=(18+((i*37)%83))*p;
  local(Math.cos(a)*d,Math.sin(a)*d,a,1-u/(.19+.22*(i%5)/4),()=>{
   if(i%4===0)star(4,1,ivory);else ray(4+(i%7)*2,1+i%3*.55,i%2?gold:col)
  })
 }
}
function impact(u,angle,col,wide){
 if(u<0)return;
 const flash=clamp(1-u/.17),p=ease(u/.28);
 local(0,0,angle,1,()=>{
  glow(106,col,flash);glow(55,ivory,flash);
  local(0,0,.05,flash,()=>{star(96*flash+12,9*flash, gold);star(76*flash+10,5*flash,ivory)});
  local(0,0,.75,flash*.9,()=>star(48*flash,2,ivory));
  local(0,0,0,1-u/.25,()=>{for(let j=0;j<4;j++)ring(15+54*p,1,j*pi/2+.16,j*pi/2+1.2,col,2.3*(1-p)+.6)})
 });fragments(u,angle,wide,col)
}
// A. A narrow line of sight becomes a single fast-moving spindle.
function transit(t,x,y){
 const u=t-.18,d=Math.hypot(x-350,y-328),a=Math.atan2(y-328,x-350),p=clamp((t-.108)/.072)**1.35;
 local(350,328,a,1-u/.19,()=>{
  const q=clamp(t/.13);
  g.fillStyle='#ffe4a98c';g.fillRect(0,0,d*q,1);
  for(let i=1;i<=5;i++)local(d*i/6,0,0,clamp(q*6-i)*clamp(1-u/.115),()=>{
   ring(9+i,1.85,-1.26,1.26,gold,1);star(i%2?3:5,.8,ivory)
  });
  local(d*p,0,0,clamp(t/.1),()=>{
   glow(43,gold);ray(d*p,4,gold);ray(d*p*.86,1.9,ivory);
   star(14+18*p,4,ivory);
   for(const s of [-1,1])poly([[-8,s*5],[-d*p*.5,s*12],[-34,s*5]],gold)
  })
 });local(x,y,0,1,()=>impact(u,a,gold,.58))
}
// B. A sloping comet enters above the selected enemy. The tail erodes from the sky.
function comet(t,x,y){
 const u=t-.18,a=.74,p=clamp((t-.025)/.155)**2.35;
 local(x,y,a,1,()=>{
  const tail=(55+232*p)*(1-ease(u/.29));
  local(-270*(1-p),0,0,clamp(t/.06)*(1-u/.23),()=>{
   glow(56,blue);ray(tail,15,violet);ray(tail*.94,9,blue);ray(tail*.71,5,ivory);
   for(let i=0;i<19;i++){
    const f=(i*.618+t*1.9)%1;
    local(-tail*f,(i%2?1:-1)*(12+29*f)*(1+.28*Math.sin(i)),0,1-f,()=>ray(9+i%6*5,1.4,i%3?blue:gold))
   }
   local(0,0,-.55+t*3,1,()=>{ring(30,.35,0,tau,gold,1.6);star(23,6,ivory)})
  });
  local(0,0,0,clamp(t/.12)*(1-u/.27),()=>{ring(43+30*ease(u/.27),.29,0,tau,blue,1.8)})
 });local(x,y,0,1,()=>impact(u,a,blue,1.3))
}
// C. The target carries the whole diagram. Two opposing arcs converge on contact.
function eclipse(t,x,y){
 const u=t-.18,q=clamp(t/.18),p=ease(u/.37),r=75-36*q*q+44*p;
 local(x,y,0,clamp(t/.07)*(1-u/.39),()=>{
  g.scale(1,.78);
  glow(89,violet,.54);ring(r,1,0,tau,gold,1.25);scale(r,q*.38+p*.36);
  ring(r-5,1,.15,pi-.15,ivory,1);ring(r-5,1,pi+.15,tau-.15,ivory,1);
  for(let j=0;j<2;j++)local(0,0,(j?1:-1)*(1.4-q*.86+p*.5),1,()=>ring(r+14,.36,0,tau,j?blue:gold,1.6));
  for(let j=0;j<4;j++)local(0,0,j*pi/2+.28,1,()=>{
   local(r+7,0,0,1,()=>star(9,2,gold));
   const d=r*(1-q)+p*r;poly([[d,0],[r,-2],[r,2]],ivory)
  });
  local(0,0,.28,1,()=>star(8+q*13,3,ivory))
 });local(x,y,0,1,()=>impact(u,.28,gold,pi))
}
function draw(mode,far,t){
 g.drawImage(bg,0,0);
 const frame=Math.round(Math.min(t*2.4,t+.21)*50);
 g.imageSmoothingQuality='high';g.drawImage(hero[Math.max(0,Math.min(68,frame))],226,273,176,224.4);
 if(t>=0&&t<.72)[transit,comet,eclipse][mode](t,far?1023:814,far?427:408)
}
const run=args=>{const r=spawnSync(ff,['-loglevel','error','-y',...args],{stdio:'inherit'});if(r.status)throw Error('ffmpeg '+r.status)};
const still=(file)=>fs.writeFileSync(out+file,c.toBuffer('image/png'));
for(let m=0;m<3;m++)for(let far=0;far<2;far++){
 const name='ABC'[m]+(far?'-far':'-near');
 draw(m,far,.164);still(name+'.png');
 if(process.argv.includes('--still'))continue;
 const enc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','60','-i','-','-an','-vcodec','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',out+name+'.mp4'],{stdio:['pipe','inherit','inherit']});
 const done=once(enc,'close');
 for(let i=0;i<108;i++){draw(m,far,(i-18)/60);if(!enc.stdin.write(c.data()))await once(enc.stdin,'drain')}
 enc.stdin.end();if((await done)[0])throw Error(name)
}
if(!process.argv.includes('--still')){
 run(['-ss','2.85','-i',game+'combat.mp4','-t','1.65','-an','-pix_fmt','yuv420p',out+'guard.mp4']);
 const inputs=['A','B','C'].flatMap(k=>['-i',out+k+'-near.mp4']);
 run([...inputs,'-filter_complex',[0,1,2].map(i=>'['+i+':v]crop=960:340:160:160,scale=640:-2[v'+i+']').join(';')+';[v0][v1][v2]vstack=inputs=3,setpts=2*PTS,fps=30,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer','-loop','0',out+'compare.gif'])
}
