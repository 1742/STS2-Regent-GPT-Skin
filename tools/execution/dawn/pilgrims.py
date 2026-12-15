"""The final breath in the short film. A separate camera take, no extra time in the interactive reel."""
from cinema import SRC,WORK,Studio,np,board,writer,still,smooth as S,lin
from outlook import Skyward
from climax import tracking
from plateset import matte
from light import light
from contextlib import ExitStack
from pathlib import Path
from math import pi,cos,sin,tau
import argparse

HOLD=36
ORNAMENT=(74.5/1672.,300./941.)
def move(i,edition):
    t=i/HOLD
    u=2.*t-t*t
    g=S(0.,1.,t)
    her=dict(center=(.724+.00291*i*(1.-.72*t),.492+.018*g),
             scale=.661-.1179*u,roll=-.03+.025*g)
    front=(.5+.021*g,.5+.004*g)
    zoom=1.006+.041*g
    if edition==3:
        her.update(center=(.724+.00291*i*(1.-1.16*t),.492+.033*g),
                   scale=.661-.107*u+.064*g)
    point=tuple((np.array(ORNAMENT)-.5)*zoom+np.array(front))
    return her,front,zoom,point

def arrivals(i,target,cut):
    # The first swallow descends from the flight in outlook.messenger(55).
    # One shared phase, including the last fraction of the downstroke.
    guests=[]
    k=i/12.
    t=min(1.,k)
    q=1.-t
    ph=(.23+(55.+i)/9.81+.027*sin((55.+i)*.53))*tau
    if i<16:
        x=q**3*.160827168+3*q*q*t*.1258+3*q*t*t*.087+t**3*target[0]
        y=q**3*.20483829+3*q*q*t*.2164+3*q*t*t*.316+t**3*target[1]
        y+=.009*t*q*sin(ph-1.33)
        rise=.015-.005*t
        cam=dict(mark=(x,y),height=rise,age=S(13.,10.,i))
        angles=dict(phase=ph,course=-.37-.54*sin(t*pi),yaw=.7+.54*t,
                    bank=-.063-.47*sin(t*pi),fold=1.)
        guests.append((cam,angles))
    if cut in (1,4,6) or cut>=7:return guests
    # Same two bodies as at the start, joined by the six small ones.
    for j in (1,4,0,2,5,7,6,3):
        u=(i-12.-(j%4)*.997-(j//4)*1.71)/22.
        if u<0:continue
        a=tau*j/8.
        x=target[0]+(.392+.153*cos(a))*u+.038*sin(4.*u+a)*u
        y=target[1]-(.133+.128*sin(a))*u-.066*sin(u*pi*.87+j*.241)*u
        z=.008+(.004+.005*cos(3.*a))*u*u
        if j in (2,6):z+=.008*u
        ph=tau*((i-j*.88)/(9.16+j*.27)+.213)
        y+=.006*sin(ph-.37)*u
        yaw=pi-.634+.59*sin(u*3.14+a)
        theta=-.41*sin(u*4.+a)
        if cut==3 and j in (3,6):
            x+=.091*u*u
            y-=(.44 if j==6 else -.59)*u**3
            z+=.39*u**4
            yaw=pi-1.47*u
        if cut==5:
            # A lighter outline in the sun. Leave the cloud gap and her face clear.
            x=target[0]+(.531+.168*cos(a))*u
            y=target[1]-(.146+.135*sin(a))*u-.031*sin(u*pi+j*.41)*u
            z=.007+(.019+.012*cos(3.*a))*u*u
            roll=sin(a+u*pi*1.41)*.79
            yaw=pi-.496-.68*u
        cam=dict(mark=(x,y),height=z,age=S(.024,.23,u))
        angles=dict(phase=ph,course=.192+theta,yaw=yaw,
                   bank=roll if cut==5 else -.43+.34*cos(u*4.+a),fold=1.)
        guests.append((cam,angles))
    return guests

class Return(Skyward):
    def cell(self,i,cut,plain=False):
        her,front,z,target=move(i,cut)
        s=self.s
        # Both keys share the pose of the previous take. Distribute 38
        # source frames over 36 projected frames without interpolating art.
        n=int(i+S(7.,23.,i)+S(14.,32.,i)+.5)
        fig=matte(s,self.rush.seek('homeward',n),**her)
        if plain:
            light(s,fig,fig,raw=True)
            return s.pixels('lit')
        t=i/HOLD
        eye=tracking(her,(411.-27.*t,79.+4.*t))
        key=tracking(her,(560.-25.*t,342.+3.*t))
        hole=tracking(her,(582.-26.*t,362.+3.*t))
        if cut>=10:
            x=lin(n,[(0,560),(8,559),(16,547),(24,536),(30,534),(38,535)])
            y=lin(n,[(0,344),(8,344),(16,345),(24,345),(30,346),(38,346)])
            key=tracking(her,(x,y))
            hole=tracking(her,(x+21.7,y+17.9))
        field=s.draw('valley.frag','field',dict(morning='v083/art/breathing.png',actress=fig),
            dict(f=float(i+55),kind=5.,hilt=key,slit=hole,gaze=eye,scale=her['scale'],
                 bank=0.,screen=front,zoom=z,ease=1.,drift=1.712*(1.+i/55.),
                 shadow=.783,gate=0.),'f2')
        for j,(optics,beat) in enumerate(arrivals(i,target,cut)):
            pale=cut==5 and i>13
            folded=self.bird.render(**beat,version=2 if pale else 3)
            field=s.draw('paper.frag','swallow'+str(j%2),dict(folded=folded,layer=field,actor=fig),
                 dict(**optics,kind=5. if pale else 3.,clock=0.,paper=.0,onset=.0,halo=.0,
                     flare=hole,iris=eye,breath=.0,visible=.0,lightScale=her['scale']),'f2')
        dst=s.draw('release.frag','vicinity',dict(scene=field,actress=fig),
                   dict(orbit=target,mark=key,age=float(i),variant=float(cut),gaze=eye,
                        zoom=z,translation=front),'f2')
        return self.finish.finish(dst,i+55,amount=.083,vignette=.173,fringe=.00048)

def show(a):
    a.dest.mkdir(parents=True,exist_ok=False)
    s=Studio(a.width,a.width*9//16)
    unit=Return(s,5,a.refine)
    samples=[]
    ext='.mkv' if a.master else '.mp4'
    for cut in a.cut:
        with ExitStack() as ctx:
            film=ctx.enter_context(writer(a.dest/f'tail-{cut}{ext}',s.size,crf=11))
            clean=ctx.enter_context(writer(a.dest/f'hand-{cut}{ext}',s.size,crf=11))
            for n in range(1,HOLD+1):
                final=unit.cell(n,cut)
                film(final)
                clean(unit.cell(n,cut,True))
                if n in (1,5,8,11,13,16,20,23,26,29,33,36):
                    samples.append((f'{cut} / {n}',final))
                    still(a.dest/f'frames/{cut}-{n}.png',final)
            print('complete',cut,flush=True)
    unit.close()
    board(a.dest/'out.jpg',samples,338,4)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('dest',type=Path)
    p.add_argument('--master',action='store_true')
    p.add_argument('--width',type=int,default=1280)
    p.add_argument('--refine',type=float,default=0.)
    p.add_argument('--cut',nargs='+',type=int,default=[1,2,3])
    show(p.parse_args())
