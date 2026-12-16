// Film lighting in plate coordinates. Only light is procedural. The actor's
// profile, eye movement, lashes, blink and the hand come from the filmed cels.
import {W,P,Q,S,clamp,ease,mix,bell,light,disk,spark,path} from './cine.mjs';

const up=[[11,456,274],[12,465,255],[13,469,240],[14,472,235],[15,475,242],
 [16,475,261],[17,476,282],[18,476,299],[19,475,308],[20,475,312],[21,474,315],
 [22,474,318],[24,474,320],[26,474,322],[29,474,324],[31,474,325],[38,474,326]];
const arm=[[0,474,326],[2,476,324],[4,477,321],[6,480,319],[8,481,315],[10,485,311],
 [12,486,308],[14,488,302],[16,489,298],[18,491,295],[20,491,294],[22,492,291],[24,494,290],[26,494,288]];

export const pupil=(start,t)=>path(start?up:arm,t);
// Sample on the sunward side of the actual matte. The narrow warm cel plane
// leaves the cheek and sleeve as the visible area of the solar disc goes out.
export function sunlight(ctx,mask,start,t,move,occ,amount=1){
 const [x,y]=pupil(start,t);
 const pre=start?.14+.86*move:1;
 const cover=start?0:occ.coverage,visible=clamp(1-cover);
 const strength=amount*pre*(1-ease(cover,.58,1));
 const golden=pre*(1-ease(cover,.86,.999));
 const data=ctx.getImageData(0,0,P,Q),p=data.data;
 // A diagonal terminator travels from her jaw towards the nose and eyelid.
 const cross=ease(cover,.04,.987),axis=-176+303*cross;
 const rim=Math.round(4*S)-P*Math.round(3*S);
 for(let row=0,k=0;row<Q;row++)for(let col=0;col<P;col++,k++){
   const i=col/S,j=row/S;
   if(mask[k]>249)continue;
   const body=1-mask[k]/255;
   const face=ease(i,162,290)*(1-ease(i,616,677))*
       ease(j,89,150)*(1-ease(j,482,589));
   const r=p[4*k],g=p[4*k+1],b=p[4*k+2];
   const v=i-x-(j-y)*.69;
   const value=ease(r,62,184);
   const lit=face*value*ease(v,axis-2,axis+1);
   const shadow=face*(1-ease(v,axis+1,axis+5))*cross;
   const warm=amount*golden*lit*body;
   const cool=amount*.112*body*shadow;
   let inner=0;
   if(j>=9&&i<W-10&&strength>.001){
     const hand=ease(i,640,950);
     const dx=Math.round((8-4*hand)*S),dy=Math.round((4+5*hand)*S);
     // Backlight stays thin on the face. A brighter hair rim widens at the tips.
     const near=mask[k+rim]/255,far=mask[k+dx-P*dy]/255;
     inner=body*strength*(.49*near+.30*far)*(.71+.28*value);
   }
   p[4*k  ]=mix(mix(r,45,cool)+warm*16,255,inner);
   p[4*k+1]=mix(mix(g,30,cool)+warm*9,241,inner);
   p[4*k+2]=mix(mix(b,107,cool)-warm*7,190,inner);
 }
 ctx.putImageData(data,0,0);
 // Never place a catchlight over the closed eyes during the first blink.
 const arrive=start?ease(t,11,17):1;
 const slit=visible>.0003?bell(cover,.969,.091)*ease(visible,.0003,.011):0;
 const eye=arrive*amount*(1-ease(cover,.97,1));
 if(eye<.005)return;
 ctx.save();ctx.translate(x+1.7,y+1.4);
 ctx.rotate(Math.atan2(occ.fy-y,occ.fx-x));
 light(ctx,0,0,59+38*slit,.7,.16*eye+.12*slit,'#ffb44f');
 ctx.globalAlpha=.89*eye;
 disk(ctx,0,0,2.65,'#ffe488');disk(ctx,-.2,-.5,1.53,'#fffff1');
 if(slit>.005){
   light(ctx,0,0,121,.028,.86*slit,'#ffdf87');
   light(ctx,0,0,38,.125,.96*slit,'#fff0b4');spark(ctx,0,0,5.6*slit+.45);
 }
 ctx.restore();
}
