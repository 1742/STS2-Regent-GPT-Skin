import {idleDir,rigDir,outfit} from '../rig/paths.mjs';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {mesh,pack} from './mesh.mjs';
const {createCanvas:C,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
import * as original from './v019.mjs';
import * as regalia from './v040.mjs';
const flat=process.argv.includes('--flat');
const hurtFit=flat||process.argv.includes('--v041');
const alternate=hurtFit||process.argv.includes('--v040');
const portrait=alternate?regalia:original;
// Both approved outfits use the 24-second idle and matching skirt mesh.
const D=flat?'build/astra-c/cut':(hurtFit?rigDir(true):idleDir(alternate)).slice(0,-1),W=1024,H=1536,N=W*H;
for(const dir of ['parts','export'])fs.mkdirSync(D+'/'+dir,{recursive:true});
const save=(p,c)=>fs.writeFileSync(D+'/'+p+'.png',c.toBuffer('image/png'));
const c=C(W,H),g=c.getContext('2d');
g.drawImage(await loadImage(flat?(process.argv.includes('--merchant-v005')?'assets/character/astra/merchant/v005/source/idle.png':'assets/character/astra/battle/style-c/source/idle.png'):outfit(alternate)+'battle/'+(alternate?'v017':'v016')+'/source/idle.png'),0,0);
const src=g.getImageData(0,0,W,H).data,owner=new Int16Array(N).fill(-1);
const B={},bones=[];
function bone(n,p,x,y){
 if(portrait.joints[n])[x,y]=portrait.joints[n];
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
 ['lock','lock'],
 ['head','head'],
 ['near_hand','near_hand'],
 ['near_cuff','near_elbow'],
 ['near_sleeve','near_elbow'],
 ['near_upper','near_upper'],
 ['cape','cape'],
 ['far_hand','far_hand'],
 ['far_cuff','far_elbow'],
 ['far_sleeve','far_elbow'],
 ['far_upper','far_upper'],
 ['bodice','chest'],
 ['hair','hair1'],
 ['tail','tail1'],
 ['near_boot','near_foot'],
 ['far_boot','far_foot'],
 ['near_leg','near_leg'],
 ['far_leg','far_leg'],
 ['left_panel','left_panel'],
 ['right_panel','right_panel'],
 ['lining','hip']
];
{
 for(const row of rows)row[2]=portrait.contours[row[0]];
 if(flat){
  const paths={
   head:'M193 0H370V155L330 150 310 167 270 153 214 136Z',
   near_hand:'M189 398Q202 398 205 407L210 424L206 449L202 451L207 465L184 452L178 428Z',
   near_cuff:'M195 316L229 298 250 304L249 330 255 372 223 387 220 418 204 412 164 394Z',
   cape:'M325 191Q347 192 354 210L367 225 363 239 329 218Z',
   near_leg:'M205 629L234 626 229 675 209 678Z',
   far_leg:'M274 455L304 414 321 461 310 550 302 670 281 669 270 593 279 538Z'
  };
  for(const row of rows)if(paths[row[0]])row[2]=paths[row[0]];
 }
 if(hurtFit){
  // Keep the outer bell of the sleeve with the wrist on the wider recoil.
  rows.find(r=>r[0]==='far_cuff')[2]='M376 280L401 256 424 273 427 325 411 351 404 380 374 401 369 355 357 331Z';
 }
 bone('curl','hair3',128,365);bone('fringe','left_panel',205,552);
}
{
 bone('skirt','hip',278,348);
 bone('hem','skirt',274,535);
 bone('upper_skirt','hip',278,322);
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
 owner[k]=id(portrait.refine(x,y,red,blue,rows[owner[k]][0]));
}
portrait.reconnect(owner,W);
// Paint joint interiors and cloth behind the hanging arm. Only pixels hidden
// by earlier slots are eligible, preserving the approved visible drawing.
const smooth=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
function chain(names,axis,stops){
 let i=0;while(i<stops.length-2&&axis>stops[i+1])i++;
 const t=smooth((axis-stops[i])/(stops[i+1]-stops[i]));
 return {[names[i]]:1-t,[names[i+1]]:t};
}
function weights(name,b,x,y){
 if(['left_panel','right_panel','lining'].includes(name)){
  // Carry the lining with both hems, keeping the belt and wrist backing fixed.
  // Keep the leg openings and boot silhouettes stationary. The loose
  // outer fabric takes the wind while the centre stays tucked in.
  const loose=Math.max(smooth((218-x)/83),smooth((x-345)/65));
  const t=loose*smooth((y-395)/205),tip=smooth((y-523)/177);
  const side=name==='lining'?null:b.replace('panel','tip');
  const extra=side ? .14*t*tip : 0;
  const w={hip:1-t,skirt:t*(1-tip),hem:t*tip-extra};
  {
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
  {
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
 if(name==='hair'){
  const free=smooth((235-63*smooth((y-300)/130)-x)/115);
  const mix=chain(['head','hair1','hair2','hair3','hair4'],y,[152,202,270,350,438]);
  const curl=smooth((175-x)/75)*smooth((y-320)/95);
  const w=Object.fromEntries(Object.entries(mix).map(([n,v])=>[n,v*free*(1-curl)]));
  w.curl=free*curl;
  for(const [n,v] of Object.entries(chain(['head','chest','hip'],y,[153,225,387])))w[n]=(w[n]||0)+v*(1-free);
  return w;
 }
 if(name==='tail')return chain(['hip','tail1','tail2','tail3','tail4'],y,[434,472,535,605,700]);
 if(name==='bodice')return chain(['neck','chest','spine','hip'],y,[168,223,283,333]);
 if(name==='lock')return chain(['head','lock'],y,[170,243]);
 return {[b]:1};
}
const pieces=[],skin={},slots=[];
// The action atlases use fixed UV slots. Fit the newly traced tiles to the
// original two-pixel gutters, never allowing a crop to spill into another slot.
const template=flat?JSON.parse(fs.readFileSync(rigDir(true)+'export/regent-study.json')):null;
function add(name,b,canvas,x,y,slot=name){
 const p={name,c:canvas,x,y,w:canvas.width,h:canvas.height,spacing:['left_panel','right_panel','lining'].includes(slot)?16:38,weights:(u,v)=>weights(slot,b,u/2,v/2)};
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
 for(let step=0;step<13;step++){
  const next=[];
  for(const k of edge)for(const d of [1,-1,W,-W]){
   const q=k+d;if(owner[q]>=0&&owner[q]<i&&!buf[q]){buf[q]=buf[k]|0xff000000;next.push(q)}
  }
  edge=next;
 }
 g.resetTransform();g.clearRect(0,0,W,H);g.scale(2,2);
 for(const [color,path] of portrait.fills[name]||[]){g.fillStyle=color;g.fill(new Path2D(path))}
 const paint=new Uint32Array(g.getImageData(0,0,W,H).data.buffer);
 for(let k=0;k<N;k++){
  if(!buf[k]&&owner[k]>=0&&owner[k]<i&&paint[k]>>>24)buf[k]=paint[k];
  if(owner[k]>=0&&owner[k]<i)buf[k]=portrait.underpaint(name,k%W/2,(k/W|0)/2,rows[owner[k]][0])??buf[k];
  if(buf[k]){const x=k%W,y=k/W|0;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);f=Math.max(f,y)}
 }
 if(r<l)throw Error(name);
 l-=2;t-=2;const tile=C(r-l+3,f-t+3);tile.getContext('2d').putImageData(im,-l,-t);
 if(flat){
  const a=template.skins[0].attachments[name][name],v=a.vertices;
  const [,bx,by]=B[template.bones[v[1]].name];
  const x=Math.round(bx+v[2]),y=Math.round(by-v[3]),w=a.width,h=a.height;
  const fitted=C(w,h),fg=fitted.getContext('2d');
  const axis=(u,z,origin,size)=>{
   const start=Math.max(u-origin,0),end=Math.min(u+z-origin,size);
   return [start,end-start];
  };
  const [dx,dw]=axis(l,tile.width,x,w),[dy,dh]=axis(t,tile.height,y,h);
  fg.drawImage(tile,dx,dy,dw,dh);
  add(name,b,fitted,x,y);slots.push({name,bone:b,attachment:name});
  if(name==='head'){portrait.lids(C,add,Path2D);slots.push({name:'lids',bone:'head'});}
  continue;
 }
 add(name,b,tile,l,t);slots.push({name,bone:b,attachment:name});
 if(name==='head'){
  portrait.lids(C,add,Path2D);
  slots.push({name:'lids',bone:'head'});
 }
}
pack(pieces,C,save,D,5);
const tracks={},steps=80;
function wave(n,type,amp,phase=0,cycles=2){
 (tracks[n]??={})[type]=Array.from({length:steps+1},(_,i)=>{
  const v=+(amp*Math.sin(2*Math.PI*cycles*i/steps+phase)).toFixed(5);
  return {time:i/10,...(type==='rotate'?{value:v}:{x:0,y:v})};
 });
}
portrait.motion(wave);
{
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
for(const t of [1.85,5.35,5.75])for(const [dt,name] of [[0,'half'],[.05,'closed'],[.15,'half'],[.2,null]])attachment.push({time:+(t+dt).toFixed(2),name});
{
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
if(flat)data.animations.hurt=template.animations.hurt;
if(alternate)bones.push({name:'orb_anchor',parent:'far_hand',x:60,y:38});
for(const ext of ['json','spine-json'])fs.writeFileSync(D+'/export/regent-study.'+ext,JSON.stringify(data));
console.log(bones.length,slots.length,pieces.length);
