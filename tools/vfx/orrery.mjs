import fs from 'node:fs';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const base='assets/character/rig/v021/export/regent-study',read=e=>fs.readFileSync(base+'.'+e,'utf8');
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(read('atlas')))).readSkeletonData(JSON.parse(read('json')));
const sk=new S.Skeleton(data),idle=data.findAnimation('idle_loop'),tau=2*Math.PI;
function palm(t){
 sk.setToSetupPose();idle.apply(sk,-1,t,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);sk.updateWorldTransform(S.Physics.update);
 const b=sk.findBone('far_hand'),x=b.worldX+60*b.a+38*b.b,y=b.worldY+60*b.c+38*b.d;
 return [328+(648+x)*240/1120,39+(1572-y)*240/1120];
}
function star(g,x,y,r,color){
 g.beginPath();for(let i=0;i<8;i++){const a=i*tau/8,s=i%2?.29:1;g.lineTo(x+Math.cos(a)*s*r*.78,y+Math.sin(a)*s*r)}
 g.closePath();g.fillStyle=color;g.fill();
}
function orb(t,count,primary=count){
 const quiet=primary<count;
 const c=C(288,288),g=c.getContext('2d');g.scale(4,4);g.translate(36,36);
 const u=t*tau/24,items=[];
 const glow=g.createRadialGradient(0,0,0,0,0,21);glow.addColorStop(0,'#ffdb8699');glow.addColorStop(1,'#ffcf6500');g.fillStyle=glow;g.fillRect(-22,-22,44,44);
 // The two basis vectors span a circular orbit. Its normal precesses;
 // an asymmetric gap and a bead show rotation about that normal.
 const rings=[
  [25,-.54+.63*Math.sin(2*u),1.19+.59*Math.sin(2*u+.2),2*u,'#ffdb89','#ab815e'],
  [20,.78+.73*Math.sin(2*u+2),1.12+.69*Math.sin(2*u+2.8),-3*u+2,'#fff1c6','#bb997c'],
  [15,1.52+.62*Math.sin(3*u+1),1.21+.61*Math.sin(3*u+4),4*u+4,'#e2ccff','#9479ae']
 ];
 // Insert intermediate radii so existing orbits retain their exact paths.
 for(const [i,r] of [22.5,17.5,13,23.75,18.75,16.25,21.25].entries()){
  const phase=(i+1)*2.399963,rate=2+i%3;
  rings.push([r,phase+.46*Math.sin(rate*u+phase),1.08+.56*Math.cos(rate*u-phase),
   (i%2?1:-1)*(2+i%4)*u+phase,i%3===1?'#e2ccff':'#ffdf9e',i%3===1?'#9479ae':'#ab815e']);
 }
 for(const [index,[r,a,b,spin,lit,dim]] of rings.slice(0,count).entries()){
  const fine=index>=primary;
  function point(q){
   const x=r*Math.cos(q+spin),y=r*Math.sin(q+spin);
   return [x*Math.cos(a)-y*Math.cos(b)*Math.sin(a),x*Math.sin(a)+y*Math.cos(b)*Math.cos(a),y*Math.sin(b)];
  }
  for(let j=0;j<144;j++){
   if(fine&&((j+index*11)%72)>39)continue;
   if(j<5||j>138||Math.abs(j-72)<3)continue;
   const p=point(j*tau/144),q=point((j+1)*tau/144),z=(p[2]+q[2])/2;
   items.push([z,()=>{g.lineCap='round';g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.strokeStyle=fine?(z>0?'#c3a277':'#79677b'):(z>0?lit:dim);g.lineWidth=fine ? .84 : (z>0?1.48:1.12);g.stroke()}]);
  }
  if(fine)continue;
  const [x,y,z]=point(0);items.push([z,()=>{g.beginPath();g.arc(x,y,2.55,0,tau);g.fillStyle='#5a4250';g.fill();g.beginPath();g.arc(x,y,1.95,0,tau);g.fillStyle=lit;g.fill()}]);
 }
 items.push([quiet?30:0,()=>{star(g,0,0,13,'#8c5939');star(g,0,0,12,'#ffd071');star(g,0,0,8.8,'#fffcec')}]);
 for(const [,paint] of items.sort((a,b)=>a[0]-b[0]))paint();
 return c;
}
const compare=process.argv.includes('--compare');
if(compare||process.argv.includes('--limit')){
 const variants=compare?[[4,4],[6,3],[8,2]]:[[3,3],[4,4],[5,5],[6,6],[8,8],[10,10],[8,2]];
 const dir=compare?'.godot/orrery-v003/':'.godot/orrery-v002/';fs.mkdirSync(dir,{recursive:true});
 for(let i=0;i<480;i+=2){
  const t=i/20,[x,y]=palm(t-.09),cy=y-34+1.35*Math.sin(t*tau/4);
  const bg=await loadImage('.godot/v021-idle-frames/pair-'+i+'.png');
  const c=C(305*variants.length,391),g=c.getContext('2d'),z=C(216*variants.length,216),h=z.getContext('2d');
  g.imageSmoothingQuality=h.imageSmoothingQuality='high';
  h.fillStyle='#1b2024';h.fillRect(0,0,z.width,z.height);
  for(const [j,[n,primary]] of variants.entries()){
   const o=orb(t,n,primary);
   g.drawImage(bg,305,0,305,391,j*305,0,305,391);
   g.drawImage(o,x-305+j*305-36,cy-36,72,72);
   h.drawImage(o,j*216,0,216,216);
  }
  fs.writeFileSync(dir+i+'.png',c.toBuffer('image/png'));
  fs.writeFileSync(dir+'z'+i+'.png',z.toBuffer('image/png'));
 }
}else{
const out='.godot/orrery-v001/';fs.mkdirSync(out,{recursive:true});
for(let i=0;i<480;i++){
 const t=i/20,[x,y]=palm(t-.09),cy=y-34+1.35*Math.sin(t*tau/4);
 const bg=await loadImage('.godot/v021-idle-frames/pair-'+i+'.png');
 const c=C(610,391),g=c.getContext('2d'),z=C(576,288),h=z.getContext('2d');
 g.imageSmoothingQuality='high';h.fillStyle='#1b2024';h.fillRect(0,0,576,288);
 for(let j=0;j<2;j++){
  const o=orb(t,j+2);g.drawImage(bg,305,0,305,391,j*305,0,305,391);
  g.drawImage(o,x-305+j*305-36,cy-36,72,72);h.drawImage(o,j*288,0);
 }
 fs.writeFileSync(out+i+'.png',c.toBuffer('image/png'));
 fs.writeFileSync(out+'z'+i+'.png',z.toBuffer('image/png'));
}

}
