const {chromium}=require('../../../../.godot/character-check/node_modules/playwright-core')
const path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const write=process.argv.includes('--export')
async function run(dir=__dirname,ids='ABCD',references='SG'){
 const br=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await br.newPage({viewport:{width:1440,height:980}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('requestfailed',r=>errors.push(r.url()))
  await p.goto(pathToFileURL(path.join(dir,'index.html')).href)
  await p.waitForSelector('#screen',{timeout:10000})
  const hit=(group,id)=>p.locator('#'+group+' button[value="'+id+'"]').click()
  const shot=async name=>{
   if(!write)return
   await p.locator('canvas').screenshot({path:path.join(dir,name+'.png')})
  }
  await p.addStyleTag({content:'main{max-width:none;padding:0}canvas{width:auto;border-radius:0}body{margin:0}'})
  await p.setViewportSize({width:1920,height:1080})
  for(const sky of ['dark','sand']){
   await hit('sky',sky);await hit('mode','line')
   await shot(sky+'-line')
   await p.locator('#screen').click({position:{x:144,y:250}})
   assert.equal(await p.evaluate(()=>state.mode+state.who),'full'+ids[0])
   await p.keyboard.press('ArrowLeft');assert.equal(await p.evaluate(()=>state.who),ids.at(-1))
   await p.keyboard.press('3');assert.equal(await p.evaluate(()=>state.who),ids[2])
   for(const id of [...references,...ids]){
    await hit('who',id)
    assert.equal(await p.evaluate(()=>state.who),id)
    if(ids.includes(id))await shot(sky+'-'+id)
    if(id==='G'&&ids.includes(id)&&await p.locator('#reverse').count()){
     const control=p.locator('#reverse')
     const before=await p.locator('canvas').screenshot()
     await control.uncheck()
     assert.ok(!before.equals(await p.locator('canvas').screenshot()))
     await shot(sky+'-G-figure')
     await control.check()
     assert.ok(before.equals(await p.locator('canvas').screenshot()))
    }
   }
   await hit('mode','near')
   await p.keyboard.press('Escape')
  }
  await p.keyboard.press('Space');assert.equal(await p.evaluate(()=>state.sky),'dark')
  if(write){
   await p.evaluate(refs=>{
    // Pixel-for-pixel cuts from the 720p stage.
    const columns=[...refs,...choices]
    screen.width=columns.length*212;screen.height=648
    const g=screen.getContext('2d')
    g.fillStyle='#16141f';g.fillRect(0,0,screen.width,648)
    columns.forEach((id,i)=>{
     for(const [y,sky] of [[0,'dark'],[352,'sand']]){
      g.save();g.translate(i*212,y);g.beginPath();g.rect(0,0,212,296);g.clip()
      g.translate(-214,-244);draw(g,id,sky);g.restore()
     }
     g.fillStyle='#ece8ff';g.textAlign='center';g.textBaseline='middle'
     g.font='500 19px "Microsoft YaHei", sans-serif'
     g.fillText((choices.includes(id)?id+'   ':'')+names[id],i*212+106,324)
     if(i){g.fillStyle='#64607588';g.fillRect(i*212,0,1,648)}
    })
   },references)
   await shot('scale')
  }
  await p.reload();await p.waitForSelector('#screen')
  for(const width of [1440,800,390]){
   await p.setViewportSize({width,height:960})
   for(const mode of ['near','full','line']){
    await hit('mode',mode)
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   }
  }
  assert.deepEqual(errors,[])
  console.log('OK:',ids,references,'on both arenas, three modes, keyboard and layout')
 }finally{await br.close()}
}
module.exports=run
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1})
