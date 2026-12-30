// Losslessly repack the indexed drawing passes exported by plates.cjs.
// A frame points directly into a bounded Zstd block. No preceding frames are required.
const fs=require('node:fs')
const z=require('node:zlib')
const {promisify}=require('node:util')
const {createHash}=require('node:crypto')
const assert=require('node:assert/strict')
const compress=promisify(z.zstdCompress)
const digest=b=>createHash('sha256').update(b).digest('hex')
const header=1024+240*8 // RGBA palette and Lorenz position/tangent samples
const limit=704*1024
function int(x){const b=Buffer.alloc(4);b.writeInt32LE(x);return b}
function reader(b){
 let pos=0
 function take(n){
  assert(n>=0 && pos+n<=b.length)
  pos+=n
  return b.subarray(pos-n,pos)
 }
 return {take,num:()=>take(4).readInt32LE(),end:()=>assert.equal(pos,b.length)}
}
function page(r){
 const name=r.take(r.num()),meta=r.take(24)
 const [first,last,,,w,h]=Array.from({length:6},(_,k)=>meta.readInt32LE(4*k))
 assert(last>=first && w*h>0 && w*h<=limit)
 return {name,meta,count:last-first+1,size:w*h}
}
// One mask bit per 16 pixels. Group nearby sparse strokes without storing
// their empty canvas. Dense architectural textures stay flat.
function sparse(raw){
 const mask=Buffer.alloc(Math.ceil(raw.length/128)),out=Buffer.allocUnsafe(raw.length)
 const lanes=new Uint32Array(raw.buffer,raw.byteOffset,raw.length/4)
 let end=0
 for(let i=0;i<lanes.length;i+=4){
  if(!(lanes[i]|lanes[i+1]|lanes[i+2]|lanes[i+3]))continue
  mask[i>>5]|=1<<((i>>2)&7)
  raw.copy(out,end,4*i,4*i+16)
  end+=16
 }
 return mask.length+end<raw.length*.85?Buffer.concat([mask,out.subarray(0,end)]):raw
}
async function pack(source){
 const r=reader(source),countHeader=r.take(header+4),pages=countHeader.readInt32LE(header)
 const index=[Buffer.from('INK3'),countHeader],seen=new Map(),blocks=[],pending=new Set()
 let parts=[],used=0,frames=0
 async function flush(){
  if(!parts.length)return
  const raw=Buffer.concat(parts),id=blocks.length
  parts=[];used=0
  blocks.push(null)
  const task=compress(raw,{params:{[z.constants.ZSTD_c_compressionLevel]:19}}).then(data=>{
   assert(z.zstdDecompressSync(data).equals(raw))
   blocks[id]=Buffer.concat([int(raw.length),int(data.length),data])
   pending.delete(task)
  })
  pending.add(task)
  if(pending.size>=4)await Promise.race(pending)
 }
 for(let j=0;j<pages;j++){
  const {name,meta,count,size}=page(r)
  index.push(int(name.length),name,meta)
  for(let i=0;i<count;i++){
   const length=r.num()
   if(!length){index.push(int(-1),int(0),int(0));continue}
   const raw=z.inflateSync(r.take(length))
   assert.equal(raw.length,size)
   const hash=digest(raw)
   if(!seen.has(hash)){
    const data=sparse(raw)
    if(used+data.length>limit)await flush()
    seen.set(hash,Buffer.concat([int(blocks.length),int(used),int(data.length)]))
    parts.push(data);used+=data.length
   }
   index.push(seen.get(hash));frames++
  }
  await flush()
 }
 r.end()
 await Promise.all(pending)
 console.log(pages,'layers,',frames,'frames,',seen.size,'unique,',blocks.length,'blocks')
 return Buffer.concat([...index,int(blocks.length),...blocks])
}

// Decode the serialized index, including all duplicate references, against the
// original zlib stream. Report a stable digest of the metadata and pixels.
function verify(source,packed){
 const old=reader(source),r=reader(packed),expected=createHash('sha256')
 assert.equal(r.take(4).toString(),'INK3')
 function same(a,b){assert(a.equals(b));expected.update(a)}
 same(old.take(header),r.take(header))
 const count=r.num(),frames=[]
 assert.equal(old.num(),count)
 for(let j=0;j<count;j++){
  const {name,meta,count:n,size}=page(r),ref=page(old)
  same(ref.name,name);same(ref.meta,meta)
  for(let i=0;i<n;i++){
   const frame={size,old:old.take(old.num()),id:r.num(),pos:r.num(),length:r.num()}
   if(frame.old.length)frames.push(frame)
   else assert(frame.id===-1 && !frame.pos && !frame.length)
  }
 }
 old.end()
 const banks=Array.from({length:r.num()},()=>({size:r.num(),data:r.take(r.num())}))
 r.end()
 let prior=-1,block
 for(const {size,old,id,pos,length} of frames){
  if(prior!==id){
   block=z.zstdDecompressSync(banks[id].data);prior=id
   assert.equal(block.length,banks[id].size)
   assert(block.length<=limit)
  }
  const src=block.subarray(pos,pos+length)
  assert.equal(src.length,length)
  let raw=src
  if(length!==size){
   raw=Buffer.alloc(size)
   let k=Math.ceil(size/128)
   for(let i=0;i<size;i+=16)if(src[i>>7]&(1<<((i>>4)&7))){
    k+=src.copy(raw,i,k,k+16)
   }
   assert.equal(k,length)
  }
  same(z.inflateSync(old),raw)
 }
 console.log('Verified all indexed pixels and metadata. Canonical SHA-256',expected.digest('hex'))
}
async function main(){
 const [input,output,mode]=process.argv.slice(2)
 assert(input && output && input!==output)
 const source=fs.readFileSync(input)
 const packed=mode==='--verify'?fs.readFileSync(output):await pack(source)
 verify(source,packed)
 if(mode!=='--verify'){
  fs.writeFileSync(output+'.tmp',packed)
  fs.renameSync(output+'.tmp',output)
 }
 console.log('Ink bytes',source.length,'->',packed.length)
}
main().catch(e=>{console.error(e);process.exitCode=1})
