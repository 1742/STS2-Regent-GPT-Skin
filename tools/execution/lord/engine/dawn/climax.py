"""The moving blade, delayed light and answering wind, timed from the cut at t=0."""
from cinema import Studio, SRC, WORK, HERE, lin, spline, smooth as S, writer, board, still, ffrun, np, cv
from assembly import beats
from night import Night,optic
from plateset import Rushes,matte
from light import light
from contextlib import ExitStack
import argparse,math
from pathlib import Path

def tracking(cam,xy):
    x,y=xy
    a=cam.get('roll',0.)
    k=cam.get('scale',1.)
    c,s=math.cos(a),math.sin(a)
    dx,dy=x-512,y-288
    return (cam['center'][0]+(dx*c-dy*s)*k/1024, cam['center'][1]+(dx*s+dy*c)*k/576)

def iris(frame):
    # Centroid of the dark slit in the ungraded FFV1.
    pts=[(651,256)]*3+[(644.7,223.3),(637.9,206.4),(628.4,194.4),
        (615.5,179.8),(605.8,172.),(598.4,166.8),(588.5,161.4)]
    return pts[min(frame//2,len(pts)-1)]

def stroke():
    ages=beats([('draw',[0,1,2,3,5,8,17]),('flight',[2,6,8,10,12,14,16,18,21,24,28,34,38]),
        ('orbit',[2,3,5,7,8,10,12,14,17,20,22,24,26,28,30,34,38]),('breath',range(5)),
        ('answer',[0,2,3,4,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,22,25,30,38]),
        ('breath',range(5,56))])
    return {i-12:c for i,c in enumerate(ages)}

def lens(f,name,n):
    if name=='answer':
        turn=-.037+.065*S(31,58,f)
        z=1.104+.144*S(29,57,f)
        return dict(roll=turn,scale=z,center=(.45-.041*S(30,55,f),.52+.075*S(30,55,f)))
    if f>=53:
        z=.29+.52*(1.-S(46,80,f))+.02*S(76,86,f)+.074*S(87,105,f)
        return dict(roll=-.013+.031*S(53,89,f),scale=z*1.24,
                    center=(.31+.088*S(53,86,f),.565-.099*S(55,87,f)+.008*S(93,103,f)))
    z=lin(f,[(-15,1.062),(-9,1.184),(-5,1.23),(-2,1.177),(0,1.083),(3,1.055),(8,1.018),
            (13,1.006),(16,.942),(17,.856),(18,.74),(19,.661),(20,.586),(21,.517),(22,.467),
            (23,.43),(24,.411),(25,.398),(27,.376),(30,.362)])
    angle=lin(f,[(-12,-.036),(-8,-.056),(-2,.054),(1,.01),(4,0.),(17,0.),(23,-.015)])
    cx=lin(f,[(-12,.49),(-7,.525),(-1,.466),(4,.494),(12,.503),(18,.424),(22,.37),(30,.335)])
    cy=lin(f,[(-12,.512),(-6,.558),(-3,.55),(0,.52),(6,.502),(13,.501),(17,.585),(19,.593),(25,.577),(30,.56)])
    if name=='breath':z*=1.24
    return dict(roll=angle,scale=z,center=(cx,cy))

def exposure(f,name,n,camera,test,retime):
    t=f if f<30 else f-retime*S(28.,59.,f)*S(93.,60.,f)
    attrs=dict(opal=1.,deepScale=.84,city=(.59,.473-.068*S(33.,97.,t)))
    # Place the first blade line at its measured endpoint, delay the slit's actual growth.
    attrs.update(slope=.302+.067*S(0.,8.,f)-.045*S(17.,90.,f),
                 fracture=(.508,.491-.194*S(.3,24.,f)+.031*S(30.,81.,f)),
                 flare=S(-.5,.56,f)*S(3.4,1.,f)*.92,
                 horizon=1.06-.321*S(2.,19.,f)-.022*S(35.,87.,f))
    if name=='answer':
        attrs.update(fracture=(.48,.64-.43*S(29.,57.,f)),horizon=1.25,
                     shift=(.096,-.025),zoom=1.59,turn=-.038,emphasis=.31,slope=.346,
                     city=(.855,.351),deepScale=1.75)
    if f>=53:
        attrs.update(zoom=1.026+.139*(1.-S(49.,76.,f))-.112*S(57.,94.,f),
                     shift=(-.03+.051*S(47.,83.,f),.009),
                     horizon=.773-.063*S(48,81,f))
    if f<=-1:
        attrs.update(shift=(-.133*(1.-S(-11.,0.,f)),-.048*(1.-S(-14.,0.,f))),
                     turn=-.158*(1.-S(-8.,0.,f))+.022)
    return t,attrs

def tone(f,name,n,camera):
    energy=S(14.,58.,f)
    blast=S(66,98,f)
    flash=S(-6,1,f)*S(6,1.3,f)
    scales=dict(age=f,direct=.37*energy+.48*blast,kick=flash,
                backlight=.46*energy+.39*blast,relief=min(1.,camera['scale']+.065),
                film=1.,warm=.49*energy,focus=(.384,.257),shade=.07+.047*energy)
    if name=='answer':
        scales.update(direct=.37+.31*S(37.,59.,f),under=1.,backlight=.0,
                      eyeSize=camera['scale']*.059,eyetilt=-.22+.71*S(36.,50.,f),
                      band=.973-1.11*S(28.,52.,f),warm=.0,focus=tracking(camera,iris(n)),
                      glimmer=S(39.,44.,f)*S(52.,45.,f)*.962+.28*S(42.,46.,f),
                      key=(.922,.59-.438*S(32,54,f)))
    if name=='flight' and n>=10:
        samples=[(10,688,357),(12,713,300),(14,726,248),(16,716,207),
                 (18,706,181),(20,698,172),(22,685,164),(38,685,164)]
        x,y=(lin(n,[(p[0],p[a]) for p in samples]) for a in (1,2))
        slope=lin(n,[(10,.0),(12,-.105),(14,-.22),(16,-.30),(18,-.344),(24,-.412)])
        scales.update(guard=tracking(camera,(x,y)),point=tracking(camera,(x+501,y+501*math.tan(slope))),
                      blade=S(-4,0,f)*S(5,1,f)*.94)
    return scales

def shot(s,world,takes,f,name,n,variant=.865,retime=9,clean=False,surge=0.,trial=0):
    cam=lens(f,name,n)
    t,opts=exposure(f,name,n,cam,variant,retime)
    if surge>0.:
        opts.update(day=min(1.,surge),sail=.967-.175*S(75.,101.,f))
    if trial:
        import sweep
        cam=sweep.camera(f,name,n,trial)
        t,opts=sweep.changed(f,name,n,cam,trial)
        if name=='answer' and trial>=122:
            from cornea import closer
            closer(cam,opts,f,n,trial+5)
    bg=world.paint(t,variant,**opts)
    act=matte(s,takes.seek(name,n),**cam)
    if trial>=110 and name=='breath':
        from hold import paint
        act=paint(s,act,cam,n,trial+5)
        if trial>=128 and 10<=n<22:
            from freehand import hand
            act=hand(s,act,cam,n,trial+5)
    if trial>=75 and f<=2:
        from through import drill
        act=drill(s,takes,act,cam,name,n,trial+5)
    settings=tone(f,name,n,cam)
    if trial:settings=sweep.nearer(f,name,n,cam)
    if trial>=7:
        import herald
        if 17<=f<30:bg=herald.reflection(s,bg,act,cam,f,opts)
    if f>=53 and surge>0.:
        cx,cy=opts['city']
        sun=cx,cy-(.03+.034*S(50.,100.,t))*opts['deepScale']
        from deluge import jet
        spray,controls=jet(s,world,takes,f,trial)
        bg=s.draw('wellspring.frag','twin',dict(china=bg,actor=act,**spray),
                  dict(sun=sun,horizon=opts['horizon'],age=f,style=surge,surge=1. if trial>=8 else 0.,
                  shore=opts['horizon']+.053 if trial<7 else herald.footlight(cam,f,opts),crown=cam['center'],**controls),'f2')
        settings.update(key=sun,direct=settings['direct']+.19*S(86.,99.,f))
    if trial>=27 and f<=0:
        settings.update(cue=f,penumbra=S(0.,-8.,f),clarity=1.,veil=float(trial>=28))
        if name=='sail':
            iris_x=lin(f,[(-12,456),(-9,498),(-7,539),(-6,482),(-3,390),(-2,434)])
            settings.update(focus=tracking(cam,(iris_x,143)))
    lit=light(s,bg,act,**settings)
    if trial>=120 and name=='answer':
        from cornea import echo
        lit=echo(s,lit,act,bg,cam,f,n,trial+5)
    if trial>=95 and name=='sail':
        from silver import roll
        lit=roll(s,bg,act,lit,settings,cam,f,n,trial+5)
    if trial>=41 and f>=53:
        lit=herald.firstlight(s,lit,act,cam,f,sun,trial)
    if trial and -11<=f<=3:lit=sweep.streak(s,lit,f,settings,trial)
    if trial>=7 and (17<=f<30 or 53<=f<=73):lit=herald.ray(s,lit,act,cam,f,trial)
    if trial>=67 and f>=88:
        from deluge import aftershock
        lit=aftershock(s,lit,f,sun,opts['horizon'],trial)
    final=world.finish(lit,f,amount=.168,vignette=.318)
    raw=None
    if clean:
        plain=light(s,bg,act,raw=True)
        raw=world.finish(plain,f,vignette=0.,amount=0.,fringe=0.)
    return final,raw

def proof(args):
    folder=Path(args.dest)
    folder.mkdir(exist_ok=False,parents=True)
    s=Studio(args.width,args.width*9//16)
    world=Night(s)
    takes=Rushes(s,args.sharpen)
    panels=[]
    timeline=stroke()
    with ExitStack() as stack:
        if not args.stills:
            show=stack.enter_context(writer(folder/'preview.mp4',s.size))
            clean=stack.enter_context(writer(folder/'acting.mp4',s.size))
        for age,(name,n) in timeline.items():
            pick=age%5==0 or -4<=age<=4 or age in (17,18,29,53,84,103)
            if args.stills and not pick:continue
            final,raw=shot(s,world,takes,age,name,n,args.variant,args.retime,not args.stills)
            if not args.stills:
                show(final)
                clean(raw)
            if pick:
                still(folder/'stills'/f'{age+12:03}.png',final)
                panels.append((f'{age} {name} {n}',final))
    takes.close()
    board(folder/'cut.jpg',panels,300,5)
    if not args.stills:
        ffrun('-i',folder/'preview.mp4','-vf','setpts=3*PTS','-r','24','-c:v','libx264','-crf','13',folder/'slow.mp4')

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('dest')
    p.add_argument('--width',type=int,default=960)
    p.add_argument('--variant',type=float,default=.865)
    p.add_argument('--retime',type=float,default=9.)
    p.add_argument('--stills',action='store_true')
    p.add_argument('--sharpen',type=float,default=0)
    proof(p.parse_args())
