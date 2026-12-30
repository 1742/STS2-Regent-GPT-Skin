'use strict'
const el=id=>document.getElementById(id)
const screen=el('screen'),ctx=screen.getContext('2d',{alpha:false,willReadFrequently:true})
const hz=30,period=720
const idleName=window.flatLord?'E2':'E',sampleSeed=window.flatLord?19:6
const labels={E:window.flatLord?'原版平涂':'绝对黑白',D:'失同步'}
const tones={E:'#f7f5ff',D:'#55f1ed'}
const ease=t=>(t=clamp(t),t*t*(3-2*t))
let floor='dark',framing='full',motion=true,frame=0,events=[],seed
function schedule(key,density){
 if(density==='off')return []
 const r=random(key),pick=(a,b)=>a+Math.floor((b-a+1)*r())
 const [lo,hi]={rare:[154,210],usual:[90,148],often:[44,78]}[density]
 const list=[]
 let start=pick(48,86)
 while(start<period-55){
  const ink=pick(0,inks.length-1),span=pick(13,17)
  list.push({id:'D',ink,start,end:start+span,noise:pick(1,999999)})
  start+=span+pick(lo,hi)
 }
 return list
}
function at(f){return events.find(e=>f>=e.start&&f<e.end)}
// Coordinates are pixels relative to the boot pivot at 720p.
function blit(g,im,x=0,y=0){g.drawImage(im,-120+x,-235+y,240,260)}
// D: leave parts of the preceding frame behind during the two brief dropouts.
function delay(g,e,d,t,len,key,cyan='#28faff',pink='#ff128e'){
 const strength=ease(Math.min((t+1)/4,(len-t)/5)),r=random(key+t*113)
 const peak=t<4||t>=len-4
 const strips=random(key)
 for(let y=-224;y<9;){
  const h=3+Math.floor(strips()*15),bias=strips(),swap=bias<strength
  const dx=(r()-.5)*(peak?29:6)*strength*(r()<.36?1:.08)*clamp(-y/24)
  const lo=Math.round((235+y)*2.5),hi=Math.round((235+y+h)*2.5)
  const slice=(im,shift)=>g.drawImage(im,0,lo,600,hi-lo,shift-120,lo/2.5-235,240,(hi-lo)/2.5)
  if(Math.abs(dx)>2){
   g.globalAlpha=.65;slice(e,-.6*dx);g.globalAlpha=1
  }
  slice(swap?d:e,dx)
  if(r()<.19&&Math.abs(y+100)<92){
   g.fillStyle=r()>.5?pink:cyan
   g.fillRect((r()-.5)*148-25,y+1,(16+r()*69)*strength,peak?1.6:.7)
  }
  y+=h
 }
}
function inkIndex(ev){
 const selected=el('ink').value
 return selected==='random'?ev.ink:Number(selected)
}
function display(f){
 frame=((f%period)+period)%period
 const ev=at(frame),pose=motion?frame:0
 const g=ctx
 g.save();g.imageSmoothingQuality='high'
 if(framing==='near'){g.translate(640,360);g.scale(2.55,2.55);g.translate(-320,-380)}
 g.drawImage(worlds[floor],0,0,1280,720)
 g.translate(320,488)
 g.fillStyle='#0b071d77';g.beginPath();g.ellipse(0,0,58,7,0,0,TAU);g.fill()
 g.beginPath();g.rect(-146,-242,292,248);g.clip()
 const e=rig.sprite('E',pose)
 if(!ev)blit(g,e)
 else{
  const t=frame-ev.start,len=ev.end-ev.start
  const earlier=motion?Math.max(0,pose-2):pose
  if(window.flatLord)flatLord.flash(g,e,rig.sprite('D',earlier),t,len,ev.noise,inkIndex(ev))
  else coloredDelay(g,e,rig.sprite('D',earlier),earlier,t,len,ev.noise,inkIndex(ev))
 }
 g.restore()
 return ev?.id??'E'
}
