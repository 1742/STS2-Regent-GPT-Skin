// 敕封星图 atlas/v001：战场转铜版星图，抬眼插入，敌人被测绘成星座，一刀划开图版，星座升天，定格海报。
// node tools/vfx/execution-atlas-v001.mjs            完整试剪 atlas/v001/atlas.mp4 与 beats.jpg
// node tools/vfx/execution-atlas-v001.mjs --boards   只渲染关键帧到 beats.jpg
// 人物图由 Codex imagegen 生成在 source/，纯绿底，这里抠像。其余全部由本脚本从战斗截图画出，接入游戏时改写成 shader。
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
const mods='../../.godot/rig-analysis/node_modules/'
const {createCanvas:C,loadImage,GlobalFonts}=createRequire(import.meta.url)(mods+'@napi-rs/canvas')
const ff=(...a)=>execFileSync('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-y',...a])
const enc=['-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart']
GlobalFonts.registerFromPath('C:/Windows/Fonts/pala.ttf','Pala')
GlobalFonts.registerFromPath('C:/Windows/Fonts/palai.ttf','PalaI')
GlobalFonts.registerFromPath('C:/Windows/Fonts/simsun.ttc','Song')

const dir='assets/vfx/execution/atlas/v001',src=dir+'/source'
const W=1280,H=720,FPS=30,N=216
const boards=process.argv.includes('--boards')
const PICKS=[4,12,20,26,38,52,62,74,82,83,85,90,98,108,118,128,150,200]

