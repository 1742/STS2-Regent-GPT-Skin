const {createCanvas,loadImage,GlobalFonts}=require('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas'),fs=require('fs')
process.chdir(__dirname)
GlobalFonts.registerFromPath('C:/Windows/Fonts/msyh.ttc','ya')
const root='../../../assets/expressions/',hp=root+'hp/v003/',hand=root+'hand/v003/',keys=['hp-0','hp-1','hp-2','hp-3','starry','joy','panic','dark','smug','disdain','divine','ponder','command','serene']
let g,iv='#fff5ce'
function grad(x,y,u,v,...a){let b=g.createLinearGradient(x,y,u,v);a.forEach((c,i)=>b.addColorStop(i/(a.length-1),c));return b}
const {draw}=require('../../../tools/game/a2.cjs')
function art(...args){draw(g,...args)}
function canvas(w,h){let c=createCanvas(w,h);g=c.getContext('2d');g.lineJoin='round';g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';return c}
function save(c,n){fs.writeFileSync(n+'.png',c.toBuffer('image/png'))}
function txt(s,x,y,size,col=iv){g.font=size+'px ya';g.fillStyle=col;g.fillText(s,x,y)}
function sheet(w,h){let c=canvas(w,h);g.fillStyle=grad(0,0,w,h,'#252339','#0e1121');g.fillRect(0,0,w,h);return c}
;(async()=>{
const gal=await loadImage(hp+'export/galaxy.png'),src=await loadImage(hp+'source/overview.png'),test=await loadImage('overview.png')
const samples=[0,8,11,6],pairs=[]
fs.mkdirSync('base',{recursive:true})
for(const [i,key] of keys.entries()){
 const img=i<4?src:await loadImage(hand+'source/'+key+'.png')
 const old=canvas(720,400)
 art(i,img)
 save(old,'base/'+key)
 g.drawImage(gal,596,0)
 const tile=samples.indexOf(i)
 if(tile<0)continue
 const fresh=canvas(720,400)
 art(i,test,tile)
 g.drawImage(gal,596,0)
 save(fresh,key)
 pairs[tile]=[old,fresh]
}
for(const small of [false,true]){
 const w=small?340:600,h=Math.round(w*400/720),gap=small?20:30
 const board=sheet(2*w+130,96+4*(h+gap))
 txt('原表情  ·  A2',136,56,small?21:28,'#ccc6e3')
 txt('望月星逸  ·  A2 试稿',136+w,56,small?21:28)
 pairs.forEach((pair,r)=>{
   const y=84+r*(h+gap),width=small&&r===0?252:w
   txt(['满血','得意','思量','惊慌'][r],23,y+h/2+7,small?19:24)
   pair.forEach((im,j)=>g.drawImage(im,112+w*j+(w-width)/2,y+(h-width*400/720)/2,width,width*400/720))
 })
 save(board,small?'size':'compare')
}
const versions=['bright','round']
for(const name of versions){
 const source=await loadImage(name+'.png')
 for(const [tile,i] of samples.entries()){
  const face=canvas(720,400)
  art(i,source,tile)
  g.drawImage(gal,596,0)
  save(face,name+'-'+keys[i])
  pairs[tile].push(face)
 }
}
for(const w of [340,520]){
 const h=Math.round(w*400/720)
 const board=sheet(3*w+100,90+4*(h+12))
 for(const [j,title] of ['上一版','A   俏皮','B   圆脸'].entries()){
  txt(title,120+j*w,49,24)
 }
 pairs.forEach((row,r)=>{
  const y=72+r*(h+12),width=w===340&&r===0?252:w
  txt(['满血','得意','思量','惊慌'][r],20,y+h/2,21)
  row.slice(1).forEach((face,j)=>g.drawImage(face,92+j*w+(w-width)/2,y+(h-width*400/720)/2,width,width*400/720))
 })
 save(board,w===340?'playful-size':'playful')
}
const gray=await loadImage('gray.png'), faces=[]
for(const [r,i] of [11,8,5].entries()){
 const face=canvas(720,400)
 art(i,gray,[0,[3,512,1026][r],1024,503])
 g.drawImage(gal,596,0)
 save(face,'gray-'+keys[i])
 faces.push(face)
}
const trials=[]
for(const name of ['dragon-soft','dragon']){
const dragon=await loadImage(name+'.png'),updated=[]
for(const [r,i] of [11,8,5].entries()){
 const face=canvas(720,400)
 art(i,dragon,[0,[3,512,1026][r],1024,503])
 g.drawImage(gal,596,0)
 save(face,name+'-'+keys[i])
 updated.push(face)
}
trials.push(updated)
}
for(const w of [340,640]){
 const h=Math.round(w*400/720)
 const board=sheet(w*3+40,75+3*h)
 txt('上一版',40,48,23)
 txt('A  轻简  ·  灰紫竖瞳',w+40,48,23)
 txt('B  平涂  ·  灰紫竖瞳',2*w+40,48,23)
 for(let r=0;r<3;r++){
  g.drawImage(faces[r],10,60+h*r,w,h)
  trials.forEach((row,i)=>g.drawImage(row[r],20+w+i*(w+10),60+h*r,w,h))
 }
 save(board,w===340?'dragon-size':'dragon-compare')
}
const study=await loadImage(hand+'../v004/source/trio.png'),styleRows=[]
for(const [r,i] of [11,8,5].entries()){
 const orig=canvas(720,400)
 const background=await loadImage('base/'+keys[i]+'.png')
 g.drawImage(background,0,0)
 g.drawImage(gal,596,0)
 const face=canvas(720,400)
 art(i,study,[0,4+r*512,1024,503])
 g.drawImage(gal,596,0)
 save(face,'v003-study-'+keys[i])
 styleRows.push([orig,face,trials[1][r]])
}
for(const w of [340,600]){
 const h=Math.round(w*400/720)
 const board=sheet(3*w+40,85+3*h)
 for(const [j,t] of ['v003 原表情','v003 画风 · 新试稿','B 版 · 灰紫竖瞳'].entries()){
  const x=10+j*(w+10)
  txt(t,x+30,48,w===340?21:27,j===1?iv:'#cbc7e4')
  styleRows.forEach((row,r)=>g.drawImage(row[j],x,66+r*h,w,h))
 }
 save(board,w===340?'v003-study-size':'v003-study-compare')
}
const health=await loadImage('dragon-health.png')
const stages=[trials[1][1]]
for(let i=1;i<=3;i++){
 const face=canvas(720,400)
 art(i,health,[0,[0,3,512,1026][i],1024,503],i===3?[45,44,630,300]:undefined)
 g.drawImage(gal,596,0)
 stages.push(face)
}
fs.copyFileSync('dragon-smug.png','dragon-hp-0.png')
for(let i=1;i<=3;i++)save(stages[i],'dragon-hp-'+i)
for(const w of [252,660]){
 const h=Math.round(w*400/720),step=h+56
 const board=sheet(2*w+40,step*2+18)
 stages.forEach((face,i)=>{
  const x=12+i%2*(w+16),y=12+Math.floor(i/2)*step
  txt(['得意   ≥ 75%','警觉   50% 至不足 75%','吃痛   25% 至不足 50%','残血   低于 25%'][i],x+20,y+32,w===252?17:26,['#ffda86','#ffb16d','#ff9079','#ff6076'][i])
  g.drawImage(face,x,y+42,w,h)
 })
 save(board,w===252?'hp-size':'hp-lineup')
}
const refs='../../../references/expressions/喵了个猫了个咪了个猫/'
if(fs.existsSync(refs)){
 const board=sheet(1290,1190)
 txt('小叶子  ·  喵了个猫',35,57,24)
 txt('龙娘  /  灰紫瞳  ·  A2',406,57,26)
 txt('手牌尺寸',979,57,22)
 for(const [r,id] of ['213833','213844','213851'].entries()){
  const ref=await loadImage(refs+'屏幕截图 2026-12-17 '+id+'.png')
  const y=94+363*r,w=322*ref.width/ref.height
  g.drawImage(ref,177-w/2,y,w,322)
  g.drawImage(faces[r],342,y-5,600,333)
  txt(['托腮思量','扬起下巴','握拳欢笑'][r],1062,y+44,21)
  g.drawImage(faces[r],944,y+69,340,189)
 }
 save(board,refs+'../灰紫试稿对照')
}
})()
