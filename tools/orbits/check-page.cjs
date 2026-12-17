// Smoke-test only the locally generated gallery in a disposable browser.
const assert=require("node:assert/strict"),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(path.resolve("build/astra-orbits/gallery-test/node_modules/playwright-core"));
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking','--no-first-run']});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:950}});
 const errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 await page.route(/^https?:/,route=>route.abort());
 await page.goto(pathToFileURL(path.resolve('references/astra-orbits/index.html')).href);
 await page.waitForFunction(()=>{const v=document.querySelector('video');return v.readyState>=3&&v.currentTime>.16});
 await page.evaluate(()=>document.querySelector('video').pause());
 await page.screenshot({path:'build/astra-orbits/gallery.png',fullPage:true});
 const prev=page.locator('video');
 const time=()=>prev.evaluate(v=>v.currentTime);
 const tabs=await page.locator('#tabs button').all();
 assert.equal(tabs.length,15);
 for(const tab of tabs){
    const key=await tab.getAttribute('data-key');await tab.click();
    await page.waitForFunction(k=>{const p=document.querySelector('video');return p.currentSrc.endsWith('/'+k+'.mp4')&&p.readyState>=2},key);
    await page.locator('#marks button').first().click();
    await page.waitForFunction(()=>!document.querySelector('video').paused);
    await page.locator('#slow').click();assert.equal(await prev.evaluate(p=>p.playbackRate),.25);
    await page.locator('#normal').click();assert.equal(await prev.evaluate(p=>p.playbackRate),1);
    await prev.evaluate(v=>v.pause());const t=await time();
    await page.locator('#forward').click();
    assert.ok((await time())>t);
    await page.locator('#back').click();
    assert.ok(Math.abs((await time())-t)<.02);
 }
 await page.locator('[data-key="68"]').click();
 await page.waitForFunction(()=>document.querySelector('video').readyState>=2);
 await prev.evaluate(v=>{v.pause();v.currentTime=10.25});
 await page.locator('[data-key="75"]').click();
 await page.waitForFunction(()=>{const v=document.querySelector('video');return v.currentSrc.endsWith('/75.mp4')&&v.readyState>=2&&!v.seeking});
 assert.ok(Math.abs(await time()-10.25)<.03);
 await page.setViewportSize({width:390,height:820});
 await page.screenshot({path:'build/astra-orbits/mobile.png'});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
 assert.equal(await page.locator('img').evaluateAll(list=>list.filter(i=>!i.naturalWidth).length),0);
 await page.setViewportSize({width:1260,height:920});
 await page.goto(pathToFileURL(path.resolve('references/astra-orbits/r21/decisions.html')).href);
 await page.evaluate(()=>{for(const im of document.images)im.loading='eager'});
 await page.waitForFunction(()=>Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0));
 assert.equal(await page.locator('section article').count(),6);
 await page.screenshot({path:'build/astra-orbits/notes.png'});
 await page.setViewportSize({width:390,height:820});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
 await page.screenshot({path:'build/astra-orbits/notes-mobile.png'});
 assert.deepEqual(errors,[]);
 console.log(tabs.length,"films; rate, chapter, frame, continuity, layout and images passed");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1})
