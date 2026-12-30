'use strict'
const spread=(()=>{
 const {s,ink,ivory,wood,paper,etch,proof,as,lord,body,opacity,fill}=rewrite.resource
 const {radial}=compass
 const graphite=surface(1280,720),negative=surface(1280,720)
 const cold='#00dee8',hot='#fa124e'
 const reg=surface(280,270,2),silk=surface(280,270,2)
 const tile=(g,src,x,y,w,h,dx=0,dy=0)=>g.drawImage(src.canvas,x+dx,y+dy,w,h,x,y,w,h)
 // Pre-multiply the two color plates with the actual poses. Keep the actor masks
 // independent of the background so ink cannot jump across the UI.
 function colorize(c,pose,color){
  c.clearRect(0,0,280,270);c.drawImage(pose.canvas,0,0,280,270)
  c.save();c.globalCompositeOperation='source-in';fill(c,color);c.restore()
 }
 function slice(g,img,y,h,dx){
  g.drawImage(img.canvas,0,(y-246)*2,560,h*2,180+dx,y,280,h)
 }
 function fracture(g,u,strength,mode){
  if(u<=0){body(g,as);return}
  if(u>=1){body(g);return}
  const pulse=Math.sin(PI*u),sharp=mode==='snap',lead=mode==='source'
  const r=random(7100),noise=random(3521+Math.floor(u*(sharp?9:16))*139)
  colorize(reg,as,cold);colorize(silk,lord,hot)
  for(let y=246;y<516;){
   const h=Math.min(516-y,3+Math.floor(r()*15)),v=(y-246)/270
   const order=sharp?.18+.59*r():lead?.49*Math.abs(v-.35)*2+.34*r():.71*v+.29*r()
   const shifted=order<u
   const active=1-s(Math.abs(order-u),.11,.39)
   const d=strength*pulse*(.24+.76*active)*clamp((492-y)/34)
   const j= Math.round((noise()-.5)*d*(noise()<.2?2:.39))
   const spread=Math.round(d*(.27+.48*noise()))
   opacity(g,.87*pulse,()=>{
    slice(g,reg,y,h,j-spread)
    slice(g,silk,y,h,j+spread)
   })
   slice(g,shifted?lord:as,y,h,j+(shifted?-1:1)*spread*.19)
   if(active&&noise()<.61&&y>272&&y<485){
    const x=244+noise()*124
    fill(g,noise()<.5?hot:cold,x+j,y,(14+noise()*88)*pulse,1.15)
    if(h>=9)fill(g,ink,x+j+17,y+3,31*pulse,1)
   }
   y+=h
  }
 }
 const packets=[]
 function prepareFront(){
  // Distance sets arrival time. Slightly different row lengths prevent a
  // circular iris and keep a readable edge between paint, graphite and paper.
  const r=random(3314)
  for(let y=0;y<720;){
   const h=Math.min(720-y,8+Math.floor(r()*22))
   for(let x=0;x<1280;){
    const w=Math.min(1280-x,28+Math.floor(r()*86))
    const distance=Math.hypot(x+w/2-356,(y+h/2-334)*1.52)
    const start=10+29*Math.pow(distance/1100,.88)+r()*3
    const duration=12+5*r()
    packets.push({x,y,w,h,start,duration,n:r(),code:Math.floor(r()*8)})
    x+=w
   }
   y+=h
  }
 }
 function spread(g,t,palm,tip){
  g.drawImage(wood.canvas,0,0)
  for(const {x,y,w,h,start,duration,n,code} of packets){
   const age=t-start
   if(age<=0)continue
   const q=age/duration
   if(q>=1){tile(g,paper,x,y,w,h);continue}
   const r=random(code*127+Math.floor(t/2)*133)
   const front=1-s(q,.03,.31),slide=Math.round((r()-.5)*131*front)
   // The first wave leaves a graphite print. Only the second wave replaces it.
   g.save();g.beginPath();g.rect(x,y,w,h);g.clip()
   fill(g,ivory,x,y,w,h)
   tile(g,graphite,x,y,w,h,slide)
   if(q>.5){
    const d=s(q,.5,1)
    opacity(g,d,()=>tile(g,paper,x,y,w,h))
    opacity(g,.64*Math.sin(PI*d),()=>tile(g,proof,x,y,w,h))
   }
   if(front>0){
    const col=n<.52?cold:hot
    opacity(g,front,()=>{
     if(n<.28)tile(g,negative,x,y,w,h,-slide)
     else tile(g,wood,x,y,w,h,-slide)
     fill(g,col,x,y,w,1.7)
     if(code===5)fill(g,col,x,y,w,h*.37)
     fill(g,ivory,x+w*n,y+h-3,w,1.4)
     fill(g,ink,x,y+4,w*n,2)
    })
   }
   g.restore()
  }
  if(t>15&&t<40){
   // A few flecks trail the moving front, always behind the live pose.
   const r=random(1213)
   for(let j=0;j<90;j++){
    const a=r()*TAU,dist=Math.max(0,t-13-r()*5)*36
    const p=radial(palm,dist,a);p[1]=palm[1]+(p[1]-palm[1])*.65
    if(dist>48)fill(g,j%3?ink:hot,...p,2+10*r(),1.4)
   }
  }
  fracture(g,s(t,5,15),22,'source')
  return t<10?'异常起点':t<16?'E2 显形':t<38?'故障向外扩散':'素描落定'
 }
 async function init(){
  await rewrite.init()
  fill(graphite,ivory);graphite.drawImage(etch.canvas,0,0)
  negative.drawImage(graphite.canvas,0,0)
  negative.globalCompositeOperation='difference';fill(negative,'#fffcf3')
  prepareFront()
 }
 return Object.assign(spread,{init})
})()
