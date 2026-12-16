"""Photographed comparison of the rise to eye level. The C clock never changes.
The afterimage covers the same two exposures, even in the most fluid test.
"""
from edition import *

SAMPLES={47:3,49:10,50:12,52:16,53:18,55:23,56:26,58:34}
DETAIL={47:((416,419,.200,37),(395.,.057,650.,.735),(833.,1050.,1.85,6.7)),
 49:((407,390,.171,38),(355.,.03,559.,.47),(865.,1096.,1.79,7.3)),
 50:((407,384,.156,39),(344.,.02,545.,.425),(854.,1090.,1.75,7.6)),
 52:((409,368,.128,42),(321.,-.006,510.,.33),(815.,1058.,1.53,8.1)),
 53:((410,359,.116,44),(310.,-.022,494.,.30),(798.,1030.,1.47,8.2)),
 55:((410,343,.087,46),(289.,-.033,465.,.236),(775.,1010.,1.38,8.4)),
 56:((396,327,.022,40),(265.,-.08,414.,.100),(773.,991.,1.26,7.8)),
 58:((350,274,-.277,24),(163.,-.33,239.,-.272),(604.,825.,.97,4.6))}
PARTS=[47,50,53,56,58]
def drawing_row(row,choices):
    t=row['t']
    if t not in choices:return row
    return dict(row,shot='whisper',id=SAMPLES[t],drawing=None,eyes=None,surface=DETAIL[t])

def luminous(s,lib,r):
    # The direct test uses a soft mix of original HD development and raw RGB.
    art=actor(s,lib,r,.88)
    return shine(s,art,r)

def anvil():
    dst=SRC/'v281'/'cadence'
    bank={'whisper':list(SAMPLES.values())}
    develop(bank)
    s=film.studio(HD)
    d=film.studio((1280,720))
    with ExitStack() as stack:
        lib=stack.enter_context(Reel(bank))
        normal=stack.enter_context(writer(dst/'flow.mp4',d.size))
        both=stack.enter_context(writer(dst/'pair.mp4',(1920,540)))
        study=stack.enter_context(writer(dst/'triple.mp4',(2304,432),12,11))
        for r,art in versions(24,75):
            t=r['t']
            rr=drawing_row(r,SAMPLES)
            z=bent(d,r,cv.resize(art,d.size,interpolation=cv.INTER_AREA))
            u=z
            if t in SAMPLES:
                alt=luminous(s,lib,rr)
                u=bent(d,rr,cv.resize(alt,d.size,interpolation=cv.INTER_AREA))
            m=u if t in PARTS else z
            normal(u)
            both(strip([z,u],['HOLD   F%03d'%t,'FLUID   F%03d'%t],1920))
            study(strip([z,m,u],['HOLD   F%03d'%t,'BEATS   F%03d'%t,'FLUID   F%03d'%t],2304))
if __name__=='__main__':anvil()
