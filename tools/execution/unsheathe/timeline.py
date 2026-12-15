"""Edit time 24fps, starting at 0. Source ranges include both ends."""
from blocking import TAKES
from reels import time
EDITS={}
PIN=[('liftcut',[(2,9)]),('liftGuide',[(14,19),(20,36)])]
def sweep(t):
    return [(t+4,t+13),.546,.205,False,
            [(t+4,.066),(t+6,.23),(t+8,.41),(t+10,.75),(t+12,.98),(t+13,1)]]

def first_pass():
    reach=[('onset',[(0,26),29,34])]
    draw=[('withdraw',[5,7,(9,27),30,33,36])]
    orbit=[('wheel',[1,(3,24),(26,35)])]
    a,b,t=time(reach),time(reach+draw),time(reach+draw+orbit)
    seq=reach+draw+orbit+PIN
    n=time(seq)
    return dict(take='span',seq=seq,cut=sweep(t),peak=t+9,
        lens=[(0,0),(14,13),(a-2,24),(a+7,34),(a+14,42),(b,47),(b+14,57),(b+21,63),(t,72),(t+9,81),(n-1,106)],
        camera=[(0,1.17,-.012,-.035,-1.3),(12,1.035,0,0,0),(a-4,1.056,.02,.018,0),
                (a+6,1.21,.07,.057,2.5),(a+14,1.023,0,0,0),(b,1,0,0,0),
                (b+14,1.141,-.035,.021,-1.8),(b+22,1.093,-.031,0,1),(t,1.045,0,.001,0),
                (t+6,1.085,-.018,0,1),(t+13,1.055,0,0,-1),(t+18,1,0,0,0),(n-1,.82,-.065,.031,0)],
        select=[0,7,16,22,a,a+7,a+12,b,b+10,b+14,b+20,b+26,t+2,t+10,t+15,n-1])
EDITS['v251/span']=first_pass()

def span_iris():
    reach=[('onset',[(0,26),29,33])]
    draw=[('transom',[5,9,(11,24),26,29,33,36])]
    orbit=[('trace',[1,(3,12),14,(16,23),25,27,(28,36)])]
    a,b,t=time(reach),time(reach+draw),time(reach+draw+orbit)
    seq=reach+draw+orbit+PIN
    n=time(seq)
    return dict(take='span',seq=seq,cut=sweep(t),peak=t+9,
        lens=[(0,0),(14,13),(a-2,24),(a+8,34),(a+14,42),(b,47),(b+12,57),(b+21,63),(t,72),(t+9,81),(n-1,106)],
        camera=[(0,1.19,-.012,-.035,-1.3),(12,1.035,0,0,0),(a-4,1.056,.02,.018,0),
                (a+3,1.125,.047,.022,2.1),(a+8,1.175,.056,-.012,.4),(a+14,1.04,.016,0,-.3),(b,1,0,0,0),
                (b+11,1.17,0,.058,-1.2),(b+13,1.082,.016,-.017,.6),(b+22,1.075,-.023,0,1),(t,1.038,0,.001,0),
                (t+6,1.085,-.018,0,1),(t+13,1.055,0,0,-1),(t+18,1,0,0,0),(n-1,.82,-.065,.031,0)],
        select=[0,7,16,22,a,a+5,a+8,b,b+6,b+11,b+14,b+19,t+2,t+10,t+15,n-1])
EDITS['v251/iris']=span_iris()

def rain_catch():
    reach=[('uplook',[(0,21),23,25,29,34])]
    pull=[('downpull',[(2,23),25,28,31,35])]
    a=time(reach)
    b=time(reach+pull)
    return dict(take='rain',seq=reach+pull,peak=b-1,
        lens=[(0,0),(9,8),(17,16),(a,23),(a+6,30),(a+13,37),(b-1,47)],
        camera=[(0,1.67,.07,.177,-2.1),(6,1.4,.06,.163,-.5),(13,1.12,.03,.035,0),
            (a-4,1.025,0,.009,0),(a+2,1.07,.02,.021,0),(a+7,1.53,.137,-.097,1.45),
            (a+12,1.813,.183,-.101,2.5),(a+16,1.51,.103,-.034,.8),(a+22,1.04,.01,-.004,0),(b,1,0,0,0)],
        select=[0,8,14,21,a,a+4,a+6,a+8,a+12,a+17,a+20,b-1])
