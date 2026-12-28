'use strict'
// Run locally with the project's existing Playwright and Chrome. An optional argument is an extracted archive root.
const assert=require('node:assert/strict')
const {pathToFileURL,fileURLToPath}=require('node:url')
const {chromium}=require('./base.cjs').dependency('character-check','playwright-core')
const {root,A,D,dir,fs,path,sha,json,read,load,pixels,tmp}=require('./base.cjs')
const location=process.argv[2]?path.resolve(process.argv[2]):root
const local=(...parts)=>path.join(location,...parts)
const site=(...parts)=>local(D,...parts)
const data=(...parts)=>local(A,...parts)
const errors=[],paths=new Set()
const fit=read(data('stage/fit.json')).report, review=read(data('stage/review.json'))
const ids=Object.keys(fit),chosen=Object.keys(review.additional)
const result={inputs:ids.length,masters:chosen.length,fullViews:0,densities:[],tested:[],errors}
const artifact=location===root?'verify':'restored'
function inspectFile(url) {
 const item=fileURLToPath(url)
 const rel=path.relative(location,item)
 assert(!rel.startsWith('..')&&!path.isAbsolute(rel),item)
 assert(fs.existsSync(item),item)
 paths.add(rel)
}
function size(f){
 const b=Buffer.alloc(24),fd=fs.openSync(f,'r')
 try{fs.readSync(fd,b,0,b.length,0)}finally{fs.closeSync(fd)}
 assert.equal(b.toString('ascii',1,4),'PNG')
 return [b.readUInt32BE(16),b.readUInt32BE(20)]
}
function inputs(){
 assert.equal(ids.length,42)
 assert.equal(chosen.length,8)
 for(const id of ids){
  const r=fit[id],prompt=data('prompts',id+'.json'),source=data('source',id+'.png')
  assert.equal(r.input,sha(source))
  assert.equal(r.prompt,sha(prompt))
  assert.deepEqual(size(source),r.source)
  assert.deepEqual(size(site('scale',id+'.png')),r.size)
  for(const p of read(prompt).referenced_image_paths){
   if (id!=='S01')assert(p.startsWith(A+'/source/'))
   assert(fs.existsSync(local(p)),p)
  }
  for (const s of ['dark','light']) {
   assert.deepEqual(size(site('field',id+'-'+s+'.png')),[1280,720])
   assert.deepEqual(size(site('focus',id+'-'+s+'.png')),[456,352])
   result.fullViews++
  }
  const box=r.screen
  assert(box.L>=92 && box.R<548 && box.T>=182 && box.B<494, id+' crop overflow')
  if(!chosen.includes(id))continue
  assert.equal(r.height,205)
  assert.equal(r.body[1]+r.lift,488)
  const {master,test,colors}=review.additional[id]
  assert.equal(sha(data('master',id+'.png')),master.sha256)
  assert.deepEqual(size(data('master',id+'.png')),master.size)
  assert(master.minMargin8>=32 && master.alphaErrors===0 && master.rgbErrors===0)
  assert.equal(test.shift.pixels,0)
  if(colors)assert(colors.iou>.97)
  for (const k of ['clear','center','shift'])assert.deepEqual(size(site('near',id+'-'+k+'.png')),[1280,720])
 }
 for(const [f,h] of Object.entries(read(data('stage/measure.json')).source))assert.equal(sha(data('stage',f)),h)
 assert.deepEqual(['X07','Z07','A07'].map(k=>review.gap.rows[k].center),[2,15,8])
 console.log('Sources, reference paths, prompts, crops, anchors, masters and trial cards checked')
}
async function inspect(p) {
 const files=await p.evaluate(async()=>{
  await Promise.all(Array.from(document.images,i=>{i.loading='eager';return i.decode()}))
  const a=Array.from(document.querySelectorAll('a[href],img[src],script[src],link[href]'),n=>n.href||n.src)
  if(document.documentElement.scrollWidth>innerWidth+1)throw Error('Horizontal page overflow '+innerWidth)
  return a
 })
 files.forEach(inspectFile)
}
async function page(b,name,width=1440,height=1040,dpr=1) {
 const p=await b.newPage({viewport:{width,height},deviceScaleFactor:dpr,offline:true})
 p.setDefaultTimeout(5500)
 p.on('pageerror',err=>errors.push(err.message))
 p.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url())})
 p.on('requestfailed',r=>{if(!r.failure()?.errorText.includes('ABORTED'))errors.push(r.url()+' '+r.failure()?.errorText)})
 const [file,key]=name.split('#')
 await p.goto(pathToFileURL(site(file)).href+(key?'#'+key:''))
 await inspect(p)
 return p
}
async function same(p,expected,kind='field'){
 const loc=p.locator('#main-image')
 await loc.evaluate(el=>el.decode())
 assert.equal(await loc.getAttribute('src'),expected)
 const exact=await loc.evaluate(el=>{
  const frame=el.hidden?document.querySelector('#native-view'):el
  const dims=el.hidden?[frame.width,frame.height]:[el.naturalWidth,el.naturalHeight]
  return dims[0]>=el.naturalWidth&&dims[1]>=el.naturalHeight&&dims.every((n,i)=>Math.abs(n-devicePixelRatio*frame.getBoundingClientRect()[i?'height':'width'])<.05)
 })
 if(kind==='field')assert(exact,expected+' not 1:1')
}
async function densityTest(b) {
 const raw=pixels(await load(site('field/A07-dark.png')))
 for (const [w,h,d] of [[1280,958,1],[1471,940,1.25],[1280,920,1.5],[1366,900,1.75],[1280,880,2]]) {
  const p=await page(b,'index.html',w,h,d)
  await same(p,'field/A07-dark.png')
  const area=await p.locator('#viewport :visible').first().boundingBox()
  const image=await load(await p.screenshot()),img=pixels(image)
  const x=Math.round(area.x*d),y=Math.round(area.y*d)
  // Image edges are snapped by the compositor. Locate the matching integer origin within two physical pixels.
  let best=null
  for(let i=x-2;i<=x+2;i++)for(let j=y-2;j<=y+2;j++){
   if(i<0||j<0||i+1280>image.canvas.width||j+720>image.canvas.height)continue
   let errors=0
   for(let a=0;a<720;a+=7)for(let c=0;c<1280;c+=5){
    if(raw[(a*1280+c)*4]!==img[((j+a)*image.canvas.width+i+c)*4])errors++
   }
   if(!best||errors<best.errors)best={i,j,errors}
  }
  const v=image.getImageData(best.i,best.j,1280,720).data
  let changed=0
  for(let l=0;l<v.length;l+=4)if(raw[l]!==v[l]||raw[l+1]!==v[l+1]||raw[l+2]!==v[l+2])changed++
  result.densities.push({dpr:d,width:w,height:h,changedPixels:changed})
  assert.equal(changed,0,'DPR '+d)
  await p.close()
 }
 console.log('A07 browser RGB at 100, 125, 150, 175 and 200 percent matches the entire PNG')
}
async function gallery(b,dpr=1) {
 const p=await page(b,'index.html',1440,1040,dpr)
 for(const id of chosen){
  const choice=review.headings.find(k=>k===id||review.additional[k].colors.alt===id)
  await p.click('[data-pose='+choice+']')
  await p.click('#colors [data-choice='+id+']')
  assert.equal(await p.locator('#current').textContent().then(s=>s.slice(0,3)),id)
  for(const s of ['light','dark']){
   await p.click('[data-mode='+s+']')
   await same(p,'field/'+id+'-'+s+'.png')
   await inspect(p)
   if(dpr!==1){
    assert.equal(await p.locator('#native-view').getAttribute('aria-label'),await p.locator('#main-image').getAttribute('alt'))
    assert(await p.locator('#native-view').isVisible())
   }
  }
  await p.click('[data-mode=master]')
  await same(p,'../../../../'+A+'/master/'+id+'.png','master')
  for(const fill of ['slate','paper','grid']){
   await p.click('[data-bg='+fill+']')
   assert.equal(await p.locator('#viewport').getAttribute('data-surface'),fill)
  }
  await p.click('[data-zoom=pixel]')
  await same(p,'../../../../'+A+'/master/'+id+'.png')
  await p.click('[data-zoom=fit]')
  await inspect(p)
  await p.click('[data-mode=dark]')
  for(const k of ['clear','center','shift'])assert(await p.locator('#nearlinks a[href="near/'+id+'-'+k+'.png"]').count())
  assert((await p.locator('#pair-cards').textContent()).includes('遮挡 '+review.additional[id].test.center.wholePercent+'%'))
 }
 await p.click('[data-pose=A07]')
 await p.keyboard.press('ArrowRight')
 await p.keyboard.press('c')
 await p.keyboard.press('b')
 await same(p,'field/W06-light.png')
 await p.keyboard.press('t')
 await same(p,'../../../../'+A+'/master/W06.png','master')
 await p.keyboard.press('t')
 for(const view of ['black','white','default']){
  await p.click('[data-palette='+view+']')
  await inspect(p)
  assert.equal(await p.locator('#quartet img').count(),4)
 }
 await p.click('#quartet .art[data-jump=T02]')
 await same(p,'field/T02-light.png')
 await p.click('.mast [href="#identity"]')
 await p.click('#identity [data-choice=V04]')
 assert.equal(await p.locator('#sequence img').nth(2).getAttribute('src'),'focus/V04-dark.png')
 await p.click('#cards .flip')
 assert((await p.locator('#pair-cards').textContent()).includes('R04'))
 await p.click('#marks')
 assert(await p.locator('#map svg').isHidden())
 await p.click('#marks')
 assert(await p.locator('#map svg').isVisible())
 await inspect(p)
 await p.close()
 result.tested.push('gallery '+dpr+'x')
 if(dpr===1)result.tested.push('color pairs','all cards','references','keyboard','layer callouts')
 console.log('All 8 masters and their controls passed · DPR',dpr)
}
async function archive(b) {
 const p=await page(b,'history.html#A07')
 assert(await p.locator('dialog').isVisible())
 assert.equal(await p.inputValue('#before'),'X07')
 await p.click('#lineage [data-compare=Z07]')
 assert.equal(await p.inputValue('#before'),'Z07')
 await p.click('#swap')
 assert.equal(await p.inputValue('#after'),'Z07')
 await p.click('#words summary')
 assert((await p.locator('#prompt').textContent()).length>100)
 await p.keyboard.press('Escape')
 await p.waitForSelector('dialog',{state:'hidden'})
 await p.fill('#search','反握')
 assert((await p.locator('[data-item]:visible').count())<ids.length)
 await p.fill('#search','')
 await p.click('[data-pair="P07 C03"]')
 for(const mode of ['source','full','scale']) {
  await p.click('[data-display='+mode+']')
  await inspect(p)
 }
 await p.click('dialog [data-world=light]')
 for(const id of ids){
  await p.selectOption('#after',id)
  assert.equal(await p.locator('#prompt').textContent(),read(data('prompts',id+'.json')).prompt)
  await inspect(p)
 }
 await p.click('#close')
 assert.equal(await p.locator('[data-item]:visible').count(),42)
 for (const mode of ['dark','light']){
  await p.click('#historic [data-world='+mode+']')
  await inspect(p)
 }
 await p.close()
 result.tested.push('all prompt texts','reference links','filter','side by side','deep links')
 console.log('42 history entries, links, prompt text and comparator passed')
}
async function main(){
 inputs()
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking']})
 result.chrome=b.version()
 try {
  await densityTest(b)
  await gallery(b)
  await gallery(b,1.25)
  await archive(b)
  for(const url of ['index.html#B07','history.html#T02']){
   const p=await page(b,url,390,844,2)
   await inspect(p)
   await p.close()
  }
  result.tested.push('390x844')
  result.uniquePaths=paths.size
  assert.deepEqual(errors,[])
  json(tmp(artifact+'.json'),result)
  console.log('Verified',paths.size,'local links and images. Results in',tmp(artifact+'.json'))
 }finally{await b.close()}
}
main().catch(e=>{console.error(e,errors);process.exitCode=1})
