const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {once}=require('node:events'),{spawn,execFileSync}=require('node:child_process'),{pathToFileURL}=require('node:url')
const {chromium}=require('../../../../.godot/character-check/node_modules/playwright-core')
const ffmpeg=path.resolve(__dirname,'../../../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')

const runFF=(args)=>execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-xerror','-y',...args],{cwd:__dirname,windowsHide:true})
async function render(p){
 const sheet=await p.evaluate(()=>{
  const g=surface(1660,1290)
  g.fillStyle='#191820';g.fillRect(0,0,1660,1290)
  for(const [id,f] of [105,92,66,64,85,98].entries()){
   six.draw(f,id)
   const x=8+830*(id%2),y=430*(id>>1)+5
   g.drawImage(screen,153,54,1126,503,x,y,814,364)
   g.fillStyle='#f4b4b4';g.font='italic 26px Georgia';g.fillText(six.letters[id],x+13,y+401)
   g.fillStyle='#f2ebee';g.font='21px Microsoft YaHei';g.fillText(six.names[id],x+52,y+401)
   g.fillStyle='#cbbfc9';g.font='17px Microsoft YaHei';g.fillText(six.types[id>>1],x+713,y+401)
  }
  return g.canvas.toDataURL().split(',')[1]
 })
 fs.writeFileSync(path.join(__dirname,'frames.png'),Buffer.from(sheet,'base64'))
 const enc=spawn(ffmpeg,['-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-crf','13','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart','arena.mp4'],{windowsHide:true,cwd:__dirname,stdio:['pipe','ignore','inherit']})
 const done=once(enc,'close')
 try{
  for(let id=0;id<6;id++){
   for(let f=0;f<180;f++){
    const data=await p.evaluate(([f,id])=>{
     six.draw(f,id,true,true)
     return screen.toDataURL('image/jpeg',.99).split(',')[1]
    },[f,id])
    if(!enc.stdin.write(Buffer.from(data,'base64')))await once(enc.stdin,'drain')
   }
   console.log('Rendered','ABCDEF'[id])
  }
 }finally{enc.stdin.end()}
 assert.equal((await done)[0],0)
 const filter=['[0:v]crop=1280:552:0:0,split=2[a][b]',
  "[a]select='lt(mod(n,360),180)',setpts=N/(30*TB)[top]",
  "[b]select='gte(mod(n,360),180)',setpts=N/(30*TB)[bottom]",
  '[top][bottom]vstack=inputs=2[out]'].join(';')
 runFF(['-i','arena.mp4','-filter_complex',filter,'-map','[out]','-c:v','libx264','-crf','13','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart','pairs.mp4'])
 for(const name of ['arena','pairs'])runFF(['-i',name+'.mp4','-f','null','-'])
}
async function run(){
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage({reducedMotion:'reduce'}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('requestfailed',r=>errors.push(r.url()))
  await p.goto(pathToFileURL(path.join(__dirname,'index.html')).href)
  await p.waitForSelector('body[data-ready]',{timeout:9000})
  for(const width of [360,768,1440]){
   await p.setViewportSize({width,height:960})
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
  await p.click('#swap');assert.deepEqual(await p.evaluate(()=>[choice,frame]),[1,65])
  await p.keyboard.press('f');await p.click('#next')
  assert.deepEqual(await p.evaluate(()=>[choice,frame]),[5,68])
  await p.click('#bursts');assert.equal(await p.evaluate(()=>events.length),0)
  await p.click('#again');await p.waitForFunction(()=>events.length&&frame>=137)
  await p.click('#sample')
  await p.evaluate(()=>{clock=179})
  await p.waitForFunction(()=>choice===1)
  await p.evaluate(()=>{play(false);choice=0;choose(19);jump(0)})
  const report=await p.evaluate(()=>{
   const {P,T,mirrors,iter,interpolant,nodes,cells,seeds}=studies,{dist}=compass
   const lengths=mirrors.map(q=>dist(P,q)+dist(q,T))
   if(Math.max(...lengths)-Math.min(...lengths)>1e-6)throw Error('ellipse')
   if(!iter.slice(1).every((v,i)=>Math.abs(v)<Math.abs(iter[i]))||Math.abs(iter[4])>.003)throw Error('root')
   if(nodes.some(([x,y])=>Math.abs(y-interpolant(x,nodes))>1e-6))throw Error('interpolation')
   cells.forEach((poly,i)=>{
    if(poly.length<3||poly.some(v=>seeds.some(q=>dist(v,q)+1e-6<dist(v,seeds[i]))))throw Error('cell')
   })
   const colors=new Set()
   for(let n=0;n<500;n++){
    six.plan(n*7769,true)
    for(const e of events){
     colors.add(e.ink)
     if(e.start%180<136||e.end%180>=180||e.end%180<e.start%180)throw Error('glitch')
    }
   }
   if(colors.size!==8)throw Error('palette')
   choose(19)
   const pixels=r=>ctx.getImageData(...r).data
   const eq=(a,b)=>a.every((x,i)=>x===b[i])
   const hud=six.hud.map(pixels)
   const h=six.hits
   let strikes=0
   for(let id=0;id<6;id++){
    const pair=id>>1
    const first=h[pair][0]
    if(dist(compass.geometry(pair*180+first,0).P,P)>.01)throw Error('hand')
    for(const f of [...h[pair],25,60,84,126,152]){
     six.draw(f,id)
     if(six.hud.some((r,i)=>!eq(hud[i],pixels(r))))throw Error('HUD '+id+' '+f)
     if(h[pair].includes(f)){
      for(const [x,y] of compass.targets.slice(0,pair?2:1)){
       const p=pixels([x-2,y-2,4,4])
       if(!p.some((c,i)=>i%4===0&&c>242&&p[i+1]>235))throw Error('hit '+id+' '+f)
       strikes++
      }
     }
    }
    six.draw(80,id);const ref=pixels([0,54,1280,490])
    six.draw(80,id,false)
    if(eq(ref,pixels([0,54,1280,490])))throw Error('sketch')
    six.draw(155,id);six.draw(80,id)
    // Chrome may round edge texels differently when switching canvas backends.
    const back=pixels([0,54,1280,490])
    const changed=ref.reduce((n,v,i)=>n+(v!==back[i]),0)
    if(changed>ref.length*.001)throw Error('seek '+id+' '+changed)
   }
   return {strikes,inks:events.map(e=>e.ink+1),colors:colors.size,modes:modes.pairs.length}
  })
  console.log(report);assert.equal(report.strikes,40)
  if(process.argv.includes('--video'))await render(p)
  assert.deepEqual(errors,[])
  console.log('PASS six studies')
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
