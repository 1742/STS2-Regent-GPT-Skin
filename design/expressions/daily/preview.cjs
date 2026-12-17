const {createCanvas,loadImage,GlobalFonts}=require('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const fs=require('node:fs')
process.chdir(__dirname)
GlobalFonts.registerFromPath('C:/Windows/Fonts/msyh.ttc','ya')
const list=['moon','coin','meteor','marshmallow','mini','limit-5h','pelican','defense']
const names=['这枚好看吗？','最后一枚金币','快看，流星！','第一串给你','降智小龙娘','五小时限制','鹈鹕','防御龙']
const root='../../../assets/expressions/'
async function main(){
 const gal=await loadImage(root+'hp/v003/export/galaxy.png')
 const loadSet=version=>Promise.all(list.map((id,i)=>loadImage(root+'daily/'+(i<4?version:'v005')+'/export/daily-'+id+'.png')))
 const flat=await loadSet('v007')
 const frames=await loadSet('v008')
 const previous=await loadSet('v006')
 const latest=await loadSet('v009')
 for(const [set,prefix] of [[flat,'flat'],[frames,'light'],[latest,'meme']])for(const w of [620,280]){
  const cols=w===280?4:2,h=w*.7,rows=2
  const c=createCanvas((w+14)*cols+28,(h+49)*rows+35),g=c.getContext('2d')
  g.fillStyle='#181928';g.fillRect(0,0,c.width,c.height)
  g.imageSmoothingQuality='high'
  for(let i=0;i<cols*rows;i++){
   const x=20+i%cols*(w+14),y=18+Math.floor(i/cols)*(h+49)
   g.drawImage(set[i],x,y,w,h)
   g.drawImage(gal,x+w*697/800,y-w*12/800,w*.15,w*.15)
   g.fillStyle='#f4dba2';g.font=(w===280?17:23)+'px ya'
   g.fillText(names[i],x+w*.08,y+h+20)
   if(i<4){g.fillStyle='#bdb5d7';g.font=(w===280?14:18)+'px ya';g.textAlign='right';g.fillText((i<2?'商店':'篝火')+'  /  '+(i%2?'Lord':'Astra'),x+w*.91,y+h+20);g.textAlign='left'}
  }
  fs.writeFileSync(prefix+(w===280?'-pool.png':'.png'),c.toBuffer('image/png'))
 }
 const c=createCanvas(1200,1040),g=c.getContext('2d')
 g.fillStyle='#181928';g.fillRect(0,0,c.width,c.height)
 g.imageSmoothingQuality='high'
 for(const [r,set] of [previous,flat,frames,latest].entries()){
  const y=54+255*r
  g.fillStyle='#f4dba2';g.font='21px ya'
  g.fillText(['v006   原试稿','v007   立绘平涂','v008   平涂人物与环境光','v009   梗图画风'][r],30,y-14)
  for(let i=0;i<4;i++){
   const x=10+i*300
   g.drawImage(set[i],x,y,280,196)
   g.drawImage(gal,x+697*.35,y-12*.35,42,42)
  }
 }
 fs.writeFileSync('four-styles.png',c.toBuffer('image/png'))
 const comparison=createCanvas(1200,530)
 comparison.getContext('2d').drawImage(c,0,-510)
 fs.writeFileSync('light-meme.png',comparison.toBuffer('image/png'))
}
main()
