"""What she sees before we see it. Pivot at the pupil, not the face."""
from math import radians
from climax import tracking

# Center and angle of the vertical slit from the high-res exposure.
LOOK=[(651.2,256.3,23.7)]*3+[(644.8,223.5,10.3),(638.,206.6,3.93),
    (628.5,194.7,-9.1),(615.8,180.2,-13.9),(606.3,172.4,-18.1),
    (598.5,166.9,-20.5),(588.6,161.7,-26.7),(588.66,161.7,-26.8),
    (588.68,161.5,-27.33)]

def echo(s,frame,cel,sky,cam,f,n,rev):
    x,y,theta=LOOK[min(len(LOOK)-1,n//2)]
    return s.draw('cornea.frag','before',dict(image=frame,face=cel,sky=sky),
        dict(f=f,rev=rev,iris=tracking(cam,(x,y)),mag=cam['scale'],turn=cam['roll'],
             tilt=radians(theta)),'f2')

def closer(cam,attrs,f,n,rev):
    from cinema import smooth as S
    x,y,_=LOOK[min(len(LOOK)-1,n//2)]
    pre=tracking(cam,(x,y))
    v=S(30.,43.,f)
    blend=S(31.,40.,f)*S(54.,46.,f)
    retreat=S(47.,32.,f)
    sign=0.
    if rev==127:
        sign=1.
        weight=.46*retreat
        shift=.118*(1.-v)
    elif rev==128:
        sign=-1.
        weight=.73*S(30.,47.,f)
        shift=.074*weight
    elif rev==130:
        sign=-.463
        weight=.133+.868*S(36.,51.,f)
        shift=.064*weight
    elif rev==131:
        sign=.691
        weight=1.32*S(45.,30.,f)
        shift=.102*weight+.019
    elif rev>=132:
        sign=.46
        weight=.51+.196*S(30.,39.,f)-.613*S(40.,54.,f)
        shift=.104*weight
    else:
        sign=.65
        weight=.82*S(48.,31.,f)+.076*blend
        shift=.157*S(46.,31.,f)
    center=cam['center']
    cam['scale']*=1.+weight
    cam['roll']+=sign*.112*weight
    post=tracking(cam,(x,y))
    cam['center']=(center[0]+pre[0]-post[0]-.072*weight,center[1]+pre[1]-post[1]-shift)
    if rev>=130:
        soften=S(30.,34.,f)*S(39.,34.,f)
        micro=-.026*S(30.,33.,f)*S(34.,33.,f)+.042*soften
        cam['center']=(cam['center'][0]+.006*soften,cam['center'][1]+micro)
    # The pole moves less than the lashes in a dolly with a distant backing.
    attr=attrs['shift']
    attrs['shift']=(attr[0]+.015*weight,attr[1]+.018*weight)
    attrs['turn']+=.038*sign*weight
    attrs['zoom']*=1.+.147*weight
