'use strict'
const el=id=>document.getElementById(id),screen=el('screen'),ctx=screen.getContext('2d',{alpha:false})
const motion=true,offset=0,total=270,cue=45,swap=13,land=41
let floor='dark',framing='full',frame=0,speed=1,running=false,previous=0,clock=0
const gold='#ffcf71',white='#fff3dc',purple='#aa76ff',rose='#ff286a',ice='#5bfff4'
const lerp=(a,b,u)=>a+(b-a)*u
const ease=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
const expOut=u=>1-(1-clamp(u))**3
const {frames}=astraEntry
function stroke(g,pts,c,w=1){poly(g,pts,c,w)}
function bg(g,c){g.fillStyle=c;g.fillRect(0,0,1280,720)}
function under(g,alpha,fn){if(alpha<=0)return;g.save();g.globalAlpha*=clamp(alpha);fn();g.restore()}
function flare(g,x,y,r,c){
 g.save();g.translate(x,y);g.rotate(-.16)
 glow(g,0,0,r*1.7,c+'77')
 blade(g,[-r*3,0,r*3,0],c,Math.max(1,r*.027))
 star(g,0,0,r,c,.46);star(g,0,0,r*.66,'#fff',1.6)
 g.restore()
}
function dial(g,x,y,r,t,c){
 g.save();g.translate(x,y);g.rotate(t*.012)
 ellipse(g,0,0,r,r,c,1.2)
 for(let i=0;i<96;i++){
  g.rotate(TAU/96)
  const big=i%12===0
  stroke(g,[r+3,0,r+(big?18:i%3?5:10),0],c,big?2:.8)
  if(big)star(g,r+22,0,5,c)
 }
 for(let i=0;i<4;i++){
  g.rotate(PI/2)
  g.beginPath();g.arc(0,0,r+10,.21,1.12);g.lineWidth=2.8;g.strokeStyle=c;g.stroke()
 }
 g.restore()
}
function field(g){
 if(framing==='near'){g.translate(640,360);g.scale(2.2,2.2);g.translate(-320,-370)}
 g.drawImage(worlds[floor],0,0,1280,720)
}
function drawAstra(g){
 const {x,y,body,rings,size}=frames[frame],s=.1365/.375
 g.drawImage(body,-688*.1365,102.5-1576*.1365,body.width*s,body.height*s)
 g.drawImage(rings,x-size/2,y-size/2,size,size)
}
function astral(g,t){
 const {x,y}=frames[frame]
 g.save();field(g);g.translate(320,anchor)
 ellipse(g,0,102.5,58,7,'#0b071d77')
 drawAstra(g)
 const p=ease(0,12,t)
 under(g,ease(0,7,t),()=>{
  glow(g,x,y,52+53*p,'#ffb33280')
  dial(g,x,y,24+34*p,t*4,gold)
  flare(g,x,y,10+48*p,white)
  const r=random(4812)
  for(let i=0;i<36;i++){
   const a=r()*TAU,l=(.07+((r()+1-t*.048)%1))*115
   blade(g,[x+Math.cos(a)*l,y+Math.sin(a)*l,x+Math.cos(a)*(l+22),y+Math.sin(a)*(l+22)],i%4?'#fff3dcad':gold,r()*1.4)
  }
 })
 g.restore()
}
// The orrery collapses into the dark disc while the two silhouettes trade strips.
function collapse(g,t,o){
 const {x,y}=frames[frame],p=ease(39,45,t)
 const u=lerp(x,o.x,p),v=lerp(y,o.y,p)
 under(g,1-p,()=>{
  glow(g,u,v,105-p*57,'#ffb33280')
  dial(g,u,v,lerp(58,o.r,p),t*4,gold)
  flare(g,u,v,58-p*43,white)
 })
}
// The intersection and the internal bisector give an incircle tangent to both live blades.
function geometry(){
 const axes=idleRig.bladeAxes().map(([x,y,X,Y])=>({x,y,X,Y,a:Math.atan2(Y-y,X-x)}))
 const [a,b]=axes,k=Math.tan(a.a),l=Math.tan(b.a)
 const ix=(b.y-a.y+k*a.x-l*b.x)/(k-l),iy=a.y+(ix-a.x)*k
 const theta=(a.a+b.a)/2,d=161
 return {axes,ix,iy,x:ix-d*Math.cos(theta),y:iy-d*Math.sin(theta),r:d*Math.sin((b.a-a.a)/2)}
}
function eclipse(g,t,o){
 const {x,y,r}=o
 g.save();g.translate(x,y)
 glow(g,0,0,r*3.9,'#803bff9e')
 const rand=random(18943)
 for(let i=0;i<156;i++){
  const a=rand()*TAU,d=r+((rand()*392+(t-32)*(i%3===0?3:1.03))%392),len=rand()*148,w=.04+rand()**4*3
  g.save();g.rotate(a)
  const c=i%9===0?'#ffd788ba':i%3===0?'#cf95ff99':'#6432bc80'
  poly(g,[d,0,d+len,-w,d+len*.76,w*.32],c)
  g.restore()
 }
 for(let i=0;i<8;i++){
  g.save();g.rotate(i*.72+t*.007*(i%2?1:-1))
  g.scale(1,.26+.067*i)
  g.beginPath();g.arc(0,0,r*2.52+.9*i,.14+i*.7,4.15+i*.7)
  g.lineWidth=i%3?.26:.9;g.strokeStyle=i%3?'#d5a2ff88':'#f9d3999e';g.stroke()
  star(g,Math.cos(.14+i*.7)*(r*2.52+.9*i),Math.sin(.14+i*.7)*(r*2.52+.9*i),2.6,white)
  g.restore()
 }
 dial(g,0,0,r*1.79,t,'#ac76ffb0')
 const v=expOut((t-32)/10)
 glow(g,0,0,r*1.53,'#ffcd6fff')
 ellipse(g,0,0,r,r,white)
 ellipse(g,(1-v)*38-1,-1,r*.988,r*.988,'#080318')
 ellipse(g,0,0,r,r,gold,.9)
 g.restore()
}
function lines(g,t,o,front){
 const {ix,iy,axes,x,y}=o
 for(let i=0;i<2;i++){
  const {a,x:s,y:u,X,Y}=axes[i],d=t-33-i*3,alpha=ease(0,3,d)*(1-ease(55,68,t))
  const c=i?white:purple,cos=Math.cos(a),sin=Math.sin(a)
  under(g,alpha,()=>{
   g.translate(ix,iy);g.rotate(a)
   const travel=expOut(d/8),l=lerp(-350,-4,travel)
   if(!front){
    blade(g,[-500,0,360,0],c,1.1)
    blade(g,[-350,0,l,0],i?gold:'#9d46ff',5*(1-ease(5,12,d))+.2)
    flare(g,l,0,18,c)
    const h=(x-ix)*cos+(y-iy)*sin
    ellipse(g,h,0,1.7,1.7,white)
    stroke(g,[h,0,h,(y-iy)*cos-(x-ix)*sin],gold,.28)
   }else{
    const p=clamp((t-45-i*4)/13)
    const z=Math.hypot(s-ix,u-iy),len=Math.hypot(X-s,Y-u)
    blade(g,[-z,0,-z+len,0],c,1.4)
    flare(g,-z+p*len,0,2+14*Math.sin(p*PI),white)
    star(g,-z,0,5,white)
   }
  })
 }
}
function splinters(g,t,o,front){
 const rand=random(front?83:287),e=expOut((t-39)/26)
 for(let i=0;i<(front?26:75);i++){
  const a=rand()*TAU,s=rand(),r=e*(front?88+72*s:34+101*s)
  const x=o.x+r*Math.cos(a),y=o.y+r*Math.sin(a)+.012*(t-47)**2
  const w=(front?3.4:1)*(.3+rand()*2.3)
  if(front&&Math.abs(x)<65&&Math.abs(y)<90)continue
  g.save();g.translate(x,y);g.rotate(a+t*.016*(i%3-1))
  poly(g,[0,0,w*2,-w*.55,w*5,.3,w*1.7,w*.43],i%6===0?gold:i%3===0?white:i%2?'#3c147c':'#9e6aff')
  poly(g,[0,0,w*2,-w*.55,w*5,.3],'#ffffff85');g.restore()
 }
}
// Stage-space effects have a soft boundary above the health strip. Reuse the
// original reveal and glint timings, skipping the eight-frame eclipse insert.
const fx=surface(408,306,R)
fx.translate(204,188)
const edge=fx.createRadialGradient(0,-31,83,0,-31,192)
edge.addColorStop(0,'white');edge.addColorStop(1,'#fff0')
const baseFade=fx.createLinearGradient(0,85,0,108)
baseFade.addColorStop(0,'white');baseFade.addColorStop(1,'#fff0')
function birth(g,t){
 const src=idleRig.cutout('G',frame),o=geometry()
 const fade=ease(39,43,t)*(1-ease(56,67,t))
 g.save();field(g);g.translate(320,anchor)
 ellipse(g,0,102.5,58,7,'#0b071d77')
 fx.clearRect(-204,-188,408,306)
 fx.save()
 eclipse(fx,t,o)
 lines(fx,t,o,false)
 splinters(fx,t,o,false)
 fx.globalCompositeOperation='destination-in'
 for(const mask of [edge,baseFade]){
  fx.fillStyle=mask;fx.fillRect(-204,-188,408,306)
 }
 fx.restore()
 under(g,fade,()=>g.drawImage(fx.canvas,-204,-188,408,306))
 const body=()=>g.drawImage(src,-110,-120,220,240)
 if(t<48){
  const p=(t-39)/9,rand=random(447),noise=random(1347+t)
  for(let y=-111;y<108;){
   const h=3+rand()*10,d=p-rand()*.7-.1
   if(d<-.12){
    g.save();g.beginPath();g.rect(-140,y,280,h+.2);g.clip()
    drawAstra(g);g.restore()
   }else{
    const jump=(noise()-.5)*68*clamp(.6-d*2)
    g.save();g.beginPath();g.rect(-140,y,280,h+.2);g.clip()
    if(d<.23){
     for(const [shift,color] of [[-8,ice],[8,rose]]){
      g.save();g.translate(jump+shift,0);g.globalAlpha=.85
      g.drawImage(solid(src,color),-110,-120,220,240);g.restore()
     }
    }
    g.translate(jump,0)
    if(d<.035)g.drawImage(solid(src,white),-110,-120,220,240)
    else body()
    g.restore()
   }
   y+=h
  }
 }else body()
 if(t>=43)lines(g,t,o,true)
 under(g,fade,()=>{g.beginPath();g.rect(-190,-180,380,280);g.clip();splinters(g,t,o,true)})
 if(t<45)collapse(g,t,o)
 if(t<45)under(g,1-ease(40,45,t),()=>{
  const rand=random(447+t)
  for(let i=0;i<16;i++){
   const x=rand()*198-99,y=rand()*195-111
   g.fillStyle=i%3?ice:rose;g.fillRect(x,y,(rand()-.5)*105,rand()*2.5)
  }
 })
 g.restore()
}
const solids={}
function solid(src,c){
 const g=solids[c]??=surface(src.width,src.height)
 if(g.stamp!==frame){
  g.globalCompositeOperation='copy';g.drawImage(src,0,0)
  g.globalCompositeOperation='source-in';bg(g,c);g.stamp=frame
 }
 return g.canvas
}
// One fixed B sample makes it easy to compare the entry with the later short glitches.
const echo={id:'B',enter:7,hold:24,exit:8,noise:237243}
function display(n){
 frame=Math.floor(n)
 const t=frame-cue,g=ctx
 let label='Astra　常态'
 g.save();g.imageSmoothingQuality='high'
 if(t<swap){
  astral(g,t)
  if(t>=0)label='聚星'
 }else if(t<land){
  const local=t-swap
  birth(g,40+local)
  label=local<8?'失同步':'双剑显形'
 }
 else{
  beginStage()
  const q=t-145
  if(q>=0&&q<39&&el('echo').checked){
   label='B　隙中眼'
   if(q<7)fracture(g,echo,q,false)
   else if(q<31)phase(g,'B',12+q-7)
   else fracture(g,echo,q-31,true)
  }else{label='G3　虚空待机';phase(g,'G',0)}
  g.restore()
 }
 g.restore()
 el('time').textContent=(frame/30).toFixed(2)+' / 9 s'
 el('seek').value=frame;el('now').textContent=label
 const buttons=[...el('shots').children]
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',frame>=+b.value&&(!buttons[i+1]||frame<+buttons[i+1].value)))
}
function play(on){running=on;previous=0;el('play').textContent=on?'暂停':'播放'}
function go(f,on=false){clock=(f+total)%total;play(on);display(clock)}
function advance(time){
 if(running&&!document.hidden){
  if(previous)clock+=(time-previous)*.03*speed
  if(clock>=total){
   if(el('loop').checked)clock%=total
   else{clock=total-1;play(false)}
  }
  if(Math.floor(clock)!==frame)display(clock)
  previous=time
 }
 requestAnimationFrame(advance)
}
async function openEntry(){
 const load=async src=>{const im=new Image();im.src=src;await im.decode();return im}
 await Promise.all([ready(),...frames.map(async p=>{
  ;[p.body,p.rings]=await Promise.all([load(p.body),load(p.rings)])
 })])
 idleRig.init()
 for(const [id,change] of [['floors',v=>floor=v],['framing',v=>framing=v]]){
  const buttons=el(id).querySelectorAll('button')
  for(const b of buttons)b.onclick=()=>{
   for(const a of buttons)a.setAttribute('aria-pressed',a===b)
   change(b.value);display(frame)
  }
 }
 for(const b of el('shots').children)b.onclick=()=>go(+b.value)
 el('play').onclick=()=>{if(frame===total-1&&!running)go(0,true);else play(!running)}
 el('start').onclick=()=>go(cue-6,true)
 el('replay').onclick=()=>go(0,true)
 el('back').onclick=()=>go(frame-1);el('next').onclick=()=>go(frame+1)
 el('echo').onchange=()=>display(frame)
 el('speed').onchange=e=>speed=+e.target.value
 el('seek').oninput=e=>go(+e.target.value)
 document.onvisibilitychange=()=>previous=0
 document.onkeydown=e=>{
  if(e.target.matches('input,select')||e.ctrlKey||e.altKey||e.metaKey)return
  const button={' ':'play',ArrowLeft:'back',ArrowRight:'next',Enter:'start'}[e.key]
  if(button){e.preventDefault();el(button).click()}
 }
 el('loading').hidden=true
 go(0,!matchMedia('(prefers-reduced-motion: reduce)').matches)
 requestAnimationFrame(advance)
}
openEntry().catch(e=>{el('loading').textContent='素材加载失败，请检查本机预览文件';console.error(e)})
