'use strict'
const studies=(()=>{
 const {s}=sequence,{targets,line,dot,star,arc,radial,towards:mix,dist}=compass
 const P=[386,371],[T,U]=targets,ink='#211d29',red='#c40e31',ghost='#52465ea8',white='#fffbf7'
 function withAlpha(g,a,draw){
  if(a<=0)return
  g.save();g.globalAlpha*=clamp(a);draw();g.restore()
 }
 function path(g,ps){
  g.beginPath();for(const p of ps)g.lineTo(...p);g.closePath()
 }
 function fill(g,ps,c){path(g,ps);g.fillStyle=c;g.fill()}
 function sample(n,fn){return Array.from({length:n+1},(_,i)=>fn(i/n))}
 function label(g,p,name,c=ink){
  g.font='italic 20px Cambria,serif';g.fillStyle=c;g.fillText(name,p[0],p[1])
 }
 function pin(g,[x,y],c=ink,r=6){
  line(g,[[x-r-5,y],[x+r+5,y]],c,1.3);line(g,[[x,y-r-5],[x,y+r+5]],c,1.3)
  arc(g,[x,y],r,0,TAU,c,1.6);dot(g,[x,y],2.5,c)
 }
 function stroke(g,a,b,q,c=red,w=3){
  if(q<=0)return
  const p=mix(a,b,q)
  line(g,[a,p],c,w)
  if(q<1)star(g,p,0,12,2.6,c)
 }
 function polyline(g,ps,t,col,w){
  if(t<=0)return
  const k=(ps.length-1)*t,i=Math.min(ps.length-2,Math.floor(k)),p=mix(ps[i],ps[i+1],k-i)
  line(g,[...ps.slice(0,i+1),p],col,w)
  if(t<1)star(g,p,.18,16,3,col)
 }
 // An ellipse in the local frame of the two foci.
 const phi=Math.atan2(T[1]-P[1],T[0]-P[0]),center=mix(P,T,.5)
 function reflector(b,angles){
 const a=Math.hypot(dist(P,T)/2,b)
 function ellipse(q){
  const x=a*Math.cos(q),y=b*Math.sin(q)
  return [center[0]+x*Math.cos(phi)-y*Math.sin(phi),center[1]+x*Math.sin(phi)+y*Math.cos(phi)]
 }
 const mirrors=angles.map(ellipse)
 function reflect(g,f,hits){
  const open=s(f,19,36)
  polyline(g,sample(180,t=>ellipse(PI+TAU*t)),open,ink,2.5)
  withAlpha(g,open,()=>{
   line(g,[P,T],ghost,1,[10,4,2,4])
   line(g,[ellipse(PI*.5),ellipse(PI*1.5)],ghost,1,[9,4])
   pin(g,center);label(g,[center[0]+10,center[1]-10],'O')
   label(g,[394,352],'F₁');label(g,[863,370],'F₂')
   for(let i=0;i<100;i++){
    const q=TAU*i/100,p=ellipse(q)
    line(g,[p,mix(p,center,i%5?-.018:-.05)],ink,1)
   }
  })
  hits.forEach((hit,i)=>{
   const u=f-hit,Q=mirrors[i],len=dist(P,Q),t=s(u,-15,0)*2*a
   if(u< -16)return
   withAlpha(g,1-.74*s(u,3,9),()=>{
    const e1=mix(Q,P,1/len),e2=mix(Q,T,1/dist(Q,T))
    const theta=Math.atan2(e1[1]+e2[1]-2*Q[1],e1[0]+e2[0]-2*Q[0])
    line(g,[radial(Q,-39,theta+PI/2),radial(Q,39,theta+PI/2)],ink,1.7)
    line(g,[Q,radial(Q,62,theta)],ghost,1,[5,4])
    pin(g,Q,red)
    stroke(g,P,Q,clamp(t/len),ink,3.3)
    stroke(g,Q,T,clamp((t-len)/(2*a-len)),red,3.5)
    if(Math.abs(t-len)<76)star(g,Q,theta,23,4.5,red)
   })
  })
  withAlpha(g,s(f,103,108)*(1-s(f,110,118)),()=>{for(const p of mirrors)line(g,[P,p,T],red,2.8)})
 }
 return {mirrors,reflect,ellipse}
 }
 const {mirrors,reflect}=reflector(148,[3.95,1.87,5.37,1.08])
 // Project each intercept down to the enemy. Lift the graph above the HUD.
 const k=1.245,base=x=>[817+361*x,230]
 const curve=x=>[base(x)[0],base(x)[1]+124*Math.atan(k*x)/Math.atan(k)]
 const iter=[-1]
 for(let j=0;j<4;j++){
  const x=iter[j];iter.push(x-(1+(k*x)**2)*Math.atan(k*x)/k)
 }
 function newton(g,f,hits){
  const open=s(f,17,35)
  line(g,[base(-1.22),mix(base(-1.22),base(1.09),open)],ink,1.6)
  polyline(g,sample(145,t=>curve(-1.12+2.2*t)),open,ink,3.3)
  withAlpha(g,open,()=>{
   line(g,[P,curve(-1)],ghost,1.7,[6,4])
   for(let i=-11;i<=10;i++){
    const [x,y]=base(i/10)
    line(g,[[x,y-4],[x,y+4]],ink,1.3)
   }
   label(g,[478,102],'f (x)');label(g,[1198,215],'x')
   line(g,[[817,95],T],ghost,1,[6,5])
   pin(g,base(0),red);label(g,[797,211],'0')
  })
  hits.forEach((hit,i)=>{
   const u=f-hit
   if(u< -16)return
   const x=iter[i],A=base(x),B=curve(x),C=base(iter[i+1])
   withAlpha(g,1-.61*s(u,4,12),()=>{
    stroke(g,A,B,s(u,-16,-11),ink,2.2)
    pin(g,A);label(g,[A[0]-8,A[1]-16],['x₀','x₁','x₂','x₃'][i])
    if(u>=-11){
     line(g,[mix(B,C,-.09),mix(B,C,1.09)],ghost,1,[5,3])
     stroke(g,B,C,s(u,-11,-3),red,3.4);pin(g,B,red)
    }
    if(u>=-4){pin(g,C,red);stroke(g,C,T,s(u,-4,0),ink,3.5)}
   })
  })
 }
 const nodes=[P,[549,176],T,[948,285],U]
 function interpolant(x,pts){
  return pts.reduce((v,[xi,y])=>v+y*pts.reduce((p,[xj])=>xi===xj?p:p*(x-xj)/(xi-xj),1),0)
 }
 function interpolate(g,f){
  const open=s(f,26,48),merge=s(f,49,76)
  for(const [i,p] of nodes.entries()){
   const [x,y]=p
   withAlpha(g,s(f,27+3*i,36+3*i),()=>{
    line(g,[[x,118],[x,482]],ghost,1.15,[10,5,2,5]);pin(g,p,i%2?ink:red)
    if(i%2)label(g,[x+9,y-11],i===1?'A':'B')
   })
  }
  // The free nodes move, while the three anchors always lie on each curve.
  for(const idx of [-2,-1,1,2,0]){
   const d=idx*(1-merge),pts=[P,[549,176+d*39],T,[948,285-d*24],U]
   const ps=sample(178,t=>{const x=386+655*t;return [x,interpolant(x,pts)]})
   withAlpha(g,idx?.56*(1-merge):1,()=>polyline(g,ps,open,idx?ghost:ink,idx?1.55:3.6))
   if(!idx){
    polyline(g,ps,s(f,61,77),red,3.1)
    for(let j=0;j<5;j++){
     const i=Math.floor((j*.18+.08+s(f,37,78)*.8)%1*178)
     if(i<open*178)star(g,ps[i],0,9,2,red)
    }
   }
  }
 }
 // Clip the paper by every perpendicular bisector. Only the last two cells hit.
 const seeds=[[441,144],[649,222],[908,163],[1162,211],[521,426],[637,552],[920,588],[1224,486],T,U]
 function cell(p){
  let poly=[[0,57],[1280,57],[1280,559],[0,559]]
  for(const q of seeds){
   if(q===p)continue
   const m=mix(q,p,.5),side=r=>(r[0]-m[0])*(q[0]-p[0])+(r[1]-m[1])*(q[1]-p[1])
   const result=[]
   poly.forEach((a,i)=>{
    const b=poly[(i+1)%poly.length],x=side(a),y=side(b)
    if(x<=0)result.push(a)
    if((x>0)!==(y>0))result.push(mix(a,b,x/(x-y)))
   })
   poly=result
  }
  return poly
 }
 const cells=seeds.map(cell)
 function voronoi(g,f,hits,plate){
  const reveal=s(f,31,55),breakup=s(f,48,68)*(1-s(f,71,79)),lock=s(f,65,78)
  seeds.forEach((p,i)=>{
   const active=i>=8
   const poly=cells[i].map(v=>mix(p,v,reveal))
   if(!reveal)return
   g.save();path(g,poly);g.clip()
   if(breakup){
    g.translate(...p);g.rotate((i%2?1:-1)*breakup*.083)
    g.translate(-p[0]+Math.cos(i*5)*breakup*41,-p[1]+Math.sin(i*5)*breakup*36)
    g.drawImage(plate,0,0)
   }
   g.restore()
   fill(g,poly,active?'#a9203214':i%2?'#2c24390f':'#fffff82b')
   line(g,[...poly,poly[0]],active?ink:ghost,active?3:1.3)
   if(active){
    const inner=poly.map(v=>mix(v,p,lock))
    line(g,[...inner,inner[0]],red,3.1)
    for(const v of poly){line(g,[p,v],ghost,1,[5,4]);dot(g,v,3,ink)}
   }
   pin(g,p,active?red:ink,active?8:4)
  })
  for(const p of [T,U])stroke(g,P,p,s(f,25,56),ghost,1.4)
 }
 return {P,T,U,ink,red,ghost,white,withAlpha,fill,pin,label,sample,polyline,reflector,reflect,newton,curve,base,interpolate,voronoi,mirrors,iter,nodes,interpolant,seeds,cells}
})()
