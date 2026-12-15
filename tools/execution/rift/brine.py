"""Chamber orchestra, travelling air and inharmonic metal. No samples outside the Lord project.
Pitch numbers are in semitones from E4. Times are picture frames, delays are sample accurate."""
from atelier import *
from resonance import Track, note as E, load, save, TAU, CELL, RATE, band, level, space, onset, arc, gate
from scipy import signal
from scipy.ndimage import maximum_filter1d

STEMS=OLD/'sound/stems'
TOTAL=542
def source(name):return load(STEMS/(name+'.wav'))
def envelope(k,knots):
    return np.interp(k,*zip(*knots))
def vignette(k,a,b,c,d,bottom=.0):
    return bottom+(1.-bottom)*(1.-gate((k-a)/(b-a))*gate((d-k)/(d-c)))
def power(x):return float(level(np.sqrt(np.mean(np.square(x)))))
def report(x,cues=(0,36,79,119,139,166,176,179,186,200,215,229,249,266,274,282,290,295,310,330,336,343,364,391,430,480,519)):
    for i,j in zip(cues,cues[1:]):
        s=x[round(i*CELL):round(j*CELL)]
        if not len(s):continue
        print('%5g %5.1f %5.1f %4.2f'%(i,level(np.max(np.abs(s))),power(s),
             np.mean(s[:,0]*s[:,1])/(np.std(s[:,0])*np.std(s[:,1])+1.e-13)))

def osc(f,t=0.,phase=.0):
    arg=t*TAU*f if np.isscalar(f) else np.cumsum(f)*(TAU/RATE)
    return np.sin(arg+phase)
def curve(t,keys):
    x=t/t[-1]
    y=np.zeros_like(x)+keys[0][1]
    for (u1,v1),(u2,v2) in zip(keys,keys[1:]):y+=(v2-v1)*gate((x-u1)/(u2-u1))
    return y
def roll(x,lo,f=1.):
    return signal.sosfilt(signal.butter(2,lo,fs=RATE,btype='highpass',output='sos'),x,axis=0)*f
def airbed(seconds,rng,power=.71,lo=7.,hi=18000.):
    n=round(seconds*RATE)
    omega=np.fft.rfftfreq(n,1/RATE)
    spec=np.maximum(lo,omega)**-power
    spec*=gate((omega-lo)/(lo+.01))*gate((hi-omega)/(.5*hi))
    s=np.fft.irfft((rng.normal(size=len(spec))+1j*rng.normal(size=len(spec)))*spec,n=n)
    return s/max(1.e-8,s.std())
def peakroom(x,ceiling=.867,knee=.741):
    # A light knee on individual transients and 5 ms of true look-ahead.
    k=.47
    x=np.tanh(x*k)/k
    p=maximum_filter1d(np.max(np.abs(x),axis=1),size=481,mode='nearest')
    comp=np.minimum(.989,np.maximum(.0,p-knee)/np.maximum(p,.00001))
    gain=np.minimum(1.-.63*comp,ceiling/np.maximum(p,ceiling))
    a=1.-np.exp(-1./(.057*RATE))
    slow=signal.lfilter([a],[1.,a-1.],1.-gain)
    y=x*np.minimum(1.-slow,gain)[:,None]
    return y

