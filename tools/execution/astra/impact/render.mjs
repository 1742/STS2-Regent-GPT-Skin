// From the project root: node tools/execution/astra/impact/render.mjs v001 brush [--soft]
// A new take always has a new output path. No art or footage from a reference film.
import fs from 'node:fs';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {sheet,S,field} from './graphics.mjs';
import {plates} from './plates.mjs';
import {eclipse} from './occultation.mjs';
import {firstBreak} from './fracture.mjs';
import {burst} from './broadside.mjs';
import {develop} from './press.mjs';
import {ff,ffmpeg,fresh} from '../eclipse/cine.mjs';
import {impact,splice,source,first,last,rate,count} from './splice.mjs';

export function study(g,t,kind,m,soft){
 if(t<14)eclipse(g,t,kind,m);
 else if(t<21)firstBreak(g,t,kind,m);
 else burst(g,t,kind,m);
 develop(g,t,soft)
}
export const encode=['-an','-pix_fmt','yuv420p','-c:v','libx264','-crf','12','-movflags','+faststart'];
export function excerpt(src,dst,lo=146,hi=214){
 ffmpeg('-i',src,'-vf','trim=start_frame='+lo+':end_frame='+hi+',setpts=PTS-STARTPTS',...encode,dst)
}
export async function encodeArt(folder,paint,keys=[]){
 if(S!==1.5)throw Error('Use the full-size frame buffer to splice to the 1080p master');
 const movie=folder+'/plates.mp4';
 const [c,g]=sheet();
 const enc=spawn(ff,['-v','error','-n','-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-r',String(rate),
      '-i','-','-vf','setsar=0',...encode,movie],{stdio:['pipe','ignore','inherit']});
 const done=once(enc,'close');
 if(keys.length)fs.mkdirSync(folder+'/stills');
 try{
   for(let t=0;t<(paint.count??last-first);t++){
     g.save();
     paint(g,t);
     g.restore();
     if(keys.includes(first+t))fs.writeFileSync(folder+'/stills/'+(first+t)+'.png',c.toBuffer('image/png'));
     const pix=Buffer.from(c.data());
     if(!enc.stdin.write(pix))await once(enc.stdin,'drain');
   }
 }finally{
   enc.stdin.end();
   if((await done)[0]!==0)throw Error('Encoding failed '+movie);
 }
 return movie
}
export async function take(out,paint,keys){
 fresh(out);
 const movie=await encodeArt(out,paint,keys);
 const spliceReport=splice(movie,out+'/astra.mp4');
 fs.writeFileSync(out+'/splice.json',JSON.stringify(spliceReport,null,2)+'\n');
 if(paint.notes)fs.writeFileSync(out+'/exposure.csv',paint.notes);
 excerpt(out+'/astra.mp4',out+'/strike.mp4',146,214+spliceReport.total-count);
}
export async function render(version,kind,soft=false,override){
 const dest=override??impact+'/'+version+'/'+kind+(soft?'-soft':'');
 const keys=soft?[]:[165,171,175,181,185,189,192,193];
 if(version==='v001'&&['brush','regalia','litho'].includes(kind)){
   const m=await plates(kind);
   await take(dest,(g,t)=>study(g,t,kind,m,soft),keys);
 }else{
   const module=await import('./'+version+'.mjs');
   const paint=await module.prepare(kind,soft);
   await take(dest,paint,soft?[]:(paint.keys??module.keys))
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [version,kind,...args]=process.argv.slice(2);
 if(!/^v\d{3}$/.test(version)||!/^[-a-z]+$/.test(kind))throw Error('Choose a version and a named take.');
 console.time(kind);
 await render(version,kind,args.includes('--soft'),args.find(x=>!x.startsWith('--')));
 console.timeEnd(kind)
}
