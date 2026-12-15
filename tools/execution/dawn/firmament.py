"""A moving vault, the slit and its premature reflection. Standalone photography tests."""
import argparse
import math
from cinema import SRC, WORK, Studio, board, still, writer, smooth as S, spline, lin, ffrun

def vault_params(age, test=0):
    # First pass. Also used before the strike for quiet rotation.
    tension=S(-92,-5,age)
    angle=age*.014+min(age,0)*.013*tension
    if age<0:
        x=min(1,max(0,(age+92)/92))
        angle=.003*age+2.37*(x*x*x-.5*x*x*x*x-.5)
    def phys(frame):
        energy=S(12.,40.,frame)
        spent=S(68,84,frame)
        return dict(age=frame,crack=S(-.8,3.,frame),heat=energy,
                    opening=lin(frame,[(0,0.),(6,.023),(12,.041),(23,.1),(35,.187),(47,.38),(60,.59),(73,.91),(83,1.5),(89,2.)]),
                    last=spent)
    values=dict(time=age/24.,angle=angle,shutter=.005+tension*(.98-.52*S(4,80,age)),
                horizon=.732+.112*(1.-S(-8,22,age))-.036*S(30,78,age),
                turn=.038*(1.-S(0,22,age))-.013*S(10,66,age),
                zoom=1.04+.26*(1.-S(-3,19,age))-.10*S(11,81,age),
                slope=.355,emphasis=.88,scenario=float(test),flare=.56*S(-3,0,age)*S(4,0,age),
                pole=(.625,.683),fracture=(.525,.361),shift=(.036*S(0,80,age),-.021*S(0,80,age)))
    return values,phys

class Firmament:
    def __init__(self,studio):
        self.s=studio
        self.sources=dict(nightTex='v001/art/vesper.png',cloudTex='v001/art/aurora.png')
    def paint(self,age,test=0,**options):
        opts,phys=vault_params(age,test)
        opts.update(options)
        advance=options.get('advance',13*S(-.2,6,age)*S(69,30,age))
        def sky(layer,t,flash):
            return self.s.draw('vault.frag',layer,self.sources,{**phys(t),**opts,'flare':flash},'f2')
        view=sky('sky',age,opts['flare'])
        if opts['horizon']>=1.01:return view
        reflected=view if advance<.01 else sky('mirror',age+advance,0.)
        water=dict(wave=0.,center=(.5,.83),ripple=0.,mirror=1.85,offset=.005)
        return self.s.draw('tarn.frag','tarn',dict(sky=view,future=reflected),{**water,**phys(age),**opts},'f2')
    def finish(self,scene,age,**opts):
        self.s.draw('finish.frag','final',dict(source=scene),dict(dict(exposure=1.,amount=.23,
                    vignette=.42,clock=age,fringe=.0015,bleach=0.),**opts))
        return self.s.pixels('final')

def study(args):
    folder=Path(args.dest)
    folder.mkdir(exist_ok=False,parents=True)
    s=Studio(args.width,args.width*9//16)
    world=Firmament(s)
    cuts=[-24,-4,0,4,11,17,22,33,44,53,66,72,78,82,85]
    for k,label in enumerate(['arcade','ember']):
        stills=[]
        def render(f):
            frame=world.finish(world.paint(f,k),f)
            if f in cuts:
                still(folder/label/f'{f:03}.png',frame)
                stills.append((f,frame))
            return frame
        if args.stills:
            for f in cuts:render(f)
        else:
            with writer(folder/(label+'.mp4'),s.size) as push:
                for f in range(-30,87):push(render(f))
        board(folder/(label+'.jpg'),stills,384,3)
    if not args.stills:
        ffrun('-i',folder/'arcade.mp4','-i',folder/'ember.mp4','-filter_complex',
              '[0:v][1:v]hstack=inputs=2[v]','-map','[v]','-c:v','libx264','-crf',14,folder/'proof.mp4')

if __name__=='__main__':
    from pathlib import Path
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('dest')
    p.add_argument('--width',type=int,default=960)
    p.add_argument('--stills',action='store_true')
    study(p.parse_args())
