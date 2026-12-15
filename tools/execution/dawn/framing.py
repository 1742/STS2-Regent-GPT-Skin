"""Pre-visualization lens gates for the full-body photography in take.py."""
from cinema import read, still, SRC, np, cv

def gate(source, target, framing):
    img=read(SRC/(source+'.png'))[:,:,:3]
    h,w,_=img.shape
    # Keep H3 input aspect and pixels. Increase the field of view with a clean green gate.
    width,height=w+2*int(round(.5*w*framing)),h+2*int(round(.5*h*framing))
    screen=tuple(int(x) for x in np.median(img[:10,:10],axis=(0,1)))
    path=SRC/(target+'.png')
    if not path.exists():
        still(path,cv.copyMakeBorder(img,(height-h)//2,(height-h)//2,(width-w)//2,(width-w)//2,cv.BORDER_CONSTANT,value=screen))

if __name__=='__main__':
    for label in ('suspension','bellow'):
        gate('v002/keys/'+label, 'v005/gate/'+label,.24)