EDITS['v251/catch']=rain_catch()

def rain_pass():
    r=rain_catch()
    a=time(r['seq'])
    r['seq'].append(('passage',[2,(4,10),11,12,14,(16,27),30,33,36]))
    b=time(r['seq'])
    r['camera'][-1:]=[(a+2,1,0,0,0),(a+9,1.023,0,0,0),(a+12,1.16,.003,.05,2.6),
        (a+15,1.113,.052,.014,-1.15),(a+20,1.085,.021,0,-.5),(b,1.037,0,0,0)]
    r['lens']+=[(a+10,57),(a+17,65),(b,76)]
    r['peak']=b-1
    r['select']=[0,11,21,26,31,38,44,49,a+5,a+8,a+10,a+12,a+15,a+18,a+20,b-1]
    return r
EDITS['v251/passage']=rain_pass()

def rain_ring():
    r=rain_pass()
    t=time(r['seq'])
    r['seq'].append(('stillcut',[(0,12),(14,35,2),37,38]))
    n=time(r['seq'])
    r['camera']+=[(t+3,1.057,0,.012,1.1),(t+11,1.043,0,0,0),(n-1,.76,-.035,.017,0)]
    r['lens']+=[(t+4,88),(t+12,99),(n-1,113)]
    r['cut']=[(t+2,t+6),.51,.172,False]
    r['peak']=t+4
    r['select']=[0,13,20,29,35,40,47,58,61,65,71,t,t+4,t+7,t+14,n-1]
    return r
EDITS['v252/ring']=rain_ring()

def peephole():
    seq=[('enter',[(0,27),30,33,36])]
    return dict(take='inside',seq=seq,peak=27,lens=[(0,0),(12,9),(19,16),(25,23),(30,26)],
        camera=[(0,1.23,0,-.015,0),(8,1.111,0,0,0),(16,1.037,0,0,0),
                (24,1,0,0,0),(31,1.075,.023,-.012,1.04)],
        inside=[(0,.092,.044,-.221),(5,.219,.031,-.205),(12,.472,-.062,-.196),
             (17,.618,-.064,-.239),(25,.881,.087,-.293),(33,1.302,.144,-.311),(40,2.56,.079,-.25)],
        select=[0,2,5,8,12,14,16,18,20,22,26,30])
EDITS['v256/look']=peephole()

def flight():
    r=peephole()
    a=time(r['seq'])
    r['seq'].append(('surface',[(1,16),18,21,25,30,34,37]))
    b=time(r['seq'])
    r['camera']+=[(a+6,1.158,.048,.001,3.1),(a+9,1.202,.039,.006,.9),(a+14,1.023,-.006,0,0),(b-1,1,0,0,0)]
    r['lens']+=[(a+9,34),(a+15,41),(b,45)]
    r['peak']=b-1
    r['select']=[0,5,12,16,18,22,26,a,a+4,a+6,a+8,a+9,a+10,a+13,a+16,b-1]
    return r
EDITS['v256/flight']=flight()

def high_arc():
    r=flight()
    t=time(r['seq'])
    r['seq'].append(('overhead',[1,(3,25),27,30,34,37]))
    n=time(r['seq'])
    r['camera']+=[(t+6,1.026,.003,.003,0),(t+11,1.044,.005,.003,1.2),
        (t+15,.876,.0,-.032,1.2),(t+19,1.055,0,.015,1.03),(n,1.076,0,.019,-1.)]
    r['lens']+=[(t+4,49),(t+9,54),(t+14,59),(t+18,66),(n,74)]
    r['peak']=n-1
    r['select']=[1,10,17,23,28,37,40,48,t,t+6,t+9,t+12,t+14,t+16,t+19,n-1]
    return r
