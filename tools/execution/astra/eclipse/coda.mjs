// Soft landing, then a separate seamless loop. All coordinates at 1280 × 720.
import {C,W,H,clamp,ease,mix,bell,light,disk,spark,wash,take,lens,root,fresh,encode,slowed,path,rand} from './cine.mjs';
import {keyed} from './matte.mjs';
import {backdrop,caption} from './print.mjs';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
const twopi=Math.PI*2;
const actor=C(W,H),ctx=actor.getContext('2d');
export const finish={
 rest:'zephyr',returning:'release',loop:54,
 order:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,25,27,29,31,33,35,37,38]
};
const palm=[[12,1357,237],[14,1251,281],[16,1148,317],[18,1092,335],[20,1065,354]];
function parting(g,t,k){
 if(k<11||k>=32)return;
 const [x,y]=path(palm,t-t%2);
 const leave=ease(k,18,32),a=ease(k,11,16)*(1-ease(k,20,30));
 const u=x+72*leave,v=y-118*leave;
 g.save();g.globalAlpha=a;
 light(g,u,v,119,1,.56,'#ffba65');
 light(g,u,v,201,.057,.56,'#ffba65');
 spark(g,u,v,8+16*a,.28*leave);
 g.restore();
 for(let i=1;i<8;i++){
   const h=ease(k,16+i%3,26+i);
   if(h>0&&h<1){
     g.save();g.globalAlpha=Math.sin(h*Math.PI);
     spark(g,u+(rand(i)-.35)*140*h,v-112*h*rand(i+4),3.7+2.2*rand(i+7),.21);
     g.restore()
   }
 }
}
export function coda(options=finish){
 const {loop,order,returning,rest}=options;
 const begin=take('v008',returning,39),idle=take('v008',rest,56);
 const draw=(g,k,{graphics=true,showCaption=graphics}={})=>{
   const j=k-order.length,m=j>=0,p=twopi*j/loop;
   const t=m?(options.cycle?.[j%loop]??Math.floor((j%loop)*54/loop)):order[k];
   const src=m?idle(t):begin(t),push=1-ease(k,3,23);
   if(m)options.stabilize?.(src,t);
   backdrop(g,k,p,{graphics});
   ctx.clearRect(0,0,W,H);
   ctx.drawImage(keyed(src,{cool:.006+.043*push,outline:.54}),0,0,W,H);
   if(!m)parting(ctx,t,k);
   lens(g,actor,1.051+.284*push,739,354,-.044*push,16*(1-push),-11);
   if(showCaption)caption(g,k,p);
   wash(g,'#fffefa',1-ease(k,-1,7));
   return [m?rest:returning,t];
 };
 return {length:order.length+loop,draw,loop,land:order.length};
}
export async function proof(opts,dest){
 const out=fresh(dest),movie=coda(opts);
 const c=C(W,H),g=c.getContext('2d');
 const csv=['frame,source,index'];
 await encode(out+'/panel.mp4',c,movie.length,f=>{
   csv.push([f,...movie.draw(g,f)].join(','));
   if(f===movie.land)fs.writeFileSync(out+'/panel.png',c.toBuffer('image/png'));
 });
 fs.writeFileSync(out+'/timing.csv',csv.join('\n')+'\n');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 await proof({...finish,rest:process.argv[3]??finish.rest},process.argv[2]??root+'/v008/study');
}
