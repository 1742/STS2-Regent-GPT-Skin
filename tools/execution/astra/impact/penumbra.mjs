// The eclipse forms in stages. The irregular dust ring holds the edge,
// then the windward and leeward plumes unfurl on different exposures.
import {X,Y,W,H,PI,TAU,sin,cos,sat,frame,ease,mix,disc,star,lines,field,flare,seq,print,hash,colors as p,oval,cut,Path2D,halftone,hypot} from './graphics.mjs';
import {outline} from '../rock-beetle.mjs';
import {art,separate} from './plates.mjs';
import {transformPixels} from './graphics.mjs';
import {slant,shards} from './fracture.mjs';
import {shatter} from './beetle.mjs';
const shell=new Path2D(outline);
const edge='M10 12 L13 5 L11 -10 L25 -24 L41 -21 L49 -40 L69 -42 L83 -31 L94 -28 L98 -15 L97 -8';
export async function prepareDark(m){
 const salt=await art('salt','v002');
 m.frost=separate(salt,p.paper,r=>r/244);
 m.plumes=new Map();
 m.rust=separate(salt,p.gold,r=>r/205);
 m.cold=separate(salt,'#7545ff',r=>r/181);
 m.grain=halftone(504,504,6.8,-.33,p.gold,(x,y)=>.47*ease(.54*x+.42*y,204,418));
 m.moonDots=halftone(504,504,7,.37,'#514296',(x,y)=>.52*ease(.28*x+.48*y,142,330));
 m.negative=halftone(394,348,4.3,-.42,'#9693ef',(x,y)=>.44*ease(y-.23*x,74,215));
 return m;
}
export function grit(g,im,r,rot=0,a=1){
 const z=r/355;
 print(g,im,0,0,im.width*z,im.height*z,rot,a,613/im.width,631/im.height)
}
export function plume(g,m,t,r,phase=0){
 const s=m.sun,flow=ease(t,1,13);
 const turn=-.086+.26*(1-flow)-phase*.22;
 const drift=.086*sin(.29*t);
 const part=(dir,start,ink,di,da,opacity)=>{
   const h=ease(t,start,12);
   if(h<=0)return;
   frame(g,0,0,turn+da+.21*(1-h)+drift);
   // Let the strands emerge at different rates. A straight matte produced
   // a telltale sawn-off end at F165 / F167 in the thumbnail pass.
   const name=[dir,h,ink===s.hot].join('-');
   if(!m.plumes.has(name)){
     const tuft=transformPixels(ink,(b,i,x,y)=>{
       if(b[i+3]<2)return;
       const u=(x-s.cx)*dir/s.r,v=(y-s.cy)*dir/s.r;
       if(u<-.13){b[i+3]=0;return}
       const wave=.09*sin(v*19+u*3)+.036*cos(26*v-7*u);
       const reach=.95+h*2.38+wave;
       b[i+3]*=ease(u,-.13,.105)*ease(hypot(u,v),reach+.18,reach-.39)
     });
     if(h===1)m.plumes.set(name,tuft);
     ink=tuft;
   }else ink=m.plumes.get(name);
   const k=r/s.r*di;
   print(g,ink,0,0,ink.width*k,ink.height*k,0,opacity*Math.pow(h,.65),s.cx/ink.width,s.cy/ink.height);
   g.restore()
 };
 for(const d of [-1,1]){
   const start=d===1?2.4:5.55;
   part(d,start-.4,s.out,1.062,.066,.94);
   part(d,start,s.hot,1.005,.004,1)
 }
}
// Several silk filaments are the two main orbits and six companion arcs
// compressed into one slanted flight path. The front is occluded by the moon.
export function silk(g,t,release=false,mono=false){
 let r,tilt,turn,fade;
 if(release){
   if(t>5)return;
   r=[88,242,382,594,823,1284][t];tilt=[.27,.36,.47,.6,.76,.86][t];turn=-.47+.07*t;fade=1;
 }else{
   if(t>10)return;
   [r,tilt,turn,fade]=seq(t,[[0,828,.22,-.12,1],[2,618,.33,-.36,1],[5,414,.46,-.49,.89],[8,251,.72,-.51,.78],[10,116,.9,-.62,0]]);
 }
 frame(g,0,0,turn);
 for(let k=0;k<8;k++){
   const h=k%4,opposite=k>3;
   const rad=r*(1+.083*h),ry=rad*tilt*(.93+.032*h);
   const base=opposite?PI:0;
   const a=base-.51+t*.142-h*.09,arc=PI*(h===1?.796:.96);
   const alpha=[1,.63,.85,.66][h];
   const ink=mono?p.void:[p.wheat,p.indigo,p.paper,'#aa98e6'][h];
   const w=release?[9.1,17,2,3][h]:[4.45,18.5,1.36,1.28][h]*(1-.051*t);
   const xy=[];
   g.globalAlpha=alpha*fade;
   for(let i=0;i<100;i++){
     const q=i/99,theta=a+arc*q;
     const span=w*sin(PI*q);
     xy.push((rad+span)*cos(theta),(ry+span)*sin(theta));
   }
   for(let i=99;i>=0;i--){
     const theta=a+arc*(i/99);
     xy.push(rad*cos(theta),ry*sin(theta));
   }
   lines(g,xy,ink);
   const mark=a+.09*t+.12+k*.16;
   if(!h&&!release){
     const x=rad*cos(mark),y=ry*sin(mark);
     star(g,x,y,14,14,p.white,-turn);
     for(let i=1;i<=3;i++)disc(g,rad*cos(mark-i*.07),ry*sin(mark-i*.07),3.9-i*.77,p.gold)
   }
 }
 g.restore()
}

