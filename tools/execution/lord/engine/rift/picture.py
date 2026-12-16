"""Cinematography for the revision. Each actor cue owns its source negative, lens and exposure."""
from leading import *
from ocean import Ocean
from light import light
from cornea import echo,closer
from sweep import nearer
from silver import roll as silver

def weather(f,grade):
    s=lambda a,b:S(a,b,f)
    if grade==0:return {}
    h=s(206,235)
    c=s(228,265)
    ignition=s(198,203)
    late=s(249,275)
    peak=s(261,269)
    cfg=dict(
        core=.47*c+.234*peak,
        heatIn=.83*h+.16*c,
        beam=.22+.31*peak,
        gainDusk=ignition*(.29+.231*h+.177*c+.267*late),
        thickness=.736,
        bRadius=.006*ignition+.043*s(208,229)+.105*s(221,251)+.179*s(243,268),
        distantLeft=.21-.308*s(199,218)-.382*s(209,241)-.261*s(233,268),
        distantRight=.22+.418*s(199,218)+.616*s(204,248),
        shiftB=.018*s(196,208)+.029*s(211,227)-.058*s(232,269),
        aRadius=.004+.008*s(174,182)+.076*s(181,205)+.058*s(201,230)+.101*s(218,248),
        trailGain=1.001+.38*s(154,174)-.089*s(185,204)-.381*s(221,269),
        nightStrength=.875+.147*s(143,174)-.127*s(183,202)-.22*c,
        curl=.91,
        pole=(.762-.087*s(170,205)-.015*c,.848-.131*s(175,205)-.027*s(229,267)))
    if grade>1:
        cfg.update(sector=0,kind=3,beam=.094+.26*late,model=6,curl=.88,
            gainDusk=ignition*(.357+.252*h+.261*c+.214*late),
            peakX=.667-.066*s(232,270),nightStrength=1.08-.135*s(184,207)-.109*c)
    return cfg

def closeup(f,n):
    cam=camera(f-176,'answer',n,151)
    guide=dict(shift=(.096,-.025),turn=-.038,zoom=1.59)
    closer(cam,guide,f-176,n,156)
    return cam

