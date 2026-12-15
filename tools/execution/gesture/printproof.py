"""Small 720p screening print. Only process frames the editor actually used.
All optional 720p caches live under .godot and can be regenerated.
"""
import sys, argparse, json, hashlib
from assemble import film, HERE, ROOT, SRC, Library, frames, print_edit
from reels import REELS
sys.path.insert(0,str(HERE.parent/'eclipse'))
import plates

CACHE = ROOT/'.godot/lord/gesture/proof'
class Select(Library):
    subset=True
    def sample(self,s,name,n,refine):
        path,ids=selection[name]
        return film.read_take(s,self.frame(name,n),refine,self.frame(path,ids.index(n),'rgb'))
selection={}
def prepare(edits):
    requests={}
    for ed in edits:
        for name,f in frames(ed['seq']):requests.setdefault(name,set()).add(f)
    CACHE.mkdir(exist_ok=True,parents=True)
    model=None
    for name,indices in requests.items():
        ids=sorted(indices)
        sig=hashlib.sha256(bytes(ids)).hexdigest()[:12]
        dest=CACHE/(name+'-'+sig+'.mkv')
        selection[name]=dest,ids
        if dest.exists():
            with film.Frames(dest) as clip:
                assert clip.length==len(ids)
            continue
        if model is None:model=plates.model(plates.DEFAULT_MODEL)
        partial=dest.with_suffix('.part.mkv')
        plates.refine(film.footage(name),partial,model,frames=ids,height=720)
        partial.rename(dest)
def run():
    p=argparse.ArgumentParser()
    p.add_argument('names',nargs='+')
    args=p.parse_args()
    edits=[REELS[k] for k in args.names]
    prepare(edits)
    for key,ed in zip(args.names,edits):
        v,name=key.split('/')
        if int(v.lstrip('v'))<245:raise ValueError('Choose a fresh screening version')
        print_edit(ed,SRC/v/'edit'/(name+'.mp4'),1280,.48,collection=Select)
if __name__=='__main__':run()
