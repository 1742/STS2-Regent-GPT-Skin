"""Water, paper and a wordless upper register for the second dub."""
from resonance import np, space, onset, band, arc, TAU, RATE, CELL, gate, note as N

def automix(m,bus,points):
    x=np.arange(m.samples)/CELL
    m.layers[bus]*=np.interp(x,*zip(*points))[:,None]

def mouth(m,f,last,h,volume,pan,peakt=.79):
    """Small choir with a changing vowel. Avoid perfectly phase-locked formants."""
    t=space((last-f)/24.)
    u=gate((t/t[-1]-.12)/.67)
    envelope=arc(t,peakt,1.51)
    for j in (-1,0,1):
        phase=m.r.uniform(0.,TAU)
        rate=m.r.uniform(4.1,5.82)
        freq=h*(1.+.0022*j+.0025*np.sin(TAU*rate*t+phase)*u+.0023*np.sin(8.87*t+phase))
        freq*=1.-.011*np.exp(-t/.16)
        phi=TAU/RATE*np.cumsum(freq)+phase
        y=np.zeros(len(t))
        for k in range(1,min(38,int(5420./h)+1)):
            c=k*h
            a=(.13+.46*np.exp(-.5*((c-399.-277.*u-43.*j)/121.)**2)
               +.38*np.exp(-.5*((c-907.-158.*u-49.*j)/144.)**2)
               +.12*np.exp(-.5*((c-2480.-373.*u-78.*j)/321.)**2))
            y+=a*np.sin(k*phi-.37*k)/k**.78
        y+=.048*band(m.r.normal(size=len(t)),512,3120,3)
        y*=envelope*(1.+.086*np.sin(8.82*t+phase))
        m.pan(f,volume*y,(pan+.202*j,pan+.31*j))

def spray(m,f,v,p):
    # Direct splash, spray and a resonant inner surface. Micro-drops are deliberately short.
    m.breath(f-.13,f+2.28,.52*v,890,7190,p,.142,1.74,.417)
    m.breath(f-.02,f+4.14,.49*v,253,1436,p,.073,1.35,.815)
    for _ in range(46):
        a=m.r.exponential(.93)
        t=space(m.r.uniform(.018,.06))
        h=m.r.uniform(863,6395)
        c=h*(.974+.098*(1.-np.exp(-t/.0036)))
        y=np.sin(TAU/RATE*np.cumsum(c))*onset(t,.00061,m.r.uniform(.0017,.0096))
        m.pan(f+a,v*m.r.uniform(.047,.206)*y,p+m.r.uniform(-.38,.38))
    m.bell(f+.052,N(7),.305*v,p,.312,.213,.0065)

def settle(m,version):
    # Print the same effects from dub 1, then make room for the acoustic elements.
    automix(m,'water',[(0,.218),(24,.271),(44,.883),(270,.89),(287,.48),(295,.29),
                       (296,.79),(299,1.),(350,.512)])
    automix(m,'glass',[(0,.9),(66,.8),(90,.871),(111,.976),(126,.74),(150,.77),
                       (164,.38),(171,.535),(176,.713),(178,.73),(184,.73),
                       (205,.61),(232,.72),(267,.68),(272,.33),(290,.83),
                       (304,.777),(308,.248),(312,.32),(313,.827),(321,.939),(378,.876)])
    automix(m,'orchestra',[(0,.792),(54,.694),(83,.752),(118,.72),(159,.771),(177,.779),
                           (226,.65),(263,.616),(282,.774),(341,.547),(380,.69)])
    automix(m,'air',[(0,.935),(70,1.),(140,.901),(203,.843),(228,.83),(253,.83),
                     (266,.61),(275,.749),(320,.934)])
    automix(m,'wood',[(0,.876),(281,.91),(291,.55),(294,.799),(302,.796),
                      (305,.95),(312,.9),(314,.986),(319,.9)])
    m.bus('water')
    spray(m,11.,.076,.046)
    spray(m,19.,.042,.122)
    spray(m,295.85,.061,.012)
    m.bus('glass')
    m.bell(7.76,N(26),.013,.61,.59,.71,.012)
    m.bell(13.4,N(24),.016,-.23,.63,.223,.014)
    m.bell(20.65,N(19),.026,.19,.601,.312,.026)
    m.bus('choir')
    for a,b,h,v,pan in [(11,53,2,.015,-.134),(21,66,0,.022,.33),(43,81,-5,.019,-.38),
                          (79,119,0,.024,.23),(87,118,7,.021,-.352),(93,119,12,.012,.17),
                          (121,165,2,.016,.09),(136,164,-10,.028,-.34),
                          (190,228,-5,.014,-.31),(194,242,0,.024,.42),
                          (214,276,-12,.038,.181),(217,278,-5,.031,-.36),
                          (229,277,0,.035,.54),(232,277,7,.024,-.21),
                          (242,276,4,.031,-.42),(249,275,12,.017,.211),
                          (324,390,-5,.018,-.23),(332,419,0,.015,.39),(345,416,4,.014,.133),
                          (356,413,7,.01,-.36)]:
        mouth(m,a,b,N(h),v,pan)
    m.bus('wood')
    m.mark(300.81,'stamp strikes paper')
    m.breath(300.79,302.32,.103,413,4206,-.03,.094,1.21,.62)
    m.breath(300.98,304.03,.087,76,479,.17,.097,2.03,.7)
    m.snap(300.963,164,.15,.046,.13)
    m.snap(301.12,213,.104,-.162,.2)
    m.breath(308.76,313.35,.034,288,1691,(-.44,.0),.875,1.281,.387)
    m.breath(310.81,313.09,.024,2812,8892,(.67,.0),.764,1.803,.62)
    m.breath(313.01,314.49,.077,1038,6392,-.04,.064,1.4)
    m.bus('weight')
    m.fall(175.94,44,.096,.11,.012,.18)
    m.breath(184.38,205,.019,58,194,(-.46,.321),.41,1.31,.79)
    m.breath(236,273,.021,53,185,(.38,-.19),.786,1.14,.59)
    m.breath(300.73,304.84,.09,43,237,.04,.161,1.37,.83)
    m.breath(313.,321.,.092,42,184,-.073,.092,1.26,.81)
    # Slivers moving in opposed stereo directions only after the white-ground cut.
    m.bus('chips')
    for i in range(36):
        a=m.r.uniform(.3,6.02)
        p=m.r.choice([1.,-1.])*a*.129
        m.snap(313.+a,m.r.uniform(667,2817),m.r.uniform(.014,.047),p,m.r.uniform(.014,.079))
    m.bus('air')
    m.breath(38.,55.,.0085,321,2921,(-.02,-.31),.563,2.12,.82)
    m.breath(62,72,.016,531,2758,(.49,-.086),.762,2.241,.79)
    m.breath(152,162.,.014,480,2861,(-.61,.061),.63,1.79,.579)
    m.breath(206,223,.013,731,5580,(-.079,.046),.62,2.84,.632)
    m.breath(349,368,.0085,768,4281,(.24,-.03),.426,1.75,.6)
