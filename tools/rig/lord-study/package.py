"""Verify the 0.2.81 four-pack independently of the smoke DLL."""
from pathlib import Path
import gzip, hashlib, json, zipfile

root=Path('build/lord-081')
content=root/'content'
def digest(buf):
    return hashlib.sha256(buf).hexdigest()
files={f.relative_to(content).as_posix():digest(f.read_bytes()) for f in sorted(content.rglob('*')) if f.is_file()}
old={line[66:]:line[:64] for line in Path('build/c1-local/SHA256SUMS.txt').read_text().splitlines()}
assert len(files)==20 and files.keys()==old.keys()
assert {f for f in files if files[f]!=old[f]}=={'GPTRegent/GPTRegent.'+k for k in ('dll','json','pck')}|{'GPTRegent/lord.start.ogv'}
assert files['GPTRegent/lord.start.ogv']=='1487ca6c30c0f7a173cb1d63ef021c56e6f5d8a1e503cd0fd046c9e231144610'
assert files['GPTRegent/GPTRegent.pck']=='ca5294266e48f7537c22ae01d44e39eb83c4f49428244b4318f3982d625c7878'
assert json.loads((content/'GPTRegent/GPTRegent.json').read_text(encoding='utf8'))['version']=='0.2.81'
dll=(content/'GPTRegent/GPTRegent.dll').read_bytes()
for name in ['CombatTest','CombatPerf','GPT_REGENT_CAPTURE','GPT_LORD_CHAIN','lord_points','atlas.rgba.gz']:
    assert name.encode() not in dll and name.encode('utf-16le') not in dll,name
for rig,bundle in [(Path('build/c1-local'),'c1.bin'),(root,'lord.bin')]:
    assert (rig/bundle).read_bytes() in dll
    data=(rig/'rig.json.gz').read_bytes()
    assert data in dll and not json.loads(gzip.decompress(data))['parts']
pck=(content/'GPTRegent/GPTRegent.pck').read_bytes()
for ext in ['atlas','spine-json']:
    for actor in ['regent-study','shop/shop']:
        assert (root/f'import/gpt_regent/{actor}.{ext}').read_bytes() in pck
for k in range(2,21):
    assert f'motion{k}.sheet.bc7'.encode() not in pck
assert b'landing1_0.sheet' not in pck and b'lunar-302.sheet' not in pck
assert pck==Path('.godot/game-build/lord-081/GPTRegent/GPTRegent.pck').read_bytes()
target=root/'GPTRegent-0.2.81-local.zip'
with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED,compresslevel=1) as z:
    for f in files:
        z.write(content/f,f)
with zipfile.ZipFile(target) as z:
    assert {f:digest(z.read(f)) for f in z.namelist()}==files
(root/'SHA256SUMS.txt').write_text(''.join(f'{h}  {f}\n' for f,h in files.items()))
print(target, target.stat().st_size,digest(target.read_bytes()))
for path in [Path('build/c1-local/content'),content]:
    print(path,round(sum((path/f).stat().st_size for f in files)/1048576,2),'MiB')
