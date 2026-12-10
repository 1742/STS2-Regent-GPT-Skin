import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
const {createCanvas,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const root='assets/vfx/execution',dir=root+'/iris/v002',tmp=fs.mkdtempSync('.godot/iris-entry-')
const ff=(...args)=>execFileSync('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-y',...args])
const enc=['-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart']
const c=createCanvas(1280,720),g=c.getContext('2d'),night=await loadImage(root+'/sanctuary/v002/wide.png')
const clamp=x=>Math.max(0,Math.min(1,x)),s=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
g.imageSmoothingQuality='high'
// Only the first few frames use the battle composite, before any fracture.
ff('-i',root+'/opening/v001/opening.mp4','-frames:v','12','-start_number','0',tmp+'/b%d.png')
function ring(x,y,r,k,alpha){
 g.save();g.globalAlpha=alpha;g.beginPath();g.ellipse(x,y,r,r*k,0,0,Math.PI*2)
 g.strokeStyle='#ffdb92';g.lineWidth=1.7;g.shadowColor='#ffb54a';g.shadowBlur=9;g.stroke();g.restore()
}
for(let i=0;i<27;i++){
 const p=clamp((i-5)/12),rise=s(4,16,i),push=clamp((i-14)/13)**2
 const z=1.16+.04*rise+3.15*push,x=320+294*s(14,27,i),y=498+26*rise+24*push
 if(i<18){
  g.drawImage(await loadImage(tmp+'/b'+Math.min(i,11)+'.png'),0,0)
  g.fillStyle='rgba(7,6,29,'+(.85*rise)+')';g.fillRect(0,0,1280,720)
 }
 // The ring at her feet reveals the sanctuary with the figure on the same mark.
 const r=1210*p*p
 g.save()
 if(i<18){g.beginPath();g.ellipse(320,498,r,r*.67,0,0,Math.PI*2);g.clip()}
 if(i>5)g.drawImage(night,x-1280*.255*z,y-720*.731*z,1280*z,720*z)
 g.restore()
 if(i>5 && i<18){ring(320,498,r,.67,1-rise*.5);ring(320,498,r+7+p*23,.67,.36)}
 ring(x,y,83*z*(1+.26*rise),.063,.55*rise)
 fs.writeFileSync(tmp+'/f'+i+'.jpg',c.toBuffer('image/jpeg',98))
}
ff('-framerate','24','-i',tmp+'/f%d.jpg',...enc,dir+'/entry.mp4')
ff('-i',dir+'/entry.mp4','-vf','fps=10,scale=320:180,tile=4x3','-frames:v','1',dir+'/entry.jpg')
if(!process.argv.includes('--entry')){
 // Keep the duplicate temple ornament generated at frame 86 outside the shot.
 // These coordinates are measured on a 230-wide proxy. Follow the eyes as
 // the source camera continues moving, easing the crop back out underneath it.
 ff('-i',dir+'/source.mp4','-start_number','0',tmp+'/h%d.png')
 const keys=[[0,230,65.714],[78,230,65.714],[80,217,63],[82,184,61],[84,145,62],[85,127,64],[86,116,67],[87,124,69],[88,132,72],[89,142,74],[91,155,77],[94,170,78],[98,187,78],[103,199,77],[110,207,72],[123,210,68]]
 for(let i=0;i<124;i++){
  const j=keys.findIndex(([n])=>n>=i),a=keys[Math.max(0,j-1)],b=keys[j],u=(i-a[0])/(b[0]-a[0]||1)
  const w=a[1]+u*(b[1]-a[1]),h=w*9/16,y=Math.min(230*512/896-h/2,a[2]+u*(b[2]-a[2]))
  const im=await loadImage(tmp+'/h'+i+'.png'),k=im.width/230
  g.drawImage(im,(115-w/2)*k,(y-h/2)*k,w*k,h*k,0,0,1280,720)
  fs.writeFileSync(tmp+'/v'+i+'.jpg',c.toBuffer('image/jpeg',98))
 }
 ff('-framerate','24','-i',tmp+'/v%d.jpg',...enc,tmp+'/tracked.mp4')
 ff('-i',dir+'/entry.mp4','-i',tmp+'/tracked.mp4','-filter_complex',
 '[0:v]setsar=1,setpts=PTS-STARTPTS[b];[1:v]setsar=1,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=0.25[h];[b][h]concat=n=2:v=1:a=0[v]',
 '-map','[v]','-r','24',...enc,dir+'/cut.mp4')
 ff('-i',dir+'/cut.mp4','-vf','fps=3,scale=384:216,tile=4x5','-frames:v','1','-q:v','2',dir+'/beats.jpg')
}
for(const f of fs.readdirSync(tmp))fs.unlinkSync(tmp+'/'+f)
fs.rmdirSync(tmp)
