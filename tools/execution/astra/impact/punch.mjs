// Two accents. In the first the insect is still on its original ground.
// Actual chips leave only on the second one. The camera never moves the pin.
import {X,Y,W,H,PI,TAU,sin,cos,frame,ease,mix,disc,star,lines,field,seq,print,hash,colors as p,oval,moon,cut,flare} from './graphics.mjs';
import {silk,grit,plume} from './penumbra.mjs';
import {slant,shards,paperBurst} from './fracture.mjs';
import {shatter} from './beetle.mjs';

export function seam(g,r,ink,width=1){
 frame(g,0,0,slant);
 const w=width;
 lines(g,[-r,3,-121,-w,7,-w,r,1,125,w*.85,28,w],ink);
 lines(g,[-r*.62,11,-r*.21,6,-r*.224,7.8],ink);
 lines(g,[r*.12,-9,r*.63,-12,r*.13,-7],ink);
 g.restore()
}
export function splinters(g,u,ink,weight=1){
 // Vary the onset and mass on each side of the vertical. Let the pressure
 // front do the travelling rather than zooming a single finished drawing.
 const data=[
  [-2.89,86,22],[-2.86,74,4],[-2.76,159,6],[-2.29,128,39],[-2.02,166,8],
  [-1.84,96,26],[-1.14,121,6],[-1.009,239,36],[-.984,134,11],[-.733,180,41],[-.63,349,6],
  [-.105,90,4],[-.092,176,21],[.048,251,47],[.62,104,33],[.673,170,6],
  [.855,176,70],[1.084,261,8],[1.49,172,35],[1.525,135,7],[1.88,169,5],
  [2.267,115,54],[2.77,123,12],[2.95,214,9],[3.02,162,84]];
 const h=ease(u,2,8);
 for(const [i,[theta,r,width]] of data.entries()){
   const x=r*(1-.73*ease(u,-.5,3))+(70+279*hash(i+15))*h*h;
   const a=theta+(.15-hash(i+831)*.3)*.078*h;
   frame(g,0,0,a);
   const w=width*weight;
   lines(g,[x,0,977,-w*.56,932,w*.67],ink);
   if(i%3===1){
     lines(g,[x*1.54,-6,951,-w*.74,951,-w*.81],ink);
     lines(g,[x*1.84,-8,951,-w*.97,951,-w*1.015],ink);
   }
   g.restore()
 }
}
export function flashCut(g,t,m,soft){
 const b=m.burst;
 const q=t-14,n=q===2;
 const dark=p.void,paper=p.white;
 const x=[0,-6,4,-1,1,0,0][q],y=[0,-5,4,-2,2,0,0][q];
 const base=n?dark:q===1?paper:'#734bfa';
 const ink=n?paper:dark;
 if(q<=3){
   field(g,base);
   frame(g,X+x,Y+y);
   const zoom=1.04+q*.033;
   paperBurst(g,n?b.pale:b.rays,zoom,.018*(2-q));
   if(q===3){
     // Let the secondary ink enter on its own exposure.
     print(g,b.gold,0,0,1634,920,-.103,1,.533,.457);
     grit(g,m.frost,221,.45,.85)
   }
   splinters(g,2,ink,.68);
   shatter(g,q,{negative:n,scale:2.62});
   seam(g,906,n?dark:base,4.7+q);
   shards(g,q+1,ink);
   g.restore()
 }else{
   const i=q-4,z=[1,1.17,1.44][i];
   field(g,p.void);frame(g,X+x,Y+y);
   grit(g,m.cold,234*z,-.2);
   grit(g,m.rust,199*z,-.13,.83);
   grit(g,m.frost,190*z,-.14,.81);
   plume(g,m,12+q,184*z,.51*i);
   frame(g,0,0,slant);
   for(let j=0;j<3;j++){
     const w=z*(331+j*73);
     oval(g,0,0,w,w*(.27+i*.117),[p.paper,p.gold,p.violet][j],3-j*.9,.042*j);
   }
   g.restore();
   // Fragments of the bright edge print along the same path.
   shards(g,q+1,p.paper,p.gold);
   shatter(g,q,{stroke:true,bold:true,scale:2.56});
   seam(g,[456,701,993][i],p.wheat,1.7);
   flare(g,0,0,305,22,'#f5b84b',.35);
   if(i===2){
     silk(g,0,true);
     star(g,0,0,103,153,p.gold,slant,.131);
     star(g,0,0,82,124,p.white,slant,.124)
   }
   g.restore()
 }
}
export function explodeMono(g,m){
 field(g,p.white);
 frame(g,X-8,Y-3);
 print(g,m.burst.black,0,0,1466,834,0,1,.533,.461);
 splinters(g,1,p.void,2.21);
 grit(g,m.wall,193,.42);
 silk(g,1,true,true);
 shatter(g,7,{scale:2.76});
 shards(g,7,p.void);
 g.restore()
}
