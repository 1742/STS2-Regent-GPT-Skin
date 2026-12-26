import fs from 'node:fs'
import {createRequire} from 'node:module'
const {createCanvas,loadImage,Path2D}=createRequire(import.meta.url)('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const src=await loadImage('build/astra-04-c1-flat-03/astra.png')
const hand=await loadImage('assets/character/astra/rig/current/parts/far_hand.png')
const cv=createCanvas(1024,1536),g=cv.getContext('2d')
g.scale(2,2)
function fill(color,d){g.fillStyle=color;g.fill(new Path2D(d))}
function cut(d){g.save();g.clip(new Path2D(d));g.drawImage(src,0,0,512,768);g.restore()}
function save(n){fs.writeFileSync('build/c1-motion/parts/'+n+'.png',cv.toBuffer('image/png'));g.clearRect(0,0,512,768)}
const skin='#ffded2',shade='#e7baaf'
fill('#a08fb5','M54 579Q112 518 185 431L226 410L210 521Q93 562 62 603L45 636Z')
cut('M0 444L173 419L198 461Q161 498 146 524L163 518L159 544Q124 563 91 584Q40 619 65 666L55 667L0 642Z')
fill('#ac9cc1','M26 599Q25 651 76 680Q53 662 60 629L52 637Z')
fill('#dacfe7','M27 602Q31 614 44 622L51 620Q49 637 52 654L32 643Q24 623 27 602')
fill('#8e7b9f','M31 641Q39 648 51 652L59 646L58 651L51 657L34 647Z')
fill('#b6a6ca','M35 648L51 657Q57 670 76 680Q48 673 35 648')
fill('#a08fb5','M55 632Q58 606 73 594Q109 552 178 515L198 506L200 526Q139 552 95 580Q62 602 58 637Z')
g.save()
g.globalCompositeOperation='destination-in'
fill('#fff','M0 388H262L214 520Q150 544 94 581C49 612 50 657 76 680H0Z')
g.restore()
save('tail')
// Hair ends are tapered beneath the near sleeve. Ear and earring stay with the head.
fill('#a899be','M238 86L282 130L292 248Q268 313 207 337Q139 365 191 410Q123 383 163 341L216 267L185 226Z')
cut('M0 125L193 68L212 79L223 109L240 95L263 100L239 111L267 125L263 162Q227 165 231 215L201 272Q134 318 130 374Q128 414 160 427L119 439L0 404Z')
fill('#bbabce','M150 306Q218 263 232 207Q231 276 163 336Q137 359 139 391Q119 345 150 306')
save('hair')
// Continuous lining behind both boots; folds can move without cutting the legs.
const lining='M145 706L204 474L297 332L412 445L426 708Q380 737 347 711Q333 701 317 714Q282 739 248 710Q233 698 212 709Q175 728 145 706Z'
fill('#a598bc',lining)
g.save()
g.clip(new Path2D(lining))
fill('#9183aa','M173 724Q232 602 276 445L232 712Z M307 731L334 481Q338 615 367 734Z')
fill('#baadd0','M250 722Q283 597 302 451Q288 613 295 722Z M350 722L351 516Q368 641 404 734Z')
fill('#afa1c6','M291 726Q293 606 302 451L316 715Z')
fill('#817499','M193 720Q217 698 231 696Q243 694 259 713Q236 701 216 716Z M299 727Q332 688 355 708Q336 702 317 722Z')
g.restore()
save('lining')
fill('#fbdace','M305 369L359 368L345 521C342 550 349 562 343 610L340 689L322 685C322 632 312 589 316 543Z')
fill(shade,'M308 372L357 397L345 517L315 563L310 481Z')
cut('M317 569L343 553L343 606L340 671L349 698L350 715L368 752L368 768H304L305 710L319 687L322 670Z')
save('farLeg')
fill(skin,'M265 369L325 367L326 496Q327 504 320 518L249 680L232 669L253 590Q259 555 289 512Q297 502 293 487Z')
cut('M276 434L323 402L325 462L292 468L283 459Z')
cut('M232 660L235 660L233 666L245 673L251 665L255 677L256 707L277 750L277 768L212 768L213 699L223 688Z')
fill(shade,'M273 425L323 395L323 406Q293 421 279 442Z')
save('nearLeg')
// Bell sleeve under the shoulder ornament.
fill('#594276','M339 206Q342 185 357 186Q371 187 383 222L407 254L377 275L354 246Z')
fill('#76599e','M350 193L378 211L396 244L374 252L354 242Z')
fill('#8868af','M358 223L374 233L388 228L374 244Z')
fill('#f1d39c','M351 202Q366 219 388 219L391 224Q369 223 350 207')
cut('M390 224L419 167L460 138L509 142L511 249L425 261Q401 286 383 312Q379 261 390 224')
fill('#c4b6d3','M383 312Q377 272 390 224Q373 253 374 294Z')
save('far')
// Side panel B. Its top stays under the waist clasp, the free edge overlaps the lower train.
// Curved facing follows the same outline as the fabric, including the turn under the fold.
const panel='M300 258C273 309 207 319 177 390C166 416 198 431 205 462Q273 390 303 301L305 267Z'
// Keep the clasp bright, let the trim fall into the side fold's shadow.
const trim=g.createLinearGradient(300,265,190,430)
trim.addColorStop(0,'#e9c997')
trim.addColorStop(.46,'#c5a794')
trim.addColorStop(1,'#ab91a0')
fill(trim,panel)
g.save()
g.clip(new Path2D(panel))
fill('#73589d','M302 265C269 318 208 328 183 392C174 415 205 430 211 459L309 398L311 266Z')
fill('#8166a9','M296 275C261 321 209 334 183 393Q196 375 221 358Q271 324 296 275')
fill('#634c88','M180 406C218 374 268 372 301 289L316 424L209 466Q208 440 180 406')
fill('#6b5292','M182 405Q237 391 275 339L206 442Z')
fill(trim,'M178 403C209 376 250 377 295 299L299 305C255 379 212 383 182 410Z')
g.restore()
cut('M292 249L308 249L310 270L302 282L307 288L302 297L306 305L299 313L291 305L297 299L297 293L291 287L297 279L297 269L291 264Z')
save('panel')
function torso(){
 fill('#735699','M267 181L295 154L340 177L355 205L345 255L370 315L222 432L200 417L240 335Q273 304 290 262L274 218Z')
 fill('#57407c','M271 190Q296 228 296 263L263 332L223 395L232 351Q268 306 286 259L268 216Z')
 fill(skin,'M254 196Q249 164 293 164L286 190L270 201Z')
 cut('M204 0H381L374 207L368 206L364 206L352 212L346 260L367 301Q378 321 384 353L409 409L465 512L508 661L503 768L366 768L363 719L380 702L352 626L377 554L331 481L356 432L327 397Q281 424 275 432L255 455L283 488L231 548L254 588L252 600L164 665L189 704L158 758H0L0 696L90 675L86 664L210 483L181 513L201 463L216 445L214 432L234 388L247 370L262 342L263 314L292 281L282 245L273 212L280 185L278 162L256 160L257 131L238 109L252 101L217 84Z')
 fill('#654788','M273 220L291 246L297 264L290 277L286 258Z')
 fill('#795da5','M228 365L277 316L219 438L205 460L193 426Z')
 // Rejoin the folded white hem beneath B and carry the facing under the lower train.
 fill('#604581','M191 410L234 385L222 439L197 465Z')
 fill('#bbaed0','M205 448L220 428L254 470Q232 501 177 531Z')
 fill('#fff3e6','M151 524L218 438L250 470Q230 494 151 524')
 fill('#f6d69e','M151 524Q225 495 248 469L252 474Q233 500 151 524')
 fill('#fff3e6','M255 453Q258 426 264 419L271 417L275 432L255 456')
}
torso();save('body')
// Remove head and front locks in the garment inspection pass.
g.save()
g.clip(new Path2D('M240 169L288 165L294 144L314 144L314 164L346 165L380 185L512 350V768H0V230Z'))
torso()
g.restore()
fill(skin,'M255 191Q252 166 292 164L287 190L270 201Z')
fill('#674986','M271 196L291 169L295 145L314 145L314 166L284 197L293 237L275 222L269 210Z')
fill('#f1d296','M271 196L294 171L298 173L273 202Z')
cut('M294 147H313V154L325 162L316 177L303 178L295 171Z')
save('dress')
for(const half of [false,true]){
 torso()
 fill('#ffe1d5','M291 97Q303 99 315 98L325 106L323 115L303 116Z M330 107L339 100L338 110L333 113L330 112Z')
 fill('#edc3b8','M298 103Q310 101 321 107Q310 105 298 103')
 if(half){
  fill('#b098bc','M301 104L320 108Q310 117 301 104 M332 108L337 106Q337 112 332 108')
  fill('#35263e','M295 101Q305 104 316 105L322 109Q307 107 302 106L297 103L301 104Z M331 109L338 104L337 107Z')
 }else{
  fill('#432e46','M294 102L300 104L297 101Q306 109 321 108Q309 112 300 106Z M331 109Q335 109 338 105L337 108Q334 111 331 109')
 }
 save(half?'half':'closed')
}
for(const open of [false,true]){
 fill(skin,'M245 207Q243 173 257 169Q271 164 278 177Q284 189 273 204L268 215L245 215Z')
 fill(shade,'M269 198Q277 191 275 180Q283 192 270 207Z')
 cut('M244 206Q262 207 274 201L277 235L283 269L264 289L255 345Q255 356 218 371L215 377L201 370L163 337Q171 326 220 293Q209 288 202 277L227 234L239 217Z')
 fill('#ad9fc1','M164 338Q180 341 207 353L201 370Z')
 fill('#ffded2','M219 336L231 339L214 373L201 369Z');cut('M219 329Q228 328 235 333L215 371L201 366Z')
 if(open){
  g.save();g.translate(209,370);g.rotate(100*Math.PI/180);g.scale(1,-1);g.drawImage(hand,-5,-31,66,39);g.restore()
 }else{
  cut('M200 368L214 373Q218 385 211 398L208 415L204 413L206 395Q194 406 200 413L209 421L209 425L201 422L202 432L200 432L190 414L188 398Z')
 }
 fill('#f1cc8d','M201 364Q208 363 216 369L214 374Q207 368 199 369Z');save(open?'openHand':'near')
}








// Wrist slots for the action study, all palms point along +X in local space.
const far=await loadImage('build/c1-motion/parts/far.png')
g.save();g.clip(new Path2D('M320 170L419 160L438 189L456 302L350 334Z'))
g.drawImage(far,0,0,512,768);g.restore()
fill(skin,'M424 180L430 173L440 182L435 188Z')
save('cuff')
for(const kind of ['pinch','release','press','point','palm']){
 g.save();g.translate(48,48)
 if(kind==='pinch'||kind==='release'){
   const im=await loadImage('assets/character/shared/command/v007/parts/'+kind+'.png')
   g.rotate(Math.PI/2);g.drawImage(im,-19,-64,kind==='pinch'?38:45,69)
 }else if(kind==='point'){
   fill(shade,'M-6 -7L35 -3L28 16L14 18L-6 8Z')
   fill(skin,'M-7 -8L14 -13L32 -12L69 -9Q73 -5 61 -4L33 -4L30 3L24 4L19 10L8 10L-6 7Z')
   fill(skin,'M1 -6Q12 -20 22 -18L33 -14L32 -10L16 -10Z')
   fill('#edbdae','M16 -2L33 -5L29 0Z')
 }else if(kind==='press'){
   fill(shade,'M-5 6L26 13L57 10L54 5L26 1Z')
   fill(skin,'M-7 -7L16 -14L34 -11L67 -2Q70 1 61 2L35 0L62 5Q66 8 54 8L26 6L18 12L-6 7Z')
   fill(shade,'M6 5L27 1L40 3L22 5L11 11Z')
 }else g.drawImage(hand,-7,-30,71,41)
 g.restore()
 const piece=createCanvas(256,224)
 piece.getContext('2d').drawImage(cv,0,0)
 fs.writeFileSync('build/c1-motion/parts/'+kind+'.png',piece.toBuffer('image/png'))
 g.clearRect(0,0,512,768)
}
import {drawHand} from '../crush-hand.mjs'
for(let i=0;i<=10;i++){
 const p=createCanvas(280,224),ctx=p.getContext('2d')
 ctx.translate(96,96);ctx.scale(.82,.82)
 drawHand(ctx,Path2D,i/10)
 fs.writeFileSync('build/c1-motion/parts/grip'+i+'.png',p.toBuffer('image/png'))
}
