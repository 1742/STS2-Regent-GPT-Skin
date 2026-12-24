import fs from 'node:fs';
import {TextureAtlas,AtlasAttachmentLoader,SkeletonBinary} from '../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
const dir='../sts-2-fool-claude-skin-references/claude-assets/ClaudeFool/.godot/imported/',game='references/game-assets/animations/characters/regent/';
const find=ext=>dir+fs.readdirSync(dir).find(x=>x.startsWith('fool.')&&x.endsWith(ext));
const read=fs.readFileSync;
function weights(a,data){
 const ids=new Set(),b=a.bones||[];
 for(let i=0;i<b.length;){const end=i+1+b[i];for(i++;i<end;i++)ids.add(b[i]);}
 return [...ids].map(i=>data.bones[i].name);
}
const rigs={};
for(const id of ['claude','regent','regent_weapon']){
 const c=id==='claude',base=game+id;
 const atlas=new TextureAtlas(c?JSON.parse(read(find('.spatlas'))).atlas_data:read(base+'.atlas','utf8'));
 const data=new SkeletonBinary(new AtlasAttachmentLoader(atlas)).readSkeletonData(new Uint8Array(read(c?find('.spskel'):base+'.skel')));
 const bones=data.bones.map(b=>({name:b.name,parent:b.parent?.name,x:b.x,y:b.y,rotation:b.rotation,length:b.length}));
 const slots=data.slots.map(s=>({name:s.name,bone:s.boneData.name,initial:s.attachmentName,blend:s.blendMode}));
 const parts=data.skins.flatMap(s=>s.getAttachments().map(({slotIndex:i,name,attachment:a})=>({skin:s.name,slot:slots[i].name,name,path:a.path,type:a.constructor.name,weighted:!!a.bones,influences:weights(a,data),vertices:a.worldVerticesLength/2||undefined})));
 const animations=data.animations.map(a=>({name:a.name,duration:+a.duration.toFixed(5),timelines:a.timelines.map(t=>({type:t.constructor.name,bone:bones[t.boneIndex]?.name,slot:slots[t.slotIndex]?.name,keys:t.getFrameCount(),events:t.events?.map(e=>[+e.time.toFixed(5),e.data.name]),attachments:t.attachmentNames}))}));
 const regions=atlas.regions.map(({name,x,y,width,height,degrees})=>({name,x,y,width,height,degrees}));
 rigs[id]={version:data.version,bounds:[data.x,data.y,data.width,data.height],bones,slots,parts,regions,animations,events:data.events.map(e=>e.name),constraints:[data.ikConstraints,data.transformConstraints,data.pathConstraints,data.physicsConstraints].map(l=>l.map(t=>t.name))};
 console.log(id,data.version,rigs[id].bounds,bones.length,slots.length,parts.length,regions.length,animations.length,rigs[id].constraints.map(x=>x.length),Object.entries(Object.groupBy(parts,p=>p.type+p.weighted)).map(([k,v])=>[k,v.length]));
 console.log(bones.map(b=>b.name).join(' ').slice(0,1200),animations.filter(a=>!a.name.includes('/')).map(a=>a.name).join(' ').slice(0,1200));
}
fs.writeFileSync('.godot/rig-analysis/rigs.json',JSON.stringify(rigs));

const tex=read(find('.ctex')),start=tex.indexOf('RIFF');
if(start<0||tex.toString('ascii',start+8,start+12)!=='WEBP')throw Error('Expected embedded WebP');
for(const [id,r] of Object.entries(rigs)){
 const c=id==='claude',bytes=c?tex.subarray(start,start+8+tex.readUInt32LE(start+4)):read(game+id+'.png');
 r.image='data:image/'+(c?'webp':'png')+';base64,'+bytes.toString('base64');
}
const html=read('tools/rig-view.html','utf8').replace('/*DATA*/null',()=>JSON.stringify(rigs).replaceAll('<','\\u003c'));
fs.writeFileSync('design/character/rig-study.html',html);

