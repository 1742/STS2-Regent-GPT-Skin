"""Lord. Fifth round conform. Stop at the first incision. No execution continuation."""
from irises import *

# The line follows the perspective of the distant plate. The camera steadies
# and leaves a parallel dark line under the raised arm for the next scene.
BANK=[(97,.481,.308),(100,.469,.314),(104,.482,.327),(108,.503,.345),
      (110,.501,.348),(112,.514,.284),(115,.529,.209),(119,.54,.211),(128,.553,.236)]
def release(t):
    left,right=sample(BANK,t)
    distance=lin(t,[(97,.032),(98,.109),(100,.233),(102,.397),(104,.670),
                    (106,.849),(108,.951),(110,1.026),(122,1.17)])
    return (left,right,distance if t>=97 else 0.)
def printrow(r):
    t=r['t']
    falloff=S(84,97,t)*(.98-.49*S(103,118,t))
    return dict(r,dusk=falloff,split=release(t))
def stream(first=0,last=128):
    for r,a in second(first,last,2):yield printrow(r),a
def inspect_sky():
    path=TEMP/'look'/'bank.mp4'
    path.parent.mkdir(exist_ok=True,parents=True)
    s=film.studio((1280,720))
    with writer(path,(1920,540),24,11) as put:
        for r,a in second(80,128):
            t=r['t']
            img=cv.resize(a,s.size,interpolation=cv.INTER_AREA)
            one=bent(s,r,img)
            two=bent(s,printrow(r),img)
            put(strip([one,two],['BEFORE   F%03d'%t,'CONTRAST   F%03d'%t],1920))

def recover():
    # HD H3 layer caches are local and disposable. This step uses the original
    # RGB takes and never invokes a fresh diffusion job.
    develop(news(sheet_hd()))
    develop({'whisper':list(SAMPLES.values())})

def check_source(out,exposures=stream):
    """Expose all cels from the original drawings and compare with both negatives."""
    base=sheet_hd()
    earlier=json.loads(CLEAR.with_suffix('.json').read_text('utf8'))
    s=film.studio(HD)
    with Reel(news(base)) as lib:
        for row,k,im in zip(base,earlier['sha256_rgba'],read_rgba(CLEAR),strict=True):
            if checksum(im)!=k or checksum(hand(s,lib,row))!=k:
                raise ValueError(('v275',row['t']))
    print('v275: drawings, matte, clothing and crystal reproduced on all exposures',flush=True)
    rows=timing(out)
    if len(rows)!=129:raise ValueError('Unexpected program length')
    for (row,im),saved in zip(exposures(),rows,strict=True):
        t=row['t']
        if checksum(im)!=saved['sha256_rgba']:raise ValueError((out,t))
        for key,value in json.loads(json.dumps(row)).items():
            if saved[key]!=value:raise ValueError((t,key))
        if 45<=t<=110 and not np.allclose(sample(C['camera'],t),row['camera']):
            raise ValueError(('C camera',t))
        if 116<=t<=128 and B['shots'][t-20]!=[row['shot'],row['id']]:
            raise ValueError(('B upper body',t))
    print(out,'alpha from source, timing, C camera and B exposures verified',flush=True)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('tasks',nargs='+',choices=['hd','test','negative','edit','verify','check-source'])
    parser.add_argument('--dest',type=Path,default=OUTROOT)
    parser.add_argument('--cache',type=Path,help='Separate HD development directory for a clean rebuild')
    args=parser.parse_args()
    if args.cache:
        import negative
        negative.BASE=args.cache.resolve()
    out=args.dest
    for task in args.tasks:
        if task=='hd':recover()
        elif task=='test':inspect_sky()
        elif task=='negative':original(out,stream)
        elif task=='edit':projected(out,bent)
        elif task=='verify':check_film(out,bent)
        elif task=='check-source':check_source(out)
if __name__=='__main__':main()
