"""24 fps camera. Keep every v302 exposure. Share the rift's optics, lake, animation cels and spray."""
from study import O,R,files
import av,sys
from pathlib import Path
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent/'rift'))
from opal import *
cv.setNumThreads(3)
def script(name):return str(HERE/name)
def remount(s,profile=None):
    # Swap only the inner plane and the time at which the far side starts transmitting light.
    baseShader=Path(shader('redsky.frag')).read_text('utf8')
    code=baseShader.replace('void main(){','uniform float realShot;\nuniform sampler2D gilded;\n'+Path(script('city.glsl')).read_text('utf8')+'\nvoid main(){')
    code=code.replace('realm==0?heatDusk(m,dv):abyssal(m)','capital(m)').replace('197.,203.,j','178.,189.,realShot').replace('198.,201.,j','179.,185.,realShot')
    assert 'capital(m)' in code
    if profile:code=profile(code)
    sky=O/'vault.frag'
    sky.write_text(code,'utf8')
    render=s.draw
    def draw(program,target,inputs,params,dtype='f1'):
        if program==shader('redsky.frag'):
            params=dict(params,realShot=float(params['realFrame']))
            inputs=dict(inputs,gilded='v001/art/aurora.png')
            program=str(sky.resolve())
        return render(program,target,inputs,params,dtype)
    s.draw=draw

def optics(t):
    # Separate clocks. The first amber leak is a few frames after the horizontal stroke.
    c=lambda a,b:S(a,b,t)
    cut=.0037+.026*c(176,197)+.069*c(186,228)+.144*c(222,255)
    dawn=.0004+.012*c(178,193)+.077*c(184,228)+.103*c(220,246)+.141*c(239,269)
    return dict(aRadius=cut,bRadius=dawn*c(177,182),shiftB=.001+.008*c(180,215)+.009*c(214,228)-.037*c(234,266),
        distantLeft=.053-.47*c(177,202)-.39*c(199,254),distantRight=.055+.763*c(177,208)+.39*c(200,256),
        nick=c(242,266),gainDusk=(.6+.32*c(180,229)+.19*c(234,274))*c(177,183),
        heatIn=.29*c(178,204)+.61*c(203,240),core=.064*c(177,196)+.109*c(218,258),
        depthLight=.39,beam=.22,firstGlow=c(177,185))

class Gate(Ember):
    def __init__(self,w):
        super().__init__(size(w),.88)
        remount(self.s,getattr(self,"profile",None))
    def passage(self,f,opts):
        cfg=super().passage(f,opts)
        cfg.update(optics(f))
        if f<229:
            cfg.update(bRadius=cfg['bRadius']*.78,core=.045)
        return cfg
    def entry_horizon(self,n):
        return 1.36-.465*S(101,120,n)

    def entry(self,n,rgba):
        t=n+75
        cfg=self.relight(max(140,t))
        cfg.update(optics(t))
        c=lambda a,b:S(a,b,n)
        # follow the roll across the horns. local sweep passes the pupil before the distant front starts
        roll=1.67*c(53,63)+1.7*c(66,81)+1.25*c(83,98)
        line=lin(n,[(98,.72),(99,.57),(100,.394),(101,.334),(102,.362),(104,.366),(105,.355),(111,.36),(120,.369)])
        slope=lin(n,[(98,-.159),(99,.077),(100,.191),(101,.351),(102,.414),(104,.418),(105,.335),(110,.39),(120,.549)])
        cfg.update(reachR=lin(n,[(99,-.035),(100,.203),(101,.634),(102,.977),(103,1.3)]),
            slope=slope,centerY=line,leftEnd=-1.4,rightEnd=1.35,pole=(.58+.223*c(53,98)-.147*c(99,119),.483+.36*c(57,99)-.179*c(101,120)),
            horizon=self.entry_horizon(n),sheetTilt=.37+.325*c(52,94)+.083*c(100,119),
            phaseTilt=1.35+roll-3.14159,trailGain=.21+1.23*c(43,93)+.18*c(97,109),
            nightStrength=.86+.125*c(66,100),shutter=.019+.95*c(46,95),
            distortion=.33*c(99,105)+.37*c(102,121),clockStars=(n-100)*.006,
            peel=c(100,118),lip=c(100,118),model=20)
        actor=self.s.update('v302',rgba)
        vault=self.ocean.paint(t,actor=None,**cfg)
        pts=[(0,.281,.417),(3,.268,.47),(6,.217,.61),(9,.158,.825),(11,.085,.936),(14,-.03,1.035),(19,-.22,1.09),
             (42,-.066,.787),(45,.067,.693),(48,.197,.645),(51,.323,.644),(54,.331,.69),(58,.464,1.07),
             (90,.21,.644),(97,.208,.665),(102,1.,.157),(104,.98,.17),(105,.831,.243),(120,.826,.235)]
        xy=tuple(lin(n,[(p[0],p[k]) for p in pts]) for k in [1,2])
        if n<45:
            line=lin(n,[(17,1.18),(21,.934),(24,.735),(27,.66),(31,.56),(35,.61),(43,.77)])
            slope=.062*(1.-c(23,29))
        cel=self.s.draw(script('cel.frag'),'relit',dict(vault=vault,person=actor,galaxy='v001/art/vesper.png'),
            dict(n=float(n),glint=xy,angle0=-.411+.007*n,beamY=line,grad=-slope),'f2')
        self.s.draw('finish.frag','proof',dict(source=cel),dict(exposure=.994,amount=.095,vignette=.178,fringe=.00024,clock=n,bleach=0.))
        return self.s.pixels('proof')
def rush(width=768,only=False,gate=Gate,actor=None):
    r=gate(width)
    pairs=[]
    snaps=[0,5,8,10,12,16,21,24,29,33,37,46,51,58,62,70,75,81,88,94,98,99,100,101,102,104,105,109,114,120,206,213,220,228,229,235,240,249,256,267,276,282,290,293]
    try:
        with ExitStack() as ctx:
            if not only:put=ctx.enter_context(writer(O/('sky.mkv' if width==1920 else 'test.mp4'),r.s.size))
            c=ctx.enter_context(av.open(str(actor or O/'actor.mkv')))
            c.streams.video[0].thread_type='AUTO'
            for n,fr in enumerate(c.decode(video=0)):
                if only and n not in snaps:continue
                im=r.entry(n,fr.to_ndarray(format='rgba'))
                if not only:put(im)
                if n in snaps:pairs.append((n,fit(im,size(512))))
            print('sky',flush=True)
            for f in range(206,294):
                if only and f not in snaps:continue
                im=r.frameAt(f)
                if not only:put(im)
                if f in snaps:pairs.append((f,fit(im,size(512))))
        board(R/'take.jpg',pairs[:24],304,4)
        board(R/'release.jpg',pairs[24:],352,4)
    finally:r.close()
if __name__=='__main__':rush(int(sys.argv[1]),'test' in sys.argv)
