import {forge} from './forge.mjs';
import {rampart} from './rampart.mjs';
import {ink,shade,violet,rose,cream,white,R,ramp,brush} from '../shared/guard-paint.mjs';
const {sin,PI,max,min}=Math;
// A2 uses the identical rank, rise, recoil, floor clipping and withdrawal.
// Only the blade paint and highlights change, using the meteor crystal palette.
export function blades(g,t){
 const {at,poly,glow,point}=brush(g);
 forge(g,t,(g,t,tools)=>{
  function blade(w,h,id,a,seam){
   const n=w>40?id+6:id,q=R(id+41),z=R(id+66);
   // The forge renderer leaves the previous floor particle's alpha active.
   g.globalAlpha=1;
   at(0,0,0,a,()=>{
    const p=(x,y)=>[x*w,-y*h];
    const tip=p(-.15+.32*q,1),left=p(-.51,.79+.08*q),right=p(.5,.88+.05*z),
     ll=p(-.51,0),lr=p(.5,0),m=p(-.16+.23*z,.71+.14*z),f=p(.07,.36+.15*q),
     low=p(.24,.075),cut=p(-.51,.22+.13*z);
    poly(shade,[ll,left,tip,right,lr],1,3.5);
    poly(violet,[left,m,f,cut]);poly(n%3===1?cream:white,[left,tip,m]);
    poly(n%2?rose:cream,[tip,right,m]);poly(n%2?'#b89bb4':'#d8b6bc',[m,right,lr,f]);
    poly('#ead1d4',[right,p(.5,.64),f,m],.58);
    poly('#4c3d5a',[ll,cut,f,low,lr]);
    poly('#887294',[cut,f,low]);poly(shade,[f,lr,low]);
    poly(white,[tip,m,f,[m[0]-2.7,m[1]]]);
    poly(cream,[right,p(.37,.59),p(.48,.35)],.85);
    poly(ink,[left,tip,[left[0]+2.1,left[1]+2],ll]);
    poly(ink,[right,lr,p(.415,.08)]);
    poly(ink,[cut,f,[cut[0],cut[1]+4]]);
    poly(cream,[left,[left[0]+2,left[1]+5],p(-.5,.42)]);
    // A single glancing band runs down the row instead of eight lit seams.
    const u=ramp(t,.135+.012*n,.39+.012*n),y=-h*(.969-.85*u),v=sin(PI*u);
    if(v>.01){
     g.save();g.beginPath();for(const pt of [ll,left,tip,right,lr])g.lineTo(...pt);g.closePath();g.clip();
     poly(white,[[-w,y+28],[w,y-57],[w,y-26],[-w,y+50]],.62*v);
     poly(white,[[-w,y+59],[w,y-17],[w,y-13],[-w,y+63]],.8*v);g.restore();
     glow(w*.38,y,w,38,cream,.36*v)
    }
    {
     // Leave the ink outside the warm inner bevel untouched.
     const edge=w*.5-1.3,b=min(2.8,w*.074),k=min(1,.3+.76*seam);
     const lip=[tip[0],tip[1]+3],corner=[edge,right[1]+1.4];
     poly('#fff3cc',[lip,corner,[edge-b*.91,right[1]+3]],k);
     poly('#ffb46d',[corner,[edge,-h*.14],[edge-b*1.8,-h*.36],[edge-b,-h*.74]],.76*k);
     poly('#fff6d9',[corner,[edge,-h*.34],[edge-b*.64,-h*.65]],k);
     // A broken reflection from the ground, tapering up into the shadow.
     poly('#ffb675',[[edge,-h*.31],[edge,-h*.035],[edge-b*2.5,-h*.063]],.68*k);
     poly(cream,[[edge,-h*.24],[edge,-h*.05],[edge-b,-h*.085]],k);
     poly(cream,[[cut[0]+1,cut[1]-1],f,[cut[0]+w*.16,cut[1]-h*.036]],.55*k);
     {
      // Catch the seam inside the facet. The halo follows the travelling glint.
      const strength=min(1,.17+.84*seam);
      poly('#ffb35d',[corner,[edge,-h*.093],[edge-b*1.4,-h*.26],
       [edge-b*2.5,-h*.58]],.43*strength);
      poly('#fff9d8',[corner,[edge,-h*.16],[edge-b*.61,-h*.47],
       [edge-b*.48,-h*.77]],strength);
      poly('#fff2c3',[lip,corner,[edge-b*1.8,right[1]+4]],.85*strength);
      poly('#ffb768',[[edge,-h*.23],[edge,-h*.042],[edge-b*3.7,-h*.057]],.48*strength);
      tools.shine(edge-1,-h*.47,9,h*.39,'#ff8933',.22*a*strength);
      tools.shine(edge-1,-h*.095,12,h*.15,'#ff9c40',.42*a*strength);
     }
     if(v>.01){
      const Y=max(right[1]+13,y-.24*w);
      {
       tools.shine(edge,Y,min(18,w*.41),42,'#ffb64d',.47*a*v*v*k);
       tools.shine(edge,Y,6,21,cream,.55*a*v*v*k)
      }
      poly(white,[[edge,Y-17],[edge,Y+22],[edge-b,Y+3]],v*k);
      if(w>29)poly(white,[[edge,Y-11],[edge+1,Y-1],[edge+5,Y],[edge+1,Y+1],
       [edge,Y+10],[edge-1,Y+1],[edge-7,Y],[edge-1,Y-1]],v*v*.87*k)
     }
    }
   })
  }
  rampart(g,t,{...tools,blade,
   shine:(x,y,w,h,c,a)=>tools.shine(x,y,w,h,c,a*(y>20?.76:.12)),
   stroke:(p,c,w,a)=>tools.stroke(p,c===white?c:cream,w,a*(p[0][1]<0?.06:.78)),
   star:()=>{},
   path:(p,c,a)=>tools.path(p,c,a*(p[0][1]<-12?.17:1))
  })
 });
 g.save();g.globalAlpha=1;
 const u=ramp(t,.12,.36);
 if(u>0&&u<1)point(115+159*u,92-51*u,16,-.32,sin(PI*u));
 g.restore()
}
