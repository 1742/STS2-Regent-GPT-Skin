// Smoke-test only the locally generated gallery in a disposable browser.
const assert=require("node:assert/strict"),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(path.resolve(".godot/character-check/node_modules/playwright-core"));
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking','--no-first-run']});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:950}});
 const errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 await page.route(/^https?:/,route=>route.abort());
 await page.goto(pathToFileURL(path.resolve('design/character/index.html')).href);
 const buttons=page.locator('.actions button');
 assert.equal(await buttons.count(),10);
 const {fileURLToPath}=require('node:url'),fs=require('node:fs');
 const videos=new Set();
 const checkLink=url=>{
  if(!url.startsWith('file:'))return;
  assert(fs.existsSync(fileURLToPath(url)),url);
  if(url.endsWith('.mp4'))videos.add(url);
 };
 for(const url of await page.locator('[src],a[href]').evaluateAll(items=>items.map(i=>i.src||i.href)))checkLink(url);
 for(let i=0;i<10;i++){
  await buttons.nth(i).click();
  for(const hd of [true,false]){
   const player=page.locator('#player');
   await page.waitForFunction(()=>{const v=document.querySelector('#player');return v.src===v.currentSrc&&v.readyState>=2});
   checkLink(await player.evaluate(v=>v.src));
   if(hd)assert.deepEqual(await player.evaluate(v=>[v.videoWidth,v.videoHeight]),[1440,864]);
   else checkLink(await page.locator('#solo').evaluate(a=>a.href));
   await page.locator('#compare').click();
  }
 }
 for(const url of videos)await page.evaluate(src=>new Promise((ok,fail)=>{
  const v=document.createElement('video');
  v.onloadeddata=()=>{v.removeAttribute('src');v.load();ok()};
  v.onerror=()=>fail(new Error(src));v.src=src;
 }),url);
 assert.deepEqual(errors,[]);
 console.log('10 HD actions, release comparisons and',videos.size,'videos OK');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
