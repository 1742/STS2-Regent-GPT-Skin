const {chromium}=require('../../../../.godot/character-check/node_modules/playwright-core')
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events')
const dir=__dirname,workspace=path.resolve(dir,'../../../..'),qa=path.join(workspace,'build/void-g3-v001')
async function run(){
 fs.mkdirSync(qa,{recursive:true})
 const br=await chromium.launch({channel:'chrome',headless:true})
 try{
 const page=await br.newPage({viewport:{width:1280,height:940},reducedMotion:'reduce'}),errors=[]
 page.on('pageerror',e=>{console.log(e);errors.push(String(e))})
 page.on('console',m=>{if(m.type()==='error')console.log(m.text())})
 page.on('requestfailed',r=>errors.push(r.url()))
 const wait=()=>page.waitForSelector('#loading',{state:'hidden',timeout:15000})
 await page.goto(pathToFileURL(path.join(dir,'entry.html')).href)
 await wait()
 const hit=s=>page.locator(s).click()
 await hit('#start');await page.waitForFunction(()=>frame>46);await hit('#play')
 await hit('#shots button[value="70"]');await hit('#next');assert.equal(await page.inputValue('#seek'),'71')
 await hit('#back');await page.screenshot({path:qa+'/entry-ui.jpg'})
 await hit('#floors button:last-child');await hit('#framing button:last-child')
 for(const w of [390,780,1280]){
  await page.setViewportSize({width:w,height:940})
  assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
 }
 await page.evaluate(()=>{for(let f of [0,50,57,58,59,60,65,66,74,85,86,100,194,202,224,269])go(f)})
 await page.route('http://idle.test/**',route=>{
  const p=path.resolve(workspace,'.'+decodeURIComponent(new URL(route.request().url()).pathname))
  if(!p.startsWith(workspace+path.sep)||!fs.existsSync(p))return route.abort()
  return route.fulfill({path:p})
 })
 await page.goto('http://idle.test/design/character/void-lord/g3-v001/entry.html')
 await wait()
 const board=await page.evaluate(()=>{
  const b=surface(1440,1350)
  const list=[25,51,57,58,59,60,61,63,65,66,70,76,81,86,201]
  list.forEach((f,i)=>{go(f);b.drawImage(screen,i%3*480,Math.floor(i/3)*270,480,270)})
  return b.canvas.toDataURL('image/jpeg',.95).split(',')[1]
 })
 fs.writeFileSync(qa+'/entry-review.jpg',Buffer.from(board,'base64'))
 const report=await page.evaluate(()=>{
  let err=0
  for(let i=58;i<86;i++){
   go(i);const o=geometry()
   for(const a of o.axes)err=Math.max(err,Math.abs(Math.abs((o.x-a.x)*Math.sin(a.a)-(o.y-a.y)*Math.cos(a.a))-o.r))
  }
  const diff=(a,b)=>{
   let d=0
   for(let j=0;j<a.length;j++)d+=Math.abs(a[j]-b[j])
   return d/a.length
  }
  const read=f=>{go(f);return ctx.getImageData(0,0,1280,720).data}
  const still=(f)=>{
   go(f)
   return [[0,0,1280,160],[535,160,745,560],[0,495,535,225],[0,160,110,335]].map(r=>ctx.getImageData(...r).data)
  }
  let shift=0
  for(const key of ['dark','sand']){
   floor=key
   const start=still(0)
   for(let f=45;f<=86;f++){
    const samples=still(f)
    samples.forEach((sample,i)=>shift=Math.max(shift,diff(sample,start[i])))
   }
  }
  floor='dark'
  const idle=read(201)
  if(el('echo').checked||astraEntry.face||el('shots').textContent.includes('金瞳'))throw Error('portrait in entry')
  el('echo').click()
  if(!diff(idle,read(201)))throw Error('optional B')
  el('echo').click()
  return {err,shift,landing:diff(read(85),read(86)),repeat:diff(read(60),read(60))}
 })
 console.log(report);assert.ok(report.err<1e-8&&report.shift===0&&report.landing<1&&report.repeat===0)
 assert.deepEqual(errors,[])
 if(!process.argv.includes('--video'))return
 const enc=spawn(path.join(workspace,'.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'),['-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec','png','-framerate','30','-i','pipe:0','-an','-c:v','libx264','-crf','13','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',path.join(dir,'entry-direct.mp4')],{stdio:['pipe','ignore','inherit'],windowsHide:true})
 const closed=once(enc,'close')
 for(let i=0;i<270;i++){
  const buf=Buffer.from(await page.evaluate(n=>{go(n);return screen.toDataURL().split(',')[1]},i),'base64')
  if(!enc.stdin.write(buf))await once(enc.stdin,'drain')
 }
 enc.stdin.end();assert.equal((await closed)[0],0)
 const shots=await page.evaluate(()=>{
  const b=surface(1536,864)
  ;[32,52,57,59,61,64,70,76,98].forEach((f,i)=>{
   go(f);b.drawImage(screen,i%3*512,Math.floor(i/3)*288,512,288)
  })
  return b.canvas.toDataURL('image/jpeg',.97).split(',')[1]
 })
 fs.writeFileSync(path.join(dir,'entry-direct.jpg'),Buffer.from(shots,'base64'))
 console.log('270 frames OK')
 }finally{await br.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
