import fs from 'node:fs'
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import {swordPose} from './execution-sword-pose.mjs'
import {outline} from './execution-target.mjs'
const {createCanvas,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const root='assets/vfx/execution/',out=root+'cut/v001/',tmp=fs.mkdtempSync('.godot/cut-')+'/'
fs.mkdirSync(out,{recursive:true})
const ff=(...a)=>execFileSync('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-y',...a],{stdio:'inherit'})
const old=root+'motion/v003/full.mp4',enc=['-an','-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart']
const [A,art,sky]=await Promise.all(['closeup/v001/A.png','pose/v001/poses.png','night/v003/sky.png'].map(p=>loadImage(root+p)))
const {pose,S}=swordPose(createCanvas,art,1.35),c=createCanvas(1280,720),g=c.getContext('2d'),foe=new Path2D(outline)
const {sin,cos,PI,pow}=Math,ink='#120e28',gold='#ffc552',paper='#fff5d7',rand=i=>{let x=sin(i*76.45+9)*54321;return x-Math.floor(x)}
function poly(col,...pts){g.beginPath();for(let p of pts)g.lineTo(...p);g.closePath();g.fillStyle=col;g.fill()}
function fill(col){g.fillStyle=col;g.fillRect(-2600,-2600,5200,5200)}
function star(x,y,r,col=paper){
 g.save();g.translate(x,y);g.scale(r,r);g.fillStyle=col;g.fill(new Path2D('M0 -1 Q.05 -.09 1 0 Q.05 .09 0 1 Q-.05 .09 -1 0 Q-.05 -.09 0 -1'));g.restore()
}
function glow(x,y,r,a=1){
 g.save();g.globalCompositeOperation='screen';g.globalAlpha=a
 let h=g.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,'#fffce6');h.addColorStop(.14,'#ffcf6a');h.addColorStop(1,'#ff9c4200');g.fillStyle=h;g.fillRect(x-r,y-r,2*r,2*r);g.restore()
}
function panel(im,k,z,x=.5,y=.5){
 let w=im.width/2,h=im.height/2,sw=Math.min(w-10,(h-10)*16/9),sh=sw*9/16
 g.drawImage(im,k%2*w+(w-sw)/2+x*sw*(1-1/z),(k>>1)*h+(h-sh)/2+y*sh*(1-1/z),sw/z,sh/z,0,0,1280,720)
}
function flare(x,y,r){glow(x,y,r*2);star(x,y,r,'white')}
function scar(x,y,len,w,col){
 g.save();g.translate(x,y);g.rotate(-.39)
 g.fillStyle=col;g.beginPath();g.moveTo(-len,0);g.quadraticCurveTo(0,-2*w,len,0);g.quadraticCurveTo(0,2*w,-len,0);g.fill();g.restore()
}
function swing(f){
 const u=S(0,17,f),t=.38+.025*f,scale=3.45-.89*u+.52*S(17,25,f)
 g.drawImage(sky,0,0,1280,720)
 g.save();g.globalAlpha=.46;fill(ink);g.restore()
 pose(g,t,606-196*u,468-4*u,scale)
 if(f>=20){
  let k=S(20,26,f),x=485+930*k,y=364-380*k
  scar(685,282,1200*k,9+47*sin(PI*k),gold);scar(685,282,1200*k,5+36*sin(PI*k),'white')
  flare(x,y,60+140*sin(PI*k))
 }
}
// Print the same diagonal across both spaces. The enemy separates along
// its normal while an eclipse appears inside the opening.
function hit(f){
 const flash=f>=5&&f<=7,invert=f===6||f===18,mono=f===5||invert
 const dark=invert?paper:ink,light=invert?ink:paper,accent=mono?light:gold
 const k=S(9,34,f),w=4+14*S(3,6,f)+310*k,X=800,Y=235
 const shake=[0,0,0,0,0,0,0,0,19,-13,8,-5,3,-1][f]||0
 fill(mono?light:f<5?paper:accent)
 g.save();g.translate(X+shake,Y);g.rotate(-.39)
 // Halftone screen and sharp, uneven ink rays.
 if(!mono)for(let j=-85;j<86;j++)for(let i=-86;i<87;i++){
  let x=i*12+(j%2)*6,y=j*12,r=4.6*S(220,850,Math.abs(y)+.24*Math.abs(x))
  if(r<.5)continue
  g.fillStyle=ink;g.beginPath();g.arc(x,y,r,0,7);g.fill()
 }
 for(let i=0;i<154;i++){
  let a=rand(i)*PI*2,d=(f<5?480:90)+rand(i+199)*620+100*k
  g.save();g.rotate(a);let b=5+65*rand(i+420)**3
  poly(dark,[d,0],[1650,-b],[1650,b]);g.restore()
 }
 for(let side of [-1,1]){
  g.save();g.beginPath();g.rect(-1700,side<0?-1500:0,3400,side<0?1500:1500);g.clip()
  g.translate(side*(110*k+460*S(22,39,f)),side*(w*.86+310*S(22,39,f)));g.rotate(.39+side*k*.12);g.scale(3.7,3.7);g.translate(-817,-407)
  g.strokeStyle=light;g.lineWidth=2;g.stroke(foe);g.fillStyle=dark;g.fill(foe);g.restore()
 }
 const lens=new Path2D();lens.moveTo(-1160,0);lens.quadraticCurveTo(0,-2*w,1160,0);lens.quadraticCurveTo(0,2*w,-1160,0);lens.closePath()
 g.strokeStyle=dark;g.lineWidth=12;g.stroke(lens);g.save();g.clip(lens);fill(light)
 if(f>=10){
  for(let i=0;i<96;i++){let x=rand(i)*2300-1150,y=rand(i+90)*w*2-w;poly(gold,[x,y],[x+200,y-4],[x+420,y])}
  g.save();g.translate(-88*k,0);g.rotate(f*.018)
  for(let i=0;i<54;i++){g.rotate(PI/27);poly(dark,[135,-2],[155+rand(i)*170,0],[135,2])}
  for(let r of [165,151,128]){g.strokeStyle=dark;g.lineWidth=r===151?5:2;g.beginPath();g.arc(0,0,r,0,7);g.stroke()}
  g.fillStyle=dark;g.beginPath();g.arc(0,0,116,0,7);g.fill();star(0,0,83,light);g.restore()
 }
 g.restore()
 for(let i=0;i<68;i++){
  let a=rand(i+51)*6.28,d=rand(i+13)*850*S(6,37,f),x=d*cos(a),y=d*sin(a),r=5+rand(i)*24
  if(f>7)poly(i%4?dark:light,[x,y],[x+r,y-r*.35],[x+r*.45,y+r*.31])
 }
 if(f<=10){let x=-1080+1080*S(0,4,f);star(x,0,flash?245:145,light);star(x,0,35,dark)}
 g.restore()
 if(f===4)fill('#fffdf3')
 if(f>37){let u=S(37,45,f);star(719,268,100+5300*u,paper)}
}
ff('-i',old,'-vf','trim=start_frame=451,setpts=PTS-STARTPTS',tmp+'e%d.jpg')
for(let n=0;n<219;n++){
 if(n<17){
  let u=S(0,18,n),z=1+1.68*u
  panel(A,0,z,.96,.35)
  flare(1280*(.96-.156*z),720*(.35+.075*z),28+210*S(11,17,n))
 }else if(n<34){
  let u=S(17,33,n);panel(A,1,1.52-.47*u,.5,.56);flare(680,406,40+220*(1-S(17,22,n)))
 }else if(n<55){
  let u=S(34,55,n);panel(A,3,2.5-1.46*u,.074,.89)
  flare(1280*(.074+.183*(2.5-1.46*u)),720*(.89-.124*(2.5-1.46*u)),52*(1-u)+1)
 }else if(n<66){panel(A,2,1.02+.22*S(55,67,n));flare(640+318*(1.02+.22*S(55,67,n)),360,8+54*S(57,66,n))}
 else if(n<93)swing(n-66)
 else if(n<139)hit(n-93)
 else{
  g.drawImage(await loadImage(tmp+'e'+Math.min(64,n-138)+'.jpg'),0,0,1280,720)
  g.save();g.globalAlpha=1-S(139,146,n);fill(paper);g.restore()
  flare(640,567,1+90*(1-S(139,156,n)))
 }
 fs.writeFileSync(tmp+'f'+n+'.jpg',c.toBuffer('image/jpeg',97))
}
ff('-i',old,'-framerate','30','-i',tmp+'f%d.jpg','-filter_complex','[0:v]trim=end_frame=68,setpts=PTS-STARTPTS[a];[1:v]setsar=1,format=yuv420p[b];[a][b]concat=n=2:v=1:a=0',...enc,out+'full.mp4')
ff('-i',out+'full.mp4','-vf',"select='"+[23,60,79,90,104,117,128,139,151,158,163,166,168,174,182,191,201,211,230,267].map(n=>'eq(n,'+n+')').join('+')+"',scale=320:180,tile=4x5",'-frames:v','1','-q:v','2',out+'story.jpg')
ff('-i',out+'full.mp4','-vf','trim=start_frame=132:end_frame=215,setpts=3*(PTS-STARTPTS),fps=30',...enc,out+'hit-slow.mp4')
for(const f of fs.readdirSync(tmp))if(/^[ef]\d+\.jpg$/.test(f))fs.unlinkSync(tmp+f)
fs.rmdirSync(tmp)
