// Two ranks of four silk arcs. All eight pass behind the disk. The
// orrery closes like the hem of her sleeve, never like a cage.
import {X,Y,frame,star,moon,lines,disc,colors as p,PI,cos,sin,ease,seq,hash,print,flare,oval} from './graphics.mjs';
import {occult} from './penumbra.mjs';
import {stage} from './v005.mjs';
export function fold(g,t,mode){
 if(t>11)return;
 const [r,h,turn,phase,z]=seq(t,[
    [0,931,137,-.051,-.3,1.2],[2,656,166,-.244,.17,1],
    [4,488,193,-.38,.58,.87],[6,377,178,-.47,.99,.76],
    [8,246,157,-.537,1.45,.56],[10,151,132,-.58,1.96,.32],
    [11,108,86,-.62,2.54,0]
 ]);
 const common=mode==='braid',swath=mode==='sash',fabric=mode==='damask'||mode==='glint';
 frame(g,0,0,turn);
 const [met,body,thin,fray]=common?[5.6,24,2.3,2.59]:swath?[5.2,49,4.35,3.25]:[6.6,31,3.6,1.87];
 const width=[met,body,thin,fray];
 for(let side=0;side<2;side++)for(let j=3;j>=0;j--){
   const arc=(swath?1.09:fabric?.884:.947)*PI-.12*j;
   const start=PI*side+phase-j*.134-.088*sin(.6*t+j)+(fabric?(side?.272:-.115):0);
   const xRadius=r+z*j*27.2, yRadius=h+z*j*(swath?34:24.2);
   const contour=(a,d)=>{
      const bias=sin(a*2+.39*t)*z*(common?2.7:swath?18:8);
      return [(xRadius+d)*cos(a),(yRadius+d)*sin(a)+bias]
   };
   const long=width[j]*z*(fabric&&j===1?1.24:1);
   const path=[];
   for(let b=0;b<=95;b++){
     const u=b/95,d=long*sin(PI*u)*(j===1?1+.42*sin(7*u+t*.54):1)+(fabric&&j>0?1.73*z*hash(47*b+9*j)*sin(u*PI):0);
     path.push(...contour(start+arc*u,d))
   }
   for(let b=95;b>=0;b--)path.push(...contour(start+arc*b/95,0));
   const shade=[p.gold,swath?'#42249f':fabric?'#452391':'#331d7e',p.petal,p.wheat][j];
   g.globalAlpha=([1,.88,.84,.67][j])*ease(t,11,7.95);
   lines(g,path,shade);
   if(j===1){
     const run=fabric?start+.68:phase*.82+side*PI+.215;
     for(let n=0;n<8;n++){
       const a=run+(fabric?.064:.068)*n;
       const [x,y]=contour(a,z*(fabric?10:5));
       const k=z*(n===2?10.6:n<2?2:fabric?7.21:4.25);
       if(n===2)star(g,x,y,1.33*k,1.56*k,p.paper,-turn,.174);
       else if(n>2)moon(g,x,y,k,(n-5)*.387,p.paper,-turn);
       else disc(g,x,y,k,p.gold)
     }
   }
   if(j===1&&fabric){
     // A narrow selvage with one point of white fringe per stitch.
     for(let i=0;i<64;i++){
       const u=(i+.24)/64,a=start+u*arc;
       const edge=long*sin(PI*u)*(1+.42*sin(7*u+t*.54));
       const [x,y]=contour(a,edge*.91);
       if(u<.19||u>.8||edge<11)continue;
       disc(g,x,y,1.39*z,p.wheat)
     }
   }
   if(j===0&&!common){
     const th=side*PI+phase+.551+PI*.538+(fabric?-.093+.12*side+.164*t:0);
     const [x,y]=contour(th,z);
     const s=z*(fabric?(side?.68:.52)*ease(t,6,3.41):1);
     star(g,x,y,s*33,s*53,p.gold,-turn,.13);
     star(g,x,y,s*23,s*43,p.paper,-turn,.108)
   }
 }
 g.restore()
}
export function drawing(g,m,f,mode){
 const t=stage[f][1];
 if(mode==='base'){occult(g,t,m);return}
 const band=(g,t)=>{
   if((mode==='hem'||mode==='damask')&&t<8.6){
     const d=ease(t,0,8.65),w=1975-237*d,h=723-279*d;
     for(let j=0;j<2;j++){
       const im=m.foil[j];
       const veil=mode==='damask';
       const a=veil?.234-.324*d+.01*j:-.03-.455*d-.139*j;
       const lift=veil?(j===0?136:-160)*(1-.44*d):0;
       const fade=veil?.43*(1-ease(t,-2,6)):1-d;
       print(g,im.color,0,lift,w,h,a,.56*fade,.503,.546);
       print(g,im.gilt,0,lift,w,h*.79,a-.012,.51*fade,.503,.546)
     }
   }
   fold(g,t,mode==='pearl'||mode==='arc'?'glint':mode);
 };
 occult(g,t,m,false,null,band);
 if(t>7.1&&t<13.1&&(mode==='pearl'||mode==='arc'))bead(g,t,mode)
}
// Last bit of sunlight. Brief travel across the exposed edge. Leave
// one empty exposure between this and the central flash.
export function bead(g,t,mode){
 const [r,a,span,power]=seq(t,[[7.1,190,3.89,1.95,0],[8.4,184,3.47,1.23,.68],
        [9.44,180,3.14,1.14,1],[10.49,178,2.94,.92,1.14],[11.65,177,2.77,.41,.84],
        [12.22,176,2.74,.19,.33],[13,176,2.72,0,0]]);
 if(power<=0)return;
 frame(g,X,Y);
 const x=r*cos(a),y=r*sin(a);
 if(mode==='arc'){
   oval(g,0,0,r+2,r+2,p.wheat,power*4,0,a-span*.25,a+span*.74);
   for(let j=0;j<12;j++){
     const q=a+j*.046*span;
     disc(g,(r+4)*cos(q),(r+4)*sin(q),power*(1.61+hash(j+33)*7.2)*(1-.057*j),j%3?p.paper:p.gold);
   }
 }
 flare(g,x,y,126*power,66*power,'#ff923e',.69);
 flare(g,x,y,223*power,4*power,'#ffe7be',.69);
 frame(g,x,y,a);
 flare(g,0,0,29*power,84*power,'#ffe498',.88);
 disc(g,0,0,8.6*power,p.white);
 star(g,0,0,42*power,63*power,p.paper,0,.19);
 star(g,0,0,82*power,33*power,p.white,-a,.11);
 g.restore();g.restore()
}
