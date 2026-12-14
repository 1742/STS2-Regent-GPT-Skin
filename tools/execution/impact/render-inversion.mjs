// Copy D up to and including F192, then expose the new drawings. F192
// is a P frame. No picture in this prefix needs any later B/P pictures.
// Verify this by decoding both the intermediate and the final splice.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {ffmpeg,fresh} from '../eclipse/cine.mjs';
import {hashFile,hashes,assertIdentical,impact,original,splice} from './splice.mjs';
import {encodeArt,excerpt} from './render.mjs';
import {strip,masters,triple} from './inversion.mjs';

export const study='.godot/astra-reversal';
export const old=soft=>impact+'/v012/return'+(soft?'-soft':'');
export const locks=['cb2b1b879302f2d4c9fe6ba8de7a787d4b731eea7cdd88e894fa2ad1ab778c54',
    'b5d6b606de361affdf91c98c4cbc4de5fde1681e63a21f8cf8c04254d9554515'];
export function prepareD(soft,work){
 const base=old(soft),name=base+'/astra.mp4',lock=locks[Number(soft)];
 assert.equal(hashFile(name),lock);
 const head=work+'/to192'+(soft?'-gold':'')+'.mp4';
 ffmpeg('-i',base+'/plates.mp4','-frames:v','34','-c:v','copy','-an',head);
 const check=hashes(head),full=hashes(name);
 assert.equal(full.length,291);
 assertIdentical(check,full.slice(159,193),head);
 return {base,head,check,full,lock}
}
function join(head,tail,len,dir,out){
 const list=dir+'/impact.ffconcat';
 const local=x=>{
   const relative=path.relative(dir,x).replaceAll('\\','/');
   assert(!relative.includes("'"));
   return "file '"+relative+"'\n"
 };
 fs.writeFileSync(list,'ffconcat version 1.0\n'+local(head)+'duration '+34/24+'\n'+local(tail)+'duration '+len/24+'\n');
 ffmpeg('-f','concat','-safe','0','-i',list,'-map','0:v','-an','-c:v','copy','-movflags','+faststart',out)
}
export async function take(dir,cut,soft,gallery,actor,d,work){
 const paint=strip(cut,gallery,soft);
 const trio=triple(cut),stop=193+paint.count;
 fresh(dir);
 const temp=fs.mkdtempSync(work+'/tail-');
 const stills=dir+'/stills';
 if(!soft)fs.mkdirSync(stills);
 const draw=(g,t)=>{
   paint(g,t);
   if(!soft)fs.writeFileSync(stills+'/'+(t+193)+'.png',g.canvas.toBuffer('image/png'))
 };
 draw.count=paint.count;
 const tail=await encodeArt(temp,draw);
 const movie=dir+'/plates.mp4';
 join(d.head,tail,paint.count,temp,movie);
 const last=hashes(tail);
 assert.equal(last.length,paint.count);
 assertIdentical([...d.check,...last],hashes(movie),movie);
 const report=splice(movie,dir+'/astra.mp4',actor);
 assert.equal(report.total,stop+89);
 assertIdentical([...d.full.slice(0,193),...last,...d.full.slice(202)],hashes(dir+'/astra.mp4'),dir);
 assert.equal(new Set(last).size,last.length,'Duplicated tail exposure');
 const csv=['frame,beat,layer_keys',...paint.rows.map(r=>[r.frame,r.beat,r.key.join(' ')].join(','))];
 const record={...report,base:d.base+'/astra.mp4',baseSHA:d.lock,trio,
    unchangedFromD:[[0,192],[202,290]],equalDFrames:282,reversalStart:193+trio[0],
    returnStart:trio[2]?193+trio[0]+trio[1]:null,outroStart:stop};
 fs.writeFileSync(dir+'/splice.json',JSON.stringify(record,null,2)+'\n');
 fs.writeFileSync(dir+'/exposure.csv',csv.join('\n')+'\n');
 excerpt(dir+'/astra.mp4',dir+'/strike.mp4',146,stop+19);
 console.log('D exact outside eye:',dir,trio.join('/'),record.total+' f')
}
export async function batch(cuts,dst,tones=[false,true]){
 fs.mkdirSync(study,{recursive:true});
 const work=fs.mkdtempSync(study+'/proof-');
 const actor=original(),m=await masters();
 for(const soft of tones){
   const d=prepareD(soft,work);
   for(const [mode,cut] of Object.entries(cuts))
     await take(dst+'/'+mode+(soft?'-soft':''),cut,soft,m,actor,d,work)
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [set,...args]=process.argv.slice(2);
 if(!/^[a-z0-9-]+$/.test(set))throw Error('Choose a named exposure sheet');
 const {cuts}=await import('./'+set+'.mjs');
 const dst=args.find(q=>!q.startsWith('--'))??(/^v\d{3}$/.test(set)?impact+'/'+set:null);
 if(!dst)throw Error('Specify a new working directory for a timing test');
 const selection=args.find(q=>q.startsWith('--only='))?.slice(7).split(',')??Object.keys(cuts);
 const takes=Object.fromEntries(selection.map(n=>{assert(Object.hasOwn(cuts,n),n);return [n,cuts[n]]}));
 await batch(takes,dst,args.includes('--both')?[false,true]:[args.includes('--soft')])
}
