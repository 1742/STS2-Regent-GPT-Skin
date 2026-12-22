// Repack the Workshop copy of the existing BC7 banks. The first nine columns
// of every frame index stay intact. The normal local build keeps its own PCK.
const fs = require('node:fs');
const z = require('node:zlib');
const {promisify} = require('node:util');
const {createHash} = require('node:crypto');
const assert = require('node:assert/strict');
const compress = promisify(z.zstdCompress);
const digest = b => createHash('sha256').update(b).digest('hex');
const limit = 3 * 1024 * 1024;
process.chdir(process.argv[2]);

function readBank(name) {
  const b = fs.readFileSync(name);
  assert.equal(b.toString('ascii',0,4),'GCPF');
  assert.equal(b.readUInt32LE(4),2);
  assert.equal(b.readUInt32LE(16),b.length-24);
  const raw = z.zstdDecompressSync(b.subarray(20,-4));
  assert.equal(raw.length,b.readUInt32LE(12));
  return raw;
}

async function pack(frames, reuse) {
  const seen = new Map(), banks = [], slots = [];
  for (const {raw,hash} of frames) {
    if (reuse && seen.has(hash)) {
      slots.push(seen.get(hash));
      continue;
    }
    let bank = banks.at(-1);
    if (!bank || bank.size + raw.length > limit) {
      bank = {id:banks.length, size:0, chunks:[]};
      banks.push(bank);
    }
    const slot = {bank, offset:bank.size};
    seen.set(hash,slot);
    slots.push(slot);
    bank.chunks.push(raw);
    bank.size += raw.length;
  }
  let size = 0;
  for (const bank of banks) {
    const raw = Buffer.concat(bank.chunks);
    const bytes = await compress(raw,{params:{[z.constants.ZSTD_c_compressionLevel]:22}});
    assert(z.zstdDecompressSync(bytes).equals(raw));
    const header = Buffer.alloc(20);
    header.write('GCPF');
    [2,raw.length+1,raw.length,bytes.length].forEach((n,i)=>header.writeUInt32LE(n,4+i*4));
    bank.data = Buffer.concat([header,bytes,Buffer.from('GCPF')]);
    size += bank.data.length;
  }
  return {size,banks,slots};
}

async function effect(index) {
  const cache = new Map();
  const group = index.slice(0,-4).replaceAll('/','-');
  const prefix = 'fx071/'+group+'-';
  const rows = fs.readFileSync(index,'utf8').trimEnd().split(/\r?\n/);
  const frames = rows.map(row=>{
    const a = row.split('\t');
    assert.equal(a.length,12);
    const file = a[9].slice('gpt_regent/'.length);
    assert(file.startsWith(prefix) && /^fx071\/[\w-]+\.zst$/.test(file));
    if (!cache.has(file)) cache.set(file,readBank(file));
    const bank = cache.get(file), start = Number(a[10]), size = a[7]*a[8];
    assert(bank.length===Number(a[11]) && start>=0 && size>0 && start+size<=bank.length && size<=limit);
    const raw = bank.subarray(start,start+size);
    return {columns:a.slice(0,9), raw, hash:digest(raw)};
  });
  let best = await pack(frames,true);
  if (new Set(best.slots).size < frames.length) {
    const plain = await pack(frames,false);
    if (plain.size < best.size) best = plain;
  }
  for (const bank of best.banks)
    fs.writeFileSync('out/'+prefix+bank.id+'.zst',bank.data);
  const checks = [];
  const result = frames.map(({columns,raw,hash},i)=>{
    const {bank,offset} = best.slots[i], file = prefix+bank.id+'.zst';
    checks.push([file,offset,raw.length,hash].join('\t'));
    return [...columns,'gpt_regent/'+file,offset,bank.size].join('\t');
  });
  fs.writeFileSync('out/'+index,result.join('\n')+'\n');
  return checks;
}

async function main() {
  const indexes = JSON.parse(fs.readFileSync('indexes.json','utf8'));
  const checks = [];
  for (let i=0; i<indexes.length; i+=4) {
    const batch = await Promise.all(indexes.slice(i,i+4).map(effect));
    checks.push(...batch.flat());
  }
  fs.writeFileSync('checks.tsv',checks.join('\n')+'\n');
  console.log('Verified BC7 frames:',checks.length);
}
main().catch(err=>{console.error(err);process.exitCode=1;});
