"""The six-cell move from the bright iris to the lifted shoulder."""
from math import cos, sin
from cinema import smooth as S,lin
from plateset import coverage,matte
from climax import tracking
from light import light

# A second dolly between the close lens on the eye and the true low angle.
STOP=[0,2,4,6,9,15]
PUPIL=[(465,263),(466,240),(469,221),(472,202),(472,190),(473,190)]
def lens(xy,target,roll,scale):
    x0,y0=xy
    for _ in range(10):
        u,v=tracking(dict(roll=roll,center=(0.,0.),scale=scale),xy)
        a=dict(center=(target[0]-u,target[1]-v),roll=roll,scale=scale)
        z=coverage(a)
        if z<=scale:break
        scale=z+.001
    return a

def shoot(s,sky,rush,prop,t,j,n,plain,edition,bg):
    k=j+2
    eye=PUPIL[k]
    mark=(.50+.011*S(0,6,k),.508-.145*S(0.,6.,k))
    cam=lens(eye,mark,-.091-.015*S(1.,6.,k),[1.67,1.515,1.39,1.256,1.16,1.08][k])
    if edition>=28:
        mark=(.50+.005*S(0,5,k),.51-.132*S(.38,6.,k))
        cam=lens(eye,mark,-.103+.071*S(1.,5.,k),[1.895,1.65,1.43,1.268,1.18,1.09][k])
    actor=matte(s,rush.seek('crossing',n),**cam)
    hot=S(5,-1,k)
    lit=light(s,bg,actor,raw=plain,film=1.,age=t,focus=mark,clarity=1.,
              key=(.159+.045*k,.44-.021*k),skylight=.049,shade=.091,
              direct=.145,glimmer=.564*hot,eyeSize=.132*cam['scale'],
              kick=.195*hot,eyetilt=-.175)
    if plain:return sky.finish(lit,t,amount=0.,vignette=0.,fringe=0.)
    x,y,d,a=[(.498,.509,16.2,-.152),(.452,.449,11.4,-.213),
             (.373,.37,8.6,-.264),(.308,.296,6.14,-.36),
             (.264,.249,4.39,-.438),(.238,.214,3.42,-.518)][k]
    if edition>=28:
        x,y,d,a=[(.5,.511,19.1,-.133),(.453,.426,13.42,-.175),
                 (.373,.289,9.,-.207),(.321,.187,6.01,-.236),
                 (.27,.112,4.34,-.263),(.214,.074,3.38,-.295)][k]
    close=prop.pass_through(lit,t=14.+k,anchor=(x,y),reach=d,bank=a,hinge=-.138-.052*k,
              yaw=.012,portrait=.726,handMix=1.,sweep=227.+39.*k,temper=.073*hot,
              gleam=0.,facetAngle=2.)
    return sky.finish(close,t,amount=.152,vignette=.302)
