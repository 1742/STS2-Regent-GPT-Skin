const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {once}=require('node:events'),{spawn,execFileSync}=require('node:child_process'),{pathToFileURL}=require('node:url')
const {chromium}=require('../../../../.godot/character-check/node_modules/playwright-core')
const ffmpeg=path.resolve(__dirname,'../../../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
async function video(p){
 const enc=spawn(ffmpeg,['-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-crf','13','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart','arena.mp4'],{windowsHide:true,cwd:__dirname,stdio:['pipe','ignore','inherit']})
 const done=once(enc,'close')
 try{
  for(let f=0;f<720;f++){
   const img=await p.evaluate(f=>{show(f);return screen.toDataURL('image/jpeg',.99).split(',')[1]},f)
   if(!enc.stdin.write(Buffer.from(img,'base64')))await once(enc.stdin,'drain')
   if(f%180===0)console.log('video',f)
  }
 }finally{enc.stdin.end()}
 assert.equal((await done)[0],0)
 execFileSync(ffmpeg,['-loglevel','error','-y','-i','arena.mp4','-vf','trim=start_frame=14:end_frame=170,setpts=2*(PTS-STARTPTS)','-r','15','-an','-c:v','libx264','-crf','13','-pix_fmt','yuv420p','-movflags','+faststart','slow.mp4'],{cwd:__dirname,windowsHide:true})
}
async function run(){
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage({reducedMotion:'reduce'}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('requestfailed',r=>errors.push(r.url()))
  await p.goto(pathToFileURL(path.join(__dirname,'index.html')).href)
  await p.waitForSelector('body[data-ready]',{timeout:8000})
  for(const width of [390,768,1440]){
   await p.setViewportSize({width,height:950})
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
  const click=id=>p.click('#'+id)
  await click('next')
  assert.equal(await p.inputValue('#seek'),'53')
  await click('once')
  await p.waitForFunction(()=>frame>22&&running)
  await p.evaluate(()=>{clock=slowEnd-1})
  await p.waitForFunction(()=>!running&&frame===81)
  for(const id of ['0','1']){
   await p.selectOption('#target',id)
   assert.ok(await p.evaluate(id=>shots.every(s=>s.who===+id),id))
  }
  await click('blink');await click('bursts')
  assert.equal(await p.evaluate(()=>events.length),0)
  await click('again');await p.waitForFunction(()=>seed!==19)
  await click('sample');await p.evaluate(()=>play(false))
  const proof=await p.evaluate(()=>{
   const palettes=new Set()
   for(let n=0;n<500;n++){
    const attacks=battle.plan(n*7267,'alt',true)
    for(const d of events){
     if(!inks[d.ink]||attacks.some(a=>a.start<d.end+6&&d.start<a.end+6))throw Error('burst clash')
     palettes.add(d.ink)
    }
   }
   choose(19)
   let maxError=0
   for(let f=0;f<720;f++)for(let i=0;i<2;i++){
    const {P,T,O,M,R}=compass.geometry(f,i)
    const dot=(T[0]-P[0])*(T[0]-O[0])+(T[1]-P[1])*(T[1]-O[1])
    maxError=Math.max(maxError,Math.abs(dot),Math.abs(R-Math.hypot(T[0]-M[0],T[1]-M[1])))
   }
   const same=(a,b)=>a.every((v,i)=>v===b[i])
   const pixels=r=>ctx.getImageData(...r).data
   const hud=()=>[[0,0,1280,53],[787,303,51,49],[980,320,83,53],[739,455,157,47],[948,475,158,28],[242,495,155,24],[0,563,1280,157]].map(pixels)
   show(0)
   const h=hud(),ref=pixels([0,0,1280,720]),boxes=[[778,383,73,52],[992,399,68,52]],foes=boxes.map(pixels)
   show(720);if(!same(ref,pixels([0,0,1280,720])))throw Error('loop mismatch')
   for(const s of shots){
    for(const age of [0,8,16,22,26,27,28,30,35,39,49,51]){
     show(s.start+age)
     if(hud().some((v,i)=>!same(v,h[i])))throw Error('HUD '+frame)
     if(age===27&&same(foes[s.who],pixels(boxes[s.who])))throw Error('missing impact')
     if(age===27){
      const cut=pixels([239,275,127,213]);battle.draw(frame,false)
      if(same(cut,pixels([239,275,127,213])))throw Error('missing blink')
     }
    }
   }
   return {maxError,inks:palettes.size,hits:shots.map(s=>s.start+27),bursts:events.map(e=>e.ink+1)}
  })
  console.log(proof);assert.ok(proof.maxError<1e-7&&proof.inks===8)
  if(process.argv.includes('--video')){
   const data=await p.evaluate(()=>{
    const sheet=surface(1560,984)
    sheet.fillStyle='#1a1920';sheet.fillRect(0,0,1560,984)
    const items=[[38,'定圆'],[46,'求交'],[53,'引切线 · 命中'],[92,'E2 · 随机失同步']]
    for(const [i,[f,name]] of items.entries()){
     show(f)
     const x=(i%2)*784,y=(i>>1)*492
     sheet.drawImage(screen,159,55,960,548,x,y,776,443)
     sheet.fillStyle='#f5e9ea';sheet.font='21px Microsoft YaHei'
     sheet.fillText(name,x+18,y+475)
     sheet.fillStyle='#e4aaae';sheet.font='18px Consolas'
     sheet.fillText((f/30).toFixed(2)+' s',x+684,y+475)
    }
    return sheet.canvas.toDataURL().split(',')[1]
   })
   fs.writeFileSync(path.join(__dirname,'frames.png'),Buffer.from(data,'base64'))
   await video(p)
  }
  assert.deepEqual(errors,[])
  console.log('PASS geometry, target change, random inks, HUD, playback, loop and layouts')
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
