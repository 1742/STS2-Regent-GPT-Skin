import {createRequire} from 'node:module';
import {canvas} from './fl2va-v006.mjs';
import {light} from './fl2va-closeup.mjs';
import {outline} from './rock-beetle.mjs';
const {Path2D,createCanvas}=createRequire(import.meta.url)('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const W=1280,H=720,g=canvas.getContext('2d'),body=new Path2D(outline);
const {PI,cos,sin,exp}=Math,tau=PI*2;
const ink='#130b29',black='#090818',paper='#fff7df',snow='#fffbf5',violet='#7540ed',deep='#3c1b8e',lilac='#c6aeff',gold='#ffb237',sun='#ffe290';
const clamp=u=>Math.max(0,Math.min(1,u)),mix=(a,b,p)=>a+(b-a)*p;
function ease(t,a,b){const p=clamp((t-a)/(b-a));return p*p*(3-2*p)}
function rand(i){const v=sin(i*419+.44)*382.97;return v-Math.floor(v)}
const xy=(a,r)=>[cos(a)*r,sin(a)*r];
function path(ps){g.beginPath();for(const p of ps)g.lineTo(...p)}
function fill(c){g.fillStyle=c;g.fill()}
function stroke(c,w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
function poly(ps,c){path(ps);g.closePath();fill(c)}
function line(ps,c,w){path(ps);stroke(c,w)}
function oval(x,y,r,b,c,w=0,a=0){
 g.beginPath();g.ellipse(x,y,r,b,a,0,tau);
 if(w)stroke(c,w);else fill(c);
}
function star(x,y,w,h,c,b=.145){
 g.save();g.translate(x,y);g.scale(w,h);
 g.beginPath();g.moveTo(1,0);
 g.bezierCurveTo(b,.038,.038,b,0,1);g.bezierCurveTo(-.038,b,-b,.038,-1,0);
 g.bezierCurveTo(-b,-.038,-.038,-b,0,-1);g.bezierCurveTo(.038,-b,b,-.038,1,0);
 fill(c);g.restore()
}
function clear(c){g.fillStyle=c;g.fillRect(-80,-80,W+160,H+160)}
// Separate the ink at the edges of the print under hard acceleration.
function lens(power){
 const w=canvas.width,h=canvas.height,s=w/W;
 const frame=g.getImageData(0,0,w,h),d=frame.data,src=d.slice();
 for(let y=0;y<h;y++){
   const top=y*w*4,scan=Math.floor(y/s)%3===1?.963:1;
   for(let x=0;x<w;x++){
     const j=top+x*4,u=x/(w/2)-1,v=y/(h/2)-1,r=u*u+.65*v*v;
     const k=Math.min(Math.round(4*s),Math.round(r*power*s),x,w-1-x)*4;
     const a=scan*(1-.093*r*r);
     d[j]=src[j+k]*a;d[j+1]*=a;d[j+2]=src[j+2-k]*a;
   }
 }
 g.putImageData(frame,0,0);
}
// Radial screen tone, angular rays and a moving astronomical scale.
const dots=createCanvas(W,H);
{
 const c=dots.getContext('2d');c.fillStyle=ink;c.beginPath();
 for(let i=-45;i<45;i++)for(let j=-84;j<84;j++){
   const x=6*i+10*j+640,y=10*i-6*j+360;
   const r=5.45*clamp(Math.hypot((x-675)/632,(y-360)/416)-.42);
   if(r<.3)continue;
   c.moveTo(x+r,y);c.arc(x,y,r,0,tau);
 }
 c.fill();
}
function marks(t,far,mono,showDial){
 const d=far?301:251,c=mono?black:ink;
 g.save();g.rotate(t*.023);
 if(showDial){
   g.setLineDash([10,19]);oval(0,0,d,d,c,3);
   g.setLineDash([]);oval(0,0,d+113,d+113,mono?black:gold,2);
 }
 for(let j=0;j<96;j++){
   const a=tau*j/96,r=d+113;
   line([xy(a,r+1),xy(a,r+(j%4?8:23))],c,j%4?2:5);
   if(j%8===0){
     g.save();g.translate(...xy(a,d+50));g.rotate(-a-t*.023);
     oval(0,0,14,14,c);
     if(j!==0){
       g.save();g.clip();oval(13*sin(j*PI/48),0,13,14,mono?snow:paper);g.restore();
     }
     g.restore();
   }
 }
 g.restore();
 // Three depths of engraved astronomical signs drawing towards the viewer.
 for(let i=0;i<93;i++){
   const a=rand(i+44)*tau,s=(rand(i+940)+.032*t*(1+i%3*.44))%1;
   const r=(far?91:183)+1010*s*s,w=(.18+s*s)*(.55+rand(i+155))*(i%4?20:40);
   g.save();g.translate(...xy(a,r));g.rotate(a);
   const k=mono?black:[gold,ink,deep,ink,paper,ink][i%6];
   switch(i%7){
    case 0:star(0,0,w*2.2,w,k,.24);break;
    case 1:oval(0,0,w*1.31,w*.69,k,Math.max(1,w*.14));oval(0,0,w*.51,w*.26,k);break;
    case 2:poly([[-w,0],[w,-w*.57],[.27*w,0],[w,w*.57]],k);break;
    case 3:oval(0,0,w,w*.31,k);break;
    case 4:for(let n=-1;n<2;n++)line([[w*n*.35,-w*.65],[w*n*.35,w*.65]],k,w*.16);break;
    case 5:star(0,0,w*.52,w,k);star(0,0,w,w*.52,k);break;
    default:oval(0,0,w,w,k,.15*w);line([[-1.6*w,0],[1.6*w,0]],k,.1*w);
   }
   g.restore()
 }
}
function rays(t,far,mono,[x,y],extraRings=true){
 clear(mono?snow:paper);
 if(!mono){
   g.save();g.globalAlpha=.55;g.drawImage(dots,0,0);g.restore();
 }
 g.save();g.translate(x,y);
 const gone=far?ease(t,30,36):0;
 for(let layer=0;layer<4;layer++){
   const count=[20,33,35,92][layer];
   const scale=[.115,.061,.037,.012][layer];
   const c=mono?black:[far?'#a080f5':lilac,violet,ink,black][layer];
   if(layer===2)marks(t,far,mono,extraRings);
   for(let j=0;j<count;j++){
     const id=layer*167+j+90;
     const a=(j+.95*rand(id))*tau/count-.18;
     const q=scale*(.2+rand(id+56));
     const r=(far?36:100)+(far?215:196)*rand(id+73)+gone*(1060+440*rand(id+33));
     const near=r*(1+.24*sin(.4*t+id));
     const color=(!mono&&layer<3&&j%9===1)?gold:c;
     poly([xy(a,near),xy(a-q,1530),xy(a+q*.72,1530)],color);
   }
 }
 g.rotate(.23);
 if(extraRings)for(let k of [-1,1]){
   oval(0,0,885,205+sin(t*.19)*19,mono?black:gold,2.4,k*.52);
 }
 g.restore();
}


function coda(t,center,drawOrbits=true){
 const dark=t<=37,k=ease(t,37,43);
 clear(dark?black:'#120b2c');
 g.save();g.translate(...center);
 if(!dark){
   light(g,0,0,746,1,.49,'#683af3');
   light(g,0,0,290,1,.56);
 }
 for(let j=0;j<157;j++){
   const a=rand(j+4)*tau,r=93+rand(j+57)*1093,w=rand(j+668)**4;
   const [x,y]=xy(a,r);
   if(j%7===1)star(x,y,5+8*w,6+14*w,dark?snow:sun);
   else oval(x,y,1+w,1+w,dark?snow:lilac);
 }
 if(drawOrbits)for(let j=0;j<8;j++){
   const r=122+j*104+40*k;
   g.save();g.rotate(.37+j*.029-.05*k);g.scale(1,.4+j*.043);
   if(j%2)g.setLineDash([6,24]);
   oval(0,0,r,r,dark?snow:j%2?lilac:gold,j%2?2.3:1.4);
   g.restore()
 }
 const q=t===36 ? .31:1-k*.77;
 if(!dark){
   light(g,0,0,599,.023,.81);light(g,0,0,215,1,.78);
   star(0,0,442*q,388*q,gold);
 }
 star(0,0,395*q,364*q,snow,.094);
 g.restore()
}

export {createCanvas,W,H,g,body,PI,cos,sin,exp,tau,ink,black,paper,snow,violet,deep,lilac,gold,sun,
 clamp,mix,ease,rand,xy,path,fill,stroke,poly,line,oval,star,clear,lens,dots,rays,coda};
