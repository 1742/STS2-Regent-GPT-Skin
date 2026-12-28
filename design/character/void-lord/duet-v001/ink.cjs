const {createCanvas,Path2D}=require('../../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const {add,sub,mul,perp,rot,unit,mix,lerp,polar,sat,ss,step,pulse,track,D}=require('./motion.cjs')
const {cos,sin,abs,sqrt,min,max,hypot,PI,atan2}=Math
let c
function use(ctx){c=ctx}
function group([x,y],angle,fn,sx=1,sy=sx){c.save();c.translate(x,y);c.rotate(angle*D);c.scale(sx,sy);fn();c.restore()}
function alpha(v,fn){if(v<=0)return;c.save();c.globalAlpha*=sat(v);fn();c.restore()}
function path(col,d,w=0){let p=typeof d==='string'?new Path2D(d):d;if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke(p)}else{c.fillStyle=col;c.fill(p)}}
function poly(col,...points){c.beginPath();for(const p of points)c.lineTo(...p);c.closePath();c.fillStyle=col;c.fill()}
function line(col,w,...points){c.beginPath();for(const p of points)c.lineTo(...p);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function oval(col,[x,y],a,b=a,w=0,angle=0){c.beginPath();c.ellipse(x,y,a,b,angle,0,PI*2);if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}}
function star(col,[x,y],r,h=r,mid=.22,a=0){group([x,y],a,()=>poly(col,[0,-h],[r*mid,-h*mid],[r,0],[r*mid,h*mid],[0,h],[-r*mid,h*mid],[-r,0],[-r*mid,-h*mid]))}
function ribbon(col,pts,ws){
 const off=pts.map((p,i)=>mul(perp(unit(sub(pts[min(i+1,pts.length-1)],pts[max(0,i-1)]))),ws[i]))
 poly(col,...pts.map((p,i)=>add(p,off[i])),...pts.map((p,i)=>sub(p,off[i])).reverse())
}
function band(col,a,b,w,z){const n=perp(unit(sub(b,a)));poly(col,add(a,mul(n,w)),add(b,mul(n,z)),sub(b,mul(n,z)),sub(a,mul(n,w)));oval(col,a,w);oval(col,b,z)}
function bez(a,b,m,n,t){let q=1-t;return [0,1].map(i=>a[i]*q**3+3*b[i]*q*q*t+3*m[i]*q*t*t+n[i]*t*t*t)}
const ink='#191420',shade='#2f243c',black='#100c19',white='#fff2e4',lilac='#d8c9f2',ivory='#ffdfb9',violet='#a949ff'
function knot(x,y,r){
 oval(white,[x,y],r*.83)
 group([x,y],0,()=>{for(let i=0;i<6;i++){c.rotate(PI/3);path(ink,'M-4 2 L-4 -2 Q-2 -11 5 -6 Q8 -4 6 0 L1 3',1.35)}},r/8)
}
function sword(l){
 const {hand,angle:a,depth:d}=l
 group(hand,a,()=>{
  const p=violet
  path(p,'M-31 0 L-24 -5 L-17 0 L-24 5Z M-21 -3 H20 V3 H-21 Z')
  path(ink,'M-22 -3 L-16 3 L-11 -3 L-6 3 M-22 3 L-16 -3 L-11 3 L-6 -3',.8)
  path(p,'M9 0 L19 -5 L24 -24 L29 -6 Q40 -4 46 -13 L53 -8 L94 -7 L99 7 L53 8 L46 13 Q41 4 29 6 L24 24 L19 5 Z M97 -7 L149 -5 L157 5 L102 7Z M152 -5 L198 -3 L218 0 L198 3 L160 5 Z')
  star(ink,[24,0],12,15);star(ink,[46,0],6)
  path('#dbabff','M100 -6.8 L149 -5 L150 -4.4Z M154 -4.8 L199 -2.8 L218 0 L188 -2Z')
 },d,1)
}
function sleeve(l){
 const {S,elbow:E,hand:W,i}=l
 const tone=i?ink:'#1e1729'
 band(tone,S,E,14,10);band(tone,E,W,10,8)
 let q=lerp(E,W,.65),a=sub(W,E)
 group(q,atan2(a[1],a[0])/D,()=>{
  path(white,'M-11 -13 Q-16 0 -11 13 L8 15 Q2 0 8 -15Z')
  poly(ink,[-6,-9],[0,-6],[-6,-3],[-10,-6]);poly(white,[-6,-7.5],[-2,-6],[-6,-4.5],[-8,-6])
 })
 if(!i){
  const r=sub(E,S)
  group(S,atan2(r[1],r[0])/D-90,()=>{
   path(white,'M-2 -14 Q14 -15 18 -4 L32 43 Q16 36 8 44 Q-5 34 -39 30 Q-19 16 -15 -4 Z')
   knot(-2,13,11)
  })
 }
}
function fist(l){
 const {hand,angle}=l
 group(hand,angle,()=>{
  path(ink,'M-11 -3 Q-10 -10 -5 -9 L6 -8 Q11 -7 10 -1 L9 6 Q8 10 5 8 Q3 11 0 9 Q-3 11 -5 8 Q-11 9 -10 4Z')
  poly(ink,[1,0],[7,-7],[12,-4],[9,3],[4,3])
 })
}
function leg(l,near){
 const {B,knee:K,foot:F,roll,toe}=l
 let color=near?ink:black
 band(color,B,K,24,17);band(color,K,F,17,9)
 const w=unit(sub(K,F))
 group(F,atan2(w[1],w[0])/D+90,()=>{
  path(color,'M-13 -44 L0 -35 L13 -44 L10 -1 L-10 0Z')
  path(white,'M-12 -43 L0 -34 L12 -43 L12 -38 L0 -28 L-12 -38Z M-11 -34 L0 -24 L11 -34 L10 -28 L2 -19 L2 1 H-2 V-19 L-10 -28Z')
 })
 group(F,roll*(toe<0?-1:1),()=>{
  path(color,'M-10 -7 L10 -6 Q13 9 26 19 Q35 25 34 31 H13 Q3 28 -4 11 L-6 31 H-12 L-14 7Z')
  path(white,'M-12 9 L-5 12 L-6 31 H-12Z M10 29 Q20 23 29 22 L34 27 V31 H13Z')
  star(white,[1,1],8,11,.45);star(color,[1,1],4,6,.46)
 },(toe<0?-1:1)*(.57+.43*abs(toe)),1)
}
function tail(p){
 const {H,t,sweep:q,flare}=p,fly=pulse(t,114,137,151,167),bob=sin(t*.081)*13
 const flex=q>=0?q:-q
 const pts=[],ws=[]
 // Curl crosses the boots at rest. During a launch it uncoils behind the pelvis.
 const tip=add(H,[mix(13,-303,flex),mix(258,4,flex)+bob-58*fly])
 const mid=add(H,[mix(-84,-176,flex),mix(205,-23,flex)-32*fly])
 let controls=[add(H,[-14,54]),add(H,[-114,82-132*flex]),add(H,[-186+61*flex,174-210*flex]),mid,add(H,[-9-221*flex,227-226*flex]),add(H,[46-324*flex,211-297*flex]),tip]
 const height=-H[1]
 for(let i=0;i<=50;i++){
  let u=i/50,r=i<25?0:3,a=bez(...controls.slice(r,r+4),2*u-r/3)
  a[1]=min(-12,a[1]+sin(t*.115-5*u)*u*10)
  if(q<0)a[0]=mix(a[0],H[0]+u*310,ss(-q/.63))
  pts.push(a);ws.push(17*(1-u**2.1)+.3)
 }
 ribbon(lilac,pts,ws)
 for(let i=5;i<=44;i+=3){
  let v=unit(sub(pts[i+1],pts[i-1])),n=mul(perp(v),ws[i]),a=pts[i]
  const b=add(a,mul(v,ws[i]*.68))
  poly('#7f6996',add(a,n),b,sub(a,n),sub(b,mul(v,1.7)))
 }
}
function gown(p){
 const {H,t,flare:u,yaw,limbs,lean}=p
 const low=sat((260+H[1])/120),spin=pulse(t,116,130,140,150),slip=pulse(t,189,197,201,212)
 const r=(u*.69+low*.28)*(1-slip*1.6),fan=u*(1-.7*slip),w=cos(yaw*D)
 const at=(angle,len)=>{
  let a=(angle*(1+fan*.18)+r*54+spin*21+sin(.094*t+angle*.08)*3)*D
  let v=rot([0,len],a)
  v[1]=min(v[1],-H[1]-16)
  return v
 }
 group(H,0,()=>{
  let a=at(25,195),b=at(-17,198),m=at(6,224)
  poly(ink,[-31,-5],a,at(15,179),m,at(-12,166),b,[32,1])
  for(let [j,k] of [[18,160],[-12,137],[-6,191]]){
   let v=at(j,k);star(white,v,6,8,.24,lean)
  }
 })
 const near=sin(yaw*D)>0?1:0
 leg(limbs[1-near],false)
 leg(limbs[near],true)
 group(H,0,()=>{
  const pieces=[
   [ink,[-32,-4],at(28,158),at(22,186),at(12,168),at(3,199),at(-19,178),at(-23,106),[30,-8]],
   [white,[19,0],at(-27,105),at(-24,88),at(-18,138),at(-12,69)],
   [white,[30,0],at(-10,118),at(7,220),at(-5,160),at(0,170),at(-2,76)],
   [white,[-30,-7],[-43,10],at(35,153),at(14,92),at(27,215),at(11,166),at(0,103),at(-13,61),[31,-2]],
   [ink,at(1,43),at(29,131),at(16,104)],
   [white,[-29,-4],[-20,-14],[24,-13],[31,0],[12,17],[-17,18]]
  ]
  for(let [color,...v] of pieces)poly(color,...v)
  for(let [j,k] of [[-14,119],[15,147],[-5,167]]){
   let v=at(j,k);star(white,v,6,7)
  }
 })
}
function torso(p){
 const {H,lean,yaw}=p,s=sin(yaw*D)
 group(H,lean,()=>{
  path(ink,'M-32 4 Q-20 -21 -35 -51 Q-56 -93 -33 -98 L-14 -102 L-12 -115 L13 -115 L15 -102 L34 -97 Q50 -91 35 -57 Q19 -19 33 4 L10 26Z')
  path(white,'M-27 -9 L25 -24 L27 -19 L-29 -3Z M-28 -19 L28 -6 L29 -2 L-28 -15Z')
  group([s*6,-10],0,()=>{
   poly(ink,[0,-15],[15,0],[0,15],[-15,0]);star(white,[0,0],12,12,.5);star(ink,[0,0],7,7,.5)
  })
 },1-.20*abs(s),1)
 band(ivory,lerp(p.N,p.M,.25),lerp(p.N,p.M,.7),8,8)
}
function hair(p){
 const {M,wind,t}=p
 // Whorls follow the nape. Wind changes at the root first and arrives at the ends later.
 const locks=[
  [-11,4,-24,66,-98,33,-118,99,-141,162,-177,146,-167,121,8],
  [-23,5,-28,59,-147,20,-128,105,-121,146,-179,167,-166,194,15],
  [-17,5,-27,91,-118,31,-119,119,-120,159,-169,152,-181,181,12],
  [-18,6,-47,67,-110,83,-93,136,-75,185,-149,170,-133,205,15],
  [-10,0,-5,97,-106,120,-88,158,-78,179,-111,196,-102,201,11],
  [-12,0,-16,120,-159,53,-165,92,-172,116,-152,125,-135,100,6],
  [-10,4,-18,53,-71,15,-68,41,-66,64,-105,78,-90,95,6],
  [-8,4,2,57,-25,70,-40,100,-47,121,-39,142,-26,141,9]
 ]
 for(const [i,r] of locks.entries()){
  const pts=[],ws=[],origin=M
  for(let j=0;j<=44;j++){
   let u=j/44, seg=u<.62?0:6,k=seg?(u-.62)/.38:u/.62
   const pt=m=>r.slice(seg+m,seg+m+2)
   let v=bez(pt(0),pt(2),pt(4),pt(6),k)
   let ang=(wind-36)*D+u*.10*sin(t*.091-3*u+i*.18)
   if(wind<0)ang*=.82
   v[0]+=sin(u*9+i*.67+t*.093)*u*6
   v[0]*=1-.13*p.flare
   pts.push(add(origin,rot(v,ang)))
   ws.push(r[14]*(.98+.21*sin(8*u+i))*(1-u**5))
  }
  ribbon(lilac,pts,ws)
 }
}
function head(p){
 const a=sin(p.look*D),f=cos(p.look*D),face=abs(a),dir=a<0?-1:1
 group(p.M,p.pitch,()=>{
  for(let m of [-1,1]){
   group([m*(20+face*1.5),-22],0,()=>{
    path(lilac,'M-13 -2 Q-20 -26 7 -40 Q-4 -31 9 -22 Q24 -13 11 5Z')
    path(ink,'M-13 -20 Q-7 -26 4 -26 Q7 -23 10 -21 Q-6 -22 -15 -12Z M-14 -9 Q-1 -18 15 -12 L15 0 L11 5 L-13 -2Z M-4 -32 Q0 -38 7 -40 Q2 -34 3 -30Z')
   },m*(1-.18*face),1)
  }
  oval(lilac,[-3,-2],32,34)
  path(lilac,'M-28 -12 Q-30 11 -48 8 Q-41 15 -29 13 Q-30 35 -46 45 Q-17 38 -7 12 L-6 -15Z')
  if(f<.94){
   const visibility=1-step(f,.53,.94)
   group([3,0],0,()=>{
    path(ivory,'M-17 -14 Q24 -27 27 -1 L28 8 L32 12 L29 15 L29 21 L21 31 L2 27 L-16 13 L-29 5Z')
    path(ivory,'M-10 11 L-28 4 L-14 18 L-5 17Z')
    path(lilac,'M-25 -4 Q-18 -36 8 -31 Q37 -31 37 -2 Q36 10 28 13 Q32 7 29 -1 Q27 9 18 10 Q24 6 21 -4 Q16 8 7 6 Q14 5 12 -2 Q5 8 -4 12 L3 16 Q-12 16 -15 8 L-13 -3Z')
   },visibility,1)
  }
  path(lilac,'M-2 -29 Q-18 -49 1 -50 Q15 -49 8 -41 Q10 -49 0 -47 Q-10 -44 2 -31Z M-11 -10 Q-19 13 -11 28 Q-8 41 -29 47 Q-15 39 -17 30 L-24 8Z')
  group([-11-face*3,-4],0,()=>{
   path(ink,'M-1 5 L-5 36 L5 37 L1 5Z');path(white,'M0 9 L-3 35 L3 35Z')
   oval(ink,[0,0],9.6);knot(0,0,8.5)
  })
 },dir*1.07,1.07)
}
function actor(ctx,p,opts={}){
 use(ctx)
 const [L,R]=p.limbs,t=p.t
 const behind=t<61||t>211,near=sin(p.yaw*D)>0?R:L,far=near===L?R:L
 const rearTail=t>54&&t<216
 function arm(l,blade=true){sleeve(l);if(blade&&!opts.nosword)sword(l);fist(l)}
 if(rearTail)tail(p)
 gown(p)
 if(!rearTail)tail(p)
 hair(p)
 if(!behind)arm(far)
 torso(p)
 if(behind){
  arm(R)
  group(p.M,p.pitch,()=>path(lilac,'M-22 3 Q-18 34 -66 67 Q-43 61 -30 48 L-13 20 Q-18 42 -36 55 Q-9 44 -8 12Z'))
 }
 head(p)
 if(behind)arm(L)
 else arm(near)
}
module.exports={use,group,alpha,poly,path,line,oval,star,ribbon,actor,createCanvas,ink,white,lilac,violet}
