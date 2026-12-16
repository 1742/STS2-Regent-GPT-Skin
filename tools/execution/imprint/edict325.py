"""A short graphic interruption on the battle layer before the v323 print."""
from pathlib import Path
import tempfile

import av
import cv2 as cv
import numpy as np
from PIL import Image, ImageFont, ImageDraw
from scipy.io import wavfile
from scipy import signal

from rejoin322 import DAWN, META, writer, ffrun

OUT = DAWN/'v325'
SRC = DAWN/'v323/final/film.mp4'
W,H = 1536,864
PX,PY = 420,394
BLACK, RED, GOLD, IVORY = (16,9,17), (207,32,22), (245,175,71), (255,242,201)
Y,X = np.mgrid[:H,:W].astype('f')
dx,dy = X-PX,Y-PY
radius = np.hypot(dx,dy)
angle = np.arctan2(dy,dx)
cv.setNumThreads(4)


def ease(x):
    t = np.clip(x,0,1)
    return t*t*(3-2*t)


def mix(a,b,t):
    return a+(b-a)*np.asarray(t,dtype='f')[...,None]


def rgb(a):
    return np.clip(a,0,255).astype('uint8')


def band():
    plate = Image.new('RGB',(1960,320),BLACK)
    draw = ImageDraw.Draw(plate)
    draw.rectangle((0,7,1960,312), fill=GOLD)
    draw.rectangle((0,11,1960,308), fill=BLACK)
    draw.rectangle((0,24,1960,295), fill=IVORY)
    draw.rectangle((0,28,1960,291), fill=RED)
    for n in range(-40,2010,36):
        draw.polygon([(n,33),(n+17,33),(n+4,47),(n-13,47)],fill=BLACK)
        draw.polygon([(n,272),(n+17,272),(n+4,286),(n-13,286)],fill=BLACK)
    for x in [134,1826]:
        draw.polygon([(x,55),(x+16,133),(x+78,160),(x+16,187),(x,265),
                      (x-16,187),(x-78,160),(x-16,133)], fill=IVORY)
        draw.polygon([(x,112),(x+9,160),(x,208),(x-9,160)],fill=BLACK)
    f = ImageFont.truetype('C:/Windows/Fonts/timesbd.ttf',203)
    for off,c in [(6,BLACK),(0,IVORY)]:
        draw.text((985+off,154+off),'FINAL DECREE',fill=c,font=f,anchor='mm')
    return np.array(plate)


def scene():
    raw = cv.imread(str(DAWN/'v314/cuts/F000.png'))[:,:,::-1]
    game = cv.resize(raw,(W,H),interpolation=cv.INTER_AREA)
    l = cv.cvtColor(game,cv.COLOR_RGB2GRAY).astype('f')
    # This test only needs the actor and her palm in the fixed sample battle.
    a = ease((l-37)/25)*((X>283)&(X<449)&(Y>331)&(Y<589))
    a = cv.GaussianBlur(a,(3,3),.42)
    edge = cv.dilate(a,cv.getStructuringElement(cv.MORPH_ELLIPSE,(7,7)))-a
    dots = np.sin(.86*X+.54*Y)*np.sin(.86*Y-.54*X)
    cut = ease((l+22*dots-43)/50)
    duotone = mix(np.float32([19,6,15]),np.float32([178,32,19]),cut)
    duotone += np.maximum(0,(l-134)*1.1)[...,None]*np.float32([.65,.5,.19])
    key = cv.resize(cv.imread(str(DAWN/'v314/raw/K01A.png'))[:,:,::-1],(W,H))
    # The engraved sword and hanging city in the user's print.
    yy = Y-AXIS
    mask = (yy> -28)&(yy<36)
    mask |= ((X<347)&(yy>-135)&(yy<141))
    mask |= (X>705)&(X<1175)&(yy>24)&(yy<198)
    mask &= (key[:,:,0].astype(int)-key[:,:,2]>59)&(key[:,:,0]>65)
    tip = (X>1130)&(X<1505)&(np.abs(Y-668)<(1505-X)*.048)
    key[tip&~mask]=[249,205,130]
    mask |= tip
    blade = np.dstack((key,mask.astype('uint8')*255))
    return game,duotone,a,edge,band(),blade


AXIS = 668-.009*X


def poly(im,points,c):
    cv.fillPoly(im,[np.rint(points).astype('int32')],c,lineType=cv.LINE_AA)


def flash(im,x,y,r,c):
    unit = np.array([(1,0),(.14,.055),(.09,.10),(0,1.25),(-.09,.1),(-.14,.055),
                     (-1,0),(-.14,-.055),(-.09,-.1),(0,-1.25),(.09,-.1),(.14,-.055)])
    poly(im,unit*r+[x,y],c)


