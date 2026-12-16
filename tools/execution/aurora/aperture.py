"""Directional exposure test. Color and matte integrate together.
Two additional cel drawings on the optical axis, only in the B test."""
from vigor import *

# Frame, center, rotation and pull, then leading and trailing locks/arm.
AP={
    57:(468,227,.020,-.020,3,0,15,-28),58:(468,227,.009,-.016,0,0,4,-5),
    59:(457,221,.025,-.046,-1,-5,8,-21),60:(459,220,.012,-.01,0,0,3,-6),
    61:(481,212,.018,-.027,0,-3,6,-8),
    68:(505,219,.007,.005,-3,-3,3,7),69:(506,220,.007,0,-5,-8,1,4),
    71:(520,222,.01,.007,-7,-14,-2,0),
    73:(519,243,.065,0,-6,-21,-2,1),74:(525,246,.022,0,-4,-7,0,1),
    75:(530,254,.113,0,-12,-12,6,-9),76:(536,262,.044,0,-1,-5,0,-2),
    77:(559,258,.093,0,-16,1,9,4),78:(558,263,.129,.009,-7,1,9,4),
    79:(552,262,.119,0,-5,6,0,4),80:(545,232,.135,0,2,7,-4,1),
    81:(522,205,.069,-.011,-5,8,4,7),82:(512,209,.021,0,0,1,3,1),
    84:(511,203,.072,-.027,-3,5,15,3),85:(510,204,.055,-.033,-6,1,17,3),
    86:(502,207,.046,-.039,0,-2,16,2),87:(491,208,.038,-.019,3,-3,17,-3),
    88:(483,200,.019,-.01,1,-2,6,-5),89:(479,188,.009,0,1,1,1,-3),
    98:(483,172,0,0,-2,-1,13,-1),100:(482,163,0,0,-3,1,22,-2),
    101:(481,172,0,0,-2,4,29,-2),102:(480,170,0,0,1,8,21,-3),
    103:(474,168,0,0,0,12,30,-3),104:(465,166,0,0,-7,13,23,-4),
    105:(464,157,0,0,-11,19,27,-5),106:(462,155,0,0,-22,18,21,-4),
    107:(461,156,0,0,-26,9,13,-3),108:(462,159,0,0,-23,0,8,-2),
    109:(461,162,0,0,-20,-7,3,-2),110:(461,167,0,-.009,-21,-9,2,-1),
    111:(462,178,0,-.054,-13,-8,1,0),112:(465,181,0,-.047,-8,-4,0,0),
    113:(465,183,0,-.039,-5,-3,0,0),114:(465,184,0,-.026,-1,-1,0,0),
    115:(465,185,0,-.015,-1,-1,0,0),116:(465,202,0,-.013,0,0,0,0),
}
def shutter(s,a,t,level=1.):
    if t not in AP or level==0.:return a
    xy=AP[t]
    params=dict(time=float(t),strength=float(level),spin=xy[:4],wind=xy[4:])
    s.draw(str(HERE/'shutter.frag'),'sweep',dict(paint=s.update('pencil',a)),params)
    return s.pixels('sweep',4).copy()

def shadow(s,r,a,level=.92):
    t=r['t']
    return halation(s,r,shutter(s,a,t,level),5)

def add_crown(row):
    t=row['t']
    return dict(row,drawing='v279/'+('pole' if t==78 else 'south')) if t in (78,80) else row

def higher(first,last,version=5):
    s=film.studio(HD)
    with Reel() as lib:
        for r,a in burst(first,last):
            if version>5 and r['t'] in (78,80):
                r=add_crown(r)
                a=hand(s,lib,r)
            yield r,a

def trial():
    dst=SRC/'v279'/'arc'
    s=film.studio((1024,576))
    with ExitStack() as stack:
        pair=stack.enter_context(writer(dst/'crown.mp4',(1920,540)))
        check=stack.enter_context(writer(dst/'lapse.mp4',(1920,540),12))
        solo=stack.enter_context(writer(dst/'shutter.mp4',s.size))
        lib=stack.enter_context(Reel())
        for r,a in burst(45,128):
            t=r['t']
            raw=cv.resize(a,s.size,interpolation=cv.INTER_AREA)
            frame=halation(s,r,raw,5)
            rr=add_crown(r)
            if rr is not r:raw=hand(s,lib,rr)
            other=shadow(s,rr,raw)
            solo(other)
            side=strip([frame,other],['LOCK   F%03d'%t,'OPEN   F%03d'%t],1920)
            pair(side)
            check(side)
if __name__=='__main__':trial()
