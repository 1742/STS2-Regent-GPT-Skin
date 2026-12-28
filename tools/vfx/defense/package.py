"""Assemble a local four-pack candidate. Never install or publish it."""
import hashlib, json, shutil, subprocess, sys, zipfile
from pathlib import Path
sys.path.insert(0,'tools/game')
from workshop_fx import read_pack, write_pack

def digest(data):
    return hashlib.sha256(data).hexdigest()

def hashes(root):
    return {p.relative_to(root).as_posix():digest(p.read_bytes())
            for p in sorted(root.rglob('*')) if p.is_file()}

work=Path('.godot/game-build/defense-083')
src=Path('build/workshop-082-vfx/content')
out=Path('build/defense-083')
dest=work/'candidate'
storage=work/'storage'
old=hashes(src)
assert len(old)==20 and old=={s[66:]:s[:64] for s in (src.parent/'SHA256SUMS.txt').read_text().splitlines()}
if out.exists():
    raise FileExistsError(out)
shutil.copytree(src,dest,dirs_exist_ok=True)
main='GPTRegent/GPTRegent'
meta=dest/(main+'.json')
raw=meta.read_text('utf8')
assert json.loads(raw)['version']=='0.2.82'
meta.write_text(raw.replace('"version": "0.2.82"','"version": "0.2.83"'),encoding='utf8',newline='\n')
assert json.loads(meta.read_text('utf8'))['version']=='0.2.83'
dll=(work/'art/bin/GPTRegent/release/GPTRegent.dll').read_bytes()
for n in ['CombatTest','CombatPerf','GPT_REGENT_CAPTURE','GPT_REGENT_COSMIC','lord_points']:
    assert n.encode() not in dll and n.encode('utf-16-le') not in dll,n
for n in ['ShowWriting','ResumeWritingIdle','ClearWritingLayers','Mantle','CrystalWall','ShowReflection','StarDrop','Bombard','MeteorCast']:
    assert n.encode() in dll,n
for n in ['build/c1-local/c1.bin','build/c1-local/rig.json.gz','build/lord-081/lord.bin','build/lord-081/rig.json.gz']:
    assert Path(n).read_bytes() in dll
(dest/(main+'.dll')).write_bytes(dll)
pack=dest/(main+'.pck')
header,files=read_pack(src/(main+'.pck'))
new=set()
for path in (storage/'files.txt').read_text().splitlines():
    key='gpt_regent/'+path
    assert key not in files
    files[key]=(storage/path).read_bytes()
    new.add(key)
expected=set()
for name,count in [('particlewall',89),('bulwark',61),('invincible',119),('cosmic',112),('dome',100)]:
    key='gpt_regent/'+name+'.tsv'
    rows=files[key].decode().splitlines()
    assert len(rows)==count
    assert ['\t'.join(r.split('\t')[:9]) for r in rows]==(work/'project/gpt_regent'/(name+'.tsv')).read_text().splitlines()
    group={key}|{r.split('\t')[9] for r in rows}
    expected.update(group)
    print(name,count,sum(len(files[k]) for k in group))
assert expected==new
write_pack(pack,header,files)
assert read_pack(pack)[1]==files
project=work/'project'
result=subprocess.run([sys.argv[1],'--headless','--path',str(project.resolve()),'--log-file',
    str((work/'verify.log').resolve()),'--quit-after','3','--script','verify-storage.gd','--',
    str(pack.resolve()),str((storage/'checks.tsv').resolve())],capture_output=True,timeout=120)
print(result.stdout.decode(errors='replace'),result.stderr.decode(errors='replace')[:380])
assert result.returncode==0 and b'GPTRegent BC7 verified 481' in result.stdout and b'ERROR:' not in result.stderr
current=hashes(dest)
assert current.keys()==old.keys() and {k for k in current if old[k]!=current[k]}=={main+x for x in ('.dll','.pck','.json')}
archive=work/'GPTRegent-0.2.83.zip'
with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=1) as z:
    for k in current:z.write(dest/k,k)
with zipfile.ZipFile(archive) as z:
    assert len(z.namelist())==20 and z.testzip() is None and {k:digest(z.read(k)) for k in z.namelist()}==current
    print('unpacked',sum(i.file_size for i in z.infolist()))
out.mkdir()
dest.rename(out/'content')
archive.rename(out/archive.name)
(out/'SHA256SUMS.txt').write_text(''.join(h+'  '+k+'\n' for k,h in current.items()),encoding='utf8',newline='\n')
archive=out/archive.name
(out/'zip.sha256').write_text(digest(archive.read_bytes())+'  '+archive.name+'\n',newline='\n')
print('ZIP',archive,archive.stat().st_size,'prior',Path('build/GPTRegent-0.2.82.zip').stat().st_size)
