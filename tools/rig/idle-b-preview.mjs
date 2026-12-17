// Offline study. Composites that include Claude stay under references/.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
import {orb} from '../vfx/orrery-orb.mjs';
import {rigBase} from './paths.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const versions=['v041','v050','v051','v052'];
const cache='.godot/idle-b/',width=520,height=660,fps=25,frames=24*fps;
fs.mkdirSync(cache,{recursive:true});

async function render(version,stills){
 const base=rigBase('assets/character/astra/rig/'+version+'/');
 const loader=new S.AtlasAttachmentLoader(new S.TextureAtlas(fs.readFileSync(base+'.atlas','utf8')));
 const sk=new S.Skeleton(new S.SkeletonJson(loader).readSkeletonData(JSON.parse(fs.readFileSync(base+'.json'))));
 const idle=sk.data.findAnimation('idle_loop'),scale=.4,X=292,Y=626;
 const {raster,dst}=await renderer(base,sk,C,loadImage,scale,true,[1300,1650,X/scale,Y/scale]);
 const canvas=C(width,height),g=canvas.getContext('2d');
 const foot=n=>sk.findBone(n);
 const output=stills?null:fs.createWriteStream(cache+version+'.rgba');
 let x,y;
 const issues=new Set();
 // Warm the exponential follower on the previous cycle, including the end
 // of the 4 s vertical bob. Orb art updates at the shipped 20 fps.
 for(let i=-fps;i<frames;i++){
  const t=(i+frames)%frames/fps;
  sk.setToSetupPose();
  idle.apply(sk,-1,t+1e-7,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
  sk.updateWorldTransform(S.Physics.update);
  const b=foot('orb_anchor'),tx=X+scale*b.worldX;
  const ty=Y-scale*b.worldY+(-32.53+1.29*Math.sin(t*Math.PI/2))*scale/.205;
  const f=1-Math.exp(-1/fps/.075);
  x=i===-fps?tx:x+(tx-x)*f;y=i===-fps?ty:y+(ty-y)*f;
  if(i<0)continue;
  if(stills&&![0,25,46,68,107,149,214,249,300,380,453,526].includes(i))continue;
  const image=raster();
  for(const n of ['neck','near_elbow','far_elbow','near_hand','far_hand','spine','hip']){
   const a=foot(n),p=Math.round(Y-a.worldY*scale)*width+Math.round(X+a.worldX*scale);
   if(dst[4*p+3]<220)issues.add(n);
  }
  for(let j=0;j<height;j++)assert(!dst[j*width*4+3]&&!dst[((j+1)*width-1)*4+3]);
  for(let j=0;j<width;j++)assert(!dst[j*4+3]&&!dst[((height-1)*width+j)*4+3]);
  g.fillStyle='#202634';g.fillRect(0,0,width,height);
  g.fillStyle='#141a27';g.beginPath();g.ellipse(264,627,83,7,0,0,Math.PI*2);g.fill();
  g.drawImage(image,0,0);
  const size=168*scale;
  g.imageSmoothingQuality='high';
  g.drawImage(orb(Math.floor(t*20+1e-6)/20,8,2),x-size,y-size,size*2,size*2);
  if(stills||[0,68,249,300].includes(i))fs.writeFileSync(cache+version+'-'+i+'.png',canvas.toBuffer('image/png'));
  if(output&&!output.write(Buffer.from(g.getImageData(0,0,width,height).data)))await once(output,'drain');
 }
 if(output){output.end();await once(output,'finish')}
 console.log(version,stills?'stills':'600 frames','joint gaps',[...issues]);assert.equal(issues.size,0);
}
const version=process.argv[2];
if(versions.includes(version))await render(version,process.argv.includes('--stills'));
else await Promise.all(versions.map(async v=>{
 const child=spawn(process.execPath,[process.argv[1],v,...process.argv.slice(2)],{stdio:'inherit'});
 const [code]=await once(child,'exit');assert.equal(code,0);
}));
