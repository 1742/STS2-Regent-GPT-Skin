// Run from the repository root. v015 has closed GOPs beginning at 159
// and 195. Only the 36 frames in that interval are re-encoded.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {ff,ffmpeg} from '../eclipse/cine.mjs';
export const source='assets/character/execution/eclipse/v015/astra.mp4';
export const sourceSHA='3d8700043e26849ec52d2f1939f3871da2a9f0df332a5a7e820638f98f9f1755';
export const impact='assets/character/execution/impact';
export const scratch='.godot/astra-impact';
export const first=159, last=195, rate=24, count=284;
export function hashFile(file){
 return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}
export function hashes(file){
 const r=spawnSync(ff,['-loglevel','error','-xerror','-i',file,'-map','0:v:0','-vsync','0','-f','framemd5','-'],
     {encoding:'utf8'});
 if(r.status!==0||r.stderr.trim())throw Error('Decode failed '+file+': '+r.stderr);
 const frames=r.stdout.split(/\r?\n/).filter(s=>s.startsWith('0,')).map(s=>s.split(',').map(x=>x.trim()));
 if(!r.stdout.includes('1/24')||frames.some((f,i)=>+f[2]!==i ||+f[3]!==1 ||+f[4]!==1920*1080*1.5)){
   throw Error('Expected a contiguous 24p YUV420 frame sequence at 1920 x 1080: '+file)
 }
 return frames.map(f=>f[5]);
}
export function assertIdentical(a,b,label){
 if(a.length!==b.length)throw Error('Length mismatch '+label);
 const i=a.findIndex((x,i)=>x!==b[i]);
 if(i!==-1)throw Error('Pixel mismatch at '+i+' '+label);
}
export function original(){
 if(hashFile(source)!==sourceSHA)throw Error('The master copy changed. Recheck edit boundaries before splicing.');
 const h=hashes(source);
 if(h.length!==count)throw Error('Invalid v015');
 return h;
}
export function splice(replacement,out,srcDigests=original()){
 const middle=hashes(replacement);
 if(middle.length<1)throw Error('Empty replacement');
 fs.mkdirSync(scratch,{recursive:true});
 const work=fs.mkdtempSync(scratch+'/join-');
 const head=work+'/pre.mp4',tail=work+'/post.mp4';
 ffmpeg('-i',source,'-frames:v',String(first),'-c:v','copy','-an',head);
 ffmpeg('-ss',String(last/rate),'-i',source,'-c:v','copy','-an',tail);
 const list=work+'/edit.ffconcat';
 const files=[head,replacement,tail].map(f=>path.relative(work,f).replaceAll('\\','/'));
 if(files.some(f=>f.includes("'")))throw Error('Paths with quotes are unsupported.');
 fs.writeFileSync(list,'ffconcat version 1.0\n'+files.map((f,i)=>"file '"+f+"'\n"+
    (i===2?'':'duration '+([first,middle.length][i]/rate)+'\n')).join(''));
 ffmpeg('-f','concat','-safe','0','-i',list,'-c:v','copy','-an','-movflags','+faststart',out);
 const actual=hashes(out);
 assertIdentical([...srcDigests.slice(0,first),...middle,...srcDigests.slice(last)],actual,out);
 const report={source,sourceSHA,master:hashFile(out),replacement:hashFile(replacement),
    fps:rate, size:[1920,1080],total:actual.length,
    copied:[[0,first-1],[last,count-1]],equalDecodedFrames:first+count-last,
    equalNewFrames:middle.length,unchangedInside:middle.map((v,i)=>v===srcDigests[i+first]?i+first:null).filter(i=>i!==null)};
 if(middle.length!==last-first)report.outroStart=first+middle.length;
 console.log('Verified '+report.equalDecodedFrames+' original and '+report.equalNewFrames+' new frames in '+out);
 return report;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 console.log(splice(process.argv[2],process.argv[3]));
}
