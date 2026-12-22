"""Effects only. Original procedural foley and selected, re-cued shared production stems."""
from coronacut import E,at,O,D
import numpy as np
from scipy import signal
from scipy.io import wavfile
sr=48000
rng=np.random.default_rng(303)
N=len(E)*2000
bus=np.zeros((N,2))
t=np.arange(N)/2000.
def sound(start,a):
    k=round(start*2000)
    bus[max(k,0):min(k+len(a),N)]+=a[max(-k,0):min(len(a),N-k)]
def mono(start,a,pan=0):
    pos=(1+np.clip(pan,-1,1))*np.pi/4
    sound(start,np.stack([a*np.cos(pos),a*np.sin(pos)],1))
def u(d):return np.arange(int(d*sr))/sr
def filt(a,l,h):
    return signal.sosfilt(signal.butter(3,[l,h],fs=sr,output='sos',btype='bandpass'),a,axis=0)
def air(f,attack,tail,l,h,gain,pan=0,dest=None):
    x=u((attack+tail)/24)
    v=x*24-attack
    noise=filt(rng.normal(size=len(x)),l,h)
    env=np.where(v<0,(v+attack)/attack,1-v/tail)
    pan1=pan if dest is None else np.interp(v,[-attack*.63,tail*.54],[pan,dest])
    mono(f-attack,noise/noise.std()*gain*np.sin(env*np.pi/2)**3,pan1)
def strike(f,hz,gain,decay,pan=0,fall=0,hit=.002):
    x=u(decay*6.)
    a=np.sin(2*np.pi*(hz*x+fall*.043*(1-np.exp(-x/.043))))
    mono(f,gain*a*(1-np.exp(-x/hit))*np.exp(-x/decay),pan)
def crystal(f,hz,amp,pan,life=.37):
    for n,(ratio,power) in enumerate([(1,1),(1.003,.51),(2.18,.26),(3.52,.14),(5.11,.06)]):
        strike(f+.048*n,hz*ratio,amp*power,life/(1+n*.16),pan*(-.75 if n==1 else 1))
    air(f+.1,.12,1.2,1600,8600,amp*.25,pan)
def fall(f,amp):
    strike(f,43,amp,.32,fall=110)
    strike(f,79,amp*.55,.16,fall=119)
    air(f+.6,.88,11,42,175,amp*.46)
def stem(names,b,e,f,gain):
    for name in names.split():
        rate,a=wavfile.read(D/('shared/sound/stems/'+name+'.wav'))
        assert rate==sr
        a=a[round(b*2000):round(e*2000)].astype(float)/32768
        w=np.minimum(1,np.minimum(np.arange(len(a))/800,np.arange(len(a))[::-1]/4200))
        sound(f,a*(gain*w[:,None]))
# A glass stage breaks. A drop resonates in a larger hollow.
stem('chips glass weight wood',0,21,0,.46)
air(6,5,12,65,1300,.058,.18,-.5)
fall(4,.142)
for i in range(18):
    crystal(3+rng.uniform(0,9),rng.uniform(784,3100),rng.uniform(.004,.014),rng.uniform(-.84,.9),.145)
for side in [-.6,.6]:
    air(29,23,43,130,498,.012,side)
crystal(16,733,.069,-.47,.64)
crystal(20,1100,.047,-.51)
air(22,7,15,1130,4310,.015,-.74,-.2)
air(33,16,10,245,2610,.036,-.8,.39)
strike(32,172,.106,.145,-.1,21,.003)
air(32.5,2,3.6,656,6100,.038,-.45,.29)
strike(32,356,.06,.089,.14,16)
crystal(33,490,.078,.17,.52)
# Eyelids open out of a glancing facet. Guard traverses to the left.
crystal(42,1468,.046,.24,.43)
air(55,11,14,130,660,.048,.79,-.72)
crystal(57,978,.058,-.54)
stem('cloth',70,97,54,.67)
# Air sweeps toward the occiput, then dives behind the shoulder.
for f,a,b,l,h,v,s in [(69,10,16,63,396,.061,-.76),(77,9,20,580,1940,.022,.87),(90,15,14,85,390,.058,.85),(96,11,10,920,4200,.019,-.75)]:
    air(f,a,b,l,h,v,s,-s)
for j in [0,1,2]:
    x=u(2.32)
    tone=signal.chirp(x,57+j*4,2.32,126+j*7,'quadratic')
    mono(50,.038*tone*np.sin(np.pi*x/2.32)**1.6,np.sin(3.7*x+j)*.65)
