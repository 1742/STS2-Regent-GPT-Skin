'use strict'
let mode='grid',choice=0,position=26,playing=false,prev=0
const duration=60,first=18,span=16,peakFrame=26,noise=71
function caption(i,x,y,w,h){
 const [name,a,b]=inks[i]
 ctx.fillStyle='#15131f';ctx.fillRect(x,y,w,h)
 ctx.fillStyle=a;ctx.fillRect(x+20,y+16,9,h-32)
 ctx.fillStyle=b;ctx.fillRect(x+29,y+16,9,h-32)
 ctx.fillStyle='#f6f3ff';ctx.font='500 21px Microsoft YaHei UI, sans-serif'
 ctx.textBaseline='middle';ctx.fillText('D'+(i+1)+'    '+name,x+54,y+h/2+1)
}
function render(f){
 const grid=mode==='grid',w=grid?1600:1280,h=grid?1080:720
 if(screen.width!==w){screen.width=w;screen.height=h}
 const local=f-first,on=local>=0&&local<span,pose=f%period,early=Math.max(0,pose-2)
 const main=rig.sprite('E',pose),d=on?rig.sprite('D',early):null
 const g=ctx
 g.imageSmoothingQuality='high'
 for(let i=grid?0:choice;i<(grid?8:choice+1);i++){
  const x=(i%4)*400,y=Math.floor(i/4)*540
  g.save()
  if(grid){
   g.translate(x,y);g.beginPath();g.rect(0,0,400,488);g.clip()
   g.scale(2,2);g.translate(-220,-265)
  }else if(mode==='near'){
   g.translate(640,360);g.scale(2.55,2.55);g.translate(-320,-380)
  }
  g.drawImage(worlds[floor],0,0)
  g.translate(320,488)
  g.fillStyle='#0b071d77';g.beginPath();g.ellipse(0,0,58,7,0,0,TAU);g.fill()
  g.beginPath();g.rect(-146,-242,292,248);g.clip()
  if(on)coloredDelay(g,main,d,early,local,span,noise,i)
  else blit(g,main)
  g.restore()
  if(grid){
   caption(i,x,y+488,400,52)
   g.fillStyle='#7e749333';g.fillRect(x,y,1,540)
  }
 }
 el('seek').value=f;el('counter').textContent=String(f+1).padStart(2,'0')+' / 60'
}
function play(on){playing=on;prev=0;el('play').textContent=on?'暂停':'播放'}
function seek(f){position=(f+duration)%duration;render(Math.floor(position))}
function view(next=mode,i=choice){
 mode=next;choice=i
 for(const [group,id] of [['framing',mode],['map',floor],['picker',mode==='grid'?'-1':String(choice)]]){
  for(const b of el(group).children)b.setAttribute('aria-pressed',id===b.value)
 }
 screen.dataset.solo=String(mode!=='grid')
 el('use').href='../index.html'+(mode==='grid'?'':'?d='+(choice+1))
 el('use').textContent=mode==='grid'?'回到随机待机 ↗':'在随机待机中看 D'+(choice+1)+' ↗'
 render(Math.floor(position))
}
function tick(time){
 if(playing&&!document.hidden){
  if(prev){
   const before=Math.floor(position)
   position=(position+Math.min(time-prev,150)*.03*Number(el('speed').value))%duration
   if(Math.floor(position)!==before)render(Math.floor(position))
  }
  prev=time
 }
 requestAnimationFrame(tick)
}
async function init(){
 await Promise.all(Object.entries(inputs).map(async ([id,src])=>{
  const im=new Image();im.src=id.length===1?src:'../'+src;await im.decode();art[id]=im
 }))
 worlds.dark=backdrop(false);worlds.sand=backdrop(true)
 rig.init()
 const select=i=>view(mode==='grid'?'near':mode,i)
 inks.forEach(([name,a,b],i)=>{
  const btn=document.createElement('button');btn.value=i
  btn.innerHTML='<b style="background:'+a+'"></b><b style="background:'+b+'"></b>D'+(i+1)+' '+name
  btn.onclick=()=>select(i);el('picker').append(btn)
 })
 for(const b of el('map').children)b.onclick=()=>{floor=b.value;view()}
 for(const b of el('framing').children)b.onclick=()=>view(b.value)
 el('play').onclick=()=>play(!playing)
 el('peak').onclick=()=>{play(false);seek(peakFrame)}
 el('seek').oninput=e=>{play(false);seek(+e.target.value)}
 screen.onclick=e=>{
  if(mode!=='grid')view('grid')
  else select(Math.floor(e.offsetX*4/screen.clientWidth)+4*Math.floor(e.offsetY*2/screen.clientHeight))
 }
 document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('select'))return
  if(/^[1-8]$/.test(e.key))select(+e.key-1)
  if(e.key==='Escape')view('grid')
  if(e.code==='Space'){e.preventDefault();play(!playing)}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();play(false);seek(Math.floor(position)+(e.key==='ArrowRight'?1:-1))}
 })
 document.addEventListener('visibilitychange',()=>prev=0)
 view();requestAnimationFrame(tick)
}
init().catch(e=>{el('counter').textContent='素材未加载';console.error(e)})
