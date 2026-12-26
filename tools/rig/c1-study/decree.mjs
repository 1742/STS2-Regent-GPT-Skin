// Screen-space far arm for the C1 study. Upper sleeve follows the shoulder,
// bell drapes below the elbow, hand rolls separately at the bracelet.
import fs from 'node:fs'
import {createRequire} from 'node:module'
import {drawHand} from '../crush-hand.mjs'
const {createCanvas,Path2D,loadImage}=createRequire(import.meta.url)('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const joints=JSON.parse(fs.readFileSync(0,'utf8')),dir='build/c1-motion/parts/'

const rest=await loadImage(dir+'far.png')
const c=createCanvas(800,880),g=c.getContext('2d'),out=createCanvas(400,440)

function paint(col,d){g.fillStyle=col;g.fill(new Path2D(d))}
function press(k){
 // Offset the knuckles and taper four overlapping fingers in dorsal view.
 g.scale(.87+.13*k,1)
 paint('#cc8486','M-7 -8L11 -8Q22 -14 35 -8L62 2Q70 6 64 7L51 5L60 9Q64 13 57 12L46 9L51 13Q53 16 48 15L34 10Q40 17 34 16L16 7L-7 8Z')
 paint('#efb5a9','M-6 -6L26 -8L57 8Q63 12 56 11L35 4L49 12Q53 15 47 14L23 5L35 14Q37 16 33 15L16 6L-6 7Z')
 paint('#ffdbcd','M-7 -8L13 -8Q23 -13 35 -8L63 3Q69 6 63 6L35 -1Q30 3 23 3L16 5L-7 7Z')
 paint('#ffeadf','M14 -7L25 -9L44 -4L29 -6Z')
 paint('#ffe2d4','M26 0L39 2L58 10L49 8Z M23 4L35 7L46 13Z')
}
for(const [i,{fs:S,fe:E,fw:W}] of joints.entries()){
 const t=joints[i].time??i/30
 if(joints[i].skip)continue
 function q(a,b){let u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
 const raise=q(0,.43)*(1-q(.63,.8)),drop=q(.65,.81)*(1-q(1.14,1.43))
 const curl=q(.61,.687)*(1-q(.715,.787))+q(1.106,1.20)*(1-q(1.23,1.34))
 const arm=Math.atan2(E[1]-S[1],E[0]-S[0]),fore=Math.atan2(W[1]-E[1],W[0]-E[0])
 // Ease from the hanging bell into the lifted folds. The hem trails the elbow.
 const slide=q(.035,.52)*(1-q(1.18,1.68))
 const follow=q(.12,.57)*(1-q(1.245,1.68))
 const lag=q(.665,.865)*(1-q(1.14,1.52))
 const sway=(follow-slide)*.62+(drop-lag)*.37
 const active=q(0,.122)*(1-q(1.52,1.67))
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,800,880)
 g.setTransform(2,0,0,2,-500,192)
 g.save();g.translate(...S);g.rotate(arm)
 paint('#514071','M-10 -14Q15 -14 69 -20L86 11L66 27L10 17Q-18 12 -10 -14')
 paint('#72569e','M3 -13L74 -19L63 11L28 10Z')
 paint('#ecc792','M18 -15L23 -15L24 19L19 18Z')
 g.restore()
 g.save();g.translate(...E);g.rotate(fore)
 // A continuous forearm under the palm. The bangle sits above the joint.
 paint('#eab6aa','M2 -16Q46 -11 79 -8Q89 -1 78 8Q49 11 2 17Z')
 paint('#ffded2','M2 -16Q46 -11 79 -8Q86 -6 84 4Q75 8 56 5L16 11Z')
 g.restore()
 g.save();g.translate(...E)
 const b=slide, l=follow
 g.translate(4*(lag-drop),4*b-6*lag)
 g.rotate(.085*(drop-lag)+.048*Math.sin(Math.PI*q(.87,1.16)))
 const coords=(x,y)=>[x,y].join(' ')
 const crown=coords(12-4*b,-51+31*b)
 const outer=coords(42-15*b+9*lag,1+7*b)
 const tip=coords(-10-10*l+51*sway,61+7*l+8*lag-10*Math.abs(sway))
 const fold=coords(32-24*b+6*lag,21+19*l)
 const valley=coords(5-7*l,48-18*l)
 const inner=coords(-9-6*l,57-10*l)
 // The proximal edge rises with the forearm while the free corners settle later.
 paint('#584073',`M-28 -20L${crown}L${outer}L${tip}Q${-28-7*b} 18 -28 -20Z`)
 paint('#bcaed0',`M${tip}Q-24 16 ${crown}Q${44-7*b} -9 ${outer}L${fold}L${valley}L${inner}Z`)
 paint('#fff4eb',`M${tip}Q-14 2 ${crown}Q${11+6*b} -24 ${33-9*b+8*lag} ${10-3*b}L${valley}L${fold}L${inner}Z`)
 paint('#c9bad7',`M${tip}Q${-34-6*l} 25 ${crown}Q-13 -7 ${tip}Z`)
 g.globalAlpha=b
 paint('#735699',`M-26 -16L${crown}Q-21 3 ${tip}Q-34 21 -26 -16Z`)
 paint('#f1d199',`M${tip}Q-28 1 ${crown}Q-17 8 ${tip}Z`)
 g.restore()
 g.save();g.translate(...W)
 const wrist=(-14*raise+12*drop-27*curl+5*Math.sin(Math.PI*q(.74,.93)))*Math.PI/180
 g.save();g.rotate(wrist)
 if(curl>.54){g.scale(.44,.44);drawHand(g,Path2D,Math.min(1,.58+.42*curl))}
 else if(t>.7&&t<1.18)press(1-curl)
 else {
   g.save()
   g.clip(new Path2D('M-5 -5L3 4L74 -4L74 -53H-2Z'))
   g.drawImage(rest,-431,-183,512,768)
   g.restore()
 }
 g.restore()
 g.rotate(fore)
 // Bridge the two painted silhouettes with a skin-coloured, tapered wrist.
 g.beginPath();g.ellipse(-4,0,10,6.9,0,0,Math.PI*2)
 g.fillStyle='#ffded2';g.fill()
 // Carry the painted idle band in forearm coordinates, including its side shading.
 g.translate(-2*slide,0)
 g.scale(1,1.07+.04*slide)
 g.rotate(Math.atan2(68,38))
 g.translate(-431,-183)
 g.clip(new Path2D('M416 189 Q420 198 431 199 L438 185 Q429 187 425 176Z'))
 g.drawImage(rest,0,0,512,768)
 g.restore()
 const small=out.getContext('2d')
 small.clearRect(0,0,400,440);small.drawImage(c,0,0,400,440)
 if(active<1){
   // Blend only at the rest boundary and register the original wrist first.
   small.save()
   const moving=small.getImageData(0,0,400,440).data
   small.clearRect(0,0,400,440)

   small.translate(W[0]-250,W[1]+96)
   small.rotate(fore+Math.atan2(68,38))
   small.drawImage(rest,-431,-183,512,768)
   small.restore()
   const base=small.getImageData(0,0,400,440),px=base.data
   for(let p=0;p<px.length;p+=4){
     const a=px[p+3]*(1-active),b=moving[p+3]*active
     if(a+b>0)for(let k=0;k<3;k++)px[p+k]=(a*px[p+k]+b*moving[p+k])/(a+b)
     px[p+3]=a+b
   }
   small.putImageData(base,0,0)
 }
 fs.writeFileSync((process.env.C1_ARM_OUT||dir)+'decree'+i+'.png',out.toBuffer('image/png'))
}
