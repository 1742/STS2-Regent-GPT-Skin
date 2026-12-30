'use strict'
const tensor=(()=>{
 const {s,ink,red,ivory,gold,V,wood,paper,as,body,split,opacity,fill,note,pin,glow,sample}=rewrite.resource
 const {line,dot,arc,star,radial,towards:mix,dist}=compass
 const anchors=[[171,243],[344,137],[609,171],[872,66],[1118,264],[873,440],[551,514],[269,393]]
 const finish=[[-370,-100],[141,-340],[635,-249],[1690,-310],[1723,420],[1500,991],[437,983],[-475,960]]
 function hull(nodes){
  const sort=nodes.slice().sort((a,b)=>a[0]-b[0])
  const side=ps=>{
   const q=[]
   for(const p of ps){
    while(q.length>1){
     const a=q.at(-2),b=q.at(-1)
     if((b[0]-a[0])*(p[1]-a[1])>(b[1]-a[1])*(p[0]-a[0]))break
     q.pop()
    }
    q.push(p)
   }
   return q.slice(0,-1)
  }
  return side(sort).concat(side(sort.reverse()))
 }
 function shape(ps){
  const p=new Path2D();for(const v of ps)p.lineTo(...v);p.closePath();return p
 }
 function nodes(t,o){
  return anchors.map((v,i)=>{
   const a=i*TAU/8-PI+t*.058
   const p=radial(o,15+68*s(t,2,15),a)
   const u=s(t,8+(i%3)*2,29+(i%3)*2),w=s(t,31+(i%4)*1.1,52+i%3)
   return mix(mix(p,v,u),finish[i],w)
  })
 }
 function rings(g,t,o){
  opacity(g,s(t,0,6)*(1-s(t,11,20)),()=>{
   for(let i=0;i<8;i++){
    const a=i*TAU/8-PI+t*.058,r=15+68*s(t,2,15)
    const p=radial(o,r,a)
    g.save();g.translate(...o);g.rotate(a)
    g.beginPath();g.ellipse(0,0,r,r*(.18+i*.055),0,0,TAU)
    g.lineWidth=1.6;g.strokeStyle=i%2?'#d4b5ff':gold;g.stroke();g.restore()
    star(g,p,a,9,2.5,ivory)
   }
  })
 }
 function web(g,t,o,n){
  const edge=hull(n),top=[...edge,edge[0]],solid=shape(edge)
  const q=s(t,7,18),a=s(t,6,16)*(1-s(t,41,55))
  opacity(g,a,()=>{
   g.save();g.clip(solid);g.drawImage(paper.canvas,0,0)
   // Each family of parallel strokes links copies of one binary index.
   for(let j=0;j<8;j++){
    const p=n[j],b=n[(j+3)%8],v=mix(p,b,s(t,9+j*.9,23+j*.7))
    const theta=Math.atan2(b[1]-p[1],b[0]-p[0])+PI/2
    for(let k=-1;k<=1;k++)line(g,[radial(p,3*k,theta),radial(v,3*k,theta)],k?'#62577368':j%3?ink:red,k?.8:1.65)
    const h=((t-10)*.052+j*.37)%1
    if(h>0){
     const u=mix(p,v,h);dot(g,u,4,red)
     for(const d of [-1,1])line(g,[radial(u,6*d,theta),radial(u,10*d,theta)],ink,1.4)
    }
   }
   const r=mix(o,V,s(t,13,36))
   for(const p of n)line(g,[r,p],'#44354bba',1.1,[6,4])
   pin(g,r,red,10)
   opacity(g,s(t,18,25),()=>note(g,[r[0]-14,r[1]+36],'i₁ = · · · = i₈',red,19))
   g.restore()
   line(g,top,ink,6);line(g,top,ivory,3);line(g,top,red,1.45)
   let cost=0
   for(let i=1;i<top.length;i++){
    const p=top[i-1],v=top[i],a=Math.atan2(v[1]-p[1],v[0]-p[0])+PI/2
    cost+=dist(p,v)/2
    for(let k=6;k<dist(p,v);k+=11){
     const m=mix(p,v,k/dist(p,v))
     line(g,[m,radial(m,k%55===6?12:6,a)],ink,1)
    }
   }
   n.forEach((p,i)=>{
    dot(g,p,10,ivory);pin(g,p,i%2?ink:red,8)
    const pos=mix(p,r,.117)
    dot(g,pos,11,ink);note(g,[pos[0]-4,pos[1]+5],String(i+1),ivory,14)
   })
   opacity(g,q*s(t,14,21)*(1-s(t,36,44)),()=>{
    const x=664,y=197
    fill(g,'#fffaf4ec',x-13,y-27,280,63)
    note(g,[x,y],'C = ½ Per(conv S) log₂ d',ink,22)
    note(g,[x,y+25],'d = 2     C ≈ '+Math.round(cost),red,17)
   })
  })
 }
 function draw(g,t,palm,tip,stageOnly=false){
  const n=nodes(t,palm),ps=hull(n)
  g.drawImage(wood.canvas,0,0)
  // Move the scene boundary and the character's matte with the same polygon.
  if(t>=6){
   opacity(g,s(t,6,14),()=>{g.clip(shape(ps));g.drawImage(paper.canvas,0,0)})
  }
  web(g,t,palm,n);rings(g,t,palm)
  if(!stageOnly){
   if(t<6)body(g,as)
   else if(t<42)split(g,shape(ps))
   else body(g)
   opacity(g,s(t,17,29)*(1-s(t,39,55)),()=>{
    line(g,[tip,mix(palm,V,s(t,13,36))],red,1.65,[5,3]);pin(g,tip)
   })
  }
  return t<12?'八环分离':t<32?'共享指标':t<49?'凸包展开':'节点落定'
 }
 return {draw,hull,nodes}
})()
