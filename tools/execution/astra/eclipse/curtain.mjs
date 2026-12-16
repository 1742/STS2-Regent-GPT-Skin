// The sky is pinned to the moving finger. All tracking points use the 1280 x 720 plate.
import {C,W,H,ease,mix,bell,light,disk,spark,fourPoints,wash,take,lens,root,fresh,encode,path,rand} from './cine.mjs';
import {keyed,day,night} from './matte.mjs';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';
const gold='#ffca79',white='#fffae3';
const lead=[[0,973,35],[2,973,35],[4,974,38],[6,981,36],[8,986,38],[10,997,46],
 [12,1015,63],[14,1021,83],[16,1025,90],[18,1025,96],[20,1027,99],[22,1028,101],[24,1028,101],
 [26,1029,126],[28,1027,171],[30,1015,263],[32,958,375],[34,804,503],[36,662,562],[38,601,584],
 [40,564,592],[42,545,598],[44,526,598],[48,519,598],[54,509,599]];
const stage=C(W,H),q=stage.getContext('2d');
const keyTime=t=>t>0?t-t%2:0;
export function leadPoint(t){
 const [x,y]=path(lead,keyTime(t));
 // The hook lies a few pixels behind the nail, on the underside of the distal joint.
 return [x-8,y+5];
}
function fire(g,x,y,h,r=0){
 if(h<.1)return;
 g.save();g.translate(x,y);g.rotate(r);
 light(g,0,0,h*3.7,1,.72,gold);light(g,0,0,h*6,.074,.52,gold);
 g.scale(.84,1);spark(g,0,0,h);g.restore()
}
function helios(g,f){
 const t=ease(f,5,16);
 const x=918+42*t,y=104-27*t,r=46-6*t;
 if(f>=34)return;
 g.save();
 light(g,x,y,r*3.8,1,.68,gold);light(g,x,y,r*2.3,1,.51,'#ffefae');
 disk(g,x,y,r+2.8,white);disk(g,x,y,r+1.5,gold);
 disk(g,x-1,y-.6,r,'#170f32');
 light(g,x-.72*r,y-.6*r,r*1.65,1,.22,'#8256da');
 g.restore();
}
function sky(g,f,x,y,push){
 const e=ease(f,12,34),snap=ease(f,25,41), wind=ease(f,0,39);
 const fall=ease(f,30,44);
 g.drawImage(day,-65-140*wind,-90-18*wind,1510,851);
 wash(g,'#25205d',.26+.1*e);
 // The pulled edge passes in front of the eclipse. Keep the disc opaque until
 // the night sky takes its place, otherwise the black moon fades into a grey ball.
 helios(g,f);
 // The night sky has a single hanging edge. The arm passes in front.
 const gather=ease(f,6,push?16:18);
 const pullY=y-174*(1-gather)+590*ease(f,35,45);
 const pullX=x+40*(1-gather);
 const leftY=mix(-410,-180,gather)+358*snap+870*fall;
 const rightY=-94+119*gather+290*snap+640*fall;
 const drape=()=>{
  g.moveTo(-32,leftY);
  g.bezierCurveTo(.24*pullX,leftY+10,.75*pullX,pullY-257+115*e,pullX,pullY);
  g.bezierCurveTo(pullX+(1312-pullX)*.21,pullY-85+65*fall,1262,rightY+38,1312,rightY);
 };
 g.save();g.beginPath();drape();g.lineTo(1312,-520);g.lineTo(-32,-520);g.closePath();g.clip();
 g.drawImage(night,-39-184*e,-130+103*snap,1530,861);
 // A small wave of starlight trails the pull. The large locks stay clear.
 for(let i=0;i<91;i++){
   const xx=rand(i+177)*1534-204*snap,yy=rand(i+55)*900-160+113*snap;
   const s=rand(i+63)*1.5+.4;
   g.globalAlpha=.56+.32*Math.sin(i+f*.17);
   if(i%13===0)spark(g,xx,yy,2.6*s,.11);else disk(g,xx,yy,s,white);
 }
 g.restore();
 g.save();g.beginPath();drape();
 for(const [size,ink,alpha] of [[48,gold,.055],[19,gold,.14],[7,gold,.33],[3.7,gold,.98],[1.9,white,1]]){
    g.lineWidth=size;g.strokeStyle=ink;g.globalAlpha=alpha;g.stroke();
 }
 g.restore();
}
function thread(g,f,x,y){
 // Light first peeks around the finger. It travels with the fingertip and detaches near the hem.
 const contact=ease(f,7,13);
 if(!contact)return;
 const r=contact*(7+10*bell(f,15,2.1)+7*bell(f,30,4)+8*bell(f,38,3));
 g.save();g.globalAlpha=contact;
 const rel=ease(f,36,45);
 const u=x-105*rel,v=y+304*rel;
 // Do not draw a second, diverging line across the sleeve. A tiny arc glances
 // off the fingertip in the direction of the same sky boundary as it swings.
 if(f>=26&&f<=39){
  const gain=bell(f,33,4);
  g.beginPath();g.moveTo(u,v);g.quadraticCurveTo(u+34,v-23,u+118,v-39);
  const a=g.createLinearGradient(u,v,u+118,v-39);
  a.addColorStop(0,'#fffce4');a.addColorStop(.28,'#ffda78');a.addColorStop(1,'#ffc05500');
  g.lineWidth=.6+1.65*gain;g.strokeStyle=a;g.globalAlpha=gain;g.stroke();
 }
 fire(g,u,v,r,.03);
 g.restore();
}
export const turnOrder=[0,2,4,6,7,8,9,10,11,12,13,14,15,16,18,20,22,24,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,42,44,48,52,54];
export const rushOrder=[1,2,3,4,5,6,8,9,10,12,14,16,18,20];
export const gesture={turn:turnOrder,rush:[2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21],shot:'swish'};
// Motion of the gold seam in the swish plate, measured before the lens transform.
// The last glint becomes the four-pointed star centred on the previous cut's target.
const seam=[[15,356,601,6],[16,454,593,12],[17,555,558,19],[18,614,546,31],
 [19,663,435,62],[20,685,294,120],[21,685,294,201]];
