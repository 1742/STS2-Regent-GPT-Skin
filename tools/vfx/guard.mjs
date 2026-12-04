import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from '../rig/raster.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const root='assets/character/rig/v004/',base=root+'export/regent-study',out='assets/vfx/guard/v001/';
fs.mkdirSync(out,{recursive:true});
const read=x=>fs.readFileSync(base+x,'utf8');
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(read('.atlas')))).readSkeletonData(JSON.parse(read('.json')));
const s=new S.Skeleton(data),idle=data.findAnimation('idle_loop'),{raster}=await renderer(base,s,C,loadImage,.4,true);
assert.equal(idle.duration,12);
const bg=C(1280,720),b=bg.getContext('2d');
b.drawImage(await loadImage(root+'idle-only/idle.png'),0,0);
// Restore the narrow strip hidden by the screenshot's baked-in actor.
// Interpolate between nearby scenery, retaining the original shadow and HUD.
const patch=b.getImageData(220,270,160,220),p=patch.data;
for(let y=0;y<220;y++){
 let l=160,r=-1;
 for(let x=12;x<147;x++){
  const i=(160*y+x)*4;
  if(p[i+2]>33){l=Math.min(l,x);r=x}
 }
 if(r<0)continue;
 l-=4;r+=4;
 for(let x=l+1;x<r;x++)for(let k=0;k<3;k++){
  const i=640*y+k,f=(x-l)/(r-l);
  p[i+4*x]=p[i+4*l]*(1-f)+p[i+4*r]*f;
 }
}
b.putImageData(patch,220,270);
const frame=C(1280,720),v=frame.getContext('2d'),tile=C(1080,900),g=tile.getContext('2d');
const tau=2*Math.PI,cl=x=>Math.max(0,Math.min(1,x)),ease=x=>cl(x)**2*(3-2*cl(x)),gold='#ffda86',ice='#bcf3ff';
function alpha(a,draw){g.save();g.globalAlpha*=cl(a);draw();g.restore()}
function path(points,color,w=1,fill=false){
 g.beginPath();for(const [x,y] of points)g.lineTo(x,y);
 if(fill){g.fillStyle=color;g.fill()}else{g.strokeStyle=color;g.lineWidth=w;g.stroke()}
}
function halo(x,y,r,c,a){
 alpha(a,()=>{const h=g.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,c);h.addColorStop(.34,c+'59');h.addColorStop(1,c+'00');g.fillStyle=h;g.fillRect(x-r,y-r,2*r,2*r)})
}
function star(x,y,r,c){
 halo(x,y,2.6*r,c,.55);
 path([[x,y-r],[x+r*.14,y-r*.14],[x+r*.77,y],[x+r*.14,y+r*.14],[x,y+r],[x-r*.14,y+r*.14],[x-r*.77,y],[x-r*.14,y-r*.14]],c,1,true);
 path([[x-r*.22,y],[x+r*.22,y]],'white',1.7);
}
const arc=(fn,a,b,n=90)=>Array.from({length:n+1},(_,i)=>fn(a+(b-a)*i/n));
function circle(x,y,r,a,b,c,w){path(arc(t=>[x+r*Math.cos(t),y+r*Math.sin(t)],a,b),c,w)}
// Local coordinates in 720p pixels, origin at the centre of the celestial sphere.
function effect(t,front){
 if(t<0||t>=.83)return;
 const grow=ease((t-.045)/.24),fade=1-ease((t-.34)/.44),flash=Math.exp(-(((t-.29)/.066)**2)),drift=cl(t/.8);
 if(!front){
  alpha(grow*fade,()=>{
   g.save();g.translate(0,103);g.scale(1,.14);halo(0,0,97,'#78caff',.47);
   for(let i=0;i<4;i++)circle(0,0,77,i*1.57+drift,i*1.57+drift+1.28,ice,2);
   circle(0,0,64,0,tau,gold,1.4);g.restore();
   halo(67,-13,101,'#509cff',.27+flash*.18);
  });
 }
 // Split each projected orbit at its depth crossings.
 alpha(fade,()=>{
  for(let j=0;j<2;j++){
   const angle=(j?-.34:-1.22)+(1-grow)*(j?.72:-.63)+drift*.14;
   const point=(a,d=0)=>{
    const x=(108+d)*Math.cos(a),y=((j?34:51)+d)*Math.sin(a);
    return [x*Math.cos(angle)-y*Math.sin(angle),x*Math.sin(angle)+y*Math.cos(angle)];
   };
   const start=j?0:tau,end=start+(j?1:-1)*tau*grow;
   const lo=Math.max(front?0:Math.PI,Math.min(start,end)),hi=Math.min(front?Math.PI:tau,Math.max(start,end));
   if(hi<=lo)continue;
   alpha(front?.95:.69,()=>{
    const line=arc(a=>point(a),lo,hi);
    path(line,'#16335399',3.4);path(line,ice,1.5);
    g.setLineDash([10,4,1,5]);path(arc(a=>point(a,5),lo,hi),gold,.69);g.setLineDash([]);
    for(let k=0;k<48;k++){const a=k*tau/48+drift*.19;if(a>lo&&a<hi&&k%12<5)path([point(a,1),point(a,k%4?4:8)],gold,.95)}
    if(end>=lo&&end<=hi&&grow<1)star(...point(end),6,ice);
   });
  }
 });
 if(!front)return;
 const lock=ease((t-.09)/.19),x=48+53*lock,y=-29+18*lock-12*Math.sin(lock*Math.PI);
 alpha((1-ease((t-.34)/.28))*ease(t/.045),()=>{
  const a=t*4;circle(x,y,13,a,a+2.1,gold,1);circle(x,y,13,a+3,a+5.2,gold,1);
  star(x,y,9+flash*13,'#fff3ba');
 });
 // A curved shield of translucent, engraved gores. The bright edge faces the enemy.
 const shell=ease((t-.12)/.17),life=1-ease((t-.32)/.29);
 if(shell*life>0)alpha(life,()=>{
  const span=1.14*shell,pt=(a,d=0)=>[101*Math.cos(a)-d*Math.cos(a*.94),-11+101*Math.sin(a)];
  const grad=g.createLinearGradient(42,0,103,0);
  grad.addColorStop(0,'#477fce0a');grad.addColorStop(.62,'#699fee55');grad.addColorStop(.94,'#8be5ff99');grad.addColorStop(1,'#eaffffed');
  const depth=a=>33*Math.max(0,1-(a/span)**2);
  path([...arc(a=>pt(a),-span,span),...arc(a=>pt(a,depth(a)),span,-span)],grad,1,true);
  for(const f of [.38,1])path(arc(a=>pt(a,depth(a)*f),-span,span),f===1?ice:'#b2daff99',.9);
  for(let k=-24;k<=24;k++){
   const a=k*.045;if(Math.abs(a)>=span)continue;
   path([pt(a,3),pt(a+.012,Math.min(depth(a),k%5?7:15))],k%5?ice:gold,k%5?.65:1.6);
  }
  const rim=arc(a=>pt(a),-span,span);
  path(rim,'#68cfff44',7);path(rim,'#eaffff',2+flash);
  for(const sign of [-1,1])star(...pt(sign*span),5,ice);
  if(lock>.99){halo(101,-11,42,ice,.6*flash);star(101,-11,10+flash*12,'#fff6c6')}
 });
 alpha(ease((t-.21)/.09)*(1-ease((t-.38)/.45)),()=>{
  for(let i=0;i<19;i++){
   const a=i*2.4,r=85+(i%5)*6+drift*22;
   star(r*Math.cos(a),r*.81*Math.sin(a)-drift*12,i%4?1.35:3.8,i%3?ice:gold);
  }
 });
}
const half=C(540,450),h=half.getContext("2d");
function draw(time,t){
 s.setToSetupPose();idle.apply(s,-1,time,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);s.updateWorldTransform(S.Physics.update);
 const actor=raster(),ag=actor.getContext('2d');
 if(t>=0&&t<.7){
  ag.save();ag.globalCompositeOperation='source-atop';ag.globalAlpha=ease(t/.1)*(1-ease((t-.29)/.36));
  const light=ag.createLinearGradient(240,0,386,0);light.addColorStop(0,'#68adff00');light.addColorStop(1,'#adf5ffbb');ag.fillStyle=light;ag.fillRect(0,0,480,664);ag.restore();
 }
 g.resetTransform();g.clearRect(0,0,1080,900);g.scale(3,3);g.translate(180,150);
 effect(t,false);
 const scale=.205*2/3;
 g.drawImage(actor,-650*scale,106-1584*scale,1200*scale,1660*scale);
 effect(t,true);
 h.clearRect(0,0,540,450);h.drawImage(tile,0,0,540,450);
 v.drawImage(bg,0,0);v.drawImage(half,135,233,360,300);
}
draw(1.29,.29);fs.writeFileSync(out+'peak.png',frame.toBuffer('image/png'));
if(process.argv.includes('--still'))process.exit(0);
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const enc=spawn(ff,['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','60','-i','pipe:0','-c:v','libx264','-threads','4','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',out+'guard.mp4'],{stdio:['pipe','inherit','inherit']});
const done=once(enc,'exit');
for(let i=0;i<720;i++){
 const time=i/60;draw(time,time%3-1);
 if(!enc.stdin.write(v.getImageData(0,0,1280,720).data))await once(enc.stdin,'drain');
}
enc.stdin.end();assert.equal((await done)[0],0);
assert.equal(spawnSync(ff,['-y','-loglevel','error','-i',out+'guard.mp4','-t','3','-filter_complex','crop=540:360:102:192,fps=30,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle','-loop','0',out+'detail.gif'],{stdio:'inherit'}).status,0);
