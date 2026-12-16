// From the repository root: node tools/execution/astra/fl2va-v008.mjs [fresh-directory]
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {orb} from '../../vfx/orrery-orb.mjs';
import {canvas,drawEntry} from './fl2va-v006.mjs';
import {encode,light,spark} from './fl2va-closeup.mjs';
const {createCanvas}=createRequire(import.meta.url)('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const W=1280,H=720,g=canvas.getContext('2d'),stage=createCanvas(W,H),s=stage.getContext('2d');
const touch=102,fullSpeed=109,cx=654,cy=338;
const {PI,sin,cos,exp}=Math,tau=PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
function ease(t,a,b){const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
function rand(i){const q=sin(i*62.43+.79)*6834.21;return q-Math.floor(q)}
function flare(x,y,w,h,round,color){
 g.fillStyle=color;
 g.beginPath();g.moveTo(x+w,y);
 const a=w*round*.48,b=h*round*.48;
 for(const [u,v] of [[1,1],[-1,1],[-1,-1],[1,-1]]){
   if(u===v){
     g.bezierCurveTo(x+u*4*a,y+v*.14*b,x+u*1.68*a,y+v*.24*b,x+u*a,y+v*b);
     g.bezierCurveTo(x+u*.32*a,y+v*1.76*b,x+u*.17*a,y+v*4*b,x,y+v*h);
   }else{
     g.bezierCurveTo(x+u*.17*a,y+v*4*b,x+u*.32*a,y+v*1.76*b,x+u*a,y+v*b);
     g.bezierCurveTo(x+u*1.68*a,y+v*.24*b,x+u*4*a,y+v*.14*b,x+u*w,y);
   }
 }
 g.closePath();g.fill();
}
// Integral of the ramp from idle to peak speed. Sample the moving metal
// within each exposure, before applying the original finger occlusion.
function phase(t,peak=18){
 const u=Math.min(1,Math.max(0,t/7));
 const travel=t>=7?t-3.5:7*u*u*u*(1-.5*u);
 return 8+(101+t+(peak-1)*travel)/24;
}
function spin(t,duration,peak,reach){
 const radius=u=>mix(1,reach,ease(u,0,duration-1));
 const draw=(ctx,x,y,r)=>{
   const speed=ease(t,0,7);
   const paint=(dt,alpha)=>{
     const u=t+dt;
     const disc=orb(phase(u,peak),8,2,0,null,ease(u,0,10),radius(u));
     const d=r*disc.width/100;
     ctx.globalAlpha=alpha;ctx.drawImage(disc,x-d/2,y-d/2,d,d);
   };
   ctx.save();
   const shutter=.17*(18/peak);
   for(let j=4;j>=1;j--)paint(-shutter*j,speed*(.22-.036*j));
   paint(0,1);
   ctx.restore();
 };
 draw.extent=1.25*radius(t);
 return draw;
}
function charge(f,extra){
 // Let the framing settle more gradually, but keep the final push at full speed.
 const t=f-touch,p=ease(t,1,15+extra),rush=ease(t-extra,9,16),snap=ease(t-extra,12,16);
 const scale=1+.17*p+.72*rush*rush;
 const x=mix(784,cx,ease(t,3,15+extra)),y=mix(320,cy,ease(t,3,15+extra));
 // Align the core in screen space. The camera and palm move as one.
 s.drawImage(canvas,0,0);
 g.save();g.translate(x,y);g.scale(scale,scale);g.drawImage(stage,-784,-320);g.restore();
 g.save();g.translate(x,y);g.scale(scale,scale);
 for(let j=0;j<50;j++){
   const a=rand(j)*tau+phase(t)*(.7+rand(j+24)*.39)*(j%2?1:-1);
   const u=(rand(7*j)+t*.039)%1,r=134+(1-u)**2*310;
   g.globalAlpha=sin(u*PI)*p*(.44+.55*rand(j*8));
   const px=r*cos(a),py=r*sin(a)*.8;
   if(j%7===0)light(g,px,py,35,1,.67);
   spark(g,px,py,1.8+4*rand(j*5),a*.12);
 }
 g.restore();
 light(g,x,y,300*scale,.76,.37*p,'#ffbe55');
 light(g,x,y,152*scale,1,.46*p);
 light(g,x,y,570*scale,.012,.67*rush);
 if(snap){
   light(g,x,y,410,.54,snap*.65);
   flare(x,y,57+745*snap*snap,62+412*snap*snap,.164,'#ffda86');
   flare(x,y,48+685*snap*snap,54+380*snap*snap,.168,'#fffdf1');
 }
}

// Rebuild the v003 negative-space plate as animated facets. Each shard
// has a tapered tip, a chipped far end, and a raised ridge. Lengths in px.
const layout=[
 [268,205,224,86,.04],[245,311,243,78,-.11],
 [255,133,235,104,-.03],[222,34,128,79,.15],
 [222,217,44,20,.3],[254,297,39,18,-.05],
 [210,332,36,17,.16],[368,326,53,18,-.06],
 [124,219,25,11,.16],[331,142,40,19,-.03],
 [188,156,31,16,.12],[275,115,36,17,-.18],
 [154,127,24,11,.16],[270,22,33,15,.39],
 [169,298,19,10,.1],[277,44,34,17,.19]
];
function polygon(points,color){
 g.beginPath();for(const p of points)g.lineTo(p[0],p[1]);g.closePath();
 g.fillStyle=color;g.fill();
}
function shard(index,time){
 const [distance,degrees,len,breadth,twist]=layout[index];
 const a=degrees*PI/180,main=index<4;
 const t=Math.max(0,time-2);
 const spread=1-exp(-t*.19);
 const rad=distance*(.95+.22*spread)+t*t*(main ? .17:.74);
 const yaw=twist+(rand(index+3)-.52)*t*.046;
 const roll=(rand(index+8)-.44)*(.34+.09*t);
 const k=(.91+.13*spread)*(1+rand(index)*.0017*t*t);
 const rx=len*k,ry=breadth*k;
 g.save();g.translate(cx+rad*cos(a),cy+rad*sin(a));g.rotate(a+yaw);
 function P(x,y,z){
   const depth=(z*cos(roll)+y*sin(roll))*ry;
   const q=1150/(1150-depth);
   return [x*rx*q,(y*cos(roll)-z*sin(roll))*ry*q];
 }
 const tip=P(-.54,0,0),ridge=P(.08,-.07,.54),tail=P(.53,.13,.17);
 const top=P(-.07,-.47,-.07),chip=P(.27,-.35,.05);
 const shoulder=P(.23,.53,-.12),base=P(-.19,.28,.11);
 const side=P(.22,.22,.38);
 polygon([tip,top,chip,tail,shoulder,base],'#513277');
 polygon([tip,top,ridge],index%2?'#70468f':'#604084');
 polygon([top,chip,tail,ridge],index%2?'#b086c4':'#895da6');
 polygon([chip,tail,ridge],'#976cb5');
 polygon([tip,ridge,side,base],index%2?'#543581':'#704997');
 polygon([ridge,tail,side],'#75519b');
 polygon([side,tail,shoulder],index%2?'#58317c':'#4a3075');
 polygon([base,side,shoulder],'#442969');
 g.restore();
}
function impact(t){
 const q=Math.max(0,t-2),open=1-exp(-q*.19),release=ease(t,10,20);
 g.fillStyle='#fffaf5';g.fillRect(0,0,W,H);
 // Three frames of impact hold, then a single broken gold orbit turns
 // through the receding silhouette. No second flash.
 g.save();g.translate(cx,cy);g.rotate(.22+.28*open);
 g.beginPath();g.ellipse(0,0,555+96*open,101+22*open,0,0,tau);
 g.lineWidth=2.4;g.strokeStyle='#da9a55';g.setLineDash([220,8,64,11,27,13,119,7]);
 g.lineDashOffset=-q*26;g.stroke();g.restore();
 const ink=g.createRadialGradient(cx,cy,12,cx,cy,480);
 ink.addColorStop(0,'#664793');ink.addColorStop(.34,'#37215f');ink.addColorStop(1,'#4e347d');
 const weight=.112+.025*exp(-q*.38)-.016*release;
 const decay=1-.14*open-.22*release;
 flare(cx,cy,968*decay,735*decay,weight,ink);
 for(let i=0;i<layout.length;i++)shard(i,t);
 // The central glint stays pinned while the fragments separate.
 const r=1.04-.50*open-.17*release;
 light(g,cx,cy,164*r,1,.83,'#ff995c');
 light(g,cx,cy,419*r,.018,.78);
 g.save();g.translate(cx,cy);g.rotate(PI*.5);
 light(g,0,0,322*r,.014,.78);g.restore();
 flare(cx,cy,165*r,137*r,.224,'#ffc069');
 flare(cx,cy,132*r,103*r,.23,'#fffef6');
}
export function makeApproach(extra=0,{peak=18,reach=1}={}){
 const hit=118+extra;
 function draw(f){
   // Only retime the settled hand plate. Rings and dust use the output clock.
   const hand=f<=fullSpeed?f:fullSpeed+Math.round((f-fullSpeed)*8/(8+extra));
   const t=f-touch;
   drawEntry(hand,t>0?spin(t,hit-touch,peak,reach):undefined);
   if(t>0)charge(f,extra);
 }
 return {hit,draw};
}
export async function renderStrike(out,extra=0,options){
 fs.mkdirSync(out,{recursive:true});
 const {hit,draw}=makeApproach(extra,options),count=hit+18;
 const render=f=>f>=hit?impact(f-hit):draw(f);
 await encode(out+'/joined.mp4',canvas,count,render);
 await encode(out+'/strike.mp4',canvas,count-88,f=>render(f+88));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 await renderStrike(process.argv[2]??'assets/execution/astra/v015/entry/v008');
}
