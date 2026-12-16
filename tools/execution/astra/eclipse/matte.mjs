// Chroma mattes for H3 footage and color timing of the sky. No actor geometry moves here.
import {C,W,H,S,P,Q,clamp,ease,mix,root,loadImage,light} from './cine.mjs';
export const [day,night]=await Promise.all(['evening','midnight'].map(name=>
 loadImage(root+'/v006/keys/'+name+'.png')));
const c=C(W,H),bg=c.getContext('2d');
const ring=C(W,H),rg=ring.getContext('2d');

export function frontSky(g,t,move,sx,sy,{test=false,trim=false,bare=false}={}){
 // The horizontal pan and the translation of the sun must be the same.
 const dx=(1440-sx)*(1-move),dy=-88*(1-move);
 const w=1840,h=914;
 bg.drawImage(day,-536+dx,-60+dy,w,h);
 const x=dx+sx,y=dy+sy;
 if(!bare){
   light(bg,x,y,560,.83,.22,'#ffbd86');
   light(bg,x,y,263,1,.14,'#ffb785');
   light(bg,x,y,119,1,.10,'#ffb088');
 }
 const top=bg.getImageData(0,0,P,Q).data;
 const im=g.getImageData(0,0,P,Q),p=im.data,mask=new Uint8Array(P*Q);
 // Estimate the local screen colour away from the hand.
 const sample=4*(Math.round(58*S)*P+Math.round(1255*S)),sr=p[sample],sg=p[sample+1],sb=p[sample+2];
 const maxdiff=Math.max(63,sb-sr-7);
 let pastHem=false;
 for(let row=0,k=0;row<Q;row++)for(let col=0;col<P;col++,k+=4){
   const i=col/S,j=row/S;
   const r=p[k],q=p[k+1],b=p[k+2];
   // The lavender shadows have little green. Distance keeps indigo fabric opaque.
   const blue=b-r, green=q-r;
   let a=ease(blue,Math.max(37,maxdiff-57),maxdiff)*ease(green,-16,sg-sr-4)*ease(q,91,120);
   // Remove the old cel's distant wisps below the passing fingertips.
   if(j>464&&i>690){
     if(trim){
       // The peach clouds touch the moving sleeve near its hem. Follow the
       // first sky/peach transition after the piping on EVERY scanline.
       // A fixed rectangular holdout cut into the cloth in the first assembly.
       if(t<0){
         const endOfHand=t<-11?697:t===-11?748:t===-10?786:750;
         const low=t<=-10?465:t===-9?648:652;
         if((i>endOfHand&&j>low)||i>977)a=1;
       }else{
         if(i>950&&j>497)a=1;
         if(j>645&&i>=764){
           if(i===764)pastHem=false;
           const peach=ease(r-b,-5,20)*ease(r,141,196);
           a=pastHem?1:Math.max(a,peach);
           if(a>.95)pastHem=true;
         }
       }
     }else if(j>481){
       const boundary=t<0?780+Math.min(160,-t*9):751+95*ease(t,0,16);
       if(i>boundary&&j>635-(i-910)*.21)a=1;
       if(i>1022&&j>447&&t<0)a=1;
     }
   }
   mask[k>>2]=255*a;
   if(test){p[k]=p[k+1]=p[k+2]=a*255;continue}
   const strength=bare||t<0?0:ease(t,5,16);
   const arm=strength*ease(i,664,880)*(1-ease(j,237,449));
   const shade=.36*arm;
   p[k]=mix(mix(r,44,shade),top[k],a);
   p[k+1]=mix(mix(q,23,shade),top[k+1],a);
   p[k+2]=mix(mix(b,104,shade*.83),top[k+2],a);
 }
 g.putImageData(im,0,0);
 return [x,y,mask];
}

export function keyed(source,{cool=.18,outline=0}={}){
 const g=source.getContext('2d');
 const im=g.getImageData(0,0,P,Q),p=im.data;
 // During the wipe the first pixel can be covered by cloth. Sample the
 // remaining green, or treat a frame filled by a sleeve as a fully opaque cel.
 let index=0;
 if(p[1]-p[0]<120){
   for(let k=0;k<p.length;k+=4*313){
     if(p[k+1]-p[k]>p[index+1]-p[index])index=k;
   }
   if(p[index+1]-p[index]<80)return source;
 }
 const red=p[index],blue=p[index+2],green=p[index+1];
 const maxGreen=Math.max(50,green-red);
 for(let k=0;k<p.length;k+=4){
    const r=p[k],y=p[k+1],b=p[k+2];
    // On a turquoise screen, G minus R gives a stable key even where G and B match.
    const spill=y-r;
    const a=1-ease(spill,4,maxGreen-14);
    if(a<.004){p[k+3]=0;continue}
    const s=1-a;
    const rr=clamp((r-red*s)/Math.max(a,.16)/255)*255;
    const bb=clamp((b-blue*s)/Math.max(a,.16)/255)*255;
    const gg=Math.min((y-green*s)/Math.max(a,.16),rr+Math.max(0,(bb-rr)*.15));
    p[k]=mix(rr,56,cool);
    p[k+1]=mix(gg,31,cool);
    p[k+2]=mix(bb,129,cool*.68);
    p[k+3]=255*a;
 }
 g.putImageData(im,0,0);
 if(outline>0){
   rg.clearRect(0,0,W,H);rg.drawImage(source,0,0,W,H);
   rg.globalCompositeOperation='source-in';rg.fillStyle='#ffe1a3';rg.fillRect(0,0,W,H);
   rg.globalCompositeOperation='source-over';
   g.save();g.globalAlpha=outline;g.globalCompositeOperation='destination-over';g.drawImage(ring,1,-1,W,H);g.restore();
 }
 return source;
}
