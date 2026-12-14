// First complete acting beat. The return to the eye is a match on the vanishing reflection.
import {C,W,H,clamp,ease,mix,bell,light,disk,spark,wash,take,lens,root,fresh,encode,slowed} from './cine.mjs';
import {occult,reflection} from './light.mjs';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';

export function aim(g,f,setting){
 const {sx,sy,rad}=setting;
 const t=ease(f,13,27);
 const x=mix(1498,sx,t),y=mix(41,sy,t);
 if(x<1480)occult(g,x,y,rad,{shadow:0});
 light(g,1244,74,822,1,.21*(1-t),'#ffd097');
 light(g,840,225,545,1,.13*(1-t),'#ffbd71');
}
export function portrait(setting){
 const {sx,sy,rad}=setting;
 const salute=take('v004','salute',39);
 const shade=take(setting.version,setting.plate,56);
 const focus=take('v002','focus',22);
 const first=setting.salute??[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,28,30];
 const second=setting.shade,third=setting.eye;
 const length=first.length+second.length+third.length;
 const draw=(g,f,record=()=>{})=>{
   const k=f-first.length,j=k-second.length;
   if(k<0){
     const t=first[f],src=salute(t),ctx=src.getContext('2d');
     aim(ctx,t,setting);
     const a=ease(t,7,26),push=.067*ease(t,0,10);
     lens(g,src,1.052+.016*a+push*(1-a),465,320,.015*(1-a),-11*a,7*a);
     record('salute',t,0);
   }else if(j<0){
     const t=second[k],src=shade(t),ctx=src.getContext('2d');
     const {coverage}=occult(ctx,sx,sy,rad,setting.solar);
     const a=ease(k,0,second.length-1);
     lens(g,src,1.068+.091*a,465,320,-.039*a,-11-29*a,7+6*a);
     record(setting.plate,t,coverage);
   }else{
     const t=third[j],src=focus(t),ctx=src.getContext('2d');
     reflection(ctx,t);
     const a=ease(j,0,third.length-1);
     lens(g,src,1.03+.19*a,706,375,-.018*(1-a),-10-25*a);
     record('focus',t,1);
   }
 };
 return {length,draw,cuts:[0,first.length,first.length+second.length,length]};
}

export const firstProof={sx:940,sy:254,rad:43,version:'v004',plate:'shade',
 shade:[2,4,6,8,10,12,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,32,34,36,38],
 eye:[0,1,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,20],
 solar:{shadow:1.05,flare:.73}
};
export async function proof(base,setting){
 const out=fresh(base),c=C(W,H),g=c.getContext('2d'),film=portrait(setting);
 const csv=['frame,source,index,area_hidden'];
 console.log('cuts',film.cuts);
 await encode(out+'/portrait.mp4',c,film.length,f=>{
   film.draw(g,f,(name,t,a)=>csv.push([f,name,t,a.toFixed(6)].join(',')));
 });
 fs.writeFileSync(out+'/timing.csv',csv.join('\n')+'\n');
 slowed(out+'/portrait.mp4',out+'/slow.mp4');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 await proof(process.argv[2]??root+'/v004/study',firstProof);
