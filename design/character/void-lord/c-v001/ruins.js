'use strict'
const ruins=(()=>{
 const names=['横向错位','重复折叠','原景回流','局部折射']
 // Safe scenery islands, expressed in 720p screen space.
 const islands=[
  [78,108,167,236,'左侧藤蔓'],[236,68,245,201,'左侧树干'],
  [432,110,225,196,'远处石拱'],[590,93,237,203,'中央高柱'],
  [821,95,211,190,'断墙'],[1002,65,211,222,'右侧树干'],
  [388,266,254,128,'近处残垣'],[1091,240,177,150,'树根']
 ]
 const stage=surface(1280,720),base=surface(1280,720),old=surface(1280,720),front=surface(1280,720)
 let plan=[],key=0
 function init(bg,arena){
  const sy=Math.round(bg.height*.72)
  base.drawImage(bg,0,0,bg.width,sy,0,-10,1280,518)
  base.drawImage(bg,0,sy,bg.width,bg.height-sy,0,508,1280,212)
  // Retain the silhouette of the two original colour islands but allow their
  // chroma to return independently of the other regions.
  const plate=base.getImageData(0,0,1280,720),d=plate.data
  for(const [x,y,w,h] of [[118,167,131,156],[1020,71,73,133]]){
   for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
    const p=(j*1280+i)*4,l=(d[p]+2*d[p+1]+d[p+2])*.25
    d[p]=l*.7+41;d[p+1]=l*.75+39;d[p+2]=l*.69+37
   }
  }
  base.putImageData(plate,0,0)
  // Only the empty section between the top bar and enemy intents is sampled.
  old.filter='brightness(1.7) saturate(.85)'
  old.drawImage(arena,0,0);old.filter='none'
  for(const [x,y,w] of [[819,446,53],[1023,463,58]]){
   front.fillStyle='#0c0c205e';front.beginPath();front.ellipse(x,y,w,6,0,0,2*Math.PI);front.fill()
  }
  front.drawImage(battleOverlay(arena).canvas,0,0)
  worlds.dark=stage.canvas
 }
 function compose(seed,style,pace,bursts){
  key=seed
  const rng=random(seed^0x6173291),pick=(lo,hi)=>lo+Math.floor(rng()*(hi-lo+1))
  let bag=[],types=[],prev=-1,prior=-1
  function draw(pool,last){
   let i=pick(0,pool.length-1)
   if(pool[i]===last&&pool.length>1)i=(i+1)%pool.length
   return pool.splice(i,1)[0]
  }
  plan=[]
  const [lo,hi]=[[44,73],[15,33],[2,10]][pace]
  for(let f=pick(6,12);f<period-30;){
   const span=pick(29,52)
   const clash=bursts.find(e=>f<e.end+5&&f+span>e.start-5)
   const end=Math.min(period-3,clash?clash.start-5:f+span)
   if(end-f>=24){
    if(!bag.length)bag=islands.map((_,i)=>i)
    if(!types.length)types=[0,1,2,3]
    const index=prev=draw(bag,prev),type=prior=style==='mix'?draw(types,prior):+style
    const [x,y,w,h,name]=islands[index]
    const dw=pick(0,48),dh=pick(0,Math.min(73,h-99))
    const area=[x+pick(0,dw),y+pick(0,dh),w-dw,h-dh]
    plan.push({start:f,end,index,name,type,area,dir:rng()<.5?-1:1,noise:pick(1,65535)})
    f=end+pick(lo,hi)
   }else f=clash?clash.end+pick(5,10):period
  }
  return plan
 }
 function fault(ev,f){
  const [x,y,w,h]=ev.area,r=random(ev.noise),t=(f-ev.start)/(ev.end-ev.start-1)
  const power=ease(t/.27)*ease((1-t)/.34),sign=ev.dir
  const cut=Math.round(w*(.22+.32*r())),step=12+Math.floor(r()*15)
  const g=stage,im=base.canvas
  if(power<=0)return
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip()
  const line=(a,b,l,alpha)=>{
   g.fillStyle='rgba(220,226,189,'+alpha+')'
   g.fillRect(a,b,l,1)
  }
  if(ev.type===0){
   // The top of a trunk shears first. Lower segments catch up, then reset.
   let y0=y,i=0
   while(y0<y+h){
    const height=8+Math.floor(r()*42),lag=.16*(y0-y)/h
    const u=ease((t-lag)/.19)*ease((1-t-(.16-lag))/.24)
    const dx=Math.round(sign*(i%3===1?-1:1)*(16+r()*45)*u)
    const start=x+Math.round((1-u)*w*.45+r()*w*.17)
    const len=Math.round((w-(start-x))*u)
    if(len>0){
     g.drawImage(im,start-dx,y0,len,height,start,y0,len,height)
     if(i%3!==0)line(start,y0,len*.74,.55*u)
     if(height>24)g.drawImage(im,start+dx*.42,y0+height-4,len,3,start,y0+height-4,len,3)
    }
    y0+=height;i++
   }
  }else if(ev.type===1){
   // Duplicate a receding column of the architecture, like a stuck interval.
   const pivot=Math.round(x+w/2),side=sign>0?pivot-step:pivot
   const reach=Math.round(power*(w/2-3))
   const top=y+Math.round(h*.10*(1-Math.sin(t*PI)))
   const bottom=y+h-1
   for(let off=0;off<reach;off+=step){
    const span=Math.min(step,reach-off),delay=off/step
    const dst=sign>0?pivot+off:pivot-off-span
    const margin=Math.floor(4*delay),height=bottom-top-2*margin
    if(height<1)continue
    g.drawImage(im,side+(sign<0?step-span:0),top,span,bottom-top,dst,top+margin,span,height)
    g.fillStyle='rgba(32,36,38,'+(.05*delay)+')';g.fillRect(dst,top+margin,span,height)
   }
   if(reach>0)line(pivot+(sign<0?-reach:0),top,reach,.5*power)
  }else if(ev.type===3){
   // A travelling refraction field, tapered on all four edges.
   const cx=x+w/2,cy=y+h*(.32+.36*t),rx=w*.5,ry=h*.5
   for(let j=y;j<y+h;j++){
    const v=(j-cy)/ry
    if(Math.abs(v)>=1)continue
    const extent=rx*Math.sqrt(1-v*v)
    const taper=Math.sin(PI*(j-y)/h)
    const bend=power*sign*Math.min(33,.49*rx)*(1-v*v)*Math.sin(4*v+3*t)*taper
    const left=cx-extent,right=cx+extent
    for(let a=Math.ceil(left);a<Math.floor(right);a+=6){
     const b=Math.min(a+6,Math.floor(right))
     const warp=p=>p+bend*(1-((p-cx)/extent)**2)**2
     const u=warp(a),v2=warp(b)
     if(v2>u)g.drawImage(im,u,j,v2-u,1,a,j,b-a,1)
    }
   }
  }else{
   // A window into the original forest. Its parallax runs against the wipe.
   const sx=55+Math.floor(r()*(1168-w)),sy=59+Math.floor(r()*Math.max(1,238-h))
   const delta=Math.round((t-.5)*44*sign)
   const height=Math.min(h,241)
   g.globalAlpha=.92*power
   for(let j=0;j<height;){
    const bh=Math.min(height-j,9+Math.floor(r()*43))
    const length=Math.round((.62+.38*r())*w*power)
    const a=sign>0?x:x+w-length
    if(length>0)g.drawImage(old.canvas,sx+a-x+delta,sy+j,length,bh,a,y+j,length,bh)
    if(j===0||r()<.24)line(a,y+j,length,.5)
    j+=bh
   }
   g.globalAlpha=power*.6
   g.drawImage(im,x+cut,y,3,h,x+cut,y,3,h)
  }
  g.restore()
 }
 function draw(f,showActors,animate){
  stage.drawImage(base.canvas,0,0)
  const ev=animate&&plan.find(e=>f>=e.start&&f<e.end)
  if(animate){
   // Reopen one small original-colour fragment at a time, on a much slower clock.
   const phase=f*TAU/720+(key%31)*.19
   for(const [x,y,w,h,theta] of [[119,168,129,154,0],[1021,72,71,131,PI]]){
    const q=ease((Math.cos(phase*3+theta)+.2)*.88)
    const d=Math.round(w*q)
    if(d>0){
     stage.globalAlpha=.76*q
     stage.drawImage(art.ruins,x*art.ruins.width/1280,(y+10)*art.ruins.height/720,d*art.ruins.width/1280,h*art.ruins.height/720,x,y,d,h)
     stage.globalAlpha=1
    }
   }
   if(ev)fault(ev,f)
  }
  if(showActors){stage.drawImage(front.canvas,0,0);display(f)}
  else ctx.drawImage(stage.canvas,0,0)
  return ev
 }
 return {names,islands,init,compose,draw}
})()
