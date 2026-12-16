"""Projection of the three fragments between the grasp and the backswing."""
import math
from cinema import SRC,ROOT,HERE,WORK,read,still,writer,board,cv,np,Studio,smooth as S,spline,lin
from climax import tracking
from light import light
from night import Night
from plateset import Rushes,matte
from pathlib import Path
import argparse

class Crystal:
    def __init__(self,s):
        self.s=s
        self.ink=s.load(ROOT/'assets/vfx/sovereign/orbit/v001/sprite-large.png')
        self.grip=s.load('v006/keys/catch.png')
    def witness(self,layer,bg,k,pupil=(.502,.529),axes=(.262,.269),power=1.,oracle=0.,emulsion=None,pearl=False):
        return self.s.draw('iris.frag','reflected',dict(actor=layer,sky=bg,farWorld='v001/art/aurora.png',
                           raw=emulsion if emulsion is not None else layer),
                           dict(pupil=pupil,axes=axes,clock=k,bias=.035,power=power,oracle=oracle,
                           cleanIris=float(emulsion is not None),tear=float(pearl)),'f2')
    def pass_through(self,layer,**attrs):
        params=dict(anchor=(.17,.745),reach=1.61,bank=-.212,hinge=.22,yaw=.0,t=0.,
                 gap0=0.,gap1=0.,gleam=0.,sweep=0.,temper=0.,handMix=0.,
                 firstRing=0.,secondRing=0.,portrait=0.,macro=0.,silver=0.,facetAngle=0.)
        params.update(carat=0.)
        return self.s.draw('prism.frag','prism',dict(plate=layer,swordTex=self.ink,promise='v001/art/aurora.png',
                          gripTex=self.grip),{**params,**attrs},'f2')
    def temper(self,layer,k,revision=1,flat=False):
        a=S(-2,11,k)
        q=S(12,21,k)
        handle=(.094-.011*a-.045*q,.639-.027*a-.069*q)
        dist=1.71+.184*(1.-a)+.94*q
        angle=-.072-.16*a-.06*q
        if revision>=2:
            u=S(4.,-.95,k)
            handle=(handle[0]+.054*u,handle[1]-.061*u)
            dist+=.632*u
            angle-=.052*u
        from glazier import truck,drift
        yaw=.235-.324*a-.235*q
        hinge=.46-.37*a-.71*q
        if revision>=51:handle,dist,angle,yaw,hinge=truck(k,revision)
        extrude=drift(k,yaw,hinge,angle,revision)
        if flat:
            return self.pass_through(layer,t=k,anchor=handle,reach=dist,bank=angle,
                     hinge=hinge,yaw=yaw,
                     gap0=.89*S(7,1,k),gap1=.66*S(11,4,k),silver=1.,**extrude)
        return self.pass_through(layer,t=k,anchor=handle,reach=dist,bank=angle,
                hinge=hinge,yaw=yaw,
                gap0=.89*S(7,1,k),gap1=.66*S(11,4,k),
                sweep=lin(k,[(0,51.),(4,261.),(7,498.),(11,721.),(14,1020.),(20,1312.)]),
                firstRing=S(5,7,k)*S(12,7,k),secondRing=S(9,11,k)*S(16,11,k),
                gleam=.53*S(-2,0,k)*S(5,0,k),temper=.83,handMix=0.,**extrude)
    def sight(self,layer,cam,k,n,edition=0):
        x,y=tracking(cam,(lin(n,[(0,419),(5,424),(10,429),(15,433),(20,434)]),
                          lin(n,[(0,278),(5,283),(8,280),(10,277),(12,271),(16,263),(18,259)])))
        up=S(-2,16,k)
        arc=spline(k,[(0,.493),(6,.249),(12,.024),(17,0.),(21,-.006)])
        xy=x-.296*(1.-up),y+arc
        if edition>=21:
            # Cross the line of the mouth well to its left. Travel along the
            # closed eyelid, then make the aperture register on the upper lash.
            x,y=tracking(cam,(lin(n,[(0,419),(3,426),(6,439),(9,444),(18,444)]),
                              lin(n,[(0,280),(3,278),(6,279),(9,275),(19,275)])))
            xx=lin(k,[(0,-.302),(5,-.248),(8,-.162),(10,-.094),(12,-.022),(14,.008)])
            yy=lin(k,[(0,.491),(3,.358),(6,.213),(8,.108),(10,.029),(12,.0),(14,.008)])
            xy=x+xx,y+yy
        return self.pass_through(layer,t=k,anchor=xy,reach=5.17+3.64*S(1.,17.,k),
                 bank=-.22-.155*up,hinge=.12-.57*up,yaw=-.166,
                 portrait=1.,handMix=0.,sweep=685-k*51,temper=.52*S(11,6,k),
                 gleam=.0,facetAngle=2. if edition>=23 else 1. if edition==22 else 0.)
    def detail(self,layer,k,edition=0):
        return self.pass_through(layer,t=k,anchor=(.5,.556-.04*S(0.,9.,k)),
                 reach=14.+23.*S(1.,13.,k),bank=-.36+.27*S(1.,18.,k),
                 hinge=-.45+.304*S(1.,11.,k),yaw=-.045,portrait=.74,
                 gleam=.0,macro=1.,facetAngle=2. if edition>=23 else 1. if edition==22 else 0.)

