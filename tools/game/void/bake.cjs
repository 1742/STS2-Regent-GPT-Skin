// Bake only the E2 deformation field and paper layers. No battle screenshot or UI.
const fs=require('node:fs'), path=require('node:path'), {pathToFileURL}=require('node:url')
const root=path.resolve(__dirname,'../../..')
const {chromium}=require(path.join(root,'.godot/character-check/node_modules/playwright-core'))
async function run(){
 const out=path.resolve(process.argv[2])
 fs.mkdirSync(out,{recursive:true})
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await browser.newPage({reducedMotion:'reduce'})
  await p.goto(pathToFileURL(path.join(root,'design/character/void-lord/residue-v001/index.html')).href)
  await p.waitForSelector('body[data-ready]')
  const data=await p.evaluate(()=>{
   const png=g=>g.canvas.toDataURL().split(',')[1]
   const paper=surface(1920,1080),e=surface(1024,1536)
   paper.drawImage(art.paper,0,0,1920,1080)
   e.drawImage(art.E2,-7,0)
   // 24s at 15 Hz, bilinear interpolation in the vertex shader. Last row is
   // the raised arm minus its neutral pose on exactly the same idle frame.
   const w=33*49, xy=new Float32Array(w*361*2)
   function capture(t,row,sign=1){
    rig.skin(rig.pose(t))
    for(let y=0;y<49;y++)for(let x=0;x<33;x++){
     const v=rig.nodes[y*130+x*2],i=(row*w+y*33+x)*2
     xy[i]+=sign*((v.u-48)*2-v.x)
     xy[i+1]+=sign*((v.v-48)*2-v.y)
    }
   }
   for(let f=0;f<360;f++)capture(720+2*f,f)
   capture(69,360);capture(789,360,-1)
   if(!xy.every(Number.isFinite)||!xy.slice(-w*2).some(x=>Math.abs(x)>40))throw Error('E2 pose mismatch')
   const bytes=new Uint8Array(xy.buffer),chunks=[]
   for(let i=0;i<bytes.length;i+=16384)chunks.push(String.fromCharCode(...bytes.subarray(i,i+16384)))
   return {'field.bin':btoa(chunks.join('')),'e2.png':png(e),'paper.png':png(paper),'proof.png':png(rewrite.resource.proof)}
  })
  for(const [name,s] of Object.entries(data))fs.writeFileSync(path.join(out,name),Buffer.from(s,'base64'))
  // Sample the actual wrist tracks used by the attack, skill, defence and power previews.
  // Subtract the matching idle pose, so replaying a gesture never resets the idle clock.
  await p.goto(pathToFileURL(path.join(root,'design/character/void-lord/rules-v001/index.html')).href)
  await p.waitForSelector('body[data-ready]')
  const deltas=await p.evaluate(()=>{
   const rows=45,grid=33*49,field=new Float32Array(4*rows*grid*2)
   function sample(t,row,sign){
    rig.skin(rig.pose(t))
    for(let y=0;y<49;y++)for(let x=0;x<33;x++){
     const v=rig.nodes[y*130+x*2],i=(row*grid+y*33+x)*2
     field[i]+=sign*((v.u-48)*2-v.x)
     field[i+1]+=sign*((v.v-48)*2-v.y)
    }
   }
   for(let type=3;type>=0;type--){
    if(type===0)sequence.rounds.splice(0,sequence.rounds.length,{start:0,end:55,first:18,last:18,taps:[18],count:1})
    for(let i=0;i<rows;i++){
     const f=Math.round([0,33,233,393][type]+i*[43,63,52,71][type]/44)
     sample(f,type*rows+i,1);sample(f+720,type*rows+i,-1)
    }
   }
   const b=new Uint8Array(field.buffer),chunks=[]
   for(let i=0;i<b.length;i+=16384)chunks.push(String.fromCharCode(...b.subarray(i,i+16384)))
   return btoa(chunks.join(''))
  })
  fs.appendFileSync(path.join(out,'field.bin'),Buffer.from(deltas,'base64'))
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
