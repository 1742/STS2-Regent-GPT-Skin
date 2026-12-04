// Run from the repository root. All paths are drawn in 720p screen coordinates.
import fs from 'node:fs'
import {createRequire} from 'node:module'
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js'
import {renderer} from '../rig/raster.mjs'
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const out='design/vfx-v003/',base='assets/character/rig/v006/export/regent-study'
fs.mkdirSync(out+'svg',{recursive:true})
const save=(id,c)=>fs.writeFileSync(out+id+'.png',c.toBuffer('image/png'))
const read=x=>fs.readFileSync(base+x,'utf8')
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(read('.atlas')))).readSkeletonData(JSON.parse(read('.json')))
const rig=new S.Skeleton(data),{raster}=await renderer(base,rig,C,loadImage,1,true)
data.findAnimation('idle_loop').apply(rig,-1,1,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn)
for(const [name,angle] of Object.entries({head:7,tail2:-9,tail3:-21,tail4:-14}))rig.findBone(name).rotation+=angle
rig.updateWorldTransform(S.Physics.update)
const actor=raster()
// The eyes are baked into the head. Shift the irises only inside the
// visible eye openings of this fixed pose. Leave lashes and skin intact.
const neutral=C(300,415)
neutral.getContext('2d').drawImage(actor,0,0,300,415)
const ag=actor.getContext('2d'),face=ag.getImageData(505,170,400,310)
const original=face.data.slice()
for(const [x0,x1,dx,top,bottom] of [
 [185,215,5,x=>154+.08*(x-195),x=>167+.12*(x-195)],
 [246,258,3,x=>161-.36*(x-250),x=>171-.12*(x-250)]
]){
 for(let x=x0;x<=x1;x++)for(let y=Math.ceil(top(x));y<=bottom(x);y++){
  const i=4*(400*y+x),j=4*(400*y+Math.max(x0,x-dx))
  face.data.set(original.subarray(j,j+4),i)
 }
}
ag.putImageData(face,505,170)
const small=C(300,415),sg=small.getContext('2d')
sg.imageSmoothingQuality='high'
sg.drawImage(actor,0,0,300,415)
const bg=C(1280,720),ctx=bg.getContext('2d')
ctx.drawImage(await loadImage('assets/character/rig/v005/combat/idle.png'),0,0)
// Same scenery reconstruction as battle.mjs, preserving the floor shadow.
const patch=ctx.getImageData(220,270,160,220),p=patch.data
for(let y=0;y<220;y++){
 let l=160,r=-1
 for(let x=12;x<147;x++)if(p[640*y+4*x+2]>33){l=Math.min(l,x);r=x}
 if(r<0)continue
 l-=4;r+=4
 for(let x=l+1;x<r;x++)for(let k=640*y;k<640*y+3;k++)
  p[k+4*x]=(p[k+4*l]*(r-x)+p[k+4*r]*(x-l))/(r-l)
}
ctx.putImageData(patch,220,270)
const N='#211823',L='#978397',SIL='#e9e0ec',I='#faece4',B='#a9dfff',G='#d6b878'
const path=(d,f,stroke='none',w=3)=>`<path d="${d}" fill="${f}" stroke="${stroke}" stroke-width="${w}"/>`
const at=(x,y,a,body)=>`<g transform="translate(${x} ${y}) rotate(${a})">${body}</g>`
const star=(h,w,t,f)=>path(`M0 -${h} L${t} -${t} ${w} 0 ${t} ${t} 0 ${h} -${t} ${t} -${w} 0 -${t} -${t}Z`,f)
const stars=(...pts)=>pts.map(([x,y,h=5])=>at(x,y,0,star(h,h,1.65,SIL))).join('')
const rift=at(395,258,10,'<g transform="scale(.78)">'+
 path('M0 -72 L-27 -12 -19 24 0 74 24 9 19 -30Z',N)+
 path('M0 -72 L-14 -12 -9 23 0 74 -23 18 -34 -7Z M0 -72 L21 -32 30 7 0 74 14 10 12 -24Z',SIL)+
 path('M-34 -7 L-14 -12 -23 18Z M12 -24 L30 7 14 10Z',L)+
 stars([0,-27,5],[-5,-6,4],[4,9,7],[0,32,4])+'</g>')
