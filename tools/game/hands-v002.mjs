import fs from 'node:fs'
import {createRequire} from 'node:module'
const {createCanvas:C,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const dir='assets/character/hands/v002/'
fs.mkdirSync(dir,{recursive:true})
const sheet=C(1088,790),s=sheet.getContext('2d')
s.fillStyle='#686174';s.fillRect(0,0,1088,790)
for(const [i,name] of ['point','rock','paper','scissors'].entries()){
 const c=C(1272,3600),g=c.getContext('2d');g.scale(3,3)
 const p=(d,f)=>{g.fillStyle=f;g.fill(new Path2D(d))}
 function grad(x,y,u,v,...colors){let a=g.createLinearGradient(x,y,u,v);colors.forEach((k,j)=>a.addColorStop(j/(colors.length-1),k));return a}
 const pink='#eaa9a5',soft='#f6c6be',ivory='#fff3ee'
 // Back of a right hand. Each gesture has its own silhouette and webbing.
 const paths=[
 'M151 393 L153 309 Q151 291 122 263 L91 231 Q85 222 90 210 L101 185 Q106 175 120 174 L116 89 Q117 68 114 42 C112 14 141 11 143 38 L149 92 157 166 Q163 146 178 149 Q191 151 196 172 Q218 157 229 184 Q249 173 261 200 L273 238 Q276 252 262 269 L237 304 Q225 320 237 393Z',
 'M151 393 L153 311 Q151 299 129 280 L83 231 Q78 221 85 207 L99 178 Q106 168 121 170 L139 146 Q155 127 175 152 Q200 138 215 160 Q242 152 252 174 Q272 171 280 194 L288 231 Q289 249 268 273 L239 309 Q226 329 237 393Z',
 'M151 393 L153 315 Q151 298 126 277 L91 241 Q78 226 68 205 L38 155 C25 136 39 129 54 139 Q69 147 80 168 L113 194 Q120 197 118 182 L108 113 98 59 C94 36 119 32 124 53 L139 110 153 163 Q158 171 159 157 L161 90 166 32 C168 9 194 9 194 33 L193 92 195 157 Q199 166 202 156 L221 98 238 52 C245 32 268 39 263 61 L250 113 237 175 Q238 184 244 178 L270 147 296 110 C307 95 326 105 318 123 L297 167 273 219 Q267 259 241 299 Q225 322 237 393Z',
 'M151 393 L153 309 Q150 291 124 267 L95 234 Q88 226 90 210 L98 184 Q101 175 117 174 L101 104 90 43 C86 22 110 15 116 37 L133 98 159 167 Q163 173 166 162 L195 91 226 29 C236 10 257 19 250 40 L226 105 207 165 Q230 151 241 183 Q264 170 272 200 L280 235 Q281 251 264 271 L239 305 Q226 324 237 393Z'
 ]
 // Sleeve interior behind wrist.
 p('M76 346 Q123 318 332 380 L297 445 101 419Z','#a18ca8')
 const path=new Path2D(paths[i]);g.save();g.clip(path)
 g.fillStyle=grad(100,170,277,241,'#fbd0c6','#ffe6dc','#ffded4','#efb6b4');g.fillRect(0,0,424,420)
 p('M70 220 L127 268 170 298 177 335 251 301 248 409 114 409Z','#e6a7a459')
 p('M272 209 Q254 252 217 301 L232 351 310 257Z','#d789923f')
 p('M142 271 L156 224 158 197 165 224Z M191 262 L205 214 204 200 210 218Z','#fff6e883')
 function nail(x,y,angle,w=1){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(w,1)
  p('M-14 1 Q-8 -12 0 -8 Q12 -9 14 5 L10 36 4 16 -13 23Z','#ed9f9b54')
  p('M-9 5 Q0 -4 9 5 L8 23 Q0 28 -8 23Z','#d98f91')
  p('M-8 5 Q0 -2 8 5 L7 22 Q0 26 -7 22Z',grad(0,2,0,24,'#fff3e7','#f6b6b2','#ffd7cc'))
  p('M-6 6 L-4 15 -2 5Z',ivory)
  p('M-12 54 Q-2 57 10 52 L9 57 -6 60Z','#d5807938')
  p('M11 25 L15 8 20 145 8 158 13 105Z','#d77d803b')
  g.restore()
 }
 if(i===0)nail(128,24,-.07)
 if(i===2){nail(111,46,-.23);nail(180,22,.02);nail(251,47,.28);nail(309,109,.48,.8)
  p('M37 144 Q50 138 59 154 L54 162Z',ivory)
  p('M82 170 L119 195 124 220Z M145 140 L157 165 149 194Z M196 145 L201 158 222 112 201 187Z M236 170 L239 182 251 173 237 202Z',pink)
 }else{
  if(i===3){nail(102,30,-.26);nail(239,24,.4);p('M148 142 L162 168 177 142 164 189Z',pink)}
  p(i===1?'M83 232 L106 181 121 170 105 223 110 249Z':'M87 232 L103 187 119 174 109 218 116 253Z',pink)
  const folds=[[[157,166,39],[196,172,33],[229,184,32]],[[121,170,54],[175,152,40],[215,160,37],[252,174,31]],[],[[207,165,34],[241,183,32]]][i]
  for(let [x,y,w] of folds){
   g.save();g.translate(x,y);g.scale(w/38,1)
   p('M0 0 Q3 26 -5 54 L3 67 6 26 3 4Z','#d286894f')
   p('M1 0 Q5 25 -3 53 Q2 23 -2 4Z','#c3767e')
   p('M6 13 Q15 -1 28 5 L18 16Z','#fff3e788')
   p('M7 43 Q18 35 31 43 L25 55 14 52Z','#ef9f9555')
   p('M12 41 L23 40 17 43Z','#fff6eb')
   g.restore()
  }
 }
 g.restore()
 // Fitted plum sleeve, broad folded ivory cuff and the character's six-loop insignia.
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
 g.globalCompositeOperation='destination-in';g.fillStyle=grad(0,781,0,1140,'white','transparent');g.fillRect(0,0,424,1200)
 const out=C(424,1200);out.getContext('2d').drawImage(c,0,0,424,1200)
 fs.writeFileSync(dir+name+'.png',out.toBuffer('image/png'));s.drawImage(out,i*272,32,272,770)
}
fs.writeFileSync(dir+'preview.png',sheet.toBuffer('image/png'))
