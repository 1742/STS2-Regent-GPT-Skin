// Coordinates in the 512 × 768 tracing view of battle/v016.
export const joints={
 hip:[278,322],spine:[284,283],chest:[281,224],neck:[286,180],head:[289,155],
 lock:[268,151],cape:[312,207],near_upper:[239,221],near_elbow:[226,300],near_hand:[198,397],
 far_upper:[315,222],far_elbow:[341,300],far_hand:[403,275],
 hair1:[246,147],hair2:[208,233],hair3:[149,313],hair4:[124,385],
 tail1:[173,460],tail2:[111,522],tail3:[68,591],tail4:[74,657],
 left_panel:[245,356],left_tip:[188,535],right_panel:[330,345],right_tip:[379,536],
 near_leg:[224,570],near_foot:[219,681],far_leg:[318,429],far_foot:[302,681]
};
export const contours={
 lock:'M263 144 Q270 175 266 200 C260 228 215 230 211 269 C208 293 232 310 255 296 C223 306 210 276 236 246 C263 225 285 221 274 149Z',
 head:'M192 0H361V153L330 155 320 147 309 167 271 154 247 143 195 134Z',
 near_hand:'M192 397L205 401 209 425 205 446 201 430 197 442 203 458 199 464 182 446 181 426Z',
 near_cuff:'M189 364Q208 364 226 376L217 409Q198 395 176 401Z',
 near_sleeve:'M217 289L242 300 220 377Q209 367 196 366Z',
 near_upper:'M229 201L252 216 246 256 238 305 214 297 221 222Z',
 cape:'M310 201L331 193 385 269 346 288 327 287 324 269 297 276Z',
 far_hand:'M397 271L416 244 474 238 478 262 437 276 414 273 398 287Z',
 far_cuff:'M374 277L405 257 416 280 413 311 381 321Q369 307 374 277Z',
 far_sleeve:'M335 284L378 278 379 312 337 322Z',
 far_upper:'M307 215L345 249 349 314 326 323 308 272Z',
 bodice:'M273 146L301 158 295 183 320 205 329 305 333 326 276 372 251 340 224 367 223 213 274 181Z',
 hair:'M0 0H366V204L324 203 307 199 252 222 238 301 207 378 179 436 148 458 116 453 0 458Z',
 tail:'M0 459L126 459 151 441 196 425 201 460 170 526 96 599 107 681 129 714H0Z',
 near_boot:'M203 665L235 670 232 768H198Z',
 far_boot:'M285 667L315 669 343 768H280Z',
 near_leg:'M211 618L242 599 228 681 211 676Z',
 far_leg:'M299 451L346 395 351 418 319 543 310 681 292 681 283 565 299 482Z',
 left_panel:'M103 645L205 390 270 345 277 366 316 384 275 473 300 505 267 600 233 627 184 744 145 708 153 674 109 649Z',
 right_panel:'M331 325L512 333V768H348L348 667 394 646 350 428Z',
 lining:'M0 0H512V768H0Z'
};
export function refine(x,y,r,b,n){
 if(y>152&&y<202&&x>298&&x<336&&b>r)return 'hair';
 if(y>246&&y<275&&x>352&&x<385&&r>110)return 'cape';
 if(y>=398&&y<464&&x>175&&x<224){
  if(x>180&&x<210&&r-b>33)return 'near_hand';
  if(y<409&&n==='near_cuff')return n;
  if(x>224-(y-386)*.375)return 'left_panel';
  return y>436+(184-x)*.92?'tail':'hair';
 }
 if(y>225&&y<306&&x>209&&x<252){
  if(r>199&&b>=r-5)return 'lock';
  if(n==='lock')return r<130?(y>297?'near_sleeve':'near_upper'):'hair';
 }
 if(y>440&&y<712&&x<200){
  if(y<436+(184-x)*.92&&y<462&&x>125)return 'hair';
  const edge=y<468?184:y<526?191-(y-468)*.36:y<610?171-(y-526)*.81:106+Math.max(0,y-675)*.56;
  return x<edge?'tail':'left_panel';
 }
 if(y>680&&x>=145&&x<196)return 'left_panel';
 if(y>651&&x>=348)return 'right_panel';
 if(y>307&&y<332&&x>322&&x<338)return 'bodice';
 if(x>398&&y>238&&y<291)return r-b>15||x>415?'far_hand':'far_cuff';
 return n;
}
export const fills={
 bodice:[['#382c41','M224 220L280 177 317 208 322 309 226 357Z'],['#f7cbbb','M275 149H294V174H275Z']],
 hair:[['#b09bbd','M176 371L223 380 201 457 176 443Z'],['#b7a4c3','M226 115L304 140 315 199 212 290Z']],
 near_upper:[['#382d41','M222 278L242 280 235 313 214 310Z']],
 near_sleeve:[['#382d41','M203 344L227 353 218 386 193 376Z']],
 far_upper:[['#372c40','M315 237L345 272 355 306 333 317Z']],
 far_sleeve:[['#372c40','M360 286L392 279 391 307 362 313Z']],
 lining:[['#392e43','M252 351L327 338 387 633 175 670Z']],
 left_panel:[['#fae6da','M192 437L239 375 206 493 171 506Z']],
 tail:[['#baa7c6','M128 481L185 436 198 463 142 521Z']]
};
// Cover the open lashes and paint two separate eyelid poses in source coordinates.
export function lids(C,add,Path){
 for(const half of [true,false]){
  const c=C(132,60),g=c.getContext('2d');g.translate(-531,-222);
  for(const [mask,lash,iris] of [
   ['M540 232Q573 231 599 240L611 256 600 269 562 266Z','M548 248Q577 266 607 255Q582 273 555 255Z','M571 250L596 254Q590 266 575 261Z'],
   ['M627 261Q636 246 659 249L646 275 630 275Z','M628 266Q640 269 655 257Q644 273 628 266Z','M633 263L645 260Q642 273 635 271Z']
  ]){
   g.fillStyle='#ffdbcf';g.fill(new Path(mask));
   if(half){g.fillStyle='#917ba7';g.fill(new Path(iris));g.save();g.translate(0,-6)}
   g.fillStyle='#35283f';g.fill(new Path(lash));if(half)g.restore();
  }
  add(half?'half':'closed','head',c,531,222,'lids');
 }
}
export function motion(wave){
 wave('chest','translate',8);wave('chest','rotate',.46,.35);
 wave('neck','translate',1.6,-.38);wave('head','rotate',.85,-.64);
 wave('lock','rotate',.65,-1.2);wave('cape','rotate',.9,-.55);
 wave('near_upper','rotate',.48,-.55);wave('near_elbow','rotate',-.35,-.8);wave('near_hand','rotate',1.4,-1.1);
 wave('far_upper','rotate',.8,.12);wave('far_elbow','rotate',3.8,-.42);wave('far_hand','rotate',-2.5,-.9);
 for(let i=1;i<=4;i++){
  wave('hair'+i,'rotate',.32+i*.26,-i*.55);
  wave('tail'+i,'rotate',.55+i*.55,-i*.52,1);
 }
 for(const [n,a,p] of [['left_panel',.6,-.7],['left_tip',1,-1.2],['right_panel',-.6,-.9],['right_tip',-.85,-1.45],['curl',2,-2.6],['fringe',1,-1.7]])wave(n,'rotate',a,p);
}

