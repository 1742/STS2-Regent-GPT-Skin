'use strict'
const transitions=(()=>{
 const {s,geometry}=sequence,{line,arc,dist,star,radial,towards:mix,targets}=compass
 const {ink,red,ghost,P,T,pin,withAlpha,sample,curve,base,cells,seeds}=studies
 const {large,orbit}=wanderStudy
 const {field,construction,onPath,polygon,coils,lens}=singularity
 const scratch=surface(1280,720),plate=surface(1280,720)
 // Some inherited effects set absolute opacity. Composite each as a separate pass.
 function layer(g,opacity,fn){
  if(opacity<=0)return
  scratch.clearRect(0,0,1280,720);scratch.save();fn(scratch);scratch.restore()
  withAlpha(g,opacity,()=>g.drawImage(scratch.canvas,0,0))
 }
 function ribbon(g,points,width=2.8){
  line(g,points,ink,width)
  const j=Math.floor(points.length*.35)
  line(g,points.slice(j,j+Math.ceil(points.length*.27)),red,width+.35)
 }
 function morph(g,fn,h,t,n=160){
  ribbon(g,sample(n,u=>mix(fn(u),h(u),t)))
 }
 function circlePoint(j,u){
  const {M,R,angle}=geometry(0,j)
  return radial(M,R,PI+angle+TAU*u)
 }
 // Sample the closed hull from its leftmost point, keeping the two ends of PT.
 function boundary(geo,u){
  return u<=.5?onPath(geo.upper,2*u):onPath(geo.lower,2-2*u)
 }
 function opening(g,a,f){
  const aux={...a,target:0,gap:27,cards:[a.cards[0],{start:46,hit:59,who:0,j:1}]}
  const change=s(f,56,70)
  layer(g,1-change,x=>chord.circles(x,aux,f))
  if(f>=56&&f<=71){
   withAlpha(g,s(f,55,59)*(1-s(f,68,72)),()=>{
    morph(g,u=>circlePoint(1,u),u=>large.ellipse(PI+TAU*u),change)
    line(g,[P,T],ghost,1.4,[7,4]);pin(g,T,red)
   })
  }
  const oval=s(f,64,71)*(1-s(f,125,137))
  layer(g,oval,x=>large.reflect(x,Math.max(36,f-29),a.cards[1].hits.map(t=>t-29)))
 }
 function partition(g,a,f){
  const geo=construction(1,0)
  const spread=s(f,125,141)
  withAlpha(g,s(f,123,129)*(1-s(f,138,144)),()=>{
   morph(g,u=>large.ellipse(PI+TAU*u),u=>boundary(geo,u),spread,192)
   for(let j=0;j<4;j++){
    const q=large.mirrors[j],to=geo.outline[[1,2,5,4][j]],p=mix(q,to,spread)
    pin(g,p,red);line(g,[p,T],ghost,1.3)
   }
  })
  const dtime=f-86
  const d=s(f,134,147)*(1-s(f,171,185))
  if(d){
   plate.drawImage(battle.paper.canvas,0,0);plate.drawImage(g.canvas,0,0)
   layer(g,d,x=>studies.voronoi(x,dtime,[78],plate.canvas))
  }
  layer(g,s(f,136,142)*(1-.84*s(f,144,155))*(1-s(f,170,184)),x=>polygon(x,geo,f-151,0))
 }
 // Two target cells fold into sampled parts of the same moving Lorenz orbit.
 function chaos(g,a,f){
  const local=f-162
  const k=4875+(local-32)*10
  const fold=s(f,171,194)
  if(f>=171&&f<201){
   withAlpha(g,s(f,171,177)*(1-s(f,191,201)),()=>{
    for(let side=0;side<2;side++){
     const vs=cells[8+side],loop=[...vs,vs[0]]
     morph(g,u=>onPath(loop,u),u=>orbit[k-550+side*275+Math.floor(275*u)],fold,240)
    }
   })
  }
  const toVortex=s(f,279,294)
  layer(g,s(f,181,195)*(1-toVortex),x=>wanderStudy.variants[0](x,local,wanderStudy.hits[0]))
  if(f>=279){
   const geo=construction(a.target,0)
   const flow=field({...a,cards:[null,null,null,{hit:287}]},f,geo)
   withAlpha(g,s(f,278,282)*(1-s(f,290,297)),()=>{
    for(let side=0;side<2;side++){
     morph(g,u=>orbit[k-510+side*255+Math.floor(255*u)],u=>flow.curve(u,side),toVortex,240)
    }
   })
   layer(g,s(f,287,295),x=>coils(x,geo,flow,63))
  }
 }
 function first(g,a,f){
  if(f<141)opening(g,a,f)
  if(f>=124&&f<186)partition(g,a,f)
  if(f>=171&&f<=311)chaos(g,a,f)
 }
 // Fold the Newton graph and its abscissa into the two halves of the first circle.
 function iterate(g,a,f){
  const k=s(f,453,468)
  layer(g,s(f,381,389)*(1-k),x=>studies.newton(x,f-354,a.cards[0].hits.map(h=>h-354)))
  withAlpha(g,s(f,451,456)*(1-s(f,466,471)),()=>{
   const {M,R}=geometry(0,0)
   const start=Math.atan2(P[1]-M[1],P[0]-M[0])
   const turn=(Math.atan2(T[1]-M[1],T[0]-M[0])-start+TAU)%TAU
   for(let j=0;j<2;j++){
    morph(g,u=>(j?base:curve)(-1.12+2.2*u),u=>radial(M,R,start+u*(turn-j*TAU)),k)
   }
   for(const x of studies.iter.slice(0,4))pin(g,mix(base(x),M,k),red)
  })
  const circles={...a,target:0,gap:28,cards:[{start:424,hit:449,who:0,j:0},{...a.cards[1],start:464}]}
  layer(g,s(f,462,469)*(1-s(f,486,503)),x=>chord.circles(x,circles,f))
 }
 // Bind the grains to the actual hull and the live coils at the handoffs.
 // Use a normalized locus per grain so the animation is seekable in either direction.
 function grains(g,a,f){
  const geo=construction(1,0),birth=s(f,499,518),roll=s(f,585,604)
  const flow=field(a,f,geo)
  if(f<=524){
   const expand=s(f,486,501)
   withAlpha(g,s(f,485,490)*(1-s(f,497,503)),()=>{
    morph(g,u=>circlePoint(1,u),u=>boundary(geo,u),expand,192)
   })
   layer(g,s(f,492,500)*(1-s(f,502,522)),x=>polygon(x,geo,f-506,0))
  }
  if(f>=499&&f<612){
   const t=Math.max(48,Math.min(f-471,108))
   // Reuse the seven node patterns; lift the first from the two edges and
   // return the final pattern to the rotating strips instead of free dust.
   function transport(i,x,y){
    const u=clamp((x-575)/612),side=y>313?1:0
    const r=((i*2377)%7601)/7601-.5
    if(birth<1){
     const p=onPath(side?geo.lower:geo.upper,u)
     return mix([p[0]+r*9,p[1]+r*11],[x,y],ease(birth+r*.17*4*birth*(1-birth)))
    }
    if(roll>0){
     const p=flow.curve(u,side,r*1.15)
     return mix([x,y],p,ease(roll+r*.21*4*roll*(1-roll)))
    }
    return [x,y]
   }
   layer(g,s(f,499,505)*(1-s(f,601,612)),x=>modes.chladni(x,t,[48,58,68,78,88,98,108],transport))
  }
  if(f>=592)layer(g,s(f,592,606),x=>coils(x,geo,flow,152))
 }
 function second(g,a,f){
  if(f<504)iterate(g,a,f)
  if(f>=486&&f<=642)grains(g,a,f)
 }
 function draw(g,a,f){
  const v=f-a.last
  lens(g,targets[a.target],s(v,-14,-2)*(1-s(v,0,11)))
  if(a===score.rounds[0])first(g,a,f);else second(g,a,f)
  const tip=compass.geometry(f,0).P
  withAlpha(g,s(f,a.start,a.start+4)*(1-s(v,2,12)),()=>{
   line(g,[tip,P],red,1.4,[4,3]);pin(g,P,red);star(g,tip,.08,11,2.6,red)
  })
 }
 return {draw}
})()
