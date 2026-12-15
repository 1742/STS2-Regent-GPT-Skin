"""Connect the companion flying out of the hole to the final wide."""
from pathlib import Path
import argparse
from cinema import SRC,WORK,Studio,np,cv,still,writer,board,smooth as S
from vernal import track
from plateset import Rushes,matte,coverage
from climax import tracking
from pickup import pick
from light import light
from math import pi,sin,cos,tau,exp
from night import Night

POISE=[0,1,2,3,4,6,7,9,10,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,30,34,38]
SILENT=list(range(26))+[28,33,38]
LIP=[(672.85,287.32,7.4,-.101),(655.97,284.12,7.9,-.146),(640.33,280.38,7.1,-.094),
     (625.74,277.37,7.5,-.15),(607.68,272.74,7.6,-.09),(591.22,266.18,8.,-.089),
     (575.4,259.94,8.3,-.112),(565.6,256.41,7.7,-.144),(550.27,249.95,8.1,-.052),
     (530.49,245.74,8.3,.0),(510.69,241.45,8.6,.02),(498.51,238.03,9.1,.043),
     (485.1,235.16,9.34,.06),(484.44,235.19,9.33,.052)]
SLIT=[(699.1,221.4),(682.1,220.6),(667.,219.),(653.,215.4),(638.,213.7),(619.2,211.5),
      (607.3,206.23),(595.4,201.6),(583.2,199.16),(565.4,196.),(551.8,192.),(540.,189.4),
      (530.6,188.3),(530.,188.3)]
RAISE=[(0,700,222),(2,683,221),(4,668,220),(6,653,216),(8,639,214),(10,620,211),
       (12,610,207),(14,597,201),(16,584,199),(18,568,197),(20,551,191),(22,541,189),
       (24,531,189),(26,530,189),(38,530,189)]
LOWER=[(0,563,416),(2,523,413),(4,482,418),(6,448,430),(8,389,437),(10,310,479),
       (12,264,503),(14,206,530),(16,171,584),(18,117,689),(38,-436,991)]
EYE=[(0,700,222),(3,695,222),(6,680,220),(9,671,218),(12,660,215),(14,651,213),(16,636,210),
     (18,620,204),(20,585,198),(22,563,194),(24,546,191),(26,538,191),(38,538,191)]
CREST=[(0,563.,416.),(3,530,418),(6,486,418),(9,426,425),(12,346,442),(14,300,451),
       (16,246,457),(18,190,465),(20,135,578),(22,93,761),(38,-193,971)]

def animate(i,edition,count):
    home=track(65,3)
    u=S(0,count-1,i)
    v=S(0,count-4,i)
    arc=sin(u*pi)
    mag=1.-v
    x,y=home['center']
    x=.5+(x-.5)*mag+.037*u
    y=.5+(y-.5)*mag+.031*u
    zoom=1.+(home['scale']-1.)*mag+.106*u
    roll=home['roll']*mag+.027*u
    if edition>=2:
        # Move a little nearer as the sword exits. Hold on the smile, then move
        # back to the uninterrupted diagonal of the sleeve and the bird.
        x=.5+(x-.5)*mag+.017*u-.013*arc
        y=.5+(y-.5)*mag+.029*u+.047*arc
        zoom=1.+(home['scale']-1.)*mag+.117*u+.177*arc
        roll=home['roll']*mag-.007*u
    cam=dict(center=(x,y),scale=zoom,roll=roll)
    cam['scale']=max(coverage(cam),zoom)
    return cam

class Pledge:
    def __init__(self,s,edition=2,weight=0.):
        self.s=s
        self.rush=Rushes(s,weight)
        self.finish=Night(s)
        self.ver=edition
        self.name='gratitude'
        self.eyes,self.crest=EYE,CREST
        self.cells=POISE
        if edition in (4,5,6,7):
            self.name='salute'
            self.cells=SILENT
            self.eyes,self.crest=RAISE,LOWER
    def close(self):
        self.rush.close()
    def frame(self,i,plain=False):
        s=self.s
        n=self.cells[i]
        count=len(self.cells)
        phase=tau*(66+i)/72.
        cam=animate(i,self.ver,count)
        xy=tracking(cam,pick(n,self.crest))
        eye=tracking(cam,pick(n,self.eyes))
        watch=0. if self.name=='gratitude' and 3<=n<=5 else 1.
        pen={}
        if self.ver>=5:
            j=min(n//2,len(LIP)-1)
            pen=dict(farewellLine=LIP[j],glanceAt=SLIT[j],
                     hush=(.62 if self.ver==5 else 1.)*(.28+.72*S(9.,26.,n)))
            if self.ver==7:
                pos=SLIT[j]
                offset=(.45,1.42,1.51,1.17,.26,.91,.08,.04,.0,.0,.0,-.31,-.38,-.38)[j]
                pen.update(glanceAt=(pos[0]+offset,pos[1]-.53),
                           brush=(.76,5.47+.88*S(13.,21.,n),-.062+.317*S(3.,14.,n)))
        fig=matte(s,self.rush.seek(self.name,n),**cam,**pen)
        if plain:
            light(s,fig,fig,raw=True)
            return s.pixels('lit')
        col=s.draw('colophon.frag','pledge',dict(landscape='v001/art/aurora.png',
            figure=fig,eventide='v001/art/vesper.png'),
            dict(eye=eye,crest=xy,v=1.,sheet=8.,phase=phase,arrival=0.,
                 gleam=.0,waking=1.,visibility=watch,enamel=1.,watch=watch,burnish=.0,
                 pigment=7.,frame=float(102+i),
                 lookUp=S(.5,count-.4,i) if self.ver>=3 else .0),'f2')
        f=i/(count-1.)
        grade=s.draw('summit.frag','summit',dict(layer=col,actor=fig,ridge='v083/art/breathing.png'),
             dict(clock=f,eye=eye,v=float(self.ver),tip=xy,closing=S(14.,24.,n),size=cam['scale'],
                  glint=.52 if self.ver<4 else .382),'f2')
        return self.finish.finish(grade,i,amount=.062,vignette=.067,fringe=.0003)

def print_shot(folder,edition,width,weight,masters=False):
    folder.mkdir(exist_ok=True,parents=True)
    s=Studio(width,width*9//16)
    scene=Pledge(s,edition,weight)
    stills=[]
    ft='mkv' if masters else 'mp4'
    with writer(folder/f'pledge-{edition}.{ft}',s.size,crf=11) as put, \
         writer(folder/f'clean-{edition}.{ft}',s.size,crf=11) as clean:
        for i in range(len(scene.cells)):
            f=scene.frame(i)
            put(f)
            clean(scene.frame(i,plain=True))
            if i%2==0:stills.append((i,f))
    board(folder/f'pledge-{edition}.jpg',stills,356,4)
    scene.close()

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('dest',type=Path)
    p.add_argument('--width',type=int,default=1280)
    p.add_argument('--refine',type=float,default=.0)
    p.add_argument('--editions',default='1,2')
    p.add_argument('--master',action='store_true')
    opts=p.parse_args()
    for v in map(int,opts.editions.split(',')):print_shot(opts.dest,v,opts.width,opts.refine,opts.master)
