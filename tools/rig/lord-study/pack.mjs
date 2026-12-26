// Compact a copy of the installed Astra C1 baseline. Never mutate the 080 archive.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {zstdCompressSync,zstdDecompressSync,gunzipSync,gzipSync} from 'node:zlib'
const work='build/lord-081/',base='build/c1-local/content/',out=work+'content/'
const prefix='gpt_regent/',actor=prefix+'regent-study',shop=prefix+'shop/shop'
const md5=b=>createHash('md5').update(b).digest()
const u32=n=>{const b=Buffer.alloc(4);b.writeUInt32LE(n);return b}
const u64=n=>{const b=Buffer.alloc(8);b.writeBigUInt64LE(BigInt(n));return b}
function readPck(file){
 const b=fs.readFileSync(file),files=new Map()
 assert.equal(b.toString('ascii',0,4),'GDPC')
 assert.equal(b.readUInt32LE(4),3)
 assert.equal(Number(b.readBigUInt64LE(24)),128)
 let p=Number(b.readBigUInt64LE(32))
 const count=b.readUInt32LE(p);p+=4
 for(let i=0;i<count;i++){
  const size=b.readUInt32LE(p);p+=4
  const key=b.toString('utf8',p,p+size).replace(/\0+$/,'');p+=size
  const start=128+Number(b.readBigUInt64LE(p)),len=Number(b.readBigUInt64LE(p+8))
  const data=b.subarray(start,start+len)
  assert(md5(data).equals(b.subarray(p+16,p+32)),key)
  assert.equal(b.readUInt32LE(p+32),0)
  files.set(key,data);p+=36
 }
 assert.equal(files.size,count)
 return {header:Buffer.from(b.subarray(0,128)),files}
}
const {header,files}=readPck(base+'GPTRegent/GPTRegent.pck')
const text=k=>files.get(k).toString('utf8')
const texture=k=>text(k+'.png.import').match(/path="res:\/\/([^"]+)"/)[1]
if(process.argv.includes('--prepare')){
 fs.mkdirSync(work+'import/gpt_regent',{recursive:true})
 fs.writeFileSync(work+'import/project.godot','[application]\n')
 fs.writeFileSync(work+'import/'+actor+'.png.import',files.get(actor+'.png.import'))
 process.exit(0)
}
const before=new Map(files)
const portraitKey=prefix+'execution/lord.layers'
const selected='assets/execution/lord/v334/selected/'
const portrait=fs.readFileSync(selected+'lord.layers')
assert.equal(createHash('sha256').update(portrait).digest('hex'),
 '043613a8ad8ed82fb3345f47847473fe2dc47a72d9dee7c10dd590e3fb6a39b4')
assert.equal(files.get(portraitKey).toString('ascii',0,4),'FG01')
files.set(portraitKey,portrait)
const oldShop=texture(shop),tex=texture(actor)
files.delete(oldShop)
files.set(tex,fs.readFileSync(work+'import/'+tex))
files.set(shop+'.png.import',Buffer.from(text(shop+'.png.import').replaceAll(oldShop,tex)))
for(const key of [actor,shop])for(const ext of ['.spine-json','.atlas'])
 files.set(key+ext,fs.readFileSync(work+'import/'+key+ext))
