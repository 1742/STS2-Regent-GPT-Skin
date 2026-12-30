'use strict'
let running=false,prior=null,clock=0,stop=null
const fresh=()=>Math.floor(Math.random()*4294967296)
function play(b){running=b;prior=null;el('play').textContent=b?'暂停':'播放'}
function choose(n){
 seed=n;score.plan(n,el('bursts').checked)
 el('route').textContent='G 落点　'+wanderStudy.order.map(i=>i?'绿':'红').join(' → ')
 const marks=el('marks');marks.replaceChildren()
 function mark(x,w,cls){
  const i=document.createElement('i')
  i.className=cls;i.style.left=x*100/period+'%'
  if(w)i.style.width=w*100/period+'%'
  marks.append(i)
 }
 for(const c of score.cards)mark(c.start,c.end-c.start+6,'batch')
 for(const e of score.contacts)mark(e.hit,0,'')
 for(const e of events)mark(e.start,e.end-e.start,'actor')
}
function show(f){
 frame=(f+period)%period
 el('now').textContent=relay.draw(frame,el('sketch').checked,el('caption').checked)
 el('time').textContent=(frame/30).toFixed(2)+' / 24 s';el('seek').value=frame
 const active=score.active(frame)?.c
 Array.from(el('directions').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(score.cards[i]===active)))
}
function jump(f){stop=null;show(f);clock=frame;prior=null}
function tick(time){
 if(running&&!document.hidden){
  if(prior!==null)clock+=Math.min(120,time-prior)*.03*(stop ? .5 : Number(el('speed').value))
  if(stop&&clock>=stop){clock=stop;stop=null;play(false)}
  if(clock>=period)clock%=period
  if(Math.floor(clock)!==frame)show(Math.floor(clock))
  prior=time
 }
 requestAnimationFrame(tick)
}
async function init(){
 await Promise.all(Object.entries({E2:inputs.E2,...window.tangentInputs}).map(async ([id,url])=>{
  const im=new Image();im.src=url;await im.decode();art[id]=im
 }))
 score.init()
 for(const [i,c] of score.cards.entries()){
  const b=document.createElement('button')
  const kind={D:'全体',F:'全体',G:'随机'}[c.code]||'单体'
  b.innerHTML='<small>第'+(i<5?'一':'二')+'轮 · '+(i%5+1)+'　'+kind+c.hits.length+'段</small>'+(['C','V','X'].includes(c.code)?'':c.code+' ')+c.title
  b.onclick=()=>{jump(c.start-6);play(true)};el('directions').append(b)
 }
 el('play').onclick=()=>play(!running)
 el('seek').oninput=()=>{play(false);jump(+el('seek').value)}
 el('next').onclick=()=>{play(false);jump((score.contacts.find(c=>c.hit>frame)||score.contacts[0]).hit)}
 el('slow').onclick=()=>{
  const c=score.cards.find(c=>c.j&&c.hit+7>frame)??score.cards[1]
  jump(score.cards[score.cards.indexOf(c)-1].end-4);stop=c.hit+7;play(true)
 }
 el('bursts').onchange=()=>{choose(seed);show(frame)}
 for(const key of ['sketch','caption'])el(key).onchange=()=>show(frame)
 el('again').onclick=()=>{
  const before=wanderStudy.order.join()
  do{choose(fresh())}while(before===wanderStudy.order.join())
  jump(158);play(true)
 }
 el('sample').onclick=()=>{
  el('speed').value='1';el('caption').checked=el('sketch').checked=el('bursts').checked=true
  choose(19);jump(0);play(true)
 }
 document.onkeydown=e=>{
  if(e.target.matches('input,select')||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.key===' '){e.preventDefault();play(!running)}
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();play(false);jump(frame+(e.key==='ArrowLeft'?-1:1))}
 }
 document.addEventListener('visibilitychange',()=>{prior=null})
 const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
 choose(fresh());jump(quiet?105:0);play(!quiet)
 document.body.dataset.ready='yes';requestAnimationFrame(tick)
}
init().catch(e=>{el('now').textContent='请先重建素材';console.error(e)})
