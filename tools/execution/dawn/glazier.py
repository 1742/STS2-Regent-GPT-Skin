"""In a common camera two forms spin from opposite sides, then lock onto the same axis."""
from cinema import smooth as S,lin
from math import sin,cos

def truck(k,edition):
    r=S(-1.,10.,k)
    off=S(9.,18.,k)
    bob=S(6.,7.,k)*S(9.,7.,k)+.97*S(10.,11.,k)*S(14.,11.,k)
    center=(.177-.209*r+.131*off,.571+.093*r+.026*off+.017*bob)
    reach=4.45-1.904*r-.384*off
    bank=-.121-.09*r-.109*off-.008*bob
    yaw=.421-.285*r-.226*off
    hinge=.51-.342*r-.385*off
    if edition>=52:
        # The instant of contact with the second facet is the end of the
        # forward track. Regain the entire silhouette before looking back.
        recoil=S(9.,14.6,k)
        lift=S(13.5,18.,k)
        hx,hy=center
        center=(hx+.038*recoil,hy-.027*recoil+.072*lift)
        reach-=.369*recoil
        yaw+=.048*recoil
        bank-=.14*lift
    return center,reach,bank,yaw,hinge

def drift(k,yaw,pitch,bank,edition):
    if edition<50:return {}
    def one(mid,lift,roll,change,off,tilt,depart):
        r=(mid-227.)*.001
        depth=1.+r*sin(yaw)
        x=r*cos(yaw)/depth
        screen=(x*cos(bank),x*sin(bank))
        z=depth-off*depart
        xy=(screen[0]+change*depart,screen[1]+lift*depart)
        axis=bank+depart*tilt
        turn=pitch+depart*roll
        sweep=yaw+depart*(.732 if mid<700 else -.437)
        return ((xy[0]*z,xy[1]*z,z,axis),(sweep,turn,depart,depart**.673))
    upper=S(7.,.6,k)
    lower=S(11.,3.1,k)
    a,b=one(608,-.197,2.17,.062,.479,-.217,upper)
    c,d=one(845,.271,-1.947,.032,.594,.62,lower)
    if edition>=51:
        a,b=one(608,-.132,2.119,-.041,.726,.47,S(7.,-.95,k))
        c,d=one(845,.179,-2.183,-.167,.68,-.366,S(11.,2.1,k))
        if edition>=52:
            c,d=one(845,.222,-2.1,-.116,.749,-.217,S(11.,3.9,k)**.81)
            return dict(carat=3.,scatter=a,incidence=b,lead=c,angleOf=d)
        return dict(carat=2.,scatter=a,incidence=b,lead=c,angleOf=d)
    return dict(carat=1.,scatter=a,incidence=b,lead=c,angleOf=d)
