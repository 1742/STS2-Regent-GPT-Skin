const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {once}=require('node:events'),{spawn,execFileSync}=require('node:child_process'),{pathToFileURL}=require('node:url')
const {chromium}=require('../../../../.godot/character-check/node_modules/playwright-core')
const ffmpeg=path.resolve(__dirname,'../../../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')

const runFF=(args)=>execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-xerror','-y',...args],{cwd:__dirname,windowsHide:true})
async function render(p){
 const sheet=await p.evaluate(()=>{
  const g=surface(1920,960),frames=[56,56,71,81,81,91,74,76,73]
  g.fillStyle='#191820';g.fillRect(0,0,1920,960)
  for(const [id,f] of frames.entries()){
   rules.draw(id,f,true,false)
   const x=5+640*(id%3),y=320*Math.floor(id/3)+4
   g.drawImage(screen,66,60,1144,482,x,y,630,266)
   g.fillStyle='#ffa6ac';g.font='italic bold 25px Georgia';g.fillText(rules.codes[id],x+10,y+299)
   g.fillStyle='#f7f0f1';g.font='20px Microsoft YaHei';g.fillText(rules.names[id],x+66,y+299)
   g.fillStyle='#cfc6cd';g.font='16px Microsoft YaHei';g.fillText(rules.tags[Math.floor(id/3)],x+580,y+299)
  }
  return g.canvas.toDataURL().split(',')[1]
 })
 fs.writeFileSync(path.join(__dirname,'frames.png'),Buffer.from(sheet,'base64'))
 const enc=spawn(ffmpeg,['-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-crf','13','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart','arena.mp4'],{windowsHide:true,cwd:__dirname,stdio:['pipe','ignore','inherit']})
 const done=once(enc,'close')
 try{
  for(let f=0;f<1620;f++){
   const data=await p.evaluate(f=>{
    if(f%180===0)select(f/180);show(f%180)
    return screen.toDataURL('image/jpeg',.99).split(',')[1]
   },f)
   if(!enc.stdin.write(Buffer.from(data,'base64')))await once(enc.stdin,'drain')
   if(f%180===0)console.log('Rendered',f)
  }
 }finally{enc.stdin.end()}
 assert.equal((await done)[0],0)

 // A triptych per class, using the very same encoded source frames at 2/3 speed.
 const chunks=[]
 for(let i=0;i<3;i++){
  const start=[19,38,20][i],end=[157,146,146][i]
  for(let j=0;j<3;j++){
   const n=i*3+j
   chunks.push('[0:v]trim=start_frame='+(180*n+start)+':end_frame='+(180*n+end)+',setpts=PTS-STARTPTS,crop=1060:536:106:0[v'+n+']')
  }
  chunks.push([0,1,2].map(j=>'[v'+(3*i+j)+']').join('')+'vstack=inputs=3[c'+i+']')
 }
 chunks.push('[c0][c1][c2]concat=n=3:v=1:a=0,setpts=1.5*PTS[out]')
 runFF(['-i','arena.mp4','-filter_complex',chunks.join(';'),'-map','[out]','-r','20','-c:v','libx264','-crf','14','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart','compare.mp4'])
 for(const name of ['arena','compare'])runFF(['-i',name+'.mp4','-f','null','-'])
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
  await p.click('#directions button:nth-child(5)')
  assert.equal(await p.evaluate(()=>id===4&&frame===62),true)
  await p.click('#next');assert.equal(await p.inputValue('#seek'),'81')
  await p.click('#slow');await p.waitForFunction(()=>running&&frame>=44)
  await p.click('#bursts');assert.equal(await p.evaluate(()=>events.length),0)
  await p.click('#again');await p.click('#sample')
  const proof=await p.evaluate(()=>{
   play(false)
   const colors=new Set()
   for(let n=0;n<400;n++){
    rules.plan(n*7769,true)
    for(const e of events){
     if(e.start%180<=rules.beats[Math.floor(e.start/180)].at(-1)+5)throw Error('flash')
     colors.add(e.ink)
    }
   }
   if(colors.size!==8)throw Error('ink coverage')
   const pixels=r=>ctx.getImageData(...r).data
   const equal=(a,b)=>a.every((v,i)=>v===b[i])
   choose(19);show(0)
   const hud=six.hud.slice(1).map(pixels)
   const shells=[[802,398,21,15],[1015,416,22,17]],idle=shells.map(pixels)
   let strikes=0,hand=0
   for(let i=0;i<9;i++){
    select(i)
    const k=Math.floor(i/3),h=rules.beats[k]
    for(const f of [h[0],k?132:112])hand=Math.max(hand,compass.dist(compass.geometry(f+k*180,0).P,studies.P))
    for(const f of [...h,rules.peaks[k],events[k].start%180+9]){
     show(f)
     if(six.hud.slice(1).some((r,j)=>!equal(hud[j],pixels(r))))throw Error('hud '+i+' '+frame)
     if(h.includes(f)){
      compass.targets.forEach(([x,y],j)=>{
       const a=pixels([x-5,y-5,10,10])
       const struck=a.some((v,z)=>z%4===0&&v>240&&a[z+1]>230)
       if(struck!==(!j||k===1||k===2&&f===132))throw Error('impact '+i+' '+f+' '+j)
       strikes+=Number(struck)
      })
     }else if(shells.some((r,j)=>!equal(idle[j],pixels(r))))throw Error('foe '+i+' '+f)
    }
    const f=rules.peaks[k],r=[100,65,1050,445]
    show(f);const ref=pixels(r);rules.draw(i,f,false)
    if(equal(ref,pixels(r)))throw Error('missing draft '+i)
    show(6);show(f)
    if(pixels(r).reduce((n,x,j)=>n+(x!==ref[j]),0)>ref.length*.001)throw Error('seek '+i)
   }
   if(hand>1e-6)throw Error('pin')
   for(let f=53;f<119;f++){
    const {curves}=guards.field(f)
    if(curves.some(ps=>ps.slice(1).some((p,i)=>compass.dist(p,ps[i])>20)))throw Error('contour '+f)
   }
   select(0);jump(0)
   return {strikes,hand,colors:colors.size,tiles:powers.tiles.length}
  })
  console.log(proof);assert.equal(proof.strikes,72)
  if(process.argv.includes('--video'))await render(p)
  assert.deepEqual(errors,[])
  console.log('PASS nine rules')
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
