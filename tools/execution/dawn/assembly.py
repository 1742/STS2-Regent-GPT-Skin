"""Camera and editorial tests for the central gesture. Offline, 24p."""
import argparse,math
from contextlib import ExitStack
from pathlib import Path
from cinema import HERE,SRC,WORK,Studio,board,still,writer,smooth as S,spline,lin,ffrun,cv,np
from plateset import Rushes,matte
from firmament import Firmament
from light import light

def beats(cues):
    return [(name,f) for name,frames in cues for f in frames]

# Camera ages are relative to the instant of division.
def sequences(choice=0):
    launch=[
        ('draw',[0,1,2,3,5,7,10,18]),
        ('cast',[0,1,2,3,4,6,8,12,17,21]),
        ('orbit',[2,3,5,7,9,11,14,17,20,22,24,26,28,30,32,34,36,38])]
    if choice==1:launch[1]=('flight',[1,5,9,10,12,14,16,18,24,32,38])
    # Hide clipped toes on the first trial at the insert.
    after=beats([('tide',[0,1,2,3,4,5]),('answer',list(range(22))+[23,25,27,29,32,35,38]),
                 ('tide',list(range(30,56)))])
    combined=beats(launch)+after
    return {i-10:p for i,p in enumerate(combined)}

def stage(age,name,f):
    k=S(4,14,age)
    zoom=lin(age,[(-14,1.15),(-6,1.1),(-2,1.10),(1,1.059),(5,1.025),(11,1.01),
                  (15,.962),(18,.754),(21,.597),(25,.477),(32,.397),(42,.37),(59,.331),(74,.31),(86,.305)])
    center=(.5-.128*S(9,39,age),.5+.12*S(12,22,age)-.164*S(22,80,age))
    angle=lin(age,[(-14,-.03),(-4,0.),(1,.018),(5,0.)])
    if name=='answer':
        zoom=1.08+.093*S(29,57,age)
        center=(.49-.054*S(29,59,age),.508+.036*S(30,55,age))
        angle=-.017
    return dict(scale=zoom,center=center,roll=angle)

def environment(age,name,f,stage):
    if name=='answer':
        return dict(zoom=1.76,horizon=1.27,turn=-.12,emphasis=.37,fracture=(.45, .69-.58*S(29,63,age)),shift=(.1,.01))
    return dict(fracture=(.525,.487-.137*S(-2,25,age)),emphasis=.42+.46*S(-2,22,age),
                horizon=1.13-.395*S(3,26,age)-.03*S(34,82,age))

def lantern(age,name,f,camera):
    energy=S(11.,48.,age)
    blast=S(67,86,age)
    scales=dict(direct=.63*energy+.73*blast,kick=S(-6,-.5,age)*S(7,0,age),
                backlight=.71*energy+.28*blast,relief=min(1.,camera['scale']+.035),
                warm=.41*energy,focus=(.36,.26))
    if name=='answer':
        scales.update(backlight=.0,direct=.24+.22*energy,under=.92,
                       band=.86-.88*S(29,55,age),warm=.0,focus=(.57,.39))
    return scales

def study(args):
    folder=Path(args.dest)
    folder.mkdir(exist_ok=False,parents=True)
    s=Studio(args.width,args.width*9//16)
    world=Firmament(s)
    takes=Rushes(s,args.sharpen)
    panels=[]
    timeline=sequences(args.variant)
    with ExitStack() as stack:
        show=stack.enter_context(writer(folder/'preview.mp4',s.size))
        clean=stack.enter_context(writer(folder/'acting.mp4',s.size))
        compare=stack.enter_context(writer(folder/'compare.mp4',(s.size[0]*2,s.size[1])))
        for age,(name,f) in timeline.items():
            cam=stage(age,name,f)
            env=environment(age,name,f,cam)
            bg=world.paint(age,**env)
            act=matte(s,takes.seek(name,f),**cam)
            lit=light(s,bg,act,**lantern(age,name,f,cam))
            final=world.finish(lit,age)
            show(final)
            plain=light(s,bg,act,raw=True)
            raw=world.finish(plain,age,vignette=0.,amount=0.,fringe=0.)
            clean(raw)
            compare(np.hstack([raw,final]))
            if age%5==0 or -5<=age<=4:
                still(folder/'stills'/f'{age+10:03}.png',final)
                panels.append((f'{age} {name} {f}',final))
    takes.close()
    board(folder/'cut.jpg',panels,320,4)
    ffrun('-i',folder/'compare.mp4','-vf','setpts=3*PTS','-r','24','-c:v','libx264','-crf','13',folder/'slow.mp4')
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('dest')
    p.add_argument('--width',type=int,default=960)
    p.add_argument('--variant',type=int,default=0)
    p.add_argument('--sharpen',type=float,default=0)
    study(p.parse_args())
