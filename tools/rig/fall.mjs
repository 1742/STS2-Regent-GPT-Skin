import fs from 'node:fs';
import {createRequire} from 'node:module';
import {pack} from './mesh.mjs';
const {createCanvas:C,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
export const dir='assets/character/rig/v013',base=dir+'/export/regent-study';
for(const n of ['parts','export','preview'])fs.mkdirSync(dir+'/'+n,{recursive:true});
const src=async n=>loadImage('assets/character/rig/v010/parts/'+n+'.png');
import {pose} from './fall-pose.mjs';
export {pose};
const rad=Math.PI/180;
const dark='#382d40',mid='#49394f',grey='#b3a1ba',white='#fff2e6',skin='#ffd0bb',shade='#dea69b';
const parts=[];
function part(name,x,y,w,h,paint,grid=1){
 const c=C(w*2,h*2),g=c.getContext('2d');g.scale(2,2);g.translate(-x,-y);
 const fill=(color,d)=>{g.fillStyle=color;g.fill(new Path2D(d))};
 paint(g,fill);parts.push({name,x,y,w:c.width,h:c.height,c,grid});
}
function art(name,x,y,img,grid=1){part(name,x,y,img.width/2,img.height/2,g=>g.drawImage(img,x,y,img.width/2,img.height/2),grid)}
art('hair',0,120,await src('hair_back'),12);
art('tail',12,420,await src('tail'),10);
part('lining',-165,-13,334,443,(_,f)=>{
 f(dark,'M-30 0L45 0 163 281 112 329 129 398 82 384 66 344 -108 421 -160 308Z');
 f(grey,'M43 0L165 279 126 296 93 213 128 396 104 382Z');
 f(white,'M40 0L145 200 117 187 164 279 96 239Z');
 f(white,'M-48 345Q146 302 96 266Q75 253 31 269Q117 252 102 282Q94 312 -48 345M-48 337Q136 290 78 266Q128 287 -48 337');
 for(const [x,y,r] of [[74,211,10],[60,244,14],[96,239,5],[-25,344,8],[9,310,6]]){_.save();_.translate(x,y);_.scale(r,r);f(white,'M0 -1Q.1 -.1 .7 0Q.1 .1 0 1Q-.1 .1 -.7 0Q-.1 -.1 0 -1');_.restore()}
},10);
function limb(name,far,thigh){
 part(name,-40,-32,80,thigh?265:219,(_,f)=>{
 f(far?'#e8b3a3':skin,thigh?'M-38 0Q0 -52 38 0L26 201C26 235 -26 235 -26 201Z':'M-26 0C-26 -34 26 -34 26 0L14 185H-14Z');
 if(thigh){f(shade,'M-38 0L38 0 30 82 -28 140Z');f(dark,'M-34 92L33 78 32 88 -33 103Z');f(grey,'M1 78L10 88 1 99 -8 89Z')}
 });
}
limb('rearThigh',true,true);limb('rearShin',true,false);
const leg=await src('leg_front');
function boot(n){part(n,288,647,84,121,g=>g.drawImage(leg,288,372,84,396))}
boot('rearBoot');
function arm(n,upper,far){
 part(n,-26,-23,52,upper?143:132,(_,f)=>{
 f(far?dark:mid,upper?'M-22 0C-22 -29 22 -29 22 0L16 94Q0 132 -16 94Z':'M-17 0Q0 -33 17 0L14 101H-14Z');
 f('#302536',upper?'M-21 16L-5 51 8 44 -14 89Z':'M-16 9L5 66 -13 85Z');
 if(!upper){f(white,'M-21 65L21 65 16 101 -16 101Z');f(grey,'M0 71L8 82 0 93 -8 82Z')}
 });
}
arm('farUpper',true,true);arm('farLower',false,true);
part('palm',-17,-16,89,34,(_,f)=>{
 f(skin,'M-14 -8L10 -12Q15 0 29 2L53 6Q65 9 61 12L40 9 69 15Q69 17 64 16L39 13 54 16H21Q9 13 -6 15Z');
 f(shade,'M-14 -8L10 -12 13 -6 -9 0 -6 15Z M31 10L54 15 43 15Z');
});
part('torso',229,148,135,221,(_,f)=>{
 f(dark,'M285 151H309L313 180 343 198Q369 227 345 254L345 335 284 362 249 339 277 294 240 222Q234 197 278 187Z');
 f(mid,'M251 212L311 233 283 284 276 265Z');f(grey,'M310 180L324 202 313 215 300 201Z');f(dark,'M310 191L317 201 313 208 306 201Z');
});
const bodice=await src('bodice_open');
part('cape',307,180,106,95,g=>{g.clip(new Path2D('M313 203L351 182 409 248 384 271 325 247Z'));g.drawImage(bodice,228,168,180,204)});
limb('frontThigh',false,true);limb('frontShin',false,false);boot('boot');
part('train',-196,-8,259,431,(_,f)=>{
 f(grey,'M-43 0L52 0 10 129 -107 213 -79 252 -145 329 -109 361 -128 418 -168 380 -161 300 -193 283Z');
 f(white,'M-34 1L49 0 -57 130 12 95 -12 145 -188 282 -117 178Z M-166 311L-80 244 -107 213 -17 156 -63 252 -139 333 -111 362 -129 410Z');
 f('#d1bed0','M-38 0L1 0 -61 107 -35 57 -127 192Z M-106 215L-21 160 -82 246Z');
 f(grey,'M-171 269L-91 188 -97 188 -84 168 -80 176 -16 144 -78 181 -88 197 -92 192Z');
 f(white,'M-86 176L-82 181 -88 189 -92 185Z');
},12);
part('fold',-127,-6,191,375,(_,f)=>{
 f('#bbaac1','M-34 0L57 0 34 242 -119 355 -72 246Z');
 f(white,'M-21 0L55 0 18 134 33 121 34 237 -117 352 -49 228 -69 238Z');
 f('#d3c2d1','M32 40L-30 207 17 155 -57 260 -47 226Z');
 f(grey,'M-85 298L31 204 -87 303Z');
},9);
part('belt',233,292,129,81,(_,f)=>{
 f(dark,'M263 301L342 295 355 324 326 365 284 342 238 358Z');
 f(grey,'M241 340L351 307 355 318 235 363Z M259 340L282 313 304 340 282 367Z');
 f(dark,'M268 340L282 323 296 340 282 357Z');f(white,'M282 330L285 337 290 340 285 343 282 350 279 343 274 340 279 337Z');
});
arm('nearUpper',true,false);arm('nearLower',false,false);
part('chestHand',-5,-33,66,56,(_,f)=>{
 f(skin,'M-4 -12L8 -14 22 -29Q27 -32 26 -26L21 -15 47 -24Q54 -25 49 -19L33 -10 55 -15Q61 -14 56 -10L35 -1 54 -3Q59 -1 54 2L33 8 46 10Q51 14 44 15L20 14 -4 11Z');
 f(shade,'M-4 -12L4 -13 1 11 -4 11Z');
});
art('head',216,-12,await src('head'));
const shut=await src('shut');part('eyes',288,124.5,60,28,g=>g.drawImage(shut,288,124.5,60,28));
const save=(n,c)=>fs.writeFileSync(dir+'/'+n+'.png',c.toBuffer('image/png'));
const attachments={},deform={},die={bones:{},attachments:{default:deform},slots:{eyes:{attachment:[{time:.19,name:'eyes'}]}}};
const rig={skeleton:{spine:'4.2.43',images:'../parts/'},bones:[{name:'root'}],slots:[],skins:[{name:'default',attachments}],animations:{die}};
const round=x=>+x.toFixed(4),world=([x,y])=>[round(2*(x-300)),round(2*(766-y))];
const frames=Array.from({length:85},(_,i)=>[round(i/50),pose(i/50)]);
// The far forearm crosses the chest until it has cleared the silhouette.
die.drawOrder=[
 {time:0,offsets:[{slot:'farLower',offset:7},{slot:'palm',offset:10}] },
 {time:.16,offsets:[{slot:'farLower',offset:7},{slot:'palm',offset:7}]},{time:.36}
];
for(const {name:n,x,y,w,h,c,grid:k} of parts){
 save('parts/'+n,c);
 const slot={name:n,bone:'root'};if(n!=='eyes')slot.attachment=n;rig.slots.push(slot);
 if(k===1){
  slot.bone=n;rig.bones.push({name:n,parent:'root'});
  attachments[n]={[n]:{width:w,height:h}};
  const track=die.bones[n]={translate:[],rotate:[],scale:[]};let prev=0;
  for(const [time,p] of frames){
   const fn=p[n],a=fn(0,0),b=fn(1,0),d=fn(0,1),[X,Y]=world(fn(x+w/4,y+h/4));
   let angle=Math.atan2(a[1]-b[1],b[0]-a[0])/rad;
   while(angle-prev>180)angle-=360;while(angle-prev< -180)angle+=360;prev=angle;
   track.translate.push({time,x:X,y:Y});track.rotate.push({time,value:round(angle)});
   track.scale.push({time,x:round(Math.hypot(b[0]-a[0],b[1]-a[1])),y:round(Math.hypot(d[0]-a[0],d[1]-a[1]))});
  }
  // Keep the assembled standing pose visible when the editor opens in setup mode.
  const bone=rig.bones.at(-1);
  Object.assign(bone,{x:track.translate[0].x,y:track.translate[0].y,rotation:track.rotate[0].value,
   scaleX:track.scale[0].x,scaleY:track.scale[0].y});
  for(const f of track.translate){f.x=round(f.x-bone.x);f.y=round(f.y-bone.y)}
  for(const f of track.rotate)f.value=round(f.value-bone.rotation);
  for(const f of track.scale){f.x/=bone.scaleX;f.y/=bone.scaleY}
  continue;
 }
 const uvs=[],triangles=[],indices=new Map();
 function vertex(i,j){indices.set(j*(k+1)+i,uvs.length/2);uvs.push(i/k,j/k)}
 for(let i=0;i<k;i++)vertex(i,0);
 for(let j=0;j<k;j++)vertex(k,j);
 for(let i=k;i>0;i--)vertex(i,k);
 for(let j=k;j>0;j--)vertex(0,j);
 for(let j=1;j<k;j++)for(let i=1;i<k;i++)vertex(i,j);
 for(let j=0;j<k;j++)for(let i=0;i<k;i++){
  const q=j*(k+1)+i,[a,b,c,d]=[q,q+1,q+k+1,q+k+2].map(z=>indices.get(z));triangles.push(a,c,b,b,c,d);
 }
 const points=p=>Array.from(indices.values()).flatMap(i=>world(p[n](x+w*uvs[2*i]/2,y+h*uvs[2*i+1]/2)));
 const vertices=points(frames[0][1]);
 attachments[n]={[n]:{type:'mesh',width:w,height:h,uvs,triangles,vertices,hull:4*k}};
 deform[n]={[n]:{deform:frames.map(([time,p])=>({time,vertices:points(p).map((v,i)=>round(v-vertices[i]))}))}};
}
// A curled hand resting on the opposite sleeve opens as the arms separate.
part('restFingers',-16,-21,78,45,(_,f)=>{
 f(skin,'M-12 -12L12 -13 26 -8 43 -12Q49 -12 45 -7L35 -3 53 -4Q58 -2 53 1L35 4 51 6Q55 9 50 10L30 10 42 15Q44 19 39 18L18 13 -12 12Z');
});
save('parts/restFingers',parts.at(-1).c);
attachments.palm.restFingers={width:156,height:90,x:-43,y:3};
rig.slots.find(s=>s.name==='palm').attachment='restFingers';
// Fingers emerge gradually from behind the crossed sleeve.
die.slots.palm={attachment:[{time:0,name:'restFingers'},{time:.18,name:'palm'}]};
pack(parts,C,save,dir);
fs.writeFileSync(base+'.json',JSON.stringify(rig));
