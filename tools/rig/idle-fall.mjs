import fs from 'node:fs';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {pose} from './fall-pose.mjs';
import {pack} from './mesh.mjs';
const {createCanvas:C,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const root='assets/character/rig/',old=root+'v010/',fall=root+'v013/';
export const dir=root+'v014',base=dir+'/export/regent-study',phase=4;
for(const sub of ['parts','export','preview'])fs.mkdirSync(dir+'/'+sub,{recursive:true});
const read=p=>fs.readFileSync(p,'utf8'),json=p=>JSON.parse(read(p));
const a=json(old+'export/regent-study.json'),b=json(fall+'export/regent-study.json');
const atlas=new S.TextureAtlas(read(old+'export/regent-study.atlas'));
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(a),s=new S.Skeleton(data);
s.setToSetupPose();data.findAnimation('idle_loop').apply(s,-1,phase,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);s.updateWorldTransform(S.Physics.update);
const parts=[],skin=b.skins[0].attachments,die=b.animations.die,def=die.attachments.default;
const save=(n,c)=>fs.writeFileSync(dir+'/'+n+'.png',c.toBuffer('image/png'));
async function texture(path,name,mask){
 const img=await loadImage(path+'.png'),c=C(img.width,img.height),g=c.getContext('2d');
 if(mask)g.clip(new Path2D(mask));g.drawImage(img,0,0);save('parts/'+name,c);
 parts.push({name,c,w:c.width,h:c.height});
}
for(const file of fs.readdirSync(fall+'parts'))await texture(fall+'parts/'+file.slice(0,-4),file.slice(0,-4));
// The original lining has holes for the standing legs. Extend the dark fabric
// behind them and keep the embroidered portions in their original coordinates.
const backing=parts.find(q=>q.name==='lining'),bg=backing.c.getContext('2d');
bg.clearRect(0,0,backing.w,backing.h);bg.fillStyle='#352939';
bg.fill(new Path2D('M270 26H440L525 656 110 868 10 642Z'));
bg.save();bg.translate(46,-280);
bg.clip(new Path2D('M355 705L459 650 464 943 341 979Z M219 802L281 776 301 935 180 973Z'));
bg.drawImage(await loadImage(old+'parts/lining.png'),0,0);bg.restore();save('parts/lining',backing.c);
const id=n=>'idle_'+n,round=x=>+x.toFixed(4),sat=x=>Math.max(0,Math.min(1,x)),ease=(t,l,h)=>{let u=sat((t-l)/(h-l));return u*u*(3-2*u)};
const mix=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u);
const key=(name,time=0)=>({time,name}),renamed=o=>Object.fromEntries(Object.entries(o).map(([n,v])=>[id(n),v]));
const idle=b.animations.idle_loop={bones:renamed(a.animations.idle_loop.bones),slots:renamed(a.animations.idle_loop.slots)};

