// Run from project root. The print inserts are sampled from this very shot.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {canvas} from './fl2va-v006.mjs';
import {makeApproach} from './fl2va-v008.mjs';
import {encode,light} from './fl2va-closeup.mjs';
import {createCanvas,W,H,g,body,PI,cos,sin,exp,tau,ink,black,paper,snow,violet,deep,lilac,gold,sun,
 ease,rand,xy,path,stroke,poly,line,oval,star,clear,lens,rays,coda} from './fl2va-impact.mjs';
const {draw,hit}=makeApproach(12,{peak:30,reach:2.25});
const center=[682,354];


// Print a small plate, crush the tones, and dither only the transitions.
// The same two inks cross the cut-ins and surrounding speed lines.
function print(x,y,w,h,n,lo,hi,colors){
 const c=createCanvas(n,Math.round(n*h/w)),u=c.getContext('2d');
 u.imageSmoothingQuality='high';u.drawImage(canvas,x,y,w,h,0,0,n,c.height);
 const frame=u.getImageData(0,0,n,c.height),d=frame.data;
 const palette=colors.map(s=>s.slice(1).match(/../g).map(q=>parseInt(q,16)));
 for(let i=0;i<d.length;i+=4){
   const a=i/4%n,b=Math.floor(i/4/n);
   const l=.28*d[i]+.57*d[i+1]+.15*d[i+2]+14*sin(a*1.4+b*.8)*cos(b*1.4-a*.8);
   [d[i],d[i+1],d[i+2]]=palette[l<lo?0:l<hi?1:2];
 }
 u.putImageData(frame,0,0);return c
}
draw(0);
const tiles=[[200,247,202,254],[706,324,192,166],[915,332,216,156]].map(
 box=>print(...box,49,48,142,[black,violet,paper]));
draw(80);
const eye=print(333,243,351,147,109,40,169,[deep,violet,paper]);
draw(105);
const finger=print(378,124,545,252,96,46,167,[ink,violet,paper]);
function slice(img,x,y,a,w,h,shear,crop){
 g.save();g.translate(x,y);g.rotate(a);
 path([[-w/2+shear,-h/2],[w/2,-h/2],[w/2-shear,h/2],[-w/2,h/2]]);
 g.closePath();stroke(black,5);g.clip();
 g.imageSmoothingEnabled=true;
 const z=Math.max(w/img.width,h/img.height)*crop;
 const u=img.width*z,v=img.height*z;
 g.drawImage(img,-u/2,-v/2,u,v);
 g.restore()
}
function collage(t,inserts){
 const enter=1-ease(t,19,23),out=ease(t,30,36),a=enter+out;
 // Keep the circular corona open. The narrow insets point back to it.
 slice(inserts?.eye??eye,247-314*a-2*(t-25),571+171*a,-.463,498,89,26,1.19);
 slice(inserts?.finger??finger,1142+293*a,136-141*a,-.465,361,69,10,1.04);
 for(let j=0;j<3;j++){
   const x=[105,221,91][j]-321*a-(t-25)*.95;
   slice(tiles[j],x,[112,133,229][j]-66*a,.012,108,j?81:110,0,1.02);
 }
 // Foreground ink interrupts the photographs in the same radial perspective.
 g.save();g.translate(...center);g.globalAlpha=1-out;
 for(const [angle,width,length] of [[2.59,.015,267],[2.728,.008,261],[3.44,.014,341],[3.647,.01,239],[-.414,.013,310],[-.537,.012,328]]){
   poly([xy(angle,length),xy(angle-width,940),xy(angle+width,940)],black);
 }
 g.restore();
}