function convergence(g,t,z,angle,dy){
 if(t<15)return;
 const [px,py,s]=path(seam,t);
 const dx=z*(px-690),hs=z*(py-398);
 const x=690+dx*Math.cos(angle)-hs*Math.sin(angle),y=398+dy+hs*Math.cos(angle)+dx*Math.sin(angle);
 const dark=ease(t,17,22);
 wash(g,'#1a1148',.71*dark);
 light(g,x,y,s*3.05,1,.76,'#ffbe5c');
 light(g,x,y,64+4.5*s,.056,.72,'#ffb452');
 light(g,x,y,60+4*s,.014,1,'#fff0ad');
 g.save();g.translate(x,y);g.scale(s,s*.805);
 for(const fill of ['#ffbe49','#fffbe6']){
   fourPoints(g,fill);g.scale(.855,.855);
 }
 g.restore();
}
function forelight(c,t){
 const a=1-ease(t,0,27);
 if(!a)return;
 const g=c.getContext('2d');
 g.save();g.globalCompositeOperation='source-atop';
 // Keep the hand in the same shadow across the eye insert. As the wrist
 // catches the last point of light it turns out of silhouette again.
 const l=g.createLinearGradient(790,257,903,133);
 l.addColorStop(0,'#2c176800');l.addColorStop(1,'#2c1768');
 g.fillStyle=l;g.globalAlpha=.355*a;g.fillRect(0,0,W,H);
 g.restore();
}
export function curtain({turn=turnOrder,rush=rushOrder,shot='rush',fast=false,push=0}={}){
 const tug=take('v003','tug',56),up=take('v003',shot,22);
 function draw(g,f){
   const k=f-turn.length;
   if(k<0){
     const t=turn[f], [x,tip]=leadPoint(t),a=fast?ease(t,15,40):ease(f,12,32);
     // Keep both horns in the wide frameline as the camera banks. The figure
     // and the corner of the curtain share the same vertical travel.
     const settle=ease(t,26,34)*(45-22*ease(t,35,48));
     const y=tip+settle;
     sky(q,t,x,y,push);
     const src=keyed(tug(t),{cool:.205-.067*ease(f,1,14)+.015*a,outline:.82});
     if(push){
       // A detached 89 x 46 px remnant of the old left lock exists only on
       // the two exposures before it swings behind her head. The matte gap
       // surrounds it on all four sides. Keep the real curl above her forehead.
       if(t===32||t===33)src.getContext('2d').clearRect(249,143,112,72);
       forelight(src,t);
     }
     q.drawImage(src,0,settle,W,H);
     thread(q,t,x,y);
     light(q,x,y,248,1,.13*(1-a)+.21*bell(t,33,5.9),gold);
     const d=fast?bell(t,33,5.25):bell(f,25,5);
     const hold=push*(1-ease(t,16,31)),creep=ease(t,0,15);
     const z=1.015+.011*ease(f,1,12)+.075*d+.037*a;
     lens(g,stage,z+hold*(.198+.14*creep),683+(12+42*creep)*hold,286-181*hold,
       .046*d+hold*(.012-.028*creep),0,1);
     return ['tug',t,x,y];
   }
   const t=rush[k],a=ease(k,0,rush.length-1);
   q.drawImage(night,-223-64*a,-28-42*a,1570,883);
   q.drawImage(keyed(up(t),{cool:.153-.125*a,outline:.82}),0,23*(1-ease(t,0,4)),W,H);
   light(q,1130,708,900,.9,.47*a,'#ffdfa3');
   if(shot==='swish'){
     const b=ease(t,18,20),z=1.064+.18*a+.026*b,ang=-.048*a+.036*b,dy=2+86*b;
     lens(g,stage,z,690,398,ang,0,dy);
     convergence(g,t,z,ang,dy);
   }else lens(g,stage,1.064+.18*a,710,310,-.048*a,0,2);
   return [shot,t,'',''];
 }
 return {length:turn.length+rush.length,draw};
}
export async function renderTurn(target){
 const dest=fresh(target),c=C(W,H),g=c.getContext('2d'),film=curtain();
 const csv=['frame,source,index,x,y'];
 await encode(dest+'/fall.mp4',c,film.length,f=>{
   csv.push([f,...film.draw(g,f)].join(','));
 });
 fs.writeFileSync(dest+'/timing.csv',csv.join('\n')+'\n');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 await renderTurn(process.argv[2]??root+'/v006/study');
