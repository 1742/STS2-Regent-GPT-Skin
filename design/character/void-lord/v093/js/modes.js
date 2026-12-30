'use strict'
const modes=(()=>{
 const {s}=sequence,{line,arc,dot,star,radial,dist,towards:mix}=compass
 const {P,T,U,ink,red,ghost,withAlpha,pin,sample,label}=studies
 function beat(f,hits){
  const cycle=clamp((f-hits[0])/60)*6
  const j=Math.min(5,Math.floor(cycle))
  return {j,t:s(cycle-j,.28,1),pulse:Math.max(0,...hits.map(h=>1-s(Math.abs(f-h),0,6)))}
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
 return {chladni,init,pairs}
})()
