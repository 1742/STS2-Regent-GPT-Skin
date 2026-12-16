// Rock to shoe to gaze. Use the original project's fracture pass over new H3 footage.
import {C,W,H,S,P,Q,ease,bell,light,wash,take,lens,root,fresh,encode} from './cine.mjs';
import {canvas,fracture} from '../fl2va-v006.mjs';
import {impact} from '../fl2va-v015.mjs';
import {night as dark} from '../fl2va-v016.mjs';
import {frontSky} from './matte.mjs';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';
// The legacy geometry works in logical 1280x720 units. Rebuild its shared
// drawing surface after its small print inserts have been prepared.
if(S!==1){canvas.width=P;canvas.height=Q}
const plate=canvas.getContext('2d');
if(S!==1)plate.scale(S,S);
const sequence=(n,from=0)=>Array.from({length:n},(_,k)=>k+from);
export const opening={
 dive:[...sequence(32),33,36,38],tilt:sequence(17,1),shot:'ascend',version:'v007'
};
export const lifted={
 ...opening,shot:'climb',dive:[...sequence(32),35],tilt:[5,6,7,8,9,10,11,12,16,17,19]
};
export function arrival({dive,tilt,shot,version,trim=false,drawStand}=opening){
 const ledge=take('v007','ledge',39),ascend=take(version,shot,22);
 const length=dive.length+tilt.length;
 function draw(g,f){
  const n=f-dive.length;
  if(n<0){
    const k=dive[f];
    plate.drawImage(ledge(k),0,0,W,H);
    if(drawStand)drawStand(plate,k);
    fracture(f);
    const a=ease(f,1,13),b=ease(f,16,25),d=ease(f,24,dive.length);
    const roll=-.028*bell(k,16,5)+.057*bell(k,25,4);
    light(plate,939,400,983,.71,.19*bell(f,18,4),'#ffcc87');
    lens(g,canvas,1+.067*a-.027*b+.056*d,367+304*b,364,roll);
    return ['ledge',k];
  }
  const t=tilt[n],src=ascend(t),ctx=src.getContext('2d');
  const close=shot==='climb',join=ease(n,tilt.length-(close?4:5),tilt.length-1);
  const rush=close?bell(n,5.6,2.74):bell(n,8,3.35);
  // Cut under the lining at the peak of the tilt: the glove in the rejected
  // exposures 13–14 would take the place of the open sleeve in her next pose.
  // 15 is also omitted, as the line at the mouth has not resolved yet.
  if(join>.94||(close&&t>=16))frontSky(ctx,-32,0,1047,158,{trim});
  light(ctx,1234,80,823,1,.065+.13*rush,'#ffe1b5');
  lens(g,src,1.096+.28*rush-.042*join,660-60*join,340-22*join,-.075*rush+.013*join,-7*join,3*join);
  return [shot,t];
 }
 return {draw,length};
}
// Original impact F130..168 at 24 fps. No imported frames from the reference film.
export const hit={length:39,draw(g,f,inserts){
 if(f<36){
   impact(f,dark,.8,false,inserts);
   g.drawImage(canvas,0,0,W,H);
   wash(g,'#fffefa',ease(f,32,36));
 }else wash(g,'#fffefa',1);
 return [f<36?'impact':'white',f];
}};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const dest=fresh(process.argv[2]??root+'/v007/study');
 const movie=arrival(process.argv.includes('--climb')?lifted:opening),c=C(W,H),ctx=c.getContext('2d');
 const csv=['frame,source,index'];
 await encode(dest+'/entry.mp4',c,movie.length,f=>csv.push([f,...movie.draw(ctx,f)].join(',')));
 await encode(dest+'/hit.mp4',c,hit.length,f=>hit.draw(ctx,f));
 fs.writeFileSync(dest+'/entry.csv',csv.join('\n')+'\n');
}
