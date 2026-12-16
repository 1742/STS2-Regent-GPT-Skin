// Same number of frames, same white flare, separate changes to the
// volume of the painted disk, the burning edge and the surviving eyelid.
import {shot} from './pulse-studies.mjs';
import {iris} from './v003.mjs';
import {grit} from './penumbra.mjs';
import {frame,print,disc,colors as p,TAU,seq} from './graphics.mjs';

export const light=[
 [0,44,58,-.066,.115],[.23,40,49,-.055,.112],[.392,82,97,-.043,.111],
 [.549,381,179,-.025,.086],[.752,612,292,-.013,.086],[1,549,272,-.011,.094]
];
// The left and right ends of the white flare slide away on different
// planes. Let the arc cross the cut once and continue from the same spot.
export const drift=[
 [244,0,0,0,0],[245,.52,.34,.52,.37],[248,.90,.57,.78,.69],
 [255,1.31,.74,1.10,.98],[267,1.82,.87,1.48,1.34],[262,2.11,1.06,1.66,1.53]
];
export const pull=[
 [241,-.36,-.21,-.19,-.14],[243,.26,.28,.27,.32],[246,.66,.56,.54,.55],
 [253,1.19,.79,.79,.74],[260,1.67,.99,1.18,1.09],[259,1.98,1.19,1.34,1.35]
];
export const stagger=(clocks,track=light)=>track.map((a,i)=>[...a,...clocks[i]]);

// The lash is part of the original eye engraving. The two cuts leave
// different amounts of ink above the old rim. No full-frame dissolve.
export function lid(amount){
 return (g,m,[a])=>{
   const t=8.23+.51*(3+a);
   iris(g,{...m,maskEye:m.rim},t,true);
   const [h]=seq(a,amount);
   if(h<=0)return;
   frame(g,0,0,-.127);
   g.beginPath();
   g.moveTo(-940,80);g.lineTo(-940,-155-h*.82);
   g.bezierCurveTo(-459,-196-h,263,-70-h,920,-211-h);
   g.lineTo(920,136);g.closePath();g.clip();
   g.rotate(.127);
   iris(g,{...m,maskEye:m.lash},t,true);
   g.restore()
 }
}
const full=lid([[0,138],[1,138]]);
const sweep=lid([[0,130],[.23,90],[.392,64],[.549,30],[.752,0],[1,0]]);

// A second exposure of the original brush, developed only at the outer
// edge. The two tails catch the light on the way out, the disk stays dark.
export function gust(g,m,[a,w,h,t,f,r]){
 const [z,wind,alpha]=seq(a,[[0,1,-.06,.18],[.23,1.018,-.052,.29],[.392,1.064,-.013,.47],
    [.549,1.152,.029,.63],[.752,1.29,.117,.91],[1,1.42,.169,.41]]);
 const s=m.sun;
 frame(g,0,0);
 g.beginPath();g.rect(-940,-610,1880,1220);g.arc(0,0,r-2,0,TAU,true);g.clip('evenodd');
 const scale=r*z/s.r;
 print(g,s.hot,0,0,s.hot.width*scale,s.hot.height*scale,wind,alpha,s.cx/s.hot.width,s.cy/s.hot.height);
 grit(g,m.frost,r*(1+(z-1)*.6),-.15+wind,.7*alpha);
 g.restore()
}

// Reveal a hairline of a crescent as the pupil lines up, then let the
// moving highlight run across the grain of the hand-drawn bright limb.
export function crescent(g,m,[a,w,h,t,f,r]){
 const [offset,angle]=seq(a,[[0,18,.49],[.23,10,.74],[.392,4,.98],[.549,1,1.18],[1,0,1.8]]);
 if(offset<.6)return;
 frame(g,0,0,angle);
 g.beginPath();g.arc(0,0,r-.2,0,TAU);g.clip();
 disc(g,0,0,r,p.white);
 disc(g,offset,0,r+.3,p.void);
 g.restore()
}
const heavy=stagger(drift),live=stagger(pull);
export const cuts={
 plain:shot(light),shuttle:shot(heavy),lift:shot(live),
 lash:{...shot(live),lash:full},brush:{...shot(live),lash:sweep},
 wind:{...shot(live),rim:gust},bow:{...shot(live),rim:crescent},
 cross:{...shot(heavy),lash:sweep,rim(g,m,key){gust(g,m,key);crescent(g,m,key)}}
};
