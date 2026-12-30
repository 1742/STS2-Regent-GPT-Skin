'use strict'
const erase=(()=>{
 const {s,ink,red,ivory,gold,V,wood,paper,etch,proof,as,lord,body,split,wash,opacity,fill,note,pin,glow,sample}=rewrite.resource
 const {line,dot,arc,star,radial,towards:mix}=compass
 const skin=surface(1280,720)
 function axes(g,y,a,col,center=358){
  if(a<=0)return
  opacity(g,a,()=>{
   const x=center
   line(g,[[0,y],[1280,y]],col,2);line(g,[[x,55],[x,720]],col,1.65)
   for(let i=-45;i<103;i++){
    const u=i*12,r=i%5?3:8
    line(g,[[x+u,y-r],[x+u,y+r]],col,1.1)
    line(g,[[x-r,y+u],[x+r,y+u]],col,1.1)
   }
   pin(g,[x,y],col,9);note(g,[x+17,124],'w₂',col,25);note(g,[1167,y-18],'w₁',col,25)
  })
 }
 function band(g,t,y,h,k){
  const a=s(t,4,16)*(1-s(t,41,58))
  opacity(g,a,()=>{
   for(const d of [-1,1]){
    const v=y+h*d
    fill(g,ink,0,v-1.4,1280,2.8)
    fill(g,red,0,v+d*6,1280,1.3)
    for(let j=0;j<55;j++){
     const x=13+24*j,len=j%4?7:16
     line(g,[[x,v],[x,v+d*len]],ink,1)
    }
    for(const x of [133,358,605,872,1116])pin(g,[x,v],red,5)
   }
   if(h>32){
    for(const x of [133,605,1116]){
     line(g,[[x,y-h],[x,y+h]],'#fff8ef90',1.1,[6,4])
     line(g,[[x+4,y-h],[x+4,y+h]],'#241e2499',1.05,[6,4])
    }
    for(let j=-5;j<=5;j++)line(g,[[0,y+j*h/6],[1280,y+j*h/6]],'#b39eae73',1)
   }
   if(t>12&&t<49&&h>45){
    const z=y-h-25
    note(g,[668,Math.max(z,102)],'χ = w₁ w₂ − EΔ',h>242?ivory:ink,26)
    note(g,[506,y+h+38],'w₂ = '+k.toFixed(3),red,19)
   }
  })
 }
 function zero(g,t,palm){
  const shut=s(t,10,29),open=s(t,36,57),k=1-shut+open,y=330
  const h=330*k
  fill(g,ivory)
  skin.drawImage(wood.canvas,0,0);body(skin,as)
  if(t<29){
   // Project the entire old stage into a horizontal strip. Only the new actor
   // can stand outside the remaining image of that strip.
   if(t>=10)opacity(skin,s(t,10,17),()=>wash(skin,as,'#cc9eff'))
   g.drawImage(skin.canvas,0,y*(1-k),1280,720*k)
  }
  if(open){
   g.save();g.beginPath();g.rect(0,y-h,1280,2*h+60*s(t,50,57));g.clip();g.drawImage(paper.canvas,0,0)
   opacity(g,(1-open)*.87,()=>g.drawImage(proof.canvas,0,0));g.restore()
  }
  band(g,t,y,h,k)
  axes(g,y,s(t,2,11)*(1-s(t,42,58)),t<12?gold:red)
  const d=s(t,26,30)*(1-s(t,37,43))
  opacity(g,d,()=>{
   fill(g,ink,0,y-1,1280,2)
   note(g,[465,y-50],'w₂ → 0',ink,29)
   note(g,[619,y+71],'H¹',red,53)
   for(let j=0;j<21;j++){
    const x=616+(j-10)*13
    line(g,[[x,y-15],[x+9,y-28]],ink,1.5)
   }
  })
  if(t>=28){
   const e=s(t,28,32)
   g.save();g.beginPath();g.rect(173,y-119*e,298,295*e);g.clip()
   body(g);g.restore()
  }
  return t<12?'标定双轴':t<29?'宽度收缩':t<37?'宽度归零':t<55?'展开纸面':'双轴退去'
 }
 function sketch(g,t,palm,tip){
  const bleach=s(t,1,16),washout=s(t,11,26),rest=s(t,25,34),draw=s(t,37,59)
  fill(g,ivory)
  opacity(g,1-washout,()=>{
   g.filter='grayscale('+bleach+') brightness('+(1+bleach*4)+')'
   g.drawImage(wood.canvas,0,0)
  })
  opacity(g,bleach*(1-rest),()=>g.drawImage(etch.canvas,0,0))
  const w=s(t,16,32)
  if(t<34){
   const edge=y=>196+386*w-.29*(y-246)
   const path=new Path2D()
   path.moveTo(0,0);path.lineTo(edge(0),0);path.lineTo(edge(720),720);path.lineTo(0,720);path.closePath()
   g.save();g.filter='grayscale('+bleach+')';split(g,path);g.restore()
   // Erode the engraved lines with a ragged pencil edge.
   opacity(g,Math.sin(PI*w),()=>{
    const r=random(321)
    for(let i=0;i<75;i++){
     const y=246+r()*246,x=edge(y)
     line(g,[[x-3,y],[x+r()*48,y-6-r()*9]],i%6?'#574361aa':red,.5+r()*1.4)
    }
   })
  }
  if(t>=32&&t<=45){
   opacity(g,s(t,31,34)*(1-s(t,40,45)),()=>{
    note(g,[433,326],'H¹',red,35);line(g,[[421,335],[486,332]],ink,1.1)
   })
  }
  if(t>=34){
   const sweep=s(t,35,42),head=mix(tip,V,sweep)
   if(draw>0){
    // Rebuild the colonnade from the vanishing point. The pencil rays
    // lead the graphite fill instead of fading the entire background in.
    const r=draw*845
    g.save();g.beginPath();g.arc(...V,r,0,TAU);g.clip()
    g.drawImage(paper.canvas,0,0)
    opacity(g,1-s(t,47,59),()=>g.drawImage(proof.canvas,0,0))
    g.restore()
    opacity(g,Math.sin(PI*draw),()=>{
     for(let j=0;j<84;j++){
      const a=TAU*j/84,p=radial(V,r,a),b=radial(V,r+24+39*Math.sin(j*7),a)
      line(g,[p,b],j%13?ink:red,1);if(j%6===0)pin(g,p,ink,4)
     }
     for(const dy of [-200,-115,0,90,136]){
      if(r<=Math.abs(dy))continue
      const x=Math.sqrt(r*r-dy*dy)
      line(g,[[605-x,393+dy],[605+x,393+dy]],'#5747619a',1,[16,4])
     }
    })
   }
   opacity(g,sweep*(1-s(t,45,59)),()=>{
    line(g,[tip,head],red,1.4);pin(g,head,red);star(g,head,-.2,12,2,red)
   })
   body(g)
  }
  return t<14?'抽去色彩':t<32?'擦除轮廓':t<39?'上同调残像':t<56?'从指尖重绘':'拱廊落定'
 }
 return {zero,sketch,axes,band}
})()
