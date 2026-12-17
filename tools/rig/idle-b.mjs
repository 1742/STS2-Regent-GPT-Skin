// Stand-alone Astra studies. The shipping v041 skeleton and motion selection stay untouched.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {rigBase,rigDir,motionDir} from './paths.mjs';
import {createRequire} from 'node:module';
import {fitSleeve} from './regalia-sleeve.mjs';

const base=rigBase(rigDir(true)), source=JSON.parse(fs.readFileSync(base+'.json'));
const {createCanvas,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const repair=rigBase(motionDir(true,'death'));
const parts=JSON.parse(fs.readFileSync(repair+'.json'));
const atlas=new S.TextureAtlas(fs.readFileSync(repair+'.atlas','utf8'));
// Use the existing v042 backings behind the v041 hand, arm and tail.
const backing=await loadImage(repair+'.png'),front=await loadImage(base+'.png');
const tex=createCanvas(backing.width,backing.height),ctx=tex.getContext('2d');
ctx.drawImage(backing,0,0);ctx.clearRect(0,0,front.width,front.height);ctx.drawImage(front,0,0);
fitSleeve(ctx,base,Path2D);
const texture=tex.toBuffer('image/png');
const parse=json=>new S.Skeleton(new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(json));
const presets=process.argv.includes('--variants')?{v050:.70,v051:1,v052:1.34}:{v050:.70};
const TAU=2*Math.PI,round=x=>+x.toFixed(5);
const ease=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));

// Move the thigh and both sides of its slit together. Taper lateral displacement
// into the calf, with zero influence at the boots. Local units are full-size.
function bind(json){
 const setup=parse(json);setup.updateWorldTransform(S.Physics.update);
 const bones=setup.bones,hip=setup.findBone('hip');
 const attachments=json.skins[0].attachments;
 for(const slot of ['near_leg','far_leg','left_panel','right_panel','lining','tail']){
  const mesh=attachments[slot][slot],v=mesh.vertices,out=[];
  for(let i=0;i<v.length;){
   const count=v[i++],links=[];
   let add=0,x=0,y=0;
   for(let j=0;j<count;j++){
    const index=v[i++],u=v[i++],w=v[i++],weight=v[i++],bone=bones[index];
    x=bone.worldX+u;y=bone.worldY+w;
    // The tail root is split across the skirt and tail textures. Give the
    // overlap one common transform, then release the distal tail to swing.
    const join=ease((y-330)/162)*ease((752-y)/125)*ease((-x-58)/145);
    const leg=bone.data.name.endsWith('_leg');
    const follow=leg?ease((y-200)/540):0;
    // Blend the central lining towards the same ankle pin as the slit.
    if(bone===hip){
     const pin=.93*(1-ease((y-200)/540))*(1-join);
     if(pin)links.push(0,x,y,weight*pin);
     add+=weight*(1-pin);
     continue;
    }
    const free=(1-follow)*(1-join);
    add+=weight*(1-free);
    if(free)links.push(index,u,w,weight*free);
   }
   if(add)links.push(hip.data.index,x-hip.worldX,y-hip.worldY,add);
   out.push(links.length/4,...links);
  }
  mesh.vertices=out;
 }
 // The wrist and elbow seams stay on their existing bones. The free corners
 // of the bell sleeves hang independently rather than rotating like boards.
 for(const side of ['near','far']){
  const index=json.bones.length;
  json.bones.push({name:side+'_drape',parent:side+'_elbow',x:0,y:0});
  for(const part of ['cuff','sleeve']){
   const n=side+'_'+part,mesh=attachments[n][n],v=mesh.vertices,out=[];
   for(let i=0;i<v.length;){
    assert.equal(v[i++],1);
    const b=v[i++],x=v[i++],y=v[i++];assert.equal(v[i++],1);
    const mix=side==='far'?ease((-y-12)/168):ease((-y-10)/136)*ease((x+42)/80);
    out.push(2,b,x,y,1-mix,index,x,y,mix);
   }
   mesh.vertices=out;
  }
 }
}

