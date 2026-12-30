const {chromium}=require('../../../../.godot/character-check/node_modules/playwright-core')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {spawn}=require('node:child_process'),{once}=require('node:events'),{pathToFileURL}=require('node:url')
const dir=path.dirname(require.main.filename),root=path.resolve(dir,'../../../..'),study=path.basename(dir)
const flat=study==='e2-v001',sample=flat?19:6,qa=path.join(root,'build/void-'+study)
const ffmpeg=path.join(root,'.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
fs.mkdirSync(qa,{recursive:true})
async function exportVideo(page){
 const clips=['arena','near'].map(name=>{
  const child=spawn(ffmpeg,['-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','png','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','13','-pix_fmt','yuv420p','-movflags','+faststart',path.join(dir,name+'.mp4')],{stdio:['pipe','ignore','inherit'],windowsHide:true})
  return {child,done:once(child,'close')}
 })
 try{
  for(let i=0;i<720;i++){
   const frames=await page.evaluate(f=>{
    if(window.flatLord)floor=f<360?'dark':'sand'
    return ['full','near'].map(mode=>{
     framing=mode;display(f);return screen.toDataURL().split(',')[1]
    })
   },i)
   for(let j=0;j<2;j++){
    const stream=clips[j].child.stdin
    if(!stream.write(Buffer.from(frames[j],'base64')))await once(stream,'drain')
   }
   if(i%120===0)console.log('video',i)
  }
 }finally{
  for(const c of clips)c.child.stdin.end()
 }
 for(const c of clips)assert.equal((await c.done)[0],0)
}
async function run(){
 const br=await chromium.launch({headless:true,channel:'chrome'})
 try{
  const p=await br.newPage({viewport:{width:1440,height:1024},reducedMotion:'reduce'}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('requestfailed',r=>errors.push(r.url()))
  const load=async url=>{
   await p.goto(url+'#'+sample+'-usual')
   await p.waitForSelector('#events button',{state:'attached',timeout:12000})
  }
  await load(pathToFileURL(path.join(dir,'index.html')).href)
  const click=s=>p.locator(s).click()
  await click('#play');await p.waitForFunction(()=>frame>1);await click('#play')
  await p.check('#markers')
  await click('#events button:first-child')
  assert.equal(await p.evaluate(()=>at(frame).id),'D')
  await click('#floors button:last-child');await click('#framing button:first-child')
  await p.selectOption('#speed','.25')
  assert.deepEqual(await p.evaluate(()=>Object.keys(window.lordInputs).sort()),flat?['E2']:['D','E'])
  assert.deepEqual(await p.locator('#cues button').evaluateAll(bs=>bs.map(b=>b.value)),['D'])
  assert.equal(await p.inputValue('#ink'),'random')
  await click('#cues button')
  await p.evaluate(()=>{play(false);jump(24)})
  assert.equal(await p.evaluate(()=>at(frame).id),'D')
  await click('#replay');await p.evaluate(()=>play(false))
  await p.locator('#seek').fill('719');await click('#next')
  assert.equal(await p.inputValue('#seek'),'0')
  await click('#back');assert.equal(await p.inputValue('#seek'),'719')
  await p.selectOption('#density','off')
  assert.equal(await p.evaluate(()=>events.length),0)
  await p.selectOption('#speed','1')
  await click('#sample')
  await p.check('#locked')
  await p.evaluate(()=>jump(718));await p.waitForFunction(()=>frame<90)
  assert.equal(await p.evaluate(()=>seed),sample)
  await p.uncheck('#locked');await p.evaluate(()=>jump(718));await p.waitForFunction(()=>seed!==sampleSeed)
  await p.evaluate(()=>play(false))
  for(const width of [390,780,1440]){
   await p.setViewportSize({width,height:980})
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
  const metrics=await p.evaluate(()=>{
   let drift=0,min=1,margin=Infinity,max=0,visible=0
   const boots=rig.nodes.filter(v=>v.y>=1376&&v.x>=384&&v.x<=640)
   for(let f=0;f<720;f++){
    rig.skin(rig.pose(f))
    for(const [a,b,c] of rig.faces){
     const d=((b.u-a.u)*(c.v-a.v)-(c.u-a.u)*(b.v-a.v))/64
     min=Math.min(min,d);max=Math.max(max,d)
     margin=Math.min(margin,a.u,608-a.u,a.v,864-a.v)
    }
    for(const v of boots)drift=Math.max(drift,Math.abs(v.u*2-96-v.x),Math.abs(v.v*2-96-v.y))
   }
   const seen=new Set()
   for(let i=0;i<1000;i++){
    const seq=schedule(i*421327,'usual')
    let last=-90
    for(const e of seq){
     if(e.start-last<90||e.end>=720)throw Error('spacing')
     if(e.id!=='D'||!inks[e.ink]||e.ink!==inkIndex(e))throw Error('unexpected variant')
     seen.add(e.ink)
     visible+=e.end-e.start;last=e.end
    }
   }
   if(seen.size!==8)throw Error('missing palettes')
   return {min,max,drift,margin,meanE:1-visible/720000}
  })
  console.log(metrics)
  assert.ok(metrics.min>.1&&metrics.drift<.001&&metrics.margin>0)
  // A page-local route permits pixel comparison without reading file:// images.
  await p.route('http://e.test/**',r=>{
   const file=path.resolve(root,'.'+decodeURIComponent(new URL(r.request().url()).pathname))
   if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return r.abort()
   return r.fulfill({path:file})
  })
  await load('http://e.test/design/character/void-lord/'+study+'/index.html')
  console.log(await p.evaluate(()=>events))
  const report=await p.evaluate(()=>{
   const checks=[0,50,719,...events.flatMap(e=>[e.start,e.start+3,e.start+8,e.end-3,e.end-1,e.end])]
   const plan=events
   const frames={}
   const same=(a,b)=>a.every((v,i)=>v===b[i])
   for(const sky of ['sand','dark']){
    floor=sky;framing='full'
    const get=()=>[[232,495,171,21],[630,288,521,234],[0,530,1280,190]].map(r=>ctx.getImageData(...r).data)
    const person=()=>ctx.getImageData(184,244,280,251).data
    display(0)
    const ref=get(),start=person()
    for(const f of checks){
     display(f)
     const current=get()
     if(current.some((a,i)=>!same(a,ref[i])))throw Error('UI drift '+f)
     const rendered=person(),ev=at(f)
     events=[];display(f);events=plan
     const equal=same(person(),rendered)
     if(!ev&&!equal||ev&&f===ev.start+8&&equal)throw Error('transition '+f)
    }
    display(720)
    if(!same(person(),start))throw Error('loop mismatch')
    display(31)
    if(same(person(),start))throw Error('no idle movement')
    const board=document.createElement('canvas');board.width=1600;board.height=616
    const c=board.getContext('2d');framing='near'
    const snapshots=window.flatLord&&sky==='sand'?events.slice(-3):events.slice(0,3)
    for(const [i,f] of [32,...snapshots.map(e=>e.start+9)].entries()){
     const id=display(f),j=id==='D'?inkIndex(at(frame)):-1
     c.drawImage(screen,410,55,460,644,i*400,0,400,560)
     c.fillStyle='#191722';c.fillRect(i*400,560,400,56)
     c.fillStyle=tones[id];c.font='22px Microsoft YaHei';c.textAlign='center';c.fillText((j<0?idleName+'   '+labels.E:'D'+(j+1)+'   '+inks[j][0])+'    '+(f/30).toFixed(2)+' s',i*400+200,596)
    }
    frames[sky]=board.toDataURL().split(',')[1]
   }
   return frames
  })
  for(const [sky,data] of Object.entries(report))fs.writeFileSync(path.join(process.argv.includes('--video')?dir:qa,sky+'.png'),Buffer.from(data,'base64'))
  assert.deepEqual(errors,[])
  console.log('Controls, loop, both stages, all cues and UI checks passed.')
  if(process.argv.includes('--video'))await exportVideo(p)
  assert.deepEqual(errors,[])
 }finally{await br.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
