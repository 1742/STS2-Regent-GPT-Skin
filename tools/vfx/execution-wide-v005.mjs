// 处决远景 wide/v005：wide/v004 加碎屏起手（53–75 帧，战场碎开露出同一片夜空），放大敌人，命中改双色闪帧，倒影随深度淡出。
// 造型沿用 wide/v002 的硬边分档平涂；光影另起一层合成：开天前压到近黑，星轨按隧道透视分粗细明暗，
// 裂开后金光按距离逐档染开星轨，再叠两档辉光、沿裂口的透过光、一闪的横向光条和四周压暗。
// 帧号沿用 wide/v001（76 起）。
// node tools/vfx/execution-wide-v005.mjs            wide.mp4、slow.mp4、story.jpg
// node tools/vfx/execution-wide-v005.mjs --boards   只出 story.jpg
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {swordPose} from './execution-sword-pose.mjs'
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const ff=(...a)=>execFileSync('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-y',...a])
const enc=['-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart']
const root='assets/vfx/execution',dir=root+'/wide/v005'
const boards=process.argv.includes('--boards')
const F0=53,F1=196,PICKS=[58,64,70,94,104,124,148,153,154,156,166,190]
const W=1280,H=720,HZ=500
const {sin,cos,PI,abs,min,max,hypot,atan2,floor,sqrt}=Math
const sat=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t
const s=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
const out3=t=>1-(1-sat(t))**3
const rand=i=>{const v=sin(i*127.1+311.7)*43758.5453;return v-floor(v)}

// 色板（取自已接入的月面、坍缩、白龙吐息与日蚀圣所）
const P={sky0:'#04040e',sky1:'#070718',sky2:'#0b0b22',sky3:'#10102e',
 ring:['#1c1a44','#302c6e','#5149a8','#958ee0'],gold:['#7a4b2a','#d8913a','#f6c35c','#ffe9b8'],
 ink:'#0a0718',rim:'#b9adff',water:'#06071a',column:'#2a2756',white:'#fffbf0',violet:'#6b4fd0'}

// 她与挥剑（wide/v001 的位置和挥剑节奏）
const X=656,Y=296,ANG=atan2(-522,1188),DIR=[cos(ANG),sin(ANG)],NRM=[-sin(ANG),cos(ANG)]
const {pose}=swordPose(C,await loadImage(root+'/pose/v001/poses.png'),1.35)
const mask=C(400,400),m=mask.getContext('2d')
function actor(g,f){
 const y=Y+3*sin(f*.1)
 m.clearRect(0,0,400,400)
 const ff=min(f,157),t=.48*s(32,76,ff)+.13*s(76,87,ff)+.41*s(87,96,ff)+.4*s(96,119,ff)
 pose(m,t,200,200,.34,2.17-.74*s(95,157,ff))
 m.globalCompositeOperation='source-in';m.fillStyle=f>=103?P.gold[2]:P.rim;m.fillRect(0,0,400,400);m.globalCompositeOperation='source-over'
 g.drawImage(mask,X-201,y-201)                       // 一像素淡紫描边，在左上
 const ink=C(400,400),k=ink.getContext('2d');k.drawImage(mask,0,0);k.globalCompositeOperation='source-in';k.fillStyle=P.ink;k.fillRect(0,0,400,400)
 g.drawImage(ink,X-200,y-200)
}

// 敌人剪影：从实机截图按颜色抠出，站在右侧水面上
const scene=await loadImage('assets/game/0.2.32/empty.png')
const foe=(()=>{const box=[745,355,885,458],w=box[2]-box[0],h=box[3]-box[1],c=C(w,h),g=c.getContext('2d')
 g.drawImage(scene,box[0],box[1],w,h,0,0,w,h);const d=g.getImageData(0,0,w,h),p=d.data
 for(let i=0;i<p.length;i+=4){const r=p[i],gg=p[i+1],b=p[i+2],l=(.3*r+.59*gg+.11*b)/255
  const on=l>.36||r>gg+28||b>gg+18;p[i]=10;p[i+1]=7;p[i+2]=24;p[i+3]=on?255:0}
 g.putImageData(d,0,0);return c})()
const FX=1030,FY=616,FS=2                         // 敌人脚下中心与缩放
const RX=FX,RY=Y+(FX-X)*DIR[1]/DIR[0]                // 裂口正上方那一点

