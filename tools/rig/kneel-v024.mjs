// Offline study. Pose coordinates use the v021 half-size tracing view, y down.
import fs from 'node:fs';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
import {orb} from '../vfx/orrery-orb.mjs';
const {createCanvas:C,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const base='assets/character/rig/v023/export/regent-study',read=e=>fs.readFileSync(base+'.'+e,'utf8');
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(read('atlas')))).readSkeletonData(JSON.parse(read('json')));
const s=new S.Skeleton(data),idle=data.findAnimation('idle_loop'),hurt=data.findAnimation('hurt');
const W=800,H=880,X=118,Y=42,tmp='.godot/v024-death/';
fs.mkdirSync(tmp,{recursive:true});
const {raster}=await renderer(base,s,C,loadImage,.5,true,[W*2,H*2,648+X*2,1572+Y*2]);
const order=s.drawOrder.slice(),canvas=C(W,H),g=canvas.getContext('2d');
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,k)=>a+(b-a)*k,pt=(a,b,k)=>a.map((x,i)=>mix(x,b[i],k));
function ease(a,b,t){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
function turn([x,y],[a,b],[u,v],deg,scale=1){
 const r=deg*Math.PI/180,c=Math.cos(r)*scale,d=Math.sin(r)*scale;
 return [u+c*(x-a)-d*(y-b),v+d*(x-a)+c*(y-b)];
}
function link(a,b,u,v){
 const angle=(Math.atan2(v[1]-u[1],v[0]-u[0])-Math.atan2(b[1]-a[1],b[0]-a[0]))*180/Math.PI;
 const scale=Math.hypot(v[0]-u[0],v[1]-u[1])/Math.hypot(b[0]-a[0],b[1]-a[1]);
 return p=>turn(p,a,u,angle,scale);
}
function path(color,d){g.fillStyle=color;g.fill(new Path2D(d))}
function oval(color,x,y,a,b){g.fillStyle=color;g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fill()}
const pos=b=>[324+b.worldX/2,786-b.worldY/2],bone=n=>s.findBone(n);
function pose(t){
 s.setToSetupPose();
 idle.apply(s,-1,8+t-.8*Math.max(0,t-.4),true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 if(t>=0&&t<.44)hurt.apply(s,-1,t,false,[],1,S.MixBlend.add,S.MixDirection.mixIn);
 if(t>.3)s.setAttachment('lids',t>=2.72?'closed':t>=2.59||t>.76&&t<1.63?'half':null);
 s.updateWorldTransform(S.Physics.update);
 const k=ease(.26,1.51,t),sink=ease(2.61,3.10,t),look=ease(1.48,1.93,t);
 const bump= Math.exp(-((t-1.5)**2)/.006),lean=26*k+14*sink+5*bump;
 const hip=[302-52*k,346+278*k+6*bump+4*sink];
 const torso=p=>turn(p,[302,346],hip,lean);
 const neck=pos(bone('neck')),np=torso(neck);
 const head=p=>turn(p,neck,np,lean-12*k-15*look+40*sink);
 const P=n=>pos(bone(n)),na=P('near_upper'),ne=P('near_elbow'),nh=P('near_hand');
 const fa=P('far_upper'),fe=P('far_elbow'),fh=P('far_hand');
 const A=torso(na),E=pt(torso(ne),[233+10*sink,631],k),B=pt(torso(nh),[217,748],k);
 const F=torso(fa),J=pt(torso(fe),[379+5*sink,586+26*sink],k);
 const D=pt(torso(fh),[456-17*sink,547+72*sink-6*look],k);
 const hand=p=>turn(p,fh,D,lean*(1-k)+102*sink-4*look);
 const anchor=hand(pos(bone('far_hand')).map((v,i)=>v+(i?-1:1)*(30*(i?bone('far_hand').c:bone('far_hand').a)+19*(i?bone('far_hand').d:bone('far_hand').b))));
 const transforms={near_upper:link(na,ne,A,E),near_elbow:link(ne,nh,E,B),
  near_hand:p=>turn(p,nh,B,-28*k-33*ease(.96,1.17,t)),far_upper:link(fa,fe,F,J),far_elbow:link(fe,fh,J,D),far_hand:hand};
 // Apply each limb's transform after skinning. The same hip weights also
 // occur in the hair, skirt and tail, which need different contacts here.
 const hair=p=>turn(p,neck,np,lean*.28-6*k+3*sink);
 const project=(n,x,y)=>{
  const v=[x,y];
  if(n==='hair')return pt(head(v),hair(v),ease(138,248,y));
  if(n==='head'||n==='lids')return head(v);
  if(n==='lock')return pt(head(v),torso(v),ease(162,258,y));
  const f=transforms[n.replace(/_(sleeve|cuff)$/,'_elbow')];
  return (f||torso)(v);
 };
 return {t,k,sink,hip,lean,A,E,B,F,J,D,anchor,torso,project,head};
}
function layer(names,warp){
 s.drawOrder=order.filter(slot=>names.includes(slot.data.name));
 const img=raster(false,warp?(n,v)=>{for(let i=0;i<v.length;i+=2){
  const [x,y]=warp(n,324+v[i]/2,786-v[i+1]/2);
  v[i]=2*(x-324);v[i+1]=2*(786-y);
 }}:null);
 g.drawImage(img,-X,-Y);s.drawOrder=order;
}
function lower({k}){
 const fold=ease(.08,.98,k);
 const angle=87*fold*Math.PI/180;
 const back=[244-104*fold,783-81*Math.cos(angle)-19*Math.sin(angle)];
 layer(['far_boot','near_boot'],(n,x,y)=>n==='near_boot'?turn([x,y],[244,700],back,87*fold):[x+39*k,y]);
 g.save();
 // Morph the cut of the robe into a folded silhouette. The far knee rises
 // through the slit, the other shin rests behind the supporting hand.
 const draw=(color,a,b)=>{
  const nums=b.match(/-?[0-9.]+/g).map(Number);let i=0;
  path(color,a.replace(/-?[0-9.]+/g,x=>mix(+x,nums[i++],k).toFixed(2)));
  if(i!==nums.length)throw Error(a);
 };
 const dark='#443248',deep='#382b40',pale='#fae9de',shade='#c2a9bc',skin='#ffdbcd';
 draw(deep,'M259 348 L351 351 406 676 166 731 235 422Z','M206 622 L299 622 337 759 107 770 174 677Z');
 draw(dark,'M237 584 L289 582 252 710 231 710Z','M257 728 L300 779 149 770 151 733Z');
 draw(skin,'M238 607 L260 610 251 703 232 703Z','M255 739 L277 760 146 772 147 745Z');
 draw(skin,'M313 432 L363 422 Q376 451 357 512 L338 706 317 706 Q307 620 319 557Z','M270 648 L396 570 Q447 548 437 603 L378 707 355 707 Q363 655 393 610Z');
 draw('#e9b7b6','M313 432 L363 422 320 505Z','M270 648 L396 570 348 630Z');
 draw(dark,'M316 473 L365 473 364 483 316 483Z','M389 607 L432 616 426 626 384 617Z');
 draw(skin,'M236 595 L261 592 250 706 233 706Z','M209 744 L221 763 147 768 147 744Z');
 const star=(x,y,r,color)=>path(color,`M${x} ${y-r} q1 ${r-1} ${r*.8} ${r} q${1-r*.8} 1 ${-r*.8} ${r} q-1 ${1-r} ${-r*.8} ${-r} q${r*.8-1} -1 ${r*.8} ${-r}Z`);
 star(mix(355,420,k),mix(478,619,k),9,shade);
 draw(pale,'M353 348 L378 394 433 697 372 758 381 574Z','M293 620 L394 560 428 563 455 642 411 581Z');
 draw(shade,'M377 398 L433 697 389 665Z','M394 560 L428 563 411 581Z');
 draw(dark,'M258 353 L347 346 375 420 307 678 Q300 731 269 731 Q260 736 246 736 L147 679Z','M205 615 L291 611 393 561 391 591 Q314 662 304 754 Q299 785 265 781 L123 772Z');
 draw(pale,'M264 397 L320 367 234 527 182 560Z','M214 645 L274 623 190 719 146 722Z');
 draw(pale,'M258 355 L334 346 265 489 294 511 191 560 226 608 119 657 207 505Z','M208 618 L284 615 209 676 234 680 139 722 189 730 81 744 155 680Z');
 draw(shade,'M258 355 L290 355 212 493 187 536Z','M208 618 L222 619 165 686 126 722Z');
 draw(pale,'M329 348 L371 397 324 495 323 531 259 597 292 625 183 694 211 716 198 760 150 718 224 607 246 511Z','M284 615 L393 561 332 623 345 630 284 667 311 669 213 731 238 735 152 778 103 756 194 711 236 661Z');
 draw(shade,'M373 397 L324 495 323 531 296 497Z','M393 561 L332 623 345 630 298 634Z');
 draw(shade,'M323 531 L259 597 292 625Z','M345 630 L284 667 311 669Z');
 draw(shade,'M292 625 L183 694 211 716Z','M311 669 L213 731 238 735Z');
 draw('#524059','M298 570 L377 422 404 677 293 700Z','M285 685 L385 594 300 769 240 775Z');
 draw(deep,'M303 596 L376 422 337 670Z','M285 685 L385 594 289 733Z');
 for(const [a,b,c,d,r] of [[226,558,190,698,9],[375,585,326,682,9],[291,664,279,744,7],[376,647,309,716,9]])star(mix(a,c,k),mix(b,d,k),r,pale);
 g.strokeStyle=pale;g.lineWidth=1.6;g.beginPath();g.ellipse(mix(369,308,k),mix(647,716,k),25,13,-.38,0,Math.PI*2);g.stroke();
 g.restore();
}
function sleeve(a,b,r,u,color){
 const d=Math.hypot(b[0]-a[0],b[1]-a[1]);
 g.save();g.translate(...a);g.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));
 path(color,`M0 ${-r} L${d} ${-u} Q${d+u*1.5} 0 ${d} ${u} L0 ${r} Q${-r*1.7} 0 0 ${-r}Z`);
 g.restore();
}
function cuff(e,b){
 g.save();g.translate(...b);g.rotate(Math.atan2(b[1]-e[1],b[0]-e[0])-Math.PI/2);
 path('#f9e8dc','M-17 -26 Q0 -32 17 -26 L23 10 Q0 2 -23 10Z');
 path('#c9afc0','M-23 10 Q0 0 23 10 Q0 18 -23 10Z');g.restore();
}
function upper(p){
 const {hip,lean,A,E,B,F,J,D,project,head,torso}=p;
 const dark='#382c41',ink='#49344b',trim='#c7afc5';
 sleeve(F,J,18,14,dark);sleeve(J,D,15,12,ink);cuff(J,D);
 layer(['far_hand'],project);
 g.save();g.translate(...hip);g.rotate(lean*Math.PI/180);
 path('#ffdbcf','M-10 -180 L16 -175 14 -125 -14 -126Z');
 path(dark,'M-52 -99 Q-51 -128 -12 -140 L-9 -151 16 -148 20 -132 Q64 -108 46 -69 L40 4 -3 25 -54 4 -41 -58Z');
 path(ink,'M-44 -110 Q-21 -126 -12 -132 L13 -126 37 -105 49 -81 Q35 -56 4 -73 L-25 -92Z');
 path(trim,'M-43 -119 L-14 -118 43 -96 40 -93 -14 -115 -43 -116Z M39 -98 Q-9 -80 -20 -27 L-23 -28 Q-14 -81 39 -101Z M-10 -145 L41 -97 38 -95 -13 -144Z');
 path(trim,'M-52 -17 L-8 -7 40 -27 40 -24 -8 -4 -52 -14Z M-53 -4 L-8 10 40 -10 41 -4 -8 18 -53 2Z M-9 -6 L-4 -5 -17 22 -21 20Z');
 for(const [x,y,r] of [[-17,14,14],[8,-11,7],[12,5,7],[9,-130,7]]){
  path(trim,`M${x} ${y-r}l${r*.8} ${r} -${r*.8} ${r} -${r*.8} -${r}Z`);
  path(dark,`M${x} ${y-r*.55}l${r*.42} ${r*.55} -${r*.42} ${r*.55} -${r*.42} -${r*.55}Z`);
 }
 g.restore();
 layer(['cape'],project);
 sleeve(A,E,18,14,dark);sleeve(E,B,14,13,ink);cuff(E,B);
 const brace=ease(1.08,1.17,p.t);
 if(brace<1){g.save();g.globalAlpha=1-brace;layer(['near_hand'],project);g.restore()}
 if(brace){
  g.save();g.globalAlpha=brace;g.translate(...B);g.rotate(.24*(1-ease(1.17,1.39,p.t)));
  path('#ffdbcc','M-10 -3 L11 -3 Q9 8 21 17 L45 26 47 30 23 28 37 34 33 36 12 32 21 36 16 37 -4 30 Q-12 26 -10 15Z');
  path('#e6b6b4','M-10 -3L11 -3 10 6 -9 9Z');g.restore();
 }
 layer(['head'],project);
 // The loose front lock spans the independently turning head and shoulder.
 const a=head([292,157]),b=torso([280,220]),d=torso([243,277]),e=torso([278,314]);
 path('#ddcbe4',`M${a} C${a[0]+19} ${a[1]+62} ${b[0]+23} ${b[1]} ${d} Q${d[0]-11} ${d[1]+35} ${e} Q${d[0]-24} ${d[1]+44} ${d[0]-9} ${d[1]-3} C${b} ${a[0]+12} ${a[1]+46} ${a[0]-7} ${a[1]}Z`);
 layer(['lids'],project);
}
const standing=C(W,H),st=standing.getContext('2d');
function character(t){
 const p=pose(t),{k,hip}=p,swap=ease(.105,.157,k);
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.translate(X,Y);
 if(swap<1){
  layer(order.map(a=>a.data.name),(n,x,y)=>{
   if(/^(near_leg|far_leg|near_boot|far_boot|lining|left_panel|right_panel|tail)$/.test(n)){
    const w=1-ease(352,775,y);return [x+(hip[0]-302)*w,y+(hip[1]-346)*w];
   }
   return p.project(n,x,y);
  });
  if(!swap)return p;
  st.clearRect(0,0,W,H);st.drawImage(canvas,0,0);g.clearRect(-X,-Y,W,H);
 }
 const fall=ease(.29,1.57,t);
 layer(['tail'],(_,x,y)=>{
  // Bend the last section onto the floor while keeping the plated tail broad.
  const q=clamp((y-470)/264);
  const tx=x-37-75*Math.sin(q*Math.PI*.8)-38*q;
  const ty=675+112*(1-(1-q)**1.65)+.38*(x-(194-113*Math.sin(q*Math.PI*.76)))*(1-q);
  return [mix(x,tx,fall),mix(y+278*(k-fall),ty,fall)];
 });
 layer(['hair'],p.project);
 lower(p);
 upper(p);
 if(swap<1){
  // Blend premultiplied pixels so the overlapping face stays fully opaque.
  const a=st.getImageData(0,0,W,H).data,b=g.getImageData(0,0,W,H),v=b.data;
  for(let i=0;i<v.length;i+=4){
   const u=a[i+3]*(1-swap),w=v[i+3]*swap;
   if(u+w)for(let j=0;j<3;j++)v[i+j]=(a[i+j]*u+v[i+j]*w)/(u+w);
   v[i+3]=u+w;
  }
  g.putImageData(b,0,0);
 }
 return p;
}
export {character,pose,canvas,g,C,orb,W,H,X,Y,tmp,clamp,mix,ease,oval,
 s,idle,hurt,pos,bone,layer,turn,link,pt,path,sleeve,order};
function preview(t){
 const a=pose(t-.09).anchor,p=character(t);
 g.drawImage(orb(8+t,8,2),a[0]-84,a[1]-163,168,168);
 g.globalCompositeOperation='destination-over';oval('#222b32',295,784,119+50*p.k,10);
 g.fillStyle='#343d42';g.fillRect(-X,-Y,W,H);g.globalCompositeOperation='source-over';
 fs.writeFileSync(tmp+t+'.png',canvas.toBuffer('image/png'));
}
if(process.argv.includes('--poses'))for(const t of [-.1,.1,.65,.95,1.25,1.52,2,3])preview(t);