EDITS['v256/arc']=high_arc()

def first_inside():
    r=high_arc()
    r['camera'][-3]=(68,1.063,0,.004,1.2)
    t=time(r['seq'])
    r['seq'].append(('shore',[(0,18),20,22,25,28,31,34,36,38]))
    n=time(r['seq'])
    r['lens']+=[(t+5,84),(t+13,92),(n-1,109)]
    r['camera']+=[(t+5,1.009,0,0,0),(t+10,1.071,-.025,.021,-1.3),(n-1,1.13,-.042,.025,0)]
    r['cut']=[(t+2,t+8),.536,.324,False]
    r['peak']=t+5
    r['select']=[2,10,16,22,29,37,43,52,59,63,67,73,t+3,t+7,t+15,n-1]
    return r
EDITS['v256/inside']=first_inside()

def rain_release(r):
    t=time(r['seq'])
    r['seq'].append(('reachcut',[(2,9),10,12,13,14,16,17,18,20,22,24,(25,31),33,35,37,38]))
    n=time(r['seq'])
    r['camera']+=[(t+5,1.076,0,.012,.37),(t+10,1.115,.011,.037,.87),(t+14,1.147,-.008,.016,-1.34),
                  (t+18,.976,-.013,.003,0),(n-1,.786,-.036,.016,0)]
    r['lens']+=[(t+5,81),(t+10,87),(t+14,91),(t+18,100),(n-1,113)]
    r['cut']=[(t+6,t+16),.511,.217,False,[(t+6,.034),(t+8,.161),(t+11,.465),(t+13,.76),(t+15,.967),(t+16,1.)]]
    r['peak']=t+11
    r['select']=r['select'][:11]+[t+2,t+8,t+13,t+17,n-1]
    return r
EDITS['v252/valley']=rain_release(rain_pass())

def outside():
    reach=[('plungeIn',[0,0,1,1,(2,8),11,15,19,22,(24,30)])]
    inside=[('enter',[0,3,6,9,10,(12,26),28,31,36])]
    a=time(reach)
    b=time(reach+inside)
    return dict(take='inside',seq=reach+inside,peak=b-1,
       camera=[(0,.798,-.065,0,1.7),(3,.995,0,0,0),(10,1.016,0,0,0),(a-6,1.127,-.058,-.023,0),
             (a-2,1.465,-.218,-.048,-2.6),(a-1,1.963,-.49,-.1,-6),
             (a,1.248,.014,-.014,0),(a+5,1.084,0,0,0),(a+12,1.037,0,0,0),(b-6,1,0,0,0),
             (b,1.075,.023,-.012,1.04)],
       lens=[(0,50),(10,26),(a-1,4),(a,0),(a+7,10),(a+14,17),(b-4,22),(b-1,26)],
       reverse_at=a,
       inside=[(0,.099,.037,-.259),(4,.307,.011,-.219),(8,.508,-.077,-.186),
           (14,.693,-.016,-.201),(19,.908,.09,-.257),(25,1.413,.111,-.297),(31,2.25,.04,-.23)],
       select=[0,3,6,11,15,a-4,a-2,a-1,a,a+2,a+6,a+10,a+12,a+17,a+19,b-1])
EDITS['v256/reverse']=outside()

def surfacing():
    r=outside()
    a=time(r['seq'])
    r['seq'].append(('surface',[(1,16),18,21,25,30,34,37]))
    b=time(r['seq'])
    r['camera']+=[(a+6,1.158,.048,.001,3.1),(a+9,1.202,.039,.006,.9),(a+14,1.023,-.006,0,0),(b-1,1,0,0,0)]
    r['lens']+=[(a+9,34),(a+15,41),(b-1,45)]
    r['peak']=b-1
    r['select']=r['select'][:11]+[a,a+5,a+9,a+12,b-1]
    return r
