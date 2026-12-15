"""Close Foley for the water / glass motif, and the large-scale answer from beyond the seam."""
from resonance import TAU, RATE, CELL, note as N, space, gate, band, onset, arc, tone
from choir import automix
from scipy import signal
import numpy as np

def strings(m, f, n, level, pan, decay, reverse=False, bright=1.):
    # Hammer felt and two lightly coupled lengths. Stretch the upper partials.
    t=space(decay*4.9)
    pitch=N(n)
    phase=m.r.uniform(0,TAU)
    wave=np.zeros_like(t)
    pos=.112+.033*m.r.random()
    for j in range(1,min(22,int(15241/pitch))+1):
        h=pitch*j*np.sqrt(1.+.000112*j*j)
        force=np.sin(pos*j*np.pi)*min(1.,3.2/j)**1.56
        env=onset(t,.0041/(1.+.228*j),decay/(1.+.087*j**1.37))
        phi=TAU*h*t+phase+.13*j
        partial=np.sin(phi)+.42*np.sin(phi+TAU*.000912*h*t+.199*j)
        wave+=partial*env*force*bright**(j-1)
    knock=band(m.r.normal(size=len(t)),126,1807)*onset(t,.0008,.0087)
    below=.378*tone(t,pitch*.5,phase+.228)*onset(t,.021,decay*.89)
    note=(.537*wave+.141*knock+below)*level
    if reverse:
        m.pan(f-24.*len(t)/RATE,note[::-1],pan)
    else:
        m.pan(f,note,pan)

def beads(m,k,pitch,gain,delta,size=1.):
    # A fast cavity transient under a singing, inharmonic particle.
    t=space(.59*size)
    phase=pitch*(t+.0057*(np.exp(-t/.0154)-1.))
    strike=np.sin(TAU*phase)*onset(t,.00074,.0346*size)
    strike+=.322*np.sin(TAU*2.45*phase)*onset(t,.001,.0127*size)
    m.pan(k,strike*gain,delta)
    for i in range(13):
        f=k+m.r.uniform(.017,.283)*(i+.2)
        h=m.r.uniform(1750.,6822.)
        blip=tone(t,h*(1.+.01*np.exp(-t/.009)))*onset(t,.00057,m.r.uniform(.002,.031))
        m.pan(f,gain*.169*blip,delta+m.r.uniform(-.19,.19))

def pane(m,k,n,v,loc,decay,att=.0014):
    h=N(n)
    t=space(decay*5.2)
    x=np.zeros_like(t)
    for i,(r,b,l) in enumerate(((1.,.539,1.),(1.0041,.173,.87),(2.681,.211,.61),
                                      (4.908,.199,.411),(7.021,.24,.219),(10.64,.071,.147))):
        if h*r>15900.:break
        x+=b*tone(t,h*r,.624*i)*onset(t,att,l*decay)
    m.pan(k,x*v,loc)
    m.pan(k+.741,x*v*.231,-loc*.77)

def impact(m,k,n,gain,span):
    # Drumhead underneath and hard rim above. Independent short modes conserve
    # the transient on small speakers even if the lowest one is not reproduced.
    t=space(4.8*span)
    y=np.zeros_like(t)
    for r,level,decay in [(1.,.521,1.),(1.594,.401,.772),(2.138,.317,.533),
                          (2.294,.183,.5),(2.652,.172,.454),(3.163,.21,.27),
                          (4.219,.149,.142),(5.32,.113,.092),(6.218,.092,.072)]:
        u=t+.0092*(1.-np.exp(-t/.0134))
        y+=tone(u,r*n,.193*r)*onset(t,.00143,span*decay)*level
    m.pan(k,gain*y)
    m.pan(k+.36,gain*y*.212,.37)
    x=m.r.normal(size=len(t))
    tap=band(x,385,5601,order=2)*onset(t,.00051,.018)
    close=band(x,118,662,order=1)*onset(t,.00098,.036)
    m.pan(k-.069,gain*(tap*.174+close*.286),-.071)

def turning_air(m,start,end,gain,center,phase):
    t=space((end-start)/24.)
    u=t/t[-1]
    phi=phase+TAU*(.436*u+1.91*u*u)
    source=m.r.normal(size=len(t))
    env=arc(t,.729,1.68)
    y=band(source,center*.5,center,3)
    w=band(source,center*1.73,center*3.67,3)
    pressure=.5+.5*np.cos(phi)
    x=(pressure**.5*y+(1.-pressure)**.5*w)*(.63+.37*pressure)
    m.pan(start,x*gain*env,np.sin(phi)[:,None]*.814)

def rip(m,k,end,gain,pan):
    t=space((end-k)/24.)
    a=t/t[-1]
    burst=m.r.normal(size=len(t))
    y=band(burst,412,1389,3)*(1.-a)**.86
    y+=band(burst,2213,7994,2)*a**.89
    env=arc(t,.351,1.56)
    y*=env*(.54+.26*np.sin(2*np.pi*31.21*t)+.19*np.sin(TAU*84.17*t+.71))
    m.pan(k,gain*y,pan)

