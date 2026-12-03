import fs from 'node:fs';
import {createRequire} from 'node:module';
import {pack,mesh} from './mesh.mjs';
const req=createRequire(import.meta.url),{createCanvas:C,loadImage,Path2D}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const old='assets/character/rig/v001/',d='assets/character/rig/v002/',read=p=>JSON.parse(fs.readFileSync(p)),write=(p,v)=>fs.writeFileSync(d+p,JSON.stringify(v,null,2)+'\n'),save=(p,c)=>fs.writeFileSync(d+p+'.png',c.toBuffer('image/png'));
const rig=read(old+'export/regent-study.json'),skin=rig.skins[0].attachments,reg=read(old+'registration.json'),parts=[],slots=[],art={};
const [base,turn,sleeves,joints,one,two]=await Promise.all([d+'source/base.png',d+'source/turn.png',old+'source/underpaint.png',old+'source/joints.png','assets/character/battle/v001/source/idle.png','assets/character/battle/v002/source/idle.png'].map(p=>loadImage(p)));
const rad=Math.PI/180,round=n=>+n.toFixed(5);
function add(name,bone,c,a,z,slot=name){
 parts.push({name,c,w:c.width,h:c.height});save('parts/'+name,c);
 if(!art[slot]){slots.push({name:slot,bone,attachment:name,z});art[slot]={}}
 art[slot][name]=a;
}
for(const p of reg.parts){
 if(p.pose!=='both'||['bodice','lock','hair_back'].includes(p.name))continue;
 const c=await loadImage(old+'parts/'+p.name+'.png'),copy=C(p.w,p.h);copy.getContext('2d').drawImage(c,0,0);
 add(p.name,p.bone,copy,skin[p.name][p.name],p.z);
}
// Texture contours are in each source's own pixel coordinates. Register pivots
// before packing so the animated transform acts around the joint, not the crop.
function cut(n,bone,z,img,box,path,pivot,dx,dy,w,h,angle=0,slot=n){
 const [x,y,cw,ch]=box,c=C(cw,ch),g=c.getContext('2d');g.translate(-x,-y);if(path)g.clip(new Path2D(path));g.drawImage(img,0,0);
 const u=(x+cw/2-pivot[0])*w/cw,v=(pivot[1]-y-ch/2)*h/ch,t=angle*rad;
 add(n,bone,c,{type:'region',x:dx+u*Math.cos(t)-v*Math.sin(t),y:dy+u*Math.sin(t)+v*Math.cos(t),width:w,height:h,rotation:angle},z,slot);
}
// Keep the new continuous back hair on the same chain as the old design.
// The shoulder margin stays behind the vest, including when both arms move away.
{
 const c=C(702,770),g=c.getContext('2d');g.translate(0,-145);
 g.clip(new Path2D('M0 252L428 253L448 208L510 216L531 313L550 350L593 329L658 312L669 377L607 402L531 398L484 405L511 481L554 569L541 600L492 652L452 720L393 879L331 898L252 874L0 898Z'));
 g.drawImage(base,0,0);
 const B={};for(const b of rig.bones){const [,x,y]=B[b.parent]||[null,560,1528];B[b.name]=[b.parent,x+(b.x||0),y-(b.y||0)]}
 add('hair_back','hair1',c,mesh({name:'hair_back',x:18,y:145,w:c.width,h:c.height},B),3);
}
// Register the original cheek-side hair behind the face to close the triangular
// gap exposed when the head counter-rotates. A second strip fills the armpit.
cut('side_hair','head',45,two,[448,196,252,184],'M460 239L528 211L659 229L695 274L696 367L662 377L595 349L555 347L462 300Z',[590,305],0,0,252,184);
cut('hair_overlap','chest',2,base,[390,391,165,235],'M420 408L490 402L543 556L534 610L440 594Z',[585,427],12,0,165,235);
cut('waist_back','hip',1,base,[470,490,145,168],'M484 512L551 507L567 613L528 645L499 624Z',[594,614],10,0,145,168);
const chest=[585,427]; // new plate shifted 18 px right to match the original sternum
cut('vest','chest',51,base,[461,296,237,304],'M469 422Q472 385 496 382L536 367L554 321L601 321L598 363L661 393L672 527L675 581L535 583L545 559Q533 523 501 486Z',chest,0,0,237,304);
cut('waist_overlap','hip',30,base,[493,537,192,88],'M548 546L666 546L675 581L537 584Z',[594,614],0,0,192,88);
cut('mantle','chest',64,base,[590,360,185,193],'M608 416L631 392L675 370L707 402L769 516L685 552L622 533L630 433Z',chest,0,0,185,193);
cut('temple_lock','head',105,base,[464,225,103,290],'M522 231Q522 275 536 331Q548 383 509 417Q464 465 526 510Q483 482 527 432Q577 384 555 287L549 242Z',[572,305],0,0,103,290);
// Independent shoulder, elbow and wrist controls in chest space allow projected
// foreshortening without shortening a hand or shearing its parent.
for(const name of ['near_arm','near_sleeve','near_hand','far_arm','far_sleeve','far_hand'])rig.bones.push({name,parent:'chest'});
for(const side of ['near','far']){
 cut(side+'_elbow',side+'_sleeve',side==='near'?67:65,sleeves,[600,1037,82,98],'M602 1080Q604 1040 636 1040Q672 1040 676 1080Q676 1119 641 1121Q603 1120 602 1080Z',[640,1080],0,0,68,77);
 cut(side+'_upper',side+'_arm',side==='near'?66:50,sleeves,[595,1034,90,249],'M603 1036H680L675 1199Q673 1230 644 1235Q613 1235 607 1201Z',[639,1081],0,0,80,220,90);
}
// The elbow is the local origin, the cuff opening is at x=150.
cut('near_fore','near_sleeve',79,joints,[936,110,280,102],'M978 122L1191 111Q1223 132 1203 179L985 207Q953 207 951 171Q949 142 978 122Z',[987,166],0,0,193,77,-4);
cut('far_fore','far_sleeve',70,joints,[936,110,280,102],'M978 122L1191 111Q1223 132 1203 179L985 207Q953 207 951 171Q949 142 978 122Z',[987,166],0,0,193,77,-4);
cut('near_rest','near_hand',61,two,[676,488,57,38],'M681 494L704 500L729 511L686 520Z',[684,509],-8,0,58,38,0,'near_hand');
cut('near_turn','near_hand',61,turn,[438,887,169,202],'M447 935Q457 907 483 901L560 966Q593 998 594 1058L583 1050L584 1077L573 1076L561 1057L567 1074L553 1068L534 1022L544 1067L534 1063L509 1001L472 947Z',[469,921],-8,0,105,124,51,'near_hand');
cut('near_down','near_hand',61,one,[378,735,71,158],'M400 746Q421 746 430 758L442 802L438 847L431 845L427 820L424 850L435 866L431 873L424 870L427 885L418 884L390 850L383 819Z',[413,755],-9,0,68,146,87,'near_hand');
cut('far_rest','far_hand',72,two,[509,453,90,58],'M514 467L544 459L570 472L596 506L548 501L535 505L512 496L536 476L544 475L539 469L517 474Z',[590,499],-8,0,97,60,160,'far_hand');
cut('far_turn','far_hand',72,turn,[807,749,201,112],'M810 819L855 787L940 750L919 792L925 804L988 779L1005 806L958 848L897 850L844 836L812 851Z',[823,825],-7,0,125,70,9,'far_hand');
cut('far_palm','far_hand',72,one,[841,429,149,99],'M848 490L895 431L987 432L985 474L890 505L862 521L850 516Z',[862,499],-9,0,150,99,-23,'far_hand');
// The near hand passes in front of the opposite sleeve once released.
art.near_free=art.near_hand;slots.push({name:'near_free',bone:'near_hand',z:81});
slots.sort((a,b)=>a.z-b.z);rig.slots=slots.map(({z,...s})=>s);rig.skins=[{name:'default',attachments:art}];
rig.skeleton.images='../parts/';
const duration=2.4;
// Time, near elbow x/y, near forearm heading (screen degrees), projected
// length, wrist tilt, far elbow x/y, far heading, length, wrist tilt, chest lean.
const keys=[
 [0,542,539,-10,143,12,739,540,-170,153,-13,0],
 [.16,542,539,-10,143,12,739,540,-170,153,-13,0],
 [.27,531,543,-5,141,12,741,542,-170,151,-12,-.8],
 [.39,506,552,21,145,10,748,548,-179,135,-3,-1.6],
 [.50,481,557,53,156,9,752,556,-202,102,1,-1],
 [.61,468,558, 80,166,3,752,564,-246,70,-7,.4],
 [.73,469,558,104,174,-6,751,573,-306,98,-6,2.3],
 [.88,476,555,112,180,-12,751,571,-365,138,6,3.5],
 [1.05,482,552,108,180,-10,752,558,-397,152,13,3.8],
 [1.24,481,553,108,180,-10,753,562,-391,150,10,3.1],
 [1.43,480,554,108,180,-10,753,565,-388,149,9,2.8],
 [1.60,476,556,105,177,-7,751,572,-367,135,3,2.1],
 [1.74,474,557,90,168,-1,746,566,-311,99,-4,.7],
 [1.86,488,556,59,158,6,742,552,-240,73,-4,-.5],
 [1.98,512,549,23,148,10,740,544,-185,118,2,-1.1],
 [2.12,542,540,-9,143,12,739,540,-170,153,-13,.3],
 [2.23,543,539,-10,143,12,739,540,-170,153,-13,0],
 [duration,542,539,-10,143,12,739,540,-170,153,-13,0]];