// 星轨：布德奇冥式倾斜隧道。洞口在右侧地平线附近，越近的圈越大、圈心越往左下，主层每秒 3°，副层每秒 6°
const HOLE=[872,418],NEAR=[400,540],R0=18,R1=1150,ELL=.8,TIL=-.3
const ring=t=>({cx:mix(HOLE[0],NEAR[0],t**1.2),cy:mix(HOLE[1],NEAR[1],t**1.2),r:mix(R0,R1,t**1.4),e:mix(.62,.9,sat(t*1.6))})
const PC=HOLE
const arcs=[]
// 隧道透视：越往中心越细、越密、越暗；圈心随半径下移，形成向远处收拢的弧度
for(let i=0;i<1700;i++){const d=rand(i)**1.05,r=ring(d).r,layer=rand(i+3)<.7?0:1
 arcs.push({r,d,a:rand(i+7)*PI*2,len:.05+rand(i+9)**2*(.35+d*.4),w:(d>=.22&&d<.32?1.7:.5+2.8*d**1.1)*(.6+.4*rand(i+11)),tone:d<.22?0:d<.32?(rand(i+13)<.6?3:2):min(3,floor(d*3.4+rand(i+13)*1.1)),deep:d<.22?['#100f2c','#1a1844','#2a2766','#463f96'][min(3,floor(d/.055))]:0,layer})}
const stars=Array.from({length:70},(_,i)=>({x:rand(i+500)*W,y:rand(i+600)*(HZ-20),r:2+rand(i+700)**5*9,gold:rand(i+800)<.15}))
function star4(g,x,y,r,col,rot=0){g.save();g.translate(x,y);g.rotate(rot);g.fillStyle=col;g.beginPath()
 for(let k=0;k<8;k++){const a=k*PI/4,rr=k%2?r*.2:r;g.lineTo(cos(a)*rr,sin(a)*rr)}g.closePath();g.fill();g.restore()}

// 裂口宽度：u 为沿线位置 0..1（屏幕左下到右上）
const L0=[X-640*DIR[0]*1.2,Y-640*DIR[1]*1.2],LEN=1700
function riftW(f){return 3+62*out3((f-103)/38)}
function lens(g,f,k,jag){   // k：这一层占总宽的比例
 const w=riftW(f)*k,pts=[],N=90
 for(let i=0;i<=N;i++){const u=i/N,x=L0[0]+DIR[0]*LEN*u,y=L0[1]+DIR[1]*LEN*u,h=w*sin(PI*u)**.65*(1+jag*(rand(i*3+k*100)-.5))
  pts.push([x+NRM[0]*h,y+NRM[1]*h])}
 for(let i=N;i>=0;i--){const u=i/N,x=L0[0]+DIR[0]*LEN*u,y=L0[1]+DIR[1]*LEN*u,h=w*sin(PI*u)**.65*(1+jag*(rand(i*5+k*77)-.5))
  pts.push([x-NRM[0]*h,y-NRM[1]*h])}
 g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()}
const distLine=(x,y)=>abs((x-X)*NRM[0]+(y-Y)*NRM[1])

