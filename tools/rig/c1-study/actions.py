"""Secondary motion, torso and arm FK controls in C1 portrait space."""
def knee_offset(dx,dy):
    return dx*.45,dy*.42

def controls(mode,t,c):
    # anticipation, action, delayed fabric, delayed tip
    timings={
        'attack':(.41,.58,.73,1.34),'skill':(.38,.67,.85,1.39),
        'guard':(.20,.44,.72,1.15),'command':(.38,.49,.62,1.02),
        'dispatch':(.15,.29,.44,.77),'sweep':(.22,.42,.51,.86),
        'death':(.52,1.65,3.1,4.7)}
    a,b,h,end=timings[mode]
    prep=c(0,0,a,1,b,0)
    go=c(a,0,b,1,h,.94,end,0)
    wind=c(a*.4,0,a,-.13,b+.08,.62,h+.14,.37,end,-.07,end+.07,0)
    tip=c(a*.5,0,a+.06,-.1,b+.18,.62,h+.24,.36,end+.1,0)
    dx=8*go-4*prep;dy=3*prep+4*go
    lean=3*prep-5*go;nod=2*prep-2*go
    blink=half=False;op=0;hand='';angle=0
    if mode=='attack':
        # Screen Y points down. Positive turns move the head toward the target.
        ready=c(0,0,.43,1,.63,1,.805,0)
        strike=c(.627,0,.795,1,.92,.91,1.14,.84,1.68,0)
        slide=c(.63,0,.79,1,1.04,.82,1.68,0)
        lean=-4*ready+5.2*strike
        nod=2.1*ready-1.6*strike
        dx=-10*ready+13*slide;dy=-3*ready+8*slide
        wind=c(.06,0,.52,-.12,.9,.43,1.43,-.06,1.7,0)
        tip=c(.16,0,.55,.14,.93,-.21,1.49,.05,1.72,0)
        upper=c(0,0,.43,-82,.62,-81,.78,-52,.91,-50,1.09,-49,1.37,-20,1.67,0)
        fore=c(0,0,.43,56,.62,54,.72,81,.8,111,1.08,106,1.39,62,1.67,0)
        angles=(8*ready+14*strike,-4*ready+2*strike,upper,fore)
    elif mode=='skill':
        # v080 manual sequence, 0.6 s to set the wheel, release at 1.2 s.
        cradle=c(.04,0,.52,1,1.22,.98,1.49,1.05,1.79,.93,2.18,0)
        spin=c(1.2,0,1.43,1,1.57,.94,1.96,0)
        lift=c(.075,0,.38,.72,.62,1,1.20,.99,1.53,1,1.76,.74,2.09,0)
        lean=2.3*lift+2.6*spin;dx=5*lift+5*spin;dy=4*spin-2*lift
        nod=c(.12,0,.44,4,.64,1.5,1.25,1,1.52,3,1.98,0)
        upper=c(.08,0,.35,-49,.57,-56,1.18,-55,1.44,-66,1.62,-45,1.85,-34,2.09,0)
        fore=c(.09,0,.32,-41,.57,-89,1.18,-87,1.35,-81,1.49,-61,1.68,-33,1.97,-4,2.09,0)
        angles=(upper,fore,5*cradle-5*spin,66*cradle-3*spin)
        wind=c(.1,0,.56,.19,1.17,.09,1.56,.38,2,-.07,2.21,0)
        tip=c(.15,0,.74,.22,1.27,.06,1.71,.35,2.11,-.04,2.25,0)
        blink=.42<=t<.50;half=.39<=t<.54
    elif mode=='guard':
        lean=2*go;dx=-6*go;dy=6*go
        angles=(-10*go,-14*go,6*prep-35*go,-16*prep+53*go)
        turn=c(.06,0,.32,1,.65,1,1.09,0)
        if turn>.015:hand='guard';angle=turn
    elif mode=='command':
        # v047 snap. Keep the left palm open while the right wrist recoils.
        lift=c(0,0,.34,1,.46,.98,.51,1.06,.61,1,1.04,0)
        follow=c(.05,0,.42,1,.63,.7,1.12,0)
        upper=c(0,0,.26,33,.42,28,.52,32,.62,31,1.03,0)
        elbow=c(.035,0,.35,121,.46,124,.51,113,.62,114,1.04,0)
        angles=(upper,elbow,0,0)
        lean=-.8*lift;nod=-4*lift;dx=dy=0
        wind=.11*follow;tip=-.08*follow;blink=half=False
    elif mode=='dispatch':
        # v048. Fold the right forearm first, then lead with the shoulder.
        reach=c(0,0,.31,1,.42,.92,.76,0)
        lift=c(.04,0,.31,1,.42,.98,.74,0)
        upper=c(0,0,.15,-12,.31,-86,.42,-84,.75,0)
        elbow=c(.02,0,.17,-74,.32,-14,.43,-16,.56,-55,.74,0)
        angles=(upper,elbow,-71*lift-4*reach,69*lift+4*reach)
        dx=dy=0;lean=2.2*reach;nod=-1.6*reach
        wind=.13*reach;tip=-.1*reach;blink=half=False
    elif mode=='sweep':
        # v049 starts two frames before the arm gathers.
        def key(*keys):return c(*(v+.04 if i%2==0 else v for i,v in enumerate(keys)))
        turn=key(0,0,.12,-1,.27,1,.36,.83,.72,0)
        wind=.28*key(.03,0,.17,-.4,.34,1,.58,-.21,.87,0)
        tip=.23*key(.07,0,.21,-.24,.41,1,.65,-.15,.96,0)
        drop=key(.15,0,.275,1,.36,.95,.73,0)
        upper=key(0,0,.12,8,.265,66,.36,63,.73,0)-20*drop
        elbow=key(0,0,.12,-151,.15,-150,.28,26,.37,21,.69,0)-4*drop
        angles=(upper,elbow,3.6*turn,0)
        dx=dy=0;lean=-3.6*turn;nod=-1.4*turn;blink=half=False
    else:
        # v042: brief recoil, then release the wrists after the chest rises.
        hit=c(0,0,.105,1,.19,.89,.44,0)
        rise=c(.26,0,2.02,1);arch=c(.13,0,1.81,1)
        opened=c(.48,0,1.98,1);loose=c(.74,0,2.31,1)
        dx=-17*hit-9*rise-4*c(2,0,4.6,1);dy=14*hit
        lean=9*hit-9*arch;nod=5*hit-7*arch-10*c(.44,0,1.96,1)
        angles=(15*opened-13*hit,2*loose+17*hit,-6*opened-8*hit,87*opened-12*hit)
        half=.23<t<.88;blink=t>=.88
        wind=c(.64,0,2.4,1);tip=c(.74,0,2.31,1)
    return dx,dy,lean,nod,wind,tip,angles,(0,0),knee_offset(dx,dy),blink,half,op,hand,angle
