"""Circle out from the eye, keeping the projected shoulder continuous through the layback."""
from cinema import lin,smooth as S
from plateset import matte,coverage
from climax import tracking
from light import light
from math import sin,cos,exp

SPIRAL=[('arc',n) for n in [4,5,6,7,8,9,10,11,12,13,14,15,16,18,20,23,29,38]]+[
        ('counter',n) for n in [1,2,3,4,5,6,7,8,9,10,18]]

GRIP={
    'comet':[(0,205,70,-.25),(4,177,66,-.39),(6,154,62,-.61),(8,129,83,-1.135),
             (10,114,108,-1.51),(12,112,131,-1.765),(14,102,155,-1.925),(16,97,185,-2.025),
             (18,100,229,-2.194),(20,128,300,-2.461),(22,145,317,-2.604),(24,157,329,-2.737),
             (26,172,340,-2.844),(30,197,352,-3.082),(34,209,356,-3.165),(38,218,360,-3.216)],
    'riband':[(0,205,70,-.25),(4,195,60,-.41),(6,183,55,-.569),(8,174,46,-.831),
              (10,166,41,-.97),(12,155,42,-1.056),(14,127,88,-1.424),(16,100,157,-1.92),
              (18,137,249,-2.38),(20,173,320,-2.88),(22,194,339,-3.024),(26,215,355,-3.20)],
    'armspan':[(0,205,70,-.25),(4,177,74,-.35),(6,153,85,-.59),(8,112,114,-.86),
               (10,80,143,-1.15),(12,71,165,-1.37),(14,75,203,-1.743),(16,108,265,-2.28),
               (18,147,318,-2.76),(20,189,344,-3.01),(22,202,351,-3.13),(26,216,360,-3.21)],
    'zenith':[(0,205,70,-.25),(2,183,61,-.455),(4,155,50,-.78),(6,130,47,-1.08),
               (8,80,100,-1.66),(10,94,243,-2.46),(12,167,323,-2.93),(14,195,349,-3.12),(22,209,356,-3.21)],
    'torsion':[(0,235,164,-.19),(2,218,171,-.4),(4,210,174,-.62),(6,209,183,-.91),
               (8,218,189,-1.28),(10,226,195,-1.44),(12,233,201,-1.69),(14,221,215,-1.84),
               (16,209,250,-2.26),(18,197,299,-2.57),(20,197,333,-2.89),(22,213,355,-3.21)],
    'portico':[(0,235,164,-.19),(2,219,151,-.38),(4,202,144,-.55),(6,185,137,-.9),
               (8,174,144,-1.22),(10,165,167,-1.51),(12,169,214,-1.82),(14,162,260,-2.21),
               (16,174,297,-2.54),(18,187,323,-2.77),(20,199,340,-2.98),(22,201,349,-3.06),(24,212,354,-3.2)],
}

def spiral(revision):
    if revision<8:return SPIRAL
    head=[('torsion',i) for i in [0,1,2,4,6,7,8,10,12,14,16,18,20,22,24,28,32,38]]
    if revision>=9:
        head=[('portico',i) for i in [0,1,2,3,4,6,8,10,12,13,14,16,18,20,22,26,32,38]]
    if revision>=29:
        head[4:]=[('armspan',n) for n in [0,2,4,6,8,10,12,14,16,18,20,22,26,38]]
        if revision not in (29,32,33):
            head[4:]=[('riband',n) for n in [0,4,6,8,10,12,14,16,18,20,22,24,28,38]]
        if revision==35 or revision>=37:
            head[4:]=[('comet',n) for n in [0,4,6,8,10,12,14,16,18,20,22,25,30,38]]
        if revision==31 or revision>=34:
            return head+[('stillpoint',n) for n in [0,2,4,6,8,10,12,14,16,18,21]]
        return head+[('leeward',n) for n in [1,2,3,4,5,6,7,8,9,12,18]]
    if revision>=28:
        head[4:]=[('zenith',n) for n in [0,2,4,6,8,9,10,11,12,14,16,20,26,38]]
        return head+[('heave',n) for n in [0,2,3,4,5,6,7,8,9,10,21]]
    return head+SPIRAL[18:]

