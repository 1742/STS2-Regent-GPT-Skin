'use strict'
const six=((study)=>{
 const {P,ink,red,white,ghost,reflect,newton,interpolate,voronoi,withAlpha,pin,fill}=studies
 const {line,arc,star,radial,dot,targets}=compass,{s}=sequence
 const variants=study?.variants??[reflect,newton,interpolate,voronoi,modes.waves,modes.chladni]
 const names=study?.names??['椭圆反射','牛顿迭代','拉格朗日插值','沃罗诺伊分区','干涉与驻波','克拉德尼图形']
 const letters=study?.letters??'ABCDEF',types=study?.types??['单体四段','群体单段','群体七段']
 const hits=study?.hits??[[48,68,88,108],[78],[48,58,68,78,88,98,108]]
 const stage=surface(1280,720),layer=surface(1280,720),mask=surface(1280,720)
 const frameCount=180
 const hud=[[0,0,1280,53],[7,54,45,46],[787,303,51,49],[980,320,83,53],[739,455,157,47],[948,475,158,28],[242,495,155,24],[0,563,1280,157]]
 const paperRun={count:5,cards:[28,39,52,67,85].map(hit=>({hit})),last:100}
 // Every pair shares one gesture and the same idle phase. A sustained card
 // has only one downstroke, even when it resolves seven times.
 function init(){
  battle.init();underdrawing.init()
  if(!study)modes.init()
  sequence.rounds.splice(0,sequence.rounds.length,...hits.map((arr,j)=>({
   start:19+frameCount*j,first:arr[0]+frameCount*j,last:arr.at(-1)+frameCount*j,
   end:136+frameCount*j,count:1,gap:0
  })))
  rig.init(sequence.gesture)
  const m=surface(1280,720)
  for(const [x,y,w,h] of hud)m.fillRect(x-2,y-2,w+4,h+4)
  mask.filter='blur(5px)';mask.drawImage(m.canvas,0,0)
  mask.filter='none';mask.drawImage(m.canvas,0,0)
  mask.globalCompositeOperation='source-in';mask.drawImage(battle.paper.canvas,0,0)
 }
 function plan(n,bursts){
  const r=random(n^0x2df31),out=[]
  if(bursts)for(let i=0;i<hits.length;i++){
   const start=i*frameCount+142+Math.floor(r()*11)
   out.push({start,end:start+13+Math.floor(r()*5),ink:Math.floor(r()*8),noise:Math.floor(r()*1e6),id:'D'})
  }
  events=out
 }
 function impact(g,p,u,id,n){
  if(u< -5||u>10)return
  const power=1-s(u,0,8),q=s(u,-5,0),r=random(914+n*31+id*175)
  withAlpha(g,q*power,()=>{
   const w=20+21*(1-q)+24*(1-power)
   arc(g,p,w,0,TAU,red,1.9,[13,4,3,4])
   if(u<0){pin(g,p,red);return}
   const a=[-.6,.45,.17,-.23,.6,-.34,.2][n]
   for(let j=0;j<21;j++){
    const t=r()*TAU,k=1-power
    const v=radial(p,(9+k*50)*(.68+r()*.68),t)
    fill(g,[v,radial(v,(7+r()*25)*power,t),radial(v,2.3*power,t+1.5)],j%4===0?red:ink)
   }
   star(g,p,a,(id===1?93:64)*power,12*power,ink)
   star(g,p,a+.34,55*power,11*power,red)
   star(g,p,a,41*power,6*power,white)
  })
 }
 function draw(f,id,sketch=true,caption=false){
  const pair=id>>1,clock=f+pair*frameCount,arr=hits[pair],last=arr.at(-1),e=at(clock)
  const x=arr.findLastIndex(hit=>hit<=f)
  const active=s(f,16,28)*(1-s(f,last+6,last+28))
  ctx.imageSmoothingQuality='high';ctx.drawImage(battle.paper.canvas,0,0)
  stage.clearRect(0,0,1280,720)
  if(sketch)underdrawing.draw(stage,paperRun,f)
  if(active){
   layer.clearRect(0,0,1280,720)
   if(variants[id]===voronoi){
    stage.save();stage.globalCompositeOperation='destination-over';stage.drawImage(battle.paper.canvas,0,0);stage.restore()
    voronoi(layer,f,arr,stage.canvas)
   }else{
    variants[id](layer,f,arr)
   }
   const tip=compass.geometry(clock,0).P
   line(layer,[tip,P],red,1.5,[3,2]);pin(layer,P,red,6);star(layer,tip,.12,11,2.2,red)
   stage.save();stage.globalAlpha=active;stage.drawImage(layer.canvas,0,0);stage.restore()
  }
  stage.save();stage.globalCompositeOperation='destination-in'
  const fade=stage.createLinearGradient(0,55,0,563)
  for(const [p,c] of [[0,'transparent'],[.07,'black'],[.91,'black'],[1,'transparent']])fade.addColorStop(p,c)
  stage.fillStyle=fade;stage.fillRect(0,0,1280,720);stage.restore()
  ctx.drawImage(stage.canvas,0,0)
  for(let i=0;i<2;i++){
   const applies=n=>study?study.target(pair,n)===i:pair!==0||i===0
   const lastHit=arr.findLastIndex((h,n)=>h<=f&&applies(n))
   battle.foe(i,lastHit<0?-1:f-arr[lastHit])
   arr.forEach((h,n)=>{if(applies(n))impact(ctx,targets[i],f-h,study?0:pair,n)})
  }
  ctx.drawImage(mask.canvas,0,0)
  battle.actor(clock)
  ctx.drawImage(battle.ui.canvas,0,0)
  if(caption){
   ctx.save();ctx.fillStyle='#f7efee';ctx.font='bold 21px Microsoft YaHei'
   ctx.fillText(letters[id]+'   '+names[id],644,34)
   ctx.font='18px Microsoft YaHei';ctx.fillStyle='#f4d0cf'
   ctx.fillText(types[pair]+'    '+(x+1)+' / '+arr.length,914,33);ctx.restore()
  }
  return e?'失同步 · '+inks[e.ink][0]:f<18||f>=147?'E2 待机':f<arr[0]?'起笔':f>last+9?'收笔 · 草稿淡出':'命中 '+(x+1)+' / '+arr.length
 }
 return {draw,plan,init,letters,names,types,hits,frameCount,hud,impact}
})(window.wanderStudy)
