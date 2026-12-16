"""Hold the first and last points aloft while the foreground camera retreats.
Cutaway through the eye at 206–228, reverse track from 229. 24 fps throughout."""
from prospect import *
from rushes import rush

BASIN=[
# A half span start and finish, B start and finish, upper left corner, extension, pitch, center, clock
    (.143,.249,.044,.324,-.749,1.12,.739,.373,0),
    (.115,.188,.037,.281,-.814,1.29,.823,.329,-1),
    (.162,.293,.041,.387,-.715,1.15,.794,.424,2),
    (.139,.213,.040,.302,-.762,1.187,.861,.336,-1)]
class LongArc(Helve):
    aperture=1
    def relight(self,f):
        cfg=super().relight(f)
        if self.aperture==0 or f<206:return cfg
        a0,a1,b0,b1,x0,x1,k,y0,lag=BASIN[self.aperture-1]
        u=progress(f)
        s=lambda a,b:S(a,b,f)
        v=s(206,229)
        far=s(229,254)
        lip=s(229,259)
        start=.093
        # The forward dark mass remains independent of the point of light behind it.
        axis=glide(f,[(206,start),(221,a0*.844+.005),(229,a0),(239,.433*a0+.567*a1),
                      (252,a1*.971),(258,a1),(293,a1)])[0]
        farGate=glide(f,[(206,.0069),(220,b0*.593),(229,b0),(236,.874*b0+.126*b1),
                         (247,.664*b0+.336*b1),(255+lag,.372*b0+.628*b1),
                         (266+lag,b1*.965),(272+lag,b1),(293,b1)])[0]
        cfg.update(aRadius=axis,bRadius=farGate)
        if f<229:return cfg
        # Reduce the apparent rotation just before the surface saturates.
        cfg.update(slope=.701+(k-.701)*far,centerY=y0+.051*(1.-far),
                   leftEnd=x0-.059*(1.-lip),rightEnd=x1+.104*(1.-far),
                   distantLeft=-.381-.361*s(228,269+lag),
                   distantRight=.71+.54*s(229,258+lag),
                   nick=s(247+lag,269+lag),
                   shiftB=.038-.051*s(229,269),
                   pole=(.697+.121*(1.-s(229,248)),.602+.145*(1.-s(229,248))),
                   thickness=.573,heatIn=.865+.115*s(231,258))
        return cfg
if __name__=='__main__':
    rush(LongArc,'v193/deep',[(label,dict(aperture=i)) for i,label in enumerate(('eye','lens','sickle','rift'))],
        227,278,[229,235,244,250,258,264,270,275],width=768,refine=.0,cols=4,small=337)
