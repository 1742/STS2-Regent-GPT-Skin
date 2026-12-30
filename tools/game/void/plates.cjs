// Render the original drawing passes, without enemies, player, interface or demonstration text.
// Ink coverage is indexed before compression. Each frame can be sought independently.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const root=path.resolve(__dirname,'../../..'),design=path.join(root,'design/character/void-lord/v093')
const {chromium}=require(path.join(root,'.godot/character-check/node_modules/playwright-core'))

function prepare(){
 const W=1280,H=720
 const g=surface(W,H),paper=battle.paper,{s}=sequence
 // Remove the two offline contact shadows before sampling architectural distortions.
 paper.clearRect(0,0,W,H)
 paper.drawImage(art.paper,0,0,W,H)
 const palette=new Uint8Array(256*4)
 function color(i,r,g,b,a=255){palette.set([r,g,b,a],4*i)}
 for(let i=0;i<96;i++)color(i,29,25,39,Math.round(i*255/95))
 for(let i=0;i<48;i++)color(96+i,197,16,49,Math.round(i*255/47))
 for(let i=0;i<32;i++)color(144+i,255,250,248,Math.round(i*255/31))
 for(let i=0;i<80;i++){const y=18+i*3;color(176+i,Math.min(y+2,255),y,Math.min(255,y+6))}
 const rgba=(b)=>{let a='';for(let i=0;i<b.length;i+=16384)a+=String.fromCharCode(...b.subarray(i,i+16384));return btoa(a)}
 const jobs=[]
 const layer=(id,start,end,draw,box=[0,48,1280,528])=>jobs.push({id,start,end,draw,box})
 const original=compass.geometry
 // The live rig draws the moving nib. The baked ruler uses the fixed construction pin.
 compass.geometry=(f,who)=>({...original(f,who),P:studies.P})
 const group=who=>({start:20,first:41,last:149,gap:27,count:5,target:who,
  cards:Array.from({length:5},(_,j)=>({j,who,hit:41+j*27,start:41+j*27-(j?15:21),noise:731+j}))})
 const [P,T]=[studies.P,studies.T]
 const names=['Circle','Chord','Hull','Vortex','Singularity']
 for(let who=0;who<2;who++){
  const a=group(who)
  for(const c of a.cards){
   const id=names[c.j]+who
   const round={...a,cards:a.cards.slice(0,c.j+1),count:c.j+1,last:c.hit}
   layer(id,c.j===0?-21:-15,c.j===4?15:11,(ctx,t)=>{
    const f=c.hit+t
    if(c.j<2)chord.circles(ctx,round,f)
    else{
     if(c.j<4)a.last=c.hit+55
     else a.last=c.hit
     singularity.draft(ctx,a,f,chord.circles)
    }
   })
   layer('Hit'+id,c.j===4?-16:-6,16,(ctx,t)=>{
    if(c.j<2)compass.strike(ctx,compass.hit+t,sequence.geometry(who,c.j),c.noise)
    else singularity.strike(ctx,a,c,t)
   },c.j===4?[compass.targets[who][0]-210,90,420,500]:[310,116,970,462])
  }
 }
 const four=[48,68,88,108]
 layer('Ellipse',19,116,(g,f)=>wanderStudy.large.reflect(g,f,four))
 layer('Newton',17,116,(g,f)=>studies.newton(g,f,four))
 layer('Voronoi',25,83,(g,f)=>studies.voronoi(g,f,[78],paper.canvas))
 layer('Chladni',18,113,(g,f)=>modes.chladni(g,f,[48,58,68,78,88,98,108]))
 layer('Lorenz',17,136,(g,f)=>wanderStudy.variants[0](g,f,[]))
 // Head and tangent are needed only for the resolved target. Never bake a random target list.
 const orbit=[]
 for(let f=17;f<=136;f++){
  const k=4875+(f-32)*10
  orbit.push(...wanderStudy.orbit[k],...wanderStudy.orbit[k+1])
 }
 for(let i=0;i<7;i++)layer('Spark'+i,0,9,(g,t)=>six.impact(g,[120,120],t,0,i),[0,0,240,240])
 layer('Both',0,9,(g,t)=>six.impact(g,[120,120],t,1,0),[0,0,240,240])
 // Exact score handoffs. Stop before any scheduled impact in the demonstration.
 score.plan(19,false)
 const [one,two]=score.rounds
 const originalLorenz=wanderStudy.variants[0]
 wanderStudy.variants[0]=(g,f)=>originalLorenz(g,f,[])
 for(const [id,start,end,a] of [
  ['Open',47,72,one],['Partition',125,146,one],['Chaos',171,196,one],['Collapse',279,310,one],
  ['Iterate',453,478,two],['Grain',486,518,two],['Roll',585,606,two]
 ])layer(id,start,end,(g,f)=>transitions.draw(g,a,f))
 for(let i=0;i<3;i++){
  layer(['Mobius','Inverse','Bezier'][i],33,96,(g,f)=>skills.variants[i](g,f,P))
  layer(['Envelope','Potential','Norm'][i],54,111,(g,f)=>guards.draw(g,f,i,P))
  layer(['Basis','Symmetry','Disk'][i],34,107,(g,f)=>powers.draw(g,f,i,P,paper.canvas))
  layer('Bridge'+i,84,102,(g,f)=>skills.bridge(g,f,i))
 }
 // Individual construction layers preserve the staggered reveal and reverse fade.
 for(let i=0;i<5;i++)layer('Proof'+i,0,0,(g)=>{
  underdrawing.draw(g,{count:i+1,last:80,cards:Array.from({length:i+1},(_,j)=>({hit:j===i?10:500}))},40)
 })
 async function render(index,t){
  const job=jobs[index]
  g.clearRect(0,0,W,H);g.save();job.draw(g,t);g.restore()
  const {data}=g.getImageData(...job.box)
  const out=new Uint8Array(data.length/4)
  let used=0
  for(let i=0,j=0;i<data.length;i+=4,j++){
   const a=data[i+3]
   if(!a)continue
   const r=data[i],y=data[i+1]
   out[j]=r-y>60?96+Math.round(a*47/255):a>248&&y>36?176+Math.max(0,Math.min(79,Math.round((y-18)/3))):
    y>160?144+Math.round(a*31/255):Math.round(a*95/255*Math.min(1,(250-y)/225))
   used++
  }
  const stream=new Blob([out]).stream().pipeThrough(new CompressionStream('deflate'))
  return [rgba(new Uint8Array(await new Response(stream).arrayBuffer())),used]
 }
 window.plates=render
 return {palette:rgba(palette),orbit,jobs:jobs.map(({draw,...rest})=>rest)}
}
// Runtime strokes need only the timing and coordinate window. Retain the
// original renderers above because the handoffs reference their geometry.
const live=/^(?:(?:Circle|Chord|Hull|Vortex|Singularity)[01]|Ellipse|Newton|Chladni|Lorenz|Voronoi|Mobius|Inverse|Bezier|Envelope|Potential|Norm|Basis|Symmetry|Disk)$/
// Only reuse the approved raster with the exact drawing inputs that produced it.
// Normalize line endings so Git's checkout settings do not invalidate a match.
function fingerprint(){
 const {createHash}=require('node:crypto'),sum=createHash('sha256')
 const files=[__filename,path.join(design,'rules.html'),path.join(design,'study.css')]
 for(const dir of [path.join(design,'js'),path.join(root,'assets/character/lord/void/v093/derived')])
  for(const file of fs.readdirSync(dir).filter(n=>n.endsWith('.js')).sort())files.push(path.join(dir,file))
 for(const file of files)sum.update(path.basename(file)+'\0').update(fs.readFileSync(file,'utf8').replaceAll('\r\n','\n')).update('\0')
 return sum.digest('hex')
}
async function main(){
 if(process.argv[2]==='--fingerprint'){console.log(fingerprint());return}
 const out=path.resolve(process.argv[2]);fs.mkdirSync(out,{recursive:true})
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await browser.newPage({reducedMotion:'reduce'})
  p.on('pageerror',e=>console.log(e.message))
  await p.goto(pathToFileURL(path.join(design,'rules.html')).href)
  await p.waitForSelector('body[data-ready]')
  for(const file of ['js/singularity.js','js/score.js','js/transitions.js'])
   await p.addScriptTag({path:path.join(design,file)})
  const {palette,orbit,jobs}=await p.evaluate(prepare)
  if(jobs.filter(job=>live.test(job.id)).length!==24)throw Error('Live geometry list changed')
  const target=path.join(out,'ink.bin'),fd=fs.openSync(target+'.tmp','w')
  function write(b){fs.writeSync(fd,b)}
  function int(x){const b=Buffer.alloc(4);b.writeInt32LE(x);write(b)}
  write(Buffer.from(palette,'base64'));write(Buffer.from(Float32Array.from(orbit).buffer));int(jobs.length)
  for(const [i,{id,start,end,box}] of jobs.entries()){
   int(id.length);write(Buffer.from(id))
   for(const n of [start,end,...box])int(n)
   let size=0,peak=0
   for(let t=start;t<=end;t++){
    // Keep the same canvas history as the full reference. Chromium changes
    // its raster backend after repeated readbacks, including scratch layers.
    const [z,used]=await p.evaluate(([i,t])=>window.plates(i,t),[i,t])
    if(live.test(id)){int(0);continue}
    const b=Buffer.from(z,'base64');int(b.length);write(b);size+=b.length;peak=Math.max(used,peak)
   }
   console.log(id,end-start+1,size,peak)
   if(!live.test(id)&&peak<80)throw Error('Empty drawing: '+id)
  }
  fs.closeSync(fd);fs.renameSync(target+'.tmp',target)
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
