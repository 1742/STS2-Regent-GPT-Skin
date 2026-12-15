"""C: iron night. The blade's photographic contacts drive the stereo trajectory.
Low and high voices follow the *separate* measured areas of the void and its sky."""
from antiphon import *
from stock import EDIT

def crack(m):
    m.bus('tangent')
    m.envelope([(0,1.),(170,.97),(174.9,.477),(175.7,.171),(177.7,.26),(181.23,.46),
                (184.,.741),(186.2,.716),(189.,1.)])
    m.bus('prism',.454)
    trace=np.genfromtxt(SRC/EDIT/'trace.csv',delimiter=',',names=True)
    start,stop=174.63,189.47
    t=space((stop-start)/24.)
    f=start+24.*t
    x=np.interp(f,trace['frame'],trace['contactX'])
    p=(x*2.-1.)*.93
    rate=np.gradient(x,t)*.275
    touch=gate((f-175.6)/.47)*gate((187.173-f)/1.02)
    speed=gate((f-175.61)/5.1)*gate((188.47-f)/3.1)
    corner=gate((f-182.4)/3.43)
    # An inharmonic scratching transient, then a longer pitched ring reflected overhead.
    grain=airbed((stop-start)/24.,m.r,.81,49.,5267.)
    excit=band(grain,867.,3713.,3)
    hiss=band(grain,162.,761.,3)
    y=(.62*hiss+.314*excit)*(.617+.643*speed+.33*rate)
    y*=.436+.27*grain
    m.pan(start,.039*y*touch,p[:,None])
    for scale,n,drift,g in [(1.,-5.14,-1.26,.047),(2.032,-5.14,-.968,.021),(4.017,-5.14,-.471,.011),
                            (2.71,1.023,.07,.011),(1.63,12.,-.211,.007),(5.42,7.,-1.43,.007)]:
        frequency=E(n+drift*gate((f-175.421)/11.))*scale
        phi=TAU/RATE*np.cumsum(frequency*(1.+.007*grain+.006*rate))
        y=np.sin(phi)+.36*np.sin(phi*1.011+.7)
        y*=touch*(.643+.452*rate)*(.347+.564*corner+.369*gate((179.81-f)/2.81))
        m.pan(start,g*y,p[:,None])
    # This reversal unifies the glint and the lower wrist. Keep the noise moving after it.
    m.bowl(166.019,7,.049,-.713,.085,.0011,0,True)
    m.bowl(175.95,14,.067,-.513,.264,.00079,0)
    m.bowl(176.011,-5,.094,-.481,.289,.0013,2)
    m.snap(175.936,2493,.069,-.491,.106)
    m.breath(175.617,179.46,.044,193,3315,(-.713,-.354),.224,1.127,1.812)
    m.breath(174.74,178.31,.032,1721,11800,(-.931,-.233),.431,1.063,.571)
    m.bowl(184.79,19,.038,.679,.194,.0014,0)
    m.bell(186.02,E(31),.021,.76,.183,.421,.0021)
    m.flow(185.,191.41,.041,473,227,(.713,.619),.37,1.115,.27)

def wells(m):
    m.bus('chorus',.648)
    first,last=186.,283.
    t=space((last-first)/24.)
    F=t*24.+first
    measure=np.genfromtxt(SRC/EDIT/'shutters.csv',delimiter=',',names=True)
    u=np.interp(F,measure['f'],measure['dark'])
    L=np.interp(F,measure['f'],measure['B'])
    light=gate(L/.294)
    darkness=gate(u/.164)
    fade=gate((F-186.)/5.1)*gate((279.-F)/12.74)
    air=airbed((last-first)/24.,m.r,1.06,.6,74.)
    storm=band(m.r.normal(size=len(t)),81.,501.,3)
    m.pan(first,.0123*storm*(.74+.37*air)*darkness*fade,(-.413,.214,-.34,.213))
    for i,(n,p,v,k) in enumerate([(-36,.0,.041,0),(-24,-.132,.024,0),(-16.985,.33,.018,0),
                       (-11.95,-.351,.013,1),(-6,.44,.012,1),(0.,-.137,.009,1),(7,.521,.008,1)]):
        Fs=E(n+.131*np.cos(TAU*t*.27+i)*darkness+.027*air)
        a=TAU/RATE*np.cumsum(Fs)
        am=.864+.136*air+.116*np.sin(i+TAU*t*1.73)
        y=np.sin(a)+.39*np.sin(2.*a+.76*np.sin(.58*a))+.117*np.sin(5.*a-.46)
        cutoff=(darkness**1.24 if k==0 else np.sqrt(light))
        m.pan(first,v*am*cutoff*y*fade,p)
        m.score(first,last,n,'opening' if k else 'blind')
    # Ghost of the forging cell, now E - B - B flat.
    m.bowl(137.29,-17,.034,.266,.811,.031,1)
    m.bowl(186.73,-24,.074,.119,.443,.0054,1)
    m.bowl(200.19,7,.034,.331,.822,.029,0)
    m.bowl(214.017,6,.021,-.316,.724,.016,2)
    m.bowl(229.13,-29,.076,.04,1.37,.0083,1)
    m.bowl(261.6,-24,.06,.071,.373,.003,1)

