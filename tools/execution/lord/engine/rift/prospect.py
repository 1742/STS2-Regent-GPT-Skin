"""View the celestial motion with the actor, her close-up and the lens changes removed."""
from helve import *
import csv
def witness(r,f,locked=False):
    timer=times(r.beat)
    t=timer.get(f,f if f>=206 else min(169,f-2))
    op={}
    if 174<=t<=182:_,op=r.subject(t)
    if locked:
        cfg=r.relight(t)
        if 174<=t<=182:
            cfg.update(reachR=op['front'],slope=op['gradient'],centerY=op['offset'])
        if 205<=t<229:
            h0=r.relight(205)
            h1=r.relight(229)
            # This view continues through the unseen part of the cutaway. Translation only.
            u=S(205.,229.,t)
            for k in ('horizon','pole','trailGain','nightStrength','sheetTilt','sheetDepth','phaseTilt'):
                a,b=np.asarray(h0[k]),np.asarray(h1[k])
                val=a+(b-a)*u
                cfg[k]=tuple(val) if val.ndim else float(val)
            cfg.update(centerY=.381+.141*u)
    else:cfg=r.passage(t,op)
    return t,cfg
def measure(r,first=173,stop=281,locked=False):
    rows=[]
    for f in range(first,stop):
        t,cfg=witness(r,f,locked)
        cfg['debug']=6
        d=r.ocean.config(t,**cfg)
        r.ocean.paint(t,**cfg)
        pair=r.s.pixels('canopy').astype(np.float64)[:,:,:2]/255.
        a,b=pair.mean((0,1))
        sky,inner=pair[:round(d['horizon']*len(pair))].sum((0,1))/(pair.shape[0]*pair.shape[1])
        bad=(pair[:,:,1]-pair[:,:,0]).max()
        rows.append(dict(f=f,t=t,a=d['aRadius'],b=d['bRadius'],A=a,B=b,dark=a-b,fill=b/max(a,1e-6),visibleA=sky,visibleB=inner,excess=bad))
    return rows
def show(rows,step=4):
    print('F    radial A  B  projected A  B  dark  filled%   sky only A   B  excess')
    for row in rows:
        if row['f']%step==0:
            print(row['f'],' '.join('%6.4f'%row[k] for k in list(row)[2:]))
def register(name,rows):
    with open(name,'w',encoding='utf-8',newline='') as stream:
        out=csv.DictWriter(stream,list(rows[0]))
        out.writeheader()
        for row in rows:
            out.writerow({k:round(v,8) for k,v in row.items()})
if __name__=='__main__':
    r=Helve(size(512),0.,3,'horizon')
    try:
        rows=measure(r)
        register(SCRATCH/'aperture1.csv',rows)
        show(rows)
    finally:r.close()