// Eight projected orbits. Signed depth decides whether each half passes
// behind the eclipsing disc or between the viewer and the cutout.
function orbits(t,front,scale=1){
 const meet=ease(t,0,14),out=ease(t,18,29),fade=1-ease(t,20,30);
 if(!fade)return;
 g.save();g.translate(...center);
 for(let i=7;i>=0;i--){
   const pair=i>>1,s=i%2?1:-1,main=pair===0;
   const angle=s*(.32+pair*.41+.53*(1-meet)+.13*sin(.2*t)+.65*out);
   const tilt=.32+.48*pair/3+.193*cos(.28*t+i*1.31);
   const r=(main?302:314+pair*31)*(1.13-.21*meet+.24*(1-ease(t,0,5))+2.04*out)*scale;
   const b=r*tilt;
   const start=front?0:PI;
   const u=(7*tau+.84*i+s*(.312*t+1.5*meet+1.95*out))%tau;
   g.save();g.rotate(angle);
   g.globalAlpha=fade*(main?1:front ? .68:.84);
   if(!main){g.setLineDash([50,9,19,12,2,10]);g.lineDashOffset=-s*t*14}
   g.beginPath();g.ellipse(0,0,r,b,0,start,start+PI);
   if(main)stroke(t<9?ink:'#492268',4.4);
   stroke(main?sun:i%3?gold:lilac,main?2.85:1.76);
   g.setLineDash([]);
   for(let j=0;j<(main?8:2);j++){
     const a=u+j*tau/(main?8:2);
     if((sin(a)>0)!==front)continue;
     const x=r*cos(a),y=b*sin(a);
     if(j===0){
       const m=main?13:7;
       light(g,x,y,m*4,1,.79);star(x,y,m,m*1.46,paper);
     }else oval(x,y,main?3.3:2.5,main?3.3:2.5,gold);
   }
   g.restore()
 }
 g.restore()
}
function target(k){
 g.save();g.scale(k,k);g.translate(-50,-1);
 g.lineJoin='round';g.strokeStyle=paper;g.lineWidth=2.1;g.stroke(body);
 g.fillStyle=ink;g.fill(body);g.clip(body);
 poly([[33,-17],[54,-45],[81,-44],[103,-21],[93,-5],[52,3]],'#503379');
 poly([[48,-43],[66,-22],[106,-30],[74,-53]],'#815ea7');
 poly([[12,11],[27,-27],[5,-9]],'#4b2e71');
 line([[44,-27],[51,-42],[66,-22],[93,-29]],lilac,.54);
 line([[27,-23],[26,2],[47,9],[70,5],[100,-10]],lilac,.65);
 oval(19,22,8,8,paper);oval(19,22,5.7,5.7,ink);star(19,22,3.1,4.6,sun);
 g.restore()
}
const twilight={
 sky:['#532584','#211243',black],moon:['#341365','#150d34',black],stars:lilac
};
function sky(t,dark,background=twilight){
 if(!dark&&t<13){
   rays(t,false,t===0,center);
   g.save();g.translate(...center);
   star(0,0,940,672,ink,.15-.1*ease(t,1,14));g.restore()
 }
 if(dark||t>=7){
   g.save();g.globalAlpha=dark?1:ease(t,6,13);
   const sky=g.createRadialGradient(...center,135,...center,714);
   sky.addColorStop(0,background.sky[0]);sky.addColorStop(.48,background.sky[1]);sky.addColorStop(1,background.sky[2]);
   clear(sky);
   for(let i=0;i<202;i++){
     const x=rand(i)*W,y=rand(i+200)*H;
     if(i%19===0)star(x,y,4,6,sun);else oval(x,y,1,1,background.stars)
   }
   g.restore()
 }
}
function eclipse(t,{dark=false,orbitScale=1,compression=0,pulse=0,coreRise=1.25,coreScale,drawOrbits=orbits,background=twilight,discScale=1,rimGlint=true}={}){
 const p=ease(t,1,14),inward=ease(t,13,18);
 const r=206+28*sin(PI*p)-25*inward-24*compression;
 sky(t,dark,background);
 drawOrbits(t,false,orbitScale);
 g.save();g.translate(...center);
 g.scale(discScale,discScale);
 if(pulse){
   light(g,0,0,407,1,pulse,'#ffb957');
   oval(0,0,r+8,r+8,paper,14*pulse);
 }
 const flare=ease(p,.63,1);
 if(flare){
   light(g,0,0,492,1,.62*flare,'#ffae4b');
   g.save();g.globalAlpha=flare;
   for(let j=0;j<146;j++){
     const a=j*tau/146+.022*t,w=.004+.026*rand(j);
     poly([xy(a-w,r-4),xy(a,r+7+74*rand(j+94)**4),xy(a+w,r-4)],j%2?sun:gold);
   }
   g.restore()
 }
 oval(0,0,r+5,r+5,gold);oval(0,0,r,r,paper);
 // The shadow crosses the illuminated face from the right. A narrow ring
 // survives totality. Both centres coincide before the shards separate.
 g.save();g.clip();
 const x=2.04*r*(1-p);
 const shade=g.createRadialGradient(x,0,20,x,0,r);
 shade.addColorStop(0,background.moon[0]);shade.addColorStop(.83,background.moon[1]);shade.addColorStop(1,background.moon[2]);
 oval(x,0,r-6,r-6,shade);g.restore();
 oval(0,0,r+22,r+22,!dark&&t<8?ink:sun,1);
 g.save();g.rotate(-t*.021);
 for(let n=0;n<96;n++){
   const a=n*tau/96;
   line([xy(a,r+22),xy(a,r+(n%6?27:36))],n%6?gold:!dark&&t<9?ink:paper,n%6?1.35:3.3);
 }
 g.restore();
 target(3.44-.42*inward-.39*compression);
 g.restore();
 drawOrbits(t,true,orbitScale);
 g.save();g.translate(...center);
 const spec=flare*(1-ease(t,15,18));
 if(rimGlint&&spec>0){
   g.save();g.scale(discScale,discScale);
   const [u,v]=xy(3.85+.023*t,r-3);
   light(g,u,v,162,1,.99*spec);light(g,u,v,365,.037,.91*spec);
   star(u,v,68*spec,91*spec,paper);
   g.restore();
 }
 const s=coreScale??(1-.72*ease(t,1,7)+coreRise*inward**3+.42*pulse);
 if(s>0){
 light(g,0,0,191*s,1,.91);light(g,0,0,550*s,.019,.89);
 star(0,0,132*s,106*s,gold);star(0,0,112*s,92*s,paper);
 }
 g.restore();
 if(t<=6)lens(.67+2*exp(-t*.49))
}


