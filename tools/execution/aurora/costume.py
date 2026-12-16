"""The new back skirt is a separate animation under the original B gesture.
Run this file first to prepare the smaller HD hem cache. It does not require a
second pass on any earlier H3 scene.
"""
from plume import *

HEM=[3,5,6,8,9,11,12,14,15,17,18,20,21]
def dress():
    rows=sheet()
    for r in rows:
        t=r['t']
        if 112<=t<=115:r['drawing']='v271/fold'+str(t-t%2)
        if t>=116:r['hem']=HEM[t-116]
    return rows

def news(rows):
    selected=selection(rows)
    selected['pleat']=HEM
    return selected

def hem(s,lib,r,fg,sharp):
    t=r['t']
    i=r['hem']
    camera=r['camera']
    # Original belt has a stable center at (509,247). Register the cloth there.
    sy=lin(i,[(3,5),(5,3),(8,0),(14,0),(21,0)])
    cam=[camera[0],camera[1],camera[2]-sy*camera[0]/576,camera[3]]
    liner=dict(r,shot='pleat',id=i,camera=cam,drawing='v271/train' if t==128 else None)
    pleat=actor(s,lib,liner,sharp)
    main=affine(r,s.size)
    # Isolate B fingertip separately, even when the inward-moving fabric touches it.
    q=[(-15,267),(212,266),(251,274),(287,308),(367,306),(395,276),(438,265),
       (454,232),(558,232),(591,263),(647,277),(649,640),(-10,640)]
    up=matte(q,s.size,main,.55)
    q[:6]=[(-15,301),(237,300),(279,289),(301,301),(322,302),(354,294),
           (389,279),(434,259)]
    xy=affine(liner,s.size)
    if i<=6:q[3:5]=[(301,316),(326,312)]
    if i in (8,9):q[3:5]=[(297,302),(319,309),(326,310)]
    down=matte(q,s.size,xy,.55)
    # Upper matte stays attached to the original pose, the hem tucks behind.
    zero=np.zeros_like(fg)
    band=mix(fg,pleat,up)
    band[:]=over(mix(zero,pleat,down),mix(fg,zero,up))
    # The boundary lies on the dark tunic where both cels are opaque.
    join=matte([(435,203),(568,203),(569,252),(441,252)],s.size,main,1.3)
    return mix(band,mix(fg,pleat,up),join)

def person(s,lib,r,sharp=.88):
    fg=body(s,lib,r,sharp)
    if 'hem' in r:fg=hem(s,lib,r,fg,sharp)
    tail=dragon(s.size,r)
    return over(tail,fg) if tail is not None else fg

if __name__=='__main__':
    table=dress()
    develop(news(table))
