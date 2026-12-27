// Both variants use v021's orbit, release clock and fracture simulation.
import fs from 'node:fs';
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url),{createCanvas}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const out=process.argv[2],scale=.875,w=1792,h=1120,c=createCanvas(w,h),g=c.getContext('2d');
const name=process.argv[3]==='--comet'?'comet':'meteor';
const surface=req('../vfx/meteor-surface/v001/surface.js')(15);
const draw=req('../vfx/meteor/meteor.js')(g,null,null,req('../vfx/meteor/orbit.js').orbitGeometry,
 ctx=>{
  if(name==='meteor')ctx.surface=surface;
  const art=req('../vfx/meteor/crystal.js')(ctx,true,req('../vfx/meteor/shatter.js'));
  if(name!=='comet')return art;
  const release=req('../vfx/comet/v004/release.js');
  return req('../vfx/comet/v004/paint.js')({...ctx,surface},art,release);
 },
 {clock:t=>t,illuminate:req('../vfx/meteor/light.js')});
const lines=[];
let bytes=0;
for(const far of [false,true]){
 // Once the tail and contact flash die away both targets share the same debris.
 for(let i=-15;i<=(far||name==='comet'?18:57);i++){
  const t=270+(i<0?10*i:1000*i/60);
  surface.frame(i);
  g.resetTransform();g.clearRect(0,0,w,h);g.translate(320,510);g.scale(scale,scale);
  const p=draw(t,far,false,false,false,true);
  const ox=i<0?p.x:p.targetX,oy=i<0?p.y:p.targetY;
  const data=c.data();
  let l=w,b=0,r=0,a=h;
  for(let y=0;y<h;y++)for(let x=0,j=y*w*4+3;x<w;x++,j+=4){
   if(data[j]<3)continue;
   l=Math.min(l,x);r=Math.max(r,x);a=Math.min(a,y);b=y
  }
  if(l>r){l=a=r=b=3}
  l=Math.max(0,l-2);a=Math.max(0,a-2);
  const tile=createCanvas((r-l+6)&~3,(b-a+6)&~3);
  tile.getContext('2d').drawImage(c,-l,-a);
  const file=name+(+far)+'_'+i+'.sheet';
  fs.writeFileSync(out+'/'+file,tile.toBuffer('image/png'));
  bytes+=tile.width*tile.height*4;
  lines.push([+far,i,file,(l-320)/scale-ox,(a-510)/scale-oy,1/scale,p.angle,tile.width,tile.height].join('\t'))
 }
}
fs.writeFileSync(out+'/'+name+'.tsv',lines.join('\n')+'\n');
console.log(name,'frames',lines.length,'RGBA MiB',Math.round(bytes/1048576));
