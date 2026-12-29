'use strict'
// All parts are drawn in the actor's local frame. The masked G3 head keeps
// the original horn stripes and tassel. Limb, garment and blade silhouettes
// are rebuilt in pose space, including surfaces not visible in the idle.
const figure=(()=>{
const {add,sub,mix,rot,polar,D,torso,pulse,clamp,ramp}=duel
const {sin,cos,atan2,hypot,max,min,abs,PI}=Math
const ink='#2e202f',deep='#1c1423',shadow='#49334e',ivory='#ffeddf',lilac='#c6a3d9',mid='#b18cc2',light='#dfbff1',dim='#8b699f',skin='#ffdcc6',gold='#ffbc32',violet='#ab44ff'
let g,head
function shape(c,path,edge=null,w=.28){
 const line=typeof path==='string'?new Path2D(path):path
 if(c){g.fillStyle=c;g.fill(line)}
 if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke(line)}
}
function polygon(c,...pts){
 const q=new Path2D()
 for(const [x,y] of pts)q.lineTo(x,y)
 q.closePath();shape(c,q)
}
function oval(c,[x,y],w,h=w,angle=0){
 g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,angle,0,2*PI);g.fill()
}
function at([x,y],a,fn,sx=1,sy=1){g.save();g.translate(x,y);g.rotate(a*D);g.scale(sx,sy);fn();g.restore()}
const theta=([x,y])=>atan2(y,x)/D
function flash(c,x,y,r,k=.78){
 at([x,y],0,()=>shape(c,'M0 -1 L.19 -.21 1 0 .19 .21 0 1 -.19 .21 -1 0 -.19 -.21Z'),r*k,r)
}
function badge(x,y,r){
 at([x,y],0,()=>{
  oval(ink,[0,0],1);oval(ivory,[0,0],.78)
  for(let n=0;n<6;n++){
   g.rotate(PI/3);shape(null,'M-.42 .21 L-.42 -.16 Q-.32 -.94 .36 -.72 Q.85 -.51 .69 .06 L.15 .39',ink,.169)
  }
 },r,r)
}
function init(src){
 head=document.createElement('canvas');head.width=348;head.height=351
 const h=head.getContext('2d')
 h.translate(-283,0)
 h.clip(new Path2D('M300 0H626V328L565 324L543 303L533 314L510 337L466 338L451 323L414 326L417 296L378 270L370 262L309 261Z'))
 h.drawImage(src,0,0)
}
function sample(a,b,t){return [mix(a[0],b[0],t),mix(a[1],b[1],t)]}
function ribbon(c,points,widths,edge=null){
 const lo=[],hi=[]
 for(let i=0;i<points.length;i++){
  const v=sub(points[min(i+1,points.length-1)],points[max(0,i-1)]),d=hypot(...v)||1
  const n=[-v[1]*widths[i]/d,v[0]*widths[i]/d]
  lo.push(add(points[i],n));hi.push(sub(points[i],n))
 }
 const q=new Path2D()
 for(const [x,y] of lo.concat(hi.slice().reverse()))q.lineTo(x,y)
 q.closePath();shape(c,q,edge,.16)
 return {lo,hi}
}
const delayed=t=>torso(t<0?t+276:t)
function hair(p){
 const {N,t,pitch}=p
 const root=add(N,rot([-11,-16],pitch)),lags=Array.from({length:31},(_,i)=>delayed(t-i*.54))
 // The roots follow the skull. Successive sections trail the previous head
 // positions, with an independent travelling wave for each lock.
 for(const [id,offset,reach,drop,width,wave,paint] of [
  [0,6,34,58,10,5,dim],[1,-4,28,74,14,4,mid],[2,1,44,66,12,5,mid],
  [3,-8,52,44,6,7,'#ba94cf'],[4,-3,58,61,6,5,light],
  [5,4,33,78,7,6,light],[6,0,53,32,3.5,5,light],[7,3,32,49,5,6,lilac],
  [8,1,59,57,1.35,8,light],[9,-3,32,26,2,4,light]]){
  const line=[],widths=[]
  for(let j=0;j<=30;j++){
   const u=j/30,[oldX,oldH,oldLean,,,,k]=lags[j]
   const lagX=(oldX-p.H[0]+(sin(oldLean*D)-sin(p.lean*D))*51)*u*.41
   const lagY=(-oldH-p.H[1])*u*.44
   const bend=sin(u*PI*2.2+t*6*PI/276+id*1.57)*wave*u
   const x=-reach*(1-(1-u)**1.51)+bend+lagX-k*21*u
   const y=drop*u+offset+sin(u*9.5-t*8*PI/276+id)*u*6+lagY-k*(drop+11)*u**1.55
   line.push(add(root,[x,y]))
   widths.push(width*(.57+.63*sin(u*PI))*(1-u**2.7))
  }
  ribbon(paint,line,widths,'#65447168')
 }
}
function tail(p){
 const pts=[],ww=[],base=add(p.H,[-9,4])
 // Constant link length keeps the tail from stretching on the two teleports.
 let v=base
 const points=[v]
 for(let j=0;j<48;j++){
  const u=(j+.5)/48,s=delayed(p.t-3-13*u)[7]
  let a=152-31*u-104*u**3+sin(p.t*6*PI/276-7*u)*7+s*(36+42*u+47*u**3)
  a+=clamp((v[1]+22)/19)*min(96,68+32*u)
  a=mix(a,max(a,184+13*sin(PI*u)),ramp(-19,-12,v[1]))
  v=add(v,polar(a,2.52))
  points.push(v)
 }
 for(let j=0;j<=48;j++){
  const u=j/48
  pts.push(points[j]);ww.push((8.1+sin(PI*u)*1.1)*(1-u**2.7))
 }
 const {lo,hi}=ribbon(mid,pts,ww,dim)
 ribbon(light,pts.map((v,i)=>sample(v,hi[i],.19)),ww.map(w=>w*.79))
 for(let i=4;i<=43;i+=5){
  const n=sample(pts[i],pts[i+3],.67)
  polygon(dim,lo[i-1],n,hi[i-1],pts[i+1])
  polygon(mid,lo[i-1],lo[i+2],n)
  const d=sub(pts[i+1],pts[i-1])
  at(lo[i],theta(d),()=>shape(mid,'M-4 1 Q-4 -4 5 -4 Q2 -3 2 1Z'),ww[i]/9,ww[i]/9)
 }
}
function leg(l){
 const {hip,knee,ankle,foot,roll,i}=l
 const thigh=sub(knee,hip),calf=sub(ankle,knee),tone=i?'#f1c6af':skin
 at(hip,theta(thigh)-90,()=>{
  shape(tone,'M-8 -4 Q-10 8 -6 33 L-4.6 46 Q0 52 4.6 46 L7.8 15 Q9 1 6 -5Z','#92576c66')
  if(i){
   shape(ink,'M-8 13H8V15H-8Z')
   shape(mid,'M0 10L3 14L0 18L-3 14Z');shape(ink,'M0 12L1 14L0 16L-1 14Z')
  }
 },1,hypot(...thigh)/46)
 oval(tone,knee,4.48)
 at(knee,theta(calf)-90,()=>{
  shape(tone,'M-4.6 0Q-6 11 -4 23L-2 46H2L4.6 0Z','#975c6c55')
 },1,hypot(...calf)/46)
 at(ankle,theta(calf)-90,()=>{
  shape(ink,'M-4 -14 L0 -11L4 -14L3 1H-3Z')
  shape(lilac,'M-4.2 -15L0 -11.5L4.2 -15L4 -12L0 -8.8L-4 -12ZM-4 -10L0 -6L4 -10L4 -8L.7 -4V1H-.7V-4L-4 -8Z')
 })
 at(foot,roll,()=>{
  shape(ink,'M-7.2 -12Q-3 -14 -.8 -11 Q0 -6 5.9 -3Q8 -2 8.1 -.6 Q4 .3 -1 -.6 L-4 -5L-5 -.4H-7.2L-8.5 -9Z')
  shape(lilac,'M-4 -12L-1 -8 -4 -4 -7 -8Z M-1 -1.6Q3 -.5 8 -2L8.4 -.5Q4 .8 -1 -.2Z M-7.8 -8L-4 -5L-5 0H-7Z')
  shape(ink,'M-4 -10L-2.7 -8L-4 -6L-5.3 -8Z')
 })
}
function skirts(p,layer){
 const {H,limbs,t}=p
 const [,h,,,,,wind]=delayed(t-7),lift=wind*30
 const [rear,front]=limbs
 const r=sub(rear.ankle,H),f=sub(front.ankle,H)
 const breeze=sin(t*6*PI/276)*2
 // Panels have their own pivots. Both legs stay free to fold in the split.
 const long=clamp((h-44)/55)
 const endL=[r[0]-17-25*wind+breeze,min(-H[1]-6,r[1]+2-lift)]
 const endR=[f[0]+21+7*wind+breeze,min(-H[1]-8,f[1]-6-10*wind)]
 const co=(p)=>p.join(' ')
 at(H,0,()=>{
  if(layer===0){
   const low=min(-H[1]-9,88-11*wind)
   shape(mid,'M-15 -14L17 -15 Q20 22 '+co(endR)+' Q-10 '+(low+7)+' '+co(endL)+' Q-15 20 -15 -14Z')
   shape('#906d9f','M-6 -1 L15 6 L'+co(endR)+' L-9 '+(low-14)+'Z')
   return
  }
  for(const side of [-1,1]){
   const rear=side===-1,end=rear?endL:endR
   if(layer!==(rear?1:2))continue
   const base=[side*10,-10],d=sub(end,base),len=hypot(...d),ang=theta(d)-90
   const flare=rear?wind*16:wind*5
   at(base,ang+side*flare,()=>{
    const s=rear?1:-1
    g.scale(s,1)
    const k=rear?min(1.25,(len+4)/103):min(1.25,len/103)
    g.scale(1,k)
    shape(ivory,'M4 0 L-5 1 Q-14 38 -20 87 L-12 94 L-5 104 L6 101 L10 58 L9 13Z','#77567e83')
    shape(mid,'M-20 87L-12 94 L-4 52Z M-6 99L6 59 L5 103Z')
    shape(ink,rear?'M-13 43 L9 22L6 68L0 79L-10 98L-17 93L1 67Z M7 76L6 100L0 102Z':'M-10 44L8 34L9 89L-13 84Z')
    flash(ivory,-1,50,4.2,.69)
    if(!rear){
     g.save();g.translate(-2,74);g.rotate(.58)
     shape(null,'M-8 0C-8 -12 8 -12 8 0C8 12 -8 12 -8 0Z',ivory,.7)
     flash(ivory,0,0,4,.55);g.restore()
    }
   },.91+.1*long,1)
  }
  if(layer!==1)return
  const a=.19*p.lean+7*wind
  at([0,-11],a,()=>{
   shape(ivory,'M-9 -7L12 -7Q23 6 25 20L19 26L18 15L-7 43L-22 53L-17 12Z','#78577b77')
   shape(mid,'M-16 34L13 11L-5 41Z M19 15L25 20L19 26Z M12 -2L14 16L18 11Z M-20 27L-15 7L-1 0Z')
   shape(ink,'M-13 -6L14 -8L17 -1L9 10L-1 5L-17 17Z')
   shape(lilac,'M-17 10L13 -7L15 -4L-17 14Z')
  })
 })
}
function bodice(p){
 at(p.H,p.lean,()=>{
  shape(ink,'M-5 -58L5 -58L6 -52Q23 -49 16 -36L10 -16L16 -6 L6 1L-15 -4L-10 -17Q-37 -52 -5 -52Z')
  const x=sin(p.yaw*D)*9
  polygon(lilac,[-14,-49],[x+7,-43],[x+7,-41],[-16,-48])
  polygon(lilac,[-13,-30],[x+6,-43],[x+7,-41],[-12,-28])
  polygon(lilac,[-11,-21],[11,-18],[11,-17],[-11,-19.5])
  polygon(lilac,[-13,-10],[12,-15],[13,-13],[-14,-7])
  polygon(lilac,[x-1,-49],[x+7,-43],[x+7,-41],[x-2,-47])
  shape(lilac,'M-5 -57Q0 -57 0 -52Q1 -57 5 -57L5 -55Q2 -56 0 -47Q-2 -55 -5 -55Z')
  for(const [a,b,r] of [[0,-49,2.6],[x+6,-42,3.6],[x+3,-18,3.1],[x-5,-9,5],[x+3,-12,2.4]]){
   at([a,b],0,()=>{
    shape(lilac,'M0 -1L.86 0L0 1L-.86 0Z')
    shape(ink,'M0 -.57L.44 0L0 .57L-.44 0Z')
   },r,r)
  }
 })
}
function sleeve(l){
 const {shoulder,elbow,hand}=l
 const fore=sub(hand,elbow)
 const coat=l.i?deep:ink
 ribbon(coat,[shoulder,sample(shoulder,elbow,.5),elbow],[6.55,5.7,4.4])
 oval(coat,shoulder,6.55);oval(coat,elbow,4.4)
 ribbon(coat,[elbow,sample(elbow,hand,.33),sample(elbow,hand,.78)],[4.4,4.78,3.5])
 ribbon(skin,[sample(elbow,hand,.67),hand],[3.5,3.1])
 at(elbow,theta(fore)-90,()=>{
  const y=hypot(...fore)*.77
  at([0,y],0,()=>{
   oval(mid,[0,0],6,1.4)
   shape(ivory,'M-4.7 -7 Q0 -9 4.7 -7L6 0Q0 -2.5 -6 0Z','#87658377')
  })
 })
}
function mantle(p,l){
 const v=sub(l.elbow,l.shoulder),a=theta(v)-90
 ribbon(ivory,[add(p.N,[0,1]),l.shoulder],[1.4,7])
 at(l.shoulder,a,()=>{
  shape(ivory,'M-8 -1Q-1 -11 7 -3L11 16L-1 13L-7 18L-11 6Z','#75506866')
  shape(mid,'M-7 17L-3 11L-7 4L0 12Z M-7 0L9 6L-1 4Z M-7 -1L6 -3L1 -1Z')
  badge(-.3,4.3,3.3)
 })
}
function crown(p){
 at(p.N,p.pitch,()=>{
  shape(lilac,'M-15 -18Q-10 3 -22 13Q-14 5 -15 -18Z')
  shape(mid,'M7 -9Q21 7 12 9Q16 4 7 -4Z')
  g.drawImage(head,-29.05,-47.61,49.3,49.75)
  const s=p.wind*11
  shape(light,'M-6 -7Q-5 10 -19 16Q'+(-35-s)+' 22 '+(-14-s)+' 38Q'+(-30-s)+' 23 -16 17Q-1 13 -3 -7Z')
 })
}
function sword(l){
 const {hand,proj,angle,length,i}=l
 at(hand,angle,()=>{
  const q=proj/length,h=.55+q*.45,base=10*h
  at([base,0],0,()=>{
   const L=max(1,proj-base),edge=i?ivory:violet
   g.scale(L/105,1)
   shape(edge,'M0 -1Q5 -1 9 -4Q13 -2.4 17 -2.4L105 0L17 2.4Q13 2.4 9 4Q5 1 0 1Z','#190e22',.56)
   if(!i)shape('#d481ff','M9 -3.7L14 -2.3L99 0L13 -.65Z')
   shape('#160f1c','M5 0L9 -1L10 -2.5L11.8 -1L17 0L11.8 1L10 2.5L9 .9Z M25 -2.2L27 -2.1L31 2.1L29 2.2Z M47 -1.65L49 -1.6L52 1.5L50 1.5Z M73 -.95L74.5 -.9L76.5 .8L75.5 .8Z')
  })
  g.scale(h,1)
  shape(shadow,'M-14 -1.6H10V1.6H-14Z')
  for(let x=-11;x<=5;x+=2.4)polygon('#9862cf',[x,-1.5],[x+1.8,0],[x,1.5],[x-1.8,0])
  shape(gold,'M-12 -2.1H-11V2.1H-12Z M5 0L8 -2L10 -10L12 -2L17 0L12 2L10 10L8 2Z','#9c520d',.27)
  flash(shadow,10,0,7.75,.65);flash('#d387ff',10,0,2.1)
  shape(violet,'M-16.5 -1L-15 -2.8L-12 -2L-12 .6L-14 2.7L-16 1Z',ink)
  flash('#fff',-14,0,2)
  g.scale(1/h,1)
  at([0,0],0,()=>{
   shape(skin,'M-4 -2Q-4 -5 -1 -5L3 -5 Q5 -5 4 -2L4 1Q5 5 2 4Q-5 5 -4 0Z','#955d6c',.42)
   shape(null,'M2 4L2 .2M-.2 4L-.2 1 M-2 3L-2 1 M4 -2 Q2 -4 .2 -2','#905a6c',.32)
  },1,i?1:-1)
 })
}
function draw(ctx,p){
 g=ctx
 const [near,far]=p.limbs,front=p.t>=73&&p.t<94
 tail(p);hair(p);skirts(p,0)
 skirts(p,2);leg(far);leg(near);skirts(p,1)
 if(!front)sleeve(far)
 bodice(p)
 if(front)sleeve(far)
 mantle(p,far)
 if(!front)sword(far)
 crown(p)
 if(front)sword(far)
 sleeve(near);sword(near)
}
return {init,draw}
})()
