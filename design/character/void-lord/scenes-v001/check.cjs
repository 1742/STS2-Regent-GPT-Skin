const {chromium}=require('../../../../.godot/character-check/node_modules/playwright-core')
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const root=path.resolve(__dirname,'../../../..')
async function run(out,names,lifts){
 const folder=path.basename(out),ids='ABCDEF'.slice(0,names.length)
 const dir='design/character/void-lord/'+folder+'/'
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const page=await b.newPage({viewport:{width:1440,height:960}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('requestfailed',r=>errors.push(r.url()))
  if(process.argv.includes('--export')){
   await page.route('http://scene.test/**',r=>{
    const rel=decodeURIComponent(new URL(r.request().url()).pathname)
    if(rel.endsWith('/render'))return r.fulfill({contentType:'text/html',body:'<canvas id="screen" width="1280" height="720"></canvas><input id="ink" value="random">'})
    const file=path.resolve(root,'.'+rel)
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return r.abort()
    return r.fulfill({path:file})
   })
   await page.goto('http://scene.test/'+dir+'render')
   const v='../../../../assets/character/lord/void/'
   for(const file of [v+'e2-v001/derived/actors.js',v+'g3-v001/derived/idle-tracks.js','../g3-v001/paint.js','../e2-v001/flat.js','../e-v001/rig.js','../e-v001/stage.js','../e-v001/colors/palette.js'])await page.addScriptTag({url:file})
   await page.addScriptTag({url:'../scenes-v001/foreground.js'})
   const scenes=await page.evaluate(require('./stage.cjs'),{folder,ids,lifts})
   assert.equal(Object.keys(scenes).length,2*names.length)
   const {loadImage,createCanvas}=require('../../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
   for(const mode of ['idle','glitch']){
    const sheet=createCanvas(1936,596*Math.ceil(names.length/2)),c=sheet.getContext('2d')
    c.fillStyle='#101119';c.fillRect(0,0,sheet.width,sheet.height)
    c.imageSmoothingQuality='high'
    for(const [i,id] of [...ids].entries()){
     const data=Buffer.from(scenes[id+'-'+mode],'base64')
     fs.writeFileSync(path.join(out,id+'-'+mode+'.png'),data)
     const pic=await loadImage(data),x=(i%2)*976,y=(i>>1)*596
     assert.equal(pic.width,1280);assert.equal(pic.height,720)
     c.drawImage(pic,x,y,960,540)
     c.fillStyle='#b4b9ee';c.font='bold 24px Consolas';c.fillText(id,x+20,y+576)
     c.fillStyle='#f3f3ff';c.font='23px Microsoft YaHei';c.fillText(names[i],x+57,y+576)
     c.fillStyle='#b5bacb';c.font='19px Microsoft YaHei';c.fillText(mode==='idle'?'E2　待机':'D6　失同步',x+815,y+575)
    }
    fs.writeFileSync(path.join(out,mode+'.png'),sheet.toBuffer('image/png'))
   }
  }
  await page.goto(pathToFileURL(path.join(out,'index.html')).href)
  for(const width of [1440,390]){
   await page.setViewportSize({width,height:950})
   for(const mode of ['idle','glitch','art']){
    await page.click('button[value="'+mode+'"]')
    await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
    assert.equal(await page.locator('figure').count(),names.length)
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   }
   await page.locator('figure button').first().click()
   assert.equal(await page.locator('figure').count(),1)
   await page.keyboard.press('ArrowRight')
   assert.ok((await page.locator('figure').innerText()).includes(names[1]))
   await page.keyboard.press('Escape')
  }
  assert.deepEqual(errors,[])
  console.log(names.length+' scenes verified, 3 views, full frame, keyboard and mobile.')
 }finally{await b.close()}
}
module.exports=run
if(require.main===module)run(__dirname,['无限回廊','静止之海','被覆写的现实','空白王庭'],{A:72,B:59,C:10,D:0}).catch(e=>{console.error(e);process.exitCode=1})