export function printEnemy(g,t,m,moon,negative=false,light=p.paper){
 const scale=2.33+.13*ease(t,0,7)-.13*ease(t,11,14);
 const turn=-.04+.138*(1-ease(t,0,10));
 const sink=t>11?ease(t,11,15):0;
 frame(g,0,-2+4*sin(.28*t),turn,scale*(1+.05*sink),scale*(1-.12*sink));
 g.translate(-50,-1);
 const ink=moon?(negative?p.paper:'#0c081a'):p.ink;
 const edgeInk=moon?(negative?p.void:p.paper):p.indigo;
 g.lineJoin='round';
 if(moon)cut(g,shell,edgeInk,negative?1.55:2.15);
 cut(g,shell,ink);
 g.save();g.clip(shell);
 if(moon&&!negative)g.drawImage(m.negative,-5,-50,117,104);
 cut(g,'M12 6L12 -10L25 -23L20 -16L20 -12Z M42 -23L51 -38L68 -41L93 -27L96 -17L56 -10L53 -15L38 -15Z',moon?negative?p.gold:'#6247b9':'#302154');
 cut(g,'M50 -39L70 -42L91 -29L67 -24L55 -30L57 -27Z',moon?(negative?p.void:'#dfcbfa'):'#7051ac');
 const key=moon?negative?p.ink:light:p.paper;
 lines(g,[50,-39,63,-22,87,-27,67,-20],key);
 lines(g,[80,12,97,-4,92,8,77,18,66,19],moon?p.indigo:p.void);
 lines(g,[34,25,41,21,61,23,75,20,59,25],moon?p.indigo:p.void);
 for(let i=0;i<4;i++)lines(g,[16+3*i,1-i,15+3*i,2-i,18+3*i,-6-i],moon?p.petal:p.violet);
 if(!negative&&moon)cut(g,edge,p.wheat,1.2);
 disc(g,18,20,6.75,key);disc(g,18,20,3.65,ink);disc(g,16.5,19,1.72,key);
 g.restore();g.restore()
}
export function occult(g,t,m,negative=false,detail=null,tracks=silk){
 const subject=m.subject??printEnemy;
 field(g,'#06050b');
 frame(g,X,Y);
 const [r,cover]=seq(t,[[0,195,0],[1,203,.012],[3,207,.111],[5,202,.336],[8,185,.727],[11,177,.978],[12,176,1],[13,176,1],[14,164,1]]);
 const shift=2.095*r*(1-cover);
 // An underprint with almost no light in the corners.
 const q=ease(t,0,11);
 grit(g,m.cold,r*1.178,-.42+.98*q,.7-.23*q);
 tracks(g,t);
 if(detail)detail(g,m,t,r,cover);
 grit(g,m.rust,r*1.016,.33-.57*q,.96);
 grit(g,m.frost,r*.997,.32-.49*q,.92);
 plume(g,m,t,r);
 disc(g,0,0,r+1,p.void);
 disc(g,0,0,r,p.paper);
 g.save();disc(g,0,0,r);g.clip();
 g.drawImage(m.grain,-252,-252,504,504);
 subject(g,t,m,false);
 disc(g,shift,-.06*shift,r+1.55,'#0e0920');
 g.save();disc(g,shift,-.06*shift,r+1.64);g.clip();
 g.globalAlpha=.48;g.drawImage(m.moonDots,-257,-255,504,504);g.globalAlpha=1;
 subject(g,t,m,true,negative);
 g.restore();g.restore();
 const [w,h]=seq(t,[[0,184,158],[1,144,121],[3,88,77],[5,32,39],[8,7,12],[10,0,0],[13,0,0],[14,98,65]]);
 if(w>0){
   if(t<5)flare(g,0,0,1040-170*t,7,'#fff2cc',.7-.13*t);
   flare(g,0,0,w*1.64,h*1.56,'#ff9c32',.53);
   const a=t===14?slant:0;
   star(g,0,0,w*1.05,h*1.045,p.gold,a,.165);star(g,0,0,w,h,p.white,a,.112);
 }
 if(t===14){
   frame(g,0,0,slant);
   lines(g,[-683,0,-48,-1.63,123,-.91,643,0,2,1.8],p.white);
   g.restore()
 }
 g.restore()
}
