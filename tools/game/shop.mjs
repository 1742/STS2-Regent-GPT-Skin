import {rigDir} from '../rig/paths.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const flat=process.argv.includes('--merchant-v005');
const revised=flat||process.argv.includes('--merchant-v004');
const alternate=revised;
const rig=await import(alternate?'../rig/tune-rig.mjs':'../rig/open-arm-rig.mjs');
const {S,C,Path2D,json,rep,base,texture,sk,idle,bone}=rig;
const dir=flat?'assets/character/astra/merchant/v005/export/':alternate?'assets/character/astra/merchant/v004/export/':(process.argv[3]??'.godot/game-build/modern')+'/gpt_regent/shop/';
fs.mkdirSync(dir,{recursive:true});
const art=flat?'build/astra-c/cut/export/regent-study':base;
if(flat)assert.equal(fs.readFileSync(art+'.atlas','utf8').trim(),fs.readFileSync(base+'.atlas','utf8').replaceAll('\r','').trim());
const cloth=await texture(art+'.png'),row=cloth.height+10,armHeight=alternate?416:360;
const out=dir+'shop',page=C(2048,row+armHeight),g=page.getContext('2d');
g.drawImage(cloth,0,0);
if(flat){
 // The folded arms uncover the edge of the gold braid baked into the back lock.
 g.save();g.translate(1149,5);
 g.globalCompositeOperation='source-atop';
 g.fillStyle='#ad97be';
 g.fill(new Path2D('M386 152Q358 224 296 315Q242 414 223 491Q283 438 338 343L424 175Z'));
 g.fillStyle='#b7a1c5';
 g.fill(new Path2D('M399 151Q385 225 355 267Q312 349 267 446Q335 357 384 269L419 153Z'));
 g.restore();
}
let atlas=(rig.layout??fs.readFileSync(rep+'.atlas','utf8')).trim().replace('regent-study.png','shop.png').replace(/^size:.*$/m,'size:2048,'+page.height)+'\n';
idle.apply(sk,-1,9.4,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
sk.updateWorldTransform(S.Physics.update);
const chest=bone('chest'),angle=chest.getWorldRotationX();
const pivot=chest.worldToLocal(new S.Vector2(94,924));
const loop=json.animations.idle_loop;
json.bones.find(b=>b.name==='head').rotation=-9;
json.bones.find(b=>b.name==='neck').rotation=2;
for(const s of json.slots)if(/^(near|far)_(upper|sleeve|cuff|hand)$/.test(s.name))delete s.attachment;
for(const [i,name] of ['chin','support'].entries()){
 const x=10+i*360,w=revised&&i===1?400:340;
 atlas+=name+'\nbounds:'+x+','+row+','+w+','+armHeight+'\n';
 json.bones.push({name,parent:'chest',x:pivot.x,y:pivot.y,rotation:-angle});
 json.slots.splice(-1,0,{name,bone:name,attachment:name});
 json.skins[0].attachments[name]={[name]:{width:w,height:armHeight,x:-92-(w-340)/2,y:108-(armHeight-360)/2}};
}
loop.bones.chin={rotate:[[0,0],[4,0],[4.6,1.4],[5.2,-.4],[6,0],[15,0],[16,1.2],[17,0],[24,0]].map(([time,value])=>({time,value}))};
const groundX=revised?796:756;
g.fillStyle='rgba(19,10,25,.35)';g.beginPath();g.ellipse(groundX+224,row+60,214,21,0,0,Math.PI*2);g.fill();
atlas+='ground\nbounds:'+groundX+','+(row+30)+',448,60\n';
json.slots.unshift({name:'ground',bone:'root',attachment:'ground'});
json.skins[0].attachments.ground={ground:{width:448,height:60,x:-55,y:0}};
json.animations={relaxed_loop:loop,die:{slots:Object.fromEntries(json.slots.map(({name})=>[name,{alpha:[{value:1},{time:.25,value:1},{time:1.3,value:0}]}]))}};
g.translate(10-520,row-360);g.scale(2,2);
const draw=(color,d)=>{g.fillStyle=color;g.fill(new Path2D(d))};
const dark='#392b43',shade='#291e34',ivory='#f9e9dc',lav='#bca6c0',skin='#ffdcd2',rose='#e7afa9';
const material=revised?await Promise.all(['near_sleeve','far_cuff'].map(n=>rig.loadImage((flat?'build/astra-c/cut/':rigDir(true))+'parts/'+n+'.png'))):null;
function mantle(x,y,w,h,mirror=false){
 g.save();g.translate(x+(mirror?w:0),y);g.scale((mirror?-1:1)*w/172,h/221);
 g.clip(new Path2D('M8 173Q36 110 66 59L90 20Q112 18 133 12L142 10 136 28Q153 76 166 128L165 142Q151 136 135 137L130 153 114 153 111 138Q66 139 8 178Z'));
 g.drawImage(material[0],0,0);g.restore();
}
if(revised){
 draw('#504369','M370 228L385 224Q410 269 415 314L407 339Q385 330 371 295Z');
 mantle(365,252,53,90,true);
 g.save();g.translate(346,208);g.rotate(-.21);g.scale(.40,.30);
 g.clip(new Path2D('M3 161Q35 76 85 12Q97 6 111 10L101 34Q114 62 120 110Q126 136 112 153L99 161Q115 187 95 205L84 217 77 238 46 268 39 275Q40 216 21 190Z'));
 g.drawImage(material[1],0,0);g.restore();
}else if(alternate){
 draw('#524674','M358 242L381 224Q407 258 415 308L408 330 394 346Q376 318 363 278Z');
 draw('#75628d','M397 254Q412 280 415 308L405 328 400 300Z');
 draw('#e6c49c','M359 248Q372 252 389 235L391 239Q375 258 360 253Z');
 draw('#e2d2e8','M347 226Q363 232 384 212Q386 241 400 258L409 276 392 271 388 286Q365 261 350 250Z');
 draw('#f7edf7','M347 226Q367 232 383 213Q377 241 398 258L380 253 388 278Q360 255 347 232Z');
}else{
draw(shade,'M360 298 L399 282 411 321 Q400 345 375 323Z');
draw(dark,'M383 332 L355 251 388 236 Q411 295 413 315 Q413 334 397 334Z');
draw(shade,'M383 326 L365 265 377 268 393 326Z');
draw(lav,'M346 227 Q365 212 386 213 L399 251 355 267Z');
draw(ivory,'M346 227 Q366 232 386 213 L399 251 Q382 265 355 267Z');
draw('#dfcbd3','M346 227 L355 267 364 263 356 230Z');
}
draw(rose,'M355 225 L353 211 341 201 Q339 198 342 197 L350 199 342 190 Q341 186 345 187 L363 198 Q368 200 369 207 L374 222 Q365 227 355 225Z');
draw(skin,'M356 225 L354 210 342 200 343 198 352 201 357 200 344 190 Q342 186 346 188 L364 201 368 207 373 222 Q365 226 356 225Z');
draw(rose,'M350 201 L358 200 363 205 357 202 352 203 360 208Z');
draw(skin,'M354 201 L359 201 364 208 358 206Z');
g.translate(revised?210:180,0);
if(revised){
 draw('#e8b4a9','M269 240Q268 218 284 216Q300 215 302 234L301 259 272 268Z');
 draw(skin,'M271 241Q270 221 284 219Q297 217 300 236L297 255 273 265Z');
 draw('#65547e','M275 252Q290 258 300 249Q303 287 312 315L346 315 349 344Q317 361 287 350Z');
 // Gravity pulls the white cuff below the level forearm. The opening sits around the wrist.
 draw('#c3aecf','M278 314Q299 320 322 317L368 308Q378 312 379 333Q383 351 375 368Q361 363 354 377Q340 371 336 356Q319 365 306 360Q305 348 291 347Q281 340 278 314Z');
 draw('#f4eaf7','M279 315Q302 320 328 315L368 308Q360 326 366 346Q352 347 341 356Q324 351 309 356Q311 345 293 345Q282 335 279 315Z');
 draw('#dbc8e3','M292 344Q304 334 333 323Q319 336 315 350L309 357Q309 348 292 344Z');
 draw('#eadced','M335 354Q345 332 365 315Q357 341 363 351L354 373Q342 367 335 354Z');
 draw('#a994b7','M369 309Q378 313 380 336Q382 352 374 367Q363 360 360 344Q357 325 369 309Z');
 draw('#c2aecb','M364 332Q369 345 379 344Q380 357 374 367Q365 359 364 350Z');
 mantle(248,246,67,94);
}else if(alternate){
 draw('#eab6ac','M271 238Q270 218 285 217Q301 219 301 240L301 261 276 267Z');
 draw(skin,'M272 238Q271 221 285 220Q298 219 299 238L297 256 275 260Z');
 draw('#534772','M272 251Q283 257 301 248L310 312Q331 310 349 305L355 348Q321 356 289 360L276 346Z');
 draw('#74618b','M275 256L284 259 293 314 304 332 282 344Z');
 draw('#e4c39e','M272 250Q288 257 301 247L302 252Q289 262 273 255Z');
 draw('#bfaaca','M300 315Q330 322 371 308L378 344Q351 350 330 378L322 360 289 374Z');
 draw('#f7ebf7','M300 315Q326 327 370 308L375 335Q345 340 319 368L321 348 290 369Z');
 draw('#d9c5df','M322 348Q349 329 371 321L373 331Q348 338 322 354Z');
 draw('#69597d','M371 308Q379 318 377 343L371 346Q367 328 371 308Z');
}else{
draw(dark,'M269 239 Q283 219 298 243 L309 317 347 315 349 347 296 357 Q279 358 278 342Z');
draw(shade,'M294 253 L309 317 298 324 320 320 340 320 294 332Z');
draw(shade,'M279 346 Q285 353 303 350 L344 340 347 347 296 357 Q282 358 279 346Z');
draw(ivory,'M337 312 L373 308 Q381 329 375 353 L341 355Z');
draw(lav,'M373 308 Q364 331 375 353 Q384 339 373 308Z');
draw('#e0cbd5','M341 348 L373 346 375 353 341 355Z');
}
draw(rose,'M371 325 L383 324 Q389 315 394 315 Q397 316 391 324 L405 322 416 313 Q420 313 417 320 L411 331 398 340 372 340Z');
draw(skin,'M371 326 L384 325 Q391 315 394 316 L390 325 403 325 415 315 Q418 313 417 317 L409 328 397 337 372 339Z');
draw(rose,'M394 330 L404 325 412 319 405 327Z M397 334 L408 327 414 321 409 329Z');
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(atlas))).readSkeletonData(json);
const check=new S.Skeleton(data);
for(const a of data.animations)for(let i=0;i<=240;i++){
 a.apply(check,-1,a.duration*i/240,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 check.updateWorldTransform(S.Physics.update);
 assert(check.bones.every(b=>Number.isFinite(b.worldX+b.worldY)));
}
assert(check.slots.every(s=>s.color.a===0));
fs.writeFileSync(out+'.spine-json',JSON.stringify(json));
fs.writeFileSync(out+'.atlas',atlas);
fs.writeFileSync(out+'.png',page.toBuffer('image/png'));
