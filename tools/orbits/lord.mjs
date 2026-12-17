import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mesh} from '../rig/mesh.mjs';
import {liftTail} from '../rig/hurt-tail.mjs';
const {createCanvas,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const out='build/lord-orbits/',base='assets/character/lord/',src=base+'rig/v023/',fix=base+'motions/death/v027/';
const read=p=>JSON.parse(fs.readFileSync(p)),load=p=>read(p+'export/regent-study.json');
const d=load(src),repair=load(fix),step=load('build/astra-hurt/calf/');
const A=d.skins[0].attachments;
for(const [name,before] of [['tail_root','lining'],['under_hair','tail'],['side_lock','bodice'],['fold','left_panel']]){
 d.slots.splice(d.slots.findIndex(s=>s.name===before),0,repair.slots.find(s=>s.name===name));
 A[name]=repair.skins[0].attachments[name];
}
A.hair=repair.skins[0].attachments.hair;
for(const dir of ['parts','export'])fs.mkdirSync(out+dir,{recursive:true});
const atlas=fs.readFileSync(fix+'export/regent-study.atlas','utf8').replaceAll('\r','');
const tex=createCanvas(2048,Number(atlas.match(/size:2048,(\d+)/)[1])),g=tex.getContext('2d');
const old=await loadImage(fix+'export/regent-study.png');
g.drawImage(old,0,0);
// Preserve Lord's own fitted sleeves, mantle, boots and hidden hair patches.
const tiles={};
for(const slot of d.slots)for(const [name,a] of Object.entries(A[slot.name])){
 const [x,y,w,h]=atlas.split('\n'+name+'\nbounds:')[1].split('\n')[0].split(',').map(Number);
 assert.equal(a.width,w);assert.equal(a.height,h);
 const c=createCanvas(w,h),ctx=c.getContext('2d');
 ctx.drawImage(old,x,y,w,h,0,0,w,h);
 if(name==='left_panel'){
  ctx.globalCompositeOperation='destination-out';
  ctx.fill(new Path2D('M318 252L412 255V371L355 365L316 390L314 336Z'));
  ctx.globalCompositeOperation='source-over';
  ctx.fillStyle='#fbebde';
  ctx.fill(new Path2D('M315 246L363 329L307 390Z'));
 }
 if(name==='lining'){
  ctx.clearRect(0,781,w,94);
  ctx.fillStyle='#423045';
  ctx.fill(new Path2D('M217 516L234 506L246 636H219Z M108 638L108 595L191 535L191 558L137 599L127 644Z M273 446L339 199L355 204L292 455Z'));
  ctx.globalCompositeOperation='destination-over';
  ctx.fillStyle='#423045';ctx.fill(new Path2D('M102 320L316 308L284 706L103 760Z'));
 }
 g.clearRect(x,y,w,h);g.drawImage(c,x,y);
 fs.writeFileSync(out+'parts/'+name+'.png',c.toBuffer('image/png'));
 tiles[name]={x,y,w,h,bone:slot.bone,a:structuredClone(a)};
}
function rest(bones){
 const p={};
 for(const b of bones){
  const [,x,y]=p[b.parent]??[null,330,938];
  p[b.name]=[b.parent,x+(b.x||0),y-(b.y||0)];
 }
 return p;
}
const prior=rest(d.bones),B=rest(step.bones);
for(const b of d.bones)if(!/_(leg|foot)$/.test(b.name))assert.deepEqual(B[b.name],prior[b.name]);
d.bones=step.bones;
d.animations={hurt:step.animations.hurt,idle_loop:load('assets/character/astra/rig/v050/').animations.idle_loop};
liftTail(d);
const idle=d.animations.idle_loop.bones;
for(const [kind,keys] of Object.entries(idle.hip)){
 const torso=idle.spine[kind]??[];
 idle.spine[kind]=keys.map((p,i)=>{
  const q=torso[i]??{};
  return kind==='translate'?{time:p.time,x:p.x+(q.x||0),y:p.y+(q.y||0)}:{time:p.time,value:p.value+(q.value||0)};
 });
}
delete idle.hip;
for(const key in idle)if(!B[key])delete idle[key];
const smooth=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
for(const name of ['lining','right_panel','left_panel','near_leg','far_leg','near_boot','far_boot']){
 const {a,w,h}=tiles[name],v=a.vertices;
 const [,bx,by]=Object.values(prior)[v[1]];
 const x=bx+v[2],y=by-v[3],side=name.split('_')[0];
 A[name][name]=mesh({x,y,w,h,spacing:18,weights:(u,t)=>{
  if(name.endsWith('boot'))return {[side+'_foot']:1};
  if(name.endsWith('leg')){
   const shin=smooth((t-403)/156);
   return {[side+'_thigh']:1-shin,[side+'_leg']:shin};
  }
  const drop=smooth((t-150)/475),back=1-smooth((u-160)/206);
  return {hip:1-drop,hem:drop*.11,rear_folds:drop*.89*back,front_folds:drop*.89*(1-back)};
 }},B);
}
// Extend the visible shin under the diagonal ivory overskirt.
const leg=createCanvas(134,365),ctx=leg.getContext('2d');
for(const [color,path] of [['#d39e9e','M49 0L128 2Q63 201 55 341L20 341Q12 197 49 0Z'],['#ffdbce','M52 0L126 2Q60 201 52 341L21 341Q15 197 52 0Z']]){
 ctx.fillStyle=color;ctx.fill(new Path2D(path));
}
ctx.drawImage(await loadImage(out+'parts/near_leg.png'),4,202);
fs.writeFileSync(out+'parts/near_leg.png',leg.toBuffer('image/png'));
A.near_leg.near_leg=mesh({x:133,y:408,w:134,h:365,spacing:18,weights:(_,y)=>{
 const w=smooth((y-403)/156);return {near_thigh:1-w,near_leg:w};
}},B);
const move=(name,before)=>{
 const [s]=d.slots.splice(d.slots.findIndex(s=>s.name===name),1);
 d.slots.splice(d.slots.findIndex(s=>s.name===before),0,s);
};
move('near_leg','left_panel');
fs.writeFileSync(out+'export/regent-study.spine-json',JSON.stringify(d));
export function install(parts,bones,quad){
 for(const [name,{x,y,w,h,bone,a}] of Object.entries(tiles)){
  const t=y+4096;
  // Keep the belt, slit and thigh together until the fabric clears the hip.
  if(['lining','left_panel','right_panel','far_leg'].includes(name)){
   const v=a.vertices,[,bx,by]=Object.values(prior)[v[1]];
   const m=mesh({x:bx+v[2],y:by-v[3],w,h,spacing:28,weights:(_,py)=>{
    const depth=py-prior.hip[2];
    if(name==='far_leg'){
     const leg=smooth((depth-165)/300);
     return {hip:1-leg,far_leg:leg};
    }
    const drop=smooth((depth-155)/335);
    return {hip:1-drop,skirt:drop*.25,hem:drop*.75};
   }},prior);
   parts[name]={uv:m.uvs.map((u,i)=>i%2?t+u*h:x+u*w),tri:m.triangles,v:m.vertices};
   continue;
  }
  parts[name]=a.type==='region'?quad(x,t,w,h,a.x-w/2,a.y+h/2,bone):
   {uv:a.uvs.map((u,i)=>i%2?t+u*h:x+u*w),tri:a.triangles,v:a.vertices};
 }
 for(const [i,b] of repair.bones.entries())assert.equal(bones[i].name,b.name);
 // The resting arm was cut around the mantle. Give it a complete shoulder
 // and overlap the elbow through the full rotation of the casting arm.
 const sheet=createCanvas(2048,tex.height+256),c=sheet.getContext('2d');
 c.drawImage(tex,0,0);
 // Detached highlight from the resting hair crosses the near sleeve on recoil.
 c.clearRect(tiles.lock.x,tiles.lock.y+160,26,60);
 const waist=tiles.bodice;
 c.save();c.translate(waist.x,waist.y);c.globalCompositeOperation='destination-out';
 c.fill(new Path2D('M215 302H258V350H232Z'));c.restore();
 c.translate(54,tex.height+52);
 c.fillStyle='#372a40';
 c.fill(new Path2D('M-33 11C-48 -34 19 -52 34 -9L81 146C94 183 36 200 23 166Z'));
 c.fillStyle='#302539';
 c.fill(new Path2D('M-33 11L23 166Q30 186 51 185Q26 168 -33 11'));
 parts.far_upper=quad(4,tex.height+4100,150,248,-50,48,'far_upper');
 return c.getImageData(0,0,2048,sheet.height).data;
}
export const loop=d.animations.idle_loop;
