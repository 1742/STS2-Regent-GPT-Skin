'use strict'
const el=id=>document.getElementById(id)
const screenCanvas=el('arena'),ctx=screenCanvas.getContext('2d',{alpha:false})
const layer=document.createElement('canvas')
layer.width=600*4;layer.height=350*4
const half=document.createElement('canvas')
half.width=1200;half.height=700
const smooth=half.getContext('2d')
const actor=layer.getContext('2d'),scene=new Image(),portrait=new Image()
scene.src='../../../../assets/vfx/shared/arena/v001/export/arena.png'
portrait.src=window.lordInputs.g3
let frame=0,first=0,end=276,nearView=false,playing=false,clock=0,offset=0
function draw(t,near){
 const p=duel.pose(t),[x,y]=p.origin
 actor.setTransform(1,0,0,1,0,0);actor.clearRect(0,0,layer.width,layer.height)
 actor.setTransform(4,0,0,4,1040,1272)
 figure.draw(actor,p)
 ctx.save()
 if(near){ctx.scale(2,2);ctx.translate(-375,-128)}
 ctx.drawImage(scene,0,0)
 ctx.fillStyle='#09071066'
 for(const leg of p.limbs){
  ctx.beginPath();ctx.ellipse(x+leg.foot[0],y,15+leg.foot[1]*.6,2.8,0,0,Math.PI*2);ctx.fill()
 }
 ctx.fillStyle='#0b071041'
 ctx.beginPath();ctx.ellipse(x+p.H[0],y-1,59,6,0,0,Math.PI*2);ctx.fill()
 ctx.imageSmoothingQuality='high'
 smooth.clearRect(0,0,1200,700);smooth.drawImage(layer,0,0,1200,700)
 ctx.drawImage(half,x-260,y-318,600,350)
 ctx.restore()
}
function go(t){
 frame=first+((t-first)%(end-first)+end-first)%(end-first)
 draw(frame,nearView)
 el('seek').value=frame
 el('counter').textContent=String(frame).padStart(3,'0')+' f  ·  '+(frame/60).toFixed(2)+' s'
 const chapters=document.querySelectorAll('nav button')
 chapters.forEach((b,i)=>b.setAttribute('aria-pressed',frame>=Number(b.value)&&frame<Number(chapters[i+1]?.value??220)))
}
function play(state){
 playing=state;clock=performance.now();offset=frame
 el('play').textContent=playing?'暂停':'播放'
}
function view(near){
 nearView=near;first=near?54:0;end=near?220:276
 el('wide').setAttribute('aria-pressed',!near);el('closeup').setAttribute('aria-pressed',near)
 el('seek').min=first;el('seek').max=end-1
 go(playing||frame<first||frame>=end?first:frame);play(playing)
}
function stopAt(t){play(false);go(t)}
function tick(now){
 if(playing){
  const t=offset+Math.floor(Math.max(0,now-clock)*.06*Number(el('rate').value))
  if((t-first)%(end-first)!==frame-first)go(t)
 }
 requestAnimationFrame(tick)
}
const ready=Promise.all([scene.decode(),portrait.decode()]).then(()=>{
 figure.init(portrait)
 el('wide').onclick=()=>view(false);el('closeup').onclick=()=>view(true)
 el('seek').oninput=e=>stopAt(+e.target.value)
 el('prev').onclick=()=>stopAt(frame-1);el('next').onclick=()=>stopAt(frame+1)
 el('play').onclick=screenCanvas.onclick=()=>play(!playing)
 el('rate').onchange=()=>play(playing)
 for(const b of document.querySelectorAll('nav button'))b.onclick=()=>stopAt(+b.value)
 document.addEventListener('keydown',e=>{
  if(e.target.tagName==='SELECT')return
  if(e.code==='Space')play(!playing)
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight')stopAt(frame+(e.key==='ArrowLeft'?-1:1))
  else return
  e.preventDefault()
 })
 view(false);play(!matchMedia('(prefers-reduced-motion: reduce)').matches);requestAnimationFrame(tick)
})
