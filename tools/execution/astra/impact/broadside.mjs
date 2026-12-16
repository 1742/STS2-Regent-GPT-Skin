import {X,Y,W,H,PI,TAU,sin,cos,frame,ease,mix,disc,star,lines,field,seq,print,hash,colors as p,oval,moon,cut} from './graphics.mjs';
import {shatter} from './beetle.mjs';
import {shards,slant,paperBurst} from './fracture.mjs';
import {tracks} from './occultation.mjs';

// The diagonal of the eye and its counterweight are inherited from
// the gold edge of the sleeve and the split in the silhouette.
export function inset(g,img,x,y,w,h,angle,shear,ink=p.ink,zoom=1,crop=0){
 frame(g,x,y,angle);
 const box=[-w/2+shear,-h/2,w/2,-h/2,w/2-shear,h/2,-w/2,h/2];
 lines(g,box,ink,8,true);g.clip();
 const z=Math.max(w/img.width,h/img.height)*zoom;
 print(g,img,crop,0,img.width*z,img.height*z);g.restore()
}
export function prints(g,u,m,kind){
 const {eye,hand,moon:phase,hook,eyeGold,horn,look}=m.tiles;
 const a=ease(u,.5,3),v=1-a,drift=4.8*(u-4);
 const w=560+u*4.7,h=157+u*1.28;
 const x=278-v*302-drift*.8,y=557+v*83+drift*.4;
 frame(g,x,y,slant);
 lines(g,[-.51*w,-h*.58,w*.51,-h*.56,w*.48,h*.69,-w*.53,h*.62],p.ink);
 lines(g,[-w*.41,-h*.59,w*.49,-h*.67,w*.42,-h*.59],p.gold);
 lines(g,[-w*.5,h*.55,w*.36,h*.53,w*.32,h*.62,-w*.34,h*.62],p.violet);
 g.restore();
 inset(g,kind==='brush'?eyeGold:eye,x,y,w,h,slant,26,p.void,1.11,-22+1.4*u);
 // Sequential crops are impressions of the same eclipse in the first act.
 const imgs=kind==='regalia'?[horn,look,hook]:[hand,phase,hook];
 for(let i=0;i<3;i++){
   const pos=953+i*122+v*(161+i*66)+drift*.31;
   const depth=161-i*34+v*8-drift*.15;
   const h=122-i*6;
   frame(g,pos,depth,-.15);
   lines(g,[-59,-h*.5,51,-h*.5,64,h*.58,-63,h*.58],i===1?p.gold:p.ink);
   inset(g,imgs[i],0,-3,114,h,.0,10,p.ink,1.06);
   g.restore()
 }
}
export function theatre(g,u,reverse,small=false){
 const ink=reverse?p.paper:p.ink;
 frame(g,0,0,-.068);
 // Grounded vanishing lines. Curved lower edges are the three trims
 // of the garment, interrupting the much faster outward movement.
 for(let i=0;i<7;i++){
   const q=(i*.16+u*.021)%1;
   const y=111+q*q*374;
   g.beginPath();g.moveTo(-990,y*.74);g.quadraticCurveTo(0,y+.64*(y-111),997,.31*y);
   g.lineWidth=.8+q*2.9;g.strokeStyle=ink;g.stroke()
 }
 for(let i=0;i<11;i++){
   const x=(i-5)*93;
   lines(g,[x*.27,117,x*2.06,483,x*2.06+2.7,483],ink)
 }
 g.restore()
}
export function phases(g,u,reverse,accent=p.gold){
 // A finite arc of the same phases as her title strip. Large enough
 // for the waxing and waning shapes to be identifiable at game size.
 const ink=reverse?p.white:p.void;
 frame(g,0,0,-.246);
 const r=272+u*8;
 const a=-1.46-u*.042;
 oval(g,0,0,r*1.43,r*.91,ink,1.6,0,a-.78,a+2.21);
 oval(g,0,0,r*1.51,r*.99,reverse?ink:accent,3.4,0,a-.37,a+2.8);
 for(let i=-4;i<=4;i++){
   const theta=a+i*.184;
   const h=(i===0?29:18)*(.8+u/24);
   moon(g,1.43*r*cos(theta),r*.91*sin(theta),h,i*.203,ink,.07)
 }
 g.restore()
}
export function emblems(g,u,negative,accent=p.gold){
 const ink=negative?p.white:p.ink;
 // These marks approach along curves, not an isotropic particle field.
 for(let j=0;j<3;j++){
   for(let i=0;i<(j===0?8:j===1?11:4);i++){
     const k=i*31+j*17;
     const v=(hash(k+27)+u*(.021+.009*j))%1;
     const r=94+Math.pow(v,1.67)*(j===2?765:653),angle=hash(k+9)*TAU+.4*v;
     const x=cos(angle)*r,y=sin(angle)*r;
     const size=(v*v+.024)*(j===0?47:j===1?85:183);
     const col=negative?ink:j===0?accent:j===1?ink:i%2?ink:p.violet;
     if(i%3===0)star(g,x,y,size*1.36,size*.91,col,angle-.1,j===0?.28:.14);
     if(i%3===1){
       frame(g,x,y,angle);
       lines(g,[-size,0,0,-size*.19,size*.91,0,0,size*.22],col);
       lines(g,[-size*1.5,0,-size*1.2,-size*.08,-size,0,-size*1.2,size*.08],col);g.restore()
     }
     if(i%3===2)moon(g,x,y,size*.49,.46,col,angle);
   }
 }
}
function fan(g,u,col,thick,angle,slots,seed=0){
 for(let i=0;i<slots;i++){
   const a=(i+hash(i+777+seed)*.8)*TAU/slots+angle;
   const w=thick*(.17+.79*hash(i+seed+76));
   const away=hash(i+seed+13)*291;
   const t=120-125*ease(u,0,2.5)+ease(u,4,10)*(64+away*.26);
   frame(g,0,0,a);
   lines(g,[t+away*.55,0,1050,-w,1091,w*.69],col);
   if(i%5===1)lines(g,[t+away*.72,-5,1089,-w*1.31,1089,-w*1.44],col);
   g.restore()
 }
}
export function burstGround(g,u,m,kind){
 const b=m.burst;
 const broad=(img,z,angle=0,alpha=1)=>print(g,img,0,0,1439*z,837*z,angle,alpha,.533,.455);
 const settle=ease(u,0,5),zoom=1.04+.14*settle+.024*u;
 if(u===0){
   paperBurst(g,b.rays,1.03);
   fan(g,0,p.void,61,0,25,16);
 }else if(kind==='litho'){
   broad(b.mid,zoom,-.028*settle);
   broad(b.gold,1.08+.05*u,.041-.004*u);
   broad(b.black,1.05+.016*u,-.01);
   fan(g,u,p.void,24,-.021,15,88);
 }else if(kind==='regalia'){
   fan(g,u,p.gold,87,.07,12);
   fan(g,u,p.violet,83,.113,23,8);
   fan(g,u,p.ink,39,.04,22,92);
   broad(b.black,zoom,0,1);
 }else{
   broad(b.mid,zoom,.01*settle);
   broad(b.gold,1.07+.025*u,-.055);
   paperBurst(g,b.rays,1.04+.029*u,-.02);
   fan(g,u,p.ink,26,.04,18);
 }
}
export function after(g,u,m,reverse){
 const col=reverse?p.paper:p.ink;
 print(g,reverse?m.counter:m.screen,0,0,1600,940,.002*u,reverse?.33:1,.524,.465);
 theatre(g,u,reverse);
 // Moving sleeve edge with the same sweeping lower contour as the preceding shot.
 frame(g,0,0,-.36);
 const y=209+u*7;
 g.beginPath();g.moveTo(-1200,y-125);g.bezierCurveTo(-11,y-4,373,y+114,997,y-496);
 g.bezierCurveTo(220,y+327,87,y+94,-1200,y-33);g.closePath();
 g.fillStyle=col;g.fill();
 g.translate(0,55);
 g.beginPath();g.moveTo(-1200,y-125);g.bezierCurveTo(-11,y-4,373,y+114,997,y-496);
 g.strokeStyle=reverse?p.paper:p.gold;g.lineWidth=18;g.stroke();
 g.restore();
 phases(g,u,reverse)
}
export function finalStar(g,u,reverse){
 const [w,h]=[[36,44],[241,183],[149,119],[75,78]][u-11];
 const k=reverse?p.white:p.ink;
 star(g,0,0,w,h,k,0,.081);
 star(g,0,0,Math.max(w*.6,45),Math.max(h*.72,44),k,0,.24)
}
export function burst(g,t,kind,m){
 const u=t-21,reverse=u===11||u===12;
 const [x,y]=seq(u,[[0,-9,-4],[1,8,5],[2,-5,3],[3,3,-1],[4,0,0]]);
 field(g,reverse?p.void:p.paper);
 frame(g,X+x,Y+y);
 if(u>0)after(g,u,m,reverse);
 if(u<=7)burstGround(g,u,m,kind);
 if(u>=1)emblems(g,u,reverse);
 g.restore();
 if(u>=1&&!reverse)prints(g,u,m,kind);
 frame(g,X+x,Y+y);
 if(u<=7){
   tracks(g,u+1,kind,true,u===0);
   fan(g,u,p.ink,5,-.02,11,67);
   shards(g,u+7,p.ink,p.gold);
   shatter(g,u+7,{scale:2.85,stroke:u>0});
 }
 if(u>=11)finalStar(g,u,reverse);
 g.restore()
}
