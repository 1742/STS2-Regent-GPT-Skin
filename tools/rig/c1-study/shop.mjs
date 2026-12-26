import fs from 'node:fs'
import {createRequire} from 'node:module'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
import * as S from '../../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js'
import {renderer} from '../raster.mjs'
const require=createRequire(import.meta.url)
const {createCanvas:C,Path2D,loadImage}=require('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const ff=require.resolve('../../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
const dir='build/c1-motion/shop',base=dir+'/shop'
fs.mkdirSync(dir,{recursive:true})
const {idle,tail}=JSON.parse(fs.readFileSync('build/c1-motion/live/bones.json'))
const parts={},sheet=C(2048,4096),ctx=sheet.getContext('2d')
const skin='#ffded2',rose='#e7b5ab',gold='#f1cf92',cream='#fff7ee',lilac='#d1c5dd',deep='#5c4682',purple='#7759a2'
function paint(name,fn){
 const c=C(1024,1536),g=c.getContext('2d');g.scale(2,2)
 fn((color,path)=>{g.fillStyle=color;g.fill(new Path2D(path))},g)
 parts[name]=c
}
paint('ground',(fill,g)=>{g.fillStyle='rgba(19,10,25,.35)';g.beginPath();g.ellipse(257,750,110,10,0,0,Math.PI*2);g.fill()})
paint('back',f=>{
 f(deep,'M346 179L372 185Q394 224 398 267L380 285L350 231Z')
 f(purple,'M361 195L374 196Q391 231 395 262L385 251Z')
 f(gold,'M354 210L379 199L381 203L356 216Z')
})
paint('chin',f=>{
 // Arm folds back from the supported elbow. The fingers lie over the jaw.
 f(deep,'M363 279Q353 247 347 209L380 196L399 261Q401 279 383 285Z')
 f(purple,'M363 215L379 211L395 265L385 276Z')
 f(gold,'M358 248L387 232L389 236L359 252Z')
 f(rose,'M343 176L338 157L322 147Q318 143 323 142L334 145L314 135Q311 131 316 131L342 142Q349 145 351 153L361 172Z')
 f(skin,'M345 175L340 156L323 145L334 147L342 151L338 145L315 134Q312 130 319 132L343 142L350 152L360 171Z')
 f(rose,'M331 140L343 144L347 150L341 145Z')
 f(deep,'M340 163Q350 163 355 155L358 161Q353 168 342 169Z')
 f(gold,'M340 162Q350 162 355 154L356 157Q351 165 341 165Z')
 f(gold,'M341 167Q352 167 357 159L358 162Q352 170 342 170Z')
 f(lilac,'M333 173Q353 175 366 155Q380 190 409 222L385 220L388 244Q358 232 342 210Z')
 f(cream,'M335 174Q354 174 366 155Q370 186 402 217L378 211L381 234Q355 221 343 197Z')
 f('#e3d8e8','M348 189Q358 203 378 211L381 234Q371 214 348 189Z')
})
paint('support',f=>{
 f(rose,'M245 215Q240 184 259 174L272 175L275 217Z')
 f(skin,'M246 213Q242 181 261 174L273 172L274 212Z')
 f(deep,'M243 208L273 199L291 266L337 265L341 303Q280 318 251 296Z')
 f(purple,'M239 208Q257 211 274 197L279 222L291 266L261 281L221 288Q236 250 239 208Z')
 f('#896cb0','M240 210L254 213L232 270L222 285Z')
 f(gold,'M238 205Q256 210 274 195L275 201Q259 214 237 211ZM231 255L284 230L285 235L229 261Z')
 f(gold,'M259 208L263 215L259 220L256 215Z')
 f(cream,'M259 219Q264 223 264 241L254 243Q254 224 259 219Z')
 f(lilac,'M242 267Q285 276 346 261Q361 267 359 295L350 322L334 311L317 330L299 310L273 312Q251 306 242 267Z')
 f(cream,'M242 267Q281 276 346 261Q332 277 340 304L320 318L300 300L273 306Q249 295 242 267Z')
 f('#e0d5e8','M267 304Q292 285 321 276L297 301L274 306ZM312 312Q316 292 340 271L331 299L319 318Z')
 f('#a08db6','M346 261Q361 267 359 295L350 322Q332 301 339 276Z')
 f(rose,'M341 278L363 277L375 271Q378 274 372 278L388 276L402 263Q405 260 405 266L397 280L382 291L343 296Z')
 f(skin,'M341 279L362 278L374 272L369 280L387 278L402 264Q405 262 403 267L394 279L380 288L342 293Z')
 f(rose,'M380 282L392 276L401 267L394 277ZM381 286L396 279L388 285Z')
 f(deep,'M348 277L357 276Q355 285 360 294L351 296Q346 287 348 277Z')
 f(gold,'M348 277L351 277Q349 287 354 295L351 296Q346 287 348 277ZM355 276L358 276Q356 284 361 294L358 294Q353 286 355 276Z')
})
for(const key of ['tail','hair','lining','farLeg','nearLeg','body','panel','half','closed'])
 parts[key]=await loadImage('build/c1-motion/parts/'+key+'.png')
// A Spine mesh in the room's original coordinate system, with feet at y=0.
const bones=[],slots=[],attachments={},pivots={},loop={bones:{},slots:{}}
const j={skeleton:{spine:'4.2.43',x:-600,y:-30,width:1120,height:1580},bones,slots,skins:[{name:'default',attachments}],animations:{relaxed_loop:loop}}
const round=x=>+x.toFixed(4),smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
function bone(name,parent,x,y,motion){
 const [a,b]=pivots[parent]??[284,751]
 pivots[name]=[x,y,bones.length];bones.push({name,parent,x:2*(x-a),y:2*(b-y)})
 if(!motion)return
 const track=loop.bones[name]={translate:[],rotate:[]}
 for(let k=0;k<=240;k++){
  const time=k/10,[u,v,r]=motion(idle[k*3%720],time)
  track.translate.push({time,x:round(u*2),y:round(-v*2)})
  track.rotate.push({time,value:round(-r)})
 }
}
bone('root',undefined,284,751)
bone('hip','root',309,310,p=>[p[0]*.72,p[1]*.72,0])
bone('chest','hip',309,310,p=>[0,0,p[2]*.8])
bone('head','chest',307,150,p=>[0,0,p[3]*.6])
bone('locks','head',260,161,p=>[-16*p[4],-22*p[4],p[4]*2])
bone('hem','root',300,450,p=>[9*Math.sin(p[15]-.8),4*Math.cos(p[15]*2),p[5]*2])
bone('knee','root',306,500,p=>[p[10]*.72,p[11]*.72,0])
bone('farKnee','root',330,512,p=>[-4*p[17],p[1]*.3,0])
bone('chin','chest',382,276)
loop.bones.chin={rotate:[[0,0],[4,0],[4.6,1.4],[5.2,-.4],[6,0],[15,0],[16,1.2],[17,0],[24,0]].map(([time,value])=>({time,value}))}
tail.forEach(([x,y],i)=>bone('tail'+i,i?'tail'+(i-1):'hip',x,y,p=>[0,0,(p[18+i]-(i?p[17+i]:0))*180/Math.PI*.8]))
function weights(key,x,y){
 const pair=(a,b,t)=>[[a,1-t],[b,t]]
 if(key==='ground')return [['root',1]]
 if(key==='chin')return [['chin',1]]
 if(key==='support'||key==='back')return [['chest',1]]
 if(key==='tail'){
  let t=0
  for(let i=1;i<7;i++){
   const [u,v,a]=tail[i],r=(a+tail[i-1][2])/2
   t+=smooth(.5+((x-u)*Math.cos(r)+(y-v)*Math.sin(r))/45)
  }
  const n=Math.min(5,Math.floor(t));return pair('tail'+n,'tail'+(n+1),t-n)
 }
 if(key==='hair')return pair('head','locks',smooth((258-x)/205))
 if(key.endsWith('Leg')){
  const k=key==='nearLeg'?'knee':'farKnee'
  return y<500?pair('hip',k,smooth((y-352)/148)):pair(k,'root',smooth((y-500)/160))
 }
 if(y<180)return pair('head','chest',smooth((y-134)/46))
 if(y<340)return pair('chest','hip',smooth((y-236)/104))
 return pair('hip','hem',smooth((y-340)/370))
}
let ax=8,ay=8,row=0,atlas=''
const boxes={}
for(const [key,img] of Object.entries(parts)){
 const temp=C(1024,1536),g=temp.getContext('2d');g.drawImage(img,0,0)
 let l=1024,r=0,t=1536,b=0
 if(['half','closed'].includes(key)){l=574;r=690;t=178;b=246}
 else{
 const pixels=g.getImageData(0,0,1024,1536).data
 for(let y=0;y<1536;y++)for(let x=0;x<1024;x++)if(pixels[(y*1024+x)*4+3]>12){
  l=Math.min(l,x);r=Math.max(r,x+1);t=Math.min(t,y);b=Math.max(b,y+1)
 }}
 const w=r-l,h=b-t
 if(ax+w+8>2048){ax=8;ay+=row+16;row=0}
 assert(ay+h<=4096)
 ctx.drawImage(temp,l,t,w,h,ax,ay,w,h)
 atlas+=key+'\nbounds:'+ [ax,ay,w,h].join(',')+'\n'
 ax+=w+16;row=Math.max(row,h)
 boxes[key]=[l,t,w,h]
}
const height=ay+row+8,page=C(2048,height)
page.getContext('2d').drawImage(sheet,0,0)
fs.writeFileSync(base+'.png',page.toBuffer('image/png'))
fs.writeFileSync(base+'.atlas','shop.png\nsize:2048,'+height+'\nfilter:Linear,Linear\npma:false\n'+atlas)
for(const key of ['ground','tail','hair','back','lining','farLeg','nearLeg','body','half','closed','panel','chin','support']){
 const eye=key==='half'||key==='closed',slot=eye?'eyes':key
 if(!attachments[slot]){
  slots.push({name:slot,bone:'root',attachment:eye?undefined:key});attachments[slot]={}
 }
 const [l,t,w,h]=boxes[key],nx=Math.ceil(w/36),ny=Math.ceil(h/36)
 const vertices=[],uvs=[],triangles=[]
 for(let v=0;v<=ny;v++)for(let u=0;u<=nx;u++){
  let x=(l+w*u/nx)/2,y=(t+h*v/ny)/2
  const blend=weights(key,x,y).filter(q=>q[1]>.00001)
  if(eye||key==='body'||key==='hair'){
   const s=1+.05*smooth((178-y)/35)*smooth((175-Math.abs(x-307))/95)
   x=307+(x-307)*s;y=150+(y-150)*s
  }
  vertices.push(blend.length)
  for(const [name,amount] of blend){
   const [a,b,id]=pivots[name];vertices.push(id,round(2*(x-a)),round(2*(b-y)+(key==='ground'?0:18)),round(amount))
  }
  uvs.push(u/nx,v/ny)
  if(u<nx&&v<ny){let i=v*(nx+1)+u;triangles.push(i,i+1,i+nx+2,i,i+nx+2,i+nx+1)}
 }
 attachments[slot][key]={type:'mesh',width:w,height:h,vertices,uvs,triangles}
}
const blink=loop.slots.eyes={attachment:[]}
for(let i=0;i<720;i++)if(!i||idle[i][14]!==idle[i-1][14])blink.attachment.push({time:i/30,name:[null,'half','closed'][idle[i][14]]})
j.animations.die={slots:Object.fromEntries(slots.map(({name})=>[name,{alpha:[{value:1},{time:.25,value:1},{time:1.3,value:0}]}]))}
fs.writeFileSync(base+'.spine-json',JSON.stringify(j))

async function rig(path){
 const atlas=new S.TextureAtlas(fs.readFileSync(path+'.atlas','utf8'))
 const sk=new S.Skeleton(new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(JSON.parse(fs.readFileSync(path+'.spine-json'))))
 const loop=sk.data.findAnimation('relaxed_loop')
 assert.equal(loop.duration,24)
 const {raster}=await renderer(path,sk,C,loadImage,.4,true,[1280,1640,688,1572])
 return (t,death=false)=>{
  sk.setToSetupPose()
  loop.apply(sk,-1,death?24:t,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn)
  if(death)sk.data.findAnimation('die').apply(sk,-1,t,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn)
  sk.updateWorldTransform(S.Physics.update)
  if(death&&t>=1.3)assert(sk.slots.every(s=>s.color.a===0))
  return raster()
 }
}
const old=await rig('assets/character/astra/merchant/v005/export/shop'),shop=await rig(base)
const screen=C(1024,712),g=screen.getContext('2d')
const bg=g.createLinearGradient(0,0,0,712);bg.addColorStop(0,'#392b35');bg.addColorStop(1,'#795649')
function frame(t,death=false){
 g.fillStyle=bg;g.fillRect(0,0,1024,712)
 for(const [i,draw] of [old,shop].entries()){
  g.drawImage(draw(t,death),512*i,40)
  g.textAlign='center';g.font='18px Microsoft YaHei';g.fillStyle='#fae9df'
  g.fillText(i?'C1   ·   商店试稿':'原版   ·   v005',256+i*512,34)
 }
}
frame(1.9);fs.writeFileSync(dir+'/blink.png',screen.toBuffer('image/png'));frame(4.6);fs.writeFileSync(dir+'/compare.png',screen.toBuffer('image/png'))
frame(1.4,true)
if(process.argv.includes('--video')){
 const fps=25
 const proc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1024x712','-framerate',String(fps),'-i','pipe:0','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',dir+'/shop.mp4'],{stdio:['pipe','inherit','inherit']})
 const done=once(proc,'close')
 for(let i=0;i<26*fps;i++){
  frame((i%(24*fps))/fps,i>=24*fps)
  if(!proc.stdin.write(Buffer.from(g.getImageData(0,0,1024,712).data.buffer)))await once(proc.stdin,'drain')
 }
 proc.stdin.end();assert.equal((await done)[0],0)
}
