"""v327. Two dry-brush exposures of the same print over the frozen battle."""
import tempfile
from pathlib import Path

import av
import cv2 as cv
import numpy as np
from scipy import signal
from scipy.io import wavfile

from rejoin322 import DAWN, META, writer, ffrun

OUT = DAWN/'v327'
SRC = DAWN/'v323/final/film.mp4'
W,H = 1536,864
Y,X = np.mgrid[:H,:W].astype('f')
X /= W
Y /= H
cv.setNumThreads(4)


def smooth(t):
    t = np.clip(t,0,1)
    return t*t*(3-2*t)


def noise(rng, w,h):
    return cv.resize(rng.standard_normal((h,w), dtype='f'),(W,H),interpolation=cv.INTER_CUBIC)


class Sheet:
    def __init__(self, *, reserve_actor=True):
        self.rng = rng = np.random.default_rng(327)
        game = cv.imread(str(DAWN/'v314/cuts/F000.png'))
        self.battle = cv.resize(game[:,:,::-1], (W,H),interpolation=cv.INTER_AREA)
        self.color = self.battle.astype('f')
        v = cv.cvtColor(self.battle,cv.COLOR_RGB2GRAY).astype('f')
        self.aged = v[...,None]*np.float32([1.06,.89,.69])
        grain = noise(rng,W,H)
        self.fuzz = noise(rng,267,141)*.48 + noise(rng,820,440)*.27 + .25*grain
        flecks = np.maximum(0,noise(rng,640,360)-1.9)
        pulp = 2.6*grain+1.9*noise(rng,398,274)+1.7*noise(rng,39,29)
        pulp += 2.2*noise(rng,6,6)+1.2*noise(rng,11,H)-23*flecks
        self.paper = np.float32([245,224,191])+pulp[...,None]*np.float32([.7,1,1.3])
        self.black = np.float32([12,8,13])+(.24*pulp)[...,None]
        self.rough = .014*noise(rng,8,7)+.003*noise(rng,45,30)+.003*self.fuzz
        self.vellum = {}
        # Time is measured relative to v323 F000. The first pass leaves
        # long bare channels between bundles of loaded bristles.
        self.vellum['A'] = self.strokes([
            (-16,3, .01,.57, 1.12,-.06, .158,-.06),
            (-15,3, 1.04,.20,-.12,.89, .161,.075),
            (-14,3, -.12,.94,1.16,.38, .135,-.085),
            (-13,3, .87,-.17,-.09,.30, .148,.03),
            (-12,3, 1.17,.47,.12,1.21, .128,.05),
            (-11,3, .72,1.09,1.12,.72, .12,.028),
        ],dry=True)
        self.vellum['B'] = self.strokes([
            (-16,4, 1.16,.07,-.13,.16, .174,-.024),
            (-15,4, .52,-.22,1.02,.89, .25,.086),
            (-14,3, 1.11,.44,.39,.63, .207,-.16),
            (-13,4, -.12,.99,1.1,.70, .175,-.042),
            (-12,3, .68,.05,.413,.77, .197,.006),
            (-11,3, -.12,.05,.086,.96, .092,.078),
        ],dry=True)
        # Keep one dry channel open across the actor. Begin and end the thin
        # streaks at different positions so the bristles don't form a box.
        broken = noise(rng,5,358)*.013+noise(rng,9,78)*.014
        if reserve_actor:
            gap = np.abs(Y-.515+.21*(X-.22)+.02*np.sin(13*X))
            edge = .377-.082*np.square(gap/.23)+.029*np.sin(Y*27)+broken
            self.vellum['B'][(X<edge)&(gap<.223+.01*np.sin(23*X)+.19*broken)] = 99
        np.minimum(self.vellum['B'],-10.5+3.5*(.63-Y)+self.rough*3,
                   where=(X>.456+broken)&(X<.71)&(Y<.69),out=self.vellum['B'])
        np.minimum(self.vellum['B'],-10.8+3*(X-.69)+self.rough*5,
                   where=(X>.68)&(Y>.26)&(Y<.57+broken),out=self.vellum['B'])
        # Follow the crown, closed eye, jaw, loose curls, then the long
        # horizontal strokes below the chin. The page is never deformed.
        self.ink = self.strokes([
            (-11,3, .62,.285,.54,.39,.064,.018),
            (-10,4, .59,.05,.592,.69,.118,.113),
            (-10,4, .78,.13,.67,.59,.112,-.074),
            (-9,4, .76,-.13,.26,.66,.176,.21),
            (-9,4, .42,-.06,1.11,.34,.222,-.15),
            (-8,4, .66,.25,1.12,.65,.20,.20),
            (-8,4, .765,.59,.26,.93,.19,-.09),
            (-7,4, .54,.45,-.21,-.15,.33,.15),
            (-6,4, -.03,.55,.59,.10,.32,-.07),
            (-6,4, .55,.62,1.13,1.0,.28,-.16),
            (-5,4, 1.17,.77,-.13,.77,.18,.012),
            (-5,5, -.21,.39,.39,1.3,.25,-.15),
            (-4,4, .89,1.17,.28,.75,.24,.05),
        ])
        self.seal = -4.4 + 4.7*(1-X) + (Y-.65)*1.6 + self.rough*14
        self.foil = -4.1+4.35*(1-X)+np.minimum(1.7,abs(Y-.774)*7)+.09*self.fuzz

    def strokes(self, strokes, dry=False):
        times = np.full((H,W),99,dtype='f')
        rng=self.rng
        for start,span,x0,y0,x1,y1,width,bow in strokes:
            a,b = (x1-x0)*W/H,y1-y0
            length = np.hypot(a,b)
            u = ((X-x0)*(W/H)*a+(Y-y0)*b)/length**2
            v = ((Y-y0)*a-(X-x0)*(W/H)*b)/length
            v -= bow*4*u*(1-u)
            # Wind individual tracks around the larger arc. Keep the same
            # broken tips and tooth from one exposure to the next.
            v += .005*np.sin(14*u+6*v)+.0014*self.fuzz
            brush = (v/width+1)*.5
            def tracks(k):
                fiber = rng.standard_normal((k,1),dtype='f')
                return cv.remap(fiber,np.zeros_like(X),np.float32(brush*(k-1)),cv.INTER_LINEAR,
                                borderMode=cv.BORDER_REFLECT)
            coarse = tracks(27)
            hair = tracks(round(width*H*1.22))
            rim = (abs(v)/width + .10*coarse+.064*hair+.021*self.fuzz)
            tip = u+.021*coarse+.014*hair+.083*rim**3
            valid = (rim < 1.02)&(u>-.09+.09*rim**2)&(tip<1.06)
            if dry:
                valid &= (hair+.36*coarse+.18*self.fuzz<2.25-.94*rim**2-.39*u)
            np.minimum(times, start+span*np.clip(tip,0,1.15),where=valid,out=times)
        return times

    def frame(self,mode,f,page):
        if f < -16:
            return self.battle
        if f >= 3:
            return page
        # The wider opening keeps the actor on the left, surrounded by
        # ragged brush margins instead of a geometric window.
        reveal = self.vellum[mode]
        laid = smooth((f+.85-reveal)/.86)
        wash = smooth((f+.68-self.ink)/.8)
        closing = smooth((f+.55-self.seal)/1.6)
        paper = np.maximum(laid,closing)
        wash = np.maximum(wash,closing)
        art = page.astype('f')
        gold = (art[:,:,0]-art[:,:,2]>60)&(Y>.56)
        density = 1-smooth((art[:,:,0]-10)/221)
        density[gold]=0
        clear = smooth((f+17)/6)
        ground = self.color+(self.aged-self.color)*clear*.82
        ground *= (1-.39*clear)
        result = ground+(self.paper-ground)*paper[...,None]
        pigment = wash*density*np.maximum(paper,smooth((f+7)/6))
        result += (self.black-result)*pigment[...,None]
        finish = np.where(gold,smooth((f+.82-self.foil)/1.1),smooth((f+2)/4))
        result += (art-result)*finish[...,None]
        return np.clip(result+.5,0,255).astype('uint8')


