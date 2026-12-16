// Astra / the reflection inside the inverted eye. All holds are exposed on
// separate clocks. No previous output image is sampled for a new drawing.
import {X,Y,frame,field,lines,star,disc,print,seq,ease,mix,colors as p} from './graphics.mjs';
import {grit} from './penumbra.mjs';
import {theatre} from './broadside.mjs';
import {rail,iris} from './v003.mjs';
import {masters,lastLook} from './seal.mjs';
import {aperture} from './pupil-plate.mjs';
import {catchlight} from './cadence.mjs';
import {endPrint} from './front.mjs';
import {irisGold} from './gilt.mjs';
import {fineGrade} from './v005.mjs';
import {slant} from './fracture.mjs';
import {cuts as d} from './v012.mjs';
export {masters};

// D's nine drawings in the coordinates of the press, before grading.
// gaze = [surrounding artwork, distance, radius]. On the first frame
// and the two end points the old drawings can be reproduced exactly.
export const gazeD=[[0,154,32],...d.return.gaze];
export const first=[0,44,58,-.066,.115],peak=[1,593,285,-.014,.085];
export const returnD=[[5,305,192,-.015],[6,99,87,-.008]];
export const original={gaze:gazeD,black:[first,peak],back:returnD};
export const triple=cut=>[cut.gaze.length,cut.black.length,cut.back.length];
export const list=cut=>{
 const all=[];
 for(const [beat,keys] of Object.entries({gaze:cut.gaze,black:cut.black,back:cut.back}))
   for(const key of keys)all.push({frame:193+all.length,beat,key});
 return all
};
const kind='veil';
function repeatD(g,m,f,soft){
 if(soft)irisGold(g,m,29+f);
 else lastLook(g,f,m,kind,false)
}

// Independent movements of the printed strips, the penumbra, the arc of
// phases, and the two marginal twinkles. Each is at D's original pose
// when its clock is 0 or 1. [reach, height] are logical half-dimensions.
function borders(g,a){
 const k=12*a;
 frame(g,0,0,-.146+.012*a);
 lines(g,[-1030,-169-k,4,-244-k,967,-346-k],p.paper,3.8);
 lines(g,[-958,-143-k,-35,-246-k,-508,-207-k],p.paper);
 lines(g,[-880,325+k,684,157+k,1031,151+k,260,203+k],p.paper);
 g.restore()
}
function seam(g){
 frame(g,0,0,slant);
 lines(g,[-785,2,16,-1.1,816,1,14,1.5],p.white);
 lines(g,[-670,17,-161,8,-305,7],p.white);
 lines(g,[636,-11,126,-6,479,-5],p.white);
 g.restore()
}
function sparks(g,shift){
 const q=38*shift;
 star(g,-484-q,128+q*.44,76,43,p.white,.11,.21);
 star(g,-411-q,158+q*.44,17,16,p.white,.12,.21);
 star(g,428+q,73+q*.31,69,31,p.white,-.04,.273);
 star(g,391+q,39+q*.31,13,15,p.white,-.09,.24)
}
function moonprint(g,m,key,opts){
 const [a,w,h,angle,fat=.105,r=244+a*8,roll=a,arc=a,fringe=a,tuck=a]=key;
 field(g,'#05040b');frame(g,X,Y);
 print(g,m.trim,0,0,1664,942,-.091+.061*ease(3+a,0,6),.152,.533,.468);
 theatre(g,11+fringe,true);
 rail(g,7+1.65*(3+arc),true);
 borders(g,fringe);
 disc(g,0,0,r-1,p.void);
 grit(g,m.frost,r,-.15+.04*roll,.96);
 const sun=m.sun,z=r/sun.r;
 print(g,sun.hot,0,0,sun.hot.width*z,sun.hot.height*z,-.012+.071*roll,.67,
       sun.cx/sun.hot.width,sun.cy/sun.hot.height);
 if(opts.rim)opts.rim(g,m,key);
 if(opts.lash)opts.lash(g,m,key);
 else iris(g,{...m,maskEye:m.rim},8.23+.51*(3+a),true);
 seam(g);
 sparks(g,tuck);
 if(opts.before)opts.before(g,m,key);
 const mat=ease(w,47,360);
 if(mat>0)star(g,0,0,w+19*mat,h+4*mat,p.void,angle,fat+.024*mat);
 star(g,0,0,w,h,p.white,angle,fat);
 g.restore();
 fineGrade(g,32+a,false,'etch')
}

