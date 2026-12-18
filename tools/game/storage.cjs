// Build Godot Zstd containers directly from this build's BC7 blocks.
// Usage: node storage.cjs <modern/gpt_regent> <flavor/storage>
const fs = require('node:fs');
const path = require('node:path');
const z = require('node:zlib');
const {createHash} = require('node:crypto');
const assert = require('node:assert/strict');

if (!z.zstdCompressSync || !z.zstdDecompressSync)
  throw Error('Node.js with Zstd support is required to build GPTRegent');
if (process.argv[2] === '--check') process.exit(0);
const [source, dest] = process.argv.slice(2);
const limit = 3 * 1024 * 1024; // Same maximum as the reader in Meteor.cs.
const files = new Set(), checks = [], groups = [];
const read = name => fs.readFileSync(path.join(source, name));
const lines = data => data.toString('utf8').split(/\r?\n/).filter(Boolean);

function write(name, bytes) {
  assert(!files.has(name), 'Duplicate resource ' + name);
  files.add(name);
  const file = path.join(dest, name);
  fs.mkdirSync(path.dirname(file), {recursive:true});
  fs.writeFileSync(file, bytes);
}

function compress(bytes, level) {
  return z.zstdCompressSync(bytes, {params:{[z.constants.ZSTD_c_compressionLevel]:level}});
}

// FileAccess.open_compressed expects GCPF, codec, block size, raw length,
// compressed lengths, data and GCPF. A block one byte larger than the input
// avoids a second, empty block for exact multiples of the block size.
function emit(name, frames, motion = false) {
  const raw = Buffer.concat(frames);
  let data = compress(raw, 16);
  if (motion) {
    const fast = compress(raw, 9);
    if (fast.length < data.length) data = fast;
  }
  assert(raw.equals(z.zstdDecompressSync(data)), name);
  const header = Buffer.alloc(20);
  header.write('GCPF');
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(raw.length + 1, 8);
  header.writeUInt32LE(raw.length, 12);
  header.writeUInt32LE(data.length, 16);
  write(name, Buffer.concat([header, data, Buffer.from('GCPF')]));
  let offset = 0;
  for (const frame of frames) {
    const digest = createHash('sha256').update(frame).digest('hex');
    checks.push([name, offset, frame.length, digest].join('\t'));
    offset += frame.length;
  }
  groups.push({name, frames:frames.length, raw:raw.length, packed:data.length + 24});
}

function effect(index) {
  const result = [], batch = [];
  let total = 0, id = 0;
  function flush() {
    if (!batch.length) return;
    const prefix = index.slice(0, -4).replaceAll('/', '-');
    const name = 'fx071/' + prefix + '-' + id++ + '.zst';
    emit(name, batch.map(f => f.raw));
    for (const {line, offset} of batch)
      result.push([line, 'gpt_regent/' + name, offset, total].join('\t'));
    total = 0;
    batch.length = 0;
  }
  for (const line of lines(read(index))) {
    const a = line.split('\t');
    assert.equal(a.length, 9, line);
    assert.match(a[2], /^[\w-]+\.sheet$/);
    const raw = read(path.posix.join(path.posix.dirname(index), a[2] + '.raw'));
    assert.equal(raw.length, Number(a[7]) * Number(a[8]), line);
    assert(raw.length > 0 && raw.length <= limit, 'Invalid BC7 frame size: ' + line);
    if (total + raw.length > limit) flush();
    batch.push({line, raw, offset:total});
    total += raw.length;
  }
  flush();
  assert(result.length > 0, index);
  write(index, result.join('\n') + '\n');
}

for (const item of lines(fs.readFileSync(path.join(dest, 'sources.txt')))) {
  assert.match(item, /^(alternate\/)?(\w+\.tsv|motion\d+\.sheet)$/);
  if (item.endsWith('.tsv')) {
    effect(item);
  } else {
    const raw = read(item + '.raw');
    assert.equal(raw.length, 2048 * 2048, item);
    emit(item + '.bc7', [raw], true);
  }
}
assert(checks.length && groups.length);
fs.writeFileSync(path.join(dest, 'checks.tsv'), checks.join('\n') + '\n');
fs.writeFileSync(path.join(dest, 'groups.json'), JSON.stringify(groups, null, 2));
fs.writeFileSync(path.join(dest, 'files.txt'), [...files].join('\n') + '\n');
console.log('GPTRegent compressed', checks.length, 'textures in', groups.length, 'blocks');