function sample(t,j){
 let k=0;while(k<keys.length-2&&keys[k+1][0]<t)k++;
 const a=keys[k],b=keys[k+1],l=keys[k-1]||a,r=keys[k+2]||b,h=b[0]-a[0],u=Math.max(0,Math.min(1,(t-a[0])/h));
 const tangent=(a,b,c)=>{let p=(b[j]-a[j])/(b[0]-a[0]),q=(c[j]-b[j])/(c[0]-b[0]);return p*q>0?2*p*q/(p+q):0};
 return a[j]+(b[j]-a[j])*u*u*(3-2*u)+h*u*(1-u)*((1-u)*(k?tangent(l,a,b):0)-u*(k+2<keys.length?tangent(a,b,r):0));
}
const motion={bones:{},slots:{}};
function key(n,kind,v,time){((motion.bones[n]??={})[kind]??=[]).push({time,...v})}
function rot(n,v,t){key(n,'rotate',{value:round(v)},t)}
function place(n,x,y,a,sx,sy,t){key(n,'translate',{x:round(x-603),y:round(427-y)},t);rot(n,-a,t);key(n,'scale',{x:round(sx),y:round(sy)},t)}
for(let i=0;i<=72;i++){
 const t=round(i/30),v=j=>sample(t,j),lean=v(11),lag=sample(Math.max(0,t-.13),11),sway=lag-lean;
 for(const [side,j,x,y] of [['near',1,512,411],['far',6,702,431]]){
  const ex=v(j),ey=v(j+1),a=v(j+2),len=v(j+3),wx=ex+len*Math.cos(a*rad),wy=ey+len*Math.sin(a*rad);
  place(side+'_arm',x,y,Math.atan2(ey-y,ex-x)/rad,Math.hypot(ex-x,ey-y)/143,1,t);
  place(side+'_sleeve',ex,ey,a,len/150,1,t);
  place(side+'_hand',wx,wy,a+v(j+4),side==='near'?Math.min(1,.11+Math.abs(a+10)/58):Math.min(1,.22+len/162),1,t);
 }
 rot('chest',-lean*.68,t);rot('head',lean*.52+sway*.28,t);
 key('chest','translate',{x:round(lean*.9),y:round(lean*.8)},t);
 rot('hair2',sway*2.1,t);rot('hair3',sway*1.5,t);rot('tail2',lag*1.55,t);rot('tail3',sway*2,t);
 for(const n of ['skirtL2','skirtM2','skirtR2'])rot(n,sway*.09,t);
}
for(const [n,seq] of Object.entries({near_hand:[[0,'rest'],[.31,'turn'],[.63,'down'],[1.76,'turn'],[2.08,'rest']],far_hand:[[0,'rest'],[.59,'turn'],[.79,'palm'],[1.68,'turn'],[1.89,'rest']]}))motion.slots[n]={attachment:seq.map(([time,k])=>({time,name:n.split('_')[0]+'_'+k}))};
motion.slots.near_free={attachment:[{time:0,name:null},{time:.37,name:'near_turn'},{time:.63,name:'near_down'},{time:1.76,name:'near_turn'},{time:2.035,name:null}]};
motion.slots.near_hand={attachment:[{time:0,name:'near_rest'},{time:.26,name:'near_turn'},{time:.37,name:null},{time:2.035,name:'near_turn'},{time:2.15,name:'near_rest'}]};
// Bake the folded setup into bone defaults, then express timelines as deltas.
for(const b of rig.bones){const m=motion.bones[b.name];if(!m?.scale)continue;
 const {x,y}=m.translate[0],a=m.rotate[0].value,s=m.scale[0].x;
 Object.assign(b,{x,y,rotation:a,scaleX:s});
 for(const k of m.translate){k.x=round(k.x-x);k.y=round(k.y-y)}
 for(const k of m.rotate)k.value=round(k.value-a);
 for(const k of m.scale)k.x=round(k.x/s);
}
// Strip the obsolete pose-specific chains, keeping weighted vertex indices valid.
const oldBones=rig.bones;
rig.bones=oldBones.filter(b=>! /^(cross_|down_|reach_|lock$)/.test(b.name));
for(const group of Object.values(art))for(const a of Object.values(group))if(a.type==='mesh'){
 for(let i=0;i<a.vertices.length;){let count=a.vertices[i++];while(count--){
  const idx=rig.bones.indexOf(oldBones[a.vertices[i]]);if(idx<0)throw Error('missing weighted bone');
  a.vertices[i]=idx;i+=4;
 }}
}
rig.bones.push({name:'star_anchor',parent:'far_hand',x:78,y:44});
rig.animations={idle_loop:{bones:{root:{rotate:[{value:0},{time:1,value:0}]}}},play:motion};
// Explicit reset keys allow an interrupted play to return to idle.
const idle=rig.animations.idle_loop;
idle.slots=Object.fromEntries(Object.entries(motion.slots).map(([n,t])=>[n,{attachment:[t.attachment[0]]}]));
for(const [n,tracks] of Object.entries(motion.bones))idle.bones[n]=Object.fromEntries(Object.entries(tracks).map(([k,v])=>[k,[v[0]]]));
write('export/regent-study.json',rig);pack(parts,C,save,d);
console.log(parts.length,rig.bones.length);
