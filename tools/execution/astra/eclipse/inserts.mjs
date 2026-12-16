// Three-colour inserts, printed directly from this cut's two close-ups.
// The tiny stamps at the other side of the burst still show the battle.
import {C,W,H,S} from './cine.mjs';

function tint(src,eye){
 const [cx,cy,w,h,angle]=eye?[632,407,1260,356,0]:[1051,158,366,143,.30];
 const c=C(eye?160:128,eye?30:24),g=c.getContext('2d');
 g.translate(c.width/(2*S),c.height/(2*S));
 g.scale(c.width/(S*w),c.height/(S*h));g.rotate(angle);
 g.drawImage(src,-cx,-cy,W,H);
 const data=g.getImageData(0,0,c.width,c.height),p=data.data;
 const palette=[[19,11,41],[117,64,237],[255,247,223]];
 for(let i=0;i<p.length;i+=4){
   const x=i/4%c.width,y=Math.floor(i/4/c.width);
   const grain=9*Math.sin(x*1.4+y*.8)*Math.cos(y*1.4-x*.8);
   const r=p[i],b=p[i+2],v=p[i+1],l=.28*r+.57*v+.15*b+grain;
   const band=eye?(l<117?0:l<174?1:2):
     (r>207&&v>180?2:b-r<46&&r-v>9?0:l<160?1:2);
   [p[i],p[i+1],p[i+2]]=palette[band];p[i+3]=255;
 }
 g.putImageData(data,0,0);return c;
}

export function impressions(shot,keys){
 const eyeFrame=shot.cuts[2]+keys.eye,fingerFrame=shot.cuts[1]+keys.finger;
 const prints={};
 const press=(canvas,f)=>{
   if(f===eyeFrame)prints.eye=tint(canvas,true);
   if(f===fingerFrame)prints.finger=tint(canvas,false);
 };
 return {press,images(){
   // Normally these are captured on the first pass. Preserve direct frame
   // access for the inspection tools, even when starting at the impact.
   if(!prints.eye||!prints.finger){
     const plate=C(W,H),g=plate.getContext('2d');
     for(const f of [fingerFrame,eyeFrame]){
       shot.draw(g,f);press(plate,f);
     }
   }
   return prints;
 }};
}
