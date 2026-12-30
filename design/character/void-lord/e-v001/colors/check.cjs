const {chromium}=require('../../../../../.godot/character-check/node_modules/playwright-core')
const {spawn}=require('node:child_process'),{once}=require('node:events')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const root=path.resolve(__dirname,'../../../../..'),file=path.join(__dirname,'index.html')
const ffmpeg=path.join(root,'.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
async function exportClip(p,grid){
 const name=grid?'compare':'arena'
 const child=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',grid?'15':'30','-vcodec','png','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','12','-pix_fmt','yuv420p','-movflags','+faststart',path.join(__dirname,name+'.mp4')],{stdio:['pipe','ignore','inherit'],windowsHide:true})
 const done=once(child,'close')
 try{
  for(let i=0;i<(grid?120:480);i++){
   const data=await p.evaluate(({i,grid})=>{
    mode=grid?'grid':'full'
    floor=grid&&i>=60?'sand':'dark'
    choice=grid?0:Math.floor(i/60)
    render(i%60)
    if(!grid)caption(choice,44,104,240,50)
    return screen.toDataURL().split(',')[1]
   },{i,grid})
   const bytes=Buffer.from(data,'base64')
   if(grid&&i%60===26)fs.writeFileSync(path.join(__dirname,i<60?'dark.png':'sand.png'),bytes)
   if(!child.stdin.write(bytes))await once(child.stdin,'drain')
   if(i%120===0)console.log(name,i)
  }
 }finally{child.stdin.end()}
 assert.equal((await done)[0],0)
}
async function main(){
 const br=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await br.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('requestfailed',r=>errors.push(r.url()))
  const ready=()=>p.waitForSelector('#picker button',{timeout:8000})
  await p.goto(pathToFileURL(file).href);await ready()
  const click=s=>p.locator(s).click()
  assert.equal(await p.locator('#picker button').count(),8)
  await click('#play');await p.waitForFunction(()=>position>28);await click('#peak')
  await click('#map button:last-child')
  await p.keyboard.press('8');await click('#framing button:last-child')
  assert.equal(await p.evaluate(()=>mode+floor+choice),'fullsand7')
  await p.keyboard.press('ArrowLeft')
  assert.equal(await p.inputValue('#seek'),'25')
  await click('#use');await p.waitForSelector('#events button',{state:'attached'})
  assert.equal(await p.inputValue('#ink'),'7')
  for(const id of ['0','1','2','3','4','5','6','7','random']){
   await p.selectOption('#ink',id)
   await p.evaluate(()=>{cue();play(false);show(26)})
  }
  await p.route('http://ink.test/**',r=>{
   const local=path.resolve(root,'.'+decodeURIComponent(new URL(r.request().url()).pathname))
   if(!local.startsWith(root+path.sep)||!fs.existsSync(local))return r.abort()
   return r.fulfill({path:local})
  })
  await p.goto('http://ink.test/design/character/void-lord/e-v001/colors/index.html');await ready()
  for(const width of [390,768,1440]){
   await p.setViewportSize({width,height:980})
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
  const result=await p.evaluate(()=>{
   const snap=(i,f)=>{
    mode='full';choice=i;render(f)
    return ctx.getImageData(180,245,280,250).data
   }
   const same=(x,y)=>x.every((v,i)=>y[i]===v)
   for(const sky of ['dark','sand']){
    floor=sky
    const a=snap(0,17),b=snap(0,34),peaks=[]
    for(let i=0;i<8;i++){
     if(!same(a,snap(i,17))||!same(b,snap(i,34)))throw Error('idle changed')
     const c=snap(i,26)
     if(peaks.some(v=>same(c,v)))throw Error('duplicate '+i)
     peaks.push(c)
    }
    const d=rig.sprite('D',24)
    if(separation(0,d,24,8,16)[0]!==d)throw Error('original changed')
    const mono=separation(6,d,24,8,16)[0].getContext('2d').getImageData(0,0,600,650).data
    for(let j=0;j<mono.length;j+=4)if(mono[j]!==mono[j+1]||mono[j]!==mono[j+2])throw Error('monochrome')
   }
   return '8 distinct palettes, D1 original, D7 neutral, unchanged E, both scenes'
  })
  console.log(result)
  assert.deepEqual(errors,[])
  if(process.argv.includes('--video')){
   await exportClip(p,true)
   await exportClip(p,false)
  }
  assert.deepEqual(errors,[])
 }finally{await br.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
