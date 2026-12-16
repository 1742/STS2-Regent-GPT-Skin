// Local ink changes during totality. Reuse the eyelash and the two brush
// tails of the existing art. The four-point star still pivots on Astra's pupil.
import {frame,print,TAU,disc,colors as p,ease,seq,transformPixels} from './graphics.mjs';
import {iris} from './v003.mjs';

const lashes=new WeakMap(),brush=new WeakMap();
// The mask shrinks from the heel of the upper lash to its fine edge.
// Keep the solar reflection. Stop the lower tip short of the left motif,
// and knock out the two stray flecks at the crown of the old pupil.
function trace(m,open,side){
 if(!lashes.has(m))lashes.set(m,new Map());
 const cache=lashes.get(m),id=open+'-'+side;
 if(cache.has(id))return cache.get(id);
 const img=transformPixels(m.lash,(data,i,x,y)=>{
   if(data[i+3]<1)return;
   const u=y-368+(x-860)*.039-.00016*(x-830)**2;
   const travel=ease(x,220,1380);
   const threshold=40-open*(1+side*(travel-.5));
   const paper=ease(u,threshold-3.7,threshold)*ease(y,542,537);
   const tail=ease(x,1270,1274)*ease(y,712,708);
   const safety=ease(y,447,455)*ease(Math.abs(x-860),55,50);
   // The original iris outline is fixed. Give its place to the expanding
   // solar limb, keeping the printed oval of the reflection intact.
   const strip=ease(x,1120,1126)*ease(x,1165,1154)*ease(y,440,446);
   const near=ease(x,550,562)*ease(x,606,596)*ease(y,451,459);
   data[i+3]*=Math.max(paper,tail)*(1-safety)*(1-strip)*(1-near)
 });
 cache.set(id,img);
 return img
}
export const unprint=(curve,side=1.07)=>(g,m,[a])=>{
 const [amount]=seq(a,curve);
 const maskEye=trace(m,Math.round(amount*10)/10,side);
 iris(g,{...m,maskEye},8.23+.51*(3+a),true)
};
export const traceThin=unprint([[0,0],[1,0]]);
export const traceLight=unprint([[0,34],[.23,25],[.392,13],[.549,3],[.752,0],[1,0]]);
export const traceBold=unprint([[0,60],[.23,38],[.392,21],[.549,5],[.752,0],[1,0]],.7);
export const traceFast=unprint([[0,52],[.23,24],[.392,5],[.549,0],[1,0]],-1.28);

// Remove the centre line from the extra brush impression. It must read
// as two loose ends of the corona, never as another circular orbit.
function plume(m){
 if(!brush.has(m)){
   const s=m.sun;
   brush.set(m,transformPixels(s.hot,(d,i,x,y)=>{
     if(d[i+3]<1)return;
     const u=(x-s.cx)/s.r,v=(y-s.cy)/s.r;
     const r=Math.hypot(u,v);
     const flow=ease(Math.abs(.75*u-.66*v),.76,1.09);
     d[i+3]*=ease(r,1.04,1.18)*flow
   }))
 }
 return brush.get(m)
}
function tails(g,m,k,gain=1){
 const [a,,,,,r]=k,s=m.sun,tuft=plume(m);
 const [z,wind,alpha]=seq(a,[[0,.96,-.14,0],[.23,.985,-.09,.08],[.392,1,-.035,.21],
      [.549,1.047,.032,.45],[.752,1.13,.057,.87],[1,1.24,.105,.43]]);
 const scale=r*z/s.r;
 print(g,tuft,0,0,tuft.width*scale,tuft.height*scale,wind,alpha*gain,s.cx/tuft.width,s.cy/tuft.height)
}
export function rim(amount=0,gain=0){
 return (g,m,key)=>{
   const [a,,,,,r]=key;
   if(gain)tails(g,m,key,gain);
   const u=ease(a,.57,0);
   const offset=amount*u;
   if(offset<.6)return;
   frame(g,0,0,.54+.78*(1-u));
   g.beginPath();g.arc(0,0,r-.45,0,TAU);g.clip();
   disc(g,0,0,r,p.white);
   disc(g,offset,0,r+.3,p.void);
   g.restore()
 }
}
