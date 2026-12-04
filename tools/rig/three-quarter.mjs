// Three-quarter idle. Reuse the validated skeleton registration and breathing timing.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {pack,mesh} from './mesh.mjs';
const {createCanvas:C,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const root='assets/character/',d=root+'rig/v006/',base='export/regent-study',plate=root+'battle/v012/source/idle.png';
for(const dir of ['parts','export','preview'])fs.mkdirSync(d+dir,{recursive:true});
fs.mkdirSync(root+'battle/v012/source',{recursive:true});
const raw=p=>execFileSync('magick',[p,'-depth','8','rgba:-'],{maxBuffer:8000000});
const pixels=raw(root+'battle/v011/source/idle.png');
const clamp=t=>Math.max(0,Math.min(1,t)),ramp=(v,a,b)=>clamp((v-a)/(b-a));
let changed=0;
for(const [cx,cy,rx,ry] of [[617,277,12,11],[668,290,8,8]]){
 for(let y=cy-ry;y<=cy+ry;y++)for(let x=cx-rx;x<=cx+rx;x++){
  const i=(y*1024+x)*4,[r,g,b]=pixels.subarray(i,i+3);
  const t=.68*ramp(b-g,4,26)*ramp(b,42,100)*ramp(1-((x-cx)/rx)**2-((y-cy)/ry)**2,0,.25);
  if(!t)continue;
  const l=.213*r+.715*g+.072*b;
  for(let j=0;j<3;j++)pixels[i+j]=Math.round(pixels[i+j]*(1-t)+l*t);
  changed++;
 }
}
execFileSync('magick',['-size','1024x1536','-depth','8','rgba:-','PNG32:'+plate],{input:pixels});
if(!raw(plate).equals(pixels))throw Error('PNG mismatch');
const art=await loadImage(plate);
const r=JSON.parse(fs.readFileSync(root+'rig/v005/'+base+'.json')),idle=r.animations.idle_loop;
const skin=r.skins[0].attachments={};r.slots=[];
const B={};
for(const b of r.bones){
 const [,x,y]=B[b.parent]||[null,560,1528];
 B[b.name]=[b.parent,x+(b.x||0),y-(b.y||0)];
}
for(const [name,track] of Object.entries(idle.bones)){
 const gain=name.includes('hair')?2.45:name.includes('skirt')?3:1;
 if(gain!==1)for(const k of track.rotate)k.value=+(k.value*gain).toFixed(6);
}
const blend=(a,b,t)=>{
 const out={};for(const n in a)out[n]=a[n]*(1-t);
 for(const n in b)out[n]=(out[n]||0)+b[n]*t;
 return out;
};
const smooth=(v,a,b)=>{const t=ramp(v,a,b);return t*t*(3-2*t)};
function chain(prefix,y){
 const names=Object.keys(B).filter(n=>n.startsWith(prefix));
 let k=0;while(k<names.length-2&&y>B[names[k+1]][2])k++;
 const a=names[k],b=names[k+1];
 return blend({[a]:1},{[b]:1},ramp(y,B[a][2],B[b][2]));
}
// All cuts share the same source-space weight field and aligned grid. The
// short overlap moves identically on both meshes, even at the swing extrema.
function weights(x,y,panel){
 const torso=blend(blend({head:1},{chest:1},smooth(y,349,400)),{hip:1},smooth(y,525,582));
 const hair=panel==="hair_back" ? smooth(x,Math.min(444,572-y*.235),170)*smooth(y,255,530) : 0;
 const tail=panel==="tail" ? smooth(x,286,152)*smooth(y,916,1040) : 0;
 const left=blend(chain('skirtL',y),chain('skirtM',y),smooth(x,345,548));
 const cloth=blend(left,chain('skirtR',y),smooth(x,590,751));
 const boot=smooth(y,1060,1280)*smooth(x,344,424)*smooth(x,799,717);
 const leg=smooth(y,739,920)*smooth(x,483,592)*smooth(x,822,735);
 const hem=smooth(y,662,990)*smooth(x,192,310)*(1-Math.max(boot,leg));
 let w=blend(torso,cloth,hem);
 w=blend(w,chain('tail',y+(300-x)*.18),tail);
 return blend(w,chain('hair',y+Math.max(0,410-x)*.15),hair);
}
const save=(n,c)=>fs.writeFileSync(d+n+'.png',c.toBuffer('image/png')),parts=[];
function part(name,c){save('parts/'+name,c);parts.push({name,c,w:c.width,h:c.height})}
// Foreground first for ownership, reversed for Spine draw order.
const cuts=[
 ['head','head','M420 0H745V365L685 377 656 386 623 372 584 353 560 348 540 297 480 259 420 240Z'],
 ['arms','chest','M474 439Q470 403 508 398L542 421 593 505 710 503 758 493 777 538 763 569 536 573Z'],
 ['bodice','chest','M559 346L626 347 661 388 698 369 813 494 769 547 697 574 713 635 650 729 605 691 561 738 526 699 469 724 490 678 504 678 557 588 473 448 473 405 554 382Z'],
 ['tail','tail1','M0 927H185L248 857 375 880 399 873 304 1055 321 1072 202 1155 154 1232 190 1356 222 1400H0Z'],
 ['hair_back','hair1','M0 165H574L594 369 674 380 530 627 468 720 477 738 395 869 377 876 248 855 185 927H0Z'],
 ['leg_front','hip','M646 833L734 770 731 853 677 1048 665 1096 654 1300 669 1305 663 1396 681 1484 733 1536H601L590 1442 609 1404 612 1340 600 1302 615 1301 593 1152 618 1051 618 970 649 940Z'],
 ['leg_back','hip','M482 1173L532 1132 490 1301 504 1304 490 1400 496 1480 535 1536H420L423 1434 439 1397 441 1304 456 1292 464 1286Z'],
 ['skirt_left','skirtL','M0 570H550L519 903 551 950 445 1074 416 1170 327 1286 400 1233 465 1286 363 1367 398 1536H0Z'],
 ['skirt_right','skirtR','M702 580H1024V1536H777L770 1076 734 775Z'],
 ['lining','hip','M0 0H1024V1536H0Z']
];
const W=1024,H=1536,grid=24,owner=new Uint8Array(W*H).fill(255);
const ctx=C(W,H).getContext('2d'),masks=[];
for(const [i,[name,bone,path]] of cuts.entries()){
 ctx.clearRect(0,0,W,H);ctx.fill(new Path2D(path));
 const a=ctx.getImageData(0,0,W,H).data,mask=C(W,H),g=mask.getContext('2d'),im=g.createImageData(W,H);
 let l=W,t=H,right=0,b=0;
 for(let k=0;k<owner.length;k++)if(owner[k]===255&&a[4*k+3]>=128&&pixels[4*k+3]>3){
  owner[k]=i;const x=k%W,y=Math.floor(k/W);l=Math.min(l,x);t=Math.min(t,y);right=Math.max(right,x);b=Math.max(b,y);
  im.data[k*4+3]=255;
 }
 g.putImageData(im,0,0);
 const x=Math.floor((l-5)/grid)*grid,y=Math.floor((t-5)/grid)*grid;
 const w=Math.ceil((right+6-x)/grid)*grid,h=Math.ceil((b+6-y)/grid)*grid;
 const c=C(w,h),z=c.getContext('2d');
 for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++)z.drawImage(mask,dx-x,dy-y);
 z.globalCompositeOperation='source-in';z.drawImage(art,-x,-y);
 part(name,c);skin[name]={[name]:mesh({name,x,y,w,h,spacing:grid,weights:(x,y)=>weights(x,y,name)},B)};
 r.slots.unshift({name,bone,attachment:name});masks.push({name,x,y,w,h});
}
fs.writeFileSync(d+'parts/registration.json',JSON.stringify(masks,null,2));
r.slots.push({name:'blink',bone:'head'});skin.blink={};
// The two lids have different perspective. Register each socket separately.
// Reuse the original bangs and skin outside each small polygon.
for(const name of ['half','shut']){
 const c=C(480,224),g=c.getContext('2d');g.scale(4,4);g.translate(-576,-249);
 // Fit the reference lashes to the two original sockets, keeping the fringe
 // and eyebrow clear. Curves stay antialiased at the 4x attachment scale.
 const fill=(color,path)=>{g.fillStyle=color;g.fill(new Path2D(path))};
 fill('#ffcfbd','M583 260L596 257 606 262Q630 263 643 277L637 291 605 288 594 278Z M659 288L674 277 680 276 681 281 676 294 674 298 662 298Z');
 fill('#d5c4d0','M583 259L592 259 584 265Z M659 288L673 275 678 275 673 280Z');
  fill('#99849b','M679 278L683 276 693 281 679 294 674 298Z');
 if(name==='half'){
  fill('#fff8f6','M600 274L636 279 634 288Q611 288 600 274Z M662 291L677 286Q674 298 662 296Z');
  fill('#a59dae','M606 275L629 278Q629 289 618 286Q608 285 606 275Z M663 291L674 288Q671 298 664 295Z');
  fill('#211b2a','M616 277L619 277 618 282 615 281Z M667 290L670 290 669 294 667 294Z');
  fill('#0e0b12','M585 264L597 269 594 264 603 269Q627 270 638 279L635 278 640 282Q623 277 601 275L606 281Q596 277 585 264Z M660 292Q666 284 678 284L682 280 681 284 687 282 676 290 677 287Z');
 }else{
  fill('#0e0b12','M585 268L597 273 593 268 604 274Q614 278 632 280L639 284Q619 281 602 280L591 276 597 276Z M660 292Q668 294 677 287L682 283 681 287 686 285Q673 300 660 292Z');
 }
 part(name,c);skin.blink[name]={type:'region',x:636-B.head[1],y:B.head[2]-277,width:120,height:56};
}
pack(parts,C,save,d);
for(const ext of ['json','spine-json'])fs.writeFileSync(d+base+'.'+ext,JSON.stringify(r));
fs.writeFileSync(d+'preview/rig.js','window.rigData='+JSON.stringify({atlas:fs.readFileSync(d+base+'.atlas','utf8'),json:r,png:fs.readFileSync(d+base+'.png').toString('base64')})+';');
console.log({changed,masks});
