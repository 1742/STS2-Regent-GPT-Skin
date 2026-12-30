'use strict'
const chord=(()=>{
 const {line,dot,arc,star,mark,towards,radial}=compass
 const {geometry,s}=sequence
 const ink='#221e2a',red='#c01534',grey='#54485c',fx=surface(1280,720)
 function circles(g,a,f){
  const {P,T,O,B,at,r,angle}=geometry(a.target,0),t=f-a.first
  const up=s(t,-21,-13),fade=1-s(f-a.last,18,38)
  const tip=compass.geometry(f,a.target).P
  g.save();g.globalAlpha=up*fade
  // Retain the tangent construction of card one as a pencil guide.
  const aux=s(t,-18,-4)
  line(g,[[O[0]-275*up,269],[O[0]+202*up,269]],grey,1)
  line(g,[O,towards(O,T,aux)],grey,1.25)
  arc(g,O,r,angle+PI/2,angle+PI/2+TAU*aux,grey,1.45,[28,4,2,4])
  mark(g,O,'O',aux,8,-11)
  line(g,[P,towards(P,O,aux)],grey,.95,[9,5])
  const extent=s(t,-13,-3)
  line(g,[at(-253*extent),at(134*extent)],ink,1.2,[17,4,3,4])
  for(let k=-23;k<=12;k++){
   if(!extent)continue
   const [x,y]=at(k*10*extent),r=k%5?3:7
   line(g,[[x-r,y],[x+r,y]],grey,.9)
  }
  line(g,[P,towards(P,T,extent)],ink,1.4)
  for(let u of [.25,.75]){
   const [x,y]=towards(P,T,u)
   if(extent>u)for(const dx of [-2,2])line(g,[[x+dx-3,y+6],[x+dx+3,y-6]],ink,1.6)
  }
  g.save();g.translate(...B);g.rotate(angle)
  line(g,[[15,0],[15,-15],[0,-15]],ink,1.6);g.restore()
  for(let c of a.cards){
   const u=f-c.hit
   if(f<c.start)break
   const {M,R}=geometry(c.who,c.j)
   const opacity=1-.73*s(u,c.j===a.count-1?9:a.gap-15,c.j===a.count-1?18:a.gap-7)
   const from=Math.atan2(P[1]-M[1],P[0]-M[0])
   const draw=s(u,c.j?-12:-17,0)
   // Sweep the two arcs from P to T together. The upper nib stays visible
   // when the larger, lower arc lies outside the playable area.
   const turn=(Math.atan2(T[1]-M[1],T[0]-M[0])-from+TAU)%TAU
   const end=from+turn*draw,back=from-(TAU-turn)*draw
   const p=radial(M,R,end)
   g.save();g.globalAlpha*=opacity
   const prev=c.j?geometry(c.who,c.j-1).M:M
   const center=towards(prev,M,s(u,-15,-11))
   if(c.j)line(g,[prev,center],red,2.4)
   mark(g,center,opacity>.65?'M':'',s(u,c.j?-15:-19,c.j?-12:-15),11,-9)
   if(draw){
    arc(g,M,R,back,from,ink,1.65)
    arc(g,M,R,from,end,ink,2.4)
    arc(g,M,R+4,from,Math.min(end,from+2.3),grey,.85,[5,5])
    const lo=from+.33,hi=Math.min(end,from+1.38)
    arc(g,M,R,lo,hi,ink,3.6)
    for(let j=0;j<40;j++){
     const b=from+1.54+j*.031
     if(b>end)break
     line(g,[radial(M,R,b),radial(M,R+(j%5?6:14),b)],ink,1.1)
    }
    if(draw<1){
     const q=radial(M,R,back)
     line(g,[M,q],grey,1,[6,4]);arc(g,M,R,back,Math.min(from,back+.21),ink,3)
     dot(g,q,3.2,ink)
     line(g,[M,p],grey,1.25);arc(g,M,R,Math.max(from,end-.56),end,red,3.5)
     star(g,p,end,14,3,red);dot(g,p,3,'white')
    }else{
     arc(g,M,R,from+2.1,from+2.64,red,2.5)
     line(g,[M,P],grey,1.1,[5,4]);line(g,[M,T],grey,1.1,[5,4])
    }
   }
   g.restore()
  }
  mark(g,P,'P',1,10,-16)
  arc(g,P,9,0,TAU,red,1.6);dot(g,P,3,red)
  g.restore()
  const hold=up*(1-s(f-a.last,5,17))
  if(hold){
   g.save();g.globalAlpha=hold
   line(g,[tip,P],red,1.6,[3,2]);star(g,tip,angle,10,2.6,red);dot(g,tip,2.2,'white');g.restore()
  }
 }
 const protection=surface(1280,720)
 function init(){
  battle.init();underdrawing.init()
  // Feather the pencil layer around the intent icons and all three health bars.
  const mask=surface(1280,720)
  for(const [x,y,w,h] of [[7,54,45,46],[787,303,51,49],[980,320,83,53],[739,455,157,47],[948,475,158,28],[242,495,155,24]]){
   mask.fillRect(x-4,y-4,w+8,h+8)
  }
  protection.filter='blur(6px)';protection.drawImage(mask.canvas,0,0)
  protection.filter='none';protection.drawImage(mask.canvas,0,0)
  protection.globalCompositeOperation='source-in';protection.drawImage(battle.paper.canvas,0,0)
 }
 const detail=surface(512,288,2.5)
 function draw(f,sketch=true,near=false,variation=null){
  const a=sequence.group(f),d=at(f)
  const {paper,ui,foe,actor}=battle
  ctx.imageSmoothingQuality='high';ctx.drawImage(paper.canvas,0,0)
  const contact=a?.cards.find(c=>f>=c.hit&&f<c.hit+15)
  const current=a?.cards.findLast(c=>c.start<=f)
  if(a){
   fx.clearRect(0,0,1280,720)
   if(sketch)underdrawing.draw(fx,a,f)
   if(variation)variation.draft(fx,a,f,circles)
   else circles(fx,a,f)
   fx.save();fx.globalCompositeOperation='destination-in'
   const fade=fx.createLinearGradient(0,0,0,562)
   for(const [stop,c] of [[0,'transparent'],[.096,'transparent'],[.15,'black'],[.875,'black'],[1,'transparent']])fade.addColorStop(stop,c)
   fx.fillStyle=fade;fx.fillRect(0,0,1280,720);fx.restore()
   ctx.drawImage(fx.canvas,0,0)
   foe(a.target,contact?f-contact.hit:-1)
   for(const c of a.cards){
    const u=f-c.hit
    if(variation&&c.j>=2)variation.strike(ctx,a,c,u)
    else if(u>=-9&&u<18)compass.strike(ctx,compass.hit+u,geometry(c.who,c.j),c.noise)
   }
  }
  for(let i=0;i<2;i++)if(i!==a?.target)foe(i,-1)
  if(a)ctx.drawImage(protection.canvas,0,0)
  if(near){
   detail.drawImage(screen,142,227,512,288,0,0,512,288)
   detail.fillStyle='#0b071d77';detail.beginPath();detail.ellipse(178,261,58,7,0,0,TAU);detail.fill()
  }
  actor(f)
  ctx.drawImage(ui.canvas,0,0)
  if(near){
   detail.drawImage(battle.caster.canvas,58,26,240,260)
   detail.drawImage(ui.canvas,142,227,512,288,0,0,512,288)
   ctx.drawImage(detail.canvas,0,0)
  }
  if(d)return '失同步 · '+inks[d.ink][0]
  if(!a)return 'E2 待机'
  if(f>a.last+14)return '收手 · 草稿淡出'
  const u=f-current.hit
  const motion=variation?variation.labels[current.j]:(u<-12?'抬腕':u<-5?'作圆':u<0?'落笔':u<6?'命中':'提腕')
  return (a.count===1?'单张':(current.j+1)+' / '+a.count)+'　'+motion
 }
 return {init,draw,circles,protection}
})()
