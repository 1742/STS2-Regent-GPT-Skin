"""Snap back through the four-point aperture. Render effects previews and the chosen 24-frame release."""
from brine import *

def close(mode):
    m=Track(24,235233)
    m.bus('hinge')
    # The visible press at t0 and the opposite edge reflecting in the mount.
    m.snap(.103,659.25,.073 if mode<4 else .039,-.383,.207)
    m.breath(.0,1.52,.021,3412.,11357.,-.52,.28,2.41,.52)
    m.flow(.1,6.6,.057,197.,62.,(-.47,-.07,.17),.446,1.33,.137)
    m.breath(.05,6.3,.021,560,2116,(-.52,-.17,.13),.492,2.31,.427)
    m.breath(.2,6.5,.009,1383,6212,(-.54,.12),.75,1.8,.733)
    if mode in (1,3):
        m.bus('stock')
        m.breath(.7,7.7,.031,131.,1131.,(-.48,.22,.08),.525,2.08,.593)
        m.breath(1.1,7.3,.018,104.,571.,(-.1,.65,-.1),.33,1.61,1.51)
        m.breath(3.6,6.5,.013,1777.,6814.,.073,.32,1.69,1.93)
        m.bell(.122,E(16),.041,-.471,.083,1.412)
        m.bus('stamp')
        m.fall(5.13,E(-23),.077,.091,.023,.514)
        m.snap(5.05,272.,.065,.14,.127)
        m.bell(5.18,E(0),.071,.143,.213,.328,.0045)
        m.bell(5.2,E(23),.032,.241,.118,.55,.002)
        m.bell(5.36,E(-5),.039,-.237,.233,.42,.0061)
    if mode==4:
        m.bus('mica')
        m.breath(.0,4.74,.013,1013,13913,(-.6,.314),.276,1.9,.37)
        m.breath(.48,7.33,.026,93,998,(-.71,.12),.665,2.246,.61)
        m.breath(2.38,8.18,.018,91.,541.,(.28,.53,.03),.416,1.837,1.27)
        m.bell(.121,E(7),.037,-.418,.19,.437,.0027)
        m.bell(.33,E(31),.017,-.476,.231,.296,.0031)
        m.bus('stamp')
        m.fall(5.27,E(-27),.091,.138,.034,.41)
        m.snap(5.12,E(0),.038,.2,.122)
        m.bell(5.19,E(0),.063,.093,.301,.226,.0024)
        m.bell(5.36,E(-5),.044,-.199,.251,.34,.005)
        m.bell(5.94,E(24),.014,.341,.219,.266,.007)
        m.bell(7.93,E(-12),.048,.07,.391,.66,.071)
        m.bell(9.27,E(7),.026,-.21,.331,.33,.025)
        m.breath(9.54,14.1,.012,3114.,11313.,(.33,-.51),.357,1.837,.46)
        m.breath(10.41,20.94,.018,117.,905.,(.13,-.38,.33),.315,1.145,.77)
        m.bell(11.01,E(-17),.034,.339,.274,.214,.016)
        m.bell(11.27,E(31),.021,.41,.194,.183,.007)
        m.bell(11.49,E(35),.007,-.42,.281,.133,.019)
    if mode in (2,3):
        m.bus('mica')
        m.bell(.193,E(19),.044*(.39 if mode==3 else 1.),-.427,.261,.412)
        m.breath(1.31,6.85,.013,1573,9321,(-.22,.347),.57,2.4,1.131)
        for f,g,h in [(4.95,.045,7),(5.56,.071,14),(6.04,.034,24),(6.7,.021,26)]:
            m.bell(f,E(h),g*(.24 if mode==3 else 1.),(f-5.75)*.52,.261,.221,.002)
        m.bell(8.68,E(-12),.073,.08,.39,.66,.038)
        m.bell(8.78,E(0),.067,-.03,.441,.21,.063)
        m.rain(10.94,E(19),.048,.164)
    m.bus('part')
    m.breath(9.94,18.95,.018,243.,1816.,(.0,.56,.91),.37,1.71,.511)
    m.breath(10.03,19.46,.019,367.,1776.,(-.13,-.726,-.911),.39,1.61,.464)
    m.breath(10.82,16.74,.013,1195.,4411.,(.271,-.42),.271,2.49,.62)
    m.flow(10.61,21.31,.048,169.,45.,.08,.357,2.37,.36)
    m.bell(10.93,E(12),.05,.126,.31,.52,.0037)
    m.bell(11.4,E(19),.023,-.326,.282,.399,.0098)
    if mode==1:m.rain(11.37,E(24),.015,-.38)
    m.breath(13.,23.7,.008,271,2661,.21,.21,2.134,.51)
    fades=[(6.84,8.33,9.61,10.79,.43 if mode==1 else .822)]
    return m.finish(.984 if mode==3 else 1.08,{'hinge':.116,'stamp':.21,'mica':.41,'part':.521},fades)

def splice(x,tail,at,stop=24):
    y=np.zeros(((at+stop)*CELL,2))
    y[:min(len(y),len(x))]=x[:len(y)]
    tick=np.arange(len(y))/CELL
    y*=gate((at+3.75-tick)/3.75)[:,None]
    y[at*CELL:at*CELL+len(tail)]+=tail
    return y

def audition(folder):
    dest=new(folder)
    x=load(SRC/'v206/splinter/mix.wav')
    takes=[]
    for a in (1,2,3,4):
        y=close(a)
        report(y,(0,4,8,12,16,20,24))
        save(dest/('fold%d.wav'%a),y)
        for cue in (480,240):
            takes.append(splice(x[(cue-40)*CELL:],y,40,29))
    save(dest/'trials.wav',np.concatenate(takes))

def final(folder,mode):
    dest=new(folder)
    p=close(mode)
    save(dest/'exit.wav',p)
    x=load(SRC/'v206/splinter/mix.wav')
    print('All early departures, absolute peak',max(abs(splice(x[i*CELL:],p,0)).max() for i in range(8,len(x)//CELL)))
    print('Selected version',mode)

if __name__=='__main__':
    a=argparse.ArgumentParser()
    a.add_argument('folder',nargs='?',default='v223/chimes')
    a.add_argument('--proof')
    a.add_argument('--mode',default=4,type=int)
    o=a.parse_args()
    if o.proof:audition(SCRATCH/o.proof)
    else:final(o.folder,o.mode)
