'use strict'
window.wanderStudy=(()=>{
 const {s}=sequence,{line,arc,star,dot,targets,dist,radial,towards:mix}=compass
 const {P,ink,red,white,ghost,fill,pin,polyline,withAlpha,sample}=studies
 const hits=[[40,52,64,76,88,100,112],[48,68,88,108]]
 const large=studies.reflector(358,[4.01,5.66,3.48,5.22])
 const order=[],branches=[]
 // Project the x-z portrait of the Lorenz system with a little depth from y.
 function integrate(){
  const F=([x,y,z])=>[10*(y-x),x*(28-z)-y,x*y-(8/3)*z]
  const orbit=[],dt=.007
  let p=[1,1,1]
  for(let t=0;t<6800;t++){
   const step=(v,f)=>p.map((a,i)=>a+f*dt*v[i])
   const a=F(p),b=F(step(a,.5)),c=F(step(b,.5)),d=F(step(c,1))
   p=p.map((x,i)=>x+dt*(a[i]+2*b[i]+2*c[i]+d[i])/6)
   const [x,y,z]=p
   orbit.push([774+16.2*x+2.4*y,444-7.7*z+1.12*x])
  }
  return orbit
 }
 const orbit=integrate(),head=f=>4875+(f-32)*10
 function branch(f,to){
  const k=head(f),p=orbit[k],v=orbit[k+1],angle=Math.atan2(v[1]-p[1],v[0]-p[0])
  const ctrl=radial(p,Math.min(82,dist(p,to)*.36),angle)
  return sample(52,t=>mix(mix(p,ctrl,t),mix(ctrl,to,t),t))
 }
 function plan(seed){
  // Select a demonstration with a switch and a repeated hit, independent of ink RNG.
  const r=random(seed^0x317242ea)
  do{
   order.length=0
   for(let i=0;i<7;i++)order.push(r()<.5?0:1)
  }while(!order.some((v,i)=>i&&v===order[i-1])||order.filter((v,i)=>i&&v!==order[i-1]).length<2)
  order.forEach((v,i)=>{
   const to=targets[v]
   branches[i]=branch(hits[0][i]-8,to)
  })
 }
 function bolt(g,points,age,duration){
  const t=s(age,-duration,0),life=1-s(age,0,9)
  if(!t||!life)return
  withAlpha(g,life,()=>{
   const k=t*(points.length-1),i=Math.min(points.length-2,Math.floor(k))
   const tip=mix(points[i],points[i+1],k-i)
   const stroke=[...points.slice(0,i+1),tip]
   g.save();g.lineJoin='round'
   line(g,stroke,white,6.8);line(g,stroke,ink,4.5)
   line(g,stroke,red,2.6)
   const cut=Math.max(0,i-9)
   line(g,stroke.slice(cut),white,1.25)
   star(g,tip,.12,15,3.7,red);dot(g,tip,2,white)
   g.restore()
  })
 }
 function lorenz(g,f,arr){
  const k=head(f),open=s(f,18,39)
  const start=orbit[head(19)]
  line(g,[P,mix(P,start,s(f,17,25))],ink,1.65)
  // Faint long history establishes the second wing even before the moving nib gets there.
  withAlpha(g,.75*open,()=>line(g,orbit.slice(k-1680,k+1),ghost,1.1))
  const tail=Math.min(660,Math.max(0,(f-19)*10))
  for(let d=tail;d>0;d-=12){
   const w=1-d/660
   const pts=orbit.slice(k-d,k-Math.max(0,d-12)+1)
   line(g,pts,ink,.9+2.25*w*w)
  }
  if(tail>0){
   line(g,orbit.slice(k-Math.min(46,tail),k+1),red,3.3)
   star(g,orbit[k],.08,15,3.5,red);dot(g,orbit[k],2.2,white)
  }
  arr.forEach((t,i)=>{
   const u=f-t,path=branches[i]
   if(u< -8||u>33)return
   withAlpha(g,s(u,-9,-5)*(1-s(u,7,33)),()=>{
    pin(g,path[0],red,5)
    polyline(g,path,s(u,-8,0),ghost,1.6)
   })
   bolt(g,path,u,8)
  })
 }
 return {variants:[lorenz],plan,order,hits,branches,large,orbit}
})()
