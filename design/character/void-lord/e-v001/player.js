'use strict'
let clock=0,active=false,prior=null,one=null,plan=[],speed=1
function play(value){
 prior=null;active=value;el('play').textContent=active?'暂停':'播放'
}
function show(t){
 const id=display(Math.floor(t))
 el('now').textContent=id==='D'?'D'+(inkIndex(at(frame))+1)+'　'+inks[inkIndex(at(frame))][0]:idleName+'　'+labels[id]
 el('now').style.color=tones[id]
 el('seek').value=frame
 el('time').textContent=(frame/hz).toFixed(2)+' / 24 s'
 for(const [i,b] of [...el('events').children].entries())b.setAttribute('aria-current',events[i]===at(frame))
}
function jump(t){clock=((t%period)+period)%period;show(clock)}
function mark(){
 el('events').hidden=el('track').hidden=!el('markers').checked
 el('stats').textContent=one?'单次回放':events.length+' 次闪现 · '+idleName+' 占 '+(100-events.reduce((n,e)=>n+e.end-e.start,0)*100/period).toFixed(1)+'%'
 el('track').replaceChildren();el('events').replaceChildren()
 for(const e of events){
  const m=document.createElement('i'),b=document.createElement('button')
  m.style.cssText='left:'+100*e.start/period+'%;width:'+100*(e.end-e.start)/period+'%;background:'+tones[e.id]
  b.style.setProperty('--tone',tones[e.id])
  b.textContent='D'+(inkIndex(e)+1)+'　'+(e.start/hz).toFixed(2)+' s'
  b.onclick=()=>{play(false);jump(Math.floor((e.start+e.end)/2))}
  el('track').append(m);el('events').append(b)
 }
}
const fresh=()=>Math.floor(Math.random()*4294967296)
function drawSchedule(n){
 seed=n;one=null
 const density=el('density').value
 events=plan=schedule(seed,density);mark()
 history.replaceState(null,'','#'+seed+'-'+density)
}
function resumePlan(){
 if(!one)return
 one=null;events=plan;mark()
}
function cue(){
 one={id:'D',start:18,end:34,ink:Math.floor(Math.random()*inks.length),noise:71}
 events=[one];mark();jump(0);play(true)
}
function tick(time){
 if(active&&!document.hidden){
  if(prior!==null)clock+=Math.min(time-prior,160)*speed*hz/1000
  if(one&&clock>=one.end+19){clock=one.end+19;play(false)}
  if(clock>=period){
   clock%=period
   if(!el('locked').checked)drawSchedule(fresh())
  }
  if(Math.floor(clock)!==frame)show(clock)
  prior=time
 }
 requestAnimationFrame(tick)
}
function switcher(id,val,apply){
 const buttons=el(id).querySelectorAll('button')
 const set=v=>{for(const b of buttons)b.setAttribute('aria-pressed',b.value===v)}
 set(val)
 for(const b of buttons)b.onclick=()=>{apply(b.value);set(b.value);show(frame)}
}
async function init(){
 await Promise.all(Object.entries(inputs).map(async ([k,url])=>{
  const im=new Image();im.src=url;await im.decode();art[k]=im
 }))
 worlds.dark=backdrop(false);worlds.sand=backdrop(true)
 rig.init()
 inks.forEach(([name],i)=>el('ink').add(new Option('D'+(i+1)+'　'+name,i)))
 el('ink').add(new Option('每次随机','random',true,true),0)
 const picked=new URLSearchParams(location.search).get('d')
 if(picked&&/^[1-8]$/.test(picked))el('ink').value=String(+picked-1)
 el('ink').onchange=()=>{mark();show(frame)}
 switcher('floors',floor,v=>floor=v)
 switcher('framing',framing,v=>framing=v)
 const toggle=()=>{if(one&&!active&&frame>=one.end+19)resumePlan();play(!active)}
 el('play').onclick=toggle
 el('motion').onchange=e=>{motion=e.target.checked;show(frame)}
 el('markers').onchange=mark
 el('speed').onchange=e=>speed=+e.target.value
 el('seek').oninput=e=>{play(false);resumePlan();jump(+e.target.value)}
 el('new').onclick=el('density').onchange=()=>{drawSchedule(fresh());jump(0);play(true)}
 el('sample').onclick=()=>{el('density').value='usual';el('ink').value='random';drawSchedule(sampleSeed);jump(0);play(true)}
 el('replay').onclick=()=>{resumePlan();jump(0);play(true)}
 el('cues').querySelector('button').onclick=cue
 const step=n=>{play(false);jump(frame+n)}
 el('next').onclick=()=>step(1);el('back').onclick=()=>step(-1)
 document.addEventListener('visibilitychange',()=>{prior=null})
 document.onkeydown=e=>{
  if(e.target.matches('select,input')||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.key===' '){e.preventDefault();toggle()}
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
 }
 const match=location.hash.match(/^#(\d+)-(rare|usual|often|off)$/)
 if(match)el('density').value=match[2]
 drawSchedule(match?+match[1]:fresh())
 jump(0);play(!matchMedia('(prefers-reduced-motion: reduce)').matches)
 requestAnimationFrame(tick)
}
init().catch(e=>{el('now').textContent='本地素材加载失败';console.error(e)})
