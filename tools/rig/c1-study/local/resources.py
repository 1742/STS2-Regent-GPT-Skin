from pathlib import Path
import struct,hashlib,json,gzip,sys,re,shutil
work=Path('build/c1-local')
work.mkdir(exist_ok=True)
if not (work/'content').exists():
 shutil.copytree('build/unified/content',work/'content')
def read(path):
 f=path.open('rb')
 header=f.read(128)
 base,index=struct.unpack_from('<QQ',header,24)
 assert header[:8]==b'GDPC\x03\0\0\0' and base==128
 f.seek(index)
 count,=struct.unpack('<I',f.read(4))
 files={}
 for _ in range(count):
  size,=struct.unpack('<I',f.read(4))
  name=f.read(size).rstrip(b'\0').decode()
  offset,length,md5,flags=struct.unpack('<QQ16sI',f.read(36))
  pos=f.tell()
  f.seek(base+offset)
  data=f.read(length)
  assert hashlib.md5(data).digest()==md5,name
  files[name]=(data,flags)
  f.seek(pos)
 f.close()
 return header,files
header,files=read(Path('build/unified/content/GPTRegent/GPTRegent.pck'))
alt='gpt_regent/alternate/'
shop=alt+'shop/shop'
source=Path('assets/character/astra/merchant/v006/export')
project=work/'import'
if '--prepare' in sys.argv:
 (project/shop).parent.mkdir(exist_ok=True,parents=True)
 (project/'project.godot').write_text('[application]\n')
 shutil.copyfile(source/'shop.png',project/(shop+'.png'))
 (project/(shop+'.png.import')).write_bytes(files[shop+'.png.import'][0])
 sys.exit()
def texture(prefix):
 return re.search(r'path="res://([^"]+)"',files[prefix+'.png.import'][0].decode())[1]
removed={texture(alt+'regent-study'),alt+'caster.tsv'}
for name in files:
 if name.startswith((alt+'motion',alt+'regent-study.','gpt_regent/fx071/alternate-caster-')):
  removed.add(name)
for name in removed:del files[name]
for suffix in ['.atlas','.spine-json']:
 files[shop+suffix]=((source/('shop'+suffix)).read_bytes(),0)
tex=texture(shop)
files[tex]=((project/tex).read_bytes(),0)
target=work/'content/GPTRegent/GPTRegent.pck'
with target.open('wb') as f:
 f.write(header)
 records=[]
 for name,(data,flags) in files.items():
  f.write(bytes(-f.tell()%32))
  offset=f.tell()-128
  f.write(data)
  key=name.encode()
  key+=bytes(-len(key)%4)
  records.append(struct.pack('<I',len(key))+key+struct.pack('<QQ16sI',offset,len(data),hashlib.md5(data).digest(),flags))
 f.write(bytes(-f.tell()%32))
 index=f.tell()
 f.write(struct.pack('<I',len(files)))
 f.writelines(records)
 f.seek(32);f.write(struct.pack('<Q',index))
assert read(target)[1]==files
(work/'removed.txt').write_text('\n'.join(sorted(removed)))
# Only anchor transforms are needed for procedural orrery drawing.
rig=json.loads(gzip.decompress(Path('assets/character/astra/motions/orbits/rig.json.gz').read_bytes()))
rig['parts']={}
(work/'rig.json.gz').write_bytes(gzip.compress(json.dumps(rig,separators=(',',':')).encode(),mtime=0))
print(len(removed),'removed,',len(files),'verified',target.stat().st_size)
