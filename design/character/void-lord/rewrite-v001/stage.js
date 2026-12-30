'use strict'
const rewrite=(()=>{
 const {line,dot,arc,star,radial,towards:lerp}=compass
 const {s}=sequence,ink='#241f2c',red='#c00d35',ivory='#fcf9f6',gold='#ffd173'
 const names=['张量展开','维度归零','上同调残像','不相容的现实','星象仪解构','算术创世']
 const routes=['八环分离 · 共享节点 · 凸包铺纸','坐标压缩 · 单线留影 · 反向展开','褪色 · 擦除 · 指尖重绘','两版现实 · 局部错位 · 重新同步','轨道展开 · 拱券落位 · 星核归入消失点','张量铺开 · 维度归零 · 失同步 · 重建']
 const keys=[[9,22,30,38,49],[13,23,29,34,43],[15,25,33,40,48],[11,21,27,32,43],[10,20,30,39,50],[9,19,26,33,39,49]]
 const page=()=>surface(1280,720),wood=page(),proof=page(),etch=page(),scene=page(),paper=page()
 const as=surface(280,270,2),lord=surface(280,270,2),matte=surface(280,270,2),detail=surface(512,288)
 const W=1280,H=720,V=[605,393],boot=[320,488],pos=[180,246],start=30
 const opacity=(g,a,fn)=>{if(a<=0)return;g.save();g.globalAlpha*=clamp(a);fn();g.restore()}
 function fill(g,c,x=0,y=0,w=W,h=H){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function note(g,p,str,c=ink,n=21){
  g.save();g.translate(...p);g.rotate(-.047);g.font='italic '+n+'px Cambria,Georgia,serif';g.fillStyle=c;g.fillText(str,0,0);g.restore()
 }
 function pin(g,[x,y],c=red,r=6){
  line(g,[[x-r-6,y],[x+r+6,y]],c,1.4);line(g,[[x,y-r-6],[x,y+r+6]],c,1.4)
  arc(g,[x,y],r,0,TAU,c,1.5);dot(g,[x,y],2.5,c)
 }
 function glow(g,p,r,c=gold){
  if(r<.01)return
  const light=g.createRadialGradient(...p,0,...p,r)
  light.addColorStop(0,c+'f9');light.addColorStop(.2,c+'94');light.addColorStop(1,c+'00')
  g.fillStyle=light;g.fillRect(p[0]-r,p[1]-r,2*r,2*r)
 }
 const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
 // The moving stage must not contain a second copy of the fixed foreground.
 // Fill occluded rows from the contiguous scenery on either side of each run.
 function prepare(){
  battle.init();underdrawing.init()
  const hud=battleOverlay(art.arena),mask=page()
  mask.filter='blur(3px)';mask.drawImage(hud.canvas,0,0)
  const m=mask.getImageData(0,0,W,H).data
  wood.drawImage(art.arena,0,0)
  const data=wood.getImageData(0,0,W,H),d=data.data
  for(let y=53;y<H;y++){
   const offset=y*W*4
   for(let x=0;x<W;){
    if(y<60||m[offset+4*x+3]<3){x++;continue}
    const a=Math.max(0,x-2)
    while(x<W&&m[offset+4*x+3]>=3)x++
    const b=Math.min(W-1,x+1)
    for(let k=a+1;k<b;k++)for(let j=0;j<3;j++){
     const t=ease((k-a)/(b-a))
     d[offset+4*k+j]=(1-t)*d[offset+4*a+j]+t*d[offset+4*b+j]
    }
   }
  }
  for(let y=0;y<54;y++){
   const a=4*W*(109-y)
   d.copyWithin(y*4*W,a,a+4*W)
  }
  wood.putImageData(data,0,0)
  const edge=etch.createImageData(W,H),o=edge.data,r=random(22954)
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
   const i=4*(x+y*W),grad=Math.abs(d[i-4+1]-d[i+4+1])+Math.abs(d[i-4*W+1]-d[i+4*W+1])
   const a=clamp((grad-1.6)/16)*.76+((x+y)%6===0?.145:0)*(1-d[i+1]/70)
   o[i]=49;o[i+1]=37;o[i+2]=63;o[i+3]=255*(a+.049*r())
  }
  etch.putImageData(edge,0,0)
  paper.drawImage(battle.paper.canvas,0,0)
  underdrawing.draw(proof,{count:5,cards:[0,5,10,15,20].map(hit=>({hit})),last:90},62)
 }
 function gesture(f,b,joint){
  // Raise the wrist from the unsquashed Lord bind pose before the paper opens.
  const a=s(f,50,67)*(1-s(f,71,94))
  const fore=(b.fore.a-b.arm.a)*180/PI,hand=(b.fingers.a-b.fore.a)*180/PI
  b.arm=joint(b.arm,666,451,-4*a)
  b.fore=joint(b.arm,728,561,fore-10*a)
  b.fingers=joint(b.fore,832,625,hand-14*a)
 }
 async function init(){
  const img=async url=>{const im=new Image();im.src=url;await im.decode();return im}
  await Promise.all(Object.entries({E2:inputs.E2,...window.tangentInputs}).map(async ([id,url])=>art[id]=await img(url)))
  await Promise.all(astraEntry.frames.map(async p=>{[p.body,p.rings]=await Promise.all([img(p.body),img(p.rings)])}))
  rig.init(gesture);prepare()
 }
 let burst,prism
 function plan(key,allow){
  const r=random(key^0x4991a),event=(a,l)=>({start:a,end:a+l,noise:Math.floor(r()*1e6),ink:Math.floor(r()*8),id:'D'})
  burst=allow?event(139+Math.floor(r()*16),13+Math.floor(r()*5)):null
  prism=allow?event(64,13):null
  events=burst?[burst]:[]
 }
 // Work in world coordinates, using a double-resolution local matte for each outfit.
 function figures(f,t,id){
  const k=f<start?f:Math.min(65,start+Math.floor(t*.85)),{x,y,body,rings,size}=astraEntry.frames[k]
  const palm=[320+x,anchor+y],tip=compass.geometry(f,0).P
  for(const g of [as,lord,matte])g.clearRect(0,0,280,270)
  if(t<45){
   as.save();as.translate(140,anchor-pos[1])
   const a=.1365/.375
   as.drawImage(body,-688*.1365,102.5-1576*.1365,body.width*a,body.height*a)
   opacity(as,1-s(t,2,12),()=>as.drawImage(rings,x-size/2,y-size/2,size,size));as.restore()
  }
  if(t>=0){
   const sprite=rig.sprite('E',f),ev=at(f)||(id===5&&prism&&f>=prism.start&&f<prism.end?prism:null)
   lord.save();lord.translate(140,242)
   if(ev)flatLord.flash(lord,sprite,rig.sprite('D',f-2),f-ev.start,ev.end-ev.start,ev.noise,ev.ink)
   else blit(lord,sprite)
   lord.restore()
  }
  return {palm,tip}
 }
 function body(g,im=lord){g.drawImage(im.canvas,...pos,280,270)}
 function split(g,shape,shift=0){
  for(const [im,incoming] of [[as,false],[lord,true]]){
   matte.clearRect(0,0,280,270)
   matte.save();matte.translate(-pos[0],-pos[1])
   body(matte,im)
   matte.globalCompositeOperation=incoming?'destination-in':'destination-out';matte.fillStyle='#fff';matte.fill(shape)
   matte.restore()
   g.drawImage(matte.canvas,pos[0]+(incoming?shift:-shift),pos[1],280,270)
  }
 }
 function wash(g,im,c){
  matte.clearRect(0,0,280,270);matte.drawImage(im.canvas,0,0,280,270)
  matte.save();matte.globalCompositeOperation='source-in';fill(matte,c);matte.restore();body(g,matte)
 }
 function flare(g,p,t){
  const a=s(t,0,7)*(1-s(t,7,15))
  opacity(g,a,()=>{
   glow(g,p,54+39*a);star(g,p,-.14,48*a,4,ivory);star(g,p,1.46,22*a,3,ivory)
   for(let i=0;i<8;i++){
    const b=t*.049+i*PI/4
    line(g,[radial(p,30*a,b),radial(p,52*a,b)],gold,1.1)
   }
  })
 }
 const resource={s,ink,red,gold,ivory,W,H,boot,V,wood,paper,etch,proof,as,lord,matte,body,split,wash,opacity,fill,note,pin,glow,sample}
 function draw(id,f,near=false,caption=true){
  const t=f-start,g=scene,{palm,tip}=figures(f,t,id)
  g.save()
  let label
  if(t<0){g.drawImage(wood.canvas,0,0);body(g,as);label='Astra　掌星'}
  else if(t<60){
   label=entries[id](g,t,palm,tip)
   flare(g,palm,t)
  }else{
   g.drawImage(paper.canvas,0,0);body(g)
   label=at(f)?'失同步 · '+inks[at(f).ink][0]:'E2　待机'
  }
  g.restore()
  ctx.drawImage(g.canvas,0,0)
  const shadow=id===1?1-s(t,10,20)+s(t,29,33):id===5?1-s(t,21,29)+s(t,32,35):1
  opacity(ctx,shadow,()=>{ctx.fillStyle='#0b071d77';ctx.beginPath();ctx.ellipse(...boot,58,7,0,0,TAU);ctx.fill()})
  battle.foe(0,-1);battle.foe(1,-1);ctx.drawImage(battle.ui.canvas,0,0)
  if(near){
   detail.drawImage(screen,106,223,512,288,0,0,512,288)
   ctx.drawImage(detail.canvas,0,0,1280,720)
  }
  if(caption){
   ctx.save()
   if(near)fill(ctx,'#171421d9',0,0,W,50)
   ctx.fillStyle='#fffbeb';ctx.font='bold 21px Microsoft YaHei';ctx.fillText('ABCDEF'[id]+'    '+names[id],633,34)
   ctx.fillStyle='#ffc0b9';ctx.font='18px Microsoft YaHei';ctx.fillText(label,869,33);ctx.restore()
  }
  return label
 }
 return {names,routes,keys,init,plan,resource,draw}
})()
