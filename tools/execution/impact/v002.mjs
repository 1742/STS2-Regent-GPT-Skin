import {plates} from './plates.mjs';
import {prepareDark,occult} from './penumbra.mjs';
import {flashCut,explodeMono} from './punch.mjs';
import {afterimage,impressions} from './eyelight.mjs';
import {develop} from './press.mjs';
export const keys=[162,166,171,174,178,180,182,185,189,191,192,193];
export async function prepare(kind,soft=false){
 if(!['iris','ribbon'].includes(kind))throw Error('Unknown treatment '+kind);
 const m=await impressions(await prepareDark(await plates('brush')));
 return (g,t)=>{
   if(t<15)occult(g,t,m);
   else if(t<21)flashCut(g,t,m,soft);
   else if(t===21)explodeMono(g,m);
   else afterimage(g,t,m,kind==='iris',soft);
   develop(g,t,soft,{split:1.22,focus:.33})
 }
}