def chime(m,version,gaps,room):
    # Each operation here is downstream of dub 2, to leave old recordings reproducible.
    automix(m,'orchestra',[(0,.84),(44,.714),(121,.79),(179,.81),(196,.731),(238,.924),
                            (265,.798),(272,.759),(329,.848),(459,.637)])
    automix(m,'choir',[(0,.81),(104,.82),(143,.87),(210,.927),(254,1.),(274,.84),(341,.79)])
    automix(m,'air',[(0,.81),(12,.59),(57,.517),(97,.77),(128,.61),(157,.76),
                      (167,.91),(181,.84),(207,.67),(236,.82),(273,.71),(365,.683)])
    automix(m,'glass',[(0,.78),(21,.51),(46,.72),(82,.71),(97,.79),(119,.63),
                        (155,.63),(173,.57),(177,.788),(196,.48),(247,.74),(278,.49),
                        (306,.62),(312,.27),(314,.878),(372,.66),(423,.517)])
    automix(m,'wood',[(0,.827),(288,.72),(297,.881),(301,.637),(306,.913),(313,.73),(316,.94)])
    m.bus('ivory')
    # The order of the first three notes is heard in reverse after the cut.
    for f,n,v,p,d in [(11.06,7,.063,.03,.529),(19.66,2,.053,.169,.647),(51.,0,.045,-.364,.491),
                       (64.,-12,.036,.413,.228),(80.3,-5,.058,.0,.41),(93.,-12,.071,-.082,.516),
                       (97.,-5,.081,.339,.587),(123.,14,.029,.09,.71),(140.,7,.033,-.431,.861),
                       (155.,-17,.061,-.124,.33),(198.,0,.061,.269,.86),(204.,2,.052,-.226,.719),
                       (218.,7,.067,.393,.961),(239.,4,.054,.08,.938),(259.,12,.041,.289,.61),
                       (264.,-12,.086,.07,.481),(305.41,2,.042,-.393,.173),
                       (328.,-5,.031,.03,.758),(339.,0,.039,.319,.974),(346.,4,.041,-.351,.845),
                       (365.,7,.055,.096,.671),(376.,-12,.053,-.174,1.144),(382.,0,.026,.186,.991),
                       (411.,7,.02,-.277,1.32),(426.,2,.017,.377,1.41),(452.,0,.013,-.181,1.21)]:
        strings(m,f,n,v,p,d,bright=.94 if f<321 else .887)
    strings(m,117.,14,.061,-.216,.348,True,.912)
    strings(m,177.12,-12,.077,.261,.329,True,.944)
    strings(m,279.65,7,.042,.304,.23,True,.92)
    m.bus('droplet')
    for f,h,v,p in [(11,921,.088,.014),(19.23,1347,.057,.261),(44.51,1076,.041,-.16),
                      (51.26,1829,.052,-.321),(66.,1295,.049,-.671),(195.37,854,.047,-.293),
                      (265.06,622,.058,.32),(295.36,1197,.051,.044),(305.9,742,.031,-.214)]:
        beads(m,f,h,v,p)
    m.mark(51.26,'bead becomes a star')
    m.mark(66.,'pommel')
    m.mark(73.5,'through four fingers')
    m.bus('hilt')
    for f,n,v,p,d in [(1.01,14,.038,-.46,.203),(2.2,19,.048,-.183,.28),(4.11,24,.063,.369,.384),
                      (51.,19,.067,-.379,.446),(65.95,7,.061,-.695,.25),(70.5,0,.044,-.409,.12),
                      (72.1,4,.036,-.324,.09),(73.88,7,.036,-.248,.092),(75.14,12,.04,-.113,.1),
                      (81.,19,.091,.276,.335),(93.,14,.138,-.036,.281),(97.,19,.126,.418,.529),
                      (103.,24,.04,.21,.312),(127.,26,.042,.04,.229),(168.76,9,.068,-.286,.131),
                      (176.88,14,.155,.519,.356),(198.,12,.067,.65,.487),(206.,7,.041,-.077,.458),
                      (239.,16,.096,.244,.688),(264.65,7,.076,-.12,.657),(291.13,19,.078,.183,.114),
                      (307.1,19,.057,-.481,.119),(313.7,12,.117,.141,.413),(316.,7,.074,-.47,.226),
                      (365.,16,.052,.087,.638),(376.,12,.053,-.417,.229)]:
        pane(m,f,n,v,p,d)
    m.mark(198.,'first reflection in crystal')
    m.mark(239.,'updraft in sword tip')
    m.bus('cloth')
    for f,g,v,p in [(31.73,38.3,.024,(.32,-.08)),(59.87,66.13,.034,(-.237,.26)),
                    (73.6,79.79,.027,(-.54,.07)),(137.28,144.78,.026,(.131,-.38)),
                    (148.17,155.12,.028,(-.423,.238)),(165.,171.,.058,(-.593,.33)),
                    (183.23,190.16,.021,(.551,-.542)),(213.4,221.4,.014,(.44,-.13)),
                    (236.,244.,.031,(-.141,-.518)),(283.,286.,.041,(.11,.44)),
                    (286.46,291.74,.035,(.42,.04)),(306.,311.8,.023,(-.418,.234)),
                    (313.,317.,.064,(.0,.843)),(346.,352.,.021,(-.324,.51)),
                    (361.,367.,.029,(.21,-.17)),(372.,378.,.019,(-.19,-.54))]:
        rip(m,f,g,v,p)
    m.bus('firmament')
    turning_air(m,80,116,.011,631,.31)
    turning_air(m,123,162,.018,814,1.81)
    turning_air(m,179,206,.017,381,2.27)
    turning_air(m,228,273,.016,881,-.44)
    # Air pressure precedes the wave, then the reflected splash travels outwards.
    m.mark(269,'wave crosses foreground')
    m.breath(253.,275.,.044,58,194,(-.26,.031,.31),.782,2.38,.69)
    for p in (-.643,.643):
        m.breath(262.,276.,.026,426,5320,(p*.175,p),.611,1.73,.371)
        m.breath(266.,276.,.018,1690,8114,(.071*p,p),.711,1.22,1.16)
    m.bus('strike')
    impact(m,93.18,218,.067,.098)
    impact(m,97.12,164,.092,.155)
    impact(m,176.89,51,.166,.263)
    impact(m,229.18,41,.091,.352)
    impact(m,264.17,66,.089,.294)
    impact(m,291.07,217,.07,.094)
    impact(m,296.71,147,.076,.081)
    impact(m,301.,94,.246,.205)
    impact(m,313.,46.2,.337,.391)
    impact(m,315.21,61.7,.108,.234)
    m.mark(296.71,'reflection parts')
    m.mark(307.1,'eyes open on copperplate')
    gaps[4]=(291.2,293.26,295.1,295.83,.105)
    gaps[5]=(303.08,304.67,305.38,306.67,.048)
    gaps.extend([(299.31,300.13,300.71,301.,.13),(311.86,312.41,312.78,313.04,.248)])
    room.update(hilt=.481,droplet=.425,cloth=.238,ivory=.57,firmament=.21,strike=.196)

