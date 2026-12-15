"""Entry, toe release, beckoning, contact. First frame zero. Start the forge after contact."""
from cinema import Studio, SRC,WORK,read,np,cv,lin,spline,smooth as S,writer,board,still,ffrun
from night import Night
from plateset import Rushes,matte
from climax import tracking
from fracture import Shards
from light import light
from pathlib import Path
import math,argparse

SHORE=[0,0,0,0,0,0,0,0,1,2,3,4,5,6,7,9,10,11,12,13,15,16,17,18,19,21,22,23,25,26,27,29,31,34,38]
BECKON=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,26,29,33,37]
CONTACT=[0,2,4,5,6,8,9,10,11,12,14,15,16,17,18,19,21,22,24,27,31,38]
OPENING=[('alight',n) for n in SHORE]+[('beckon',n) for n in BECKON]+[('grasp',n) for n in CONTACT]

class Opening:
    def __init__(self,s,world,rush,refine=0.,revision=1,recut=False):
        self.s,self.world,self.rush=s,world,rush
        self.rev=revision
        self.recut=recut
        self.edition=1
        self.takes=OPENING
        self.omen=Rushes(s,refine)
        self.shards=Shards(s)
        self.forest=s.load('v011/guide/forest.png')
        self.bead=[]
        for arr in __import__('cinema').video(SRC/'v004/rgb/alight.mkv'):
            y,x=np.where((arr[:,:,1].astype(int)-arr[:,:,0]<42)&(np.arange(1024)>530))
            self.bead.append((x[y>=y.max()-1].mean(),y.max()))
    def basin(self,f,n,reflection,plain,plates=False):
        age=f-11
        rise=S(11.,38.,f)
        sway=S(5.,34.,f)
        tilt=S(21.,39.,f)
        mag=1.476-.385*sway+.054*tilt
        roll=-.041+.072*sway
        x=.537+.053*sway
        y=.669+.051*rise
        anchor=(711,467)
        offset=tracking(dict(roll=roll,scale=mag,center=(0.,0.)),anchor)
        center=(x-offset[0],y-offset[1]-.156*rise-.063*tilt)
        cam=dict(center=center,scale=mag,roll=roll)
        bg=self.world.paint(-152+f,.48,opal=1.,emphasis=.52,shutter=.009+.021*rise,turn=.041,
                     horizon=1.06,shift=(-.12+.064*sway,-.041),zoom=1.11)
        actor=matte(self.s,self.rush.seek('alight',n),**cam)
        toe=tracking(cam,self.bead[n])
        if not plain:
            token=S(12.,26.,f)*S(39.,32.,f)*reflection
            if self.rev>=2:token=S(19.,32.,f)*reflection
            img=matte(self.s,self.omen.seek(self.takes[len(SHORE)][0],int(4*S(19.,34.,f))),target='omen') if token else actor
            bg=self.s.draw('basin.frag','basin',dict(sky=bg,boots=actor,mirror=img),
                     dict(age=age,center=(x,y),toe=toe,glimpse=token,horizon=.088+.109*sway,sweep=rise,revision=float(self.rev),
                          surfaced=float(self.edition>=84)),'f2')
        layer=light(self.s,bg,actor,age=f,raw=plain,film=1.,direct=.035,kick=.41*S(6.,11.,f)*S(23.,11.,f),
                    key=(x,y),focus=toe,backlight=.22,shade=.058)
        if plain:return self.raw(layer,f)
        if self.edition>=84 and f>=12:
            from wishing import lift
            layer=lift(self.s,layer,actor,toe,(x,y),f,self.edition)
        flat=self.world.finish(layer,f,amount=.162,fringe=.0012,vignette=.263)
        if f>16:return flat
        self.shards.merge(self.s.target('final').color_attachments[0],self.forest,f,live=plates)
        return self.s.pixels('door')
    def raw(self,plate,f):
        return self.world.finish(plate,f,amount=0.,vignette=0.,fringe=0.)
    def summon(self,f,n,plain):
        length=S(-3.,25.,f)
        z=1.266-.25*length+.054*S(21.,29.,f)
        bank=.063-.103*length
        move=S(2.,22.,f)
        cam=dict(scale=z,center=(.511-.003*move,.511+.021*move),roll=bank)
        if self.recut:
            cam.update(center=(.511-.003*move,.518-.017*move),roll=.063-.079*length,
                       scale=z+.022*move)
        bg=self.world.paint(-117+f,.75,opal=1.,horizon=1.041+.19*move,
                    shift=(-.018-.06*move,.044),emphasis=.37,turn=.09-.17*length,
                    shutter=.012+.093*length,zoom=1.31-.122*move)
        name=self.takes[f+len(SHORE)][0]
        actor=matte(self.s,self.rush.seek(name,n),**cam)
        if self.edition>=74 and name=='plenary':
            from suture import splice
            actor=splice(self.s,actor,n,cam,self.edition)
        eye=tracking(cam,(lin(n,[(0,475),(6,512),(12,590),(18,628),(25,634)]),
                           lin(n,[(0,223),(6,209),(12,191),(18,175),(25,173)])))
        palm=tracking(cam,(lin(n,[(0,356),(6,337),(12,320),(16,245),(20,198),(24,166)]),
                            lin(n,[(0,391),(6,290),(12,243),(16,211),(20,298),(24,333)])))
        if self.edition>=55 and name=='liberate':
            from pickup import LIB_EYES,pick,THROW
            eye=tracking(cam,pick(n,LIB_EYES)[:2])
            palm=tracking(cam,pick(f,THROW))
        elif self.edition>=56 and name=='plenary':
            from pickup import PLENARY_EYES,pick,TRACE
            eye=tracking(cam,pick(n,PLENARY_EYES)[:2])
            palm=tracking(cam,pick(f,TRACE))
        layer=light(self.s,bg,actor,raw=plain,age=f,film=1.,focus=eye,
                    direct=.045+.119*S(11,28,f),kick=.33*S(17.,31.,f),key=palm,shade=.092,
                    glimmer=.53*S(2.,9.,f)*S(13.,8.,f) if self.edition<16 else 0.,eyeSize=.029*z,eyetilt=.224,
                    under=.16*S(20,30,f),band=.746-.187*S(17,28,f))
        if plain:return self.raw(layer,f)
        if self.edition>=16 and name=='unfurl':
            from pickup import beckon
            layer=beckon(self.s,layer,actor,f,n,cam,3 if self.edition>=18 else 2 if self.edition==17 else 1)
        if name in ('plenary','liberate'):
            from pickup import pinch
            layer=pinch(self.s,layer,actor,f,n,cam,self.edition)
        return self.world.finish(layer,f,amount=.137,vignette=.29)
    def contact(self,f,n,plain):
        u=S(-3.,20.,f)
        t=S(13.,21.,f)
        mag=1.081+.073*u+.13*t
        cam=dict(scale=mag,center=(.518-.104*t,.492-.092*t),roll=.018-.038*u-.071*t)
        if self.recut:
            sweep=S(16.,22.,f)
            cam=dict(scale=mag+.208*sweep,center=(.516-.127*t-.088*sweep,.51-.06*t-.068*sweep),roll=.026-.048*u-.086*t)
        bg=self.world.paint(-88+f,.75,opal=1.,horizon=.78+.158*u,emphasis=.41,shift=(.11-.077*u,.026),
                             turn=-.17+.076*u,zoom=1.48,shutter=.043+.093*u)
        name=self.takes[f+len(SHORE)+len(BECKON)][0]
        actor=matte(self.s,self.rush.seek(name,n),**cam)
        yy=lin(n,[(0,459),(4,450),(6,442),(8,441),(10,426),(12,408),(14,407),(16,389),
                  (18,372),(20,371),(22,354),(24,347),(28,341),(36,336)])
        if name=='fold':yy=lin(n,[(0,455),(8,367),(11,338),(16,338),(22,339)])
        guard=tracking(cam,(708,yy-4))
        point=tracking(cam,(1024,yy-9))
        close=S(13.,19.,f)
        layer=light(self.s,bg,actor,raw=plain,film=1.,age=f,focus=tracking(cam,(395,yy-61)),
                    key=guard,guard=guard,point=point,blade=.82*close,
                    direct=.143+.24*close,kick=.22+.47*close,under=.11+.57*close,
                    band=1.-.46*u-.54*close,shade=.046,warm=.09*close)
        if plain:return self.raw(layer,f)
        if self.recut:
            layer=self.s.draw('contact.frag','hilt',dict(plate=layer),
                              dict(guard=guard,point=point,frame=float(f)),'f2')
        if self.edition>=16 and self.edition!=17:
            layer=self.s.draw('relay.frag','handoff',dict(frameIn=layer,sleeve=actor),
                       dict(start=tracking(cam,(111,yy)),crest=guard,k=f,amount=.894),'f2')
        return self.world.finish(layer,f,amount=.154,vignette=.279)
    def frame(self,f,reflection=0.,plain=False,plates=False):
        name,n=self.takes[f]
        if name=='alight':return self.basin(f,n,reflection,plain,plates)
        if f<len(SHORE)+len(BECKON):return self.summon(f-len(SHORE),n,plain)
        return self.contact(f-len(SHORE)-len(BECKON),n,plain)

