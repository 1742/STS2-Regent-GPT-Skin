"""Contact edits. Leave the void flat black; no illumination, bloom, particles or sound."""
from atelier import *
from gem import Gem
from orrery import field
from edit import breakdown
from sweep import camera
from through import drill,PASS

GATE=np.array((1024.,576.))
ORDER=breakdown(156)
def tr(cam,p):
    return tracking(cam,p)
def out(cam,p):
    return np.array(tr(cam,p))*GATE

def intersection(a,b,x0,slope):
    a,b=np.array(a),np.array(b)
    d0=a[1]+slope*(a[0]-.5)-x0
    d1=b[1]+slope*(b[0]-.5)-x0
    w=np.clip(d0/(d0-d1+1.e-6),0.,1.)
    return a+(b-a)*w

def standard():
    return dict(offset=.44,gradient=.683,thick=.0,front=-1.,steel=0,first=0.,recoil=.0,
            halfStroke=-1.,hilt=(.5,.45),point=(.75,.25),bow=0.,lip=0.)

def arcCam(x,y,z,tilt=0.,safety=True):
    opts=dict(center=(x,y),scale=z,roll=tilt)
    if safety:opts.update(scale=max(z,coverage(opts)))
    return opts

class Scout:
    def __init__(self,res,refine=0.):
        self.s=s=Studio(*res)
        self.lib=Library()
        self.old=base.Rushes(s,refine)
        self.old.inked=156
        self.gem=Gem(s)
        self.refine=refine
        self.empty=s.tex(np.zeros((1,1,4),np.uint8))
    def close(self):
        self.old.close()
        self.lib.close()
    def original(self,f,alter=None):
        c=ORDER[f]
        name,n=c.shot,c.source
        if c.action=='windup':
            b=S(13,28,c.cel)
            cam=arcCam(.502-.013*b,.5+.011*b,1.049+.011*b,.011-.044*b,False)
        else:
            cam=camera(c.cel,name,n,151)
        if alter is not None:cam=alter
        act=matte(self.s,self.old.seek(name,n),**cam)
        if c.cel<=2 or name=='stillpoint':act=drill(self.s,self.old,act,cam,name,n,156)
        return cam,act
    def pane(self,f):
        c=ORDER[f]
        cam,act=self.original(f)
        opt=standard()
        if 166<=f<=179:
            # Camera and firmament coincide. The star bore marks the passing depth.
            x,y=tracking(cam,PASS[c.shot][c.source][:2]) if f<=178 else (.752,.222)
            opt.update(hilt=(x,y-.171),point=(x+.03,y+.025))
            of=lin(f,[(166,.949),(168,.887),(170,.91),(172,.813),(174,.68),(176,.525),(178,.475)])
            slope=lin(f,[(166,.26),(171,.39),(175,.575),(179,.69)])
            at=lin(f,[(166,.094),(167,.23),(168,.32),(169,.441),(170,.531),(171,.612),(172,.684),(173,.794),
                      (174,.92),(175,1.03),(176,1.16)])
            opt.update(offset=of,gradient=slope,front=at,first=1. if f<176 else 0.,
                       thick=.0038+.0057*S(166,174,f)+.016*S(174,182,f),recoil=.009*S(168,175,f))
        if f>=180:
            opt.update(offset=.475-.117*S(177,198,f),gradient=.69,front=1.3,thick=.022+.037*S(178,192,f),recoil=.012)
        return act,self.empty,opt
    def recoil(self,f):
        # Front of the incision moves right to left, wrist ends under the far shoulder.
        if f<185:return self.down(f,True)
        k=f-185
        n=[0,2,4,6,8,10,12,15,18,21,23,25,27,29,31,32,33,34,35,36,38][min(k,20)]
        z=lin(k,[(0,1.084),(2,1.046),(5,1.04),(6,1.011),(8,.8),(11,.631),(15,.415),(20,.324)])
        x=lin(k,[(0,.494),(3,.494),(6,.542),(10,.595),(15,.635),(20,.657)])
        y=lin(k,[(0,.512),(4,.542),(6,.5),(10,.611),(16,.638),(20,.646)])
        cam=arcCam(x,y,z,.021*S(0,11,k),False)
        act=matte(self.s,self.lib.sample(self.s,'throughwake',n,self.refine),**cam)
        opt=standard()
        opt.update(offset=.371-.071*S(0,11,k),gradient=.669-.081*S(1,14,k),thick=.018+.124*S(-3,19,k),
                   recoil=.013,front=-.2,halfStroke=1.)
        return act,self.empty,opt

    def down(self,f,repair=False):
        opt=standard()
        if f<171:
            cam,act=self.original(f)
            return act,self.empty,opt
        # Rear lens, one drawing per frame through the hinge of the movement.
        k=f-171
        ns=[0,2,4,6,8,10,12,15,17,18,20,22,24,26,29,33,36,38]
        n=ns[min(k,len(ns)-1)]
        z=lin(k,[(0,1.48),(3,1.13),(6,1.02),(8,1.058),(10,1.14),(15,1.063),(25,1.)])
        roll=lin(k,[(0,.147),(4,.039),(8,-.057),(13,0.)])
        cx=lin(k,[(0,.385),(4,.451),(7,.483),(11,.552),(15,.507)])
        cy=lin(k,[(0,.56),(3,.589),(6,.576),(10,.519),(16,.5)])
        cam=arcCam(cx,cy,z,roll,n<15)
        if n>=15:cam['scale']=max(cam['scale'],1.013-2*(cy-.5)+abs(roll)*1.83)
        act=matte(self.s,self.lib.sample(self.s,'sundering',n,self.refine),**cam)
        g=self.empty
        sel={
             0:(815,295,993,48),2:(815,295,990,45),4:(796,275,916,-6),
             6:(773,247,849,-15),8:(773,247,843,-18),10:(739,233,755,-4),
             12:(645,252,563,15),15:(557,269,358,43),17:(494,280,214,191),
             18:(386,385,79,507),20:(358,405,8,466),22:(356,383,12,429),24:(355,362,18,396)}
        gx,gy,px,py=sel.get(n,(355,362,20,392))
        if repair:
            if n==17:gx,gy,px,py=492,302,147,263
            if n==18:gx,gy,px,py=402,354,-39,377
        a,b=tr(cam,(gx,gy)),tr(cam,(px,py))
        if n>=15:
            if n>=18:
                act=self.s.draw(shader('relief.frag' if repair else 'strip.frag'),'sparse',dict(cel=act),
                            dict(center=cam['center'],mag=cam['scale'],roll=cam['roll'],drawing=n),'f2')
            g=self.gem.render(out(cam,(gx,gy)),out(cam,(px,py)),depth=1.2 if n<20 else 1.09,
                              roll=lin(k,[(7,1.13),(9,-.48),(11,-.19)]),width=1.22,
                              mode=0 if n<20 else 2,minimum=-71. if n>=20 else -900)
            opt.update(steel=2 if n<20 else 1)
            if repair and n>=20:g=self.empty
        slope=lin(k,[(0,.402),(4,.592),(8,.685),(13,.72)])
        of=lin(k,[(0,.552),(3,.491),(6,.402),(8,.403),(10,.425),(14,.423),(26,.35)])
        if repair:of-=.058*S(8,14,k);slope-=.051*S(8,14,k)
        hit=intersection(a,b,of,slope)
        track=hit[0]
        if k<2:track=1.1
        if k==9 and not repair:track=min(.081,track)
        if k>=10:track=-.2
        opt.update(offset=of,gradient=slope,thick=.006+.008*S(1,8,k)+.042*S(10,23,k),
                   recoil=.009*S(4,10,k),front=float(track),halfStroke=1.,hilt=a,point=b)
        return act,g,opt
    def rise(self,f):
        opt=standard()
        if f<169:
            cam,act=self.original(f)
            return act,self.empty,opt
        k=f-169
        ns=[0,2,4,6,8,10,12,14,16,18,20,22,24,26]
        plume=[2,4,6,8,10,13,16,19,21]
        if k<len(ns):
            n=ns[k]
            name='cradle'
            roll=lin(k,[(0,-.153),(3,-.072),(7,.038),(11,-.004),(14,-.025)])
            z=lin(k,[(0,1.47),(3,1.32),(5,1.2),(8,1.061),(12,1.018),(14,.993)])
            cx=lin(k,[(0,.622),(3,.561),(6,.521),(9,.489),(12,.483)])
            cy=lin(k,[(0,.547),(3,.587),(6,.639),(9,.666),(12,.642),(14,.625)])
            cam=arcCam(cx,cy,z,roll,k<=5)
        elif k<len(ns)+len(plume):
            n=plume[k-len(ns)]
            name='plume'
            z=lin(k,[(13,1.),(15,.951),(17,.854),(19,.673),(22,.484)])
            cx=lin(k,[(13,.483),(16,.421),(19,.371),(22,.321)])
            cy=lin(k,[(13,.647),(16,.628),(19,.595),(22,.556)])
            cam=arcCam(cx,cy,z,-.016,False)
        else:
            name='weightless'
            n=[1,3,5,8,10,12,14,16,18,20,23,26,31,35,38][min(k-23,14)]
            cam=arcCam(.321+.013*S(22,36,k),.556-.006*S(22,36,k),.484-.126*S(22,35,k),-.016+.024*S(22,36,k),False)
        act=matte(self.s,self.lib.sample(self.s,name,n,self.refine),**cam)
        if k<6:return act,self.empty,opt
        hands={6:(458,225,142,197),7:(466,228,234,109),8:(576,229,356,44),9:(647,249,556,19),
                10:(729,257,739,0),11:(789,269,857,4),12:(806,285,933,23),13:(815,296,990,40)}
        gx,gy,px,py=hands.get(k,(815,296,990,40))
        a,b=tr(cam,(gx,gy)),tr(cam,(px,py))
        slope=lin(k,[(6,.33),(10,.366),(13,.408),(18,.575),(26,.693)])
        of=lin(k,[(6,.441),(7,.417),(8,.393),(9,.379),(12,.356),(14,.356),(18,.31),(23,.327),(32,.37)])
        hit=intersection(a,b,of,slope)
        track=hit[0] if k<13 else 1.18
        opt.update(offset=of,gradient=slope,thick=.006+.007*S(6,13,k)+.048*S(14,25,k),
                   recoil=.009*S(8,15,k),front=float(track),halfStroke=-1.,hilt=a,point=b)
        return act,self.empty,opt
    def arcBlade(self,act,cam,n,guard,tip,bank=0.,depth=1.,width=1.,grab=36.,gleam=0.,sweep=0.):
        g=self.gem.render(out(cam,guard),out(cam,tip),depth=depth,roll=bank,width=width,
                          minimum=-137.,gleam=gleam,sweep=sweep)
        v=np.subtract(tip,guard)
        return self.s.draw(shader('redeck.frag'),'reset',dict(cel=act,blade=g),
                        dict(center=cam['center'],mag=cam['scale'],roll=cam['roll'],pivot=guard,
                             rangePx=float(grab),drawing=n,axis=tuple(v/np.linalg.norm(v)),behind=1),'f2')

    def tidal(self,f):
        if f<183:
            act,g,opt=self.rise(f)
            if f==182:opt.update(front=.969)
            return act,g,opt
        k=f-182
        n=[0,2,4,6,8,11,13,15,18,21][min(k,9)]
        # Gold guard and polished continuation. The observed arm is our only reference for the pivot.
        beats={
            2:((798,321),(1031,204), .45,1.21,1.22,40),
            4:((780,334),(1058,317), .12,1.09,1.43,47),
            6:((728,306),(1014,399),-.16,1.04,1.45,41),
            8:((712,302),(974,437),-.33,1.05,1.38,37),
            11:((711,301),(967,442),-.38,1.05,1.35,37),
            13:((697,289),(947,448),-.28,1.08,1.29,33),
        }
        cam=arcCam(lin(k,[(0,.483),(3,.45),(8,.372),(15,.309),(23,.299)]),
                   lin(k,[(0,.625),(3,.609),(6,.59),(12,.568),(19,.551),(23,.547)]),
                   lin(k,[(0,.993),(2,.956),(4,.87),(6,.765),(10,.611),(14,.46),(19,.352),(23,.329)]),
                   -.025+.023*S(1,14,k),False)
        name='tidal'
        act=matte(self.s,self.lib.sample(self.s,name,n,self.refine),**cam)
        if n in beats:act=self.arcBlade(act,cam,n,*beats[n])
        opt=standard()
        opt.update(offset=.356-.07*S(1,9,k)+.075*S(10,23,k),gradient=.408+.215*S(0,19,k),
                   thick=.013+.023*S(1,10,k)+.084*S(9,22,k),recoil=.009+.009*S(1,13,k),
                   front=1.15,halfStroke=-1.)
        return act,self.empty,opt
    def frame(self,f,route,actorPass=0):
        s=self.s
        act,b,opt=getattr(self,route)(f)
        sky=field(s,f-175,0,trailGain=.86,shutter=.69,clockStars=.006*(f-175),
                  pole=(.661+.077*(1.-S(169,191,f)),.68+.14*(1.-S(163,192,f))))
        s.draw(shader('blackcut.frag'),'bare',dict(sky=sky,cel=act,cutSteel=b),
                 dict(actorPass=actorPass,**opt))
        return s.pixels('bare')

def trial(a):
    folder=new(a.folder)
    s=Scout(size(a.width),a.refine)
    try:
        with ExitStack() as stack:
            for route in a.routes:
                shots=[]
                with writer(folder/(route+'.mp4'),s.s.size) as put:
                    for f in range(a.start,a.stop):
                        img=s.frame(f,route,a.bare)
                        put(img)
                        if f%a.step==0:shots.append((f,fit(img,(320,180))))
                board(folder/(route+'.jpg'),shots,320,5)
    finally:s.close()

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('folder')
    p.add_argument('routes',nargs='+')
    p.add_argument('--width',type=int,default=1024)
    p.add_argument('--start',type=int,default=164)
    p.add_argument('--stop',type=int,default=190)
    p.add_argument('--refine',type=float,default=0.)
    p.add_argument('--bare',type=int,default=0)
    p.add_argument('--step',type=int,default=1)
    trial(p.parse_args())
