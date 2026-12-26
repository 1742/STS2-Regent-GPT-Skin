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

def lord(d,compact=False,*,foreground_only=False,finish='blade'):
    # Adapt a private copy of the H-7 renderer. Its sky includes the eye inserts.
    for script in ['edit/film','edit/wind','edit/steel','layout-study/proof']:
        s = (source/'studies/ending-wipe-turn'/(script+'.cjs')).read_text(encoding='utf8')
        s = s.replace('../../../../../../../.godot/',root.as_posix()+'/.godot/')
        s = s.replace('../layout-study/proof.cjs','./proof.cjs')
        s = s.replace("path.resolve(__dirname,'../art/","path.resolve(__dirname,'"+take.as_posix()+"/art/")
        if script=='edit/film':
            keyer = Path(__file__).with_name('lord-edge.cjs').resolve().as_posix()
            start = s.index(' for(let i=0;i<p.length;i+=4){', s.index('async function actor(f)'))
            s = s[:start]+f" require('{keyer}')(p,1536,864)\n"+s[s.index(' kc.putImageData(a',start):]
            if finish=='landing':
                code=Path(__file__).with_name('lord-landing.cjs').read_text(encoding='utf8')
                s=s[:s.index('async function main()')]+code.replace('./lord-',Path(__file__).resolve().parent.as_posix()+'/lord-')
                (d/'film.cjs').write_text(s,encoding='utf8')
                continue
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
            if foreground_only:
                # Compare against the exact uploaded scenery, so only render the foreground.
                s = s[:s.index('   sky(f)')] + s[s.index('   drawHero(f)'):]
            if finish in ('hand','blade'):
                hand = Path(__file__).with_name('lord-hand.cjs').resolve().as_posix()
                pos = s.index('hair(f);highlights(f)',s.index('async function layers()'))
                passes = f"require('{hand}')(g);"
                if finish=='blade':
                    blade = Path(__file__).with_name('lord-blade.cjs').resolve().as_posix()
                    passes += f"require('{hand}')(g,true);require('{blade}')(g);"
                s = s[:pos]+passes+s[pos:]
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
    (out/f'{name}.layers').write_bytes(indexed_frames(d,name,n))

def indexed_frames(d,name,n):
    # Indexed slices permit exact duplicate foreground frames to share storage.
    buf = bytearray(b'FG01'+bytes(n*8))
    offsets = {}
    for j in range(n):
        data = (d/f'{name}-{j}.webp').read_bytes()
        if data not in offsets:
            offsets[data] = len(buf)
            buf.extend(data)
        struct.pack_into('<II',buf,4+j*8,offsets[data],len(data))
    print(name,len(offsets),len(buf),flush=True)
    return bytes(buf)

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
    parser.add_argument('--lord-only',type=Path,help='Build a separate PCK with just the selected Lord portrait update')
    parser.add_argument('--output',type=Path,help='New directory for --lord-only')
    args = parser.parse_args()
    if args.lord_only:
        if not args.output or args.pack or args.compact:
            parser.error('Use --lord-only INPUT.pck --output NEW_DIRECTORY')
        sys.path.insert(0,str(root/'tools/game'))
        from workshop_fx import read_pack, write_pack
        header, files = read_pack(args.lord_only)
        key = 'gpt_regent/execution/lord.layers'
        if not files[key].startswith(b'FG01'):
            raise ValueError('Expected v334 indexed portraits')
        args.output.mkdir(parents=True,exist_ok=False)
        with tempfile.TemporaryDirectory(dir=args.output) as tmp:
            work=Path(tmp).resolve()
            lord(work,True,foreground_only=True)
            files[key]=indexed_frames(work,'lord',96)
        (args.output/'lord.layers').write_bytes(files[key])
        write_pack(args.output/'GPTRegent.pck',header,files)
        sys.exit(0)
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
