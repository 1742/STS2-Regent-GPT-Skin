"""A capillary bridge, the recoil and the small reflection of morning moving towards the hand."""
from cinema import smooth as S, lin
from math import sin, cos, pi

def splinter(cue,center,version):
    x,y=center
    u=max(0.,(cue-20.)/14.)
    lift=1.-(1.-min(1.,u))**1.37
    if version==84:
        return x-.015*lift,y-.146*lift+.031*u*u
    if version==86:
        # Curve under the reflection, like another small star tracing the ring.
        phase=pi*(1.-cos(pi*u))*.5
        return x-.479*(1.-cos(phase))*.5,y+.14*sin(phase)-.105*u*u*u
    if version>=87:
        # At the edit her hand is coming up from below. Let the bead finish turning on the next exposure.
        if version>=90:
            # Follow the outside of the ring. The takeoff and rebound are in the first 3 frames.
            progress=u*u*(2.-u)
            motion=u*1.63+u*u*(1.-1.63)
            if version==90:
                return (x-.483*S(.0,1.10,u),
                        y-.061*sin(4.*pi*u)*S(.4,.0,u)+.164*sin(pi*u*.929))
            if version==92:
                return (x-.419*S(.0,1.17,u),y-.41*lift+.085*u*u)
            return (x-.508*S(.06,1.14,u),y-.049*sin(pi*u*3.57)*S(.436,.0,u)+
                    .16*sin(pi*progress*.94)-.021*motion)
        if version==87:
            return (x-.478*S(.03,1.12,u),y-.176*lift+.204*u*u-.034*u)
        if version==88:
            return (x-.482*S(.0,1.13,u),y-.09*lift+.217*sin(pi*.824*u)+.032*u)
        return (x-.436*S(.04,1.23,u),y-.224*lift-.085*u*u)
    return x-.448*S(.06,1.1,u),y-.223*lift-.12*u**3

def lift(s,lit,boots,toe,origin,f,edition):
    center=splinter(f,origin,edition)
    prev=splinter(f-1.33,origin,edition)
    return s.draw('well.frag','beadFront',dict(layer=lit,shoe=boots,dawn='v001/art/aurora.png'),
        dict(toe=toe,origin=origin,f=float(f),edition=edition,gem=center,trail=prev),'f2')

def after(f,edition):
    keys=[(-1,.126,.711),(0,.106,.723),(1,.091,.724),(2,.083,.708),
          (3,.078,.674),(4,.078,.626),(5,.085,.567),(6,.098,.513),(7,.119,.481)]
    if edition==88:
        keys=[(-1,.126,.772),(0,.102,.737),(1,.083,.707),(2,.071,.678),
              (3,.066,.646),(4,.067,.612),(5,.077,.571),(6,.095,.528),(7,.119,.481)]
    elif edition in (89,92):
        keys=[(-1,.199,.408),(0,.166,.402),(1,.138,.405),(2,.109,.419),
              (3,.088,.451),(4,.08,.491),(5,.079,.512),(6,.096,.517),(7,.119,.481)]
    elif edition==90:
        keys=[(-1,.117,.753),(0,.095,.727),(1,.075,.694),(2,.063,.656),
              (3,.06,.618),(4,.064,.585),(5,.073,.557),(6,.092,.522),(7,.119,.481)]
    elif edition>=91:
        keys=[(-1,.103,.727),(0,.082,.681),(1,.065,.648),(2,.057,.622),
              (3,.055,.601),(4,.058,.58),(5,.069,.552),(6,.09,.519),(7,.119,.481)]
    return tuple(lin(f,[(k[0],k[j]) for k in keys]) for j in (1,2))