def bend(s,world,rush,j,name,n,plain=False,age=None,revision=1,prop=None):
    t=j-len(SPIRAL)-12 if age is None else age
    k=S(-2,17,j)
    b=S(13,28,j)
    z=lin(j,[(0,1.725),(2,1.39),(4,1.184),(7,1.074),(11,1.008),(16,1.012),(22,1.031),(28,1.057)])
    cam=dict(scale=z,roll=-.188*(1.-k)+.011*k-.044*b,
             center=(.60-.10*k-.011*b,.87-.37*S(-4.,8.,j)+.011*b))
    if revision>=2:
        tension=S(-1.,12.,j)
        cam=dict(scale=1.049+.76*(1.-S(-2.,11.,j))+.011*b,
                 roll=-.132*(1.-tension)+.011*tension-.044*b,
                 center=(.566-.064*tension-.013*b+.109*exp(-((j-2.6)/3.2)**2),.695-.195*S(-2.,10.,j)+.011*b))
        cam['scale']=max(cam['scale'],coverage(cam) if j<16 else 1.)
    if name in GRIP:
        # Match the eye under the crosspiece. Let the blade find the top before the elbow drops.
        fall=1.-S(-1.,10.,j)
        cam=dict(scale=1.049+1.228*(1.-S(-2.58,9.6,j))+.011*b,
                 roll=-.119*fall+.011*(1.-fall)-.044*b,
                 center=(.502+.238*fall-.013*b,.5+.304*(1.-S(-2.,9.,j))+.011*b))
        cam['scale']=max(cam['scale'],coverage(cam))
    if name in ('zenith','armspan','riband','comet'):
        u=S(3.,12.,j)
        cam=dict(scale=1.049+.366*(1.-u),roll=-.034+.045*u,
                 center=(.577-.076*u,.551-.05*u))
        cam['scale']=max(cam['scale'],coverage(cam))
    bg=world.paint(t,.787,opal=1.,turn=.34*(1.-k)-.16*b,emphasis=.421+.081*k,horizon=1.31-.205*k,
                shift=(-.053-.121*k+.046*b,-.005-.041*k),zoom=1.47+.37*(1.-k)-.04*b,
                shutter=.84+.295*k+.079*b)
    if name=='crossing':
        from reveal import shoot
        return shoot(s,world,rush,prop,t,j,n,plain,revision,bg)
    actor=matte(s,rush.seek(name,n),**cam)
    if revision>=80:
        from through import drill
        actor=drill(s,rush,actor,cam,name,n,revision)
    arc=[(4,206,199,-.67),(6,159,162,-1.016),(8,132,224,-1.754),(10,147,282,-2.315),
        (12,175,323,-2.717),(14,197,343,-2.966),(16,202,349,-3.098),(18,206,352,-3.166),
        (22,215,357,-3.267)]
    if revision>=2:
        arc[:5]=[(4,201,197,-.635),(6,156,161,-.974),(8,132,222,-1.71),
                 (10,146,282,-2.329),(12,175,323,-2.691)]
    arc=GRIP.get(name,arc)
    x,y,theta=(lin(n,[(pt[0],pt[i]) for pt in arc]) for i in (1,2,3))
    focus=tracking(cam,(lin(j,[(0,400),(4,468),(13,503),(28,461)]),163))
    if name in GRIP:
        focus=tracking(cam,(lin(n,[(0,409),(4,431),(8,451),(14,464),(21,482)]),
                            lin(n,[(0,195),(6,187),(14,179),(22,165)])))
    if name in ('zenith','armspan','riband','comet'):
        focus=tracking(cam,(lin(n,[(0,449),(4,464),(8,488),(14,543),(22,547)]),
                            lin(n,[(0,211),(6,192),(12,142),(22,134)])))
    guard=tracking(cam,(x,y))
    point=tracking(cam,(x+810*cos(theta),y+810*sin(theta)))
    flare=S(12,1,j)
    if revision>=32 and j>=18:
        focus=tracking(cam,(lin(j,[(18,548),(23,484),(28,456)]),
                            lin(j,[(18,134),(22,143),(28,145)])))
    layer=light(s,bg,actor,raw=plain,film=1.,age=t,focus=focus,
                penumbra=S(-38.,-27.,t) if revision>=32 else 0.,cue=t,veil=float(revision>=33),
                key=(.079+.55*k,.44-.23*k),skylight=.061,shade=.073,clarity=float(revision>=28),
                direct=.033+.103*flare,kick=.27*flare,guard=guard,point=point,
                blade=(.221 if revision>=2 else .39)*flare if name=='arc' else .19*flare if name in GRIP else 0.,
                glimmer=.172*S(3.,-.39,j) if name in GRIP else 0.,eyetilt=-.175)
    if plain:return world.finish(layer,t,amount=0.,vignette=0.,fringe=0.)
    return world.finish(layer,t,amount=.148,vignette=.304)
