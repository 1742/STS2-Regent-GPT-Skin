'use strict'
const skills=(()=>{
 const {s}=sequence,{arc,line,dot,radial,star,towards:mix}=compass
 const {ink,red,ghost,white,P,pin,sample,fill,label,withAlpha}=studies
 const {M,R}=sequence.geometry(0,0)
 const hub=[607,294]
 function pen(g,p,a=0){
  dot(g,p,7,white);star(g,p,a,18,3.6,red);dot(g,p,2,ink)
 }
 // Rotate the Riemann sphere. The unit circle crosses infinity at pi/4.
 function mobius(g,f,tip){
  const enter=s(f,33,48),u=s(f,41,87),a=PI*.5*u,c=Math.cos(a),h=Math.sin(a)
  const o=mix(M,hub,enter),r=R+(153-R)*enter
  function map(x,y){
   const d=(c-h*x)**2+(h*y)**2
   return [o[0]+r*((c*x+h)*(c-h*x)-c*h*y*y)/d,o[1]+r*y/d]
  }
  function trace(fn,col,w,dash=[]){
   let ps=[]
   for(let i=0;i<=360;i++){
    const p=fn(i/360)
    if(Math.abs(p[0])<2600&&Math.abs(p[1])<1600)ps.push(p)
    else{if(ps.length>1)line(g,ps,col,w,dash);ps=[]}
   }
   if(ps.length>1)line(g,ps,col,w,dash)
  }
  withAlpha(g,enter*(1-s(f,81,96)),()=>{
   for(let i=0;i<12;i++){
    const q=i*PI/12
    trace(t=>map(...radial([0,0],Math.tan((t-.5)*3.139),q)),i===0?ink:ghost,i===0?1.8:1,[8,4])
   }
   for(let j=-6;j<=6;j++)if(j){
    const ring=t=>map(...radial([0,0],1.32**j,t*TAU))
    trace(ring,j===-2?red:Math.abs(j)%2?ghost:ink,j===-2?2.8:1.32)
    const p=ring(.33+u*.39)
    if(Math.abs(p[0])<1600)dot(g,p,3.1,j<0?red:ink)
   }
   pin(g,o,ink);label(g,[o[0]+12,o[1]-15],'O')
  })
  trace(t=>map(Math.cos(TAU*t),Math.sin(TAU*t)),ink,3.3)
  const p=map(Math.cos(2+u*2),Math.sin(2+u*2))
  line(g,[tip,p],red,1.65,[6,3]);pen(g,p)
  withAlpha(g,enter,()=>label(g,[842,174],'w = (az + b) / (−bz + a)'))
 }
 let lens
 function init(){
  // Pull the original architectural ink through a reciprocal-radius map.
  const g=surface(430,430),im=g.createImageData(430,430)
  const a=battle.paper.getImageData(0,0,1280,720).data
  for(let y=0;y<430;y++)for(let x=0;x<430;x++){
   const dx=x-215,dy=y-215,k=200**2/(dx*dx+dy*dy)
   if(!isFinite(k))continue
   const mirror=(v,w)=>Math.floor(Math.abs(((v+w)%(2*w)+2*w)%(2*w)-w))
   const i=4*(mirror(hub[0]+k*dx,1279)+1280*mirror(hub[1]+k*dy,719)),j=4*(x+y*430)
   for(let n=0;n<3;n++)im.data[j+n]=255-(255-a[i+n])*2.15
   im.data[j+3]=255
  }
  g.putImageData(im,0,0);lens=g.canvas
 }
 function inverse(g,f,tip){
  const enter=s(f,32,50),u=s(f,46,87),o=mix(M,hub,enter),r=R+(200-R)*enter
  withAlpha(g,enter,()=>{
   g.save();g.beginPath();g.arc(...o,r*enter,0,TAU);g.clip()
   g.translate(...o);g.rotate(-.42*Math.sin(PI*u));g.drawImage(lens,-215,-215);g.restore()
   for(let j=0;j<80;j++){
    const a=TAU*j/80+u*.35
    line(g,[radial(o,r+3,a),radial(o,r+(j%5?8:17),a)],ink,1.25)
   }
   const theta=3.62+2.48*u,d=r*2**(1.42*(u*2-1)),p=radial(o,d,theta),q=radial(o,r*r/d,theta)
   for(let i=-4;i<=4;i++){
    const a=theta+i*.22,m=d*(1+i*.086),b=r*.172
    const t=radial(o,m,a),v=radial(o,r*r*m/(m*m-b*b),a)
    arc(g,t,b,0,TAU,i?ghost:ink,i?1.15:3)
    arc(g,v,b*r*r/(m*m-b*b),0,TAU,i?ghost:red,i?1.3:3.5)
    line(g,[o,radial(o,585,a)],i?ghost:ink,i?.8:2,[8,4])
   }
   // The image of a circle's center differs from the center of its image.
   pin(g,p,ink);pen(g,q,theta);pin(g,o)
   label(g,[o[0]-9,o[1]+33],'O');label(g,[825,156],'OP · OP′ = r²')
   line(g,[tip,o],ink,1.45,[5,4])
  })
  arc(g,o,r,0,TAU,ink,3)
  arc(g,o,r-6,2.8+u*TAU,4.15+u*TAU,red,3.4)
 }
 function casteljau(g,f,tip){
  const t=s(f,38,89),push=s(f,32,48)
  const base=[tip,[481,82],[937,468],[898,106],[558,125],[623,390]]
  const controls=base.map((p,i)=>mix(radial(M,R,2.95+i*1.04),p,push))
  const next=(ps,u)=>ps.slice(1).map((p,i)=>mix(ps[i],p,u))
  function point(u,ps=controls){
   while(ps.length>1)ps=next(ps,u)
   return ps[0]
  }
  for(let j=0;j<37*t;j++){
   let ps=controls
   for(let i=0;i<4;i++)ps=next(ps,j/37)
   line(g,ps,'#32263657',1.1)
  }
  line(g,sample(115,u=>point(u)),ghost,1.7,[6,5])
  line(g,sample(115,u=>point(t*u)),ink,5.2)
  line(g,sample(30,u=>point(t*(.74+.26*u))),red,3.8)
  let ps=controls
  for(let i=0;i<5;i++){
   line(g,ps,i===4?red:i%2?ghost:ink,i===4?2.7:1.6,i===0?[8,4]:[])
   ps.forEach((p,k)=>{
    dot(g,p,6-i*.45,i===4?red:ink);dot(g,p,4-i*.5,white)
    if(!i&&k)label(g,[p[0]+8,p[1]+20],'P'+'₀₁₂₃₄₅'[k])
   })
   ps=next(ps,t)
  }
  pen(g,ps[0]);label(g,[938,217],'t = '+t.toFixed(2),red)
 }
 // The next attack inherits a pair of foci, with both arcs stretching out together.
 function bridge(g,f,id){
  const q=s(f,83,103)
  if(!q||q===1)return
  withAlpha(g,Math.sin(PI*q),()=>{
   const ellipse=wanderStudy.large.ellipse
   line(g,sample(200,t=>mix(radial(hub,[153,200,119][id],TAU*t),ellipse(TAU*t),q)),ink,2.7)
   for(let i=0;i<18;i++){
    const a=i*TAU/18,p=radial(hub,[153,200,119][id],a),b=mix(p,ellipse(a),q)
    line(g,[p,b],ghost,1.15);dot(g,b,3,i%3?ink:red)
   }
  })
 }
 return {init,variants:[mobius,inverse,casteljau],bridge}
})()
