"""Mix auditions after picture lock. Close water and an unvoiced intake on the profile."""
from resonance import space, onset, gate, band, tone, TAU, arc, RATE, note as N
from choir import automix
import numpy as np

def pool(m, k, hz, pan, amount, version=5):
    # Air entrained by the returning drop. A collapsing, rising resonance, followed by
    # many much shorter bubbles on a gradually expanding ring. Keep most of the
    # transient dry. Give the surface reflection a different apparent distance.
    t=space(.44)
    f=hz*(.82+.99*(1.-np.exp(-t/.032))+.006*np.sin(t*294.))
    if version >= 9 and k == 19.09:
        f=hz*(.718+.982*(1.-np.exp(-t/.028))+.0011*np.sin(t*270.))
        x=.75*tone(t,f,.74)*onset(t,.00072,.0342)
        x+=.179*tone(t,2.378*f,.4)*onset(t,.00047,.0077)
        x+=.129*tone(t,.53*f)*onset(t,.0023,.033)
        x+=.104*tone(t,1.087*f+117.)*onset(t,.0019,.021)
    elif version >= 7:
        f=hz*(.912+.575*(1.-np.exp(-t/.023))-.391*np.exp(-t/.00079))
        x=.51*tone(t,f,.74)*onset(t,.00049,.0183)
        x+=.11*tone(t,2.77*f,.4)*onset(t,.00041,.0075)
        x+=.047*tone(t,.5*f)*onset(t,.0026,.031)
        x+=.122*tone(t,1.09*f+119.)*onset(t,.0019,.026)
    else:
        x=tone(t,f,.74)*onset(t,.00076,.048)
        x+=.196*tone(t,2.38*f,.4)*onset(t,.00029,.017)
        x+=.071*tone(t,.5*f)*onset(t,.003,.089)
    y=m.r.normal(size=len(t))
    x+=band(y,187,1240,2)*.248*onset(t,.0017,.032)
    x+=band(y,840,5927,3)*.104*onset(t,.00034,.008)
    m.pan(k,amount*x,pan)
    m.pan(k+.488,amount*.189*x,.22-pan)
    m.pan(k+1.078,amount*.109*x,-.21-pan)
    for i in range(117):
        q=m.r.exponential(.147)
        start=k+.07+q*24
        t=space(.09)
        h=hz*np.exp(m.r.uniform(-.05,2.45))
        amp=m.r.uniform(.041,.14)*np.exp(-q/.26)*min(1.,1910./h)
        slide=m.r.uniform(.036,.31)
        v=tone(t,h*(1.-slide*np.exp(-t/.006)))*onset(t,.00048,m.r.uniform(.002,.0135))
        m.pan(start,amount*v*amp,pan+m.r.uniform(-1.,1.)*(.08+.41*min(q/.42,1.)))
    # A wet edge moving past the near side of the camera.
    for side in [-.84,.84]:
        m.breath(k-.113,k+8.63,amount*.086,238.,1369.,(pan,side),.16,2.473,.53)
        m.breath(k-.093,k+5.14,amount*.054,1212.,5118.,(pan,side),.081,2.1,.53)

def inhale(m,start,end,amount,pan):
    t=space((end-start)/24)
    v=m.r.normal(size=len(t))
    x=t/t[-1]
    y=(band(v,391.,989.,3)*(.67-.41*x)+band(v,1192.,1734.,4)*.286+
       band(v,2224.,3048.,4)*(.082+.47*x)+band(v,3198.,7234.,2)*.217)
    env=arc(t,.489,1.51)*(1.+.077*np.sin(t*121.)+.018*np.sin(t*217.))
    m.pan(start,amount*env*y,pan)
    m.pan(start+.132,amount*.177*env*y,0.)

