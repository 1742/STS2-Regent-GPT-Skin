// Shared H3 keying, palm tracking and 24 fps timeline for the return shots.
import fs from 'node:fs';
import {canvas} from './fl2va-v006.mjs';
import {readFrames,frame,encode,light,spark} from './fl2va-closeup.mjs';
import {orb} from '../vfx/orrery-orb.mjs';
import {makeEclipseFilm} from './fl2va-v013.mjs';
import {impact} from './fl2va-v015.mjs';
import {night} from './fl2va-v016.mjs';
import {createCanvas,W,H,g,PI,cos,sin,exp,tau,paper,sun,
 clamp,mix,ease,rand,star,clear} from './fl2va-impact.mjs';

const face=createCanvas(W,H),fc=face.getContext('2d');
// The H3 shots share the same near-black backing. Work in the source
// coordinate system so the foreground, outline and hand track agree.
const mask=new Uint8Array(W*H),stride=W+1,integral=new Uint32Array(stride*(H+1));
function coverage(x,y,r){
 const x0=Math.max(x-r,0),x1=Math.min(W,x+r+1);
 const y0=Math.max(y-r,0)*stride,y1=Math.min(H,y+r+1)*stride;
 return (integral[x1+y1]-integral[x0+y1]-integral[x1+y0]+integral[x0+y0])/
    (255*(x1-x0)*((y1-y0)/stride))
}
function portrait(data,f,edge,eyes,waist){
 frame(fc,data,f);
 const shot=fc.getImageData(0,0,W,H),d=shot.data;
 // Restrict the key to sky tones. Keep eyes and dark costume ink opaque;
 // an erosion rejects the dark halo from the encoded sky at the hair edge.
 const [ex,ey,rx,ry]=eyes;
 for(let y=0;y<H;y++){
   const v=((y-ey)/ry)**2,keepBelt=waist&&y>=waist.top;
   let sum=0;
   for(let x=0;x<W;x++){
     const j=y*W+x,i=j*4;
     const l=Math.max(d[i],d[i+1],.63*d[i+2]);
     const opaque=(v<1&&((x-ex)/rx)**2+v<1)||(keepBelt&&x>=waist.left&&x<waist.right);
     mask[j]=opaque?255:Math.round(255*ease(l,26,57));
     sum+=mask[j];integral[j+y+W+2]=integral[j+y+1]+sum;
   }
 }
 for(let j=0,i=0;j<mask.length;j++,i+=4){
   const x=j%W,y=Math.floor(j/W);
   const outside=coverage(x,y,6);
   if(outside<.055){d[i+3]=0;continue}
   if(outside>.998)continue;
   const interior=coverage(x,y,2);
   const m=Math.max(mask[j]*ease(interior,.13,.69),255*ease(interior,.72,.94));
   const alpha=Math.max(m,255*ease(outside,.057,.183)*edge);
   if(alpha){
     const p=m/alpha;
     d[i]=mix(255,d[i],p);d[i+1]=mix(241,d[i+1],p);d[i+2]=mix(218,d[i+2],p);
   }
   d[i+3]=alpha;
 }
 fc.putImageData(shot,0,0);
 g.drawImage(face,0,0)
}
function track(keys,k){
 const index=keys.findIndex(v=>v[0]>=k);
 if(index<=0)return keys.at(index).slice(1);
 const a=keys[index-1],b=keys[index];
 return a.slice(1).map((v,j)=>mix(v,b[j+1],(k-a[0])/(b[0]-a[0])));
}
function palm(k,phase,point){
 const [x,y,r]=point.map(v=>v*4);
 const arrival=ease(k,1,20),catchLight=exp(-(((k-21)/4)**2));
 const px=mix(1116,x,arrival)-74*sin(arrival*PI);
 const py=mix(96,y,arrival)+112*sin(arrival*PI);
 for(let i=0;i<48&&k<26;i++){
   const q=clamp(arrival-.38*rand(i)),a=i*2.4+.21*k;
   const dust=(.3+rand(i+4))*sin(PI*q);
   const dx=mix(1116,x,q)-74*sin(q*PI)+dust*48*cos(a);
   const dy=mix(96,y,q)+112*sin(q*PI)+dust*58*sin(a);
   g.save();g.globalAlpha=clamp(1-ease(k,17,26))*.88;spark(g,dx,dy,1+dust*6,a);g.restore()
 }
 const size=r*2.88;
 const phaseTime=24*phase/tau+4.7;
 if(k<23){
   const a=1-ease(k,11,22);
   light(g,px,py,240,1,.92*a);
   star(px,py,76*a,88*a,sun);star(px,py,66*a,71*a,paper);
 }
 const appear=ease(k,14,23);
 if(appear){
   const rings=orb(phaseTime,8,2,0,null,0,1+1.29*(1-ease(k,13,24)));
   const w=size*rings.width/288;
   g.save();g.globalAlpha=appear;
   g.drawImage(rings,px-w/2,py-w/2,w,w);
   g.restore();
 }
 light(g,px,py,r*2.32,1,.14+.56*catchLight);
 if(k<30)light(g,px,py,392,.019,.68*catchLight);
}
function foreground(k,phase){
 g.save();g.globalAlpha=ease(k,5,21);
 for(let i=0;i<81;i++){
   const u=rand(i+120),a=phase*(1+i%3)+i;
   const x=u*W+23*sin(a),y=H-((i%3?111:380)*rand(i+8))+41*cos(a);
   const s=(.61+.37*sin(i+.9*cos(a)))*(2+rand(i)*7);
   if(i%8===0)light(g,x,y,5*s,1,.49);
   spark(g,x,y,s,.17*sin(a));
 }
 g.restore()
}
function wash(amount){
 if(amount<=0)return;
 g.save();g.globalAlpha=amount;
 g.fillStyle='#fffefa';g.fillRect(0,0,W,H);g.restore()
}

// In the review movie the return leads to one turn of the live panel.
// The separate loop has no flash and can be repeated on its own.
const endOfPrint=166,first=endOfPrint+3,landing=first+38;
const period=152;
// Use one exposure twice, omit the repeated last pose. The orbital clock
// completes one full cycle in two breaths. No part of the blink runs backwards.
const idleIndex=i=>Math.floor(i/2)%38;

export function makeEnding({dir,eyes,hand,rest,background,overlay,waist}){
 const v18=makeEclipseFilm(t=>impact(t,night,.8,false),false);
 const returning=readFrames('return',39,dir),vigil=readFrames('vigil',39,dir);
 return function ending(f){
  if(f<endOfPrint){
    v18(f);
    wash(ease(f,162,166));
  }else if(f<first)clear('#fffefa');
  else{
    const k=f-first,local=f-landing,phase=tau*local/period;
    const loop=local>=0;
    const i=loop?idleIndex(local):k;
    background(k,phase);
    portrait(loop?vigil:returning,i,.95*ease(k,1,16),track(eyes,loop?38:i),k>=waist?.start&&waist);
    palm(k,phase,track(loop?rest:hand,i));
    foreground(k,phase);
    overlay?.(k,phase);
    wash(1-ease(k,-1,8))
  }
 };
}

export async function renderEnding(options,out=options.dir){
 fs.mkdirSync(out,{recursive:true});
 const ending=makeEnding(options);
 await encode(out+'/ending.mp4',canvas,140,f=>ending(f+143));
 await encode(out+'/loop.mp4',canvas,period,f=>ending(f+landing));
 await encode(out+'/joined.mp4',canvas,landing+period,ending);
}
