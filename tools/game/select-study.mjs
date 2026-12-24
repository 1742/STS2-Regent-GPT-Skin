// Offline study only. All reference renders stay under ignored references/.
import fs from 'node:fs';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from '../rig/raster.mjs';
const require=createRequire(import.meta.url),deps='../../.godot/rig-analysis/node_modules/';
const {createCanvas,loadImage}=require(deps+'@napi-rs/canvas');
const {GIFEncoder,quantize,applyPalette}=require(deps+'gifenc');
const out='references/select-study/';
fs.mkdirSync(out,{recursive:true});
for(const claude of [false,true]){
 const name=claude?'claude':'regent',base=claude?'../sts-2-fool-claude-skin-references/claude-assets/ClaudeFool/claude_fool/select/claude_select':'references/game-assets/animations/character_select/regent/characterselect_regent';
 const read=e=>fs.readFileSync(base+e);
 const atlas=new S.TextureAtlas(claude?JSON.parse(read('.spatlas')).atlas_data:read('.atlas').toString());
 const d=new S.SkeletonBinary(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(new Uint8Array(read(claude?'.spskel':'.skel')));
 const parts=d.skins.flatMap(s=>s.getAttachments().map(({attachment:a,name})=>({name,skin:s.name,type:a.constructor.name,vertices:a.worldVerticesLength/2||4,weighted:!!a.bones})));
 const data={version:d.version,regions:atlas.regions.length,bones:d.bones.map(b=>b.name),slots:d.slots.map(s=>s.name),skins:d.skins.map(s=>s.name),parts,animations:{}};
 console.log(name,d.version,atlas.regions.length,d.bones.length,d.slots.length,data.skins,parts.filter(p=>p.vertices>4));
 for(const anim of d.animations){
   const tracks=anim.timelines.map(t=>({type:t.constructor.name,target:d.bones[t.boneIndex]?.name??d.slots[t.slotIndex]?.name,keys:t.getFrameCount(),attachments:t.attachmentNames,frames:Array.from(t.frames),deform:t.vertices?.length}));
   data.animations[anim.name]={duration:anim.duration,tracks};
   console.log(anim.name,anim.duration,tracks.length);
   for(const [type,group] of Object.entries(Object.groupBy(tracks,t=>t.type)))console.log(type,group.map(t=>t.target+'('+t.keys+')').join(', '));
 }
 fs.writeFileSync(out+name+'.json',JSON.stringify(data,null,2));
 const hover=process.argv.includes('--hover')&&!claude;
 if(!process.argv.includes('--render')&&!hover)continue;
 const s=new S.Skeleton(d);
 if(!claude)s.setSkinByName('normal');
 // Standard 1920x1080 layout, AnimatedBg pivot (1280,600), scale 1.1.
 const x=892+1.1*((claude?1206:135)-1280),y=520+1.1*((claude?615.655:59)-600);
 const {raster}=await renderer(base,s,createCanvas,loadImage,0.125,true,[3840,2160,0,0]);
 const project=(_,v)=>{for(let i=0;i<v.length;i+=2){v[i]=2*(x+.506*v[i]);v[i+1]=2*(.506*v[i+1]-y)}};
 const canvas=createCanvas(480,270),g=canvas.getContext('2d');
 if(hover){
   // Composite all seven separate hover states into one explanatory frame.
   const sheet=createCanvas(960,270),ctx=sheet.getContext('2d');
   for(const skin of d.skins.filter(k=>k.name!=='default').sort((a,b)=>Number(b.name==='normal')-Number(a.name==='normal'))){
     s.setSkin(skin);s.setToSetupPose();
     d.animations[0].apply(s,-1,0,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
     s.updateWorldTransform(S.Physics.pose);
     if(skin.name==='normal'){
       const frame=raster(false,project);ctx.drawImage(frame,0,0);ctx.drawImage(frame,480,0);
     }else{
       const ids=new Set(skin.getAttachments().map(a=>a.slotIndex));
       for(const slot of s.slots)if(!ids.has(slot.data.index))slot.setAttachment(null);
       ctx.drawImage(raster(false,project),480,0);
     }
   }
   fs.writeFileSync(out+'hover.png',sheet.toBuffer('image/png'));
   if(!process.argv.includes('--render'))continue;
   s.setSkinByName('normal');
 }
 for(const anim of d.animations){
   const gif=GIFEncoder(),n=Math.ceil(anim.duration*12);
   let palette;
   for(let i=0;i<n;i++){
     s.setToSetupPose();anim.apply(s,-1,i*anim.duration/n,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
     s.updateWorldTransform(S.Physics.pose);
     g.fillStyle='#161021';g.fillRect(0,0,480,270);g.drawImage(raster(false,project),0,0);
     if(!i)fs.writeFileSync(out+name+'-'+anim.name+'.png',canvas.toBuffer('image/png'));
     const pixels=g.getImageData(0,0,480,270).data;
     palette??=quantize(pixels,256);
     gif.writeFrame(applyPalette(pixels,palette),480,270,{palette:i?undefined:palette,delay:10*(Math.round((i+1)*100*anim.duration/n)-Math.round(i*100*anim.duration/n))});
   }
   gif.finish();fs.writeFileSync(out+name+'-'+anim.name+'.gif',gif.bytes());
 }
}
