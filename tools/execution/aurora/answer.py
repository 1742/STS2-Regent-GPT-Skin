"""v285 answer print. From new drawings and the v275 alpha, no dependency
on the v283 answer print other than optional comparison checks.
"""
# Import our local board generator before the legacy shared production
# modules extend sys.path with their own gallery.py files.
import gallery as local_gallery
from flight import *
from dailies import light,old_new,before

FINAL=SRC/'v285'
LOCKED={
    **PASSAGE,
    # Full height dress field. Keep the paper edge below the frame.
    74:('v284/dip74',.97,-.024,.016),
    83:('v284/drift83b',.948,0.,-.005)
}
def final_rows():
    s=film.studio(HD)
    with Reel() as lib:
        for r,a in stream():
            t=r['t']
            if t in LOCKED:
                r,a=layout(s,lib,r,LOCKED[t])
                if t==83:
                    # Carry the arc into the foreshortened skirt's new silhouette.
                    # Play the tail on twos here, retaining the camera on ones.
                    r['tail_frame']=84
                    size,x,y=r['registration']
                    mag,x0,y0,ang=r['camera']
                    celrow=dict(r,camera=[mag*size,x0+mag*x,y0+mag*y,ang])
                    a=over(dragon(HD,dict(r,t=r['tail_frame'])),actor(s,lib,celrow))
            yield r,a

def comparison(out):
    a=timing(OUTROOT)
    b=timing(out)
    different=[j['t'] for i,j in zip(a,b,strict=True) if i['sha256_rgba']!=j['sha256_rgba']]
    if different!=sorted(LOCKED):raise ValueError(different)
    for i,j in zip(a,b,strict=True):
        for k in ('t','camera','space','split','shutter','shot','id'):
            if i[k]!=j[k]:raise ValueError((k,j['t']))
    print('Changed exposures:',different,'All cameras, cuts and reference timings kept.',flush=True)

def render_gallery(out):
    local_gallery.PAGES['crown']=(61,69,71,72,73,74,75,76,77,78,79,80,81,82,83,84)
    local_gallery.export(out)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('tasks',nargs='+',choices=['hd','negative','edit','verify','check-source',
                                               'compare','sync','light','repair','gallery'])
    p.add_argument('--dest',type=Path,default=FINAL)
    p.add_argument('--cache',type=Path)
    args=p.parse_args()
    if args.cache:
        import negative
        negative.BASE=args.cache.resolve()
    out=args.dest
    for task in args.tasks:
        if task=='hd':recover()
        elif task=='negative':original(out,final_rows)
        elif task=='edit':projected(out,bent)
        elif task=='verify':check_film(out,bent)
        elif task=='check-source':check_source(out,final_rows)
        else:dict(compare=comparison,sync=old_new,light=light,repair=before,gallery=render_gallery)[task](out)
if __name__=='__main__':main()
