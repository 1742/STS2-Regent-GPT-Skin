// Secondary motion on separate exposure sheets. No retiming the film,
// sampled previous image or frame blends are used in the impact.
import {X,Y,field,frame,star,colors as p,ease,print,sin,cos} from './graphics.mjs';
import {masters} from './seal.mjs';
import {silkStock} from './rupture.mjs';
import {master} from './v009.mjs';
import {irisGold,finishGold} from './gilt.mjs';
import {reaction,platesForProp} from './counterproof.mjs';
import {stage,fineGrade} from './v005.mjs';
import {slant,shards} from './fracture.mjs';
import {splinters} from './punch.mjs';
import {shatter} from './beetle.mjs';
import {memory,circlet,tornBlade,counters,paperHole} from './sunprint.mjs';
import {endPrint} from './front.mjs';
import {afterCut} from './interlude.mjs';

// F180–184 of v010 introduce the black plate, the colour, the face
// and the hand. Once the pose registers, the type, hole, shell and glint
// run on different clocks. The handoff at the *cut* is at radius 221.
export function broadside(g,m,key){
 const [fast,wheel,glyph,pose,r,q,x,size,trail=wheel]=key;
 const slow=ease(trail,0,7),z=.999+.206*fast;
 field(g,p.paper);
 frame(g,X,Y);
 print(g,m.half,0,0,1664,942,-.08+.013*slow,1,.533,.46);
 print(g,m.burst.mid,0,0,1526+282*fast,884+194*fast,.039-.058*fast,1,.533,.46);
 const s=1.078+.172*fast;
 print(g,m.cutGold,68*slow,-36*slow,1515*s,901*s,-.028+.04*fast,1,.505,.46);
 print(g,m.cutBlack,0,0,1515*z,901*z,-.018+.035*fast,1,.505,.46);
 print(g,m.knockout,0,0,1592+416*fast,951+341*fast,-.054+.047*fast,1,.532,.462);
 circlet(g,wheel);
 tornBlade(g,m,trail,'lance');
 splinters(g,1+4.6*fast+1.05*slow,p.void,.99);
 counters(g,glyph);
 memory(g,pose,m);
 const hole=paperHole(m);
 print(g,hole,0,0,r*10.97*1.14,r*5.08*1.14,slant+.13-.11*slow,1,.5347,.47);
 print(g,hole,-.09*r,-.087*r,r*8.89,r*2.64,slant-1.13,1,.5347,.47);
 star(g,0,0,r*2.32,r*1.01,p.white,slant,.134);
 shards(g,Math.floor(q),p.void,p.gold);
 shatter(g,q,{scale:2.69,stroke:true,bank:true});
 if(x>0){
   const dx=x*cos(slant),dy=x*sin(slant);
   star(g,dx,dy,38+7*size,31+7*size,p.indigo,slant,.165);
   star(g,dx,dy,31+7*size,25+7*size,p.gold,slant,.155);
   star(g,dx,dy,6+6*size,8+6*size,p.white,slant,.113);
 }
 g.restore()
}

export function catchlight(g,m,key,soft){
 const [n,x,r]=key;
 endPrint(g,m,n,soft,{quiet:true,clean:true});
 frame(g,X,Y);
 star(g,x,-.4*x,r*1.27,r*1.64,p.gold,-.382,.18);
 star(g,x,-.4*x,r*.87,r*1.08,p.white,-.382,.139);
 const z=n*17;
 star(g,419+z,202-z*.17,59+4*n,39+4*n,p.void,.023,.163);
 star(g,418+z,201-z*.17,51+3*n,31+4*n,p.gold,.023,.143);
 star(g,477+z,179-z*.17,14,18,p.ink,0,.211);
 star(g,-521-z,-212-z*.47,33+6*n,35+5*n,p.paper,0,.184);
 star(g,-522-z,-212-z*.47,28+6*n,31+5*n,p.void,0,.161);
 g.restore()
}

export function timeline(cut){
 const rows=[];
 const add=(beat,source,key,light=source==null?null:stage[source-159][2])=>
   rows.push({frame:159+rows.length,beat,source,key,light});
 for(let f=159;f<176;f++)add(f<=170?'eclipse':f===171?'prelight':'strike',f);
 for(const f of [176,177])add('tear',f);
 if(cut.tearIn)add('tear',null,cut.tearIn,19);
 else add('tear',178);
 for(const key of cut.tear)add('tear',null,key,20);
 for(let f=180;f<=184;f++)add(f===180?'lift':'rays',f);
 for(const [i,key] of cut.rays.entries()){
   if(Number.isInteger(key))add('rays',key);
   else add('rays',null,key,Math.min(28,26+i));
 }
 add('gaze',188);
 for(const key of cut.gaze){
   if(Number.isInteger(key))add('gaze',key);
   else add('gaze',null,key,29+key[0]);
 }
 for(const f of [191,192,193,194])add(f<=192?'negative':'positive',f);
 return rows
}

export async function stock(){
 return platesForProp(await silkStock(await masters()))
}
export function score(cut,m,soft){
 const rows=timeline(cut);
 const plates={...m,subject:reaction(soft?'gilt':'glint')};
 const paint=(g,t)=>{
   const row=rows[t];
   if(row.source){
     const u=row.source-159;
     if(soft&&u>=29)return irisGold(g,plates,u);
     master(g,u,plates,'glint',soft);
     if(soft)finishGold(g,plates,u);
     return
   }
   if(row.beat==='tear')afterCut(g,plates,row.key);
   else if(row.beat==='rays')broadside(g,plates,row.key);
   else if(row.beat==='gaze')catchlight(g,plates,row.key,soft);
   else throw Error('Missing exposure '+row.frame);
   fineGrade(g,row.light,soft,'etch')
 };
 paint.count=rows.length;
 paint.rows=rows;
 paint.keys=rows.map(r=>r.frame);
 paint.notes='frame,beat,v010_drawing,grade,layer_keys\n'+
   rows.map(({frame,beat,source,key,light})=>[frame,beat,source??'',light,key?.join(' ')??''].join(',')).join('\n')+'\n';
 return paint
}