def tilt(k):
    mag=1.147+.521*S(4,21,k)
    return dict(scale=mag,center=(.51+.081*S(1,19,k),.508+.059*S(0,18,k)),roll=.047*S(1,17,k))

def take(s,world,glass,takes,k,variant=0,plain=False,revision=1):
    if k<17:
        bg=world.paint(-59+k,.69,opal=1.,shift=(.12-.051*S(-4,15,k),.017),turn=-.082,
                       horizon=.817+.138*S(-1,16,k),emphasis=.51,zoom=1.38)
        if revision>=51:
            close=1.-S(-1.,14.,k)
            bg=world.paint(-59+k,.69,opal=1.,shift=(.068+.224*close,.031),turn=-.061-.118*close,
                        horizon=.981-.245*close,emphasis=.47,zoom=1.29+.712*close)
        if plain and revision>=2:
            bg=s.draw('screen.frag','grey',{},{} ,'f2')
        shot=glass.temper(bg,k,revision,plain and revision>=2)
    elif k<38:
        i=k-17
        n=[0,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,20,25,32][i]
        if variant==1:n=[0,1,2,3,3,4,5,6,7,7,8,9,10,10,11,11,11,11,11,11,11][i]
        bg=world.paint(-59+k,.69,opal=1.,horizon=1.13,emphasis=.44,zoom=1.346,turn=-.018)
        cam=tilt(i)
        label='sighting'
        if revision>=14:
            from pickup import glance
            label,exposures=glance(revision)
            n=exposures[i]
        actor=matte(s,takes.seek(label,n),**cam)
        lit=light(s,bg,actor,raw=plain,film=1.,focus=(.416,.469),kick=.34*S(12,0,i),under=.36,
                  band=.55-.33*S(1.,15.,i),direct=.18,shade=.058,key=(.17,.73),warm=.06)
        if not plain and n>=15 and label=='sighting':
            lit=glass.witness(lit,bg,i-9,pupil=tracking(cam,(434,260)),axes=(.022*cam['scale'],.026*cam['scale']),power=.79)
        shot=lit if plain else glass.sight(lit,cam,i,n,revision)
    else:
        i=k-38
        bg=world.paint(-59+k,.69,opal=1.,horizon=1.17,emphasis=.48)
        cam=dict(scale=1.074-.047*S(1.,14.,i),center=(.5,.486),roll=-.034)
        if revision>=2:cam=dict(scale=1.109-.041*S(1.,14.,i),center=(.50,.494),roll=-.027)
        fn=min(i+(0 if variant==1 else 4),21)
        actor=matte(s,takes.seek('resolve',fn),**cam)
        lit=light(s,bg,actor,raw=plain,film=1.,focus=(.499,.52),direct=.14,skylight=.026,shade=.093,
                  clarity=float(revision>=20))
        if not plain:
            weight=1. if revision==19 else .716 if revision>=20 else 0.
            lit=glass.witness(lit,bg,i,power=S(1,7,fn)*.974,oracle=weight,emulsion=actor if revision>=20 else None,
                              pearl=revision>=22)
        shot=lit if plain else glass.detail(lit,i,revision)
    if plain:return world.finish(shot,k,amount=0.,vignette=0.,fringe=0.)
    return world.finish(shot,k,amount=.152,vignette=.296)

def trial(args):
    out=Path(args.dest)
    out.mkdir(parents=True,exist_ok=False)
    s=Studio(args.width,args.width*9//16)
    sky=Night(s)
    prop=Crystal(s)
    rush=Rushes(s,args.sharpen)
    shots=[]
    def frame(t):
        a=take(s,sky,prop,rush,t,args.variant)
        if t%3==0 or t in [7,11,16,17,37,38]:
            still(out/'stills'/f'{t:02}.png',a)
            shots.append((t,a))
        return a
    if args.stills:
        for t in range(56):
            if t%3==0 or t in [7,11,16,17,37,38]:frame(t)
    else:
        with writer(out/'preview.mp4',s.size) as push:
            for t in range(56):push(frame(t))
    board(out/'overview.jpg',shots,335,4)
    rush.close()

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('dest')
    p.add_argument('--variant',type=int,default=0)
    p.add_argument('--width',type=int,default=960)
    p.add_argument('--sharpen',type=float,default=0.)
    p.add_argument('--stills',action='store_true')
    trial(p.parse_args())
