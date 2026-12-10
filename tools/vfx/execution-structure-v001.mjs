// 处决结构粗剪 structure/v001：近、远、近。只用现有素材验证结构，画风和细节不作数。
//   战场 → 碎开（wide/v001 0–22）→ 近：抬眼（atlas/v001 glance 抠像叠圣所夜空）→ 远：开天（wide/v001 76–175）→ 白帧 → 近：定格（style/v002 I）
// node tools/vfx/execution-structure-v001.mjs          structure/v001，远景用 wide/v001
// node tools/vfx/execution-structure-v001.mjs --v003   structure/v003，远景用 wide/v003（作画平面、摄影立体）
// node tools/vfx/execution-structure-v001.mjs --v004   structure/v004，远景用 wide/v004（右倾隧道漩涡，无日蚀）
// node tools/vfx/execution-structure-v001.mjs --v006   structure/v006，在 v005 上把抬眼换成 H3 视频 glance/v001（原片零基 6–59 帧，24 fps 原片按 30 fps 播放）
// node tools/vfx/execution-structure-v001.mjs --v005   structure/v005，碎屏与远景都取 wide/v005（前 23 帧为碎屏）
// node tools/vfx/execution-structure-v001.mjs --v002   structure/v002，远景换成平面画风 wide/v002（先运行 execution-wide-flat.mjs）
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const ffbin='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
const ff=(...a)=>execFileSync(ffbin,['-loglevel','error','-y',...a])
const enc=['-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart']
const v6=process.argv.includes('--v006'),v5=v6||process.argv.includes('--v005'),v4=v5||process.argv.includes('--v004'),v3=v4||process.argv.includes('--v003'),v2=v3||process.argv.includes('--v002')
const root='assets/vfx/execution',dir=root+'/structure/'+(v6?'v006':v5?'v005':v4?'v004':v3?'v003':v2?'v002':'v001'),wide='.godot/structure/wide',flat='.godot/structure/flat'
if(v2){fs.mkdirSync(flat,{recursive:true});ff('-i',root+'/wide/'+(v5?'v005':v4?'v004':v3?'v003':'v002')+'/wide.mp4',flat+'/%d.jpg')}
if(!fs.existsSync(wide+'/300.jpg')){fs.mkdirSync(wide,{recursive:true});ff('-i',root+'/wide/v001/wide.mp4',wide+'/%d.jpg')}
fs.mkdirSync(dir,{recursive:true})
const tmp=fs.mkdtempSync('.godot/structure-')
const W=1280,H=720,c=C(W,H),g=c.getContext('2d')
const {sin,cos,PI,max,min}=Math,sat=x=>max(0,min(1,x)),smooth=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
function key(im){const k=C(im.width,im.height),q=k.getContext('2d');q.drawImage(im,0,0);const d=q.getImageData(0,0,im.width,im.height),p=d.data
 for(let i=0;i<p.length;i+=4){const lead=p[i+1]-max(p[i],p[i+2]);p[i+3]=sat((70-lead)/40)*255;if(lead>0)p[i+1]=max(p[i],p[i+2])+lead*.15}
 q.putImageData(d,0,0);return k}
const glance=key(await loadImage(root+'/atlas/v001/source/glance.png')),style=await loadImage(root+'/style/v002/I.png')
function star4(x,y,r,col){g.fillStyle=col;g.beginPath();for(let k=0;k<8;k++){const a=k*PI/4+.2,rr=k%2?r*.2:r;g.lineTo(x+cos(a)*rr,y+sin(a)*rr)}g.closePath();g.fill()}
const shots=[]   // [name, frames, draw(i,n)]
const wideF=(a,b)=>async(i)=>g.drawImage(await loadImage(wide+'/'+(a+i+1)+'.jpg'),0,0)
const flatF=o=>async(i)=>g.drawImage(await loadImage(flat+'/'+(o+i+1)+'.jpg'),0,0)
shots.push(['战场碎开',23,v5?flatF(0):wideF(0,23)])
const gl='.godot/structure/glance'
if(v6){fs.mkdirSync(gl,{recursive:true});ff('-i',root+'/glance/v001/source.mp4','-vf','scale=1280:720:flags=lanczos',gl+'/%d.jpg')}
if(v6)shots.push(['近 · 抬眼',54,async(i)=>g.drawImage(await loadImage(gl+'/'+(7+i)+'.jpg'),0,0)])
else shots.push(['近 · 抬眼',32,async(i,n)=>{const t=i/(n-1)
 // 圣所夜空：style I 右上无人物区放大做底，慢慢右移
 g.drawImage(style,1020+40*t,0,650,366,0,0,W,H)
 const s=.74*(1+.06*t),w=glance.width*s,h=glance.height*s,x=W/2-w/2-60+20*t,y=H-h+40
 g.drawImage(glance,x,y,w,h)
 const gl=smooth(.55,.68,t)*(1-smooth(.68,.95,t));if(gl>0){const ex=x+884*s,ey=y+430*s;star4(ex,ey,60*gl,'rgba(255,246,220,.95)');star4(ex,ey,22*gl,'#ffc860')}}])
shots.push(v2?['远 · 开天',120,flatF(v5?23:0)]:['远 · 开天',100,wideF(76,100)])
shots.push(['白帧',2,async()=>{g.fillStyle='#fff8e8';g.fillRect(0,0,W,H)}])
shots.push(['近 · 定格',90,async(i,n)=>{const t=i/(n-1),z=1.06-.06*(1-(1-t)**3)
 g.save();g.translate(W*.42,H*.45);g.scale(z,z);g.translate(-W*.42,-H*.45);g.drawImage(style,0,0,W,H*style.width/style.height*H/W>H?H:H);g.restore()
 if(i<6){g.fillStyle=`rgba(255,248,232,${1-i/6})`;g.fillRect(0,0,W,H)}}])
let f=0;const marks=[]
for(const [name,n,draw] of shots){marks.push([f,name]);for(let i=0;i<n;i++){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;await draw(i,n);fs.writeFileSync(tmp+'/f'+f+'.jpg',c.toBuffer('image/jpeg',95));f++}}
ff('-framerate','30','-i',tmp+'/f%d.jpg',...enc,dir+'/cut.mp4')
const picks=v6?[5,18,28,44,60,72,100,122,150,166,182,240]:v2?[5,18,30,44,60,80,100,128,140,160,178,230]:[5,18,26,40,52,64,90,110,140,156,160,200]
ff('-i',dir+'/cut.mp4','-vf','select='+picks.map(i=>'eq(n\\,'+i+')').join('+')+',scale=426:240,tile=3x4','-vsync','0','-frames:v','1',dir+'/beats.jpg')
for(const file of fs.readdirSync(tmp))fs.unlinkSync(tmp+'/'+file);fs.rmdirSync(tmp)
console.log(f,'frames',marks.map(([a,b])=>a+' '+b).join(' | '))
