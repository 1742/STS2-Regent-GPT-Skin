import fs from 'node:fs';
import {createRequire} from 'node:module';
import {mesh,pack} from './mesh.mjs';
const {createCanvas:C,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
import * as original from './v019.mjs';
import * as regalia from './v040.mjs';
const hurtFit=process.argv.includes('--v041');
const alternate=hurtFit||process.argv.includes('--v040');
const portrait=alternate?regalia:original;
const calm=alternate||process.argv.includes('--v021');
const breeze=calm||process.argv.includes('--v020');
const nextRig=breeze||process.argv.includes('--v019');
const cel=process.argv.includes('--v018');
const D='assets/character/rig/'+(hurtFit?'v041':alternate?'v040':calm?'v021':breeze?'v020':nextRig?'v019':cel?'v018':'v017'),W=1024,H=1536,N=W*H;
for(const dir of ['parts','export','preview'])fs.mkdirSync(D+'/'+dir,{recursive:true});
const save=(p,c)=>fs.writeFileSync(D+'/'+p+'.png',c.toBuffer('image/png'));
const c=C(W,H),g=c.getContext('2d');
g.drawImage(await loadImage('assets/character/battle/'+(alternate?'v017':nextRig?'v016':cel?'v014':'v013')+'/source/idle.png'),0,0);
const src=g.getImageData(0,0,W,H).data,owner=new Int16Array(N).fill(-1);
const B={},bones=[];
function bone(n,p,x,y){
 if(nextRig&&portrait.joints[n])[x,y]=portrait.joints[n];
 B[n]=[p,2*x,2*y];bones.push({name:n,parent:p,x:p?2*x-B[p][1]:0,y:p?B[p][2]-2*y:0});
}
bone('root',undefined,300,762);
for(const b of [
 ['hip','root',310,327],['spine','hip',310,293],['chest','spine',311,225],['neck','chest',315,181],['head','neck',316,155],
 ['lock','head',295,149],['cape','chest',350,205],
 ['near_upper','chest',273,216],['near_elbow','near_upper',259,291],['near_hand','near_elbow',228,378],
 ['far_upper','chest',359,225],['far_elbow','far_upper',383,289],['far_hand','far_elbow',440,277],
 ['hair1','head',267,143],['hair2','hair1',196,222],['hair3','hair2',128,297],['hair4','hair3',88,372],
 ['tail1','hip',222,405],['tail2','tail1',118,459],['tail3','tail2',48,526],['tail4','tail3',47,601],
 ['left_panel','hip',271,355],['left_tip','left_panel',163,541],['right_panel','hip',365,330],['right_tip','right_panel',419,544],
 ['near_leg','root',271,376],['near_foot','near_leg',252,642],['far_leg','root',366,374],['far_foot','far_leg',354,642]
])bone(...b);
// Front to back. Hidden continuations are defined below.
const rows=[
 ['lock','lock','M293 148 Q309 158 304 193 C297 231 226 234 258 276 Q219 274 246 229 Q268 212 285 193Z'],
 ['head','head','M200 0H410V173L350 182 336 165 306 162 249 137 211 126Z'],
 ['near_hand','near_hand','M222 374L237 380 237 397 233 413 232 399 229 410 235 428 232 436 215 420 213 404Z'],
 ['near_cuff','near_elbow','M209 339L256 351 248 392 236 380 212 376Z'],
 ['near_sleeve','near_elbow','M250 283L280 294 251 359 220 343Z'],
 ['near_upper','near_upper','M268 192L287 215 281 245 281 299 251 290 256 224Z'],
 ['cape','cape','M343 185Q377 177 397 233L419 265 366 286 352 268 333 266Z'],
 ['far_hand','far_hand','M438 268L445 263 482 244 505 258 484 278 451 277 439 282Z'],
 ['far_cuff','far_elbow','M416 272L443 260 453 273 444 311 421 313 Q408 298 416 272Z'],
 ['far_sleeve','far_elbow','M376 273L420 269 420 307 375 309Z'],
 ['far_upper','far_upper','M356 211L387 236 386 310 365 308 350 264Z'],
 ['bodice','chest','M300 148L345 156 373 231 365 307 297 364 287 350 247 371 255 224 296 191Z'],
 ['hair','hair1','M0 0H390V200L345 184 304 171 253 231 217 361 191 419 174 415 156 416 147 428 108 426 78 446 0 450Z'],
 ['tail','tail1','M0 450L78 446 108 426 147 428 156 416 174 415 191 419 213 404 164 483 89 563 99 629 117 674H0Z'],
 ['near_boot','near_foot','M224 628L275 636 279 768H218Z'],
 ['far_boot','far_foot','M331 628L370 630 401 768H327Z'],
 ['near_leg','near_leg','M245 563L291 538 266 644 241 644Z'],
 ['far_leg','far_leg','M337 433L374 383 392 404 365 641 340 641Z'],
 ['left_panel','left_panel','M0 340H290L337 388 287 424 345 456 291 499 319 523 232 573 222 667 216 768H0Z'],
 ['right_panel','right_panel','M364 306L512 319V768H392L381 650 445 613 398 490 393 433Z'],
 ['lining','hip','M0 0H512V768H0Z']
];
if(cel){
 // Re-trace the curved hems, loose fringe and the gap between curls and tail.
 const contours={
 lock:'M294 151 Q303 159 306 176 C309 224 215 255 265 273 C235 292 219 250 256 227 Q300 197 294 151Z',
 head:'M211 0H403V158L355 152 344 151 334 171 307 164 249 134 211 121Z',
 near_cuff:'M211 342L256 344 252 391Q232 369 210 382Z',
 near_sleeve:'M247 281L277 287 250 355Q232 340 222 347Z',
 near_upper:'M264 194L291 207 276 294 245 285Z',
 cape:'M344 185Q371 181 384 219L419 268Q407 283 366 286L350 265 328 269Z',
 bodice:'M302 148L343 159 370 231 365 303 297 363 284 349 242 371 257 210 293 188Z',
 hair:'M0 0H390V199L345 187 303 174 253 231 209 383 200 414 158 415 132 427 96 428 73 445 64 451 0 454Z',
 tail:'M0 454L64 451 73 445 96 428 132 427 158 415 200 414 216 400 174 485 93 558 102 634 112 670H0Z',
 near_leg:'M245 565L290 540 265 644 243 644Z',
 far_leg:'M332 449L375 376 389 411 365 644 339 644Z',
 left_panel:'M84 339H287L333 381 Q280 412 344 457L283 501 314 523 235 567 220 660 213 759H82Z',
 right_panel:'M365 307L510 316V768H389L382 660Q411 646 446 617L398 493 389 426Z'
 };
 for(const row of rows)if(contours[row[0]])row[2]=contours[row[0]];
 bone('curl','hair3',106,334);
 bone('fringe','left_panel',224,548);
}
if(nextRig){
 for(const row of rows)row[2]=portrait.contours[row[0]];
 if(hurtFit){
  // Keep the outer bell of the sleeve with the wrist on the wider recoil.
  rows.find(r=>r[0]==='far_cuff')[2]='M376 280L401 256 424 273 427 325 411 351 404 380 374 401 369 355 357 331Z';
 }
 bone('curl','hair3',128,365);bone('fringe','left_panel',205,552);
}
if(breeze){
 bone('skirt','hip',278,348);
 bone('hem','skirt',274,535);
 if(calm)bone('upper_skirt','hip',278,322);
}
for(const [i,[,,path]] of rows.entries()){
 g.resetTransform();g.clearRect(0,0,W,H);g.scale(2,2);g.fill(new Path2D(path));
 const m=g.getImageData(0,0,W,H).data;
 for(let k=0;k<N;k++)if(owner[k]<0&&src[k*4+3]>=32&&m[k*4+3]>=128)owner[k]=i;
}
// Trace the skin/cloth boundary by hue inside the wrist windows. This also
// keeps narrow antialiased cuff tips off the stationary lining attachment.
const id=n=>rows.findIndex(r=>r[0]===n);
for(let k=0;k<N;k++){
 if(owner[k]<0)continue;
 const x=k%W/2,y=Math.floor(k/W)/2,red=src[4*k],blue=src[4*k+2];
 if(nextRig){owner[k]=id(portrait.refine(x,y,red,blue,rows[owner[k]][0]));continue}
 if(cel&&x<207&&y>394&&y<455){
  // Tail fins are darker than the loose silver curl tips.
  if(y<416&&red>144)owner[k]=id('hair');
  if(red<142||y>451)owner[k]=id('tail');
 }
 if(x>=413&&y>244&&y<316&&owner[k]!==id('cape')){
  owner[k]=x>449||(x>434&&red-blue>12)?id('far_hand'):id('far_cuff');
 }
 if(x>209&&x<240&&y>377&&y<438){
  if(red-blue>14)owner[k]=id('near_hand');
  else if(owner[k]===id('near_hand'))owner[k]=y<389?id('near_cuff'):id('left_panel');
 }
 if(!cel&&x>150&&x<186&&y>407&&y<422){
  owner[k]=red>143?id('hair'):id('tail');
 }
}
if(cel){
 // The new skirt curves across the old tail boundary. Follow the connected
 // tail silhouette below the fork instead of cutting across the hem.
 const stack=[...Array(W).keys()].map(x=>536*2*W+x).filter(k=>owner[k]>=0&&k%W<151);
 const tail=new Uint8Array(N);
 while(stack.length){
  const k=stack.pop();
  if(k<536*2*W||k>=N||tail[k]||owner[k]<0||k%W>420)continue;
  tail[k]=1;stack.push(k-1,k+1,k-W,k+W);
 }
 for(let k=0;k<N;k++){
  if(owner[k]<0)continue;
  const x=k%W/2,y=Math.floor(k/W)/2;
  if(y>=536&&x<212)owner[k]=id(tail[k]?'tail':'left_panel');
  if(y>564&&x>=212&&x<224)owner[k]=id('left_panel');
  if(y>500&&x>403)owner[k]=id('right_panel');
  if(y>655&&x>383&&x<403&&y<695)owner[k]=id('right_panel');
  if(y>410&&y<438&&x>188&&x<211)owner[k]=id('left_panel');
 }
}
if(nextRig)portrait.reconnect(owner,W);
// Paint joint interiors and cloth behind the hanging arm. Only pixels hidden
// by earlier slots are eligible, preserving the approved visible drawing.
const fills={
 bodice:[['#392f43','M273 208Q299 179 310 174L344 181 362 217 355 299 245 365Z'],['#ffdacb','M305 151H333V182H306Z']],
 hair:[['#c2b1c9','M249 126Q263 89 326 116L344 180 258 229Z']],
 near_upper:[['#362c40','M261 270L280 281 272 306 248 300Z']],
 near_sleeve:[['#362c40','M228 335L256 344 244 372 219 361Z']],
 far_upper:[['#3a3044','M351 223L384 224 399 286 370 295Z']],
 far_sleeve:[['#392e44','M401 275L430 269 435 298 402 303Z']],
 lining:[['#392d43','M260 347L361 324 425 597 213 627Z']],
 left_panel:[['#eee1e1','M209 410L258 361 271 383 221 453Z']],
 tail:[['#b7a5c0','M144 449L235 383 251 415 150 484Z']]
};
if(cel){
 fills.hair.push(['#b09bb3','M211 222Q260 157 294 163L277 255 211 299Z']);
 fills.bodice.push(['#392c40','M257 207L280 204 278 291 252 347 235 345Z']);
 fills.left_panel.push(['#ffeddf','M197 436L237 393 248 422 212 465Z']);
 fills.far_sleeve.push(['#392c40','M385 278L430 270 430 299 384 304Z']);
}
const smooth=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
function chain(names,axis,stops){
 let i=0;while(i<stops.length-2&&axis>stops[i+1])i++;
 const t=smooth((axis-stops[i])/(stops[i+1]-stops[i]));
 return {[names[i]]:1-t,[names[i+1]]:t};
}
function weights(name,b,x,y){
 if(breeze&&['left_panel','right_panel','lining'].includes(name)){
  // Carry the lining with both hems, keeping the belt and wrist backing fixed.
  // Keep the leg openings and boot silhouettes stationary. The loose
  // outer fabric takes the wind while the centre stays tucked in.
  const loose=Math.max(smooth((218-x)/83),smooth((x-345)/65));
  const t=loose*smooth((y-395)/205),tip=smooth((y-523)/177);
  const side=name==='lining'?null:b.replace('panel','tip');
  const extra=side ? .14*t*tip : 0;
  const w={hip:1-t,skirt:t*(1-tip),hem:t*tip-extra};
  if(calm){
   // The first folds follow the wind just before the hem. Pin the belt,
   // fade back to the leg openings, and leave the wrist backing covered.
   const rise=smooth((y-322)/65);
   const lower=1-smooth((y-442)/156);
   const wrist=1-smooth((240-x)/43)*smooth((y-351)/56);
   const leg=1-smooth((y-351)/39)*smooth((x-257)/39)*(1-smooth((x-354)/25));
   const upper=w.hip*rise*lower*wrist*leg;
   w.hip-=upper;w.upper_skirt=upper;
  }
  if(side)w[side]=extra;
  if(calm){
   // The illustration spans several attachments at each slit. Bind a narrow
   // collar around the visible leg to its bone, with a soft transition back
   // to the animated cloth beyond the linework (half-size tracing units).
   const pin=(leg,left,right,top)=>{
    const distance=Math.max(left-x,x-right,top-y,y-686,0);
    const amount=1-smooth(distance/38);
    if(!amount)return;
    for(const bone of Object.keys(w))w[bone]*=1-amount;
    w[leg]=amount;
   };
   const calf=smooth((y-465)/120);
   const left=alternate?257+5*calf:284-9*calf;
   const right=alternate?329-17*calf:360-36*calf;
   pin('far_leg',left,right,alternate?410:378);
   pin('near_leg',197,250,600);
  }
  return w;
 }
 if(nextRig&&name==='hair'){
  const free=breeze?smooth((235-63*smooth((y-300)/130)-x)/115):smooth((235-x)/115);
  const mix=chain(['head','hair1','hair2','hair3','hair4'],y,[152,202,270,350,438]);
  const curl=smooth((175-x)/75)*smooth((y-320)/95);
  const w=Object.fromEntries(Object.entries(mix).map(([n,v])=>[n,v*free*(1-curl)]));
  w.curl=free*curl;
  for(const [n,v] of Object.entries(chain(['head','chest','hip'],y,[153,225,387])))w[n]=(w[n]||0)+v*(1-free);
  return w;
 }
 if(cel&&name==='hair'){
  const w=smooth((180-x)/100)*smooth((y-320)/79);
  const mix=chain(['head','hair1','hair2','hair3','hair4'],y+Math.max(0,250-x)*.16,[150,195,257,344,430]);
  return {...Object.fromEntries(Object.entries(mix).map(([n,v])=>[n,v*(1-w)])),curl:w};
 }
 if((cel||nextRig)&&name==='left_panel'){
  const w=smooth((x-125)/75)*smooth((y-535)/120);
  const mix=chain(['hip','left_panel','left_tip'],y,[355,490,690]);
  return {...Object.fromEntries(Object.entries(mix).map(([n,v])=>[n,v*(1-w)])),fringe:w};
 }
 if(name==='hair')return chain(['head','hair1','hair2','hair3','hair4'],y+Math.max(0,250-x)*.22,[155,201,263,338,425]);
 if(nextRig&&name==='tail')return chain(['hip','tail1','tail2','tail3','tail4'],y,[434,472,535,605,700]);
 if(name==='tail')return chain(['hip','tail1','tail2','tail3','tail4'],y,[402,438,490,555,648]);
 if(name==='bodice')return chain(['neck','chest','spine','hip'],y,[168,223,283,333]);
 if(name.endsWith('_panel'))return chain(['hip',b,b.replace('panel','tip')],y,[355,490,690]);
 if(name==='lock')return chain(['head','lock'],y,[170,243]);
 return {[b]:1};
}
const pieces=[],skin={},slots=[];
function add(name,b,canvas,x,y,slot=name){
 const p={name,c:canvas,x,y,w:canvas.width,h:canvas.height,spacing:calm&&['left_panel','right_panel','lining'].includes(slot)?16:38,weights:(u,v)=>weights(slot,b,u/2,v/2)};
 pieces.push(p);save('parts/'+name,canvas);
 (skin[slot]??={})[name]=mesh(p,B);
}
for(let i=rows.length-1;i>=0;i--){
 const [name,b]=rows[i],im=g.createImageData(W,H),buf=new Uint32Array(im.data.buffer),pixels=new Uint32Array(src.buffer);
 let edge=[],l=W,r=0,t=H,f=0;
 for(let k=0;k<N;k++)if(owner[k]===i){
  buf[k]=pixels[k];
  if([1,-1,W,-W].some(d=>owner[k+d]>=0&&owner[k+d]<i))edge.push(k);
 }
 // Extend seam colours beneath adjacent foreground pieces, including wrists.
 for(let step=0;step<(nextRig?13:22);step++){
  const next=[];
  for(const k of edge)for(const d of [1,-1,W,-W]){
   const q=k+d;if(owner[q]>=0&&owner[q]<i&&!buf[q]){buf[q]=buf[k]|0xff000000;next.push(q)}
  }
  edge=next;
 }
 g.resetTransform();g.clearRect(0,0,W,H);g.scale(2,2);
 for(const [color,path] of (nextRig?portrait.fills:fills)[name]||[]){g.fillStyle=color;g.fill(new Path2D(path))}
 const paint=new Uint32Array(g.getImageData(0,0,W,H).data.buffer);
 for(let k=0;k<N;k++){
  if(!buf[k]&&owner[k]>=0&&owner[k]<i&&paint[k]>>>24)buf[k]=paint[k];
  if(nextRig&&owner[k]>=0&&owner[k]<i)buf[k]=portrait.underpaint(name,k%W/2,(k/W|0)/2,rows[owner[k]][0])??buf[k];
  if(buf[k]){const x=k%W,y=k/W|0;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);f=Math.max(f,y)}
 }
 if(r<l)throw Error(name);
 l-=2;t-=2;const tile=C(r-l+3,f-t+3);tile.getContext('2d').putImageData(im,-l,-t);
 add(name,b,tile,l,t);slots.push({name,bone:b,attachment:name});
 if(name==='head'){
  if(nextRig)portrait.lids(C,add,Path2D);else for(const [state,k] of [['half',.55],['closed',1]]){
   const lid=C(100,44),a=lid.getContext('2d');a.translate(-614,-252);
   for(const [x,y,w] of (cel?[[640,272,20],[685,279,11]]:[[640,272,19],[684,278,10]])){
    const v=y-9+17*k;
    a.fillStyle=cel?'#ffdbc6':'#ffdccf';a.beginPath();a.moveTo(x-w-5,y-9);a.quadraticCurveTo(x,y-23,x+w+2,y-12);a.lineTo(x+w+1,v+1);a.quadraticCurveTo(x,v+7,x-w-1,v);a.fill();
    a.strokeStyle='#35293d';a.lineWidth=3;a.beginPath();a.moveTo(x-w,v-2);a.quadraticCurveTo(x,v+3,x+w-1,v-2);a.stroke();
   }
   add(state,'head',lid,614,252,'lids');
  }
  slots.push({name:'lids',bone:'head'});
 }
}
pack(pieces,C,save,D,5);
const tracks={},steps=nextRig?80:96;
function wave(n,type,amp,phase=0,cycles=2){
 (tracks[n]??={})[type]=Array.from({length:steps+1},(_,i)=>{
  const v=+(amp*Math.sin(2*Math.PI*cycles*i/steps+phase)).toFixed(5);
  return {time:i/10,...(type==='rotate'?{value:v}:{x:0,y:v})};
 });
}
if(nextRig)portrait.motion(wave);else {
wave('chest','translate',6);wave('chest','rotate',.36,.4);
wave('neck','translate',1.3,-.3);wave('head','rotate',.65,-.65);
wave('lock','rotate',1.1,-1);wave('cape','rotate',.7,-.35);
wave('near_upper','rotate',.7,-.4);wave('near_elbow','rotate',-.8,-.55);wave('near_hand','rotate',1,-.95);
wave('far_upper','rotate',.7,.1);wave('far_elbow','rotate',3.3,-.45);wave('far_hand','rotate',-1.9,-.83);
for(let i=1;i<=4;i++){
 wave('hair'+i,'rotate',.35+i*.24,-i*.49);
 wave('tail'+i,'rotate',.4+i*.42,-i*.51,1);
}
for(const [n,a,p] of [['left_panel',.55,-.7],['left_tip',.9,-1.1],['right_panel',-.45,-.8],['right_tip',-.75,-1.3]])wave(n,'rotate',a,p);
if(cel){wave('curl','rotate',2.2,-2.5);wave('fringe','rotate',1.15,-1.6)}
}
if(breeze){
 // The outer curls trail the roots. A slower secondary gust varies the two
 // breath cycles without changing the pose, eyes, hand or tail tracks.
 for(const [n,a,lag] of [
  ['hair1',2.7,.38],['hair2',3.3,.73],['hair3',3.1,1.13],
  ['hair4',2.6,1.57],['curl',5.3,1.92],['lock',1.15,.68],
  ['skirt',2.65,.91],['hem',2.15,1.42]
 ]){
  wave(n,'rotate',a,-lag);
  for(const key of tracks[n].rotate){
   const t=Math.PI*key.time/4;
   key.value=+(key.value+a*(.23*Math.sin(t-lag)+.12*Math.sin(4*t-lag*1.5))).toFixed(5);
  }
 }
}
const attachment=[{time:0}];
for(const t of (nextRig?[1.85,5.35,5.75]:[1.85,5.65,8.55]))for(const [dt,name] of [[0,'half'],[.05,'closed'],[.15,'half'],[.2,null]])attachment.push({time:+(t+dt).toFixed(2),name});
if(calm){
 wave('upper_skirt','rotate',2.5,-.58);
 tracks.upper_skirt.translate=tracks.upper_skirt.rotate.map(({time,value})=>({
  time,x:+(2.4*value).toFixed(5),y:0
 }));
 // Five 4.8 s breaths meet three unchanged 8 s wind/blink cycles at 24 s.
 for(const timelines of Object.values(tracks))for(const [type,keys] of Object.entries(timelines)){
  const repeat=offset=>keys.slice(1).map(k=>({...k,time:+(k.time+offset).toFixed(2)}));
  timelines[type]=[...keys,...repeat(8),...repeat(16)];
 }
 const blinks=attachment.slice(1);
 for(const offset of [8,16])for(const key of blinks)attachment.push({...key,time:+(key.time+offset).toFixed(2)});
 for(const [bone,type,amp,phase] of [
  ['chest','translate',6,0],['neck','translate',1.2,-.38],
  ['chest','rotate',.345,.35],['head','rotate',.6375,-.64]
 ]){
  tracks[bone][type]=Array.from({length:241},(_,i)=>{
   const v=+(amp*Math.sin(2*Math.PI*i/48+phase)).toFixed(5);
   return {time:i/10,...(type==='rotate'?{value:v}:{x:0,y:v})};
  });
 }
}
const data={skeleton:{spine:'4.2.43',images:'../parts/',x:-600,y:-12,width:W,height:H},bones,slots,skins:[{name:'default',attachments:skin}],animations:{idle_loop:{bones:tracks,slots:{lids:{attachment}}}}};
if(alternate)bones.push({name:'orb_anchor',parent:'far_hand',x:60,y:38});
for(const ext of ['json','spine-json'])fs.writeFileSync(D+'/export/regent-study.'+ext,JSON.stringify(data));
console.log(bones.length,slots.length,pieces.length);
