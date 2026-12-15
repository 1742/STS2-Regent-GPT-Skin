"""Score and Foley for the independent short. O=48, original frame zero.
The wingbeat clock is the angular position of the 3D shoulder, not a beat grid.
"""
import argparse, csv
from pathlib import Path
import numpy as np
from resonance import Track, CELL, RATE, save, load, tone, arc, gate, band, space, level, onset, note as N,TAU
from undertone import pane, beads, strings
from cinema import SRC
from choir import automix
O=48
LAND=472
LENGTH=O+LAND+56

def iris(m):
    m.bus('lacquer')
    m.mark(6.93,'distant opening')
    # Two resonators, ringing behind the surface before we see the orbit.
    for t,n,p in [(8.,-5,-.19),(11.4,2,.27),(16.4,7,-.1)]:
        strings(m,t,n,.041,p,.287,True,.93)
    m.breath(-3.,14.,.0073,145,408,(-.31,.21),.61,1.73,2.2)
    m.bus('constellation')
    m.orbit(2.,42.,.011,N(-24),.682,.0)
    m.orbit(7.,29.,.016,N(-17),1.137,1.91)
    m.bowed(-5.,41.,N(-24),.022,-.07,.618,.13,-.013)
    m.bowed(-3.,36.,N(-12),.016,.37,.658,.12)
    m.bowed(7.,49.,N(-10),.008,-.39,.427,.05)
    m.bus('air')
    m.breath(11.,34.,.012,168,1142,(.04,-.16,.47),.588,1.76,.31)
    m.breath(13.,29.5,.009,650,6342,(.11,.61,-.45),.648,1.81,.46)
    m.bus('lacquer')
    m.mark(22.75,'light in the armillary')
    pane(m,22.75,7,.055,.03,.497,.012)
    pane(m,23.48,19,.041,-.21,.452,.021)
    m.rain(24.17,812,.033,.16)
    m.mark(34.,'water line')
    m.rain(34.02,576,.035,.09)
    m.breath(27.,48.,.006,428,793,(-.2,.37),.397,1.71,1.43)
    m.mark(44.82,'reflection meets its star')
    m.bell(44.87,N(12),.043,.113,.357,.41,.019)
    m.breath(35.,49.2,.012,229,1046,(-.24,.04),.69,1.98,3.6)
    m.flow(35.,49.37,.023,73.,44.,.086,.77,1.713)

def wings(m,f,v,p,stretch=1.):
    # Two asymmetric strokes. A secondary fold strikes when the longer paper
    # tip catches up to the root. The quieter recovery has less low end.
    m.bus('ricepaper')
    m.mark(round(f,3),'downstroke')
    t=space(.204*stretch)
    u=t/t[-1]
    r=m.r.normal(size=len(t))
    front=band(r,209,837,3)
    back=band(r,513,2324,3)
    shiver=.78+.22*np.sin(192.*u*u+7.2*u)
    x=(front*(1-u)+back*u)*shiver*arc(t,.441,2.81)
    grain=band(m.r.normal(size=len(t)),1982,8911,2)
    x+=grain*.23*arc(t,.612,5.24)
    m.pan(f-.441*24*t[-1],v*x,p)
    m.breath(f+.97*stretch,f+4.1*stretch,.62*v,518.,2176.,p,.37,1.86,.71)
    for i in range(12):
        h=m.r.uniform(527.,3712.)
        p0=m.r.uniform(-.09,.09)+p
        start=f+m.r.normal(.143,.37)*stretch
        k=space(.06)
        v0=v*m.r.uniform(.17,.82)
        rub=tone(k,h*(1+.027*np.sin(2.*np.pi*k*121.)))*onset(k,.00031,.0032)
        m.pan(start,v0*rub,p0)

