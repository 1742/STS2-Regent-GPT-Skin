// Keep generated plates untouched. Inspect the sun mask at the native shot framing.
import fs from 'node:fs';
import {C,W,H,root,fresh,take,encode,slowed,loadImage,lens} from './cine.mjs';
import {occult,reflection} from './light.mjs';
const base=process.argv[2]??'.godot/eclipse/test';
const out=fresh(base);
const src=process.argv[3]??'shade';
const x=Number(process.argv[4]??920),y=Number(process.argv[5]??267),r=Number(process.argv[6]??50);
const n=+(process.argv[7]??56);
const c=C(W,H),g=c.getContext('2d');
if(src==='art'){
 for(const name of ['start','full']){
   g.drawImage(await loadImage(root+'/v004/keys/'+name+'.png'),0,0,W,H);
   const res=occult(g,x,y,r);console.log(name,res);
   fs.writeFileSync(out+'/'+name+'.png',c.toBuffer('image/png'));
 }
 const focus=take('v002','focus',22);
 await encode(out+'/focus.mp4',c,22,f=>{
  const stage=focus(f);reflection(stage.getContext('2d'),f);
  lens(g,stage,1+.16*f/21,774,374);
 });
}else{
 const movie=take(process.argv[8]??'v004',src,n),csv=['frame,area_hidden,light_x,light_y'];
 await encode(out+'/'+src+'.mp4',c,n,f=>{
   g.drawImage(movie(f),0,0);
   const {coverage,fx,fy}=occult(g,x,y,r);
   csv.push([f,coverage.toFixed(5),fx.toFixed(1),fy.toFixed(1)].join(','));
 });
 console.log(csv.slice(1).map(line=>Math.round(+line.split(',')[1]*100)).join(' '));
 fs.writeFileSync(out+'/area.csv',csv.join('\n')+'\n');
 slowed(out+'/'+src+'.mp4',out+'/slow.mp4');
}
