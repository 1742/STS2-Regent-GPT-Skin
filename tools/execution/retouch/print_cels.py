"""v287. Read the locked premultiplied negative once, use the v285 projector."""
from desk import *
from thumb import repair
from train import root
from pigment import grades,grade
OUT=SRC/'v287'
def revised():
    rows=timing(OLD)
    for i,a in reel():
        r=rows[i]
        assert i==r['t'] and checksum(a)==r['sha256_rgba']
        h=repair(a,i)
        b=root(h,r)
        g=grade(b,i)
        assert np.array_equal(g[:,:,3],b[:,:,3])
        yield dict(r,retouch=dict(hand=h is not a,belt=b is not h,ink=list(grades[i]) if i in grades else None)),g
def confirm(out):
    old=timing(OLD);new=timing(out)
    assert len(old)==len(new)==129
    for x,y in zip(old,new,strict=True):
        assert all(x[k]==y[k] for k in x if k!='sha256_rgba'),x['t']
    for (r,a),n in zip(revised(),new,strict=True):
        assert checksum(a)==n['sha256_rgba'] and r['retouch']==n['retouch'],r['t']
    print('Actor corrections reproduced. All 129 exposure settings preserved.',flush=True)
    check_film(out,bent)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('steps',nargs='+',choices=['negative','edit','gallery','verify'])
    p.add_argument('--dest',type=Path,default=OUT)
    args=p.parse_args()
    for step in args.steps:
        if step=='negative':original(args.dest,revised)
        if step=='edit':projected(args.dest,bent)
        if step=='gallery':render_gallery(args.dest)
        if step=='verify':confirm(args.dest)
