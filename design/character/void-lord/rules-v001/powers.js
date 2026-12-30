'use strict'
const powers=(()=>{
 const {s}=sequence,{arc,line,dot,radial,star,towards:mix,dist}=compass
 const {P,ink,red,white,ghost,withAlpha,pin,sample,fill,label,seeds}=studies
 const O=[613,302],tile=surface(264,264)
 // Reflect a regular pentagon in its geodesic sides. Each mirror circle
 // is orthogonal to the unit boundary. Four tiles meet at each vertex.
 const radius=Math.sqrt(Math.cos(PI/5+PI/4)/Math.cos(PI/5-PI/4)),tiles=[]
 function mirror(p,q){
  const u=(1+p[0]**2+p[1]**2)/2,v=(1+q[0]**2+q[1]**2)/2
  const d=p[0]*q[1]-p[1]*q[0]
  const c=[(u*q[1]-v*p[1])/d,(v*p[0]-u*q[0])/d]
  const r2=c[0]**2+c[1]**2-1
  return x=>mix(c,x,r2/(dist(c,x)**2))
 }
 function init(){
  const seen=new Set(),queue=[{v:Array.from({length:5},(_,i)=>radial([0,0],radius,-PI/2+i*TAU/5)),c:[0,0],level:0}]
  for(let i=0;i<queue.length;i++){
   const {v,c,level}=queue[i],key=c.map(t=>Math.round(t*1e5)).join()
   if(seen.has(key)||Math.hypot(...c)>.986)continue
   seen.add(key);tiles.push(queue[i])
   for(let j=0;j<5;j++){
    const reflect=mirror(v[j],v[(j+1)%5])
    queue.push({v:v.map(reflect),c:reflect(c),level:level+1})
   }
  }
  // One triangular chamber. Mirror along its diagonal and both square edges.
  for(let i=0;i<8;i++){
   tile.save();tile.translate(132,132);tile.rotate((i>>1)*PI/2)
   if(i%2)tile.scale(-1,1)
   tile.beginPath();tile.moveTo(0,0);tile.lineTo(132,0);tile.lineTo(132,132);tile.closePath();tile.clip()
   tile.drawImage(battle.paper.canvas,464,108,301,301,0,0,132,132)
   fill(tile,[[0,0],[132,0],[132,132]],i%2?'#221c3015':'#fffefe44')
   line(tile,[[0,0],[132,132],[132,0],[0,0]],ink,2)
   line(tile,[[0,0],[115,93],[115,0]],ghost,1.1,[4,3])
   fill(tile,[[123,27],[132,10],[132,105]],ink)
   arc(tile,[55,0],43,0,PI/2,ink,1.8)
   line(tile,[[99,0],[99,52],[43,9]],red,1.8)
   dot(tile,[99,52],4,red);tile.restore()
  }
 }
 function basis(g,f,t,plate){
  const a=-.41*t,b=.64*t,cos=Math.cos(a),sin=Math.sin(a)
  const ex=[cos,sin],ey=[b*cos-sin,b*sin+cos]
  const at=(x,y)=>[O[0]+x*ex[0]+y*ey[0],O[1]+x*ex[1]+y*ey[1]]
  g.save();g.translate(...O);g.transform(...ex,...ey,0,0)
  g.scale(1+.42*t,1+.42*t)
  g.drawImage(plate,-O[0],-O[1]);g.restore()
  for(let j=-14;j<=14;j++){
   const q=j*58
   for(const [p,r] of [[at(q,-720),at(q,720)],[at(-1360,q),at(1360,q)]])
    line(g,[p,r],j?ghost:ink,j?1:2.7,j%4?[6,4]:[])
  }
  for(const k of [1,2,3]){
   const v=k*58
   const ps=[O,at(v,0),at(v,-v),at(0,-v),O]
   fill(g,ps,k===3?'#c40e311d':'#fbf8f571')
   line(g,ps,k===3?red:ink,k===3?3:1.35)
   for(const p of ps)pin(g,p,ink,4)
  }
  for(let i=0;i<2;i++){
   const p=i?at(255,0):at(0,-205),a=Math.atan2(p[1]-O[1],p[0]-O[0])
   line(g,[O,p],red,3.2);fill(g,[p,radial(p,-20,a-.34),radial(p,-20,a+.34)],red)
   label(g,[p[0]+10,p[1]+13],i?'e₁′':'e₂′',red)
  }
  for(let i=-8;i<9;i++)for(let j=-5;j<6;j++)dot(g,at(i*58,j*58),i%3?1.85:2.45,ink)
 }
 function wallpaper(g,f,t){
  g.save();g.translate(...O)
  const angle=.22*s(f,38,74)-.12,unit=1.36-.6*t
  g.rotate(angle);g.scale(unit,unit)
  for(let i=-4;i<=4;i++)for(let j=-2;j<=2;j++){
   const x=264*i-132,y=264*j-132,d=Math.hypot(i,j)
   const u=s(f,32+d*5,58+d*5)
   if(!u)continue
   g.save();g.translate(x+132,y+132);g.rotate((1-u)*PI*.25);g.scale(u,u)
   g.drawImage(tile.canvas,-132,-132)
   if(!i&&!j){
    line(g,[[-132,-132],[132,-132],[132,132],[-132,132],[-132,-132]],red,4)
    for(let n=0;n<4;n++){g.rotate(PI/2);pin(g,[132,132],red,8)}
   }
   g.restore()
  }
  g.restore()
  const shade=g.createRadialGradient(311,375,54,311,375,207)
  shade.addColorStop(0,'#fffdfcf8');shade.addColorStop(1,'#fffdfc00')
  g.fillStyle=shade;g.fillRect(90,162,436,412)
 }
 function disk(g,f,t){
  const r=77+150*t,h=.53*Math.sin(PI*s(f,40,97)),a=.49*s(f,36,91)
  // An isometry of the disk moves the tessellation through a fixed rim.
  function map([x,y]){
   const d=(1+h*x)**2+(h*y)**2
   const u=((x+h)*(1+h*x)+h*y*y)/d,v=y*(1-h*h)/d
   return [O[0]+r*(u*Math.cos(a)-v*Math.sin(a)),O[1]+r*(u*Math.sin(a)+v*Math.cos(a))]
  }
  dot(g,O,r,white)
  for(const {v,c,level} of tiles){
   if(level>1+(f-34)*.23)continue
   const center=map(c),ps=v.map(map),size=dist(center,ps[0])
   if(size<1.5)continue
   g.beginPath();g.moveTo(...ps[4])
   // Each side is the circular arc through both vertices orthogonal to the rim.
   for(let i=0;i<5;i++){
    const p=ps[(i+4)%5],q=ps[i],x=p[0]-O[0],y=p[1]-O[1],u=q[0]-O[0],w=q[1]-O[1]
    const d=2*(x*w-y*u)
    if(size<6||Math.abs(d)<.01){g.lineTo(...q);continue}
    const m=x*x+y*y+r*r,n=u*u+w*w+r*r
    const cx=(w*m-y*n)/d+O[0],cy=(x*n-u*m)/d+O[1]
    const ang=z=>Math.atan2(z[1]-cy,z[0]-cx)
    g.arc(cx,cy,Math.hypot(p[0]-cx,p[1]-cy),ang(p),ang(q),Math.sin(ang(q)-ang(p))<0)
   }
   g.closePath();g.fillStyle=level===0?'#bf1733':level%2?'#fffcfa':'#282331';g.fill()
   g.lineWidth=Math.min(2,size*.14);g.strokeStyle=ink;g.setLineDash([]);g.stroke()
   if(size>10){
    const col=level%2?ink:white
    const inset=ps.map(p=>mix(p,center,.3))
    line(g,[...inset,inset[0]],col,1.25)
    dot(g,center,Math.min(4,size/6),level%2?red:white)
    for(let k=0;k<5;k++)line(g,[ps[k],inset[k]],col,1.1)
   }
  }
  arc(g,O,r,0,TAU,ink,4);arc(g,O,r+8,0,TAU,red,2,[23,5,2,5])
  for(let j=0;j<48;j++){
   const v=j*TAU/48-a
   line(g,[radial(O,r+12,v),radial(O,r+(j%4?18:37),v)],ink,1.4)
  }
  for(let i=0;i<4;i++)pin(g,radial(O,r+8,a+i*PI/2),red,6)
 }
 function draw(g,f,id,tip,plate){
  const t=s(f,34,73),release=s(f,82,112),alpha=s(f,32,50)*(1-.84*release)*(1-s(f,147,176))
  if(!alpha)return
  withAlpha(g,alpha,()=>{
   ;[basis,wallpaper,disk][id](g,f,t,plate)
   pin(g,O,red)
   line(g,[tip,O],ink,1.8,[7,3]);star(g,tip,.18,12,3,red)
  })
  withAlpha(g,Math.sin(PI*release),()=>{
   seeds.forEach((p,i)=>{
    const a=TAU*i/10,q=radial(O,[174,142,227][id],a)
    const v=mix(q,p,release)
    line(g,[q,v],ghost,1.5);pin(g,v,i%3?ink:red,4)
   })
  })
 }
 return {draw,init,tiles}
})()
