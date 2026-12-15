"""The non-interactive ending. First an over-shoulder countershot. Time 0
is the frame at which the poster would begin looping in the live preview.
"""
from cinema import Studio,WORK,SRC,writer,board,still,cv,np,lin,spline,smooth as S
from plateset import Rushes, matte, coverage
from coda import Colophon
from climax import tracking
from pickup import pick
from light import light
from paperwing import Wings
from math import sin,cos,tau,exp
from pathlib import Path
import argparse

FOLD=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,16,18,19,20,22,26,32,38]
OPEN=list(range(0,16))+[16,18,19,20,22,24,26,28,29,30,32,34,36,38,40,41,43,45,47,49,51,53,55]
RELEASE=8+len(FOLD)
WIDE=RELEASE+len(OPEN)
SHIFT=[
    (0,790,219),(2,784,222),(5,777,225),(7,751,233),(9,741,244),
    (11,714,261),(13,714,261),(14,699,268),(16,699,268),(17,691,273),(18,691,273),
    (20,681,276),(38,681,276)]
OPEN_EYE=[
    (0,681,276),(2,687,270),(5,686,263),(7,689,245),(9,689,242),
    (10,689,242),(12,694,230),(14,694,226),(16,694,226),(18,697,224),
    (20,699,224),(22,699,224),(24,699,224),(26,699,224),(35,699,224),(55,699,224)]

def addressing(i):
    if i<8:return 'halcyon',i,(790,219),1.
    if i<RELEASE:
        n=FOLD[i-8]
        return 'listenwing',n,pick(n,SHIFT),1.-S(5.,7.,n)*S(11.,10.,n)
    n=OPEN[i-RELEASE]
    return 'sanctuary',n,pick(n,OPEN_EYE),1.-S(.45,2.,n)*S(7.,5.,n)

def shield(name,n):
    if name=='listenwing' and 5<=n<=12:
        low=[-9,-7,18,20,24,27,-9,-14][n-5]
        return dict(keyhole=(506.5,434.5),strand=(-54.,low,low-11.,-.037))
    return {}

def track(i,version):
    pan=S(1.,28.,i)
    away=S(33.,64.,i)
    cam=dict(center=(.5-.052*pan+.036*away,.5-.074*pan+.093*away),
           scale=1.009+.269*pan-.141*away,roll=.043*pan-.068*away)
    if version>=2:
        cam=dict(center=(.5-.087*pan+.117*away,.5-.128*pan+.185*away),
               scale=1.009+.436*pan-.224*away,roll=.037*pan-.106*away)
    cam.update(scale=max(cam['scale'],coverage(cam)))
    return cam

def path(i,version):
    # The star reflected in her eyes breaks the surface, checks, then climbs.
    t=max(0.,i-24.)
    life=S(21.,28.,i)
    phase=tau*(t/10.8-.04+.043*sin(.374*t))
    bank=.263-.754*S(29.,41.,i)+.83*S(42.,54.,i)
    yaw=.436-.998*S(23.,36.,i)+1.041*S(37.,47.,i)-1.329*S(48.,61.,i)
    angle=.76+.374*sin(.284*t+.094)-.98*S(36.,57.,i)
    u=S(24.,45.,i)
    x=506.5-143*u-587*S(42.,69.,i)
    y=434.5-249*u-39*S(41.,61.,i)+12*life*sin(phase-.74)
    z=.007+.072*S(21.,31.,i)-.023*S(35.,41.,i)+.124*S(43.,61.,i)
    if version==2:
        x+=38*S(25.,42.,i)-31*S(45.,55.,i)
        y+=27*S(25.,44.,i)
    if version>=3:
        # Hover with the first two wing beats. Pass close to the lens on the third.
        clock=max(0.,i-22.)
        phase=tau*(clock/11.74-.271+.057*sin(.3*clock))
        x=506.5-161*S(23.,45.,i)-92*S(43.,63.,i)-677*S(50.,77.,i)
        y=434.5-219*S(25.,42.,i)-31*S(39.,49.,i)+11.6*life*sin(phase-1.07)
        y+=127*S(51.,69.,i)
        z=.008+.084*S(21.,33.,i)-.013*S(34.,42.,i)+.062*S(42.,57.,i)+.38*S(56.,69.,i)
        yaw=.11-.464*S(25.,37.,i)+.79*S(36.,48.,i)-1.17*S(45.,60.,i)
        angle=.875+.38*sin(.267*clock-.693)-.693*S(34.,49.,i)-.814*S(50.,63.,i)
        bank=.218-.697*S(32.,41.,i)+.761*S(42.,56.,i)-.777*S(55.,68.,i)
        if version==4:
            y-=56*S(39.,58.,i)+131*S(56.,69.,i)
            angle+=.47*S(45.,63.,i)
            z-=.211*S(52.,69.,i)
    return dict(phase=phase,fold=S(22.,31.,i),course=angle,yaw=yaw,bank=bank), (x,y),z,life