EDITS['v256/pull']=surfacing()

def over_back():
    r=surfacing()
    c=time(r['seq'])
    r['seq']+=[('overhead',[1,(3,17)])]
    t=time(r['seq'])
    r['seq']+=[('descent',[1,(2,10),12,16,20,26,32,37])]
    b=time(r['seq'])
    r['lens']+=[(c+5,51),(c+11,56),(t-1,60),(t+4,66),(t+9,72),(b-1,75)]
    r['camera']+=[(c+4,1.045,0,0,1),(c+11,1.163,.01,-.039,3.2),(t-1,1.067,0,0,1.68),
           (t+5,1.06,0,.008,-1.48),(t+9,1.098,0,.023,-1),(b-1,1.034,0,0,0)]
    r['peak']=b-1
    r['select']=[0,8,18,25,33,42,51,63,c+6,c+10,c+12,t-1,t+2,t+4,t+7,b-1]
    return r

def close_first(r):
    t=time(r['seq'])
    r['seq'].append(('shore',[(0,3),4,6,7,9,11,13,(14,20),22,24,26,28,31,34,37,38]))
    n=time(r['seq'])
    r['lens']+=[(t+5,84),(t+14,92),(n-1,109)]
    r['camera']+=[(t+3,1.065,.014,.02,.86),(t+8,1.044,-.012,.012,-.6),(n-1,1.149,-.047,.036,0)]
    r['cut']=[(t+2,t+8),.536,.324,False]
    r['horizon']=[(t+2,.477,.296),(t+5,.318,.071),(t+10,.504,.318),(n-1,.499,.366)]
    r['peak']=t+5
    r['select']=r['select'][:12]+[t-2,t+5,t+11,n-1]
    return r
EDITS['v257/reverse']=close_first(over_back())

def flank(r=None):
    # The near palm only overlaps the face for one pose. Keep the waist visible.
    if r is None:r=rain_catch()
    a=time(r['seq'])
    r['seq']+=[('lee',[2,4,6,(8,11),12,14,16,18,20,21,(22,29),31,34,37])]
    b=time(r['seq'])
    r['camera'][-1:]=[(a+1,1,0,0,0),(a+7,1.022,.003,.011,.44),(a+9,1.127,.01,.046,2.3),
        (a+12,1.136,.041,.02,-1.62),(a+17,1.041,0,0,-.3),(b,1.028,0,.004,0)]
    r['lens']+=[(a+8,56),(a+13,65),(b,76)]
    r['peak']=b-1
    r['select']=[0,11,21,26,31,38,44,a-2,a+3,a+6,a+8,a+9,a+11,a+13,a+18,b-1]
    return r
EDITS['v257/flank']=rain_release(flank())

def glint():
    r=outside()
    a=time(r['seq'])
    r['seq'].append(('skim',[2,5,7,(9,18),20,(21,25),28,32,36]))
    b=time(r['seq'])
    r['camera']+=[(a+4,1.149,.03,.034,1.6),(a+10,1.27,.067,.063,4.4),
                 (a+14,1.181,.03,.024,1.2),(a+17,1.068,.027,.027,-1.05),(b-1,1.023,0,0,0)]
    r['lens']+=[(a+6,31),(a+11,34),(a+16,39),(b-1,45)]
    return r

