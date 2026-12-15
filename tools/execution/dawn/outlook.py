"""Her last gesture over the aqueduct. Full-body animation plus a projected
set, one folded messenger and a very soft moving penumbra."""
from cinema import Studio,np,cv,lin,spline,board,writer,still,smooth as S
from climax import tracking
from plateset import Rushes,matte
from light import light
from paperwing import Wings
from night import Night
from math import cos,sin,tau,exp
from pathlib import Path
import argparse

TRAVEL=list(range(56))

def follow(i,total,option):
    u=i/(total-1)
    s=S(2.,total-3.,i)
    pitch=sin(3.14159*u)
    x=.61+.098*s
    y=.492+.02*s+.021*pitch
    z=.918-.372*s
    bank=-.046+.076*s
    # An alternative with just the rising wind carrying her up.
    if option>=2:
        x=.64+.086*u
        y=.527+.019*pitch-.069*s
        z=1.062-.336*(1.-(1.-u)**2)
        bank=.046-.047*s
    if option>=3:
        x=.611+.113*u-.015*pitch
        y=.508-.016*s
        z=.943-.282*u+.025*pitch
        bank=.012-.042*s
    if option==4:
        x=.614+.112*u
        y=.495+.032*s
        z=.958-.38*s
        bank=-.031+.05*s
    return dict(center=(x,y),scale=z,roll=bank)

def messenger(i,total,option):
    u=i/(total-1)
    course=.18+.45*cos(u*6.1)+.18*sin(u*11.31)
    yaw=.679+.271*sin(u*2.91)
    roll=.316+.422*sin(u*6.19)
    phase=(.23+i/9.81+.027*sin(i*.53))*tau
    begin=S(0,total-4,i)
    x=.441-.207*(1.-(1.-u)**2)-.038*begin
    y=.334-.166*sin(3.*u)+.113*u+.022*(1.-u)*sin(phase-1.24)
    dim=.047*(1.-u)**2+.017
    if option>=2:
        x=.325-.173*begin+.094*sin(3.47*u)
        y=.23+.113*sin(6.28*u)+.013*sin(phase-1.34)
        course=-.244*cos(6.28*u)+.349
        yaw=.71+.93*cos(u*4.41)
        dim=.033*(1.-u)+.022
    if option>=3:
        # The bird banks and returns over her palm. Maintain a single
        # direction of rotation, then leave over the tower.
        turn=S(2.,19.,i)
        release=S(24.,37.,i)
        x=.301-.081*S(.0,9.,i)+.186*S(10.,30.,i)-.259*S(32.,60.,i)
        y=.207-.095*S(1.,17.,i)+.051*S(17.,32.,i)-.113*S(33.,52.,i)+.078*S(45.,56.,i)
        y+=.008*sin(phase-1.41)
        yaw=.228+2.413*turn-2.391*release+.45*S(37.,55.,i)
        course=.231*cos(u*10.)-.42*sin(u*13.)
        roll=.36-.712*sin((i-4.)*.163)
        dim=.054-.034*turn+.014*S(19.,32.,i)-.019*S(40.,55.,i)
    if option>=5:
        x+=.027*S(18.,32.,i)-.035*S(33.,47.,i)
        y+=.03*S(14.,32.,i)+.016*S(32.,39.,i)+.037*S(40.,48.,i)
        roll=.56-.644*sin((i-5.)*.152)
    if option==4:
        x=.327+.134*S(1.,28.,i)-.29*S(29.,61.,i)
        y=.147+.052*S(0.,17.,i)-.042*S(18.,31.,i)+.038*S(36.,49.,i)
        y+=.008*sin(phase-.63)
        yaw=1.335+1.397*S(-2.,13.,i)-2.123*S(20.,35.,i)
        course=.21+.388*sin(u*11.)
        dim=.025+.01*S(18.,29.,i)-.015*S(33.,55.,i)
    return dict(mark=(x,y),height=dim,age=1.),dict(phase=phase,course=course,fold=1.,yaw=yaw,bank=roll)

class Skyward:
    def __init__(self,s,option,refine=0.):
        self.s=s
        self.camera=option
        self.bird=Wings(s)
        self.rush=Rushes(s,refine)
        self.finish=Night(s)
    def close(self):
        self.bird.close()
        self.rush.close()
    def frame(self,i,plain=False):
        s=self.s
        n=TRAVEL[i]
        v=self.camera
        count=len(TRAVEL)
        t=i/(count-1)
        drift=t*1.712
        pan=S(.0,1.,t)
        mag=1.024+.184*(1.-t)**2
        if v>=3:mag=1.006+.044*(1.-t)
        her=follow(i,count,v)
        fig=matte(s,self.rush.seek('escapement',n),**her)
        if plain:
            light(s,fig,fig,raw=True)
            return s.pixels('lit')
        crest=tracking(her,(531+29*pan,345-3*pan))
        eye=tracking(her,(386+25*pan,79.))
        slit=tracking(her,(551+31*pan,366-4*pan))
        if v>=5:
            crest=tracking(her,(531+29*pan,345+14*sin(t*3.14159)-3*pan))
            slit=tracking(her,(551+31*pan,366+12*sin(t*3.14159)-4*pan))
        center=(.5+.046*(1.-t),.5-.072*(1.-t)**2)
        r=.017*(1.-pan)
        if v>=3:
            center=(.5+.021*(1.-t),.5-.016*(1.-t))
            r=.002*(1.-pan)
        water=s.draw('valley.frag','field',dict(morning='v083/art/breathing.png',actress=fig),
                 dict(f=float(i),kind=float(v),hilt=crest,slit=slit,gaze=eye,scale=her['scale'],
                     bank=r,screen=center,zoom=mag,
                     ease=pan,drift=drift,shadow=.783,gate=(.73*exp(-((n-34.)/11.)**2) if v>=5 else 0.)),'f2')
        optics,beat=messenger(i,count,v)
        folded=self.bird.render(**beat,version=3)
        tex=s.draw('paper.frag','birdie',dict(folded=folded,layer=water,actor=fig),
                 dict(**optics,kind=3.,clock=0.,paper=.0,onset=.0,halo=.0,
                     flare=slit,iris=eye,breath=.0,visible=.0,lightScale=her['scale']),'f2')
        return self.finish.finish(tex,i,amount=.083,vignette=.173,fringe=.00048)

def test(a):
    out=Path(a.dest)
    out.mkdir(parents=True,exist_ok=False)
    s=Studio(a.width,a.width*9//16)
    examples=[]
    for opt in map(int,a.versions.split(',')):
        scene=Skyward(s,opt,a.refine)
        with writer(out/f'flight-{opt}.mp4',s.size,crf=11) as put:
            for i in range(len(TRAVEL)):
                frame=scene.frame(i)
                if i%7==0 or i==len(TRAVEL)-1:examples.append((str(opt)+' / '+str(i),frame))
                put(frame)
        scene.close()
    board(out/'draft.jpg',examples,410,3)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('dest')
    parser.add_argument('--refine',type=float,default=.0)
    parser.add_argument('--width',type=int,default=1280)
    parser.add_argument('--versions',default='1,2')
    test(parser.parse_args())
