// The gaze in the print and the reflected sun lie on opposite sides
// of the same slit. Shot size changes, the point of impact does not.
import {art,plates,separate} from './plates.mjs';
import {prepareDark,occult,grit,plume,silk} from './penumbra.mjs';
import {flashCut,explodeMono,splinters,seam} from './punch.mjs';
import {impressions,signature} from './eyelight.mjs';
import {shards,slant} from './fracture.mjs';
import {shatter} from './beetle.mjs';
import {theatre} from './broadside.mjs';
import {X,Y,W,H,PI,TAU,sin,cos,frame,ease,mix,disc,star,lines,field,seq,print,hash,colors as p,oval,moon,cut,flare,halftone,hypot,transformPixels,inkRGB,sat} from './graphics.mjs';
import {develop} from './press.mjs';

export const keys=[159,165,171,174,175,176,178,180,182,184,186,188,190,191,192,193,194];
export async function stock(){
 const m=await impressions(await prepareDark(await plates('brush')));
 m.pose=await art('offprint','v003');
 const half=(x,y)=>.625*ease(hypot((x-884)*.82,(y-433)*.94),134,720);
 m.half=halftone(1664,942,12.7,-.34,'#5631da',half);
 m.trim=halftone(1664,942,11.9,-.34,'#fff1da',half);
 m.maskEye=transformPixels(m.iris,(v,j,x,y)=>{
   const l=v[j]*.35+v[j+1]*.51+v[j+2]*.14;
   const a=ease(l,85,18);
   const pupil=hypot((x-861)/32,(y-551)/83);
   const r=ease(pupil,.96,1)*a*244;
   v[j]=6+r;v[j+1]=5+r;v[j+2]=10+r;
 });
 return m
}
// A curved shock front opens once, not three rings on a reappearing badge.
export function recoil(g,t,m){
 const q=t-18;
 const r=[159,228,341][q];
 field(g,p.void);frame(g,X,Y);
 grit(g,m.cold,1.39*r,.65-.23*q,.84);
 grit(g,m.frost,1.06*r,.22-q*.1,.79);
 plume(g,m,t,r,q*.42);
 frame(g,0,0,slant);
 // The slash stays open behind both halves.
 cut(g,'M-912 4Q-192 -95 329 -45Q-33 -45 -912 44Z',p.violet);
 cut(g,'M-912 44Q-507 -18 -100 -29Q-271 -34 -912 31Z',p.paper);
 cut(g,'M146 6Q542 -41 948 -4Q537 -30 146 6Z',p.wheat);
 g.restore();
 frame(g,0,0,slant);
 const width=[97,238,435][q];
 oval(g,0,0,width*2,width*.32,p.gold,2.9,0,-.5,3.78);
 oval(g,0,0,width*2+14,width*.35,p.paper,1.33,0,2.92,5.65);
 g.restore();
 shatter(g,q+4,{stroke:true,bold:true,scale:2.52});
 shards(g,q+5,p.paper,p.gold);
 seam(g,617+q*130,p.white,[5,3,2.4][q]);
 flare(g,0,0,380,31,'#ffac58',.42);
 if(q===2){
   star(g,0,0,151,124,p.wheat,slant,.15);
   star(g,0,0,97,108,p.white,slant,.115)
 }
 g.restore()
}
// Photograph windows grow out of wedges. Neither has an upright edge.
export function gesture(g,u,m,leave=0){
 const s=1-ease(u,.3,2.75);
 frame(g,X,Y,slant);
 for(let j=0;j<2;j++){
   const d=(j?1:-1);
   const shift=210*s+leave*192+(u-4)*4.1;
   frame(g,d*shift,0);
   // The two shapes share a vanishing point; the visible sky continues
   // behind the wings of the burst.
   const xy=j?[216,-37,789,-212,783,167,274,55]:[-893,-252,-223,5,-123,122,-977,169];
   lines(g,xy,p.void,13,true);g.clip();
   const sc=j?.81:.797;
   const x=j?452:-442,y=j?-5:30;
   frame(g,x,y,j?.217:.282,sc);
   g.drawImage(m.pose,j?-1337:-566,j?-248:-405);
   g.restore();g.restore();
   frame(g,d*shift,0);
   if(j){
     lines(g,[158,-25,832,-228,782,-197],p.void);
     lines(g,[294,68,978,232,817,224],p.gold);
   }else{
     lines(g,[-879,-262,-178,20,-792,-180],p.void);
     lines(g,[-672,-231,-121,34,-528,-134],p.gold)
   }
   g.restore()
 }
 g.restore()
}
export function rail(g,q,neg){
 const edge=neg?p.white:p.ink;
 // An orbit in perspective with a string of cut moon phases.
 const a=q*.021;
 frame(g,0,0,.079-a*.36);
 const r=290+9*q;
 oval(g,0,0,r*1.2,r*.81,edge,1.38,0,3.24,5.74);
 oval(g,0,0,r*1.34,r*.92,neg?edge:p.gold,4.3,0,3.08,5.59);
 for(let i=0;i<9;i++){
   const theta=3.53+.163*i+a;
   const x=1.2*r*cos(theta),y=.81*r*sin(theta);
   const h=(i===4?22:15)*(1+.028*q);
   moon(g,x,y,h,(i-4)*.212,edge,-.08);
 }
 g.restore()
}
export function flyby(g,u,neg,keepEye=false){
 const ink=neg?p.paper:p.void;
 const track=[
   [-398,78,-.46,52,0],[-122,-161,.28,23,2],[-253,-100,-.36,64,1],
   [142,-158,-.51,36,1],[302,-63,.51,67,0],[201,88,-.29,47,0],
   [163,131,.15,21,1],[182,165,.36,39,2],[-97,147,.38,23,2],
   [-72,88,.33,41,0],[-48,-91,-.21,29,1],[116,-33,-.25,23,1]
 ];
 for(const [i,[x0,y0,a,size,style]] of track.entries()){
   const z=Math.exp((u-2)*(.052+.047*hash(i+861)));
   const x=x0*z,y=y0*z+.053*x*sin(.24*u+.7*i);
   if(keepEye&&(Math.abs(x)<440&&Math.abs(y)<281||y<-194&&x<57))continue;
   frame(g,x,y,a+sin(.17*u+i)*.31,z*size);
   const col=neg?ink:i%3===1?p.gold:i%3===2?p.violet:ink;
   if(style===0)star(g,0,0,1,.68,col,0,.21);
   else if(style===1){
     lines(g,[-1.6,0,.147,-.24,1,0,.13,.23],col);
     lines(g,[-.635,.37,.17,.29,.81,.41,.14,.452],col)
   }else moon(g,0,0,.65,.51,col,a);
   g.restore()
 }
}
export function iris(g,m,u,neg,variant='pupil'){
 const a=ease(u,3.5,9),k=ease(u,9,15);
 const tilt=-.148+.059*k;
 frame(g,0,0,tilt);
 // Reveal by pressure against the upper and lower edges. The drawing
 // keeps its original proportions and the highlights retain their shape.
 const w=1341+124*a+133*k;
 const h=94+153*a-11*k,lo=.922*h;
 g.save();
 const strip=[-920,-h*.63,112,-h,904,-h*1.47,931,lo*.56,-833,lo*1.32];
 lines(g,strip,neg?p.paper:p.void,12,true);g.clip();
 print(g,neg?m.maskEye:m.iris,0,0,w,w*941/1672,variant==='pupil'?0:.03,1,859/1672,551/941);
 g.restore();
 lines(g,[-717,-h*.736,158,-h*1.02,1,-h-.5],neg?p.white:p.ink,3);
 lines(g,[7,lo*.954,681,lo*.669,671,lo*.728],neg?p.paper:p.gold);
 g.restore()
}
export function twinkle(g,u,neg){
 const [w,h,tilt]=[[32,45,-.13],[403,244,-.028],[248,166,-.014],[108,93,0]][u-11];
 star(g,0,0,w*1.077,h*1.073,neg?p.void:p.white,tilt,.127);
 star(g,0,0,w,h,neg?p.white:p.void,tilt,.099);
}
export function poster(g,t,m,mode){
 const u=t-21,eye=mode==='pupil'||(mode==='blink'&&u>=11),neg=u===11||u===12;
 const [x,y]=seq(u,[[1,6,4],[2,-4,3],[3,2,2],[5,0,0]]);
 const ink=neg?p.white:p.void,b=m.burst;
 const behind=(im,z,angle=0,alpha=1)=>print(g,im,0,0,1454*z,884*z,angle,alpha,.533,.458);
 const z=1+ease(u,1,6)*.141+.022*u;
 field(g,neg?p.void:p.paper);frame(g,X+x,Y+y);
 print(g,neg?m.trim:m.half,0,0,1664,942,.03-.008*u,neg?.43:1,.53,.46);
 theatre(g,u,neg);
 signature(g,u,neg);
 if(u<=7){
   behind(b.mid,z,-.036+.002*u);
   behind(b.gold,1+.032*u,.031-.008*u);
   behind(b.black,1.048+.02*u,-.023);
   // White opens from the centre in one coherent tapered fan.
   // Displace only the white separation.
   print(g,b.pale,0,0,1442+115*u,805+43*u,.058,.5,.533,.49);
   grit(g,m.wall,89+20.56*u,-.65+.126*u,.82);
 }
 rail(g,u,neg);
 g.restore();
 if(!neg&&(!eye||u<8))gesture(g,u,m,eye?ease(u,6,10):0);
 frame(g,X+x,Y+y);
 if(u<=7){
   flyby(g,u,neg);
   splinters(g,u,p.void,.57);
   silk(g,u+1,true);
   shards(g,u+7,p.ink,p.gold);
   shatter(g,u+7,{scale:2.47,stroke:true,bank:true});
 }
 const a=ease(u,0,12);
 const move=1+.018*u;
 if(eye&&u>=8)iris(g,m,u,neg);
 if(u>=8)flyby(g,u,neg,eye);
 // Only the tips cross the face.
 const reveal=eye&&u>=8;
 frame(g,reveal?-262:0,reveal?-37:0);
 print(g,neg?m.invBolt:m.bolt,0,0,(reveal?1702:1472)*move,879*move,.107-.078*a,1,.505,.462);
 g.restore();
 if(u>=11)twinkle(g,u,neg);
 g.restore()
}
export async function prepare(kind,soft=false){
 if(!['pupil','duet','blink'].includes(kind))throw Error('Use pupil, blink or duet');
 const m=await stock();
 return (g,t)=>{
   if(t<15)occult(g,t,m);
   else if(t<18)flashCut(g,t,m,soft);
   else if(t<21)recoil(g,t,m);
   else if(t===21)explodeMono(g,m);
   else poster(g,t,m,kind);
   develop(g,t,soft,{split:1.38,focus:.54})
 }
}
