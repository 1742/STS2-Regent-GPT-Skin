import {stage,fineGrade,quietPaper,orbitBack} from './v005.mjs';
import {drawPlate} from './v006.mjs';
import {lastLook,masters} from './seal.mjs';
import {silkStock,tear} from './rupture.mjs';
import {X,Y,frame,field,star,colors as p,print,lines} from './graphics.mjs';
import {shatter} from './beetle.mjs';
import {shards,slant} from './fracture.mjs';
import {seam} from './punch.mjs';
import {grit,occult} from './penumbra.mjs';
export {keys} from './v005.mjs';

export function bite(g,n,m){
 // The first pair is printed off the same torn block. Let the white
 // between the cuts carry part of the blow and a dirty edge to the gate.
 const neg=n===1,ink=neg?p.paper:p.void;
 field(g,neg?p.void:p.white);
 frame(g,X+(neg?5:-7),Y+(neg?2:-5));
 const z=neg?1.12:1;
 print(g,neg?m.burst.pale:m.burst.rays,0,0,1640*z,879*z,-.011+.031*n,1,.534,.47);
 grit(g,neg?m.frost:m.wall,182+19*n,-.43+.15*n);
 frame(g,0,0,slant);
 lines(g,[-910,-53,-201,6,-721,84],ink);
 lines(g,[85,2,901,-61,871,45],ink);
 lines(g,[-52,239,-221,671,-242,634],ink);
 lines(g,[67,-214,213,-633,287,-589],ink);
 g.restore();
 shatter(g,n+1,{negative:neg,scale:2.68});
 seam(g,1003,neg?p.void:p.paper,n===1?7.14:11);
 star(g,0,0,n?52:126,n?65:80,neg?p.void:p.white,slant,.134);
 shards(g,n+2,ink);
 g.restore()
}
export function prelight(g,m){
 occult(g,14,m,false,orbitBack);
 frame(g,X,Y);
 star(g,0,0,533,201,p.white,slant,.084);
 star(g,0,0,731,111,p.white,slant,.049);
 g.restore()
}
export function exposeArt(g,t,m,mode,soft){
 const strong=mode==='wave';
 if(t>=29)lastLook(g,t-29,m,'veil',soft);
 else if(t>=17&&t<21){
   tear(g,m,t-17,mode);
   fineGrade(g,stage[t][2],soft,'etch')
 }else if(strong&&!soft&&t===12){
   prelight(g,m);
   fineGrade(g,14,false,'etch')
 }else if(strong&&t>=13&&t<15){
   bite(g,t-13,m);
   fineGrade(g,stage[t][2],soft,'etch')
 }else drawPlate(g,t,m,'lance',soft)
}
export async function prepare(mode,soft=false){
 if(!['wave','surge'].includes(mode))throw Error('Unknown study '+mode);
 const m=await silkStock(await masters());
 const paint=(g,t)=>exposeArt(g,t,m,mode,soft);
 paint.notes='frame,beat,exposure,light_index\n'+stage.map((r,i)=>[159+i,...r].join(',')).join('\n')+'\n';
 paint.count=stage.length;
 return paint
}
