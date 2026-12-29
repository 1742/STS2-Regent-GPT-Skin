'use strict'
const el=id=>document.getElementById(id)
const fps=30,count=900,screen=el('screen'),ctx=screen.getContext('2d',{alpha:false})
let floor='dark',framing='near',speed=1,active=false,clock=0,frame=0,prior=0,events=[],seed
let motion=true,offset=0
const freshSeed=()=>Math.floor(Math.random()*4294967296)
function schedule(number,density){
 const r=random(number),pick=(a,b)=>a+Math.floor(r()*(b-a+1))
 const [lo,hi]={rare:[142,362],usual:[75,254],often:[43,128]}[density]
 const list=[]
 let start=pick(54,132)
 while(start<count-56){
  const id=r()<.5?'A':'B'
  const enter=pick(6,9),hold=pick(18,27),exit=pick(6,9)
  const end=start+enter+hold+exit
  list.push({id,start,end,enter,hold,exit,noise:pick(1,2000000)})
  start=end+pick(lo,hi)
 }
 return list
}
function eventAt(f){return events.find(item=>f>=item.start&&f<item.end)}
function display(f){
 frame=(Math.floor(f)+count)%count
 const ev=eventAt(frame)
 beginStage()
 let label='G3　虚空常态',tone='G'
 if(!ev)phase(ctx,'G',0)
 else{
  const t=frame-ev.start
  tone=ev.id
  label=tone+'　'+names[tone]
  if(t<ev.enter)fracture(ctx,ev,t,false)
  else if(t<ev.enter+ev.hold){
   const u=t-ev.enter
   phase(ctx,ev.id,12+u*24/ev.hold)
  }else fracture(ctx,ev,t-ev.enter-ev.hold,true)
 }
 ctx.restore()
 el('seek').value=frame
 el('time').textContent=(frame/fps).toFixed(2)+' / 30 s'
 el('now').textContent=label
 el('now').style.color=hues[tone]
 if(!el('events').hidden)for(const [i,b] of [...el('events').children].entries())b.setAttribute('aria-current',ev===events[i])
}
function play(value){active=value;prior=0;el('play').textContent=active?'暂停':'播放'}
function jump(f,restart=false){offset=restart?0:(offset+count*Math.floor(f/count)+720*2)%720;clock=(f+count)%count;prior=0;display(clock)}
function markers(){
 const shown=el('markers').checked
 el('events').hidden=el('track').hidden=!shown
 el('stats').textContent=shown?'本段 G3 占 '+(100-events.reduce((n,e)=>n+e.end-e.start,0)*100/count).toFixed(1)+'%　·　'+events.length+' 次闪现':''
}
function drawSchedule(value){
 seed=value
 events=schedule(seed,el('density').value)
 el('events').replaceChildren();el('track').replaceChildren()
 for(const e of events){
  const m=document.createElement('i'),b=document.createElement('button')
  m.style.cssText='left:'+e.start/count*100+'%;width:'+(e.end-e.start)/count*100+'%;background:'+hues[e.id]
  el('track').append(m)
  b.textContent=e.id+'  '+(e.start/fps).toFixed(2)+'s'
  b.title=names[e.id]+' · 停留 '+(e.hold/fps).toFixed(2)+' 秒 · 切入 '+e.enter+' 帧 · 退出 '+e.exit+' 帧'
  b.style.setProperty('--tone',hues[e.id])
  b.onclick=()=>{play(false);jump(e.start+e.enter)}
  el('events').append(b)
 }
 markers()
 history.replaceState(null,'','#'+seed+'-'+el('density').value)
}
function tick(time){
 if(active&&!document.hidden){
  if(prior)clock+=(time-prior)*speed*fps/1000
  if(clock>=count){
   offset=(offset+count*Math.floor(clock/count))%720
   clock%=count
   if(!el('locked').checked)drawSchedule(freshSeed())
  }
  if(Math.floor(clock)!==frame){
   // In static comparison mode, long idle periods keep the exact same canvas. Skip expensive scene drawing at rest.
   if(!motion&&!eventAt(frame)&&!eventAt(Math.floor(clock))){
    frame=Math.floor(clock);el('seek').value=frame;el('time').textContent=(frame/fps).toFixed(2)+' / 30 s'
   }else display(clock)
  }
  prior=time
 }
 requestAnimationFrame(tick)
}
function switcher(id,val,fn){
 const buttons=el(id).querySelectorAll('button')
 const set=v=>{for(const b of buttons)b.setAttribute('aria-pressed',b.value===v)}
 set(val)
 for(const b of buttons)b.onclick=()=>{fn(b.value);set(b.value);display(frame)}
}
async function init(){
 await ready()
 idleRig.init()
 el('motion').onchange=e=>{motion=e.target.checked;display(frame)}
 for(const id of 'GABD')basePhase(id)
 switcher('floors',floor,v=>{floor=v;for(const id of 'GABD')basePhase(id)})
 switcher('framing',framing,v=>{framing=v})
 el('play').onclick=()=>play(!active)
 el('speed').onchange=e=>{speed=Number(e.target.value)}
 el('seek').oninput=e=>{play(false);jump(+e.target.value)}
 el('markers').onchange=()=>{markers();display(frame)}
 el('new').onclick=el('density').onchange=()=>{drawSchedule(freshSeed());jump(0,true)}
 el('replay').onclick=()=>{jump(0,true);play(true)}
 const step=n=>{play(false);jump(frame+n)}
 el('next').onclick=()=>step(1);el('back').onclick=()=>step(-1)
 document.addEventListener('visibilitychange',()=>{prior=0})
 document.onkeydown=e=>{
  if(e.target.matches('select,input')||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.key===' '){e.preventDefault();play(!active)}
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
 }
 const match=location.hash.match(/^#(\d+)-(rare|usual|often)$/)
 if(match)el('density').value=match[2]
 drawSchedule(match?+match[1]:freshSeed());jump(0,true)
 play(!matchMedia('(prefers-reduced-motion: reduce)').matches)
 requestAnimationFrame(tick)
}
init().catch(e=>{el('now').textContent='本地素材加载失败';console.error(e)})
