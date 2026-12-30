const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {once}=require('node:events'),{spawn,execFileSync}=require('node:child_process'),{pathToFileURL}=require('node:url')
const {chromium}=require('../../../../.godot/character-check/node_modules/playwright-core')
const ffmpeg=path.resolve(__dirname,'../../../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')

const runFF=(args)=>execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-xerror','-y',...args],{cwd:__dirname,windowsHide:true})
async function render(p){
 const sheet=await p.evaluate(()=>{
  const g=surface(1660,860)
  g.fillStyle='#191820';g.fillRect(0,0,1660,860)
  for(const [id,f] of [86,86,108,108].entries()){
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
  for(const [id,key] of [[0,19],[1,19],[0,37],[1,37],[2,19],[3,19]]){
   await p.evaluate(key=>{routeSeed=key;choose(key)},key)
   for(let f=0;f<180;f++){
    const data=await p.evaluate(([f,id])=>{
     six.draw(f,id,true,true)
     return screen.toDataURL('image/jpeg',.99).split(',')[1]
    },[f,id])
    if(!enc.stdin.write(Buffer.from(data,'base64')))await once(enc.stdin,'drain')
   }
   console.log('Rendered',id,key)
  }
 }finally{enc.stdin.end()}
 assert.equal((await done)[0],0)
 const filter=['[0:v]crop=1280:552:0:0,split=2[a][b]',
  "[a]select='lt(mod(n,360),180)',setpts=N/(30*TB)[top]",
  "[b]select='gte(mod(n,360),180)',setpts=N/(30*TB)[bottom]",
  '[top][bottom]vstack=inputs=2[out]'].join(';')
 for(const [name,ss,t] of [['pairs',0,24],['ellipse',24,12]]){
  runFF(['-ss',String(ss),'-t',String(t),'-i','arena.mp4','-filter_complex',filter,'-map','[out]','-c:v','libx264','-crf','13','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',name+'.mp4'])
 }
 for(const name of ['arena','pairs','ellipse'])runFF(['-i',name+'.mp4','-f','null','-'])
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
  await p.keyboard.press('g');await p.click('#next')
  assert.deepEqual(await p.evaluate(()=>[choice,frame]),[0,76])
  const order=()=>p.evaluate(()=>wanderStudy.order.join())
  const before=await order()
  await p.click('#again');await p.waitForFunction(()=>frame>=136)
  assert.equal(await order(),before)
  await p.click('#roll');assert.notEqual(await order(),before)
  await p.click('#second');assert.equal(await order(),'1,0,1,1,0,1,0')
  await p.click('#sample');await p.evaluate(()=>{clock=179})
  await p.waitForFunction(()=>choice===1);await p.evaluate(()=>play(false))
  const report=await p.evaluate(()=>{
   const {orbit,bridges,branches,large,order}=wanderStudy
   const {P,T}=studies,{targets,dist}=compass
   if(orbit.some(p=>!p.every(Number.isFinite)))throw Error('Lorenz')
   const lens=large.mirrors.map(m=>dist(m,P)+dist(m,T))
   if(Math.max(...lens)-Math.min(...lens)>1e-6||lens[0]<800)throw Error('ellipse')
   const colors=new Set(),routes=new Set()
   for(let i=0;i<500;i++){
    const n=i*7769
    six.plan(n,true)
    for(const e of events)colors.add(e.ink)
    wanderStudy.plan(n)
    routes.add(order.join(''))
    if(!order.includes(1)||!order.includes(0)||!order.some((x,j)=>j&&x===order[j-1]))throw Error('route')
    order.forEach((v,j)=>{
     const prev=j?targets[order[j-1]]:P
     if(dist(bridges[j][0],prev)>1e-7||dist(bridges[j].at(-1),targets[v])>1e-7||dist(branches[j].at(-1),targets[v])>1e-7)throw Error('pin')
    })
   }
   const pixels=r=>ctx.getImageData(...r).data
   const eq=(a,b)=>a.every((v,i)=>v===b[i])
   choice=0;routeSeed=19;choose(19);jump(0)
   const hud=six.hud.map(pixels),list=[]
   let strikes=0
   for(const key of [19,37]){
    routeSeed=key;choose(key);list.push(order.join(''))
    for(let id=0;id<(key===19?4:2);id++){
     const pair=id>>1,hits=six.hits[pair]
     if(dist(compass.geometry(pair*180+hits[0],0).P,P)>.01)throw Error('hand')
     for(const f of [...hits,32,54,72,86,113,133,157]){
      six.draw(f,id)
      if(six.hud.some((r,i)=>!eq(hud[i],pixels(r))))throw Error('HUD '+id+' '+f)
      const j=hits.indexOf(f)
      if(j<0)continue
      const who=wanderStudy.target(pair,j)
      for(let i=0;i<2;i++){
       const [x,y]=targets[i],p=pixels([x-2,y-2,4,4])
       const flash=p.some((c,k)=>k%4===0&&c>242&&p[k+1]>235)
       if(flash!==(i===who))throw Error('impact '+id+' '+f+' '+i)
      }
      strikes++
     }
     six.draw(85,id)
     const ref=pixels([0,54,1280,490])
     six.draw(85,id,false)
     if(eq(ref,pixels([0,54,1280,490])))throw Error('draft')
     six.draw(152,id);six.draw(85,id)
     const back=pixels([0,54,1280,490])
     if(ref.reduce((n,x,i)=>n+(back[i]!==x),0)>ref.length*.001)throw Error('seek')
    }
   }
   routeSeed=19;choose(19);jump(0)
   return {strikes,list,colors:colors.size,routes:routes.size,ellipseLength:lens[0]}
  })
  console.log(report);assert.equal(report.strikes,36);assert.equal(report.colors,8)
  if(process.argv.includes('--video'))await render(p)
  assert.deepEqual(errors,[])
  console.log('PASS G / H / A+ / A')
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
