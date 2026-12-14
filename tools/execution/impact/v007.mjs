// The highlight migrates across the iris. The paper gate remains in
// motion between the negative, positive and the original frame of white.
import {stage} from './v005.mjs';
import {drawPlate} from './v006.mjs';
import {masters,lastLook} from './seal.mjs';
export {keys} from './v005.mjs';
export async function prepare(mode,soft=false){
 const press={veil:'lance',sun:'orbit'}[mode];
 if(!press)throw Error('Unknown print '+mode);
 const m=await masters();
 const paint=(g,t)=>{
    if(t<29)drawPlate(g,t,m,press,soft);
    else lastLook(g,t-29,m,mode,soft)
 };
 paint.notes='frame,beat,exposure,light_index\n'+stage.map((r,i)=>[159+i,...r].join(',')).join('\n')+'\n';
 paint.count=stage.length;
 return paint
}