// Four changes of support per side, five breaths, three broad gusts. Durations
// vary inside the common 24 s loop. Rest poses have time to settle.
const support=[[0,-.88],[2.72,1],[5.91,-.72],[8.33,.81],[11.87,-1],[15.2,.93],[18.25,-.79],[20.76,.69],[24,-.88]];
function weight(t){
 t=(t%24+24)%24;
 const i=support.findIndex(([end])=>end>t);
 const [a,u]=support[i-1],[b,v]=support[i],p=(t-a)/(b-a);
 return u+(v-u)*(.5-.5*Math.cos(Math.PI*(.55*p+.45*ease(p))));
}
function breath(t){
 const p=t*TAU/24,phase=5*p+.24*Math.sin(2*p-.8)+.15*Math.sin(3*p);
 return (Math.sin(phase)+.115*Math.sin(2*phase+.2))*(.92+.08*Math.cos(2*p));
}
function pose(t,k){
 const p=t*TAU/24,w=weight(t),body=weight(t-.17),settle=weight(t-.36);
 const air=breath(t),lift=breath(t-.19),chin=breath(t-.37);
 const swing=(n,delay)=>Math.sin(n*p-delay);
 const gust=d=>.75*swing(6,d)+.32*swing(3,d*.7)+.16*swing(11,d*1.6);
 const roll=k*1.28*w,back=k*(-2.25*body+.50*air),chest=k*(-1.68*body+.78*lift);
 const tilt=k*(-2.38*settle+2.55*chin+.66*swing(3,1.45));
 const neck=chest+.38*(tilt-chest);
 const rest=k*(.95*lift+.48*swing(6,.5)),arm=.67*breath(t-.4)+.64*swing(4,1.1);
 const wrist=k*(1.8*breath(t-.56)-1.12*swing(4,1.42));
 const upper=k*(1.05*body+1.36*lift+.6*swing(6,.62));
 const fore=k*(4.4*arm+1.1*settle);
 // Each joint receives its parent's counter-rotation only once.
 const r={
  hip:roll,spine:back-roll,chest:chest-back,neck:neck-chest,head:tilt-neck,
  near_upper:-chest*.86-1.28*rest+.62*k*w,near_elbow:1.38*rest-.87*k*settle,
  near_hand:k*(2.1*breath(t-.48)+1.25*swing(4,1.2)),
  near_drape:k*(2.25*gust(1.5)+1.12*breath(t-.52)),
  far_upper:upper-chest,far_elbow:fore-upper,far_hand:wrist-fore,
  far_drape:-fore*.59+k*(1.85*gust(1.72)+.52*body),
  cape:1.45*k*gust(.94)-.32*chest,lock:-.75*tilt+2.1*k*gust(.91),
  skirt:-roll+k*1.98*gust(1.1),hem:k*1.58*gust(1.69),
  upper_skirt:-roll*.79+1.89*k*gust(.7),fringe:1.15*k*gust(1.62),
  left_panel:-roll+.81*k*gust(1.21),right_panel:-roll-.81*k*gust(1.21),
  left_tip:k*1.4*gust(1.73),right_tip:-k*1.22*gust(1.82),
  curl:k*5.67*gust(2.12)
 };
 for(let j=1;j<=4;j++){
  const drag=k*(weight(t-.17-j*.15)-body);
  r['hair'+j]=(.64+.36*k)*[0,2.9,3.6,3.3,2.8][j]*gust(.42*j)
      -(j===1?.69:j===2?.21:0)*tilt+.52*drag;
  r['tail'+j]=k*((.68+.64*j)*swing(3,.49*j+.15)+.27*j*swing(7,.81*j)
      +.41*j*swing(2,.63*j))-(j===1?roll:0);
 }
 // Soft compression between supports. The head trails the upper body.
 const xy={
  hip:[14.9*k*w,k*(3.3*w*w-2.1+1.65*air)],
  spine:[1.8*k*(body-w),2.1*k*air],
  chest:[2.65*k*body,(3.5+2.2*k)*air],
  neck:[1.6*k*(settle-body),1.4*k*lift],
  near_upper:[0,1.5*k*lift],far_upper:[0,.75*k*lift],
  upper_skirt:[4.3*k*gust(.8),0],
  skirt:[k*6.8*(weight(t-.39)-w)-9*k*w,0],
  hem:[k*5.8*(weight(t-.73)-weight(t-.39)),0]
 };
 return {r,xy};
}

