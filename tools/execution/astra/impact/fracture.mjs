// The first smaller accent is a split printed across the disk.
// The second radiates out from the same physical spot, after the recoil.
import {X,Y,W,H,PI,TAU,sin,cos,frame,ease,disc,star,lines,field,flare,seq,print,hash,colors as p,oval} from './graphics.mjs';
import {shatter,beetle} from './beetle.mjs';
import {corona,tracks} from './occultation.mjs';
export const slant=-.398;
function split(g,q,ink,alpha=1){
 frame(g,0,0,slant);
 const length=[192,960,1140,1470,855,1130,1290][q];
 const width=[3.8,4.2,6.8,3.5,2.45,1.95,1.2][q];
 g.globalAlpha*=alpha;
 lines(g,[-length,0,-74,-width*.9,4,-width*.7,length,0,59,width*.55,-142,width],ink);
 lines(g,[-length*.28,-9,-length*.06,-10,-length*.055,-11],ink);
 lines(g,[length*.04,9,length*.36,5,length*.098,11],ink);
 g.restore()
}
export function paperBurst(g,img,z=1,angle=0,opacity=1){
 print(g,img,0,0,1385*z,790*z,angle,opacity,.534,.49)
}
export function shards(g,q,ink,alternate){
 const travel=[1,1.14,1.18,1.23,1.28,1.34,1.36,1.68,2.08,2.61,3.65,4.61,6,8,10.1][q];
 if(!travel)return;
 for(let i=0;i<29;i++){
   const r=(87+hash(i+20)*121)*travel;
   const angle=slant+PI*(i%2)+(hash(i+117)-.5)*(.48+q*.082);
   const a=(7+15*hash(i+300))*(.45+.08*q);
   frame(g,cos(angle)*r,sin(angle)*r,angle+q*(hash(i+31)-.5)*.32);
   lines(g,[-a,0,1,-a*.183,a,0,a*.34,a*.21,-a*.04,a*.23],alternate&&i%4===0?alternate:ink);
   g.restore()
 }
}
export function firstBreak(g,t,kind,m){
 const q=t-14,isBrush=kind==='brush',regal=kind==='regalia';
 const {burst:b}=m;
 const n=q===2,ink=n?p.white:p.void;
 const jx=[0,-8,6,-2,2,0,0][q],jy=[0,-4,3,-1,1,0,0][q];
 field(g,q<1||q>3||n?p.void:q===1?p.white:regal?p.gold:p.violet);
 frame(g,X+jx,Y+jy);
 if(q===0){
   corona(g,m,t,153,kind,.01);
   disc(g,0,0,155,p.void);
   beetle(g,13,{inShadow:true,scale:2.35});
   split(g,q,p.paper);
   star(g,0,0,89,56,p.wheat,slant,.117);
   flare(g,0,0,274,93,'#ffc242',.48);
 }else if(q<=3){
   if(regal){
     // The gilded study trades the rough burst for the same crown in negative.
     print(g,n?b.pale:b.black,0,0,1510,895,-.028,1,.535,.46);
     for(let j=0;j<2;j++)oval(g,0,0,160+q*52+j*86,161+q*52+j*86,ink,3.4-j);
   }else{
     paperBurst(g,n?b.pale:b.rays,1.025+q*.065,-.025*(q-1));
     if(!isBrush)print(g,n?b.pale:b.black,0,0,1490,846,.025,.94,.53,.47)
   }
   shatter(g,q,{negative:n,scale:2.66});
   split(g,q,ink);
   shards(g,q,ink);
 }else{
   const z=[1,1.4,1.81][q-4];
   if(isBrush){
     corona(g,m,12+q,187*z,kind,.21);
   }else if(regal){
     corona(g,m,13,166*z,kind);
   }else{
     const {sun:s}=m;
     print(g,s.dust,0,0,1720*z,1001*z,.14,1,s.cx/s.dust.width,s.cy/s.dust.height)
   }
   // The first broken edge hangs in near darkness. Recede before the blast.
   for(let i=0;i<2;i++){
     frame(g,0,0,slant+i*.036);
     const r=258*z*(1+i*.2);
     oval(g,0,0,r,r*(.28+.13*(q-4)),i?p.violet:p.gold,3-i*1.6);
     g.restore()
   }
   shatter(g,q,{stroke:true,bold:true,scale:2.48});
   split(g,q,p.paper);
   star(g,0,0,[38,18,92][q-4],[26,12,124][q-4],q===6?p.white:p.wheat,slant,.125);
   shards(g,q,p.paper,p.violet);flare(g,0,0,432,18,'#ffac54',.48)
 }
 g.restore()
}
