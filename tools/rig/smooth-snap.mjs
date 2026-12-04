/** v008. Author wrist and elbow paths in v012 plate coordinates. Bake smooth
 * position curves into Spine keys. The projected sleeve follows both ends,
 * while the wrist keeps its own angle and does not inherit foreshortening. */
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {pack} from './mesh.mjs';
const {createCanvas:C,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const root='assets/character/rig/',src=root+'v007/',d=root+'v008/';
for(const p of ['parts','export','preview'])fs.mkdirSync(d+p,{recursive:true});
const r=JSON.parse(fs.readFileSync(src+'export/regent-study.json')),skin=r.skins[0].attachments,parts=[];
const save=(n,c)=>fs.writeFileSync(d+n+'.png',c.toBuffer('image/png'));
function add(name,c){save('parts/'+name,c);parts.push({name,c,w:c.width,h:c.height})}
for(const file of fs.readdirSync(src+'parts').filter(n=>n.endsWith('.png'))){
 const im=await loadImage(src+'parts/'+file),c=C(im.width,im.height),g=c.getContext('2d');g.drawImage(im,0,0);
 if(file==='resting.png')g.clearRect(222,133,100,56);
 add(file.slice(0,-4),c);
}
const original=await loadImage('assets/character/battle/v012/source/idle.png'),rest=await loadImage(src+'parts/resting.png');
function panel(name,img,box,path,pivot,offset=[0,0]){
 const [x,y,width,height]=box,c=C(width,height),g=c.getContext('2d');g.translate(-x,-y);g.clip(new Path2D(path));g.drawImage(img,...offset);add(name,c);
 return {type:'region',x:x+width/2-pivot[0],y:pivot[1]-y-height/2,width,height}
}
// Restore the actual fingertips resting on the bicep at either end.
skin.hand.folded=panel('folded',original,[511,460,89,52],'M516 473L544 463 566 473 594 506 575 506 553 501 534 506 532 503 525 504 521 501 518 501 516 497 539 479 521 478Z',[589,502]);
const near=panel('near_sleeve',original,[525,496,165,78],'M532 548L558 506 629 506 625 500 671 499 686 545 636 562 636 550 537 564Z',[541,538]);
const fingers=panel('near_fingers',rest,[673,499,90,63],'M679 505L733 505 761 543 754 559 679 542Z',[681,524],[456,370]);
for(const n of ['snap_shoulder','snap_elbow','snap_wrist'])Object.assign(r.bones.find(b=>b.name===n),{parent:'chest',x:0,y:0});
r.bones.push({name:'support',parent:'chest',x:-62,y:-111},{name:'support_hand',parent:'support',x:140,y:14});
r.slots.splice(r.slots.findIndex(s=>s.name==='head'),0,{name:'support_hand',bone:'support_hand'},{name:'support',bone:'support'});
skin.support={near_sleeve:near};skin.support_hand={near_fingers:fingers};
// Restore the occluding sleeve only when the wrists meet.
const band=panel('fold_band',original,[522,498,263,78],'M532 547L557 506 627 506 625 500 676 499 685 505 748 501 761 494 774 534 762 567 694 570 639 554 637 563 635 549 536 564Z',[603,427]);
r.slots.splice(r.slots.findIndex(s=>s.name==='head'),0,{name:'fold_band',bone:'chest'});
skin.fold_band={fold_band:band};
// Remove the baked-in near forearm below the moving copy. Keep upper arm.
const back=parts.find(p=>p.name==='resting').c,bg=back.getContext('2d');
bg.save();bg.translate(-456,-370);bg.clip(new Path2D('M558 505L684 502 688 565 548 565 536 557Z'));
bg.drawImage(await loadImage(src+'source/kit.png'),280,340,145,185,530,498,166,74);bg.restore();save('parts/resting',back);
// Columns: seconds, elbow x/y, wrist x/y, loose hand angle, hand scale,
// support forearm settle (0 folded, 1 open). Asymmetric return arcs lower first.
const lift=[
 [0,745,540,589,502,20,.82,0],[.018,746,541,598,499,18,.83,.03],
 [.042,754,545,645,478,4,.86,.19],[.069,766,548,731,453,-15,.88,.5],
 [.094,770,548,795,428,-32,.91,.78],[.119,768,548,814,415,-37,.95,.94],
 [.145,767,549,810,416,-37,.96,1],[.16,769,550,820,421,-37,.96,1],
 [.19,772,552,833,429,-37,.96,1],[.235,771,552,828,426,-37,.96,1]];
const lower=[
 [.29,769,552,823,425,-37,.95,1],[.34,770,553,822,430,-37,.94,1],
 [.39,773,555,815,448,-36,.92,.99],[.45,775,555,787,480,-31,.9,.92],
 [.51,769,551,733,498,-15,.87,.77],[.58,756,546,655,504,6,.84,.45],
 [.65,747,542,602,503,19,.82,.12],[.71,745,540,588,502,20,.82,.01],
 [.76,745,540,589,502,20,.82,0]];
const wrist=[[0,0],[.096,0],[.12,5],[.15,7],[.16,-4],[.19,-12],[.24,-5],[.31,-2],[.35,4],[.405,21],[.445,39],[.5,47]];
// Shape-preserving Hermite interpolation. Stop on reversals, no overshoot.
function sample(rows,t,j){
 let i=0;while(i+2<rows.length&&rows[i+1][0]<t)i++;
 const slope=k=>(rows[k+1][j]-rows[k][j])/(rows[k+1][0]-rows[k][0]);
 function tangent(k){if(!k||k===rows.length-1)return 0;const a=slope(k-1),b=slope(k);return a*b>0?2*a*b/(a+b):0}
 const a=rows[i],b=rows[i+1],h=b[0]-a[0],u=Math.max(0,Math.min(1,(t-a[0])/h));
 return a[j]+(b[j]-a[j])*u*u*(3-2*u)+h*u*(1-u)*((1-u)*tangent(i)-u*tangent(i+1))
}
const round=x=>+x.toFixed(5),deg=180/Math.PI;
function build(twice){
 const delay=twice?.24:0,shift=rows=>rows.map(([t,...v])=>[round(t+delay),...v]);
 const path=[...lift,...(twice?[[.29,768,551,820,423,-37,.95,1],[.336,767,549,812,416,-37,.96,1],...shift(lift.slice(5))]:[]),...shift(lower)];
 const twist=twice?[...wrist.slice(0,6),[.29,1],...shift(wrist.slice(1))]:wrist;
 const on=.006,off=round(.75+delay),end=round(.76+delay);
 const changes=[[on,'folded'],[.028,'loose'],[.094,'pinch'],[.16,'release'],...(twice?[[.318,'pinch'],[.4,'release']]:[]),...shift([[.418,'loose'],[.675,'folded']]),[off,null]];
 const bones={},slots={},events=[{time:.16,name:'snap'}];if(twice)events.push({time:.4,name:'snap'});
 for(const [n,rest,active] of [['arms','arms',null],['bodice','bodice','bodice_open'],['upper',null,'sleeve'],['rest',null,'resting'],['fore',null,'cuff'],['support',null,'near_sleeve'],['support_hand',null,'near_fingers']])
  slots[n]={attachment:[{time:0,name:rest},{time:on,name:active},{time:off,name:rest}]};
 slots.hand={attachment:[{time:0,name:null},...changes.map(([time,name])=>({time,name}))]};
 slots.fold_band={attachment:[{time:0,name:null},{time:on,name:'fold_band'},{time:off,name:null}],
  alpha:[[0,1],[.017,1],[.036,.55],[.056,0],...shift([[.575,0],[.625,.35],[.682,.92],[.71,1]])].map(([time,value])=>({time,value}))};
 slots.fore.alpha=[[0,0],[.012,0],[.034,1],...shift([[.615,1],[.684,0],[.75,0]])].map(([time,value])=>({time,value}));
 const times=new Set([...path,...twist,...changes].map(a=>a[0]));
 for(let i=0;i<=end*120;i++)times.add(round(i/120));
 for(const [t] of changes)times.add(round(t-.0001));
 for(const time of [...times].sort((a,b)=>a-b)){
  const [ex,ey,wx,wy,loose,size,q]=[1,2,3,4,5,6,7].map(j=>sample(path,time,j));
  const hand=changes.findLast(([t])=>time>=t)?.[1];
  function key(n,k,v){((bones[n]??={})[k]??=[]).push({time,...Object.fromEntries(Object.entries(v).map(([k,x])=>[k,round(x)]))})}
  function place(n,x,y,angle,sx,sy){key(n,'translate',{x:x-603,y:427-y});key(n,'rotate',{value:angle});key(n,'scale',{x:sx,y:sy})}
  place('snap_shoulder',725,450,Math.atan2(ex-725,ey-450)*deg,1,Math.hypot(ex-725,ey-450)/113);
  place('snap_elbow',ex,ey,Math.atan2(ex-wx,ey-wy)*deg,1,Math.hypot(ex-wx,ey-wy)/139);
  const folded=!hand||hand==='folded',scale=folded?1:size;
  const relax=sample([[.355,0],[.418,1],[.49,0]],time-delay,1);
  const angle=folded?loose-20:hand==='loose'?loose+12*relax:sample(twist,time,1);
  place('snap_wrist',wx,wy,angle,scale,scale*(hand==='release'?1-.19*relax:1));
  key('support','rotate',{value:-5*q});
  key('support_hand','translate',{x:-62*(1-q),y:6*(1-q)-3*q});
  key('support_hand','rotate',{value:17*(1-q)});
 }
 return {bones,slots,events}
}
r.animations.snap=build(false);r.animations.snap_double=build(true);
pack(parts,C,save,d);for(const ext of ['json','spine-json'])fs.writeFileSync(d+'export/regent-study.'+ext,JSON.stringify(r));
