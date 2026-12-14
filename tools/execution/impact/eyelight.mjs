import {art,separate} from './plates.mjs';
import {X,Y,W,H,PI,TAU,sin,cos,frame,ease,mix,disc,star,lines,field,seq,print,hash,colors as p,oval,moon,cut,flare,transformPixels,halftone,hypot,sat} from './graphics.mjs';
import {slant,shards} from './fracture.mjs';
import {shatter} from './beetle.mjs';
import {silk,grit} from './penumbra.mjs';
import {splinters} from './punch.mjs';
import {theatre,phases,inset} from './broadside.mjs';

export async function impressions(m){
 const [eye,blade,salt]=await Promise.all(['iris-print','bolt','salt'].map(n=>art(n,'v002')));
 m.iris=eye;
 m.inverse=transformPixels(eye,(p,j)=>{
   const l=p[j]*.34+p[j+1]*.53+p[j+2]*.13;
   const v=251*ease(l,74,14);
   p[j]=p[j+1]=p[j+2]=Math.max(5,v);
 });
 const mask=(r,g,b)=>(247-g)/236;
 m.bolt=separate(blade,p.void,mask);
 m.invBolt=separate(blade,p.white,mask);
 m.hitBolt=separate(blade,'#5423f3',mask);
 m.wall=separate(salt,p.void,r=>r/241);
 return m
}
function cards(g,u,m,iris){
 const a=ease(u,.65,3.44);
 const r=12*(1-a)+5;
 for(let j=0;j<3;j++){
   const img=[m.tiles.hand,m.tiles.moon,m.tiles.hook][j];
   const x=948+j*151+(1-a)*(225+j*56)+u*2;
   const y=104-j*17+(1-a)*65-u*.91;
   const w=154-j*6,h=124-j*7;
   frame(g,x,y,-.187);
   lines(g,[-w*.57,-h*.57,w*.61,-h*.55,w*.33,h*.58,-w*.52,h*.61],j===0?p.gold:p.ink);
   inset(g,img,0,0,w,h,0,15,p.ink,1.01);
   g.restore()
 }
}
function eyeBand(g,m,u){
 const a=ease(u,.8,3.2),x=268-439*(1-a)-u*3.5,y=535+(1-a)*208+u*1.86;
 frame(g,x,y,slant);
 const h=171+.9*u,w=637+u*4;
 lines(g,[-.68*w,-h*.57,w*.54,-h*.6,w*.38,h*.67,-w*.7,h*.51],p.ink);
 lines(g,[-.6*w,-h*.67,.51*w,-h*.66,.46*w,-h*.55,-.41*w,-h*.55],p.gold);
 lines(g,[-.61*w,h*.56,.44*w,h*.56,.383*w,h*.84,-.33*w,h*.63],p.violet);
 frame(g,0,0);
 lines(g,[-w*.55,-h*.5,w*.49,-h*.5,w*.424,h*.46,-w*.59,h*.5]);g.clip();
 print(g,m.iris,0,0,w*1.124,w*1.124*.562,0,1,.52,.593);
 g.restore();g.restore()
}
export function signature(g,u,neg=false){
 const ink=neg?p.paper:p.ink;
 // A whiplash of skirt edging, like the last gold seam in F158.
 frame(g,0,0,-.34);
 const y=142+u*8;
 g.translate(0,y);
 cut(g,'M-1071 -158 C-66 188 493 64 1060 -570 C417 305 -225 152 -1071 -31Z',ink);
 cut(g,'M-1071 -172 C-36 140 551 48 1060 -582 C471 107 -111 155 -1071 -152Z',neg?p.paper:p.gold);
 cut(g,'M-1071 -63 C-68 269 588 78 1060 -553 C413 345 -224 196 -1071 -2Z',neg?p.paper:p.violet);
 g.restore()
}
function procession(g,u,neg){
 // Close shapes travel faster, with two deliberately cropped by the gate.
 const ink=neg?p.paper:p.void;
 const symbols=[
   [-.37,32,18,1],[-.06,121,47,0],[.26,100,19,1],[.51,293,68,0],[.65,213,41,2],
   [.98,119,21,0],[1.75,99,42,1],[1.98,113,49,2],[2.31,161,29,0],
   [2.92,199,64,0],[3.09,258,55,1],[3.37,112,38,1],[3.75,179,84,0],
   [3.91,122,32,1],[4.49,75,29,2],[5.13,84,26,0],[5.53,84,17,1],[5.98,93,27,2]];
 for(let i=0;i<symbols.length;i++){
   const [angle,root,size,which]=symbols[i];
   const z=1+(.69+.44*hash(i))*(Math.pow(1.097,u)-1);
   const r=root*z,a=angle+.07*Math.sin(u*.21+i*.43);
   frame(g,cos(a)*r,sin(a)*r,a,size*z*.52);
   const col=neg?ink:i%5===0?p.gold:i%4===0?p.violet:ink;
   if(!which)star(g,0,0,1.8,.89,col,-a-.12,.19);
   if(which===1){
     lines(g,[-1.67,0,0,-.29,.86,0,0,.29],col);
     lines(g,[-.4,.44,.28,.31,1.52,.48,.19,.55],col)
   }
   if(which===2)moon(g,0,0,.61,.35,col,.07);
   g.restore()
 }
}
function panel(g,u,m,negative){
 const z=1.32+.022*(u-7)+.057*ease(u,6,10);
 const w=1280*z,h=720*z;
 // Align the pupil, not the midpoint of the source canvas, with the seal.
 frame(g,0,0,-.066);
 g.beginPath();
 g.moveTo(-939,-79);
 g.quadraticCurveTo(0,-356,972,-302);
 g.lineTo(1010,133);g.quadraticCurveTo(109,417,-986,192);g.closePath();g.clip();
 print(g,negative?m.inverse:m.iris,0,0,w,h,0,1,860/1672,552/941);
 g.restore()
}
export function blink(g,u,neg,iris){
 const i=u-11;
 const [w,h]=[[41,45],[297,223],[216,152],[104,88]][i];
 const ink=neg?p.white:p.void;
 if(iris){
   star(g,0,0,w*1.36,h*1.25,neg?p.void:p.white,0,.104);
   star(g,0,0,w,h,ink,0,.156);
   star(g,0,0,w*.36,h*.35,neg?p.void:p.wheat,0,.22)
 }else{
   star(g,0,0,w,h,ink,0,.115);
   star(g,0,0,w*.63,h*.86,ink,0,.22)
 }
}
export function afterimage(g,t,m,iris,soft){
 const u=t-21,b=m.burst;
 const neg=u===11||u===12,ink=neg?p.white:p.void;
 const [dx,dy]=seq(u,[[1,9,4],[2,-4,2],[3,2,-1],[4,0,0]]);
 const zoom=1.039+ease(u,0,6)*.125+.011*u;
 field(g,neg?p.void:'#fff8e9');
 frame(g,X+dx,Y+dy);
 print(g,neg?m.counter:m.screen,0,0,1640,960,-.085+.008*u,neg?.22:1,.52,.48);
 theatre(g,u,neg);
 signature(g,u,neg);
 if(iris&&u>=5){
   g.save();
   g.globalAlpha=ease(u,4,8);
   panel(g,u,m,neg);
   g.restore()
 }
 if(u<=7){
   const pass=(img,z,a=0,k=1)=>print(g,img,0,0,1482*z,878*z,a,k,.533,.46);
   pass(b.mid,zoom,-.023+.003*u);
   pass(b.gold,1+.034*u,.032-.004*u);
   pass(b.black,1.06+.012*u,.016-.003*u);
   // Reveal a pressure wave behind the three pieces as the silhouette splits.
   grit(g,m.wall,98+24*u,-.73+.092*u,u>4?.62:.98)
 }
 if(!iris||u<8)phases(g,u,neg);
 procession(g,u,neg);
 g.restore();
 if(!neg&&(!iris||u<8))cards(g,u,m,iris);
 if(!iris&&!neg)eyeBand(g,m,u);
 frame(g,X+dx,Y+dy);
 if(u<=7){
   splinters(g,u,ink,.85);
   silk(g,u+1,true);
   shards(g,u+7,p.void,p.gold);
   shatter(g,u+7,{scale:2.66,stroke:true})
 }
 // A front impression overlaps the photographs and runs past the gate.
 const drift=1+.023*u;
 print(g,neg?m.invBolt:m.bolt,0,0,1442*drift,836*drift,.095-.007*u,1,.504,.465);
 if(u>=11)blink(g,u,neg,iris);
 g.restore()
}
