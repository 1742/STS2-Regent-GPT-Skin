"""Render each selected shot in a fresh interpreter and preserve original metadata."""
from pathlib import Path
import os
import sys


if not __debug__:
    raise RuntimeError('Validation requires Python assertions')
ROOT = Path.cwd().resolve()
if not (ROOT / '.lord-render').is_file() or ROOT == Path(__file__).resolve().parents[3]:
    raise RuntimeError('Use rebuild.py to create a new isolated render project')
D = Path('assets/character/execution/dawn')
C = ROOT / 'tools/execution/corona'
I = ROOT / 'tools/execution/imprint'
step = 'lake' if sys.argv[1] == 'lake' else int(sys.argv[1])
if step not in (303,306,309,310,312,323,329,330,331,'lake',333):
    raise ValueError(step)
out = D / ('lake' if step == 'lake' else f'v{step}')
out.mkdir(parents=True,exist_ok=True)
os.environ['CORONA_OUT'] = str(out)
sys.path[:0] = [str(C),str(I)]

if step == 303:
    import resound
elif step == 306:
    import outward
    outward.mix()
elif step == 309:
    sys.argv.append('v309')
    import channel
    # Earlier v308 supplied only placeholder sound and the source movie tags.
    # Rebuild that mix and carry the original source tags directly instead.
    def mux(*args):
        from irisprint import run
        import av
        with av.open(str(D/'v302/seedance-2.5.mp4')) as source:
            meta = source.metadata
        # Preserve the original v303 tag order and the second-pass AAC timing.
        tags = [arg for k in ('AIGC','LvMetaInfo','UserComment','comment')
                for arg in ('-metadata', k + '=' + meta[k])]
        run('-i',out/'locked.mp4','-i',D/'v306/sound.wav','-map','0:v','-map','1:a',
            '-c:v','copy','-c:a','aac','-b:a','320k','-movie_timescale','48000',
            *tags,*channel.opts,out/'mix.mp4')
        run('-i',out/'locked.mp4','-i',out/'mix.mp4','-map','0:v','-map','1:a',
            '-map_metadata','1','-c','copy','-movie_timescale','48000',*channel.opts,channel.film)
    channel.run = mux
    channel.master()
elif step == 310:
    import skycut
    skycut.expose()
    skycut.join()
elif step == 312:
    import lodestar
    lodestar.mix()
    head = out / 'entry-head.mp4'
    lodestar.render('entry',1920,head)
    lodestar.finish(head)
elif step == 323:
    import compact323
    # Directly use the four RGB plates and the v312 metadata.
    compact323.prev.FILM = compact323.prev.BASE
    compact323.deliver()
elif step == 329:
    import film329
    film329.deliver()
elif step == 330:
    import transmission
    transmission.finish()
elif step == 331:
    import crescendo
    tx = crescendo.tx
    tx.base = D/'v330/final/film.mp4'
    tx.first,tx.stop = 255,278
    tx.Through = crescendo.Zenith
    tx.finish()
elif step == 'lake':
    import lakeline
    lakeline.assemble()
elif step == 333:
    from column import render
    render(ROOT, D / 'lake/final/film.mp4')
