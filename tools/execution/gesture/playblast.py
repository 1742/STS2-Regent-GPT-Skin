"""Print clean silhouettes, moving blocking and selected layout refs. No model inference."""
from pathlib import Path
import sys,json
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent/'dawn'))
from cinema import SRC,WORK,read,still,writer,smooth,lin,cv,np
from takes import TAKES,sample

def base(w=1024,h=576):
    y=np.linspace(0,1,h,dtype=np.float32)[:,None,None]
    g=(1-y)*np.array([33,34,76])+y*np.array([123,140,194])
    return np.tile(g.astype('uint8'),(1,w,1))
def sky(bg,t,yaw=0,bank=0,rise=0,mute=0):
    a=bg.copy()
    h,w=a.shape[:2]
    rng=np.random.default_rng(233)
    ang=np.deg2rad(bank)
    for i,(x,y,r) in enumerate(rng.random((160,3))):
        x=(x+yaw/360*1.86+1)%1*1.6-.8
        y=(y+rise+1)%1*.97-.485
        px=int(w*(x*np.cos(ang)+y*np.sin(ang)+.5))
        py=int(w*(y*np.cos(ang)-x*np.sin(ang))+h*.5)
        if not (0<px<w and 0<py<h):continue
        col=tuple(int(v) for v in (a[py,px]*(1-.7*r**2)+np.array([251,241,255])*.7*r**2))
        cv.circle(a,(px,py),round(w/1400*(r+.2)),col,-1,cv.LINE_AA)
    return a
def slit(bg,t,range_,y0,y1,reverse=False,trace=None):
    a,b=range_
    if t<a:return bg
    h,w=bg.shape[:2]
    q=min(1,(t-a+.06)/(b-a))
    if reverse:q=1-q
    if trace is not None and t<=b:q=trace
    q=np.clip(q,0,1)
    x0,x1=(q,1.01) if reverse else (-.01,q)
    def y(x):return y0+x*(y1-y0)
    d=.0017+.006*smooth(b,b+12,t)
    pts=[(x0,y(x0)-d*.42),(.5*(x0+x1),y(.5*(x0+x1))-d),(x1,y(x1)-d*.4),
         (x1,y(x1)+d*.4),(.5*(x0+x1),y(.5*(x0+x1))+d),(x0,y(x0)+d*.42)]
    cv.fillPoly(bg,[np.rint(np.array(pts)*[w*16,h*16]).astype('int32')],(4,2,15),cv.LINE_AA,4)
    return bg

def mix(fg,bg,mono=False):
    a=fg[:,:,3:4].astype(np.float32)/255
    return np.uint8(np.clip((np.array([34,25,49]) if mono else fg[:,:,:3])*a+bg*(1-a),0,255))
def main(key,version='v232'):
    take=TAKES[key]
    path=SRC/version/'stage'
    rush=WORK/'gesture'/version
    meta=json.loads((path/(key+'.json')).read_text())
    offer={'pin':[10,19,33,43,55,61,62,63,66,78],'bow':[0,23,37,41,46,51,55,56,63,68,69,74,87],
           'fall':[3,14,21,28,32,36,41,49,55,61,75]}
    offer['kite']=[3,16,21,29,33,36,39,42,49,55,56,61,75]
    cut={'pin':((60,64),.54,.155,False),'bow':((67,71),.65,.257,True),'fall':((53,59),.129,.69,False)}
    cut['kite']=cut['fall']
    bg=base()
    with writer(path/(key+'.mp4'),(1024,576),crf=14) as put,writer(path/(key+'-pair.mp4'),(960,270),crf=15) as pair:
        for t,s in enumerate(meta['screen']):
            im=read(rush/key/f'{t:03}.png')
            alt=read(rush/(key+'_lock')/f'{t:03}.png')
            yaw,el,bank,r,*_=sample(take['lens'],t)
            b=sky(bg,t,yaw,bank,el/130-sample(take['body'],t)[2]*.12)
            comp=mix(im,slit(b,t,*cut[key],s['tip'][0]))
            put(comp)
            small=mix(cv.resize(im,(480,270),interpolation=cv.INTER_AREA),np.array([241,239,248]),True)
            twin=np.hstack((small,mix(alt,base(480,270))))
            pair(twin)
            if t in offer[key]:
                still(path/'layout'/f'{key}-{t:02}.png',mix(im,np.array([69,91,134])))
    print('Rushes',key,len(meta['screen']))
if __name__=='__main__':
    for k in sys.argv[1:] or TAKES:main(k)