def ray(im,theta,start,end,width,c):
    v=np.array([np.cos(theta),np.sin(theta)])
    n=np.array([-v[1],v[0]])
    p=np.array([PX,PY])
    poly(im,[p+start*v,p+.8*end*v+width*n,p+end*v,p+.85*end*v-width*n],c)


def draw(f,scene,page):
    game,duo,alpha,rim,letter,blade = scene
    t=f+12
    if t<0:
        return game
    if f>=4:
        return page
    charge = ease((t+1)/5)
    stamp = ease((f+4)/5)
    settle = ease((f+4)/4)
    # The original paper arrives through the gaps, behind the decree.
    field = mix(game.astype('f'),duo,.48+.52*charge)
    field *= (1-.6*ease(radius/1230))[...,None]
    field = rgb(field)
    rng = np.random.default_rng(325)
    for i in range(66):
        theta = rng.uniform(-np.pi,np.pi)
        length = 1480*ease((t-rng.uniform(-1,3))/5)
        s = rng.uniform(55,340)+t*3
        if length>s:
            ray(field,theta,s,length,rng.uniform(1,18),[BLACK,BLACK,(126,14,17),RED,GOLD][i%5])
    # A fan of gilt engraved points rises behind the actor.
    for k in range(13):
        theta = np.pi*(.61+k*.147)
        length = (355 if k%2 else 660)*charge
        ray(field,theta,11,length,33,GOLD)
        ray(field,theta,11,length*.96,31,BLACK)
        ray(field,theta,11,length*.88,6,RED)
    # Land the single moving sword before uncovering its printed counterpart.
    reveal = ease((stamp*1.67+.24*X/W-.48-.21*radius/W)*1.56)
    reveal *= 1-ease((Y-490)/100)*(1-float(f>=0))
    field = mix(field.astype('f'),page,reveal)
    # Let the battle figure remain recognisable during the announcement.
    person = mix(game.astype('f'),np.float32(IVORY),.70 if t in (0,5) else .12)
    field = mix(field,np.float32(GOLD),rim*(1-settle))
    field = mix(field,person,alpha*(1-settle))
    field = rgb(field)
    # Lower standards run out of the palm on a steeper diagonal than the blade.
    go = 1520*ease((t+.2)/4.3)
    for slope,wide,colour in [(.53,65,RED),(.66,7,GOLD),(.71,2,IVORY),(-.48,16,GOLD)]:
        slope += stamp*(.9 if slope>0 else -.72)
        z=go if t<10 else go+100*(t-10)
        a=stamp*1550
        def side(x,k):return (PX+x,PY+slope*x+k*x*wide/1000)
        if z>a:
            poly(field,[side(a,-1),side(z,-1),side(z,1),side(a,1)],colour)
            if wide==65:
                for x in range(int(95+t*9),int(z),98):
                    if x>a:
                        poly(field,[side(x,-.86),side(x+39,-.86),side(x-19,.86),side(x-58,.86)],BLACK)
    # The sword levels into its exact position on the v323 plate.
    if t>=1 and f<0:
        reach = 1-(1-ease((t+.6)/5))*.93
        m = (1-settle)
        dest = np.float32([[0,0],[W,0],[0,H]])
        proj = dest.copy()
        proj[:,0] = PX+(dest[:,0]-295)*reach*.86
        proj[:,1] = PY+(dest[:,1]-665)*.91+(proj[:,0]-PX)*.126
        mat = cv.getAffineTransform(dest, np.float32(proj*m+dest*settle))
        im = cv.warpAffine(blade,mat,(W,H))
        field = rgb(mix(field.astype('f'),im[:,:,:3],im[:,:,3]/255.))
    # The two sides of the seal jump into place, briefly lock, then fly out.
    if t>=1:
        u = ease((t+.55)/5)
        x0 = PX+25+65*u+stamp*1180+max(0,t-4)*3
        x1 = x0+max(28,990*u)+stamp*350+max(0,t-4)*10
        y0 = PY-19-45*u-222*stamp
        y1 = y0-168*u-580*stamp-max(0,t-4)*4
        h0,h1 = 78*u+6, 229*u+6
        dst = np.float32([(x0,y0-h0/2),(x1,y1-h1/2),(x1,y1+h1/2),(x0,y0+h0/2)])
        mat = cv.getPerspectiveTransform(np.float32([(0,0),(1959,0),(1959,319),(0,319)]),dst)
        cv.warpPerspective(letter,mat,(W,H),dst=field,borderMode=cv.BORDER_TRANSPARENT)
    if f<0:
        size = (1-settle)*(65+130*np.exp(-t*.82)+60*np.exp(-abs(t-5)))
        flash(field,PX,PY,size*1.12,RED)
        flash(field,PX,PY,size,GOLD)
        flash(field,PX,PY,size*.64,IVORY)
        if t in (0,5,6):
            field = rgb(field.astype('f')+np.exp(-radius[...,None]/110)*np.float32([155,77,15]))
    if t in (0,1,5,6):
        j = {0:8,1:-3,5:5,6:-2}[t]
        field = cv.warpAffine(field,np.float32([[1,0,j],[0,1,-j*.6]]),(W,H),borderMode=cv.BORDER_REFLECT)
        field[:,:,0] = np.roll(field[:,:,0],j//2,axis=1)
    return field


def proof():
    OUT.mkdir(exist_ok=True)
    state = scene()
    with av.open(str(SRC)) as v:
        pages = [cv.resize(nextframe.to_ndarray(format='rgb24'),(W,H),interpolation=cv.INTER_AREA)
                 for _,nextframe in zip(range(5),v.decode(video=0))]
    panels = [cv.resize(draw(f,state,pages[max(f,0)]),(448,252),interpolation=cv.INTER_AREA)
              for f in [-12,-11,-10,-9,-8,-7,-5,-3,-2,-1,0,1,2,3,4]]
    grid = np.vstack([np.hstack(panels[k:k+3]) for k in range(0,15,3)])
    assert cv.imwrite(str(OUT/'proof.jpg'),grid[:,:,::-1],[1,96])


def audio(path):
    # Two short brass-like alarms a fifth of a second apart. A short dry
    # release before the original first chime leaves the heavy hit for later.
    sr = 48000
    t = np.arange(sr)/sr-.5
    buf = np.zeros((len(t),2))
    rng = np.random.default_rng(325)
    for n, (at, base, gain) in enumerate([(0,244,.88),(5/24,326,1.)]):
        u = np.maximum(t-at,0)
        env = (1-np.exp(-u/.0014))*np.exp(-u/.075)
        tone = np.zeros_like(t)
        for ratio,level in [(1,.126),(1.028,.052),(2,.061),(3.02,.044),(5.6,.025),(7.84,.017)]:
            cycles = ratio*base*(u+.016*(1-np.exp(-u/.028))*.47)
            tone += level*np.sin(2*np.pi*cycles)
        sub = .24*np.sin(2*np.pi*(64*u+2.7*(1-np.exp(-u/.022))))*np.exp(-u/.093)
        grit = signal.sosfilt(signal.butter(2,[1700,7500],btype='bandpass',fs=sr,output='sos'),
                              rng.normal(size=len(t)))
        click = grit*np.exp(-u/.018)*.095*(u>0)
        for ch in (0,1):
            buf[:,ch] += gain*(sub+click+env*tone*(.84+.16*(n==ch)))
    for ch in (0,1):
        rush = signal.sosfilt(signal.butter(2,[165,1440],btype='bandpass',fs=sr,output='sos'),
                              rng.normal(size=len(t)))
        buf[:,ch] += .21*rush*np.exp(-((t-.115-.052*ch)/.09)**2)
    buf *= (ease((t+.002)/.003)*ease((.431-t)/.047))[:,None]
    assert np.abs(buf).max()<.95
    wavfile.write(path,sr,np.rint(buf*32768).astype(np.int16))


def render():
    state = scene()
    with tempfile.TemporaryDirectory(dir=OUT) as folder:
        v = Path(folder)/'v.mp4'
        a = Path(folder)/'a.wav'
        audio(a)
        with av.open(str(SRC)) as src,writer(v,(W,H)) as put:
            for i,frame in enumerate(src.decode(video=0)):
                if i==96:
                    break
                page=cv.resize(frame.to_ndarray(format='rgb24'),(W,H),interpolation=cv.INTER_AREA)
                if i==0:
                    for j in range(-24,0):
                        put(draw(j,state,page))
                put(draw(i,state,page))
        ffrun('-i',v,'-i',a,'-i',SRC,'-filter_complex',
              '[2:a]atrim=duration=4,asetpts=PTS-STARTPTS[tail];[1:a][tail]concat=n=2:v=0:a=1[m]',
              '-map','0:v','-map','[m]','-map_metadata',2,'-c:v','copy','-c:a','aac','-b:a','288k',
              '-movie_timescale',48000,*META,OUT/'entry.mp4')
    ffrun('-i',DAWN/'v324/B-entry.mp4','-i',OUT/'entry.mp4','-filter_complex',
          '[0:a]atrim=end_sample=240000[a];[1:a]atrim=end_sample=240000[b];'
          '[0:v][a][1:v][b]concat=n=2:v=1:a=1[v][m]',
          '-map','[v]','-map','[m]','-map_metadata',1,'-c:v','libx264','-crf',14,'-preset','fast',
          '-r',24,'-c:a','aac','-b:a','288k','-movie_timescale',48000,*META,OUT/'compare.mp4')


if __name__ == '__main__':
    proof()
    render()
