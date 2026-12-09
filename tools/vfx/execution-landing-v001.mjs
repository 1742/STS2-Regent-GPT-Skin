import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {outline} from './execution-target.mjs'
const {createCanvas:C,Path2D,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const bowed=process.argv.includes('--bowed')
const regal=bowed||process.argv.includes('--regal')
const sanctuary=regal||process.argv.includes('--sanctuary')
const eruption=sanctuary||process.argv.includes('--eruption')
const ending=eruption||process.argv.includes('--ending')
const painted=process.argv.includes('--painted-dive')
const vertical=painted||ending||process.argv.includes('--vertical')
const extended=vertical||process.argv.includes('--invert-wave')
const root='assets/vfx/execution',dir=bowed?root+'/ending/v005':regal?root+'/ending/v004':sanctuary?root+'/ending/v003':eruption?root+'/ending/v002':ending?root+'/ending/v001':root+'/landing/'+(vertical?'v003':extended?'v002':'v001'),src=root+'/dive/'+(vertical?'v002':'v001')+'/B.mp4'
if(vertical&&!fs.existsSync(src))execFileSync(process.execPath,['tools/vfx/execution-dive-v001.mjs','--vertical'])
fs.mkdirSync(dir,{recursive:true})
const tmp=fs.mkdtempSync('.godot/landing-')
const ff=(...a)=>execFileSync('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-y',...a])
const enc=['-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart']
const c=C(1280,720),g=c.getContext('2d'),sheet=C(1440,810),arena=await loadImage('assets/vfx/strike/v007/arena.png')
const X=470,Y=507,ink='#130e24',gold='#ffcf76',white='#fff8d9'
const rand=i=>{let a=Math.sin(i*47.131+5)*68731;return a-Math.floor(a)}
const sat=x=>Math.min(1,Math.max(0,x)),S=(a,b,x)=>{let t=sat((x-a)/(b-a));return t*t*(3-2*t)}
function at(x,y,r,p,draw){
 if(p<=0)return
 g.save();g.translate(x,y);g.rotate(r);g.globalAlpha*=sat(p);draw();g.restore()
}
function path(d,color,rim,w=1){
 const p=new Path2D(d);g.fillStyle=color;g.fill(p)
 if(rim){g.strokeStyle=rim;g.lineWidth=w;g.stroke(p)}
}
function glow(x,y,w,h,color,p,r=0){
 at(x,y,r,p,()=>{g.scale(w,h);g.globalCompositeOperation='screen'
 const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,color);q.addColorStop(1,color+'00')
 g.fillStyle=q;g.fillRect(-1,-1,2,2)})
}
function fleck(x,y,l,w,a,color,p){
 at(x,y,a,p,()=>{g.scale(l,w);path('M-1 0 L0 -1 1 0 .2 .62Z',color)})
}
function ground(){
 const q=g.createLinearGradient(0,0,0,720)
 for(const [t,col] of [[0,'#090820'],[.45,'#423572'],[.57,'#a77384'],[.59,'#453562'],[1,'#100c21']])q.addColorStop(t,col)
 g.fillStyle=q;g.fillRect(-40,-40,1360,800)
 for(let j=0;j<2;j++){
  let d='M-40 425'
  for(let x=-40;x<1380;x+=16)d+=' L'+x+' '+(391+j*16-24*rand(x+j)-32*Math.sin(x*.009+j)**4)
  path(d+' L1370 430 -40 430Z',j?'#201832':'#503862')
 }
 for(let j=0;j<1700;j++){
  let t=rand(j),y=427+t*t*330
  fleck(rand(j+12)*1380-50,y,3+rand(j+87)*95,1+t*4,0,j%3?'#9984c7':'#080617',.14)
 }
 for(let j=0;j<170;j++)fleck(rand(j)*1280,rand(j+33)*320,1,1.4,0,white,rand(j+1)*.6)
}
ground()
const bg=C(1280,720);bg.getContext('2d').drawImage(c,0,0)
// The impact plate and the final portrait have exactly the same outline.
const pose=ending?await loadImage((regal?dir:root+'/ending/v001')+'/kneel.png'):null
const layers=regal?{actor:pose,plate:await loadImage('design/select/background/v008/background.png')}:sanctuary?await (await import('./execution-sanctuary.mjs')).sanctuaryAssets(C,loadImage,pose):null
const still=layers?.actor??pose
const silhouettes=new Map()
function kneel(flat){
 let image=still
 if(flat){
  if(!silhouettes.has(flat)){
   const mask=C(still.width,still.height),m=mask.getContext('2d')
   m.drawImage(still,0,0);m.globalCompositeOperation='source-in'
   m.fillStyle=flat;m.fillRect(0,0,mask.width,mask.height)
   silhouettes.set(flat,mask)
  }
  image=silhouettes.get(flat)
 }else{
  at(X-112,Y,0,.55,()=>{g.scale(153,9)
   const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'#080413');q.addColorStop(1,'#08041300')
   g.fillStyle=q;g.fillRect(-1,-1,2,2)})
 }
 at(X,Y,0,1,()=>{g.scale(.247,.247);g.imageSmoothingQuality='high';g.drawImage(image,bowed?-1205:regal?-1168:-1215,regal?-1006:-998)})
}
// The earlier landing studies use a separate animated silhouette.
function hero(t,flat){
 if(painted&&t<0){arrival(g,t,X,Y);return}
 if(ending&&t>=0){kneel(flat);return}
 const settle=S(3,32,t),lift=1-settle,air=t<0?1:0
 const dark=flat||ink,edge=flat||'#edb670',fold=flat||'#352447'
 at(X+(air&&!vertical?t*34:0),Y+(air?t*158:0),0,1,()=>{
  at(-128,-72,.45*lift+.04*Math.sin(t*.2),1,()=>path('M8 -9 C-99 -68 -137 43 -238 -24 C-166 70 -82 -19 -9 16Z',fold,edge))
  if(air)path('M-149 -86 L-84 -102 -50 -68 -102 -23 -115 -9 -118 -29 -83 -64 -122 -47 -188 -39 -250 -74 -236 -78 -186 -58Z',dark,edge)
  else path('M-138 -81 L-72 -98 -35 -65 -54 -15 -26 -4 -85 -4 -76 -55 -106 -40 -138 -5 -224 -5 -243 -17 -190 -23 -165 -75Z',dark,edge)
  at(-132,-74,.34*lift,1,()=>path('M18 -20 Q-54 -54 -174 -14 L-117 -9 -194 11 Q-119 11 -146 45 L-62 24 -90 54 11 18Z',fold,edge))
  path('M-151 -67 Q-124 -124 -82 -152 L-50 -119 -78 -82 -113 -53Z',dark,edge)
  path('M-97 -137 L-149 -117 -208 -144 -220 -141 -232 -149 -210 -157 -150 -143 -105 -161Z',dark,edge)
  path('M-5 -207 L4 -207 4 -155 25 -148 6 -144 0 6 -8 -144 -25 -150 -5 -155Z',dark,edge,1.6)
  path('M-87 -143 L-46 -113 -13 -179 8 -181 10 -161 -3 -157 -34 -83 -97 -115Z',dark,edge)
  at(-72,-161,.18-.12*settle,1,()=>{
   path('M-25 -7 Q-42 -21 -32 -42 Q-31 -45 -37 -52 Q-14 -47 -24 -30 L-9 -20 7 -24 Q24 -37 13 -50 Q36 -46 26 -17 L32 -2 37 4 30 6 24 23 6 18 -9 34 -34 6Z',dark,edge)
   for(let j=0;j<6;j++)at(-21,-5,.12*j+.56*lift-.26+.05*Math.sin(t*.17+j),1,()=>{
    let l=138+j*12
    path('M19 -4 Q-3 -40 -32 -15 C-80 22 -'+(l-35)+' -34 -'+l+' 36 Q-'+(l-13)+' 15 -'+(l-4)+' 60 C-'+(l-19)+' 1 -49 80 19 -4Z',j%2?fold:dark,edge,.6)
   })
   if(!flat)path('M17 -1 L28 -3 20 1Z',white)
  })
 })
}
const target=C(240,220),b=target.getContext('2d')
b.translate(120,110);b.scale(1.82,1.82);b.translate(-815,-409)
const bug=new Path2D(outline)
b.strokeStyle=gold;b.lineWidth=1.4;b.stroke(bug);b.clip(bug);b.fillStyle=ink;b.fillRect(750,350,130,120)
b.globalAlpha=.18;b.drawImage(arena,0,0)
const pixels=b.getImageData(0,0,240,220)
function enemy(t,flat){
 if(t>28)return
 const im=g.createImageData(240,220);im.data.set(pixels.data)
 for(let y=0;y<220;y++)for(let x=0;x<240;x++){
  let k=4*(y*240+x),p=im.data;if(!p[k+3])continue
  const d=x*.032+(220-y)*.019+rand((x>>3)+91*(y>>3))*4+rand(k)*2+9-t
  if(d<0)p[k+3]=0
  else if(flat||d<2){const col=flat==='white'?[255,255,255]:flat?[14,8,27]:[255,213,126];p.set(col,k)}
 }
 const a=C(240,220);a.getContext('2d').putImageData(im,0,0)
 g.drawImage(a,815+32*S(12,25,t),333-25*S(12,25,t))
}
// All branches grow from the same projected ground plane.
function cracks(t,color){
 const r=72+Math.max(0,t)*57
 const floorY=y=>Y+(y<0?78*Math.expm1(y*.22/78):y*.22)
 function branch(x,y,a,len,key,w,child){
  for(let j=0;j<12;j++){
   let q=a+(rand(key+j)-.5)*1.04,l=len*(.45+rand(key+j+17))
   let u=x+l*Math.cos(q),v=y+l*Math.sin(q),d=Math.hypot(x,y)
   if(d>r)return
   let f=sat((r-d)/l),xx=x+(u-x)*f,yy=y+(v-y)*f
   g.strokeStyle=color;g.lineWidth=w*(1-j/13)*Math.min(1,(floorY(y)-426)/68);g.beginPath();g.moveTo(X+x,floorY(y));g.lineTo(X+xx,floorY(yy));g.stroke()
   if(!child&&j%3===1&&f===1)branch(u,v,q+(j%2?1:-1)*.7,len*.36,key*31+j,w*.32,true)
   x=u;y=v
  }
 }
 for(let j=0;j<17;j++)branch(0,0,j*6.283/17,96,71*j,3+rand(j)*6,false)
}
function normal(t){
 const flash=t===0||t===1||t===2,inv=t===1,flat=flash?(inv?'white':ink):null
 const burst=S(4,11,t)*(1-S(17,39,t)),heat=S(-1,0,t)*(1-.76*S(16,51,t))
 g.drawImage(bg,0,0)
 g.save()
 if(t>=3){let k=1-S(3,18,t);g.translate(640+Math.sin(t*5)*6*k,360+Math.cos(t*4)*8*k);g.scale(1+.04*k,1+.04*k);g.translate(-640,-360)}
 if(flash){
  g.fillStyle=inv?ink:t===0?'#fff':gold;g.fillRect(-40,-40,1360,800)
  for(let j=0;j<104;j++){
   let a=rand(j)*6.283,l=310+rand(j+31)*400
   fleck(X+Math.cos(a)*l,Y+Math.sin(a)*l,l*.62,rand(j+2)**4*24+1,a,flat,1)
  }
 }else{
  glow(X,394,920,510,'#ffb44e',.22+.65*burst)
  glow(X,Y,920,95,'#ffac42',heat)
  if(t<19)glow(vertical?X:X-64,205,54+burst*120,680,'#fff0b0',t<0?.45:1-S(5,19,t),vertical?0:-.21)
  if(t<0)path((vertical?'M448 -60 L492 -60 470 ':'M327 -60 L372 -60 470 ')+(Y+t*158)+'Z',white)
 }
 if(t>=0){
  g.save();g.globalAlpha=flash?1:heat
  if(!flash){g.shadowBlur=14;g.shadowColor='#ff9d26'}
  cracks(t,flat||gold);g.restore()
 }
 if(t>=4&&t<30){
  const r=48+(t-4)*62
  g.save();g.beginPath();g.rect(-40,429,1360,360);g.clip()
  for(let j=0;j<5;j++){
   g.save();g.globalAlpha=(1-S(18,30,t))/(1+j*.46);g.strokeStyle=j%2?gold:white
   g.shadowBlur=20;g.shadowColor='#ffbf50';g.lineWidth=j?2:7
   g.beginPath();g.ellipse(X,Y,r*(1-j*.04),r*.20*(1-j*.04),0,0,Math.PI*2);g.stroke();g.restore()
  }
  glow(X+r,Y-28,182,136,'#ffe191',burst)
  g.restore()
 }
 if(!flash)at(935,526,0,1-S(12,24,t),()=>{g.fillStyle='#0a071992';g.beginPath();g.ellipse(0,0,110,9,0,0,Math.PI*2);g.fill()})
 enemy(t,flat)
 hero(t,flat)
 if(!flash&&t>=0){
  glow(X,Y,410,12,white,heat);glow(X,Y,99,96,'#ffce55',heat)
  debris(t,false)
 }
 g.restore()
}
function debris(t,graphic){
  for(let j=0;j<600;j++){
   let a=rand(j)*6.28,v=rand(j+4)*24,age=t-3-rand(j+5)*5
   if(age<0)continue
   let x=X+Math.cos(a)*v*age,y=Y+Math.sin(a)*v*age*.2-rand(j+12)*17*age+.31*age*age
   if(y>Y+Math.sin(a)*v*age*.2)continue
   fleck(x,y,2+rand(j+3)*7,1+rand(j+1)*3,a+age*.12,graphic?ink:j%4?gold:ink,1-S(20,43,t))
  }
  for(let j=0;j<770;j++){
   let x=rand(j)*180,y=rand(j+9)*140,age=t-12-x*.033-(140-y)*.022-rand(j+7)*4
   if(age<0||age>26)continue
   fleck(845+x+age*(6+rand(j+3)*18),375+y-age*rand(j+6)*11,2+age*.38,1+rand(j+1)*2,-.36,graphic?ink:j%3?gold:ink,1-S(7,25,age))
  }
}
// The shock front swaps ink and gold on the whole drawing, including the
// silhouettes. It reaches the target at the original disintegration beat.
function graphic(t){
 const r=48+(t-4)*62,k=1-S(3,18,t),z=1+.04*k
 const cx=640+Math.sin(t*5)*6*k+(X-640)*z,cy=360+Math.cos(t*4)*8*k+(Y-360)*z
 g.fillStyle=gold;g.fillRect(0,0,1280,720)
 g.save();g.translate(cx,cy);g.scale(z,z);g.translate(-X,-Y)
 for(let j=0;j<104;j++){
  const a=rand(j)*6.283,l=310+rand(j+31)*400+9*(t-3)
  fleck(X+Math.cos(a)*l,Y+Math.sin(a)*l,l*.62,rand(j+2)**4*24+1,a,ink,1-S(10,31,t))
 }
 cracks(t,ink)
 if(t>=4){
  for(let j=0;j<96;j++){
   const a=rand(j+4)*Math.PI*2,b=a+.04+.39*rand(j+19),q=r*(.77+.21*rand(j+63))
   g.beginPath();g.ellipse(X,Y,q,q*.24,0,a,b)
   g.strokeStyle=ink;g.lineWidth=1+rand(j+27)**3*6;g.stroke()
  }
 }
 enemy(t,ink);hero(t,ink);debris(t,true)
 fleck(X,Y,135,4,0,ink,1);fleck(X,Y,5,64,0,ink,1)
 g.restore()
 if(t<4)return
 const im=g.getImageData(0,0,1280,720),p=im.data
 for(let y=0;y<720;y++)for(let x=0;x<1280;x++){
  const i=(y*1280+x)*4,d=Math.hypot(x-cx,(y-cy)/.24)/z-r
  const amount=S(1,-1,d),a=sat((p[i]-19)/236)
  const tone=a+(1-2*a)*amount,rim=S(13,6,Math.abs(d))
  p[i]=(19+236*tone)*(1-rim)+255*rim
  p[i+1]=(14+193*tone)*(1-rim)+249*rim
  p[i+2]=(36+82*tone)*(1-rim)+219*rim
 }
 g.putImageData(im,0,0)
}
function paint(t){
 if(!extended||t<3||t>=37){normal(t);return}
 graphic(t)
 if(t>=27){
  // Both layers share the same pose, debris clock and projected fractures.
  const plate=g.getImageData(0,0,1280,720)
  normal(t)
  const scene=g.getImageData(0,0,1280,720),a=plate.data,b=scene.data
  for(let y=0;y<720;y++)for(let x=0;x<1280;x++){
   const i=(y*1280+x)*4,u=S(0,1,(t-27)/10*1.6-Math.hypot(x-X,y-Y)/1650)
   for(let j=0;j<3;j++)b[i+j]=a[i+j]+(b[i+j]-a[i+j])*u
  }
  g.putImageData(scene,0,0)
 }
}
let arrival
if(painted){
 const {renderDive}=await import('./execution-dive-v003.mjs')
 await renderDive({C,loadImage,root,tmp,normal,c,ff,enc,S,setArrival:fn=>{arrival=fn}})
 for(const file of fs.readdirSync(tmp))fs.unlinkSync(tmp+'/'+file)
 fs.rmdirSync(tmp)
 process.exit(0)
}
const erupt=eruption?(await import('./execution-eruption.mjs')).build({C,c,g,still,regal,bowed,background:layers?.plate,rand,S,at,glow,fleck,hero,enemy,cracks,ink,gold,white,X,Y}):null
for(let t=-4;t<(ending?111:57);t++){
 g.save()
 if(ending&&!eruption&&t>=37){
  // Ease into the profile, keeping the contact point and trailing tail in frame.
  const u=S(37,88,t),z=1+1.54*u
  g.translate(640,360);g.scale(z,z);g.translate(-640+245*u,-360-23*u)
 }
 if(eruption&&t>=3)erupt(t)
 else paint(t)
 g.restore()
 if(ending&&t===100)fs.writeFileSync(dir+'/hold.jpg',c.toBuffer('image/jpeg',98))
 const j=(eruption?[2,14,26,32,37,42,47,53,96]:ending?[0,14,24,31,37,51,63,75,90]:extended?[-1,0,2,7,11,16,22,31,53]:[-1,0,2,5,11,16,22,31,53]).indexOf(t)
 if(j>=0)sheet.getContext('2d').drawImage(c,j%3*480,Math.floor(j/3)*270,480,270)
 fs.writeFileSync(tmp+'/f'+(t+4)+'.jpg',c.toBuffer('image/jpeg',98))
}
fs.writeFileSync(dir+'/beats.jpg',sheet.toBuffer('image/jpeg',96))
ff('-i',src,'-framerate','30','-i',tmp+'/f%d.jpg','-filter_complex','[0:v]trim=end_frame=340,setpts=PTS-STARTPTS[a];[1:v]setsar=1[b];[a][b]concat=n=2:v=1:a=0',...enc,dir+'/scene.mp4')
ff('-i',dir+'/scene.mp4','-vf','trim=start_frame=294,setpts=PTS-STARTPTS',...enc,dir+'/landing.mp4')
ff('-i',dir+'/landing.mp4','-vf','setpts=3*PTS','-r','30',...enc,dir+'/slow.mp4')
if(ending)ff('-i',dir+'/scene.mp4','-vf','trim=start_frame='+(eruption?347:381)+',setpts=PTS-STARTPTS',...enc,dir+(eruption?'/reveal.mp4':'/push.mp4'))
if(sanctuary)ff('-i',root+'/opening/v001/scene.mp4','-i',dir+'/scene.mp4','-filter_complex','[0:v]trim=end_frame=60,setpts=PTS-STARTPTS[a];[a][1:v]concat=n=2:v=1:a=0',...enc,dir+'/full.mp4')
for(const file of fs.readdirSync(tmp))fs.unlinkSync(tmp+'/'+file)
fs.rmdirSync(tmp)
