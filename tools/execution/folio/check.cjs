// Run from repository root. Hash only the artwork and external visual references.
// Temporary review contact sheets in study/ are not dependencies.
const fs=require('node:fs'), crypto=require('node:crypto'), assert=require('node:assert/strict')
const root='assets/character/execution/dawn/v292/', tool='tools/execution/folio/'
const files=new Set(['design/character/v002.png','assets/vfx/sovereign/design/v002/shattered-star.png'])
for(const d of ['raw','plates','keys','pose','study']){
  for(const f of fs.readdirSync(root+d))if(f.endsWith('.png'))files.add(root+d+'/'+f)
}
for(const board of ['sheet','overview','night','faces'])files.add(root+board+'.jpg')
const targets=new Set()
for(const f of fs.readdirSync(tool+'prompts').filter(s=>s.endsWith('.json'))){
  const {prompt,images,output}=JSON.parse(fs.readFileSync(tool+'prompts/'+f))
  assert(prompt&&images.length&&files.has(output)&&!targets.has(output),f)
  for(const ref of images)assert(files.has(ref),ref)
  targets.add(output)
}
assert.equal(targets.size,14)
for(const [frame,letters] of Object.entries({F021:'abc',F048:'abcd',F070:'abcd',F112:'abc'})){
  for(const [key,w,h] of [['pose/'+frame,1920,1080],['keys/'+frame,1664,936],...[...letters].map(k=>['plates/'+frame+k,1664,936])]){
    const data=fs.readFileSync(root+key+'.png')
    assert.deepEqual([data.readUInt32BE(16),data.readUInt32BE(20)],[w,h],key)
  }
}
const list=[...files].sort().map(p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')+'  '+p).join('\n')+'\n'
const manifest=tool+'SHA256SUMS.txt'
if(process.argv[2]==='record')fs.writeFileSync(manifest,list,{flag:'wx'})
assert.equal(fs.readFileSync(manifest,'utf8').replaceAll('\r\n','\n'),list)
console.log(targets.size,'prompt records,',files.size,'files matched')
