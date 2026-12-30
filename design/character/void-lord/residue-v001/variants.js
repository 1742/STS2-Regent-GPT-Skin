'use strict'
// Reuse the exact stage, captured foreground, two live poses and idle event of C/D.
const residue=(()=>{
 const {s,ink,red,ivory,wood,paper,etch,proof,as,lord,body,wash,opacity,fill,note,V}=rewrite.resource
 const {line,towards:mix,radial,dist}=compass
 const codes='CDGHIJ'
 const names=[...rewrite.names.slice(2,4),'留白失同步','错版重印','瞬时替换','异常扩散']
 const routes=[...rewrite.routes.slice(2,4),'旧景擦除 · 人物分色 · 指尖重绘','暗林素描 · 同区错位 · 拱廊合版','纸面渐变 · 瞬间换形 · 留白','E2 先显形 · 故障外扩 · 素描变拱廊']
 const keys=[...rewrite.keys.slice(2,4),[13,20,24,30,36,45],[14,21,27,33,40,48],[16,25,27,29,31,34,46],[9,13,17,24,32,40,48]]
 const page=()=>surface(1280,720),graphite=page(),negative=page(),archive=page(),draft=page()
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
 function bleach(g,t){
  const a=s(t,1,16),b=s(t,11,26)
  fill(g,ivory)
  opacity(g,1-b,()=>{
   g.filter='grayscale('+a+') brightness('+(1+a*4)+')'
   g.drawImage(wood.canvas,0,0)
  })
  return a
 }
 function remain(g,t,palm,tip){
  // From frame 34 onward C already has the fully transitioned E2 pose.
  if(t>=34)return erase.sketch(g,t,palm,tip)
  const a=bleach(g,t)
  opacity(g,a*(1-s(t,25,34)),()=>g.drawImage(etch.canvas,0,0))
  opacity(g,s(t,31,34),()=>{
   note(g,[433,326],'H¹',red,35);line(g,[[421,335],[486,332]],ink,1.1)
  })
  fracture(g,s(t,12,34),15,'scan')
  return t<13?'暗林褪色':t<29?'人物分色':'轮廓擦除'
 }
 const cells=[]
 function typeset(){
  // Unequal panels follow the main architectural divisions. A three-bit
  // group number ties several distant impressions to one registration shift.
  const r=random(25998)
  for(let y=0;y<720;){
   const h=Math.min(720-y,Math.floor(20+r()*63))
   const joints=[0,86,239,326,406,518,621,733,870,989,1126,1280]
   let x=0
   for(let i=1;i<joints.length;i++){
    if(i<joints.length-1&&(joints[i]<230||joints[i]>408)&&r()<.21)continue
    const x2=i===joints.length-1?1280:joints[i]+Math.floor(44*r()-22)
    const group=Math.floor(r()*8)
    const begin=12+Math.floor(10*r()+group*.8+Math.abs(x-315)*.013)
    cells.push({x,y,w:x2-x,h,group,begin,dur:9+Math.floor(r()*7)})
    x=x2
   }
   y+=h
  }
 }
 function register(g,t){
  const a=bleach(archive,t*1.35)
  opacity(archive,a,()=>archive.drawImage(etch.canvas,0,0))
  archive.save();archive.filter='grayscale('+a*.8+')';body(archive,as);archive.restore()
  draft.drawImage(paper.canvas,0,0)
  opacity(draft,.67*(1-s(t,41,58)),()=>draft.drawImage(proof.canvas,0,0));body(draft)
  g.drawImage(archive.canvas,0,0)
  for(const {x,y,w,h,group,begin,dur} of cells){
   const q=clamp((t-begin)/dur)
   if(!q)continue
   if(q===1){tile(g,draft,x,y,w,h);continue}
   const wave=Math.sin(PI*q),r=random(2947+group*1743+Math.floor(t/3)*187)
   const offset=Math.round(wave*(group%2?1:-1)*(10+39*r()))
   const switched=q>.46
   const im=switched?draft:archive
   g.save();g.beginPath();g.rect(x,y,w,h);g.clip()
   fill(g,ivory,x,y,w,h)
   tile(g,im,x,y,w,h,offset)
   opacity(g,.33*wave,()=>tile(g,switched?archive:draft,x,y,w,h,-offset))
   const invert=group===3||group===6
   if(invert){
    opacity(g,.91*wave,()=>{g.globalCompositeOperation='difference';fill(g,'#fcf8ec',x,y,w,h)})
   }
   const c=group%3?red:'#00899f'
   opacity(g,wave,()=>{
    const edge=switched?x:x+w-1
    fill(g,c,edge-1,y,3,h);fill(g,c,x,y,w,1.6)
    fill(g,invert?ivory:ink,x+w*.62,y+h-4,w*.38,2)
    for(let k=0;k<7;k++)fill(g,k%3?ink:red,x+5+4*k,y+3,1,k%3?5:9)
    const j=y+h*.44
    tile(g,switched?archive:draft,x,j,w,3,-offset*1.4)
    if(y>244&&y<501&&x<414&&x+w>239){
     g.translate(-6*wave,0);wash(g,as,cold)
     g.translate(12*wave,0);wash(g,lord,hot)
     g.translate(-6*wave,0);body(g,switched?lord:as)
    }
   })
   g.restore()
  }
  return t<13?'素描拓印':t<26?'局部错版':t<40?'同区换形':'拱廊合版'
 }
 // I uses one continuous exposure. All discontinuities are confined to the
 // two live poses and their scan lines, leaving even the nearby columns still.
 function instant(g,t){
  const k=s(t,1,31),a=s(t,7,34)
  fill(g,ivory)
  opacity(g,1-a,()=>{
   g.filter='grayscale('+k+') brightness('+(1+3.3*k)+')'
   g.drawImage(wood.canvas,0,0)
  })
  opacity(g,.48*k*(1-s(t,16,33)),()=>g.drawImage(etch.canvas,0,0))
  opacity(g,s(t,36,58),()=>g.drawImage(paper.canvas,0,0))
  if(t<24){body(g,as);return '色彩褪去'}
  if(t>=35){body(g);return t<40?'独立白场':'拱廊显现'}
  const q=(t-24)/11,b=Math.sin(q*PI),r=random(t*9537)
  const breaks=[-4,5,-11,21,-34,6,19,-8,4,2,0]
  opacity(g,b*.53,()=>{
   const dx=breaks[t-24]
   g.translate(dx*1.7,0);wash(g,as,hot)
   g.translate(-dx*3.2,0);wash(g,lord,cold)
  })
  g.save();g.translate(breaks[t-24]*.32,0)
  if(t===28)wash(g,as,ink)
  else if(t===29)wash(g,lord,ink)
  else fracture(g,(t-23)/13,35,'snap')
  g.restore()
  opacity(g,b,()=>{
   for(let j=0;j<23;j++){
    const y=285+r()*189,len=11+139*r(),x=312-len*.52+(r()-.5)*147
    fill(g,[ink,hot,cold,ivory][j%4],x,y,len,1+r()*(j%5?.8:4))
   }
  })
  return '瞬时替换'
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
  typeset();prepareFront()
 }
 // C and D keep their original ids. The other four run on the same stage
 // after the original A–F range, so no variant inherits F's extra burst.
 entries.push(remain,register,instant,spread)
 function draw(i,f,near=false,caption=true){
  if(i<2)return rewrite.draw(i+2,f,near,caption)
  const label=rewrite.draw(i+4,f,near,false)
  if(caption){
   ctx.save();if(near)fill(ctx,'#171421d9',0,0,1280,50)
   ctx.fillStyle='#fffbeb';ctx.font='bold 21px Microsoft YaHei';ctx.fillText(codes[i]+'    '+names[i],633,34)
   ctx.fillStyle='#ffc0b9';ctx.font='18px Microsoft YaHei';ctx.fillText(label,869,33);ctx.restore()
  }
  return label
 }
 return {init,draw,plan:rewrite.plan,names,codes,routes,keys}
})()