def well(m,room,version):
    m.bus("surface")
    m.mark(10.91,'toe leaves the surface')
    m.mark(19.09,'drop returns')
    pool(m,10.91,449.,.067,.092,version)
    pool(m,19.09,773.,.176,.137,version)
    pool(m,194.9,421.,-.26,.062,version)
    # In the first half second the crack should give way to water.
    automix(m,"glass",[(0,.979),(4.7,.89),(8.,.53),(18.,.76),(29.,1.)])
    automix(m,"hilt",[(0,1.),(4,.74),(13.,.65),(38.,1.)])
    automix(m,"ivory",[(0,.88),(12,.69),(19.,.74),(38.,1.)])
    automix(m,"droplet",[(0,.32),(30,.33),(41.,1.),(179.,1.),(195.,.32),(208.,1.)])
    automix(m,"water",[(0,.72),(20.,.814),(50.,1.)])
    m.bus('profile')
    m.mark(207.92,'light in the iris')
    inhale(m,36.13,48.29,.009,(-.092,.057))
    inhale(m,207.92,222.19,.018,(.148,.27))
    inhale(m,348.11,362.43,.009,(.43,.281))
    m.breath(62.46,70.21,.0104,232.,1296.,(.233,-.35),.561,1.78,.37)
    m.breath(69.36,78.21,.0091,388.,1522.,(-.435,-.067),.611,1.91,1.91)
    room.update(surface=.227,profile=.124)
    if version == 5:return
    m.bus('through')
    # Narrow passage across the star aperture. The two eyes are a cel apart.
    # Repeat at a fifth as the reflected edge glides toward the cornea.
    for f,pitch,side,amplitude in [(122.36,24,.044,.027),(168.81,19,-.149,.062),
                                    (169.83,24,.162,.047),(211.63,12,.306,.031),
                                    (215.37,19,.38,.026),(367.38,19,-.373,.041)]:
        m.mark(f,'aperture')
        t=space(.912)
        x=np.zeros_like(t)
        for r,amp,d in [(1.,.911,.17),(1.003,.436,.18),(2.54,.196,.096),(4.27,.14,.053)]:
            freq=N(pitch)*r*(1.-.009*gate(t/.159))
            x+=amp*tone(t,freq)*onset(t,.0037,d)
        m.pan(f,amplitude*x,side)
        m.pan(f+.86,amplitude*x*.276,side+.25)
    m.bus('profile')
    inhale(m,102.13,114.58,.0173,.036)
    automix(m,'profile',[(0,1.42),(62.,1.14),(76.,1.5),(92.,1.),(149.,1.),(207.,1.83),(249.,1.),(350.,1.24)])
    automix(m,'choir',[(0,.762),(36.,.57),(81.,1.),(190.,1.),(213.,.57),(224.,.78),(235.,1.)])
    automix(m,'orchestra',[(0,.814),(21.,.678),(48.,.731),(81.,1.),(168.,1.),(185.,.93),(218.,.645),(229.,1.)])
    automix(m,'air',[(0,.96),(31.,.73),(52.,1.),(177.,1.),(212.,.67),(234.,1.)])
    room.update(through=.397)
    if version <= 6:return
    automix(m,'surface',[(0,.763),(11.,.736),(19.,.837),(27.,1.),(195.,.86)])
    automix(m,'through',[(0,.538),(123.,.52),(169.,.821),(211.,.417),(241.,.616),(363.,.53)])
    automix(m,'profile',[(0,.81),(70.,.83),(160.,.791),(208.,.76),(321.,.78)])
    # Leave a thinner reflection of the earlier droplet, without adding
    # another note against the answer at 198.
    m.bus('mist')
    m.mark(19.33,'reflection resonating')
    for beat,n,level,side in [(11.19,19,.023,-.16),(19.33,14,.028,.16),(20.74,26,.013,-.24),
                              (44.31,24,.009,-.367),(195.36,12,.016,-.273)]:
        m.bell(beat,N(n),level,side,.328,.17,.006)
    if version==8:
        automix(m,'surface',[(0,1.),(12.,.81),(19.,.49),(40.,.73),(195.,.382)])
        automix(m,'mist',[(0,1.17),(21.,1.44),(51.,1.147)])
        automix(m,'profile',[(0,.879),(111.,.83),(225.,.87),(356.,.77)])
    if version>=9:
        # Small gap between the sole and the single returning bead.
        dip=[(0,1.),(6.,1.),(11.,.78),(16.,.43),(19.,.37),(23.,.67),(30.,1.)]
        for label in ['ivory','glass','hilt','orchestra','choir','mist']:automix(m,label,dip)
        automix(m,'surface',[(0,1.),(11.,1.14),(15.,.93),(19.,.922),(24.,1.),(195.,.837)])
    room.update(surface=.317,mist=.644)
