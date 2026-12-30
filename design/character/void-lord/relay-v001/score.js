'use strict'
const score=(()=>{
 // Card time and hit time are separate. Only the first hit drives the wrist.
 function card(code,title,start,hit,n=1,gap=0){
  const hits=Array.from({length:n},(_,i)=>hit+i*gap)
  return {code,title,start,hit,hits,end:hits.at(-1),gap}
 }
 function round(cards,end){
  const first=cards[0].hit,last=cards.at(-1).end
  cards.forEach((c,j)=>Object.assign(c,{j,who:0,noise:751+199*j+first}))
  return {count:cards.length,cards,taps:cards.map(c=>c.hit),start:cards[0].start,
   first,last,end,gap:0,target:0}
 }
 const rounds=[
  round([
   card('C','定圆',16,37),
   card('A+','椭圆反射',46,77,4,14),
   card('D','空间分区',125,164),
   card('G','洛伦兹吸引子',171,202,7,12),
   card('X','奇点',279,311)
  ],359),
  round([
   card('B','牛顿迭代',381,402,4,15),
   card('C','共弦圆',453,479),
   card('F','墨粒振动',486,519,7,10),
   card('V','涡线',585,607),
   card('X','奇点',622,642)
  ],690)
 ]
 const cards=rounds.flatMap(a=>a.cards)
 const contacts=[]
 function plan(seed,bursts){
  wanderStudy.plan(seed)
  contacts.length=0
  rounds[0].target=wanderStudy.order.at(-1)
  rounds[1].target=1
  for(const a of rounds)for(const c of a.cards){
   c.who=c.code==='X'||c.code==='V'?a.target:0
   c.hits.forEach((hit,n)=>{
    const who=c.code==='G'?[wanderStudy.order[n]]:['D','F'].includes(c.code)?[0,1]:[c.who]
    contacts.push({hit,who,n,c})
   })
  }
  const r=random(seed^0x41294f)
  events=bursts?rounds.map(a=>{
   const start=a.last+23+Math.floor(r()*8)
   return {id:'D',start,end:start+14+Math.floor(r()*3),ink:Math.floor(r()*inks.length),noise:Math.floor(r()*1e6)}
  }):[]
 }
 function active(f){
  const a=sequence.group(f)
  if(!a)return null
  const c=a.cards.findLast(c=>c.start<=f)
  const n=c.hits.filter(t=>t<=f).length
  const type=({'A+':'单体','B':'单体','D':'全体','G':'随机','F':'全体'})[c.code]||'单体'
  return {c,a,n,type,round:a===rounds[0]?1:2}
 }
 function init(){
  sequence.rounds.splice(0,sequence.rounds.length,...rounds)
  rig.init(sequence.gesture);chord.init();modes.init()
 }
 return {init,plan,rounds,cards,active,contacts}
})()
