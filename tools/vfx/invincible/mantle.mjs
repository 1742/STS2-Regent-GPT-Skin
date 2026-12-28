// Five joint chains per side, driven in v032 shoulder coordinates. The elbow
// retracts first, then the hooked wrist and each of the four wing fingers.
import {createRequire} from 'node:module';
import {wing} from '../../rig/wings-v032.mjs';
import {brush,ramp,R} from '../shared/guard-paint.mjs';
const req=createRequire(import.meta.url);
const {createCanvas}=req('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const voidScene=req('../shared/wings.js');
const mix=(a,b,f)=>a+(b-a)*f,blend=(a,b,f)=>a.map((x,i)=>mix(x,b[i],f));
const offset=([x,y],u,v)=>[x+u,y+v];
const ease=(u,a,b)=>{const f=ramp(u,a,b);return f*f*(3-2*f)};
const bell=(t,w)=>Math.exp(-((t/w)**2));
const phase=(u,a,b,c,d)=>ease(u,a,b)*(1-ease(u,c,d));
export function joints(t,side){
 const z=t-(side>0?.016:0);
 const stretch=phase(z,-.008,.188,.706,1.012);
 const reach=phase(z,.036,.227,.741,.986);
 const pull=phase(z,.182,.428,.555,.779);
 const fold=phase(z,.21,.471,.578,.796);
 const bow=bell(z-.32,.096)+.68*bell(z-.708,.076);
 const back=bell(z-.773,.079);
 const elbow=blend(blend([42,40],[152,-86],stretch),[71,-136],pull);
 const wrist=offset(blend(blend([76,-64],[302,-231],stretch),[76,-236],fold),
   38*bell(z-.219,.071)+23*back,-93*bow-24*bell(z-.174,.063)+9*bell(z-.495,.055));
 const tip=offset(wrist,34-120*fold-18*bow,-56+26*fold-5*back);
 const base=blend([12,90],[5,136],fold);
 const ends=[],bend=[];
 for(let i=0;i<4;i++){
  const start=phase(z-i*.011,.034,.234,.714,.982);
  const shut=phase(z-i*.012,.262,.498,.620,.829);
  const hinge=phase(z-i*.008,.234,.479,.591,.817);
  const swing=bell(z-.357-i*.009,.081)+.75*bell(z-.718-i*.007,.071);
  const spread=[[564,5],[454,106],[321,172],[174,205]][i];
  const curl=[[224,302],[109,373],[-39,341],[-165,side<0?181:238]][i];
  const p=blend(blend([120-i*16,126+i*16],spread,start),curl,shut);
  ends.push(offset(p,37*swing,55*swing-32*bell(z-.216-i*.01,.073)+14*bell(z-.536-i*.013,.05)));
  const a=blend(offset(wrist,32-i*12,61+i*8),[[466,-170],[410,-85],[322,-42],[220,-8]][i],start);
  const b=[[275,-79],[216,-19],[154,16],[103,34]][i];
  bend.push(offset(blend(a,b,hinge),56*swing,-43*bow))
 }
 // As the fingers turn in, let the fabric billow behind them, then settle.
 // Leave the wrist, knuckles and upper spars angular throughout.
 const cup=phase(z,.316,.498,.635,.81);
 const pressure=cup*(1+.36*bell(z-.449,.054));
 const outer=blend(offset(bend[0],49*reach,56),
   offset(blend(bend[0],ends[0],.45),99+34*(pressure-cup),-26),cup);
 const edge=i=>{
  const a=ends[i],b=ends[i+1]??base,dx=b[0]-a[0],dy=b[1]-a[1];
  const open=offset(blend(a,b,.5),-9*reach-43*fold,-(103-i*9)*reach-12+22*fold);
  const depth=Math.min(.54,96/(Math.hypot(dx,dy)||1));
  return blend(open,offset(blend(a,b,.5),-dy*depth,dx*depth),cup)
 };
 return {elbow,wrist,tip,bend,ends,base,edge,fold,reach,outer,pressure}
}
const layer=createCanvas(1344,928),g=layer.getContext('2d'),over=createCanvas(1344,928),p=over.getContext('2d');
// Project the folded panels in front of the body, far wing first. Their
// outer edge is the exact same quadratic as the back of the v032 wing.
function project(side,shape,material){
 const near=side<0,x=672+(near?-30:3),y=426+(near?12:14);
 const close=phase(clock-(near?.012:0),.298,.495,.634,.816);
 if(close===0)return;
 const a=shape.bend[0],{ends,outer,pressure}=shape,b=ends[3];
 const c1=offset(blend(a,b,.28),41*pressure,82*pressure);
 const c2=offset(blend(a,b,.68),25*pressure,-116*pressure);
 function lip(){
  p.beginPath();p.moveTo(...a);p.bezierCurveTo(...c1,...c2,...b)
 }
 function panel(){
  lip();
  for(let i=2;i>=0;i--)p.quadraticCurveTo(...shape.edge(i),...ends[i]);
  p.quadraticCurveTo(...outer,...a);p.closePath()
 }
 p.save();p.translate(x,y);p.scale(near?-1:.91,near?1:.94);
 p.globalAlpha=ease(close,0,.55);
 p.save();panel();p.clip();
 // Carry K's nebula onto the inside face instead of fading a copy of the back.
 material.web(p,{wrist:offset(a,-160,18),ends,star(c,x,y,r){
  c.beginPath();for(let i=0;i<8;i++){
   const d=i%2?.24*r:r;c.lineTo(x+Math.cos(i*Math.PI/4)*.72*d,y+Math.sin(i*Math.PI/4)*d)
  }c.closePath();c.fill()
 }});
 for(let i=0;i<3;i++){
  const end=ends[i],ridge=i===0?outer:offset(blend(a,end,.55),-19*pressure,-13*pressure);
  p.beginPath();p.moveTo(...a);p.quadraticCurveTo(...ridge,...end);
  p.quadraticCurveTo(...offset(ridge,-41,-15),...a);
  p.fillStyle='#bca6f338';p.fill();
  p.beginPath();p.moveTo(...a);p.quadraticCurveTo(...ridge,...end);
  p.lineWidth=i===0?6:4;p.strokeStyle='#d1b5eda8';p.stroke()
 }
 p.restore();
 panel();p.lineWidth=2.4;p.strokeStyle='#dcbdec';p.stroke();
 lip();p.lineJoin='round';p.strokeStyle='#392947';p.lineWidth=11;p.stroke();
 p.strokeStyle='#c8acdf';p.lineWidth=7;p.stroke();
 p.strokeStyle='#fff4de';p.lineWidth=2.4;p.stroke();
 p.restore()
}
export function energy(t){
 return {flash:bell(t-.492,.075),life:phase(t,.001,.108,.773,1.021)}
}
// Join the fully extended open0/open1 pose in tools/game/void.mjs to the
// selected guard. Interpolate the wrist and all four fingers before painting
// one membrane. The live renderer owns the charge lights on either side.
export function voidBridge(c,i){
 const entering=i<13;
 const u=entering?ease(i,7,13):1-ease(i,45,53);
 const scale=mix(.41/1.5,.312,u);
 const time=(entering?mix(11,13,u):mix(48,45,u))/60;
 const t=i/60;
 const paint=voidScene(null,createCanvas,wing,null,null,{wingsOnly:true,paintWing(side,material){
  const near=side<0,breath=Math.sin(side*.16)*.48;
  const rest=wing.rim(near,1,breath),guard=joints(time,side);
  const wrist=[281,-246+breath*13+(near?0:-9)];
  const openBend=[[466,-170],[410,-85],[322,-42],[220,-8]].map(p=>offset(p,0,breath*16));
  const pose={
   elbow:blend([138,-74],guard.elbow,u),wrist:blend(wrist,guard.wrist,u),
   tip:blend(offset(wrist,35,-59),guard.tip,u),base:blend(rest.base,guard.base,u),
   ends:rest.ends.map((p,j)=>blend(p,guard.ends[j],u)),
   bend:openBend.map((p,j)=>blend(p,guard.bend[j],u)),
   edge:j=>blend(rest.edge(j),guard.edge(j),u),
   outer:blend(offset(openBend[0],49,56),guard.outer,u)
  };
  g.clearRect(0,0,1344,928);
  wing(g,672,426,side,1,mix(1,guard.reach,u),0,1,1,
   {web:material.web,lights(){}},pose);
  // Match the feathered tips on the Void Form sheet.
  g.save();g.translate(672,426);g.scale(near?-1:.91,1);
  g.globalCompositeOperation='destination-in';
  const fade=g.createLinearGradient(440,0,572,0);
  fade.addColorStop(0,'#fff');fade.addColorStop(1,'rgba(255,255,255,'+mix(.07,1,u)+')');
  g.fillStyle=fade;g.fillRect(-800,-500,1700,1100);g.restore();
  c.save();c.scale(scale,scale);
  c.drawImage(layer,(near?-30:3)-672,(near?12:14)-426);c.restore()
 }});
 const {glow}=brush(c);
 glow(0,135,126,17,'#c898ff',.52*u);
 glow(0,-9,137,148,'#ab8bff',.46*u);
 paint(t*u,1,2,1);
}
function render(t){
 clock=t;
 const {life}=energy(t);
 g.clearRect(0,0,1344,928);p.clearRect(0,0,1344,928);
 if(life>0)sky(t,1,2,1);
 return life
}
// Use the same sky.web shader drawing as K. Do not draw sky.lights, the charge readout.
let clock=0;
const sky=voidScene(null,createCanvas,wing,null,null,{wingsOnly:true,paintWing(side,material){
 const shape=joints(clock,side);
 const {flash}=energy(clock);
 const web={web(c,j){material.web(c,j)},lights(c,{wrist,tip}){
  if(!flash)return;
  c.save();c.globalAlpha*=flash*.84;
  c.beginPath();c.moveTo(...wrist);c.lineTo(...tip);c.strokeStyle='#fff0cd';c.lineWidth=4;c.stroke();c.restore()
 }};
 wing(g,672+(side<0?-30:3),426+(side<0?12:14),side,1,shape.reach,0,1,1,web,shape);
 project(side,shape,material);
}});
export function frame(t){
 const life=render(t),{flash}=energy(t),fold=phase(t,.271,.493,.615,.831);

 return function draw(c,front){
  if(!life)return;
  const {glow,point}=brush(c);
  if(!front){
   glow(0,135,126,17,'#c898ff',.52*life);
   glow(0,-9,137,148,'#ab8bff',.46*life)
  }
  if(!front||fold){
   c.save();c.scale(.312,.312);c.globalAlpha=life*(front?ease(fold,0,.42):1);
   c.drawImage(front?over:layer,-672,-426);c.restore()
  }
  if(!front)return;
  if(flash>.01){
   glow(-4,-77,61,26,'#ffda89',.55*flash);
   point(-4,-79,11*flash,Math.PI/2,flash);
   glow(-4,97,42,27,'#ffdb8b',flash*.36)
  }
  for(let i=0;i<32;i++){
   const u=ramp(t,.246+R(i+3)*.34,.832+R(i+6)*.22),a=Math.sin(u*Math.PI);
   if(a<.01)continue;
   const x=(i%2?1:-1)*(43+R(i+17)*81+u*19),y=16+R(i+12)*83+18*u*u-54*fold;
   if(i%7===1)point(x,y,a*4,Math.PI/2,a);
   else {c.save();c.globalAlpha*=a;c.fillStyle=i%3?'#ead3ff':'#ffe6a6';c.fillRect(x,y,1.38,1.38);c.restore()}
  }
 }
}
