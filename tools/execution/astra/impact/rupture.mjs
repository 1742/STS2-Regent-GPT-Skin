// Turn the seam into a change of scale. In the four exposures between
// the two blows, the torn rim peels away but the target remains pinned.
import {X,Y,colors as p,frame,field,lines,star,hash,flare,print,ease,hypot,oval} from './graphics.mjs';
import {grit,plume} from './penumbra.mjs';
import {seam} from './punch.mjs';
import {slant,shards} from './fracture.mjs';
import {shatter} from './beetle.mjs';
import {art,separate} from './plates.mjs';

export function openRim(g,m,n,kind){
 const kick=kind==='tide'||kind==='wave';
 const r=(kick?[175,221,322,466,654]:[176,197,255,391,654])[n];
 const gap=(kick?[5,51,149,375,589]:[4,24,59,114,181])[n];
 const slip=(kick?[26,112,264,432,681]:[19,59,151,289,399])[n];
 const roll=(kick?[0,.096,.19,.31,.37]:[0,.083,.153,.22,.275])[n];
 const slope=slant+roll*.61;
 for(const s of [1,-1]){
   frame(g,0,0,slope);
   lines(g,[-1370,s*gap,0,s*(gap+5),1370,s*(gap-1),1370,s*1170,-1370,s*1170]);
   g.clip();
   frame(g,slip*s,s*gap,-slope+roll*s);
   grit(g,m.cold,r*1.16,.331+s*roll,.76);
   grit(g,m.rust,r*1.025,.24+s*roll,.91);
   grit(g,m.frost,r,.33+s*roll,.89);
   plume(g,m,15+n,r,.32*n+s*roll);
   g.restore();
   const long=slip*s;
   // The slit starts bright and cuts the corona into two crescents.
   lines(g,[long-r-8,s*(gap+1),long+r+4,s*gap,long+r*.55,s*(gap+7),long+r*.48,s*(gap+3)],
      s===1?p.gold:p.paper);
   g.restore();
   frame(g,0,0,slope);
   const right=long+r+3,left=long-r-4;
   // The whole exposed chord needs a lip, including its cut end.
   const y=s*gap;
   lines(g,[left-9,y,right+10,y+2*s,right-5,y+6*s,long-.4*r,y+2.11*s],
         s===1?p.wheat:p.paper);
   lines(g,[left-6,y,left+45,y-s*4,left+87,y+s*2],p.gold);
   g.restore()
 }
}
export function debris(g,n){
 const progress=[.13,.28,.49,.77,1.06][n];
 frame(g,0,0,slant);
 for(let i=0;i<32;i++){
   const s=i%2?-1:1;
   const speed=.68+hash(i+4)*.67,z=progress*speed;
   const x=s*(109+580*z),y=(hash(i+939)-.5)*317*z;
   const r=7+23*hash(i+220)*z;
   frame(g,x,y,(hash(i+1827)-.5)*2.91*progress,r);
   const col=i%3===1?p.petal:i%3===2?p.paper:p.gold;
   lines(g,[-1.5,0,.5,-.17,1,.11,-.29,.39],col);
   lines(g,[-1.5,0,-.29,.39,.69,.8],i%3?p.indigo:p.gold);
   g.restore()
 }
 g.restore()
}

export async function silkStock(m){
 const src=await art('shawl','v008');
 m.foil=[];
 const zone=(x,y)=>x<842&&y<687+.198*(842-x)?0:y<517-.03*(x-842)?1:2;
 for(let i=0;i<3;i++){
   const pick=(r,g,b,x,y)=>zone(x,y)===i?
        ((r-13)/211)*ease(hypot(x-842,y-514),38,130):0;
   m.foil.push({
     cream:separate(src,p.paper,pick),
     color:separate(src,i===2?'#5331ba':'#7848ed',pick),
     gilt:separate(src,'#ffbc44',pick)
   })
 }
 return m
}
export function pull(g,m,n,kind){
 const k=kind==='surge',d=kind==='horizon',b=kind==='cleave';
 const tide=kind==='tide'||kind==='wave';
 const directions=[
  [-.21,-.188,-.113,-.035,.013],[-.24,-.17,-.009,.086,.13],[-.16,-.08,.04,.134,.17]
 ];
 const base=[.15,.43,.73,1,1.22][n];
 const [width,height]=[1590+711*base,905*base];
 for(let i=0;i<3;i++){
   const near=i===2,slide=i===0?-1:1,bank=directions[i][n];
   const z=near?1.43:1;
   const r=m.foil[i];
   const anchor=tide?[39,82,91,104,106][n]:d?98:b?0:58;
   const w=width+411*base*i,h=height*z*(k?1.48:tide?1.22:d?.97:1);
   const ink=b?r.gilt:r.cream;
   const theta=bank+(tide?[-.161,-.008,.039,.005,.009][n]:k?.039:b?-.15:.033);
   const a=near?base*1.92:1;
   frame(g,slide*36*base,anchor+near*base*10,theta);
   const layer=(img,dx,dy,w,h,opacity=1)=>print(g,img,dx,dy,w,h,0,Math.min(1,opacity*a),.5036,.546);
   layer(r.color,slide*base*7,9+base*51,w*1.15,h*1.51,tide?.76:1);
   layer(b?r.cream:r.gilt,-slide*16,6+11*base,w,h*1.117);
   layer(ink,0,0,w,h);
   g.restore()
 }
}
export function tear(g,m,n,kind){
 field(g,'#080513');frame(g,X,Y);
 if(kind!=='horizon')openRim(g,m,n,kind);
 if(kind!=='slip'&&m.foil)pull(g,m,n,kind);
 const tide=kind==='tide'||kind==='wave';
 if(tide){
   // Lit hem under the feet. A pool of light keeps the broken shapes
   // legible against black until the second, wider eruption of paper.
   const rad=[192,493,737,1041][n],gold=kind==='wave';
   flare(g,-11,76,rad*.56,n?48:26,gold?'#ffc239':'#643dff',n===3?.39:.682);
   oval(g,0,83,rad,rad*.118,gold?p.gold:p.petal,n===0?5:2,-.062,2.84,6.49);
   oval(g,0,81,rad*.91,rad*.1,p.paper,1.55,-.059,-.23,2.74);
   oval(g,0,77,rad*1.27,rad*.153,gold?p.paper:p.gold,1.35,-.062,2.47,5.93)
 }
 debris(g,n);
 shatter(g,[3.87,4.38,5.2,5.98,6.39][n],{stroke:true,bold:true,scale:2.58});
 shards(g,n+4,p.paper,p.gold);
 seam(g,972,p.paper,4.21-n*.78);
 if(!n)star(g,0,0,53,26,p.paper,slant,.173);
 if(n===3){
   flare(g,0,0,660,24,'#ffa73c',.74);
   star(g,0,0,251,124,p.wheat,slant,.126);
   star(g,0,0,207,106,p.white,slant,.115);
 }
 g.restore()
}
