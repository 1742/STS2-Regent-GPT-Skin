import {refine} from './refine.mjs';
import {mesh,pack} from './mesh.mjs';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import * as O from './outlines.mjs';
const {createCanvas,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const D='assets/character/rig/v001',W=1024,H=1536;
for(const dir of ['parts','preview','export'])fs.mkdirSync(D+'/'+dir,{recursive:true});
const [closed,raised,fill]=await Promise.all(['v002','v001','fill'].map(v=>loadImage(v==='fill'?D+'/source/underpaint.png':'assets/character/battle/'+v+'/source/idle.png')));
const canvas=(w=W,h=H)=>createCanvas(w,h),ctx=c=>c.getContext('2d'),save=(p,c)=>fs.writeFileSync(D+'/'+p+'.png',c.toBuffer('image/png')),json=(p,v)=>fs.writeFileSync(D+'/'+p+'.json',JSON.stringify(v,null,2)+'\n');
const rect=(x,y,w,h)=>'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z';
const list=[],by={},add=(name,bone,z,pose='both')=>{let p={name,bone,z,pose,c:canvas()};list.push(p);by[name]=p;return p};
function stamp(c,img,path,box){const g=ctx(c);g.save();if(path)g.clip(new Path2D(path));g.drawImage(img,...(box||[0,0]));g.restore()}
// Assign each covered source pixel to exactly one slot. Preserve source alpha on the silhouette.
function partition(img,rows){
 const c=canvas(),g=ctx(c);g.drawImage(img,0,0);const src=g.getImageData(0,0,W,H),s=new Uint32Array(src.data.buffer);
 for(const [name,bone,path,z,pose] of rows){
  const p=add(name,bone,z,pose),k=ctx(p.c);k.fill(new Path2D(path));const m=k.getImageData(0,0,W,H),t=new Uint32Array(m.data.buffer);
  for(let i=0;i<t.length;i++){if(t[i]>>>31){t[i]=s[i];s[i]=0}else t[i]=0}
  k.putImageData(m,0,0);
 }
}
const rows=(a,z,pose)=>a.map((r,i)=>[...r,z-i,pose]);
const joints=await loadImage(D+'/source/joints.png');
partition(closed,[...rows(O.head,110),...rows(O.folded,85,'idle'),['cape_fold','chest',O.capeFold,75,'idle'],
 ['tail','tail1',O.tail,1],['hair_back','hair1',O.hair,3],
 ['chest_fold','chest',rect(460,280,327,294),55,'idle'],
 ...rows(O.lower,46),['lining','hip',rect(240,650,690,860),12]]);
partition(raised,[['lock_unused','head',O.head.find(r=>r[0]==='lock')[2],0,'omit'],['cape_open','chest',O.capeOpen,74,'open'],...rows(O.open,70,'open'),['bodice','chest',O.torso,52]]);
// Register hidden artwork behind the source contours. Crop guards keep unrelated sheet elements out.
// Keep alternate artwork strictly behind a foreground attachment, so a hidden
// overlap cannot change the approved silhouette or cover any visible artwork.
const active=(p,pose)=>p.pose==='both'||p.pose===pose;
const pixels=c=>ctx(c).getImageData(0,0,W,H);
function snapOpen(){
 const ref=canvas();ctx(ref).drawImage(raised,0,0);
 const src=pixels(ref),all=list.filter(p=>active(p,'open')).sort((a,b)=>a.z-b.z);
 const layers=all.map(p=>pixels(p.c)),owner=new Int16Array(W*H).fill(-1),covered=new Uint8Array(W*H),q=[];
 for(let j=0;j<all.length;j++){
  const a=layers[j].data;
  for(let i=290*W;i<648*W;i++)if(a[i*4+3]>8){covered[i]=1;if(all[j].pose==='open')owner[i]=j}
 }
 for(let i=290*W;i<648*W;i++)if(owner[i]>=0)q.push(i);
 for(let k=0;k<q.length;k++){
  const i=q[k];for(const t of [i-1,i+1,i-W,i+W])if(t>=290*W&&t<648*W&&owner[t]<0){owner[t]=owner[i];q.push(t)}
 }
 for(let y=312;y<648;y++)for(let x=462;x<888;x++){
  const i=y*W+x;if((y>=618&&(x<695||x>749))||covered[i]||src.data[i*4+3]<16)continue;
  layers[owner[i]].data.set(src.data.subarray(i*4,i*4+4),i*4);
 }
 all.forEach((p,j)=>{if(p.pose==='open')ctx(p.c).putImageData(layers[j],0,0)});
}
snapOpen();
refine(by,add,pixels,ctx);
// Capture the last boundary pixels at the belt and inside the curved tail.
{
 const ref=canvas();ctx(ref).drawImage(closed,0,0);
 const src=pixels(ref),mask=canvas();
 for(const p of list)if(active(p,'idle'))ctx(mask).drawImage(p.c,0,0);
 const a=pixels(mask).data;
 for(const n of ['tail','waist']){
  const t=pixels(by[n].c);
  for(let i=0;i<W*H;i++)if((i%W<245)===(n==='tail')&&a[4*i+3]===0&&src.data[4*i+3]>12)
   t.data.set(src.data.subarray(4*i,4*i+4),4*i);
  ctx(by[n].c).putImageData(t,0,0);
 }
}
// Complete the mantle from the open pose before falling back to spare cloth.
const top={};
for(const pose of ['idle','open']){
 const z=top[pose]=new Int16Array(W*H).fill(-1);
 for(const p of list.filter(p=>active(p,pose))){
  const a=pixels(p.c).data;for(let i=0;i<z.length;i++)if(a[4*i+3]>245&&p.z>z[i])z[i]=p.z;
 }
}
function backing(name,bone,z,path,box,pose='both'){under(({hair_under:'hair_back',tail_root:'tail',lining_under:'lining',torso_under:'bodice',sleeve_under:'upper_reach'})[name],fill,path,box)}
backing('hair_under','hair1',2,'M398 283L523 195L634 232L639 367L555 429L567 580L453 736L359 824L321 800Z',[0,0,658,608,33,170,640,704]);
backing('tail_root','tail1',0,'M260 981L394 895L533 772L536 871L346 1025L248 1072Z',[62,601,502,436,64,756,489,585]);
backing('lining_under','hip',10,'M560 648L685 653L789 1044L814 1255L634 1306L443 1296L342 1210L488 810Z',[10,976,583,553,289,600,575,725]);
backing('torso_under','chest',49,'M518 408L558 382L641 379L678 442L684 580L567 590L574 538Z',[719,106,263,493,493,330,240,405]);
backing('sleeve_under','reach_upper',48,'M682 419L735 452L764 533L748 588L709 549Z',[595,1034,100,226,678,425,93,166],'open');
// Underlaps belong to their moving attachment. Keep the original visible surface above them.
function under(n,img,path,box){
 const p=by[n],c=p.c,g=ctx(c),temp=canvas();stamp(temp,img,path,box);
 const m=pixels(temp),above=['idle','open'].filter(pose=>active(p,pose)).map(pose=>top[pose]);
 for(let i=0;i<W*H;i++)if(m.data[i*4+3]&&!above.every(a=>a[i]>p.z))m.data[i*4+3]=0;
 ctx(temp).putImageData(m,0,0);
 g.save();g.globalCompositeOperation='destination-over';g.drawImage(temp,0,0);g.restore();
}
under('face',joints,'M550 245L575 209L628 209L662 234L661 272L650 308L636 323L578 312Z',[241,52,195,240,515,149,160,190]);
under('upper_cross_near',fill,'M489 410L522 395L556 467L561 538L535 551L500 490Z',[598,1038,85,180,479,388,95,181]);
under('upper_cross_far',fill,'M679 420L714 420L757 508L753 546L728 548L695 490Z',[598,1038,85,180,670,405,100,172]);
under('upper_down',fill,'M491 402L521 400L535 432L511 511L473 502Z',[598,1038,85,180,467,381,83,154]);
under('fore_cross_far',joints,'M639 531L736 520L746 552L641 558Z',[1085,266,109,57,635,510,120,55]);
under('fore_cross_near',joints,'M538 510L636 507L650 533L548 549Z',[1012,128,110,53,530,498,128,61]);
under('leg_near',joints,'M529 791L610 780L537 1124L493 1277L479 1286L485 1180Z',[160,430,125,542,459,715,179,596]);
under('leg_far',joints,'M626 751L689 694L720 762L653 990L623 973Z',[352,434,100,297,605,683,139,344]);
under('cape_fold',by.cape_open.c,rect(636,440,148,118),[0,0]);
under('cape_fold',fill,'M666 409L710 402L770 484L686 514L648 488Z',[631,638,338,319,629,369,158,149]);
under('skirt_front',joints,'M571 712L624 689L660 724L539 930L485 1071L523 862Z',[1015,447,227,350,462,652,240,451]);


under('bodice',fill,'M518 412L563 369L641 375L681 415L686 543L694 579L562 578L567 546Z',[719,106,263,493,493,330,240,405]);
under('upper_reach',fill,'M693 425L720 435L761 554L750 580L708 547Z',[598,1038,85,180,679,406,103,189]);
under('upper_cross_near',fill,'M507 440L544 449L553 521L540 548L515 532Z',[598,1038,85,180,480,395,92,168]);
under('cape_open',fill,'M650 409L706 395L763 487L682 544L648 525Z',[631,638,338,319,629,369,158,149]);
under('waist',fill,'M534 640L576 580L689 580L705 619L659 714Z',[719,106,263,493,493,324,240,405]);
under('upper_down',fill,'M487 397L524 391L538 429L516 503L477 504Z',[602,1042,74,168,471,380,74,162]);
under('upper_cross_near',fill,'M485 400L513 388L544 415L551 482L533 513L500 481Z',[602,1042,74,168,472,378,89,162]);
under('fore_down',fill,'M472 486L515 490L499 553L457 572Z',[602,1078,75,176,446,473,80,131]);
under('fore_reach',joints,'M741 562L774 544L799 555L754 600Z',[1021,129,103,49,729,535,82,77]);
under('leg_near',joints,'M539 886L573 910L499 1276L476 1280L486 1112Z',[190,470,47,439,459,882,130,405]);
under('lining',fill,'M535 688L698 700L808 1274L456 1321L342 1190Z',[126,1011,340,416,298,621,543,726]);
under('hair_back',fill,'M479 383L545 374L557 491L566 583L487 556Z',[318,256,150,208,463,371,120,220]);
under('bodice',fill,'M501 394L548 381L636 396L698 437L694 568L569 572L568 540L526 470Z',[719,106,263,493,493,330,240,405]);
under('upper_cross_far',fill,'M688 424L725 439L752 495L748 539L720 546Z',[600,1041,79,168,674,414,92,154]);
// Shoulder cap behind the exchanged sleeve and torso. Keep the pose-specific
// forearms above it. Both reference images have this shoulder covered.
under('bodice',fill,'M487 404Q499 375 534 388L552 409L540 471L513 452L493 430Z',[600,1037,79,178,474,379,82,168]);
const B={root:[null,560,1528],hip:['root',612,614],spine:['hip',606,550],chest:['spine',603,427],neck:['chest',595,343],head:['neck',590,305],lock:['head',554,251],
 hair1:['head',544,281],hair2:['hair1',453,441],hair3:['hair2',344,587],hair4:['hair3',240,711],
 tail1:['hip',475,872],tail2:['tail1',315,981],tail3:['tail2',146,1137],tail4:['tail3',124,1297],
 skirtL:['hip',542,682],skirtM:['hip',635,658],skirtR:['hip',709,664],
 leg_near:['hip',554,715],leg_far:['hip',674,715],foot_near:['leg_near',476,1284],foot_far:['leg_far',632,1282]};
for(const [n,pts] of Object.entries({cross_near:[[510,409],[548,534],[677,509]],cross_far:[[706,427],[743,541],[631,543]],reach:[[704,429],[754,578],[856,511]],down:[[511,414],[490,518],[413,746]]})){
 B[n+'_upper']=['chest',...pts[0]];B[n+'_fore']=[n+'_upper',...pts[1]];
 B[({reach:'reach_wrist',down:'down_wrist'})[n]||n+'_wrist']=[n+'_fore',...pts[2]];
}
for(const [prefix,x,y] of [['L',412,988],['M',535,971],['R',773,998]]){
 const n='skirt'+prefix;B[n+'2']=[n,x,y];B[n+'3']=[n+'2',x,1234];
}
const bones=Object.entries(B).map(([name,[parent,x,y]])=>({name,parent:parent||undefined,x:parent?x-B[parent][1]:0,y:parent?B[parent][2]-y:0}));
function trim(p){
 const g=ctx(p.c),a=g.getImageData(0,0,W,H).data;
 let l=W,t=H,r=0,b=0;for(let i=3;i<a.length;i+=4)if(a[i]>12){const x=(i>>2)%W,y=Math.floor((i>>2)/W);l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y)}
 if(l>r)throw Error('Empty '+p.name);
 const w=r-l+5,h=b-t+5,c=canvas(w,h);ctx(c).drawImage(p.c,2-l,2-t);Object.assign(p,{c,x:l-2,y:t-2,w,h});save('parts/'+p.name,c);
}
const parts=list.filter(p=>p.pose!=='omit').sort((a,b)=>a.z-b.z);parts.forEach(trim);
for(const pose of ['idle','open']){
 const c=canvas();for(const p of parts)if(active(p,pose))ctx(c).drawImage(p.c,p.x,p.y);save('preview/'+pose,c);
}
const sheet=canvas(1200,Math.ceil(parts.length/6)*184),g=ctx(sheet);g.fillStyle='#485061';g.fillRect(0,0,sheet.width,sheet.height);g.fillStyle='white';g.font='15px Arial';
parts.forEach((p,i)=>{let x=i%6*200,y=Math.floor(i/6)*184,k=Math.min(184/p.w,147/p.h);g.drawImage(p.c,x+100-p.w*k/2,y+75-p.h*k/2,p.w*k,p.h*k);g.fillText(p.name,x+10,y+169)});save('preview/parts',sheet);
json('registration',{canvas:[W,H],origin:[560,1528],coordinates:'pixels from top left, y down. parts in back-to-front order',parts:parts.map(({c,...p})=>p)});
const attachments={},slots=[],animations={idle_loop:{slots:{}},pose_open:{slots:{}}};
for(const p of parts){
 const [,bx,by]=B[p.bone],n=p.name;
 slots.push({name:n,bone:p.bone,attachment:active(p,'idle')?n:undefined});
 attachments[n]={[n]:mesh(p,B)??{type:'region',x:p.x+p.w/2-bx,y:by-p.y-p.h/2,width:p.w,height:p.h}};
 if(p.pose!=='both')for(const [a,pose] of [['idle_loop','idle'],['pose_open','open']])animations[a].slots[n]={attachment:[{time:0,name:active(p,pose)?n:null}]};
}
json('export/regent-study',{skeleton:{spine:'4.2.43',images:'../parts/',x:-560,y:-8,width:W,height:H},bones,slots,skins:[{name:'default',attachments}],animations});
console.log(parts.length,'parts',bones.length,'bones');


pack(parts,canvas,save,D);




fs.writeFileSync(D+'/inspect.html',fs.readFileSync('tools/rig/view.html','utf8').replace('/*REGISTRATION*/null',fs.readFileSync(D+'/registration.json','utf8')));
