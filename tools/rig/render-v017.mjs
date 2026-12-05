import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const version=process.argv.includes('--v018')?'v018':'v017';
const d='assets/character/rig/'+version+'/',base=d+'export/regent-study',out=d+'preview/',tmp='.godot/'+version+'-frames/';
fs.mkdirSync(tmp,{recursive:true});
const read=ext=>fs.readFileSync(base+'.'+ext,'utf8');
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(read('atlas')))).readSkeletonData(JSON.parse(read('json')));
const s=new S.Skeleton(data),anim=data.findAnimation('idle_loop');
assert(Math.abs(anim.duration-9.6)<.001);
const {raster}=await renderer(base,s,C,loadImage,.5,true,[1120,1632,648,1572]);
const c=C(560,816),g=c.getContext('2d');
const compare=process.argv.includes('--compare');
const scene=compare?await loadImage('references/claude-exhibition/局内-2分31秒.png'):null;
const pair=C(610,420),pg=pair.getContext('2d');
function pose(t){
 s.setToSetupPose();anim.apply(s,-1,t,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);s.updateWorldTransform(S.Physics.update);
 return s.bones.flatMap(b=>[b.worldX,b.worldY,b.a,b.b,b.c,b.d]);
}
const start=pose(0);pose(9.6).forEach((v,i)=>assert(Math.abs(v-start[i])<.001));
const feet=()=>['near_foot','far_foot'].flatMap(n=>{const b=s.findBone(n);return [b.worldX,b.worldY,b.a,b.d]});
const fixed=feet(),eyes=new Set(),gaps={};
for(let i=0;i<192;i++){
 pose(i/20);assert.deepEqual(feet(),fixed);eyes.add(s.findSlot('lids').getAttachment()?.name);
 g.fillStyle='#343d42';g.fillRect(0,0,560,816);g.fillStyle='#252c31';g.beginPath();g.ellipse(324,784,107,10,0,0,Math.PI*2);g.fill();
  const layer=raster();
 for(const name of ['neck','near_elbow','far_elbow','near_hand','far_hand','spine','hip']){
  const b=s.findBone(name),x=Math.round((648+b.worldX)/2),y=Math.round((1572-b.worldY)/2);
  const alpha=layer.getContext('2d').getImageData(x-1,y-1,3,3).data;
  if(alpha.some((v,k)=>k%4===3&&v<220))gaps[name]=(gaps[name]||0)+1;
 }
  g.drawImage(layer,0,0);
 if(compare){
  pg.drawImage(scene,350,350,610,420,0,0,610,420);
  pg.fillStyle='rgba(0,0,0,.36)';pg.beginPath();pg.ellipse(450,374,65,11,0,0,Math.PI*2);pg.fill();
  pg.drawImage(layer,325.31,25.31,249.375,363.375);
  fs.writeFileSync(tmp+'pair-'+i+'.png',pair.toBuffer('image/png'));
 }
 fs.writeFileSync(tmp+i+'.png',c.toBuffer('image/png'));
 if([0,24,39,72,120,168].includes(i))fs.writeFileSync(out+'pose-'+i+'.png',c.toBuffer('image/png'));
}
console.log('Joint opacity exceptions',gaps);assert.equal(eyes.size,3);console.log('192 poses, feet, loop and blink passed');
