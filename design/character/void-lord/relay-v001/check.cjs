const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {once}=require('node:events'),{spawn,execFileSync}=require('node:child_process'),{pathToFileURL}=require('node:url')
const {chromium}=require('../../../../.godot/character-check/node_modules/playwright-core')
const ffmpeg=path.resolve(__dirname,'../../../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')

const runFF=(args)=>execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-xerror','-y',...args],{cwd:__dirname,windowsHide:true})
async function render(p){
 const sheet=await p.evaluate(()=>{
  const g=surface(1660,1290)
  g.fillStyle='#191820';g.fillRect(0,0,1660,1290)
  const frames=[[63,'共弦圆展开为椭圆'],[461,'切线与曲线弯成圆'],[142,'反射点撑开凸包'],[509,'凸包散成墨粒'],[194,'分区卷成洛伦兹轨迹'],[602,'墨粒汇入涡线']]
  for(const [id,[f,title]] of frames.entries()){
   relay.draw(f,true,false)
   const x=8+830*(id%2),y=430*(id>>1)+5
   g.drawImage(screen,153,54,1126,503,x,y,814,364)
   g.fillStyle='#f4b4b4';g.font='italic 26px Georgia';g.fillText(id%2?"II":"I",x+13,y+401)
   g.fillStyle='#f2ebee';g.font='21px Microsoft YaHei';g.fillText(title,x+52,y+401)
   g.fillStyle='#cbbfc9';g.font='17px Microsoft YaHei';g.fillText((f/30).toFixed(2)+" s",x+713,y+401)
  }
  return g.canvas.toDataURL().split(',')[1]
 })
 fs.writeFileSync(path.join(__dirname,'frames.png'),Buffer.from(sheet,'base64'))
 const enc=spawn(ffmpeg,['-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-crf','13','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart','arena.mp4'],{windowsHide:true,cwd:__dirname,stdio:['pipe','ignore','inherit']})
 const done=once(enc,'close')
 try{
  for(let f=0;f<720;f++){
   const data=await p.evaluate(f=>{
    show(f)
    return screen.toDataURL('image/jpeg',.99).split(',')[1]
   },f)
   if(!enc.stdin.write(Buffer.from(data,'base64')))await once(enc.stdin,'drain')
   if(f%180===0)console.log('Rendered',f)
  }
 }finally{enc.stdin.end()}
 assert.equal((await done)[0],0)
 const parts=[[33,85],[115,174],[160,210],[270,321],[443,485],[475,524],[575,615],[603,650]]
 // Keep complete source frames. Each handoff starts with a few frames of the previous impact.
 const filter=parts.map(([a,b],i)=>'[0:v]trim=start_frame='+a+':end_frame='+b+',setpts=PTS-STARTPTS[v'+i+']').join(';')
  +';'+parts.map((_,i)=>'[v'+i+']').join('')+'concat=n='+parts.length+':v=1:a=0,setpts=2*PTS[out]'
 runFF(['-i','arena.mp4','-filter_complex',filter,'-map','[out]','-r','15','-c:v','libx264','-crf','13','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart','slow.mp4'])
 for(const name of ['arena','slow'])runFF(['-i',name+'.mp4','-f','null','-'])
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
  await p.click('#next');assert.equal(await p.inputValue('#seek'),'119')
  await p.click('#slow');await p.waitForFunction(()=>running&&stop===171)
  await p.evaluate(()=>{clock=170});await p.waitForFunction(()=>!running&&frame===171)
  await p.click('#directions button:nth-child(8)')
  await p.waitForFunction(()=>running&&frame>=480)
  await p.click('#bursts');assert.equal(await p.evaluate(()=>events.length),0)
  await p.click('#again');await p.click('#sample')
  const proof=await p.evaluate(()=>{
   play(false)
   const {cards,rounds,contacts}=score,{dist,geometry}=compass
   const colors=new Set(),endpoints=new Set()
   for(let n=0;n<500;n++){
    score.plan(n*7769,true)
    endpoints.add(rounds[0].target)
    if(wanderStudy.order.at(-1)!==rounds[0].target)throw Error('wrong endpoint')
    if(events.some(e=>contacts.some(c=>c.hit>=e.start-8&&c.hit<=e.end+8)))throw Error('flash')
    for(const e of events)colors.add(e.ink)
   }
   if(endpoints.size!==2||colors.size!==8)throw Error('seed distribution')
   const pixels=r=>ctx.getImageData(...r).data
   const equal=(a,b)=>a.every((v,i)=>v===b[i])
   choose(19);show(0)
   const hud=six.hud.slice(1).map(pixels)
   const hand=Math.max(...cards.map(c=>dist(geometry(c.hit,0).P,studies.P)))
   if(hand>1e-6)throw Error('missed tap '+hand)
   let strikes=0
   for(const c of contacts){
    show(c.hit)
    if(six.hud.slice(1).some((r,i)=>!equal(hud[i],pixels(r))))throw Error('hud at '+frame)
    if(score.active(frame).c!==c.c)throw Error('stage changed at '+frame)
    compass.targets.forEach(([x,y],i)=>{
     const patch=pixels([x-5,y-5,10,10])
     const struck=c.c.code==='X'?patch[0]<100:patch.some((v,k)=>k%4===0&&v>240&&patch[k+1]>230)
     if(struck!==c.who.includes(i))throw Error('impact at '+frame+' foe '+i)
     strikes+=Number(struck)
    })
   }
   for(const e of events)show(e.start+6)
   // Use the opaque part of the shell. The outline blends with the moving draft.
   const foe=[797,392,39,25]
   show(0);const idle=pixels(foe);show(607)
   if(!equal(idle,pixels(foe)))throw Error('beam on bystander')
   for(const f of [63,134,187,289,462,497,510,599,634]){
    show(f);const r=[0,54,1280,480],ref=pixels(r)
    relay.draw(f,false);if(equal(ref,pixels(r)))throw Error('missing draft')
    show(345);show(f)
    const res=pixels(r)
    if(res.reduce((n,x,i)=>n+(x!==ref[i]),0)>ref.length*.001)throw Error('seek '+f)
   }
   for(const n of [37,19]){
    choose(n)
    for(const f of [173,193,207,264,288,295,305,311,320])show(f)
   }
   jump(0)
   return {cards:cards.length,beats:contacts.length,strikes,hand,colors:colors.size,order:wanderStudy.order.join('')}
  })
  console.log(proof);assert.equal(proof.strikes,36);assert.equal(proof.beats,28)
  if(process.argv.includes('--video'))await render(p)
  assert.deepEqual(errors,[])
  console.log('PASS mixed card playback')
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
