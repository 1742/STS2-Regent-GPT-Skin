import fs from 'node:fs';
import {createRequire} from 'node:module';
import {pack} from './mesh.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const old='assets/character/rig/v003/',d='assets/character/rig/v004/',base='export/regent-study';
for(const dir of ['parts','export','preview'])fs.mkdirSync(d+dir,{recursive:true});
const r=JSON.parse(fs.readFileSync(old+base+'.json')),skin=r.skins[0].attachments,id=r.animations.idle_loop,parts=[];
const save=(n,c)=>fs.writeFileSync(d+n+'.png',c.toBuffer('image/png'));
for(const file of fs.readdirSync(old+'parts').filter(f=>f.endsWith('.png'))){
 fs.copyFileSync(old+'parts/'+file,d+'parts/'+file);
 const c=await loadImage(d+'parts/'+file);parts.push({name:file.slice(0,-4),c,w:c.width,h:c.height});
}
// Register eyelids to the inner corners. Key out the peach sheet, keeping sclera.
const eyes=await loadImage(d+'source/blink.png');
for(const [side,x,w,width] of [['near',91,323,65],['far',522,157,30]]){
 const slot='eye_'+side,open=skin[slot][slot],attachment=[{time:0,name:slot}];
 for(const [state,y] of [['half',85],['shut',312]]){
  const name=slot+'_'+state,c=C(w*2,240),g=c.getContext('2d');
  g.drawImage(eyes,-2*x,-2*y);const im=g.getImageData(0,0,c.width,c.height),v=im.data;
  for(let i=0;i<v.length;i+=4){
   const [red,green,blue]=v.subarray(i,i+3);
   if(red>202&&red-blue>15&&red-green>10)v[i+3]=0;
  }
  g.putImageData(im,0,0);parts.push({name,c,w:c.width,h:c.height});save('parts/'+name,c);
  skin[slot][name]={type:'region',x:open.x,y:open.y-(state==='half'?2:5),width,height:120*width/w,rotation:side==='near'?-6:6};
 }
 for(const t of [3.2,9.7])for(const [offset,suffix] of [[-.067,'_half'],[-.033,'_shut'],[.034,'_half'],[.117,'']])
  attachment.push({time:t+offset,name:slot+suffix});
 id.slots[slot]={attachment};
}
// Insert offset parents at the original pivots. Track 0 continues under the
// unmodified track 1 play keys, including on runtimes without additive mixing.
const before=r.bones.map(b=>b.name),shared=new Set(['chest','head','hair2','hair3','tail2','tail3','skirtL2','skirtM2','skirtR2']);
r.bones=r.bones.flatMap(b=>shared.has(b.name)?
 [{name:'idle_'+b.name,parent:b.parent,x:b.x,y:b.y},{...b,parent:'idle_'+b.name,x:0,y:0}]:[b]);
const remap=before.map(n=>r.bones.findIndex(b=>b.name===n));
for(const slots of Object.values(skin))for(const a of Object.values(slots)){
 if(a.type!=='mesh'||a.vertices.length===a.uvs.length)continue;
 for(let i=0;i<a.vertices.length;){const count=a.vertices[i++];for(let j=0;j<count;j++,i+=4)a.vertices[i]=remap[a.vertices[i]]}
}
for(const n of ['temple_lock','side_hair','cowlick']){
 const y=n==='cowlick'?137:72;
 r.bones.push({name:n,parent:'head',y});r.slots.find(s=>s.name===n).bone=n;skin[n][n].y-=y;
}
const round=x=>+x.toFixed(5),wave=(t,p,lag=0)=>Math.sin(2*Math.PI*(t-lag)/p);
function breath(t){
 const u=((t%4)+4)%4;
 return -Math.cos(Math.PI*(u<1.65?u/1.65:1+(u-1.65)/2.35));
}
function motion(t){
 const b=breath(t),m={
 chest:[-.16*b,-.55*b,2.85*b],head:[.46*breath(t-.16)],
 temple_lock:[1.1*wave(t,6,.6)],side_hair:[.34*wave(t,6,.35)],cowlick:[.9*wave(t,6,.85)],
 hair1:[.26*wave(t,6)],hair2:[.92*wave(t,6,.34)],hair3:[1.24*wave(t,6,.74)],hair4:[1.65*wave(t,6,1.16)],
 tail1:[.55*wave(t,12)],tail2:[2.2*wave(t,12,1.1)],tail3:[4.8*wave(t,12,2.35)],
 tail4:[7.6*wave(t,12,3.6)+2*wave(t,4,1.2)]};
 for(const [n,lag,sign] of [['L',.32,-1],['M',.55,.55],['R',.76,1]]){
  m['skirt'+n]=[sign*.21*breath(t-lag)];
  m['skirt'+n+'2']=[sign*.72*breath(t-lag-.12)];
  m['skirt'+n+'3']=[sign*.76*breath(t-lag-.27)];
 }
 return m;
}
for(let i=0;i<=240;i++){
 const time=i/20;
 for(const [n,[angle,x,y]] of Object.entries(motion(time%12))){
  const q=id.bones[shared.has(n)?'idle_'+n:n]??={rotate:[]};
  q.rotate.push({time,value:round(angle)});
  if(x!==undefined)(q.translate??=[]).push({time,x:round(x),y:round(y)});
 }
}
// A single-track demonstration for editors and inspection. Runtime uses the
// two independent tracks so cards can be played at arbitrary idle phases.
// Keep discrete switches on their intended frame after Spine float32 conversion.
for(const slot of Object.values(r.animations.play.slots))for(const k of slot.attachment)if(k.time)k.time-=.00001;
// Park the invisible cuff early to avoid a last-frame jump on float clocks.
for(const keys of Object.values(r.animations.play.bones.cuff))for(let i=60;i<keys.length;i++)keys[i]={...keys[0],time:keys[i].time};
const demo=structuredClone(id);
for(const [group,property] of [['bones','bones'],['slots','slots']]){
 for(const [n,channels] of Object.entries(r.animations.play[group])){
  demo[property][n]={};
  for(const [k,keys] of Object.entries(channels))demo[property][n][k]=[
   {...keys[0],time:0},...([4,8].flatMap(start=>keys.map(v=>({...v,time:start+(v.time||0)}))))];
 }
}
r.animations.demo=demo;
pack(parts,C,save,d);fs.writeFileSync(d+base+'.json',JSON.stringify(r));
fs.copyFileSync(d+base+".json",d+base+".spine-json");
const atlas=fs.readFileSync(d+base+'.atlas','utf8');
fs.writeFileSync(d+'preview/rig.js','window.rigData='+JSON.stringify({atlas,json:r,png:fs.readFileSync(d+base+'.png').toString('base64')})+';');