class Gift:
    def __init__(self,s,version=1,refine=0.):
        self.s=s
        self.ver=version
        self.wings=Wings(s,768)
        self.press=Colophon(s,1,'daylight',refine,9)
    def close(self):
        self.press.cels.close()
        self.wings.close()
    def frame(self,i,plain=False):
        if i<0:return self.press.frame(i,plain=plain,landscape_only=True)
        s=self.s
        name,n,pupil,watch=addressing(i)
        phase=tau*i/72.
        cam=track(i,self.ver)
        xy=tracking(cam,(563.,416.))
        hole=tracking(cam,(506.5,434.5))
        iris=tracking(cam,pupil)
        fig=matte(s,self.press.cels.seek(name,n),**cam,**shield(name,n))
        if plain:
            light(s,fig,fig,raw=True)
            return s.pixels('lit')
        stage=s.draw('colophon.frag','stage',dict(landscape='v001/art/aurora.png',
            figure=fig,eventide='v001/art/vesper.png'),
            dict(eye=iris,crest=xy,v=1.,sheet=8.,phase=phase,arrival=0.,
                 gleam=.0,waking=1.,visibility=watch,enamel=1.,watch=watch,burnish=.0,
                 pigment=7.,frame=float(36+i)),'f2')
        bones,loc,dim,life=path(i,self.ver)
        bird=self.wings.render(**bones,version=max(2,self.ver))
        position=tracking(cam,loc)
        tex=s.draw('paper.frag','promise',dict(folded=bird,layer=stage,actor=fig),
                 dict(mark=position,height=dim*cam['scale'],age=life,kind=float(max(2,self.ver)),
                      clock=float(i),paper=.0,onset=S(11.,22.,i)*S(38.,26.,i),
                      halo=S(18.,26.,i)*S(58.,49.,i),flare=hole,iris=iris,breath=watch,
                      visible=S(4.,15.,i),lightScale=cam['scale']),'f2')
        return self.press.optics.finish(tex,i,amount=.062,vignette=.067,fringe=.0003)

def test(a):
    out=Path(a.dest)
    out.mkdir(parents=True,exist_ok=False)
    s=Studio(a.width,a.width*9//16)
    proofs=[]
    views=[-19,-9,0,8,15,20,23,25,27,30,32,35,37,40,44,48,52,56,61,68]
    for version in map(int,a.choices.split(',')):
        scene=Gift(s,version,a.refine)
        with writer(out/f'promise-{version}.mp4',s.size,crf=11) as put:
            for i in range(-36,WIDE):
                frame=scene.frame(i)
                put(frame)
                if i in views:proofs.append((str(version)+' / '+str(i),frame))
        scene.close()
    board(out/'table.jpg',proofs,326,4)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('dest')
    parser.add_argument('--width',type=int,default=1024)
    parser.add_argument('--refine',type=float,default=.0)
    parser.add_argument('--choices',default='1,2')
    test(parser.parse_args())