def postlude(m):
    m.bus('constellation')
    for start,end,n,v,p,peak in [(348,417,-24,.017,-.27,.441),(350,418,-12,.016,.38,.498),
                               (359,418,-5,.012,-.39,.478),(374,427,2,.009,.13,.596),
                               (393,468,-20,.015,.21,.478),(398,471,-17,.012,-.24,.47),
                               (409,475,-8,.009,.11,.684),(413,466,4,.009,-.1,.574),
                               (433,522,-19,.018,-.23,.471),(439,517,-12,.013,.36,.42),
                               (451,526,-10,.01,-.43,.36),(445,506,2,.009,.25,.694),
                               (470,526,-24,.022,-.01,.462),(478,532,-17,.012,.22,.458),
                               (482,528,-5,.013,-.36,.476),(487,529,4,.009,.43,.514)]:
        m.bowed(O+start,O+end,N(n),v,p,peak,.057)
    m.bus('felt')
    # The droplet theme was B, F#, E. Stagger the last E over both gestures.
    for f,n,p,g,d in [(368.2,-5,.17,.043,.771),(377,2,.21,.049,.646),
                        (391.,4,.12,.036,.629),(400.,12,-.23,.064,.793),
                        (406.13,7,-.26,.041,.611),(413.,4,-.28,.031,.812),
                        (423.49,7,-.44,.039,.632),(435.,14,-.58,.036,.85),
                        (449.,12,.21,.051,.76),(455.22,7,.28,.033,.734),
                        (461.9,4,.11,.043,.632),(472.35,-12,-.11,.067,1.11),
                        (473.7,-5,-.26,.039,.76),(477.1,2,.31,.043,.688),
                        (486.5,7,.28,.047,.82),(496.,2,.06,.059,.714),
                        (504.87,0,-.083,.082,.762),(505.03,12,.103,.041,.654)]:
        strings(m,O+f,n,g,p,d,bright=.887)
    m.bus('lacquer')
    m.mark(O+399.93,'folded star breaks free')
    m.breath(O+388,O+401,.0077,410,3284,(.18,-.206),.654,2.148,2.)
    pane(m,O+399.92,12,.079,-.176,.527)
    pane(m,O+400.3,19,.047,-.116,.418,.004)
    m.rain(O+401.21,1268,.022,.077)
    m.bus('ricepaper')
    m.snap(O+401.03,538.,.024,-.17,.122)
    m.snap(O+403.37,271.,.016,-.264,.166)
    for k,v,p,d in [(30.72,.011,-.202,.764),(42.82,.013,-.374,.811),
                    (54.81,.018,-.673,.964),(65.9,.011,-.891,1.06)]:
        wings(m,O+377+k,v,p,d)
    m.bus('air')
    m.breath(O+378,O+473,.0042,219.,1112.,(.32,.03,-.413),.698,1.03,.53)
    m.breath(O+425,O+448,.0098,167.,2491.,(-.37,-.83),.612,2.35,.46)
    m.breath(O+441,O+463,.0072,381.,3924.,(.38,-.44),.476,1.73,.388)
    m.breath(O+452,O+529,.0041,175.,1477.,(-.28,.21),.514,1.21,1.63)
    for k,v,p,d in [(2.39,.007,-.393,.821),(12.39,.0042,-.47,.817),
                   (22.44,.0043,-.29,.851),(32.32,.008,-.17,.84),
                   (41.96,.0057,-.34,.81),(51.48,.0024,-.64,.73)]:
        wings(m,O+LAND+k,v,p,d)
    m.bus('lacquer')
    m.mark(O+LAND+32.95,'water in the palm becomes sunlight')
    beads(m,O+LAND+32.97,1829.,.034,-.15,.86)
    pane(m,O+LAND+33.12,19,.052,-.114,.437)
    m.bell(O+LAND+33.23,N(7),.039,.12,.601,.32,.0081)
    m.bell(O+LAND+39.,N(19),.027,-.261,.736,.4,.025)

