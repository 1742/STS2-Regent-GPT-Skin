"""Synchro work for the other shore. Film f176..186, f206, f229, f266..294."""
from brine import *
from choir import mouth,spray

def previous(m):
    with (OLD/'sound/cues.csv').open(encoding='utf-8-sig') as stream:
        for row in csv.DictReader(stream):
            f=float(row['frame'])
            if f<169 or f>=280:m.mark(f+14*(f>=280),row['action'])
    # The chimes in these tracks are foley, not the melody from v156.
    m.bus('drop',.64)
    for k,g in [('droplet',1.146),('surface',1.06),('water',.93),('mist',.841)]:
        m.dressing(k,g,[(0,1.),(49,.965),(66,0.)])
    m.bus('cold',.41)
    m.dressing('glass',.835,[(0,.91),(4,.864),(33,.31),(52,.712),(61,.941),(91,.988),
                               (105,1.),(114,.46),(131,.56),(140,.0)])
    m.dressing('hilt',.939,[(0,.21),(41,.51),(60,.886),(73,1.),(109,.973),(135,.486),(154,.0)])
    m.dressing('strike',.88,[(0,.76),(83,.79),(93,.923),(112,.0)])
    m.dressing('firmament',.47,[(0,.0),(71,.31),(115,.721),(153,.0)])
    m.bus('air',.28)
    m.dressing('through',.684,[(0,.0),(115,.63),(165,.93),(173,.0)])
    m.dressing('air',.821,[(0,.901),(124,1.),(152,.71),(164,.297),(172,.0)])
    m.dressing('cloth',1.062,[(0,.686),(165,.874),(175,.69),(201,.31),(220,.51),(239,.612),(255,.0)])
    m.dressing('profile',1.038,[(0,1.),(232,1.),(253,.0)])
    m.dressing('weight',.741,[(0,.941),(113,1.),(152,.883),(165,.0)])

def membrane(m,f,h,d,v,p=.0):
    """A travelling ripple of shell resonances; short dry center, far metal answer."""
    t=space(d)
    strike=band(m.r.normal(size=len(t)),243,7403,2)*onset(t,.00087,.023)*.217
    rush=band(m.r.normal(size=len(t)),61,367,3)*onset(t,.00063,.087)*.424
    y=np.zeros(len(t))
    for i,r in enumerate([1.,1.61,2.071,2.364,2.619,2.892,3.18,4.136,5.365,6.783]):
        fr=h*r
        tau=r**-.76
        pick=.387**(.22*i)
        mode=np.sin(TAU*fr*(t+.023*(1.-np.exp(-t/.027))+.0027*(1.-np.exp(-t/.00187))))
        mode+=.37*np.sin(TAU*fr*1.006*t+.421)
        y+=mode*pick*onset(t,.00094,d*tau*.216)
    m.pan(f,v*(.525*y+strike+rush),p)
    m.pan(f+1.21,v*(.122*y-.191*rush),-p*.84)
    m.pan(f+2.579,v*.068*y,p*.67)

def friction(m,f,g,pan,h=.0,b=0.,loud=.027):
    d=(g-f)/24.
    t=space(d)
    u=t/t[-1]
    n=m.r.normal(size=len(t))
    contact=airbed(d,m.r,.571,35.,7220.)
    sweep=band(n,360.,1359.,3)*np.sqrt(1.-u)+band(n,1911.,4716.,3)*np.sqrt(u)
    a=arc(t,.47,1.62)
    notch=osc(np.geomspace(h,b,len(t)))
    y=a*(.221*contact+.641*sweep+.31*notch+.37*sweep*notch)
    m.pan(f,loud*y,pan)

