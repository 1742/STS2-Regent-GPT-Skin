// Astra v011. Run from repository root. No reference video is loaded.
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {canvas} from './fl2va-v006.mjs';
import {outline} from './rock-beetle.mjs';
import {makeApproach} from './fl2va-v008.mjs';
import {encode,light} from './fl2va-closeup.mjs';
const {Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const {draw,hit}=makeApproach(12,{peak:30,reach:2.25});
const dir=process.argv[2]??'assets/character/execution/fl2va/v011';
fs.mkdirSync(dir,{recursive:true});
const W=1280,H=720,g=canvas.getContext('2d'),X=654,Y=338;
const {PI,cos,sin,exp}=Math,tau=PI*2;
const paper='#fff7e8',ink='#211438',night='#100c2a',lilac='#a684eb',gold='#f5b14c',sun='#ffe59b';
const mix=(a,b,t)=>a+(b-a)*t;
function ease(t,a,b){const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
function rand(i){const v=sin(i*419+.44)*382.97;return v-Math.floor(v)}
function polar(r,a){return [r*cos(a),r*sin(a)]}
function fill(c){g.fillStyle=c;g.fill()}
function stroke(c,w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
function shape(points,c,w){
 g.beginPath();for(const p of points)g.lineTo(...p);
 if(w)stroke(c,w);else{g.closePath();fill(c)}
}
function disk(x,y,r,c,w=0){
 g.beginPath();g.arc(x,y,r,0,tau);
 if(w)stroke(c,w);else fill(c);
}
function star(x,y,w,h,c,b=.15){
 g.save();g.translate(x,y);g.scale(w,h);g.beginPath();g.moveTo(1,0);
 g.bezierCurveTo(b,.05,.05,b,0,1);g.bezierCurveTo(-.05,b,-b,.05,-1,0);
 g.bezierCurveTo(-b,-.05,-.05,-b,0,-1);g.bezierCurveTo(.05,-b,b,-.05,1,0);fill(c);g.restore();
}
function tone(x,y,r,c,alpha){
 g.save();g.globalAlpha*=alpha;g.beginPath();
 for(let j=-r;j<=r;j+=9)for(let i=-r;i<=r;i+=9){
   const u=1-(i*i+j*j)/(r*r);
   if(u>0){const px=x+i+(j%2)*2;g.moveTo(px+3*u,y+j);g.arc(px,y+j,3*u,0,tau)}
 }
 fill(c);g.restore();
}
// Local study of the left, rock-backed enemy from the 0.2.52 battle still.
// The silhouette, divisions and constellation use the same 100-unit coordinates.
const body=new Path2D(outline);
const nodes=[[5,26],[19,23],[25,-22],[41,-20],[50,-39],[69,-40],[95,-17],[84,19],[97,26],[99,36],[54,21],[53,37],[41,43],[50,5]];
const routes=[[0,1,2,3,4,5,6,7,8,9],[1,13,3],[6,13,10,11,12],[10,7]];
function beetle(dark){
 g.save();g.scale(3.82,3.82);g.translate(-50,-1);
 g.lineJoin='round';g.lineCap='round';
 g.strokeStyle=dark?gold:paper;g.lineWidth=2.5;g.stroke(body);
 g.fillStyle=dark?paper:ink;g.fill(body);g.clip(body);
 shape([[38,-19],[47,-44],[84,-46],[103,-18],[94,0],[58,7],[51,-10]],dark?'#ffcc65':'#513477');
 shape([[50,-40],[68,-20],[94,-28],[78,-48]],dark?sun:'#7653a3');
 shape([[68,-20],[95,-28],[104,-20],[78,-12]],dark?gold:'#382454');
 shape([[40,-21],[59,5],[61,-11],[49,-41]],dark?gold:'#382454');
 shape([[5,-13],[27,-26],[20,9],[9,16]],dark?'#ffbf56':'#412560');
 shape([[29,-25],[25,-11],[26,6],[47,9],[59,4],[70,5],[102,-11]],dark?ink:lilac,.65);
 shape([[48,-17],[44,10],[38,17],[37,28]],dark?ink:lilac,.65);
 shape([[80,27],[75,20],[73,22]],dark?ink:lilac,1.2);
 disk(19,22,8.8,dark?ink:paper);disk(19,22,5.8,dark?gold:ink);
 star(19,22,2.8,4.6,dark?ink:sun);
 g.restore();
}
function stars(t){
 g.save();g.globalAlpha*=ease(t,13,21);
 const sc=3.82*(1+.08*sin(ease(t,14,40)*PI));
 g.scale(sc,sc);g.translate(-50,-1);
 const ghost=ease(t,15,24)*(1-ease(t,30,41));
 if(ghost){
   g.save();g.globalAlpha*=ghost*.84;g.setLineDash([.65,1.4]);g.lineWidth=.34;
   g.strokeStyle=lilac;g.stroke(body);g.restore();
 }
 for(const route of routes){
   g.beginPath();g.moveTo(...nodes[route[0]]);
   for(let j=1;j<route.length;j++){
     const [x,y]=nodes[route[j-1]],[u,v]=nodes[route[j]];
     const p=ease(t,14+1.1*j,18+1.1*j);
     g.lineTo(mix(x,u,p),mix(y,v,p));if(p<1)break;
   }
   stroke(sun,.56);
 }
 nodes.forEach(([x,y],i)=>{
   const r=(i===1||i===13?4.5:1.6+.65*cos(.29*t+i))*ease(t,12+rand(i)*5,19+rand(i)*5);
   if(!r)return;
   light(g,x,y,r*3.6,1,.65);
   disk(x,y,r*.5,sun);star(x,y,r,r*1.35,paper);
 });
 g.restore();
}


// Two continuous circles, six interrupted ones. At the eclipse the ellipses
// turn almost edge-on and their tangents intersect at the palm's last point.
function atlas(t,back){
 const meet=ease(t,1,11),release=ease(t,13,32);
 for(let j=7;j>=0;j--){
   const d=j%2?1:-1,q=Math.floor(j/2),major=q===0;
   const R=535+q*78-175*release+102*sin(release*PI);
   const B=R*(.09+q*.038+.31*release+.2*(1-meet));
   const a=d*(.39+q*.18+(1-meet)*.33-release*.24)+.095*release*sin(j+.19*t);
   const offset=d*(B*(1-release)+(1-meet)*97+q*23*(1-release));
   const start=d===1?-PI:0;
   g.save();g.rotate(a);g.translate(0,offset);
   g.globalAlpha*=major ? .91:.46;
   const near=start+(back?PI:0);
   if(!major){g.setLineDash([81,21,32,14,8,22]);g.lineDashOffset=d*14*t}
   g.beginPath();g.ellipse(0,0,R,B,0,near,near+PI);
   stroke(major?(j?'#ffb046':'#e49846'):q===2?'#b699fd':'#ffce78',major?3.2:1.6);
   if(major){
     const s=(.091*t+.83*j)*d;
     for(let n=0;n<8;n++){
       const u=s+n*tau/8;
       if((sin(u)*d>0)!==back)continue;
       const x=R*cos(u),y=B*sin(u);
       if(n%4===0){light(g,x,y,55,1,.88);star(x,y,9,14,paper)}
       else disk(x,y,3.3,gold);
     }
   }
   g.restore();
 }
}
function dial(t,r,alpha){
 g.save();g.globalAlpha*=alpha;g.rotate(t*.019+.16);
 disk(0,0,r,sun,1.5);disk(0,0,r-31,'#d39957',1.1);
 for(let i=0;i<144;i++){
   const a=i*tau/144;
   shape([polar(r-4,a),polar(r-(i%6?10:24),a)],sun,i%6?1.2:3);
   if(i%18===0){
     const [x,y]=polar(r+18,a);star(x,y,7,11,sun);
   }
 }
 g.restore();
}
// Hold the dark cutout for three frames, then eclipse the light field.
function sky(t){
 const shift=ease(t,2,11),p=ease(t,9,20),quiet=ease(t,18,39);
 g.fillStyle=paper;g.fillRect(-X,-Y,W,H);
 if(t<20){
   g.save();g.rotate(-.31+.17*shift);
   for(let j=0;j<48;j++){
     const a=j*tau/48+rand(j)*.065,w=.003+.033*rand(j+53);
     const u=215+190*rand(j+97);
     shape([polar(u,a),polar(935,a+w),polar(935,a-.7*w)],j%6===0?'#5f4391':j%3===0?'#f6c367':'#e3d3f3');
   }
   g.restore();
   tone(-495,-212,253,ink,.48);tone(478,255,262,ink,.48);
   star(0,0,950-180*shift,685-173*shift,ink,.16);
   disk(0,0,202+80*shift,gold);disk(0,0,189+80*shift,paper);
 }
 const r=271+658*p;
 if(shift>0){
   const dx=430*(1-shift);
   g.save();g.beginPath();g.arc(0,0,r,0,tau);g.clip();
   const sky=g.createRadialGradient(dx,0,0,dx,0,685);
   sky.addColorStop(0,'#311e63');sky.addColorStop(.5,'#211449');sky.addColorStop(1,night);
   disk(dx,0,r,sky);
   g.beginPath();g.arc(dx,0,r,0,tau);g.clip();
   for(let i=0;i<320;i++){
     const a=i*2.399963+.002*t,d=(165+640*rand(i))*(1+.21*p);
     const [x,y]=polar(d,a),sz=.8+2.1*rand(i+99);
     if(i%17)disk(x,y,sz*.47,i%2?'#9b89cc':paper);
     else star(x,y,sz*1.8,sz*3,sun);
   }
   g.restore();
 }
 if(t>7){
   const k=ease(t,7,13);
   g.save();g.globalAlpha=k*(1-.19*quiet);
   dial(t,295+146*ease(t,12,24),.95);
   // Lunar phases on the outer ecliptic.
   if(quiet){
     g.save();g.rotate(-.13+quiet*.17);
     g.globalAlpha*=quiet;
     for(const side of [-1,1])for(let j=-2;j<=2;j++){
       const [x,y]=polar(484,.24*j+(side===1?0:PI));
       disk(x,y,16,sun,1.2);
       disk(x,y,13.5,sun);
       if(j!==0){
         g.save();g.beginPath();g.arc(x,y,13.6,0,tau);g.clip();
         disk(x+j*(j*j===1?12:3.2),y,14,'#21134a');g.restore();
       }
     }
     g.restore();
   }
   g.rotate(-.24+.07*quiet);
   for(let j=-4;j<=4;j++){
     g.beginPath();g.ellipse(0,0,714,43+j*j*26,.04*j,0,tau);stroke('#a288de41',1);
   }
   g.restore();
 }
}
function burst(t){
 if(t<10)return;
 const p=ease(t,10,26),fade=1-ease(t,19,32);
 if(!fade)return;
 g.save();g.globalAlpha=fade;
 for(let i=0;i<86;i++){
   const a=tau*rand(i+79),r=(138+655*p)*(.65+.61*rand(i+8));
   const len=rand(i+5)*158+12;
   const w=(i%6 ? .005:.032)*sin(p*PI);
   shape([polar(r,a),polar(r+len,a-w),polar(r+len*1.52,a-.16*w),polar(r+len,a+w)],
     [sun,'#744ca4',paper,'#b7a2f9','#f5b556'][i%5]);
 }
 g.restore();
}
function fragments(t){
 const p=t-12;
 if(p<=0){beetle(t>=10);return}
 const fade=1-ease(p,10,20);
 if(fade<=0)return;
 // Shatter the same cutout along eight radial seams.
 for(let i=0;i<8;i++){
   const a=i*PI/4-.36,b=a+PI/4,m=(a+b)*.5;
   const d=(5*p+1.36*p*p)*(1+.86*rand(i+16));
   g.save();g.globalAlpha=fade;g.translate(...polar(d,m));
   g.translate(...polar(109,m));g.rotate((rand(i+91)-.5)*p*.21);
   g.scale(1+.007*p,cos(.10*p*rand(i)));g.translate(...polar(-109,m));
   g.beginPath();g.moveTo(0,0);g.lineTo(...polar(450,a));g.lineTo(...polar(450,b));g.closePath();g.clip();
   beetle(true);g.restore();
 }
}
function core(t){
 const flash=exp(-(((t-12)/2.18)**2));
 const settle=1-ease(t,1,9);
 const v=1-ease(t,13,21);
 if(!v)return;
 light(g,0,0,142+345*flash,1,.77*v);
 light(g,0,0,630,.013,.69*v);
 star(0,0,(616*flash+78+63*settle)*v,(469*flash+66+58*settle)*v,gold,.105);
 star(0,0,(570*flash+62+52*settle)*v,(412*flash+53+48*settle)*v,'#fffef3',.085);
}

// Four self-drawn paper emblems travel with the rim. White keylines
// are only present in the comparison edition.
const crescent=new Path2D('M 21 -60 C -20 -40 -10 18 31 28 Q 48 33 64 21 C 41 78 -50 77 -60 9 C -68 -39 -26 -74 21 -60 Z');
const crown=new Path2D('M-62 -28 L-27 -9 L0 -55 L26 -9 L63 -29 L48 27 L-48 27 Z M-49 36 H49 V49 H-49 Z');
function emblem(n){
 g.save();g.lineJoin='round';g.lineCap='round';
 function sticker(path,c){
   g.save();g.translate(6,8);g.lineWidth=22;g.strokeStyle='#180b37ae';g.stroke(path);g.restore();
   g.lineWidth=21;g.strokeStyle=paper;g.stroke(path);g.fillStyle=c;g.fill(path);
   g.lineWidth=5;g.strokeStyle=ink;g.stroke(path);
 }
 if(n===0){
   sticker(crescent,gold);star(29,-22,30,41,paper);
   star(29,-22,22,30,ink);star(29,-22,12,18,lilac);
   disk(-33,13,11,'#df793d');disk(-16,33,6,'#df793d');
 }else if(n===1){
   const p=new Path2D();p.arc(0,0,51,0,tau);
   sticker(p,lilac);
   for(const [col,w] of [[paper,25],[ink,14],[gold,6]]){
     g.beginPath();g.ellipse(0,0,84,18,0,-.85,PI+.85);stroke(col,w);
   }
   star(-10,-25,11,15,paper);star(-26,-13,4,6,sun);
 }else if(n===2){
   sticker(crown,gold);
   star(0,-2,15,24,ink);star(0,-2,7,13,paper);
   for(const k of [-1,1])disk(33*k,6,5,ink);
 }else{
   const compass=new Path2D();
   for(let i=0;i<16;i++){
     const r=i%2?25:i%4?42:64;
     compass.lineTo(...polar(r,tau*i/16));
   }
   compass.closePath();sticker(compass,lilac);
   disk(0,0,16,ink);star(0,0,10,15,sun);
 }
 g.restore();
}
function badges(t){
 const poses=[[-461,-164,-.24,1.14],[439,167,-.36,1.3],[399,-222,.27,.96],[-389,204,.15,.85]];
 poses.forEach(([x,y,angle,size],i)=>{
   const delay=[0,1,3,2][i],p=ease(t,1+delay,6+delay),q=ease(t,13+delay,23+delay);
   if(!p||q===1)return;
   const r=1+.31*(1-p)+1.26*q;
   const v=p*size*(1+.16*sin(PI*p)+.76*q);
   g.save();g.translate(r*x,r*y+13*sin(.27*t+i));
   g.globalAlpha=1-ease(q,.78,1);g.rotate(angle+(i%2?1:-1)*(.45*(1-p)+q*.75+.05*sin(.33*t)));
   g.scale(v,v);emblem(i);g.restore();
 });
}


function impact(t,stickers){
 t=Math.max(0,t-2);
 g.save();g.translate(X,Y);
 sky(t);burst(t);
 atlas(t,true);
 stars(t);fragments(t);
 atlas(t,false);core(t);
 if(stickers)badges(t);
 g.restore();
}
const count=44;
const film=(f,stickers)=>f<hit?draw(f):impact(f-hit,stickers);
await encode(dir+'/joined.mp4',canvas,hit+count,f=>film(f,false));
await encode(dir+'/strike.mp4',canvas,hit+count-102,f=>film(f+102,false));
await encode(dir+'/stickers.mp4',canvas,hit+count-102,f=>film(f+102,true));
const result=spawnSync('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',
 ['-v','error','-n','-i',dir+'/strike.mp4','-i',dir+'/stickers.mp4',
  '-filter_complex','[0:v][1:v]hstack=inputs=2,scale=1600:450:flags=lanczos',
  '-an','-c:v','libx264','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',dir+'/compare.mp4'],
 {stdio:'inherit'});
if(result.status!==0)throw Error('Comparison encode failed');
