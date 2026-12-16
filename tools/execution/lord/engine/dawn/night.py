"""Celestial timing and projection. The mirror samples ahead, the split itself stays dark."""
from cinema import Studio, SRC, WORK, cv,np,writer,ffrun,board,still,smooth as S,lin,spline
from firmament import Firmament
from pathlib import Path
import math,argparse

def phys(f):
    return dict(age=f,crack=S(-.64,2.,f),heat=S(19.,42.,f),
                opening=lin(f,[(-1,0),(1,.0002),(7,.003),(19,.017),(26,.032),(34,.058),(48,.136),
                               (58,.236),(69,.431),(80,.686),(88,.87),(97,1.27),(109,1.98)]),
                last=S(87.,103.,f),sunFlash=S(54,94,f),pulse=S(85.,100.,f))

def optic(f,variant=1.):
    t=S(-128,-13,f)
    flick=S(-4.,4.,f)
    zoom=lin(f,[(-32,1.46),(-8,1.42),(-2,1.39),(2,1.32),(8,1.205),(16,1.063),(26,1.01),
                 (54,1.001),(68,.97),(88,.921),(102,.902)])
    # Hermite ramp, then coast, then deceleration. Preserve continuous angular velocity.
    x=min(1.,max(0.,(f+128.)/115.))
    angle=.0018*f+115.*.029*(x**3-.5*x**4-.5)+.029*max(0,f+13.)
    z=max(0.,min(1.,(f-25.)/75.))
    angle-=.018*75.*(z**3-.5*z**4)
    return dict(time=f/24.,angle=angle+.51,shutter=.007+(1.017+.23*variant)*t*(1.-.34*S(29,102,f)),
                horizon=1.11-.356*S(2.,23.,f)-.038*S(43.,100.,f),
                turn=.022*(1.-S(-1,23,f))-.01*S(22,87,f),
                zoom=zoom,slope=.337-.025*S(22.,89.,f),emphasis=.46+.35*S(-1,22,f),
                pole=(.664-.048*S(-5.,87.,f),.647+.026*S(6.,35.,f)),
                fracture=(.513,.525-.177*S(0.,26.,f)-.017*S(27.,82.,f)),
                shift=(.018*S(13.,79.,f),-.007*S(20.,80.,f)),flare=S(-1.6,0.,f)*S(3.,0.,f)*.81,
                spiral=.23+.61*variant,sail=.785+.24*variant,deepScale=.73+.07*S(33,94,f),
                city=(.59+.042*S(29.,97.,f),.491-.068*S(33.,97.,f)),scenario=variant,
                advance=15*S(2.,10.,f)*S(75.,35.,f))

class Night(Firmament):
    shader='cloven.frag'
    pool='tarn.frag'
    def paint(self,f,variant=1.,**opts):
        params=dict(day=0.,swell=0.,speed=0.,tempest=0.,beacon=0.,depthPass=0.,accel=0.,**optic(f,variant))
        params.update(opts)
        if getattr(self,'arc',0)>=105 and -36.<f<30.:
            from overcrank import faster
            faster(params,f,self.arc)
        advance=params.pop('advance')
        def sel(target,frame,flash):
            return self.s.draw(self.shader,target,self.sources,{**phys(frame),**params,'flare':flash},'f2')
        view=sel('sky',f,params['flare'])
        if params['horizon']>=1.01:return view
        reflection=view if advance<.01 else sel('mirror',f+advance,0)
        water=dict(wave=0.,center=(.5,.83),ripple=0.,mirror=1.72,offset=.005)
        return self.s.draw(self.pool,'tarn',dict(sky=view,future=reflection),{**water,**phys(f),**params},'f2')

def trial(args):
    folder=Path(args.dest)
    folder.mkdir(exist_ok=False,parents=True)
    s=Studio(args.width,args.width*9//16)
    scene=Night(s)
    cuts=[-3,5,12,19,24,30,36,44,52,58,64,69,75,82,87,92,97,101]
    for variant,name in [(0,'shell'),(1,'whorl')]:
        stills=[]
        def shot(f):
            frame=scene.finish(scene.paint(f,variant),f,amount=.157,vignette=.31)
            if f in cuts:
                still(folder/name/f'{f:03}.png',frame)
                stills.append((f,frame))
            return frame
        if args.stills:
            for f in cuts:shot(f)
        else:
            with writer(folder/(name+'.mp4'),s.size) as push:
                for f in range(-17,103):push(shot(f))
        board(folder/(name+'.jpg'),stills,350,3)
    if not args.stills:
        ffrun('-i',folder/'shell.mp4','-i',folder/'whorl.mp4','-filter_complex','[0][1]hstack=inputs=2[v]',
              '-map','[v]','-c:v','libx264','-crf','14',folder/'side.mp4')

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('dest')
    p.add_argument('--width',type=int,default=960)
    p.add_argument('--stills',action='store_true')
    trial(p.parse_args())