// Broken marks on two moving scales. Carry the same print over the
// negative space at frame right after the sun expands.
function accents(t){
 g.save();g.translate(...center);
 g.globalAlpha=ease(t,19,22)*(1-ease(t,31,36));
 for(let j=0;j<10;j++){
   const z=(rand(j+41)*.4+(t-19)*.043)%1;
   const r=221+z*z*540;
   const a=[.44,.75,1.95,3.08,5.07,2.97,-.07,3.94,1.33,4.18][j];
   g.save();g.translate(...xy(a,r));g.rotate(.15*sin(t*.21+j));
   const k=12+39*z*z;
   if(j%3===0){
     star(0,0,k*1.5,k,black,.32);
     if(j%2===0)star(0,0,k*.7,k*.75,sun,.25);
   }else if(j%3===1){
     g.rotate(a);oval(0,0,k*1.3,k*.75,ink,k*.13);
     oval(0,0,k*.62,k*.34,ink,k*.13);oval(0,0,k*.15,k*.11,ink)
   }else{
     g.rotate(a);line([[-k*1.3,0],[k*1.3,0]],ink,.16*k);
     for(const m of [-1,0,1])line([[m*k*.59,-k*.53],[m*k*.59,k*.53]],ink,.17*k)
   }
   g.restore()
 }
 g.restore()
}

// Clip the live silhouette in polar sectors, then move each piece on its
// own tangent while the two discs turn into a rapidly expanding corona.
function shards(t,discScale=1){
 const dt=t-19;
 if(dt>11)return;
 for(let j=0;j<8;j++){
   const a=j*PI/4-.32,b=a+PI/4;
   const m=(a+b)/2;
   const distance=(3+6*dt+dt*dt*5.1)*(.65+rand(j+4)*.78);
   g.save();g.translate(...center);g.translate(...xy(m,distance));
   // Match the cutout at the break without shortening its flight.
   g.scale(discScale,discScale);
   g.translate(...xy(m,96));g.rotate(dt*.22*(rand(j+6)-.42));
   g.scale(1-.029*dt,1-.048*dt);
   g.translate(...xy(m,-96));
   path([[0,0],xy(a,420),xy(b,420)]);g.closePath();g.clip();
   target(3.14);
   g.restore()
 }
}
function explode(t,flash=19,{drawOrbits=orbits,coreScale,extraRings=true,discScale=1,inserts}={}){
 const p=ease(t,19,29),u=t-19;
 const mono=t===flash;
 rays(t,true,mono,center,extraRings);
 if(!mono)collage(t,inserts);
 drawOrbits(t,false);
 g.save();g.translate(...center);
 if(extraRings)for(let i=0;i<4;i++){
   const r=181+u*(12+i*9)+u*u*(1.1+i);
   g.save();g.rotate(.12*u);
   if(i>0)g.setLineDash([23,14,72,18,2,4]);
   oval(0,0,r,r,mono?black:i%2?ink:gold,i===0?5:2);
   g.restore();
 }
 for(let i=0;i<65;i++){
   const a=rand(i)*tau,d=103+rand(i+78)*58*u;
   const k=2+11*rand(i+27);
   g.save();g.translate(...xy(a,d));g.rotate(a+.23*u);
   poly([[-k,0],[k,-.37*k],[.44*k,.51*k]],mono?black:[gold,lilac,ink][i%3]);g.restore();
 }
 g.restore();
 shards(t,discScale);
 drawOrbits(t,true);
 const power=1-ease(t,29,36);
 const k=coreScale??((.52+1.12*sin(PI*p)+.59*p)*power);
 const [x,y]=center;
 if(!mono){
   light(g,x,y,167+144*k,1,.99*power,'#ffc052');
   light(g,x,y,740,.051,.85*power);
 }
 star(x,y,174*k,163*k,mono?black:gold,.19);
 star(x,y,158*k,147*k,paper,.185);
 accents(t);
 lens(2.57+1.3*exp(-u*.31));
}
export {center,sky,orbits,eclipse,shards,explode};
export function makeEclipseFilm(impact,endingOrbits=true){
 return function film(f){
   if(f<hit)return draw(f);
   const t=f-hit;
   if(t<36)impact(t);else coda(t,center,endingOrbits);
 };
}
export async function renderEclipse(dir,impact,{endingOrbits=true}={}){
 fs.mkdirSync(dir,{recursive:true});
 const film=makeEclipseFilm(impact,endingOrbits);
 await encode(dir+'/strike.mp4',canvas,72,f=>film(f+102));
 await encode(dir+'/joined.mp4',canvas,174,film);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 await renderEclipse(process.argv[2]??'assets/execution/astra/v015/entry/v013',t=>t<19?eclipse(t):explode(t));
}
