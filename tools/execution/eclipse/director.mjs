// The offline director's cut keeps the contraction of the hand slightly closer,
// then lets go of the camera and of the drop at the same instant.
import {C,W,H,S,encode,fresh,root,usePlates} from './cine.mjs';
import {project,render} from './assemble.mjs';
import {quick} from './cuts.mjs';
import {gaze} from './gaze.mjs';
import {curtain} from './curtain.mjs';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';

export const director={
 plates:{native:root+'/v011/rgb',clean:root+(S===1?'/v011/clean':'/v014/clean'),gain:.88,
    proportions:{ledge:.58,climb:.85,focus:.78,tug:.92,swish:.89,release:.91,zephyr:.86}},
 entry:{...quick.entry,tilt:project.entry.tilt},
 face:{...quick.face,sx:1046,sy:158,rad:34,sunlight:.9,
   gaze:[0,1,2,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,24,26,29,33],
   reach:[1,2,4,6,8,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26],
   eye:[0,2,4,5,6,7,8,9,10,11,12,13,14,15,16,18,21]},
 turn:{...quick.turn,push:1,
   turn:[0,2,4,6,8,9,10,11,12,13,14,15,16,18,20,22,24,26,27,28,29,30,31,32,33,34,36,38,39,40,44,48,52,54],
   rush:[2,3,5,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21]},
 end:project.end
};
export async function study(target,settings){
 const out=fresh(target);
 usePlates(settings.plates);
 const portrait=gaze(settings.face),turn=curtain(settings.turn);
 const c=C(W,H),g=c.getContext('2d');
 const cues=['frame,take,exposure,cover_or_x,y'];
 console.log('eye',portrait.cuts[2],'pull',portrait.length,'sweep',portrait.length+settings.turn.turn.length);
 await encode(out+'/acting.mp4',c,portrait.length+turn.length,f=>{
   const values=f<portrait.length?portrait.draw(g,f):turn.draw(g,f-portrait.length);
   cues.push([f,...values].join(','));
 });
 fs.writeFileSync(out+'/timing.csv',cues.join('\n')+'\n');
}
if(S!==1)director.inserts={eye:director.face.eye.indexOf(11),finger:director.face.reach.indexOf(18)};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 // A replacement archive can be tested without touching a prior master.
 for(const flag of ['native','clean']){
   const prefix='--'+flag+'=';
   const raw=process.argv.find(s=>s.startsWith(prefix));
   if(raw)director.plates[flag]=raw.slice(prefix.length);
 }
 const target=process.argv.slice(2).find(s=>!s.startsWith('--'))??root+(S===1?'/v013':'/v014/mix');
 if(process.argv.includes('--study'))await study(target,director);
 else await render(target,director);
}
