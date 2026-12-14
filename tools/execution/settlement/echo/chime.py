"""Astra. Original stereo modal synthesis, all times in 24 fps drawings.
No sample input. Python 3, NumPy and scipy.signal. Run from repository root.
"""
import wave
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
R=48000
root=Path("assets/character/execution/echo/v001")
rng=np.random.default_rng(29017)
def start(sec):
    global mix
    mix=np.zeros((round(sec*R),2))
def put(f,x,pan=0):
    k=round(f*R/24)
    a=max(0,-k)
    b=min(len(x),len(mix)-k)
    if a<b: mix[k+a:k+b]+=x[a:b,None]*np.sqrt([1-pan,1+pan])
def tt(t): return np.arange(round(R*t))/R
pi=np.pi
def env(t,a,d):
    return (1-np.exp(-t/a))*np.exp(-t/d)*np.clip((t[-1]-t)/.025,0,1)
def bell(f,h,g=.1,p=0,d=.32):
    t=tt(d*6)
    x=sum(a*np.sin(2*pi*h*m*t+.1)*env(t,.0019,d*l)
          for m,a,l in [(1,.55,1.18),(1.003,.17,1.01),(2.009,.34,.73),(2.743,.22,.32),(4.081,.146,.24),(5.46,.058,.15),(6.81,.062,.06)] if h*m<17000)
    put(f,x*g,p)
    put(f+.06,.17*g*np.sin(2*pi*h*.501*t)*env(t,.004,.47*d),-p)
    put(f,.067*g*np.sin(2*pi*h*1.501*t)*env(t,.006,.88*d),-p)
    put(f+2.7,x*g*.15,-p*.8)
    put(f+4.55,x*g*.067,.45)
def air(f,end,g,low,high,p=0,peak=.68,slope=2.3):
    t=tt((end-f)/24)
    y=sosfilt(butter(3,[low,high],fs=R,btype='bandpass',output='sos'),rng.normal(size=len(t)))
    u=t/t[-1]
    a=np.where(u<peak,u/peak,(1-u)/(1-peak))
    x=y/np.std(y)*(.72 if low>=200 and end-f>6 else 1.)*np.sin(a*pi*.5)**slope*g
    put(f,x,p)
    put(f+.33,x*.32,-p)
def body(f,n,g,d=.23):
    t=tt(d*7)
    ph=2*pi*n*(t+.036*(1-np.exp(-t/.019)))
    put(f,g*(np.sin(ph)+.39*np.sin(1.81*ph)*np.exp(-t/.13)+.16*np.sin(ph*2.61))*env(t,.0026,d))
    air(f-.6,f+d*39,g*.29,55,255,.03,.10)
    air(f-.32,f+2.5,g*.32,260,3600,0,.14)
def slip(f,h,end,g,d,p):
    t=tt(d)
    v=np.geomspace(h,end,len(t))
    put(f,np.sin(2*pi*np.cumsum(v)/R)*np.sin(pi*t/t[-1])**2*g*.39,p)
def shine(f,h,g,p):
    for i,k in enumerate([2,3,4,5,6]):
        bell(f+i*.71,h*k,g*(1-i*.135),p-.115*i,.10+.027*i)
def write(name):
    # Sparse diffuse early reflections. Keep impacts far more direct than glass.
    dry=mix.copy()
    for delay in range(19,730,13):
        j=round((delay+rng.uniform(-5,5))*.001*R)
        mix[j:]+=dry[:-j,::-1]*rng.choice([-1,1],2)*.055*np.exp(-delay/266)
    room=np.random.default_rng(851)
    t=tt(.92)
    for i in range(2):
        ir=sosfilt(butter(2,[280,7150],fs=R,btype='bandpass',output='sos'),room.normal(size=len(t)))
        ir*=env(t,.045,.165)*(t>.023)
        mix[:,i]+=.275*fftconvolve(dry.mean(1),ir/np.linalg.norm(ir))[:len(mix)]
    mix[:240]*=np.linspace(0,1,240)[:,None]
    mix[-4000:]*=np.linspace(1,0,4000)[:,None]
    y=.83*np.tanh(mix*1.62)
    with wave.open(str(root/(name+'.wav')),'wb') as w:
        w.setparams((2,2,R,0,'NONE','NONE'))
        w.writeframes(np.round(y*32767).astype('<i2').tobytes())
    print(name,'peak,rms dB',20*np.log10([np.max(abs(y)),np.mean(y*y)**.5]))