def return_to_air(m,revision):
    # The tower's ring receives the bird on F539, twelve cels after
    # the previous pose. The wave has to cross the space to the guard.
    m.bus('air')
    m.breath(O+508.,O+562.,.0037,126.,1210.,(-.36,-.57,.09),.431,1.17,.49)
    m.breath(O+514.,O+547.,.0015,1877.,6239.,(.13,-.57),.488,.761,.43)
    m.bus('constellation')
    m.bowed(O+494.,O+553.,N(-24),.0094,-.14,.498,.023)
    m.bowed(O+507.,O+558.,N(-17),.0062,.22,.436,.020)
    m.bowed(O+509.,O+552.,N(-8),.0046,.16,.391,.019)
    m.bus('felt')
    strings(m,O+510.73,7,.018,-.21,.76,bright=.591)
    strings(m,O+520.31,-5,.017,-.28,.641,bright=.647)
    m.bus('lacquer')
    m.mark(O+539.19,'bird reaches the clock')
    m.mark(O+557.0,'light reaches the pommel')
    pane(m,O+539.19,24,.013,-.49,.38,.008)
    m.bell(O+539.21,N(12),.027,-.36,.549,.26,.014)
    m.bell(O+539.81,N(0),.018,-.096,.73,.096,.041)
    pane(m,O+556.83,31,.0031,.311,.101,.012)
    if revision>=3:
        wings(m,O+543.59,.0041,-.71,.789)
        wings(m,O+552.91,.0046,-.24,.907)
        m.bus('ricepaper')
        m.breath(O+542.,O+563.,.0021,686.,3762.,(-.81,.281),.6,2.33,.56)
        m.bus('felt')
        for f,n,v in [(526.32,12,.024),(531.3,14,.017),(535.4,7,.022),
                      (539.33,-12,.027),(539.82,0,.029),(540.1,19,.011)]:
            strings(m,O+f,n,v,-.13,.622,bright=.721)
    if revision==4:
        wings(m,O+553.73,.0173,-.13,1.19)
        m.breath(O+549.,O+563.,.006,173.,1982.,(-.61,.16),.472,2.13,.56)

def compose(root,revision=1,source=SRC/'v064'/'sound',stems=False):
    length=LENGTH+(36 if revision>=2 else 0)
    m=Track(length,194372)
    iris(m)
    postlude(m)
    if revision>=2:return_to_air(m,revision)
    mixes=dict(lacquer=.558,ricepaper=.321,constellation=.583,felt=.71,air=.33)
    gaps=[(40.17,41.62,43.431,44.89,.38),(O+497.,O+500.7,O+503.47,O+505.11,.27)]
    inc=m.finish(1.193,mixes,gaps,export=root/'stems' if stems else None)
    y=np.zeros_like(inc)
    a=load(source/'dawn.wav')[:375*CELL]
    y[O*CELL:O*CELL+len(a)]=a
    t=np.arange(len(y))/CELL
    y*=gate((O+375.-t)/12.41)[:,None]
    if stems:save(root/'stems'/'body.wav',y)
    y+=inc*gate((length-t)/13.39)[:,None]
    if not np.all(np.isfinite(y)) or np.abs(y).max()>.93:raise RuntimeError('level')
    print('Short / peak, RMS',level([np.abs(y).max(),np.mean(y*y)**.5]))
    save(root/'swallow.wav',y)
    with (source/'cues.csv').open(encoding='utf-8') as f:
        for r in list(csv.reader(f))[1:]:
            if float(r[0])<375:
                m.mark(float(r[0])+O,r[2].replace('under the card','in the guard'))
    with (root/'cues.csv').open('w',encoding='utf-8',newline='') as f:
        w=csv.writer(f)
        w.writerow(['frame','sample','body','action'])
        for k,i,title in sorted(m.events):w.writerow([k,i,round(k-O,3),title])
    return y

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('dest',type=Path)
    p.add_argument('--version',type=int,default=1)
    p.add_argument('--source',type=Path,default=SRC/'v064'/'sound')
    p.add_argument('--stems',action='store_true')
    a=p.parse_args()
    a.dest.mkdir(exist_ok=False,parents=True)
    compose(a.dest,a.version,a.source,a.stems)