// Keep the reduced-flash sun within the iris. It shares the focal point,
// birth and collapse of the main version but never cuts to a black screen.
function softSun(g,m,n,r,w,h,alpha){
 frame(g,0,0,-.146+.008*n);
 g.beginPath();
 g.moveTo(-243,-75);
 g.bezierCurveTo(-131,-110,116,-139,247,-94);
 g.bezierCurveTo(275,29,222,141,120,190);
 g.lineTo(-104,211);
 g.bezierCurveTo(-208,174,-268,57,-243,-75);
 g.closePath();g.clip();
 const s=m.sun,z=r/s.r,stock=s.out;
 print(g,stock,0,0,stock.width*z,stock.height*z,-.006+.039*n,alpha,s.cx/stock.width,s.cy/stock.height);
 grit(g,m.rust,r*1.02,-.21+.056*n,alpha);
 grit(g,m.frost,r,-.19+.056*n,alpha*.93);
 disc(g,0,0,r*.983,p.ink);
 frame(g,0,0,slant+.146);
 lines(g,[-261,5,102,-3,213,-1,-59,3],p.paper);
 g.restore();g.restore();
 star(g,0,0,w*1.121,h*1.112,p.gold,-.017,.122);
 star(g,0,0,w,h,p.white,-.017,.103)
}
function margin(g,n){
 const z=n*17;
 frame(g,X,Y);
 star(g,419+z,202-z*.17,59+4*n,39+4*n,p.void,.023,.163);
 star(g,418+z,201-z*.17,51+3*n,31+4*n,p.gold,.023,.143);
 star(g,477+z,179-z*.17,14,18,p.ink,0,.211);
 star(g,-521-z,-212-z*.47,33+6*n,35+5*n,p.paper,0,.184);
 star(g,-522-z,-212-z*.47,28+6*n,31+5*n,p.void,0,.161);
 g.restore()
}
function onGold(g,m,key){
 const [a,w,h]=key,k=ease(a,0,1),n=3+a;
 const r=mix(139,199,k),reach=mix(49,428,(w-44)/549),height=mix(56,247,(h-58)/227);
 const overlay=()=>softSun(g,m,n,r,reach,height,.92+.08*a);
 endPrint(g,m,n,true,{overlay,clean:true});
 margin(g,n);
 fineGrade(g,32+a,true,'etch')
}
function back(g,m,key,soft){
 const [n,w,h,angle]=key;
 if(soft){
   const k=n-5;
   if(n<=5){
     const overlay=()=>softSun(g,m,n,114,205,151,1);
     endPrint(g,m,n,true,{overlay,clean:true})
   }else{
     const glint={[n-3]:[mix(170,99,k),mix(135,87,k),angle]};
     endPrint(g,m,n,true,{glint,clean:true})
   }
 }else if(key.length>4){
   // Contract the white key line before the black star falls into the
   // narrow pupil. Do not leave a second small outline inside the iris.
   const [, , , ,strength,fat=.107]=key;
   endPrint(g,m,n,false,{glint:{[n-3]:[0,0,0]},clean:true});
   frame(g,X,Y);
   g.globalAlpha=strength;
   star(g,0,0,w*1.075,h*1.14,p.white,angle,fat+.03);
   g.globalAlpha=1;
   star(g,0,0,w,h,p.void,angle,fat);
   g.restore()
 }else endPrint(g,m,n,false,{glint:{[n-3]:[w,h,angle]},clean:true});
 margin(g,n);
 fineGrade(g,29+n,soft,'etch')
}

export function expose(g,m,cut,row,soft=false){
 const {beat,key}=row;
 if(beat==='gaze'){
   if(key===gazeD[0])return repeatD(g,m,0,soft);
   catchlight(g,m,key,soft);
   fineGrade(g,29+key[0],soft,'etch');
   return
 }
 if(beat==='black'){
   if(key===first||key===peak)return repeatD(g,m,key===first?3:4,soft);
   if(soft)onGold(g,m,key);
   else moonprint(g,m,key,cut);
   return
 }
 if(beat==='back'){
   if(key===returnD[0]||key===returnD[1])return repeatD(g,m,key===returnD[0]?5:6,soft);
   back(g,cut.aperture?aperture(m):m,key,soft);return
 }
 throw Error('No drawing for '+row.frame)
}
export function strip(cut,m,soft=false){
 const rows=list(cut),paint=(g,i)=>expose(g,m,cut,rows[i],soft);
 paint.rows=rows;
 paint.count=rows.length;
 return paint
}
