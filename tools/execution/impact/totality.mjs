// Frame numbers are always indices in the full film, starting at zero.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {impact} from './splice.mjs';
export const menu={
 D:['v012/return','回光',[5,2,2]],
 E:['v014/short','掠影',[5,4,3]],
 F:['v014/total','全蚀',[6,6,3]],
 G:['v014/long','长夜',[7,7,4]],
 P:['v014/plain','修前',[6,6,3]],
 L:['v014/late','迟放',[6,6,3]],
 ...Object.fromEntries([3,4,5,6,7,8].map(n=>[n,['v013/b'+n,'时长测试',[5,n,2]]]))
};
export const widths=['D','3','4','5','6','7','8'],edits=Array.from('DEFG');
export const frames=(lo,hi)=>Array.from({length:hi-lo},(_,i)=>i+lo);
export const ms=n=>Math.round(n*1000/24);
export const tone=soft=>soft?'-soft':'';
export const review=v=>impact+'/'+v+'/review';
export function take(code,soft=false){
 assert(!(['P','L'].includes(code)&&soft));
 const [dir,title,trio]=menu[code];
 const version=dir.split('/')[0],folder=impact+'/'+dir+tone(soft);
 const [eye,black,back]=trio,entry=193,negative=entry+eye,reverse=negative+black,white=reverse+back;
 const cuts=JSON.parse(fs.readFileSync(folder+'/splice.json','utf8'));
 if(code!=='D'){
   assert.deepEqual(cuts.trio,trio);
   assert.equal(cuts.reversalStart,negative);
   assert.equal(cuts.returnStart,reverse)
 }
 assert.equal(cuts.outroStart,white);
 assert.equal(cuts.total,white+89);
 return {code,soft,version,folder,title,trio,entry,negative,reverse,white,
   movie:folder+'/astra.mp4',strike:folder+'/strike.mp4',count:cuts.total,extra:white-202}
}
export function beat(d,f){
 if(f<159)return '甩袖';
 if(f<171)return '合相';
 if(f<176)return '破日';
 if(f<183)return '裂幕';
 if(f<193)return '放射';
 if(f<d.negative)return '入瞳';
 if(f<d.reverse)return d.soft?'金线':'反相';
 if(f<d.white)return '收星';
 if(f<d.white+3)return '白场';
 if(f<d.white+35)return '回身';
 return '海报'
}