def proof(sheet):
    OUT.mkdir(exist_ok=True)
    with av.open(str(SRC)) as v:
        page=cv.resize(next(v.decode(video=0)).to_ndarray(format='rgb24'),(W,H),interpolation=cv.INTER_AREA)
    for name in 'AB':
        cells=[]
        for f in (-16,-14,-12,-11,-10,-9,-8,-7,-6,-5,-4,-3,-2,-1,0):
            cells.append(cv.resize(sheet.frame(name,f,page),(416,234),interpolation=cv.INTER_AREA))
        grid=np.vstack([np.hstack(cells[k:k+3]) for k in range(0,15,3)])
        assert cv.imwrite(str(OUT/(name+'-steps.jpg')),grid[:,:,::-1],[1,96])


def brush_audio(path):
    # One dry paper swish, two shorter ink strokes and a last horizontal pull.
    sr=48000
    t=np.arange(sr)/sr
    mix=np.zeros((sr,2))
    rng=np.random.default_rng(327)
    for start,span,lo,hi,gain,pan in [
        (8,5,210,2300,.041,1), (10,4,1500,7100,.015,-1),
        (13,3,620,3900,.024,-.5), (16,4,175,1780,.032,.65),
        (19,4,420,4600,.027,-1)]:
        u=(t*24-start)/span
        n=signal.sosfilt(signal.butter(3,[lo,hi],fs=sr,btype='bandpass',output='sos'),
                         rng.normal(size=sr))
        n *= smooth(u/.18)*smooth((1.23-u)/.85)*gain/n.std()
        n *= .81+.14*np.sin(t*342)+.05*np.sin(t*779)
        phi=(1+.63*pan*np.tanh(3*u-1.4))*np.pi/4
        mix += n[:,None]*np.stack([np.cos(phi),np.sin(phi)],axis=-1)
    mix *= smooth((1-t[:,None])/.03)
    assert np.abs(mix).max() < .65
    wavfile.write(path,sr,np.rint(mix*32768).astype(np.int16))