crystal(101,1100,.047,-.38,.21)
# A short vacuum before the cut, followed by the delayed pressure wave.
air(109.5,2.2,5.4,430,5700,.115,-.94,.96)
air(110.3,2.4,6.2,80,1300,.126,-.72,.85)
strike(110,319,.164,.17,.55,1315)
crystal(111,1472,.054,.78)
fall(113.2,.322)
for i in range(26):
    p=rng.uniform(-1,1)
    air(115+rng.uniform(0,15),.17,1.7,489,4500,rng.uniform(.005,.029),p)
for s in [-.69,.69]:
    air(130,18,33,31,105,.045,s)
    air(161,34,50,80,331,.042,s)
    air(191,55,25,37,119,.068,s)
    air(199,37,19,357,2680,.033,s)
    air(187,36,27,1584,6400,.014,s)
    x=u(3.1)
    for hz in [55.1,81.7,109.3,164.9]:
        mono(132,.051*np.sin(2*np.pi*((hz+s*.27)*x+.28*x*x))*np.sin(x*np.pi/3.1)**1.8,s)
crystal(138,659,.062,.23,.81)
crystal(142,988,.039,-.21,.91)
air(154,2,15,136,3520,.05,-.4,.47)
strike(154,51,.155,.52,-.12,84)
stem('cloth hilt',225,251,150,.65)
stem('water firmament',246,276,186,.69)
fall(200,.366)
strike(199,196,.121,.198,.0,22)
strike(200,294,.085,.281,.142,19)
air(205,5,12,101,5749,.082,-.3,.6)
crystal(201,440,.078,.25,1.)
# Re-seat each print strike at the actual new exposure. No stretching of attacks.
for anchor,start,end in [(280,277,290),(296,291,299),(301,299,305),(308,305,311),(313,311,320),(326,321,340)]:
    stem('wood strike weight hilt cloth glass echo water chips',start,end,at('ink',anchor)+start-anchor,.62)
air(226,3,6,392,3400,.038,.6,-.47)
air(232,4,6,197,1880,.059,-.47,.7)
air(244,5,4,202,2980,.051,0)
fall(251,.222)
air(268,6,5,480,5260,.052,.75,-.84)
fall(270,.248)
air(273,3,6,56,6200,.079)
# Paper dissolves to wind, followed by a small hard click and a long crystal decay.
for s in [-.64,.64]:
    air(297,16,62,110,1050,.019,s)
    air(356,41,112,180,780,.007,s)
air(306,13,15,215,2189,.027,-.71,.66)
stem('ivory air glass',325,358,285,.47)
stem('cloth hilt',341,364,310,.58)
crystal(312,733,.042,.22,.85)
air(336,9,11,88,1750,.063,.65,-.79)
strike(336.7,222,.103,.094,0,15)
strike(336.9,793,.056,.093,-.36)
air(337,.43,2.11,350,6791,.062,-.17)
crystal(337,489,.081,-.18,.72)
crystal(344,978,.04,.51,.78)
stem('hilt wood glass',363,379,343,.59)
strike(351,73,.126,.6,-.28,97)
crystal(351,326,.053,-.57,1.13)
crystal(353,734,.036,.39,1.24)
# Unequal walls, then a diffuse stereo tail, limited in the gaps.
dry=bus.copy()
for s in [0,1]:
    x=u(1.98)
    ir=filt(rng.normal(size=len(x)),189,3980)*np.exp(-x*3.43)*np.minimum(1,x*20)
    ir[:1835]=0
    ir=ir/np.linalg.norm(ir)*.227
    bus[:,s]+=signal.fftconvolve(dry[:,s]*.69+.31*dry[:,1-s],ir)[:N]
    for k,g in [(3171,.124),(7838,.102),(16591,.065)]:
        k+=s*925
        bus[k:,s]+=dry[:-k,1-s]*g
env=np.interp(t,[0,1,102,105,107,108,211,216,218,219,275,279,283,288,396,461],[.1,1,1,.16,.08,1,1,.18,.16,1,1,.042,.05,1,1,0])
audio=filt(bus,30,15500)*env[:,None]
audio=.878*np.tanh(2.54*audio)
wavfile.write(O/'sound.wav',sr,np.int16(audio*32767))
print('peak',abs(audio).max(), 'rms per second',np.round([20*np.log10(np.mean(audio[i:i+sr]**2)**.5) for i in range(0,N,sr)]))
