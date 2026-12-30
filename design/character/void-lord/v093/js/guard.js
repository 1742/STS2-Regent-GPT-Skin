'use strict'
const guards=(()=>{
 const {s}=sequence,{arc,line,dot,radial,star,towards:mix}=compass
 const {ink,red,ghost,white,P,pin,sample,fill,label,withAlpha,seeds}=studies
 const C=[320,369],hits=[48,58,68,78,88,98,108]
 const levels=[.72,1,1.37,1.85,2.45,3.2,4.2]
 function field(f){
  const wave=Math.sin(s(f,62,96)*PI)
  const src=[[311,287,1],[245-wave*20,383,.84],[331,434,.72],[324,366,1.1],[398+wave*27,349,.92]]
  const potential=(x,y)=>src.reduce((z,[a,b,m])=>z+m*(86**2/((x-a)**2+(y-b)**2+33**2))**1.5,0)
  const curves=levels.map(level=>sample(144,u=>{
   let lo=0,hi=420
   for(let i=0;i<13;i++){
    const r=(lo+hi)*.5,p=radial(C,r,TAU*u)
    if(potential(...p)>level)lo=r
    else hi=r
   }
   return radial(C,(lo+hi)*.5,TAU*u)
  }))
  return {src,curves}
 }
 function parabola(t,f){
  const k=s(f,55,77),pulse=Math.sin(PI*s(f,78,91))
  return [435+81*k-17*pulse-t*t/495,361+t]
 }
 function norm(f){
  const n=2-s(f,57,72)+7*s(f,76,94)
  const curve=(u,r)=>{
   const x=Math.cos(u*TAU),y=Math.sin(u*TAU),d=(Math.abs(x)**n+Math.abs(y)**n)**(-1/n)
   return [C[0]+r*x*d,C[1]+r*y*d]
  }
  return {n,curve}
 }
 function envelope(g,f,tip){
  const q=s(f,52,82),run=s(f,60,88)
  const from=-265,to=207
  const face=sample(104,u=>parabola(from+(to-from)*u,f))
  fill(g,[...face,...face.map(([x,y])=>[x-15,y]).reverse()],'#211d2914')
  for(let i=-18;i<=18;i++){
   const t=i*13,p=parabola(t,f),a=s(q,.68*Math.abs(i)/18,.68*Math.abs(i)/18+.32)
   const point=v=>[p[0]-2*t*v/495,p[1]+v]
   if(!a)continue
   const l=160+54*Math.cos(i*.35)
   line(g,[point(-l*a),point(l*a)],i%6?'#302a3ec5':ink,i%6?1.15:2)
   dot(g,p,i%3?2:3.6,i%3?ink:red)
  }
  line(g,face,ink,3.3)
  line(g,face.map(([x,y])=>[x-8,y]),ghost,1.25,[6,3])
  const z=from+run*(to-from),p=parabola(z,f)
  line(g,face.slice(Math.max(0,Math.floor(104*run)-33),Math.floor(104*run)+1),red,4.3)
  star(g,p,.8,17,4,red)
  const peak=parabola(0,f),focus=[peak[0]-495/4,361]
  line(g,[tip,focus,peak],red,2)
  line(g,[[peak[0]+495/4,121],[peak[0]+495/4,512]],ghost,1.4,[8,5])
  pin(g,focus,red);pin(g,peak);label(g,[peak[0]+18,350],'V')
  label(g,[focus[0]+5,342],'F')
 }
 function contours(g,f,tip,data){
  const {curves,src}=data
  fill(g,curves[1],'#fffefb8a')
  for(const [i,curve] of curves.entries()){
   const c=i===2?red:i===1||i===5?ink:ghost
   line(g,curve,c,[1.3,3.5,2.6,1.4,1.4,2,1.3][i],i===0?[6,4]:[])
   for(let j=0;j<5;j++){
    const k=Math.floor(((f-50)*(i%2?1.6:-1.4)+j*28.8+144)%144)
    dot(g,curve[k],i===2?4:2.5,c)
   }
  }
  const end=curves[2][0]
  line(g,[tip,end],red,1.8,[4,3]);pin(g,end,red)
  label(g,[end[0]+13,end[1]-10],'φ = c')
  for(const p of src)pin(g,p.slice(0,2),ink,4)
 }
 function unit(g,f,tip,{n,curve}){
  for(let i=-5;i<=5;i++){
   const v=i*36
   line(g,[[111,C[1]+v],[555,C[1]+v]],ghost,i?1:1.7,i?[2,6]:[])
   line(g,[[C[0]+v,153],[C[0]+v,545]],ghost,i?1:1.7,i?[2,6]:[])
  }
  for(let j=5;j>=0;j--){
   const r=102+j*17,pts=sample(160,u=>curve(u,r))
   if(j===3)fill(g,pts,'#fffefa92')
   line(g,pts,j===3?ink:j===2?red:ghost,j===3?3.5:j===2?2.6:1.32,j===5?[7,5]:[])
   for(let k=0;k<8;k++)dot(g,curve(k/8,r),j===3?4:2,ink)
  }
  for(let i=0;i<4;i++){
   const t=i*.25+s(f,55,96)*.5,b=curve(t,153)
   line(g,[curve(t,102),curve(t,187)],red,2.4);pin(g,b,red)
  }
  line(g,[tip,curve(0,153)],ink,2)
  label(g,[533,266],'p = '+n.toFixed(1),red)
  label(g,[533,293],'‖ x ‖ₚ = 1')
 }
 function draw(g,f,id,tip){
  const arrive=s(f,51,77),leave=s(f,94,119)
  const data=id===1?field(f):id===2?norm(f):null
  function destination(i){
   const u=(i*.61803399)%1
   if(!id)return parabola(-255+455*u,f)
   if(id===1)return data.curves[i%7][Math.floor(u*144)]
   return data.curve(u,102+(i%6)*17)
  }
  if(f>51)withAlpha(g,s(f,52,70)*(1-s(f,94,109)),()=>[envelope,contours,unit][id](g,f,tip,data))
  if(f<3||f>=119)return
  const k=Math.min(108,48+(f-16)*10/6)
  // Keep the same 7,600 grains all the way from the final mode to the cell seeds.
  withAlpha(g,s(f,3,14)*(1-s(f,96,119)),()=>{
   const grain=g.globalAlpha
   const transport=(i,x,y)=>{
    if(!arrive)return [x,y]
    const r=(i%137)/137,t=ease(arrive*1.45-.45*r)
    const p=destination(i),a=Math.sin(PI*t)
    const w=mix([x,y],[p[0]+Math.cos(i)*5,p[1]+Math.sin(i*7)*5],t)
    w[1]-=a*(47+153*r)
    const target=seeds[i%10]
    const b=ease(leave*1.36-.36*r)
    w[1]-=Math.sin(b*PI)*112*(r-.34)
    if(!i)g.globalAlpha=grain*(1-.81*arrive+.31*leave)
    return mix(w,target,b)
   }
   if(arrive){
    // The plate and its hit reticles stay on the attack side of the handoff.
    const tmp=particle
    tmp.clearRect(0,0,1280,720);tmp.save()
    tmp.globalAlpha=1-s(f,52,62)
    const redirect=(i,x,y)=>{
     const p=transport(i,x,y)
     if(!i){tmp.globalAlpha=g.globalAlpha/grain;g.globalAlpha=grain}
     return p
    }
    modes.chladni(tmp,k,hits,redirect)
    tmp.restore();g.drawImage(tmp.canvas,0,0)
   }else modes.chladni(g,k,hits)
  })
 }
 const particle=surface(1280,720)
 return {draw,field,norm}
})()
