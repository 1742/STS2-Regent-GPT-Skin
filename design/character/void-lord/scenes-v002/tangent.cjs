// Optional single-frame VFX study, separate from the six clean comparisons.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {createCanvas,loadImage}=require('../../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
module.exports=async function example(){
 const canvas=createCanvas(1280,720),g=canvas.getContext('2d')
 g.drawImage(await loadImage(path.join(__dirname,'C-idle.png')),0,0)
 const P=[384,374],T=[817,406],O=[T[0]+(T[1]-269)*(T[1]-P[1])/(T[0]-P[0]),269]
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
 const r=dist(T,O),M=mid(P,O),R=dist(P,O)/2
 const theta=Math.atan2(T[1]-P[1],T[0]-P[0]),angle=Math.atan2(T[1]-O[1],T[0]-O[0])
 assert.ok(Math.abs(dist(M,T)-R)<1e-5&&Math.abs(angle-theta-Math.PI/2)<1e-5)
 const tau=Math.PI*2,black='#211e27',red='#d01836'
 function line(points,ink=black,w=1,dash=[]){
  g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
  g.strokeStyle=ink;g.lineWidth=w;g.setLineDash(dash);g.stroke()
 }
 function arc([x,y],rad,a,b,ink,w=1,dash=[]){
  g.beginPath();g.arc(x,y,rad,a,b)
  g.setLineDash(dash);g.strokeStyle=ink;g.lineWidth=w;g.stroke()
 }
 function point([x,y],radius,fill){
  g.beginPath();g.arc(x,y,radius,0,tau);g.fillStyle=fill;g.fill()
 }
 function shard(points,ink){
  g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
  g.closePath();g.fillStyle=ink;g.fill()
 }
 // Restrict marking to the architecture and play field. Reserve the sword,
 // intent and health labels even at the peak of the strike.
 g.save();g.beginPath();g.rect(350,65,652,494)
 g.moveTo(799,309);g.lineTo(811,312);g.lineTo(833,331);g.lineTo(826,346)
 g.lineTo(814,340);g.lineTo(810,350);g.lineTo(795,350);g.lineTo(795,332);g.lineTo(804,330);g.closePath()
 g.rect(739,454,154,51);g.rect(949,465,46,38);g.clip('evenodd')
 line([P,O],'#2b26399a',1.2,[7,5])
 line([[613,269],[1030,269]],'#2521299a',.85)
 line([[O[0],101],[O[0],302]],'#463d4888',.8,[5,4])
 arc(M,R,0,tau,'#3c344b8a',1)
 arc(M,R+3.8,3.74,5.48,'#2a222d82',.7,[2,4])
 arc(M,R,3.62,5.41,black,1.7)
 arc(M,R,1.14,2.39,'#3926379a',1,[8,6])
 arc(O,r,0,tau,'#221f28c0',1.1)
 arc(O,r-4.5,2.77,4.53,'#463a407f',.8)
 arc(O,r+6,3.45,5.89,'#b1233a85',1,[2,5])
 arc(O,r,angle,4.06,black,2.8)
 arc(O,r,4.74,6.85,red,1.7)
 for(let k=0;k<40;k++){
  const a=3.83+k*.043
  const p=d=>[O[0]+(r+d)*Math.cos(a),O[1]+(r+d)*Math.sin(a)]
  line([p(4),p(k%5===0?14:8)],black,.85)
 }
 for(const q of [M,O]){
  point(q,3,black);arc(q,7,0,tau,black,1)
  line([[q[0]-12,q[1]],[q[0]+12,q[1]]])
  line([[q[0],q[1]-12],[q[0],q[1]+12]])
 }
 g.font='italic 17px Georgia';g.fillStyle=black
 g.fillText('O',O[0]+11,O[1]-9);g.fillText('M',M[0]-5,M[1]-15)
 g.fillText('P',P[0]+5,P[1]-13);g.fillText('T',T[0]+29,T[1]-36)
 // A straightedge stroke with a fine parallel colour separation.
 g.translate(...T);g.rotate(theta)
 const len=dist(P,T)
 line([[0,-r],[0,29]],black,1.7)
 line([[-21,0],[-21,-21],[0,-21]],black,1.6)
 line([[-len-3,-2],[163,-2]],'#00878eb0',1.2)
 shard([[-len,0],[-84,-3.3],[153,0],[-102,3.1]],black)
 shard([[-len,0],[0,-1.55],[154,0],[0,2.3]],red)
 line([[-344,5],[-267,5]],red,1.5);line([[-212,-6],[-144,-6]],black,1)
 for(let i=0;i<2;i++)line([[-250+i*5,-6],[-256+i*5,6]],black,1.6)
 arc([0,0],22,0,tau,red,1.2,[4,2])
 arc([0,0],28,-1.24,.58,black,1.7)
 for(let i=0;i<8;i++){
  g.save();g.rotate(i*Math.PI/4)
  const l=[100,24,34,19,68,17,40,24][i]
  shard([[0,-4],[l,0],[0,4]],i%2?black:red)
  g.restore()
 }
 point([0,0],6,'#fffdf9');point([0,0],2,red)
 g.restore()
 fs.writeFileSync(path.join(__dirname,'construction.png'),canvas.toBuffer('image/png'))
}
if(require.main===module)module.exports().catch(e=>{console.error(e);process.exitCode=1})