function create(k){
 const json=structuredClone(source);
 for(const name of ['under_sleeve','tail_base','side_hair']){
  const slot=parts.slots.find(s=>s.name===name);
  const before=name==='under_sleeve'?'bodice':name==='tail_base'?'lining':'tail';
  json.slots.splice(json.slots.findIndex(s=>s.name===before),0,slot);
  json.skins[0].attachments[name]=parts.skins[0].attachments[name];
 }
 bind(json);
 const tracks=json.animations.idle_loop.bones={};
 for(let i=0;i<=480;i++){
  const time=i/20,{r,xy}=pose(time%24,k);
  for(const [name,value] of Object.entries(r)){
   const track=tracks[name]??={};
   (track.rotate??=[]).push({time,value:round(value)});
  }
  for(const [name,[x,y]] of Object.entries(xy)){
   const track=tracks[name]??={};
   (track.translate??=[]).push({time,x:round(x),y:round(y)});
  }
 }
 // Retain the approved eyelid art, vary single and double blinks.
 const lids=[{time:0}];
 for(const t of [1.85,5.35,5.75,9.56,13.27,16.8,20.36,20.76,23.22]){
  for(const [dt,name] of [[0,'half'],[.05,'closed'],[.15,'half'],[.2,null]])lids.push({time:round(t+dt),name});
 }
 json.animations.idle_loop.slots.lids.attachment=lids;
 return json;
}
function check(json){
 const sk=parse(json),anim=sk.data.findAnimation('idle_loop');
 assert.equal(anim.duration,24);
 const names=['hip','chest','head','near_hand','far_hand','orb_anchor'];
 const spans={},signs=new Map(),inverted={},minimum={};
 let first;
 for(let i=0;i<=1200;i++){
  sk.setToSetupPose();anim.apply(sk,-1,i/50,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
  sk.updateWorldTransform(S.Physics.update);
  const coords=sk.bones.map(b=>[b.worldX,b.worldY,b.a,b.b,b.c,b.d]);
  first??=coords;
  for(const n of ['near_foot','far_foot']){
   const j=sk.findBone(n).data.index;
   assert.deepEqual(coords[j],first[j]);
  }
  if(i===1200)for(let j=0;j<coords.length;j++)for(let l=0;l<6;l++)assert(Math.abs(coords[j][l]-first[j][l])<.0001);
  for(const n of names){
   const b=sk.findBone(n),lines=spans[n]??=[[],[],[]];
   lines[0].push(b.worldX*300/1484);lines[1].push(b.worldY*300/1484);
   lines[2].push(Math.atan2(b.c,b.a)*180/Math.PI);
  }
  for(const slot of sk.slots){
   const a=slot.getAttachment();if(!a?.triangles)continue;
   const v=new Float32Array(a.worldVerticesLength);a.computeWorldVertices(slot,0,v.length,v,0,2);
   const tri=a.triangles,n=slot.data.name;
   if(!signs.has(a))signs.set(a,new Float32Array(tri.length));
   const ref=signs.get(a);
   for(let q=0;q<tri.length;q+=3){
    const x=2*tri[q],y=2*tri[q+1],z=2*tri[q+2];
    const det=(v[y]-v[x])*(v[z+1]-v[x+1])-(v[z]-v[x])*(v[y+1]-v[x+1]);
    ref[q] ||=det;
    const ratio=det/ref[q];minimum[n]=Math.min(minimum[n]??1,ratio);
    if(!(ratio>0))inverted[n]=i/50;
   }
  }
 }
 const result=Object.fromEntries(Object.entries(spans).map(([n,rows])=>[n,rows.map(r=>+(Math.max(...r)-Math.min(...r)).toFixed(2))]));
 console.log('x, y @300, rotation',result,'lowest mesh ratios',Object.entries(minimum).sort((a,b)=>a[1]-b[1]).slice(0,4));
 assert.deepEqual(inverted,{});
 return result;
}
for(const [version,k] of Object.entries(presets)){
 console.log(version);
 const json=create(k),spans=check(json);
 const dir='assets/character/astra/rig/'+version+'/';
 fs.mkdirSync(dir+'export',{recursive:true});
 const dst=rigBase(dir);
 fs.copyFileSync(repair+'.atlas',dst+'.atlas');
 fs.writeFileSync(dst+'.png',texture);
 for(const ext of ['.json','.spine-json'])fs.writeFileSync(dst+ext,JSON.stringify(json));
 fs.writeFileSync(dir+'study.json',JSON.stringify({base:'v041',version,k,spans},null,2)+'\n');
}
