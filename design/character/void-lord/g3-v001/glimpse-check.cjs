const {chromium}=require('../../../../.godot/character-check/node_modules/playwright-core')
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events')
const dir=__dirname,workspace=path.resolve(dir,'../../../..')
const qa=path.join(workspace,'build/void-g3-v001')
async function run(){
 fs.mkdirSync(qa,{recursive:true})
 const br=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking']})
 try{
 const page=await br.newPage({viewport:{width:1280,height:980},reducedMotion:'reduce'}),errors=[]
 page.on('pageerror',e=>{console.log(e);errors.push(String(e))})
 page.on('requestfailed',r=>errors.push(r.url()))
 await page.goto(pathToFileURL(path.join(dir,'glimpse.html')).href+'#21-usual')
 await page.waitForSelector('#events button',{state:'attached',timeout:10000})
 const hit=s=>page.locator(s).click()
 const plan=await page.evaluate(()=>events)
 console.log(plan)
 assert.deepEqual([...new Set(plan.map(e=>e.id))].sort(),['A','B'])
 assert.ok(await page.evaluate(()=>!active&&seed===21))
 await page.screenshot({path:qa+'/glimpse.jpg'})
 await hit('#play');await page.waitForFunction(()=>frame>1);await hit('#play')
 await page.check('#markers')
 await hit('#events button:last-child')
 assert.equal(await page.inputValue('#seek'),String(plan.at(-1).start+plan.at(-1).enter))
 await page.selectOption('#speed','1.5')
 await hit('#framing button:last-child');await hit('#floors button:last-child')
 await page.locator('#seek').fill('899');await hit('#next')
 assert.equal(await page.inputValue('#seek'),'0')
 await hit('#back');assert.equal(await page.inputValue('#seek'),'899')
 await page.check('#locked');await hit('#play');await page.waitForFunction(()=>frame<100)
 assert.equal(await page.evaluate(()=>seed),21)
 await page.uncheck('#locked');await page.locator('#seek').fill('899');await hit('#play')
 await page.waitForFunction(()=>seed!==21)
 await hit('#play')
 await page.selectOption('#density','rare');await hit('#new')
 await page.selectOption('#density','often')
 for(let width of [390,780,1280]){await page.setViewportSize({width,height:900});assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))}
 await page.selectOption('#density','usual');await page.evaluate(()=>{drawSchedule(21);jump(0,true)})
 assert.deepEqual(await page.evaluate(()=>events),plan)
 await hit('#floors button:first-child')
 await page.uncheck('#motion')
 assert.ok(await page.evaluate(()=>{jump(40);return !motion&&basePhase('G')===cache.get('darkG')}))
 await page.check('#motion')
 const rig=await page.evaluate(()=>{
  const {pose,skin,faces,nodes}=idleRig
  let min=1,drift=0,lengthError=0
  const boot=nodes.filter(p=>p.y===1440&&((p.x>=400&&p.x<=432)||(p.x>=544&&p.x<=608)))
  if(!boot.length)throw Error('missing boot samples')
  for(let i=0;i<720;i++){
   const b=pose(i);skin(b)
   for(const [a,k,c] of faces)min=Math.min(min,((k.u-a.u)*(c.v-a.v)-(k.v-a.v)*(c.u-a.u))/64)
   for(const v of boot)drift=Math.max(drift,Math.abs(2*v.u-96-v.x),Math.abs(2*v.v-96-v.y))
   for(const m of [b.near,b.far])lengthError=Math.max(lengthError,Math.abs(Math.hypot(m.c,m.s)-1))
  }
  jump(899,true);jump(frame+1)
  if(offset!==180||frame!==0)throw Error('idle reset across schedule boundary')
  jump(frame-1)
  if(offset!==0||frame!==899)throw Error('reverse step')
  jump(0,true)
  return {min,drift,lengthError}
 })
 console.log('720 poses',rig)
 assert.ok(rig.min>.1&&rig.drift<.001&&rig.lengthError<1e-10)
 const stats=await page.evaluate(()=>{
  let total=0,peak=0
  for(let i=0;i<1000;i++){
   const list=schedule(i*413719,'usual')
   let span=0,last=-500
   for(const e of list){
    if(e.start-last<75||!['A','B'].includes(e.id)||e.end>=900||
     e.hold<18||e.hold>27||e.enter<6||e.enter>9||e.exit<6||e.exit>9||
     e.end-e.start!==e.enter+e.hold+e.exit)throw Error('timing')
    span+=e.end-e.start;last=e.end
   }
   total+=span;peak=Math.max(span,peak)
  }
  return [total/9000,peak/9]
 })
 console.log('mean / peak event %',stats)
 await page.addStyleTag({content:'body{margin:0;background:black}#screen{position:fixed;inset:0 auto auto 0;height:720px;width:1280px;max-width:none;z-index:10}'})
 const snap=async f=>{
  await page.evaluate(f=>jump(f),f)
  return await page.screenshot({clip:{x:0,y:0,width:1280,height:720},type:'png'})
 }
 const checks=[...plan.flatMap(e=>[e.start+Math.floor(e.enter/2),e.start+e.enter,e.end-Math.ceil(e.exit/2)]),720,899];for(let i of [0,...checks])fs.writeFileSync(qa+'/stage'+i+'.png',await snap(i))
 const {loadImage,createCanvas}=require('../../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
 const compare=async index=>{
  const g=createCanvas(1280,720).getContext('2d')
  g.drawImage(await loadImage(qa+'/stage'+index+'.png'),0,0)
  return [[237,496,165,21],[581,190,699,320],[0,528,1280,192]].map(z=>g.getImageData(...z).data)
 }
 const original=await compare(0)
 for(let i of checks){
  const current=await compare(i)
  for(let n=0;n<3;n++)assert.ok(original[n].every((v,j)=>v===current[n][j]),'UI '+n+' frame '+i)
 }
 assert.ok(fs.readFileSync(qa+'/stage0.png').equals(fs.readFileSync(qa+'/stage720.png')),'24s idle loop')
 assert.ok(!fs.readFileSync(qa+'/stage0.png').equals(fs.readFileSync(qa+'/stage899.png')),'moving in G3')
 assert.deepEqual(errors,[])
 console.log('UI / timing / seam checks OK')
 if(!process.argv.includes('--video'))return
 await page.route('http://idle.test/**',route=>{
  const p=path.resolve(workspace,'.'+decodeURIComponent(new URL(route.request().url()).pathname))
  if(!p.startsWith(workspace+path.sep)||!fs.existsSync(p))return route.abort()
  return route.fulfill({path:p})
 })
 await page.goto('http://idle.test/design/character/void-lord/g3-v001/glimpse.html#21-usual')
 await page.waitForSelector('#events button',{state:'attached'})
 await page.evaluate(()=>{framing='near';jump(0,true)})
 const enc=spawn(path.join(workspace,'.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'),['-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec','png','-framerate','30','-i','pipe:0','-an','-c:v','libx264','-crf','14','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',path.join(dir,'glimpse-shift.mp4')],{stdio:['pipe','ignore','inherit'],windowsHide:true})
 const closed=once(enc,'close')
 const capture=async n=>Buffer.from(await page.evaluate(i=>{
  jump(i)
  return screen.toDataURL('image/png').split(',')[1]
 },n),'base64')
 for(let i=0;i<900;i++){
  const buf=await capture(i)
  if(i%150===0)console.log('Frame',i)
  if(!enc.stdin.write(buf))await once(enc.stdin,'drain')
  if(checks.includes(i))fs.writeFileSync(qa+'/flash'+i+'.png',buf)
 }
 enc.stdin.end();assert.equal((await closed)[0],0)
 assert.deepEqual(errors,[])
 console.log('900 frames exported')
 }finally{await br.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
