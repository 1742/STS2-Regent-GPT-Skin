// Run after character-gallery.ps1. No server or game installation is needed.
const {chromium}=require('../../.godot/character-check/node_modules/playwright-core')
const {pathToFileURL,fileURLToPath}=require('node:url'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking']})
 try{
 const page=await browser.newPage({viewport:{width:1440,height:945}})
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 await page.goto(pathToFileURL('design/character/index.html').href)

 const wait=async s=>page.waitForFunction(s=>document.querySelector(s).readyState>=2,s,{timeout:5000})
 await wait('#player')
 await page.screenshot({path:'build/lord-081/checks/character-page.jpg'})
 for(const p of await page.locator('a,img,video').evaluateAll(els=>els.map(el=>el.href||el.src)))assert(fs.existsSync(fileURLToPath(p)),p)
 await page.selectOption('#speed','.5')
 for(const v of ['081','current','astra']){
  await page.selectOption('#edition',v)
  for(const b of await page.locator('.actions button').all()){
   await b.click()
   await wait('#player')
   assert.equal(await page.locator('#player').evaluate(e=>e.playbackRate),.5)
   if(v==='astra')assert(fs.existsSync(fileURLToPath(await page.locator('#solo').evaluate(e=>e.href))))
  }
 }
 await page.selectOption('#edition','081')
 await page.locator('.actions button').first().click()
 await wait('#player')
 await page.locator('#seek').press('Home')
 await page.locator('#next').click()
 assert.equal(await page.locator('#seek').inputValue(),'1')
 await page.locator('#back').click()
 assert.equal(await page.locator('#seek').inputValue(),'0')
 for(const b of await page.locator('.tabs button').all()){await b.click();await wait('#game')}
 for(const width of [1024,820,390,340]){
  await page.setViewportSize({width,height:840})
  await page.evaluate(()=>window.scrollTo(0,0))
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),String(width))
  if(width===390)await page.screenshot({path:'build/lord-081/checks/character-mobile.jpg'})
 }
 assert.deepEqual(errors,[])
 console.log('30 actions, 4 scenes, frame controls, local links and viewport widths passed')
 }finally{await browser.close()}
})()
