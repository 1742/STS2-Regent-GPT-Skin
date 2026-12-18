const fs=require('node:fs')
const path=require('node:path')
const {createCanvas,loadImage,Path2D}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const root=path.resolve(__dirname,'../../assets/expressions')
const keys=['hp-0','hp-1','hp-2','hp-3','starry','joy','panic','dark','smug','disdain','divine','ponder','command','serene']
const trio=['ponder','smug','joy']
function draw(g,i,img,tile,dest=[45,46,630,310],previewOverlay,stars=true){
 const ink='#130f26',iv='#fff5ce'
 function grad(x,y,u,v,...a){let b=g.createLinearGradient(x,y,u,v);a.forEach((c,i)=>b.addColorStop(i/(a.length-1),c));return b}
 function path(d,f,s,w=1){let p=typeof d=='string'?new Path2D(d):d;if(f){g.fillStyle=f;g.fill(p)}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke(p)}}
 function line(d,c,w){path(d,null,c,w)}
 function at(x,y,a,cb,z=1){g.save();g.translate(x,y);g.rotate(a);g.scale(z,z);cb();g.restore()}
 function circ(x,y,r,f,s,w=1,h=r){let p=new Path2D;p.ellipse(x,y,r,h,0,0,7);path(p,f,s,w)}
 function star(x,y,r,c=iv,a=0){at(x,y,a,()=>path('M0 -1 Q.06 -.09 .81 0 Q.08 .08 0 1 Q-.08 .08 -.81 0 Q-.06 -.09 0 -1',c),r)}
 function rim(p,m,w){g.save();g.shadowColor='#070413dd';g.shadowBlur=15;g.shadowOffsetY=6;line(p,ink,w+6);g.restore();line(p,m,w);line(p,ink,w-5);line(p,grad(0,60,0,343,iv,accent),3)}
 const base='M108 58H671L612 342H49Z'
 const accent=['#ffda86','#ffa459','#ff6557','#ff2944','#baa0ff','#ffdb9a','#ffe593','#ae65ff'][i]|| (i==10?'#fffaac':'#ffd482')
 const gold=grad(80,32,115,361,'#fff5bb','#c88c4d','#fffbd0','#b87339','#ffdfa0','#fffad8','#c28b53')
 const p=base
 rim(p,gold,14)
 g.save();g.clip(new Path2D(p))
 if(Array.isArray(tile))g.drawImage(img,...tile,...dest)
 else if(tile!=null)g.drawImage(img,6+887*(tile%2),5+444*Math.floor(tile/2),875,432,45,46,630,310)
 else if(i<4)g.drawImage(img,6+887*(i%2),5+444*Math.floor(i/2),875,432,45,46,630,310)
 else g.drawImage(img,45,46,630,310)
 if(stars)for(let [x,y,r] of [[130,107,8],[118,148,4],[160,88,4],[97,214,6],[149,121,2],[116,183,2]])star(x,y,r)
 g.restore();line(p,grad(0,50,0,345,iv,accent),3)

 previewOverlay?.(line,ink,gold)
 line('M80 229 L116 47 H346 M379 354 H619 L640 255',gold,2)
 for(let [x,y,r] of [[214,47,10],[437,354,7],[138,57,13],[618,351,12],[327,347,8],[527,47,6]])star(x,y,r)
 // Reuse the live frame's star geometry and the circular backing.
 for(let [x,y,r,col] of [[52,343,3,accent],[84,352,1,'#fff4cf']])at(x,y,0,()=>path('M0 -10 L2 -2 7 0 2 2 0 10 -2 2 -7 0 -2 -2Z',col),r)
 circ(656,60,41,'#14132c')
 }

async function inputs(){
 const sheet=await loadImage(path.join(root,'hand/v004/source/trio.png'))
 const hp=await loadImage(path.join(root,'hp/v003/source/overview.png'))
 if(sheet.width!==1024 || sheet.height!==1536)throw Error('Unexpected trio sheet size')
 return Promise.all(keys.map(async(key,i)=>{
  const row=trio.indexOf(key)
  if(row>=0)return [i,sheet,[0,4+row*512,1024,503]]
  return [i,i<4?hp:await loadImage(path.join(root,'hand/v003/source',key+'.png')),null]
 }))
}
function render(input,previewOverlay){
 const canvas=createCanvas(720,400),g=canvas.getContext('2d')
 g.lineJoin='round'
 g.imageSmoothingQuality='high'
 draw(g,...input,undefined,previewOverlay)
 return canvas
}
async function build(){
 for(const input of await inputs()){
  const key=keys[input[0]]
  const dir=path.join(root,key.startsWith('hp-')?'hp':'hand','v004/export')
  fs.mkdirSync(dir,{recursive:true})
  fs.writeFileSync(path.join(dir,key+'.png'),render(input).toBuffer('image/png'))
 }
 await rooms()
}
async function rooms(){
 // Frame the taller illustrations without stretching them. Reflect only the
 // narrow margins at the slanted ends when the subject needs extra clearance.
 const shots={
  mini:['v005',52,8,590], 'limit-5h':['v005',65,40,578],
  pelican:['v005',55,17,590], defense:['v005',45,-4,574],
  moon:['v009',45,32,630], coin:['v009',82,-15,552],
  meteor:['v009',45,48,630], marshmallow:['v009',45,24,630]
 }
 const out=path.join(root,'daily/v010/export')
 fs.mkdirSync(out,{recursive:true})
 for(const [id,[version,x,y,w]] of Object.entries(shots)){
  const img=await loadImage(path.join(root,'daily',version,'source',id+'.png'))
  const plate=createCanvas(720,400),g=plate.getContext('2d')
  g.imageSmoothingQuality='high'
  for(const [edge,sign] of [[x,1],[x,-1],[x+2*w,-1]]){
   g.save();g.translate(edge,y);g.scale(sign,1)
   g.drawImage(img,0,0,w,w*img.height/img.width)
   g.restore()
  }
  const canvas=createCanvas(720,400),ctx=canvas.getContext('2d')
  ctx.lineJoin='round'
  draw(ctx,keys.length,plate,[0,0,720,400],[0,0,720,400])
  fs.writeFileSync(path.join(out,'daily-'+id+'.png'),canvas.toBuffer('image/png'))
 }
}
module.exports={draw,inputs,render,keys,root}
if(require.main===module)build().catch(e=>{console.error(e);process.exitCode=1})
