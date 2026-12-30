'use strict'
window.wanderStudy=(()=>{
 const {s}=sequence,{line,arc,star,dot,targets,dist,radial,towards:mix}=compass
 const {P,ink,red,white,ghost,fill,pin,polyline,withAlpha,sample}=studies
 const hits=[[40,52,64,76,88,100,112],[48,68,88,108]]
 const large=studies.reflector(358,[4.01,5.66,3.48,5.22])
 const order=[],bridges=[],branches=[]
 // Midpoint displacement is the conditional Gaussian law of a Brownian
 // bridge. Add a high waypoint so a return to the same enemy has a loop.
 function makeBridge(from,to,r,side){
  const same=from===to,mid=mix(from,to,.5)
  const peak=[mid[0]+side*(same?99+r()*58:18+r()*77),137+r()*95]
  const gauss=()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(TAU*r())
  const points=[from]
  function half(a,b,depth,sd){
   if(!depth){points.push(b);return}
   const m=mix(a,b,.5)
   const n=[m[0]+sd*gauss(),m[1]+sd*gauss()]
   half(a,n,depth-1,sd*Math.SQRT1_2);half(n,b,depth-1,sd*Math.SQRT1_2)
  }
  const split=side*(same?88:26)
  const left=mix(from,peak,.48),right=mix(peak,to,.49)
  left[0]-=split;right[0]+=split
  for(const p of [left,right]){
   p[0]+=(r()-.5)*46;p[1]+=(r()-.5)*76
  }
  const pins=[from,left,peak,right,to]
  for(let i=0;i<4;i++)half(pins[i],pins[i+1],4,18+r()*9)
  return points
 }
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
  const r=random(seed^0x317242ea),grain=random(seed^0x87d3bb42)
  do{
   order.length=0
   for(let i=0;i<7;i++)order.push(r()<.5?0:1)
  }while(!order.some((v,i)=>i&&v===order[i-1])||order.filter((v,i)=>i&&v!==order[i-1]).length<2)
  let prev=P
  order.forEach((v,i)=>{
   const to=targets[v]
   bridges[i]=makeBridge(prev,to,grain,i%2?-1:1)
   branches[i]=branch(hits[0][i]-8,to)
   prev=to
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
 function bridge(g,f,arr){
  g.save();g.lineJoin='round'
  arr.forEach((t,i)=>{
   const u=f-t,points=bridges[i],span=i?12:21
   if(u< -span||u>53)return
   const q=s(u,-span,0),life=1-.65*s(u,2,18)-.35*s(u,18,53),A=points[0],B=points.at(-1),M=points[32]
   withAlpha(g,life,()=>{
    withAlpha(g,(1-s(u,-2,15))*s(u,-span,2-span),()=>{
     line(g,[A,M,B],ghost,1.3,[10,5,2,5])
     pin(g,M,red,7)
     arc(g,M,18+8*(1-q),0,TAU,ghost,1.2,[8,5])
    })
    polyline(g,points,q,ink,1+life*1.4)
    for(let j=8;j<q*64;j+=8){
     const p=points[j]
     dot(g,p,3.9,ink);dot(g,p,2.2,j===32?red:white)
    }
   })
   bolt(g,points,u,span)
  })
  g.restore()
 }
 return {variants:[lorenz,bridge,large.reflect,studies.reflect],
  names:['洛伦兹吸引子','布朗桥','大椭圆反射','原版椭圆反射'],letters:['G','H','A+','A'],
  types:['随机七段','单体四段'],target:(pair,n)=>pair===0?order[n]:0,
  plan,order,hits,bridges,branches,large,orbit}
})()
