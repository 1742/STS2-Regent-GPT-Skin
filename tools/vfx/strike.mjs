import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from '../rig/raster.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const root='assets/character/rig/v005/',base=root+'export/regent-study',out='assets/vfx/strike/v001/';
fs.mkdirSync(out,{recursive:true});
const read=x=>fs.readFileSync(base+x,'utf8');
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(read('.atlas')))).readSkeletonData(JSON.parse(read('.json')));
const s=new S.Skeleton(data),idle=data.findAnimation('idle_loop'),{raster}=await renderer(base,s,C,loadImage,.4,true);
assert.equal(idle.duration,12);
const bg=C(1280,720),b=bg.getContext('2d');
b.drawImage(await loadImage(root+'combat/idle.png'),0,0);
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
const frame=C(1280,720),v=frame.getContext('2d'),tile=C(2112,624),g=tile.getContext('2d');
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

// Two compass strokes meet at the target. Coordinates are in the 720p battle view.
const white='#fffef7',blue='#74caff',hit=.20;
function ribbon(fn,a,b,width,color){
 const edges=[[],[]];
 for(let i=0;i<=96;i++){
  const u=i/96,q=a+(b-a)*u,[x,y]=fn(q),[xx,yy]=fn(q+.0001);
  const k=width(u)/Math.hypot(xx-x,yy-y);
  for(const j of [0,1]){
   const d=(j-.5)*k;
   edges[j].push([x-(yy-y)*d,y+(xx-x)*d]);
  }
 }
 path(edges[0].concat(edges[1].reverse()),color,1,true);
}
function strike(t,far){
 if(t<0||t>.72)return;
 const X=far?1030:819,Y=far?420:406,A=370,B=350;
 const age=t-hit,travel=cl((t-.045)/(hit-.045)),f=1-(1-travel)**1.18;
 const lift=far?139:61;
 const flight=u=>[A+(X-A)*u,B+(Y-B)*u-4*lift*u*(1-u)];
 const guide=u=>[X+85*u-33*u*u,Y-83*u-11*u*u];
 const after=ease(age/.38),flash=Math.exp(-((age-.014)**2)/.0019);
 // An open, graduated sight beside the folded arms.
 alpha(ease(t/.055)*(1-ease((t-.14)/.24)),()=>{
  const r=12+13*ease(t/.13)+8*after;
  halo(A,B,58,blue,.48);
  for(let j=0;j<3;j++){
   const a=t*3+j*tau/3;
   circle(A,B,r,a,a+1.36,ice,1.35);
   circle(A,B,r+4,a+.1,a+.93,gold,.7);
   for(let i=0;i<4;i++){
    const q=a+.12+i*.24;
    path([r+2,r+(i?5:9)].map(d=>[A+d*Math.cos(q),B+d*Math.sin(q)]),gold,.9);
   }
  }
  star(A,B,8+9*Math.exp(-((t-.075)**2)/.001),gold);
 });
 // Mark the target before the moving stroke arrives.
 alpha(ease((t-.04)/.09)*(1-ease((age-.055)/.26)),()=>{
  g.setLineDash([8,4,1,4]);path(arc(guide,-.63,.98),gold,1.25);g.setLineDash([]);
  for(const q of [-.52,-.46,-.40,.61,.67,.73,.79]){
   const [x,y]=guide(q);path([[x-3,y-2],[x+4,y+3]],gold,.9);
  }
  circle(X,Y,23,-.45,.78,ice,1);circle(X,Y,23,2.69,3.92,ice,1);
 });
 if(f>0)alpha(1-ease(age/.19),()=>{
  const tail=Math.max(0,f-(far?.48:.68)+.32*ease(age/.22));
  alpha(.48,()=>{g.setLineDash([19,6,2,5]);path(arc(flight,0,f),gold,.9);g.setLineDash([])});
  ribbon(flight,tail,f,u=>15*u*u,'#72ccff42');
  ribbon(flight,tail,f,u=>6*u,ice);
  ribbon(flight,tail,f,u=>2.6*u,white);
  const [x,y]=flight(f);halo(x,y,35,ice,.48);star(x,y,11,white);
  for(let i=1;i<8;i++){
   const q=f-i*.038;if(q<0)break;
   const [x,y]=flight(q);star(x,y+Math.sin(i*7)*i*1.6,i%3?1.7:3,gold);
  }
 });
 if(age<-.035)return;
 // The second arc sweeps through the intersection, leaving a tapered silver leaf.
 const open=ease((age+.035)/.068),end=-.04+1.06*open;
 const cut=u=>[X+108*u+12*u*u,Y+61*u-74*u*u];
 alpha((1-ease((age-.055)/.245))*open,()=>{
  const start=-.84+.55*after;
  const shape=u=>Math.sin(Math.PI*u)**1.15;
  ribbon(cut,start,end,u=>40*shape(u),'#62bfff44');
  ribbon(cut,start,end,u=>17*shape(u),ice);
  ribbon(cut,start,end,u=>7*shape(u),white);
  path(arc(u=>{const [x,y]=cut(u);return [x,y-13*(1-u*u)]},start,end),gold,1.1);
  for(let i=0;i<11;i++){
   const q=.36+i*.046;if(q>end)break;
   const [x,y]=cut(q);path([[x,y-9],[x+2,y-(i%5?13:19)]],gold,1);
  }
  path(arc(guide,-.54,.95),ice,1.55);
  ribbon(guide,-.48,.94,u=>5*shape(u),white);
 });
 if(age<0)return;
 alpha(1-ease((age-.045)/.34),()=>{
  halo(X,Y,88,blue,.34+.41*flash);halo(X,Y,43,ice,.8);
  const r=15+28*ease(age/.19);
  for(let j=0;j<4;j++)circle(X,Y,r,j*1.57+.27,j*1.57+1.06,gold,1.2);
  g.save();g.translate(X,Y);g.rotate(.17);
  star(0,0,17+28*flash,white);g.rotate(Math.PI/4);star(0,0,8+12*flash,gold);g.restore();
 });
 alpha(1-ease((age-.08)/.43),()=>{
  for(let i=0;i<27;i++){
   const a=i*2.4,d=12+(30+i%8*10)*(1-(1-cl(age/.46))**3);
   const x=X+Math.cos(a)*d,y=Y+.52*Math.sin(a)*d-18*after;
   if(i%4===0)star(x,y,3.8,i%3?gold:ice);
   else path([[x,y],[x+Math.cos(a)*(3+i%7),y+Math.sin(a)*4]],i%2?ice:gold,1.25);
  }
 });
}
function draw(time){
 const t=time%3-1,far=Math.floor(time/3)%2===1;
 s.setToSetupPose();idle.apply(s,-1,time,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 s.updateWorldTransform(S.Physics.update);
 const actor=raster(),ag=actor.getContext('2d');
 if(t>=0&&t<.39){
  ag.save();ag.globalCompositeOperation='source-atop';ag.globalAlpha=ease(t/.06)*(1-ease((t-.11)/.28));
  const light=ag.createLinearGradient(240,0,386,0);
  light.addColorStop(0,'#68adff00');light.addColorStop(1,'#bcf3ffcc');
  ag.fillStyle=light;ag.fillRect(0,0,480,664);ag.restore();
 }
 g.resetTransform();g.clearRect(0,0,tile.width,tile.height);g.scale(2,2);g.translate(-144,-192);
 const scale=.205*2/3;
 g.drawImage(actor,315-650*scale,489-1584*scale,1200*scale,1660*scale);
 strike(t,far);
 v.drawImage(bg,0,0);v.drawImage(tile,144,192,1056,312);
}
draw(1+13/60);fs.writeFileSync(out+'peak.png',frame.toBuffer('image/png'));
if(process.argv.includes('--still'))process.exit(0);
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
// Send only the animated region. The remaining pixels come from the same battle still.
const enc=spawn(ff,['-y','-loglevel','error','-framerate','60','-i',root+'combat/idle.png','-f','rawvideo','-pix_fmt','rgba','-s','1056x312','-r','60','-i','pipe:0','-filter_complex','[0:v]loop=loop=-1:size=1:start=0,setpts=N/(60*TB)[bg];[bg][1:v]overlay=144:192:shortest=1','-c:v','libx264','-threads','4','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',out+'strike.mp4'],{stdio:['pipe','inherit','inherit']});
const done=once(enc,'exit');
for(let i=0;i<720;i++){
 draw(i/60);
 if(!enc.stdin.write(v.getImageData(144,192,1056,312).data))await once(enc.stdin,'drain');
}
enc.stdin.end();assert.equal((await done)[0],0);
assert.equal(spawnSync(ff,['-y','-loglevel','error','-i',out+'strike.mp4','-t','6','-filter_complex','crop=1024:336:160:190,fps=30,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle','-loop','0',out+'detail.gif'],{stdio:'inherit'}).status,0);
