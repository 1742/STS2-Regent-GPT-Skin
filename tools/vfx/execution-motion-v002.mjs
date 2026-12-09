import fs from 'node:fs'
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
const {createCanvas,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const root='assets/vfx/execution/',out=root+'motion/v002/',old=root+'motion/v001/full.mp4',tmp=fs.mkdtempSync('.godot/between-')+'/'
const ff=(...a)=>execFileSync('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-y',...a],{stdio:'inherit'})
const enc=['-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart']
const W=1280,H=720,c=createCanvas(W,H),g=c.getContext('2d'),sky=await loadImage(root+'night/v003/sky.png'),sheet=await loadImage(out+'angles.png')
const clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t,S=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
// Register moving landmarks in screen space. Sample both adjacent drawings
// at the same anatomical point so the eye and rosette move even on held twos.
function field(a,b,t,x,y){
 let sx=0,sy=0,total=0
 for(let i=0;i<a.length;i+=2){
  const dx=b[i]-a[i],dy=b[i+1]-a[i+1]
  if(i===12 && Math.abs(dx)>65)continue
  const r=(x-a[i]-dx*t)**2+(y-a[i+1]-dy*t)**2
  const w=1/(r+240)**1.35
  sx+=w*dx;sy+=w*dy;total+=w
 }
 const dx=b[6]-a[6],dy=b[7]-a[7]
 const radius=Math.hypot(x-a[6]-t*dx,y-a[7]-t*dy)
 const pin=S(47,18,radius)
 return [mix(sx/total,dx,pin),mix(sy/total,dy,pin)]
}
function sample(data,x,y,k){
 x=Math.max(0,Math.min(W-1.001,x));y=Math.max(0,Math.min(H-1.001,y))
 let p=4*((y|0)*W+(x|0))+k
 return mix(mix(data[p],data[p+4],x%1),mix(data[p+4*W],data[p+4*W+4],x%1),y%1)
}
function tween(a,b,t,n){
 const im=g.createImageData(W,H),D=im.data,m=S(.39,.56,t),step=8
 const row=y=>Array.from({length:W/step+1},(_,i)=>field(a.p,b.p,t,i*step/3.2,y/3.2))
 let top=row(0)
 for(let j=0;j<H;j+=step){
  const bot=row(j+step)
  for(let i=0;i<W;i+=step)for(let v=0;v<step;v++){
   const k=i/step,y=j+v,lo=top[k].map((q,h)=>mix(q,bot[k][h],v/step)),hi=top[k+1].map((q,h)=>mix(q,bot[k+1][h],v/step))
   for(let u=0;u<step;u++){
    const x=i+u,dx=3.2*mix(lo[0],hi[0],u/step),dy=3.2*mix(lo[1],hi[1],u/step)
    const sway=12*Math.sin(.27*n+x*.003-y*.002)*S(640,130,x)*S(160,610,y)*S(176,186,n)*S(209,202,n)
    const p=4*(y*W+x)
    const channel=h=>mix(sample(a.d,x-t*dx,y+sway-t*dy,h),sample(b.d,x+(1-t)*dx,y+sway+(1-t)*dy,h),m)
    const clear=1-channel(3)/255
    for(let h=0;h<3;h++)D[p+h]=channel(h)+clear*([15,12,32][h]+bg[p+h]*(.18+.52*S(184,210,n)))
    D[p+3]=255
   }
  }
  top=bot
 }
 g.putImageData(im,0,0)
}
// Coordinates on the 362-unit tiles: near/far eye, chin, rosette,
// tassel, near/far horn, ear and crown. Hidden features track the silhouette.
const marks=[
 [175,152,232,152,204,220,140,106,134,210,125,54,250,54,86,156,193,57],
 [205,149,257,158,236,219,157,101,157,207,130,52,250,54,107,146,208,57],
 [217,145,262,158,247,218,170,100,169,204,135,49,245,56,116,142,216,58],
 [234,145,270,159,262,219,184,100,186,204,139,49,243,56,126,140,221,60],
 [247,145,275,157,267,218,196,96,198,203,146,46,234,55,139,137,222,61],
 [258,145,273,157,270,218,215,96,221,204,155,48,222,51,164,134,229,62],
 [265,147,271,159,263,219,238,98,246,206,174,47,120,66,196,133,234,60],
 [263,147,267,161,252,222,254,100,256,209,191,48,116,66,224,134,232,62],
 [269,149,271,161,253,222,262,106,267,211,208,51,125,62,241,134,218,62],
 [265,150,270,160,251,222,262,114,266,217,228,51,128,56,279,150,199,62],
 [262,150,265,160,251,222,258,122,266,217,244,52,122,55,265,157,184,62],
 [263,150,267,160,257,222,250,124,273,217,250,53,123,55,263,157,184,62]
]
const frames=[179,181,183,186,189,192,195,198,200,202,204,206]
g.drawImage(sky,sky.width*.19,sky.height*.08,sky.width*.46,sky.height*.46,0,0,W,H)
const bg=g.getImageData(0,0,W,H).data
const keys=[]
function key(n,p){keys.push({n,p,d:g.getImageData(0,0,W,H).data})}
ff('-i',old,'-vf',"select='eq(n,176)+eq(n,209)'",'-vsync','0',tmp+'edge%d.png')
g.drawImage(await loadImage(tmp+'edge1.png'),0,0)
key(176,[181,75,221,75,202,121,158,50,156,114,135,17,243,17,125,79,196,22])
for(let i=0;i<12;i++){
 const n=frames[i],u=i/11,v=Math.sin(Math.PI*u)
 const z=.71+.55*v+.20*u,X=199+43*u+18*v,Y=27-26*v-13*(1-S(0,.32,u))
 const ox=X-z*(193-9*u),oy=Y-60*z
 const tile=createCanvas(362,362),q=tile.getContext('2d')
 q.drawImage(sheet,i%4*sheet.width/4,Math.floor(i/4)*sheet.height/3,sheet.width/4,sheet.height/3,0,0,362,362)
 const a=q.getImageData(0,0,362,362).data
 const im=g.getImageData(0,0,W,H),d=im.data
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  let px=(x/3.2-ox)/z,py=(y/3.2-oy)/z
  const left=Math.max(0,4-px),right=Math.max(0,px-357)
  // Carry windblown strands past the square sheet edge into the widescreen crop.
  if(left){px=4+left*.18;py-=left*.39+10*Math.sin(left*.038)}
  if(right){px=357-right*.25;py-=right*.78}
  const p=4*(y*W+x),ix=Math.max(4,Math.min(357,px)),iy=Math.max(4,Math.min(357,py)),j=4*((iy|0)*362+(ix|0))
  const alpha=S(9,24,Math.hypot(a[j]-22,a[j+1]-17,a[j+2]-51))*S(0,5,py)
  for(let h=0;h<3;h++){
   const k=j+h,val=mix(mix(a[k],a[k+4],ix%1),mix(a[k+1448],a[k+1452],ix%1),iy%1)
   d[p+h]=val*alpha
  }
  d[p+3]=255*alpha
 }
 keys.push({n,p:marks[i].map((p,j)=>p*z+(j%2?oy:ox)),d})
}
g.drawImage(await loadImage(tmp+'edge2.png'),0,0)
key(209,[301,110,304,120,299,171,293,92,310,167,285,36,187,36,317,111,238,28])
for(let n=177;n<209;n++){
 const j=keys.findIndex(k=>k.n>=n),a=keys[j-1],b=keys[j]
 tween(a,b,(n-a.n)/(b.n-a.n),n)
 fs.writeFileSync(tmp+'f'+(n-177)+'.jpg',c.toBuffer('image/jpeg',98))
}
ff('-i',old,'-framerate','30','-i',tmp+'f%d.jpg','-filter_complex','[0:v]split=2[a][b];[a]trim=end_frame=177,setpts=PTS-STARTPTS[first];[b]trim=start_frame=209,setpts=PTS-STARTPTS[last];[1:v]setsar=1[mid];[first][mid][last]concat=n=3:v=1:a=0',...enc,out+'full.mp4')
ff('-i',out+'full.mp4','-vf','trim=start_frame=136:end_frame=256,setpts=PTS-STARTPTS',...enc,out+'turn.mp4')
ff('-i',out+'turn.mp4','-vf','setpts=4*PTS,tpad=stop_mode=clone:stop_duration=0.04','-r','30','-frames:v','480',...enc,out+'slow.mp4')
ff('-i',out+'turn.mp4','-vf',"select='"+frames.map(n=>'eq(n,'+(n-136)+')').join('+')+"',scale=400:225,tile=4x3",'-frames:v','1','-q:v','2',out+'beats.jpg')
ff('-i',root+'motion/v001/turn.mp4','-i',out+'turn.mp4','-filter_complex','[0:v][1:v]vstack,scale=960:1080',...enc,out+'compare.mp4')
for(const file of fs.readdirSync(tmp))if(/^(edge[12]\.png|f\d+\.jpg)$/.test(file))fs.unlinkSync(tmp+file)
fs.rmdirSync(tmp)