def proof(args):
    out=Path(args.dest)
    out.mkdir(exist_ok=False,parents=True)
    s=Studio(args.width,args.width*9//16)
    rush=Rushes(s,args.sharpen)
    scene=Opening(s,Night(s),rush,args.sharpen,args.rev)
    shots=[]
    with writer(out/'first.mp4',s.size) as a, writer(out/'mirror.mp4',s.size) as b:
        for t in range(len(OPENING)):
            x=scene.frame(t,reflection=.82 if args.rev>=3 else 0.)
            scene.rev=2 if args.rev==3 else args.rev
            y=scene.frame(t,reflection=args.reflection) if t<len(SHORE) else x
            scene.rev=args.rev
            a(x)
            b(y)
            if t<35 and (t%3==0 or t in [11,34]) or t>=35 and t%4==3 or t==85:
                shots.append((t,y))
                still(out/'stills'/f'{t:03}.png',y)
    rush.close()
    scene.omen.close()
    board(out/'cut.jpg',shots,328,4)
    ffrun('-i',out/'first.mp4','-i',out/'mirror.mp4','-filter_complex',
          '[0][1]hstack=inputs=2[v]','-map','[v]','-frames:v','47','-c:v','libx264','-crf','12',out/'side.mp4')

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('dest')
    p.add_argument('--width',type=int,default=960)
    p.add_argument('--reflection',type=float,default=.85)
    p.add_argument('--rev',type=int,default=1)
    p.add_argument('--sharpen',type=float,default=0.)
    proof(p.parse_args())
