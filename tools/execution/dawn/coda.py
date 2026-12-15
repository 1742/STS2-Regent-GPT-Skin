"""Turning print to colour, and loopable title plates. Time zero is the first loop frame."""
from cinema import Studio, SRC, WORK, np, cv, writer, board, still, smooth as S, lin
from plateset import Rushes, matte
from night import Night
from light import light
from climax import tracking
import math, argparse
import denouement
from pathlib import Path

LOOK=[0,2,4,6,8,10,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,34,36,38,40,42,45,49,53,55]
HOR=[(20,289,616),(22,314,582),(24,348,538),(26,390,508),(28,423,486),(30,454,459),
     (32,487,441),(36,522,427),(40,544,419),(44,554,416),(55,565,415)]
GAZE=[(23,664,246),(24,675,244),(26,704,237),(28,719,232),(30,733,229),
      (32,748,224),(36,766,220),(40,777,219),(44,782,219),(55,786,219)]
def tracked(n,points):
    return tuple(lin(n,[(p[0],p[i]) for p in points]) for i in [1,2])

class Colophon:
    def __init__(self,s,design=1,actor='daylight',refine=.865,edition=1):
        self.s=s
        self.edition=edition
        self.design=design
        self.actor=actor
        self.cels=Rushes(s,refine)
        self.optics=Night(s)
        self.loop=72 if actor=='daylight' else 55
        self.turn=len(LOOK) if actor=='daylight' else 0
    def pose(self,i):
        if self.edition>=4:return denouement.image(self.actor,i,self.edition)
        if i<0:return 'regard',LOOK[i]
        return self.actor,i%self.loop
    def frame(self,i,plain=False,landscape_only=False):
        s=self.s
        name,n=self.pose(i)
        j=i+self.turn
        phase=math.tau*i/self.loop
        if i<0:
            xy=tracked(n,HOR)
            iris=tracked(n,GAZE)
            gleam=math.exp(-((j-24.)/2.3)**2)
            wake=S(0,12,j)
            arrival=S(7,29,j)
            visibility=S(23,28,n)
            lean=1.-S(3,self.turn-1,j)
        else:
            wake=arrival=1.
            visibility=1.-S(11,14,n)*S(22,19,n)
            gleam=.54*math.exp(-((n-self.loop*.681)/4.3)**2)
            xy,iris=((565,415),(786,219)) if name=='daylight' else ((499,365),(680,210))
            lean=0.
        camera=dict(center=(.5+.022*lean,.5+.009*lean),scale=1.009+.062*lean,roll=-.018*lean)
        if self.edition>=4:
            xy,iris,visibility=denouement.follow(name,n,xy,iris,visibility)
        if self.edition>=3 and i<0:
            # The closing print uses a 1.035 lens centered on the unrolled native drawing.
            ease=S(0.,17.,j)
            camera=dict(center=(.5+.022*lean*ease,.5+.009*lean*ease),
                        scale=1.009+.026*lean+.036*lean*ease, roll=-.018*lean*ease)
        fix=denouement.retouch(name,n,self.edition)
        figure=matte(s,self.cels.seek(name,n),**camera,**fix)
        if plain:
            light(s,figure,figure,raw=True)
            return s.pixels('lit')
        visible=1.-S(12.,15.,n)*S(29.,26.,n) if i>=0 else S(26.,31.,j)
        if name=='dormant':visible=S(18.,23.,n)
        if name=='horizonturn':visible=S(36.,43.,n)
        texture=s.draw('colophon.frag','stage',dict(landscape='v001/art/aurora.png',
            figure=figure,eventide='v001/art/vesper.png'),
            dict(eye=tracking(camera,iris),crest=tracking(camera,xy),v=float(self.design),sheet=float(self.edition-1),
                 phase=phase,arrival=.0 if landscape_only else arrival,gleam=gleam,waking=wake,visibility=visibility,
                 enamel=float(self.edition>=6),watch=visible,burnish=float(self.edition>=7 and i>=0),
                 pigment=float(max(0,self.edition-2)),frame=float(j)),'f2')
        if self.edition>=3 and j<12:
            return self.optics.finish(texture,i,amount=.062*wake,vignette=.067*wake,fringe=.0003*wake)
        return self.optics.finish(texture,i,amount=.062,vignette=.067,fringe=.0003)

def tryout(opts):
    s=Studio(opts.width,opts.width*9//16)
    out=Path(opts.dest)
    out.mkdir(parents=True,exist_ok=False)
    samples=[]
    for name in opts.poses.split(','):
        for v in opts.versions.split(','):
            c=Colophon(s,int(v),name,opts.refine,opts.edition)
            folder=out/f'{name}-{v}'
            with writer(folder/'loop.mp4',s.size,crf=11) as push:
                for i in range(-c.turn,c.loop):
                    frame=c.frame(i)
                    push(frame)
                    if opts.jpg:
                        path=folder/'frames'/('%03d.jpg'%(i+c.turn))
                        path.parent.mkdir(exist_ok=True)
                        cv.imwrite(str(path),cv.cvtColor(frame,cv.COLOR_RGB2BGR),[cv.IMWRITE_JPEG_QUALITY,97,
                            cv.IMWRITE_JPEG_SAMPLING_FACTOR,cv.IMWRITE_JPEG_SAMPLING_FACTOR_444])
                    if i in [-36,-32,-28,-24,-20,-16,-12,-8,-4,0,16,39]:
                        samples.append((f'{name} {v}/{i}',frame))
                        still(folder/('%03d.png'%i),frame)
            c.cels.close()
    board(out/'poses.jpg',samples,375,3)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('dest')
    parser.add_argument('--width',type=int,default=1024)
    parser.add_argument('--versions',default='1,2')
    parser.add_argument('--refine',type=float,default=.865)
    parser.add_argument('--poses',default='daylight,hymn')
    parser.add_argument('--jpg',action='store_true')
    parser.add_argument('--edition',type=int,default=1)
    tryout(parser.parse_args())
