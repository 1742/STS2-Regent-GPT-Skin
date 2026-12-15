"""Play the selected source drawings, apply the rehearsal camera and the two cuts.
Reuses the round III matte and night backing. No changes to previous negatives.
"""
from pathlib import Path
import argparse,json,sys
from blocking import TAKES,sample
from slip import eyelight
import assemble as studio
from assemble import SRC,ROOT,film,Library,Frames,cv,np,writer,still,board,frames,lin,S
from timeline import EDITS
HERE=Path(__file__).resolve().parent
TEMP=ROOT/'.godot/lord/unsheathe'
prior=film.shotfile
def shotfile(n):
    path=HERE/'shots'/(n+'.json')
    return path if path.is_file() else prior(n)
film.shotfile=shotfile
studio.TAKES.update(TAKES)
def look(s,lib,ed,f,frame,refine,actor_only):
    if ed.get('horizon'):
        start,y0,y1,rev,*timing=ed['cut']
        y0,y1=sample(ed['horizon'],f)
        ed=dict(ed,cut=[start,y0,y1,rev,*timing])
    im=studio.render(s,lib,ed,f,frame,refine,actor_only)
    if not actor_only and ed.get('inside') and f>=ed.get('reverse_at',0):
        im=eyelight(im,f-ed.get('reverse_at',0),ed['inside'])
    return im
def edit(k,width=1024,draft=False,actor_only=False,collection=Library,refine=0.):
    version,name=k.split('/')
    if not version.startswith('v') or int(version[1:])<246:raise ValueError(k)
    data=EDITS[k].copy()
    data['shots']=frames(data.pop('seq'))
    path=(TEMP if draft else SRC)/version/'edit'/(name+('-acting' if actor_only else '')+'.mp4')
    size=film.size(width)
    s=film.studio(size)
    panel=[]
    with collection() as lib,writer(path,size,crf=13) as put:
        for f,p in enumerate(data['shots']):
            im=look(s,lib,data,f,p,refine,actor_only)
            put(im)
            if f in data['select']:panel.append((f,im))
    path.with_suffix('.json').write_text(json.dumps(dict(width=width,fps=24,sharp=refine,actor_only=actor_only,**data),ensure_ascii=False,indent=1),'utf8')
    board(path.with_suffix('.jpg'),panel,400,4)
    print(path,len(data['shots']),'frames, centre',data['peak'],flush=True)
def main():
    p=argparse.ArgumentParser()
    p.add_argument('edits',nargs='+')
    p.add_argument('--draft',action='store_true')
    p.add_argument('--acting',action='store_true')
    p.add_argument('--width',default=1024,type=int)
    p.add_argument('--hd',action='store_true')
    a=p.parse_args()
    collection=Library
    mix=0.
    if a.hd:
        import printproof as hd
        hd.CACHE=TEMP/'proof'
        hd.prepare([EDITS[k] for k in a.edits])
        collection=hd.Select
        a.width=1280
        mix=.48
    for k in a.edits:
        edit(k,a.width,a.draft,a.acting,collection,mix)
if __name__=='__main__':main()
