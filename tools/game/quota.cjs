const fs=require('node:fs')
const path=require('node:path')
const {createCanvas,loadImage}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const {draw,root}=require('./a2.cjs')
const out=path.join(root,'quota/v001/export')
const source=name=>loadImage(path.resolve(__dirname,'../../design/expressions',name+'.png'))
const save=(canvas,name)=>fs.writeFileSync(path.join(out,name+'.png'),canvas.toBuffer('image/png'))
async function build(){
 fs.mkdirSync(out,{recursive:true})
 const sheet=await source('hp-quota-v001')
 const w=sheet.width/2,h=sheet.height/2
 for(let i=0;i<4;i++){
  const x=i%2*w+5,y=Math.floor(i/2)*h+5
  // Extend the navy background under the sloped A2 edge so the meter stays inside.
  const tile=createCanvas(630,310),g=tile.getContext('2d')
  g.drawImage(sheet,x,y,4,h-10,0,0,65,310)
  g.drawImage(sheet,x,y,w-10,h-10,64,12,566,284)
  const panel=createCanvas(720,400)
  draw(panel.getContext('2d'),i,tile,[0,0,630,310],undefined,undefined,false)
  save(panel,'hp-'+i)
 }
 const cards=await source('rest-quota-v008')
 const buttons=path.join(root,'quota/v004/export')
 fs.mkdirSync(buttons,{recursive:true})
 // The two painted rims share a dark seam at y=709.
 for(const [lang,y] of [['zhs',35],['eng',709]]){
  const icon=createCanvas(480,312)
  icon.getContext('2d').drawImage(cards,6,y,1096,674,0,0,480,312)
  fs.writeFileSync(path.join(buttons,'reset-'+lang+'.png'),icon.toBuffer('image/png'))
 }
}
build().catch(e=>{console.error(e);process.exitCode=1})
