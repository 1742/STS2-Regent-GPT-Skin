import fs from 'node:fs'
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
const {createCanvas:C,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const vertical=process.argv.includes('--vertical')
const root='assets/vfx/execution',out=root+(vertical?'/dive/v002':'/dive/v001'),sky='.godot/execution-dive-sky/rift.mp4'
fs.mkdirSync(out,{recursive:true})
if(!fs.existsSync(sky))execFileSync(process.execPath,['tools/vfx/execution-rift-v005.mjs','--dive-tail'])
const ff=(...a)=>execFileSync('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-y',...a],{maxBuffer:256*1024*1024})
const enc=['-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart']
const tmp=fs.mkdtempSync('.godot/dive-'),src=root+'/closeup/v002/A.mp4'
const S=(a,b,x)=>{let t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
const rad=Math.PI/180,ink='#181122',lit='#ffdf9c',fold='#41304a'
const names=['A   直落','B   上提斜落','C   俯身前冲']
function state(k,f){
 const turn=S(4,29,f),lift=S(9,33,f),go=S(32,43,f),wind=S(34,46,f)
 const fall=Math.max(0,(f-38)/9)**2
 const pitch=([10,26,49][k]*turn+[6,12,22][k]*go)*rad
 return {turn,lift,go,wind,pitch,x:vertical?656:656+[0,-17,-30][k]*lift+[4,113,211][k]*fall,
  y:345-[5,48,12][k]*lift+520*fall+1.1*Math.sin(f*.12),fall}
}
// Rear-view silhouette in local coordinates. Torso, boots, free arm, locks,
// split mantle and tail have separate arcs so the cloth lags the launch.
function figure(g,k,f,x,y,z){
 const {turn:t,lift:h,go:d,wind:w,pitch:a}=state(k,f)
 g.save();g.translate(x,y);g.scale(z,z);g.rotate(a)
 function shape(path,color=ink,edge=false){
  const p=new Path2D(path);g.fillStyle=color;g.fill(p)
  if(edge){g.strokeStyle='#f9cf80';g.lineWidth=1.15;g.stroke(p)}
 }
 function at(x,y,r,fn){g.save();g.translate(x,y);g.rotate(r);fn();g.restore()}
 function limb(x,y,X,Y,r,R,color=ink){
  let l=Math.hypot(X-x,Y-y)
  at(x,y,Math.atan2(Y-y,X-x),()=>shape('M0 '+(-r)+' L'+l+' '+(-R)+' Q'+(l+R*1.6)+' 0 '+l+' '+R+' L0 '+r+' Q'+(-r*1.7)+' 0 0 '+(-r),color))
 }
 const sway=Math.sin(f*.17)*.035
 at(-9,7,.16*h+1.06*w+sway,()=>shape('M0 0 Q-34 49 -85 78 Q-153 120 -104 177 Q-173 134 -109 69 Q-46 26 -24 4Z',fold,true))
 for(const side of [-1,1]){
  let bend=(side>0?[.22,1.28,.97][k]:[.06,.16,.42][k])*h
  let hip=side*10,knee=hip+62*Math.sin(bend)-d*19,ky=7+65*Math.cos(bend)
  let ankle=knee-68*Math.sin(bend*.85+d*.58),ay=ky+68*Math.cos(bend*.85+d*.58)
  limb(hip,6,knee,ky,12,8);limb(knee,ky,ankle,ay,9,5)
  at(ankle,ay,bend*.4+d*.47,()=>shape('M-6 -10 L6 -10 7 11 2 26 -5 19Z',ink,true))
 }
 for(let j=0;j<3;j++)at(6-j*10,0,.22*j+.13*h+(1.28-j*.16)*w+sway*j,()=>{
  shape('M-16 0 Q-21 58 -61 104 L-30 89 -43 148 Q-2 110 17 53 L19 114 Q35 63 15 0Z',j===1?fold:ink,true)
 })
 shape('M-21 -78 L22 -77 32 -60 17 -22 24 8 -24 22 -18 -25 -33 -55Z',ink,true)
 shape('M-23 0 L24 -12 -17 7Z','#b3865a')
 at(-23,-59,(31+[18,26,32][k]*h+18*w)*rad,()=>{
  limb(0,0,0,42,10,6);limb(0,42,-5,79,7,4)
  shape('M-10 76 L1 75 0 91 -3 85 -10 96 -8 83 -14 87Z')
 })
 const elbow=[42+12*(1-t)+[4,16,11][k]*h,-61+32*t-21*h],hand=[80+([ -48,-14,-18 ][k])*t,-68+[68,-13,36][k]*h]
 limb(17,-62,...elbow,10,7);limb(...elbow,...hand,7,5)
 // Preserve the long v004 prop silhouette in all three thumbnail studies.
 at(...hand,(-15+([109,113,119][k])*S(5,31,f)-a/rad+(vertical?-8:6)*d)*rad,()=>{
  shape('M-13 -3 L16 -3 20 -18 25 -5 42 -8 214 0 42 8 25 5 20 18 16 3 -13 3Z',ink,true)
  shape('M26 2 L205 0 41 5Z','#916e91')
  shape('M-7 -7 L6 -7 8 4 -3 8 -8 3Z',ink)
 })
 at(-11,-83,.15*h,()=>{
  shape('M-19 -6 Q-38 -13 -27 -30 Q-26 -36 -35 -38 Q-12 -40 -18 -23 Q-24 -18 -9 -15 L9 -16 Q19 -21 11 -28 Q5 -39 21 -43 Q15 -37 23 -30 Q37 -14 18 -5 L28 -6 17 1 Q16 24 1 28 L-18 18 -28 1 -38 -3 -21 -4Z',ink,true)
  for(let j=0;j<5;j++)at(-5,-4,(j-2)*.13+.08*h+(.97-.08*j-.30*k)*w+sway*(j-2),()=>{
   const l=115+j*10
   shape('M16 0 Q8 -38 -20 -18 C-42 29 -'+(l-32)+' -6 -'+l+' 63 C-'+(l-18)+' 28 -'+(l-4)+' 57 -'+(l-13)+' 74 Q-'+(l-12)+' 45 -69 46 Q-9 47 16 0Z',j%2?fold:ink)
  })
 })
 g.restore()
}
const c=C(1280,720),g=c.getContext('2d'),sheet=C(1440,1080),b=sheet.getContext('2d')
const slow=C(1440,580),m=slow.getContext('2d')
function panel(ctx,k,f,x,y,w,h,label){
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()
 const q=ctx.createLinearGradient(x,y+h,x+w*.52,y)
 q.addColorStop(0,'#473154');q.addColorStop(.43,'#e4a263');q.addColorStop(.72,'#fff2bd');q.addColorStop(1,'#b78578')
 ctx.fillStyle=q;ctx.fillRect(x,y,w,h)
 figure(ctx,k,f,x+w*.46,y+h*.50,Math.min(h/570,w/480))
 ctx.fillStyle='#24192c';ctx.font='bold 21px Microsoft YaHei';ctx.fillText(label,x+19,y+34)
 ctx.restore()
}
if(!vertical){
for(let k=0;k<3;k++)for(let j=0;j<3;j++)panel(b,k,[0,32,43][j],j*480,k*360,478,358,j===0?names[k]:j===1?'转势':'俯冲')
fs.writeFileSync(out+'/poses.jpg',sheet.toBuffer('image/jpeg',96))
for(let f=0;f<49;f++){
 for(let k=0;k<3;k++)panel(m,k,f,k*480,0,478,580,names[k])
 fs.writeFileSync(tmp+'/p'+f+'.jpg',slow.toBuffer('image/jpeg',97))
}
ff('-framerate','10','-i',tmp+'/p%d.jpg','-r','30',...enc,out+'/slow.mp4')
}
const raw=['-vf','scale=1280:720','-f','rawvideo','-pix_fmt','rgba','pipe:1']
const bg=ff('-i',sky,...raw),orig=ff('-ss','9.8','-i',src,'-frames:v','7',...raw)
const im=g.createImageData(1280,720),n=im.data.length
if(bg.length!==55*n||orig.length!==7*n)throw Error('Check sky and closeup frame counts')
const old=C(1280,720),o=old.getContext('2d')
for(let f=0;f<55;f++)for(const k of vertical?[1]:[0,1,2]){
 im.data.set(bg.subarray(f*n,(f+1)*n));g.putImageData(im,0,0)
 const p=state(k,f)
 if(f>=39){
  const q=state(k,38)
  g.save();g.translate(q.x,q.y);g.rotate(-Math.atan2(p.x-q.x,p.y-q.y))
  const l=Math.hypot(p.x-q.x,p.y-q.y),grad=g.createLinearGradient(0,0,0,l)
  grad.addColorStop(0,'#ffb24b00');grad.addColorStop(1,'#fff5c9')
  g.globalAlpha=1-S(47,54,f);g.fillStyle=grad
  for(let j=-12;j<=12;j++){
   let x=j*3+Math.sin(j*13)*5
   g.beginPath();g.moveTo(x*.4,0);g.lineTo(x,l);g.lineTo(x+(j%4?1:6),l);g.fill()
  }
  g.restore()
 }
 figure(g,k,f,p.x,p.y,168/312*2/3)
 if(f<7){
  im.data.set(orig.subarray(f*n,(f+1)*n));o.putImageData(im,0,0)
  g.globalAlpha=1-S(0,7,f);g.drawImage(old,0,0);g.globalAlpha=1
 }
 fs.writeFileSync(tmp+'/'+'ABC'[k]+f+'.jpg',c.toBuffer('image/jpeg',98))
}
for(const name of vertical?'B':'ABC'){
 ff('-i',src,'-framerate','30','-i',tmp+'/'+name+'%d.jpg','-filter_complex','[0:v]trim=end_frame=294,setpts=PTS-STARTPTS[a];[1:v]setsar=1[b];[a][b]concat=n=2:v=1:a=0',...enc,out+'/'+name+'.mp4')
}
if(!vertical)ff(...Array.from('ABC',n=>['-ss','9.2','-i',out+'/'+n+'.mp4']).flat(),
 '-filter_complex','[0:v]scale=640:360[a];[1:v]scale=640:360[b];[2:v]scale=640:360[c];[a][b][c]vstack=inputs=3',...enc,out+'/compare.mp4')
for(const file of fs.readdirSync(tmp))fs.unlinkSync(tmp+'/'+file)
fs.rmdirSync(tmp)
