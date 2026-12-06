import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const calm=process.argv.includes('--v021');
const breeze=calm||process.argv.includes('--v020');
const newer=breeze||process.argv.includes('--v019');
const version=calm?'v021':breeze?'v020':newer?'v019':process.argv.includes('--v018')?'v018':'v017';
const d='assets/character/rig/'+version+'/',base=d+'export/regent-study',out=d+'preview/',tmp='.godot/'+version+(calm?'-idle-frames/':'-frames/');
fs.mkdirSync(tmp,{recursive:true});
const read=ext=>fs.readFileSync(base+'.'+ext,'utf8');
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(read('atlas')))).readSkeletonData(JSON.parse(read('json')));
const s=new S.Skeleton(data),anim=data.findAnimation('idle_loop');
assert(Math.abs(anim.duration-(calm?24:newer?8:9.6))<.001);
const {raster}=await renderer(base,s,C,loadImage,.5,true,[1120,1632,648,1572]);
const c=C(560,816),g=c.getContext('2d');
const compare=process.argv.includes('--compare');
const scene=compare?await loadImage('references/claude-exhibition/局内-2分31秒.png'):null;
// When only revising GPT, reuse the left half of the previously rendered
// comparison at the same frame. A normal --compare always reloads both rigs.
const cached=compare&&newer&&process.argv.includes('--reuse-claude');
const reference=compare&&newer&&!cached?await (await import('./claude-idle.mjs')).claude(C,loadImage,tmp):null;
const pair=C(610,420),pg=pair.getContext('2d');
function pose(t){
 s.setToSetupPose();anim.apply(s,-1,t,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);s.updateWorldTransform(S.Physics.update);
 return s.bones.flatMap(b=>[b.worldX,b.worldY,b.a,b.b,b.c,b.d]);
}
const start=pose(0);pose(anim.duration).forEach((v,i)=>assert(Math.abs(v-start[i])<.001));
const feet=()=>['near_foot','far_foot'].flatMap(n=>{const b=s.findBone(n);return [b.worldX,b.worldY,b.a,b.d]});
const fixed=feet(),eyes=new Set(),gaps={};
for(let i=0;i<Math.round(anim.duration*20);i++){
 pose(i/20);assert.deepEqual(feet(),fixed);eyes.add(s.findSlot('lids').getAttachment()?.name);
 g.fillStyle='#343d42';g.fillRect(0,0,560,816);g.fillStyle='#252c31';g.beginPath();g.ellipse(newer?296:324,784,107,10,0,0,Math.PI*2);g.fill();
  const layer=raster();
 if(newer){
  const wrist=layer.getContext('2d').getImageData(201,431,33,46).data;
  assert(!wrist.some((v,k)=>k%4===3&&v<220),'Gap behind hanging hand at frame '+i);
 }
 for(const name of ['neck','near_elbow','far_elbow','near_hand','far_hand','spine','hip']){
  const b=s.findBone(name),x=Math.round((648+b.worldX)/2),y=Math.round((1572-b.worldY)/2);
  const alpha=layer.getContext('2d').getImageData(x-1,y-1,3,3).data;
  if(alpha.some((v,k)=>k%4===3&&v<220))gaps[name]=(gaps[name]||0)+1;
 }
  g.drawImage(layer,0,0);
 if(reference||cached){
  pg.imageSmoothingQuality='high';
  pg.drawImage(scene,603,350,485,420,0,0,610,420);
  // Run one full reference cycle first so physics settles before frame zero.
  if(cached){
   const previous=await loadImage((calm?'.godot/v020-frames/':breeze?'.godot/v019-frames/':tmp)+'pair-'+(calm?i%160:i)+'.png');
   assert(previous.width===610&&previous.height===420);
   pg.drawImage(previous,0,0,305,420,0,0,305,420);
  }else pg.drawImage(reference(160+i),-46,17,408,408);
  pg.fillStyle='rgba(0,0,0,.34)';pg.beginPath();pg.ellipse(453,374,53,7,0,0,Math.PI*2);pg.fill();
  pg.drawImage(layer,328,39,240,349.714);
  fs.writeFileSync(tmp+'pair-'+i+'.png',pair.toBuffer('image/png'));
 }else if(compare){
  pg.drawImage(scene,350,350,610,420,0,0,610,420);
  pg.fillStyle='rgba(0,0,0,.36)';pg.beginPath();pg.ellipse(450,374,65,11,0,0,Math.PI*2);pg.fill();
  pg.drawImage(layer,325.31,25.31,249.375,363.375);
  fs.writeFileSync(tmp+'pair-'+i+'.png',pair.toBuffer('image/png'));
 }
 fs.writeFileSync(tmp+i+'.png',c.toBuffer('image/png'));
 if([0,24,39,72,120,newer?150:168].includes(i))fs.writeFileSync(out+'pose-'+i+'.png',c.toBuffer('image/png'));
}
console.log('Joint opacity exceptions',gaps);assert.equal(eyes.size,3);if(newer)assert.deepEqual(gaps,{});console.log('Feet, loop and blink passed');
