import {X,Y,W,H,PI,TAU,sin,cos,frame,ease,mix,disc,star,lines,field,seq,print,hash,colors as p,oval,moon,cut,flare,halftone,hypot,transformPixels,inkRGB,sat} from './graphics.mjs';
import {art,separate} from './plates.mjs';
import {silk,grit} from './penumbra.mjs';
import {splinters} from './punch.mjs';
import {shatter} from './beetle.mjs';
import {shards,slant} from './fracture.mjs';
import {gesture,stock,iris,rail,flyby} from './v003.mjs';
import {theatre} from './broadside.mjs';
import {signature} from './eyelight.mjs';

export async function newStock(){
 const m=await stock();
 const sheet=await art('windrose','v004');
 m.cutBlue=separate(sheet,'#6236e8',(r,g,b)=>(b-g-11)/180);
 m.cutBlack=separate(sheet,p.ink,(r,g,b)=>(155-Math.max(g,b))/117);
 m.cutGold=separate(sheet,'#ffc136',(r,g,b)=>(r-b-13)/188);
 const tear=await art('tear');
 m.knockout=separate(tear,p.paper,(r,g,b,x,y)=>{
   const a=Math.atan2(y-461,x-893);
   // Keep selected ends of the engraved strokes as bare paper, without
   // semi-transparent grey veils across the large violet shapes.
   const stop=(Math.sin(a*13+.65)+.8*Math.cos(a*21))>.24;
   return stop?(251-r)/227:0;
 });
 return m;
}
export function columns(g,u,ink,accent,rest=false){
 // A separate set of elongated lozenges. Unlike the receding skyline,
 // these continue moving close to camera even after the rays leave.
 const s=rest?1.3:1;
 const rows=[
  [-.72,185,36],[-1.11,197,21],[-2.84,99,41],[-2.67,73,19],
  [2.43,136,39],[.35,186,26],[.728,135,48],[1.298,119,28]];
 for(let i=0;i<rows.length;i++){
   const [a,root,h]=rows[i];
   const r=root*Math.pow(1.13,u*.87);
   const dx=r*cos(a),dy=r*sin(a);
   const sz=h*Math.pow(1.12,u*.7);
   if(rest&&i!==0&&i!==5)continue;
   frame(g,dx,dy,a+s*.056,sz);
   const col=i%4===3?accent:ink;
   if(i%3===0){
     lines(g,[-1.35,0,.17,-.26,1,0,.17,.19],col);
     lines(g,[-.69,.31,.15,.274,.88,.36,.18,.44],col);
   }else if(i%3===1){
     star(g,0,0,1.39,.63,col,.11,.17)
   }else moon(g,0,0,.62,.37,col,-.1);
   g.restore()
 }
}
export function offRegister(g,u,m,{hero=false}={}){
 const data=seq(u,[[0,1.001,-.016,0],[1,1.043,.019,112],[2,1.136,-.012,202],
                   [3,1.191,.004,254],[4,1.222,0,283],[5,1.23,0,289],[9,1.25,0,310]]);
 const [z,rotation,flight]=data;
 const layer=(im,k,deg,a=1,dx=0,dy=0)=>print(g,im,dx,dy,1524*k,875*k,deg,a,.503,.46);
 layer(m.cutBlue,z,rotation);
 layer(m.cutGold,1.041+.24*ease(u,0,5),rotation*2.03-.032,1,flight*.21,-flight*.089);
 layer(m.cutBlack,z*.998,.024+rotation*.8);
 const b=m.burst;
 const a=ease(u,.4,4.1);
 print(g,b.mid,0,0,1501*z,865*z,.022-.025*a,hero?.67:.92,.535,.46);
 print(g,b.black,-2,-7,1462+flight,816+flight*.64,.048*(1-a),1,.535,.46);
 // Unprinted paper leaves an opening through the speed bands. Bind this
 // to its own angle, not the camera. The flare is a sharp silhouette.
 const zoom=hero?1.2+.8*a:1.05+.53*a;
 print(g,m.knockout,0,0,1443*zoom,825*zoom,.018-.046*a,1,.535,.49)
}
export function mainBurst(g,u,m,last,hero=false){
 const j=Math.floor(u);
 const [x,y]=seq(u,[[1,9,4],[2,-5,1],[3,3,-1],[4,0,0]]);
 // The supporting graphics settle before the last pieces clear the gate.
 const v=seq(u,[[1,1],[2,2.47],[3,3.74],[4,4.58],[5,5.15],[8,5.86],[10,6.18]])[0];
 field(g,p.paper);frame(g,X+x,Y+y);
 print(g,m.half,0,0,1664,942,-.12+.032*ease(u,0,5),1,.53,.46);
 offRegister(g,v,m,{hero});
 rail(g,v,0);
 g.restore();
 gesture(g,v,m,0);
 frame(g,X+x,Y+y);
 columns(g,u,p.ink,p.gold);
 const scale=1+.24*ease(u,0,7);
 print(g,m.bolt,0,0,1530*scale,879*scale,.022-.018*ease(u,1,6),1,.503,.46);
 splinters(g,v,p.void,hero?.83:.658);
 if(j<=4)silk(g,j+1,true);
 if(u<=7.95){
   const f=7+(u<4?u:4+(u-4)*1.17);
   const q=Math.min(15,f);
   shards(g,Math.floor(q),p.ink,p.gold);
   shatter(g,q,{scale:2.52,bank:true,stroke:true});
 }
 // Long axis of the print, not a perpetually white four-pointed logo.
 if(last){
   frame(g,0,0,-.258);
   lines(g,[-277,4,-38,-5,192,-4,145,2,6,4],p.white);
   g.restore()
 }
 g.restore();
}
export function endPrint(g,m,n,soft,options={}){
 const neg=(n===3||n===4)&&!soft;
 const ink=neg?p.white:p.void;
 const u=n+8,k=ease(n,0,6);
 field(g,neg?p.void:p.paper);
 frame(g,X,Y);
 print(g,neg?m.trim:m.half,0,0,1664,942,-.091+.061*k,neg?.48:1,.533,.468);
 theatre(g,u,neg);
 signature(g,u,neg);
 rail(g,7+1.65*n,neg);
 // One exposure of the left-hand paper tongue, then a clean picture gate.
 const eyeTime=8.23+.51*n;
 iris(g,m,eyeTime,neg);
 if(!options.clean)columns(g,u+.37,ink,neg?p.white:p.gold,true);
 print(g,neg?m.invBolt:m.bolt,-251-56*k,-23-38*k,2040+72*k,981+58*k,.024,1,.504,.46);
 if(n<=2&&!options.quiet){
   // The setting solar reflection travels down the same ray as the
   // highlight of the original iris and is swallowed by the pupil.
   const x=[154,87,13][n],y=-.4*x;
   const r=[32,51,18][n];
   star(g,x,y,r*1.27,r*1.64,p.gold,-.382,.18);
   star(g,x,y,r*.87,r*1.08,p.white,-.382,.139);
 }
 if(options.overlay&&n>=3&&n<=5)options.overlay(g,m,n);
 else if(n>=3){
   const flare=options.glint||[[34,42,-.155],[395,218,-.037],[238,161,-.022],[108,89,-.013]];
   const [a,b,c]=flare[n-3];
   if(soft){
     star(g,0,0,a*1.21,b*1.12,p.gold,c,.14);
     star(g,0,0,a*.876,b*.89,p.white,c,.13)
   }else{
     star(g,0,0,a*1.075,b*1.14,neg?p.void:p.white,c,.132);
     star(g,0,0,a,b,ink,c,.102)
   }
 }
 g.restore()
}