function unpack(b){
 assert.equal(b.toString('ascii',0,4),'GCPF')
 assert.equal(b.readUInt32LE(4),2)
 assert.equal(b.readUInt32LE(16),b.length-24)
 const data=zstdDecompressSync(b.subarray(20,-4))
 assert.equal(data.length,b.readUInt32LE(12))
 return data
}
function pack(data){
 const bin=zstdCompressSync(data)
 return Buffer.concat([Buffer.from('GCPF'),u32(2),u32(data.length+1),u32(data.length),u32(bin.length),bin,Buffer.from('GCPF')])
}
const rows=key=>text(prefix+key+'.tsv').trimEnd().split('\n').map(l=>l.split('\t'))
const save=(key,lines)=>files.set(prefix+key+'.tsv',Buffer.from(lines.map(l=>l.join('\t')).join('\n')+'\n'))
// 16 and 17 mix old body frames with the orrery. Keep only the BC7 blocks
// intersecting its 480 frames, never round-trip the pixels through another encoder.
const motion=rows('motion'),pages=new Map(),timing=new Map(),rings=[]
const sheet=p=>prefix+'motion'+p+'.sheet.bc7'
for(const a of motion){
 const [key,fps,page]=a
 if(key!=='orb'){
  if(!timing.has(key))timing.set(key,[key,fps,0])
  timing.get(key)[2]++
  continue
 }
 if(!pages.has(page))pages.set(page,{id:pages.size,src:unpack(files.get(sheet(page))),dst:Buffer.alloc(4194304)})
 const {src,dst,id}=pages.get(page),[x,y,w,h]=a.slice(3,7).map(Number)
 for(let j=y>>2;j<Math.ceil((y+h)/4);j++){
  const p=j*8192+16*(x>>2)
  src.copy(dst,p,p,j*8192+16*Math.ceil((x+w)/4))
 }
 a[2]=id;rings.push(a)
}
assert.equal(rings.length,480);assert.equal(pages.size,2)
for(const key of files.keys())if(/^gpt_regent\/motion\d+\.sheet\.bc7$/.test(key))files.delete(key)
for(const {id,dst} of pages.values())files.set(sheet(id),pack(dst))
save('motion',[...timing.values(),...rings])
// Drop the eleven old transformation silhouettes and the lunar floor pose.
// Rebuild the affected shared banks and every surviving byte range.
for(const group of ['landing','lunar']){
 const all=rows(group)
 const keep=all.filter(a=>group==='landing'?!(a[0]==='1'&&+a[1]<=10):+a[1]!==302)
 assert.equal(all.length-keep.length,group==='landing'?11:1)
 for(const key of new Set(all.filter(a=>!keep.includes(a)).map(a=>a[9]))){
  const bank=unpack(files.get(key)),parts=[],entries=keep.filter(a=>a[9]===key)
  let offset=0
  for(const a of entries){
   const size=+a[7]*+a[8]
   const data=bank.subarray(+a[10],+a[10]+size);assert.equal(data.length,size)
   parts.push(data);a[10]=offset;offset+=size
  }
  for(const a of entries)a[11]=offset
  files.set(key,pack(Buffer.concat(parts)))
 }
 save(group,keep)
}
const chunks=[header],index=[u32(files.size)]
let pos=128
// Match the 64-byte alignment of workshop_fx.write_pack used for the tested PCK.
function align(){const pad=Buffer.alloc((64-pos%64)%64);chunks.push(pad);pos+=pad.length}
for(const [key,b] of files){
 align()
 const str=Buffer.from(key),name=Buffer.alloc(Math.ceil(str.length/4)*4)
 str.copy(name)
 index.push(u32(name.length),name,u64(pos-128),u64(b.length),md5(b),u32(0))
 chunks.push(b);pos+=b.length
}
align();header.writeBigUInt64LE(BigInt(pos),32)
for(const dir of fs.readdirSync(base))if(dir!=='GPTRegent')fs.cpSync(base+dir,out+dir,{recursive:true})
fs.mkdirSync(out+'GPTRegent',{recursive:true})
for(const f of fs.readdirSync(base+'GPTRegent'))if(!/^(GPTRegent\.(dll|json|pck)|lord\.(start|loop)\.ogv)$/.test(f))
 fs.copyFileSync(base+'GPTRegent/'+f,out+'GPTRegent/'+f)
const file=out+'GPTRegent/GPTRegent.pck'
const landing=fs.readFileSync(selected+'lord.start.ogv')
assert.equal(createHash('sha256').update(landing).digest('hex'),
 '1487ca6c30c0f7a173cb1d63ef021c56e6f5d8a1e503cd0fd046c9e231144610')
fs.writeFileSync(out+'GPTRegent/lord.start.ogv',landing)
const scenery=fs.readFileSync(selected+'lord.loop.ogv')
assert.equal(createHash('sha256').update(scenery).digest('hex'),
 'dff8ff549ccb3bbe55094d75aab636ea67cdbb6b7c719afc128365355cf17e57')
fs.writeFileSync(out+'GPTRegent/lord.loop.ogv',scenery)
fs.writeFileSync(file,Buffer.concat([...chunks,...index]))
const verify=readPck(file).files
const changed=[]
for(const [k,b] of before)if(!verify.get(k)?.equals(b))changed.push(k)
for(const [k,b] of files)assert(verify.get(k).equals(b),k)
assert(!verify.has(oldShop)&&texture(shop)===tex)
const rig=JSON.parse(gunzipSync(fs.readFileSync('assets/character/lord/motions/orbits/rig.json.gz')))
rig.parts={}
fs.writeFileSync(work+'rig.json.gz',gzipSync(JSON.stringify(rig)))
const manifest=JSON.parse(fs.readFileSync(base+'GPTRegent/GPTRegent.json'))
assert.equal(manifest.version,'0.2.80')
manifest.version='0.2.81'
fs.writeFileSync(out+'GPTRegent/GPTRegent.json',JSON.stringify(manifest,null,2)+'\n')
fs.writeFileSync(work+'replaced.txt',changed.join('\n')+'\n')
console.log(verify.size,'entries verified;',changed.length,'removed or changed;',fs.statSync(file).size,'bytes')
