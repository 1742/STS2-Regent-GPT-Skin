from pathlib import Path
import hashlib, zipfile
root=Path('build/c1-local')
content=root/'content'
target=root/'GPTRegent-0.2.80-C1-local.zip'
def digest(buf):
    return hashlib.sha256(buf).hexdigest()
files={f.relative_to(content).as_posix():digest(f.read_bytes()) for f in sorted(content.rglob('*')) if f.is_file()}
old={line[66:]:line[:64] for line in Path('build/unified/SHA256SUMS.txt').read_text().splitlines()}
assert files.keys()==old.keys()
assert {k for k in files if files[k]!=old[k]}=={'GPTRegent/GPTRegent.dll','GPTRegent/GPTRegent.json','GPTRegent/GPTRegent.pck'}
dll=(content/'GPTRegent/GPTRegent.dll').read_bytes()
for name in ['GPT_REGENT_CAPTURE','C1_FRAMES','bones.csv','CombatTest','CombatPerf']:
    assert name.encode() not in dll and name.encode('utf-16le') not in dll,name
assert (root/'c1.bin').read_bytes() in dll
assert (root/'rig.json.gz').read_bytes() in dll
assert b'GPTRegent.Rig.astra.atlas.rgba.gz' not in dll
pck=(content/'GPTRegent/GPTRegent.pck').read_bytes()
assert all(name.encode() not in pck for name in (root/'removed.txt').read_text().splitlines())
for ext in ['atlas','spine-json']:
    assert Path('build/c1-motion/shop/shop.'+ext).read_bytes() in pck
with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED,compresslevel=1) as z:
    for f in files:
        z.write(content/f,f)
with zipfile.ZipFile(target) as z:
    assert {f:digest(z.read(f)) for f in z.namelist()}==files
(root/'SHA256SUMS.txt').write_text(''.join(f'{h}  {f}\n' for f,h in files.items()))
print(target,target.stat().st_size,digest(target.read_bytes()))
