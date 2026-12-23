"""Rebuild the two original loops with separate RGB scenery and RGBA actors."""
from pathlib import Path
import argparse
import sys
import os
import struct
import subprocess
import tempfile

root = Path(__file__).resolve().parents[3]
out = root/'build/layered'
source = root/'assets/execution/lord/v334'
take = source/'redesign/ending/H-7'

def lord(d,compact=False):
    # Adapt a private copy of the H-7 renderer. Its sky includes the eye inserts.
    for script in ['edit/film','edit/wind','edit/steel','layout-study/proof']:
        s = (source/'studies/ending-wipe-turn'/(script+'.cjs')).read_text(encoding='utf8')
        s = s.replace('../../../../../../../.godot/',root.as_posix()+'/.godot/')
        s = s.replace('../layout-study/proof.cjs','./proof.cjs')
        s = s.replace("path.resolve(__dirname,'../art/","path.resolve(__dirname,'"+take.as_posix()+"/art/")
        if script=='edit/film':
            s = s[:s.index('async function main()')]+"""
async function layers(){
 useTake=useHold=true
 await eclipseLayout.prepareInserts(true)
 g.imageSmoothingQuality='high'
 for(let j=0;j<LOOP;j++){
   const f=settle+j
   await actor(f)
   g.clearRect(0,0,W,H)
   sky(f)
   if(process.env.COMPACT==='1') fs.writeFileSync(__dirname+'/lord-'+j+'.rgba',surface.data())
   else fs.writeFileSync(__dirname+'/lord-'+j+'.jpg',surface.toBuffer('image/jpeg',95))
   g.clearRect(0,0,W,H)
   drawHero(f);proofInk(f);edge(f);hair(f);highlights(f)
   fs.writeFileSync(__dirname+'/lord-'+j+'.webp',surface.toBuffer('image/webp',process.env.COMPACT==='1'?84:94))
 }
}
layers()
"""
        (d/(Path(script).name+'.cjs')).write_text(s,encoding='utf8')
    subprocess.run(['node',d/'film.cjs','H','final','H-7'],cwd=take,
                   env=dict(os.environ,CLEAN_PLATE='1',COMPACT=str(int(compact))),check=True)

def pack(d,name,n):
    # Pairs of little-endian lengths precede interleaved scenery and actor data.
    files = [d/f'{name}-{j}.{ext}' for j in range(n) for ext in ('jpg','webp')]
    with (out/f'{name}.layers').open('wb') as file:
        file.write(struct.pack(f'<{2*n}I',*(p.stat().st_size for p in files)))
        for p in files:
            file.write(p.read_bytes())
        print(name,n,file.tell(),flush=True)

def compact_loop(d,name,n):
    import imageio_ffmpeg
    target = out/f'{name}.loop.ogv'
    cmd = [imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-y','-f','rawvideo','-s','1920x1080',
           '-pix_fmt','rgba','-r','24','-i','-', '-pix_fmt','yuv420p','-c:v','libtheora',
           '-q:v','8','-g','48','-an',str(target)]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as enc:
        for j in range(n):
            data = (d/f'{name}-{j}.rgba').read_bytes()
            assert len(data)==1920*1080*4
            enc.stdin.write(data)
        enc.stdin.close()
        if enc.wait(): raise RuntimeError(target)
    # Indexed slices permit exact duplicate foreground frames to share storage.
    buf = bytearray(b'FG01'+bytes(n*8))
    offsets = {}
    for j in range(n):
        data = (d/f'{name}-{j}.webp').read_bytes()
        if data not in offsets:
            offsets[data] = len(buf)
            buf.extend(data)
        struct.pack_into('<II',buf,4+j*8,offsets[data],len(data))
    (out/f'{name}.layers').write_bytes(buf)
    print(name,len(offsets),len(buf),target.stat().st_size,flush=True)

def package(source_pack):
    sys.path.insert(0,str(root/'tools/game'))
    from workshop_fx import read_pack, write_pack
    header, files = read_pack(source_pack)
    prefix = 'gpt_regent/execution/'
    for path in ['src/GPTRegent/Execution/player.gd','src/GPTRegent/Execution/marquee_panel.gd',
                 'tools/execution/settlement/panel.gd','tools/execution/settlement/echo/departure.gd']:
        key = prefix+Path(path).name
        if key not in files:
            raise ValueError('Expected v334 Workshop scripts in '+str(source_pack))
        files[key] = (root/path).read_bytes()
    for name in ('astra.layers','lord.layers'):
        files[prefix+name] = (out/name).read_bytes()
    write_pack(out/'GPTRegent.pck',header,files)

if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--pack',type=Path,help='Use existing layers to update a v334 PCK')
    parser.add_argument('--compact',action='store_true',help='Theora backgrounds and indexed WebP portraits')
    args = parser.parse_args()
    if args.compact:
        out = root/'build/compact'
    if args.pack:
        package(args.pack)
        sys.exit(0)
    out.mkdir(exist_ok=True,parents=True)
    with tempfile.TemporaryDirectory(dir=out) as tmp:
        work=Path(tmp)
        astra=subprocess.Popen(['node','tools/execution/settlement/layers.mjs',work,'--hd']+(['--compact'] if args.compact else []),cwd=root)
        try:
            lord(work,args.compact)
            (compact_loop if args.compact else pack)(work,'lord',96)
        finally:
            if astra.wait(): raise RuntimeError('Astra render failed')
        (compact_loop if args.compact else pack)(work,'astra',54)