def edge(m):
    m.bus('tangent',.162)
    m.mark(171.32,'star crosses lens')
    m.mark(176.,'first black cut')
    m.mark(182.27,'peak of wrist')
    m.mark(186.,'tip exits')
    # The guard swings forward, then we are abruptly on the other side of it.
    m.breath(161.74,173.18,.047,282,1576,(.17,-.491,.53),.714,2.61,.54)
    m.breath(166.87,173.91,.0193,1631,6988,(-.53,.33,.84),.61,1.93,.47)
    m.flow(167.84,173.71,.051,1321,182,(-.56,.631),.481,1.917,.47)
    m.bell(170.83,E(18),.057,.116,.124,.371,.0024)
    m.snap(171.12,1323,.043,-.05,.047)
    m.breath(169.44,175.4,.029,171,871,(.634,-.679),.403,2.6,1.544)
    # The quiet, hard edge precedes the traveling sound of material parting.
    m.snap(175.957,771,.157,-.583,.105)
    m.snap(176.093,1531,.044,-.412,.079)
    m.bell(176.14,E(7),.039,-.552,.079,.476,.0014)
    m.flow(175.72,177.387,.053,3179,962,(-.73,-.247),.22,2.074,.163)
    m.breath(175.84,177.68,.048,2946,10568,(-.718,-.411),.193,1.76,.398)
    m.breath(176.,178.8,.05,370,2461,(-.641,-.239),.217,2.11,.254)
    friction(m,178.6,186.93,(-.467,-.14,.085,.24,.676,.884),1291.,6411.,.028)
    m.breath(180.19,187.5,.047,114,728,(-.37,.023,.83),.737,1.93,2.581)
    m.breath(183.061,187.627,.027,1566,7194,(.0,.86),.52,1.781,1.23)
    m.flow(182.3,187.17,.021,292.,1841.,(.031,.56,.86),.61,1.37,.326)
    m.snap(186.27,461,.102,.637,.074)
    m.bus('cavity',.37)
    m.mark(188.43,'empty sky catches up')
    m.fall(187.4,51.7,.169,.282,.06,.314)
    m.fall(188.52,32.74,.093,.419,-.094,.17)
    membrane(m,187.97,93.,.893,.089,.41)
    m.flow(187.,204.,.076,99.,34.8,(-.291,.112),.326,1.087,.51)
    m.breath(185.93,208.147,.031,67,391,(.721,.14,-.528),.32,1.34,.361)
    m.breath(186.71,201.61,.018,643,2750,(.699,.48,-.514),.227,1.483,.261)
    m.orbit(191.,212.,.014,184.,.883,.8)
    for i in range(12):
        m.snap(188.46+i*.817,E(12)*m.r.uniform(.43,2.18),.0075,.71-.149*i,.086)
    # Secondary ingress crosses the screen in the opposite direction.
    m.bus('glassfall',.71)
    m.mark(200.42,'one ember in the void')
    m.mark(206.,'light under her jaw')
    m.mark(214.11,'flare in the slit pupil')
    m.bell(200.42,E(19),.037,.245,.394,.557,.0061)
    m.snap(200.61,1169,.027,.19,.058)
    m.breath(201,219,.009,1538,4476,(.377,-.471),.491,2.2,.481)
    m.bell(208.31,E(7),.024,-.237,.47,.361,.011)
    m.flow(211.,216.,.018,491.,963.,(.067,.261),.631,2.3,.112)
    m.bell(214.11,E(24),.029,.081,.52,.437,.0031)
    m.bell(215.23,E(36),.012,.26,.221,.507)
    m.breath(212.,234.,.019,193.,1183.,(.52,.21,-.547),.485,1.44,.817)
    m.breath(217.,234.,.0091,1621,5251,(-.531,.61),.47,1.34,1.612)

