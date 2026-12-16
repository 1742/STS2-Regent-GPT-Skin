// Continue the same idle shot that supplied scene/v001/collapse-astra.png.
// The actor and eight-ring orrery stay separate from the passing terrain.
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import * as Spine from '../../../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from '../../../rig/raster.mjs';
import {orb} from '../../../vfx/orrery-orb.mjs';
import {C,W,H,S,P,root,loadImage,ease,mix,encode,usePlates,fresh} from './cine.mjs';
import {director} from './director.mjs';
import {arrival} from './arrival.mjs';
import {render} from './assemble.mjs';

const {createCanvas}=createRequire(import.meta.url)('../../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const origin='assets/character/astra/rig/v041/idle/export/regent-study';
const source=ext=>fs.readFileSync(origin+ext,'utf8');
const data=new Spine.SkeletonJson(new Spine.AtlasAttachmentLoader(new Spine.TextureAtlas(source('.atlas'))));
const rig=new Spine.Skeleton(data.readSkeletonData(JSON.parse(source('.json'))));
const idle=rig.data.findAnimation('idle_loop');
const {raster}=await renderer(origin,rig,createCanvas,loadImage,.5,true,[1360,1680,700,1584]);
const original=C(W,H),back=original.getContext('2d');
back.drawImage(await loadImage('assets/execution/astra/v015/scene/collapse.png'),0,0,W,H);
const field=back.getImageData(0,0,original.width,original.height).data;

// The supplied empty plate and ledge match through the first ten frames.
// Keep its tree, dark ground and grass in the small region behind the rig,
// letting the colour of the moving H3 sky pass through the gaps.
function clearStand(g,f,x,y){
 const left=Math.round(198*S),top=Math.round((y-256)*S);
 const width=260*S,height=288*S;
 const plate=g.getImageData(left,top,width,height),rgba=plate.data;
 const offsetX=Math.round((314-x)*S);
 for(let j=0,k=0;j<height;j++){
   const v=(top+j)/S-y;
   // Distant foliage rises only about two thirds as far as her feet.
   const far=f===13?53:f===12?19:f===11?5:0;
   const offsetY=Math.round((489-y-far*(1-ease(v,-70,0)))*S);
   const edge=ease(v,-218,-205)*(1-ease(v,6,26));
   const sky=[0,0,0];
   for(let n=0;n<14;n++){
     const at=4*(j*width+Math.round((190+n*2)*S));
     for(let c=0;c<3;c++)sky[c]=Math.max(sky[c],rgba[at+c]);
   }
   for(let i=0;i<width;i++,k+=4){
     const u=(left+i)/S;
     // As the bright sky comes through, retain the actual curved tree edge
     // above her horns and the dark leaf tips beside the raised hand.
     const head=1-ease(v,-202,-174);
     const lower=ease(v,-159,-126);
     const reach=(f>=11?365-15*lower:371-13*lower)+22*ease(v,-78,-34);
     const a=edge*ease(u,211+51*head,228+53*head)*(1-ease(u,reach,reach+7));
     if(a===0)continue;
     const src=4*((top+j+offsetY)*P+left+i+offsetX);
     const blue=field[src+2],red=field[src];
     const foliage=ease(u,278,291)*ease(blue-red,2,13)*ease(blue,18,31);
     const trunk=(f===13?291:f>=11?289:290)
       -(f===13?.40:f===12?.236:.022)*Math.min(v+200,0)+.0035*Math.max(0,v+199)**2;
     const arch=ease(u,trunk-1,trunk+1);
     const crown=f>=10?1-ease(v,-177,-141):0;
     const mask=mix(foliage,arch,crown);
     const tips=f>=11?ease(u,344,351)*ease(v,-162,-136)*(1-ease(v,-110,-74)):0;
     for(let c=0;c<3;c++){
       const ground=field[src+c];
       const ambient=Math.min(ground,[23,30,19][c]);
       const dusk=mix(ground,ambient,crown*(1-arch));
       const colour=mix(dusk,sky[c],mask);
       const liveLeaf=mix(colour,rgba[k+c],tips);
       rgba[k+c]=mix(rgba[k+c],liveLeaf,a);
     }
   }
 }
 g.putImageData(plate,left,top);
}

function openSky(g){
 // The last bits of the original arm project beyond the new wrist when
 // the camera accelerates downwards. Sample the same moving row of sky.
 const width=108*S,height=84*S;
 const sky=g.getImageData(334*S,128*S,width,height),p=sky.data;
 for(let j=0;j<height;j++){
   const light=[0,0,0];
   for(let i=width-15;i<width;i++)for(let c=0;c<3;c++)light[c]+=p[4*(j*width+i)+c]/15;
   for(let i=0;i<width-15;i++){
     const x=334+i/S,y=128+j/S;
     const arc=196-.13*(x-365);
     const a=ease(y,133,159)*(1-ease(y,arc-4,arc+3))*ease(x,335,343)*(1-ease(x,390,418));
     const k=4*(j*width+i);
     for(let c=0;c<3;c++)p[k+c]=mix(p[k+c],light[c],a);
   }
 }
 g.putImageData(sky,334*S,128*S);
}
// The skyline produces short groups of orange hatch marks as it dissolves.
function horizon(g,u,v,w,h){
 const l=Math.round(u*S),t=Math.round(v*S),a=Math.round(w*S),b=Math.round(h*S);
 const im=g.getImageData(l,t,a,b),p=im.data;
 for(let j=1;j<b-1;j++)for(let i=0;i<a;i++){
   const q=ease(j,0,4*S)*ease(b-j,1,4*S)*ease(i,0,5*S)*ease(a-i,1,5*S);
   for(let c=0;c<3;c++){
     const k=(j*a+i)*4+c;
     p[k]=mix(p[k],mix(p[i*4+c],p[((b-1)*a+i)*4+c],j/(b-1)),q);
   }
 }
 g.putImageData(im,l,t);
}

const footing=[[314,489],[314,489],[314,489],[313.5,489],[313,489],[313,489],[313,489],
 [312.5,489],[312,489],[312,489],[312,484],[312,462],[312,407],[311,319]];
export function drawStand(g,f){
 if(f<=0||f>=footing.length)return;
 const [x,y]=footing[f],t=8+f/24,s=.273;
 clearStand(g,f,x,y);
 if(f===11)horizon(g,581,178,44,25);
 if(f===12){horizon(g,448,174,48,24);horizon(g,531,176,43,20)}
 if(f===13)openSky(g);
 rig.setToSetupPose();
 idle.apply(rig,-1,t,true,[],1,Spine.MixBlend.replace,Spine.MixDirection.mixIn);
 rig.updateWorldTransform(Spine.Physics.update);
 g.save();
 g.translate(x-4,y-2);g.scale(1,.13);
 const shadow=g.createRadialGradient(0,0,0,0,0,65);
 shadow.addColorStop(0,'#090416c0');shadow.addColorStop(1,'#09041600');
 g.fillStyle=shadow;g.fillRect(-65,-65,130,130);g.restore();
 const palm=rig.findBone('orb_anchor'),d=168*s;
 g.save();g.imageSmoothingQuality='high';
 g.drawImage(raster(),x-350*s,y-792*s,680*s,840*s);
 g.drawImage(orb(t,8,2),x+palm.worldX*.5*s-d/2,y-(palm.worldY+155)*.5*s-d/2,d,d);
 g.restore();
}

export const live={...director,entry:{...director.entry,footing,pose:'rig/v040 idle_loop',time:8,drawStand}};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const target=process.argv.slice(2).find(s=>!s.startsWith('--'))??root+(S>1?'/v015':'/v015-preview');
 if(process.argv.includes('--study')){
   const out=fresh(target);
   usePlates(live.plates);
   const shot=arrival(live.entry),c=C(W,H),g=c.getContext('2d');
   await encode(out+'/entry.mp4',c,24,f=>shot.draw(g,f));
 }else await render(target,live);
}
