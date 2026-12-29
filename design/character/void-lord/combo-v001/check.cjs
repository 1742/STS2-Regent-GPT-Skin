const {chromium}=require('../../../../.godot/character-check/node_modules/playwright-core')
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events')
const dir=__dirname,workspace=path.resolve(dir,'../../../..'),qa=path.join(workspace,'build/void-combo-v001')
async function run(){
 fs.mkdirSync(qa,{recursive:true})
 const br=await chromium.launch({channel:'chrome',headless:true})
 try{
 const page=await br.newPage({viewport:{width:1280,height:940},reducedMotion:'reduce'}),errors=[]
 page.on('pageerror',e=>{console.log(e);errors.push(String(e))})
 page.on('requestfailed',r=>errors.push(r.url()))
 await page.goto(pathToFileURL(path.join(dir,'index.html')).href)
 await page.evaluate(()=>ready)
 await page.click('#closeup');await page.click('nav button[value="143"]');await page.click('#next')
 assert.equal(await page.inputValue('#seek'),'144')
 await page.click('#prev');await page.screenshot({path:qa+'/close.jpg'})
 await page.click('#wide');await page.evaluate(()=>go(0))
 await page.screenshot({path:qa+'/wide.jpg'})
 await page.route('http://motion.test/**',route=>{
  const p=path.resolve(workspace,'.'+decodeURIComponent(new URL(route.request().url()).pathname))
  if(!p.startsWith(workspace+path.sep)||!fs.existsSync(p))return route.abort()
  return route.fulfill({path:p})
 })
 await page.goto('http://motion.test/design/character/void-lord/combo-v001/index.html')
 await page.evaluate(()=>ready)
 const exportBoard=async(list,file)=>{
  const jpg=await page.evaluate(frames=>{
   const b=document.createElement('canvas'),c=b.getContext('2d')
   b.width=1440;b.height=Math.ceil(frames.length/3)*320
   frames.forEach((t,i)=>{
    draw(t,false)
    const x=i%3*480,y=Math.floor(i/3)*320,p=duel.pose(t),[ax,ay]=p.origin
    c.drawImage(screenCanvas,ax-189,ay-300,480,320,x,y,480,320)
    c.fillStyle='#eee';c.font='14px monospace';c.fillText(t,x+16,y+25)
   })
   return b.toDataURL('image/jpeg',.96).split(',')[1]
  },list)
  fs.writeFileSync(path.join(qa,file+'.jpg'),Buffer.from(jpg,'base64'))
 }
 await exportBoard([0,43,54,60,66,70,75,83,93,97,100,104,113,125,143],'a')
 await exportBoard([151,156,158,160,162,164,166,170,174,185,201,214,221,232,250],'b')
 await exportBoard([117,119,121,123,125,127,129,131,133],'lift')
 const report=await page.evaluate(()=>{
  const {pose,sub}=duel
  let maxKnee=-Infinity,maxTip=-Infinity,gap=Infinity
  for(let t=0;t<=276;t++){
   const p=pose(t)
   for(const l of p.limbs){
    maxKnee=Math.max(maxKnee,l.knee[1])
    maxTip=Math.max(maxTip,l.tip[1])
    gap=Math.min(gap,318+l.tip[1],260+l.tip[0],340-l.tip[0])
   }
  }
  const atShell=(t,i)=>{
   const p=pose(t),l=p.limbs[i],u=(805-p.origin[0]-l.hand[0])/(l.tip[0]-l.hand[0])
   if(!p.onSite||u<=0||u>1)throw Error('short swing')
   return p.origin[1]+l.hand[1]+u*(l.tip[1]-l.hand[1])
  }
  const contact=[atShell(70,1),atShell(100,0),atShell(164,0),atShell(164,1)]
  const read=t=>{draw(t,false);return ctx.getImageData(0,0,1280,720).data}
  const a=read(0),b=read(276)
  let diff=0
  for(let i=0;i<a.length;i++)diff+=Math.abs(a[i]-b[i])
  return {maxKnee,maxTip,gap,contact,diff:diff/a.length}
 })
 console.log(report)
 assert.ok(report.maxKnee < -5 && report.maxTip < -2 && report.gap>5)
 assert.ok(report.contact.every(y=>y>376&&y<436))
 assert.ok(report.diff<.01)
 assert.deepEqual(errors,[])
 if(process.argv.includes('--video'))await encode(page)
 }finally{await br.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
async function encode(page){
 for(const near of [false,true]){
  const file=near?'close.mp4':'combo.mp4'
  const enc=spawn(path.join(workspace,'.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'),
   ['-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec','png','-framerate',near?'30':'60','-i','pipe:0','-an','-c:v','libx264','-crf','13','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',path.join(dir,file)],
   {stdio:['pipe','ignore','inherit'],windowsHide:true})
  const closed=once(enc,'close')
  for(let i=near?54:0;i<(near?220:276);i++){
   const buf=Buffer.from(await page.evaluate(([t,n])=>{draw(t,n);return screenCanvas.toDataURL().split(',')[1]},[i,near]),'base64')
   if(!enc.stdin.write(buf))await once(enc.stdin,'drain')
  }
  enc.stdin.end();assert.equal((await closed)[0],0)
  console.log(file)
 }
}
