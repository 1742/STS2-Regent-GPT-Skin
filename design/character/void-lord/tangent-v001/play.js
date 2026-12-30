'use strict'
let running=false,prior=null,clock=0,shots=[],slowEnd=null
const fresh=()=>Math.floor(Math.random()*4294967296)
function play(b){
 running=b;prior=null;el('play').textContent=b?'暂停':'播放'
}
function choose(n){
 seed=n;shots=battle.plan(seed,el('target').value,el('bursts').checked)
 const m=el('marks');m.replaceChildren()
 for(const e of [...shots,...events]){
  const i=document.createElement('i')
  if(e.id)i.className='actor'
  i.style.left=100*e.start/period+'%';i.style.width=100*(e.end-e.start)/period+'%'
  m.append(i)
 }
}
function show(f){
 frame=((f%period)+period)%period
 el('now').textContent=battle.draw(frame,el('blink').checked)
 el('seek').value=frame;el('time').textContent=(frame/30).toFixed(2)+' / 24 s'
}
function jump(f){clock=(f+period)%period;show(clock);prior=null}
function tick(time){
 if(running&&!document.hidden){
  if(prior!=null)clock+=Math.min(120,time-prior)*hz*.001*(slowEnd ? .5 : Number(el('speed').value))
  if(slowEnd&&clock>=slowEnd){clock=slowEnd;slowEnd=null;play(false)}
  if(clock>=period){clock%=period;if(!el('locked').checked)choose(fresh())}
  if(Math.floor(clock)!==frame)show(Math.floor(clock))
  prior=time
 }
 requestAnimationFrame(tick)
}
async function init(){
 await Promise.all(Object.entries({E2:inputs.E2,...window.tangentInputs}).map(async ([id,url])=>{
  const im=new Image();im.src=url;await im.decode();art[id]=im
 }))
 rig.init();battle.init()
 el('play').onclick=()=>play(!running)
 el('seek').oninput=()=>{slowEnd=null;play(false);jump(+el('seek').value)}
 el('start').onclick=()=>{slowEnd=null;jump(0);play(true)}
 el('next').onclick=()=>{
  const a=shots.find(a=>a.start+compass.hit>frame)||shots[0]
  slowEnd=null;play(false);jump(a.start+compass.hit)
 }
 el('once').onclick=()=>{
  const a=shots.find(a=>a.end>frame)||shots[0]
  slowEnd=a.end+4;jump(a.start-6);play(true)
 }
 el('speed').onchange=()=>{slowEnd=null}
 for(const id of ['target','blink','bursts'])el(id).onchange=()=>{choose(seed);show(frame)}
 el('again').onclick=()=>{slowEnd=null;choose(fresh());jump(0);play(true)}
 el('sample').onclick=()=>{
  slowEnd=null;el('blink').checked=el('bursts').checked=true
  el('target').value='alt';el('speed').value='1'
  choose(19);jump(0);play(true)
 }
 document.addEventListener('visibilitychange',()=>{prior=null})
 document.onkeydown=e=>{
  if(e.target.matches('select,input')||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.key===' '){e.preventDefault();play(!running)}
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();slowEnd=null;play(false);jump(frame+(e.key==='ArrowLeft'?-1:1))}
 }
 choose(19);jump(0);play(!matchMedia('(prefers-reduced-motion: reduce)').matches)
 document.body.dataset.ready='yes';requestAnimationFrame(tick)
}
init().catch(e=>{el('now').textContent='请先重建素材';console.error(e)})
