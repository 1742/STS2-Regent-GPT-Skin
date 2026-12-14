// A staging pass on the twelve pre-impact frames and the contact. Both inks use
// the very same articulation and timings. All other artwork stays locked.
import {stage} from './v005.mjs';
import {master} from './v009.mjs';
import {masters} from './seal.mjs';
import {silkStock} from './rupture.mjs';
import {irisGold,finishGold} from './gilt.mjs';
import {reaction,platesForProp} from './counterproof.mjs';

export {keys} from './v009.mjs';
export async function prepare(mode,soft=false){
 if((mode==='gilt'&&!soft)||(mode==='glint'&&soft))throw Error('Use glint or gilt --soft');
 const gold=soft;
 const m=platesForProp(await silkStock(await masters()));
 m.subject=reaction(mode);
 const paint=(g,t)=>{
   if(gold&&t>=29)return irisGold(g,m,t);
   master(g,t,m,'glint',soft);
   if(gold)finishGold(g,m,t)
 };
 paint.notes='frame,beat,exposure,light_index\n'+stage.map((r,i)=>[159+i,...r].join(',')).join('\n')+'\n';
 paint.count=stage.length;
 return paint
}
