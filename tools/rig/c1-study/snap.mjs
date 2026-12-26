import fs from 'node:fs'
import {createRequire} from 'node:module'
const {createCanvas,loadImage,Path2D}=createRequire(import.meta.url)('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const dir='build/c1-motion/parts/',joints=JSON.parse(fs.readFileSync(0,'utf8'))
const rest=await loadImage(dir+'near.png')
const hands=await Promise.all(['pinch','release'].map(n=>loadImage('assets/character/shared/command/v007/parts/'+n+'.png')))
const c=createCanvas(1000,960),g=c.getContext('2d'),out=createCanvas(500,480),s=out.getContext('2d')
function at(p,a,fn){g.save();g.translate(...p);g.rotate(a);fn();g.restore()}
function fill(color,d){g.fillStyle=color;g.fill(new Path2D(d))}
function cut(x,y,d){g.save();g.clip(new Path2D(d));g.drawImage(rest,-x,-y,512,768);g.restore()}
const angle=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0]),base=Math.atan2(87,-24)
for(const [i,{ns:S,ne:E,nw:W}] of joints.entries()){
 const t=i/30,a=angle(S,E)-Math.atan2(94,-28),b=angle(E,W)
 function curve(...k){
  for(let n=2;n<k.length;n+=2)if(t<k[n]){
   const u=Math.max(0,(t-k[n-2])/(k[n]-k[n-2]))
   return k[n-1]+(k[n+1]-k[n-1])*u*u*(3-2*u)
  }
  return k.at(-1)
 }
 const lift=curve(.03,0,.34,1,.62,1,1.04,0)
 const lag=curve(.07,0,.41,1,.5,.99,.59,1.06,.68,1,1.08,0)
 const along=(x,y)=>[x*Math.cos(b)-y*Math.sin(b),x*Math.sin(b)+y*Math.cos(b)]
 g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,500,480)
 if(i===0||t>=1.07)g.drawImage(rest,0,0,512,768)
 else{
  at(S,a,()=>{
   fill('#594277','M-50 82L-27 69L18 76L-10 107L-40 108Z')
   cut(260,188,'M-29 -38H32L31 81L23 91L-6 101L-26 87L-53 101L-69 90Z')
   fill('#a69abe','M-50 93L-25 84L-10 81L-10 100L-18 104L-44 102Z')
  })
  // The cuff rolls with the forearm. The loose point falls behind the elbow.

  const rotation=(b-base+2*Math.PI)%(2*Math.PI)
  const bend=rotation>Math.PI?0:Math.min(1,rotation/2.64)
  const flat=Math.sin(Math.PI*bend)
  const down=curve(0,1,.17,0,.89,0,1.06,1)
  const lip=along(55-3*lift,-18-8*lift-22*down),inner=along(48+9*lift,14+10*lift)
  const rim=along(78-9*lift,-6),bottom=along(80-13*lift,13+7*lift)
  at(E,0,()=>{
   fill('#a89abe','M'+lip+'Q'+rim+' '+bottom+'L'+along(48+21*down,14+10*lift+38*down)+'L'+inner+'L0 0Z')
  })
  at(E,b,()=>{
   if(down>0){g.beginPath();g.rect(-5+43*down,-20,110,40);g.clip()}
   fill('#eab9ae','M-5 -14Q48 -14 91 -8L95 7L0 16Z')
   fill('#ffded2','M-5 -14Q48 -14 91 -8L93 6Q51 3 0 10Z')
  })
  at(E,0,()=>{
   const outer=along(69-60*bend,52-27*bend-16*flat)
   const tip=along(-5-58*bend+49*flat,-20-10*bend-47*flat-7*(lag-lift))
   const root=along(-12,18+6*bend-32*down)
   const inside=along(39+5*lift,2-9*down)
   fill('#b9aace','M'+lip+'Q'+inside+' '+inner+'L'+outer+'L'+root+'L'+tip+'Z')
   fill('#fff4eb','M'+lip+'Q'+inside+' '+inner+'L'+outer+'Q'+along(19,19-22*down)+' '+root+'L'+along(-4-49*bend+45*flat,-18-4*bend-35*flat-3*down)+'Z')
   fill('#d2c4dd','M'+along(15,6)+'L'+inner+'L'+along(37,12+6*lift)+'Z')
  })
  at(W,b,()=>{
   if(t>=.24&&t<.78){
    const release=+(t>=.48),twist=curve(.19,0,.35,.17,.46,.21,.51,-.15,.62,-.06,.84,0)
    g.save();g.translate(6,0);g.rotate(Math.PI/2+twist+.20);g.scale(-.224,.224)
    g.drawImage(hands[release],release?-54:-116,release?-284:-333);g.restore()
   }else at([0,0],-base,()=>cut(208,369,'M-8 0L7 4L10 67L-28 68Z'))
   g.fillStyle='#ffded2';g.beginPath();g.ellipse(1,0,11,7.3,0,0,Math.PI*2);g.fill()
   // Use the same painted double band as the neutral right wrist.
   g.rotate(-base)
   cut(208,369,'M-8 -1Q-2 -1 7 6L9 -5Q0 -10 -5 -10Z')
  })
 }
 s.clearRect(0,0,500,480);s.drawImage(c,0,0,500,480)
 fs.writeFileSync(dir+'snap'+i+'.png',out.toBuffer('image/png'))
}
