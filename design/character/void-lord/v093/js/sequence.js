'use strict'
const sequence=(()=>{
 // (first contact, interval, number of cards, enemy). The first stroke has a longer pickup.
 const groups=[[41,27,5,0],[246,20,5,1],[439,27,1,0],[538,23,5,0]]
 const rounds=groups.map(([first,gap,count,who])=>({
  first,gap,count,who,start:first-21,last:first+gap*(count-1),
  end:first+gap*(count-1)+48
 }))
 const pin=[386,371],s=(x,a,b)=>ease((x-a)/(b-a))
 const group=f=>rounds.find(a=>f>=a.start&&f<a.end)
 function plan(key,target,bursts){
  const r=random(key^0x673240),all=[]
  events=[]
  rounds.forEach((a,i)=>{
   a.target=target==='alt'?a.who:+target
   a.cards=Array.from({length:a.count},(_,j)=>{
    const hit=a.first+a.gap*j
    return {hit,start:hit-(j?15:21),end:hit+15,who:a.target,j,noise:Math.floor(r()*1e6)}
   })
   all.push(...a.cards)
   if(!bursts)return
   const lo=a.last+20,hi=(rounds[i+1]?.start??period)-4,len=13+Math.floor(r()*5)
   const start=lo+Math.floor(r()*(hi-len-lo))
   events.push({start,end:start+len,id:'D',noise:Math.floor(r()*1e6),ink:Math.floor(r()*inks.length)})
  })
  return all
 }
 // Preserve the original idle motion under the gesture. In the last four frames
 // align the distal finger with the common pin while the elbow stays mobile.
 function gesture(f,b,joint,point){
  const a=group(f)
  if(!a)return
  const hold=s(f,a.start,a.start+9)*(1-s(f,a.last+8,a.last+23))
  if(!hold)return
  let lift=0,tap=0,sweep=0
  for(let i=0;i<a.count;i++){
   const u=f-(a.taps?.[i]??(a.first+i*a.gap))
   lift+=s(u,i?-14:-21,-7)*(1-s(u,-6,0))
   tap+=s(u,-5,0)*(1-s(u,2,8))
   sweep+=(i%2?1:-1)*s(u,-13,-8)*(1-s(u,-8,-2))
  }
  const reach=hold-tap
  b.arm=joint(b.arm,666,451,-3.6*reach-2.6*lift)
  const fore=joint(b.arm,728,561,-7*reach-8.5*lift+3*sweep)
  b.fore=fore
  b.fingers=joint(fore,832,625,-9*reach-12*lift+10*tap+6*sweep)
  const tip=point(b.fingers,978,666)
  for(const [bone,k] of [[b.arm,.12],[b.fore,.57],[b.fingers,1]]){
   bone.x+=k*tap*(506+(pin[0]-320)*1513/205-tip[0])
   bone.y+=k*tap*(1525+(pin[1]-488)*1513/205-tip[1])
  }
 }
 function geometry(who,j){
  const {targets,dist,towards}=compass,P=pin,T=targets[who],len=dist(P,T)
  const angle=Math.atan2(T[1]-P[1],T[0]-P[0]),normal=[-Math.sin(angle),Math.cos(angle)]
  const B=towards(P,T,.5),at=h=>[B[0]+normal[0]*h,B[1]+normal[1]*h]
  const h0=(269-T[1])/(2*normal[1]),O=at(0).map((x,i)=>2*(x+normal[i]*h0)-P[i])
  const height=(who?[h0,-30,16,68,127]:[h0,-101,-38,4,54])[j]
  const M=at(height)
  return {P,T,O,M,B,R:dist(P,M),r:dist(O,T),angle,len,at}
 }
 return {rounds,group,gesture,plan,geometry,s}
})()
