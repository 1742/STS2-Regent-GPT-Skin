// Battle-size contact proofs only. The drawings are read-only image_gen RGBA originals.
// Run from any working directory with the project's Node 26 and existing Canvas module.
'use strict'
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict')
const crypto = require('node:crypto')
const {createCanvas, loadImage} = require('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const root = path.resolve(__dirname, '../../..')
const asset = path.join(root,'assets/character/lord/void/v003')
const out = path.join(root,'design/character/void-lord/v003')
const build = path.join(root,'build/void-lord-portrait-v003')
const fit = require('./fit.json')
const file = (...p) => path.join(out,...p)
const hash = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const save = (f,c) => {fs.mkdirSync(path.dirname(f),{recursive:true}); fs.writeFileSync(f,c.toBuffer('image/png'))}
function ctx(w=1280,h=720){
  const c=createCanvas(w,h).getContext('2d')
  c.imageSmoothingEnabled=true
  c.imageSmoothingQuality='high'
  return c
}
const crop=(c,x,y,w,h)=>{
  const tile=ctx(w,h)
  tile.drawImage(c,x,y,w,h,0,0,w,h)
  return tile.canvas
}
async function scenes(){
  const src={}
  for (const key of ['astra.png','lord.png','duet.jpg','empty.jpg','shop.png','fight.png']){
    const img=await loadImage(path.join(asset,'captures',key))
    assert.equal(img.width,1280);assert.equal(img.height,720)
    src[key.split('.')[0]]=img
  }
  // Copy the vacant player area, never the enemy, card or UI, from the same take.
  const base=ctx()
  base.drawImage(src.astra,0,0)
  const region=[224,266,172,228]
  base.drawImage(src.empty,...region,...region)
  const white=ctx()
  white.drawImage(base.canvas,0,0)
  // High-key backdrop stress test, applied before the sprite is composited.
  // One identical curve for all candidates. Exclude HUD and health bars.
  const layer=white.getImageData(0,0,1280,720)
  for(let y=54;y<554;y++){
    const opacity=Math.min(1,(y-54)/90,(554-y)/80)
    for(let x=0;x<1280;x++){
      const k=(1280*y+x)*4
      const m=opacity*Math.min(1,x/70,(1280-x)/90,Math.max(0,(660-x)/96))
      const Y=(layer.data[k]*0.21+layer.data[k+1]*0.72+layer.data[k+2]*0.07)
      const L=Math.min(246,90+Y*3.8)
      for(let j=0;j<3;j++)layer.data[k+j]+=(L+[9,3,-12][j]-layer.data[k+j])*m
    }
  }
  white.putImageData(layer,0,0)
  const scenes={field:base.canvas,light:white.canvas,shop:src.shop}
  const all={...scenes,astra:src.astra,lord:src.lord,duet:src.duet}
  for(const [key,scene] of Object.entries(all)){
    if(key==='field'||key==='light')save(file('stage',key+'.png'),scene)
    save(file('stage',key+'-crop.png'),crop(scene,96,160,448,368))
  }
  return scenes
}
function inspect(c){
  const {width:w,height:h}=c
  const a=c.getContext('2d').getImageData(0,0,w,h).data
  let l=w,r=-1,t=h,b=-1,n=0,edge=0
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(a[4*(y*w+x)+3]<100)continue
    n++
    l=Math.min(l,x); r=Math.max(r,x); t=Math.min(t,y); b=Math.max(b,y)
    if(!x||!y||x===w-1||y===h-1)edge++
  }
  assert.ok(n>10000&&n<.87*w*h,'check transparency')
  return {x:l,y:t,w:r-l+1,h:b-t+1,edge}
}
async function actor(id,scenes,full=true){
  assert.ok(/^[A-Z]+[0-9]+$/.test(id))
  const f=path.join(asset,'source',id+'.png'),meta=path.join(asset,'prompts',id+'.json')
  const im=await loadImage(f), orig=ctx(im.width,im.height)
  orig.drawImage(im,0,0)
  const box=inspect(orig.canvas)
  const [origin,horn,foot,height,lift,swords]=fit[id]
  const scale=height/(foot-horn), x=Math.round(316-origin*scale), y=Math.round(489-lift-foot*scale)
  const w=Math.round(im.width*scale),h=Math.round(im.height*scale)
  const lens=swords.map(([x1,y1,x2,y2])=>Math.round(Math.hypot(x2-x1,y2-y1)*scale))
  assert.ok(x>=0&&y>=55&&x+w<=735&&y+scale*(box.y+box.h)<498,id+' outside stage')
  const sized=ctx(w,h)
  sized.drawImage(im,0,0,w,h)
  const pixels=inspectSmall(sized.canvas)
  save(file('sized',id+'.png'),sized.canvas)
  const data={id,source:[im.width,im.height],box,anchor:[origin,horn,foot],height,lift,x,y,w,h,lens,pixels,
    sha256:hash(f),promptSha256:hash(meta)}
  console.log(id,im.width+'×'+im.height, 'edge',box.edge, 'bounds',x,y,w,h,'blades',lens.join('/'),'px','bottom',pixels[3]+y)
  for(const [name,scene] of Object.entries(scenes)){
    const c=ctx()
    c.drawImage(scene,0,0)
    c.drawImage(sized.canvas,x,y)
    save(file('proof',name,id+'.png'),crop(c.canvas,96,160,448,368))
    if(full)save(file('screen',name,id+'.png'),c.canvas)
  }
  return data
}
function inspectSmall(c){
  const w=c.width,h=c.height,a=c.getContext('2d').getImageData(0,0,w,h).data
  let L=w,T=h,R=0,B=0
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(a[(j*w+i)*4+3]>=50){
    L=Math.min(L,i); T=Math.min(T,j); R=Math.max(R,i); B=Math.max(B,j)
  }
  return [L,T,R,B]
}
async function sheet(name,ids,scene='field',cols=3){
  const tile=ctx(448*cols,368*Math.ceil(ids.length/cols))
  for(let i=0;i<ids.length;i++){
    const id=ids[i]
    const img=await loadImage(fit[id]?file('proof',scene,id+'.png'):file('stage',id+'-crop.png'))
    const x=i%cols*448,y=Math.floor(i/cols)*368
    tile.drawImage(img,x,y)
    tile.font='bold 16px Arial';tile.fillStyle='#fff';tile.fillText(id,x+14,y+24)
  }
  save(path.join(build,name+'-'+scene+'.png'),tile.canvas)
}
async function main(){
  const inputs=process.argv.slice(2)
  const scenesMap=await scenes()
  const ids=inputs.length?inputs:Object.keys(fit)
  const cache=file('stage','geometry.json')
  const all=fs.existsSync(cache)?JSON.parse(fs.readFileSync(cache,'utf8')):{}
  for(const id of ids)all[id]=await actor(id,scenesMap)
  fs.writeFileSync(cache,JSON.stringify(all,null,2)+'\n')
  for(const scene of Object.keys(scenesMap))await sheet('review',ids,scene,ids.length<=4?2:3)
}
module.exports={root,asset,out,build,fit,file,hash,save,ctx,crop,scenes,actor,sheet}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1})