b.bones=[{name:'root'},...a.bones.map(k=>({...k,name:id(k.name),parent:k.parent?id(k.parent):'root',...(!k.parent?{x:-40,y:4}:{})})),...b.bones.slice(1)];
const idleSlots=[];
for(const q of a.slots){
 if(!q.attachment&&q.name!=='blink')continue;
 const name=id(q.name);idleSlots.push({...q,name,bone:id(q.bone)});skin[name]={};
 for(const [n,v] of Object.entries(a.skins[0].attachments[q.name])){
  if(n!==q.attachment&&q.name!=='blink')continue;
  const m=skin[name][n]=structuredClone(v);m.path=id(n);
  if(m.vertices)for(let i=0;i<m.vertices.length;){const count=m.vertices[i++];for(let j=0;j<count;j++,i+=4)m.vertices[i]++}
  await texture(old+'parts/'+n,id(n));
 }
 die.slots[name]={attachment:[key(null)]};
}
function fade(name,start,end,show){
 const slot=die.slots[name]??={};
 slot.alpha=[{time:0,value:show?0:1},{time:start,value:show?0:1},{time:end,value:show?1:0}];
}
const reg=Object.fromEntries(json(root+'v006/parts/registration.json').map(p=>[p.name,p]));
const frames=Array.from({length:85},(_,i)=>[i/50,pose(i/50)]);
const cloth=(p,X,Y,t,right=false)=>{
 const u=ease(t,.28,.87),v=sat((Y-330)/420);
 const [x,y]=right?p.lining(X-298,Y-333):p.train(X-298,Y-333);
 return mix(p.torso(X,Y),[x+(right?0:u*(18+v*10)),y+(right?0:u*4)],ease(Y,322,448));
};
// Bake the live idle vertices at the handoff. The residual breathing and cloth
// offsets decay independently while the fall takes over each attachment.
function bridge(n,fn,end,layer,path=id(n),label=n){
 const name='join_'+label,source=s.findSlot(n),m=structuredClone(a.skins[0].attachments[n][n]),v=new Float32Array(m.uvs.length);
 source.attachment.computeWorldVertices(source,0,v.length,v,0,2);
 const regn=reg[n],verts=[];
 for(let i=0;i<v.length;i+=2)verts.push([ (regn.x+m.uvs[i]*regn.w)/2,(regn.y+m.uvs[i+1]*regn.h)/2,v[i]-40,v[i+1]+4 ]);
 m.path=path;m.vertices=verts.flatMap(q=>q.slice(2));skin[name]={[name]:m};
 const timeline=def[name]={[name]:{deform:[]}};
 for(const [time,p] of frames){
  if(end&&time>end+.02)break;
  const follow=ease(time,0,.42),offsets=[];
  for(const [X,Y,x,y] of verts){
   const [u,w]=fn(p,X,Y,time);
   offsets.push(round(2*(u-X)+(2*X-600-x)*follow),round(-2*(w-Y)+(1532-2*Y-y)*follow));
  }
  timeline[name].deform.push({time,vertices:offsets});
 }
 const slot={name,bone:'root'};die.slots[name]={attachment:[key(name)]};
 if(end){die.slots[name].attachment.push(key(null,end));fade(name,end-.045,end,false)}
 layers.push([layer,slot]);
}
const layers=[];
const rigid=n=>(p,x,y)=>p[n](x,y);
bridge('lining',(p,x,y,t)=>mix(p.torso(x,y),p.lining(x-298,y-333),ease(y,300,405)),.30,'rearThigh');
bridge('skirt_right',(p,x,y,t)=>cloth(p,x,y,t,true),null,'rearThigh');
bridge('skirt_left',cloth,null,'belt');
bridge('leg_back',(p,x,y,t)=>mix([x,y],p.rearBoot(x+86,y),ease(t,.21,.42)),.29,'belt');
bridge('leg_front',(p,x,y,t)=>mix(p.torso(x,y),[x,y],ease(y,350,600)),.29,'belt');
bridge('hair_back',rigid('hair'),null,'hair');
bridge('tail',rigid('tail'),null,'tail');
bridge('bodice',rigid('torso'),.22,'head');
bridge('arms',rigid('torso'),.16,'head');
await texture(old+'parts/arms','fingers','M61 89L87 80 111 92 138 122 111 121 98 117 81 122 75 119 88 112 69 119 64 116 80 105 62 112 60 109 78 97 94 93 87 89 67 93Z');
bridge('arms',(p,x,y,t)=>mix(p.torso(x,y),p.palm(294-x,242-y),ease(t,.10,.21)),.235,'head','fingers','fingers');
bridge('head',rigid('head'),null,'eyes');
// Keep the diagonal ivory panel from the original lining above the bent leg.
await texture(old+'parts/lining','sash','M0 273H405L424 413 336 470 340 581 265 650 265 742 218 776 154 925 12 930Z');
bridge('lining',(p,x,y,t)=>mix(cloth(p,x,y,t),p.fold(x-298,y-333),ease(t,.32,.82)*ease(y,330,455)*.55),null,'belt','sash','sash');
const times={hair:.21,tail:.27,torso:.22,cape:.22,belt:.22,head:.12,nearUpper:.16,nearLower:.16,chestHand:.16,farUpper:.16,farLower:.16,palm:.16,lining:.20,rearThigh:.32,rearShin:.32,rearBoot:.32,frontThigh:.32,frontShin:.32,boot:.32};
for(const q of b.slots){
 const tr=die.slots[q.name]??={};
 if(!tr.attachment)tr.attachment=[key(q.attachment)];
 delete q.attachment;
 if(times[q.name])fade(q.name,times[q.name]-.115,times[q.name]-.045,true);
 if(['train','fold','hair','tail','head'].includes(q.name))tr.attachment=[key(null)];
}
// Back the opened pleats with shadow fabric as the rear knee folds.
const fold=parts.find(q=>q.name==='fold').c,fg=fold.getContext('2d');
fg.clearRect(0,0,fold.width,fold.height);fg.scale(2,2);fg.translate(127,6);
fg.fillStyle='#b6a4b9';fg.fill(new Path2D('M-38 6L34 0 38 182 -88 331 -121 351 -62 183Z'));
fg.fillStyle='#f9ebdf';fg.fill(new Path2D('M-34 26L29 10 35 145 -93 318 -38 185Z'));
fg.fillStyle='#45374b';fg.fill(new Path2D('M27 158L38 182 -87 329Z'));
save('parts/fold',fold);
die.slots.fold.attachment=[key('fold')];fade('fold',.31,.62,true);
fade('join_lining',.13,.26,false);
fade('join_sash',.08,.16,true);
fade('join_fingers',.09,.12,true);
die.slots.join_fingers.alpha.push({time:.195,value:1},{time:.235,value:0});
die.slots.palm.attachment=[key(null),key('palm',.195)];
fade('palm',.195,.225,true);
fade('chestHand',.145,.21,true);
for(const [before,q] of layers)b.slots.splice(b.slots.findIndex(s=>s.name===before),0,q);
const order=b.slots.map(q=>q.name);
function arrange(time,names){
 const target=[...names,...order.filter(n=>!names.includes(n))];
 return {time,offsets:order.map((slot,i)=>({slot,offset:target.indexOf(slot)-i}))};
}
const start=['join_lining','join_skirt_right','join_skirt_left','join_leg_back','join_leg_front','join_hair_back','join_tail','join_bodice','join_arms','join_head'];
const cross=order.filter(n=>!['farLower','palm'].includes(n));
cross.splice(cross.indexOf('nearLower'),0,'farLower','palm');
die.drawOrder=[arrange(0,start),arrange(.08,cross),arrange(.32,order)];
b.slots=[...idleSlots,...b.slots];
pack(parts,C,save,dir);
fs.writeFileSync(base+'.json',JSON.stringify(b));
