"""Export unaltered RGB exposures for the optional new pull-away and route through v258."""
from splice import *
import re

def raw_at(label):
    name,code=re.fullmatch(r'([a-z]+)([0-9]+)',label).groups()
    index=int(code)
    if name=='f':
        return C['shots'][index]
    if name=='fall':
        from returns import outgoing
        return outgoing(index,'tuck')[:2]
    return name,index

def traced():
    """Rebuild only the RGB frames used as registration paper for the drawings."""
    targets=sorted({p for entry in (HERE/'prompts').glob('v*/*.json')
                    for p in json.loads(entry.read_text('utf8'))['references']
                    if p.startswith('.godot/lord/aurora/look/')})
    rows=[]
    with Library() as lib:
        for p in targets:
            dest=ROOT/p
            name,n=raw_at(dest.stem)
            source=lib.frame(name,n)
            if not dest.exists():still(dest,source)
            if not np.array_equal(cv.imread(str(dest))[...,::-1],source):
                raise ValueError(f'Reference changed: {dest}')
            rows.append(dict(path=p,reel=film.footage(name).relative_to(ROOT).as_posix(),frame=n))
    return rows

def pick(name,n,label):
    dest=SRC/'v260/keys'/(label+'.png')
    with Frames(film.footage(name)) as movie:
        source=movie[n]
        if dest.exists():
            if not np.array_equal(cv.imread(str(dest))[...,::-1],source):
                raise ValueError(f'Asset changed: {dest}')
        else:still(dest,source)
if __name__=='__main__':
    pick(*C['shots'][108],'beat')
    pick(*C['shots'][110],'crest')
    if '--traced' in sys.argv:
        print(len(traced()),'reference frames recovered and checked against the RGB reels')
        sys.exit()
    # Cleanup plates. 'f' always means the v258 C exposure, not a generated frame.
    for f in range(43,109):
        name,n=C['shots'][f]
        dest=TEMP/f'look/f{f}.png'
        if not dest.exists():
            with Frames(film.footage(name)) as movie: still(dest,movie[n])
    # A join exposure at the top of the pull.
    dest=TEMP/'look/tuck1.png'
    if '--joins' in sys.argv and not dest.exists():
        with Frames(film.footage('tuck')) as movie:still(dest,movie[1])
    if '--joins' in sys.argv:
        for f in (114,116,128):
            dest=TEMP/f'look/fall{f}.png'
            name,n=raw_at(dest.stem)
            if not dest.exists():
                with Frames(film.footage(name)) as movie:still(dest,movie[n])
