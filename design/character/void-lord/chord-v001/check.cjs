const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {once}=require('node:events'),{spawn,execFileSync}=require('node:child_process'),{pathToFileURL}=require('node:url')
const {chromium}=require('../../../../.godot/character-check/node_modules/playwright-core')
const ffmpeg=path.resolve(__dirname,'../../../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
async function video(p,folder,slow,closeup){
 const name=slow?'slow.mp4':'arena.mp4'
 await p.evaluate(flag=>{el('near').checked=flag},slow&&closeup)
 const enc=spawn(ffmpeg,['-loglevel','error','-y','-f','image2pipe','-framerate',slow?'15':'30','-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-crf','13','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',name],{windowsHide:true,cwd:folder,stdio:['pipe','ignore','inherit']})
 const done=once(enc,'close')
 try{
  for(let f=slow?9:0;f<(slow?204:720);f++){
   const img=await p.evaluate(f=>{show(f);return screen.toDataURL('image/jpeg',.99).split(',')[1]},f)
   if(!enc.stdin.write(Buffer.from(img,'base64')))await once(enc.stdin,'drain')
   if(f%180===0)console.log('video',f)
  }
 }finally{enc.stdin.end()}
 assert.equal((await done)[0],0)
 execFileSync(ffmpeg,['-loglevel','error','-xerror','-i',name,'-f','null','-'],{cwd:folder,windowsHide:true})
}
async function run({folder=__dirname,closeup=true,frames,verify}={}){
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage({reducedMotion:'reduce'}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('requestfailed',r=>errors.push(r.url()))
  await p.goto(pathToFileURL(path.join(folder,'index.html')).href)
  await p.waitForSelector('body[data-ready]',{timeout:8000})
  for(const width of [390,768,1440]){
   await p.setViewportSize({width,height:950})
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
  const click=id=>p.click('#'+id)
  await click('next')
  assert.equal(await p.inputValue('#seek'),'41')
  await click('once')
  await p.waitForFunction(()=>frame>22&&running)
  await p.evaluate(()=>{clock=slowEnd-1})
  await p.waitForFunction(()=>!running&&frame===197)
  for(const id of ['0','1']){
   await p.selectOption('#target',id)
   assert.ok(await p.evaluate(id=>shots.every(s=>s.who===+id),id))
  }
  await click('single')
  await p.waitForFunction(()=>frame>=412&&running)
  await p.evaluate(()=>{clock=stopAt-1})
  await p.waitForFunction(()=>!running&&frame===487)
  await click('near');await click('sketch');await click('bursts')
  assert.equal(await p.evaluate(()=>events.length),0)
  await click('again');await p.waitForFunction(()=>seed!==19)
  await click('sample');await p.evaluate(()=>play(false))
  if(verify)await verify(p)
  const proof=await p.evaluate(()=>{
   const palettes=new Set()
   for(let n=0;n<500;n++){
    const attacks=sequence.plan(n*7267,'alt',true)
    for(const d of events){
     if(!inks[d.ink]||attacks.some(a=>a.start<d.end&&d.start<a.end))throw Error('burst clash')
     palettes.add(d.ink)
    }
   }
   choose(19)
   let maxError=0
   for(let j=0;j<5;j++)for(let i=0;i<2;i++){
    const {P,T,O,M,R}=sequence.geometry(i,j)
    const dot=(T[0]-P[0])*(T[0]-O[0])+(T[1]-P[1])*(T[1]-O[1])
    maxError=Math.max(maxError,Math.abs(dot),Math.abs(R-compass.dist(T,M)),Math.abs(R-compass.dist(P,M)))
   }
   const same=(a,b)=>a.every((v,i)=>v===b[i])
   const pixels=r=>ctx.getImageData(...r).data
   const hud=()=>[[0,0,1280,53],[787,303,51,49],[980,320,83,53],[739,455,157,47],[948,475,158,28],[242,495,155,24],[0,563,1280,157]].map(pixels)
   show(0)
   const h=hud(),ref=pixels([0,0,1280,720]),boxes=[[778,383,73,52],[992,399,68,52]],foes=boxes.map(pixels)
   show(720);if(!same(ref,pixels([0,0,1280,720])))throw Error('loop mismatch')
   for(const shot of shots){
    const {P}=sequence.geometry(shot.who,shot.j)
    const tip=compass.geometry(shot.hit,shot.who).P
    const up=compass.geometry(shot.hit-7,shot.who).P
    if(P[1]-up[1]<10)throw Error('wrist '+shot.hit)
    maxError=Math.max(maxError,compass.dist(tip,P))
    for(const age of [-7,0,4,13]){
     show(shot.hit+age)
     if(hud().some((v,i)=>!same(v,h[i])))throw Error('HUD '+frame)
     if(age===0&&same(foes[shot.who],pixels(boxes[shot.who])))throw Error('missing impact')
    }
   }
   for(const e of events)show(e.start+6)
   show(149)
   const side=pixels([990,117,230,180])
   chord.draw(149,false,false,window.singularity)
   if(same(side,pixels([990,117,230,180])))throw Error('missing draft')
   show(0)
   const blank=pixels([990,117,230,180]);show(209)
   if(!same(blank,pixels([990,117,230,180])))throw Error('draft still visible')
   return {maxError,inks:palettes.size,hits:shots.map(s=>s.hit),bursts:events.map(e=>e.ink+1)}
  })
  console.log(proof);assert.ok(proof.maxError<1e-7&&proof.inks===8)
  if(process.argv.includes('--video')){
   const data=await p.evaluate(frames=>{
    const sheet=surface(1560,922)
    sheet.fillStyle='#1a1920';sheet.fillRect(0,0,1560,922)
    const items=frames||[[32,'第一张 · 抬腕'],[91,'第三张 · 续圆'],[149,'第五张 · 落笔'],[175,'收手 · 随机失同步']]
    for(const [i,[f,name]] of items.entries()){
     show(f)
     const x=(i%2)*784,y=(i>>1)*461
     sheet.drawImage(screen,64,54,1152,530,x,y+34,776,357)
     sheet.fillStyle='#f5e9ea';sheet.font='21px Microsoft YaHei'
     sheet.fillText(name,x+18,y+435)
     sheet.fillStyle='#e4aaae';sheet.font='18px Consolas'
     sheet.fillText((f/30).toFixed(2)+' s',x+684,y+435)
    }
    return sheet.canvas.toDataURL().split(',')[1]
   },frames)
   fs.writeFileSync(path.join(folder,'frames.png'),Buffer.from(data,'base64'))
   await video(p,folder,false,closeup);await video(p,folder,true,closeup)
  }
  assert.deepEqual(errors,[])
  console.log('PASS geometry, target change, random inks, HUD, playback, loop and layouts')
 }finally{await b.close()}
}
module.exports=run
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1})
