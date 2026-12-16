// Let the central paper cut eat into the coloured plates before the
// reflection crosses the pupil. Everything outside the print has the
// same timing and registration as etch.
import {stage,orbitBack,returnWave,fineGrade,quietPaper} from './v005.mjs';
import {newStock,endPrint} from './front.mjs';
import {occult} from './penumbra.mjs';
import {flashCut,explodeMono} from './punch.mjs';
import {register} from './v004.mjs';
import {inFlight} from './sunprint.mjs';
export {keys} from './v005.mjs';
export function drawPlate(g,t,m,mode,soft){
 const [cue,k,light]=stage[t];
 switch(cue){
   case 'eclipse': occult(g,k,m,false,orbitBack);break;
   case 'break': flashCut(g,k,m,soft);break;
   case 'register': register(g,m);break;
   case 'answer': case 'recoil': returnWave(g,t-17,m);break;
   case 'lift': explodeMono(g,m);break;
   case 'rays': inFlight(g,k,m,mode);break;
   case 'gaze': endPrint(g,m,k,soft);break;
   default: throw Error(cue)
 }
 fineGrade(g,light,soft,'etch');
 if(soft&&cue==='register')quietPaper(g,false);
 if(soft&&cue==='lift')quietPaper(g,true)
}
export async function prepare(mode,soft=false){
 if(!['orbit','lance'].includes(mode))throw Error('Unknown plate '+mode);
 const m=await newStock();
 const paint=(g,t)=>drawPlate(g,t,m,mode,soft);
 paint.notes='frame,beat,exposure,light_index\n'+stage.map((r,i)=>[159+i,...r].join(',')).join('\n')+'\n';
 paint.count=stage.length;
 return paint
}
