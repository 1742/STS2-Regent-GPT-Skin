"""v304 production plate. Restore the corner on the green negative before keying."""
import os
os.environ.setdefault('CORONA_OUT','assets/character/execution/dawn/v304')
from study import *
import key
from key import frames
def corner():
    from itertools import islice
    samples=np.array([im[:84,:168] for im in islice(frames(),20)],np.float32)
    g=np.median(samples,axis=0)
    y=cv.cvtColor(g,cv.COLOR_BGR2GRAY)
    neutral=np.median(g[:11],axis=(0,1))
    screen=np.median(y[:11])
    # Fit the opacity of the stationary white strokes against empty screen.
    alpha=np.clip((y-screen)/(255.-screen),0,.46)
    alpha[:14]=0;alpha[69:]=0;alpha[:,:14]=0;alpha[:,146:]=0
    mask=cv.dilate(np.uint8(alpha>.046),cv.getStructuringElement(cv.MORPH_ELLIPSE,(7,7)))
    # Compute the codec shadow separately from light moving hair and flat screen.
    samples=np.array([im[:84,:168] for im in islice(frames(),26,42)],np.float32)
    decoded=(samples-255*alpha[None,:,:,None])/(1-alpha[None,:,:,None])
    avg=np.median(decoded.mean(axis=3),axis=0)
    bias=avg-cv.GaussianBlur(avg,(0,0),3.4)
    bias=np.clip(bias,-7.,7.)[:,:,None]
    def restore(frame):
        crop=frame[:84,:168]
        p=crop.astype('float32')
        w=alpha[:,:,None]
        rec=(p-255*w)/(1-w)-bias*.94
        # Smooth compression ringing just on the stationary strokes, respect moving contours.
        ref=cv.bilateralFilter(rec,9,19,3)
        keyarea=np.clip((rec[:,:,1]-rec[:,:,2]-86)/32.,0,1)
        field=ref*(1-keyarea[:,:,None])+neutral*keyarea[:,:,None]
        crop[mask>0]=np.clip(field[mask>0]+.5,0,255).astype('uint8')
        return frame
    return restore
def clean():
    restore=corner()
    for a in frames():yield restore(a)
def inspect():
    eyes=[]
    for i,frame in enumerate(clean()):
        if i in [0,24,25,30,36,42,45,68,70,73,89,98]:
            eyes.append(cv.resize(frame[:84,:168],(336,168)))
    cv.imwrite(str(R/'edges.jpg'),np.vstack([np.hstack(eyes[i:i+3]) for i in range(0,12,3)]),[1,98])
def main():
    # Reuse v303 key and camera, with a fresh green negative.
    key.main(clean,preserve_mark=False)
if __name__=='__main__': main()
