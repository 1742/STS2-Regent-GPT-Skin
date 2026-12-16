// Compare bytes, alpha, dimensions and green backing. No generation or network.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const run=require('node:child_process').execFileSync
const read=p=>fs.readFileSync(p),json=p=>JSON.parse(read(p))
const root='assets/character/execution/dawn/',dir=root+'v299/',kit=dir+'reference/',tool='tools/execution/brace/'
const manifest=json(kit+'index.json'),paths=new Set([kit+'index.json'])
const mag=(...a)=>run('magick',a,{maxBuffer:12e6})
function pair(a,g){
 for(const p of [a,g]){
  paths.add(p)
  const b=read(p)
  assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20),b[25]],[1664,936,p===a?6:2])
 }
 const alpha=mag(a,'-alpha','extract','-depth','8','gray:-'),rgb=mag(g,'-depth','8','rgb:-')
 let count=0
 for(let i=0;i<alpha.length;i++)if(alpha[i]===0){
   count++
   if(rgb[i*3]!==20||rgb[i*3+1]!==204||rgb[i*3+2]!==149)throw Error(g+' background at '+i)
 }
 assert(count>10000&&count<alpha.length-20000)
}
assert.deepEqual(manifest.selected,{F021:'a',F092:'c'})
assert.deepEqual(manifest.rows.map(r=>r.frame),['F000','F021','F048','F070','F079','F092','F112','F128'])
for(const r of manifest.rows){
 const n=r.frame+'.png'
 pair(kit+'alpha/'+n,kit+'green/'+n)
 for(const mode of ['green','alpha']){
   const k=manifest.selected[r.frame]
   const src=k?dir+(mode==='green'?'green/':'plates/')+r.frame+k+'.png':root+'v293/reference/'+mode+'/'+n
   assert.equal(src,r.sources[mode])
   assert(read(src).equals(read(kit+mode+'/'+n)))
 }
 assert(r.v297FirstTick60>=0)
}
for(const [frame,ls] of Object.entries(manifest.options))for(const k of ls)pair(dir+'plates/'+frame+k+'.png',dir+'green/'+frame+k+'.png')
for(const f of fs.readdirSync(tool+'prompts')){
 const s=json(tool+'prompts/'+f)
 assert(s.prompt.length>100&&s.images.length>0)
 for(const p of [...s.images,s.output])paths.add(p)
}
for(const n of ['reach','bridge','night'])paths.add(dir+n+'.jpg')
const result=[...paths].sort().map(p=>crypto.createHash('sha256').update(read(p)).digest('hex')+'  '+p).join('\n')+'\n',path=tool+'SHA256SUMS.txt'
if(process.argv[2]==='record')fs.writeFileSync(path,result,{flag:'wx'})
assert.equal(read(path).toString().replaceAll('\r\n','\n'),result)
console.log('Eight references, seven candidate pairs. Matched',paths.size,'files')
