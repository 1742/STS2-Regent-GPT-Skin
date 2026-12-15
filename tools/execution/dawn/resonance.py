"""Foley and score synthesizers. 1 drawing = 2,000 samples. No recordings or sound libraries."""
from pathlib import Path
import wave
import numpy as np
from scipy import signal
from scipy.ndimage import maximum_filter1d

RATE=48000
CELL=2000
TAU=np.pi*2
RATIO=2**(1/12)

def note(semitones):
    """Pitch offset from E4."""
    return 329.627556913*RATIO**semitones

def gate(x):
    x=np.minimum(1.,np.maximum(0.,x))
    return x*x*(3.-2.*x)

def space(sec):
    return np.arange(round(sec*RATE),dtype=float)/RATE

def onset(t,attack,decay):
    return (-np.expm1(-t/attack))*np.exp(-t/decay)*gate((t[-1]-t)/.025)

def tone(t,frequency,offset=0.):
    if np.isscalar(frequency):return np.sin(TAU*t*frequency+offset)
    return np.sin(TAU/RATE*np.cumsum(frequency)+offset)

def arc(t,peak=.5,power=1.6):
    r=t/t[-1]
    return np.sin(np.pi*.5*np.where(r<peak,r/peak,(1.-r)/(1.-peak)))**power

def band(x,low,high,order=2,normalize=True):
    y=signal.sosfilt(signal.butter(order,[low,high],fs=RATE,btype='bandpass',output='sos'),x,axis=0)
    return y/np.maximum(1e-10,np.std(y,axis=0)) if normalize else y

def save(path,x):
    path=Path(path)
    path.parent.mkdir(parents=True,exist_ok=True)
    if path.exists():raise FileExistsError(path)
    assert np.isfinite(x).all() and np.abs(x).max()<1
    with wave.open(str(path),'wb') as f:
        f.setparams((2,2,RATE,0,'NONE','NONE'))
        f.writeframes(np.rint(x*32767).astype('<i2').tobytes())

def load(path):
    with wave.open(str(path),'rb') as f:
        assert (f.getframerate(),f.getsampwidth(),f.getnchannels())==(RATE,2,2)
        return np.frombuffer(f.readframes(f.getnframes()),dtype='<i2').reshape(-1,2)/32768.

def level(y):
    return 20*np.log10(np.maximum(y,1.e-9))

