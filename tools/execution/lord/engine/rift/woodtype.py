"""Exposures for the poster press, with color separation and a travelling key light."""
from atelier import *
from denouement import TURN,retouch,follow

def turncam(j):
    ease=S(0.,17.,j)
    lean=1.-S(3.,35.,j)
    return dict(center=(.5+.022*lean*ease,.5+.009*lean*ease),
                scale=1.009+.026*lean+.036*lean*ease,roll=-.018*lean*ease)
def paint(s,act,cam,k,t=0.,watch=1.,hand=(563,416),eye=(790,219),target='portrait',grade=1.):
    return s.draw(shader('pigment.frag'),target,dict(figure=act),
        dict(eye=tracking(cam,eye),crest=tracking(cam,hand),phase=t*math.tau,watch=watch,
            enamel=1.,intensity=grade,burnish=float(t>=0.)))
def plate():
    s=studio(size(1920))
    with Library() as r:
        cam=turncam(35)
        actor=matte(s,r.sample(s,'halcyon',0,.88),**cam)
        paint(s,actor,cam,0)
        still(SCRATCH/'solace.png',s.pixels('portrait',4))
if __name__=='__main__':plate()
