const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {once}=require('node:events'),{spawn}=require('node:child_process'),{pathToFileURL}=require('node:url')
const {chromium}=require('../../../../.godot/character-check/node_modules/playwright-core')
const ffmpeg=path.resolve(__dirname,'../../../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
async function exportClip(page){
 const p=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-crf','14','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',path.join(__dirname,'arena.mp4')],{windowsHide:true,stdio:['pipe','ignore','inherit']})
 const finished=once(p,'close')
 try{
  for(let i=0;i<720;i++){
   const img=await page.evaluate(f=>{show(f);return screen.toDataURL('image/jpeg',.98).split(',')[1]},i)
   if(!p.stdin.write(Buffer.from(img,'base64')))await once(p.stdin,'drain')
   if(i%180===0)console.log('Frame',i)
  }
 }finally{p.stdin.end()}
 assert.equal((await finished)[0],0)
}
async function run(){
 const browser=await chromium.launch({headless:true,channel:'chrome'})
 try{
  const p=await browser.newPage({reducedMotion:'reduce'}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('requestfailed',r=>errors.push(r.url()))
  await p.goto(pathToFileURL(path.join(__dirname,'index.html')).href)
  await p.waitForSelector('body[data-ready]',{timeout:10000})
  const click=id=>p.click('#'+id)
  await click('play');await p.waitForFunction(()=>frame>1);await click('play')
  await click('next');assert.match(await p.textContent('#now'),/·/)
  for(const id of ['movement','actors','bursts']){await click(id);await click(id)}
  for(const mode of [0,1,2,3]){
   await p.selectOption('#style',String(mode))
   assert.ok(await p.evaluate(m=>pattern.every(ev=>ev.type===m),mode))
  }
  await click('again');await p.waitForFunction(()=>seed!==19)
  await click('sample');await p.evaluate(()=>play(false))
  for(const width of [390,1440]){
   await p.setViewportSize({width,height:960})
   assert.ok(await p.evaluate(()=>innerWidth>=document.documentElement.scrollWidth))
  }
  const info=await p.evaluate(()=>{
   for(let seed=0;seed<500;seed++)for(let pace=0;pace<3;pace++){
    const bursts=schedule(seed,'usual'),seq=ruins.compose(seed,'mix',pace,bursts)
    if(!seq.length)throw Error('empty')
    for(const [i,e] of seq.entries()){
     if(e.end>720||e.start<0||e.end-e.start<24||i&&seq[i-1].end>=e.start)throw Error('schedule')
     if(bursts.some(d=>d.end+5>e.start&&d.start<e.end+5))throw Error('overlap')
     if(i&&seq[i-1].index===e.index)throw Error('same region')
    }
   }
   choose(19)
   const ui=()=>[[0,0,1280,53],[0,495,1280,225],[750,360,362,116]].map(r=>ctx.getImageData(...r).data)
   const same=(a,b)=>a.every((v,i)=>v===b[i])
   const crop=e=>ctx.getImageData(...e.area).data
   for(const ev of pattern){
    const f=(ev.start+ev.end)>>1
    ruins.draw(f,true,false);const orig=ui(),base=crop(ev)
    ruins.draw(f,true,true)
    if(ui().some((a,i)=>!same(a,orig[i])))throw Error('UI or enemy changed')
    if(same(base,crop(ev)))throw Error('no visible distortion')
   }
   show(0)
   const ref=ctx.getImageData(0,0,1280,720).data
   show(720)
   if(!same(ref,ctx.getImageData(0,0,1280,720).data))throw Error('loop')
   return pattern.map(e=>[e.start,e.end,e.name,ruins.names[e.type]])
  })
  console.table(info)
  const detail=await p.evaluate(()=>{
   const sheet=surface(1280,808)
   sheet.fillStyle='#151816';sheet.fillRect(0,0,1280,808)
   for(const [i,ev] of [0,1,2,3].map(k=>pattern.find(e=>e.type===k)).entries()){
    const [x,y,w,h]=ev.area,f=(ev.start+ev.end)>>1,ox=i%2*640,oy=(i>>1)*404
    const left=Math.max(0,Math.min(864,x+w/2-208)),top=Math.max(54,y+h/2-115)
    show(f)
    sheet.drawImage(screen,left,top,416,230,ox+8,oy+8,624,345)
    sheet.fillStyle='#d7e6cc';sheet.font='21px Microsoft YaHei'
    sheet.fillText(ruins.names[ev.type]+'    /    '+ev.name,ox+14,oy+387)
    sheet.font='19px Consolas';sheet.fillText((f/30).toFixed(2)+' s',ox+548,oy+387)
   }
   return sheet.canvas.toDataURL().split(',')[1]
  })
  assert.deepEqual(errors,[])
  if(process.argv.includes('--video')){
   fs.writeFileSync(path.join(__dirname,'details.png'),Buffer.from(detail,'base64'))
   await exportClip(p)
  }
  assert.deepEqual(errors,[])
  console.log('1500 schedules, scene effects, actors, UI, looping and controls passed.')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
