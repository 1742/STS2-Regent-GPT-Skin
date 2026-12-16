// Condense the first half so that *both* the full-field break and
// the cut back to the sleeve have the same timecodes as v015.
import {X,Y,frame,disc,star,oval,field,lines,cut,colors as p,print,mix,sat,ease,seq,hash,sin,cos,PI,TAU,flare} from './graphics.mjs';
import {newStock,mainBurst,endPrint,columns,offRegister} from './front.mjs';
import {occult,grit,plume,silk} from './penumbra.mjs';
import {flashCut,explodeMono,splinters,seam} from './punch.mjs';
import {gesture,rail,recoil} from './v003.mjs';
import {expose,answer,register} from './v004.mjs';
import {shards,slant} from './fracture.mjs';
import {shatter,targetPlate} from './beetle.mjs';

export const keys=[159,163,166,169,170,171,172,173,174,175,176,178,179,180,181,182,184,187,188,190,191,192,193,194];
export const stage=[
 ...[0,1.28,2.74,4.38,5.83,7.16,8.38,9.44,10.49,11.65,12.22,13,14].map(v=>['eclipse',v,v]),
 ['break',15,15],['break',16,16],['break',17,17],['register',0,17],
 ['answer',0,18],['recoil',18,18],['recoil',19,19],['recoil',20,20],['lift',0,21],
 ...[1,2,3,4,5,6,7].map(v=>['rays',v,v+21]),
 ...[0,1,2,3,4,5,6].map(v=>['gaze',v,v+29])
];
// Cut velvet arc that is only visible during the second pass of the light.
export function orbitBack(g,m,t,r,cover){
 const z=ease(t,3.7,9)*(1-ease(t,9,12));
 if(!z)return;
 frame(g,0,0,slant+.061*cover);
 // Two sets of thin, fast ornament carried on the last remaining roll of cloth.
 for(let i=0;i<2;i++){
   const sign=i?1:-1;
   const rx=(292+236*(1-cover))*sign;
   for(let j=0;j<5;j++){
     const k=(t*.094+.09*j)%1,x=rx*(1-k);
     const y=sign*(-159+100*(1-k)**2);
     const s=(j===4?9:3.75)*z;
     star(g,x,y,s,s*1.35,j===4?p.wheat:p.petal,slant,.22)
   }
 }
 g.restore();
}
export function returnWave(g,j,m){
 if(!j){
   answer(g,m,1);
   return
 }
 const r=[0,178,225,357][j];
 field(g,p.void);frame(g,X,Y);
 const w=[0,200,448,853][j];
 grit(g,m.cold,r*1.37,.44-.19*j);
 grit(g,m.rust,r*1.045,.31-j*.157,.91);
 grit(g,m.frost,r,.27-j*.146,.98);
 plume(g,m,14+j,r,.29*j);
 frame(g,0,0,slant);
 // Thin continuation of the sleeve; a contact shadow opens below it.
 const y=j*9.1;
 cut(g,'M-951 -8 Q-571 -42 -35 -26 L229 -28 Q-276 -26 -951 64Z',p.indigo);
 cut(g,'M-900 36 Q-624 -20 -169 -27 Q-453 -32 -900 6Z',p.wheat);
 cut(g,'M85 -24 Q391 -8 940 -71 L904 -101 Q565 -27 85 -24Z',p.violet);
 oval(g,0,0,w,w*.25,p.gold,2.96,.052,2.91,5.81);
 oval(g,0,0,w*1.1,w*.276,p.paper,1.22,.04,-.51,2.48);
 for(let i=0;i<12;i++){
   const k=hash(i+88),a=k>.5?1:-1;
   const x=a*(106+hash(i+17)*w*.82);
   const v=29*(1+hash(i+51)*.78);
   const h=(5+hash(i+79)*21)*j;
   lines(g,[x,v,x+h,v-2.3,x+h*.25,v+2],i%3?p.gold:p.petal)
 }
 g.restore();
 shatter(g,3+j,{stroke:true,bold:true,scale:2.58});
 shards(g,4+j,p.paper,p.gold);
 seam(g,462+j*130,p.paper,5-j*1.08);
 flare(g,0,0,437,28,'#ffaf50',.49);
 if(j===3){
   star(g,0,0,169,115,p.wheat,slant,.151);
   star(g,0,0,136,96,p.white,slant,.11)
 }
 g.restore()
}
export function rayPress(g,u,m){
 const [x,y,v]=seq(u,[[1,9,6,1],[2,-7,-2,2.04],[3,3,1,3.12],[4,-1,0,4.53],[5,0,0,5.17],[6,0,0,5.56],[7,0,0,5.92]]);
 const k=ease(u,0,6);
 field(g,p.paper);frame(g,X+x,Y+y);
 const b=m.burst;
 const z=1.06+.136*ease(u,0,4.3)+.002*u;
 // The plates keep independent transform keys. No opacity fade to the end frame.
 print(g,m.half,0,0,1664,942,-.103+.009*v,1,.533,.471);
 print(g,m.cutBlue,0,0,1518*z,837*z,-.032+.016*k,1,.49,.44);
 print(g,m.cutBlack,0,0,1643*z,905*z,.035-.008*k,1,.49,.44);
 print(g,m.cutGold,69*k,-11*k,1596*z,920*z,.068-.093*k,1,.49,.44);
 print(g,b.mid,0,0,1480*z,840*z,.02-.017*k,1,.541,.469);
 print(g,b.gold,0,0,1531*z,915*z,-.071+.082*k,1,.536,.452);
 print(g,b.black,0,0,1448+254*k,889+113*k,.02-.038*k,1,.533,.46);
 // White, flesh and blue form alternating broad areas around the tongue of ink.
 print(g,m.knockout,0,0,1525+558*k,817+369*k,-.068+.056*k,1,.533,.465);
 rail(g,u,0);
 g.restore();
 gesture(g,.82*v+.18*u,m,0);
 frame(g,X+x,Y+y);
 const n=1+.121*k+.016*u;
 print(g,m.bolt,0,0,1434*n,893*n,.033-.074*k,1,.52,.475);
 columns(g,u,p.ink,p.gold);
 splinters(g,v,p.void,.575);
 if(u<5)silk(g,u+1,true);
 const q=Math.min(15,7+u+.21*Math.max(u-4,0));
 shards(g,Math.floor(q),p.void,p.gold);
 shatter(g,q,{scale:2.62,stroke:true,bank:true});
 if(u>4){
   // Let the glint travel back along the reflected line into the pupil.
   const d=[0,0,0,0,0,385,302,221][u],a=slant;
   star(g,d*cos(a),d*sin(a),14+9*u,20+6*u,p.wheat,a,.145);
   star(g,d*cos(a),d*sin(a),13+6*u,15+5*u,p.white,a,.128)
 }
 g.restore()
}
export function fineGrade(g,light,soft,mode){
 if(targetPlate?.coordinates)return;
 expose(g,light,soft,{split:soft?.52:1.37,focus:soft?.21:.58,falloff:mode==='etch'?.78:.855});
}
export function quietPaper(g,flash){
 // Colour the positive plate in lieu of an extra bright white accent.
 const {width,height}=g.canvas,im=g.getImageData(0,0,width,height),a=im.data;
 const low=flash?[15,9,38]:[6,4,20],hi=flash?[164,132,245]:[114,86,210];
 for(let j=0;j<a.length;j+=4){
   const value=(a[j]+2*a[j+1]+a[j+2])/1020;
   a[j]=mix(low[0],hi[0],value);
   a[j+1]=mix(low[1],hi[1],value);
   a[j+2]=mix(low[2],hi[2],value)
 }
 g.putImageData(im,0,0)
}
export async function prepare(mode,soft=false){
 if(!['etch','velvet'].includes(mode))throw Error('Unknown plate '+mode);
 const m=await newStock(),alt=mode==='etch';
 const paint=(g,t)=>{
   const [cue,k,light]=stage[t];
   if(cue==='eclipse')occult(g,k,m,false,alt?orbitBack:null);
   if(cue==='break')flashCut(g,k,m,soft);
   if(cue==='register')register(g,m);
   if(cue==='answer'||cue==='recoil')returnWave(g,t-17,m);
   if(cue==='lift')explodeMono(g,m);
   if(cue==='rays'){
     if(alt)rayPress(g,k,m);else mainBurst(g,k,m,k===7,true);
   }
   if(cue==='gaze')endPrint(g,m,k,soft);
   fineGrade(g,light,soft,mode);
   if(soft&&cue==='register')quietPaper(g,false);
   if(soft&&cue==='lift')quietPaper(g,true)
 };
 paint.notes='frame,beat,exposure,light_index\n'+stage.map((r,i)=>[159+i,...r].join(',')).join('\n')+'\n';
 paint.count=stage.length;
 return paint
}