function sky(g,f){
 // 分层平涂：越靠近地平线越亮，硬边台阶
 const bands=[[0,P.sky0],[150,P.sky1],[300,P.sky2],[420,P.sky3]]
 for(const [y,c] of bands){g.fillStyle=c;g.fillRect(0,y,W,HZ-y)}
 // 漩涡亮区：同心椭圆分档
 // 隧道壁亮区，洞口内近黑
 g.save();g.beginPath();g.rect(0,0,W,HZ);g.clip()
 for(const [t,c] of [[.66,'#0d0c2c'],[.46,'#141238'],[.3,'#1c1946'],[.22,'#201d50'],[.18,'#17153f'],[.14,'#100f30'],[.1,'#0a0a22'],[.065,'#06060f']]){const q=ring(t);g.fillStyle=c;g.beginPath();g.ellipse(q.cx,q.cy,q.r,q.r*q.e,TIL,0,PI*2);g.fill()}
 const open=riftW(f)
 g.lineCap='butt'
 for(const a of arcs){const rot=(f/30)*(a.layer?6:3)*PI/180*(1+1.2*s(104,150,f))
  const q=ring(a.d),a0=a.a+rot,mid=a0+a.len/2,ex=cos(mid)*a.r,ey=sin(mid)*a.r*q.e,mx=q.cx+ex*cos(TIL)-ey*sin(TIL),my=q.cy+ex*sin(TIL)+ey*cos(TIL)
  // 金光从裂口逐档染开：近处奶金、中间亮金、外圈暗金，前沿随时间推远
  const dl=distLine(mx,my),reach=f<103?0:open*(1.4+9*out3((f-103)/50))
  const lit=a.deep?0:dl<reach*.25?3:dl<reach*.55?2:dl<reach?1:0
  g.strokeStyle=lit?P.gold[lit]:a.deep?a.deep:P.ring[a.tone];g.lineWidth=a.w*(lit?1.25:1)
  g.beginPath();g.ellipse(q.cx,q.cy,a.r,a.r*q.e,TIL,a0,a0+a.len);g.stroke()}
 g.restore()
 for(const t of stars)star4(g,t.x,t.y,t.r*(.85+.15*sin(f*.2+t.x))*.8,t.gold?P.gold[2]:P.ring[3],.1)
  // 远处残柱
 for(let i=0;i<9;i++){const left=i<4,x=left?60+i*55+rand(i)*20:1000+(i-4)*52+rand(i)*20,h=34+rand(i+20)*46,w=13+rand(i+30)*7
  g.fillStyle='#15132f';g.fillRect(x,HZ-h,w,h);g.fillRect(x-4,HZ-h-6,w+8,6)}
 g.fillRect(0,HZ-8,300,8);g.fillRect(980,HZ-8,300,8)
 // 裂口
 if(f>=93){
  if(f<103){const p=s(92,95,f),a=f<98?1:0
   g.strokeStyle=f<98?P.ink:P.white;g.lineWidth=f<98?4:3;g.beginPath()
   g.moveTo(X-438*p,Y+192*p);g.lineTo(X+750*p,Y-330*p);g.stroke()
   if(f>=98){g.strokeStyle=P.gold[2];g.lineWidth=1;g.stroke()}}
  else{
   g.fillStyle=P.violet;lens(g,f,1.16,.1);g.fill()
   g.fillStyle=P.gold[1];lens(g,f,1,.05);g.fill()
   g.fillStyle=P.gold[2];lens(g,f,.74,0);g.fill()
   g.fillStyle=P.gold[3];lens(g,f,.42,0);g.fill()
   g.fillStyle=P.white;lens(g,f,.1,0);g.fill()
   // 裂口里的碎光：沿线漂移的三角片
   g.save();lens(g,f,.95,.1);g.clip()
   for(let i=0;i<70;i++){const u=(rand(i)+(f-103)*.004*(1+rand(i+1)))%1,x=L0[0]+DIR[0]*LEN*u,y=L0[1]+DIR[1]*LEN*u
    const off=(rand(i+2)-.5)*riftW(f)*1.3,cx=x+NRM[0]*off,cy=y+NRM[1]*off,r=3+rand(i+3)*9,a=rand(i+4)*6+f*.05
    g.fillStyle=i%3?P.white:P.gold[1];g.beginPath();g.moveTo(cx+cos(a)*r,cy+sin(a)*r);g.lineTo(cx+cos(a+2.2)*r*.6,cy+sin(a+2.2)*r*.6);g.lineTo(cx+cos(a+4)*r*.7,cy+sin(a+4)*r*.7);g.fill()}
   g.restore()}
 }
}

function beam(g,f){   // 天光从裂口直落敌人
 if(f<148)return 0
 const front=f<151?mix(RY,FY,(f-147)/3):FY
 const w=f<151?40:f<157?160:max(0,160*(1-(f-157)/14)**1.5)
 if(w<=0)return front
 for(const [k,c] of [[1,P.violet],[.8,P.gold[1]],[.58,P.gold[3]],[.3,P.white]]){g.fillStyle=c;g.fillRect(RX-w*k/2,RY,w*k,front-RY)}
 return front}