// Reassign disconnected scraps to the surrounding piece. Keep the largest
// connected island of each tracing as a seed and grow only inside the art.
export function reconnect(owner,W){
 const seen=new Uint8Array(owner.length),seeds=new Map(),large=[],dirs=[1,-1,W,-W];
 for(let k=0;k<owner.length;k++){
  const id=owner[k];if(id<0||seen[k])continue;
  const q=[k];seen[k]=1;
  for(let i=0;i<q.length;i++)for(const d of dirs){
   const j=q[i]+d;if(!seen[j]&&owner[j]===id){seen[j]=1;q.push(j)}
  }
  if(q.length>350)large.push(q);
  if(q.length>(seeds.get(id)?.length||0))seeds.set(id,q);
 }
 const q=[];seen.fill(0);
 for(const a of [...seeds.values(),...large])for(const k of a){seen[k]=1;q.push(k)}
 for(let i=0;i<q.length;i++)for(const d of dirs){
  const j=q[i]+d;if(!seen[j]&&owner[j]>=0){seen[j]=1;owner[j]=owner[q[i]];q.push(j)}
 }
}

// Paint the surfaces revealed by the swinging wrist and forelock. Avoid
// propagating highlights or finger colours into the hidden underpainting.
export function underpaint(name,x,y,front){
 // A stationary backing closes the narrow gap between the moving cuff,
 // rear hair and skirt at the low point of the breathing cycle.
 if(name==='lining'&&x>175&&x<222&&y>389&&y<460)
  return x>224-(y-386)*.375?0xffe1eafa:0xffbc9fab;
 // Continue the diagonal tail behind the fingers, with overlap for sway.
 if(name==='hair'&&x>166&&x<210&&y>413&&y<466&&x<226-(y-386)*.375){
  const boundary=436+(184-x)*.92;
  if(y<boundary+3)return 0xffbc9fab;
 }
 if(name==='tail'&&x>163&&x<207&&y>422&&y<467&&y>431+(184-x)*.92){
  return x<189-(y-436)*.36?0xffdecbda:0xffbc9fab;
 }
 if((front==='near_hand'||front==='near_cuff')&&y>386){
  const edge=224-(y-386)*.375;
  if(name==='hair'&&x<edge+2&&y<439+(184-x)*.92)return 0xffbc9fab;
  if(name==='left_panel'&&x>=edge)return 0xffe1eafa;
  if(y>410)return 0;
 }
 if(front==='lock'&&y>235&&y<304){
  if(name==='near_upper'&&x>221&&x<244)return 0xff41303c;
  if(name==='hair')return 0xffbc9fab;
 }
}