// 四色：墨藏青、羊皮纸、金箔、一点紫
const INK=[14,18,48],PAPER=[239,228,200],GOLD=[222,168,72],VIOLET=[123,92,196]
const css=(c,a=1)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`
const {sin,cos,PI,abs,min,max,hypot,atan2,floor,sqrt,exp}=Math
const sat=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t
const smooth=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
const out3=t=>1-(1-sat(t))**3
const rand=i=>{const v=sin(i*127.1+311.7)*43758.5453;return v-floor(v)}
const vnoise=(x,y)=>{const i=floor(x),j=floor(y),u=x-i,v=y-j,h=(a,b)=>rand(a*57+b*113),
 s=u*u*(3-2*u),t=v*v*(3-2*v);return mix(mix(h(i,j),h(i+1,j),s),mix(h(i,j+1),h(i+1,j+1),s),t)}

// 战场定位（0.2.32 实机截图）
const FEET=[300,488],FOE_BOX=[745,355,885,458],ANGLE=-25*PI/180
const DIR=[cos(ANGLE),sin(ANGLE)],NRM=[-sin(ANGLE),cos(ANGLE)]
const STAR=[985,165]   // 星座最终挂在天上的位置
// 帧时间表
const T={spread:[0,20],frame:[10,24],insIn:[20,26],insOut:[50,56],survey:[56,80],slash:82,invert:[84,86],
 split:[86,112],rise:[92,114],apart:[106,122],hold:[118,132]}
const SHAKE={84:30,85:-40,86:24,87:-14,88:8,89:-4,90:0}

const scene=await loadImage('assets/game/0.2.32/empty.png')
const sc=C(W,H),sg=sc.getContext('2d');sg.drawImage(scene,0,0,W,H)
const px=sg.getImageData(0,0,W,H).data
const lum=new Float32Array(W*H)
for(let i=0;i<W*H;i++)lum[i]=(.3*px[i*4]+.59*px[i*4+1]+.11*px[i*4+2])/255

// 敌人轮廓：框内与暗绿地面明显不同的像素，留最大连通块并填洞（游戏内改用有无敌人两张截图相减）
const foe=new Uint8Array(W*H)
{const [x0,y0,x1,y1]=FOE_BOX,tmp=new Uint8Array(W*H)
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*W+x,r=px[i*4],g=px[i*4+1],b=px[i*4+2]
  if(lum[i]>.36||r>g+28||b>g+18)tmp[i]=1}
 // 闭运算
 const dil=(a,k)=>{const o=new Uint8Array(W*H);for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){let v=0
  for(let dy=-k;dy<=k&&!v;dy++)for(let dx=-k;dx<=k;dx++)if(a[(y+dy)*W+x+dx]){v=1;break}o[y*W+x]=v}return o}
 const ero=(a,k)=>{const o=new Uint8Array(W*H);for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){let v=1
  for(let dy=-k;dy<=k&&v;dy++)for(let dx=-k;dx<=k;dx++)if(!a[(y+dy)*W+x+dx]){v=0;break}o[y*W+x]=v}return o}
 const m=ero(dil(tmp,3),3)
 const lab=new Int32Array(W*H),sizes=[0];let best=0
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*W+x;if(!m[i]||lab[i])continue
  const id=sizes.length,st=[i];lab[i]=id;let n=0
  while(st.length){const k=st.pop();n++;for(const d of[1,-1,W,-W]){const q=k+d,qx=q%W,qy=(q/W)|0
   if(qx>=x0&&qx<x1&&qy>=y0&&qy<y1&&m[q]&&!lab[q]){lab[q]=id;st.push(q)}}}
  sizes.push(n);if(n>sizes[best])best=id}
 // 填洞：从框边泛洪背景
 const bg=new Uint8Array(W*H),st=[]
 for(let x=x0;x<x1;x++)st.push(y0*W+x,(y1-1)*W+x);for(let y=y0;y<y1;y++)st.push(y*W+x0,y*W+x1-1)
 while(st.length){const k=st.pop();if(bg[k]||lab[k]===best)continue;const kx=k%W,ky=(k/W)|0
  if(kx<x0||kx>=x1||ky<y0||ky>=y1)continue;bg[k]=1;st.push(k+1,k-1,k+W,k-W)}
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*W+x;foe[i]=bg[i]?0:1}
}
let fc=[0,0],fn=0
for(let i=0;i<W*H;i++)if(foe[i]){fc[0]+=i%W;fc[1]+=(i/W)|0;fn++}
fc=[fc[0]/fn,fc[1]/fn]
// 星座取点：从质心按角度找最远轮廓点
const stars=[]
for(let k=0;k<7;k++){const a=-PI/2+k*2*PI/7+.35*sin(k*2.1);let best=null
 for(let r=4;r<140;r+=1){const x=Math.round(fc[0]+cos(a)*r),y=Math.round(fc[1]+sin(a)*r)
  if(x<0||y<0||x>=W||y>=H)break;if(foe[y*W+x])best=[x,y]}
 if(best)stars.push({x:mix(fc[0],best[0],.86),y:mix(fc[1],best[1],.86),m:1+rand(k+3)*2.2})}
stars.push({x:fc[0]+6,y:fc[1]-4,m:3.4})   // 心宿，最亮
const LINKS=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0],[7,1],[7,4]]
const GREEK='αβγδεζηθ'

// 铜版排线：先模糊明度（排线跟着大块明暗走，不跟草叶纹理走），分档叠线，模糊后的边缘加墨
function blur(a,r){const o=new Float32Array(W*H),t=new Float32Array(W*H)
 for(let y=0;y<H;y++){let s=0;for(let x=-r;x<=r;x++)s+=a[y*W+min(W-1,max(0,x))]
  for(let x=0;x<W;x++){t[y*W+x]=s/(2*r+1);s+=a[y*W+min(W-1,x+r+1)]-a[y*W+max(0,x-r)]}}
 for(let x=0;x<W;x++){let s=0;for(let y=-r;y<=r;y++)s+=t[min(H-1,max(0,y))*W+x]
  for(let y=0;y<H;y++){o[y*W+x]=s/(2*r+1);s+=t[min(H-1,y+r+1)*W+x]-t[max(0,y-r)*W+x]}}
 return o}
// 顶栏与手牌区按纸面处理，图版只保留战场
const PIC=[44,66,1236,566]
const UI=(x,y)=>x<PIC[0]||x>PIC[2]||y<PIC[1]||y>PIC[3]
// 明度预先模糊、算好色调和边缘；排线在每一帧按镜头逐像素重算（排线按图版坐标，放大后线跟着放大但仍然锐利，等同游戏内 shader）
const BL=blur(blur(lum,2),2),EL=blur(lum,5)
const toneOf=lift=>{const o=new Float32Array(W*H);for(let i=0;i<W*H;i++)o[i]=sat((BL[i]-.05)/.34+lift)**.85;return o}
const TONE=toneOf(.1),TONE_F=toneOf(-.28),EDGE=new Float32Array(W*H)
for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){const i=y*W+x;EDGE[i]=sat((hypot(EL[i+2]-EL[i-2],EL[i+2*W]-EL[i-2*W])-.035)*30)}
const AGE=new Float32Array(W*H)
for(let y=0;y<H;y++)for(let x=0;x<W;x++)AGE[y*W+x]=.08*vnoise(x/90,y/90)+.04*vnoise(x/17,y/17)+.03*rand(x*3+y*7919)
const bil=(A,x,y)=>{const i=floor(x),j=floor(y),u=x-i,v=y-j,k=j*W+i;return mix(mix(A[k],A[k+1],u),mix(A[k+W],A[k+W+1],u),v)}
const HATCH={plate:{a:PI/6,p:6},foe:{a:1.25,p:4.5}}
function hatch(x,y,t,h,zs){const d1=[cos(h.a),sin(h.a)],d2=[cos(h.a-1.05),sin(h.a-1.05)]
 const band=(d,p,wid)=>{if(wid<=0)return 0;const w=x+18*sin(y/210+x/330),v=(w*d[0]+y*d[1])/p,f=v-floor(v),dd=abs(f-.5)*2;return sat((wid-dd)*p*zs*.5+.5)}
 const core=p=>{let ink=band(d1,p,(1-t)*.75)
  if(t<.42)ink=max(ink,band(d2,p,(.42-t)*1.4))
  if(t<.2)ink=max(ink,band([0,1],p*.7,(.2-t)*3))
  return ink}
 // 放大时排线逐级加密，屏幕上的线距保持在 6–12 像素
 const lvl=max(0,Math.log2(zs)),n=floor(lvl),fr=lvl-n,p0=h.p/2**n
 return fr<.02?core(p0):mix(core(p0),core(p0/2),fr*fr*(3-2*fr))}
// mode 0 整版，1 去掉敌人（剥落后露出的纸面），2 只有敌人（透明底）
const views=new Map()
function view(cam,mode){const key=cam.join()+'|'+mode;if(views.has(key))return views.get(key)
 const [S0x,S0y,z]=cam,c=C(W,H),g=c.getContext('2d'),im=g.createImageData(W,H),d=im.data
 for(let sy=0;sy<H;sy++)for(let sx=0;sx<W;sx++){const o=(sy*W+sx)*4,x=(sx-S0x)/z+fc[0],y=(sy-S0y)/z+fc[1]
  let k=0,age=.05,alpha=255
  if(x>=1&&y>=1&&x<W-2&&y<H-2){const i=(y|0)*W+(x|0),isFoe=foe[i];age=AGE[i]
   if(mode===2&&!isFoe)alpha=0
   else if(UI(x,y))k=0
   else if(isFoe&&mode===1)k=hatch(x,y,.62,HATCH.plate,z)
   else if(isFoe)k=1-.9*hatch(x,y,1-bil(TONE,x,y)*.4,HATCH.foe,z)   // 敌人用白线雕版：墨底，亮处刻出纸色线
   else k=max(hatch(x,y,bil(TONE,x,y),HATCH.plate,z),sat((bil(EDGE,x,y)-.5)*6*z+.5)*.9)}
  else if(mode===2)alpha=0
  d[o]=mix(PAPER[0]-age*120,INK[0],k);d[o+1]=mix(PAPER[1]-age*130,INK[1],k);d[o+2]=mix(PAPER[2]-age*150,INK[2],k);d[o+3]=alpha}
 g.putImageData(im,0,0);views.clear();views.set(key,c);return c}

// 星图网：以画面上方天极为心的赤纬圈与时角线、黄道带
function graticule(g,col,alpha,rot=0,cx=640,cy=-520){
 g.save();g.strokeStyle=col;g.globalAlpha=alpha;g.lineWidth=1
 for(let r=620;r<2000;r+=95){g.beginPath();g.arc(cx,cy,r,0,PI*2);g.stroke()}
 for(let k=0;k<36;k++){const a=k*PI/18+rot;g.beginPath();g.moveTo(cx+cos(a)*620,cy+sin(a)*620);g.lineTo(cx+cos(a)*2000,cy+sin(a)*2000)
  g.setLineDash(k%3?[2,5]:[]);g.stroke()}
 g.setLineDash([]);g.lineWidth=1.4;g.beginPath();g.ellipse(cx,cy+520,1300,300,-.08+rot*.3,0,PI*2);g.stroke()
 g.beginPath();g.ellipse(cx,cy+520,1300,326,-.08+rot*.3,0,PI*2);g.stroke()
 g.restore()}
// 图框：双线、刻度、角花
function chartFrame(g,t,col=INK,alpha=1){
 if(t<=0)return
 g.save();g.strokeStyle=css(col,alpha);g.fillStyle=css(col,alpha)
 const m=18,L=2*(W+H-4*m)*out3(t)
 const rect=(o,w)=>{g.lineWidth=w;g.setLineDash([L,1e5]);g.strokeRect(m+o,m+o,W-2*(m+o),H-2*(m+o))}
 rect(0,2.4);rect(7,1);g.setLineDash([])
 const n=floor(64*t)
 for(let k=0;k<n;k++){const x=m+7+k*(W-2*m-14)/64,len=k%4?4:9
  g.fillRect(x,m+7,1,len);g.fillRect(x,H-m-7-len,1,len)}
 for(let k=0;k<floor(36*t);k++){const y=m+7+k*(H-2*m-14)/36,len=k%4?4:9
  g.fillRect(m+7,y,len,1);g.fillRect(W-m-7-len,y,len,1)}
 for(const [x,y] of[[m,m],[W-m,m],[m,H-m],[W-m,H-m]]){g.save();g.translate(x,y);g.rotate(PI/4);g.fillRect(-7*t,-7*t,14*t,14*t);g.restore()}
 g.restore()}
function star4(g,x,y,r,col,rot=0){g.save();g.translate(x,y);g.rotate(rot);g.fillStyle=col;g.beginPath()
 for(let k=0;k<8;k++){const a=k*PI/4,rr=k%2?r*.22:r;g.lineTo(cos(a)*rr,sin(a)*rr)}g.closePath();g.fill();g.restore()}
function tickRing(g,x,y,r,t,col,n=60){g.save();g.strokeStyle=col;g.lineWidth=1.2
 g.beginPath();g.arc(x,y,r,-PI/2,-PI/2+2*PI*out3(t));g.stroke()
 for(let k=0;k<floor(n*t);k++){const a=-PI/2+k*2*PI/n,l=k%5?5:11;g.beginPath();g.moveTo(x+cos(a)*r,y+sin(a)*r);g.lineTo(x+cos(a)*(r+l),y+sin(a)*(r+l));g.stroke()}
 g.setLineDash([3,4]);g.beginPath();g.arc(x,y,r*.82,0,2*PI*out3(t));g.stroke();g.restore()}
function label(g,x,y,text,size,col,font='Pala',align='left'){g.save();g.font=`${size}px ${font}`;g.fillStyle=col;g.textAlign=align;g.fillText(text,x,y);g.restore()}

// 深空：图版裂缝后面与定格背景
const sky=C(W,H)
{const g=sky.getContext('2d');g.fillStyle=css(INK);g.fillRect(0,0,W,H)
 const im=g.getImageData(0,0,W,H),d=im.data
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,n=vnoise(x/160,y/160)*.6+vnoise(x/40,y/40)*.4
  // 夜空也用排线，只在亮处留纸色细线
  const v=((x*cos(-.4)+y*sin(-.4))/5)%1,line=n>.58&&v<(n-.58)*1.6?1:0
  const k=line*.3;d[i]=mix(INK[0],VIOLET[0],k*.8+n*.07);d[i+1]=mix(INK[1],VIOLET[1],k*.8+n*.07);d[i+2]=mix(INK[2],VIOLET[2],k*.8+n*.07)}
 g.putImageData(im,0,0)
 graticule(g,css(PAPER),.13,0)
 for(let k=0;k<420;k++){const x=rand(k)*W,y=rand(k+900)*H,m=rand(k+77)**6
  if(m>.35)star4(g,x,y,2+m*7,css(k%7?PAPER:GOLD,.9),rand(k+5)*.4)
  else{g.fillStyle=css(PAPER,.35+rand(k+13)*.5);g.fillRect(x,y,1+m*3,1+m*3)}}}

// 人物抠像：纯绿底，硬边带一像素收边，去溢色
async function keyed(path){
 if(!fs.existsSync(path))return null
 const im=await loadImage(path),c=C(im.width,im.height),g=c.getContext('2d');g.drawImage(im,0,0)
 const d=g.getImageData(0,0,im.width,im.height),p=d.data
 for(let i=0;i<p.length;i+=4){const r=p[i],gg=p[i+1],b=p[i+2],lead=gg-max(r,b)
  const a=sat((70-lead)/40);p[i+3]=a*255;if(gg>max(r,b))p[i+1]=max(r,b)+(gg-max(r,b))*.15}
 g.putImageData(d,0,0);return c}
const glance=await keyed(src+'/glance.png'),hold=await keyed(src+'/hold.png')
function silhouette(img,col){const c=C(img.width,img.height),g=c.getContext('2d');g.drawImage(img,0,0)
 g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,img.width,img.height);return c}
const glanceInk=glance&&silhouette(glance,css(INK)),holdGold=hold&&silhouette(hold,css(GOLD)),holdRim=hold&&silhouette(hold,css(PAPER))
// 占位：没有人物图时画一个侧影，保证脚本可跑
function placeholder(g,x,y,s,col){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=col
 g.beginPath();g.ellipse(0,-160,70,86,0,0,PI*2);g.fill();g.beginPath();g.moveTo(-150,220);g.quadraticCurveTo(-120,-40,0,-60)
 g.quadraticCurveTo(120,-40,150,220);g.fill();g.restore()}

const c=C(W,H),g=c.getContext('2d')
const still=process.argv.indexOf('--still')
const seq=still>0?[+process.argv[still+1]]:boards?PICKS:Array.from({length:N},(_,i)=>i)
const tmp=fs.mkdtempSync('.godot/atlas-');fs.mkdirSync(dir,{recursive:true})

function spreadClip(f){   // 从她脚下扩开的墨线前沿（带毛边）
 const R=1550*smooth(T.spread[0],T.spread[1],f)**1.4,pts=[]
 for(let k=0;k<96;k++){const a=k*PI*2/96,r=R*(1+.08*(vnoise(k*.4,f*.05)-.5))+18*sin(k*5.3);pts.push([FEET[0]+cos(a)*r,FEET[1]+sin(a)*r*.82])}
 return{R,pts}}
function poly(g,pts){g.beginPath();pts.forEach(([x,y],k)=>k?g.lineTo(x,y):g.moveTo(x,y));g.closePath()}

// 镜头：测绘时把敌人推到画面 TGT，放大到 ZC
const TGT=[690,400],ZC=2.5
function camera(f){const u=smooth(56,81,f),z=mix(1,ZC,u**1.25)*(1+.07*smooth(T.split[0],T.split[1]+20,f))
 return[mix(fc[0],TGT[0],u),mix(fc[1],TGT[1],u),z]}
function toPlate(g,cam){g.translate(cam[0],cam[1]);g.scale(cam[2],cam[2]);g.translate(-fc[0],-fc[1])}
function drawPlate(f,cam,mode=0){
 g.drawImage(view(cam,mode),0,0)
 g.save();toPlate(g,cam)
 graticule(g,css(INK),.22*smooth(4,22,f),f*.0006)
 chartFrame(g,smooth(...T.frame,f))
 const bt=smooth(8,22,f);if(bt>0){g.save();g.strokeStyle=css(INK);g.lineWidth=2;g.setLineDash([4000*bt,1e5])
  g.strokeRect(PIC[0],PIC[1],PIC[2]-PIC[0],PIC[3]-PIC[1]);g.lineWidth=.8;g.strokeRect(PIC[0]-5,PIC[1]-5,PIC[2]-PIC[0]+10,PIC[3]-PIC[1]+10);g.restore()
  g.save();g.globalAlpha=bt;label(g,PIC[0],PIC[3]+24,'SILVA  OBSCVRA  ·  pars prima',13,css(INK),'PalaI')
  for(let k=0;k<=10;k++){g.fillStyle=css(INK);g.fillRect(1030+k*18,PIC[3]+14,k%5?1:1.5,k%5?6:10)}g.fillRect(1030,PIC[3]+20,180,1)
  label(g,1120,PIC[3]+40,'stadia  CC',10,css(INK),'PalaI','center')
  label(g,W/2,PIC[3]+44,'QVOD  REGINA  VIDIT,  IN  CAELO  SCRIBITVR',14,css(INK),'Pala','center');g.restore()}
 // 她的位置标一颗金星和标号
 const t=smooth(14,24,f);if(t>0){star4(g,FEET[0]+8,FEET[1]-206,9*t,css(GOLD));label(g,FEET[0]+22,FEET[1]-200,'REGINA',13,css(INK,t),'PalaI')}
 // 顶部图题
 const tt=smooth(16,28,f);if(tt>0){g.save();g.globalAlpha=tt;label(g,W/2,48,'TABVLA  SIDERVM  REGIAE',15,css(INK),'Pala','center')
  g.fillStyle=css(INK);g.fillRect(W/2-210*tt,56,420*tt,1);g.restore()}
 survey(f,cam[2],1-smooth(85,90,f))
 g.restore()
}
function survey(f,z,a=1){   // 测绘：瞄准环、星点、连线、星名
 const t=smooth(T.survey[0],T.survey[0]+10,f)
 if(t<=0)return
 g.save();g.globalAlpha=a
 g.lineWidth=1;tickRing(g,fc[0],fc[1],80,t,css(INK))
 stars.forEach((s,k)=>{const st=smooth(58+k*2,62+k*2,f);if(st<=0)return
  g.fillStyle=css(GOLD);g.strokeStyle=css(INK);g.lineWidth=1.5/z
  g.beginPath();g.arc(s.x,s.y,(3+s.m*1.6)*st/z,0,PI*2);g.fill();g.stroke()
  label(g,s.x+5,s.y-4,GREEK[k],13/z,css(INK,st),'PalaI')})
 LINKS.forEach(([p,q],k)=>{const lt=smooth(62+k*1.6,66+k*1.6,f);if(lt<=0)return;const A=stars[p],B=stars[q]
  g.strokeStyle=css(GOLD);g.lineWidth=2.4/z;g.beginPath();g.moveTo(A.x,A.y);g.lineTo(mix(A.x,B.x,lt),mix(A.y,B.y,lt));g.stroke()})
 const lt=smooth(70,80,f);if(lt>0){const x0=fc[0]+52,y0=fc[1]-52,x1=fc[0]+100,y1=fc[1]-92
  g.strokeStyle=css(INK);g.lineWidth=1.2/z;g.beginPath();g.moveTo(x0,y0);g.lineTo(mix(x0,x1,lt),mix(y0,y1,lt));g.lineTo(mix(x0,x1,lt)+110/z*2*lt,mix(y0,y1,lt));g.stroke()
  g.globalAlpha=a*lt;label(g,x1+2,y1-5/z*2,'SCARABAEVS',26/z,css(INK));label(g,x1+2,y1+16/z,'nova constellatio · N° CXII',13/z,css(INK),'PalaI')}
 g.restore()}

let EYE=null
function insert(f){   // 抬眼插入：斜框，暗底放射排线，人物彩色
 const tin=out3((f-T.insIn[0])/(T.insIn[1]-T.insIn[0])),tout=smooth(T.insOut[0],T.insOut[1],f)
 if(f<T.insIn[0]||tout>=1)return
 const sk=120,top=96,bot=600,shift=(1-tin)*1500-tout*1600
 const P=[[150+shift,top],[1250+shift,top],[1130+shift,bot],[30+shift,bot]]
 g.save();poly(g,P.map(([x,y])=>[x+10,y+10]));g.fillStyle=css(GOLD);g.fill()
 poly(g,P);g.fillStyle=css(INK);g.fill();g.clip()
 // 放射线，从她眼睛向右上
 const ex=640+shift*.6,ey=260,push=(f-T.insIn[0])*.0025
 g.save();g.translate(ex,ey);g.rotate(-.1+f*.002)
 for(let k=0;k<44;k++){const a=k*PI*2/44,w=.025+.03*rand(k);g.beginPath();g.moveTo(0,0);g.arc(0,0,1600,a,a+w);g.closePath()
  g.fillStyle=css(k%3?VIOLET:PAPER,k%3?.35:.12);g.fill()}
 g.restore()
 graticule(g,css(PAPER),.14,f*.003,ex,ey)
 if(glance){const s=(bot-top+40)/glance.height*(1.06+push),w=glance.width*s,h=glance.height*s
  const x=640-w/2+shift*.8+(1-tin)*80,y=top-20-(s-.7)*30
  g.drawImage(glanceInk,x-12,y+10,w,h)    // 墨色错位影
  g.drawImage(glance,x,y,w,h);EYE=[x+EYE_IMG[0]*s,y+EYE_IMG[1]*s]}
 else placeholder(g,640+shift,360,1.4,css(PAPER))
 // 眼神一闪
 const gl=smooth(32,35,f)*(1-smooth(35,42,f));if(gl>0&&EYE){star4(g,EYE[0],EYE[1],46*gl,css(PAPER),.2);star4(g,EYE[0],EYE[1],18*gl,css(GOLD),.2)}
 g.restore()
 g.save();poly(g,P);g.strokeStyle=css(PAPER);g.lineWidth=3;g.stroke();g.restore()
 // 框边小字
 g.save();g.translate(P[3][0]+18,P[3][1]-14);g.rotate(-atan2(bot-top,120));label(g,0,0,'·  REGINA  SIDERVM  ·  QVAE  ASTRA  NVMERAT  ·',12,css(PAPER),'Pala');g.restore()
}
const EYE_IMG=[884,430]   // glance.png 里右眼的位置

function cutPoint(){return TGT}
function side(x,y){const[o0,o1]=fc;return (x-o0)*NRM[0]+(y-o1)*NRM[1]}
function halfClip(g,sign,off){   // 斜线一侧的多边形
 const[o0,o1]=cutPoint(),L=3000,ox=o0+NRM[0]*off,oy=o1+NRM[1]*off
 g.beginPath();g.moveTo(ox-DIR[0]*L,oy-DIR[1]*L);g.lineTo(ox+DIR[0]*L,oy+DIR[1]*L)
 g.lineTo(ox+DIR[0]*L+NRM[0]*L*sign,oy+DIR[1]*L+NRM[1]*L*sign);g.lineTo(ox-DIR[0]*L+NRM[0]*L*sign,oy-DIR[1]*L+NRM[1]*L*sign);g.closePath()}

function constellation(g,cx,cy,s,a=1,glow=0){   // 升天后的星座（以质心为原点）
 g.save();g.globalAlpha=a
 LINKS.forEach(([p,q])=>{const A=stars[p],B=stars[q];g.strokeStyle=css(GOLD,.9);g.lineWidth=1.6
  g.beginPath();g.moveTo(cx+(A.x-fc[0])*s,cy+(A.y-fc[1])*s);g.lineTo(cx+(B.x-fc[0])*s,cy+(B.y-fc[1])*s);g.stroke()})
 stars.forEach((t,k)=>{const x=cx+(t.x-fc[0])*s,y=cy+(t.y-fc[1])*s;star4(g,x,y,(4+t.m*3.2)*(1+glow*.6),css(k===7?PAPER:GOLD),.1*k)})
 g.restore()}

function frame(f){
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over'
 const shake=SHAKE[f]||0
 if(f<T.split[0]){
  // 推镜：测绘时慢推向敌人
  const cam=camera(f)
  g.translate(shake*DIR[0],shake*DIR[1])
  if(f<T.spread[1]){
   g.drawImage(scene,0,0,W,H)
   const {R,pts}=spreadClip(f);g.save();poly(g,pts);g.clip();drawPlate(f,cam);g.restore()
   g.save();poly(g,pts);g.strokeStyle=css(GOLD);g.lineWidth=5;g.stroke();g.strokeStyle=css(PAPER);g.lineWidth=1.5;g.stroke();g.restore()
  }else drawPlate(f,cam)
  g.setTransform(1,0,0,1,0,0)
  insert(f)
  // 划线：两帧画完
  if(f>=T.slash){const t=f===T.slash?.55:1,[o0,o1]=cutPoint(),L=1700
   const a0=[o0-DIR[0]*L,o1-DIR[1]*L],a1=[mix(a0[0],o0+DIR[0]*L,t),mix(a0[1],o1+DIR[1]*L,t)]
   g.save();g.lineCap='butt';g.strokeStyle=css(GOLD);g.lineWidth=f===T.slash?14:7;g.beginPath();g.moveTo(...a0);g.lineTo(...a1);g.stroke()
   g.strokeStyle=css(PAPER);g.lineWidth=2;g.stroke();g.restore()}
  if(f>=T.invert[0]&&f<T.invert[1]){g.globalCompositeOperation='difference';g.fillStyle='#fff';g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'}
  return
 }
 // 图版沿斜线错开，缝里是深空
 const sp=out3((f-T.split[0])/(T.split[1]-T.split[0])),ap=smooth(...T.apart,f)**1.6
 const cam=camera(f)
 g.drawImage(sky,0,0)
 // 缝口金边光
 g.save();g.translate(shake*DIR[0],shake*DIR[1])
 for(const sign of[1,-1]){
  const slide=sign*(30*sp+1400*ap),open=sign*(30+150*sp+800*ap)
  g.save();halfClip(g,sign,0);g.clip()
  g.translate(DIR[0]*slide+NRM[0]*open,DIR[1]*slide+NRM[1]*open)
  g.translate(TGT[0],TGT[1]);g.rotate(sign*.05*ap);g.translate(-TGT[0],-TGT[1])
  g.globalAlpha=1-ap
  drawPlate(f,cam,1)
  // 敌人的排线剥落：沿斜线方向撕走，留点状残迹
  const peel=smooth(86,104,f)
  g.save();g.globalAlpha=(1-peel)*(1-ap);g.translate(DIR[0]*sign*peel*260,DIR[1]*sign*peel*260-peel*60);g.drawImage(view(cam,2),0,0);g.restore()
  g.save();toPlate(g,cam)
  for(let k=0;k<120*(1-peel*.2);k++){const r=rand(k*3+(sign>0?0:9)),x=FOE_BOX[0]+r*140,y=FOE_BOX[1]+rand(k*7+1)*100
   if(!foe[(y|0)*W+(x|0)]||side(x,y)*sign<0)continue
   const d=peel*(40+rand(k)*160);g.fillStyle=css(INK,1-peel);g.fillRect(x+DIR[0]*sign*d,y+DIR[1]*sign*d-d*.3,3,1.2)}
  g.restore();g.restore()
  // 切口一侧描金
  g.save();halfClip(g,sign,0);g.clip();g.translate(DIR[0]*slide+NRM[0]*open,DIR[1]*slide+NRM[1]*open)
  const[o0,o1]=cutPoint();g.strokeStyle=css(GOLD);g.lineWidth=4*(1-ap);g.beginPath();g.moveTo(o0-DIR[0]*3000,o1-DIR[1]*3000);g.lineTo(o0+DIR[0]*3000,o1+DIR[1]*3000);g.stroke();g.restore()
 }
 g.restore()
 // 星座：从敌人原位升到天位并缩小
 const r=smooth(...T.rise,f),ox=mix(TGT[0],STAR[0],r),oy=mix(TGT[1],STAR[1],r)-sin(r*PI)*60
 const flare=smooth(86,90,f)*(1-smooth(90,100,f))
 constellation(g,ox,oy,mix(cam[2],.62,r),1,flare)
 // 版画式放射光：直尺画出的长短线，从切点射出，两拍内收回
 const br=smooth(86,88,f)*(1-smooth(90,100,f))
 if(br>0){g.save();g.translate(TGT[0],TGT[1])
  for(let k=0;k<90;k++){const a=k*PI*2/90+rand(k)*.02,len=(k%3?380:900)*(.5+rand(k+4)*.6)*br,w=k%3?1:2.4
   g.strokeStyle=css(k%3?PAPER:GOLD,.9*br);g.lineWidth=w;g.beginPath();g.moveTo(cos(a)*30,sin(a)*30);g.lineTo(cos(a)*len,sin(a)*len);g.stroke()}
  star4(g,0,0,140*br,css(PAPER),ANGLE);star4(g,0,0,60*br,css(GOLD),ANGLE)
  g.restore()}
 
 // 星座落定：刻度环与星名
 const lk=smooth(112,122,f);if(lk>0){tickRing(g,STAR[0],STAR[1],70,lk,css(PAPER,.8),48)
  label(g,STAR[0]+92,STAR[1]+6,'SCARABAEVS',18,css(PAPER,lk));label(g,STAR[0]+92,STAR[1]+24,'N° CXII  ·  m 3.4',11,css(GOLD,lk),'PalaI')}
 // 定格海报
 const h=out3((f-T.hold[0])/(T.hold[1]-T.hold[0]))
 if(f>=T.hold[0]){
  const breathe=1+.004*sin(f*.07)
  // 星盘：她身后的大环
  g.save();g.globalAlpha=h;const rx=250,ry=330
  g.translate(rx,ry);g.rotate(f*.002)
  g.strokeStyle=css(GOLD,.7);g.lineWidth=1.4
  for(const r of[300,250,236]){g.beginPath();g.arc(0,0,r*h,0,PI*2);g.stroke()}
  for(let k=0;k<72;k++){const a=k*PI/36,l=k%6?6:16;g.beginPath();g.moveTo(cos(a)*300*h,sin(a)*300*h);g.lineTo(cos(a)*(300+l)*h,sin(a)*(300+l)*h);g.stroke()}
  g.setLineDash([2,6]);g.beginPath();g.arc(0,0,190*h,0,PI*2);g.stroke();g.setLineDash([])
  g.rotate(-f*.004);for(let k=0;k<12;k++){g.save();g.rotate(k*PI/6);label(g,0,-262*h,'♈♉♊♋♌♍♎♏♐♑♒♓'[k],14,css(PAPER,.55),'Song','center');g.restore()}
  g.restore()
  if(hold){const s=(H*1.02/hold.height)*breathe,w=hold.width*s,hh=hold.height*s,x=-60+(1-h)*-260,y=H-hh+8
   g.globalAlpha=h;g.drawImage(holdGold,x-14,y+8,w,hh)
   for(const [dx,dy] of[[-3,0],[3,0],[0,-3],[0,3]])g.drawImage(holdRim,x+dx,y+dy,w,hh)
   g.drawImage(hold,x,y,w,hh);g.globalAlpha=1}
  else placeholder(g,330+(1-h)*-260,520,1.3,css(PAPER,h))
  // 掌心那颗星与天上的新星座连一道虚线弧
  if(hold){const s0=H*1.02/hold.height,x=-60+(1-h)*-260,y=H-hold.height*s0+8,pxs=x+522*s0,pys=y+585*s0
   const lt=smooth(128,146,f);if(lt>0){g.save();g.strokeStyle=css(GOLD,.6);g.lineWidth=1.2;g.setLineDash([3,6])
    g.beginPath();for(let k=0;k<=40*lt;k++){const u=k/40;g.lineTo(mix(pxs,STAR[0]-40,u),mix(pys,STAR[1]+30,u)-sin(u*PI)*160)}g.stroke();g.restore()}
   const tw=.75+.25*sin(f*.21);star4(g,pxs,pys,16*h*tw,css(GOLD),f*.01);star4(g,pxs,pys,6*h,css(PAPER),f*.01)}
  // 结算图框：右下，刻线自左向右画出
  const rt=smooth(124,138,f);if(rt>0){g.save();g.globalAlpha=rt
   g.strokeStyle=css(PAPER);g.lineWidth=1;g.strokeRect(760,470,470,190);g.strokeRect(766,476,458,178)
   g.fillStyle=css(GOLD);g.fillRect(780,520,430*rt,1.5)
   label(g,780,508,'NOVA  STELLA  INSCRIPTA',18,css(PAPER));label(g,1210,508,'敕封',20,css(GOLD),'Song','right')
   label(g,780,552,'（结算文字区）',14,css(PAPER,.6),'Song');g.restore()}
  chartFrame(g,h,PAPER,.7)
 }
}

const shots=[]
for(const f of seq){frame(f);const p=tmp+'/f'+f+'.jpg';fs.writeFileSync(p,c.toBuffer('image/jpeg',95));shots.push(p)}
if(still>0)fs.copyFileSync(shots[0],dir+'/still.jpg')
else if(boards){
 const bw=426,bh=240,cols=3,b=C(bw*cols,bh*Math.ceil(shots.length/cols)),bg=b.getContext('2d')
 for(let k=0;k<shots.length;k++){const im=await loadImage(shots[k]);bg.drawImage(im,(k%cols)*bw,floor(k/cols)*bh,bw,bh)
  bg.fillStyle='#000a';bg.fillRect((k%cols)*bw,floor(k/cols)*bh,34,18);label(bg,(k%cols)*bw+4,floor(k/cols)*bh+14,String(seq[k]),13,'#fff')}
 fs.writeFileSync(dir+'/beats.jpg',b.toBuffer('image/jpeg',90))
}else{
 ff('-framerate',String(FPS),'-i',tmp+'/f%d.jpg',...enc,dir+'/atlas.mp4')
 ff('-i',dir+'/atlas.mp4','-vf','setpts=3*PTS',...enc,dir+'/slow.mp4')
 const b=C(426*3,240*6),bg=b.getContext('2d')
 for(let k=0;k<PICKS.length;k++){const im=await loadImage(tmp+'/f'+PICKS[k]+'.jpg');bg.drawImage(im,(k%3)*426,floor(k/3)*240,426,240)}
 fs.writeFileSync(dir+'/beats.jpg',b.toBuffer('image/jpeg',90))
}
for(const file of fs.readdirSync(tmp))fs.unlinkSync(tmp+'/'+file)
fs.rmdirSync(tmp)
console.log('foe px',fn,'center',fc.map(Math.round),'stars',stars.length)
