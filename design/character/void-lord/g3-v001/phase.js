'use strict'
const cache=new Map()
function basePhase(id){
 if(motion)return idleRig.render(id,(offset+frame)%720)
 const tag=floor+id
 if(!cache.has(tag)){
  const g=surface(364,262,R)
  g.translate(182,150)
  g.translate(-320,-anchor)
  paint(g,floor,id,id,1)
  cache.set(tag,g.canvas)
 }
 return cache.get(tag)
}
function phase(g,id,f){
 const src=basePhase(id)
 g.drawImage(src,-182,-150,364,262)
 g.save()
 if(id==='A'){
  // Rays follow the real blade axes. The two moving highlights meet at the lower intersection.
  g.globalCompositeOperation='screen'
  for(const [x,y,ex,ey,k] of (motion?idleRig.bladeAxes():[[-28,18.6,63.6,83.2,0],[38.5,-21.3,74.5,72,7]])){
   const p=clamp((f+k-9)/44),z=Math.sin(PI*p)
   const u=x+(ex-x)*p,v=y+(ey-y)*p
   g.globalAlpha=.9*z;glow(g,u,v,12,'#9f50ffdb');star(g,u,v,6,'#ffeaff',.75)
  }
  const r=random(439)
  for(let i=0;i<21;i++){
   const x=(i%2?1:-1)*(57+73*r()),t=(r()+f/123)%1,y=70-t*159
   g.globalAlpha=Math.sin(PI*t)*.87
   star(g,x+Math.sin(i+t*6)*6,y,r()*3.6+.9,'#ebd2ff',.75)
  }
  // A thin specular edge travels across the fractured mirror.
  const q=(f%78)/78
  g.globalAlpha=.8*Math.sin(q*PI)
  const triangle=[-125,-100,-40,-85,63,82,-108,-37]
  clip(g,triangle,()=>{const x=245*q-178;blade(g,[x,-107,x+62,82],'#c2a7ff',4)})
 }else if(id==='B'){
  g.globalCompositeOperation='screen'
  const u=66.2,v=-69.2,b=.5+.5*Math.sin(.108*f-1)
  glow(g,u,v,12+12*b,'#ff8e19a0')
  star(g,u,v,5+10*b,'#fff9d8',.32)
  blade(g,[u-44*b,v+6*b,u+55*b,v-8*b],'#ffdc78',.8)
  const r=random(79)
  for(let i=0;i<19;i++){
   const p=(f/105+r())%1,x=(i%2?1:-1)*(63+42*r())
   g.globalAlpha=.8*Math.sin(PI*p)
   g.save();g.translate(x+12*p,87-159*p);g.rotate(i+p*2.5)
   poly(g,[0,0,2,1,1,-4],'#ffe994');g.restore()
  }
 }
 g.restore()
}
function beginStage(){
 ctx.save();ctx.imageSmoothingQuality='high'
 if(framing==='near'){ctx.translate(640,360);ctx.scale(2.2,2.2);ctx.translate(-320,-370)}
 ctx.drawImage(worlds[floor],0,0,1280,720)
 ctx.translate(320,anchor)
 ctx.beginPath();ctx.rect(-181,-149,362,257);ctx.clip()
}
// Each strip switches independently. Only the handful of strips at the changeover borrow D's split image.
function fracture(g,ev,local,out){
 const frames=out?ev.exit:ev.enter
 const p=(local+1)/(frames+1),peak=Math.sin(Math.PI*p)
 const prev=basePhase(out?ev.id:'G'),next=basePhase(out?'G':ev.id),fault=basePhase('D')
 const fixed=random(ev.noise+(out?57:0)),noise=random(ev.noise+local*379+(out?1101:0))
 const strip=(src,y,h,x)=>g.drawImage(src,5*R,(150+y)*R,354*R,h*R,-177+x,y,354,h)
 g.save()
 g.drawImage(basePhase('G'),-182,-150,364,262)
 for(let y=-143;y<105;){
  const h=Math.min(105-y,3+Math.floor(fixed()*12)),switchAt=.12+fixed()*.76
  const d=p-switchAt,weight=clamp(1-Math.abs(d)/.34),dx=(noise()-.5)*peak*weight*29
  const src=Math.abs(d)<.116?fault:d>0?next:prev
  strip(src,y,h,0)
  if(weight>.12&&y>-120&&y<95){
   g.globalAlpha=.32*weight*peak
   strip(fault,y,h,dx>0?-13:13)
   g.globalAlpha=1
   g.save()
   g.beginPath();g.rect(-126,y,252,h);g.clip();strip(src,y,h,dx);g.restore()
   if(noise()<.68){
    g.fillStyle=dx<0?'#04eeed':'#ff1668';g.globalAlpha=peak*.83
    g.fillRect(dx<0?-108+noise()*54:18+noise()*42,y,16+noise()*51,.7+noise()*1.5)
    g.globalAlpha=1
   }
  }
  y+=h
 }
 g.restore()
}