def desks(m):
    # Use ensemble A in the first statement, the high exposed intervals of B in the void.
    orchestra=Bed()
    iron(orchestra)
    wind=Bed(733081)
    sequence(wind)
    both=[('earth',[(0,.346),(42,.723),(63,.557),(117,.806)]),
       ('alabaster',[(0,.316),(32,.391),(52,.763),(89,.704),(120,.336)]),
       ('viole',[(0,.566),(117,.491),(136,.591),(149,.732),(174,.31)]),
       ('steps',[(0,.617),(73,.318),(134,.387),(150,.681),(242,.574)]),
       ('arc',[(0,.741),(161,.562),(182,.062),(238,.33),(252,.59),(289,.474)]),
       ('nave',[(0,.043),(50,.0),(120,.0),(178,.089),(217,.251),(236,.076)]),
       ('horns',[(0,.33),(228,.117),(239,.311),(254,.56),(266,.714),(279,.73)])]
    # B and A have different writing on the same desks. The individual gain rides are deliberate.
    # Initial piano is left nearly bare, then the hammer excites more and more neighboring strings.
    blend=np.array([.733,.787,.874,.69,.967,.421,.973])
    for staff,(name,knots) in enumerate(both):
        p=envelope(m.t,knots)[:,None]
        m.bus(name,.817 if name in ('alabaster','nave','viole') else .483)
        m.track+=blend[staff]*((1.-p)*wind.layers[name]+p*orchestra.layers[name])
    m.notes.extend([(*line[:3],tag+'/'+line[3],line[4]) for tag,group in (('A',orchestra),('B',wind)) for line in group.notes])
    m.bus('earth',.572)
    m.choir(12.,72.,-24,-24,.0137,-.164,4,.391,.00143,.314)
    m.bus('nave')
    m.bowl(11.,-12,.039,-.28,1.21,.026,1)
    m.bowl(19.31,1,.019,.327,.95,.021,0)
    m.bowl(35.37,.0,.031,-.224,.92,.031,2)
    m.bus('arc')
    m.choir(186.52,216.,-29,-29,.027,.061,3,.479,.0009)
    m.choir(230.81,269.,-29,-29,.023,-.046,3,.62,.0011)
    m.choir(235.22,267.,-24,-24,.04,-.017,5,.749,.0013)
    # Remove the second exclamation from A and leave room before the downbeat.
    m.envelope([(0,1.),(263.,.943),(266.,.64),(268.,.05),(273.81,.0),(276.,.271),(281.,.528)])
    m.bus('steps')
    m.envelope([(0,.873),(226.,.916),(250.,.811),(267.,.943),(268.,.0)])
    m.bus('cold')
    m.envelope([(0,.864),(53,.871),(65,1.121),(112,1.076),(140,1.)])
    m.bus('distance')
    m.envelope([(0,.94),(219,.891),(229,.812),(242,.643),(257,.65),(266,.91)])
    m.bus('drop')
    m.envelope([(0,.677),(18,.731),(37,.878),(58,1.)])
    m.bus('air')
    m.envelope([(0,.813),(75,.773),(153,.684),(181,.82),(219,.687)])
    m.bus('delta')
    m.envelope([(0,1.),(247,.65),(267,.591),(268.,.91),(273.5,.84)])
    m.bus('foam')
    m.envelope([(0,.83),(280.,.753),(287.,.521),(293.,.284)])
    m.bus('fall')
    m.envelope([(0,.917),(278.,.897),(284.,.653),(287.,.627),(292.,.316)])

PAUSE_C=[(112.81,116.73,120.1,123.57,.141),(157.37,161.41,163.22,166.5,.221),
    (172.2,174.13,174.86,175.988,.12),(177.684,179.31,181.76,184.86,.017),
    (266.,269.17,272.647,276.36,.069),(289.2,292.17,293.14,293.81,.01)]

def iron_night():
    m=Bed()
    filmfx(m)
    crack(m)
    wells(m)
    desks(m)
    m.levels['rides']=[[(0,.917),(42,.904),(64,.936),(88,1.),(158,1.),
          (172,1.047),(182,1.064),(191,.938),(211,.931),(222,.981),(244,1.),(263,.919),
          (278,1.),(288,.861)]]
    return m

def take(folder,m,pauses=PAUSE_C,master=1.251,solo=True):
    p=new(folder)
    sound=m.spaceMix((*MUSIC,'chorus'),1.,pauses,master)
    masterOut=splice_ink(sound)
    write_score(p,m)
    save(p/'mix.wav',masterOut)
    report(masterOut)
    if solo:
        for k,keys in [('score',(*MUSIC,'chorus')),('effects',[n for n in m.layers if n not in (*MUSIC,'chorus')])]:
            s=m.spaceMix((*MUSIC,'chorus'),1.,pauses,master,keys)
            save(p/(k+'.wav'),s[:294*CELL])
    ffrun('-i',SRC/'v200/floor/rush.mp4','-i',p/'mix.wav','-c:v','copy','-c:a','aac','-b:a','304k',
          '-movflags','faststart','-shortest',p/'projection.mp4')
    return p
if __name__=='__main__':take('v203/iron-night',iron_night())
