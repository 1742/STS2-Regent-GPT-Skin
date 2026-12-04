// Bake the approved fall and a particle-only dissolve into three transparent
// sprite sheets. Coordinates match the v010 combat origin after registration.
import fs from 'node:fs';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from '../rig/raster.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const base='assets/character/rig/v015/export/regent-study',out=process.argv[2];
const atlas=new S.TextureAtlas(fs.readFileSync(base+'.atlas','utf8'));
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(JSON.parse(fs.readFileSync(base+'.json')));
const sk=new S.Skeleton(data),r=await renderer(base,sk,C,loadImage,.375,true,[1920,1664,1120,1584]);
const W=720,H=624,c=C(W,H),g=c.getContext('2d'),im=g.createImageData(W,H);
const sat=x=>Math.min(1,Math.max(0,x)),smooth=x=>sat(x)**2*(3-2*sat(x));
let seed=73;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const edge=Float32Array.from({length:W*H},(_,i)=>{
 const x=i%W,y=Math.floor(i/W);
 return .66*x+.73*y+12*Math.sin(x*.09+y*.04)+6*Math.cos(y*.19)+38*rand();
});
function pose(t){
 sk.setToSetupPose();data.findAnimation('die').apply(sk,-1,t,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 sk.updateWorldTransform(S.Physics.update);r.raster();return r.dst;
}
const last=pose(1.68).slice(),dust=[];
// Emit along the moving silhouette, then fan out into rising, independently
// twinkling four-point stars. Seeded paths keep builds reproducible.
for(let i=0;i<edge.length;i++)if(last[4*i+3]>175&&rand()<.042){
 const x=i%W,y=Math.floor(i/W),birth=1.28+(edge[i]-315)/595+rand()*.065;
 const side=rand()*2-1,large=rand();
 dust.push({x,y,birth,life:.76+rand()*1.05,dx:side*(145+rand()*222)+112,
  dy:370+rand()*373,phase:rand()*6.283,rate:13+rand()*15,
  size:large<.38?1.8+rand()*1.4:4+rand()**2*10});
}
console.log('white particles',dust.length);
// A compact bright core stays legible at combat scale. Longer vertical
// points follow the original Regent sparkle silhouette.
const star=C(48,64),sg=star.getContext('2d');
const halo=sg.createRadialGradient(24,32,1,24,32,22);
halo.addColorStop(0,'#ffffff70');halo.addColorStop(1,'#ffffff00');
sg.fillStyle=halo;sg.fillRect(0,0,48,64);
sg.fillStyle='white';sg.beginPath();
for(const [x,y] of [[24,0],[27,28],[45,32],[27,36],[24,64],[21,36],[3,32],[21,28]])sg.lineTo(x,y);
sg.closePath();sg.fill();sg.fillRect(21,29,6,6);
for(let page=0;page<3;page++){
 // The first sheet keeps the original standing resolution. The later two
 // cover a wider area above the character for the rising particles.
 const w=page?384:320,h=page?384:352,scale=page ? .375 : .5;
 const ox=page?192:186.5,oy=page?340:300.25;
 const sheet=C(w*8,h*5),a=sheet.getContext('2d'),tile=C(w,h),b=tile.getContext('2d');
 for(let j=0;j<40;j++){
  const t=(page*40+j)/32,cut=300+672*sat((t-1.28)/1.13),v=im.data;
  v.set(t<1.68?pose(t):last);
  if(t>1.28)for(let i=0;i<edge.length;i++){
   const k=i*4;if(!v[k+3])continue;
   const d=edge[i]-cut,f=smooth((58-d)/63);
   for(let z=0;z<3;z++)v[k+z]+=(255-v[k+z])*f;
   v[k+3]*=smooth((d+14)/35);
  }
  g.putImageData(im,0,0);b.clearRect(0,0,w,h);
  const left=ox-405*scale,top=oy-592.5*scale;
  b.drawImage(c,left,top,W*scale,H*scale);
  for(const p of dust){
   const age=t-p.birth,u=age/p.life;if(u<0||u>=1)continue;
   const fan=u*(1.55-.55*u),wave=Math.sin(p.phase+u*5);
   const x=left+(p.x+p.dx*fan+wave*30*u)*scale;
   const y=top+(p.y-p.dy*(.88*u+.12*u*u))*scale;
   const border=sat(Math.min(x,y,w-x,h-y)/32);
   const pulse=.48+.52*(.5+.5*Math.sin(p.phase+age*p.rate))**2;
   b.globalAlpha=border*sat(age*26)*smooth((1-u)/.42)*smooth((3.71-t)/.36)*(.56+.44*pulse);
   const size=p.size*(.55+.65*pulse);
   if(p.size<4){b.fillStyle='white';b.fillRect(x,y,1.25,1.25)}
   else b.drawImage(star,x-size*.375,y-size*.5,size*.75,size);
  }
  b.globalAlpha=1;a.drawImage(tile,(j%8)*w,Math.floor(j/8)*h);
 }
 fs.writeFileSync(out+'/death'+page+'.sheet',sheet.toBuffer('image/png'));
}