class Bed(Track):
    def __init__(self,seed=713022):
        super().__init__(TOTAL,seed)
        self.t=np.arange(self.samples)/CELL
        self.notes=[]
        self.sends={}
        self.levels={}
    def bus(self,name,send=None,gain=None):
        super().bus(name)
        if send is not None:self.sends[name]=send
        if gain is not None:self.levels[name]=gain
    def dressing(self,name,level,knots=None,offset=0):
        lay=source(name)
        if knots is not None:lay*=envelope(self.t[:len(lay)],knots)[:,None]
        start=round(offset*CELL)
        l=min(len(lay),self.samples-start)
        self.track[start:start+l]+=level*lay[:l]
    def envelope(self,knots):
        self.track*=envelope(self.t,knots)[:,None]
    def clock(self,f,end,rangeType='flat'):
        return space((end-f)/24.)
    def score(self,f,end,note,name):
        self.notes.append((f,end,note,name,self.name))
    def spread(self,f,x,p=.0,slight=.0):
        self.pan(f,x,p)
        if slight>0.:
            pan2=-p*.673 if isinstance(p,(float,int)) else tuple(-k*.7 for k in p)
            self.pan(f+slight,x*.39,pan2)
    def bowl(self,f,n,v=.03,p=.0,d=1.27,snap=.003,mode=0,reverse=False):
        fr=E(n)
        t=space(4.9*d)
        y=np.zeros_like(t)
        if mode==0:
            ratios=[1.,1.9957,2.026,2.739,4.073,4.819,6.81,10.346,12.232]
            amps=[.77,.344,.132,.24,.159,.146,.118,.085,.062]
        elif mode==1:
            ratios=[.502,1.,1.198,1.493,1.992,2.712,3.103,4.143,4.23,6.33,7.03,9.43]
            amps=[.329,.633,.259,.172,.46,.15,.138,.171,.103,.046,.035,.026]
        else:
            ratios=[1.,2.0009,3.005,4.016,5.023,6.132,7.18,9.218,11.371,13.44]
            amps=[.973,.31,.191,.217,.057,.121,.075,.024,.031,.016]
        for j,(mul,amount) in enumerate(zip(ratios,amps)):
            if mul*fr>14950.:continue
            skew=1.+.00141*mul**.36
            span=d*self.r.uniform(.76,1.12)/max(.87,mul**.605)
            h=mul*fr
            a=self.r.uniform(-1.4,.891)
            shape=onset(t,snap/(.873+.157*j),span)
            y+=amount*shape*(np.sin(TAU*h*t+a)+.473*np.sin(TAU*h*skew*t-.57*a))
        if reverse:y=y[::-1]
        self.score(f,f+4.9*d*24,n,['crystal','bell tree','wire'][mode])
        self.spread(f,y*v,p,.269 if mode==1 else .191)

    def choir(self,f,g,h0,h1,v,pan,kind=0,peak=.73,wide=.0,flick=.0):
        """Bowed harmonics, a small reed organ, close choir and muted brass.
        Slow variation of bow speed, phase, pressure, breath and independent formant shapes."""
        d=(g-f)/24.
        t=space(d)
        u=t/t[-1]
        self.score(f,g,str(h0)+'/'+str(h1),['viola','reed','choir','brass','bridge','air choir'][kind])
        amp=arc(t,peak,1.074 if kind!=3 else 1.44)
        rng=self.r
        movement=curve(t,[(0,.0),(.17,.01),(.81,.99),(1,1.)])
        pitch=E(h0+(h1-h0)*movement)
        for sub in (-1.,1.):
            sway=osc(rng.uniform(4.14,5.64),t,rng.uniform(-1.8,2.3))
            flutter=osc(rng.uniform(.712,1.16),t,rng.uniform(-2.3,.847))
            falloff=rng.uniform(.013,.057)
            attack=np.exp(-t/falloff)
            modulation=.00117*flutter+.00221*sway*gate(t/.39)-.031*attack
            wave=airbed(d,rng,1.3,.574,23.)
            harm=pitch*(1.+sub*(.00218+wide)+modulation+.00143*wave)
            phi=TAU/RATE*np.cumsum(harm)+rng.uniform(-2.1,1.81)
            y=np.zeros_like(t)
            # Spectrum envelopes evaluated on a control grid to avoid aliasing high partials.
            I=np.r_[np.arange(0,len(t)-1,192),len(t)-1]
            U=amp[I]
            cross=movement[I]
            f0=harm[I]
            for n in range(1,min(int(9200./max(E(h0),E(h1))),[34,19,51,36,44,61][kind])+1):
                c=f0*n
                if kind==0:
                    color=(.68+.428*np.sin(n*2.326)+.221*np.cos(n*5.79))*(.64+.66*U)
                    form=.34+.687*np.exp(-.5*((c-571.-74.*cross)/221.)**2)+.97*np.exp(-.5*((c-2440.)/931.)**2)
                    alpha=(.38+color*form)/n**1.137
                elif kind==1:
                    alpha=(.643+.37*(n%2))*(.735+.285*U)/n**1.25
                elif kind in (2,5):
                    first=315.+(521. if kind==2 else 246.)*U+24.*sub
                    second=771.+(467. if kind==2 else 691.)*cross+77.*sub
                    form=.921*np.exp(-.5*((c-first)/99.)**2)+.621*np.exp(-.5*((c-second)/132.)**2)
                    form+=.241*np.exp(-.5*((c-2481.-89.*sub)/226.)**2)
                    form+=.163*np.exp(-.5*((c-3501.-102.*sub)/213.)**2)
                    alpha=(.113+form)/(n**.713)
                elif kind==3:
                    lip=.67+.199*np.cos(.367*n+2.*U)+.212*np.sin(1.26*n)
                    alpha=lip*(.917+U*.437)/(n**(.971-.234*U))
                    alpha*=.83+.306*np.exp(-.5*((c-1160.)/317.)**2)
                else:
                    alpha=(.131+1.16*np.exp(-.5*((c-1145.+281.*cross)/391.)**2)+
                           .82*np.exp(-.5*((c-3251.)/721.)**2))/n**.92
                alpha*=1./(1.+(c/(447.+3461.*U**1.3))**1.247)
                delta=rng.uniform(-.47,.39) if kind in (0,4) else -.157*n
                base=np.sin(n*phi+delta)
                y+=base*np.interp(t,t[I],alpha)
            grit=band(rng.normal(size=len(t)),{2:410.,3:781.,4:1433.}.get(kind,737.),4650.,3)
            y+=grit*(.012+.046*flick)*(.347+.73*U.mean())
            y*=amp*(.914+.063*wave+.041*flutter+.027*sway)
            self.pan(f,v*y,float(np.clip(pan+.179*sub,-.96,.96)))

    def spaceMix(self,music,fx,pauses,master=1.,by=None):
        musicSet=set(music)
        musicDirect,fxDirect=np.zeros_like(self.track),np.zeros_like(self.track)
        sends=np.zeros_like(self.track)
        for k,arr in self.layers.items():
            v=arr*self.levels.get(k,1.)
            key='music' if k in musicSet else 'fx'
            if by is not None and k not in by:continue
            if key=='music':musicDirect+=v
            else:fxDirect+=v
            sends+=v*self.sends.get(k,.263)
        wet=self.space(sends,.313,.721,49713)+self.space(sends,.89,.482,3077)
        sound=musicDirect+fxDirect*fx+wet
        y=band(sound,26.5,17720.,2,False)
        factor=np.ones(len(y))*master
        for a,b,c,d,v in pauses:factor*=vignette(self.t,a,b,c,d,v)
        for cut in self.levels.get('rides',[]):factor*=envelope(self.t,cut)
        y=peakroom(y*factor[:,None])
        return y*gate(self.t/.111)[:,None]*gate((self.t[-1]-self.t)/1.63)[:,None]

def write_score(folder,m):
    with (folder/'cues.csv').open('w',encoding='utf8',newline='') as f:
        tab=csv.writer(f)
        tab.writerow(['frame','sample','action'])
        tab.writerows(sorted(m.events))
    with (folder/'score.csv').open('w',encoding='utf8',newline='') as f:
        tab=csv.writer(f)
        tab.writerow(['in','out','pitch E4+/–','part','track'])
        tab.writerows(sorted(m.notes,key=lambda row:row[0]))