const refl=C(W,H-HZ),rg=refl.getContext('2d')
function water(g,skyc,f){
 g.fillStyle=P.water;g.fillRect(0,HZ,W,H-HZ)
 // 倒影：天空上下翻转压扁，再用横向暗条切碎，保持硬边
 rg.clearRect(0,0,W,H-HZ);rg.save();rg.scale(1,-.5);rg.drawImage(skyc,0,-HZ);rg.restore()
 {const q=rg.createLinearGradient(0,0,0,H-HZ);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(.75,'rgba(0,0,0,.25)');q.addColorStop(1,'rgba(0,0,0,0)')
  rg.globalCompositeOperation='destination-in';rg.fillStyle=q;rg.fillRect(0,0,W,H-HZ);rg.globalCompositeOperation='source-over'}
 g.save();g.globalAlpha=.55;g.drawImage(refl,0,HZ);g.restore()
 g.fillStyle=P.water;for(let y=HZ;y<H;y+=4){const d=(y-HZ)/(H-HZ);g.fillRect(0,y+1,W,1+floor(d*2.5))}
 const sd=skyc.getContext('2d').getImageData(0,0,W,HZ).data
 for(let y=HZ+2;y<H;y+=4){const d=(y-HZ)/(H-HZ),sy=max(0,min(HZ-1,floor(HZ-(y-HZ)*1.6-4)))
  for(let x=0;x<W;){const len=6+rand(y*31+x)*30*(1+d*3),i=(sy*W+min(W-1,floor(x+len/2)))*4
   const r=sd[i],gg=sd[i+1],b=sd[i+2],lum=r+gg+b
   if(lum>210&&rand(x*7+y+floor(f/4))<.45){g.fillStyle=`rgb(${r*.7|0},${gg*.7|0},${b*.8|0})`;g.fillRect(x,y,len*(.4+.5*rand(x+y)),1+floor(d*2))}
   x+=len}}
 // 命中：贴水面的一道横光，四拍内收窄
 if(f>=151&&f<162){const t=(f-151)/11,hw=900*(1-t*.5),hh=10*(1-t)
  g.fillStyle=P.gold[2];g.fillRect(FX-hw,FY-hh,hw*2,hh*2);g.fillStyle=P.white;g.fillRect(FX-hw*.6,FY-hh*.4,hw*1.2,hh*.8)}
 // 敌人脚下的星光涟漪（命中后扩开）
 if(f>=151){const t=(f-151)/30
  for(let k=0;k<3;k++){const r=(40+k*55)+t*420,a=1-sat(t*1.2-k*.15)
   if(a<=0)continue;g.strokeStyle=k?P.gold[2]:P.white;g.globalAlpha=a;g.lineWidth=2.5-k*.6;g.beginPath();g.ellipse(FX,FY+4,r,r*.16,0,0,PI*2);g.stroke()}
  g.globalAlpha=1}
}

function enemy(g,f){
 const w=foe.width*FS,h=foe.height*FS,x=FX-w/2,y=FY-h+6
 if(f<153){const lit=f>=103?P.gold[2]:P.rim,r=C(foe.width,foe.height),q=r.getContext('2d');q.drawImage(foe,0,0);q.globalCompositeOperation='source-in';q.fillStyle=lit;q.fillRect(0,0,foe.width,foe.height)
  g.drawImage(r,x,y-2.5,w,h);g.drawImage(foe,x,y,w,h);return}
 // 碎成黑色三角片，向外上方飞散再落水
 const t=f-153
 for(let i=0;i<120;i++){const sx=x+rand(i)*w,sy=y+rand(i+1)*h,vx=(sx-FX)*.06+(rand(i+2)-.5)*6,vy=-4-rand(i+3)*9
  const px=sx+vx*1.6*t,py=min(FY+6,sy+vy*1.4*t+.45*t*t),r=7+rand(i+4)*18,a=rand(i+5)*6+t*.2
  if(t>24&&py>=FY+6)continue
  g.fillStyle=i%5?P.ink:P.gold[2];g.beginPath();g.moveTo(px+cos(a)*r,py+sin(a)*r);g.lineTo(px+cos(a+2.3)*r*.7,py+sin(a+2.3)*r*.7);g.lineTo(px+cos(a+4.1)*r*.6,py+sin(a+4.1)*r*.6);g.fill()}
}

// 摄影层：两档辉光（屏幕叠加）、沿裂口的透过光、开裂瞬间的横向光条、四周压暗
const bl1=C(W/2,H/2),b1=bl1.getContext('2d'),bl2=C(W/4,H/4),b2=bl2.getContext('2d'),src=C(W/2,H/2),sg=src.getContext('2d')
// 只取亮部：明度超过阈值的部分才进辉光，暗部保持纯黑
function bright(g,th){sg.clearRect(0,0,W/2,H/2);sg.drawImage(g.canvas,0,0,W/2,H/2);const d=sg.getImageData(0,0,W/2,H/2),p=d.data
 for(let i=0;i<p.length;i+=4){const l=max(p[i],p[i+1],p[i+2]),k=l>th?(l-th)/(255-th)/max(1,l)*255:0;p[i]*=k;p[i+1]*=k*.82;p[i+2]*=k*.5}   // 辉光偏暖，裂口读作金光而不是白光
 sg.putImageData(d,0,0);return src}