def summit(r,ascent):
    c=time(r['seq'])
    r['seq'].append(ascent)
    t=time(r['seq'])
    # Match the raised arm over her crown, hold the apex and drop with it.
    r['seq'].append(('descent',[(1,6),8,10,13,18,25,34]))
    b=time(r['seq'])
    r['lens']+=[(c+4,50),(t-7,56),(t-1,60),(t+4,67),(t+8,72),(b-1,75)]
    r['camera']+=[(c+4,1.061,.006,.01,1),(t-9,1.129,0,-.04,2.4),(t-4,1.214,.024,-.01,3.2),
           (t-1,1.246,0,-.024,1.2),(t+4,1.063,0,.008,-1.5),(t+7,1.064,.002,.015,-.48),(b-1,1.123,.019,.017,0)]
    r['peak']=b-1
    r['select']=[0,8,19,25,33,42,55,c-2,c+5,t-9,t-5,t-2,t+1,t+3,t+6,b-1]
    return r

def crossing():
    return summit(glint(),('overhead',[1,(3,17),17]))
EDITS['v257/crossing']=close_first(crossing())

def contact():
    # Cut in on the closing hand. Let the iris shot take the accent instead of
    # waiting with the weapon out, then let the foreground carry us past her.
    reach=[('onset',[(0,19),21,23,(24,27),31])]
    draw=[('transom',[6,9,11,12,13,14,15,16,16,17,17,17,17,18,19,20,21,23,25,28,32,36])]
    around=[('trace',[(1,9),10,12,14,(16,22),24,26,(28,32),35,37])]
    a,b,t=time(reach),time(reach+draw),time(reach+draw+around)
    seq=reach+draw+around+PIN
    n=time(seq)
    return dict(take='span',seq=seq,cut=sweep(t),peak=t+9,
        lens=[(0,0),(13,14),(a-3,24),(a+10,34),(a+15,42),(b,47),(b+10,56),
              (b+18,63),(t,72),(t+9,81),(n-1,106)],
        camera=[(0,1.336,.042,.026,-1.4),(12,1.036,0,.004,0),(a-6,1.037,.005,.009,0),
              (a-5,1.899,-.256,-.177,-2.1),(a+1,2.23,-.312,-.228,0),
              (a+3,1.212,.058,.035,2.1),(a+6,1.082,.026,.024,.6),(a+8,1.136,.046,.017,.5),
              (a+12,1.394,.023,.047,0),(a+15,1.162,.034,.018,-.9),(b,1,0,0,0),
              (b+10,1.176,0,.063,-1.4),(b+12,1.077,.015,-.016,.6),
              (b+19,1.087,-.021,0,.93),(t,1.038,0,.001,0),
              (t+6,1.085,-.018,0,1),(t+13,1.055,0,0,-1),(t+18,1,0,0,0),(n-1,.82,-.065,.031,0)],
        select=[0,8,15,a-3,a,a+6,a+10,b,b+5,b+11,b+14,b+19,t+2,t+10,t+15,n-1])
EDITS['v257/contact']=contact()

def eyeline():
    # Run along her forearm into the eye shot without cutting back to a medium.
    ed=contact()
    ed['camera'][5:7]=[(30,2.095,-.303,-.193,-1.6),(31,1.81,-.142,-.082,0),
                         (33,1.334,.024,.046,.5)]
    return ed
EDITS['v257/eyeline']=eyeline()

def weight():
    # Let the crystal start to emerge above the head in the wide shot.
    # Her eyes then meet ours in the new low-angle close shot.
    r=rain_catch()
    r['seq'][1:]=[('downpull',[(2,8)]),('plumb',[(12,16),17,17,(18,25),27,30,33,37])]
    b=time(r['seq'])
    r['camera'][5:]=[(32,1.154,.047,.042,1.32),(33,1.067,.016,.019,0),(37,1.12,.021,.036,-.48),
             (40,1.236,.04,.031,.2),(45,1.119,.03,.027,-.96),(b,1,0,0,0)]
    return r

EDITS['v257/weight']=rain_release(flank(weight()))

def crest():
    return summit(glint(),('climb',[1,(3,7),9,10,11,(12,21),22,24,26,29,34,37]))
EDITS['v257/crest']=close_first(crest())

