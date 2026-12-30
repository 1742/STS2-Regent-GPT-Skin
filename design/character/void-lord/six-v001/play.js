'use strict'
let choice=0,running=false,prior=null,clock=0
const fresh=()=>Math.floor(Math.random()*4294967296)
function play(b){running=b;prior=null;el('play').textContent=b?'暂停':'播放'}
function choose(n){
 seed=n;six.plan(n,el('bursts').checked)
 const pair=choice>>1,marks=el('marks')
 marks.replaceChildren()
 for(const hit of six.hits[pair]){
  const node=document.createElement('i')
  node.style.left=hit*100/180+'%';marks.append(node)
 }
 const e=events[pair]
 if(e){
  const node=document.createElement('i')
  node.className='actor';node.style.left=e.start%180*100/180+'%';node.style.width=(e.end-e.start)*100/180+'%';marks.append(node)
 }
 Array.from(el('directions').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===choice)))
}
function show(f){
 frame=(f+180)%180
 el('now').textContent=six.letters[choice]+'　'+six.draw(frame,choice,el('sketch').checked)
 el('time').textContent=(frame/30).toFixed(2)+' / 6 s';el('seek').value=frame
}
function change(i){choice=i;choose(seed);show(frame)}
function jump(f){show(f);clock=frame;prior=null}
function tick(time){
 if(running&&!document.hidden){
  if(prior!==null)clock+=Math.min(120,time-prior)*.03*Number(el('speed').value)
  if(clock>=180){
   clock%=180
   if(!el('locked').checked)choice=(choice+1)%6
   choose(choice===0&&!el('locked').checked?fresh():seed)
  }
  if(Math.floor(clock)!==frame)show(Math.floor(clock))
  prior=time
 }
 requestAnimationFrame(tick)
}
async function init(){
 await Promise.all(Object.entries({E2:inputs.E2,...window.tangentInputs}).map(async ([id,url])=>{
  const im=new Image();im.src=url;await im.decode();art[id]=im
 }))
 six.init()
 for(const [i,name] of six.names.entries()){
  const b=document.createElement('button')
  b.innerHTML='<b>'+six.letters[i]+'</b>'+name+'<span>'+six.types[i>>1]+'</span>'
  b.onclick=()=>change(i);el('directions').append(b)
 }
 el('play').onclick=()=>play(!running)
 el('start').onclick=()=>{jump(0);play(true)}
 el('swap').onclick=()=>change(choice^1)
 el('seek').oninput=()=>{play(false);jump(+el('seek').value)}
 el('next').onclick=()=>{
  const hits=six.hits[choice>>1]
  play(false);jump(hits.find(t=>t>frame)??hits[0])
 }
 for(const key of ['sketch','bursts'])el(key).onchange=()=>change(choice)
 el('again').onclick=()=>{el('bursts').checked=true;choose(fresh());jump(136);play(true)}
 el('sample').onclick=()=>{
  el('speed').value='1';el('locked').checked=false;el('sketch').checked=el('bursts').checked=true
  choice=0;choose(19);jump(0);play(true)
 }
 document.onkeydown=e=>{
  if(e.target.matches('input,select')||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.key===' '){e.preventDefault();play(!running)}
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();play(false);jump(frame+(e.key==='ArrowLeft'?-1:1))}
  const n=six.letters.indexOf(e.key.toUpperCase());if(n>=0)change(n)
 }
 document.addEventListener('visibilitychange',()=>{prior=null})
 const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
 choose(fresh());jump(quiet?65:0);play(!quiet)
 document.body.dataset.ready='yes';requestAnimationFrame(tick)
}
init().catch(e=>{el('now').textContent='请先重建素材';console.error(e)})
