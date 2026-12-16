// The same local proxy as the old film. Keep the eye and the tip of the
// shell on DIFFERENT fragments so the viewer can follow the break.
import {Path2D,colors as p,cut,lines,frame,disc,star,ease,mix,seq,cos,sin,PI} from './graphics.mjs';
import {outline} from '../rock-beetle.mjs';
const body=new Path2D(outline);
// The in-game export substitutes a coordinate plate before clipping the pieces.
export let targetPlate=null;
export function useTargetPlate(draw){targetPlate=draw}
const shell=new Path2D('M 39 -22 L 52 -39 L 68 -40 L 83 -29 L 96 -27 L 85 -21 L 90 -20 L 63 -8 L 45 -15 L 52 -13 Z');
const cuts=[
 [-90,-90,90,-90,90,-36,5,0,-8,3,-18,9,-90,36],
 [-90,36,-18,9,-8,3,5,0,10,11,23,28,67,90,-90,90],
 [90,-36,90,90,67,90,23,28,10,11,5,0]
];
function stamp(g,ink,rim,shade,detail){
 if(targetPlate)return targetPlate(g);
 g.lineJoin='round';
 if(rim)cut(g,body,rim,1.94);
 cut(g,body,ink);
 g.save();g.clip(body);
 if(shade){
   cut(g,shell,shade);
   cut(g,'M12 -8L26 -24L19 -6L13 1Z M52 19L73 12L99 -3L89 10L77 17Z',shade);
   if(detail){
     lines(g,[44,-27,49,-38,68,-41,80,-31,89,-28,65,-24,56,-34,59,-28],detail);
     lines(g,[25,-21,24,-3,22,0,12,8,22,-9],detail);
     lines(g,[53,-39,66,-21,92,-28],detail,.72);
     for(let n=0;n<7;n++)lines(g,[50+3*n,-18,53+3*n,-14,53+3*n,-15],ink);
   }
 }
 const eye=detail||rim||(ink===p.paper?p.ink:p.paper);
 disc(g,18,20,6.3,eye);disc(g,18.4,20.2,3.55,ink);
 star(g,17.5,19.7,1.85,2.68,eye,0,.24);
 g.restore()
}
export function beetle(g,t,{scale=2.34,angle=0,lift=0,inShadow=false,negative=false,simple=false,light=p.paper,accent=p.petal}={}){
 const throb=ease(t,10,13);
 frame(g,0,lift,angle,scale*(1+.025*throb),scale*(1-.05*throb));
 g.translate(-50,-1);
 if(simple)stamp(g,negative?p.paper:p.ink,null,null,null);
 else if(inShadow){
   stamp(g,p.void,light,p.night,accent);
 }else stamp(g,p.ink,null,p.indigo,p.violet);
 g.restore();
}

const pieces=[
 [-.52,-.91,-.6,1.05],[-.95,.45,-.9,.88],[1.11,.41,1.37,1.2]
];
export function shatter(g,q,options={}){
 const {negative=false,stroke=false,purple=false,scale=2.39,bold=false}=options;
 // q=0..3, crack, q=4..6, hold compressed; q=7, tear open.
 // Only the debris travels. Each displacement starts from the same pin.
 const [gap,sx,sy,spin,mag]=seq(q,[
  [0,2,1,1,0,1],[1,5,1,1,.003,1],[2,6,1.03,1,.01,1],
  [3,9,1.04,1,.05,.99],[4,14,1.02,.96,.08,.97],[5,14,1.02,.96,.08,.97],
  [6,10,1.22,.74,.09,.95],[7,30,1.04,1,.14,1.13],[8,58,1,1,.3,1.15],
  [9,112,1,1,.54,.97],[10,201,1,1,.84,.86],[11,284,1,1,1.15,.69],
  [12,399,1,1,1.5,.52],[13,560,1,1,1.9,.41],[14,749,1,1,2.4,.37],
  [15,1060,1,1,2.94,.29]]);
 const ink=negative?p.paper:purple?p.indigo:p.void;
 for(let i=0;i<3;i++){
   const [dx,dy,rot,speed]=pieces[i];
   const arc=options.bank?[-.26,-.795,.17][i]*ease(q,7,11):0;
   const x=gap*(dx*cos(arc)-dy*sin(arc))*speed;
   const y=gap*(dy*cos(arc)+dx*sin(arc))*speed;
   frame(g,x,y,rot*spin+arc,sx*scale*mag,sy*scale*mag);
   lines(g,cuts[i]);g.clip();
   g.translate(-50,-1);
   stamp(g,ink,stroke?(negative?p.ink:p.paper):null,bold?(negative?p.gold:p.indigo):null,bold?p.petal:null);
   g.restore()
 }
}