def one_draw():
    # A true 56-frame H3 take between latch and coil with only the spread as a guide.
    reach=[('onset',[(0,26),29,33])]
    link=[('unison',[(0,11),14,16,18,21,24,26,28,30,(31,55)])]
    a,t=time(reach),time(reach+link)
    seq=reach+link+PIN
    n=time(seq)
    return dict(take='span',seq=seq,cut=sweep(t),peak=t+9,
        lens=[(0,0),(14,13),(a-2,24),(a+6,34),(a+14,47),(a+21,53),(a+26,58),(a+31,62),(a+37,66),
              (t,72),(t+9,81),(n-1,106)],
        camera=[(0,1.246,.027,.01,-1.4),(12,1.015,0,0,0),(a-2,1.083,.025,.022,0),
              (a+5,1.236,.059,.033,1.9),(a+10,1.053,.018,.012,.7),(a+13,1,0,0,0),
              (a+19,1.092,.036,.03,-.79),(a+24,1.389,.092,.074,-1.87),(a+28,1.497,-.023,.108,-.72),
              (a+33,1.177,-.042,.04,1.5),(t,1.038,0,.001,0),
              (t+6,1.085,-.018,0,1),(t+13,1.055,0,0,-1),(t+18,1,0,0,0),(n-1,.82,-.065,.031,0)],
        select=[0,8,15,24,a+2,a+6,a+13,a+19,a+23,a+26,a+30,a+36,t+2,t+10,t+15,n-1])
EDITS['v257/unison']=one_draw()

# Three screening cuts. The B and C releases have independent animation.
EDITS['v258/span']=eyeline()

def clear_sky():
    r=crossing()
    t=time(r['seq'])
    r['seq']+=[('hushcut',[3,5,6,8,9,10,12,14,15,17,18,(19,28),30,33,35,36,37,38])]
    n=time(r['seq'])
    r['lens']+=[(t+4,79),(t+8,84),(t+13,91),(n-1,109)]
    r['camera']+=[(t+2,1.137,.019,.026,.68),(t+8,1.053,.002,.012,-.81),
            (t+13,1.018,0,0,0),(n-1,1.14,-.042,.039,0)]
    r['cut']=[(t+1,t+13),.48,.30,False,[(t+1,.04),(t+3,.156),(t+5,.292),
               (t+7,.509),(t+9,.681),(t+11,.916),(t+13,1.)]]
    r['horizon']=[(t+1,.476,.304),(t+8,.453,.299),(t+14,.479,.34),(n-1,.521,.35)]
    r['peak']=t+7
    r['select']=[0,13,20,26,32,43,55,65,73,79,82,94,t+3,t+9,t+13,n-1]
    return r
EDITS['v258/inside']=clear_sky()

def rain_sky():
    r=flank(weight())
    t=time(r['seq'])
    r['seq']+=[('reachcut',[(2,9),10,12,13,14,16,17]),
               ('fallwind',[1,2,3,4,4,(5,12),14,16,18,19,20,21])]
    n=time(r['seq'])
    r['camera']+=[(t+5,1.076,0,.012,.37),(t+10,1.115,.011,.037,.87),
                  (t+13,1.092,.005,.008,-.38),(t+15,1.355,-.045,.093,-1.01),
                  (t+19,1.041,-.037,.005,-.28),(t+24,.939,-.038,.009,0),(n-1,.803,-.044,.02,0)]
    r['lens']+=[(t+5,81),(t+10,87),(t+14,91),(t+18,100),(n-1,113)]
    r['cut']=[(t+5,t+16),.476,.19,False,[(t+5,.027),(t+7,.174),(t+10,.427),
            (t+13,.751),(t+15,.961),(t+16,1.)]]
    r['horizon']=[(t+5,.308,.108),(t+12,.36,.156),(t+16,.486,.123),(n-1,.547,.239)]
    r['peak']=t+11
    r['select']=[0,10,16,24,31,37,42,50,58,62,68,t+5,t+10,t+13,t+16,n-1]
    return r
EDITS['v258/rain']=rain_sky()
