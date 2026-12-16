import fs from 'node:fs'
import {createRequire} from 'node:module'
const {createCanvas:C,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const original='assets/character/lord/hands/v003/source/'
const dir=process.argv[3]?process.argv[3]+'/gpt_regent/hands/':'assets/character/lord/hands/v003/export/'
fs.mkdirSync(dir,{recursive:true})
const strip=await createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas').loadImage(original+'source.png')
const sheet=C(1088,790),s=sheet.getContext('2d')
s.fillStyle='#686174';s.fillRect(0,0,1088,790)
for(const [i,name] of ['point','rock','paper','scissors'].entries()){
 const c=C(1272,3600),g=c.getContext('2d');g.scale(3,3)
 const p=(d,f)=>{g.fillStyle=f;g.fill(new Path2D(d))}
 function grad(x,y,u,v,...colors){let a=g.createLinearGradient(x,y,u,v);colors.forEach((k,j)=>a.addColorStop(j/(colors.length-1),k));return a}
 p('M76 346 Q123 318 332 380 L297 445 101 419Z','#a18ca8')
 // Register each sprite at its wrist before placing it behind the shared cuff.
 const wrist=[273,811,1340,1903][i],scale=.666
 const h=g
 h.save();h.translate(195,316);h.rotate([-5,4,3,-4][i]*Math.PI/180)
 const dx=(i*543-wrist)*scale
 h.drawImage(strip,i*543,0,543,586,dx,-480*scale,543*scale,586*scale)
 h.restore()
 {
  p('M108 419 L285 438 Q275 560 300 737 L341 1200 H55 Q82 748 108 419',grad(80,0,314,0,'#45354f','#392b44','#30243c'))
  p('M107 449 L179 482 128 519 137 777 81 1100Z','#55405d')
  p('M286 457 L224 516 252 501 236 762 309 990Z','#271e34')
  p('M76 346 Q191 391 332 380 L293 454 319 493 Q201 505 84 451 L100 401Z',grad(78,353,310,470,'#fff7ec','#f8e9e4','#e1cedb'))
  p('M77 347 L173 380 100 402Z','#e8d7de')
  p('M84 451 L206 397 295 452 319 493 Q189 497 84 451Z','#fff1e9')
  p('M207 397 L293 454 331 381 264 425Z','#cbb6ce')
  p('M84 451 L145 436 119 465Z','#d4bed1')
  g.save();g.translate(249,439);g.rotate(.18);g.strokeStyle='#44324d';g.lineWidth=4.7;g.lineJoin='round'
  p(fs.readFileSync(new URL('../vector/knot.path',import.meta.url),'utf8'),'#392b43');g.restore()
 }
 g.globalCompositeOperation='destination-in';g.fillStyle=grad(0,781,0,1140,'white','transparent');g.fillRect(0,0,424,1200)
 const out=C(424,1200);out.getContext('2d').drawImage(c,0,0,424,1200)
 fs.writeFileSync(dir+name+(process.argv[3]?'.sheet':'.png'),out.toBuffer('image/png'));s.drawImage(out,i*272,32,272,770)
}
if(!process.argv[3])fs.writeFileSync('design/character/lord/hands.png',sheet.toBuffer('image/png'))
