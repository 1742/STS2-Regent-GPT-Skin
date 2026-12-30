'use strict'
const modes=(()=>{
 const {s}=sequence,{line,arc,dot,star,radial,dist,towards:mix}=compass
 const {P,T,U,ink,red,ghost,withAlpha,pin,sample,label}=studies
 function beat(f,hits){
  const cycle=clamp((f-hits[0])/60)*6
  const j=Math.min(5,Math.floor(cycle))
  return {j,t:s(cycle-j,.28,1),pulse:Math.max(0,...hits.map(h=>1-s(Math.abs(f-h),0,6)))}
 }
 function waves(g,f,hits){
  const {j,t,pulse}=beat(f,hits),rise=s(f,20,42),phase=(f-48)*PI/10
  // Oppositely travelling harmonic components, switching modes at their nodes.
  const A=[523,281],B=[1151,281],y=281
  const amplitude=(u,q)=>Math.sin(PI*u*(3+j+q))
  const mode=u=>amplitude(u,0)*(1-t)+amplitude(u,1)*t
  // Feed the standing wave from the wrist. Its baseline and endpoint
  // projections stay fixed while the wavelength changes.
  line(g,[P,mix(P,A,rise)],ink,1.8)
  withAlpha(g,rise,()=>{
   for(const p of [A,B])pin(g,p,ink,8)
   line(g,[A,B],ink,1.3,[12,6,2,6])
   for(const X of [T,U]){
    const x=X[0],u=(x-A[0])/628
    const antinode=[x,y-115*mode(u)*Math.cos(phase)]
    line(g,[[x,121],X],ghost,1,[7,4]);line(g,[antinode,X],red,1.65+pulse*1.25)
    pin(g,antinode,red)
    for(let i=0;i<4;i++){
     const wave=((f-17)/40+i/4)%1
     withAlpha(g,(1-wave)*.87,()=>{
      g.save();g.translate(...X);g.scale(1,.36)
      arc(g,[0,0],236*wave,0,TAU,i%2?ink:red,2+i%2)
      g.restore()
     })
    }
   }
   for(let i=-6;i<=6;i++){
    const p=i/6,phi=phase+p*.75
    const pts=sample(206,u=>[A[0]+u*628,y-115*mode(u)*Math.cos(phi)+p*7])
    line(g,pts,i===0?red:Math.abs(i)===6?ink:'#52445e75',i===0?3.75:Math.abs(i)===6?2.25:1)
   }
   for(let i=1;i<84;i++){
    const u=i/84,x=A[0]+u*628
    const a=115*mode(u)*Math.cos(phase)
    line(g,[[x,y-a],[x,y+a]],'#534b583d',1)
   }
   for(let i=0;i<2;i++){
    const ps=sample(138,u=>[A[0]+628*u,y+125*mode(u)*(i?1:-1)])
    line(g,ps,ghost,1.3,[8,5])
   }
  })
 }
 // Ideal square plate nodal patterns, projected onto the wide drafting plane.
 // A grain retains its identity across all seven modes and seeks a nearby zero.
 const pairs=[[1,2,-1],[1,3,1],[2,3,-1],[1,4,-1],[3,5,1],[2,6,-1],[4,7,1]]
 const grains=7600,clouds=[],tints=[],size=[]
 function project(x,y,m,n,sign){
  let u=x,v=y
  for(let i=0;i<9;i++){
   const a=m*PI*u,b=n*PI*v,c=n*PI*u,d=m*PI*v
   const z=Math.cos(a)*Math.cos(b)+sign*Math.cos(c)*Math.cos(d)
   if(Math.abs(z)<.0001)break
   const dx=-PI*(m*Math.sin(a)*Math.cos(b)+sign*n*Math.sin(c)*Math.cos(d))
   const dy=-PI*(n*Math.cos(a)*Math.sin(b)+sign*m*Math.cos(c)*Math.sin(d))
   const step=z/(dx*dx+dy*dy+.00001)
   u=clamp(u-Math.max(-.064,Math.min(.064,step*dx)))
   v=clamp(v-Math.max(-.064,Math.min(.064,step*dy)))
  }
  return [u,v]
 }
 function init(){
  const r=random(70517)
  for(let j=0;j<8;j++)clouds.push(new Float32Array(grains*2))
  for(let i=0;i<grains;i++){
   const x=r(),y=r(),dx=(r()-.5)*(r()<.8?6:24),dy=(r()-.5)*(r()<.8?6:24)
   tints.push(r()<.09?red:r()<.67?ink:'#453c53b0');size.push(.87+r()*1.82)
   for(let j=0;j<8;j++){
    const [u,v]=j===7?[x,y]:project(x,y,...pairs[j])
    clouds[j][2*i]=u*605+578+dx;clouds[j][2*i+1]=v*401+115+dy
   }
  }
 }
 function chladni(g,f,hits,transport=null){
  const {j,t,pulse}=beat(f,hits)
  const start=s(f,18,44),end=s(f,112,135)
  const source=clouds[j],dest=clouds[j+1],free=clouds[7],rest=Math.max(1-start,end)
  const agitation=Math.sin(t*PI)*13+rest*32
  const edges=[[578,115],[1183,115],[1183,516],[578,516]]
  line(g,[P,mix(P,[578,315],start)],ink,1.6)
  withAlpha(g,start,()=>{
   line(g,[...edges,edges[0]],ghost,1,[12,5,2,5]);edges.forEach(p=>pin(g,p,ink,5))
   for(const X of [T,U]){
    const u=1-pulse
    arc(g,X,12+58*u,0,TAU,red,2.5*pulse+.35,[18,6])
   }
   label(g,[602,106],pairs[j+(t>.5?1:0)].slice(0,2).join(' , '))
  })
  for(let i=0;i<grains;i++){
   const k=i*2
   let x=source[k]*(1-t)+dest[k]*t,y=source[k+1]*(1-t)+dest[k+1]*t
   x+=(free[k]-x)*rest+agitation*Math.sin(i*5.8+f*.31)
   y+=(free[k+1]-y)*rest+agitation*Math.cos(i*3.1+f*.37)
   if(transport)[x,y]=transport(i,x,y)
   const w=size[i]*(1-.28*rest)
   g.fillStyle=tints[i];g.fillRect(x,y,w,w)
  }
 }
 return {waves,chladni,init,pairs}
})()
