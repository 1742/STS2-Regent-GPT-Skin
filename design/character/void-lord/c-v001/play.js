'use strict'
let running=false,prior=null,clock=0,pattern=[],allBursts=[]
const fresh=()=>Math.floor(Math.random()*4294967296)
function play(b){
 running=b;prior=null;el('play').textContent=b?'暂停':'播放'
}
function marks(){
 const m=el('marks');m.replaceChildren()
 for(const e of [...(el('movement').checked?pattern:[]),...events]){
  const i=document.createElement('i')
  if(e.id)i.className='actor'
  i.style.left=100*e.start/period+'%'
  i.style.width=100*(e.end-e.start)/period+'%'
  m.append(i)
 }
}
function choose(n){
 seed=n;allBursts=schedule(n,'usual')
 events=el('actors').checked&&el('bursts').checked?allBursts:[]
 pattern=ruins.compose(seed,el('style').value,+el('pace').value,allBursts)
 marks()
}
function show(f){
 frame=(f+period)%period
 const ev=ruins.draw(frame,el('actors').checked,el('movement').checked)
 const d=at(frame)
 el('now').textContent=d?'E2 失同步 · '+inks[d.ink][0]:ev?ev.name+' · '+ruins.names[ev.type]:'暗林 · 静止'
 el('seek').value=frame;el('time').textContent=(frame/30).toFixed(2)+' / 24 s'
}
function jump(f){clock=(f+period)%period;show(clock);prior=null}
function tick(time){
 if(running&&!document.hidden){
  if(prior!=null)clock+=Math.min(120,time-prior)*hz*.001*Number(el('speed').value)
  if(clock>=period){clock%=period;if(!el('locked').checked)choose(fresh())}
  if(Math.floor(clock)!==frame)show(Math.floor(clock))
  prior=time
 }
 requestAnimationFrame(tick)
}
async function init(){
 await Promise.all(Object.entries({E2:inputs.E2,...window.cInputs}).map(async ([id,url])=>{
  const im=new Image();im.src=url;await im.decode();art[id]=im
 }))
 rig.init();ruins.init(art.ruins,art.forest)
 el('play').onclick=()=>play(!running)
 el('seek').oninput=()=>{play(false);jump(+el('seek').value)}
 el('start').onclick=()=>{jump(0);play(true)}
 el('next').onclick=()=>{
  const ev=pattern.find(e=>e.start>frame)||pattern[0]
  el('movement').checked=true;marks();play(false);jump((ev.start+ev.end)>>1)
 }
 for(const id of ['actors','bursts','movement','style','pace'])el(id).onchange=()=>{choose(seed);show(frame)}
 el('again').onclick=()=>{choose(fresh());jump(0);play(true)}
 el('sample').onclick=()=>{
  for(const id of ['actors','bursts','movement'])el(id).checked=true
  el('pace').value='1';el('style').value='mix';el('speed').value='1'
  choose(19);jump(0);play(true)
 }
 document.addEventListener('visibilitychange',()=>{prior=null})
 document.onkeydown=e=>{
  if(e.target.matches('select,input')||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.key===' '){e.preventDefault();play(!running)}
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();play(false);jump(frame+(e.key==='ArrowLeft'?-1:1))}
 }
 choose(19);jump(0);play(!matchMedia('(prefers-reduced-motion: reduce)').matches)
 document.body.dataset.ready='yes';requestAnimationFrame(tick)
}
init().catch(e=>{el('now').textContent='请先重建场景素材';console.error(e)})
