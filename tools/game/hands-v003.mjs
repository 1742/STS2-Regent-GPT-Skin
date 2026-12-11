import fs from 'node:fs'
import {createRequire} from 'node:module'
const {createCanvas:C,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const original='assets/character/hands/v003/'
const regalia=process.argv.includes('--study-v005')
const dir=regalia?'assets/character/hands/v005/':original
fs.mkdirSync(dir,{recursive:true})
const strip=await createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas').loadImage(original+'source.png')
const {loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const parts='assets/character/rig/v041/parts/'
const silk=regalia?await loadImage(parts+'far_cuff.png'):null
const mantle=regalia?await loadImage(parts+'near_sleeve.png'):null
const sheet=C(1088,790),s=sheet.getContext('2d')
s.fillStyle='#686174';s.fillRect(0,0,1088,790)
for(const [i,name] of ['point','rock','paper','scissors'].entries()){
 const c=C(1272,3600),g=c.getContext('2d');g.scale(3,3)
 const p=(d,f)=>{g.fillStyle=f;g.fill(new Path2D(d))}
 function grad(x,y,u,v,...colors){let a=g.createLinearGradient(x,y,u,v);colors.forEach((k,j)=>a.addColorStop(j/(colors.length-1),k));return a}
 if(regalia){
  // The raised forearm overlaps the mantle. The source sleeve is seen from
  // underneath, so close its hidden shoulder and underside before drawing it.
  p('M117 717 Q162 686 256 710 L280 850 Q302 926 268 994 Q233 1034 176 1022 Q132 1000 112 947 Q99 886 117 842Z',grad(124,750,268,1050,'#f5d2c4','#dfb8b3','#baa1b5'))
  p('M67 889 Q113 753 157 663 L229 624 Q258 636 276 674 L330 862 Q284 819 223 861 L90 931Z','#474262')
  g.save();g.translate(64,616);g.scale(1.58,1.5)
  g.clip(new Path2D('M3 172Q35 98 82 19Q101 11 132 12L139 8 163 130 163 138Q152 132 141 133L131 154 109 153 109 143Q52 145 8 181Z'))
  g.drawImage(mantle,0,0);g.restore()
  p('M123 441 Q155 396 228 396 L263 471 Q239 547 232 639 L221 707 Q181 736 126 728 Q145 656 127 578Z',grad(124,500,235,610,'#c9b8d6','#f5eaf3','#decee4'))
  p('M131 573 Q185 548 233 503 L214 634 221 706 Q169 729 127 725 Q151 654 131 573Z','#f0e5f0')
  p('M127 726 Q173 730 221 707 L219 717 Q169 743 125 735Z','#c4b3ce')
  p('M102 414 Q164 365 235 377 Q261 380 282 400 Q277 419 250 437 L230 458 120 465Z','#9583a8')
 }
 else p('M76 346 Q123 318 332 380 L297 445 101 419Z','#a18ca8')
 // Register each sprite at its wrist before placing it behind the shared cuff.
 const wrist=[273,811,1340,1903][i],scale=.666
 const hand=regalia?C(1272,1500):null
 const h=hand?hand.getContext('2d'):g
 if(hand)h.scale(3,3)
 h.save();h.translate(195,316);h.rotate([-5,4,3,-4][i]*Math.PI/180)
 const dx=(i*543-wrist)*scale
 if(regalia){
  h.drawImage(strip,i*543,479,543,1,dx,-1,543*scale,147)
  h.drawImage(strip,i*543,0,543,480,dx,-480*scale,543*scale,480*scale)
 }else h.drawImage(strip,i*543,0,543,586,dx,-480*scale,543*scale,586*scale)
 h.restore()
 if(regalia){
  h.globalCompositeOperation='source-atop'
  h.fillStyle='#ba9685';h.fill(new Path2D('M119 357 Q182 378 260 351 L260 358 Q184 387 119 364Z'))
  h.fillStyle='#f6e1bc';h.fill(new Path2D('M119 357 Q182 378 260 351 L260 354 Q182 383 119 361Z'))
  g.drawImage(hand,0,0,424,500)
  // Keep the wrist opening small and let the folded silk fan to one side.
  p('M100 413 Q132 397 152 408 Q187 424 233 395 L263 388 Q250 415 255 445 L230 515 Q203 535 151 514 L112 464Z',grad(110,416,244,491,'#fff4fa','#f3e6f2','#d1bfdc'))
  p('M102 414 Q134 395 152 406 Q192 420 234 394 L262 387 Q247 399 234 403 Q186 430 150 412 Q126 404 102 419Z','#e7d8e8')
  g.save();g.translate(271,380);g.transform(-1.60,.18,.15,1.17,0,0)
  g.clip(new Path2D('M4 145Q13 117 25 76Q36 36 62 21L86 4 93 5 87 20Q82 44 88 58Q96 84 121 127L117 141 102 145Q112 168 104 179L87 207Q97 226 81 244L30 278 27 194Q21 172 4 153Z'))
  g.drawImage(silk,0,0);g.restore()
 }else{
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
 g.globalCompositeOperation='destination-in';g.fillStyle=grad(0,regalia?744:781,0,regalia?994:1140,'white','transparent');g.fillRect(0,0,424,1200)
 const out=C(424,1200);out.getContext('2d').drawImage(c,0,0,424,1200)
 fs.writeFileSync(dir+name+'.png',out.toBuffer('image/png'));s.drawImage(out,i*272,32,272,770)
}
fs.writeFileSync(dir+'preview.png',sheet.toBuffer('image/png'))