def deliver(sheet):
    with tempfile.TemporaryDirectory(dir=OUT) as folder:
        folder=Path(folder)
        brush_audio(folder/'paper.wav')
        with av.open(str(SRC)) as src,writer(folder/'A.mp4',(W,H)) as put_a,writer(folder/'B.mp4',(W,H)) as put_b:
            for i,frame in zip(range(120),src.decode(video=0)):
                page=cv.resize(frame.to_ndarray(format='rgb24'),(W,H),interpolation=cv.INTER_AREA)
                for f in range(-24 if i==0 else i,i+1):
                    for mode,put in [('A',put_a),('B',put_b)]:
                        result=sheet.frame(mode,f,page)
                        if f==-6:
                            assert cv.imwrite(str(OUT/(mode+'-ink.jpg')),result[:,:,::-1],[1,96])
                        put(result)
        for mode in 'AB':
            ffrun('-i',folder/(mode+'.mp4'),'-i',folder/'paper.wav','-i',SRC,
                  '-filter_complex','[2:a]atrim=duration=5,asetpts=PTS-STARTPTS[x];'
                  '[1:a][x]concat=n=2:v=0:a=1[m]','-map','0:v','-map','[m]','-map_metadata',2,
                  '-c:v','copy','-c:a','aac','-b:a','288k','-movie_timescale',48000,*META,OUT/(mode+'.mp4'))
        # First the two openings at full speed. Repeat the brushwork alone at half speed.
        ffrun('-i',OUT/'A.mp4','-i',OUT/'B.mp4','-filter_complex',
              '[0:v][1:v]hstack,scale=1920:540,split=2[x][y];'
              '[x]trim=end_frame=72,setpts=PTS-STARTPTS[fast];'
              '[y]trim=start_frame=4:end_frame=40,setpts=2*(PTS-STARTPTS),fps=24[slow];'
              '[fast][slow]concat=n=2:v=1:a=0[v]','-map','[v]','-map_metadata',0,'-an',
              '-r',24,'-c:v','libx264','-crf',13,'-preset','fast',*META,OUT/'compare.mp4')


if __name__=='__main__':
    layer=Sheet()
    proof(layer)
    deliver(layer)
