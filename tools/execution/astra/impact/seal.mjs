// A through-line from F158: a white glint leaves the gold edge, disappears
// into the iris and emerges once more on the opposite side of the paper.
import {X,Y,frame,star,oval,disc,field,lines,colors as p,print,ease,cut,hypot,transformPixels} from './graphics.mjs';
import {rail,iris} from './v003.mjs';
import {grit} from './penumbra.mjs';
import {art,separate} from './plates.mjs';
import {newStock,endPrint} from './front.mjs';
import {theatre} from './broadside.mjs';
import {slant} from './fracture.mjs';
import {fineGrade} from './v005.mjs';

export async function masters(){
 const m=await newStock();
 const regalia=await art('sundial');
 m.tiara=separate(regalia,p.white,(r,g,b)=>(r-38)/163);
 m.lash=transformPixels(m.iris,(v,i,x,y)=>{
   const pupil=hypot((x-861)/32,(y-551)/83);
   // Only the key and the split solar reflection print in this exposure.
   const w=Math.max(ease(v[i+2],73,26)*ease(pupil,1,1.3),
                  ease(v[i]-v[i+2],82,151)*ease(x,1139,1097));
   v[i]=v[i+1]=v[i+2]=251;v[i+3]=252*w
 });
 m.rim=transformPixels(m.lash,(v,i,x,y)=>{
   const u=y-368+(x-860)*.039-.00016*(x-830)**2;
   // Burn off the thick part of the lash, leaving just the inner flick.
   const clip=Math.max(ease(y,711,714),ease(u,36,40)*ease(y,539,535),ease(x,1270,1274)*ease(y,734,730));
   v[i+3]*=clip
 });
 return m
}
function ends(g,n,cutting=false){
 const d=n-3,k=12*d;
 // Keep the two oblique lines, letting the lower one curl past the corner.
 frame(g,0,0,-.146+.012*d);
 lines(g,[-1030,-169-k,4,-244-k,967,-346-k],p.paper,3.8);
 lines(g,[-958,-143-k,-35,-246-k,-508,-207-k],p.paper);
 lines(g,[-880,325+k,684,157+k,1031,151+k,260,203+k],p.paper);
 if(cutting){
   cut(g,'M-1024 303Q-14 272 901 109Q510 234 -1024 315Z',p.paper);
   cut(g,'M-850 -207Q-419 -278 -208 -225Q-392 -260 -850 -169Z',p.white)
 }
 g.restore()
}
export function negative(g,n,m,kind){
 const a=n-3;
 field(g,'#05040b');frame(g,X,Y);
 // Every negative inherits the same camera, continuing the top arc even
 // when the eye plate is lifted. Use a different piece of the hem below.
 print(g,m.trim,0,0,1664,942,-.091+.061*ease(n,0,6),kind==='veil'?.152:.284,.533,.468);
 theatre(g,8+n,true);
 rail(g,7+1.65*n,true);
 const r=244+a*8;
 if(kind==='crown'){
   const z=r/268;
   print(g,m.tiara,0,0,m.tiara.width*z,m.tiara.height*z,-.368+.021*a,1,.5,.494);
   disc(g,0,0,r-4,p.void);
   grit(g,m.frost,r*1.01,.41+a*.046,.86)
 }else if(kind==='lash'){
   ends(g,n);
   iris(g,{...m,maskEye:m.lash},8.23+.51*n,true);
   grit(g,m.frost,r*.991,-.15+.04*a,.72)
 }else{
   const veil=kind==='veil';
   ends(g,n,!veil);
   disc(g,0,0,r-1,p.void);
   grit(g,m.frost,r,-.15+.04*a,.96);
   const sun=m.sun,z=r/sun.r;
   print(g,sun.hot,0,0,sun.hot.width*z,sun.hot.height*z,-.012+.071*a,veil?.67:.81,
        sun.cx/sun.hot.width,sun.cy/sun.hot.height);
   if(veil)iris(g,{...m,maskEye:m.rim},8.23+.51*n,true)
 }
 frame(g,0,0,slant);
 lines(g,[-785,2,16,-1.1,816,1,14,1.5],p.white);
 lines(g,[-670,17,-161,8,-305,7],p.white);
 lines(g,[636,-11,126,-6,479,-5],p.white);
 g.restore();
 // A few paired types from the advancing plane survive this cut.
 const q=a*38;
 star(g,-484-q,128+q*.44,76,43,p.white,.11,.21);
 star(g,-411-q,158+q*.44,17,16,p.white,.12,.21);
 star(g,428+q,73+q*.31,69,31,p.white,-.04,.273);
 star(g,391+q,39+q*.31,13,15,p.white,-.09,.24);
 if(!a){
   star(g,0,0,44,58,p.white,-.066,.115);
   if(kind!=='veil')oval(g,0,0,69,69,p.white,2.3)
 }else{
   const reach=kind==='veil'?593:503;
   star(g,0,0,reach+19,289,p.void,-.014,.109);
   star(g,0,0,reach,285,p.white,-.014,.085)
 }
 g.restore()
}
export function lastLook(g,n,m,kind,soft=false,overlay=null){
 if((n===3||n===4)&&!soft&&kind!=='eye')negative(g,n,m,kind);
 else {
   const glint=[[50,56,-.066],[478,274,-.014],[305,192,-.015],[99,87,-.008]];
   endPrint(g,m,n,soft,{glint,clean:true,overlay});
   // Two impressions of the same end-of-sleeve star slide into and out
   // of the margin. The area between pupil and fingernail stays clear.
   frame(g,X,Y);
   const z=n*17;
   star(g,419+z,202-z*.17,59+4*n,39+4*n,p.void,.023,.163);
   star(g,418+z,201-z*.17,51+3*n,31+4*n,p.gold,.023,.143);
   star(g,477+z,179-z*.17,14,18,p.ink,0,.211);
   star(g,-521-z,-212-z*.47,33+6*n,35+5*n,p.paper,0,.184);
   star(g,-522-z,-212-z*.47,28+6*n,31+5*n,p.void,0,.161);
   g.restore()
 }
 fineGrade(g,29+n,soft,'etch')
}
