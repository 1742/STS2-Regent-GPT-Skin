'use strict'
// The lifted outline is parameterized from P to T on each side, so every
// sample has a corresponding place in both the polygon and the vortex.
window.singularity=(()=>{
 const {s,geometry}=sequence
 const {line,arc,dot,radial,towards,star,dist}=compass
 const ink='#191724',red='#c41132',grey='#584f62',paper='#fffbfa'
 const trace=surface(1280,720)
 const labels=['定点 · 引切线','共弦圆','连点 · 凸包','卷入 · 涡线','收束 · 奇点']
 const shift=([x,y],dx,dy)=>[x+dx,y+dy]
 const mix=(x,y,u)=>x+(y-x)*u
 function poly(g,p,color){
  g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length;i++)g.lineTo(...p[i])
  g.closePath();g.fillStyle=color;g.fill()
 }
 function diamond(g,p,size,col){
  poly(g,[shift(p,0,-size),shift(p,size,0),shift(p,0,size),shift(p,-size,0)],col)
 }
 function hull(points){
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
  const sorted=points.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1])
  function chain(ps){
   const out=[]
   for(const p of ps){
    while(out.length>1&&cross(out.at(-2),out.at(-1),p)<=0)out.pop()
    out.push(p)
   }
   return out.slice(0,-1)
  }
  return chain(sorted).concat(chain(sorted.reverse()))
 }
 function construction(who,u){
  const {P,T,M,R}=geometry(who,0),N=geometry(who,1).M
  // The two centres are the first candidates. Replace their outer edges
  // with the ends of two chords, leaving the centres inside. Project the
  // lower pair along radii to keep the corners clear of the health bars.
  const high=M[1]-(who?177:187),low=who?563:515
  function pair(y){
   const dx=Math.sqrt(R*R-(y-M[1])**2)
   return [[M[0]-dx,y],[M[0]+dx,y]]
  }
  const [A,B]=pair(high),[C,D]=pair(low).map(p=>towards(M,p,who?.83:.79))
  const k=s(u,-15,-10),rise=s(u,-12,-4),drop=s(u,-9,-1)
  const vertex=(p,m,t)=>towards(m,p,t)
  const middle=towards(P,T,.5)
  const m1=vertex(M,middle,k),m2=vertex(N,middle,k)
  const above=who?m1:m2,below=middle
  const points=[P,T,m1,m2,vertex(A,above,rise),vertex(B,above,rise),vertex(C,below,drop),vertex(D,below,drop)]
  const outline=hull(points)
  const pivot=outline.indexOf(T)
  return {P,T,M,N,outline,upper:outline.slice(0,pivot+1),lower:[P,...outline.slice(pivot).reverse()]}
 }
 function onPath(points,k){
  const z=k*(points.length-1),i=Math.min(points.length-2,Math.floor(z))
  return towards(points[i],points[i+1],z-i)
 }
 function polygon(g,geo,u,bend){
  const {P,T,M,N,outline,upper,lower}=geo
  g.save()
  g.globalAlpha=s(u,-15,-10)*(1-bend)
  poly(g,outline,'#4035490c')
  line(g,[...outline,P],ink,2.7)
  for(let i=0;i<outline.length;i++){
   const a=outline[i],b=outline[(i+1)%outline.length]
   line(g,[towards(a,b,-.065),towards(a,b,1.065)],ink,1)
   line(g,[a,M],grey,1.1,[7,4])
   line(g,[a,N],grey,.85)
   if(i%2===0)line(g,[a,outline[(i+2)%outline.length]],grey,.94,[13,5,2,5])
   diamond(g,a,6,ink);diamond(g,a,3,paper)
   arc(g,a,9,0,TAU,red,1.55)
  }
  for(const [i,pt] of [M,N].entries()){
   diamond(g,pt,5,red)
   g.font='italic 18px Cambria,serif';g.fillStyle=ink
   g.fillText(i?'M₂':'M₁',pt[0]+9,pt[1]+(i?-6:16))
  }
  for(const path of [upper,lower]){
   const t=s(u,-10,0)
   for(let i=1;i<path.length;i++){
    const e=clamp(t*(path.length-1)-(i-1))
    if(e>0)line(g,[path[i-1],towards(path[i-1],path[i],e)],red,3)
   }
   star(g,onPath(path,t),0,12,3,red)
  }
  g.restore()
 }
 // Twist two ruled strips around the line of flight. As the strips shorten,
 // yaw the axis toward the viewer, revealing the spiral centred on T.
 function field(a,f,geo){
  const u=f-a.cards[3].hit,v=f-a.last
  const bend=s(u,-15,-2),yaw=s(v,-18,-3),fall=s(v,-14,0)
  const {P,T}=geo
  const twist=1.12+1.32*s(u,-14,3)+1.04*yaw
  const spin=-(u+9)*.16-.003*Math.max(0,u)**2-2.1*fall
  const radius=111*(1-.21*s(u,-5,2))*(1+.47*yaw)*(1-fall)
  const length=1-s(v,-16,-1)
  function curve(t,side,offset=0){
   const path=side?geo.lower:geo.upper
   const q=onPath(path,t)
   if(!bend)return q
   const w=1-t
   const theta=spin+side*PI+TAU*twist*(.74*t+.26*t*t)+offset
   const A=towards(T,P,length*w)
   const envelope=(1-Math.exp(-t*17)*(1-yaw))*w**.72
   const r=radius*envelope
   const x=A[0]+r*(.76+.24*yaw)*Math.cos(theta)
   const y=A[1]-Math.sin(PI*t)*60*length+r*Math.sin(theta)
   return towards(q,[x,y],bend)
  }
  return {curve,bend,fall,yaw,spin,u,v}
 }
 function ribbon(g,field,side,offset,width,col){
  const path=[],left=[],right=[],N=160
  for(let i=0;i<=N;i++)path.push(field.curve(i/N,side,offset))
  for(let i=0;i<=N;i++){
   const a=path[Math.max(0,i-1)],b=path[Math.min(i+1,N)],p=path[i],t=i/N
   const r=width*(.1+Math.sin(PI*t)**.63)*(.6+.4*Math.cos(t*14+field.spin))*(1-field.fall)
   const scale=r/Math.max(.01,dist(a,b)),x=(b[1]-a[1])*scale,y=(a[0]-b[0])*scale
   left.push(shift(p,x,y));right.push(shift(p,-x,-y))
  }
  poly(g,left.concat(right.reverse()),col)
  line(g,path,col,1.1)
 }
 function coils(g,geo,field,noise){
  const {curve,bend,fall,spin}=field
  if(bend<=0||fall>=1)return
  g.save();g.globalAlpha=s(bend,0,.3)
  for(const side of [0,1]){
   ribbon(g,field,side,0,side?4.6:6.4,ink)
   ribbon(g,field,side,.23,1.8,side?ink:red)
   for(const off of [-.27,.53,.68,-.6]){
    const pts=[]
    for(let j=0;j<=128;j++)pts.push(curve(j/128,side,off))
    line(g,pts,off===.68?'#675d6db0':grey,off===.53?1.35:.95,off<0?[14,4,2,5]:[])
   }
  }
  const r=random(noise)
  for(let i=0;i<65;i++){
   const t=(r()-spin*.081+1)%1,off=r()*1.9-1
   const q=curve(t,i%2,off)
   line(g,[q,curve(Math.min(1,t+.005+r()*.022),i%2,off)],i%6?ink:red,.7+r()*2)
  }
  g.restore()
 }

 // Bend the pencilled construction locally. Read from one frozen copy to
 // prevent the innermost rings from feeding their own resampled strokes back.
 function lens(g,T,amount){
  if(amount<=0)return
  const r=184,x=T[0]-r,y=T[1]-r
  trace.clearRect(0,0,r*2,r*2)
  trace.drawImage(g.canvas,x,y,r*2,r*2,0,0,r*2,r*2)
  g.save();g.translate(...T)
  for(let i=0;i<24;i++){
   const u=i/24,inner=r*(1-(i+1)/24),outer=r*(1-u)
   g.save();g.beginPath();g.arc(0,0,outer+.5,0,TAU);g.arc(0,0,inner,TAU,0,true);g.clip()
   g.clearRect(-r,-r,2*r,2*r)
   g.rotate(-.84*amount*u*u)
   const d=r*(1-.68*u*amount)
   g.drawImage(trace.canvas,0,0,r*2,r*2,-d,-d,d*2,d*2);g.restore()
  }
  g.restore()
 }
 function draft(g,a,f,circles){
  if(a.count<5||f<a.cards[2].start){circles(g,a,f);return}
  const u=f-a.cards[2].hit
  const geo=construction(a.target,u),flow=field(a,f,geo)
  const {P,T}=geo
  lens(g,T,s(flow.v,-14,-2)*(1-s(flow.v,0,11)))
  const opacity=1-.78*s(u,-15,-4)-.22*flow.bend
  if(opacity>0){
   trace.clearRect(0,0,1280,720)
   circles(trace,{...a,cards:a.cards.slice(0,2)},f)
   g.save();g.globalAlpha=opacity;g.drawImage(trace.canvas,0,0);g.restore()
  }
  if(flow.bend<1)polygon(g,geo,u,flow.bend)
  coils(g,geo,flow,a.cards[3].noise)
  const tip=compass.geometry(f,a.target).P
  g.save();g.globalAlpha=s(u,-14,-6)*(1-s(flow.v,0,8))
  line(g,[tip,P],red,1.5,[3,2]);star(g,tip,.15,11,2.4,red)
  dot(g,P,3.5,ink);arc(g,P,8,0,TAU,red,1.8)
  if(flow.bend>0&&flow.v<0)line(g,[P,T],grey,.9,[16,5,3,5])
  g.restore()
 }
 // Draw the front half after the target sprite, before the untouched HUD.
 function core(g,T,u,noise){
  if(u<-16||u>18)return
  const pull=s(u,-16,-6),collapse=s(u,-4,0),fade=1-s(u,3,17)
  const r=random(noise)
  g.save();g.translate(...T);g.globalAlpha=pull*fade
  const spin=-.2*u-.004*(u+16)**2
  if(u<1){
   for(let i=0;i<52;i++){
    const a=r()*TAU+spin,rad=(22+r()*122)*(1-collapse)
    const p=radial([0,0],rad,a)
    const q=radial([0,0],rad*(.48+r()*.41),a+.2)
    line(g,[p,q],i%5?ink:red,.9+r()*1.8)
   }
   for(let j=0;j<3;j++){
    const pts=[]
    for(let i=0;i<=95;i++){
     const t=i/95
     pts.push(radial([0,0],(18+92*t)*(1-collapse),spin+j*TAU/3-5.3*t))
    }
    line(g,pts,j===1?red:ink,2.25)
   }
  }
  const size=(5+32*pull)*(1-.85*collapse)
  dot(g,[0,0],size+4,paper);dot(g,[0,0],size,ink)
  arc(g,[0,0],size+6,spin,spin+5.3,red,2.5)
  arc(g,[0,0],size+11,spin+PI,spin+PI+5.9,ink,1.4,[14,5,3,4])
  if(u>=0){
   const snap=1-s(u,0,7),wave=s(u,0,14)
   for(let j=0;j<24;j++){
    const a=r()*TAU,dist=(18+r()*68)*wave
    const p=radial([0,0],dist,a)
    poly(g,[p,radial(p,(12+r()*31)*fade,a),radial(p,2*fade,a+1.3)],j%4?ink:red)
   }
   g.save();g.scale(1,.36)
   arc(g,[0,0],23+142*wave,0,TAU,ink,2.3*fade+.1)
   arc(g,[0,0],31+155*wave,.9,6,red,1.2,[25,7,4,5])
   g.restore()
   star(g,[0,0],0,141*snap,15*snap,ink)
   star(g,[0,0],-.17,108*snap,14*snap,red)
   star(g,[0,0],.05,79*snap,7*snap,paper)
   const h=284*(1-s(u,2,11))
   poly(g,[[-5,0],[0,-h],[4,0],[0,66*snap]],red)
   line(g,[[0,-h],[0,49*snap]],paper,1.3)
   dot(g,[0,0],7*fade,ink)
  }
  g.restore()
 }
 function strike(g,a,c,u){
  if(u<-16||u>18)return
  const {P,T,angle}=geometry(a.target,0)
  if(c.j===4){core(g,T,u,c.noise);return}
  const punch=1-s(u,1,10),arrive=s(u,-6,0),r=random(c.noise)
  g.save();g.globalAlpha=arrive*punch
  if(c.j===2){
   const geo=construction(c.who,0)
   // The closing edges feed the two long ink points of the impact.
   for(const branch of [geo.upper,geo.lower]){
    const A=branch.at(-2),D=towards(A,T,1+(u<0?0:.32*punch))
    poly(g,[A,shift(T,-6,-7*punch),D,shift(T,6,7*punch)],ink)
    line(g,[A,D],red,2)
   }
  }else{
   const lead=towards(P,T,u<0?arrive:1.18)
   poly(g,[P,shift(T,0,-6),lead,shift(T,0,6)],ink)
   line(g,[P,lead],red,3)
  }
  if(u>=0){
   for(let i=0;i<17;i++){
    const b=r()*TAU,p=radial(T,8+(14+r()*46)*s(u,-1,9),b)
    poly(g,[p,radial(p,(9+r()*33)*punch,b),radial(p,3*punch,b+PI/2)],i%3?ink:red)
   }
   star(g,T,angle+(c.j===2?.5:0),76*punch,12*punch,red)
   star(g,T,angle,45*punch,6*punch,paper)
  }
  g.restore()
 }
 return {labels,draft,strike,construction,field,polygon,coils,lens,core,onPath}
})()