start(12.2)
# Cracked ink and the sky beyond
air(0,13,.049,85,1650,-.25,.43)
for i in [1,3,6,9]:
    air(i,i+1.8,.041,1200,9300,i*.11-.55,.24)
body(5,76,.159)
air(8,35,.035,280,2900,.3,.36)
bell(11,1760,.04,.12,.22)
bell(13,587.33,.118,-.34,.45)
bell(17,880,.089,.25,.41)
slip(13,146.8,293.66,.049,1.4,-.2)
# Lift and reach. Leave the sky open.
air(25,42,.024,530,4800,-.25)
bell(43,1174.66,.096,.32,.32)
bell(46,1760,.05,.5,.25)
air(58,84,.028,200,2200,.35)
slip(65,440,587.33,.033,.78,.42)
bell(71,1479.98,.043,.14,.23)
bell(76,739.99,.077,.29)
bell(80,1108.73,.112,.38,.48)
bell(80.7,554.37,.075,.16,.52)
shine(81,587,.029,.57)
air(81,91,.037,130,1090,.14)
body(90,73.42,.148,.31)
bell(98,1479.98,.094,.06,.3)
bell(100.3,2217.46,.038,-.2,.14)
# Eclipse cord, sleeve across lens
air(107,124,.026,720,5700,.5)
bell(119,880,.133,.49,.32)
slip(119,587,196,.058,.7,.26)
air(119,143,.033,92,1010,-.24,.56)
air(124,138,.031,2200,7500,-.4)
body(135,98,.101,.16)
air(140,158.8,.068,250,3300,-.42)
air(149,159,.023,1400,7600,.34,.55)
bell(156,1760,.095,-.3,.10)
body(159,58,.175,.18)
slip(159,330,70,.105,.45,0)
air(160,171,.045,310,1280,.12,.9,4)
# Cut and tear, a true notch, broad second hit.
air(169.3,174.7,.075,1700,8600,-.12,.32)
body(171,92,.346,.118)
slip(171,3020,430,.079,.128,.3)
bell(171,1175,.124,.15,.104)
air(173,178,.066,330,2450,.26,.27)
bell(180.4,2217,.038,-.13,.068)
body(183,50,.447,.284)
body(183.6,101,.14,.144)
air(182,192.9,.113,150,4300,.05,.14)
air(184,192.8,.043,3200,11500,.4,.29)
slip(183,330,86,.107,.36,-.14)
bell(185,440,.124,-.3,.16)
for i in range(13):
    air(183.1+i*.57,184.4+i*.57,.026,2400,9100,(-1)**i*.64,.12)
    if i%3==0: bell(184+i*.56,880*[2,3,4,5,6][i//3],.023,(-1)**i*.54,.055)
# Change focus at F193. White star blooms into the upper octave.
bell(193,1318.51,.103,.11,.121)
slip(194,2217,1108,.035,.18,.1)
body(199,73.42,.127,.13)
air(198,205,.038,630,6600,.1,.66)
bell(202.7,1174.66,.143,.02,.53)
bell(203.35,1760,.073,.3,.39)
shine(204,739.99,.03,.18)
air(204,223,.039,190,3000,-.27,.19)
# A single stamp and two answering harmonics, never on the hold loop.
air(221,234,.034,850,6500,.44)
bell(229,880,.118,.52,.28)
body(235,98,.188,.14)
air(234,238,.05,1200,4900,-.35,.24)
bell(236,587.33,.134,-.19,.46)
bell(239,1108.73,.065,.3,.34)
bell(241,1479.98,.05,.48,.42)
write('sky')
start(1.25)
bell(0,1108.73,.132,.38,.17)
bell(1.9,880,.068,.28,.18)
air(0,11,.045,620,5900,.28,.48)
slip(2,880,220,.061,.31,.24)
air(3,14,.063,120,1450,-.21,.67)
body(10,73.42,.202,.18)
bell(11,587.33,.169,-.1,.26)
bell(11.4,1174.66,.068,.16,.22)
bell(13.4,1760,.047,-.24,.2)
air(10,23,.026,1300,7900,-.3,.22)
write('return')
