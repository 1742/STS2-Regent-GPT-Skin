// Run from the project root. Pass a fresh directory to keep both output files.
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {orb} from '../vfx/orrery-orb.mjs';
import {readFrames,frame,encode,light,spark} from './fl2va-closeup.mjs';
const {createCanvas}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const W=1280,H=720,canvas=createCanvas(W,H),g=canvas.getContext('2d');
const dir='assets/character/execution/fl2va/v007';
const out=process.argv[2]??dir;
fs.mkdirSync(out,{recursive:true});
const part=out+'/gesture.mp4',whole=out+'/joined.mp4';
for(const target of [part,whole])if(fs.existsSync(target))throw Error('Output exists: '+target);
const {PI,sin,cos,exp}=Math,tau=2*PI;
const clamp=x=>Math.max(0,Math.min(x,1)),mix=(a,b,t)=>a+(b-a)*t;
function ease(x,a=0,b=1){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
function rand(n){const t=sin(n*98.18+.7)*7735.75;return t-Math.floor(t)}
function track(keys,f){
 const i=keys.findIndex(k=>k[0]>=f);
 if(i<=0)return keys.at(i).slice(1);
 const a=keys[i-1],b=keys[i];
 return a.slice(1).map((v,k)=>mix(v,b[k+1],(f-a[0])/(b[0]-a[0])));
}


// Pixel measurements in 320 x 180 frame guides.
// The palm speeds out through the right edge just before the blink.
const away=[[0,196,80,33],[2,196,80,33],[4,196,79,33],[6,196,79,33],
 [7,201,80,33],[8,205,83,33],[9,209,84,33],[10,229,88,32],
 [11,231,88,32],[12,254,94,31],[14,254,95,31],[17,256,99,32],
 [18,309,119,39],[19,309,119,39],[20,393,148,51]];
function palm(t,point,cover=false){
 const [x,y,r]=point.map(n=>4*n),size=r*72/25;
 // Resume exactly at the v006 final phase. The core remains attached to the palm.
 const image=orb(15.25+(.24*t),8,2);
 const left=Math.floor(x-size/2),top=Math.floor(y-size/2),w=Math.ceil(size)+1;
 const before=cover?g.getImageData(left,top,w,w):null;
 g.drawImage(image,x-size/2,y-size/2,size,size);
 if(cover){
   const after=g.getImageData(left,top,w,w);
   for(let i=0;i<after.data.length;i+=4){
     const p=before.data,k=ease(p[i],102,186)*ease(p[i]-p[i+2],-86,-21);
     for(let j=0;j<3;j++)after.data[i+j]=mix(after.data[i+j],p[i+j],k);
   }
   g.putImageData(after,left,top);
 }
}
function reflection(t,centres,alpha){
 if(alpha<=0)return;
 for(let eye=0;eye<2;eye++){
   const [x,y,rx,ry]=centres.slice(4*eye,4*eye+4).map(n=>n*4);
   g.save();g.translate(x,y);g.rotate(eye ? .18:0);g.scale(rx,ry);
   g.beginPath();g.ellipse(0,0,1,1,0,0,tau);g.clip();
   g.globalAlpha=alpha;
   g.globalCompositeOperation='source-over';
   for(let j=0;j<3;j++){
     const a=[-.48,.72,-1.03][j]+.21*sin(t*.33+j),theta=t*(j===1?-.28:.23)+j*2.2;
     g.save();g.rotate(a);
     const r=.93-.13*j;
     g.lineWidth=.028;g.strokeStyle=j===2?'#fff6c999':'#ffd67bee';
     g.beginPath();g.ellipse(0,0,r,.42,0,theta+.16,theta+5.8);g.stroke();
     g.translate(r*cos(theta),.42*sin(theta));light(g,0,0,.35,1,.57);
     spark(g,0,0,.084,-a);g.restore();
   }
   g.restore();
   const flash=exp(-(((t-6)/2.2)**2))*alpha;
   if(flash>.002){
     light(g,x-rx*.34,y+.19*ry,rx*1.84,.67,flash*.51);
     light(g,x-rx*.34,y+.19*ry,rx*2.16,.022,flash*.91);
     g.save();g.globalAlpha=flash;spark(g,x-rx*.34,y+.19*ry,.31*rx,.18);g.restore();
   }
 }
}
const fx=createCanvas(W,H),h=fx.getContext('2d');
const ink=['#ffd88a','#fff4c4','#c3a2fb','#eeb878','#d4baff','#ecc793','#a898ef','#ffda97'];
// Rotating 3D circles, projected with a small perspective falloff.
// The orbit planes separate in the same order as the gesture. Draw the rear
// projection through a matte computed from the dark indigo sky, then the palm.
function radiance(t,point){
 if(t<=0)return;
 const [px,py]=point.map(n=>4*n);
 const grow=ease(t,0,13),arrive=ease(t,4,18);
 const X=mix(px,633,grow),Y=mix(py,343,grow);
 h.clearRect(0,0,W,H);
 light(h,X,Y,1016*grow,.8,.74*grow,'#6337e3');
 light(h,648,690,903,.54,.91*arrive,'#a456ed');
 for(let j=7;j>=0;j--){
   const p=ease(t,j*.73,12+j*.97);
   if(!p)continue;
   const sign=j%2?-1:1,main=j<2;
   const r=mix(51,[752,694,575,825,482,667,541,770][j],p);
   const a=[-.45,.49,-.17,.09,1.12,-.87,.72,-.68][j]+sign*((1-p)*.85+.09*sin(t*.084+j));
   const tilt=[.36,.38,.66,.23,.56,.59,.44,.62][j]+.06*sin(j+t*.13);
   const dx=cos(a),dy=sin(a),phase=sign*(.074*t+1.63*j)+.28;
   function project(theta){
     const u=cos(theta),v=sin(theta),depth=1+.061*v*p;
     return [X+r*(u*dx-tilt*v*dy)/depth,Y+r*(u*dy+tilt*v*dx)/depth];
   }
   h.save();h.globalAlpha=p*(main ? .99:.78);h.strokeStyle=ink[j];
   const count=main?2:13;
   h.beginPath();
   for(let k=0;k<count;k++){
     const start=phase+tau*k/count,length=main?PI-.07:(k%2 ? .17:.33);
     h.moveTo(...project(start));
     const n=main?120:16;
     for(let u=1;u<=n;u++)h.lineTo(...project(start+length*u/n));
   }
   h.lineWidth=main?2.6:1.56;h.stroke();
   if(main){
     h.globalAlpha*=.15;h.lineWidth=9;h.stroke();h.globalAlpha=p;
     for(let k=0;k<2;k++){
       const [x,y]=project(phase+PI*k);
       light(h,x,y,112,1,.79);light(h,x,y,144,.036,.86);spark(h,x,y,19,.24);
     }
   }else{
     for(let k=0;k<7;k++){
       const [x,y]=project(phase+tau*k/7);
       spark(h,x,y,k===0?11:5.5,phase);
     }
   }
   h.restore();
 }
 // Elliptical currents of stardust whose tangents follow the expanding rings.
 for(let i=1;i<=410;i++){
   const phi=rand(i+48)*tau+t*(.017+rand(i)*.016),r=(175+694*rand(i*4))*grow;
   const x=X+r*cos(phi),y=Y+r*(.51*sin(phi)+(i%2 ? .37:-.37)*cos(phi))+(rand(i+4)-.5)*86;
   const s=rand(i+392)**6;
   h.globalAlpha=(.48+.51*rand(i*7))*grow;
   if(s>.82)light(h,x,y,27,1,.41);
   spark(h,x,y,2+6.2*s,phi);
 }
 h.globalAlpha=1;
 const plate=g.getImageData(0,0,W,H),src=plate.data,layer=h.getImageData(0,0,W,H).data;
 for(let i=0;i<src.length;i+=4){
   const opacity=(1-ease(Math.max(src[i],src[i+1],src[i+2]*.55),22,54))*layer[i+3]/255;
   if(!opacity)continue;
   for(let c=i;c<i+3;c++)src[c]+=layer[c]*opacity*(1-src[c]/255);
 }
 g.putImageData(plate,0,0);
 const burst=exp(-(((t-10)/3.5)**2));
 // Fragments crossing the near sleeve follow a curved path below her gaze.
 const lift=ease(t,5,17);
 g.save();
 for(let j=0;j<2;j++){
   const point=u=>[W*u,(j?513:648)+174*sin((u-.15)*2.85+t*.023+j*.51)-u*u*270];
   g.beginPath();
   for(let n=0;n<=80;n++)g.lineTo(...point(n/80));
   const tint=g.createLinearGradient(0,0,W,0);
   tint.addColorStop(0,'#fff6cda0');tint.addColorStop(.3,'#ffeab405');
   tint.addColorStop(.53,'#edb05900');tint.addColorStop(.87,'#ffdc91cf');tint.addColorStop(1,'#ffeebe59');
   g.globalAlpha=lift*.72;g.lineWidth=j?1.3:2.6;g.strokeStyle=tint;g.stroke();
   for(let i=1;i<86;i++){
     const u=(rand(i+230*j)+t*(.011+.009*rand(i+53)))%1;
     const [x,y]=point(u),z=y+(rand(i+290*j)-.5)*(i%3?66:224);
     const q=rand(i*7+j)**7;
     g.globalAlpha=lift*(.33+.63*rand(i*3+j))*(.28+.72*ease(Math.abs(u-.5),.09,.32));
     if(q>.45)light(g,x,z,24+q*30,1,.68);
     spark(g,x,z,2+8*q,.15);
   }
 }
 g.restore();
 light(g,px,py,222,.78,.42*burst);light(g,px,py,425,.018,.75*burst);
}


const eyeA=[[22,156,105,18,12,247,118,7,10],
 [24,157,102,19,14,252,115,8,12],[26,158,102,19,14,253,115,8,12],
 [28,158,101,19,15,255,114,8,13],[34,158,101,19,15,255,114,8,13]];
const lookup=readFrames('lookup',39,dir);
function look(i){
 frame(g,lookup,i);
 if(i<20)palm(i,track(away,i),i<=10);
 if(i>=22)reflection(i-22,track(eyeA,i),ease(i,21,25)*.82);
}


const retract=readFrames('retract',22,dir);
// During the snap zoom H3 opens her mouth. Use a feathered patch from
// the settled F21 of the same shot at the tracked lower-face landmarks.
const lips=createCanvas(44,32),lc=lips.getContext('2d');
frame(g,retract,21);
lc.drawImage(canvas,586,183,44,32,0,0,44,32);
const feather=lc.createRadialGradient(0,0,10,0,0,16);
feather.addColorStop(0,'#fff');feather.addColorStop(1,'#fff0');
lc.globalCompositeOperation='destination-in';lc.translate(22,16);lc.scale(1.375,1);
lc.fillStyle=feather;lc.fillRect(-16,-16,32,32);
const jaw=[[843,693,4.7],[792,595,3.95],[718,444,3.04],[658,324,2.05],[622,248,1.38]];
const eyeB=[[3,157,100,19,15,255,113,8,13],[4,157,98,19,15,255,112,8,13],
 [5,155,90,18,14,246,103,8,12],[6,152,75,14,11,228,86,7,10],
 [7,145,56,11,9,199,62,6,8]];
const high=[[8,336,107,32],[9,304,82,25],[10,265,65,23],[11,258,63,22],
 [12,254,61,21],[14,250,58,21],[18,248,56,21],[21,248,56,21]];
function back(i,t){
 frame(g,retract,i);
 if(i>=5&&i<=9){
   const [x,y,k]=jaw[i-5];
   g.drawImage(lips,x-22*k,y-16*k,44*k,32*k);
 }
 if(i<8)reflection(t-22,track(eyeB,i),.82*(1-ease(i,3,7)));
 if(i>=8)palm(t,track(high,i));
}

// Screen-right palm holds the core while the much larger projection opens.
const release=[
 [0,248,56,21],[1,251,53,21],[2,258,48,21],[3,258,48,21],
 [4,272,39,20],[5,272,39,20],[6,285,29,19],[7,285,29,19],
 [8,296,22,18],[9,296,22,18],[10,301,18,17],[11,291,17,16],
 [12,286,16,15],[13,278,16,14],[14,273,16,13],[16,266,18,12],
 [20,264,18,12],[30,264,18,12],[38,264,18,12]];
const onset=5;

// Do not repeat the initial hand frame. Trim the duplicate eye hold across
// the two shots, and share one frame at the waist before the arms separate.
const openarms=readFrames('openarms',39,dir);
await encode(part,canvas,88,f=>{
 if(f<31)look(f+1);
 else if(f<50)back(f-28,f+1);
 else{
   const i=f-49;
   frame(g,openarms,i);
   const point=track(release,i);
   radiance(i-onset,point);
   palm(f+1,point);
 }
});

// A stream copy preserves every encoded frame of the already reviewed v006.
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const list=[dir+'/../v006/joined.mp4',part].map(f=>
 "file 'file:"+path.resolve(f).replaceAll('\\','/').replaceAll("'","'\\''")+"'"
).join('\n')+'\n';
const result=spawnSync(ff,['-v','error','-n','-protocol_whitelist','file,pipe','-f','concat','-safe','0','-i','pipe:0','-c:v','copy','-an','-movflags','+faststart',whole],{input:list,stdio:['pipe','ignore','inherit']});
if(result.status!==0)throw Error('Joining clips failed');
