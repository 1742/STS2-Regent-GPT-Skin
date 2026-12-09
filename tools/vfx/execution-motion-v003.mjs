import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
const {createCanvas,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const root='assets/vfx/execution/',old=root+'motion/v002/full.mp4',out=root+'motion/v003/',tmp=fs.mkdtempSync('.godot/sweep-')+'/'
fs.mkdirSync(out,{recursive:true})
const ff=(...a)=>execFileSync('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-y',...a],{stdio:'inherit'})
const enc=['-an','-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart']
const W=1280,H=720,c=createCanvas(W,H),g=c.getContext('2d'),veil=createCanvas(W,H),v=veil.getContext('2d')
const sat=x=>Math.min(1,Math.max(0,x)),S=(a,b,x)=>{let t=sat((x-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,u)=>a+(b-a)*u
const {sin,cos,PI,exp}=Math
ff('-i',old,'-vf','trim=start_frame=162:end_frame=188,setpts=PTS-STARTPTS','-start_number','162',tmp+'a%d.png')
const art=await loadImage(root+'closeup/v002/turn.png')
// The rear drawing uses the same registration and wind field as v001 at 211.
const back=createCanvas(1600,900),b=back.getContext('2d')
b.drawImage(art,0,art.height/2,art.width/2,art.height/2,0,0,1600,900)
const src=b.getImageData(0,0,1600,900).data,im=g.createImageData(W,H)
function rear(n){
 const pull=exp(-.17*(n-187)),z=1.84+.49*pull+.13*(1-S(187,207,n))-.81*S(204,213,n)
 const cx=866+210*pull-145*S(202,212,n),cy=300+38*pull-62*S(204,213,n)
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  let x=230+(i-cx)/(3.2*z),y=74+(j-cy)/(3.2*z),a=(x-230)/50,d=(y-72)/50
  const tail=S(.38,2.7,-a)*S(-1,.4,d),phase=(n-206)/8,wind=sin(n*.24+x*.021-y*.015)
  const face=exp(-a*a-d*d),lag=(1-S(190,211,n))*S(212,80,x)
  let X=4*(x-phase*11*face+tail*(7*wind+4*sin(n*.27+d))+lag*9*sin(n*.32+d))
  let Y=4*(y+2*phase*face+tail*(12*sin(n*.26+a*.74+d*.32)-6)+lag*15*sin(n*.31+a))
  X=Math.max(4,Math.min(1594,X));Y=Math.max(4,Math.min(894,Y))
  let p=4*((Y|0)*1600+(X|0)),q=4*(j*W+i)
  for(let k=0;k<3;k++)im.data[q+k]=mix(mix(src[p+k],src[p+k+4],X%1),mix(src[p+k+6400],src[p+k+6404],X%1),Y%1)
  im.data[q+3]=255
 }
 g.putImageData(im,0,0)
}
function star(x,y,r){
 g.save();g.translate(x,y);g.globalCompositeOperation='screen'
 let h=g.createRadialGradient(0,0,0,0,0,2*r);h.addColorStop(0,'#fffce7');h.addColorStop(.16,'#ffbd65aa');h.addColorStop(1,'#ec773500')
 g.fillStyle=h;g.fillRect(-2*r,-2*r,4*r,4*r)
 g.beginPath();for(let k=0;k<8;k++){let a=k*PI/4,l=k%2?.09:1;g.lineTo(r*l*cos(a),1.45*r*l*sin(a))}g.closePath();g.fillStyle='#fffbea';g.fill();g.restore()
}
// Cross sections of curved, tapered locks. The light and shadow boundaries
// move with each lock. Fine flyaways arrive early and leave after the mass.
function hair(n){
 v.clearRect(0,0,W,H)
 const t=n-186.5,center=640-345*t
 // Deep shadow behind the overlapping locks keeps the edit fully occluded.
 if(n===186||n===187){v.fillStyle='#44365f';v.fillRect(0,0,W,H)}
 function lock(off,w,id,thin=false){
  function x(y,f){
   let s=y/720,phase=id*1.83+t*.14
   let axis=center+off+(345-y)*1.12+145*sin(s*4.6+phase*.16)+58*sin(s*5+phase)+t*id*2
   let breadth=w*(.90+.20*sin(s*4+phase)+.08*cos(s*6-t*.2))
   return axis+breadth*f
  }
  function band(left,right,color){
   v.beginPath()
   for(let y=-32;y<=752;y+=8)v.lineTo(x(y,left(y/720)),y)
   for(let y=752;y>=-32;y-=8)v.lineTo(x(y,right(y/720)),y)
   v.closePath();v.fillStyle=color;v.fill()
  }
  band(()=>0,()=>1,thin?'#e3c6fc':['#9e83c4','#b19ad6','#816ba9'][id%3])
  if(thin)return
  band(s=>.24+.22*sin(4.8*s+id+t*.14),()=>1,'#65528d')
  band(s=>.65+.29*sin(4*s+id+1),()=>1,'#433664')
  band(()=>0,s=>.015+.105*(.5+.5*sin(6*s+id)), '#e6c9ef')
  band(()=>0,s=>.005+.025*(.5+.5*cos(7*s+id)), '#fff1cd')
  band(s=>.14+.08*sin(5*s+id),s=>.144+.08*sin(5*s+id),'#efd8ed')
 }
 for(const [x,w,i] of [[-1770,4,1],[-1600,13,2],[-1510,48,3],[-1330,360,4],[-1100,690,5],[-650,850,6],[-120,810,7],[370,730,8],[790,480,9],[1170,165,10],[1470,40,11],[1530,5,12],[1650,3,13]])lock(x,w,i,w<15)
 g.save();g.filter='blur(3px)';g.drawImage(veil,0,0);g.restore()
}
function blade(n){
 const t=n-185.6,x=640-335*t,y=360
 g.save();g.translate(x,y);g.rotate(-.67+.023*t)
 const r=100+200*exp(-t*t*.35)
 let h=g.createLinearGradient(0,-r,0,r)
 for(let [p,col] of [[0,'#ad6eff00'],[.26,'#b182ff66'],[.44,'#ffce87cb'],[.48,'#fff4c8'],[.5,'#ffffff'],[.52,'#fff9d5'],[.59,'#ffca6799'],[1,'#ed95ff00']])h.addColorStop(p,col)
 g.fillStyle=h;g.fillRect(-2700,-r,5400,2*r)
 g.fillStyle='#fffef4';g.beginPath();g.moveTo(-2400,-12);g.lineTo(2300,-r*.24);g.lineTo(2300,r*.16);g.closePath();g.fill()
 for(let i=0;i<7;i++){g.fillStyle=i%2?'#ffdf925e':'#fff8dbad';g.fillRect(-1700+i*297,(i%2?1:-1)*(42+i*19),750+i*45,1+i%3)}
 star(140*t,-3,130);g.restore()
}
for(let n=162;n<=211;n++){
 if(n<187)g.drawImage(await loadImage(tmp+'a'+n+'.png'),0,0)
 else rear(n)
 if(n<173){
  const r=45*S(162,166,n)*(1-S(168,173,n))
  const track=[[416,536],[448,542],[510,551],[615,566],[750,590],[842,612],[872,641],[876,674],[882,710],[890,756]]
  if(r>0)star(...track[n-163],r)
 }
 if(n>=176&&n<=198)hair(n)
 if(n>=179&&n<=193)blade(n)
 if(n>=181&&n<=201)for(let i=0;i<36;i++){
  let age=n-182-i%6,x=(i*431%1650)+70-age*(26+i%7*6),y=(i*137%960)-age*(9+i%5*5)
  let r=(2+i%9)*S(-1,1,age)*(1-S(4,13,age))
  if(r>.2)star(x,y,r)
 }
 fs.writeFileSync(tmp+'f'+n+'.png',c.toBuffer('image/png'))
}
ff('-i',old,'-framerate','30','-start_number','162','-i',tmp+'f%d.png','-filter_complex','[0:v]split[a][b];[a]trim=end_frame=162,setpts=PTS-STARTPTS[first];[b]trim=start_frame=212,setpts=PTS-STARTPTS[last];[1:v]setsar=1,format=yuv420p[mid];[first][mid][last]concat=n=3:v=1:a=0',...enc,out+'full.mp4')
ff('-i',out+'full.mp4','-vf','trim=start_frame=136:end_frame=256,setpts=PTS-STARTPTS',...enc,out+'turn.mp4')
ff('-i',out+'turn.mp4','-vf','tpad=stop_mode=clone:stop_duration=1,setpts=4*PTS,fps=30','-frames:v','480',...enc,out+'slow.mp4')
ff('-i',root+'motion/v002/turn.mp4','-i',out+'turn.mp4','-filter_complex','[0:v][1:v]vstack,scale=960:1080',...enc,out+'compare.mp4')
ff('-i',out+'turn.mp4','-vf',"select='"+[166,174,180,182,184,185,186,187,188,190,193,196,201,211,217,235].map(n=>'eq(n,'+(n-136)+')').join('+')+"',scale=360:-2,tile=4x4",'-frames:v','1','-q:v','2',out+'beats.jpg')
for(const f of fs.readdirSync(tmp))if(/^[af]\d+\.png$/.test(f))fs.unlinkSync(tmp+f)
fs.rmdirSync(tmp)
