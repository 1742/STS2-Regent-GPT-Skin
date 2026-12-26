import fs from 'node:fs'
import {createRequire} from 'node:module'
import * as S from '../../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js'
import {renderer} from '../raster.mjs'
import assert from 'node:assert/strict'
const require=createRequire(import.meta.url)
const {createCanvas,loadImage}=require('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const path='assets/character/lord/rig/current/export/regent-study',out='build/lord-c1-compare'
fs.mkdirSync(out,{recursive:true})
const read=p=>fs.readFileSync(p,'utf8')
const loader=new S.AtlasAttachmentLoader(new S.TextureAtlas(read(path+'.atlas')))
const sk=new S.Skeleton(new S.SkeletonJson(loader).readSkeletonData(JSON.parse(read(path+'.spine-json'))))
const loop=sk.data.findAnimation('idle_loop')
assert.equal(loop.duration,24)
// Read the same idle keys and source sheets as the 0.2.80 combat build.
const bundle=fs.readFileSync('build/c1-local/c1.bin')
let off=0
function blob(){const n=bundle.readUInt32LE(off);off+=4+n;return bundle.subarray(off-n,off)}
const clips=JSON.parse(blob()),{idle,tail}=clips,shader=blob().toString()
assert.equal(idle.length,721)
assert(shader.includes('vec2(309.,310.)'))
const sections='tail hair far lining farLeg nearLeg body panel near'.split(' '),parts={}
while(off<bundle.length){
 const key=blob().toString();off+=16;const png=blob()
 if(sections.includes(key))parts[key]=await loadImage(png)
}
const {cos,sin,PI,hypot}=Math,rad=PI/180
const ls=.205/1.5,as=.4018/1.5
const add=([x,y],[u,v])=>[x+u,y+v],sub=([x,y],[u,v])=>[x-u,y-v],mul=([x,y],k)=>[x*k,y*k]
const dist=(a,b)=>hypot(...sub(a,b)),rot=(p,o,a)=>{const [x,y]=sub(p,o);return add(o,[x*cos(a*rad)-y*sin(a*rad),x*sin(a*rad)+y*cos(a*rad)])}
const names={hip:'hip',chest:'chest',neck:'neck',head:'head',ns:'near_upper',ne:'near_elbow',nw:'near_hand',fs:'far_upper',fe:'far_elbow',fw:'far_hand',nh:'near_thigh',nk:'near_leg',nf:'near_foot',fh:'far_thigh',fk:'far_leg',ff:'far_foot',palm:'orb_anchor',t0:'tail1',t1:'tail2',t2:'tail3',t3:'tail4',tip:'tail_tip'}
function lord(i){
 sk.setToSetupPose()
 if(i>=0)loop.apply(sk,-1,i/30,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn)
 sk.updateWorldTransform(S.Physics.update)
 const q={}
 for(const [key,name] of Object.entries(names)){
  const b=sk.findBone(name);q[key]=[b.worldX*ls,-b.worldY*ls]
 }
 q.orb=add(q.palm,[0,(-32.53+1.29*sin(Math.max(0,i)*PI/60))/1.5])
 return q
}
const J={hip:[309,310],chest:[318,208],neck:[307,150],head:[309,98],ns:[260,188],ne:[232,282],nw:[208,369],fs:[354,193],fe:[393,251],fw:[431,183],nh:[295,325],nk:[309,500],nf:[237,680],fh:[331,325],fk:[330,512],ff:[331,686]}
function astra(i){
 const p=i<0?Array(25).fill(0):idle[i]
 const shift=p.slice(0,2),trunk=v=>add(rot(v,J.hip,p[2]),shift)
 const q={hip:trunk(J.hip),chest:trunk(J.chest),neck:trunk(J.neck),head:trunk(rot(add(J.neck,mul(sub(J.head,J.neck),1.05)),J.neck,p[3]))}
 for(const [side,k] of [['n',6],['f',8]]){
  const [s,e,w]=['s','e','w'].map(a=>J[side+a])
  q[side+'s']=trunk(s);q[side+'e']=trunk(rot(e,s,p[k]))
  q[side+'w']=trunk(rot(rot(w,e,p[k+1]),s,p[k]))
  q[side+'h']=add(J[side+'h'],shift)
 }
 q.nk=add(J.nk,p.slice(10,12));q.fk=add(J.fk,[-6*p[17],p[1]*.42-1.5*p[17]])
 q.nf=add(J.nf,p.slice(12,14));q.ff=J.ff
 q.t0=add(tail[0],shift)
 tail.forEach(([x,y,a,l],k)=>{const r=a+p[18+k];q[k===6?'tip':'t'+(k+1)]=add(q['t'+k],[l*cos(r),l*sin(r)])})
 q.orb=add(q.fw,[30,-88+3*sin(Math.max(0,i)*PI/60)])
 for(const key in q)q[key]=add(mul(sub(q[key],[284,751]),as),[0,-5])
 return q
}
const frames=Array.from({length:721},(_,i)=>[lord(i-1),astra(i-1)])
const [L,A]=frames[0],labels={hip:'腰胯',chest:'胸',neck:'颈',head:'头',ns:'垂臂肩',ne:'垂臂肘',nw:'垂臂腕',fs:'托球肩',fe:'托球肘',fw:'托球腕',nh:'近髋',nk:'近膝',nf:'近踝',fh:'远髋',fk:'远膝',ff:'远踝',t0:'尾根',tip:'尾尖',orb:'星象仪'}
const round=n=>+n.toFixed(2)
const anim=frames.slice(1)
function ranges(k,idx){
 const v=anim.map(f=>f[idx][k])
 return [0,1].map(c=>{const t=v.map(p=>p[c]);return round(Math.max(...t)-Math.min(...t))})
}
for(const k in labels){
 const d=sub(A[k],L[k])
 console.log(labels[k],L[k].map(round),A[k].map(round),'delta',d.map(round),'align hip',round(dist(d,sub(A.hip,L.hip))),'span',ranges(k,0),ranges(k,1))
}
const segments={肩宽:['ns','fs'],腰颈:['hip','neck'],垂臂上臂:['ns','ne'],垂臂前臂:['ne','nw'],托球上臂:['fs','fe'],托球前臂:['fe','fw'],近大腿:['nh','nk'],近小腿:['nk','nf'],远大腿:['fh','fk'],远小腿:['fk','ff'],踝距:['nf','ff']}
for(const [k,[a,b]] of Object.entries(segments)) console.log(k,round(dist(L[a],L[b])),round(dist(A[a],A[b])))
for(const p of [L,A]){
 const t=Object.keys(p).filter(k=>/^t\d/.test(k)).concat('tip')
 console.log('tail',t,round(t.slice(1).reduce((n,k,i)=>n+dist(p[k],p[t[i]]),0)))
}


const R=await renderer(path,sk,createCanvas,loadImage,.5,true,[1400,1680,760,1580])
lord(-1)
fs.writeFileSync(out+'/rest.png',R.raster().toBuffer('image/png'))
lord(0)
fs.writeFileSync(out+'/idle.png',R.raster().toBuffer('image/png'))
// Render setup geometry only. Playback uses evaluated joint locations without a frozen body underneath.
const cut=fs.readFileSync(out+'/rest.png')
const portrait=createCanvas(1024,1584),pc=portrait.getContext('2d')
for(const n of sections){
 if(!['hair','body'].includes(n)){pc.drawImage(parts[n],0,24);continue}
 // Same head UV falloff as the C1 canvas shader in its neutral state.
 const surf=createCanvas(1024,1536),ctx=surf.getContext('2d');ctx.drawImage(parts[n],0,0)
 const src=ctx.getImageData(0,0,1024,1536),dst=ctx.getImageData(0,0,1024,1536)
 const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
 for(let y=-24;y<356;y++)for(let x=0;x<1024;x++){
  const w=(1-smooth(286,356,y))*(1-smooth(160,350,Math.abs(x-614)))
  const u=Math.round(x+(614-x)*w/21),v=Math.round(y+(300-y)*w/21)
  const dstIndex=((y+24)*1024+x)*4
  for(let j=0;j<4;j++)dst.data[dstIndex+j]=src.data[(v*1024+u)*4+j]||0
 }
 ctx.putImageData(dst,0,0,0,0,1024,380);pc.drawImage(surf,0,0,1024,380,0,0,1024,380)
 pc.drawImage(parts[n],0,356,1024,1180,0,380,1024,1180)
}
const art=[await loadImage(cut),portrait]
const data={frames,labels,segments,ls,as}

function chart(g,data,art,i=0,align='hip',showArt=true,focus='all'){
 const {frames,ls,as}=data,[l,a]=frames[i],W=1600,H=980,scale=i?2.9:3.15,base=i?790:819
 const color=['#66dce7','#ffb773'],ink='#eff3fd',sub='#abbad2',dim='#64748c'
 const delta=(x,y)=>[x[0]-y[0],x[1]-y[1]],mid=(x,y)=>[(x[0]+y[0])/2,(x[1]+y[1])/2]
 const center=q=>align==='origin'?[0,0]:align==='feet'?mid(q.nf,q.ff):q[align]
 const d=delta(center(l),center(a))
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 function text(s,x,y,size,c=ink,align='left',bold=0){
  g.textAlign=align;g.fillStyle=c;g.font=(bold?'bold ':'')+size+'px "Microsoft YaHei",sans-serif';g.fillText(s,x,y)
 }
 function line(arr,c,w=1,dash=[]){
  g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.setLineDash(dash);g.beginPath()
  arr.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.setLineDash([])
 }
 function dot([x,y],r,c,box=false,fill='#101826'){
  g.fillStyle=fill;g.strokeStyle=c;g.lineWidth=2.6;g.beginPath()
  if(box)g.rect(x-r,y-r,r*2,r*2);else g.arc(x,y,r,0,2*Math.PI)
  g.fill();g.stroke()
 }
 const mapName={hip:'腰胯',origin:'游戏原点',feet:'双踝中点',fs:'托球肩',fw:'托球腕',t0:'尾根'}
 rect(0,0,W,H,'#0a111e')
 text('Lord   ×   Astra C1',36,57,36,ink,'left',1);text('战斗骨架对照',400,56,27,sub)
 text(i?'待机    '+((i-1)/30).toFixed(2)+' s':'绑定姿势',1562,55,24,ink,'right',1)
 for(let j=0;j<3;j++){
  const x=26+j*520,m=x+254
  rect(x,90,508,792,j===1?'#141f32':'#111b2c')
  const k=j/2
  if(j!==1){
   dot([x+28,126],6,color[k],k===1)
   text(k?'Astra C1':'Lord',x+49,134,26,color[k],'left',1)
   text(k?'C1 控制点':'Spine 关节',x+484,133,19,sub,'right')
  }else{
   text('叠图   /   '+mapName[align]+'对齐',m,134,24,ink,'center',1)
  }
  for(let h=0;h<=200;h+=20){
   let y=base-h*scale
   line([[x+12,y],[x+496,y]],h===0?'#60718b':'#233148',1,h?[3,7]:[])
  }
  const offsets=[j===1?[d[0]*-.5,d[1]*-.5]:[0,0],j===1?[d[0]*.5,d[1]*.5]:[0,0]]
  const pos=(p,id)=>[m+(p[0]+offsets[id][0])*scale,base+(p[1]+offsets[id][1])*scale]
  if(j!==1&&i===0&&showArt){
   g.globalAlpha=.79
   const unit=k?as/2:ls*2
   const [x0,y0]=pos(k?[-284*as,-763*as-5]:[-380*unit,-790*unit],k)
   g.drawImage(art[k],x0,y0,art[k].width*unit*scale,art[k].height*unit*scale)
   g.globalAlpha=1
  }
  if(j===1)for(const name of ['fw','nk','tip','ne','ff','fs','neck']){
   const u=pos(l[name],0),v=pos(a[name],1)
   line([u,v],'#8b9ab6',1.5,[3,5])
  }
  for(const id of (j===1?[0,1]:[k])){
   const p=id?a:l,c=color[id],P=n=>pos(p[n],id)
   const chains=[
    ['core','hip chest neck head'],['core','ns chest fs'],['arm','ns ne nw'],['arm','fs fe fw'],
    ['leg','hip nh nk nf'],['leg','hip fh fk ff'],
    ['tail','hip t0'],['tail',id?'t0 t1 t2 t3 t4 t5 t6 tip':'t0 t1 t2 t3 tip'],
    ['arm','fw orb']]
   const nodes=new Set()
   for(const [group,chain] of chains){
    let keys=chain.split(' '),pts=keys.map(P)
    const bg=focus!=='all'&&focus!==group
    const thin=chain==='hip t0'||chain==='fw orb'
    if(!bg)keys.forEach(n=>nodes.add(n))
    g.globalAlpha=bg?.16:1
    line(pts,'#08111fde',thin?2.5:6.2)
    line(pts,c,thin?1.5:3.3,thin?[5,5]:[])
    g.globalAlpha=1
   }
   for(const n of nodes){
    if(n==='orb'){
     dot(P(n),10,c,false,'#142033');dot(P(n),2,c,false,c)
    }else dot(P(n),n==='hip'?7:n==='tip'||n==='t0'?5.8:4.7,c,!!id)
   }
  }
  if(j===1){
   for(const [name,px,py,s] of [['fw',441,446,'托球腕'],['nk',399,548,'近膝'],['tip',123,805,'尾尖']]){
    if(focus!=='all'&&focus!==({fw:'arm',nk:'leg',tip:'tail'})[name])continue
    const u=pos(l[name],0),v=pos(a[name],1),[xx,yy]=mid(u,v),r=Math.hypot(u[0]-v[0],u[1]-v[1])/scale
    const tx=x+px
    line([[xx,yy],name==='tip'?[tx,py-26]:[tx-57,py+4]],'#8090aa',1.2)
    rect(tx-54,py-24,108,59,'#1f2e47')
    text(s,tx,py-2,17,sub,'center');text(r.toFixed(1)+' px',tx,py+24,20,ink,'center',1)
   }
  }
  const bottom=j===1?'同倍率平移   ·   虚线连接对应点':j===0?'尾链 4 段    /    踝距 22.7 px':'尾链 7 段    /    踝距 25.2 px'
  text(bottom,m,860,19,sub,'center')
 }
 text('参考分辨率 1280 × 720     /     每格 20 px     /     双侧使用战斗原点',38,924,19,sub)
 text('圆环标记星象仪目标中心，头部标记为各自的控制点。距离按游戏像素计算，示意图已等比放大。',38,957,18,sub)
}
function snapshot(name,align){
 const c=createCanvas(1600,980)
 chart(c.getContext('2d'),data,art,0,align)
 fs.writeFileSync(out+'/'+name+'.png',c.toBuffer('image/png'))
}
snapshot('overlay','hip');snapshot('world','origin')

// Isolate arm rotation transfer. Lock each shoulder and compare the displacement
// of the wrist from its own bind pose, excluding root motion and prop correction.
const motions={attack:'攻击',skill:'施法',hurt:'受击',guard:'防御',power:'能力',command:'号令',dispatch:'遣使',sweep:'君王之剑',death:'死亡'}
const trial=[]
for(const [key,title] of Object.entries(motions)){
 const row=[title]
 for(const [side,i] of [['n',6],['f',8]]){
  const movement=(q,p)=>{
   const s=q[side+'s'],e=q[side+'e'],w=q[side+'w']
   return sub(rot(rot(w,e,p[i+1]),s,p[i]),w)
  }
  const err=clips[key].map(p=>dist(movement(L,p),movement(A,p)))
  row.push(round(Math.max(...err)))
 }
 trial.push(row)
}
console.log(trial)
function ang(q,side){
 const [s,e,w]=['s','e','w'].map(n=>q[side+n])
 const u=sub(s,e),v=sub(w,e)
 return round(Math.acos((u[0]*v[0]+u[1]*v[1])/(hypot(...u)*hypot(...v)))/rad)
}
console.log('elbow',ang(L,'f'),ang(A,'f'),ang(L,'n'),ang(A,'n'))
const csv=[['控制点','Lord X','Lord Y','C1 X','C1 Y','腰胯对齐距离 px','Lord 待机水平行程','Lord 待机垂直行程','C1 待机水平行程','C1 待机垂直行程']]
for(const k in labels)csv.push([labels[k],...L[k].map(round),...A[k].map(round),round(dist(sub(L[k],L.hip),sub(A[k],A.hip))),...ranges(k,0),...ranges(k,1)])
fs.writeFileSync(out+'/joints.csv','\ufeff'+csv.map(r=>r.join(',')).join('\r\n'))
const table=(heads,rows)=>'<table><thead><tr>'+heads.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
const page=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lord × Astra C1 · 战斗骨架对照</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#0a111e;color:#eef3fc;font:16px/1.65 "Microsoft YaHei",sans-serif}main{max-width:1320px;margin:auto;padding:16px}canvas{width:100%;display:block}
nav,section{display:flex;flex-wrap:wrap;align-items:center;gap:14px;padding:12px 16px;background:#141f32;border-radius:10px}
button,select{font:inherit;padding:6px 13px;border:1px solid #425674;background:#192a40;color:white;border-radius:7px;cursor:pointer}
button:hover,select:hover{border-color:#66dce7}button:first-child{background:#66dce7;color:#0c1c28;font-weight:bold}
input{accent-color:#66dce7}input[type=range]{flex:1;min-width:130px}section{margin-top:6px}output{font-variant-numeric:tabular-nums;min-width:108px}
article{display:grid;grid-template-columns:1fr 1fr;gap:22px;padding:0 10px}h2{font-size:21px;margin-bottom:4px}p{color:#b4c2d8;margin:6px 0 14px}
table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;text-align:right}td,th{padding:6px;border-bottom:1px solid #27364d;text-align:right}th{color:#b4c2d8}td:first-child,th:first-child{text-align:left}
div:nth-child(1) td:nth-child(2){color:#66dce7}div:nth-child(1) td:nth-child(3),.warn{color:#ffb773}footer{margin:24px 10px;color:#98aac6}
@media(max-width:800px){article{grid-template-columns:1fr}main{padding:6px}body{font-size:14px}nav,section{gap:7px;padding:9px}button,select{padding:4px 7px}}
</style>
<main>
<nav><label>对齐 <select id="align"><option value="hip">腰胯</option><option value="origin">游戏原点</option><option value="feet">双踝中点</option><option value="fs">托球肩</option><option value="fw">托球腕</option><option value="t0">尾根</option></select></label>
<label>部位 <select id="focus"><option value="all">全部</option><option value="core">躯干</option><option value="arm">双臂</option><option value="leg">双腿</option><option value="tail">尾链</option></select></label>
<label><input type="checkbox" id="art" checked>绑定底图</label>
<span id="info"></span></nav>
<canvas width="1600" height="980" id="screen"></canvas>
<section><button id="play">播放待机</button><button id="rest">绑定姿势</button><input id="time" aria-label="待机时间" type="range" min="0" max="719" value="0" step="1"><output id="timer"></output><select aria-label="播放速度" id="rate"><option value=".25">0.25 ×</option><option value=".5">0.5 ×</option><option value="1" selected>1 ×</option><option value="2">2 ×</option></select></section>
<article>
<div><h2>绑定姿势 · 控制点距离</h2><p>单位为 720p 下的像素。近侧是画面左边垂臂一侧，远侧是托球一侧。头、髋、膝为各自的动画控制点，不能用来推算人体比例。</p>
${table(['测量项','Lord','Astra C1'],[...Object.entries(segments).map(([k,[u,v]])=>[k,round(dist(L[u],L[v])),round(dist(A[u],A[v]))]),['托球肘内角',ang(L,'f')+'°',ang(A,'f')+'°']])}
<h2>24 秒待机 · 水平行程</h2>
${table(['控制点','Lord','Astra C1'],['hip','nk','fk','nf','ff','tip'].map(k=>[labels[k],ranges(k,0)[0],ranges(k,1)[0]]))}
</div>
<div><h2>直接套用 C1 肩肘角度 · 腕部位移差</h2><p>各自固定肩位，以各自的绑定腕为起点。逐帧计算同一组肩肘旋转引起的腕部位移，取两个位移向量之差的最大长度（px）。不含腰胯、混合、袖口补画与星象仪补偿。</p>
${table(['动作','垂臂侧','托球侧'],trial.map(([n,...v])=>[n,...v.map(x=>x>=8?'<strong class="warn">'+x+'</strong>':x)]))}
<h2>迁移顺序</h2><p>先保留 Lord 的关节和衣袖，用 C1 的待机时钟与混合逻辑试防御、能力。托球手按 Lord 的肘腕重新定位。号令中托球侧为 0，表示该侧没有肩肘旋转。</p>
<p>两边脚踝都固定。Lord 的膝骨原地不动，C1 的近膝会横移。保留 Lord 的靴子锚点，按其腿部网格重新分配膝部权重。</p>
</div></article>
<footer>Lord 使用 Spine 4.2 的 setup pose 与 idle_loop，Astra 使用 0.2.80 的 C1 控制数据。两侧以同一战斗原点显示，中间只平移。动态取样为 30 Hz，双侧从各自 0 秒开始。播放只显示关节，星象仪显示跟随目标，未模拟延迟。侧图底稿只用于检查绑定位置。</footer>
</main><script>
${chart.toString()}
const data=${JSON.stringify(data,(_,v)=>typeof v==='number'?+v.toFixed(5):v)},images=[],by=id=>document.getElementById(id)
let i=0,run=false,last=0,elapsed=0
function draw(){
 const p=data.frames[i],k=by('align').value
 chart(by('screen').getContext('2d'),data,images,i,k,by('art').checked&&images.length===2,by('focus').value)
 by('timer').value=i?((i-1)/30).toFixed(2)+' / 24 s':'绑定姿势'
 by('time').value=Math.max(0,i-1)
 by('info').textContent=i?'待机骨架 · 第 '+i+' 帧':'蓝色圆点为 Lord，橙色方点为 Astra'
}
function stop(){run=false;cancelAnimationFrame(last);by('play').textContent='播放待机'}
function step(t){
 if(!run)return
 elapsed+=(t-zero)*Number(by('rate').value);zero=t
 i=1+Math.floor(elapsed*.03)%720;draw();last=requestAnimationFrame(step)
}
let zero=0
by('play').onclick=()=>{if(run)return stop();run=true;by('play').textContent='暂停待机';elapsed=Math.max(0,i-1)/.03;zero=performance.now();last=requestAnimationFrame(step)}
by('time').oninput=()=>{stop();i=+by('time').value+1;draw()}
by('rest').onclick=()=>{stop();i=0;draw()}
for(const id of ['align','focus','art'])by(id).onchange=draw
draw()
Promise.all(${JSON.stringify([cut,portrait.toBuffer('image/png')].map(b=>'data:image/png;base64,'+b.toString('base64')))}.map(url=>{const img=new Image();img.src=url;return img.decode().then(()=>img)})).then(arr=>{images.push(...arr);draw()})
</script></html>`
fs.writeFileSync(out+'/index.html',page)
