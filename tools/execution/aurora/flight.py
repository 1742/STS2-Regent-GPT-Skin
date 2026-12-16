"""A short photographic test of the over-the-head passage against v283.
All of the reference drawings, entrance / exit cues, lens and projection clock
stay locked. Only formerly held exposures and registration of the crown change.
"""
from project import *
from dailies import tile, SIDE

PASSAGE={
    # Frame: new field, peg registration (size / x / y, before photography).
    72:('v284/dip72',1.,0.,0.),
    74:('v284/dip74',.967,-.024,-.019),
    76:('v284/dip76',.951,-.025,-.01),
    80:('v279/passing80',.88,.002,-.026),
    81:('v284/drift81',.933,.002,-.028),
    83:('v284/drift83',1.,0.,-.004)
}
TRIALS=SRC/'v284/flight'

def layout(s,lib,r,key):
    t=r['t']
    name,sz,x,y=key
    meta=dict(r,drawing=name,registration=[sz,x,y],under=None)
    meta.pop('lineup',None)
    mag,cx,cy,deg=r['camera']
    # The different paper sizes have to be registered to the same lens field.
    celrow=dict(meta,camera=[mag*sz,cx+x*mag,cy+y*mag,deg])
    a=hand(s,lib,celrow)
    return meta,a

def try_arc():
    # Local alternatives are re-exposed from the alpha plate, never from H.264.
    s=film.studio(HD)
    start,end=45,108
    table=timing(OUTROOT)
    display=(1280,720)
    with ExitStack() as stack:
        lib=stack.enter_context(Reel())
        writers={k:stack.enter_context(writer(TRIALS/(k+'.mp4'),display,24,11))
                 for k in ['sail','even']}
        paire=stack.enter_context(writer(TRIALS/'pair.mp4',SIDE,24,11))
        gentle=stack.enter_context(writer(TRIALS/'half.mp4',SIDE,12,11))
        options=stack.enter_context(writer(TRIALS/'three.mp4',(2304,432),12,11))
        for t,art in enumerate(read_rgba(OUTROOT/'master/actor.mkv',start,end),start):
            r=table[t]
            base=bent(s,r,art)
            new=base
            if t in PASSAGE:
                rr,a=layout(s,lib,r,PASSAGE[t])
                new=bent(s,rr,a)
            other=base if t<=76 else new
            if t==81:
                rr,a=layout(s,lib,r,('v279/south',1.04,0.,0.))
                other=bent(s,rr,a)
            writers['sail'](cv.resize(new,display,interpolation=cv.INTER_AREA))
            writers['even'](cv.resize(other,display,interpolation=cv.INTER_AREA))
            pair=np.hstack([tile(base,'v283   /   越顶',t,False,'原节拍'),
                            tile(new,'v284   /   越顶',t,True,'新中割')])
            paire(pair)
            gentle(pair)
            options(strip([base,other,new],['V283   /   LOCK   F%03d'%t,'LATE   /   SOUTH   F%03d'%t,
                                            'FULL   /   SAIL   F%03d'%t],2304))

if __name__=='__main__':try_arc()
