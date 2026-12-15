"""B: dark air. A sound hears its own shadow; the final rain plays the call backwards."""
from anvil import *
from undertone import strings

def aisle(m,f,g,n,v,p,offset=.0,turns=.0,steps=None):
    t=space((g-f)/24.)
    u=t/t[-1]
    target=arc(t,.69,1.27)
    if steps is None:steps=[(0,.0),(.21,-.14),(.83,offset),(1,offset+.025)]
    motion=curve(t,steps)
    for i in range(3):
        phi=m.r.uniform(-np.pi,np.pi)
        cir=phi+turns*TAU*u*(.621+.379*u)
        voice=E(n+motion+(.038+.041*target)*np.sin(t*TAU*(4.677+.251*i)+phi))
        voice*=1.+.0019*(i-1)+.0032*np.cos(cir)
        rad=TAU/RATE*np.cumsum(voice)+phi
        tremor=airbed((g-f)/24.,m.r,1.016,6.,741.)
        y=.594*np.sin(rad)+.133*np.sin(2.*rad-.48)+.058*np.sin(3.*rad+.071)
        y+=np.sin(rad*4.01+.14)*.047
        y+=(.114+.081*target)*np.sin(2.0023*rad)*tremor
        breath=band(m.r.normal(size=len(t)),1184,6770,2)
        y+=(.02+.17*tremor*.07)*breath
        sweep=np.sin(cir)
        dry=.753+.234*np.cos(cir+.61)
        spread=np.clip(p+.196*(i-1)+.379*sweep,-.91,.91)
        m.pan(f,v*y*target*dry,spread[:,None])
    m.score(f,g,n,'turning whistles')

def vortex(m,f,g,n0,n1,v,p=.0,rise=.1,curve0=.59):
    """Strings divided by depth. Octaves rise through a fixed resonant air column."""
    t=space((g-f)/24.)
    u=t/t[-1]
    run=f+(g-f)*u
    r=n0+gate(u)*(n1-n0)
    dynamic=arc(t,curve0,1.251)
    bed=airbed((g-f)/24.,m.r,1.15,1.,397.)
    for i in range(7):
        alt=m.r.uniform(-.171,.223)+12.*(i-3)
        note=r+alt
        h=E(note)
        moving=np.exp(-.5*((note+9.31)/15.061)**2.0)
        shade=(.831+.104*bed+.047*osc(5.15,t,i))
        approach=TAU*(u*u+.614*u)*(.31+rise)+i*.881
        env=dynamic*moving*shade*gate((note+41.)/8.)*gate((41.-note)/14.)
        a=(np.cos(approach)+1.)*.5
        b=TAU/RATE*np.cumsum(h*(1.+.00381*np.cos(approach)+.00094*bed))
        y=np.sin(b)+.276*np.sin(1.994*b+.63)+.129*np.sin(2.019*b+.14)
        y+=.021*np.sin(5.*b-.18)+.019*band(m.r.normal(size=len(t)),300,2156,2)
        m.pan(f,v*y*env*(.51+.47*a),np.clip(p+np.sin(approach)*.763,-.939,.939)[:,None])
    m.score(f,g,str(n0)+'/'+str(n1),'spectral sweep')

def damp(m,f,n,gain,p,d,brightness=.934):
    strings(m,f,n,gain,p,d,False,brightness)
    strings(m,f+.417,n+.11,.27*gain,-p*.69,d*.739,False,brightness*.93)
    m.score(f,f+24.*d,n,'felt')
