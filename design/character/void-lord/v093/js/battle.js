'use strict'
const battle=(()=>{
 const paper=surface(1280,720),ui=surface(1280,720),fx=surface(1280,720),caster=surface(240,260,2.5)
 const boxes=[[757,355,119,100],[967,380,120,94]]
 const foes=[]
 const starts=[26,113,215,330,454,601]
 let attacks=[]
 function init(){
  const image=art.paper,sy=Math.round(image.height*.72)
  paper.drawImage(image,0,0,image.width,sy,0,0,1280,518)
  paper.drawImage(image,0,sy,image.width,image.height-sy,0,518,1280,202)
  ui.drawImage(battleOverlay(art.arena).canvas,0,0)
  for(const [i,[x,y,w,h]] of boxes.entries()){
   const raw=surface(w,h)
   raw.drawImage(ui.canvas,x,y,w,h,0,0,w,h)
   ui.clearRect(x,y,w,h)
   const tint=col=>{
    const im=surface(w,h);im.drawImage(raw.canvas,0,0)
    im.globalCompositeOperation='source-in';im.fillStyle=col;im.fillRect(0,0,w,h)
    return im.canvas
   }
   foes.push([raw.canvas,tint('#14bdcc'),tint('#e91945'),tint('#251d2d'),tint('#fff9ec')])
   paper.fillStyle='#0c0c205e';paper.beginPath();paper.ellipse(i?1023:819,i?463:446,i?58:53,6,0,0,TAU);paper.fill()
  }
 }
 function plan(n,mode,bursts){
  const r=random(n^0x522780)
  const make=(start,i)=>({start,end:start+compass.span,who:mode==='alt'?i%2:+mode,noise:Math.floor(r()*1e6)})
  attacks=starts.map(make)
  events=[]
  if(bursts){
   for(const [i,a] of attacks.entries()){
    const b=attacks[i+1]?.start??period
    const len=13+Math.floor(r()*5),space=b-a.end-len-12
    if(space<0)continue
    const start=a.end+6+Math.floor(r()*space)
    events.push({start,end:start+len,id:'D',noise:Math.floor(r()*1e6),ink:Math.floor(r()*inks.length)})
   }
  }
  return attacks
 }
 function foe(i,age){
  const g=ctx,[x,y,w,h]=boxes[i],ims=foes[i]
  if(age<0||age>=15){g.drawImage(ims[0],x,y);return}
  const v=age/15,recoil=(age===0?.28:Math.sin(Math.PI*Math.pow(v,.6)))*(1-v)
  g.save();g.translate(x+w/2+recoil*15,y+h-9*recoil);g.rotate(recoil*.125)
  if(age<6){
   const dx=(6-age)*1.65
   g.globalAlpha=.83*(1-v)
   g.drawImage(ims[1],-w/2-dx,-h);g.drawImage(ims[2],-w/2+dx,-h)
  }
  g.globalAlpha=1
  const im=age===0?ims[3]:age===1?ims[4]:ims[0]
  for(let j=0;j<h;j+=8){
   const dx=age<4?Math.sin(j*75+age)*2*(4-age):0
   g.drawImage(im,0,j,w,Math.min(8,h-j),-w/2+dx,j-h,w,Math.min(8,h-j))
  }
  g.restore()
 }
 function actor(f,a,t,blink){
  const e=rig.sprite('E',f),d=at(f)
  const g=caster
  g.clearRect(0,0,240,260);g.save();g.translate(120,235)
  if(d)flatLord.flash(g,e,rig.sprite('D',f-2),f-d.start,d.end-d.start,d.noise,d.ink)
  else if(a&&blink&&t>=21&&t<=36){
   const u=t-21
   flatLord.flash(g,e,rig.sprite('D',f-2),u,16,a.noise,0)
   // Drop the body in staggered scan bands, preserving its construction point.
   const amount=ease((t-22)/4)*ease((36-t)/5)
   const r=random(a.noise)
   for(let j=-225;j<9;j+=5)if(r()<amount)g.clearRect(-120,j,240,5.3)
  }else blit(g,e)
  g.restore()
  ctx.save()
  if(blink&&a)ctx.globalAlpha=1-ease((t-22)/4)*ease((36-t)/5)
  ctx.fillStyle='#0b071d77';ctx.beginPath();ctx.ellipse(320,488,58,7,0,0,TAU);ctx.fill()
  ctx.restore()
  ctx.drawImage(g.canvas,200,253,240,260)
 }
 function draw(f,blink=true){
  const a=attacks.find(o=>o.start<=f&&f<o.end),t=a?f-a.start:-1
  const geo=a?compass.geometry(Math.min(f,a.start+23),a.who):null
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(paper.canvas,0,0)
  if(a){
   fx.clearRect(0,0,1280,720)
   compass.draft(fx,t,geo)
   // The far target has a larger auxiliary circle. Feather its edge above the cards.
   fx.save();fx.globalCompositeOperation='destination-in'
   const fade=fx.createLinearGradient(0,0,0,565)
   for(const [stop,c] of [[0,'transparent'],[.09,'transparent'],[.134,'black'],[.96,'black'],[1,'transparent']])fade.addColorStop(stop,c)
   fx.fillStyle=fade;fx.fillRect(0,0,1280,720);fx.restore()
   ctx.drawImage(fx.canvas,0,0)
  }
  if(a)foe(a.who,t-compass.hit)
  actor(f,a,t,blink)
  if(a)compass.strike(ctx,t,geo,a.noise)
  // The tangent passes behind the bystander. Keep the combat HUD on clean paper.
  for(let i=0;i<2;i++)if(i!==a?.who)foe(i,-1)
  if(a)for(const [x,y,w,h] of [[787,303,51,49],[980,320,83,53],[739,455,157,47],[948,475,158,28],[0,563,1280,157]]){
   ctx.drawImage(paper.canvas,x,y,w,h,x,y,w,h)
  }
  ctx.drawImage(ui.canvas,0,0)
  return a?t<7?'定圆':t<18?'画辅助圆':t<24?'求切点':t<27?'引切线':t<34?'命中':'擦除':at(f)?'失同步 · '+inks[at(f).ink][0]:'E2 待机'
 }
 return {init,plan,draw,paper,ui,foe,actor,caster}
})()
