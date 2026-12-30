'use strict'
const rules=(()=>{
 const {s}=sequence,{P,ink,red,pin,withAlpha}=studies
 const {line,star,targets}=compass
 const names=['莫比乌斯变换','圆反演','德卡斯特里奥算法','抛物线包络','等势线','Lᵖ 单位球','坐标基变换','平面对称群','庞加莱圆盘']
 const tags=['技能','防御','能力'],codes=names.map((_,i)=>'SDP'[Math.floor(i/3)]+(1+i%3))
 const routes=['定圆　→　技能　→　A+ 椭圆四段','F 墨粒七段　→　防御　→　D 空间分区','定圆　→　能力　→　D 空间分区']
 const beats=[[25,112,124,136,148],[16,22,28,34,40,46,52,132],[25,132]]
 const starts=[33,53,33],ends=[94,103,103],peaks=[62,81,73]
 const paper=surface(1280,720),layer=surface(1280,720),temp=surface(1280,720)
 const fade=layer.createLinearGradient(0,54,0,563)
 for(const [k,c] of [[0,'transparent'],[.06,'black'],[.9,'black'],[1,'transparent']])fade.addColorStop(k,c)
 const sketch={count:5,cards:[19,34,56,74,96].map(hit=>({hit})),last:128}
 const first={target:0,first:25,last:40,count:1,cards:[{start:4,hit:25,j:0,who:0}]}
 const rounds=beats.map((hits,i)=>{
  const k=i*180
  return {start:k+(i===1?0:4),end:k+178,first:k+hits[0],last:k+hits.at(-1),count:2,
   taps:[k+hits[0],k+(i===0?112:132)]}
 })
 function gesture(f,b,joint,point){
  sequence.gesture(f,b,joint,point)
  const i=Math.floor(f/180),u=f%180
  const strength=s(u,starts[i],peaks[i])*(1-s(u,peaks[i]+5,ends[i]+1))
  if(!strength)return
  const swing=Math.sin(TAU*s(u,33,95))
  const [a,v,w]=[[1-2*swing,3-9*swing,11-18*swing],[-3.7,4,-24],[-5.6,-10,-12]][i]
  const fore=(b.fore.a-b.arm.a)*180/PI,hand=(b.fingers.a-b.fore.a)*180/PI
  b.arm=joint(b.arm,666,451,a*strength)
  b.fore=joint(b.arm,728,561,fore+v*strength)
  b.fingers=joint(b.fore,832,625,hand+w*strength)
 }
 function init(){
  sequence.rounds.splice(0,sequence.rounds.length,...rounds)
  rig.init(gesture);chord.init();modes.init();skills.init();powers.init()
 }
 function plan(n,bursts){
  const r=random(n^0x621e37)
  events=bursts?rounds.map((a,i)=>{
   const start=180*i+154+Math.floor(r()*8)
   return {id:'D',start,end:start+13+Math.floor(r()*4),noise:Math.floor(r()*1e6),ink:Math.floor(r()*8)}
  }):[]
 }
 function draw(id,f,sketchOn=true,caption=true){
  const group=Math.floor(id/3),j=id%3,clock=180*group+f,tip=compass.geometry(clock,0).P
  const active=f>=starts[group]&&f<ends[group],hits=beats[group]
  const e=at(clock),stage=f<starts[group]?group===1?'F · 墨粒振动':'攻击 · 定圆':active?tags[group]+' · '+names[id]:f<hits.at(-1)+10?group?'D · 空间分区':'A+ · 椭圆反射':e?'失同步 · '+inks[e.ink][0]:'E2 待机'
  ctx.imageSmoothingQuality='high';ctx.drawImage(battle.paper.canvas,0,0)
  paper.drawImage(battle.paper.canvas,0,0)
  if(sketchOn)underdrawing.draw(paper,sketch,f)
  layer.clearRect(0,0,1280,720);layer.drawImage(paper.canvas,0,0)
  if(group!==1&&f>=4&&f<48){
   temp.clearRect(0,0,1280,720);chord.circles(temp,first,f)
   withAlpha(layer,1-s(f,33,48),()=>layer.drawImage(temp.canvas,0,0))
  }
  if(group===0){
   withAlpha(layer,s(f,32,42)*(1-s(f,84,99)),()=>skills.variants[j](layer,f,tip))
   skills.bridge(layer,f,j)
   withAlpha(layer,s(f,91,104)*(1-s(f,151,167)),()=>wanderStudy.large.reflect(layer,48+(f-112)*5/3,wanderStudy.hits[1]))
  }else{
   if(group===1)guards.draw(layer,f,j,tip)
   else powers.draw(layer,f,j,tip,paper.canvas)
   withAlpha(layer,s(f,97,111)*(1-s(f,139,157)),()=>studies.voronoi(layer,78+(f-132)*1.45,[78],paper.canvas))
  }
  const a=s(f,6,17)*(1-s(f,hits.at(-1)+2,hits.at(-1)+12))
  withAlpha(layer,a,()=>{
   if(!active){line(layer,[tip,P],red,1.6,[3,2]);pin(layer,P,red,5)}
   star(layer,tip,.12,12,2.6,red)
  })
  layer.save();layer.globalCompositeOperation='destination-in';layer.fillStyle=fade
  layer.fillRect(0,0,1280,720);layer.restore();ctx.drawImage(layer.canvas,0,0)
  for(let i=0;i<2;i++){
   const applies=h=>!i||group===1||group===2&&h===132
   const last=hits.findLast(h=>applies(h)&&h<=f)
   battle.foe(i,last===undefined?-1:f-last)
   hits.forEach((h,k)=>{if(applies(h))six.impact(ctx,targets[i],f-h,group&&h===132?1:0,k%7)})
  }
  ctx.drawImage(chord.protection.canvas,0,0);battle.actor(clock);ctx.drawImage(battle.ui.canvas,0,0)
  if(caption){
   ctx.save();ctx.fillStyle='#fff7f3';ctx.font='bold 20px Microsoft YaHei'
   ctx.fillText(codes[id]+'   '+names[id],630,34)
   ctx.font='18px Microsoft YaHei';ctx.fillStyle='#ffc2c3'
   ctx.fillText(active?tags[group]+'　'+(j+1)+' / 3':stage,907,33);ctx.restore()
  }
  return stage
 }
 return {draw,plan,init,names,codes,beats,routes,tags,starts,ends,peaks}
})()
