"""Glassy friction and tiny shards at the break in the night. Times in film frames."""
from soundfield import *

def glass(m,kind):
    if not kind:return
    m.bus('prism')
    m.envelope([(164.,.74),(173.,.49),(175.4,.14),(178.,.16),(182.,.18),(186.,.21),(192.,.391)])
    m.bus('tangent')
    m.envelope([(173.,1.),(175.7,.577),(178.,.39),(186.6,.631),(189.,1.)])
    m.bus('tension',.267)
    t=space(.75)
    f=174.+24.*t
    trace=np.genfromtxt(SRC/EDIT/'trace.csv',delimiter=',',names=True)
    x=np.interp(f,trace['frame'],trace['contactX'])
    p=x*1.94-.97
    air=band(m.r.normal(size=len(t)),229,1793,4)
    noise=band(m.r.normal(size=len(t)),2687,9823,4)
    drive=gate((f-175.47)/.52)*gate((187.06-f)/1.33)
    motion=gate(np.gradient(x,t)*.241)
    wire=airbed(t[-1]+1./RATE,m.r,.79,29.,238.)
    graphite=(.3*air+.23*noise)*(.72+.35*wire)
    graphite*=drive*(.53+.66*motion+.46*gate((f-182.33)/4.))
    m.pan(174.,.042*graphite,p[:,None])
    m.breath(174.29,179.66,.0231,971,3440,(-.93,-.24),.472,2.1,2.7)
    m.breath(175.4,179.87,.032,81,641,(-.68,.006),.341,2.389,.42)
    m.breath(181.56,188.,.038,731,3714,(.0,.91),.673,1.4,.32)
    m.breath(181.19,188.3,.017,3522,9781,(.0,.91),.719,1.6,.62)
    # A dispersive reflection leaves the crystal, shivers, dies somewhere beyond it.
    m.bus('edge',.58)
    m.snap(175.986,4671.,.041,-.717,.0547)
    for u,d,h,k,g,pan in [(175.931,.131,1561.,.493,.042,-.63),
                            (176.017,.289,2471.,.947,.019,-.39),
                            (176.073,.377,807.1,.723,.037,-.312),
                            (185.167,.221,2369.,.931,.012,.713)]:
        dt=space(d*4.6)
        z=dt/d
        phase=TAU*h*(dt+.00071*(1.-np.exp(-dt/.00171)))
        bell=np.sin(phase)*onset(dt,.00037,d)
        bell+=.371*np.sin(phase*1.007+.812)*onset(dt,.00064,d*.473)
        bell+=.217*np.sin(phase*1.83+.12)*onset(dt,.0013,d*.262)
        m.pan(u,g*bell,pan)
        m.pan(u+.1741,k*g*bell*.43,-pan*.54)
    m.bus('chips',.34)
    for u,h,k in [(175.924,2172.,.081),(176.019,1711.,.053),(176.31,3177.,.041),
                  (176.47,4583.,.017),(184.44,3619.,.011),(185.78,7241.,.015),(186.06,1193.,.032)]:
        m.snap(u,h,k,np.interp(u,f,p),m.r.uniform(.021,.064))
    if kind==1:return
    # Fracture resonances and short crossings around a traveling pressure front.
    m.bus('chips')
    for u in np.sort(m.r.uniform(175.83,186.31,92)):
        loss=1.-.8*gate((u-176.)/2.)+.473*gate((u-181.7)/3.8)
        dt=space(.079)
        freq=m.r.uniform(1573.,5631.)*(.981+.131*gate((u-176.)/10.))
        q=band(m.r.normal(size=len(dt)),freq*.45,freq*1.8,3)
        phi=TAU*freq*(dt+.001*(1.-np.exp(-dt/.0027)))
        weight=loss*m.r.uniform(.0041,.021)
        m.pan(u,weight*(np.sin(phi)+.313*q)*onset(dt,.00019,m.r.uniform(.001,.021)),
              float(np.clip(np.interp(u,f,p)+m.r.normal()*.147,-.971,.971)))
    m.bus('whistle',.229)
    for n,h in enumerate((1813,2771,4261)):
        omega=h*(1.063-.131*gate((f-175.)/4.7)+.091*np.tanh(.5*(f-183.13))+.009*wire)
        excite=signal.sosfilt(signal.butter(2,417,fs=RATE,output='sos'),noise)
        phi=TAU/RATE*np.cumsum(omega)
        tone=np.sin(phi)*(.617+.214*wire)+.34*np.sin(1.003*phi+.53)
        m.pan(174.,(.013/(1.+.24*n))*tone*drive,p[:,None])
    m.flow(175.77,179.07,.042,672.,172.,(-.57,-.17),.37,1.271,.317)
    m.flow(181.56,187.07,.027,91.,315.,(.03,.83),.64,1.71,.168)
    m.breath(185.51,193.,.016,317,1691,(.873,-.312),.193,1.677,.377)
    if kind==2:return
    # Let contact be continuous under a music-only fermata.
    m.levels['tangent']=.77
    m.levels['whistle']=.413
    m.levels['chips']=.791
    m.levels['prism']=.743
    m.levels['tension']=.784
    m.levels['edge']=.897
    m.bus('tension')
    m.breath(175.77,187.13,.016,317.,3241.,(-.81,.05,.857),.26,1.19,.312)
    m.breath(175.86,182.11,.021,1041.,9714.,(-.641,.061),.137,1.7,.39)
    m.bus('whistle')
    m.bowl(182.67,8,.026,.53,.27,.0021,0,True)

def variant(m,k):
    glass(m,k)
    pauses=list(PAUSE_C)
    if k in (1,2):pauses[3]=(177.041,179.71,181.047,185.314,.118)
    if k==3:
        pauses[3]=(177.114,179.52,181.3,185.297,.496)
        for name in (*MUSIC,'chorus'):
            m.bus(name)
            m.envelope([(176.921,1.),(179.46,.0),(182.4,.0),(185.297,1.)])
    return pauses

def trials():
    import copy
    p=new('v205/glass')
    master=iron_night()
    reels=[]
    for k in range(4):
        m=copy.deepcopy(master)
        y=m.spaceMix((*MUSIC,'chorus'),1.,variant(m,k),1.251)
        y=y[153*CELL:208*CELL].copy()
        y*=gate(np.arange(len(y))/CELL)[:,None]*gate(np.arange(len(y))[::-1]/(2.*CELL))[:,None]
        save(p/('take%d.wav'%k),y)
        reels.extend([y,np.zeros((4*CELL,2))])
    save(p/'screen.wav',np.vstack(reels))

def project():
    p=SRC/'v205/glass'
    labels='C123'
    with Frames(SRC/'v200/floor/rush.mp4',keep=55) as clip,writer(SCRATCH/'foley.mp4',(1280,720)) as write:
        for tag in labels:
            for i in range(59):
                a=clip[min(207,i+153)].copy()
                cv.putText(a,tag,(16,40),cv.FONT_HERSHEY_DUPLEX,1.3,(255,215,138),2,cv.LINE_AA)
                write(a if i<55 else (a*((58-i)*.22)).astype('uint8'))
    ffrun('-i',SCRATCH/'foley.mp4','-i',p/'screen.wav','-c:v','copy','-c:a','aac','-b:a','320k',p/'timbres.mp4')

if __name__=='__main__':
    trials()
    project()
