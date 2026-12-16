// Timing studies after v010. The solar halves, three strips of silk,
// fragments, prop and reflected light each settle on their own keys.
// All timings in this file start *after* the cut. F176 = 0.
import {X,Y,frame,field,lines,seq,print,colors as p,star,flare,oval,hash,ease,cos,sin,PI} from './graphics.mjs';
import {grit,plume} from './penumbra.mjs';
import {slant} from './fracture.mjs';
import {seam} from './punch.mjs';
import {shatter} from './beetle.mjs';

// F176–177 stay intact. Progress 2 is the F178 pose of
// each plate. The cut of the two halves keeps following the same chord.
function peel(g,m,t){
 const [r,gap,slip,roll]=seq(t,[
   [1,221,51,112,.096],[2,322,149,264,.19],[3,466,375,432,.31],[4,654,589,681,.37]
 ]);
 const slope=slant+.61*roll;
 for(const s of [1,-1]){
   frame(g,0,0,slope);
   const y=s*gap,x=slip*s;
   lines(g,[-1370,y,0,y+s*5,1370,y-s,1370,s*1170,-1370,s*1170]);
   g.clip();
   frame(g,x,y,-slope+roll*s);
   grit(g,m.cold,r*1.16,.331+s*roll,.76);
   grit(g,m.rust,r*1.025,.24+s*roll,.91);
   grit(g,m.frost,r,.33+s*roll,.89);
   plume(g,m,15+t,r,.32*t+s*roll);
   g.restore();
   lines(g,[x-r-8,y+s,x+r+4,y,x+r*.55,y+7*s,x+r*.48,y+3*s],s===1?p.gold:p.paper);
   g.restore();
   frame(g,0,0,slope);
   const left=x-r-4;
   lines(g,[left-9,y,x+r+13,y+2*s,x+r-2,y+6*s,x-.4*r,y+2.11*s],s===1?p.wheat:p.paper);
   lines(g,[left-6,y,left+45,y-s*4,left+87,y+s*2],p.gold);
   g.restore();
 }
}

// Use the original three separations. Keep the tip of each fold close
// to the impact, letting the far ends travel at different speeds.
function cloth(g,m,clocks){
 for(const [i,t] of clocks.entries()){
   const [s,anchor,a,b,c]=seq(t,[
     [1,.43,82,-.196,-.178,-.088],[2,.73,91,-.074,.03,.079],
     [3,1,104,-.03,.091,.139],[4,1.22,106,.022,.139,.179]
   ]);
   const near=i===2,slide=i===0?-1:1,r=m.foil[i];
   const w=1590+(711+411*i)*s,h=905*s*(near?1.43:1)*1.22;
   frame(g,slide*36*s,anchor+(near?s*10:0),[a,b,c][i]);
   const sheet=(ink,x,y,w,h,opacity=1)=>print(g,ink,x,y,w,h,0,opacity,.5036,.546);
   sheet(r.color,slide*s*7,9+s*51,1.15*w,1.51*h,.76);
   sheet(r.gilt,-slide*16,6+11*s,w,1.117*h);
   sheet(r.cream,0,0,w,h);
   g.restore()
 }
}

function drifting(g,s,q){
 frame(g,0,0,slant);
 for(let i=0;i<32;i++){
   const side=i%2?-1:1,z=s*(.68+hash(i+4)*.67);
   const x=side*(109+580*z),y=(hash(i+939)-.5)*317*z;
   const r=7+23*hash(i+220)*z;
   frame(g,x,y,(hash(i+1827)-.5)*2.91*s,r);
   lines(g,[-1.5,0,.5,-.17,1,.11,-.29,.39],i%3===1?p.petal:i%3===2?p.paper:p.gold);
   lines(g,[-1.5,0,-.29,.39,.69,.8],i%3?p.indigo:p.gold);
   g.restore()
 }
 g.restore();
 // Small flakes move along the slit after the heavy fragments slow down.
 const travel=seq(q,[[6,1.36],[7,1.68],[8,2.08]])[0];
 for(let i=0;i<29;i++){
   const r=(87+hash(i+20)*121)*travel;
   const angle=slant+PI*(i%2)+(hash(i+117)-.5)*(.48+q*.082);
   const a=(7+15*hash(i+300))*(.45+.08*q);
   frame(g,cos(angle)*r,sin(angle)*r,angle+q*(hash(i+31)-.5)*.32);
   lines(g,[-a,0,1,-a*.183,a,0,a*.34,a*.21,-a*.04,a*.23],i%4===0?p.gold:p.paper);
   g.restore()
 }
}

export function afterCut(g,m,key){
 const [rim,l,r,near,rad,foil,q,beetle,width,reach,tip=0]=key;
 field(g,'#080513');
 frame(g,X,Y);
 peel(g,m,rim);
 cloth(g,m,[l,r,near]);
 flare(g,-11,76,rad*.56,48,'#ffc239',.682-.41*ease(rad,737,1080));
 oval(g,0,83,rad,rad*.118,p.gold,2,-.062,2.84,6.49);
 oval(g,0,81,rad*.91,rad*.1,p.paper,1.55,-.059,-.23,2.74);
 oval(g,0,77,rad*1.27,rad*.153,p.paper,1.35,-.062,2.47,5.93);
 drifting(g,foil,q);
 shatter(g,beetle,{stroke:true,bold:true,scale:2.58});
 seam(g,972,p.paper,width);
 if(reach>0){
   frame(g,0,0,slant);
   const height=reach*.49,wide=Math.min(660,reach*3.1);
   flare(g,tip,0,wide,Math.min(24,reach*.15),'#ffa73c',Math.min(.74,reach/232));
   star(g,tip,0,reach,height,p.wheat,0,.126);
   star(g,tip,0,reach*.826,height*.86,p.white,0,.115);
   g.restore()
 }
 g.restore()
}
