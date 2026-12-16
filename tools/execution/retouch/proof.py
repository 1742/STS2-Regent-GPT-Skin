from thumb import *
from train import root
def waist(im,t):
    y=int(np.interp(t,[110,116],[540,300]))
    return flatten(im)[y:y+540,510:1470]
def hips():
    rows=timing(OLD)
    with writer(TEST/'proof/waist.mp4',(1536,432),24,12) as put:
        for t,a in reel(80,128):
            put(cv.resize(np.hstack([waist(i,t) for i in (a,root(a,rows[t]))]),(1536,432),interpolation=cv.INTER_AREA))
def hands():
    rows=timing(OLD)
    s=film.studio(HD)
    with writer(TEST/'proof/reach.mp4',(1280,720),24,11) as put:
        for t,a in reel(5,41):
            b=repair(a,t,trial=True)
            img=bent(s,rows[t],b)
            put(np.vstack([np.hstack([cv.resize(i,(640,360),interpolation=3)for i in line])for line in [
              [flatten(a)[360:,:1280],flatten(b)[360:,:1280]],[flatten(b),img]]]))
if __name__=='__main__':hands();hips()
