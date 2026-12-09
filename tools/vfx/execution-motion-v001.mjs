import fs from 'node:fs'
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
const {createCanvas,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const root='assets/vfx/execution/',out=root+'motion/v001/',tmp=fs.mkdtempSync('.godot/turn-')+'/'
fs.mkdirSync(out,{recursive:true})
const ff=(...a)=>execFileSync('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-y',...a],{stdio:'inherit'})
const enc=['-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart']
const A=await loadImage(root+'closeup/v001/A.png'),T=await loadImage(root+'closeup/v002/turn.png')
ff('-i',root+'pose/v004/scene.mp4','-frames:v','16','-q:v','1',tmp+'s%d.jpg')
const W=1280,H=720,c=createCanvas(W,H),g=c.getContext('2d'),layer=createCanvas(W,H),l=layer.getContext('2d')
const clamp=x=>Math.min(1,Math.max(0,x)),S=(a,b,t)=>{let u=clamp((t-a)/(b-a));return u*u*(3-2*u)},mix=(a,b,t)=>a+(b-a)*t
const {sin,exp,abs}=Math
// Each drawing uses local 400 x 225 registration coordinates.
function panel(img,k){
 const p=createCanvas(1600,900),q=p.getContext('2d')
 q.drawImage(img,k%2*img.width/2,(k>>1)*img.height/2,img.width/2,img.height/2,0,0,1600,900)
 return [p,q.getImageData(0,0,1600,900).data]
}
const art=[panel(A,3),...[0,1,2,3].map(i=>panel(T,i))]
// A real foreground lock from the profile drawing. Its root passes the lens
// first, with the outer loop following a few frames later.
const lock=createCanvas(1200,480),h=lock.getContext('2d')
h.scale(4,4);h.translate(0,-105)
h.clip(new Path2D('M0 178 C95 120 137 217 272 126 C224 209 157 175 123 225 L0 225Z'))
h.drawImage(art[2][0],0,0,400,225)
const buf=l.createImageData(W,H),dst=buf.data
// Inverse skinning on a fine lattice. The grip and blade share one rotation,
// the chin leads the shoulders, loose hair lags more towards the ends.
function offset(k,x,y,t){
 const wind=sin(t*.24+x*.021-y*.015),turn=S(172,185,t),b=S(149,168,t)
 if(k===0){
  const edge=133+.103*x,arm=S(edge-26,edge-6,y)*(1-S(edge+18,edge+43,y))
  const angle=.045*sin((t-149)*.12)-.09*turn
  const head=(1-S(65,110,y))*S(110,167,x)*(1-S(235,276,x))
  const hair=S(229,320,x)*(1-S(edge-45,edge-9,y))
  return [arm*(5*turn+angle*(y-164))-head*12*turn+hair*6*wind,
   arm*(6*b-13*turn-angle*(x-67))+head*(2*b-4*turn)+hair*(8*wind+10*turn)]
 }
 const [cx,cy,r]=[[0,0,1],[231,90,53],[320,104,39],[230,72,50],[201,39,13]][k]
 const u=(x-cx)/r,v=(y-cy)/r,face=exp(-u*u-v*v)
 const tail=S(.38,2.7,-u)*S(-1,.4,v),phase=(t-[0,184,196,206,215][k])/8
 const amp=k===4?.26:1
 return [amp*(-phase*11*face+tail*(7*wind+4*sin(t*.27+v))),amp*(2*phase*face+tail*(12*sin(t*.26+u*.74+v*.32)-6))]
}
function paint(k,t,z,ax,ay,bx,by){
 const src=art[k][1],step=8,scale=1/(3.2*z)
 const row=j=>Array.from({length:161},(_,i)=>{
  let x=ax+(i*step-bx)*scale,y=ay+(j-by)*scale
  const [dx,dy]=offset(k,x,y,t)
  return [4*(x+dx),4*(y+dy)]
 })
 let top=row(0)
 for(let j=0;j<H;j+=step){
  const bot=row(j+step)
  for(let i=0;i<W;i+=step){
   let a=i/step
   for(let v=0;v<step;v++){
    let x=mix(top[a][0],bot[a][0],v/step),y=mix(top[a][1],bot[a][1],v/step)
    let dx=(mix(top[a+1][0],bot[a+1][0],v/step)-x)/step,dy=(mix(top[a+1][1],bot[a+1][1],v/step)-y)/step
    for(let u=0;u<step;u++,x+=dx,y+=dy){
     const X=Math.max(5,Math.min(1593,x)),Y=Math.max(5,Math.min(893,y)),p=4*((Y|0)*1600+(X|0)),q=4*((j+v)*W+i+u)
     for(let n=0;n<3;n++)dst[q+n]=mix(mix(src[p+n],src[p+n+4],X%1),mix(src[p+n+6400],src[p+n+6404],X%1),Y%1)
     dst[q+3]=255
    }
   }
  }
  top=bot
 }
 l.putImageData(buf,0,0)
}
function draw(alpha,blur=0){
 g.save()
 // Integrate the horizontal camera sweep across the shutter.
 const n=blur>1?15:1
 if(n===1){g.globalAlpha=alpha;g.drawImage(layer,0,0)}
 else{
  const q=smear.getContext('2d')
  for(let i=0;i<n;i++){q.globalAlpha=1/(i+1);q.drawImage(layer,(i/14-.5)*blur-blur/2,-blur*.28,W+blur,H+blur*.56)}
  g.globalAlpha=alpha;g.drawImage(smear,0,0)
 }
 g.restore()
}
const smear=createCanvas(W,H)
for(let t=149;t<236;t++){
 const a=S(176,182,t),b=S(190,195,t),d=S(201,205,t),e=S(211,213,t),f=S(219,220,t)
 const blur=60*(4*a*(1-a)+4*b*(1-b)+4*d*(1-d))
 if(a<1){
  const z=1.06-.035*S(149,162,t)+1.14*S(164,185,t)
  paint(0,t,z,200,52,640+75*a,154+128*S(164,181,t));draw(1,blur)
 }
 if(a>0&&b<1){
  paint(1,t,1.18+.40*S(179,196,t),232,90,722+212*S(180,195,t),286)
  draw(a,blur)
 }
 if(b>0&&d<1){
  paint(2,t,1.45+.46*S(191,204,t),320,99,946+83*S(193,204,t),295)
  draw(b,blur)
 }
 if(d>0&&e<1){
  paint(3,t,1.84-.81*S(204,213,t),230,74,866-145*S(202,212,t),300-62*S(204,213,t))
  draw(d,blur)
 }
 if(t>=199&&t<=211){
  const u=(t-199)/12
  g.save();g.filter='blur(7px)';g.translate(2450-5200*u,800-740*sin(Math.PI*u));g.rotate(-.18+.41*u)
  g.drawImage(lock,-1150,-330,2300,800);g.restore()
 }
 // Match the crown and apparent height through both rear drawings.
 const zoom=exp(Math.log(5)*Math.pow(clamp((236-t)/16),1.56))
 if(e>0&&f<1){
  const z=1.055*Math.exp(.198*(220-t))
  paint(4,t,z,201,30,651+54*clamp((220-t)/8),92+146*clamp((220-t)/8))
  l.globalCompositeOperation="screen";l.fillStyle="rgba(94,104,208,"+(.38*S(215,221,t))+")";l.fillRect(0,0,W,H);l.globalCompositeOperation="source-over"
  draw(e)
 }
 if(f>0){
  const im=await loadImage(tmp+'s'+(t-219)+'.jpg'),w=1920/zoom,h=1080/zoom
  g.filter="brightness("+(1-.18*(1-S(219,225,t)))+")";g.globalAlpha=f;g.drawImage(im,(1920-w)*(.51+.001*(1-S(220,230,t))),(1080-h)*(.49+.025*(t-220)/16)+14*(1-S(220,230,t)),w,h,0,0,W,H);g.globalAlpha=1;g.filter="none"
 }
 fs.writeFileSync(tmp+'f'+(t-149)+'.jpg',c.toBuffer('image/jpeg',97))
}
ff('-i',root+'dive/v003/full.mp4','-framerate','30','-i',tmp+'f%d.jpg','-filter_complex','[0:v]split=2[a][b];[a]trim=end_frame=149,setpts=PTS-STARTPTS[first];[b]trim=start_frame=236,setpts=PTS-STARTPTS[last];[1:v]setsar=1[mid];[first][mid][last]concat=n=3:v=1:a=0',...enc,out+'full.mp4')
ff('-i',out+'full.mp4','-vf','trim=start_frame=136:end_frame=256,setpts=PTS-STARTPTS',...enc,out+'turn.mp4')
ff('-i',out+'turn.mp4','-vf','setpts=4*PTS','-r','30',...enc,out+'slow.mp4')
ff('-i',out+'turn.mp4','-vf',"select='"+[150,173,185,197,206,214,220,240].map(n=>'eq(n,'+(n-136)+')').join('+')+"',scale=480:270,tile=4x2",'-frames:v','1','-q:v','2',out+'beats.jpg')
for(const file of fs.readdirSync(tmp))if(/^[sf]\d+\.jpg$/.test(file))fs.unlinkSync(tmp+file)
fs.rmdirSync(tmp)
