// Bombardment v006. The game maps this straight wake to the live viewport.
// Ground and fracture frames stay upright while the wake rotates independently.
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {bombardPaint} from './rock.mjs';
import strata from './ground.mjs';
const req=createRequire(import.meta.url);
const {createCanvas}=req('../../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const meteor=req('../../meteor/meteor.js');
const crush=req('../../meteor/shatter.js'),illuminate=req('../../meteor/light.js');
const out=process.argv[2],angle=21*Math.PI/180,span=795;
const scale=.875,w=2080,h=960,ox=1040,oy=648;
const c=createCanvas(w,h),g=c.getContext('2d');
const head=[-50,-63]; // Bombard.Aim, relative to the seam at y=34
function straight(x,y){
 return {x:0,y:0,a:span,end:0,tangent:()=>angle,
  point:v=>[x+v*span*Math.cos(angle),y+v*span*Math.sin(angle)]}
}
const path=straight(0,0);
const surface=req('../../meteor-surface/v001/surface.js')(24);
const spin=q=>-.61+.81*q;
const {boulder}=bombardPaint(g,surface,q=>angle-spin(q));
function shell(){
 g.save();g.scale(1.175,1.175);boulder();g.restore()
}
let wake,bow;
const impact=meteor(g,null,null,()=>straight(...head),ctx=>{
 // Cool the paint toward the vanishing tips. The outline, sparks, timing
 // and v021 crystal palette are independent of these six brush colors.
 function heat(core,middle,tip){
  const grad=g.createLinearGradient(0,0,-span*Math.cos(angle),-span*Math.sin(angle));
  grad.addColorStop(0,core);grad.addColorStop(.48,middle);grad.addColorStop(1,tip);
  return grad
 }
 ctx.trailPalette={
  shade:heat('#ed6a31','#ad3940','#482246'),
  mauve:heat('#f08235','#bf4142','#622540'),
  lilac:heat('#fff4af','#ffac42','#eb4831'),
  rose:heat('#ffcc68','#f56a2a','#b63b41'),
  ivory:heat('#fffde1','#ffe094','#ff7839'),
  sun:'#ffbe47'
 };
 const art=strata(ctx,crush);
 wake=art.trail;bow=art.bow;
 // Split the rock shell at the very same centroids that drive compression,
 // spin, bounce and friction in the v021 renderer.
 art.trail=()=>{};
 art.slab=(i,heat)=>{
  const p=ctx.slabs[i];
  g.save();g.beginPath();p.forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y));
  g.closePath();g.clip();shell();
  ctx.at(0,0,0,heat,()=>{
   ctx.line([...p,p[0]],'#ff9c36',7);
   ctx.line([...p,p[0]],'#fff8d6',2.6)
  });
  g.restore()
 };
 return art
},{clock:t=>t,illuminate});
function flight(i){
 const q=(i+24)/24,t=i<0?76+194*q:270+i*1000/60;
 if(i<0){
  g.save();g.rotate(angle);
  const halo=g.createRadialGradient(0,0,55,0,0,169);
  halo.addColorStop(0,'#ffb65799');halo.addColorStop(1,'#ffaf4700');
  g.fillStyle=halo;g.fillRect(-170,-170,340,340);g.restore()
 }
 wake(path,0,t);
 if(i<0){
  g.save();g.rotate(angle);bow();g.restore();
  g.save();g.rotate(spin(q));shell();g.restore()
 }
}
const lines=[];
for(const flying of [true,false]){
 for(let i=flying?-24:0;i<=(flying?9:57);i++){
  surface.frame(i);
  g.resetTransform();g.clearRect(0,0,w,h);g.translate(ox,oy);g.scale(scale,scale);
  if(flying)flight(i);else impact(270+i*1000/60,false,false,false,false,true);
  let l=w,r=0,a=h,b=0;
  const data=c.data();
  for(let y=0;y<h;y++)for(let x=0,j=y*w*4+3;x<w;x++,j+=4){
   if(data[j]<3)continue;
   l=Math.min(l,x);r=Math.max(r,x);a=Math.min(a,y);b=Math.max(b,y)
  }
  if(l>r){l=r=ox;a=b=oy}
  if(l<2||a<2||r>=w-2||b>=h-2)throw Error('Clipped bombardment '+flying+' '+i);
  l-=2;a-=2;
  const tile=createCanvas((r-l+6)&~3,(b-a+6)&~3);
  tile.getContext('2d').drawImage(c,-l,-a);
  const file='bombard'+(+flying)+'_'+i+'.sheet';
  fs.writeFileSync(out+'/'+file,tile.toBuffer('image/png'));
  lines.push([+flying,i,file,(l-ox)/scale,(a-oy)/scale,1/scale,angle,tile.width,tile.height].join('\t'))
 }
}
fs.writeFileSync(out+'/bombard.tsv',lines.join('\n')+'\n');
console.log('Bombardment','v006','frames',lines.length)
