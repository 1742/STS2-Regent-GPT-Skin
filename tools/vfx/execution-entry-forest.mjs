import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js'
import {renderer} from '../rig/raster.mjs'
import {orb} from './orrery-orb.mjs'
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const root='assets/vfx/execution',dir=root+'/iris/v003'
fs.mkdirSync(dir,{recursive:true})
const tmp=fs.mkdtempSync('.godot/iris-')
const ff=(...a)=>execFileSync('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-y',...a])
const enc=['-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart']
const base='assets/character/rig/v021/export/regent-study',read=e=>fs.readFileSync(base+e,'utf8')
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(read('.atlas')))).readSkeletonData(JSON.parse(read('.json')))
const sk=new S.Skeleton(data),idle=data.findAnimation('idle_loop')
const {raster}=await renderer(base,sk,C,loadImage,1,true,[1120,1632,648,1572])
const W=1280,H=720,c=C(W,H),g=c.getContext('2d'),arena=await loadImage('assets/vfx/strike/v007/arena.png')
const rand=i=>{let v=Math.sin(i*47.131+5)*68731;return v-Math.floor(v)}
const sat=x=>Math.max(0,Math.min(1,x)),smooth=(a,b,x)=>{let t=sat((x-a)/(b-a));return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
g.imageSmoothingQuality='high'
const forest=await loadImage(dir+'/forest.png')
function actor(t,x,y,k){
 sk.setToSetupPose();idle.apply(sk,-1,t,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn)
 sk.updateWorldTransform(S.Physics.update)
 const b=sk.findBone('far_hand'),z=.137*k,left=x-620*z,top=y-1572*z
 const ox=left+(648+b.worldX+60*b.a+38*b.b)*z,oy=top+(1414-b.worldY-60*b.c-38*b.d+6*Math.sin(t*Math.PI/2))*z
 g.drawImage(raster(),left,top,1120*z,1632*z)
 g.save();g.globalCompositeOperation='screen'
 const r=37*k,q=g.createRadialGradient(ox,oy,0,ox,oy,r)
 q.addColorStop(0,'#ffbe5180');q.addColorStop(1,'#ffb34300');g.fillStyle=q;g.fillRect(ox-r,oy-r,2*r,2*r);g.restore()
 g.drawImage(orb(t,8,2),ox-168*z,oy-168*z,336*z,336*z)
}
function frame(t,k,x,y){
 const z=1+(k-1)*.87
 g.drawImage(forest,x-320*z,y-498*z,W*z,H*z)
 g.save();g.translate(x,y-2*k);g.scale(k,k*.15)
 const q=g.createRadialGradient(0,0,1,0,0,65);q.addColorStop(0,'#08091cc9');q.addColorStop(1,'#08091c00')
 g.fillStyle=q;g.fillRect(-65,-65,130,130);g.restore()
 actor(t,x,y,k)
}
if(process.argv.includes('--keys')){
 for(const [name,...args] of [['start',.35,1,320,498],['end',2.55,2.64,565,632]]){
  frame(...args);fs.writeFileSync(dir+'/'+name+'.png',c.toBuffer('image/png'))
 }
 fs.rmdirSync(tmp)
}
// A single printed sky on six moving pieces. Their boundaries only appear
// as they separate, so no battle UI gets carried into the new scene.
function chart(){
 const m=C(W,H),h=m.getContext('2d')
 h.fillStyle='#111431';h.fillRect(0,0,W,H)
 const gold='#e8bc76',cream='#fff0ca'
 function line(x,y,X,Y,col,w=1){h.beginPath();h.moveTo(x,y);h.lineTo(X,Y);h.strokeStyle=col;h.lineWidth=w;h.stroke()}
 function dot(x,y,r,col){h.fillStyle=col;h.beginPath();h.arc(x,y,r,0,7);h.fill()}
 function star(x,y,r){h.save();h.translate(x,y);h.beginPath()
  for(let i=0;i<8;i++){let a=i*Math.PI/4,k=i%2?.16:1;h.lineTo(.68*r*k*Math.cos(a),r*k*Math.sin(a))}
  h.fillStyle=cream;h.fill();h.restore()}
 for(let i=0;i<1300;i++)dot(rand(i)*W,rand(i+9)*H,.3+rand(i+55)**6,'#ded6ff99')
 h.save();h.translate(361,338);h.rotate(-.32)
 for(let i=0;i<84;i++){let t=i*Math.PI/42;line(0,0,1600*Math.cos(t),1600*Math.sin(t),'#56578766',i%7?1:3)}
 for(const r of [88,94,170,246,250,278,395,491,499,540,680,764,777,890,901]){
  h.beginPath();h.arc(0,0,r,0,7);h.strokeStyle=gold;h.lineWidth=r%2?2:.85;h.stroke()
  if([250,499,777].includes(r))for(let i=0;i<360;i++){
   const t=i*Math.PI/180,b=r+(i%10?i%5?5:11:23)
   line(r*Math.cos(t),r*Math.sin(t),b*Math.cos(t),b*Math.sin(t),gold)
  }
 }
 for(let i=0;i<7;i++){
  h.beginPath();h.ellipse(345,0,390+65*i,70+27*i,0,0,7);h.strokeStyle=i%2?cream:'#887cb6';h.lineWidth=i%2?1.2:2;h.stroke()
  const t=.47+i*1.04,x=345+(390+65*i)*Math.cos(t),y=(70+27*i)*Math.sin(t),r=9+rand(i+3)*24
  dot(x,y,r,gold);dot(x+3,y-2,r-2,'#151833')
  h.save();h.beginPath();h.arc(x,y,r-1,0,7);h.clip()
  for(let j=-70;j<70;j+=3)line(x+j,y-40,x+j-38,y+40,'#ecc58199')
  h.restore()
 }
 h.restore()
 for(let i=0;i<48;i++)star(rand(i+70)*W,rand(i+17)*H,4+17*rand(i+4)**3)
 for(let i=0;i<10;i++){
  let x=rand(i+43)*W,y=rand(i+27)*H
  for(let j=0;j<6;j++){const X=x+30+rand(i*9+j)*68,Y=y+rand(i*7+j)*138-69
   line(x,y,X,Y,'#f2d096a0');dot(x,y,2.5,cream);if(j===2)star(x,y,17);x=X;y=Y}
 }
 h.strokeStyle=gold;h.strokeRect(14,14,W-28,H-28);h.strokeRect(18,18,W-36,H-36)
 return m
}
if(!process.argv.includes('--keys')){
 const map=chart(),start=await loadImage(dir+'/start.png')
 fs.writeFileSync(dir+'/chart.png',map.toBuffer('image/png'))
 ff('-i',dir+'/source.mp4','-vf','scale=1280:732,crop=1280:720','-start_number','0',tmp+'/h%d.png')
 // The prop stays at the same screen position until the movie takes over.
 for(let i=0;i<24;i++){
  g.drawImage(arena,0,0);actor(Math.min(i,9)/24,320,498,1)
  fs.writeFileSync(tmp+'/b'+i+'.png',c.toBuffer('image/png'))
 }
 for(const mode of ['A','B']){
  const offset=mode==='A'?10:27
  for(let i=0;i<offset+56;i++){
   const movie=i>=offset?await loadImage(tmp+'/h'+(i-offset)+'.png'):start
   g.drawImage(movie,0,0)
   if(mode==='A'&&i<10){
    g.globalAlpha=1-smooth(4,10,i);g.drawImage(await loadImage(tmp+'/b'+i+'.png'),0,0);g.globalAlpha=1
   }
   if(mode==='B'&&i<32){
    if(i<18)g.drawImage(await loadImage(tmp+'/b'+i+'.png'),0,0)
    // Slanted strips arrive from alternating sides, lock into one chart,
    // then part above and below a diagonal through the raised hand.
    const edges=[-600,-270,-128,0,140,302,850]
    for(let j=0;j<6;j++){
     const a=smooth(5+j%3,13+j%3,i),b=smooth(18+Math.abs(j-2.5),29+Math.abs(j-2.5),i)
     const dx=(1-a)*(j%2?1:-1)*1590+(j-2.5)*52*b
     const dy=-.31*dx+(j<3?-1:1)*990*b
     g.save();g.translate(dx,dy);g.beginPath()
     const y=338+.31*361+edges[j],Y=338+.31*361+edges[j+1]+1
     g.moveTo(0,y);g.lineTo(W,y-.31*W);g.lineTo(W,Y-.31*W);g.lineTo(0,Y);g.closePath();g.clip()
     g.drawImage(map,0,0);g.restore()
    }
    if(i>=6&&i<=26)actor(Math.min(i,9)/24,320,498,1)
   }
   fs.writeFileSync(tmp+'/'+mode+i+'.jpg',c.toBuffer('image/jpeg',97))
  }
  ff('-framerate','24','-i',tmp+'/'+mode+'%d.jpg',...enc,dir+'/'+mode+'.mp4')
 }
 ff('-i',dir+'/A.mp4','-i',dir+'/B.mp4','-filter_complex','[0:v]tpad=stop_mode=clone:stop=17[a];[a][1:v]hstack',...enc,dir+'/compare.mp4')
 ff('-i',dir+'/compare.mp4','-vf','select='+[4,10,16,24,30,49,80].map(i=>'eq(n\\,'+i+')').join('+')+',scale=960:270,tile=1x7','-frames:v','1','-q:v','2',dir+'/beats.jpg')
 for(const f of fs.readdirSync(tmp))fs.unlinkSync(tmp+'/'+f)
 fs.rmdirSync(tmp)
}
