"""v291. Continue the chosen exposures with corrected hand, shoulder and train.
All old versions are read-only and the exporter refuses an existing target.
"""
from stage import *
import right_sleeve as loom
import saddle, dress
from pigment import grade
OUT=SRC/'v291'
FINISH=True
def develop():
    loom.develop_arm()
    saddle.prepare()
def takes():
    develop()
    rs=timing(PRE)
    s=film.studio(HD)
    with Reel({'pleat':HEM}) as lib:
        for t,a in reel(0,85,PRE):
            r=rs[t]
            assert t==r['t'] and checksum(a)==r['sha256_rgba']
            h=loom.sleeve(s,lib,r,a,FINISH)
            arm=loom.selection(t)
            if isinstance(arm,tuple):arm=list(arm)
            changes=dict(base='v287',arm=arm,vent=False)
            if FINISH and t in (19,20):changes['lock']='arch19'
            yield dict(r,contour=changes),h
        locked=timing(LOCK)
        for t,a in reel(86,128,LOCK):
            r=rs[t]
            assert t==r['t'] and checksum(a)==locked[t]['sha256_rgba']
            updated=dress.costume(s,lib,r,a,FINISH)
            h=grade(updated,t)
            assert np.array_equal(updated[:,:,3],h[:,:,3])
            changes=dict(base='v285',arm=None,vent=saddle.eligible(t))
            if FINISH and t in (86,87,88,105,108,109):changes['lock']='trace'
            yield dict(r,contour=changes),h

def check(out):
    lock=timing(LOCK);prev=timing(PRE);new=timing(out)
    assert len(new)==len(prev)==len(lock)==129
    changed=[]
    for x,u,v in zip(lock,prev,new,strict=True):
        assert all(x[k]==v[k] for k in x if k!='sha256_rgba'),x['t']
        assert u['retouch']==v['retouch']
        if v['sha256_rgba']!=u['sha256_rgba']:changed.append(v['t'])
    assert changed==[t for t in range(129) if loom.selection(t) or saddle.eligible(t)],changed
    print('Camera, lighting, action, timing unchanged. RGBA deltas vs v287:',changed,flush=True)
    for (r,a),n in zip(takes(),new,strict=True):
        assert r['contour']==n['contour'] and checksum(a)==n['sha256_rgba'],r['t']
    print('All 129 actor frames matched on a second exposure.',flush=True)
    check_film(out,bent)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('steps',nargs='+',choices=['negative','edit','inspect','verify'])
    p.add_argument('--dest',type=Path,default=OUT)
    p.add_argument('--workprint',action='store_true',help='Reconstruct v290, without final hair holdouts, to another directory.')
    args=p.parse_args()
    if args.workprint:
        if args.dest==OUT or 'inspect' in args.steps:p.error('Use a new --dest and omit inspect for the v290 workprint.')
        FINISH=False
    for step in args.steps:
        if step=='negative':original(args.dest,takes)
        elif step=='edit':projected(args.dest,bent)
        elif step=='inspect':
            from showcase import reels,boards
            reels(args.dest)
            boards(args.dest)
        elif step=='verify':check(args.dest)
