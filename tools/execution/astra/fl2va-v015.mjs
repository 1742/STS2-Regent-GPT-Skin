// Run from the repository root. All distances are pixels on a 1280 x 720 frame.
import {light} from './fl2va-closeup.mjs';
import {pathToFileURL} from 'node:url';
import {g,W,H,PI,tau,sin,cos,ease,star,oval,stroke,paper,sun,ink,lilac,gold} from './fl2va-impact.mjs';
import {center,eclipse,explode,renderEclipse} from './fl2va-v013.mjs';
import {crack} from './fl2va-v014.mjs';

// At t=14 both discs are concentric. Stop drawing the core AND its glow
// from t=13 through t=15. The two radii share a clock but not a speed.
function radii(t){
 if(t<13){
   const q=1-ease(t,-1,13);
   return {ring:522*q,core:214*q**1.36};
 }
 const dt=Math.max(0,t-15);
 return {ring:18*dt*dt,core:Math.min(366,14*dt**1.56)};
}

// Project a rotating plane for each ring. As the rings fly out they turn
// toward the camera so even the short axes clear the corners of the frame.
const corner=Math.hypot(Math.max(center[0],W-center[0]),Math.max(center[1],H-center[1]));
function drawOrbits(t,front){
 const {ring}=radii(t);
 if(!ring)return;
 const focus=ease(t,0,13),release=ease(t,15,25);
 const width=Math.min(1,ring/119)*(1+1.55*release);
 const metal=t>=21?ink:sun;
 // Once the instrument fits on the face of the disc, its rear arcs
 // surface over the target as a miniature orrery.
 const near=front ? PI*ease(235-ring,0,130):0;
 g.save();g.translate(...center);
 for(let i=7;i>=0;i--){
   const n=i>>1,s=i%2?1:-1,main=n===0;
   const angle=s*(.84+.384*n-.53*focus+.53*release);
   const tilt=.32+.13*n+.095*cos(t*.28+i*1.31);
   const r=ring*(1+.125*n),b=r*(tilt+(.76-tilt)*release);
   if(b>corner+80)continue;
   const start=front?0:PI,end=front?PI+near/2:tau;
   g.save();g.rotate(angle);
   g.globalAlpha=main?1:front ? .77:.92;
   if(!main){
     const step=r/309;
     g.setLineDash([62*step,10*step,14*step,9*step,3*step,9*step]);
     g.lineDashOffset=-t*15*step*s;
   }
   g.beginPath();g.ellipse(0,0,r,b,0,start,end);
   if(near>0){
     const a=tau-near/2;
     g.moveTo(r*cos(a),b*sin(a));g.ellipse(0,0,r,b,0,a,tau);
   }
   if(main)stroke(t>=21?paper:ink,5*width);
   else if(t<21)stroke(ink,3.1*width);
   stroke(main?metal:t>=21?(n===2?ink:gold):(n===2?lilac:gold),(main?3:1.85)*width);
   g.setLineDash([]);
   const turns=main?8:2;
   for(let j=0;j<turns;j++){
     const u=i*.84+s*(t*.33+1.6*focus+release*2.1)+j*tau/turns;
     const phase=(u%tau+tau)%tau;
     if(front ? phase>end&&phase<tau-near/2 : phase<PI)continue;
     const x=r*cos(u),y=b*sin(u);
     if(!j){
       const k=(main?13:7)*Math.min(1,width);
       light(g,x,y,k*4,1,.79);star(x,y,k,1.46*k,paper);
     }else oval(x,y,3*width,3*width,gold);
   }
   g.restore()
 }
 g.restore()
}
export function impact(t,background,discScale,rimGlint,inserts){
 const {core}=radii(t);
 if(t<19){
   // Keep a small pulse on the solar rim, independent of the shrinking star.
   const pulse=[0,.18,1,.85,.42,.14][t]??0;
   eclipse(t===15?14:t,{dark:true,drawOrbits,coreScale:core/132,pulse,compression:.68*pulse,background,discScale,rimGlint});
 }else if(t<21){
   crack(t,{drawOrbits,coreRadius:core,background,discScale});
 }else{
   explode(t,21,{drawOrbits,coreScale:t<25?core/174:undefined,extraRings:false,discScale,inserts});
 }
}
export function renderConvergence(dir,background,discScale=1,{rimGlint=true}={}){
 return renderEclipse(dir,t=>impact(t,background,discScale,rimGlint),{endingOrbits:false});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 await renderConvergence(process.argv[2]??'assets/execution/astra/v015/entry/v015');
}
