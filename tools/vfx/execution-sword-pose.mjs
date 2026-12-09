export function swordPose(createCanvas,art,factor=1){
const rad=Math.PI/180,S=(a,b,t)=>{let u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
function part(points){
 const c=createCanvas(480,340),g=c.getContext('2d');g.translate(-1050,0);g.beginPath()
 for(let [x,y] of points)g.lineTo(x,y)
 g.closePath();g.clip();g.drawImage(art,0,0);return c
}
const body=part([[1050,0],[1300,0],[1300,74],[1291,88],[1296,98],[1340,320],[1050,337]])
const upper=part([[1280,75],[1319,72],[1319,90],[1291,90],[1280,84]])
const fore=part([[1313,71],[1349,70],[1349,89],[1313,90]])
const hand=part([[1348,71],[1365,71],[1365,85],[1348,85]])
const blade=part([[1364,58],[1518,20],[1518,65],[1364,114]])
const {sin,cos}=Math
// +x is screen right, +y is down, +z points away from the rear camera.
// Both arm segments and the sword keep their lengths through the depth sweep.
function axis(yaw,down,length){
 const a=yaw*rad,b=down*rad
 return [length*sin(a)*cos(b),length*sin(b),length*cos(a)*cos(b)]
}
const add=(a,b)=>a.map((v,i)=>v+b[i])
function joints(t){
 const wind=S(.03,.48,t),lead=S(.60,.968,t),extend=S(.63,1.01,t)
 const whip=S(.659,1.012,t),ease=S(1.015,1.39,t)
 const shoulder=[1290,82,0]
 const elbow=add(shoulder,axis(-9-22*wind+131*lead-10*ease,58+5*wind-72*lead+9*ease,26))
 const wrist=add(elbow,axis(-57-14*wind+164*extend-3*ease,32+6*wind-54*extend+9.09*ease,Math.hypot(33,4)))
 const sword=axis(-73-9*wind+173*whip-1*ease,18+4*wind-3*whip-45*S(.802,.994,t)+11.1*ease,1)
 return {shoulder,elbow,wrist,sword,lean:-2.5*wind+4.5*lead-2*ease}
}
function segment(g,img,from,to,px,py,dx,dy){
 const x=to[0]-from[0],y=to[1]-from[1]
 g.save();g.translate(from[0],from[1]);g.rotate(Math.atan2(y,x))
 g.scale(Math.hypot(x,y)/Math.hypot(dx,dy),1);g.rotate(-Math.atan2(dy,dx))
 g.drawImage(img,1050-px,-py);g.restore()
}
function pose(g,t,x,y,scale,stretch=factor){
 const {shoulder,elbow,wrist,sword,lean}=joints(t)
 g.save();g.translate(x,y+scale*1.7*sin(t*3));g.scale(scale,scale)
 g.rotate(rad*lean);g.translate(-1278,-125)
 segment(g,upper,shoulder,elbow,1290,82,26,0)
 g.fillStyle='#32263e';g.beginPath();g.arc(elbow[0],elbow[1],5,0,Math.PI*2);g.fill()
 segment(g,fore,elbow,wrist,1316,82,33,-4)
 // Blade points into the scene midway. Compress only its long axis, keeping
 // the guard and grip readable while the point passes the camera axis.
 const arm=Math.atan2(wrist[1]-elbow[1],wrist[0]-elbow[0])+.121
 const grip=[wrist[0]+9*cos(arm),wrist[1]+9*sin(arm)]
 g.save();g.translate(...grip)
 const angle=Math.atan2(sword[1],sword[0]),length=Math.hypot(sword[0],sword[1])
 g.rotate(angle)
 g.fillStyle='#4e365b';g.fillRect(-5,-1.8,Math.max(12,25*length),3.6)
 g.save();g.scale((5+143*length)/148,1)
 // Split in sword-local space just beyond the guard. Keep the grip and
 // crossguard at their original dimensions throughout the swing.
 const base=28
 if(stretch===1){
  g.rotate(14.9*rad);g.drawImage(blade,-308,-78)
 }else{
  g.save();g.beginPath();g.rect(-20,-40,base+20.3,80);g.clip()
  g.rotate(14.9*rad);g.drawImage(blade,-308,-78);g.restore()
  g.beginPath();g.rect(base-.3,-40,230,80);g.clip()
  g.translate(base,0);g.scale(stretch,1);g.translate(-base,0)
  g.rotate(14.9*rad);g.drawImage(blade,-308,-78)
 }
 g.restore();g.restore()
 g.save();g.translate(wrist[0],wrist[1]);g.rotate(arm)
 g.drawImage(hand,-299,-78);g.restore()
 // From behind, a cross-body windup is occluded by her torso and hair.
 g.drawImage(body,1050,0);g.restore()
}
return {pose,joints,add,S}
}