const hit=at(788,399,12,at(0,0,45,star(25,24,5,SIL))+star(39,37,10,SIL)+star(29,26,9,B)+star(18,17,5,I))
const lock=at(446,382,0,star(34,29,10,N)+star(31,26,8,SIL)+star(17,17,7,G)+star(9,9,3,I))
const pieces={rift,hit,lock,
 guide:'<circle cx="827" cy="399" r="39" fill="none" stroke="'+SIL+'" stroke-width="3" stroke-dasharray="10 10" stroke-dashoffset="5" transform="rotate(-20 827 399)" />',
 sweep:path('M395 261 Q569 496 945 348 Q572 463 395 261Z',L)+path('M395 261 Q570 479 945 348 Q572 463 395 261Z',SIL),
 marks:path('M593 362l19 12 -22 -1Z M645 371l20 10 -22 1Z M697 373l20 9 -21 2Z',SIL),
 sparks:path('M753 375l-22 -21 30 14Z M815 376l11 -18 -4 22Z M821 416l24 14 -28 -6Z M763 422l-18 23 10 -27Z',I),
 trail:path('M395 260 Q546 445 765 400 Q546 435 395 260Z',SIL)+path('M395 260 Q546 445 765 400 L749 428 Q494 443 395 260Z',N)+path('M395 260 Q494 443 749 428 Q488 451 395 260Z',SIL)+stars([513,366],[547,383,6],[584,398],[623,407,7],[658,413],[687,416,6]),
 blade:path('M686 299 Q841 354 755 449 Q766 369 686 299Z',SIL)+path('M703 311 Q819 364 761 437 Q767 374 703 311Z',N)+path('M738 346L766 367 777 396 770 414','none',SIL)+stars([738,346,6],[766,367,7],[777,396],[770,414],[758,351,4]),
 shards:[[726,391,-64,32],[743,369,-40,24],[754,428,-134,26],[795,432,155,19],[822,419,115,25],[830,386,62,21],[721,431,-111,34]].map(([x,y,a,h])=>at(x,y,a,path('M-8 0L0 -'+h+' 7 -5 1 5Z',SIL)+path('M-4 0L0 -'+(h-10)+' 7 -5 1 5Z',N))).join(''),
 meridian:path('M395 260 Q519 408 346 489 Q486 402 395 260Z',L)+path('M395 260 Q519 408 346 489 Q501 406 395 260Z',SIL),
 latitude:path('M205 433 Q332 454 446 382 Q483 350 459 323 Q500 349 454 391 Q333 473 205 433Z',L)+path('M205 433 Q332 454 446 382 Q483 350 459 323 Q491 350 450 387 Q332 465 205 433Z',SIL)
}
// Split the tilted orbits at their extrema so the rear halves pass behind the rig.
const ring=(d,points)=>path(d,'none',SIL,16)+path(d,'none',N,10)+stars(...points)
pieces.seal=at(-10,3,0,lock)
pieces.polarBack=ring('M395 260 C309 247 273 468 346 485',[[348,276],[319,331],[314,406],[326,465]])
pieces.polar=ring('M395 260 C457 270 456 485 346 485',[[417,274],[434,310],[439,346],[431,402],[412,441],[379,474]])
pieces.orbitBack=ring('M194 419 C180 375 443 298 458 347',[[219,387],[265,366],[359,339],[408,332]])
pieces.orbit=ring('M458 347 C472 396 209 468 194 419',[[457,361],[418,396],[384,410],[342,423],[299,432],[254,437],[213,433]])
const svg=(body,x=0,y=0,w=1280,h=720)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">${body}</svg>`
const tiles={}
for(const [id,body] of Object.entries(pieces)){
 const c=C(1280,720),g=c.getContext('2d')
 g.drawImage(await loadImage(Buffer.from(svg(body))),0,0)
 const a=g.getImageData(0,0,1280,720).data
 let x=1280,y=720,r=0,b=0
 for(let i=0;i<a.length;i+=4)if(a[i+3]){
  const u=i/4%1280,v=Math.floor(i/5120)
  x=Math.min(x,u);y=Math.min(y,v);r=Math.max(r,u);b=Math.max(b,v)
 }
 if(!r)throw Error(id)
 x-=3;y-=3
 const w=r-x+4,h=b-y+4
 fs.writeFileSync(out+'svg/'+id+'.svg',svg(body,x,y,w,h))
 tiles[id]={c,x,y,w,h}
}
const sets={start:[],aStrike:['guide','sweep','marks','sparks','hit'],aGuard:['meridian','latitude','lock'],bStrike:['trail','blade','shards','hit'],bGuard:['polarBack','orbitBack','polar','orbit','seal']}
const gray=C(2560,1440),gg=gray.getContext('2d')
for(const [id,ids] of Object.entries(sets)){
 const c=C(1280,720),g=c.getContext('2d')
 g.drawImage(bg,0,0)
 for(const k of ids.filter(k=>k.endsWith('Back')))g.drawImage(tiles[k].c,0,0)
 g.drawImage(tiles.rift.c,0,0)
 const scale=.205*2/3
 g.imageSmoothingQuality='high'
 g.drawImage(id.endsWith('Guard')?neutral:small,315-650*scale,489-1584*scale,1200*scale,1660*scale)
 for(const k of ids.filter(k=>!k.endsWith('Back')))g.drawImage(tiles[k].c,0,0)
 // Reserve the full HUD rectangles, including glyph outlines.
 for(const rect of [[789,310,49,47],[982,319,80,49],[740,458,154,44],[950,476,158,31],[243,496,154,20]]){
  const before=ctx.getImageData(...rect).data,after=g.getImageData(...rect).data
  if(after.some((v,i)=>v!==before[i]))throw Error(id+' overlaps HUD '+rect)
 }
 save(id,c)
 if(id!=='start')gg.drawImage(c,id.startsWith('b')?1280:0,id.endsWith('Guard')?720:0)
}
const pixels=gg.getImageData(0,0,2560,1440),d=pixels.data
for(let i=0;i<d.length;i+=4)d[i]=d[i+1]=d[i+2]=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2]
gg.putImageData(pixels,0,0);save('gray',gray)
for(const dir of ['a','b']){
 const c=C(1200,800),g=c.getContext('2d')
 const rows=dir==='a'?[['rift','guide','hit','sparks'],['sweep','marks'],['meridian','latitude','lock']]:[['rift','blade','shards','hit'],['trail','orbitBack','orbit'],['polarBack','polar','seal']]
 rows.forEach((row,i)=>row.forEach((id,j)=>{
  const {c:src,x,y,w,h}=tiles[id],cx=(j+.5)*1200/row.length,cy=130+i*260
  const s=Math.min(1,(1200/row.length-24)/w,195/h)
  g.drawImage(src,x,y,w,h,cx-w*s/2,cy-h*s/2,w*s,h*s)
  g.fillStyle=N;g.fillRect(cx-101,cy+103,202,27)
  g.fillStyle=SIL;g.textAlign='center';g.font='16px Arial';g.fillText(id+'.svg',cx,cy+122)
 }))
 save(dir+'Parts',c)
}
