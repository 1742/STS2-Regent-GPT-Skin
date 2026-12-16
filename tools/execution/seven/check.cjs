// Validate the reference kit without rewriting originals. Run at repository root.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const read=f=>fs.readFileSync(f), json=f=>JSON.parse(read(f))
const hash=p=>crypto.createHash('sha256').update(read(p)).digest('hex')
const tool='tools/execution/seven/',base='assets/character/execution/dawn/',dir=base+'v293/',kit=dir+'reference/'
const manifest=json(kit+'index.json'), paths=new Set([kit+'index.json',kit+'acting.mp4',kit+'v002.png'])
assert.equal(hash(kit+'v002.png'),hash(manifest.design))
assert.equal(hash(kit+'acting.mp4'),hash(manifest.motion))
const mag=(...a)=>require('node:child_process').execFileSync('magick',a,{maxBuffer:12e6})
assert.deepEqual(manifest.rows.map(r=>r.frame),['F000','F021','F048','F070','F079','F112','F128'])
for(const r of manifest.rows){
 const a=kit+r.alpha, g=kit+r.green
 assert.equal(r.seconds,+(Number(r.frame.slice(1))/24).toFixed(6))
 assert.equal(hash(a),hash(r.plate))
 if(r.version==='v292')assert.equal(hash(g),hash(base+'v292/keys/'+r.frame+'.png'))
 for(const f of [g,a]){
   const data=read(f)
   assert.deepEqual([data.readUInt32BE(16),data.readUInt32BE(20),data[25]],[1664,936,f===a?6:2])
   paths.add(f)
 }
 const alpha=mag(a,'-alpha','extract','-depth','8','gray:-'),rgb=mag(g,'-depth','8','rgb:-')
 let empty=0
 for(let i=0;i<alpha.length;i++)if(alpha[i]===0){
    empty++
    if(rgb[i*3]!==20||rgb[i*3+1]!==204||rgb[i*3+2]!==149)throw Error(g+' background at '+i)
 }
 assert(empty>10000)
 console.log(r.frame,empty,'clear background pixels')
}
for(const f of fs.readdirSync(tool+'prompts')){
 const s=json(tool+'prompts/'+f)
 assert(s.prompt.length>100&&s.images.length>0)
 for(const p of [...s.images,s.output])paths.add(p)
}
for(const d of ['pose','study','raw','plates'])for(const file of fs.readdirSync(dir+d))if(file.endsWith('.png'))paths.add(dir+d+'/'+file)
for(const f of ['compare','night','day','study/acting','study/film'])paths.add(dir+f+'.jpg')
const result=[...paths].sort().map(p=>hash(p)+'  '+p).join('\n')+'\n',path=tool+'SHA256SUMS.txt'
if(process.argv[2]==='record')fs.writeFileSync(path,result,{flag:'wx'})
assert.equal(read(path).toString().replaceAll('\r\n','\n'),result)
console.log('Matched',paths.size,'files')
