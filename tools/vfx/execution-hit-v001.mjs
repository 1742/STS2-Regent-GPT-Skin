import fs from 'node:fs'
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
const {createCanvas,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const root='assets/vfx/execution',out=root+'/hit/v001',src=root+'/closeup/v002/A.mp4'
const tmp=fs.mkdtempSync('.godot/hit-')
fs.mkdirSync(out,{recursive:true})
const ff=(...args)=>execFileSync('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-y',...args])
const W=1280,H=720,c=createCanvas(W,H),g=c.getContext('2d'),sheet=createCanvas(1440,810)
const sat=x=>Math.max(0,Math.min(1,x)),s=(a,b,x)=>{let t=sat((x-a)/(b-a));return t*t*(3-2*t)}
const rand=i=>{let x=Math.sin(i*127.1+17)*43758.5453;return x-Math.floor(x)}
const tab=Float32Array.from({length:65536},(_,i)=>rand(i)-.5)
function noise(x,y){
 let a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,k=a+257*b
 u*=u*(3-2*u);v*=v*(3-2*v)
 return (tab[k&65535]*(1-u)+tab[k+1&65535]*u)*(1-v)+(tab[k+257&65535]*(1-u)+tab[k+258&65535]*u)*v
}
function glow(x,y,w,h,a,color,p){
 g.save();g.translate(x,y);g.rotate(a);g.scale(w,h);g.globalAlpha=sat(p);g.globalCompositeOperation='screen'
 let q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,color);q.addColorStop(1,color+'00')
 g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()
}
function shard(x,y,l,w,a,color,p){
 g.save();g.translate(x,y);g.rotate(a);g.globalAlpha=sat(p);g.fillStyle=color
 g.beginPath();g.moveTo(-l,0);g.lineTo(0,-w);g.lineTo(l*.55,0);g.lineTo(-w,w);g.fill();g.restore()
}
function save(i){
 const j=[11,18,24,26,28,32,39,42,48].indexOf(i)
 if(j>=0)sheet.getContext('2d').drawImage(c,j%3*480,Math.floor(j/3)*270,480,270)
 fs.writeFileSync(tmp+'/f'+i+'.png',c.toBuffer('image/png'))
}
// Reuse the moving final twelve frames. Pull trails toward the two lips of the opening.
ff('-ss','10.133333','-i',src,'-start_number','0',tmp+'/sky%d.png')
for(let i=0;i<12;i++){
 let t=(i/11)**2,im=await loadImage(tmp+'/sky'+i+'.png')
 g.drawImage(im,0,0)
 const a=g.getImageData(0,0,W,H),b=g.createImageData(W,H)
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  let d=y-355+.43*(x-650),r=Math.abs(d)-105
  let v=t*36*s(0,80,r)*s(340,75,r)*Math.sign(d)*s(230,520,x)
  let k=4*(y*W+x),q=4*(Math.max(0,Math.min(H-1,Math.round(y+v)))*W+Math.min(W-1,Math.max(0,Math.round(x+.43*v))))
  for(let h=0;h<4;h++)b.data[k+h]=a.data[q+h]
 }
 g.putImageData(b,0,0)
 glow(985,205,790,180+200*t,-.41,'#ffb451',t*.78)
 glow(1000,195,610,70+110*t,-.41,'#ffffff',t)
 glow(1060,177,630,8+18*t,0,'#fffacf',t*.65)
 save(i)
}
// One battle enemy as a scale reference. Trace its outline without the HUD.
const arena=await loadImage('assets/vfx/strike/v007/arena.png')
import {outline} from './execution-target.mjs'
const bug=new Path2D(outline)
const X=531,Y=426
function foe(ctx,ink,rim,lit){
 ctx.save();ctx.translate(X,Y);ctx.scale(1.58,1.58);ctx.translate(-815,-409)
 ctx.strokeStyle=rim;ctx.lineWidth=1.6;ctx.stroke(bug);ctx.fillStyle=ink;ctx.fill(bug)
 if(lit){ctx.clip(bug);ctx.globalAlpha=lit;ctx.drawImage(arena,0,0)}
 ctx.restore()
}
const layer=createCanvas(W,H),l=layer.getContext('2d')
foe(l,'#100c22','#fff6bd',0)
const mask=l.getImageData(0,0,W,H).data
// The wave advances along u from upper right. Its irregular leading edge,
// long inner filaments and ground reflection share the same moving field.
function wave(f){
 const rush=s(8,15,f),burst=s(24,38,f),fade=s(33,39,f),hold=s(12,15,f)
 const front=800-1080*rush-980*burst,im=g.createImageData(W,H),p=im.data
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  let k=4*(y*W+x),dx=x-X,dy=y-Y,floor=s(475,501,y)
  let rip=noise(x*.016,y*.21)*24+noise(x*.07,y*.43)*7
  let h=dy-floor*(2*(y-495)+rip),u=.82*dx-.57*h,v=.57*dx+.82*h
  let m=u+f*36,n=noise(m*.008,v*.019),q=v+28*n+11*noise(m*.019,v*.047)
  let silk=noise(m*.002,q*.042)+.45*noise(m*.006,q*.19)+.19*noise(m*.017,q*.53)
  let edge=u-front+100*n+60*silk-.00046*v*v
  let width=225+.15*u+460*burst,band=width-Math.abs(q)+110*silk+38*n
  let hot=s(-110,120,edge)*s(-120,105,band),halo=s(-490,40,edge)*s(-420,70,band)
  let intensity=hot*(.85+silk*.86+n*.29+burst)+halo*.25
  let sky=.3+.7*s(-670,600,u)+.35*n,ground=floor*(1-.65*burst)
  intensity*=1-ground*(.52+.6*noise(x*.012,y*.31))
  let ring=Math.hypot(dx,(y-497)*5),shock=hold*s(26,16,f)*Math.exp(-Math.abs(ring-65*(f-13)-rip)/10)
  let back=Math.exp(-dx*dx/128000-(dy+35)**2/38000)
  let R=13+43*sky+95*halo+220*intensity+105*shock+60*back
  let G=10+28*sky+42*halo+178*intensity+116*shock+34*back
  let B=30+73*sky+23*halo+165*Math.max(0,intensity-.48)+168*shock+88*back
  if(mask[k+3]&&hold){
   let erosion=noise(x*.061,y*.061)+.4*noise(x*.23,y*.23)
   let cut=(f-25)*.125+dx*.003-dy*.002+erosion-.63
   let a=mask[k+3]/255*s(.06,-.04,cut),rim=s(-.17,0,cut)
   R+=(mask[k]+245*rim-R)*a;G+=(mask[k+1]+160*rim-G)*a;B+=(mask[k+2]+54*rim-B)*a
  }
  p[k]=R+(255-R)*fade;p[k+1]=G+(255-G)*fade;p[k+2]=B+(255-B)*fade;p[k+3]=255
 }
 g.putImageData(im,0,0)
 if(!hold){
  g.fillStyle='#10092288';g.beginPath();g.ellipse(X-9,496,99,6,0,0,2*Math.PI);g.fill()
  foe(g,'#100c22','#ffd58a',.15)
 }
 glow(1090,36,940,290,-.58,'#ffce69',.46+.38*rush)
 glow(X,499,570,32,0,'#ffeab3',.16+.48*hold)
 for(let i=0;i<460;i++){
  let u=((rand(i)*2000-f*(10+rand(i+71)*28)+4000)%2000)-750,v=(rand(i+17)-.5)*850
  if(u<front||Math.abs(v)>300+.15*u+380*burst)continue
  shard(X+.82*u+.57*v,Y-.57*u+.82*v,4+rand(i+9)**4*160,rand(i+6)*1.9,-.60,'#fffbd4',(.3+rand(i))*(1-fade))
 }
 for(let i=0;i<620;i++){
  let x=Math.floor(X-86+rand(i)*172),y=Math.floor(Y-75+rand(i+63)*150)
  if(!mask[(y*W+x)*4+3])continue
  let age=f-24+(x-X)*.025-(y-Y)*.016+rand(i+37)*5-4
  if(age<0)continue
  let d=age**1.6*(2+rand(i+73)*4)
  shard(x-d,y+d*(.35+rand(i+51)*.68),2+age*1.7,1+rand(i+13)*3,-.61,i%3?'#301936':'#fff7bd',s(11,3,age)*(1-fade))
 }
 glow(X,Y,1040,700,0,'#fff4bd',burst**2)
}
function flash(i){
 let [bg,ink,accent]=[['#fff','#0b0817','#160e28'],['#0a0813','#fff','#fff'],['#ffc957','#160b20','#fff8b0'],['#fff6cc','#190f26','#ffac36']][i]
 g.fillStyle=bg;g.fillRect(0,0,W,H)
 for(let j=0;j<200;j++){
  let a=rand(j)*6.283,start=106+rand(j+33)**2*390,r=start+370
  shard(X+Math.cos(a)*r,Y+Math.sin(a)*r,370,1+rand(j+87)**5*42,a,j%4?ink:accent,1)
 }
 foe(g,ink,ink,0)
}
for(let f=0;f<39;f++){
 if(f>=14&&f<18)flash(f-14)
 else wave(f)
 save(12+f)
}
fs.writeFileSync(out+'/beats.jpg',sheet.toBuffer('image/jpeg',95))
const enc=['-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart']
ff('-framerate','30','-i',tmp+'/f%d.png',...enc,out+'/hit.mp4')
ff('-i',out+'/hit.mp4','-vf','setpts=4*PTS','-r','30',...enc,out+'/slow.mp4')
ff('-i',src,'-i',out+'/hit.mp4','-filter_complex','[0:v]trim=end_frame=304,setpts=PTS-STARTPTS[a];[a][1:v]concat=n=2:v=1:a=0',...enc,out+'/scene.mp4')
for(const name of fs.readdirSync(tmp))fs.unlinkSync(tmp+'/'+name)
fs.rmdirSync(tmp)
