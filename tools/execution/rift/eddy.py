"""Continue the two silhouettes on their own clocks. Three shapes tested at one scale."""
from longarc import *
class Mantle(LongArc):
    model=13
    bore=1
    def relight(self,f):
        base=super().relight(f)
        if f<206 or not self.bore:return base
        s=lambda a,b:S(a,b,f)
        k=self.bore
        if k==1: a0,a1,b0,b1,x0,x1,y,k0,lag=.123,.241,.039,.32,-.742,1.147,.362,.768,0
        if k==2: a0,a1,b0,b1,x0,x1,y,k0,lag=.107,.211,.035,.299,-.793,1.228,.341,.818,1
        if k==3: a0,a1,b0,b1,x0,x1,y,k0,lag=.141,.261,.043,.356,-.697,1.129,.399,.78,1
        p=glide(f,[(206,.093,.0069),(222,a0*.903,b0*.704),
             (229,a0,b0),(236,a0+.221*(a1-a0),b0+.069*(b1-b0)),
             (244,a0+.669*(a1-a0),b0+.248*(b1-b0)),
             (251,a1*.972,b0+.421*(b1-b0)),(255,a1,b0+.58*(b1-b0)),
             (264+lag,a1,b0+.893*(b1-b0)),(271+lag,a1,b1)])
        base.update(aRadius=p[0],bRadius=p[1])
        if f<229:return base
        base.update(centerY=y+.065*(1.-s(229,251)),slope=.688+(k0-.688)*s(229,251),
                    leftEnd=x0-.093*(1.-s(229,248)),rightEnd=x1+.041*(1.-s(229,244)),
                    shiftB=.034-.052*s(229,269),nick=s(254+lag,269+lag),thickness=.626,
                    distantLeft=-.386-.36*s(231,271),distantRight=.742+.416*s(233,262))
        return base
def tests():
    r=Mantle(size(704))
    try:
        folder=new('v194/deflection')
        pairs=[]
        variants=[11,13,14,15,16]
        with writer(folder/'banks.mp4',(3*704,r.s.size[1]*2)) as put:
            for f in range(183,276):
                t,opts=witness(r,f,True)
                row=[]
                for k in [0,*variants]:
                    frame=r.ocean.frame(t,**dict(opts,debug=4,model=k))
                    if f in (202,237,257):pairs.append((str(f)+'/'+str(k),frame))
                    row.append(frame)
                put(np.vstack([np.hstack(row[:3]),np.hstack(row[3:])]))
        board(folder/'strip.jpg',pairs,396,3)
    finally:r.close()
if __name__=='__main__':tests()
