// Author in half-resolution Spine coordinates. The gripping hand, nib and
// ink all follow the same point on the paper, including when the palm sways.
import {createRequire} from 'node:module';
import fs from 'node:fs';
import * as S from '../../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from '../../rig/raster.mjs';
import {orb} from '../orrery-orb.mjs';
import {brush,ramp} from '../shared/guard-paint.mjs';
const {createCanvas:C,Path2D}=createRequire(import.meta.url)('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const {cos,sin,PI,atan2,hypot}=Math,deg=180/PI;
const mix=(a,b,v)=>a+(b-a)*v;
function ease(t,a,b){const u=ramp(t,a,b);return u*u*(3-2*u)}
const phase=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
const arch=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
const dark='#422f50',gold='#ecac63',pale='#ffe4a5',skin='#ffdbd1',shadow='#e7a8a0';
const marks=[
 [.48,.737,[[0,0],[10,-10],[4,2],[12,-2],[17,-8],[14,0],[20,-3],[24,-7],[23,0],[32,-5]]],
 [.81,1.015,[[15,11],[5,15],[13,7],[27,9],[35,6],[26,14],[43,10]]],
 [1.085,1.268,[[18,21],[37,17],[52,18],[43,22],[56,16]]]
];
function penAt(points,u){
 const j=u*(points.length-1),i=Math.min(Math.floor(j),points.length-2),a=j-i;
 return points[i].map((v,k)=>mix(v,points[i+1][k],a))
}
export function nib(t){
 let prev=.34,p=[-6,-19];
 for(const [a,b,path] of marks){
  if(t<a){
   const u=ease(t,prev,a);
   return [mix(p[0],path[0][0],u),mix(p[1],path[0][1],u)-8*sin(PI*u)]
  }
  if(t<=b)return penAt(path,(t-a)/(b-a));
  p=path.at(-1);prev=b
 }
 const u=ease(t,prev,1.435);
 return [p[0]-24*u,p[1]-31*u]
}
function path(g,d,color,stroke=null,w=1){
 const p=new Path2D(d);
 g.fillStyle=color;g.fill(p);
 if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}
}
export function paper(g,t,u){
 const {glow,point}=brush(g);
 g.save();g.globalAlpha=u;
 const flip=ease(t,.135,.39),fly=ease(t,1.43,1.78);
 g.translate(23+32*(1-flip)+65*fly,12-5*(1-flip)-92*fly);
 g.rotate(-.12-.22*(1-flip)-.48*fly);g.scale(.24+.76*flip-.63*fly,.71+.29*flip-.61*fly);g.translate(-23,-12);
 glow(33,6,151,71,'#ffc670',.23);
 path(g,'M-48 -17 Q24 -9 135 -46 L92 33 Q15 52 -72 31 Z','#b898c0',dark,2.3);
 path(g,'M-55 -20 Q37 -8 134 -46 Q117 -5 90 25 Q9 48 -73 28 Q-51 6 -55 -20Z','#fff0d3',dark,2);
 path(g,'M-69 26 Q-47 4 -55 -19 L-37 -16 Q-31 -1 -46 12Z','#edc4b8');
 path(g,'M90 25 Q116 -7 134 -46 Q126 -12 99 31 L71 35Z','#d7adbb');
 path(g,'M89 23 L116 1 L99 29Z','#ffe8ca');
 // The supporting fingertips curl around the lower edge.
 g.save();g.globalAlpha*=phase(t,.155,.23,1.385,1.49);
 path(g,'M15 42 Q25 51 43 47 L54 39 Q56 35 51 34 L39 37 L46 33 Q48 28 41 30 L28 34 Q16 37 15 42Z',shadow,'#b57978',1);
 path(g,'M17 42 Q24 37 42 31 Q48 31 43 34 L33 39 L50 35 Q57 35 51 40 L42 43 L31 43 L23 46Z',skin);
 g.restore();
 g.strokeStyle='#b78c94';g.lineWidth=1.3;g.stroke(new Path2D('M-44 -13 Q42 -5 123 -38 M-56 25 Q21 41 86 20 L113 -18'));
 for(const [x,y] of [[-33,-4],[77,-16],[95,-21],[85,-6],[62,-8]])point(x,y,4,0,1);
 g.strokeStyle='#945785';g.lineWidth=1.4;g.stroke(new Path2D('M62 -8 L77 -16 L85 -6 L95 -21'));
 g.strokeStyle='#573765';g.lineWidth=2.7;g.lineCap='round';g.lineJoin='round';
 for(const [a,b,pts] of marks){
  if(t<a)continue;
  const v=ramp(t,a,b);
  g.beginPath();for(let i=0;i<=v*(pts.length-1);i++)g.lineTo(...pts[i]);
  g.lineTo(...penAt(pts,v));g.stroke()
 }
 point(54,16,12,0,arch(t,1.31,.065));g.restore()
}
export function grip(g,t,v,pen,angle){
 const {glow,point}=brush(g);
 g.save();g.globalAlpha=v;
 path(g,'M-8 -9 Q6 -6 20 -17 Q32 -23 44 -13 L52 -1 Q52 6 46 6 Q45 14 38 12 Q36 17 30 15 L16 9 L-8 9Z',shadow);
 path(g,'M-7 -9 Q7 -7 21 -17 Q31 -22 40 -14 L45 -5 L38 6 Q30 12 21 8 L7 5 L-6 8Z',skin);
 path(g,'M22 5 Q35 2 40 -6 L49 -1 Q49 8 43 5 Q40 12 35 10 L29 11Z','#f6bfb4');
 g.save();g.globalAlpha*=pen;
 g.translate(59,23);
 path(g,'M0 0 L-14 -10 L-19 -25 L-14 -27 L-4 -16Z',dark,dark,2);
 path(g,'M0 0 L-14 -10 L-12 -18 L-4 -16Z',gold);
 path(g,'M0 0 L-12 -18 L-4 -16Z',pale);
 g.save();g.translate(-17,-27);g.rotate(angle);g.scale(.78,.34+.44*pen);
 g.translate(6,18);
 path(g,'M0 0 L-10 -16 L-8 -24 L-50 -111 L-44 -114 L-1 -25 L4 -16Z',dark,dark,1.8);
 path(g,'M-5 -25 L-11 -37 L-4 -40 L1 -27Z',gold);
 path(g,'M-21 -64 C-41 -66 -55 -73 -64 -85 L-52 -83 Q-76 -94 -82 -132 Q-63 -119 -46 -118 L-51 -113 L-41 -114 Q-17 -100 -21 -64Z','#a892dc',dark,2.3);
 path(g,'M-23 -68 Q-30 -88 -57 -105 L-51 -103 Q-75 -118 -82 -132 Q-63 -119 -46 -118 L-51 -113 L-41 -114 Q-22 -102 -26 -88 L-31 -91 Q-21 -81 -23 -68Z','#fff5de');
 path(g,'M-14 -46 Q-24 -81 -72 -119 Q-39 -85 -14 -46Z',pale);
 path(g,'M-29 -62 L-32 -70 L-18 -73 L-15 -65Z',gold,dark,1);
 point(-23,-68,8,0,.95);
 g.restore();
 glow(0,0,17,16,'#ffbd55',.72);point(0,0,5,0,.95);
 g.restore();
 path(g,'M14 -11 Q25 -22 34 -19 L49 -11 Q55 -7 49 -3 L34 -8 L25 -3 M20 3 Q34 3 42 -9 Q47 -11 49 -7 Q47 2 37 6 Q30 10 20 6Z',shadow);
 path(g,'M12 -11 Q25 -23 34 -19 L48 -12 Q55 -7 49 -5 L33 -11 L26 -4 M19 1 Q32 2 43 -9 Q48 -10 49 -7 Q44 1 35 5 L21 5Z',skin);
 path(g,'M21 -13 L32 -18 L42 -14 L31 -15Z','#ffede0');
 g.restore()
}
async function lord081(){
 const base='assets/vfx/cosmic/v002/source/lord-081/regent-study';
 const atlas=new S.TextureAtlas(fs.readFileSync(base+'.atlas','utf8'));
 const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(JSON.parse(fs.readFileSync(base+'.spine-json')));
 const sk=new S.Skeleton(data);
 return {base,sk,texture:createRequire(import.meta.url)('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas').loadImage,idle:data.findAnimation('idle_loop'),bone:n=>sk.findBone(n)};
}
export async function writer(){
 const {base,sk,texture,idle,bone}=await lord081();
 const {raster}=await renderer(base,sk,C,texture,.5,true,[1472,1632,688,1572]);
 const order=sk.drawOrder,front=order.filter(s=>/^near_(sleeve|cuff|hand)$/.test(s.data.name));
 const body=order.filter(s=>!front.includes(s));
 const pose=C(736,816),g=pose.getContext('2d');
 const pos=n=>[344+bone(n).worldX/2,786-bone(n).worldY/2];
 return function sample(t,debug=false){
  const now=t+8.2;
  const read=phase(t,.065,.41,1.405,1.79),arm=phase(t,.07,.415,1.38,1.78);
  const turn=phase(t,.209,.247,1.604,1.646),pen=phase(t,.272,.414,1.404,1.575);
  const fetch=phase(t,-.026,.134,.149,.395);
  const sway=sin(14*t)*read,down=read*(1+.035*sin(19*t));
  sk.setToSetupPose();idle.apply(sk,-1,now,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
  for(const [n,a] of Object.entries({spine:-2*read,chest:-3*read,neck:-4*down,head:-15*down,lock:15*read,hair1:9*read,hair2:8*read,cape:2*read,
    far_upper:6*read-12*fetch,far_elbow:-18*read-42*fetch,far_hand:10*read+53*fetch}))bone(n).rotation+=a;
  if(read>.05)sk.setAttachment('lids',t>.22&&t<.294?'half':null);
  sk.updateWorldTransform(S.Physics.update);
  const [fx,fy]=pos('far_hand');
  const anchor=pos('orb_anchor');
  const pageX=fx-24,pageY=fy-11+1.5*sway;
  const [nx,ny]=nib(t),x=pageX+nx*cos(-.12)-ny*sin(-.12),y=pageY+nx*sin(-.12)+ny*cos(-.12);
  const [sx,sy]=pos('near_upper'),[ex,ey]=pos('near_elbow'),[wx,wy]=pos('near_hand');
  const l=hypot(ex-sx,ey-sy),r=hypot(wx-ex,wy-ey);
  const dx=x-59-sx,dy=y-23-sy;
  const bend=Math.acos(Math.max(-1,Math.min(1,(dx*dx+dy*dy-l*l-r*r)/(2*l*r))));
  const upper=atan2(dy,dx)+atan2(r*sin(bend),l+r*cos(bend));
  const a=atan2(ey-sy,ex-sx),b=atan2(wy-ey,wx-ex);
  bone('near_upper').rotation+=(a-upper)*deg*arm-9*sin(arm*PI);
  bone('near_elbow').rotation+=(b-a+bend)*deg*arm;
  sk.findSlot('near_hand').color.a=1-turn;
  sk.updateWorldTransform(S.Physics.update);
  const wrist=pos('near_hand'),elbow=pos('near_elbow');
  if(debug)console.log(t,wrist,elbow,'target',x,y,'palm',fx,fy);
  if(t>=.48&&t<=1.268&&hypot(x-wrist[0]-59,y-wrist[1]-23)>.01)throw Error('Nib missed paper at '+t);
  const page=phase(t,.1,.19,1.53,1.765);
  g.clearRect(0,0,736,816);
  sk.drawOrder=page?body:order;g.drawImage(raster(),0,0);
  if(page){
   g.save();g.translate(pageX,pageY);paper(g,t,page);g.restore();
   sk.drawOrder=front;g.drawImage(raster(),0,0);sk.drawOrder=order
  }
  g.save();g.translate(...wrist);
  g.rotate((atan2(wrist[1]-elbow[1],wrist[0]-elbow[0])-.15)*(1-arm));
  grip(g,t,turn,pen,.67+.092*sin(27*t)+.23*arch(t,.402,.075));g.restore();
  const ox=anchor[0]+73*read+34*fetch,oy=anchor[1]-79-49*read-61*fetch+3*sin(now*PI/2);
  const sphereTime=8+Math.floor(now*20+1e-6)/20;
  g.drawImage(orb(sphereTime,8,2),ox-84,oy-84,168,168);
  return pose
 }
}
