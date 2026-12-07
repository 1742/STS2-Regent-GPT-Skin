// Continuous pose study. Keep the v023 costume and skeleton through contact.
import fs from 'node:fs';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {s,idle,hurt,pos,bone,layer,turn,pt,path,sleeve,canvas,g,C,orb,W,H,X,Y,clamp,mix,ease,oval} from './kneel-v024.mjs';
const tmp='.godot/v025-death/';
fs.mkdirSync(tmp,{recursive:true});
const P=n=>pos(bone(n));
function pose(t){
 s.setToSetupPose();
 idle.apply(s,-1,8+t-.8*Math.max(0,t-.4),true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 if(t>=0&&t<.44)hurt.apply(s,-1,t,false,[],1,S.MixBlend.add,S.MixDirection.mixIn);
 if(t>.32)s.setAttachment('lids',t>=2.74?'closed':t>=2.62||t>.84&&t<1.65?'half':null);
 s.updateWorldTransform(S.Physics.update);
 // Yield at the hips first, then lower the shoulders and settle on the knee.
 const k=.26*ease(.21,1.04,t)+.74*ease(.48,1.57,t);
 const settle=ease(1.28,1.53,t)-ease(1.53,1.82,t),look=ease(1.52,1.98,t);
 const sink=ease(2.61,3.11,t),reach=ease(.49,1.49,t);
 const lean=8*ease(.23,.86,t)+10*k+3*settle-3*look+10*sink;
 const hip=[302-15*k-10*Math.sin(k*Math.PI),346+307*k+3*settle];
 const torso=p=>turn(p,[302,346],hip,lean),neck=P('neck'),pivot=torso(neck);
 const tilt=lean-4*k-10*look+21*ease(2.69,3.1,t);
 const head=p=>turn(p,neck,pivot,tilt);
 const a=P('near_upper'),b=P('near_hand');
 const f=P('far_upper'),j=P('far_elbow'),d=P('far_hand');
 const A=torso(a),F=torso(f);
 // Lower the shoulder before contact. Interpolate the direction of the
 // hanging arm, never the distance to a future floor position.
 A[1]+=10*reach;
 const rest=torso(b),bx=mix(rest[0],265,reach);
 const length=mix(Math.hypot(rest[0]-A[0],rest[1]-A[1]),192,reach);
 const by=A[1]+Math.sqrt(length**2-(bx-A[0])**2);
 const B=[bx,mix(by,747,ease(1.42,1.57,t))];
 const E=[mix(A[0],B[0],.45)-6*reach,mix(A[1],B[1],.45)];
 // Preserve both arm lengths through the descent and release.
 const swing=(a,b,start,end,w)=>{
  const angle=mix(Math.atan2(b[1]-a[1],b[0]-a[0]),end*Math.PI/180,w);
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
  return [start[0]+len*Math.cos(angle),start[1]+len*Math.sin(angle)];
 };
 const lift=ease(.42,1.64,t);
 const J=swing(f,j,F,26-5*look+43*sink,lift);
 const D=swing(j,d,J,-24-6*look+54*sink,lift);
 const hand=p=>turn(p,d,D,lean*(1-reach)-3*look+97*ease(2.68,3.11,t));
 const h=bone('far_hand'),anchor=hand([d[0]+30*h.a+19*h.b,d[1]-30*h.c-19*h.d]);
 const hair=p=>turn(p,neck,pivot,lean*.32+2*Math.sin(k*Math.PI));
 function project(n,x,y){
  const v=[x,y];
  if(n==='head'||n==='lids')return head(v);
  if(n==='hair'){
   const q=pt(head(v),hair(v),ease(154,270,y));
   q[0]-=42*k*ease(280,457,y);
   q[1]-=27*k*ease(370,475,y);
   return q;
  }
  if(n==='lock')return pt(head(v),torso(v),ease(165,260,y));
  return n==='far_hand'?hand(v):torso(v);
 }
 return {t,k,hip,lean,torso,project,A,E,B,F,J,D,anchor,sink};
}
function lower({k,hip,torso}){
 const fold=ease(.04,.98,k),ang=84*fold,r=ang*Math.PI/180;
 const rear=[244-39*fold,783-82*Math.cos(r)-19*Math.sin(r)];
 const boot=v=>turn(v,[244,700],rear,ang);
 const pale='#fbeade',shade='#c0a6bb',dark='#48354b',deep='#37293e',skin='#ffdbce';
 // Corresponding fold corners stay on the same panel throughout the descent.
 // Advance the knee before the hem settles. Keep the boot and belt anchored.
 const bulge=22*Math.sin(k*Math.PI),dx=hip[0]-mix(302,287,k);
 function point(x,y,u,v){
  const w=1-ease(390,710,y);
  return [mix(x,u,k)+dx*w+bulge*ease(315,375,x)*(1-ease(515,690,y)),mix(y,v,k)];
 }
 function cloth(color,start,end){
  const a=start.match(/-?[\d.]+/g).map(Number),b=end.match(/-?[\d.]+/g).map(Number),v=[];
  if(a.length!==b.length)throw Error(start);
  for(let i=0;i<a.length;i+=2)v.push(...point(a[i],a[i+1],b[i],b[i+1]));
  let i=0;path(color,start.replace(/-?[\d.]+/g,()=>v[i++].toFixed(3)));
 }
 function star(a,b,u,v,r){
  const [x,y]=point(a,b,u,v);
  path(pale,`M${x} ${y-r}q1 ${r-1} ${.8*r} ${r}q${1-.8*r} 1 ${-.8*r} ${r}q-1 ${1-r} ${-.8*r} ${-r}q${.8*r-1} -1 ${.8*r} ${-r}Z`);
 }
 cloth(deep,'M251 353 L352 348 404 680 199 732 138 698Z','M237 637 L326 644 332 762 256 781 171 770Z');
 // The trailing shin folds under the robe. Keep a continuous outline at the ankle.
 const knee=[248+53*k,564+191*k];
 sleeve(knee,rear,22,10,skin);
 layer(['near_boot'],(_,x,y)=>boot([x,y]));
 cloth(pale,'M352 356 L378 391 433 698 372 758 380 573Z','M311 641 L390 623 419 686 378 722 388 644Z');
 cloth(shade,'M378 395 L433 698 385 667Z','M390 623 L419 686 389 670Z');
 cloth(dark,'M257 347 L352 348 378 420 404 677 292 704 137 698 189 558Z','M232 638 L320 639 379 616 367 733 303 779 168 771 204 701Z');
 cloth(deep,'M193 558 L322 433 294 687 138 698Z','M210 707 L326 651 301 774 169 770Z');
 if(k<.63){
  g.save();g.globalAlpha=1-ease(.24,.63,k);
  sleeve([248+29*k,608+114*k],rear,16,9,skin);g.restore();
 }
 star(226,558,214,723,9);star(290,665,301,753,7);
 // The constellation on the dark hem follows the fabric, behind the bent leg.
 star(376,586,350,700,9);star(376,647,337,728,9);
 g.strokeStyle=pale;g.lineWidth=1.6;g.beginPath();g.ellipse(...point(369,647,330,728),25,13,-.38,0,Math.PI*2);g.stroke();
 cloth(skin,'M315 430 L353 406 Q383 407 365 493 L343 581 334 705 317 705 Q302 613 319 563Z',
  'M285 669 L373 628 Q417 616 394 654 L360 682 351 705 332 705 Q335 674 353 649Z');
 cloth('#e5b6b4','M315 430 L355 405 322 501Z','M285 669 L361 615 330 654Z');
 cloth(dark,'M316 473 L365 473 364 483 316 483Z','M352 650 L389 659 382 668 346 659Z');
 const [x,y]=point(355,478,379,659);
 path(shade,`M${x} ${y-10}l6 10 -6 10 -6 -10Z`);
 layer(['far_boot'],(_,x,y)=>[x+16*k,y]);
 cloth(pale,'M251 355 L338 347 265 487 293 496 191 559 226 608 119 657 197 533Z',
  'M235 639 L320 641 232 705 254 708 179 743 213 751 131 761 185 704Z');
 cloth(shade,'M251 355 L290 351 211 491 188 539Z','M235 639 L261 639 192 711 167 737Z');
 cloth(shade,'M119 657 L225 608 143 680Z','M131 761 L213 751 149 772Z');
 cloth(pale,'M330 343 L371 401 324 495 323 530 260 597 292 625 184 694 211 716 199 761 150 718 224 607 246 511Z',
  'M307 638 L382 624 330 650 346 660 289 706 313 714 226 755 247 759 209 781 160 770 219 730 240 694Z');
 cloth(shade,'M371 401 L324 495 323 530 295 497Z','M382 624 L330 650 346 660 310 659Z');
 cloth(shade,'M323 530 L260 597 292 625Z','M346 660 L289 706 313 714Z');
 cloth(shade,'M292 625 L184 694 211 716Z','M313 714 L226 755 247 759Z');
 cloth(shade,'M211 716 L199 761 185 695Z','M247 759 L209 781 226 755Z');
}
function character(t){
 const p=pose(t),{k,project,hip,lean,A,E,B,F,J}=p;
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.translate(X,Y);
 const fall=ease(.38,1.65,t);
 layer(['tail'],(_,x,y)=>{
  const q=clamp((y-470)/264);
  const tx=x-6-83*Math.sin(q*Math.PI*.8)-38*q;
  const ty=675+112*(1-(1-q)**1.65)+.38*(x-(194-113*Math.sin(q*Math.PI*.76)))*(1-q);
  return [mix(x,tx,fall),mix(y+230*(k-fall),ty,fall)];
 });
 const under=[[257,212],[308,211],[269,358],[219,403],[192,411],[225,314]].map(([x,y])=>project('hair',x,y));
 path('#b29fbd','M'+under.join(' L')+'Z');
 layer(['hair'],project);
 lower(p);
 g.save();g.translate(...hip);g.rotate(lean*Math.PI/180);
 path('#392e43','M-40 -98 L27 -104 37 -7 -13 12 -45 -1Z');g.restore();
 sleeve(F,J,15,13,'#392e43');sleeve(J,p.D,14,12,'#443247');
 // Clip away the traced sleeve edge that used to sit beneath the front lock.
 g.save();g.beginPath();
 for(const v of [[252,226],[300,154],[380,154],[380,384],[269,384],[264,344],[295,302],[283,264]])g.lineTo(...p.torso(v));
 g.closePath();g.clip();layer(['bodice'],project);g.restore();
 function cuff(e,b){
  g.save();g.translate(...b);g.rotate(Math.atan2(b[1]-e[1],b[0]-e[0])-Math.PI/2);
  path('#f9e9de','M-17 -27 Q0 -31 17 -27 L22 10 Q0 3 -22 10Z');
  path('#c6b0c5','M-22 10 Q0 2 22 10 Q0 18 -22 10Z');g.restore();
 }
 cuff(J,p.D);layer(['far_hand','cape'],project);
 sleeve(A,E,17,14,'#382d41');oval('#392d41',...E,14,14);sleeve(E,B,14,13,'#443247');
 cuff(E,B);
 // Open the same fingers continuously as the palm approaches the floor.
 const brace=ease(1.14,1.55,t);
 const fingers=[[-9,0],[9,0],[7,20],[5,31],[2,30],[1,21],[-1,31],[5,57],[2,60],[-6,50],[-1,57],[-5,56],[-14,41],[-13,23]];
 const spread=[[-10,0],[10,0],[17,15],[43,25],[44,28],[22,26],[30,30],[39,33],[36,35],[13,31],[23,36],[17,37],[-4,30],[-10,23]];
 g.save();g.translate(...B);g.rotate(-.24*Math.sin(Math.PI*brace));
 path('#ffdbcc','M'+fingers.map((v,i)=>pt(v,spread[i],brace)).join(' L')+'Z');
 path('#e8b9b6','M-9 0L9 0 8 6 -10 9Z');g.restore();
 layer(['head','lids','lock'],project);
 return p;
}
export {character,pose,canvas,g,C,orb,W,H,X,Y,tmp,clamp,mix,ease};
if(process.argv.includes('--study'))for(const t of [0,.5,.8,1,1.25,1.52,2,3.12]){
 const p=character(t);
 if(t<2.6)g.drawImage(orb(8+t,8,2),p.anchor[0]-84,p.anchor[1]-163,168,168);
 g.globalCompositeOperation='destination-over';oval('#222b32',280,784,165,10);
 g.fillStyle='#343d42';g.fillRect(-X,-Y,W,H);g.globalCompositeOperation='source-over';
 fs.writeFileSync(tmp+'pose'+t+'.png',canvas.toBuffer('image/png'));
}
