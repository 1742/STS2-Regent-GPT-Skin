"""Local HD negatives. Select committed exposures once, then reuse across passes.
Original cels larger than the FL2VA frame stay unsharpened. Cache is disposable.
"""
from exposure import *
import hashlib
sys.path.insert(0,str(HERE.parent/'eclipse'))
import plates
from collections import defaultdict
BASE=TEMP/'negative'

def collect(items):
    grouped=defaultdict(set)
    for item in items:
        if not item.get('drawing'):grouped[item['shot']].add(item['id'])
    return {key:sorted(ids) for key,ids in grouped.items()}

def addresses(bank):
    return {name:BASE/(name+'-'+hashlib.sha256(bytes(ids)).hexdigest()[:16]+'.mkv') for name,ids in bank.items()}

def develop(bank):
    network=None
    BASE.mkdir(exist_ok=True,parents=True)
    for n,p in addresses(bank).items():
        if p.exists():
            with Frames(p) as v:
                if v.length!=len(bank[n]):raise ValueError(p)
            continue
        if network is None:network=plates.model(plates.DEFAULT_MODEL)
        temp=p.with_suffix('.part.mkv')
        print(n,len(bank[n]),flush=True)
        plates.refine(film.footage(n),temp,network,frames=bank[n],height=1080)
        with Frames(temp) as source:assert len(bank[n])==source.length
        temp.rename(p)

class Reel(Library):
    def __init__(self,bank=None):
        super().__init__()
        self.selection=bank
        self.copies=addresses(bank) if bank else {}
    def sample(self,s,name,n,sharp):
        lo=self.frame(name,n)
        if not sharp:return film.read_take(s,lo)
        path=self.copies[name]
        hi=self.frame(path,self.selection[name].index(n))
        return film.read_take(s,lo,sharp,hi)

@lru_cache(3)
def cel(version,key):
    return read(SRC/version/'keys'/(key+'.png'))[:,:,:3]

def actor(s,lib,row,strength=0.,unrepaired=False):
    name,n=row['shot'],row['id']
    mag,x,y,deg=row['camera']
    replacement=None if unrepaired else row.get('drawing')
    if replacement:
        v,k=replacement.split('/')
        tex=film.read_take(s,cel(v,k))
    else:
        if unrepaired and name not in lib.copies:strength=0.
        tex=lib.sample(s,name,n,strength)
    film.matte(s,tex,center=(.5+x,.5+y),scale=mag,roll=math.radians(deg))
    return s.pixels('actor',4).copy()

if __name__=='__main__':
    data=json.loads(Path(sys.argv[1]).read_text('utf8'))
    develop(collect(data))
