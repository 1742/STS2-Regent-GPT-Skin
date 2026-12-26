const names=['均衡站立','前后错步','偏胯微屈'],desc=['双脚分担重量','后脚承重，前脚向右探出','右侧支撑，近膝放松']
const labels={head:'头部倾角',neck:'颈根',chest:'胸口',waist:'腰',hip:'骨盆',s:'近肩',e:'近肘',w:'近腕',f:'远肩',g:'远肘',u:'托手腕',a:'近髋',b:'近膝',c:'近踝',d:'远髋',h:'远膝',i:'远踝'}
function preset(j){
 const [x,t,b,c,h,i]=[
 [267,0,[246,432],[234,575],[289,432],[300,575]],
 [257,2,[236,433],[237,578],[287,429],[311,569]],
 [280,-6,[264,429],[224,567],[298,428],[292,576]]][j]
 return {head:[261,78],neck:[261,137],chest:[265,183],waist:[267+(x-267)*.35,230],hip:[x,281],s:[222,162],e:[206,235],w:[182,303],f:[302,157],g:[333,221],u:[382,157],a:[x-18,286-t],b,c,d:[x+17,286+t],h,i}
}
const poses=[0,1,2].map(preset)
function draw(k,p,rig=false,guide=true,active='',ghost=null){
 const ink='#493e67',light='#f6eeef',far='#c6bfdc',purple='#74619b',gold='#c18136',teal='#067e83'
 function path(str,fill,stroke=ink,width=1.45){
  const r=new Path2D(str)
  if(fill){k.fillStyle=fill;k.fill(r)}
  if(stroke){k.lineWidth=width;k.strokeStyle=stroke;k.stroke(r)}
 }
 function line(a,b,color=ink,width=1){path('M'+a+'L'+b,null,color,width)}
 function circle([x,y],r,fill,stroke=ink){k.beginPath();k.arc(x,y,r,0,Math.PI*2);k.fillStyle=fill;k.fill();if(stroke){k.strokeStyle=stroke;k.lineWidth=1.25;k.stroke()}}
 function at([x,y],angle,fn){k.save();k.translate(x,y);k.rotate(angle);fn();k.restore()}
 function axis(a,b){return Math.atan2(a[0]-b[0],b[1]-a[1])}
 function segment(a,b,r,R,fill,bulge=0){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1])
  at(a,axis(a,b),()=>path(`M${-r} 0 Q0 ${-2*r} ${r} 0 C${r+bulge} ${L*.37} ${R} ${L*.76} ${R} ${L} Q0 ${L+1.85*R} ${-R} ${L} C${-R} ${L*.75} ${-r-bulge} ${L*.4} ${-r} 0Z`,fill))
 }
 k.save();k.lineJoin='round';k.lineCap='round'
 if(ghost){k.save();k.globalAlpha=.34;k.drawImage(ghost,0,0,680*2/3,680);k.restore()}
 const {head,neck,chest,waist,hip,s,e,w,f,g,u,a,b,c,d,h,i}=p
 if(guide){
  k.setLineDash([3,5])
  for(const y of [137,230,286,432,575])line([120,y],[420,y],'#ded9e5')
  line([neck[0],40],[neck[0],660],gold,1.2);k.setLineDash([])
  line([151,659],[390,659],'#c4bbd4')
 }
 function leg(H,K,A,fill,rear){
  segment(H,K,24,12,fill,7)
  segment(K,A,12,8,fill,12)
  circle(K,10,fill,'#998cae')
  at(A,0,()=>{
   k.scale(rear?1:.74,1)
   path('M-8 -4 Q-10 12 -14 21 L-7 36 L-6 65 L-3 65 L0 37 Q12 47 16 66 Q22 80 48 79 Q54 75 45 69 Q28 59 23 50 L9 11 L8 -4Z',fill)
   path('M-13 17 Q3 29 14 23 L11 15 L0 19 L-10 10Z M-14 23 Q-2 24 6 37 L19 61 Q33 57 46 69 Q57 78 46 81 Q19 84 15 68 Q11 48 -1 39 L-3 66 L-7 66 L-8 38Z',purple)
   path('M16 65 Q31 78 49 75',null,'#ecd098',2)
   circle([0,20],3,'#f7d998')
  })
 }
 leg(d,h,i,far,true)
 segment(f,g,13,9,far);segment(g,u,10,6,light,3)
 at(u,0,()=>path('M-5 -3 Q1 -15 13 -18 L33 -27 Q39 -26 31 -21 L22 -16 L39 -16 L54 -24 Q60 -24 54 -19 L37 -7 Q30 -4 12 -6 L4 4Z',light))
 at(hip,Math.atan2(d[1]-a[1],d[0]-a[0]),()=>path('M-29 -32 Q-46 -6 -40 15 L-5 34 L37 17 Q43 -4 27 -32Z','#b6a6d0'))
 leg(a,b,c,light,false)
 segment(waist,hip,20,32,'#e1d8ee')
 segment(neck,chest,14,29,light)
 const off=(P,x,y)=>[P[0]+x,P[1]+y]
 path(`M${s} Q${off(neck,-9,6)} ${neck} L${f} Q${off(chest,48,2)} ${off(chest,32,18)} L${off(waist,21,2)} Q${off(waist,27,23)} ${off(hip,31,-15)} L${off(hip,5,6)} L${off(hip,-34,-17)} Q${off(waist,-23,15)} ${off(waist,-23,0)} L${off(chest,-35,10)}Z`,'#e7def2')
 path(`M${neck} L${off(chest,18,1)} L${off(waist,8,0)} L${off(hip,5,6)} L${off(waist,-13,-1)} L${off(chest,-24,1)}Z`,'#fff9f2','#ad95be')
 line(off(waist,-22,0),off(waist,20,9),gold,2)
 segment(s,e,14,9,light);segment(e,w,10,6,light,3)
 at(w,0,()=>path('M-6 -2 L-16 29 L-8 47 Q-4 51 -5 43 L-8 30 L-4 23 L-5 36 Q-1 40 0 34 L5 16 L6 1Z',light))
 for(const P of [w,u])circle(P,7,'#e8bf7c')
 const tilt=axis(head,neck)
 at(neck,tilt,()=>{
  path('M-12 8 L-9 -39 L13 -39 L11 6 L3 14Z',light)
  path('M-30 -63 Q-48 -87 -27 -102 Q-8 -106 -12 -129 Q-38 -119 -38 -105 Q-67 -80 -30 -63Z M10 -92 Q14 -118 27 -128 Q24 -113 37 -99 Q49 -78 20 -69Z','#b4a1d0')
  path('M-27 -59 Q-31 -95 4 -91 Q26 -90 25 -57 L30 -48 L24 -46 Q23 -25 15 -22 Q-4 -24 -13 -35 L-28 -40Z',light)
  path('M-39 -16 Q-27 -35 -40 -64 Q-44 -97 -8 -99 Q26 -104 30 -67 Q19 -71 10 -84 Q11 -70 -17 -55 L-12 -64 Q-23 -53 -19 -37 L-15 -14 L-27 -26Z','#d5c7ed')
  path('M-20 -50 L-49 -56 Q-22 -33 -17 -43Z',light)
  path('M-6 -54 L7 -53 Q3 -45 -6 -54Z M18 -53 L24 -54 Q22 -46 18 -53Z',ink)
  line([13,-34],[19,-35]);circle([-30,-64],8,purple);circle([-30,-64],4,'#fff5d5')
  line([-30,-56],[-30,-34],gold,2)
 })
 circle(neck,8,purple);circle(neck,4,'#fff5d5')
 if(rig){
  for(const chain of ['head neck chest waist hip','s e w','s neck f g u','hip a b c','hip d h i']){
   const keys=chain.split(' ');keys.slice(1).forEach((v,n)=>line(p[keys[n]],p[v],teal,1.6))
  }
  for(const [key,P] of Object.entries(p))circle(P,key===active?7:4.6,key===active?gold:teal,'white')
 }
 k.restore()
}
