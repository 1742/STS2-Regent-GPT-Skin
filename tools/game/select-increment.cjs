// Add the animated select assets to an unmodified 0.2.36 Godot 4.5 PCK.
// Run after staging and importing the textures. Refuse collisions and verify every payload.
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),crypto=require('crypto');
const [input,project,output]=process.argv.slice(2);
assert.notEqual(path.resolve(input),path.resolve(output));
const md5=b=>crypto.createHash('md5').update(b).digest();
const u32=n=>{const b=Buffer.alloc(4);b.writeUInt32LE(n);return b};
const u64=n=>{const b=Buffer.alloc(8);b.writeBigUInt64LE(BigInt(n));return b};
const num=(b,i)=>Number(b.readBigUInt64LE(i));
function inspect(b){
 assert.equal(b.toString('ascii',0,4),'GDPC');assert.equal(b.readUInt32LE(4),3);
 assert.equal(b.readUInt32LE(20),2);
 const base=num(b,24),dir=num(b,32),count=b.readUInt32LE(dir),files=new Map();
 let i=dir+4;
 for(let j=0;j<count;j++){
   const len=b.readUInt32LE(i);i+=4;
   const name=b.toString('utf8',i,i+len).replace(/\0+$/,'');i+=len;
   const start=base+num(b,i),end=start+num(b,i+8);
   assert(start>=base&&end<=dir&&!files.has(name),name);
   assert(md5(b.subarray(start,end)).equals(b.subarray(i+16,i+32)),name);
   files.set(name,b.subarray(start,end));i+=36;
 }
 assert.equal(i,b.length);
 return {base,dir,files};
}
const old=fs.readFileSync(input),{base,dir,files}=inspect(old);
const chunks=[Buffer.from(old.subarray(0,dir))],entries=[old.subarray(dir+4)];
let pos=dir;
function add(name){
 assert(!files.has(name),name);
 const data=fs.readFileSync(path.join(project,name)),str=Buffer.from(name),len=Math.ceil(str.length/4)*4;
 entries.push(u32(len),str,Buffer.alloc(len-str.length),u64(pos-base),u64(data.length),md5(data),u32(0));
 const pad=Buffer.alloc((32-data.length%32)%32);
 chunks.push(data,pad);pos+=data.length+pad.length;files.set(name,data);
 return data.toString();
}
add('scenes/screens/char_select/char_select_bg_regent.tscn');
for(const n of [...fs.readdirSync(path.join(project,'gpt_regent/select')).filter(n=>n.endsWith('.png')).map(n=>'gpt_regent/select/'+n.slice(0,-4)),'images/packed/character_select/char_select_regent','images/packed/character_select/char_select_regent_locked']){
 const remap=add(n+'.png.import').match(/^path="res:\/\/(\.godot\/imported\/[^"]+\.ctex)"/m);
 assert(remap,n);add(remap[1]);
}
chunks[0].writeBigUInt64LE(BigInt(pos),32);
fs.writeFileSync(output,Buffer.concat([...chunks,u32(files.size),...entries]));
const check=inspect(fs.readFileSync(output));
for(const [name,data] of files)assert(check.files.get(name).equals(data),name);
console.log('Verified',files.size,'entries including animated select files');
