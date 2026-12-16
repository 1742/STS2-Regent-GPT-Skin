// Camera and timing pass shared by the standalone gaze and the full cut.
import {C,W,H,clamp,ease,mix,bell,light,wash,take,lens,root,fresh,encode,slowed} from './cine.mjs';
import {occult,reflection} from './light.mjs';
import {frontSky} from './matte.mjs';
import {sunlight,pupil} from './sunlight.mjs';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';

export const steep={
 version:'v005',shot:'skyward',sx:1057,sy:137,rad:37,
 gaze:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,29,33],
 reach:[1,2,4,6,8,10,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27],
 eye:[0,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,21]
};
export const aligned={
 ...steep,sx:1047,sy:158,rad:35,slit:true,
 gaze:[...steep.gaze.slice(0,26),28,31],
 reach:[1,2,4,6,8,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27]
};
export function gaze(opts=steep){
 const {gaze:a,reach:b,eye:d,sx,sy,rad,version,shot}=opts;
 const first=take('v004','salute',39),second=take(version,shot,56),eye=take('v002','focus',22);
 const cuts=[0,a.length,a.length+b.length,a.length+b.length+d.length];
 const draw=(g,f)=>{
  if(f>=cuts[2]){
    const k=d[f-cuts[2]],c=eye(k),ctx=c.getContext('2d');
    wash(ctx,'#251743',(opts.slit?.19:.132)*(1-ease(k,7,17)));
    reflection(ctx,k,opts.slit);
    const z=ease(f,cuts[2]-1,cuts[3]-1);
    lens(g,c,1.055+.2*z,704,375,-.021*(1-z),-16-33*z);
    return ['focus',k,1];
  }
  const start=f<cuts[1],t=start?a[f]:b[f-cuts[1]];
  const src=start?first(t):second(t),ctx=src.getContext('2d');
  const move=start?ease(t,10,25):1;
  const [x,y,mask]=frontSky(ctx,start?Math.min(-1,t-27):t,move,sx,sy,{trim:opts.trim,bare:opts.bare});
  const res=occult(ctx,x,y,rad,{mask,slit:opts.slit,shadow:opts.slit?.90:.74,flare:.72,edge:.46,
    eye:opts.sunlight?pupil(start,t):null,bare:opts.bare});
  if(opts.sunlight&&!opts.bare)sunlight(ctx,mask,start,t,move,res,opts.sunlight);
  const z=start?0:ease(f,cuts[1]-1,cuts[2]+5);
  const p=1-move;
  if(!opts.bare)light(ctx,x-10,y+44,720,1.4,.09*p,'#ffe3af');
  const drift=1.05+.084*ease(f,-3,10)*p+.048*z;
  lens(g,src,drift,600,318,.013*p-.015*z,-7-14*z,3+11*z);
  return [start?'salute':shot,t,start?0:res.coverage];
 };
 return {draw,cuts,length:cuts.at(-1)};
}
export async function renderGaze(proj,target,slow=true){
 const out=fresh(target),c=C(W,H),g=c.getContext('2d'),film=gaze(proj);
 const csv=['frame,source,index,coverage'];
 console.log('cuts',film.cuts);
 await encode(out+'/portrait.mp4',c,film.length,f=>{
   const [name,t,a]=film.draw(g,f);
   csv.push([f,name,t,a.toFixed(6)].join(','));
 });
 fs.writeFileSync(out+'/timing.csv',csv.join('\n')+'\n');
 if(slow)slowed(out+'/portrait.mp4',out+'/slow.mp4');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 await renderGaze(process.argv.includes('--align')?aligned:steep,process.argv[2]??root+'/v005/study',!process.argv.includes('--fast'));