class Track:
    def __init__(self,cells,seed=420173):
        self.samples=cells*CELL
        self.r=np.random.default_rng(seed)
        self.layers={}
        self.bus('air')
        self.list=[]
        self.events=[]
    def bus(self,label):
        if label not in self.layers:self.layers[label]=np.zeros((self.samples,2),float)
        self.track=self.layers[label]
        self.name=label
    def mark(self,f,name):
        self.events.append([f, round(f*CELL), name])
    def pan(self,f,x,p=0):
        k=round(f*CELL)
        a,b=max(-k,0),min(len(x),self.samples-k)
        if a>=b:return
        if isinstance(p,tuple):
            pan=np.interp(np.linspace(0,1,len(x)),np.linspace(0,1,len(p)),p)[a:b,None]
        else:pan=p
        self.track[k+a:k+b]+=x[a:b,None]*np.sqrt(np.maximum(0.,.8+pan*np.array([-.8,.8])))
    def breath(self,f,end,g,lo,hi,pan=0,peak=.67,power=2.,draft=0.):
        t=space((end-f)/24.)
        source=self.r.normal(size=len(t))
        sound=band(source,lo,hi,3)
        if draft:
            a=np.linspace(0,1,len(t))
            wind=band(source,lo*draft,min(18000.,hi*draft),3)
            sound=sound*np.sqrt(1-a)+wind*np.sqrt(a)
        self.pan(f,g*sound*arc(t,peak,power),pan)
    def bell(self,f,h,g,pan=0,d=.42,metal=.6,attack=.0017,reverse=False):
        # Split travelling modes, each pair loses phase at a different rate.
        t=space(5.7*d)
        modes=[(1.,.701,1.02),(1.0024,.186,.73),(1.992,.207,.826),
               (2.031,.17,.61),(2.70,.239*metal,.53),(3.047,.135*metal,.37),
               (4.102,.156*metal,.24),(5.363,.12*metal,.16),(6.764,.085*metal,.129),
               (8.62,.067*metal,.093),(11.7,.031*metal,.071)]
        x=np.zeros(len(t))
        for r,q,z in modes:
            if h*r>16500:break
            x+=q*tone(t,h*r,self.r.uniform(-.32,.41))*onset(t,attack,d*z)
        x+=(.163*tone(t,h*.501)+.094*tone(t,h*1.495))*onset(t,.006,d*.58)
        if reverse:x=x[::-1]
        self.pan(f,g*x,pan)
    def snap(self,f,h,g,pan=0,d=.1):
        t=space(4.7*d)
        stick=band(self.r.normal(size=len(t)),600,11700,2)*onset(t,.00051,.0042)
        x=(.75*tone(t,h*1.17)+.43*tone(t,2.263*h)+.32*tone(t,3.27*h))*onset(t,.00081,d*.18)
        x+=(.27*tone(t,.5*h)+.32*tone(t,4.216*h))*onset(t,.0016,d*.36)
        self.pan(f,g*(.45*stick+x),pan)
    def flow(self,f,end,g,b,e,pan=0,peak=.66,curve=1.8,harmonics=.0):
        t=space((end-f)/24.)
        phi=np.cumsum(np.geomspace(b,e,len(t)))*TAU/RATE
        self.pan(f,g*arc(t,peak,curve)*(np.sin(phi)+harmonics*np.sin(2.*phi+.31)),pan)
    def fall(self,f,h,g,d=.29,p=0,stone=1.):
        t=space(6.3*d)
        phi=TAU*h*(t+.045*(1.-np.exp(-t/.024))+.0017*(1.-np.exp(-t/.0009)))
        x=np.sin(phi)+.37*np.sin(1.876*phi+.3)*np.exp(-t/.15)+.151*np.sin(2.163*phi)
        x+=.512*np.sin(1.005*phi-.82)*np.exp(-t/.77)
        self.pan(f,g*x*onset(t,.003,d),p)
        self.breath(f-.27,f+d*30,g*.34*stone,63,243,p,.079,.99,.57)
        self.breath(f-.17,f+2.6,g*.24*stone,334,5687,p,.121,2.6,.32)
    def rain(self,f,h,g,pan=0):
        # Rising cavity with a short, reflected double rim.
        t=space(.42)
        a=h*(.65+.83*(1.-np.exp(-t/.035))-.47*np.exp(-t/.001))
        x=tone(t,a)*onset(t,.0014,.052)+.35*tone(t,2.11*a)*onset(t,.0008,.015)
        self.pan(f,g*x,pan)
        self.pan(f+.62,g*.325*x,-pan*.57)
        self.breath(f-.21,f+2.74,.21*g,894,5160,pan,.148,1.35,.45)
    def bowed(self,f,end,h,g,p,peak=.74,brass=0.,drift=.0):
        t=space((end-f)/24.)
        env=arc(t,peak,1.34)
        glow=env**2
        for j in range(3):
            wobble=self.r.uniform(4.31,5.76)
            freq=h*(1.+.0019*(j-1)+.0021*np.sin(t*TAU*wobble+j)+.0009*np.sin(t*TAU*.872+j))
            freq*=1.+drift*(1.-env)
            phi=np.cumsum(freq)*TAU/RATE+self.r.uniform(-2.21,1.16)
            mass=.566*np.sin(phi)+.173*np.sin(phi*2)+.091*np.sin(phi*3+.061)+.045*np.sin(phi*4)
            if brass:
                mass+=brass*glow*(.211*np.sin(2.*phi+.4)+.22*np.sin(3.*phi)+.133*np.sin(5.*phi)+.074*np.sin(6.*phi+.9))
                mass+=brass*.068*glow*np.sin(phi*7.+.17*np.sin(4.23*t))
            self.pan(f,g*mass*env,max(-.96,min(.96,p+.24*(j-1))))
    def orbit(self,f,end,g,h,cycles,phase):
        t=space((end-f)/24.)
        u=t/t[-1]
        spin=phase+TAU*cycles*(.44*u+.56*u**2.)
        wave=tone(t,h*(1.+.027*np.cos(spin)+.007*np.cos(3.*spin)))*arc(t,.766,2.)
        self.pan(f,g*wave*(.74+.26*np.cos(spin)),.86*np.sin(spin)[:,None])
    def space(self,source,decay,amount,seed):
        # Independent band-limited late room and short, directional reflections.
        r=np.random.default_rng(seed)
        t=space(decay*5.7)
        echo=np.zeros_like(source)
        for i in range(2):
            impulse=band(r.normal(size=len(t)),160,5964)
            impulse*=onset(t,.05,decay)*gate((t-.019)/.034)
            feed=source[:,i]+.44*source[:,1-i]
            echo[:,i]=signal.fftconvolve(feed,impulse/np.linalg.norm(impulse))[:len(feed)]
        direct=band(source,162,8521,2,False)
        for interval,weight in [(.042,.243),(.079,.155),(.213,.113),(.346,.069),(.537,.047)]:
            k=round(interval*RATE)
            if k<len(echo):echo[k:]+=weight*direct[:-k,::-1]
        return echo*amount
    def finish(self,master,space_gain,pauses=(),export=None):
        y=sum(self.layers.values())
        send=sum(self.layers[k]*space_gain.get(k,.2) for k in self.layers)
        y=y+self.space(send,.265,.94,82931)+self.space(send,.714,.421,6312)
        y=band(y,28,17700,2,False)
        t=np.arange(len(y))/CELL
        mute=np.ones(len(y))
        for a,b,c,d,bottom in pauses:
            mute*=1.-gate((t-a)/(b-a))*gate((t-d)/(c-d))*(1.-bottom)
        y*=mute[:,None]
        y*=master
        # Soft knee followed by 4 ms look-ahead and a slow release.
        x=np.tanh(y*.756)/.756
        ceiling=maximum_filter1d(np.max(np.abs(x),axis=1),size=410,mode='nearest')
        reduction=np.minimum(.849/np.maximum(.0001,ceiling),1.)
        phi=1.-np.exp(-1./(RATE*.043))
        release=1.-signal.lfilter([phi],[1.,phi-1.],1.-reduction)
        x*=np.minimum(reduction,release)[:,None]
        x*=gate(t/.143)[:,None]*gate((t[-1]-t)/1.37)[:,None]
        if export:
            for k,v in self.layers.items():save(Path(export)/(k+'.wav'),v/max(1.,np.abs(v).max()/.89))
        print('Peak / RMS dB ', level([np.abs(x).max(), np.mean(x*x)**.5]).round(2),
              'Pre-ceiling peak',np.max(np.abs(y)).round(3),'Max GR',level(reduction.min()).round(2))
        return x
