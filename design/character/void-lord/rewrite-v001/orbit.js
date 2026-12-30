'use strict'
const unfold=(()=>{
 const {s,ink,red,ivory,gold,V,wood,paper,etch,proof,as,lord,body,split,wash,opacity,fill,note,pin,glow,sample}=rewrite.resource
 const {line,dot,arc,star,radial,towards:mix}=compass
 const stage=surface(1280,720),diff=surface(1280,720)
 let built=false
 function discord(g,t,palm){
  if(!built){
   diff.drawImage(paper.canvas,0,0)
   diff.globalCompositeOperation='difference';diff.drawImage(wood.canvas,0,0)
   diff.globalCompositeOperation='multiply';diff.drawImage(etch.canvas,0,0)
   built=true
  }
  g.drawImage(wood.canvas,0,0)
  const amount=s(t,2,56),r=random(15178),noise=random(8256+Math.floor(t/3)*71)
  const tiles=new Path2D()
  for(let y=0;y<720;){
   const h=16+Math.floor(r()*75)
   for(let x=0;x<1280;){
    const w=69+Math.floor(r()*230),d=.06+.53*r()+.24*Math.abs(x-320)/960
    const a=amount-d,e=clamp(1-Math.abs(a)/.165)
    const slide=Math.round((noise()-.5)*165*e)
    const flicker=r()
    const white=a>0||a>-.13&&flicker<.19
    if(white)g.drawImage(paper.canvas,x,y,w,h,x,y,w,h)
    if(e>0){
     g.save();g.beginPath();g.rect(x,y,w,h);g.clip()
     const f=noise()
     g.drawImage(f<.32?diff.canvas:f<.7?wood.canvas:paper.canvas,slide,0)
     if(f<.17){g.globalCompositeOperation='difference';fill(g,'#e1d7cc');g.globalCompositeOperation='source-over'}
     const c=noise()>.5?'#21f8f9':'#ff2056'
     opacity(g,e*.24,()=>fill(g,c))
     fill(g,c,x,y,w,2);fill(g,ink,x+w*.73,y+h-5,w*.27,5)
     if(w>141)note(g,[x+7,y+18],(white?'∅':'Δ')+'   '+Math.floor(x/8)+' / '+y,white?ink:ivory,14)
     for(let i=0;i<4;i++){
      const v=y+noise()*h
      fill(g,i%2?c:ivory,x+noise()*w,v,w*.39,1+noise()*2)
     }
     g.restore()
    }
    x+=w
   }
   y+=h
  }
  // Interleave two live rigs, giving the face and the extended hand priority.
  const p=s(t,13,43),slices=random(7100),d=Math.sin(PI*p)
  for(let y=247;y<514;){
   const h=4+Math.floor(slices()*17),u=.29*slices()+.71*((y-247)/267)
   if(u<p)tiles.rect(162,y,319,h)
   y+=h
  }
  if(t<14)body(g,as)
  else if(t>=43)body(g)
  else{
   opacity(g,d*.79,()=>{
    g.translate(-7*d,0);wash(g,as,'#00f8fb');g.translate(14*d,0);wash(g,lord,'#f81852')
   })
   split(g,tiles,5*d)
   for(let i=0;i<14;i++){
    const x=246+noise()*123,y=277+noise()*183
    fill(g,i%2?'#ff174b':'#17ffff',x,y,noise()*83*d,1.6)
   }
  }
  return t<14?'局部错位':t<32?'两种现实':t<48?'覆盖旧景':'重新同步'
 }
 // Unroll each of eight projected orbits onto a measured stroke of the paper.
 const courses=[
  u=>radial([162,238],104,PI*(1+u)),
  u=>radial([449,267],62,PI*(1+u)),
  u=>radial([620,259],99,PI*(1+u)),
  u=>radial([873,269],135,PI*(1+u)),
  u=>radial([873,269],206,PI*(1+u)),
  u=>[55+1185*u,393],
  u=>[873,54+460*u],
  u=>[605+(u-.5)*1556,393+Math.abs(u-.5)*410]
 ]
 function rings(g,t,palm){
  const rise=s(t,0,17),travel=s(t,9,42),center=mix(palm,V,travel)
  center[1]-=147*Math.sin(travel*PI)
  for(let i=7;i>=0;i--){
   const q=s(t,15+i*1.36,38+i*1.77),h=s(t,11,36)
   const r=15+i*.9+rise*(102+i*17)
   const turn=(1-q)*(i*.56-.94+t*.022)
   const o=mix(center,[605,335],h)
   const curve=u=>{
    const a=PI+TAU*u,x=r*Math.cos(a),y=r*(.23+.076*i)*Math.sin(a)
    return mix([o[0]+x*Math.cos(turn)-y*Math.sin(turn),o[1]+x*Math.sin(turn)+y*Math.cos(turn)],courses[i](u),q)
   }
   const ps=sample(156,curve),c=i%3?'#e3c7ff':gold
   opacity(g,s(t,0,6)*(1-s(t,45+i*.6,59)),()=>{
    line(g,ps,'#34203985',3.5)
    line(g,ps,c,1.9)
    opacity(g,s(t,17,36),()=>line(g,ps,i%4?ink:red,2))
    for(let k=0;k<=30;k++){
     const p=curve(k/30),n=curve(k/30+.001)
     const a=Math.atan2(n[1]-p[1],n[0]-p[0])+PI/2
     line(g,[p,radial(p,k%5?4:10,a)],h>.58?ink:c,1.1)
    }
    const p=curve(.08+.84*s(t,6+i,40+i))
    star(g,p,turn,10+5*(1-q),2.6,h>.68?red:gold);dot(g,p,2.3,ivory)
    if(q>.72){
     const z=courses[i](0)
     pin(g,z,red,5)
     if(i<5)for(const a of [0,1]){
      const [x,y]=courses[i](a)
      line(g,[[x,y],[x,y+(393-y)*s(q,.72,1)]],ink,1.4)
     }
    }
   })
  }
  opacity(g,s(t,0,7)*(1-s(t,40,57)),()=>{
   glow(g,center,74*(1-travel));star(g,center,.05,47-29*travel,6,travel>.8?red:ivory)
   pin(g,center,travel>.8?red:gold,9)
  })
 }
 function orbit(g,t,palm,tip){
  g.drawImage(wood.canvas,0,0)
  const q=s(t,13,52),a=s(t,8,29),o=mix(palm,V,a),r=q*968
  opacity(g,s(t,7,26)*(1-s(t,27,55)),()=>g.drawImage(etch.canvas,0,0))
  if(q){
   const sheet=g.createRadialGradient(...o,Math.max(0,r-65),...o,r+50)
   sheet.addColorStop(0,'#fff');sheet.addColorStop(1,'#fff0')
   stage.drawImage(paper.canvas,0,0)
   opacity(stage,s(t,9,31)*(1-s(t,44,59)),()=>stage.drawImage(proof.canvas,0,0))
   stage.save();stage.globalCompositeOperation='destination-in';fill(stage,sheet);stage.restore()
   g.drawImage(stage.canvas,0,0)
  }
  rings(g,t,palm)
  const d=s(t,21,40)
  if(t<22)body(g,as)
  else if(t<40){
   const path=new Path2D();path.arc(...palm,251*d,0,TAU)
   split(g,path)
   opacity(g,Math.sin(PI*d),()=>{
    arc(g,palm,251*d,0,TAU,red,1.8,[5,3])
    for(let i=0;i<13;i++)star(g,radial(palm,251*d,i*TAU/13),i,7,2,red)
   })
  }else body(g)
  opacity(g,s(t,34,44)*(1-s(t,48,60)),()=>{
   line(g,[tip,V],red,1.5,[8,4]);pin(g,V,red);note(g,[612,376],'V')
  })
  return t<14?'星环离掌':t<30?'轨道展开':t<45?'星轨化为拱券':'星核归于消失点'
 }
 function genesis(g,t,palm,tip){
  const shut=s(t,21,33),open=s(t,38,57),y=351
  fill(g,ivory)
  if(t<33){
   const local=t*1.34
   tensor.draw(stage,local,palm,tip,true)
   if(t<6)body(stage,as)
   else split(stage,tensorShape(t,palm))
   g.drawImage(stage.canvas,0,shut*y,1280,720*(1-shut))
  }
  if(t>34){
   const r=open*450
   g.save();g.beginPath();g.rect(0,y-r,1280,r*2);g.clip()
   g.drawImage(paper.canvas,0,0)
   opacity(g,1-s(t,46,59),()=>g.drawImage(proof.canvas,0,0));g.restore()
   opacity(g,s(t,39,44),()=>rings(g,33+(t-39)*1.27,palm))
  }
  if(t>17&&t<58){
   const a=s(t,17,22)*(1-s(t,45,57)),v=405*(1-shut+open)
   opacity(g,a,()=>{
    for(const d of [-1,1]){
     line(g,[[0,y+d*v],[1280,y+d*v]],ink,2.6)
     for(let j=0;j<79;j++){
      const x=j*17
      line(g,[[x,y+d*v],[x+6,y+d*(v+(j%4?7:16))]],red,1.1)
     }
    }
    erase.axes(g,y,1,red,605)
    if(t>=25&&t<33)note(g,[673,161],'χ = w₁ w₂ − EΔ',ink,24)
    if(t>=32&&t<=41)note(g,[425,299],'H¹',red,39)
   })
  }
  if(t>=33)body(g)
  return t<12?'八环解构':t<22?'张量展开':t<33?'维度归零':t<42?'残像显形':'重建拱廊'
 }
 function tensorShape(t,o){
  const path=new Path2D()
  for(const p of tensor.hull(tensor.nodes(t*1.34,o)))path.lineTo(...p)
  path.closePath();return path
 }
 return {discord,orbit,genesis}
})()
const entries=[tensor.draw,erase.zero,erase.sketch,unfold.discord,unfold.orbit,unfold.genesis]
