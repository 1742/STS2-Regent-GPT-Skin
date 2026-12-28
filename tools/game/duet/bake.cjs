// Independent transparent D2 exposure sheet. Store the root under each cel.
const path=require('node:path'),fs=require('node:fs')
const src='../../../design/character/void-lord/duet-v001/'
const {pose,lerp,mix,ss}=require(src+'motion.cjs')
const {actor,createCanvas}=require(src+'ink.cjs')
const out=path.resolve(__dirname,'../../../build/duet-test/poses')
fs.mkdirSync(out,{recursive:true})
function blend(a,b,u){
 if(typeof a==='number')return mix(a,b,u)
 if(Array.isArray(a))return a.map((v,i)=>blend(v,b[i],u))
 return Object.fromEntries(Object.keys(a).map(k=>[k,blend(a[k],b[k],u)]))
}
const roots=[]
for(let f=0;f<=300;f++){
 let p=pose(Math.min(259,f))
 if(f>=260){
  const second=f>=280,a=pose(second?114:91),b=pose(second?216:59)
  let delta=a.H[0]-b.H[0]
  b.H[0]+=delta;b.C[0]+=delta;b.M[0]+=delta;b.N[0]+=delta
  for(let l of b.limbs)for(let k of ['S','B','foot','knee','elbow','hand','tip'])l[k][0]+=delta
  b.t=a.t
  if(second){b.yaw-=360;b.look-=360;b.limbs[0].angle+=720;b.limbs[1].angle+=360}
  else b.limbs[1].angle+=360
  for(let l of b.limbs)l.angle+=Math.round((a.limbs[l.i].angle-l.angle)/360)*360
  p=blend(a,b,ss((f-(second?280:260))/20))
 }
 const surface=createCanvas(600,540),c=surface.getContext('2d')
 c.translate(300,510);c.scale(.6,.6);c.translate(-p.H[0],0)
 actor(c,p)
 const data=surface.data()
 let x=600,y=540,r=0,d=0
 for(let k=3;k<data.length;k+=4)if(data[k]){
  const a=(k>>2)%600,b=Math.floor((k>>2)/600)
  x=Math.min(x,a);y=Math.min(y,b);r=Math.max(r,a);d=Math.max(d,b)
 }
 if(x===0||y===0||r===599||d===539)throw Error('clip '+f)
 x--;y--;r++;d++
 const crop=createCanvas(r-x+1,d-y+1)
 crop.getContext('2d').drawImage(surface,-x,-y)
 fs.writeFileSync(path.join(out,f+'.png'),crop.toBuffer('image/png'))
 roots.push([p.H[0],x-300,y-510,...p.limbs.flatMap(l=>[l.hand[0]-p.H[0],l.hand[1],l.tip[0]-p.H[0],l.tip[1]])].map(n=>n.toFixed(3)).join(','))
}
fs.writeFileSync(path.join(out,'poses.csv'),roots.join('\n'))
console.log(roots.length,'D2 frames')
