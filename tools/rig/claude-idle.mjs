import fs from 'node:fs';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
// Local comparison only. Keep all third-party textures outside the asset tree.
export async function claude(C,loadImage,tmp){
 const dir='../sts-2-fool-claude-skin-references/claude-assets/ClaudeFool/.godot/imported/';
 const read=ext=>fs.readFileSync(dir+fs.readdirSync(dir).find(n=>n.startsWith('fool.')&&n.endsWith(ext)));
 const atlas=new S.TextureAtlas(JSON.parse(read('.spatlas')).atlas_data);
 const data=new S.SkeletonBinary(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(new Uint8Array(read('.spskel')));
 const tex=read('.ctex'),i=tex.indexOf('RIFF');
 if(i<0)throw Error('Missing WebP texture');
 const img=await loadImage(tex.subarray(i,i+8+tex.readUInt32LE(i+4)));
 const c=C(img.width,img.height);c.getContext('2d').drawImage(img,0,0);
 fs.writeFileSync(tmp+'ref.png',c.toBuffer('image/png'));
 const s=new S.Skeleton(data),anim=data.findAnimation('idle_loop');
 if(anim.duration!==8)throw Error('Unexpected reference duration');
 const {raster}=await renderer(tmp+'ref',s,C,loadImage,.5,true,[1200,1200,600,1050]);
 let frame=-1;
 return index=>{
  while(frame<index){
   frame++;s.update(.05);anim.apply(s,-1,frame/20,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
   s.updateWorldTransform(S.Physics.update);
  }
  return raster();
 };
}
