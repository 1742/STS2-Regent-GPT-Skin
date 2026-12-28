'use strict'
// Offline proof, never called by the game. Coordinates in landmarks.json are on unpadded source PNGs.
const {path,fs,art,pub,here,dir,save,json,read,sha,ctx,load,loadImage,crop,pixels,bounds,im}=require('./base.cjs')
const mark=read(path.join(__dirname,'landmarks.json'))
const {report,similarities}=read(art('stage/fit.json'))
const plates=n=>art('stage',n+'.png')
const dx=Math.round(381.5)
const windows={center:[551,172],shift:[316,126]}
const exportPad=32
const additional={}
const screen=(r,[x,y])=>[r.x+(r.pad[0]+x+.5)*r.scale[0],r.y+(r.pad[1]+y+.5)*r.scale[1]]
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const rounded=p=>p.map(Math.round)
function stats(id,spots){
 const f=report[id],it={}
 for(const [k,v] of Object.entries(spots)){
  if(k==='other')continue
  it[k]=Array.isArray(v[0])?v.map(p=>rounded(screen(f,p))):rounded(screen(f,v))
 }
 for(const k of ['violet','ivory']){
  const [h,a,b]=spots[k].map(p=>screen(f,p))
  it[k+'Length']=Math.round(length(a,b))
  it[k+'Angle']=Math.round(Math.atan2(a[1]-b[1],b[0]-a[0])*180/Math.PI)
  it[k+'Deviation']=+(Math.abs((a[0]-b[0])*(b[1]-h[1])-(a[1]-b[1])*(b[0]-h[0]))/length(a,b)).toFixed(1)
 }
 it.hpClearance=494-f.screen.B-1
 it.leftBoundary=f.screen.L
 it.firstEnemyClearance=745-f.screen.R-1
 return it
}
// Use one photographed card for both positions, avoiding baked-in effects in the old recording.
// Coverage of a blade means a fraction of its centre line, never an estimate of a moving attack.
function test(r,p,sprite,card,where){
 const [ox,oy]=where
 const behind=(x,y)=>{x=Math.floor(x)+dx-ox;y=Math.floor(y)-oy;return x>=0&&x<177&&y>=0&&y<242&&card[4*(y*177+x)+3]>=128}
 const line=([h,a,b])=>{
  let n=0
  for(let k=0;k<1000;k++){
   const t=(k+.5)/1000
   n+=+behind(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
  }
  return {grip:behind(...h),guard:behind(...a),tip:behind(...b),coveredPercent:Math.round(n/10)}
 }
 let count=0,hit=0
 for(let y=0;y<r.size[1];y++)for(let x=0;x<r.size[0];x++){
  if(sprite[4*(y*r.size[0]+x)+3]<128)continue
  count++
  if(behind(x+r.x,y+r.y))hit++
 }
 return {face:behind(...p.face),violet:line(p.violet),ivory:line(p.ivory),pixels:hit,wholePercent:+(100*hit/count).toFixed(1)}
}
async function main(){
 const card=await load(plates('occluder-shift')),mask=pixels(card)
 const dark=await loadImage(plates('dark')),shadow=await loadImage(plates('shadow'))
 const reference={astra:'astra.png',lord:'lord.png',duet:'duet.jpg'}
 for(const [id,name] of Object.entries(reference)){
  const pic=await loadImage(art('stage',name))
  save(pub('focus',id+'.png'),crop(pic,92,182,456,352))
 }
 const quick=ctx(4*368,342)
 const page=ctx(4*420,342)
 const selects=Object.keys(mark).filter(id=>mark[id].other)
 for(const [i,key] of ['astra','lord',selects[0],'duet'].entries()){
  const p=await loadImage(pub('focus',reference[key]?key+'.png':key+'-dark.png'))
  quick.drawImage(p,44,10,368,342,i*368,0,368,342)
 }
 save(pub('proof','identity.png'),quick.canvas)
 for(const scene of ['dark','light']){
  for(const [i,id] of selects.entries()){
   const p=await loadImage(pub('focus',id+'-'+scene+'.png'))
   page.drawImage(p,18,10,420,342,i*420,0,420,342)
  }
  save(pub('proof',scene+'.png'),page.canvas)
 }
 for(const [id,m] of Object.entries(mark)){
  const src=art('source',id+'.png'),master=art('master',id+'.png')
  const f=report[id],p=stats(id,m),sprite=await load(pub('scale',id+'.png')),testData={}
  if(sha(src)!==f.input)throw Error('Changed art '+id)
  // Add a reversible transparent guard band for cutting. Pixel content remains at 100%.
  im(src,'-bordercolor','none','-border',exportPad,'+repage','-strip','PNG32:'+dir(master))
  const prev=await load(src),out=await load(master),[w,h]=f.source
  const A=pixels(prev),B=out.getImageData(exportPad,exportPad,w,h).data
  let alphaErrors=0,rgbErrors=0,distantSoft=0,outer=0
  for(let i=0;i<A.length;i+=4){
   const j=i/4,x=j%w,y=Math.floor(j/w),a=A[i+3]
   if(a!==B[i+3])alphaErrors++
   if(a>=8&&(A[i]!==B[i]||A[i+1]!==B[i+1]||A[i+2]!==B[i+2]))rgbErrors++
   if((x===0||y===0||x===w-1||y===h-1)&&a>outer)outer=a
   if(a>=8&&a<100){
    let near=false
    for(let yy=Math.max(y-3,0);yy<=Math.min(h-1,y+3)&&!near;yy++){
     for(let xx=Math.max(x-3,0);xx<=Math.min(w-1,x+3);xx++)if(A[(yy*w+xx)*4+3]>128){near=true;break}
    }
    if(!near)distantSoft++
   }
  }
  if(alphaErrors||rgbErrors||outer>8||distantSoft>200)throw Error('Inspect alpha '+JSON.stringify({id,alphaErrors,rgbErrors,outer,distantSoft}))
  for(const [state,where] of Object.entries({clear:null,...windows})){
   const g=ctx();g.drawImage(dark,0,0)
   g.globalAlpha=f.lift ? .5 : 1;g.drawImage(shadow,268+dx,482);g.globalAlpha=1
   g.drawImage(sprite.canvas,f.x+dx,f.y)
   if(where){
    g.drawImage(card.canvas,...where)
    testData[state]=test(f,p,pixels(sprite),mask,where)
   }
   save(pub('near',id+'-'+state+'.png'),g.canvas)
  }
  const compare=ctx(1280,402)
  for(const [i,mode] of ['center','shift'].entries()){
    const g=await loadImage(pub('near',id+'-'+mode+'.png'))
    compare.drawImage(g,295,113,640,402,640*i,0,640,402)
  }
  save(pub('proof',id+'-cards.png'),compare.canvas)
  additional[id]={p,colors:m.other?{alt:m.other,...similarities[id==='V04'?id:m.other]}:null,test:testData,
     master:{pad:exportPad,size:[w+2*exportPad,h+2*exportPad],sha256:sha(master),alphaErrors,rgbErrors,outer,distantSoft,
      minMargin8:exportPad+Math.min(f.edge.T,f.edge.L,w-f.edge.R-1,h-f.edge.B-1)}}
  console.log(id,p.violetLength,p.ivoryLength,'off-axis px',p.violetDeviation,p.ivoryDeviation,'alpha',outer,distantSoft,
   'card',testData.center.wholePercent,testData.shift.wholePercent)
 }
 // Measure the opening below the same seven columns of the right fist.
 const gap={left:278,top:372,bottom:407,width:7,threshold:128,rows:{}}
 for(const id of ['X07','Z07','A07','B07']){
   const f=report[id],s=await load(pub('scale',id+'.png')),v=pixels(s)
   const solid=(x,y)=>v[4*((y-f.y)*f.size[0]+x-f.x)+3]>=gap.threshold
   const distances=[]
   for(let x=gap.left;x<gap.left+gap.width;x++){
     let a=gap.top
     while(a<=gap.bottom&&solid(x,a))a++
     let b=a
     while(b<=gap.bottom&&!solid(x,b))b++
     if(a===gap.top||b>gap.bottom)throw Error('Probe out of range '+id)
     distances.push(b-a)
   }
   gap.rows[id]={distances,minimum:Math.min(...distances),center:distances[3]}
 }
 json(art('stage/review.json'),{dx,windows,headings:selects,additional,gap})
}
main().catch(e=>{console.error(e);process.exitCode=1})
