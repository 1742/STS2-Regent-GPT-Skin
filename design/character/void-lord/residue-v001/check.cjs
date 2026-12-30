const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {once}=require('node:events'),{spawn,execFileSync}=require('node:child_process'),{pathToFileURL}=require('node:url')
const {chromium}=require('../../../../.godot/character-check/node_modules/playwright-core')
const ffmpeg=path.resolve(__dirname,'../../../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')

const runFF=(args)=>execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-xerror','-y',...args],{cwd:__dirname,windowsHide:true})
async function render(p){
 const sheet=await p.evaluate(()=>{
  const g=surface(1680,1230),frames=[52,57,54,56,58,55]
  g.fillStyle='#1b1921';g.fillRect(0,0,1680,1230)
  for(const [i,f] of frames.entries()){
   residue.draw(i,f,false,false)
   const x=6+840*(i%2),y=410*Math.floor(i/2)+5
   g.drawImage(screen,0,54,1280,532,x,y,828,344)
   g.fillStyle='#f9b4bf';g.font='italic bold 29px Georgia';g.fillText(residue.codes[i],x+17,y+383)
   g.fillStyle='#fff7f1';g.font='22px Microsoft YaHei';g.fillText(residue.names[i],x+64,y+382)
   g.fillStyle='#cbc1cc';g.font='17px Microsoft YaHei';g.fillText(residue.routes[i],x+278,y+381)
  }
  return g.canvas.toDataURL().split(',')[1]
 })
 fs.writeFileSync(path.join(__dirname,'frames.png'),Buffer.from(sheet,'base64'))
 const enc=spawn(ffmpeg,['-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-crf','13','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart','arena.mp4'],{windowsHide:true,cwd:__dirname,stdio:['pipe','ignore','inherit']})
 const done=once(enc,'close')
 try{
  for(let f=0;f<1080;f++){
   const data=await p.evaluate(f=>{
    if(f%180===0)select(f/180);show(f%180)
    return screen.toDataURL('image/jpeg',.99).split(',')[1]
   },f)
   if(!enc.stdin.write(Buffer.from(data,'base64')))await once(enc.stdin,'drain')
   if(f%180===0)console.log('Rendered',f)
  }
 }finally{enc.stdin.end()}
 assert.equal((await done)[0],0)


 const crop=(n,a,b,tag)=>'[0:v]trim=start_frame='+(180*n+a)+':end_frame='+(180*n+b)+',setpts=PTS-STARTPTS,crop=1280:554:0:0['+tag+']'
 const encode=(filters,file,fps=15)=>runFF(['-i','arena.mp4','-filter_complex',filters.join(';'),'-map','[out]','-r',String(fps),'-c:v','libx264','-crf','14','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',file])
 // Each triptych compares one new variant to the two original takes.
 const triples=[]
 for(let i=0;i<4;i++){
  for(const [j,k] of [0,i+2,1].entries())triples.push(crop(k,23,98,'x'+i+j))
  triples.push('[x'+i+'0][x'+i+'1][x'+i+'2]vstack=inputs=3[p'+i+']')
 }
 triples.push('[p0][p1][p2][p3]concat=n=4:v=1:a=0,setpts=2*PTS[out]')
 encode(triples,'compare.mp4')
 const six=Array.from({length:6},(_,i)=>crop(i,0,180,'v'+i))
 for(let i=0;i<3;i++)six.push('[v'+(2*i)+'][v'+(2*i+1)+']hstack=inputs=2[p'+i+']')
 six.push('[p0][p1][p2]vstack=inputs=3,scale=1920:1248:flags=lanczos[out]')
 encode(six,'six.mp4',30)
 // Crop near the character. Use the source top bar as a synchronized caption.
 const near=[]
 for(let i=2;i<6;i++){
  near.push('[0:v]trim=start_frame='+(180*i+21)+':end_frame='+(180*i+102)+',setpts=PTS-STARTPTS,split[a'+i+'][b'+i+']')
  near.push('[a'+i+']crop=512:288:106:224,scale=768:432:flags=lanczos[m'+i+']')
  near.push('[b'+i+']crop=512:50:600:0,scale=768:76[n'+i+']')
  near.push('[n'+i+'][m'+i+']vstack[v'+i+']')
 }
 near.push('[v2][v3]hstack[t]','[v4][v5]hstack[b]','[t][b]vstack,setpts=2*PTS[out]')
 encode(near,'near.mp4')
 for(const name of ['arena','compare','six','near'])runFF(['-i',name+'.mp4','-f','null','-'])
}
async function run(){
 // Keep the same raster backend across repeated pixel reads of the C/D reference frames.
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-accelerated-2d-canvas']})
 try{
  const p=await b.newPage({reducedMotion:'reduce'}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('requestfailed',r=>errors.push(r.url()))
  await p.goto(pathToFileURL(path.join(__dirname,'index.html')).href)
  await p.waitForSelector('body[data-ready]',{timeout:18000})
  assert.equal(await p.evaluate(()=>residue.codes[id]),'J')
  assert.equal(await p.isChecked('#auto'),false)
  for(const width of [360,768,1440]){
   await p.setViewportSize({width,height:960})
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
  await p.click('#directions button:nth-child(5)')
  assert.equal(await p.evaluate(()=>id===4&&frame===55),true)
  await p.keyboard.down('c');assert.equal(await p.evaluate(()=>preview),0)
  await p.keyboard.up('c');assert.equal(await p.evaluate(()=>preview),null)
  await p.keyboard.down('d');assert.equal(await p.evaluate(()=>preview),1)
  await p.keyboard.up('d')
  await p.click('#next');assert.equal(await p.inputValue('#seek'),'57')
  await p.click('#closeup');await p.click('#slow');await p.waitForFunction(()=>running&&frame>=40)
  await p.click('#bursts');assert.equal(await p.evaluate(()=>events.length),0)
  await p.click('#again');await p.click('#sample')
  const proof=await p.evaluate(()=>{
   play(false)
   const colors=new Set()
   for(let n=0;n<500;n++){
    residue.plan(n*7769,true)
    for(const e of events){
     if(e.start<135||e.end>178)throw Error('burst outside idle')
     colors.add(e.ink)
    }
   }
   if(colors.size!==8)throw Error('ink coverage')
   const pixels=r=>ctx.getImageData(...r).data
   const equal=(a,b)=>a.every((v,i)=>v===b[i])
   choose(19);select(0)
   const full=[0,0,1280,720],lead=[193,250,258,241]
   const fixed=[[0,0,1280,49],[797,393,39,25],[1007,411,41,28],[277,500,95,7],[763,465,103,6],[980,482,103,5],[578,590,112,116],[1101,577,70,33],[815,326,5,3],[1037,338,10,10]]
   const draw=(i,f)=>residue.draw(i,f,false,false)
   // The captured UI has a few transparent holes in the card/button masks.
   // Compare every opaque foreground pixel, including the two enemy shells.
   const overlay=battleOverlay(art.arena)
   const masks=fixed.map(r=>overlay.getImageData(...r).data)
   const sameForeground=(a,b,n)=>a.every((x,i)=>masks[n][i|3]!==255||x===b[i])
   draw(0,0);const start=pixels(full),hud=fixed.map(pixels)
   draw(0,100);const finish=pixels(full)
   const atFlash=events[0].start+6
   // Warm the delayed sprite readback before comparing the two canvas backends.
   for(const f of [atFlash-4,atFlash-3,atFlash-2,atFlash-1,atFlash])draw(0,f)
   const flash=pixels(lead)
   residue.plan(19,false);draw(0,atFlash);if(equal(flash,pixels(lead)))throw Error('no split')
   choose(19)
   // Original C and D use exactly the same renderer, including captions.
   for(const i of [0,1])for(const f of [17,41,55,66,72,93,atFlash]){
    rewrite.draw(i+2,f,false,true);const old=pixels(full)
    residue.draw(i,f,false,true)
    if(!equal(old,pixels(full)))throw Error('changed baseline '+i+' '+f)
   }
   const distinct=[]
   for(let i=0;i<6;i++){
    draw(i,0);if(!equal(start,pixels(full)))throw Error('different Astra')
    draw(i,100);if(!equal(finish,pixels(full)))throw Error('different E2')
    draw(i,atFlash);if(!equal(flash,pixels(lead)))throw Error('different glitch')
    draw(i,55);const ref=pixels([187,60,780,459])
    if(distinct.some(p=>equal(p,ref)))throw Error('duplicate')
    distinct.push(ref)
    for(let f=30;f<=90;f++){
     draw(i,f)
     for(const [n,r] of fixed.entries())if(!sameForeground(hud[n],pixels(r),n))throw Error('foreground '+i+' '+f+' '+n)
    }
    draw(i,55)
    if(pixels([187,60,780,459]).reduce((n,x,j)=>n+(x!==ref[j]),0)>ref.length*.001)throw Error('seek '+i)
   }
   // Compare multiple points in the timing of G, H, I and J.
   for(const f of [46,53,58,63,69,77]){
    draw(0,f);const old=pixels([582,115,540,320])
    draw(2,f);if(!equal(old,pixels([582,115,540,320])))throw Error('G scenery '+f)
   }
   draw(5,47);const newLord=pixels(lead)
   draw(5,48);if(equal(newLord,pixels(lead)))throw Error('J motion')
   draw(0,127);const idle=pixels(lead);draw(0,112)
   if(equal(idle,pixels(lead)))throw Error('frozen idle')
   select(0);jump(0)
   return {variants:distinct.length,checks:6*61*fixed.length,colors:colors.size,glitch:events[0]}
  })
  console.log(proof)
  if(process.argv.includes('--video'))await render(p)
  assert.deepEqual(errors,[])
  console.log('PASS six transformations')
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
