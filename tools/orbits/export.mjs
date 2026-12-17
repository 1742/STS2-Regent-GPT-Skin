// Export only the geometry, painted regions and two idle tracks used in this study.
// Units are v017 pixels, +Y up, feet at (0,0) as in the shipping Spine rig.
import fs from 'node:fs';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import assert from 'node:assert/strict';
const {createCanvas,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const path='assets/character/astra/motions/attack/spine-v053-v055/export/regent-study',out='build/astra-orbits/';
fs.mkdirSync(out,{recursive:true});
const source=JSON.parse(fs.readFileSync(path+'.json','utf8'));
const live=JSON.parse(fs.readFileSync('assets/character/astra/rig/v041/export/regent-study.json','utf8'));
const setup=source.bones, atlas=fs.readFileSync(path+'.atlas','utf8');
const parts={}, tex=createCanvas(2048,4096), g=tex.getContext('2d');
g.drawImage(await loadImage(path+'.png'),0,0);
for(const s of source.slots){
 for(const [key,part] of Object.entries(source.skins[0].attachments[s.name])){
  const [x,y,w,h]=atlas.split('\n'+key+'\nbounds:')[1].split('\n')[0].split(',').map(Number);
  if(part.type==='region'){
   const left=part.x-w/2,top=part.y+h/2;
   assert(!part.rotation&&part.width===w&&part.height===h);
   parts[key]=quad(x,y,w,h,left,top,s.bone);
  }else{
   parts[key]={uv:part.uvs.map((a,i)=>i%2?y+a*h:x+a*w),tri:part.triangles,v:part.vertices};
  }
 }
}
function quad(x,y,w,h,left,top,bone){
 const b=setup.findIndex(j=>j.name===bone);assert(b>=0);
 return {uv:[x,y,x+w,y,x+w,y+h,x,y+h],tri:[0,1,2,2,3,0],
 v:[1,b,left,top,1,1,b,left+w,top,1,1,b,left+w,top-h,1,1,b,left,top-h,1]};
}
function paint(name,x,y,w,h,px,py,bone,fn){
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x+px,y+py);
 const fill=(color,path)=>{g.fillStyle=color;g.fill(new Path2D(path))};
 fn(fill);g.restore();parts[name]=quad(x,y,w,h,-px,py,bone);
}
// New wrist pivots. The near hand can hold a thread or measure a small interval.
paint('thread',8,3640,170,130,22,66,'near_hand',f=>{
 f('#bb797f','M-15 -14L33 -20Q43 -32 70 -28L107 -27Q124 -26 122 -17L76 -12L94 -5L107 -8Q120 -8 119 0Q99 11 90 10L77 8Q76 23 65 24Q48 41 31 23L-14 17Z');
 f('#f6bdb7','M-15 -14L33 -19Q46 -30 69 -26L108 -25Q120 -25 120 -19L70 -14L59 -4L90 0L108 -7Q117 -8 117 0Q92 13 80 6L64 1L54 23L36 25L-14 16Z');
 f('#ffded3','M-15 -15L38 -21Q47 -31 76 -26L108 -25Q119 -25 121 -20L66 -16L53 -2Q79 -1 90 5Q94 13 84 13L61 10L51 21Q44 26 33 18L-14 13Z');
 f('#e9aaa6','M37 15L55 -8L52 4Z M62 -15L71 -21L78 -20Z');
});
paint('quill',186,3640,180,130,24,67,'near_hand',f=>{
 f('#c6848c','M-14 -16L23 -16Q37 -31 71 -25L129 -19Q144 -17 141 -10L87 -8L126 -1Q136 2 130 7L84 6L74 23Q66 29 59 28Q45 36 28 19L-13 16Z');
 f('#f8bbb5','M-14 -16L23 -15L78 -19L125 0Q132 1 129 5L72 2L64 19L52 27L29 18L-14 14Z');
 f('#ffdfd4','M-14 -16L27 -18Q40 -30 69 -24L132 -18Q141 -17 140 -12L69 -10L57 -1Q81 -5 92 3Q97 9 87 10L63 9L47 22L26 16L-14 13Z');
 f('#e6a49e','M37 16L57 -8L48 9Z M75 -17L80 -22L81 -18Z');
});
// Symmetric reading of a relaxed spread hand; the thumb remains on the near side.
paint('unfurl',380,3640,196,146,23,77,'near_hand',f=>{
 f('#c27b82','M-15 -18L22 -19Q41 -29 65 -29L131 -48Q148 -51 139 -42L94 -22L148 -26Q162 -25 153 -18L101 -7L140 -3Q154 -1 145 5L88 5L119 20Q126 29 113 27L67 16L43 21L-14 16Z');
 f('#f2b4ae','M-15 -16L31 -15L70 -24L145 -25Q157 -24 154 -20L84 -7L141 -2Q148 -1 145 3L71 2L118 21Q125 27 114 25L59 11L36 18L-14 14Z');
 f('#ffded2','M-14 -18L25 -19Q42 -27 65 -27L135 -47Q144 -48 139 -44L82 -19L68 -9L95 -5Q102 0 91 3L65 3L38 19L-14 14Z');
 f('#efa9a4','M29 -1L55 -18L70 -17L53 -12Z');
});
paint('decree',586,3640,196,146,24,77,'far_hand',f=>{
 f('#c37b86','M-18 -18L25 -18Q50 -31 79 -19L141 5Q156 12 145 15L112 8L132 17Q145 26 131 25L104 18L113 25Q117 31 106 30L70 16L79 30Q79 37 68 34L37 14L-17 19Z');
 f('#f5b5ae','M-17 -17L41 -16L97 -4L137 19Q143 25 131 23L77 6L112 25Q116 29 107 28L60 10L78 29Q80 37 71 33L36 13L-17 17Z');
 f('#ffded2','M-17 -18L32 -19Q54 -30 80 -17L144 6Q152 10 146 13L80 -3Q74 3 55 4L37 11L-17 15Z');
 f('#ffe9de','M36 -17L60 -21L104 -5L68 -14Z');
});
// Sample Spine itself so curved timelines and partial weights survive the conversion.
function sample(track){
 const json={...source,animations:{idle:track}};
 const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(atlas))).readSkeletonData(json);
 const sk=new S.Skeleton(data),idle=data.findAnimation('idle'),frames=[];
 for(let i=0;i<24*30;i++){
  sk.setToSetupPose();idle.apply(sk,-1,i/30,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
  const lid=sk.findSlot('lids').getAttachment()?.name;
  frames.push([...sk.bones.flatMap(b=>[b.x,b.y,b.rotation].map(x=>+x.toFixed(4))),lid==='closed'?2:lid==='half'?1:0]);
 }
 return frames;
}
const rig={names:setup.map(b=>b.name),parents:setup.map(b=>setup.findIndex(p=>p.name===b.parent)),parts,
 native:sample(live.animations.idle_loop),study:sample(source.animations.idle_loop)};
fs.writeFileSync(out+'rig.json',JSON.stringify(rig));
fs.writeFileSync(out+'atlas.rgba',g.getImageData(0,0,2048,4096).data);
console.log('Exported',Object.keys(parts).length,'parts,',setup.length,'bones, 2 × 24 seconds');
