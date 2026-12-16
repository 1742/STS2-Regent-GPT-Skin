// Shot-duration experiment. New holds are drawings and moving plates, not
// frame duplicates. v015 still resumes at the exact first frame of white.
import {X,Y,frame,star,lines,colors as p,field,print,ease,sat,mix,seq,flare} from './graphics.mjs';
import {newStock,mainBurst,endPrint,offRegister} from './front.mjs';
import {occult,grit,plume} from './penumbra.mjs';
import {flashCut,explodeMono,seam} from './punch.mjs';
import {recoil} from './v003.mjs';
import {shatter} from './beetle.mjs';
import {slant,shards} from './fracture.mjs';
import {develop} from './press.mjs';
export const beats={
 fast:{release:0,wait:0,press:7},
 held:{release:1,wait:2,press:9},
 snap:{release:0,wait:1,press:8}
};
export function schedule(take){
 const spec=beats[take];
 if(!spec)throw Error('Unknown cut '+take);
 const times=[];
 const note=(name,arg,phase)=>times.push([name,arg,phase]);
 for(let t=0;t<15;t++)note('eclipse',t,t);
 for(let q=15;q<=17;q++)note('break',q,q);
 if(spec.release)note('register',0,17);
 if(spec.wait)note('answer',0,18);
 if(spec.wait===2)note('answer',1,18);
 for(let q=18;q<=20;q++)note('recoil',q,q);
 note('lift',0,21);
 for(let q=1;q<=spec.press;q++)note('rays',q,21+Math.min(7,q));
 for(let n=0;n<7;n++)note('gaze',n,29+n);
 return times
}
export function register(g,m){
 field(g,p.paper);
 frame(g,X+2,Y-3);offRegister(g,1,m);
 grit(g,m.wall,215,.08);
 shatter(g,3.6,{scale:2.7,stroke:true});
 seam(g,916,p.paper,4.18);shards(g,5,p.void,p.gold);
 g.restore()
}
export function answer(g,m,k){
 field(g,p.void);frame(g,X,Y);
 const r=170-6*k;
 grit(g,m.frost,r,.56-.13*k);
 grit(g,m.cold,r*1.17,.63);
 plume(g,m,14+k,r,-.004*k);
 shatter(g,3.67+.16*k,{scale:2.58,stroke:true,bold:true});
 shards(g,k+4,p.paper,p.gold);
 seam(g,k?748:607,p.paper,5.5-.35*k);
 star(g,0,0,122-83*k,56-37*k,p.wheat,slant,.13);
 g.restore()
}
// Soft cut: change the printing stage before grading. Keep the target
// in the same polarity, independently tune the white paper and let the
// reflected star bloom instead of restoring a photographic negative.
export function expose(g,phase,soft,opts={}){
 if(phase<14)return;
 const look={split:soft?.56:1.46,focus:soft?.26:.51,falloff:.89,...opts};
 develop(g,phase,false,look);
 if(!soft)return;
 const im=g.getImageData(0,0,g.canvas.width,g.canvas.height),d=im.data;
 const w=(i,a,b)=>mix(a,b,ease(i,0,1));
 let amount;
 if(phase>=15&&phase<=17){
   amount=[.48,.55,.64][phase-15];
   const paper=[187,157,255],ink=[16,9,42];
   const n=phase===16;
   for(let i=0;i<d.length;i+=4){
     const a=(d[i]+2*d[i+1]+d[i+2])/1020;
     const density=(n?1-a:a)*amount;
     if(phase===17){
       d[i]=d[i]*.78+6;d[i+1]=d[i+1]*.83+3;d[i+2]=d[i+2]*.90;
     }else{
       for(let l=0;l<3;l++)d[i+l]=mix(ink[l],paper[l],density)
     }
   }
 }else{
   const [gain,wash]=seq(phase,[[14,1,0],[18,1,0],[20,1,0],[21,.564,0],[22,.784,0],[26,.84,0],[29,.89,0],[32,.936,0],[33,.978,.066],[34,1,.31],[35,1,.777]]);
   const warm=[255,254,250];
   for(let i=0;i<d.length;i+=4)for(let l=0;l<3;l++){
     const v=d[i+l];d[i+l]=mix(v*gain,warm[l],wash)
   }
 }
 g.putImageData(im,0,0)
}
export function setup(kind,soft,m){
 const times=schedule(kind);
 const paint=(g,t)=>{
   const [name,k,phase]=times[t];
   if(name==='eclipse')occult(g,k,m);
   if(name==='break')flashCut(g,k,m,soft);
   if(name==='register')register(g,m);
   if(name==='answer')answer(g,m,k);
   if(name==='recoil')recoil(g,k,m);
   if(name==='lift')explodeMono(g,m);
   if(name==='rays')mainBurst(g,k,m,k===beats[kind].press);
   if(name==='gaze')endPrint(g,m,k,soft);
   expose(g,phase,soft)
 };
 paint.count=times.length;
 paint.keys=times.flatMap(([name,k,phase],i)=>[0,7,12,15,16,19,21,24,29,31,32,33,34,35].includes(phase)?[159+i]:[]);
 paint.notes='frame,beat,exposure,light_index\n'+times.map((r,i)=>[159+i,...r].join(',')).join('\n')+'\n';
 return paint;
}
export async function prepare(kind,soft=false){return setup(kind,soft,await newStock())}
