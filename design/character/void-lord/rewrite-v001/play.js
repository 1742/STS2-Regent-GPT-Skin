'use strict'
let running=false,prior=null,clock=0,id=0
const fresh=()=>Math.floor(Math.random()*4294967296)
function play(b){running=b;prior=null;el('play').textContent=b?'暂停':'播放'}
function choose(n){
 seed=n;rewrite.plan(n,el('bursts').checked);select(id)
}
function select(index){
 id=index
 const group=id
 el('route').textContent=rewrite.routes[group]
 const marks=el('marks');marks.replaceChildren()
 function mark(x,w,cls){
  const i=document.createElement('i')
  i.className=cls;i.style.left=x*100/180+'%'
  if(w)i.style.width=w*100/180+'%'
  marks.append(i)
 }
 mark(30,60,'batch')
 for(const f of rewrite.keys[id])mark(f+30,0,'')
 for(const e of events)mark(e.start,e.end-e.start,'actor')
 Array.from(el('directions').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(id===i)))
}
function show(f){
 frame=(f+180)%180
 el('now').textContent=rewrite.draw(id,frame,el('closeup').checked,el('caption').checked)
 el('time').textContent=(frame/30).toFixed(2)+' / 6 s';el('seek').value=frame
}
function jump(f){show(f);clock=frame;prior=null}
function tick(time){
 if(running&&!document.hidden){
  if(prior!==null)clock+=Math.min(120,time-prior)*.03*Number(el('speed').value)
  if(clock>=180){
   if(el('auto').checked)select((id+1)%6)
   clock%=180
  }
  if(Math.floor(clock)!==frame)show(Math.floor(clock))
  prior=time
 }
 requestAnimationFrame(tick)
}
async function init(){
 await rewrite.init()
 rewrite.names.forEach((name,i)=>{
  const b=document.createElement('button')
  b.innerHTML='<small>'+'ABCDEF'[i]+'</small>'+name
  b.onclick=()=>{select(i);jump(frame)};el('directions').append(b)
 })
 el('play').onclick=()=>play(!running)
 el('seek').oninput=()=>{play(false);jump(+el('seek').value)}
 el('next').onclick=()=>{
  const steps=[30,...rewrite.keys[id].map(v=>v+30),90,events[0]?.start+6||149]
  play(false);jump(steps.find(h=>h>frame)??steps[0])
 }
 el('slow').onclick=()=>{jump(24);play(true)}
 el('bursts').onchange=()=>{choose(seed);show(frame)}
 for(const key of ['closeup','caption'])el(key).onchange=()=>show(frame)
 el('again').onclick=()=>{el('bursts').checked=true;choose(fresh());jump(132);play(true)}
 el('sample').onclick=()=>{
  el('speed').value='1';el('auto').checked=el('caption').checked=el('bursts').checked=true;el('closeup').checked=false
  id=0;choose(19);jump(0);play(true)
 }
 document.onkeydown=e=>{
  if(e.target.matches('input,select')||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.key===' '){e.preventDefault();play(!running)}
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();play(false);jump(frame+(e.key==='ArrowLeft'?-1:1))}
 }
 document.addEventListener('visibilitychange',()=>{prior=null})
 const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
 choose(fresh());jump(quiet?55:0);play(!quiet)
 document.body.dataset.ready='yes';requestAnimationFrame(tick)
}
init().catch(e=>{el('now').textContent='请先重建素材';console.error(e)})