def sequence(m):
    m.bus('nave',.866)
    damp(m,11.21,-17,.087,-.137,1.763)
    damp(m,19.485,-5,.057,.373,1.091,.867)
    damp(m,34.82,-6,.041,-.362,1.123,.794)
    m.bowl(50.731,6,.044,.193,.49,.0031,2)
    m.bowl(66.13,-6,.039,-.371,.741,.0014,0)
    damp(m,79.28,-29,.079,.087,1.029,.917)
    damp(m,97.22,-18,.073,.0,.93)
    damp(m,122.57,-17,.056,.073,1.531,.763)
    m.bus('alabaster',.778)
    aisle(m,8.,76.,7,.018,-.23,-.51,.23)
    aisle(m,15.67,67.,19,.0067,.416,0.,.61)
    aisle(m,28.,81.,-5,.025,-.05,-1.317,1.821,
          [(0,.0),(.31,.007),(.587,-.94),(.81,-1.001),(1,-1.132)])
    aisle(m,42.17,90.,-17,.021,.137,-.9,.621)
    vortex(m,64.,116.,-12.,-2.,.017,.017,1.2,.762)
    aisle(m,90.,118.,-6,.018,-.086,.32,.71)
    m.bus('earth',.47)
    m.choir(21.,74.,-29,-29,.024,.134,1,.537)
    m.bowed(32.173,77.,E(-24),.019,-.239,.623,.098,.004)
    m.choir(56.,116.,-36,-36,.052,.079,1,.59)
    m.choir(72.,101.,-30,-30,.016,-.347,3,.694)
    m.choir(97.,117.,-18,-18,.028,.391,5,.237)
    m.bus('viole',.574)
    # Coil of the pupil: two lines become almost, but never quite, a unison.
    aisle(m,118.,158.,7,.023,.121,1.,1.043,
          [(0,.03),(.19,.021),(.49,-.048),(.87,-.991),(1.,-1.01)])
    vortex(m,119.21,165.,-23.,-7.,.027,.063,.59,.643)
    vortex(m,134.,173.6,-7.,-18.,.029,-.064,1.32,.735)
    m.choir(127.,166.,-24,-24,.047,.08,3,.737,.0011)
    m.choir(131.94,164.,-18,-18,.038,-.276,5,.673,.002)
    m.choir(142.,168.,-12,-12,.023,.321,4,.63,.001,.42)
    m.bowl(159.87,-11,.035,-.623,.318,.003,1,True)
    m.bus('steps',.31)
    membrane(m,79.81,69.,.713,.061,.01)
    membrane(m,97.16,47.7,.817,.123,-.09)
    membrane(m,137.68,57.,1.1,.118,.18)
    membrane(m,155.3,94.,.61,.072,-.03)
    m.bowl(176.02,-5,.026,.11,.132,.0117,2)
    m.bus('arc',.618)
    # After the first dry click the orbit resumes on a different axis.
    m.choir(184.61,215.,-36,-36,.031,.021,3,.347,.0013)
    vortex(m,185.,212.,-6.,-19.,.021,.083,-.47,.441)
    aisle(m,190.4,238.,6,.022,.21,-.003,.632)
    aisle(m,199.74,239.21,-5,.021,-.17,-.039,.571)
    aisle(m,207.,231.,18,.012,-.14,-.124,.51)
    m.bell(202.31,E(7),.023,.18,.93,.73,.071)
    damp(m,207.23,-17,.053,-.371,1.04,.711)
    damp(m,215.07,-18,.059,.291,1.263,.821)
    m.bus('horns',.582)
    # Pulling back. Melodic pedal fixed between the two moving groups.
    m.choir(219.,263.,-36,-36,.056,.02,1,.417)
    m.choir(227.61,270.,-24,-24,.029,-.26,3,.547)
    aisle(m,225.,277.,-18,.037,.297,-.023,.44)
    aisle(m,231.53,268.61,-11,.038,-.097,.011,.767)
    aisle(m,236.21,270.,-5,.017,.37,.027,.91)
    vortex(m,214.,267.,-18.,1.,.026,.004,1.27,.794)
    vortex(m,228.,268.,-6.,-22.,.029,-.036,.22,.74)
    m.choir(232.,267.,-12,-12,.021,-.16,0,.829)
    m.choir(242.,268.,-17,-17,.061,.141,2,.677,.00127)
    m.choir(248.,278.,6,6,.017,-.237,4,.489,.002,.23)
    m.bowl(262.19,6,.031,.14,.41,.017,0,True)
    m.bus('steps')
    membrane(m,231.61,76.,1.046,.064,.266)
    membrane(m,266.16,59.,.616,.111,-.161)
    # One clear suspended point in the absence of bass.
    m.bowl(270.41,7,.034,.087,.523,.0037,2)
    m.bus('horns')
    m.choir(275.,292.,-29,-29,.072,-.19,3,.27)
    m.choir(275.41,292.,-18,-18,.046,.13,2,.63)
    aisle(m,276.,294.,-5,.039,.03,-.978,.71)
    damp(m,276.81,-17,.083,.471,.673,.856)
    m.bowl(280.,-29,.074,-.119,.63,.007,1)
    m.bowl(288.63,6,.046,-.22,.272,.004,2)
def second(m,master=1.291):
    m.levels.update(tangent=.941,fall=.954,foam=.822)
    taps=PAUSES[:4]+[(265.63,269.34,272.87,275.92,.121),PAUSES[-1]]
    sound=m.spaceMix(MUSIC,1.,taps,master)
    return splice_ink(sound)
if __name__=='__main__':
    m=Bed()
    filmfx(m)
    sequence(m)
    p=new('v202/air')
    take=second(m)
    write_score(p,m)
    save(p/'mix.wav',take)
    report(take)
    ffrun('-i',SRC/'v200/floor/rush.mp4','-i',p/'mix.wav','-c:v','copy','-c:a','aac','-b:a','296k','-movflags','faststart','-shortest',p/'projection.mp4')
