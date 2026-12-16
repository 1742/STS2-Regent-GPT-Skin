// Full-field print, upper and lower panels sharing one line of sight.
// Deliberately leave a broad piece of exposed paper at full attack.
// Use large cut silhouettes for the foreground, much smaller fast marks
// around the vanishing point, and very little motion on the printed faces.
import {X,Y,frame,star,oval,field,lines,colors as p,print,moon,ease,seq,hash,sin,cos,hypot} from './graphics.mjs';
import {transformPixels} from './graphics.mjs';
import {silk} from './penumbra.mjs';
import {shards,slant} from './fracture.mjs';
import {splinters} from './punch.mjs';
import {shatter} from './beetle.mjs';

export function memory(g,u,m){
 const [s,z,a]=seq(u,[[1,189,.904,-.029],[2,56,.968,.009],[3,9,.991,.003],
                         [4,0,1,0],[5,6,1.004,0],[7,13,1.011,0]]);
 frame(g,0,0,slant);
 for(let i=0;i<2;i++){
   const hand=i===1;
   const shift=hand?s:-s*.926;
   frame(g,shift,0,a*(hand?1:-1));
   const gate=hand?[199,0,849,-257,819,117,334,62]:[-877,-183,-266,-37,-131,53,-858,208];
   lines(g,gate,p.ink,9,true);g.clip();
   const x=hand?446:-462,y=hand?-19:11;
   frame(g,x,y,hand?.125:.319,(hand?.832:.746)*z);
   g.drawImage(m.pose,hand?-1357:-582,hand?-237:-413);
   g.restore();g.restore();
   if(hand){
     lines(g,[92,21,254+shift,-30,803,-235,829,-245],p.void);
     lines(g,[262+shift,43,918,136,797,142],p.gold);
     lines(g,[272+shift,49,949,164,792,152],p.ink)
   }else{
     lines(g,[-958,-203,-276+shift,-48,-243+shift,-19],p.void);
     lines(g,[-726,205,-169+shift,62,-536,173],p.gold);
     lines(g,[-726,213,-101+shift,48,-589,196],p.void)
   }
 }
 g.restore()
}
export function circlet(g,u){
 // These are negative film perforations cut into the halo, alternating
 // with the little moons seen later above the eyelid.
 frame(g,0,0,-.076);
 const d=ease(u,1,7),rx=341+48*d,ry=218+59*d;
 oval(g,0,0,rx,ry,p.ink,1.54,0,3.27,5.49);
 oval(g,0,0,rx+27,ry+31,p.gold,3.91,0,3.58,5.25);
 for(let i=0;i<9;i++){
   const theta=3.57+.166*i+.13*d;
   const r=(i===4?21:14.7)*(1+.12*d);
   const x=rx*cos(theta),y=ry*sin(theta);
   moon(g,x,y,r,(i-4)*.202,p.void,-.1)
 }
 g.restore()
}
export function tornBlade(g,m,u,kind){
 if(kind==='orbit')return;
 // Only the upper tongue and a small number of zip marks penetrate
 // the clean field of the print. Let them slip back at the end.
 const q=ease(u,2,7);
 frame(g,0,0,-.022+.033*q);
 const pulse=23+75*q;
 print(g,m.bolt,-pulse,0,1621+99*q,943+43*q,.036-.023*q,1,.5,.458);
 g.restore()
}
export function counters(g,u){
 const a=ease(u,1,5);
 const lane=[
   [-2.86,163,22,2],[-1.82,178,21,1],[-1.06,118,20,2],
   [1.12,176,54,0],[.51,123,26,2],[.84,190,41,1],[1.89,183,42,0],
   [2.89,166,27,2],[.03,282,59,0],[-.21,122,28,2]];
 for(let i=0;i<lane.length;i++){
   const [theta,dist,r,shape]=lane[i];
   const zoom=(.85+.16*hash(i+229))*Math.pow(1.156,u*.91);
   const x=dist*zoom*cos(theta+.05*a),y=dist*zoom*sin(theta+.05*a);
   const ink=i===3||i===9?p.gold:p.void;
   if(hypot(x,y)<101)continue;
   frame(g,x,y,theta+.05*a,zoom*r);
   if(!shape)star(g,0,0,.84,.59,ink,-theta-.21,.186);
   if(shape===1)moon(g,0,0,.44,.46,ink,-.29);
   if(shape===2){
     lines(g,[-1.15,0,.08,-.28,1.15,0,.08,.28],ink);
     lines(g,[.89,.33,1.18,.26,1.61,.33,1.15,.4],ink)
   }
   g.restore()
 }
}
// A second impression from the *paper* between the engraved blades.
// Restrict it to the torn edge of the central hole, losing the outer wedges.
export function paperHole(m){
 if(!m.spill){
   m.spill=transformPixels(m.burst.rays,(b,i,x,y)=>{
     const dx=x-894,dy=y-443,d=hypot(dx,dy);
     const a=Math.atan2(dy,dx);
     const r=213+23*sin(5*a)+29*sin(13*a)+17*sin(21*a);
     b[i+3]=(255-b[i+3])*ease(d,r+48,r-33);
     b[i]=255;b[i+1]=254;b[i+2]=245
   })
 }
 return m.spill
}
export function inFlight(g,u,m,kind='orbit'){
 const b=m.burst;
 const [x,y,drive]=seq(u,[[1,6,5,0],[2,-4,-3,.45],[3,2,1,.765],[4,-1,0,.926],[5,0,0,.967],[6,0,0,.983],[7,0,0,1]]);
 field(g,p.paper);frame(g,X+x,Y+y);
 const [fast,slow]=[drive,ease(u,0,7)];
 const z=.999+.206*fast;
 const pull=(img,angle,s=1,dx=0,dy=0)=>print(g,img,dx,dy,1515*s,901*s,angle,1,.505,.46);
 print(g,m.half,0,0,1664,942,-.08+.013*slow,1,.533,.46);
 const hard=kind==='lance',clear=kind==='orbit';
 if(!hard)pull(m.cutBlue,-.095+.045*fast,z);
 if(clear)pull(m.cutBlack,-.032+.024*slow,1.046+.096*fast);
 if(!clear)print(g,b.mid,0,0,1526+282*fast,884+194*fast,.039-.058*fast,1,.533,.46);
 pull(m.cutGold,-.028+.04*fast,1.078+.172*fast,68*slow,-36*slow);
 if(hard)pull(m.cutBlack,-.018+.035*fast,z);
 if(!hard)print(g,b.black,0,0,1421+269*fast,836+169*fast,.017-.038*fast,1,.532,.462);
 if(!clear)print(g,m.knockout,0,0,1592+416*fast,951+341*fast,-.054+.047*fast,1,.532,.462);
 if(clear)print(g,b.gold,0,0,1432+93*fast,864+119*fast,-.006+.019*slow,1,.534,.453);
 circlet(g,u);
 if(clear){
   // A column of colour dragged from the rupture. Three energetic
   // shapes are intentionally fatter than the lines around them.
   frame(g,0,0,-.014);
   lines(g,[-38,24,-508,603,-771,636],p.violet);
   lines(g,[24,-71,71,-512,199,-473],p.violet);
   lines(g,[28,-47,189,-484,211,-479],p.ink);
   lines(g,[82,37,905,106,914,231],p.violet);
   lines(g,[-184,-31,-822,-139,-901,-209],p.void);
   g.restore()
 }
 g.restore();
 frame(g,X,Y);
 frame(g,x,y);
 const move=1+fast*.137;
 if(clear){
   print(g,m.bolt,-119-34*slow,12,1860*move,984*move,-.042,1,.5,.5)
 }else tornBlade(g,m,u,kind);
 splinters(g,1+4.6*fast+1.05*slow,p.void,clear?1.115:hard?.99:.78);
 if(u<=4)silk(g,u+1,true);
 counters(g,u);
 g.restore();
 // Keep clean silhouettes around the face, hand and the moon.
 memory(g,u,m);
 frame(g,x,y);
 const r=seq(u,[[1,25],[2,45],[3,76],[4,97],[5,127],[6,149],[7,162]])[0];
 if(clear){
   const hole=paperHole(m);
   // Pull the print open along the same axis as the crossed curtain.
   print(g,hole,0,0,r*15.4,r*3.55,slant+.19-.19*slow,1,.5347,.47);
   star(g,0,0,r*2.32,r*.86,p.white,slant,.106);
 }else{
   // The blown centre overtakes more and more of the high-frequency
   // rays, still allowing sharp saturated shadows to survive outside.
   const hole=paperHole(m);
   const w=hard?1.14:.94;
   print(g,hole,0,0,r*10.97*w,r*5.08*w,slant+.13-.11*slow,1,.5347,.47);
   if(hard)print(g,hole,-.09*r,-.087*r,r*8.89,r*2.64,slant-1.13,1,.5347,.47);
   star(g,0,0,r*2.32,r*1.01,p.white,slant,.134)
 }
 const q=7+u+.19*Math.max(u-4,0);
 shards(g,Math.floor(q),p.void,p.gold);
 shatter(g,q,{scale:2.69,stroke:true,bank:true});
 if(u>4){
   const x=[0,0,0,0,0,371,302,221][u],a=slant;
   star(g,x*cos(a),x*sin(a),38+7*u,31+7*u,p.indigo,a,.165);
   star(g,x*cos(a),x*sin(a),31+7*u,25+7*u,p.gold,a,.155);
   star(g,x*cos(a),x*sin(a),6+6*u,8+6*u,p.white,a,.113)
 }
 g.restore();g.restore()
}
