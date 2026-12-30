'use strict'
// All construction takes place in the 1280 x 720 battle plane.
const compass=(()=>{
 const ink='#211d29',red='#d10e32',cyan='#0098ae',grey='#473c51ab'
 const hit=27,span=51
 const targets=[[817,406],[1026,427]]
 const progress=(t,a,b)=>ease((t-a)/(b-a))
 const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
 const towards=(p,q,s)=>[p[0]+(q[0]-p[0])*s,p[1]+(q[1]-p[1])*s]
 const radial=([x,y],r,a)=>[x+r*Math.cos(a),y+r*Math.sin(a)]
 function geometry(f,id){
  const m=rig.pose(f).fingers,k=205/1513,x=978,y=666
  const P=[320+k*(m.c*x-m.s*y+m.x-506),488+k*(m.s*x+m.c*y+m.y-1525)]
  const T=targets[id],slope=(T[1]-P[1])/(T[0]-P[0])
  // Intersect the normal at T with the architectural guide.
  const O=[T[0]+(T[1]-269)*slope,269],M=towards(P,O,.5)
  return {P,T,O,M,r:dist(O,T),R:dist(P,M),angle:Math.atan(slope),len:dist(P,T)}
 }
 function line(g,pts,col=ink,width=1,dash=[]){
  g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
  g.strokeStyle=col;g.lineWidth=width;g.setLineDash(dash);g.stroke()
 }
 function arc(g,p,r,a,b,col=ink,w=1,dash=[]){
  if(b-a<.0001)return
  g.beginPath();g.arc(...p,r,a,b);g.lineWidth=w;g.strokeStyle=col;g.setLineDash(dash);g.stroke()
 }
 function dot(g,p,r,col=ink){
  g.beginPath();g.arc(...p,r,0,TAU);g.fillStyle=col;g.fill()
 }
 function tri(g,a,b,c,col){
  g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...c);g.fillStyle=col;g.fill()
 }
 function mark(g,p,tag,u,dx,dy){
  if(!u)return
  g.save();g.translate(...p);g.globalAlpha*=u
  const s=12+14*(1-u)
  line(g,[[-s,0],[s,0]]);line(g,[[0,-s],[0,s]])
  dot(g,[0,0],3.3);arc(g,[0,0],s*.55,0,TAU,ink,1.15)
  g.fillStyle=ink;g.font='italic 19px Georgia, serif';g.fillText(tag,dx,dy)
  g.restore()
 }
 function star(g,p,a,s,w,col){
  g.save();g.translate(...p);g.rotate(a)
  for(let i=0;i<4;i++){
   tri(g,[0,-w],[s*(i%2?.67:1),0],[0,w],col);g.rotate(PI/2)
  }
  g.restore()
 }
 function wheel(g,p,r,a,u,fade,main){
  if(u<=0||fade>=1)return
  const from=a+TAU*fade,to=a+TAU*u,tip=radial(p,r,to)
  arc(g,p,r,from,to,main?ink:grey,main?1.95:1.1)
  for(const [lo,hi,col,w] of (main?[[.01,.36,ink,3],[.49,.74,red,2.2]]:[[.13,.38,ink,1.95],[.59,.78,grey,1.1]])){
   arc(g,p,r,Math.max(from,a+lo*TAU),Math.min(to,a+hi*TAU),col,w)
   arc(g,p,r+4,Math.max(from,a+lo*TAU),Math.min(to,a+hi*TAU),col,.65,[3,5])
  }
  if(u<1){
   line(g,[p,tip],main?'#bc183888':'#1a11287f',1)
   arc(g,p,r,Math.max(from,to-.42),to,main?red:ink,3)
   star(g,tip,to,11,2.6,main?red:ink)
   dot(g,tip,2.4,'white')
  }
 }
 function draft(g,t,geo){
  const {P,T,O,M,r,R,angle}=geo
  const fade=progress(t,33,50)
  g.save();g.globalAlpha*=1-fade
  const glint=progress(t,-1,3)*(1-progress(t,4,10))
  star(g,P,angle,32*glint,4*glint,red);dot(g,P,5*glint,ink)
  const guide=progress(t,0,7)
  line(g,[[O[0]-266*guide,269],[O[0]+211*guide,269]],grey,1.3)
  line(g,[[O[0],269-160*guide],[O[0],269+28*guide]],grey,.9,[5,4])
  line(g,[P,towards(P,O,progress(t,1,8))],grey,1.3,[8,5])
  mark(g,P,'P',progress(t,0,4),8,-15)
  mark(g,O,'O',progress(t,2,6),11,-10)
  mark(g,M,'M',progress(t,6,10),-5,-16)
  const main=progress(t,4,18),helper=progress(t,9,23)
  const start=Math.atan2(P[1]-M[1],P[0]-M[0])
  wheel(g,O,r,angle+PI/2,main,progress(t,36,49),true)
  wheel(g,M,R,start,helper,progress(t,32,46),false)
  for(let i=0;i<41;i++){
   const a=3.76+.045*i
   if(a>angle+PI/2+main*TAU||i/41<fade)continue
   line(g,[radial(O,r+4,a),radial(O,r+(i%5?8:15),a)],ink,.85)
  }
  const lock=progress(t,17,22)
  line(g,[O,towards(O,T,lock)],ink,1.4)
  if(lock>0){
   g.save();g.translate(...T);g.rotate(angle);g.globalAlpha*=lock
   const l=22*lock
   line(g,[[-l,0],[-l,-l],[0,-l]],ink,1.9)
   g.restore()
  }
  g.restore()
 }
 function strike(g,t,geo,seed){
  const {T,P,angle,len}=geo,u=t-hit
  if(t<18)return
  const lock=progress(t,18,22),debris=random(seed)
  g.save();g.translate(...T);g.rotate(angle)
  g.globalAlpha*=lock*(1-progress(t,34,44))
  const snap=progress(t,18,25)
  arc(g,[0,0],13+35*(1-snap),0,TAU,red,1.7,[8,3])
  line(g,[[0,-38],[0,27]],ink,1.35)
  line(g,[[-25,0],[25,0]],ink,1.3)
  dot(g,[0,0],4,red)
  g.font='italic 19px Georgia,serif';g.fillStyle=ink;g.fillText('T',30,-32)
  const run=progress(t,21,27),erase=progress(t,32,44)
  const head=u<0?-len*(1-run):Math.min(104+u*10,T[0]<900?138:211)
  const tail=-len*(1-erase)
  if(run>0){
   const energy=u<0?0:1-progress(u,0,8)
   const thick=2.2+energy*8
   line(g,[[tail,-2-energy*4],[head,-2-energy*4]],cyan,1.2)
   const peak=Math.min(head-1,-6)
   tri(g,[tail,0],[peak,-thick],[head,0],ink)
   tri(g,[tail,0],[head,0],[(tail+head)*.5,thick*.76],red)
   line(g,[[tail,0],[head,0]],u>=0&&u<4?'#fff':red,1.6)
   if(u<0)star(g,[head,0],0,16,4,red)
   for(let i=0;i<2;i++){
    const x=-len*.56+5*i
    if(x>tail&&x<head)line(g,[[x+3,-7],[x-3,7]],ink,1.8)
   }
  }
  if(u>=0){
   const power=1-progress(u,1,12),burst=1-progress(u,0,7)
   for(let i=0;i<42;i++){
    const a=debris()*TAU,speed=25+debris()*85,rad=9+speed*(1-Math.exp(-.19*(u+1)))
    const size=(.3+debris()*2)*power,c=i%4===1?red:ink
    const p=[1.55*rad*Math.cos(a),.72*rad*Math.sin(a)+u*u*.12]
    tri(g,p,radial(p,size*10,a),radial(p,size*1.8,a+1.6),c)
   }
   for(let i=0;i<9;i++){
    const x=debris()*len*.88,y=(debris()-.5)*37
    line(g,[[-x,y],[-x+(20+debris()*85)*power,y]],i%2?ink:red,power*1.6+.02)
   }
   arc(g,[0,0],26+40*(1-power),u*.16,u*.16+4.8,red,.2+1.2*power,[30,12,3,6])
   g.save();g.scale(1,.55)
   star(g,[0,0],-.54,92*burst,13*burst,ink)
   star(g,[0,0],0,110*burst+18*power,16*burst+3,red)
   star(g,[0,0],.12,57*burst,7*burst,'white')
   g.restore()
   dot(g,[0,0],6*power,'white')
  }
  g.restore()
  // Short graphite shavings lift from the retreating construction.
  if(t>=34){
   const q=progress(t,34,49)
   g.save();g.globalAlpha*=1-q
   for(let i=0;i<56;i++){
    const {M,R}=geo,a=debris()*TAU
    const p=radial(M,R+debris()*q*24,a)
    if(p[1]<61||p[1]>529)continue
    p[1]-=q*15
    line(g,[p,[p[0]+2+debris()*6,p[1]-debris()*3]],grey,1)
   }
   g.restore()
  }
 }
 return {hit,span,geometry,draft,strike,targets,line,arc,dot,mark,star,radial,towards,dist}
})()
