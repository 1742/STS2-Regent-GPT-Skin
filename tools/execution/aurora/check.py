"""Intermediate 720p study. Rebuild from the same negative as the final."""
from resolve import *
def study():
    s=film.studio((1280,720))
    dst=SRC/'v278'/'camera'
    with ExitStack() as stack:
        play=stack.enter_context(writer(dst/'current.mp4',s.size))
        slow=stack.enter_context(writer(dst/'duet.mp4',(1920,540),12))
        with Frames(SRC/'v277/light/fan.mp4') as comp:
            for r,a in exposures():
                t=r['t']
                body=cv.resize(a,s.size,interpolation=cv.INTER_AREA)
                rgb=halation(s,r,body,4)
                play(rgb)
                slow(strip([comp[t],rgb],['V277   %03d'%t,'V278   %03d'%t],1920))
if __name__=='__main__':study()
