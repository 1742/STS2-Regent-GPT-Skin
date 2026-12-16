import {X,Y,PI,TAU,sin,cos,frame,ease,sat,mix,disc,star,lines,field,flare,seq,print,hash,colors as p} from './graphics.mjs';
import {beetle} from './beetle.mjs';

// Eight separate tracks in the depth of the shot. They spend their last
// two exposures behind the opaque disc and never cross the insect's face.
function ribbon(g,r,tilt,a,start,span,width,ink){
 const path=[];
 const n=50;
 frame(g,0,0,a);
 for(let k=0;k<=n;k++){
   const t=k/n,z=start+span*t;
   const dx=cos(z),dy=tilt*sin(z),w=width*Math.pow(sin(PI*t),.77);
   path.push(dx*(r+w),dy*(r+w))
 }
 for(let k=n;k>=0;k--){
   const t=k/n,z=start+span*t;
   path.push(r*cos(z),r*tilt*sin(z))
 }
 lines(g,path,ink);g.restore()
}
export function tracks(g,t,kind,burst=false,negative=false){
 if(!burst&&t>10)return;
 const a=ease(t,-2,11);
 const base=burst?[64,134,245,403,596,796,1110][t]:mix(525,82,a);
 if(!base)return;
 const quiet=kind==='brush',curtain=kind==='regalia';
 g.save();
 for(let i=0;i<8;i++){
   const side=i<4?1:-1,j=i%4;
   const r=base*(1+.065*j);
   const phase=j*.14+(side<0?PI:0)+t*.062;
   const angle=quiet?-.27-.39*a:curtain?-.09+.11*a:-.48+.07*a;
   const tilt=burst?.51+.085*t:quiet?.47+.41*a:curtain?.85-.21*a:.38+.33*a;
   const length=curtain?2.95:quiet?2.72:2.28;
   const c=negative?p.ink:j===0?p.wheat:j===1?p.violet:j===2?p.paper:p.gold;
   g.globalAlpha=(burst?.96:quiet?.76:curtain?.81:.94)*(j===0?1:j===3?.5:.66);
   ribbon(g,r,tilt,angle,phase,length,burst?(j===0?19:4):[4.3,8,1.85,1.36][j],c);
   if(j===0&&!burst){
     const z=phase+length*(.14+.063*t);
     frame(g,0,0,angle);
     star(g,r*cos(z),tilt*r*sin(z),7+5*side,14,c,.1-angle);g.restore()
   }
 }
 g.restore();
}
export function corona(g,m,t,r,kind,release=0){
 const {sun:s}=m;
 const layer=(im,radius,a,alpha=1)=>{
   const z=radius/s.r;
   print(g,im,0,0,im.width*z,im.height*z,a,alpha,s.cx/im.width,s.cy/im.height)
 };
 if(kind==='brush'){
   const sway=ease(t,1,11);
   const a=.29-.36*sway+.038*sin(.34*t);
   const grow=.65+.35*ease(t,7,13);
   layer(s.out,r*(1.048+.011*sin(t*.5)),a+.047+.03*release,.94*grow);
   layer(s.hot,r*1.006,a-.008,1);
 }else if(kind==='regalia'){
   const rise=1-ease(t,0,11);
   layer(s.violet,r*(1.18-.145*rise),-.13-.25*rise,.95);
   layer(s.gold,r*(1.016+.08*rise),.085*rise,.90);
   layer(s.white,r,.19*rise);
 }else{
   const a=.18*(1-ease(t,0,9))-.04+.035*release;
   layer(s.dyed,r,a,.58+.42*ease(t,4,12));
   layer(s.dust,r*1.016,a+.028,.58);
 }
}
export function contraction(g,t){
 const [w,h]=seq(t,[[0,172,158],[1,124,121],[3,64,75],[5,38,41],[8,7,11],[10,0,0]]);
 if(w<=0)return;
 flare(g,0,0,w*1.6,h*1.23,'#ffb62d',.6);
 flare(g,0,0,w*4,10,'#ffd494',.77);
 star(g,0,0,w*1.04,h*1.05,p.gold,.006*t,.163);
 star(g,0,0,w*.95,h,p.white,.006*t,.121)
}
export function eclipse(g,t,kind,m){
 const metal=kind==='regalia',brush=kind==='brush';
 const [radius,cover]=seq(t,[[0,192,0],[2,207,.06],[4,205,.22],[7,194,.54],[10,180,.895],[12,175,1],[13,167,1]]);
 const r=radius*(metal?.94:brush?1.01:.989);
 field(g,'#06050b');
 frame(g,X,Y);
 for(let i=0;i<53;i++){
   const a=hash(92+i)*TAU;
   const u=255+539*hash(11+i)-t*1.1;
   const x=cos(a)*u,y=sin(a)*u;
   if(i%13===0)star(g,x,y,1.5,4,'#98724b',0,.24);
   else disc(g,x,y,.35+i%5*.15,i%3?'#787494':'#ad8a64');
 }
 if(!brush)corona(g,m,t,r,kind);
 tracks(g,t,kind);
 if(brush)corona(g,m,t,r,kind);
 const shift=(1-cover)*r*2.1;
 // The mask that covers the disc ALSO changes the printing of the enemy.
 // By totality the shell is a darker negative with a luminous cut edge.
 disc(g,0,0,r+1.5,p.void);
 disc(g,0,0,r,p.paper);
 const pose={scale:(metal?2.21:2.37)*(.965+.045*ease(t,0,5)),angle:.11*(1-ease(t,0,12))-.039,lift:5*cos(t*.31)};
 beetle(g,t,pose);
 g.save();disc(g,0,0,r+.3);g.clip();
 disc(g,shift,-shift*.13,r+2,'#090813');
 g.save();disc(g,shift,-shift*.13,r+1);g.clip();
 beetle(g,t,{...pose,inShadow:true,accent:brush?p.petal:metal?p.gold:p.light});g.restore();
 g.restore();
 contraction(g,t);
 if(t<3){
   // Let the horizontal glint on the sleeve pass through the first cut.
   flare(g,0,0,985,4,'#ffeeab',.71-.23*t);
 }
 g.restore()
}