def outward(m):
    m.bus('distance',.496)
    m.mark(229.08,'past her shoulder')
    m.mark(236.45,'light returns along the crystal')
    m.flow(223,237.1,.046,478.3,84.,(.119,-.24),.614,1.813,.367)
    m.breath(224.,246.,.038,172,1334,(.34,.15,-.56),.225,1.693,.48)
    m.breath(225.51,240.2,.021,871,4676,(-.07,.45,.82),.254,1.34,.51)
    m.fall(229.75,46.25,.132,.341,-.042,.215)
    m.bell(236.45,E(19),.028,-.23,.214,.837,.006)
    m.breath(232.,268.,.021,118,546,(-.54,.27,.57),.777,1.268,1.836)
    m.breath(235.,267.,.016,213,1647,(.37,.06,-.361),.716,1.211,2.216)
    m.breath(248.15,268.11,.021,761,4259,(-.712,.712),.652,1.543,1.761)
    m.bus('delta',.263)
    m.mark(255.,'the outer aperture stops')
    m.mark(265.,'light reaches both ends')
    m.mark(267.84,'a thin line rises from the water')
    m.flow(241.,264.87,.037,67.,107.,(.37,-.266),.592,1.791,.72)
    friction(m,249.,268.,(.793,-.16,-.54,.42),177.,713.,.016)
    m.breath(251.,268.89,.021,126,774,(-.26,.17,.22),.71,1.931,1.827)
    for i in range(19):
        t=261.+m.r.uniform(-8.,6.)
        m.rain(t,m.r.uniform(618.,1761.),.0078,m.r.uniform(-.92,.751))
    m.bowl(261.91,19,.029,.411,.108,.0054,0,True)
    m.bowl(265.47,7,.048,-.183,.052,.0021,2,True)
    m.bell(268.26,E(31),.027,.176,.173,.724,.004)
    m.bell(272.74,E(19),.038,.196,.171,.628,.0041)
    m.breath(269.61,275.71,.026,211.,2126.,(.243,.072),.62,2.,.481)
    m.bus('fall',.312)
    m.mark(275.64,'the two rays meet')
    m.mark(277.08,'white pulse')
    m.mark(281.26,'front of the wave')
    m.mark(285.,'wind pulls her hair around')
    m.mark(289.42,'negative star')
    m.breath(274.,277.51,.041,440.,2619.,(-.42,.59,.01),.731,2.45,1.67)
    m.snap(275.64,921.,.083,.12,.094)
    m.fall(276.89,54.23,.229,.176,.0,.611)
    membrane(m,277.12,72.62,.777,.102,-.113)
    m.breath(276.54,283.27,.084,85.,419.,.07,.163,1.37,.807)
    m.breath(276.31,282.61,.039,371.,6740.,(-.247,.341),.11,1.683,.291)
    m.breath(277.07,291.18,.051,67,671,(.09,-.211,.181),.253,1.463,.851)
    m.flow(277.,289.63,.048,83.,34.2,.0,.428,1.68,.421)
    m.bus('foam',.249)
    for i,p in enumerate([-.83,.769]):
        offset=i*1.113
        m.breath(277.+offset,293.,.019,327,2953,(.013,p,p*.79),.381,1.07,.46)
        m.breath(279.+offset,293.,.0161,1899,8260,(.096,p),.37,1.219,.576)
        m.breath(279.23+offset,292.,.021,847,2479,(.14,p*.84),.538,1.81,.39)
        spray(m,280.2+offset,.054,p*.27)
        spray(m,285.84+offset,.029,p*.576)
        m.fall(281.16+offset,91,.079,.111,p*.54,.52)
        for k in range(11):m.rain(m.r.uniform(281.,290.),m.r.uniform(988.,3107.),.0067,p*.933)
    m.flow(286.91,291.31,.052,612.,97.,(.22,.07),.567,1.06,.41)
    m.snap(289.416,612.,.062,.058,.117)
    m.breath(288.,292.,.033,1066,6483,(-.541,.73),.56,1.64,.56)

def filmfx(m):
    previous(m)
    edge(m)
    outward(m)
def splice_ink(sound):
    # Restore the original woodcut and color transition for the first screenings.
    original=load(OLD/'sound/dawn.wav')
    x=gate((np.arange(len(original))/CELL-278.21)/1.59)[:,None]
    res=sound.copy()
    res[14*CELL:]=sound[14*CELL:]*(1.-x)+original*x
    return res
PAUSES=[
 (112.,116.61,119.9,123.,.218),
 (156.,161.84,164.1,166.27,.176),
 (173.1,174.81,175.419,175.989,.096),
 (177.1,178.72,180.37,183.16,.007),
 (266.4,269.86,271.16,272.42,.202),
 (273.23,274.42,275.167,275.92,.163),
 (289.79,292.17,293.19,293.9,.007)]
def firstdub(m,music,volume=1.226):
    take=m.spaceMix(music,1.,PAUSES,volume)
    return splice_ink(take)
if __name__=='__main__':
    m=Bed()
    filmfx(m)
    tape=firstdub(m,[])
    save(SCRATCH/'windtrack.wav',tape)
    report(tape)