class Camera(Leading):
    fieldClass=Ocean
    def __init__(self,res,refine=0.,style=1,route='edge'):
        super().__init__(res,refine)
        self.grade=style
        self.route=route
        self.ocean=self.fieldClass(self.s)
    def relight(self,f):
        return weather(f,self.grade)
    def subject(self,f):
        self.lens0={}
        if f<170:
            self.lens0,act=self.original(f)
            return act,{}
        if f<206:
            act,b,opts=getattr(self,self.route)(f)
            if opts['steel']:
                act=self.s.draw(shader('blackcut.frag'),'only',dict(sky=self.empty,cel=act,cutSteel=b),
                           dict(actorPass=2,**opts),'f2')
            return act,opts
        if f<229:
            n=ORDER[f].source
            self.lens0=closeup(f,n)
            return matte(self.s,self.old.seek('answer',n),**self.lens0),{}
        return self.after(f),{}
    def after(self,f):
        # The second view opens on the back and not the tip of the sword.
        cam=lens(f,[(229,.282,.529,.794,-.02),(233,.297,.535,.711,-.011),
                   (241,.316,.546,.592,.009),(250,.341,.532,.477,.014),(259,.354,.503,.37,.024),
                   (264,.362,.49,.316,.025),(268,.369,.499,.347,.014),(276,.372,.494,.427,.018),
                   (279,.363,.488,.476,.026)])
        self.lens0=cam
        if f<260:return self.rig('fathom',round(lin(f,[(229,15),(242,29),(252,41),(260,54)])),cam)
        return self.rig('downdraught',round(lin(f,[(260,0),(264,3),(268,8),(276,17),(279,23)])),cam)
    def passage(self,f,opts):
        cfg=self.relight(f)
        if self.route in ('intact','edge','skim','skim2','keelhaul','helix','spindrift') and 170<=f<=188:
            cfg.update(reachR=opts['front'])
            if opts['front']>0:cfg.update(slope=opts['gradient'],centerY=opts['offset'])
        if 206<=f<229:
            t=S(206,228,f)
            cfg.update(centerY=.624-.415*t,slope=.535,pole=(1.172,.957-.136*t),horizon=1.307,
                       peakX=.819,firstGlow=.427,nightStrength=.795,trailGain=.75)
        return cfg
    def shade(self,f,act,bg,cfg):
        cam=self.lens0
        s=self.s
        key=cfg['epicenter']
        if f<170:
            c=ORDER[f]
            name,n=c.shot,c.source
            d=nearer(c.cel,name,n,cam) if name=='sail' else dict(
                age=f-176,direct=.074,film=1.,focus=tr(cam,(464,146)),shade=.082)
            d.update(cue=f-176,clarity=1.,penumbra=1.,veil=1.)
            if name=='sail':
                d.update(focus=tr(cam,(lin(n,[(2,491),(5,515),(11,546),(16,490)]),143)))
            lit=light(s,bg,act,**d)
            if name=='sail':lit=silver(s,bg,act,lit,d,cam,c.cel,n,156)
            return lit
        if f<206:
            turn=S(170,177,f)
            dark=S(177,201,f)
            point=S(198,205,f)
            d=dict(clarity=1.,film=1.,kick=.137*S(177,170,f),key=key,
                   relief=.90-.41*dark,direct=.071+.137*point,shade=.026+.089*dark,
                   age=f-176,backlight=.064+.196*dark,skylight=.068-.055*turn,focus=(.595,.342))
            return light(s,bg,act,**d)
        if f<229:
            n=ORDER[f].source
            d=nearer(f-176,'answer',n,cam)
            lit=light(s,bg,act,**d)
            return echo(s,lit,act,bg,cam,f-176,n,156)
        heat=S(229,265,f)
        br=S(253,273,f)
        d=dict(film=1.,clarity=1.,age=f-176,direct=.17+.38*heat+.32*br,skylight=.036,
               backlight=.26+.439*heat+.092*br,shade=.054,relief=cam['scale']+.046,
               key=key,warm=.19+.489*heat,focus=cam['center'])
        return light(s,bg,act,**d)
    def develop(self,f,lit):
        return self.s.draw('finish.frag','printR2',dict(source=lit),
                    dict(exposure=1.,amount=.181,vignette=.262,fringe=.00106,clock=f,bleach=0.))
    def scene(self,f,dry=False):
        s=self.s
        act,cut=self.subject(f)
        if dry:
            light(s,self.empty,act,raw=True)
            return s.pixels('lit')
        cfg=self.passage(f,cut)
        bg=self.ocean.paint(f,actor=act,**cfg)
        lit=self.shade(f,act,bg,self.ocean.config(f,**cfg))
        self.develop(f,lit)
        return s.pixels('printR2')

def render(args,Build=Camera):
    folder=new(SCRATCH/args.folder if '/' not in args.folder else args.folder)
    print('Reel',folder)
    rig=Build(size(args.width),args.sharp,args.style,args.route)
    pairs=[]
    try:
        with ExitStack() as series:
            if not args.stills:
                put=series.enter_context(writer(folder/('dry.mp4' if args.dry else 'sky.mp4'),rig.s.size))
            indices=args.frames if args.stills else range(args.start,args.end)
            for f in indices:
                result=rig.scene(f,args.dry)
                if not args.stills:put(result)
                if f in args.frames:pairs.append((f,result))
        if pairs:board(folder/'strip.jpg',pairs,args.small,args.cols)
    finally:rig.close()

def flags():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('folder')
    p.add_argument('frames',nargs='*',type=int)
    p.add_argument('--style',type=int,default=1)
    p.add_argument('--route',default='edge')
    p.add_argument('--stills',action='store_true')
    p.add_argument('--dry',action='store_true')
    p.add_argument('--sharp',type=float,default=0.)
    p.add_argument('--start',type=int,default=157)
    p.add_argument('--end',type=int,default=280)
    p.add_argument('--width',type=int,default=1024)
    p.add_argument('--small',type=int,default=312)
    p.add_argument('--cols',type=int,default=4)
    return p.parse_args()
if __name__=='__main__':render(flags())