function photo(g,f){
 const open=f<98?0:f<103?1:1+riftW(f)/20,flash=f>=98&&f<104?1-(f-98)/6:0,hit=f>=151?max(0,1-(f-151)/18):0
 // 透过光：沿裂口方向拉长的金色光晕，暗部被照亮
 if(f>=98){g.save();g.translate(X+DIR[0]*120,Y+DIR[1]*120);g.rotate(ANG);g.scale(1,.22+.18*s(103,150,f))
  const q=g.createRadialGradient(0,0,0,0,0,900);q.addColorStop(0,`rgba(255,190,90,${.22*min(1,open/3)+.35*flash})`);q.addColorStop(.45,`rgba(200,120,50,${.07*min(1,open/3)})`);q.addColorStop(1,'rgba(120,60,40,0)')
  g.globalCompositeOperation='screen';g.fillStyle=q;g.fillRect(-900,-900,1800,1800);g.restore()}
 if(hit>0){g.save();g.globalCompositeOperation='screen';const q=g.createRadialGradient(FX,FY,0,FX,FY,520);q.addColorStop(0,`rgba(255,230,170,${.7*hit})`);q.addColorStop(1,'rgba(255,150,60,0)');g.fillStyle=q;g.fillRect(0,0,W,H);g.restore()}
 // 辉光：整帧模糊后屏幕叠加，暗处几乎不受影响，亮处溢出
 const b=bright(g,170)
 b1.clearRect(0,0,W/2,H/2);b1.filter='blur(4px)';b1.drawImage(b,0,0);b1.filter='none'
 b2.clearRect(0,0,W/4,H/4);b2.filter='blur(10px)';b2.drawImage(b,0,0,W/4,H/4);b2.filter='none'
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.4;g.drawImage(bl1,0,0,W,H);g.globalAlpha=.75;g.drawImage(bl2,0,0,W,H);g.restore()
 // 横向光条：开裂那一下贯穿画面
 if(flash>0){g.save();g.globalCompositeOperation='screen';const q=g.createLinearGradient(0,0,W,0);q.addColorStop(0,'rgba(255,220,150,0)');q.addColorStop(X/W,`rgba(255,246,220,${flash})`);q.addColorStop(1,'rgba(255,220,150,0)')
  g.fillStyle=q;g.fillRect(0,Y-2-6*flash,W,4+12*flash);g.restore()}
 }
function vignette(g){
 // 四周压暗
 const v=g.createRadialGradient(W/2,H*.48,H*.35,W/2,H*.48,H*.95);v.addColorStop(0,'rgba(0,0,8,0)');v.addColorStop(1,'rgba(0,0,8,.62)')
 g.fillStyle=v;g.fillRect(0,0,W,H)
}

// 碎屏起手：沿用 opening/v001 的碎块与实时 Spine 待机，碎开后直接是这片夜空
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js'
import {renderer} from '../rig/raster.mjs'
import {orb} from './orrery-orb.mjs'
import {tiles} from './execution-tiles.mjs'
const base='assets/character/rig/v021/export/regent-study',readR=e=>fs.readFileSync(base+e,'utf8')
const sdata=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(readR('.atlas')))).readSkeletonData(JSON.parse(readR('.json')))
const sk=new S.Skeleton(sdata),idle=sdata.findAnimation('idle_loop')
const {raster}=await renderer(base,sk,C,loadImage,1,true,[1120,1632,648,1572])
const arena=await loadImage('assets/vfx/strike/v007/arena.png')
const rnd=i=>{let v=sin(i*47.131+5)*68731;return v-floor(v)}
const pieces=tiles(W,H,rnd)
function glow(g,x,y,w,h,color,alpha){g.save();g.translate(x,y);g.scale(w,h);g.globalAlpha=sat(alpha);g.globalCompositeOperation='screen'
 const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,color);q.addColorStop(1,color+'00');g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()}
