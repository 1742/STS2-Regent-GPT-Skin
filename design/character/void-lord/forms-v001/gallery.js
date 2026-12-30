'use strict'
const $=id=>document.getElementById(id)
const root='../../../../',base=root+'assets/character/lord/void/'
const study=window.lordStudy??{
 folder:'forms-v001',choices:['A','B','C','D'],
 names:{A:'黑日', B:'切线', C:'空洞', D:'失同步', G:'G3 双剑', S:'Astra'},
 refs:{G:'g3-v001/source/figure.png'},
 fit:{A:[517,13,1526],B:[510,13,1526],C:[525,9,1496],D:[502,12,1523],G:[479,20,1467]}
}
const {names,choices,fit}=study
const urls={dark:root+'assets/vfx/shared/arena/v001/export/arena.png',
 sand:root+'references/void-fitting-v001/sand.png',scene:root+'references/void-fitting-v001/scene.png'}
for(const [key,path] of Object.entries(study.refs))urls[key]=base+path
for(const key of choices)urls[key]??=base+study.folder+'/source/'+key+'.png'
const art={},world={},screen=$('screen')
const astra=window.astraEntry?.frames[25]
if(astra)Object.assign(urls,{body:astra.body,rings:astra.rings})
const state={who:choices[0],mode:'line',sky:'dark'}
function scene(sand){
 const c=document.createElement('canvas');c.width=1280;c.height=720
 const g=c.getContext('2d')
 g.drawImage(art.dark,0,0)
 // Same UI, player position and safe area as the G3 entry preview.
 if(sand){
  g.drawImage(art.sand,0,58,1280,458,0,58,1280,458)
  g.drawImage(art.scene,140,489,160,27,140,489,160,27)
  g.drawImage(art.sand,147,492,146,24,247,492,146,24)
  for(let y=516;y<568;y++){g.globalAlpha=(568-y)/52;g.drawImage(art.scene,0,y,1280,1,0,y,1280,1)}
 }
 return c
}
function draw(g,id,sky){
 g.save();g.imageSmoothingQuality='high'
 g.drawImage(world[sky],0,0)
 g.translate(320,488)
 study.backdrop?.(g,id)
 const lift=study.lift?.[id]??0
 g.fillStyle=lift?'#0b071d55':'#0b071d77';g.beginPath();g.ellipse(0,0,lift?45:58,7,0,0,Math.PI*2);g.fill()
 g.translate(0,-lift)
 if(id==='S'){
  const {x,y,size}=astra,s=.1365/.375
  g.drawImage(art.body,-688*.1365,-1576*.1365,art.body.width*s,art.body.height*s)
  g.drawImage(art.rings,x-size/2,y-102.5-size/2,size,size)
 }else{
  // Source coordinates: support axis, horn tip and boot sole.
  const [x,top,y]=fit[id],s=205/(y-top),im=art[id]
  g.drawImage(im,-x*s,-y*s,im.width*s,im.height*s)
 }
 g.restore()
}
function render(target,{who,sky,mode}){
 const line=mode==='line',near=mode==='near'
 target.width=line?1920:1280;target.height=line?810:720
 const g=target.getContext('2d')
 if(line){
  choices.forEach((id,i)=>{
   g.save();g.translate(i*480,0);g.beginPath();g.rect(0,0,480,720);g.clip()
   g.scale(2.5,2.5);g.translate(-224,-244)
   draw(g,id,sky);g.restore()
   g.fillStyle='#16141f';g.fillRect(i*480,720,480,90)
   g.textBaseline='middle';g.textAlign='center'
   g.fillStyle='#ece8ff';g.font='500 32px "Microsoft YaHei", sans-serif'
   g.fillText(id+'   '+names[id],i*480+240,765)
   if(i){g.fillStyle='#64607588';g.fillRect(i*480-1,0,2,810)}
  })
 }else{
  if(near){g.translate(640,360);g.scale(2.55,2.55);g.translate(-320,-380)}
  draw(g,who,sky)
 }
}
function update(patch){
 Object.assign(state,patch)
 const {sky,mode,who}=state,line=mode==='line'
 render(screen,state)
 for(const group of ['sky','mode','who']){
  for(const btn of $(group).children)btn.setAttribute('aria-pressed',btn.value===state[group]&&!(line&&group==='who'))
 }
 $('note').textContent=line?(study.note??'同一脚点 · 2.5 倍近景　点击人物查看完整战场'):names[who]+'　·　'+(mode==='near'?'2.55 倍近景':'1280 × 720　原比例')
 screen.setAttribute('aria-label',$('note').textContent)
 screen.style.cursor=line?'zoom-in':mode==='near'?'zoom-out':'zoom-in'
 $('links').replaceChildren()
 for(const id of (line?choices:[who])){
  const a=document.createElement('a');a.href=id==='S'?'../g3-v001/entry.html':urls[id]
  a.target='_blank';a.textContent=names[id]+(id==='S'?' 变身预览':' 原画')
  $('links').append(a)
 }
}
function pick(who){update({who,mode:state.mode==='line'?'full':state.mode})}
async function init(){
 await Promise.all(Object.entries(urls).map(async ([k,url])=>{
  const im=new Image();im.src=url
  try{await im.decode();art[k]=im}catch{
   if(k==='scene'||k==='sand')return
   throw new Error('无法加载 '+k+'，请检查本机素材')
  }
 }))
 world.dark=scene(false)
 if(art.scene&&art.sand)world.sand=scene(true)
 else $('sky').hidden=true
 for(const [id,name] of Object.entries(names)){
  if(id==='S'&&!astra)continue
  const b=document.createElement('button')
  b.value=id;b.textContent=(choices.includes(id)?id+' ':'')+name
  b.onclick=()=>pick(id);$('who').append(b)
 }
 for(const key of ['sky','mode'])for(const b of $(key).children)b.onclick=()=>update({[key]:b.value})
 screen.onclick=e=>{
  if(state.mode==='line')pick(choices[Math.min(3,Math.floor(e.offsetX*4/screen.clientWidth))])
  else update({mode:state.mode==='full'?'near':'full'})
 }
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  if(e.key==='Escape')update({mode:'line'})
  else if(e.code==='Space'&&world.sand){e.preventDefault();update({sky:state.sky==='dark'?'sand':'dark'})}
  else if(/^[1-4]$/.test(e.key))pick(choices[Number(e.key)-1])
  else if(['ArrowLeft','ArrowRight'].includes(e.key)){
   const i=choices.indexOf(state.who)
   pick(choices[i<0?0:(i+(e.key==='ArrowLeft'?3:1))%4])
  }
 })
 update({});screen.hidden=false;$('status').hidden=true
}
init().catch(e=>{$('status').textContent=e.message;console.error(e)})
