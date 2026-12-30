'use strict'
let running=false,prior=null,clock=0,shots=[],slowEnd=null,stopAt=null
const fresh=()=>Math.floor(Math.random()*4294967296)
function play(b){
 running=b;prior=null;el('play').textContent=b?'暂停':'播放'
}
function choose(n){
 seed=n;shots=sequence.plan(seed,el('target').value,el('bursts').checked)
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
 const variant=el('evolve')?.checked?window.singularity:null
 el('now').textContent=chord.draw(frame,el('sketch').checked,el('near').checked,variant)
 el('seek').value=frame;el('time').textContent=(frame/30).toFixed(2)+' / 24 s'
}
function jump(f){stopAt=null;clock=(f+period)%period;show(clock);prior=null}
function tick(time){
 if(running&&!document.hidden){
  if(prior!=null)clock+=Math.min(120,time-prior)*hz*.001*(slowEnd ? .5 : Number(el('speed').value))
  if(stopAt&&clock>=stopAt){clock=stopAt;stopAt=null;play(false)}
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
 rig.init(sequence.gesture);chord.init()
 el('play').onclick=()=>play(!running)
 el('seek').oninput=()=>{slowEnd=null;play(false);jump(+el('seek').value)}
 el('start').onclick=()=>{slowEnd=null;jump(0);play(true)}
 el('next').onclick=()=>{
  const a=shots.find(a=>a.hit>frame)||shots[0]
  slowEnd=null;play(false);jump(a.hit)
 }
 el('once').onclick=()=>{
  const a=sequence.rounds.find(a=>a.end>frame)||sequence.rounds[0]
  slowEnd=a.end;jump(a.start-6);play(true)
 }
 el('single').onclick=()=>{
  const a=sequence.rounds.find(a=>a.count===1)
  slowEnd=null;jump(a.start-6);stopAt=a.end;play(true)
 }
 el('speed').onchange=()=>{slowEnd=null}
 for(const id of ['target','sketch','bursts','near'])el(id).onchange=()=>{choose(seed);show(frame)}
 if(el('evolve'))el('evolve').onchange=()=>show(frame)
 el('again').onclick=()=>{slowEnd=null;choose(fresh());jump(0);play(true)}
 el('sample').onclick=()=>{
  if(el('evolve'))el('evolve').checked=true
  slowEnd=null;el('sketch').checked=el('bursts').checked=true
  el('target').value='alt';el('speed').value='1';el('near').checked=false
  choose(19);jump(0);play(true)
 }
 document.addEventListener('visibilitychange',()=>{prior=null})
 document.onkeydown=e=>{
  if(e.target.matches('select,input')||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.key===' '){e.preventDefault();play(!running)}
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();slowEnd=null;play(false);jump(frame+(e.key==='ArrowLeft'?-1:1))}
 }
 choose(fresh());jump(0);play(!matchMedia('(prefers-reduced-motion: reduce)').matches)
 document.body.dataset.ready='yes';requestAnimationFrame(tick)
}
init().catch(e=>{el('now').textContent='请先重建素材';console.error(e)})
