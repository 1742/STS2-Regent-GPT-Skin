// Cut proofs. All depart from exactly the same F158 and return
// to the v015 paper white at F195. All shot numbers are zero-based.
import {stage} from './v005.mjs';
import {masters} from './seal.mjs';
import {silkStock} from './rupture.mjs';
import {drawing} from './fold.mjs';
import {exposeArt} from './v008.mjs';
import {irisGold,finishGold} from './gilt.mjs';
export const keys=Array.from({length:36},(_,i)=>159+i);
export function master(g,t,m,mode,soft){
 if(t<12)drawing(g,m,t,mode);
 else exposeArt(g,t,m,'wave',soft)
}
export async function prepare(mode,soft=false){
 const gold=mode==='gilt'&&soft;
 if(!gold&&!['glint','braid'].includes(mode))throw Error('Unknown silk '+mode);
 const m=await silkStock(await masters());
 const paint=(g,t)=>{
   if(gold&&t>=29)return irisGold(g,m,t);
   master(g,t,m,gold?'glint':mode,soft);
   if(gold)finishGold(g,m,t)
 };
 paint.notes='frame,beat,exposure,light_index\n'+stage.map((r,i)=>[159+i,...r].join(',')).join('\n')+'\n';
 paint.count=stage.length;
 return paint
}