def silk(m,room,gaps):
    # Clothes are close enough to see but farther away than the water or the glass.
    automix(m,'cloth',[(0,.19),(65,.23),(95,.38),(141,.25),(168,.41),(181,.31),
                       (206,.148),(260,.29),(280,.754),(321,.67),(343,.19),(416,.33)])
    m.layers['cloth']=band(m.layers['cloth'],174,3991,2,False)
    automix(m,'ivory',[(0,.74),(32,.62),(60,.56),(91,.93),(123,.71),(139,.68),(197,.73),
                       (255,.87),(290,.67),(312,.61),(345,.77),(390,.923)])
    automix(m,'droplet',[(0,.74),(24,.76),(42,.31),(64,.43),(97,.51),(217,.76),(278,.91),(316,.78)])
    automix(m,'hilt',[(0,.806),(37,.87),(59,1.),(93,.864),(108,.831),(167,.77),(195,.574),
                      (218,.643),(239,.82),(254,.677),(296,.72),(308,.613),(316,.94)])
    # The thunder rolls outwards from a much smaller initial dry attack.
    m.bus('echo')
    m.breath(165.,177.1,.026,110,1144,(-.66,.11,.68),.655,2.3,.54)
    m.breath(173.,178.1,.026,246,7201,(.31,.74),.739,2.29,1.38)
    m.fall(177.74,36.9,.069,.127,.0,.32)
    m.breath(187.,214.,.021,51,141,(.47,.129,-.371),.372,2.11,1.47)
    m.breath(229.,264.,.027,73,181,(-.44,.016,.53),.716,1.31,.48)
    m.breath(265.,275.,.038,75,647,(-.34,.0,.72),.62,1.88,.49)
    m.breath(300.81,303.65,.057,74,1202,-.131,.137,1.723,.251)
    m.fall(301.1,68,.113,.119,.011,.21)
    m.breath(306.93,311.5,.014,756,5190,(-.51,.197),.36,1.88,.41)
    for pan in (-.63,.69):
        m.breath(314.,327.,.044,52,417,(.0,pan),.211,1.264,.531)
        m.breath(315.,330.,.024,312,3660,(.0,pan),.29,1.34,.283)
    m.breath(315.41,328.67,.031,39,167,.0,.318,1.7,.86)
    m.fall(316.,43,.108,.233,.03,.047)
    # Fall away quickly at the paper. Allow a trace of the low, distant hall.
    gaps[6]=(318.47,320.96,322.17,329.,.153)
    room.update(echo=.309,hilt=.543,cloth=.348,air=.229)

def farewell(m):
    m.bus('ivory')
    strings(m,.234,-5,.083,-.12,.297,bright=.88)
    strings(m,5.,0,.091,.133,.213,bright=.907)
    strings(m,10.71,4,.053,.18,.337,bright=.91)
    m.bus('hilt')
    pane(m,4.993,7,.066,.08,.294)
    pane(m,11.844,19,.031,-.17,.24,.01)
    automix(m,'glass',[(0,.517),(4,.457),(5.8,.752),(11,.786),(17,.713)])
    automix(m,'air',[(0,.621),(8,.685),(15,.79),(21,.89)])