function shatter(g,i){
 g.setTransform(1,0,0,1,0,0)
 const f=8+i*1.4,ox=365,oy=352
 if(f<15)g.drawImage(arena,0,0)
 else for(const {x,y,poly,j} of pieces){
  const dx=x-ox,dy=y-oy,d=hypot(dx,dy),a=f-15-d*.006-rnd(j)*2
  const t=sat((a-2)/18),k=t*t,travel=k*(840+rnd(j+6)*440)
  g.save();g.translate(x+dx*travel/(d+1),y+dy*travel/(d+1))
  g.rotate((rnd(j+18)-.5)*k*2.4);g.scale(1.009-.48*k,1.009-.85*k)
  g.beginPath();for(const [u,v] of poly)g.lineTo(u-x,v-y);g.closePath()
  g.globalAlpha=1-s(.54,1,t)
  if(a>0){g.strokeStyle='#ffe1a0';g.lineWidth=2.6;g.stroke()}
  g.clip();g.drawImage(arena,-x,-y);g.restore()}
 if(i<16){
  sk.setToSetupPose();idle.apply(sk,-1,i/30,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);sk.updateWorldTransform(S.Physics.update)
  const hand=sk.findBone('far_hand'),z=.137,x=320-620*z,y=498-1572*z
  const u=x+(648+hand.worldX+60*hand.a+38*hand.b)*z,v=y+(1414-hand.worldY-60*hand.c-38*hand.d)*z
  g.globalAlpha=1-s(5,11,i);g.drawImage(raster(),x,y,1120*z,1632*z);g.drawImage(orb(i/30,8,2),u-23,v-23,46,46);g.globalAlpha=1
  glow(g,u,v,108,46,'#ffd583',Math.exp(-(((i-10)/3)**2)))}
}

const SHAKE={153:16,154:-20,155:12,156:-7,157:4,158:-2}
const c=C(W,H),g=c.getContext('2d'),skyc=C(W,HZ),kg=skyc.getContext('2d')
const STILL=process.argv.indexOf('--still'),seq=STILL>0?[+process.argv[STILL+1]]:boards?PICKS:Array.from({length:F1-F0},(_,i)=>F0+i)
const tmp=fs.mkdtempSync('.godot/wide-v005-');fs.mkdirSync(dir,{recursive:true})
for(const f of seq){
 kg.setTransform(1,0,0,1,0,0);sky(kg,f)
 g.setTransform(1,0,0,1,0,0);const sh=SHAKE[f]||0;g.translate(0,sh)
 g.drawImage(skyc,0,0);water(g,skyc,f)
 beam(g,f)
 g.setTransform(1,0,0,1,0,0);photo(g,f)
 g.translate(0,sh);enemy(g,f);actor(g,f)   // 剪影画在辉光之后，逆光里保持纯黑
 g.setTransform(1,0,0,1,0,0);vignette(g)
 if(f===153||f===154){   // 双色闪帧：亮处奶白、其余墨色，第二帧黑白对调
  const d=g.getImageData(0,0,W,H),p=d.data,inv=f===154,A=[255,246,224],B=[10,7,24]
  for(let i=0;i<p.length;i+=4){const on=(max(p[i],p[i+1],p[i+2])>150)!==inv,col=on?A:B;p[i]=col[0];p[i+1]=col[1];p[i+2]=col[2]}
  g.putImageData(d,0,0)}
 if(f<76)shatter(g,f-53)
 fs.writeFileSync(tmp+'/f'+(f-F0)+'.jpg',c.toBuffer('image/jpeg',96)) ;if(STILL>0){fs.writeFileSync('.godot/structure/ref/still.jpg',c.toBuffer('image/jpeg',92));process.exit(0)}
}
const tile=(list,name)=>{const b=C(426*3,240*Math.ceil(list.length/3)),q=b.getContext('2d')
 return Promise.all(list.map(async(f,k)=>q.drawImage(await loadImage(tmp+'/f'+(f-F0)+'.jpg'),(k%3)*426,floor(k/3)*240,426,240))).then(()=>fs.writeFileSync(dir+'/'+name,b.toBuffer('image/jpeg',90)))}
await tile(PICKS,'story.jpg')
if(!boards){ff('-framerate','30','-i',tmp+'/f%d.jpg',...enc,dir+'/wide.mp4')
 ff('-i',dir+'/wide.mp4','-vf','setpts=3*PTS',...enc,dir+'/slow.mp4')}
for(const file of fs.readdirSync(tmp))fs.unlinkSync(tmp+'/'+file);fs.rmdirSync(tmp)
console.log('wide/v005',seq.length,'frames')
